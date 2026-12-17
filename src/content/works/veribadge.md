---
title:
  ko: '베리뱃지'
  en: 'VeriBadge'
order: 5.5
nature: product
status: stopped
start: '2025.08.26'
end: '2025.09.07'
role:
  ko: '기획 · 기능 명세 · 일정 관리'
  en: 'Planning, feature spec, schedule'
team:
  ko: '5인 팀'
  en: 'Team of five'
oneLiner:
  ko: '실명 없이 소득 구간만 인증하고, 유튜브 댓글의 고유 태그를 뱃지로 바꿔 보여 주는 서비스.'
  en: 'Verifies an income band without a real name, then shows it as a badge on YouTube comments.'
problem:
  ko: '재테크 영상 댓글의 고수익 주장은 진위를 가릴 근거가 없고, 실명 인증은 신상 노출로 이어지는 문제.'
  en: 'Income claims under finance videos cannot be checked, and real-name checks expose identity.'
approach:
  ko: '증명서 제출 → 관리자 검토·등급 부여 → 유튜브 채널에 묶인 태그 발급 → 확장 프로그램이 태그·채널을 서버와 대조해 뱃지 표시.'
  en: 'Upload a certificate; an admin grades it; a tag tied to your YouTube channel is issued; a Chrome extension checks tag and channel, then shows a badge.'
result:
  ko: '13일 만에 기획부터 시연까지. 명세한 API 15개 중 10개 배포, 업로드부터 댓글 뱃지까지 시연. 개념은 디고라로 이어짐.'
  en: 'Plan to demo in 13 days: 10 of 15 specified APIs deployed and the flow from upload to comment badge shown. The idea carried on in Digora.'
facts:
  - value: '13'
    label:
      ko: '08.26 유저 플로우부터 09.07 시연까지 일수'
      en: 'Days from the Aug 26 user flow to the Sep 7 demo'
    source: 'V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 기획/250826 유저플로우.excalidraw.md (2025-08-26) → 베리뱃지 데모/시즌톤 9.6-9.7/데모영상.mp4 (2025-09-07), 파일 수정 시각; V/50_프로젝트/VeriBadge/VeriBadge 프로젝트 개요.md 판본 연혁'
  - value: '10 / 15'
    label:
      ko: '명세한 API 가운데 배포 완료'
      en: 'Specified APIs marked deployed'
    source: 'V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 데모/시즌톤 9.6-9.7/60-베리뱃지-발표 자료.pdf p.18 (Appendix 2 API 명세서: 15행 중 「배포 완료」 10, 「시작 전」 5)'
  - value: '7'
    label:
      ko: '이벤트·동작까지 기능 명세를 쓴 웹 화면'
      en: 'Web screens specified down to events and actions'
    source: 'V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 기획/베리뱃지 기능명세서/베리뱃지 1차 해커톤 기능명세서.png (랜딩·회원가입·로그인·대시보드·소득 증명·인증 처리 현황·나의 뱃지 관리, 2025-08-30)'
  - value: '4'
    label:
      ko: '데이터 모델의 뱃지 종류'
      en: 'Badge types in the data model'
    source: 'V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 데모/시즌톤 9.6-9.7/데베 스키마.png (BADGE.badge_level: GOLD, PLATINUM, DIAMOND, DOCTOR)'
versions:
  - name: 'Flow'
    date: '2025.08.26'
    note:
      ko: '인증받는 사람과 댓글 읽는 사람, 두 갈래 유저 플로우'
      en: 'User flow from two sides: the verified user and the reader'
  - name: 'UI 250827'
    date: '2025.08.27'
    note:
      ko: '증명서 업로드·뱃지 발급·유튜브 적용 첫 화면 시안'
      en: 'First screens: upload, badge issue, YouTube view'
  - name: 'IA'
    date: '2025.08.29'
    note:
      ko: '웹·확장 프로그램·관리자·서버 네 갈래 정보 구조도'
      en: 'Information architecture: web, extension, admin, server'
  - name: 'Spec'
    date: '2025.08.30'
    note:
      ko: '웹 7개 화면의 이벤트·동작 기능 명세'
      en: 'Feature spec: events and actions for seven web screens'
  - name: 'Plan'
    date: '2025.09.01'
    note:
      ko: '소득 증명 하나로 좁힌 MVP 범위와 성공 기준'
      en: 'MVP narrowed to income proof, with pass checks'
  - name: 'UI 250902'
    date: '2025.09.02'
    note:
      ko: '프런트엔드 팀원이 다듬은 화면 10장'
      en: 'Ten screens refined by the frontend teammate'
  - name: 'Demo'
    date: '2025.09.07'
    note:
      ko: '웹 시연 영상과 유튜브 댓글 뱃지 시연'
      en: 'Web demo video and YouTube comment badge demo'
stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Zustand', 'Java', 'Spring Boot', 'OAuth 2.0', 'MySQL', 'Docker', 'Render', 'Vercel', 'Amazon RDS', 'Chrome Extension']
tools: ['Figma', 'Xmind', 'Excalidraw', 'Google Stitch']
cover: ../../assets/photos/veribadge/title-slide-screens.webp
coverAlt:
  ko: '분홍 바탕에 「베리뱃지(VeriBadge) 자발적 자격 검증 뱃지 발급 서비스」 제목과 뱃지 관리·인증 센터·확장 프로그램 화면을 겹쳐 놓은 발표 표지'
  en: 'Pink title slide reading "VeriBadge, a voluntary credential badge service", with the badge, verification-centre and extension screens overlapped'
gallery:
  - src: ../../assets/photos/veribadge/ia-extension-admin-server.webp
    alt:
      ko: '정보 구조도 일부. 크롬 확장 프로그램(태그 감지, /verify 2중 검증, 툴팁, 필터), 관리자 시스템(인증 요청 검토, 승인·반려), 서버 API(/verify, /badge-info) 가지'
      en: 'Part of the information architecture: Chrome extension (tag scan, /verify check, tooltip, filter), admin system (review, approve or reject) and server API (/verify, /badge-info)'
    caption:
      ko: '정보 구조도: 확장 프로그램 · 관리자 · 서버'
      en: 'Information architecture: extension, admin, server'
    kind: diagram
  - src: ../../assets/photos/veribadge/app-verify-center.webp
    alt:
      ko: '인증 센터 화면. 소득 인증 카드만 「인증 가능」이고 기업 재직·전문직·LoL 티어 인증은 「준비 중」'
      en: 'Verification centre: only income verification is open; the employment, professional and LoL tier cards are marked "coming"'
    caption:
      ko: '인증 센터. 시연 범위는 소득 인증'
      en: 'Verification centre; the demo covers income'
    kind: screen
    device: browser
    credit:
      ko: '팀 작업'
      en: 'Team work'
  - src: ../../assets/photos/veribadge/app-income-intro.webp
    alt:
      ko: '소득 증명 안내 화면. 서류 업로드 → 정보 추출·원본 파기 → 뱃지 발급 3단계와, 저장하는 정보(소득 구간)·저장하지 않는 정보(주민등록번호, 정확한 소득 금액, 원본 파일)'
      en: 'Income-proof guide: upload, extract and delete the original, issue the badge; stored (income band) and not stored (ID number, exact income, original file)'
    caption:
      ko: '소득 구간만 저장하는 절차 안내'
      en: 'Guide: only the income band is stored'
    kind: screen
    device: browser
    credit:
      ko: '팀 작업'
      en: 'Team work'
  - src: ../../assets/photos/veribadge/app-review-status.webp
    alt:
      ko: '인증 처리 현황 화면. 접수 완료, 검토 중(관리자 확인, 최대 24시간), 인증 완료 세 단계'
      en: 'Review status screen: received, under admin review (up to 24 hours), verified'
    caption:
      ko: '접수 → 관리자 검토 → 인증 완료'
      en: 'Received → admin review → verified'
    kind: screen
    device: browser
    credit:
      ko: '팀 작업'
      en: 'Team work'
  - src: ../../assets/photos/veribadge/app-badge-gold.webp
    alt:
      ko: '나의 뱃지 화면. 금색 트로피 뱃지와 「GOLD 등급 소득 인증, 연 소득 1억원 이상 구간」, 인증일 2025-09-02'
      en: 'My badges: a gold trophy badge, "GOLD income verification, annual income of 100 million won or more", verified 2025-09-02'
    caption:
      ko: '발급된 GOLD 등급 소득 뱃지'
      en: 'An issued GOLD income badge'
    kind: screen
    credit:
      ko: '팀 작업'
      en: 'Team work'
  - src: ../../assets/photos/veribadge/comment-tag-typed.webp
    alt:
      ko: '유튜브 답글 입력칸에 고유 태그 「@veri-gold-a1b2c3」를 붙여 쓴 댓글. 작성자 프로필은 흐림'
      en: 'A YouTube reply with the unique tag "@veri-gold-a1b2c3" typed into it; the author avatar is blurred'
    caption:
      ko: '유튜브 댓글에 고유 태그 입력'
      en: 'Unique tag typed into a YouTube comment'
    kind: screen
    credit:
      ko: '팀 작업'
      en: 'Team work'
  - src: ../../assets/photos/veribadge/comment-badge-tooltip.webp
    alt:
      ko: '게시된 댓글의 태그 자리에 트로피 뱃지가 보이고, 마우스를 올리면 자격·설명·인증일(2025.09.05)과 확인 링크를 담은 인증정보 창이 뜬 화면'
      en: 'The posted comment shows a trophy badge where the tag was; on hover a card lists the credential, description, date (2025.09.05) and a check link'
    caption:
      ko: '확장 프로그램이 태그를 뱃지와 인증정보로 표시'
      en: 'The extension turns the tag into a badge and info card'
    kind: screen
    credit:
      ko: '팀 작업'
      en: 'Team work'
  - src: ../../assets/photos/veribadge/erd-member-verification-badge.webp
    alt:
      ko: '회원(MEMBER)·인증(VERIFICATION)·개인 뱃지(BADGE) 세 표의 ERD. 인증 상태 4가지, 뱃지 등급 GOLD·PLATINUM·DIAMOND·DOCTOR, 태그 형식 @veri-{등급}-{랜덤 문자열}'
      en: 'ERD of MEMBER, VERIFICATION and BADGE: four verification states, badge levels GOLD, PLATINUM, DIAMOND, DOCTOR, and the tag format @veri-{level}-{random}'
    caption:
      ko: '데이터 모델: 회원 · 인증 · 뱃지'
      en: 'Data model: member, verification, badge'
    kind: diagram
    credit:
      ko: '팀 작업'
      en: 'Team work'
  - src: ../../assets/photos/veribadge/api-spec-endpoints.webp
    alt:
      ko: 'API 명세 표 15행. 카카오 로그인, 증명서 업로드, 검토 상태, 유튜브 채널 연결, 관리자 승인·반려, 확장 프로그램 뱃지 교차 검증 등 10개 「배포 완료」, 5개 「시작 전」'
      en: 'API spec, 15 rows: Kakao sign-in, certificate upload, review status, YouTube channel link, admin approve or reject, extension badge check and more; 10 deployed, 5 not started'
    caption:
      ko: 'API 명세: 15개 중 10개 배포 완료'
      en: 'API spec: 10 of 15 deployed'
    kind: document
    credit:
      ko: '팀 작업'
      en: 'Team work'
source: 'V/50_프로젝트/VeriBadge/VeriBadge 프로젝트 개요.md; V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 기획/구름톤 유니브; 🍓베리뱃지(VeriBadge)🍓 기획안.md; V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 기획/베리뱃지_1차_해커톤_기획서.pdf (2025-08-29); V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 기획/베리뱃지 정보구조도/베리뱃지 정보 구조도.png; V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 데모/시즌톤 9.6-9.7/60-베리뱃지-발표 자료.pdf (p.1 표지, p.12–13 유튜브 시연, p.16 팀 크레딧, p.17 ERD, p.18 API, p.19 기술 스택, p.20 아키텍처); V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 데모/시즌톤 9.6-9.7/데모영상.mp4 (0:05 인증 센터, 0:08 소득증명 안내, 0:24 처리 현황, 0:27 나의 뱃지); V/50_프로젝트/Digora/Digora/기획/디고라(Digora) 마스터 기획서.md §3.4 베리뱃지 연동'
needsConfirm:
  - '역할은 발표 마지막 장의 「Plan」과 기획서 §7 「기획/디자인: 기획 및 기능 구체화, 전체 일정 관리」를 따라 적었습니다. 자기소개서의 「PM」으로 바꿀지 정해 주세요.'
  - '출품한 행사 이름(시즌톤)과 결과(예선 탈락)는 싣지 않았습니다.'
  - '앱 화면·유튜브 시연·ERD·API는 팀원 구현이라 「팀 작업」으로 표시했습니다. 정보 구조도·기능 명세·기획서는 본인 작업으로 보았습니다. 기술 스택은 팀이 쓴 것입니다.'
  - '초기 기획안의 NFT 기록과 공인 기관 API 연동은 13일 판에서 구현되지 않아(관리자 수동 승인) 싣지 않았습니다.'
  - '데모 영상(30초, 1192×720)을 짧은 클립으로 넣을지 정해 주세요. 지금은 정지 화면만 넣었습니다.'
---
근거
- 문제·해결: 기획서 §2(재테크·주식·부동산 채널의 고수익자 사칭 조언), 기획안 「증명은 하되 신상은 드러나지 않는 것」.
- 작동: 기획서 §3–6(소득증명원 업로드 → 서버 검증(해커톤은 Mock 또는 수동) → 등급 뱃지 → 유튜브 채널 연동·고유 태그 → 확장 프로그램이 태그 감지·태그+채널 교차 검증 → 뱃지·툴팁), API 명세 /api/badge/verify(verified_tag와 channel_url 유니크 매칭), ERD.
- 13일 판에서 빠진 것: 공인 기관 API 실제 연동(Mock 대체), NFT 기록(기획안 단계 구상), 「인증된 댓글만 보기」 필터(기획서에서 취소선).
- 팀: 발표 p.16(Plan 본인, Frontend 1, Backend 3). 팀원 이름은 싣지 않음.
- 사진 처리: 표지는 맨 아래 팀 번호 줄을 잘라냄. 앱 화면은 데모 영상 프레임에서 주소창·개발 표시를 잘라냄. 댓글 화면은 시연 계정 이름과 다른 사용자 댓글을 지우고, 입력 화면의 프로필은 흐림. API 명세는 담당자 열을 잘라냄.
