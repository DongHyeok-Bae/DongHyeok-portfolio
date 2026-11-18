# UI 겹 사용법

「별을 보며 쌓는 모래 계단」. 사이트는 두 겹이다. 뒤에는 살아 움직이는 3D 사막(`src/world`, 다른 세션), 그 위에 글·사진·부품이 도면 주석처럼 얹힌다. 이 문서는 **위 겹**(토큰, 아이콘, 부품, 움직임)을 쓰는 법이다. 실물은 `/concept`에서 본다.

네 가지만 기억하면 된다.

1. **월드 위의 글과 사진은 항상 어두운 막 위에.** `data-veil`(그라데이션)이나 `<Panel>`. 블러는 쓰지 않는다.
2. **보는 것은 직각, 누르는 것은 알약.** 사진·틀은 모서리 0, 버튼·칩은 `--r-pill`.
3. **UI에서 강의 색(`--river`)은 '진행 중' 표시와 초점 표시에만.** 강 자체는 3D 월드가 그린다.
4. **움직임은 `data-` 속성으로 붙인다.** 스크립트를 따로 쓰지 않는다. 숨기는 것은 CSS가 `.js` 아래에서만 한다.

번호·레벨 표기는 실제 순서가 있는 곳(장, 계단, 과정, 판본)에만 쓴다.

## 불러오는 경로

```astro
---
import Icon from '@/icons/Icon.astro';
import Photo from '@/components/ui/Photo.astro';
import Panel from '@/components/ui/Panel.astro';
import StairProgress from '@/art/StairProgress.astro';
---
```

스타일(`fonts.css`, `tokens.css`, `base.css`)과 움직임 스크립트(`src/scripts/ui/index.ts`)는 `Base.astro`가 이미 불러온다.

## 월드 위에 올리기

| 방법 | 쓰는 곳 |
|---|---|
| `<section data-veil="rise">` | 장. 풍경이 위에서 아래로 어두운 바닥으로 바뀐다(아래 끝은 다시 풀린다) |
| `<div data-veil="floor">` | 사진 격자, 목록, 표. 위아래가 풍경으로 풀리는 고른 바닥 |
| `<p data-veil="glow">` | 열린 풍경 위의 한 줄(Hero의 한 줄). 글 뒤에만 번지는 막 |
| `class="on-world"` | 막 없이 올리는 **아주 큰 제목**에만(글자 그림자) |
| `<Panel>` | 연락처, 표, 메뉴처럼 묶인 정보. 불투명에 가까운 면 + 위쪽 빛 + 아래 그림자 |
| 막 없음 | 장과 장 사이. 월드가 그대로 보이는 구간 |

- 사진(`<Photo>`)은 가는 테두리와 아래로 떨어지는 그림자를 기본으로 가진다. 따로 카드로 감싸지 않는다.
- 선 버튼과 칩은 자체로 어두운 바탕(`--night-60`)을 가진다.
- `body`에 `overflow-x: clip`이 있어 막이나 기울어진 사진이 화면 밖으로 나가도 가로 스크롤이 생기지 않는다.

## 토큰 (`src/styles/tokens.css`)

| 종류 | 이름 | 쓰임 |
|---|---|---|
| 바탕 | `--night` `#020A18`, `--night-deep` `#071226`, `--night-rise` `#0D1B36` | 바탕 / 사진 틀 뒤 / 눌린 면, 빈 틀 |
| 막 | `--night-60` `--night-80` `--night-92` | 큰 제목 뒤 / 제목·한 줄 뒤 / 사진 격자·목록의 바닥 |
| 면 | `--surface`, `--surface-raised` | 패널·메뉴 / 패널 위의 패널 |
| 글자·선 | `--star` `#D5E0FF` | 본문, 선 (밤 위 15.1:1) |
| | `--star-80`, `--star-60` | 긴 문단 (9.7:1) / 캡션·주석 (5.8:1). **글자는 60까지만** |
| | `--star-40` `--star-20` `--star-10` `--star-05` | 가는 선 / 테두리 / 레벨선 / 옅은 면 |
| 강 | `--river` `#4DE1FF`, `--river-40`, `--river-12` | '진행 중' 표시, 초점 표시 |
| 모래 | `--sand` `#CDBB95`, `--sand-60`, `--sand-30` | 쌓은 것, 받은 상 |
| MAGNO | `--magno-teal` `#14938A`, `--magno-teal-light` `#55C7BD` | MAGNO 장에서만 |
| 깊이 | `--edge-light`, `--shadow-lift`, `--shadow-float`, `--text-halo` | 위쪽 빛 / 사진 그림자 / 패널 그림자 / 월드 위 글자 그림자 |
| 글꼴 | `--font-sans`, `--font-mono` | Wanted Sans Variable / Commit Mono(숫자·연도·EL·판본에만) |
| 글자 크기 | `--fs-note` 12 · `--fs-small` 14 · `--fs-body` 17 · `--fs-lead` 20 · `--fs-h3` 24 · `--fs-h2` · `--fs-h1` · `--fs-display` | display는 Hero의 이름 하나에만 |
| 굵기 | `--fw-regular` 400 · `--fw-medium` 500 · `--fw-bold` 700 · `--fw-black` 800 | |
| 간격 | `--space-1`(4) … `--space-8`(72), `--space-9`(장 사이) | |
| 배치 | `--gutter`, `--measure`, `--page-max` | `.wrap`이 gutter + 최대 폭을 준다 |
| 선 굵기 | `--line-hair` 1px · `--line` 1.25px · `--line-cut` 2.25px | |
| 모서리 | `--r-sheet` 0 · `--r-tag` 2px · `--r-panel` 6px · `--r-pill` | |
| 겹침 | `--z-world` -1 · `--z-raised` 10 · `--z-header` 50 · `--z-progress` 60 · `--z-menu` 70 · `--z-zoom` 90 · `--z-skip` 100 | |
| 시간 | `--dur-fast` 120ms · `--dur` 220ms · `--dur-slow` 480ms · `--dur-reveal` 900ms | |
| 가감속 | `--ease`, `--ease-out`(등장), `--ease-stack`(단이 내려앉는 느낌) | |
| 해치 | `--hatch-sand` | CSS 배경용 모래 점 무늬 |

글자 도우미 클래스: `.t-display` `.t-h1` `.t-h2` `.t-h3` `.t-lead` `.t-small` `.t-note`(mono 주석) `.t-num`(문장 속 숫자만 mono) `.wrap` `.visually-hidden` `.on-world`.

## 움직임 (`src/scripts/ui/`)

속성만 붙이면 된다. 모두 `transform`/`opacity`만 움직이고, 화면에 들어올 때 한 번 재생된다. `prefers-reduced-motion`이면 아무것도 숨기지 않고 움직이지 않는다. 스크립트가 꺼져 있거나 실패해도 내용은 보인다.

| 속성 | 효과 | 붙이는 곳 |
|---|---|---|
| `data-reveal="lines"` | 줄마다 가려졌다 올라온다 | 글자만 든 큰 제목(`<br>` 가능) |
| `data-reveal="rise"` | 한 덩어리가 아래에서 떠오른다 | 문단, 블록 |
| `data-reveal="stagger"` | 자식들이 차례로 떠오른다 | 목록, 버튼 묶음, 숫자 묶음 |
| `data-reveal="sand"` | 덮인 모래가 쓸려 나가며 사진이 드러난다 | `<Photo reveal>`이 붙여 준다 |
| `data-reveal="level"` | 레벨선이 그어지고 ▽가 내려앉고 제목이 올라온다 | `<ChapterTitle>`이 기본으로 붙인다 |
| `data-count` | 첫 숫자가 0에서 세어 올라온다(`153`, `0.92`, `2,400`, `6단계`) | `<Dim count>` 또는 숫자 요소 |
| `data-magnet` | 포인터 쪽으로 끌려오고 놓으면 튕겨 돌아간다(마우스만) | `<Button magnet>` |
| `data-tilt` | 포인터를 따라 기울고 사진이 반대로 밀린다(마우스만) | `<Photo tilt>` |
| `data-parallax="0.08"` | 스크롤에 따라 천천히 어긋난다 | `<Photo parallax>` 또는 아무 요소 |
| `data-marquee` | 끝없이 흐르는 띠. 스크롤하면 빨라진다 | `<Strip>` |
| `data-filter-chips="#목록"` | 칩으로 목록 거르기 | 아래 예시 |

옵션: `data-reveal-delay="0.2"`(초), `data-reveal-start="top 70%"`(시작 위치, 기본 `top 88%`).

```astro
<h2 class="t-h1" data-reveal="lines">건축을 배웠고,<br />도면을 읽는 AI를 만듭니다</h2>
<p class="t-lead" data-reveal="rise" data-reveal-delay="0.2">…</p>
<ul data-reveal="stagger">…</ul>

<!-- 칩으로 거르기: 칩은 data-filter, 항목은 data-tags(공백으로 여러 개) -->
<div data-filter-chips="#work-grid">
  <Chip pressed count={10} data-filter="all">전체</Chip>
  <Chip count={4} data-filter="ai-vision">AI·비전</Chip>
</div>
<ul id="work-grid">
  <li data-tags="ai-vision live-service">…</li>
</ul>
```

- 칩을 누르면 `aria-pressed`가 바뀌고, 맞지 않는 항목에 `hidden`이 붙는다. 대상 목록에는 `ui:filter` 이벤트(`detail.value`)가 간다. 역량 섹션처럼 다른 것도 따라 바뀌어야 하면 이 이벤트를 듣는다.
- 나중에 넣은 내용에 효과를 걸려면 그 요소에서 `ui:init`을, 다시 재생하려면 `ui:replay`를 보낸다: `el.dispatchEvent(new CustomEvent('ui:replay', { bubbles: true }))`.
- 등장 효과로 숨기는 CSS는 `base.css`에 있다. 직접 숨겨야 한다면 반드시 `.js` 아래에서만(`.js .x { opacity: 0 }`), 그리고 `prefers-reduced-motion: no-preference` 안에서만.
- 첫 화면 사진(`priority`)에는 `reveal`을 쓰지 않는다(LCP가 늦어진다).
- 모든 요소에 걸지 않는다. 장 제목, 대표 사진, 숫자처럼 눈이 가야 할 곳에만.

## 아이콘 (`src/icons/`)

```astro
<Icon name="level" />
<Icon name="arrow-out" size={16} />
<Icon name="mail" label="이메일" />   <!-- 글자 없이 혼자 쓰일 때만 label -->
```

24 격자, 선은 크기와 상관없이 1.25px, 색은 글자색.

| 묶음 | 이름 |
|---|---|
| 방향 | `arrow-out`(바깥 링크) `arrow-right` `arrow-left` `arrow-down` `arrow-up` |
| 조작 | `close` `menu` `plus` `play` `pause` `zoom` `copy` `check` `filter` |
| 연락 | `mail` `repo`(GitHub 자리) `chat`(카카오톡 자리) |
| 도면 기호 | `level` `section` `grid` `dimension` `north` |
| 이야기 | `star` `stairs` `river` `sand` `attempt`(멈춘 시도) |
| 매체 | `photo` `video` `document`(수료증) `award`(수상) |
| 프로젝트 정보 | `period` `role` `team` `stack` `tool` |
| 분야 | `building` `plan` `box3d` `evac` `scan`(AI·비전) `column`(건축) `live`(운영 중) |

새 아이콘은 `src/icons/icons.ts`에 같은 문법으로 추가한다.

## 부품 (`src/components/ui/`)

### Photo: 모든 사진은 이것으로

```astro
<Photo src={entry.data.cover} alt={entry.data.coverAlt} ratio="16 / 10" sizes="(min-width: 60rem) 50vw, 100vw" reveal tilt />
<Photo src={p.src} alt={p.alt} caption={p.caption} ratio="4 / 3" frame note="2025.12" zoom />
<Photo src={hero} alt="…" priority />
```

| 속성 | 기본 | 설명 |
|---|---|---|
| `src` `alt` | 필수 | `src`는 콘텐츠 스키마의 `image()` 값 그대로 |
| `caption` | | 사진 아래 한 줄 |
| `widths` | `[480, 800, 1200, 1600]` | 원본보다 큰 폭은 자동으로 빠진다 |
| `sizes` | 화면 폭 전체 | **실제 보이는 폭을 꼭 적는다** |
| `priority` | `false` | 첫 화면 사진만 `true` |
| `ratio` | 원본 비율 | 자를 비율. `"4 / 3"`, `"16 / 10"` |
| `fit` | `cover` | `contain`이면 자르지 않는다(상장·수료증) |
| `frame` | `false` | 도면 모서리 표시. 썸네일은 `frame="sm"` |
| `note` | | `frame`과 함께: 왼쪽 아래 mono 주석(날짜) |
| `zoom` | `false` | `<a data-zoom>`로 감싼다(`data-zoom-width/height/caption` 포함). 확대 보기 스크립트는 아직 없다 |
| `reveal` | `false` | 모래가 쓸려 나가는 등장. `revealDelay={0.1}`로 옆 사진과 시차 |
| `tilt` | `false` | 포인터를 따라 기울기. `ratio` 필요 |
| `parallax` | `false` | 스크롤 시차. `true`는 0.08, 숫자로 조절. `ratio` 필요 |

### Panel: 월드 위에 뜨는 면

```astro
<Panel>…</Panel>
<Panel tone="raised" pad="lg" corners as="aside">…</Panel>
```

속성: `tone`(`surface` | `raised`), `pad`(`none` | `sm` | `md` | `lg`), `corners`(도면 모서리 표시, 한 화면에 하나만), `as`. 모든 항목을 패널로 감싸지 않는다: 사진은 스스로 뜨고, 목록은 `data-veil` 위에 놓는다.

### Strip: 흐르는 사진 띠

```astro
<Strip label="대표 작업 사진" speed={36}>
  {covers.map((c) => <Photo src={c.src} alt={c.alt} ratio="4 / 3" sizes="20rem" widths={[320, 640]} />)}
</Strip>
```

속성: `label`(필수), `speed`(초당 px), `direction`(`left` | `right`), `item`(한 장의 폭). 마우스를 올리거나 안에 초점이 가면 멈춘다. 움직임을 줄인 환경에서는 옆으로 넘기는 평범한 줄이 된다.

### Button: 알약형 버튼

```astro
<Button variant="solid" href="/work/magno" iconEnd="arrow-right" magnet>작업 보기</Button>
<Button icon="copy" data-copy={email}>이메일 복사</Button>
<Button icon="repo" label="GitHub 열기" href="https://github.com/…" />
```

속성: `href`, `variant`(`solid` 화면의 주 동작 하나 | `line` | `quiet`), `size`(`md` | `sm`), `icon`, `iconEnd`, `label`(아이콘만 있을 때), `magnet`. 누르면 살짝 눌린다(기본).

### Chip: 필터 칩

```astro
<Chip pressed count={10} data-filter="all">전체</Chip>
<Chip href="#work">작업</Chip>
```

`<button aria-pressed>`. 눌린 채움은 왼쪽에서 차오른다. `count`는 mono 위첨자. `href`를 주면 링크 칩.

### Tag, Status, Note, Dim, ChapterTitle, Frame

```astro
<Tag>Three.js</Tag>  <Tag tone="sand" icon="award">대상</Tag>  <Tag tone="teal">MAGNO</Tag>

<Status state="live" />  <Status state="done" />  <Status state="paused" />
<Status state="live" pulse>{site.status}</Status>          <!-- pulse는 화면에 하나만 -->

<Note>2025.10 – 2025.12</Note>  <Note tone="sand">ver A2</Note>  <Note leader>2026.01.17</Note>

<Dim value="153" label="커밋" count />                     <!-- 근거 있는 수치에만 -->
<Dim value="ver0" label="2025.11.22" size="sm" />

<ChapterTitle level={1} title="작업" line="사진을 누르면 과정이 열립니다.">
  <Fragment slot="aside">10</Fragment>
</ChapterTitle>
<ChapterTitle title="다음 프로젝트" as="h3" reveal={false} />

<Frame note="12초"><video … /></Frame>                      <!-- 사진이 아닌 것의 틀 -->
<Frame empty ratio="16 / 10" note="대표 사진 16:10" />
```

- `Status`의 `state`는 콘텐츠 `status` 값 그대로.
- `Note`는 숫자·연도·EL·판본에만. 문장은 `.t-small`.
- `ChapterTitle`의 `level`은 `chapters[].level`만(`EL +01`). 장이 아닌 제목은 `level`을 뺀다.

## 그림 (`src/art/`)

| 파일 | 쓰임 |
|---|---|
| `StairProgress.astro` | 계단 진행 표시(등각 투영). 아래 참고 |
| `StairList.astro` + `StairStep.astro` | 이력 계단. 아래 참고 |
| `ChildMark.astro` | 어린 나 실루엣. `pose`(`back` \| `side` \| `seat`), `size`, `ground`, `star`. **연락 섹션과 404에만** |
| `HeroArt.astro`, `River.astro` | 평면 단면도와 강 구분선. **주인공이 아니다.** 3D가 꺼진 기기의 정지 그림이나 작은 장식용 |
| `SandPattern.astro`, `sand.ts`, `child.ts` | 모래 해치 무늬, 점 생성, 인물 도형 |

### 계단 진행 표시

```astro
<StairProgress current={0} />            <!-- 176px, 장 이름 표시 -->
<StairProgress current={0} size="sm" />  <!-- 112px, 이름 없음 -->
```

- 구조 약속은 그대로다: 뿌리 `nav[data-stair-progress]`, 각 단 `a[data-step="<레벨>"]`, 상태 `data-state="done" | "current" | "todo"`.
- **스크롤 연결은 이미 된다.** 페이지의 장 `<section>`에 `data-chapter="<id>"`가 있으면 `src/scripts/ui/progress.ts`가 화면 가운데의 장을 현재 단으로 만든다. 직접 조종하려면 `manual`을 준다.
- 아직 오르지 않은 단은 먹줄(가는 선)만, 오른 단은 한 단 높이만큼 솟아 쌓이고, 되돌아가면 가라앉는다. 지금 있는 단은 강의 색.
- 고정 위치는 쓰는 쪽에서: `position: fixed; z-index: var(--z-progress)`. 뒤에 어두운 번짐이 들어 있어 월드 위에서도 읽힌다.
- 상세 페이지에서는 `base="/"`. 한 페이지에 둘 이상이면 `uid`를 다르게.

### 이력 계단

오른쪽에 계단 단면이 서고, 각 단의 내용은 왼쪽으로 뻗은 레벨선 위에 놓인다. **가장 높은(최근) 단을 DOM에서 먼저** 쓴다.

```astro
<StairList steps={3}>
  <StairStep k={2} state="ongoing" date="2026">…</StairStep>
  <StairStep k={1} date="2025.12">…</StairStep>
  <StairStep k={0} state="crumbled" date="2025"><p>디고라</p></StairStep>
  <StairStep k={0} date="2025.09">…</StairStep>
</StairList>
```

- `steps`: 실제 단 수(쌓은 단 + 진행 중인 단). `k`: 아래에서부터 0, 1, 2…
- `state`: `built`(기본) | `ongoing` | `crumbled`(점선, 이름과 연도만). 콘텐츠 `career.state`와 같다.
- `crumbled` 행은 단을 올리지 않는다. 바로 아래 쌓은 단과 같은 `k`를 준다(첫 단보다 앞선 시도는 `k={-1}`).
- 단이 많아 계단이 넓어지면 `<StairList steps={14} run="12px">`.

### 어린 나

얼굴과 웃음은 그리지 않는다. 고개를 들어 위를 보는 실루엣 하나. 시안 셋(`back` 뒷모습, `side` 옆모습, `seat` 첫 단에 앉은 모습) 중 사용자가 고르면 `child.ts`의 `childDefault`만 바꾸면 된다.

```astro
<ChildMark size={120} ground star label="위를 올려다보는 어린 나" />
```

## 파비콘·공유 이미지

- `public/favicon.svg`: 별과 계단 두 단(16px에서 인물은 읽히지 않는다).
- `public/og.jpg`: 1200 × 630, 3D 월드 전경(`public/world/top.webp`) 위에 이름과 한 줄. 월드 장면을 다시 뽑으면 이것도 다시 찍는다(2026-11-18 검토 세션).
