// 톡센세: what each step does once its slab has landed.
import type { Script } from '../shared-services/player';

const num = (el: Element, key: string) => Number((el as SVGElement).dataset[key]);

export const script: Script = {
  slots: [1.7, 2.2, 1.5, 2.1],
  act(step, { tl, t, $ }) {
    switch (step) {
      case 0: // 대화 캡처: messages arrive, the screen is captured
        tl.fromTo($('.a-msg'), { y: 6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.22, stagger: 0.1, ease: 'power2.out' }, t - 0.1)
          .fromTo($('.a-cap'), { scale: 1.18, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.3, ease: 'power3.out' }, t + 0.65)
          .fromTo($('.a-flash'), { opacity: 0.75 }, { opacity: 0, duration: 0.3, ease: 'power1.out' }, t + 0.9);
        break;
      case 1: { // 글자 읽기: the capture flies over, the light reads it line by line
        const sheet = $('.a-sheet')[0];
        if (sheet) {
          tl.fromTo(sheet, { x: num(sheet, 'fx'), opacity: 0 }, { x: 0, opacity: 1, duration: 0.65, ease: 'power2.inOut' }, t - 0.55)
            .fromTo(sheet, { y: num(sheet, 'fy') }, { y: 0, duration: 0.65, ease: 'back.in(1.4)' }, t - 0.55);
        }
        tl.fromTo($('.a-text'), { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3 }, t + 0.1)
          .fromTo($('.a-beam'), { y: 0, opacity: 0 }, { y: 6, opacity: 1, duration: 0.12, ease: 'none' }, t + 0.25)
          .to($('.a-beam'), { y: 60, duration: 0.95, ease: 'none' }, t + 0.37)
          .to($('.a-beam'), { y: 64, opacity: 0, duration: 0.12, ease: 'none' }, t + 1.32)
          .fromTo($('.a-line'), { opacity: 0, x: -5 }, { opacity: 1, x: 0, duration: 0.2, stagger: 0.19 }, t + 0.45);
        break;
      }
      case 2: // 상대 특징: the profile comes up, its traits are filled in
        tl.fromTo($('.a-who'), { scale: 0.5, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2.4)' }, t - 0.05)
          .fromTo($('.a-trait'), { scaleX: 0, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.3, stagger: 0.16, ease: 'power2.out' }, t + 0.3);
        break;
      case 3: // 답장 5개: five replies are dealt out from one stack
        $('.a-reply').forEach((el) => {
          const j = num(el, 'j');
          tl.fromTo(el, { x: num(el, 'fx'), y: num(el, 'fy'), opacity: j ? 0 : 1 }, { x: 0, y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' }, t + 0.05 + j * 0.2);
        });
        break;
    }
  },
};
