// Which gallery photos of a work take the stage on its detail page, and which go to the compact grid
// of thumbnails after it. Owned by the work-page agent.
//
// The stage tells the work in at most 8 steps (photos, then the films and clips that are not used
// elsewhere on the page). The order of the gallery in the content file is kept everywhere. For each
// work the photos that carry its story are picked by file name below: the start of the process, the
// main screens and the result, mixing phone, laptop and plain pictures, and leaving logos, emblems
// and near-repeats of the cover to the grid. A work that is not listed (or a name that no longer
// exists) falls back to the first photos in order.
//
// The grid is either empty or holds three or more photos: one or two leftovers are pulled onto the
// stage while it stays at 9 steps or fewer, otherwise more photos move to the grid.

/** File names (without folder or extension) of the photos that take the stage, per work id. */
const PICKS: Record<string, string[]> = {
  // the cover is the Namsan paper-scan result: its gallery twin stays in the grid
  'magno-bim': [
    'vera2-select-version',
    'vera2-progress-6steps',
    'vera2-result-ifc-digeut',
    'render-khueng-floors-spread',
    'export-revit-khueng',
  ],
  // the phone flow, the overall score, then what the admins see
  'ax-safety': [
    'e2e-start',
    'e2e-overlay-extinguisher',
    'e2e-total-76',
    'admin-photo-review',
    'admin-risk-map-1211',
  ],
  // from the hand sketch to the five replies and the admin numbers
  talksensei: [
    'sketch-ver250201',
    'wireframe-flow',
    'ver0-ui-250510',
    'main-upload',
    'five-replies',
    'buildup-reply',
    'admin-usage-stats',
  ],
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
  'structure-lab': ['seismic-shake-table', 'beam-load-test', 'spaghetti-column', 'truss-load-test'],
};

export const STAGE_MAX = 8;
const STAGE_STRETCH = 9;
const GRID_MIN = 3;

/** 'vera2-select-version' from an imported image's src (dev: '/@fs/…/vera2-select-version.webp?…',
 *  build: '/_astro/vera2-select-version.Ab12Cd.webp'). */
export const fileName = (src: { src: string }) => src.src.split('?')[0].split('/').pop()?.split('.')[0] ?? '';

/**
 * Split a work's gallery into the photos for the stage and the rest (both in gallery order).
 * `motion` is how many films and clips also take the stage.
 */
export function planGallery<T extends { src: { src: string } }>(id: string, gallery: readonly T[], motion: number) {
  const slots = Math.max(4, STAGE_MAX - motion);
  const picks = PICKS[id] ?? [];
  const picked = gallery.filter((p) => picks.includes(fileName(p.src))).slice(0, slots);
  // not listed, or none of the names found: the first photos in order
  const chosen = new Set(picked.length ? picked : gallery.slice(0, slots));

  let stage = gallery.filter((p) => chosen.has(p));
  let rest = gallery.filter((p) => !chosen.has(p));
  // a grid of one or two thumbnails reads as a leftover: pull them onto the stage, or send more down
  if (rest.length > 0 && rest.length < GRID_MIN) {
    if (stage.length + rest.length + motion <= STAGE_STRETCH) {
      stage = [...gallery];
      rest = [];
    } else {
      while (rest.length < GRID_MIN && stage.length > 1) {
        const moved = stage.pop()!;
        rest = gallery.filter((p) => p === moved || rest.includes(p));
      }
    }
  }
  return { stage, rest };
}
