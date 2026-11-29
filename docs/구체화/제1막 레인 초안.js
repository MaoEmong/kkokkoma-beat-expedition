/*
 * DATA_ACT1_LANES 초안 — 사용자 변경 13(캐릭터별 레인). 게임디자인팀, TASK#327, 2026-11-24
 * - 빌드 입력이 아니다. 기술이 레인 엔진을 연결할 때 act1.js의 cells·battles[].flow에 반영한다. 본문은 JSON 문법만 쓴다.
 * - 시뮬레이션: python3 "docs/구체화/전투 시뮬레이션.py" "docs/구체화/제1막 레인 초안.js"
 */
var DATA_ACT1_LANES = {
 "version": 1,
 "actId": "act1",
 "status": "draft-lanes",
 "memo": "사용자 변경 13 레인 형식 1막 초안. game/src/data/act1.js의 cells·battles[].flow를 이 내용으로 바꾸는 안. 나머지(tuning·scenes 등)는 act1.js 그대로",
 "tempo": {
  "bpm": 110,
  "beatsPerBar": 4,
  "gridPerBar": 8
 },
 "tuning": {
  "party": {
   "maxHp": 100,
   "startHp": 100
  },
  "hero": {
   "fullDamage": 10
  },
  "judge": {
   "perfectMs": 70,
   "goodMs": 150,
   "achievement": {
    "perfect": 1.0,
    "good": 0.6,
    "miss": 0.0
   },
   "note": "ms 값은 실측 후 조정할 수 있는 초기값(사용자 확정)"
  },
  "input": {
   "chordWindowMs": 20,
   "ignoreKeyRepeat": true,
   "note": "동시 입력 묶음 20ms는 기술팀 초기값(실측 전). 기술 코드가 다른 곳에서 읽으면 그쪽이 기준"
  },
  "strayPress": {
   "penaltyPerPress": 0.1,
   "penaltyMax": 0.3,
   "actMultiplier": {
    "act1": 1.0
   },
   "actMultiplierCompareValue": 0.5,
   "breaksCombo": true,
   "ignoredDuring": [
    "enemyDemo",
    "resultBar",
    "countIn",
    "cutscene"
   ]
  },
  "combo": {
   "stepEvery": 10,
   "bonusPerStep": 0.1,
   "bonusMax": 0.3,
   "resetOn": [
    "miss",
    "strayPress"
   ],
   "resetAtBattleEnd": true
  },
  "defense": {
   "goodBlocks": true,
   "missOnlyDamage": true
  },
  "notes": {
   "travelMs": 1600,
   "minTravelMs": 1000,
   "note": "노트 이동 시간(레인 맨 위 → 판정선). enterAt = hitAt − travelMs. 하한 1000ms 아래로는 쓰지 않는다(사용자 변경 11, 제1막 데이터.md 12장). 1600은 사람 확인 뒤 조정"
  },
  "transform": {
   "at": 0.5,
   "overflowDamage": "discard",
   "once": true,
   "restSeconds": 5
  },
  "actCard": {
   "enterBeats": 2,
   "holdBeats": 4,
   "exitBeats": 2,
   "note": "막 표지 2마디(8박). 사용자 변경 11. 기술 코드는 지금 2+8+2박을 고정으로 쓰므로 이 값을 읽게 연결이 필요하다"
  },
  "savePresentation": {
   "maxSeconds": 5,
   "note": "저장 연출 상한(사용자 변경 11). 지금 코드의 막 끝 저장 1마디(약 2.2초), 미니게임 결과 1마디는 이미 이 안에 든다"
  },
  "comfortGag": {
   "enabled": true,
   "triggerFaceState": "teary",
   "removeNotes": 1,
   "perBattle": 1,
   "decideBeforeDemo": true
  },
  "face": {
   "states": [
    "brave",
    "tense",
    "teary"
   ],
   "braveMinRatio": 0.61,
   "tenseMinRatio": 0.31,
   "recoverMargin": 0.05,
   "hurtFlashBeats": 1
  },
  "turnPreview": {
   "scope": "battle",
   "firstSeen": "previewThenInput",
   "seen": "inputThenResult",
   "markSeenAt": "turnResolved"
  },
  "defeat": {
   "restart": "currentBattle",
   "restoreHp": "battleStartHp",
   "resetSeenPatterns": true
  },
  "growth": {
   "act1": {
    "applyId": "growth_act1",
    "maxHpPlus": 10,
    "healCurrent": false
   }
  }
 },
 "lanes": {
  "order": [
   "hero",
   "enemy"
  ],
  "memo": "왼쪽→오른쪽. 판정선 하나(가로)"
 },
 "noteKinds": {
  "H": {
   "owner": "hero",
   "action": "attack",
   "shape": "medal",
   "memo": "용사 금색 메달"
  },
  "E": {
   "owner": "enemy",
   "action": "defend",
   "shape": "spikeStar",
   "memo": "적 방어 노트, 빨강 뾰족 별"
  },
  "M": {
   "owner": "mage",
   "action": "magic",
   "shape": "diamond",
   "memo": "2막부터. 1막 데이터에는 쓰지 않는다"
  },
  "L": {
   "owner": "healer",
   "action": "heal",
   "shape": "leaf",
   "memo": "3막부터. 1막 데이터에는 쓰지 않는다"
  },
  "grid": "한 칸에 글자 하나. '0' = 쉼. 한 칸에 노트는 하나라서 같은 시각 노트가 생기지 않는다(1막). 합동 노트는 cells[].jointNotes로 따로 둔다(1막은 없음)"
 },
 "cells": {
  "c_h4": {
   "bars": 1,
   "lanes": {
    "hero": "10101010"
   },
   "notes": {
    "hero": 4
   },
   "presses": 4,
   "chords": 0,
   "offbeat": false,
   "memo": "정박 4번(용사)"
  },
  "c_h3": {
   "bars": 1,
   "lanes": {
    "hero": "10001010"
   },
   "notes": {
    "hero": 3
   },
   "presses": 3,
   "chords": 0,
   "offbeat": false,
   "memo": "정박 3번, 2박 쉼(용사)"
  },
  "c_he_a": {
   "bars": 1,
   "lanes": {
    "hero": "10100000",
    "enemy": "00001010"
   },
   "notes": {
    "hero": 2,
    "enemy": 2
   },
   "presses": 4,
   "chords": 0,
   "offbeat": false,
   "memo": "용사 2 → 막기 2"
  },
  "c_he_b": {
   "bars": 1,
   "lanes": {
    "hero": "00101010",
    "enemy": "10000000"
   },
   "notes": {
    "hero": 3,
    "enemy": 1
   },
   "presses": 4,
   "chords": 0,
   "offbeat": false,
   "memo": "막기 1 → 용사 3"
  },
  "c_he_c": {
   "bars": 1,
   "lanes": {
    "hero": "10001000",
    "enemy": "00100010"
   },
   "notes": {
    "hero": 2,
    "enemy": 2
   },
   "presses": 4,
   "chords": 0,
   "offbeat": false,
   "memo": "용사·막기 번갈아"
  },
  "c_he_d": {
   "bars": 1,
   "lanes": {
    "hero": "10101000",
    "enemy": "00000010"
   },
   "notes": {
    "hero": 3,
    "enemy": 1
   },
   "presses": 4,
   "chords": 0,
   "offbeat": false,
   "memo": "용사 3 → 4박 막기"
  },
  "c_h5": {
   "bars": 1,
   "lanes": {
    "hero": "10101011"
   },
   "notes": {
    "hero": 5
   },
   "presses": 5,
   "chords": 0,
   "offbeat": true,
   "memo": "정박 + 끝 엇박(용사)"
  },
  "c_he_e": {
   "bars": 1,
   "lanes": {
    "hero": "10100000",
    "enemy": "00001001"
   },
   "notes": {
    "hero": 2,
    "enemy": 2
   },
   "presses": 4,
   "chords": 0,
   "offbeat": true,
   "memo": "3박 막기 + 끝 엇박 막기"
  },
  "c_he_f": {
   "bars": 1,
   "lanes": {
    "hero": "10001010",
    "enemy": "00010000"
   },
   "notes": {
    "hero": 3,
    "enemy": 1
   },
   "presses": 4,
   "chords": 0,
   "offbeat": true,
   "memo": "2박 엇박 막기"
  },
  "c_he_g": {
   "bars": 1,
   "lanes": {
    "hero": "10100000",
    "enemy": "00000110"
   },
   "notes": {
    "hero": 2,
    "enemy": 2
   },
   "presses": 4,
   "chords": 0,
   "offbeat": true,
   "memo": "3박 엇박 톡톡 막기(물감 도깨비)"
  },
  "c_he_h": {
   "bars": 1,
   "lanes": {
    "hero": "11000000",
    "enemy": "00000010"
   },
   "notes": {
    "hero": 2,
    "enemy": 1
   },
   "presses": 3,
   "chords": 0,
   "offbeat": true,
   "memo": "앞 연타 → 긴 쉼 → 막기(무지개 도깨비)"
  },
  "c_hx_a": {
   "bars": 1,
   "lanes": {
    "hero": "10101010",
    "enemy": "00000010"
   },
   "notes": {
    "hero": 4,
    "enemy": 1
   },
   "presses": 4,
   "chords": 1,
   "offbeat": false,
   "memo": "4박 용사+막기 동시(1막 첫 동시 노트)"
  },
  "c_hx_b": {
   "bars": 1,
   "lanes": {
    "hero": "10001010",
    "enemy": "00100010"
   },
   "notes": {
    "hero": 3,
    "enemy": 2
   },
   "presses": 4,
   "chords": 1,
   "offbeat": false,
   "memo": "2박 막기, 4박 용사+막기 동시"
  }
 },
 "battles": {
  "battle_t1": {
   "enemyId": "t1",
   "flow": {
    "version": 3,
    "maxHp": 600,
    "transformAt": 0.5,
    "missDamage": 2,
    "repeatMissDamage": 1,
    "repeatPhraseDamageCap": 4,
    "phases": [
     {
      "phrases": [
       [
        "c_he_a",
        "c_he_d",
        "c_h3",
        "c_he_b"
       ],
       [
        "c_h4",
        "c_he_a",
        "c_h3",
        "c_he_d"
       ],
       [
        "c_he_b",
        "c_h4",
        "c_he_d",
        "c_h3"
       ],
       [
        "c_h4",
        "c_he_c",
        "c_h4",
        "c_he_d"
       ]
      ],
      "plannedBars": 16
     },
     {
      "phrases": [
       [
        "c_h4",
        "c_he_d",
        "c_h5",
        "c_he_b"
       ],
       [
        "c_he_a",
        "c_h5",
        "c_he_c",
        "c_he_e"
       ],
       [
        "c_h5",
        "c_he_d",
        "c_he_f",
        "c_h4"
       ],
       [
        "c_h5",
        "c_he_e",
        "c_h4",
        "c_he_f"
       ]
      ],
      "plannedBars": 16
     }
    ],
    "firstSeenDemo": {
     "unit": "cell",
     "scope": "battle",
     "bars": 1,
     "judged": false,
     "look": "outline"
    },
    "afterPlanned": "cyclePhrasesNoDemo",
    "resultBars": 0,
    "waitBars": 0,
    "chordJudge": "oneInputAllMembers"
   }
  },
  "battle_t2": {
   "enemyId": "t2",
   "flow": {
    "version": 3,
    "maxHp": 600,
    "transformAt": 0.5,
    "missDamage": 2,
    "repeatMissDamage": 1,
    "repeatPhraseDamageCap": 4,
    "phases": [
     {
      "phrases": [
       [
        "c_h3",
        "c_he_d",
        "c_h4",
        "c_he_b"
       ],
       [
        "c_h4",
        "c_he_g",
        "c_h3",
        "c_he_d"
       ],
       [
        "c_he_b",
        "c_he_a",
        "c_he_g",
        "c_h4"
       ],
       [
        "c_h5",
        "c_he_d",
        "c_h4",
        "c_he_g"
       ]
      ],
      "plannedBars": 16
     },
     {
      "phrases": [
       [
        "c_h4",
        "c_he_h",
        "c_h5",
        "c_hx_a"
       ],
       [
        "c_h5",
        "c_hx_b",
        "c_h4",
        "c_he_h"
       ],
       [
        "c_he_e",
        "c_h5",
        "c_he_g",
        "c_he_d"
       ],
       [
        "c_h5",
        "c_hx_a",
        "c_he_f",
        "c_h4"
       ]
      ],
      "plannedBars": 16
     }
    ],
    "firstSeenDemo": {
     "unit": "cell",
     "scope": "battle",
     "bars": 1,
     "judged": false,
     "look": "outline"
    },
    "afterPlanned": "cyclePhrasesNoDemo",
    "resultBars": 0,
    "waitBars": 0,
    "chordJudge": "oneInputAllMembers"
   }
  }
 },
 "tutorialFlow": {
  "cellIds": [
   "c_h4",
   "c_h3",
   "c_he_b",
   "c_hx_a"
  ],
  "memo": "마지막 셀에서 동시 노트(용사+막기)를 한 번 연습. 피해 없음"
 }
}
;
/* 1막 레인용 문구안(디자인). 기술 연결 때 strings.js에 반영. tut_04_flow는 바꾸는 안, tut_lane_chord는 새 문구(튜토리얼 마지막 셀 c_hx_a 앞). */
var STRINGS_ACT1_LANES = {
 "tut_04_flow": "빨간 별은 오른쪽 공격 줄로 와요. 선에 닿으면 눌러서 막아요!",
 "tut_lane_chord": "두 줄에 같이 오면 아무 키 한 번! 둘 다 성공해요."
}
;
