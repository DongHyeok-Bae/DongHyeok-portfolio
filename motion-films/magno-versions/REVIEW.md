# REVIEW — magno-versions (12 s, 1920×1080, 30 fps, silent)

## Rebalance (2026-12-17)

The owner saw the MAGNO films as lopsided left to right. Measured on the old 1080 mp4 every 0.5 s (content = a column where more than 2 % of the pixels differ from a ground-only render by more than 12 in any channel; d = left margin − right margin):

| | d min | d max | over 2 % of the width |
|---|---|---|---|
| before | −257 px (−13.4 %) at 7.0 s | +110 px (+5.7 %) at 3.0 s | 14 of 24 samples |
| after (1080 mp4, every frame) | −7 px (−0.36 %) at 4.0 s | +1 px (+0.05 %) at 0 s | 0 of 360 frames |
| after (720 mp4 / webm, every 0.5 s) | −4 px / −5 px | 0 px / +2 px | 0 |

Why it was off: the camera started close on the low steps (scale 1.2, x +330) and slid with the climb, so the flight ran past the right edge or left a wide empty right side; the counter sat top left; the ground glow sat at 58 %.

What changed:
- Flight moved to x 120–1800 (equal 120 px margins), y shifted 20 px down; dashed profile and trace follow.
- No camera move.
- Each slab keeps a faint place (7 % fill, 34 % line), so the flight keeps its full width while steps rebuild.
- Counter "06 / 06" centred on x 960 at the top (Hahmlet 200, 136 px).
- Ground glow at 50 % / 50 %.
- Frame 0 is now the poster: the whole flight with the trace drawn. At 1.0 s the five upper steps fall back to sand (top first), then rebuild one by one (2.1–9.05 s), the trace draws again (9.2–10.8 s), glints (9.9–11.7 s), hold. The end equals frame 0 (seam: no pixel differs by more than 12). Dust fades out at the seam.
- Kept: the six real output cards, names and dates, the grain fall, slab fill and card rise of each step, the gold trace.

## Measured
- `check`: ok true, 0 errors, 0 warnings.
- 360 frames shot with the snapshot engine (route B; 9–12 s shot again after moving the glints, frames before 9.9 s checked identical). Encoded with `_kit/encode.mjs --poster-at 0 --write-json`:
  - 1080 mp4: 1,365 KiB (CRF 20)
  - 720 mp4: 543 KiB (CRF 22)
  - 1080 webm: 751 KiB (VP9 CRF 32)
  - poster.webp: 60 KiB (frame 0)
  - poster-960.webp: 23.0 KB (sharp, q80)
- All three decode end to end: 12.00 s, 30 fps, BT.709, no audio.
- `src/data/films/magno-versions.json` was rewritten from `film.json`. Its alt text is the lead's current wording, copied into `film.json` first.
- Looked at: contact sheet of 12 frames from the final mp4 with the measured edges drawn (`E:/SpareBrain/working/AI 작업 부산물/portfolio-films/magno-versions/balance/after-sheet.jpg`), and frame 0 at full size.

## Not checked
- Motion was not watched as live video. Only stills, frame strips and per-frame numbers.

## Weakest shot
- 2–6 s: while the upper steps rebuild, the lit steps sit on the left and the right holds only faint places. The margins are equal, but the visual weight leans left until about 7 s. This is in the nature of a climb. The faint places carry the full width.
- The ver1 card (plan | wall-mass split preview) is still the least legible thumbnail at this size.
