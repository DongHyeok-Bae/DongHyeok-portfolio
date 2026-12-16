---
format: 1920x1080
duration: 14s
message: "Evacuation runs on the model MAGNO converted: fire, exits, obstacles, occupants, then 1,500 people"
arc: result page + phone start → fire point → 12 exits → obstacles → 300 occupants → calculate → 1,500-occupant run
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

## Frame 1 — Start from the result

- status: animated
- src: compositions/evac.html
- duration: 2.1s
- poster: 0
- scene: laptop with the CNS센터 1F 3D result; phone with the add-on start screen; ring on "BIM USE", then on the phone's start button, tap; the phone leaves right
- reads: both devices on screen (0-0.3s); BIM USE ring (0.3-1.3s); phone ring + tap (1.2-1.95s); phone out (1.9-2.5s)
- sound: silence

## Frame 2 — Settings, one per beat

- duration: 8.2s
- scene: the laptop steps through the add-on: fire point (ring on the fire cluster), exits (ring on exit markers), obstacles (ring on placed tables), occupants (ring on the 300 input), summary (ring + tap on calculate). A right column adds one row per step: 01 flame 39, 02 exit 12, 03 obstacle 27, 04 person 300, each counting up
- reads: 01 (2.15-4.0s); 02 (4.0-6.0s); 03 (6.0-8.0s); 04 (8.0-9.4s); calculate (9.4-10.2s)

## Frame 3 — 1,500 occupants

- duration: 3.8s
- scene: the run with 1,500 occupants; the capture pushes in on the fire area; row 05 counts 300 → 1,500 in gold; close-up of the fire zone to finish
- reads: 05 (10.35s); count (10.45-11.95s); push (10.6-13.2s); close-up (12.45-14s)
