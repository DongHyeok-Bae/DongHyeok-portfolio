---
format: 1920x1080
duration: 26s
message: "How AX judges one inspection item: every item has its own capture guide; the kitchen-hood photo is checked by AI, scored 24/40 (risk) criterion by criterion, answered with an action guide and the related law, and the same judgement with its reasons reaches the client's admin portal and its risk map"
arc: five capture guides (poster) → the hood guide takes the centre → capture → submit → AI checking → 24/40 risk → 60/100 → criteria 0/10, 4/10 → action guide → law → admin result with reasons → risk map → five guides again
audience: MAGNO clients, partners, investors and programme reviewers (bilingual text sits next to the film on the site)
mode: autonomous
fps: 30
look: night ground #071235, radial glow at the centre, dreamsand dust that loops (custom periodic dust, so the seam is clean), unbranded phones (9:18.5) and laptop (16:9.32 lid), gold #FFC23D only on the acted-on element, ember #F2811D / amber #FFA62B for the two failed criteria, Hahmlet 200 for the big score, Geist Mono for indices and criterion scores, real Korean UI captures inside the devices
symmetry: every resting frame is mirror-balanced on x = 960 — five phones at 215 px side margins; one phone at the centre between two equal 400 × 556 cards (photo in / score out, 95 px gaps, 280 px side margins); the laptop centred; the step row centred under all of them. Exits and entrances move in mirrored pairs.
banned: captions or sentences, click ripples, bouncing UI, breathing/floating loops on landed elements, a second ring while one is still drawing, any unmasked name/phone/business number, the in-app browser bar with the production domain, development strings (model name, timing line, EH_* codes)
---

<!-- Sources (read-only): V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/산출물/홍보발표_소재/261211_실기기E2E_캡처/
     Imported with scripts/import-photo.mjs into assets/ (EXIF stripped, --max 1600 for phone screens, 2000 for admin):
       lineup   036 → g-gas, 015 → g-ext, 060 → g-hood, 047 → g-outlet1, 049 → g-outlet2 (camera guides of four items;
                the KakaoTalk in-app browser bar with title + production domain trimmed, --trim-top 196)
       phone    061 → m-shot (촬영 완료!), 062 → m-check (3/4, 사진 확인중…), 063 → m-board (4/4, 배기후드 24/40 위험),
                064-1 → m-res-score (60/100 위험, 24/40), 064-2 → m-res-criteria (0/10, 4/10, 10/10),
                064-4 → m-res-action (조치 가이드 2건 + 관련 법규 2건); bottom black band trimmed on 064-2/064-4 (--trim-bottom 87)
       card     061 cropped to the photo only (no "촬영 완료!", no buttons) → c-photo
       admin    085-1 → a-result (hood result window 24/40 HIGH; the Windows "데스크톱 2" toast is blurred; the list behind the
                window is already blurred by the app), 085-2 cropped to the score box + four criteria with their reasons
                (stops above "발견된 문제", which shows EH_* codes) → a-criteria, 086 → a-map (risk map, markers and region colours,
                no names)
     Not used: the 목록.md hide list (002, 004–008, 073–076, 087, 088, 091–094, 103), 085-3 (model name / timing line),
     the round-2 retake (098/099: a different round, and ax-use already shows a retake), 026 (the shooter's feet). -->

## Frame 1 — Five guides (poster)

- status: animated
- src: compositions/scene-1.html
- duration: 3.4s
- poster: 0
- transition_in: cut (loop seam)
- scene: five phones in a row, each on a different item's camera guide (gas valve, extinguisher, kitchen hood in the centre, outlet 1, outlet 2)
- reads: five guides on screen from frame 0; glints on the outer pair (0.35s), the inner pair (0.7s), the centre (1.05s); gold ring round the hood's cyan filter zone (1.25–2.4s); side phones leave outward in mirrored pairs (2.2–2.9s); the hood phone grows to the centre (2.35–3.55s) and hands over to the 370 px stage phone (3.55–3.75s, invisible swap); two cards open outward from behind it (3.0–4.0s); the step row appears (3.2s)
- sound: silence
- assets: g-gas, g-ext, g-hood, g-outlet1, g-outlet2

## Frame 2 — Capture and AI check

- status: animated
- duration: 4.8s
- transition_in: continuous (same stage)
- scene: phone on the hood guide; the left card shows an empty viewfinder with the guide outline, the right card four empty criterion rows
- reads: step 01 (3.5s); glints on the guide (3.7s); capture flash (4.45s); 촬영 완료! screen and the photo lands in the left card (4.55–4.95s); ring + tap 제출하기 (5.1–5.6s); board with 사진 확인중… and step 02 (5.6s); a slow gold ring draws round the hood card while a gold scan line passes over the photo and the criterion bars shimmer (5.8–7.1s)
- sound: silence
- assets: g-hood (as the phone's first screen), m-shot, m-check, c-photo

## Frame 3 — The judgement, criterion by criterion

- status: animated
- duration: 8.5s
- transition_in: in-phone swap
- scene: board 4/4 with 배기후드 24/40 위험 → result 60/100 위험 → criteria list → action guide and related law
- reads: board + step 03 (7.2s); ring on the hood card, the right card counts 24/40 and its four bars fill 0, 4, 10, 10 (7.3–8.6s); tap → result page (8.75s); ring on 60/100 위험 (9.5–10.8s); scroll to the criteria (10.8s); ring on 그리스필터 설치 0/10 with the matching right-card row and a ring on the intake panel in the photo (11.5–12.6s); ring on 배기구 기름때 누적 4/10, its row, glints on the panel (12.6–13.7s); step 04, scroll to 조치 가이드 + 관련 법규 and a gentle push-in (13.7–14.8s); ring on the two action guides (14.4–15.6s); ring on the two laws (15.7–16.8s)
- sound: silence
- assets: m-board, m-res-score, m-res-criteria, m-res-action

## Frame 4 — The admin side

- status: animated
- duration: 6.7s
- transition_in: pull back; the cards leave outward, the phone sinks, the laptop rises in the centre
- scene: admin portal, the hood result window (photo, 24/40 HIGH) → the window scrolls to the four criteria with the AI's reasons → the risk map
- reads: laptop lands + step 05 (17.2–18.4s); ring on 24/40 HIGH (18.3–19.5s); the window scrolls (19.4–20.6s); ring on 그리스필터 설치 0/10 HIGH and its reason (20.6–21.85s); risk map (21.8s); ring on the legend and glints on the red markers (22.2–23.6s)
- sound: silence
- assets: a-result, a-criteria, a-map

## Frame 5 — Back to the five guides

- status: animated
- duration: 2.4s
- transition_in: the step row and the laptop leave; the five phones rise back in a mirrored stagger (centre, inner pair, outer pair)
- scene: the poster frame
- reads: phones land by 25.3s and hold still to 26.0s (same state as frame 0)
- sound: silence
