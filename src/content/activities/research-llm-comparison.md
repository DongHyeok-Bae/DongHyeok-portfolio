---
nature: research
weight: major
chapter: research
order: 2
start: '2026.07'
end: '2026.10'
sort: 20260701
status: done
title:
  ko: 'LLM 에이전트 대 자체 파이프라인 비교 실험'
  en: 'LLM agent vs in-house pipeline'
line:
  ko: '같은 평면도 5장 비교. 요소 완전성 82.0 대 44.2로 자체 판 열세, LLM 판독 판(verA)으로 전환.'
  en: 'Five floor plans compared: the in-house version scored 44.2 to the LLM''s 82.0 on completeness, so MAGNO BIM moved to an LLM-reading version (verA).'
role:
  ko: '실험 설계·평가'
  en: 'Test design and scoring'
facts:
  - value: '82.0 / 44.2'
    label:
      ko: 'LLM과 자체 ver1의 요소 완전성 육안 감사 점수'
      en: 'Visual completeness audit, LLM and in-house v1'
    source: 'V/50_프로젝트/MAGNO BIM/발표자료모음/260715_KICT_BIM센터_기술세미나/04_Frontier_AI_Model_vs_MAGNO_벤치마크/GPT-5.6_Sol_vs_MAGNO_벤치마크.md'
  - value: '5 / 4'
    label:
      ko: 'LLM과 자체 ver1이 MasterJSON을 만든 도면 수'
      en: 'Plans turned into MasterJSON, LLM and in-house v1'
    source: 'V/50_프로젝트/MAGNO BIM/발표자료모음/260715_KICT_BIM센터_기술세미나/04_Frontier_AI_Model_vs_MAGNO_벤치마크/GPT-5.6_Sol_vs_MAGNO_벤치마크.md'
photos:
  - src: '../../assets/photos/research/llm-compare-namsan-1f.webp'
    alt:
      ko: '남산 1층 입력 도면, LLM 에이전트가 만든 MasterJSON 평면, 자체 ver1.3 결과를 나란히 놓은 비교. LLM은 벽·창·문·계단 2개를 단순화해 담음, 자체 판은 대지선과 문 조각까지 벽으로 포함. 정답 도면이 없어 기하 품질의 우열은 판정하지 않음.'
      en: 'Namsan ground floor: input plan, the LLM agent MasterJSON and the in-house v1.3 result side by side. The LLM output simplifies walls, windows, doors and two stairs; the in-house output also turns site lines and door fragments into walls. With no ground truth, geometric quality was not ranked.'
    caption:
      ko: '남산 1층: 입력 · LLM 결과 · 자체 ver1.3 결과'
      en: 'Namsan 1F: input · LLM result · in-house v1.3'
    kind: compare
  - src: '../../assets/photos/research/llm-compare-digeut-1f.webp'
    alt:
      ko: '디귿 주택 1층 입력 도면, LLM 결과(벽·창·문·계단), 자체 ver1 결과(벽만)를 나란히 놓은 비교'
      en: 'Digeut house ground floor: input plan, the LLM result with walls, windows, doors and a stair, and the in-house v1 result with walls only'
    caption:
      ko: '디귿 주택 1층: LLM은 벽·창·문·계단, 자체 ver1은 벽만'
      en: 'Digeut 1F: LLM has walls, windows, doors, stair; v1 walls only'
    kind: compare
source: 'V/50_프로젝트/MAGNO BIM/발표자료모음/260715_KICT_BIM센터_기술세미나/04_Frontier_AI_Model_vs_MAGNO_벤치마크/GPT-5.6_Sol_vs_MAGNO_벤치마크.md'
needsConfirm:
  - '비교 패널 이미지 위쪽 제목에 모델 이름(GPT-5.6 Sol)이 보입니다. 글에서는 "LLM 에이전트"로만 썼습니다. 이름을 그대로 둬도 될까요?'
  - '5장 중 hotel·fist 도면 결과는 싣지 않았습니다(남산·디귿 주택만).'
---
