// The dunes as textures. Pure code (no three.js): it runs in a Worker (heightfield.worker.ts)
// and, if a Worker cannot start, on the main thread (heightfield.ts).
//
// Two square levels, both baked from layout.terrainH, so the camera and the child (which call
// terrainH directly) stand exactly where the drawn ground is:
//   near — 320 m around the climb and what is seen from it (0.31 m texels at 1024)
//   far  — 1600 m out to the horizon
// Per texel:
//   hf  (RGBA16F) height (m), dh/dx, dh/dz, large-scale sand tone (0..1)
//   aux (RGBA8)   moon visibility (horizon shadow cast by the dunes, soft), crest, hollow, 1
// Both carry a full mip chain, so normals and shadows filter with distance instead of shimmering.
import { MOON_DIR, terrainH } from './layout';

export interface HFRect {
  x0: number;
  z0: number;
  size: number;
}
export const HF_NEAR: HFRect = { x0: -160, z0: -250, size: 320 };
export const HF_FAR: HFRect = { x0: -800, z0: -845, size: 1600 };

export interface BakedLevel {
  n: number;
  /** half floats, RGBA, one array per mip level (level 0 first) */
  hf: Uint16Array[];
  /** RGBA8, one array per mip level */
  aux: Uint8Array[];
}
export interface BakedField {
  near: BakedLevel;
  far: BakedLevel;
  ms: number;
}

// ── float → half (round to nearest) ─────────────────────────────────────
const f32 = new Float32Array(1);
const u32 = new Uint32Array(f32.buffer);
function toHalf(v: number) {
  f32[0] = v;
  const x = u32[0];
  let bits = (x >> 16) & 0x8000;
  let m = (x >> 12) & 0x07ff;
  const e = (x >> 23) & 0xff;
  if (e < 103) return bits;
  if (e > 142) return bits | 0x7c00;
  if (e < 113) {
    m |= 0x0800;
    return bits | ((m >> (114 - e)) + ((m >> (113 - e)) & 1));
  }
  bits |= ((e - 112) << 10) | (m >> 1);
  return bits + (m & 1);
}

// ── a little value noise for the sand tone (not the same as the shaders', on purpose) ──
function h2(ix: number, iy: number) {
  let n = (Math.imul(ix, 1597334677) + Math.imul(iy, 3812015801)) | 0;
  n = Math.imul(n ^ (n >>> 15), 2246822519);
  return ((n ^ (n >>> 13)) >>> 0) / 4294967296;
}
function vnoise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let fx = x - ix;
  let fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = h2(ix, iy);
  const b = h2(ix + 1, iy);
  const c = h2(ix, iy + 1);
  const d = h2(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

/** Heights on a grid with one texel of margin: index (i, j) ↔ centre (x0 + (i − 0.5)s, z0 + (j − 0.5)s). */
interface Grid {
  r: HFRect;
  n: number;
  s: number;
  w: number; // n + 2
  h: Float32Array;
}
function heights(r: HFRect, n: number): Grid {
  const s = r.size / n;
  const w = n + 2;
  const h = new Float32Array(w * w);
  for (let j = 0; j < w; j++) {
    const z = r.z0 + (j - 0.5) * s;
    for (let i = 0; i < w; i++) h[j * w + i] = terrainH(r.x0 + (i - 0.5) * s, z);
  }
  return { r, n, s, w, h };
}
/** Bilinear height from a grid; NaN outside it. */
function sample(g: Grid, x: number, z: number) {
  const fi = (x - g.r.x0) / g.s + 0.5;
  const fj = (z - g.r.z0) / g.s + 0.5;
  if (fi < 0 || fj < 0 || fi >= g.w - 1 || fj >= g.w - 1) return NaN;
  const i = Math.floor(fi);
  const j = Math.floor(fj);
  const tx = fi - i;
  const tz = fj - j;
  const o = j * g.w + i;
  const a = g.h[o];
  const b = g.h[o + 1];
  const c = g.h[o + g.w];
  const d = g.h[o + g.w + 1];
  return a + (b - a) * tx + (c - a) * tz + (a - b - c + d) * tx * tz;
}

function mipsF(base: Float32Array, n: number): Float32Array[] {
  const out = [base];
  let src = base;
  let sn = n;
  while (sn > 1) {
    const dn = sn >> 1;
    const dst = new Float32Array(dn * dn * 4);
    for (let j = 0; j < dn; j++)
      for (let i = 0; i < dn; i++)
        for (let c = 0; c < 4; c++) {
          const a = ((2 * j) * sn + 2 * i) * 4 + c;
          dst[(j * dn + i) * 4 + c] = 0.25 * (src[a] + src[a + 4] + src[a + sn * 4] + src[a + sn * 4 + 4]);
        }
    out.push(dst);
    src = dst;
    sn = dn;
  }
  return out;
}

/** Moon visibility on an ns × ns grid over the level (shadows are soft: they need fewer texels). */
function moonShadow(g: Grid, ns: number, near: Grid | null, far: Grid): Float32Array {
  const hl = Math.hypot(MOON_DIR[0], MOON_DIR[2]);
  const mx = MOON_DIR[0] / hl;
  const mz = MOON_DIR[2] / hl;
  const climb = MOON_DIR[1] / hl;
  const s = g.r.size / ns;
  const bias = 0.25 + 0.15 * s;
  // the highest ground anywhere the rays can reach: once a ray is clearly above it, it is lit
  let top = -1e9;
  for (const q of near ? [near, far] : [far]) for (let k = 0; k < q.h.length; k++) if (q.h[k] > top) top = q.h[k];
  const out = new Float32Array(ns * ns);
  for (let j = 0; j < ns; j++) {
    const z = g.r.z0 + (j + 0.5) * s;
    for (let i = 0; i < ns; i++) {
      const x = g.r.x0 + (i + 0.5) * s;
      const y = sample(g, x, z);
      let lit = 1;
      for (let t = Math.max(1.5, s); t < 260 && lit > 0; t *= 1.22) {
        const ry = y + bias + climb * t;
        if (ry - top > t / 14) break; // nothing can come between this ray and the moon any more
        const px = x + mx * t;
        const pz = z + mz * t;
        let gh = near ? sample(near, px, pz) : NaN;
        if (Number.isNaN(gh)) gh = sample(far, px, pz);
        if (Number.isNaN(gh)) gh = terrainH(px, pz);
        lit = Math.min(lit, (7 * (ry - gh)) / t + 0.5);
      }
      out[j * ns + i] = Math.max(0, Math.min(1, lit));
    }
  }
  return out;
}

function bakeLevel(g: Grid, near: Grid | null, far: Grid, ns: number): BakedLevel {
  const { n, s, w, h, r } = g;
  const hf = new Float32Array(n * n * 4);
  const aux = new Float32Array(n * n * 4);
  ns = Math.min(n, ns);
  const shadow = moonShadow(g, ns, near, far);
  const up = ns / n; // shadow texels per texel
  // crest: compared with the ground about 2.5 m around (whole texels, on this grid)
  const d = Math.max(1, Math.min(Math.round(Math.max(2.5, 1.5 * s) / s), n));
  const H = (i: number, j: number) => h[Math.min(w - 1, Math.max(0, j)) * w + Math.min(w - 1, Math.max(0, i))];
  for (let j = 0; j < n; j++) {
    const z = r.z0 + (j + 0.5) * s;
    const sj = Math.min(ns - 1.0001, Math.max(0, (j + 0.5) * up - 0.5));
    const j0 = Math.floor(sj);
    const tj = sj - j0;
    const j1 = Math.min(ns - 1, j0 + 1);
    for (let i = 0; i < n; i++) {
      const x = r.x0 + (i + 0.5) * s;
      const o = (j + 1) * w + (i + 1);
      const y = h[o];
      const si = Math.min(ns - 1.0001, Math.max(0, (i + 0.5) * up - 0.5));
      const i0 = Math.floor(si);
      const ti = si - i0;
      const i1 = Math.min(ns - 1, i0 + 1);
      const lit =
        (shadow[j0 * ns + i0] * (1 - ti) + shadow[j0 * ns + i1] * ti) * (1 - tj) +
        (shadow[j1 * ns + i0] * (1 - ti) + shadow[j1 * ns + i1] * ti) * tj;
      const around = (H(i + 1 + d, j + 1) + H(i + 1 - d, j + 1) + H(i + 1, j + 1 + d) + H(i + 1, j + 1 - d)) / 4;
      const k = (j * n + i) * 4;
      hf[k] = y;
      hf[k + 1] = (h[o + 1] - h[o - 1]) / (2 * s);
      hf[k + 2] = (h[o + w] - h[o - w]) / (2 * s);
      hf[k + 3] = 0.62 * vnoise(x * 0.031 + 9.1, z * 0.031 + 3.3) + 0.38 * vnoise(x * 0.11 - 4.7, z * 0.11 + 7.9);
      aux[k] = lit;
      aux[k + 1] = Math.max(0, Math.min(1, (y - around) * 1.6));
      aux[k + 2] = Math.max(0, Math.min(1, (around - y) * 1.1));
      aux[k + 3] = 1;
    }
  }
  const hfM = mipsF(hf, n).map((a) => {
    const o = new Uint16Array(a.length);
    for (let q = 0; q < a.length; q++) o[q] = toHalf(a[q]);
    return o;
  });
  const auxM = mipsF(aux, n).map((a) => {
    const o = new Uint8Array(a.length);
    for (let q = 0; q < a.length; q++) o[q] = Math.round(Math.max(0, Math.min(1, a[q])) * 255);
    return o;
  });
  return { n, hf: hfM, aux: auxM };
}

/** Bake both levels. nNear / nFar: texels across (powers of two). */
export function bakeHeightfield(nNear: number, nFar: number): BakedField {
  const t0 = performance.now();
  const far = heights(HF_FAR, nFar);
  const near = heights(HF_NEAR, nNear);
  // shadows are soft: the near level needs at most 512 texels of them (high), 256 otherwise; far 256
  const res = { near: bakeLevel(near, near, far, nNear >= 1024 ? 512 : 256), far: bakeLevel(far, null, far, 256), ms: 0 };
  res.ms = performance.now() - t0;
  return res;
}

/** The buffers of a baked field (to hand them to the main thread without copying). */
export function transferables(f: BakedField): ArrayBuffer[] {
  return [f.near, f.far].flatMap((l) => [...l.hf, ...l.aux].map((a) => a.buffer as ArrayBuffer));
}
