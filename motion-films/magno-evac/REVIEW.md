# REVIEW — magno-evac (15 s, 1920×1080, 30 fps, silent)

## Rebalance (2026-12-17)

The owner saw the MAGNO films as lopsided left to right. Measured on the old 1080 mp4 every 0.5 s (content = a column where more than 2 % of the pixels differ from a ground-only render by more than 12 in any channel; d = left margin − right margin):

| | d min | d max | over 2 % of the width |
|---|---|---|---|
| before | −124 px (−6.5 %) at 3.0 s | +29 px (+1.5 %) at 0 s | 21 of 28 samples |
| after (1080 mp4, every frame) | −15 px (−0.78 %) at 2.87 s | +15 px (+0.78 %) at 14.2 s | 0 of 450 frames |
| after (720 mp4 / webm, every 0.5 s) | 0 px / −3 px | +10 px / +12 px | 0 |

Why it was off: the laptop sat at x 150 (deck from 67) while the right column's edge followed whatever number was shown. While only row 01 was on screen the right margin was about 200 px. The phone entered and left sideways, and the ground glow sat at 40 %.

What changed:
- The laptop and right slot are centred as one group: deck 99–1445, slot 1460–1820.
- The phone (1484–1820) and the five rows share the slot. Numbers are right-aligned to x 1820, so the right edge holds while they count.
- No horizontal moves: the phone sinks out of its slot (1.9–2.5 s) and rises back into it. Rows rise 18 px as they fade in. Row 01 now starts at 2.42 s, after the phone has gone (it used to overlap the sinking phone).
- Frame 0 is the poster: both devices at rest, with no entrance offset.
- Film is 15 s instead of 14. The new 14.0–15.0 s returns to the start: rows clear, the laptop fades back to the result page, the phone rises back. The end equals frame 0 (seam max pixel difference 19 of 255). Dust fades out at the seam.
- Row 05 now counts 0 → 1,500, not 300 → 1,500. The lead's alt text says the 1,500 run was computed separately, so the count should not suggest the 300 setting grew into it.
- Screens not shown yet stay transparent until their swap. A layer waiting at xPercent 100 left a 1 px sliver on the screen's right edge.
- Ground glow at 50 % / 52 %.

## Measured
- `check`: ok true, 0 errors. One info: `panel_out_of_canvas` on the phone while it sinks or rises (intended).
- 450 frames shot with the snapshot engine (route B). 1.8–4.2 s was shot again after delaying row 01; frames at 2.0 and 4.13 s were checked identical to the first pass. Encoded with `_kit/encode.mjs --poster-at 0 --write-json`:
  - 1080 mp4: 2,599 KiB (CRF 22)
  - 720 mp4: 1,413 KiB (CRF 22)
  - 1080 webm: 2,382 KiB (VP9 CRF 32)
  - poster.webp: 57 KiB (frame 0)
  - poster-960.webp: 22.4 KB
- All three decode end to end: 15.00 s, 30 fps, BT.709, no audio.
- `src/data/films/magno-evac.json` was rewritten from `film.json`, which carries the lead's current alt text. `seconds` is now 15.
- Looked at: contact sheet of 12 frames from the final mp4 with the measured edges drawn (`E:/SpareBrain/working/AI 작업 부산물/portfolio-films/magno-evac/balance/after-sheet.jpg`), and snapshots at 0, 2.3, 14.5 and 14.99 s.

## Not checked
- Motion was not watched as live video.

## Weakest shot
- The blurred drawing preview on the first screen still reads as a frosted panel. With more time: crop the capture to the 3D area and the action buttons only.
- The visual weight sits on the laptop (left of centre), even though the group's margins are equal.
