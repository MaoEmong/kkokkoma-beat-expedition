# TASK737 문구 패치 기록

game/src는 수정하지 않았다. 판13 HTML의 game-code를 그대로 접두부로 남기고 credits737.js를 한 번 덧붙였다.

원본 반영 시 문구 위치는 game/src/data/act4.js의 STRINGS_ACT4이다. 실제 사용 테이블 STRINGS에도 같은 여섯 문구를 적용했다.

| 키 | 새 문구 |
|---|---|
| credit_title_1 | 이 이야기를 만든 사람 |
| credit_1_b | Emong |
| credit_title_ai | 함께 박자를 맞춰 준 친구들 |
| credit_ai_1 | 게임 제작·프로그램: Claude Code · Codex |
| credit_3_a | 그림: 에테르 AI · Codex 이미지 |
| credit_ai_sound | 소리: Claude Code · Codex |

크레딧 p1의 줄 목록은 credit_1_b 하나, p2는 credit_ai_1 / credit_3_a / credit_ai_sound 세 줄로 바꿨다. 뒤의 캐릭터 소개 블록은 그대로다. 브라우저에서는 App이 추가 패치보다 먼저 초기화되므로, DATA_ACT4뿐 아니라 이미 생성된 App/Session의 캠페인 복사본에도 이 두 목록만 적용한다.

제목은 기존18px·굵기700, 본문은15px·400을 유지한다. 긴 역할 줄은44px 칸으로 감싸고, 짧아진 Emong 묶음 아래 빈 공간을 이용해 AI 묶음만56px 위로 옮긴다. 앞뒤 묶음 사이 여백은 각각 약9.8px이다. 캐릭터 소개의 좌표·서식은 판13과 동일하다. 사진·71마디·음악·셔터·빨리감기·입력·복귀 함수는 수정하지 않았다.

기존 검사 갱신은 test-adjustments.json에 기록했다. 크레딧 글자 함수 본문 불변 기대는 새 서식/좌표 회귀로 대체했다. 728 전투 검사에 포함된 캠페인 전체 대조는 승인된 두 줄 목록만 정규화하고, 나머지 데이터·노트·판정 대조는 유지한다.

재현: `python3 game/work/test-build-14/build.py`. Node: `zsh game/work/test-build-14/run-node.sh`. Chrome: run-regression.mjs / verify-final.mjs.
