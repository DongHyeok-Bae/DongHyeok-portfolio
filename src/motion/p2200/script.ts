// 2200: what each step does once its slab has landed.
import type { Script } from '../shared-services/player';

export const script: Script = {
  slots: [1.5, 2.0, 2.3, 1.9],
  act(step, { tl, t, $, all }) {
    switch (step) {
      case 0: // 책 정보: the book lands, its details are typed in
        tl.fromTo($('.a-book'), { y: -22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'bounce.out' }, t - 0.15)
          .fromTo($('.a-field'), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.3, stagger: 0.16, ease: 'power1.out' }, t + 0.2);
        break;
      case 1: // 넓게 찾기: the search sweeps outward, channels come up all over the field
        tl.fromTo($('.a-radar'), { scale: 0.1, opacity: 1, transformOrigin: '50% 50%' }, { scale: 1.15, opacity: 0, duration: 0.9, ease: 'power1.out', repeat: 1 }, t - 0.1)
          .fromTo($('.a-found'), { y: 10, opacity: 0, scale: 0.5, transformOrigin: '50% 100%' }, { y: 0, opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.5)', stagger: { each: 0.07, from: 'center' } }, t + 0.1);
        break;
      case 2: { // 근거 확인: marks without a post behind them fade, six cross over with their evidence
        const out = all('[data-st="1"] .is-out');
        tl.to(out, { opacity: 0.45, duration: 0.4, stagger: 0.03 }, t - 0.3)
          .fromTo($('.a-stem'), { opacity: 0 }, { opacity: 1, duration: 0.2 }, t + 0.55)
          .fromTo($('.a-post'), { scale: 0, opacity: 0, transformOrigin: '50% 100%' }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2.5)', stagger: 0.09 }, t + 0.6);
        $('.a-fly').forEach((el, j) => {
          const d = (el as SVGElement).dataset;
          const at = t - 0.3 + j * 0.07;
          tl.fromTo(el, { x: Number(d.fx), opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, ease: 'power2.inOut' }, at)
            .fromTo(el, { y: Number(d.fy) }, { y: 0, duration: 0.7, ease: 'back.in(1.6)' }, at);
        });
        break;
      }
      case 3: // 순위: columns drop in, last place first
        tl.fromTo($('.a-rank'), { y: -34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease: 'bounce.out', stagger: 0.2 }, t - 0.1);
        break;
    }
  },
};
