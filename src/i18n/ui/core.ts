// Core UI strings. Owned by the main session. Other streams add their own keys in
// ./components.ts (design system) and ./pages.ts (assembly); keys must not repeat across files.

type Pair = { readonly ko: string; readonly en: string };

export const core = {
  // shell
  'skip.main': { ko: '본문으로 건너뛰기', en: 'Skip to content' },
  'nav.label': { ko: '장 이동', en: 'Chapters' },
  'nav.menu': { ko: '메뉴', en: 'Menu' },
  'nav.close': { ko: '닫기', en: 'Close' },
  'nav.home': { ko: '홈', en: 'Home' },
  'nav.archive': { ko: '전체 기록', en: 'Archive' },
  'nav.top': { ko: '맨 위로', en: 'Back to top' },
  'lang.label': { ko: '언어', en: 'Language' },
  'lang.ko': { ko: '한국어', en: 'Korean' },
  'lang.en': { ko: '영어', en: 'English' },

  // home chapters (ids in src/data/profile.ts)
  'chapter.top': { ko: '배동혁', en: 'DongHyeok Bae' },
  'chapter.magno': { ko: 'MAGNO', en: 'MAGNO' },
  'chapter.clients': { ko: 'AX 사례', en: 'AX work' },
  'chapter.products': { ko: '만든 서비스', en: 'Products' },
  'chapter.research': { ko: '연구', en: 'Research' },
  'chapter.build': { ko: '건축공학 프로젝트', en: 'Architectural engineering' },
  'chapter.proof': { ko: '수상·발표', en: 'Awards and talks' },
  'chapter.contact': { ko: '연락', en: 'Contact' },

  // nature of an activity (src/content.config.ts → activities.nature)
  'nature.company': { ko: '회사', en: 'Company' },
  'nature.product': { ko: '자체 서비스', en: 'Product' },
  'nature.client': { ko: '고객 과업', en: 'Client work' },
  'nature.research': { ko: '연구', en: 'Research' },
  'nature.build': { ko: '건축공학 프로젝트', en: 'Engineering project' },
  'nature.award': { ko: '수상', en: 'Award' },
  'nature.talk': { ko: '발표', en: 'Talk' },
  'nature.program': { ko: '프로그램', en: 'Program' },
  'nature.service': { ko: '복무', en: 'Service' },
  'nature.stopped': { ko: '멈춘 시도', en: 'Stopped' },

  // status
  'status.live': { ko: '운영 중', en: 'Live' },
  'status.ongoing': { ko: '진행 중', en: 'Ongoing' },
  'status.done': { ko: '완료', en: 'Done' },
  'status.stopped': { ko: '중단', en: 'Stopped' },

  // dates
  'date.now': { ko: '현재', en: 'present' },

  // shared labels
  'label.role': { ko: '역할', en: 'Role' },
  'label.team': { ko: '팀', en: 'Team' },
  'label.period': { ko: '기간', en: 'Period' },
  'label.client': { ko: '발주처', en: 'Client' },
  'label.stack': { ko: '기술', en: 'Stack' },
  'label.tools': { ko: '도구', en: 'Tools' },
  'label.links': { ko: '링크', en: 'Links' },
  'label.versions': { ko: '판본', en: 'Versions' },
  /** Client work: meetings, reports and releases in order (they are not versions). */
  'label.timeline': { ko: '진행', en: 'Timeline' },
  /** Research done with a lab or an institution. */
  'label.collab': { ko: '협력', en: 'Collaboration' },
  'label.education': { ko: '학력', en: 'Education' },
  'label.research': { ko: '연구 협력', en: 'Research collaboration' },
  'label.email': { ko: '이메일', en: 'Email' },
  'label.company': { ko: '회사', en: 'Company' },

  // shared buttons
  'action.more': { ko: '자세히', en: 'Details' },
  'action.open': { ko: '열기', en: 'Open' },
  'action.next': { ko: '다음 작업', en: 'Next' },
  'action.prev': { ko: '이전 작업', en: 'Previous' },
  'action.all': { ko: '전체', en: 'All' },
  'action.copy': { ko: '복사', en: 'Copy' },
  'action.copied': { ko: '복사됨', en: 'Copied' },
  'action.play': { ko: '재생', en: 'Play' },
  'action.pause': { ko: '멈춤', en: 'Pause' },
} as const satisfies Record<string, Pair>;
