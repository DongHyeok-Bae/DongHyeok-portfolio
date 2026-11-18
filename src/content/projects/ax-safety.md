---
title: 'AX 자율안전점검'
titleEn: 'AX Self Safety Inspection'
order: 2
tier: featured
categories: ['ai-vision', 'live-service']
status: live
period: '2026.02 – 운영 중'
year: 2026
role: '대표 · 기획 · 개발'
team: '매그노(MAGNO)'
oneLiner: '음식점 점주가 6개 항목을 찍으면 AI가 읽고 4단계 등급 리포트를 내는 서비스'
problem: '전문가가 소규모 음식점을 한 곳씩 찾아가 화재 위험을 점검하기에는 사람과 시간이 모자랐다.'
approach: '촬영 가이드로 고른 사진을 받고, 항목별 AI가 법령을 근거로 판독한 뒤 규칙으로 점수를 보정한다.'
result: '한국화재보험협회 최종 검수를 통과했고, axsafe.kr로 운영과 유지관리를 이어 가고 있다.'
client:
  name: '한국화재보험협회'
  logo: ../../assets/photos/ax-safety/kfpa-symbol.webp
facts:
  - value: '6개'
    label: '사진으로 점검하는 항목'
    source: 'D/AX_SafetyInspectationSystem/AX_SafetyInspectionSystem/PM/AX_자율안전점검_KPI_측정결과보고서_기존자료재구성본.docx'
  - value: '17.7초'
    label: '평균 AI 판독 응답 시간 (과업 기준 20초 이내)'
    source: 'D/AX_SafetyInspectationSystem/AX_SafetyInspectionSystem/PM/AX_자율안전점검_KPI_측정결과보고서_기존자료재구성본.docx'
  - value: '89.1%'
    label: '요청한 점검 대상을 AI가 맞게 알아본 비율 (156/175)'
    source: 'D/AX_SafetyInspectationSystem/AX_SafetyInspectionSystem/PM/AX_자율안전점검_KPI_측정결과보고서_기존자료재구성본.docx'
  - value: '175건'
    label: '누적 AI 판독 (2026.06.28 기준)'
    source: 'D/AX_SafetyInspectationSystem/AX_SafetyInspectionSystem/PM/AX_자율안전점검_KPI_측정결과보고서_기존자료재구성본.docx'
versions:
  - name: 'PoC'
    date: '2026.02'
    note: 'Claude·Gemini·GPT 사진 판독 비교, 웹 MVP'
  - name: '킥오프'
    date: '2026.03.03'
    note: '항목별 촬영 가이드 시안 발표'
  - name: '중간보고'
    date: '2026.05.06'
    note: '알림톡 진입, 촬영, AI 판독, 관리자 화면 시연'
  - name: '6개 항목'
    date: '2026.05.18'
    note: '배기후드를 더해 6개 항목 완성'
  - name: '최종보고'
    date: '2026.06.30'
    note: '최종 검수 통과'
  - name: '점수 기준 개정'
    date: '2026.07.07'
    note: '협회와 합의한 가중치·등급 기준 반영'
  - name: '사용법 영상'
    date: '2026.09'
    note: '점주용 사용법 숏폼 제작'
  - name: '유지관리'
    date: '2026.11'
    note: '유지관리·기능 고도화 계약'
stack: ['React', 'Vite', 'Spring Boot', 'Java', 'MyBatis', 'PostgreSQL', 'Supabase', 'pgvector', 'Gemini API', 'JavaCV', 'WebRTC', 'ECharts', 'Kakao Map API']
tools: ['Netlify', 'Railway', 'Remotion', 'Dify', 'Claude Code']
links:
  - label: 'axsafe.kr'
    href: 'https://axsafe.kr'
cover: ../../assets/photos/ax-safety/cover-admin-and-mobile.webp
coverAlt: '노트북에 띄운 협회 관리자 위험도 지도와, 휴대폰 두 대의 6개 점검 항목 화면과 콘센트 촬영 가이드 화면'
gallery:
  - src: ../../assets/photos/ax-safety/flow-photo-to-report.webp
    alt: '촬영 사진이 품질 검사, 전처리, 항목별 Gemini 에이전트, 법령 데이터 검색을 거쳐 PDF 스마트 리포트가 되는 흐름도'
    caption: '사진 한 장이 품질 검사, 보정, 항목별 AI, 법령 참고를 거쳐 리포트가 됩니다'
    kind: diagram
  - src: ../../assets/photos/ax-safety/interim-flow-7-phases.webp
    alt: '관리자 준비, 알림 전송, 사용자 진입과 위임, 항목 허브, 카메라 촬영, AI 분석, 종합 리포트의 7단계 설명'
    caption: '관리자 준비부터 종합 리포트까지 7단계 흐름'
    kind: diagram
  - src: ../../assets/photos/ax-safety/owner-kakao-message.webp
    alt: '한국화재보험협회 카카오 채널이 보낸 소규모 시설 안전점검 안내 메시지와 안전점검 하기 버튼'
    caption: '협회 카카오 채널 메시지에서 바로 점검을 시작합니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/owner-kakao-channel.webp
    alt: 'QR을 찍으면 열리는 AX기반자율안전점검 카카오톡 채널 화면'
    caption: '가게에 붙은 QR을 찍으면 열리는 카카오 채널'
    kind: screen
  - src: ../../assets/photos/ax-safety/owner-start-form.webp
    alt: '사업자등록번호와 대표자명을 입력하는 점검 시작하기 화면'
    caption: '사업자등록번호와 대표자명만 넣으면 시작합니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/owner-self-or-delegate.webp
    alt: '제가 직접 점검할게요, 다른 분께 위임할게요 두 버튼이 있는 선택 창'
    caption: '직접 점검할지, 다른 사람에게 맡길지 고릅니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/capture-six-item-cards.webp
    alt: '소화기, 가스밸브, 가스용기, 벽체콘센트, 자동확산소화기, 배기후드 6개 카드와 항목별 점수'
    caption: '6개 항목 카드에는 찍은 항목의 점수와 등급이 바로 뜹니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/capture-item-check-hood.webp
    alt: '이 항목, 우리 가게에 있나요? 질문과 배기후드 예시 사진, 있어요와 없어요 버튼'
    caption: '가게에 없는 항목은 없어요를 눌러 넘깁니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/capture-guide-extinguisher.webp
    alt: '소화기를 어떻게 찍을지 보여 주는 예시 사진 안내 창'
    caption: '찍기 전에 예시 사진으로 찍는 법을 보여 줍니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/capture-overlay-extinguisher.webp
    alt: '카메라 화면 위에 소화기 윤곽 점선과 안전핀, 압력계 위치 표시가 겹쳐진 촬영 화면'
    caption: '소화기 윤곽선에 맞추면 자동으로 찍힙니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/capture-overlay-hood.webp
    alt: '배기후드 모양 점선과 필터 위치를 가리키는 화살표가 겹쳐진 촬영 화면'
    caption: '배기후드는 안쪽 필터까지 보이게 안내합니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/capture-overlay-gas-cylinder.webp
    alt: '가스용기 윤곽 점선에 실제 용기가 맞춰지고 완벽합니다 문구가 뜬 촬영 화면'
    caption: '가스용기도 자리가 맞으면 「완벽합니다」가 뜹니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/capture-quality-gate.webp
    alt: '조금 어둡다는 경고, 너무 어두워 다시 찍으라는 안내, 촬영 완료 확인의 세 휴대폰 화면'
    caption: '어두운 사진은 다시 찍게 하고, 통과하면 다음 장으로 넘어갑니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/ai-retake-request.webp
    alt: '배기후드 재촬영 필요 안내와 다시 찍어야 하는 이유가 적힌 하단 창'
    caption: 'AI가 읽기 어려운 사진은 이유를 알려 주고 다시 찍게 합니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/ai-preprocess-before-after.webp
    alt: '가스밸브 원본 사진과 선명하게 보정한 사진을 나란히 놓고 보정 사유를 적은 관리자 화면'
    caption: '흐리고 대비가 낮은 사진은 선명하게 보정한 뒤 판독합니다'
    kind: compare
  - src: ../../assets/photos/ax-safety/ai-law-rag.webp
    alt: '소방, 가스, 전기 법규 PDF 문서 40여 개를 모아 둔 화면과 법령 기반 점검 설명이 담긴 발표 장표'
    caption: '판정 근거는 미리 골라 둔 법규 문서 40여 개에서만 찾습니다'
    kind: diagram
  - src: ../../assets/photos/ax-safety/result-auto-extinguisher-48.webp
    alt: '자동확산소화기 점검 결과 48점, 위험 등급 화면'
    caption: '자동확산소화기 항목 결과는 48점, 위험 등급입니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/result-reason-sunshade.webp
    alt: '가스용기 세부 기준별 점수와 차양막 0점의 판정 사유가 적힌 화면'
    caption: '세부 기준마다 점수와 판정 사유를 보여 줍니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/result-total-score-76.webp
    alt: '6개 항목을 합친 종합 안전점수 76점, 양호 등급 화면'
    caption: '6개 항목을 합친 종합 안전점수와 등급'
    kind: screen
  - src: ../../assets/photos/ax-safety/result-items-and-report.webp
    alt: '항목별 점수 막대와 스마트 리포트 다운로드 버튼'
    caption: '항목별 결과를 보고 스마트 리포트를 내려받습니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/report-pdf-gas-cylinder.webp
    alt: 'PDF 리포트의 가스용기 쪽. 점검 사진, 세부 항목 점수와 근거, 양호 등급, 조치 가이드, 관련 법규'
    caption: 'PDF 리포트에 사진, 기준별 근거, 등급, 조치 방법, 관련 법규가 담깁니다'
    kind: document
  - src: ../../assets/photos/ax-safety/admin-dashboard-charts.webp
    alt: '관리자 대시보드의 위험등급 분포, 점검항목별 위험도, 반복 위험요소, 안전점수 분포, 위험등급 추이 차트'
    caption: '협회 대시보드에서 등급 분포와 항목별 위험도, 반복 위험 요소를 봅니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/admin-risk-map.webp
    alt: '점검 결과를 시도별 색과 업장 마커로 표시한 관리자 리스크맵'
    caption: '점검 결과를 지역별 위험도 지도로 봅니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/admin-review-extinguisher.webp
    alt: '관리자 화면에서 소화기 몸체와 내용연수 라벨 사진, 39점 SAFE 판정을 보는 검토 창'
    caption: '관리자는 업장별 촬영 사진과 AI 점수를 검토합니다'
    kind: screen
  - src: ../../assets/photos/ax-safety/kpi-time-by-item.webp
    alt: '항목별 평균 분석 시간 막대그래프. 자동확산소화기만 목표 20초를 넘음'
    caption: '실측 175건의 항목별 평균 AI 판독 시간(목표 20초)'
    kind: diagram
  - src: ../../assets/photos/ax-safety/kickoff-title.webp
    alt: 'AX 기반 자율 안전점검 시스템 킥오프 발표 표지, 2026년 3월 3일'
    caption: '2026.03.03 킥오프 발표'
    kind: document
  - src: ../../assets/photos/ax-safety/kickoff-overlay-prototype.webp
    alt: '킥오프 장표. 가스통, 호스, 소화기, 밸브 촬영 오버레이 시안을 띄운 휴대폰 네 대'
    caption: '킥오프 때 보인 항목별 촬영 가이드 시안'
    kind: document
  - src: ../../assets/photos/ax-safety/interim-title.webp
    alt: '한국화재보험협회 로고와 AX 자율 안전점검 시스템 중간보고 발표 표지'
    caption: '2026.05.06 중간보고 발표'
    kind: document
  - src: ../../assets/photos/ax-safety/interim-three-item-cards.webp
    alt: '어두운 초록 테마의 항목 화면. 가스밸브와 가스용기에 재촬영 표시'
    caption: '중간보고 때는 항목 화면이 어두운 테마였습니다'
    kind: screen
clips:
  - src: /clips/ax-safety/entry-qr-to-items.mp4
    poster: ../../assets/photos/ax-safety/entry-qr-to-items-poster.webp
    label: 'QR에서 6개 항목 화면까지'
    alt: '점주가 휴대폰으로 QR을 비추면 카카오 채널을 거쳐 사업자 정보를 넣고 6개 점검 항목 화면에 닿는 과정'
    seconds: 17.5
  - src: /clips/ax-safety/capture-auto-shot.mp4
    poster: ../../assets/photos/ax-safety/capture-auto-shot-poster.webp
    label: '윤곽선에 맞추면 자동 촬영'
    alt: '소화기를 화면의 점선 윤곽에 맞추면 숫자를 세고 몸체와 제조년월 라벨을 차례로 자동 촬영하는 장면'
    seconds: 14
  - src: /clips/ax-safety/six-items-overlays.mp4
    poster: ../../assets/photos/ax-safety/six-items-overlays-poster.webp
    label: '6개 항목 촬영 가이드'
    alt: '휴대폰 화면 여섯 개에 항목마다 다른 촬영 윤곽선이 뜬 모습을 나란히 보여 주는 장면'
    seconds: 4
  - src: /clips/ax-safety/score-and-report.mp4
    poster: ../../assets/photos/ax-safety/score-and-report-poster.webp
    label: '종합 점수와 PDF 리포트'
    alt: '항목별 점수 막대와 종합 점수, PDF 리포트 화면이 휴대폰 여러 대에 펼쳐지는 장면'
    seconds: 6.5
motion: ax
needsConfirm:
  - '최종보고 장표의 12/12 RFP 기능 요구 충족, 누적 실점검 214건은 싣지 않았습니다. KPI 보고서는 214를 점검 계획 수로, AI 판독 고유 계획은 114로 적어 기준이 다릅니다. 실을지, 어떤 표현으로 실을지 알려 주세요.'
  - '89.1%는 정확도(mAP)가 아니라 요청한 대상과 AI가 알아본 대상의 일치율(156/175)입니다. KPI 보고서도 정확도로 쓰지 말라고 적었습니다. 지금 표현으로 실어도 될까요?'
  - '숏폼 첫 3초(실제 가게에서 점주가 촬영하는 장면)는 가게 내부와 인물이 보여 뺐습니다. 넣어도 되는 장면인지요?'
  - '협회 CI 폴더에 어두운 바탕용 흰색 로고가 없어 투명 배경 심벌(초록 원과 빨간 불꽃)만 넣었습니다. 협회명 글자가 든 흰색 시그니처가 필요하면 협회에 요청해야 합니다.'
  - '입장 클립의 입력 화면에 대표자명으로 본인 이름(배동혁)과 시험용 사업자번호가 보입니다. 괜찮은가요?'
---
