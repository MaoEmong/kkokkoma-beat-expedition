/* 게임디자인팀 3막 데이터 초안 2판(TASK#393). game/src 아님 — 기술이 옮긴다. 바탕: game/src/data/act3.js(2026-11-24). 생성: 스크래치 gen/gen_act3_v2.py */
var DATA_ACT3 = {
  "version": 2,
  "actId": "act3",
  "status": "draft",
  "memo": "게임디자인팀 3막 초안 2판(TASK#393, 2026-11-25 사용자 결정 반영): ② 3막 몬스터를 자장가 거인(→꿈나라 거인)·훌라후프 회오리(→대회오리)로 되돌림 — 셀·HP·피해는 그대로 ③ 상태이상 2종(졸음·빙글빙글) + 힐러 해제·응원 ④ 3막 이름 '솜구름 동굴' 유지, '대마왕 성' → '지휘봉 성'. 설명: docs/구체화/상태이상·힐러 규칙.md",
  "tempo": {
    "bpm": 120,
    "beatsPerBar": 4,
    "gridPerBar": 8
  },
  "tuning": {
    "party": {
      "maxHp": 120,
      "startHp": 120,
      "note": "2막 막 끝 성장 +10(growth_act2) 뒤 값. 시작 HP는 저장된 현재 HP"
    },
    "hero": {
      "fullDamage": 10
    },
    "mage": {
      "fullDamage": 15,
      "action": "magic"
    },
    "healer": {
      "action": "heal",
      "healByGrade": {
        "perfect": 2,
        "good": 1,
        "miss": 0
      },
      "overflow": "neverOverflows(heal only below ratio)",
      "comboCounts": true,
      "note": "힐러 노트 1개 성공 = 파티 HP 회복. 적 피해 없음. 가득 차 있으면 버림. 콤보 보너스는 회복에 붙지 않는다",
      "priority": {
        "order": [
          "clearStatus",
          "healBelow",
          "cheer"
        ],
        "healBelowRatio": 0.7,
        "decideAt": "judgeTime",
        "cheerBonus": 0.3,
        "cheerBase": 0.2,
        "cheerGrowthPerActEnd": 0.05,
        "cheerAppliesTo": "nextInputWithHeroOrMage",
        "cheerStack": false,
        "laneHeadIcon": {
          "heal": "icon_healer_leaf",
          "cheer": "icon_healer_cheer",
          "clear": "icon_healer_clear"
        },
        "cheerStringId": "healer_cheer",
        "cheerSfx": "sfx_cheer",
        "memo": "결정 기록 164·173행(C-1·C-9). 힐러 노트를 맞히는 순간: 상태이상이 있으면 해제 → 체력이 최대의 70% 미만이면 회복(PERFECT +2·GOOD +1) → 아니면 응원(다음 용사·법사 입력 1번 위력 +20% + 마친 막마다 +5% = 3막 +30%)"
      }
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
        "act3": 1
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
      "act3": {
        "applyId": "growth_act3",
        "maxHpPlus": 10,
        "healCurrent": false,
        "note": "마왕전(130 BPM, 다음 단계) 전 최대 HP 130"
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
    },
    "status": {
      "sleep": {
        "bars": 4,
        "accPenalty": 0.03,
        "screenEffect": "notesAlpha70",
        "kidProp": "sleepyEyelids",
        "iconId": "icon_status_sleep",
        "noteLook": "starNavyMoon",
        "onStringId": "status_sleep_on",
        "memo": "약한 화면 효과 1종(★ C-4). accPenalty는 시뮬레이션 가정(반투명이 정확도를 3%p 깎는다고 봄), 게임 규칙 아님"
      },
      "dizzy": {
        "bars": 4,
        "attackMul": 0.8,
        "screenEffect": null,
        "kidProp": "paperStarsOverHead",
        "iconId": "icon_status_dizzy",
        "noteLook": "starOrangeSwirl",
        "onStringId": "status_dizzy_on",
        "memo": "소품만(★ C-4), 노트 흔들림 없음. 그동안 용사·법사 피해 ×0.8"
      },
      "unit": "party",
      "oneAtATime": "newReplacesOld",
      "refresh": "missAgainResetsBars",
      "clearStringId": "status_clear",
      "missStillDamages": true,
      "sfxOn": "sfx_status_on",
      "sfxClear": "sfx_status_clear",
      "memo": "특수 노트를 MISS하면 보통 MISS 피해 + 상태이상(4마디). 막으면 보통 막기. 4마디가 지나거나 힐러 노트 1개를 맞히면 풀린다"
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
    "L": {
      "owner": "healer",
      "lane": "healer",
      "action": "heal",
      "shape": "leaf",
      "instrument": "inst_healer"
    },
    "E": {
      "owner": "enemy",
      "lane": "enemy",
      "action": "defend",
      "shape": "spikeStar"
    }
  },
  "lanes": {
    "order": [
      "hero",
      "mage",
      "healer",
      "enemy"
    ],
    "layout": "4",
    "memo": "왼쪽→오른쪽. api_lanes.md 4레인 판 (4,8,86×286) + 왼쪽 열 +14 이동안 적용"
  },
  "cells": {
    "c_l4": {
      "bars": 1,
      "lanes": {
        "hero": "00000000",
        "mage": "00000000",
        "healer": "10101010",
        "enemy": "00000000"
      },
      "memo": "힐러 레인만 정박 4번",
      "notes": {
        "healer": 4
      },
      "presses": 4,
      "chords": 0,
      "offbeat": false
    },
    "c_hl_a": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00000000",
        "healer": "00100010",
        "enemy": "00000000"
      },
      "memo": "용사 1·3박, 힐러 2·4박 번갈아",
      "notes": {
        "hero": 2,
        "healer": 2
      },
      "presses": 4,
      "chords": 0,
      "offbeat": false
    },
    "c_hl_uni": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "00000000",
        "healer": "10001000",
        "enemy": "00000000"
      },
      "memo": "1·3박 용사+힐러 동시",
      "notes": {
        "hero": 4,
        "healer": 2
      },
      "presses": 4,
      "chords": 2,
      "offbeat": false
    },
    "c_hml_a": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00010001",
        "healer": "00100000",
        "enemy": "00000010"
      },
      "memo": "용사→힐러→법사 엇박→용사→막기→법사",
      "notes": {
        "hero": 2,
        "mage": 2,
        "healer": 1,
        "enemy": 1
      },
      "presses": 6,
      "chords": 0,
      "offbeat": true
    },
    "c_hml_b": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "01000100",
        "healer": "10000000",
        "enemy": "00000000"
      },
      "memo": "1박 용사+힐러 동시, 법사 1&·3&",
      "notes": {
        "hero": 4,
        "mage": 2,
        "healer": 1
      },
      "presses": 6,
      "chords": 1,
      "offbeat": true
    },
    "c_hml_c": {
      "bars": 1,
      "lanes": {
        "hero": "10100000",
        "mage": "00000101",
        "healer": "00001000",
        "enemy": "00000000"
      },
      "memo": "앞 용사, 3박 힐러, 뒤 법사 엇박",
      "notes": {
        "hero": 2,
        "mage": 2,
        "healer": 1
      },
      "presses": 5,
      "chords": 0,
      "offbeat": true
    },
    "c_hle_a": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00000000",
        "healer": "00100000",
        "enemy": "00000011"
      },
      "memo": "4박·4& 막기 2연타",
      "notes": {
        "hero": 2,
        "healer": 1,
        "enemy": 2
      },
      "presses": 5,
      "chords": 0,
      "offbeat": true
    },
    "c_hmle_a": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00100001",
        "healer": "00001000",
        "enemy": "00000010"
      },
      "memo": "3박 용사+힐러 동시, 4박 막기",
      "notes": {
        "hero": 2,
        "mage": 2,
        "healer": 1,
        "enemy": 1
      },
      "presses": 5,
      "chords": 1,
      "offbeat": true
    },
    "c_hml_sync": {
      "bars": 1,
      "lanes": {
        "hero": "10100000",
        "mage": "00011011",
        "healer": "00001000",
        "enemy": "00000000"
      },
      "memo": "법사 당김음 + 3박 법사+힐러 동시",
      "notes": {
        "hero": 2,
        "mage": 4,
        "healer": 1
      },
      "presses": 6,
      "chords": 1,
      "offbeat": true
    },
    "c_hml_dense": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "01010101",
        "healer": "10001000",
        "enemy": "00000000"
      },
      "memo": "8분 번갈아 + 1·3박 힐러 동시(가장 어려움)",
      "notes": {
        "hero": 4,
        "mage": 4,
        "healer": 2
      },
      "presses": 8,
      "chords": 2,
      "offbeat": true
    },
    "c_t5_web": {
      "bars": 1,
      "lanes": {
        "hero": "10100000",
        "mage": "00010000",
        "healer": "10000000",
        "enemy": "00001010"
      },
      "memo": "자장가 거인 '쿨쿨' 3·4박 막기(4박 = 졸음 특수 노트 자리)",
      "notes": {
        "hero": 2,
        "mage": 1,
        "healer": 1,
        "enemy": 2
      },
      "presses": 5,
      "chords": 1,
      "offbeat": true
    },
    "c_t5_big": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "00100010",
        "healer": "10000000",
        "enemy": "00000010"
      },
      "memo": "4박 용사+법사+막기 세 레인 동시",
      "notes": {
        "hero": 4,
        "mage": 2,
        "healer": 1,
        "enemy": 1
      },
      "presses": 4,
      "chords": 3,
      "offbeat": false
    },
    "c_t5_snap": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "01000100",
        "healer": "00100000",
        "enemy": "00000011"
      },
      "memo": "꿈나라 거인 오르골 2연타, 7입력",
      "notes": {
        "hero": 2,
        "mage": 2,
        "healer": 1,
        "enemy": 2
      },
      "presses": 7,
      "chords": 0,
      "offbeat": true
    },
    "c_t6_pop": {
      "bars": 1,
      "lanes": {
        "hero": "10001010",
        "mage": "00000001",
        "healer": "00001000",
        "enemy": "00110000"
      },
      "memo": "훌라후프 회오리 '휘잉' 2·2&박 막기(2&박 = 빙글빙글 특수 노트 자리)",
      "notes": {
        "hero": 3,
        "mage": 1,
        "healer": 1,
        "enemy": 2
      },
      "presses": 6,
      "chords": 1,
      "offbeat": true
    },
    "c_t6_pop2": {
      "bars": 1,
      "lanes": {
        "hero": "10101000",
        "mage": "01000000",
        "healer": "10000000",
        "enemy": "00000111"
      },
      "memo": "대회오리 3&·4·4& 막기 3연타(4박 = 빙글빙글 특수 노트 자리)",
      "notes": {
        "hero": 3,
        "mage": 1,
        "healer": 1,
        "enemy": 3
      },
      "presses": 7,
      "chords": 1,
      "offbeat": true
    },
    "c_hmle_big": {
      "bars": 1,
      "lanes": {
        "hero": "10001010",
        "mage": "00100011",
        "healer": "10000000",
        "enemy": "00000010"
      },
      "memo": "4박 용사+법사+막기 세 레인 동시",
      "notes": {
        "hero": 3,
        "mage": 3,
        "healer": 1,
        "enemy": 1
      },
      "presses": 5,
      "chords": 2,
      "offbeat": true
    },
    "c_hm_x1": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "01000100",
        "healer": "00000000",
        "enemy": "00000000"
      },
      "memo": "교차: 용사 정박, 법사 1&·3& (2막 셀)",
      "notes": {
        "hero": 4,
        "mage": 2
      },
      "presses": 6,
      "chords": 0,
      "offbeat": true
    },
    "c_hm_x2": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "00010001",
        "healer": "00000000",
        "enemy": "00000000"
      },
      "memo": "교차: 용사 정박, 법사 2&·4& (2막 셀)",
      "notes": {
        "hero": 4,
        "mage": 2
      },
      "presses": 6,
      "chords": 0,
      "offbeat": true
    },
    "c_hm_run": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00111000",
        "healer": "00000000",
        "enemy": "00000000"
      },
      "memo": "법사 2·2&·3 연타, 3박은 용사와 동시 (2막 셀)",
      "notes": {
        "hero": 2,
        "mage": 3
      },
      "presses": 4,
      "chords": 1,
      "offbeat": true
    },
    "c_hme_c": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "01000100",
        "healer": "00000000",
        "enemy": "00100010"
      },
      "memo": "세 레인 교차: 용사 1·3, 법사 1&·3&, 막기 2·4 (2막 셀)",
      "notes": {
        "hero": 2,
        "mage": 2,
        "enemy": 2
      },
      "presses": 6,
      "chords": 0,
      "offbeat": true
    }
  },
  "enemies": {
    "t5": {
      "nameIds": [
        "enemy_t5_lv1",
        "enemy_t5_lv2"
      ],
      "transformStringId": "transform_t5",
      "spriteLayers": [
        "t5_lv1",
        "t5_lv2"
      ],
      "defendSynth": "demo_lullaby",
      "transformStringIds": [
        "transform_t5_a",
        "transform_t5_b"
      ],
      "defendSynthByPhase": [
        "demo_lullaby",
        "demo_musicbox"
      ],
      "statusKind": "sleep",
      "art": "자장가 거인 → 꿈나라 거인(아트·사운드 요청서 1장). spriteLayers id는 그대로 두고 그림만 바꾼다",
      "defeatPropRoll": "pillow"
    },
    "t6": {
      "nameIds": [
        "enemy_t6_lv1",
        "enemy_t6_lv2"
      ],
      "transformStringId": "transform_t6",
      "spriteLayers": [
        "t6_lv1",
        "t6_lv2"
      ],
      "defendSynth": "demo_hoop",
      "transformStringIds": [
        "transform_t6_a",
        "transform_t6_b"
      ],
      "defendSynthByPhase": [
        "demo_hoop",
        "demo_hoop_big"
      ],
      "statusKind": "dizzy",
      "art": "훌라후프 회오리 → 대회오리(아트·사운드 요청서 2장)",
      "defeatPropRoll": "hoop"
    }
  },
  "battles": {
    "battle_t5": {
      "enemyId": "t5",
      "bgmTrackId": "battle3_t5",
      "crisisTrackId": "battle3_crisis",
      "saveOnClear": "save_after_battle_t5",
      "missDamage": 9,
      "flow": {
        "version": 3,
        "maxHp": 950,
        "transformAt": 0.5,
        "missDamage": 9,
        "repeatMissDamage": 6,
        "repeatPhraseDamageCap": 18,
        "missDamageByPhase": [
          9,
          13
        ],
        "repeatMissDamageByPhase": [
          6,
          8
        ],
        "repeatPhraseDamageCapByPhase": [
          18,
          24
        ],
        "phases": [
          {
            "phrases": [
              [
                "c_hl_uni",
                "c_hml_a",
                "c_hl_uni",
                "c_hme_c"
              ],
              [
                "c_hml_a",
                "c_t5_web",
                "c_hle_a",
                "c_hl_uni"
              ],
              [
                "c_t5_web",
                "c_hml_b",
                "c_hml_a",
                "c_hle_a"
              ],
              [
                "c_hml_b",
                "c_t5_web",
                "c_hm_x1",
                "c_hml_a"
              ]
            ],
            "plannedBars": 16
          },
          {
            "phrases": [
              [
                "c_t5_big",
                "c_hml_b",
                "c_t5_snap",
                "c_hmle_a"
              ],
              [
                "c_hm_run",
                "c_t5_big",
                "c_hmle_a",
                "c_t5_web"
              ],
              [
                "c_t5_snap",
                "c_hml_a",
                "c_t5_big",
                "c_hm_run"
              ],
              [
                "c_hmle_a",
                "c_t5_snap",
                "c_hml_b",
                "c_t5_big"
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
        "statusNotes": [
          {
            "phase": 0,
            "seqIndex": 5,
            "step": 6,
            "status": "sleep"
          },
          {
            "phase": 0,
            "seqIndex": 13,
            "step": 6,
            "status": "sleep"
          },
          {
            "phase": 1,
            "seqIndex": 7,
            "step": 6,
            "status": "sleep"
          }
        ],
        "statusNotesMemo": "seqIndex는 그 단계 phrases를 이어 붙인 셀 순서(0부터). 반복(cyclePhrasesNoDemo) 때도 같은 자리. 처음 보는 셀 시범에서는 특수 노트도 윤곽으로 보인다"
      }
    },
    "battle_t6": {
      "enemyId": "t6",
      "bgmTrackId": "battle3_t6",
      "crisisTrackId": "battle3_crisis",
      "saveOnClear": "save_after_battle_t6",
      "missDamage": 10,
      "flow": {
        "version": 3,
        "maxHp": 1300,
        "transformAt": 0.5,
        "missDamage": 10,
        "repeatMissDamage": 6,
        "repeatPhraseDamageCap": 18,
        "missDamageByPhase": [
          10,
          15
        ],
        "repeatMissDamageByPhase": [
          6,
          9
        ],
        "repeatPhraseDamageCapByPhase": [
          18,
          27
        ],
        "phases": [
          {
            "phrases": [
              [
                "c_hml_b",
                "c_hml_sync",
                "c_t6_pop",
                "c_hm_x2"
              ],
              [
                "c_hml_sync",
                "c_hmle_a",
                "c_hml_c",
                "c_t6_pop"
              ],
              [
                "c_hm_x2",
                "c_t6_pop",
                "c_hml_sync",
                "c_hmle_a"
              ],
              [
                "c_hml_c",
                "c_hml_sync",
                "c_t6_pop",
                "c_hml_b"
              ]
            ],
            "plannedBars": 16
          },
          {
            "phrases": [
              [
                "c_t6_pop2",
                "c_hml_dense",
                "c_hmle_big",
                "c_hml_sync"
              ],
              [
                "c_hml_dense",
                "c_t6_pop2",
                "c_hm_x2",
                "c_hmle_big"
              ],
              [
                "c_hmle_big",
                "c_hml_dense",
                "c_t6_pop2",
                "c_hml_c"
              ],
              [
                "c_t6_pop2",
                "c_hmle_big",
                "c_hml_dense",
                "c_t6_pop2"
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
        "statusNotes": [
          {
            "phase": 0,
            "seqIndex": 7,
            "step": 3,
            "status": "dizzy"
          },
          {
            "phase": 1,
            "seqIndex": 5,
            "step": 6,
            "status": "dizzy"
          },
          {
            "phase": 1,
            "seqIndex": 12,
            "step": 6,
            "status": "dizzy"
          }
        ],
        "statusNotesMemo": "seqIndex는 그 단계 phrases를 이어 붙인 셀 순서(0부터). 반복(cyclePhrasesNoDemo) 때도 같은 자리. 처음 보는 셀 시범에서는 특수 노트도 윤곽으로 보인다"
      }
    }
  },
  "minigames": {
    "mg_leaf": {
      "nameStringId": "mg_leaf_name",
      "goalStringId": "mg_leaf_goal",
      "isHealerTaste": true,
      "cellIds": [
        "c_l4",
        "c_l4",
        "c_hl_a",
        "c_hl_uni"
      ],
      "flow": "previewFirstThenContinuous",
      "continuous": {
        "previewRounds": [
          0
        ],
        "gapBars": 0,
        "roundResultAt": "lastNoteWindowClose",
        "roundFeedbackBeats": 1,
        "endResultBars": 1
      },
      "stages": [
        {
          "partStringId": "mg_leaf_part_1",
          "rounds": 1
        },
        {
          "partStringId": "mg_leaf_part_2",
          "rounds": 1
        },
        {
          "partStringId": "mg_leaf_part_3",
          "rounds": 1
        },
        {
          "partStringId": "mg_leaf_part_4",
          "rounds": 1
        }
      ],
      "stagePassRatio": 0.5,
      "stageFailStringId": "mg_leaf_fail",
      "blocking": false,
      "damage": false,
      "hintStringIds": [
        "tut_healer_01",
        "tut_healer_02"
      ],
      "hintAtRounds": [
        0,
        2
      ],
      "goal": "힐러 맛보기(1회). 힐러 레인만 2번 → 용사·힐러 번갈아 → 둘이 동시. 맞힐 때마다 시든 풀이 하나씩 핀다. 보상은 4번 중 3번 이상 성공",
      "rewardMeasure": "stagePassRatio",
      "rewardId": "reward_mg_leaf",
      "bgmTrackId": "ingame3",
      "saveOnClear": "save_after_mg_leaf"
    },
    "mg_echo": {
      "nameStringId": "mg_echo_name",
      "goalStringId": "mg_echo_goal",
      "cellIds": [
        "c_hl_a",
        "c_hml_a",
        "c_hml_b",
        "c_hml_sync"
      ],
      "flow": "previewFirstThenContinuous",
      "continuous": {
        "previewRounds": [
          0
        ],
        "gapBars": 0,
        "roundResultAt": "lastNoteWindowClose",
        "roundFeedbackBeats": 1,
        "endResultBars": 1
      },
      "stages": [
        {
          "partStringId": "mg_echo_part_1",
          "rounds": 2
        },
        {
          "partStringId": "mg_echo_part_2",
          "rounds": 2
        }
      ],
      "strayPressEventStringId": "mg_echo_oops",
      "blocking": false,
      "damage": false,
      "goal": "4라운드. 맞힌 노트마다 동굴 벽 수정이 그 레인 악기 소리로 메아리친다(다음 박 반 세기). 쉼표에서 누르면 '퐁' 엉뚱한 메아리 연출만",
      "rewardId": "reward_mg_echo",
      "bgmTrackId": "ingame3",
      "saveOnClear": "save_after_mg_echo"
    }
  },
  "rewards": {
    "reward_mg_leaf": {
      "appliesTo": "battle_t5",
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
      "applyId": "reward_mg_leaf"
    },
    "reward_mg_echo": {
      "appliesTo": "battle_t6",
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
      "applyId": "reward_mg_echo"
    }
  },
  "rest": {
    "camp_act3": {
      "nameStringId": "camp_name",
      "countInBars": 1,
      "patternGrid": "10101010",
      "healPerBeat": 10,
      "stopOnFirstMiss": true,
      "keepHealBeforeMiss": true,
      "missStringId": "camp_cough",
      "hitStringId": "camp_gulp",
      "applyId": "potion_act3",
      "bgmTrackId": "ingame3",
      "memo": "물약은 전투 밖 회복(힐러 합류 뒤에도 유지). (선택) 꼴깍 박 카운트인을 힐러 풀피리 소리로 불 수 있다"
    }
  },
  "scenes": [
    {
      "id": "act3_card",
      "type": "actCard",
      "stringIds": [
        "act3_card"
      ],
      "next": "interlude_g"
    },
    {
      "id": "interlude_g",
      "type": "cutscene",
      "stringIds": [
        "a3_j_01",
        "a3_j_02",
        "a3_j_03",
        "a3_j_04",
        "a3_j_05",
        "a3_j_06",
        "a3_j_07",
        "a3_j_08",
        "a3_j_09",
        "a3_j_10"
      ],
      "next": "mg_leaf"
    },
    {
      "id": "mg_leaf",
      "type": "minigame",
      "minigameId": "mg_leaf",
      "next": "interlude_g2"
    },
    {
      "id": "interlude_g2",
      "type": "cutscene",
      "stringIds": [
        "a3_g_01",
        "a3_g_02",
        "a3_g_03"
      ],
      "next": "battle_t5"
    },
    {
      "id": "battle_t5",
      "type": "battle",
      "battleId": "battle_t5",
      "next": "interlude_h"
    },
    {
      "id": "interlude_h",
      "type": "cutscene",
      "stringIds": [
        "a3_h_01",
        "a3_h_02"
      ],
      "next": "mg_echo"
    },
    {
      "id": "mg_echo",
      "type": "minigame",
      "minigameId": "mg_echo",
      "next": "interlude_h2"
    },
    {
      "id": "interlude_h2",
      "type": "cutscene",
      "stringIds": [
        "a3_h_03",
        "a3_h_04",
        "a3_h_05"
      ],
      "next": "battle_t6"
    },
    {
      "id": "battle_t6",
      "type": "battle",
      "battleId": "battle_t6",
      "next": "interlude_i"
    },
    {
      "id": "interlude_i",
      "type": "cutscene",
      "stringIds": [
        "a3_i_01",
        "a3_i_02"
      ],
      "next": "camp_act3"
    },
    {
      "id": "camp_act3",
      "type": "rest",
      "restId": "camp_act3",
      "next": "interlude_i2"
    },
    {
      "id": "interlude_i2",
      "type": "cutscene",
      "stringIds": [
        "a3_i_03",
        "a3_i_04"
      ],
      "next": "act3_save"
    },
    {
      "id": "act3_save",
      "type": "actEndSave",
      "stringIds": [
        "save_act_end",
        "growth_maxhp"
      ],
      "growthApplyId": "growth_act3",
      "next": "act3_complete"
    },
    {
      "id": "act3_complete",
      "type": "mvpComplete",
      "stringIds": [
        "complete3_title",
        "complete_body",
        "complete_restart",
        "complete3_replay_act3",
        "complete_view_record",
        "complete3_next"
      ],
      "next": null
    }
  ],
  "saveState": {
    "completionPoints": [
      "save_after_mg_leaf",
      "save_after_battle_t5",
      "save_after_mg_echo",
      "save_after_battle_t6",
      "act3_save"
    ],
    "appliedIdsExamples": [
      "reward_mg_leaf",
      "reward_mg_echo",
      "potion_act3",
      "growth_act3"
    ],
    "addFields": [
      "act3Cleared"
    ]
  }
}
;

var STRINGS_ACT3 = {
  "act3_card": "제3막 · 솜구름 동굴",
  "a3_j_01": "폭신폭신 솜구름 동굴에 들어왔어요.",
  "a3_j_02": "으앗, 꽈당! 무릎이 따끔해…",
  "a3_j_03": "가만히 있어! 내가 낫게 해 줄게!",
  "a3_j_04": "삐리리~ 잎사귀가 날아가 용사 코에 찰싹 붙었어요!",
  "a3_j_05": "으읍… 나는 안 다쳤는데?",
  "a3_j_06": "헤헤, 박자가 빨랐네. 다시 한 번!",
  "a3_j_07": "우와, 하나도 안 아파! 고마워!",
  "a3_j_08": "나는 풀피리 힐러야. 다치면 내가 고쳐 줄게. 나도 데려가 줘!",
  "a3_j_09": "좋아! 이제 우리 셋이다!",
  "a3_j_10": "힐러가 원정대에 들어왔어요!",
  "a3_g_01": "쿨쿨… 내 자장가를 들으면 다들 꿈나라야!",
  "a3_g_02": "다쳐도 괜찮아. 풀피리로 낫게 해 줄게!",
  "a3_h_01": "하아암… 자장가가 벌써 끝났어?",
  "a3_h_02": "동굴이 깜깜해. 수정을 울려서 길을 찾자!",
  "a3_h_03": "휘잉! 지휘봉 성에는 아무도 못 들어가!",
  "a3_h_04": "셋이 박자를 맞추면 지나갈 수 있어!",
  "a3_i_01": "어질어질… 훌라후프가 다 엉켰어!",
  "a3_i_02": "다들 고생했어. 쉬었다 가자!",
  "a3_i_03": "들려? 성 안에서 북소리가 빨라졌어.",
  "a3_i_04": "조금만 더 가면 대마왕이야. 꼭 이기자!",
  "enemy_t5_lv1": "자장가 거인",
  "enemy_t5_lv2": "꿈나라 거인",
  "enemy_t6_lv1": "훌라후프 회오리",
  "enemy_t6_lv2": "대회오리",
  "transform_t5": "자장가 거인이 솜 뒤로 숨었어요… 꿈나라 거인으로 변신했어요!",
  "transform_t6": "훌라후프 회오리가 성문 뒤로 숨었어요… 대회오리로 변신했어요!",
  "mg_leaf_name": "풀피리 배우기",
  "mg_leaf_goal": "풀피리 박자로 시든 풀을 깨워요!",
  "mg_leaf_part_1": "첫 번째 풀",
  "mg_leaf_part_2": "두 번째 풀",
  "mg_leaf_part_3": "세 번째 풀",
  "mg_leaf_part_4": "네 번째 풀",
  "mg_leaf_fail": "삐익! 잎사귀만 팔랑 날아갔어요!",
  "mg_echo_name": "메아리 동굴",
  "mg_echo_goal": "박자에 맞춰 수정을 울려요!",
  "mg_echo_part_1": "앞쪽 동굴",
  "mg_echo_part_2": "깊은 동굴",
  "mg_echo_oops": "퐁? 엉뚱한 메아리가 났어요!",
  "tut_healer_01": "초록 잎사귀는 셋째 줄로 와요. 싸울 때 맞히면 체력이 차요!",
  "tut_healer_02": "용사와 같이 오면 한 번만 눌러요. 둘 다 성공해요!",
  "action_card_heal": "풀피리 회복",
  "action_card_leaf": "풀피리 연습",
  "action_card_echo": "메아리 울리기",
  "speaker_healer": "힐러",
  "complete3_title": "「제3막 · 솜구름 동굴」 완료!",
  "complete3_replay_act3": "제3막 다시 하기",
  "complete3_next": "다음은 지휘봉 성!",
  "a3_g_03": "남색 별을 놓치면 졸려. 그땐 내 풀피리로 깨워 줄게!",
  "a3_h_05": "주황 별을 놓치면 어질어질해. 그것도 내가 고쳐 줄게!",
  "status_sleep_on": "졸음이 쏟아져요!",
  "status_dizzy_on": "머리가 빙글빙글해요!",
  "status_clear": "번쩍! 정신이 들었어요!",
  "healer_cheer": "응원!"
};

var SPEAKERS_ACT3 = {
  "a3_j_02": "speaker_mage",
  "a3_j_03": "speaker_unknown",
  "a3_j_05": "speaker_hero",
  "a3_j_06": "speaker_unknown",
  "a3_j_07": "speaker_mage",
  "a3_j_08": "speaker_healer",
  "a3_j_09": "speaker_hero",
  "a3_g_01": "enemy_t5_lv1",
  "a3_g_02": "speaker_healer",
  "a3_h_01": "enemy_t5_lv2",
  "a3_h_02": "speaker_mage",
  "a3_h_03": "enemy_t6_lv1",
  "a3_h_04": "speaker_hero",
  "a3_i_01": "enemy_t6_lv2",
  "a3_i_02": "speaker_healer",
  "a3_i_03": "speaker_mage",
  "a3_i_04": "speaker_hero",
  "a3_g_03": "speaker_healer",
  "a3_h_05": "speaker_healer"
};

/* strings.js(공통) 바꿀 값 — 3막 변신 2박자 문구 */
var STRINGS_PATCH_ACT3 = {
  "transform_t5_a": "앗, 자장가 거인이 솜 뒤로 숨었어요!",
  "transform_t5_b": "짜잔! 꿈나라 거인으로 변신했어요!",
  "transform_t6_a": "앗, 훌라후프 회오리가 성문 뒤로 숨었어요!",
  "transform_t6_b": "짜잔! 대회오리로 변신했어요!"
};
