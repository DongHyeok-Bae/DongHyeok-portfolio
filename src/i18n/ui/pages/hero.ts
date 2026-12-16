// Strings of the home chapter `top` (src/components/sections/home/Hero.astro). Owned by its section agent.
// Name, role, summary, education and lab come from src/data/profile.ts (pick(profile.x, lang)),
// the counters from the company facts (lib/content.ts company()). Only words that are not data live here.
// Korean: noun form. English: short and plain. No metaphors, no hype (CLAUDE.md, 문구).
import type { Pair } from './types';

export const hero = {
  // src/assets/photos/people/profile-robot-arm.webp (2026-11 engineering festival national final,
  // exhibition booth with a robot arm). Owner's choice for the main photo (2026-12-17).
  'hero.photo.alt': {
    ko: '연두색 전시 부스의 로봇팔 앞에서 MAGNO 자료를 들고 선 배동혁',
    en: 'DongHyeok Bae holding MAGNO handouts beside a robot arm at a green exhibition booth',
  },
  /** Accessible name of the counter line under the summary (three company facts). */
  'hero.facts.label': { ko: '매그노(MAGNO) 주요 수치', en: 'MAGNO in numbers' },
} as const satisfies Record<`hero.${string}`, Pair>;
