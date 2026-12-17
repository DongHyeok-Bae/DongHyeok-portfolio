// Strings of the home chapter `products` (src/components/sections/home/Products.astro). Owned by its section agent.
// Product names, lines, periods, roles, photos and the user count come from the content
// (src/content/activities/product-*.md, src/content/works/*.md). Only the words the chapter adds
// around them live here. Korean in noun form, English short and plain (CLAUDE.md, 문구).
import type { Pair } from './types';

export const products = {
  /** The English line under the scene title (both pages). Not 'Products …': the English title already says it. */
  'products.scene.en': { ko: 'Ideas turned into working *services*', en: 'Ideas turned into working *services*' },

  // ── TalkSensei ──
  /** The unit on the user count ('1,822명'); English sets the number alone over 'Total users'. */
  'products.users.unit': { ko: '명', en: '' },
  /** The state of the service, on the world under the count. {date} = the end of development. */
  'products.talksensei.status': { ko: '{date} 개발 종료 · 서비스 유지', en: 'Development ended {date} · still online' },
  /** The service's promotional tagline, quoted (owner's reference copy, 2026-12-17). Credited to the
      promotion, not the start screen: the start screen's own wording differs. */
  'products.talksensei.slogan': { ko: '언제까지 알림창을 훔쳐볼꺼야?!', en: 'How long will you keep peeking at the notification?!' },
  'products.talksensei.sloganBy': { ko: '톡센세 홍보 문구', en: "TalkSensei's tagline" },
  /** Accessible name of the row of phone screens; the title over the reels. */
  'products.talksensei.screens': { ko: '톡센세 실제 사용 화면', en: 'TalkSensei in use' },
  'products.talksensei.reels': { ko: '홍보용으로 만든 인스타그램 릴스', en: 'Instagram reels made to promote it' },
  /** Who built it, short enough for one kicker line next to the period. */
  'products.talksensei.who': { ko: '1인 기획·개발·운영', en: 'Built solo' },

  // ── 2Dto3D: the input and the result, side by side ──
  'products.pair.label': { ko: '2Dto3D: 평면도 이미지에서 웹 3D 모델까지', en: '2Dto3D: from a floor-plan image to a web 3D model' },
  'products.pair.before': { ko: '평면도 이미지', en: 'Floor-plan image' },
  'products.pair.after': { ko: '웹 3D 모델', en: 'Web 3D model' },
  /** The link from 2Dto3D to the work that grew out of it. */
  'products.2dto3d.next': { ko: 'MAGNO BIM으로 이어짐', en: 'Continued as MAGNO BIM' },

  // ── the quiet line at the end ──
  'products.stopped.label': { ko: '멈춘 시도', en: 'Stopped attempts' },
} as const satisfies Record<`products.${string}`, Pair>;
