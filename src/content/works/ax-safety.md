---
title:
  ko: 'AX 자율안전점검'
  en: 'AX Self-Safety Inspection'
order: 2
nature: client
status: live
start: '2026.02'
end: now
role:
  ko: '대표 · PM · 개발'
  en: 'Founder; project manager and developer'
team:
  ko: '대표 1인 · 기술 자문 1인'
  en: 'Founder and one technical adviser'
oneLiner:
  ko: '음식점 대표가 시설 6종을 휴대폰으로 찍으면 AI가 판정해 점수·등급·조치 방법과 PDF 리포트 제공.'
  en: 'Restaurant owners photograph six safety items; AI returns a score, a grade, fixes and a PDF report.'
problem:
  ko: '소규모 음식점의 소방·가스·전기 시설을 전문 인력이 한 곳씩 찾아가 점검하는 방식.'
  en: 'Fire, gas and electrical checks at small restaurants relied on experts visiting each site.'
approach:
  ko: '촬영 안내선과 품질 검사로 사진을 받고, 항목별 AI 판정 뒤 규칙 엔진으로 등급 보정. 앱 설치 없이 알림톡·QR로 시작.'
  en: 'Guide lines and a quality check at capture, AI judging per item, a rule engine that can raise the grade; starts from a KakaoTalk link or QR, no app.'
result:
  ko: '2026.06.30 최종보고·최종검수 통과. axsafe.kr 운영, 같은 협회와 후속 계약으로 회차 비교·예비 모델 전환 추가.'
  en: 'Final report and acceptance on 30 June 2026. Running at axsafe.kr; a follow-on contract added round comparison and model failover.'
client:
  name:
    ko: '한국화재보험협회'
    en: 'Korean Fire Protection Association'
  logo: ../../assets/photos/ax-safety/kfpa-symbol.webp
facts:
  - value: '6'
    label:
      ko: '점검 항목(소방·가스·전기)'
      en: 'Inspection items (fire, gas, electrical)'
    source: 'V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/기획/master PRD.md §3.5'
  - value: '21'
    label:
      ko: '0~10점으로 채점하는 세부 기준'
      en: 'Sub-criteria, each scored 0 to 10'
    source: 'V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/기획/master PRD.md §3.5 (세부항목 모두 0~10점, 총 21개)'
  - value: '9'
    label:
      ko: '판정 전 사진 처리 알고리즘(OpenCV)'
      en: 'Photo processing algorithms before judging (OpenCV)'
    source: 'V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/명세/점검항목/기능-전처리9종.md; master PRD.md'
  - value: '2026.06.30'
    label:
      ko: '최종보고 · 최종검수 통과'
      en: 'Final report and acceptance'
    source: 'V/50_프로젝트/AX 자율안전점검/AX 자율안전점검 프로젝트 개요.md (원계약은 2026-06-30 최종검수); V/60_사업/4_MAGNO(매그노)/MAGNO 사업 개요.md 연표'
versions:
  - name: 'PoC'
    date: '2026.02'
    note:
      ko: '비전 LLM 5종 사진 판독 비교와 웹 MVP'
      en: 'Five vision LLMs compared on photos; web MVP'
  - name: '킥오프'
    date: '2026.03.03'
    note:
      ko: '항목별 촬영 안내선 시안 발표'
      en: 'Kickoff: capture guide drafts per item'
  - name: '착수회의'
    date: '2026.03.19'
    note:
      ko: '촬영 품질 검사 → 사진 보정 → AI 판정·규칙 엔진 구조 발표'
      en: 'Start-up meeting: quality check, correction, AI and rules'
  - name: '중간보고'
    date: '2026.05.06'
    note:
      ko: '알림톡 진입·촬영·AI 판정·관리자 화면 시연'
      en: 'Interim report: entry, capture, judging, admin demo'
  - name: '현장 실증'
    date: '2026.05.22'
    note:
      ko: '전통시장 음식점에서 현장 시험'
      en: 'Field test at restaurants in a traditional market'
  - name: '최종보고'
    date: '2026.06.30'
    note:
      ko: '최종보고, 최종검수 통과'
      en: 'Final report; accepted'
  - name: '점수 기준'
    date: '2026.07.07'
    note:
      ko: '협회와 합의한 항목 가중치·등급 기준 반영'
      en: 'Item weights and grade ladder agreed with the client'
  - name: '후속 계약'
    date: '2026.11.12'
    note:
      ko: '유지관리·기능 고도화 계약'
      en: 'Maintenance and upgrade contract'
  - name: '회차 비교'
    date: '2026.12.08'
    note:
      ko: '같은 업장 재점검과 회차 비교 리포트'
      en: 'Repeat inspections with round-to-round report'
  - name: '예비 모델'
    date: '2026.12.12'
    note:
      ko: '주 AI 모델이 실패하면 예비 모델로 자동 전환'
      en: 'Automatic switch to a backup AI model'
  - name: '리포트 통일'
    date: '2026.12.14'
    note:
      ko: '1차·N차 리포트를 한 디자인 체계로 통일'
      en: 'One design for first and repeat reports'
stack: ['React', 'Vite', 'JavaScript', 'Spring Boot', 'Java', 'MyBatis', 'PostgreSQL', 'Supabase', 'Gemini API', 'Claude API', 'OpenCV', 'Apache PDFBox', 'ECharts', 'Kakao Map API', 'Netlify', 'Railway']
tools: ['Playwright', 'Claude Code', 'Dify', 'Remotion']
links:
  - label:
      ko: 'axsafe.kr'
      en: 'axsafe.kr'
    href: 'https://axsafe.kr'
cover: ../../assets/photos/ax-safety/cover-final-report.webp
coverAlt:
  ko: '별이 뜬 밤하늘 배경의 AX 자율 안전점검 시스템 최종보고 표지. 노트북의 위험 지도와 휴대폰 두 대의 점검 화면, 화재보험협회 × MAGNO 로고'
  en: 'Final-report cover of the AX self-safety inspection system on a starry night background: a laptop risk map, two phones with inspection screens, and the KFPA x MAGNO logos'
gallery:
  - src: ../../assets/photos/ax-safety/e2e-start.webp
    alt:
      ko: '협회 로고와 「AX 자율 안전점검, 점검은 두 단계로 끝납니다」 안내, 항목과 갯수를 입력하는 예시 그림, 점검 시작하기 버튼'
      en: 'Start screen with the client logo, "Inspection takes two steps", an example of entering items and counts, and a Start inspection button'
    caption:
      ko: '시작 화면. 앱 설치 없이 링크로 진입'
      en: 'Start screen, opened from a link with no app'
    kind: screen
    device: phone
  - src: ../../assets/photos/ax-safety/e2e-cards-empty.webp
    alt:
      ko: '소화기, 가스배관·퓨즈콕, 주방 내 콘센트, 배기후드 네 장의 항목 카드와 0/4 완료 표시'
      en: 'Four item cards (extinguisher, gas pipe and fuse cock, kitchen outlet, exhaust hood) with 0 of 4 done'
    caption:
      ko: '배정된 항목만 카드로 표시'
      en: 'Only the assigned items appear as cards'
    kind: screen
    device: phone
  - src: ../../assets/photos/ax-safety/e2e-overlay-extinguisher.webp
    alt:
      ko: '카메라 화면 위에 소화기 윤곽 점선과 안전핀·압력계 위치 표시가 겹쳐진 촬영 화면'
      en: 'Camera view with a dashed extinguisher outline and markers for the safety pin and pressure gauge'
    caption:
      ko: '소화기 윤곽 안내선에 맞춰 촬영'
      en: 'Line up the extinguisher with the guide outline'
    kind: screen
    device: phone
  - src: ../../assets/photos/ax-safety/e2e-overlay-hood.webp
    alt:
      ko: '배기후드 모양 점선과 필터 위치를 가리키는 화살표, 「후드 안쪽 필터를 이 선 안에 맞춰주세요」 안내'
      en: 'Dashed exhaust-hood outline with arrows to the filter and the prompt "Fit the filter inside this line"'
    caption:
      ko: '배기후드는 안쪽 필터까지 보이게 안내'
      en: 'Hood guide asks for the inner filter'
    kind: screen
    device: phone
  - src: ../../assets/photos/ax-safety/e2e-retake-request.webp
    alt:
      ko: '소화기 내용연수 라벨 사진에 빛 반사와 초점 흐림이 있어 다시 찍어 달라는 안내 창'
      en: 'Retake prompt for the extinguisher label photo, citing glare and blur'
    caption:
      ko: '읽기 어려운 사진은 이유와 함께 재촬영 요청'
      en: 'Unreadable photos come back with a reason'
    kind: screen
    device: phone
  - src: ../../assets/photos/ax-safety/e2e-item-result-93.webp
    alt:
      ko: '소화기 점검 결과 93/100, 안전 등급, 37/40점'
      en: 'Extinguisher result: 93 of 100, grade Safe, 37 of 40 points'
    caption:
      ko: '항목 결과. 소화기 37/40점, 안전'
      en: 'Item result: extinguisher 37/40, Safe'
    kind: screen
    device: phone
  - src: ../../assets/photos/ax-safety/e2e-total-76.webp
    alt:
      ko: '종합 안전점수 76/100과 위험 등급, 「치명 결함이 확인되어 등급이 조정되었습니다」 안내, 아래 항목별 결과'
      en: 'Overall score 76 of 100 with grade High risk, a note that a critical defect raised the grade, and item results below'
    caption:
      ko: '종합 76점. 치명 결함으로 등급은 위험'
      en: 'Overall 76; a critical defect sets the grade to High risk'
    kind: screen
    device: phone
  - src: ../../assets/photos/ax-safety/e2e-report-compare-76-79.webp
    alt:
      ko: 'PDF 리포트의 누적 비교 쪽. 1차 76점에서 2차 79점으로 오른 추이 그래프와 항목별 득점률 비교 막대'
      en: 'Report page comparing rounds: score trend from 76 in round 1 to 79 in round 2, and item-by-item bars'
    caption:
      ko: '2차 리포트의 회차 비교. 76점 → 79점'
      en: 'Round-2 report: 76 to 79'
    kind: document
    device: phone
  - src: ../../assets/photos/ax-safety/admin-assign-items.webp
    alt:
      ko: '관리자 포털에서 시험 업장에 소화기·가스배관·주방 내 콘센트·배기후드 4개 항목을 배정하는 창'
      en: 'Admin portal dialog assigning four items to a test site'
    caption:
      ko: '관리자는 업장마다 점검 항목 배정'
      en: 'Admins assign items per site'
    kind: screen
    device: laptop
  - src: ../../assets/photos/ax-safety/admin-reopen-round.webp
    alt:
      ko: '재점검 열기 창. 새 회차를 열 수 있는 업장 1곳, 회차 이름과 마감일, 알림톡 함께 보내기 선택'
      en: 'Reopen dialog: one site can start a new round, with round name, deadline and a KakaoTalk notice option'
    caption:
      ko: '재점검 열기로 새 회차 시작'
      en: 'Reopening a site starts a new round'
    kind: screen
    device: laptop
  - src: ../../assets/photos/ax-safety/admin-photo-review.webp
    alt:
      ko: '관리자 점검 현황에서 소화기 몸체와 내용연수 라벨 사진 두 장, 37/40점 SAFE 판정을 보는 창'
      en: 'Admin review of the extinguisher body and label photos with a 37 of 40 Safe result'
    caption:
      ko: '관리자는 업장별 사진과 AI 점수 검토'
      en: 'Admins review photos and AI scores per site'
    kind: screen
    device: laptop
  - src: ../../assets/photos/ax-safety/admin-risk-map-1211.webp
    alt:
      ko: '점검 결과를 시·도별 위험률 색과 업장 마커로 표시한 관리자 리스크맵'
      en: 'Admin risk map colouring regions by risk rate with site markers'
    caption:
      ko: '점검 결과를 지역별 위험 지도로 확인'
      en: 'Results on a regional risk map'
    kind: screen
    device: laptop
  - src: ../../assets/photos/ax-safety/ai-preprocess-before-after.webp
    alt:
      ko: '가스밸브 원본 사진과 선명하게 보정한 사진을 나란히 놓고 보정 사유를 적은 관리자 화면'
      en: 'Admin view with the original gas-valve photo beside the sharpened one and the reasons for correction'
    caption:
      ko: '흐리고 대비가 낮은 사진은 보정 뒤 판정'
      en: 'Blurry, low-contrast photos are corrected first'
    kind: compare
  - src: ../../assets/photos/ax-safety/kickoff-overlay-prototype.webp
    alt:
      ko: '킥오프 장표. 가스통·호스·소화기·밸브 촬영 안내선 시안을 띄운 휴대폰 네 대'
      en: 'Kickoff slide: four phones showing draft capture guides for a gas cylinder, hose, extinguisher and valve'
    caption:
      ko: '킥오프 때의 촬영 안내선 시안(2026.03)'
      en: 'Capture-guide drafts at kickoff (March 2026)'
    kind: document
clips:
  - src: /clips/ax-safety/capture-auto-shot.mp4
    poster: ../../assets/photos/ax-safety/capture-auto-shot-poster.webp
    label:
      ko: '윤곽선에 맞추면 자동 촬영'
      en: 'Auto capture once lined up'
    alt:
      ko: '소화기를 화면의 점선 윤곽에 맞추면 숫자를 세고 몸체와 제조년월 라벨을 차례로 자동 촬영하는 장면'
      en: 'When the extinguisher fits the dashed outline, a countdown runs and the body and date label are captured in turn'
    seconds: 14
  - src: /clips/ax-safety/six-items-overlays.mp4
    poster: ../../assets/photos/ax-safety/six-items-overlays-poster.webp
    label:
      ko: '6개 항목 촬영 안내선'
      en: 'Capture guides for six items'
    alt:
      ko: '휴대폰 화면 여섯 개에 항목마다 다른 촬영 윤곽선이 뜬 모습을 나란히 보여 주는 장면'
      en: 'Six phone screens side by side, each with a different capture outline'
    seconds: 4
films: ['ax-use', 'ax-rounds']
motion: ax
source: 'V/50_프로젝트/AX 자율안전점검/AX 자율안전점검 프로젝트 개요.md; V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/기획/master PRD.md (§3.5 항목, §4.2·§5 RAG 꺼짐·설치형 PWA 아님); V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/기록/색인.md (0029·0064·0069·0072); V/50_프로젝트/AX 자율안전점검/preinpectation/CLAUDE.md (PoC 비전 LLM 5종); V/60_사업/4_MAGNO(매그노)/AX자율안전점검_한국화재보험협회/원계약-until260824/Set-until260319/착수회의260319/착수회의 발표 목차 및 간단한 내용정리 (TOC).md; 사진 V/50_프로젝트/AX 자율안전점검/AX_SafetyInspectionSystem/문서/산출물/홍보발표_소재/261211_실기기E2E_캡처/ (목록.md 가림 대상 제외), V/60_사업/4_MAGNO(매그노)/AX자율안전점검_한국화재보험협회/원계약-until260824/Fin-until260824/260702_최종보고발표_요약본/ 1.jpg'
needsConfirm:
  - '현장 실증(2026-05-22, 대림중앙시장)은 프로젝트 개요와 녹음 파일 이름이 근거입니다. 판본 목록에 「전통시장 음식점 현장 시험」으로 적었습니다.'
  - '팀을 「대표 1인 · 기술 자문 1인」으로 적었습니다(프로젝트 개요·사업 개요 기준). 괜찮은가요?'
  - '옛 사이트의 89.1%, 평균 17.7초, 법규 RAG 캡션, pgvector는 뺐습니다(RAG는 운영에서 꺼짐, 응답 시간은 스냅샷마다 다름).'
  - 'AI 모델 이름(Gemini 4 Hydrogen, Claude Sonnet 5.5)은 쓰지 않고 「주·예비 AI 모델」로 적었습니다. 스택에는 Gemini API·Claude API만 적었습니다.'
---
