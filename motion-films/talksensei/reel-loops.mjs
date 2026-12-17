#!/usr/bin/env node
// Cuts TalkSensei's own Instagram/Shorts reels into short, silent, seamlessly looping vertical films
// for the site (GIF-style loops). Same encoder settings as motion-films/_kit/encode.mjs (H.264 High,
// yuv420p, BT.709 tags, 2 s GOP, +faststart, VP9 CRF with row-mt), but vertical sizes and tighter budgets.
//
//   node motion-films/talksensei/reel-loops.mjs [reel-1 reel-2 …]      (run from the repo root)
//
// Per reel writes public/films/talksensei-<reel>/:
//   talksensei-<reel>-1080.webm  720x1280 VP9   ≤ 2 MiB
//   talksensei-<reel>-1080.mp4   720x1280 H.264 ≤ 2 MiB
//   talksensei-<reel>-720.mp4    540x960  H.264 ≤ 1 MiB   (media "(max-width: 760px)")
//   poster.webp                  720x1280 frame 0, ≤ 150 KB
//   poster-960.webp              540x960 copy of the poster, q≈80, ≤ 40 KB (vertical: 540 wide)
// and src/data/films/talksensei-<reel>.json (Film contract of src/data/films.ts).
//
// Loop: the cut is played as is, and over its last 0.5 s it dissolves into a still of its own first
// frame, so the last frame meets frame 0 (the poster) without a jump. Sources are only read.
// Intermediate files go to E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/.

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const repo = process.cwd();
const require = createRequire(path.join(repo, 'package.json'));
const FFMPEG = require('ffmpeg-static');
const sharp = require('sharp');

const MKT = 'E:/SpareBrain/vault/60_사업/2_톡센세/운영/마케팅';
const FPS = 30;
const FADE = 0.5;
const MiB = 1024 * 1024;
const BUDGET = { big: 2 * MiB, small: 1 * MiB, poster: 150 * 1000, poster960: 40 * 1000 };

// Segments are source frame ranges [start, end) at 30 fps; blur boxes are x,y,w,h in source pixels (1080x1920).
const REELS = {
  'reel-1': {
    source: `${MKT}/톡센세 인스타그램/톡센세 인스타 ver.8/릴스-ver_8.mp4`, // 2025-09-10
    segments: [
      // "썸남 카톡 알림 뜰 때 나만 이러는 거 아니지...?" + notification centre (sender avatar blurred)
      { from: 45, to: 105, blur: [[86, 1076, 132, 128]] },
      // "읽으면 바로 답해야 할 것 같고…" → "근데 이제 AI가 대신 답장을 추천해 준다면?" → end card
      { from: 345, to: 630 },
    ],
    label: { ko: '톡센세 릴스: 알림창으로 훔쳐보기', en: 'TalkSensei reel: peeking at alerts' },
    alt: {
      ko: '톡센세 인스타그램 릴스 일부. 썸남 카톡 알림을 알림창으로만 보는 고민, AI 답장 추천 화면, 톡센세 써 보기 안내.',
      en: 'Part of a TalkSensei Instagram reel: only peeking at a crush’s message in the notification bar, the AI reply-suggestion screen, and a call to try TalkSensei.',
    },
  },
  'reel-2': {
    source: `${MKT}/톡센세 유튜브/톡센세 유튜브 ver.2/톡센세 쇼츠 릴스 ver.2.mp4`, // 2025-08-04
    segments: [
      // "뭐라고 답장 하지?" three weak options → "이런 센스 있는 답장만 했어도…" with the app → brand card
      { from: 210, to: 645 },
    ],
    label: { ko: '톡센세 릴스: 뭐라고 답장하지?', en: 'TalkSensei reel: what do I reply?' },
    alt: {
      ko: '톡센세 쇼츠·릴스 일부. "오늘 뭐 했어?"에 대한 답장 고민, 톡센세 추천 답장 화면, 카톡·DM 답장 추천 서비스 소개.',
      en: 'Part of a TalkSensei short: struggling to answer "What did you do today?", TalkSensei’s suggested replies, and the service card for KakaoTalk and DM replies.',
    },
  },
  'reel-3': {
    source: `${MKT}/톡센세 인스타그램/톡센세 인스타 ver.5/톡센세 릴스 ver.5.mp4`, // 2025-08-18
    segments: [
      // "썸남들의 망한 대화법 TOP 3": 뭐해?/밥 먹었어?, 날씨 얘기, 새벽 1시 "자?" (mock bubbles only)
      { from: 129, to: 480 },
    ],
    label: { ko: '톡센세 릴스: 망한 대화법 TOP 3', en: 'TalkSensei reel: three chat mistakes' },
    alt: {
      ko: '톡센세 인스타그램 릴스 일부. 소재 없이 반복하는 인사, 날씨 얘기, 새벽 1시 "자?" 같은 흔한 대화 실수를 말풍선으로 소개.',
      en: 'Part of a TalkSensei Instagram reel: common chat mistakes such as repeating "What are you up to?", talking about the weather, and "You asleep?" at 1 a.m., shown as speech bubbles.',
    },
  },
};

function ff(args) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-y', ...args], { encoding: 'utf8', maxBuffer: 64 * MiB });
  if (r.status !== 0) throw new Error('ffmpeg failed: ' + args.join(' ') + '\n' + (r.stderr || '').split('\n').slice(-10).join('\n'));
  return r.stderr;
}
function probe(file) {
  const s = spawnSync(FFMPEG, ['-hide_banner', '-i', file], { encoding: 'utf8' }).stderr;
  const dur = s.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const v = s.match(/Video: (\w+)[^,]*, ([^,(]+)(?:\(([^)]*)\))?[^,]*, (\d+)x(\d+)/);
  const fps = s.match(/, ([\d.]+) fps/);
  return {
    seconds: dur ? Number(dur[1]) * 3600 + Number(dur[2]) * 60 + Number(dur[3]) : NaN,
    codec: v?.[1], pixFmt: v?.[2]?.trim(), color: v?.[3] ?? '',
    width: v ? Number(v[4]) : NaN, height: v ? Number(v[5]) : NaN,
    fps: fps ? Number(fps[1]) : NaN, audio: /Audio:/.test(s),
  };
}
function decodes(file) {
  const r = spawnSync(FFMPEG, ['-hide_banner', '-v', 'error', '-i', file, '-f', 'null', '-'], { encoding: 'utf8' });
  if (r.status !== 0 || (r.stderr || '').trim()) throw new Error(`decode errors in ${file}:\n${r.stderr}`);
}
const kb = (n) => (n / 1024).toFixed(0) + ' KiB';

function blurChain(input, boxes, tag) {
  // Same blur as cut-clip.mjs: crop the box, heavy box blur, overlay back.
  const parts = [];
  let chain = input;
  boxes.forEach(([x, y, w, h], i) => {
    parts.push(
      `${chain}split[${tag}b${i}][${tag}c${i}]`,
      `[${tag}c${i}]crop=${w}:${h}:${x}:${y},boxblur=lr=min(w\\,h)/5:lp=3:cr=min(cw\\,ch)/5:cp=3[${tag}l${i}]`,
      `[${tag}b${i}][${tag}l${i}]overlay=${x}:${y}[${tag}v${i}]`,
    );
    chain = `[${tag}v${i}]`;
  });
  return { parts, out: chain };
}

async function makeReel(name) {
  const spec = REELS[name];
  const id = `talksensei-${name}`;
  const scratch = path.join('E:/SpareBrain/working/AI 작업 부산물/portfolio-films', id);
  const outDir = path.join(repo, 'public', 'films', id);
  mkdirSync(scratch, { recursive: true });
  mkdirSync(outDir, { recursive: true });

  // 1. master: segments → concat → last 0.5 s dissolves into a still of frame 0.
  const frames = spec.segments.reduce((n, s) => n + (s.to - s.from), 0);
  const L = frames / FPS;
  const fadeFrames = Math.round(FADE * FPS);
  const g = [];
  const k = spec.segments.length;
  g.push(`[0:v]split=${k}${spec.segments.map((_, i) => `[in${i}]`).join('')}`);
  spec.segments.forEach((s, i) => {
    g.push(`[in${i}]trim=start_frame=${s.from}:end_frame=${s.to},setpts=PTS-STARTPTS[t${i}]`);
    if (s.blur?.length) {
      const b = blurChain(`[t${i}]`, s.blur, `s${i}`);
      g.push(...b.parts);
      g.push(`${b.out}null[seg${i}]`);
    } else g.push(`[t${i}]null[seg${i}]`);
  });
  g.push(`${spec.segments.map((_, i) => `[seg${i}]`).join('')}concat=n=${k}:v=1:a=0,setpts=N/(${FPS}*TB),settb=1/${FPS},fps=${FPS},format=yuv420p,setsar=1[S]`);
  g.push(`[S]split[Sa][Sb]`);
  g.push(`[Sb]trim=end_frame=1,loop=loop=${fadeFrames - 1}:size=1:start=0,setpts=N/(${FPS}*TB),settb=1/${FPS},fps=${FPS}[still]`);
  g.push(`[Sa][still]xfade=transition=fade:duration=${FADE}:offset=${(L - FADE).toFixed(4)},format=yuv420p[out]`);
  const master = path.join(scratch, `${id}-master.mp4`);
  ff(['-i', spec.source, '-filter_complex', g.join(';'), '-map', '[out]', '-an', '-r', String(FPS),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '10', '-g', String(FPS / 2),
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', master]);
  const m = probe(master);
  console.log(`${id}: master ${m.width}x${m.height} ${m.seconds.toFixed(2)} s (${frames} frames + loop dissolve)`);

  // 2. site files (same settings as _kit/encode.mjs, vertical sizes)
  const scale = (w, h) => `scale=${w}:${h}:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709:out_color_matrix=bt709:out_range=tv,format=yuv420p`;
  const tags = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
  const gop = String(FPS * 2);
  const fit = (file, budget, crfs, build) => {
    for (const crf of crfs) {
      build(file, crf);
      const s = statSync(file).size;
      console.log(`  ${path.basename(file)}: crf ${crf} → ${kb(s)}${s <= budget ? '' : ' (over budget, retrying)'}`);
      if (s <= budget) return { file, crf, bytes: s };
    }
    throw new Error(`${file} does not fit ${kb(budget)}`);
  };
  const x264 = (w, h) => (file, crf) =>
    ff(['-i', master, '-an', '-vf', scale(w, h), '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-crf', String(crf), '-g', gop, '-r', String(FPS), ...tags, '-movflags', '+faststart', file]);
  const res = {};
  res.mp4 = fit(path.join(outDir, `${id}-1080.mp4`), BUDGET.big, [20, 22, 24, 26, 28, 30, 32], x264(720, 1280));
  res.small = fit(path.join(outDir, `${id}-720.mp4`), BUDGET.small, [22, 24, 26, 28, 30, 32], x264(540, 960));
  res.webm = fit(path.join(outDir, `${id}-1080.webm`), BUDGET.big, [32, 35, 38, 41, 44, 47], (file, crf) =>
    ff(['-i', master, '-an', '-vf', scale(720, 1280), '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(crf), '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', '-g', gop, '-r', String(FPS), ...tags, file]));

  // 3. posters from frame 0 (RGB at full precision)
  const png = path.join(scratch, 'poster.png');
  ff(['-i', master, '-frames:v', '1', '-vf', `scale=720:1280:flags=lanczos+accurate_rnd+full_chroma_int:in_color_matrix=bt709`, png]);
  const posterOut = async (file, width, budget, q0) => {
    for (let q = q0; ; q -= 6) {
      await sharp(png).resize({ width }).webp({ quality: q, effort: 6 }).toFile(file);
      const s = statSync(file).size;
      if (s <= budget || q <= 40) { console.log(`  ${path.basename(file)}: ${width} px q${q} → ${kb(s)}`); return s; }
    }
  };
  res.poster = await posterOut(path.join(outDir, 'poster.webp'), 720, BUDGET.poster, 82);
  res.poster960 = await posterOut(path.join(outDir, 'poster-960.webp'), 540, BUDGET.poster960, 80);

  // 4. verify every output end to end
  let seconds;
  for (const k2 of ['mp4', 'small', 'webm']) {
    decodes(res[k2].file);
    const p = probe(res[k2].file);
    console.log(`  verify ${path.basename(res[k2].file)} ${p.width}x${p.height} ${p.codec} ${p.pixFmt} ${p.color} ${p.fps} fps ${p.seconds.toFixed(2)} s audio:${p.audio} ${res[k2].bytes} B decodes:ok`);
    if (p.audio) throw new Error('audio found');
    if (k2 === 'mp4') seconds = Math.round(p.seconds * 100) / 100;
  }

  // 5. Film entry (src/data/films.ts contract)
  const film = {
    id,
    label: spec.label,
    alt: spec.alt,
    seconds,
    size: [720, 1280],
    poster: `/films/${id}/poster.webp`,
    sources: [
      { src: `/films/${id}/${id}-1080.webm`, type: 'video/webm' },
      { src: `/films/${id}/${id}-720.mp4`, type: 'video/mp4', media: '(max-width: 760px)' },
      { src: `/films/${id}/${id}-1080.mp4`, type: 'video/mp4' },
    ],
  };
  for (const l of ['ko', 'en']) if (film.label[l].length > 40) throw new Error(`${id} label.${l} over 40 chars`);
  writeFileSync(path.join(repo, 'src', 'data', 'films', `${id}.json`), JSON.stringify(film, null, 2) + '\n');
  console.log(`  wrote src/data/films/${id}.json`);
  return { id, seconds, bytes: { mp4: res.mp4.bytes, small: res.small.bytes, webm: res.webm.bytes, poster: res.poster, poster960: res.poster960 } };
}

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(REELS);
const summary = [];
for (const n of names) {
  if (!REELS[n]) throw new Error('unknown reel ' + n);
  summary.push(await makeReel(n));
}
console.log(JSON.stringify(summary, null, 2));
