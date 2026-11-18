// Site-wide facts. Owned by the main (orchestrating) session.

export const site = {
  name: '배동혁',
  nameEn: 'Donghyeok Bae',
  /** One line under the name. */
  line: '건축을 배웠고, 도면을 읽는 AI를 만듭니다.',
  /** Status pill in the header. */
  status: 'MAGNO 대표 · 운영 중',
  description:
    '건축공학 × AI. 도면을 읽는 AI를 만들고 직접 운영합니다. 배동혁과 MAGNO의 포트폴리오.',
  contact: {
    email: 'dhbae07@naver.com',
    github: 'https://github.com/DongHyeok-Bae',
    kakao: 'dhbae07',
  },
} as const;

/** Chapters in page order. Scrolling down climbs the stairs. */
export const chapters = [
  { id: 'top', label: '처음', level: 0 },
  { id: 'work', label: '작업', level: 1 },
  { id: 'path', label: '이력', level: 2 },
  { id: 'craft', label: '역량', level: 3 },
  { id: 'proof', label: '수상', level: 4 },
  // the river is crossed between level 4 and 5
  { id: 'magno', label: 'MAGNO', level: 5 },
  { id: 'contact', label: '연락', level: 6 },
] as const;

export type ChapterId = (typeof chapters)[number]['id'];
