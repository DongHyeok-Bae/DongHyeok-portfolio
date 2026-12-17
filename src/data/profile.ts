// Who, in one place, both languages. Owned by the main (orchestrating) session.
//
// Presentation rules (decided with the owner, 2026-12-16 — see CLAUDE.md, 사람 표기):
//   - Education is this one line only. No years, no 재학/유예/학년/학부연구생. Never mention the
//     transfer or the earlier university. Never write anything untrue (graduated, degree).
//   - The lab appears as a research collaboration of MAGNO.
//   - Contact: email, magno.kr, GitHub, KakaoTalk. No phone number.

import type { L10n } from '../i18n';

export const profile = {
  name: { ko: '배동혁', en: 'DongHyeok Bae' } as L10n,
  role: { ko: '매그노(MAGNO) 대표', en: 'Founder, MAGNO' } as L10n,
  /** The one line under the name. Noun form, facts only. */
  summary: {
    ko: '기관·기업의 AI 전환(AX)을 컨설팅·자문부터 솔루션 개발, 배포 뒤 운영까지 담당.',
    en: 'AI transformation (AX) for organisations: consulting and advice, then building the solution and running it after launch.',
  } as L10n,
  education: {
    ko: '경희대학교 건축공학 · 컴퓨터공학 부전공',
    en: 'Kyung Hee University — Architectural Engineering, minor in Computer Science',
  } as L10n,
  lab: {
    ko: 'AiAEL(경희대 인공지능 기반 건축공학 연구실)과 MAGNO 연구 협력',
    en: 'MAGNO research collaboration with AiAEL, the AI-based Architectural Engineering Lab at Kyung Hee University',
  } as L10n,
  /** <meta name="description"> */
  description: {
    ko: '배동혁, AI 전환(AX) 회사 매그노(MAGNO) 대표. 한국화재보험협회 AX 자율안전점검, 비욘드콘택트 출판 마케팅 AX(2200), 자체 AX MAGNO BIM. 창의적종합설계 전국 본선 13팀 중 2위.',
    en: 'DongHyeok Bae, founder of MAGNO, an AI transformation (AX) company: AX self-safety inspection for the Korean Fire Protection Association, publishing-marketing AX (2200) for Beyond Contact, and MAGNO BIM, its in-house AX. 2nd of 13 national finalists, 2026 Creative Comprehensive Design Competition.',
  } as L10n,
  /**
   * The three numbers under the hero line (owner, 2026-12-17: numbers that show scale, not
   * '고객사 2 / 계약 3 / 수상 3'). `value` is set large in thin gold; `unit` small beside it.
   */
  heroFacts: [
    {
      value: { ko: '2', en: '2' },
      unit: { ko: '위', en: 'nd' },
      label: { ko: '창의적종합설계 전국 본선 13팀 중', en: 'of 13 national finalists, 2026 design competition' },
      // unofficial rank: the ceremony's announcement and the owner (2026-12-17); KIAT's list has the four
      // 최우수상 teams in 가나다 order
      source: 'V/30_생활/지원·수상·자격/수상·수료·자격/2026-11_창의적종합설계 경진대회/공학페스티벌 전국본선 최우수상(장관상)/00_기록.md (시상식 현장 안내 전체 2위); 본선 13개 작품(본선대회 사전안내_261109); 사용자 진술 2026-12-17',
    },
    {
      value: { ko: '11', en: '11' },
      unit: { ko: '개월', en: 'months' },
      label: { ko: '2026.01부터 한국화재보험협회와 협업', en: 'with KFPA since Jan 2026' },
      // 2026-01 first call → follow-on contract to 2026-12-31. Becomes 12 on 2027-01-13.
      source: 'V/50_프로젝트/AX 자율안전점검/AX 자율안전점검 프로젝트 개요.md (2026-01 첫 통화 ~ 진행 중); V/60_사업/4_MAGNO(매그노)/AX자율안전점검_한국화재보험협회/유지관리계약-until261231/Ready/261006_과업범위제안서 (과업 완료 2026-12-31)',
    },
    {
      value: { ko: '1,822', en: '1,822' },
      unit: { ko: '명', en: '' },
      label: { ko: '톡센세 누적 사용자(2025.12)', en: 'TalkSensei users (Dec 2025)' },
      source: 'V/50_프로젝트/톡센세/project_TalkSensei/TalkSensei/talksensei_ver1/PROJECT_TALKSENSEI_OVERVIEW.md (2025.12 관리자 통계)',
    },
  ] as { value: L10n; unit: L10n; label: L10n; source: string }[],
  contact: {
    email: 'dhbae07@magno.kr',
    site: 'https://magno.kr',
    github: 'https://github.com/DongHyeok-Bae',
    /** KakaoTalk ID */
    kakao: 'dhbae07',
  },
} as const;

/**
 * Home chapters in page order. Scrolling down climbs the dreamsand stairs.
 * `id` is the section id and its data-chapter; the 3D world reads the same ids (src/world/config.ts
 * SCENE_P). The golden dreamsand stream ("river") is crossed between products and research; the
 * summit comes just before contact. Labels come from ui/core.ts ('chapter.<id>').
 */
export const homeChapters = [
  { id: 'top', no: '00' },
  { id: 'magno', no: '01' },
  { id: 'clients', no: '02' },
  { id: 'products', no: '03' },
  { id: 'research', no: '04' },
  { id: 'build', no: '05' },
  { id: 'proof', no: '06' },
  { id: 'contact', no: '07' },
] as const;

export type HomeChapterId = (typeof homeChapters)[number]['id'];
