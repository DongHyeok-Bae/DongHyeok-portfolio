---
nature: research
weight: minor
chapter: research
order: 5
start: '2026.06'
end: '2026.08'
sort: 20260601
status: done
title:
  ko: 'CNN 기반 2D 도면 → 3D BIM 객체 변환·정합성 검증'
  en: 'CNN-based 2D drawings to 3D BIM objects'
line:
  ko: '구조 1채널 모델(DH1)과 구조·창·문 3채널 모델(DH2) 학습, 창을 벽에 붙이는 창호 파이프라인 추가.'
  en: 'Trained a one-channel structure model (DH1) and a three-channel structure/window/door model (DH2), and added a pipeline that hosts windows in walls.'
host:
  ko: 'AiAEL(경희대 인공지능 기반 건축공학 연구실)과 MAGNO 연구 협력'
  en: 'MAGNO research collaboration with AiAEL, Kyung Hee University'
role:
  ko: '모델 학습·창호 파이프라인'
  en: 'Model training, window pipeline'
facts:
  - value: '0.9230'
    label:
      ko: 'DH1 구조 채널 검증 IoU(71 epoch)'
      en: 'DH1 structure validation IoU (epoch 71)'
    source: 'V/40_학습/대학/경희대학교/2026/학부연구생/2026_학부연구생_연구활동보고서_MAGNO_배동혁.pdf'
photos:
  - src: '../../assets/photos/research/gb1-vs-dh1-namsan-1f.webp'
    alt:
      ko: '남산 1층 도면 위에 기존 벽 분할 모델과 새로 학습한 DH1의 벽 마스크를 빨간색으로 겹쳐 나란히 놓은 비교'
      en: 'Namsan ground-floor plan with the earlier wall model and the newly trained DH1 wall masks overlaid in red, side by side'
    caption:
      ko: '남산 1층: 기존 모델(GB1)과 DH1의 벽 마스크 비교'
      en: 'Namsan 1F: wall masks from GB1 and DH1'
    kind: compare
  - src: '../../assets/photos/research/fig-window-hosting.webp'
    alt:
      ko: '도면 일부, 창 마스크, 창이 붙은 벽 구간을 차례로 보여 주고 창 밴드 → 벽 구간 → 실척 개구부로 이어지는 단계'
      en: 'A plan crop, its window mask and the hosted wall runs, followed by the steps window band → host interval → metric opening'
    caption:
      ko: '창 밴드를 벽 구간에 붙여 실척 개구부로 변환'
      en: 'Window bands hosted on wall runs as metric openings'
    kind: diagram
source: 'V/40_학습/대학/경희대학교/2026/학부연구생/하계 학부연구생/배동혁_하계방중학부연구생 활동보고서.md'
needsConfirm:
  - '활동 시간이 문서마다 다릅니다(50시간 / 68시간). 시간은 싣지 않았습니다.'
---
