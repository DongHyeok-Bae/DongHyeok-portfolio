// Strings of /archive and /en/archive (src/views/ArchiveView.astro, src/components/sections/archive/**).
// Owned by the archive agent. Group ids: lib/content.ts ARCHIVE_GROUPS. Nature words (one per
// activity) are core 'nature.*', statuses core 'status.*'. Korean ends in noun form; English is short
// and plain (CLAUDE.md, 문구).
import type { Pair } from './types';

export const archive = {
  /** Meta description of the page. */
  'archive.description': {
    ko: '배동혁의 활동 전체 기록. 회사·서비스, 고객 과업, 연구, 건축공학 프로젝트, 수상·발표, 프로그램·복무.',
    en: 'Every activity of DongHyeok Bae: company and products, client work, research, engineering projects, awards and talks, programs and service.',
  },
  /** The English display line under the title (Instrument Serif, both pages; *word* = the gold italic word). */
  'archive.en': { ko: 'Every activity, by kind and *year*', en: 'Every activity, by kind and *year*' },

  // ── the seven groups (segment labels and the accessible names of the filter) ──
  'archive.group.company': { ko: '회사·서비스', en: 'Company & products' },
  'archive.group.client': { ko: '고객 과업', en: 'Client work' },
  'archive.group.research': { ko: '연구', en: 'Research' },
  'archive.group.build': { ko: '건축공학 프로젝트', en: 'Engineering' },
  'archive.group.proof': { ko: '수상·발표', en: 'Awards & talks' },
  'archive.group.program': { ko: '프로그램·복무', en: 'Programs & service' },
  'archive.group.stopped': { ko: '멈춘 시도', en: 'Stopped' },

  // ── filters ──
  /** Accessible name of the kind filter (segmented control). */
  'archive.filter.kind': { ko: '성격으로 거르기', en: 'Filter by kind' },
  /** Accessible name of the year axis. */
  'archive.filter.year': { ko: '연도로 거르기', en: 'Filter by year' },
  'archive.year.all': { ko: '모든 연도', en: 'All years' },
  /** Accessible name of one year on the axis: the year and how many activities started in it. */
  'archive.year.sr': { ko: '{year}년, {n}건', en: '{year}, {n} activities' },
  'archive.year.sr.one': { ko: '{year}년, 1건', en: '{year}, 1 activity' },

  // ── the count in the head (it follows the filters) ──
  'archive.count.label': { ko: '활동', en: 'activities' },
  'archive.count.of': { ko: '전체 {n}건 중', en: 'of {n}' },

  // ── result announcements (polite live region) ──
  'archive.status.many': { ko: '활동 {n}건 표시', en: '{n} activities shown' },
  'archive.status.one': { ko: '활동 1건 표시', en: '1 activity shown' },
  'archive.status.none': { ko: '조건에 맞는 활동 없음', en: 'No activity matches' },
  'archive.status.all': { ko: '활동 전체 {n}건 표시', en: 'All {n} activities shown' },

  // ── the list ──
  'archive.list.label': { ko: '활동 목록', en: 'Activities' },
  'archive.empty': { ko: '이 조건에 맞는 활동 없음.', en: 'Nothing matches these filters.' },
  'archive.reset': { ko: '필터 해제', en: 'Clear filters' },
  /** Hidden note on links that open another site in a new tab. */
  'archive.newTab': { ko: '새 탭에서 열림', en: 'opens in a new tab' },
} as const satisfies Record<`archive.${string}`, Pair>;
