// <SplitStage> (src/components/ui/SplitStage.astro), UI v2: the sticky media stage of a detail page.
// Each step on the right ([data-stage-step] holding [data-stage-media]) takes the stage when it
// reaches the middle of the screen: its media is cloned into a new stage layer that is wiped in by a
// mask (clip-path inset) while a gold seam runs along the edge; scrolling back wipes the other way.
// Layers are made shortly before they are needed (lazy images load then) and kept for the way back.
// The originals in the flow are hidden visually while this runs (CSS: [data-split-on]) but stay in
// the accessibility tree, so a screen reader still reads each step's picture with its step; their
// controls leave the tab order (the stage's copy is the one you see and press). Films in layers that
// are not shown are paused ('film:sync' → film.ts). A layer waits for its pictures to decode (up to
// 0.8 s) before it wipes in, so the stage never shows an empty frame.
//
// With reduced motion (still) nothing is wired: every step shows its media in the flow.
// U5: only wide screens (64rem and up) are wired; phones and tablets read a plain vertical story
// (each step's media inline above its words). Layers have no backing: the outgoing layer fades out
// over the same 0.9 s as the wipe, so nothing shows through around a smaller picture.
// Owned by the design-system stream (U1).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const wired = new WeakSet<Element>();
const WIPE_MS = 900;
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function cloneMedia(media: HTMLElement, suffix: string) {
  const layer = document.createElement('div');
  layer.className = 'split__layer';
  layer.setAttribute('data-split-layer', '');
  for (const child of Array.from(media.childNodes)) layer.appendChild(child.cloneNode(true));
  // ids must stay unique: rename them and the references inside the clone
  const renamed = new Map<string, string>();
  layer.querySelectorAll<HTMLElement>('[id]').forEach((el) => {
    const id = `${el.id}-${suffix}`;
    renamed.set(el.id, id);
    el.id = id;
  });
  if (renamed.size) {
    layer.querySelectorAll<HTMLElement>('[aria-describedby], [aria-labelledby], [for]').forEach((el) => {
      for (const attr of ['aria-describedby', 'aria-labelledby', 'for']) {
        const v = el.getAttribute(attr);
        if (v) el.setAttribute(attr, v.split(/\s+/).map((x) => renamed.get(x) ?? x).join(' '));
      }
    });
  }
  // the originals' controls were taken out of the tab order (initSplit): the copy on the stage is the
  // one you see and press, so it gets them back (an inactive layer is visibility:hidden, which keeps
  // its controls out of the tab order on its own)
  layer.querySelectorAll<HTMLElement>('[data-split-off]').forEach(restore);
  // the stage is in view: load now
  layer.querySelectorAll('img[loading="lazy"]').forEach((img) => img.setAttribute('loading', 'eager'));
  return layer;
}

/** Take a step copy's control out of the tab order (and a button out of the reading), keeping what
 *  it had, so a clone of it can be given back (restore). */
function disable(el: HTMLElement) {
  if (el.hasAttribute('data-split-off')) return;
  el.setAttribute('data-split-off', el.getAttribute('tabindex') ?? '');
  el.setAttribute('tabindex', '-1');
  if (el.tagName === 'BUTTON') {
    el.setAttribute('data-split-aria', el.getAttribute('aria-hidden') ?? '');
    el.setAttribute('aria-hidden', 'true');
  }
}

function restore(el: HTMLElement) {
  const tab = el.getAttribute('data-split-off');
  if (tab) el.setAttribute('tabindex', tab);
  else el.removeAttribute('tabindex');
  const aria = el.getAttribute('data-split-aria');
  if (aria !== null) {
    if (aria) el.setAttribute('aria-hidden', aria);
    else el.removeAttribute('aria-hidden');
  }
  el.removeAttribute('data-split-off');
  el.removeAttribute('data-split-aria');
}

const WIDE = '(min-width: 64rem)';
let waiting = false;

export function initSplit(scope: ParentNode, still: boolean) {
  if (still) return;
  const wide = matchMedia(WIDE);
  if (!wide.matches) {
    // wire later if the window grows past 64rem (once)
    if (!waiting) {
      waiting = true;
      wide.addEventListener('change', function grow(e) {
        if (!e.matches) return;
        wide.removeEventListener('change', grow);
        waiting = false;
        initSplit(document, still);
        ScrollTrigger.refresh();
      });
    }
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  scope.querySelectorAll<HTMLElement>('[data-split]').forEach((split, n) => {
    if (wired.has(split)) return;
    wired.add(split);
    const stage = split.querySelector<HTMLElement>('[data-split-stage]');
    const intro = stage?.querySelector<HTMLElement>('[data-split-layer]');
    const seam = stage?.querySelector<HTMLElement>('[data-split-seam]');
    const steps = Array.from(split.querySelectorAll<HTMLElement>('[data-stage-step]')).filter((s) =>
      s.querySelector('[data-stage-media]'),
    );
    if (!stage || !intro || !steps.length) return;
    split.setAttribute('data-split-on', '');
    // the step copies are hidden visually: their controls leave the tab order and the reading of
    // buttons (the pictures' alt text stays with the step); the stage's clones get them back
    steps.forEach((step) =>
      step.querySelectorAll<HTMLElement>('[data-stage-media] :is(a[href], button, video[controls], [tabindex])').forEach(disable),
    );
    const filmSync = () => document.dispatchEvent(new CustomEvent('film:sync'));

    const layers = new Map<HTMLElement, HTMLElement>();
    const fades = new Map<HTMLElement, Animation>();
    let current: HTMLElement = intro;

    const layerFor = (step: HTMLElement) => {
      let layer = layers.get(step);
      if (layer) return layer;
      const media = step.querySelector<HTMLElement>('[data-stage-media]')!;
      layer = cloneMedia(media, `s${n}-${layers.size}`);
      stage.insertBefore(layer, seam ?? null);
      layers.set(step, layer);
      // films, tilts and zoom links inside the clone get wired like any late content
      layer.dispatchEvent(new CustomEvent('ui:init', { bubbles: true }));
      return layer;
    };

    /** Pictures of a layer that are not decoded yet (a lazy one just switched to eager). */
    const ready = (layer: HTMLElement) => {
      const pending = Array.from(layer.querySelectorAll('img')).filter((img) => !img.complete || !img.naturalWidth);
      if (!pending.length) return null;
      return Promise.race([
        Promise.all(pending.map((img) => img.decode().catch(() => undefined))),
        new Promise((done) => setTimeout(done, 800)),
      ]);
    };
    let wanted: HTMLElement = intro;

    const show = (layer: HTMLElement, forward: boolean) => {
      wanted = layer;
      const wait = ready(layer);
      if (wait) {
        // keep the outgoing picture until the incoming one can be painted
        void wait.then(() => {
          if (wanted === layer) swap(layer, forward);
        });
        return;
      }
      swap(layer, forward);
    };

    const swap = (layer: HTMLElement, forward: boolean) => {
      if (layer === current) return;
      const previous = current;
      current = layer;
      // the new layer on top, the one it covers just under it, the rest below (the stage's hairline
      // and the seam stay above all of them)
      for (const other of [intro, ...layers.values()]) other.style.zIndex = other === layer ? '2' : other === previous ? '1' : '0';
      layer.setAttribute('data-entering', '');
      filmSync();
      // the incoming layer is fully opaque (a fade from an earlier swap may still hold it)
      fades.get(layer)?.cancel();
      fades.delete(layer);
      // the outgoing one fades out under it, over the same time as the wipe
      fades.get(previous)?.cancel();
      fades.set(previous, previous.animate([{ opacity: 1 }, { opacity: 0 }], { duration: WIPE_MS, easing: EASE, fill: 'forwards' }));
      const from = forward ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
      // the stage has no plate: wipe the media itself (not the whole layer), and lay the seam over the
      // media's box only, so no line crosses the open world beside or above a smaller picture
      const target = (layer.firstElementChild as HTMLElement | null) ?? layer;
      const wipe = target.animate([{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }], { duration: WIPE_MS, easing: EASE });
      if (seam) {
        const sr = stage.getBoundingClientRect();
        const mr = target.getBoundingClientRect();
        if (mr.width && mr.height) {
          seam.style.inset = [mr.top - sr.top, sr.right - mr.right, sr.bottom - mr.bottom, mr.left - sr.left]
            .map((v) => `${Math.round(v)}px`)
            .join(' ');
        } else seam.style.removeProperty('inset');
        seam.getAnimations().forEach((a) => a.cancel());
        const [a, b] = forward ? ['0%', '100%'] : ['100%', '0%'];
        // the seam rides exactly on the wipe's edge (same keyframes and easing), and fades at the ends
        seam.animate([{ translate: `${a} 0` }, { translate: `${b} 0` }], { duration: WIPE_MS, easing: EASE });
        seam.animate([{ opacity: 0 }, { opacity: 1, offset: 0.08 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], {
          duration: WIPE_MS,
          easing: 'linear',
        });
      }
      const done = () => {
        if (current !== layer) return;
        layer.removeAttribute('data-entering');
        layer.setAttribute('data-active', '');
        for (const other of [intro, ...layers.values()]) {
          if (other === layer) continue;
          other.removeAttribute('data-active');
          other.removeAttribute('data-entering');
          // hidden now: drop the fade, so the layer is whole the next time it comes back
          fades.get(other)?.cancel();
          fades.delete(other);
        }
        filmSync();
      };
      // the old layer stays visible under the new one until the wipe ends
      previous.setAttribute('data-active', '');
      wipe.finished.then(done, done);
    };

    steps.forEach((step, i) => {
      // build the layer a screen ahead, so its picture is loaded by the time it is shown
      ScrollTrigger.create({ trigger: step, start: 'top bottom+=50%', once: true, onEnter: () => void layerFor(step) });
      ScrollTrigger.create({
        trigger: step,
        start: 'top 55%',
        end: 'bottom 55%',
        onEnter: () => show(layerFor(step), true),
        onEnterBack: () => show(layerFor(step), false),
        // above the first step again: back to the first media
        onLeaveBack: i === 0 ? () => show(intro, false) : undefined,
      });
    });
  });
}
