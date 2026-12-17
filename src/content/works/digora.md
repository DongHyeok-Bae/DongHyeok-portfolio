---
title:
  ko: '디고라'
  en: 'Digora'
order: 10
nature: product
status: stopped
start: '2025.09'
end: '2026.01'
role:
  ko: '대표 · 서비스 기획·개발'
  en: 'Founder; service planning and development'
oneLiner:
  ko: '검증된 익명으로 두 선택지에 투표하고, 결과를 성별·연령대별로 나눠 보는 소셜 폴링 웹 서비스.'
  en: 'Social polling web service: vote between two options under verified anonymity and see results split by gender and age.'
problem:
  ko: '전화 여론조사는 응답률이 낮고 비용이 큰 방식. 온라인 익명 의견은 쓴 사람의 배경을 알 수 없는 상태.'
  en: 'Phone polls get few answers and cost a lot; anonymous opinions online say nothing about who wrote them.'
approach:
  ko: '카카오 로그인으로 1인 1표, 첫 로그인 때 받은 성별·연령대는 결과 집계에만 사용. 댓글은 익명, 고른 인증 뱃지만 표시.'
  en: 'One vote per Kakao account; gender and age, asked once, only split the results. Comments stay anonymous and show just the badges the writer picks.'
result:
  ko: '로그인·투표·결과 분석 화면을 digora.kr에 올려 투표 4건 진행(2025.11–2026.01). 이후 중단.'
  en: 'Login, voting and result analysis went live on digora.kr; four polls ran from Nov 2025 to Jan 2026, then the service stopped.'
facts:
  - value: '7'
    label:
      ko: '결과 화면의 분석 차트'
      en: 'Analysis charts on the results page'
    source: 'V/30_생활/지원·수상·자격/포트폴리오 사진/Digora/digora_resultPage.png (최종 득표율·그룹별 지지율 분포·성별/연령별 지지 성향·시간대별 투표 추이·투표 분포·연령대별 투표 현황·성별 투표 현황)'
  - value: '9'
    label:
      ko: '기능명세서 v1.1에 정의한 기능'
      en: 'Features defined in spec v1.1'
    source: 'V/50_프로젝트/Digora/Digora/기획/Digora_ver0 MVP 기능명세서.md (USR-01·02, VTE-01~03, CMT-01·02, ADM-01·02)'
  - value: '1'
    label:
      ko: '기능명세서 기준 카카오 계정당 투표 수'
      en: 'Votes per Kakao account, by the spec'
    source: 'V/50_프로젝트/Digora/Digora/기획/Digora_ver0 MVP 기능명세서.md (VTE-02 중복 투표 방지); V/50_프로젝트/Digora/Digora/기획/디고라(Digora) 마스터 기획서.md (3.1 계정당 1회)'
  - value: '4'
    label:
      ko: 'digora.kr에서 마감한 투표'
      en: 'Polls closed on digora.kr'
    source: 'V/30_생활/지원·수상·자격/포트폴리오 사진/Digora/digora_landingPage.png ([마감] 4건); 같은 폴더 digora_resultPage.png (투표 기록 2025-11-03~2026-01-07); V/60_사업/4_MAGNO(매그노)/00_회사공통/회계·세무/세금 신고/2025-2기_부가세_기한후신고_검토.md (digora.kr 도메인·호스팅)'
versions:
  - name: 'ver0'
    date: '2025.09.14'
    note:
      ko: 'Next.js 앱 생성, 투표 카드와 임시 데이터'
      en: 'Next.js app with poll cards and mock data'
  - name: 'UI drafts'
    date: '2025.09.16'
    note:
      ko: '첫 화면 3안과 투표 상세 화면 시안(Lovable)'
      en: 'Three landing drafts and a poll page draft (Lovable)'
  - name: 'Spec v1.1'
    date: '2025.09.23'
    note:
      ko: '기능 9개, API 9개, 정보 구조도·유저 플로우'
      en: 'Nine features, nine APIs, sitemap and user flow'
  - name: 'Logo v3'
    date: '2025.09.23'
    note:
      ko: '기둥 두 개를 넣은 한글 로고'
      en: 'Korean logo with two columns'
  - name: 'Results v1'
    date: '2025.10.07'
    note:
      ko: '로그인 상태 투표, 100% 누적·인구 피라미드 차트'
      en: 'Signed-in voting; 100% stacked and pyramid charts'
  - name: 'Brand'
    date: '2025.11.02'
    note:
      ko: '영문 글자 로고와 앱 아이콘'
      en: 'English wordmark and app icon'
  - name: 'Results v2'
    date: '2025.11.03'
    note:
      ko: '100칸 격자·연령대 막대·성별×연령 성향 등 차트 7종'
      en: 'Seven charts incl. 100-cell grid and gender-by-age bars'
  - name: 'digora.kr'
    date: '2026.01.07'
    note:
      ko: '투표 4건 진행, 마지막 투표 기록'
      en: 'Four polls run; last recorded vote'
stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Kakao Login']
tools: ['Lovable']
cover: ../../assets/photos/digora/badge-comments.webp
coverAlt:
  ko: '「30대 남성 · 회사원」「40대 여성 · 교사」처럼 이름 자리에 뱃지가 붙은 익명 댓글과 답글 목록. 투표 후 댓글을 쓸 수 있다는 안내. 댓글 내용은 흐리게 가림'
  en: 'Anonymous comments and replies labelled with badges such as "30s male · office worker" and "40s female · teacher", under a note that commenting opens after voting; comment text blurred'
gallery:
  - src: ../../assets/photos/digora/veribadge-income-upload.webp
    alt:
      ko: '베리뱃지 인증센터의 소득 증명서 올리기 화면. 홈택스 소득금액증명원만 인정, 주민등록번호 뒷자리 가리기, 서류는 인증 뒤 파기하고 소득 구간만 저장한다는 안내와 파일 올리기 칸'
      en: 'VeriBadge upload page for an income certificate: only the tax-office certificate is accepted, ID digits must be masked, and the file is deleted after checking so only the income band is kept'
    caption:
      ko: '베리뱃지 연동 인증 화면'
      en: 'VeriBadge sign-in, integrated'
    kind: screen
    device: browser
  - src: ../../assets/photos/digora/logo-columns.webp
    alt:
      ko: '보라색 한글 「디고라」 글자 사이에 신전 기둥 두 개가 서고 아래에 바닥선이 있는 로고'
      en: 'Purple Korean "Digora" logo with two temple columns between the letters and a base line below'
    caption:
      ko: '한글 로고 ver.3(2025.09)'
      en: 'Korean logo v3 (Sep 2025)'
    kind: render
  - src: ../../assets/photos/digora/result-v1-age-pyramid.webp
    alt:
      ko: '첫 결과 화면의 연령대별 100% 누적 막대와 연령대별 인구 피라미드 차트. 마우스를 올린 60대 이상 막대에 표 수가 뜬 상태'
      en: 'First results screen: 100% stacked bars by age and an age pyramid, with a tooltip showing vote counts for the 60+ bar'
    caption:
      ko: '첫 결과 화면(2025.10): 100% 누적 · 인구 피라미드'
      en: 'First results screen (Oct 2025): stacked bars, pyramid'
    kind: screen
  - src: ../../assets/photos/digora/logo-wordmark.webp
    alt:
      ko: '보라색 Digora 글자 로고. g와 o 위에 두 사람이 손을 내미는 모양'
      en: 'Purple Digora wordmark; two figures reach out above the g and o'
    caption:
      ko: '영문 글자 로고(2025.11)'
      en: 'English wordmark (Nov 2025)'
    kind: render
source: 'V/50_프로젝트/Digora/Digora 프로젝트 개요.md; V/50_프로젝트/Digora/Digora/기획/디고라(Digora) 마스터 기획서.md; V/50_프로젝트/Digora/Digora/기획/Digora_ver0 MVP 기능명세서.md; V/50_프로젝트/Digora/Digora/기획/Digora_ver0 API 명세서.md; V/50_프로젝트/Digora/Digora/기획/Digora_ver0 정보 구조도.md; V/50_프로젝트/Digora/Digora/기획/통계 결과 페이지 상세 설정집.md; V/50_프로젝트/Digora/Digora/digora_ver0/digora21/package.json; V/50_프로젝트/Digora/Digora/UIUX/ (2025-09-16, Lovable 배지); V/50_프로젝트/Digora/Digora/기획/투표결과페이지.png (2025-10-07); V/60_사업/3_디고라/디고라 사업 개요.md; V/60_사업/3_디고라/사업개발/디고라 사업계획서.md; V/60_사업/3_디고라/사업개발/2025_안동시 창업경진대회/팀명_디고라_최종.pdf 4쪽(뱃지 댓글 화면), 3쪽(베리뱃지 인증 화면); V/60_사업/3_디고라/운영/마케팅/피드1(소개)/사진/투표결과 분석 사진.png (가상 데이터, 2025-11-03); V/30_생활/지원·수상·자격/포트폴리오 사진/Digora/; V/30_생활/지원·수상·자격/자기소개서 모음/2026_Pre-SKALA 지원 자기소개서.md (톡센세·디고라·베리뱃지 기획·개발)'
needsConfirm:
  - 'digora.kr에서 돌던 판본의 코드는 볼트에 없습니다(볼트에는 2025-09-14 Next.js ver0만). 스택은 ver0과 화면의 카카오 로그인 기준으로 적었습니다. 운영판 스택(호스팅·DB 등)을 알려 주세요.'
  - '팀 표기를 뺐습니다. 공모 신청서의 팀 인원이 2인(2025-09-30)과 3인(2025-10-01)으로 다릅니다. 역할은 자기소개서의 「기획·개발」을 따랐습니다. 팀원과 나눈 역할을 알려 주세요.'
  - '운영판 첫 화면에 「누적 클릭수」가 보입니다. 1인 1표 설계가 운영 중 바뀌었는지 확인해 주세요. 지금 글은 기능명세서 설계(1인 1표)로 적었습니다.'
  - 'digora.kr 링크는 넣지 않았습니다(정치 주제 투표가 보일 수 있음). 지금도 열리는지, 링크를 넣을지 정해 주세요.'
  - '뱃지 댓글 화면은 2025-09-30 공모 신청서에 실린 예시 데이터 화면입니다. 운영판에서 뱃지 댓글이 실제로 돌았는지는 확인 안 됨. 댓글 본문(가상 후보 이야기)은 흐렸습니다.'
  - '베리뱃지 인증 화면(veribadge.vercel.app, 주소창 잘라냄)을 「베리뱃지 연동 인증 화면」으로 디고라 갤러리에 넣었습니다(디고라 사업계획서 3쪽). 베리뱃지 쪽 설명과 겹치면 빼겠습니다. 소득 GOLD 뱃지 화면은 넣지 않았습니다.'
  - '마케팅 폴더의 가상 데이터 결과 화면(2025-11-03, result-sample-overview·trend·age-gender)은 가상 후보 투표(「최종 득표율」「그룹별 지지율 분포」「성별/연령별 지지 성향」)라 정치 주제로 읽혀 표지·갤러리에서 뺐습니다(파일은 남김). 첫 결과 화면(2025-10-07)은 제목이 중립(「연령대별 투표 현황」「연령대별 인구 피라미드」)이라 한 장만 남겼습니다. 막대가 파랑·빨강이라 빼는 편이 낫다면 알려 주세요.'
  - '창업 공모 2건(2025-09·10, 미수상)은 이름을 싣지 않았습니다. 첫 이름(2025-09-14 기획서 제목)도 정치 주제라 싣지 않았습니다.'
  - '.gemini/settings.json이 있어 Gemini CLI를 쓴 것으로 보이나 도구 목록에는 넣지 않았습니다.'
---
