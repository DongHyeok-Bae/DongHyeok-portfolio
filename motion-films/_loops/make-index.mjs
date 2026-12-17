#!/usr/bin/env node
// Writes motion-films/<id>/index.html for a loop: the film kit, a canvas of <w>×<h>, one scene host.
//
//   node motion-films/_loops/make-index.mjs <id> <w> <h> <seconds> [scene-file-stem]   (repo root)
//
// The kit's kit.css fixes html/body at 1920×1080; loops are 1280×720 (16:9) or 720×1280 (9:16), so the
// page size is overridden right after the kit. The scene lives in compositions/<stem>.html (default "loop").
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const [id, w, h, s, stem = 'loop'] = process.argv.slice(2);
if (!id || !w || !h || !s) {
  console.error('usage: node motion-films/_loops/make-index.mjs <id> <w> <h> <seconds> [stem]');
  process.exit(2);
}
const html = `<!doctype html>
<html
  lang="ko"
  data-composition-variables='[
    {"id":"night","type":"color","label":"Ground","default":"#071235"},
    {"id":"gold","type":"color","label":"Accent","default":"#FFC23D"}
  ]'
>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${w}, height=${h}" />
    <!-- kit: run \`node motion-films/_kit/sync.mjs ${id}\` from the repo root to (re)write assets/kit and assets/fonts -->
    <link rel="stylesheet" href="assets/fonts/fonts.css" />
    <link rel="stylesheet" href="assets/kit/kit.css" />
    <style>
      html,
      body {
        width: ${w}px;
        height: ${h}px;
      }
    </style>
    <script src="assets/kit/gsap.min.js"></script>
    <script src="assets/kit/kit.js"></script>
    <script src="assets/loopkit.js"></script>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${s}" data-width="${w}" data-height="${h}" data-fps="30">
      <div
        id="${stem}"
        data-composition-id="${stem}"
        data-composition-src="compositions/${stem}.html"
        data-start="0"
        data-duration="${s}"
        data-track-index="1"
        data-track-kind="graphics"
        data-width="${w}"
        data-height="${h}"
      ></div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
writeFileSync(path.join('motion-films', id, 'index.html'), html);
console.log(`motion-films/${id}/index.html  ${w}×${h}  ${s}s  scene compositions/${stem}.html`);
