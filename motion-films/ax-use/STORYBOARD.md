---
format: 1920x1080
duration: 28s
message: "AX 자율안전점검 in real use: the client assigns items on the admin portal, the shop owner checks them with a phone, AI scores each photo, the report comes out"
arc: wide (both devices) → admin assigns and sends → phone start → item → guided capture → AI check → re-shoot → 37/40 → 4/4 → 76 → report → wide (results on both)
audience: MAGNO clients, partners and investors reading the portfolio (bilingual text sits next to the film on the site)
mode: autonomous
fps: 30
look: night ground #071235 with radial glows, gold #FFC23D accents only on the acted-on element, Hahmlet 200 giant step numeral, Geist Mono indices and scores, real Korean UI captures inside an unbranded laptop (16:9 lid) and phone (9:18.5)
banned: captions or sentences, click ripples, bouncing UI, breathing/floating loops on landed elements, more than one ring+tap per real action, any unmasked name/phone/business number
---

<!-- Sources (read-only): V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/산출물/홍보발표_소재/261211_실기기E2E_캡처/
     Imported with scripts/import-photo.mjs into assets/ (EXIF stripped):
       admin  a-login (001), a-assign (003, background already blurred by the app), a-list (006: business no., names,
              phones, e-mail, address, sector blurred on every row; row 1 keeps the test shop name only), a-result (077-1)
       phone  009 010 011 012 014 015 017 018 019 025 027 028-1 063 069-1 069-2 → m-*.webp, all with the KakaoTalk
              in-app browser bar (title + production domain) trimmed off (--trim-top 196); 017/018/019/069-2 also lose
              the 87 px black band at the bottom (017/018 are re-aligned with margin-top so the card board does not jump)
       report m-report (074, first page of the 1st-round PDF; the representative's name is blurred)
     Not used (목록.md hide list): 002, 004–008, 073, 075, 076, 087, 088, 091–094, 103. 005 also shows the production
     back-end domain in a browser alert. -->

## Frame 1 — Two sides of one system (wide)

- status: animated
- src: compositions/scene-1.html
- duration: 0.6s
- poster: 26.8
- transition_in: cut
- scene: laptop (admin login) on the left, phone (start screen) on the right, giant gold "01" and a six-step column with icons at the left
- reads: both devices and "01" on screen from frame 0 (0-0.6s)
- sound: silence

## Frame 2 — Admin assigns items and sends the notice

- status: animated
- duration: 5.3s
- transition_in: camera push (power2.inOut) onto the laptop, the phone slides off right
- scene: login → item-assignment window (4 of 6 checked) → masked target list; the send toast appears
- reads: ring + tap on login (1.5-2.0s); assignment window fades in (2.05s); ring around the item list with glints on the four checked boxes (2.5-3.6s); tap Save (3.6-3.9s); masked list fades in (4.0s); tap Send (4.3-4.6s); toast uncovered (4.7s) and ringed (4.8-5.8s)
- sound: silence

## Frame 3 — Phone: start, mode, item board

- status: animated
- duration: 3.0s
- transition_in: camera pans right to the phone (1.1s), the laptop slides out left, the phone rises back in; step 02
- scene: start screen → "do it myself" sheet → card board 0/4; an item tracker (four line icons, scores pending) enters at the right
- reads: notice glint on the phone (6.8s); ring + tap Start (7.3-7.75s); sheet (7.85s); tap (8.2-8.5s); board + step 03 (8.6s); tracker (8.7-9.2s)
- sound: silence

## Frame 4 — Item and guided capture

- status: animated
- duration: 4.5s
- transition_in: in-phone swaps
- scene: ring + tap on the extinguisher card → "is it here?" sheet → shooting example → camera with the dashed guide outline; camera pushes in on the gauge, glints, a capture flash
- reads: card ring/tap (9.1-9.6s); sheet (9.7s); tap (10.2-10.5s); example + step 04 (10.6s); tap (11.1-11.4s); camera (11.5s); push-in (11.6-12.8s); glints on the gauge (12.1-12.9s); flash (12.9s)
- sound: silence

## Frame 5 — AI check and re-shoot

- status: animated
- duration: 4.9s
- transition_in: pull back to the phone framing; step 05
- scene: board with "AI checking" (a slow gold ring draws round the card) → card turns red "re-shoot" → re-shoot sheet with the reason → camera again → flash
- reads: AI ring (13.4-14.5s); red card (14.6s); ring + tap (14.8-15.3s); sheet (15.4s); ring round the reason (15.9-16.8s); tap (16.5-16.8s); camera (16.9s); glints + flash (17.3-17.8s)
- sound: silence

## Frame 6 — Scores

- status: animated
- duration: 6.3s
- transition_in: in-phone swaps; step 06
- scene: board 1/4 with 37/40 (ring + glints, tracker fills 37/40) → result 93/100 → board 4/4 (tracker fills 25/30, 33/40, 24/40) → overall 76/100 (tracker total counts up) → scroll → tap report
- reads: 37/40 ring (18.3-19.3s); tracker 37/40 (18.5s); result page (19.4-20.6s); board 4/4 (20.6s); tracker fills (20.9-21.5s); tap overall (21.6-21.9s); 76 (22.0s, count 22.1-23.3s); list (23.2s); tap report (23.9-24.2s)
- sound: silence

## Frame 7 — Report and results on both sides (wide)

- status: animated
- duration: 3.7s
- transition_in: report page swaps in (24.3s); the camera pulls back to the wide frame while the laptop slides back in showing the admin's photo result 37/40 SAFE
- scene: phone shows the PDF report page 1 (76, four items), laptop shows the photo window with 37/40 SAFE; ring on the admin score; hold
- reads: report (24.3s); tracker leaves (24.6s); pull back (24.8-26.2s); laptop in (25.0-26.2s); ring on 37/40 SAFE (26.4-26.9s); glints (26.6s); hold (26.9-28.0s)
- sound: silence
