---
nature: research
weight: flagship
chapter: research
order: 1
start: '2026.03'
end: '2026.11'
sort: 20260301
status: done
title:
  ko: '래스터 평면도 → 다층 BIM 변환 연구'
  en: 'Raster floor plans to multi-storey BIM'
line:
  ko: '이미지 평면도의 벽·창·문·계단실 인식, 두께 있는 벽 기하 복원, 계단실 기준 층간 연결로 이어지는 변환 파이프라인.'
  en: 'A pipeline that recognises walls, windows, doors and stairwells in plan images, rebuilds walls with thickness and links floors through stairwells.'
host:
  ko: 'AiAEL(경희대 인공지능 기반 건축공학 연구실)과 MAGNO 연구 협력'
  en: 'MAGNO research collaboration with AiAEL, Kyung Hee University'
role:
  ko: '분할 모델 학습·벡터화·층간 연결 설계'
  en: 'Segmentation training, vectorisation, floor linking'
team:
  ko: '3인 팀'
  en: 'Team of three'
facts:
  - value: '0.9175'
    label:
      ko: 'DH2 구조 채널 검증 IoU'
      en: 'DH2 structure-channel validation IoU'
    source: 'V/40_학습/대학/경희대학교/2026/학부연구생/2026_학부연구생_연구활동보고서_MAGNO_배동혁.pdf'
  - value: '0.8841 · 0.8968'
    label:
      ko: 'DH2 창 · 문 채널 검증 IoU'
      en: 'DH2 window · door validation IoU'
    source: 'V/40_학습/대학/경희대학교/2026/학부연구생/2026_학부연구생_연구활동보고서_MAGNO_배동혁.pdf'
  - value: '0.916–0.957'
    label:
      ko: '결트랙분해 입력 마스크 재현 IoU(4장)'
      en: 'Gyeol-Track mask reproduction IoU (4 plans)'
    source: 'V/40_학습/대학/경희대학교/2026/학부연구생/2026_학부연구생_연구활동보고서_MAGNO_배동혁.pdf'
  - value: '12 / 0'
    label:
      ko: '층간 연결: 반복 5층 시험 / 실제 2개 층'
      en: 'Floor links: repeated 5 floors / real 2-floor pair'
    source: 'V/40_학습/대학/경희대학교/2026/학부연구생/2026_학부연구생_연구활동보고서_MAGNO_배동혁.pdf'
photos:
  - src: '../../assets/photos/research/fig-pipeline-overview.webp'
    alt:
      ko: '평면도 이미지, 구조 마스크, 두께 있는 벽 조각을 나란히 놓고 아래에 창 호스팅·계단 연결·MasterJSON 단계를 적은 연구 흐름도'
      en: 'Research flow: the plan image, its structure mask and the wall ribbons side by side, with window hosting, stair linking and MasterJSON steps below'
    caption:
      ko: '평면도 이미지 → 인식 → 기하 → 층이 이어진 모델'
      en: 'Plan image → recognition → geometry → linked model'
    kind: diagram
  - src: '../../assets/photos/research/fig-gyeoltrack-decomposition.webp'
    alt:
      ko: '구조 마스크와, 방향별 띠와 연속 구간으로 나눈 결트랙 분해 결과를 남산 1층 평면 위에 겹친 그림'
      en: 'A structure mask and its Gyeol-Track decomposition into directional bands and continuous intervals, overlaid on the Namsan ground-floor plan'
    caption:
      ko: '결트랙분해법: 방향 띠 → 연속 구간 → 두께 있는 벽'
      en: 'Gyeol-Track decomposition: bands → intervals → walls with thickness'
    kind: diagram
  - src: '../../assets/photos/research/fig-3d-floors.webp'
    alt:
      ko: 'MasterJSON으로 만든 단층 3D 모델, 같은 평면을 다섯 번 쌓은 모델, 1층과 2층을 잇는 계단 런 확대'
      en: 'A single floor built from MasterJSON, the same plan stacked five times, and a close-up of the stair runs linking floors one and two'
    caption:
      ko: '단층 모델 · 반복 5층 · 층간 계단 3D 장면'
      en: 'Single floor · five repeated floors · inter-floor stair'
    kind: render
  - src: '../../assets/photos/research/dh2-training-dashboard.webp'
    alt:
      ko: 'DH2 모델의 53 epoch 학습 기록. 구조 0.918, 문 0.897, 창 0.884 검증 IoU와 학습·검증 손실 곡선'
      en: 'DH2 training record over 53 epochs: validation IoU 0.918 structure, 0.897 door, 0.884 window, with training and validation loss curves'
    caption:
      ko: 'DH2 학습 기록(검증 1,023장, 채널별 IoU)'
      en: 'DH2 training record (1,023 validation plans, IoU per channel)'
    kind: diagram
work: magno-research
source: 'V/40_학습/대학/경희대학교/2026/학부연구생/2026_학부연구생_연구활동보고서_MAGNO_배동혁.pdf'
needsConfirm:
  - '연구 협력 기관을 AiAEL로 적었습니다. 하계 활동 문서에는 연구실 이름이 "인공지능 기반 스마트 메가스트럭처 연구실"로 적혀 있습니다. AiAEL로 통일해도 될까요?'
  - 'GB1·CLEAR1은 팀원 모델이라 비교 기준으로만 이름을 남겼습니다.'
  - '"반복 5층 시험"은 같은 1층 도면을 다섯 번 쌓은 시험입니다. 이 설명을 상세 페이지에 더 적을까요?'
---
