---
title: MAGNO
titleEn: MAGNO
order: 1
tier: featured
categories: ['ai-vision', 'live-service']
status: live
period: '2026.01 – 진행 중'
year: 2026
role: '대표 · 기획 · 개발'
team: '3인 팀'
oneLiner: '평면도 이미지 한 장을 3D 건물 데이터로 바꾸고 피난까지 잇는 서비스'
problem: '기존 건물은 BIM이 없고 종이·이미지 도면만 남아, 피난 계획을 세우려면 층마다 손으로 다시 그려야 한다.'
approach: '벽·창·문·계단실을 찾는 모델을 직접 학습하고, 벽을 벡터로 바꾼 뒤 계단실로 층을 이어 한 건물로 쌓는다.'
result: 'magno.kr에 도면을 올리면 3D 모델과 IFC 파일이 나오고, 같은 모델 위에서 화재 피난을 계산한다.'

facts:
  - value: '2026.05.25'
    label: 'magno.kr 운영 시작'
    source: 'V/50_프로젝트/MAGNO/MAGNO 프로젝트 개요.md (판본 연혁: magno_kr_ver0 운영 서비스 2026-05-25~)'
  - value: '0.92'
    label: '벽 인식 정확도 (자체 모델 DH2 검증 IoU)'
    source: 'D/Project_Magno/발표자료모음/2026_창의적종합설계/2026_컨소시엄_창의적종합설계_전국경진대회/2026_성균관대_컨소시엄_창의적종합설계_경진대회/제출서류/참가신청서류_및_보고서/경희대학교_매그노_과제보고서.pdf (표 2, 벽체 0.9175) + D/Project_Magno/발표자료모음/2026년 제3회 융합과 혁신 학부연구생 학술제/06_제출본/MAGNO_2페이지_2026-09-19/미리보기_1페이지.png (F04-A, DH2 91.75%)'
  - value: '153'
    label: 'magno.kr 저장소 커밋 (2026.10.30까지)'
    source: 'V/50_프로젝트/MAGNO/MAGNO 프로젝트 개요.md (magno_kr_ver0 커밋 f01410064c12, 2026-10-30, 커밋 153개)'

versions:
  - name: 'ver0'
    date: '2026.02'
    note: 'DeepLabV3+ 벽 인식과 LLM 에이전트 4개로 만든 첫 판'
  - name: 'ver1'
    date: '2026.03'
    note: '벽 추출부터 master JSON까지 6단계로 나눈 파이프라인'
  - name: 'magno.kr'
    date: '2026.05.25'
    note: '웹 서비스 공개. 벽 중심 매스 모델(문·계단은 다음 판)'
  - name: 'landing v1.3'
    date: '2026.06'
    note: '도면이 3D가 되는 과정을 보여 주는 랜딩 페이지'
  - name: 'ver1.3 – 1.5'
    date: '2026.07 – 10'
    note: '자체 모델 DH2와 계단실 모델로 7단계 파이프라인'
  - name: 'verA1'
    date: '2026.09.21'
    note: '프런티어 LLM이 도면을 읽고 master JSON을 쓰는 판'
  - name: 'Evac'
    date: '2026.10.13'
    note: '화재·과밀집 피난 시뮬레이터 애드온'
  - name: 'verA2'
    date: '2026.10.20'
    note: '층마다 에이전트 세션이 읽고 고치는 판. 결과는 검토용 초안'

stack: ['Python', 'PyTorch', 'DeepLabV3+', 'OpenCV', 'scikit-image', 'FastAPI', 'React', 'TypeScript', 'Three.js', 'Wasp', 'Tailwind CSS', 'Supabase', 'Railway', 'Gemini API', 'OpenAI API']
tools: ['Revit', 'pyRevit', 'IFC', 'Pathfinder']
links:
  - label: 'magno.kr'
    href: 'https://magno.kr'

cover: ../../assets/photos/magno/cover-khueng-paper-plan-to-3d.webp
coverAlt: '경희대 공대 종이 도면(오른쪽)과 MAGNO가 세운 2개 층 3D 모델(왼쪽)이 한 화면에 나란히 있는 magno.kr 결과 화면'

gallery:
  - src: ../../assets/photos/magno/input-namsan-1f-plan.webp
    alt: '남산 건물 지상 1층 평면도 원본. 표제란은 잘라냄'
    caption: '입력으로 쓴 남산 건물 1층 평면도 이미지'
    kind: document
  - src: ../../assets/photos/magno/ver0-namsan-wall-mask.webp
    alt: '검은 바탕에 벽만 흰색으로 남긴 남산 1층 벽 마스크'
    caption: 'ver0이 도면에서 벽만 뽑아낸 마스크'
    kind: diagram
  - src: ../../assets/photos/magno/ver0-namsan-distance-transform.webp
    alt: '남산 1층 벽 마스크를 거리 변환해 벽 중심이 밝게 보이는 파란 지도'
    caption: '벽 두께를 재려고 ver0에서 쓴 거리 변환'
    kind: diagram
  - src: ../../assets/photos/magno/dh2-namsan-wall-window.webp
    alt: '남산 1층 평면도 위에 벽은 빨강, 창은 주황으로 칠한 인식 결과'
    caption: 'DH2가 찾은 벽(빨강)과 창(주황)'
    kind: diagram
  - src: ../../assets/photos/magno/dh2-namsan-channels.webp
    alt: '검은 바탕에 벽은 파랑, 창은 분홍으로 나뉜 채널별 인식 결과'
    caption: '벽과 창을 다른 채널로 나눠 인식'
    kind: diagram
  - src: ../../assets/photos/magno/gyeoltrack-namsan-pieces.webp
    alt: '도면 위에서 벽 영역이 색색의 직사각형 조각으로 나뉜 모습'
    caption: '결·트랙 분해법으로 벽 얼룩을 벽 조각으로 나눈다'
    kind: diagram
  - src: ../../assets/photos/magno/stair-detection-namsan.webp
    alt: '남산 1층 평면도에서 계단실 두 곳이 빨갛게 표시된 인식 결과'
    caption: '위아래 층을 잇는 기준이 되는 계단실 인식'
    kind: diagram
  - src: ../../assets/photos/magno/dh2-iou-curve.webp
    alt: 'DH2 학습 동안 벽·창·문 채널별 검증 IoU가 0.85~0.92 사이로 오르는 선 그래프'
    caption: 'DH2 검증 IoU는 33 epoch에서 가장 높다'
    kind: diagram
  - src: ../../assets/photos/magno/ver0-viewer-floor-inputs.webp
    alt: '층별 master JSON 파일 네 개를 올려 둔 ver0 뷰어 입력 화면'
    caption: 'ver0 뷰어에 층마다 master JSON을 올린다'
    kind: screen
  - src: ../../assets/photos/magno/ver0-viewer-digeut-3d.webp
    alt: 'ver0 뷰어에서 여러 층으로 쌓아 올린 주택 3D 모델과 오른쪽 층 목록'
    caption: 'ver0 뷰어에서 층을 쌓아 올린 주택'
    kind: screen
  - src: ../../assets/photos/magno/render-digeut-pilotis.webp
    alt: '1층이 기둥으로 비어 있는 2층 필로티 주택을 3D로 세운 결과'
    caption: '필로티 주택을 3D로 세운 결과'
    kind: render
  - src: ../../assets/photos/magno/render-namsan-stairs.webp
    alt: '남산 건물의 여러 층이 청록색 계단실로 이어진 3D 모델'
    caption: '남산 건물의 층을 계단실(청록)로 잇는다'
    kind: render
  - src: ../../assets/photos/magno/render-khueng-stairs.webp
    alt: '경희대 공대 두 층을 띄워 놓고 계단으로 이은 3D 모델'
    caption: '경희대 공대 두 층을 계단으로 이은 모델'
    kind: render
  - src: ../../assets/photos/magno/render-khueng-floors-spread.webp
    alt: '어두운 바탕 위에 경희대 공대 두 층을 위아래로 벌려 놓은 3D 모델'
    caption: '경희대 공대 두 층을 벌려서 본 모습'
    kind: render
  - src: ../../assets/photos/magno/landing-v13-hero.webp
    alt: 'MAGNO 로고와 "도면이, 건물이 됩니다." 문구가 있는 랜딩 페이지 첫 화면'
    caption: '랜딩 페이지 v1.3 첫 화면'
    kind: screen
  - src: ../../assets/photos/magno/landing-v13-showcase.webp
    alt: '경희대 공대 원도면과 3D 결과를 핸들로 넘겨 비교하는 랜딩 페이지 화면'
    caption: '원도면과 3D 결과를 핸들로 넘겨 비교'
    kind: screen
  - src: ../../assets/photos/magno/service-progress-khueng-paper.webp
    alt: '건물 그림 옆에 100%와 "건물이 완성됐어요"가 뜬 변환 진행 화면, 아래에 6단계 진행 표시'
    caption: '6단계를 지나 변환이 끝난 진행 화면(건물 그림은 연출)'
    kind: screen
  - src: ../../assets/photos/magno/service-viewer-namsan-paper.webp
    alt: '스캔한 남산 도면(오른쪽)과 문·계단이 들어간 3D 결과(왼쪽)를 함께 띄운 결과 화면'
    caption: '스캔 도면(오른쪽)과 3D 결과(왼쪽)를 함께 본다'
    kind: screen
  - src: ../../assets/photos/magno/service-viewer-cns-1f.webp
    alt: '성균관대 CNS센터 1층을 변환한 3D 모델과 문 종류별 개수가 보이는 결과 화면'
    caption: '대회장 성균관대 CNS센터 1층 변환 결과'
    kind: screen
  - src: ../../assets/photos/magno/export-revit-khueng.webp
    alt: 'Revit 3D 뷰에서 층 레벨과 함께 선으로 보이는 경희대 공대 모델'
    caption: '결과를 Revit으로 옮긴 경희대 공대 모델'
    kind: screen
  - src: ../../assets/photos/magno/export-pathfinder-khueng.webp
    alt: '피난 프로그램 Pathfinder에 불러온 경희대 공대 모델과 시뮬레이션 실행 창'
    caption: '같은 모델을 Pathfinder에 넣어 피난 계산'
    kind: screen
  - src: ../../assets/photos/magno/evac-gudeogi-5floors-990.webp
    alt: '5개 층 건물에 재실자 990명을 배치하고 화재 피난을 재생하는 시뮬레이터 화면'
    caption: '5개 층 990명 화재 피난 시뮬레이션'
    kind: screen
  - src: ../../assets/photos/magno/evac-cns-obstacles.webp
    alt: '피난 시뮬레이터에서 책상·테이블 같은 장애물을 바닥에 놓는 설정 화면'
    caption: '책상·테이블을 놓아 실제 공간처럼 꾸민다'
    kind: screen
  - src: ../../assets/photos/magno/evac-cns-crowd-fire.webp
    alt: '불이 난 실내에서 노인·임산부·어린이 표식을 단 사람들이 출구로 움직이는 장면'
    caption: '불을 피해 움직이는 재실자와 피난약자 표식'
    kind: screen
  - src: ../../assets/photos/magno/evac-khueng-2000-results.webp
    alt: '경희대 공대 2,000명 피난 결과 패널. 총 시간, 출구별 인원, 유형별 시간, 병목 문 목록'
    caption: '경희대 공대 2,000명 피난의 출구별 인원과 병목 문'
    kind: screen
  - src: ../../assets/photos/magno/poster-symposium-2026.webp
    alt: '2026 융합과 혁신 학부연구생 학술제 MAGNO 포스터 윗부분. 제목, 저자, 단계별 산출물'
    caption: '2026 학부연구생 학술제 포스터'
    kind: document
  - src: ../../assets/photos/magno/team-miseok-award.webp
    alt: '미석전 현수막 앞에서 상장과 꽃다발을 든 매그노 팀 세 사람'
    caption: '미석전 개막 행사에서 상장을 든 매그노 팀'
    kind: photo

clips:
  - src: /clips/magno/clip-convert-progress.mp4
    poster: ../../assets/photos/magno/clip-convert-progress-poster.webp
    label: '변환 진행 화면 (건물 그림은 진행 연출)'
    alt: '진행률이 59%에서 100%로 오르는 동안 공사 중인 건물 그림이 완성되고 「건물이 완성됐어요」가 뜨는 변환 진행 화면'
    seconds: 10
  - src: /clips/magno/clip-viewer-museum.mp4
    poster: ../../assets/photos/magno/clip-viewer-museum-poster.webp
    label: '서예박물관 2개 층을 3D 뷰어로 확인'
    alt: '오른쪽에 원도면을 띄운 채 서예박물관 3D 모델을 돌려 보고, 두 층을 벌려 계단으로 이어진 모습을 보는 뷰어 화면'
    seconds: 9
  - src: /clips/magno/clip-evac-museum.mp4
    poster: ../../assets/photos/magno/clip-evac-museum-poster.webp
    label: '서예박물관 2층 화재 피난 시뮬레이션'
    alt: '서예박물관 2층에서 불길 표시를 피해 재실자들이 계단 쪽으로 줄지어 움직이는 피난 시뮬레이션'
    seconds: 9
  - src: /clips/magno/clip-viewer-gudeogi-5floors.mp4
    poster: ../../assets/photos/magno/clip-viewer-gudeogi-5floors-poster.webp
    label: '5개 층 건물을 층별로 펼쳐 보기'
    alt: '5개 층 건물 3D 모델을 층 사이를 벌려 펼치고 계단실로 이어진 층을 둘러보는 장면'
    seconds: 9

motion: magno

needsConfirm:
  - '팀 사진 속 대상 상장은 어떤 상인가요? 미석전 스마트건설부문 대상인지, 교내 창의적종합설계 경진대회 대상인지 알려 주세요. 지금 캡션은 상 이름 없이 적었습니다.'
  - 'AmpliFY 대비 "문 검출 1.5배, 벽 오차 40% 앞섬"(본선 대본)은 근거 표를 확인하지 못해 싣지 않았습니다. 경쟁사 이름을 넣은 비교를 실어도 되나요?'
  - 'magno.kr 운영 시작일 2026-05-25는 볼트 판본 연혁 기준입니다. 실제 첫 공개 배포일이 맞나요?'
  - '서예박물관 시연 영상(유튜브 일부 공개 https://youtu.be/esQX_BOlo_Y)을 링크로 넣을까요? 원본 영상에는 다른 사람 이메일이 보이는 헤더와 구글 로그인 화면이 있어, 클립은 그 부분을 잘라 냈습니다.'
---
