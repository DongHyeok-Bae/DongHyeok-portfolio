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
  /** Kicker status of a finished work whose service still runs (TalkSensei: development ended 2026.02). */
  'work.kept': { ko: '서비스 유지', en: 'Still online' },
} as const satisfies Record<`work.${string}`, Pair>;

/**
 * English names for version steps written in Korean in the content (works/*.md `versions[].name` is
 * one string for both languages). Used by sections/work/VersionStairs.astro on English pages; a name
 * not listed here shows as written. Names that are already Latin (ver0, verA2, E2E) need no entry.
 */
export const versionNamesEn: Record<string, string> = {
  // 2Dto3D
  '방향 전환': 'Change of course',
  '첫 3D 뷰어': 'First 3D viewer',
  'Revit 연동': 'Revit link',
  '독립 뷰어': 'Standalone viewer',
  '분할 모델 시험': 'Segmentation trial',
  // AX Self-Safety Inspection
  킥오프: 'Kickoff',
  착수회의: 'Start-up meeting',
  중간보고: 'Interim report',
  '현장 실증': 'Field test',
  최종보고: 'Final report',
  '점수 기준': 'Scoring rules',
  '후속 계약': 'Follow-on contract',
  '회차 비교': 'Round comparison',
  '예비 모델': 'Backup model',
  '리포트 통일': 'One report design',
  // 2200
  '첫 미팅': 'First meeting',
  조사: 'Research',
  '검색 방식 비교 실험 4회': 'Four search-method trials',
  '2차 미팅': 'Second meeting',
  계약: 'Contract',
  '채널 조건': 'Channel conditions',
  // TalkSensei
  시범판: 'Pilot',
  '손 스케치': 'Hand sketch',
  결제: 'Payments',
  '관리자 통계': 'Admin stats',
  온보딩: 'Onboarding',
};
