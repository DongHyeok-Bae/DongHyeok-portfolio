// Strings of the home chapter `build` (src/components/sections/home/Build.astro and ./build/**).
// Owned by its section agent. Numbers come from the content entries; these are the words around them.
// No course names, semesters or assignment words anywhere in this chapter.
import type { Pair } from './types';

export const build = {
  'build.scene.en': { ko: 'BIM models, load *tests* and energy runs', en: 'BIM models, load *tests* and energy runs' },
  /** Accessible name of the sideways gallery. */
  'build.gallery': { ko: '건축공학 프로젝트 목록', en: 'Engineering projects' },
  /** Villa Savoye: the two clash reports added up (66 + 101, both in the content facts). */
  'build.villa.clashes': { ko: 'Navisworks 층간 간섭 검출', en: 'Clashes found between floors in Navisworks' },
} as const satisfies Record<`build.${string}`, Pair>;
