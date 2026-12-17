---
title:
  ko: '개인 맞춤 음성 합성(TTS) 모델 학습'
  en: 'Personal TTS model training'
order: 6.5
nature: research
status: done
start: '2024.03'
end: '2024.08'
role:
  ko: '1인 연구·개발'
  en: 'Solo research and development'
oneLiner:
  ko: '사전학습 Glow-TTS·HiFi-GAN을 화자별 음성으로 파인튜닝한 한국어 TTS. BUD(벗) 프로젝트.'
  en: 'Korean TTS built by fine-tuning pretrained Glow-TTS and HiFi-GAN on each speaker''s voice. Part of the BUD project.'
problem:
  ko: '적은 양의 개인 음성 데이터로 같은 목소리의 한국어 TTS 생성 가능 여부.'
  en: 'Whether a small amount of one person''s speech is enough for a Korean TTS in that voice.'
approach:
  ko: 'Audacity 문장 분할, Whisper 전사, LJSpeech 목록 작성. SCE-TTS 사전학습 체크포인트에서 Glow-TTS·HiFi-GAN 이어 학습.'
  en: 'Sentences cut in Audacity, transcribed with Whisper and listed in LJSpeech format; Glow-TTS and HiFi-GAN fine-tuned from SCE-TTS checkpoints.'
result:
  ko: '화자별 모델과 로컬 TTS 서버 구성. 5시간 데이터에서도 받침 발음 오류, 짧고 단순한 문장 위주 데이터의 한계로 추정.'
  en: 'Per-speaker models on a local TTS server. Even 5 hours of data left final-consonant errors, likely from short, simple sentences.'
facts:
  - value: '26,000 → 33,000'
    label:
      ko: 'Glow-TTS step(사전학습 → 연설 데이터 파인튜닝)'
      en: 'Glow-TTS steps, pretrained → fine-tuned on speech'
    source: 'V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/sce_tts/tts-server/models/glowtts-v2/model_file.pth.tar (step 26000, 2021-05-30); 음성파일/문재인 음성파일/1, 2, 3 통합/학습결과 glow_33000 hifi_310000/glowtts-v2/checkpoint_33000.pth.tar (step 33000, 2024-05-13). 체크포인트 메타데이터 판독, TensorBoard 그래프 x축 26k 시작'
  - value: '291,688 → 310,000'
    label:
      ko: 'HiFi-GAN step(사전학습 → 연설 데이터 파인튜닝)'
      en: 'HiFi-GAN steps, pretrained → fine-tuned on speech'
    source: 'V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/sce_tts/tts-server/models/hifigan-v2/model_file.pth.tar (step 291688, 2021-05-31); 음성파일/문재인 음성파일/1, 2, 3 통합/학습결과 glow_33000 hifi_310000/hifigan-v2/checkpoint_310000.pth.tar; 1, 2, 3 복기.txt (310000 global step, 197 epoch)'
  - value: '629'
    label:
      ko: '문재인 전 대통령 연설 학습 문장(1시간 9분)'
      en: 'Sentences from former President Moon Jae-in''s speeches (1 h 9 min)'
    source: 'V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/음성파일/문재인 음성파일/1, 2, 3 통합/1, 2, 3 복기.txt (185+202+242=629문장, 1시간 9분); 같은 폴더 filelists/metadata.csv (629줄, WAV 합계 69.4분)'
  - value: '103'
    label:
      ko: '본인 음성 녹음 문장(9분)'
      en: 'Own-voice sentences recorded (9 min)'
    source: 'V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/음성파일/배동혁 음성파일/100문장/filelists/metadata.csv (103줄: 학습 97·검증 6, WAV 합계 9.3분)'
versions:
  - name: 'Own-100'
    date: '2024.04.06'
    note:
      ko: '본인 음성 103문장(9분). Glow-TTS 28,000 · HiFi-GAN 294,586 step'
      en: 'Own voice, 103 sentences (9 min); Glow-TTS 28,000, HiFi-GAN 294,586 steps'
  - name: 'KSS-1h'
    date: '2024.04.13'
    note:
      ko: 'KSS 1,040문장(53분). Glow-TTS 29,828 · HiFi-GAN 309,173 step'
      en: 'KSS, 1,040 sentences (53 min); Glow-TTS 29,828, HiFi-GAN 309,173 steps'
  - name: 'KSS-5h'
    date: '2024.05.05'
    note:
      ko: 'KSS 5,025문장(5시간). Glow-TTS 40,976 · HiFi-GAN 313,040 step'
      en: 'KSS, 5,025 sentences (5 h); Glow-TTS 40,976, HiFi-GAN 313,040 steps'
  - name: 'Speech-1'
    date: '2024.05.11'
    note:
      ko: '문재인 전 대통령 연설 629문장. Glow 29,000 · HiFi 302,296 step'
      en: 'Former President Moon Jae-in''s speeches, 629 sentences (1 h 9 min); Glow-TTS 29,000, HiFi-GAN 302,296 steps'
  - name: 'Speech-2'
    date: '2024.05.14'
    note:
      ko: 'Glow-TTS 33,000 · HiFi-GAN 310,000 추가 학습, 29k·31k·33k 비교'
      en: 'Retrained to Glow-TTS 33,000 and HiFi-GAN 310,000; 29k, 31k and 33k compared by ear'
  - name: 'Server'
    date: '2024.07.09'
    note:
      ko: 'HiFi-GAN ONNX 변환, 서버 API에 붙인 자체 웹 화면'
      en: 'HiFi-GAN converted to ONNX; own web page on the server API'
stack: ['Python', 'PyTorch', 'Coqui TTS (SCE-TTS)', 'Glow-TTS', 'HiFi-GAN', 'Whisper', 'ONNX', 'TensorBoard', 'jQuery']
tools: ['Google Colab', 'Audacity', 'Mimic Recording Studio']
cover: ../../assets/photos/bud/glow-finetune-train-curves.webp
coverAlt:
  ko: 'TensorBoard의 Glow-TTS 학습 지표 6칸. 손실·로그우도·길이 손실 곡선이 사전학습 체크포인트의 26k step에서 시작해 35k step까지 내려감'
  en: 'Six TensorBoard panels of Glow-TTS training stats; loss, log-likelihood and duration loss start at the pretrained 26k step and fall to 35k'
gallery:
  - src: ../../assets/photos/bud/audacity-sentence-split.webp
    alt:
      ko: 'Audacity에서 연설 녹음 파형 아래 레이블 트랙으로 문장 구간을 나눈 화면. 창 제목과 트랙 이름은 가림'
      en: 'Audacity with a speech waveform and a label track marking sentence ranges; the window title and track name are hidden'
    caption:
      ko: 'Audacity 레이블로 녹음을 문장 단위 분할'
      en: 'Recordings cut into sentences with Audacity labels'
    kind: screen
  - src: ../../assets/photos/bud/whisper-webui-large-v2.webp
    alt:
      ko: 'Whisper Web-UI 화면. 모델 large-v2, 언어 자동 감지, 자막 형식 SRT'
      en: 'Whisper Web-UI with model large-v2, automatic language detection and SRT output'
    caption:
      ko: 'Whisper large-v2로 분할 음성 전사'
      en: 'Clips transcribed with Whisper large-v2'
    kind: screen
  - src: ../../assets/photos/bud/glow-train-log-step-34925.webp
    alt:
      ko: 'Colab 학습 로그. 검증 손실, 270번째 epoch, 전역 step 34,925, 2024-04-07 학습 시각'
      en: 'Colab training log: validation losses, epoch 270, global step 34,925, timestamp 2024-04-07'
    caption:
      ko: 'Glow-TTS 학습 로그(270 epoch, step 34,925)'
      en: 'Glow-TTS training log (epoch 270, step 34,925)'
    kind: screen
  - src: ../../assets/photos/bud/glow-finetune-eval-curves.webp
    alt:
      ko: 'TensorBoard의 Glow-TTS 검증 지표 4칸. 검증 손실과 로그우도가 약 3만 step 부근에서 최저점을 지나 다시 오름'
      en: 'Four TensorBoard panels of Glow-TTS validation stats; validation loss and log-likelihood bottom out near 30k steps, then rise'
    caption:
      ko: '검증 손실 최저점 29,828 step을 best 모델로 저장'
      en: 'Best model kept at the validation low, step 29,828'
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
source: 'V/50_프로젝트/BUD(벗)/BUD(벗) 프로젝트 개요.md; V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/sce_tts/복기.txt (2024-05-05, KSS 5시간 학습 회고, 받침 발음 문제); KSS 5시간 분량/학습결과 best_model step 40976(2024-05-02)·best_model_313040; V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/음성파일/문재인 음성파일/1, 2, 3 통합/1, 2, 3 복기.txt (2024-05-15); 같은 폴더 1/1 복기 정보.txt (Whisper large-v2); V/50_프로젝트/BUD(벗)/Project BUD(By yUer siDe)/train_glowtts_v2_modified_by_livetrack.py · train_hifigan_v2_modified_by_livetrack.py (SleepingCE 사전학습 모델 내려받아 --restore_path로 이어 학습); 체크포인트 메타데이터(step·date) 판독: sce_tts/tts-server/models/*/model_file.pth.tar, 음성파일/*/학습결과/*; V/50_프로젝트/BUD(벗)/개발 메모/2024-04-13_성우 목소리 server적용.md; V/50_프로젝트/BUD(벗)/개발 메모/2024-07-09_scetts의 서버 UI 수정 프로젝트에 대해서.md (ONNX 변환, 서버 API); BUD tts/tts_voice actor 5h/TTS_server.html (jQuery, /tts-server/api/infer-glowtts); V/30_생활/지원·수상·자격/포트폴리오 사진/BUD(벗)/ (TensorBoard 캡처 2, 학습 로그 1, 블로그 소스1: Audacity·Whisper·웹 화면)'
needsConfirm:
  - '음성 비교 칸이 스키마에 없습니다. 본인 실제 녹음 3개는 public/audio/bud/에 준비했고(README.md), 같은 문장의 합성 음성 파일은 기록에 없습니다.'
  - '기록에 강화학습은 없습니다. Glow-TTS는 최대우도 학습, HiFi-GAN은 생성자·판별자 적대적 학습이고, 둘 다 SCE-TTS 사전학습 체크포인트에서 이어 학습(파인튜닝)했습니다.'
  - 'step 수는 사전학습분을 포함한 전역 step입니다. 사전학습 뒤 더한 step은 Glow-TTS 기준 본인 2,000 · KSS 1시간 3,828(best 기준, 학습은 약 34,900까지) · 연설 7,000입니다.'
  - 'KSS 데이터셋(공개 한국어 단일 화자 데이터) 출처·라이선스 표기를 상세 페이지 본문에 둘지 정해 주세요.'
  - '2024.08 아이돌 음성 데이터셋 학습(Glow 33,000–38,000 step)은 싣지 않았습니다.'
---

## 연구 메모(화면에 나오지 않음)

- 학습 방식: SCE-TTS(잠자는 꼬마선충) 학습 노트북으로 Colab GPU에서 학습. 노트북이 SleepingCE Speech Dataset 사전학습 모델(Glow-TTS v2 step 26,000, 2021-05-30 · HiFi-GAN v2 step 291,688, 2021-05-31)을 내려받아 `--restore_path`로 불러온 뒤 화자 데이터로 이어 학습. TensorBoard x축이 26k·291k에서 시작하는 것과 맞음.
- Glow-TTS 손실: log_mle(최대우도)·loss_dur(길이 예측)·align_error. 배치 32, lr 1e-4, 22,050Hz, korean_cleaners. HiFi-GAN: 배치 16, lr 2e-4(생성자·판별자), seq_len 8192.
- 연설 데이터 1차: Glow 약 198 epoch 2시간(체크포인트 149 epoch·29,000 step, best는 86 epoch), HiFi 270 epoch 5시간. best와 최신 체크포인트 조합을 들어 보고 최신 쪽이 더 자연스럽다고 판단. 2차: Glow 3시간 204 epoch(33,000), HiFi 3시간 15분 215 epoch(310,000, 197 epoch에서 저장).
- 데이터 손질: 연설 3편 평균 −19.3·−20.4dB, 3번째 연설은 −26dB에서 증폭·잡음 감소 후 −19dB RMS. 3~15초 단위로 분할.
- 화자 이름 전환: 위 YAML 주석 문구.
