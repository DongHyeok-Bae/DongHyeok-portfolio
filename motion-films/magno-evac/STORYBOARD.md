---
format: 1920x1080
duration: 15s
message: "Evacuation runs on the model MAGNO converted: fire, exits, obstacles, occupants, then 1,500 people"
arc: result page + phone start → fire point → 12 exits → obstacles → 300 occupants → calculate → 1,500-occupant run (computed separately) → back to the start (= frame 0)
audience: MAGNO clients, partners, investment and startup-support reviewers (site film, silent, loops)
mode: autonomous
---

<!-- Language-neutral: only indices 01–05, drawn icons, numbers taken from the add-on's own summary screen
     (발화점 39곳 · 출구 12곳 · 장애물 27개 · 재실자 300명) and the 1,500-occupant run, plus the real captures.
     Assets (import-photo.mjs; vault read-only), building: 성균관대 CNS센터 1F only.
       e0-result ← 9_건물별 대표 결과 변환 결과 화면: account blurred; the original-drawing preview is blurred
                   (CLAUDE.md: CNS센터 results only, no original drawing). The input plan is therefore NOT used,
                   although the brief listed it.
       e1..e5    ← 피난 설정 1–5 (address bar and taskbar trimmed)
       e6-run, e8-zone ← 1500명 18초 장면 / 화재 구역 확대 (taskbar trimmed)
       m-start   ← 4_피난 시뮬레이션 모바일 시작 화면 목업: the screen was unwarped from the perspective mockup
                   (ffmpeg perspective, scratch), status bar and nav bar cropped, placed in the kit's unbranded phone.
     Not used: 시연 3 video (its building, project "20261020", is not identified as a public building),
     the lodging-building items under the security pledge, and gudeogi. -->

<!-- Layout (2026-12-17 rebalance): the group is centred on x = 960 with equal margins.
       laptop  left 182, lid 182-1362, deck 99-1445 (--laptop-w 1180, top 168)
       right slot  x 1460-1820: the phone (1484-1820) at the start, then the five rows in the same slot; numbers are right-aligned
                   to x 1820, so the right edge does not move while they count
       moves  no horizontal device moves: the phone sinks out of its slot and rises back into it; rows rise 18 px as they fade in
       ground glow 50 % / 52 %; dust fades out at the seam
     Measured on the final 1080 mp4 every 0.5 s: numbers in REVIEW.md. -->

## Frame 1 — Start from the result

- status: animated
- src: compositions/evac.html
- duration: 2.1s
- poster: 0
- scene: laptop with the CNS센터 1F 3D result; phone with the add-on start screen, both at rest; ring on "BIM USE", then on the phone's start button, tap; the phone sinks out of its slot
- reads: both devices on screen at frame 0 (poster and loop seam); BIM USE ring (0.3-1.3s); phone ring + tap (1.2-1.95s); phone down and out (1.9-2.5s)
- sound: silence

## Frame 2 — Settings, one per beat

- duration: 8.2s
- scene: the laptop steps through the add-on: fire point (ring on the fire cluster), exits (ring on exit markers), obstacles (ring on placed tables), occupants (ring on the 300 input), summary (ring + tap on calculate). The right slot adds one row per step: 01 flame 39, 02 exit 12, 03 obstacle 27, 04 person 300, each counting up, numbers right-aligned
- reads: 01 (2.42-4.0s, after the phone has left); 02 (4.0-6.0s); 03 (6.0-8.0s); 04 (8.0-9.4s); calculate (9.4-10.2s)

## Frame 3 — 1,500 occupants

- duration: 3.65s
- scene: the run with 1,500 occupants; the capture pushes in on the fire area; row 05 counts 0 → 1,500 in gold (the 1,500 run was computed separately, so it does not count on from 300); close-up of the fire zone
- reads: 05 (10.35s); count (10.45-11.95s); push (10.6-13.2s); close-up (12.45-14s)

## Frame 4 — Back to the start

- duration: 1.0s
- scene: the rows blur away, the laptop fades back to the result page, the phone rises back into its slot (= frame 0)
- reads: rows out (14.0-14.35s); screen back (14.05-14.5s); phone up (14.12-15.0s)
