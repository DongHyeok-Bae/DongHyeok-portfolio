---
title: 톡센세
titleEn: TalkSensei
order: 5
tier: featured
categories: [live-service, ai-vision]
status: live
period: "2025.01 – 2026.02"
year: 2025
role: 1인 풀스택 개발·운영
oneLiner: 대화 캡처를 올리면 상대에 맞춘 답장 5개를 추천하는 AI 서비스
problem: 썸·연애 초기에 메신저 답장을 고민하며 알림창만 훔쳐보는 스트레스를 줄이고 싶었다.
approach: 대화 캡처를 읽고 상대의 성별·언어·특징을 반영해 여러 AI 모델로 답장 5개를 만든다.
result: 혼자 기획·개발·운영하며 누적 사용자 1,822명, 토큰 3,129만 개를 처리했다.
facts:
  - value: 1,822명
    label: 누적 사용자
    source: 'D/project_TalkSensei/TalkSensei/talksensei_ver1/PROJECT_TALKSENSEI_OVERVIEW.md'
  - value: 31,297,615
    label: 처리한 토큰
    source: 'D/project_TalkSensei/TalkSensei/talksensei_ver1/PROJECT_TALKSENSEI_OVERVIEW.md'
  - value: 2.9%
    label: 추천 답장 채택률
    source: 'D/project_TalkSensei/TalkSensei/talksensei_ver1/PROJECT_TALKSENSEI_OVERVIEW.md'
  - value: 505,080
    label: 인스타그램 조회 (2025.09.17 캡처)
    source: 'V/30_생활/이력·지원/포트폴리오 사진/톡센세/2025-09-17 광고 결과 - 조회수와 팔로워 비율.jpg'
versions:
  - name: GPTs·Streamlit 시범
    date: "2025.01"
    note: 파인튜닝과 Streamlit으로 첫 시험
  - name: ver0
    date: "2025.03"
    note: React + Express, 캡처 OCR
  - name: ver1
    date: "2025.07"
    note: Vite·React 19, Supabase 인증·DB, 관리자 대시보드
  - name: 결제 전환
    date: "2025.10"
    note: 토스페이먼츠에서 PortOne으로
  - name: 관리자 통계 개편
    date: "2025.12.08"
    note: 사용량·토큰·비용을 한 화면에
stack: [React, Vite, Node.js, Express, Supabase, PostgreSQL, OpenAI API, Claude API, Grok API, Chart.js, PortOne, Netlify, Render, Streamlit]
tools: []
links:
  - label: talksensei.com
    href: https://talksensei.com
cover: ../../assets/photos/talksensei/mockup-reply-screen.webp
coverAlt: 휴대폰 화면에 대화와 추천 답장이 함께 보이는 톡센세 목업
gallery:
  - src: ../../assets/photos/talksensei/mockup-onboarding.webp
    alt: 휴대폰에 띄운 톡센세 시작 화면 목업
    caption: "‘언제까지 알림창으로 훔쳐볼 거야?’로 여는 시작 화면"
    kind: render
  - src: ../../assets/photos/talksensei/main-upload.webp
    alt: 대화 캡처를 올리는 톡센세 메인 화면
    caption: 대화 캡처를 올리면 시작한다
    kind: screen
  - src: ../../assets/photos/talksensei/how-to-modal.webp
    alt: 톡센세 사용법을 세 단계로 설명하는 안내 창
    caption: 처음 온 사람을 위한 사용법 안내
    kind: screen
  - src: ../../assets/photos/talksensei/five-replies.webp
    alt: 대화 아래에 추천 답장 여러 개가 펼쳐진 화면
    caption: 답장 후보를 한 번에 여러 개 받는다
    kind: screen
  - src: ../../assets/photos/talksensei/buildup-reply.webp
    alt: 고른 답장을 이어 붙여 대화를 쌓아 가는 화면
    caption: 고른 답장으로 대화를 이어 간다
    kind: screen
  - src: ../../assets/photos/talksensei/admin-usage-stats.webp
    alt: 누적 사용자 1,822명과 100일 활동 추이 그래프가 있는 관리자 화면
    caption: 관리자 대시보드, 100일 활동 추이
    kind: screen
  - src: ../../assets/photos/talksensei/admin-token-cost.webp
    alt: AI 모델별 토큰 사용량과 비용을 정리한 관리자 화면
    caption: 모델별 토큰과 비용을 직접 본다
    kind: screen
  - src: ../../assets/photos/talksensei/reels-views-505080.webp
    alt: 인스타그램 조회 505,080회와 팔로워 비율 그래프
    caption: 인스타그램 조회 505,080회 (2025.09.17 캡처)
    kind: screen
  - src: ../../assets/photos/talksensei/reels-top-contents.webp
    alt: 대화 캡처 부분을 흐리게 가린 인스타그램 인기 콘텐츠 목록, 최고 42만 회
    caption: 가장 많이 본 릴스 42만 회
    kind: screen
  - src: ../../assets/photos/talksensei/insta-feed-ver1.webp
    alt: 답장 고민을 다룬 인스타그램 피드 첫 장
    caption: 직접 만든 인스타그램 피드 ver.1
    kind: render
  - src: ../../assets/photos/talksensei/insta-feed-ver6.webp
    alt: 카톡 알림 3초 안에 읽을지 정한다는 인스타그램 피드 첫 장
    caption: 판본마다 문구를 바꾼 피드 ver.6
    kind: render
  - src: ../../assets/photos/talksensei/wireframe-flow.webp
    alt: 톡센세 화면 흐름을 화살표로 이은 와이어프레임
    caption: 화면 흐름 와이어프레임
    kind: diagram
  - src: ../../assets/photos/talksensei/ver0-first-screen.webp
    alt: 어두운 배경의 초기 톡센세 시범 화면
    caption: 초기 시범판 (ver.250201.1)
    kind: screen
  - src: ../../assets/photos/talksensei/logo.webp
    alt: 하트가 든 말풍선 두 개가 이어진 톡센세 로고
    caption: 서비스 로고
    kind: render
clips:
  - src: /clips/talksensei/onboarding-flow.mp4
    poster: ../../assets/photos/talksensei/onboarding-flow-poster.webp
    label: 시작 화면부터 캡처 올리기까지
    alt: 휴대폰에서 톡센세 시작 화면, 사용법 안내 창, 대화 캡처 올리기 화면으로 차례로 넘어가는 녹화
    seconds: 8.5
motion: talksensei
needsConfirm:
  - 홈 카드 순서(order)는 지휘 세션에서 MAGNO 작업들과 맞춰 주세요. 지금은 5입니다(2200이 3).
---
