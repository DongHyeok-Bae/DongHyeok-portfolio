---
format: 1920x1080
duration: 28s
message: "MAGNO BIM turns uploaded floor plans into a 3D model and an IFC file on magno.kr"
arc: choose verA2 → upload plans → six-stage run → inside the pipeline (one floor, five results) → 3D viewer → IFC received
audience: MAGNO clients, partners, investment and startup-support reviewers (site film, silent, loops)
mode: autonomous
---

<!-- Language-neutral: no captions or sentences; only step numbers, icons and the real magno.kr captures (Korean UI).
     Assets (all through scripts/import-photo.mjs or _kit/cut-clip.mjs; vault read-only):
       s1-select / s2-upload / s3-progress / s4-done  ← 사진_및_영상/5_magno.kr 사용 화면/2026-12-01 magno.kr 1–4 (verA2 E2E on the digeut test plan; the masked account at top right is blurred again)
       crane.mp4 (2.2 s), crane-0 / crane-97 / crane-100 ← 6_데모·시연 영상/2026-10-26 시연 2, stage region only (x240 y256 1680x606): no address bar, account, sidebar, burned-in captions or result model of that building (its result view is not used)
       pipe-0..4  ← 1_입력 평면도 남산 1층 스캔, 2_파이프라인 단계 남산 1층 mask / 1px skeleton (lines thickened for display) / master redraw / openings; all cropped to the same normalised box so the layers register; title block (architect, address) cut away
       pipe-5-stair ← 계단실 검출 3패널, heading row cut
       v-namsan-3f ← 3_3D 뷰어 2026-09-20 남산 3개 층 (verA1); v-khueng-2f ← 2026-10-26 경희대 공학관 2개 층, bookmark bar cut, cursor blurred
     Not used: lodging-building drawings under the security pledge, the 15-storey building named after a person, the 20261020 project (its 3D result in 시연 2/3), the 시연 videos' captions. -->

<!-- Layout (2026-12-17 rebalance): mirror-balanced about the vertical centre line x = 960.
       laptop  lid 370-1550 x 100-827, deck 287-1633 x 827-858 (--laptop-w 1180, left 370, top 100)
       step row  dots at x 460, 660, 860, 1060, 1260, 1460 on one track at y 922; under each dot the step number and its drawn icon;
                 the five results of step 04 are five small dots on the track between 04 and 05 (x 1093-1227); outside the camera
       pipeline plate  x 460-1460 x 91-868 (1000 x 777, same ratio as before)
       camera  transform-origin 960 508 (frame centre line, screen middle); push 1.0 → 1.10, zoom-through 1.10 → 2.5: both sides move alike
       ground glow at 50 % / 48 %; no big index numeral (dropped: the row carries the active step in gold)
     Measured on the final 1080 mp4 every 0.5 s (content = differs from a ground-only render by > 12 in any channel in > 2 % of a column):
       left − right margin stays within ±1 % of the width at every sample (numbers in REVIEW.md). -->

## Frame 1 — Choose the conversion

- status: animated
- src: compositions/convert.html
- duration: 2.9s
- poster: 0
- scene: laptop centred on the night ground at rest, the six-step row centred under it with 01 already lit gold; the version picker shows verA2 and ver1; a gold ring draws round "verA2로 시작", the tap lands
- reads: laptop and the lit row on screen at frame 0 (poster and loop seam); ring (1.7-2.3s); tap (1.95-2.25s); screen pushes left (2.55-3.2s)
- sound: silence

## Frame 2 — Plans per storey

- duration: 3.4s
- scene: the plan-ready screen (2F and 1F plans, 3,000 mm heights); camera eases in 10 % about the frame centre; ring on the 2F plan card, then on the start button, tap
- reads: 02 lights (2.8s); push (3.2-4.5s); 2F card ring (3.55-5.0s); start ring + tap (5.05-5.9s); next screen (5.9-6.5s)

## Frame 3 — Six-stage run

- duration: 3.0s
- scene: the progress screen; the live construction stage counts 0 → 98 % (real capture); ring round the six-stage bar
- reads: 03 lights (6.2s); clip 6.4-8.5s; bar ring (6.95-8.8s)

## Frame 4 — Inside the pipeline

- duration: 7.6s
- transition_in: zoom through the screen about the frame centre (8.75-9.55s), the centred plate lands blurred and sharpens
- scene: one centred plate of the same 1F plan; a gold scan line sweeps in each result on the same grid: wall mask → 1px centreline → master redraw → door/window openings; then the stair-core 3-panel card rises; the five small dots on the track after 04 light one by one
- reads: 04 lights (9.6s); plan (9.6-10.2s); mask (10.2-11.05s); centreline (11.45-12.3s); master (12.7-13.55s); openings (13.95-14.8s); stair card (15.15-16.35s); hold (16.35-16.85s)

## Frame 5 — Result in 3D

- duration: 6.5s
- transition_in: plate blurs out, laptop rises back at 100 % (16.85-18.2s)
- scene: "결과 보기" ringed and tapped; the 3D viewer: 3 stacked storeys, then a 2-storey model with stairs, each with a slow reframe
- reads: ring + tap (17.75-18.5s); 05 lights (18.6s); 3 storeys (18.6-21.3s); 2 storeys (21.3-23.5s)

## Frame 6 — IFC received

- duration: 4.5s
- scene: the result page with the received state; ring on the confirmed download button, gold glints; hold; then the screen fades back to the version picker and the row rewinds to 01 (= frame 0)
- reads: 06 lights (23.6s); ring (24.35-27.15s); glints (24.8-25.9s); hold; loop seam: s4 fades to the picker, fill retracts, 06 → 02 dim, 01 lit (27.05-27.65s); hold to 28s
