---
title: 2Dto3D
titleEn: 2D to 3D BIM Autoconverter
order: 4
tier: featured
categories: [ai-vision, live-service]
status: done
period: "2025.10 – 2025.12"
year: 2025
role: 팀장
team: 4인 팀 (경희대 건축공학시스템설계)
oneLiner: 평면도 이미지 한 장을 AI가 읽어 3D BIM 모델로 바꾸는 웹 서비스
problem: 평면도를 3D 모델로 옮기려면 며칠이 걸리고, CAD·BIM을 잘 다뤄야 한다.
approach: Gemini가 도면을 6단계로 읽어 Master JSON을 만들고, Three.js가 그 데이터로 3D를 그린다.
result: 이미지 한 장으로 3D 모델을 보고 9가지 형식으로 내보내며, Revit 자동 생성까지 시연했다.
facts:
  - value: 6단계
    label: AI 분석 파이프라인
    source: 'V/40_학습/대학/경희대학교/2025/2학기/건축공학시스템설계/내_산출물/2Dto3D BIM 자동 변환 (팀)/3차 최종 발표/3차 최종 발표 기록.md'
  - value: 9가지
    label: 내보내기 형식
    source: 'V/40_학습/대학/경희대학교/2025/2학기/건축공학시스템설계/내_산출물/2Dto3D BIM 자동 변환 (팀)/3차 최종 발표/3차 최종 발표 기록.md'
  - value: '42'
    label: 커밋
    source: 'V/50_프로젝트/2Dto3D/2Dto3D 프로젝트 개요.md'
  - value: 3번
    label: 발표 (아이디어 → BIM 적용 → 최종)
    source: 'V/50_프로젝트/2Dto3D/2Dto3D 프로젝트 개요.md'
versions:
  - name: 1차 발표
    date: "2025.10.15"
    note: 도면 분석 아이디어와 Python 시연
  - name: 2차 발표
    date: "2025.11.19"
    note: 정적 Three.js BIM 뷰어
  - name: ver0
    date: "2025.11.22"
    note: Next.js 웹 서비스, Gemini 6단계 파이프라인
  - name: 최종 발표
    date: "2025.12.17"
    note: Master JSON으로 Revit 모델 자동 생성
  - name: 독립 3D 뷰어
    date: "2026.01.17"
    note: Master JSON만 넣으면 3D로 보는 뷰어
  - name: 분할 모델 실험
    date: "2026.01 – 03"
    note: 받은 DeepLabV3+ 모델로 좌표 보정 시도, MAGNO로 이어짐
stack: [Next.js, React, TypeScript, Tailwind CSS, Zustand, Three.js, React Three Fiber, Gemini API, Vercel, pyRevit]
tools: [Revit, Dynamo, Figma, Notion, GitHub]
links:
  - label: 2dto3d-khu.kr
    href: https://2dto3d-khu.kr
  - label: GitHub
    href: https://github.com/DongHyeok-Bae/2Dto3D
cover: ../../assets/photos/2dto3d/viewer-door-info.webp
coverAlt: 평면도에서 만든 3D 모델의 벽과 문이 웹 뷰어에 표시된 화면
gallery:
  - src: ../../assets/photos/2dto3d/landing-pc.webp
    alt: 2Dto3D 첫 화면, 로고와 시작 버튼 옆에 회전하는 3D 모델 미리보기
    caption: 서비스 첫 화면
    kind: screen
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/landing-mobile.webp
    alt: 휴대폰에서 연 2Dto3D 첫 화면
    caption: 휴대폰에서도 같은 주소로 쓴다
    kind: screen
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/phase4-spaces.webp
    alt: 원본 평면도 옆에서 공간 분석 4단계가 진행되는 화면
    caption: 4단계에서 방과 공간을 나눈다
    kind: screen
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/pipeline-six-phases.webp
    alt: 정규화부터 Master JSON까지 6단계 카드가 모두 완료된 화면
    caption: 6단계가 끝나면 Master JSON이 나온다
    kind: screen
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/viewer-door-info.webp
    alt: 3D 뷰어에서 문을 눌러 크기 정보를 띄운 화면
    caption: 객체를 누르면 ID와 크기가 보인다
    kind: screen
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/viewer-wireframe.webp
    alt: 3D 모델을 와이어프레임으로 본 화면
    caption: 와이어프레임 보기
    kind: screen
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/export-nine-formats.webp
    alt: JSON, CSV, IFC-like, glTF, GLB, OBJ, STL, Project, Image 내보내기 창
    caption: 9가지 형식으로 내보낸다
    kind: screen
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/revit-autobuild-3d.webp
    alt: Revit 2026에 자동으로 만들어진 벽과 문, 창의 3D 뷰
    caption: 같은 JSON으로 Revit 모델을 자동 생성
    kind: screen
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/viewer-engine-masterjson.webp
    alt: 독립 3D 뷰어에 Master JSON을 불러와 원본 평면도와 나란히 놓은 화면
    caption: 독립 뷰어, 원본 평면도와 비교
    kind: compare
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/early-viewer-2nd.webp
    alt: 2차 발표 때 만든 정적 Three.js BIM 뷰어 화면
    caption: 2차 발표 때의 첫 3D 뷰어
    kind: screen
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/deck-how-to-use.webp
    alt: 업로드, 분석, 시각화, 내보내기 4단계를 설명한 발표 장표
    caption: 쓰는 법은 네 단계
    kind: diagram
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/deck-revit-linkage.webp
    alt: master.json과 run.bat으로 Revit 모델을 만드는 구조도
    caption: Revit 연동 구조
    kind: diagram
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/deck-timeline.webp
    alt: dwg에서 dxf, svg, png, rvt 추출을 시도한 과정을 정리한 장표
    caption: dxf·svg·png를 거쳐 웹 뷰어까지
    kind: diagram
    credit: 4인 팀 작업
  - src: ../../assets/photos/2dto3d/logo.webp
    alt: 2D 평면이 3D 상자로 바뀌는 2Dto3D 로고
    caption: 서비스 로고
    kind: render
    credit: 4인 팀 작업
clips:
  - src: /clips/2dto3d/pipeline-to-3d.mp4
    poster: ../../assets/photos/2dto3d/pipeline-to-3d-poster.webp
    label: 도면 분석에서 3D 뷰어까지
    alt: 원본 평면도 옆에서 AI 분석 단계 카드가 차례로 끝난 뒤, 3D 뷰어에 평면도의 벽이 입체로 세워지는 화면 녹화
    seconds: 10
needsConfirm:
  - 홈 카드에서 MAGNO 작업들과의 순서(order)를 지휘 세션에서 맞춰 주세요. 지금은 4입니다(2200이 3).
---
