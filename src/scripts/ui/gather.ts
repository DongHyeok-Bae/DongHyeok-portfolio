// data-gather: a heading (Korean or English) comes in line by line, each line rising a little and
// settling into place, like sand coming to rest. GSAP SplitText (type 'lines').
//
//   <h2 data-gather>건축공학 프로젝트</h2>
//   <p class="t-lead" data-gather data-gather-delay="0.15">…</p>
//   data-gather-start="top 75%"   ScrollTrigger start (default 'top 88%')
//
// Inline markup (<em>, <br>, links) is kept. The text is split only for the length of the entrance
// and put back afterwards, so lines wrap freely again on resize. While split, SplitText labels the
// element with its full text and hides the line pieces from screen readers (aria: 'auto').
// No blur, transform and opacity only.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { fontsReady } from './env';
import { containerFor } from './hgallery';

gsap.registerPlugin(SplitText);

const wired = new WeakSet<Element>();

export function gather(el: HTMLElement, delay = 0) {
  const split = SplitText.create(el, { type: 'lines', linesClass: 'gt-line', aria: 'auto' });
  el.setAttribute('data-gathered', '');
  const lines = split.lines as HTMLElement[];
  return gsap.fromTo(
    lines,
    { opacity: 0, yPercent: 55, scaleY: 1.08, transformOrigin: '50% 100%' },
    {
      opacity: 1,
      yPercent: 0,
      scaleY: 1,
      duration: 1.15,
      delay,
      ease: 'expo.out',
      stagger: { each: 0.085 },
      onComplete: () => split.revert(),
    },
  );
}

export function initGather(scope: ParentNode, still: boolean) {
  scope.querySelectorAll<HTMLElement>('[data-gather]').forEach((el) => {
    if (wired.has(el)) return;
    wired.add(el);
    if (still) {
      el.setAttribute('data-gathered', '');
      return;
    }
    // line breaks depend on the web font
    fontsReady.then(() =>
      ScrollTrigger.create({
        trigger: el,
        containerAnimation: containerFor(el),
        start: el.dataset.gatherStart ?? (containerFor(el) ? 'left 90%' : 'top 88%'),
        once: true,
        onEnter: () => gather(el, Number(el.dataset.gatherDelay ?? 0)),
      }),
    );
  });
}
