// Strings of the home chapter `clients` (src/components/sections/home/Clients.astro and ./clients/**).
// Owned by its section agent. Facts, titles, lines, dates and client names come from the content
// (activities client-ax-kfpa*, client-p2200, works ax-safety and p2200); only words that are not data
// live here. Korean: noun form. English: short and plain. No metaphors, no hype (CLAUDE.md, 문구).
import type { Pair } from './types';

export const clients = {
  'clients.scene.en': { ko: 'Three AX services, built and *run*', en: 'Three AX services, built and *run*' },

  // ── AX 자율안전점검 (한국화재보험협회) ──
  /** The line under the client's name on the logo tile. */
  'clients.ax.client.line': { ko: 'MAGNO 개발·운영', en: 'Built and run by MAGNO' },
  /** The AX card's kicker: the client who ordered it. {client} = 한국화재보험협회. */
  'clients.ax.ordered': { ko: '{client} 발주', en: 'For {client}' },
  /** Under the round-comparison film: what it shows. {a} round 1 score, {b} round 2. */
  'clients.follow.rounds': { ko: '같은 업장 점검 점수: 1차 {a}점 → 2차 {b}점', en: 'Same shop, inspection score: {a} in round 1, {b} in round 2' },
  /** The process tile: from the work's versions (dates) and the lane activities. */
  'clients.ax.process.title': { ko: 'PoC에서 후속 계약까지', en: 'From PoC to a follow-on contract' },
  'clients.ax.step.poc': { ko: 'PoC', en: 'PoC' },
  'clients.ax.step.kickoff': { ko: '킥오프', en: 'Kickoff' },
  'clients.ax.step.startup': { ko: '착수회의', en: 'Start-up meeting' },
  'clients.ax.step.interim': { ko: '중간보고', en: 'Interim report' },
  'clients.ax.step.field': { ko: '현장 실증', en: 'Field test' },
  'clients.ax.step.final': { ko: '최종보고', en: 'Final report' },
  'clients.ax.step.accept': { ko: '최종검수 통과', en: 'Accepted' },
  'clients.ax.step.live': { ko: 'axsafe.kr 운영', en: 'Live at axsafe.kr' },
  'clients.ax.step.follow': { ko: '후속 계약', en: 'Follow-on contract' },

  // ── 2200 (비욘드콘택트) ──
  /** The two numbers set on the world (values from works/p2200 facts). */
  'clients.p2200.reviewed': { ko: '시험 1회에서 검토한 채널', en: 'Channels reviewed in one test run' },
  'clients.p2200.term': { ko: '기술 파트너십 계약 기간', en: 'Technology partnership term' },
  'clients.p2200.term.unit': { ko: '년', en: 'years' },
  /** Accessible name of the two numbers. */
  'clients.p2200.nums': { ko: '2200 주요 수치', en: '2200 in numbers' },

  // ── MAGNO BIM, MAGNO's in-house AX (moved here from chapter 01, 2026-12-17) ──
  'clients.bim.kicker': { ko: '자체 AX · magno.kr', en: 'In-house AX · magno.kr' },
  'clients.bim.line': { ko: '층별 평면도 이미지에서 3D 모델과 IFC4 파일 생성, 같은 모델로 피난 계산.', en: 'Floor-plan images, one per storey, become a 3D model and an IFC4 file; evacuation runs on the same model.' },
  'clients.bim.nums': { ko: 'MAGNO BIM 주요 수치', en: 'MAGNO BIM in numbers' },
} as const satisfies Record<`clients.${string}`, Pair>;
