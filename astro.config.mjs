// Owned by the main (orchestrating) session. Sub-sessions: do not edit.
import { defineConfig } from 'astro/config';
import { readFileSync, readdirSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

/**
 * After the build, give every page <link rel="modulepreload"> for the modules its scripts import
 * (gsap, ScrollTrigger, the motion player). Without it the browser finds gsap only after the page
 * script has arrived, one round trip later, and the entrances (which hide their content until gsap
 * runs) start that much later on a slow phone. Dynamic imports (the 3D engine) are left alone.
 */
function modulePreload() {
  const staticImport = /\bimport\s*(?:[^"'()]*?\bfrom\s*)?["']\.\/([\w.-]+\.js)["']/g;
  return {
    name: 'module-preload',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const root = fileURLToPath(dir);
        const cache = new Map();
        const importsOf = (file) => {
          if (!cache.has(file)) {
            let code = '';
            try {
              code = readFileSync(path.join(root, '_astro', file), 'utf8');
            } catch {
              /* not a local chunk */
            }
            cache.set(file, [...code.matchAll(staticImport)].map((m) => m[1]));
          }
          return cache.get(file);
        };
        const pages = (d) =>
          readdirSync(d, { withFileTypes: true }).flatMap((e) =>
            e.isDirectory() ? (e.name === '_astro' ? [] : pages(path.join(d, e.name))) : e.name.endsWith('.html') ? [path.join(d, e.name)] : [],
          );
        for (const page of pages(root)) {
          const html = readFileSync(page, 'utf8');
          const entries = [...html.matchAll(/<script type="module" src="\/_astro\/([\w.-]+\.js)"/g)].map((m) => m[1]);
          const found = new Set();
          const walk = (f) => importsOf(f).forEach((i) => !found.has(i) && (found.add(i), walk(i)));
          entries.forEach(walk);
          entries.forEach((e) => found.delete(e));
          if (!found.size) continue;
          const links = [...found].map((f) => `<link rel="modulepreload" href="/_astro/${f}">`).join('');
          writeFileSync(page, html.replace('</head>', `${links}</head>`));
        }
      },
    },
  };
}

/**
 * Internal check pages (/world 3D check and poster capture, /dev/* component sheets, /concept) are
 * useful in the dev server but must not ship: remove them from the build output.
 */
function dropInternalPages() {
  // Whole folders that hold nothing but internal pages.
  const dirs = ['concept', 'dev', 'en/concept', 'en/dev'];
  // /world is a page AND the folder of the public 3D stills (public/world/*.webp): drop only the page.
  const pages = ['world/index.html', 'world.html', 'en/world/index.html', 'en/world.html'];
  return {
    name: 'drop-internal-pages',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const root = fileURLToPath(dir);
        for (const p of dirs) rmSync(path.join(root, p), { recursive: true, force: true });
        for (const p of dirs) rmSync(path.join(root, `${p}.html`), { force: true });
        for (const p of pages) rmSync(path.join(root, p), { force: true });
      },
    },
  };
}

export default defineConfig({
  site: 'https://donghyeok-portfoilo.netlify.app',
  compressHTML: true,
  devToolbar: { enabled: false },
  // Korean at /, English at /en/. Pages are thin per-language shells over src/views/*.
  i18n: {
    defaultLocale: 'ko',
    locales: ['ko', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [modulePreload(), dropInternalPages()],
  build: {
    // All CSS goes into the page (home: about 25KB gzip with the five subset font faces, 2026-12-17). On a slow
    // phone connection nine render-blocking stylesheet requests cost more than the cache they save:
    // first paint came about a second sooner on a throttled 4G measurement.
    inlineStylesheets: 'always',
  },
});
