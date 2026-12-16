// 사진 확대 보기 (src/components/shell/Lightbox.astro). Moved from src/scripts/personal/lightbox.ts.
//
// Opens any a[data-zoom] (made by <Photo zoom>) in a modal <dialog>:
//   data-zoom           large image URL        data-zoom-width / -height   its size
//   data-zoom-caption   one line under it
// Gallery = the zoomable photos inside the nearest [data-zoom-group], else the nearest <section>, else the page.
// The photo grows out of its thumbnail and returns to it (transform only). The page never scrolls behind it
// (the dialog carries data-lenis-prevent, so smooth scrolling leaves the wheel to it).

const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');

if (dialog && typeof dialog.showModal === 'function' && !dialog.dataset.wired) {
  dialog.dataset.wired = '';
  const stage = dialog.querySelector<HTMLElement>('[data-lb-stage]')!;
  const img = dialog.querySelector<HTMLImageElement>('[data-lb-img]')!;
  const count = dialog.querySelector<HTMLElement>('[data-lb-count]')!;
  const caption = dialog.querySelector<HTMLElement>('[data-lb-caption]')!;
  const prev = dialog.querySelector<HTMLButtonElement>('[data-lb-prev]')!;
  const next = dialog.querySelector<HTMLButtonElement>('[data-lb-next]')!;
  const closeBtn = dialog.querySelector<HTMLButtonElement>('[data-lb-close]')!;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  /** What the image holds while the viewer is closed (an <img> must always have a src). */
  const blank = img.src;

  let items: HTMLAnchorElement[] = [];
  let index = 0;
  let token = 0;
  let closing = false;

  const visible = (el: HTMLElement) => !el.closest('[hidden], [inert]') && el.getClientRects().length > 0;
  const pad = (n: number) => String(n).padStart(2, '0');

  function galleryOf(link: HTMLAnchorElement) {
    const scope = link.closest('[data-zoom-group]') ?? link.closest('section') ?? document.body;
    const found = Array.from(scope.querySelectorAll<HTMLAnchorElement>('a[data-zoom]')).filter(visible);
    // the same picture can appear twice in one scope (a cover repeated in its gallery): keep the first
    const seen = new Set<string>([link.dataset.zoom!]);
    return found.filter((a) => a === link || (!seen.has(a.dataset.zoom!) && !!seen.add(a.dataset.zoom!)));
  }

  /** Where the large image will sit inside the stage, before it has loaded. */
  function fit(w: number, h: number) {
    const box = stage.getBoundingClientRect();
    const scale = Math.min(box.width / w, box.height / h, 1);
    const width = w * scale;
    const height = h * scale;
    return { left: box.left + (box.width - width) / 2, top: box.top + (box.height - height) / 2, width, height };
  }

  function show(i: number, direction = 0) {
    index = (i + items.length) % items.length;
    const link = items[index];
    const thumb = link.querySelector('img');
    const w = Number(link.dataset.zoomWidth) || thumb?.naturalWidth || 1600;
    const h = Number(link.dataset.zoomHeight) || thumb?.naturalHeight || 1000;
    const mine = ++token;

    // Show what is already on the page at once, then swap in the large file when it has arrived.
    img.width = w;
    img.height = h;
    img.alt = thumb?.alt ?? '';
    img.src = thumb?.currentSrc || link.dataset.zoom!;
    const large = new Image();
    large.decoding = 'async';
    large.src = link.dataset.zoom!;
    const swap = () => mine === token && (img.src = large.src);
    if (large.decode) large.decode().then(swap, swap);
    else large.onload = swap;

    caption.textContent = link.dataset.zoomCaption ?? img.alt;
    count.textContent = items.length > 1 ? `${pad(index + 1)} / ${pad(items.length)}` : '';
    prev.hidden = next.hidden = items.length < 2;

    if (direction && !still.matches) {
      img.animate(
        [
          { opacity: 0, transform: `translateX(${direction * 36}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 320, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      );
    }
    // neighbours, so the next press is instant
    if (items.length > 1) for (const n of [index + 1, index - 1]) new Image().src = items[(n + items.length) % items.length].dataset.zoom!;
  }

  /** Grow from / shrink to the thumbnail. */
  function flip(link: HTMLAnchorElement, opening: boolean) {
    if (still.matches) return null;
    const from = link.getBoundingClientRect();
    if (!from.width || from.bottom < 0 || from.top > innerHeight) return null;
    const to = fit(img.width, img.height);
    const sx = from.width / to.width;
    const sy = from.height / to.height;
    const s = Math.max(sx, sy); // the thumbnail may be cropped: match its larger side
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const small = { transform: `translate(${dx}px, ${dy}px) scale(${s})`, opacity: 0.4 };
    const full = { transform: 'none', opacity: 1 };
    return img.animate(opening ? [small, full] : [full, small], {
      duration: opening ? 460 : 280,
      easing: opening ? 'cubic-bezier(0.16, 1, 0.3, 1)' : 'cubic-bezier(0.5, 0, 0.75, 0)',
      fill: opening ? 'none' : 'forwards',
    });
  }

  function open(link: HTMLAnchorElement) {
    items = galleryOf(link);
    if (!items.includes(link)) items = [link];
    closing = false;
    show(items.indexOf(link));
    dialog!.showModal();
    closeBtn.focus({ preventScroll: true });
    flip(link, true);
  }

  function close() {
    if (closing || !dialog!.open) return;
    closing = true;
    token++;
    const link = items[index];
    const done = () => {
      img.getAnimations().forEach((a) => a.cancel());
      dialog!.close();
      img.src = blank;
      link?.focus({ preventScroll: true });
    };
    const leaving = link && flip(link, false);
    if (!leaving) return done();
    // a page that is not being painted never finishes an animation: close anyway after its length
    let closed = false;
    const once = () => {
      if (closed) return;
      closed = true;
      done();
    };
    leaving.finished.then(once, once);
    setTimeout(once, 400);
  }

  // ── opening: any zoomable photo, now or added later ──
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[data-zoom]');
    if (!link || dialog.contains(link)) return;
    event.preventDefault();
    open(link);
  });

  // ── inside ──
  prev.addEventListener('click', () => show(index - 1, -1));
  next.addEventListener('click', () => show(index + 1, 1));
  closeBtn.addEventListener('click', close);
  stage.addEventListener('click', (event) => event.target === stage && close());
  dialog.addEventListener('click', (event) => event.target === dialog && close());
  // Esc: run our own close so the photo returns to its thumbnail
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('keydown', (event) => {
    const many = items.length > 1;
    if (event.key === 'ArrowLeft' && many) show(index - 1, -1);
    else if (event.key === 'ArrowRight' && many) show(index + 1, 1);
    else if (event.key === 'Home' && many) show(0, -1);
    else if (event.key === 'End' && many) show(items.length - 1, 1);
    else if (![' ', 'PageDown', 'PageUp', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    // keys that would scroll the page behind do nothing while a photo is open
    if ((event.target as Element).tagName !== 'BUTTON' || event.key !== ' ') event.preventDefault();
  });
  dialog.addEventListener('wheel', (event) => event.preventDefault(), { passive: false });

  // ── touch: sideways to move, down to close. The photo follows the finger. ──
  let start: { x: number; y: number; id: number } | null = null;
  let axis: 'x' | 'y' | null = null;
  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse') return;
    start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    axis = null;
  });
  stage.addEventListener('pointermove', (event) => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!axis && Math.hypot(dx, dy) > 10) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (axis === 'x') img.style.transform = `translateX(${dx}px)`;
    else if (axis === 'y' && dy > 0) {
      img.style.transform = `translateY(${dy}px) scale(${Math.max(0.8, 1 - dy / 1200)})`;
    }
  });
  const release = (event: PointerEvent) => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    const moved = axis;
    start = null;
    axis = null;
    img.style.transform = '';
    if (moved === 'x' && Math.abs(dx) > 56 && items.length > 1) show(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    else if (moved === 'y' && dy > 90) close();
    else if (moved && !still.matches) {
      img.animate([{ transform: moved === 'x' ? `translateX(${dx}px)` : `translateY(${Math.max(0, dy)}px)` }, { transform: 'none' }], {
        duration: 260,
        easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
      });
    }
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
}

export {};
