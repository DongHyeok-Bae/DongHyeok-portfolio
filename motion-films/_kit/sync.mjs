#!/usr/bin/env node
// Copies the film kit into one or more film projects (HyperFrames only serves files inside a project).
//
//   node motion-films/_kit/sync.mjs <film> [<film> …]      (run from the repo root; <film> = folder name
//                                                         under motion-films/, e.g. ax-use or _sample)
//   node motion-films/_kit/sync.mjs --all                 every film folder that has an index.html
//
// Writes, inside <film>/assets/ (both folders are build outputs, ignored by git; never edit them):
//   kit/kit.css, kit/kit.js        from motion-films/_kit/
//   kit/gsap.min.js                from node_modules/gsap (no CDN at render time)
//   fonts/fonts.css                @font-face for Hahmlet Variable, Pretendard Variable, Geist Mono Variable
//   fonts/**.woff2, fonts/licenses from node_modules (all SIL OFL 1.1)
// Safe to run again at any time; it overwrites only those two folders.

import { cp, mkdir, readFile, readdir, rm, writeFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const repo = process.cwd();
const films = path.join(repo, 'motion-films');
const kit = path.join(films, '_kit');
const nm = path.join(repo, 'node_modules');

if (!existsSync(kit) || !existsSync(nm)) {
  console.error('run from the repo root (motion-films/_kit and node_modules must exist)');
  process.exit(2);
}

let targets = process.argv.slice(2);
if (targets.includes('--all')) {
  targets = (await readdir(films, { withFileTypes: true }))
    .filter((d) => d.isDirectory() && d.name !== '_kit' && existsSync(path.join(films, d.name, 'index.html')))
    .map((d) => d.name);
}
if (!targets.length) {
  console.error('usage: node motion-films/_kit/sync.mjs <film> [<film> …] | --all');
  process.exit(2);
}

/** Rewrite one fontsource CSS file: keep normal-style faces, point src at our copied files. */
function rewriteFontsource(css, subdir, keep = () => true) {
  const blocks = css.match(/@font-face\s*{[^}]*}/g) ?? [];
  const files = [];
  const out = [];
  for (const block of blocks) {
    if (!/font-style:\s*normal/.test(block)) continue;
    const m = block.match(/url\(\.\/files\/([^)]+\.woff2)\)/);
    if (!m || !keep(m[1])) continue;
    files.push(m[1]);
    out.push(block.replace(/url\(\.\/files\/([^)]+\.woff2)\)/, `url('${subdir}/$1')`).replace(/font-display:\s*swap;/, 'font-display: block;'));
  }
  return { css: out.join('\n'), files };
}

const hahmletCss = await readFile(path.join(nm, '@fontsource-variable/hahmlet/wght.css'), 'utf8');
const geistCss = await readFile(path.join(nm, '@fontsource-variable/geist-mono/wght.css'), 'utf8');
const hahmlet = rewriteFontsource(hahmletCss, 'hahmlet');
const geist = rewriteFontsource(geistCss, 'geist-mono', (f) => /-(latin|latin-ext|symbols2)-wght-normal/.test(f));
const pretendardFile = path.join(nm, 'pretendard/dist/web/variable/woff2/PretendardVariable.woff2');

const fontsCss = `/* Written by motion-films/_kit/sync.mjs — do not edit. All faces SIL OFL 1.1 (see licenses/). */
/* Hahmlet (display, numerals): @fontsource-variable/hahmlet, unicode-range slices */
${hahmlet.css}

/* Pretendard (body, UI): pretendard, full variable file */
@font-face {
  font-family: 'Pretendard Variable';
  font-style: normal;
  font-display: block;
  font-weight: 45 920;
  src: url('PretendardVariable.woff2') format('woff2-variations');
}

/* Geist Mono (indices, counters): @fontsource-variable/geist-mono, latin + latin-ext + symbols */
${geist.css}
`;

const licenses = [
  ['@fontsource-variable/hahmlet/LICENSE', 'OFL-hahmlet.txt'],
  ['pretendard/dist/LICENSE.txt', 'OFL-pretendard.txt'],
  ['@fontsource-variable/geist-mono/LICENSE', 'OFL-geist-mono.txt'],
];

for (const name of targets) {
  const film = path.join(films, name);
  if (!existsSync(film) || !(await stat(film)).isDirectory()) {
    console.error(`no such film folder: motion-films/${name}`);
    process.exitCode = 1;
    continue;
  }
  const kitOut = path.join(film, 'assets', 'kit');
  const fontOut = path.join(film, 'assets', 'fonts');
  await rm(kitOut, { recursive: true, force: true });
  await rm(fontOut, { recursive: true, force: true });
  await mkdir(kitOut, { recursive: true });
  await mkdir(path.join(fontOut, 'hahmlet'), { recursive: true });
  await mkdir(path.join(fontOut, 'geist-mono'), { recursive: true });
  await mkdir(path.join(fontOut, 'licenses'), { recursive: true });

  await cp(path.join(kit, 'kit.css'), path.join(kitOut, 'kit.css'));
  await cp(path.join(kit, 'kit.js'), path.join(kitOut, 'kit.js'));
  await cp(path.join(nm, 'gsap/dist/gsap.min.js'), path.join(kitOut, 'gsap.min.js'));

  for (const f of hahmlet.files) await cp(path.join(nm, '@fontsource-variable/hahmlet/files', f), path.join(fontOut, 'hahmlet', f));
  for (const f of geist.files) await cp(path.join(nm, '@fontsource-variable/geist-mono/files', f), path.join(fontOut, 'geist-mono', f));
  await cp(pretendardFile, path.join(fontOut, 'PretendardVariable.woff2'));
  for (const [src, dst] of licenses) {
    const p = path.join(nm, src);
    if (existsSync(p)) await cp(p, path.join(fontOut, 'licenses', dst));
  }
  await writeFile(path.join(fontOut, 'fonts.css'), fontsCss);
  console.log(`synced kit → motion-films/${name}/assets/{kit,fonts} (${hahmlet.files.length} Hahmlet slices, ${geist.files.length} Geist Mono, Pretendard)`);
}
