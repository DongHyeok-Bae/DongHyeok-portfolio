// data-tilt: the element leans toward the pointer and a specular highlight slides across it.
// Owned by the design-system stream (B1). The UI entry (./index.ts) calls initTilt() on load and on
// 'ui:init'; components that need it also call it themselves (it is idempotent).
//
// Markup (DeviceFrame and Photo already write it):
//   <div data-tilt>                       data-tilt="8" sets the largest angle in degrees (default 6)
//     <span data-tilt-glare></span>       optional: moved with transform, faded in while hovered
//     <picture data-tilt-depth="-1">      optional layers: slide against the tilt (depth × 12px)
//   </div>
//
// Fine pointers only (mouse, pen), transform and opacity only, nothing at all under reduced motion.
// One requestAnimationFrame loop per element, only while it moves; it stops when it settles.

const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const wired = new WeakSet<Element>();

const EASE = 0.14;
const SHIFT = 12; // px per unit of depth at the edge

function wire(el: HTMLElement) {
  const max = Number(el.dataset.tilt) || 6;
  const glare = el.querySelector<HTMLElement>(':scope [data-tilt-glare]');
  const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-tilt-depth]')).map((node) => ({
    node,
    depth: Number(node.dataset.tiltDepth) || 0,
  }));

  let box: DOMRect | null = null;
  let tx = 0;
  let ty = 0;
  let th = 0;
  let x = 0;
  let y = 0;
  let h = 0;
  let raf = 0;

  const reset = () => {
    el.style.removeProperty('transform');
    if (glare) {
      glare.style.removeProperty('transform');
      glare.style.removeProperty('opacity');
    }
    for (const { node } of layers) node.style.removeProperty('transform');
  };

  const frame = () => {
    x += (tx - x) * EASE;
    y += (ty - y) * EASE;
    h += (th - h) * EASE;
    const settled = Math.abs(tx - x) < 0.0015 && Math.abs(ty - y) < 0.0015 && Math.abs(th - h) < 0.01;
    if (settled && th === 0) {
      raf = 0;
      reset();
      return;
    }
    el.style.transform = `perspective(1100px) rotateX(${(-y * max).toFixed(3)}deg) rotateY(${(x * max).toFixed(3)}deg)`;
    if (glare) {
      glare.style.transform = `translate3d(${(x * 70).toFixed(2)}%, ${(y * 70).toFixed(2)}%, 0)`;
      glare.style.opacity = h.toFixed(3);
    }
    for (const { node, depth } of layers) {
      const s = 1 + 0.045 * h * Math.min(1, Math.abs(depth));
      node.style.transform = `translate3d(${(x * depth * SHIFT).toFixed(2)}px, ${(y * depth * SHIFT).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
    }
    raf = settled ? 0 : requestAnimationFrame(frame);
  };

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  el.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch') return;
    box = el.getBoundingClientRect();
    th = 1;
    kick();
  });
  el.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    box ??= el.getBoundingClientRect();
    tx = Math.max(-0.5, Math.min(0.5, (event.clientX - box.left) / box.width - 0.5));
    ty = Math.max(-0.5, Math.min(0.5, (event.clientY - box.top) / box.height - 0.5));
    kick();
  });
  el.addEventListener('pointerleave', () => {
    box = null;
    tx = 0;
    ty = 0;
    th = 0;
    kick();
  });
  el.setAttribute('data-tilt-on', '');
}

/** Wire every [data-tilt] inside `root` once. Does nothing on touch screens or with reduced motion. */
export function initTilt(root: ParentNode = document) {
  if (!finePointer.matches || reducedMotion.matches) return;
  const scope = root instanceof Element && root.matches('[data-tilt]') ? [root as HTMLElement] : [];
  for (const el of [...scope, ...Array.from(root.querySelectorAll<HTMLElement>('[data-tilt]'))]) {
    if (wired.has(el)) continue;
    wired.add(el);
    wire(el);
  }
}
