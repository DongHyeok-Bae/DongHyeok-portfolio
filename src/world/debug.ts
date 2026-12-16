// ?debug — a small readout (frame rate, tier, resolution, start-up probe, progress) with tier
// switches. Loaded only when asked for.
import type { Tier } from './config';
import type { EngineStats } from './engine/engine';

interface Api {
  tier: Tier;
  progress: number;
  scene: string;
  gpu: string;
  setTier(t: Tier): void;
  engine: { stats(): EngineStats } | null;
}

export function mountDebug(api: Api) {
  const box = document.createElement('div');
  box.style.cssText =
    'position:fixed;left:12px;bottom:12px;z-index:200;padding:10px 12px;background:rgb(7 18 53/.86);' +
    'border:1px solid rgb(238 243 255/.2);border-radius:6px;font:12px/1.5 "Geist Mono Variable",ui-monospace,monospace;color:#eef3ff;min-width:240px';
  const out = document.createElement('pre');
  out.style.cssText = 'margin:0 0 8px;font:inherit;white-space:pre';
  box.append(out);
  for (const t of ['high', 'mid', 'low', 'off'] as Tier[]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t;
    b.style.cssText =
      'margin-right:6px;padding:2px 10px;border-radius:999px;border:1px solid rgb(255 194 61/.5);background:none;color:inherit;font:inherit;cursor:pointer';
    b.addEventListener('click', () => api.setTier(t));
    box.append(b);
  }
  document.body.append(box);

  // real frame rate of the page, independent of the engine's own count
  let frames = 0;
  let last = performance.now();
  let pageFps = 0;
  const gpu = api.gpu.replace(/^ANGLE \(|\)$/g, '').slice(0, 40);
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
        (s
          ? `world fps ${s.fps || '…'}  ${s.phase}\n` +
            `ratio     ${s.ratio.toFixed(2)} (scale ${s.scale.toFixed(2)})  ${s.width}×${s.height}\n` +
            `probe     ${s.probeMs ? `${s.probeMs} ms/frame` : '…'}\n` +
            `dunes     ${s.dunes ? `baked in ${s.dunes.ms} ms${s.dunes.worker ? ' (worker)' : ' (main thread)'}` : '…'}\n` +
            `swarm     ${s.swarm ? `${s.swarm} grains (GPGPU)` : 'analytic only'}\n` +
            `draws     ${s.calls}  tris ${s.triangles}\n`
          : '') +
        `progress  ${api.progress.toFixed(3)}  ${api.scene}\n` +
        `gpu       ${gpu || '?'}`;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
