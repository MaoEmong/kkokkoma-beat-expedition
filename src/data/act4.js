var DATA_ACT4 = {
  "version": 1,
  "actId": "act4",
  "status": "draft",
  "memo": "게임디자인팀 4막(최종막) 초안(TASK#365, 2판 TASK#393: 마왕 변신 이름 진짜 대마왕·대대마왕, 지휘봉 성, 마왕전 2단계 졸음·3단계 빙글빙글 특수 노트, 힐러 해제·응원). 설명: docs/구체화/제4막 데이터.md. 확정(부장 2026-11-24): ① 마왕전만 3번째 도전부터 HP 가득(defeatOverride) ② 크레딧 만든 사람 줄은 비우고 숨김 ③ 4막 쉼터 없음(성문 암호 보상 +30/+15로 대체)",
  "tempo": {
    "bpm": 130,
    "beatsPerBar": 4,
    "gridPerBar": 8
  },
  "tuning": {
    "party": {
      "maxHp": 130,
      "startHp": 130,
      "note": "3막 막 끝 성장 +10(growth_act3) 뒤 값. 시작 HP는 저장된 현재 HP"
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
        "cheerBonus": 0.35,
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
        "memo": "3막과 같은 우선순위. 응원은 마친 막 3개 → +20% + 3×5% = +35%"
      }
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
        "act4": 1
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
      "minTravelMs": 1000,
      "memo": "130 BPM에서도 노트 이동 시간은 그대로(마디당 노트 간격만 좁아짐)"
    },
    "transform": {
      "at": [
        0.66,
        0.33
      ],
      "overflowDamage": "discard",
      "once": true,
      "restSeconds": 5
    },
    "growth": {},
    "defeat": {
      "restart": "currentBattle",
      "restoreHp": "battleStartHpWithFloor",
      "restoreFloorRatio": 0.7,
      "restoreRound": "ceil",
      "resetSeenPatterns": true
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
    "c_g_knock": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00000000",
        "healer": "00100010",
        "enemy": "00000000"
      },
      "memo": "용사 1·3박, 힐러 2·4박. 130 BPM 첫 마디",
      "notes": {
        "hero": 2,
        "healer": 2
      },
      "presses": 4,
      "chords": 0
    },
    "c_g_code": {
      "bars": 1,
      "lanes": {
        "hero": "10100000",
        "mage": "00001010",
        "healer": "00000000",
        "enemy": "00000000"
      },
      "memo": "용사 1·2박, 법사 3·4박",
      "notes": {
        "hero": 2,
        "mage": 2
      },
      "presses": 4,
      "chords": 0
    },
    "c_g_open": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00100000",
        "healer": "00000010",
        "enemy": "00000000"
      },
      "memo": "용사→법사→용사→힐러, 한 바퀴",
      "notes": {
        "hero": 2,
        "mage": 1,
        "healer": 1
      },
      "presses": 4,
      "chords": 0
    },
    "c_g_last": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00010001",
        "healer": "00100000",
        "enemy": "00000000"
      },
      "memo": "마지막 자물쇠: c_hml_a에서 적 노트를 뺀 셀(용사→힐러→법사 엇박→용사→법사). 마왕전 첫 셀 리듬 예고, 적 노트·피해 없음",
      "notes": {
        "hero": 2,
        "mage": 2,
        "healer": 1
      },
      "presses": 5,
      "chords": 0
    },
    "c_b_baton": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00000010",
        "healer": "00100000",
        "enemy": "00000101"
      },
      "memo": "지휘봉 휙휙: 3&·4& 막기(엇박 2번)",
      "enemyPitches": [
        "A4",
        "G4"
      ],
      "notes": {
        "hero": 2,
        "mage": 1,
        "healer": 1,
        "enemy": 2
      },
      "presses": 6,
      "chords": 0
    },
    "c_b_organ": {
      "bars": 1,
      "lanes": {
        "hero": "00000000",
        "mage": "00000000",
        "healer": "00000000",
        "enemy": "10101010"
      },
      "memo": "마왕 풍금 4박: 막을 때마다 도둑맞은 노래가 한 음씩 돌아온다",
      "enemyPitches": [
        "C4",
        "E4",
        "G4",
        "A4"
      ],
      "notes": {
        "enemy": 4
      },
      "presses": 4,
      "chords": 0
    },
    "c_b_crown": {
      "bars": 1,
      "lanes": {
        "hero": "10100000",
        "mage": "01000000",
        "healer": "00001000",
        "enemy": "00000111"
      },
      "memo": "왕관 번쩍: 3&·4·4& 막기 3연타",
      "enemyPitches": [
        "G4",
        "E4",
        "C4"
      ],
      "notes": {
        "hero": 2,
        "mage": 1,
        "healer": 1,
        "enemy": 3
      },
      "presses": 7,
      "chords": 0
    },
    "c_b_shadow": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00100010",
        "healer": "10000000",
        "enemy": "00010101"
      },
      "memo": "그림자 손: 2&·3&·4& 엇박 막기",
      "notes": {
        "hero": 2,
        "mage": 2,
        "healer": 1,
        "enemy": 3
      },
      "presses": 7,
      "chords": 1
    },
    "c_b_organ2": {
      "bars": 1,
      "lanes": {
        "hero": "00000000",
        "mage": "00000000",
        "healer": "10000000",
        "enemy": "10101011"
      },
      "memo": "마지막 풍금: 1박 힐러+막기 동시, 끝 4·4& 막기",
      "enemyPitches": [
        "C4",
        "E4",
        "G4",
        "C5",
        "B4"
      ],
      "notes": {
        "healer": 1,
        "enemy": 5
      },
      "presses": 5,
      "chords": 1
    },
    "c_hml_a": {
      "bars": 1,
      "lanes": {
        "hero": "10001000",
        "mage": "00010001",
        "healer": "00100000",
        "enemy": "00000010"
      },
      "memo": "용사→힐러→법사 엇박→용사→막기→법사 (3막 셀)",
      "notes": {
        "hero": 2,
        "mage": 2,
        "healer": 1,
        "enemy": 1
      },
      "presses": 6,
      "chords": 0
    },
    "c_hml_b": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "01000100",
        "healer": "10000000",
        "enemy": "00000000"
      },
      "memo": "1박 용사+힐러 동시, 법사 1&·3& (3막 셀)",
      "notes": {
        "hero": 4,
        "mage": 2,
        "healer": 1
      },
      "presses": 6,
      "chords": 1
    },
    "c_hmle_big": {
      "bars": 1,
      "lanes": {
        "hero": "10001010",
        "mage": "00100011",
        "healer": "10000000",
        "enemy": "00000010"
      },
      "memo": "4박 용사+법사+막기 세 레인 동시 (3막 셀)",
      "notes": {
        "hero": 3,
        "mage": 3,
        "healer": 1,
        "enemy": 1
      },
      "presses": 5,
      "chords": 2
    },
    "c_hml_sync": {
      "bars": 1,
      "lanes": {
        "hero": "10100000",
        "mage": "00011011",
        "healer": "00001000",
        "enemy": "00000000"
      },
      "memo": "법사 당김음 + 3박 법사+힐러 동시 (3막 셀)",
      "notes": {
        "hero": 2,
        "mage": 4,
        "healer": 1
      },
      "presses": 6,
      "chords": 1
    },
    "c_hml_dense": {
      "bars": 1,
      "lanes": {
        "hero": "10101010",
        "mage": "01010101",
        "healer": "10001000",
        "enemy": "00000000"
      },
      "memo": "8분 번갈아 + 1·3박 힐러 동시(가장 어려움) (3막 셀)",
      "notes": {
        "hero": 4,
        "mage": 4,
        "healer": 2
      },
      "presses": 8,
      "chords": 2
    }
  },
  "enemies": {
    "boss": {
      "nameIds": [
        "enemy_boss_lv1",
        "enemy_boss_lv2",
        "enemy_boss_lv3"
      ],
      "transformStringIds": [
        [
          "transform_boss_1a",
          "transform_boss_1b"
        ],
        [
          "transform_boss_2a",
          "transform_boss_2b"
        ]
      ],
      "transformTextBeats": "twoBeats",
      "spriteLayers": [
        "boss_lv1",
        "boss_lv2",
        "boss_lv3"
      ],
      "defendSynth": "inst_boss",
      "defendMelody": {
        "source": "enemyPitches",
        "fallbackByPhase": [
          [
            "C4",
            "D4",
            "E4",
            "G4"
          ],
          [
            "E4",
            "G4",
            "A4",
            "G4"
          ],
          [
            "G4",
            "A4",
            "C5",
            "B4"
          ]
        ],
        "playOn": "playerDefendHit",
        "missPlays": false,
        "memo": "적 노트를 막을 때(PERFECT·GOOD) 그 노트의 음높이로 inst_boss가 울린다. 시범·직접 입력 모두. MISS면 안 울림"
      }
    }
  },
  "battles": {
    "battle_boss": {
      "enemyId": "boss",
      "bgmTrackId": "battle4_boss",
      "crisisTrackId": "battle4_crisis",
      "bgmByPhase": [
        "battle4_boss",
        "battle4_boss",
        "battle4_boss_final"
      ],
      "saveOnClear": "save_after_battle_boss",
      "missDamage": 11,
      "flow": {
        "version": 3,
        "maxHp": 1000,
        "transformAt": 0.66,
        "transformAts": [
          0.66,
          0.33
        ],
        "missDamage": 11,
        "repeatMissDamage": 6,
        "repeatPhraseDamageCap": 18,
        "missDamageByPhase": [
          11,
          12,
          14
        ],
        "repeatMissDamageByPhase": [
          6,
          7,
          8
        ],
        "repeatPhraseDamageCapByPhase": [
          18,
          21,
          24
        ],
        "phases": [
          {
            "phrases": [
              [
                "c_hml_a",
                "c_b_baton",
                "c_hml_b",
                "c_b_organ"
              ],
              [
                "c_hml_b",
                "c_hml_a",
                "c_b_baton",
                "c_hml_sync"
              ],
              [
                "c_hml_a",
                "c_hml_b",
                "c_b_baton",
                "c_b_organ"
              ]
            ],
            "plannedBars": 12
          },
          {
            "phrases": [
              [
                "c_b_crown",
                "c_hmle_big",
                "c_hml_b",
                "c_b_organ"
              ],
              [
                "c_hml_sync",
                "c_b_crown",
                "c_hml_b",
                "c_hmle_big"
              ],
              [
                "c_hml_a",
                "c_hmle_big",
                "c_b_crown",
                "c_hml_sync"
              ]
            ],
            "plannedBars": 12
          },
          {
            "phrases": [
              [
                "c_b_shadow",
                "c_hml_dense",
                "c_hmle_big",
                "c_b_organ2"
              ],
              [
                "c_hml_dense",
                "c_hml_sync",
                "c_b_shadow",
                "c_hml_b"
              ],
              [
                "c_hmle_big",
                "c_hml_dense",
                "c_b_shadow",
                "c_b_organ2"
              ]
            ],
            "plannedBars": 12
          }
        ],
        "firstSeenDemo": {
          "unit": "cell",
          "scope": "save",
          "resetOnDefeatRetry": true,
          "bars": 1,
          "judged": false,
          "look": "outline",
          "hintStringId": "preview_hint",
          "cardStringId": "action_card_preview",
          "hintSwitchAtFirstRealBar": true
        },
        "afterPlanned": "cyclePhrasesNoDemo",
        "resultBars": 0,
        "waitBars": 0,
        "chordJudge": "oneInputAllMembers",
        "memo": "3단계. HP 66%·33%에서 변신(초과 피해 버림, 쉼 5초). 패배하면 1단계부터 다시(재시작 규칙 유지). 시범 범위는 저장 기준(부장 결정 ②): 3막·성문 암호에서 본 셀은 시범 없음, 패배 재도전 때는 다시 보여 줌",
        "statusNotes": [
          {
            "phase": 1,
            "seqIndex": 5,
            "step": 6,
            "status": "sleep"
          },
          {
            "phase": 1,
            "seqIndex": 10,
            "step": 6,
            "status": "sleep"
          },
          {
            "phase": 2,
            "seqIndex": 6,
            "step": 5,
            "status": "dizzy"
          },
          {
            "phase": 2,
            "seqIndex": 10,
            "step": 5,
            "status": "dizzy"
          }
        ]
      },
      "defeatOverride": {
        "fullHpFromTry": 3,
        "memo": "확정 — 마왕전만(부장 결정 TASK#365). 1·2번째 도전은 기본 규칙(전투 시작 HP와 최대 70% 중 큰 값), 3번째 도전부터 HP 가득. 재시작 지점(1단계부터)은 그대로"
      }
    }
  },
  "minigames": {
    "mg_gate": {
      "nameStringId": "mg_gate_name",
      "goalStringId": "mg_gate_goal",
      "cellIds": [
        "c_g_knock",
        "c_g_code",
        "c_g_open",
        "c_g_last"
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
          "partStringId": "mg_gate_part_1",
          "rounds": 1
        },
        {
          "partStringId": "mg_gate_part_2",
          "rounds": 1
        },
        {
          "partStringId": "mg_gate_part_3",
          "rounds": 1
        },
        {
          "partStringId": "mg_gate_part_4",
          "rounds": 1
        }
      ],
      "stagePassRatio": 0.5,
      "stageFailStringId": "mg_gate_fail",
      "blocking": false,
      "damage": false,
      "hintStringIds": [
        "tut_fast_01"
      ],
      "hintAtRounds": [
        0
      ],
      "hintShowsLanes": true,
      "previewHintStringId": "preview_hint",
      "previewCardStringId": "action_card_preview",
      "inputCardStringIds": {
        "hero": "action_card_hero",
        "mage": "action_card_mage",
        "healer": "action_card_heal",
        "rest": "action_card_rest"
      },
      "progressDisplay": "successCount",
      "progressStringId": "mg_count_gate",
      "goal": "130 BPM 몸풀기. 맞힌 라운드마다 성문 자물쇠가 하나씩 철컥 열린다. 4라운드, 첫 라운드만 미리보기",
      "rewardMeasure": "stagePassRatio",
      "rewardId": "reward_mg_gate",
      "bgmTrackId": "ingame4",
      "saveOnClear": "save_after_mg_gate"
    }
  },
  "rewards": {
    "reward_mg_gate": {
      "appliesTo": "battle_boss",
      "type": "startHeal",
      "measure": "stagePassRatio",
      "tiers": [
        {
          "minAchievement": 0.75,
          "heal": 30,
          "stringId": "reward_gate_great"
        },
        {
          "minAchievement": 0.5,
          "heal": 15,
          "stringId": "reward_gate_good"
        },
        {
          "minAchievement": 0,
          "heal": 0,
          "stringId": "reward_none"
        }
      ],
      "gainStringId": "reward_gain",
      "fullStringId": "reward_full",
      "textRule": "앞말 + 실제로 오른 값 {n}. 0이면 fullStringId",
      "applyId": "reward_mg_gate"
    }
  },
  "rest": {},
  "restMemo": "확정(부장 승인): 4막 쉼터 없음. 마왕전 전 회복은 reward_mg_gate(+30/+15)가 맡는다",
  "scenes": [
    {
      "id": "act4_card",
      "type": "actCard",
      "stringIds": [
        "act4_card"
      ],
      "next": "interlude_k"
    },
    {
      "id": "interlude_k",
      "type": "cutscene",
      "stringIds": [
        "a4_k_01",
        "a4_k_02",
        "a4_k_03",
        "a4_k_04",
        "a4_k_05"
      ],
      "next": "mg_gate",
      "stage": {
        "enemy": {
          "spriteLayer": "boss_lv1",
          "enterAtStringId": "a4_k_02",
          "place": "castleGateTop",
          "exitAtStringId": null
        },
        "memo": "화자가 적인 줄에는 그 적이 화면에 보인다(검수 S2). 대마왕은 성벽 위에서 내려다본다"
      }
    },
    {
      "id": "mg_gate",
      "type": "minigame",
      "minigameId": "mg_gate",
      "next": "interlude_k2"
    },
    {
      "id": "interlude_k2",
      "type": "cutscene",
      "stringIds": [
        "a4_k2_01",
        "a4_k2_02",
        "a4_k2_03",
        "a4_k2_04"
      ],
      "next": "battle_boss",
      "stage": {
        "enemy": {
          "spriteLayer": "boss_lv1",
          "enterAtStringId": "a4_k2_01",
          "place": "battleRight"
        },
        "memo": "성문이 열리면 대마왕이 전투 자리에 서 있고, 전투 시작 이름판은 이미 선 적 위에 뜬다"
      }
    },
    {
      "id": "battle_boss",
      "type": "battle",
      "battleId": "battle_boss",
      "next": "interlude_z"
    },
    {
      "id": "interlude_z",
      "type": "cutscene",
      "stringIds": [
        "a4_z_01",
        "a4_z_02",
        "a4_z_03",
        "a4_z_04",
        "a4_z_05",
        "a4_z_06"
      ],
      "next": "ending_bow",
      "stage": {
        "enemy": {
          "spriteLayer": "boss_lv3",
          "swapAtStringId": "a4_z_02",
          "swapTo": "boss_lv1_sit",
          "place": "battleRight"
        },
        "props": [
          {
            "id": "crown_roll",
            "atStringId": "a4_z_02"
          }
        ],
        "memo": "a4_z_01 그림자 대마왕이 보이다가, a4_z_02에서 그림자가 사라지고 작은 대마왕이 주저앉는다. 왕관이 데구루루 굴러가는 것은 문구 대신 연출(괄호 지문 금지)"
      }
    },
    {
      "id": "ending_bow",
      "type": "ending",
      "part": "bow",
      "stringIds": [
        "end_bow_01",
        "end_bow_02",
        "end_bow_03"
      ],
      "bgmTrackId": "event_ending",
      "bowInput": {
        "bars": 2,
        "judged": false,
        "autoAfterBars": 2
      },
      "next": "ending_fin"
    },
    {
      "id": "ending_fin",
      "type": "ending",
      "part": "fin",
      "stringIds": [
        "end_fin"
      ],
      "holdMs": 3000,
      "next": "ending_credits_roll"
    },
    {
      "id": "ending_credits_roll",
      "type": "ending",
      "part": "roll",
      "scrollPxPerSec": 9,
      "column": {
        "x": 372,
        "y": 40,
        "w": 232,
        "h": 280
      },
      "photoRect": {
        "x": 36,
        "y": 70,
        "w": 300,
        "h": 196
      },
      "photoStackMax": 2,
      "maker": "",
      "hideLineIfEmpty": [
        "credit_1_a"
      ],
      "blocks": [
        {
          "bars": 2,
          "photo": null,
          "lines": []
        },
        {
          "bars": 6,
          "photo": "prep_p1",
          "titleId": "credit_title_1",
          "lineIds": [
            "credit_1_a",
            "credit_1_b",
            "credit_1_c",
            "credit_1_d"
          ]
        },
        {
          "bars": 6,
          "photo": "prep_p2",
          "titleId": "credit_title_ai",
          "lineIds": [
            "credit_ai_1",
            "credit_3_a"
          ]
        },
        {
          "bars": 5,
          "photo": "prep_c1",
          "headerId": "credit_title_2",
          "portrait": "hero",
          "nameIds": [
            "speaker_hero"
          ],
          "introId": "card_intro_hero"
        },
        {
          "bars": 5,
          "photo": "prep_c2",
          "portrait": "mage",
          "nameIds": [
            "speaker_mage"
          ],
          "introId": "card_intro_mage"
        },
        {
          "bars": 5,
          "photo": "prep_c3",
          "portrait": "healer",
          "nameIds": [
            "speaker_healer"
          ],
          "introId": "card_intro_healer"
        },
        {
          "bars": 5,
          "photo": "prep_c4",
          "portrait": "t1",
          "nameIds": [
            "enemy_t1_lv1",
            "enemy_t1_lv2"
          ],
          "introId": "card_intro_t1"
        },
        {
          "bars": 5,
          "photo": "prep_c5",
          "portrait": "t2",
          "nameIds": [
            "enemy_t2_lv1",
            "enemy_t2_lv2"
          ],
          "introId": "card_intro_t2"
        },
        {
          "bars": 5,
          "photo": "prep_c6",
          "portrait": "t3",
          "nameIds": [
            "enemy_t3_lv1",
            "enemy_t3_lv2"
          ],
          "introId": "card_intro_t3"
        },
        {
          "bars": 5,
          "photo": "prep_c7",
          "portrait": "t4",
          "nameIds": [
            "enemy_t4_lv1",
            "enemy_t4_lv2"
          ],
          "introId": "card_intro_t4"
        },
        {
          "bars": 5,
          "photo": "prep_c8",
          "portrait": "t5",
          "nameIds": [
            "enemy_t5_lv1",
            "enemy_t5_lv2"
          ],
          "introId": "card_intro_t5"
        },
        {
          "bars": 5,
          "photo": "prep_c9",
          "portrait": "t6",
          "nameIds": [
            "enemy_t6_lv1",
            "enemy_t6_lv2"
          ],
          "introId": "card_intro_t6"
        },
        {
          "bars": 6,
          "photo": "prep_c10",
          "portrait": "boss",
          "nameIds": [
            "enemy_boss_lv1",
            "enemy_boss_lv2",
            "enemy_boss_lv3"
          ],
          "introId": "card_intro_boss"
        },
        {
          "bars": 4,
          "photo": "prep_p13",
          "lineIds": [
            "credit_thanks",
            "credit_3_b"
          ]
        },
        {
          "bars": 2,
          "photo": "keep",
          "lines": []
        }
      ],
      "anyKey": "flashSkipHint",
      "escAction": "skipToScene:ending_shutter",
      "skipHintId": "credit_skip_hint",
      "skipHintAfterMs": 3000,
      "bgmSection": "B",
      "next": "ending_shutter",
      "bgmTrackId": "event_ending"
    },
    {
      "id": "ending_shutter",
      "type": "ending",
      "part": "shutter",
      "guideStringId": "shutter_guide",
      "startStringId": "shutter_start",
      "guideMinMs": 1500,
      "countInBars": 1,
      "countStringIds": [
        "shutter_1",
        "shutter_2",
        "shutter_3"
      ],
      "shutterBeat": 3,
      "judge": "sameAsBattle",
      "noPressResult": "miss",
      "retake": false,
      "startAt": "nextBarOfLoop",
      "bgmSection": "C",
      "next": "ending_photo",
      "bgmTrackId": "event_ending"
    },
    {
      "id": "ending_photo",
      "type": "ending",
      "part": "photo",
      "variants": {
        "perfect": "photo_best",
        "good": "photo_good",
        "miss": "photo_oops"
      },
      "date": "2026 12 20",
      "frame": "whitePrint",
      "background": "classroomWall",
      "margin": "albumPage",
      "rect640": {
        "x": 90,
        "y": 30,
        "w": 460,
        "h": 266
      },
      "noTextOnPhoto": true,
      "minMs": 3000,
      "autoMs": null,
      "hintStringId": "rec_end_next",
      "saveOnEnter": [
        "gameCleared",
        "endingRecord.photo"
      ],
      "next": "ending_record",
      "bgmTrackId": "event_ending"
    },
    {
      "id": "ending_record",
      "type": "ending",
      "part": "record",
      "next": "ending_menu"
    },
    {
      "id": "ending_menu",
      "type": "endingMenu",
      "menuId": "ending",
      "next": null
    }
  ],
  "saveState": {
    "completionPoints": [
      "save_after_mg_gate",
      "save_after_battle_boss"
    ],
    "appliedIdsExamples": [
      "reward_mg_gate"
    ],
    "addFields": [
      "act4Cleared",
      "gameCleared",
      "endingRecord",
      "maxCombo",
      "totalElapsedSeconds"
    ],
    "keepOnReplay": [
      "gameCleared",
      "endingRecord",
      "settings"
    ]
  }
};

var STRINGS_ACT4 = {
  "act4_card": "제4막 · 지휘봉 성",
  "a4_k_01": "드디어 지휘봉 성 앞에 도착했어요.",
  "a4_k_02": "후하하! 꼬꼬마 원정대, 여기까지 왔구나!",
  "a4_k_03": "지휘봉 대마왕! 빼앗은 노래를 돌려줘!",
  "a4_k_04": "흥, 성문 암호 박자부터 맞혀 보시지!",
  "a4_k_05": "셋이서 같이 치면 문이 열릴 거야!",
  "a4_k2_01": "철컥! 성문이 활짝 열렸어요.",
  "a4_k2_02": "북소리가 엄청 빨라. 정신 바짝 차려!",
  "a4_k2_03": "다쳐도 괜찮아. 내가 낫게 해 줄게!",
  "a4_k2_04": "내 풍금 소리를 막을 수 있을까? 후하하!",
  "a4_z_01": "으아앙… 내 그림자가 없어졌어!",
  "a4_z_02": "대마왕의 왕관이 데구루루 굴러갔어요.",
  "a4_z_03": "사실… 노래를 혼자 듣고 싶었어. 미안해.",
  "a4_z_04": "그럼 다 같이 부르자! 같이 놀자!",
  "a4_z_05": "빼앗긴 노래가 하나둘 나라로 돌아왔어요.",
  "a4_z_06": "나라에 다시 노래와 박자가 가득해졌어요!",
  "end_bow_01": "모두 모여라! 한 줄로 서자!",
  "end_bow_02": "다 같이 손잡고… 꾸벅 인사해요!",
  "end_bow_03": "끝까지 함께해 줘서 고마워요!",
  "end_bow_hint": "아무 키나 눌러서 꾸벅 인사해요!",
  "end_fin": "끝",
  "credit_title_1": "만든 사람들",
  "credit_1_a": "만든 사람: {maker}",
  "credit_1_b": "이야기·규칙: 게임디자인팀",
  "credit_1_c": "그림·소리: 아트팀",
  "credit_1_d": "프로그램: 기술팀",
  "credit_title_2": "함께한 친구들",
  "credit_2_a": "용사 · 법사 · 힐러",
  "credit_2_b": "탬버린 마녀 · 물감 도깨비 · 호루라기 기사",
  "credit_2_c": "국자 장군 · 자장가 거인 · 훌라후프 회오리",
  "credit_2_d": "그리고 지휘봉 대마왕",
  "credit_title_3": "고마워요!",
  "credit_3_a": "그림·소리·프로그램 모두 AI와 함께 만들었어요.",
  "credit_3_b": "또 놀러 와요!",
  "credit_skip_hint": "아무 키: 빨리 · Esc: 사진 찍으러 가기",
  "enemy_boss_lv1": "지휘봉 대마왕",
  "enemy_boss_lv2": "진짜 대마왕",
  "enemy_boss_lv3": "대대마왕",
  "mg_gate_name": "성문 암호",
  "mg_gate_goal": "셋이 박자를 맞춰 자물쇠를 열어요!",
  "mg_gate_part_1": "첫 번째 자물쇠",
  "mg_gate_part_2": "두 번째 자물쇠",
  "mg_gate_part_3": "세 번째 자물쇠",
  "mg_gate_part_4": "마지막 자물쇠",
  "mg_gate_fail": "덜컹! 자물쇠가 안 열렸어요.",
  "tut_fast_01": "박자가 빨라졌어요! 노트를 끝까지 보고 눌러요.",
  "action_card_gate": "암호 박자",
  "rec_end_title": "모험 기록",
  "rec_end_time": "모험한 시간: {time}",
  "rec_end_battles": "물리친 친구: {n}명",
  "rec_end_accuracy": "평균 적중률: {n}%",
  "rec_end_combo": "최고 콤보: {n}",
  "rec_end_retries": "다시 한 횟수: {n}번",
  "rec_end_boss": "대마왕전: {time}, 다시 한 횟수 {retries}",
  "rec_stamp_gold": "반짝반짝 박자왕 도장!",
  "rec_stamp_silver": "씩씩한 박자 도장!",
  "rec_stamp_bronze": "끝까지 해낸 도장!",
  "rec_end_next": "아무 키나 눌러서 계속해요",
  "ending_menu_title": "모험 완료!",
  "ending_restart": "처음부터 다시",
  "ending_act_select": "막 고르기",
  "ending_view_record": "모험 기록 보기",
  "ending_to_title": "처음 화면으로",
  "act_select_title": "어느 막부터 할까요?",
  "act_select_1": "제1막 · 골판지 숲",
  "act_select_2": "제2막 · 종이달 언덕",
  "act_select_3": "제3막 · 솜구름 동굴",
  "act_select_4": "제4막 · 지휘봉 성",
  "act_select_back": "돌아가기",
  "act_select_locked": "아직 가 보지 않은 곳이에요.",
  "title_act_select": "막 고르기",
  "title_cleared_badge": "★ 모험 완료",
  "transform_boss_1a": "앗, 대마왕이 반짝이 왕관을 꺼냈어요!",
  "transform_boss_1b": "짜잔! 진짜 대마왕으로 변신했어요!",
  "transform_boss_2a": "앗, 대마왕이 벽 뒤로 숨었어요!",
  "transform_boss_2b": "휘리릭! 대대마왕으로 변신했어요!",
  "reward_gate_great": "자물쇠가 활짝!",
  "reward_gate_good": "자물쇠가 거의 다 열렸어요!",
  "reward_gain": "체력 +{n} 회복!",
  "reward_full": "체력이 가득! 힘이 펄펄 나요!",
  "preview_hint": "지금은 보기만! 빈 노트는 누르지 않아요.",
  "mg_count_gate": "열린 자물쇠 {n}/4",
  "action_card_rest": "쉬어요",
  "ending_menu_key_hint": "W/S 이동 · Enter 선택",
  "credit_title_ai": "함께 만든 AI",
  "credit_ai_1": "Claude Code · Codex",
  "credit_thanks": "플레이해 줘서 고마워요!",
  "shutter_guide": "다 같이 사진 찍어요! 「셋!」에 맞춰 아무 키를 눌러요.",
  "shutter_start": "아무 키나 누르면 시작해요",
  "shutter_1": "하나",
  "shutter_2": "둘",
  "shutter_3": "셋!",
  "ending_view_photo": "사진 다시 보기",
  "card_intro_hero": "앞장서서 박자를 이끄는 씩씩한 대장이에요.",
  "card_intro_mage": "어려운 박자도 척척! 반짝 주문을 외워요.",
  "card_intro_healer": "풀피리 소리로 모두의 체력을 채워 줘요.",
  "card_intro_t1": "짤랑짤랑, 박자라면 지지 않아요.",
  "card_intro_t2": "알록달록 물감으로 숲을 칠했어요.",
  "card_intro_t3": "삑! 호루라기 한 번에 줄을 맞춰요.",
  "card_intro_t4": "국자랑 냄비로 쿵쾅쿵쾅 북을 쳐요.",
  "card_intro_t5": "쿨쿨, 자장가 한 곡이면 다들 꾸벅꾸벅해요.",
  "card_intro_t6": "빙글빙글, 훌라후프로 바람을 일으켜요.",
  "card_intro_boss": "노래를 혼자 듣고 싶었대요. 이제는 다 같이 불러요."
};

var SPEAKERS_ACT4 = {
  "a4_k_02": "enemy_boss_lv1",
  "a4_k_03": "speaker_hero",
  "a4_k_04": "enemy_boss_lv1",
  "a4_k_05": "speaker_healer",
  "a4_k2_02": "speaker_mage",
  "a4_k2_03": "speaker_healer",
  "a4_k2_04": "enemy_boss_lv1",
  "a4_z_01": "enemy_boss_lv3",
  "a4_z_03": "enemy_boss_lv1",
  "a4_z_04": "speaker_hero",
  "end_bow_01": "speaker_hero"
};

var MENUS_ACT4 = {
  "ending": {
    "orientation": "vertical",
    "edge": "stop",
    "initial": {
      "rules": [],
      "default": "actSelect"
    },
    "back": null,
    "keyHintId": "ending_menu_key_hint",
    "titleStringId": "ending_menu_title",
    "items": [
      {
        "id": "actSelect",
        "stringId": "ending_act_select",
        "action": "openActSelect"
      },
      {
        "id": "record",
        "stringId": "ending_view_record",
        "action": "openEndingRecord"
      },
      {
        "id": "restart",
        "stringId": "ending_restart",
        "action": "newGameOrConfirm"
      },
      {
        "id": "toTitle",
        "stringId": "ending_to_title",
        "action": "goTitle"
      }
    ],
    "memo": "엔딩 뒤 메뉴. 처음 커서는 기록을 지우지 않는 '막 고르기'. Esc로 실수로 나가지 않게 back 없음. '처음부터 다시'는 newConfirm을 거친다"
  },
  "actSelect": {
    "orientation": "vertical",
    "edge": "stop",
    "initial": {
      "rules": [],
      "default": "act1"
    },
    "back": "closeMenu",
    "keyHintId": "menu_key_hint",
    "titleStringId": "act_select_title",
    "items": [
      {
        "id": "act1",
        "stringId": "act_select_1",
        "action": "replayAct1"
      },
      {
        "id": "act2",
        "stringId": "act_select_2",
        "action": "replayAct2",
        "disabledWhen": "notAct1Cleared",
        "disabledStringId": "act_select_locked"
      },
      {
        "id": "act3",
        "stringId": "act_select_3",
        "action": "replayAct3",
        "disabledWhen": "notAct2Cleared",
        "disabledStringId": "act_select_locked"
      },
      {
        "id": "act4",
        "stringId": "act_select_4",
        "action": "replayAct4",
        "disabledWhen": "notAct3Cleared",
        "disabledStringId": "act_select_locked"
      },
      {
        "id": "back",
        "stringId": "act_select_back",
        "action": "closeMenu"
      }
    ],
    "memo": "엔딩 메뉴·시작 화면에서 연다. replayActN은 1~(N-1)막 성장을 적용하고 HP 가득으로 N막 표지부터. gameCleared·endingRecord·설정은 지우지 않는다(keepOnReplay)"
  },
  "titleAddItem": {
    "insertAfter": "continue",
    "item": {
      "id": "actSelect",
      "stringId": "title_act_select",
      "action": "openActSelect",
      "visibleWhen": "gameCleared"
    },
    "memo": "시작 화면 메뉴에 덧붙일 항목. 게임을 한 번 깬 뒤에만 보인다(안 깬 사람에게 빈 칸·잠긴 칸을 보이지 않는다)"
  }
};
