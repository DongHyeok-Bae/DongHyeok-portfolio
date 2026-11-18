// ?debug — a small readout (frame rate, tier, progress) with tier switches.
// Loaded only when asked for.
import type { Tier } from './config';

interface Api {
  tier: Tier;
  progress: number;
  scene: string;
  setTier(t: Tier): void;
  engine: { stats(): { fps: number; scale: number; calls: number; triangles: number; idle: boolean; progress: number } } | null;
}

export function mountDebug(api: Api) {
  const box = document.createElement('div');
  box.style.cssText =
    'position:fixed;left:12px;bottom:12px;z-index:200;padding:10px 12px;background:rgb(2 10 24/.82);' +
    'border:1px solid rgb(213 224 255/.2);border-radius:6px;font:12px/1.5 "Commit Mono",ui-monospace,monospace;color:#d5e0ff;min-width:214px';
  const out = document.createElement('pre');
  out.style.cssText = 'margin:0 0 8px;font:inherit;white-space:pre';
  box.append(out);
  for (const t of ['high', 'mid', 'low', 'off'] as Tier[]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t;
    b.style.cssText =
      'margin-right:6px;padding:2px 10px;border-radius:999px;border:1px solid rgb(213 224 255/.4);background:none;color:inherit;font:inherit;cursor:pointer';
    b.addEventListener('click', () => api.setTier(t));
    box.append(b);
  }
  document.body.append(box);

  // real frame rate of the page, independent of the engine's own count
  let frames = 0;
  let last = performance.now();
  let pageFps = 0;
  const tick = (now: number) => {
    frames++;
    if (now - last >= 500) {
      pageFps = Math.round((frames * 1000) / (now - last));
      frames = 0;
      last = now;
      const s = api.engine?.stats();
      out.textContent =
        `tier      ${api.tier}${s ? (s.idle ? '  (idle)' : '') : '  (still image)'}\n` +
        `page fps  ${pageFps}\n` +
        (s ? `world fps ${s.fps || '…'}\nscale     ${s.scale.toFixed(2)}\ndraws     ${s.calls}\ntriangles ${s.triangles}\n` : '') +
        `progress  ${api.progress.toFixed(3)}  ${api.scene}`;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
