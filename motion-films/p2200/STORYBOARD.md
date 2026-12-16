---
format: 1920x1080
duration: 22s
message: "2200 (owned by 비욘드콘택트, built and run by MAGNO): a book goes in, AI proposes search terms, a person confirms them, an agent searches Instagram, the top 10 + 10 reserve channels come back with post evidence"
arc: book in → AI terms → person confirms → agent departs → search → channel map (146) → done → results 10 + 10 → evidence
audience: MAGNO clients, partners and investors reading the portfolio (bilingual text sits next to the film on the site)
mode: autonomous
fps: 30
look: night ground, one unbranded laptop (16:10.4 lid) with a generic browser bar, real Korean UI captures, Hahmlet 200 gold step numeral, four-step column with line icons (same four steps as the app's own tabs), a gold channel counter
banned: captions or sentences, any readable Instagram account name or post link, click ripples, bouncing UI, breathing loops
---

<!-- Sources (read-only): V/50_프로젝트/2200/Project_2200/검증/시행/261201_02/캡처/ (E2E run on a fictional book, 「퇴근 후 한 시간」 by 한도윤(가상)).
     Imported with scripts/import-photo.mjs (EXIF stripped, 1440×1000 kept):
       005 → w-book, 006 → w-terms, 007 → w-depart, 008 → w-search, 015 → w-done (used as is)
       012 → w-map: the three agent-log lines, the ten account handles in the found-post list and every node label row in the
             channel map are blurred (each region stacked 3×). The composition also lays a dark patch with neutral skeleton
             lines over the blurred log lines.
       016 → w-results: the handle inside the AI summary and the rank-1 heading are blurred
       018 → w-evidence: the four reel/profile links, the reviewer heading handle, the rank-2 heading and the representative
             post caption (it names real authors) are blurred
     Header shows "···@···" (the app's own masked account). No account names remain readable (checked by eye at 1:1). -->

## Frame 1 — Book in

- status: animated
- src: compositions/scene-1.html
- duration: 4.4s
- poster: 13.3
- transition_in: cut
- scene: laptop shows "어떤 책을 알릴까요?" with title, author and intro filled; camera pushes in; a ring on the title field, glints over the intro text
- reads: laptop and "01" on screen (0-0.6s); push (0.6-1.9s); ring on the title field (1.7-3.0s); glints over the intro (2.6-3.4s)
- sound: silence

## Frame 2 — AI terms, a person confirms

- status: animated
- duration: 3.8s
- transition_in: fade to the search-term page (3.6s), camera eases back (3.6-4.8s); step 02
- scene: "검색어 6개" — glints on the two genre terms, a ring on the first term card, the page scrolls, ring + tap on "이 검색어로 확정"
- reads: glints (4.7-5.5s); term ring (5.3-6.4s); scroll (6.4-7.3s); confirm ring + tap (7.35-7.8s)
- sound: silence

## Frame 3 — Agent search

- status: animated
- duration: 5.4s
- transition_in: fade to the departure page (7.95s); step 03
- scene: departure page with the four agent steps ringed → "searching" radar → channel map (handles blurred) as the camera pushes into it; the counter counts 0 → 146 channels
- reads: list ring (8.4-9.7s); radar (9.9-11.0s); map (11.1s); push (11.2-12.6s); count 0→146 (11.4-13.0s); glints on nodes (12.4-13.2s)
- sound: silence

## Frame 4 — Done, 10 + 10, evidence

- status: animated
- duration: 8.4s
- transition_in: fade to the "탐색을 마쳤어요" page (13.6s); step 04 on the tap into results
- scene: done card → tap "결과 보기" → results header with "146개 중 추천 10곳 · 예비 10곳" ringed and "10 + 10" landing under the counter → the page scrolls to the rank-1 channel's evidence (근거 4개, 6-month numbers 21/24/24); ring on the evidence; pull back and hold
- reads: done ring (14.2-15.0s); tap (15.1-15.4s); results + step 04 (15.5s); line ring (16.0-17.2s); 10 + 10 (16.2s); scroll to evidence (17.4-18.0s); push (17.6-18.8s); evidence ring (18.9-20.2s); glints on 21 (19.3s); pull back (20.3-21.4s); hold (21.4-22.0s)
- sound: silence
