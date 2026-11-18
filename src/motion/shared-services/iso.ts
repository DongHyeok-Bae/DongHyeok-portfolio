// Isometric drawing helpers for the service motion graphics (ax, p2200, talksensei).
// Build-time only: everything here returns SVG strings, nothing ships to the browser.
//
// World axes: x runs right-down on screen, z runs left-down, y is up.
// The viewer sees three faces of a box: top, the +z face (left-front) and the +x face (right-front).
// Same angle as src/art/StairProgress.astro, so the figures and the stair indicator read as one family.

export const C = Math.cos(Math.PI / 6);
export const S = 0.5;

export type V3 = [x: number, y: number, z: number];

const r = (v: number) => Math.round(v * 10) / 10;

/** Project a world point to screen units (relative to the local origin). */
export const P = ([x, y, z]: V3): [number, number] => [r((x - z) * C), r((x + z) * S - y)];
export const pt = (v: V3) => P(v).join(' ');
export const poly = (...v: V3[]) => `M${v.map(pt).join('L')}Z`;
export const line = (...v: V3[]) => `M${v.map(pt).join('L')}`;

/** The three visible faces of a box. (x0, y0, z0) is the corner with the smallest coordinates. */
export function box(x0: number, y0: number, z0: number, w: number, h: number, d: number) {
  const x1 = x0 + w;
  const y1 = y0 + h;
  const z1 = z0 + d;
  return {
    top: poly([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]),
    left: poly([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]),
    right: poly([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]),
    /** Silhouette of the whole box, for setting-out (ghost) lines. */
    outline: poly([x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z1]),
  };
}

/** A floating slab centred on the local origin, its top at y = 0. */
export const slab = (w: number, d: number, th = 9) => box(-w / 2, -th, -d / 2, w, th, d);

/**
 * Drawing planes. Put flat artwork (u right, v down) into <g transform={…}> to lay it on a face.
 *   faceX: a wall facing +x (right-front). u runs along −z, so lines climb to the right.
 *   faceZ: a wall facing +z (left-front). u runs along +x, so lines fall to the right.
 *   floor: lying on the ground. u along +x, v along +z.
 * The origin is the world point where (u, v) = (0, 0).
 */
const m = (a: number, b: number, c: number, d: number, o: V3) => {
  const [e, f] = P(o);
  return `matrix(${r(a * 1000) / 1000} ${b} ${r(c * 1000) / 1000} ${d} ${e} ${f})`;
};
export const faceX = (o: V3) => m(C, -S, 0, 1, o);
export const faceZ = (o: V3) => m(C, S, 0, 1, o);
export const floor = (o: V3) => m(C, S, -C, S, o);

/**
 * A card standing on (or floating above) the slab, facing +x.
 * Its face spans z from `z` (left edge on screen) to `z − w`, and y from `y` up to `y + h`.
 * Returns the faces, the plane for artwork drawn in (0..w, 0..h), and a contact shadow on the floor.
 */
export function card(x: number, z: number, w: number, h: number, y = 0, t = 3) {
  const b = box(x - t, y, z - w, t, h, w);
  return {
    face: b.right,
    edge: b.left,
    top: b.top,
    plane: faceX([x, y + h, z]),
    shadow: poly([x, 0, z], [x, 0, z - w], [x + h * 0.32, 0, z - w + h * 0.1], [x + h * 0.32, 0, z + h * 0.1]),
    w,
    h,
  };
}

/**
 * Where each step of the stair sits on the sheet.
 *   wide  one flight climbing to the upper right
 *   tall  the same flight, steeper; with five steps or more it turns back and forth (a switchback)
 * `k` is the scale of the slabs and their artwork.
 */
export interface StairLayout {
  vw: number;
  vh: number;
  k: number;
  at: [number, number][];
}

export function stairLayout(layout: 'wide' | 'tall', n: number): StairLayout {
  if (layout === 'wide') {
    const [vw, vh, k] = [900, 560, n > 4 ? 1.3 : 1.5];
    const dx = Math.min(196, 700 / (n - 1));
    const dy = Math.min(94, 320 / (n - 1));
    const ox = (vw - dx * (n - 1)) / 2;
    const oy = vh - 76;
    return { vw, vh, k, at: Array.from({ length: n }, (_, i) => [r(ox + dx * i), r(oy - dy * i)]) };
  }
  const [vw, vh, k] = [440, n > 4 ? 640 : 620, n > 4 ? 1.15 : 1.22];
  const oy = vh - 58;
  if (n >= 5) {
    const dy = Math.min(96, 460 / (n - 1));
    return { vw, vh, k, at: Array.from({ length: n }, (_, i) => [i % 2 ? 304 : 136, r(oy - dy * i)]) };
  }
  const dx = 254 / (n - 1);
  const dy = Math.min(124, 372 / (n - 1));
  return { vw, vh, k, at: Array.from({ length: n }, (_, i) => [r(86 + dx * i), r(oy - dy * i)]) };
}
