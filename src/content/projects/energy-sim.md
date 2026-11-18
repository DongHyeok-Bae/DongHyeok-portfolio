---
title: 에너지 시뮬레이션
titleEn: eQuest Energy Simulation
order: 2
tier: architecture
categories: [architecture]
status: done
period: "2024.12"
year: 2024
role: 팀원
team: 3인 팀 (경희대 AI기반친환경건축계획)
oneLiner: 40ft 컨테이너하우스를 eQuest로 세 기후에 두고 에너지를 비교했다
problem: 한대기후용 조립식 주택이 열대·건조 기후에서도 맞는지 숫자로 확인해야 했다.
approach: 사진을 보고 도면을 그려 eQuest 기준 모델을 만들고, 기후마다 외피·창·설비를 바꿨다.
result: 열대기후 대안의 냉방 에너지가 40.7% 줄었고, 세 기후의 변경 전후를 표로 정리했다.
facts:
  - value: 40.7%
    label: 열대기후 대안의 냉방 에너지 감소
    source: 'V/40_학습/대학/경희대학교/2024/2학기/AI기반친환경건축계획/내_산출물/eQuest 기말고사 대체 과제 (팀)/eQuest 기말고사 대체 과제 기록.md'
  - value: 8개
    label: eQuest 실행 프로젝트
    source: 'V/40_학습/대학/경희대학교/2024/2학기/AI기반친환경건축계획/내_산출물/eQuest 기말고사 대체 과제 (팀)/eQuest 기말고사 대체 과제 기록.md'
  - value: 46쪽
    label: 대안 비교 발표 자료
    source: 'V/40_학습/대학/경희대학교/2024/2학기/AI기반친환경건축계획/내_산출물/eQuest 기말고사 대체 과제 (팀)/eQuest 기말고사 대체 과제 기록.md'
stack: []
tools: [eQuest, AutoCAD, Excel]
cover: '../../assets/photos/energy-sim/equest-container-3d.webp'
coverAlt: eQuest로 만든 40ft 컨테이너하우스 3D 모델, 창마다 차양이 달려 있다
gallery:
  - src: '../../assets/photos/energy-sim/equest-cold-compare.webp'
    alt: 한대기후 기준 모델과 대안 모델의 월별 전기·가스 사용량 막대그래프 비교
    caption: '한대기후에서는 가스 난방이 줄고 전기 사용이 늘었다'
    kind: compare
    credit: 3인 팀 작업
  - src: '../../assets/photos/energy-sim/equest-tropical-compare.webp'
    alt: 열대기후 기준 모델과 대안 모델의 월별 전기·가스 사용량 막대그래프 비교
    caption: '열대기후에서는 냉방(파랑) 전력이 줄었다'
    kind: compare
    credit: 3인 팀 작업
  - src: '../../assets/photos/energy-sim/equest-arid-compare.webp'
    alt: 건조기후 기준 모델과 대안 모델의 월별 전기·가스 사용량 막대그래프 비교
    caption: '건조기후에서 창을 줄이고 차양을 단 뒤의 월별 사용량'
    kind: compare
    credit: 3인 팀 작업
  - src: '../../assets/photos/energy-sim/equest-window-glass.webp'
    alt: eQuest 창 설정 화면, 삼중 로이 유리와 단일 로이 유리를 지정했다
    caption: 창 유형 설정, 삼중 로이와 단일 로이 유리
    kind: screen
    credit: 3인 팀 작업
  - src: '../../assets/photos/energy-sim/equest-wall-layers.webp'
    alt: eQuest 외벽 층별 구성 화면, 스틸 사이딩·공기층·폴리우레탄·하드보드·석고보드 순서
    caption: 열대기후 대안 외벽의 층별 구성
    kind: screen
    credit: 3인 팀 작업
  - src: '../../assets/photos/energy-sim/equest-change-table.webp'
    alt: 한대기후 대안과 열대기후 대안의 설계 요소별 변경 전후 비교표
    caption: 설계 요소별 변경 전후 비교표(한대 → 열대)
    kind: document
    credit: 3인 팀 작업
needsConfirm:
  - 건조기후(원래 폴더 이름 ‘이집트’) 실행의 기상 파일이 Dar es Salaam으로 기록되어 있습니다. 사이트에서 ‘건조기후’라고 불러도 될까요?
  - 한대기후 대안은 가스가 95.4% 줄었지만 전기는 약 7배 늘었습니다. 오해를 부를 수 있어 수치로는 싣지 않았는데, 설명을 붙여 실을까요?
---
