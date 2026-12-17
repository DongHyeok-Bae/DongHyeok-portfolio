// Motion-graphic films made with HyperFrames (motion-films/<id>/ → public/films/<id>/).
// Each rendered film adds one file src/data/films/<id>.json (shape: Film below), so films made in
// parallel never edit the same file. This module only collects them; the shape is the contract the
// Film component and the pages use. Owned by the main session; the films stream writes the JSON.
//
// Each film already contains its own device frames (phone, laptop) and captions-free motion;
// the site shows it as is. Playback rule (CLAUDE.md, 영상): muted, plays only while at least half
// of it is on screen, pauses off screen and in hidden tabs, has a pause button, and shows only
// the poster under prefers-reduced-motion.

import type { L10n } from '../i18n';

export type FilmId =
  | 'ax-use'
  | 'ax-rounds'
  | 'magno-convert'
  | 'magno-evac'
  | 'magno-versions'
  | 'p2200'
  | 'talksensei'
  | 'ax-judge'
  | 'festa-wink'
  | 'festa-cheer'
  // GIF-style short loops (one step each) and TalkSensei reels, 2026-12-17
  | `loop-${string}`
  | `talksensei-reel-${string}`;

export interface FilmSource {
  /** Site path under /films/ */
  src: `/films/${string}`;
  type: 'video/webm' | 'video/mp4';
  /** Optional media query, e.g. '(max-width: 760px)' for the 720p file. */
  media?: string;
}

export interface Film {
  id: FilmId;
  /** Short label shown with the pause button and in lists. ≤ 40 chars per language. */
  label: L10n;
  /** What the film shows, for people who cannot see it. One or two sentences. */
  alt: L10n;
  seconds: number;
  /** Width / height of the frame, e.g. [1920, 1080]. */
  size: [number, number];
  /** First-frame still, /films/<id>/poster.webp, same size ratio. */
  poster: `/films/${string}`;
  sources: FilmSource[];
  /** The file keeps its sound (owner, 2026-12-17: the award-night cheer). It still starts muted;
      a sound button lets the viewer turn it on. Films without it are silent files. */
  audio?: boolean;
}

const files = import.meta.glob<Film>('./films/*.json', { eager: true, import: 'default' });

/** Every rendered film by id. Ids without a JSON file simply do not render. */
export const films: Partial<Record<FilmId, Film>> = Object.fromEntries(
  Object.values(files).map((film) => [film.id, film]),
);
