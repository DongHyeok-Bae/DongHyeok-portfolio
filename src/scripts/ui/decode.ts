// data-decode: text decodes into place from a fixed set of drawing glyphs (GSAP ScrambleTextPlugin).
//
//   <h1 data-decode>배동혁</h1>                    entrance, once, when it scrolls in
//   <span data-decode="hover">MAGNO</span>        no entrance; decodes again on pointer hover / focus
//   <span data-decode="both">01</span>            both
//   data-decode-delay="0.2"   seconds before the entrance
//   data-decode-speed="0.6"   glyph change rate (ScrambleText speed), default 0.55
//
// For short, text-only elements: names, labels, numbers, years, EL marks. Elements with child
// elements are faded in instead. The glyphs are always CHARSET (digits, Latin capitals, ·/+▽△);
// never random Hangul.
//
// The real text never leaves the DOM: it stays in place, transparent, keeping the size and the
// accessible name, while an aria-hidden copy on top runs the scramble. No layout shift.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { finePointer, fontsReady } from './env';
import { containerFor } from './hgallery';

export const CHARSET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ/+·▽△';

gsap.registerPlugin(ScrambleTextPlugin);

const wired = new WeakSet<Element>();
const running = new WeakMap<Element, gsap.core.Tween>();

function scrambled(text: string) {
  let out = '';
  for (const ch of text) out += /\s/.test(ch) ? ch : CHARSET[(Math.random() * CHARSET.length) | 0];
  return out;
}

const textOnly = (el: Element) => el.children.length === 0 && (el.textContent ?? '').trim().length > 0;

/**
 * Decode one element now. `text` replaces the content first (the chapter index uses this when the
 * current label changes). Resolves when done. Safe to call again while running.
 */
export function decode(el: HTMLElement, options: { delay?: number; speed?: number; text?: string } = {}) {
  running.get(el)?.progress(1);
  if (options.text !== undefined) el.textContent = options.text;
  if (!textOnly(el)) return Promise.resolve();
  const original = el.textContent ?? '';
  const length = Array.from(original).length;
  const copy = document.createElement('span');
  const run = document.createElement('span');
  copy.className = 'dc-copy';
  copy.textContent = original;
  run.className = 'dc-run';
  run.setAttribute('aria-hidden', 'true');
  run.textContent = scrambled(original);
  el.classList.add('dc');
  el.replaceChildren(copy, run);
  el.setAttribute('data-decoded', '');

  return new Promise<void>((done) => {
    const tween = gsap.to(run, {
      duration: Math.min(1.6, 0.5 + length * 0.045),
      delay: options.delay ?? 0,
      ease: 'none',
      scrambleText: {
        text: original,
        chars: CHARSET,
        speed: options.speed ?? 0.55,
        revealDelay: 0.12,
        tweenLength: false,
      },
      onComplete: finish,
      onInterrupt: finish,
    });
    running.set(el, tween);
    function finish() {
      running.delete(el);
      // back to the plain text node
      if (el.firstChild === copy) el.textContent = original;
      el.classList.remove('dc');
      done();
    }
  });
}

export function initDecode(scope: ParentNode, still: boolean) {
  scope.querySelectorAll<HTMLElement>('[data-decode]').forEach((el) => {
    if (wired.has(el)) return;
    wired.add(el);
    const mode = el.dataset.decode || 'in';
    const speed = el.dataset.decodeSpeed ? Number(el.dataset.decodeSpeed) : undefined;

    if (mode !== 'hover') {
      if (still) {
        el.setAttribute('data-decoded', '');
      } else {
        fontsReady.then(() =>
          ScrollTrigger.create({
            trigger: el,
            containerAnimation: containerFor(el),
            start: containerFor(el) ? 'left 92%' : 'top 92%',
            once: true,
            onEnter: () => {
              if (textOnly(el)) decode(el, { delay: Number(el.dataset.decodeDelay ?? 0), speed });
              else
                gsap.fromTo(
                  el,
                  { opacity: 0 },
                  {
                    opacity: 1,
                    duration: 0.8,
                    ease: 'power2.out',
                    delay: Number(el.dataset.decodeDelay ?? 0),
                    onStart: () => el.setAttribute('data-decoded', ''),
                    clearProps: 'opacity',
                  },
                );
            },
          }),
        );
      }
    }

    if ((mode === 'hover' || mode === 'both') && !still) {
      // the hover target may be the link around the label
      const host = (el.closest('a, button') as HTMLElement | null) ?? el;
      let last = 0;
      const again = () => {
        const now = performance.now();
        if (now - last < 700 || running.has(el)) return;
        last = now;
        decode(el, { speed: speed ?? 0.8 });
      };
      if (finePointer.matches) host.addEventListener('pointerenter', again);
      host.addEventListener('focus', again);
    }
  });
}
