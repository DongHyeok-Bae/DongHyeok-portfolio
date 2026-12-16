// The fixed chrome around the page (src/components/chrome/Chrome.astro), UI v2:
//   dock              ./dock.ts (current chapter, progress ring, FLIP label, 'more' sheet)
//   page transition   ./transition.ts
//   sand cursor       ./cursor.ts, fetched when the page is idle (mouse and trackpad only)
// Everything here only reads the scroll position (./progress.ts); nothing changes scrolling.
import { initProgress } from './progress';
import { initDock } from './dock';
import { initTransition } from './transition';
import { finePointer, still, whenIdle } from './env';

try {
  initProgress();
  initDock(still);
  initTransition(still);
  if (finePointer.matches && !still) whenIdle(() => void import('./cursor').then((m) => m.initCursor()));
} catch (error) {
  console.error('[chrome]', error);
}
