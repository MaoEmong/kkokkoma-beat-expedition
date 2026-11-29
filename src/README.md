# 제1~4막 연결 규칙

이 폴더가 수정 원본이다. `game/index.html`은 생성물이므로 직접 수정하지 않는다. 외부 패키지 없이 Node.js로 빌드한다.

```
node game/work/task363/build-frozen.mjs --out game/work/task363/candidate.html
node --test game/tests/*.test.mjs
GAME_HTML=game/work/task363/candidate.html node game/tests/act3-real-browser.mjs
```

## 담당과 연결 순서

- 기술: `core/*`, 빌드·검사·실행 안내. 통합 담당은 기술팀장 한 명이다.
- 디자인: `data/act1.js`, `data/strings.js`, `data/menus.js`(MENUS).
- 아트: `art/*`, 사운드: `audio/*`.
- 빌드 순서: 데이터 → 문자열 → 아트 → 소리 → 공통 로직 → 화면·앱. 모두 고전 스크립트로 합친다. import·fetch·외부 글꼴은 사용하지 않는다.
- 각 파일은 전역 변수로 계약을 노출한다. Node 전용 `module.exports`는 있어도 된다. 브라우저 초기화는 DOM이 있을 때만 실행한다. 테스트는 생성 HTML의 인라인 스크립트를 평가해 동일 로직을 사용한다.

## 데이터

`var DATA_ACT1 = {...}`. 현재 디자인 파일의 구조를 그대로 수용한다.

- `tempo:{bpm:110,beatsPerBar:4,gridPerBar:8}`.
- `patterns[id]:{bars,grid:["10101010"],specialNotes:[],role}`. 한 칸은 0.5박. 1=입력, 0=쉼. 제1막 특수 노트 없음. 이후 특수 노트는 `specialNotes:[{step:0,type:"..."}]`로 분리하며 격자의 0/1 의미를 바꾸지 않는다.
- `battles[id]:{enemyId,maxHp,transformAt,missDamage,phases:[{enemyPatternIds,heroPatternIds}],bgmTrackId}`.
- `enemies[id]:{nameIds:[1단계문구ID,2단계문구ID],transformStringId,spriteLayers}`.
- `minigames[id]:{nameStringId,goalStringId,patternIds,stages:[{partStringId,rounds}],rewardId}`. 미니게임도 같은 판정기와 레인을 사용한다.
- `scenes:[{id,type,stringIds,next,battleId?,minigameId?,restId?,patternIds?}]`가 전체 순서를 정한다.
- `rewards`, `rest`, `tuning`, `saveState`, `playRecord`는 디자인 파일에 정의한 필드를 따른다. 표시용 문장은 문자열 ID로만 참조한다. `memo`, `goal`, `note` 같은 내부 설명은 화면에 직접 출력하지 않는다.
- 모든 밸런스는 `DATA_ACT1.tuning`과 전투·미니게임 데이터에서 읽는다. 판정 ±70/±150ms와 동시 입력 묶음 **20ms**는 실측 전 초기값이다. 보정은 −250~+250ms, 10ms 단위.

## 문자열

`var STRINGS = {id:"문구"}`. 메뉴·오류·설정·접근성 문구도 여기에 둔다. 템플릿은 `{name}` 같은 중괄호로 치환한다. 검사 정책은 선택적으로 `var STRING_POLICY={forbidden:[],allowed:[]}`로 노출한다. 정책이 없으면 디자인 문서의 금지·주의 목록을 기술 검사기에 기본 적용한다. `막`은 허용한다. `배우기`는 해당 낱말 구간만 허용하며 같은 문장의 다른 금지어까지 제외하지 않는다.

문구가 아직 없는 기술 메뉴는 기술 소유 `core/ui-strings.js`의 `CORE_STRINGS`에서 제공하고 빌드 후 STRINGS에 병합한다. 디자인 원고에 같은 ID가 있으면 원고가 우선한다. 화면에서는 병합한 STRINGS만 읽는다.

## 그림

`var PALETTE`는 현재 원본62색(v3)이다. 1~4막·엔딩·검수 보완 총127개 에셋과 원자적으로 빌드하며 옛24색 그림을 섞지 않는다. `PALETTE_KEYS`의0-9a-zA-Z 중 앞 PALETTE.length개가 유효하고 `.`은 투명이다. SPRITES의 각 항목은 `{w,h,frames,anchor,layer,anims?,faceBox?}`이며 행은 기존 원문 또는 rle1이다. 필수 기본형 `faceBox = {w,h,dx,dy}`는 몸 anchor에서 얼굴 칸 왼쪽 위까지의 정수 오프셋이다. 음수 dx·dy도 허용하며 anchor+오프셋으로 복원한 얼굴 칸이 몸 프레임 칸 안에 있는지 검사한다. 선택 `poses`는 실제 anims 이름의 dx/dy를 덮어쓰고, null이면 얼굴을 생략한다. w/h는 덮어쓰지 않는다. 합의본에 따라 frameDy·frameDx·faceBoxByFrame은 거부한다. faceBox에는 w/h/dx/dy/poses, 각 포즈에는 dx/dy만 허용한다. 프레임별 위치가 필요하면 계약 개정 후 검사기를 바꾼다. 계약의 유일한 파서는 아트 `artDecodeRow(row,width,paletteLength)`다. 기술 검사기는 이 함수를 호출해 복원 폭·범위·토큰 오류를 검사하고 anchor·faceBox·anims 및 새 팔레트의 배경/인물 UI 예약색을 검사한다. 빌드도 같은 검사기로 거부한다. `artDecodeSprite(id)`는 `{w,h,frames:[[원문행]]}`를 반환한다. 오류는 Error이며 자동 수정하지 않는다.

`drawSprite(id,x,y,{flip,frame})`, `drawFace(char,state)` 계약을 유지한다. 컨텍스트가 필요한 구현은 `setArtContext(ctx)`를 제공하거나 `drawSprite`의 다섯 번째 선택 인자에 ctx를 받아도 된다. 기술 통합기는 아트의 drawSprite/캐시를 재사용한다. 상태는 읽기 전용으로 전달하고 시간은 `{beatIndex,barIndex,beatPhase,paused}`만 쓴다.

내부 해상도는 ART_LAYOUT.logical의640×360이다. Canvas·DOM·포인터가 같은 논리 크기와 실제 표시 영역 기준1~3배 정수 배율·레터박스를 쓰며 smoothing을 끈다. 한국어는 같은 좌표의 별도 DOM 레이어에 실제 출력 배율의 글자 크기로 렌더한다. 기존 아트 문서의 종이·나무·천 팔레트와 L1 레인을 유지한다.

## 소리

`globalThis.AUDIO.synth = {이름:(ctx,when,dest,opts)=>...}`. 오디오는 엔진이 만든 단일 AudioContext만 사용한다. `when`은 오디오 초, `opts={note,dur,vel,bpm,duration,phase}`에서 note는 MIDI 숫자다. 악보의 dur는 박이며, 합성 함수에는 dur와 duration 모두 초로 변환해 전달한다. 도착한 사운드 원본 계약을 읽기 전용 어댑터로 수용했다. 합성 함수가 만든 source들을 배열로 반환하면 예약 취소 시 함께 정지한다. 반환하지 않는 구현도 예약 버스 연결을 끊어 잔음을 폐기한다.

`globalThis.AUDIO.scores={trackId:{bpm,bars,loop,events:[{beat,synth,note,dur,vel}]}}`. beat·dur는 4분음표=1 기준이다. 엔진은 25ms 주기, 120ms 앞까지 예약한다(초기값). master/bgm/sfx GainNode를 공통 관리한다. 자체 AudioContext·타이머를 만들지 않는다. 트랙 ID는 title/battle1/ingame이며 battle1_crisis는 위기 변주다. 데이터의 bgm_title/bgm_battle/bgm_base를 이 ID에 연결한다. 시범 패턴 t1_*는 demo_tambourine, t2_*는 demo_brush로 연결하고 stage=1/2를 전달한다. 원본에 패턴 ID별 별칭이 있으면 그것을 우선한다.

## 저장·중단

체크포인트는 전투·미니게임 완료 다음 장면과 막 완료에 둔다. 버전, 진행 장면, 공유 HP, 적용 ID, 보류 보상, 설정, 기록을 저장한다. 손상·알 수 없는 버전은 안내하고 자동 덮어쓰지 않는다. 새로 시작은 명시적으로 이전 기록을 교체한다.

턴 중단은 현재 턴 시작 스냅샷으로 되돌린다. 예약 버스를 폐기하고 키 입력 후 4박 카운트인한다. 본 패턴·보상·콤보도 스냅샷에 포함한다. 변신 중 중단은 2단계 첫 턴부터 재개한다.

## 구현·검증 계획

이 작업은 승인된 제1막 제작 계획의 실행이다. 공유 폴더에서 팀별 파일을 연결하므로 별도 Git 저장소나 worktree는 만들지 않는다(현재 저장소 없음).

- [x] 판정·입력·전투·저장 계약의 실패 테스트를 먼저 실행한다.
- [x] 실제 HTML 로직으로 자동 테스트를 통과시킨다(묶음별 최신 수는 verification 보고 참조).
- [x] 예약 오디오·씬·렌더를 연결한다.
- [x] 디자인·아트·소리 원본을 연결하고 유효성을 검사한다.
- [x] 브라우저 자동 입력으로 완주·패배·중단·재접속을 확인한다.
- [x] 캡처·명령·미검증 항목과 실행 안내를 남긴다(`game/verification/`, `game/README.md`).

자동 입력은 사람 플레이와 별도 기록한다. 실기기 지연·모바일·1시간 드리프트·사람 손맛·음악 유사성 청취는 미검증으로 남긴다.

추가 기록 필드: `record.minigames:[{minigameId,rounds,inputSeconds,totalRounds,successfulRounds,successRatio}]`. 입력 마디 길이는 결과 확정 때만 더하고 중단 복귀로 중복 합산하지 않는다. 단축 데이터는 각4회 × 4박 × 60/110 = 입력 약8.73초이며 준비·시범·결과 시간은 별도다. 옛 저장에 성공 회차가 없으면 기존 시간/회차로 표시하고 성공 수를 추정하지 않는다.

문구 검사는 디자인 STRING_POLICY를 우선하며 기본값에도 연기를 포함한다. 빌드 시 병합 STRINGS와 데이터의 모든 몬스터·미니게임 이름, 숫자/시간 샘플을 치환한 결과를 같은 formatString 함수로 검사한다. 템플릿 조합에서 금지어가 만들어져도 빌드를 거부한다. HTML 전체·memo·정책 배열은 검사 대상이 아니다. CORE_STRINGS 실제 파일은 core/04-ui-strings.js다.

호환 어댑터는 AUDIO.synth/AUDIO.scores와 전역 synth/scores를 모두 읽는다. title/battle1/ingame 및 bgm_title/bgm_battle/bgm_base는 같은 트랙으로 연결한다. 기존 합성 반환 숫자는 종료 시각으로, 새 반환 배열은 sources.end를 종료 시각으로 보며 취소 시 배열 노드의 stop도 호출한다. 현재 출품 빌드는 기존 AUDIO 계약을 우선한다.

메뉴 직접 조작(사용자 변경12): 모든 메뉴는 박자 판정 없이 즉시 이동·결정한다. 커서는 고정 박 값으로 그리며 이동/엇박/정박 연출을 전달하지 않는다. 이동음은 onBeat 없는 cursor_move 기본음, 결정은 select, 목록 끝은 empty_hit다. 반복·눌림·20ms 중복만 제한하고 오디오가 멈춰도 이동·결정은 가능하다. beatlessMenu 설정 항목은 제거했으며 옛 저장의 필드는 오류 없이 읽기만 한다. screenShake와 전투 판정은 유지한다. 메뉴는 W/S로 위아래, A/D로 좌우 이동하며 설정 값도 A/D로 조절한다. Enter/Space 결정·Esc 뒤로와 전투 아무 키는 유지한다. 외부 포커스의 키는 가로채지 않는다.

기존 화면 수정 유지: 중간 저장은 별만 한 박, settings_memory는 쓰기 실패에서만 표시한다. 전용 막 표지에서는 이전 DOM을 숨기며 drawActBanner가 false일 때만 DOM 대체 문구를 쓴다. 튜토리얼만 tut_01을 표시하고 전투 입력의 반복 안내는 비운다. 실제 BGM 예약은 stats.bgmScheduled와 stats.tracks로 효과음·메트로놈과 분리한다.

확장 그림 계약은 docs/visual-reference/pixel-renewal/data-contract.md에 있다. 아트 draw.js의 단일 rle1 디코더·Canvas 캐시를 재사용하고 기술은 같은 함수의 검사·장면 준비·계측을 담당한다. 사용자 승인 방향의640×360·62색39개 전체 묶음을 적용한다. 검증 사례는 game/tests/rle-cases.mjs, 실제 생성 HTML 디코더 검사는 game/tests/rle-contract.mjs에 있다. 전체 자동 검사에 포함된다. Renderer.prepareScene은 장면 시작 전 실제 아트 Canvas 캐시를 준비하며 같은 프레임은 다시 만들지 않는다. 현재는 ART_SCENES의 common·scenes·prefetch로 준비하고 장면 전용 이전 에셋을 해제한다. 계측 기록 prepareStats는 최근32개만 보관한다.

## 640×360 전환 작업(task#289)

최종62색·39 ID 원자 묶음으로 관문A(100 BPM)와 관문B(110 BPM), 라벨86문맥을 통과한 뒤 공개 index.html을 빌드했다. 최종 바이트·SHA와 측정 환경은 game/verification/stage2-final.md에 있다. 작업용 검사는 다음처럼 실행한다. 시험용 --tempo는 공개 출력에는 허용하지 않는다.

```
node game/build.mjs --require-palette 62
node --test game/tests/*.test.mjs
node --test game/tests/art640.mjs
GAME_HTML=game/index.html GAME_VERIFY_DIR=game/verification/manual-run node game/tests/browser.mjs
```

공통 Tempo가 spb·barSeconds·박 좌표를 제공한다. Session과 AudioEngine은 같은 tempo를 사용하고 악보 BPM 불일치는 빌드/재생 검사에서 거부한다. 자동 시험 메트로놈은 명시적으로 켜야 하며 기본 게임 BGM 킥과 이중 재생하지 않는다. 판정 창과 보정은 ms 고정이다.

ART_LAYOUT.logical={w,h}를 Canvas·DOM·포인터가 함께 사용한다. 실제 표시 영역 기준1~3배를 고르고 남는 공간은 레터박스다. 이전 자료는 ART_W/H로 읽는다. ART_SCENES={common:[id],scenes:{sceneId:[id]}}이면 장면 전환 시 공통과 진입 에셋을 준비한 뒤 이전 전용 에셋을 해제한다. 실제 아트 캐시와 해제 API를 쓰며 새 Canvas 캐시 사본을 만들지 않는다. 준비 실패는 이전 활성 목록을 보존한다. Session.prepare 훅이 반환한 준비 완료 시각부터 시범·입력 기준을 계산한다.

관문A는 전체640×360·62색 묶음을100 BPM에서 검사하고, A통과 뒤 관문B110 BPM/매 박 킥을 통합한다. 단계별 바이트·SHA·프레임·RGBA·오디오 예약 기록을 분리한다. 기존55프레임/2.8ms 측정은 새 그림 성능의 보장값이 아니다.


640 연결은 core/08-layout640.js가 맡는다. ART_LAYOUT.logical.w가640일 때 새 좌표 경로를 쓰며, 대사/기록/메뉴 DOM도 같은 정수 배율을 쓴다. 새 아트의 용사 이벤트 시작 박 필드는 view.heroStart, 적은 enemy.startBeat와panic이다. 미니게임·쉼터에는 pose와startBeat를 넘긴다. 아트 함수가 이를 실제 사용해야 하므로 최종 묶음에서 브라우저로 확인한다.

전체62색 묶음의 얼굴 null 생략과 실제 캐시 해제 검사는 `GAME_HTML=<관문HTML> node --test game/tests/art640.mjs`다. 기존 기반 파일에는 실행하지 않는다.


## 최신 공개본 계약

현재 팔레트는62색(v3), 전체91 ID, 논리640×360·1막110/2막115/3막120 BPM이다. 옛24색·400×225 경로는 개정 팔레트에서 실행되지 않는다. ART_SCENES의 공통·진입·prefetch를 준비한 다음 기준 오디오 시각을 정하고 이전 전용 Canvas/복원 행을 해제한다. 1막39개·2막21개·3막31개 에셋을 목록과 대조하고 enemies.spriteLayers의 미등록 ID도 빌드에서 거부한다.

ART_LAYOUT.plates의 종이 받침판은 아트 함수가 반환한 text·color를 쓰며 DOM은 같은 안쪽 칸/배율에 놓는다. turnLabel은336,82,212×22(안쪽200×16)다. 일시정지는 ART_LAYOUT.pauseButton84,80,64×28을 읽고 hover/pressed·키반복 무시·keyup1회·blur취소를 처리한다. 밤 조명 뒤에 UI 판을 그려 대비를 보존한다.

원본 AUDIO는기존이름을유지하며51 synth·11 score다. 1막4곡110 BPM,2막3곡115 BPM,3막4곡120 BPM을곡별로검사한다. 공통 Tempo로 악보 dur를 초로 바꾸고 실제 재생 경로에서도 BPM 일치를 검사한다. 모든 박 킥은 악보에1개이며 메트로놈은 기본 꺼진 상태다. 덕킹은 BGM 버스에서만 수행하고 곡 전환/취소 때 남은 버스를 분리한다.


## 사용자 변경 11 연결 작업(task#310)

현재 공개 관문은 GAME_RELEASE=3다. 묶음별 공개 관문은 `core/00-release.js`의 GAME_RELEASE다. 1=노트/이벤트/결함 수정, 2=연속 전투/악기, 3=시각 타격감이다. 2·3은 해당 데이터/그림 판독 관문과 회귀를 통과한 뒤 켠다. 자동 검사는 생성 HTML을 평가한 뒤 전역 값을 바꾸어 비활성 기능을 검사할 수 있다. 실제 공개 파일은 묶음별로 한 번씩 빌드·동일 SHA 확인 후 교체한다.

- `tuning.notes.travelMs` 기본1600·하한1000. NoteTravel이 hitAt/enterAt/공개 시각을 만들고 실제 렌더에서 최초 시각/y를 기록한다. 시각 준비 큐와 입력 활성 창은 공유 ID/hitAt를 가진다. 긴 프레임과 논리 진입 오류는 별개 결과로 남긴다.
- `tuning.actCard`의 입장/표시/퇴장 박을 합산한다. 단축 기본은2+4+2박이다. 변신은 tuning.transform.restSeconds, 저장 상한은 tuning.savePresentation.maxSeconds다.
- 갑옷 보상 measure=stagePassRatio이면 성공 회차/전체 회차를 사용한다. 각 회차는 데이터의 stagePassRatio 이상 적중하면 성공이다. 보상은 기존 적용 ID로 중복 방지한다.
- 연속 전투 `cells`는 8분음 격자의 H/E/M/L과 noteKinds의 owner/action을 읽는다. 같은 step의 jointNotes는 한 판정 이벤트 members로 묶는다. 1막 실제 데이터에는 합동·법사·힐러 노트를 넣지 않는다.
- BattleFlow는 다음 프레이즈를 상단 진입 전에 준비한다. 처음 셀의 윤곽 시범은 채점하지 않고 한 마디만 표시한다. 현재 프레이즈 시작 스냅샷에 HP/콤보/본 셀/노트 계획을 보관하고 중단 복귀 시 상단부터 다시 준비한다.
- 캐릭터 악기는 inst_hero/mage/healer를 sfx 버스에 현재 AudioContext 시각으로 호출한다. 입력 악기에 별도 2ms 여유를 붙이지 않고, AUDIO.mix.plan의 상대 delay만 더한다. chords는 마디별 MIDI 배열이며 chordSplit과 원래 노트의 곡 위치를 AUDIO.chordTone에 넘긴다. 구성음 인덱스는 용사 3~5, 법사 6~8, 힐러 1~3에서 노트 step으로 결정한다. 키 반복/메뉴/미입력은 악기를 발음하지 않는다. 합성 호출 간격과 물리 키보드/스피커 지연은 구분한다.
- HitEffects는 종이4묶음·숫자3개로 제한한다. 흔들림/포즈 유지는 최대100ms이며 장면 인물 층에만 적용한다. 판정 시계·레인·UI·포인터는 멈추거나 움직이지 않는다. settings.screenShake 누락은 true이며 설정 저장과 게임 저장을 모두 지원한다.

연속 전투의 시각 큐는 `{id,hitAt,enterAt,dBeat,kind,owner,action,big,ghost}`를 전달한다. kind는 기존 hero/enemy 대체 경로용이고, owner가 있을 때 아트가 4종 모양을 고른다. 시범 마디가 끝난 셀은 즉시 본 셀로 기록해 그 셀 도중 변신해도 다음 단계에서 시범을 중복하지 않는다. 실제 혼합 화면 연결은 노드4종1배 판독 후 release2에서 수행한다.

묶음1 최종 보완 공개는 game/verification/stage3/bundle1-complete.md를 따른다. 실제 인계 draw2692c357…를 고정했고 용사 카드 왼쪽/적 카드 오른쪽 배치와68×18 이름칸의18px 줄높이를 연결했다. 당시 기본GAME_RELEASE=1을 유지했다(현재는 묶음3). 공유원본이 다음묶음 작업으로 바뀔 수 있으므로 공개 재현 시 해당 고정 사본과 기록된 기술 소스 해시를 확인한다.

NoteTravel은 tuning.notes.minTravelMs를 읽고 확정 하한1000보다 작아지지 않게 제한한다. travelMs는 이 하한 이상이며 기본1600이다. 현재1000/1600 데이터는 이전 공개와21개전체패턴 시각이동일하다. 필드누락/더높은하한/1000미만거부 회귀를 포함해202개통과, 근거 verification/stage3/min-travel.md.

묶음3 정식 아트 draw25ebc3c3…는 drawHitFx·drawDamageNumber·artEnemyKnockback·artHitFlashOn·drawEnemyHitFlash를 제공한다. 숫자 여섯째 인자에 grade/heal/hurt를 전달한다. 씬 진입·일시정지는 효과를 비우지만 flowStop은 마지막 타격을 유지한다. 쓰러짐 포즈는 피격보다 우선하고 변신 경계는 수풀을 우선한다. 실제 물약 회복량이 양수일 때만 partyHeal 이벤트를 보낸다.

## 제2막 통합(task319)

`data/act2.js`의 DATA_ACT2·STRINGS_ACT2·SPEAKERS_ACT2를 읽는다. 원본 초안은 보존하고,01a-campaign은 복사한 막 데이터를 조합한다. 1막 전투/패턴은110 BPM,2막은115 BPM이고2막 법사 노트는owner=mage/action=magic이다. act1_save에서act2_card로 계속하며 마지막 완료 메뉴는act2_complete다. 옛act1_complete 저장도2막으로 이어진다.

오디오는title/battle1/battle1_crisis/ingame(110),battle2/battle2_crisis/ingame2(115)로 검사한다. 2막은악보layers·sections로편성/구간을 고르고 입력악기는노트hitAt의곡전환이력으로화음을정한다. BGM편성경계에서는이전예약버스를해당시각부터무음처리하고새버스로재예약한다. SFX버스는유지한다.

정식2막아트·사운드동결인계전에는작업후보만만든다. 공개빌드는`--handoff game/verification/act2/handoff.json` 인계표가필요하다. 표는`{taskId:319,frozen:true,art:{파일명:SHA256},audio:{파일명:SHA256}}`이며빌드가각입력바이트와대조한다. 임시마커ACT2_PLACEHOLDER_ASSETS가있으면공개를거부한다. 아트/오디오원본교체는아트팀장만한다.

정식2막API: core/08a-campaign-render.js가 drawStageBgAct2·drawTransformFxAct2·drawMgSpell·drawMgFirefly·drawCampAct2를선택한다. ART_SCENES_ACT2 공통은2막장면에만추가하며1막공통은유지한다. 변신알림만260×46,평상시176×46이다. 활동의법사판정·헛박시각은독립보존해다음노트가연출을덮지않는다. 2막전투최대HP110,2막막끝성장후120이다. 최종동결인계와검증은 game/verification/act2/handoff.json 및final/에보관한다.

예시→입력 전환(TASK328): 처음 보는 셀과 활동 예시가 끝난 뒤 `NoteTravel.startAfter(예시 종료)`로 실제 첫 hitAt을 정한다. 예시 안내 중 실제 노트가 이미 판정선까지 내려오는 충돌을 막는다. 전투의 `preparing` 구간은 준비 안내만 표시하고 헛박을 세지 않는다. 이미 본 셀은 계속 연결한다. 시범/실제 대응은 previewId로 보존해 울먹임 위로 삭제가 같은 노트와 소리를 함께 정리한다.

## 캐릭터별 레인(task#331)

1막은 용사·적 2레인, 2막은 합류 뒤 용사·법사·적 3레인이다. `cells[id].lanes`의 같은 step을 판정 묶음 하나와 `members`로 정규화한다. 아무 키 한 번의 등급을 모든 멤버에게 전달하고 콤보는 한 번, 피해·막기는 멤버마다 적용한다. 파티 악기는 같은 AudioContext 시각에 예약하고 판정음은 한 번만 낸다. 울먹임 보정은 적 멤버만 제거하며 예시 대응 ID도 함께 갱신한다.

정식 그리기는 `artLaneLayout`·`drawLanePanelMulti`를 사용한다. 머리 24px 아래 논리 y37에서 진입해 공통 `travelMs` 1600ms 동안 내려온다. `drawLaneHit` 또는 `drawMultiHit(...,{mark:true})`로 판정 자리를 표시하며 설정에서 흔들림을 끄면 성공 섬광도 끈다. 아직 합류하지 않은 법사 레인은 숨기고, 합류 대본 마지막 줄에서 늘린다. 4레인 구현은 이번 범위에 포함하지 않는다.

타이틀 안내는 ‘W/S 이동 · Enter 선택 · Esc 뒤로’다. Space 선택도 계속 지원한다. 정수 배율별 글꼴 폭 차이를 고려해 1·2·3배 실제 DOM 높이·너비를 검사한다. 아트·오디오 동결 원본 5개의 SHA는 `game/verification/task331/handoff.json`으로 고정한다. 최종 증거와 공개 해시는 같은 폴더의 README를 따른다.

## 쉼터 실패 뒤 활동 입력(task#334)

`potionStopped`는 물약 입력 구간에서 기침 후 남은 꼴깍을 중단하는 상태다. 이후 장면에 이 값이 남아 있어도 물약이 아닌 튜토리얼·미니게임을 조기에 종료하지 않는다. `Session.update`는 현재 turn의 role이 potion일 때만 이 상태로 결과를 확정한다. 회귀는 쉼터 실패→1막 저장→2막 합류→마법 연습을 거쳐 확인하며, 직접 mg_spell에 진입한 새 세션 검사로 대신하지 않는다. 실시간 경로와 단계별 캡처는 `game/verification/task332/`에 둔다(업무 번호는334, 증거 경로는 요청대로332).

### 사용자 변경 14 통합(2026-11-24, TASK341/344/346)

적 MISS/반복 피해·상한은 flow의 *ByPhase를 우선하며 재시작은 전투 시작 HP와 최대 HP70% 올림 중 큰 값이다. 이벤트는 previewFirstThenContinuous 큐로 첫 시범 한 번 뒤4라운드 연속, 각 라운드 마지막 GOOD창 뒤 결과를 다음 낙하와1박 겹친다. 튜토리얼 pageThenNotes는1.2초 보호 뒤 수동 페이지→1마디 카운트인→노트이며 안내ID를 고정한다. 복귀는 고정 크기4·3·2·1과 부드러운 밝기 변화로 글자층을 잠시 숨긴다. 적 성공 입력은 inst_guard를 현재 오디오 시각으로 합성하고 동시 레인의 판정음은1회다. 아트/오디오 동결 인계표는 verification/task346/handoff.json, 검증 자료는 verification/task346/를 본다.


## 제3막 통합(task363)

`data/act3.js`는 DATA_ACT3·STRINGS_ACT3·SPEAKERS_ACT3를 노출한다. 캠페인 합성은 막별 데이터를 복사해 조합하며 `act2_save`와 옛 `act2_complete` 저장은 `act3_card`로 이어진다. 3막 완료 저장은 그대로 완료 화면으로 복원한다. 파티 최대 HP는 120, 마지막 성장 1회 후 130이다. 저장소는 세 막의 원래 장면 ID를 모두 허용한다.

3막은 용사·법사·힐러·적 4레인이다. 같은 step은 묶음 판정 한 번, 콤보 한 번이며 각 멤버의 피해·회복·악기를 별도로 적용한다. 힐러는 PERFECT 2 / GOOD 1 회복하고 최대 HP 초과분은 버린다. 힐러 악기는 직접 입력 순간에 0.9박 길이로 발음한다. 고무줄/뽁뽁이 악기는 노트의 원래 곡 위치와 변신 단계로 고른다. 메아리는 직접 입력음 뒤 정확히 1박에 예약한다. 원래 곡 위치와 입력 시각은 섞지 않는다.

`core/09a-act3-ui.js`는 3막에서만 `artWithLayoutAct3`·4레인·축소 카드·힐러 합류·풀피리·메아리·쉼터 API를 선택한다. 그리기 후 공유 배치는 복원하므로 1·2막 좌표를 바꾸지 않는다. 힐러 안내는 낱말 단위로 줄바꿈하고, 변신 동안은 카드를 숨기며 넓은 알림 칸을 쓴다.

동결 원본 5개 SHA는 `game/verification/task363/handoff.json`에 있다. `build-frozen.mjs`는 현재 원본과 동결 사본이 모두 그 SHA인지 검사하고 빌드한다. 아트·오디오 원본과 원본 기획서는 수정하지 않는다. 완주·실제 키/악기·배율별 화면·회귀 증거는 `game/verification/task363/`를 따른다. 1·2막 설명의 이전 완료 지점은 각 단계의 기록이고 현재 최종 완료 지점은 `act3_complete`다.

## 제4막·엔딩(task383)

3막 저장에서 4막 표지·성문 암호·마왕 3단계·처치·커튼콜·끝·크레딧·모험 기록·엔딩 메뉴까지 이어진다. 마왕전/4막은130 BPM, 엔딩 이벤트곡은110 BPM이며 전투 판정 시계와 구분한다. 피해 경계는66%·33%에서 초과분을 버린다. 마왕전 세 번째 도전부터 체력을 가득 채운다. 막 고르기는 완료 이력·기록·설정을 보존하고, 일반 처음부터 다시는 확인창을 거쳐 초기화한다. 최종 아트 인계는 verification/task383/handoff.json, 검증 기록은 verification/task383/index.md다.

## 검사 브라우저 실행·종료 (2026-11-24)

- 검사 Chrome은 작업별 전용 프로필(`/private/tmp/rhythm-<task>-chrome`)과 `--mute-audio`를 사용하고 PID·CDP 포트·프로필 경로를 기록한다. 실제 청취가 필요한 검사만 의도적으로 음소거를 해제하며, 청취 뒤 바로 닫는다. 음소거 상태의 호출 로그는 실제 청감 확인으로 보고하지 않는다.
- 정상 종료·오류·시간 초과 모두 정리 경로(`finally`)에서 CDP `Browser.close`로 브라우저를 닫는다. CDP 연결만 끊거나 검사 명령이 끝난 것은 Chrome 종료가 아니다. 종료 대상은 명령줄의 전용 프로필 경로로 확인하고, 사용자의 일반 Chrome은 건드리지 않는다.
- 완료 보고 직전에 **모든 `rhythm-*` 프로필의 Chrome 및 하위 프로세스가 0개인지 실제 조회**한다. 남거나 조회하지 못했다면 종료 완료로 보고하지 말고 PID·프로필·대기 사유를 적는다. 검사 결과 파일과 공개 HTML은 브라우저 정리 과정에서 수정하지 않는다.
- 화면 점검과 종료 확인의 완료 기준은 [사람 눈 점검표](../../docs/구체화/사람%20눈%20점검표.md)를 따른다.

## 복귀 화면·적 등장 연속 표시 (task391)

노트 입력 구간의 복귀는 멈추기 직전 Canvas와 정상 HUD 글자를 함께 보존한 화면 위에, 배경 덮개 없이 고정 크기 테두리 숫자 4·3·2·1을 표시한다. 숫자는 논리 (248,32,80,48)에 두어 체력 숫자·안내판·대사와 겹치지 않게 한다. 안내 페이지·대사·변신·결과 등 노트 입력이 없는 구간은 L17대로 즉시 복귀한다. 전투/이벤트 입력의 복귀 정책과 판정 시계는 바꾸지 않는다.

막간에 이미 나타난 적은 같은 장면의 화자가 바뀌어도 계속 서 있으며, 다음 전투의 입장 2마디에서도 화면 밖으로 돌아가지 않는다. 전투로 직접 진입했을 때는 기존 입장 애니메이션을 유지한다. 화자 이름표의 초상은 현재 화자만 따른다. 재현·배율별 화면·이벤트별 복귀 표는 `game/verification/task391/index.md`에 있다.
