// Sand = dot (stipple) hatch. Everything here runs at build time and returns strings.
// Dots are written as zero-length strokes with round caps ("M12 3h0"), so a few
// hundred dots cost a couple of KB instead of one <circle> each.

/** Small seeded PRNG (mulberry32): same seed, same drawing on every build. */
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Pt = [number, number];

/** Evenly scattered points on a torus (best-candidate sampling), so the tile repeats seamlessly. */
export function stipplePoints(size: number, count: number, seed = 7): Pt[] {
  const rand = seeded(seed);
  const pts: Pt[] = [];
  for (let i = 0; i < count; i++) {
    let best: Pt = [0, 0];
    let bestD = -1;
    for (let t = 0; t < 14; t++) {
      const x = rand() * size;
      const y = rand() * size;
      let d = Infinity;
      for (const [px, py] of pts) {
        let dx = Math.abs(px - x);
        let dy = Math.abs(py - y);
        dx = Math.min(dx, size - dx);
        dy = Math.min(dy, size - dy);
        d = Math.min(d, dx * dx + dy * dy);
      }
      if (d > bestD) {
        bestD = d;
        best = [x, y];
      }
    }
    pts.push(best);
  }
  return pts;
}

const n = (v: number) => String(Math.round(v * 10) / 10);

/** Points → path data of zero-length segments. Draw with stroke-linecap="round". */
export function dotsPath(points: Pt[]): string {
  return points.map(([x, y]) => `M${n(x)} ${n(y)}h0`).join('');
}

/** Copies of points that sit near a tile edge, wrapped to the other side (no clipped dots). */
function wrapEdges(points: Pt[], size: number, margin = 2): Pt[] {
  const out: Pt[] = [...points];
  for (const [x, y] of points) {
    const xs = x < margin ? [x + size] : x > size - margin ? [x - size] : [];
    const ys = y < margin ? [y + size] : y > size - margin ? [y - size] : [];
    for (const wx of xs) out.push([wx, y]);
    for (const wy of ys) out.push([x, wy]);
    for (const wx of xs) for (const wy of ys) out.push([wx, wy]);
  }
  return out;
}

export interface HatchOptions {
  /** Tile edge in user units. */
  size?: number;
  /** Dots per tile. 96-unit tile: 40 = loose, 72 = regular, 130 = dense. */
  count?: number;
  seed?: number;
  /** Dot diameters, small → large. Dots are dealt 55% / 30% / 15%. */
  dots?: [number, number, number];
}

/** Inner markup of one seamless hatch tile (three dot sizes). Colour comes from `stroke` on the parent. */
export function hatchTile({
  size = 96,
  count = 72,
  seed = 7,
  dots = [1.4, 2, 2.7],
}: HatchOptions = {}): string {
  const pts = stipplePoints(size, count, seed);
  const a = Math.round(count * 0.55);
  const b = Math.round(count * 0.85);
  const groups = [pts.slice(0, a), pts.slice(a, b), pts.slice(b)];
  return groups
    .map((g, i) => `<path stroke-width="${dots[i]}" d="${dotsPath(wrapEdges(g, size))}"/>`)
    .join('');
}

/** Loose grains inside a box: thinning out along one direction (falling, scattering). */
export function scatter(
  box: { x: number; y: number; w: number; h: number },
  count: number,
  seed: number,
  /** 'down' = dense at the top, thin at the bottom. 'none' = even. */
  fade: 'down' | 'up' | 'right' | 'none' = 'none',
): Pt[] {
  const rand = seeded(seed);
  const pts: Pt[] = [];
  let guard = 0;
  while (pts.length < count && guard++ < count * 40) {
    const u = rand();
    const v = rand();
    const keep = fade === 'down' ? 1 - v : fade === 'up' ? v : fade === 'right' ? 1 - u : 1;
    if (rand() > keep * keep) continue;
    pts.push([box.x + u * box.w, box.y + v * box.h]);
  }
  return pts;
}
