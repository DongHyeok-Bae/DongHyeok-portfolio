// Golden light ribbons: long luminous streams of dreamsand that sweep in over the dunes, wrap the
// stairs and lead up to the guide star (MeshLine-style, written here: no dependency).
//
// Each ribbon follows a route: a CatmullRom curve through control points, every point tagged with
// the step of the stairs it belongs to (tags only increase along a route). Out in the desert a route
// hugs the dunes, on the stairs it winds round them, past the last step it spirals up toward the
// star, closing in. The scroll pulls the ribbon's head up its route: the head sits at the tag
// `walker + lead`, and only the last `len` metres behind it are drawn, fading out at the tail.
//
// Drawing: every frame the drawn part of each ribbon is sampled afresh (a fixed number of points,
// so it stays smooth however long the route) into one dynamic strip per ribbon, all in one draw. The
// strip is a camera-facing band in world space (perspective width, no screen-space maths, so it
// passes behind the eye without breaking). The shader gives it a hot core, a soft glow, bright
// pulses running toward the head, flecks of sparkle and a flare at the head; additive, HDR, so the
// bloom makes it shine. Never thinner than a few pixels: far away it widens and dims instead of
// shimmering.
//
// The heads also throw light: the brightest few become the moving gold lights uDream[] that wash
// over the dunes and the steps (glsl.ts DREAM_LIGHT_GLSL). And the swarm (dreamsand.ts) reads the
// routes from a float texture to stream along the ribbons.
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  DataTexture,
  DoubleSide,
  DynamicDrawUsage,
  FloatType,
  Mesh,
  NearestFilter,
  RGBAFormat,
  ShaderMaterial,
  Vector3,
  Vector4,
  type IUniform,
  type PerspectiveCamera,
} from 'three';
import { COMMON_GLSL, OUT_GLSL } from './glsl';
import { N_STEPS, STAR_DIR, riverZ, stairPos, terrainH } from './layout';
import type { TierSpec } from '../config';
import type { Fx } from './look';

/** Routes there are (the tier draws the first TierSpec.ribbons of them). */
export const RIBBON_MAX = 8;
/** Samples per route in the texture the swarm reads. */
export const ROUTE_TEX = 512;
/** Pulses from the UI that can run at once (link.ts). */
const UI_PULSES = 2;
/** How fast a UI pulse runs toward the head (m/s) and how long it lasts (s). */
const PULSE_SPEED = 34;
const PULSE_LIFE = 1.25;
/** Metres between samples of a route's own table. */
const STEP = 0.5;

type P = [number, number, number, number]; // x, y, z, tag (step)

interface RouteDef {
  pts: P[];
  /** steps ahead of the walker the head runs */
  lead: number;
  /** metres drawn behind the head */
  len: number;
  /** half-width of the band (glow included), metres */
  width: number;
  /** speed of the pulses, m/s */
  speed: number;
}

// ── route building ─────────────────────────────────────────────────────────
const ground = (x: number, z: number) => Math.max(terrainH(x, z), 0);
const TAU = Math.PI * 2;
// two directions across the way to the star, for the spiral that closes in on it
const SX: [number, number, number] = [1, 0, 0];
const SY: [number, number, number] = [
  STAR_DIR[1] * SX[2] - STAR_DIR[2] * SX[1],
  STAR_DIR[2] * SX[0] - STAR_DIR[0] * SX[2],
  STAR_DIR[0] * SX[1] - STAR_DIR[1] * SX[0],
];

/** Low over the dunes between waypoints (x, z, lift, tag), about every 12 m. */
function overDunes(way: [number, number, number, number][]): P[] {
  const out: P[] = [];
  for (let i = 0; i < way.length; i++) {
    const [x, z, lift, tag] = way[i];
    out.push([x, ground(x, z) + lift, z, tag]);
    const nx = way[i + 1];
    if (!nx) break;
    const dx = nx[0] - x;
    const dz = nx[1] - z;
    const L = Math.hypot(dx, dz);
    const n = Math.floor(L / 12);
    for (let k = 1; k < n; k++) {
      const t = k / n;
      // a gentle S across the way (it would read as a straight beam otherwise)
      const sway = Math.sin(t * Math.PI) * Math.sin(t * Math.PI * 2 + i) * Math.min(16, L * 0.2);
      const px = x + dx * t - (dz / L) * sway;
      const pz = z + dz * t + (dx / L) * sway;
      // and up and down (seen from about its own height, a sideways S would flatten into a line)
      const rise = Math.sin(t * Math.PI) * Math.min(5, L * 0.07) * Math.sin(t * Math.PI * 2.5 + i * 1.7);
      out.push([px, ground(px, pz) + lift + (nx[2] - lift) * t + Math.max(rise, -lift * 0.6), pz, tag + (nx[3] - tag) * t]);
    }
  }
  return out;
}

/** Round the stairs: an ellipse (rx across, ry up) about the line of the treads, `turn` steps a turn. */
function helix(s0: number, s1: number, rx: number, ry: number, turn: number, phase: number, lift = -0.4, step = 1.5): P[] {
  const out: P[] = [];
  for (let s = s0; s <= s1 + 1e-6; s += step) {
    const c = stairPos(s);
    const th = (s / turn) * TAU + phase;
    out.push([c[0] + Math.cos(th) * rx, c[1] + lift + Math.sin(th) * ry, c[2] - 0.5, s]);
  }
  return out;
}

/** Past the last step: up toward the guide star, spiralling and closing in. */
function toStar(from: readonly number[], tag0: number, r: number, phase: number, reach = 330): P[] {
  const out: P[] = [];
  for (const d of [8, 20, 36, 58, 86, 120, 165, 220, 280, reach]) {
    if (d > reach) break;
    // closing in without turning: seen end-on (the last shot looks at the star) any spiral drew
    // loops, a tangle round the star; straight in, the streams read as rays converging on it
    const rr = r * Math.max(0, 1 - d / (reach * 1.05)) * (1 + 0.5 * Math.sin((d / reach) * Math.PI));
    const th = phase + (d / reach) * TAU * 0.06;
    out.push([
      from[0] + STAR_DIR[0] * d + (SX[0] * Math.cos(th) + SY[0] * Math.sin(th)) * rr,
      from[1] + STAR_DIR[1] * d + (SX[1] * Math.cos(th) + SY[1] * Math.sin(th)) * rr,
      from[2] + STAR_DIR[2] * d + (SX[2] * Math.cos(th) + SY[2] * Math.sin(th)) * rr,
      tag0 + d * 0.3,
    ]);
  }
  return out;
}

function above(s0: number, s1: number, f: (s: number, c: readonly number[]) => [number, number], step = 2.5): P[] {
  const out: P[] = [];
  for (let s = s0; s <= s1 + 1e-6; s += step) {
    const c = stairPos(s);
    const [dx, dy] = f(s, c);
    out.push([c[0] + dx, c[1] + dy, c[2] - 0.5, s]);
  }
  return out;
}

function routes(): RouteDef[] {
  const top = stairPos(N_STEPS);
  return [
    // 0 · the first stream: in from the dunes ahead on the left, over the flow, past the child, round the stairs
    {
      pts: [
        ...overDunes([[-150, -120, 9, -50], [-95, -95, 6, -40], [-55, -62, 4.5, -30], [-38, -30, 3.5, -20], [-26, -8, 2.6, -12], [-12, 4, 1.9, -5], [-3, 4, 1.5, -2]]),
        ...helix(0, N_STEPS, 2.5, 1.5, 32, Math.PI),
        ...toStar(top, N_STEPS, 2.5, 0),
      ],
      lead: 10,
      len: 100,
      width: 0.375,
      speed: 13,
    },
    // 1 · its twin, in from the dunes ahead on the right, turning the other way round the stairs
    {
      pts: [
        ...overDunes([[130, -110, 8, -48], [85, -78, 6, -36], [48, -44, 4, -22], [22, -18, 3, -11], [9, -3, 2, -4]]),
        ...helix(0, N_STEPS, 3.3, 2.0, -44, 0),
        ...toStar(top, N_STEPS, 3.3, Math.PI),
      ],
      lead: 14,
      len: 90,
      width: 0.345,
      speed: 15,
    },
    // 2 · from far out north-north-east, landing on the stairs above the crossing
    {
      pts: [
        ...overDunes([[150, -150, 10, -10], [100, -118, 7, 2], [58, -84, 5, 13], [28, -55, 4, 22], [10, -38, 3.6, 29]]),
        ...above(34, N_STEPS, (s) => [2.6 * Math.sin(s * 0.16 + 1), 2.4 + 0.8 * Math.sin(s * 0.11)]),
        ...toStar(top, N_STEPS + 2, 4, 1.3),
      ],
      lead: 16,
      len: 95,
      width: 0.315,
      speed: 17,
    },
    // 3 · the flow rider: along the gold flow from the far east, then up over the crossing
    {
      pts: [
        ...Array.from({ length: 11 }, (_, i): P => {
          const x = 214 - i * 19;
          return [x, 1.3 + 0.4 * Math.sin(x / 23), riverZ(x) + 3.2 * Math.sin(x / 37), -12 + i * 5];
        }),
        [8, 4.6, riverZ(8) - 2.5, 41],
        ...helix(46, N_STEPS, 5, 2.6, 58, 0, 1, 2),
        ...toStar(top, N_STEPS + 1, 5, 2.1),
      ],
      lead: 12,
      len: 110,
      width: 0.375,
      speed: 14,
    },
    // 4 · from far out north-west, joining past the crossing
    {
      pts: [
        ...overDunes([[-170, -170, 9, 30], [-120, -140, 7, 40], [-75, -110, 5, 50], [-38, -84, 4.5, 57], [-14, -70, 5, 62]]),
        ...above(66, N_STEPS, (s) => [-2.8 * Math.sin(s * 0.13), 3.2 + 0.9 * Math.sin(s * 0.09 + 2)]),
        ...toStar(top, N_STEPS + 2, 6, 3.4),
      ],
      lead: 18,
      len: 72,
      width: 0.33,
      speed: 16,
    },
    // 5 · a high arc down out of the north-eastern sky, over the upper flights
    {
      pts: [
        [170, 50, -190, 40],
        [118, 30, -205, 48],
        [70, 47, -160, 56],
        [62, 28, -118, 64],
        [24, stairPos(78)[1] + 9, -96, 76],
        ...above(86, N_STEPS, (s) => [1.6 * Math.sin(s * 0.2), 4 + 1.2 * Math.sin(s * 0.14)]),
        ...toStar(top, N_STEPS + 2, 7, 4.6),
      ],
      lead: 20,
      len: 90,
      width: 0.375,
      speed: 18,
    },
    // 6 · up out of the flow, weaving under the treads
    {
      pts: [
        [14, 0.6, riverZ(14), 24],
        [7, 2.4, -33, 30],
        ...above(36, N_STEPS, (s) => [3.2 * Math.sin(s * 0.21), -2.6 - 0.6 * Math.cos(s * 0.17)], 2),
        ...toStar(top, N_STEPS + 1, 3, 5.5),
      ],
      lead: 22,
      len: 70,
      width: 0.285,
      speed: 15,
    },
    // 7 · straight for the star from the upper flights
    {
      pts: [
        [-7, stairPos(78)[1] - 2, -78, 70],
        [-4, stairPos(90)[1] + 2, -90, 84],
        ...toStar([-3, stairPos(96)[1] + 3, -96], 96, 9, 0.7, 420),
      ],
      lead: 26,
      len: 150,
      width: 0.42,
      speed: 20,
    },
  ];
}

/** A route as a table: points every STEP metres of arc, and the tag at each. */
interface Table {
  pos: Float32Array;
  tag: Float32Array;
  n: number;
  /** metres between samples (≈ STEP) */
  ds: number;
  length: number;
}

function tabulate(def: RouteDef): Table {
  const v = def.pts.map((p) => new Vector3(p[0], p[1], p[2]));
  const curve = new CatmullRomCurve3(v, false, 'centripetal');
  curve.arcLengthDivisions = Math.max(400, v.length * 30);
  const length = curve.getLength();
  const n = Math.max(2, Math.ceil(length / STEP) + 1);
  const pos = new Float32Array(n * 3);
  const tag = new Float32Array(n);
  const last = def.pts.length - 1;
  const p = new Vector3();
  let prev = -Infinity;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const t = curve.getUtoTmapping(u, 0); // (distance 0 = none given: map u)
    curve.getPoint(t, p);
    pos.set([p.x, p.y, p.z], i * 3);
    const f = t * last;
    const k = Math.min(last - 1, Math.floor(f));
    const g = def.pts[k][3] + (def.pts[k + 1][3] - def.pts[k][3]) * (f - k);
    prev = Math.max(prev + 1e-5, g); // strictly increasing, so it can be searched
    tag[i] = prev;
  }
  return { pos, tag, n, ds: length / (n - 1), length };
}

/** Arc length (m) where the route reaches tag `g` (clamped to the route). */
function arcForTag(t: Table, g: number) {
  if (g <= t.tag[0]) return 0;
  if (g >= t.tag[t.n - 1]) return t.length;
  let lo = 0;
  let hi = t.n - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (t.tag[mid] <= g) lo = mid;
    else hi = mid;
  }
  const f = (g - t.tag[lo]) / Math.max(1e-6, t.tag[hi] - t.tag[lo]);
  return (lo + f) * t.ds;
}

/** Point at arc length `a` (m), into out[o..o+2]. */
function pointAt(t: Table, a: number, out: Float32Array, o: number) {
  const f = Math.min(t.n - 1.0001, Math.max(0, a / t.ds));
  const i = Math.floor(f);
  const k = f - i;
  const A = i * 3;
  out[o] = t.pos[A] + (t.pos[A + 3] - t.pos[A]) * k;
  out[o + 1] = t.pos[A + 1] + (t.pos[A + 4] - t.pos[A + 1]) * k;
  out[o + 2] = t.pos[A + 2] + (t.pos[A + 5] - t.pos[A + 2]) * k;
}

export type Ribbons = ReturnType<typeof createRibbons>;

export function createRibbons(spec: TierSpec, shared: Record<string, IUniform>, defines: Record<string, string>) {
  const count = Math.min(RIBBON_MAX, spec.ribbons);
  const defs = routes().slice(0, count);
  const tables = defs.map(tabulate);
  const M = spec.ribbonPts;

  // ── geometry: one band of M points (2 vertices each) per ribbon ──
  const nv = count * M * 2;
  const position = new BufferAttribute(new Float32Array(nv * 3), 3).setUsage(DynamicDrawUsage);
  const aTan = new BufferAttribute(new Float32Array(nv * 3), 3).setUsage(DynamicDrawUsage);
  const aArc = new BufferAttribute(new Float32Array(nv), 1).setUsage(DynamicDrawUsage);
  const uvs = new Float32Array(nv * 2);
  const rib = new Float32Array(nv);
  const index: number[] = [];
  for (let r = 0; r < count; r++) {
    for (let k = 0; k < M; k++) {
      const v = (r * M + k) * 2;
      for (let s = 0; s < 2; s++) {
        uvs[(v + s) * 2] = k / (M - 1); // 0 at the head .. 1 at the tail
        uvs[(v + s) * 2 + 1] = s ? 1 : -1;
        rib[v + s] = r;
      }
      if (k < M - 1) index.push(v, v + 1, v + 2, v + 2, v + 1, v + 3);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', position);
  geo.setAttribute('aTan', aTan);
  geo.setAttribute('aArc', aArc);
  geo.setAttribute('aUv', new BufferAttribute(uvs, 2));
  geo.setAttribute('aRib', new BufferAttribute(rib, 1));
  geo.setIndex(index);

  /** per ribbon: x alpha, y half-width (m), z pulse speed, w drawn length (m) */
  const ribA = Array.from({ length: RIBBON_MAX }, () => new Vector4());
  defs.forEach((d, r) => ribA[r].set(0, d.width, d.speed, d.len));
  /**
   * Pulses sent from the UI (link.ts, 'world:pulse'): a bright front running toward the head with a
   * trail behind it. Per pulse: x ribbon (-1 none), y front (arc, m), z strength, w trail (m).
   */
  const uiPulse = Array.from({ length: UI_PULSES }, () => new Vector4(-1, 0, 0, 14));
  let nextPulse = 0;
  const uniforms = {
    ...shared,
    uRibA: { value: ribA },
    uGlowK: { value: 1 },
    uTeal: { value: 0 },
    uConv: { value: 0 },
    uPulse: { value: uiPulse },
  };
  const wide = 'DIRECT_OUT' in defines; // no bloom on this tier: the band carries its own glow
  const mesh = new Mesh(
    geo,
    new ShaderMaterial({
      uniforms,
      defines: { ...defines, RIB: String(RIBBON_MAX), ...(wide ? { WIDE: '' } : {}) },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
      blending: AdditiveBlending,
      vertexShader: /* glsl */ `
        ${COMMON_GLSL}
        uniform vec4 uRibA[RIB];
        attribute vec3 aTan;
        attribute float aArc;
        attribute vec2 aUv;
        attribute float aRib;
        varying vec4 vB;   // along (0 head .. 1 tail), across (-1..1), arc (m), ribbon
        varying vec3 vW;
        varying float vI;
        void main(){
          int r = int(aRib + 0.5);
          vec4 R = uRibA[r];
          vB = vec4(aUv, aArc, aRib);
          if (R.x < 0.002) { gl_Position = vec4(0.0, 0.0, 2.0, 1.0); vI = 0.0; vW = position; return; }
          vec3 toCam = uCam - position;
          float dist = length(toCam);
          vec3 c = cross(aTan, toCam/max(dist, 1e-3));
          float cl = length(c);
          vec3 side = cl > 1e-4 ? c/cl : vec3(0.0, 1.0, 0.0);
          // the band breathes a little along its length
          float w = R.y*(0.82 + 0.36*sin(aArc*0.13 - uTime*1.3 + aRib*7.0));
          #ifdef WIDE
          w *= 1.3;
          #endif
          // never thinner than ~2.5 px: wider and dimmer instead (it would shimmer)
          float wq = max(w, 2.5*dist/uProj);
          vI = R.x*w/wq;
          vec3 wp = position + side*aUv.y*wq;
          vW = wp;
          gl_Position = projectionMatrix*viewMatrix*vec4(wp, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        ${COMMON_GLSL}
        ${OUT_GLSL}
        uniform vec4 uRibA[RIB];
        uniform float uGlowK;
        uniform float uTeal;
        uniform float uConv;
        uniform vec4 uPulse[${UI_PULSES}];
        varying vec4 vB;
        varying vec3 vW;
        varying float vI;
        // a pulse sent from the UI: a hot front running to the head, a trail fading behind it
        float uiPulse(float rid, float arc){
          float s = 0.0;
          for (int i = 0; i < ${UI_PULSES}; i++){
            vec4 P = uPulse[i];
            if (P.z > 0.001 && abs(P.x - rid) < 0.5){
              float d = arc - P.y;
              s += P.z*(exp(-d*d*0.5)*1.4 + (d < 0.0 ? exp(d/P.w)*0.6 : 0.0));
            }
          }
          return s;
        }
        void main(){
          if (vI < 0.001) discard;
          float t = clamp(vB.x, 0.0, 1.0), a = min(abs(vB.y), 1.0), arc = vB.z, rid = vB.w;
          int r = int(rid + 0.5);
          vec4 R = uRibA[r];
          float seed = hash11(rid*13.7 + 1.3);
          // across: a hot thin core in a soft glow
          float core = exp(-a*a*60.0);
          #ifdef WIDE
          float glow = exp(-a*a*4.5)*0.55;
          #else
          float glow = exp(-a*a*6.0)*0.5;
          #endif
          // along: a flare at the head, a long fade to the tail
          float headM = 1.2/R.w;                       // the head is about a metre long
          // (drawn on into the star, the stream stays bright past the eye and fades only at its very end)
          float ends = smoothstep(0.0, headM*1.5, t)*mix((1.0 - t)*(1.0 - t), 1.0 - smoothstep(0.7, 1.0, t), uConv);
          float flare = exp(-t*t/(headM*headM*2.0))*0.5;
          // pulses running toward the head: a sharp front, a trail behind it
          float ph = clamp(fract((arc - uTime*R.z)/41.0 + seed), 0.0, 1.0);
          float ph4 = ph*ph*ph*ph;
          float pulse = ph4*ph4*ph4*ph*ph*smoothstep(1.0, 0.975, ph);
          float ph2 = fract((arc - uTime*R.z*1.6)/13.0 + seed*3.1);
          float flick = 0.5 + 0.5*sin(ph2*6.2832);
          // specks of glitter carried along (round: about 0.15 m across)
          float cu = arc*2.2 - uTime*R.z*0.6;
          float hs = hash11(floor(cu)*1.37 + seed*91.0);
          float along = (fract(cu) - 0.5)*(0.45/max(R.y, 0.05));
          float tw = clamp(0.5 + 0.5*sin(uTime*(3.0 + 6.0*hs) + hs*50.0), 0.0, 1.0);
          float tw3 = tw*tw*tw;
          float spark = step(0.86, hs)*tw3*tw3*exp(-(along*along + a*a)*30.0);

          float up = uiPulse(rid, arc);
          float k = (0.42 + 1.9*pulse + 0.22*flick + 1.6*up)*ends;
          vec3 hot = mix(DREAM_AMBER, DREAM_CORE, core*0.85);
          vec3 col = hot*(core*3.0 + glow)*k;
          col += DREAM_CORE*(spark*5.0*ends + flare*core*7.0 + flare*glow*1.2 + up*core*3.5*ends);
          // a touch of MAGNO teal in the glow of the second ribbon (the MAGNO chapter)
          col = mix(col, MAGNO_TEAL*dot(col, vec3(0.33))*2.6, (r == 1 ? uTeal : 0.0)*(1.0 - core)*0.55);
          col *= vI*uGlowK*0.7;
          // light: it fades into the night with distance (a little more gently than the sand does)
          col *= 1.0 - 0.85*fogAmount(vW);
          // and further out than the climb they dim more (seen from their own height, far approaches
          // read as straight lines ruled across the sky); the streams into the star stay bright
          float far = length(vW - uCam);
          col *= mix(1.0, 0.15, smoothstep(30.0, 110.0, far)*(1.0 - smoothstep(60.0, 110.0, vW.y)));
          gl_FragColor = worldGlow(max(col, vec3(0.0)));
        }`,
    }),
  );
  mesh.renderOrder = 4;
  mesh.frustumCulled = false;

  // ── the routes, for the swarm: ROUTE_TEX samples per route (xyz, tag), one row per ribbon ──
  const rt = new Float32Array(ROUTE_TEX * RIBBON_MAX * 4);
  const tmp = new Float32Array(3);
  tables.forEach((t, r) => {
    for (let i = 0; i < ROUTE_TEX; i++) {
      const a = (i / (ROUTE_TEX - 1)) * t.length;
      pointAt(t, a, tmp, 0);
      const o = (r * ROUTE_TEX + i) * 4;
      rt[o] = tmp[0];
      rt[o + 1] = tmp[1];
      rt[o + 2] = tmp[2];
      rt[o + 3] = t.tag[Math.min(t.n - 1, Math.round(a / t.ds))];
    }
  });
  const routeTex = new DataTexture(rt, ROUTE_TEX, RIBBON_MAX, RGBAFormat, FloatType);
  routeTex.minFilter = routeTex.magFilter = NearestFilter;
  routeTex.generateMipmaps = false;
  routeTex.needsUpdate = true;
  /** for the swarm: x head arc (m), y drawn length (m), z alpha, w route length (m) */
  const state = Array.from({ length: RIBBON_MAX }, () => new Vector4());

  const pos = position.array as Float32Array;
  const tan = aTan.array as Float32Array;
  const arcs = aArc.array as Float32Array;
  const a0 = new Float32Array(3);
  const a1 = new Float32Array(3);
  const lightPos = Array.from({ length: count }, () => new Vector3());
  const lightScore: { r: number; s: number }[] = [];
  let clock = 0;
  const probe = new Vector3();
  const seen = new Vector3();

  return {
    mesh,
    count,
    routeTex,
    state,
    /**
     * Move the heads with the walker. fx: the scene's dreamsand (ribbons shown, glow, converge,
     * teal); rush 0..1 scroll speed; lights: uDream[] to fill (strongest first).
     */
    update(dt: number, walker: number, fx: Fx, rush: number, cam: Vector3, lights: Vector4[]) {
      clock += dt;
      const shown = Math.min(fx.ribbons, count);
      uniforms.uGlowK.value = fx.glow;
      uniforms.uTeal.value = fx.teal;
      uniforms.uConv.value = fx.converge;
      lightScore.length = 0;
      const up = Math.min(1, Math.max(0, (walker - 52) / 34));
      const shorten = 1 - 0.5 * up * up * (3 - 2 * up);
      for (let r = 0; r < count; r++) {
        const d = defs[r];
        const t = tables[r];
        const alpha = Math.min(1, Math.max(0, shown - r));
        const R = ribA[r];
        R.x = alpha;
        const st = state[r];
        if (alpha < 0.002) {
          st.set(0, 0, 0, t.length);
          continue;
        }
        // the head runs ahead of the walker; near the top (converge) it is drawn on up into the star
        // while the tail stays by the climb, so the streams pour past the eye toward the star
        const base = walker + d.lead + rush * 5;
        const head = arcForTag(t, base + fx.converge * 75);
        // up the steep flights the streams are drawn shorter: they wrap the stairs, and their long
        // approaches over the dunes (seen from about their own height) would rule lines across the sky
        const tail = Math.max(0, arcForTag(t, base) - d.len * shorten * (1 - 0.45 * fx.converge));
        const len = Math.max(0, head - tail);
        R.w = Math.max(len, 1);
        st.set(head, len, alpha, t.length);
        // the band: M points from the head back to the tail
        for (let k = 0; k < M; k++) {
          const a = head - (len * k) / (M - 1);
          const v = (r * M + k) * 2;
          pointAt(t, a, pos, v * 3);
          pointAt(t, a - 0.6, a0, 0);
          pointAt(t, a + 0.6, a1, 0);
          let tx = a1[0] - a0[0];
          let ty = a1[1] - a0[1];
          let tz = a1[2] - a0[2];
          const l = Math.hypot(tx, ty, tz) || 1;
          tx /= l;
          ty /= l;
          tz /= l;
          tan[v * 3] = tan[v * 3 + 3] = tx;
          tan[v * 3 + 1] = tan[v * 3 + 4] = ty;
          tan[v * 3 + 2] = tan[v * 3 + 5] = tz;
          pos[v * 3 + 3] = pos[v * 3];
          pos[v * 3 + 4] = pos[v * 3 + 1];
          pos[v * 3 + 5] = pos[v * 3 + 2];
          arcs[v] = arcs[v + 1] = a;
        }
        // its light: where the head would be without the pull to the star (near the climb)
        pointAt(t, Math.max(0, arcForTag(t, base) - 1.5), a0, 0);
        lightPos[r].set(a0[0], a0[1], a0[2]);
        const dc = lightPos[r].distanceToSquared(cam);
        lightScore.push({ r, s: (alpha * fx.glow) / (1 + dc / 1600) });
      }
      position.needsUpdate = true;
      aTan.needsUpdate = true;
      aArc.needsUpdate = true;
      // the brightest heads light the sand; the light flickers with the pulses a little
      lightScore.sort((x, y) => y.s - x.s);
      for (let i = 0; i < lights.length; i++) {
        const L = lights[i];
        const e = lightScore[i];
        if (!e) {
          L.set(0, -1e3, 0, 0);
          continue;
        }
        const p = lightPos[e.r];
        const flick = 0.85 + 0.15 * Math.sin(clock * (2.3 + e.r) + e.r * 1.7);
        L.set(p.x, p.y, p.z, Math.min(1, Math.max(0, shown - e.r)) * fx.glow * 1.0 * flick);
      }
      // UI pulses run on toward the head and fade
      for (const P of uiPulse) {
        if (P.z <= 0) continue;
        P.y += PULSE_SPEED * dt;
        const head = P.x >= 0 && P.x < count ? state[P.x].x : 0;
        P.z *= Math.exp(-dt * (P.y > head + 4 ? 9 : 2.4 / PULSE_LIFE));
        if (P.z < 0.015) P.set(-1, 0, 0, P.w);
      }
    },
    /** A UI pulse is running (frames should keep coming). */
    pulsing() {
      return uiPulse.some((P) => P.z > 0);
    },
    /**
     * Send a pulse down ribbon `r` past `arc` (m) toward its head (link.ts, 'world:pulse').
     * A second pulse on the same ribbon restarts the oldest.
     */
    pulse(r: number, arc: number, strength = 1) {
      const P = uiPulse[nextPulse];
      nextPulse = (nextPulse + 1) % UI_PULSES;
      // start well behind that point (and behind the head), so the front visibly runs past it
      const head = state[r]?.x ?? arc;
      const tail = head - (state[r]?.y ?? 0);
      P.set(r, Math.max(tail, Math.min(arc - 12, head - 22)), Math.min(1.5, strength), 10 + 6 * strength);
    },
    /**
     * The point of a drawn ribbon nearest a point of the screen (NDC, -1..1), measured on screen
     * (aspect-corrected). Null when no ribbon is in front of the camera.
     */
    nearest(camera: PerspectiveCamera, nx: number, ny: number) {
      let best: { r: number; arc: number; d: number; at: Vector3 } | null = null;
      const asp = camera.aspect;
      for (let r = 0; r < count; r++) {
        if (ribA[r].x < 0.05) continue;
        for (let k = 0; k < M; k += 3) {
          const v = (r * M + k) * 2 * 3;
          probe.set(pos[v], pos[v + 1], pos[v + 2]);
          seen.copy(probe).project(camera);
          if (seen.z > 1 || seen.z < -1 || Math.abs(seen.x) > 1.15 || Math.abs(seen.y) > 1.15) continue;
          const dx = (seen.x - nx) * asp;
          const dy = seen.y - ny;
          const d = dx * dx + dy * dy;
          if (!best || d < best.d) best = { r, arc: arcs[(r * M + k) * 2], d, at: probe.clone() };
        }
      }
      if (best) best.d = Math.sqrt(best.d);
      return best;
    },
    dispose() {
      geo.dispose();
      (mesh.material as ShaderMaterial).dispose();
      routeTex.dispose();
    },
  };
}
