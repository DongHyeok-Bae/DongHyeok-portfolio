// Plays process motion graphics only while they are on screen.
// Owned by the main (orchestrating) session. See src/styles/motion.css for the contract.

const figures = Array.from(document.querySelectorAll<HTMLElement>('[data-motion]'));

if (figures.length > 0 && 'IntersectionObserver' in window) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const onScreen = new WeakSet<Element>();

  const sync = (figure: HTMLElement) => {
    const playing =
      onScreen.has(figure) &&
      !document.hidden &&
      !reduced.matches &&
      figure.dataset.motionPaused === undefined;
    const was = figure.hasAttribute('data-playing');
    figure.toggleAttribute('data-playing', playing);
    // Script-driven figures (GSAP timelines) listen for these instead of reading CSS state.
    if (was !== playing) {
      figure.dispatchEvent(new CustomEvent(playing ? 'motion:play' : 'motion:pause'));
    }

    const toggle = figure.querySelector<HTMLElement>('[data-motion-toggle]');
    if (toggle) {
      const paused = figure.dataset.motionPaused !== undefined;
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.setAttribute('aria-label', paused ? '움직임 다시 재생' : '움직임 멈춤');
    }
  };

  const syncAll = () => figures.forEach(sync);

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const figure = entry.target as HTMLElement;
        if (entry.isIntersecting) {
          onScreen.add(figure);
          if (!reduced.matches) figure.setAttribute('data-armed', '');
        } else {
          onScreen.delete(figure);
        }
        sync(figure);
      }
    },
    { threshold: 0.3 },
  );

  for (const figure of figures) {
    observer.observe(figure);
    figure.addEventListener('click', (event) => {
      const target = event.target as Element | null;
      if (!target?.closest('[data-motion-toggle]')) return;
      if (figure.dataset.motionPaused === undefined) figure.dataset.motionPaused = '';
      else delete figure.dataset.motionPaused;
      sync(figure);
    });
  }

  document.addEventListener('visibilitychange', syncAll);
  reduced.addEventListener('change', () => {
    if (reduced.matches) figures.forEach((figure) => figure.removeAttribute('data-armed'));
    syncAll();
  });
}

export {};
