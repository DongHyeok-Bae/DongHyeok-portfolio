// Strings of the home chapter `research` (src/components/sections/home/Research.astro and
// ./research/**). Owned by its section agent.
//
// Numbers never live here: values come from the content entries (with their `source`). These are
// the words set around them. IoU is always called IoU (never accuracy), per class.
import type { Pair } from './types';

export const research = {
  'research.scene.en': { ko: 'From raster plans to multi-storey *BIM*', en: 'From raster plans to multi-storey *BIM*' },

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

  /** The list of smaller studies. */
  'research.minor.title': { ko: '이어진 연구', en: 'Related studies' },
} as const satisfies Record<`research.${string}`, Pair>;
