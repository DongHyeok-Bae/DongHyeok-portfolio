// The archive's hover preview: over a row, the activity's first photo (./rows.ts peekPhoto) floats
// beside the mouse and follows it (transform only, eased); between rows the picture cross-fades.
// Keyboard focus on a row shows the same picture beside the row, in the year column. Brief §7.
// Owned by the archive agent. Loaded by ./ArchivePeek.astro. Rows carry data-peek (src) and
// data-peek-srcset (./ArchiveRow.astro); the picture is fetched the first time its row is hovered.
//
// Only for a mouse or trackpad (hover + fine pointer) with motion allowed: touch screens and reduced
// motion get the rows alone. The preview is decorative (aria-hidden); every row says the same in words.
import { finePointer, still } from '../../../scripts/ui/env';

const list = document.querySelector<HTMLElement>('[data-arc-list]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

if (list && finePointer.matches && !still && !reduced.matches) setup(list);

function setup(list: HTMLElement) {
  const peek = document.createElement('div');
  peek.className = 'arc-peek';
  peek.setAttribute('aria-hidden', 'true');
  const frame = document.createElement('div');
  frame.className = 'arc-peek__frame';
  const layers = [0, 1].map(() => {
    const img = document.createElement('img');
    img.className = 'arc-peek__img';
    img.alt = '';
    img.decoding = 'async';
    img.sizes = '(min-width: 90rem) 320px, 22vw';
    frame.append(img);
    return img;
  });
  peek.append(frame);
  document.body.append(peek);

  let front = 0;
  let current: HTMLElement | null = null;
  let shown = false;
  let anchored = false; // placed beside a focused row, not at the mouse
  let mx = -1e4;
  let my = -1e4;
  let tx = 0;
  let ty = 0;
  let cx = 0;
  let cy = 0;
  let raf = 0;
  let token = 0;

  const size = () => ({ w: peek.offsetWidth, h: peek.offsetHeight });

  /** Where the preview should sit for a mouse at (x, y): right of it, or left near the right edge. */
  function aim(x: number, y: number) {
    const { w, h } = size();
    const gap = 28;
    let left = x + gap;
    if (left + w > window.innerWidth - 16) left = x - gap - w;
    const top = Math.min(Math.max(y - h * 0.5, 72), window.innerHeight - h - 96);
    tx = left;
    ty = top;
  }

  function frameLoop() {
    raf = 0;
    cx += (tx - cx) * 0.2;
    cy += (ty - cy) * 0.2;
    peek.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) raf = requestAnimationFrame(frameLoop);
  }

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frameLoop);
  };

  function jump() {
    cx = tx;
    cy = ty;
    peek.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
  }

  function show(row: HTMLElement) {
    if (row === current) return;
    current = row;
    const src = row.dataset.peek;
    if (!src) return hide();
    const mine = ++token;
    const next = layers[1 - front];
    const prev = layers[front];
    // the frame appears only once its first picture is in (never an empty frame)
    const swap = () => {
      if (mine !== token) return;
      next.classList.add('is-on');
      prev.classList.remove('is-on');
      front = 1 - front;
      if (!shown) {
        shown = true;
        jump();
        peek.classList.add('is-shown');
      }
    };
    if (next.getAttribute('src') !== src) {
      next.classList.remove('is-on');
      if (row.dataset.peekSrcset) next.srcset = row.dataset.peekSrcset;
      next.style.objectPosition = row.dataset.peekPos ?? '';
      next.src = src;
    }
    if (next.complete && next.naturalWidth) swap();
    else
      next.decode().then(swap, () => {
        if (mine === token) hide();
      });
  }

  /** Fetch the pictures of the rows next to the hovered one, so moving on is instant. */
  const fetched = new Set<string>();
  function prefetch(el: Element | null) {
    const row = el as HTMLElement | null;
    const src = row?.dataset?.peek;
    if (!row || !src || row.hidden || fetched.has(src)) return;
    fetched.add(src);
    const img = new Image();
    img.decoding = 'async';
    img.sizes = layers[0].sizes;
    if (row.dataset.peekSrcset) img.srcset = row.dataset.peekSrcset;
    img.src = src;
  }

  function hide() {
    current = null;
    token++;
    if (!shown) return;
    shown = false;
    peek.classList.remove('is-shown');
  }

  /** The row under the mouse, if it has a picture. */
  const rowAt = (x: number, y: number) =>
    (document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-arc-row]') ?? null) as HTMLElement | null;

  function follow(x: number, y: number) {
    const row = rowAt(x, y);
    if (row && list.contains(row) && row.dataset.peek && !row.hidden) {
      anchored = false;
      aim(x, y);
      if (row !== current) {
        fetched.add(row.dataset.peek ?? '');
        prefetch(row.previousElementSibling);
        prefetch(row.nextElementSibling);
      }
      show(row);
      kick();
    } else if (!anchored) hide();
  }

  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX;
      my = e.clientY;
      follow(mx, my);
    },
    { passive: true },
  );

  // the rows move under a still mouse while the page scrolls
  let scrollQueued = false;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollQueued || anchored || mx < -1e3) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        follow(mx, my);
      });
    },
    { passive: true },
  );

  document.documentElement.addEventListener('pointerleave', () => {
    mx = my = -1e4;
    if (!anchored) hide();
  });
  window.addEventListener('blur', hide);
  list.addEventListener('ui:filter', hide);

  // keyboard: beside the focused row, in the year column (only where that column has room)
  list.addEventListener('focusin', (e) => {
    const link = e.target as HTMLElement;
    if (!link.matches?.(':focus-visible')) return;
    const row = link.closest<HTMLElement>('[data-arc-row]');
    const sheet = row?.parentElement;
    if (!row?.dataset.peek || !sheet) return hide();
    const r = row.getBoundingClientRect();
    const s = sheet.getBoundingClientRect();
    const { w, h } = size();
    const left = s.left - w - 24;
    if (left < 12) return hide();
    anchored = true;
    tx = left;
    ty = Math.min(Math.max(r.top + r.height / 2 - h / 2, 72), window.innerHeight - h - 96);
    show(row);
    kick();
  });
  list.addEventListener('focusout', (e) => {
    if (list.contains(e.relatedTarget as Node | null)) return;
    anchored = false;
    hide();
  });
}
