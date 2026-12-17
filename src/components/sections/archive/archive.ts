// The archive's head follows the filters (src/scripts/ui/filter.ts does the filtering):
//   - the giant count shows how many rows are shown, and counts to it (transform-free: text only)
//   - its label reads 'activities' when nothing is filtered, 'of 48' when something is
//   - the year axis bars rescale to the chosen kind (transform only, CSS transition), each count
//     over its bar follows, and a year with nothing of that kind dims
// Owned by the archive agent. Loaded by ./ArchiveHead.astro. Reduced motion: values jump, nothing
// counts. Without scripts the head shows the full counts.
import { still } from '../../../scripts/ui/env';

const list = document.querySelector<HTMLElement>('#arc-list');
const countEl = document.querySelector<HTMLElement>('[data-arc-count]');
const labelEl = document.querySelector<HTMLElement>('[data-arc-count-label]');
const kinds = document.querySelector<HTMLElement>('[data-arc-kinds]');
const axis = document.querySelector<HTMLElement>('[data-ya]');

const reduced = () => still || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** the number on screen, and the number it is heading for */
let displayed = Number(countEl?.dataset.total ?? 0);
let shownNow = displayed;
let tween = 0;
let intro = 0;

/** Count the big number from what it shows to `to` (about 0.6 s, ease-out). */
function countTo(to: number, duration = 600) {
  if (!countEl) return;
  cancelAnimationFrame(tween);
  window.clearTimeout(intro);
  shownNow = to;
  const from = displayed;
  if (reduced() || from === to) {
    displayed = to;
    countEl.textContent = String(to);
    return;
  }
  const t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / duration);
    const e = 1 - Math.pow(1 - k, 3);
    displayed = Math.round(from + (to - from) * e);
    countEl.textContent = String(displayed);
    if (k < 1) tween = requestAnimationFrame(step);
  };
  tween = requestAnimationFrame(step);
}

const pressedValue = (group: HTMLElement | null) =>
  group?.querySelector<HTMLElement>('[data-filter][aria-pressed="true"]')?.dataset.filter ?? 'all';

/** Rescale the year bars to the chosen kind. */
function rescale(kind: string) {
  if (!axis) return;
  const years = Array.from(axis.querySelectorAll<HTMLElement>('[data-ya-year]'));
  const counts = years.map((btn) => {
    try {
      const c = JSON.parse(btn.dataset.counts ?? '{}') as Record<string, number>;
      return c[kind] ?? 0;
    } catch {
      return 0;
    }
  });
  const max = Math.max(1, ...counts);
  const sr = axis.dataset.sr;
  const srOne = axis.dataset.srOne;
  years.forEach((btn, i) => {
    const n = counts[i];
    const tpl = n === 1 && srOne ? srOne : sr;
    if (tpl) btn.setAttribute('aria-label', tpl.replace('{year}', btn.dataset.yaYear ?? '').replace('{n}', String(n)));
    btn.style.setProperty('--h', n === 0 ? '0' : Math.max(0.06, n / max).toFixed(3));
    btn.toggleAttribute('data-none', n === 0);
    const label = btn.querySelector<HTMLElement>('[data-ya-n]');
    if (label) {
      label.textContent = String(n);
      label.toggleAttribute('data-zero', n === 0);
    }
  });
  const all = axis.querySelector<HTMLElement>('.ya__all [data-ya-n]');
  if (all) all.textContent = String(counts.reduce((s, n) => s + n, 0));
}

function sync(animate: boolean) {
  if (!list) return;
  const rows = Array.from(list.querySelectorAll<HTMLElement>('[data-arc-row]'));
  const shown = rows.filter((r) => !r.hidden).length;
  const kind = pressedValue(kinds);
  const year = pressedValue(axis);
  const filtered = kind !== 'all' || year !== 'all';
  if (labelEl) labelEl.textContent = (filtered ? labelEl.dataset.of : labelEl.dataset.all) ?? '';
  rescale(kind);
  if (animate) countTo(shown);
  else if (countEl) {
    displayed = shownNow = shown;
    countEl.textContent = String(shown);
  }
}

if (list && countEl) {
  list.addEventListener('ui:filter', () => sync(true));
  // the filter script may have applied ?kind= / ?year= before this ran
  sync(false);
  // first view: count up to the number once, after the title has arrived (a filter chosen in the
  // meantime takes over from wherever the count is)
  if (!reduced()) {
    displayed = 0;
    countEl.textContent = '0';
    intro = window.setTimeout(() => countTo(shownNow, 1100), 450);
  }
}

// ── the kind filter on phones: a sideways scroller. Its right edge fades until the end is reached
//    (CSS, [data-at-end]), and the chosen segment scrolls into view ──
if (kinds) {
  const edge = () => kinds.toggleAttribute('data-at-end', kinds.scrollLeft + kinds.clientWidth >= kinds.scrollWidth - 4);
  kinds.addEventListener('scroll', edge, { passive: true });
  window.addEventListener('resize', edge, { passive: true });
  edge();
  const showPressed = () => {
    const on = kinds.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!on || kinds.scrollWidth <= kinds.clientWidth) return;
    const left = on.offsetLeft - (kinds.clientWidth - on.offsetWidth) / 2;
    kinds.scrollTo({ left: Math.max(0, left), behavior: reduced() ? 'auto' : 'smooth' });
  };
  list?.addEventListener('ui:filter', showPressed);
  showPressed();
}
