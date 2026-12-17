---
title:
  ko: '컨테이너하우스 에너지 시뮬레이션'
  en: 'Container-house energy simulation'
order: 9
nature: build
status: done
start: '2024.12'
role:
  ko: '대안 비교 발표·변경 전후 비교표'
  en: 'Alternatives talk, before/after tables'
team:
  ko: '3인 팀'
  en: 'Team of three'
oneLiner:
  ko: '40ft 컨테이너하우스 eQUEST 모델링, 기상 조건별 외피·창·차양·설비 대안의 에너지 비교.'
  en: 'A 40 ft container house in eQUEST, comparing envelope, glazing, shading and HVAC alternatives by climate.'
problem:
  ko: '한대 기후용 조립식 주택이 다른 기후에서도 맞는지 숫자로 확인하는 일.'
  en: 'Checking in numbers whether a prefab house built for a cold climate works elsewhere.'
approach:
  ko: '사진을 보고 평면을 그려 기준 모델 작성, 기후마다 외피·창·차양·설비를 바꾼 대안 모델 비교.'
  en: 'Drew plans from photos to build a base model, then compared alternatives with changed envelope, glazing, shading and HVAC per climate.'
result:
  ko: '열대 대안 냉방 전력 40.7% 감소. 한대 대안은 가스 95.4% 감소, 난방 전기화로 전기 사용 증가.'
  en: 'Tropical alternative: cooling electricity down 40.7%. Cold alternative: gas down 95.4%, electricity up as heating went electric.'
facts:
  - value: '40.7%'
    label:
      ko: '열대 기후 대안의 냉방 전력 감소'
      en: 'Cut in cooling electricity, tropical alternative'
    source: 'V/40_학습/대학/경희대학교/2024/2학기/AI기반친환경건축계획/내_산출물/eQuest 기말고사 대체 과제 (팀)/eQuest 기말고사 대체 과제 기록.md'
  - value: '31,100 → 18,430 kWh'
    label:
      ko: '기준안과 열대 기후 대안의 냉방 전력'
      en: 'Cooling electricity, base case and tropical alternative'
    source: 'V/40_학습/대학/경희대학교/2024/2학기/AI기반친환경건축계획/내_산출물/eQuest 기말고사 대체 과제 (팀)/eQuest 기말고사 대체 과제 기록.md'
  - value: '95.4%'
    label:
      ko: '한대 기후 대안에서 줄어든 가스 사용'
      en: 'Cut in gas use, cold-climate alternative'
    source: 'V/40_학습/대학/경희대학교/2024/2학기/AI기반친환경건축계획/내_산출물/eQuest 기말고사 대체 과제 (팀)/eQuest 기말고사 대체 과제 기록.md'
  - value: '8'
    label:
      ko: 'eQUEST로 돌린 시뮬레이션 프로젝트'
      en: 'Simulation projects run in eQUEST'
    source: 'V/40_학습/대학/경희대학교/2024/2학기/AI기반친환경건축계획/내_산출물/eQuest 기말고사 대체 과제 (팀)/eQuest 기말고사 대체 과제 기록.md'
stack: []
tools: ['eQUEST', 'AutoCAD', 'Excel']
cover: '../../assets/photos/energy-sim/equest-container-3d.webp'
coverAlt:
  ko: 'eQUEST로 만든 40ft 컨테이너하우스 3D 모델, 창마다 차양이 달린 모습'
  en: 'eQUEST 3D model of the 40 ft container house with shading over each window'
gallery:
  - src: '../../assets/photos/energy-sim/equest-cold-compare.webp'
    alt:
      ko: '한대 기후 기준 모델과 대안 모델의 월별 전기·가스 사용량 막대그래프 비교'
      en: 'Monthly electricity and gas bars for the cold-climate base and alternative models'
    caption:
      ko: '한대 기후: 가스 난방 감소, 전기 사용 증가'
      en: 'Cold climate: gas heating down, electricity up'
    kind: compare
    credit:
      ko: '3인 팀 작업'
      en: 'Team of three'
  - src: '../../assets/photos/energy-sim/equest-tropical-compare.webp'
    alt:
      ko: '열대 기후 기준 모델과 대안 모델의 월별 전기·가스 사용량 막대그래프 비교'
      en: 'Monthly electricity and gas bars for the tropical base and alternative models'
    caption:
      ko: '열대 기후: 대안에서 냉방(파랑) 전력 감소'
      en: 'Tropical: cooling (blue) drops in the alternative'
    kind: compare
    credit:
      ko: '3인 팀 작업'
      en: 'Team of three'
  - src: '../../assets/photos/energy-sim/equest-window-glass.webp'
    alt:
      ko: 'eQUEST 창 설정 화면, 삼중 로이 유리와 단일 로이 유리 지정'
      en: 'eQUEST window settings with triple and single low-e glazing'
    caption:
      ko: '창 유형 설정: 삼중 로이와 단일 로이 유리'
      en: 'Window types: triple and single low-e glazing'
    kind: screen
    credit:
      ko: '3인 팀 작업'
      en: 'Team of three'
  - src: '../../assets/photos/energy-sim/equest-wall-layers.webp'
    alt:
      ko: 'eQUEST 외벽 층별 구성 화면, 사이딩·공기층·폴리우레탄·하드보드·석고보드 순서'
      en: 'eQUEST wall layers: siding, air gap, polyurethane, hardboard and gypsum board'
    caption:
      ko: '열대 대안 외벽의 층별 구성'
      en: 'Wall layers of the tropical alternative'
    kind: screen
    credit:
      ko: '3인 팀 작업'
      en: 'Team of three'
  - src: '../../assets/photos/energy-sim/equest-change-table.webp'
    alt:
      ko: '한대 대안과 열대 대안의 설계 요소별 변경 전후 비교표'
      en: 'Before/after table of design changes for the cold and tropical alternatives'
    caption:
      ko: '설계 요소별 변경 전후 비교표'
      en: 'Before/after table by design element'
    kind: document
    credit:
      ko: '3인 팀 작업'
      en: 'Team of three'
source: 'V/40_학습/대학/경희대학교/2024/2학기/AI기반친환경건축계획/내_산출물/eQuest 기말고사 대체 과제 (팀)/eQuest 기말고사 대체 과제 기록.md'
needsConfirm:
  - '"이집트"로 이름 붙인 실행의 기상 파일이 Dar es Salaam이라 세 번째 기후 비교 그래프는 싣지 않았고 "건조 기후"라는 말도 쓰지 않았습니다.'
---
