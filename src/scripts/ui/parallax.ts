// Depth.
//   data-parallax="0.08"      the element (or the picture inside a photo box) drifts against the scroll.
//                             The number is the share of its own height it travels each way.
//   data-tilt                 a photo box leans toward the pointer and its picture slides the other way.
//                             Only while ./tilt.ts (device frames, stream B1) is absent: that module owns
//                             data-tilt once it exists (src/scripts/ui/index.ts decides).
import { gsap } from 'gsap';

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const drifting = new WeakSet<Element>();
const tilting = new WeakSet<Element>();

function tilt(el: HTMLElement) {
  const picture = el.querySelector<HTMLElement>('picture, img, video');
  gsap.set(el, { transformPerspective: 900 });
  const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' });
  const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' });
  const px = picture && gsap.quickTo(picture, 'x', { duration: 0.6, ease: 'power3.out' });
  const py = picture && gsap.quickTo(picture, 'y', { duration: 0.6, ease: 'power3.out' });

  el.addEventListener('pointerenter', () => {
    if (picture) gsap.to(picture, { scale: 1.06, duration: 0.6, ease: 'power3.out' });
  });
  el.addEventListener('pointermove', (event) => {
    const box = el.getBoundingClientRect();
    const u = (event.clientX - box.left) / box.width - 0.5;
    const v = (event.clientY - box.top) / box.height - 0.5;
    rx(v * -5);
    ry(u * 6);
    px?.(u * -14);
    py?.(v * -14);
  });
  el.addEventListener('pointerleave', () => {
    gsap.to(el, { rotationX: 0, rotationY: 0, duration: 0.9, ease: 'power3.out' });
    if (picture) gsap.to(picture, { x: 0, y: 0, scale: 1, duration: 0.9, ease: 'power3.out' });
  });
}

function drift(el: HTMLElement) {
  const amount = Number(el.dataset.parallax) || 0.08;
  // In a photo box the box stays put and the picture moves inside it, slightly enlarged so no edge shows.
  const picture = el.classList.contains('photo__box') ? el.querySelector<HTMLElement>('img') : null;
  const target = picture ?? el;
  gsap.fromTo(
    target,
    { yPercent: -amount * 100, scale: picture ? 1 + amount * 2 : 1 },
    {
      yPercent: amount * 100,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  );
}

export function initParallax(scope: ParentNode, withTilt = true) {
  scope.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    if (drifting.has(el)) return;
    drifting.add(el);
    drift(el);
  });
  if (!withTilt || !finePointer.matches) return;
  scope.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    if (tilting.has(el)) return;
    tilting.add(el);
    tilt(el);
  });
}
