// Player for the service motion graphics. One loop: the stair is built step by step as the
// work climbs it, holds as the finished picture, then crumbles and is built again.
//
// Follows the contract in src/styles/motion.css:
//   - nothing is created until the figure has [data-armed] (before that it is the finished picture)
//   - motion:play / motion:pause from src/scripts/motion.ts start and stop the timeline
//   - transform and opacity only (plus stroke-dashoffset for gauges)
import { gsap } from 'gsap';

type TL = gsap.core.Timeline;

export interface Act {
  tl: TL;
  /** Time at which this step's own action may start (its slab has landed). */
  t: number;
  /** Scoped query inside this step's artwork. */
  $: (selector: string) => Element[];
  /** Scoped query inside the whole drawing. */
  all: (selector: string) => Element[];
  /** The svg being animated. */
  svg: SVGSVGElement;
}

export interface Script {
  /** Seconds each step keeps the stage, in order. */
  slots: number[];
  /** Step-specific action, called once per step while the timeline is built. */
  act: (step: number, a: Act) => void;
}

const HOP = 0.42;
const HOLD = 1.0;
const CRUMBLE = 0.7;

function build(svg: SVGSVGElement, script: Script): TL {
  const all = (s: string) => Array.from(svg.querySelectorAll(s));
  const hops = JSON.parse(svg.dataset.hops ?? '[]') as [number, number][];
  const n = script.slots.length;
  const pk = svg.querySelector('.pk');
  const pkIn = svg.querySelector('.pk-in');
  const slabs = all('.st-slab');
  const objs = all('.st-obj');
  const labels = all('.st-lb');

  const tl = gsap.timeline({ paused: true, repeat: -1, defaults: { overwrite: false } });

  tl.set(slabs, { y: 20, opacity: 0 }, 0)
    .set(objs, { opacity: 0 }, 0)
    .set(labels, { opacity: 0.5 }, 0)
    .set(pk, { x: hops[0][0], y: hops[0][1], opacity: 0, scale: 0.4, transformOrigin: '50% 50%' }, 0)
    .to(pk, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, 0.05);

  let t = 0.3;
  for (let i = 0; i < n; i++) {
    const st = svg.querySelector(`[data-st="${i}"]`);
    if (!st) continue;
    if (i > 0) {
      // the mark hops to the next slab: straight travel on the outer group, the arc on the inner one
      tl.to(pk, { x: hops[i][0], y: hops[i][1], duration: HOP, ease: 'power1.inOut' }, t).to(
        pkIn,
        { y: -22, duration: HOP / 2, ease: 'power2.out', yoyo: true, repeat: 1 },
        t,
      );
      t += HOP * 0.6;
    }
    // the slab rises into place and settles, its artwork drops onto it
    tl.fromTo(
      st.querySelector('.st-slab'),
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.8)' },
      t,
    )
      .fromTo(
        st.querySelector('.st-obj'),
        { y: -12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' },
        t + 0.14,
      )
      .to(svg.querySelector(`[data-lb="${i}"]`), { opacity: 1, duration: 0.25 }, t + 0.1);

    script.act(i, {
      tl,
      t: t + 0.34,
      $: (s) => Array.from(st.querySelectorAll(s)),
      all,
      svg,
    });
    t += script.slots[i];
  }

  // finished picture, then the sand gives way from the top step down
  t += HOLD;
  tl.to(pk, { opacity: 0, scale: 0.4, duration: 0.25 }, t)
    .to(objs, { opacity: 0, y: 8, duration: 0.3, ease: 'power1.in', stagger: 0.05 }, t)
    .to(slabs, { y: 26, opacity: 0, duration: 0.45, ease: 'power2.in', stagger: 0.06 }, t + 0.08)
    .to(labels, { opacity: 0.5, duration: 0.3 }, t + 0.2);
  tl.set({}, {}, t + CRUMBLE);
  return tl;
}

/** Wire every <figure data-motion="name"> on the page to its script. */
export function mount(name: string, script: Script) {
  const figures = document.querySelectorAll<HTMLElement>(`figure[data-motion="${name}"]`);
  figures.forEach((figure) => {
    let tl: TL | undefined;
    let built: SVGSVGElement | undefined;
    let pristine = '';

    // back to the finished picture exactly as it was served
    const drop = () => {
      tl?.kill();
      if (built) built.innerHTML = pristine;
      tl = built = undefined;
    };

    const play = () => {
      if (!figure.hasAttribute('data-armed')) return;
      // the wide and the tall drawing swap with the figure's width: animate the one on screen
      const svg = Array.from(figure.querySelectorAll<SVGSVGElement>('svg[data-layout]')).find(
        (el) => getComputedStyle(el).display !== 'none',
      );
      if (!svg) return;
      if (svg !== built) {
        drop();
        built = svg;
        pristine = svg.innerHTML;
        tl = build(svg, script);
        // handle for checking a frame by hand: figure.motionTimeline.pause(3.2)
        (figure as HTMLElement & { motionTimeline?: TL }).motionTimeline = tl;
      }
      tl?.play();
    };

    const pause = () => {
      // disarmed (reduced motion switched on): back to the finished picture
      if (!figure.hasAttribute('data-armed')) drop();
      else tl?.pause();
    };

    figure.addEventListener('motion:play', play);
    figure.addEventListener('motion:pause', pause);
    if (figure.hasAttribute('data-playing')) play();

    // reduced motion switched on while paused or off screen: no pause event comes, so drop here too
    matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => {
      if (event.matches) drop();
    });

    // when the figure's width crosses the wide/tall switch mid-play, move to the drawing now on screen
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        if (built && figure.hasAttribute('data-playing')) play();
      }).observe(figure);
    }
  });
}
