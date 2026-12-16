// data-count: the first number in the element counts up from zero when it scrolls in (10 and up;
// single digits stand still).
// Works on "153", "0.92", "1,822", "6단계", "ver 1.5": text around the number stays put.
// data-count-delay="0.2" (seconds). The final text is the original text, untouched.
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
  // counting 0 → 2 only shows how small a number is: single digits stand still (U5)
  if (target < 10) return;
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
    duration: gsap.utils.clamp(1.1, 2.2, 1 + Math.log10(target + 1) * 0.32),
    ease: 'expo.out',
    delay: Number(el.dataset.countDelay ?? 0),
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
