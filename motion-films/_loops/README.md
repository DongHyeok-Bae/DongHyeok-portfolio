# motion-films/_loops — short silent loops ("GIF" clips) for MAGNO BIM and AX 자율안전점검

Eight loops, each one step shown in detail, for /work/magno-bim, /work/ax-safety and the home spreads. On the web they are
silent looping video (much lighter than .gif) in the film contract, so the site's `Film` component plays them like films.
Each loop is a HyperFrames project in `motion-films/<id>/` (STORYBOARD.md there has the beats, sources, crops and what was
hidden); this folder holds the shared tools. The kit in `motion-films/_kit/` is untouched (encode budgets differ, so the
encoder is copied here).

| id | size | s | step |
|---|---|---|---|
| loop-bim-walls | 1280×720 | 7.0 | paper plan ↔ AI wall mask, a gold scan line wiping back and forth |
| loop-bim-lines | 1280×720 | 7.5 | 01 wall mask → 02 1 px centreline → 03 master JSON redraw, on the plan's core |
| loop-bim-viewer | 1280×720 | 4.4 | real magno.kr 3D viewer recording (경희대 공학관), camera rise, eased boomerang |
| loop-bim-ifc | 1280×720 | 7.0 | IFC4 받기 on magno.kr → model.ifc → online IFC viewer → Revit wireframe |
| loop-ax-guide | 720×1280 | 7.2 | real phone recording: camera guide on the extinguisher, countdown, auto capture |
| loop-ax-verdict | 720×1280 | 7.6 | item card 37/40 → result 93/100, criterion scores, action guide (stitched scroll) |
| loop-ax-retake | 720×1280 | 7.0 | hood card asks for a retake → AI reason → re-shoot camera guide |
| loop-ax-riskmap | 1280×720 | 7.0 | admin risk map: light on 전북 (75 %+), capital-area pins, 강원 (0 %), legend rows ringed |

## Tools (run from the repo root)

```bash
node motion-films/_loops/make-index.mjs <id> <w> <h> <seconds>      # index.html at the loop's size (kit + assets/loopkit.js)
node motion-films/_loops/make-bim-layers.mjs                        # night/gold layers for loop-bim-walls and loop-bim-lines
node motion-films/_loops/retime-viewer.mjs                          # assets/orbit.mp4 for loop-bim-viewer (eased boomerang)
node motion-films/_loops/stitch-scroll.mjs <out.png> <top> <bottom> <cap1> <cap2> …   # tall screen from scroll captures
node motion-films/_loops/render-loop.mjs <id>                       # hf snapshot of every frame → scratch/<id>/frames
node motion-films/_loops/encode-loop.mjs <id> --frames <dir> --fps 30 [--write-json]   # site files + src/data/films/<id>.json
node motion-films/_loops/verify-loops.mjs [id …]                    # budgets, full decodes, seam, 10-frame sheet
```

- `loopkit.js` (copied into each loop as `assets/loopkit.js`): `LOOP.dust`, dreamsand grains that are periodic over the loop.
- Budgets per loop (encode-loop.mjs): `-1080.webm` and `-1080.mp4` ≤ 1.2 MiB, `-720.mp4` ≤ 0.7 MiB, `poster.webp` ≤ 80 KB,
  `poster-960.webp` ≤ 40 KB (960 px on the long side). The file names follow the film contract; the actual frame is the
  loop's own size (1280×720 or 720×1280), so `-720.mp4` has the same size as `-1080.mp4` at a lighter bitrate.
- Stills come in only through `scripts/import-photo.mjs`, video only through `motion-films/_kit/cut-clip.mjs`.
- Frames, sheets and checks: `E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/`.
