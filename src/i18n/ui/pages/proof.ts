// Strings of the home chapter `proof` (src/components/sections/home/Proof.astro and ./proof/**).
// Owned by its section agent. Names, dates, roles, teams, captions and numbers come from the
// activities (pick / factsOf); only the words of this chapter's own layout live here.
//
// English never says 'capstone' (owner, 2026-12-17: it reads as a student project). The competition
// is the 'Creative Comprehensive Design Competition'. The content's English titles still carry the
// old wording, so the climb names its steps from here, not from the titles.
// Korean: noun form. English: short and plain. No metaphors, no hype (CLAUDE.md, 문구).
import type { Pair } from './types';

export const proof = {
  /** The Instrument Serif line under the scene title (the same on both pages; on the English page the
      title already says 'Awards and talks', so the line says where the awards were won). */
  'proof.scene.en': { ko: 'Campus round to national *finals*', en: 'Campus round to national *finals*' },

  // ── department-scholar spotlight (./proof/Scholar.astro; owner, 2026-12-17) ──
  'proof.scholar.venue': { ko: '양재 엘타워 8층 엘가든홀', en: 'L Garden Hall, L Tower, Yangjae, Seoul' },
  /** Accessible name of the three small proofs under the title. */
  'proof.scholar.proofs': { ko: '발표 장표와 행사 순서표', en: 'Slides from the talk and the event programme' },

  // ── the 2026 award climb: campus → consortium → national finals ──
  'proof.climb.title': { ko: '2026 창의적종합설계 경진대회', en: '2026 Creative Comprehensive Design Competition' },
  /** First part of the line under the climb title: 'MAGNO 출품 · 3인 팀 · MAGNO 대표·개발 총괄'. */
  'proof.climb.entry': { ko: 'MAGNO 출품', en: 'MAGNO entry' },
  /** Accessible name of the three steps. */
  'proof.climb.label': { ko: '교내, 컨소시엄, 전국 본선 순서의 수상', en: 'Awards from the campus round to the national finals' },

  // the level of each step (set large; the top step's level is its national rank), the award, and one
  // fact ({n} comes from the activity's facts)
  'proof.step.khu.level': { ko: '교내', en: 'Campus' },
  'proof.step.khu.award': { ko: '경희대학교 대상', en: 'Grand Prize, Kyung\u00a0Hee University' },
  'proof.step.khu.fact': { ko: '수상 {n}팀 중 1위', en: 'First of {n} winning teams' },
  'proof.step.skku.level': { ko: '컨소시엄', en: 'Consortium' },
  'proof.step.skku.award': { ko: '성균관대 컨소시엄 대상', en: 'Grand Prize, SKKU Consortium' },
  'proof.step.skku.fact': { ko: '{n}팀 심사, 전국 본선 진출', en: '{n} teams judged; went on to the national finals' },
  'proof.step.festa.level': { ko: '전국 2위', en: '2nd nationally' },
  'proof.step.festa.award': { ko: '전국 본선 최우수상 · 산업통상부장관상', en: 'National finals: Top Excellence Award · Minister of Trade and Industry Award' },
  /** {n} = 13, the finalist works (award-engineering-festival facts). The rank is as announced at the
      ceremony (unofficial; KIAT's list orders the four 최우수상 teams by name). Owner, 2026-12-17. */
  'proof.step.festa.fact': { ko: '시상식 발표 기준, 본선 {n}팀 중. {n}개 컨소시엄 추천작 대면 심사.', en: 'As announced at the ceremony, of {n} finalists; one work from each of {n} regional consortia, judged in person.' },

  // ── the award night in sound (./proof/Cheer.astro, 2026-12-17) ──
  'proof.cheer.kicker': { ko: '2026.11.19 · 청년뉴턴 2026 시상식', en: 'Nov 19, 2026 · NEW:TURN 2026 award ceremony' },
  'proof.cheer.line': { ko: '창의적종합설계 전국 본선 최우수상 · 산업통상부장관상 시상 장면.', en: 'The national finals Top Excellence Award (Minister of Trade and Industry Award), handed over.' },
  'proof.cheer.hint': { ko: '소리 켜기 버튼으로 현장 함성 듣기.', en: 'Turn the sound on to hear the hall.' },

  // ── talks ──
  'proof.talks.title': { ko: '발표', en: 'Talks' },

  // ── before MAGNO, programs, contests without an award ──
  /** The award line of the Air Force tile: '2022 공군 창업경진대회 장려상, 237팀 중 수상 11팀'. */
  'proof.before.award': { ko: '{award} {grade}, {entered}팀 중 수상 {won}팀', en: '{award}: {grade}, one of {won} winners from {entered} teams' },
  'proof.programs.title': { ko: '교육·프로그램', en: 'Programs' },
} as const satisfies Record<`proof.${string}`, Pair>;
