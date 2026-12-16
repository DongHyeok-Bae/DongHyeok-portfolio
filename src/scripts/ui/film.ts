// Motion-graphic films (<Film>): play only while seen. Owned by the design-system stream (B1).
// The UI entry (./index.ts) calls initFilms() on load and on 'ui:init'; <Film> also calls it, so a
// page works on its own. It is idempotent.
//
// Rules (CLAUDE.md, 영상):
//   - muted, inline, looping; the file loads only when it first plays (preload="none")
//   - plays while at least half of it is on screen, the tab is visible and the viewer has not paused it
//   - pauses off screen and in hidden tabs
//   - the viewer's choice wins: a paused film stays paused until they press play again
//   - prefers-reduced-motion: never starts by itself and shows the poster; the button still plays it
//
// Markup (written by Film.astro):
//   <figure data-film data-state="idle|playing|paused|error">
//     <video muted playsinline loop preload="none" poster …>…</video>
//     <button data-film-toggle aria-pressed="false|true">…</button>   pressed = paused
//   </figure>

type Intent = 'auto' | 'play' | 'pause';

interface FilmState {
  figure: HTMLElement;
  video: HTMLVideoElement;
  toggle: HTMLButtonElement | null;
  intent: Intent;
  ratio: number;
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const films = new Map<HTMLElement, FilmState>();
let observer: IntersectionObserver | null = null;
let listening = false;

function wants(f: FilmState): boolean {
  if (document.hidden || f.figure.dataset.state === 'error') return false;
  if (f.intent === 'pause') return false;
  // the viewer pressed play: any part on screen is enough
  if (f.intent === 'play') return f.ratio > 0;
  return !reducedMotion.matches && f.ratio >= 0.5;
}

function render(f: FilmState) {
  const playing = !f.video.paused && !f.video.ended;
  if (f.figure.dataset.state !== 'error') f.figure.dataset.state = playing ? 'playing' : f.video.currentTime > 0 ? 'paused' : 'idle';
  // pressed = this film will not play by itself
  const paused = f.intent === 'pause' || (f.intent === 'auto' && reducedMotion.matches);
  f.toggle?.setAttribute('aria-pressed', String(paused));
}

function sync(f: FilmState) {
  if (wants(f)) {
    if (f.video.paused) {
      f.video.muted = true;
      const started = f.video.play();
      if (started) {
        started.catch(() => {
          // blocked by the browser or the file is missing: stay on the poster
          render(f);
        });
      }
    }
  } else if (!f.video.paused) {
    f.video.pause();
  }
  render(f);
}

const syncAll = () => films.forEach(sync);

function wire(figure: HTMLElement) {
  const video = figure.querySelector<HTMLVideoElement>('video');
  if (!video) return;
  const f: FilmState = {
    figure,
    video,
    toggle: figure.querySelector<HTMLButtonElement>('[data-film-toggle]'),
    intent: 'auto',
    ratio: 0,
  };
  films.set(figure, f);
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;

  f.toggle?.addEventListener('click', () => {
    const playing = !video.paused;
    f.intent = playing ? 'pause' : 'play';
    sync(f);
  });
  video.addEventListener('play', () => render(f));
  video.addEventListener('pause', () => render(f));
  // the last <source> failing means no file could be played
  const sources = video.querySelectorAll('source');
  sources[sources.length - 1]?.addEventListener('error', () => {
    figure.dataset.state = 'error';
    render(f);
  });
  video.addEventListener('error', () => {
    figure.dataset.state = 'error';
    render(f);
  });

  render(f);
  observer?.observe(figure);
}

/** Wire every [data-film] inside `root` once. */
export function initFilms(root: ParentNode = document) {
  const found = Array.from(root.querySelectorAll<HTMLElement>('[data-film]'));
  if (root instanceof HTMLElement && root.matches('[data-film]')) found.unshift(root);
  if (!found.length) return;

  if (!('IntersectionObserver' in window)) {
    // very old browser: no autoplay at all; the poster stays and the button plays on demand
    for (const figure of found) {
      if (films.has(figure)) continue;
      wire(figure);
      const f = films.get(figure);
      if (f) {
        f.ratio = 1;
        f.intent = 'pause';
        render(f);
      }
    }
    return;
  }

  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const f = films.get(entry.target as HTMLElement);
        if (!f) continue;
        f.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
        sync(f);
      }
    },
    { threshold: [0, 0.25, 0.5, 0.75, 1] },
  );

  for (const figure of found) if (!films.has(figure)) wire(figure);

  if (!listening) {
    listening = true;
    document.addEventListener('visibilitychange', syncAll);
    reducedMotion.addEventListener('change', syncAll);
    // pages restored from the back-forward cache keep their old video state
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) syncAll();
    });
  }
}
