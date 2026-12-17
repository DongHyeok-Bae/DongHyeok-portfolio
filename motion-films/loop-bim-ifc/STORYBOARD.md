---
format: 1280x720
duration: 7s
fps: 30
kind: loop (silent, seamless, frame 0 = poster)
message: "The IFC4 file leaves magno.kr and opens in other BIM tools"
mode: autonomous
---

## Beats

- 0.0 s (poster): left, the magno.kr result card "IFC4로 이어가기" (IFC4 생성 · IFC4 받기 · IFC 누락·검증 보고서, Revit steps); right, the same building open in an online IFC viewer.
- 0.35 ring on IFC4 받기, 0.85 tap → the browser's download chip (model.ifc, 2.8MB · 완료) travels to the right plate → the plate's rim glows, the file-name bar (…_eb652dab_verA.ifc) is ringed, glints.
- 4.4–4.95 cross-fade to the Revit 3D wireframe of the same building → 6.3–6.85 back to the online viewer (= frame 0).

## Assets

- card.webp, chip.webp: frame at 112.0 s of V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/6_데모·시연 영상/2026-09-28 MAGNO 시연 영상 (창의적종합설계 2차 발표, 압축본).mp4 (extracted to scratch, then scripts/import-photo.mjs --crop 1018,540,670,484 and --crop 1228,176,120,58). Only the card and the two text lines of the download bubble are used: no address bar, account e-mail, sidebar of other buildings, taskbar or incognito icon.
- ifc-web.webp: V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/3_3D 뷰어·BIM 결과/2026-10-28 경희대 공학관 IFC 웹뷰어 화면 (verA IFC, 성균관대 컨소시엄 PPT 11쪽).png, --crop 940,440,4859,2750 (the slide's IFC logo and the viewer's left tool bar and footer cut). In the scene, the viewer's sign-up prompt (top right) and help buttons (bottom right) are covered with its own white.
- revit.webp: V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/3_3D 뷰어·BIM 결과/2026-10 경희대 공학관 Revit 3D 와이어프레임 (성균관대 컨소시엄 판넬).png, whole image.

## Build

- Scene: compositions/loop.html (one paused timeline, registered as "loop"); index.html written by motion-films/_loops/make-index.mjs.
- Render: `node motion-films/_loops/render-loop.mjs <id>` (hf snapshot, every frame) → `node motion-films/_loops/encode-loop.mjs <id> --frames … --fps 30 --write-json`.
- Byproducts: E:/SpareBrain/working/AI 작업 부산물/portfolio-films/<id>/.
