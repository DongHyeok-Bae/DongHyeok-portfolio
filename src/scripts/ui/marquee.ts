// data-marquee: a strip whose track (first child) flows sideways without end.
// It speeds up while the page scrolls and follows the scroll direction, then eases back.
// Stops off screen, in a hidden tab, under the pointer, and while something inside has focus.
// Options: data-speed="36" (px per second), data-direction="right".
// With reduced motion or no script it is a normal row you can scroll sideways.
//
// The flow itself is a Web Animation of transform only, so the compositor moves it and the main
// thread does nothing per frame (a script-driven transform cost every frame a full layerize pass,
// which low-end machines felt even while the page sat still). Script only adjusts the playback
// rate while the page scrolls or the pointer holds the strip, then goes quiet again.

const wired = new WeakSet<Element>();
/** Start this many loops in, so the strip can run backwards (scrolling up) without reaching time 0. */
const HEADROOM = 2000;

export function initMarquee(scope: ParentNode, still: boolean) {
  scope.querySelectorAll<HTMLElement>('[data-marquee]').forEach((el) => {
    const track = el.firstElementChild as HTMLElement | null;
    if (!track || wired.has(el) || still) return;
    wired.add(el);

    const originals = Array.from(track.children) as HTMLElement[];
    if (!originals.length) return;
    const addSet = () =>
      originals.map((item) => {
        const copy = item.cloneNode(true) as HTMLElement;
        copy.setAttribute('aria-hidden', 'true');
        copy.setAttribute('inert', '');
        copy.removeAttribute('data-reveal');
        copy.querySelectorAll('[data-reveal]').forEach((n) => n.removeAttribute('data-reveal'));
        track.appendChild(copy);
        return copy;
      });
    const firstCopy = addSet()[0];
    let loop = firstCopy.offsetLeft - originals[0].offsetLeft;
    // Short strips need more copies to fill a wide screen.
    for (let n = 0; loop > 0 && track.scrollWidth < el.clientWidth + loop && n < 4; n++) addSet();
    el.setAttribute('data-marquee-on', '');

    const speed = Number(el.dataset.speed) || 36;
    const dir = el.dataset.direction === 'right' ? 1 : -1;
    const base = speed * dir; // px per second, signed

    let anim: Animation | null = null;
    let boost = 0; // px per frame (at 60 fps) added by scrolling
    let ease = 1; // 1 = flowing, 0 = held
    let held = false;
    let visible = false;
    let lastY = window.scrollY;
    let raf = 0;

    const duration = () => (loop / speed) * 1000;
    const rate = () => ease * (1 + (boost * 60) / base);

    function build() {
      const old = anim;
      const d = duration();
      const phase = old ? Number(old.currentTime ?? 0) % d : 0;
      old?.cancel();
      anim = null;
      if (loop <= 0) return;
      const [from, to] = dir < 0 ? [0, -loop] : [-loop, 0];
      anim = track!.animate([{ transform: `translate3d(${from}px,0,0)` }, { transform: `translate3d(${to}px,0,0)` }], {
        duration: d,
        iterations: Infinity,
      });
      anim.currentTime = HEADROOM * d + (Number.isFinite(phase) ? phase : 0);
      anim.playbackRate = rate();
      sync();
    }

    /** Running only while visible and not held still. */
    function sync() {
      if (!anim) return;
      const shouldRun = visible && ease > 0.002;
      if (shouldRun && anim.playState !== 'running') anim.play();
      else if (!shouldRun && anim.playState === 'running') anim.pause();
    }

    let last = 0;
    function step(now: number) {
      raf = 0;
      const dt = last ? Math.min(now - last, 64) / 1000 : 1 / 60;
      last = now;
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      const f = dt * 60; // the original per-frame easing, made frame-rate independent
      boost += (dy * -0.55 - boost) * (1 - Math.pow(1 - 0.12, f));
      ease += ((held ? 0 : 1) - ease) * (1 - Math.pow(1 - 0.08, f));
      const settled = Math.abs(boost) < 0.01 && Math.abs(ease - (held ? 0 : 1)) < 0.002 && dy === 0;
      if (settled) {
        boost = 0;
        ease = held ? 0 : 1;
      }
      if (anim) {
        anim.playbackRate = rate();
        sync();
        // keep away from time 0 after long runs backwards
        const d = duration();
        const t = Number(anim.currentTime ?? 0);
        if (settled && (t < d * 10 || t > d * HEADROOM * 4)) anim.currentTime = HEADROOM * d + (t % d);
      }
      if (!settled) raf = requestAnimationFrame(step);
      else last = 0;
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };

    build();
    new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        lastY = window.scrollY;
        sync();
      },
      { rootMargin: '80px' },
    ).observe(el);
    window.addEventListener(
      'scroll',
      () => {
        if (visible) wake();
        else lastY = window.scrollY;
      },
      { passive: true },
    );
    const hold = (value: boolean) => {
      held = value;
      if (!value) sync(); // start moving again before easing up
      wake();
    };
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && hold(true));
    el.addEventListener('pointerleave', () => hold(false));
    el.addEventListener('focusin', () => hold(true));
    el.addEventListener('focusout', () => hold(false));
    window.addEventListener('resize', () => {
      const next = firstCopy.offsetLeft - originals[0].offsetLeft;
      if (next !== loop) {
        loop = next;
        build();
      }
    });
  });
}
