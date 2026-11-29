/*
 * ART_SCENES — 「꼬꼬마 박자 원정대」 제1막 장면별 에셋 의존 목록 (게임디자인팀 담당)
 *
 * - 근거
 *   · 장면: docs/구체화/제1막 데이터.md 11-3(장면 17개, 커튼 없는 골판지 세계)
 *   · 에셋 ID: docs/visual-reference/pixel-renewal/stage2/asset-ids.md(아트 초안)
 * - 객체 본문은 JSON 문법만 쓴다.
 * - common: 어느 장면에서든 쓰는 에셋. 처음에 한 번 준비해 계속 둔다.
 * - scenes[장면ID]: 그 장면에 들어가기 전에 준비할 에셋. common에 있는 것은 다시 적지 않는다.
 * - prefetch[장면ID]: 다음 장면을 위해 미리 준비해 두면 좋은 에셋(선택). 장면 해제 정책은 기술팀이 정한다.
 * - 코드로 그리는 UI(drawUiV2*, drawCursorMenu, 도트 글리프)는 스프라이트가 아니라서 넣지 않는다.
 * - 해질녘·밤은 낮 배경 bg_forest_day 1장 + 하늘 레이어(bg_sky_dusk / bg_sky_night)다(아트 결정). bg_forest_dusk는 삭제됐다.
 * - 색조 값(곱하기 색)은 draw.js가 장면 상태로 고르므로 에셋 ID가 아니다.
 * - 중간 저장의 작은 별 반짝임은 fx_bits로 대신한다(부장 결정, 새 ID 없음).
 * - 메뉴 커서(ui_cursor)와 흔들다리(prop_bridge_seg·post)는 코드 도형으로 그려서 목록에 없다(아트 결정).
 * - 적에는 얼굴 레이어가 없다. 기본 대기 그림이 smug이고, panic은 몸 스프라이트의 panic anims로 그린다(아트 결정).
 */
var ART_SCENES = {
  "version": 1,
  "common": [
    "hero_body",
    "face_hero_brave", "face_hero_tense", "face_hero_teary", "face_hero_wince",
    "portrait_hero_brave", "portrait_hero_tense", "portrait_hero_teary", "portrait_hero_wince",
    "fx_bits"
  ],
  "scenes": {
    "title":         ["bg_forest_day"],
    "opening":       ["bg_forest_day", "bg_sky_night", "prop_moon_hang"],
    "tutorial":      ["bg_forest_day"],
    "act1_card":     ["bg_forest_day", "prop_banner_sign"],
    "interlude_a":   ["bg_forest_day", "prop_tree_panel"],
    "mg_armor":      ["bg_forest_day", "hero_armor", "prop_branch", "mg_helmet", "mg_armor", "mg_shield", "mg_sword"],
    "interlude_a2":  ["bg_forest_day", "t1_lv1", "portrait_t1"],
    "battle_t1":     ["bg_forest_day", "hero_move", "t1_lv1", "t1_lv2", "portrait_t1", "fx_slash", "prop_bush_panel", "prop_clothes_pop"],
    "interlude_b":   ["bg_forest_day", "t1_lv2", "prop_bush_panel"],
    "mg_bridge":     ["bg_forest_day", "hero_move", "prop_cloth_river"],
    "interlude_b2":  ["bg_forest_day", "bg_sky_dusk", "t2_lv1", "portrait_t2"],
    "battle_t2":     ["bg_forest_day", "bg_sky_dusk", "hero_move", "t2_lv1", "t2_lv2", "portrait_t2", "fx_slash", "prop_bush_panel", "prop_clothes_pop"],
    "interlude_c":   ["bg_forest_day", "bg_sky_dusk", "t2_lv2"],
    "camp_act1":     ["bg_forest_day", "bg_sky_night", "prop_camp_fire", "prop_moon_hang", "prop_potion", "hero_camp", "fx_heal"],
    "interlude_c2":  ["bg_forest_day", "bg_sky_night", "prop_camp_fire", "prop_moon_hang"],
    "act1_save":     ["bg_forest_day", "bg_sky_night", "prop_camp_fire", "prop_moon_hang", "prop_save_star", "prop_save_stamp"],
    "act1_complete": ["bg_forest_day", "bg_sky_night", "prop_camp_fire", "prop_moon_hang"]
  },
  "prefetch": {
    "title":        ["bg_sky_night", "prop_moon_hang"],
    "interlude_a":  ["hero_armor", "prop_branch", "mg_helmet", "mg_armor", "mg_shield", "mg_sword"],
    "interlude_a2": ["hero_move", "t1_lv2", "fx_slash", "prop_bush_panel", "prop_clothes_pop"],
    "interlude_b":  ["hero_move", "prop_cloth_river", "bg_sky_dusk"],
    "interlude_b2": ["hero_move", "t2_lv2", "fx_slash", "prop_bush_panel", "prop_clothes_pop"],
    "interlude_c":  ["bg_sky_night", "prop_camp_fire", "prop_moon_hang", "prop_potion", "hero_camp", "fx_heal"]
  },
  "notes": {
    "midSave": "중간 저장(장면 6·8·10·12 다음)의 작은 별 1박 반짝임은 공통 fx_bits로 그린다(부장 결정)",
    "defeat": "패배 화면(전투 안)은 hero_move의 fall 포즈를 쓰므로 battle_t1·battle_t2에 hero_move를 넣었다",
    "enemySprites": "적은 전신 스프라이트(A-1 ①) 기준이다. DATA_ACT1.enemies[].spriteLayers는 기술팀장이 원자 교체 직전에 부장을 통해 알리면 [\"t1_lv1\",\"t1_lv2\"] 형태로 디자인이 고친다. 그 전에는 고치지 않는다",
    "campBg": "하늘·색조(부장 표). 낮(title·tutorial·act1_card·interlude_a·mg_armor·interlude_a2·battle_t1·interlude_b·mg_bridge) = bg_forest_day만, 하늘 레이어·색조 없음. 해질녘(interlude_b2·battle_t2·interlude_c) = bg_forest_day + bg_sky_dusk(해는 그대로). 밤(opening·camp_act1·interlude_c2·act1_save·act1_complete) = bg_forest_day + bg_sky_night + prop_moon_hang. 색조 값은 draw.js가 장면 상태로 고른다(에셋 ID 아님)"
  }
}
;
if (typeof module !== "undefined" && module.exports) { module.exports = ART_SCENES; }

// task319 정식 아트 장면표 사본. 1막 공통을 늘리지 않고 2막 장면에서만 준비한다.
var ART_SCENES_ACT2 = {
  "version": 1,
  "common": [
    "hero_body",
    "face_hero_brave",
    "face_hero_tense",
    "face_hero_teary",
    "face_hero_wince",
    "portrait_hero_brave",
    "portrait_hero_tense",
    "portrait_hero_teary",
    "portrait_hero_wince",
    "mage_body",
    "face_mage_brave",
    "face_mage_tense",
    "face_mage_teary",
    "face_mage_wince",
    "portrait_mage_brave",
    "portrait_mage_tense",
    "portrait_mage_teary",
    "portrait_mage_wince",
    "fx_bits",
    "fx_magic",
    "prop_moon_hang"
  ],
  "scenes": {
    "act2_card": [
      "bg_hill_day",
      "prop_banner_sign"
    ],
    "interlude_d": [
      "bg_hill_day"
    ],
    "mg_spell": [
      "bg_hill_day"
    ],
    "interlude_d2": [
      "bg_hill_day",
      "t3_lv1",
      "portrait_t3"
    ],
    "battle_t3": [
      "bg_hill_day",
      "hero_move",
      "t3_lv1",
      "t3_lv2",
      "portrait_t3",
      "fx_slash",
      "prop_hill_panel",
      "prop_clothes_pop"
    ],
    "interlude_e": [
      "bg_hill_day",
      "bg_sky_dusk",
      "t3_lv2"
    ],
    "mg_firefly": [
      "bg_hill_day",
      "bg_sky_night",
      "prop_firefly"
    ],
    "interlude_e2": [
      "bg_hill_day",
      "bg_sky_night",
      "t4_lv1",
      "portrait_t4"
    ],
    "battle_t4": [
      "bg_hill_day",
      "bg_sky_night",
      "hero_move",
      "t4_lv1",
      "t4_lv2",
      "portrait_t4",
      "fx_slash",
      "prop_pot",
      "prop_clothes_pop"
    ],
    "interlude_f": [
      "bg_hill_day",
      "bg_sky_night",
      "t4_lv2"
    ],
    "camp_act2": [
      "bg_hill_day",
      "bg_sky_night",
      "prop_camp_fire",
      "prop_potion",
      "hero_camp",
      "mage_camp",
      "fx_heal"
    ],
    "interlude_f2": [
      "bg_hill_day",
      "bg_sky_night",
      "prop_camp_fire"
    ],
    "act2_save": [
      "bg_hill_day",
      "bg_sky_night",
      "prop_camp_fire",
      "prop_save_star",
      "prop_save_stamp"
    ],
    "act2_complete": [
      "bg_hill_day",
      "bg_sky_night",
      "prop_camp_fire"
    ]
  },
  "prefetch": {
    "interlude_d2": [
      "hero_move",
      "t3_lv2",
      "fx_slash",
      "prop_hill_panel",
      "prop_clothes_pop"
    ],
    "interlude_e": [
      "bg_sky_night",
      "prop_firefly"
    ],
    "interlude_e2": [
      "hero_move",
      "t4_lv2",
      "fx_slash",
      "prop_pot",
      "prop_clothes_pop"
    ],
    "interlude_f": [
      "prop_camp_fire",
      "prop_potion",
      "hero_camp",
      "mage_camp",
      "fx_heal"
    ]
  },
  "notes": {
    "source": "장면 = 제2막 데이터.md 6장(14개), 에셋 ID = 9장(재사용 포함). 아트 문서 사본(stage2/act2/art_scenes_act2.md) — game/src/data/art_scenes.js에는 기술팀장이 통합 때 반영한다",
    "sky": "하늘·색조(6장 '하늘' 열). 낮(act2_card·interlude_d·mg_spell·interlude_d2·battle_t3) = bg_hill_day. 저녁(interlude_e) = + bg_sky_dusk. 밤(mg_firefly~act2_complete) = + bg_sky_night. 매단 종이달 prop_moon_hang은 낮·저녁·밤 모두 그린다(task#324 (b): 배경 그림의 큰 달을 지우고 prop_moon_hang 재사용) → common으로 옮김. 1막 하늘 레이어는 drawStageBgAct2가 배경 하늘 자리에만 칠한다. 색조 값은 draw.js가 고른다(에셋 ID 아님)",
    "party": "법사가 합류한 뒤 모든 장면에 법사가 있으므로 mage_body·법사 얼굴·초상을 common에 넣었다(interlude_d 법사 합류부터). act2_card에서는 미리 준비만 된다",
    "magic": "fx_magic(법사 노트 적중 탄·반짝임)은 mg_spell·전투 3·4·반딧불에서 쓰여 common에 넣었다",
    "defeat": "패배 화면(전투 안)은 1막과 같이 hero_move fall 포즈를 쓰므로 battle_t3·battle_t4에 hero_move를 넣었다",
    "transform": "변신 연출: 1막 prop_bush_panel 대신 전투 3 = prop_hill_panel(언덕 판), 전투 4 = prop_pot(솥). prop_clothes_pop(옷 튐)은 9장 목록 밖이지만 drawTransformFx 공용 변신 연출에 필요하다(아트팀장 확인: 유지, 프리페치에서도 빼지 않는다). 2막은 drawTransformFxAct2(t, beat, ctx, {layers})가 t3→prop_hill_panel, t4→prop_pot을 고른다(api_act2.md 3절)",
    "optional": "9장 선택 에셋 fx_pollen(맛보기 실패 꽃가루)·prop_star_dust(법사 합류 별 가루)는 원본이 오지 않아 목록에 없다 — 대신 common의 fx_bits(9장 지정 대체)",
    "midSave": "중간 저장(mg_spell·battle_t3·mg_firefly·battle_t4 다음)의 작은 별 반짝임은 1막과 같이 fx_bits",
    "enemySprites": "적 전신 t3_lv1·t3_lv2·t4_lv1·t4_lv2(anims idle 2·hurt 1·attack 1·defeated 1). 적 초상 portrait_t3·portrait_t4는 능청 1장(당황·2단계 프레임 없음 — drawEnemyCard 0번 프레임)",
    "camp": "쉼터 camp_act2: 용사 hero_camp + 법사 mage_camp(앉기 1장) + 모닥불·물약·회복 효과(1막 재사용)",
    "status": "mage_*·t3/t4·fx_magic·prop_hill_panel·prop_pot·prop_firefly·bg_hill_day는 아직 wip 조각(game/src/art/dev/wip/act2/sprites_act2_part.js)에만 있다 — 원본 sprites.js 합치기는 아트팀장"
  }
};
if(typeof DATA_ACT2==='object'){
 for(const [id,ids]of Object.entries(ART_SCENES_ACT2.scenes))ART_SCENES.scenes[id]=[...new Set([...ART_SCENES_ACT2.common.filter(asset=>!ART_SCENES.common.includes(asset)),...ids])];
 Object.assign(ART_SCENES.prefetch,ART_SCENES_ACT2.prefetch);
}

/* TASK363 3막 장면별 의존 목록 — 아트 동결 인계 */
var ART_SCENES_ACT3 = {
  "version": 1,
  "common": [
    "hero_body",
    "face_hero_brave",
    "face_hero_tense",
    "face_hero_teary",
    "face_hero_wince",
    "portrait_hero_brave",
    "portrait_hero_tense",
    "portrait_hero_teary",
    "portrait_hero_wince",
    "mage_body",
    "face_mage_brave",
    "face_mage_tense",
    "face_mage_teary",
    "face_mage_wince",
    "portrait_mage_brave",
    "portrait_mage_tense",
    "portrait_mage_teary",
    "portrait_mage_wince",
    "healer_body",
    "face_healer_brave",
    "face_healer_tense",
    "face_healer_teary",
    "face_healer_wince",
    "portrait_healer_brave",
    "portrait_healer_tense",
    "portrait_healer_teary",
    "portrait_healer_wince",
    "fx_bits",
    "fx_magic",
    "fx_heal_leaf",
    "prop_leaf_flying",
    "bg_cave_day",
    "prop_rubber_web"
  ],
  "scenes": {
    "act3_card": [
      "prop_banner_sign"
    ],
    "interlude_g": [
      "mage_camp"
    ],
    "mg_leaf": [
      "prop_grass",
      "prop_leaf_flute"
    ],
    "interlude_g2": [
      "portrait_t5",
      "t5_lv1"
    ],
    "battle_t5": [
      "fx_cotton_puff",
      "fx_slash",
      "hero_move",
      "portrait_t5",
      "prop_cotton_screen",
      "t5_lv1",
      "t5_lv2"
    ],
    "interlude_h": [
      "t5_lv2"
    ],
    "mg_echo": [
      "prop_crystal_enemy",
      "prop_crystal_healer",
      "prop_crystal_hero",
      "prop_crystal_mage"
    ],
    "interlude_h2": [
      "portrait_t6",
      "prop_castle_gate",
      "t6_lv1"
    ],
    "battle_t6": [
      "fx_bubble_pop",
      "fx_cotton_puff",
      "fx_slash",
      "hero_move",
      "portrait_t6",
      "prop_castle_gate",
      "t6_lv1",
      "t6_lv2"
    ],
    "interlude_i": [
      "prop_castle_gate",
      "t6_lv2"
    ],
    "camp_act3": [
      "fx_heal",
      "healer_camp",
      "hero_camp",
      "mage_camp",
      "prop_camp_fire",
      "prop_cave_camp_ring",
      "prop_potion"
    ],
    "interlude_i2": [
      "prop_camp_fire",
      "prop_cave_camp_ring"
    ],
    "act3_save": [
      "prop_camp_fire",
      "prop_save_stamp",
      "prop_save_star"
    ],
    "act3_complete": [
      "prop_camp_fire"
    ]
  },
  "prefetch": {
    "interlude_g2": [
      "hero_move",
      "t5_lv2",
      "fx_slash",
      "prop_cotton_screen",
      "fx_cotton_puff"
    ],
    "interlude_h": [
      "prop_crystal_hero",
      "prop_crystal_mage",
      "prop_crystal_healer",
      "prop_crystal_enemy"
    ],
    "interlude_h2": [
      "hero_move",
      "t6_lv2",
      "fx_slash",
      "fx_bubble_pop",
      "fx_cotton_puff"
    ],
    "interlude_i": [
      "prop_camp_fire",
      "prop_cave_camp_ring",
      "prop_potion",
      "hero_camp",
      "mage_camp",
      "healer_camp",
      "fx_heal"
    ]
  },
  "notes": {
    "source": "장면 = 제3막 데이터.md 7장(14개), 에셋 ID = 11장 + TASK#352 인계 59장(make_act3.py 변환 31개). 아트 문서 사본 — game/src/data/art_scenes.js는 기술팀장이 반영",
    "party": "힐러가 interlude_g에서 합류한 뒤 모든 장면에 있으므로 healer_body·얼굴·초상을 common에(2막 법사와 같은 방식)",
    "place": "배경은 bg_cave_day 1장. 장소는 drawStageBgAct3(place): cave = + prop_rubber_web, deep = + 깊은 동굴 곱하기 색조, gate = + prop_castle_gate(변신 중에는 안 그림)",
    "fx_heal": "fx_heal(1막 물약 회복)과 3막 회복 잎 fx_heal_leaf는 다른 ID(원본과 겹치지 않게 이름을 바꿈)"
  }
};
if(typeof DATA_ACT3==='object'){
 for(const [id,ids]of Object.entries(ART_SCENES_ACT3.scenes))ART_SCENES.scenes[id]=[...new Set([...ART_SCENES_ACT3.common.filter(asset=>!ART_SCENES.common.includes(asset)),...ids])];
 Object.assign(ART_SCENES.prefetch,ART_SCENES_ACT3.prefetch);
}

var ART_SCENES_ACT4 = {
  "version": 1,
  "common": [
    "hero_body",
    "face_hero_brave",
    "face_hero_tense",
    "face_hero_teary",
    "face_hero_wince",
    "portrait_hero_brave",
    "portrait_hero_tense",
    "portrait_hero_teary",
    "portrait_hero_wince",
    "mage_body",
    "face_mage_brave",
    "face_mage_tense",
    "face_mage_teary",
    "face_mage_wince",
    "portrait_mage_brave",
    "portrait_mage_tense",
    "portrait_mage_teary",
    "portrait_mage_wince",
    "healer_body",
    "face_healer_brave",
    "face_healer_tense",
    "face_healer_teary",
    "face_healer_wince",
    "portrait_healer_brave",
    "portrait_healer_tense",
    "portrait_healer_teary",
    "portrait_healer_wince",
    "fx_bits",
    "fx_magic",
    "fx_heal_leaf",
    "prop_leaf_flying",
    "portrait_boss"
  ],
  "scenes": {
    "act4_card": [
      "act4_card_gate",
      "bg_castle_front_night",
      "prop_banner_sign",
      "prop_gate_lock"
    ],
    "interlude_k": [
      "bg_castle_front_night",
      "boss_lv1",
      "prop_gate_lock"
    ],
    "mg_gate": [
      "bg_castle_front_night",
      "prop_gate_lock"
    ],
    "interlude_k2": [
      "bg_castle_front_night",
      "boss_lv1",
      "prop_gate_lock"
    ],
    "battle_boss": [
      "bg_throne_room",
      "boss_lv1",
      "boss_lv2",
      "boss_lv3",
      "boss_wall_shadow",
      "fx_slash",
      "hero_move",
      "prop_boss_crown"
    ],
    "interlude_z": [
      "bg_throne_room",
      "boss_lv1",
      "boss_lv3",
      "boss_wall_shadow",
      "cut_boss",
      "fx_boss_shadow_disperse",
      "prop_boss_crown",
      "prop_boss_crown_roll"
    ],
    "ending_bow": [
      "bg_ending_bow",
      "ending_boss",
      "ending_bubble",
      "ending_goblin",
      "ending_healer",
      "ending_hero",
      "ending_ladle",
      "ending_mage",
      "ending_spider",
      "ending_whistle",
      "ending_witch",
      "fx_ending_confetti"
    ],
    "ending_fin": [
      "bg_ending_bow",
      "prop_fin_sign"
    ],
    "ending_credits": [
      "bg_ending_paper"
    ],
    "ending_record": [
      "bg_ending_record",
      "stamp_ending"
    ],
    "ending_menu": [
      "bg_ending_bow"
    ]
  },
  "prefetch": {
    "mg_gate": [
      "bg_throne_room"
    ],
    "interlude_k2": [
      "bg_throne_room",
      "boss_lv2",
      "boss_lv3",
      "boss_wall_shadow",
      "prop_boss_crown",
      "fx_slash",
      "hero_move"
    ],
    "interlude_z": [
      "bg_ending_bow",
      "fx_ending_confetti",
      "ending_healer",
      "ending_mage",
      "ending_hero",
      "ending_witch",
      "ending_goblin",
      "ending_whistle",
      "ending_ladle",
      "ending_spider",
      "ending_bubble",
      "ending_boss"
    ],
    "ending_bow": [
      "prop_fin_sign",
      "bg_ending_paper"
    ],
    "ending_credits": [
      "bg_ending_record",
      "stamp_ending"
    ]
  },
  "notes": {
    "source": "장면 = 제4막 데이터 초안.js scenes 11개(제4막 데이터.md 2장), 에셋 ID = 10장 + TASK#368 인계 57장(make_act4.py 변환 29개). 아트 패치 조각 — game/src/data/art_scenes.js는 기술팀이 반영",
    "party": "4막 내내 3인 대열(3막과 같음) → 파티 몸·얼굴·초상을 common에. 대마왕 초상 portrait_boss(3프레임 smug·smugLv2·smugLv3)도 대사 화자라 common",
    "place": "성 앞 = bg_castle_front_night(그려진 자물쇠는 지움 → prop_gate_lock 4개를 코드로). 왕좌 방 = bg_throne_room(뒤쪽 벽 = 3단계 그림자 칸). 엔딩 = bg_ending_bow · bg_ending_paper · bg_ending_record",
    "spare": "처치 3컷 액자 그림(144×144, fades·rolls·reconciled). 지금 장면 합성은 스프라이트로(drawBossDefeatAct4) — 액자 삽화가 필요할 때 쓰는 예비"
  }
};

if(typeof DATA_ACT4==='object'){
 for(const [id,ids]of Object.entries(ART_SCENES_ACT4.scenes))ART_SCENES.scenes[id]=[...new Set([...ART_SCENES_ACT4.common.filter(asset=>!ART_SCENES.common.includes(asset)),...ids])];
 Object.assign(ART_SCENES.prefetch,ART_SCENES_ACT4.prefetch);
}

// review366: 새 그림도 장면을 시작하기 전에 준비하고, 장면 캐시 정책으로 해제한다.
if(typeof DATA_ACT1==='object'){
 const rows=DATA_ACT1.scenes,start=rows.findIndex(s=>s.id==='mg_armor');
 for(const scene of rows.slice(start+1))if(ART_SCENES.scenes[scene.id])ART_SCENES.scenes[scene.id]=[...new Set([...ART_SCENES.scenes[scene.id],'prop_hero_helmet'])];
 const extra={interlude_b:['prop_story_rope_bridge'],mg_firefly:['prop_firefly_r'],mg_echo:['hero','mage','healer','enemy'].map(who=>'prop_crystal_'+who+'_r')};
 for(const [scene,ids]of Object.entries(extra))if(ART_SCENES.scenes[scene])ART_SCENES.scenes[scene]=[...new Set([...ART_SCENES.scenes[scene],...ids])];
}

// TASK398: 아트 동결 전 새 엔딩은 기존 자원으로 자리만 연결한다.
if(typeof DATA_ACT4==='object'){
 const ids=ART_SCENES.scenes.ending_credits;for(const id of ['ending_credits_roll','ending_shutter','ending_photo'])ART_SCENES.scenes[id]=[...ids];delete ART_SCENES.scenes.ending_credits;
 if(ART_SCENES.prefetch.ending_credits){ART_SCENES.prefetch.ending_credits_roll=ART_SCENES.prefetch.ending_credits;delete ART_SCENES.prefetch.ending_credits;}
}
