---
title:
  ko: '평면도 → 다층 BIM 변환 연구'
  en: 'Raster plans to multi-storey BIM'
order: 6
nature: research
status: done
start: '2026.03'
end: '2026.11'
role:
  ko: '분할 모델 학습·벡터화·층간 연결 설계'
  en: 'Segmentation training, vectorisation, floor linking'
team:
  ko: '3인 팀'
  en: 'Team of three'
oneLiner:
  ko: '래스터 평면도에서 벽·창·문·계단실을 인식해 층이 이어진 BIM(MasterJSON·IFC4)으로 변환.'
  en: 'Recognises walls, windows, doors and stairwells in raster plans and turns them into floor-linked BIM (MasterJSON, IFC4).'
problem:
  ko: '원본 CAD 없이 이미지로만 남은 도면은 피난 해석·BIM 도구에 바로 넣을 수 없는 상태.'
  en: 'Drawings that survive only as images cannot go straight into evacuation or BIM tools.'
approach:
  ko: '분할 모델 3종 학습, 결트랙분해법 벽 벡터화, 치수 기반 축척 복원, 창 호스팅, 계단실 기준 층간 연결.'
  en: 'Three segmentation models, Gyeol-Track wall vectorisation, scale from dimension text, window hosting and floor links through stairwells.'
result:
  ko: 'DH2 검증 IoU 구조 0.9175·창 0.8841·문 0.8968. 반복 5층 연결 12개, 실제 2개 층은 계단 미검출. 보고서 39쪽.'
  en: 'DH2 validation IoU: structure 0.9175, window 0.8841, door 0.8968. 12 links on a repeated five-floor test; no stair found on a real two-floor pair. 39-page report.'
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
versions:
  - name: 'ver1'
    date: '2026.04'
    note:
      ko: '벽 분할 → 중심선 벡터화 → 벽 중심 MasterJSON'
      en: 'Wall mask → centreline vectors → wall-centred MasterJSON'
  - name: 'ver1.3'
    date: '2026.07.12'
    note:
      ko: 'DH2 3채널, 결트랙분해법, 두께 있는 벽과 창 호스팅'
      en: 'DH2 three channels, Gyeol-Track walls, window hosting'
  - name: 'ver1.5'
    date: '2026.07.19'
    note:
      ko: '계단실 인식과 층간 연결'
      en: 'Stairwell detection and floor links'
  - name: 'verA1'
    date: '2026.09'
    note:
      ko: '비교 실험 뒤 LLM 판독 방식으로 전환'
      en: 'Switch to LLM reading after the benchmark'
  - name: 'verA2'
    date: '2026.10'
    note:
      ko: '층별 병렬 판독과 건물 맞추기'
      en: 'Per-floor parallel reading and building assembly'
stack: ['Python', 'PyTorch', 'DeepLabV3+', 'OpenCV', 'scikit-image', 'IFC4']
tools: ['Revit', 'pyRevit', 'Pathfinder']
cover: '../../assets/photos/research/fig-pipeline-overview.webp'
coverAlt:
  ko: '평면도 이미지, 구조 마스크, 두께 있는 벽 조각을 나란히 놓고 아래에 창 호스팅·계단 연결·MasterJSON 3D 뷰어 단계를 적은 연구 흐름도'
  en: 'Research flow: plan image, structure mask and wall ribbons side by side, with window hosting, stair linking and the MasterJSON 3D viewer steps below'
gallery:
  - src: '../../assets/photos/research/fig-version-changes.webp'
    alt:
      ko: 'v1, v1.3, v1.5 세 판의 인식·벡터화·축척·조립 단계를 칸으로 비교한 그림'
      en: 'Recognition, vectorisation, scale and assembly compared across v1, v1.3 and v1.5'
    caption:
      ko: 'v1 → v1.3 → v1.5 단계별 변화'
      en: 'Changes from v1 to v1.3 to v1.5'
    kind: diagram
  - src: '../../assets/photos/research/fig-weight-lineage.webp'
    alt:
      ko: 'ImageNet ResNet-101에서 DH1을 학습하고, DH1에서 DH2와 BAE-Step1로 이어 학습한 가중치 계승도'
      en: 'Weight lineage: DH1 trained from ImageNet ResNet-101, then DH2 and BAE-Step1 warm-started from DH1'
    caption:
      ko: '가중치 계승: ImageNet → DH1 → DH2 · BAE-Step1'
      en: 'Weight lineage: ImageNet → DH1 → DH2 · BAE-Step1'
    kind: diagram
  - src: '../../assets/photos/research/fig-training-curves.webp'
    alt:
      ko: 'DH1, DH2, BAE-Step1, CLEAR1의 학습 손실과 검증 IoU 곡선 네 칸'
      en: 'Four panels of training loss and validation IoU curves for DH1, DH2, BAE-Step1 and CLEAR1'
    caption:
      ko: '모델별 학습 곡선(검증 IoU)'
      en: 'Training curves per model (validation IoU)'
    kind: diagram
  - src: '../../assets/photos/research/dh2-training-dashboard.webp'
    alt:
      ko: 'DH2 53 epoch 학습 기록. 구조 0.918, 문 0.897, 창 0.884 검증 IoU와 손실 곡선'
      en: 'DH2 training record over 53 epochs: validation IoU 0.918 structure, 0.897 door, 0.884 window, with loss curves'
    caption:
      ko: 'DH2 학습 기록(검증 1,023장)'
      en: 'DH2 training record (1,023 validation plans)'
    kind: diagram
  - src: '../../assets/photos/research/fig-model-compare-project-a.webp'
    alt:
      ko: '같은 남산 1층 입력에서 GB1, DH1, DH2가 만든 구조 마스크를 나란히 놓은 비교'
      en: 'Structure masks from GB1, DH1 and DH2 on the same Namsan ground-floor input'
    caption:
      ko: '같은 입력(남산 1층), 세 모델의 구조 마스크'
      en: 'Same input (Namsan 1F), masks from three models'
    kind: compare
  - src: '../../assets/photos/research/fig-stairwell-gt-compare.webp'
    alt:
      ko: '계단실 정답 마스크와 CLEAR1, BAE-Step1 예측을 두 표본에서 비교. 파랑은 일치, 빨강은 예측만, 남색은 정답만'
      en: 'Stairwell ground truth versus CLEAR1 and BAE-Step1 predictions on two samples; blue is overlap, red prediction only, navy ground truth only'
    caption:
      ko: '계단실: 정답 · CLEAR1 · BAE-Step1 예측 비교'
      en: 'Stairwells: ground truth · CLEAR1 · BAE-Step1'
    kind: compare
  - src: '../../assets/photos/research/fig-sj45-centerline-steps.webp'
    alt:
      ko: '정제 마스크, 거리 변환, 골격, 연결 그래프, 선 기하, 최종 중심선의 여섯 단계'
      en: 'Six steps: refined mask, distance transform, skeleton, connectivity graph, line geometry, final centrelines'
    caption:
      ko: 'ver1 중심선 벡터화 여섯 단계'
      en: 'ver1 centreline vectorisation in six steps'
    kind: diagram
  - src: '../../assets/photos/research/fig-gyeoltrack-decomposition.webp'
    alt:
      ko: '구조 마스크와, 방향별 띠와 연속 구간으로 나눈 결트랙 분해 결과를 남산 1층 평면 위에 겹친 그림'
      en: 'A structure mask and its Gyeol-Track decomposition into directional bands and intervals over the Namsan ground floor'
    caption:
      ko: '결트랙분해법: 방향 띠 → 연속 구간 → 두께 있는 벽'
      en: 'Gyeol-Track: bands → intervals → walls with thickness'
    kind: diagram
  - src: '../../assets/photos/research/fig-mask-fidelity.webp'
    alt:
      ko: '남산 1층 재현 잔차와 도면 4장의 재현도·포함률·초과율 막대그래프'
      en: 'Namsan ground-floor residual and bars of fidelity, coverage and spill for four plans'
    caption:
      ko: '결트랙 재현 검사: 4장 재현 IoU 0.916–0.957'
      en: 'Gyeol-Track check: reproduction IoU 0.916–0.957, 4 plans'
    kind: diagram
  - src: '../../assets/photos/research/fig-scale-recovery.webp'
    alt:
      ko: '치수 글자와 선분 대응으로 mm/px 축척을 구하는 흐름과, 치수 6곳에서 구한 축척 분포'
      en: 'Scale recovery from dimension text and segments, and the scale values from six dimension matches'
    caption:
      ko: '치수 6곳으로 축척 복원, 변동계수 1.39%'
      en: 'Scale from six dimension matches, CV 1.39%'
    kind: diagram
  - src: '../../assets/photos/research/fig-window-hosting.webp'
    alt:
      ko: '도면 일부, 창 마스크, 창이 붙은 벽 구간을 차례로 보여 주는 창 호스팅 과정'
      en: 'Window hosting: plan crop, window mask and hosted wall runs'
    caption:
      ko: '창 밴드를 벽 구간에 붙여 실척 개구부로 변환'
      en: 'Window bands hosted on wall runs as metric openings'
    kind: diagram
  - src: '../../assets/photos/research/fig-masterjson-structure.webp'
    alt:
      ko: '단층 MasterJSON과 다층 MasterJSON의 구조, 창-벽 연결과 층간 연결 기록 예시'
      en: 'Single-floor and multi-level MasterJSON structure with window-to-wall and floor-link records'
    caption:
      ko: '단층 · 다층 MasterJSON 구조'
      en: 'Single and multi-level MasterJSON'
    kind: diagram
  - src: '../../assets/photos/research/fig-stair-links.webp'
    alt:
      ko: '계단실 검출, 인접 다각형 결합, 계단 런 기하 추출 세 단계와, 반복 5층 연결 12개·실제 2개 층 연결 0개 결과'
      en: 'Stairwell detection, adjacent polygons and run geometry, with 12 links on the repeated five-floor test and 0 on a real two-floor pair'
    caption:
      ko: '층간 연결: 반복 5층 12개, 실제 2개 층 0개(미검출)'
      en: 'Floor links: 12 on repeated floors, 0 on a real pair'
    kind: diagram
  - src: '../../assets/photos/research/fig-3d-floors.webp'
    alt:
      ko: 'MasterJSON으로 만든 단층 3D 모델, 같은 평면을 다섯 번 쌓은 모델, 1층과 2층을 잇는 계단 런 확대'
      en: 'A single floor from MasterJSON, the same plan stacked five times, and a close-up of the stair runs between floors one and two'
    caption:
      ko: '단층 모델 · 반복 5층 · 층간 계단 3D 장면'
      en: 'Single floor · five repeated floors · inter-floor stair'
    kind: render
source: 'V/40_학습/대학/경희대학교/2026/학부연구생/2026_학부연구생_연구활동보고서_MAGNO_배동혁.pdf'
needsConfirm:
  - '그림은 익명화된 논문 그림(Project A = 남산 1층)만 썼습니다. 숙박시설(Project E)과 비공개 도면(Project D) 그림은 뺐습니다.'
  - '"반복 5층 시험"은 같은 1층 도면을 다섯 번 쌓은 시험이라는 설명을 상세 페이지 본문에 더 적을지 정해 주세요.'
  - '과정 모션그래픽(motion: magno)을 이 페이지에도 붙일지 정해 주세요. 지금은 비워 두었습니다.'
---
