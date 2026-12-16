// The world and the UI layer as one thing (UI v2 brief §1). Two directions:
//
//   world → UI   lightOf(): where the guide star is on screen and how much gold light the scene
//                gives, published by index.ts on <html> as --world-star-x/-y and --world-glow, so
//                glass tiles light up on the side facing the star.
//   UI → world   createSparks(): a small burst of gold sand sparks at a point of the world. Used for
//                'world:pulse' (sparks where the pointer touched a tile, plus a pulse down the
//                nearest light ribbon, ribbons.ts) and 'world:burst' (sparks off the stairs, plus the
//                swarm thrown out through uRush, engine.ts).
//
// Both are cheap: one Points draw of 60-140 grains that is skipped while nothing is bursting, and
// a few vector operations a frame for the light.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial, Vector3, Vector4, type IUniform, type PerspectiveCamera } from 'three';
import type { TierSpec } from '../config';
import { COMMON_GLSL, OUT_GLSL } from './glsl';
import { STAR_DIR } from './layout';
import type { Fx } from './look';

/** Emitters: 0 the pulse (a tile was touched), 1 the burst (a chapter opened). */
export const SPARK_PULSE = 0;
export const SPARK_BURST = 1;

export interface SparkShot {
  /** world position of the centre */
  at: Vector3;
  /** how far the sparks fly out (m) */
  radius: number;
  /** brightness, 0..1.5 */
  strength: number;
  /** seconds a spark lives (the longest) */
  life: number;
  /** upward drift (m/s) */
  lift: number;
}

/**
 * Gold sparks thrown out from a point and settling as they fade. Each grain belongs to one emitter
 * (the first 30% to the pulse, the rest to the burst); positions are computed in the vertex shader
 * from the emitter's start time, so firing is two uniform writes.
 */
export function createSparks(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const n = Math.max(24, spec.sparks);
  const nPulse = Math.round(n * 0.3);
  const rnd = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    rnd[i * 4] = Math.random();
    rnd[i * 4 + 1] = Math.random();
    rnd[i * 4 + 2] = Math.random();
    rnd[i * 4 + 3] = i < nPulse ? SPARK_PULSE : SPARK_BURST;
  }
  const g = new BufferGeometry();
  // (the position attribute is unused, the shader places every grain; three needs one for the count)
  g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aRnd', new BufferAttribute(rnd, 4));

  /** per emitter: xyz centre, w start (uTime) */
  const at = [new Vector4(0, -1e3, 0, -100), new Vector4(0, -1e3, 0, -100)];
  /** per emitter: x radius (m), y strength, z life (s), w lift (m/s) */
  const par = [new Vector4(), new Vector4()];
  const uniforms = { ...shared, uSpk: { value: at }, uSpkP: { value: par } };
  const points = new Points(
    g,
    new ShaderMaterial({
      uniforms,
      defines,
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        uniform vec4 uSpk[2];
        uniform vec4 uSpkP[2];
        attribute vec4 aRnd;
        varying vec3 vC;
        void main(){
          vC = vec3(0.0);
          bool burst = aRnd.w > 0.5;
          vec4 S = burst ? uSpk[1] : uSpk[0];
          vec4 P = burst ? uSpkP[1] : uSpkP[0];
          float life = P.z*(0.55 + 0.45*aRnd.x);
          float age = uTime - S.w;
          float u = age/max(life, 1e-3);
          if (P.y <= 0.0 || u < 0.0 || u > 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 1.0; return; }
          // out and mostly up (sand thrown into the air, not a firework), fast then settling; the
          // burst rises more, so it reads against the sky rather than the gold sand
          float th = aRnd.y*6.2832;
          float ct = aRnd.z*2.0 - 1.0;
          float st = sqrt(max(0.0, 1.0 - ct*ct));
          vec3 dir = vec3(st*cos(th), burst ? ct*0.45 + 0.6 : ct*0.55 + 0.25, st*sin(th));
          // each grain its own speed and reach: a filled puff, not a shell
          float r2 = fract(aRnd.x*7.31 + aRnd.z*3.7);
          float go = 1.0 - pow(1.0 - u, 2.0 + 3.0*r2);
          float reach = P.x*(0.12 + 0.88*pow(aRnd.x, 1.4));
          // a slow swirl, so they read as sand in the air
          float sw = (aRnd.y - 0.5)*2.4*u;
          vec3 d2 = vec3(dir.x*cos(sw) - dir.z*sin(sw), dir.y, dir.x*sin(sw) + dir.z*cos(sw));
          // the burst leaves along a few steps of the stairs (which run north, -z), and the wind takes it
          vec3 from = burst ? vec3((r2 - 0.5)*0.5, 0.0, (fract(aRnd.y*11.3) - 0.5)*2.2)*P.x*0.5 : vec3(0.0);
          vec3 wind = vec3(WIND.x, 0.0, WIND.y)*age*P.x*0.25;
          vec3 wp = S.xyz + from + d2*reach*go + wind + vec3(0.0, P.w*age - 0.35*P.x*age*age, 0.0);
          vec4 mv = viewMatrix*vec4(wp, 1.0);
          float size = (0.012 + 0.022*fract(aRnd.x*7.31 + aRnd.z))*P.x*uProj/max(-mv.z, 0.1);
          float tw = 0.5 + 0.5*sin(uTime*(8.0 + 16.0*aRnd.z) + aRnd.y*40.0);
          float a = smoothstep(0.0, 0.06, u)*(1.0 - smoothstep(0.35, 1.0, u))*P.y;
          gl_PointSize = clamp(size, 1.5, 7.0);
          // small points carry their light in fewer pixels
          vec3 col = mix(DREAM_GOLD, DREAM_CORE, tw*tw*(0.4 + 0.6*aRnd.z))*(1.4 + 3.2*tw*tw);
          vC = fadeFog(col, wp)*a*clamp(size/1.5, 0.35, 1.0);
          gl_Position = projectionMatrix*mv;
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        varying vec3 vC;
        void main(){
          float r = length(gl_PointCoord - 0.5)*2.0;
          float a = smoothstep(1.0, 0.4, r) + 0.7*exp(-r*r*14.0);
          if (a*max(vC.r, max(vC.g, vC.b)) < 0.002) discard;
          gl_FragColor = worldGlow(vC*a);
        }`,
    }),
  );
  points.renderOrder = 5.6;
  points.frustumCulled = false;

  const until = [0, 0];
  return {
    points,
    /** Fire emitter `e` at time `now` (the engine's uTime). */
    fire(e: number, shot: SparkShot, now: number) {
      at[e].set(shot.at.x, shot.at.y, shot.at.z, now);
      par[e].set(shot.radius, shot.strength, shot.life, shot.lift);
      until[e] = now + shot.life;
    },
    /** Something is in the air at `now` (else the draw is skipped). */
    active(now: number) {
      return now < until[0] || now < until[1];
    },
    /** Skip the draw while nothing is bursting (the program stays compiled: it was visible then). */
    update(now: number) {
      points.visible = now < until[0] || now < until[1];
    },
    dispose() {
      g.dispose();
      (points.material as ShaderMaterial).dispose();
    },
  };
}

export type Sparks = ReturnType<typeof createSparks>;

// ── world → UI light ─────────────────────────────────────────────────────

export interface WorldLight {
  /** 0..1 gold strength of the scene as seen now */
  glow: number;
  /** where the guide star is on screen, 0..100 % (off screen: the edge point in its direction) */
  x: number;
  y: number;
  /** 0..1 how far inside the screen the star is (0: off screen) */
  on: number;
}

const v = new Vector3();
const smooth01 = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * The light the UI receives. `camera` must have its world matrices up to date (after a render, or
 * camera.updateMatrixWorld()). `burst` 0..1 adds the flare of a burst or pulse.
 */
export function lightOf(camera: PerspectiveCamera, fx: Fx, burst: number, out: WorldLight): WorldLight {
  v.set(STAR_DIR[0], STAR_DIR[1], STAR_DIR[2]).transformDirection(camera.matrixWorldInverse);
  const tv = Math.tan((camera.fov * Math.PI) / 360);
  let nx: number;
  let ny: number;
  if (v.z < -1e-4) {
    nx = v.x / -v.z / (tv * camera.aspect);
    ny = v.y / -v.z / tv;
  } else {
    // behind the eye: the way to turn toward it
    nx = v.x;
    ny = v.y;
  }
  const m = Math.max(Math.abs(nx), Math.abs(ny));
  const inside = v.z < -1e-4 && m <= 1;
  // 1 well inside, fading to 0 at the edges
  out.on = inside ? smooth01(1, 0.82, m) : 0;
  if (!inside) {
    if (m < 1e-6) {
      nx = 0;
      ny = 1;
    } else {
      nx /= m;
      ny /= m;
    }
  }
  out.x = Math.min(100, Math.max(0, (nx + 1) * 50));
  out.y = Math.min(100, Math.max(0, (1 - ny) * 50));
  // the scene's gold: ribbons and their lights (glow 0.85 at the top .. 1.35 at contact), the flow,
  // the streams converging on the star; brighter while the star is in view and during a burst
  const g = smooth01(0.8, 1.38, fx.glow);
  const flow = smooth01(0.8, 1.3, fx.flow);
  const glow = 0.24 + 0.46 * g + 0.1 * flow + 0.14 * fx.converge + 0.1 * out.on + 0.3 * burst;
  out.glow = Math.min(1, Math.max(0, glow));
  return out;
}
