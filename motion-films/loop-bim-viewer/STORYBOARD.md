---
format: 1280x720
duration: 4.4s
fps: 30
kind: loop (silent, seamless, frame 0 = poster)
message: "The converted building in the magno.kr 3D viewer"
mode: autonomous
---

## Beats

- 0.0 s (poster): full-screen magno.kr viewer, 경희대 공학관 model from above-front, the input 1F plan on the right.
- 0.0–0.4 hold high → 0.4–2.2 camera eases down to a low angle → 2.2–2.4 hold → 2.4–4.2 eases back up → 4.2–4.4 hold (= frame 0). The frame around the recording holds still.

## Assets

- assets/rise60.mp4: cut with motion-films/_kit/cut-clip.mjs from V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/6_데모·시연 영상/2026-09-28 MAGNO 시연 영상 (창의적종합설계 2차 발표, 압축본).mp4, --start 82.9 --duration 1.5 --fps 60 --crop 1728:972:0:24 --height 720 (the viewer is in full-screen mode there: no browser bar, account or taskbar; the bottom "부재 선택" bar is cropped).
- assets/orbit.mp4: built by motion-films/_loops/retime-viewer.mjs from rise60.mp4: source 83.28 s ↔ 83.70 s (the camera rise, 0.42 s of real time) played down and up with a smoothstep ease (about 0.23× speed on average), neighbouring frames cross-blended in the slow parts, plus 3 spare hold frames.

## Hidden / not used

- Building: 경희대 공학관 (public list). Not used from this recording: the desktop at the start, the browser bar with the account e-mail, the result page. Not used at all: the 2026-10-20 서울서예박물관 E2E recording (its project is named 20261020), the 2026-10-28 full demo and 2026-06-12 demo (lodging building / unlisted building), 시연 1–3 (burned-in captions, account name, 20261020 project), gudeogi.

## Build

- Scene: compositions/loop.html (one paused timeline, registered as "loop"); index.html written by motion-films/_loops/make-index.mjs.
- Render: `node motion-films/_loops/render-loop.mjs <id>` (hf snapshot, every frame) → `node motion-films/_loops/encode-loop.mjs <id> --frames … --fps 30 --write-json`.
- Byproducts: E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/.
