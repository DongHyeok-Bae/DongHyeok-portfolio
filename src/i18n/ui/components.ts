// UI strings for shared components. Owned by the design-system stream (B1, then U1 for UI v2).
// Keys are prefixed by component ('film.', 'photo.', 'scene.', 'gallery.', 'stat.' …).
// Shared words (status.*, nature.*, label.*, action.*) live in ./core.ts; do not repeat them here.
// The chrome's strings (header, language switch, chapter index, bottom bar, footer, lightbox, motion
// toggle) moved here from src/components/chrome/strings.ts at assembly, with the same keys.
// Korean ends in noun form; English is short and plain.

type Pair = { readonly ko: string; readonly en: string };

export const components = {
  // <Film>: one toggle button whose pressed state means "paused" (constant name, ARIA toggle pattern)
  'film.toggle': { ko: '영상 멈춤', en: 'Pause video' },
  'film.paused': { ko: '멈춘 영상', en: 'Paused video' },
  'film.seconds': { ko: '{s}초', en: '{s} s' },
  /** The sound button of a film that keeps its sound (pressed = sound on). */
  'film.sound': { ko: '소리 켜기', en: 'Turn sound on' },
  /** Audio samples (src/components/ui/VoiceSample.astro). */
  'voice.play': { ko: '{label} 듣기', en: 'Play {label}' },
  'voice.stop': { ko: '{label} 멈춤', en: 'Stop {label}' },

  // <Photo zoom>
  'photo.zoom': { ko: '{alt} 크게 보기', en: 'View larger: {alt}' },

  // <SceneTitle cue>
  'scene.scroll': { ko: '스크롤', en: 'Scroll' },

  // <HGallery hint>
  'gallery.hint': { ko: '옆으로 넘겨 보기', en: 'Scroll sideways' },

  // <StatCounter asOf>
  'stat.asof': { ko: '{date} 기준', en: 'as of {date}' },

  // chrome and shell (src/components/chrome/*, src/components/shell/*), from stream B2
  'header.nav': { ko: '주 메뉴', en: 'Main menu' },
  'langswitch.label': { ko: '언어 선택', en: 'Choose language' },
  'index.label': { ko: '장 목록', en: 'Chapters' },
  'bottombar.scroll': { ko: '스크롤', en: 'Scroll' },
  'footer.site': { ko: '회사 홈페이지', en: 'Company site' },
  'footer.kakao': { ko: '카카오톡', en: 'KakaoTalk' },
  'footer.kakaoCopy': { ko: '카카오톡 {id}, ID 복사', en: 'KakaoTalk {id}, copy ID' },
  'footer.copied': { ko: '{value} 복사됨', en: '{value} copied' },
  'footer.newTab': { ko: '새 탭에서 열림', en: 'opens in a new tab' },
  'lightbox.label': { ko: '사진 크게 보기', en: 'Photo viewer' },
  'lightbox.prev': { ko: '이전 사진', en: 'Previous photo' },
  'lightbox.next': { ko: '다음 사진', en: 'Next photo' },
  'motion.pause': { ko: '움직임 멈춤', en: 'Pause motion' },
  'motion.play': { ko: '움직임 다시 재생', en: 'Play motion' },

  // UI v2 chrome: the floating dock (src/components/chrome/Dock.astro)
  'dock.chapters': { ko: '장 이동', en: 'Chapters' },
  'dock.pages': { ko: '페이지 이동', en: 'Pages' },
  'dock.more': { ko: '더보기', en: 'More' },
  'dock.all': { ko: '모든 장', en: 'All chapters' },
  'dock.home': { ko: '처음으로', en: 'Home' },
  /** The first chapter's name in the dock (the header and the h1 already carry the person's name). */
  'dock.top': { ko: '처음', en: 'Top' },

  // <SplitStage> / <OutlineTitle> / tiles
  'split.stage': { ko: '사진·영상 무대', en: 'Media stage' },
} as const satisfies Record<string, Pair>;
