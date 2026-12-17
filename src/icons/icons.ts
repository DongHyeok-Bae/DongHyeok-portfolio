// Icon set — 「금빛 꿈모래로 쌓는 계단」. Owned by the design-system stream (B1).
// 24 × 24 grid, 1.25px line at any size, drawing-symbol grammar (P&ID valves, supports, section
// marks …). Inner SVG markup only; <Icon name="…" /> (src/icons/Icon.astro) wraps it.
//   class="s"  dreamsand grain: filled, gold, no stroke (the one warm accent inside an icon)
//   class="f"  solid fill in the line colour (poché)
//   class="d"  dashed line (something that is no longer there, a route)
// Everything else is a plain stroke, and <Icon draw> draws those strokes in on enter.
// No external icon library, no emoji, no trademarks (kakao and github are generic marks).
//
// Activity natures (nature-*) must stay distinct at 20px: each has its own silhouette
// (tower, app tile, briefcase, plot, set square, rosette, easel, book, shield, broken steps).

const g = (pts: [number, number][], r = 0.75) =>
  pts.map(([x, y]) => `<circle class="s" cx="${x}" cy="${y}" r="${r}"/>`).join('');

/** Grains of different sizes: [x, y, r]. */
const gr = (pts: [number, number, number][]) =>
  pts.map(([x, y, r]) => `<circle class="s" cx="${x}" cy="${y}" r="${r}"/>`).join('');

/** A small four-point sparkle (filled), centred on x, y with half-size s. */
const spark = (x: number, y: number, s = 1.6, cls = 's') => {
  const k = s * 0.22;
  return `<path class="${cls}" d="M${x} ${y - s}Q${x + k} ${y - k} ${x + s} ${y}Q${x + k} ${y + k} ${x} ${y + s}Q${x - k} ${y + k} ${x - s} ${y}Q${x - k} ${y - k} ${x} ${y - s}z"/>`;
};

export const icons = {
  // ── direction ──
  'arrow-out': '<path d="M7 17 17 7M9.5 7H17v7.5"/>',
  'arrow-right': '<path d="M4 12h16M14 6l6 6-6 6"/>',
  'arrow-left': '<path d="M20 12H4M10 6l-6 6 6 6"/>',
  'arrow-down': '<path d="M12 4v16M6 14l6 6 6-6"/>',
  'arrow-up': '<path d="M12 20V4M6 10l6-6 6 6"/>',
  external: '<path d="M10.5 5H5v14h14v-5.5"/><path d="M14 4h6v6M20 4l-9 9"/>',

  // ── controls ──
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  /** Home (the dock on pages other than home, and 'top' on home). */
  home: '<path d="M3.5 11.5 12 4.5l8.5 7"/><path d="M5.75 9.75V20h12.5V9.75"/><path d="M10 20v-5.5h4V20"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="M8.5 5.5v13L19 12z"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6.25"/><path d="M15 15l5.5 5.5M10.5 8v5M8 10.5h5"/>',
  copy: '<path d="M9 9V4.5h10.5V15H15"/><path d="M4.5 9H15v10.5H4.5z"/>',
  check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
  filter: '<path d="M3.5 7h17M7 12h10M10.5 17h3"/>',
  upload: '<path d="M4 15v5.5h16V15"/><path d="M12 16V4M7.5 8.5 12 4l4.5 4.5"/>',
  download: '<path d="M4 15v5.5h16V15"/><path d="M12 4v12M7.5 11.5 12 16l4.5-4.5"/>',
  cursor: '<path d="M6 3v15.5l4.2-3.8 2.6 5.8 2.5-1.1-2.6-5.7h5.8z"/>',
  globe:
    '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M5.2 7.5h13.6M5.2 16.5h13.6"/><path d="M12 3.5c-2.4 2.3-3.5 5.2-3.5 8.5s1.1 6.2 3.5 8.5c2.4-2.3 3.5-5.2 3.5-8.5S14.4 5.8 12 3.5z"/>',
  /** Kept for completeness; the site has no sound. */
  'sound-off': '<path d="M4 9.5h3.5l4.5-4v13l-4.5-4H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/>',
  'sound-on': '<path d="M4 9.5h3.5l4.5-4v13l-4.5-4H4z"/><path d="M15.5 9a4.25 4.25 0 0 1 0 6M18 6.5a7.75 7.75 0 0 1 0 11"/>',

  // ── contact ──
  mail: '<path d="M4 6.5h16v11H4z"/><path d="M4.3 7 12 13.2 19.7 7"/>',
  site:
    '<path d="M3 4.5h18v15H3zM3 8.5h18"/><circle class="f" cx="5.5" cy="6.5" r=".7"/><circle class="f" cx="7.75" cy="6.5" r=".7"/><circle class="f" cx="10" cy="6.5" r=".7"/><path d="M6 12h7.5M6 15.5h5M15.5 12H18v4h-2.5z"/>',
  /** Generic chat bubble for KakaoTalk (no trademark). */
  kakao:
    '<path d="M12 4.5c-4.7 0-8.5 2.95-8.5 6.6 0 2.35 1.6 4.4 4 5.6L6.6 20l3.8-2.6c.5.07 1.05.1 1.6.1 4.7 0 8.5-2.95 8.5-6.6S16.7 4.5 12 4.5z"/><circle class="f" cx="8.75" cy="11.1" r=".85"/><circle class="f" cx="12" cy="11.1" r=".85"/><circle class="f" cx="15.25" cy="11.1" r=".85"/>',
  /** Generic code mark for GitHub (no trademark). */
  github: '<path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.5 5.5l-3 13"/>',
  repo:
    '<circle cx="7" cy="5.5" r="2"/><circle cx="7" cy="18.5" r="2"/><circle cx="17" cy="8.5" r="2"/><path d="M7 7.5v9M17 10.5c0 4.5-10 1.5-10 6"/>',
  chat: '<path d="M4.5 5.5h15v10.5h-8l-4 3.5V16h-3z"/><path d="M8.5 9.5h7M8.5 12.5h4"/>',
  location: '<path d="M12 21s6.5-5.8 6.5-11a6.5 6.5 0 0 0-13 0c0 5.2 6.5 11 6.5 11z"/><circle cx="12" cy="10" r="2.25"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
  calendar: '<path d="M4 5.5h16v15H4zM4 9.5h16M8.5 3v4M15.5 3v4"/><path class="f" d="M13.5 13.5h3v3h-3z"/>',

  // ── nature of an activity (src/content.config.ts → activities.nature) ──
  'nature-company':
    '<path d="M3 20.5h18M5.5 20.5V11H11M11 20.5V4h8v16.5"/><path d="M14 7.5h2M14 10.5h2M14 13.5h2M7.25 14h1.5M7.25 17h1.5M14 20.5v-3h2v3"/>',
  'nature-product':
    '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M8 8h3v3H8zM13 8h3v3h-3zM13 13h3v3h-3z"/><path class="s" d="M8 13h3v3H8z"/>',
  'nature-client': '<path d="M3.5 8h17v12h-17z"/><path d="M9 8V5h6v3M3.5 13h7M13.5 13h7M10.5 11.5h3v3h-3z"/>',
  'nature-research': `<path d="M4 3.5V20h16.5"/><path d="M6.5 16.5c2.5 0 3.2-7.5 6.5-7.5s3.8 3.5 7 3.5"/>${g([
    [8.5, 12],
    [11.5, 15],
    [15.5, 7],
    [18.5, 15.5],
  ])}`,
  'nature-build': '<path d="M4 20.5V4l16.5 16.5z"/><path d="M7.5 17v-4.5L12 17z"/><path d="M4 7.5h2M4 10.5h1.25M4 13.5h2M4 16.5h1.25"/>',
  'nature-award':
    '<circle cx="12" cy="9" r="5.5"/><path d="M8.75 13.5 7 21l5-2.75L17 21l-1.75-7.5"/><path class="s" d="M12 6q.4 2.6 2.6 3-2.2.4-2.6 3-.4-2.6-2.6-3 2.2-.4 2.6-3z"/>',
  'nature-talk': '<path d="M3 4.5h18M4.5 4.5v10h15v-10"/><path d="M12 14.5v3M8.5 21l3.5-3.5 3.5 3.5"/><path d="M8.5 11.5v-2M12 11.5V8M15.5 11.5v-3"/>',
  'nature-program':
    '<path d="M12 7c-2.4-1.6-5.4-2-8.5-1.5v13c3.1-.5 6.1-.1 8.5 1.5 2.4-1.6 5.4-2 8.5-1.5v-13C17.4 5 14.4 5.4 12 7z"/><path d="M12 7v13M6 9.5c1.5-.1 2.8.1 4 .7M6 12.5c1.5-.1 2.8.1 4 .7"/>',
  'nature-service':
    '<path d="M12 3 19 5.75v5.5c0 4.6-3 8-7 9.75-4-1.75-7-5.15-7-9.75v-5.5z"/><path d="M8.5 10.5 12 12.5l3.5-2M8.5 14 12 16l3.5-2"/>',
  'nature-stopped': `<path class="d" d="M3.5 20H9v-5h5.5v-5H20"/>${g([
    [17, 13.5],
    [18.8, 16.5],
    [16.2, 18.5],
    [19.5, 20],
    [12.5, 18.5],
  ])}`,

  // ── MAGNO BIM and buildings ──
  'floorplan-3d':
    '<path d="M2.5 7.5h8v8h-8zM6.5 7.5V11h4"/><path d="M12 11.5h2.5M13.25 10.25l1.25 1.25-1.25 1.25"/><path d="M18.5 7 22 9v4.5l-3.5 2-3.5-2V9z"/><path d="M15 9l3.5 2L22 9M18.5 11v4.5"/>',
  ifc: '<path d="M5.5 3.5h9l4 4v13h-13z"/><path d="M14.5 3.5v4h4"/><path d="M12 10.5l3 1.75v3.5L12 17.5l-3-1.75v-3.5z"/><path d="M9 12.25 12 14l3-1.75M12 14v3.5"/>',
  'viewer-3d':
    '<path d="M12 4.5l5 2.75v5.5L12 15.5l-5-2.75v-5.5z"/><path d="M7 7.25 12 10l5-2.75M12 10v5.5"/><path d="M5 12.5c-2.5 1.5-2 3.5 1.5 4.75 3.5 1.25 8.5 1.25 12 0 3.5-1.25 4-3.25 1.5-4.75"/><path d="M20 12.5l-2 .1M20 12.5l.3 2"/>',
  pipeline: '<path d="M2.5 3.5h7V8h-7zM8.5 9.75h7v4.5h-7zM14.5 16h7v4.5h-7z"/><path d="M9.5 5.75H12v4M15.5 12H18v4"/>',
  version: '<path d="M8.5 3.5h12v12"/><path d="M6 6h12v12"/><path d="M3.5 8.5h12v12h-12z"/><path d="M6.5 12.5h6M6.5 15.5h4"/>',
  evac: '<path d="M11 3.5h8.5v17H11"/><path d="M11 3.5l4 2v13l-4 2z"/><path d="M8.5 12h-6M5.5 9l-3 3 3 3"/>',
  building: '<path d="M2.5 20.5h19M6 20.5v-16h9v16M15 10h4v10.5M6 8.5h9M6 12.5h9M6 16.5h9"/>',
  plan: '<path d="M8 20H4V4h16v16h-8M12 4v6.5M12 10.5h3.5M8 20v-4M8 16a4 4 0 0 1 4 4"/>',
  box3d: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  clash:
    '<path d="M3 4.5h11v9H3z"/><path d="M10 10.5h11v9H10z"/><path d="M10 12.5l2-2M11 13.5l3-3M13 13.5l1-1"/>',

  // ── AX self-safety inspection ──
  extinguisher:
    '<path d="M8.5 20.5v-10a3.5 3.5 0 0 1 7 0v10z"/><path d="M12 7V4.5M9 4.5h5.5l2-1.5M14.5 5.5c3 .5 4.5 2.5 4.5 5.5v3.5M8.5 13.5h7"/>',
  /** P&ID gate valve on a line, with its handwheel. */
  'gas-valve': '<path d="M2.5 14H8M16 14h5.5M2.5 11.5v5M21.5 11.5v5"/><path d="M8 10.5v7l8-7v7z"/><path d="M12 14V6.5M8.5 6.5h7"/>',
  outlet:
    '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><circle cx="12" cy="12" r="5.5"/><circle class="f" cx="9.75" cy="12" r="1"/><circle class="f" cx="14.25" cy="12" r="1"/>',
  hood: '<path d="M9.5 3.5v5M14.5 3.5v5"/><path d="M3.5 15 8 8.5h8l4.5 6.5z"/><path d="M7 18.5v2M12 18.5v2M17 18.5v2"/>',
  'phone-camera':
    '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M8.5 8V6.5H10M14 6.5h1.5V8M15.5 14v1.5H14M10 15.5H8.5V14"/><circle cx="12" cy="11" r="2"/><path d="M10.5 19h3"/>',
  'ai-check': `<path d="M3.5 8V3.5H8M16 3.5h4.5V8M20.5 16v4.5H16M8 20.5H3.5V16"/><path d="M7.5 13l3 3 5.5-6"/>${spark(16.5, 6.75, 1.5)}`,
  report: '<path d="M5.5 3.5h13v17h-13z"/><path d="M8.5 7h7M8.5 17v-2.5M12 17v-5M15.5 17v-3.5"/>',

  // ── 2200 and TalkSensei ──
  'book-channel':
    '<path d="M3.5 4.5H10v15H3.5zM5.75 4.5v15"/><path d="M10 12l6.4-4.8M10 12h7M10 12l6.4 4.8"/><circle cx="18" cy="6" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  'chat-reply':
    '<path d="M4 4.5h16v11h-8.5L7 19.5v-4H4z"/><path d="M15.5 12.5V12a2.5 2.5 0 0 0-2.5-2.5H8.5M10.5 7.5l-2 2 2 2"/>',

  // ── architectural engineering ──
  /** Simply supported beam under a distributed load. */
  beam: '<path d="M6.5 3.5h11M8 3.5v5M12 3.5v5M16 3.5v5M7 7.5l1 1 1-1M11 7.5l1 1 1-1M15 7.5l1 1 1-1"/><path d="M3 10.5h18v3H3z"/><path d="M5.5 13.5 4 16.5h3zM18.5 13.5 17 16.5h3zM3 19h5M16 19h5"/>',
  truss: '<path d="M3.5 17h17M3.5 17l4-8h9l4 8M7.5 9l4.5 8 4.5-8M12 17V9"/><path d="M3.5 17 2 20h3zM20.5 17 19 20h3z"/>',
  seismic: '<path d="M2.5 12h4L8 8.5l2 8 2-11 2 9.5 1.5-5 1 2h5"/><path class="d" d="M2.5 20h19"/>',
  energy: '<path d="M13.5 2.5 5.5 13.5H11L9.5 21.5l8.5-11.5h-5.5z"/>',
  column: `<path d="M6 4.5h12M8 4.5V7h8V4.5M9.5 7v10.5M14.5 7v10.5M8 20v-2.5h8V20M4.5 20h15"/>${g([
    [7, 22.2],
    [12, 22.5],
    [16.5, 22.1],
  ])}`,

  // ── research ──
  figure: '<path d="M3.5 3.5h17v11h-17z"/><path d="M6 12l3.5-4 3 2.5 5-5"/><path d="M3.5 18h11M3.5 20.5h7"/>',
  lab: `<path d="M9.5 3.5h5M10.5 3.5V9L4.8 18.6c-.6 1 .1 1.9 1.2 1.9h12c1.1 0 1.8-.9 1.2-1.9L13.5 9V3.5"/><path d="M7.2 14.5h9.6"/>${g([
    [10, 17.5],
    [13.75, 16.75],
    [12, 12],
  ])}`,
  server:
    '<rect x="3.5" y="4" width="17" height="6.5" rx="1.5"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="1.5"/><path d="M12 7.25h5M12 16.75h5"/><circle class="s" cx="7.25" cy="7.25" r="1"/><circle class="f" cx="7.25" cy="16.75" r="1"/>',
  scan: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M2 12h20"/><path d="M8.5 8.5h7M8.5 15.5h4"/>',

  // ── awards, talks, programs ──
  trophy:
    '<path d="M7.5 3.5h9V9a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 5.5h-3c0 3 1.5 4.5 3.5 4.75M16.5 5.5h3c0 3-1.5 4.5-3.5 4.75M12 13.5V17M9.5 20.5V17h5v3.5M7.5 20.5h9"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3M8.5 20.5h7"/>',
  certificate:
    '<path d="M13 16.5H3.5v-12h17v12h-1"/><path d="M6.5 8h11M6.5 11h6.5"/><circle cx="16.5" cy="15" r="2.5"/><path d="M15 17l-1 4.5 2.5-1.25L19 21.5 18 17"/>',
  /** Air force service. */
  plane:
    '<path d="M12 2.5c.9 0 1.5 1.3 1.5 3.2v4.1l7 4.4v2l-7-2.2v4.6l2.5 1.9v1.6L12 21l-4 1.1v-1.6l2.5-1.9V14l-7 2.2v-2l7-4.4V5.7c0-1.9.6-3.2 1.5-3.2z"/>',
  award:
    '<circle cx="12" cy="9" r="5.5"/><path d="M9 13.7 7.5 21l4.5-2.5 4.5 2.5-1.5-7.3"/><path class="f" d="M12 6q.4 2.6 2.6 3-2.2.4-2.6 3-.4-2.6-2.6-3 2.2-.4 2.6-3z"/>',

  // ── drawing symbols ──
  level: '<path d="M3 16.5h18"/><path d="M7.5 8h9L12 16.5z"/><path class="f" d="M12 8h4.5L12 16.5z"/>',
  section:
    '<circle cx="12" cy="14" r="5.5"/><path d="M6.5 14h11M1.5 14h2.5M20 14h2.5"/><path class="f" d="M6.3 12 12 4.5l5.7 7.5a6 6 0 0 0-11.4 0z"/>',
  grid: '<circle cx="12" cy="7" r="4.5"/><path d="M12 11.5v2.5M12 16v1M12 19v3"/>',
  dimension: '<path d="M4 6v9M20 6v9M2 12h20M2.5 13.5l3-3M18.5 13.5l3-3"/>',
  north:
    '<circle cx="12" cy="12" r="8.5"/><path class="f" d="M12 5q.7 6.3 5 7-4.3.7-5 7-.7-6.3-5-7 4.3-.7 5-7z"/>',

  // ── dreamsand motifs ──
  star: '<path d="M12 2.5q1 8.5 7.5 9.5-6.5 1-7.5 9.5-1-8.5-7.5-9.5 6.5-1 7.5-9.5z"/>',
  moon: '<path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.5 6.5 0 0 0 10.1 10.1z"/>',
  grain: `${gr([
    [8, 15, 1.6],
    [13.5, 17, 1.2],
    [11, 11, 1],
    [16.5, 12.5, 0.8],
    [6, 10.5, 0.7],
    [10.5, 19.5, 0.7],
    [18.5, 16.5, 0.9],
  ])}<path d="M17 3.5v4M15 5.5h4"/>`,
  ribbon: `<path d="M2.5 17.5c3.5-7 7-1.5 10-5.5s5.5-7 9-6"/><path d="M2.5 20.5c3.5-6 7.5-2 10.5-5.5s5-6.5 8.5-5.5"/>${g([
    [18.5, 3.5],
    [21, 13.5],
    [6, 13],
  ])}`,
  stairs: `<path d="M3 20.5h4.5V16H12v-4.5h4.5V7H21v13.5z"/>${g([
    [9.5, 18.5],
    [13.5, 14.5],
    [14.5, 18.5],
    [18.2, 10],
    [17.8, 14],
    [18.6, 17.8],
  ])}`,
  river: '<path d="M2.5 9c3.2-2.6 6.3 2.6 9.5 0s6.3-2.6 9.5 0M2.5 15c3.2-2.6 6.3 2.6 9.5 0s6.3-2.6 9.5 0"/>',
  sand: `<path d="M2.5 13.5c4-5.5 7.5-5.5 10-1.5 2-2.5 5-3 9 1.5"/>${g([
    [5.5, 16.5],
    [9, 15],
    [12, 17.5],
    [15.5, 15.5],
    [18.5, 17],
    [8, 19.5],
    [14.5, 20],
  ])}`,
  attempt: `<path class="d" d="M3.5 19.5H9v-5h5.5v-5H20"/>${g([
    [17, 13.5],
    [18.8, 16.5],
    [16.2, 18.5],
    [19.5, 20],
    [12.5, 18.5],
  ])}`,

  // ── media ──
  photo:
    '<path d="M4 5.5h16v13H4z"/><path d="M4.3 16c3-3.8 5.2-3.8 7.7-.8 2-2.2 4.5-2.2 7.7.8"/><circle class="f" cx="16" cy="9.5" r="1"/>',
  video: '<path d="M4 5.5h16v13H4z"/><path d="M10.5 9.2v5.6L15 12z"/>',
  document: '<path d="M6.5 3.5h8l3 3v14h-11z"/><path d="M14.5 3.5v3h3M9 10.5h6M9 13.5h6"/><circle cx="14.2" cy="17" r="1.3"/>',

  // ── facts about a project ──
  period: '<path d="M4.5 6h15v13.5h-15zM4.5 10h15M8.5 3.5v4M15.5 3.5v4M8 13.5v2.5M16 13.5v2.5M8 14.75h8"/>',
  role: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20.5c0-4.5 3-7 7-7s7 2.5 7 7"/>',
  team: '<circle cx="9" cy="8.5" r="3"/><path d="M3 20c0-4 2.5-6.2 6-6.2s6 2.2 6 6.2"/><path d="M15 5.8a3 3 0 0 1 0 5.4M17.5 14.3c2.2.8 3.5 2.7 3.5 5.7"/>',
  stack: '<path d="M12 3.5 20.5 8 12 12.5 3.5 8z"/><path d="M3.5 12 12 16.5 20.5 12M3.5 16 12 20.5 20.5 16"/>',
  tool: '<circle cx="12" cy="5.5" r="1.75"/><path d="M12 2v1.75M11.2 7 6.5 20.5M12.8 7l4.7 13.5M7.8 15.5c2.7 1.6 5.7 1.6 8.4 0"/>',
  live: '<circle class="f" cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/>',
} as const;

export type IconName = keyof typeof icons;
export const iconNames = Object.keys(icons) as IconName[];

export function isIconName(name: string | undefined): name is IconName {
  return !!name && Object.prototype.hasOwnProperty.call(icons, name);
}

/** Activity natures, in /archive order. Matches src/content.config.ts NATURES. */
export const natures = [
  'company',
  'product',
  'client',
  'research',
  'build',
  'award',
  'talk',
  'program',
  'service',
  'stopped',
] as const;
export type Nature = (typeof natures)[number];

/** The type icon of a nature: nature-company, nature-client … */
export const natureIcon = (nature: Nature): IconName => `nature-${nature}` as IconName;

/** Icon groups, for the component sheet and the README. */
export const iconGroups: { name: string; icons: IconName[] }[] = [
  { name: 'nature', icons: natures.map(natureIcon) },
  { name: 'magno', icons: ['floorplan-3d', 'ifc', 'viewer-3d', 'pipeline', 'version', 'evac', 'building', 'plan', 'box3d', 'clash'] },
  { name: 'ax', icons: ['extinguisher', 'gas-valve', 'outlet', 'hood', 'phone-camera', 'ai-check', 'report'] },
  { name: 'services', icons: ['book-channel', 'chat-reply'] },
  { name: 'engineering', icons: ['beam', 'truss', 'seismic', 'energy', 'column'] },
  { name: 'research', icons: ['figure', 'lab', 'server', 'scan'] },
  { name: 'proof', icons: ['trophy', 'mic', 'certificate', 'plane', 'award'] },
  { name: 'dreamsand', icons: ['star', 'moon', 'grain', 'ribbon', 'stairs', 'river', 'sand', 'attempt'] },
  { name: 'contact', icons: ['mail', 'site', 'kakao', 'github', 'repo', 'chat', 'location', 'clock', 'calendar', 'globe'] },
  { name: 'controls', icons: ['arrow-out', 'arrow-right', 'arrow-left', 'arrow-down', 'arrow-up', 'external', 'close', 'home', 'menu', 'plus', 'play', 'pause', 'zoom', 'copy', 'check', 'filter', 'upload', 'download', 'cursor', 'sound-off', 'sound-on'] },
  { name: 'drawing', icons: ['level', 'section', 'grid', 'dimension', 'north'] },
  { name: 'media', icons: ['photo', 'video', 'document'] },
  { name: 'facts', icons: ['period', 'role', 'team', 'stack', 'tool', 'live'] },
];
