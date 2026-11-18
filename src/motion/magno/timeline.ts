// Drives the MAGNO process figure (Motion.astro) with one GSAP timeline per figure.
//
// Contract (src/styles/motion.css): the markup alone is the finished picture. Nothing is built
// until src/scripts/motion.ts has armed the figure and sent `motion:play`; `motion:pause` stops it.
// Only transform, opacity and stroke-dashoffset move. One loop is 11.8 s and starts and ends on
// the finished picture, so the wrap is invisible.
//
// For checking a moment by hand: figure.dispatchEvent(new CustomEvent('motion:seek', { detail: 6.2 }))
import { gsap } from 'gsap';

type TL = gsap.core.Timeline;

const LOOP = 11.8;

function build(svg: SVGSVGElement): TL {
  const num = (key: string) => Number(svg.dataset[key]);
  const $ = (sel: string) => Array.from(svg.querySelectorAll<SVGElement>(sel));
  const sx = num('sx');
  const sy = num('sy');
  const ux = num('ux');
  const uy = num('uy');
  const wall = num('wall');
  const dim = num('dim');
  const rise = num('rise');

  const tl = gsap.timeline({ paused: true, repeat: -1, defaults: { duration: 0.4, ease: 'power2.out' } });
  const T0 = 0.42; // everything after the sheet is cleared by now
  const hide = (sel: string, vars: gsap.TweenVars) => tl.set($(sel), vars, T0);
  const label = (step: number, t: number) => tl.to($(`.lb[data-s="${step}"]`), { opacity: 1, duration: 0.3 }, t);
  // Line drawing. The dash pattern exists only while the line is being drawn: a path left dashed
  // (even fully drawn) is slower to paint and has shown raster glitches on some GPUs.
  const draw = (sel: string, t: number, duration: number, ease: string) => {
    const els = $(sel);
    tl.set(els, { opacity: 1 }, t)
      .to(els, { strokeDashoffset: 0, duration, ease }, t)
      .set(els, { strokeDasharray: 'none' }, t + duration + 0.02);
  };

  // 0 ─ the later stages fade out of the finished picture
  tl.to($('.c,.lg,.tag'), { opacity: 0, duration: 0.36, ease: 'power1.in' }, 0)
    .to($('.lb:not([data-s="1"])'), { opacity: 0.38, duration: 0.36 }, 0)
    .to($('.sc'), { opacity: 0, duration: 0.3 }, 0);

  // …and every piece is put in its starting state while nothing is visible
  hide('.sc', { x: num('from') * ux, y: num('from') * uy });
  hide('.mw,.vl', { opacity: 0, strokeDasharray: wall, strokeDashoffset: wall });
  hide('.dm', { opacity: 0, strokeDasharray: dim, strokeDashoffset: dim });
  hide('.mk,.lgi,.vn,.fl0,.fl0 .so,.rn,.pp,.ex', { opacity: 0 });
  hide('.wv', { strokeDasharray: rise, strokeDashoffset: rise });
  hide('.wt', { y: rise, opacity: 0 });
  hide('.fl1,.fl2', { y: -rise * 2.4, opacity: 0 });
  hide('.fi', { opacity: 0, scale: 0.3, transformOrigin: '50% 50%' });
  hide('.tag', { x: 16, y: 12 });
  const people = $('.pp').map((el) => ({ el, p: el.dataset.p!.split(' ').map(Number) }));
  const outside = $('.ex').map((el) => ({ el, p: el.dataset.p!.split(' ').map(Number) }));
  for (const { el, p } of people) tl.set(el, { x: p[0], y: p[1] }, T0);
  for (const { el, p } of outside) tl.set(el, { x: p[0], y: p[1] }, T0);
  tl.set($('.c,.lg'), { opacity: 1 }, T0 + 0.02);

  // 01 ─ a scan beam crosses the paper sheet
  tl.to($('.sc'), { opacity: 1, duration: 0.15 }, 0.46)
    .to($('.sc'), { x: num('to') * ux, y: num('to') * uy, duration: 1.3, ease: 'none' }, 0.46)
    .to($('.sc'), { opacity: 0, duration: 0.2 }, 1.7);

  // the plan climbs one tread
  const gh = $('.gh');
  const climb = (k: number, t: number) =>
    tl
      .set(gh, { x: k * sx, y: k * sy }, t)
      .to(gh, { opacity: 1, duration: 0.12 }, t)
      .to(gh, { x: (k + 1) * sx, y: (k + 1) * sy, duration: 0.55, ease: 'power2.inOut' }, t + 0.04)
      .to(gh, { opacity: 0, duration: 0.2 }, t + 0.5);

  // 02 ─ walls are found first, then windows, doors, the stair core
  climb(0, 1.66);
  label(2, 2.15);
  const legend = $('.lgi');
  draw('.mw', 2.2, 0.8, 'power1.inOut');
  tl.to(legend[0], { opacity: 1, duration: 0.25 }, 2.3)
    .to($('.mk'), { opacity: 1, duration: 0.25, stagger: 0.15 }, 2.75)
    .to(legend.slice(1), { opacity: 1, duration: 0.25, stagger: 0.15 }, 2.75);

  // 03 ─ wall blobs become lines with end points
  climb(1, 3.2);
  label(3, 3.68);
  draw('.vl', 3.72, 0.75, 'power1.inOut');
  tl.to($('.vn'), { opacity: 1, duration: 0.3 }, 4.2);

  // 04 ─ pixels get a real length
  label(4, 4.5);
  draw('.dm', 4.55, 0.5, 'power1.out');

  // 05 ─ the lines rise into walls, then floors land on top, joined by the stair
  climb(2, 4.95);
  label(5, 5.45);
  tl.to($('.fl0,.wr'), { opacity: 1, duration: 0.15 }, 5.4)
    .to($('.wt'), { opacity: 1, duration: 0.1 }, 5.5)
    .to($('.wt'), { y: 0, duration: 0.8 }, 5.5)
    .to($('.wv'), { strokeDashoffset: 0, duration: 0.8 }, 5.5)
    .set($('.wv'), { strokeDasharray: 'none' }, 6.32)
    .to($('.fl0 .so'), { opacity: 1, duration: 0.3 }, 6.2)
    .to($('.wr'), { opacity: 0, duration: 0.3 }, 6.3)
    .to($('.rn0'), { opacity: 1, duration: 0.25 }, 6.45)
    .to($('.fl1'), { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.5)' }, 6.55)
    .to($('.rn1'), { opacity: 1, duration: 0.25 }, 7.0)
    .to($('.fl2'), { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.5)' }, 7.1);

  // 06 ─ the model leaves as a file
  label(6, 7.7);
  tl.to($('.tag'), { opacity: 1, x: 0, y: 0, duration: 0.45 }, 7.75);

  // 07 ─ fire on the top floor: people head for the stair and come out at the exit
  label(7, 8.15);
  tl.to($('.fi'), { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 8.15).to(
    $('.fr'),
    { opacity: 0.3, duration: 0.36, ease: 'sine.inOut', yoyo: true, repeat: 5 },
    8.5,
  );
  people.forEach(({ el, p }, i) => {
    const t = 8.3 + i * 0.09;
    tl.to(el, { opacity: 1, duration: 0.2 }, t).to(
      el,
      {
        keyframes: [
          { x: p[2], y: p[3], duration: 0.6, ease: 'power1.in' },
          { x: 0, y: 0, duration: 0.9, ease: 'power1.out' },
        ],
      },
      t,
    );
  });
  outside.forEach(({ el, p }, i) => {
    const t = 9.0 + i * 0.17;
    const far = Math.hypot(p[0], p[1]);
    tl.to(el, { opacity: 1, duration: 0.15 }, t).to(el, { x: 0, y: 0, duration: 0.5 + far / 90, ease: 'power1.out' }, t);
  });

  // the beam returns to where it rests; the loop ends on the finished picture
  tl.set($('.sc'), { x: 0, y: 0 }, 11.0).to($('.sc'), { opacity: 1, duration: 0.4 }, 11.0);
  tl.add(() => {}, LOOP);
  return tl;
}

for (const figure of document.querySelectorAll<HTMLElement>('[data-motion="magno"]')) {
  let tl: TL | undefined;
  let current: SVGSVGElement | undefined;

  // full variant holds two drawings; only the one on screen is animated
  const shown = () =>
    Array.from(figure.querySelectorAll<SVGSVGElement>('svg[data-scene]')).find((el) => el.getClientRects().length > 0);
  const drop = () => {
    tl?.revert();
    tl = current = undefined;
  };
  const ready = () => {
    const svg = shown();
    if (svg !== current) {
      drop();
      if (svg) {
        current = svg;
        tl = build(svg);
      }
    }
    return tl;
  };
  const armed = () => figure.hasAttribute('data-armed');

  figure.addEventListener('motion:play', () => {
    if (armed()) ready()?.play();
  });
  figure.addEventListener('motion:pause', () => {
    // disarmed (reduced motion switched on): back to the finished picture
    if (armed()) tl?.pause();
    else drop();
  });
  figure.addEventListener('motion:seek', (event) => {
    ready()?.pause((event as CustomEvent<number>).detail);
  });
  new ResizeObserver(() => {
    if (!tl || shown() === current) return;
    drop();
    if (figure.hasAttribute('data-playing')) ready()?.play();
  }).observe(figure);

  if (armed() && figure.hasAttribute('data-playing')) ready()?.play();
}

export {};
