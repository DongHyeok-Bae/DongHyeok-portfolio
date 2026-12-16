# motion-films — HyperFrames 영상 작업 자리

사이트에 들어가는 모션그래픽 영상(휴대폰·노트북 프레임 안에서 실제 화면이 움직이는 장면)의 원본이다. HyperFrames(HeyGen, Apache-2.0)로 HTML+GSAP 장면을 프레임마다 시킹해 렌더한다. 스킬 문서는 `.claude/skills/hyperframes/SKILL.md`(렌더 계약), `.claude/skills/hyperframes-cli/SKILL.md`(명령)에 있고, 이 문서는 이 저장소에서 쓰는 법만 적는다.

```
motion-films/
  _kit/            공용 키트 (원본은 여기만 고친다)
    kit.css        색·글꼴 변수, 바탕, 휴대폰·노트북 프레임, 화면 층, 금빛 고리, 탭 점, 반짝임, 단계 표시
    kit.js         window.KIT — 시킹 가능한 GSAP 도우미
    sync.mjs       키트·gsap·글꼴을 영상 폴더의 assets/kit, assets/fonts로 복사
    new-film.mjs   새 영상 폴더 만들기
    cut-clip.mjs   영상 조각 자르기(소리 없음, 가림, 자르기)
    encode.mjs     사이트용 mp4·webm·poster 인코딩(용량 예산 맞춤) + src/data/films/<id>.json
  _sample/         키트 예제이자 도구 검증용 4초 장면(사이트에 안 씀)
  <id>/            영상 하나 = HyperFrames 프로젝트 하나 (id는 src/data/films.ts의 FilmId)
    index.html, compositions/*.html, assets/, STORYBOARD.md, film.json
```

- 렌더 원본·프레임·중간 파일은 볼트 밖 `E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/`에 둔다.
- 사이트용 결과는 `public/films/<id>/`, 목록 파일은 `src/data/films/<id>.json`.
- `assets/kit/`, `assets/fonts/`, `*.local.*`는 git에 넣지 않는다(`motion-films/.gitignore`). 받은 뒤에는 `sync`를 먼저 돌린다.

## 1. 환경 (매 셸마다)

저장소 루트에서. 셸 상태는 호출마다 사라지므로 명령 앞에 매번 붙인다.

```bash
cd "C:/Users/dhbae/Desktop/Spare_Brain/vault/50_프로젝트/포트폴리오 웹사이트/portfolio"
export HYPERFRAMES_NO_TELEMETRY=1                                              # 사용 통계 끔(주인에게 묻지 못하므로 기본으로 끔)
export HYPERFRAMES_FFMPEG_PATH="$(node -e "console.log(require('ffmpeg-static'))")"  # FFmpeg 6.1.1 (libx264, libvpx-vp9, libwebp)
# export HYPERFRAMES_FFPROBE_PATH="<ffprobe.exe 절대 경로>"                     # render에 필요. 아래 '렌더' 참고
hf() { node "$PWD/../../.claude/skills/hyperframes/scripts/plugin-cli.mjs" --cli-version 0.10.46 "$@"; }  # motion-films/<id> 안에서 쓴다
```

- CLI는 `npx hyperframes`를 직접 부르지 않고 스킬의 실행기 `plugin-cli.mjs`로 부른다(스킬 규칙). 판은 **0.10.46**으로 고정한다(무인 작업 규칙). 처음 한 번 npm 캐시에 CLI를, 처음 렌더·검사 때 chrome-headless-shell을 받는다(이미 받아 둠).
- PowerShell이면: `$env:HYPERFRAMES_NO_TELEMETRY='1'; $env:HYPERFRAMES_FFMPEG_PATH=(node -e "console.log(require('ffmpeg-static'))"); node ..\..\.claude\skills\hyperframes\scripts\plugin-cli.mjs --cli-version 0.10.46 lint`
- 상태 확인: `cd motion-films/_sample && hf doctor --json` → FFmpeg `ok: true`. FFprobe는 지금 이 컴퓨터에 없다(아래).
- 스킬이 말하는 사용 알림(`events`), `usage`, `feedback`은 보내지 않는다.

## 2. 새 영상

```bash
node motion-films/_kit/new-film.mjs ax-use --seconds 24            # 폴더·장면 뼈대·STORYBOARD.md·film.json 생성 + sync
node scripts/import-photo.mjs "<볼트 파일>" motion-films/ax-use/assets/<name>.webp --max 2400 [--crop l,t,w,h] [--blur l,t,w,h …] [--trim-top px]
node motion-films/_kit/cut-clip.mjs "<원본 영상>" ax-use/<name> --start 3 --duration 6 [--crop w:h:x:y] [--blur x,y,w,h …] [--height 1080] [--local]
node motion-films/_kit/sync.mjs ax-use                              # 키트를 고친 뒤, 또는 처음 받았을 때
```

- 사진은 반드시 `import-photo.mjs`로(축소·EXIF 제거·`--blur`로 사람·이름·계정 가림). 결과는 Read로 열어 가림을 눈으로 확인한다.
- 영상 조각은 `cut-clip.mjs`로(H.264, 소리 없음, 0.5초마다 키프레임, 1080 이하, 확대 안 함). 기존 `public/clips/`의 영상에는 한국어 자막·휴대폰 상태 표시줄이 박혀 있는 것이 있다. 영상은 언어 중립이어야 하므로 `--crop`으로 잘라 낸다.
- **먼저 `STORYBOARD.md`를 채운다**(프레임마다 scene, reads 시간 창, assets). 그다음 장면을 만든다.
- `film.json`에 `label`(40자 이하)과 `alt`(명사형 한국어 1–2문장, 영어)를 적는다.

## 3. 작업 순환

`motion-films/<id>` 안에서(위 환경 줄을 먼저):

```bash
hf lint                                   # 쓰는 동안
hf check --json > "E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/check.json"   # 관문: lint+runtime+layout+contrast+craft. ok:true, error 0
hf snapshot --at 0,2.5,5,8 --no-end --output "E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/snap"   # PNG를 Read로 본다
hf snapshot --review --output "E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/review"               # 장면별·이음매·폰 폭 시트
hf preview --background --no-open --port 3017     # Studio: http://127.0.0.1:3017/#project/<id>  (끝나면 hf preview --stop)
```

- `--no-open`을 꼭 붙인다(주인의 브라우저를 열지 않는다).
- check 경고 중 `first_frame_empty`는 고친다: **0초 프레임이 포스터이자 반복 재생의 이음매**다. 핵심 화면을 0초에 이미 올려 두고, 끝을 처음과 비슷한 상태로 맺는다.
- `film_silent`, `audio_none`은 의도된 것(영상은 소리 없음)이라 무시한다.

## 4. 렌더

### A. 정식: `hf render` (FFprobe 필요)

```bash
hf render --quality delivery --fps 30 -o "E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/<id>-master.mp4"
```

**현재 이 컴퓨터에는 FFprobe가 없어서 `render`가 시작 전에 멈춘다**(`✗ FFprobe not found`, png-sequence 형식도 같음). `ffmpeg-static`에는 ffprobe가 없다. FFprobe 바이너리를 따로 받는 일은 자동 권한 검사에서 막혔으므로 주인의 승인이 필요하다. 승인되면 둘 중 하나:
- `winget install --id Gyan.FFmpeg -e` (CLI가 권하는 방법. 새 셸에서 PATH에 잡힌다), 또는
- 받은 `ffprobe.exe`를 볼트·저장소 밖에 두고 `export HYPERFRAMES_FFPROBE_PATH="<절대 경로>"`.
그 뒤 `hf doctor --json`에서 FFprobe `ok: true`를 확인하고 A를 쓴다.

### B. 대체: `hf snapshot`으로 프레임을 뽑고 인코딩 (지금 되는 방법)

`snapshot`은 렌더와 같은 시킹 엔진으로 프레임을 찍고 FFprobe가 필요 없다(`<video>` 조각도 찍힌다). 0.5초/프레임 정도라 30초·30fps(900장)는 약 8분이다. 도구 시간 제한(10분)을 넘지 않게 반으로 나눠 `--keep`으로 이어 찍는다.

```bash
OUT="E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/frames"
AT1="$(node -e "const[s,e,f]=process.argv.slice(1).map(Number);console.log(Array.from({length:Math.round((e-s)*f)},(_,i)=>(s+i/f).toFixed(4)).join(','))" 0 15 30)"
AT2="$(node -e "const[s,e,f]=process.argv.slice(1).map(Number);console.log(Array.from({length:Math.round((e-s)*f)},(_,i)=>(s+i/f).toFixed(4)).join(','))" 15 30 30)"
hf snapshot --at "$AT1" --no-end --no-browser-gpu --output "$OUT"
hf snapshot --at "$AT2" --no-end --no-browser-gpu --output "$OUT" --keep
```

`(e-s)*f`장이 `$OUT`에 생기는지 확인한다(`ls "$OUT" | grep -c png`). 길이 4초 예제는 한 번에 `0 4 30`.

## 5. 인코딩 (사이트용)

저장소 루트에서:

```bash
node motion-films/_kit/encode.mjs <id> --master "E:/…/<id>/<id>-master.mp4" [--poster-at 0] --write-json     # A로 렌더했을 때
node motion-films/_kit/encode.mjs <id> --frames "E:/…/<id>/frames" --fps 30 [--poster-at 0] --write-json      # B로 찍었을 때
```

| 결과 (`public/films/<id>/`) | 형식 | 예산 | 시작 CRF → 넘치면 올림 |
|---|---|---|---|
| `<id>-1080.mp4` | H.264 High, yuv420p, BT.709 태그, `+faststart`, 소리 없음, 2초 GOP | ≤ 3 MiB | 20, 22 … 32 |
| `<id>-720.mp4` | 같음, 높이 720 | ≤ 1.5 MiB | 22, 24 … 32 |
| `<id>-1080.webm` | VP9 CRF(`-b:v 0`), row-mt, BT.709 | ≤ 3 MiB | 32, 35 … 47 |
| `poster.webp` | `--poster-at` 프레임(기본 0초), sharp | ≤ 150 KB | q82부터 8씩 낮춤 |

- 끝나면 파일마다 전체 디코딩(`ffmpeg -v error -f null`)과 크기·코덱·fps·길이·소리 없음을 확인해 출력한다.
- `--write-json`은 `film.json`의 label/alt(ko·en 필수, label 40자 이하)와 잰 값(seconds, size, poster, sources 3개: webm → 720 mp4 `(max-width: 760px)` → 1080 mp4)을 합쳐 `src/data/films/<id>.json`을 쓴다. 이 순서는 `src/data/films.ts`의 `Film` 계약과 같다.
- 손으로 뽑는 확인 프레임: `FF="$(node -e "console.log(require('ffmpeg-static'))")"; "$FF" -v error -y -ss 2.5 -i public/films/<id>/<id>-1080.mp4 -frames:v 1 -vf "scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int" "E:/…/<id>/check-2.5.png"` → Read로 본다. 포스터와 3장 이상을 본다.

## 6. 키트 사용법

`index.html`의 `<head>`(new-film이 넣어 준다):

```html
<link rel="stylesheet" href="assets/fonts/fonts.css" />
<link rel="stylesheet" href="assets/kit/kit.css" />
<script src="assets/kit/gsap.min.js"></script>
<script src="assets/kit/kit.js"></script>
```

장면 파일(`compositions/<scene>.html`)은 `<template>` 안에 스타일·마크업·스크립트를 두고, 뿌리는 `#root`(`position:absolute; inset:0`)로 스타일한다. 호스트 id = 장면 뿌리의 `data-composition-id` = `window.__timelines` 키. 모든 id는 영상 전체에서 겹치지 않게 접두어를 붙인다(`#pd-phone`).

### 색·글꼴 변수 (kit.css `:root`, 사이트 tokens.css와 같은 이름)

밤 `--abyss #050B24` `--night #071235` `--indigo #0E1B52` `--royal #16276E` · 금 `--gold-core #FFF4C8` `--gold-glow #FFE39A` `--gold-hi #FFD36E` `--gold #FFC23D` `--amber #FFA62B` `--ember #F2811D` · 모래 `--sand-lit #E9C27A` `--sand-shade #B8862E` · 글자 `--ink #EEF3FF` `--ink-2 #C3CEF0` `--ink-3 #8F9CCB` · 드문 강조 `--moon #8FDDF0` `--magno-teal #14938A`
글꼴 `--font-display` 'Hahmlet Variable'(숫자·제목, 100–900) · `--font-sans` 'Pretendard Variable'(45–920) · `--font-mono` 'Geist Mono Variable'(라틴·숫자). 모두 SIL OFL 1.1, 파일은 `assets/fonts/licenses/`.

### 마크업 부품

```html
<div class="kit-ground" id="x-ground" style="--glow-x:64%; --glow-y:54%"></div>   <!-- 밤 바탕 + 원형 빛 + 디더 -->
<div class="kit-dust" id="x-dust"></div>                                          <!-- KIT.dust가 채움 -->
<div class="kit-cam" id="x-cam"> … </div>                                         <!-- KIT.push가 움직임 -->

<!-- 휴대폰 (9:19.5, --phone-w로 크기, --phone-ar로 비율) -->
<div class="kit-phone" id="x-phone" style="left:1040px; top:107px; --phone-w:400px">
  <div class="kit-phone__screen">
    <div class="kit-screen" id="x-scr-a" style="--screen-bg:#f8f8f6">      <!-- 화면 층. 뒤에 오는 층이 위 -->
      <div class="kit-status"></div>                                        <!-- 위쪽 여백(카메라 구멍 자리) -->
      <div class="kit-shot" style="--ar: 859 / 1600">                       <!-- 캡처 원본 픽셀 비율 -->
        <img src="assets/ax-items.webp" alt="" />
        <div class="kit-ring" id="x-ring" style="--x:5.59; --y:25.94; --w:42.14; --h:22.69; --r:16"></div>
        <div class="kit-tap" id="x-tap" style="--x:26.6; --y:35"></div>
        <div class="kit-sparkles" id="x-spark" style="left:34%; top:24%; width:32%; height:18%"></div>
      </div>
    </div>
    <div class="kit-phone__home"></div>                                     <!-- 어두운 화면이면 kit-phone__home--light -->
  </div>
</div>

<!-- 노트북 (16:10 화면, --laptop-w로 크기) -->
<div class="kit-laptop" id="x-laptop" style="left:150px; top:120px; --laptop-w:1180px">
  <div class="kit-laptop__lid"><div class="kit-laptop__screen">
    <div class="kit-screen" id="x-lap-a" style="--screen-bg:#f4f6fa">
      <div class="kit-browserbar"><i></i><i></i><i></i><b></b></div>       <!-- 주소 없는 일반 브라우저 띠, --dark 변형 -->
      <div class="kit-shot" style="--ar: 2055 / 1161"><img src="assets/admin.webp" alt="" /></div>
    </div>
  </div></div>
  <div class="kit-laptop__base"></div>
</div>

<!-- 단계 표시 (가로; 세로는 kit-steps--vertical) -->
<div class="kit-steps" id="x-steps" style="left:244px; top:690px; --steps-w:440px">
  <div class="kit-steps__track"><div class="kit-steps__fill"></div></div>
  <div class="kit-step"><span class="kit-step__dot"></span><span class="kit-step__n">01</span></div>
  …
</div>

<div class="kit-numeral kit-roll" id="x-index">01</div>      <!-- 함렛 200 금색 거대 숫자. --bold는 800 -->
<span class="kit-mono">37/40</span>                            <!-- Geist Mono 주석 숫자 -->

<!-- 화면 안 영상 조각: <video>에 시간을 준다(감싸는 div 말고) -->
<div class="kit-shot" style="--ar: 498 / 1080">
  <video id="x-clip" class="clip" src="assets/auto-shot.mp4" muted playsinline
         data-start="2.5" data-duration="3.5" data-track-index="2" data-hf-media-start-basis="local"></video>
</div>
```

`.kit-shot` 안의 `--x/--y/--w/--h`는 **캡처 원본에서의 %**다(픽셀 ÷ 원본 너비·높이 × 100). 기기 크기를 바꿔도 같은 UI 요소에 맞는다. `--r`은 화면에 그려진 모서리 반지름(px), 원이면 상자 너비의 절반.

### KIT 함수 (`window.KIT`, 모두 `(tl, 대상, …)` 꼴, 끝나는 시각을 돌려줌)

| 함수 | 하는 일 | 주요 옵션(기본값) |
|---|---|---|
| `push(tl, cam, o)` | 카메라 이동(scale/x/y) | `at 0, duration 1.6, from {scale:1.06}, to {scale:1}, ease 'power2.inOut'` |
| `deviceIn(tl, device, o)` | 기기가 길게 감속하며 들어옴, 기울기가 풀림 | `at, from 'bottom'|'top'|'left'|'right', distance 520, duration 1.25, tilt 10, blur 10, fade true` — 첫 장면은 `fade:false, blur:0`, 짧은 distance로 0초에 보이게 |
| `deviceOut(tl, device, o)` | 한 번에 가속하며 나감 | `at, to 'bottom', distance 520, duration 0.6` |
| `screenSwap(tl, from, to, o)` | 화면 층 전환 | `at, duration 0.6, dir 'left'|'right'|'up'|'fade'` |
| `show(tl, layer, at, visible)` | 움직임 없이 보이기/숨기기 | |
| `scroll(tl, shot, o)` | 긴 캡처 스크롤 | `at, duration 1.2, y -200 또는 '-40%'` |
| `ring(tl, ring, o)` | 금빛 고리가 위에서부터 둘러 그려지고 안쪽이 은은히 빛남 | `at, draw 0.6, hold 0.9, out 0.3, from 0(시작 각도), stay false` |
| `tap(tl, tap, o)` | 금빛 점이 내려앉아 눌림 → **눌린 시각**을 돌려줌(다음 화면을 여기에 맞춤) | `at, settle 0.3, hold 0.35, out 0.25` |
| `sparkle(tl, box, o)` | 네 갈래 모래알 반짝임 몇 개 | `at, count 6, seed 1, life 0.8, spread 0.9, size [16,34]` |
| `dust(tl, layer, o)` | 장면 내내 떠오르는 꿈모래 알갱이(일정 속도, 유한 반복) | `duration`(필수), `count 40, seed 3, rise [40,140], size [1.6,3.6], alpha [0.18,0.7]` |
| `steps(tl, steps, times, o)` | `times[i]`에 i번째 단계 점등, 선이 차오름, 앞 단계는 차분한 금 | `duration 0.5` |
| `roll(tl, el, values, times, o)` | 슬롯처럼 숫자가 굴러 바뀜(`values[i+1]`이 `times[i]`에) | `duration 0.45` |
| `count(tl, el, o)` | 숫자 세기 | `at, from 0, to, duration 1.4, decimals 0, pad 0, suffix '', group false` |
| `blurIn(tl, el, o)` | 글자별 흐림→선명(이동 없음) | `at, stagger 0.08, duration 0.28, blur 8` |
| `enter(tl, el, o)` / `leave(tl, el, o)` | 흐림+투명도 등장/퇴장 | `enter: at, duration 0.35, blur 8, y 0` / `leave: at, duration 0.2, blur 6` |
| `split(el)` / `rng(seed)` | 글자 나누기 / mulberry32 난수 | |

예: `_sample/compositions/phone-demo.html`.

```js
const tl = gsap.timeline({ paused: true });
KIT.dust(tl, "#x-dust", { duration: D, seed: 11 });
KIT.deviceIn(tl, "#x-phone", { at: 0, distance: 380, fade: false, blur: 0 });
KIT.steps(tl, "#x-steps", [0.5, 2.0]);
KIT.ring(tl, "#x-ring", { at: 1.1, draw: 0.55, hold: 0.4 });
const press = KIT.tap(tl, "#x-tap", { at: 1.3 });
KIT.screenSwap(tl, "#x-scr-a", "#x-scr-b", { at: press + 0.2 });
window.__timelines["<scene-id>"] = tl;   // 마지막에 등록
```

## 7. 지킬 것

- **렌더 계약**(스킬 SKILL.md): 장면마다 멈춘 타임라인 하나를 만들고 마지막에 등록한다. `Date.now()`, 씨 없는 `Math.random()`, 타이머, `requestAnimationFrame`, `repeat:-1`, 네트워크 요청을 쓰지 않는다. `.clip`에 `display`/`visibility`를 트윈하지 않는다. GSAP가 움직이는 요소에 CSS `transform`을 쓰지 않는다. 장면 안에서는 `fromTo`(키트가 처리). 경로는 `assets/…`(앞에 `/` 없이).
- **언어 중립**: 영상 안에 문장·자막을 넣지 않는다. 숫자, 단계 번호(01 02 03), 아이콘, 실제 화면 캡처(한국어 그대로)만. 소리 없음. 16:9 1920×1080, 24–30fps, 30초 이하.
- **움직임**: 차분하고 정확하게. 도착은 긴 ease-out(`expo.out`, `power4.out`), 카메라는 `power2.inOut`, 퇴장은 등장보다 40–50% 짧게. 내려앉은 제목·숫자는 멈춰 둔다(숨쉬기·떠다니기 반복 금지). 한 장면에 초점은 하나.
- **가림**: CLAUDE.md '사람 표기'와 '싣지 않는 것', AX `목록.md`의 가림 대상(002, 004–008, 073–076, 087, 088, 091–094, 103), 2200 화면의 인스타그램 계정 이름, hotel 도면·사람 이름이 든 건물, 사용자 로그, 화면 캡처의 이메일·주소창·작업표시줄.
- **0초 = 포스터 = 반복 이음매**. 끝은 처음과 비슷하게 맺는다.

## 8. 검증된 것 (2026-12-16, D0)

- CLI 0.10.46: `doctor`, `init`, `lint`, `check`, `snapshot`(이미지·`<video>` 모두), `preview --background --no-open` 동작 확인.
- `render`: FFprobe 없음으로 중단(위 4-A).
- 대체 경로: `_sample` 4초를 `snapshot` 120장 → `encode.mjs`로 1080 mp4 610 KiB, 720 mp4 267 KiB, webm 356 KiB, poster 32 KiB. 세 파일 모두 1920×1080/1280×720, 30fps, 4.00초, 소리 없음, 전체 디코딩 오류 0. 시험 결과물은 `public/films/_test/`에서 지웠다.
