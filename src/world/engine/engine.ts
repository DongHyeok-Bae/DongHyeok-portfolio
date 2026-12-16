// The engine: one renderer on the fixed canvas, one scene, a frame loop that
// follows the page's progress, and a governor that lowers quality when frames
// take too long. Loaded on demand (this module pulls in three.js).
//
// Start-up runs in stages, and none of them is shown or counted against the frame budget:
//   build   — the land first (sky, dunes, stairs), the moving part (flow, ribbons, swarm, child,
//             dust) in later tasks, so no single task on the main thread is long
//   compile — shaders compile in the background (KHR_parallel_shader_compile)
//   bake    — the ripple map and the sky cube are rendered, one strip per frame
//   warm    — every program's uniforms are read while the GPU is idle, then one frame is drawn and
//             not waited for: the driver finishes the shaders at their first draw (ANGLE does), and
//             a fence says when it is done. Nothing on the main thread waits for it
//   probe   — a few frames are drawn and timed to the GPU's finish line; the resolution
//             (and, if it must, the tier) is set from what was measured
//   live    — the canvas fades in (onReady) and the governor watches the frame rate
//
// The world and the UI as one (link.ts): every live frame reports where the guide star is on screen
// and how much gold light the scene gives (onLight → index.ts → --world-star-x/-y, --world-glow);
// burst() and pulse() let the UI throw sand into the world ('world:burst', 'world:pulse'); a fine
// pointer turns the camera up to POINTER_TILT_DEG on a spring.
//
// The dreamsand layer (the moving part): the gold flow (river.ts), the light ribbons (ribbons.ts)
// whose heads light the sand, the GPGPU swarm (dreamsand.ts, high and mid), the haze along the
// stairs and the child of grains (atmos.ts). How much of each a chapter gets: config.ts SCENE_FX,
// blended by progress (look.ts fxAt) into uFx.
import { Color, Group, PerspectiveCamera, Scene, Vector2, Vector3, Vector4, WebGLRenderer, type IUniform, type Material, type Mesh, type Object3D } from 'three';
import { TIER_SPEC, type Tier, type TierSpec } from '../config';
import { CLEAR_HEX } from '../palette';
import { createChild, createHaze, createMotes } from './atmos';
import { applyPose, poseAt, type Motion, type Pose } from './camera';
import { createDreamsand, type Dreamsand } from './dreamsand';
import { STAR_DIR, riverD, riverW, stairPos } from './layout';
import { applyLook, fxAt, lookAt, lookUniforms, type Look } from './look';
import { createPost } from './post';
import { createRibbons, type Ribbons } from './ribbons';
import { createFlow } from './river';
import { createSky } from './sky';
import { createStairs } from './stairs';
import { createTerrain } from './terrain';
import { heightfieldUniforms, loadHeightfield, useHeightfield, type Heightfield } from './heightfield';
import { createSandTextures, type SandTextures } from './textures';
import { SPARK_BURST, SPARK_PULSE, createSparks, lightOf, type Sparks, type WorldLight } from './link';

type LiveTier = Exclude<Tier, 'off'>;
type Phase = 'compile' | 'bake' | 'warm' | 'probe' | 'live';

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  tier: LiveTier;
  /** resolution scale to start at (a remembered downgrade); 1 = the tier's own */
  scale?: number;
  /** the tier was forced (?tier=): measure, but never change tier or resolution */
  locked?: boolean;
  /** target progress 0..1, read every frame */
  progress: () => number;
  /** first frame is on screen */
  onReady: () => void;
  /** the governor changed tier ('off' = give up, show the still image) */
  onTier: (tier: Tier) => void;
  /** the governor lowered quality (tier and/or resolution): worth remembering for a while */
  onDowngrade?: (q: { tier: Tier; scale: number }) => void;
  /** every live frame: the light the UI receives (link.ts lightOf). The caller throttles. */
  onLight?: (light: Readonly<WorldLight>) => void;
}

export interface EngineStats {
  fps: number;
  tier: Tier;
  scale: number;
  /** pixels per CSS pixel actually drawn */
  ratio: number;
  phase: Phase;
  /** measured cost of a frame at start-up, GPU included (ms) */
  probeMs: number;
  calls: number;
  triangles: number;
  progress: number;
  idle: boolean;
  running: boolean;
  frames: number;
  width: number;
  height: number;
  /** the dune heightfield bake: how long it took (ms) and whether it ran in a Worker */
  dunes: { ms: number; worker: boolean } | null;
  /** grains in the GPGPU dreamsand swarm (0: none on this tier or this GPU) */
  swarm: number;
}

/** Most the camera banks into a turn (radians, 2.8°). */
const ROLL_MAX = (2.8 * Math.PI) / 180;
const tmpV = new Vector3();

/**
 * One step of a critically damped spring toward `target` (smoothTime: about the time to get
 * there). Stable for any frame time (the closed-form approximation of Game Programming Gems 4).
 */
function smoothDamp(cur: number, target: number, vel: number, smoothTime: number, dt: number): [number, number] {
  const omega = 2 / smoothTime;
  const x = omega * dt;
  const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = cur - target;
  const temp = (vel + omega * change) * dt;
  let v = (vel - omega * temp) * e;
  let out = target + (change + temp) * e;
  // no overshoot past the target
  if (target - cur > 0 === out > target) {
    out = target;
    v = 0;
  }
  return [out, v];
}

const median = (a: number[]) => {
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};

export function startEngine(opts: EngineOptions) {
  const { canvas } = opts;
  const renderer = new WebGLRenderer({
    canvas,
    antialias: false,
    alpha: false,
    depth: true,
    stencil: false,
    powerPreference: 'high-performance',
  });
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.setClearColor(new Color(CLEAR_HEX), 1);
  renderer.info.autoReset = false;
  const canFloat = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');

  const camera = new PerspectiveCamera(50, 1, 0.3, 2400);
  const shared: Record<string, IUniform> = {
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uRush: { value: 0 },
    // the camera's velocity (m/s, smoothed): what streaks the dust and the grains when it flies
    uCamVel: { value: new Vector3() },
    uWalker: { value: 0 },
    uProj: { value: 800 },
    uPx: { value: 1 },
    uGrow: { value: 0 },
    uCam: { value: new Vector3() },
    uRes: { value: new Vector2(1, 1) },
    // dreamsand of the scene (look.ts fxAt): swarm, flow, haze, converge
    uFx: { value: new Vector4(0, 1, 0, 0) },
    // the moving gold lights at the ribbon heads (glsl.ts DREAM_LIGHT_GLSL)
    uDream: { value: Array.from({ length: 4 }, () => new Vector4(0, -1e3, 0, 0)) },
    ...lookUniforms(),
    // sand (textures.ts) and dunes (heightfield.ts)
    tRipple: { value: null },
    tGlitter: { value: null },
    tNoise: { value: null },
    ...heightfieldUniforms(),
  };

  let tier: LiveTier = opts.tier;
  let spec: TierSpec = TIER_SPEC[tier];
  let scene = new Scene();
  let sky: ReturnType<typeof createSky> | null = null;
  let river: ReturnType<typeof createFlow> | null = null;
  let ribbons: Ribbons | null = null;
  let swarm: Dreamsand | null = null;
  let sparks: Sparks | null = null;
  let post: ReturnType<typeof createPost> | null = null;
  let sand: SandTextures | null = null;
  let dunes: EngineStats['dunes'] = null;
  let stairs: ReturnType<typeof createStairs> | null = null;
  // heightfields baked so far, by size (a tier change may need another one)
  const fields = new Map<string, Promise<Heightfield>>();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  let scale = clampScale(opts.scale ?? 1); // dynamic resolution, 1 = the tier's cap
  let width = 0;
  let height = 0;
  let phase: Phase = 'compile';
  const look = lookAt(0);
  const fx = fxAt(0);
  const camDir = new Vector3();
  const starPos = new Vector3();

  function scaleRange(s: TierSpec = spec) {
    const dev = window.devicePixelRatio || 1;
    const base = Math.min(dev, s.dpr);
    return { min: s.minScale, max: Math.max(1, Math.min(dev, s.dprMax) / base) };
  }
  function clampScale(v: number) {
    const r = scaleRange();
    return Math.min(r.max, Math.max(r.min, v));
  }

  function disposeWorld() {
    scene.traverse((o) => {
      const m = o as Mesh;
      m.geometry?.dispose();
      const mat = m.material as (Material & { uniforms?: Record<string, IUniform> }) | undefined;
      (mat?.uniforms?.tChild?.value as { dispose?: () => void } | undefined)?.dispose?.();
      mat?.dispose();
    });
    sky?.dispose();
    sky = null;
    sand?.dispose();
    sand = null;
    post?.dispose();
    post = null;
    ribbons?.dispose();
    ribbons = null;
    swarm?.dispose();
    swarm = null;
    sparks = null; // (its geometry and material went with the scene)
    river = null;
    stairs = null;
  }

  /** Run fn in a task of its own, soon (the build is split so that no task is long). */
  const later = (fn: () => void) =>
    'requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 120 }) : setTimeout(fn, 16);

  function build() {
    disposeWorld();
    spec = TIER_SPEC[tier];
    const id = ++buildId;
    const usePost = spec.bloom > 0 && canFloat;
    const defines: Record<string, string> = usePost ? {} : { DIRECT_OUT: '' };
    if (tier !== 'high') defines.LITE = ''; // skip the finest layers of detail
    if (usePost && spec.msaa > 0) defines.MSAA = ''; // the scene target is multisampled (alpha to coverage works)
    if (spec.dreamLights > 0) defines.DREAM_LIGHTS = String(Math.min(4, spec.dreamLights));
    // the land
    sand = createSandTextures(renderer, spec);
    shared.tRipple.value = sand.ripple;
    shared.tGlitter.value = sand.glitter;
    shared.tNoise.value = sand.noise;
    scene = new Scene();
    sky = createSky(spec, shared, defines);
    scene.add(sky.group);
    scene.add(createTerrain(spec, shared, defines).mesh);
    stairs = createStairs(spec, shared, defines);
    scene.add(stairs.group);
    post = usePost ? createPost(renderer, spec.bloom, spec.msaa, shared, spec.ca, spec.rays) : null;
    resize(true);
    const jobs = prepare(id);
    // …then the moving part, a stage per task. Each stage compiles what it added.
    const stages: (() => Object3D[])[] = [
      () => {
        river = createFlow(spec, shared, defines);
        ribbons = createRibbons(spec, shared, defines);
        // sparks the UI throws in (link.ts), compiled with the rest though seldom drawn
        sparks = createSparks(spec, shared, defines);
        const out: Object3D[] = [river.group, ribbons.mesh, sparks.points];
        if (spec.haze > 0) out.push(createHaze(spec, shared, defines).mesh);
        if (spec.motes > 0) out.push(createMotes(spec, shared, defines).points);
        return out;
      },
      () => [createChild(spec, shared, defines).group],
      () => {
        // the swarm needs float render targets (and the post chain's tiers); otherwise the stairs'
        // and the flow's analytic grains carry the dreamsand alone
        swarm = usePost && ribbons ? createDreamsand(renderer, spec, shared, defines, ribbons) : null;
        if (!swarm) return [];
        jobs.push(swarm.compile(renderer));
        return swarm.meshes;
      },
    ];
    const staged = new Promise<void>((done) => {
      const next = (k: number) => {
        if (id !== buildId || dead) return done();
        if (k >= stages.length) return done();
        const made = stages[k]();
        if (made.length) {
          const group = new Group();
          group.add(...made);
          scene.add(group);
          jobs.push(compileInto(group));
        }
        later(() => next(k + 1));
      };
      later(() => next(0));
    });
    // compile → bake once every stage is built and every job has finished
    void staged
      .then(() => Promise.all(jobs.map((j) => j.catch(() => {}))))
      .then(() => {
        if (id !== buildId || dead) return;
        phase = 'bake';
      });
  }

  /** Compile what is in `root` against the target it is really drawn into, so the programs match. */
  function compileInto(root: Object3D) {
    renderer.setRenderTarget(post ? post.scene : null);
    const job = renderer.compileAsync(root, camera, scene);
    renderer.setRenderTarget(null);
    return job;
  }

  // Shaders compile in the background (KHR_parallel_shader_compile) and frames wait for them,
  // instead of the first frame blocking the main thread on the compile: over a second on an
  // integrated GPU, during which the page could not scroll or answer a click.
  let buildId = 0;
  function prepare(id: number) {
    phase = 'compile';
    probes.length = 0;
    clearFence();
    const jobs: Promise<unknown>[] = [];
    // the dunes are baked in a Worker meanwhile
    const key = spec.height.join('x');
    for (const [k, f] of fields) {
      // a field baked for another tier is not coming back (tiers only go down on their own)
      if (k === key) continue;
      void f.then((hf) => hf.dispose()).catch(() => {});
      fields.delete(k);
    }
    if (!fields.has(key)) fields.set(key, loadHeightfield(spec.height[0], spec.height[1], aniso));
    jobs.push(
      fields.get(key)!.then((hf) => {
        if (id !== buildId || dead) return;
        useHeightfield(hf, shared);
        dunes = { ms: Math.round(hf.ms), worker: hf.worker };
      }),
    );
    if (sand) jobs.push(sand.compile(renderer));
    if (sky) jobs.push(sky.compile(renderer));
    if (post) jobs.push(post.compile());
    jobs.push(compileInto(scene));
    return jobs;
  }

  // ── warm: first use of every program and its first draw, without waiting on the GPU ──
  let fence: WebGLSync | null = null;
  let warmFrames = 0;
  function clearFence() {
    if (!fence) return;
    (renderer.getContext() as WebGL2RenderingContext).deleteSync(fence);
    fence = null;
  }
  /** One frame of the warm phase; true when it is over. */
  function warmStep(): boolean {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!fence) {
      // Reading a program's uniforms is a call that waits for the GPU. Do it now for all of them,
      // while the GPU has nothing else to do, not in the middle of the first frame, where it would
      // wait for the shaders drawn before it to finish compiling.
      for (const program of renderer.info.programs ?? []) {
        program.getUniforms();
        program.getAttributes();
      }
      ps = opts.progress();
      const n0 = renderer.info.programs?.length ?? 0;
      draw(1 / 60);
      // (a program made only now was missed by the compile step: its first use blocked the page)
      const n1 = renderer.info.programs?.length ?? 0;
      if (import.meta.env.DEV && n1 > n0) console.warn(`[world] ${n1 - n0} shader program(s) compiled at first draw, not in the compile step`);
      fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      warmFrames = 0;
      return false;
    }
    // (this query never waits: its answer only changes between tasks)
    const done = gl.getSyncParameter(fence, gl.SYNC_STATUS) === gl.SIGNALED;
    if (!done && ++warmFrames < 120) return false;
    clearFence();
    return true;
  }

  let fixedSize: [number, number] | null = null;
  function resize(force = false) {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, spec.dpr) * scale;
    const bw = fixedSize ? fixedSize[0] : Math.max(2, Math.round(w * ratio));
    const bh = fixedSize ? fixedSize[1] : Math.max(2, Math.round(h * ratio));
    if (!force && bw === width && bh === height) return;
    width = bw;
    height = bh;
    renderer.setPixelRatio(1);
    renderer.setSize(bw, bh, false);
    post?.resize(bw, bh);
    (shared.uRes.value as Vector2).set(bw, bh);
    shared.uPx.value = Math.min(1.6, Math.max(0.75, bh / 820));
  }

  // ── state ──────────────────────────────────────────────────────────────
  const pose = {} as Pose;
  let ps = opts.progress(); // progress, following the page on a critically damped spring
  let pv = 0; // …and its velocity (progress / s)
  // what the flight adds to a shot: a wider view when fast, a bank into the turns
  const motion: Motion = { fovKick: 0, roll: 0, px: 0, py: 0 };
  let lastYaw = NaN;
  let roll = 0;
  let kick = 0;
  const lastCam = new Vector3();
  let haveCam = false;
  let px = 0;
  let py = 0;
  let tpx = 0;
  let tpy = 0;
  let pvx = 0; // the pointer's springs
  let pvy = 0;
  let lastPointer = -1e9;
  // the scroll's own rush (uRush is this or a burst from the UI, whichever is more)
  let rushScroll = 0;
  // a burst from the UI ('world:burst'): what was asked, decaying, and how it plays (rise, settle)
  let burstAmp = 0;
  let burstV = 0;
  // a short flare of the UI light after a pulse
  let flash = 0;
  const light: WorldLight = { glow: 0, x: 50, y: 10, on: 0 };
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const probe = new Vector3();
  const seen = new Vector3();
  let running = false;
  let raf = 0;
  let lastTick = 0;
  let lastRender = 0;
  let ready = false;
  let dead = false;
  let idle = false;
  let ready0 = false;
  let born = performance.now();

  // governor
  let acc = 0;
  let frames = 0;
  let warm = 40;
  let slow = 0;
  let fps = 0;
  const probes: number[] = [];
  let probeMs = 0;
  let probeRounds = 0;

  // the pointer turns the view a little: a mouse (fine pointer) only, never touch or reduced motion
  function onPointer(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || !fine.matches || reduce.matches) return;
    tpx = Math.min(1, Math.max(-1, (e.clientX / window.innerWidth) * 2 - 1));
    tpy = Math.min(1, Math.max(-1, (e.clientY / window.innerHeight) * 2 - 1));
    lastPointer = performance.now();
  }
  /** The pointer left the window: the view eases back to the shot. */
  function onPointerOut(e: MouseEvent) {
    if (e.relatedTarget) return;
    tpx = tpy = 0;
    lastPointer = performance.now();
  }
  function onBlur() {
    tpx = tpy = 0;
  }

  /** Lower quality one notch: resolution first, then the tier. */
  function lower(factor = 0.85) {
    const r = scaleRange();
    if (scale > r.min + 0.01) {
      scale = Math.max(r.min, Math.min(scale * factor, scale - 0.08));
      resize();
      warm = 15;
      opts.onDowngrade?.({ tier, scale });
      return;
    }
    stepDown();
  }

  function govern(dt: number) {
    if (opts.locked) return;
    if (warm > 0) {
      warm--;
      return;
    }
    acc += dt;
    frames++;
    if (frames < 40) return;
    const avg = acc / frames;
    fps = 1000 / avg;
    acc = 0;
    frames = 0;
    const budget = 1000 / spec.fps;
    // Frames arriving at a steady 30 Hz while the measured cost is small: the browser or the OS
    // caps animation frames (battery saving), it is not this scene being slow.
    const capped = probeMs > 0 && probeMs < budget * 0.6 && Math.abs(avg - 1000 / 30) < 2.5;
    if (avg > budget * 1.35 && !capped) {
      if (++slow >= 2) {
        slow = 0;
        lower();
      }
    } else if (slow > 0 && avg < budget * 1.1) {
      slow--;
    }
  }

  function stepDown() {
    const next: Tier = tier === 'high' ? 'mid' : tier === 'mid' ? 'low' : 'off';
    if (next === 'off') {
      opts.onDowngrade?.({ tier: 'off', scale: 1 });
      destroy();
      opts.onTier('off');
      return;
    }
    setTier(next);
    opts.onDowngrade?.({ tier: next, scale: 1 });
    opts.onTier(next);
  }

  function setTier(next: LiveTier) {
    tier = next;
    spec = TIER_SPEC[tier];
    scale = 1;
    warm = 60;
    slow = 0;
    build();
  }

  /**
   * Decide from the probe frames. A frame here is timed to the GPU's finish line, so this is
   * the real cost: if it is over budget, take resolution down to what should fit (pixel cost
   * is roughly proportional to area), and drop the tier only if even the lowest resolution
   * would not do. If there is plenty of room, mid may draw finer (up to dprMax).
   */
  function decide(ms: number) {
    probeMs = ms;
    probeRounds++;
    if (import.meta.env.DEV) console.debug(`[world] probe ${tier} ${width}×${height}: ${ms.toFixed(1)} ms/frame`, probes.join());
    if (opts.locked) return;
    const budget = 1000 / spec.fps;
    const r = scaleRange();
    if (ms > budget * 1.3) {
      const want = scale * Math.sqrt((budget * 1.05) / ms);
      if (want >= r.min || probeRounds > 3) {
        scale = Math.max(r.min, want);
        resize();
        opts.onDowngrade?.({ tier, scale });
      } else {
        stepDown();
      }
    } else if (ms < budget * 0.5 && scale < r.max) {
      scale = Math.min(r.max, scale * Math.min(1.25, Math.sqrt((budget * 0.7) / ms)));
      resize();
    }
  }

  /** Place the camera for the current progress and draw one frame. */
  let drawn = 0;
  function draw(dt: number, still = false) {
    drawn++;
    renderer.info.reset();
    resize();
    poseAt(ps, pose);
    motion.fovKick = still ? 0 : kick * 6;
    motion.px = px;
    motion.py = py;
    motion.roll = still ? 0 : roll;
    const yaw = applyPose(camera, pose, width / height, motion);
    // bank into the turn: from how fast the view is turning (under 3°, eased)
    const camVel = shared.uCamVel.value as Vector3;
    if (still || dt <= 0) {
      roll = 0;
      lastYaw = NaN;
      haveCam = false;
      camVel.set(0, 0, 0);
    } else {
      if (!Number.isNaN(lastYaw)) {
        let dy = yaw - lastYaw;
        dy -= Math.round(dy / (Math.PI * 2)) * Math.PI * 2;
        const want = Math.max(-ROLL_MAX, Math.min(ROLL_MAX, (-dy / dt) * 0.02));
        roll += (want - roll) * (1 - Math.exp(-dt * 4));
      }
      lastYaw = yaw;
      if (haveCam) {
        tmpV.subVectors(camera.position, lastCam).divideScalar(dt);
        if (tmpV.lengthSq() > 3600) tmpV.setLength(60); // a jump (resize, tier change): not a flight
        camVel.lerp(tmpV, 1 - Math.exp(-dt * 10));
      }
      lastCam.copy(camera.position);
      haveCam = true;
    }
    if (aim) {
      // a fixed direction, for checking the sky while developing
      const yaw = (aim.yaw * Math.PI) / 180;
      const pitch = (aim.pitch * Math.PI) / 180;
      camDir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
      camera.lookAt(camDir.add(camera.position));
      camera.fov = aim.fov ?? camera.fov;
      camera.updateProjectionMatrix();
    }
    shared.uWalker.value = pose.w;
    stairs?.update(pose.w);
    (shared.uCam.value as Vector3).copy(camera.position);
    shared.uProj.value = height / (2 * Math.tan((camera.fov * Math.PI) / 360));
    lookAt(ps, look);
    applyLook(look, shared);
    post?.setLook(look);
    // how much dreamsand here
    fxAt(ps, fx);
    (shared.uFx.value as Vector4).set(fx.dream, fx.flow, fx.haze, fx.converge);
    // (the ribbons' heads run ahead with the scroll only, not with a burst from the UI)
    ribbons?.update(dt, pose.w, fx, still ? 0 : rushScroll, camera.position, shared.uDream.value as Vector4[]);
    swarm?.update(dt, pose.w);
    // (drawn, empty, through the warm and probe frames too: the driver finishes a program at its
    // first draw, which must not be the first burst)
    if (sparks) sparks.points.visible = !still && (phase !== 'live' || sparks.active(shared.uTime.value));
    if (post) {
      // god rays from the guide star, while it is on screen
      camera.updateMatrixWorld();
      starPos.copy(camera.position).addScaledVector(camDir.set(...STAR_DIR), 500).project(camera);
      const sx = starPos.x * 0.5 + 0.5;
      const sy = starPos.y * 0.5 + 0.5;
      const onScreen = starPos.z < 1 ? Math.min(1, Math.max(0, 1.25 - Math.max(Math.abs(sx - 0.5), Math.abs(sy - 0.5)) * 2.5)) : 0;
      post.setRays(sx, sy, fx.rays * onScreen);
    }
    if (sky) {
      sky.group.position.copy(camera.position);
      camera.getWorldDirection(camDir);
      sky.update(dt, camDir, shared.uRush.value, still);
    }
    // nearing the top: the star, the Milky Way and every faint star come up
    const grow = Math.min(1, Math.max(0, (ps - 0.9) / 0.1));
    shared.uGrow.value = grow * grow * (3 - 2 * grow);
    if (river) {
      // sand from the crumbling steps falls here
      const fall = stairPos(pose.w - 3.5);
      const over = Math.abs(riverD(fall[0], fall[2])) < riverW(fall[0]) ? 1 : 0;
      river.update(dt, fall[0] + 0.9, fall[2], over * (0.35 + shared.uRush.value));
    }

    if (post) {
      renderer.setRenderTarget(post.scene);
      renderer.render(scene, camera);
      post.render(shared.uTime.value);
    } else {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    }
  }

  let aim: { yaw: number; pitch: number; fov?: number } | null = null;
  const px1 = new Uint8Array(4);
  /** Wait for the GPU: reading a pixel back is the one call that really does. */
  function sync() {
    const gl = renderer.getContext();
    renderer.setRenderTarget(null);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px1);
  }

  function frame(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (phase === 'compile') {
      lastTick = lastRender = now;
      return;
    }
    if (phase === 'bake') {
      lastTick = lastRender = now;
      if (sand && !sand.baked) sand.bakeStep(renderer);
      else if (!sky || sky.bakeStep(renderer)) phase = 'warm';
      return;
    }
    if (phase === 'warm') {
      lastTick = lastRender = now;
      if (warmStep()) phase = 'probe';
      return;
    }
    if (phase === 'probe') {
      // one timed frame per animation frame (each is a short task, not one long one)
      lastTick = lastRender = now;
      ps = opts.progress();
      const t0 = performance.now();
      draw(1 / 60);
      sync();
      probes.push(performance.now() - t0);
      if (probes.length >= 4) {
        const ms = median(probes.slice(1));
        phase = 'live';
        warm = 30;
        decide(ms);
        probes.length = 0;
        if (phase !== 'live') return; // the tier changed: building again
      } else return;
    }

    const target = opts.progress();
    // a burst, a pulse or sparks from the UI are playing
    const uiLive = burstV > 0.004 || flash > 0.01 || !!ribbons?.pulsing() || !!sparks?.active(shared.uTime.value);
    const moving = Math.abs(target - ps) > 0.0004 || Math.abs(pv) > 0.002 || Math.abs(roll) > 0.0005 || kick > 0.01 || uiLive;
    const pointerLive = now - lastPointer < 700 || Math.abs(tpx - px) + Math.abs(tpy - py) > 0.004 || Math.abs(pvx) + Math.abs(pvy) > 0.004;
    idle = !moving && !pointerLive && now - born > 2500;
    const want = idle ? spec.idleFps : spec.fps;
    const since = now - lastRender;
    if (since < 1000 / want - 2) return;

    const dtMs = Math.min(now - lastTick, 100);
    lastTick = now;
    const dt = dtMs / 1000;
    if (!idle && since < 250) govern(since);
    lastRender = now;

    // progress follows the scroll position on a critically damped spring: the camera has weight,
    // takes off smoothly and settles without overshooting
    // While the page is still settling (scroll position restored after a reload,
    // images arriving), go straight to where it is instead of climbing there.
    if (!ready) born = now;
    if (now - born < 1800 && !ready0) {
      ps = target;
      pv = 0;
    }
    if (now - born >= 1800) ready0 = true;
    [ps, pv] = smoothDamp(ps, target, pv, 0.36, dt);
    if (Math.abs(target - ps) < 0.00005 && Math.abs(pv) < 0.0005) {
      ps = target;
      pv = 0;
    }
    const speed = Math.abs(pv);
    const rushTarget = Math.min(1, speed * 5);
    // the wider view of a fast flight: quick to open, and it closes again soon after the scroll stops
    kick += (rushTarget - kick) * (1 - Math.exp(-dt * (rushTarget > kick ? 5 : 2.6)));
    rushScroll += (rushTarget - rushScroll) * (1 - Math.exp(-dt * (rushTarget > rushScroll ? 6 : 1.6)));
    // a burst from the UI rises fast and settles over about a second; it reuses the scroll's rush
    // (the swarm is thrown out from the stairs, the grains and the flow speed up)
    burstV += (burstAmp - burstV) * (1 - Math.exp(-dt * (burstAmp > burstV ? 20 : 3)));
    burstAmp *= Math.exp(-dt * 1.8);
    if (burstAmp < 0.002) burstAmp = 0;
    if (burstV < 0.002 && burstAmp === 0) burstV = 0;
    flash *= Math.exp(-dt * 3);
    shared.uRush.value = Math.max(rushScroll, burstV);
    // the pointer on a critically damped spring: weight, no overshoot
    [px, pvx] = smoothDamp(px, tpx, pvx, 0.38, dt);
    [py, pvy] = smoothDamp(py, tpy, pvy, 0.38, dt);

    shared.uTime.value += dt;
    shared.uFlow.value += dt * (1 + 3.2 * shared.uRush.value);
    draw(dt);
    // the light the UI receives (camera matrices are current after the render)
    if (opts.onLight) opts.onLight(lightOf(camera, fx, Math.min(1, burstV * 1.3 + flash), light));

    if (!ready) {
      ready = true;
      opts.onReady();
    }
  }

  function start() {
    if (running || dead) return;
    running = true;
    lastTick = lastRender = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }
  function onVisibility() {
    if (document.hidden) stop();
    else {
      warm = Math.max(warm, 20); // the first frames after coming back are not representative
      start();
    }
  }
  function onLost(e: Event) {
    e.preventDefault();
    destroy();
    opts.onTier('off');
  }
  function onResize() {
    resize();
    warm = Math.max(warm, 10);
  }

  function destroy() {
    if (dead) return;
    stop();
    dead = true;
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('mouseout', onPointerOut);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('resize', onResize);
    canvas.removeEventListener('webglcontextlost', onLost);
    disposeWorld();
    for (const f of fields.values()) void f.then((hf) => hf.dispose()).catch(() => {});
    fields.clear();
    renderer.dispose();
  }

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('mouseout', onPointerOut, { passive: true });
  window.addEventListener('blur', onBlur);
  window.addEventListener('resize', onResize, { passive: true });
  canvas.addEventListener('webglcontextlost', onLost);

  build();
  if (!document.hidden) start();

  /** Finish compiling and baking right now (stills and benchmarks taken before the loop ran). */
  async function settle() {
    while (phase === 'compile' && !dead) await new Promise((r) => setTimeout(r, 20));
    while (phase === 'bake' && !dead) {
      if (sand && !sand.baked) sand.bakeStep(renderer);
      else if (!sky || sky.bakeStep(renderer)) phase = 'warm';
    }
    if (phase === 'warm') {
      clearFence();
      phase = 'probe';
    }
  }

  // ── the UI throws sand into the world ────────────────────────────────────
  const ray = new Vector3();
  const fwd = new Vector3();
  /** A point of the stairs near the walker that is on screen (lower middle preferred). */
  function stairsOnScreen(out: Vector3): boolean {
    let best = Infinity;
    for (let s = Math.max(0, pose.w - 2); s <= pose.w + 16; s += 1.5) {
      const sp = stairPos(s);
      probe.set(sp[0], sp[1] + 1.6, sp[2]);
      seen.copy(probe).project(camera);
      if (seen.z > 1 || Math.abs(seen.x) > 0.9 || Math.abs(seen.y) > 0.9) continue;
      const d = (seen.x * camera.aspect) ** 2 + (seen.y + 0.2) ** 2;
      if (d < best) {
        best = d;
        out.copy(probe);
      }
    }
    return best < Infinity;
  }
  const live = () => !dead && phase === 'live' && !reduce.matches && !document.hidden;

  /** 'world:burst': dreamsand thrown out from the stairs (the swarm through uRush, plus sparks). */
  function burst(strength = 0.6) {
    if (!live()) return;
    const s = Math.min(1, Math.max(0, strength));
    if (s <= 0) return;
    burstAmp = Math.max(burstAmp, s);
    if (!sparks) return;
    const at = new Vector3();
    if (!stairsOnScreen(at)) {
      camera.getWorldDirection(fwd);
      at.copy(camera.position).addScaledVector(fwd, 10).y -= 1.5;
    }
    const dist = Math.max(3, at.distanceTo(camera.position));
    sparks.fire(SPARK_BURST, { at, radius: Math.min(6, Math.max(1.5, dist * 0.2)), strength: 0.7 + 0.8 * s, life: 1.7, lift: dist * 0.07 }, shared.uTime.value);
  }

  /**
   * 'world:pulse' at a point of the viewport (CSS px): a pulse runs down the light ribbon nearest it
   * on screen, and a few sparks fly up in that direction of the world.
   */
  function pulse(x: number, y: number, strength = 1) {
    if (!live()) return;
    const s = Math.min(1.5, Math.max(0, strength));
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = ((x - r.left) / r.width) * 2 - 1;
    const ny = 1 - ((y - r.top) / r.height) * 2;
    const hit = ribbons?.nearest(camera, nx, ny) ?? null;
    if (hit) ribbons!.pulse(hit.r, hit.arc, s);
    ray.set(nx, ny, 0.5).unproject(camera).sub(camera.position).normalize();
    const dist = hit && hit.d < 0.35 ? Math.min(30, Math.max(4, hit.at.distanceTo(camera.position))) : 7;
    sparks?.fire(SPARK_PULSE, { at: ray.multiplyScalar(dist).add(camera.position), radius: dist * 0.07, strength: 0.8 * s, life: 1, lift: dist * 0.025 }, shared.uTime.value);
    flash = Math.max(flash, 0.35 * s);
  }

  /** The light the UI would receive at progress p on a w × h screen (no pointer, no burst). Dev. */
  function lightAt(p: number, w: number, h: number): WorldLight {
    const cam = new PerspectiveCamera(50, w / h, 0.3, 2400);
    const ps0 = {} as Pose;
    poseAt(p, ps0);
    applyPose(cam, ps0, w / h, { fovKick: 0, roll: 0, px: 0, py: 0 });
    cam.updateMatrixWorld();
    return lightOf(cam, fxAt(p), 0, { glow: 0, x: 0, y: 0, on: 0 });
  }

  return {
    setTier: (next: LiveTier) => setTier(next),
    destroy,
    burst,
    pulse,
    /** The light the UI receives now (what onLight last reported). */
    light: (): Readonly<WorldLight> => light,
    lightAt,
    /** Draw one frame at a given progress, size and time, and hand it back as an image. For the still images. */
    async snapshot(
      p: number,
      w: number,
      h: number,
      time = 14.2,
      type = 'image/webp',
      quality = 0.84,
      /** look a fixed way (degrees: yaw from north toward east, pitch up), for checking the sky */
      look?: { yaw: number; pitch: number; fov?: number },
    ): Promise<Blob | null> {
      await settle();
      aim = look ?? null;
      const keep = { ps, time: shared.uTime.value, flow: shared.uFlow.value, rush: shared.uRush.value, px, py };
      fixedSize = [w, h];
      ps = p;
      px = py = 0;
      // the swarm starts from rest: let it settle where this still is taken
      if (swarm) {
        poseAt(p, pose);
        fxAt(p, fx);
        (shared.uFx.value as Vector4).set(fx.dream, fx.flow, fx.haze, fx.converge);
        ribbons?.update(0, pose.w, fx, 0, camera.position, shared.uDream.value as Vector4[]);
        swarm.prewarm(pose.w);
      }
      shared.uTime.value = time;
      shared.uFlow.value = time;
      shared.uRush.value = 0;
      draw(0, true);
      aim = null;
      const blob = new Promise<Blob | null>((res) => canvas.toBlob(res, type, quality));
      fixedSize = null;
      ps = keep.ps;
      px = keep.px;
      py = keep.py;
      shared.uTime.value = keep.time;
      shared.uFlow.value = keep.flow;
      shared.uRush.value = keep.rush;
      resize(true);
      return blob;
    },
    /** Average cost of a frame in ms, GPU included, at the current size. For measuring tiers. */
    async bench(count = 40, p = ps) {
      await settle();
      const keep = ps;
      ps = p;
      draw(0.016);
      sync();
      const t0 = performance.now();
      for (let i = 0; i < count; i++) {
        shared.uTime.value += 0.016;
        shared.uFlow.value += 0.016;
        draw(0.016);
      }
      sync();
      const ms = (performance.now() - t0) / count;
      ps = keep;
      return { ms, width, height, tier, scale };
    },
    /** Cost of each step of the sky bake, GPU included (ms). For measuring tiers. */
    async bakeBench() {
      await settle();
      if (!sky) return [];
      sky.rebake();
      sync();
      const out: number[] = [];
      let done = false;
      while (!done) {
        const t0 = performance.now();
        done = sky.bakeStep(renderer);
        sync();
        out.push(Math.round((performance.now() - t0) * 10) / 10);
      }
      return out;
    },
    /** The dreamsand swarm read back, for inspection while developing. */
    swarm: () => swarm?.inspect() ?? null,
    /** The live scene, for inspection while developing. */
    scene: () => scene,
    /** The camera and what the flight adds to it (fov kick, bank, velocity), for inspection while developing. */
    flight: () => ({
      fov: camera.fov,
      roll: motion.roll,
      fovKick: motion.fovKick,
      rush: shared.uRush.value as number,
      speed: pv,
      camVel: (shared.uCamVel.value as Vector3).length(),
      progress: ps,
      pointer: { x: px, y: py },
      burst: burstV,
    }),
    /** The current look (exposure, bloom …), for inspection while developing. */
    look: (): Readonly<Look> => look,
    stats(): EngineStats {
      return {
        fps: Math.round(fps),
        tier,
        scale,
        ratio: Math.min(window.devicePixelRatio || 1, spec.dpr) * scale,
        phase,
        probeMs: Math.round(probeMs * 10) / 10,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        progress: ps,
        idle,
        running,
        frames: drawn,
        width,
        height,
        dunes,
        swarm: swarm?.count ?? 0,
      };
    },
  };
}

export type Engine = ReturnType<typeof startEngine>;
