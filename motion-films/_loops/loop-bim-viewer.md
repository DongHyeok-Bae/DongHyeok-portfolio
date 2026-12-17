# loop-bim-viewer — cut notes

- Source: V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/6_데모·시연 영상/2026-09-28 MAGNO 시연 영상 (창의적종합설계 2차 발표, 압축본).mp4 (1728×1080, 60 fps)
- Cut: `node motion-films/_kit/cut-clip.mjs "<source>" loop-bim-viewer/rise60 --start 82.9 --duration 1.5 --fps 60 --crop 1728:972:0:24 --height 720`
  → motion-films/loop-bim-viewer/assets/rise60.mp4 (82.9–84.4 s; full-screen viewer, 경희대 공학관; no browser bar, account or taskbar in this span; bottom "부재 선택" bar cropped)
- Used span: 83.28–83.70 s (the camera rise), retimed by motion-films/_loops/retime-viewer.mjs into an eased boomerang (≈0.23× on average, neighbouring frames cross-blended) → assets/orbit.mp4, 4.4 s + 3 spare frames.
- Blur: none (no people, names or accounts in the crop). The mouse pointer that drags the camera is visible on the model; left as is.
