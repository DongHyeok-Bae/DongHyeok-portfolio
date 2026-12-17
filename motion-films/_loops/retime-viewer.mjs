#!/usr/bin/env node
// Builds motion-films/loop-bim-viewer/assets/orbit.mp4: an eased boomerang of the real 3D-viewer recording.
//
//   node motion-films/_loops/retime-viewer.mjs        (repo root)
//
// Input: motion-films/loop-bim-viewer/assets/rise60.mp4, cut with _kit/cut-clip.mjs from
//   V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/6_데모·시연 영상/2026-09-28 MAGNO 시연 영상 (창의적종합설계 2차 발표, 압축본).mp4
//   --start 82.9 --duration 1.5 --fps 60 --crop 1728:972:0:24 --height 720   (경희대 공학관, full-screen viewer, no browser bar or taskbar)
// The camera rise in the recording (source 83.28 s → 83.70 s, 0.42 s) is played down and up again with a smoothstep
// ease, neighbouring source frames cross-blended for the slow parts, holds at both ends. 4.4 s at 30 fps:
//   0.0–0.4 hold high · 0.4–2.2 high → low · 2.2–2.4 hold low · 2.4–4.2 low → high · 4.2–4.4 hold high (= frame 0)
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import sharp from 'sharp';

const require = createRequire(path.join(process.cwd(), 'package.json'));
const FF = require('ffmpeg-static');
const scratch = 'E:/SpareBrain/working/AI 작업 부산물/portfolio-films/loop-bim-viewer';
const src = path.join(scratch, 'src60');
const out = path.join(scratch, 'retimed');
for (const d of [src, out]) {
  rmSync(d, { recursive: true, force: true });
  mkdirSync(d, { recursive: true });
}
const run = (args) => {
  const r = spawnSync(FF, ['-hide_banner', '-v', 'error', '-y', ...args], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(r.stderr);
};
run(['-i', 'motion-films/loop-bim-viewer/assets/rise60.mp4', '-vf', 'scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int', path.join(src, '%03d.png')]);
const frames = readdirSync(src).filter((f) => f.endsWith('.png')).sort();
console.log('source frames', frames.length);

const CLIP0 = 82.9; // clip time 0 = source 82.9 s
const HIGH = 83.7 - CLIP0;
const LOW = 83.28 - CLIP0;
const FPS = 30;
const D = 4.4;
const ss = (x) => x * x * (3 - 2 * x);
function srcTime(u) {
  if (u < 0.4) return HIGH;
  if (u < 2.2) return HIGH + (LOW - HIGH) * ss((u - 0.4) / 1.8);
  if (u < 2.4) return LOW;
  if (u < 4.2) return LOW + (HIGH - LOW) * ss((u - 2.4) / 1.8);
  return HIGH;
}
const N = Math.round(D * FPS) + 3; // 3 spare hold frames past the loop end, so the last frame the scene needs is never the clip's final frame
for (let k = 0; k < N; k++) {
  const s = srcTime(k / FPS) * 60; // fractional source frame index (0-based)
  const i0 = Math.min(frames.length - 1, Math.floor(s));
  const i1 = Math.min(frames.length - 1, i0 + 1);
  const f = s - i0;
  const dst = path.join(out, String(k).padStart(4, '0') + '.png');
  if (f < 0.02 || i0 === i1) {
    await sharp(path.join(src, frames[i0])).toFile(dst);
  } else {
    const a = await sharp(path.join(src, frames[i0])).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const b = await sharp(path.join(src, frames[i1])).removeAlpha().raw().toBuffer();
    const o = Buffer.alloc(a.data.length);
    for (let j = 0; j < o.length; j++) o[j] = Math.round(a.data[j] * (1 - f) + b[j] * f);
    await sharp(o, { raw: { width: a.info.width, height: a.info.height, channels: 3 } }).png().toFile(dst);
  }
}
run([
  '-framerate', String(FPS), '-i', path.join(out, '%04d.png'),
  '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', '15', '-g', '6', '-an',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart',
  'motion-films/loop-bim-viewer/assets/orbit.mp4',
]);
console.log(`wrote motion-films/loop-bim-viewer/assets/orbit.mp4 (${N} frames, ${D} s)`);
