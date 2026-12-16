// Strings of /work/<id> and /en/work/<id> (src/views/WorkView.astro). Owned by the work-page agent.
// Shared labels (role, team, period, client, stack, tools, links, versions) are core 'label.*';
// 'action.next' / 'action.prev' are the next / previous work buttons.
import type { Pair } from './types';

export const work = {
  'work.problem': { ko: '문제', en: 'Problem' },
  'work.approach': { ko: '방법', en: 'Approach' },
  'work.result': { ko: '결과', en: 'Result' },
  'work.facts': { ko: '주요 수치', en: 'Key figures' },
  'work.films': { ko: '영상', en: 'Films' },
  'work.gallery': { ko: '사진', en: 'Photos' },
  /** The compact grid after the gallery steps (the photos that did not take the stage). */
  'work.more': { ko: '사진 더 보기', en: 'More photos' },
  'work.info': { ko: '정보', en: 'Details' },
  'work.related': { ko: '관련 기록', en: 'Related' },
} as const satisfies Record<`work.${string}`, Pair>;
