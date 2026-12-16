// 어린 나: a small, quiet silhouette at the foot of the stairs, looking up.
// No face, no smile, natural proportions (head about 1/6 of the height). One solid shape plus thin lines.
// Three poses for the owner to choose from; `childDefault` is the one the site uses.
//
// Each pose is drawn in its own box with the feet (or the seat) resting on `ground`.
// Classes: cm-fill = solid in currentColor, cm-line = thin line, cm-dim = thinner, dimmer line.

export interface ChildPose {
  /** Korean name shown on the concept sheet. */
  name: string;
  /** viewBox width and height. */
  box: [number, number];
  /** y of the line the figure stands or sits on. */
  ground: number;
  /** Where the eyes are: a sight line can start here. */
  eye: [number, number];
  /** The figure. */
  body: string;
  /** What the figure rests on (a step), drawn with lines. Optional. */
  prop?: string;
}

/** A head in profile facing right (skull, brow, a slight nose, chin), centred on 0,0, about 8.6 × 9.8. */
const PROFILE =
  'M-.4-5C1.8-5 3.4-3.9 3.8-2.2L4-1.2 4.7.3 3.9.8 3.8 1.9C3.7 3 3 3.9 1.8 4.2.6 4.5-.6 4.2-1.4 3.4-3.2 2.8-4.5 1-4.5-1-4.5-3.4-2.8-5-.4-5Z';
const head = (x: number, y: number, tilt: number) =>
  `<path class="cm-fill" transform="translate(${x} ${y}) rotate(${tilt})" d="${PROFILE}"/>`;

export const childPoses = {
  /** 뒷모습: standing, seen from behind, head tipped back. */
  back: {
    name: '뒷모습',
    box: [40, 64],
    ground: 60.2,
    eye: [23, 8.5],
    body: `
<ellipse class="cm-fill" cx="20.5" cy="12.1" rx="4.1" ry="4.5" transform="rotate(10 20.5 12.1)"/>
<g transform="translate(20) scale(.8 1) translate(-20)"><path class="cm-fill" d="M17.9 16.2C16.5 16.9 15 17.6 14.1 18.7C13.4 19.6 13.3 21 13.4 22.5L14.7 23.2C14.5 29 14.1 35 13.8 40.6Q20 42.4 26.2 40.6C25.9 35 25.5 29 25.3 23.2L26.6 22.5C26.7 21 26.6 19.6 25.9 18.7C25 17.6 23.7 16.9 22.3 16.2Z"/>
<path class="cm-fill" d="M13.5 19.4C12.5 21.5 12 25 11.9 29L11.7 34.8C11.7 36.4 12.2 37.4 12.9 37.4C13.6 37.4 14 36.4 14 34.8L14.7 23.2ZM26.5 19.4C27.5 21.5 28 25 28.1 29L28.2 34C28.2 35.6 27.7 36.6 27 36.6C26.3 36.6 25.9 35.6 25.9 34L25.3 23.2Z"/></g>
<path class="cm-fill" d="M15.3 40.9L19.5 41.5L19.2 57L19.4 59.5Q19.4 60.2 18.7 60.2H14.9Q14.2 60.2 14.5 59.5L15.9 56.8ZM24.7 40.9L20.5 41.5L20.8 57L20.9 59.5Q20.9 60.2 21.7 60.2H25.7Q26.4 60.2 26 59.5L24.3 56.8Z"/>`,
  },
  /** 옆모습: standing, chin lifted, hands held behind the back. */
  side: {
    name: '옆모습',
    box: [40, 64],
    ground: 60.2,
    eye: [26, 8.5],
    body: `
${head(20.9, 11.5, -20)}
<path class="cm-fill" d="M18.3 14.6L21.7 16.2L21.9 18.8L17.3 18.5Z"/>
<path class="cm-fill" d="M17.2 17.6C18.8 17 20.6 17.1 21.8 17.9C23 19.5 23.5 22.5 23.5 26C23.5 30 23.9 36 24.7 41.5Q19.8 42.9 14.9 41.3C15.6 36.5 16 32.5 15.9 29.5C15.4 26 15.2 21.8 15.9 19.6C16.2 18.7 16.6 18 17.2 17.6Z"/>
<path class="cm-fill" d="M17 19.2C15.2 21.5 13.9 24.8 13.7 27.6C13.6 29.6 14.4 31.8 15.6 33.6L17 32.6L16.6 27.8L17.6 21.2Z"/>
<path class="cm-fill" d="M15.9 41.4L19.6 42.1L19 51L18.6 57.2L21.2 59.3Q21.6 60.2 20.7 60.2H15.4L15.9 57L15.6 50ZM19.4 42L23.6 41.7L23.4 50.5L22.6 57.2L25.4 59.3Q25.9 60.2 24.9 60.2H19.6L20 57L19.8 50Z"/>`,
  },
  /** 앉은 모습: sitting on the edge of the first step, leaning back on one hand, looking up. */
  seat: {
    name: '첫 단에 앉은 모습',
    box: [48, 64],
    ground: 46,
    eye: [26.5, 20.5],
    body: `
${head(21, 24.2, -24)}
<path class="cm-fill" d="M18.6 27.4L22 28.9L22.2 31H17.9Z"/>
<path class="cm-fill" d="M18.2 45.8C16.6 41 16 36 16.8 31.4C17.2 30.2 18.6 29.6 20.4 29.8C22.2 30 23.2 31 23.4 32.4C23.8 36.5 23.6 41 23.4 45.8Z"/>
<path class="cm-fill" d="M17.3 31.4C15.3 35.4 13.1 40.4 11.4 45.8H14.3C15.5 42 17.3 38 19.1 34.8Z"/>
<path class="cm-fill" d="M19.5 41.5L29.8 41.1Q31.9 41.2 31.9 43.3V45.8H19.5Z"/>
<path class="cm-fill" d="M28.3 43H31.9L31.5 55.6L34.1 57.5Q34.6 58.4 33.6 58.4H28.4L28.7 55.4ZM31.5 44.5L33.9 44L33.6 53.4L36 55.2Q36.4 56 35.5 56H32.2Z"/>`,
    prop: `<path class="cm-line" d="M2 46H25.2V62H47"/>`,
  },
} satisfies Record<string, ChildPose>;

export type ChildPoseName = keyof typeof childPoses;

/** The pose used across the site until the owner picks one. */
export const childDefault: ChildPoseName = 'seat';

// ── the figure as grains of dreamsand ──────────────────────────────────────
// The silhouette is filled with grains: the SVG mark (ChildMark.astro, at build time) and the 3D
// child on the first step (src/world/engine/atmos.ts) both sample it here, so they are the same
// figure. Plain TypeScript (no canvas, no DOM): the pose's shapes are read from their SVG markup and
// flattened into polygons.

/** A closed polygon: x0, y0, x1, y1, … */
export type ChildPolygon = number[];
type Mat = [number, number, number, number, number, number]; // x' = a·x + c·y + e, y' = b·x + d·y + f

const I: Mat = [1, 0, 0, 1, 0, 0];
const mul = (m: Mat, n: Mat): Mat => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];
const apply = (m: Mat, x: number, y: number): [number, number] => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

function parseTransform(t: string | undefined): Mat {
  let m = I;
  if (!t) return m;
  const re = /(translate|rotate|scale|matrix)\(([^)]*)\)/g;
  let k: RegExpExecArray | null;
  while ((k = re.exec(t))) {
    const a = k[2].trim().split(/[\s,]+/).map(Number);
    if (k[1] === 'translate') m = mul(m, [1, 0, 0, 1, a[0], a[1] ?? 0]);
    else if (k[1] === 'scale') m = mul(m, [a[0], 0, 0, a[1] ?? a[0], 0, 0]);
    else if (k[1] === 'matrix') m = mul(m, a.slice(0, 6) as Mat);
    else {
      const r = (a[0] * Math.PI) / 180;
      const c = Math.cos(r);
      const s = Math.sin(r);
      const cx = a[1] ?? 0;
      const cy = a[2] ?? 0;
      m = mul(m, [1, 0, 0, 1, cx, cy]);
      m = mul(m, [c, s, -s, c, 0, 0]);
      m = mul(m, [1, 0, 0, 1, -cx, -cy]);
    }
  }
  return m;
}

/** SVG path data → polygons (curves flattened), transformed by m. Commands M L H V C S Q T Z. */
function pathPolygons(d: string, m: Mat): ChildPolygon[] {
  const tok = d.match(/[MmLlHhVvCcSsQqTtZz]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
  const out: ChildPolygon[] = [];
  let poly: number[] = [];
  let i = 0;
  let cmd = '';
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let cx2 = 0; // last control point (for S / T)
  let cy2 = 0;
  let prev = '';
  const num = () => Number(tok[i++]);
  const push = (px: number, py: number) => {
    const [tx, ty] = apply(m, px, py);
    poly.push(tx, ty);
  };
  const close = () => {
    if (poly.length >= 6) out.push(poly);
    poly = [];
  };
  const cubic = (x1: number, y1: number, x2: number, y2: number, ex: number, ey: number) => {
    for (let k = 1; k <= 10; k++) {
      const t = k / 10;
      const u = 1 - t;
      push(
        u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * ex,
        u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * ey,
      );
    }
    cx2 = x2;
    cy2 = y2;
    x = ex;
    y = ey;
  };
  const quad = (x1: number, y1: number, ex: number, ey: number) => {
    for (let k = 1; k <= 8; k++) {
      const t = k / 8;
      const u = 1 - t;
      push(u * u * x + 2 * u * t * x1 + t * t * ex, u * u * y + 2 * u * t * y1 + t * t * ey);
    }
    cx2 = x1;
    cy2 = y1;
    x = ex;
    y = ey;
  };
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    const rel = cmd === cmd.toLowerCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    switch (cmd.toUpperCase()) {
      case 'M':
        close();
        x = ox + num();
        y = oy + num();
        sx = x;
        sy = y;
        push(x, y);
        cmd = rel ? 'l' : 'L'; // further pairs are lines
        break;
      case 'L':
        x = ox + num();
        y = oy + num();
        push(x, y);
        break;
      case 'H':
        x = ox + num();
        push(x, y);
        break;
      case 'V':
        y = oy + num();
        push(x, y);
        break;
      case 'C': {
        const a = [num(), num(), num(), num(), num(), num()];
        cubic(ox + a[0], oy + a[1], ox + a[2], oy + a[3], ox + a[4], oy + a[5]);
        break;
      }
      case 'S': {
        const a = [num(), num(), num(), num()];
        const r = /[CcSs]/.test(prev);
        cubic(r ? 2 * x - cx2 : x, r ? 2 * y - cy2 : y, ox + a[0], oy + a[1], ox + a[2], oy + a[3]);
        break;
      }
      case 'Q': {
        const a = [num(), num(), num(), num()];
        quad(ox + a[0], oy + a[1], ox + a[2], oy + a[3]);
        break;
      }
      case 'T': {
        const a = [num(), num()];
        const r = /[QqTt]/.test(prev);
        quad(r ? 2 * x - cx2 : x, r ? 2 * y - cy2 : y, ox + a[0], oy + a[1]);
        break;
      }
      case 'Z':
        x = sx;
        y = sy;
        close();
        break;
      default:
        i++; // unknown: skip a token rather than loop forever
    }
    prev = cmd;
  }
  close();
  return out;
}

/** The filled shapes of a pose as polygons, in the pose's own drawing units. */
export function childPolygons(pose: ChildPoseName): ChildPolygon[] {
  const body = childPoses[pose].body;
  const out: ChildPolygon[] = [];
  const stack: Mat[] = [I];
  const attrs = (s: string) => {
    const a: Record<string, string> = {};
    for (const k of s.matchAll(/([\w-]+)="([^"]*)"/g)) a[k[1]] = k[2];
    return a;
  };
  for (const t of body.matchAll(/<(\/?)(g|path|ellipse)\b([^>]*?)\/?>/g)) {
    const top = stack[stack.length - 1];
    if (t[2] === 'g') {
      if (t[1]) stack.pop();
      else stack.push(mul(top, parseTransform(attrs(t[3]).transform)));
      continue;
    }
    const a = attrs(t[3]);
    if (!/cm-fill/.test(a.class ?? '')) continue;
    const m = mul(top, parseTransform(a.transform));
    if (t[2] === 'path' && a.d) out.push(...pathPolygons(a.d, m));
    else if (t[2] === 'ellipse') {
      const cx = Number(a.cx);
      const cy = Number(a.cy);
      const rx = Number(a.rx);
      const ry = Number(a.ry);
      const p: number[] = [];
      for (let k = 0; k < 36; k++) {
        const th = (k / 36) * Math.PI * 2;
        p.push(...apply(m, cx + Math.cos(th) * rx, cy + Math.sin(th) * ry));
      }
      out.push(p);
    }
  }
  return out;
}

function inPolygon(p: ChildPolygon, x: number, y: number) {
  let inside = false;
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    const xi = p[i];
    const yi = p[i + 1];
    const xj = p[j];
    const yj = p[j + 1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function edgeDistance(polys: ChildPolygon[], x: number, y: number) {
  let best = Infinity;
  for (const p of polys)
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const ax = p[j];
      const ay = p[j + 1];
      const bx = p[i] - ax;
      const by = p[i + 1] - ay;
      const l = bx * bx + by * by || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * bx + (y - ay) * by) / l));
      best = Math.min(best, Math.hypot(x - ax - bx * t, y - ay - by * t));
    }
  return best;
}

export interface ChildGrain {
  x: number;
  y: number;
  /** distance to the outline (drawing units): grains on the rim catch more light */
  edge: number;
  /** a random number 0..1 of its own (size, tone, twinkle) */
  r: number;
}

/**
 * Grains filling the figure, about `spacing` drawing units apart (jittered grid, seeded: the same
 * grains on every build). Also the figure's area, in square units.
 */
export function childGrains(
  pose: ChildPoseName,
  spacing: number,
  seed = 11,
  /** measure each grain's distance to the outline (false: edge is 0, for a quick area estimate) */
  withEdge = true,
): { grains: ChildGrain[]; area: number } {
  const polys = childPolygons(pose);
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const p of polys)
    for (let i = 0; i < p.length; i += 2) {
      x0 = Math.min(x0, p[i]);
      x1 = Math.max(x1, p[i]);
      y0 = Math.min(y0, p[i + 1]);
      y1 = Math.max(y1, p[i + 1]);
    }
  let s = seed >>> 0;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const grains: ChildGrain[] = [];
  let cells = 0;
  for (let gy = y0; gy <= y1; gy += spacing)
    for (let gx = x0; gx <= x1; gx += spacing) {
      const x = gx + (rand() - 0.5) * spacing * 0.9;
      const y = gy + (rand() - 0.5) * spacing * 0.9;
      const r = rand();
      if (!polys.some((p) => inPolygon(p, x, y))) continue;
      cells++;
      grains.push({ x, y, edge: withEdge ? edgeDistance(polys, x, y) : 0, r });
    }
  return { grains, area: cells * spacing * spacing };
}
