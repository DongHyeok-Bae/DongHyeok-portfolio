// data-magnet: the element leans toward the pointer while it is over it, and springs back on leave.
// Mouse and trackpad only. Optional strength: data-magnet="0.35" (share of the pointer offset, default 0.28).
import { gsap } from 'gsap';

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const wired = new WeakSet<Element>();

export function initMagnet(scope: ParentNode) {
  if (!finePointer.matches) return;
  scope.querySelectorAll<HTMLElement>('[data-magnet]').forEach((el) => {
    if (wired.has(el)) return;
    wired.add(el);
    const pull = Number(el.dataset.magnet) || 0.28;
    const inner = el.querySelector<HTMLElement>('svg');
    const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
    const ix = inner && gsap.quickTo(inner, 'x', { duration: 0.35, ease: 'power3.out' });
    const iy = inner && gsap.quickTo(inner, 'y', { duration: 0.35, ease: 'power3.out' });

    el.addEventListener('pointermove', (event) => {
      const box = el.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      x(dx * pull);
      y(dy * pull);
      ix?.(dx * pull * 0.5);
      iy?.(dy * pull * 0.5);
    });
    el.addEventListener('pointerleave', () => {
      // UI v2: settle back without a bounce
      gsap.to([el, inner].filter(Boolean), { x: 0, y: 0, duration: 0.8, ease: 'power3.out' });
    });
  });
}
