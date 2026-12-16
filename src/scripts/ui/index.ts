// UI motion entry point. Loaded once per page by Base.astro. Owned by the design-system stream
// (B2, then U1 for UI v2).
//
// Everything is driven by data- attributes, so sections never import scripts:
//   data-rise, .glass, data-tile, data-mreveal, data-otitle  tiles rise, glass lit by the star,
//                                                      world:pulse, media wipe, outline fill → tiles.ts
//   data-seg                                           segmented control underline          → segmented.ts
//   data-split + data-stage-step                       sticky split stage, media swaps      → split.ts
//   data-sandtext (U2)                                 sand grains gather into a title      → sandtext.ts (U2)
//   (world link, U2)                                   --world-glow / star vars, pulses     → worldlink.ts (U2)
//   data-decode[="hover|both"]                         text decodes from drawing glyphs   → decode.ts
//   data-gather                                        heading lines settle into place     → gather.ts
//   data-sand                                          photo gathers out of golden sand   → sand.ts (+ sand-gl.ts, lazy)
//   data-hgallery + data-hgallery-track                pinned sideways gallery            → hgallery.ts
//   data-reveal="lines | rise | stagger | sand | level" older entrances                  → reveal.ts
//   data-count                                         number counting                    → count.ts
//   data-magnet                                        pointer pull                       → magnet.ts
//   data-marquee                                       flowing photo strip                → marquee.ts
//   data-parallax                                      drift against the scroll           → parallax.ts
//   data-tilt                                          lean toward the pointer            → tilt.ts (B1) or parallax.ts
//   data-film (B1)                                     films that play while seen         → film.ts (B1)
//   data-filter-chips + data-filter + data-tags        chip filtering                     → filter.ts
//   data-copy                                          copy to clipboard                  → copy.ts
//   [data-chapter][id]                                 current chapter, page progress     → progress.ts
// Smooth wheel scrolling (Lenis) and same-page anchor glides: lenis.ts. The fixed chrome (chapter
// index, bottom bar, page transition, sand cursor) is wired by chrome.ts from Chrome.astro, the
// header by header.ts from Header.astro, the photo viewer by lightbox.ts from Lightbox.astro.
//
// Events (dispatch on any element, they bubble):
//   ui:init    wire up content that was added after load, inside that element
//   ui:replay  play the entrances inside that element again
//
// Pages are full documents (cross-document view transitions, no client router), so every page
// starts this script afresh; nothing needs re-initialising after a navigation.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { root, still } from './env';
import { initLenis, initAnchors } from './lenis';
import { initProgress } from './progress';
import { initReveals, replayReveals } from './reveal';
import { initCount, replayCount } from './count';
import { initMagnet } from './magnet';
import { initMarquee } from './marquee';
import { initParallax } from './parallax';
import { initFilter } from './filter';
import { initDecode } from './decode';
import { initGather } from './gather';
import { initSand } from './sand';
import { initHGallery } from './hgallery';
import { initCopy } from './copy';
import { initTiles } from './tiles';
import { initSegmented } from './segmented';
import { initSplit } from './split';

type ScopeInit = (scope: ParentNode, still: boolean) => void;
interface Optional {
  initFilms?: ScopeInit;
  initTilt?: ScopeInit;
}
// Films and device-frame tilt are written by stream B1 in parallel. A glob import (instead of a
// plain import) keeps this file working before those modules exist and picks them up once they do.
const optional = import.meta.glob<Optional>(['./film.ts', './tilt.ts'], { eager: true });
const initFilms = Object.values(optional).find((m) => typeof m.initFilms === 'function')?.initFilms;
const initTilt = Object.values(optional).find((m) => typeof m.initTilt === 'function')?.initTilt;

// UI v2 contract with U2 (written in parallel): sandtext.ts exports initSandText(), worldlink.ts
// exports initWorldLink(). Picked up through a glob so this file builds before they exist; each call
// is guarded so a failure there never stops the rest of the UI.
interface WorldModules {
  initSandText?: (scope?: ParentNode, still?: boolean) => void;
  initWorldLink?: (still?: boolean) => void;
}
const worldModules = import.meta.glob<WorldModules>(['./sandtext.ts', './worldlink.ts'], { eager: true });
const initSandText = Object.values(worldModules).find((m) => typeof m.initSandText === 'function')?.initSandText;
const initWorldLink = Object.values(worldModules).find((m) => typeof m.initWorldLink === 'function')?.initWorldLink;

function safely(name: string, fn: () => void) {
  try {
    fn();
  } catch (error) {
    // an effect that failed may have left its content hidden: show everything instead
    root.classList.add('ui-static');
    console.error(`[ui] ${name}:`, error);
  }
}

function init(scope: ParentNode) {
  // pinned galleries first: every trigger below them is measured with their scroll length, and
  // entrances inside them follow the sideways movement (hgallery.ts → containerFor)
  safely('hgallery', () => initHGallery(scope, still));
  // these also run with reduced motion: they only arrange things or show still states
  safely('filter', () => initFilter(scope, still));
  safely('marquee', () => initMarquee(scope, still));
  safely('decode', () => initDecode(scope, still));
  safely('gather', () => initGather(scope, still));
  safely('sand', () => initSand(scope, still));
  safely('tiles', () => initTiles(scope, still));
  safely('segmented', () => initSegmented(scope));
  safely('split', () => initSplit(scope, still));
  if (initSandText) {
    try {
      initSandText(scope, still);
    } catch (error) {
      console.error('[ui] sandtext:', error);
    }
  }
  if (initFilms) safely('films', () => initFilms(scope, still));
  if (still) return;
  safely('reveal', () => initReveals(scope));
  safely('count', () => initCount(scope));
  safely('magnet', () => initMagnet(scope));
  safely('parallax', () => initParallax(scope, !initTilt));
  if (initTilt) safely('tilt', () => initTilt(scope, still));
}

try {
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ overwrite: 'auto' });
  // The browser owns scrolling (Lenis only eases the wheel). Nothing here changes scroll direction.
  ScrollTrigger.config({ ignoreMobileResize: true });

  initLenis(still);
  initAnchors();
  initCopy();
  init(document);
  if (initWorldLink) {
    try {
      initWorldLink(still);
    } catch (error) {
      console.error('[ui] worldlink:', error);
    }
  }
  initProgress();
  // triggers made out of page order (chrome, header, late entrances): measure in page order
  ScrollTrigger.sort();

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
  window.addEventListener(
    'load',
    () => {
      ScrollTrigger.refresh();
      window.__lenis?.resize();
    },
    { once: true },
  );
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  root.classList.add('ui-ready');
} catch (error) {
  // If anything fails, show everything: entrance states are switched off by this class.
  root.classList.add('ui-static');
  console.error('[ui] motion disabled:', error);
}
