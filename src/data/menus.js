/*
 * MENUS — 「꼬꼬마 박자 원정대」 메뉴 배치 데이터 (게임디자인팀 담당)
 *
 * - 규칙 문서: docs/구체화/메뉴 조작 규칙.md (사용자 변경 7, 결정 시트 C-5 대체)
 * - 객체 본문은 JSON 문법만 쓴다(검사 스크립트가 JSON으로 읽음).
 * - 화면 글자는 넣지 않는다. 모든 문구는 STRINGS의 ID로만 가리킨다.
 * - 필드
 *   orientation: "vertical"(↑↓ 이동) | "horizontal"(←→ 이동)
 *   edge: "stop"(끝에서 멈추고 튕김, 순환 없음). 모든 메뉴 공통
 *   initial: 처음 커서가 놓일 항목 id. 조건이 있으면 { "when": 조건, "id": 항목 } 목록을 앞에서부터 보고, 맞는 것이 없으면 default
 *   back: Esc를 눌렀을 때의 동작 이름(null이면 아무 일도 없음)
 *   keyHintId: 화면 아래 키 안내 문구 ID
 *   items[].action: 결정(Enter/Space)했을 때 엔진이 실행할 동작 이름. 이름은 기술팀이 정한 동작에 맞춰 바꿔도 된다(바꾸면 디자인에 알림)
 *   items[].disabledWhen: 이 조건이면 비활성. 커서는 멈출 수 있지만, 결정하면 disabledStringId 안내만 보이고 아무 일도 없다
 *   items[].type "value": 세로 메뉴 안의 값 칸. ←→로 값을 바꾼다(값 정의는 value 필드)
 * - 조건 이름(hasSave, noSave, saveUnreadable)과 동작 이름은 기술팀 구현에 맞춰 조정한다.
 */
var MENUS = {
  "title": {
    "orientation": "vertical",
    "edge": "stop",
    "initial": { "rules": [ { "when": "hasSave", "id": "continue" } ], "default": "new" },
    "back": null,
    "keyHintId": "menu_key_hint",
    "items": [
      { "id": "new",      "stringId": "title_new",      "action": "newGameOrConfirm" },
      { "id": "continue", "stringId": "title_continue", "action": "continueGame", "disabledWhen": "noSave", "disabledStringId": "title_no_save" }
    ],
    "memo": "기록이 있을 때 '새로 시작'을 고르면 newConfirm으로 간다. 기록이 없으면 바로 시작"
  },

  "newConfirm": {
    "orientation": "horizontal",
    "edge": "stop",
    "initial": { "rules": [], "default": "no" },
    "back": "closeMenu",
    "keyHintId": "menu_key_hint_h",
    "titleStringId": "new_confirm",
    "items": [
      { "id": "yes", "stringId": "new_confirm_yes", "action": "startNewGameOverwrite" },
      { "id": "no",  "stringId": "new_confirm_no",  "action": "closeMenu" }
    ],
    "memo": "기록을 지우는 선택이라 처음 커서는 '돌아가기'에 둔다"
  },

  "pause": {
    "orientation": "vertical",
    "edge": "stop",
    "initial": { "rules": [], "default": "resume" },
    "back": "resumeGame",
    "keyHintId": "menu_key_hint",
    "titleStringId": "pause_title",
    "items": [
      { "id": "resume",   "stringId": "pause_resume",      "action": "resumeGame" },
      { "id": "settings", "stringId": "pause_settings",    "action": "openSettings" },
      { "id": "record",   "stringId": "pause_view_record", "action": "openRecord" },
      { "id": "toTitle",  "stringId": "pause_to_title",    "action": "goTitle" }
    ],
    "memo": "계속을 고르면 카운트인 뒤 다시 시작(pause_hint). Esc도 계속과 같다"
  },

  "settings": {
    "orientation": "vertical",
    "edge": "stop",
    "initial": { "rules": [], "default": "volume" },
    "back": "closeMenu",
    "keyHintId": "menu_key_hint",
    "titleStringId": "settings_title",
    "items": [
      { "id": "volume",   "stringId": "settings_volume",   "type": "value", "value": { "kind": "list",  "options": [ { "id": "high", "stringId": "settings_volume_high" }, { "id": "mid", "stringId": "settings_volume_mid" }, { "id": "low", "stringId": "settings_volume_low" } ], "default": "mid", "edge": "stop" }, "hintStringId": "settings_value_hint" },
      { "id": "latency",  "stringId": "settings_latency",  "type": "value", "value": { "kind": "range", "min": -250, "max": 250, "step": 10, "default": 0, "unitStringId": "settings_latency_value", "leftStringId": "settings_minus", "rightStringId": "settings_plus" }, "hintStringId": "settings_latency_hint" },
      { "id": "shake",    "stringId": "settings_shake",    "type": "value", "value": { "kind": "list",  "options": [ { "id": "on", "stringId": "settings_on" }, { "id": "off", "stringId": "settings_off" } ], "default": "on", "edge": "stop" }, "hintStringId": "settings_shake_hint", "settingKey": "screenShake", "memo": "사용자 변경 11. 기본 켜기. 예전 저장에 값이 없으면 켜기. 끄면 화면 흔들림과 번쩍임을 모두 끈다" },
      { "id": "back",     "stringId": "settings_back",     "action": "closeMenu" }
    ],
    "memo": "값 칸에서 Enter/Space는 아무 일도 하지 않는다(값은 ←→로만 바꿈). 설정에 포커스가 있을 때 전투 입력으로 새지 않게 한다"
  },

  "defeat": {
    "orientation": "vertical",
    "edge": "stop",
    "initial": { "rules": [], "default": "retry" },
    "back": null,
    "keyHintId": "menu_key_hint",
    "titleStringId": "battle_lose",
    "items": [
      { "id": "retry",   "stringId": "battle_lose_retry", "action": "retryBattle" },
      { "id": "toTitle", "stringId": "battle_lose_title", "action": "goTitle" }
    ],
    "memo": "패배 화면에서 Esc로 실수로 나가지 않게 back은 없음"
  },

  "complete": {
    "orientation": "vertical",
    "edge": "stop",
    "initial": { "rules": [], "default": "replayAct1" },
    "back": null,
    "keyHintId": "menu_key_hint",
    "titleStringId": "complete_title",
    "items": [
      { "id": "restart",    "stringId": "complete_restart",     "action": "newGameOrConfirm" },
      { "id": "replayAct1", "stringId": "complete_replay_act1", "action": "replayAct1" },
      { "id": "record",     "stringId": "complete_view_record", "action": "openRecord" }
    ],
    "memo": "'처음부터 다시'는 기록을 지우므로 newConfirm을 거친다. 처음 커서는 지우지 않는 '제1막 다시 하기'"
  },

  "record": {
    "orientation": "vertical",
    "edge": "stop",
    "initial": { "rules": [], "default": "back" },
    "back": "closeMenu",
    "keyHintId": "menu_key_hint",
    "titleStringId": "record_title",
    "items": [
      { "id": "back", "stringId": "record_back", "action": "closeMenu" }
    ],
    "memo": "추가 메뉴: 플레이 기록 화면(일시정지·완료 화면에서 연다)"
  },

  "loadError": {
    "orientation": "horizontal",
    "edge": "stop",
    "initial": { "rules": [], "default": "back" },
    "back": "closeMenu",
    "keyHintId": "menu_key_hint_h",
    "titleStringIdByCause": { "broken": "load_broken", "version": "load_version", "fail": "load_fail" },
    "items": [
      { "id": "new",  "stringId": "load_choice_new",  "action": "startNewGameOverwrite" },
      { "id": "back", "stringId": "load_choice_back", "action": "closeMenu" }
    ],
    "memo": "추가 메뉴: 기록을 읽지 못했을 때. 기록을 지우지 않는 '돌아가기'를 처음 커서로"
  }
}
;
if (typeof module !== "undefined" && module.exports) { module.exports = MENUS; }
