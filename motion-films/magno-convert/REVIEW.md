# REVIEW — magno-convert (28 s, 1920×1080, 30 fps, silent)

## Rebalance (2026-12-17)

The owner said the MAGNO film did not look symmetric left to right. The home tile now shows the whole frame, centred, with no crop or mask, so the film itself has to be balanced.

How it was measured: each frame of the final 1080 mp4 is compared with a ground-only render that went through the same BT.709 4:2:0 round trip. A pixel counts as content if any channel differs by more than 12. A column counts as content if more than 2 % of its pixels do, so stars, dust and dither do not count. d = left margin − right margin.

| | d min | d max | \|d\| > 1 % of the width | touches one side only |
|---|---|---|---|---|
| before (every 0.5 s) | −56 px (−2.9 %) at 17.0 s | +111 px (+5.8 %) at 4.0 s | 56 of 56 samples | right edge 4.0–9.0 s |
| after, 1080 mp4, every 0.5 s | −9 px (−0.47 %) at 11.5 s | +11 px (+0.57 %) at 11.0 s | 0 of 56 | none |
| after, 1080 mp4, every frame | −13 px (−0.68 %) at 9.77 s | +35 px (+1.82 %) at 17.07 s | 1 of 840 (17.07 s) | none |
| after, 720 mp4 / 1080 webm, every 0.5 s | −3 px / −19 px | +3 px / +17 px | 0 of 56 | none |

- At 9.30–9.47 s the zoom-through fills the frame on both sides at once (d = 0). This is intended.
- The one frame over 1 % is 17.07 s, as the laptop starts fading back in (about 6 % opacity). The geometry is symmetric, but the screen's light right-hand area registers before its dark left sidebar does. The next frames are +13, −5 and 0 px.

Why it was off:
- A gold "01–06" numeral and a vertical step index filled the left ~20 %.
- The laptop sat right of centre (deck 517–1862), so the right margin was about half the left.
- The camera pushed and zoomed about a point on the right of the screen (1060, 498), which drove the deck past the right edge from 4 to 9 s.
- The pipeline plate sat right of centre.
- The ground glow sat at 62 %.

What changed:
- **Layout:** the laptop is centred (lid 370–1550, deck 287–1633). The pipeline plate is centred (460–1460 × 91–868, same ratio as before).
- **Step row:** one row of six steps, centred under the device, outside the camera. Each step is a dot, its number and its drawn icon; the active step is gold. The five results of step 04 are five small dots on the track between 04 and 05. The big numeral was dropped: the row already shows the active step in gold, and a second index unbalanced the frame.
- **Camera:** it now scales about the frame centre line (960, 508). The push is 1.0 → 1.10 (was 1.13) so the deck stays clear of the row. The zoom-through is 1.10 → 2.5, and both sides move alike.
- **Frame 0 is the poster.** The laptop is at rest with no entrance offset, and 01 is already lit.
- **End:** after the IFC ring (24.35–27.15 s), the screen fades back to the version picker and the row rewinds to 01 (27.05–27.65 s). The end equals frame 0: 6 pixels differ by more than 40, all at the screen's anti-aliased corners. Dust fades out at the seam.
- **Sliver fix:** screens not shown yet stay transparent until their swap. A layer waiting at xPercent 100 used to leave a 1 px dark sliver on the screen's right edge.
- **Ground glow** at 50 % / 48 %.
- **Kept:** the story, the timings, the real captures, the live crane clip, the scan-line reveals, the 3D viewer reframes and the IFC ring with glints.

## Measured
- `check`: ok true, 0 errors. Kept warning: `film_silent` (films are silent by brief). The camera is marked `data-layout-allow-overflow`: the push and the zoom-through are meant to leave the frame, equally on both sides.
- 840 frames shot with the snapshot engine (route B). Encoded with `_kit/encode.mjs --poster-at 0 --write-json`:
  - 1080 mp4: 2,938 KiB (CRF 28; the old film used CRF 30)
  - 720 mp4: 1,501 KiB (CRF 28)
  - 1080 webm: 2,932 KiB (VP9 CRF 41)
  - poster.webp: 52 KiB (frame 0)
  - poster-960.webp: 17.5 KB (sharp, q80)
- All three videos decode end to end: 28.00 s, 30 fps, BT.709, no audio. `src/data/films/magno-convert.json` is unchanged in content.
- Looked at:
  - frame 0 at full size
  - a 32-frame strip of the PNG frames
  - a 16-frame contact sheet of the final mp4 with the measured edges drawn (`E:/SpareBrain/working/AI 작업 부산물/portfolio-films/magno-convert/balance/after-sheet.jpg`)
  - the 17.07 s frame
  - the three 960 posters

## Not checked
- Motion was not watched as live video. Only stills, frame strips and per-frame numbers. The Studio preview was not opened.
- At phone width (360 px) the UI text inside the laptop is not readable. The step row is legible at about 5 px glyph height only as shapes.

## Weakest shot
- 22.5 s, the 2-storey 경희대 공학관 view: two viewer panes side by side read busy at small size.
- 27.05–27.55 s: the fade from the dark IFC page to the light picker passes through a grey mix for about 0.2 s.
