#!/usr/bin/env node
// Renders one loop to PNG frames with `hyperframes snapshot` (render route B: FFprobe is missing on this machine).
//
//   node motion-films/_loops/render-loop.mjs <id> [--fps 30] [--from 0] [--to <root data-duration>] [--keep]   (repo root)
//
// Frames go to E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/frames (cleared first unless --keep).
// Uses the skill's runner (.claude/skills/hyperframes/scripts/plugin-cli.mjs, CLI 0.10.46), telemetry off,
// ffmpeg-static for HYPERFRAMES_FFMPEG_PATH. Then: node motion-films/_loops/encode-loop.mjs <id> --frames <dir> --fps 30
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const repo = process.cwd();
const require = createRequire(path.join(repo, 'package.json'));
const argv = process.argv.slice(2);
const id = argv.find((a) => !a.startsWith('--') && !/^[\d.]+$/.test(a));
const num = (flag, d) => {
  const i = argv.indexOf(flag);
  return i >= 0 ? Number(argv[i + 1]) : d;
};
const filmDir = path.join(repo, 'motion-films', id);
const html = readFileSync(path.join(filmDir, 'index.html'), 'utf8');
const rootDur = Number(html.match(/id="root"[^>]*data-duration="([\d.]+)"/)?.[1]);
const fps = num('--fps', 30);
const from = num('--from', 0);
const to = num('--to', rootDur);
const out = path.join(process.env.PORTFOLIO_FILMS_SCRATCH ?? 'E:/SpareBrain/working/AI 작업 부산물/portfolio-films', id, 'frames');
if (!argv.includes('--keep')) rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const n = Math.round((to - from) * fps);
const at = Array.from({ length: n }, (_, i) => (from + i / fps).toFixed(4)).join(',');
const env = { ...process.env, HYPERFRAMES_NO_TELEMETRY: '1', HYPERFRAMES_FFMPEG_PATH: require('ffmpeg-static') };
const cli = path.join(repo, '.claude', 'skills', 'hyperframes', 'scripts', 'plugin-cli.mjs');
const t0 = Date.now();
const r = spawnSync(process.execPath, [cli, '--cli-version', '0.10.46', 'snapshot', '--at', at, '--no-end', '--no-browser-gpu', '--output', out], {
  cwd: filmDir,
  env,
  encoding: 'utf8',
  maxBuffer: 256 * 1024 * 1024,
});
if (r.status !== 0) {
  process.stderr.write((r.stdout || '').slice(-3000) + (r.stderr || '').slice(-3000));
  process.exit(r.status ?? 1);
}
const got = readdirSync(out).filter((f) => f.endsWith('.png')).length;
console.log(`${id}: ${got} PNG (expected ${n}${argv.includes('--keep') ? ' this run' : ''}) in ${((Date.now() - t0) / 1000).toFixed(0)} s → ${out}`);
