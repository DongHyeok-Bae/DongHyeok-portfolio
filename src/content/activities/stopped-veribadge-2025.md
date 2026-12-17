---
nature: product
weight: major
chapter: products
order: 5
start: '2025.08.26'
end: '2025.09.07'
sort: 20250826
status: stopped
title:
  ko: '베리뱃지(VeriBadge)'
  en: 'VeriBadge'
line:
  ko: '실명 없이 소득 구간만 인증해 유튜브 댓글에 뱃지로 표시하는 서비스. 5인 팀 기획, 13일 만에 시연 뒤 중단.'
  en: 'Verifies an income band without a real name and shows it as a badge on YouTube comments. Planned in a team of five; demoed in 13 days, then stopped.'
role:
  ko: '기획 · 기능 명세 · 일정 관리'
  en: 'Planning, feature spec, schedule'
team:
  ko: '5인 팀'
  en: 'Team of five'
host:
  ko: '구름톤 유니브 4기'
  en: 'goormthon UNIV, 4th cohort'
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
photos:
  - src: ../../assets/photos/veribadge/title-slide-screens.webp
    alt:
      ko: '분홍 바탕에 「베리뱃지(VeriBadge) 자발적 자격 검증 뱃지 발급 서비스」 제목과 뱃지 관리·인증 센터·확장 프로그램 화면을 겹쳐 놓은 발표 표지'
      en: 'Pink title slide reading "VeriBadge, a voluntary credential badge service", with the badge, verification-centre and extension screens overlapped'
    caption:
      ko: '발표 표지와 주요 화면'
      en: 'Title slide with the main screens'
    kind: render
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
  - src: ../../assets/photos/veribadge/comment-badge-tooltip.webp
    alt:
      ko: '유튜브 댓글의 태그 자리에 트로피 뱃지가 보이고, 마우스를 올리면 자격·설명·인증일(2025.09.05)과 확인 링크를 담은 인증정보 창이 뜬 화면'
      en: 'A YouTube comment shows a trophy badge where the tag was; on hover a card lists the credential, description, date (2025.09.05) and a check link'
    caption:
      ko: '확장 프로그램이 태그를 뱃지와 인증정보로 표시'
      en: 'The extension turns the tag into a badge and info card'
    kind: screen
    credit:
      ko: '팀 작업'
      en: 'Team work'
  - src: ../../assets/photos/veribadge/ia-extension-admin-server.webp
    alt:
      ko: '정보 구조도 일부. 크롬 확장 프로그램(태그 감지, /verify 2중 검증, 툴팁, 필터), 관리자 시스템(인증 요청 검토, 승인·반려), 서버 API(/verify, /badge-info) 가지'
      en: 'Part of the information architecture: Chrome extension (tag scan, /verify check, tooltip, filter), admin system (review, approve or reject) and server API (/verify, /badge-info)'
    caption:
      ko: '정보 구조도: 확장 프로그램 · 관리자 · 서버'
      en: 'Information architecture: extension, admin, server'
    kind: diagram
work: veribadge
source: 'V/50_프로젝트/VeriBadge/VeriBadge 프로젝트 개요.md (2025-08-26 ~ 09-07, 본인이 이어 가지 않기로 정함 2026-12-13); V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 기획/베리뱃지_1차_해커톤_기획서.pdf (2025-08-29, 역할 분담 §7); V/50_프로젝트/VeriBadge/VeriBadge/베리뱃지 데모/시즌톤 9.6-9.7/60-베리뱃지-발표 자료.pdf (p.16 팀 크레딧 Plan·Frontend 1·Backend 3, p.17–20 부록)'
needsConfirm:
  - '역할은 발표 마지막 장의 「Plan」과 기획서 §7 「기획/디자인: 기획 및 기능 구체화, 전체 일정 관리」를 따라 적었습니다. 자기소개서의 「PM」으로 바꿀지 정해 주세요.'
  - '출품한 행사 이름(시즌톤)과 결과(예선 탈락)는 싣지 않고 host에 「구름톤 유니브 4기」만 적었습니다. host도 뺄지 정해 주세요.'
  - '앱 화면·유튜브 시연·ERD·API는 팀원(프런트엔드 1, 백엔드 3) 구현이라 「팀 작업」으로 표시했습니다. 정보 구조도·기능 명세·기획서는 본인 작업으로 보았습니다.'
  - '초기 기획안의 NFT 기록과 공인 기관 API 연동은 13일 판에서 구현되지 않아(관리자 수동 승인) 싣지 않았습니다.'
---
근거
- 정의·작동: 베리뱃지 기획/구름톤 유니브; 🍓베리뱃지(VeriBadge)🍓 기획안.md, 베리뱃지_1차_해커톤_기획서.pdf(소득 증명 MVP, 태그+채널 교차 검증, 툴팁).
- 팀·역할: 발표 자료.pdf p.16(Plan 본인, Frontend 1, Backend 3), 기획서 §7(기획/디자인 1, 백엔드 2, 프런트엔드 1, 확장 프로그램 1). 팀원 이름은 싣지 않음.
- 구현: 데모영상.mp4(localhost 웹: 인증 센터 → 소득증명 안내 → 업로드 → 처리 현황 → 나의 뱃지), 발표 자료.pdf p.12–14(유튜브 댓글 태그 → 뱃지·툴팁), p.17 ERD, p.18 API 명세, p.19 기술 스택, p.20 아키텍처.
- 사진: 발표 자료.pdf p.1 표지(맨 아래 「시즌톤 60팀」 줄 잘라냄), 데모영상.mp4 프레임(주소창·개발 표시 잘라냄), p.13 댓글(시연 계정 이름과 다른 사용자 댓글 지움), 정보 구조도.png 아래쪽 가지.
- 디고라로 이어짐: V/50_프로젝트/Digora/Digora/기획/디고라(Digora) 마스터 기획서.md §3.4 베리뱃지 연동.
