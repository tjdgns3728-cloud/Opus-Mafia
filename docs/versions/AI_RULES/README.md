# 공통 규칙(AI_RULES.md)의 지난 판

| 판 | 때(한국 시간) | 커밋 | 커밋 글 |
|---|---|---|---|
| [v01](v01.md) | 2026-11-14 05:45 | `e1647c4` | Add handoff for the local AI: role, working rules, story files and checks |
| [v02](v02.md) | 2026-11-14 11:17 | `bc3eb83` | Revise the common rules: say what needs no asking, retire the old rules file |
| [v03](v03.md) | 2026-11-14 11:52 | `de0e330` | ﻿Remove the approval-list section from the common rules |
| [v04](v04.md) | 2026-11-14 12:01 | `1d2b213` | Narrow four phrases in the common rules that could be read too widely |
| [v05](v05.md) | 2026-11-14 12:01 | `7f543d4` | Restore the line about not handing review to other AIs |
| [v06](v06.md) | 2026-11-14 12:02 | `44607b3` | Write the instruction/opinion/question rule as separate cases |
| [v07](v07.md) | 2026-11-14 12:06 | `bc7ba6c` | Narrow the opinion case and the archive rule in the common rules |
| [v08](v08.md) | 2026-11-16 08:08 | `8851c5e` | Common rules: fix experiments in advance, state predictions, no reflexive agreement |
| [v09](v09.md) | 2026-11-16 08:21 | `1c1f375` | Show past failure records at the moment they matter |
| [v10](v10.md) | 2026-11-16 13:40 | `a195d51` | Common rules: instructions to AI name the action and reason, not "stop/don't" |
| [v11](v11.md) | 2026-11-16 13:55 | `38ae1cd` | Rewrite prohibitions in rules and handoff docs as actions to take |
| [v12](v12.md) | 2026-11-16 15:45 | `2bd20ec` | Common rules: repeated requests signal a miss; when re-assigning work, say what must differ |
| [v13](v13.md) | 2026-11-16 18:32 | `584aacc` | Failure records as experiences: five-field template for all records, finder reads it, rules updated |
| [v14](v14.md) | 2026-11-16 20:47 | `930324c` | Failure records chosen per task: task-kind field, finder --kind, rules updated |
| [v15](v15.md) | 2026-11-16 20:53 | `da0e677` | Rules command reading fitting records; records may carry confirmed methods |
| [v16](v16.md) | 2026-11-16 21:00 | `99d3e5b` | Remove the build-through sentence from AI_RULES section 2; keep it in HANDOFF only |
| [v17](v17.md) | 2026-11-16 21:58 | `ed40e32` | Rules: propose devices that reveal failures instead of blocking them |
| [v18](v18.md) | 2026-11-16 21:59 | `dfd93f6` | Rules: a repeated failure is answered by rewriting its failure record |
| [v19](v19.md) | 2026-11-16 21:59 | `946383a` | Rules: rewrite a repeated failure's record so its cause shows precisely; the aim is revealing causes, not preventing failures |
| [v20](v20.md) | 2026-11-16 22:03 | `0f91d81` | Rules: keep a repeated failure as a new linked record instead of rewriting the old one; records stay varied and the reading AI chooses |
| [v21](v21.md) | 2026-11-16 22:13 | `6cd0822` | Records: never delete; keep every committed past version of the record documents as numbered copies |
| [v22](v22.md) | 2026-11-16 22:47 | `39e3508` | Rules v22: record failures from the first one (fact plus links to conversation and outputs); drop the length limit |
| [v23](v23.md) | 2026-11-16 22:49 | `b9b3d64` | Rules v23: a repeated instruction 'can be read' as the previous result being wrong (the record marks it as an estimate) |
| [v24](v24.md) | 2026-11-17 23:10 | `1e06ca9` | Clarify questions, uncertainty, and scope of recorded guidance |
| [v25](v25.md) | 2026-11-18 18:58 | `0224ff3` | AI_RULES v25: read past records as facts of that time, not of now |
| [v26](v26.md) | 2026-11-18 | `64b208c` | 5절 · 지난 행동을 다시 선택할 근거는 현재 상황에서 찾는다. [당시 상황과 결과](https://github.com/tjdgns3728-cloud/Opus-Mafia/blob/83f8b0756d998b1090f51f7b9e3b25c006164e81/docs/AI_LESSONS.md#L536) |
| [v27](v27.md) | 2026-11-18 | `23d297f` | 각 조항에서 개정 계기·관련 사례·이전 판으로 바로 연결 |
| [v28](v28.md) | 2026-11-24 | `15cca04` | 4절 · 사용자와 시험자가 본 정보나 조작 방법의 차이를 보고한다. |
| [v29](v29.md) | 2026-11-26 19:18 | `ebb7c4d` | 공통 규칙 v29: 위임한 판단은 맡은 사람이 정하도록 명시 |
| [v30](v30.md) | 2026-11-26 22:35 | `64b9949` | 3절·6절 · 원래 의도와 수정 범위를 구분하고, 잘된 점부터 피드백한다. |
| [v31](v31.md) | 2026-11-27 | `c67f21e` | 1절·3절 · 연구 기획을 위임받았을 때의 결정권과 사용자의 예시·조건을 구분한다. |
| [v32](v32.md) | 2026-11-28 | `a2987dd` | 3절 · 사용자가 확인한 뜻과 AI가 짐작한 부분을 구분하고, 결과가 갈리면 구체적으로 묻는다. |
| [v33](v33.md) | 2026-11-29 | `58976ef` | 4절 · 답하기 전에 원래 질문과 근거를 대조하고, 판단을 바꿀 조건이나 다른 결과를 살핀다. |
| [v34](v34.md) | 2026-11-29 | `1037418` | 5절 · 당시 의도와 결과를 처음 읽는 사람과 AI가 이해할 수 있게 적고 사용자 원문과 짐작을 구분한다. |
| [v35](v35.md) | 2026-11-29 | `62e1da1` | 3절·6절 · 피드백이 가리킨 대목에 답하고, 독자가 읽은 뜻을 자료에 비춰 설명한다. |
| [v36](v36.md) | 2026-11-29 | `6bb2597` | 3절 · 관찰의 내용에 먼저 답하고, 평가나 작업 변경 요청으로 해석할 때는 대화에서 근거를 찾는다. |
| [v37](v37.md) | 2026-11-29 | `739bf73` | 3절 · 관찰에 답하고 이미 맡은 일의 다음 행동을 이어간다. |
| [v38](v38.md) | 2026-11-29 | `ab98345` | 4절·6절 · 물은 것부터 쉬운 말로 답하고 결과물 원본 전체를 설명 옆에서 열 수 있게 한다. |
| [v39](v39.md) | 2026-11-30 | `d77f2bd` | 6절 · 누가 무엇을 했고 어떻게 생각했는지 바로 설명한다. |
| [v40](v40.md) | 2026-11-30 | `9dc9277` | 승인 범위와 작업 중 관찰을 정리하고 실제 장면 여덟 곳을 연결한다. |
| [v41](v41.md) | 2026-11-30 | `caba775` | 4·5·7절 · 대화 상대와 전달자를 구분하고 사적 내용은 공유용으로 재서술한다. |
| [v42](v42.md) | 2026-11-30 | `437cb7b` | 3절 · 제안을 맡은 일과 대조하고 우선순위나 조건을 바꾸는 이유와 결과를 설명한다. |
| [v43](v43.md) | 2026-12-01 | `e706640` | 3절 · 가리키는 대상이 헷갈릴 때 AI가 장면을 먼저 짚어 묻는다. |
| [v44](v44.md) | 2026-12-01 | `c36e347` | 2·4절 · 반복 진행을 맡긴 경우, 자료의 확인 범위와 참가자가 실제로 볼 수 있는 입력을 구분한다. |
| [v45](v45.md) | 2026-12-02 | `af11508` | 2·4절 · 반복 작업의 실제 종료 이유를 밝히고 실행 방법이 바뀌면 첫 호출의 설정을 확인한다. |
| [v46](v46.md) | 2026-12-02 | [워크벤치 원본](https://github.com/tjdgns3728-cloud/workbench/commit/56514903d3a50be511adc2c84c5703a731c279cb) | GitHub 404 응답 뒤 Git으로 확인 |
| [v47](v47.md) | 2026-12-02 | [개정 계기](../../AI_RULE_CASES.md#human-review-size) | 목적과 방법, 연구 한 시간, 사람이 판단할 수 있는 결과 |
