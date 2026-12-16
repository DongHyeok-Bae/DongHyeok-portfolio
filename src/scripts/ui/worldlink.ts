// The UI tells the 3D world what is happening, so the two read as one thing (UI v2 brief §1).
//
//   [data-chapter] sections   entering one (its edge crosses the middle of the screen) sends
//                             'world:burst': dreamsand flies off the stairs as the chapter opens.
//                             One burst per chapter (U5): a chapter whose title forms out of sand
//                             (data-sandtext, sandtext.ts sends its own burst) sends none here
//   [data-world-pulse]        optional hook for any element (a tile, a link): pointer over it or
//                             keyboard focus on it sends 'world:pulse' at that point of the screen,
//                             so a pulse runs down the nearest light ribbon behind the glass
//                             ([data-world-pulse="0.6"] sets the strength, default 1)
//
// The world listens on document (src/world/index.ts) and answers only while the live 3D is up.
// Nothing is sent under reduced motion. Bursts are at least 1.2 s apart; the first chapter in view
// at load sends none (the page is only arriving). Safe to call more than once.
//
//   import { initWorldLink } from './worldlink';
//   initWorldLink();          (World.astro does this; src/scripts/ui/index.ts may too: it runs once)
import { finePointer, root, tier } from './env';

const BURST_GAP = 1200;
const PULSE_GAP = 120;
/** how hard each chapter opens: the world-only stretches (the flow, the summit) and the end more */
const STRENGTH: Record<string, number> = { river: 0.8, summit: 0.85, contact: 0.75 };

let started = false;

/** Send a burst into the world (0..1). Throttled: at most one every 1.2 s. */
let lastBurst = -1e9;
export function worldBurst(strength = 0.6, source?: string) {
  const now = performance.now();
  if (now - lastBurst < BURST_GAP) return;
  lastBurst = now;
  document.dispatchEvent(new CustomEvent('world:burst', { detail: { strength, source } }));
}

/** Send a pulse into the world at a point of the viewport (CSS px). Throttled: 120 ms. */
let lastPulse = -1e9;
export function worldPulse(x: number, y: number, strength = 1) {
  const now = performance.now();
  if (now - lastPulse < PULSE_GAP) return;
  lastPulse = now;
  document.dispatchEvent(new CustomEvent('world:pulse', { detail: { x, y, strength } }));
}

/** Start the link (once a page). isStill: nothing may move (reduced motion): then it does nothing. */
export function initWorldLink(isStill = false) {
  if (started) return;
  started = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (isStill || reduced.matches || root.classList.contains('ui-static')) return;

  // ── chapter enter → burst ──
  if ('IntersectionObserver' in window) {
    const born = performance.now();
    const inside = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) {
            inside.delete(e.target);
            continue;
          }
          if (inside.has(e.target)) continue;
          inside.add(e.target);
          // the chapters already on screen when the page arrives send nothing
          if (performance.now() - born < 900 || reduced.matches || document.hidden) continue;
          // the sand-formed title bursts as it forms (grains on high / mid): one burst per chapter
          const t = tier();
          if ((t === 'high' || t === 'mid') && e.target.querySelector('[data-sandtext]')) continue;
          const id = (e.target as HTMLElement).dataset.chapter ?? '';
          worldBurst(STRENGTH[id] ?? 0.6, `chapter:${id}`);
        }
      },
      // a thin band across the middle of the screen: a chapter is entered when its edge crosses it
      { rootMargin: '-46% 0px -46% 0px', threshold: 0 },
    );
    document.querySelectorAll<HTMLElement>('[data-chapter]').forEach((el) => io.observe(el));
  }

  // ── [data-world-pulse] → pulse (pointer over it, or keyboard focus) ──
  const seen = new WeakMap<Element, number>();
  const send = (el: Element, x: number, y: number) => {
    if (reduced.matches) return;
    const now = performance.now();
    if (now - (seen.get(el) ?? -1e9) < 700) return;
    seen.set(el, now);
    const s = Number((el as HTMLElement).dataset.worldPulse);
    worldPulse(x, y, Number.isFinite(s) && s > 0 ? s : 1);
  };
  document.addEventListener(
    'pointerover',
    (e) => {
      if (e.pointerType !== 'mouse' || !finePointer.matches) return;
      const el = (e.target as Element | null)?.closest?.('[data-world-pulse]');
      if (!el) return;
      // only on entering the element, not when moving between its children
      const from = (e.relatedTarget as Element | null)?.closest?.('[data-world-pulse]');
      if (from === el) return;
      send(el, e.clientX, e.clientY);
    },
    { passive: true },
  );
  document.addEventListener('focusin', (e) => {
    const el = (e.target as Element | null)?.closest?.('[data-world-pulse]');
    if (!el || !(e.target as HTMLElement).matches?.(':focus-visible')) return;
    const r = el.getBoundingClientRect();
    send(el, r.left + r.width / 2, r.top + r.height / 2);
  });
}
