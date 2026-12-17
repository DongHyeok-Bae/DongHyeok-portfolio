// Which media of a work take the stage on its detail page, in what order, and which photos go to the
// compact grid of thumbnails after it. Owned by the work-page agent.
//
// A work with a SEQUENCE tells its story in that order: photo file names and film (or clip) ids mixed,
// start → method → result, at most 9 steps. Films and clips it leaves out are not shown in the
// gallery (the story film and the versions film keep their own panels); photos it leaves out go to
// the grid. A name that no longer exists is skipped.
//
// Any other work: the photos that carry its story, then the films and clips that are not used
// elsewhere on the page (content-file order everywhere). The photos are picked by file name in
// PICKS: the start of the process, the main screens and the result, mixing phone, laptop and plain
// pictures, and leaving logos, emblems and near-repeats of the cover to the grid. A work that is not
// listed (or whose names no longer exist) falls back to the first photos in order. The stage aims at
// 8 steps, but a pick is never dropped for the films while the whole stays at 9 steps or fewer.
//
// Very wide, low strips (width / height over 3: a comment line, a chart band) are unreadable on the
// stage and always go to the grid, where the Lightbox opens them large.
//
// Without a sequence the grid is either empty or holds three or more photos: one or two leftovers are
// pulled onto the stage while it stays at 9 steps or fewer, otherwise more photos that were not
// picked move to the grid. Picks never move down, and a strip never comes up: a grid of one or two
// stays when only that would fill it.

/** Story order of the stage per work id: photo file names and film or clip ids, mixed (at most 9). */
const SEQUENCE: Record<string, string[]> = {
  // the phone flow (start, the guide, one item judged, the verdicts, the retake), the score, then
  // what the admins see. The story film (ax-use) and the rounds film (ax-rounds, with the timeline)
  // are shown above.
  'ax-safety': [
    'e2e-start',
    'loop-ax-guide',
    'e2e-overlay-extinguisher',
    'ax-judge',
    'loop-ax-verdict',
    'loop-ax-retake',
    'e2e-total-76',
    'admin-photo-review',
    'loop-ax-riskmap',
  ],
  // choose the method, the walls and lines it finds, the six steps, the 3D result and IFC4, then what
  // the model is used for (evacuation, Revit). The story film (magno-convert) and the versions film
  // (magno-versions) are shown above.
  'magno-bim': [
    'vera2-select-version',
    'loop-bim-walls',
    'loop-bim-lines',
    'vera2-progress-6steps',
    'loop-bim-viewer',
    'vera2-result-ifc-digeut',
    'loop-bim-ifc',
    'magno-evac',
    'export-revit-khueng',
  ],
  // the newest screens in the order of use (2026-12-17: owner asked for the latest captures), the
  // promo reels, then the admin numbers (1,822 users). The story film (talksensei) is shown above.
  talksensei: [
    'landing-slogan',
    'main-start',
    'partner-settings',
    'replies-suggested',
    'talksensei-reel-1',
    'talksensei-reel-2',
    'talksensei-reel-3',
    'admin-usage-stats',
  ],
};

/** File names (without folder or extension) of the photos that take the stage, per work id. */
const PICKS: Record<string, string[]> = {
  // plan in, walls, the six phases, the viewer, then the two results in the result line
  '2dto3d': [
    'demo-plan-input',
    'demo-wall-centerline',
    'demo-walls-3d',
    'pipeline-six-phases',
    'viewer-wireframe',
    'export-nine-formats',
    'revit-autobuild-3d',
  ],
  // recognition → geometry → connected model
  'magno-research': [
    'fig-model-compare-project-a',
    'fig-training-curves',
    'fig-gyeoltrack-decomposition',
    'fig-mask-fidelity',
    'fig-scale-recovery',
    'fig-window-hosting',
    'fig-stair-links',
    'fig-3d-floors',
  ],
  // the model, the drawing work, the takeoff sheet, the clash review
  'villa-savoye': [
    'revit-roof-garden-axon',
    'revit-ground-level-cutaway',
    'revit-south-elevation',
    'revit-cad-trace-ground',
    'revit-schedule-sheet',
    'navis-clash-results',
    'navis-clash-ramp-pavement',
  ],
  // one picture per test; the three seismic clips follow
  'structure-lab': ['seismic-tower-annotated', 'beam-load-test', 'spaghetti-column', 'truss-load-test'],
  // how it is built, the verify centre, the income steps, the review, then the data model and the API.
  // The badge and the YouTube comment strips are too low to read on the stage: they go to the grid.
  veribadge: [
    'ia-extension-admin-server',
    'app-verify-center',
    'app-income-intro',
    'app-review-status',
    'erd-member-verification-badge',
    'api-spec-endpoints',
  ],
  // the badge comments, the badge check, the logo, and the first result screen once it is cropped to
  // one panel (as a 4:1 chart band it stays in the grid); nothing else of Digora takes the stage
  digora: ['badge-comments', 'veribadge-income-upload', 'logo-columns', 'result-v1-age-pyramid'],
};

export const STAGE_MAX = 8;
const STAGE_STRETCH = 9;
const GRID_MIN = 3;
/** Wider than this (width / height), a picture is a strip: grid only. */
const STRIP = 3;

type Pictured = { src: { src: string; width: number; height: number } };

/** A step of the stage: one photo, or one film or clip (`key` is its film id or clip file name). */
export type GalleryStep<T, M> = { photo: T; motion?: undefined } | { motion: M; photo?: undefined };

/** 'vera2-select-version' from an imported image's src (dev: '/@fs/…/vera2-select-version.webp?…',
 *  build: '/_astro/vera2-select-version.Ab12Cd.webp'), or a clip's file name from its src. */
export const fileName = (src: { src: string }) => src.src.split('?')[0].split('/').pop()?.split('.')[0] ?? '';

/** A very wide, low picture (a comment line, a chart band): unreadable on the stage. */
const isStrip = (p: Pictured) => p.src.width / p.src.height > STRIP;

/**
 * The stage's steps in order and the photos for the grid (in gallery order).
 * `motion` are the films and clips that may also take the stage, each with its `key`.
 */
export function planGallery<T extends Pictured, M extends { key: string }>(
  id: string,
  gallery: readonly T[],
  motion: readonly M[],
): { steps: GalleryStep<T, M>[]; rest: T[] } {
  const sequence = SEQUENCE[id];
  if (sequence) {
    const steps: GalleryStep<T, M>[] = [];
    const used = new Set<T | M>();
    for (const name of sequence) {
      if (steps.length >= STAGE_STRETCH) break;
      const photo = gallery.find((p) => fileName(p.src) === name && !isStrip(p) && !used.has(p));
      if (photo) {
        used.add(photo);
        steps.push({ photo });
        continue;
      }
      const item = motion.find((m) => m.key === name && !used.has(m));
      if (item) {
        used.add(item);
        steps.push({ motion: item });
      }
    }
    if (steps.length) return { steps, rest: gallery.filter((p) => !used.has(p)) };
  }

  const fits = gallery.filter((p) => !isStrip(p));
  const picks = PICKS[id] ?? [];
  const picked = fits.filter((p) => picks.includes(fileName(p.src)));
  // the stage aims at 8 steps; the picks all stay while the whole fits in 9
  let slots = Math.max(4, STAGE_MAX - motion.length);
  if (picked.length + motion.length <= STAGE_STRETCH) slots = Math.max(slots, picked.length);
  // not listed, or none of the names found: the first photos in order
  const chosen = new Set((picked.length ? picked : fits).slice(0, slots));

  let stage = gallery.filter((p) => chosen.has(p));
  let rest = gallery.filter((p) => !chosen.has(p));
  // a grid of one or two thumbnails reads as a leftover: pull them onto the stage, or send more photos
  // down (only ones that were not picked). A strip in the grid cannot come up, and the stage is not
  // thinned out for it: such a small grid stays.
  if (rest.length > 0 && rest.length < GRID_MIN && !rest.some(isStrip)) {
    if (stage.length + rest.length + motion.length <= STAGE_STRETCH) {
      stage = [...gallery];
      rest = [];
    } else {
      const loose = () => stage.filter((p) => !picks.includes(fileName(p.src)));
      while (rest.length < GRID_MIN && stage.length > 1 && loose().length) {
        const moved = loose().pop()!;
        stage = stage.filter((p) => p !== moved);
        rest = gallery.filter((p) => p === moved || rest.includes(p));
      }
    }
  }
  return { steps: [...stage.map((photo) => ({ photo })), ...motion.map((m) => ({ motion: m }))], rest };
}
