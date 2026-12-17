#!/usr/bin/env node
// Stitches consecutive scroll captures of one phone screen into one tall image, by finding where each
// capture's scrolling content overlaps the previous one (mean absolute difference on a sampled grid).
//
//   node motion-films/_loops/stitch-scroll.mjs <out.png> <top> <bottom> <capture1> <capture2> [...]   (repo root)
//
// <top>/<bottom>: the scrolling band in source pixels (below the sticky header, above any fixed footer).
// Writes <out.png> = header (0..top of capture 1) + the stitched band, and prints the offsets found.
// Output goes to a scratch path; import the result with scripts/import-photo.mjs.
import sharp from 'sharp';

const [out, topS, botS, ...caps] = process.argv.slice(2);
const top = Number(topS);
const bot = Number(botS);
if (!out || !caps.length || !(bot > top)) {
  console.error('usage: node motion-films/_loops/stitch-scroll.mjs <out.png> <top> <bottom> <capture1> <capture2> [...]');
  process.exit(2);
}
const meta = await sharp(caps[0]).metadata();
const W = meta.width;
const H = bot - top;
const gray = async (f) => (await sharp(f).extract({ left: 0, top, width: W, height: H }).greyscale().raw().toBuffer());

const bands = [];
for (const c of caps) bands.push(await gray(c));
const offsets = [];
for (let i = 1; i < bands.length; i++) {
  const A = bands[i - 1];
  const B = bands[i];
  let best = { d: 0, e: Infinity };
  for (let d = 60; d < H - 120; d++) {
    let e = 0;
    let n = 0;
    for (let y = 0; y < H - d; y += 3) {
      const ra = (y + d) * W;
      const rb = y * W;
      for (let x = 24; x < W - 24; x += 9) {
        e += Math.abs(A[ra + x] - B[rb + x]);
        n++;
      }
    }
    e /= n;
    if (e < best.e) best = { d, e };
  }
  offsets.push(best);
  console.log(`capture ${i} → ${i + 1}: scrolled ${best.d} px (mean diff ${best.e.toFixed(2)})`);
}
// total height: first band + each scroll
const total = H + offsets.reduce((s, o) => s + o.d, 0);
const parts = [{ input: await sharp(caps[0]).extract({ left: 0, top: 0, width: W, height: top }).png().toBuffer(), left: 0, top: 0 }];
let y = top;
parts.push({ input: await sharp(caps[0]).extract({ left: 0, top, width: W, height: H }).png().toBuffer(), left: 0, top: y });
for (let i = 1; i < caps.length; i++) {
  y += offsets[i - 1].d;
  // only the new rows of capture i (its last d rows of the band)
  const d = offsets[i - 1].d;
  parts.push({ input: await sharp(caps[i]).extract({ left: 0, top: top + H - d, width: W, height: d }).png().toBuffer(), left: 0, top: top + H + (y - top - d) });
}
await sharp({ create: { width: W, height: top + total, channels: 3, background: '#ffffff' } })
  .composite(parts)
  .png()
  .toFile(out);
console.log(`wrote ${out}: ${W}×${top + total} (header ${top} px + band ${total} px)`);
