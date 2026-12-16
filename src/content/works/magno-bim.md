---
title:
  ko: 'MAGNO BIM'
  en: 'MAGNO BIM'
order: 1
nature: product
status: live
start: '2026.01'
end: now
role:
  ko: '대표 · 개발 총괄'
  en: 'Founder, development lead'
team:
  ko: '3인 팀'
  en: 'Team of three'
oneLiner:
  ko: '층별 평면도 이미지를 3D 모델과 IFC4 파일로 변환하고, 같은 모델에서 피난 계산.'
  en: 'Turns floor-plan images, one per storey, into a 3D model and an IFC4 file, then runs evacuation on the same model.'
problem:
  ko: '피난 분석에 쓰는 3D 모델을 종이·이미지 도면에서 층마다 손으로 다시 그리는 작업.'
  en: 'Evacuation models of existing buildings are redrawn by hand, floor by floor, from paper or image plans.'
approach:
  ko: 'AI가 층마다 도면을 판독해 벽·문·창·바닥판·계단을 기록하고, 계단실 위치로 층을 이어 한 건물로 조립.'
  en: 'AI interprets each floor plan and records walls, doors, windows, slabs and stairs; floors are joined at the stair cores into one building.'
result:
  ko: 'magno.kr 운영. 결과는 3D 뷰어·IFC4·품질 보고서로 제공하고, 사람이 검토할 초안으로 표시.'
  en: 'Live at magno.kr. Output is a 3D viewer, an IFC4 file and a quality report, marked as a draft for human review.'
facts:
  - value: '15'
    label:
      ko: '한 건물 최대 층수(verA2)'
      en: 'Max storeys per building (verA2)'
    source: 'V/50_프로젝트/MAGNO BIM/Project_Magno/MAGNO/magno_kr_ver0/문서/기획/master PRD.md §4.1 (건물 최대 층수 15층, 2026-11-29 기준)'
  - value: '17–40'
    label:
      ko: '2개 층 변환 실측 시간(분, 완료 6건)'
      en: 'Measured 2-storey conversion (min, 6 runs)'
    source: 'V/50_프로젝트/MAGNO BIM/Project_Magno/MAGNO/magno_kr_ver0/문서/기획/master PRD.md §4.1 (완료 6건 996~2368초)'
  - value: '2,000'
    label:
      ko: '피난 계산 최대 인원(명)'
      en: 'Max occupants per evacuation run'
    source: 'V/50_프로젝트/MAGNO BIM/발표자료모음/2026_창의적종합설계/2026_컨소시엄_창의적종합설계_전국경진대회/PM/전략/06_근거_자료.md (Evac 계산 시간 2026-10-16: 인원 상한 2,000명)'
  - value: '6'
    label:
      ko: '변환 엔진 판본(ARC1 → verA2)'
      en: 'Engine generations (ARC1 to verA2)'
    source: 'V/50_프로젝트/MAGNO BIM/발표자료모음/260715_KICT_BIM센터_기술세미나/00_자료분석/핵심_인사이트_및_표현리스크.md §3; V/50_프로젝트/MAGNO BIM/MAGNO BIM 프로젝트 개요.md (판본 연혁); magno_kr_ver0/문서/기록/보관/PM_원본/INDEX.md'
versions:
  - name: 'ARC1 · 2Dto3D'
    date: '2025.12'
    note:
      ko: 'LLM 에이전트가 도면을 단계별로 분석하는 첫 흐름'
      en: 'First flow: LLM agents analyse the plan step by step'
  - name: 'ver0'
    date: '2026.02'
    note:
      ko: 'DeepLabV3+ 분할 모델과 LLM 에이전트 4개 조합'
      en: 'DeepLabV3+ segmentation plus four LLM agents'
  - name: 'ver1'
    date: '2026.04'
    note:
      ko: '벽 추출부터 master JSON까지 6단계 파이프라인'
      en: 'Six-step pipeline from wall extraction to master JSON'
  - name: 'ver1.3 – 1.5'
    date: '2026.07'
    note:
      ko: '자체 학습 분할 모델 DH2, 결트랙분해법, 계단실로 층 연결'
      en: 'In-house model DH2, Gyeol-Track vectorising, floors linked by stairs'
  - name: 'verA1'
    date: '2026.09.27'
    note:
      ko: '프런티어 LLM이 층마다 도면을 판독하는 판, 운영 배포'
      en: 'A frontier LLM interprets each floor; deployed to production'
  - name: 'BIM USE'
    date: '2026.10.19'
    note:
      ko: '결과 화면에 피난 시뮬레이터 연결'
      en: 'Evacuation simulator linked to the result page'
  - name: 'verA2'
    date: '2026.10.27'
    note:
      ko: '층마다 에이전트 작업 세션 병렬, 건물 맞추기 세션으로 조립'
      en: 'Parallel agent session per floor, joined by an assembly session'
stack: ['Python', 'PyTorch', 'DeepLabV3+', 'OpenCV', 'FastAPI', 'Wasp', 'React', 'TypeScript', 'Three.js', 'Tailwind CSS', 'Supabase', 'Railway', 'OpenAI API', 'Gemini API', 'IFC4']
tools: ['Revit', 'pyRevit', 'Pathfinder', 'Claude Code', 'Codex']
links:
  - label:
      ko: 'magno.kr'
      en: 'magno.kr'
    href: 'https://magno.kr'
cover: ../../assets/photos/magno/cover-khueng-paper-plan-to-3d.webp
coverAlt:
  ko: '경희대 공학관 종이 도면(오른쪽)과 MAGNO가 세운 2개 층 3D 모델(왼쪽)이 한 화면에 나란히 있는 magno.kr 결과 화면'
  en: 'magno.kr result page with the Kyung Hee engineering building paper plan on the right and the two-storey 3D model MAGNO built on the left'
gallery:
  - src: ../../assets/photos/magno/vera2-select-version.webp
    alt:
      ko: '「같은 도면, 두 가지 건물.」 제목 아래 verA2와 ver1 변환 방식을 결과 미리보기와 함께 비교해 고르는 화면'
      en: 'Version picker titled "Same plan, two buildings", comparing the verA2 and ver1 conversion methods with result previews'
    caption:
      ko: '변환 방식 선택. verA2와 ver1 비교'
      en: 'Choosing a conversion method: verA2 or ver1'
    kind: screen
    device: browser
  - src: ../../assets/photos/magno/vera2-upload-digeut.webp
    alt:
      ko: '2F와 1F 칸에 평면도 이미지를 하나씩 올리고 층고를 적은 변환 준비 화면'
      en: 'Upload screen with one floor-plan image in each of the 2F and 1F slots and storey heights filled in'
    caption:
      ko: '층마다 도면을 올리고 층고 입력'
      en: 'One plan per storey, with storey heights'
    kind: screen
    device: browser
  - src: ../../assets/photos/magno/vera2-progress-6steps.webp
    alt:
      ko: '공사 중인 건물 그림 옆에 진행률 14%와 「층별 도면을 읽고 있어요」 안내, 아래에 6단계 진행 막대'
      en: 'Progress screen: a building-under-construction illustration, 14 percent done, "Reading each floor plan", and a six-step progress bar below'
    caption:
      ko: '6단계 변환 진행 화면(건물 그림은 진행 연출)'
      en: 'Six-step progress (the building is an animation)'
    kind: screen
    device: browser
  - src: ../../assets/photos/magno/vera2-result-ifc-digeut.webp
    alt:
      ko: '2개 층 주택의 3D 모델과 부재 목록, 오른쪽 위 원도면 미리보기, 「받았어요」 표시가 뜬 IFC4 받기 버튼'
      en: 'Two-storey house as a 3D model with an element list, the source plan in the top right, and the IFC4 download button showing "downloaded"'
    caption:
      ko: '3D 결과와 원도면을 함께 보고 IFC4 받기'
      en: '3D result beside the source plan; IFC4 download'
    kind: screen
    device: browser
  - src: ../../assets/photos/magno/service-viewer-namsan-paper.webp
    alt:
      ko: '스캔한 남산 건물 도면(오른쪽)과 문·계단이 들어간 3D 결과(왼쪽)를 함께 띄운 결과 화면'
      en: 'Result page with a scanned paper plan of the Namsan building on the right and the 3D result with doors and stairs on the left'
    caption:
      ko: '스캔한 종이 도면(오른쪽)과 3D 결과(왼쪽)'
      en: 'Scanned paper plan (right) and 3D result (left)'
    kind: screen
    device: browser
  - src: ../../assets/photos/magno/vera1-namsan-3floors.webp
    alt:
      ko: '남산 건물 3개 층을 층고만큼 띄워 쌓은 3D 모델. 창은 하늘색, 문은 주황색, 계단은 청록색'
      en: 'Three floors of the Namsan building stacked at storey height; windows in light blue, doors in orange, stairs in teal'
    caption:
      ko: '남산 건물 3개 층 적층 결과(verA1)'
      en: 'Namsan building, three floors stacked (verA1)'
    kind: render
  - src: ../../assets/photos/magno/render-khueng-floors-spread.webp
    alt:
      ko: '어두운 바탕 위에 경희대 공학관 두 층을 위아래로 벌려 놓은 3D 모델'
      en: 'Two floors of the Kyung Hee engineering building pulled apart vertically on a dark background'
    caption:
      ko: '경희대 공학관 2개 층을 벌려 본 모델'
      en: 'KHU engineering building, two floors pulled apart'
    kind: render
  - src: ../../assets/photos/magno/dh2-namsan-wall-window.webp
    alt:
      ko: '남산 1층 평면도 위에 벽은 빨강, 창은 주황으로 칠한 분할 모델 인식 결과'
      en: 'Namsan ground-floor plan with walls painted red and windows orange by the segmentation model'
    caption:
      ko: '자체 학습 모델 DH2의 벽(빨강)·창(주황) 인식'
      en: 'In-house model DH2: walls (red), windows (orange)'
    kind: diagram
  - src: ../../assets/photos/magno/gyeoltrack-namsan-pieces.webp
    alt:
      ko: '도면 위에서 벽 영역이 색색의 직사각형 조각으로 나뉜 모습'
      en: 'Wall areas on the plan split into rectangles of different colours'
    caption:
      ko: '결트랙분해법으로 벽 영역을 벽 조각으로 분해'
      en: 'Gyeol-Track decomposition splits wall areas into wall pieces'
    kind: diagram
  - src: ../../assets/photos/magno/stair-detection-namsan.webp
    alt:
      ko: '남산 1층 평면도에서 계단실 두 곳이 빨갛게 표시된 인식 결과'
      en: 'Namsan ground-floor plan with two stair cores marked in red'
    caption:
      ko: '층을 잇는 기준인 계단실 인식'
      en: 'Stair cores found, used to join the floors'
    kind: diagram
  - src: ../../assets/photos/magno/export-revit-khueng.webp
    alt:
      ko: 'Revit 3D 뷰에서 층 레벨과 함께 선으로 보이는 경희대 공학관 모델'
      en: 'Kyung Hee engineering building shown as lines with floor levels in a Revit 3D view'
    caption:
      ko: 'Revit으로 옮긴 경희대 공학관 모델'
      en: 'KHU engineering building opened in Revit'
    kind: screen
    device: laptop
  - src: ../../assets/photos/magno/export-pathfinder-khueng.webp
    alt:
      ko: '피난 프로그램 Pathfinder에 불러온 경희대 공학관 모델과 시뮬레이션 실행 창'
      en: 'Kyung Hee engineering building loaded into the evacuation software Pathfinder, with the simulation window open'
    caption:
      ko: '같은 모델로 Pathfinder 피난 계산'
      en: 'The same model run in Pathfinder'
    kind: screen
    device: laptop
  - src: ../../assets/photos/magno/evac-cns-exits-12.webp
    alt:
      ko: '성균관대 CNS센터 1층 3D 모델 옆 목록에 출구 E1부터 E12까지 폭과 함께 지정된 피난 설정 화면'
      en: 'Evacuation setup for the SKKU CNS Center ground floor, listing exits E1 to E12 with their widths beside the 3D model'
    caption:
      ko: 'CNS센터 1층 출구 12곳 지정'
      en: 'SKKU CNS Center 1F: twelve exits set'
    kind: screen
    device: browser
  - src: ../../assets/photos/magno/evac-cns-1500.webp
    alt:
      ko: 'CNS센터 1층에서 재실자 1,500명이 불난 구역을 피해 출구로 움직이는 18초 시점 장면'
      en: 'SKKU CNS Center ground floor at 18 seconds: 1,500 occupants moving away from the fire zone toward exits'
    caption:
      ko: 'CNS센터 1층, 1,500명 화재 피난 계산'
      en: 'SKKU CNS Center 1F: fire evacuation, 1,500 people'
    kind: screen
    device: browser
clips:
  - src: /clips/magno/clip-viewer-museum.mp4
    poster: ../../assets/photos/magno/clip-viewer-museum-poster.webp
    label:
      ko: '서예박물관 2개 층 3D 뷰어'
      en: 'Calligraphy museum, two floors in 3D'
    alt:
      ko: '오른쪽에 원도면을 띄운 채 서예박물관 3D 모델을 돌려 보고, 두 층을 벌려 계단으로 이어진 모습을 보는 뷰어 화면'
      en: 'Viewer rotating the calligraphy museum model with the source plan on the right, then pulling the two floors apart to show the stairs'
    seconds: 9
  - src: /clips/magno/clip-evac-museum.mp4
    poster: ../../assets/photos/magno/clip-evac-museum-poster.webp
    label:
      ko: '서예박물관 2층 화재 피난 계산'
      en: 'Calligraphy museum 2F: fire evacuation'
    alt:
      ko: '서예박물관 2층에서 불길 표시를 피해 재실자들이 계단 쪽으로 줄지어 움직이는 피난 시뮬레이션'
      en: 'Evacuation run on the museum second floor: occupants file toward the stairs, away from the marked fire'
    seconds: 9
films: ['magno-convert', 'magno-evac', 'magno-versions']
motion: magno
source: 'V/50_프로젝트/MAGNO BIM/MAGNO BIM 프로젝트 개요.md; V/50_프로젝트/MAGNO BIM/Project_Magno/MAGNO/magno_kr_ver0/문서/기획/master PRD.md; V/50_프로젝트/MAGNO BIM/Project_Magno/MAGNO/magno_kr_ver0/문서/기록/보관/PM_원본/INDEX.md (verA 2026-09-27 r3 운영 배포, BIM USE 2026-10-19 bimuse1, verA2 2026-10-27 v2r1); V/50_프로젝트/MAGNO BIM/Project_Magno/MAGNO/Magno_ver0/CLAUDE.md; V/50_프로젝트/MAGNO BIM/Project_Magno/사진_및_영상/ (2_파이프라인 단계 2026-04-06·04-13 ver1, 3·5·9 폴더)'
needsConfirm:
  - 'ARC1을 2Dto3D(2025.12)로 놓았습니다. KICT 분석표의 ARC1(7개 직렬 LLM 에이전트)과 2Dto3D 6단계 Gemini 흐름을 같은 계보로 본 것입니다. 맞나요?'
  - 'ver1 날짜는 폴더 README에 없어, 파이프라인 단계 사진 파일 날짜(2026-04-06·04-13)로 2026.04를 적었습니다.'
  - '피난 시뮬레이터 앱은 결정 기록(D-13)상 팀원이 만들고 본인이 결과 화면 연결·배포를 맡았습니다. 판본 목록에는 「결과 화면에 피난 시뮬레이터 연결」로만 적었습니다.'
  - '판본 수 6은 ARC1·ver0·ver1·ver1.3–1.5·verA1·verA2를 센 값입니다.'
---
