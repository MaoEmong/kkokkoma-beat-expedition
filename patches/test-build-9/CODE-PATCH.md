# TASK725 원본 반영용 수정 기록

원본은 수정하지 않았다. 판8 끝에 `transition725.js`만 추가한 비공개 판9이다.

결과 화면에서 Esc를 누르면 입력 차례 객체(`turn`)가 비워진다. 그런데 연속 이벤트의 노트 렌더러는 완료된 `activityFlow`가 남았다는 이유로 `turn.role`과 `turn.judge`를 읽었다. null 접근 예외가 화면 그리기 도중 발생했고, 다음 requestAnimationFrame 예약까지 실행되지 않아 검은 화면에서 멈췄다.

완료 결과 화면에는 입력할 노트가 없으므로 `activityFlow && mode === 'result'`이면 빈 노트 목록을 반환한다. 입력·시범·판정·음악·복귀 시각·보상 로직은 그대로다. 전환을 강제로 다시 시작하거나 turn을 새로 만들지 않는다.

추후 원본에 반영할 위치: game/src/core/02c-guided-activity.js의 RendererNoteLayout 연속 활동 분기 직전. 실제 원본 변경은 하지 않았다. 패치는 source-patch.diff를 참고한다.

검사에서 앞 3라운드 또는 장면 시각을 준비한 구간과 실제 AudioContext 시계·키로 플레이한 마지막 라운드를 구분한다. 별도 추가 대조 검사의 첫 실행은 다음 장면의 종료까지 기다린 검사기 오류로 실패했다. diagnostic-controls-wait 폴더에 보존하고 기다림 조건만 보완했다.
