---
title:
  ko: '2Dto3D'
  en: '2Dto3D'
order: 5
nature: product
status: done
start: '2025.10'
end: '2025.12'
role:
  ko: '팀장'
  en: 'Team lead'
team:
  ko: '4인 팀'
  en: 'Team of four'
oneLiner:
  ko: '평면도 이미지를 6단계 AI 분석을 거쳐 웹 3D 모델로 보여 주는 서비스. MAGNO BIM의 앞 단계.'
  en: 'Runs a floor-plan image through six AI steps into Master JSON and a web 3D model; the step before MAGNO BIM.'
problem:
  ko: '평면도를 3D 모델로 옮기려면 CAD·BIM 도구로 다시 그려야 하는 작업.'
  en: 'Turning a floor plan into a 3D model meant redrawing it in CAD or BIM tools.'
approach:
  ko: 'Gemini가 도면을 정규화·구조·개구부·공간·치수·Master JSON 6단계로 분석하고, Three.js가 그 데이터로 3D를 그리는 구조.'
  en: 'Gemini analyses the plan in six steps (normalise, structure, openings, spaces, dimensions, Master JSON); Three.js draws 3D from that data.'
result:
  ko: '2dto3d-khu.kr 배포. 9가지 형식 내보내기, 같은 Master JSON으로 Revit 모델 자동 생성 시연.'
  en: 'Deployed at 2dto3d-khu.kr: nine export formats, and a demo that builds a Revit model from the same Master JSON.'
facts:
  - value: '6'
    label:
      ko: 'AI 분석 단계'
      en: 'AI analysis steps'
    source: 'V/50_프로젝트/2Dto3D/2dto3d/2Dto3D_PM/2Dto3D Project Overview.md §2·§4.2'
  - value: '9'
    label:
      ko: '내보내기 형식'
      en: 'Export formats'
    source: 'V/40_학습/대학/경희대학교/2025/2학기/건축공학시스템설계/내_산출물/2Dto3D BIM 자동 변환 (팀)/3차 최종 발표/3차 최종 발표 기록.md (덱 p.24 내보내기 창 9개)'
versions:
  - name: '방향 전환'
    date: '2025.11'
    note:
      ko: 'DXF·SVG 변환 실패 뒤 이미지 기반 LLM 분석으로 전환'
      en: 'After DXF and SVG attempts failed, moved to image-based LLM analysis'
  - name: '첫 3D 뷰어'
    date: '2025.11.19'
    note:
      ko: '정적 Three.js BIM 뷰어'
      en: 'Static Three.js BIM viewer'
  - name: 'ver0'
    date: '2025.11.22'
    note:
      ko: 'Next.js 웹 서비스, Gemini 6단계 분석'
      en: 'Next.js web service with six-step Gemini analysis'
  - name: 'Revit 연동'
    date: '2025.12.17'
    note:
      ko: 'Master JSON으로 Revit 모델 자동 생성 시연'
      en: 'Revit model built from Master JSON (demo)'
  - name: '독립 뷰어'
    date: '2026.01.17'
    note:
      ko: 'Master JSON만 넣으면 3D로 보는 뷰어'
      en: 'Standalone viewer: drop in Master JSON, see 3D'
  - name: '분할 모델 시험'
    date: '2026.01'
    note:
      ko: 'DeepLabV3+ 분할 모델로 좌표 보정 시험, MAGNO로 이어짐'
      en: 'DeepLabV3+ masks tried for coordinates; continued in MAGNO'
stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Zustand', 'Three.js', 'React Three Fiber', 'Gemini API', 'Vercel', 'Python', 'OpenCV', 'pyRevit']
tools: ['Revit', 'Dynamo', 'Figma', 'Claude Code']
links:
  - label:
      ko: '2dto3d-khu.kr'
      en: '2dto3d-khu.kr'
    href: 'https://2dto3d-khu.kr'
cover: ../../assets/photos/2dto3d/viewer-door-info.webp
coverAlt:
  ko: '평면도에서 만든 3D 모델의 벽과 문이 웹 뷰어에 표시되고, 문을 눌러 크기 정보를 띄운 화면'
  en: 'Web viewer showing walls and doors built from a floor plan, with a door selected and its size shown'
gallery:
  - src: ../../assets/photos/2dto3d/emblem-plan-to-cube.webp
    alt:
      ko: '평면도가 남색·진홍 리본으로 풀려 입체 상자가 되는 2Dto3D 엠블럼'
      en: '2Dto3D emblem: a floor plan unravels in navy and crimson ribbons into a 3D box'
    caption:
      ko: '2Dto3D 엠블럼'
      en: '2Dto3D emblem'
    kind: render
    credit:
      ko: '4인 팀 작업'
      en: 'Team of four'
  - src: ../../assets/photos/2dto3d/demo-plan-input.webp
    alt:
      ko: '25.7평형 단독주택 평면도. 검은 바탕에 벽·문·창과 치수선'
      en: 'Floor plan of a 25.7-pyeong detached house: walls, doors, windows and dimension lines on black'
    caption:
      ko: '입력 평면도(공개 무료 도면)'
      en: 'Input plan (a free public drawing)'
    kind: document
  - src: ../../assets/photos/2dto3d/demo-wall-centerline.webp
    alt:
      ko: '같은 평면도 위에 벽 중심선을 노란 선으로 겹쳐 그린 분석 결과'
      en: 'The same plan with wall centre lines overlaid in yellow'
    caption:
      ko: '벽 중심선 추출 결과'
      en: 'Wall centre lines extracted'
    kind: diagram
  - src: ../../assets/photos/2dto3d/demo-walls-3d.webp
    alt:
      ko: '같은 평면도의 벽을 회색 입체로 세운 3D 결과'
      en: 'Walls of the same plan raised as grey 3D solids'
    caption:
      ko: '같은 도면의 벽을 3D로 세운 결과'
      en: 'Walls of the same plan in 3D'
    kind: render
  - src: ../../assets/photos/2dto3d/phase4-spaces.webp
    alt:
      ko: '원본 평면도 옆에서 공간 분석 4단계가 진행되는 화면'
      en: 'Phase 4, space analysis, running beside the source plan'
    caption:
      ko: '4단계에서 방과 공간 구분'
      en: 'Phase 4 separates rooms and spaces'
    kind: screen
    device: browser
    credit:
      ko: '4인 팀 작업'
      en: 'Team of four'
  - src: ../../assets/photos/2dto3d/pipeline-six-phases.webp
    alt:
      ko: '정규화부터 Master JSON까지 6단계 카드가 모두 완료된 화면'
      en: 'All six phase cards, from normalisation to Master JSON, marked complete'
    caption:
      ko: '6단계가 끝나면 Master JSON 생성'
      en: 'Six phases end in Master JSON'
    kind: screen
    device: browser
    credit:
      ko: '4인 팀 작업'
      en: 'Team of four'
  - src: ../../assets/photos/2dto3d/viewer-wireframe.webp
    alt:
      ko: '3D 모델을 와이어프레임으로 본 화면'
      en: 'The 3D model shown as a wireframe'
    caption:
      ko: '와이어프레임 보기'
      en: 'Wireframe view'
    kind: screen
    device: browser
    credit:
      ko: '4인 팀 작업'
      en: 'Team of four'
  - src: ../../assets/photos/2dto3d/export-nine-formats.webp
    alt:
      ko: 'JSON, CSV, IFC-like, glTF, GLB, OBJ, STL, Project, Image 내보내기 창'
      en: 'Export dialog: JSON, CSV, IFC-like, glTF, GLB, OBJ, STL, Project, Image'
    caption:
      ko: '9가지 형식 내보내기'
      en: 'Nine export formats'
    kind: screen
    device: browser
    credit:
      ko: '4인 팀 작업'
      en: 'Team of four'
  - src: ../../assets/photos/2dto3d/revit-autobuild-3d.webp
    alt:
      ko: 'Revit에 자동으로 만들어진 벽과 문, 창의 3D 뷰'
      en: 'Walls, doors and windows generated automatically in a Revit 3D view'
    caption:
      ko: '같은 JSON으로 Revit 모델 자동 생성'
      en: 'Revit model generated from the same JSON'
    kind: screen
    device: laptop
    credit:
      ko: '4인 팀 작업'
      en: 'Team of four'
  - src: ../../assets/photos/2dto3d/viewer-engine-masterjson.webp
    alt:
      ko: '독립 3D 뷰어에 Master JSON을 불러와 원본 평면도와 나란히 놓은 화면'
      en: 'Standalone 3D viewer with Master JSON loaded, beside the source plan'
    caption:
      ko: '독립 뷰어에서 원본 평면도와 비교'
      en: 'Standalone viewer next to the source plan'
    kind: compare
    device: browser
    credit:
      ko: '4인 팀 작업'
      en: 'Team of four'
  - src: ../../assets/photos/2dto3d/early-viewer-2nd.webp
    alt:
      ko: '처음 만든 정적 Three.js BIM 뷰어 화면'
      en: 'The first static Three.js BIM viewer'
    caption:
      ko: '첫 3D 뷰어(2025.11)'
      en: 'First 3D viewer (Nov 2025)'
    kind: screen
    device: browser
    credit:
      ko: '4인 팀 작업'
      en: 'Team of four'
  - src: ../../assets/photos/2dto3d/deck-revit-linkage.webp
    alt:
      ko: 'master.json과 run.bat으로 Revit 모델을 만드는 연동 구조도'
      en: 'Diagram of building a Revit model from master.json and run.bat'
    caption:
      ko: 'Revit 연동 구조'
      en: 'How the Revit link works'
    kind: diagram
    credit:
      ko: '4인 팀 작업'
      en: 'Team of four'
clips:
  - src: /clips/2dto3d/pipeline-to-3d.mp4
    poster: ../../assets/photos/2dto3d/pipeline-to-3d-poster.webp
    label:
      ko: '도면 분석에서 3D 뷰어까지'
      en: 'From plan analysis to 3D'
    alt:
      ko: '원본 평면도 옆에서 AI 분석 단계 카드가 차례로 끝난 뒤, 3D 뷰어에 평면도의 벽이 입체로 세워지는 화면 녹화'
      en: 'Analysis phase cards finish one by one beside the plan, then the walls rise in the 3D viewer'
    seconds: 10
source: 'V/50_프로젝트/2Dto3D/2Dto3D 프로젝트 개요.md; V/50_프로젝트/2Dto3D/2dto3d/2Dto3D_PM/2Dto3D Project Overview.md; V/50_프로젝트/2Dto3D/2dto3d/2dto3d_viewer_engine/README.md (2026-01-17); 사진 V/50_프로젝트/2Dto3D/2dto3d/로고사진/1.jpg, 2dto3d_ver0/public/demo/, 예시 도면/블로거 무료나눔/변환/'
needsConfirm:
  - '랜딩 화면(PC·모바일)은 경희대 교표가 들어간 크로스오버 로고가 보여 갤러리에서 뺐습니다. 써도 되면 다시 넣겠습니다.'
  - '본인이 직접 구현한 범위는 자료로 확인되지 않아 역할은 「팀장」만 적었습니다. Revit 연동은 다른 팀원 PC 경로가 보여 「4인 팀 작업」으로 표기했습니다.'
  - '분할 모델 시험(2026.01)의 DeepLabV3+ 모델은 받은 학습 모델이라 「학습」이라고 쓰지 않았습니다.'
---
