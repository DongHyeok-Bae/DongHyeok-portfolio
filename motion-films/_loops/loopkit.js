/*
 * Loop helpers on top of the film kit (window.KIT). Copied into each loop as assets/loopkit.js
 * (source: motion-films/_loops/loopkit.js). Everything is a pure function of timeline time and
 * periodic over the loop, so the last frame flows into the first (the loop seam).
 */
(function () {
  'use strict';
  const one = (t) => (typeof t === 'string' ? document.querySelector(t) : t);

  /**
   * Periodic dreamsand grains: each grain rises by `rise` px over one loop with its own phase and fades
   * in and out (sin), so the state at t = duration equals the state at t = 0.
   * opts: { duration (required), count=28, seed=5, rise=[40,110], size=[1.4,3.2], alpha=[0.2,0.65] }
   */
  function dust(tl, target, opts) {
    const box = one(target);
    const { duration, count = 28, seed = 5, rise = [40, 110], size = [1.4, 3.2], alpha = [0.2, 0.65] } = opts;
    const r = KIT.rng(seed);
    const lerp = (a, b, k) => a + (b - a) * k;
    const grains = [];
    for (let i = 0; i < count; i++) {
      const g = document.createElement('i');
      const px = lerp(size[0], size[1], r());
      g.style.left = (r() * 100).toFixed(2) + '%';
      g.style.top = (r() * 100).toFixed(2) + '%';
      g.style.width = g.style.height = px.toFixed(2) + 'px';
      box.appendChild(g);
      grains.push({ g, phase: r(), rise: lerp(rise[0], rise[1], r()), drift: (r() - 0.5) * 30, a: lerp(alpha[0], alpha[1], r()), cycles: 1 + Math.floor(r() * 2) });
    }
    const state = { p: 0 };
    const paint = () => {
      for (const s of grains) {
        const ph = (state.p * s.cycles + s.phase) % 1;
        s.g.style.transform = `translate(${(s.drift * ph).toFixed(2)}px, ${(-s.rise * ph).toFixed(2)}px)`;
        s.g.style.opacity = (s.a * Math.sin(Math.PI * ph)).toFixed(3);
      }
    };
    paint();
    tl.fromTo(state, { p: 0 }, { p: 1, duration, ease: 'none', immediateRender: false, onUpdate: paint }, 0);
    return duration;
  }

  window.LOOP = { dust };
})();
