// Smooth (inertial) wheel scrolling with Lenis, synced with GSAP ScrollTrigger.
//
// - The window keeps scrolling natively: no scroll container, no transform on the page. Lenis only
//   eases wheel input toward its target, so keyboard, scrollbar, find-in-page, touch and scroll
//   restoration stay native (touch is not smoothed: syncTouch is off).
// - Off under prefers-reduced-motion (and when the 6s safety timer already showed the page).
// - Same-page anchor links (#magno, /#magno on the home page) glide there and move focus to the
//   target. Without Lenis they are plain anchors.
// - Anything that must scroll on its own takes the wheel back with data-lenis-prevent
//   (the lightbox, the menu sheet). Nested scroll areas (overflow: auto) keep working.
//
// Others reach it through window.__lenis (may be undefined: always check).
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

let lenis: Lenis | null = null;

/** Ease used for programmatic glides (anchor links, chapter index): quick start, long soft landing. */
const glide = (t: number) => 1 - Math.pow(1 - t, 4);

export function initLenis(still: boolean) {
  if (lenis || still) return lenis;
  lenis = new Lenis({
    autoRaf: false,
    lerp: 0.11,
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 1,
    allowNestedScroll: true,
    stopInertiaOnNavigate: true,
    anchors: false, // handled below (focus, history, header offset)
  });
  // ScrollTrigger reads the window scroll that Lenis writes; tell it on every Lenis frame.
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis!.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;
  // a page restored from the back/forward cache: the scroll target is stale
  window.addEventListener('pageshow', (event) => event.persisted && lenis?.resize());
  return lenis;
}

/** Header height the browser keeps clear above a scrolled-to target (html scroll-padding-top). */
function headerOffset() {
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
  return Number.isFinite(pad) ? pad : 0;
}

function focusTarget(el: HTMLElement) {
  if (!el.matches('a[href], button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/**
 * Scroll to an element (or the top) the same way everywhere: Lenis glide when it runs, otherwise the
 * browser (smooth unless reduced motion). Moves focus to the target so keyboard users follow.
 */
export function scrollToTarget(target: HTMLElement | 'top', options: { focus?: boolean } = {}) {
  const el = target === 'top' ? null : target;
  // Lenis keeps the header gap (html scroll-padding-top) above a target, like the browser does.
  // Chapter sections fill the screen from their top edge: give the gap back for them.
  const pad = headerOffset();
  const offset = el && el.hasAttribute('data-chapter') ? pad : 0;
  if (lenis) {
    const y = el ? el.getBoundingClientRect().top + window.scrollY - pad + offset : 0;
    const distance = Math.abs(y - window.scrollY) / Math.max(1, window.innerHeight);
    lenis.scrollTo(el ?? 0, { offset, duration: Math.min(2.2, 0.7 + distance * 0.09), easing: glide });
  } else if (el) {
    el.scrollIntoView({ block: 'start' });
  } else {
    window.scrollTo({ top: 0 });
  }
  if (options.focus !== false) {
    const to = el ?? document.getElementById('main');
    if (to) focusTarget(to);
  }
}

/** Same-page hash links glide with Lenis. Installed once; does nothing without Lenis. */
export function initAnchors() {
  document.addEventListener('click', (event) => {
    if (!lenis) return;
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest?.('a[href*="#"]') as HTMLAnchorElement | null;
    if (!link || link.target || link.hasAttribute('download') || link.hasAttribute('data-zoom')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
    const id = decodeURIComponent(url.hash.slice(1));
    const el = document.getElementById(id);
    if (!el && id.toLowerCase() !== 'top') return;
    event.preventDefault();
    scrollToTarget(el ?? 'top');
    if (location.hash !== url.hash) history.pushState(null, '', url.hash);
  });
}
