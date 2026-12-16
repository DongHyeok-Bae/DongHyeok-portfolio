// Strings of the home chapter `magno` (src/components/sections/home/Magno.astro). Owned by its section agent.
// Company words come from src/content/company (lib/content.ts company()) and the activities.
// `*.scene.en` is the English display line under the scene title (Instrument Serif, the same
// English on both pages; *one word* in asterisks becomes the italic gold word).
import type { Pair } from './types';

export const magno = {
  /** The sand-formed scene title: the company name, in Hangul on the Korean page. */
  'magno.scene.title': { ko: '매그노', en: 'MAGNO' },
  'magno.scene.en': { ko: 'Floor-plan images to 3D *buildings*', en: 'Floor-plan images to 3D *buildings*' },
  /** Accessible name of the chapter's bento grid. */
  'magno.bento.label': { ko: '매그노(MAGNO) 한눈에', en: 'MAGNO at a glance' },
  /** The research tile's title: the lab's own name (the line under it is profile.lab). */
  'magno.lab.title': { ko: 'AiAEL', en: 'AiAEL' },
  'magno.more': { ko: 'MAGNO 회사 소개', en: 'About MAGNO' },
} as const satisfies Record<`magno.${string}`, Pair>;
