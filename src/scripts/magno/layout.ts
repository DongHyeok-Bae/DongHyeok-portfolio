// Label rows of the /magno year chart. Pure (no DOM): the build estimates widths and uses it for the
// no-script layout (src/components/sections/company/year.ts), the browser measures and uses it again
// (./year.ts).
//
// Each day has a dot on the lane's line and a label. A label may slide sideways off-centre as long as
// it still covers its dot, so close days share a row; rows are tried in order: above the line (0),
// below it (1), a second row above (2). A label that fits none is a clash: shown on hover only.

export interface LabelIn {
  /** dot position, 0–100 of the track */
  x: number;
  /** label width in px */
  w: number;
}

export interface LabelOut {
  /** 0 above, 1 below, 2 above row 0; -1 = no room (hover only) */
  level: -1 | 0 | 1 | 2;
  /** left edge of the label relative to its dot, px */
  left: number;
}

/**
 * @param track    track width in px
 * @param gap      room between two labels on a row
 * @param cover    how far in from either end of a label its dot must stay
 * @param overflow how far a label may reach past either end of the track
 */
export function layoutLabels(marks: readonly LabelIn[], track: number, gap = 8, cover = 10, overflow = 12): LabelOut[] {
  const out: LabelOut[] = marks.map(() => ({ level: -1, left: 0 }));
  const ends = [-Infinity, -Infinity, -Infinity];
  const order = marks.map((m, i) => ({ ...m, i })).sort((a, b) => a.x - b.x);
  for (const m of order) {
    const c = (m.x / 100) * track;
    let lo = Math.max(c - m.w + cover, -overflow);
    let hi = Math.min(c - cover, track + overflow - m.w);
    const ideal = c - m.w / 2;
    if (lo > hi) lo = hi = Math.min(Math.max(ideal, -overflow), track + overflow - m.w);
    const start = Math.min(Math.max(ideal, lo), hi);
    let placed = false;
    for (const level of [0, 1, 2] as const) {
      const s = Math.max(start, ends[level] + gap);
      if (s <= hi) {
        ends[level] = s + m.w;
        out[m.i] = { level, left: s - c };
        placed = true;
        break;
      }
    }
    if (!placed) out[m.i] = { level: -1, left: start - c };
  }
  return out;
}
