# REVIEW — ax-judge (26.5 s, 1920×1080, 30 fps, silent)

## Creative calls
- Subject chosen so it does not repeat `ax-use` (extinguisher flow, retake, 76, report) or `ax-rounds` (76 → 79): one item — the kitchen hood, the item judged "위험" — taken apart: its capture guide, submit, AI check, 24/40, 60/100, the two failed criteria (그리스필터 설치 0/10, 배기구 기름때 누적 4/10), the action guide and the related law, then the same judgement with the AI's reasons on the admin portal and the risk map.
- Opening = poster = loop seam: five phones on four items' camera guides (gas valve, extinguisher, hood, outlet 1, outlet 2). The guide states differ (white, green "hold still", orange "almost"), so the frame already says "each item has its own guide".
- Symmetry (owner's complaint about an off-balance MAGNO film): every resting frame is mirrored on x = 960 — five 270 px phones with 185 px side margins; one 370 px phone between two equal 400 × 556 cards (photo in / score out, 95 px gaps, 280 px margins); the laptop centred; the step row centred under all of them. Exits and entrances move in mirrored pairs (outer/inner phones, the two cards).
- Left card: the submitted photo (061 cropped to the photo); a gold scan line during the AI check; a ring on the intake panel when 0/10 is ringed on the phone. Right card: 24/40 in Hahmlet 200 and four criteria with drawn icons, bars and Geist Mono scores (0/10 ember, 4/10 amber, 10/10 ink). The row on the card turns gold while the same row is ringed on the phone.
- Admin result window: 085-2 (criteria with reasons) is laid into the window of 085-1 at the same pixel scale, and the window scrolls 423 source px (its scrollbar thumb moves with it), so the scroll is the real layout, not a swap.
- 064-2/064-4 were captured with the sticky header half under the browser bar; the full header strip from 064-1 is laid over them.
- The lineup hood phone is a separate plain 270 px phone (`#aj-ph-3`) that grows to the stage size and hands over to the 370 px stage phone at 3.55–3.75 s. With a single scaled phone, Chrome painted frame 0 and the last frame of the scaled phone slightly differently (sub-pixel resampling, ~4 000 px differing); with the plain phone the two frames match.
- Dust is a periodic version written in the scene (each grain is invisible at its wrap), so the loop has no particle jump.

## Masking (checked by eye at 1:1)
- Every phone capture: KakaoTalk in-app browser bar (title + production domain) trimmed (`--trim-top 196`).
- 036 (gas valve guide): the city-gas company sticker on the pipe (company name + customer-centre number) blurred.
- 085-1: the Windows "데스크톱 2" toast blurred at import and painted over in the scene with the dimmed list colour. The list behind the window is already blurred by the app. The window title keeps only the test-shop name ("누적점검 실기기시험 1210"), as in `ax-use`.
- 085-2 cropped above "발견된 문제", which shows EH_* codes; 085-3 (model name / timing line) not used.
- 목록.md hide list not used: 002, 004–008, 073–076, 087, 088, 091–094, 103. Also not used: 026 (the shooter's feet), 098/099 (round-2 retake).

## Measured vs looked at
- `check`: ok true, 0 errors; warnings kept: `film_silent` (silent by design), `duplicate_media_discovery_risk` ×3 (the same still reused on purpose: hood guide in lineup and stage phone, header strip, result window base), `composition_file_too_large`; info `content_overlap` at 7.55 s (placeholder "--" crossfading into the count; now marked `data-layout-allow-overlap`).
- Seam: source PNG frame 0 vs frame 794 mean max-channel diff 0.048, 18 px > 20 (dust only); encoded 1080 mp4 frame 0 vs 794 mean 1.03 (compression).
- Looked at ~40 snapshot stills while building, 16 frames decoded from the 1080 mp4, and spot frames from the 720 mp4 and the webm.
- Motion was never watched as live video; only stills and frame sequences.

## Weakest shot / with more time
- 7.2–8.9 s: the board, the 24/40 count and the four bars all land within 1.5 s; a beat more between the card ring and the tap would read calmer.
- The two 10/10 rows (filter grease / filter wear, "N/A" in the app because no filter is installed) are shown as the app reports them; the film rings only the two failed criteria.
