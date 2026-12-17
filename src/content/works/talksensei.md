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
  ko: '썸에서 연인으로 가는 대화를 돕는 카톡·DM 답장 추천 서비스. 대화 캡처와 상대 정보로 답장 후보 5개 추천.'
  en: 'KakaoTalk and DM reply suggestions, from crush to couple: five replies from a chat screenshot, tuned to the other person.'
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
      ko: '2025.12 관리자 통계 기준 누적 사용자'
      en: 'Total users in the Dec 2025 admin stats'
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
      ko: '시범판부터 ver1까지 판본'
      en: 'Versions from the pilot to ver1'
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
      en: 'Payments added through PortOne'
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
  - src: ../../assets/photos/talksensei/landing-slogan.webp
    alt:
      ko: '톡센세 첫 화면. 「언제까지 썸남,썸녀 답장을 알림창으로 훔쳐볼꺼야?!」 문구, 카카오·구글·이메일 로그인 버튼, 흐리게 처리한 사진 세 장'
      en: 'TalkSensei start screen with the line "How long will you peek at their reply in the notification bar?!", Kakao, Google and e-mail sign-in buttons, and three blurred photos'
    caption:
      ko: '첫 화면(2026.02)'
      en: 'Start screen (Feb 2026)'
    kind: screen
    device: phone
  - src: ../../assets/photos/talksensei/extra-info.webp
    alt:
      ko: '「딱 한 단계만 더!」 가입 뒤 이름·생년월일·성별을 받는 추가 정보 화면. 이름 칸은 흐리게 처리'
      en: '"Just one more step!" screen asking for name, date of birth and gender after sign-up; the name field is blurred'
    caption:
      ko: '가입 뒤 추가 정보 입력'
      en: 'Extra details after sign-up'
    kind: screen
  - src: ../../assets/photos/talksensei/main-start.webp
    alt:
      ko: '「썸남,썸녀 정보를 입력해줘」 머리말과 메신저 대화 캡처 올리기 버튼, 위쪽 화살표가 있는 메인 화면'
      en: 'Main screen headed "Tell me about your crush", with an upload-chat-screenshot button and an upward arrow'
    caption:
      ko: '상대 정보와 대화 캡처로 시작'
      en: 'Start with the other person and a chat screenshot'
    kind: screen
    device: phone
  - src: ../../assets/photos/talksensei/partner-pick.webp
    alt:
      ko: '저장한 대화 상대 두 명 가운데 하나를 고르는 「대화 상대 선택」 창과 「새 상대 추가하기」 버튼. 이름은 흐리게 처리'
      en: '"Choose who you are talking to" dialog with two saved people and an "Add someone new" button; names blurred'
    caption:
      ko: '대화 상대 선택'
      en: 'Choosing who you are talking to'
    kind: screen
    device: phone
  - src: ../../assets/photos/talksensei/partner-settings.webp
    alt:
      ko: '대화 상대의 이름, 성별, 언어(한·영·일), 특징 해시태그를 적는 「정보 수정」 창. 이름은 흐리게 처리'
      en: '"Edit details" dialog for the other person: name, gender, language (KO/EN/JA) and trait hashtags; name blurred'
    caption:
      ko: '상대의 성별·언어·특징 입력'
      en: 'Their gender, language and traits'
    kind: screen
    device: phone
  - src: ../../assets/photos/talksensei/replies-suggested.webp
    alt:
      ko: '상대 메시지 아래 「톡센세의 답변 추천」으로 답장 후보가 나온 대화 화면과 「답변을 추천해줘!」 버튼'
      en: 'Chat screen with reply options under "TalkSensei suggests" and the "Suggest a reply!" button'
    caption:
      ko: '대화 아래 답장 후보 추천'
      en: 'Reply options under the chat'
    kind: screen
    device: phone
  - src: ../../assets/photos/talksensei/banner-slogan.webp
    alt:
      ko: '「언제까지 썸녀 답장 알림창으로 훔쳐볼꺼야?!」 문구, 휴대폰 화면 두 개, 톡센세 로고와 서비스 소개가 든 가로 배너'
      en: 'Wide banner with the line "How long will you peek at her reply in the notification bar?!", two phone screens, the TalkSensei logo and a one-line description'
    caption:
      ko: '서비스 소개 배너'
      en: 'Service banner'
    kind: render
  - src: ../../assets/photos/talksensei/insta-feed-ver8.webp
    alt:
      ko: '「썸남 카톡 알림 뜰 때 나만 이러는 거 아니지...?」 문구와 알림 센터 화면이 든 인스타그램 카드뉴스 첫 장'
      en: 'First card of an Instagram post: "Is it just me when his KakaoTalk alert pops up...?" over a notification-centre screen'
    caption:
      ko: '인스타그램 카드뉴스(2025.09)'
      en: 'Instagram card (Sep 2025)'
    kind: render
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
films: ['talksensei', 'talksensei-reel-1', 'talksensei-reel-2', 'talksensei-reel-3']
motion: talksensei
source: 'V/50_프로젝트/톡센세/톡센세 프로젝트 개요.md; V/50_프로젝트/톡센세/project_TalkSensei/TalkSensei/talksensei_ver1/PROJECT_TALKSENSEI_OVERVIEW.md; V/50_프로젝트/톡센세/project_TalkSensei/operation 톡센세.txt (2025-01-10 출범 메모); V/60_사업/2_톡센세/운영/마케팅/톡센세 블로그/streamlit 구현/톡센세 화면 손그림 스케치.jpg; V/50_프로젝트/톡센세/talksensei_ver0/제작과정사진/최종 ui 250510.png; 2026-12-17 화면 추가: V/30_생활/지원·수상·자격/포트폴리오 사진/톡센세/talksensei_landingPage.png (2026-02-26), 2025-09-18 상대방 상세 설정.jpg, 2025-09-18 답변을 추천해줘 버튼 사용.jpg, talksensei_ver1 데모 영상.mp4 (2025-09-22, 33초 프레임); V/50_프로젝트/톡센세/project_TalkSensei/TalkSensei/talksensei_ver1/사진/추가정보입력페이지.JPG (2026-01-09); V/50_프로젝트/톡센세/발표자료모음/2025-09_AI·SW 융합 프로젝트페스티벌/판넬 제작(폼보드)/사진/메인페이지.jpg (2025-09-18); 같은 발표자료모음/2025-09_AI·SW 융합 프로젝트페스티벌/톡센세 대문 ver.AI.SW 융합 프로젝트 페스티벌.png; V/60_사업/2_톡센세/운영/마케팅/톡센세 인스타그램/톡센세 인스타 ver.8/피드_ver_8/001.png; 문구: ver1_frontend/src/pages/Onboarding.jsx (슬라이드 5)'
needsConfirm:
  - '상태를 「운영 중」으로 두었습니다. talksensei.com은 2026-12-16에 응답했지만 코드는 2026-02-17 뒤로 바뀌지 않았습니다.'
  - '인스타그램 조회 505,080회·42만 회 캡처와 채택률 2.9%, 파인튜닝 「30만 자」 문구는 싣지 않았습니다.'
  - '관리자 토큰·비용 화면(사용자 이름·IP 표가 보일 수 있음)은 갤러리에서 뺐습니다.'
  - '첫 화면 캡처(2026.02)의 커플 사진 세 장(상업용 이용 허락 사진)과 「틴더 매칭에서 1일차까지 (이*희 님)」 후기 문구는 흐리게 가렸습니다. 근거 없는 후기라 싣지 않습니다.'
  - '대화 상대 이름(아영이·은별 등 시험용 별명)과 추가 정보 화면의 이름 칸은 흐리게 처리했습니다. 2025-09 캡처·데모의 대화 내용이 시험용인지 확인이 필요합니다.'
  - '릴스 루프 3편(talksensei-reel-1~3)은 src/data/films/에 있으나 content.config.ts의 filmId 목록에 없어 films 칸에 넣지 못했습니다.'
---
