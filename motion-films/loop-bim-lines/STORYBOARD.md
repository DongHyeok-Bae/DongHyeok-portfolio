---
format: 1280x720
duration: 7.5s
fps: 30
kind: loop (silent, seamless, frame 0 = poster)
message: "From the wall mask to centrelines to the master redraw, on one floor"
mode: autonomous
---

## Beats

- 0.0 s (poster): the core of the 남산 1F night plan with the 1 px wall centrelines in pale gold, the wall mask as a faint ghost, step 02 lit.
- 1.6–2.4 s scan line (top → bottom) brings in 03 the master JSON redraw (walls and door swings sand gold, windows moon blue) → hold.
- 4.1–4.9 s scan brings back 01 the wall mask at full strength → hold.
- 6.6–7.4 s scan brings in 02 the centrelines, the mask fades to its ghost (= frame 0). Step index 01·02·03 under the plate follows. Camera still.

## Assets

- plan-night.webp, walls-gold.webp, skel-gold.webp, master-sand.webp: made by motion-films/_loops/make-bim-layers.mjs from magno-convert/assets/pipe-0..3 (sources: V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/1_입력 평면도 남산 1층 스캔; V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/2_파이프라인 단계/2026-02-13 남산 1층 벽 마스크, 2026-04-13 남산 1층 1px 벽 중심선 스켈레톤 (ver1 SJ4_5), 2026-07-19 남산 1층 마스터 JSON 다시 그리기 (ver1.5 5_master)). The master's pink/blue overlays are pulled out by colour and recoloured; geometry unchanged.
- Shown at 0.8 of the registered 2000×1554 grid, window centred on the core (stairs, lifts, toilets).

## Hidden / not used

- Same as loop-bim-walls: no title block, no lodging drawings, no person-named building, no 20261020 project.

## Build

- Scene: compositions/loop.html (one paused timeline, registered as "loop"); index.html written by motion-films/_loops/make-index.mjs.
- Render: `node motion-films/_loops/render-loop.mjs <id>` (hf snapshot, every frame) → `node motion-films/_loops/encode-loop.mjs <id> --frames … --fps 30 --write-json`.
- Byproducts: E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/.
