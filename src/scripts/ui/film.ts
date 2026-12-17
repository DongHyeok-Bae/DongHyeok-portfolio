// Motion-graphic films (<Film>): play only while seen. Owned by the design-system stream (B1).
// The UI entry (./index.ts) calls initFilms() on load and on 'ui:init'; <Film> also calls it, so a
// page works on its own. It is idempotent.
//
// Rules (CLAUDE.md, 영상):
//   - muted, inline, looping; the file loads only when it first plays (preload="none")
//   - plays once at least half of it has been on screen for 0.4 s, the tab is visible and the viewer
//     has not paused it (a quick scroll past does not download the file)
//   - pauses off screen, in hidden tabs, and while it is not shown: a split-stage layer that is not
//     the active one, or a step's own copy that the stage has taken over (visibility does not reach
//     IntersectionObserver, so these are checked here; split.ts sends 'film:sync' when they change)
//   - Save-Data or a 2G/3G connection: never starts by itself (the poster and the button stay)
//   - the poster loads when the film comes within about a screen (data-poster → poster), at 960 px
//     wide unless the film is shown wider than that
//   - the viewer's choice wins: a paused film stays paused until they press play again
//   - prefers-reduced-motion: never starts by itself and shows the poster; the button still plays it
//   - a film whose file keeps its sound has a second button [data-film-sound]: pressing it turns the
//     sound on and plays the film (one film heard at a time); pausing it, leaving the screen or
//     hiding the tab turns it off again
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
  sound: HTMLButtonElement | null;
  /** the viewer turned the sound on */
  heard: boolean;
  intent: Intent;
  ratio: number;
  /** when the film last reached half visible (performance.now()), or -1 */
  seenAt: number;
  timer: number;
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const films = new Map<HTMLElement, FilmState>();
let observer: IntersectionObserver | null = null;
let posterObserver: IntersectionObserver | null = null;
let listening = false;
const DWELL_MS = 400;

/** Save-Data, or a connection slower than 4G: films wait for the button. */
function lowData() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return Boolean(c?.saveData) || /(^|-)(2g|3g)$/.test(c?.effectiveType ?? '');
}

/** False for a film that is laid out but not shown (an inactive stage layer, a step copy the stage took). */
function shown(f: FilmState) {
  return !f.figure.closest('[data-split-layer]:not([data-active]):not([data-entering]), .split[data-split-on] .split__flow [data-stage-media]');
}

function wants(f: FilmState): boolean {
  if (document.hidden || f.figure.dataset.state === 'error') return false;
  if (f.intent === 'pause' || !shown(f)) return false;
  // the viewer pressed play: any part on screen is enough
  if (f.intent === 'play') return f.ratio > 0;
  if (reducedMotion.matches || lowData() || f.ratio < 0.5) return false;
  return f.seenAt >= 0 && performance.now() - f.seenAt >= DWELL_MS - 20;
}

function render(f: FilmState) {
  const playing = !f.video.paused && !f.video.ended;
  if (f.figure.dataset.state !== 'error') f.figure.dataset.state = playing ? 'playing' : f.video.currentTime > 0 ? 'paused' : 'idle';
  // pressed = this film will not play by itself
  const paused = f.intent === 'pause' || (f.intent === 'auto' && (reducedMotion.matches || lowData()));
  f.toggle?.setAttribute('aria-pressed', String(paused));
  if (f.sound) {
    const on = f.heard && playing;
    f.sound.setAttribute('aria-pressed', String(on));
    f.figure.toggleAttribute('data-sound', on);
  }
}

/** Sound off (the film keeps playing muted). */
function silence(f: FilmState) {
  f.heard = false;
  f.video.muted = true;
}

function sync(f: FilmState) {
  // off screen, not shown or in a hidden tab: the sound goes, even while half of the film is still
  // in view (sound only ever starts from a press, never when the tab comes back)
  if (f.heard && (document.hidden || f.ratio === 0 || !shown(f))) silence(f);
  // half visible: start the dwell clock, and look again when it has run
  if (f.ratio >= 0.5 && shown(f)) {
    if (f.seenAt < 0) {
      f.seenAt = performance.now();
      clearTimeout(f.timer);
      f.timer = window.setTimeout(() => sync(f), DWELL_MS);
    }
  } else {
    f.seenAt = -1;
    clearTimeout(f.timer);
  }
  if (wants(f)) {
    setPoster(f);
    if (f.video.paused) {
      f.video.muted = !f.heard;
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

/** The poster, once the film is near: 960 px wide unless it is shown wider than that. */
function setPoster(f: FilmState) {
  const v = f.video;
  const src = v.dataset.poster;
  if (!src || v.dataset.posterSet !== undefined) return;
  v.dataset.posterSet = '';
  const small = v.dataset.posterSmall;
  const wide = (f.figure.getBoundingClientRect().width || window.innerWidth) * Math.min(2, window.devicePixelRatio || 1);
  v.poster = small && wide <= 1000 ? small : src;
}

function wire(figure: HTMLElement) {
  const video = figure.querySelector<HTMLVideoElement>('video');
  if (!video) return;
  const f: FilmState = {
    figure,
    video,
    toggle: figure.querySelector<HTMLButtonElement>('[data-film-toggle]'),
    sound: figure.querySelector<HTMLButtonElement>('[data-film-sound]'),
    heard: false,
    intent: 'auto',
    ratio: 0,
    seenAt: -1,
    timer: 0,
  };
  films.set(figure, f);
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;

  f.toggle?.addEventListener('click', () => {
    const playing = !video.paused;
    f.intent = playing ? 'pause' : 'play';
    // a film the viewer paused keeps no sound: heard never outlives playback
    if (f.intent === 'pause' && f.heard) silence(f);
    sync(f);
  });
  f.sound?.addEventListener('click', () => {
    // decide from what the button shows: sound on only while the film plays (render)
    if (f.heard && !video.paused && !video.ended) {
      silence(f);
    } else {
      // one film heard at a time
      films.forEach((other) => {
        if (other !== f && other.heard) {
          silence(other);
          render(other);
        }
      });
      f.heard = true;
      f.intent = 'play';
      video.muted = false;
      if (video.paused) void video.play().catch(() => silence(f));
    }
    sync(f);
  });
  video.addEventListener('volumechange', () => render(f));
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
  if (posterObserver) posterObserver.observe(figure);
  else setPoster(f);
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
        setPoster(f);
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
  // posters load about a screen ahead (they were all fetched on the first view before)
  posterObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        posterObserver?.unobserve(entry.target);
        const f = films.get(entry.target as HTMLElement);
        if (f) setPoster(f);
      }
    },
    { rootMargin: '100% 0px' },
  );

  for (const figure of found) if (!films.has(figure)) wire(figure);

  if (!listening) {
    listening = true;
    document.addEventListener('visibilitychange', syncAll);
    // a split-stage layer was shown or hidden (split.ts)
    document.addEventListener('film:sync', syncAll);
    reducedMotion.addEventListener('change', syncAll);
    // pages restored from the back-forward cache keep their old video state
    window.addEventListener('pageshow', (event) => {
      if (event.persisted) syncAll();
    });
  }
}
