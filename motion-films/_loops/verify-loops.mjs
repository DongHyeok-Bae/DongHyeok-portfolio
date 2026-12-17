#!/usr/bin/env node
// Checks the encoded loops: files and budgets, full decodes, a 10-frame contact sheet per loop (from the
// -1080.mp4), and the loop seam (mean abs difference last frame → first frame, next to the median
// frame-to-frame difference inside the loop).
//
//   node motion-films/_loops/verify-loops.mjs [id …]      (repo root; default: every public/films/loop-*)
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const require = createRequire(path.join(process.cwd(), 'package.json'));
const FF = require('ffmpeg-static');
const MiB = 1024 * 1024;
const BUDGET = { webm: 1.2 * MiB, mp4: 1.2 * MiB, m720: 0.7 * MiB, poster: 80_000, poster960: 40_000 };
const scratchRoot = 'E:/SpareBrain/working/AI 작업 부산물/portfolio-films';

let ids = process.argv.slice(2);
if (!ids.length) ids = readdirSync('public/films').filter((d) => d.startsWith('loop-'));

const run = (args) => spawnSync(FF, ['-hide_banner', ...args], { encoding: 'utf8', maxBuffer: 256 * MiB });
const info = (f) => {
  const s = run(['-i', f]).stderr;
  const d = s.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const v = s.match(/Video: (\w+).*?, (\d+)x(\d+)/);
  const fps = s.match(/, ([\d.]+) fps/);
  return { dur: d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : NaN, codec: v?.[1], w: +v?.[2], h: +v?.[3], fps: +fps?.[1], audio: /Audio:/.test(s) };
};

for (const id of ids) {
  const dir = path.join('public', 'films', id);
  const out = path.join(scratchRoot, id, 'verify');
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const files = {
    webm: path.join(dir, `${id}-1080.webm`),
    mp4: path.join(dir, `${id}-1080.mp4`),
    m720: path.join(dir, `${id}-720.mp4`),
    poster: path.join(dir, 'poster.webp'),
    poster960: path.join(dir, 'poster-960.webp'),
  };
  const lines = [];
  let ok = true;
  for (const [k, f] of Object.entries(files)) {
    if (!existsSync(f)) {
      lines.push(`  MISSING ${f}`);
      ok = false;
      continue;
    }
    const b = statSync(f).size;
    const within = b <= BUDGET[k];
    if (!within) ok = false;
    let extra = '';
    if (k.startsWith('poster')) {
      const m = await sharp(f).metadata();
      extra = `${m.width}x${m.height}`;
    } else {
      const r = run(['-v', 'error', '-i', f, '-f', 'null', '-']);
      const clean = r.status === 0 && !(r.stderr || '').trim();
      if (!clean) ok = false;
      const i = info(f);
      extra = `${i.codec} ${i.w}x${i.h} ${i.fps}fps ${i.dur.toFixed(2)}s audio:${i.audio} decode:${clean ? 'ok' : 'ERROR'}`;
    }
    lines.push(`  ${path.basename(f).padEnd(26)} ${String(b).padStart(8)} B ${within ? 'ok ' : 'OVER'} ${extra}`);
  }
  // all frames of the 1080 mp4 → seam and sheet
  const fr = path.join(out, 'f');
  mkdirSync(fr);
  run(['-v', 'error', '-i', files.mp4, '-vf', 'scale=iw/2:ih/2:in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int', path.join(fr, '%04d.png')]);
  const frames = readdirSync(fr).sort();
  const gray = async (f) => sharp(path.join(fr, f)).greyscale().raw().toBuffer();
  const diff = (a, b) => {
    let s = 0;
    for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
    return s / a.length;
  };
  const ds = [];
  let prev = await gray(frames[0]);
  const first = prev;
  for (let i = 1; i < frames.length; i++) {
    const g = await gray(frames[i]);
    ds.push(diff(prev, g));
    prev = g;
  }
  const seam = diff(prev, first);
  const sorted = [...ds].sort((a, b) => a - b);
  const med = sorted[Math.floor(sorted.length / 2)];
  const max = sorted.at(-1);
  // 10-frame contact sheet
  const picks = Array.from({ length: 10 }, (_, k) => frames[Math.min(frames.length - 1, Math.round((k * frames.length) / 10))]);
  const m0 = await sharp(path.join(fr, frames[0])).metadata();
  const tw = m0.width >= m0.height ? 320 : 180;
  const th = Math.round((tw * m0.height) / m0.width);
  const tiles = await Promise.all(picks.map((f) => sharp(path.join(fr, f)).resize(tw, th).png().toBuffer()));
  const cols = 5;
  await sharp({ create: { width: cols * (tw + 4), height: 2 * (th + 4), channels: 3, background: '#222' } })
    .composite(tiles.map((t, k) => ({ input: t, left: (k % cols) * (tw + 4), top: Math.floor(k / cols) * (th + 4) })))
    .png()
    .toFile(path.join(scratchRoot, id, 'verify-sheet.png'));
  rmSync(fr, { recursive: true, force: true });
  const json = path.join('src', 'data', 'films', `${id}.json`);
  const j = existsSync(json) ? JSON.parse(readFileSync(json, 'utf8')) : null;
  console.log(`${id} ${ok ? 'OK' : 'CHECK'}  frames ${frames.length}  seam ${seam.toFixed(2)} (median step ${med.toFixed(2)}, max step ${max.toFixed(2)})  json ${j ? `${j.seconds}s ${j.size.join('x')}` : 'missing'}`);
  lines.forEach((l) => console.log(l));
}
