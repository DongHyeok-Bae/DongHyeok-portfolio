// The floating dock (src/components/chrome/Dock.astro), UI v2.
//
// Chapters mode (home): the current chapter (./progress.ts) gets aria-current="location", its icon
// turns gold, its ring fills with the progress inside the chapter, and its label unfolds. The other
// items glide to their new places and the pill stretches with a FLIP (transform only, Web Animations).
// On phones, chapters that live in the 'more' sheet light the 'more' button instead.
// Pages mode (work, archive, company pages): the ring of 'next' fills with the share of the page read.
//
// The 'more' sheet is a native popover (Esc and a press outside close it); a link inside closes it.
// Browsers without popover get a small fallback (data-open). Nothing here changes scrolling.
import { initProgress, onChapter, onProgress, sectionIds } from './progress';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const FLIP_MS = 640;
const popoverSupported = typeof HTMLElement !== 'undefined' && 'popover' in HTMLElement.prototype;

function visible(el: Element) {
  return el.getClientRects().length > 0;
}

export function initDock(still: boolean) {
  const dock = document.querySelector<HTMLElement>('[data-dock]');
  if (!dock || dock.dataset.wired !== undefined) return;
  dock.dataset.wired = '';

  const bar = dock.querySelector<HTMLElement>('[data-dock-bar]');
  const bg = dock.querySelector<HTMLElement>('[data-dock-bg]');
  const items = Array.from(dock.querySelectorAll<HTMLElement>('.dock__item'));
  const links = new Map<string, HTMLAnchorElement>();
  dock.querySelectorAll<HTMLAnchorElement>('a[data-dock-link]').forEach((a) => links.set(a.dataset.dockLink!, a));
  const rings = new Map<string, SVGCircleElement>();
  dock.querySelectorAll<HTMLAnchorElement>('a[data-dock-link]').forEach((a) => {
    const c = a.querySelector<SVGCircleElement>('[data-dock-ring]');
    if (c) rings.set(a.dataset.dockLink!, c);
  });
  const more = dock.querySelector<HTMLButtonElement>('[data-dock-more]');
  const moreRing = dock.querySelector<SVGCircleElement>('[data-dock-ring-more]');
  const sheet = dock.querySelector<HTMLElement>('[data-dock-sheet]');
  const sheetLinks = Array.from(dock.querySelectorAll<HTMLAnchorElement>('[data-dock-sheet-link]'));

  initProgress();

  /** Apply a change that alters the dock's layout, and glide from the old layout to the new. */
  const flip = (apply: () => void) => {
    if (still || !bar || !visible(bar)) return apply();
    const before = items.map((li) => (visible(li) ? li.getBoundingClientRect().left : NaN));
    const w0 = bar.getBoundingClientRect().width;
    apply();
    const w1 = bar.getBoundingClientRect().width;
    items.forEach((li, i) => {
      if (!visible(li) || Number.isNaN(before[i])) return;
      const dx = before[i] - li.getBoundingClientRect().left;
      if (Math.abs(dx) < 0.5) return;
      li.animate([{ transform: `translateX(${dx.toFixed(2)}px)` }, { transform: 'translateX(0)' }], {
        duration: FLIP_MS,
        easing: EASE,
      });
    });
    if (bg && w1 > 0 && Math.abs(w0 - w1) > 0.5) {
      bg.animate([{ transform: `scaleX(${(w0 / w1).toFixed(4)})` }, { transform: 'scaleX(1)' }], {
        duration: FLIP_MS,
        easing: EASE,
      });
    }
  };

  const setRing = (circle: SVGCircleElement | null | undefined, value: number) => {
    if (!circle) return;
    const v = (1 - Math.min(1, Math.max(0, value))).toFixed(3);
    if (circle.style.strokeDashoffset !== v) circle.style.strokeDashoffset = v;
  };

  // ── chapters (home) ──
  if (dock.dataset.mode === 'chapters') {
    const chapterIds = Array.from(links.keys()).filter((id) => id !== 'archive');
    let active = '';

    onChapter(({ id }) => {
      if (!chapterIds.includes(id) || id === active) return;
      const first = active === '';
      const previous = active;
      active = id;
      const apply = () => {
        for (const cid of chapterIds) {
          const a = links.get(cid)!;
          if (cid === id) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        }
        for (const a of sheetLinks) {
          if (a.dataset.dockSheetLink === id) a.setAttribute('aria-current', 'location');
          else a.removeAttribute('aria-current');
        }
        // a chapter that lives in the 'more' sheet on phones lights the 'more' button
        const li = links.get(id)?.closest<HTMLElement>('.dock__item');
        const hiddenHere = Boolean(more && li && !li.hasAttribute('data-compact'));
        more?.toggleAttribute('data-more-current', hiddenHere);
        more?.toggleAttribute('data-ring-on', hiddenHere);
      };
      if (first) apply();
      else {
        flip(apply);
        // the label unfolds beside the icon (transform and opacity, no fill left behind)
        const label = links.get(id)?.querySelector<HTMLElement>('.dock__label');
        if (label && !still && visible(label)) {
          label.animate(
            [
              { opacity: 0, transform: 'translateX(-8px)' },
              { opacity: 1, transform: 'translateX(0)' },
            ],
            { duration: 560, delay: 80, easing: EASE, fill: 'backwards' },
          );
        }
      }
      if (previous) setRing(rings.get(previous), 0);
    });

    onProgress(({ chapter }) => {
      const ids = sectionIds();
      const base = Math.floor(chapter);
      const id = ids[base];
      if (!id || id !== active) return;
      const frac = chapter - base;
      setRing(rings.get(id), frac);
      if (more?.hasAttribute('data-ring-on')) setRing(moreRing, frac);
    });
  } else {
    // ── pages: the 'next' ring shows how much of the page has been read ──
    const next = links.get('next');
    const ring = rings.get('next');
    if (next && ring) {
      next.setAttribute('data-ring-on', '');
      onProgress(({ page }) => setRing(ring, page));
    }
  }

  // ── 'more' sheet ──
  if (sheet && more) {
    const close = () => {
      if (popoverSupported) {
        try {
          sheet.hidePopover();
        } catch {
          /* already closed */
        }
      } else sheet.removeAttribute('data-open');
      more.setAttribute('aria-expanded', 'false');
    };
    sheetLinks.forEach((a) => a.addEventListener('click', () => close()));
    if (popoverSupported) {
      sheet.addEventListener('toggle', (event) => {
        more.setAttribute('aria-expanded', (event as ToggleEvent).newState === 'open' ? 'true' : 'false');
      });
    } else {
      more.addEventListener('click', () => {
        const open = !sheet.hasAttribute('data-open');
        sheet.toggleAttribute('data-open', open);
        more.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('keydown', (event) => event.key === 'Escape' && close());
      document.addEventListener('pointerdown', (event) => {
        if (sheet.hasAttribute('data-open') && !sheet.contains(event.target as Node) && !more.contains(event.target as Node)) close();
      });
    }
    more.setAttribute('aria-expanded', 'false');
  }

  dock.setAttribute('data-dock-on', '');
}
