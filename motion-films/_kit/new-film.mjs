#!/usr/bin/env node
// Starts a new film project from the kit skeleton, then syncs the kit into it.
//
//   node motion-films/_kit/new-film.mjs <id> [--seconds 24] [--fps 30]      (run from the repo root)
//
// <id> is the FilmId from src/data/films.ts (ax-use, ax-rounds, magno-convert, magno-evac,
// magno-versions, p2200, talksensei). Creates motion-films/<id>/ with:
//   index.html              root composition: fonts + kit + gsap, one scene host
//   compositions/scene-1.html  a first scene: night ground, dreamsand dust, camera wrapper, steps
//   STORYBOARD.md           plan to fill in before building (frames, reads, timing)
//   film.json               label/alt in ko+en for src/data/films/<id>.json (encode.mjs --write-json)
//   assets/                 imported stills and snippets go here (import-photo.mjs / cut-clip.mjs)
// Refuses to overwrite an existing folder.

import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';

const argv = process.argv.slice(2);
const id = argv.find((a) => !a.startsWith('--'));
const num = (flag, d) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? Number(argv[i + 1]) : d;
};
const seconds = num('--seconds', 24);
const fps = num('--fps', 30);
if (!id || !/^[a-z0-9][a-z0-9-]*$/.test(id)) {
  console.error('usage: node motion-films/_kit/new-film.mjs <id> [--seconds 24] [--fps 30]   (id: lowercase letters, digits, hyphens)');
  process.exit(2);
}
if (seconds > 30) {
  console.error('films are at most 30 s');
  process.exit(2);
}
const dir = path.join(process.cwd(), 'motion-films', id);
if (existsSync(dir)) {
  console.error(`motion-films/${id} already exists`);
  process.exit(1);
}
mkdirSync(path.join(dir, 'compositions'), { recursive: true });
mkdirSync(path.join(dir, 'assets'), { recursive: true });

writeFileSync(
  path.join(dir, 'index.html'),
  `<!doctype html>
<html
  lang="ko"
  data-composition-variables='[
    {"id":"night","type":"color","label":"Ground","default":"#071235"},
    {"id":"gold","type":"color","label":"Accent","default":"#FFC23D"}
  ]'
>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <!-- kit: run \`node motion-films/_kit/sync.mjs ${id}\` from the repo root to (re)write assets/kit and assets/fonts -->
    <link rel="stylesheet" href="assets/fonts/fonts.css" />
    <link rel="stylesheet" href="assets/kit/kit.css" />
    <script src="assets/kit/gsap.min.js"></script>
    <script src="assets/kit/kit.js"></script>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${seconds}" data-width="1920" data-height="1080" data-fps="${fps}">
      <!-- one host per scene, back to back on track 1; host id = scene root's data-composition-id = timeline key -->
      <div
        id="scene-1"
        data-composition-id="scene-1"
        data-composition-src="compositions/scene-1.html"
        data-start="0"
        data-duration="${seconds}"
        data-track-index="1"
        data-track-kind="graphics"
        data-width="1920"
        data-height="1080"
      ></div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`,
);

writeFileSync(
  path.join(dir, 'compositions', 'scene-1.html'),
  `<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      overflow: hidden;
    }
    #s1-steps {
      left: 160px;
      top: 900px;
    }
  </style>

  <div id="root" data-composition-id="scene-1" data-width="1920" data-height="1080">
    <div class="kit-ground" id="s1-ground"></div>
    <div class="kit-dust" id="s1-dust"></div>
    <div class="kit-cam" id="s1-cam">
      <!-- devices go here: copy the phone / laptop markup from motion-films/README.md -->
      <div class="kit-steps" id="s1-steps">
        <div class="kit-steps__track"><div class="kit-steps__fill"></div></div>
        <div class="kit-step"><span class="kit-step__dot"></span><span class="kit-step__n">01</span></div>
        <div class="kit-step"><span class="kit-step__dot"></span><span class="kit-step__n">02</span></div>
        <div class="kit-step"><span class="kit-step__dot"></span><span class="kit-step__n">03</span></div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const D = ${seconds};
      const tl = gsap.timeline({ paused: true });
      KIT.dust(tl, "#s1-dust", { duration: D, seed: 7 });
      KIT.push(tl, "#s1-cam", { at: 0, duration: 1.8, from: { scale: 1.04 }, to: { scale: 1 }, ease: "power3.out" });
      KIT.steps(tl, "#s1-steps", [0.4, D * 0.4, D * 0.75]);
      window.__timelines["scene-1"] = tl;
    })();
  </script>
</template>
`,
);

writeFileSync(
  path.join(dir, 'STORYBOARD.md'),
  `---
format: 1920x1080
duration: ${seconds}s
message: "<one line: what the viewer understands after watching>"
arc: <e.g. open app → act → result>
audience: MAGNO clients, partners, investors and programme reviewers
mode: autonomous
---

<!-- Language-neutral: no sentences or captions in the film; numbers, step indices, icons and the
     real UI screenshots only. Silent. Frame 0 is the poster and the loop seam: put the key image
     on screen at 0 s and end close to it. Masking: CLAUDE.md "사람 표기", AX 목록.md hide list,
     2200 Instagram names, no hotel / person-named buildings, no user logs. -->

## Frame 1 — <title>

- status: outline
- src: compositions/scene-1.html
- duration: <n>s
- transition_in: cut
- scene: <one line, as a stranger would describe the frame>
- reads: <what is understood, in order, each with its window>
- sound: silence
- assets: <assets/… files and their vault sources>
`,
);

writeFileSync(
  path.join(dir, 'film.json'),
  JSON.stringify(
    {
      id,
      label: { ko: '', en: '' },
      alt: { ko: '', en: '' },
    },
    null,
    2,
  ) + '\n',
);

const r = spawnSync(process.execPath, [path.join('motion-films', '_kit', 'sync.mjs'), id], { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status ?? 1);
console.log(`new film: motion-films/${id}/ (${seconds}s @ ${fps}fps). Next: STORYBOARD.md, import assets, build scenes, then check.`);
