// Page transition: a band of golden sand sweeps across the screen before the next page opens, and
// sweeps off it after the page has painted. Markup and styles: src/components/chrome/PageTransition.astro.
//
// Out (this page): a click on a link to another page of this site → the band covers the screen
// (transform only, ~0.5s) → navigate. sessionStorage 'pt' tells the next page to start covered.
// In (next page): an inline script in PageTransition.astro marks the band covered before the first
// paint; a CSS animation sweeps it away on its own, so a late or failed script never leaves it there.
// The mark is a timestamp: a page reached more than 8s later (a page without the chrome in between,
// a slow network) just appears.
//
// Skipped: reduced motion, modifier or middle clicks, target=_blank, downloads, links to files,
// photo zoom links, mailto/tel/other sites, same-page hash links, and anything already handled
// (defaultPrevented) or marked data-no-transition. Cross-document view transitions
// (@view-transition in effects.css) smooth the hand-over where the browser supports them.

const FILE = /\.(?:avif|webp|jpe?g|png|gif|svg|pdf|mp4|webm|zip|ifc|glb)$/i;
const COVER_MS = 520;

export function initTransition(still: boolean) {
  const overlay = document.querySelector<HTMLElement>('[data-pt]');
  if (!overlay) return;
  const band = overlay.querySelector<HTMLElement>('.pt__band');

  // after the sweep-in animation, get out of the way entirely
  const settle = () => overlay.removeAttribute('data-pt-state');
  if (overlay.dataset.ptState === 'in') {
    band?.addEventListener('animationend', settle, { once: true });
    // a page that is not being painted never finishes the animation
    setTimeout(settle, 1600);
  }

  // back/forward cache: the page comes back exactly as it was left, covered. Uncover it.
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) settle();
  });

  if (still) return;

  let leaving = false;
  // window (bubble) so that every document-level handler (lightbox, copy, anchors) has run first
  window.addEventListener('click', (event) => {
    if (leaving || event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!link || link.closest('[data-no-transition]')) return;
    if ((link.target && link.target !== '_self') || link.hasAttribute('download') || link.hasAttribute('data-zoom')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    if (FILE.test(url.pathname)) return;
    // the same page: a hash link (handled by the anchor glide) or a reload
    if (url.pathname === location.pathname && url.search === location.search) return;

    event.preventDefault();
    leaving = true;
    try {
      sessionStorage.setItem('pt', String(Date.now()));
    } catch {
      /* private mode: the next page just appears */
    }
    overlay.dataset.ptState = 'out';
    let gone = false;
    const go = () => {
      if (gone) return;
      gone = true;
      location.href = url.href;
    };
    band?.addEventListener('animationend', go, { once: true });
    setTimeout(go, COVER_MS + 180);
    // the navigation was cancelled (Esc, stop button) or is very slow: do not leave the page covered
    setTimeout(() => {
      leaving = false;
      if (overlay.dataset.ptState === 'out') settle();
    }, 7000);
  });

  window.addEventListener('pagehide', () => (leaving = false));
}
