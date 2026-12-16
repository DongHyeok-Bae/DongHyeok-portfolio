// /magno year chart (src/components/sections/company/Year.astro), wide screens only.
//
//   1. Labels: the build placed them for an estimated 720px track. Here they are measured and placed
//      again for the real track (./layout.ts): above the line (data-level 0), below it (1), a second
//      row above (2, the lane gets data-tall), slid sideways (--lx) so close days share a row; a label
//      with no room shows on hover only (data-clash). Again on every resize.
//   2. Entrance: the chart is armed (data-armed) before it is seen; when it scrolls into view
//      (data-in) the bars grow from the left, the days arrive in date order and today's line draws
//      down (CSS in Year.astro), and the world throws sand once ('world:burst').
//
// Nothing is hidden without this script, under reduced motion, after the UI safety timer
// (html.ui-static) or below 64rem.
import { root, still, fontsReady } from '../ui/env';
import { worldBurst } from '../ui/worldlink';
import { layoutLabels } from './layout';

const wide = matchMedia('(min-width: 64rem)');

function place(lane: HTMLElement) {
  const track = lane.querySelector<HTMLElement>('.co-lane__track');
  const width = track?.clientWidth ?? 0;
  if (!track || !width) return;
  const marks = Array.from(track.querySelectorAll<HTMLElement>('.co-mark')).map((el) => ({
    el,
    x: parseFloat(el.style.getPropertyValue('--x')) || 0,
    w: el.querySelector<HTMLElement>('.co-mark__label')?.offsetWidth ?? 0,
  }));
  if (!marks.length) return;
  const rows = layoutLabels(marks, width);
  let tall = false;
  rows.forEach((r, i) => {
    const { el } = marks[i];
    el.style.setProperty('--lx', `${Math.round(r.left)}px`);
    el.dataset.level = String(r.level === -1 ? 1 : r.level);
    if (r.level === -1) el.dataset.clash = '';
    else delete el.dataset.clash;
    if (r.level === 2) tall = true;
  });
  if (tall) lane.dataset.tall = '';
  else delete lane.dataset.tall;
}

function init(chart: HTMLElement) {
  if (chart.dataset.yearOn !== undefined) return;
  chart.dataset.yearOn = '';
  const lanes = Array.from(chart.querySelectorAll<HTMLElement>('.co-lane'));
  // height changes (a lane growing for a second row) do not move the labels: only the width does
  let lastWidth = 0;
  const layout = (force = false) => {
    if (!wide.matches) return;
    const w = chart.clientWidth;
    if (w === lastWidth && !force) return;
    lastWidth = w;
    lanes.forEach(place);
  };
  void fontsReady.then(() => layout(true));
  if ('ResizeObserver' in window) {
    let raf = 0;
    new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => layout());
    }).observe(chart);
  }

  // entrance: wide screens with motion only
  if (still || root.classList.contains('ui-static') || !wide.matches || !('IntersectionObserver' in window)) return;
  // already passed (a jump to the bottom): show it as it is
  if (chart.getBoundingClientRect().bottom < 0) return;
  chart.dataset.armed = '';
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      requestAnimationFrame(() => {
        chart.dataset.in = '';
        if (!document.hidden) worldBurst(0.55, 'company:year');
      });
    },
    { rootMargin: '0px 0px -18% 0px', threshold: 0.25 },
  );
  io.observe(chart);
  // the UI safety timer shows everything at once: follow it
  new MutationObserver(() => {
    if (root.classList.contains('ui-static')) chart.dataset.in = '';
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
}

document.querySelectorAll<HTMLElement>('[data-year-chart]').forEach(init);
