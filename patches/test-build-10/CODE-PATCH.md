# TASK728 판10 변경 기록

기준 판9b(13910b94…) HTML의 game-code 끝에 lanes728.js만 추가했다. 원본·공개·이전 판은 수정하지 않는다.

표시 함수 RhythmGame.laneOwners가 기존 규칙으로 걸러 낸 실제 참가자들을 healer,mage,hero,enemy 순서로 반환한다. 따라서 합류 전후/1~4막/미니게임/쉼터가 같은 열 선택을 쓴다. 적은 마지막 열이다. data.lanes.order 원본이나 cell, note.members, owner, id, step, hitAt, 판정 시간은 고치지 않는다.

- 헤더·색·노트·시범 윤곽: drawLanePanelMulti가 같은 소유자 배열로 좌표를 계산한다.
- 판정 효과: drawLaneHit/drawMultiHit는 owner를 새 배열에서 찾아 기존 색과 효과를 그린다.
- 특수 노트와 힐러 예고 아이콘: drawLanes의 같은 artLaneLayout(R.laneOwners(s)) 경로에서 주인 열을 찾는다.
- 소리: nodeAction.owner→playPartyNote→OWNER_INST/enemyInst 경로 그대로다. 열 번호로 악기를 고르지 않는다.
- 키: 기존 모든 일반 키 1회 입력/동시 노트 묶음 판정이며 레인별 별도 키가 없다. App.keydown/press/InputGate는 그대로다.
- 문구: tut_mage_01의 가운데→왼쪽, tut_healer_01의 셋째→왼쪽만 변경. 적 오른쪽과 동시 노트 한 번 입력은 유지한다. 안내는 첫 caption에서 확인하며 시범에는 공통 보기만 문구가 나온다.

회귀 검사23개: 기준 판9b에서 표시/문구14개 실패, 보존검사9개 통과. 판10에서23/23 통과. 기존 act3/act4/lanes-art 표시 배열 기대값4곳과 act2 최종 안내문구 기대값1곳만 사용자 승인 순서로 별도 사본을 만들었고 원래 검사는 그대로 둔다(test-adjustments.json).

실제 검사 준비 이력: 효과 객체가 없는 타이틀 준비, 입력 중에 첫 안내가 반복될 거라는 잘못된 기대, 판정 뒤 노트 목록 정리, 악기 예약의 opts.noteId 필드를 각각 보완했다. 모두 검사 준비/수집 수정이며 이 과정에서 판10 제품 SHA는 바뀌지 않았다. diagnostic-* 기록에 보존한다. 화면132장 검사는 통과 후 다시 실행하지 않고 실제 입력/Chrome29만 이어 실행했다.
