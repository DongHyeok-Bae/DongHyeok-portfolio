// Site font subsets for 「밤의 편집」. Run after a build whenever page text changes:
//
//   npx astro build && node scripts/subset-fonts.mjs                 (or: npm run build && npm run fonts:subset)
//   node scripts/subset-fonts.mjs --from dist-test --out <dir>        another build folder / output folder
//   node scripts/subset-fonts.mjs --display headings                  Hahmlet gets display text only (the
//                                                                    default is all: see fonts.css)
//   node scripts/subset-fonts.mjs --strict-rfn                        see "Pretendard" below
//
// What it does
//   1. Collects the characters used by the public pages of both languages (dist/**/*.html, Korean at /
//      and English at /en/, without the internal /concept, /world, /dev pages) and the strings in the
//      page scripts (the 3D engine chunk is skipped).
//   2. For each family, picks the package files that hold those characters (fontsource ships every
//      family as unicode-range slices), cuts each down to the characters used, merges the slices into
//      one font (variable axes kept), and writes src/styles/fonts/<name>.woff2.
//   3. Writes src/styles/fonts/site.css with one @font-face per file whose unicode-range lists exactly
//      the characters the file holds. fonts.css loads it after the package faces, so the browser takes
//      the small file for those characters and still falls back to the package slices for anything
//      added later. A stale subset costs an extra download, never a wrong glyph.
//
// Families (all SIL OFL 1.1, package files only)
//   Hahmlet Variable     @fontsource-variable/hahmlet      display text only (headings, names, numerals:
//                                                          see DISPLAY below), wght 100–900
//   Pretendard Variable  pretendard (dist/public/variable/PretendardVariable.ttf, or the .woff2)
//                                                          every character, wght 45–920
//   Instrument Serif     @fontsource/instrument-serif      regular and italic, Latin
//   Geist Mono Variable  @fontsource-variable/geist-mono   Latin, digits, marks, wght 100–900
//
// Pretendard has the Reserved Font Name "Pretendard". A subset is a modified version, so the file is
// renamed (ptd-site-subset.woff2) and its internal names (name table IDs 1, 3, 4, 6, 16, 17, 21, 22, 25
// and the named instances) say "PTD Site Subset"; copyright, licence and trademark records are kept.
// The @font-face declares that renamed file under the CSS family 'Pretendard Variable', so it joins the
// package faces through unicode-range. With --strict-rfn the CSS family is 'PTD Site Subset' instead
// (then --font-sans in tokens.css must list 'PTD Site Subset' first).
//
// Needs Python 3 with fontTools (pyftsubset's library). Python's brotli module is not needed: WOFF2
// files are read and written here with Node's own brotli (reading reverses the WOFF2 glyf/loca/hmtx
// transforms; writing uses null transforms, which every decoder accepts).
import { execFileSync } from 'node:child_process';
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const flag = (name) => process.argv.includes(name);
const dist = path.resolve(root, arg('--from', 'dist'));
const outDir = path.resolve(root, arg('--out', 'src/styles/fonts'));
// 'all' since 2026-12-17: fonts.css no longer loads the package slices (197 @font-face rules inlined
// into every page made text layout about 2.4× slower), so the subsets must hold every character
const displayScope = arg('--display', 'all');
const strictRfn = flag('--strict-rfn');
const nm = (p) => path.join(root, 'node_modules', p);

// ── 1. characters used by the public pages ─────────────────────────────────
const internal = /^(en\/)?(concept|world|dev)(\.html$|\/|$)/;
function htmlFiles(dir, rel = '') {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (internal.test(r)) continue;
    if (e.isDirectory()) {
      if (e.name !== '_astro') out.push(...htmlFiles(path.join(dir, e.name), r));
    } else if (e.name.endsWith('.html')) out.push(path.join(dir, e.name));
  }
  return out;
}
const decodeEntities = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' })[e])
    .replace(/\\u([0-9a-f]{4})/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));

/** Code points of a text, printable only. */
function codepoints(text) {
  const set = new Set();
  for (const ch of decodeEntities(text)) {
    const cp = ch.codePointAt(0);
    if (cp >= 0x20 && !(cp >= 0xd800 && cp <= 0xdfff) && cp !== 0xfeff) set.add(cp);
  }
  return set;
}
const base = new Set();
// always: printable ASCII, Latin-1 punctuation, and the marks the annotations and decode effect use
for (let c = 0x20; c < 0x7f; c++) base.add(c);
for (const ch of '·×±°–—‘’“”…→←↑↓↗▽△▲▼•「」『』©™ ') base.add(ch.codePointAt(0));

/**
 * DISPLAY: the text set in Hahmlet. Headings, and elements whose class or data attributes mark
 * display text (names, titles, numerals, counters, decode/gather entrances). A character outside this
 * set still renders in Hahmlet from the package slices; it is just not in the small file.
 */
function displayText(source) {
  let out = '';
  const take = (re) => {
    for (const m of source.matchAll(re)) out += m[1].replace(/<[^>]+>/g, ' ') + ' ';
  };
  take(/<h[1-4]\b[^>]*>([\s\S]*?)<\/h[1-4]>/gi);
  const marked =
    /<(\w+)\b[^>]*(?:class="[^"]*\b(?:t-display|t-h1|t-h2|t-h3|title|name|display|numeral|figure|year|count|stat|headline)[\w-]*\b[^"]*"|data-(?:count|decode|gather)\b)[^>]*>([\s\S]*?)<\/\1>/gi;
  for (const m of source.matchAll(marked)) out += m[2].replace(/<[^>]+>/g, ' ') + ' ';
  return out;
}
/** Characters used by the built pages: all of them, and those in display text (Hahmlet). */
function collect() {
  if (!existsSync(dist)) throw new Error(`no build at ${dist}: run a build first (npx astro build)`);
  const pages = htmlFiles(dist);
  let html = '';
  for (const f of pages) html += readFileSync(f, 'utf8') + '\n';
  let scripts = '';
  const astroDir = path.join(dist, '_astro');
  if (existsSync(astroDir)) {
    for (const f of readdirSync(astroDir)) {
      if (f.endsWith('.js') && !/^(engine|three)/.test(f)) scripts += readFileSync(path.join(astroDir, f), 'utf8');
    }
  }

  const used = new Set([...base, ...codepoints(html.replace(/<style[\s\S]*?<\/style>/g, '')), ...codepoints(scripts)]);

  const display =
    displayScope === 'all' ? used : new Set([...base, ...codepoints(displayText(html.replace(/<style[\s\S]*?<\/style>/g, '')))]);

  return { pages, used, display };
}

// ── 2. WOFF2 → SFNT (reverses the glyf / loca / hmtx transforms) ────────────
const KNOWN_TAGS = ['cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm', 'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern', 'LTSH', 'PCLT', 'VDMX', 'vhea', 'vmtx', 'BASE', 'GDEF', 'GPOS', 'GSUB', 'EBSC', 'JSTF', 'MATH', 'CBDT', 'CBLC', 'COLR', 'CPAL', 'SVG ', 'sbix', 'acnt', 'avar', 'bdat', 'bloc', 'bsln', 'cvar', 'fdsc', 'feat', 'fmtx', 'fvar', 'gvar', 'hsty', 'just', 'lcar', 'mort', 'morx', 'opbd', 'prop', 'trak', 'Zapf', 'Silf', 'Glat', 'Gloc', 'Feat', 'Sill'];

function readBase128(buf, pos) {
  let v = 0;
  for (let i = 0; i < 5; i++) {
    const b = buf[pos.i++];
    if (i === 0 && b === 0x80) throw new Error('woff2: bad UIntBase128');
    v = v * 128 + (b & 0x7f);
    if (!(b & 0x80)) return v;
  }
  throw new Error('woff2: UIntBase128 too long');
}
function read255(buf, pos) {
  const c = buf[pos.i++];
  if (c === 253) {
    const v = buf.readUInt16BE(pos.i);
    pos.i += 2;
    return v;
  }
  if (c === 255) return buf[pos.i++] + 253;
  if (c === 254) return buf[pos.i++] + 506;
  return c;
}

function decodeGlyf(data) {
  let p = 0;
  const u16 = () => ((p += 2), data.readUInt16BE(p - 2));
  const u32 = () => ((p += 4), data.readUInt32BE(p - 4));
  u16(); // reserved
  const optionFlags = u16();
  const numGlyphs = u16();
  const indexFormat = u16();
  const sizes = Array.from({ length: 7 }, u32);
  const streams = sizes.map((n) => {
    const s = data.subarray(p, p + n);
    p += n;
    return s;
  });
  const [nContourS, nPointsS, flagS, glyphS, compositeS, bboxS, instrS] = streams;
  const overlap = optionFlags & 1 ? data.subarray(p, p + ((numGlyphs + 7) >> 3)) : null;
  const bitmapLen = ((numGlyphs + 31) >> 5) << 2;
  const bboxBitmap = bboxS.subarray(0, bitmapLen);
  const pts = { i: 0 };
  const glyphPos = { i: 0 };
  let flagPos = 0;
  let compPos = 0;
  let bboxPos = bitmapLen;
  let instrPos = 0;
  const glyphs = [];
  const xMins = new Array(numGlyphs).fill(0);
  const bit = (bm, i) => (bm[i >> 3] & (0x80 >> (i & 7))) !== 0;

  for (let g = 0; g < numGlyphs; g++) {
    const nContours = nContourS.readInt16BE(g * 2);
    const explicitBox = bit(bboxBitmap, g);
    let box = null;
    if (explicitBox) {
      box = [0, 1, 2, 3].map((k) => bboxS.readInt16BE(bboxPos + k * 2));
      bboxPos += 8;
    }
    if (nContours === 0) {
      glyphs.push(Buffer.alloc(0));
      continue;
    }
    if (nContours > 0) {
      const endPts = [];
      let total = 0;
      for (let c = 0; c < nContours; c++) {
        total += read255(nPointsS, pts);
        endPts.push(total - 1);
      }
      const on = new Array(total);
      const xs = new Array(total);
      const ys = new Array(total);
      let x = 0;
      let y = 0;
      const withSign = (f, v) => (f & 1 ? v : -v);
      for (let k = 0; k < total; k++) {
        const raw = flagS[flagPos++];
        on[k] = !(raw >> 7);
        const f = raw & 0x7f;
        const i = glyphPos.i;
        let dx;
        let dy;
        let n;
        if (f < 10) {
          dx = 0;
          dy = withSign(f, ((f & 14) << 7) + glyphS[i]);
          n = 1;
        } else if (f < 20) {
          dx = withSign(f, (((f - 10) & 14) << 7) + glyphS[i]);
          dy = 0;
          n = 1;
        } else if (f < 84) {
          const b0 = f - 20;
          const b1 = glyphS[i];
          dx = withSign(f, 1 + (b0 & 0x30) + (b1 >> 4));
          dy = withSign(f >> 1, 1 + ((b0 & 0x0c) << 2) + (b1 & 0x0f));
          n = 1;
        } else if (f < 120) {
          const b0 = f - 84;
          dx = withSign(f, 1 + (Math.floor(b0 / 12) << 8) + glyphS[i]);
          dy = withSign(f >> 1, 1 + (((b0 % 12) >> 2) << 8) + glyphS[i + 1]);
          n = 2;
        } else if (f < 124) {
          const b2 = glyphS[i + 1];
          dx = withSign(f, (glyphS[i] << 4) + (b2 >> 4));
          dy = withSign(f >> 1, ((b2 & 0x0f) << 8) + glyphS[i + 2]);
          n = 3;
        } else {
          dx = withSign(f, (glyphS[i] << 8) + glyphS[i + 1]);
          dy = withSign(f >> 1, (glyphS[i + 2] << 8) + glyphS[i + 3]);
          n = 4;
        }
        glyphPos.i += n;
        x += dx;
        y += dy;
        xs[k] = x;
        ys[k] = y;
      }
      const instrLen = read255(glyphS, glyphPos);
      const instr = instrS.subarray(instrPos, instrPos + instrLen);
      instrPos += instrLen;
      if (!box) box = total ? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] : [0, 0, 0, 0];
      xMins[g] = box[0];
      // plain TrueType simple glyph (no flag repeats; fontTools re-packs it later)
      const flagsOut = [];
      const xb = [];
      const yb = [];
      let px = 0;
      let py = 0;
      for (let k = 0; k < total; k++) {
        let fl = on[k] ? 1 : 0;
        if (k === 0 && overlap && bit(overlap, g)) fl |= 0x40;
        const ddx = xs[k] - px;
        const ddy = ys[k] - py;
        px = xs[k];
        py = ys[k];
        if (ddx === 0) fl |= 0x10;
        else if (ddx > -256 && ddx < 256) {
          fl |= 0x02 | (ddx > 0 ? 0x10 : 0);
          xb.push(Math.abs(ddx));
        } else xb.push((ddx >> 8) & 0xff, ddx & 0xff);
        if (ddy === 0) fl |= 0x20;
        else if (ddy > -256 && ddy < 256) {
          fl |= 0x04 | (ddy > 0 ? 0x20 : 0);
          yb.push(Math.abs(ddy));
        } else yb.push((ddy >> 8) & 0xff, ddy & 0xff);
        flagsOut.push(fl);
      }
      const head = Buffer.alloc(10 + nContours * 2 + 2);
      head.writeInt16BE(nContours, 0);
      box.forEach((v, k) => head.writeInt16BE(v, 2 + k * 2));
      endPts.forEach((v, k) => head.writeUInt16BE(v, 10 + k * 2));
      head.writeUInt16BE(instrLen, 10 + nContours * 2);
      glyphs.push(Buffer.concat([head, instr, Buffer.from(flagsOut), Buffer.from(xb), Buffer.from(yb)]));
    } else {
      // composite: component records come from the composite stream as they are
      const start = compPos;
      let more = true;
      let haveInstr = false;
      while (more) {
        const fl = compositeS.readUInt16BE(compPos);
        compPos += 4 + (fl & 0x0001 ? 4 : 2);
        if (fl & 0x0008) compPos += 2;
        else if (fl & 0x0040) compPos += 4;
        else if (fl & 0x0080) compPos += 8;
        if (fl & 0x0100) haveInstr = true;
        more = (fl & 0x0020) !== 0;
      }
      const comp = compositeS.subarray(start, compPos);
      const parts = [];
      const head = Buffer.alloc(10);
      head.writeInt16BE(-1, 0);
      (box ?? [0, 0, 0, 0]).forEach((v, k) => head.writeInt16BE(v, 2 + k * 2));
      xMins[g] = box ? box[0] : 0;
      parts.push(head, comp);
      if (haveInstr) {
        const instrLen = read255(glyphS, glyphPos);
        const len = Buffer.alloc(2);
        len.writeUInt16BE(instrLen);
        parts.push(len, instrS.subarray(instrPos, instrPos + instrLen));
        instrPos += instrLen;
      }
      glyphs.push(Buffer.concat(parts));
    }
  }
  // glyf + loca
  const pad = (b) => (b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4))]) : b);
  const padded = glyphs.map(pad);
  const glyf = Buffer.concat(padded);
  const loca = Buffer.alloc((numGlyphs + 1) * (indexFormat ? 4 : 2));
  let off = 0;
  for (let g = 0; g <= numGlyphs; g++) {
    if (indexFormat) loca.writeUInt32BE(off, g * 4);
    else loca.writeUInt16BE(off >> 1, g * 2);
    if (g < numGlyphs) off += padded[g].length;
  }
  return { glyf, loca, xMins, indexFormat };
}

function decodeHmtx(data, hhea, maxp, xMins) {
  const flags = data[0];
  let p = 1;
  const numH = hhea.readUInt16BE(34);
  const numGlyphs = maxp.readUInt16BE(4);
  const adv = [];
  for (let i = 0; i < numH; i++) (adv.push(data.readUInt16BE(p)), (p += 2));
  const lsb = [];
  for (let i = 0; i < numH; i++) {
    if (flags & 1) lsb.push(xMins[i]);
    else (lsb.push(data.readInt16BE(p)), (p += 2));
  }
  for (let i = numH; i < numGlyphs; i++) {
    if (flags & 2) lsb.push(xMins[i]);
    else (lsb.push(data.readInt16BE(p)), (p += 2));
  }
  const out = Buffer.alloc(numH * 4 + (numGlyphs - numH) * 2);
  let o = 0;
  for (let i = 0; i < numGlyphs; i++) {
    if (i < numH) (out.writeUInt16BE(adv[i], o), (o += 2));
    out.writeInt16BE(lsb[i], o);
    o += 2;
  }
  return out;
}

const checksum = (b) => {
  let sum = 0;
  const padded = b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4))]) : b;
  for (let i = 0; i < padded.length; i += 4) sum = (sum + padded.readUInt32BE(i)) >>> 0;
  return sum;
};

function buildSfnt(flavor, tables) {
  const tags = [...tables.keys()].sort();
  const n = tags.length;
  const entrySelector = Math.floor(Math.log2(n));
  const searchRange = 2 ** entrySelector * 16;
  const header = Buffer.alloc(12 + n * 16);
  header.writeUInt32BE(flavor, 0);
  header.writeUInt16BE(n, 4);
  header.writeUInt16BE(searchRange, 6);
  header.writeUInt16BE(entrySelector, 8);
  header.writeUInt16BE(n * 16 - searchRange, 10);
  const head = tables.get('head');
  if (head) head.writeUInt32BE(0, 8); // checkSumAdjustment, set below
  let offset = header.length;
  const bodies = [];
  tags.forEach((tag, k) => {
    const data = tables.get(tag);
    const at = 12 + k * 16;
    header.write(tag, at, 'latin1');
    header.writeUInt32BE(checksum(data), at + 4);
    header.writeUInt32BE(offset, at + 8);
    header.writeUInt32BE(data.length, at + 12);
    const padded = data.length % 4 ? Buffer.concat([data, Buffer.alloc(4 - (data.length % 4))]) : data;
    bodies.push(padded);
    offset += padded.length;
  });
  const font = Buffer.concat([header, ...bodies]);
  if (head) {
    const headAt = header.length + bodies.slice(0, tags.indexOf('head')).reduce((s, b) => s + b.length, 0);
    font.writeUInt32BE((0xb1b0afba - checksum(font)) >>> 0, headAt + 8);
  }
  return font;
}

/** WOFF2 file → TrueType/OpenType bytes. */
export function woff2ToSfnt(buf) {
  if (buf.readUInt32BE(0) !== 0x774f4632) throw new Error('not a WOFF2 file');
  const flavor = buf.readUInt32BE(4);
  if (flavor === 0x74746366) throw new Error('woff2: font collections are not supported');
  const numTables = buf.readUInt16BE(12);
  const totalCompressed = buf.readUInt32BE(20);
  const pos = { i: 48 };
  const entries = [];
  for (let t = 0; t < numTables; t++) {
    const fl = buf[pos.i++];
    const tag = (fl & 0x3f) === 63 ? buf.toString('latin1', pos.i, (pos.i += 4)) : KNOWN_TAGS[fl & 0x3f];
    const version = fl >> 6;
    const origLength = readBase128(buf, pos);
    const transformed = tag === 'glyf' || tag === 'loca' ? version === 0 : version !== 0;
    const length = transformed ? readBase128(buf, pos) : origLength;
    entries.push({ tag, transformed, length });
  }
  const data = brotliDecompressSync(buf.subarray(pos.i, pos.i + totalCompressed));
  let off = 0;
  for (const e of entries) {
    e.data = data.subarray(off, off + e.length);
    off += e.length;
  }
  const byTag = Object.fromEntries(entries.map((e) => [e.tag, e]));
  const tables = new Map();
  for (const e of entries) if (!e.transformed) tables.set(e.tag, Buffer.from(e.data));
  let xMins = null;
  if (byTag.glyf?.transformed) {
    const g = decodeGlyf(byTag.glyf.data);
    tables.set('glyf', g.glyf);
    tables.set('loca', g.loca);
    xMins = g.xMins;
    tables.get('head')?.writeInt16BE(g.indexFormat, 50);
  }
  if (byTag.hmtx?.transformed) {
    if (!xMins) throw new Error('woff2: transformed hmtx needs a transformed glyf');
    tables.set('hmtx', decodeHmtx(byTag.hmtx.data, tables.get('hhea'), tables.get('maxp'), xMins));
  }
  return buildSfnt(flavor, tables);
}

// ── 3. SFNT → WOFF2 (null transforms) ──────────────────────────────────────
function base128(n) {
  const bytes = [];
  do {
    bytes.unshift(n & 0x7f);
    n >>>= 7;
  } while (n > 0);
  for (let i = 0; i < bytes.length - 1; i++) bytes[i] |= 0x80;
  return bytes;
}
export function toWoff2(sfnt) {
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
  out.writeUInt16BE(1, 24);
  out.writeUInt16BE(0, 26);
  Buffer.from(dir).copy(out, headerLen);
  compressed.copy(out, headerLen + dir.length);
  return out;
}

// ── 4. subset + merge (Python fontTools) ───────────────────────────────────
const PY = String.raw`
import json, sys
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._c_m_a_p import CmapSubtable
from fontTools import subset

job = json.load(open(sys.argv[1], encoding='utf-8'))
want_all = set(job['unicodes'])

def cut(path):
    f = TTFont(path)
    have = set((f.getBestCmap() or {}).keys())
    want = have & want_all
    if not want:
        return None
    o = subset.Options()
    o.layout_features = list(o.layout_features) + ['tnum', 'case', 'zero']
    o.hinting = False
    o.notdef_outline = True
    o.name_IDs = ['*']
    o.name_languages = ['*']
    o.name_legacy = True
    o.drop_tables = list(o.drop_tables) + ['DSIG']
    s = subset.Subsetter(o)
    s.populate(unicodes=want)
    s.subset(f)
    return f

def merge(parts):
    base = parts[0]
    if len(parts) == 1:
        return base
    # tables indexed by glyph id that cannot follow new glyphs: drop (browsers fall back to gvar
    # phantom points for advance variations)
    for tag in ('HVAR', 'VVAR', 'hdmx', 'LTSH', 'VDMX', 'kern'):
        if tag in base:
            del base[tag]
    order = list(base.getGlyphOrder())
    names = set(order)
    cmap = dict(base.getBestCmap() or {})
    glyf = base['glyf']
    hmtx = base['hmtx']
    gvar = base['gvar'] if 'gvar' in base else None
    for f in parts[1:]:
        fglyf = f['glyf']
        fh = f['hmtx']
        fgvar = f['gvar'] if 'gvar' in f else None
        ren = {'.notdef': '.notdef'}
        for g in f.getGlyphOrder():
            if g == '.notdef':
                continue
            new, i = g, 1
            while new in names:
                new = '%s.m%d' % (g, i)
                i += 1
            names.add(new)
            ren[g] = new
            order.append(new)
        for g, new in ren.items():
            if g == '.notdef':
                continue
            glyph = fglyf[g]
            if glyph.isComposite():
                for c in glyph.components:
                    c.glyphName = ren[c.glyphName]
            glyf.glyphs[new] = glyph
            hmtx.metrics[new] = fh.metrics[g]
            if gvar is not None:
                gvar.variations[new] = (fgvar.variations.get(g, []) if fgvar is not None else [])
        for cp, g in (f.getBestCmap() or {}).items():
            cmap.setdefault(cp, ren[g])
    base.setGlyphOrder(order)
    glyf.glyphOrder = order
    tables = []
    bmp = {cp: g for cp, g in cmap.items() if cp <= 0xFFFF}
    for st in base['cmap'].tables:
        if st.format in (0, 4, 6, 12) and st.isUnicode():
            st.cmap = dict(cmap) if st.format == 12 else dict(bmp)
    if max(cmap) > 0xFFFF and not any(st.format == 12 for st in base['cmap'].tables):
        st = CmapSubtable.newSubtable(12)
        st.platformID, st.platEncID, st.language, st.cmap = 3, 10, 0, dict(cmap)
        base['cmap'].tables.append(st)
    base['post'].formatType = 3.0
    base['maxp'].numGlyphs = len(order)
    return base

parts = [p for p in (cut(x) for x in job['inputs']) if p is not None]
if not parts:
    print(json.dumps({'covered': []}))
    sys.exit(0)
font = merge(parts)

ren = job.get('rename')
if ren:
    keep = {0, 7, 8, 9, 10, 11, 12, 13, 14}
    for rec in font['name'].names:
        if rec.nameID in keep:
            continue
        s = rec.toUnicode()
        if ren['from'] in s:
            ps = rec.nameID in (6, 25) or ' ' not in s and rec.nameID > 255 and '-' in s
            rec.string = s.replace(ren['from'], ren['ps'] if ps else ren['to'])

cm = font.getBestCmap() or {}
if 'OS/2' in font and cm:
    os2 = font['OS/2']
    os2.usFirstCharIndex = min(min(cm), 0xFFFF)
    os2.usLastCharIndex = min(max(cm), 0xFFFF)
    try:
        os2.recalcUnicodeRanges(font)
    except Exception:
        pass
font.save(job['out'])
print(json.dumps({'covered': sorted(cm)}))
`;

// ── 5. families ────────────────────────────────────────────────────────────
/** Slices of a fontsource CSS file: [{ file, ranges: [[from, to], …] }]. */
function fontsourceSlices(cssFile) {
  const css = readFileSync(nm(cssFile), 'utf8');
  const dir = path.dirname(nm(cssFile));
  const out = [];
  for (const block of css.matchAll(/@font-face\s*{([\s\S]*?)}/g)) {
    const src = block[1].match(/url\(\.?\/?([^)]+?\.woff2)\)/);
    const range = block[1].match(/unicode-range:\s*([^;]+);/);
    if (!src) continue;
    const ranges = range
      ? range[1].split(',').map((r) => {
          const [a, b] = r.trim().replace(/^U\+/i, '').split('-');
          if (a.includes('?')) return [parseInt(a.replace(/\?/g, '0'), 16), parseInt(a.replace(/\?/g, 'f'), 16)];
          return [parseInt(a, 16), parseInt(b ?? a, 16)];
        })
      : null;
    out.push({ file: path.join(dir, src[1]), ranges });
  }
  return out;
}
const hits = (slice, set) => !slice.ranges || [...set].some((cp) => slice.ranges.some(([a, b]) => cp >= a && cp <= b));

const pretendardTtf = nm('pretendard/dist/public/variable/PretendardVariable.ttf');
const familiesFor = ({ used, display }) => [
  {
    name: 'hahmlet-site',
    family: 'Hahmlet Variable',
    weight: '100 900',
    style: 'normal',
    chars: display,
    slices: () => fontsourceSlices('@fontsource-variable/hahmlet/wght.css'),
  },
  {
    name: 'ptd-site-subset',
    family: strictRfn ? 'PTD Site Subset' : 'Pretendard Variable',
    weight: '45 920',
    style: 'normal',
    chars: used,
    rename: { from: 'Pretendard', to: 'PTD Site Subset', ps: 'PTDSiteSubset' },
    slices: () => [{ file: existsSync(pretendardTtf) ? pretendardTtf : nm('pretendard/dist/web/variable/woff2/PretendardVariable.woff2'), ranges: null }],
  },
  {
    name: 'instrument-serif-site',
    family: 'Instrument Serif',
    weight: '400',
    style: 'normal',
    chars: used,
    slices: () => [...fontsourceSlices('@fontsource/instrument-serif/latin-400.css'), ...fontsourceSlices('@fontsource/instrument-serif/latin-ext-400.css')],
  },
  {
    name: 'instrument-serif-italic-site',
    family: 'Instrument Serif',
    weight: '400',
    style: 'italic',
    chars: used,
    slices: () => [
      ...fontsourceSlices('@fontsource/instrument-serif/latin-400-italic.css'),
      ...fontsourceSlices('@fontsource/instrument-serif/latin-ext-400-italic.css'),
    ],
  },
  {
    name: 'geist-mono-site',
    family: 'Geist Mono Variable',
    weight: '100 900',
    style: 'normal',
    chars: used,
    slices: () => fontsourceSlices('@fontsource-variable/geist-mono/wght.css'),
  },
];

// ── 6. run ─────────────────────────────────────────────────────────────────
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
const face = (f, url, list) =>
  `@font-face {\n  font-family: '${f.family}';\n  font-style: ${f.style};\n  font-display: swap;\n  font-weight: ${f.weight};\n  src: url('${url}') format('woff2');\n  unicode-range: ${ranges(list)};\n}\n`;

function main() {
const { pages, used, display } = collect();
const families = familiesFor({ used, display });
const tmp = mkdtempSync(path.join(tmpdir(), 'subset-'));
mkdirSync(outDir, { recursive: true });
const pyFile = path.join(tmp, 'cut_and_merge.py');
writeFileSync(pyFile, PY);
let css = `/* Generated by scripts/subset-fonts.mjs from the built pages (ko + en). Do not edit by hand. */\n`;
try {
  for (const f of families) {
    const chars = [...f.chars].sort((a, b) => a - b);
    const chosen = f.slices().filter((s) => hits(s, f.chars));
    // the Latin slice first: its layout features (kerning, tnum) are the ones kept
    chosen.sort((a, b) => (a.ranges?.[0]?.[0] ?? 0) - (b.ranges?.[0]?.[0] ?? 0));
    const inputs = chosen.map((s, k) => {
      if (!s.file.endsWith('.woff2')) return s.file;
      const ttf = path.join(tmp, `${f.name}-${k}.ttf`);
      writeFileSync(ttf, woff2ToSfnt(readFileSync(s.file)));
      return ttf;
    });
    const job = path.join(tmp, `${f.name}.json`);
    const outTtf = path.join(tmp, `${f.name}.ttf`);
    writeFileSync(job, JSON.stringify({ inputs, unicodes: chars, out: outTtf, rename: f.rename ?? null }));
    const result = JSON.parse(execFileSync('python', ['-I', pyFile, job], { maxBuffer: 64 * 1024 * 1024 }).toString().trim().split('\n').pop());
    if (!result.covered.length) {
      console.log(`${f.name}: no characters in use, skipped`);
      continue;
    }
    const woff2 = toWoff2(readFileSync(outTtf));
    writeFileSync(path.join(outDir, `${f.name}.woff2`), woff2);
    console.log(`${f.name}.woff2  ${(woff2.length / 1024).toFixed(1)}KB  ${result.covered.length} characters from ${chosen.length} file(s)`);
    css += face(f, `./${f.name}.woff2`, result.covered);
  }
  writeFileSync(path.join(outDir, 'site.css'), css);
  console.log(`${pages.length} pages, ${used.size} characters in use (${display.size} in display text); wrote ${path.relative(root, path.join(outDir, 'site.css'))}`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
}

// run when called as a script (the WOFF2 helpers above can be imported without running it)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
