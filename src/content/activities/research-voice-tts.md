---
nature: research
weight: major
chapter: research
order: 7
start: '2024.03'
end: '2024.08'
sort: 20240330
status: done
title:
  ko: '개인 맞춤 음성 합성(TTS) 모델 학습'
  en: 'Personal text-to-speech model training'
line:
  ko: 'BUD(벗). 사전학습 Glow-TTS·HiFi-GAN을 화자별 음성으로 파인튜닝, 녹음·전사부터 로컬 TTS 서버까지.'
  en: 'BUD. Pretrained Glow-TTS and HiFi-GAN fine-tuned on each speaker''s voice, from recording and transcription to a local TTS server.'
role:
  ko: '1인 연구·개발'
  en: 'Solo research and development'
facts:
  - value: '103'
    label:
      ko: '본인 음성 녹음 문장(9분)'
      en: 'Own-voice sentences recorded (9 min)'
    source: 'V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/음성파일/배동혁 음성파일/100문장/filelists/metadata.csv (103줄, WAV 합계 9.3분)'
  - value: '5,025'
    label:
      ko: 'KSS 5시간 분량 학습 문장'
      en: 'Sentences in the 5-hour KSS subset'
    source: 'V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/음성파일/성우 12시간 음성파일/kss/5시간 분량/filelists/metadata.csv (5,025줄, WAV 합계 311.5분)'
  - value: '629'
    label:
      ko: '문재인 전 대통령 연설 학습 문장(1시간 9분)'
      en: 'Sentences from former President Moon Jae-in''s speeches (1 h 9 min)'
    source: 'V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/음성파일/문재인 음성파일/1, 2, 3 통합/1, 2, 3 복기.txt (185+202+242=629문장, 1시간 9분); 같은 폴더 filelists/metadata.csv (629줄, WAV 합계 69.4분)'
  - value: '26,000 → 33,000'
    label:
      ko: 'Glow-TTS 사전학습 체크포인트에서 이어 학습한 step'
      en: 'Glow-TTS steps, pretrained checkpoint to fine-tuned'
    source: 'V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/sce_tts/tts-server/models/glowtts-v2/model_file.pth.tar (step 26000, 2021-05-30); 음성파일/문재인 음성파일/1, 2, 3 통합/학습결과 glow_33000 hifi_310000/glowtts-v2/checkpoint_33000.pth.tar (step 33000, 2024-05-13). 체크포인트 메타데이터 판독'
photos:
  - src: ../../assets/photos/bud/glow-finetune-train-curves.webp
    alt:
      ko: 'TensorBoard의 Glow-TTS 학습 지표 6칸. 손실·로그우도·길이 손실 곡선이 사전학습 체크포인트의 26k step에서 시작해 35k step까지 내려감'
      en: 'Six TensorBoard panels of Glow-TTS training stats; loss, log-likelihood and duration loss start at the pretrained 26k step and fall to 35k'
    caption:
      ko: 'KSS 1시간 분량 Glow-TTS 이어 학습(26k → 35k step)'
      en: 'Glow-TTS fine-tuned on 1 h of KSS (26k → 35k steps)'
    kind: diagram
  - src: ../../assets/photos/bud/speech-data-curves-glow-hifigan.webp
    alt:
      ko: 'Glow-TTS 학습·검증 손실과 HiFi-GAN 생성자 학습·검증 손실 곡선 4칸. Glow-TTS는 26k에서 33k step, HiFi-GAN은 291k에서 310k step'
      en: 'Four panels: Glow-TTS training and validation loss, HiFi-GAN generator training and validation loss; Glow-TTS from 26k to 33k steps, HiFi-GAN from 291k to 310k'
    caption:
      ko: '연설 음성 데이터 학습 곡선(Glow-TTS · HiFi-GAN)'
      en: 'Training curves on the speech data (Glow-TTS, HiFi-GAN)'
    kind: diagram
  - src: ../../assets/photos/bud/tts-web-ui.webp
    alt:
      ko: '「BUD Project: TTS」 제목, 문장 입력칸, 오디오 재생기, 음량·속도 막대, 저장 버튼이 있는 웹 화면. 입력 글은 가림'
      en: 'Web page titled "BUD Project: TTS" with a text box, audio player, volume and speed sliders and a Save button; the typed text is hidden'
    caption:
      ko: '로컬 TTS 서버 API에 붙인 자체 웹 화면'
      en: 'Own web page on the local TTS server API'
    kind: screen
    device: browser
work: 'voice-tts'
source: 'V/50_프로젝트/BUD(벗)/BUD(벗) 프로젝트 개요.md; V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/sce_tts/복기.txt; V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/음성파일/문재인 음성파일/1, 2, 3 통합/1, 2, 3 복기.txt; V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/train_glowtts_v2_modified_by_livetrack.py · train_hifigan_v2_modified_by_livetrack.py (--restore_path 사전학습 모델); V/50_프로젝트/BUD(벗)/개발 메모/2024-04-13_성우 목소리 server적용.md; V/50_프로젝트/BUD(벗)/개발 메모/2024-07-09_scetts의 서버 UI 수정 프로젝트에 대해서.md; V/30_생활/지원·수상·자격/포트폴리오 사진/BUD(벗)/'
needsConfirm:
  - '기록에 강화학습은 없습니다. Glow-TTS는 최대우도 학습, HiFi-GAN은 생성자·판별자 적대적 학습이고, 둘 다 SCE-TTS 사전학습 체크포인트에서 이어 학습(파인튜닝)했습니다. 2025 자기소개서의 「강화학습」 표현은 싣지 않았습니다.'
  - '상태를 「완료」로 두었습니다. 학습 실험은 2024.03–05에 끝났고, BUD 서비스 자체는 2024.08에 멈췄습니다.'
  - '2024.08 아이돌 음성 데이터셋 학습과 BUD 사업 시도(요양시설 연락, 무료 제작 이벤트)는 싣지 않았습니다.'
---

BUD(벗) 음성 합성 연구 항목. 옛 `stopped-bud-2024`(멈춘 시도 한 줄)를 연구 항목으로 바꿈. 상세는 `src/content/works/voice-tts.md`.
