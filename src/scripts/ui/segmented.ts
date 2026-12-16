// <Segmented> (src/components/ui/Segmented.astro), UI v2: one gold underline slides to the active
// segment (transform only). The active segment is the one with aria-pressed="true" (filters, flipped
// by filter.ts) or aria-current (links such as KO | EN). Without this script each active segment
// draws its own underline. Owned by the design-system stream (U1).
const wired = new WeakSet<Element>();

export function initSegmented(scope: ParentNode) {
  scope.querySelectorAll<HTMLElement>('[data-seg]').forEach((seg) => {
    if (wired.has(seg)) return;
    wired.add(seg);
    const bar = seg.querySelector<HTMLElement>('.seg__bar');
    if (!bar) return;
    const items = Array.from(seg.querySelectorAll<HTMLElement>('.seg__item'));

    const place = () => {
      const active = items.find((i) => i.getAttribute('aria-pressed') === 'true' || i.hasAttribute('aria-current'));
      if (!active || !active.offsetWidth) {
        bar.style.opacity = '0';
        return;
      }
      const pad = parseFloat(getComputedStyle(active).paddingLeft) || 0;
      const width = Math.max(4, active.offsetWidth - pad * 2);
      bar.style.removeProperty('opacity');
      bar.style.transform = `translateX(${(active.offsetLeft + pad).toFixed(1)}px) scaleX(${(width / 100).toFixed(4)})`;
    };

    // first placement without a slide
    bar.style.transition = 'none';
    place();
    seg.setAttribute('data-seg-on', '');
    requestAnimationFrame(() => requestAnimationFrame(() => bar.style.removeProperty('transition')));

    new MutationObserver(place).observe(seg, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-current'] });
    window.addEventListener('resize', place, { passive: true });
    document.fonts?.ready.then(place);
  });
}
