// The MAGNO schedule chart (src/components/sections/magno/parts/Schedule.astro).
//
//   1. Draws the chart in once, when it scrolls into view: the bars run out from their first
//      pin, the pins drop onto the lanes in date order, the "today" line comes down last.
//   2. Rail mode: pressing a pin slides the rail to that milestone instead of jumping the page,
//      the card nearest the middle of the rail lights its pin, the arrows step one card,
//      and a mouse can drag the rail.
//
// Nothing is hidden by CSS: if this file never runs, the chart and the rail are complete and
// the pins are ordinary links.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function drawIn(root: HTMLElement) {
  const chart = root.querySelector<HTMLElement>('.sched__chart');
  if (!chart || still) return;
  const bars = chart.querySelectorAll('[data-sched-bar]');
  const pins = Array.from(chart.querySelectorAll<HTMLElement>('[data-sched-pin]')).sort(
    (a, b) => parseFloat(a.style.getPropertyValue('--x')) - parseFloat(b.style.getPropertyValue('--x')),
  );
  const lives = chart.querySelectorAll('[data-sched-live]');
  const today = chart.querySelector('[data-sched-today]');
  const now = chart.querySelector('[data-sched-now]');

  gsap.set(bars, { scaleX: 0 });
  gsap.set(pins, { scale: 0, opacity: 0 });
  gsap.set(lives, { scale: 0 });
  if (today) gsap.set(today, { scaleY: 0 });
  if (now) gsap.set(now, { opacity: 0 });

  const tl = gsap.timeline({
    paused: true,
    onComplete: () => gsap.set([bars, pins, lives, today, now].flat().filter(Boolean), { clearProps: 'transform,opacity,scale' }),
  });
  tl.to(bars, { scaleX: 1, duration: 1.5, ease: 'power2.inOut', stagger: 0.12 }, 0);
  // pins land as the bars pass them: later dates later
  pins.forEach((pin) => {
    const x = parseFloat(pin.style.getPropertyValue('--x')) / 100;
    tl.to(pin, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.6)' }, 0.1 + x * 1.35);
  });
  if (today) tl.to(today, { scaleY: 1, duration: 0.6, ease: 'expo.out' }, 1.45);
  tl.to(lives, { scale: 1, duration: 0.5, ease: 'back.out(3)', stagger: 0.08 }, 1.6);
  if (now) tl.to(now, { opacity: 1, duration: 0.4 }, 1.7);

  ScrollTrigger.create({ trigger: chart, start: 'top 82%', once: true, onEnter: () => tl.play() });
}

function wireRail(root: HTMLElement) {
  const rail = root.querySelector<HTMLElement>('[data-magno-rail]');
  if (!rail) return;
  const cards = Array.from(rail.querySelectorAll<HTMLElement>('[data-card]'));
  const pins = Array.from(root.querySelectorAll<HTMLElement>('[data-pin]'));
  const nav = root.querySelector<HTMLElement>('[data-magno-rail-nav]');
  const prev = nav?.querySelector<HTMLButtonElement>('[data-dir="-1"]');
  const next = nav?.querySelector<HTMLButtonElement>('[data-dir="1"]');
  const behavior: ScrollBehavior = still ? 'auto' : 'smooth';

  const leftOf = (card: HTMLElement) => {
    const pad = parseFloat(getComputedStyle(rail).paddingLeft) || 0;
    return Math.max(0, Math.min(card.offsetLeft - pad, rail.scrollWidth - rail.clientWidth));
  };

  let active = '';
  function mark(id: string) {
    if (id === active) return;
    active = id;
    cards.forEach((c) => c.toggleAttribute('data-active', c.dataset.card === id));
    pins.forEach((p) => p.toggleAttribute('data-active', p.dataset.pin === id));
  }

  function sync() {
    const at = rail!.scrollLeft;
    const end = rail!.scrollWidth - rail!.clientWidth;
    // at the far end the last card can never reach the left edge: take it as current
    let current = cards[0];
    if (end > 0 && at >= end - 2) current = cards[cards.length - 1];
    else {
      let best = Infinity;
      for (const card of cards) {
        const d = Math.abs(leftOf(card) - at);
        if (d < best) {
          best = d;
          current = card;
        }
      }
    }
    if (current) mark(current.dataset.card ?? '');
    if (prev) prev.disabled = at <= 2;
    if (next) next.disabled = at >= end - 2;
  }

  function go(card: HTMLElement) {
    rail!.scrollTo({ left: leftOf(card), behavior });
    // bring the rail on screen if the chart was read from further up
    const box = rail!.getBoundingClientRect();
    if (box.bottom > window.innerHeight || box.top < 0) rail!.scrollIntoView({ block: 'nearest', behavior });
  }

  pins.forEach((pin) => {
    pin.addEventListener('click', (event) => {
      const card = cards.find((c) => c.dataset.card === pin.dataset.pin);
      if (!card) return;
      event.preventDefault();
      go(card);
    });
  });

  nav?.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-dir]');
    if (!button) return;
    const i = cards.findIndex((c) => c.dataset.card === active);
    const target = cards[Math.max(0, Math.min(cards.length - 1, i + Number(button.dataset.dir)))];
    if (target) go(target);
  });

  let ticking = false;
  rail.addEventListener(
    'scroll',
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        sync();
      });
    },
    { passive: true },
  );
  window.addEventListener('resize', sync, { passive: true });
  sync();

  // drag with a mouse (touch already scrolls natively)
  let startX = 0;
  let startLeft = 0;
  let moved = 0;
  let down = false;
  rail.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    down = true;
    moved = 0;
    startX = event.clientX;
    startLeft = rail.scrollLeft;
  });
  window.addEventListener('pointermove', (event) => {
    if (!down) return;
    const dx = event.clientX - startX;
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 4) {
      rail.setAttribute('data-dragging', '');
      rail.scrollLeft = startLeft - dx;
    }
  });
  const release = () => {
    if (!down) return;
    down = false;
    rail.removeAttribute('data-dragging');
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  // a drag must not open the photo it started on
  rail.addEventListener(
    'click',
    (event) => {
      if (moved > 4) {
        event.preventDefault();
        event.stopPropagation();
        moved = 0;
      }
    },
    true,
  );
  rail.addEventListener('dragstart', (event) => event.preventDefault());
}

const wired = new WeakSet<Element>();
document.querySelectorAll<HTMLElement>('[data-magno-schedule]').forEach((root) => {
  if (wired.has(root)) return;
  wired.add(root);
  try {
    wireRail(root);
    drawIn(root);
  } catch (error) {
    console.error('[magno] schedule:', error);
  }
});
