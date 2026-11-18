// Geometry for the MAGNO process figure, computed at build time.
//
// Four floating treads climb up and to the right (the site's stair). Each tread carries one state
// of the same floor plan: paper sheet → recognised classes → vector lines with a dimension →
// stacked building with people leaving. Every tread is the same drawing shifted by one step, so
// content is projected once at tread 0 and placed with translate(k·sx, k·sy).
//
// World axes: x runs down-right on screen, z down-left, y up. The camera sees +x and +z faces.

const A = 0.866; // screen x per unit of x (and of −z)
const B = 0.6; // screen y per unit of x and z
const V = 0.8; // screen y per unit of height

const T = 0.36; // wall thickness
const H = 1.7; // wall height
const G = 0.7; // gap between floors (the floors are shown spread apart)

type Seg = [number, number, number, number]; // x0, z0, x1, z1 in plan units (12 × 8)
type Pt = [number, number];

const OUTER: Seg[] = [
  [0, 0, 12, 0],
  [12, 0, 12, 5],
  [8, 5, 12, 5],
  [8, 5, 8, 8],
  [0, 8, 8, 8],
  [0, 0, 0, 8],
];
const INNER: Seg[] = [
  [0, 3, 12, 3],
  [0, 5, 8, 5],
  [3, 0, 3, 3],
  [6, 0, 6, 3],
  [9, 0, 9, 3],
  [4, 5, 4, 8],
];
const WINDOWS: Seg[] = [
  [1, 0, 2.2, 0],
  [4, 0, 5.2, 0],
  [7, 0, 8.2, 0],
  [12, 0.9, 12, 2.1],
  [8, 6, 8, 7.2],
  [1.2, 8, 2.8, 8],
  [5.2, 8, 6.8, 8],
  [0, 5.9, 0, 7.1],
  [0, 0.9, 0, 2.1],
];
const DOORS: Seg[] = [
  [1, 3, 1.9, 3],
  [4.1, 3, 5, 3],
  [7, 3, 7.9, 3],
  [1.5, 5, 2.4, 5],
  [5.5, 5, 6.4, 5],
];
const EXIT: Seg = [9.5, 5, 10.7, 5];
const CORE = { x0: 9.6, x1: 11.4, z0: 0.5, z1: 2.6 };

// People on the top floor: where they stand in the finished picture, the door they came through,
// and the room they started in.
const PEOPLE: [Pt, Pt, Pt][] = [
  [[4.2, 4.0], [1.45, 3.1], [1.5, 1.4]],
  [[8.6, 3.9], [7.45, 3.1], [7.6, 1.2]],
  [[5.8, 4.2], [1.95, 4.9], [2.2, 6.8]],
  [[3.0, 4.3], [1.95, 4.9], [0.9, 6.2]],
  [[7.3, 4.1], [5.95, 4.9], [6.2, 6.9]],
  [[9.8, 3.8], [5.95, 4.9], [5.0, 6.3]],
  [[10.6, 3.2], [5.95, 4.9], [7.2, 6.2]],
  [[1.9, 3.9], [1.45, 3.1], [2.4, 1.9]],
  [[6.5, 3.6], [4.55, 3.1], [5.2, 2.0]],
];
// People who are already outside, farthest from the exit first.
const OUTSIDE: Pt[] = [
  [11.9, 8.5],
  [10.7, 8.3],
  [11.4, 7.6],
  [10.1, 7.5],
  [11.0, 6.9],
  [9.7, 6.7],
  [10.5, 6.2],
  [10.1, 5.6],
];
const EXIT_PT: Pt = [10.1, 5.05];
const FIRE: Pt = [4.5, 1.4];

export type LayoutName = 'wide' | 'tall';

interface Layout {
  w: number;
  h: number;
  /** px per world unit */
  u: number;
  /** screen position of tread 0's back corner */
  ox: number;
  oy: number;
  /** tread size along x and z */
  tw: number;
  td: number;
  /** one step: how far back, how far up */
  zs: number;
  rh: number;
  /** label font size */
  fs: number;
  /** labels break into two lines (number over word) */
  stack: boolean;
}

const layouts: Record<LayoutName, Layout> = {
  wide: { w: 960, h: 650, u: 13.5, ox: 252, oy: 438, tw: 14, td: 10, zs: 10, rh: 2.6, fs: 13.5, stack: false },
  tall: { w: 430, h: 462, u: 10, ox: 128, oy: 308, tw: 13, td: 9, zs: 5.5, rh: 5.2, fs: 12, stack: true },
};

export interface Label {
  step: number;
  n: string;
  word: string;
  /** text anchor point and side */
  x: number;
  y: number;
  end: boolean;
  /** leader line and, for tread labels, the level mark ▽ */
  lead: string;
  mark?: string;
  /** a second mono line under the word */
  sub?: string;
}

let made = 0;
/** Unique id prefix for one drawing (ids inside inline SVG are page-global). */
export const nextId = () => `mg${(made++).toString(36)}`;

const n = (v: number) => Math.round(v * 10) / 10;
const s = (p: Pt) => `${n(p[0])} ${n(p[1])}`;
const quad = (...p: Pt[]) => `M${p.map(s).join('L')}Z`;
const line = (...p: Pt[]) => `M${p.map(s).join('L')}`;

export function scene(name: LayoutName) {
  const L = layouts[name];
  const { u, ox, oy, tw, td, fs } = L;
  const m = (tw - 12) / 2; // margin between the tread edge and the plan
  const P = (x: number, y: number, z: number): Pt => [ox + (x - z) * A * u, oy + (x + z) * B * u - y * V * u];
  /** plan point → screen, on tread 0 */
  const F = (x: number, z: number, y = 0): Pt => P(m + x, y, m + z);
  const sx = L.zs * A * u;
  const sy = -(L.zs * B + L.rh * V) * u;
  const at = (p: Pt, k: number): Pt => [p[0] + k * sx, p[1] + k * sy];
  const seg = ([x0, z0, x1, z1]: Seg, y = 0) => line(F(x0, z0, y), F(x1, z1, y));
  const walls = [...OUTER, ...INNER];

  // ── tread ────────────────────────────────────────────────────────────────
  const th = 0.5;
  let grid = '';
  for (let x = 2; x < tw; x += 2) grid += line(P(x, 0, 0), P(x, 0, td));
  for (let z = 2; z < td; z += 2) grid += line(P(0, 0, z), P(tw, 0, z));
  const tread = {
    top: quad(P(0, 0, 0), P(tw, 0, 0), P(tw, 0, td), P(0, 0, td)),
    left: quad(P(0, 0, td), P(tw, 0, td), P(tw, -th, td), P(0, -th, td)),
    right: quad(P(tw, 0, 0), P(tw, 0, td), P(tw, -th, td), P(tw, -th, 0)),
    grid,
    // dashed lines dropping from this tread's front corners to the tread below
    drops: line(P(0, -th, td), P(0, -L.rh, td)) + line(P(tw, -th, td), P(tw, -L.rh, td)),
  };

  // ── 01 paper sheet, lying slightly askew ─────────────────────────────────
  const rad = (-3 * Math.PI) / 180;
  const R = (x: number, z: number): Pt => {
    const dx = x - 6;
    const dz = z - 4;
    return F(6 + dx * Math.cos(rad) - dz * Math.sin(rad), 4 + dx * Math.sin(rad) + dz * Math.cos(rad));
  };
  let ink = walls.map(([x0, z0, x1, z1]) => line(R(x0, z0), R(x1, z1))).join('');
  for (const [x0, z0] of [...DOORS, EXIT]) ink += line(R(x0, z0), R(x0 + 0.55, z0 + 0.7)); // door leaves
  for (let i = 1; i < 6; i++) {
    const z = CORE.z0 + ((CORE.z1 - CORE.z0) * i) / 6;
    ink += line(R(CORE.x0, z), R(CORE.x1, z));
  }
  ink += quad(R(9.5, 6.9), R(12.3, 6.9), R(12.3, 8.3), R(9.5, 8.3)) + line(R(9.5, 7.4), R(12.3, 7.4)) + line(R(11, 7.4), R(11, 8.3)); // title block
  const xs = 8.2; // where the scan beam rests in the finished picture
  const band = (a: number, b: number) => quad(R(xs - a, -0.7), R(xs - b, -0.7), R(xs - b, 8.7), R(xs - a, 8.7));
  const r0 = R(0, 0);
  const r1 = R(1, 0);
  const sheet = {
    paper: quad(R(-0.7, -0.7), R(12.7, -0.7), R(12.7, 8.7), R(-0.7, 8.7)),
    ink,
    beam: line(R(xs, -0.7), R(xs, 8.7)),
    bands: [band(0, 0.5), band(0.5, 1.2), band(1.2, 2.1)],
    // screen vector of one plan unit along the sheet, and the beam's travel in units
    ux: r1[0] - r0[0],
    uy: r1[1] - r0[1],
    from: -0.7 - xs,
    to: 12.7 - xs,
  };

  // ── 02 recognised classes ────────────────────────────────────────────────
  const len = (q: Seg) => Math.hypot(F(q[2], q[3])[0] - F(q[0], q[1])[0], F(q[2], q[3])[1] - F(q[0], q[1])[1]);
  const wallLen = Math.ceil(Math.max(...walls.map(len))) + 2;
  let stairLines = '';
  for (let i = 1; i < 6; i++) {
    const z = CORE.z0 + ((CORE.z1 - CORE.z0) * i) / 6;
    stairLines += line(F(CORE.x0, z), F(CORE.x1, z));
  }
  const masks = {
    walls: walls.map((q) => seg(q)).join(''),
    windows: WINDOWS.map((q) => seg(q)).join(''),
    doors: [...DOORS, EXIT].map((q) => seg(q)).join(''),
    stair: quad(F(CORE.x0, CORE.z0), F(CORE.x1, CORE.z0), F(CORE.x1, CORE.z1), F(CORE.x0, CORE.z1)),
    stairLines,
    width: n(T * u * 1.15),
    len: wallLen,
  };

  // ── 03 / 04 vector lines, nodes, one dimension ───────────────────────────
  const nodeSet = new Map<string, Pt>();
  for (const [x0, z0, x1, z1] of walls) {
    nodeSet.set(`${x0},${z0}`, F(x0, z0));
    nodeSet.set(`${x1},${z1}`, F(x1, z1));
  }
  const dx = 12 + m * 0.72;
  const tick = (p: Pt) => `M${n(p[0] - 3.2)} ${n(p[1] + 3.2)}l6.4 -6.4`;
  const vector = {
    lines: masks.walls,
    nodes: [...nodeSet.values()].map((p) => `M${s(p)}h0`).join(''),
    dim:
      line(F(dx, 0), F(dx, 5)) +
      line(F(12.25, 0), F(dx + 0.22, 0)) +
      line(F(12.25, 5), F(dx + 0.22, 5)) +
      tick(F(dx, 0)) +
      tick(F(dx, 5)),
    dimLen: Math.ceil(len([dx, 0, dx, 5])) + 2,
  };

  // ── 05 – 07 the building ─────────────────────────────────────────────────
  const t = T / 2;
  interface Face {
    k: 'x' | 'z';
    a: number;
    lo: number;
    hi: number;
    d: string;
    depth: number;
    extra: { c: string; d: string }[];
  }

  const floor = (f: number, segs: Seg[], doors: Seg[]) => {
    const y = f * (H + G);
    const boxes = segs.map(([x0, z0, x1, z1]) => ({
      x0: Math.min(x0, x1) - t,
      x1: Math.max(x0, x1) + t,
      z0: Math.min(z0, z1) - t,
      z1: Math.max(z0, z1) + t,
    }));
    const faces: Face[] = [];
    for (const b of boxes) {
      faces.push({
        k: 'z',
        a: b.z1,
        lo: b.x0,
        hi: b.x1,
        d: quad(F(b.x0, b.z1, y), F(b.x1, b.z1, y), F(b.x1, b.z1, y + H), F(b.x0, b.z1, y + H)),
        depth: (b.x0 + b.x1) / 2 + b.z1,
        extra: [],
      });
      faces.push({
        k: 'x',
        a: b.x1,
        lo: b.z0,
        hi: b.z1,
        d: quad(F(b.x1, b.z0, y), F(b.x1, b.z1, y), F(b.x1, b.z1, y + H), F(b.x1, b.z0, y + H)),
        depth: b.x1 + (b.z0 + b.z1) / 2,
        extra: [],
      });
    }
    // windows and doors are patches on the face that looks at the camera
    const patch = (list: Seg[], c: string, lo: number, hi: number) => {
      for (const [x0, z0, x1, z1] of list) {
        const k = z0 === z1 ? 'z' : 'x';
        const a = (k === 'z' ? z0 : x0) + t;
        const s0 = k === 'z' ? x0 : z0;
        const s1 = k === 'z' ? x1 : z1;
        const face = faces.find((q) => q.k === k && Math.abs(q.a - a) < 1e-6 && q.lo <= s0 && q.hi >= s1);
        if (!face) continue;
        const pt = (v: number, yy: number) => (k === 'z' ? F(v, a, yy) : F(a, v, yy));
        face.extra.push({ c, d: quad(pt(s0, y + lo * H), pt(s1, y + lo * H), pt(s1, y + hi * H), pt(s0, y + hi * H)) });
      }
    };
    patch(WINDOWS, 'pw', 0.4, 0.8);
    patch(doors, 'pd', 0, 0.74);

    // painter's order: p goes before q when q stands in front of it
    const eps = T + 0.02;
    const before = (p: Face, q: Face) => {
      if (p.k === q.k) return p.a < q.a - 1e-6;
      return q.a >= p.hi - eps && !(p.a >= q.hi - eps);
    };
    const rest = [...faces];
    const ordered: Face[] = [];
    while (rest.length) {
      const free = rest.filter((q) => !rest.some((p) => p !== q && before(p, q)));
      const pick = (free.length ? free : rest).reduce((best, q) => (q.depth < best.depth ? q : best));
      ordered.push(pick);
      rest.splice(rest.indexOf(pick), 1);
    }
    const paint: { c: string; d: string }[] = [];
    const push = (c: string, d: string) => {
      const last = paint[paint.length - 1];
      if (last && last.c === c) last.d += d;
      else paint.push({ c, d });
    };
    for (const face of ordered) {
      push(face.k === 'z' ? 'fz' : 'fx', face.d);
      for (const e of face.extra) push(e.c, e.d);
    }

    const sl: [number, number][] = [
      [-t, -t],
      [12 + t, -t],
      [12 + t, 5 + t],
      [8 + t, 5 + t],
      [8 + t, 8 + t],
      [-t, 8 + t],
    ];
    const st = 0.24;
    const edge = (p: [number, number], q: [number, number]) =>
      quad(F(p[0], p[1], y), F(q[0], q[1], y), F(q[0], q[1], y - st), F(p[0], p[1], y - st));
    const corner = F(-t, 8 + t, y);
    return {
      slab: quad(...sl.map(([x, z]) => F(x, z, y))),
      // the slab's two visible thicknesses (upper floors only: the ground slab sits on the tread)
      edge: f ? edge(sl[1], sl[2]) + edge(sl[2], sl[3]) + edge(sl[3], sl[4]) + edge(sl[4], sl[5]) : '',
      paint,
      tops: boxes
        .map((b) => quad(F(b.x0, b.z0, y + H), F(b.x1, b.z0, y + H), F(b.x1, b.z1, y + H), F(b.x0, b.z1, y + H)))
        .join(''),
      // floor mark at the building's left corner
      mark: {
        d: `M${n(corner[0] - 3)} ${n(corner[1])}h-${name === 'wide' ? 12 : 8}`,
        x: n(corner[0] - (name === 'wide' ? 18 : 13)),
        y: n(corner[1] + fs * 0.3),
        text: `${f + 1}F`,
      },
    };
  };

  const floors = [floor(0, OUTER, [EXIT]), floor(1, OUTER, []), floor(2, walls, DOORS)];
  const y2 = 2 * (H + G);
  const yTop = y2 + H;

  // wireframe that rises out of the footprint before the ground floor turns solid
  const hpx = n(H * V * u);
  const wire = {
    verticals: [...nodeSet.keys()]
      .map((key) => {
        const [x, z] = key.split(',').map(Number);
        return `M${s(F(x, z))}v-${hpx}`;
      })
      .join(''),
    top: walls.map((q) => seg(q, H)).join(''),
    base: masks.walls,
    h: hpx,
  };

  // The stair core between two floors: a see-through shaft with one switchback flight drawn on
  // each visible side. It is painted over the lower floor (x-ray) and under the floor above.
  const runs = [0, 1].map((f) => {
    const ya = f * (H + G);
    const yb = (f + 1) * (H + G);
    const ym = (ya + yb) / 2;
    const { x0, x1, z0, z1 } = CORE;
    return {
      d:
        quad(F(x0, z1, ya), F(x1, z1, ya), F(x1, z1, yb), F(x0, z1, yb)) +
        quad(F(x1, z0, ya), F(x1, z1, ya), F(x1, z1, yb), F(x1, z0, yb)),
      treads: line(F(x0, z1, ya), F(x1, z1, ym), F(x0, z1, yb)) + line(F(x1, z1, ya), F(x1, z0, ym), F(x1, z1, yb)),
    };
  });
  let holeLines = '';
  for (let i = 1; i < 5; i++) {
    const z = CORE.z0 + ((CORE.z1 - CORE.z0) * i) / 5;
    holeLines += line(F(CORE.x0, z, y2), F(CORE.x1, z, y2));
  }
  const hole = {
    d: quad(F(CORE.x0, CORE.z0, y2), F(CORE.x1, CORE.z0, y2), F(CORE.x1, CORE.z1, y2), F(CORE.x0, CORE.z1, y2)),
    lines: holeLines,
  };

  // People are drawn at the height of the wall tops, so they read as dots on the plan that the
  // top floor's walls draw (the simulator floats its markers the same way).
  const head = y2 + H;
  const people = PEOPLE.map(([end, via, start]) => {
    const e = F(end[0], end[1], head);
    const v = F(via[0], via[1], head);
    const b = F(start[0], start[1], head);
    return { x: n(e[0]), y: n(e[1]), p: [n(b[0] - e[0]), n(b[1] - e[1]), n(v[0] - e[0]), n(v[1] - e[1])].join(' ') };
  });
  const door = F(EXIT_PT[0], EXIT_PT[1], 0.5);
  const outside = OUTSIDE.map((q) => {
    const e = F(q[0], q[1], 0.5);
    return { x: n(e[0]), y: n(e[1]), p: [n(door[0] - e[0]), n(door[1] - e[1])].join(' ') };
  });
  const fc = F(FIRE[0], FIRE[1], head);
  const fire = { x: n(fc[0]), y: n(fc[1]), rx: n(0.8 * 1.414 * A * u), ry: n(0.8 * 1.414 * B * u) };

  const outline: Pt[] = [
    [0, 0],
    [12, 0],
    [12, 5],
    [8, 5],
    [8, 8],
    [0, 8],
  ];
  const ghost = quad(...outline.map(([x, z]) => F(x, z)));

  // ── annotations ──────────────────────────────────────────────────────────
  const labels: Label[] = [];
  const lead = L.stack ? 14 : 30;
  const levels: [number, number, string, string][] = [
    [0, 1, '01', '도면'],
    [1, 2, '02', '인식'],
    [2, 3, '03', '벡터'],
    [3, 5, '05', '층 쌓기'],
  ];
  for (const [k, step, num, word] of levels) {
    const c = at(P(0, 0, td), k);
    const mx = c[0] - lead * 0.62;
    labels.push({
      step,
      n: num,
      word,
      x: n(c[0] - lead - 6),
      y: n(c[1] + fs * 0.33),
      end: true,
      lead: `M${n(c[0] - 2)} ${n(c[1])}h-${lead}`,
      mark: L.stack ? undefined : `M${n(mx - 4.5)} ${n(c[1] - 8.5)}h9l-4.5 7z`,
    });
  }
  // 04: beside the dimension line, in the open space to the right of the stair
  const d4 = at(F(dx, 2.5), 2);
  labels.push({
    step: 4,
    n: '04',
    word: '치수',
    x: n(d4[0] + 22),
    y: n(d4[1] + fs * 0.33),
    end: false,
    lead: `M${n(d4[0] + 5)} ${n(d4[1])}h12`,
    sub: 'px → mm',
  });
  // 06: up and to the left of the roofline, where the model leaves as a file
  const back = at(F(0, 0, yTop), 3);
  const tagX = n(back[0] - (L.stack ? 14 : 22));
  const tagY = n(back[1] - (L.stack ? 12 : 16));
  labels.push({
    step: 6,
    n: '06',
    word: '3D 모델',
    x: tagX,
    y: n(tagY - fs * (L.stack ? 2.5 : 1.5)),
    end: true,
    lead: `M${n(back[0] - 4)} ${n(back[1] - 5)}L${n(tagX + 5)} ${n(tagY - fs * 0.35)}`,
  });
  // 07: beside the forecourt
  const d7 = at(P(tw, 0, m + 7), 3);
  labels.push({
    step: 7,
    n: '07',
    word: '피난',
    x: n(d7[0] + (L.stack ? 9 : 22)),
    y: n(d7[1] + fs * 0.33 - (L.stack ? 8 : 0)),
    end: false,
    lead: L.stack ? '' : `M${n(d7[0] + 5)} ${n(d7[1])}h12`,
  });

  // legend for the recognised classes, under tread 1's right corner
  const lg = at(P(tw, 0, 0), 1);
  const legend = {
    x: n(lg[0] + (L.stack ? 12 : 20)),
    y: n(lg[1] + (L.stack ? 14 : 8)),
    gap: n(fs * 1.25),
    items: [
      ['mw', '벽'],
      ['mn', '창'],
      ['md', '문'],
      ['ms', '계단'],
    ] as [string, string][],
  };

  return {
    name,
    w: L.w,
    h: L.h,
    fs,
    stack: L.stack,
    sx: n(sx),
    sy: n(sy),
    tread,
    sheet,
    masks,
    vector,
    floors,
    wire,
    runs,
    hole,
    people,
    outside,
    fire,
    ghost,
    labels,
    legend,
    tag: { x: tagX, y: tagY },
    dot: name === 'wide' ? 2.7 : 2.2,
  };
}
