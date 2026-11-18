// Site font subsets. Run after a build whenever page text changes:
//
//   npm run build && node scripts/subset-fonts.mjs [--from dist]
//
// Collects every character used by the public pages (HTML text, attributes, captions and the
// strings in the page scripts), cuts Wanted Sans Variable and Commit Mono down to those glyphs,
// and writes them to src/styles/fonts/*.woff2 with a matching unicode-range in
// src/styles/fonts/site.css. fonts.css loads these after the full package faces, so the browser
// takes the small file for every character it covers and still falls back to the package's split
// files for any character added later. A stale subset costs an extra download, never a wrong glyph.
//
// Needs Python with fontTools (`pyftsubset`). Python's brotli module is not needed: the WOFF2
// container is written here with Node's own brotli (null transforms, which every decoder accepts).
import { execFileSync } from 'node:child_process';
import { brotliCompressSync, constants } from 'node:zlib';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const fromArg = process.argv.indexOf('--from');
const dist = path.resolve(root, fromArg > 0 ? process.argv[fromArg + 1] : 'dist');
const outDir = path.join(root, 'src/styles/fonts');

// ── 1. characters used by the public pages ─────────────────────────────────
const internal = /^(concept|world|dev)(\/|$)/; // internal check pages: not worth bytes for visitors
function htmlFiles(dir, rel = '') {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) {
      if (e.name !== '_astro' && !internal.test(r)) out.push(...htmlFiles(path.join(dir, e.name), r));
    } else if (e.name.endsWith('.html')) out.push(path.join(dir, e.name));
  }
  return out;
}
if (!existsSync(dist)) throw new Error(`no build at ${dist}: run npm run build first`);
let text = '';
for (const f of htmlFiles(dist)) text += readFileSync(f, 'utf8');
for (const f of readdirSync(path.join(dist, '_astro'))) {
  if (f.endsWith('.js') && !f.startsWith('engine')) text += readFileSync(path.join(dist, '_astro', f), 'utf8');
}
text = text
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/\\u([0-9a-f]{4})/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const used = new Set();
for (const ch of text) {
  const cp = ch.codePointAt(0);
  if (cp >= 0x20 && !(cp >= 0xd800 && cp <= 0xdfff)) used.add(cp);
}
// always: printable ASCII, Latin-1 punctuation and the marks the drawing notes use
for (let c = 0x20; c < 0x7f; c++) used.add(c);
for (const ch of '·×±°–—‘’“”…→←↑↓↗▽△▲▼•「」『』©™') used.add(ch.codePointAt(0));
const cps = [...used].sort((a, b) => a - b);

// ── 2. subset with fontTools ───────────────────────────────────────────────
const tmp = mkdtempSync(path.join(tmpdir(), 'subset-'));
const uniFile = path.join(tmp, 'unicodes.txt');
writeFileSync(uniFile, cps.map((c) => 'U+' + c.toString(16)).join(','));
const fonts = [
  {
    name: 'wanted-sans-site',
    src: 'node_modules/wanted-sans/fonts/variable/WantedSansVariable.ttf',
    family: 'Wanted Sans Variable',
    weight: '400 1000',
    // Chrome's default shaping features plus tabular figures (font-variant-numeric: tabular-nums)
    features: '--layout-features+=tnum',
  },
  {
    name: 'commit-mono-site',
    src: 'node_modules/@fontsource/commit-mono/files/commit-mono-latin-400-normal.woff',
    family: 'Commit Mono',
    weight: '400',
    features: '--layout-features+=tnum',
    // The package's own face has no unicode-range, so Hangul inside a mono note ("진행 중") made the
    // browser fetch the whole 48KB file only to find no glyph. Declare it here instead, limited to
    // the characters it really has (fonts.css no longer imports the package css).
    fallback: {
      file: 'node_modules/@fontsource/commit-mono/files/commit-mono-latin-400-normal.woff',
      url: '../../../node_modules/@fontsource/commit-mono/files/commit-mono-latin-400-normal.woff2',
    },
  },
];

// ── 3. WOFF2 container (null transforms) ───────────────────────────────────
function base128(n) {
  const bytes = [];
  do {
    bytes.unshift(n & 0x7f);
    n >>>= 7;
  } while (n > 0);
  for (let i = 0; i < bytes.length - 1; i++) bytes[i] |= 0x80;
  return bytes;
}
function toWoff2(sfnt) {
  const flavor = sfnt.readUInt32BE(0);
  const numTables = sfnt.readUInt16BE(4);
  const tables = [];
  for (let i = 0; i < numTables; i++) {
    const at = 12 + i * 16;
    tables.push({ tag: sfnt.toString('latin1', at, at + 4), offset: sfnt.readUInt32BE(at + 8), length: sfnt.readUInt32BE(at + 12) });
  }
  tables.sort((a, b) => (a.tag < b.tag ? -1 : 1));
  const dir = [];
  for (const t of tables) {
    // 63 = tag written out in full; transform version 3 is the null transform for glyf/loca, 0 for the rest
    dir.push(t.tag === 'glyf' || t.tag === 'loca' ? 0xff : 0x3f);
    for (let k = 0; k < 4; k++) dir.push(t.tag.charCodeAt(k));
    dir.push(...base128(t.length));
  }
  const data = Buffer.concat(tables.map((t) => sfnt.subarray(t.offset, t.offset + t.length)));
  const compressed = brotliCompressSync(data, {
    params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_FONT, [constants.BROTLI_PARAM_SIZE_HINT]: data.length },
  });
  const totalSfntSize = 12 + 16 * numTables + tables.reduce((s, t) => s + ((t.length + 3) & ~3), 0);
  const headerLen = 48;
  const unpadded = headerLen + dir.length + compressed.length;
  const length = (unpadded + 3) & ~3;
  const out = Buffer.alloc(length);
  out.writeUInt32BE(0x774f4632, 0); // 'wOF2'
  out.writeUInt32BE(flavor, 4);
  out.writeUInt32BE(length, 8);
  out.writeUInt16BE(numTables, 12);
  out.writeUInt16BE(0, 14);
  out.writeUInt32BE(totalSfntSize, 16);
  out.writeUInt32BE(compressed.length, 20);
  out.writeUInt16BE(1, 24); // font version (informational)
  out.writeUInt16BE(0, 26);
  // metadata and private blocks: none (offsets/lengths stay 0)
  Buffer.from(dir).copy(out, headerLen);
  compressed.copy(out, headerLen + dir.length);
  return out;
}

// ── 4. write fonts and css ─────────────────────────────────────────────────
const ranges = (list) => {
  const out = [];
  for (let i = 0; i < list.length; i++) {
    let j = i;
    while (j + 1 < list.length && list[j + 1] === list[j] + 1) j++;
    const a = list[i].toString(16);
    out.push(i === j ? `U+${a}` : `U+${a}-${list[j].toString(16)}`);
    i = j;
  }
  return out.join(', ');
};
let css = `/* Generated by scripts/subset-fonts.mjs from the built pages. Do not edit by hand. */\n`;
/** Code points a font file maps. */
const cmapOf = (file) =>
  execFileSync('python', ['-c', `from fontTools.ttLib import TTFont\nprint(",".join(str(c) for c in sorted(TTFont(r"${file}").getBestCmap())))`])
    .toString()
    .trim()
    .split(',')
    .filter(Boolean)
    .map(Number);
const face = (family, weight, url, list) =>
  `@font-face {\n  font-family: '${family}';\n  font-style: normal;\n  font-display: swap;\n  font-weight: ${weight};\n  src: url('${url}') format('woff2');\n  unicode-range: ${ranges(list)};\n}\n`;

for (const f of fonts) {
  // the whole file first (fallback), the subset after it: the last matching face wins
  if (f.fallback) css += face(f.family, f.weight, f.fallback.url, cmapOf(path.join(root, f.fallback.file)));
  const ttf = path.join(tmp, f.name + '.ttf');
  execFileSync('pyftsubset', [path.join(root, f.src), `--unicodes-file=${uniFile}`, f.features, '--no-hinting', `--output-file=${ttf}`].filter(Boolean), { stdio: 'inherit' });
  const sfnt = readFileSync(ttf);
  // the real coverage of this subset: characters the font has among those used
  const covered = cmapOf(ttf);
  const woff2 = toWoff2(sfnt);
  writeFileSync(path.join(outDir, f.name + '.woff2'), woff2);
  console.log(`${f.name}.woff2  ${(woff2.length / 1024).toFixed(1)}KB  ${covered.length} characters`);
  css += face(f.family, f.weight, `./${f.name}.woff2`, covered);
}
writeFileSync(path.join(outDir, 'site.css'), css);
rmSync(tmp, { recursive: true, force: true });
console.log(`${cps.length} characters in use; wrote src/styles/fonts/site.css`);
