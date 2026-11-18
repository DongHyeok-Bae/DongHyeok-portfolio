// Header behaviour (src/components/shell/Header.astro).
//   - mirrors the current step of the stair indicator onto the tabs and the small-screen label
//   - fills the level line under the tabs with how far the page has been scrolled
//   - on the home page, brings the small name in once the hero's large name has left
//   - closes the small-screen menu on a link, Escape, or a press outside
// Nothing here changes scrolling.

const header = document.querySelector<HTMLElement>('[data-header]');

if (header) {
  const home = header.hasAttribute('data-home');
  const tabs = Array.from(header.querySelectorAll<HTMLAnchorElement>('[data-tab]'));
  const here = header.querySelector<HTMLElement>('[data-header-here]');
  const menu = header.querySelector<HTMLDetailsElement>('[data-header-menu]');
  const stairs = header.querySelector<HTMLElement>('[data-stair-progress]');

  // ── current chapter: follow the stair indicator (set by src/scripts/ui/progress.ts) ──
  const mark = (level: number) => {
    for (const tab of tabs) {
      if (Number(tab.dataset.tab) === level) {
        tab.setAttribute('aria-current', 'true');
        if (here && tab.closest('.hd__list')) here.textContent = tab.lastElementChild?.textContent ?? '';
      } else tab.removeAttribute('aria-current');
    }
  };
  if (home && stairs) {
    new MutationObserver(() => mark(Number(stairs.dataset.level ?? 0))).observe(stairs, {
      attributes: true,
      attributeFilter: ['data-level'],
    });
  }

  // ── scroll: line fill + the name hand-off ──
  const heroName = home ? document.querySelector<HTMLElement>('[data-hero-name]') : null;
  let queued = false;
  const measure = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    header.style.setProperty('--p', p.toFixed(4));
    if (home) {
      const gone = heroName ? heroName.getBoundingClientRect().bottom < 72 : window.scrollY > window.innerHeight * 0.5;
      header.toggleAttribute('data-top', !gone);
    }
  };
  const onScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(measure);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  measure();

  // ── small-screen menu ──
  if (menu) {
    const close = () => menu.removeAttribute('open');
    menu.addEventListener('click', (event) => {
      if ((event.target as Element).closest('a')) close();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        close();
        menu.querySelector('summary')?.focus();
      }
    });
    document.addEventListener('pointerdown', (event) => {
      if (menu.open && !menu.contains(event.target as Node)) close();
    });
  }
}

export {};
