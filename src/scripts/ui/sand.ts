// data-sand: a photo gathers out of golden sand when it scrolls in, and crumbles a little when it
// leaves at the top (it gathers again on the way back).
//
//   <div class="photo__box" data-sand> <picture><img …></picture> </div>     a box holding one image
//   <img data-sand …>                                                       or the image itself
//   data-sand-delay="0.1"   seconds before the entrance
//
// The shader version (./sand-gl.ts, WebGL2, loaded after the first paint) runs only where it is
// cheap: 3D world tier high or mid, a mouse or trackpad, WebGL2. Everywhere else the photo fades in.
// With reduced motion or without scripts the photo is simply there (effects.css hides it only under
// html.js, motion allowed, until [data-sanded]).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { finePointer, tier, whenIdle } from './env';
import { containerFor } from './hgallery';
import type { SandGL } from './sand-gl';

const wired = new WeakSet<Element>();
let engine: Promise<SandGL | null> | null = null;

function shaderAllowed() {
  const t = tier();
  return finePointer.matches && (t === 'high' || t === 'mid') && typeof WebGL2RenderingContext !== 'undefined';
}

function loadEngine() {
  if (!engine) {
    engine = shaderAllowed()
      ? import('./sand-gl').then((m) => m.createSandGL()).catch((error) => {
          console.warn('[sand] falling back to fades:', error);
          return null;
        })
      : Promise.resolve(null);
  }
  return engine;
}

/** Decoded off the main thread if the browser manages it soon; the pixels are there either way. */
const decoded = (img: HTMLImageElement) =>
  Promise.race([img.decode().catch(() => undefined), new Promise((r) => setTimeout(r, 400))]).then(() => true);

/** The image has loaded (true), or failed or took too long (false). */
function ready(img: HTMLImageElement, timeout = 2500): Promise<boolean> {
  if (img.complete) return img.naturalWidth > 0 ? decoded(img) : Promise.resolve(false);
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), timeout);
    img.addEventListener('load', () => (clearTimeout(timer), void decoded(img).then(resolve)), { once: true });
    img.addEventListener('error', () => (clearTimeout(timer), resolve(false)), { once: true });
  });
}

/** The image has pixels to upload (a lazy image may not have loaded yet, or may have failed). */
const pixels = (img: HTMLImageElement) => img.complete && img.naturalWidth > 0;

function fade(el: HTMLElement, img: HTMLImageElement, delay: number) {
  gsap.fromTo(
    img,
    { opacity: 0 },
    {
      opacity: 1,
      duration: 0.9,
      delay,
      ease: 'power2.out',
      onComplete: () => {
        el.setAttribute('data-sanded', '');
        gsap.set(img, { clearProps: 'opacity' });
      },
    },
  );
}

async function enter(el: HTMLElement, img: HTMLImageElement, delay: number) {
  const [gl, loaded] = await Promise.all([
    // do not hold the photo back long for the shader to arrive
    Promise.race([loadEngine(), new Promise<null>((r) => setTimeout(() => r(null), 900))]),
    ready(img),
  ]);
  if (!loaded) {
    el.setAttribute('data-sanded', '');
    return;
  }
  if (!gl || gl.dead || !shaderAllowed() || !pixels(img)) return fade(el, img, delay);
  if (delay) await new Promise((r) => setTimeout(r, delay * 1000));
  await gl.play(el, img, 1, 1.5);
}

export function initSand(scope: ParentNode, still: boolean) {
  const found = Array.from(scope.querySelectorAll<HTMLElement>('[data-sand]')).filter((el) => !wired.has(el));
  if (!found.length) return;
  found.forEach((el) => wired.add(el));
  if (still) {
    found.forEach((el) => el.setAttribute('data-sanded', ''));
    return;
  }
  // fetch the shader once the page is idle, before the first photo needs it
  whenIdle(() => void loadEngine());
  // a crumbled photo far off screen gives its canvas back (memory); it returns whole
  const far = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) continue;
        void engine?.then((gl) => gl?.release(entry.target as HTMLElement));
      }
    },
    { rootMargin: '60% 0px' },
  );

  for (const el of found) {
    const img = el instanceof HTMLImageElement ? el : el.querySelector('img');
    if (!img) {
      el.setAttribute('data-sanded', '');
      continue;
    }
    const delay = Number(el.dataset.sandDelay ?? 0);
    let shown = false;
    far.observe(el);
    const container = containerFor(el);
    ScrollTrigger.create({
      trigger: el,
      containerAnimation: container,
      start: container ? 'left 92%' : 'top 90%',
      end: container ? 'right 8%' : 'bottom 14%',
      onEnter: () => {
        if (shown) return;
        shown = true;
        void enter(el, img, delay);
      },
      // leaving at the top: the picture crumbles a little; coming back: it gathers again
      onLeave: async () => {
        const gl = await engine;
        if (gl && !gl.dead && shaderAllowed() && el.hasAttribute('data-sanded') && pixels(img)) void gl.play(el, img, 0.55, 1.0);
      },
      onEnterBack: async () => {
        const gl = await engine;
        if (gl && gl.busy(el) && pixels(img)) void gl.play(el, img, 1, 1.1);
      },
    });
  }
}
