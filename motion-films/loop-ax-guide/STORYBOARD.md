---
format: 720x1280 (9:16, phone)
duration: 7.2s
fps: 30
kind: loop (silent, seamless, frame 0 = poster)
message: "The phone camera guide lines up on the extinguisher and shoots by itself"
mode: autonomous
---

## Beats

- 0.0 s (poster): the camera screen, white dashed outline of an extinguisher (안전핀, 압력계 labels) over the real extinguisher.
- The recording runs as is: green + 2 countdown → the phone shakes, outline red, "안정되게 들어주세요" → orange "완벽합니다!" → green, 2 · 1 countdown → capture → 촬영 완료 with 다시 찍기 / 제출하기. Gold glints at the capture (6.05 s). The recording's own first frame fades back in over the last 0.35 s (= frame 0).

## Assets

- assets/shoot.mp4: cut with motion-films/_kit/cut-clip.mjs from V/50_프로젝트/AX 자율안전점검/AX자율안전점검_숏폼영상제작/자료/E2E테스트_화면녹화/소화기 점검항목만 녹화영상.mp4, --start 73.6 --duration 7.3 --crop 1080:1948:0:292 (phone status bar with clock and notification icons, and the KakaoTalk in-app browser bar with the address, cut away; bottom navigation bar cut).
- assets/start.webp: frame 0 of shoot.mp4 via scripts/import-photo.mjs.
- The recording is the 2026-08 E2E test (6-item version of the app); the camera screen is the same as the 2026-12-11 capture 015.

## Hidden / not used

- No people, names or accounts in the shot (an extinguisher on a floor against a wall). The manufacturer's name on the label is printed on the product.

## Build

- Scene: compositions/loop.html (one paused timeline, registered as "loop"); index.html written by motion-films/_loops/make-index.mjs.
- Render: `node motion-films/_loops/render-loop.mjs <id>` (hf snapshot, every frame) → `node motion-films/_loops/encode-loop.mjs <id> --frames … --fps 30 --write-json`.
- Byproducts: E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/.
