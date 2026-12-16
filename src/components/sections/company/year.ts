// The /magno year chart, worked out at build time from lib/content.ts laneActivities().
// No visible strings here: labels come from content (pick) and src/i18n/ui/pages/company.ts (t).
//
//   lane     one line of business: engine (MAGNO BIM), ax (AX 자율안전점검), p2200 (2200), stage (수상·발표)
//   bar      an activity with an end ('now' or a date): a span, cut at today (nothing is drawn past today)
//   mark     an activity on one day: a dot with a short label; a span gets one too when it has a short label
//
// Positions are percentages of the year. Labels sit above the lane's line (row 0), below it (row 1)
// or on a second row above (row 2), slid sideways when that lets close days share a row
// (src/scripts/magno/layout.ts). The rows here are estimated for a 720px track; src/scripts/magno/year.ts
// measures and redoes them in the browser. A label with no room is a `clash` (shown on hover only).
import { formatDate, localePath, pick, t, ui, type Lang, type UiKey } from '../../../i18n';
import { workHref, works, type Activity, type Lane } from '../../../lib/content';
import { layoutLabels } from '../../../scripts/magno/layout';

export const LANES: readonly Lane[] = ['engine', 'ax', 'p2200', 'stage'];

export type MarkState = 'done' | 'live' | 'ongoing' | 'stopped';

export interface YearMark {
  id: string;
  /** 0–100, share of the year */
  x: number;
  /** '3월 3일' / 'Mar 3' */
  date: string;
  /** machine date for <time>: 2026-03-03 or 2026-03 */
  iso: string;
  label: string;
  state: MarkState;
  /** 0 above the line, 1 below, 2 a second row above */
  level: 0 | 1 | 2;
  /** left edge of the label from the dot, px (estimated for a 720px track) */
  left: number;
  /** no room on any row: the label shows on hover */
  clash: boolean;
  last: boolean;
}

export interface YearBar {
  a: number;
  b: number;
  /** gold while it runs up to today, sand when it ended */
  live: boolean;
}

export interface YearLane {
  id: Lane;
  title: string;
  href?: string;
  /** quiet part of the line under the title ('자체 서비스', '한국화재보험협회', '수상 3') */
  meta: string[];
  /** the gold part ('운영 중') */
  gold?: string;
  bars: YearBar[];
  marks: YearMark[];
  /** a label uses the second row above: the lane is taller */
  tall: boolean;
}

export interface Year {
  year: number;
  /** today as a share of the year, or null when the chart is not this year */
  now: number | null;
  months: { x: number; label: string }[];
  lanes: YearLane[];
  count: number;
}

const DAY = 86_400_000;
const parts = (date: string) => date.split('.').map(Number) as [number, number?, number?];

/** Share of `year` (0–100) at a stored date. Month-only dates sit mid-month (`mid`) or at its first day. */
function share(date: string, year: number, where: 'first' | 'mid' | 'last' = 'first'): number {
  const [y, m, d] = parts(date);
  const t0 = Date.UTC(year, 0, 1);
  const t1 = Date.UTC(year + 1, 0, 1);
  let at: number;
  if (m === undefined) at = where === 'last' ? Date.UTC(y + 1, 0, 1) - DAY : Date.UTC(y, 0, 1);
  else if (d !== undefined) at = Date.UTC(y, m - 1, d);
  else if (where === 'mid') at = Date.UTC(y, m - 1, 15);
  else if (where === 'last') at = Date.UTC(y, m, 1) - DAY;
  else at = Date.UTC(y, m - 1, 1);
  return Math.min(100, Math.max(0, ((at - t0) / (t1 - t0)) * 100));
}

/** '3월 3일' / 'Mar 3', '2월' / 'Feb' (the year is the chart's). */
function shortDate(date: string, lang: Lang): string {
  const [, m, d] = parts(date);
  if (m === undefined) return date;
  const mon = formatDate(`${date.slice(0, 7)}`, lang).replace(/\s\d{4}$/, '');
  return d === undefined
    ? t(lang, 'company.year.m', { m, mon })
    : t(lang, 'company.year.md', { m, d, mon });
}

const iso = (date: string) => date.replace(/\./g, '-');

/** The chart's own short label for an activity, else its title. */
function shortLabel(e: Activity, lang: Lang): string | undefined {
  const key = `company.short.${e.id}`;
  return key in ui ? t(lang, key as UiKey) : undefined;
}

// ── label rows: estimated widths (the browser measures them again) ─────
const EM = 15;
const charEm = (c: string) =>
  /[가-힣]/.test(c) ? 1 : /[A-Z]/.test(c) ? 0.66 : /[a-z]/.test(c) ? 0.53 : /[0-9]/.test(c) ? 0.58 : c === ' ' ? 0.27 : 0.32;
const labelPx = (s: string) => Array.from(s).reduce((sum, c) => sum + charEm(c), 0) * EM + 4;

// ── the chart ────────────────────────────────────────────────────────────
export async function buildYear(lanes: Record<Lane, Activity[]>, lang: Lang, today = new Date()): Promise<Year> {
  const list = LANES.flatMap((l) => lanes[l]);
  // the chart's year: the year most of its activities start in
  const tally = new Map<number, number>();
  for (const e of list) tally.set(Number(e.data.start.slice(0, 4)), (tally.get(Number(e.data.start.slice(0, 4))) ?? 0) + 1);
  const year = [...tally.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? today.getUTCFullYear();

  const todayStr = `${today.getUTCFullYear()}.${String(today.getUTCMonth() + 1).padStart(2, '0')}.${String(today.getUTCDate()).padStart(2, '0')}`;
  const now = today.getUTCFullYear() === year ? share(todayStr, year) : null;
  const cut = now ?? (today.getUTCFullYear() > year ? 100 : 0);

  const months = Array.from({ length: 12 }, (_, i) => {
    const mm = String(i + 1).padStart(2, '0');
    return { x: share(`${year}.${mm}`, year), label: shortDate(`${year}.${mm}`, lang) };
  });

  const all = await works();
  const workOf = (id?: string) => all.find((w) => w.id === id);

  const out: YearLane[] = LANES.map((id) => {
    const items = lanes[id].filter((e) => Number(e.data.start.slice(0, 4)) <= year);
    const bars: YearBar[] = [];
    const marks: YearMark[] = [];

    for (const e of items) {
      const short = shortLabel(e, lang);
      if (e.data.end) {
        const a = share(e.data.start, year, 'first');
        const b = Math.min(cut, e.data.end === 'now' ? cut : share(e.data.end, year, 'last'));
        if (b > a) bars.push({ a, b, live: e.data.end === 'now' || b >= cut - 0.01 });
        if (!short) continue;
      }
      marks.push({
        id: e.id,
        x: share(e.data.start, year, 'mid'),
        date: shortDate(e.data.start, lang),
        iso: iso(e.data.start),
        label: short ?? pick(e.data.title, lang),
        state: e.data.status,
        level: 0,
        left: 0,
        clash: false,
        last: false,
      });
    }
    // nothing after today
    const shown = marks.filter((m) => m.x <= cut + 0.01).sort((a, b) => a.x - b.x);
    if (shown.length) shown[shown.length - 1].last = true;
    layoutLabels(shown.map((m) => ({ x: m.x, w: labelPx(m.label) })), 720).forEach((r, i) => {
      shown[i].level = r.level === -1 ? 1 : r.level;
      shown[i].clash = r.level === -1;
      shown[i].left = Math.round(r.left);
    });
    const tall = shown.some((m) => m.level === 2);

    // the lane's name and its meaning: the work it belongs to, its client or kind, and its state
    if (id === 'stage') {
      const awards = items.filter((e) => e.data.nature === 'award').length;
      const talks = items.filter((e) => e.data.nature === 'talk').length;
      return {
        id,
        title: t(lang, 'chapter.proof'),
        href: `${localePath(lang, '/')}#proof`,
        meta: [
          ...(awards ? [t(lang, 'company.year.awards', { n: awards })] : []),
          ...(talks ? [t(lang, 'company.year.talks', { n: talks })] : []),
        ],
        bars,
        marks: shown,
        tall,
      };
    }
    const counts = new Map<string, number>();
    for (const e of items) if (e.data.work) counts.set(e.data.work, (counts.get(e.data.work) ?? 0) + 1);
    const w = workOf([...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]);
    return {
      id,
      title: w ? pick(w.data.title, lang) : id,
      href: w ? workHref(lang, w.id) : undefined,
      meta: w ? [w.data.client ? pick(w.data.client.name, lang) : t(lang, `nature.${w.data.nature}` as UiKey)] : [],
      gold: w && w.data.status !== 'done' ? t(lang, `status.${w.data.status}` as UiKey) : undefined,
      bars,
      marks: shown,
      tall,
    };
  }).filter((l) => l.bars.length > 0 || l.marks.length > 0);

  return { year, now, months, lanes: out, count: out.reduce((s, l) => s + l.marks.length, 0) };
}
