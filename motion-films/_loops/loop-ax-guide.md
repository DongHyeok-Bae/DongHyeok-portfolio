# loop-ax-guide — cut notes

- Source: V/50_프로젝트/AX 자율안전점검/AX자율안전점검_숏폼영상제작/자료/E2E테스트_화면녹화/소화기 점검항목만 녹화영상.mp4 (1080×2340 HEVC, 30 fps, 2026-08 E2E test)
- Cut: `node motion-films/_kit/cut-clip.mjs "<source>" loop-ax-guide/shoot --start 73.6 --duration 7.3 --crop 1080:1948:0:292`
  → motion-films/loop-ax-guide/assets/shoot.mp4 (598×1080). Crop removes the phone status bar (clock, notification and recording icons), the KakaoTalk in-app browser bar (address axsafe.kr) and the bottom navigation bar.
- In / out: 73.6 s (white guide aligned) → 80.8 s (촬영 완료 with 다시 찍기 / 제출하기); the loop uses 0–7.2 s and fades the clip's first frame (assets/start.webp) back in over the last 0.35 s.
- Blur: none needed (an extinguisher on a floor against a wall; no people, names or accounts).
