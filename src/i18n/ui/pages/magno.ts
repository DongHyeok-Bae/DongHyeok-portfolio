// Strings of the home chapter `magno` (src/components/sections/home/Magno.astro). Owned by its section agent.
// Company words come from src/content/company (lib/content.ts company()) and the activities.
// `*.scene.en` is the English display line under the scene title (Instrument Serif, the same
// English on both pages; *one word* in asterisks becomes the italic gold word).
import type { Pair } from './types';

export const magno = {
  /** The sand-formed scene title: the company name, in Hangul on the Korean page. */
  'magno.scene.title': { ko: '매그노', en: 'MAGNO' },
  'magno.scene.en': { ko: 'AX, from advice to *operation*', en: 'AX, from advice to *operation*' },
  /** Accessible name of the chapter's bento grid. */
  'magno.bento.label': { ko: '매그노(MAGNO) 한눈에', en: 'MAGNO at a glance' },
  /** The research tile's title: the lab's own name (the line under it is profile.lab). */
  'magno.lab.title': { ko: 'AiAEL', en: 'AiAEL' },
  'magno.more': { ko: 'MAGNO 회사 소개', en: 'About MAGNO' },

  // ── chapter 01 rebuilt 2026-12-17: the company, its way of working, its three lines of AX.
  //    Judged copy set (three drafts, a tone judge and a facts judge). Every number carries its source
  //    in the comment above it. No self-praise, no promises, no 자동화.
  'magno.lead.kicker': { ko: 'AX 컨설팅 · 자문 · 솔루션', en: 'AX consulting, advisory and solutions' },
  'magno.statement': { ko: '업무에 맞춘 AX 설계·개발·운영.', en: 'AX designed, developed and operated to fit the work.' },
  'magno.intro': {
    ko: '같은 AI라도 쓰이는 방식은 업무마다 다름. 말한 요구와 현장에서 드러난 요구를 함께 정리하고, 원하는 방식으로 쓰일 때까지 수정.',
    en: 'The same AI works differently in every workplace. MAGNO writes down what the client says and what the site shows, then revises until it works their way.',
  },
  'magno.lobby.alt': {
    ko: '한국화재보험협회 로비의 KFPA 로고 아래에서 AX 자율점검 시스템 유지관리·기능고도화 계약서를 들고 웃는 배동혁',
    en: 'DongHyeok Bae smiling under the KFPA logo in the association lobby, holding the AX inspection maintenance and upgrade contract',
  },
  'magno.lobby.kicker': { ko: '2026.11.12 · 한국화재보험협회', en: 'Nov 12, 2026 · Korean Fire Protection Association' },
  'magno.way.title': { ko: '일하는 방식', en: 'How MAGNO works' },
  'magno.step.1.title': { ko: '요구 끌어내기', en: 'Draw out the need' },
  'magno.step.1.line': { ko: '회의와 현장, 실제 업무 기록에서 말하지 않은 요구까지 파악.', en: 'Meetings, site visits and work records, checked for needs no one put into words.' },
  // AX 0020_결정_대시보드지표확정 (2026-06-10: QR self-entry outside the RFP's notification-only route) and
  // 0028 (approved as an official route). The 40 % share is left out: the operating DB mixes test data.
  'magno.step.1.evidence': { ko: '자율안전점검 · 현장에서 드러난 QR 시작을 정식 경로로(2026.06)', en: 'Self-safety inspection: the QR start seen in the field made an official route (Jun 2026)' },
  'magno.step.2.title': { ko: '먼저 보여 주기', en: 'Show it early' },
  'magno.step.2.line': { ko: '확정 전에 쓸 수 있는 시제품을 먼저 만들어 함께 확인.', en: 'A working prototype first, checked together before anything is fixed.' },
  // AX preinpectation/CLAUDE.md (five vision models compared, phone demo before the contract, 2026-03)
  'magno.step.2.evidence': { ko: '자율안전점검 · 계약 전 비전 AI 5종 비교와 시연(2026.03)', en: 'Self-safety inspection: five vision AI models compared and demoed before the contract (Mar 2026)' },
  'magno.step.3.title': { ko: '맞춰 고치기', en: 'Revise to fit' },
  'magno.step.3.line': { ko: '시연과 실제 사용에서 나온 의견을 반영해 수정·재배포 반복.', en: 'Feedback from demos and real use, built in and released again.' },
  // 2200 문서/기록/2026/0010_결정_채널조건 (client request → seven channel conditions live in 11 days)
  'magno.step.3.evidence': { ko: '2200 · 요청 11일 만에 채널 조건 7가지 배포(2026.11)', en: '2200: a client request shipped as seven channel conditions in 11 days (Nov 2026)' },
  'magno.step.4.title': { ko: '배포 뒤 운영', en: 'Run it after launch' },
  'magno.step.4.line': { ko: '운영 중 오류 대응, 보안 조치, 기능 추가와 유지관리.', en: 'In service: fixes, security work, new features and maintenance.' },
  // AX 프로젝트 개요 (최종검수 2026-06-30); 유지관리계약 261112_계약날인
  'magno.step.4.evidence': { ko: '자율안전점검 · 검수 뒤 같은 협회와 후속 계약(2026.11.12)', en: 'Self-safety inspection: follow-on contract with the same client after acceptance (Nov 12, 2026)' },
  'magno.cases.title': { ko: 'AX 세 갈래', en: 'Three lines of AX' },
  'magno.case.kfpa.kicker': { ko: '한국화재보험협회', en: 'Korean Fire Protection Association' },
  'magno.case.kfpa.title': { ko: 'AX 자율안전점검', en: 'AX self-safety inspection' },
  'magno.case.kfpa.line': { ko: '전문 인력이 찾아가던 소방·가스·전기 점검에 휴대폰 자율점검 도입.', en: 'Phone-photo self-inspection added to fire, gas and electrical checks that relied on expert visits.' },
  // 원계약 최종보고 요약본 3.jpg ('12 / 12 RFP 기능요구 충족', MAGNO's own count; acceptance 2026-06-30)
  'magno.case.kfpa.value': { ko: '12/12', en: '12/12' },
  'magno.case.kfpa.label': { ko: '과업지시서 기능 요구 충족, 최종검수 통과(2026.06)', en: 'RFP functional requirements met; final acceptance passed (Jun 2026)' },
  'magno.case.kfpa.alt': { ko: '밤하늘 배경의 AX 자율안전점검 최종보고 표지', en: 'Final-report cover of the AX self-safety inspection system on a night background' },
  'magno.case.beyond.kicker': { ko: '비욘드콘택트', en: 'Beyond Contact' },
  'magno.case.beyond.title': { ko: '2200 · 출판 마케팅 AX', en: '2200 · Publishing-marketing AX' },
  'magno.case.beyond.line': { ko: '출판 마케터가 손으로 반복하던 인스타그램 채널 검색에 AI 탐색 도입.', en: 'AI search for the Instagram channels book marketers used to hunt for by hand.' },
  // 2200 문서/비욘드컨택트/보낸자료/2026-08-22_요구사항_조사표 (29 questions, three client staff answered)
  'magno.case.beyond.value': { ko: '29문항', en: '29' },
  'magno.case.beyond.label': { ko: '개발 전 요구사항 조사, 현업 담당자 3명 응답(2026.08–09)', en: 'questions in a requirements survey before building, answered by three client staff (Aug–Sep 2026)' },
  'magno.case.beyond.alt': { ko: '2200 탐색 6단계 완료 화면', en: '2200: all six search stages complete' },
  'magno.case.bim.kicker': { ko: '자체 AX', en: 'In-house AX' },
  'magno.case.bim.title': { ko: 'MAGNO BIM', en: 'MAGNO BIM' },
  'magno.case.bim.line': { ko: '층마다 손으로 다시 그리던 건물 3D 모델을 평면도 이미지에서 생성.', en: '3D building models once redrawn by hand, floor by floor, now made from floor-plan images.' },
  // Magno_verA2/README.md 8줄 (automated-check defects on the same test drawing, before/after, 2026-10)
  'magno.case.bim.value': { ko: '18 → 2', en: '18 → 2' },
  'magno.case.bim.label': { ko: '같은 시험 도면의 자동 검사 결함 수, 엔진 교체 전후(2026.10)', en: 'defects found by automated checks on the same test drawing, before and after the engine change (Oct 2026)' },
  'magno.case.bim.alt': { ko: 'magno.kr 결과 화면. 2개 층 주택의 3D 모델과 원도면, IFC4 받기 버튼', en: 'magno.kr result: a two-storey house in 3D beside its plan, with the IFC4 download' },
} as const satisfies Record<`magno.${string}`, Pair>;
