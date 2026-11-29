# game/src/art — 그림 (아트사운드팀, 640×360 골판지 세계 — task#296)

빌드 대상 파일(이 순서로 합친다): `palette.js` → `sprites.js` → `draw.js`
`dev/` 폴더는 개발 전용이다. 빌드에 넣지 않는다(`build_atomic.py`·`act1/` 변환 도구, 미리보기 PNG·HTML).

## 전역 이름

| 이름 | 내용 |
| --- | --- |
| `PALETTE`, `PALETTE_KEYS`, `PAL(ch)` | **62색**(개정 v3, task#305 원자 교체) hex 배열, 인덱스 문자 62자 `0-9a-zA-Z`(전부 씀), 문자 → 색. 0 윤곽, 1~30 캐릭터·소품, 31~52 낮 배경, 53~58 하늘 전용, 59~61 UI 예약(`stage2/palette-v3.md`) |
| `SPRITES` | `{w,h,frames:[[행 문자열]],anchor:{x,y},layer, anims?, faceBox?}` (`.` 투명). 행은 rle1(계약 v2 3장). 횟수기호 없는 기존 행은 원래 행 그대로 유효 |
| `artDecodeRow(row, width, paletteLength = PALETTE.length) → string` | rle1 행 한 줄을 길이 `width`인 원문으로 복원. **아트·기술 검사기가 함께 쓰는 단일 파서**(전역 함수 + `module.exports`). 순수 함수: 캔버스·전역 상태를 쓰지 않음(`paletteLength`를 넘기면 palette.js 없이도 동작). 위반 시 `Error` throw, 메시지 앞머리 = 종류: `lead-count`(행 맨 앞 횟수기호) · `double-count`(횟수기호 연속) · `color-range`(인덱스 문자지만 paletteLength 밖) · `bad-char`(정의되지 않은 문자·문자열 아님) · `width`(복원 폭 ≠ width). 조용히 고치지 않음. 파이썬 `png2sprites.rle1_decode`, 참고 JS `dev/rle1_decode.js`도 같은 규칙·같은 종류 앞머리 |
| `artDecodeSprite(id) → {w, h, frames:[[원문 행]]}` | 스프라이트 전체 검사·복원. throw: 위 5종(메시지 `"<종류>: <id> frame f row y: …"`) + `missing`(id 없음) · `rows`(프레임 없음/행 수 ≠ h) · `anims`(있는데 비었거나 번호가 프레임 범위 밖) |
| (내부) `_artFrameCanvas` | `artDecodeSprite`(→ 행마다 `artDecodeRow`, 파서 복제 없음) 결과로 프레임 Canvas를 만들어 캐시(스프라이트마다 한 번 디코드). 디코드 실패 스프라이트는 그리지 않고(`drawSprite`가 `false`) `console.error("[art] …")` 1회 |
| `GLYPHS_5x7`, `GLYPHS_9x10` | 도트 숫자·기호, 도트 한글(판정 글자·막 표지 음절만) |
| `ART_LAYOUT` | **640×360 논리 좌표**(`ART_LAYOUT.logical = {w:640,h:360}`). 값은 합의본 `dev/art_layout_640.json`과 같다(`docs/visual-reference/pixel-renewal/stage2/art-layout-640.md`). 옛 이름 `hero`·`enemy`·`enemyPanel`·`hpBar`·`turnList`·`panel`·`inputArea`·`judgeY`·`pxPerBeat`·`floorY`는 별칭으로 남김(값은 640) |
| `ART_W`, `ART_H` | 400×225 **호환용 상수**. 새 코드는 `ART_LAYOUT.logical`을 읽는다(자동 축척 경로 없음) |
| `ART_PAL56` | 골판지 UI가 쓰는 옛 56색 인덱스 → 지금 62색 `PALETTE` 문자 대응표(56자). UI 예약 53·54·55 → `X`·`Y`·`Z`, 레인 남색 46·47은 밤 하늘 `U`·`V` |
| `ART_PAL24`, `_c24(ch)` | 코드로 그리는 색 문자(`_rect`·`_frame`·글자 `color`)는 옛 24색 이름 `0-9a-n`으로 적는다 → 62색 문자로 바꿔 칠한다(가장 가까운 색, `b` 민트 = UI 민트, `5` 노랑 = UI 금색). 스프라이트 행 문자는 바꾸지 않는다 |
| `setArtContext(ctx)` | 기본 2D 컨텍스트. 모든 그리기 함수는 마지막 인자로 ctx를 받아도 된다 |
| `drawSprite(id,x,y,{flip,frame,alpha,scale},ctx?)` | (x,y) = anchor(발 기준) 위치 |
| `drawFace(char,state,x,y,opts,ctx?)` | 얼굴 레이어 `face_<char>_<state>`. `opts.body`(몸 id)·`opts.anim`(포즈 이름)을 주고 그 몸에 `faceBox`가 있으면 **얼굴 칸 왼쪽 위 = 몸 anchor + (dx, dy)**. 규칙(부장 최종): 기본형 `{w,h,dx,dy}` 필수 → 포즈마다 다르면 `poses[anim] = {dx, dy}`로 덮어쓰기 → 덮어쓰지 않은 포즈는 기본값. `poses[anim] === null`이면 그리지 않음(false). 같은 anims 안 얼굴 위치는 고정(프레임별 값 없음). |
| `artFaceOffset(bodyId, anim) → {dx,dy,w,h} | null | undefined` | 위 계산만. `null` = 그 포즈는 얼굴 없음, `undefined` = 몸에 faceBox 없음 |
| `artReleaseSprites(ids) → 지운 Canvas 수` | 계약 7장 추가 문구: `_artCache["<id>#<프레임>"]` 전부와 `_artDecoded[id]`를 함께 지움, Canvas는 `width = height = 0` 뒤 참조 삭제, 없는·중복 id 무시, 다시 요청하면 새로 디코딩(실패했던 id도 재시도). 장면 전환 때만 부른다 |
| `artFaceState(ratio, prev, DATA_ACT1.tuning.face)` | 표정 단계(61/31%, 회복 5% 여유). 엔진이 상태를 들고 있으면 안 써도 된다 |

## 시간·글자 규칙

- 시각 연출은 엔진이 넘기는 `beat = {beatIndex, barIndex, beatPhase, paused}`만 쓴다. 이 폴더는 타이머·프레임 수 세기·`Date`를 쓰지 않는다.
- 화면 글자는 `STRINGS` ID로만 받는다. `artText(id,x,y,opts)`는 도트 글자로 그릴 수 있을 때만 그리고 `true`를 돌려준다. `false`면 엔진의 DOM 글자 레이어가 같은 ID로 그린다.
  - 도트로 그려지는 것: `judge_perfect/good/miss/stray`, `act1_card`, 숫자(`drawNumber`).
  - 행동 카드 이름, 적 이름, HP 진행 표시, 대사, 메뉴 글자는 DOM 레이어 담당이다(그림은 칸만 그린다).

## 장면 조각 (640 좌표 — 엔진이 골라 쓰거나 `drawBattleScene` 한 번으로)

이름·인자 순서는 400×225 때와 같다. 좌표 뜻만 640 논리 좌표로 바뀌었다.

**원자 교체 완료(task#305)**: `palette.js`(62색)·`sprites.js`(1막 39개 ID, 큰 칸 아이 키 76 / 선생님 120)는 `dev/build_atomic.py`가 만든다. 옛 24색 그림 ID(옛 34종)와 그것을 쓰던 대체 경로는 없앴다(`grep` 0건). 데이터의 옛 레이어 형식(공통 몸 등 SPRITES에 없는 id)은 `drawEnemy`가 건너뛴다.

| 함수 | 쓰는 곳 · 바뀐 점 |
| --- | --- |
| `drawStageBg(set, light, beat) → light` | set `forest` / `camp`(= 밤) / `front`(낮 숲, 옛 이름 호환), light `day`/`dusk`/`night`. 순서(bg-ramps.md 5절): `bg_forest_day`(640×360) → 해질녘·밤이면 하늘 레이어 `bg_sky_dusk`/`bg_sky_night`(640×160, (0,0)) → 밤이면 매단 해 자리에 `prop_moon_hang`(protectMoon). 새 배경이 없으면 자리 표시. 무대 장치(옛 막·판자) 없음(`stage-removal.md`) |
| `drawLightTint(light) → bool` | 곱하기 색조: 해질녘 `#f6dcc6`, 밤 `#8c97e7`, 알파 1(`ART_LIGHT_TINT`). 배경·인물·효과 뒤, UI 전에 부른다(데이터 계약 6장 순서 6). `drawBattleScene`·`drawCamp`는 안에서 부른다. 낮은 아무것도 안 함 |
| `drawLabelPlate(x, y, w, h, kind) → {text, color, contrast}` | 라벨 받침판(task#307): 크림 종이 + 1px 윤곽 + 안쪽 갈색, 모서리 깎기, 아래 1px 그림자. kind `tag`/`title`/`name`(테이프). 글자 칸 = 여백 좌우 6·위아래 3, 권장 글자 색(대비 ≥4.5). 좌표 `ART_LAYOUT.plates`(`stage2/label-plates.md`) |
| `drawPauseButton(rect, state) → 판 사각형` | 일시정지 버튼: 같은 판 + 2px 윤곽 + 2px 그림자, '‖' 막대. state `idle`/`hover`(금색 테두리)/`pressed`(1px 아래, 그림자 0). rect 생략 = `ART_LAYOUT.pauseButton` |
| `drawLanePanel(beat, notes) → {judgeY, pxPerBeat, centerX}` | 레인(8,8,68,286): 골판지 띠 + 남색 판 + 세로 홈 + 마디 점선 + 민트 판정선(y 260, 1박 48px) + 금색 노트(14px 메달 / 10px 보석 / ghost 고리). note `{dBeat, kind, big, ghost, special, judged:'miss', dim}` 그대로 |
| `drawJudgeText(kind, ageBeats)` | 레인 안 판정선 아래(judgeText). 도트 글자, 폭이 되면 2배 |
| `drawCombo(n, beat)` | 레인 아래(combo), 2배(10단위 3배) |
| `drawActionCard(faceState, stars)` | 오른쪽 위(552,30,80×100) 골판지 패널 + 초상 48×48(`portrait_hero_*`, 없으면 옛 머리 3배) + 별. 이름 글자는 DOM(nameText 자리) |
| `drawHpBar(hp, max, beat)` | 파티 HP(84,8,152×14) 골판지 테두리 + 빨강 3단 + 30·60% 눈금. **숫자는 그리지 않음**(DOM) |
| `drawEnemyPanel(hp, max, transformAt, stage)` | 적 HP(552,8,80×14) + 변신 지점 금색 눈금. 적 이름은 DOM(enemyName = `ART_LAYOUT.enemyPanel`) |
| `drawTurnList(entries, current, beat) → 칸 좌표` | 턴 띠(84,27): `who` `hero`/`mage`/`healer`/`enemy`, 색종이 칸, 현재 칸 금색·떠오름·▼. 적 칸 `portrait: 'portrait_t1'`(·`panic`)이면 초상 14×14, 없으면 아이콘 |
| `drawHero(x,y,pose,faceState,beat,ctx?,opts?)` | pose `idle/attack/hurt/arms/walk1/walk2/walk/fall/slip/gulp/potion/cough/helmetFlip`. `opts {startBeat, flip}`(새). 새 그림(`hero_body/move/camp/armor` + anims)이면 계약 5장 프레임 식 + faceBox, 옛 그림이면 계약 칸 높이(64)에 맞는 정수 배율(2배, 임시) |
| `drawEnemy(spriteLayers, stage, pose, beat, {x,y,alpha,smirk,panic,startBeat})` | 새 형식 `["t1_lv1","t1_lv2"]`(anims 있는 전신)이면 단계별 전신 1장. **적은 얼굴 레이어 없음** — `panic: true`면 그 몸의 `panic` anims(몸 전체 그림), 옛 레이어 형식이면 칸 높이(104)에 맞는 정수 배율(2배, 임시) |
| `drawTransformFx(t, beat, ctx?, {layers}?)` | 변신 15초(t 0~1): 수풀 판 들어옴 [0,0.08) → 적 숨음 [0.08,0.16) → 판 흔들림 → 옷가지 [0.48,0.56) → 다시 나옴 [0.84,1]. `prop_bush_panel`·`prop_clothes_pop` 없으면 자리 표시 |
| `drawFx(id, x, y, beat, startBeat) → bool` | 효과 1회 재생(anims.play, 계약 5장 이벤트식). 끝나고 1박 뒤 안 그림. 전투에서 용사 공격 결과 동안 적 앞 `fx_slash`, 쉼터에서 마시는 동안 `fx_heal`(박마다) |
| `drawTreePanel(x, y, t, beat) → x 오프셋` | 나무 판 휘청(11-3 #5): (x,y) = 판 anchor, t = 지난 박(0~2), 반 박마다 x −2 / −1 / +1 / 0. `prop_tree_panel` 없으면 옛 나무 4배(자리 표시) |
| `drawCountIn(n, beat)` | 가운데 알림 자리(message) 큰 숫자 |
| `drawActBanner(stringId, t, beat)` | 끈에 매단 종이 표지판. **3마디(12박), t = 경과 박/12**: [0,1/6) 입장 · [1/6,5/6) 표시(박마다 ±1px) · [5/6,1] 퇴장. 글자는 도트 2배(못 그리면 false → DOM) |
| `drawSaveMark('small'|'stamp', t, beat)` | `small`: 중간 저장 = `fx_bits` **1박**(t = 그 박 진행 0~1, 1 넘으면 안 그림), 자리 `saveSmall`. `stamp`: 막 끝 = 끈에 매단 종이 별 **1마디**(t 0~1, t 0.5 = 2박째 쾅 + 도장 자국) |
| `drawMenuPanel(kind) → {x,y,w,h} | null` | 메뉴 패널(골판지 틀 + 종이 + 모서리 테이프). kind `title`/`pause`/`settings`/`record` → `ART_LAYOUT.menus[kind].panel`(합의본). 모르는 kind는 null·그리지 않음. 칸은 `drawCursorMenu`, 글자는 DOM |
| `drawDialogBox(beat)` | 대사창(84,300,548×56) 골판지 패널 + 다음 화살 깜빡. 글자는 DOM(dialog.text, 2줄) |

| `drawCursorMenu(count, selected, x,y,w,h, beat, ctx?, fx?, opts?)` | 칸 높이 16 이상이면 골판지 띠 칸·간격 8(640 메뉴: 타이틀 200×28 등), 그보다 작으면 옛 칸·간격 4. 리듬 커서 칸, 칸 좌표 배열 반환(DOM 글자 위치용). `fx = {kind, dir, ageBeats}`(생략하면 예전과 같음): `move` 정박 이동 — 테두리 반짝 0~0.5박 + 화살이 이전 칸 쪽에서 2단계로 미끄러져 옴(0~1/6박) · `offbeat` 엇박 이동 — 선택 칸 ±1px 좌우 2번(0~0.5박) · `press` 결정 — 1px 눌림(0~0.17)→제자리(~0.34)→1px 튀어 오름(~0.5) · `bump` 목록 끝 — 화살이 dir 쪽으로 1·2·1px(0~0.33박). `dir` -1 위 / 1 아래(누른 방향), `ageBeats` = 이벤트 뒤 지난 박(엔진이 beat로 계산). 선택 칸 좌표에는 이번 프레임 흔들림 `ox, oy`가 붙는다(DOM 글자를 같이 움직일 때). `opts`(생략 가능) = 비활성 칸: `{disabled:[칸 번호]}` 또는 menus.js 형식 `{items: MENUS[id].items, conditions:{noSave:true,…}}`(`items[i].disabledWhen` 조건이 참이면 비활성). 비활성 칸은 알파 0.45 + 회색 테두리, 커서 화살은 그대로 보이고(그 칸에 멈출 수 있음) move/offbeat/bump도 그대로. **disabled 칸의 press = 거절 흔들림**(눌리지 않고 좌우 ±1px 한 번, 0~0.25박. 엇박의 두 번·0.5박과 구별. 소리는 기술팀이 empty_hit로 짝지음). 비활성 칸 좌표에는 `disabled:true`가 붙는다(DOM 글자도 흐리게). 확인: `dev/scene_preview.html?menufx` → `dev/menu_fx.png`(두 번째 판이 비활성 예) |
| (미니게임·쉼터 공통) | `st.pose`·`st.startBeat`(기술 어댑터)가 오면 **`st.pose`를 우선** 쓰고, 없으면 지금처럼 `st.failed`/`fall`/`moving`/`cough`/`drinking`에서 포즈를 고른다(별칭) |
| `drawMgArmor({worn,failed,face}, beat)` | 미니게임 ①: 낮 숲 + 나뭇가지(440,120) + 걸린 조각 + 용사 2배(anchor 330,286). 새 그림이면 실패 = `helmetFlip` |
| `drawMgBridge({step,total,moving,fall,face}, beat)` | 미니게임 ②: 낮 숲 + 천 강물(84,272) + 골판지 흔들다리 + 용사가 x 120→596으로 걸음. `fall`이면 엉덩방아(`slip`) |
| `drawCamp({gulps,drinking,cough,face}, beat)` | 쉼터: 해질녘 + 밤 색조 + 매단 종이달 + 모닥불(300,214) + 용사(246,286) |
| `drawBattleScene(v, beat)` | 640 전투 화면 조립 예시. `v.heroStart`, `v.enemy.panic`·`startBeat`(새) |

## 픽셀아트 개편 도구(v2, 샘플 단계 — 게임 빌드에 넣지 않음)

계약: `docs/visual-reference/pixel-renewal/data-contract.md`

| 파일 | 내용 |
| --- | --- |
| `dev/palette_v2.json` | 공용 **62색**(개정 v3): `ramps`(캐릭터 띠 + 배경 `bg_*` + `sky_dusk`·`sky_night`), `ui_reserved` [59,60,61], `sky_reserved` [53~58], `from_v2_56`(옛 56 → 새 인덱스), `quant_palette`(캐릭터 감색용 옛 56색 `palette_v2_56_old.json`) |
| `dev/png2sprites.py` | PNG → `var PALETTE_V2 / SPRITES_V2`(rle1). `python3 -I game/src/art/dev/png2sprites.py <spec.json>`. SPEC 형식은 파일 머리 주석 |
| `dev/test_png2sprites.py` | 자체 시험(시험 PNG를 임시 폴더에 만들어 확인). `python3 -I game/src/art/dev/test_png2sprites.py` |
| `dev/rle1_decode.js` | 참고 디코더(엄격 검사: 맨 앞·연속 횟수기호, 팔레트 밖 색문자, 정의되지 않은 문자, 복원 폭 ≠ w → Error). `rle1Decode(row, ncolors?, w?)`, `decodeSprites(SPRITES_V2, PALETTE_V2, opts)` → 프레임별 캔버스, `rle1IdleFrame(anims, beat)`, `rle1EventFrame(seq, beat, startBeat)`(k를 0..끝으로 clamp) |
| `dev/test_art_decode.js` | draw.js `artDecodeRow`/`artDecodeSprite` 시험. `node game/src/art/dev/test_art_decode.js` 또는 노드가 없으면 `cd game/src/art && /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc dev/test_art_decode.js` |
| `dev/art_layout_640.json` · `dev/layout640_check.py` | 640 좌표 합의본(기계용) · 겹침·포함 검사(`python3 -I game/src/art/dev/layout640_check.py [--md]`) |
| `dev/sync_layout_drawjs.py` | **좌표 JSON → `draw.js`의 `ART_LAYOUT` 블록 다시 만들기**(두 곳 값을 같게). JSON을 고친 뒤 `python3 -I game/src/art/dev/sync_layout_drawjs.py` |
| `dev/regen_layout_doc.py` | 좌표 JSON → `docs/visual-reference/pixel-renewal/stage2/art-layout-640.md` 좌표표·검사표 다시 만들기 |
| `dev/act1/` | 1막 캐릭터·소품 변환(task#297): `sources_act1.json`(원본 교체는 이것만) → `make_act1.py [--profile base|big]` → `png2sprites.py dev/act1/spec_act1[_big].json` → `make_act1_sheets.py`(확인 시트 → `docs/…/stage2/act1_chars/`). 출력 PNG는 `game/src/art/png/act1/`. 빌드 대상 아님 |
| `dev/test_rle1_decode.html` | JS 디코더 시험. Chrome 헤드리스 `--allow-file-access-from-files --dump-dom`으로 열면 마지막 줄 `N pass, M fail` |

## 그림 고치는 법

`python3 -I game/src/art/dev/act1/make_act1.py --profile big` → `python3 -I game/src/art/dev/build_atomic.py` → `palette.js`·`sprites.js` 재생성(`dev/act1/spec_atomic.json`). `sprites.js`·`palette.js`를 직접 고치지 않는다. 옛 `build_sprites.py`(24색)는 쓰지 않는다.
장면 확인: `dev/scene_preview.html`을 Chrome으로 열기(개발 전용, 로컬 파일만 읽음).

## 미검증

- 1배율 구분은 `dev/scene_preview.png`(내부 해상도 400×225를 2배로 찍은 것)로 확인했다. 통합된 게임 화면에서의 확인은 기술팀 빌드 후 다시 한다.
- 실제 모니터 배율·색 차이, DOM 글자와 도트 그림의 겹침 위치는 통합 뒤 확인이 필요하다.
