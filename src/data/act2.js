/* 사용자 변경13 디자인 데이터 원문 반영(레인·합류9줄·맛보기). */
var DATA_ACT2 = {
  "version": 1,
  "actId": "act2",
  "status": "draft",
  "memo": "게임디자인팀 2막 초안(TASK#317, 사용자 변경 13 레인 개정 TASK#327). 기술 연결 전 문서용. 설명: docs/구체화/제2막 데이터.md",
  "tempo": {
    "bpm": 115,
    "beatsPerBar": 4,
    "gridPerBar": 8
  },
  "tuning": {
    "party": {
      "maxHp": 110,
      "startHp": 110,
      "note": "1막 막 끝 성장 +10(growth_act1) 뒤 값. 시작 HP는 저장된 현재 HP를 쓴다. 시뮬레이션은 가득 찬 110으로 계산"
    },
    "hero": {
      "fullDamage": 10
    },
    "mage": {
      "fullDamage": 15,
      "action": "magic",
      "note": "법사 노트 1개 만점 피해(PERFECT). GOOD은 0.6배. 콤보 보너스는 용사와 같이 받는다"
    },
    "judge": {
      "perfectMs": 70,
      "goodMs": 150,
      "achievement": {
        "perfect": 1,
        "good": 0.6,
        "miss": 0
      }
    },
    "strayPress": {
      "penaltyPerPress": 0.1,
      "penaltyMax": 0.3,
      "actMultiplier": {
        "act2": 1
      }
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
    "notes": {
      "travelMs": 1600,
      "minTravelMs": 1000
    },
    "transform": {
      "at": 0.5,
      "overflowDamage": "discard",
      "once": true,
      "restSeconds": 5
    },
    "growth": {
      "act2": {
        "applyId": "growth_act2",
        "maxHpPlus": 10,
        "healCurrent": false
      }
    },
    "defeat": {
      "restart": "currentBattle",
      "restoreHp": "battleStartHpWithFloor",
      "restoreFloorRatio": 0.7,
      "restoreRound": "ceil",
      "resetSeenPatterns": true
    },
    "actCard": {
      "enterBeats": 2,
      "holdBeats": 4,
      "exitBeats": 2
    }
  },
  "noteKinds": {
    "H": {
      "owner": "hero",
      "lane": "hero",
      "action": "attack",
      "shape": "medal",
      "instrument": "inst_hero"
    },
    "M": {
      "owner": "mage",
      "lane": "mage",
      "action": "magic",
      "shape": "diamond",
      "instrument": "inst_mage"
    },
    "E": {
      "owner": "enemy",
      "lane": "enemy",
      "action": "defend",
      "shape": "spikeStar"
    }
  },
  "cells": {
    "c_m4": {
      "bars": 1,
      "lanes": {
        "mage": "10101010"
      },
      "notes": {
        "mage": 4
      },
      "presses": 4,
      "chords": 0,
      "offbeat": false,
      "memo": "맛보기: 법사 정박 4번"
    },
    "c_hm_a": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00100010"
      },
      "notes": {
        "hero": 2,
        "mage": 2
      },
      "presses": 4,
      "chords": 0,
      "offbeat": false,
      "memo": "용사 1·3박, 법사 2·4박 번갈아"
    },
    "c_hm_uni": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "10101010"
      },
      "notes": {
        "hero": 4,
        "mage": 4
      },
      "presses": 4,
      "chords": 4,
      "offbeat": false,
      "memo": "맛보기: 용사+법사 정박 4번 모두 동시"
    },
    "c_hm_u2": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "10001000"
      },
      "notes": {
        "hero": 4,
        "mage": 2
      },
      "presses": 4,
      "chords": 2,
      "offbeat": false,
      "memo": "1·3박 용사+법사 동시"
    },
    "c_hm_x1": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "01000100"
      },
      "notes": {
        "hero": 4,
        "mage": 2
      },
      "presses": 6,
      "chords": 0,
      "offbeat": true,
      "memo": "교차: 용사 정박, 법사 1&·3&"
    },
    "c_hm_x2": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "00010001"
      },
      "notes": {
        "hero": 4,
        "mage": 2
      },
      "presses": 6,
      "chords": 0,
      "offbeat": true,
      "memo": "교차: 용사 정박, 법사 2&·4&"
    },
    "c_hm_run": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00111000"
      },
      "notes": {
        "hero": 2,
        "mage": 3
      },
      "presses": 4,
      "chords": 1,
      "offbeat": true,
      "memo": "법사 2·2&·3 연타, 3박은 용사와 동시"
    },
    "c_hm_sync": {
      "bars": 1,
      "lanes": {
        "hero": "10100000",
        "mage": "00011011"
      },
      "notes": {
        "hero": 2,
        "mage": 4
      },
      "presses": 6,
      "chords": 0,
      "offbeat": true,
      "memo": "용사 1·2박 뒤 법사 당김음 2&·3·4·4&"
    },
    "c_hm_dense": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "01010101"
      },
      "notes": {
        "hero": 4,
        "mage": 4
      },
      "presses": 8,
      "chords": 0,
      "offbeat": true,
      "memo": "용사·법사 8분 번갈아(가장 빽빽)"
    },
    "c_hme_a": {
      "bars": 1,
      "lanes": {
        "hero": "10100000",
        "mage": "00001000",
        "enemy": "00000010"
      },
      "notes": {
        "hero": 2,
        "mage": 1,
        "enemy": 1
      },
      "presses": 4,
      "chords": 0,
      "offbeat": false,
      "memo": "용사 1·2, 법사 3, 막기 4"
    },
    "c_hme_b": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "enemy": "00100010"
      },
      "notes": {
        "hero": 4,
        "enemy": 2
      },
      "presses": 4,
      "chords": 2,
      "offbeat": false,
      "memo": "2·4박 용사+막기 동시"
    },
    "c_hme_c": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "01000100",
        "enemy": "00100010"
      },
      "notes": {
        "hero": 2,
        "mage": 2,
        "enemy": 2
      },
      "presses": 6,
      "chords": 0,
      "offbeat": true,
      "memo": "세 레인 교차: 용사 1·3, 법사 1&·3&, 막기 2·4"
    },
    "c_t3_ee": {
      "bars": 1,
      "lanes": {
        "hero": "10100000",
        "mage": "00010000",
        "enemy": "00001100"
      },
      "notes": {
        "hero": 2,
        "mage": 1,
        "enemy": 2
      },
      "presses": 5,
      "chords": 0,
      "offbeat": true,
      "memo": "호루라기 '삑삑' 3·3& 막기"
    },
    "c_t3_big": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "10000010",
        "enemy": "00000010"
      },
      "notes": {
        "hero": 4,
        "mage": 2,
        "enemy": 1
      },
      "presses": 4,
      "chords": 2,
      "offbeat": false,
      "memo": "4박 세 레인 동시(용사+법사+막기)"
    },
    "c_t4_ea": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "01100000",
        "enemy": "00000110"
      },
      "notes": {
        "hero": 2,
        "mage": 2,
        "enemy": 2
      },
      "presses": 6,
      "chords": 0,
      "offbeat": true,
      "memo": "국자 '탁탁' 3&·4 막기"
    },
    "c_t4_eb": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "00010001",
        "enemy": "10000010"
      },
      "notes": {
        "hero": 4,
        "mage": 2,
        "enemy": 2
      },
      "presses": 6,
      "chords": 2,
      "offbeat": true,
      "memo": "냄비 뚜껑 1·4박 막기+용사 동시, 법사 2&·4&"
    },
    "c_hme_d": {
      "bars": 1,
      "lanes": {
        "hero": "11001000",
        "mage": "00100000",
        "enemy": "00001001"
      },
      "notes": {
        "hero": 3,
        "mage": 1,
        "enemy": 2
      },
      "presses": 5,
      "chords": 1,
      "offbeat": true,
      "memo": "용사 1·1&, 법사 2, 3박 용사+막기 동시, 4& 막기"
    }
  },
  "enemies": {
    "t3": {
      "nameIds": [
        "enemy_t3_lv1",
        "enemy_t3_lv2"
      ],
      "transformStringId": "transform_t3",
      "spriteLayers": [
        "t3_lv1",
        "t3_lv2"
      ],
      "defendSynth": "demo_whistle",
      "transformStringIds": [
        "transform_t3_a",
        "transform_t3_b"
      ]
    },
    "t4": {
      "nameIds": [
        "enemy_t4_lv1",
        "enemy_t4_lv2"
      ],
      "transformStringId": "transform_t4",
      "spriteLayers": [
        "t4_lv1",
        "t4_lv2"
      ],
      "defendSynth": "demo_ladle",
      "transformStringIds": [
        "transform_t4_a",
        "transform_t4_b"
      ]
    }
  },
  "battles": {
    "battle_t3": {
      "enemyId": "t3",
      "bgmTrackId": "bgm_battle",
      "saveOnClear": "save_after_battle_t3",
      "flow": {
        "version": 3,
        "maxHp": 1100,
        "transformAt": 0.5,
        "missDamage": 6,
        "repeatMissDamage": 4,
        "repeatPhraseDamageCap": 12,
        "phases": [
          {
            "phrases": [
              [
                "c_hm_a",
                "c_hm_u2",
                "c_hme_b",
                "c_hme_a"
              ],
              [
                "c_hm_u2",
                "c_hm_x1",
                "c_hme_b",
                "c_hm_a"
              ],
              [
                "c_hm_x1",
                "c_hm_u2",
                "c_hme_a",
                "c_hm_x1"
              ],
              [
                "c_hme_b",
                "c_hm_x1",
                "c_hm_u2",
                "c_hme_a"
              ]
            ],
            "plannedBars": 16
          },
          {
            "phrases": [
              [
                "c_hm_run",
                "c_hm_x1",
                "c_t3_ee",
                "c_hm_u2"
              ],
              [
                "c_hme_c",
                "c_hm_run",
                "c_t3_big",
                "c_hme_b"
              ],
              [
                "c_hm_x1",
                "c_t3_ee",
                "c_hm_run",
                "c_hme_c"
              ],
              [
                "c_t3_big",
                "c_hm_run",
                "c_t3_ee",
                "c_hme_a"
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
      },
      "missDamage": 6
    },
    "battle_t4": {
      "enemyId": "t4",
      "bgmTrackId": "bgm_battle",
      "saveOnClear": "save_after_battle_t4",
      "flow": {
        "version": 3,
        "maxHp": 1300,
        "transformAt": 0.5,
        "missDamage": 7,
        "repeatMissDamage": 5,
        "repeatPhraseDamageCap": 15,
        "phases": [
          {
            "phrases": [
              [
                "c_hm_u2",
                "c_hm_x2",
                "c_t4_ea",
                "c_hm_sync"
              ],
              [
                "c_hm_x2",
                "c_hme_c",
                "c_hm_sync",
                "c_t4_ea"
              ],
              [
                "c_hm_sync",
                "c_t4_ea",
                "c_hm_x2",
                "c_hme_c"
              ],
              [
                "c_hme_c",
                "c_hm_sync",
                "c_t4_ea",
                "c_hm_x2"
              ]
            ],
            "plannedBars": 16
          },
          {
            "phrases": [
              [
                "c_hm_run",
                "c_t4_eb",
                "c_hm_dense",
                "c_hm_x2"
              ],
              [
                "c_hme_d",
                "c_hm_dense",
                "c_t4_eb",
                "c_hm_sync"
              ],
              [
                "c_hm_dense",
                "c_hm_run",
                "c_hme_d",
                "c_hm_sync"
              ],
              [
                "c_t4_eb",
                "c_hm_run",
                "c_hme_d",
                "c_hm_x2"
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
          7,
          11
        ],
        "repeatMissDamageByPhase": [
          5,
          8
        ],
        "repeatPhraseDamageCapByPhase": [
          15,
          22
        ]
      },
      "missDamage": 7
    }
  },
  "minigames": {
    "mg_spell": {
      "nameStringId": "mg_spell_name",
      "goalStringId": "mg_spell_goal",
      "isMageTaste": true,
      "cellIds": [
        "c_m4",
        "c_m4",
        "c_hm_a",
        "c_hm_uni"
      ],
      "flow": "previewFirstThenContinuous",
      "stages": [
        {
          "partStringId": "mg_spell_part_1",
          "rounds": 1
        },
        {
          "partStringId": "mg_spell_part_2",
          "rounds": 1
        },
        {
          "partStringId": "mg_spell_part_3",
          "rounds": 1
        },
        {
          "partStringId": "mg_spell_part_4",
          "rounds": 1
        }
      ],
      "stagePassRatio": 0.5,
      "stageFailStringId": "mg_spell_fail",
      "blocking": false,
      "damage": false,
      "hintStringIds": [
        "tut_mage_01",
        "tut_mage_02"
      ],
      "goal": "법사 맛보기(1회). 4라운드: 법사 레인만 2번 → 용사·법사 번갈아 1번 → 둘이 동시 1번. 실패해도 진행. 보상은 4번 중 3번 이상 성공",
      "rewardMeasure": "stagePassRatio",
      "rewardId": "reward_mg_spell",
      "bgmTrackId": "bgm_base",
      "saveOnClear": "save_after_mg_spell",
      "hintAtRounds": [
        0,
        2
      ],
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
    "mg_firefly": {
      "nameStringId": "mg_firefly_name",
      "goalStringId": "mg_firefly_goal",
      "cellIds": [
        "c_hm_a",
        "c_hm_u2",
        "c_hm_x1",
        "c_hm_x2"
      ],
      "flow": "previewFirstThenContinuous",
      "stages": [
        {
          "partStringId": "mg_firefly_part_1",
          "rounds": 2
        },
        {
          "partStringId": "mg_firefly_part_2",
          "rounds": 2
        }
      ],
      "strayPressEventStringId": "mg_firefly_fly",
      "blocking": false,
      "damage": false,
      "goal": "4라운드, 라운드마다 길 밝기 25%. 맞힌 노트마다 반딧불 1마리가 켜진다. 쉼표에서 누르면 반딧불이 날아가는 연출만, 진행은 계속",
      "rewardId": "reward_mg_firefly",
      "bgmTrackId": "bgm_base",
      "saveOnClear": "save_after_mg_firefly",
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
    "reward_mg_spell": {
      "appliesTo": "battle_t3",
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
      "applyId": "reward_mg_spell"
    },
    "reward_mg_firefly": {
      "appliesTo": "battle_t4",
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
      "applyId": "reward_mg_firefly"
    }
  },
  "rest": {
    "camp_act2": {
      "nameStringId": "camp_name",
      "countInBars": 1,
      "patternGrid": "10101010",
      "healPerBeat": 10,
      "stopOnFirstMiss": true,
      "keepHealBeforeMiss": true,
      "missStringId": "camp_cough",
      "hitStringId": "camp_gulp",
      "applyId": "potion_act2",
      "bgmTrackId": "bgm_base"
    }
  },
  "scenes": [
    {
      "id": "act2_card",
      "type": "actCard",
      "stringIds": [
        "act2_card"
      ],
      "next": "interlude_d"
    },
    {
      "id": "interlude_d",
      "type": "cutscene",
      "stringIds": [
        "a2_j_01",
        "a2_j_02",
        "a2_j_03",
        "a2_j_04",
        "a2_j_05",
        "a2_j_06",
        "a2_j_07",
        "a2_j_08",
        "a2_j_09"
      ],
      "partyJoin": "mage",
      "next": "mg_spell",
      "direction": "제2막 데이터.md 6장 법사 합류 장면 대본"
    },
    {
      "id": "mg_spell",
      "type": "minigame",
      "minigameId": "mg_spell",
      "next": "interlude_d2"
    },
    {
      "id": "interlude_d2",
      "type": "cutscene",
      "stringIds": [
        "a2_d_05",
        "a2_d_06"
      ],
      "next": "battle_t3"
    },
    {
      "id": "battle_t3",
      "type": "battle",
      "battleId": "battle_t3",
      "next": "interlude_e"
    },
    {
      "id": "interlude_e",
      "type": "cutscene",
      "stringIds": [
        "a2_e_01",
        "a2_e_02"
      ],
      "next": "mg_firefly"
    },
    {
      "id": "mg_firefly",
      "type": "minigame",
      "minigameId": "mg_firefly",
      "next": "interlude_e2"
    },
    {
      "id": "interlude_e2",
      "type": "cutscene",
      "stringIds": [
        "a2_e_03",
        "a2_e_04"
      ],
      "next": "battle_t4"
    },
    {
      "id": "battle_t4",
      "type": "battle",
      "battleId": "battle_t4",
      "next": "interlude_f"
    },
    {
      "id": "interlude_f",
      "type": "cutscene",
      "stringIds": [
        "a2_f_01",
        "a2_f_02"
      ],
      "next": "camp_act2"
    },
    {
      "id": "camp_act2",
      "type": "rest",
      "restId": "camp_act2",
      "next": "interlude_f2"
    },
    {
      "id": "interlude_f2",
      "type": "cutscene",
      "stringIds": [
        "a2_f_03"
      ],
      "next": "act2_save"
    },
    {
      "id": "act2_save",
      "type": "actEndSave",
      "stringIds": [
        "save_act_end",
        "growth_maxhp"
      ],
      "growthApplyId": "growth_act2",
      "next": "act2_complete"
    },
    {
      "id": "act2_complete",
      "type": "mvpComplete",
      "stringIds": [
        "complete2_title",
        "complete_body",
        "complete_restart",
        "complete2_replay_act2",
        "complete_view_record"
      ],
      "next": null
    }
  ],
  "saveState": {
    "addFields": [
      "act2Cleared"
    ],
    "completionPoints": [
      "save_after_mg_spell",
      "save_after_battle_t3",
      "save_after_mg_firefly",
      "save_after_battle_t4",
      "act2_save"
    ],
    "appliedIdsExamples": [
      "reward_mg_spell",
      "reward_mg_firefly",
      "potion_act2",
      "growth_act2"
    ]
  },
  "lanes": {
    "order": [
      "hero",
      "mage",
      "enemy"
    ],
    "memo": "왼쪽→오른쪽: 용사, 법사, 적 공격. 판정선 하나(가로). 3막부터 hero, mage, healer, enemy"
  }
};
var STRINGS_ACT2 = {
  "a2_j_01": "종이달 언덕에 오르자, 반짝반짝 별 가루가 흩날렸어요.",
  "a2_j_02": "잠깐! 거기 꼬마 용사, 멈춰!",
  "a2_j_03": "누, 누구야?!",
  "a2_j_04": "나는 별을 부르는 법사야. 얍!",
  "a2_j_05": "퐁! 별 대신 꽃가루가 피어올랐어요.",
  "a2_j_06": "에헴… 박자를 놓쳐서 그래. 맞추면 진짜 나와!",
  "a2_j_07": "혼자 대마왕한테 가는 거지? 나도 갈래!",
  "a2_j_08": "좋아! 같이 가자, 법사!",
  "a2_j_09": "법사가 원정대에 들어왔어요!",
  "act2_card": "제2막 · 종이달 언덕",
  "speaker_mage": "법사",
  "speaker_t3_lv1": "호루라기 기사",
  "speaker_t3_lv2": "호루라기 대장군",
  "speaker_t4_lv1": "국자 장군",
  "speaker_t4_lv2": "냄비 대장군",
  "enemy_t3_lv1": "호루라기 기사",
  "enemy_t3_lv2": "호루라기 대장군",
  "enemy_t4_lv1": "국자 장군",
  "enemy_t4_lv2": "냄비 대장군",
  "transform_t3": "호루라기 기사가 언덕 뒤로 숨었어요… 호루라기 대장군으로 변신했어요!",
  "transform_t4": "국자 장군이 솥 뒤로 숨었어요… 냄비 대장군으로 변신했어요!",
  "a2_d_05": "삑! 거기 둘, 줄 똑바로 서!",
  "a2_d_06": "호루라기 기사다! 박자 맞춰 가자!",
  "a2_e_01": "삐익… 오늘 훈련은 여기까지!",
  "a2_e_02": "어두워졌네. 반딧불을 깨워서 길을 밝히자!",
  "a2_e_03": "보글보글~ 국자 박자를 놓치면 국이 넘친다!",
  "a2_e_04": "걱정 마. 마법으로 휘휘 저어 줄게!",
  "a2_f_01": "아이고~ 내 냄비가 찌그러졌잖아!",
  "a2_f_02": "해냈다! 언덕에 박자가 돌아왔어!",
  "a2_f_03": "다음은 저 폭신폭신한 동굴이래. 같이 가자!",
  "mg_spell_name": "마법 주문 배우기",
  "mg_spell_goal": "보라 마름모가 선에 닿을 때 눌러요!",
  "mg_spell_part_1": "반짝 주문",
  "mg_spell_part_2": "빙글 주문",
  "mg_spell_part_3": "둘이 함께",
  "mg_spell_part_4": "마지막 주문",
  "mg_spell_fail": "어라? 꽃가루만 퐁 나왔어요!",
  "tut_mage_01": "보라 마름모는 가운데 줄로 와요. 선에 닿으면 눌러요!",
  "tut_mage_02": "두 줄에 같이 오면 한 번만 눌러요. 둘 다 성공해요!",
  "mg_firefly_name": "반딧불 밝히기",
  "mg_firefly_goal": "박자에 맞춰 누르면 반딧불이 켜져요!",
  "mg_firefly_part_1": "언덕길",
  "mg_firefly_part_2": "꼭대기",
  "mg_firefly_fly": "앗, 반딧불이 깜짝 놀라 날아갔어요!",
  "complete2_title": "「제2막 · 종이달 언덕」 완료!",
  "complete2_replay_act2": "제2막 다시 하기"
};
var SPEAKERS_ACT2 = {
  "a2_d_05": "speaker_t3_lv1",
  "a2_d_06": "speaker_hero",
  "a2_e_01": "speaker_t3_lv2",
  "a2_e_02": "speaker_mage",
  "a2_e_03": "speaker_t4_lv1",
  "a2_e_04": "speaker_mage",
  "a2_f_01": "speaker_t4_lv2",
  "a2_f_02": "speaker_mage",
  "a2_f_03": "speaker_mage",
  "a2_j_02": "speaker_unknown",
  "a2_j_03": "speaker_hero",
  "a2_j_04": "speaker_mage",
  "a2_j_06": "speaker_mage",
  "a2_j_07": "speaker_mage",
  "a2_j_08": "speaker_hero"
};
