# 배동혁 포트폴리오 — 「금빛 꿈모래로 쌓는 계단」 (2026-12 개편)

배동혁 개인과 그의 회사 매그노(MAGNO)를 보여 주는 정적 포트폴리오 사이트다. 한국어(`/`)와 영어(`/en/`)로 만든다. 주 독자는 **MAGNO 고객·파트너와 투자·창업지원 심사자**다. 겉은 가볍게(장면, 사진, 한 줄), 안은 깊게(상세 페이지, 사진 확대, 모션그래픽) 만든다. 무엇을 해 왔는지와 무엇을 잘하는지는 구조와 사실로 드러낸다. 강점을 말로 내세우지 않는다.

개편 계획서: `C:\Users\dhbae\.claude\plans\functional-bouncing-knuth-of-c86d0f70-d0ae-44d9-a4f4-b20fe132d9f8.md` (2026-12-16 승인)

## 세션 공통 규칙

- **자기 담당 파일 밖은 고치지 않는다.** 담당은 지시문과 아래 '담당' 표에 따른다.
- 지휘 세션만 고치는 파일: `src/data/films.ts`, `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/content.config.ts`, `src/data/profile.ts`, `src/data/site.ts`, `src/layouts/`, `src/i18n/index.ts`, `src/i18n/ui.ts`, `src/i18n/ui/core.ts`, `src/styles/tokens.css`, `src/styles/fonts.css`, `CLAUDE.md`, `.gitignore`. 바꿔야 하면 직접 고치지 말고 보고에 적는다.
- **커밋, 브랜치 전환, `npm install`, `npm run build`를 하지 않는다.** 필요한 패키지는 보고에 적는다. 빌드는 자기 전용 폴더로만 한다: `npx astro build --outDir dist-<이름>`.
- 확인은 공용 개발 서버 **`http://localhost:4322`**에서 한다. 지휘 세션이 실제 저장소 경로에서 띄웠고, 새 페이지와 `/en/*`를 인식한다. 4321은 바탕화면 연결 폴더 경로에서 떠 있어 새로 만든 페이지 파일을 읽지 못하므로 쓰지 않는다. 서버를 새로 띄우지 않는다. 응답이 없을 때만 `npm run dev -- --port <지시문 포트> --ignore-lock`으로 띄운다(`--force` 금지). 콘텐츠 형식 검사는 `npx astro sync`로 한다.
- 숨겨진 미리보기 창에서는 화면 캡처가 잘리고 프레임이 돌지 않을 수 있다. 그때는 정지 상태와 수치로 검증하고, 움직임을 눈으로 보지 못했다고 보고에 적는다.
- 볼트(외장 `E:\SpareBrain\vault`, OMEN 사본 `C:\Users\dhbae\Desktop\Spare_Brain\vault`)와 바탕화면 자료는 **읽기만** 한다. 그 안에서 프로그램을 실행하거나 파일을 만들지 않는다. 예외는 이 저장소 자체다. 작업 부산물(영상 렌더 원본, 임시 파일)은 볼트 밖 `E:/SpareBrain/working/AI 작업 부산물/portfolio-films/`에 둔다.
- `.env`, 인증키·비밀번호 파일, `10_일기`는 열지 않는다. 비밀값 이름 후보(`Alice's  white rabbit`, `.secrets`, `test_gemini_api/README.md`, CafeGuard 봇 토큰, Pinata·AWS 키)는 열지 않으며 사이트에도 넣지 않는다.
- 끝나면 한 일, 만든 파일, 지휘 세션이 해 줄 일, 사용자에게 확인받을 것을 짧게 보고한다.

## 담당 (개편 중)

| 갈래 | 고치는 곳 |
|---|---|
| A. 3D 월드 | `src/world/**`, `src/components/world/**`, `src/art/ChildMark.astro`, `src/art/child.ts`, `public/world/**`, `src/pages/world.astro` |
| B. 디자인 시스템 | `src/styles/base.css`, `src/styles/motion.css`, `src/icons/**`, `src/components/ui/**`, `src/components/shell/**`, `src/components/chrome/**`(새), `src/scripts/ui/**`, `src/scripts/motion.ts`, `src/i18n/ui/components.ts`, `src/pages/dev/**`(새, 부품 견본), `scripts/subset-fonts.mjs` |
| C. 콘텐츠 | `src/content/activities/**`, `src/content/works/**`, `src/content/company/**`, `src/content/stack/**`, `src/assets/photos/**`, `public/clips/**`, `scripts/import-photo.mjs`, `scripts/import-clip.mjs` |
| D. 영상 | `motion-films/**`, `public/films/**`, `src/data/films/<id>.json`(영상마다 한 파일. `src/data/films.ts`는 모으기만 함) |
| 조립 | `src/views/**`(새), `src/pages/**`(world·dev 제외), `src/components/sections/**`, `src/motion/**`, `src/i18n/ui/pages.ts`, 옛 컬렉션·부품 정리 |

## 컨셉

> 2026-11-18: 평면 단면도 대신 3D 월드로 바꿨다. 2026-12-16: 영화 'Rise of the Guardians'의 샌디(Sandy) 팔레트와 분위기로 바꿨다. 모래는 스스로 빛나는 금빛 꿈모래이고, 하늘은 깊은 남색 밤이다. 강도 금빛 꿈모래 흐름으로 바뀌었다. 품질은 고품질이 기본이다. 영화의 캐릭터·형상·장면은 그리지 않고 색과 분위기만 가져온다.

사이트는 두 겹이다.

1. **3D 월드**(`src/world/`, three.js): 화면 뒤에 고정된 밤의 사막이다.
   - 별이 가득한 남색 하늘(남보라 천정 → 짙은 청 → 지평선 청록), 은하수, 보름달, 금백색 길잡이 별
   - 사막을 가로지르는 **금빛 꿈모래 흐름**, 사막과 계단을 감는 빛 리본
   - 금빛 모래알로 쌓이고 무너지는 계단
   - **스크롤이 곧 계단을 오르는 일**이다. 내리는 만큼 카메라가 오르고, 앞의 단은 모래가 모여 쌓이며, 지나온 단은 흩어지고, 되돌아가면 다시 쌓인다.
2. **UI 겹**(HTML/CSS): 월드 위에 놓인 글, 사진, 부품이다. **UI v2(2026-12-16 사용자 결정, 지침서 `C:\Users\dhbae\.claude\plans\portfolio-overhaul-research\ui-v2-brief.md`가 기준)**: 장마다 먼저 3D 장면과 모래 알갱이가 모여 생기는 큰 제목이 화면을 채운다(배경 막 없음). 이어서 내용이 **벤토 타일**(월드의 빛을 받는 밤 유리 타일)로 올라온다. 상세 페이지는 **고정 분할 화면**이다. 내비게이션은 **아래에 떠 있는 도크** 하나이고, 위쪽에는 KO|EN과 이름만 둔다. 흔한 둥근 카드, 칩 줄, 알약 버튼(도크 제외), 작고 빽빽한 글자, 장 전체를 덮는 막은 쓰지 않는다.

| 이야기 요소 | 사이트에서 쓰이는 곳 |
|---|---|
| 별이 수놓인 밤하늘 | 3D 하늘. 시선은 언제나 위쪽의 길잡이 별을 향한다 |
| 금빛 꿈모래 흐름 | 여정 중간(products와 research 사이)에서 계단이 흐름 위를 지나고, 카메라는 멈추지 않는다 |
| 모래알로 쌓는 계단 | 3D 계단. UI에서는 도크의 진행 링으로 이어진다 |
| 부서져도 다시 쌓는다 | 3D에서 단이 무너지고 다시 쌓인다. 멈춘 시도는 이름과 연도만 남긴다 |
| 어린 나 | 계단 첫 단에 앉아 별을 올려다보는 **금빛 꿈모래 알갱이로 된 작은 아이 형상**. 얼굴·표정은 없고, 담담하고 품위 있게 |

- **색**(`src/styles/tokens.css`):
  - 밤 `#071235`(바탕), `#050B24`, `#0E1B52`, `#16276E`
  - 꿈모래 `#FFF4C8` `#FFE39A` `#FFD36E` `#FFC23D`(대표 금색) `#FFA62B` `#F2811D`
  - 모래 본색 `#E9C27A` / `#B8862E`
  - 글자 `#EEF3FF` `#C3CEF0` `#8F9CCB`
  - 달무리 `#8FDDF0`(드물게), MAGNO 청록 `#14938A`
  - 금색은 빛이다. 숫자, 날짜, 활성 표시, 한 화면의 강조 하나에만 쓴다.
- **글꼴**(무료, OFL, 패키지 파일만):
  - **함렛 Variable**(제목, 큰 숫자. 200의 가는 거대 숫자와 800의 굵은 제목을 대비)
  - **프리텐다드 Variable**(본문, UI)
  - **Instrument Serif**(영문 제목. 이탤릭은 한 단어만)
  - **Geist Mono Variable**(주석, 날짜, 라벨)
  - 한 화면에 큰 제목은 하나만 둔다.
- **아이콘**: 전부 자체 SVG(`src/icons/`). 도면 기호 문법, 1.25px 선, 등장할 때 선이 그려진다. 활동 종류마다 아이콘이 있다. 외부 아이콘 라이브러리와 이모지는 쓰지 않는다.
- **움직임**:
  - Lenis 관성 스크롤과 GSAP ScrollTrigger를 함께 쓴다. 별도 스크롤 컨테이너는 쓰지 않는다. 모션 줄이기 설정에서는 기본 스크롤로 동작한다.
  - 효과: 글자 해독 등장(영문·숫자·주석은 고정 문자셋, 한글은 줄 단위로 모이며 등장), 금빛 모래 커서(정밀 포인터만), 사진이 모래로 모이고 흩어짐, 가로 갤러리(`build` 장), 페이지 전환 모래 쓸림, 숫자 세기, 기기 프레임 기울임.
  - 소리와 3D 나들이 모드는 넣지 않는다.
  - 모든 움직임은 `transform`/`opacity`(3D와 셰이더는 GPU)로 하고, `prefers-reduced-motion`에서는 멈춘다.

## 사이트 구조

```
[화면 뒤 고정] 3D 월드 — 스크롤에 따라 카메라가 꿈모래 계단을 오른다
[고정 크롬] 왼쪽 위 KO|EN · 이름 / 오른쪽 위 연락 / 아래 떠 있는 도크(장 아이콘 8 + 기록, 진행 링) · 모래 커서
00 top       배동혁 — 이름, 매그노(MAGNO) 대표, 한 줄, 학력 한 줄, 현장 사진, 사실 카운터
01 magno     MAGNO — MAGNO BIM 영상, 판본 계단, 피난 연결, AiAEL 연구 협력 → /magno
02 clients   고객 과업 — AX 자율안전점검(한국화재보험협회), 후속 계약, 2200(비욘드콘택트)
03 products  만든 서비스 — 톡센세, 2Dto3D, 동아리음, 디고라(짧은 카드), 멈춘 시도 한 줄
   ─── 금빛 꿈모래 흐름 ───
04 research  연구 — 평면도 → 다층 BIM 연구, 결트랙분해법, LLM 비교, 원고 2편
05 build     건축공학 프로젝트 — 가로 갤러리(빌라 사보아 BIM, 구조 실험, 에너지 시뮬레이션 …)
06 proof     수상·발표 — 3단계 수상, 현장 사진, 발표, 프로그램, 공군
   ─── 꼭대기 ───
07 contact   연락 — 꿈모래 아이 형상, 이메일 복사, magno.kr, GitHub, 카카오톡
/archive     전체 기록: 성격별 묶음 + 연도 필터 + 종류 아이콘
/work/<id>   상세: 대표 사진 → 문제·방법·결과 → 모션그래픽/영상 → 판본 → 갤러리 → 표 → 다음
/magno       회사: 사실, 서비스, 고객, 2026 일정
(영어는 같은 경로 앞에 /en)
```

장 `<section>`에는 `id`와 `data-chapter="<id>"`를 단다. 3D 월드와 도크가 이 표식으로 스크롤 위치를 읽는다. 장 목록은 `src/data/profile.ts`의 `homeChapters`, 3D 장면 위치는 `src/world/config.ts`의 `SCENE_P`(top, magno, clients, products, river, research, build, proof, summit, contact)다.

## 한영

- `astro.config.mjs`의 i18n 설정으로 한국어는 `/`, 영어는 `/en/`에 둔다. 페이지는 `src/views/*.astro`(언어를 받는 조립 부품)를 부르는 얇은 껍데기다.
- 콘텐츠의 보이는 글은 모두 `{ ko, en }` 짝이다(스키마의 `l10n`). 화면 문자열은 `src/i18n/ui/*.ts`, 도구는 `src/i18n/index.ts`(`pick`, `t`, `localePath`, `switchPath`, `formatPeriod`)에 있다. 부품은 `lang`을 prop으로 받는다.
- 왼쪽 위 `KO | EN`은 상대 언어의 같은 주소로 가는 링크다. 고른 언어는 `localStorage.lang`에 저장하고, `Base.astro`가 다음 방문 때 그 언어로 옮긴다.
- 영문 이름은 **DongHyeok Bae**, 회사는 **MAGNO**(한국어 첫 언급은 '매그노(MAGNO)')다.

## 기술

- Astro 7 정적 사이트, Node 24. CSS는 토큰 기반으로 직접 쓴다(Tailwind 없음). 프레임워크 런타임 없이 작은 바닐라 TS만 쓴다.
- Astro 7 문법: 스키마의 `z`는 `astro/zod`에서, 로더는 `astro/loaders`에서 가져온다. 모르는 API는 추측하지 말고 `node_modules/astro`의 타입이나 공식 문서를 확인한다.
- 콘텐츠는 `src/content/<collection>/<id>.md`의 프런트매터에 둔다. 새 컬렉션은 `activities`, `works`, `company`, `stack`이다(스키마 주석 참고). 옛 컬렉션(`projects`, `career`, `awards`, `skills`, `magno`)은 조립 단계에서 지운다.
- YAML 경로는 `/`를 쓰고 작은따옴표로 감싼다.
- 사진은 반드시 `astro:assets`를 거친다. 공용 `Photo` 부품, 기기 프레임 `DeviceFrame`, 영상 `Film`을 쓴다.
- 라이브러리: `three` 0.187(3D 월드 전용), `gsap` 3.15(ScrollTrigger, SplitText, ScrambleTextPlugin 포함), `lenis`. 그 밖의 패키지가 필요하면 보고에 적는다.
- CSS는 모두 페이지에 인라인으로 들어간다. 빌드 뒤 `modulepreload`를 다는 통합과, 내부 페이지(`/world`, `/dev`, `/concept`)를 지우는 통합이 있다.
- 글꼴 부분집합은 빌드 뒤 `npm run fonts:subset`(Python fontTools)으로 만든다. 돌리지 않아도 깨지지 않는다.
- **쓰지 않는 것**: 외부 CDN 스크립트, 넓은 면적의 `backdrop-filter`, 스크롤 방향을 바꾸는 가로채기, 소리.

**3D 월드 규칙**

- three.js는 첫 화면이 그려진 뒤 따로 불러온다(별도 묶음). 글과 사진은 3D와 무관하게 먼저 보인다.
- 캔버스는 화면 뒤에 고정된 한 장이다. 탭이 가려지면 멈추고, 스크롤이 없으면 프레임을 낮춘다.
- **품질 단계**: 하드웨어 GPU면 '높음'에서 시작하고, 측정한 프레임 시간으로만 해상도 → 단계 순으로 낮춘다. 단계는 높음(모든 효과) / 중간(입자·해상도 축소, dpr ≤ 1.25) / 낮음(최소 효과, 30fps) / 끔(정지 이미지)이다. `html`에 `data-world-tier`를 단다. 낮춘 상태 기억은 일정 시간이 지나면 사라진다.
- WebGL이 안 되거나 `prefers-reduced-motion`이면 정지 이미지(`public/world/`)를 쓴다.
- 하늘, 모래, 꿈모래, 리본은 셰이더·인스턴싱·GPU 입자로 만든다. 텍스처는 코드로 생성한다. 외부 텍스처와 모델은 받지 않는다.
- 2026-12-16 개편 결과:
  - 색은 `src/world/palette.ts` 하나에서 정한다. 그레이드는 AgX에 남색 그늘·금색 하이라이트 분할톤이고, 장면별 룩과 효과량은 `config.ts`의 `SCENE_FX`에 있다.
  - 하늘은 큐브맵에 나눠 굽는다. 은하수, 분광색 밝은 별, 서남서 보름달, 금백색 길잡이 별, 별똥별이 있다.
  - 사구는 Worker로 구운 높이맵을 카메라를 따라가는 동심 링으로 그린다. 바람 물결 노멀맵, 반짝임, 노이즈 텍스처는 시작할 때 코드로 만든다. 모래 셰이딩은 Journey식이다.
  - 계단은 꿈모래 재질이다. 녹아내리는 경계는 금빛이고, MSAA 단계에서는 alpha-to-coverage를 쓴다.
  - 강은 물이 아닌 **금빛 꿈모래 흐름**이다. 빛 리본의 머리가 모래를 비추고, 높음·중간 단계에는 GPGPU 입자 떼가 있다. 계단을 따라 안개가 깔리고, 높음 단계에는 별빛 기둥이 있다. 어린 나는 금빛 알갱이로 된 앉은 형상이다(3D와 `ChildMark` 모두).
  - 카메라: 진행값을 스프링으로 따라가고, 스크롤 속도에 따라 화각을 최대 6°, 기울기를 최대 3°까지 준다. 흐름 위를 낮게 스쳐 달 쪽으로 가고, 꼭대기에서 내려다보며, 연락 장에서 별을 본다.
  - 시작은 땅 먼저, 움직이는 것은 유휴 시간에 단계적으로 올린다.
  - 품질: 소프트웨어 렌더러는 '낮음'이다(끔이 아님). 낮춘 상태는 `localStorage 'world:quality'`에 30분 동안, 같은 GPU에서만 기억한다.
  - 엔진 묶음은 약 185KB(gzip)다.
  - 정지 이미지는 10장면 × (2560×1440 + 세로 1080×1920)이고 장당 150,000바이트 이하다(summit 가로판만 1920×1080). 다시 찍는 도구는 `E:/SpareBrain/working/AI 작업 부산물/portfolio-world/capture-posters.mjs`다.
- `html`에는 배경을 칠하지 않는다. `body` 배경이 캔버스로 전파되어야 고정된 3D 월드 위를 덮지 않는다.

**성능 예산**

| 항목 | 목표 |
|---|---|
| 홈 첫 화면 전송량(3D 묶음·영상 제외) | 1.5MB 이하 |
| 처음 실행되는 JS | 110KB(gzip) 이하. three.js 묶음은 지연 로딩 300KB(gzip) 이하 |
| 이미지 1장 | 표시 크기 기준 200KB 이하, 화면 밖은 지연 로딩, `width`/`height` 명시 |
| 영상(모션그래픽) | `preload="none"`, 한 편 30초·3MB 이하(1080p), 720p판 별도 |
| 3D | 높음 60fps, 일반 노트북 내장 그래픽 30fps 이상, 낮은 단계에서도 스크롤이 끊기지 않을 것 |
| Lighthouse(모바일, CPU 4배 감속) | 성능 85 이상, LCP 2.5초 미만, CLS 0.05 미만, TBT 300ms 미만 |

스크립트가 꺼져 있어도 본문과 사진은 보여야 한다. 등장 효과를 위해 숨길 때는 스크립트가 켜졌을 때만 숨긴다.

## 영상과 모션그래픽

- **모션그래픽 영상**은 HyperFrames(HeyGen, Apache-2.0)로 만든다. 스킬은 `.claude/skills/hyperframes*`에 있다. 장면 원본은 `motion-films/<id>/`(HTML+GSAP)에 두고, 사이트용 결과는 `public/films/<id>/`(mp4·webm, 1080p·720p, `poster.webp`)에 두며, 목록은 `src/data/films.ts`에 적는다. 휴대폰·노트북 프레임 안에서 실제로 쓰는 장면을 보여 준다.
- **재생 규칙**: 소리 없이, 화면에 절반 이상 보일 때만 재생하고, 화면 밖과 가려진 탭에서는 멈춘다. 멈춤 버튼이 있고, 모션 줄이기 설정에서는 첫 장면 이미지만 보여 준다. 설명은 글로 함께 둔다.
- **짧은 클립**(`public/clips/`)은 누르면 재생한다. 20초·2MB 이하, 소리 없음.
- **과정 모션그래픽**(`src/motion/*`, 인라인 SVG): `src/styles/motion.css` 주석이 기준이다. 속성이 없을 때의 모습이 완성된 그림이어야 하고, `[data-motion][data-armed]` 아래에서만 움직이며, `data-playing`으로 재생과 정지를 하고, 멈춤 버튼을 하나 둔다.

## 사람 표기 (2026-12-16 사용자 결정)

- **학력**은 「경희대학교 건축공학 · 컴퓨터공학 부전공」 한 줄만 쓴다. 연도, 재학, 유예, 학년, 학번, '학부연구생'은 쓰지 않는다. 다른 대학이나 '편입'은 어디에도 쓰지 않는다. 졸업·학위처럼 사실과 다른 말도 쓰지 않는다.
- **연구실**은 「AiAEL(경희대 인공지능 기반 건축공학 연구실)과 MAGNO 연구 협력」으로 쓴다. 연구 항목은 프로그램 이름이 아니라 주제로 이름 붙인다. 행사 이름에 '학부연구생'이 들어가면 행사명 없이 결과물만 싣는다.
- **연락처**는 이메일 `dhbae07@magno.kr`, magno.kr, GitHub, 카카오톡만 싣는다. 전화번호는 없다.
- **고객 공개**: 한국화재보험협회(AX), 비욘드콘택트(2200)는 이름·로고·화면 공개를 승인했다.
- **대회**: 상 이름은 사실대로 쓰고 'MAGNO 출품'으로 표기한다. 창의적종합설계는 교내 대상 → 성균관대 컨소시엄 대상 → 공학페스티벌 전국 본선 최우수상(산업통상부장관상)이고, 역할은 「MAGNO 대표·개발 총괄」, 팀은 '3인 팀'이다. 미석전은 '발표'로만 쓴다. 수상하지 못한 대회는 '9건(2022–2025)'처럼 개수로만 쓴다.
- **과목 산출물**은 「건축공학 프로젝트」로 결과물 중심으로 쓰고, 과목명·과제·학기라는 말은 쓰지 않는다.
- **싣는 기타 이력**: 공군 복무(2021–2023), 공군 창업경진대회 장려상(2022), 교육·발표(KICT BIM센터 세미나, 하나 소셜벤처 유니버시티, 구름톤 유니브·동아리음, 오클랜드 대학 공학 영어 과정, 동문회 발표).
- **빼는 것**: 장학, 기숙사 멘토, 국가근로, 어린 시절 탐구, 자격증, 국방부장관 오찬, 미확인 '첫 세미나'.
- **멈춘 시도**: BUD, DESCO, 과제 20분 컷, VeriBadge, TeeNFT는 이름과 연도만 쓴다. 디고라는 짧은 카드 하나로, 정치 주제 화면·영상 없이 둔다.
- **수치**: 톡센세 누적 사용자는 1,822명(2025.12 관리자 통계 기준)이다.
- **사진 속 사람**: 팀원 얼굴, 이름표, 포스터 속 팀원 사진·이름, 지도교수 이름은 모래 질감으로 흐리게 처리한다. 본인은 그대로 둔다.

## 문구

- **명사형 종결**로 쓴다("종이 도면 이미지에서 3D BIM 모델 생성."). 영어는 짧고 평이하게 쓴다. 한 줄 설명은 한국어 60자 안팎, 사진 캡션도 한 줄이다.
- 근거가 있는 사실과 수치만 싣는다. 수치에는 `source`를 적고, 출처마다 다르면 싣지 않고 `needsConfirm`에 적는다.
- **쓰지 않는 표현**:
  - 비유와 이야기체(계단·강·별을 문장으로 말하기), '직접', '한 장도', '국내 유일', '100% 자동'
  - IoU를 정확도라고 부르기, '정확도 92·95·98.6%', '도면을 읽는 AI'
  - 미래 계획과 내부 전략('다음 과제', 'B2B 가능성'), 강점을 직접 말하는 문장
- 옛 문구 중 옮기지 않는 것: BUD '13개 요양원 현장 검증 / VITS / 200 epoch', '48,000 학습 도면 / mIoU 85%+', 톡센세 '릴스 50만+ 유기적', 'AX 법규 RAG·PWA', '89.1%'.
- 메뉴는 평범한 이름을 쓴다. EL 표기는 작은 장식 주석으로만 쓴다.
- **싣지 않는 것**:
  - 사업자등록증, 성적표·학번·생년월일이 보이는 문서, 계약 금액
  - 내부 전략, 실존 인물 음성(BUD), 타인 대화·사용자 로그
  - 보안 서약 대상 hotel 도면, 사람 이름이 제목인 15층 건물 결과, 제3자 논문, 심리검사 결과지, 정치 주제 화면
- 화면 캡처에 보이는 이메일 주소, 브라우저 주소창, 작업표시줄은 잘라낸다.

## 사진·영상 들여오기

원본을 복사하지 말고 반드시 스크립트로 들여온다(축소, EXIF 제거, WebP 변환).

```bash
node scripts/import-photo.mjs "<원본 경로>" src/assets/photos/<slug>/<name>.webp [--max 2400] [--crop l,t,w,h] [--blur l,t,w,h] [--trim-top px] [--trim-bottom px] [--quality 86] [--lossless]
node scripts/import-clip.mjs "<원본 영상>" <slug>/<name> [--start 0] [--duration 8] [--height 720] [--crop w:h:x:y]
```

- 파일 이름은 영문 소문자·숫자·하이픈으로, 내용이 드러나게 짓는다.
- 사진 master는 장당 900KB 이하. 세로로 매우 긴 이미지는 의미 있는 구간만 잘라 넣는다.
- 공개해도 되는 MAGNO 시연 건물: digeut, 남산, 경희대 공학관, 서울서예박물관, 성균관대 CNS센터.

## 자료 위치

`V\` = `E:\SpareBrain\vault\`, `D\` = `C:\Users\dhbae\Desktop\`. 활동 63개 정리와 볼트 구역별 근거(경로 포함)는 `C:\Users\dhbae\.claude\plans\portfolio-overhaul-research\`의 JSON(`synthesis.json`, `vault-*.json`, `site-audit.json`, `world-realism.json`, `sandy-palette.json`, `fonts.json`, `reference-sites.json`)에 있다.

- 프로젝트 사실: `V\50_프로젝트\<이름>\<이름> 프로젝트 개요.md`
- 수상·수료 근거: `V\30_생활\지원·수상·자격\수상·수료·자격\<날짜_활동>\`
- 정리된 사진: `V\30_생활\지원·수상·자격\포트폴리오 사진\`
- 사업: `V\60_사업\4_MAGNO(매그노)\`, `V\60_사업\2_톡센세\`, `V\60_사업\사업 계보.md`
- MAGNO 사진·영상: `V\50_프로젝트\MAGNO BIM\Project_Magno\사진_및_영상\`, 발표: `V\50_프로젝트\MAGNO BIM\발표자료모음\`
- AX 실기기 캡처: `V\50_프로젝트\AX 자율안전점검\AX_SafetyInspectionSystem\문서\산출물\홍보발표_소재\261211_실기기E2E_캡처\`(`목록.md`의 가림 대상 확인)
- 과목 산출물(건축): `V\40_학습\대학\경희대학교\<연도>\<학기>\<과목>\내_산출물\`
- 대회 자료: `V\40_학습\대외학습\2026-11_창의적종합설계 경진대회\`
- 사용자가 직접 준 현장 사진 5장: `C:\Users\dhbae\.claude\uploads\c86d0f70-d0ae-44d9-a4f4-b20fe132d9f8\`
  - 미석전 발표: `12c0b969-image.png`
  - 공학페스티벌 전국 본선 로봇팔: `2d9b0dc3-image.jpg`
  - 성균관대 컨소시엄 무대 발표: `52d88f8d-image.webp`
  - 성균관대 컨소시엄 부스: `e864f244-image.jpg`
  - 성균관대 컨소시엄 발표(초록 장표): `6db800ab-image.jpg`
