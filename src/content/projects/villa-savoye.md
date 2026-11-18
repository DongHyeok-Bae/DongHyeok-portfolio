---
title: 빌라 사보아 BIM
titleEn: Villa Savoye BIM
order: 1
tier: architecture
categories: [architecture]
status: done
period: "2024.09 – 2024.12"
year: 2024
role: 개인
oneLiner: 르 코르뷔지에의 빌라 사보아를 Revit으로 짓고 Navisworks로 검토했다
problem: 치수 정보가 없는 CAD 도면만으로 건물 전체를 BIM 모델과 수량표로 옮겨야 했다.
approach: CAD를 밑그림으로 층마다 벽·계단·경사로를 세우고, Navisworks로 걸어 보며 간섭을 찾았다.
result: 일람표·재료 산출 시트, 층별 간섭 보고서 2건, 4D 공정 영상을 만들었다.
facts:
  - value: 66건
    label: 1층–2층 간섭 검출
    source: 'V/40_학습/대학/경희대학교/2024/2학기/건축BIM/내_산출물/Villa Savoye 기말 프로젝트/Villa Savoye 기말 프로젝트 기록.md'
  - value: 101건
    label: 2층–3층 간섭 검출
    source: 'V/40_학습/대학/경희대학교/2024/2학기/건축BIM/내_산출물/Villa Savoye 기말 프로젝트/Villa Savoye 기말 프로젝트 기록.md'
stack: []
tools: [Revit, Navisworks, AutoCAD]
cover: '../../assets/photos/villa-savoye/revit-exterior-axon.webp'
coverAlt: 필로티 위에 떠 있는 빌라 사보아 Revit 모델을 위에서 내려다본 모습
gallery:
  - src: '../../assets/photos/villa-savoye/revit-roof-garden-axon.webp'
    alt: 곡면 벽으로 둘러싼 옥상 정원과 2층 테라스가 보이는 Revit 모델
    caption: 옥상 정원의 곡면 벽과 2층 테라스
    kind: render
  - src: '../../assets/photos/villa-savoye/revit-shaded-render.webp'
    alt: 그림자를 넣어 렌더링한 빌라 사보아 외관
    caption: 그림자를 넣은 외관 렌더링
    kind: render
  - src: '../../assets/photos/villa-savoye/revit-ground-level-cutaway.webp'
    alt: 1층 벽체와 곡면 유리벽, 나선 계단, 필로티 기둥을 보여 주는 3D 뷰
    caption: '1층: 곡면 유리벽과 나선 계단, 필로티 기둥'
    kind: render
  - src: '../../assets/photos/villa-savoye/revit-first-floor-ramp.webp'
    alt: 2층을 위에서 본 3D 뷰, 가운데 경사로가 노란색으로 보인다
    caption: 2층을 위에서 본 모습, 가운데 노란 경사로
    kind: render
  - src: '../../assets/photos/villa-savoye/revit-first-floor-axon.webp'
    alt: 지붕을 걷어 낸 2층 실 배치와 나선 계단을 비스듬히 본 3D 뷰
    caption: 지붕을 걷어 낸 2층 실 배치
    kind: render
  - src: '../../assets/photos/villa-savoye/revit-south-elevation.webp'
    alt: 필로티 기둥과 띠창이 보이는 남측 입면
    caption: '남측 입면: 띠창과 필로티'
    kind: diagram
  - src: '../../assets/photos/villa-savoye/revit-west-elevation.webp'
    alt: 오른쪽 아래에 나선 계단이 보이는 서측 입면
    caption: 서측 입면
    kind: diagram
  - src: '../../assets/photos/villa-savoye/revit-cad-trace-ground.webp'
    alt: Revit에서 CAD 평면을 깔고 1층 벽을 따라 그리는 작업 화면
    caption: CAD 평면을 깔고 1층 벽을 따라 그리는 중
    kind: screen
  - src: '../../assets/photos/villa-savoye/revit-schedule-sheet.webp'
    alt: 창·벽·문·기둥·멀리언·난간·계단·경사로 일람표가 나란히 놓인 Revit 시트
    caption: 일람표 시트(A101), 창·벽·문·기둥·난간까지
    kind: document
  - src: '../../assets/photos/villa-savoye/navis-third-person-walk.webp'
    alt: Navisworks에서 3인칭 아바타로 1층 내부를 걷는 화면
    caption: 3인칭 관측자로 1층 안을 걸으며 검토
    kind: screen
  - src: '../../assets/photos/villa-savoye/navis-section-plane.webp'
    alt: 단면 처리 도구로 2층을 잘라 벽과 기둥 배치를 확인하는 화면
    caption: 단면 처리로 2층 기둥 배치 확인
    kind: screen
  - src: '../../assets/photos/villa-savoye/navis-clash-results.webp'
    alt: Clash Detective 간섭 목록과 겹친 기둥을 빨강·초록으로 표시한 3D 뷰
    caption: Clash Detective 간섭 목록과 겹친 부재
    kind: screen
  - src: '../../assets/photos/villa-savoye/navis-clash-ramp-pavement.webp'
    alt: 1층 바닥판(빨강)과 경사로(초록)가 겹친 간섭 장면
    caption: 1층 바닥판과 경사로가 겹친 간섭
    kind: screen
clips:
  - src: /clips/villa-savoye/timeliner-4d.mp4
    poster: '../../assets/photos/villa-savoye/timeliner-4d-poster.webp'
    label: TimeLiner 4D 공정 시뮬레이션
    alt: Navisworks TimeLiner에서 공정 날짜가 넘어가며 빌라 사보아 모델이 아래층부터 차례로 세워지고, 짓는 중인 부재가 초록으로 빛나는 영상
    seconds: 10
needsConfirm:
  - 기간을 학기 전체(2024.09 – 2024.12)로 적었습니다. 기말 프로젝트 기간(2024.11 – 2024.12)으로 좁힐까요?
  - 일람표 사진에 창·기둥 유형 이름 ‘그나마 비슷한 창문/기둥’이 보입니다. 그대로 실어도 될까요?
  - 4D 공정 영상은 수업에서 배포한 일정 파일을 데이터로 썼다고 기록되어 있습니다. 캡션에 밝힐까요?
---
