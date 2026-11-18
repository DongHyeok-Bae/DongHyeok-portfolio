// data-count: the first number in the element counts up from zero when it scrolls in.
// Works on "153", "0.92", "2,400", "6단계", "ver 1.5": text around the number stays put.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const NUMBER = /\d[\d,]*(?:\.\d+)?/;
const wired = new WeakSet<Element>();

function run(el: HTMLElement) {
  const text = el.dataset.countText ?? el.textContent ?? '';
  const match = text.match(NUMBER);
  if (!match || match.index === undefined) return;
  el.dataset.countText = text;
  const raw = match[0];
  const target = Number(raw.replace(/,/g, ''));
  const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
  const grouped = raw.includes(',');
  const before = text.slice(0, match.index);
  const after = text.slice(match.index + raw.length);
  const format = (v: number) => {
    const fixed = v.toFixed(decimals);
    return grouped ? Number(fixed).toLocaleString('en-US', { minimumFractionDigits: decimals }) : fixed;
  };
  // Hold the final width so neighbours do not shift while the digits change.
  if (getComputedStyle(el).display !== 'inline') el.style.minWidth = `${el.getBoundingClientRect().width}px`;
  const state = { v: 0 };
  gsap.killTweensOf(state);
  gsap.to(state, {
    v: target,
    duration: gsap.utils.clamp(0.9, 1.8, 0.9 + Math.log10(target + 1) * 0.3),
    ease: 'power2.out',
    onUpdate: () => (el.textContent = before + format(state.v) + after),
    onComplete: () => {
      el.textContent = text;
      el.style.removeProperty('min-width');
    },
  });
}

export function initCount(scope: ParentNode) {
  scope.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    if (wired.has(el)) return;
    wired.add(el);
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => run(el) });
  });
}

export function replayCount(scope: HTMLElement) {
  scope.querySelectorAll<HTMLElement>('[data-count]').forEach(run);
}
