// <Icon draw>: flip data-drawn when the icon is half in view, once. Any element with data-draw whose
// stroked children carry pathLength="1" works the same way (custom SVG ornaments).
// The CSS (Icon.astro) hides the strokes only under html.js with motion allowed, so this script
// failing or never loading leaves the icons drawn after the 6 s safety class (.ui-static).
// Content added later: dispatch 'ui:init' on its container (the shared UI event) and it is picked up.

const seen = new WeakSet<Element>();
let observer: IntersectionObserver | null = null;

function show(el: Element) {
  el.setAttribute('data-drawn', '');
}

export function initDraw(root: ParentNode = document) {
  const items = Array.from(root.querySelectorAll<SVGElement | HTMLElement>('[data-draw]:not([data-drawn])')).filter(
    (el) => !seen.has(el),
  );
  if (!items.length) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach(show);
    return;
  }
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        show(entry.target);
        observer?.unobserve(entry.target);
      }
    },
    { threshold: 0.5, rootMargin: '0px 0px -6% 0px' },
  );
  for (const el of items) {
    seen.add(el);
    observer.observe(el);
  }
}

// A module runs once per page, so these listeners are added once.
document.addEventListener('ui:init', (event) => {
  const target = event.target;
  if (target instanceof Element || target instanceof Document) initDraw(target);
});
document.addEventListener('ui:replay', (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const els = target.matches('[data-draw]') ? [target] : Array.from(target.querySelectorAll('[data-draw]'));
  for (const el of els) {
    el.removeAttribute('data-drawn');
    observer?.unobserve(el);
    seen.delete(el);
  }
  // two frames: let the hidden state apply before drawing again
  requestAnimationFrame(() => requestAnimationFrame(() => initDraw(target.parentNode ?? document)));
});
