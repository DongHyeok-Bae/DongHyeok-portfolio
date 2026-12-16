// Page scroll → progress up the stairs (0..1). Pure functions, no DOM: index.ts measures the
// chapters and hands them in. Part of the small bootstrap (no three.js).
import { SCENE_P, isScene, type StationId } from './config';

export interface Anchor {
  /** scroll position (window.scrollY) at which the climb reaches p */
  y: number;
  p: number;
  id: StationId;
}

/** A `[data-chapter]` element as measured on the page. */
export interface ChapterBox {
  id: string | undefined;
  /** top and height in page coordinates (px) */
  top: number;
  height: number;
}

/** The longest run of anchors (in page order) whose progress only goes up. */
function increasing(list: Anchor[]): Anchor[] {
  const n = list.length;
  const len = new Array<number>(n).fill(1);
  const prev = new Array<number>(n).fill(-1);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < i; j++)
      if (list[j].p < list[i].p && len[j] + 1 > len[i]) {
        len[i] = len[j] + 1;
        prev[i] = j;
      }
  let best = 0;
  for (let i = 1; i < n; i++) if (len[i] > len[best]) best = i;
  const out: Anchor[] = [];
  for (let i = n ? best : -1; i >= 0; i = prev[i]) out.unshift(list[i]);
  return out;
}

/**
 * Where on the page each station of the climb is reached.
 *  - ids that are not scenes (e.g. the pre-overhaul work / path / craft) are ignored; so is a
 *    second section with the same id.
 *  - a chapter's station is reached as its top comes into view (18% down the screen), so its
 *    opening scene plays on the right part of the climb.
 *  - `river` and `summit` markers count at their middle; without a river marker the flow is
 *    crossed just before the chapter that follows it arrives.
 *  - any subset of the chapters works; chapters out of order are dropped (the longest run of
 *    stations that only climbs is kept).
 * vh: viewport height, max: the largest scroll position.
 */
export function anchorsFor(boxes: ChapterBox[], vh: number, max: number): Anchor[] {
  const list: Anchor[] = [];
  const seen = new Set<string>();
  for (const b of boxes) {
    const id = b.id;
    if (!isScene(id) || seen.has(id)) continue;
    seen.add(id);
    let y: number;
    if (id === 'river' || id === 'summit') y = b.top + b.height / 2 - vh / 2;
    else if (id === 'contact') y = max;
    else y = b.top - vh * 0.18;
    list.push({ y, p: SCENE_P[id], id });
  }
  list.sort((a, b) => a.y - b.y);
  // the first chapter on the page starts the climb from wherever the page starts
  if (list.length && list[0].id === 'top') list[0].y = 0;
  const kept = increasing(list);
  if (kept.length > 1 && !kept.some((a) => a.id === 'river')) {
    const i = kept.findIndex((a) => a.p > SCENE_P.river);
    if (i > 0) kept.splice(i, 0, { id: 'river', p: SCENE_P.river, y: Math.max(kept[i - 1].y + 1, kept[i].y - vh * 0.48) });
  }
  const top = Math.max(max, 1);
  for (let i = 0; i < kept.length; i++) {
    kept[i].y = Math.min(Math.max(kept[i].y, 0), top);
    if (i > 0 && kept[i].y <= kept[i - 1].y) kept[i].y = kept[i - 1].y + 1;
  }
  return kept;
}

/** Progress at scroll position y, between the anchors (linear in between). */
export function progressBetween(anchors: Anchor[], y: number): number {
  if (y <= anchors[0].y) return anchors[0].p;
  for (let i = 1; i < anchors.length; i++) {
    const b = anchors[i];
    if (y <= b.y) {
      const a = anchors[i - 1];
      return a.p + ((b.p - a.p) * (y - a.y)) / (b.y - a.y);
    }
  }
  return anchors[anchors.length - 1].p;
}
