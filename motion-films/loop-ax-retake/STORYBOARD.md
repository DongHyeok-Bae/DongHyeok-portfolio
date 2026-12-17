---
format: 720x1280 (9:16, phone)
duration: 7s
fps: 30
kind: loop (silent, seamless, frame 0 = poster)
message: "When a photo cannot be judged, the AI says why and asks for one retake"
mode: autonomous
---

## Beats

- 0.0 s (poster): round-2 board (2차 점검입니다 · 지난 점검 2026-12-11, 3/4 완료), the range-hood card red with "1장 재촬영 / 재촬영 필요".
- ring + tap on the card → the board dims, the retake sheet rises: 배기후드 재촬영 필요 (1장), the dark photo and the red reason (조명이 너무 어두워 … 다시 촬영해 주세요), ringed → tap "선택한 1장 다시 촬영하기" → the camera screen slides in: 후드 안쪽까지 guide, the filter area ringed → the board fades back (= frame 0).

## Assets

- r-board.webp: V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/산출물/홍보발표_소재/261211_실기기E2E_캡처/098, r-dim.webp + r-sheet.webp: 099 split at the sheet's top edge (y 1065), r-camera.webp: 060 (1st-round hood camera guide, same screen). All cropped below the KakaoTalk in-app browser bar (y 194).
- The reason text shows the app's own wording, including the internal term "Unit 1 의 SINGLE 사진" noted in 목록.md.

## Hidden / not used

- Nothing from the 목록.md hide list. No people in the hood photo or camera view.

## Build

- Scene: compositions/loop.html (one paused timeline, registered as "loop"); index.html written by motion-films/_loops/make-index.mjs.
- Render: `node motion-films/_loops/render-loop.mjs <id>` (hf snapshot, every frame) → `node motion-films/_loops/encode-loop.mjs <id> --frames … --fps 30 --write-json`.
- Byproducts: E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/.
