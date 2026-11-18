#!/usr/bin/env node
// Cuts a short, silent, small clip out of an existing video, plus a poster image.
// Owned by the main (orchestrating) session.
//
//   node scripts/import-clip.mjs "<source>" <slug>/<name> [options]
//
// Writes  public/clips/<slug>/<name>.mp4          (H.264, no audio, starts fast)
//         src/assets/photos/<slug>/<name>-poster.webp
// The source file is only read. Clips never autoplay on the site.
//
// Options
//   --start <sec>      where to start in the source (default 0)
//   --duration <sec>   clip length, at most 20 (default 8)
//   --height <px>      output height, width follows (default 720)
//   --fps <n>          frame-rate cap (default 30)
//   --crf <n>          quality, higher is smaller (default 28)
//   --crop w:h:x:y     ffmpeg crop in source pixels, applied before scaling
//   --poster-at <sec>  poster frame time inside the clip (default 0.5)
//   --force            overwrite existing outputs

import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import ffmpegPath from 'ffmpeg-static';
import sharp from 'sharp';

const args = process.argv.slice(2);
const positional = [];
const opt = { start: 0, duration: 8, height: 720, fps: 30, crf: 28, posterAt: 0.5, force: false };

for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a === '--start') opt.start = Number(args[(i += 1)]);
  else if (a === '--duration') opt.duration = Number(args[(i += 1)]);
  else if (a === '--height') opt.height = Number(args[(i += 1)]);
  else if (a === '--fps') opt.fps = Number(args[(i += 1)]);
  else if (a === '--crf') opt.crf = Number(args[(i += 1)]);
  else if (a === '--crop') opt.crop = args[(i += 1)];
  else if (a === '--poster-at') opt.posterAt = Number(args[(i += 1)]);
  else if (a === '--force') opt.force = true;
  else positional.push(a);
}

const [source, target] = positional;
if (!source || !target || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(target)) {
  console.error('usage: node scripts/import-clip.mjs "<source>" <slug>/<name> [--start 0] [--duration 8] [--height 720] [--crop w:h:x:y] [--force]');
  console.error('<slug>/<name> uses lowercase letters, digits and hyphens only.');
  process.exit(2);
}
if (opt.duration > 20) {
  console.error('clips are at most 20 seconds');
  process.exit(2);
}

const [slug, name] = target.split('/');
const outVideo = path.resolve('public', 'clips', slug, `${name}.mp4`);
const outPoster = path.resolve('src', 'assets', 'photos', slug, `${name}-poster.webp`);
for (const f of [outVideo, outPoster]) {
  if (existsSync(f) && !opt.force) {
    console.error(`exists: ${path.relative('.', f)} (pass --force to overwrite)`);
    process.exit(1);
  }
  mkdirSync(path.dirname(f), { recursive: true });
}

const filters = [];
if (opt.crop) filters.push(`crop=${opt.crop}`);
filters.push(`fps=${opt.fps}`, `scale=-2:${opt.height}:flags=lanczos`);

const run = (ffArgs) => {
  const r = spawnSync(ffmpegPath, ffArgs, { encoding: 'utf8' });
  if (r.status !== 0) {
    console.error(r.stderr?.split('\n').slice(-12).join('\n'));
    process.exit(1);
  }
};

run([
  '-y', '-hide_banner', '-loglevel', 'error',
  '-ss', String(opt.start), '-t', String(opt.duration), '-i', source,
  '-vf', filters.join(','),
  '-an', '-sn', '-map_metadata', '-1',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', String(opt.crf),
  '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart',
  outVideo,
]);

const tmpPng = path.join(os.tmpdir(), `poster-${process.pid}.png`);
run([
  '-y', '-hide_banner', '-loglevel', 'error',
  '-ss', String(opt.posterAt), '-i', outVideo, '-frames:v', '1', tmpPng,
]);
const poster = await sharp(tmpPng).webp({ quality: 84 }).toFile(outPoster);
rmSync(tmpPng, { force: true });

const size = statSync(outVideo).size;
const mb = (size / 1024 / 1024).toFixed(2);
console.log(`/clips/${slug}/${name}.mp4  ${opt.duration}s  ${mb}MB`);
console.log(`src/assets/photos/${slug}/${name}-poster.webp  ${poster.width}x${poster.height}`);
if (size > 2 * 1024 * 1024) {
  console.warn('  warning: over 2MB. Raise --crf, lower --height, or shorten --duration.');
}
