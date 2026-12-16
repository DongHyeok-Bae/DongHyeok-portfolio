# UI 겹 사용법 v2 — 「몰입 장면 + 벤토 + 고정 분할」 (2026-12-16)

사이트는 두 겹이다. 뒤에는 3D 월드(`src/world`)가 고정되어 있고, 그 위에 글·사진·부품이 얹힌다. 이 문서는 **위 겹**을 쓰는 법이다. v2 지침서: `C:\Users\dhbae\.claude\plans\portfolio-overhaul-research\ui-v2-brief.md`.

실물 견본은 개발 서버의 **`/dev/ui`**(한국어)와 **`/dev/ui-en`**(영어)에서 본다. 실제 3D 월드와 도크 위에 v2 부품이 모두 있다. 견본 페이지는 빌드에서 빠진다. 옛 견본 `/dev/components`, `/dev/chrome`도 남아 있다(v1 부품, 새 옷).

담당: 디자인 시스템(U1). `src/styles/tokens.css`, `src/styles/base.css`, `src/components/ui/**`(SceneTitle 제외), `src/components/chrome/**`, `src/components/shell/**`, `src/scripts/ui/**`(sandtext·worldlink 제외), `src/i18n/ui/components.ts`, `src/views/layout.css`, `src/pages/dev/**`. 장면 제목 `SceneTitle`과 모래 글자 `sandtext.ts`, 월드 연결 `worldlink.ts`는 U2 담당이다.

## 여섯 가지 원칙

1. **3D가 무대, UI는 그 빛을 받는다.** 장 전체를 덮는 막은 없다. 내용은 **밤 유리 타일** 위에 놓이고 타일 사이로 월드가 보인다. 타일 테두리는 길잡이 별 쪽이 금빛으로 밝다.
2. **흔한 카드·알약 금지.** 타일은 내용 종류로 크기를 정하고, 같은 크기를 줄줄이 반복하지 않는다. 버튼은 「글자 + 화살표」 링크가 기본이고, 주요 행동만 유리 버튼(모서리 12)이다. **알약 모양은 아래 도크 하나뿐이다.**
3. **글자는 크게, 수는 적게.** 본문 18–19px, 한 줄 20–22px, 타일 제목 28–36px, 장 제목 12–18vw. 가장 작은 글자는 13px(캡션·법적 고지). 모노는 키커와 날짜에만. 한 화면 정보 3–5개.
4. **타일 안의 글은 셋까지.** 키커 하나(선택), 제목 하나, 한 줄 하나. 더 필요하면 상세 페이지로 보낸다.
5. **금색은 빛이다.** 숫자, 날짜, 활성 표시, 한 화면의 강조 하나.
6. **움직임은 `data-` 속성으로.** 0.6–1.2초, 튀지 않는 ease-out(`--ease-glide`). `transform`/`opacity`만(마스크 와이프·외곽선 채움은 `clip-path`, 링은 `stroke-dashoffset`). 모션 줄이기에서는 완성된 상태로 보인다. 첫 화면 LCP(이름·프로필 사진)는 숨기지 않는다.

## 불러오기

```astro
---
import Bento from '@/components/ui/Bento.astro';
import Tile from '@/components/ui/Tile.astro';
import MediaTile from '@/components/ui/MediaTile.astro';
import StatTile from '@/components/ui/StatTile.astro';
import LogoTile from '@/components/ui/LogoTile.astro';
import TimelineTile from '@/components/ui/TimelineTile.astro';
import ListTile from '@/components/ui/ListTile.astro';
import LinkTile from '@/components/ui/LinkTile.astro';
import TextLink from '@/components/ui/TextLink.astro';
import GlassButton from '@/components/ui/GlassButton.astro';
import Segmented from '@/components/ui/Segmented.astro';
import TagLine from '@/components/ui/TagLine.astro';
import Marquee from '@/components/ui/Marquee.astro';
import SplitStage from '@/components/ui/SplitStage.astro';
import StageStep from '@/components/ui/StageStep.astro';
import MediaReveal from '@/components/ui/MediaReveal.astro';
import OutlineTitle from '@/components/ui/OutlineTitle.astro';
---
```

`fonts.css`, `tokens.css`, `base.css`, `motion.css`, `chrome/effects.css`와 UI 스크립트 입구(`src/scripts/ui/index.ts`)는 `Base.astro`가 불러온다. 화면 글자를 내는 부품은 `lang`을 받는다. 보이는 문자열은 콘텐츠(`pick`)나 `t(lang, key)`에서 온다(`src/i18n/ui/components.ts`, 공용은 `ui/core.ts`).

## 토큰 (`tokens.css`)

| 묶음 | 이름 | 값·쓰임 |
|---|---|---|
| 글자 크기 | `--fs-min` 13 · `--fs-note` 13 · `--fs-small` 15 · `--fs-body` 18–19 · `--fs-lead` 20–22 · `--fs-tile` 28–36 · `--fs-h2` · `--fs-h1` · `--fs-display` · `--fs-scene` 12–18vw · `--fs-stat` 96–160px | |
| 모서리 | `--r-control` 12 · `--r-tile` 20 · `--r-tile-lg` 28 · `--r-pill`(도크만) | |
| 밤 유리 | `--glass` `rgb(12 24 80 / .56)` · `--glass-strong` .7 · `--glass-solid` .92 · `--glass-blur` `blur(22px) saturate(.55) brightness(.5)` · `--glass-top`(안쪽 위 빛줄) · `--glass-hair` | U5: 뒤 세계를 어둡게·탁하게 한다. 지침서의 `saturate(140%)`는 금빛 모래를 끌어올려 남색 유리를 갈색·자주로 만들었다(측정 (107,80,69)). 지금은 모래 위에서도 짙은 남색 |
| 월드 빛 | `--world-glow` 0–1 · `--world-star-x` `--world-star-y`(%, 단위 포함) | 월드(`src/world/index.ts`)가 `html` 인라인 스타일로 초당 20회 이하 갱신. 여기 값은 기본값. UI는 쓰기만 하지 않는다 |
| 벤토 | `--bento-gap` 12–16px · `--bento-row` 한 줄 높이 · `--tile-pad` | |
| 도크 | `--dock-h` · `--dock-bottom` 16–24px · `--dock-clear`(아래 비워 둘 높이) | |
| 시간 | `--ease-glide`(튀지 않는 ease-out) · `--dur-enter` 900ms | |
| 여백 | `--gutter` 20–80px(내용은 가운데 정렬) · `--page-max` 84rem · `--measure` 60ch | |

색 토큰(밤·꿈모래·글자)은 v1 그대로다. `--chrome-left`는 이제 항상 0이다(왼쪽 장 목록이 없다).

## 글자 (`base.css`)

| 클래스 | 쓰는 곳 |
|---|---|
| `.t-scene` | 장면 제목(12–18vw, 함렛 800). 한 장면에 하나 |
| `.t-display` `.t-h1` `.t-h2` | 이름 / 상세 페이지 제목 / 장 안의 제목 |
| `.t-tile`(=`.t-h3`) | 타일 제목 28–36px |
| `.t-lead` | 한 줄 설명 20–22px |
| `.t-body` | 본문 18–19px, 줄 간격 1.65 |
| `.t-caption` | 캡션·법적 고지 13px(가장 작은 글자) |
| `.t-stat` `.t-numeral` | 함렛 200 거대 숫자(금색) |
| `.t-en` (+`<em>`) | Instrument Serif 영문 한 줄, 이탤릭 금색은 한 단어만 |
| `.t-mono` `.t-kicker` | 키커와 날짜만(13px). **문단에 쓰지 않는다** |
| `.t-tags` | 「A · B · C」 태그 글줄(`TagLine`) |
| `.tlink` | 글자 링크(`TextLink`가 쓰는 클래스) |

## 밤 유리 (`.glass`)

타일, 도크, 시트, 세그먼트에 쓰는 유일한 면이다. **화면의 40%를 넘는 면적이나 장 전체에는 쓰지 않는다.**

```html
<div class="glass">…</div>          <!-- 모서리 20 -->
<div class="glass glass--lg">…</div>   <!-- 28 -->
<div class="glass glass--strong">…</div>   <!-- 더 불투명(글이 많은 타일, 도크) -->
```

- **채움**: 월드 단계 높음·중간은 반투명 + 블러, 낮음·끔(그리고 `backdrop-filter`가 없는 브라우저)은 92% 불투명 `#0E1B52`. `html[data-world-tier]`로 바뀐다.
- **테두리**(`::before`): 1px 그라데이션 머리카락 선. 별 쪽이 금빛, 반대쪽은 거의 투명. `tiles.ts`가 화면에 보이는 유리마다 `--glass-a`(별 방향 각도), `--glass-x/-y`(안쪽 빛이 떨어지는 곳), `--glass-near`(가까움 0–1)를 쓴다. 세기는 `--world-glow`. 마우스·포커스 때 `--glass-boost`가 올라 테두리가 밝아진다.
- **안쪽 빛**(`::after`): 별 쪽에서 들어오는 은은한 금빛 + 위쪽 안쪽 빛줄(`--glass-top`). 흔한 그림자는 없다.
- `::before`/`::after`를 유리가 쓰므로, 유리 요소에 다른 장식이 필요하면 자식 `span`을 쓴다.

## 벤토 그리드 (`Bento`, `tiles.css`)

데스크톱 12칸(64rem부터), 태블릿 6칸(40rem부터), 휴대폰 1칸. 간격 12–16px, 행 높이 `--bento-row`. 빈칸은 촘촘하게 채운다(`dense`).

| `span` | 데스크톱 | 태블릿 | 모서리 | 어울리는 것 |
|---|---|---|---|---|
| `full` | 12 × 1 | 6 × 1 | 28 | 타임라인, 띠 |
| `hero` | 8 × 2 | 6 × 2 | 28 | 대표 사진·영상 |
| `wide` | 8 × 1 | 6 × 1 | 28 | 가로 사진, 브라우저 화면 |
| `tall` | 4 × 2 | 3 × 2 | 28 | 휴대폰 화면, 세로 영상, 목록 |
| `half` | 6 × 1 | 3 × 1 | 20 | 로고, 중간 사진 |
| `third` | 4 × 1 | 3 × 1 | 20 | 숫자, 링크, 짧은 글 |
| `quarter` | 3 × 1 | 3 × 1 | 20 | 작은 숫자, 링크 |
| `custom` | `cols` × `rows` | `colsMd`(기본 6) | 20 | 그 밖의 비율 |

```astro
<Bento>
  <MediaTile span="hero" … />
  <StatTile span="third" … />
  <LinkTile span="third" … />
  <TimelineTile span="full" … />
</Bento>
<Bento as="ul" label="고객 과업"><MediaTile as="li" … /> …</Bento>
```

휴대폰에서는 타일이 내용 높이가 되고, 미디어 타일은 `ratio`(기본 4 / 3, `tall`은 4 / 5)를 지킨다. 타일 안의 크기(거대 숫자, 기기 프레임)는 타일 폭·높이를 따른다(`container-type`).

## 타일 가족

모든 타일에 공통: `span` `cols` `rows` `as`(div·article·li) `rise`(기본 켬; 첫 화면 타일은 끈다) `class`, 그리고 `data-*`. 타일 자체가 `.tile.glass`이고 `data-tile`(펄스), `data-rise`(등장)을 단다. 마우스 기울기(`tilt`)는 U5부터 **기본으로 꺼짐**: 마우스를 올리면 머리카락 테두리가 밝아지고 사진이 2% 다가온다(600ms). 벤토 안 타일은 포인터를 따라 0.4°만 기운다. 링크가 있는 타일은 **타일 전체가 링크**다(제목이 링크이고 그 `::after`가 타일을 덮는다. 안의 버튼은 그 위에 있다). 오른쪽 위에 **상자 없는 금빛 화살표(24px)**가 있고, 마우스를 올리면 ↗는 위·오른쪽으로, →는 오른쪽으로 움직이며 빛이 쓸고 지나간다. 타일 제목은 Pretendard 650(-0.025em), 함렛 800은 장 제목에만. 키커는 대문자·넓은 자간 없이 쓴다(한국어는 Pretendard 500, 영어는 Geist Mono 0.06em).

### MediaTile — 사진·영상·기기 프레임이 가장자리까지

```astro
<MediaTile span="hero" src={p.src} alt={alt} kicker="2026.11" title="MAGNO BIM" line="…" href={workHref(lang, 'magno-bim')} lang={lang} />
<MediaTile span="tall" film="talksensei" title="톡센세" lang={lang} />
<MediaTile span="tall" device="phone" src={shot} alt={alt} title="점검 촬영" lang={lang} />
<MediaTile span="third" lang={lang}><Fragment slot="media"><DeviceFrame … /></Fragment></MediaTile>
```

| 속성 | 설명 |
|---|---|
| `src` `alt` | 사진(필수: `src`면 `alt`). 잘라서 채움(`fit="contain"`이면 통째로) |
| `film` | 렌더된 영상 id. 보일 때만 재생(`film.ts`). 영상 안 글자와 겹치면 `title`을 빼라 |
| `device` `deviceWidth` | `src`를 기기 프레임에 세워 보인다. 폭·높이에 맞춰 자동 크기. 휴대폰은 `tall`이 어울린다. 넓은 타일에서는 기기가 오른쪽, 글이 왼쪽 |
| `kicker` `title` `line` `heading` | 왼쪽 아래 부드러운 그라데이션 위의 글 |
| `href` | 타일 전체 링크(바깥 링크는 새 탭 + 숨은 안내) |
| `position` `ratio` `priority` `sizes` `widths` `depth` | 자르는 위치, 휴대폰 비율, 첫 화면, 표시 폭(기본은 `span`에서 계산), 후보 폭, 기울 때 사진이 반대로 미끄러짐 |

### StatTile — 거대 숫자 하나 + 라벨 하나

```astro
<StatTile value={1822} suffix="명" label="톡센세 누적 사용자" asOf="2025.12" lang={lang} />
<StatTile value={2026} grouping={false} label="…" span="quarter" lang={lang} />
```

함렛 200, 96–160px(타일 폭에 맞춰 줄어듦), 들어올 때 0부터 센다(`data-count`). **근거(`source`) 있는 숫자만.** `kicker`(선택), `asOf`(「2025.12 기준」), `prefix`/`suffix`.

### LogoTile — 고객사 로고 + 이름 + 한 줄

```astro
<LogoTile logo={kfpaLogo} name="한국화재보험협회" line="AX 자율안전점검 발주처" href={workHref(lang, 'ax-safety')} lang={lang} />
```

로고는 기본으로 밝은 작은 판 위에 놓인다(`plate={false}`면 판 없이). 공개 승인된 고객만(CLAUDE.md).

### TimelineTile — 가로 공정선

```astro
<TimelineTile kicker="2026" title="MAGNO 진행" lang={lang} steps={[
  { date: '2026.02', label: '법인 설립' },
  { date: '2026.11', label: '전국 본선 최우수상', active: true },
  { date: '2026.12', label: 'ver A2' },
]} />
```

점마다 월을 거대 가는 숫자로, 연도는 작게. 활성 점은 금색(빛), 앞의 점은 모래색, 금빛 선이 활성 점까지 찬다. 휴대폰에서는 세로. 기본 `span="full"`.

### ListTile — 3–5줄(아이콘 + 제목 + 연도)

```astro
<ListTile kicker="수상·발표" title="2022–2026" lang={lang} items={[{ icon: 'nature-award', title: '…', year: '2026', href: '…' }]} />
```

다섯 줄까지만 그린다. `href`가 있는 줄은 밑줄이 자란다. 기본 `span="tall"`.

### LinkTile — 타일 전체가 링크

```astro
<LinkTile href={localePath(lang, '/archive')} kicker="63" title="전체 기록" line="…" lang={lang} />
<LinkTile href="https://magno.kr" title="magno.kr" icon="site" lang={lang} />
```

타일 자체가 `<a>`다. 안에 다른 누르는 것을 두지 않는다. `icon`은 들어올 때 선이 그려진다.

### Tile — 위에 맞는 것이 없을 때

```astro
<Tile span="third" align="top">
  <p class="tile__kicker">…</p>
  <p class="tile__title">…</p>
  <p class="tile__line">…</p>
</Tile>
```

`kind` `align`(`bottom` 기본 | `top`) `flush` `big` `tilt`(도 또는 `false`) `pulse` `strong` `label`. 글 부품 클래스: `.tile__kicker` `.tile__title` `.tile__line`(세 줄에서 자름) `.tile__words`(아래로 붙음).

### ActivityCard (호환)

v1 속성 그대로(`entry` `lang` `size` `as` `priority`)이고 모양은 타일이 되었다. `lg` 사진 옆 글 + 숫자 3개, `md` 미디어 타일, `sm` 글 타일, `line` 한 줄. 벤토 안에서는 `span`을 준다. 새 화면은 위 타일들을 직접 쓰는 편이 낫다.

## 컨트롤 (알약 없음)

```astro
<TextLink href={workHref(lang, id)}>자세히</TextLink>                 <!-- 기본 컨트롤: 밑줄이 왼쪽에서 자라고 화살표가 4px -->
<TextLink href="https://github.com/…" lang={lang}>GitHub</TextLink>   <!-- 바깥: ↗, 새 탭 -->
<TextLink as="button" arrow="copy" data-copy={id} data-copy-done="…">카카오톡 ID 복사</TextLink>

<GlassButton href={`mailto:${email}`} icon="mail">{email}</GlassButton>       <!-- 주요 행동만: 이메일, magno.kr -->
<GlassButton href="https://magno.kr" iconEnd="arrow-out" lang={lang}>magno.kr</GlassButton>

<Segmented label="성격" filter="#archive-list" items={[{ label: '전체', value: 'all', current: true }, { label: '회사', value: 'company' }]} />
<Segmented label="언어 선택" size="sm" mono items={[{ label: 'KO', href: '/', current: true, srLabel: '한국어' }, { label: 'EN', href: '/en/', srLabel: 'English' }]} />

<TagLine items={['PyTorch', 'IFC 4', 'Three.js']} />                  <!-- 「A · B · C」 -->
<Marquee label="기술" items={stack} />                                <!-- 천천히 흐르는 띠 한 줄 -->
<Marquee label="Services" items={names} size="lg" />                  <!-- 큰 외곽선 글자 -->
```

- `TextLink`: `href` `as`(`a`|`button`) `arrow`(`right`|`out`|`down`|`none`|아이콘 이름) `size`(`sm`|`md`|`lg`) `gold` `lang`.
- `GlassButton`: `href`(없으면 버튼) `icon` `iconEnd` `label`(아이콘만일 때) `size`(`md`|`lg`) `magnet`(기본 켬). 모서리 12, 금빛 머리카락 테두리, 자석 반응.
- `Segmented`: 둥근 그릇 하나에 글자 세그먼트. 활성은 금색 글자 + 금색 밑줄(밑줄이 미끄러진다, `segmented.ts`). 버튼 모드는 `aria-pressed` + `data-filter`(목록 항목의 `data-tags`로 거름, `filter.ts`, 목록에 `ui:filter` 이벤트), 링크 모드는 `aria-current`. `items[].count`, `srLabel`, `attrs`(hreflang, lang, data-*).
- `TagLine`: `items` `label` `sans`(한글 구절).
- `Marquee`: `items` `label` `speed` `direction` `size`. 스크롤하면 빨라지고, 마우스·포커스에서 멈추고, 화면 밖에서 쉰다. 모션 줄이기·스크립트 없음에서는 옆으로 넘기는 줄.

### 옛 컨트롤 (호환, 새 옷)

| 부품 | v2 모양 |
|---|---|
| `Button` | `solid` = 유리 + 금빛 테두리, `line` = 조용한 유리, `quiet` = 글자 링크. 모서리 12. 새 코드는 `GlassButton`·`TextLink` |
| `Chip` | 글자 세그먼트(눌리면 금색 글자 + 밑줄). 새 코드는 `Segmented` |
| `Tag` | 상자 없는 글자(`mono` 대문자, `gold`, `teal`). 여러 개면 `TagLine` |
| `Status` | 점 없이 글자만(진행·운영은 금색) |
| `NatureTag` | 아이콘 + 글자, 상자 없음 |
| `Photo` `Film` `Panel` | 모서리 20, 흔한 그림자 없음. `Panel`은 밤 유리 |
| `StatCounter` | 숫자 96–160px, 라벨 20px. 벤토에서는 `StatTile` |

## 상세 페이지: 고정 분할 (`SplitStage`, `StageStep`, `OutlineTitle`, `MediaReveal`)

```astro
<div class="shell shell--wide">
  <SplitStage label={title} lang={lang}>
    <Fragment slot="stage"><Film id="magno-convert" lang={lang} caption={false} /></Fragment>
    <OutlineTitle as="h1" text={title} />
    <p class="t-lead">{oneLiner}</p>
    <StageStep>
      <Fragment slot="media"><Picture src={g.src} alt={alt} widths={[800, 1200, 1600]} sizes="(min-width: 64rem) 55vw, 100vw" /></Fragment>
      <p class="t-lead">{caption}</p>
    </StageStep>
  </SplitStage>
</div>
```

- **SplitStage**: 왼쪽 55% 고정 무대 + 오른쪽 흐르는 글. U5: **무대에 판이 없다.** 미디어가 자기 모서리(28)와 부드러운 그림자로 3D 월드 위에 떠 있고, 바뀔 때 나가는 층은 와이프와 같은 0.9초 동안 사라진다. 64rem 아래(휴대폰·태블릿)는 고정하지 않는다: 무대는 페이지 맨 위의 첫 미디어이고, 단계마다 자기 미디어가 글 위에 놓인다(`split.ts`는 넓은 화면만 엮음). 맨 미디어는 채움(cover), 영상은 통째로(contain), `fit`으로 바꾼다. `reverse`면 무대가 오른쪽.
- **StageStep**: 오른쪽 한 단계. `media` 슬롯의 사진·기기 프레임은 단계가 화면 가운데(55%)에 닿으면 무대로 올라간다. 마스크 와이프 + 금빛 이음선, 거꾸로 스크롤하면 반대 방향(`split.ts`). 첫 단계 위로 돌아가면 처음 무대로. 스크립트 없음·모션 줄이기에서는 각 단계 안에 미디어가 그대로 보인다.
- **OutlineTitle**(유령 → 잉크): 옅은 유령 글자(별빛 14%) 위로 잉크가 왼쪽부터 부드러운 경계로 번진다(`--fill` 0–1, 마스크). 외곽선(stroke)은 없앴다: 함렛의 겹친 윤곽이 글자 안의 선으로 비쳤다. `size="h1"`(상세 제목)은 도착하면 1.1초 동안 채워진다(CSS 애니메이션, 스크롤과 무관). `size="scene"`·`h2`는 스크롤로 채워지고, 제목 위쪽이 화면 45%에 닿으면 끝나며 85%를 넘으면 바로 꽉 찬다. 영어는 Instrument Serif. 모션 줄이기·스크립트 없음에서는 채워진 채.
- **MediaReveal**: 들어올 때 마스크 와이프 + 금빛 이음선. `dir`(`right`|`up`) `delay` `radius`. 첫 화면 사진에는 쓰지 않는다.
- 「다음 작업」 패널: `<OutlineTitle as="p" size="scene" text={next} />`를 링크 안에 두면 모래 전환으로 넘어간다(같은 사이트 링크는 자동).

## 크롬: 도크·헤더·푸터·전환

```astro
<Chrome slot="chrome" lang={lang} chapters={homeChapters} />                       <!-- 홈: 장 도크 -->
<Chrome slot="chrome" lang={lang} />                                              <!-- 다른 페이지: 홈 · 기록 -->
<Chrome slot="chrome" lang={lang} prev={{ href, title }} next={{ href, title }} />   <!-- 상세: 홈 · 이전 · 다음 · 기록 -->
<Header slot="header" lang={lang} />
<Footer slot="footer" lang={lang} />
```

- **Dock**(사이트의 유일한 알약): 아래 가운데 밤 유리. 홈에서는 장 8개 아이콘 + 「전체 기록」. 현재 장은 금색 아이콘 + 장 안의 진행만큼 차는 링 + 옆으로 펼쳐지는 라벨(다른 아이콘은 FLIP으로 비켜남, transform만). 다른 아이콘은 마우스·포커스에 라벨 툴팁, 자석 반응. 휴대폰은 아이콘 5개(`compact`, 기본 magno·clients·products·research·proof) + 「더보기」 시트(팝오버, Esc·바깥 누르기로 닫힘). 다른 페이지는 홈 / 이전 / 다음 / 기록, 「다음」의 링은 페이지를 읽은 만큼 찬다. `nav` 랜드마크, 현재 항목 `aria-current`(장은 `location`, 기록 페이지는 `page`). 스크립트 `dock.ts`. U5: 아이콘은 한 가족(열린 윤곽, 20px, 선 1.5px, 도크 안에서는 금빛 알갱이·채움 숨김: home·box3d·nature-client·site·lab·building·trophy·mail). 첫 장의 라벨은 사람 이름이 아니라 「처음 / Top」(`dock.top`). 링은 48px로 44px 아이콘 상자와 중심이 같다. 다른 페이지의 「홈」은 집 아이콘.
- **Header**(U5): 홈에서는 첫 화면의 이름(h1)이 보이는 동안 머리말의 이름이 비켜난다(이름은 한 화면에 한 번). KO / EN은 상자 없이 13px 모노와 금빛 밑줄만. 「연락 ↓」(같은 페이지 안 이동이라 ↗ 대신).
- **Header**: 왼쪽 위 `KO | EN`(세그먼트, 링크 + `aria-current`, 고르면 `localStorage.lang`)과 이름, 오른쪽 위 작은 「연락」 글자 링크. 아래로 읽는 동안 숨고, 위로 가면 돌아온다. `chapters` 속성은 더 쓰지 않는다(무시).
- **Footer**: 이메일·magno.kr·GitHub·카카오톡(ID 복사) 글자 링크, ©, 「맨 위로」. 도크 높이만큼 아래를 비운다.
- **PageTransition**: 다른 페이지로 가는 링크를 누르면 금빛 모래 띠가 쓸고 지나간다(`transition.ts`). `data-no-transition`이면 건너뛴다.
- 모래 커서(`cursor.ts`)는 정밀 포인터에서만, 페이지가 한가할 때 불러온다.
- 왼쪽 장 목록, 아래 진행 막대, 안쪽 틀은 없앴다.

배치(`src/views/layout.css`): `.shell`(가운데 정렬, 양옆 `--gutter`, 최대 `--page-max`), `.shell--wide`(분할 화면·넓은 벤토), `.shell--narrow`(읽기 폭), `.chapter`, `.chapter__body`, `.world-marker`, `.page`(위 헤더·아래 도크만큼 여백).

## 움직임 속성과 표식

숨김 상태는 `html.js`이고 모션이 허용되고 `.ui-static`(스크립트 실패·6초 안전 장치)이 아닐 때만 걸린다.

| 속성 | 효과 | 스크립트 | 표식 |
|---|---|---|---|
| `data-rise` | 24px 올라오며 나타남, 한 묶음씩 0.08초 간격(`translate`·`opacity`, CSS 전환) | `tiles.ts` | `data-risen`, `--rise-delay` |
| `.glass` | 테두리·안쪽 빛이 별을 향함 | `tiles.ts` | `--glass-a` `--glass-x/-y` `--glass-near` |
| `data-tile` | 마우스·포커스 → `world:pulse` | `tiles.ts` | |
| `.bento > .tile` | 포인터를 따라 아주 조금 기욺(`rotate`, ±0.8°) | `tiles.ts` | 인라인 `rotate` |
| `data-tilt="3"` | (선택, 기본 꺼짐) 마우스를 올리면 포인터 쪽으로 기욺(`transform`) | `tilt.ts` | `data-tilt-on` |
| `data-mreveal` | 마스크 와이프 + 이음선 | `tiles.ts` | `data-shown` |
| `data-otitle` | 유령 → 잉크(h1은 CSS로 도착 시 채움) | `tiles.ts` | `--fill` |
| `data-seg` | 금색 밑줄이 미끄러짐 | `segmented.ts` | `data-seg-on` |
| `data-split` + `data-stage-step` + `data-stage-media` | 고정 무대 미디어 교체 | `split.ts` | `data-split-on`, 층의 `data-active`/`data-entering` |
| `data-dock` | 현재 장, 링, FLIP | `dock.ts` | `data-dock-on` |
| `data-count` | 0부터 세기 | `count.ts` | |
| `data-magnet` | 포인터 쪽으로 끌림(돌아올 때 튀지 않음) | `magnet.ts` | |
| `data-marquee` | 흐르는 띠 | `marquee.ts` | `data-marquee-on` |
| `data-filter-chips` + `data-filter` + `data-tags` | 거르기(세그먼트 포함) | `filter.ts` | |
| `data-copy` | 복사 | `copy.ts` | `data-copied` |
| `data-decode` `data-gather` `data-sand` `data-hgallery` `data-reveal` `data-parallax` `data-film` | v1 그대로(아래 v1 표 참고) | | |
| `data-sandtext`(U2) | 금빛 모래 알갱이가 모여 장 제목이 됨 | `sandtext.ts`(U2) | |

`data-sand`는 이제 아직 받지 않은 지연 이미지(`!img.complete || !naturalWidth`)를 WebGL에 올리지 않고 opacity로 대신한다(`texImage2D: invalid image` 수정).

## 이벤트

| 이벤트 | 보내는 쪽 → 받는 쪽 | detail |
|---|---|---|
| `world:pulse` | 타일 마우스·포커스(`tiles.ts`), `[data-world-pulse]`(U2) → 월드 | `{ x, y, strength, nx, ny, kind }` — `x`·`y`는 화면 왼쪽 위 기준 CSS px, `nx`·`ny`는 0–1 |
| `world:burst` | 장에 들어섬(U2 `worldlink.ts`) → 월드 | `{ strength, source }` |
| `ui:init` | 나중에 넣은 내용(분할 무대가 복제한 층 포함) → UI 입구 | 그 요소 안을 다시 연결 |
| `ui:replay` | → UI 입구 | 등장 다시 재생 |
| `ui:filter` | 세그먼트·칩 → 걸러지는 목록 | `{ value }` |

월드는 `html`에 `data-world-tier`, `data-world-scene`, `--world-progress`, `--world-glow`, `--world-star-x/-y`를 쓴다.

## v1에서 그대로인 것

`SceneTitle`(U2가 v2로 다시 만듦), `Kicker`, `ChapterTitle`, `DeviceFrame`, `Film`, `HGallery`, `Strip`, `Note`, `Dim`, `Frame`, `Photo`, 아이콘(`src/icons/`, 94개, `<Icon name size label draw>`), `data-veil`(국소 막: v2에서는 장 전체에 쓰지 않는다). 쓰는 법은 이전 판과 같고, 모양만 v2 모서리·크기로 맞췄다.

## 검사

- 견본: `/dev/ui`, `/dev/ui-en`(`src/pages/dev/_UiSheet.astro`).
- 정지 상태를 보려면 콘솔에서 `document.documentElement.classList.add('ui-static')`.
- 숨겨진 미리보기 창에서는 프레임이 거의 돌지 않는다. 헤드리스 Chrome(실제 GPU)으로 찍으면 움직임 중간 프레임을 볼 수 있다. 시험 스크롤은 `window.__lenis.scrollTo(y, { immediate: true })`.
