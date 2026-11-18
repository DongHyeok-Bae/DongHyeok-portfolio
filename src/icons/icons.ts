// Icon set. 24 × 24 grid, 1.25px line, drawing-symbol grammar.
// Inner SVG markup only; <Icon name="…" /> (src/icons/Icon.astro) wraps it.
//   class="s"  sand grain (filled dot in the sand colour)
//   class="f"  solid fill in the line colour (poché)
//   class="d"  dashed line (something that is no longer there)
// No external icon library, no emoji, no trademarks.

const g = (pts: [number, number][], r = 0.75) =>
  pts.map(([x, y]) => `<circle class="s" cx="${x}" cy="${y}" r="${r}"/>`).join('');

export const icons = {
  // ── direction ──
  'arrow-out': '<path d="M7 17 17 7M9.5 7H17v7.5"/>',
  'arrow-right': '<path d="M4 12h16M14 6l6 6-6 6"/>',
  'arrow-left': '<path d="M20 12H4M10 6l-6 6 6 6"/>',
  'arrow-down': '<path d="M12 4v16M6 14l6 6 6-6"/>',
  'arrow-up': '<path d="M12 20V4M6 10l6-6 6 6"/>',

  // ── controls ──
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="M8.5 5.5v13L19 12z"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6.25"/><path d="M15 15l5.5 5.5M10.5 8v5M8 10.5h5"/>',
  copy: '<path d="M9 9V4.5h10.5V15H15"/><path d="M4.5 9H15v10.5H4.5z"/>',
  check: '<path d="M5 12.5 9.5 17 19 7.5"/>',
  filter: '<path d="M3.5 7h17M7 12h10M10.5 17h3"/>',

  // ── contact ──
  mail: '<path d="M4 6.5h16v11H4z"/><path d="M4.3 7 12 13.2 19.7 7"/>',
  repo:
    '<circle cx="7" cy="5.5" r="2"/><circle cx="7" cy="18.5" r="2"/><circle cx="17" cy="8.5" r="2"/><path d="M7 7.5v9M17 10.5c0 4.5-10 1.5-10 6"/>',
  chat: '<path d="M4.5 5.5h15v10.5h-8l-4 3.5V16h-3z"/><path d="M8.5 9.5h7M8.5 12.5h4"/>',

  // ── drawing symbols ──
  level: '<path d="M3 16.5h18"/><path d="M7.5 8h9L12 16.5z"/><path class="f" d="M12 8h4.5L12 16.5z"/>',
  section:
    '<circle cx="12" cy="14" r="5.5"/><path d="M6.5 14h11M1.5 14h2.5M20 14h2.5"/><path class="f" d="M6.3 12 12 4.5l5.7 7.5a6 6 0 0 0-11.4 0z"/>',
  grid: '<circle cx="12" cy="7" r="4.5"/><path d="M12 11.5v2.5M12 16v1M12 19v3"/>',
  dimension: '<path d="M4 6v9M20 6v9M2 12h20M2.5 13.5l3-3M18.5 13.5l3-3"/>',
  north:
    '<circle cx="12" cy="12" r="8.5"/><path class="f" d="M12 5q.7 6.3 5 7-4.3.7-5 7-.7-6.3-5-7 4.3-.7 5-7z"/>',

  // ── the story ──
  star: '<path d="M12 2.5q1 8.5 7.5 9.5-6.5 1-7.5 9.5-1-8.5-7.5-9.5 6.5-1 7.5-9.5z"/>',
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
  award:
    '<circle cx="12" cy="9" r="5.5"/><path d="M9 13.7 7.5 21l4.5-2.5 4.5 2.5-1.5-7.3"/><path class="f" d="M12 6q.4 2.6 2.6 3-2.2.4-2.6 3-.4-2.6-2.6-3 2.2-.4 2.6-3z"/>',

  // ── facts about a project ──
  period: '<path d="M4.5 6h15v13.5h-15zM4.5 10h15M8.5 3.5v4M15.5 3.5v4M8 13.5v2.5M16 13.5v2.5M8 14.75h8"/>',
  role: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20.5c0-4.5 3-7 7-7s7 2.5 7 7"/>',
  team: '<circle cx="9" cy="8.5" r="3"/><path d="M3 20c0-4 2.5-6.2 6-6.2s6 2.2 6 6.2"/><path d="M15 5.8a3 3 0 0 1 0 5.4M17.5 14.3c2.2.8 3.5 2.7 3.5 5.7"/>',
  stack: '<path d="M12 3.5 20.5 8 12 12.5 3.5 8z"/><path d="M3.5 12 12 16.5 20.5 12M3.5 16 12 20.5 20.5 16"/>',
  tool: '<circle cx="12" cy="5.5" r="1.75"/><path d="M12 2v1.75M11.2 7 6.5 20.5M12.8 7l4.7 13.5M7.8 15.5c2.7 1.6 5.7 1.6 8.4 0"/>',

  // ── domain ──
  building: '<path d="M2.5 20.5h19M6 20.5v-16h9v16M15 10h4v10.5M6 8.5h9M6 12.5h9M6 16.5h9"/>',
  plan: '<path d="M8 20H4V4h16v16h-8M12 4v6.5M12 10.5h3.5M8 20v-4M8 16a4 4 0 0 1 4 4"/>',
  box3d: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
  evac: '<path d="M9.5 4H19v16H9.5M14.5 12H3M6.5 8.5 3 12l3.5 3.5"/>',
  scan: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M2 12h20"/><path d="M8.5 8.5h7M8.5 15.5h4"/>',
  column: `<path d="M6 4.5h12M8 4.5V7h8V4.5M9.5 7v10.5M14.5 7v10.5M8 20v-2.5h8V20M4.5 20h15"/>${g([
    [7, 22.2],
    [12, 22.5],
    [16.5, 22.1],
  ])}`,
  live: '<circle class="f" cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/>',
} as const;

export type IconName = keyof typeof icons;
export const iconNames = Object.keys(icons) as IconName[];
