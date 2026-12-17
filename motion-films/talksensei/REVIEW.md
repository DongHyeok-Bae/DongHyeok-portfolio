# REVIEW — talksensei (22 s, 1920×1080, 30 fps, silent) — remade 2026-12-17

## Creative calls
- One phone in the centre, gold numeral on the left, four lit steps with drawn icons on the right (01 start, 02 who you talk to, 03 replies, 04 reel).
- Newest captures only: the 2026-02 start screen with the service's own line, the 2025-09 main screen, the partner picker (demo 2025-09-22), the partner details sheet, the chat with suggestions. The suggestions are hidden by two panels in the chat's own colour and lift after the tap on "답변을 추천해줘!".
- The service's own Instagram reel ver.8 (talksensei-reel-1 cut) plays in the same phone for 8 s, with a slow push in and out.
- Loop: the start screen fades back over the reel, steps clear and the numeral rolls back to 01; last frame vs frame 0 (webm): mean abs difference 0.44/255.
- Privacy: couple photos and the testimonial line on the start screen, the partner names (header, field, picker) and the sender avatar in the reel's notification are blurred. No demo KakaoTalk chat, no photo picker, no usage logs.

## Measured
- `check`: ok true, 0 errors; kept `film_silent`/`audio_none` (silent by brief). `#mt-cam` overflow (camera push) and the numeral roll overlap are marked as intended.
- 660 snapshot frames → 1080 mp4 1,955 KiB (CRF 20), 720 mp4 807 KiB, 1080 webm 1,011 KiB (CRF 32), poster 28 KiB, poster-960 11 KiB. All decode end to end, 22.00 s, 30 fps, no audio.
- Looked at: 18 review snapshots, mp4 at 0 / 2.3 / 4.9 / 6.3 / 9.4 / 10.6 / 13 / 17.5 / 19.95 s, 720p at 3.6 / 21.9 s, webm at 7.4 / 15.8 s.

## Reel loops (reel-loops.mjs)
- talksensei-reel-1 (ver.8, 11.5 s), -reel-2 (Shorts/Reels ver.2, 14.5 s), -reel-3 (ver.5, 11.7 s): 720×1280 and 540×960, each ends with a 0.5 s dissolve into its own frame 0.

## Not checked
- Motion was not watched as live video (stills and contact sheets only).
- Older assets in assets/ (s-*, w-*, chat-tap, replies, reel-1/5/7) are no longer referenced and can be removed.
