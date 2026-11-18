// Chip filtering.
//
//   <div data-filter-chips="#work-grid">
//     <Chip pressed data-filter="all">전체</Chip>
//     <Chip data-filter="ai-vision">AI·비전</Chip>
//   </div>
//   <ul id="work-grid">
//     <li data-tags="ai-vision live-service">…</li>
//   </ul>
//
// Pressing a chip flips aria-pressed, lets the old set sink away and the new set rise in.
// The target also receives a `ui:filter` event ({ detail: { value } }) for anything else that must follow.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const wired = new WeakSet<Element>();

export function initFilter(scope: ParentNode, still: boolean) {
  scope.querySelectorAll<HTMLElement>('[data-filter-chips]').forEach((group) => {
    if (wired.has(group)) return;
    wired.add(group);
    const target = document.querySelector<HTMLElement>(group.dataset.filterChips || '');
    const chips = Array.from(group.querySelectorAll<HTMLElement>('[data-filter]'));

    group.addEventListener('click', (event) => {
      const chip = (event.target as Element).closest<HTMLElement>('[data-filter]');
      if (!chip || chip.getAttribute('aria-pressed') === 'true') return;
      chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      const value = chip.dataset.filter ?? 'all';
      if (!target) return;
      target.dispatchEvent(new CustomEvent('ui:filter', { bubbles: true, detail: { value } }));

      const items = Array.from(target.children) as HTMLElement[];
      const matches = (item: HTMLElement) =>
        value === 'all' || (item.dataset.tags ?? '').split(/\s+/).includes(value);
      const apply = () => items.forEach((item) => (item.hidden = !matches(item)));
      if (still) return apply();

      const shown = items.filter((item) => !item.hidden);
      gsap.killTweensOf(items);
      gsap.to(shown, {
        opacity: 0,
        y: 10,
        duration: 0.18,
        ease: 'power1.in',
        onComplete: () => {
          apply();
          const next = items.filter((item) => !item.hidden);
          gsap.fromTo(
            next,
            { opacity: 0, y: 22 },
            { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.05, clearProps: 'opacity,transform' },
          );
          ScrollTrigger.refresh();
        },
      });
    });
  });
}
