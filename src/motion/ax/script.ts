// AX 자율안전점검: what each step does once its slab has landed.
import type { Script } from '../shared-services/player';

export const script: Script = {
  slots: [1.0, 0.95, 1.9, 1.6, 1.4, 1.3],
  act(step, { tl, t, $ }) {
    switch (step) {
      case 0: // 명단: rows slide onto the sheet, then it is sent up
        tl.fromTo($('.a-row'), { x: -9, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, stagger: 0.08, ease: 'power2.out' }, t)
          .fromTo($('.a-up'), { y: 7, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'back.out(3)' }, t + 0.45);
        break;
      case 1: // 알림톡: the message pops up and rings
        tl.fromTo($('.a-msg'), { scale: 0.6, opacity: 0, transformOrigin: '50% 100%' }, { scale: 1, opacity: 1, duration: 0.4, ease: 'back.out(2.2)' }, t - 0.1)
          .fromTo($('.a-ping'), { opacity: 0 }, { opacity: 1, duration: 0.2, stagger: 0.12, repeat: 1, yoyo: true, repeatDelay: 0.05 }, t + 0.25)
          .to($('.a-ping'), { opacity: 1, duration: 0.2 }, t + 0.85);
        break;
      case 2: // 촬영: the object slides into the guide, locks, and six shots are taken
        tl.fromTo($('.a-obj'), { x: -8, y: 7, opacity: 0.4 }, { x: 0, y: 0, opacity: 1, duration: 0.6, ease: 'power2.inOut' }, t)
          .fromTo($('.a-lock'), { scale: 2.2, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 0.3, ease: 'power2.out' }, t + 0.55)
          .fromTo($('.a-dot'), { opacity: 0.22 }, { opacity: 1, duration: 0.12, stagger: 0.17 }, t + 0.8);
        [0.8, 1.31, 1.65].forEach((d) => {
          tl.fromTo($('.a-flash'), { opacity: 0.75 }, { opacity: 0, duration: 0.28, ease: 'power1.out' }, t + d);
        });
        break;
      case 3: // AI 판독: the light sweeps across, each item is read
        tl.fromTo($('.a-gl'), { opacity: 0.3 }, { opacity: 0.3, duration: 0.01 }, t - 0.3)
          .fromTo($('.a-tick'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 0, duration: 0.01 }, t - 0.3)
          .fromTo($('.a-beam'), { x: -4, opacity: 0 }, { x: 4, opacity: 1, duration: 0.15, ease: 'none' }, t)
          .to($('.a-beam'), { x: 62, duration: 1.0, ease: 'none' }, t + 0.15)
          .to($('.a-beam'), { x: 68, opacity: 0, duration: 0.15, ease: 'none' }, t + 1.15);
        [0, 1, 2].forEach((col) => {
          const at = t + 0.3 + col * 0.36;
          tl.to($(`[data-col="${col}"] .a-gl`), { opacity: 1, duration: 0.2 }, at)
            .to($(`[data-col="${col}"] .a-tick`), { scale: 1, duration: 0.3, stagger: 0.08, ease: 'back.out(3)' }, at + 0.12);
        });
        break;
      case 4: { // 점수·등급: the gauge fills, the grade lights
        const ring = $('.a-ring')[0] as SVGElement | undefined;
        const len = Number(ring?.dataset.len ?? 0);
        tl.fromTo($('.a-ring'), { strokeDashoffset: len, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 0.9, ease: 'power2.out' }, t)
          .fromTo($('.a-num'), { opacity: 0, y: 3 }, { opacity: 1, y: 0, duration: 0.3 }, t + 0.35)
          .fromTo($('.a-grade'), { opacity: 0, scaleY: 2.4, transformOrigin: '50% 50%' }, { opacity: 1, scaleY: 1, duration: 0.3, ease: 'power2.out' }, t + 0.85);
        break;
      }
      case 5: // 통계·지도: regions colour in, pins drop, bars grow
        tl.fromTo($('.a-reg'), { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.07 }, t)
          .fromTo($('.a-pin'), { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, stagger: 0.1, ease: 'bounce.out' }, t + 0.35)
          .fromTo($('.a-bar'), { scaleY: 0, transformOrigin: '50% 100%' }, { scaleY: 1, duration: 0.4, stagger: 0.07, ease: 'power2.out' }, t + 0.2);
        break;
    }
  },
};
