---
nature: research
weight: minor
chapter: research
order: 4
start: '2025.12'
end: '2026.06'
sort: 20251201
status: done
title:
  ko: '피난 시뮬레이션용 2D 도면 → 3D 변환 연구'
  en: '2D drawings to 3D for evacuation simulation'
line:
  ko: '이미지 도면을 7단계로 벽 중심 3D 모델로 변환, Revit 애드인·IFC를 거쳐 Pathfinder 피난 계산까지 연결.'
  en: 'Turned plan images into wall-centred 3D models in seven steps, then through a Revit add-in and IFC into a Pathfinder evacuation run.'
host:
  ko: 'AiAEL(경희대 인공지능 기반 건축공학 연구실)과 MAGNO 연구 협력'
  en: 'MAGNO research collaboration with AiAEL, Kyung Hee University'
role:
  ko: '변환 파이프라인·Revit 연동'
  en: 'Conversion pipeline and Revit link'
facts:
  - value: '192'
    label:
      ko: 'Revit 애드인으로 만든 남산 1층 벽 수'
      en: 'Walls a Revit add-in built for Namsan 1F'
    source: 'V/40_학습/대학/경희대학교/2026/학부연구생/연구연수활동/배동혁_연구연수활동_결과보고서.md'
  - value: '2 · 50'
    label:
      ko: 'Pathfinder 계산: 층 · 재실자'
      en: 'Pathfinder run: floors · occupants'
    source: 'V/40_학습/대학/경희대학교/2026/학부연구생/연구연수활동/배동혁_연구연수활동_결과보고서.md'
photos:
  - src: '../../assets/photos/research/pipeline-7steps-khueng.webp'
    alt:
      ko: '경희대 공학관 평면도가 벽 분할, 마스크 정제, 중심선 알고리즘, 계단실 분할, 축척 추론을 거쳐 3D 모델이 되는 흐름'
      en: 'The Kyung Hee engineering building plan going through wall segmentation, mask refinement, centreline extraction, stairwell segmentation and scale inference into a 3D model'
    caption:
      ko: '7단계 변환 흐름(경희대 공학관)'
      en: 'Seven-step conversion (Kyung Hee engineering building)'
    kind: diagram
  - src: '../../assets/photos/research/namsan-2floors-stair.webp'
    alt:
      ko: '남산 건물 두 개 층을 띄워 놓고 주황색 계단으로 위아래 층을 이은 3D 뷰'
      en: 'Two floors of the Namsan building with an orange stair linking them in 3D'
    caption:
      ko: '남산 2개 층과 자동 생성한 층간 계단'
      en: 'Two Namsan floors with an auto-generated stair'
    kind: render
  - src: '../../assets/photos/research/pathfinder-khueng-2floors.webp'
    alt:
      ko: 'IFC로 불러온 경희대 공학관 2개 층 모델과 재실자 50명 피난 계산 창이 보이는 Pathfinder 화면'
      en: 'Pathfinder with the two-floor Kyung Hee engineering building model imported from IFC and the run window for 50 occupants'
    caption:
      ko: 'Pathfinder에 불러온 2개 층 모델, 재실자 50명'
      en: 'Two-floor model in Pathfinder, 50 occupants'
    kind: screen
source: 'V/40_학습/대학/경희대학교/2026/학부연구생/연구연수활동/배동혁_연구연수활동_결과보고서.md'
needsConfirm:
  - '7단계 흐름 그림의 벽 추출 모델(GB1)은 팀원 모델로 기록되어 있어 캡션에 모델 이름을 쓰지 않았습니다.'
  - 'Pathfinder 화면은 2026-10 대회 장표에 쓰인 캡처입니다. 같은 계산이 2026-06 결과보고서에도 실려 있어 이 항목에 넣었습니다.'
---
