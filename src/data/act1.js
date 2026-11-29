/* 사용자 변경13 디자인 초안의 cells/flow/lanes 반영. 나머지 계약 유지. */
var DATA_ACT1 = {
  "version": 1,
  "actId": "act1",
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
        "perfect": 1,
        "good": 0.6,
        "miss": 0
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
        "act1": 1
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
      "exitBeats": 2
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
      "scope": "save",
      "firstSeen": "previewThenInput",
      "seen": "inputThenResult",
      "markSeenAt": "turnResolved"
    },
    "defeat": {
      "restart": "currentBattle",
      "restoreHp": "battleStartHpWithFloor",
      "restoreFloorRatio": 0.7,
      "restoreRound": "ceil",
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
  "patterns": {
    "hero_a1_1": {
      "bars": 1,
      "grid": [
        "10101010"
      ],
      "specialNotes": [],
      "role": "hero",
      "notes": 4,
      "memo": "정박 4번"
    },
    "hero_a1_2": {
      "bars": 1,
      "grid": [
        "10001010"
      ],
      "specialNotes": [],
      "role": "hero",
      "notes": 3,
      "memo": "정박, 2박 쉼"
    },
    "hero_a1_3": {
      "bars": 1,
      "grid": [
        "10101011"
      ],
      "specialNotes": [],
      "role": "hero",
      "notes": 5,
      "memo": "정박 + 끝 엇박 1개"
    },
    "t1_lv1_p1": {
      "bars": 1,
      "grid": [
        "10101010"
      ],
      "specialNotes": [],
      "role": "enemy",
      "notes": 4,
      "memo": "탬버린 마녀: 정박"
    },
    "t1_lv1_p2": {
      "bars": 1,
      "grid": [
        "10001010"
      ],
      "specialNotes": [],
      "role": "enemy",
      "notes": 3,
      "memo": "탬버린 마녀: 정박, 2박 쉼"
    },
    "t1_lv2_p1": {
      "bars": 1,
      "grid": [
        "10101001"
      ],
      "specialNotes": [],
      "role": "enemy",
      "notes": 4,
      "memo": "탬버린 대마녀: 끝 엇박"
    },
    "t1_lv2_p2": {
      "bars": 1,
      "grid": [
        "10011010"
      ],
      "specialNotes": [],
      "role": "enemy",
      "notes": 4,
      "memo": "탬버린 대마녀: 2박 엇박"
    },
    "t2_lv1_p1": {
      "bars": 1,
      "grid": [
        "10100110"
      ],
      "specialNotes": [],
      "role": "enemy",
      "notes": 4,
      "memo": "물감 도깨비: 3박 엇박 톡톡"
    },
    "t2_lv1_p2": {
      "bars": 1,
      "grid": [
        "10011000"
      ],
      "specialNotes": [],
      "role": "enemy",
      "notes": 3,
      "memo": "물감 도깨비: 2박 엇박"
    },
    "t2_lv2_p1": {
      "bars": 1,
      "grid": [
        "11000010"
      ],
      "specialNotes": [],
      "role": "enemy",
      "notes": 3,
      "memo": "무지개 도깨비: 앞 연타 뒤 긴 쉼"
    },
    "t2_lv2_p2": {
      "bars": 1,
      "grid": [
        "10000011"
      ],
      "specialNotes": [],
      "role": "enemy",
      "notes": 3,
      "memo": "무지개 도깨비: 긴 쉼 뒤 4박 엇박"
    },
    "t2_lv2_p3": {
      "bars": 1,
      "grid": [
        "10010001"
      ],
      "specialNotes": [],
      "role": "enemy",
      "notes": 3,
      "memo": "무지개 도깨비: 엇박 두 번"
    },
    "tut_p1": {
      "bars": 1,
      "grid": [
        "10101010"
      ],
      "specialNotes": [],
      "role": "tutorial",
      "notes": 4,
      "memo": "튜토리얼: 정박"
    },
    "tut_p2": {
      "bars": 1,
      "grid": [
        "10001000"
      ],
      "specialNotes": [],
      "role": "tutorial",
      "notes": 2,
      "memo": "튜토리얼: 쉼 포함"
    },
    "mg_armor_p1": {
      "bars": 1,
      "grid": [
        "10101010"
      ],
      "specialNotes": [],
      "role": "minigame",
      "notes": 4,
      "memo": "갑옷 입기: 정박"
    },
    "mg_armor_p2": {
      "bars": 1,
      "grid": [
        "10001010"
      ],
      "specialNotes": [],
      "role": "minigame",
      "notes": 3,
      "memo": "갑옷 입기: 2박 쉼"
    },
    "mg_armor_p3": {
      "bars": 1,
      "grid": [
        "10101000"
      ],
      "specialNotes": [],
      "role": "minigame",
      "notes": 3,
      "memo": "갑옷 입기: 4박 쉼"
    },
    "mg_bridge_p1": {
      "bars": 1,
      "grid": [
        "10100010"
      ],
      "specialNotes": [],
      "role": "minigame",
      "notes": 3,
      "memo": "흔들다리: 3박에서 멈춤"
    },
    "mg_bridge_p2": {
      "bars": 1,
      "grid": [
        "10001000"
      ],
      "specialNotes": [],
      "role": "minigame",
      "notes": 2,
      "memo": "흔들다리: 2·4박에서 멈춤"
    },
    "mg_bridge_p3": {
      "bars": 1,
      "grid": [
        "10101000"
      ],
      "specialNotes": [],
      "role": "minigame",
      "notes": 3,
      "memo": "흔들다리: 4박에서 멈춤"
    },
    "potion_p1": {
      "bars": 1,
      "grid": [
        "10101010"
      ],
      "specialNotes": [],
      "role": "potion",
      "notes": 4,
      "memo": "꼴깍 4박"
    }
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
  "enemies": {
    "t1": {
      "nameIds": [
        "enemy_t1_lv1",
        "enemy_t1_lv2"
      ],
      "transformStringId": "transform_t1",
      "spriteLayers": [
        "t1_lv1",
        "t1_lv2"
      ],
      "demoSynthByPattern": true,
      "transformStringIds": [
        "transform_t1_a",
        "transform_t1_b"
      ]
    },
    "t2": {
      "nameIds": [
        "enemy_t2_lv1",
        "enemy_t2_lv2"
      ],
      "transformStringId": "transform_t2",
      "spriteLayers": [
        "t2_lv1",
        "t2_lv2"
      ],
      "demoSynthByPattern": true,
      "transformStringIds": [
        "transform_t2_a",
        "transform_t2_b"
      ]
    }
  },
  "battles": {
    "battle_t1": {
      "enemyId": "t1",
      "maxHp": 84,
      "transformAt": 0.5,
      "missDamage": 5,
      "phases": [
        {
          "enemyPatternIds": [
            "t1_lv1_p1",
            "t1_lv1_p2"
          ],
          "heroPatternIds": [
            "hero_a1_1",
            "hero_a1_2"
          ],
          "targetRounds": 6
        },
        {
          "enemyPatternIds": [
            "t1_lv2_p1",
            "t1_lv2_p2"
          ],
          "heroPatternIds": [
            "hero_a1_1",
            "hero_a1_3"
          ],
          "targetRounds": 6
        }
      ],
      "patternOrder": "cycle",
      "bgmTrackId": "bgm_battle",
      "saveOnClear": "save_after_battle_t1",
      "flow": {
        "version": 3,
        "maxHp": 600,
        "transformAt": 0.5,
        "missDamage": 5,
        "repeatMissDamage": 3,
        "repeatPhraseDamageCap": 10,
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
          "scope": "save",
          "bars": 1,
          "judged": false,
          "look": "outline"
        },
        "afterPlanned": "cyclePhrasesNoDemo",
        "resultBars": 0,
        "waitBars": 0,
        "chordJudge": "oneInputAllMembers",
        "missDamageByPhase": [
          5,
          8
        ],
        "repeatMissDamageByPhase": [
          3,
          5
        ],
        "repeatPhraseDamageCapByPhase": [
          10,
          15
        ]
      }
    },
    "battle_t2": {
      "enemyId": "t2",
      "maxHp": 84,
      "transformAt": 0.5,
      "missDamage": 6,
      "phases": [
        {
          "enemyPatternIds": [
            "t2_lv1_p1",
            "t2_lv1_p2"
          ],
          "heroPatternIds": [
            "hero_a1_2",
            "hero_a1_3"
          ],
          "targetRounds": 6
        },
        {
          "enemyPatternIds": [
            "t2_lv2_p1",
            "t2_lv2_p2",
            "t2_lv2_p3"
          ],
          "heroPatternIds": [
            "hero_a1_1",
            "hero_a1_3"
          ],
          "targetRounds": 6
        }
      ],
      "patternOrder": "cycle",
      "bgmTrackId": "bgm_battle",
      "saveOnClear": "save_after_battle_t2",
      "flow": {
        "version": 3,
        "maxHp": 600,
        "transformAt": 0.5,
        "missDamage": 6,
        "repeatMissDamage": 4,
        "repeatPhraseDamageCap": 12,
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
          "scope": "save",
          "bars": 1,
          "judged": false,
          "look": "outline"
        },
        "afterPlanned": "cyclePhrasesNoDemo",
        "resultBars": 0,
        "waitBars": 0,
        "chordJudge": "oneInputAllMembers",
        "missDamageByPhase": [
          6,
          9
        ],
        "repeatMissDamageByPhase": [
          4,
          6
        ],
        "repeatPhraseDamageCapByPhase": [
          12,
          18
        ]
      }
    }
  },
  "minigames": {
    "mg_armor": {
      "nameStringId": "mg_armor_name",
      "goalStringId": "mg_armor_goal",
      "patternIds": [
        "mg_armor_p1",
        "mg_armor_p2",
        "mg_armor_p3",
        "mg_armor_p1"
      ],
      "flow": "previewFirstThenContinuous",
      "stages": [
        {
          "partStringId": "mg_armor_part_helmet",
          "rounds": 1
        },
        {
          "partStringId": "mg_armor_part_armor",
          "rounds": 1
        },
        {
          "partStringId": "mg_armor_part_shield",
          "rounds": 1
        },
        {
          "partStringId": "mg_armor_part_sword",
          "rounds": 1
        }
      ],
      "stagePassRatio": 0.5,
      "stageFailStringId": "mg_armor_fail",
      "blocking": false,
      "goal": "4라운드(조각마다 1번). 성공·실패와 상관없이 조각은 매번 입힌다. 실패(라운드 달성률 < stagePassRatio)면 웃음 연출 1번 뒤 다음 조각으로. 보상은 4번 중 3번 이상 성공",
      "rewardMeasure": "stagePassRatio",
      "rewardId": "reward_mg_armor",
      "bgmTrackId": "bgm_base",
      "saveOnClear": "save_after_mg_armor",
      "continuous": {
        "previewRounds": [
          0
        ],
        "gapBars": 0,
        "roundResultAt": "lastNoteWindowClose",
        "roundFeedbackBeats": 1,
        "endResultBars": 1
      }
    },
    "mg_bridge": {
      "nameStringId": "mg_bridge_name",
      "goalStringId": "mg_bridge_goal",
      "patternIds": [
        "mg_bridge_p1",
        "mg_bridge_p2",
        "mg_bridge_p3"
      ],
      "flow": "previewFirstThenContinuous",
      "stages": [
        {
          "partStringId": "mg_bridge_part_1",
          "rounds": 2
        },
        {
          "partStringId": "mg_bridge_part_2",
          "rounds": 2
        }
      ],
      "strayPressEventStringId": "mg_bridge_slip",
      "blocking": false,
      "goal": "4라운드, 라운드마다 진행률 25%. 쉼표에서 누르면 미끄러지는 연출만 나오고 진행은 계속",
      "rewardId": "reward_mg_bridge",
      "bgmTrackId": "bgm_base",
      "saveOnClear": "save_after_mg_bridge",
      "continuous": {
        "previewRounds": [
          0
        ],
        "gapBars": 0,
        "roundResultAt": "lastNoteWindowClose",
        "roundFeedbackBeats": 1,
        "endResultBars": 1
      }
    }
  },
  "rewards": {
    "reward_mg_armor": {
      "appliesTo": "battle_t1",
      "type": "startHeal",
      "measure": "stagePassRatio",
      "tiers": [
        {
          "minAchievement": 0.75,
          "heal": 20,
          "stringId": "reward_great"
        },
        {
          "minAchievement": 0,
          "heal": 0,
          "stringId": "reward_none"
        }
      ],
      "applyId": "reward_mg_armor",
      "note": "4조각 중 3조각 이상 성공(0.75)이면 +20. measure가 stagePassRatio면 성공 라운드 수 / 4로 잰다. 기술 연결 전에는 지금처럼 노트 달성률에 0.75를 쓴다"
    },
    "reward_mg_bridge": {
      "appliesTo": "battle_t2",
      "type": "startHeal",
      "tiers": [
        {
          "minAchievement": 0.9,
          "heal": 20,
          "stringId": "reward_great"
        },
        {
          "minAchievement": 0.6,
          "heal": 10,
          "stringId": "reward_good"
        },
        {
          "minAchievement": 0,
          "heal": 0,
          "stringId": "reward_none"
        }
      ],
      "applyId": "reward_mg_bridge"
    }
  },
  "rest": {
    "camp_act1": {
      "nameStringId": "camp_name",
      "countInBars": 1,
      "patternId": "potion_p1",
      "healPerBeat": 10,
      "stopOnFirstMiss": true,
      "keepHealBeforeMiss": true,
      "missStringId": "camp_cough",
      "hitStringId": "camp_gulp",
      "applyId": "potion_act1",
      "bgmTrackId": "bgm_base"
    }
  },
  "scenes": [
    {
      "id": "title",
      "type": "title",
      "stringIds": [
        "title_game",
        "title_press_any_key",
        "title_new",
        "title_continue"
      ],
      "next": "opening",
      "bgmTrackId": "bgm_title"
    },
    {
      "id": "opening",
      "type": "cutscene",
      "stringIds": [
        "op_01",
        "op_02",
        "op_03",
        "op_04",
        "op_07"
      ],
      "next": "tutorial"
    },
    {
      "id": "tutorial",
      "type": "tutorial",
      "stringIds": [
        "tut_01",
        "tut_02",
        "tut_03",
        "tut_04",
        "tut_lane_chord"
      ],
      "patternIds": [
        "tut_p1",
        "tut_p1",
        "tut_p2",
        "tut_p2"
      ],
      "damage": false,
      "next": "act1_card",
      "flow": {
        "stringIds": [
          "tut_01",
          "tut_02_flow",
          "tut_03",
          "tut_04_flow",
          "tut_lane_chord"
        ],
        "cellIds": [
          "c_h4",
          "c_h3",
          "c_he_b",
          "c_hx_a"
        ],
        "memo": "묶음 2(GAME_RELEASE=2)용. 첫 셀 c_h4는 시범 1마디 뒤 입력, c_he_b·c_hx_a에서 빨간 별(방어) 노트를 처음 연습한다. 피해 없음. 묶음 1은 위 stringIds·patternIds를 그대로 쓴다",
        "captionMode": "pageThenNotes",
        "pages": [
          [
            "tut_01",
            "tut_02_flow"
          ],
          [
            "tut_03"
          ],
          [
            "tut_04_flow"
          ],
          [
            "tut_lane_chord"
          ]
        ],
        "previewSteps": [
          0,
          1,
          2,
          3
        ],
        "pageMinMs": 1200,
        "pageAdvance": "anyKeyExceptEsc",
        "countInBars": 1,
        "stepEndBeats": 1,
        "suppressStringIds": [
          "prepare_input",
          "turn_preview"
        ],
        "inputBars": 2,
        "prepareBeatsAfterFirst": 2
      }
    },
    {
      "id": "act1_card",
      "type": "actCard",
      "stringIds": [
        "act1_card"
      ],
      "next": "interlude_a"
    },
    {
      "id": "interlude_a",
      "type": "cutscene",
      "stringIds": [
        "a1_a_01",
        "a1_a_03"
      ],
      "next": "mg_armor"
    },
    {
      "id": "mg_armor",
      "type": "minigame",
      "minigameId": "mg_armor",
      "next": "interlude_a2"
    },
    {
      "id": "interlude_a2",
      "type": "cutscene",
      "stringIds": [
        "a1_a_05",
        "a1_a_06"
      ],
      "next": "battle_t1"
    },
    {
      "id": "battle_t1",
      "type": "battle",
      "battleId": "battle_t1",
      "next": "interlude_b"
    },
    {
      "id": "interlude_b",
      "type": "cutscene",
      "stringIds": [
        "a1_b_01",
        "a1_b_03"
      ],
      "next": "mg_bridge"
    },
    {
      "id": "mg_bridge",
      "type": "minigame",
      "minigameId": "mg_bridge",
      "next": "interlude_b2"
    },
    {
      "id": "interlude_b2",
      "type": "cutscene",
      "stringIds": [
        "a1_b_06",
        "a1_b_07"
      ],
      "next": "battle_t2"
    },
    {
      "id": "battle_t2",
      "type": "battle",
      "battleId": "battle_t2",
      "next": "interlude_c"
    },
    {
      "id": "interlude_c",
      "type": "cutscene",
      "stringIds": [
        "a1_c_04",
        "a1_c_05"
      ],
      "next": "camp_act1"
    },
    {
      "id": "camp_act1",
      "type": "rest",
      "restId": "camp_act1",
      "next": "interlude_c2"
    },
    {
      "id": "interlude_c2",
      "type": "cutscene",
      "stringIds": [
        "a1_c_06"
      ],
      "next": "act1_save"
    },
    {
      "id": "act1_save",
      "type": "actEndSave",
      "stringIds": [
        "save_act_end",
        "growth_maxhp"
      ],
      "growthApplyId": "growth_act1",
      "next": "act1_complete"
    },
    {
      "id": "act1_complete",
      "type": "mvpComplete",
      "stringIds": [
        "complete_title",
        "complete_body",
        "complete_restart",
        "complete_replay_act1",
        "complete_view_record"
      ],
      "next": null
    }
  ],
  "saveState": {
    "fields": [
      "saveVersion",
      "actId",
      "lastCompletedPoint",
      "party.maxHp",
      "party.hp",
      "appliedIds",
      "pendingRewards",
      "settings.masterVolume",
      "settings.latencyOffsetMs",
      "act1Cleared",
      "playRecord"
    ],
    "completionPoints": [
      "save_after_mg_armor",
      "save_after_battle_t1",
      "save_after_mg_bridge",
      "save_after_battle_t2",
      "act1_save"
    ],
    "appliedIdsExamples": [
      "reward_mg_armor",
      "reward_mg_bridge",
      "potion_act1",
      "growth_act1"
    ],
    "resumeRule": "마지막 완료 지점 다음 장면부터. act1Cleared면 완료 화면으로"
  },
  "playRecord": {
    "fields": [
      "actElapsedSeconds",
      "battles[].battleId",
      "battles[].rounds",
      "battles[].seconds",
      "battles[].retries",
      "battles[].hpLeft",
      "averageAchievement",
      "judgeCounts.perfect",
      "judgeCounts.good",
      "judgeCounts.miss",
      "strayPressCount",
      "inputSource"
    ],
    "inputSourceValues": [
      "human",
      "auto"
    ]
  },
  "lanes": {
    "order": [
      "hero",
      "enemy"
    ],
    "memo": "왼쪽→오른쪽. 판정선 하나(가로)"
  }
};
