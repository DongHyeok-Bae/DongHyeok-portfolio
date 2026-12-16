#!/usr/bin/env node
// Encodes one rendered film for the site, within the size budgets, with ffmpeg-static.
//
//   node motion-films/_kit/encode.mjs <id> --master <render.mp4>          (from `hyperframes render`)
//   node motion-films/_kit/encode.mjs <id> --frames <png dir> --fps 30    (from the snapshot fallback)
//
// Options
//   --poster-at <s>     time of the poster frame (default 0: frame 0 is the poster and the loop seam)
//   --out <dir>         output folder (default public/films/<id>)
//   --write-json        also write src/data/films/<id>.json from motion-films/<id>/film.json
//                       (label/alt in ko+en) plus the measured seconds, size, poster and sources
//   --only <list>       comma list of outputs to make: mp4,720,webm,poster (default all)
//
// Writes into <out>: <id>-1080.mp4 (H.264 High, yuv420p, BT.709, +faststart, ≤ 3 MiB),
// <id>-720.mp4 (≤ 1.5 MiB), <id>-1080.webm (VP9, ≤ 3 MiB), poster.webp (≤ 150 KB). Each video is
// encoded at a starting CRF and re-encoded at a higher CRF until it fits; every output is then
// decoded end to end to prove it plays. Intermediate files go to the scratch folder
// (PORTFOLIO_FILMS_SCRATCH, default E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/), never the repo.
// Run from the repo root.

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const repo = process.cwd();
const require = createRequire(path.join(repo, 'package.json'));
let FFMPEG;
let sharp;
try {
  FFMPEG = require('ffmpeg-static');
  sharp = require('sharp');
} catch {
  console.error('run from the repo root (needs node_modules/ffmpeg-static and sharp)');
  process.exit(2);
}

const MiB = 1024 * 1024;
const BUDGET = { mp4: 3 * MiB, '720': 1.5 * MiB, webm: 3 * MiB, poster: 150 * 1000 };

// ── args ──
const argv = process.argv.slice(2);
const opt = { posterAt: 0, only: ['mp4', '720', 'webm', 'poster'], writeJson: false };
const pos = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--master') opt.master = argv[++i];
  else if (a === '--frames') opt.frames = argv[++i];
  else if (a === '--fps') opt.fps = Number(argv[++i]);
  else if (a === '--poster-at') opt.posterAt = Number(argv[++i]);
  else if (a === '--out') opt.out = argv[++i];
  else if (a === '--only') opt.only = argv[++i].split(',');
  else if (a === '--write-json') opt.writeJson = true;
  else pos.push(a);
}
const id = pos[0];
if (!id || (!opt.master && !opt.frames) || (opt.frames && !opt.fps)) {
  console.error('usage: node motion-films/_kit/encode.mjs <id> (--master <render.mp4> | --frames <dir> --fps <n>) [--poster-at s] [--out dir] [--write-json] [--only mp4,720,webm,poster]');
  process.exit(2);
}
const outDir = path.resolve(opt.out ?? path.join('public', 'films', id));
const scratchRoot = process.env.PORTFOLIO_FILMS_SCRATCH ?? 'E:/SpareBrain/working/AI 작업 부산물/portfolio-films';
const scratch = path.join(scratchRoot, id);
mkdirSync(outDir, { recursive: true });
mkdirSync(scratch, { recursive: true });

// ── ffmpeg helpers ──
function ff(args, { quiet = true } = {}) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-y', ...args], { encoding: 'utf8', maxBuffer: 64 * MiB });
  if (r.status !== 0) {
    if (!quiet) process.stderr.write(r.stderr);
    throw new Error('ffmpeg failed: ' + args.join(' ') + '\n' + (r.stderr || '').split('\n').slice(-8).join('\n'));
  }
  return r.stderr;
}
/** Stream facts from `ffmpeg -i` (no ffprobe needed). */
function probe(file) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-i', file], { encoding: 'utf8' });
  const s = r.stderr;
  const dur = s.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const v = s.match(/Stream #\S+.*Video: (\w+)[^,]*, ([^,(]+)(?:\(([^)]*)\))?[^,]*, (\d+)x(\d+)/);
  const fps = s.match(/, ([\d.]+) fps/);
  return {
    seconds: dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]) : NaN,
    codec: v?.[1],
    pixFmt: v?.[2]?.trim(),
    color: v?.[3] ?? '',
    width: v ? Number(v[4]) : NaN,
    height: v ? Number(v[5]) : NaN,
    fps: fps ? Number(fps[1]) : NaN,
    audio: /Audio:/.test(s),
  };
}
/** Decode every frame; throws if the file does not play cleanly. */
function decodes(file) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-v', 'error', '-i', file, '-f', 'null', '-'], { encoding: 'utf8' });
  if (r.status !== 0 || (r.stderr || '').trim()) throw new Error(`decode errors in ${file}:\n${r.stderr}`);
  return true;
}
const size = (f) => statSync(f).size;
const kb = (n) => (n / 1024).toFixed(0) + ' KiB';

// ── input ──
let input; // ffmpeg input args
let srcIsRgb;
let fps;
let posterPng;
if (opt.frames) {
  const dir = path.resolve(opt.frames);
  const pngs = readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith('.png'))
    .map((f) => {
      const t = f.match(/at-([\d.]+)s/);
      const n = f.match(/(\d+)/);
      return { f, key: t ? Number(t[1]) : Number(n?.[1] ?? 0) };
    })
    .sort((a, b) => a.key - b.key);
  if (!pngs.length) throw new Error('no PNG frames in ' + dir);
  const seq = path.join(scratch, 'seq');
  rmSync(seq, { recursive: true, force: true });
  mkdirSync(seq, { recursive: true });
  pngs.forEach((p, i) => copyFileSync(path.join(dir, p.f), path.join(seq, String(i).padStart(5, '0') + '.png')));
  fps = opt.fps;
  input = ['-framerate', String(fps), '-i', path.join(seq, '%05d.png')];
  srcIsRgb = true;
  const k = Math.min(pngs.length - 1, Math.max(0, Math.round(opt.posterAt * fps)));
  posterPng = path.join(seq, String(k).padStart(5, '0') + '.png');
  console.log(`frames: ${pngs.length} PNG at ${fps} fps (${(pngs.length / fps).toFixed(2)} s)`);
} else {
  const master = path.resolve(opt.master);
  const m = probe(master);
  fps = opt.fps ?? m.fps;
  input = ['-i', master];
  srcIsRgb = /rgb|bgr/.test(m.pixFmt ?? '');
  console.log(`master: ${m.width}x${m.height} ${m.codec} ${m.pixFmt} ${m.color} ${m.fps} fps ${m.seconds.toFixed(2)} s`);
}

// Colour: convert to BT.709 limited range and tag it, so browsers show the palette as authored.
const inMatrix = srcIsRgb ? '' : ':in_color_matrix=bt709';
const scale = (h) =>
  `scale=${h ? `-2:${h}` : 'iw:ih'}:flags=lanczos+accurate_rnd+full_chroma_int${inMatrix}:out_color_matrix=bt709:out_range=tv,format=yuv420p`;
const tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
const gop = String(Math.round(fps * 2));

function fit(name, budget, crfs, build) {
  const file = path.join(outDir, name);
  for (const crf of crfs) {
    build(file, crf);
    const s = size(file);
    console.log(`  ${name}: crf ${crf} → ${kb(s)}${s <= budget ? '' : ' (over budget, retrying)'}`);
    if (s <= budget) return { file, crf, bytes: s };
  }
  throw new Error(`${name} does not fit ${kb(budget)} even at crf ${crfs.at(-1)}; shorten the film or calm the motion`);
}

const results = {};
if (opt.only.includes('mp4')) {
  results.mp4 = fit(`${id}-1080.mp4`, BUDGET.mp4, [20, 22, 24, 26, 28, 30, 32], (file, crf) =>
    ff([...input, '-an', '-vf', scale(0), '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', String(crf), '-g', gop, '-r', String(fps), ...tags, '-movflags', '+faststart', file]),
  );
}
if (opt.only.includes('720')) {
  results['720'] = fit(`${id}-720.mp4`, BUDGET['720'], [22, 24, 26, 28, 30, 32], (file, crf) =>
    ff([...input, '-an', '-vf', scale(720), '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', String(crf), '-g', gop, '-r', String(fps), ...tags, '-movflags', '+faststart', file]),
  );
}
if (opt.only.includes('webm')) {
  results.webm = fit(`${id}-1080.webm`, BUDGET.webm, [32, 35, 38, 41, 44, 47], (file, crf) =>
    ff([...input, '-an', '-vf', scale(0), '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(crf), '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', '-g', gop, '-r', String(fps), ...tags, file]),
  );
}
if (opt.only.includes('poster')) {
  if (!posterPng) {
    posterPng = path.join(scratch, 'poster.png');
    ff(['-ss', String(opt.posterAt), ...input, '-frames:v', '1', '-vf', `scale=iw:ih${inMatrix}:flags=accurate_rnd+full_chroma_int`, posterPng]);
  }
  const file = path.join(outDir, 'poster.webp');
  let q = 82;
  for (;;) {
    await sharp(posterPng).webp({ quality: q, effort: 6 }).toFile(file);
    const s = size(file);
    console.log(`  poster.webp: q${q} → ${kb(s)}`);
    if (s <= BUDGET.poster || q <= 40) {
      results.poster = { file, quality: q, bytes: s };
      break;
    }
    q -= 8;
  }
}

// ── verify ──
console.log('verify:');
let seconds;
let dims;
for (const [k, r] of Object.entries(results)) {
  if (k === 'poster') {
    const m = await sharp(r.file).metadata();
    console.log(`  poster.webp ${m.width}x${m.height} ${kb(r.bytes)}`);
    continue;
  }
  decodes(r.file);
  const p = probe(r.file);
  console.log(`  ${path.basename(r.file)} ${p.width}x${p.height} ${p.codec} ${p.pixFmt} ${p.color} ${p.fps} fps ${p.seconds.toFixed(2)} s audio:${p.audio} ${kb(r.bytes)} decodes:ok`);
  if (p.audio) throw new Error('audio track found; films are silent');
  if (k === 'mp4' || k === 'webm') {
    seconds = Math.round(p.seconds * 100) / 100;
    dims = [p.width, p.height];
  }
}

const film = {
  id,
  label: { ko: '', en: '' },
  alt: { ko: '', en: '' },
  seconds,
  size: dims ?? [1920, 1080],
  poster: `/films/${id}/poster.webp`,
  sources: [
    { src: `/films/${id}/${id}-1080.webm`, type: 'video/webm' },
    { src: `/films/${id}/${id}-720.mp4`, type: 'video/mp4', media: '(max-width: 760px)' },
    { src: `/films/${id}/${id}-1080.mp4`, type: 'video/mp4' },
  ],
};
const meta = path.join(repo, 'motion-films', id, 'film.json');
if (existsSync(meta)) {
  const m = JSON.parse(readFileSync(meta, 'utf8'));
  film.label = m.label;
  film.alt = m.alt;
}
if (opt.writeJson) {
  for (const k of ['label', 'alt']) for (const l of ['ko', 'en']) if (!film[k]?.[l]) throw new Error(`motion-films/${id}/film.json needs ${k}.${l}`);
  for (const l of ['ko', 'en']) if (film.label[l].length > 40) throw new Error(`label.${l} is over 40 characters`);
  const dst = path.join(repo, 'src', 'data', 'films', `${id}.json`);
  writeFileSync(dst, JSON.stringify(film, null, 2) + '\n');
  console.log('wrote ' + path.relative(repo, dst));
} else {
  console.log('film json (pass --write-json to write src/data/films/' + id + '.json):');
  console.log(JSON.stringify(film, null, 2));
}
