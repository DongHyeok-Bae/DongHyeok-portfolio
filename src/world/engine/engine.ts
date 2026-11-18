// The engine: one renderer on the fixed canvas, one scene, a frame loop that
// follows the page's progress, and a governor that lowers quality when frames
// take too long. Loaded on demand (this module pulls in three.js).
import { PerspectiveCamera, Scene, Vector3, WebGLRenderer, type IUniform, type Material, type Mesh } from 'three';
import { TIER_SPEC, type Tier, type TierSpec } from '../config';
import { createChild, createMotes } from './atmos';
import { applyPose, poseAt, type Pose } from './camera';
import { riverD, riverW, stairPos } from './layout';
import { createPost } from './post';
import { createRiver } from './river';
import { createSky } from './sky';
import { createStairs } from './stairs';
import { createTerrain } from './terrain';

type LiveTier = Exclude<Tier, 'off'>;

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  tier: LiveTier;
  /** target progress 0..1, read every frame */
  progress: () => number;
  /** first frame is on screen */
  onReady: () => void;
  /** the governor changed tier ('off' = give up, show the still image) */
  onTier: (tier: Tier) => void;
}

export interface EngineStats {
  fps: number;
  tier: Tier;
  scale: number;
  calls: number;
  triangles: number;
  progress: number;
  idle: boolean;
  running: boolean;
  frames: number;
}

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
  renderer.setClearColor(0x020a18, 1);
  renderer.info.autoReset = false;
  const canFloat = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');

  const camera = new PerspectiveCamera(50, 1, 0.3, 2400);
  const shared: Record<string, IUniform> = {
    uTime: { value: 0 },
    uFlow: { value: 0 },
    uRush: { value: 0 },
    uWalker: { value: 0 },
    uProj: { value: 800 },
    uPx: { value: 1 },
    uGrow: { value: 0 },
    uCam: { value: new Vector3() },
  };

  let tier: LiveTier = opts.tier;
  let spec: TierSpec = TIER_SPEC[tier];
  let scene = new Scene();
  let sky: ReturnType<typeof createSky> | null = null;
  let river: ReturnType<typeof createRiver> | null = null;
  let post: ReturnType<typeof createPost> | null = null;
  let scale = 1; // dynamic resolution, 1 = the tier's cap
  let width = 0;
  let height = 0;

  function disposeWorld() {
    scene.traverse((o) => {
      const m = o as Mesh;
      m.geometry?.dispose();
      const mat = m.material as (Material & { uniforms?: Record<string, IUniform> }) | undefined;
      (mat?.uniforms?.tChild?.value as { dispose?: () => void } | undefined)?.dispose?.();
      mat?.dispose();
    });
    post?.dispose();
    post = null;
  }

  function build() {
    disposeWorld();
    spec = TIER_SPEC[tier];
    const usePost = spec.bloom > 0 && canFloat;
    const defines: Record<string, string> = usePost ? {} : { DIRECT_OUT: '' };
    if (tier !== 'high') defines.LITE = ''; // skip the finest layers of detail
    scene = new Scene();
    sky = createSky(spec, shared, defines);
    scene.add(sky.group);
    scene.add(createTerrain(spec, shared, defines).mesh);
    river = createRiver(spec, shared, defines);
    scene.add(river.group);
    scene.add(createStairs(spec, shared, defines).group);
    scene.add(createChild(spec, shared, defines).group);
    if (spec.motes > 0) scene.add(createMotes(spec, shared, defines).points);
    post = usePost ? createPost(renderer, spec.bloom, spec.msaa) : null;
    scale = 1;
    resize(true);
    prepare();
  }

  // Shaders compile in the background (KHR_parallel_shader_compile) and frames wait for them,
  // instead of the first frame blocking the main thread on the compile: over a second on an
  // integrated GPU, during which the page could not scroll or answer a click.
  let compiling = false;
  let buildId = 0;
  function prepare() {
    const id = ++buildId;
    compiling = true;
    // compile against the target the scene is really drawn into, so the programs match
    renderer.setRenderTarget(post ? post.scene : null);
    renderer
      .compileAsync(scene, camera)
      .catch(() => {})
      .finally(() => {
        if (id !== buildId) return;
        compiling = false;
        if (!ready) born = performance.now();
      });
    renderer.setRenderTarget(null);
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
    shared.uPx.value = Math.min(1.6, Math.max(0.75, bh / 820));
  }

  // ── state ──────────────────────────────────────────────────────────────
  const pose = {} as Pose;
  let ps = opts.progress(); // smoothed progress
  let px = 0;
  let py = 0;
  let tpx = 0;
  let tpy = 0;
  let lastPointer = -1e9;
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

  function onPointer(e: PointerEvent) {
    if (e.pointerType !== 'mouse') return;
    tpx = (e.clientX / window.innerWidth) * 2 - 1;
    tpy = (e.clientY / window.innerHeight) * 2 - 1;
    lastPointer = performance.now();
  }

  function govern(dt: number) {
    if (warm > 0) {
      warm--;
      return;
    }
    acc += dt;
    frames++;
    if (frames < 45) return;
    const avg = acc / frames;
    fps = 1000 / avg;
    acc = 0;
    frames = 0;
    const budget = 1000 / spec.fps;
    if (avg > budget * 1.45) {
      if (scale > 0.72) {
        scale = Math.max(0.7, scale - 0.15);
        resize();
        warm = 12;
      } else if (++slow >= 2) {
        slow = 0;
        stepDown();
      }
    } else if (slow > 0) {
      slow--;
    }
  }

  function stepDown() {
    const next: Tier = tier === 'high' ? 'mid' : tier === 'mid' ? 'low' : 'off';
    if (next === 'off') {
      destroy();
      opts.onTier('off');
      return;
    }
    setTier(next);
    opts.onTier(next);
  }

  function setTier(next: LiveTier) {
    tier = next;
    warm = 60;
    slow = 0;
    build();
  }

  /** Place the camera for the current progress and draw one frame. */
  let drawn = 0;
  function draw(dt: number) {
    drawn++;
    renderer.info.reset();
    resize();
    poseAt(ps, pose);
    applyPose(camera, pose, width / height, px, py);
    shared.uWalker.value = pose.w;
    (shared.uCam.value as Vector3).copy(camera.position);
    shared.uProj.value = height / (2 * Math.tan((camera.fov * Math.PI) / 360));
    if (sky) sky.group.position.copy(camera.position);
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

  function frame(now: number) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (compiling) {
      lastTick = lastRender = now;
      return;
    }

    const target = opts.progress();
    const moving = Math.abs(target - ps) > 0.0004;
    const pointerLive = now - lastPointer < 700 || Math.abs(tpx - px) + Math.abs(tpy - py) > 0.004;
    idle = !moving && !pointerLive && now - born > 2500;
    const want = idle ? spec.idleFps : spec.fps;
    const since = now - lastRender;
    if (since < 1000 / want - 2) return;

    const dtMs = Math.min(now - lastTick, 100);
    lastTick = now;
    const dt = dtMs / 1000;
    if (!idle && since < 250) govern(since);
    lastRender = now;

    // progress follows the scroll position, eased
    const before = ps;
    // While the page is still settling (scroll position restored after a reload,
    // images arriving), go straight to where it is instead of climbing there.
    if (now - born < 1800 && !ready0) ps = target;
    if (now - born >= 1800) ready0 = true;
    ps += (target - ps) * (1 - Math.exp(-dt * 3.4));
    if (Math.abs(target - ps) < 0.00005) ps = target;
    const speed = Math.abs(ps - before) / Math.max(dt, 0.001);
    const rushTarget = Math.min(1, speed * 5);
    shared.uRush.value += (rushTarget - shared.uRush.value) * (1 - Math.exp(-dt * (rushTarget > shared.uRush.value ? 6 : 1.6)));
    px += (tpx - px) * (1 - Math.exp(-dt * 3));
    py += (tpy - py) * (1 - Math.exp(-dt * 3));

    shared.uTime.value += dt;
    shared.uFlow.value += dt * (1 + 3.2 * shared.uRush.value);
    draw(dt);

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
    else start();
  }
  function onLost(e: Event) {
    e.preventDefault();
    destroy();
    opts.onTier('off');
  }
  function onResize() {
    resize();
  }

  function destroy() {
    if (dead) return;
    stop();
    dead = true;
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('pointermove', onPointer);
    window.removeEventListener('resize', onResize);
    canvas.removeEventListener('webglcontextlost', onLost);
    disposeWorld();
    renderer.dispose();
  }

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  canvas.addEventListener('webglcontextlost', onLost);

  build();
  if (!document.hidden) start();

  return {
    setTier,
    destroy,
    /** Draw one frame at a given progress, size and time, and hand it back as an image. For the still images. */
    snapshot(p: number, w: number, h: number, time = 14.2, type = 'image/webp', quality = 0.84): Promise<Blob | null> {
      const keep = { ps, time: shared.uTime.value, flow: shared.uFlow.value, rush: shared.uRush.value, px, py };
      fixedSize = [w, h];
      ps = p;
      px = py = 0;
      shared.uTime.value = time;
      shared.uFlow.value = time;
      shared.uRush.value = 0;
      draw(0);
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
    bench(count = 40, p = ps) {
      const gl = renderer.getContext();
      const px1 = new Uint8Array(4);
      // reading a pixel back is the one call that really waits for the GPU
      const sync = () => {
        renderer.setRenderTarget(null);
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px1);
      };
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
      return { ms, width, height, tier };
    },
    /** The live scene, for inspection while developing. */
    scene: () => scene,
    stats(): EngineStats {
      return {
        fps: Math.round(fps),
        tier,
        scale,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        progress: ps,
        idle,
        running,
        frames: drawn,
      };
    },
  };
}

export type Engine = ReturnType<typeof startEngine>;
