// data-hgallery: a gallery that is pinned while the page scrolls, its row moving sideways.
//
//   <div data-hgallery aria-label="…">            the pinned frame (one screen tall while pinned)
//     <ul data-hgallery-track>                    the row; its children are the panels
//       <li>…</li> …
//     </ul>
//   </div>
//   data-hgallery-speed="1"   scroll distance per pixel of sideways travel (default 1; 1.4 = slower)
//
// Wide screens with motion allowed: the frame pins, vertical scroll drives the row sideways
// (scrubbed, so it follows Lenis' easing). The frame gets [data-hgallery-on] and a --hg-progress
// value (0..1, on the frame only); panels inside get [data-hg-active] while their middle is in the
// middle third of the screen. Under 48rem, with reduced motion and without scripts it stays a plain
// vertical stack (see src/components/chrome/effects.css), and so does a short screen (under 36rem
// tall: a landscape phone, where a pinned row is too low for the tiles' words). The scroll
// direction is never changed: down is still down.
//
// Keyboard and find-in-page: the pinned frame clips (overflow: clip), so focus can never scroll it
// sideways on its own; a panel that takes focus scrolls the page to the point where the row has
// brought that panel to the middle of the screen.
//
// Event: the frame receives `hgallery:ready` with detail { tween } (a GSAP tween). Use it as
// ScrollTrigger `containerAnimation` for anything that should react to the sideways position.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const wired = new WeakSet<Element>();
const tweens = new WeakMap<Element, gsap.core.Tween>();

/**
 * The sideways tween of the running gallery that holds `el`, if any. Entrance effects inside a
 * gallery pass it to ScrollTrigger as containerAnimation, so they play when the panel slides into
 * view, not when the gallery arrives (decode.ts, gather.ts and sand.ts do this).
 */
export function containerFor(el: Element): gsap.core.Tween | undefined {
  const frame = el.closest('[data-hgallery][data-hgallery-on]');
  return frame ? tweens.get(frame) : undefined;
}

export function initHGallery(scope: ParentNode, still: boolean) {
  const frames = Array.from(scope.querySelectorAll<HTMLElement>('[data-hgallery]')).filter((el) => !wired.has(el));
  if (!frames.length || still) return;
  frames.forEach((el) => wired.add(el));

  const mm = gsap.matchMedia();
  mm.add('(min-width: 48rem) and (min-height: 36rem) and (prefers-reduced-motion: no-preference)', () => {
    for (const frame of frames) {
      const track = frame.querySelector<HTMLElement>('[data-hgallery-track]');
      if (!track) continue;
      frame.setAttribute('data-hgallery-on', '');
      const speed = Number(frame.dataset.hgallerySpeed) || 1;
      const distance = () => Math.max(0, track.scrollWidth - frame.clientWidth);
      const panels = Array.from(track.children) as HTMLElement[];

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: frame,
          start: 'top top',
          end: () => `+=${distance() * speed}`,
          pin: true,
          scrub: 0.6,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => frame.style.setProperty('--hg-progress', self.progress.toFixed(4)),
        },
      });

      tweens.set(frame, tween);

      // focus inside the row: bring that panel to the middle (the page scrolls; the row follows)
      const onFocus = (event: FocusEvent) => {
        const panel = panels.find((p) => p.contains(event.target as Node));
        const st = tween.scrollTrigger;
        if (!panel || !st) return;
        // a browser that scrolled the clipped frame anyway: put it back
        if (frame.scrollLeft) frame.scrollLeft = 0;
        const d = distance();
        if (d <= 0) return;
        const want = panel.offsetLeft - (frame.clientWidth - panel.offsetWidth) / 2;
        const p = Math.min(1, Math.max(0, want / d));
        const y = st.start + p * (st.end - st.start);
        // already in view: leave the page where it is
        const r = panel.getBoundingClientRect();
        if (r.left >= 0 && r.right <= window.innerWidth && Math.abs(window.scrollY - y) < window.innerHeight * 2) {
          if (r.left >= 16 && r.right <= window.innerWidth - 16) return;
        }
        if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
      };
      const onScroll = () => {
        if (frame.scrollLeft) frame.scrollLeft = 0;
      };
      frame.addEventListener('focusin', onFocus);
      frame.addEventListener('scroll', onScroll, { passive: true });

      // the panel in the middle of the screen
      for (const panel of panels) {
        ScrollTrigger.create({
          trigger: panel,
          containerAnimation: tween,
          start: 'left 66%',
          end: 'right 33%',
          onToggle: (self) => panel.toggleAttribute('data-hg-active', self.isActive),
        });
        // pictures drift a little against the movement: depth
        const picture = panel.querySelector<HTMLElement>('img, video');
        if (picture && !panel.hasAttribute('data-hgallery-still')) {
          gsap.fromTo(
            picture,
            { xPercent: -6, scale: 1.12 },
            {
              xPercent: 6,
              ease: 'none',
              scrollTrigger: { trigger: panel, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
            },
          );
        }
      }
      frame.dispatchEvent(new CustomEvent('hgallery:ready', { detail: { tween } }));
    }
    return () =>
      frames.forEach((frame) => {
        frame.removeAttribute('data-hgallery-on');
        tweens.delete(frame);
        frame.scrollLeft = 0;
      });
  });
}
