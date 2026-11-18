// UI motion entry point. Loaded once by Base.astro. Owned by the concept-system session.
//
// Everything is driven by data- attributes, so sections never import this file:
//   data-reveal="lines | rise | stagger | sand | level"   entrances            → reveal.ts
//   data-count                                            number counting      → count.ts
//   data-magnet                                           pointer pull         → magnet.ts
//   data-marquee                                          flowing photo strip  → marquee.ts
//   data-tilt, data-parallax                              depth on hover/scroll→ parallax.ts
//   data-filter-chips + data-filter + data-tags           chip filtering       → filter.ts
//   [data-stair-progress] + [data-chapter]                stair indicator      → progress.ts
// Usage and options: src/components/ui/README.md
//
// Events (dispatch on any element, they bubble):
//   ui:init    wire up content that was added after load, inside that element
//   ui:replay  play the entrances inside that element again
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initReveals, replayReveals } from './reveal';
import { initCount, replayCount } from './count';
import { initMagnet } from './magnet';
import { initMarquee } from './marquee';
import { initParallax } from './parallax';
import { initFilter } from './filter';
import { initProgress } from './progress';

const root = document.documentElement;
/**
 * True when the visitor asked for less motion: nothing is hidden and nothing moves.
 * Also true when this script arrived after Base.astro's 6s safety timer had already shown
 * everything (.ui-static): entrances would hide content that is already being read.
 */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('ui-static');

function init(scope: ParentNode) {
  initFilter(scope, still);
  initMarquee(scope, still);
  if (still) return;
  initReveals(scope);
  initCount(scope);
  initMagnet(scope);
  initParallax(scope);
}

try {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ overwrite: 'auto' });
  // The 3D world and the browser own scrolling. Nothing here changes scroll speed or direction.
  ScrollTrigger.config({ ignoreMobileResize: true });

  init(document);
  initProgress();

  document.addEventListener('ui:init', (event) => {
    init(event.target as HTMLElement);
    ScrollTrigger.refresh();
  });
  document.addEventListener('ui:replay', (event) => {
    if (still) return;
    replayReveals(event.target as HTMLElement);
    replayCount(event.target as HTMLElement);
  });

  // Photos and fonts change heights after load: measure again once they have settled.
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  root.classList.add('ui-ready');
} catch (error) {
  // If anything fails, show everything: entrance states are switched off by this class.
  root.classList.add('ui-static');
  console.error('[ui] motion disabled:', error);
}
