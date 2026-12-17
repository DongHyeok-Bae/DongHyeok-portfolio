---
format: 1280x720
duration: 7s
fps: 30
kind: loop (silent, seamless, frame 0 = poster)
message: "MAGNO BIM finds the walls on a paper floor plan"
mode: autonomous
---

## Beats

- 0.0 s (poster): the 남산 1F scan, left half already shown as the night plan with the gold wall mask, the gold scan line at the middle moving right.
- 0.0–1.25 s the line finishes the wipe → 1.25–2.25 s walls fully on (line rests unseen) → 2.25–4.75 s the line wipes back to the paper → 4.75–5.75 s paper only → 5.75–7.0 s the line wipes in again to the middle (= frame 0). One constant speed (0.4 plate widths / s), linear, so the seam is a plain continuation. Camera still.

## Assets

- plan.webp, plan-night.webp, walls-gold.webp: made by motion-films/_loops/make-bim-layers.mjs from motion-films/magno-convert/assets/pipe-0-plan.webp and pipe-1-mask.webp (imported for magno-convert with scripts/import-photo.mjs from V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/1_입력 평면도/2026-02-13 남산 1층 입력 평면도 (종이 스캔 원본).jpg and V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/2_파이프라인 단계/2026-02-13 남산 1층 벽 마스크 (ver0 DeepLabV3+).png; title block cut there). All layers 2000×1554 and stacked with object-fit: fill, as in magno-convert, so they register.
- The green mask is recoloured gold with an amber glow; the plan is inverted onto night blue for the "after" side. Geometry unchanged.

## Hidden / not used

- Nothing personal in the plan (the title block with architect and address was already cut). No lodging drawings, no person-named building, no 20261020 project.

## Build

- Scene: compositions/loop.html (one paused timeline, registered as "loop"); index.html written by motion-films/_loops/make-index.mjs.
- Render: `node motion-films/_loops/render-loop.mjs <id>` (hf snapshot, every frame) → `node motion-films/_loops/encode-loop.mjs <id> --frames … --fps 30 --write-json`.
- Byproducts: E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/.
