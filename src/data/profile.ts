// Who, in one place, both languages. Owned by the main (orchestrating) session.
// Replaces src/data/site.ts once the old sections are gone (assembly step).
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
    ko: '도면 이미지를 3D 건물 데이터로 바꾸는 소프트웨어와 AI 업무 자동화 개발·운영.',
    en: 'Builds and runs software that turns floor-plan images into 3D building data, and AI automation for client work.',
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
    ko: '배동혁 포트폴리오. 매그노(MAGNO) 대표. 도면 이미지 3D 변환 서비스 MAGNO BIM, 한국화재보험협회 AX 자율안전점검, 2200, 톡센세.',
    en: 'Portfolio of DongHyeok Bae, founder of MAGNO: MAGNO BIM (floor-plan images to 3D), AX self-safety inspection for the Korean Fire Protection Association, 2200 and TalkSensei.',
  } as L10n,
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
