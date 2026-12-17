---
format: 1280x720
duration: 7s
fps: 30
kind: loop (silent, seamless, frame 0 = poster)
message: "The client sees risk by region and the inspected shops on one map"
mode: autonomous
---

## Beats

- 0.0 s (poster): the admin risk map, regions coloured by risk rate, pins for shops, legend 지역별 위험률 and the 마커 56건 · 지역 111개 line.
- 0.7 the map dims except a soft light on 전북 (red); legend row 75% 이상 — 위험 집중 ringed → the light glides to the capital-area cluster of pins (glints) → to 강원 (green); legend row 0% — 양호 ringed → 6.0–6.6 the dimming lifts (= frame 0). The legend stays lit (its own pixels drawn above the dimming).

## Assets

- map.webp: V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/산출물/홍보발표_소재/261211_실기기E2E_캡처/086 (PC관리자 1차결과 리스크맵), --crop 460,173,2044,1150 (map only: the portal's sidebar, tabs, 관리자 name and logout cut).

## Hidden / not used

- 086 is not on the 목록.md hide list; no shop names are shown on the map. No other admin list screens are used.

## Build

- Scene: compositions/loop.html (one paused timeline, registered as "loop"); index.html written by motion-films/_loops/make-index.mjs.
- Render: `node motion-films/_loops/render-loop.mjs <id>` (hf snapshot, every frame) → `node motion-films/_loops/encode-loop.mjs <id> --frames … --fps 30 --write-json`.
- Byproducts: E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/.
