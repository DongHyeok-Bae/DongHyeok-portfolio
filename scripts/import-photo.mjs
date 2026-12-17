#!/usr/bin/env node
// Copies one image into the repo as a web-ready master.
// Owned by the main (orchestrating) session.
//
//   node scripts/import-photo.mjs "<source>" src/assets/photos/<slug>/<name>.webp [options]
//
// What it does: applies EXIF rotation, then drops all metadata (GPS, camera, author),
// optionally crops, shrinks so the long edge is at most --max, and writes WebP.
// The source file is only read.
//
// Options
//   --max <px>          long-edge limit (default 2400)
//   --crop l,t,w,h      crop in source pixels before resizing (after rotation)
//   --rotate <deg>      turn the picture (90, 180, 270) after EXIF rotation, for frames saved sideways.
//                       Applied first: --blur and --crop coordinates refer to the turned picture.
//   --blur l,t,w,h      hide a region (other people's faces, name tags, names on posters, account
//                       names) with a heavy blur and a sand grain, in source pixels after rotation.
//                       Repeatable. Applied before --crop / --trim, so coordinates refer to the source.
//   --trim-bottom <px>  cut this many pixels off the bottom (taskbars)
//   --trim-top <px>     cut this many pixels off the top (browser chrome, address bars)
//   --quality <1-100>   WebP quality (default 86; use 92 for drawings with fine lines)
//   --lossless          lossless WebP (flat UI screenshots, logos with transparency)
//   --page <n>          page index for multi-page sources (default 0)
//   --force             overwrite the destination if it exists

import { mkdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import sharp from 'sharp';

const args = process.argv.slice(2);
const positional = [];
const opt = { max: 2400, quality: 86, lossless: false, force: false, page: 0, blur: [] };

for (let i = 0; i < args.length; i += 1) {
  const a = args[i];
  if (a === '--max') opt.max = Number(args[(i += 1)]);
  else if (a === '--crop') opt.crop = args[(i += 1)].split(',').map(Number);
  else if (a === '--blur') opt.blur.push(args[(i += 1)].split(',').map(Number));
  else if (a === '--rotate') opt.rotate = Number(args[(i += 1)]);
  else if (a === '--trim-bottom') opt.trimBottom = Number(args[(i += 1)]);
  else if (a === '--trim-top') opt.trimTop = Number(args[(i += 1)]);
  else if (a === '--quality') opt.quality = Number(args[(i += 1)]);
  else if (a === '--page') opt.page = Number(args[(i += 1)]);
  else if (a === '--lossless') opt.lossless = true;
  else if (a === '--force') opt.force = true;
  else positional.push(a);
}

const [source, dest] = positional;

if (!source || !dest) {
  console.error('usage: node scripts/import-photo.mjs "<source>" <dest.webp> [--max 2400] [--crop l,t,w,h] [--trim-top px] [--trim-bottom px] [--quality 86] [--lossless] [--force]');
  process.exit(2);
}
if (path.extname(dest).toLowerCase() !== '.webp') {
  console.error('destination must end in .webp');
  process.exit(2);
}
const destAbs = path.resolve(dest);
const repo = path.resolve('.');
const allowed = [path.join(repo, 'src', 'assets'), path.join(repo, 'motion-films')];
if (!allowed.some((dir) => destAbs.startsWith(dir + path.sep))) {
  console.error('destination must be inside src/assets/ or motion-films/');
  process.exit(2);
}
if (existsSync(destAbs) && !opt.force) {
  console.error(`exists: ${dest} (pass --force to overwrite)`);
  process.exit(1);
}

// autoOrient() bakes in the EXIF orientation; sharp writes no metadata unless asked to.
let img = sharp(source, { page: opt.page, limitInputPixels: false }).autoOrient();
// Turn first and flatten, so every later step works on the upright picture.
if (opt.rotate) {
  img = sharp(await img.rotate(opt.rotate).png().toBuffer(), { limitInputPixels: false });
}

// Hidden regions: blur each one hard, lay a fine sand grain over it, composite back, and continue
// from the flattened result (sharp applies composite after extract, so flatten first).
if (opt.blur.length) {
  const base = await img.png().toBuffer();
  const patches = [];
  for (const [left, top, w, h] of opt.blur) {
    const sigma = Math.max(18, Math.round(Math.max(w, h) / 6));
    const grain = Buffer.alloc(w * h * 4);
    for (let p = 0; p < w * h; p += 1) {
      const v = 96 + Math.floor(Math.random() * 64);
      grain[p * 4] = v + 24;
      grain[p * 4 + 1] = v + 8;
      grain[p * 4 + 2] = v - 24;
      grain[p * 4 + 3] = 70;
    }
    // soft-edged rounded mask so the hidden patch melts into the photo instead of a hard box
    const r = Math.round(Math.min(w, h) * 0.32);
    const feather = Math.max(4, Math.round(Math.min(w, h) / 9));
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${feather}"/></filter><rect x="${feather}" y="${feather}" width="${w - 2 * feather}" height="${h - 2 * feather}" rx="${r}" fill="#fff" filter="url(#f)"/></svg>`,
    );
    const input = await sharp(base)
      .extract({ left, top, width: w, height: h })
      .blur(sigma)
      .ensureAlpha()
      .composite([
        { input: grain, raw: { width: w, height: h, channels: 4 }, blend: 'soft-light' },
        { input: mask, blend: 'dest-in' },
      ])
      .png()
      .toBuffer();
    patches.push({ input, left, top });
  }
  img = sharp(await sharp(base).composite(patches).png().toBuffer(), { limitInputPixels: false });
}
const meta = await sharp(source, { page: opt.page, limitInputPixels: false }).metadata();
const swapped = [5, 6, 7, 8].includes(meta.orientation ?? 1);
let width = swapped ? meta.height : meta.width;
let height = swapped ? meta.width : meta.height;
if (opt.rotate && Math.abs(opt.rotate) % 180 === 90) [width, height] = [height, width];

let region = null;
if (opt.crop) {
  const [left, top, w, h] = opt.crop;
  region = { left, top, width: w, height: h };
} else if (opt.trimTop || opt.trimBottom) {
  const top = opt.trimTop ?? 0;
  region = { left: 0, top, width, height: height - top - (opt.trimBottom ?? 0) };
}
if (region) {
  img = img.extract(region);
  width = region.width;
  height = region.height;
}

if (Math.max(width, height) > opt.max) {
  img = img.resize({ width: opt.max, height: opt.max, fit: 'inside', withoutEnlargement: true });
}

await mkdir(path.dirname(destAbs), { recursive: true });
const info = await img
  .webp(opt.lossless ? { lossless: true, effort: 5 } : { quality: opt.quality, effort: 5 })
  .toFile(destAbs);

const before = (await stat(source)).size;
const kb = (n) => `${Math.round(n / 1024)}KB`;
console.log(`${dest}  ${info.width}x${info.height}  ${kb(before)} -> ${kb(info.size)}`);
if (info.size > 900 * 1024) {
  console.warn('  warning: master is over 900KB; lower --max or --quality unless this is a large drawing.');
}
