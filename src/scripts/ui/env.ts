// Shared facts about the page and the machine, read once. Every UI module imports these instead of
// asking matchMedia on its own.

export const root = document.documentElement;

const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * True when nothing may move and nothing may be hidden for an entrance: the visitor asked for less
 * motion, or this script arrived after Base.astro's 6s safety timer had already shown everything.
 */
export const still = reducedQuery.matches || root.classList.contains('ui-static');

/** Mouse or trackpad: hover effects, the sand cursor, magnet, tilt. */
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

/** Page language (Base.astro sets data-lang on <html>). */
export const lang = (): 'ko' | 'en' => (root.dataset.lang === 'en' ? 'en' : 'ko');

/**
 * Quality tier chosen by the 3D world (src/world/index.ts → html[data-world-tier]).
 * Pages without the world get a guess from the machine itself.
 */
export function tier(): 'high' | 'mid' | 'low' | 'off' {
  const t = root.dataset.worldTier;
  if (t === 'high' || t === 'mid' || t === 'low' || t === 'off') return t;
  if (reducedQuery.matches) return 'off';
  const nav = navigator as Navigator & { deviceMemory?: number };
  const mem = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 4;
  return mem <= 2 || cores <= 2 ? 'low' : 'mid';
}

/** Run `fn` when the main thread is idle (after first paint), at the latest after `timeout` ms. */
export function whenIdle(fn: () => void, timeout = 2000) {
  const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
    .requestIdleCallback;
  const go = () => (ric ? ric(fn, { timeout }) : setTimeout(fn, 120));
  // Never before the page has painted once.
  if (document.readyState === 'complete') requestAnimationFrame(() => go());
  else window.addEventListener('load', () => requestAnimationFrame(() => go()), { once: true });
}

/** Resolves when web fonts are in (line breaks depend on them), or after 1.5s at the latest. */
export const fontsReady: Promise<unknown> = Promise.race([
  document.fonts?.ready ?? Promise.resolve(),
  new Promise((done) => setTimeout(done, 1500)),
]);

/** Golden dreamsand colours (src/styles/tokens.css), for canvas and WebGL work. */
export const GOLD = {
  core: [255, 244, 200],
  glow: [255, 227, 154],
  hi: [255, 211, 110],
  gold: [255, 194, 61],
  amber: [255, 166, 43],
  ember: [242, 129, 29],
} as const;
