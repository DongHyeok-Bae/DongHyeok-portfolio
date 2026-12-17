#!/usr/bin/env node
// Derives the night-look layers for loop-bim-walls and loop-bim-lines from the registered 남산 1F pipeline
// images already imported for magno-convert (motion-films/magno-convert/assets/pipe-0..3; imported with
// scripts/import-photo.mjs from V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/1_입력 평면도 and 2_파이프라인 단계).
// Every layer is written at exactly 2000×1554 so they register when stacked (object-fit: fill), as in magno-convert.
//
//   node motion-films/_loops/make-bim-layers.mjs        (repo root)
//
// plan.webp         the paper scan as is
// plan-night.webp   the same scan inverted onto night blue (lines pale, paper dark)
// walls-gold.webp   the DeepLabV3+ wall mask (green) as gold with a soft amber glow, alpha
// skel-gold.webp    the 1 px centreline skeleton (already thickened for display) as pale gold, alpha
// master-sand.webp  the master JSON redraw: its wall/door bands (pink in the source) as sand gold, windows (blue) as moon, alpha
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const W = 2000;
const H = 1554;
const SRC = 'motion-films/magno-convert/assets/';
const WALLS = 'motion-films/loop-bim-walls/assets/';
const LINES = 'motion-films/loop-bim-lines/assets/';
[WALLS, LINES].forEach((d) => mkdirSync(d, { recursive: true }));
// which loop uses which layer
const USE = {
  'plan.webp': [WALLS],
  'plan-night.webp': [WALLS, LINES],
  'walls-gold.webp': [WALLS, LINES],
  'skel-gold.webp': [LINES],
  'master-sand.webp': [LINES],
};

async function rgb(file) {
  const { data } = await sharp(SRC + file).resize(W, H, { fit: 'fill' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return data;
}
async function save(name, buf, channels, opts = {}) {
  for (const d of USE[name]) {
    await sharp(buf, { raw: { width: W, height: H, channels } })
      .webp({ quality: opts.q ?? 88, alphaQuality: 92, effort: 6, ...(opts.lossless ? { lossless: true } : {}) })
      .toFile(d + name);
  }
  console.log('wrote', name);
}
const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
const smooth = (e0, e1, x) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

// plan (copy, registered size)
const plan = await rgb('pipe-0-plan.webp');
await save('plan.webp', plan, 3, { q: 86 });

// plan-night: ink = darkness of the scan; paper → #0A1338, ink → #A9B8E8
{
  const out = Buffer.alloc(W * H * 3);
  const paper = [10, 19, 56];
  const ink = [169, 184, 232];
  for (let i = 0, j = 0; i < plan.length; i += 3, j += 3) {
    const l = (plan[i] * 0.299 + plan[i + 1] * 0.587 + plan[i + 2] * 0.114) / 255;
    const k = Math.pow(1 - l, 0.8) * 0.9;
    for (let c = 0; c < 3; c++) out[j + c] = clamp(paper[c] + (ink[c] - paper[c]) * k);
  }
  await save('plan-night.webp', out, 3, { q: 84 });
}

// walls-gold: alpha from the green mask, gold core + blurred amber glow underneath
{
  const m = await rgb('pipe-1-mask.webp');
  const a = Buffer.alloc(W * H);
  for (let i = 0, p = 0; p < W * H; i += 3, p++) a[p] = Math.round(255 * smooth(60, 160, m[i + 1] - Math.max(m[i], m[i + 2]) * 0.5));
  const glow = await sharp(a, { raw: { width: W, height: H, channels: 1 } }).blur(9).extractChannel(0).raw().toBuffer();
  const out = Buffer.alloc(W * H * 4);
  const core = [255, 194, 61];
  const halo = [255, 166, 43];
  for (let p = 0; p < W * H; p++) {
    const ac = a[p] / 255;
    const ag = (glow[p] / 255) * 0.55;
    const A = ac + ag * (1 - ac);
    const o = p * 4;
    for (let c = 0; c < 3; c++) out[o + c] = A > 0 ? clamp((core[c] * ac + halo[c] * ag * (1 - ac)) / A) : 0;
    out[o + 3] = Math.round(255 * Math.min(1, A * 0.92));
  }
  await save('walls-gold.webp', out, 4, { q: 90 });
}

// skel-gold: alpha from the skeleton's brightness, pale gold core + faint glow
{
  const s = await rgb('pipe-2-skel.webp');
  const a = Buffer.alloc(W * H);
  for (let i = 0, p = 0; p < W * H; i += 3, p++) a[p] = Math.round(255 * smooth(40, 150, (s[i] + s[i + 1] + s[i + 2]) / 3));
  const glow = await sharp(a, { raw: { width: W, height: H, channels: 1 } }).blur(6).extractChannel(0).raw().toBuffer();
  const out = Buffer.alloc(W * H * 4);
  const core = [255, 244, 200];
  const halo = [255, 194, 61];
  for (let p = 0; p < W * H; p++) {
    const ac = a[p] / 255;
    const ag = Math.min(1, (glow[p] / 255) * 1.2) * 0.7;
    const A = ac + ag * (1 - ac);
    const o = p * 4;
    for (let c = 0; c < 3; c++) out[o + c] = A > 0 ? clamp((core[c] * ac + halo[c] * ag * (1 - ac)) / A) : 0;
    out[o + 3] = Math.round(255 * Math.min(1, A));
  }
  await save('skel-gold.webp', out, 4, { q: 90 });
}

// master-sand: pinkness (r - g on a grey plan) → sand-gold bands; blueness → moon windows
{
  const m = await rgb('pipe-3-master.webp');
  const out = Buffer.alloc(W * H * 4);
  const sand = [233, 194, 122];
  const moon = [143, 221, 240];
  for (let i = 0, p = 0; p < W * H; i += 3, p++) {
    const r = m[i];
    const g = m[i + 1];
    const b = m[i + 2];
    const pink = smooth(14, 46, r - g) * smooth(4, 20, r - b);
    const blue = smooth(50, 120, b - r);
    const o = p * 4;
    if (blue > pink) {
      for (let c = 0; c < 3; c++) out[o + c] = moon[c];
      out[o + 3] = Math.round(255 * blue);
    } else {
      for (let c = 0; c < 3; c++) out[o + c] = sand[c];
      out[o + 3] = Math.round(255 * pink * 0.78);
    }
  }
  await save('master-sand.webp', out, 4, { q: 90 });
}
