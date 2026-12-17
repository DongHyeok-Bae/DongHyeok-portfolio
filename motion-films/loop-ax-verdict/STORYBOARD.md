---
format: 720x1280 (9:16, phone)
duration: 7.6s
fps: 30
kind: loop (silent, seamless, frame 0 = poster)
message: "Each item gets an AI verdict with its scores and an action guide"
mode: autonomous
---

## Beats

- 0.0 s (poster): the item board, 1/4 완료, the extinguisher card 37/40 안전.
- ring + tap on the card → the result page slides in (left) → ring on 93/100 · 안전 · 37/40 점 → scroll to the body / label photos and Unit 1 37/40, 압력지시계 10/10 (ringed) → scroll to 안전핀 10/10 · 내용연수 9/10 · 노후도 8/10 and 조치 가이드 (ringed) → back navigation slides the board in from the left (= frame 0).

## Assets

- v-board.webp: V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/산출물/홍보발표_소재/261211_실기기E2E_캡처/027 (카드판 1/4, 소화기 37/40 안전), --crop 0,194,1080,1998 (the KakaoTalk in-app browser bar with the address cut).
- v-head.webp + v-band.webp: 028-1, 028-2, 028-3 (소화기 결과 화면 scroll 1–3) stitched by motion-films/_loops/stitch-scroll.mjs (band 376–2184 px, scrolls 1431 px and 1548 px found by pixel matching, mean diff 0.00 / 1.07), then split into the sticky header (194–376) and the scrolling band (4787 px).
- Not used: 028-4 (its header is pushed under the browser bar).

## Hidden / not used

- Nothing from the 목록.md hide list (008, 073, 093; 002, 004–007, 075, 076, 087, 088, 091, 092, 103; 094; 074) is used. The photos show the test shop's floor (shelves, a bin); no people.

## Build

- Scene: compositions/loop.html (one paused timeline, registered as "loop"); index.html written by motion-films/_loops/make-index.mjs.
- Render: `node motion-films/_loops/render-loop.mjs <id>` (hf snapshot, every frame) → `node motion-films/_loops/encode-loop.mjs <id> --frames … --fps 30 --write-json`.
- Byproducts: E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/.
