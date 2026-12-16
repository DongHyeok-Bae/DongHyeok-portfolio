// Strings of the 404 page (src/views/NotFoundView.astro). One page serves both languages
// (Netlify answers every missing path with /404.html); a script picks the language from the path.
import type { Pair } from './types';

export const notfound = {
  'notfound.title': { ko: '페이지를 찾을 수 없음', en: 'Page not found' },
  'notfound.lead': { ko: '주소가 바뀌었거나 없는 페이지.', en: 'This address has moved or does not exist.' },
  'notfound.home': { ko: '홈으로 가기', en: 'Go to the home page' },
  'notfound.archive': { ko: '전체 기록 보기', en: 'See the archive' },
  'notfound.child': {
    ko: '계단 첫 단에 앉아 별을 올려다보는 금빛 모래 아이 형상',
    en: 'A small figure of gold sand seated on the first step, looking up at a star',
  },
} as const satisfies Record<`notfound.${string}`, Pair>;
