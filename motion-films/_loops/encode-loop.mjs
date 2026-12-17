#!/usr/bin/env node
// Encodes one short silent loop for the site, within the loop budgets, with ffmpeg-static + sharp.
// Adapted from motion-films/_kit/encode.mjs (the films' encoder) with the loop budgets and a poster-960.
//
//   node motion-films/_loops/encode-loop.mjs <id> --frames <png dir> --fps 30 [--write-json]   (run from the repo root)
//
// Writes into public/films/<id>/ (file names follow the film contract; the actual size is the frame's own):
//   <id>-1080.webm  VP9 CRF, BT.709, row-mt                 ≤ 1.2 MiB
//   <id>-1080.mp4   H.264 High, yuv420p, BT.709, faststart  ≤ 1.2 MiB
//   <id>-720.mp4    same, short side ≤ 720, lighter         ≤ 0.7 MiB   (media "(max-width: 760px)")
//   poster.webp     frame 0                                 ≤ 80 KB
//   poster-960.webp frame 0, 960 px on the long side        ≤ 40 KB     (the Film component loads it first)
// Every video is decoded end to end afterwards. With --write-json, src/data/films/<id>.json is written from
// motion-films/<id>/film.json (label/alt ko+en) plus the measured seconds, size, poster and sources.
// Intermediate files go to E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/ (PORTFOLIO_FILMS_SCRATCH).

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const repo = process.cwd();
const require = createRequire(path.join(repo, 'package.json'));
const FFMPEG = require('ffmpeg-static');
const sharp = require('sharp');

const MiB = 1024 * 1024;
const BUDGET = { webm: 1.2 * MiB, mp4: 1.2 * MiB, '720': 0.7 * MiB, poster: 80 * 1000, poster960: 40 * 1000 };

const argv = process.argv.slice(2);
const opt = { writeJson: false, only: ['webm', 'mp4', '720', 'poster'] };
const pos = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--frames') opt.frames = argv[++i];
  else if (a === '--fps') opt.fps = Number(argv[++i]);
  else if (a === '--write-json') opt.writeJson = true;
  else if (a === '--only') opt.only = argv[++i].split(',');
  else pos.push(a);
}
const id = pos[0];
if (!id || !opt.frames || !opt.fps) {
  console.error('usage: node motion-films/_loops/encode-loop.mjs <id> --frames <png dir> --fps 30 [--write-json] [--only webm,mp4,720,poster]');
  process.exit(2);
}
const outDir = path.resolve('public', 'films', id);
const scratch = path.join(process.env.PORTFOLIO_FILMS_SCRATCH ?? 'E:/SpareBrain/working/AI 작업 부산물/portfolio-films', id);
mkdirSync(outDir, { recursive: true });
mkdirSync(scratch, { recursive: true });

function ff(args) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-y', ...args], { encoding: 'utf8', maxBuffer: 64 * MiB });
  if (r.status !== 0) throw new Error('ffmpeg failed: ' + args.join(' ') + '\n' + (r.stderr || '').split('\n').slice(-8).join('\n'));
  return r.stderr;
}
function probe(file) {
  const s = spawnSync(FFMPEG, ['-hide_banner', '-i', file], { encoding: 'utf8' }).stderr;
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
function decodes(file) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-v', 'error', '-i', file, '-f', 'null', '-'], { encoding: 'utf8' });
  if (r.status !== 0 || (r.stderr || '').trim()) throw new Error(`decode errors in ${file}:\n${r.stderr}`);
}
const size = (f) => statSync(f).size;
const kb = (n) => (n / 1024).toFixed(0) + ' KiB';

// frames → numbered sequence in scratch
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
const fps = opt.fps;
const input = ['-framerate', String(fps), '-i', path.join(seq, '%05d.png')];
const posterPng = path.join(seq, '00000.png');
const meta0 = await sharp(posterPng).metadata();
const W = meta0.width;
const H = meta0.height;
console.log(`frames: ${pngs.length} PNG ${W}x${H} at ${fps} fps (${(pngs.length / fps).toFixed(2)} s)`);

const short = Math.min(W, H);
const scale = (toShort) => {
  const s = toShort && toShort < short ? toShort / short : 1;
  const w = Math.round((W * s) / 2) * 2;
  const h = Math.round((H * s) / 2) * 2;
  return `scale=${w}:${h}:flags=lanczos+accurate_rnd+full_chroma_int:out_color_matrix=bt709:out_range=tv,format=yuv420p`;
};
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
  throw new Error(`${name} does not fit ${kb(budget)} even at crf ${crfs.at(-1)}`);
}
const x264 = (file, crf, vf) => ff([...input, '-an', '-vf', vf, '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', String(crf), '-g', gop, '-r', String(fps), ...tags, '-movflags', '+faststart', file]);

const results = {};
if (opt.only.includes('webm')) {
  results.webm = fit(`${id}-1080.webm`, BUDGET.webm, [30, 32, 34, 36, 38, 40, 42, 44, 46, 48], (file, crf) =>
    ff([...input, '-an', '-vf', scale(0), '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(crf), '-row-mt', '1', '-deadline', 'good', '-cpu-used', '1', '-g', gop, '-r', String(fps), ...tags, file]),
  );
}
if (opt.only.includes('mp4')) results.mp4 = fit(`${id}-1080.mp4`, BUDGET.mp4, [18, 20, 22, 24, 26, 28, 30, 32, 34], (f, c) => x264(f, c, scale(0)));
if (opt.only.includes('720')) results['720'] = fit(`${id}-720.mp4`, BUDGET['720'], [22, 24, 26, 28, 30, 32, 34, 36], (f, c) => x264(f, c, scale(720)));
if (opt.only.includes('poster')) {
  for (const [name, width, budget] of [
    ['poster.webp', 0, BUDGET.poster],
    ['poster-960.webp', 960, BUDGET.poster960],
  ]) {
    const file = path.join(outDir, name);
    let q = name === 'poster.webp' ? 84 : 80;
    for (;;) {
      let img = sharp(posterPng);
      if (width) img = W >= H ? img.resize({ width: Math.min(width, W) }) : img.resize({ height: Math.min(width, H) });
      await img.webp({ quality: q, effort: 6 }).toFile(file);
      const s = size(file);
      if (s <= budget || q <= 40) {
        const m = await sharp(file).metadata();
        console.log(`  ${name}: ${m.width}x${m.height} q${q} → ${kb(s)}`);
        results[name] = { file, bytes: s };
        break;
      }
      q -= 6;
    }
  }
}

console.log('verify:');
let seconds;
let dims;
for (const [k, r] of Object.entries(results)) {
  if (k.endsWith('.webp')) continue;
  decodes(r.file);
  const p = probe(r.file);
  console.log(`  ${path.basename(r.file)} ${p.width}x${p.height} ${p.codec} ${p.pixFmt} ${p.color} ${p.fps} fps ${p.seconds.toFixed(2)} s audio:${p.audio} ${kb(r.bytes)} (${r.bytes} B) decodes:ok`);
  if (p.audio) throw new Error('audio track found; loops are silent');
  if (k === 'mp4' || k === 'webm') {
    seconds = Math.round(p.seconds * 100) / 100;
    dims = [p.width, p.height];
  }
}

if (opt.writeJson) {
  const metaFile = path.join(repo, 'motion-films', id, 'film.json');
  const m = JSON.parse(readFileSync(metaFile, 'utf8'));
  for (const k of ['label', 'alt']) for (const l of ['ko', 'en']) if (!m[k]?.[l]) throw new Error(`motion-films/${id}/film.json needs ${k}.${l}`);
  for (const l of ['ko', 'en']) if (m.label[l].length > 40) throw new Error(`label.${l} is over 40 characters`);
  const film = {
    id,
    label: m.label,
    alt: m.alt,
    seconds: seconds ?? Math.round((pngs.length / fps) * 100) / 100,
    size: dims ?? [W, H],
    poster: `/films/${id}/poster.webp`,
    sources: [
      { src: `/films/${id}/${id}-1080.webm`, type: 'video/webm' },
      { src: `/films/${id}/${id}-720.mp4`, type: 'video/mp4', media: '(max-width: 760px)' },
      { src: `/films/${id}/${id}-1080.mp4`, type: 'video/mp4' },
    ],
  };
  const dst = path.join(repo, 'src', 'data', 'films', `${id}.json`);
  writeFileSync(dst, JSON.stringify(film, null, 2) + '\n');
  console.log('wrote ' + path.relative(repo, dst));
}
