// Entrances. All of them animate transform and opacity only, once, when the element scrolls in.
//
//   data-reveal="lines"    plain-text headings: each line rises out from behind a mask
//   data-reveal="rise"     one block fades up
//   data-reveal="stagger"  the children of the element fade up one after another
//   data-reveal="sand"     a photo box: a plate of sand is swept off the picture
//   data-reveal="level"    <ChapterTitle>: the level line draws, the mark drops onto it, the title follows
// Options: data-reveal-delay="0.2" (seconds), data-reveal-start="top 70%" (ScrollTrigger start).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

type Kind = 'lines' | 'rise' | 'stagger' | 'sand' | 'level';
const START = 'top 88%';
const restores = new WeakMap<Element, () => void>();
const fontsReady = Promise.race([
  document.fonts?.ready ?? Promise.resolve(),
  new Promise((done) => setTimeout(done, 1500)),
]);

/** Wrap each rendered line of a plain-text element in a mask. Returns the moving inner spans. */
function splitLines(el: HTMLElement): HTMLElement[] {
  restores.get(el)?.();
  const original = el.innerHTML;
  const tokens: string[] = [];
  el.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      for (const word of (node.textContent ?? '').split(/\s+/)) if (word) tokens.push(word);
    } else if (node.nodeName === 'BR') {
      tokens.push('\n');
    } else if (node instanceof Element) {
      tokens.push(node.outerHTML);
    }
  });
  el.innerHTML = tokens
    .map((t) => (t === '\n' ? '<br>' : `<span style="display:inline-block">${t.startsWith('<') ? t : escapeHtml(t)}</span>`))
    .join(' ');

  const lines: string[][] = [];
  let top = -Infinity;
  for (const child of Array.from(el.children) as HTMLElement[]) {
    if (child.tagName === 'BR') {
      top = -Infinity;
      continue;
    }
    if (Math.abs(child.offsetTop - top) > 2) {
      lines.push([]);
      top = child.offsetTop;
    }
    lines[lines.length - 1].push(child.innerHTML);
  }
  el.innerHTML = lines.map((words) => `<span class="rv-line"><span>${words.join(' ')}</span></span>`).join('');
  restores.set(el, () => {
    el.innerHTML = original;
    restores.delete(el);
  });
  return Array.from(el.querySelectorAll<HTMLElement>('.rv-line > span'));
}

function escapeHtml(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const done = (el: Element) => el.setAttribute('data-revealed', '');

function lines(el: HTMLElement, delay: number) {
  const inner = splitLines(el);
  done(el);
  gsap.set(inner, { yPercent: 118 });
  return gsap.to(inner, {
    yPercent: 0,
    duration: 1,
    ease: 'expo.out',
    stagger: 0.09,
    delay,
    // back to the original markup, so the text wraps freely again on resize
    onComplete: () => restores.get(el)?.(),
  });
}

function rise(targets: Element | Element[], owner: Element, delay: number, each = 0) {
  return gsap.fromTo(
    targets,
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      y: 0,
      duration: 0.85,
      ease: 'power3.out',
      stagger: each,
      delay,
      onComplete: () => {
        done(owner);
        gsap.set(targets, { clearProps: 'opacity,transform' });
      },
    },
  );
}

function sand(el: HTMLElement, delay: number) {
  const picture = el.querySelector('img, video, svg');
  const tl = gsap.timeline({
    delay,
    onComplete: () => {
      done(el);
      el.style.removeProperty('--sweep');
      el.style.removeProperty('--grain');
      if (picture) gsap.set(picture, { clearProps: 'transform' });
    },
  });
  tl.fromTo(el, { '--sweep': 0 }, { '--sweep': 112, duration: 1.2, ease: 'power3.inOut' }, 0);
  tl.fromTo(el, { '--grain': 1 }, { '--grain': 0, duration: 0.75, ease: 'power1.in' }, 0.45);
  if (picture) tl.fromTo(picture, { scale: 1.09 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0.05);
  return tl;
}

/** ChapterTitle: line draws from the left, the mark drops onto it, the number rolls in, then the title. */
function level(el: HTMLElement, delay: number) {
  const rule = el.querySelector('[data-level-rule]');
  const mark = el.querySelector('[data-level-mark]');
  const text = el.querySelector('[data-level-text]');
  const title = el.querySelector<HTMLElement>('[data-level-title]');
  const rest = el.querySelectorAll('[data-level-rest]');
  done(el);
  const tl = gsap.timeline({ delay });
  if (rule) tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'expo.out' }, 0);
  if (mark) tl.fromTo(mark, { y: -18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'back.out(2.4)' }, 0.25);
  if (text) tl.fromTo(text, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out' }, 0.4);
  if (title) {
    const inner = splitLines(title);
    tl.fromTo(inner, { yPercent: 118 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.09 }, 0.2);
    tl.call(() => restores.get(title)?.());
  }
  if (rest.length) tl.fromTo(rest, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, 0.55);
  tl.call(() => gsap.set([rule, mark, text, ...rest].filter(Boolean), { clearProps: 'opacity,transform' }));
  return tl;
}

function play(el: HTMLElement) {
  const kind = el.dataset.reveal as Kind;
  const delay = Number(el.dataset.revealDelay ?? 0);
  if (kind === 'lines') return lines(el, delay);
  if (kind === 'rise') return rise(el, el, delay);
  if (kind === 'stagger') return rise(Array.from(el.children), el, delay, 0.07);
  if (kind === 'sand') return sand(el, delay);
  if (kind === 'level') return level(el, delay);
}

const wired = new WeakSet<Element>();

export function initReveals(scope: ParentNode) {
  const found = Array.from(scope.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
    (el) => !wired.has(el) && !el.hasAttribute('data-revealed'),
  );
  if (!found.length) return;
  found.forEach((el) => wired.add(el));
  // Line breaks depend on the web font: wait for it (briefly) before measuring.
  fontsReady.then(() => {
    for (const el of found) {
      ScrollTrigger.create({
        trigger: el,
        start: el.dataset.revealStart ?? START,
        once: true,
        onEnter: () => play(el),
      });
    }
  });
}

/** Play the entrances inside `scope` again (used by the concept sheet; handy while building). */
export function replayReveals(scope: HTMLElement) {
  const targets = [
    ...(scope.matches('[data-reveal]') ? [scope] : []),
    ...Array.from(scope.querySelectorAll<HTMLElement>('[data-reveal]')),
  ];
  for (const el of targets) {
    gsap.killTweensOf([el, ...Array.from(el.querySelectorAll('*'))]);
    restores.get(el)?.();
    el.querySelectorAll<HTMLElement>('[data-level-title]').forEach((t) => restores.get(t)?.());
    gsap.set([el, ...Array.from(el.querySelectorAll('*'))], { clearProps: 'opacity,transform' });
    el.removeAttribute('data-revealed');
    play(el);
  }
}
