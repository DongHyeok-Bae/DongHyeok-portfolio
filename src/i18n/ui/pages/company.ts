// Strings of /magno and /en/magno (src/views/CompanyView.astro, src/components/sections/company/**).
// Owned by the company-page agent. Company words come from src/content/company (lib/content.ts
// company()), the works and the lane activities; these are the page's own labels.
import type { Pair } from './types';

export const company = {
  // ── head ──
  'company.site': { ko: '{host} 열기', en: 'Open {host}' },
  /** Accessible name of the logo heading (the h1 is the MAGNO lockup). */
  'company.name': { ko: '매그노(MAGNO)', en: 'MAGNO' },

  // ── facts on the world ──
  'company.facts': { ko: '현황', en: 'At a glance' },
  /** Accessible name of the row of running services under the services number. */
  'company.services': { ko: '운영 중인 서비스 주소', en: 'Running services' },
  /** The facts as one statement; {a} clients, {b} client contracts, {c} services running. */
  'company.statement': {
    ko: '고객사 {a}곳, 고객 계약 {b}건(같은 고객 후속 계약 포함), 운영 중인 AX 서비스 {c}개, 창의적종합설계 전국 본선 13팀 중 2위.',
    en: '{a} clients and {b} client contracts, including a follow-on with the same client; {c} AX services running; 2nd of 13 national finalists in the 2026 Creative Comprehensive Design Competition.',
  },
  /** The list tile beside the two pillars. */
  'company.more': { ko: '이어진 작업', en: 'Related work' },
  /** The 2026 climb: one line per milestone (activity id → words). */
  'company.climb.product-magno-ver0': { ko: 'MAGNO BIM 엔진 ver0', en: 'MAGNO BIM engine ver0' },
  'company.climb.client-ax-kfpa-final': { ko: 'AX 자율안전점검 최종검수 통과', en: 'AX inspection system accepted' },
  'company.climb.client-p2200-contract': { ko: '비욘드콘택트와 3년 기술 파트너십 계약', en: 'Three-year technology partnership with Beyond Contact' },
  'company.climb.product-magno-vera2': { ko: 'MAGNO BIM 엔진 verA2, 피난 시뮬레이션 연결', en: 'MAGNO BIM engine verA2, linked to evacuation runs' },
  'company.climb.client-ax-kfpa-maintenance': { ko: 'AX 후속 계약: 유지관리·기능 고도화', en: 'AX follow-on contract: maintenance and upgrades' },
  'company.climb.award-engineering-festival': { ko: '공학페스티벌 전국 본선 최우수상', en: 'Engineering Festival national finals: Top Excellence Award' },

  // ── what MAGNO does ──
  'company.pillars': { ko: '하는 일', en: 'What MAGNO does' },
  'company.client': { ko: '고객사', en: 'Client' },
  'company.ax.alt': {
    ko: '어두운 밤 배경에 놓인 노트북 한 대와 휴대폰 두 대. 노트북에는 지역별 점검 현황 지도, 휴대폰에는 시설 항목별 점검 화면과 촬영 안내선',
    en: 'A laptop and two phones on a dark night background: the laptop shows a map of inspections by region, the phones show the item checklist and a capture guide',
  },

  // ── the 2026 chart ──
  'company.year': { ko: '{year} 일정', en: '{year} timeline' },
  'company.year.label': {
    ko: '{year}년 MAGNO 일정. 갈래 네 개와 단계 {n}개',
    en: 'MAGNO in {year}: four lanes and {n} milestones',
  },
  'company.year.now': { ko: '지금', en: 'Now' },
  'company.year.m': { ko: '{m}월', en: '{mon}' },
  'company.year.md': { ko: '{m}월 {d}일', en: '{mon} {d}' },
  'company.year.awards': { ko: '수상 {n}', en: '{n} awards' },
  'company.year.talks': { ko: '발표 {n}', en: '{n} talks' },
  // short chart labels per lane activity (src/content/activities/<id>.md); without one the title shows
  'company.short.product-magno-ver0': { ko: 'ver0', en: 'ver0' },
  'company.short.product-magno-kr-open': { ko: 'magno.kr 공개', en: 'magno.kr online' },
  'company.short.product-magno-vera1': { ko: 'verA1', en: 'verA1' },
  'company.short.product-magno-evac': { ko: '피난 연결', en: 'Evacuation' },
  'company.short.product-magno-vera2': { ko: 'verA2', en: 'verA2' },
  'company.short.client-ax-kfpa-kickoff': { ko: '킥오프', en: 'Kickoff' },
  'company.short.client-ax-kfpa-interim': { ko: '중간보고', en: 'Interim report' },
  'company.short.client-ax-kfpa-final': { ko: '최종검수', en: 'Acceptance' },
  'company.short.client-ax-kfpa-maintenance': { ko: '후속 계약', en: 'Follow-on contract' },
  'company.short.client-p2200-contract': { ko: '파트너십 계약', en: 'Partnership contract' },
  'company.short.talk-kict-seminar': { ko: 'KICT 세미나', en: 'KICT seminar' },
  'company.short.talk-miseokjeon': { ko: '미석전 대상', en: 'Miseokjeon Grand Prize' },
  'company.short.award-capstone-khu': { ko: '교내 대상', en: 'KHU Grand Prize' },
  'company.short.award-capstone-skku': { ko: '컨소시엄 대상', en: 'SKKU Grand Prize' },
  'company.short.award-engineering-festival': { ko: '전국 최우수상', en: 'National Top Excellence Award' },
  'company.short.talk-alumni-night': { ko: '동문회 발표', en: 'Alumni talk' },

  // ── contact ──
  'company.contact': { ko: '연락', en: 'Contact' },
  'company.email.copy': { ko: '이메일 주소 복사', en: 'Copy email address' },
  'company.email.copied': { ko: '{email} 복사됨', en: '{email} copied' },
} as const satisfies Record<`company.${string}`, Pair>;
