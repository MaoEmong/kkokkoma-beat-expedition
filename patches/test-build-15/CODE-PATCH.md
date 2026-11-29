# 원본 반영용 기록 — TASK739

game/src는 변경하지 않았다. 판14b의 game-code 끝에 labels739.js를 추가한 비공개 판이다.

- 최종 Renderer.layoutText 호출 뒤 action/mageaction/action_hero/action_mage/action_healer/action_enemy 및 enemy만 처리한다.
- white-space:nowrap, word-break:keep-all, overflow-wrap:normal. DOM 칸의 실제 CSS 크기와 실제 글꼴의 Canvas 측정 폭/높이로 글자만 축소한다. 논리 글자 크기는 정수이며 PC/모바일의 기존 화면 배율을 곱한다. 그림 변환·색 변경·폭 변경·말줄임은 없다.
- 모바일 최소11 CSSpx 처리 뒤에 적용해 좁은 카드에서도 필요한 축소가 가능하다. 나머지 UI의 최소 크기는 보존한다.
- 문구/크기/글꼴/배율별 128항목 캐시로 같은 글자를 매 프레임 재측정하지 않는다. DOM 없는 Node 검사에서는 기존 경로를 보존한다.
- STRINGS/전체 캠페인 데이터 및 주요 Session/App/Renderer 입력·시계·레인·크레딧 함수 동일성을 새 회귀로 확인한다. 팔레트나 스프라이트 원본을 고치지 않았다.

회귀는 labels739.test.mjs, 실제 Chrome 판정 근거는 verification/desktop29/captures/labels739-results.json이다. Node 및 Chrome29는 기존 기준을 바꾸지 않았고 새4개 검사만 추가했다.
