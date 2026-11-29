# game/src/audio — 제1막 MVP 사운드

Web Audio 합성 함수와 BGM 악보 데이터. 외부 음원 없음.

## 빌드 대상 파일

| 파일 | 내용 |
| --- | --- |
| `synth.js` | 효과음·악기 합성 함수. `globalThis.AUDIO.synth`, 보조 `globalThis.AUDIO.mtof(midi)`, 믹싱 정책 `AUDIO.mix` |
| `scores.js` | BGM 악보 데이터. `globalThis.AUDIO.scores`, 화음 구성음 결정 함수 `AUDIO.chordTone` |

- 일반 브라우저 스크립트다(import/export 없음). 두 파일은 각자 `globalThis.AUDIO = globalThis.AUDIO || {}` 에 붙이므로 **순서와 상관없이** 합칠 수 있다.
- 다른 전역 이름은 만들지 않는다(각 파일이 즉시 실행 함수로 감싸져 있다). `game/src/README.md`에 전역 이름 규칙이 생기면 그 규칙에 맞춰 바꾼다.

**빌드 대상 아님:** `dev/` 폴더 전체(`dev/check.js`, `dev/preview.html`, `dev/inst_preview.html`, `dev/mask_*`). 개발용이며 dev 페이지 안에서만 AudioContext를 만든다.

## synth 사용법

```js
var end = AUDIO.synth.judge_perfect(ctx, when, dest, { note: 91, vel: 1 });
```

- `ctx`: 엔진의 AudioContext, `when`: 예약 시각(ctx 초), `dest`: 엔진이 넘기는 GainNode, `opts`: 선택.
- 예약만 한다. AudioContext 생성·`setTimeout`·`setInterval`·`requestAnimationFrame` 을 쓰지 않는다.
- 만든 소스 노드는 모두 `stop(끝 시각)` 으로 스스로 끝난다. 음량 엔벨로프는 0에서 시작해 최소 2ms 어택, 0으로 끝나는 릴리스를 가진다.
- **반환값**: 소리가 끝나는 시각(ctx 초). 엔진이 무시해도 된다.
- 공통 `opts.vel`(0~1, 기본 1). `vel: 0` 이면 노드를 만들지 않는다.
- 길이가 박 단위인 소리(`transform_*`, `curtain_*`)는 `opts.bpm`(기본 100)으로 박 길이를 계산한다.
- 판정음은 BGM보다 약 3~6dB 낮게, 4kHz 로우패스를 걸었다(8-4).

### 악기 (악보에서 사용) — `opts.note`(MIDI), `opts.dur`(초), `opts.vel`

| 이름 | 소리 | 추가 opts |
| --- | --- | --- |
| `inst_lead` | 리코더풍 사각파 25%, 긴 음에 늦은 비브라토 | `duty`, `wave`('pulse'·'sine'·'triangle') — 막별 리드 교체(8-3-2)용 |
| `inst_pad` | 부드러운 사각파 50% 화음(2성부용) | `duty` |
| `inst_bass` | 삼각파 베이스 | |
| `inst_kick` | 사인파 160→45Hz 하강 + 어택 클릭 | (note·dur 무시) |
| `inst_snare` | 노이즈 + 삼각파 몸통 | |
| `inst_hat` | 고역 노이즈 30ms | `open`(길게) |

### 효과음 (9장 값을 시작값으로)

| 이름 | 9장 항목 | opts |
| --- | --- | --- |
| `judge_perfect` | PERFECT, 사각파 25% 2음 상승 80ms (기본 G6→C7) | `note`(첫 음), `note2`(둘째 음, 기본 note+5) |
| `judge_good` | GOOD, 사각파 50% 60ms (기본 C6) | `note` |
| `judge_miss` | MISS 「푸슉」 노이즈 + 삼각파 220→110Hz | |
| `empty_hit` | 헛박 노이즈 30ms | |
| `hero_attack` | 용사 공격 「샥」 | |
| `guard_ok` | 방어 성공 「퉁」(방어 GOOD 도 이것) | |
| `hurt` | 피격 | |
| `enemy_down` | 몬스터 처치(하강 + 「퐁」 2번) | |
| `demo_tambourine` | T1 시범: 탬버린 70ms | `stage`(2: 15ms 뒤 한 번 더 + 완전4도 위 50%), `special`(5도 위 겹침) |
| `demo_brush` | T2 시범: 붓 톡톡 30ms | `stage`(2: 완전4도 위 50%), `special`(5도 위), `pong`(9-4 표의 물감통 「퐁」 추가, 선택) |
| `transform_hide` | 숨기 「부스럭」 2회, 2박 | `bpm`, `seed` |
| `transform_rustle` | 옷 갈아입기 「슥」「툭」 무작위 순서, 4박 | `bpm`, `seed` |
| `transform_appear` | 변신 등장: 상승 아르페지오 + 탬버린, 1박 | `bpm` |
| `gulp` | 꼴깍 300→600Hz | `step` 0~3 (온음씩 상승) |
| `cough` | 기침 1kHz 노이즈 2회 | |
| `cursor_move` | 커서 이동 880Hz | `onBeat`(true면 1760Hz) |
| `select` | 선택 660→990Hz | |
| `countin` | 카운트인 1박분. 하이햇 | `last`(마지막 박 사각파), `note`(last 음, 기본 C6) |
| `curtain_close` / `curtain_open` | 필터 노이즈 스윕 저→고 / 고→저, 2박 | `bpm` |
| `save_small` | 저장: 작은 별 반짝(1319→1568Hz) | |
| `save_stamp` | 저장: 별 도장 「쾅」 + 반짝 | |
| `victory` / `defeat` | 승리 C5-E5-G5-C6 1.2s / 패배 G4-E4-C4 1.5s | |
| `mg_armor_piece` | 갑옷 조각 「척」 | `step` 0~3 → C5·D5·E5·G5, step 3 에서 「짠」 화음 |
| `mg_armor_fail` | 투구 거꾸로 「뽀잉」 600→300Hz | |
| `mg_bridge_step` / `mg_bridge_creak` / `mg_bridge_fall` | 흔들다리 발걸음 / 삐걱 / 엉덩방아 | |

박수 소리는 MVP 제외라 만들지 않았다. 상태이상·T3~T6 음색은 이후 막에서 추가한다.

### 캐릭터 악기 (task#315) — 플레이어가 노트를 맞힐 때 **sfx 버스**로

| 이름 | 캐릭터 | 소리 | 기본음 | 길이 |
| --- | --- | --- | --- | --- |
| `inst_hero` | 용사 | 밝은 장난감 실로폰 「딩」: 사인 기음 + 3배음 + 비정수 3.98배 반짝임 + 말렛 타격 노이즈 | E5(76) | 약 0.32초(타악기, `dur` 무시) |
| `inst_mage` | 법사 | 반짝이는 종(첼레스타풍): 사인 기음 + 0.4% 높인 사인(느린 맥놀이) + 옥타브 + 비정수 5.4배 | C6(84) | 약 0.73초(`dur` 무시) |
| `inst_healer` | 힐러 | 부드러운 피리: 사인 기음(35ms 어택, 늦은 비브라토) + 옅은 2배음 + 숨소리 노이즈 + PERFECT 의 짧은 첫소리 | G5(79) | `opts.dur` 초(기본 0.36, 최소 0.12) |

- 서명·반환은 다른 synth 와 같다: `synth[name](ctx, when, dest, opts)` → 끝 시각.
- `opts.midi`: MIDI 음(없으면 `opts.note`, 둘 다 없으면 기본음). 보통 `AUDIO.chordTone(...)` 값을 넣는다.
  - 60~100 밖의 음은 옥타브 단위로 안으로 옮긴다. 그래서 모든 성분이 250Hz 위에 있고, 노이즈 필터는 1kHz 위다. 킥 에너지 99.7%가 든 250Hz 대역 이하와 겹치지 않는다.
- `opts.judge`: 대소문자는 무시하고, 모르는 값은 PERFECT 로 친다.
  - `'PERFECT'`(기본): 강하고 밝게.
  - `'GOOD'`: 같은 음, 세기 ×0.56(−5dB), 밝은 배음·타격음 ×0.35.
  - `'MISS'`: 소리 없음, 반환 = `when`.
- `opts.vel`(0~1)은 추가 배율이다. `vel: 0` 이면 노드를 만들지 않는다.
- 권장 음역(`chordTone` 의 `idx`): 용사 3~5(C5~G5 근처), 법사 6~8(한 옥타브 더 위), 힐러 1~3(E4~C5 근처). 세 캐릭터가 음역으로도 갈린다.
- 원본 합성이다. 기존 작품의 음색을 흉내 내지 않았다.

### 믹싱 정책 — 판정음과 캐릭터 악기가 같은 순간 겹칠 때 (`AUDIO.mix`, synth.js 상수)

| 판정 | 입력 순간 +0ms | +20ms (`JUDGE_DELAY`) |
| --- | --- | --- |
| PERFECT | 캐릭터 악기 `judge:'PERFECT'` (×1) | `judge_perfect` vel ×0.5 (`JUDGE_WITH_INST`, −6dB) |
| GOOD | 캐릭터 악기 `judge:'GOOD'` (×0.56, −5dB) | `judge_good` vel ×0.5 (−6dB) |
| MISS | `judge_miss` vel ×1 (`MISS_VEL`) — 캐릭터 악기 없음 | — |
| 악기 없는 장면 | `judge_perfect`/`judge_good` vel ×1 | — |

- 순서는 **악기 먼저, 판정음 뒤**다.
  - 음악(화음 구성음)을 주인공으로 둔다. 판정음은 "맞았다"를 확인하는 소리라서 −6dB 낮춘다.
  - 20ms 어긋나게 치면 두 어택이 한 점에 쌓이지 않는다. 그래도 한 번의 소리로 들린다.
- 둘 다 엔진의 sfx 버스(0.65)로 간다. BGM 덕킹(킥)은 sfx 버스를 건드리지 않는다.
- **악기 선택 = 노트의 owner.** 노트의 `owner`(hero / mage / healer)가 `inst_hero` / `inst_mage` / `inst_healer` 를 정한다. 연속 흐름이라 '현재 턴 캐릭터' 개념은 쓰지 않는다. `layers[act].party` 는 그 막에 나올 수 있는 owner 악기 목록일 뿐이다.
- **발음 시각 = 입력 순간의 `ctx.currentTime`.** 플레이어가 키를 누른 그 순간에 울린다. 노트의 원래 박 시각(이미 지난 시각)으로 예약하지 않는다. 음높이만 노트의 원래 곡 위치(마디·칸)로 `chordTone` 에서 정한다.
- 결정 함수 `AUDIO.mix.plan(judge, inst, midi)` 는 `[{ name, delay, opts }]` 를 돌려준다. 난수는 없다.
  - `delay` 는 입력 순간 기준 상대값이다: 악기 0, 판정음 +0.02초.
  - 엔진은 `t = ctx.currentTime` 을 한 번 읽고, 각 항목을 `synth[name](ctx, t + delay, sfx버스, opts)` 로 예약한다.
- **키 반복(누르고 있을 때 자동 반복되는 keydown)과 메뉴·커서 입력으로는 캐릭터 악기를 울리지 않는다.** 판정된 리듬 노트 입력 한 번에만 plan 을 한 번 실행한다.

## scores 형식

```js
AUDIO.scores[trackId] = {
  name, bpm: 100, bars, loop: true,
  sections: { A: [시작박, 끝박], B: [...] },
  chords: [[MIDI, ...], ...],                // 마디별 화음(그 마디 첫 박), 길이 = bars
  chordSplit: { 마디: [{ step, notes }] },    // 마디 중간에 바뀌는 마디만: 그 칸부터 마디 끝까지
  layers: { act1, act2, act3 },               // 막별 편성 층(데이터만, 아래)
  events: [{ beat, synth, note, dur, vel, track }]
};
```

- `beat`·`dur`는 4분음 단위(0.5 = 8분음). 엔진은 `opts.dur = dur × 60 / bpm`(초)로 넘긴다.
- `track`('lead'·'pad'·'bass'·'drums')은 추가 정보다. 막별 트랙 쌓기(8-3-1 ②)에서 켜고 끌 때 쓴다.
- `chords[마디]`는 근음 위치(근음 C4~B4) 3음이다(task#315에서 `[{beat, notes}]` 목록을 마디별 배열로 바꿨다).
  - 마디 중간에 화음이 바뀌는 곳은 `chordSplit` 에 있다: title 7마디 4칸, ingame 7·15마디 4칸.
- **루프 규칙**: 곡 위치 마디가 `bars` 를 넘으면 `bar % bars` 다. 음수도 0~bars−1 로 감는다.
- **`AUDIO.chordTone(track, bar, step, idx)` → MIDI 정수**(트랙이 없으면 `null`, 난수 없음).
  - `bar`: 노트의 원래 곡 위치 마디(0부터).
  - `step`: 마디 안 8분음 칸 0~7(`data/act1.js` `tempo.gridPerBar` 8, `chordTone.STEPS_PER_BAR`). 8 이상이면 다음 마디로 넘어가고, 소수는 내린다.
  - `idx`: 0 근음, 1 3음, 2 5음, 3 한 옥타브 위 근음 …(`idx = 3·옥타브 + k`). 음수면 아래 옥타브다.
  - 판정음 화음 맞춤(8-4)도 이 값을 옥타브만 옮겨 `judge_*` 의 `note` 로 넘기면 된다.
- **`layers[actN]`** = `{ tracks, party, lead }`. 데이터만 있고, 엔진 연결은 기술팀 몫이다.
  - `tracks`: 켤 이벤트 `track` 이름.
  - `party`: 플레이어 입력으로 울리는 캐릭터 악기.
  - `lead`: `inst_lead` 에 덧붙일 opts.
  - act1 은 지금 편성 그대로다(그 곡의 모든 track, 리드 기본, 파티 용사).
  - act2 는 `inst_mage`, act3 는 `inst_healer` 가 합류한다(8-3-1 ②).
  - ingame 만 리드를 바꾼다(8-3-2 ②): act2 `{wave:'sine'}` 오르골풍, act3 `{wave:'triangle'}` 피리풍.
  - 전투곡 2·3막의 새 트랙(아르페지오·패드·대선율)은 아직 작곡하지 않았다. 그래서 `tracks` 는 1막과 같다.
  - 4막(원장님 마왕전)은 따로 만드는 곡이다.
- `name`은 화면에 곡 제목을 보여 줄 때 쓰는 게임 속 이름이다.

| trackId | 이름 | 마디 | sections | 조성·화음 | 편성 |
| --- | --- | --- | --- | --- | --- |
| `title` | 모험의 시작 | 8 | A[0,32] | C장조: C Am F G C Am F·G C | 리코더풍 리드(모티브 소개) + 패드 + 베이스(2분음) + 약한 킥(1·3박)·하이햇(4분) |
| `battle1` | 작은 용사의 행진 | 16 | A[0,32] B[32,64] | A: C C F G C Am F G / B: Am Em F C Dm Em F G | 1막 편성: 드럼(킥 매 정박 vel 1, 스네어 2·4박, 하이햇 8분) + 삼각파 베이스(4분) + 리드 |
| `battle1_crisis` | 작은 용사의 행진(위기) | 4 | A[0,16] | C단조: Cm Ab Fm G | 같은 드럼 + 베이스 8분음 + 단조화한 모티브 |
| `ingame` | 쉬어 가는 길 | 16 | A[0,32] B[32,64] | F장조: F Dm Bb C F Dm Gm·C F (A·B 같음) | A: 리코더풍 리드 + 패드 + 베이스(2분) + 킥 1·3·스네어 2·4(약하게) / B: 베이스 4분 + 하이햇 8분 추가(미니게임용) |

모두 4/4, 110 BPM 고정(관문 B 병합). **메인 모티브**(2마디, 직접 만든 진행) 「솔도 미- 레도 솔- | 라솔 미도 레-- 쉼」을 title 1~2마디에서 소개하고 battle1 1~2마디, ingame A·B 첫 2마디(완전4도 위), battle1_crisis 1~2마디(단조화)에 넣었다.

## 검사

```sh
node game/src/audio/dev/check.js        # 실패가 많으면 CHECK_ALL=1 로 전체 출력
```

로드(타이머 없는 vm), 금지 토큰, 가짜 AudioContext로 모든 synth 호출(start/stop·엔벨로프 0 시작·2ms 어택·0 종료·dest 연결·예약 시각), 악보 범위·synth 이름·화음·섹션·리드 단성부·모티브 공유·드럼 편성을 확인한다.

새 synth 3개 반환 계약(PERFECT/GOOD 소리 있음, MISS·vel 0 소리 없음, 250Hz 위), 이름 동결(35 + 3), chords 길이 = bars, `chordTone` 결정성·루프 규칙, `mix.plan`, `layers` 도 확인한다.

귀로 들어보기: `dev/preview.html`(BGM·효과음), `dev/inst_preview.html`(캐릭터 악기, 곡에 맞춰 자동 타격, J·K·L 키) 을 브라우저로 연다. 외부 요청은 없다.

## 미검증

- 실제 소리(음색·음량 균형·실기기 스피커/이어폰 음량·클릭음 유무)는 브라우저에서 들어 보지 않았다. 9장 값은 시작값이다.
- 멜로디의 기존 곡 유사성은 확인하지 않았다(11장 체크리스트 대상).
