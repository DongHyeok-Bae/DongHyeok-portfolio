---
title:
  ko: '톡센세'
  en: 'TalkSensei'
order: 4
nature: product
status: done
start: '2025.01'
end: '2026.02'
role:
  ko: '1인 기획 · 개발 · 운영'
  en: 'Solo: planning, development, operations'
oneLiner:
  ko: '대화 캡처를 올리면 상대 정보를 반영해 답장 후보 5개를 추천하는 웹 서비스.'
  en: 'Upload a chat screenshot and get five reply suggestions tuned to the other person.'
problem:
  ko: '연애 초기 메신저 대화에서 답장을 고르는 고민.'
  en: 'Deciding how to reply in early-stage dating chats.'
approach:
  ko: '캡처를 OCR로 읽고 상대의 성별·언어(한·영·일)·특징을 반영해 여러 AI 모델로 답장 생성. 관리자 화면에서 모델·프롬프트 전환.'
  en: 'OCR reads the screenshot; gender, language (KO/EN/JA) and traits shape replies from several AI models, switchable in an admin page.'
result:
  ko: '혼자 기획·개발·운영. 누적 사용자 1,822명, 처리 토큰 31,297,615개(2025.12 관리자 통계).'
  en: 'Planned, built and run solo: 1,822 users and 31,297,615 tokens processed (admin stats, Dec 2025).'
facts:
  - value: '1,822'
    label:
      ko: '누적 사용자(2025.12 관리자 통계)'
      en: 'Total users (admin stats, Dec 2025)'
    source: 'V/50_프로젝트/톡센세/project_TalkSensei/TalkSensei/talksensei_ver1/PROJECT_TALKSENSEI_OVERVIEW.md; V/30_생활/지원·수상·자격/포트폴리오 사진/톡센세/관리자 페이지_사용량 통계 ver after 251208.png'
  - value: '31,297,615'
    label:
      ko: '처리한 토큰'
      en: 'Tokens processed'
    source: 'V/50_프로젝트/톡센세/project_TalkSensei/TalkSensei/talksensei_ver1/PROJECT_TALKSENSEI_OVERVIEW.md; 같은 폴더 사진/관리자 페이지-토큰사용량 after 251208.JPG'
  - value: '5'
    label:
      ko: '한 번에 추천하는 답장 후보'
      en: 'Reply options per request'
    source: 'V/50_프로젝트/톡센세/project_TalkSensei/TalkSensei/talksensei_ver1/PROJECT_TALKSENSEI_OVERVIEW.md (개인화된 답변 5개)'
  - value: '3'
    label:
      ko: '판본(시범판 → ver0 → ver1)'
      en: 'Versions: pilot, ver0, ver1'
    source: 'V/50_프로젝트/톡센세/톡센세 프로젝트 개요.md (판본 연혁)'
versions:
  - name: '시범판'
    date: '2025.01'
    note:
      ko: 'GPTs·Streamlit 시범, 파인튜닝 시험'
      en: 'GPTs and Streamlit pilot; fine-tuning trial'
  - name: '손 스케치'
    date: '2025.02.01'
    note:
      ko: '화면 손그림과 와이어프레임'
      en: 'Hand-drawn screens and wireframes'
  - name: 'ver0'
    date: '2025.03.25'
    note:
      ko: 'React + Express, Netlify·Render 배포'
      en: 'React + Express, deployed on Netlify and Render'
  - name: 'ver1'
    date: '2025.07'
    note:
      ko: 'Vite·React 19, Supabase 인증·DB, 관리자 대시보드'
      en: 'Vite, React 19, Supabase auth and DB, admin dashboard'
  - name: '결제'
    date: '2025.10'
    note:
      ko: 'PortOne 결제 연동'
      en: 'Payments moved to PortOne'
  - name: '관리자 통계'
    date: '2025.12.08'
    note:
      ko: '사용량·토큰·비용을 한 화면에'
      en: 'Usage, tokens and cost on one screen'
  - name: '온보딩'
    date: '2026.01.10'
    note:
      ko: '첫 화면과 사용법 안내 개편'
      en: 'First screen and how-to guide redone'
stack: ['JavaScript', 'React', 'Vite', 'Node.js', 'Express', 'Supabase', 'PostgreSQL', 'OpenAI API', 'Claude API', 'Grok API', 'Chart.js', 'PortOne', 'Netlify', 'Render', 'Streamlit']
tools: ['Figma', 'Claude Code']
links:
  - label:
      ko: 'talksensei.com'
      en: 'talksensei.com'
    href: 'https://talksensei.com'
cover: ../../assets/photos/talksensei/mockup-reply-screen.webp
coverAlt:
  ko: '휴대폰 화면에 대화와 추천 답장이 함께 보이는 톡센세 목업'
  en: 'TalkSensei phone mockup showing a chat and suggested replies'
gallery:
  - src: ../../assets/photos/talksensei/sketch-ver250201.webp
    alt:
      ko: '종이에 연필로 그린 첫 화면 스케치. 상대 메시지·내 메시지 입력칸과 버튼 배치, 「Ver.250201.1」 표기'
      en: 'Pencil sketch of the first screen: input boxes for their message and mine, button layout, marked "Ver.250201.1"'
    caption:
      ko: '첫 화면 손 스케치(2025.02)'
      en: 'Hand sketch of the first screen (Feb 2025)'
    kind: diagram
  - src: ../../assets/photos/talksensei/wireframe-flow.webp
    alt:
      ko: '톡센세 화면 흐름을 화살표로 이은 와이어프레임'
      en: 'Wireframe of the TalkSensei screen flow joined by arrows'
    caption:
      ko: '화면 흐름 와이어프레임'
      en: 'Screen-flow wireframe'
    kind: diagram
  - src: ../../assets/photos/talksensei/ver0-first-screen.webp
    alt:
      ko: '어두운 배경의 초기 시범판 화면. 상대 메시지와 내 메시지를 입력하고 「톡센세에게 물어봐!」 버튼'
      en: 'Early dark pilot screen: fields for their message and mine, and an "Ask TalkSensei" button'
    caption:
      ko: '초기 시범판(ver.250201.1)'
      en: 'Early pilot (ver.250201.1)'
    kind: screen
    device: browser
  - src: ../../assets/photos/talksensei/ver0-ui-250510.webp
    alt:
      ko: '분홍 머리띠의 ver0 화면. 캡처한 대화 올리기 버튼, 대화 말풍선, 「답변을 추천해줘!」 버튼'
      en: 'ver0 screen with a pink header, an upload-chat button, chat bubbles and a "Suggest a reply" button'
    caption:
      ko: 'ver0 최종 화면(2025.05)'
      en: 'ver0 final screen (May 2025)'
    kind: screen
    device: phone
  - src: ../../assets/photos/talksensei/mockup-onboarding.webp
    alt:
      ko: '휴대폰에 띄운 톡센세 시작 화면 목업'
      en: 'Phone mockup of the TalkSensei start screen'
    caption:
      ko: 'ver1 시작 화면'
      en: 'ver1 start screen'
    kind: render
  - src: ../../assets/photos/talksensei/main-upload.webp
    alt:
      ko: '대화 캡처를 올리면 시작한다는 안내가 있는 톡센세 메인 화면'
      en: 'TalkSensei main screen prompting the user to upload a chat screenshot'
    caption:
      ko: '대화 캡처를 올리면 시작'
      en: 'Start by uploading a chat screenshot'
    kind: screen
    device: phone
  - src: ../../assets/photos/talksensei/how-to-modal.webp
    alt:
      ko: '톡센세 사용법을 세 단계로 설명하는 안내 창'
      en: 'How-to dialog explaining TalkSensei in three steps'
    caption:
      ko: '처음 온 사람을 위한 사용법 안내'
      en: 'How-to for first-time users'
    kind: screen
    device: phone
  - src: ../../assets/photos/talksensei/five-replies.webp
    alt:
      ko: '대화 아래에 추천 답장 여러 개가 펼쳐진 화면'
      en: 'Several suggested replies listed under the chat'
    caption:
      ko: '답장 후보를 한 번에 여러 개'
      en: 'Several reply options at once'
    kind: screen
    device: phone
  - src: ../../assets/photos/talksensei/buildup-reply.webp
    alt:
      ko: '고른 답장을 대화에 붙인 뒤 다음 답장을 다시 추천받는 화면'
      en: 'A chosen reply added to the chat, with the next reply being suggested'
    caption:
      ko: '고른 답장으로 대화를 이어 추천'
      en: 'Pick a reply and keep the chat going'
    kind: screen
    device: phone
  - src: ../../assets/photos/talksensei/admin-usage-stats.webp
    alt:
      ko: '누적 사용자 1,822명과 100일 활동 추이 그래프가 있는 관리자 화면'
      en: 'Admin page with 1,822 total users and a 100-day activity chart'
    caption:
      ko: '관리자 통계. 누적 사용자 1,822명'
      en: 'Admin stats: 1,822 users'
    kind: screen
    device: browser
  - src: ../../assets/photos/talksensei/insta-feed-ver1.webp
    alt:
      ko: '답장 고민을 다룬 인스타그램 카드뉴스 첫 장'
      en: 'First card of an Instagram post about reply worries'
    caption:
      ko: '서비스 홍보용 인스타그램 카드뉴스'
      en: 'Instagram card made for the service'
    kind: render
  - src: ../../assets/photos/talksensei/logo.webp
    alt:
      ko: '하트가 든 말풍선 두 개가 이어진 톡센세 로고'
      en: 'TalkSensei logo: two linked speech bubbles with hearts'
    caption:
      ko: '서비스 로고'
      en: 'Service logo'
    kind: render
clips:
  - src: /clips/talksensei/onboarding-flow.mp4
    poster: ../../assets/photos/talksensei/onboarding-flow-poster.webp
    label:
      ko: '시작 화면에서 캡처 올리기까지'
      en: 'From start screen to upload'
    alt:
      ko: '휴대폰에서 톡센세 시작 화면, 사용법 안내 창, 대화 캡처 올리기 화면으로 차례로 넘어가는 녹화'
      en: 'Phone recording moving from the start screen to the how-to dialog to the upload screen'
    seconds: 8.5
films: ['talksensei']
motion: talksensei
source: 'V/50_프로젝트/톡센세/톡센세 프로젝트 개요.md; V/50_프로젝트/톡센세/project_TalkSensei/TalkSensei/talksensei_ver1/PROJECT_TALKSENSEI_OVERVIEW.md; V/50_프로젝트/톡센세/project_TalkSensei/operation 톡센세.txt (2025-01-10 출범 메모); V/60_사업/2_톡센세/운영/마케팅/톡센세 블로그/streamlit 구현/톡센세 화면 손그림 스케치.jpg; V/50_프로젝트/톡센세/talksensei_ver0/제작과정사진/최종 ui 250510.png'
needsConfirm:
  - '상태를 「운영 중」으로 두었습니다. talksensei.com은 2026-12-16에 응답했지만 코드는 2026-02-17 뒤로 바뀌지 않았습니다.'
  - '인스타그램 조회 505,080회·42만 회 캡처와 채택률 2.9%, 파인튜닝 「30만 자」 문구는 싣지 않았습니다.'
  - '관리자 토큰·비용 화면(사용자 이름·IP 표가 보일 수 있음)은 갤러리에서 뺐습니다.'
---
