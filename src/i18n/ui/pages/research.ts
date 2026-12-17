// Strings of the home chapter `research` (src/components/sections/home/Research.astro and
// ./research/**). Owned by its section agent.
//
// Numbers never live here: values come from the content entries (with their `source`). These are
// the words set around them. IoU is always called IoU (never accuracy), per class.
import type { Pair } from './types';

export const research = {
  'research.scene.en': { ko: 'From raster plans to multi-storey *BIM*', en: 'From raster plans to multi-storey *BIM*' },

  // ── the speech-synthesis study (BUD, 2024; ./research/Voice.astro, added 2026-12-17) ──
  // Only original recordings are on the page (public/audio/bud/README.md): the own-voice sentence is
  // from the validation list (not used in training); the speech clips are training data. The heading
  // and the note say so; the synthesis tag below is used once a synthesized file is in Voice.astro's READY.
  'research.voice.listen': { ko: '들어 보기 · 원음', en: 'Listen · original recordings' },
  'research.voice.note': {
    ko: '누를 때만 재생. 본인 음성은 학습에 쓰지 않은 검증 문장, 연설 음성은 학습 데이터. 모델의 합성 결과는 연구 페이지에 정리.',
    en: 'Plays only when pressed. The own-voice clip is a held-out sentence, not used in training; the speech clips are training data. The model\'s synthesis is described on the study page.',
  },
  'research.voice.tag.real.own': { ko: '원음 · 본인 녹음(검증 문장)', en: 'Recording · own voice (held out)' },
  'research.voice.tag.real.speech': { ko: '원음 · 문재인 전 대통령 연설(학습 데이터)', en: 'Recording · former President Moon Jae-in, speech (training data)' },
  'research.voice.tag.synth': { ko: 'AI 합성 음성 · 연구 시연', en: 'AI synthesis · research demo' },
  'research.voice.own.1': { ko: '“싫다는 말 듣는 것보단 싫은 일 만들어 주지 않는 게 빠를 거예요.”', en: 'A sentence kept out of training (Korean)' },
  'research.voice.speech.1': { ko: '“기회는 찾는 자의 몫이고 도전하는 자의 몫이라고 했습니다.”', en: '“Opportunity belongs to those who seek it and dare to try.” (Korean)' },
  'research.voice.speech.2': { ko: '“끝날 때까지 끝난 게 아닙니다.”', en: '“It is not over until it is over.” (Korean)' },
  'research.voice.more': { ko: '음성 합성 연구 전체 보기', en: 'The whole speech study' },
  'research.voice.moreLine': { ko: '데이터, 학습 단계, 학습 곡선, 서버까지', en: 'Data, training runs, curves and the server' },

  /** Accessible names of the blocks. */
  'research.flag.label': { ko: '평면도 → 다층 BIM 변환 연구 그림', en: 'Figures from the floor-plan to BIM study' },
  'research.more.label': { ko: '그 밖의 연구', en: 'More research' },

  /** The segmentation figure is cropped to its DH1 half, so it gets its own caption. */
  'research.fig.seg': { ko: '남산 1층 도면 위에 겹친 DH1 벽 분할 결과', en: 'DH1 wall mask laid over the Namsan ground-floor plan' },

  /** DH2 validation IoU, set on the world. {model} = DH2. */
  'research.iou.label': { ko: '분할 모델 {model}의 검증 IoU, 클래스별', en: 'Validation IoU of the {model} segmentation model, per class' },
  'research.iou.structure': { ko: '구조', en: 'Structure' },
  'research.iou.window': { ko: '창', en: 'Window' },
  'research.iou.door': { ko: '문', en: 'Door' },

  /** The link to /work/magno-research. {figs} figures, {versions} versions (counted from the work entry). */
  'research.flag.more': { ko: '변환 연구 전체 보기', en: 'The whole study' },
  'research.flag.moreLine': { ko: '그림 {figs}장, 판본 {versions}개', en: '{figs} figures, {versions} versions' },

  /** The LLM comparison, when the label does not name whose score is whose (value 'LLM / in-house'). */
  'research.llm.them': { ko: 'LLM 에이전트', en: 'LLM agent' },
  'research.llm.us': { ko: '자체 ver1', en: 'In-house v1' },

  /** Two manuscripts (no submission or publication claimed). Titles as written in the manuscripts;
      the English lines describe them. Role and page facts: content entry research-manuscripts. */
  'research.doc1.kicker': { ko: '원고 ①', en: 'Manuscript 1' },
  'research.doc2.kicker': { ko: '원고 ②', en: 'Manuscript 2' },
  'research.doc1.title': {
    ko: '전이학습과 그래프 기반 벡터화를 이용한 건축 평면도 구조요소 추출',
    en: 'Structural elements from architectural floor plans with transfer learning and graph-based vectorisation',
  },
  'research.doc2.title': {
    ko: 'MAGNO를 이용한 래스터 건축 평면도의 구조요소 추출과 다층 3차원 모델 생성',
    en: 'Structural elements and multi-storey 3D models from raster floor plans with MAGNO',
  },
  'research.doc1.role': { ko: '공동 제1저자', en: 'Co-first author' },
  'research.doc.pages': { ko: '{n}쪽', en: '{n} pages' },
  'research.doc.figs': { ko: '그림 {f} · 표 {t}', en: '{f} figures · {t} tables' },

  /** The collaboration, once, in the sky: one display line and the lab's full name under it. */
  'research.lab.title': { ko: 'AiAEL × MAGNO 연구 협력', en: 'MAGNO × AiAEL research collaboration' },
  'research.lab.name': {
    ko: '경희대학교 인공지능 기반 건축공학 연구실',
    en: 'AI-based Architectural Engineering Lab, Kyung Hee University',
  },

  /** The segmentation result on home: one rounded range (validation IoU per class, lowest to highest). */
  'research.iou.one': { ko: '평면도 속 구조·창·문 분할', en: 'Structure, window and door segmentation on floor plans' },
  'research.iou.note': { ko: 'IoU, 검증 세트', en: 'IoU, validation set' },

  /** The two manuscripts as one row of the list (titles and pages are on the work page). */
  'research.docs.row': { ko: '연구 원고 2편: 구조요소 추출 · 다층 3D 모델 생성', en: 'Two manuscripts: structural elements and multi-storey 3D models' },

  /** The list of smaller studies. */
  'research.minor.title': { ko: '그 밖의 연구', en: 'More research' },
} as const satisfies Record<`research.${string}`, Pair>;
