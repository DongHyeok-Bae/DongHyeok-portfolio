#!/usr/bin/env node
// Cuts a short, silent video snippet into a film project, ready for a <video> clip in a scene.
//
//   node motion-films/_kit/cut-clip.mjs "<source video>" <film>/<name> [options]      (run from the repo root)
//
// Writes motion-films/<film>/assets/<name>.mp4 (H.264 High, yuv420p, BT.709, no audio, a keyframe
// every 0.5 s so seeking is exact and fast). The source is only read (vault files stay untouched).
//
// Options
//   --start <s>          where to start in the source (default 0)
//   --duration <s>       length, at most 30 (default 6)
//   --height <px>        output height (default and maximum: the source height, capped at 1080)
//   --fps <n>            frame rate (default 30)
//   --crop w:h:x:y       crop in source pixels (applied after --blur, before scaling): cut away
//                        address bars, task bars, e-mail addresses
//   --blur x,y,w,h       hide a region in source pixels (account names, people, user logs); repeatable
//   --crf <n>            quality (default 18; it is a source for the film, not the final file)
//   --local              write <name>.local.mp4, ignored by git (for large snippets)
//   --force              overwrite

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const repo = process.cwd();
const require = createRequire(path.join(repo, 'package.json'));
const FFMPEG = require('ffmpeg-static');

const argv = process.argv.slice(2);
const opt = { start: 0, duration: 6, fps: 30, crf: 18, blur: [], local: false, force: false };
const pos = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--start') opt.start = Number(argv[++i]);
  else if (a === '--duration') opt.duration = Number(argv[++i]);
  else if (a === '--height') opt.height = Number(argv[++i]);
  else if (a === '--fps') opt.fps = Number(argv[++i]);
  else if (a === '--crop') opt.crop = argv[++i];
  else if (a === '--blur') opt.blur.push(argv[++i].split(',').map(Number));
  else if (a === '--crf') opt.crf = Number(argv[++i]);
  else if (a === '--local') opt.local = true;
  else if (a === '--force') opt.force = true;
  else pos.push(a);
}
const [source, target] = pos;
if (!source || !target || !/^[a-z0-9_-]+\/[a-z0-9-]+$/.test(target)) {
  console.error('usage: node motion-films/_kit/cut-clip.mjs "<source>" <film>/<name> [--start s] [--duration s] [--height px] [--crop w:h:x:y] [--blur x,y,w,h] [--local] [--force]');
  process.exit(2);
}
if (opt.duration > 30) {
  console.error('a snippet is at most 30 s');
  process.exit(2);
}
const [film, name] = target.split('/');
const filmDir = path.join(repo, 'motion-films', film);
if (!existsSync(path.join(filmDir, 'index.html'))) {
  console.error(`no film at motion-films/${film} (make it with node motion-films/_kit/new-film.mjs ${film})`);
  process.exit(2);
}
const out = path.join(filmDir, 'assets', `${name}${opt.local ? '.local' : ''}.mp4`);
if (existsSync(out) && !opt.force) {
  console.error(`exists: ${path.relative(repo, out)} (pass --force)`);
  process.exit(1);
}
mkdirSync(path.dirname(out), { recursive: true });

// source height, for the 1080 cap
const info = spawnSync(FFMPEG, ['-hide_banner', '-i', source], { encoding: 'utf8' }).stderr;
const dims = info.match(/Video: [^\n]*?, (\d+)x(\d+)/);
const srcH = dims ? Number(dims[2]) : 1080;
const cropH = opt.crop ? Number(opt.crop.split(':')[1]) : srcH;
const height = Math.min(1080, cropH, opt.height ?? cropH); // never upscale

let chain = '[0:v]';
const parts = [];
opt.blur.forEach(([x, y, w, h], i) => {
  parts.push(`${chain}split[base${i}][cut${i}]`, `[cut${i}]crop=${w}:${h}:${x}:${y},boxblur=lr=min(w\\,h)/5:lp=3:cr=min(cw\\,ch)/5:cp=3[bl${i}]`, `[base${i}][bl${i}]overlay=${x}:${y}[v${i}]`);
  chain = `[v${i}]`;
});
const tail = [];
if (opt.crop) tail.push(`crop=${opt.crop}`);
tail.push(`scale=-2:${height}:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv`, 'setsar=1', 'format=yuv420p', `fps=${opt.fps}`);
parts.push(`${chain}${tail.join(',')}[out]`);

const args = [
  '-hide_banner', '-y', '-ss', String(opt.start), '-t', String(opt.duration), '-i', source,
  '-filter_complex', parts.join(';'), '-map', '[out]', '-an',
  '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', String(opt.crf), '-g', String(Math.round(opt.fps / 2)),
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
  '-movflags', '+faststart', out,
];
const r = spawnSync(FFMPEG, args, { encoding: 'utf8' });
if (r.status !== 0) {
  rmSync(out, { force: true });
  console.error(r.stderr.split('\n').slice(-12).join('\n'));
  process.exit(1);
}
const kb = (statSync(out).size / 1024).toFixed(0);
console.log(`${path.relative(repo, out)}  ${opt.duration}s  h${height}  ${kb} KiB`);
if (statSync(out).size > 12 * 1024 * 1024 && !opt.local) console.log('note: over 12 MiB; consider --local (kept out of git) or a shorter cut');
