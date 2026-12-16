// Header behaviour (src/components/shell/Header.astro), UI v2.
//   - KO | EN: remembers the choice (localStorage 'lang'; Base.astro sends later visits there)
//   - slides away while reading down, comes back on the way up, at the top, or when it holds focus
// Navigation lives in the dock (./dock.ts). Nothing here changes scrolling.

const header = document.querySelector<HTMLElement>('[data-header]');

if (header && !header.dataset.wired) {
  header.dataset.wired = '';

  // ── language: remember the choice before the link navigates ──
  header.querySelectorAll<HTMLAnchorElement>('[data-lang-switch]').forEach((link) => {
    link.addEventListener('click', () => {
      try {
        localStorage.setItem('lang', link.dataset.langSwitch === 'en' ? 'en' : 'ko');
      } catch {
        /* storage blocked: the link still goes there, the choice is just not kept */
      }
    });
  });

  // ── hide while reading down ──
  let lastY = window.scrollY;
  let hidden = false;
  let queued = false;
  const setHidden = (value: boolean) => {
    if (value === hidden) return;
    hidden = value;
    header.toggleAttribute('data-away', value);
  };
  const measure = () => {
    queued = false;
    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;
    header.toggleAttribute('data-scrolled', y > 8);
    if (header.contains(document.activeElement)) return setHidden(false);
    if (y < 120) setHidden(false);
    else if (dy > 6) setHidden(true);
    else if (dy < -6) setHidden(false);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(measure);
    },
    { passive: true },
  );
  header.addEventListener('focusin', () => setHidden(false));
  measure();

  // ── home: the name steps aside while the hero's h1 (the same name, large) is on screen ──
  const heroName = header.hasAttribute('data-home') ? document.querySelector('[data-chapter="top"] h1') : null;
  if (heroName && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      ([e]) => header.toggleAttribute('data-hero-name', e.isIntersecting),
      { rootMargin: '-64px 0px 0px 0px' },
    ).observe(heroName);
  }
}

export {};
