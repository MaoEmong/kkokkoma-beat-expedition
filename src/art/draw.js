/*
 * 그리기 함수 (아트사운드팀) — 640×360 골판지 세계 (task#296)
 *
 * 기준: docs/visual-reference/pixel-renewal/stage2/ 합의본 3종(art-layout-640 · asset-ids · contract-ch4-draft),
 *       장면별 에셋 목록 game/src/data/art_scenes.js(디자인).
 *  - 좌표는 ART_LAYOUT.logical(640×360) 논리 좌표다. ART_W·ART_H(400×225)는 옛 호출부 호환용 상수로만 남는다.
 *  - drawSprite(id, x, y, {flip, frame, alpha, scale}, ctx?) : (x,y)는 스프라이트 anchor(발 아래 가운데) 위치
 *  - drawFace(char, state, x, y, opts, ctx?)                : 몸과 같은 anchor (x,y). opts.body·anim이 있으면 faceBox로 얼굴 칸 위치
 *  - 시간은 엔진이 넘기는 {beatIndex, barIndex, beatPhase, paused}(+ 이벤트 startBeat, 진행률 t)만 쓴다. 시계·타이머를 쓰지 않는다.
 *  - 화면 글자는 STRINGS ID로만 받는다. 도트 글자로 그릴 수 없는 문장은 엔진 DOM 글자 레이어가 그린다.
 *  - 색은 PALETTE 문자. 골판지 UI는 56색 인덱스로 적고 ART_PAL56 표로 지금 24색 문자에 대응한다(56색 교체 때 표만 바꿈).
 *  - 캐릭터 진한 윤곽은 그림 데이터 규칙이다. 이 파일은 덧그리지 않는다.
 *  - 장면 상태는 읽기 전용으로 받는다. 이 파일은 상태를 바꾸지 않는다.
 */

var ART_W = 400, ART_H = 225;   // 호환용(옛 400×225). 새 코드는 ART_LAYOUT.logical을 읽는다

/* 640×360 좌표 — 합의본 game/src/art/dev/art_layout_640.json에서 만든 값(그 파일과 같아야 한다) */
var ART_LAYOUT = {
  logical:    { w: 640, h: 360 },            // 새 기준 해상도(합의본). ART_W/ART_H(400×225)는 호환용 상수일 뿐
  /* --- 전투(합의본 art_layout_640.json battle) --- */
  floorY: 286,
  lane: {x: 8, y: 8, w: 68, h: 286, judgeY: 260, pxPerBeat: 48, centerX: 42, inner: {x: 13, y: 13, w: 58, h: 276}},
  judgeText: {x: 14, y: 266, w: 56, h: 20},
  combo: {x: 8, y: 300, w: 68, h: 24},
  hpParty: {x: 84, y: 8, w: 152, h: 14, text: {x: 184, y: 8, w: 48, h: 14}},
  hpEnemy: {x: 570, y: 8, w: 62, h: 14, text: {x: 572, y: 8, w: 58, h: 14}, badge: {x: 550, y: 5, w: 18, h: 20}},
  turn: {x: 84, y: 27, w: 117, h: 34},
  actionCard: {x: 84, y: 112, w: 80, h: 92, face: {x: 100, y: 118, w: 48, h: 48}, stars: {x: 92, y: 168, w: 64, h: 10}, nameText: {x: 90, y: 180, w: 68, h: 18}},
  enemyName: {x: 460, y: 132, w: 120, h: 22},
  message: {x: 168, y: 114, w: 260, h: 46},
  dialog: {x: 84, y: 300, w: 548, h: 56, text: {x: 96, y: 308, w: 524, h: 40, lines: 2, charsApprox: 64}},
  party: {healer: {anchor: {x: 116, y: 286}, box: {x: 88, y: 206, w: 53, h: 80}}, mage: {anchor: {x: 186, y: 286}, box: {x: 157, y: 206, w: 65, h: 80}}, hero: {anchor: {x: 266, y: 286}, box: {x: 228, y: 206, w: 76, h: 80}}},
  enemyBox: {teacher: {anchor: {x: 520, y: 286}, box: {x: 460, y: 158, w: 121, h: 128}}, boss: {anchor: {x: 492, y: 286}, box: {x: 432, y: 126, w: 120, h: 160}}},
  protect: {sun: {x: 240, y: 0, w: 88, h: 110}, clouds: {x: 338, y: 0, w: 208, h: 78}},
  bossName: {x: 432, y: 104, w: 120, h: 18},
  pauseButton: {x: 84, y: 80, w: 64, h: 28},
  enemyCard: {x: 552, y: 30, w: 80, h: 68, face: {x: 564, y: 36, w: 56, h: 56}},
  enemyHeadMark: {x: 514, y: 154, w: 13, h: 8},
  transform:  {bushPanel: {x: 456, y: 190, w: 128, h: 96}, clothesPop: {x: 496, y: 158, w: 48, h: 30}, beats: 10, bpm: 110, burst: {x: 464, y: 120, w: 112, h: 120}},
  menus:      {keyHint: {x: 120, y: 330, w: 400, h: 20}, title: {logo: {x: 160, y: 114, w: 320, h: 48}, panel: {x: 196, y: 200, w: 248, h: 88}, pressAnyKey: {x: 170, y: 172, w: 300, h: 20}, items: [{id: "new", x: 220, y: 212, w: 200, h: 28}, {id: "continue", x: 220, y: 248, w: 200, h: 28}], cursor: {x: 204, y: 212, w: 12, h: 64}, protoNote: {x: 170, y: 294, w: 300, h: 20}}, pause: {panel: {x: 160, y: 64, w: 320, h: 216}, title: {x: 176, y: 76, w: 288, h: 22}, items: [{id: "resume", x: 200, y: 110, w: 240, h: 28}, {id: "settings", x: 200, y: 146, w: 240, h: 28}, {id: "record", x: 200, y: 182, w: 240, h: 28}, {id: "toTitle", x: 200, y: 218, w: 240, h: 28}], hint: {x: 176, y: 252, w: 288, h: 20}}, settings: {panel: {x: 120, y: 36, w: 400, h: 288}, title: {x: 136, y: 48, w: 368, h: 22}, items: [{id: "volume", x: 136, y: 80, w: 368, h: 32}, {id: "latency", x: 136, y: 118, w: 368, h: 32}, {id: "beatless", x: 136, y: 156, w: 368, h: 32}, {id: "shake", x: 136, y: 194, w: 368, h: 32}, {id: "back", x: 136, y: 232, w: 368, h: 32}], valueArea: {dx: 168, w: 192, plateY: 5, plateH: 22, px: 14, arrowPx: 12, gap: 4}, hint: {x: 136, y: 272, w: 368, h: 40}}, record: {panel: {x: 120, y: 36, w: 400, h: 288}, title: {x: 136, y: 48, w: 368, h: 22}, stats: {x: 136, y: 80, w: 368, h: 180, lines: 10, lineHeightPx: 18}, items: [{id: "back", x: 220, y: 272, w: 200, h: 28}]}},
  scenes:     {banner: {sign: {x: 200, y: 118, w: 240, h: 84}, signText: {x: 216, y: 142, w: 208, h: 36}, strings: [{x: 214, y: 0, w: 2, h: 118}, {x: 424, y: 0, w: 2, h: 118}], enterFromY: -84}, save: {star: {x: 288, y: 124, w: 64, h: 64}, string: {x: 319, y: 0, w: 2, h: 124}, text: {x: 216, y: 198, w: 208, h: 26}, text2: {x: 216, y: 228, w: 208, h: 26}, fire: {x: 440, y: 214, w: 64, h: 76}}, transition: {layers: ["far", "mid", "near"], barsPerLayer: 1, bars: 4}, mg_armor: {heading: {x: 84, y: 27, w: 152, h: 22}, progress: {x: 84, y: 53, w: 120, h: 22}, hero2x: {anchor: {x: 330, y: 286}, box: {x: 292, y: 206, w: 76, h: 80}, scale: 1}, branch: {x: 480, y: 128, w: 80, h: 8}, hangingParts: {x: 478, y: 140, w: 84, h: 26}, message: {x: 168, y: 114, w: 260, h: 46}}, mg_bridge: {heading: {x: 84, y: 27, w: 152, h: 22}, progress: {x: 84, y: 53, w: 120, h: 22}, bridge: {x: 84, y: 236, w: 548, h: 60}, river: {x: 84, y: 272, w: 548, h: 24}, heroStart: {anchor: {x: 120, y: 286}, box: {x: 83, y: 206, w: 75, h: 80}}, heroEnd: {anchor: {x: 596, y: 286}, box: {x: 559, y: 206, w: 75, h: 80}}}, camp: {heading: {x: 84, y: 27, w: 152, h: 22}, fire: {x: 300, y: 214, w: 64, h: 76}, hero: {anchor: {x: 246, y: 286}, box: {x: 208, y: 206, w: 76, h: 80}}, protectMoon: {x: 245, y: 0, w: 73, h: 113}}, complete: {fire: {x: 552, y: 214, w: 64, h: 76}}},
  plates:     {turnLabel: {x: 336, y: 82, w: 212, h: 22, kind: "tag"}, enemyName: {x: 460, y: 132, w: 120, h: 22, kind: "name"}, sceneTitle: {mg_armor: {x: 84, y: 27, w: 152, h: 22, kind: "title"}, mg_bridge: {x: 84, y: 27, w: 152, h: 22, kind: "title"}, camp: {x: 84, y: 27, w: 152, h: 22, kind: "title"}}, gulpCount: {x: 84, y: 53, w: 96, h: 22, kind: "tag"}, pauseHint: {x: 152, y: 83, w: 84, h: 22, kind: "tag"}, progress: {mg_armor: {x: 84, y: 53, w: 120, h: 22, kind: "tag"}, mg_bridge: {x: 84, y: 53, w: 120, h: 22, kind: "tag"}}, saveText: {x: 216, y: 198, w: 208, h: 26, kind: "title"}, saveGrowth: {x: 216, y: 228, w: 208, h: 26, kind: "tag"}, titleLogo: {x: 176, y: 114, w: 288, h: 48, kind: "title"}, settingValue: {kind: "tag", h: 22}, titleKeyHint: {x: 176, y: 326, w: 288, h: 26, kind: "tag"}},
  saveSmall:  { x: 604, y: 262, w: 28, h: 28 },   // 중간 저장 작은 별(오른쪽 아래, 적 칸과 dialog 칸 사이)
  /* --- 옛 이름(기술 호출부 호환용 별칭, 값은 640 좌표) --- */
  judgeY: 260, pxPerBeat: 48,
  hero:       { x: 266, y: 286 },
  enemy:      { x: 520, y: 286 },             // 어른 적 anchor(enemyBox.teacher)
  enemyPanel: {x: 460, y: 132, w: 120, h: 22},   // = enemyName(적 머리 위)
  hpBar:      {x: 84, y: 8, w: 152, h: 14, text: {x: 184, y: 8, w: 48, h: 14}},   // = hpParty
  turnList:   {x: 84, y: 27, w: 117, h: 34},   // = turn
  panel:      { x: 8, y: 8, w: 68, h: 286 },   // 입력 영역 = 레인
  inputArea:  { x: 8, y: 8, w: 68, h: 286 }
};

var _artCtx = null;
var _artCache = {};

function setArtContext(ctx) { _artCtx = ctx; if (ctx) ctx.imageSmoothingEnabled = false; }
function _ctx(c) { return c || _artCtx; }

/* --- rle1 행 디코더(그림 데이터 계약 v2 3·7·8장, 합의본) — 아트·기술 검사기가 함께 쓰는 단일 파서 ---
   artDecodeRow(row, width, paletteLength = PALETTE.length) → 길이 width인 원문 행 문자열
     ('.' 또는 인덱스 문자 0-9a-zA-Z 앞 paletteLength자). 순수 함수: 캔버스·전역 상태를 쓰지 않는다
     (paletteLength를 넘기면 palette.js 없이도 동작. 생략할 때만 PALETTE.length를 읽는다).
     조용히 고치지 않고 Error를 던진다. 메시지 앞머리 = 위반 종류:
       "lead-count"   행 맨 앞 횟수기호
       "double-count" 횟수기호 연속
       "color-range"  인덱스 문자지만 paletteLength 범위 밖
       "bad-char"     정의되지 않은 문자(또는 행이 문자열이 아님)
       "width"        복원 폭 ≠ width
   횟수기호 29개 `!#$%&'()*+,-/:;<=>?@[]^_`{|}~` = 2..30칸. 횟수기호 없는 행(기존 SPRITES)은 원문 그대로 통과.
   artDecodeSprite(id) → {w, h, frames:[[원문 행...]]}. 모든 행을 artDecodeRow로 풀고, 행 수 = h, anims가 있으면
     비어 있지 않고 번호가 프레임 범위 안. 실패 시 Error("<종류>: <id> frame f row y: ...") — 종류는 위 5종 + missing/rows/anims. */
var ART_RLE1_KEYS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";   // palette.js PALETTE_KEYS와 같은 값
var ART_RLE1_COUNTS = "!#$%&'()*+,-/:;<=>?@[]^_`{|}~";
function artDecodeRow(row, width, paletteLength = PALETTE.length) {
  if (typeof row !== "string") throw new Error("bad-char: row is not a string");
  var out = "", i = 0, n = row.length;
  while (i < n) {
    var ch = row.charAt(i);
    if (ART_RLE1_COUNTS.indexOf(ch) >= 0) {
      if (i === 0) throw new Error("lead-count: count symbol '" + ch + "' at row start");
      throw new Error("double-count: count symbols '" + row.charAt(i - 1) + ch + "' at " + (i - 1));
    }
    if (ch !== ".") {
      var ci = ART_RLE1_KEYS.indexOf(ch);
      if (ci < 0) throw new Error("bad-char: '" + ch + "' at " + i);
      if (ci >= paletteLength) throw new Error("color-range: '" + ch + "' at " + i + " (palette " + paletteLength + ")");
    }
    var k = i + 1 < n ? ART_RLE1_COUNTS.indexOf(row.charAt(i + 1)) : -1;
    if (k >= 0) { for (var j = 0; j < k + 2; j++) out += ch; i += 2; }
    else { out += ch; i += 1; }
  }
  if (out.length !== width) throw new Error("width: decoded " + out.length + (out.length > width ? " > " : " < ") + "width " + width);
  return out;
}
function artDecodeSprite(id) {
  var s = SPRITES[id];
  if (!s) throw new Error("missing: sprite " + id);
  if (!s.frames || !s.frames.length) throw new Error("rows: " + id + " has no frames");
  var frames = [];
  for (var f = 0; f < s.frames.length; f++) {
    var src = s.frames[f], rows = [];
    if (!src || src.length !== s.h) throw new Error("rows: " + id + " frame " + f + " has " + (src ? src.length : 0) + " rows, h " + s.h);
    for (var y = 0; y < s.h; y++) {
      try { rows.push(artDecodeRow(src[y], s.w, PALETTE.length)); }
      catch (e) { throw new Error(e.message.split(":")[0] + ": " + id + " frame " + f + " row " + y + ": " + e.message); }
    }
    frames.push(rows);
  }
  if (s.anims !== undefined) {
    var names = s.anims && typeof s.anims === "object" ? Object.keys(s.anims) : [];
    if (!names.length) throw new Error("anims: " + id + " anims is empty");
    for (var a = 0; a < names.length; a++) {
      var seq = s.anims[names[a]];
      if (!seq || !seq.length) throw new Error("anims: " + id + " anims." + names[a] + " is empty");
      for (var q = 0; q < seq.length; q++) if (seq[q] !== Math.floor(seq[q]) || seq[q] < 0 || seq[q] >= frames.length) throw new Error("anims: " + id + " anims." + names[a] + " frame " + seq[q] + " out of range");
    }
  }
  return { w: s.w, h: s.h, frames: frames };
}

/* 스프라이트를 한 번만 풀어 둔다. 실패하면 null을 기억하고 console.error 1회 — 그 스프라이트는 그리지 않는다 */
var _artDecoded = {};
function _artRows(id) {
  if (_artDecoded.hasOwnProperty(id)) return _artDecoded[id];
  try { _artDecoded[id] = artDecodeSprite(id); }
  catch (e) { _artDecoded[id] = null; if (typeof console !== "undefined" && console.error) console.error("[art] " + e.message); }
  return _artDecoded[id];
}

/* --- 스프라이트 프레임을 오프스크린 캔버스로 한 번만 만든다(DOM이 없으면 직접 칠한다) --- */
function _artFrameCanvas(id, frame) {
  var key = id + "#" + frame;
  if (_artCache[key] !== undefined) return _artCache[key];
  var s = _artRows(id);
  if (!s || typeof document === "undefined") { _artCache[key] = null; return null; }
  var rows = s.frames[frame] || s.frames[0];
  var cv = document.createElement("canvas");
  cv.width = s.w; cv.height = s.h;
  var c = cv.getContext("2d");
  for (var y = 0; y < s.h; y++) {
    var r = rows[y];
    for (var x = 0; x < s.w; x++) {
      var ch = r.charAt(x);
      if (ch === ".") continue;
      c.fillStyle = PAL(ch);
      c.fillRect(x, y, 1, 1);
    }
  }
  _artCache[key] = cv;
  return cv;
}

function drawSprite(id, x, y, opts, ctx) {
  var c = _ctx(ctx); var s = SPRITES[id];
  if (!c || !s || !_artRows(id)) return false;          // 디코드 실패 스프라이트는 그리지 않는다
  opts = opts || {};
  var frame = opts.frame || 0;
  if (frame >= s.frames.length) frame = 0;
  var ax = s.anchor.x, ay = s.anchor.y;
  var px = Math.round(x), py = Math.round(y);
  var cv = _artFrameCanvas(id, frame);
  c.save();
  if (opts.alpha !== undefined) c.globalAlpha = opts.alpha;
  if (opts.scale && opts.scale !== 1) {             // 정수 배율 확대(미니게임용). anchor 기준
    c.translate(px, py); c.scale(opts.scale, opts.scale);
    px = 0; py = 0;
  }
  if (opts.flip) {
    c.translate(px, py); c.scale(-1, 1);           // anchor를 축으로 좌우 반전
    _artBlit(c, cv, id, frame, -ax, -ay);
  } else {
    _artBlit(c, cv, id, frame, px - ax, py - ay);
  }
  c.restore();
  return true;
}

function _artBlit(c, cv, id, frame, x, y) {
  if (cv) { c.drawImage(cv, x, y); return; }
  var s = _artRows(id);
  if (!s) return;
  var rows = s.frames[frame];
  for (var yy = 0; yy < s.h; yy++) for (var xx = 0; xx < s.w; xx++) {
    var ch = rows[yy].charAt(xx); if (ch === ".") continue;
    c.fillStyle = PAL(ch); c.fillRect(x + xx, y + yy, 1, 1);
  }
}

/* 얼굴: char='hero'|'t1'|…, state='brave'|'tense'|'teary'|'wince'|'smug'|'panic'.
   opts.body(몸 id)·opts.anim(포즈 이름)이 있고 그 몸에 faceBox가 있으면: 얼굴 칸 왼쪽 위 = anchor + (dx, dy), poses 덮어쓰기, null이면 그리지 않음.
   faceBox가 없으면(옛 데이터) 몸과 같은 크기 얼굴 레이어를 같은 anchor에 그린다 */
function drawFace(char, state, x, y, opts, ctx) {
  var id = "face_" + char + "_" + state, c = _ctx(ctx); opts = opts || {};
  if (!SPRITES[id]) return false;
  if (opts.body) {
    var off = artFaceOffset(opts.body, opts.anim);
    if (off === null) return false;
    if (off) {
      if (!c || !_artRows(id)) return false;
      var cv = _artFrameCanvas(id, 0);
      c.save();
      if (opts.alpha !== undefined) c.globalAlpha = opts.alpha;
      if (opts.flip) { c.translate(x - off.dx, y + off.dy); c.scale(-1, 1); _artBlit(c, cv, id, 0, 0, 0); }
      else _artBlit(c, cv, id, 0, x + off.dx, y + off.dy);
      c.restore();
      return true;
    }
  }
  return drawSprite(id, x, y, opts, c);
}

/* 표정 단계(디자인 tuning.face 값 사용, 회복할 때 여유 구간) */
function artFaceState(ratio, prev, faceCfg) {
  var cfg = faceCfg || { braveMinRatio: 0.61, tenseMinRatio: 0.31, recoverMargin: 0.05 };
  var b = cfg.braveMinRatio, t = cfg.tenseMinRatio, m = cfg.recoverMargin || 0;
  var raw = ratio >= b ? "brave" : (ratio >= t ? "tense" : "teary");
  var rank = { teary: 0, tense: 1, brave: 2 };
  if (!prev || rank[raw] <= rank[prev]) return raw;          // 나빠지거나 같으면 바로
  if (prev === "teary") return ratio >= t + m ? (ratio >= b + m ? "brave" : "tense") : "teary";
  if (prev === "tense") return ratio >= b + m ? "brave" : "tense";
  return raw;
}

/* --- 박자 시각화(모두 beatPhase/beatIndex만 사용) --- */
function artBob(beat) {            // 아이 들썩임: 정박 직후 1px 눌림
  if (!beat || beat.paused) return 0;
  return beat.beatPhase < 0.15 ? 1 : 0;
}
function artAdultBob(beat) {       // 어른은 2박마다
  if (!beat || beat.paused) return 0;
  return (beat.beatIndex % 2 === 0 && beat.beatPhase < 0.15) ? 1 : 0;
}
function artSwing(beat) {          // 끈에 매단 그림: 마디 단위 좌우 1px
  if (!beat) return 0;
  var p = ((beat.beatIndex % 4) + beat.beatPhase) / 4;
  return p < 0.5 ? -1 : 1;
}

/* --- 기본 도형 --- */
function _rect(c, col, x, y, w, h) { c.fillStyle = _c24(col); c.fillRect(x, y, w, h); }
function _frame(c, x, y, w, h, fill, line) {
  _rect(c, line || "0", x, y, w, h);
  _rect(c, fill, x + 1, y + 1, w - 2, h - 2);
}

/* --- 도트 글자 --- */
var _glyphWCache = {};
function _glyphW(ch, big) {            // 글자 실제 폭 + 1px 간격(공백은 고정 폭)
  var k = (big ? "B" : "S") + ch;
  if (_glyphWCache[k] !== undefined) return _glyphWCache[k];
  if (ch === " ") return (_glyphWCache[k] = big ? 4 : 3);
  var g = (big ? GLYPHS_9x10 : GLYPHS_5x7)[ch], mx = -1, mn = 99;
  for (var y = 0; y < g.length; y++) for (var x = 0; x < g[y].length; x++) if (g[y].charAt(x) !== ".") { if (x > mx) mx = x; if (x < mn) mn = x; }
  var w = mx < 0 ? (big ? 4 : 3) : (big && /[0-9!·]/.test(ch) ? (mx - mn + 2) : (mx + 2));
  _glyphWCache[k] = w; _glyphWCache[k + "_x"] = (big && /[0-9!·]/.test(ch)) ? mn : 0;
  return w;
}
function _glyphX(ch, big) { _glyphW(ch, big); return _glyphWCache[(big ? "B" : "S") + ch + "_x"] || 0; }
function artCanGlyph(str, big) {
  var tbl = big ? GLYPHS_9x10 : GLYPHS_5x7;
  for (var i = 0; i < str.length; i++) if (!tbl[str.charAt(i)]) return false;
  return true;
}
function artGlyphs(str, x, y, opts, ctx) {
  var c = _ctx(ctx); opts = opts || {};
  var big = !!opts.big, tbl = big ? GLYPHS_9x10 : GLYPHS_5x7;
  if (!artCanGlyph(str, big)) return false;
  var scale = opts.scale || 1, col = opts.color || "c", sh = opts.shadow === undefined ? "0" : opts.shadow;
  var w = 0; for (var i = 0; i < str.length; i++) w += _glyphW(str.charAt(i), big) * scale;
  var sx = opts.align === "center" ? Math.round(x - w / 2) : (opts.align === "right" ? x - w : x);
  for (var pass = 0; pass < (sh ? 2 : 1); pass++) {
    var cx = sx;
    c.fillStyle = _c24(pass === 0 && sh ? sh : col);
    var off = (pass === 0 && sh) ? 1 : 0;
    for (var k = 0; k < str.length; k++) {
      var g = tbl[str.charAt(k)], gx0 = _glyphX(str.charAt(k), big);
      for (var gy = 0; gy < g.length; gy++) for (var gx = 0; gx < g[gy].length; gx++)
        if (g[gy].charAt(gx) !== ".") c.fillRect(cx + (gx - gx0) * scale + off, y + gy * scale + off, scale, scale);
      cx += _glyphW(str.charAt(k), big) * scale;
    }
  }
  return true;
}
/* STRINGS ID → 도트 글자. 그릴 수 없으면 false(엔진 DOM 글자 레이어가 처리) */
function artText(stringId, x, y, opts, ctx) {
  if (typeof STRINGS === "undefined" || STRINGS[stringId] === undefined) return false;
  var s = STRINGS[stringId];
  var vars = (opts && opts.vars) || {};
  s = s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? String(vars[k]) : m; });
  return artGlyphs(s, x, y, opts, ctx);
}
function drawNumber(n, x, y, opts, ctx) { return artGlyphs(String(n), x, y, opts, ctx); }

/* ======================================================================
 * 640×360 골판지 UI (dev/sample/ui_v2.js에서 옮김) — 색은 56색 인덱스로 적고 ART_PAL56로 지금 팔레트 문자에 대응
 * ==================================================================== */

/* 골판지 UI가 쓰는 옛 56색(palette_v2_56_old.json) 인덱스 → 지금 PALETTE(개정 v3, 62색) 문자(task#305 원자 교체).
   UI 예약 3색 밖은 새 팔레트(하늘 전용 칸 포함)에서 가장 가까운 색(Lab) — 캐릭터용 합치기 표(from_v2_56)를 쓰면 레인 남색 4단이 윤곽색 하나로 뭉친다.
   46·47(레인 남색 둘째·셋째)은 두 톤을 살리려고 밤 하늘 'U'·'V'로 고정. UI 예약: 53 노트 금색 → 'X', 54 판정선 민트 → 'Y', 55 HP 빨강 → 'Z'(맨 끝 3칸) */
var ART_PAL56 = "061234q56E7HFJ8NLL9abcde0fghiUjkvUylmmVnopq760UVjrstuXYZ";
/* 코드로 그리는 색 문자(_rect·_frame·글자 color)는 옛 24색 이름(0-9a-n)으로 적는다 → 지금 PALETTE 문자로 바꿔 칠한다.
   새 팔레트에서 가장 가까운 색(Lab), 단 'b' 민트(최고!) = UI 민트, '5' 노랑 = UI 금색. 스프라이트 행 문자는 바꾸지 않는다 */
var ART_PAL24 = "0fbcsXml0jvY9on04JF7cLhi";
function _c24(ch) { var i = "0123456789abcdefghijklmn".indexOf(ch); return PAL(i < 0 ? ch : ART_PAL24.charAt(i)); }
var ART_UI = {   // 쓰는 56색 인덱스(palette_v2.json ramps 기준)
  ink: 0, paperShade: 16, paper: 17, paperLight: 18,
  woodDeep: 10, wood: 11, woodMid: 12, woodLight: 13, woodHi: 14,
  metal1: 39, metal3: 41, night0: 45, night1: 46, night2: 47, night3: 48,
  fire1: 50, fire2: 51, fire3: 52, red0: 20, red1: 21, red3: 23, purple0: 25,
  tape: 16, tapeLight: 17, tapeShade: 15,
  gold: 53, mint: 54, hp: 55, green1: 35, sky: 32, skyDusk: 22
};
function _uc(i) { return PAL(ART_PAL56.charAt(i)); }
function _uR(c, i, x, y, w, h) { if (w <= 0 || h <= 0) return; c.fillStyle = _uc(i); c.fillRect(x, y, w, h); }
function _uP(c, i, x, y) { c.fillStyle = _uc(i); c.fillRect(x, y, 1, 1); }

/* 노트: (x,y) 중심, big 14px 메달 / 10px 보석, ghost = 몬스터 시범 외곽선 */
var _ART_DISC = { 14: [5, 3, 2, 1, 1, 0, 0, 0, 0, 1, 1, 2, 3, 5], 10: [3, 1, 1, 0, 0, 0, 0, 1, 1, 3] };
function _artDisc(d) {
  var ins = _ART_DISC[d], m = [];
  for (var j = 0; j < d; j++) { m.push([]); for (var i = 0; i < d; i++) m[j].push(i >= ins[j] && i < d - ins[j]); }
  return m;
}
function _artIn(m, i, j) { return j >= 0 && j < m.length && i >= 0 && i < m.length && m[j][i]; }
function _artNote(c, x, y, kind, big, ghost) {
  var U = ART_UI, d = big ? 14 : 10, m = _artDisc(d), x0 = x - d / 2, y0 = y - d / 2, cc = (d - 1) / 2, r = d / 2, i, j;
  if (ghost) {
    for (j = 0; j < d; j++) for (i = 0; i < d; i++) {
      if (!m[j][i]) continue;
      var edge = !_artIn(m, i - 1, j) || !_artIn(m, i + 1, j) || !_artIn(m, i, j - 1) || !_artIn(m, i, j + 1);
      if (edge) { _uP(c, U.gold, x0 + i, y0 + j); if (!_artIn(m, i, j + 1)) _uP(c, U.ink, x0 + i, y0 + j + 1); }
      else if ((!_artIn(m, i - 2, j) || !_artIn(m, i + 2, j) || !_artIn(m, i, j - 2) || !_artIn(m, i, j + 2)) && (i + j) % 2 === 0) _uP(c, U.fire2, x0 + i, y0 + j);
    }
    return;
  }
  for (j = 0; j < d; j++) for (i = 0; i < d; i++) if (m[j][i] && !_artIn(m, i, j + 1)) _uP(c, U.ink, x0 + i, y0 + j + 1);
  for (j = 0; j < d; j++) for (i = 0; i < d; i++) {
    if (!m[j][i]) continue;
    if (!_artIn(m, i - 1, j) || !_artIn(m, i + 1, j) || !_artIn(m, i, j - 1) || !_artIn(m, i, j + 1)) { _uP(c, U.paperLight, x0 + i, y0 + j); continue; }
    var u = ((i - cc) + (j - cc)) / r;
    _uP(c, u < -0.5 ? U.fire3 : (u < 0.25 ? U.gold : (u < 0.75 ? U.fire2 : U.fire1)), x0 + i, y0 + j);
  }
  if (big) {
    for (j = 0; j < d; j++) for (i = 0; i < d; i++) {
      var dist = Math.sqrt((i - cc) * (i - cc) + (j - cc) * (j - cc));
      if (dist >= r - 3.6 && dist < r - 2.6) _uP(c, (i - cc) + (j - cc) < 0 ? U.fire2 : U.fire3, x0 + i, y0 + j);
    }
    var mx = x0 + 6, my = y0 + 6;
    _uR(c, U.fire1, mx, my - 1, 2, 4); _uR(c, U.fire1, mx - 1, my, 4, 2);
    if (kind === "enemy") _uR(c, U.fire3, mx, my, 1, 1);
    else { _uR(c, U.gold, mx, my, 2, 2); _uP(c, U.paperLight, mx, my); }
    _uR(c, U.paperLight, x0 + 3, y0 + 3, 2, 1); _uP(c, U.paperLight, x0 + 3, y0 + 4);
  } else {
    if (kind === "enemy") { _uP(c, U.fire1, x0 + 5, y0 + 5); _uP(c, U.fire1, x0 + 4, y0 + 6); }
    _uR(c, U.paperLight, x0 + 2, y0 + 2, 2, 1); _uP(c, U.paperLight, x0 + 2, y0 + 3);
  }
}

/* ---- 레인 노드(task#313 묶음2 — drawUiV2Note 확장): 누구 차례 노트인지 모양·색으로 구분. 스프라이트 없음(코드 도형, 62색 v3 문자 그대로) ----
   owner 'hero' 금색 메달(X) · 'mage' 보라 마름모(i 채움 + h 속 마름모) · 'healer' 초록 잎(m 채움 + l 잎맥) · 'enemy' 빨강 뾰족 별(e 채움 + Z 속 무늬, 가시 8개).
   모두 바깥 진한 윤곽(0) 1px + 그 안 밝은 1px 테두리 — 파티 셋 9(#fffaf0, 남색 레인 U #313b4e 위 10.8:1), 적 e(#ff9e7a, 5.6:1). 채움도 모두 레인 대비 4.5 이상.
   state 'normal'(기본) | 'preview'(몬스터 시범 등 미리 보기): 같은 모양의 윤곽만 — 진한 윤곽(0) + 주인 밝은 색 1px 고리(X·i·A·e) + 안쪽 진한 1px, 속은 비움(레인이 보임). 반투명 없음.
   (x, y) = 노드 가운데. 크기(아트팀장 결정, 정박·엇박 같음): 파티 3종(메달·마름모·잎) 윤곽 포함 외곽 지름 15,
   적 별은 가시 끝 포함 17(위험이라 한 단계 크게 — 몸통 원은 15 안쪽). preview 윤곽도 각 종류와 같은 크기.
   opts {small:true}(각 −4px)은 미리 보기 범례용으로만 — 레인(drawLanePanel)은 쓰지 않는다(1배에서 점으로 뭉개짐, 아트팀장 결정). 반환 {x,y,w,h} = 윤곽 포함 칠한 범위 */
var ART_NODE = {
  hero:   { fill: "X", accent: "t", ring: "X" },
  mage:   { fill: "i", accent: "h", ring: "i" },
  healer: { fill: "m", accent: "l", ring: "A" },
  enemy:  { fill: "e", accent: "Z", ring: "e", border: "e" },   // 적 채움·테두리 = 연빨강 e(레인 대비 5.6), UI 빨강 Z는 속 마름모(아트팀장 결정 task#313). 흰 테두리면 가시가 흰 반짝이로 읽혀 e로
  border: "9", ink: "0", lane: "U"
};
var _artNodeMasks = {};
function _artNodeMask(owner, r) {   // (2r+1)² 칸 안쪽 여부. 화소 가운데 기준, 정수 좌표
  var key = owner + r;
  if (_artNodeMasks[key]) return _artNodeMasks[key];
  var n = 2 * r + 1, m = [], k = r / 7;
  for (var j = 0; j < n; j++) {
    m.push([]);
    for (var i = 0; i < n; i++) {
      var dx = i - r, dy = j - r, on;
      if (owner === "mage") on = Math.abs(dx) + Math.abs(dy) <= r;
      else if (owner === "healer") {                              // 잎: 오른쪽 위 ↔ 왼쪽 아래 대각선을 따라 뾰족한 타원
        var u = (dx - dy) / Math.SQRT2, v = (dx + dy) / Math.SQRT2, L = 9.6 * k;   // 양 끝 뾰족 1px이 칸 모서리까지(다른 노드와 같은 15칸)
        on = Math.abs(u) <= L && Math.abs(v) <= 4.6 * k * (1 - (u / L) * (u / L)) + 0.35;
      } else if (owner === "enemy") {                             // 뾰족 별: 둥근 몸(반지름 4.4) + 상하좌우 긴 가시 4 + 대각선 짧은 가시 4
        var ax = Math.abs(dx), ay = Math.abs(dy);
        on = dx * dx + dy * dy <= 4.4 * k * 4.4 * k + 0.6 || ax <= (7.6 * k - ay) / 2.3 || ay <= (7.6 * k - ax) / 2.3
          || (Math.abs(ax - ay) <= 0.6 + (6 * k - Math.max(ax, ay)) / 3 && Math.max(ax, ay) <= 5.8 * k);
      } else on = dx * dx + dy * dy <= (r + 0.45) * (r + 0.45);  // 메달: 원
      m[j].push(on);
    }
  }
  return (_artNodeMasks[key] = m);
}
function _pP(c, ch, x, y) { c.fillStyle = PAL(ch); c.fillRect(x, y, 1, 1); }
function drawLaneNode(owner, x, y, state, ctx, opts) {
  var c = _ctx(ctx), N = ART_NODE, o = N[owner] ? owner : "hero", S = N[o], r = (o === "enemy" ? 7 : 6) - (opts && opts.small ? 2 : 0);
  var m = _artNodeMask(o, r), n = 2 * r + 1, x0 = Math.round(x) - r, y0 = Math.round(y) - r, i, j;
  function In(ii, jj) { return jj >= 0 && jj < n && ii >= 0 && ii < n && m[jj][ii]; }
  function edge(ii, jj) { return !In(ii - 1, jj) || !In(ii + 1, jj) || !In(ii, jj - 1) || !In(ii, jj + 1); }
  for (j = -1; j <= n; j++) for (i = -1; i <= n; i++) {          // 바깥 진한 윤곽: 모양 밖이면서 4방향 이웃이 모양 안
    if (In(i, j)) continue;
    if (In(i - 1, j) || In(i + 1, j) || In(i, j - 1) || In(i, j + 1)) _pP(c, N.ink, x0 + i, y0 + j);
  }
  var preview = state === "preview";
  for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
    if (!m[j][i]) continue;
    var dx = i - r, dy = j - r;
    if (edge(i, j)) { _pP(c, preview ? S.ring : (S.border || N.border), x0 + i, y0 + j); continue; }
    var inner = !In(i - 2, j) || !In(i + 2, j) || !In(i, j - 2) || !In(i, j + 2) || !In(i - 1, j - 1) || !In(i + 1, j + 1) || !In(i - 1, j + 1) || !In(i + 1, j - 1);
    if (preview) { if (inner) _pP(c, N.ink, x0 + i, y0 + j); continue; }   // 미리 보기: 안쪽 진한 1px, 그 안은 비움
    var col = S.fill;
    if (o === "hero") { var d = Math.sqrt(dx * dx + dy * dy); if (d >= r - 3.4 && d < r - 2.4) col = S.accent; else if (dx + dy <= -r + 2 && d < r - 1.5) col = N.border; }
    else if (o === "mage") { var md = Math.abs(dx) + Math.abs(dy); if (md <= (r > 5 ? 3 : 2)) col = md === 0 ? N.border : S.accent; }
    else if (o === "healer") { if (dx + dy === 0 && Math.abs(dx) < r - 1) col = S.accent; }          // 잎맥(긴 대각선)
    else if (o === "enemy") { var ed = Math.abs(dx) + Math.abs(dy); if (ed <= 3) col = ed === 0 ? "b" : S.accent; }   // 속 Z 마름모 + 가운데 진한 빨강 b
    _pP(c, col, x0 + i, y0 + j);
  }
  return { x: x0 - 1, y: y0 - 1, w: n + 2, h: n + 2 };
}

/* 판정선: 민트 2줄(y, y+1) + 양끝 10×10 장식 + 정박 빛 번짐(beatPhase) */
function _artJudgeCap(c, cx, y) {
  var U = ART_UI, rows = [4, 3, 2, 1, 0, 0, 1, 2, 3, 4], top = y - 4, x0 = cx - 5;
  for (var j = 0; j < 10; j++) {
    var a = rows[j], w = 10 - 2 * a;
    _uR(c, U.ink, x0 + a, top + j, w, 1);
    if (j > 0 && j < 9 && w > 2) _uR(c, j < 5 ? U.metal3 : U.metal1, x0 + a + 1, top + j, w - 2, 1);
  }
  _uR(c, U.ink, cx - 3, y - 1, 6, 4); _uR(c, U.mint, cx - 2, y - 1, 4, 4);
  _uR(c, U.green1, cx - 2, y + 2, 4, 1); _uP(c, U.paperLight, cx - 2, y - 1); _uP(c, U.paperLight, cx - 1, y - 1);
}
function _artJudgeLine(c, x1, x2, y, beat) {
  var U = ART_UI, p = beat && !beat.paused ? beat.beatPhase : 1, xx;
  if (p < 0.12) {
    _uR(c, U.mint, x1, y - 1, x2 - x1, 1); _uR(c, U.mint, x1, y + 2, x2 - x1, 1);
    for (xx = x1; xx < x2; xx += 2) { _uP(c, U.mint, xx, y - 2); _uP(c, U.mint, xx + 1, y + 3); }
  } else if (p < 0.25) {
    for (xx = x1; xx < x2; xx += 2) { _uP(c, U.mint, xx, y - 1); _uP(c, U.mint, xx + 1, y + 2); }
  }
  if (p >= 0.12) _uR(c, U.paperLight, x1, y - 1, x2 - x1, 1);
  _uR(c, U.mint, x1, y, x2 - x1, 2);
  if (p >= 0.12) _uR(c, U.green1, x1, y + 2, x2 - x1, 1);
}

/* 골판지 단면 틀(t px, 바깥 검은 선 포함) → 안쪽 사각형. 종이 테이프 조각(사선, 찢긴 끝) */
function _artCardboard(c, x, y, w, h, t) {
  var U = ART_UI, i, k;
  _uR(c, U.ink, x, y, w, h); _uR(c, U.woodMid, x + 1, y + 1, w - 2, h - 2);
  var outer = t >= 4 ? 1 : 0, flutes = t - 2 - outer;
  for (k = 0; k < t - 1; k++) {
    var top = y + 1 + k, bot = y + h - 2 - k, lef = x + 1 + k, rig = x + w - 2 - k, f = k - outer;
    if (outer && k === 0) {
      _uR(c, U.woodLight, lef, top, rig - lef + 1, 1); _uR(c, U.woodLight, lef, top, 1, bot - top + 1);
      _uR(c, U.wood, lef, bot, rig - lef + 1, 1); _uR(c, U.wood, rig, top, 1, bot - top + 1);
      for (i = lef + 3; i < rig - 2; i += 11) _uP(c, U.woodHi, i, top);
    } else if (k === t - 2) {
      _uR(c, U.wood, lef, top, rig - lef + 1, 1); _uR(c, U.wood, lef, top, 1, bot - top + 1);
      _uR(c, U.wood, lef, bot, rig - lef + 1, 1); _uR(c, U.wood, rig, top, 1, bot - top + 1);
    } else {
      for (i = lef + 1; i < rig; i++) if (flutes >= 2 ? ((((i - x) >> 1) % 2) === (f % 2)) : ((i - x) % 3 === 0)) { _uP(c, U.woodDeep, i, top); _uP(c, U.woodDeep, i, bot); }
      for (i = top + 1; i < bot; i++) if (flutes >= 2 ? ((((i - y) >> 1) % 2) === (f % 2)) : ((i - y) % 3 === 0)) { _uP(c, U.woodDeep, lef, i); _uP(c, U.woodDeep, rig, i); }
    }
  }
  return { x: x + t, y: y + t, w: w - 2 * t, h: h - 2 * t };
}
function _artTape(c, cx, cy, len, dir) {
  var U = ART_UI, half = len >> 1, tw = 6;
  for (var r = 0; r < len; r++) {
    var xs = cx - 3 - dir * (half - r), yy = cy - half + r;
    if (r === 0 || r === len - 1) { for (var q = (r === 0 ? 0 : 1); q < tw; q += 2) _uP(c, U.tape, xs + q, yy); continue; }
    _uR(c, U.tape, xs, yy, tw, 1);
    _uP(c, U.tapeLight, xs + (dir < 0 ? 0 : tw - 1), yy); _uP(c, U.tapeShade, xs + (dir < 0 ? tw - 1 : 0), yy);
    if (r % 3 === 1) _uP(c, U.tapeLight, xs + 2, yy);
  }
}

/* dialog·카드·메뉴 패널 공용: 골판지 틀 5px + 종이 + 모서리 테이프 2개. 반환 = 종이 안쪽 */
function _artPanel(c, x, y, w, h) {
  var U = ART_UI, r = _artCardboard(c, x, y, w, h, 5), ix = r.x, iy = r.y, iw = r.w, ih = r.h;
  _uR(c, U.ink, ix, iy, iw, ih); _uR(c, U.paper, ix + 1, iy + 1, iw - 2, ih - 2);
  _uR(c, U.paperShade, ix + 1, iy + 1, iw - 2, 1); _uR(c, U.paperShade, ix + 1, iy + 1, 1, ih - 2);
  _uR(c, U.paperLight, ix + 2, iy + ih - 2, iw - 3, 1);
  for (var py = iy + 3; py < iy + ih - 3; py += 3) for (var px = ix + 3 + (py % 5); px < ix + iw - 3; px += 9) if (((px * 31) ^ (py * 17)) % 7 === 0) _uP(c, U.paperShade, px, py);
  _artTape(c, x + 4, y + 4, 12, -1); _artTape(c, x + w - 5, y + h - 5, 12, -1);
  return { x: ix + 1, y: iy + 1, w: iw - 2, h: ih - 2 };
}

/* HP 띠: 얇은 골판지 틀 + 홈 + 빨강 3단 + 위 하이라이트 + 30%·60% 눈금 */
function _artHp(c, x, y, w, h, ratio, enemy) {
  var U = ART_UI, r = Math.max(0, Math.min(1, ratio || 0));
  if (enemy) {                                                  // 적 HP 틀(task#313 결함7): 골판지 대신 진한 빨강 2줄 + 위아래 가시
    _uR(c, U.ink, x, y, w, h); _uR(c, U.red0, x + 1, y + 1, w - 2, h - 2); _uR(c, U.red1, x + 2, y + 2, w - 4, 1);
    for (var sx = x + 4; sx < x + w - 3; sx += 6) {
      _uR(c, U.ink, sx - 1, y - 1, 3, 1); _uP(c, U.ink, sx, y - 2); _uP(c, U.red1, sx, y - 1);
      _uR(c, U.ink, sx - 1, y + h, 3, 1); _uP(c, U.ink, sx, y + h + 1); _uP(c, U.red0, sx, y + h);
    }
  } else _artCardboard(c, x, y, w, h, 3);
  var ix = x + 4, iy = y + 4, iw = w - 8, ih = h - 8;
  _uR(c, U.ink, ix - 1, iy - 1, iw + 2, ih + 2); _uR(c, U.night1, ix, iy, iw, ih); _uR(c, U.night0, ix, iy, iw, 1);
  var fw = Math.round(iw * r);
  if (fw > 0) {
    var lo = Math.max(1, Math.round(ih / 3));
    _uR(c, U.hp, ix, iy, fw, ih); _uR(c, U.red0, ix, iy + ih - lo, fw, lo); _uR(c, U.red3, ix, iy, fw, 1);
    if (fw > 4) _uR(c, U.paperLight, ix + 1, iy, Math.min(6, fw - 2), 1);
    if (fw < iw) _uR(c, U.red1, ix + fw - 1, iy + 1, 1, ih - 1 - lo);
  }
  [0.3, 0.6].forEach(function (t) {
    var tx = ix + Math.round(iw * t);
    _uR(c, U.ink, tx, iy, 1, ih); _uR(c, U.ink, tx, y + 1, 1, 2); _uP(c, U.woodHi, tx + 1, y + 1); _uR(c, U.ink, tx, y + h - 3, 1, 2);
  });
  return { x: ix, y: iy, w: iw, h: ih };
}

/* 턴 띠 아이콘: [x,y,w,h,56색] 사각형 목록(검은 외곽 1px 먼저) */
var _ART_ICONS = {
  hero: [[5, 0, 2, 9, 41], [6, 1, 1, 8, 40], [2, 9, 8, 2, 51], [2, 10, 8, 1, 50], [5, 11, 2, 2, 11], [4, 13, 4, 1, 52]],
  mage: [[5, 5, 2, 9, 11], [6, 5, 1, 9, 10], [4, 0, 4, 6, 27], [3, 1, 6, 4, 27], [4, 1, 2, 2, 28], [8, 2, 1, 2, 26], [5, 4, 3, 1, 26]],
  healer: [[4, 1, 4, 12, 36], [0, 5, 12, 4, 36], [4, 1, 1, 12, 37], [0, 5, 12, 1, 37], [7, 2, 1, 11, 35], [1, 8, 11, 1, 35]],
  enemy: [[2, 4, 8, 8, 26], [1, 0, 2, 5, 51], [9, 0, 2, 5, 51], [3, 5, 6, 1, 27], [4, 7, 1, 2, 53], [7, 7, 1, 2, 53], [3, 11, 6, 1, 25], [4, 10, 1, 1, 18], [7, 10, 1, 1, 18]]
};
var _ART_ROLE_PAPER = { hero: [21, 22], mage: [26, 27], healer: [35, 36], enemy: [25, 26] };
function _artIcon(c, name, x, y) {
  var list = _ART_ICONS[name] || _ART_ICONS.enemy, k, r;
  for (k = 0; k < list.length; k++) { r = list[k]; _uR(c, ART_UI.ink, x + r[0] - 1, y + r[1] - 1, r[2] + 2, r[3] + 2); }
  for (k = 0; k < list.length; k++) { r = list[k]; _uR(c, r[4], x + r[0], y + r[1], r[2], r[3]); }
}

/* ======================================================================
 * 얼굴 칸(faceBox) — 계약 4장 갱신안 4-4: 기본형 {w,h,dx,dy} 필수 + poses[anims 이름] 덮어쓰기(null = 얼굴 없음)
 * ==================================================================== */
/* 그 몸·포즈에서 얼굴 칸 왼쪽 위 오프셋(부장 최종 결정): 기본형 {w,h,dx,dy} 필수 → poses[anim] = {dx, dy}가 있으면 덮어씀 → 없으면 기본값.
   같은 anims 안에서는 얼굴 위치가 바뀌지 않는다(프레임별 값 없음). faceBox가 없으면 undefined(옛 데이터), poses[anim] === null이면 null(얼굴 생략) */
function artFaceOffset(bodyId, animName) {
  var s = SPRITES[bodyId];
  if (!s || !s.faceBox) return undefined;
  var fb = s.faceBox, p = fb.poses && animName && fb.poses.hasOwnProperty(animName) ? fb.poses[animName] : fb;
  if (p === null) return null;
  return { dx: p.dx, dy: p.dy, w: fb.w, h: fb.h };
}

/* 캐릭터 그림 배율(임시): 새 그림(anims 있음)은 1. 옛 400×225 그림은 계약 칸 높이(아이 64·어른 104)에 가장 가까운 정수 배율.
   좌표는 바꾸지 않는다(640 좌표 그대로). 56색 새 그림으로 바꾸면 자동으로 1이 된다 */
function _artCharScale(id, cellH) {
  var s = SPRITES[id];
  if (!s || s.anims) return 1;
  return Math.max(1, Math.round(cellH / s.h));
}
/* 포즈 안 프레임 순서 k: anims가 있으면 계약 5장 식(대기식 beatIndex % 길이, 또는 startBeat 이벤트식 0..끝 clamp) */
function _artAnimIndex(s, animName, beat, startBeat) {
  var seq = s && s.anims && s.anims[animName];
  if (!seq || !beat) return 0;
  if (startBeat === undefined || startBeat === null) return ((beat.beatIndex % seq.length) + seq.length) % seq.length;
  var k = Math.floor((beat.beatIndex + beat.beatPhase - startBeat) * 2);
  if (!(k > 0)) k = 0;
  if (k > seq.length - 1) k = seq.length - 1;
  return k;
}
/* 포즈 프레임 번호(= anims[anim][k]). anims가 없으면 fallback 번호 */
function _artAnimFrame(s, animName, beat, startBeat, fallback) {
  var seq = s && s.anims && s.anims[animName];
  if (!seq) return fallback || 0;
  return seq[_artAnimIndex(s, animName, beat, startBeat)];
}

/* ======================================================================
 * 장면 조각 (좌표 = ART_LAYOUT, 640×360 논리 좌표)
 * ==================================================================== */

/* 무대 배경(640). set 'forest' | 'camp'(= 밤) | 'front'(옛 이름 = 낮 숲), light 'day' | 'dusk' | 'night'.
   그리기 순서(stage2/bg-ramps.md 5절, 부장 결정): ① 낮 배경 bg_forest_day → ② light가 dusk/night이면 하늘 레이어 bg_sky_dusk/bg_sky_night(640×160, (0,0))
   → ③ 밤이면 매단 해 자리에 prop_moon_hang → (인물·효과) → ④ 곱하기 색조 drawLightTint(light) — UI 전에 장면 함수가 부른다(데이터 계약 6장 순서 6).
   해질녘 전용 배경 그림은 따로 없다(39개 ID: 낮 1장 + 하늘 2장). 새 배경이 없으면 자리 표시 그림. 반환 = 실제 쓴 light
   ⑤ set 'camp'(쉼터 밤)이면 모닥불 prop_camp_fire도 여기서 그린다(task#313 결함6 — act1_save·act1_complete·interlude_c2에서 빠졌던 것).
   opts(선택): {fire: 'camp'(기본, scenes.camp.fire) | 'save'(scenes.save.fire, act1_save) | 'complete'(scenes.complete.fire, act1_complete) | false(안 그림)} */
function drawStageBg(set, light, beat, ctx, opts) {
  var c = _ctx(ctx), W = ART_LAYOUT.logical.w; opts = opts || {};
  var lt = set === "camp" ? "night" : (light === "dusk" || light === "night" ? light : "day");
  if (SPRITES.bg_forest_day && SPRITES.bg_forest_day.w === W) {
    drawSprite("bg_forest_day", 0, 0, null, c);
    var sky = lt === "day" ? null : "bg_sky_" + lt;
    if (sky && SPRITES[sky]) drawSprite(sky, 0, 0, null, c);
  } else _artBgPlaceholder(c, lt !== "day", lt === "night", beat);
  if (lt === "night") _artHangMoon(c, beat);
  var fk = opts.fire === undefined ? (set === "camp" ? "camp" : false) : opts.fire;
  if (fk) drawCampFire(fk, beat, c);
  return lt;
}
/* 모닥불 1개: where 'camp' | 'save' | 'complete'(ART_LAYOUT.scenes[where].fire 자리, 바닥 가운데 anchor). 박마다 4프레임 일렁임 */
function drawCampFire(where, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT.scenes, f = (S[where] && S[where].fire) || S.camp.fire, s = SPRITES.prop_camp_fire;
  if (!s) return false;
  return drawSprite("prop_camp_fire", f.x + (f.w >> 1), f.y + f.h, s.anims && s.anims.flicker ? { frame: _artAnimFrame(s, "flicker", beat) } : null, c);
}
/* 곱하기 색조(조명): 해질녘 #f6dcc6, 밤 #8c97e7, 알파 1(bg-ramps.md 5-1·5-2). 낮은 아무것도 안 함.
   배경·인물·효과를 다 그린 뒤, UI(레인·HP·턴·카드·판정·대사) 전에 부른다 — UI 예약색은 덮지 않는다. 반환 = 덮었는지 */
var ART_LIGHT_TINT = { dusk: "#f6dcc6", night: "#8c97e7" };
function drawLightTint(light, ctx) {
  var c = _ctx(ctx), t = ART_LIGHT_TINT[light];
  if (!t) return false;
  c.save();
  c.globalCompositeOperation = "multiply";
  c.globalAlpha = 1;
  c.fillStyle = t;
  c.fillRect(0, 0, ART_LAYOUT.logical.w, ART_LAYOUT.logical.h);
  c.restore();
  return true;
}
function _artBgPlaceholder(c, dusk, night, beat) {   // 새 배경(bg_forest_day)이 없을 때만: 하늘 + 길 띠(코드 도형)
  var W = ART_LAYOUT.logical.w, gy = 256;
  _rect(c, night ? "8" : (dusk ? "4" : "a"), 0, 0, W, gy);
  _rect(c, "h", 0, gy, W, ART_LAYOUT.logical.h - gy);
  _rect(c, "i", 0, gy, W, 2); _rect(c, "0", 0, gy - 1, W, 1);
}
function _artHangMoon(c, beat) {
  var m = ART_LAYOUT.scenes.camp.protectMoon, sw = artSwing(beat), mx = m.x + (m.w >> 1) + sw;
  var mh = SPRITES.prop_moon_hang;
  if (mh && mh.w >= 40) {                      // 새 달(사운드 팀원, 72×118, anchor 왼쪽 위): 매단 해 자리 (245, −5) — 끈·몸통이 해와 맞음
    drawSprite("prop_moon_hang", m.x, m.y + m.h - mh.h, mh.anims && mh.anims.sway ? { frame: _artAnimFrame(mh, "sway", beat) } : null, c);
    return;
  }
  _rect(c, "0", mx, 0, 1, 56);                     // 달 그림이 없을 때: 끈만
}

/* 왼쪽 세로 레인(남색 판 + 골판지 띠). notes: [{dBeat, kind:'hero'|'enemy', owner?:'hero'|'mage'|'healer'|'enemy', big, ghost, special, judged:'miss', dim}]
   owner가 있으면 drawLaneNode(주인별 모양, ghost = 'preview' 윤곽), 없으면 지금 노트(_artNote) 그대로 */
function drawLanePanel(beat, notes, ctx) {
  var c = _ctx(ctx), U = ART_UI, ln = ART_LAYOUT.lane, x = ln.x, y = ln.y, w = ln.w, h = ln.h;
  var b = beat || { beatIndex: 0, beatPhase: 0 };
  _artCardboard(c, x, y, w, h, 4);
  var ix = x + 5, iy = y + 5, iw = w - 10, ih = h - 10;
  _uR(c, U.ink, ix - 1, iy - 1, iw + 2, ih + 2); _uR(c, U.night0, ix, iy, iw, ih);
  var chX = ix + 5, chW = iw - 10;
  _uR(c, U.night1, chX, iy, chW, ih);
  _uR(c, U.night1, ix + 2, iy, 1, ih); _uR(c, U.night1, ix + iw - 3, iy, 1, ih);
  for (var gx = chX + 4; gx < chX + chW - 2; gx += 6) for (var gy = iy + (gx % 4); gy < iy + ih; gy += 4) _uP(c, U.night0, gx, gy);
  _uR(c, U.ink, ix, iy, iw, 1);
  var jy = ln.judgeY, ppb = ln.pxPerBeat, cx = ln.centerX;
  c.save(); c.beginPath(); c.rect(ix, iy + 1, iw, ih - 1); c.clip();
  var pos = ((b.beatIndex % 4) + 4) % 4 + (b.beatPhase || 0);
  for (var k = 0; k < 8; k++) {   // 마디선 점선
    var dB = (4 - pos) % 4 + 4 * k, ly = Math.round(jy + 1 - dB * ppb);
    if (ly < iy) break;
    if (dB < 0.01) continue;
    for (var lx = chX; lx < chX + chW; lx += 4) _uR(c, U.night3, lx, ly, 2, 1);
  }
  _artJudgeLine(c, x + 2, x + w - 2, jy, b);
  var list = (notes || []).slice().sort(function (a, d) { return d.dBeat - a.dBeat; });
  for (var n = 0; n < list.length; n++) {
    var nt = list[n], ny = Math.round(jy + 1 - nt.dBeat * ppb) + (nt.judged === "miss" ? 6 : 0);
    if (ny < iy - 8 || ny > iy + ih + 8) continue;
    var alpha = nt.judged === "miss" ? 0.5 : (nt.dim ? 0.35 : 1);
    if (alpha < 1) { c.save(); c.globalAlpha = alpha; }
    if (nt.owner) drawLaneNode(nt.owner, cx, ny, nt.ghost ? "preview" : "normal", c);   // task#313 묶음2: 주인별 노드(owner가 올 때만)
    else _artNote(c, cx, ny, nt.kind, nt.big, nt.ghost);
    if (nt.special && b.beatPhase < 0.5) _artNote(c, cx, ny, nt.kind, true, true);
    if (alpha < 1) c.restore();
  }
  c.restore();
  _artJudgeCap(c, x + 2, jy); _artJudgeCap(c, x + w - 2, jy);
  _artTape(c, x + 3, y + 3, 10, -1); _artTape(c, x + w - 4, y + 3, 10, 1);
  return { judgeY: jy, pxPerBeat: ppb, centerX: cx };
}

/* 판정 글자: kind 'perfect'|'good'|'miss'|'stray', age = 판정 뒤 지난 박(0~1이면 표시). 레인 안 판정선 아래 */
function drawJudgeText(kind, age, ctx) {
  if (age === undefined || age > 1) return;
  var c = _ctx(ctx), r = ART_LAYOUT.judgeText, ln = ART_LAYOUT.lane;
  var id = { perfect: "judge_perfect", good: "judge_good", miss: "judge_miss", stray: "judge_stray" }[kind];
  var col = { perfect: "b", good: "5", miss: "d", stray: "4" }[kind];
  var s = (typeof STRINGS !== "undefined" && STRINGS[id]) || "", w = 0;
  for (var i = 0; i < s.length; i++) if (GLYPHS_9x10[s.charAt(i)] || s.charAt(i) === " ") w += _glyphW(s.charAt(i), true);
  // task#313 묶음3 판정 글자(아트팀장 판정): 판정선은 한 프레임도 가리지 않는다.
  // 판정선 맨 아래 줄 = judgeY + 3(정박 빛 번짐 줄 포함, _artJudgeLine). 글자 윗변(윤곽 포함) = 그 아래 +2px 빈 줄 뒤에 고정, 아래로만 커진다.
  // 판정 직후 0.12박: 2.5배(화소 폭 2·3 번갈아, 사이 2px, 진한 윤곽 1px)가 레인 안쪽 아래끝(윤곽은 안쪽 진한 줄까지) 안에 들어가면 2.5배, 아니면 그 구간만 2배. MISS는 확대 없음
  var inner = ln.inner || { x: ln.x + 5, y: ln.y + 5, w: ln.w - 10, h: ln.h - 10 };
  var lineBottom = ln.judgeY + 3, top = lineBottom + 2 + 1 + 1, bottom = inner.y + inner.h;   // top = 글자 윗변(윤곽 윗줄 = top − 1), bottom = 윤곽이 닿아도 되는 마지막 줄(안쪽 진한 줄)
  if (age < 0.12 && artCanGlyph(s, true)) {
    var big = kind !== "miss" && _artTightW(s, 2.5, 2) <= inner.w - 2 && top + 25 + 1 <= bottom + 1;
    var sc = big ? 2.5 : 2, gap = big ? 2 : 2;
    if (_artTightW(s, sc, gap) <= inner.w - 2) { _artTightGlyphs(s, inner.x + (inner.w >> 1), top, sc, gap, col, c); return; }
  }
  var rise = age < 0.25 ? Math.round((0.25 - age) * 8) : 0;
  var scale = w * 2 <= r.w ? 2 : 1, ty = Math.max(top, r.y + Math.max(0, (r.h - 10 * scale) >> 1) - rise);   // 올라오는 동안에도 판정선 아래 +2px 밑으로
  artText(id, r.x + (r.w >> 1), ty, { big: true, align: "center", color: col, scale: scale }, c);
}
function _artSc(n, scale) { return Math.floor(n * scale + 1e-9); }   // 정수 아닌 배율(2.5)도 화소 경계를 정수로(폭 2·3 번갈아)
function _artTightW(str, scale, gap) {   // 좁힌 간격 폭: 글자 실제 폭×scale + 사이 gap
  var w = 0;
  for (var i = 0; i < str.length; i++) w += _artSc(_glyphW(str.charAt(i), true) - 1, scale) + (i ? gap : 0);
  return w;
}
function _artTightGlyphs(str, cx, y, scale, gap, col, c) {   // 진한 윤곽 1px(4방향) + 글자
  var x0 = Math.round(cx - _artTightW(str, scale, gap) / 2);
  [[-1, 0], [1, 0], [0, -1], [0, 1], [col, 0]].forEach(function (d) {
    var main = typeof d[0] === "string", cx2 = x0, ox = main ? 0 : d[0], oy = main ? 0 : d[1];
    c.fillStyle = _c24(main ? col : "0");
    for (var k = 0; k < str.length; k++) {
      var ch = str.charAt(k), g = GLYPHS_9x10[ch], gx0 = _glyphX(ch, true);
      if (g) for (var gy = 0; gy < g.length; gy++) for (var gx = 0; gx < g[gy].length; gx++) {
        if (g[gy].charAt(gx) === ".") continue;
        var px0 = _artSc(gx - gx0, scale), py0 = _artSc(gy, scale);
        c.fillRect(cx2 + px0 + ox, y + py0 + oy, _artSc(gx - gx0 + 1, scale) - px0, _artSc(gy + 1, scale) - py0);
      }
      cx2 += _artSc(_glyphW(ch, true) - 1, scale) + gap;
    }
  });
}
function drawCombo(n, beat, ctx) {
  if (!n || n < 2) return;
  var c = _ctx(ctx), r = ART_LAYOUT.combo;
  var hi = n % 10 === 0 && beat && beat.beatPhase < 0.5;
  drawNumber(n, r.x + (r.w >> 1), r.y + (hi ? 2 : 5), { align: "center", color: hi ? "5" : "c", scale: hi ? 3 : 2 }, c);
}

/* 행동 카드(골판지 패널). 이름 글자는 DOM(actionCard.nameText 자리). stars 1~3 */
function drawActionCard(faceState, stars, ctx) {
  var c = _ctx(ctx), a = ART_LAYOUT.actionCard, f = a.face, st = a.stars;
  _artPanel(c, a.x, a.y, a.w, a.h);
  _rect(c, "0", f.x - 1, f.y - 1, f.w + 2, f.h + 2); _rect(c, "a", f.x, f.y, f.w, f.h);
  _artPortrait(c, "hero", faceState || "brave", f.x, f.y, f.w);
  for (var i = 0; i < 3; i++) {                                // 별 3개(코드로 그림 — 옛 별 스프라이트는 새 45개 목록 밖)
    var on = i < (stars || 1);
    _artStar(c, st.x + 10 + i * 22, st.y + (st.h >> 1), 5, on ? "5" : "f", "0");
  }
}
/* 초상: portrait_<char>_<state>가 있으면 그것, 없으면 옛 몸 그림 머리(16×16)를 정수 배율로(자리 표시) */
function _artPortrait(c, char, state, x, y, size) {
  var pid = "portrait_" + char + "_" + state, px = SPRITES[pid] ? _artFrameCanvas(pid, 0) : null;   // 아직 없는 새 그림은 조용히 자리 표시로
  if (px) { c.drawImage(px, x, y); return; }
  var s = Math.max(1, Math.floor((size || 16) / 16));
  var cv = _artFrameCanvas("hero_body", 0), fc = _artFrameCanvas("face_" + char + "_" + state, 0);
  if (cv) { c.drawImage(cv, 4, 1, 16, 16, x, y, 16 * s, 16 * s); if (fc) c.drawImage(fc, 4, 1, 16, 16, x, y, 16 * s, 16 * s); }
}

/* 파티 공유 HP(왼쪽 위). 숫자는 그리지 않는다(진행 표시는 DOM) */
function drawHpBar(hp, max, beat, ctx) {
  var c = _ctx(ctx), b = ART_LAYOUT.hpParty;
  _artHp(c, b.x, b.y, b.w, b.h, max ? hp / max : 0);
}

/* 적 HP(오른쪽 위, 62px) + 왼쪽 적 표식(hpEnemy.badge, task#313 결함7 — 바로 아래 행동 카드의 용사 초상과 구분).
   막대 = 빨강 가시 틀(파티 HP는 골판지 틀). 표식 = 빨강 꼬리표 + 뿔 2개 + 적 초상 14px(portrait_t1/t2를 1/4로, 2단계면 smugLv2).
   opts(선택): {portrait:'portrait_t1', panic, card:false, headMark:false} — portrait 없으면 이번 화면에서 drawEnemy가 그린 적의 초상(panic도 그 적 상태), 그것도 없으면 적 아이콘.
   task#313 결함7 재작업: 적 초상 카드(enemyCard, 오른쪽 위)와 적 머리 표식(enemyHeadMark)도 여기서 함께 그린다(기술 연결 변경 없이 보이게).
   이름은 DOM(enemyName 자리). transformAt 지점에 금색 눈금(1단계일 때) */
var _artLastEnemyPortrait = null, _artTransformActive = false, _artLastEnemyPanic = false;   // 이번 화면에서 그린 적 초상 · 변신 연출 중인지(drawEnemy/drawTransformFx가 매 화면 정함)
function drawEnemyPanel(hp, max, transformAt, stage, ctx, opts) {
  var c = _ctx(ctx), b = ART_LAYOUT.hpEnemy, U = ART_UI; opts = opts || {};
  var inner = _artHp(c, b.x, b.y, b.w, b.h, max ? hp / max : 0, true);
  if (transformAt && stage < 2) {
    var tx = inner.x + Math.round(inner.w * transformAt);
    _uR(c, U.gold, tx, b.y, 1, b.h); _uP(c, U.paperLight, tx, b.y);
  }
  var g = b.badge;
  if (!g) return;
  var gx = g.x, gy = g.y, gw = g.w, gh = g.h - 2;                           // 꼬리표 몸(18×18) + 아래 뾰족 끝 2px
  _uP(c, U.ink, gx + 2, gy - 2); _uR(c, U.ink, gx + 1, gy - 1, 3, 1); _uP(c, U.red1, gx + 2, gy - 1);          // 뿔 2개
  _uP(c, U.ink, gx + gw - 3, gy - 2); _uR(c, U.ink, gx + gw - 4, gy - 1, 3, 1); _uP(c, U.red1, gx + gw - 3, gy - 1);
  _uR(c, U.ink, gx, gy, gw, gh); _uR(c, U.red0, gx + 1, gy + 1, gw - 2, gh - 2); _uR(c, U.red1, gx + 1, gy + 1, gw - 2, 1);
  _uR(c, U.ink, gx + 4, gy + gh, gw - 8, 1); _uR(c, U.ink, gx + (gw >> 1) - 1, gy + gh + 1, 2, 1);           // 아래 뾰족
  _uR(c, U.ink, gx + gw, b.y + (b.h >> 1) - 1, b.x - gx - gw, 2);                // 막대와 잇는 1줄
  var pid = opts.portrait || _artLastEnemyPortrait, ps = pid && SPRITES[pid], px = gx + 2, py = gy + 2, n = Math.min(gw - 4, gh - 4);
  _uR(c, U.night1, px, py, n, n);
  var panic = opts.panic !== undefined ? opts.panic : _artLastEnemyPanic;
  var fr = _artEnemyPortraitFrame(ps, stage, panic), cv = ps ? _artFrameCanvas(pid, fr) : null;
  if (cv) c.drawImage(cv, 0, 0, ps.w, ps.h, px, py, n, n);
  else _artIcon(c, "enemy", px + 1, py);
  if (opts.card !== false) drawEnemyCard(pid, stage, panic, c);              // 적 초상 카드(오른쪽 위, 결함7 재작업)
  if (opts.headMark !== false && !_artTransformActive && !_artEntranceHide) drawEnemyHeadMark(c);   // 변신·등장 걷기 중엔 안 그림      // 적 머리 표식(변신 중엔 적이 숨어 안 그림)
}
function _artEnemyPortraitFrame(ps, stage, panic) {
  var an = (ps && ps.anims) || {};
  if (panic) return stage >= 2 && an.panicLv2 ? an.panicLv2[0] : (an.panic ? an.panic[0] : 0);
  return stage >= 2 && an.smugLv2 ? an.smugLv2[0] : (an.smug ? an.smug[0] : 0);
}
/* 적 초상 카드(ART_LAYOUT.enemyCard, task#313 결함7 재작업): 예전 행동 카드 자리(오른쪽 위)에 적 초상 56px 1배.
   골판지 패널 + 윗변 빨강 가시 띠 + 양쪽 뿔 — 적 HP 표식과 같은 '적 표시'. 용사 초상 행동 카드는 왼쪽(파티 쪽)으로 옮겼다.
   pid 없으면 이번 화면의 적(drawEnemy) 초상, 그것도 없으면 적 아이콘 */
function drawEnemyCard(pid, stage, panic, ctx) {
  var c = _ctx(ctx), E = ART_LAYOUT.enemyCard, U = ART_UI;
  if (!E) return null;
  var f = E.face; pid = pid || _artLastEnemyPortrait;
  _artPanel(c, E.x, E.y, E.w, E.h);
  _uR(c, U.ink, E.x + 6, E.y - 1, E.w - 12, 3); _uR(c, U.red0, E.x + 7, E.y, E.w - 14, 1);       // 윗변 빨강 띠
  for (var sx = E.x + 9; sx < E.x + E.w - 8; sx += 6) { _uR(c, U.ink, sx - 1, E.y - 2, 3, 1); _uP(c, U.ink, sx, E.y - 3); _uP(c, U.red1, sx, E.y - 2); }   // 가시
  [E.x + 3, E.x + E.w - 6].forEach(function (hx) { _uR(c, U.ink, hx, E.y - 4, 3, 5); _uP(c, U.red1, hx + 1, E.y - 3); _uR(c, U.red0, hx + 1, E.y - 2, 1, 2); });   // 뿔
  _uR(c, U.ink, f.x - 1, f.y - 1, f.w + 2, f.h + 2); _uR(c, U.red0, f.x, f.y, f.w, f.h);
  var ps = pid && SPRITES[pid], cv = ps ? _artFrameCanvas(pid, _artEnemyPortraitFrame(ps, stage, panic)) : null;
  if (cv) c.drawImage(cv, 0, 0, ps.w, ps.h, f.x, f.y, f.w, f.h);
  else _artIcon(c, "enemy", f.x + (f.w >> 1) - 6, f.y + (f.h >> 1) - 7);
  return { x: E.x, y: E.y, w: E.w, h: E.h };
}
/* 적 머리 표식(ART_LAYOUT.enemyHeadMark): 적 이름판 아래 가운데에 매단 빨강 ▼(진한 윤곽). 13×8 */
function drawEnemyHeadMark(ctx) {
  var c = _ctx(ctx), M = ART_LAYOUT.enemyHeadMark, U = ART_UI;
  if (!M) return null;
  for (var r = 0; r < M.h; r++) {
    var hw = Math.max(0, (M.w >> 1) - Math.round(r * (M.w >> 1) / (M.h - 1))), x0 = M.x + (M.w >> 1) - hw, w = 2 * hw + 1;
    _uR(c, U.ink, x0, M.y + r, w, 1);
    if (r < M.h - 2 && w > 2) _uR(c, r === 0 ? U.red1 : U.hp, x0 + 1, M.y + r, w - 2, 1);
  }
  return { x: M.x, y: M.y, w: M.w, h: M.h };
}

/* 턴 띠. entries: [{who:'hero'|'mage'|'healer'|'enemy', face, portrait?, panic?}], current = 지금 차례 번호.
   적 칸에 portrait('portrait_t1'·'portrait_t2')가 있고 그 스프라이트가 있으면 초상을, 없으면 아이콘을 그린다(panic이면 당황 프레임) */
function drawTurnList(entries, current, beat, ctx) {
  var c = _ctx(ctx), U = ART_UI, t = ART_LAYOUT.turn, x = t.x, y = t.y + 7, cell = 22, gap = 7, cnt = entries.length, out = [];
  if (!cnt) return out;
  var bw = cnt * cell + (cnt - 1) * gap + 8;
  var band = _artCardboard(c, x, y + 3, bw, cell + 2, 3);
  _uR(c, U.woodLight, band.x, band.y, band.w, band.h);
  for (var sx = band.x + 1; sx < band.x + band.w; sx += 3) _uR(c, U.woodMid, sx, band.y, 1, band.h);
  for (var i = 0; i < cnt; i++) {
    var on = i === current, who = entries[i].who || "enemy", cx = x + 4 + i * (cell + gap), cy = y + 3 + (on ? -3 : 1);
    if (i > 0) { var ax = cx - gap + 2, ay = y + 4 + (cell >> 1) - 2; _uP(c, U.ink, ax, ay); _uP(c, U.ink, ax + 1, ay + 1); _uP(c, U.ink, ax + 2, ay + 2); _uP(c, U.ink, ax + 1, ay + 3); _uP(c, U.ink, ax, ay + 4); }
    if (on) {
      _uR(c, U.ink, cx - 1, cy - 1, cell + 2, cell + 3); _uR(c, U.gold, cx, cy, cell, cell);
      _uR(c, U.paperLight, cx, cy, cell, 1); _uR(c, U.paperLight, cx, cy, 1, cell);
      _uR(c, U.fire2, cx, cy + cell - 1, cell, 1); _uR(c, U.fire2, cx + cell - 1, cy, 1, cell);
      _uR(c, U.ink, cx + 2, cy + 2, cell - 4, cell - 4); _uR(c, U.night2, cx + 3, cy + 3, cell - 6, cell - 6);
      var tx = cx + (cell >> 1) - 3, ty = cy - 6, blink = beat && beat.beatPhase < 0.5 ? 0 : 1;
      _uR(c, U.ink, tx - 1, ty - 1 + blink, 8, 1); _uR(c, U.gold, tx - 1, ty + blink, 8, 1); _uR(c, U.fire2, tx, ty + 1 + blink, 6, 1);
      _uR(c, U.fire2, tx + 1, ty + 2 + blink, 4, 1); _uR(c, U.ink, tx + 1, ty + 3 + blink, 4, 1);
    } else {
      var pc = _ART_ROLE_PAPER[who] || _ART_ROLE_PAPER.enemy;
      _uR(c, U.ink, cx, cy, cell, cell); _uR(c, pc[0], cx + 1, cy + 1, cell - 2, cell - 2); _uR(c, pc[1], cx + 1, cy + 1, cell - 2, 1);
      _uR(c, U.ink, cx + 3, cy + 3, cell - 6, cell - 6); _uR(c, U.night1, cx + 4, cy + 4, cell - 8, cell - 8);
    }
    var pid = entries[i].portrait, ps = pid && SPRITES[pid];
    if (ps && who === "enemy") {                                // 적 칸: 초상(56 → 14, 정수 1/4)
      var pa = ps.anims && entries[i].panic && ps.anims.panic ? ps.anims.panic[0] : (ps.anims && ps.anims.smug ? ps.anims.smug[0] : 0);
      var pcv = _artFrameCanvas(pid, pa), inner = cell - 8;
      if (pcv) c.drawImage(pcv, 0, 0, ps.w, ps.h, cx + 4, cy + 4, inner, inner);
      else _artIcon(c, who, cx + 5, cy + 4);
    } else _artIcon(c, who, cx + 5, cy + 4);
    out.push({ x: cx, y: cy, w: cell, h: cell, who: who, current: on });
  }
  return out;
}

/* 용사. pose: 'idle'|'attack'|'hurt'|'arms'|'walk1'|'walk2'|'walk'|'fall'|'slip'|'gulp'|'potion'|'cough'|'helmetFlip'
   opts(선택): {startBeat, flip}. 포즈 → [id, anims 이름](ART_HERO_ANIMS). 그 그림이 없으면 그리지 않는다 */
var ART_HERO_ANIMS = { idle: ["hero_body", "idle"], attack: ["hero_body", "attack"], hurt: ["hero_body", "hurt"],
  walk: ["hero_move", "walk"], walk1: ["hero_move", "walk"], walk2: ["hero_move", "walk"], slip: ["hero_move", "slip"], fall: ["hero_move", "fall"],
  gulp: ["hero_camp", "potion"], potion: ["hero_camp", "potion"], cough: ["hero_camp", "cough"],
  arms: ["hero_armor", "arms"], helmetFlip: ["hero_armor", "helmetFlip"] };
function drawHero(x, y, pose, faceState, beat, ctx, opts) {
  var c = _ctx(ctx); opts = opts || {};
  var na = ART_HERO_ANIMS[pose] || ART_HERO_ANIMS.idle, ns = SPRITES[na[0]];
  var fs = pose === "hurt" ? "wince" : (faceState || "brave");
  if (ns && ns.anims && ns.anims[na[1]]) {                      // 새 그림: anims + faceBox
    var ev = ["idle", "walk", "potion"].indexOf(na[1]) < 0;
    var k = _artAnimIndex(ns, na[1], beat, ev ? opts.startBeat : undefined);
    drawSprite(na[0], x, y, { frame: ns.anims[na[1]][k], flip: opts.flip }, c);
    drawFace("hero", fs, x, y, { body: na[0], anim: na[1], flip: opts.flip }, c);
    return;
  }
}

/* 몬스터. layers: DATA_ACT1.enemies[id].spriteLayers — 단계별 전신 ["t1_lv1","t1_lv2"]. SPRITES에 없는 id(옛 레이어 형식의 공통 몸 등)는 건너뛴다
   stage 1|2, pose 'idle'|'attack'|'hurt'|'defeated', opts {x, y, alpha, smirk, panic, startBeat}
   새 그림: 적은 faceBox·얼굴 레이어가 없다. 기본(웃음) = 그 포즈 그림 그대로, opts.panic = true면 'panic' anims(몸 전체)를 그린다 */
function drawEnemy(layers, stage, pose, beat, opts, ctx) {
  var c = _ctx(ctx), L = ART_LAYOUT; opts = opts || {};
  if (opts.y === undefined) _artTransformActive = false;
  if (opts.y === undefined) _artEntranceHide = false;                        // 보통 그리기(변신 연출 안에서는 y를 넘김)
  if (opts.y === undefined) _artLastEnemyPanic = !!opts.panic;                   // 적 초상 카드·HP 표식도 당황 얼굴로
  var x = opts.x !== undefined ? opts.x : L.enemy.x, y = opts.y !== undefined ? opts.y : L.enemy.y;
  var full = layers.filter(function (id) { return SPRITES[id] && SPRITES[id].anims; });
  if (layers.length) { var pt = "portrait_" + String(layers[0]).split("_")[0]; if (SPRITES[pt]) _artLastEnemyPortrait = pt; }   // 적 HP 표식용(drawEnemyPanel)
  if (full.length) {                                            // 새 그림: 단계별 전신 1장. 적은 얼굴 레이어 없음
    var id = full[Math.min(full.length - 1, stage >= 2 ? 1 : 0)], s = SPRITES[id];
    var anim = opts.panic && s.anims.panic ? "panic" : (s.anims[pose] ? pose : "idle");   // 당황 = panic anims(몸 전체 그림)
    var k = _artAnimIndex(s, anim, beat, anim === "idle" || anim === "panic" ? undefined : opts.startBeat);
    drawSprite(id, x, y, { frame: s.anims[anim][k], alpha: opts.alpha }, c);
    return;
  }
}

/* 적 등장 연출(task#313 묶음2 최종, 부장 요청 — 전투 등장 2마디 동안 적이 화면에 없던 것).
   enemyId: 't1'·'t2'(→ 1단계 그림 t1_lv1·t2_lv1) 또는 스프라이트 ID 그대로. t = 등장 시작 뒤 지난 박 / 8(2마디, 0~1). beat = 엔진 박(들썩임).
   새 스프라이트 없이 idle 프레임으로 화면 오른쪽 밖(그림 왼끝 x ≥ 660)에서 최종 자리 ART_LAYOUT.enemy(520, 286)까지 걸어 들어온다.
   · [0, 0.85) 걷기: x는 t에 비례(약 28px/박), 박 머리마다 1px 눌림 — 발 줄은 y286 고정(그림을 1px 내리고 286 아래는 잘라냄)
   · t ≥ 0.85 도착: 제자리 + 종이 조각 작은 폭발(12조각, 0.85~1.0 — 윤곽 있는 4×3, 포물선, 반투명 없음)
   이름판·적 머리 표식은 도착 뒤(t ≥ 0.85)에만 — 반환 showName으로 엔진이 이름판(plates.enemyName)을 켠다. drawEnemyPanel도 그 전엔 ▼를 안 그린다.
   타이머·난수 없음(t·박만). 반환 {x, y, arrived, showName, done} — 그 id가 없으면 null */
var ART_ENTRANCE = { bars: 2, arriveAt: 0.85, startX: 660, bits: 12 };
var _artEntranceHide = false;
function drawEnemyEntrance(enemyId, t, beat, ctx, opts) {
  var c = _ctx(ctx), L = ART_LAYOUT, E = ART_ENTRANCE; opts = opts || {};
  var id = SPRITES[enemyId] ? enemyId : String(enemyId) + "_lv1", s = SPRITES[id];
  if (!s || !s.anims) return null;
  var pt = "portrait_" + String(id).split("_")[0]; if (SPRITES[pt]) _artLastEnemyPortrait = pt;
  _artTransformActive = false; _artLastEnemyPanic = false;
  var tt = Math.max(0, Math.min(1, t || 0)), endX = opts.x !== undefined ? opts.x : L.enemy.x, footY = L.enemy.y;
  var startX = E.startX + s.anchor.x, arrived = tt >= E.arriveAt;
  var x = arrived ? endX : Math.round(startX + (endX - startX) * (tt / E.arriveAt));
  var press = !arrived && beat && !beat.paused && beat.beatPhase < 0.15 ? 1 : 0;
  _artEntranceHide = !arrived;
  var an = s.anims.idle || [0], k = beat ? (((beat.beatIndex % an.length) + an.length) % an.length) : 0;
  c.save(); c.beginPath(); c.rect(0, 0, L.logical.w, footY + 1); c.clip();               // 발 줄(y286) 아래는 잘라 눌림에도 발이 286에 머문다
  drawSprite(id, x, footY + press, { frame: an[arrived ? 0 : k] }, c);
  c.restore();
  if (arrived && tt < 1) {                                                              // 도착 종이 조각 작은 폭발
    var p = (tt - E.arriveAt) / (1 - E.arriveAt), pe = 1 - (1 - p) * (1 - p), ox = endX, oy = footY - Math.round(s.h * 0.45);
    for (var j = 0; j < E.bits; j++) {
      if (p > 0.75 + (j % 3) * 0.1) continue;
      var a = -Math.PI * (0.05 + 0.9 * j / (E.bits - 1)), sp = 30 + ((j * 7) % 4) * 8;
      var fx = Math.round(ox + Math.cos(a) * sp * pe), fy = Math.round(oy + Math.sin(a) * sp * pe + 40 * p * p);
      if (fy > L.floorY - 3 || fx > L.logical.w - 4) continue;
      _artBit(c, fx, fy, ART_TF_BITS[j % ART_TF_BITS.length], (j + Math.floor(tt * 40)) % 2, true);
    }
  }
  return { x: x, y: footY, arrived: arrived, showName: arrived, done: tt >= 1 };
}

/* 변신 연출(task#313 결함C: 10박 = 110 BPM에서 약 5.45초, ART_LAYOUT.transform.beats). t = 변신 시작 뒤 지난 박 / beats(0~1).
   시간은 t(박 진행률)만 쓴다 — 타이머·난수 없음. beats가 10이 아니면 같은 순서를 비례로 늘이고 줄인다. 순서(10박 기준, 박):
   0~1 수풀 판 오른쪽에서 들어옴 · 1~2 적 숨음(가라앉음, 판 살짝 흔들림) · 2~6 판 크게 흔들림(박마다 ±3→0px, 박 머리 2px 들썩) + 종이 조각 퐁(박마다 3개)
   · 4.5~5.5 옷가지 튀어 오름 · 6 판 쾅(4px 들썩) + 금색 반짝 · 6~8 종이 조각 폭발(24개, 윤곽 있는 4×3, 포물선 — burst 칸) · 6.5~7.5 2단계 적 올라옴 · 8~10 판 나감.
   opts(선택): {layers} 주면 숨는 적(1단계)·나오는 적(2단계)도 그린다 */
var ART_TF_SHAKE = [3, -3, 2, -2, 1, -1, 0, 0];
var ART_TF_BITS = [17, 18, 53, 23, 35, 32, 27, 13];   // 종이 조각 색(옛 56색 UI 인덱스): 종이·밝은 종이·금색·빨강·초록·하늘·보라·골판지
function drawTransformFx(t, beat, ctx, opts) {
  var c = _ctx(ctx), T = ART_LAYOUT.transform, bp = T.bushPanel, L = ART_LAYOUT, U = ART_UI; opts = opts || {};
  _artTransformActive = true;
  var tt = Math.max(0, Math.min(1, t || 0)), q = tt * 10;   // q = 10박 기준 박 시계(beats가 달라도 같은 순서를 비례로)
  var slide = q < 1 ? Math.round((1 - q) * 200) : (q >= 8 ? Math.round((q - 8) / 2 * 200) : 0);
  if (opts.layers && (q < 2 || q >= 6.5)) {
    var sink = q < 1 ? 0 : (q < 2 ? Math.round((q - 1) * 110) : (q < 7.5 ? Math.round((7.5 - q) * 110) : 0));
    c.save(); c.beginPath(); c.rect(0, 0, L.logical.w, L.floorY); c.clip();
    drawEnemy(opts.layers, q < 5 ? 1 : 2, "idle", beat, { y: L.enemy.y + sink }, c);
    c.restore();
  }
  var bi = Math.floor(q), ph = q - bi, dir = bi % 2 ? -1 : 1, shake = 0, hop = 0;
  if (q >= 1 && q < 2) shake = ph < 0.25 ? dir : 0;                                     // 숨는 동안 살짝
  else if (q >= 2 && q < 6) { shake = ART_TF_SHAKE[Math.min(7, Math.floor(ph * 8))] * dir; hop = ph < 0.125 ? -2 : (ph < 0.25 ? -1 : 0); }
  else if (q >= 6 && q < 6.5) { shake = ART_TF_SHAKE[Math.min(7, Math.floor((q - 6) * 16))]; hop = q < 6.125 ? -4 : (q < 6.25 ? -2 : 0); }
  var px = bp.x + slide + shake, by = bp.y + hop, cx = px + (bp.w >> 1), k, j;
  var bs = SPRITES.prop_bush_panel, top0 = bs && bs.w > 64 ? bp.y + bp.h - bs.h + _artOpaqueTop("prop_bush_panel") : bp.y + 4;   // 수풀 그림 실제 윗변(투명 줄 뺌)
  if (bs && bs.w > 64) drawSprite("prop_bush_panel", cx, by + bp.h, null, c);
  else _artBushPlaceholder(c, px, by, bp.w, bp.h);
  if (q >= 2 && q < 6 && ph < 0.6) {                                                    // 종이 조각 퐁: 박마다 3개, 수풀 윗변에서 솟았다 떨어짐
    var pp = ph / 0.6;
    for (j = 0; j < 3; j++) {
      var bx = px + 24 + ((bi * 37 + j * 41) % 80), hh = 14 + ((bi + j) % 3) * 5, dx = (((bi * 13 + j * 29) % 7) - 3) * pp;
      _artBit(c, Math.round(bx + dx * 3), Math.round(top0 + hop + 4 - hh * Math.sin(pp * Math.PI) + pp * 6), ART_TF_BITS[(bi * 3 + j) % ART_TF_BITS.length], (bi + j + Math.floor(pp * 4)) % 2, false);
    }
  }
  if (q >= 4.5 && q < 5.5) {                                                            // 옷가지 하나가 튀어 오름(최고점 = clothesPop.y)
    var cp = T.clothesPop, cph = q - 4.5, top = Math.round(top0 - (top0 - cp.y) * Math.sin(cph * Math.PI));
    if (SPRITES.prop_clothes_pop && SPRITES.prop_clothes_pop.anims) drawSprite("prop_clothes_pop", cp.x + (cp.w >> 1), top + cp.h, { frame: cph < 0.5 ? 0 : 1 }, c);
    else drawSprite("mg_helmet", cp.x + (cp.w >> 1), top + cp.h, { scale: 3 }, c);
  }
  if (q >= 6 && q < 8) {                                                                // 종이 조각 폭발(24개): 수풀 윗변 가운데에서 부채꼴로 퍼졌다 떨어짐
    var p = (q - 6) / 2, pe = 1 - (1 - p) * (1 - p), ox = bp.x + (bp.w >> 1), oy = top0 + 2;
    if (q < 6.25) _artStar(c, ox, oy - 8, q < 6.125 ? 14 : 9, "5", "0");              // 쾅 반짝(금색 별, 반 박)
    for (k = 0; k < 24; k++) {
      if (p > 0.7 + (k % 4) * 0.08) continue;                                           // 조각마다 사라지는 때가 다름(반투명 없음)
      var a = -Math.PI * (0.06 + 0.88 * k / 23), sp = 36 + ((k * 7) % 5) * 8;
      var fx = Math.round(ox + Math.cos(a) * sp * pe), fy = Math.round(oy + Math.sin(a) * sp * pe + 50 * p * p);
      if (fy > L.floorY - 3) continue;
      _artBit(c, fx, fy, ART_TF_BITS[k % ART_TF_BITS.length], (k + Math.floor(q * 4)) % 2, true);
    }
  }
}
/* 그 스프라이트 0번 프레임에서 처음으로 칠한 화소가 있는 행(위 투명 줄 수). 한 번만 센다 */
var _artTopCache = {};
function _artOpaqueTop(id) {
  if (_artTopCache.hasOwnProperty(id)) return _artTopCache[id];
  var d = _artRows(id), t = 0;
  if (d) { for (t = 0; t < d.h; t++) if (/[^.]/.test(d.frames[0][t])) break; }
  return (_artTopCache[id] = d && t < d.h ? t : 0);
}
/* 종이 조각 1개: 퐁 = 3×2/2×3 + 아래 1px 윤곽 그림자, 폭발(big) = 4×3/3×4 + 1px 윤곽 테두리(밝은 하늘·어두운 숲 둘 다에서 보이게). col = 옛 56색 UI 인덱스 */
function _artBit(c, x, y, col, tall, big) {
  var w = (tall ? 2 : 3) + (big ? 1 : 0), h = (tall ? 3 : 2) + (big ? 1 : 0);
  if (big) { _uR(c, ART_UI.ink, x - 1, y - 1, w + 2, h + 2); _uR(c, col, x, y, w, h); _uR(c, ART_UI.paperLight, x, y, 1, 1); return; }
  _uR(c, ART_UI.ink, x, y + h, w, 1); _uR(c, col, x, y, w, h);
}
function _artBushPlaceholder(c, x, y, w, h) {   // 자리 표시: 초록 칠한 골판지 판 + 받침대 + 테이프
  var U = ART_UI;
  _uR(c, U.ink, x, y + 14, w, h - 22);
  for (var b = 0; b < 4; b++) { var bx = x + 6 + b * 30; _uR(c, U.ink, bx - 1, y + 3, 32, 16); _uR(c, 36, bx, y + 4, 30, 14); }
  _uR(c, 36, x + 1, y + 15, w - 2, h - 24); _uR(c, 35, x + 1, y + h - 14, w - 2, 4);
  for (var s = x + 8; s < x + w - 8; s += 12) _uP(c, 37, s, y + 24 + (s % 3) * 6);
  _uR(c, U.ink, x + 18, y + h - 9, 6, 9); _uR(c, U.wood, x + 19, y + h - 8, 4, 8);
  _uR(c, U.ink, x + w - 24, y + h - 9, 6, 9); _uR(c, U.wood, x + w - 23, y + h - 8, 4, 8);
  _artTape(c, x + 10, y + 18, 10, -1);
}

/* 효과 1회 재생: id의 anims.play를 계약 5장 이벤트식으로(k = clamp(floor((beatIndex+beatPhase−startBeat)×2), 0, 끝)).
   (x, y) = 효과 anchor(가운데). 끝 프레임을 지나 1박이 더 가면 그리지 않는다. 그 id가 없거나 anims가 없으면 false */
function drawFx(id, x, y, beat, startBeat, ctx) {
  var c = _ctx(ctx), s = SPRITES[id];
  if (!s || !s.anims || !s.anims.play || !beat || startBeat === undefined || startBeat === null) return false;
  var age = beat.beatIndex + beat.beatPhase - startBeat;
  if (age < 0 || age > s.anims.play.length / 2 + 1) return false;
  return drawSprite(id, x, y, { frame: _artAnimFrame(s, "play", beat, startBeat, 0) }, c);
}

/* 나무 판 휘청(11-3 #5): (x, y) = 판 anchor(바닥 가운데). t = 그 대사 줄이 시작된 뒤 지난 박(0~2).
   반 박마다 x 오프셋 −2 → −1 → +1 → 0, 2박 뒤에는 제자리. prop_tree_panel이 없으면 옛 나무 그림 4배로 자리 표시 */
var ART_TREE_WOBBLE = [-2, -1, 1, 0];
function drawTreePanel(x, y, t, beat, ctx) {
  var c = _ctx(ctx), k = Math.floor((t || 0) * 2);
  var dx = k >= 0 && k < ART_TREE_WOBBLE.length ? ART_TREE_WOBBLE[k] : 0;
  if (SPRITES.prop_tree_panel) drawSprite("prop_tree_panel", x + dx, y, null, c);
  return dx;
}

/* ---- 타격 효과(task#313 묶음3 — 기술 core/06b-hit-effects.js·08-layout640.js가 부르는 계약 그대로) ----
   drawHitFx(grade, x, y, age, ctx): 판정 1개의 종이 효과. grade 'perfect'|'good'|'miss'(막기 실패 등), (x, y) = 맞은 자리(엔진: 적 머리 위·용사 머리 위),
     age = 지난 박(엔진이 포즈 정지 동안은 0으로 묶음), 0.5박 뒤 사라짐. 같은 화면 최대 4개(엔진이 자름). 그렸으면 true.
     perfect = 금색 종이 별 쾅(반지름 26 = 2배) + 충격 고리(퍼짐) + 짧은 빛줄 8 + 종이 조각 8(멀리) · good = 흰 종이 별(14 = 1.5배) + 조각 3 · miss = 회색 구겨진 종이 + 조각 2(아래로 떨어짐).
   drawDamageNumber(n, x, y, age, ctx, opts): 피해·회복 숫자(도트 글자 9×10, 진한 윤곽). age 0~1박: 0~0.12 크게(3배) 튀어나옴 → 2배로 1/3박 동안 12px 올라감. 숫자 아래끝 = 맞은 자리 22px 위(종이 별과 안 겹침) → 0.85박부터 깜빡이며 사라짐(반투명 없음).
     숫자 색(아트팀장 결정): 적에게 준 피해(x ≥ 320) PERFECT 금색 X · GOOD 흰색 9(opts {grade:'perfect'|'good'}, 없으면 금색) · 파티 피해(x < 320) HP 빨강 Z ·
     회복 opts {heal:true} 초록 m(민트는 판정선 색이라 레인 옆에서 헷갈려 안 씀). 자리(x 320)로 가르고 opts {hurt:true|false}로 덮어쓸 수 있다. 같은 화면 최대 3개(엔진이 자름). 반환 {x,y,w,h} 또는 null
   artShakeOffset(p, max): 장면 층 흔들림 {dx, dy}. p = 맞은 뒤 지난 박. 110 BPM 기준 100ms(0.183박) 동안 [3,−2,1,−1,0]×(max/3) 가로 + 첫 칸 세로 −1·+1, 그 뒤 0.
     UI는 흔들지 않는다(엔진이 장면 층에만 더함). 정수 px, |값| ≤ max ≤ 3.
   모두 t·박만 쓰고 타이머·난수 없음. 스프라이트 ID 추가 없음(코드 도형 + 62색) */
var ART_HIT = { life: 0.5, numberLife: 1, shakeBeats: 0.1 / (60 / 110), shakeX: [3, -2, 1, -1, 0], shakeY: [-1, 1, 0, 0, 0],
  perfect: { star: "5", line: "0", r: 26, bits: 8, rays: true, ring: true, far: 2.2, fall: 0 },   // 부장: PERFECT 충격 고리 · 별 2배(13→26) · 조각 8개 멀리
  good:    { star: "c", line: "0", r: 14, bits: 3, rays: false, far: 1.3, fall: 0 },             // 부장: GOOD 1.5배(9→14)
  miss:    { star: "e", line: "0", r: 7,  bits: 2, rays: false, fall: 1 } };
var ART_HIT_BITS = [53, 17, 23, 18, 53, 13, 23, 17];   // 종이 조각 색(옛 56색 UI 인덱스): 금색·종이·빨강·밝은 종이·골판지
function drawHitFx(grade, x, y, age, ctx) {
  var c = _ctx(ctx), H = ART_HIT, S = H[grade] || H.good, a = age || 0;
  if (a < 0 || a > H.life) return false;
  var p = a / H.life, cx = Math.round(x), cy = Math.round(y), k;
  if (p < 0.4) {                                                       // 종이 별 쾅: 처음 크게 → 줄어듦(정수 반지름 3단)
    var r = p < 0.12 ? S.r : (p < 0.25 ? Math.round(S.r * 0.75) : Math.round(S.r * 0.5));
    if (grade === "miss") {                                            // 구겨진 종이: 별 대신 찌그러진 덩어리 + 주름 선
      _rect(c, S.line, cx - r - 1, cy - r + 1, 2 * r + 3, 2 * r - 1); _rect(c, S.star, cx - r, cy - r + 2, 2 * r + 1, 2 * r - 3);
      _rect(c, S.line, cx - (r >> 1), cy - 1, r, 1); _rect(c, S.line, cx, cy - (r >> 1), 1, r >> 1);
    } else _artStar(c, cx, cy, r, S.star, S.line);
  }
  if (S.ring && p < 0.36) {                                           // PERFECT 충격 고리: 반지름 r+2 → r+14로 퍼지는 금색 2px 고리 + 바깥 진한 1px(정수 화소, 반투명 없음)
    var rg = S.r + 2 + Math.round(p / 0.36 * 12), ro = rg + 2;
    for (var yy = -ro - 1; yy <= ro + 1; yy++) for (var xx = -ro - 1; xx <= ro + 1; xx++) {
      var d2 = Math.sqrt(xx * xx + yy * yy);
      if (d2 >= rg && d2 < rg + 2) _rect(c, "5", cx + xx, cy + yy, 1, 1);
      else if (d2 >= rg + 2 && d2 < rg + 3) _rect(c, "0", cx + xx, cy + yy, 1, 1);
    }
  }
  if (S.rays && p < 0.24) {                                            // perfect만: 빛줄 8개(1×3, 금색, 윤곽 없이)
    var rr = S.r + 3 + Math.round(p * 20);
    for (k = 0; k < 8; k++) {
      var ang = k * Math.PI / 4, ex = cx + Math.round(Math.cos(ang) * rr), ey = cy + Math.round(Math.sin(ang) * rr);
      _rect(c, "5", ex - (k % 4 === 0 ? 1 : 0), ey - (k % 4 === 2 ? 1 : 0), k % 4 === 0 ? 3 : (k % 4 === 2 ? 1 : 2), k % 4 === 2 ? 3 : (k % 4 === 0 ? 1 : 2));
    }
  }
  for (k = 0; k < S.bits; k++) {                                       // 종이 조각: 대각선 방향으로 튀고 떨어짐
    var dir = [[-1, -1], [1, -1], [-1, 0.4], [1, 0.4], [0, -1.2], [-1.3, -0.3], [1.3, -0.3], [0.5, -1.1]][k], sp = Math.round((10 + (k % 4) * 3 + (k >> 2) * 4) * (S.far || 1)), pe = 1 - (1 - p) * (1 - p);
    var bx = cx + Math.round(dir[0] * sp * pe), by = cy + Math.round(dir[1] * sp * pe * (S.fall ? -0.3 : 1) + (S.fall ? 18 : 10) * p * p);
    if (p > 0.8 + (k % 2) * 0.1) continue;
    _artBit(c, bx, by, ART_HIT_BITS[k], (k + Math.floor(p * 6)) % 2, true);
  }
  return true;
}
function drawDamageNumber(n, x, y, age, ctx, opts) {
  var c = _ctx(ctx), H = ART_HIT, a = age || 0; opts = opts || {};
  if (n === undefined || n === null || a < 0 || a > H.numberLife) return null;
  if (a >= 0.85 && Math.floor(a * 16) % 2 === 1) return null;          // 끝 0.15박: 1/16박마다 깜빡
  var s = String(Math.max(0, Math.round(n))), pop = a < 0.12, scale = pop ? 3 : 2;
  var rise = pop ? 0 : Math.round(Math.min(1, (a - 0.12) * 3) * 12), ty = Math.round(y) - 22 - 10 * scale - rise, col = opts.heal ? "6" : ((opts.hurt !== undefined ? opts.hurt : x < 320) ? "Z" : (opts.grade === "good" ? "c" : "X"));   // 코드 색 이름: 6 = 초록 m, c = 흰 9   // 숫자 아래끝이 맞은 자리 22px 위 — 종이 별(반지름 ≤ 13)과 안 겹침
  [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1]].forEach(function (d) { artGlyphs(s, Math.round(x) + d[0], ty + d[1], { big: true, align: "center", color: "0", scale: scale, shadow: "" }, c); });
  artGlyphs(s, Math.round(x), ty, { big: true, align: "center", color: col, scale: scale, shadow: "" }, c);
  var w = 0; for (var i = 0; i < s.length; i++) w += _glyphW(s.charAt(i), true) * scale;
  return { x: Math.round(x - w / 2) - 1, y: ty - 1, w: w + 2, h: 10 * scale + 2 };
}
/* 적 피격 밀림(task#313 묶음3): 맞은 적을 오른쪽(용사 반대)으로 PERFECT 3px · GOOD 2px 밀었다가 0.25박에 걸쳐 제자리. MISS·음수 나이 0.
   age = 맞은 뒤 지난 박(엔진의 포즈 정지 동안 0 → 가장 멀리 밀린 채 정지). 반환 = drawEnemy opts.x에 더할 정수 dx */
var ART_KNOCK = { perfect: 3, good: 2, back: 0.25 };
function artEnemyKnockback(age, grade) {
  var k = ART_KNOCK[grade] || 0, a = age || 0;
  if (!k || a < 0 || a >= ART_KNOCK.back) return 0;
  return Math.round(k * (1 - a / ART_KNOCK.back));
}
/* 흰 번쩍임(task#313 묶음3): 정확히 1프레임 · 적 실루엣 안만 · 밝기 차 작게(종이색 #fffaf0을 20%만 얹음). MISS는 없음.
   엔진: 맞은 박 hitBeat가 직전 프레임 박 prevBeat와 이번 프레임 박 nowBeat 사이(prev < hit ≤ now)일 때만 참 → 그 프레임 하나에만 drawEnemyHitFlash를 부른다 */
function artHitFlashOn(prevBeat, nowBeat, hitBeat, grade) {
  if (grade === "miss" || prevBeat === undefined || prevBeat === null) return false;
  return prevBeat < hitBeat && hitBeat <= nowBeat;
}
var ART_FLASH = { color: "#fffaf0", amount: 0.2 }, _artFlashCache = {};
function drawEnemyHitFlash(layers, stage, pose, beat, opts, ctx) {   // drawEnemy와 같은 그림·자리(밀림 dx 포함 opts.x) 위에 번쩍임만 덮는다
  var c = _ctx(ctx), L = ART_LAYOUT; opts = opts || {};
  if (typeof document === "undefined" || !document.createElement) return false;
  var full = layers.filter(function (id) { return SPRITES[id] && SPRITES[id].anims; });
  if (!full.length) return false;
  var id = full[Math.min(full.length - 1, stage >= 2 ? 1 : 0)], s = SPRITES[id];
  var anim = opts.panic && s.anims.panic ? "panic" : (s.anims[pose] ? pose : "idle");
  var fr = s.anims[anim][_artAnimIndex(s, anim, beat, anim === "idle" || anim === "panic" ? undefined : opts.startBeat)];
  var key = id + "#" + fr, fc = _artFlashCache[key];
  if (!fc) {
    var src = _artFrameCanvas(id, fr); if (!src) return false;
    fc = document.createElement("canvas"); fc.width = s.w; fc.height = s.h;
    var g = fc.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0);
    g.globalCompositeOperation = "source-atop"; g.globalAlpha = ART_FLASH.amount; g.fillStyle = ART_FLASH.color; g.fillRect(0, 0, s.w, s.h);   // 실루엣 안만
    _artFlashCache[key] = fc;
  }
  var x = opts.x !== undefined ? opts.x : L.enemy.x, y = opts.y !== undefined ? opts.y : L.enemy.y;
  c.drawImage(fc, x - s.anchor.x, y - s.anchor.y);
  return true;
}
function artShakeOffset(p, max) {
  var H = ART_HIT, m = Math.max(0, Math.min(3, max === undefined ? 3 : max));
  if (!(p >= 0) || p >= H.shakeBeats) return { dx: 0, dy: 0 };
  var k = Math.min(4, Math.floor(p / H.shakeBeats * 5));
  return { dx: Math.round(H.shakeX[k] * m / 3), dy: Math.round(H.shakeY[k] * m / 3) };
}

/* ---- 라벨 받침판·일시정지 버튼(task#307) — DOM 글자 뒤에 까는 불투명 종이 판. 스프라이트 없음(코드 도형, 62색 v3 안) ----
   판: 크림 종이 면(#f0e0c3) + 바깥 1px 윤곽(#1e1a2e) + 안쪽 1px 골판지 갈색(#ad7d4e), 네 모서리 1px 깎기, 아래 1px 그림자(윤곽색).
   kind 'tag'(작은 꼬리표) | 'title'(장면 제목) | 'name'(이름 — 왼쪽 위 모서리 테이프 1조각). 글자 여백 좌우 6 · 위아래 3.
   반환 {x,y,w,h, text:{x,y,w,h}, color, contrast}: text = 글자 칸(여백 뺀 안쪽), color = 권장 글자 색(대비 ≥ 4.5:1, label-plates.md 표) */
var ART_PLATE_TEXT = { tag: { color: "#1e1a2e", contrast: 13.0 }, title: { color: "#1e1a2e", contrast: 13.0 }, name: { color: "#7e5733", contrast: 4.9 } };
function _artPlateBody(c, x, y, w, h, line, shadow) {
  var U = ART_UI;
  if (shadow) _uR(c, U.ink, x + 1, y + h, w - 2, shadow);                  // 아래 그림자(모서리 깎은 만큼 안쪽)
  _uR(c, U.ink, x + 1, y, w - 2, h); _uR(c, U.ink, x, y + 1, w, h - 2);     // 바깥 윤곽(모서리 1px 깎기)
  if (line > 1) { _uR(c, U.ink, x + 1, y + 1, w - 2, h - 2); }             // 2px 윤곽(버튼)
  var i = line;
  _uR(c, U.woodMid, x + i, y + i, w - 2 * i, h - 2 * i);                   // 안쪽 1px 골판지 갈색
  _uR(c, U.paper, x + i + 1, y + i + 1, w - 2 * i - 2, h - 2 * i - 2);     // 크림 종이 면
}
function drawLabelPlate(x, y, w, h, kind, ctx) {
  var c = _ctx(ctx), k = ART_PLATE_TEXT[kind] ? kind : "tag", U = ART_UI;
  _artPlateBody(c, x, y, w, h, 1, 1);
  if (k === "name") {                                                       // 모서리 테이프 1조각(왼쪽 위, 판 밖으로 조금)
    _uR(c, U.tapeShade, x - 2, y - 2, 9, 5); _uR(c, U.paperLight, x - 1, y - 1, 7, 3);
  }
  return { x: x, y: y, w: w, h: h, text: { x: x + 6, y: y + 3, w: w - 12, h: h - 6 }, color: ART_PLATE_TEXT[k].color, contrast: ART_PLATE_TEXT[k].contrast };
}
/* 받침판 폭(task#313 결함3): text를 기술 글자 크기 px로 쓸 때 필요한 판 폭(여백 좌우 6 포함, 짝수로 올림).
   글자 폭은 글꼴 측정 없이 표로 넉넉하게 추정(실측 Chrome·Apple SD Gothic Neo보다 8~25% 큼 — 다른 글꼴 대비 여유):
   한글·화살표·기타 0.95em · 영문/숫자/±기호 0.66em · m w M W @ % 0.95em · 좁은 문장부호 0.36em · 공백 0.3em.
   layout640_check.py plate_width()와 같은 표(바꾸면 둘 다) */
var ART_PLATE_NARROW = "!|.,:;'`il·I()[]/", ART_PLATE_WIDE = "mwMW@%";
function artPlateWidth(text, px) {
  var s = String(text === undefined || text === null ? "" : text), em = 0;
  for (var i = 0; i < s.length; i++) {
    var ch = s.charAt(i), o = s.charCodeAt(i);
    em += ch === " " ? 0.3 : ART_PLATE_NARROW.indexOf(ch) >= 0 ? 0.36 : ART_PLATE_WIDE.indexOf(ch) >= 0 ? 0.95 : (o < 0x80 || ch === "−" || ch === "–") ? 0.66 : 0.95;
  }
  var w = Math.ceil(Math.round(em * (px || 16) * 1000) / 1000) + 12;
  return w + (w & 1);
}
/* 설정 값 줄 배치: row = ART_LAYOUT.menus.settings.items[i], values = 값 글자(또는 그 줄에 나올 수 있는 값 목록 — 가장 긴 것으로 폭 고정),
   left/right = 왼쪽·오른쪽 버튼 글자(없으면 그 판 null). 값 판 가운데 = 줄 x + valueArea.dx + w/2 고정(값이 바뀌어도 안 흔들림).
   반환 {value, minus, plus}: 각 {x,y,w,h,kind:'tag',px} — drawLabelPlate로 깔고 그 text 칸에 DOM 글자(px) */
function artSettingValueLayout(row, values, left, right) {
  var V = ART_LAYOUT.menus.settings.valueArea, list = [].concat(values), vw = 0, aw = 0;
  for (var i = 0; i < list.length; i++) vw = Math.max(vw, artPlateWidth(list[i], V.px));
  if (left) aw = Math.max(aw, artPlateWidth(left, V.arrowPx));
  if (right) aw = Math.max(aw, artPlateWidth(right, V.arrowPx));
  var cx = row.x + V.dx + (V.w >> 1), vx = cx - (vw >> 1), y = row.y + V.plateY, h = V.plateH;
  return {
    value: { x: vx, y: y, w: vw, h: h, kind: "tag", px: V.px },
    minus: left ? { x: vx - V.gap - aw, y: y, w: aw, h: h, kind: "tag", px: V.arrowPx } : null,
    plus: right ? { x: vx + vw + V.gap, y: y, w: aw, h: h, kind: "tag", px: V.arrowPx } : null
  };
}
/* 일시정지 버튼: rect {x,y,w,h}(ART_LAYOUT.pauseButton), state 'idle'|'hover'|'pressed'.
   같은 종이 판 + 2px 윤곽 + 아래 2px 그림자, 가운데 '‖' 막대 2개(윤곽색). hover = 금색(UI 예약) 테두리, pressed = 1px 아래 · 그림자 0.
   반환 = 실제 그린 판 사각형(눌림이면 y+1) */
function drawPauseButton(rect, state, ctx) {
  var c = _ctx(ctx), U = ART_UI, r = rect || ART_LAYOUT.pauseButton;
  var down = state === "pressed" ? 1 : 0, x = r.x, y = r.y + down, w = r.w, h = r.h - 2;
  _artPlateBody(c, x, y, w, h, 2, down ? 0 : 2);
  if (state === "hover") {                                                  // 금색 테두리(윤곽 바로 안 1px)
    _uR(c, U.gold, x + 2, y + 2, w - 4, 1); _uR(c, U.gold, x + 2, y + h - 3, w - 4, 1);
    _uR(c, U.gold, x + 2, y + 2, 1, h - 4); _uR(c, U.gold, x + w - 3, y + 2, 1, h - 4);
  }
  var bh = h - 12, bx = x + (w >> 1), by = y + 6;                           // '‖' 막대 2개(3px 폭, 사이 4px)
  _uR(c, U.ink, bx - 5, by, 3, bh); _uR(c, U.ink, bx + 2, by, 3, bh);
  return { x: x, y: y, w: w, h: h };
}

/* 카운트인 큰 숫자(1~4), 가운데 알림 자리 */
function drawCountIn(n, beat, ctx) {
  if (!n) return;
  var c = _ctx(ctx), m = ART_LAYOUT.message;
  var s = beat && beat.beatPhase < 0.3 ? 6 : 5;
  drawNumber(n, m.x + (m.w >> 1), m.y + 4, { align: "center", scale: s, color: "5" }, c);
}

/* 막 표지: 끈에 매단 종이 표지판. 길이는 엔진 timing을 읽는다(task#313 b, 기술팀장 요청):
   timing {inBeats, holdBeats, outBeats}(엔진 actCardTiming의 enterBeats·exitBeats 이름도 받음), 없으면 기본 {2, 4, 2} = 8박(2마디, 사용자 변경 11).
   t = 진행률(경과 박 / 전체 박, 0~1) 또는 엔진 timing 객체 그대로(elapsedBeats·progress가 있으면 그것을 씀).
   [0, in) 입장(위에서 내려옴, 박마다 흔들림) · [in, in+hold) 표시(박마다 ±1px) · [in+hold, 끝] 퇴장(위로).
   글자는 STRINGS ID를 도트 글자로(그릴 수 없으면 false → 엔진 DOM) */
function artBannerTiming(timing) {
  var tm = timing || {}, pick = function (a, b, d) { var v = tm[a] !== undefined ? tm[a] : tm[b]; return typeof v === "number" && v >= 0 ? v : d; };
  var inB = pick("inBeats", "enterBeats", 2), holdB = pick("holdBeats", "holdBeats", 4), outB = pick("outBeats", "exitBeats", 2);
  return { inBeats: inB, holdBeats: holdB, outBeats: outB, totalBeats: inB + holdB + outB };
}
function drawActBanner(stringId, t, beat, ctx, timing) {
  var c = _ctx(ctx), B = ART_LAYOUT.scenes.banner, sg = B.sign, y0 = B.enterFromY, y;
  var obj = t && typeof t === "object" ? t : null, T = artBannerTiming(timing || obj), tot = T.totalBeats || 1;
  var eb = obj && typeof obj.elapsedBeats === "number" ? obj.elapsedBeats : (obj ? (obj.progress || 0) : (t || 0)) * tot;   // 경과 박
  eb = Math.max(0, Math.min(tot, eb));
  var inEnd = T.inBeats, outStart = T.inBeats + T.holdBeats, entering = eb < inEnd;
  if (entering) y = Math.round(y0 + (sg.y - y0) * (eb / inEnd));
  else if (eb < outStart) y = sg.y;
  else y = T.outBeats > 0 ? Math.round(sg.y + (y0 - sg.y) * Math.min(1, (eb - outStart) / T.outBeats)) : y0;
  var sw = beat && !beat.paused ? (beat.beatPhase < 0.5 ? 0 : (entering ? 2 : 1)) * (beat.beatIndex % 2 ? 1 : -1) : 0;
  var x = sg.x + sw;
  B.strings.forEach(function (s0) { if (y > 0) _rect(c, "0", s0.x + sw, 0, 1, y + 4); });
  if (SPRITES.prop_banner_sign && SPRITES.prop_banner_sign.w === sg.w) drawSprite("prop_banner_sign", x + (sg.w >> 1), y + sg.h, null, c);
  else {
    var r = _artCardboard(c, x, y, sg.w, sg.h, 4);
    _uR(c, ART_UI.ink, r.x, r.y, r.w, r.h); _uR(c, ART_UI.paper, r.x + 1, r.y + 1, r.w - 2, r.h - 2);
    _uR(c, ART_UI.paperShade, r.x + 1, r.y + 1, r.w - 2, 1);
    B.strings.forEach(function (s0) { _rect(c, "0", s0.x + sw - 1, y + 5, 3, 3); });
    _artTape(c, x + 8, y + sg.h - 8, 10, 1); _artTape(c, x + sg.w - 9, y + sg.h - 8, 10, -1);
  }
  var tx = B.signText;
  return artText(stringId, tx.x + (tx.w >> 1) + sw, tx.y + (y - sg.y) + 8, { big: true, align: "center", color: "0", shadow: "", scale: 2 }, c);
}

/* 저장 표시. kind 'small': 중간 저장 — fx_bits 1박(t = 그 박 진행 0~1) | 'stamp': 막 끝 — 종이 별 1마디(t = 0~1, 2박째 쾅) */
function drawSaveMark(kind, t, beat, ctx) {
  var c = _ctx(ctx), tt = Math.max(0, Math.min(1, t || 0));
  if (kind === "small") {
    if (t > 1) return;
    var r = ART_LAYOUT.saveSmall, cx = r.x + (r.w >> 1), cy = r.y + (r.h >> 1);
    if (SPRITES.fx_bits && SPRITES.fx_bits.anims) { var fs = SPRITES.fx_bits; drawSprite("fx_bits", cx, cy + (fs.h >> 1), { frame: fs.anims.play[Math.min(fs.anims.play.length - 1, Math.floor(tt * fs.anims.play.length))] }, c); return; }
    var k = Math.floor(tt * 4), arm = [1, 3, 2, 1][Math.min(3, k)];   // 자리 표시: 금색 반짝(커졌다 작아짐)
    _rect(c, "5", cx - arm, cy, arm * 2 + 1, 1); _rect(c, "5", cx, cy - arm, 1, arm * 2 + 1); _rect(c, "c", cx, cy, 1, 1);
    return;
  }
  var S = ART_LAYOUT.scenes.save, st = S.star, y0 = -st.h, stamped = tt >= 0.5;
  var lift = tt >= 0.5 && tt < 0.625 ? Math.round((tt - 0.5) / 0.125 * 8) : (tt >= 0.625 ? 8 : 0);
  var y = tt < 0.5 ? Math.round(y0 + (st.y - y0) * (tt * 2)) : st.y - lift;
  var shake = tt >= 0.5 && tt < 0.5625 ? 1 : 0;
  if (stamped) {                                                // 도장 자국(별 자리)
    if (SPRITES.prop_save_stamp && SPRITES.prop_save_stamp.w > 24) drawSprite("prop_save_stamp", st.x + (st.w >> 1), st.y + st.h - 8, null, c);
    else _artStar(c, st.x + (st.w >> 1), st.y + (st.h >> 1) + 4, 20, "3", null);
  }
  _rect(c, "0", S.string.x, 0, 1, Math.max(0, y + 6));
  if (SPRITES.prop_save_star && SPRITES.prop_save_star.anims) drawSprite("prop_save_star", st.x + (st.w >> 1) + shake, y + st.h, { frame: stamped ? 1 : 0 }, c);
  else _artStar(c, st.x + (st.w >> 1) + shake, y + (st.h >> 1), 28, "5", "0");
}
function _artStar(c, cx, cy, r, fill, line) {   // 자리 표시 별: 꼭짓점 10개 다각형 안의 화소를 채움(정수 화소, 반투명 없음)
  var v = [];
  for (var k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r; v.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); }
  function inside(px, py) {
    var on = false;
    for (var i = 0, j = v.length - 1; i < v.length; j = i++) {
      if (((v[i][1] > py) !== (v[j][1] > py)) && (px < (v[j][0] - v[i][0]) * (py - v[i][1]) / (v[j][1] - v[i][1]) + v[i][0])) on = !on;
    }
    return on;
  }
  for (var yy = cy - r; yy <= cy + r; yy++) for (var xx = cx - r; xx <= cx + r; xx++) {
    if (!inside(xx + 0.5, yy + 0.5)) continue;
    var edge = line && (!inside(xx - 0.5, yy + 0.5) || !inside(xx + 1.5, yy + 0.5) || !inside(xx + 0.5, yy - 0.5) || !inside(xx + 0.5, yy + 1.5));
    _rect(c, edge ? line : fill, xx, yy, 1, 1);
  }
}

/* 메뉴 패널(골판지 틀 + 종이). kind 'title'|'pause'|'settings'|'record' — 합의본 메뉴 좌표의 패널(ART_LAYOUT.menus[kind].panel).
   반환 = 패널 사각형 {x,y,w,h}(모르는 kind면 null, 아무것도 그리지 않음). 칸·글자는 drawCursorMenu와 DOM이 그린다 */
function drawMenuPanel(kind, ctx) {
  var c = _ctx(ctx), m = ART_LAYOUT.menus[kind];
  if (!m || !m.panel) return null;
  var p = m.panel;
  if (c) _artPanel(c, p.x, p.y, p.w, p.h);
  return { x: p.x, y: p.y, w: p.w, h: p.h };
}

/* dialog 창(골판지 틀 + 종이). 글자는 DOM(dialog.text 자리). 다음 표시 화살은 박자에 맞춰 깜빡 */
function drawDialogBox(beat, ctx) {
  var c = _ctx(ctx), d = ART_LAYOUT.dialog, r = _artPanel(c, d.x, d.y, d.w, d.h);
  if (beat && beat.beatPhase < 0.5) {
    var ax = r.x + r.w - 16, ay = r.y + r.h - 9;
    _rect(c, "0", ax, ay, 7, 1); _rect(c, "0", ax + 1, ay + 1, 5, 1); _rect(c, "0", ax + 2, ay + 2, 3, 1); _rect(c, "0", ax + 3, ay + 3, 1, 1);
  }
}

/* 리듬 커서 메뉴. fx(선택) = {kind, dir, ageBeats} — 선택 칸에만 걸리는 짧은 연출.
     kind 'move'    정박 이동: 테두리 반짝(0~0.5박) + 화살이 dir 반대쪽(이전 칸)에서 2단계로 미끄러져 들어옴(0~1/6박)
          'offbeat' 엇박 이동: 선택 칸이 좌우 ±1px로 2번 흔들림(0~0.5박, 1/8박마다 +1,-1,+1,-1)
          'press'   결정: 1px 눌림(0~0.17) → 제자리(0.17~0.34) → 1px 튀어 오름(0.34~0.5)
          'bump'    목록 끝: 화살이 dir 쪽으로 1→2→1px 나갔다 돌아옴(0~0.33박)
     dir: -1 위 / 1 아래(누른 방향). ageBeats: 이벤트 뒤 지난 박(엔진이 beat로 계산). 범위 밖이면 연출 없음.
     돌려주는 칸 좌표는 기준 위치이고, 선택 칸에는 이번 프레임 흔들림 {ox, oy}를 덧붙인다.
   opts(선택) — 비활성 칸(메뉴 조작 규칙 2장):
     opts.disabled = [칸 번호, ...] 또는 opts.items = MENUS[id].items + opts.conditions = {noSave:true, ...}
     비활성 칸은 알파 0.45 + 회색 테두리. 커서 화살은 그대로. 비활성 칸에서 press는 거절 흔들림(좌우 +1,-1 한 번, 0~0.25박).
   칸 모양: 높이 16 이상이면 골판지 띠 칸(640 메뉴), 그보다 작으면 단순 칸 */
function _menuDisabled(count, opts) {
  var d = [];
  for (var i = 0; i < count; i++) d.push(false);
  if (!opts) return d;
  var list = opts.disabled || [];
  for (var j = 0; j < list.length; j++) if (list[j] >= 0 && list[j] < count) d[list[j]] = true;
  if (opts.items) {
    var cond = opts.conditions || {};
    for (var k = 0; k < count && k < opts.items.length; k++) {
      var it = opts.items[k];
      if (it && (it.disabled === true || (it.disabledWhen && cond[it.disabledWhen]))) d[k] = true;
    }
  }
  return d;
}
function _artMenuCell(c, x, y, w, h, on, line) {
  if (h < 16) { _frame(c, x, y, w, h, on ? "5" : "l", line); return; }
  _rect(c, line, x, y, w, h);
  _uR(c, ART_UI.woodLight, x + 1, y + 1, w - 2, h - 2);                      // 골판지 띠 2px(골 점)
  for (var i = x + 2; i < x + w - 2; i += 3) { _uP(c, ART_UI.woodDeep, i, y + 2); _uP(c, ART_UI.woodDeep, i, y + h - 3); }
  _rect(c, "0", x + 3, y + 3, w - 6, h - 6);
  _rect(c, on ? "5" : "l", x + 4, y + 4, w - 8, h - 8);
  _rect(c, on ? "c" : "g", x + 4, y + 4, w - 8, 1);
}
function drawCursorMenu(count, selected, x, y, w, h, beat, ctx, fx, opts) {
  var c = _ctx(ctx), rects = [];
  var dis = _menuDisabled(count, opts);
  var kind = fx ? fx.kind : null;
  var a = fx && typeof fx.ageBeats === "number" && fx.ageBeats >= 0 ? fx.ageBeats : -1;
  var dir = fx && fx.dir < 0 ? -1 : 1;
  var gap = h >= 16 ? 8 : 4, step = h + gap, big = h >= 16;
  for (var i = 0; i < count; i++) {
    var ry = y + i * step;
    var on = i === selected;
    var ox = 0, oy = 0;
    var live = on && a >= 0, off = dis[i];
    if (live && kind === "offbeat" && a < 0.5) ox = [1, -1, 1, -1][Math.floor(a / 0.125)];
    if (live && kind === "press" && !off && a < 0.5) oy = a < 0.17 ? 1 : (a < 0.34 ? 0 : -1);
    if (live && kind === "press" && off && a < 0.25) ox = [1, -1][Math.floor(a / 0.125)];   // 비활성: 거절 흔들림
    var bx = x + ox, by = ry + oy;
    var spark = live && kind === "move" && a < 0.5;
    if (off) { c.save(); c.globalAlpha = 0.45; }
    _artMenuCell(c, bx, by, w, h, on, off ? "e" : (spark && a < 0.25 ? "c" : "0"));
    if (live && kind === "press" && !off && a < 0.17) _rect(c, "4", bx + (big ? 4 : 1), by + (big ? 4 : 1), w - (big ? 8 : 2), 1);
    if (spark) {
      var sx = bx + 1 + Math.floor(a / 0.5 * (w - 6));
      _rect(c, "c", sx, by + 1, 4, 1);
      if (a >= 0.25) {
        var arm = a < 0.375 ? 1 : 0;
        var cs = [[bx - 2, by - 2], [bx + w + 1, by - 2], [bx - 2, by + h + 1], [bx + w + 1, by + h + 1]];
        for (var k = 0; k < cs.length; k++) {
          _rect(c, "c", cs[k][0], cs[k][1], 1, 1);
          if (arm) { _rect(c, "5", cs[k][0] - 1, cs[k][1], 1, 1); _rect(c, "5", cs[k][0] + 1, cs[k][1], 1, 1);
                     _rect(c, "5", cs[k][0], cs[k][1] - 1, 1, 1); _rect(c, "5", cs[k][0], cs[k][1] + 1, 1, 1); }
        }
      }
    }
    if (off) c.restore();
    if (on) {
      var aw = big ? 5 : 4, ah = big ? 9 : 6, ax = bx - (big ? 10 : 7), ay = by + Math.round(h / 2) - (ah >> 1);
      if (live && kind === "move") {
        if (a < 1 / 12) ay -= dir * Math.round(step * 2 / 3);
        else if (a < 1 / 6) ay -= dir * Math.round(step / 3);
      }
      if (live && kind === "bump" && a < 0.33) ay += dir * [1, 2, 1][Math.min(2, Math.floor(a / 0.11))];
      var blink = beat && beat.beatPhase < 0.5, col = blink ? "k" : "2";
      if (big) { for (var r = 0; r < ah; r++) { var rw = aw - Math.abs(r - (ah >> 1)); if (rw > 0) _rect(c, col, ax, ay + r, rw, 1); } }   // 오른쪽을 가리키는 종이 화살
      else _rect(c, col, ax, ay, aw, ah);
    }
    var rc = { x: x, y: ry, w: w, h: h };
    if (on && fx) { rc.ox = ox; rc.oy = oy; }
    if (off) rc.disabled = true;
    rects.push(rc);
  }
  return rects;
}

/* ---- 미니게임 ① 용사의 갑옷 입기 (11-3 #6) ----
   st: {worn: 0~4 입은 조각 수, failed: 마지막 판정이 MISS면 true, face, pose?(있으면 우선), startBeat(투구 거꾸로 시작 박)} */
function drawMgArmor(st, beat, ctx) {
  var c = _ctx(ctx), A = ART_LAYOUT.scenes.mg_armor, br = A.branch, hp = A.hangingParts;
  drawStageBg("forest", "day", beat, c);
  var parts = ["mg_helmet", "mg_armor", "mg_shield", "mg_sword"];
  // 가지·매단 조각은 1배 용사(키 76)와 같은 1배(아트팀장 조건, task#305): 가지 80×8 = branch 칸, 조각은 실제 폭대로 2px 사이를 두고 나란히(hangingParts 칸)
  drawSprite("prop_branch", br.x + (br.w >> 1), br.y + br.h, null, c);
  var lx = hp.x;
  for (var i = 0; i < parts.length; i++) {
    var ps = SPRITES[parts[i]], pw = ps ? ps.w : 12, ph = ps ? ps.h : 12;
    if (i >= st.worn) {
      var px = lx + (pw >> 1), sw = beat && !beat.paused ? (((beat.beatIndex + i) % 2) ? 1 : -1) : 0;
      _rect(c, "0", px + sw, br.y + br.h, 1, hp.y - br.y - br.h + 2);    // 끈(가지 아래 → 조각 위)
      drawSprite(parts[i], px + sw, hp.y + ph, null, c);                   // 조각 위끝 = hp.y(anchor 바닥 가운데)
    }
    lx += pw + 2;
  }
  var hx = A.hero2x.anchor.x, hy = A.hero2x.anchor.y;
  var hs = A.hero2x.scale || 2;   // hero2x: 이름만 남음(기술 호환), 실제 scale 1 — 큰 칸(키 76)은 1배(아트팀장 승인 task#305). 2배면 알림 칸과 겹친다
  c.save(); c.translate(hx, hy); c.scale(hs, hs);
  var pose = st.pose || (st.failed ? "helmetFlip" : "arms");
  drawHero(0, 0, pose, st.face || "brave", beat, c, { startBeat: st.startBeat });
  // 입은 조각 — 자리는 artArmorWornLayout(task#343). 앉은 실패 포즈 위에 서 있는 자리 좌표로 덮던 것을 바닥 옆으로 옮겼다
  var W = artArmorWornLayout(st, pose);
  for (var k = 0; k < W.length; k++) _artArmorPart(W[k], 0, 0, c);
  c.restore();
}

/* task#343: 입은 조각 자리(anchor = 용사 발 아래 가운데 기준 dx·dy, rot = 시계 방향 90° 눕힘).
   - 성공(arms): 원래 자리 그대로(갑옷 가슴 0,-26 · 방패 왼손 -20,-24 · 칼 오른손 22,-24 · 투구 머리 위 0,-64).
   - 실패(helmetFlip = 엉덩방아 앉은 그림, 투구는 그림 안에 있음): 입었던 조각이 바닥에 떨어진다. 용사 몸(296~358, 1배)과 겹치지 않게
     방패는 왼쪽 바닥(-46,0 → 275~292), 갑옷은 오른쪽 바닥(44,0 → 361~386), 칼은 그 오른쪽에 눕혀(73,-5 → 390~415, 276~285). */
function artArmorWornLayout(st, pose) {
  var out = [], n = st.worn | 0, sat = pose === "helmetFlip";
  if (!sat) {
    if (n > 1) out.push({ id: "mg_armor", dx: 0, dy: -26 });
    if (n > 2) out.push({ id: "mg_shield", dx: -20, dy: -24 });
    if (n > 3) out.push({ id: "mg_sword", dx: 22, dy: -24 });
    if (n > 0) out.push({ id: "mg_helmet", dx: 0, dy: -64 });
    return out;
  }
  if (n > 2) out.push({ id: "mg_shield", dx: -46, dy: 0 });
  if (n > 1) out.push({ id: "mg_armor", dx: 44, dy: 0 });
  if (n > 3) out.push({ id: "mg_sword", dx: 73, dy: -5, rot: 1 });
  return out;
}
function _artArmorPart(p, x, y, c) {
  if (!p.rot) return drawSprite(p.id, x + p.dx, y + p.dy, null, c);
  var s = SPRITES[p.id]; if (!s) return false;
  c.save(); c.translate(x + p.dx, y + p.dy); c.rotate(Math.PI / 2);         // 정확히 90°라 픽셀이 그대로 돈다
  var r = drawSprite(p.id, 0, s.anchor.y - (s.h >> 1), null, c);           // 그림 가운데를 회전 중심에
  c.restore();
  return r;
}

/* ---- 미니게임 ② 흔들다리 건너기 (11-3 #10: 골판지 흔들다리와 천 강물) ----
   st: {step, total, fall: 엉덩방아 중, moving: 이번 박에 걸음, face, pose?(있으면 우선), startBeat(엉덩방아 시작 박)} */
function drawMgBridge(st, beat, ctx) {
  var c = _ctx(ctx), B = ART_LAYOUT.scenes.mg_bridge, br = B.bridge, rv = B.river;
  drawStageBg("forest", "day", beat, c);
  var wave = beat ? (beat.beatIndex % 2) : 0;
  if (SPRITES.prop_cloth_river && SPRITES.prop_cloth_river.anims) drawSprite("prop_cloth_river", rv.x + (rv.w >> 1), rv.y + rv.h, { frame: wave }, c);
  else for (var x = rv.x; x < rv.x + rv.w; x++) {                          // 자리 표시: 파란 천(박마다 물결)
    var yy = rv.y + ((x + wave * 3) % 8 < 4 ? 0 : 1);
    _uR(c, 30, x, yy, 1, rv.y + rv.h - yy); _uP(c, 32, x, yy); if ((x + wave) % 16 === 0) _uP(c, 18, x, yy + 3);
  }
  var x0 = br.x + 8, x1 = br.x + br.w - 8, deck = 286, sag = beat && !beat.paused && beat.beatPhase < 0.2 ? 1 : 0;
  function dyAt(px) { var tt = (px - x0) / (x1 - x0); return Math.round(Math.sin(tt * Math.PI) * (6 + sag)); }
  for (var bx = x0; bx <= x1; bx++) { _uP(c, 11, bx, br.y + 6 + dyAt(bx)); _uP(c, 11, bx, deck - 26 + dyAt(bx)); }   // 끈 두 줄
  for (var px = x0 + 4; px < x1 - 8; px += 14) {                            // 골판지 발판(박마다 1px 처짐)
    var d2 = dyAt(px);
    _uR(c, 0, px, deck + d2, 12, 5); _uR(c, 13, px + 1, deck + d2 + 1, 10, 3); _uP(c, 10, px + 4, deck + d2 + 2);
    _uP(c, 11, px + 6, deck - 26 + d2); _uR(c, 11, px + 6, deck - 25 + d2, 1, 25);
  }
  [x0 - 6, x1 - 2].forEach(function (pxx) { _uR(c, 0, pxx, br.y, 8, deck - br.y + 8); _uR(c, 12, pxx + 1, br.y + 1, 6, deck - br.y + 6); _artTape(c, pxx + 4, br.y + 10, 8, 1); });
  var total = Math.max(1, st.total || 1), k = Math.min(1, (st.step || 0) / total);
  var hx = Math.round(B.heroStart.anchor.x + (B.heroEnd.anchor.x - B.heroStart.anchor.x) * k), hy = deck + dyAt(hx);
  var pose = st.pose || (st.fall ? "slip" : (st.moving ? ((st.step % 2) ? "walk1" : "walk2") : "idle"));   // st.pose(기술 어댑터)가 오면 우선
  drawHero(hx, hy, pose, st.face || "brave", beat, c, { startBeat: st.startBeat });
}

/* ---- 모닥불 쉼터 (11-3 #14: 해질녘 숲 + 밤 색조, 골판지 장작 + 셀로판 불꽃, 매단 종이달) ----
   st: {gulps(그림에서는 쓰지 않음 — 표시는 DOM), cough, drinking, face, pose?(있으면 우선), startBeat(기침 시작 박)} */
function drawCamp(st, beat, ctx) {
  var c = _ctx(ctx), C = ART_LAYOUT.scenes.camp;
  drawStageBg("camp", "night", beat, c);                                    // 모닥불(scenes.camp.fire)은 drawStageBg('camp')가 그린다
  var pose = st.pose || (st.cough ? "cough" : (st.drinking ? "gulp" : "idle"));   // st.pose(기술 어댑터)가 오면 우선
  drawHero(C.hero.anchor.x, C.hero.anchor.y, pose, st.face || "brave", beat, c, { startBeat: st.startBeat });
  if (st.drinking && SPRITES.fx_heal && SPRITES.fx_heal.anims) {   // 물약·회복 반짝(박마다)
    drawSprite("fx_heal", C.hero.anchor.x, C.hero.anchor.y - 40, { frame: _artAnimFrame(SPRITES.fx_heal, "play", beat) }, c);
  }
  var ps = _artCharScale("hero_body", 64);
  if (!st.drinking) drawSprite("prop_potion", C.hero.anchor.x + 16 * ps, C.hero.anchor.y, { scale: SPRITES.prop_potion && SPRITES.prop_potion.h > 10 ? 1 : 2 }, c);
  drawLightTint("night", c);                                                // 밤 곱하기 색조(인물 뒤, UI 전)
}

/* ---- 화면 전체 조립(640). 엔진은 이것을 그대로 쓰거나 조각만 골라 쓴다 ----
   v: {set, light, hp, maxHp, face, heroPose, heroStart, enemy:{layers, stage, pose, hp, max, transformAt, smirk, panic, startBeat},
       notes, judge:{kind, age}, combo, turn:{entries,current}, countIn, transform:{t}, actionStars} */
function drawBattleScene(v, beat, ctx) {
  var c = _ctx(ctx), L = ART_LAYOUT;
  _rect(c, "0", 0, 0, L.logical.w, L.logical.h);
  var lt = drawStageBg(v.set || "forest", v.light || "day", beat, c);
  if (v.enemy) {
    if (v.transform && v.transform.t < 1) drawTransformFx(v.transform.t, beat, c, { layers: v.enemy.layers });
    else drawEnemy(v.enemy.layers, v.enemy.stage, v.enemy.pose, beat, { smirk: v.enemy.smirk, panic: v.enemy.panic, startBeat: v.enemy.startBeat }, c);
  }
  drawHero(L.hero.x, L.hero.y, v.heroPose || "idle", v.face, beat, c, { startBeat: v.heroStart });
  if (v.enemy && v.heroPose === "attack") drawFx("fx_slash", L.enemy.x - 24, L.enemy.y - 52, beat, v.heroStart, c);   // 용사 공격 결과 구간: 적 앞 종이 베기
  drawLightTint(lt, c);                                                     // 곱하기 색조(순서 6): 여기까지가 장면, 아래부터 UI
  drawHpBar(v.hp, v.maxHp, beat, c);
  if (v.enemy) drawEnemyPanel(v.enemy.hp, v.enemy.max, v.enemy.transformAt, v.enemy.stage, c);
  if (v.turn) drawTurnList(v.turn.entries, v.turn.current, beat, c);
  drawLanePanel(beat, v.notes, c);
  drawActionCard(v.face, v.actionStars || 1, c);
  if (v.judge) drawJudgeText(v.judge.kind, v.judge.age, c);
  drawCombo(v.combo, beat, c);
  if (v.countIn) drawCountIn(v.countIn, beat, c);
}

/* ======================================================================
 * 캐시 해제 — 계약 7장 추가 문구(합의본)
 *   ids의 각 id에 대해 _artCache["<id>#<프레임>"] 전부와 _artDecoded[id]를 함께 지운다.
 *   Canvas는 width = height = 0으로 버퍼를 비운 뒤 참조를 지운다(null이면 키만).
 *   없는 id·중복 id는 오류 없이 넘어간다. 해제 뒤 다시 요청하면 새로 디코딩한다(실패했던 id도 다시 시도).
 *   반환값 = 지운 프레임 Canvas 수. 장면 전환 때만 부른다(매 프레임 아님)
 * ==================================================================== */
function artReleaseSprites(ids) {
  var seen = {}, n = 0, list = ids || [];
  for (var i = 0; i < list.length; i++) {
    var id = list[i];
    if (typeof id !== "string" || seen.hasOwnProperty(id)) continue;
    seen[id] = true;
    var pre = id + "#";
    for (var key in _artCache) {
      if (!_artCache.hasOwnProperty(key) || key.lastIndexOf(pre, 0) !== 0 || !/^\d+$/.test(key.slice(pre.length))) continue;
      var cv = _artCache[key];
      if (cv) { cv.width = 0; cv.height = 0; n++; }
      delete _artCache[key];
    }
    if (_artDecoded.hasOwnProperty(id)) delete _artDecoded[id];
  }
  return n;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { ART_W: ART_W, ART_H: ART_H, ART_LAYOUT: ART_LAYOUT, ART_PAL56: ART_PAL56, setArtContext: setArtContext, drawSprite: drawSprite,
    drawFace: drawFace, artFaceOffset: artFaceOffset, drawMenuPanel: drawMenuPanel, drawFx: drawFx, drawTreePanel: drawTreePanel, drawLightTint: drawLightTint, ART_LIGHT_TINT: ART_LIGHT_TINT, drawLabelPlate: drawLabelPlate, drawPauseButton: drawPauseButton, artPlateWidth: artPlateWidth, drawActBanner: drawActBanner, artBannerTiming: artBannerTiming, drawLaneNode: drawLaneNode, ART_NODE: ART_NODE, artSettingValueLayout: artSettingValueLayout, drawCampFire: drawCampFire, drawStageBg: drawStageBg, drawEnemyPanel: drawEnemyPanel, drawEnemyCard: drawEnemyCard, drawHitFx: drawHitFx, drawDamageNumber: drawDamageNumber, artShakeOffset: artShakeOffset, ART_HIT: ART_HIT, artEnemyKnockback: artEnemyKnockback, artHitFlashOn: artHitFlashOn, drawEnemyHitFlash: drawEnemyHitFlash, drawJudgeText: drawJudgeText, drawEnemyEntrance: drawEnemyEntrance, ART_ENTRANCE: ART_ENTRANCE, drawEnemyHeadMark: drawEnemyHeadMark, drawTransformFx: drawTransformFx, ART_PLATE_TEXT: ART_PLATE_TEXT, artFaceState: artFaceState, artText: artText, drawNumber: drawNumber,
    artDecodeRow: artDecodeRow, artDecodeSprite: artDecodeSprite, artReleaseSprites: artReleaseSprites };
}

/* ======================================================================
 * 2막 추가(task#322·#324). make_candidate.py가 원본 draw.js(25ebc3c3) 끝에 이 파일을 그대로 붙여 dev/wip/act2/draw_candidate.js를 만든다.
 * 위쪽 1막 함수는 한 글자도 바꾸지 않는다(같은 이름을 다시 정의하지 않는다 — check_api_act2.py가 검사).
 * 계약 문서: docs/visual-reference/pixel-renewal/stage2/act2/api_act2.md
 * 시간은 beat({beatIndex, barIndex, beatPhase, paused})와 age·t(지난 박·진행률)만 쓴다. 타이머·난수·Date·fetch 없음. 화면 글자 없음.
 * 그림(SPRITES id)이 없으면 그 부분만 조용히 건너뛴다.
 * ==================================================================== */
var ART_LAYOUT_ACT2 = {
  mageCard: {x: 168, y: 112, w: 80, h: 92, face: {x: 184, y: 118, w: 48, h: 48}, stars: {x: 176, y: 168, w: 64, h: 10}, nameText: {x: 174, y: 180, w: 68, h: 18}},
  message: {x: 252, y: 114, w: 176, h: 46},
  mage: {x: 182, y: 286},
  hero: {x: 266, y: 286},
  staff: {dx: 14, dy: -62},
  enemyBox: {x: 436, y: 158, w: 144, h: 128},
  transformPanel: {t3: "prop_hill_panel", t4: "prop_pot"},
  scenes: {
    mg_spell: {mage: {x: 246, y: 286}, hero: {x: 330, y: 286}, target: {x: 456, y: 118, w: 48, h: 48}},   // task#343 용사 선봉: 용사 앞(330)·법사 뒤(246) = 엔진 partyFormation과 같음
    mg_firefly: {mage: {x: 182, y: 286}, hero: {x: 266, y: 286}, field: {x: 344, y: 162, w: 256, h: 104}, flyAway: {dx: 48, dy: -72},
      spots: [[364,  196], [396,  180], [430,  210], [462,  186], [494,  218], [526,  180], [556,  204], [586,  186], [380,  246], [448,  254], [516,  242], [574,  250]]},
    camp: {hero: {x: 400, y: 286}, mage: {x: 246, y: 286}, fire: {x: 300, y: 214, w: 64, h: 76}}   // task#343: 용사 모닥불 오른쪽(앞)·법사 왼쪽(뒤), 둘 다 불을 본다
  },
  // task#343 대열 기준(오른쪽 = 적 쪽 = 앞). order = 뒤 → 앞 그리기 순서(앞 캐릭터가 위). act3 = 3막 힐러 합류 권장값(ART_LAYOUT.party 앵커와 같음)
  formation: {order: ["healer", "mage", "hero"],
    act2: {hero: {x: 266, y: 286}, mage: {x: 182, y: 286}},
    act3: {hero: {x: 266, y: 286}, mage: {x: 186, y: 286}, healer: {x: 116, y: 286}}}
};
/* task#343: 장면 함수가 쓰는 파티 자리. 엔진이 st.formation(RhythmGame.partyFormation)을 주면 그것, 없으면 장면 기본값 */
function _artPartyPos(st, S, who) {
  var f = st && st.formation;
  if (f && f[who] && typeof f[who].x === "number") return { x: f[who].x, y: typeof f[who].y === "number" ? f[who].y : 286 };
  return S && S[who] ? { x: S[who].x, y: S[who].y } : null;
}

/* ---- 배경: 종이달 언덕 ----
   light 'day'|'dusk'|'night'. ① bg_hill_day(없으면 1막 drawStageBg('forest') 대체) → ② dusk/night면 하늘 레이어 bg_sky_dusk/bg_sky_night(_artAct2Sky: 레이어의 행 주색 띠를 배경 하늘 자리에만)
   → ③ 매단 종이달 prop_moon_hang(낮·저녁·밤 모두 — 배경 그림의 큰 달은 지우고 이것으로 대신, task#324 (b)) → ④ opts.fire면 모닥불.
   반환 = 실제 light(색조는 장면 함수가 UI 전에 drawLightTint로) */
function drawStageBgAct2(light, beat, ctx, opts) {
  var c = _ctx(ctx), W = ART_LAYOUT.logical.w; opts = opts || {};
  var lt = light === "dusk" || light === "night" ? light : "day";
  if (!(SPRITES.bg_hill_day && SPRITES.bg_hill_day.w === W)) return drawStageBg("forest", lt, beat, c, opts);
  drawSprite("bg_hill_day", 0, 0, null, c);
  if (lt !== "day" && SPRITES["bg_sky_" + lt]) {
    var skc = _artAct2Sky(lt);
    if (skc) c.drawImage(skc, 0, 0); else drawSprite("bg_sky_" + lt, 0, 0, null, c);
  }
  _artHangMoon(c, beat);
  if (opts.fire) drawCampFire(opts.fire, beat, c);
  return lt;
}

/* 2막 하늘 합성(새 하늘 그림 없음 — 9장): 1막 하늘 레이어 bg_sky_dusk/night(640×160)는 1막 숲 나무·구름 자리가 투명이라 언덕 위에 그대로 얹으면
   낮 하늘이 나무 모양으로 비친다. → 하늘 레이어의 행마다 가장 많은 색(가로 색 띠 = 그 레이어의 하늘 그라데이션)을 뽑아,
   bg_hill_day가 낮 하늘색(v)인 화소에만 그 행 색을 칠하고, 하늘 레이어의 별·빛 점(행 주색이 아닌 색)도 하늘 자리에만 얹은 캔버스를 한 번 만든다.
   구름·먼 언덕·종이 소품은 배경 그대로(색조는 drawLightTint). 160행 아래의 v는 마지막 행 색. DOM이 없으면 null → 하늘 레이어 그대로 */
var _artAct2SkyCache = {};
function _artAct2Sky(lt) {
  if (_artAct2SkyCache.hasOwnProperty(lt)) return _artAct2SkyCache[lt];
  var sk = _artRows("bg_sky_" + lt), bg = _artRows("bg_hill_day");
  if (!sk || !bg || typeof document === "undefined" || !document.createElement) return (_artAct2SkyCache[lt] = null);
  var W = bg.w, H = bg.h, sr = sk.frames[0], br = bg.frames[0], band = [], x, y, last = null;
  for (y = 0; y < sk.h; y++) {
    var cnt = {}, best = null;
    for (x = 0; x < sk.w; x++) { var q = sr[y].charAt(x); if (q !== ".") { cnt[q] = (cnt[q] || 0) + 1; if (!best || cnt[q] > cnt[best]) best = q; } }
    band.push(best);
  }
  for (y = 0; y < band.length; y++) if (band[y]) last = band[y]; else band[y] = null;
  for (y = band.length - 1, last = null; y >= 0; y--) { if (band[y]) last = band[y]; else band[y] = last; }   // 빈 행 = 아래 행 색
  for (y = 0, last = null; y < band.length; y++) { if (band[y]) last = band[y]; else band[y] = last; }
  var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  var g = cv.getContext("2d");
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    if (br[y].charAt(x) !== "v") continue;
    var ch = band[Math.min(y, band.length - 1)];
    if (y < sk.h) { var o = sr[y].charAt(x); if (o !== "." && o !== band[y] && "RSTUVW".indexOf(o) < 0) ch = o; }   // 별·빛 점만 살림
    if (ch) { g.fillStyle = PAL(ch); g.fillRect(x, y, 1, 1); }
  }
  return (_artAct2SkyCache[lt] = cv);
}

/* ---- 법사 ---- 포즈 이름은 용사(ART_HERO_ANIMS)와 같다. hurt 그림은 없다 → 대기 그림 + 얼굴 face_mage_wince(+ 엔진의 흔들림 artShakeOffset·opts.flash 번쩍임) */
var ART_MAGE_ANIMS = { idle: ["mage_body", "idle"], attack: ["mage_body", "attack"], cast: ["mage_body", "attack"], hurt: ["mage_body", "hurt"], sit: ["mage_camp", "sit"] };
var _artMageFlash = {};
function drawMage(x, y, pose, faceState, beat, ctx, opts) {
  var c = _ctx(ctx); opts = opts || {};
  var na = ART_MAGE_ANIMS[pose] || ART_MAGE_ANIMS.idle, ns = SPRITES[na[0]];
  if (ns && ns.anims && !ns.anims[na[1]]) { na = ART_MAGE_ANIMS.idle; ns = SPRITES[na[0]]; }
  if (!ns || !ns.anims || !ns.anims[na[1]]) return false;
  var fs = pose === "hurt" ? "wince" : (faceState || "brave");
  var ev = ["idle", "sit"].indexOf(na[1]) < 0;
  var k = _artAnimIndex(ns, na[1], beat, ev ? opts.startBeat : undefined), fr = ns.anims[na[1]][k];
  drawSprite(na[0], x, y, { frame: fr, flip: opts.flip }, c);
  if (ns.faceBox) drawFace("mage", fs, x, y, { body: na[0], anim: na[1], flip: opts.flip }, c);   // faceBox 없는 그림(mage_camp 앉기)은 그림 표정 그대로 — drawFace가 anchor에 얹지 않게
  if (opts.flash && typeof document !== "undefined" && document.createElement && !opts.flip) {   // 1프레임 번쩍임: 적 drawEnemyHitFlash와 같은 규칙(실루엣 안만 종이색 20%)
    var key = na[0] + "#" + fr, fc = _artMageFlash[key];
    if (!fc) {
      var src = _artFrameCanvas(na[0], fr);
      if (src) {
        fc = document.createElement("canvas"); fc.width = ns.w; fc.height = ns.h;
        var g = fc.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0);
        g.globalCompositeOperation = "source-atop"; g.globalAlpha = ART_FLASH.amount; g.fillStyle = ART_FLASH.color; g.fillRect(0, 0, ns.w, ns.h);
        _artMageFlash[key] = fc;
      }
    }
    if (fc) c.drawImage(fc, Math.round(x) - ns.anchor.x, Math.round(y) - ns.anchor.y);
  }
  return true;
}
/* 법사 행동 카드(ART_LAYOUT_ACT2.mageCard): 용사 drawActionCard와 같은 모양. 초상 바탕 진한 보라(용사 카드는 진한 빨강) */
function drawMageCard(faceState, stars, ctx) {
  var c = _ctx(ctx), a = ART_LAYOUT_ACT2.mageCard, f = a.face, st = a.stars;
  _artPanel(c, a.x, a.y, a.w, a.h);
  _rect(c, "0", f.x - 1, f.y - 1, f.w + 2, f.h + 2); _rect(c, "1", f.x, f.y, f.w, f.h);
  if (SPRITES["portrait_mage_" + (faceState || "brave")]) _artPortrait(c, "mage", faceState || "brave", f.x, f.y, f.w);
  else _artStar(c, f.x + (f.w >> 1), f.y + (f.h >> 1), 14, "n", "0");
  for (var i = 0; i < 3; i++) _artStar(c, st.x + 10 + i * 22, st.y + (st.h >> 1), 5, i < (stars || 1) ? "5" : "f", "0");
  return { x: a.x, y: a.y, w: a.w, h: a.h };
}

/* ---- fx_magic: 보라 별 마법 탄 + 적중 반짝임(묶음 3 효과 API 꼴) ----
   grade 'perfect'|'good'|'miss', (x0,y0) = 지팡이 끝(ART_LAYOUT_ACT2.mage + staff), (x1,y1) = 맞은 자리, age = 판정 뒤 지난 박.
   0~0.25박 탄(포물선 가운데 12px 위) → 0.25~0.65박 반짝임(0.25박 그대로 · 0.15박 깜빡) · PERFECT만 빛줄 8 · miss = 지팡이 끝 회색 연기 3점 0.5박 */
var ART_MAGIC = { fly: 0.25, life: 0.5, arc: 12, perfect: { r: 18, rays: 8 }, good: { r: 12, rays: 4 } };
function drawMagicFx(grade, x0, y0, x1, y1, age, ctx) {
  var c = _ctx(ctx), M = ART_MAGIC, a = age || 0, s = SPRITES.fx_magic, k;
  if (a < 0) return false;
  if (grade === "miss") {
    if (a > M.life) return false;
    for (k = 0; k < 3; k++) {
      var px = Math.round(x0 + (k - 1) * 7), py = Math.round(y0 - 2 - a * 24 - (k % 2) * 4), sz = 3 + (k === 1 ? 1 : 0);
      if (a > 0.35 && Math.floor(a * 16) % 2 === 1) continue;
      _rect(c, "0", px - 1, py - 1, sz + 2, sz + 2); _rect(c, "d", px, py, sz, sz); _pP(c, "p", px, py);
    }
    return true;
  }
  var G = M[grade] || M.good;
  if (a < M.fly) {
    var p = a / M.fly, bx = Math.round(x0 + (x1 - x0) * p), by = Math.round(y0 + (y1 - y0) * p - M.arc * 4 * p * (1 - p));
    if (s && s.anims && s.anims.bolt) return drawSprite("fx_magic", bx, by, { frame: s.anims.bolt[Math.min(s.anims.bolt.length - 1, Math.floor(p * s.anims.bolt.length))] }, c);
    for (k = 3; k >= 1; k--) {
      var q = Math.max(0, p - k * 0.08), tx = Math.round(x0 + (x1 - x0) * q), ty = Math.round(y0 + (y1 - y0) * q - M.arc * 4 * q * (1 - q)), n = 4 - k;
      _rect(c, "0", tx - 1, ty - 1, n + 2, n + 2); _rect(c, k === 1 ? "m" : "n", tx, ty, n, n);
    }
    _artStar(c, bx, by, 5, "n", "0"); _pP(c, "9", bx, by);
    return true;
  }
  var h = a - M.fly;
  if (h > M.life) return false;
  var hp = h / M.life, cx = Math.round(x1), cy = Math.round(y1);
  if (s && s.anims && s.anims.hit) {
    if (hp > 0.8 || (hp > 0.5 && Math.floor(h * 16) % 2 === 1)) return true;
    drawSprite("fx_magic", cx, cy, { frame: s.anims.hit[Math.min(s.anims.hit.length - 1, Math.floor(hp / 0.8 * s.anims.hit.length))] }, c);
    if (grade !== "perfect" || hp > 0.5) return true;
    var rp = 22 + Math.round(hp * 16);
    for (k = 0; k < 8; k++) {
      var a8 = k * Math.PI / 4, qx = cx + Math.round(Math.cos(a8) * rp), qy = cy + Math.round(Math.sin(a8) * rp);
      _rect(c, "0", qx - 2, qy - 1, 5, 3); _rect(c, "0", qx - 1, qy - 2, 3, 5); _rect(c, k % 2 ? "n" : "c", qx - 1, qy, 3, 1); _rect(c, k % 2 ? "n" : "c", qx, qy - 1, 1, 3);
    }
    return true;
  }
  if (hp < 0.5) { var r = hp < 0.15 ? G.r : (hp < 0.3 ? Math.round(G.r * 0.7) : Math.round(G.r * 0.45)); _artStar(c, cx, cy, r, "n", "0"); _artStar(c, cx, cy, Math.max(2, r >> 1), "m", ""); }
  if (hp < 0.6) {
    var rr = G.r + 3 + Math.round(hp * 18);
    for (k = 0; k < G.rays; k++) {
      var ang = k * Math.PI * 2 / G.rays, ex = cx + Math.round(Math.cos(ang) * rr), ey = cy + Math.round(Math.sin(ang) * rr);
      _rect(c, k % 2 ? "n" : "c", ex - 1, ey, 3, 1); _rect(c, k % 2 ? "n" : "c", ex, ey - 1, 1, 3);
    }
  }
  return true;
}

/* ---- 변신(2막): 1막 drawTransformFx와 같은 10박 순서·같은 t(0~1), 숨는 판만 다르다 ----
   opts {layers: ["t3_lv1","t3_lv2"], panel?: 스프라이트 id}. panel 없으면 layers[0] 앞글자로 ART_LAYOUT_ACT2.transformPanel(t3 → prop_hill_panel 언덕 판, t4 → prop_pot 솥).
   옷 튐 prop_clothes_pop(4.5~5.5박)·종이 조각·쾅 별은 1막과 같다(공용 변신 연출). 칸 = ART_LAYOUT.transform(bushPanel 128×96·clothesPop·burst) */
function drawTransformFxAct2(t, beat, ctx, opts) {
  var c = _ctx(ctx), T = ART_LAYOUT.transform, bp = T.bushPanel, L = ART_LAYOUT; opts = opts || {};
  var pid = opts.panel || (opts.layers && ART_LAYOUT_ACT2.transformPanel[String(opts.layers[0]).split("_")[0]]) || "prop_bush_panel";
  _artTransformActive = true;
  var tt = Math.max(0, Math.min(1, t || 0)), q = tt * 10;
  var slide = q < 1 ? Math.round((1 - q) * 200) : (q >= 8 ? Math.round((q - 8) / 2 * 200) : 0);
  if (opts.layers && (q < 2 || q >= 6.5)) {
    var sink = q < 1 ? 0 : (q < 2 ? Math.round((q - 1) * 110) : (q < 7.5 ? Math.round((7.5 - q) * 110) : 0));
    c.save(); c.beginPath(); c.rect(0, 0, L.logical.w, L.floorY); c.clip();
    drawEnemy(opts.layers, q < 5 ? 1 : 2, "idle", beat, { y: L.enemy.y + sink }, c);
    c.restore();
  }
  var bi = Math.floor(q), ph = q - bi, dir = bi % 2 ? -1 : 1, shake = 0, hop = 0, k, j;
  if (q >= 1 && q < 2) shake = ph < 0.25 ? dir : 0;
  else if (q >= 2 && q < 6) { shake = ART_TF_SHAKE[Math.min(7, Math.floor(ph * 8))] * dir; hop = ph < 0.125 ? -2 : (ph < 0.25 ? -1 : 0); }
  else if (q >= 6 && q < 6.5) { shake = ART_TF_SHAKE[Math.min(7, Math.floor((q - 6) * 16))]; hop = q < 6.125 ? -4 : (q < 6.25 ? -2 : 0); }
  var px = bp.x + slide + shake, by = bp.y + hop, cx = px + (bp.w >> 1);
  var ps = SPRITES[pid], top0 = ps && ps.w > 64 ? bp.y + bp.h - ps.h + _artOpaqueTop(pid) : bp.y + 4;
  if (ps && ps.w > 64) drawSprite(pid, cx, by + bp.h, null, c);
  else _artBushPlaceholder(c, px, by, bp.w, bp.h);
  if (q >= 2 && q < 6 && ph < 0.6) {
    var pp = ph / 0.6;
    for (j = 0; j < 3; j++) {
      var bx = px + 24 + ((bi * 37 + j * 41) % 80), hh = 14 + ((bi + j) % 3) * 5, dx = (((bi * 13 + j * 29) % 7) - 3) * pp;
      _artBit(c, Math.round(bx + dx * 3), Math.round(top0 + hop + 4 - hh * Math.sin(pp * Math.PI) + pp * 6), ART_TF_BITS[(bi * 3 + j) % ART_TF_BITS.length], (bi + j + Math.floor(pp * 4)) % 2, false);
    }
  }
  if (q >= 4.5 && q < 5.5) {
    var cp = T.clothesPop, cph = q - 4.5, top = Math.round(top0 - (top0 - cp.y) * Math.sin(cph * Math.PI));
    if (SPRITES.prop_clothes_pop && SPRITES.prop_clothes_pop.anims) drawSprite("prop_clothes_pop", cp.x + (cp.w >> 1), top + cp.h, { frame: cph < 0.5 ? 0 : 1 }, c);
  }
  if (q >= 6 && q < 8) {
    var p = (q - 6) / 2, pe = 1 - (1 - p) * (1 - p), ox = bp.x + (bp.w >> 1), oy = top0 + 2;
    if (q < 6.25) _artStar(c, ox, oy - 8, q < 6.125 ? 14 : 9, "5", "0");
    for (k = 0; k < 24; k++) {
      if (p > 0.7 + (k % 4) * 0.08) continue;
      var a = -Math.PI * (0.06 + 0.88 * k / 23), sp = 36 + ((k * 7) % 5) * 8;
      var fx = Math.round(ox + Math.cos(a) * sp * pe), fy = Math.round(oy + Math.sin(a) * sp * pe + 50 * p * p);
      if (fy > L.floorY - 3) continue;
      _artBit(c, fx, fy, ART_TF_BITS[k % ART_TF_BITS.length], (k + Math.floor(q * 4)) % 2, true);
    }
  }
  return { panel: pid };
}

/* ---- 미니게임 ① 마법 주문 배우기 mg_spell(맛보기) — 1막 drawMgArmor와 같은 서명 (st, beat, ctx) ----
   st: {face, pose?(있으면 우선), grade?: 마지막 판정 'perfect'|'good'|'miss', age?: 그 판정 뒤 지난 박, startBeat?: 시전 시작 박, heroPose?}
   법사가 가운데(scenes.mg_spell.mage)에서 지팡이를 휘두르면 보라 별 탄이 과녁(target, 하늘의 빈 칸)으로 날아가 반짝인다.
   실패(miss) = '꽃가루 퐁': 지팡이 끝에서 fx_bits(4프레임, 1/8박마다)가 0.5박 터지고 법사 얼굴 tense. 낮 배경(색조 없음) */
function drawMgSpell(st, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_ACT2.scenes.mg_spell, A = ART_LAYOUT_ACT2; st = st || {};
  var lt = drawStageBgAct2("day", beat, c);
  var H = _artPartyPos(st, S, "hero"), M = _artPartyPos(st, S, "mage");   // task#343: 용사 앞·법사 뒤. 뒤(법사) 먼저, 앞(용사)이 위
  var a = st.age === undefined ? 99 : st.age, hit = st.grade === "perfect" || st.grade === "good", miss = st.grade === "miss" && a >= 0 && a < 0.5;
  var pose = st.pose || (hit && a >= 0 && a < 1 ? "cast" : "idle");
  drawMage(M.x, M.y, pose, miss ? "tense" : (st.face || "brave"), beat, c, { startBeat: st.startBeat });
  drawHero(H.x, H.y, st.heroPose || "idle", st.face || "brave", beat, c, { startBeat: st.startBeat });
  var sx = M.x + A.staff.dx, sy = M.y + A.staff.dy, tg = S.target;
  if (hit) drawMagicFx(st.grade, sx, sy, tg.x + (tg.w >> 1), tg.y + (tg.h >> 1), a, c);
  if (miss && SPRITES.fx_bits) drawSprite("fx_bits", sx, sy, { frame: Math.min(SPRITES.fx_bits.frames.length - 1, Math.floor(a * 8)) }, c);
  drawLightTint(lt, c);
  return { light: lt };
}

/* ---- 미니게임 ② 반딧불 밝히기 mg_firefly — 서명 (st, beat, ctx) ----
   st: {lit: 켜진 반딧불 수(맞힌 노트마다 1), total: 이번 미니게임 노트 수, round: 끝낸 라운드 0~4, strayAge?: 쉼표 헛박 뒤 지난 박(0~1), face}
   · 반딧불 12자리(scenes.mg_firefly.spots)에 꺼짐(off)/켜짐(on) — 켜진 수 = round(12 × lit / total). 켜진 것은 박마다 1px 들썩
   · 밝기: 밤 색조를 라운드마다 25%씩 흰색 쪽으로(4라운드 = 색조 없음) — artFireflyTint(round)
   · 쉼표 헛박: 아직 꺼진 첫 반딧불 하나가 1박 동안 flyAway(48,−72)로 날아갔다(깜빡이며) 제자리로 — 연출만, 진행은 그대로
   밤 배경 + 매단 달. 파티(용사·법사)는 전투 자리 */
function artFireflyTint(round) {
  var k = Math.max(0, Math.min(4, round || 0)) / 4, n = ART_LIGHT_TINT.night, ch = [1, 3, 5].map(function (i) { var v = parseInt(n.substr(i, 2), 16); return Math.round(v + (255 - v) * k); });
  return "#" + ch.map(function (v) { return (v < 16 ? "0" : "") + v.toString(16); }).join("");
}
function drawMgFirefly(st, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_ACT2.scenes.mg_firefly; st = st || {};
  drawStageBgAct2("night", beat, c);
  var H = _artPartyPos(st, S, "hero"), M = _artPartyPos(st, S, "mage");   // task#343: 엔진 대열 우선(용사 앞)
  drawMage(M.x, M.y, st.magePose || "idle", st.face || "brave", beat, c, { startBeat: st.startBeat });
  drawHero(H.x, H.y, st.heroPose || "idle", st.face || "brave", beat, c, { startBeat: st.startBeat });
  var n = S.spots.length, total = Math.max(1, st.total || 1), on = Math.max(0, Math.min(n, Math.round(n * (st.lit || 0) / total)));
  var fs = SPRITES.prop_firefly, an = fs && fs.anims, stray = st.strayAge !== undefined && st.strayAge >= 0 && st.strayAge < 1 ? st.strayAge : -1;
  for (var i = 0; i < n; i++) {
    var x = S.spots[i][0], y = S.spots[i][1], lit = i < on;
    if (!lit && i === on && stray >= 0) {                                       // 쉼표 헛박: 꺼진 첫 반딧불이 날아갔다 돌아옴(0~0.5 나감, 0.5~1 돌아옴)
      var f = stray < 0.5 ? stray / 0.5 : (1 - stray) / 0.5;
      x += Math.round(S.flyAway.dx * f); y += Math.round(S.flyAway.dy * f - 10 * Math.sin(f * Math.PI));
      if (Math.floor(stray * 16) % 2 === 1) continue;
    }
    if (lit && beat && !beat.paused && (beat.beatIndex + i) % 2 === 0 && beat.beatPhase < 0.5) y -= 1;
    if (fs && an) drawSprite("prop_firefly", x, y, { frame: (lit ? an.on : an.off)[0] }, c);
    else { _rect(c, "0", x - 3, y - 5, 6, 5); _rect(c, lit ? "5" : "f", x - 2, y - 4, 4, 3); }
  }
  var tint = artFireflyTint(st.round);
  if (tint !== "#ffffff") { c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = tint; c.fillRect(0, 0, ART_LAYOUT.logical.w, ART_LAYOUT.logical.h); c.restore(); }
  return { lit: on, tint: tint };
}

/* ---- 쉼터 camp_act2 — 1막 drawCamp와 같은 서명 (st, beat, ctx) ----
   st: {cough, drinking, face, pose?, startBeat}. 용사 = 1막 drawCamp와 같은 자리·포즈(hero_camp 꼴깍·기침, 물약, fx_heal),
   법사 = 모닥불 오른쪽(scenes.camp.mage)에 mage_camp 앉은 모습(모닥불 쪽을 보게 좌우 뒤집기). 모닥불 = prop_camp_fire(scenes.camp.fire). 밤 색조 */
function drawCampAct2(st, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_ACT2.scenes.camp; st = st || {};
  drawStageBgAct2("night", beat, c, { fire: "camp" });
  var pose = st.pose || (st.cough ? "cough" : (st.drinking ? "gulp" : "idle"));
  // task#343: 용사 = 모닥불 오른쪽(앞), 법사 = 왼쪽(뒤). 둘 다 불 쪽을 본다(불 가운데보다 오른쪽이면 좌우 뒤집기). 뒤(법사) 먼저 그린다
  var H = _artPartyPos(st, S, "hero"), M = _artPartyPos(st, S, "mage"), fcx = S.fire.x + (S.fire.w >> 1), hf = H.x > fcx, side = hf ? -1 : 1;
  drawMage(M.x, M.y, "sit", st.face || "brave", beat, c, { flip: M.x > fcx });
  drawHero(H.x, H.y, pose, st.face || "brave", beat, c, { startBeat: st.startBeat, flip: hf });
  if (st.drinking && SPRITES.fx_heal && SPRITES.fx_heal.anims) drawSprite("fx_heal", H.x, H.y - 40, { frame: _artAnimFrame(SPRITES.fx_heal, "play", beat) }, c);
  if (!st.drinking) drawSprite("prop_potion", H.x + 16 * side, H.y, { scale: SPRITES.prop_potion && SPRITES.prop_potion.h > 10 ? 1 : 2 }, c);   // 물약 = 1막 drawCamp처럼 용사가 보는 쪽(불 쪽) 16px
  drawLightTint("night", c);
  return true;
}

/* ---- 2막 전투 장면(drawBattleScene + 법사·법사 카드·마법·2막 배경·2막 변신) ----
   v = drawBattleScene과 같고 더해서 v.mage {pose, startBeat, flash}, v.magic {grade, age}, v.mageStars. light 'day'|'dusk'|'night' */
function drawBattleSceneAct2(v, beat, ctx) {
  var c = _ctx(ctx), L = ART_LAYOUT, A = ART_LAYOUT_ACT2;
  _rect(c, "0", 0, 0, L.logical.w, L.logical.h);
  var lt = drawStageBgAct2(v.light || "day", beat, c);
  if (v.enemy) {
    if (v.transform && v.transform.t < 1) drawTransformFxAct2(v.transform.t, beat, c, { layers: v.enemy.layers });
    else drawEnemy(v.enemy.layers, v.enemy.stage, v.enemy.pose, beat, { smirk: v.enemy.smirk, panic: v.enemy.panic, startBeat: v.enemy.startBeat }, c);
  }
  var m = v.mage || {}, H = _artPartyPos(v, A, "hero"), M = _artPartyPos(v, A, "mage");   // task#343: v.formation 우선. 뒤(법사) 먼저, 앞(용사)이 위
  drawMage(M.x, M.y, m.pose || "idle", v.face, beat, c, { startBeat: m.startBeat, flash: m.flash });
  drawHero(H.x, H.y, v.heroPose || "idle", v.face, beat, c, { startBeat: v.heroStart });
  if (v.enemy && v.heroPose === "attack") drawFx("fx_slash", L.enemy.x - 24, L.enemy.y - 52, beat, v.heroStart, c);
  if (v.magic) drawMagicFx(v.magic.grade, M.x + A.staff.dx, M.y + A.staff.dy, L.enemy.x, L.enemy.y - 120, v.magic.age, c);
  drawLightTint(lt, c);
  drawHpBar(v.hp, v.maxHp, beat, c);
  if (v.enemy) drawEnemyPanel(v.enemy.hp, v.enemy.max, v.enemy.transformAt, v.enemy.stage, c);
  drawLanePanel(beat, v.notes, c);
  drawActionCard(v.face, v.actionStars || 1, c);
  drawMageCard(v.face, v.mageStars || 1, c);
  if (v.judge) drawJudgeText(v.judge.kind, v.judge.age, c);
  drawCombo(v.combo, beat, c);
  if (v.countIn) drawCountIn(v.countIn, beat, c);
}
if (typeof module !== "undefined" && module.exports) {
  var _act2Exports = { ART_LAYOUT_ACT2: ART_LAYOUT_ACT2, drawStageBgAct2: drawStageBgAct2, ART_MAGE_ANIMS: ART_MAGE_ANIMS, drawMage: drawMage, drawMageCard: drawMageCard,
    ART_MAGIC: ART_MAGIC, drawMagicFx: drawMagicFx, drawTransformFxAct2: drawTransformFxAct2, drawMgSpell: drawMgSpell, artFireflyTint: artFireflyTint,
    drawMgFirefly: drawMgFirefly, drawCampAct2: drawCampAct2, drawBattleSceneAct2: drawBattleSceneAct2 };
  Object.keys(_act2Exports).forEach(function (k) { module.exports[k] = _act2Exports[k]; });
}

/* ======================================================================
 * 캐릭터별 다중 노트 레인(task#330 = 아트팀장 TASK#329 위임, task#332 후보 합치기).
 * 원본 draw.js(631cedc9…) 뒤에 이 파일을 그대로 얹어 쓴다(원본 함수는 하나도 다시 정의하지 않는다).
 * 계약 문서: docs/visual-reference/pixel-renewal/stage2/lanes/api_lanes.md
 *
 * 규칙: 시간은 beat({beatIndex, barIndex, beatPhase, paused})와 age(지난 박)만. 타이머·난수·Date·fetch 없음. 화면 글자 없음(숫자는 drawNumber).
 *       색은 62색 PALETTE 문자(PAL)·옛 56색 UI 인덱스(_uR)·옛 24색 이름(_rect)만 — 모두 지금 팔레트 안의 색으로 칠해진다. 반투명은 기존 drawLanePanel과 같은 miss·dim 노트뿐.
 * 기존 drawLanePanel(beat, notes, ctx)·ART_LAYOUT.lane은 그대로(1레인 화면·옛 호출부 호환). 다중 레인은 새 함수만 쓴다.
 * ==================================================================== */

/* 레인 수별 배치(640×360 논리 좌표). 원본 레인 판(8,8 68×286, 안쪽 13,13 58×276)이 기준.
   2·3레인 = 판 크기 그대로(안쪽 58px을 나눔). 4레인 = 판을 x4·폭 86으로 넓힘 — 3막 힐러 합류 때 적용 예정, 지금은 값만(왼쪽 열 +14 이동안은 dev/wip/lanes/lanes_shift4_proposal.js, 후보에 넣지 않음).
   cols[i] = 왼쪽부터 i번째 레인 {x, w, centerX}. sep = 레인 사이 진한 선 폭. headH = 레인 머리(주인 색 띠 + 아이콘) 높이.
   judgeY·pxPerBeat = 원본 레인과 같음(판정선 1개, 모든 레인 공통). */
var ART_LANES_LAYOUT = {
  "2": { panel: {x: 8, y: 8, w: 68, h: 286}, inner: {x: 13, y: 13, w: 58, h: 276}, sep: 2, headH: 24, judgeY: 260, pxPerBeat: 48,
         cols: [{x: 13, w: 28, centerX: 27}, {x: 43, w: 28, centerX: 57}],
         judgeText: {x: 14, y: 266, w: 56, h: 20}, combo: {x: 8, y: 300, w: 68, h: 24} },
  "3": { panel: {x: 8, y: 8, w: 68, h: 286}, inner: {x: 13, y: 13, w: 58, h: 276}, sep: 1, headH: 24, judgeY: 260, pxPerBeat: 48,
         cols: [{x: 13, w: 19, centerX: 22}, {x: 33, w: 18, centerX: 42}, {x: 52, w: 19, centerX: 61}],
         judgeText: {x: 14, y: 266, w: 56, h: 20}, combo: {x: 8, y: 300, w: 68, h: 24} },
  "4": { panel: {x: 4, y: 8, w: 86, h: 286}, inner: {x: 9, y: 13, w: 76, h: 276}, sep: 1, headH: 24, judgeY: 260, pxPerBeat: 48,
         cols: [{x: 9, w: 18, centerX: 18}, {x: 28, w: 18, centerX: 37}, {x: 47, w: 18, centerX: 56}, {x: 66, w: 19, centerX: 75}],
         judgeText: {x: 10, y: 266, w: 74, h: 20}, combo: {x: 4, y: 300, w: 86, h: 24} },
  owners: { "2": ["hero", "enemy"], "3": ["hero", "mage", "enemy"], "4": ["hero", "mage", "healer", "enemy"] }   // 권장 순서(적은 맨 오른쪽 = 가장 넓은 칸)
};
if (typeof ART_LAYOUT !== "undefined" && !ART_LAYOUT.lanes) ART_LAYOUT.lanes = ART_LANES_LAYOUT;   // ART_LAYOUT 정의(위쪽 원본 바이트)는 그대로 두고 여기서 덧붙인다

/* 주인 색(62색 문자 = ART_NODE 채움·속 무늬와 같음): 머리 띠·히트 기둥 */
var ART_LANE_OWNER = { hero: {band: "X", shade: "t"}, mage: {band: "i", shade: "h"}, healer: {band: "m", shade: "l"}, enemy: {band: "e", shade: "Z"} };
var ART_LANE_HIT = { life: 0.5, multiLife: 0.5,
  star: { perfect: [7, 6, 4], good: [5, 4, 3] }, starCol: { perfect: "5", good: "c" },   // 별 반지름 3단(0~0.12 · ~0.25 · ~0.4박), 색 = drawHitFx와 같음
  column: { perfect: 26, good: 18 } };                                                   // 레인 기둥 빛 최대 높이(판정선 위)
var _artLanesLast = null;   // 이번 화면에서 마지막으로 그린 다중 레인(drawLaneHit·drawMultiHit 기본값)

function _lnR(c, ch, x, y, w, h) { if (w <= 0 || h <= 0) return; c.fillStyle = PAL(ch); c.fillRect(x, y, w, h); }

/* 레인 배치 값 계산: lanes = 주인 배열(['hero','enemy'] 등, 2~4개). 판·그리기 없이 좌표만 → drawLanePanelMulti와 같은 반환 형태 */
function artLaneLayout(lanes) {
  var n = Math.max(2, Math.min(4, (lanes || []).length)), S = (ART_LAYOUT.lanes || ART_LANES_LAYOUT)[String(n)];
  if (!S) return null;
  var out = [];
  for (var i = 0; i < n; i++) out.push({ owner: lanes[i], x: S.cols[i].x, w: S.cols[i].w, centerX: S.cols[i].centerX });
  return { n: n, x: S.panel.x, y: S.panel.y, w: S.panel.w, h: S.panel.h, inner: S.inner, headH: S.headH, judgeY: S.judgeY, pxPerBeat: S.pxPerBeat,
           judgeText: S.judgeText, combo: S.combo, lanes: out };
}

/* 다중 레인 판. lanes = 주인 배열(왼→오, 2~4개), notes = [{dBeat, owner(필수), big, ghost, special, judged:'miss', dim}].
   owner가 lanes에 없는 노트는 그리지 않고 skipped로 센다. 같은 박(|dBeat 차| < 0.01)에 2개 레인 이상이면 노드 사이를 금색 점선 끈으로 잇는다(opts.tie === false면 생략).
   반환 {n, x, y, w, h, inner, headH, judgeY, pxPerBeat, judgeText, combo, lanes:[{owner, x, w, centerX}], ties, skipped} */
function drawLanePanelMulti(beat, lanes, notes, ctx, opts) {
  var c = _ctx(ctx), U = ART_UI, L = artLaneLayout(lanes); opts = opts || {};
  if (!L) return null;
  var b = beat || { beatIndex: 0, beatPhase: 0 }, x = L.x, y = L.y, w = L.w, h = L.h, S = (ART_LAYOUT.lanes || ART_LANES_LAYOUT)[String(L.n)];
  _artCardboard(c, x, y, w, h, 4);
  var ix = L.inner.x, iy = L.inner.y, iw = L.inner.w, ih = L.inner.h, hh = L.headH, jy = L.judgeY, ppb = L.pxPerBeat, i, k;
  _uR(c, U.ink, ix - 1, iy - 1, iw + 2, ih + 2); _uR(c, U.night0, ix, iy, iw, ih);
  for (i = 0; i < L.n; i++) {                                        // 레인 몸: 남색 2단 + 점 무늬(원본 레인과 같은 색)
    var ln = L.lanes[i];
    _uR(c, U.night1, ln.x + 1, iy + hh, ln.w - 2, ih - hh);
    for (var gx = ln.x + 3; gx < ln.x + ln.w - 2; gx += 6) for (var gy = iy + hh + (gx % 4); gy < iy + ih; gy += 4) _uP(c, U.night0, gx, gy);
    if (i > 0) _uR(c, U.ink, ln.x - S.sep, iy, S.sep, ih);            // 레인 사이 진한 선
  }
  var pos = ((b.beatIndex % 4) + 4) % 4 + (b.beatPhase || 0);
  for (k = 0; k < 8; k++) {                                          // 마디선 점선(레인마다, 사이 선은 비움)
    var dB = (4 - pos) % 4 + 4 * k, ly = Math.round(jy + 1 - dB * ppb);
    if (ly < iy + hh) break;
    if (dB < 0.01) continue;
    for (i = 0; i < L.n; i++) for (var lx = L.lanes[i].x + 1; lx < L.lanes[i].x + L.lanes[i].w - 1; lx += 4) _uR(c, U.night3, lx, ly, 2, 1);
  }
  _artJudgeLine(c, x + 2, x + w - 2, jy, b);                         // 공통 가로 판정선 1개
  var idx = {}, list = [], skipped = 0;
  for (i = 0; i < L.n; i++) idx[L.lanes[i].owner] = i;
  (notes || []).forEach(function (nt) { if (nt && idx.hasOwnProperty(nt.owner)) list.push(nt); else skipped++; });
  list.sort(function (a, d) { return d.dBeat - a.dBeat; });
  c.save(); c.beginPath(); c.rect(ix, iy + hh, iw, ih - hh); c.clip();   // 노트는 머리 아래에서 나온다
  var ties = 0, groups = {};
  if (opts.tie !== false) list.forEach(function (nt) { if (nt.judged === "miss" || nt.ghost) return; var key = Math.round(nt.dBeat * 100); (groups[key] = groups[key] || []).push(nt); });
  Object.keys(groups).forEach(function (key) {                       // 같은 박 끈: 금색 1px + 아래 진한 1px, 2칸마다 1칸 비움(점선)
    var g = groups[key], lo = 99, hi = -1;
    var owners = {}; g.forEach(function (nt) { owners[idx[nt.owner]] = true; });
    var ks = Object.keys(owners); if (ks.length < 2) return;
    ks.forEach(function (q) { lo = Math.min(lo, +q); hi = Math.max(hi, +q); });
    var ty = Math.round(jy + 1 - g[0].dBeat * ppb), x1 = L.lanes[lo].centerX, x2 = L.lanes[hi].centerX;
    for (var tx = x1; tx <= x2; tx++) { if ((tx - x1) % 3 === 2) continue; _uP(c, U.gold, tx, ty); _uP(c, U.ink, tx, ty + 1); }
    ties++;
  });
  for (var n = 0; n < list.length; n++) {
    var nt = list[n], cx = L.lanes[idx[nt.owner]].centerX, ny = Math.round(jy + 1 - nt.dBeat * ppb) + (nt.judged === "miss" ? 6 : 0);
    if (ny < iy + hh - 10 || ny > iy + ih + 10) continue;
    var alpha = nt.judged === "miss" ? 0.5 : (nt.dim ? 0.35 : 1);
    if (alpha < 1) { c.save(); c.globalAlpha = alpha; }
    drawLaneNode(nt.owner, cx, ny, nt.ghost ? "preview" : "normal", c);
    if (nt.special && b.beatPhase < 0.5) _artNote(c, cx, ny, nt.owner === "enemy" ? "enemy" : "hero", true, true);
    if (alpha < 1) c.restore();
  }
  c.restore();
  for (i = 0; i < L.n; i++) {                                        // 레인 머리: 주인 색 띠 3px + 그늘 1px + 아이콘(레인 노드 1배) + 아래 진한 선
    var hl = L.lanes[i], O = ART_LANE_OWNER[hl.owner] || ART_LANE_OWNER.hero;
    _uR(c, U.night2, hl.x, iy, hl.w, hh - 1);
    _lnR(c, O.band, hl.x, iy, hl.w, 3); _lnR(c, O.shade, hl.x, iy + 3, hl.w, 1);
    drawLaneNode(hl.owner, hl.centerX, iy + 13, "normal", c);
    _uR(c, U.ink, hl.x, iy + hh - 1, hl.w, 1);
  }
  _artJudgeCap(c, x + 2, jy); _artJudgeCap(c, x + w - 2, jy);
  _artTape(c, x + 3, y + 3, 10, -1); _artTape(c, x + w - 4, y + 3, 10, 1);
  L.ties = ties; L.skipped = skipped;
  _artLanesLast = L;
  return L;
}

/* 레인별 히트(그 레인 칸 안에서만 — 다른 레인·판 밖을 덮지 않음). owner = 레인 주인, grade 'perfect'|'good'|'miss', age = 판정 뒤 지난 박(0~0.5 표시).
   opts.layout = drawLanePanelMulti/artLaneLayout 반환값(생략 시 이번 화면에 마지막으로 그린 다중 레인). 반환 = 그렸는지 */
function drawLaneHit(owner, grade, age, ctx, opts) {
  var c = _ctx(ctx), H = ART_LANE_HIT, L = (opts && opts.layout) || _artLanesLast, a = age || 0;
  if (!L || a < 0 || a > H.life) return false;
  var ln = null, i;
  for (i = 0; i < L.lanes.length; i++) if (L.lanes[i].owner === owner) ln = L.lanes[i];
  if (!ln) return false;
  var p = a / H.life, jy = L.judgeY, cx = ln.centerX, O = ART_LANE_OWNER[owner] || ART_LANE_OWNER.hero, top = L.inner.y + L.headH;
  c.save(); c.beginPath(); c.rect(ln.x, top, ln.w, L.inner.y + L.inner.h - top); c.clip();
  if (grade === "miss") {                                            // 구겨진 종이 조각이 판정선 아래로 처짐(작게)
    if (p < 0.6) { var my = jy + 2 + Math.round(p * 8); _rect(c, "0", cx - 4, my - 2, 9, 5); _rect(c, "e", cx - 3, my - 1, 7, 3); _rect(c, "0", cx - 1, my, 3, 1); }
    c.restore(); return true;
  }
  var colH = H.column[grade] || H.column.good;
  if (p < 0.12) { _lnR(c, O.band, ln.x + 1, jy - 6, ln.w - 2, 6); _lnR(c, "9", ln.x + 2, jy - 5, ln.w - 4, 1); }   // 칸 전체 번쩍(주인 색)
  if (p < 0.6) {                                                     // 기둥 빛: 양쪽 가장자리 주인 색 줄이 위로 솟았다 짧아짐
    var hh = Math.round(colH * (p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.4)), y0 = jy - hh;
    _lnR(c, O.band, ln.x + 1, y0, 1, hh); _lnR(c, O.band, ln.x + ln.w - 2, y0, 1, hh);
    _lnR(c, O.shade, ln.x + 2, y0 + 2, 1, Math.max(0, hh - 2)); _lnR(c, O.shade, ln.x + ln.w - 3, y0 + 2, 1, Math.max(0, hh - 2));
  }
  if (p < 0.4) {                                                     // 별: 정수 반지름 3단
    var R = H.star[grade] || H.star.good, r = p < 0.12 ? R[0] : (p < 0.25 ? R[1] : R[2]);
    _artStar(c, cx, jy + 1, r, H.starCol[grade] || "c", "0");
  }
  var nb = grade === "perfect" ? 4 : 2;
  for (var k = 0; k < nb; k++) {                                     // 종이 조각: 칸 안에서 위로 튐
    if (p > 0.75) break;
    var sx = cx + (k % 2 ? 1 : -1) * Math.round((2 + (k >> 1) * 2) * (0.6 + p)), sy = jy - 2 - Math.round((10 + k * 3) * (1 - (1 - p) * (1 - p)));
    _artBit(c, sx - 1, sy, ART_HIT_BITS[k], k % 2, false);
  }
  c.restore();
  return true;
}

/* 동시 히트(같은 박 노트를 아무 키 한 번으로 모두 성공): owners = 성공한 레인 주인들. 각 레인 drawLaneHit + 2개 이상이면
   1안 '합동 섬광': 판정선을 따라 맨 왼쪽~맨 오른쪽 히트 레인 가운데를 잇는 가로 섬광(밝은 종이 심 + 금색 + 진한 테, 0~0.12박 굵게 → 0.25박 가늘게 → 0.4박 점).
   opts.mark(2안 '×N 합동 표식' — 부장 결정 ②로 1안과 함께 채택. 함수 기본값은 꺼짐 그대로, 엔진이 동시 성공 2개 이상일 때 mark:true를 넘긴다):
   섬광 위 가운데에 금색 × + 숫자(drawNumber, 0.3박까지 4px 떠오름). opts.layout은 drawLaneHit와 같음.
   반환 {count, x1, x2, y} — 그린 게 없으면 null */
function drawMultiHit(owners, grade, age, ctx, opts) {
  var c = _ctx(ctx), U = ART_UI, H = ART_LANE_HIT, L = (opts && opts.layout) || _artLanesLast, a = age || 0; opts = opts || {};
  if (!L || a < 0 || a > H.multiLife) return null;
  var hit = [], i;
  for (i = 0; i < L.lanes.length; i++) if ((owners || []).indexOf(L.lanes[i].owner) >= 0) hit.push(L.lanes[i]);
  if (!hit.length) return null;
  hit.forEach(function (ln) { drawLaneHit(ln.owner, grade, a, c, { layout: L }); });
  var jy = L.judgeY, x1 = hit[0].centerX, x2 = hit[hit.length - 1].centerX, p = a / H.multiLife;
  if (hit.length < 2 || grade === "miss") return { count: hit.length, x1: x1, x2: x2, y: jy };
  if (p < 0.12) {
    _uR(c, U.ink, x1 - 2, jy - 3, x2 - x1 + 5, 8);
    _uR(c, U.gold, x1 - 1, jy - 2, x2 - x1 + 3, 6); _uR(c, U.paperLight, x1, jy - 1, x2 - x1 + 1, 4);
  } else if (p < 0.25) {
    _uR(c, U.ink, x1 - 1, jy - 2, x2 - x1 + 3, 6); _uR(c, U.gold, x1, jy - 1, x2 - x1 + 1, 4); _uR(c, U.paperLight, x1, jy, x2 - x1 + 1, 1);
  } else if (p < 0.4) {
    for (var tx = x1; tx <= x2; tx += 3) { _uP(c, U.ink, tx, jy + 2); _uR(c, U.gold, tx, jy, 2, 2); }
  }
  if (p < 0.4) hit.forEach(function (ln) {                           // 섬광 위에 별을 다시(별이 섬광에 묻히지 않게, drawLaneHit와 같은 3단)
    var R = H.star[grade] || H.star.good;
    _artStar(c, ln.centerX, jy + 1, p < 0.12 ? R[0] : (p < 0.25 ? R[1] : R[2]), H.starCol[grade] || "c", "0");
  });
  if (opts.mark && p < 0.6) {                                        // 2안: × + 숫자. 가운데 = 히트 구간 가운데, 판정선 위 30px
    var mx = Math.round((x1 + x2) / 2) - 8, my = jy - 30 - Math.round(Math.min(1, p / 0.6) * 4);
    for (var d = 0; d < 5; d++) { _uR(c, U.ink, mx + d - 1, my + d - 1, 3, 3); _uR(c, U.ink, mx + 4 - d - 1, my + d - 1, 3, 3); }
    for (d = 0; d < 5; d++) { _uP(c, U.gold, mx + d, my + d); _uP(c, U.gold, mx + 4 - d, my + d); }
    drawNumber(hit.length, mx + 7, my - 2, { color: "5", scale: 1 }, c);
  }
  return { count: hit.length, x1: x1, x2: x2, y: jy };
}

/* 판정 글자·콤보를 다중 레인 판 기준 자리에(4레인은 판이 넓어 가운데가 달라짐). 원본 drawJudgeText·drawCombo를 그대로 부르되
   그 한 번 동안만 ART_LAYOUT.lane·judgeText·combo를 lanes[n] 값으로 바꿨다가 되돌린다(같은 동기 호출 안, 상태 남기지 않음) */
function _artWithLaneLayout(n, fn) {
  var S = (ART_LAYOUT.lanes || ART_LANES_LAYOUT)[String(n)];
  if (!S) return fn();
  var keep = { lane: ART_LAYOUT.lane, judgeText: ART_LAYOUT.judgeText, combo: ART_LAYOUT.combo };
  ART_LAYOUT.lane = { x: S.panel.x, y: S.panel.y, w: S.panel.w, h: S.panel.h, judgeY: S.judgeY, pxPerBeat: S.pxPerBeat, centerX: S.panel.x + (S.panel.w >> 1), inner: S.inner };
  ART_LAYOUT.judgeText = S.judgeText; ART_LAYOUT.combo = S.combo;
  try { return fn(); } finally { ART_LAYOUT.lane = keep.lane; ART_LAYOUT.judgeText = keep.judgeText; ART_LAYOUT.combo = keep.combo; }
}
function drawJudgeTextLanes(n, kind, age, ctx) { return _artWithLaneLayout(n, function () { return drawJudgeText(kind, age, ctx); }); }
function drawComboLanes(n, combo, beat, ctx) { return _artWithLaneLayout(n, function () { return drawCombo(combo, beat, ctx); }); }

if (typeof module !== "undefined" && module.exports) {
  var _lanesExports = { ART_LANES_LAYOUT: ART_LANES_LAYOUT, ART_LANE_OWNER: ART_LANE_OWNER, ART_LANE_HIT: ART_LANE_HIT,
    artLaneLayout: artLaneLayout, drawLanePanelMulti: drawLanePanelMulti, drawLaneHit: drawLaneHit, drawMultiHit: drawMultiHit,
    drawJudgeTextLanes: drawJudgeTextLanes, drawComboLanes: drawComboLanes };
  Object.keys(_lanesExports).forEach(function (k) { module.exports[k] = _lanesExports[k]; });
}

/* ======================================================================
 * 3막(솜구름 동굴) — 4레인 판 · 왼쪽 열 +14 · 축소 카드 3장 · 3인 대열(task#353 = 아트팀장 TASK#351 위임).
 * make_act3_candidate.py가 원본 draw.js(45f384d7…) 끝에 이 파일을 그대로 붙여 dev/wip/act3/draw_candidate.js를 만든다.
 * 원본 함수·변수는 하나도 다시 정의하지 않는다. 로드할 때 ART_LAYOUT·ART_LAYOUT_ACT2를 바꾸지 않는다 → 1·2막 화면은 1바이트도 안 바뀐다.
 * 3막 배치는 artWithLayoutAct3(fn) 한 번의 동기 호출 동안만 덮었다가 finally로 되돌린다(_artWithLaneLayout과 같은 방식, 상태 남지 않음).
 * 계약 문서: docs/visual-reference/pixel-renewal/stage2/act3/api_act3.md
 * 시간은 beat({beatIndex, barIndex, beatPhase, paused})와 age만. 타이머·난수·Date·fetch 없음. 화면 글자 없음(카드 이름도 그리지 않음).
 * 그림(SPRITES id·drawHealer 등 2단계 함수)이 없으면 그 부분만 조용히 건너뛴다.
 * ==================================================================== */
var ART_LAYOUT_ACT3 = {
  lanes: ["hero", "mage", "healer", "enemy"],      // 4레인 = ART_LAYOUT.lanes["4"](판 4,8 86×286)
  dx: 14,                                          // 왼쪽 열 이동량(api_lanes 4장 이동안)
  // 왼쪽 열 +14 — artWithLayoutAct3 동안 ART_LAYOUT 같은 이름 키를 이 값으로
  set: {
    hpParty: {x: 98, y: 8, w: 146, h: 14, text: {x: 192, y: 8, w: 48, h: 14}},   // 폭 −6: 오른끝 244(매단 달 보호 칸 245 앞)
    turn: {x: 98, y: 27, w: 117, h: 34},
    pauseButton: {x: 98, y: 80, w: 64, h: 28},
    dialog: {x: 98, y: 300, w: 534, h: 56, text: {x: 110, y: 308, w: 510, h: 40, lines: 2, charsApprox: 62}},
    hero: {x: 280, y: 286}
  },
  plates: {pauseHint: {x: 166, y: 83, w: 84, h: 22, kind: "tag"}},
  // 3막 미니게임·쉼터 제목판(+14, 폭 −6 = 달·해 보호 칸 앞에서 끝)
  scene: {heading: {x: 98, y: 27, w: 146, h: 22}, progress: {x: 98, y: 53, w: 120, h: 22}, gulpCount: {x: 98, y: 53, w: 96, h: 22}},
  // 축소 카드 3장(부장 결정 ①): 54×70, 한 줄. 이름 없음(얼굴 40 + 별 3). 오른끝 264 = message(266) 앞 2px
  cards: {order: ["hero", "mage", "healer"], y: 112, w: 54, h: 70, x: {hero: 98, mage: 154, healer: 210},
    face: {dx: 7, dy: 6, size: 40, crop: {x: 4, y: 3}}, stars: {dy: 57, dx0: 11, step: 16, r: 5}, band: {dy: 4, h: 2},
    faceBg: {hero: "b", mage: "f", healer: "l"}, band_col: {hero: "X", mage: "i", healer: "m"}},
  message: {x: 266, y: 114, w: 162, h: 46},        // 오른끝 428 그대로(적 칸 436 앞)
  messageWide: {x: 168, y: 114, w: 260, h: 46},    // 변신 중(카드 3장 숨김)만 — 부장 결정 (가) 확정(TASK#356 ②·#361): 2막 messageBox(transform_t3/t4)와 같은 칸. 그리기 함수는 읽지 않음(엔진 messageBox용 값)
  // 대열(용사 선봉): 뒤 → 앞 그리기 순서 = order. 앵커 y 286
  party: {healer: {x: 130, y: 286}, mage: {x: 196, y: 286}, hero: {x: 280, y: 286}},
  order: ["healer", "mage", "hero"],
  healerBox: {x: 98, y: 206, w: 67, h: 80},        // 힐러 그림 전 자리(api_lanes party.healer +14)
  staff: {dx: 14, dy: -62}                         // 법사 지팡이 끝(ART_LAYOUT_ACT2.staff와 같음)
};

/* 3막 배치를 fn 한 번 동안만: ART_LAYOUT.hpParty·turn·pauseButton·dialog·hero·plates.pauseHint, ART_LAYOUT_ACT2.message·mage·hero.
   fn이 던져도 finally로 되돌린다. 반환 = fn() */
function artWithLayoutAct3(fn) {
  var L = ART_LAYOUT, A = typeof ART_LAYOUT_ACT2 !== "undefined" ? ART_LAYOUT_ACT2 : null, S = ART_LAYOUT_ACT3, k;
  var keep = {}, keepP = L.plates ? L.plates.pauseHint : undefined, keepA = A ? { message: A.message, mage: A.mage, hero: A.hero } : null;
  for (k in S.set) keep[k] = L[k];
  for (k in S.set) L[k] = S.set[k];
  if (L.plates) L.plates.pauseHint = S.plates.pauseHint;
  if (A) { A.message = S.message; A.mage = S.party.mage; A.hero = S.party.hero; }
  try { return fn(); }
  finally {
    for (k in keep) L[k] = keep[k];
    if (L.plates) L.plates.pauseHint = keepP;
    if (A) { A.message = keepA.message; A.mage = keepA.mage; A.hero = keepA.hero; }
  }
}

/* 카드 자리 계산만(그리지 않음): who 'hero'|'mage'|'healer' → {x, y, w, h, face:{x,y,w,h}, stars:[{x,y,r}×3]} */
function artCardBoxAct3(who) {
  var C = ART_LAYOUT_ACT3.cards, x = C.x[who];
  if (typeof x !== "number") return null;
  var y = C.y, f = C.face, st = C.stars, out = { who: who, x: x, y: y, w: C.w, h: C.h, face: { x: x + f.dx, y: y + f.dy, w: f.size, h: f.size }, stars: [] };
  for (var i = 0; i < 3; i++) out.stars.push({ x: x + st.dx0 + i * st.step, y: y + st.dy, r: st.r });
  return out;
}

/* 큰 노드 모양(카드 얼굴 자리 표시용 — 초상 그림이 아직 없는 힐러). drawLaneNode와 같은 마스크(_artNodeMask)를 반지름 r로 */
function _artBigNode(c, owner, cx, cy, r) {
  var N = ART_NODE, S = N[owner] || N.hero, m = _artNodeMask(owner, r), n = 2 * r + 1, x0 = cx - r, y0 = cy - r, i, j;
  function In(ii, jj) { return jj >= 0 && jj < n && ii >= 0 && ii < n && m[jj][ii]; }
  for (j = -1; j <= n; j++) for (i = -1; i <= n; i++) if (!In(i, j) && (In(i - 1, j) || In(i + 1, j) || In(i, j - 1) || In(i, j + 1))) _pP(c, N.ink, x0 + i, y0 + j);
  for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
    if (!m[j][i]) continue;
    var dx = i - r, dy = j - r, e = !In(i - 1, j) || !In(i + 1, j) || !In(i, j - 1) || !In(i, j + 1), col = e ? (S.border || N.border) : S.fill;
    if (!e && owner === "healer" && Math.abs(dx + dy) <= 1 && Math.abs(dx) < r - 2) col = S.accent;   // 잎맥(굵게 2px)
    if (!e && owner === "healer" && Math.abs(dx - dy) === 0 && Math.abs(dx) > 1 && Math.abs(dx) < (r >> 1)) col = S.accent; // 곁맥
    _pP(c, col, x0 + i, y0 + j);
  }
}

/* 축소 파티 카드 1장(54×70): 얇은 판지(3) + 종이 + 주인 색 띠 2px + 얼굴 40(초상 48에서 가운데 40을 잘라 1배 — 늘리지 않음) + 별 3(r5).
   who 'hero'|'mage'|'healer', faceState 'brave'|'tense'|'teary'|'wince', stars 1~3. 초상이 없으면 주인 노드 모양을 크게(자리 표시).
   opts {x, y}(선택, 자리 바꾸기). 반환 = artCardBoxAct3 형태 */
function drawPartyCardSmall(who, faceState, stars, ctx, opts) {
  var c = _ctx(ctx), U = ART_UI, C = ART_LAYOUT_ACT3.cards, B = artCardBoxAct3(who); opts = opts || {};
  if (!B) return null;
  if (typeof opts.x === "number" || typeof opts.y === "number") {
    var ddx = (typeof opts.x === "number" ? opts.x : B.x) - B.x, ddy = (typeof opts.y === "number" ? opts.y : B.y) - B.y;
    B.x += ddx; B.y += ddy; B.face.x += ddx; B.face.y += ddy; B.stars.forEach(function (s) { s.x += ddx; s.y += ddy; });
  }
  var r = _artCardboard(c, B.x, B.y, B.w, B.h, 3);
  _uR(c, U.ink, r.x, r.y, r.w, r.h); _uR(c, U.paper, r.x + 1, r.y + 1, r.w - 2, r.h - 2);
  _uR(c, U.paperShade, r.x + 1, r.y + r.h - 2, r.w - 2, 1);
  _lnR(c, C.band_col[who] || "X", r.x + 1, B.y + C.band.dy, r.w - 2, C.band.h);              // 주인 색 띠(레인 머리 띠와 같은 색)
  var f = B.face, fs = faceState || "brave", pid = "portrait_" + who + "_" + fs, ps = SPRITES[pid];
  _rect(c, "0", f.x - 1, f.y - 1, f.w + 2, f.h + 2); _lnR(c, C.faceBg[who] || "b", f.x, f.y, f.w, f.h);
  var cv = ps ? _artFrameCanvas(pid, 0) : null;
  if (cv) {
    var cx0 = Math.min(C.face.crop.x, Math.max(0, ps.w - f.w)), cy0 = Math.min(C.face.crop.y, Math.max(0, ps.h - f.h));
    c.drawImage(cv, cx0, cy0, f.w, f.h, f.x, f.y, f.w, f.h);
  } else _artBigNode(c, ART_NODE[who] ? who : "hero", f.x + (f.w >> 1), f.y + (f.h >> 1), 14);
  for (var i = 0; i < 3; i++) _artStar(c, B.stars[i].x, B.stars[i].y, B.stars[i].r, i < (stars || 1) ? "5" : "f", "0");
  return B;
}
/* 힐러 카드(3막 데이터 11장 이름) = 축소 카드 힐러 자리 */
function drawHealerCard(faceState, stars, ctx, opts) { return drawPartyCardSmall("healer", faceState, stars, ctx, opts); }
/* 카드 3장 한 줄. faces = 문자열(셋 같음) 또는 {hero, mage, healer}, stars = 숫자 또는 {hero, mage, healer}. opts.only = ['hero','mage'](합류 전) */
function drawPartyCardsAct3(faces, stars, ctx, opts) {
  var c = _ctx(ctx), out = []; opts = opts || {};
  ART_LAYOUT_ACT3.cards.order.forEach(function (who) {
    if (opts.only && opts.only.indexOf(who) < 0) return;
    var fs = typeof faces === "string" ? faces : (faces && faces[who]), sn = typeof stars === "number" ? stars : (stars && stars[who]);
    out.push(drawPartyCardSmall(who, fs || "brave", sn || 1, c));
  });
  return out;
}

/* 3인 대열(용사 선봉): 힐러 → 법사 → 용사 순서로 그린다(앞 캐릭터가 위). 자리 = v.formation(엔진 partyFormation) 우선, 없으면 ART_LAYOUT_ACT3.party.
   v = {formation?, face, heroPose, heroStart, mage:{pose,startBeat,flash,face}, healer:{pose,startBeat,face}}. 힐러 그림(drawHealer, 2단계)이 없으면 건너뜀.
   반환 {hero:{x,y}, mage:{x,y}, healer:{x,y}, drawn:['mage','hero',...]} */
function drawPartyAct3(v, beat, ctx) {
  var c = _ctx(ctx), P = ART_LAYOUT_ACT3.party, out = { drawn: [] }; v = v || {};
  ART_LAYOUT_ACT3.order.forEach(function (who) {
    var p = _artPartyPos(v, P, who); out[who] = p;
    if (!p) return;
    var ok = false;
    if (who === "hero") ok = drawHero(p.x, p.y, v.heroPose || "idle", v.face, beat, c, { startBeat: v.heroStart }) !== false;
    else if (who === "mage") { var m = v.mage || {}; ok = drawMage(p.x, p.y, m.pose || "idle", m.face || v.face, beat, c, { startBeat: m.startBeat, flash: m.flash }); }
    else if (who === "healer" && typeof drawHealer === "function") { var h = v.healer || {}; ok = drawHealer(p.x, p.y, h.pose || "idle", h.face || v.face, beat, c, { startBeat: h.startBeat, flash: h.flash }) !== false; }
    if (ok) out.drawn.push(who);
  });
  return out;
}

/* 3막 전투 장면. v = drawBattleSceneAct2와 같고 더해서:
   v.notes = [{dBeat, owner, ...}](drawLanePanelMulti 형식, owner 없으면 kind로), v.hits = {owners, grade, age}(같은 박 성공), v.healer {pose,startBeat,face},
   v.stars = {hero, mage, healer}, v.place 'cave'|'deep'|'gate'(drawStageBgAct3가 생기면), v.light, v.cards !== false.
   배경: drawStageBgAct3(2단계)가 있으면 그것, 없으면 drawStageBgAct2(자리 표시). 변신: drawTransformFxAct3가 있으면 그것, 없으면 2막 것 */
function drawBattleSceneAct3(v, beat, ctx) {
  var c = _ctx(ctx), L = ART_LAYOUT, S = ART_LAYOUT_ACT3;
  _rect(c, "0", 0, 0, L.logical.w, L.logical.h);
  var tfOn = !!(v.transform && v.transform.t < 1);
  var lt = typeof drawStageBgAct3 === "function" ? drawStageBgAct3(v.place || "cave", v.light || "day", beat, c, { noProp: tfOn }) : drawStageBgAct2(v.light || "day", beat, c);
  if (v.enemy) {
    if (v.transform && v.transform.t < 1) (typeof drawTransformFxAct3 === "function" ? drawTransformFxAct3 : drawTransformFxAct2)(v.transform.t, beat, c, { layers: v.enemy.layers });
    else drawEnemy(v.enemy.layers, v.enemy.stage, v.enemy.pose, beat, { smirk: v.enemy.smirk, panic: v.enemy.panic, startBeat: v.enemy.startBeat }, c);
  }
  var P = drawPartyAct3(v, beat, c);
  if (v.enemy && v.heroPose === "attack") drawFx("fx_slash", L.enemy.x - 24, L.enemy.y - 52, beat, v.heroStart, c);
  if (v.magic && P.mage) drawMagicFx(v.magic.grade, P.mage.x + S.staff.dx, P.mage.y + S.staff.dy, L.enemy.x, L.enemy.y - 120, v.magic.age, c);
  if (v.heal && typeof drawHealFx === "function") drawHealFx(v.heal.grade, P, v.heal.age, c);
  if (typeof artCaveTint === "function") artCaveTint(lt, c); else drawLightTint(lt, c);   // task#355: 'deep'(깊은 동굴) 색조
  var notes = (v.notes || []).map(function (n) { if (n.owner) return n; var q = {}, k; for (k in n) q[k] = n[k]; q.owner = n.kind || "hero"; return q; });
  var hiddenCards = v.transform && v.transform.t < 1;
  return artWithLayoutAct3(function () {
    drawHpBar(v.hp, v.maxHp, beat, c);
    if (v.healNum && typeof drawHealNumber === "function") drawHealNumber(v.healNum.n, v.healNum.age, c);   // task#355: 회복 +n
    if (v.enemy) {                                                   // task#355: 적 머리 표식 ▼ = 그 적 그림 윗변 12px 위(낮은 거미가 표식과 멀어지지 않게) — 한 번만 덮고 되돌림
      var hm = ART_LAYOUT.enemyHeadMark, top = typeof artEnemyTopAct3 === "function" ? artEnemyTopAct3(v.enemy.layers, v.enemy.stage) : null;
      if (hm && top !== null) ART_LAYOUT.enemyHeadMark = { x: hm.x, y: Math.max(hm.y, top - 12), w: hm.w, h: hm.h };
      try { drawEnemyPanel(v.enemy.hp, v.enemy.max, v.enemy.transformAt, v.enemy.stage, c); } finally { ART_LAYOUT.enemyHeadMark = hm; }
    }
    if (v.turn) drawTurnList(v.turn.entries, v.turn.current, beat, c);
    var lay = drawLanePanelMulti(beat, S.lanes, notes, c);
    if (v.hits && v.hits.owners) drawMultiHit(v.hits.owners, v.hits.grade, v.hits.age, c, { layout: lay, mark: v.hits.owners.length > 1 });
    if (v.cards !== false && !hiddenCards) drawPartyCardsAct3(v.cardFaces || v.face, v.stars || 1, c, { only: v.cardsOnly });
    if (v.judge) drawJudgeTextLanes(4, v.judge.kind, v.judge.age, c);
    drawComboLanes(4, v.combo, beat, c);
    if (v.countIn) drawCountIn(v.countIn, beat, c);
    return { lanes: lay, party: P };
  });
}

if (typeof module !== "undefined" && module.exports) {
  var _act3Exports = { ART_LAYOUT_ACT3: ART_LAYOUT_ACT3, artWithLayoutAct3: artWithLayoutAct3, artCardBoxAct3: artCardBoxAct3, drawPartyCardSmall: drawPartyCardSmall,
    drawHealerCard: drawHealerCard, drawPartyCardsAct3: drawPartyCardsAct3, drawPartyAct3: drawPartyAct3, drawBattleSceneAct3: drawBattleSceneAct3 };
  Object.keys(_act3Exports).forEach(function (k) { module.exports[k] = _act3Exports[k]; });
}

/* ======================================================================
 * 3막 2단계(task#355 = 아트팀장 TASK#351 2단계): 동굴 배경 · 힐러 · 회복 효과 · t5/t6 변신 · 힐러 합류 · mg_leaf · mg_echo · 쉼터.
 * 그림 = SPRITES_ACT3(dev/wip/act3/sprites_act3_part.js → sprites_candidate.js). 그림이 없으면 그 부분만 건너뛴다.
 * 대열은 1단계 ART_LAYOUT_ACT3.party(힐러 130 · 법사 196 · 용사 280), 그리기 순서 뒤 → 앞(힐러 → 법사 → 용사).
 * ==================================================================== */
ART_LAYOUT_ACT3.transformPanel = { t5: "prop_cotton_screen", t6: "prop_castle_gate" };   // 2막 ART_LAYOUT_ACT2.transformPanel과 같은 쓰임
ART_LAYOUT_ACT3.bg = { web: { x: 404, y: 70 }, gate: { x: 590, y: 286 }, deepTint: "#9aa3d6" };   // 거미줄 장식(바닥 가운데 anchor) · 성문 배경 소품 · 깊은 동굴 곱하기 색조(62색 밖 색은 곱하기 결과로만)
ART_LAYOUT_ACT3.scenes = {
  join: { healerFrom: -40, nose: { dx: 6, dy: -50 }, card: { x: 293, y: 96 } },          // 힐러 합류: 힐러는 x −40에서 130까지 걸어옴. nose = 용사 코(용사 anchor 기준). card = 합류 카드 띄우는 자리(가운데)
  mg_leaf: { grass: [[372, 286], [428, 286], [484, 286], [540, 286]], scale: 2, flute: { dx: 14, dy: -50 } },   // 시든 풀 4포기(바닥 가운데 anchor, 2배). flute = 힐러 풀피리 끝(힐러 anchor 기준)
  mg_echo: { crystals: [["hero", 376, 274], ["mage", 432, 274], ["healer", 488, 274], ["enemy", 544, 274]], scale: 2 },   // 레인 순서 = 수정 순서(왼→오)
  camp: { fire: { x: 300, y: 214, w: 64, h: 76 }, ring: { x: 332, y: 292 }, hero: { x: 400, y: 286 }, mage: { x: 246, y: 286 }, healer: { x: 176, y: 286 } }   // 2막 쉼터 + 힐러(법사 뒤 왼쪽)
};

/* 적 그림 윗변 y(640 좌표, 그 단계 idle 0번 프레임의 처음 칠한 행): 머리 표식·이름판 높이 권장값 계산용. 그림 없으면 null */
function artEnemyTopAct3(layers, stage) {
  var id = layers && layers[Math.min(layers.length - 1, stage >= 2 ? 1 : 0)], s = id && SPRITES[id];
  if (!s) return null;
  return ART_LAYOUT.enemy.y - s.anchor.y + _artOpaqueTop(id);
}

/* ---- 배경: 솜구름 동굴 ----
   place 'cave'(입구, 기본) | 'deep'(깊은 동굴 — 어둡게, 수정 빛은 장면 함수가) | 'gate'(성문 앞 — 오른쪽에 prop_castle_gate), opts.noProp = 거미줄·성문 소품 안 그림(변신 중),
   light 'day'|'dusk'|'night'. ① bg_cave_day(없으면 2막 drawStageBgAct2 자리 표시) → ② cave·deep = 천장 고무줄 거미줄 prop_rubber_web, gate = 성문 → ③ opts.fire면 모닥불.
   반환 = 장면 함수가 UI 전에 drawLightTint(반환값)로 덮을 light. deep은 drawLightTint 대신 artCaveTint('deep')를 장면 함수가 부른다(같은 곱하기 방식) */
function drawStageBgAct3(place, light, beat, ctx, opts) {
  var c = _ctx(ctx), W = ART_LAYOUT.logical.w, B = ART_LAYOUT_ACT3.bg; opts = opts || {};
  var pl = place === "deep" || place === "gate" ? place : "cave", lt = light === "dusk" || light === "night" ? light : "day";
  if (!(SPRITES.bg_cave_day && SPRITES.bg_cave_day.w === W)) return drawStageBgAct2(lt, beat, c, opts);
  drawSprite("bg_cave_day", 0, 0, null, c);
  if (!opts.noProp && pl !== "gate" && SPRITES.prop_rubber_web) drawSprite("prop_rubber_web", B.web.x, B.web.y + artSwing(beat), null, c);   // 끈에 매단 거미줄(마디마다 1px)
  if (!opts.noProp && pl === "gate" && SPRITES.prop_castle_gate) drawSprite("prop_castle_gate", B.gate.x, B.gate.y, null, c);
  if (opts.fire) drawCampFire(opts.fire, beat, c);
  return pl === "deep" ? "deep" : lt;
}
/* 동굴 색조: 'deep'은 깊은 동굴 곱하기(#9aa3d6), 나머지는 drawLightTint와 같다. 반환 = 덮었는지 */
function artCaveTint(light, ctx) {
  if (light !== "deep") return drawLightTint(light, ctx);
  var c = _ctx(ctx);
  c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = ART_LAYOUT_ACT3.bg.deepTint; c.fillRect(0, 0, ART_LAYOUT.logical.w, ART_LAYOUT.logical.h); c.restore();
  return true;
}

/* ---- 힐러 ---- 포즈 이름은 용사·법사와 같고 더해서 heal(풀피리 붊)·walk·defeated·sit. cast = heal.
   hurt = 피격 그림 + 얼굴 wince, defeated = 쓰러짐 그림 자체 표정(얼굴 레이어 없음 — faceBox poses.defeated = null, task#360), sit = healer_camp.
   얼굴 레이어 face_healer_<표정>은 몸 실루엣 안쪽에만(_artHealerFace) */
var ART_HEALER_ANIMS = { idle: ["healer_body", "idle"], heal: ["healer_body", "heal"], cast: ["healer_body", "heal"], attack: ["healer_body", "heal"],
  hurt: ["healer_body", "hurt"], defeated: ["healer_body", "defeated"], walk: ["healer_body", "walk"], sit: ["healer_camp", "sit"] };
function drawHealer(x, y, pose, faceState, beat, ctx, opts) {
  var c = _ctx(ctx); opts = opts || {};
  var na = ART_HEALER_ANIMS[pose] || ART_HEALER_ANIMS.idle, ns = SPRITES[na[0]];
  if (ns && ns.anims && !ns.anims[na[1]]) { na = ART_HEALER_ANIMS.idle; ns = SPRITES[na[0]]; }
  if (!ns || !ns.anims || !ns.anims[na[1]]) return false;
  var fs = pose === "hurt" ? "wince" : (pose === "defeated" ? "teary" : (faceState || "brave"));
  var ev = ["idle", "sit", "walk"].indexOf(na[1]) < 0;
  var k = _artAnimIndex(ns, na[1], beat, ev ? opts.startBeat : undefined);
  var fr = ns.anims[na[1]][k];
  drawSprite(na[0], x, y, { frame: fr, flip: opts.flip, alpha: opts.alpha }, c);
  if (ns.faceBox) _artHealerFace(c, na[0], na[1], fr, fs, x, y, opts);
  return true;
}
/* task#360: 힐러 얼굴 레이어는 '몸 실루엣 안쪽'(그 화소와 4방향 이웃이 모두 칠해진 곳)에만 얹는다.
   정면 얼굴 레이어가 3/4 옆모습 머리보다 넓어 오른쪽이 윤곽 밖으로 나가던 것을 막고 몸 윤곽을 살린다.
   faceBox poses가 null인 포즈(defeated)는 얹지 않는다(그림 자체 표정). 결과 화소 목록은 (몸·프레임·표정)마다 한 번 계산해 둔다 */
var _artHealerFaceCache = {};
function _artHealerFace(c, bodyId, anim, frame, state, x, y, opts) {
  var off = artFaceOffset(bodyId, anim), fid = "face_healer_" + state;
  if (!off || !SPRITES[fid]) return false;
  var key = bodyId + "#" + frame + "#" + state, list = _artHealerFaceCache[key];
  if (!list) {
    var B = _artRows(bodyId), F = _artRows(fid), s = SPRITES[bodyId];
    if (!B || !F) return false;
    var rows = B.frames[frame], fr = F.frames[0], ax = s.anchor.x, ay = s.anchor.y, W = B.w, H = B.h;
    var op = function (bx, by) { return bx >= 0 && by >= 0 && bx < W && by < H && rows[by].charAt(bx) !== "."; };
    list = [];
    for (var j = 0; j < F.h; j++) for (var i = 0; i < F.w; i++) {
      var ch = fr[j].charAt(i); if (ch === ".") continue;
      var bx = ax + off.dx + i, by = ay + off.dy + j;
      if (op(bx, by) && op(bx - 1, by) && op(bx + 1, by) && op(bx, by - 1) && op(bx, by + 1)) list.push([bx - ax, by - ay, ch]);
    }
    _artHealerFaceCache[key] = list;
  }
  var px = Math.round(x), py = Math.round(y), flip = opts && opts.flip;
  if (opts && opts.alpha !== undefined) { c.save(); c.globalAlpha = opts.alpha; }
  for (var n = 0; n < list.length; n++) { var q = list[n]; c.fillStyle = PAL(q[2]); c.fillRect(flip ? px - q[0] - 1 : px + q[0], py + q[1], 1, 1); }
  if (opts && opts.alpha !== undefined) c.restore();
  return true;
}

/* ---- 회복 효과 ----
   grade 'perfect'|'good'|'miss', P = 대열 자리 {hero,mage,healer}(drawPartyAct3 반환 또는 ART_LAYOUT_ACT3.party), age = 판정 뒤 지난 박.
   perfect·good: 0~0.6박 힐러 머리 위에서 잎(fx_heal_leaf) 3장(good 2장)이 파티 머리 위로 떠올라 퍼지며 초록·흰 반짝이(코드 십자 2단).
   miss: 0~0.8박 힐러 머리 위 잎(prop_leaf_flying) 1장이 좌우로 팔랑이며 떨어진다. 반환 = 그렸는지 */
var ART_HEAL = { life: 0.6, missLife: 0.8, rise: 12 };
function _artSparkle(c, x, y, big, col) {   // 십자 반짝이: 진한 윤곽 + 색(62색 문자)
  var r = big ? 2 : 1;
  _lnR(c, "0", x - r - 1, y - 1, 2 * r + 3, 3); _lnR(c, "0", x - 1, y - r - 1, 3, 2 * r + 3);
  _lnR(c, col, x - r, y, 2 * r + 1, 1); _lnR(c, col, x, y - r, 1, 2 * r + 1); _pP(c, "9", x, y);
}
function drawHealFx(grade, P, age, ctx) {
  var c = _ctx(ctx), H = ART_HEAL, a = age || 0; P = P || ART_LAYOUT_ACT3.party;
  var hl = P.healer || ART_LAYOUT_ACT3.party.healer;
  if (a < 0) return false;
  if (grade === "miss") {
    if (a > H.missLife || !SPRITES.prop_leaf_flying) return false;
    var sway = Math.round(Math.sin(a * Math.PI * 4) * 6), fy = hl.y - 84 + Math.round(a / H.missLife * 46);
    drawSprite("prop_leaf_flying", hl.x + 10 + sway, fy, { flip: sway < 0 }, c);
    return true;
  }
  if (a > H.life) return false;
  var p = a / H.life, who = ["healer", "mage", "hero"], n = grade === "perfect" ? 3 : 2, k;
  for (k = 0; k < n; k++) {
    var t = P[who[k]] || ART_LAYOUT_ACT3.party[who[k]]; if (!t) continue;
    var x = Math.round(hl.x + (t.x + 16 - hl.x) * Math.min(1, p * 1.6)), y = Math.round(t.y - 64 - H.rise * p);   // 머리 오른쪽 옆에서 떠오름(카드 아래 칸 y≤182와 떨어짐)
    if (SPRITES.fx_heal_leaf && p < 0.85) drawSprite("fx_heal_leaf", x, y, { flip: k % 2 === 1 }, c);
    if (p > 0.2) { _artSparkle(c, t.x - 12, t.y - 70 - Math.round(10 * p), p < 0.5, "m"); _artSparkle(c, t.x + 12, t.y - 58 - Math.round(8 * p), p >= 0.5, "9"); }
  }
  return true;
}
/* 회복 숫자 +n(초록, drawNumber 1배 — 화면 글자 아님): 파티 HP 바 오른끝 아래에서 0~1박 4px 떠오름. 3막 자리(hpParty 98,8,146)는 artWithLayoutAct3 안에서 부르면 그 값 */
function drawHealNumber(n, age, ctx) {
  var c = _ctx(ctx), b = ART_LAYOUT.hpParty, a = age || 0;
  if (!(n > 0) || a < 0 || a > 1) return false;
  return drawNumber("+" + n, b.x + b.w - 2, b.y + b.h + 3 - Math.round(a * 4), { align: "right", color: "6", shadow: "0" }, c);
}

/* ---- 3막 변신(2막 drawTransformFxAct2 순서 그대로 + 3막 덧그림) ----
   t = 변신 시작 뒤 지난 박 / beats(0~1). 가림판 = transformPanel(t5 솜 가림판 prop_cotton_screen, t6 성문 prop_castle_gate). 2막 공용 옷가지(prop_clothes_pop)는 그리지 않는다(task#360).
   t5: 6~7.5박 솜 퍼프(fx_cotton_puff, burst 칸 가운데)가 커졌다(1배)가 0.5박마다 2px 내려앉음. t6: 2~6박 박마다 가림판 위에서 뽁뽁이 파편(fx_bubble_pop 1·2 번갈아), 6~7.5박 솜 퍼프.
   opts {layers, panel} — layers의 첫 id 앞부분(t5/t6)으로 가림판을 고른다. 반환 {panel} */
function drawTransformFxAct3(t, beat, ctx, opts) {
  var c = _ctx(ctx), T = ART_LAYOUT.transform, bp = T.bushPanel, bu = T.burst; opts = opts || {};
  var key = opts.layers ? String(opts.layers[0]).split("_")[0] : "";
  var pid = opts.panel || ART_LAYOUT_ACT3.transformPanel[key] || "prop_cotton_screen";
  var keepPop = SPRITES.prop_clothes_pop;                            // task#360: 3막은 2막 공용 '옷가지 튀어 오름'을 빼고 솜·뽁뽁이 파편만 — 이 호출 동안만 숨김
  SPRITES.prop_clothes_pop = undefined;
  var r;
  try { r = drawTransformFxAct2(t, beat, c, { layers: opts.layers, panel: pid }); } finally { SPRITES.prop_clothes_pop = keepPop; }
  var q = Math.max(0, Math.min(1, t || 0)) * 10, cx = bp.x + (bp.w >> 1), top0 = bp.y + bp.h - (SPRITES[pid] ? SPRITES[pid].h - _artOpaqueTop(pid) : bp.h);
  if (key === "t6" && q >= 2 && q < 6 && SPRITES.fx_bubble_pop) {
    var bi = Math.floor(q), ph = q - bi;
    if (ph < 0.5) drawSprite("fx_bubble_pop", cx + ((bi % 2) ? 30 : -30), top0 - 6, { frame: ph < 0.25 ? 0 : 1 }, c);
  }
  if (q >= 6 && q < 7.5 && SPRITES.fx_cotton_puff) drawSprite("fx_cotton_puff", bu.x + (bu.w >> 1), bu.y + (bu.h >> 1) + 20 + Math.floor((q - 6) * 2) * 2, null, c);
  return r;
}

/* ---- 힐러 합류 장면 interlude_g(제3막 데이터 5장, 10줄) ----
   st = {line: 1~10(대사 번호), t: 그 줄 시작 뒤 지난 박, face?}. 자리 = 대열(힐러 130 · 법사 196 · 용사 280), 그리기 뒤 → 앞.
   1 용사·법사 idle · 2 법사 hurt 1박(wince) → sit(teary) · 3 힐러가 x −40에서 130까지 2박 걸어 들어옴 · 4 힐러 heal, 잎이 1박 동안 날아가 용사 코에 붙음
   5 용사 wince, 코의 잎 2박 뒤 팔랑 떨어짐 · 6 힐러 heal + 법사 위 회복 반짝(drawHealFx perfect) · 7 법사 일어남(idle brave) · 8~9 셋 idle brave · 10 힐러 카드가 가운데 위에서 2박 동안 내려와 통통.
   배경 = 동굴 입구(cave). 반환 {healer, mage, hero} 자리 */
function drawJoinHealer(st, beat, ctx) {
  var c = _ctx(ctx), P = ART_LAYOUT_ACT3.party, J = ART_LAYOUT_ACT3.scenes.join; st = st || {};
  var ln = st.line || 1, t = st.t || 0, lt = drawStageBgAct3("cave", "day", beat, c);
  var hx = P.healer.x, healerOn = ln >= 3;
  if (ln === 3) hx = Math.round(J.healerFrom + (P.healer.x - J.healerFrom) * Math.min(1, t / 2));
  var hPose = ln === 3 && t < 2 ? "walk" : (ln === 4 || ln === 6 ? "heal" : "idle");
  var mPose = ln === 2 ? (t < 1 ? "hurt" : "sit") : (ln >= 3 && ln <= 6 ? "sit" : "idle"), mFace = ln === 2 ? "teary" : (ln >= 3 && ln <= 5 ? "teary" : "brave");
  var heroFace = ln === 5 ? "wince" : "brave";
  if (healerOn) drawHealer(hx, P.healer.y, hPose, "brave", beat, c, { startBeat: st.startBeat });
  drawMage(P.mage.x, P.mage.y, mPose, mFace, beat, c, { startBeat: st.startBeat });
  drawHero(P.hero.x, P.hero.y, "idle", heroFace, beat, c);
  var nose = { x: P.hero.x + J.nose.dx, y: P.hero.y + J.nose.dy };
  if (ln === 4 && SPRITES.prop_leaf_flying) {                                   // 잎이 힐러 → 용사 코(1박, 포물선 10px)
    var p = Math.min(1, t), fx = Math.round(hx + 14 + (nose.x - hx - 14) * p), fy = Math.round(P.healer.y - 50 + (nose.y - P.healer.y + 50) * p - 10 * Math.sin(p * Math.PI));
    drawSprite("prop_leaf_flying", fx, fy + 7, null, c);
  }
  if (ln === 5 && SPRITES.prop_leaf_flying) {                                   // 코에 붙은 잎 → 2박 뒤 팔랑 떨어짐
    var d = t < 2 ? 0 : Math.min(1, (t - 2) / 1.5);
    drawSprite("prop_leaf_flying", nose.x + Math.round(Math.sin(d * Math.PI * 3) * 5), nose.y + 7 + Math.round(d * (P.hero.y - nose.y - 7)), { flip: d > 0 && Math.floor(d * 6) % 2 === 1 }, c);
  }
  if (ln === 6) drawHealFx("perfect", { healer: { x: hx, y: P.healer.y }, mage: P.mage, hero: P.mage }, Math.max(0, t - 0.25), c);
  artCaveTint(lt, c);
  if (ln === 10) {                                                              // 합류 카드: 2박 동안 위에서 내려와 통통(박 머리 2px)
    var dy = t < 0.5 ? Math.round((0.5 - t) * -80) : (beat && beat.beatPhase < 0.15 ? -2 : 0);
    drawPartyCardSmall("healer", "brave", 1, c, { x: J.card.x, y: J.card.y + dy });
  }
  return { healer: { x: hx, y: P.healer.y, on: healerOn }, mage: P.mage, hero: P.hero };
}

/* ---- 미니게임 ① 풀피리 배우기 mg_leaf(힐러 맛보기) — 서명 (st, beat, ctx) ----
   st: {bloomed: 핀 풀 수 0~4, grade?: 마지막 판정, age?: 그 뒤 지난 박, startBeat?, face?, formation?}
   · 시든 풀 4포기(scenes.mg_leaf.grass, 2배) — 앞 bloomed포기는 핀 풀. 막 핀 포기(grade 성공, age < 0.5)는 박 앞 0.25박 2px 솟음
   · 성공: 힐러 heal 포즈 + 풀피리 끝에서 잎(prop_leaf_flying)이 0.5박 동안 다음 풀로 날아감
   · 실패(miss): '삐익! 잎사귀만 팔랑' — drawHealFx('miss') 잎 팔랑 + 힐러 tense. 피해 없음
   대열 = 전투 자리(엔진 st.formation 우선). 배경 = 동굴 입구(낮) */
function drawMgLeaf(st, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_ACT3.scenes.mg_leaf; st = st || {};
  var lt = drawStageBgAct3("cave", "day", beat, c);
  var a = st.age === undefined ? 99 : st.age, hit = (st.grade === "perfect" || st.grade === "good") && a >= 0 && a < 1, miss = st.grade === "miss" && a >= 0 && a < 0.8;
  var bl = Math.max(0, Math.min(4, st.bloomed || 0)), gs = SPRITES.prop_grass, k;
  for (k = 0; k < S.grass.length; k++) {
    var g = S.grass[k], on = k < bl, pop = on && k === bl - 1 && hit && a < 0.25 ? -2 : 0;
    if (gs && gs.anims) drawSprite("prop_grass", g[0], g[1] + pop, { frame: (on ? gs.anims.bloom : gs.anims.wilted)[0], scale: S.scale }, c);
  }
  var P = drawPartyAct3({ formation: st.formation, face: st.face || "brave", healer: { pose: hit ? "heal" : "idle", face: miss ? "tense" : "brave", startBeat: st.startBeat } }, beat, c);
  if (hit && a < 0.5 && SPRITES.prop_leaf_flying && bl > 0) {                     // 잎이 풀피리 끝 → 막 핀 풀
    var to = S.grass[bl - 1], p = a / 0.5, sx = P.healer.x + S.flute.dx, sy = P.healer.y + S.flute.dy;
    drawSprite("prop_leaf_flying", Math.round(sx + (to[0] - sx) * p), Math.round(sy + (to[1] - 30 - sy) * p - 24 * Math.sin(p * Math.PI)), null, c);
  }
  if (miss) drawHealFx("miss", P, a, c);
  drawLightTint(lt, c);
  return { bloomed: bl, party: P };
}

/* ---- 미니게임 ② 메아리 동굴 mg_echo — 서명 (st, beat, ctx) ----
   st: {hits: [{owner:'hero'|'mage'|'healer'|'enemy', age}](맞힌 노트, age = 지난 박), strayAge?: 쉼표 헛박 뒤 지난 박, face?, formation?}
   · 레인 색 수정 4개(scenes.mg_echo.crystals, 2배): 맞힌 레인 수정은 0~1박 켜짐(on), 0.5~1박은 '메아리' 테(같은 수정 켜짐 1px 위로 깜빡)
   · 헛박(strayAge 0~1): 왼쪽부터 꺼진 수정 하나가 좌우 1px 흔들 + 회색 연기 점 — '퐁? 엉뚱한 메아리'
   배경 = 깊은 동굴(곱하기 색조 deep). 켜진 수정은 색조 위에 다시 그려 빛나 보이게 */
function drawMgEcho(st, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_ACT3.scenes.mg_echo; st = st || {};
  var lt = drawStageBgAct3("deep", "day", beat, c), cs = {}, k;
  (st.hits || []).forEach(function (h) { if (h && h.age >= 0 && h.age < 1) cs[h.owner] = Math.min(cs[h.owner] === undefined ? 9 : cs[h.owner], h.age); });
  var stray = st.strayAge !== undefined && st.strayAge >= 0 && st.strayAge < 1 ? st.strayAge : -1, strayDone = false;
  var P = drawPartyAct3({ formation: st.formation, face: st.face || "brave" }, beat, c);
  for (k = 0; k < S.crystals.length; k++) {
    var cr = S.crystals[k], id = "prop_crystal_" + cr[0], s = SPRITES[id], dx = 0;
    if (!s || !s.anims) continue;
    if (stray >= 0 && !strayDone && cs[cr[0]] === undefined) { strayDone = true; dx = Math.floor(stray * 8) % 2 ? 1 : -1; }
    drawSprite(id, cr[1] + dx, cr[2], { frame: s.anims.off[0], scale: S.scale }, c);
  }
  artCaveTint(lt, c);
  for (k = 0; k < S.crystals.length; k++) {                                      // 켜진 수정: 색조 위에(빛)
    var q = S.crystals[k], a = cs[q[0]], sp = SPRITES["prop_crystal_" + q[0]];
    if (a === undefined || !sp || !sp.anims) continue;
    var echo = a >= 0.5 && Math.floor((a - 0.5) * 8) % 2 === 0 ? -1 : 0;
    drawSprite("prop_crystal_" + q[0], q[1], q[2] + echo, { frame: sp.anims.on[0], scale: S.scale }, c);
    if (a < 0.25) { _artSparkle(c, q[1] - 14, q[2] - 66, true, "9"); _artSparkle(c, q[1] + 16, q[2] - 50, false, "9"); }
  }
  if (stray >= 0) {                                                              // 회색 연기 점 3개(위로)
    var sc = S.crystals.filter(function (q2) { return cs[q2[0]] === undefined; })[0];
    if (sc) for (k = 0; k < 3; k++) { var py = Math.round(sc[2] - 84 - stray * 18 - (k % 2) * 4), px = sc[1] + (k - 1) * 7; if (stray < 0.7 || Math.floor(stray * 16) % 2 === 0) { _rect(c, "0", px - 1, py - 1, 5, 5); _rect(c, "d", px, py, 3, 3); } }
  }
  return { lit: Object.keys(cs), party: P };
}

/* ---- 쉼터 camp_act3 — 2막 drawCampAct2와 같은 서명 (st, beat, ctx) ----
   st: {cough, drinking, face, pose?, startBeat, formation?}. 동굴 입구 밤 + 모닥불(scenes.camp.fire) + 둘레 돌·솜 prop_cave_camp_ring.
   용사 = 모닥불 오른쪽(앞, 뒤집어 불 쪽을 봄)·꼴깍/기침/물약, 법사 = 왼쪽 앉음, 힐러 = 법사 뒤 왼쪽 앉음(healer_camp). 그리기 뒤 → 앞(힐러 → 법사 → 용사). 밤 색조 */
function drawCampAct3(st, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_ACT3.scenes.camp; st = st || {};
  drawStageBgAct3("cave", "night", beat, c);
  if (SPRITES.prop_cave_camp_ring) drawSprite("prop_cave_camp_ring", S.ring.x, S.ring.y, null, c);
  drawCampFire("camp", beat, c);
  var pose = st.pose || (st.cough ? "cough" : (st.drinking ? "gulp" : "idle"));
  var H = _artPartyPos(st, S, "hero"), M = _artPartyPos(st, S, "mage"), L = _artPartyPos(st, S, "healer"), fcx = S.fire.x + (S.fire.w >> 1), hf = H.x > fcx, side = hf ? -1 : 1;
  drawHealer(L.x, L.y, "sit", st.face || "brave", beat, c, { flip: L.x > fcx });
  drawMage(M.x, M.y, "sit", st.face || "brave", beat, c, { flip: M.x > fcx });
  drawHero(H.x, H.y, pose, st.face || "brave", beat, c, { startBeat: st.startBeat, flip: hf });
  if (st.drinking && SPRITES.fx_heal && SPRITES.fx_heal.anims) drawSprite("fx_heal", H.x, H.y - 40, { frame: _artAnimFrame(SPRITES.fx_heal, "play", beat) }, c);
  if (!st.drinking) drawSprite("prop_potion", H.x + 16 * side, H.y, { scale: SPRITES.prop_potion && SPRITES.prop_potion.h > 10 ? 1 : 2 }, c);
  drawLightTint("night", c);
  return { hero: H, mage: M, healer: L };
}

if (typeof module !== "undefined" && module.exports) {
  var _act3Exports2 = { artEnemyTopAct3: artEnemyTopAct3, drawStageBgAct3: drawStageBgAct3, artCaveTint: artCaveTint, ART_HEALER_ANIMS: ART_HEALER_ANIMS, drawHealer: drawHealer, ART_HEAL: ART_HEAL,
    drawHealFx: drawHealFx, drawHealNumber: drawHealNumber, drawTransformFxAct3: drawTransformFxAct3, drawJoinHealer: drawJoinHealer, drawMgLeaf: drawMgLeaf,
    drawMgEcho: drawMgEcho, drawCampAct3: drawCampAct3 };
  Object.keys(_act3Exports2).forEach(function (k) { module.exports[k] = _act3Exports2[k]; });
}

/* ======================================================================
 * 4막(대마왕 성) + 엔딩 — task#369(아트팀장 TASK#367 하위).
 * make_act4_candidate.py가 동결 원본 draw.js(0275fb98…, 3막 포함) 끝에 이 파일을 그대로 붙여 dev/wip/act4/draw_candidate.js를 만든다.
 * 원본 함수·변수는 하나도 다시 정의하지 않는다. 로드할 때 ART_LAYOUT·ART_LAYOUT_ACT2·ART_LAYOUT_ACT3를 바꾸지 않는다 → 1~3막 화면은 1바이트도 안 바뀐다.
 * 4레인 판·축소 카드(54)·대열(선봉 용사 → 법사 → 힐러)은 3막 규칙 그대로: 배치는 artWithLayoutAct3(fn)를 그대로 쓴다(= artWithLayoutAct4).
 * 시간은 beat({beatIndex, barIndex, beatPhase, paused})와 t·age(박)만. 타이머·난수·Date·fetch 없음.
 * 화면 글자는 그리지 않는다(STRINGS ID 글자는 엔진 DOM) — 함수는 글자 칸 사각형을 돌려준다. 그림(SPRITES id)이 없으면 그 부분만 건너뛴다.
 * 계약 문서: docs/visual-reference/pixel-renewal/stage2/act4/api_act4.md
 * ==================================================================== */
var ART_LAYOUT_ACT4 = {
  boss: { layers: ["boss_lv1", "boss_lv2", "boss_lv3"], portrait: "portrait_boss", portraitAnim: ["smug", "smugLv2", "smugLv3"], transformAts: [0.66, 0.33] },
  // 마왕전(왕좌 방). wall = 3단계 그림자가 그려질 수 있는 유일한 칸(이 사각형으로 잘라 그림). 파티·실패 포즈·레인 판·카드·문구 칸과 겹치지 않음(check_layout_act4)
  battle: { wall: { x: 432, y: 40, w: 200, h: 216 }, shadow: { x: 522, y: 250 }, shadowSway: 1 },
  // 일시정지 복귀 숫자: 변신 문구 칸(messageWide 168,114,260×46) 아래 별도 자리. 용사 머리(206)·카드(112~182, 오른끝 264)와 안 겹침
  resumeDigit: { x: 268, y: 162, w: 80, h: 42 },
  messageWide: { x: 168, y: 114, w: 260, h: 46 },
  // 성문 암호: 그려진 자물쇠는 배경에서 지우고 이 자리(바닥 가운데 anchor)에 prop_gate_lock — 문 위쪽, 용사 머리 위·문구 칸 아래
  gate: { locks: [{ x: 292, y: 202 }, { x: 326, y: 202 }, { x: 360, y: 202 }, { x: 394, y: 202 }], openPop: 0.5, failShake: 1 },
  card: { gate: { dx: 0, dy: 70 } },                                  // 막 표지: 표지판 아래 매단 성문(표지판 바닥 가운데 기준)
  defeat: { crownTo: { x: 392, y: 284 }, rollBeats: 2 },
  ending: {
    floorY: 250,                                                        // 팀장 검토(task#369): 하늘 여백이 커서 줄을 22px 올림(얼굴이 화면 가운데 쪽, 문구 칸 아래끝 68과 떨어짐)
    order: ["healer", "mage", "hero", "witch", "goblin", "whistle", "ladle", "spider", "bubble", "boss"],
    // 줄서기 자리(바닥 가운데 x). 전투 키 비율(아이 46 : 어른 73 ≈ 76:120) 그대로. 팀장 검토: 눈에 보이는 빈틈 = 이웃 몸통 사이 간격을 10명 모두 비슷하게 →
    // 몸통 간격 28px(어른끼리 팔이 같은 높이라 화소가 닿는 도깨비–기사 36, 기사–국자 35만 더 넓힘), 이웃 화소는 1px 이상 떨어짐(서기·꾸벅 둘 다), 640 가운데(7~633).
    // check_layout_act4 A가 화소 겹침 0·몸통 간격 범위를 다시 확인
    slots: { healer: 25, mage: 77, hero: 128, witch: 185, goblin: 247, whistle: 312, ladle: 380, spider: 453, bubble: 526, boss: 600 },
    bowText: { x: 110, y: 24, w: 420, h: 44 },                         // end_bow_01~03(DOM)
    bowHint: { x: 200, y: 296, w: 240, h: 28 },                        // end_bow_hint(DOM)
    gatherBeats: 0.5, runBeats: 1, bowBeats: 2,
    finSign: { x: 320, y: 236 }, finText: { x: 256, y: 132, w: 128, h: 80 },
    credits: { title: { x: 104, y: 64, w: 432, h: 32 }, lines: { x: 104, y: 112, w: 432, lineH: 34, h: 28 }, area: { y0: 112, y1: 268 },
      hint: { x: 200, y: 296, w: 240, h: 26 }, dots: { x: 320, y: 286 } },
    record: { title: { x: 84, y: 46, w: 300, h: 30 }, lines: { x: 84, y: 88, w: 340, lineH: 28, h: 24 },
      stamp: { x: 512, y: 214 }, stampText: { x: 412, y: 254, w: 200, h: 26 }, hint: { x: 84, y: 300, w: 300, h: 26 } },
    menu: { panel: { x: 176, y: 56, w: 288, h: 248 }, title: { x: 196, y: 70, w: 248, h: 26 }, items: { x: 220, y: 108, w: 200, h: 28 },
      locked: { x: 160, y: 308, w: 320, h: 20 } },
    confetti: [[120, 0], [250, 0.25], [390, 0.5], [520, 0.75], [60, 1.0], [320, 1.25], [580, 1.5]]
  },
  // 시작 화면(엔딩을 본 뒤): 3번째 칸 '막 고르기' + 제목 위 작은 「★ 모험 완료」
  title: { panel: { x: 196, y: 200, w: 248, h: 124 }, items: [{ id: "new", x: 220, y: 212, w: 200, h: 28 }, { id: "continue", x: 220, y: 248, w: 200, h: 28 }, { id: "actSelect", x: 220, y: 284, w: 200, h: 28 }],
    badge: { x: 252, y: 88, w: 136, h: 22 } }
};

/* 4막 배치 = 3막 배치(4레인·카드·대열 그대로) */
function artWithLayoutAct4(fn) { return artWithLayoutAct3(fn); }

/* ---- 대마왕 ---- stage 1|2|3 → boss_lv1~3 */
function artBossLayer(stage) { var L = ART_LAYOUT_ACT4.boss.layers; return L[Math.max(0, Math.min(L.length - 1, (stage || 1) - 1))]; }
/* 그 단계 그림 윗변 y(640 좌표). 머리 표식 높이용. 그림 없으면 null */
function artEnemyTopAct4(stage) {
  var id = artBossLayer(stage), s = SPRITES[id];
  return s ? ART_LAYOUT.enemy.y - s.anchor.y + _artOpaqueTop(id) : null;
}
/* 대마왕 몸. pose 'idle'|'attack'|'hurt'|'defeated', opts = drawEnemy와 같음({x, y, alpha, startBeat}). 초상(_artLastEnemyPortrait)은 drawEnemy가 'portrait_boss'로 정한다 */
function drawBoss(stage, pose, beat, opts, ctx) {
  var id = artBossLayer(stage);
  if (!SPRITES[id]) return false;
  drawEnemy([id], 1, pose || "idle", beat, opts || {}, ctx);
  return true;
}
/* 3단계 벽 그림자: battle.wall 칸으로 잘라서만 그린다(파티·판·카드 위로 절대 안 나감). opts {reveal: 0~1(벽 아래에서 솟아오름 — 0.25 단위 4계단), frame, id} */
function drawBossShadow(beat, ctx, opts) {
  var c = _ctx(ctx), B = ART_LAYOUT_ACT4.battle, W = B.wall; opts = opts || {};
  var id = opts.id || "boss_wall_shadow", s = SPRITES[id];
  if (!s) return null;
  var rv = opts.reveal === undefined ? 1 : Math.max(0, Math.min(1, opts.reveal));
  if (rv <= 0) return null;
  var sway = beat && !beat.paused ? (beat.barIndex % 2 ? B.shadowSway : -B.shadowSway) : 0;
  var top = B.shadow.y - s.h + 1, rise = Math.round(s.h * (1 - Math.ceil(rv * 4) / 4));
  c.save(); c.beginPath(); c.rect(W.x, W.y, W.w, W.h); c.clip();
  drawSprite(id, B.shadow.x + sway, B.shadow.y + rise, { frame: opts.frame || 0 }, c);
  c.restore();
  return { x: Math.max(W.x, B.shadow.x - s.anchor.x), y: Math.max(W.y, top), w: Math.min(W.w, s.w), h: Math.min(W.h, s.h) };
}
/* 적 HP·초상 카드·머리 표식(drawEnemyPanel) — 3단계 초상(smugLv3)과 변신 눈금 2개(66%·33%, 지나간 것은 안 그림).
   머리 표식 높이는 그 단계 그림 윗변 12px 위. 한 호출 동안만 초상 anims·enemyHeadMark를 바꾸고 되돌림 */
function drawBossPanel(hp, max, stage, ctx, opts) {
  var c = _ctx(ctx), A = ART_LAYOUT_ACT4.boss, ps = SPRITES[A.portrait], st = stage || 1;
  var keepA = ps && ps.anims ? ps.anims.smugLv2 : undefined, hm = ART_LAYOUT.enemyHeadMark, top = artEnemyTopAct4(st);
  if (ps && ps.anims && st >= 3 && ps.anims.smugLv3) ps.anims.smugLv2 = ps.anims.smugLv3;
  if (hm && top !== null) ART_LAYOUT.enemyHeadMark = { x: hm.x, y: Math.max(hm.y, top - 12), w: hm.w, h: hm.h };
  try { drawEnemyPanel(hp, max, null, st >= 2 ? 2 : 1, c, opts); }
  finally { if (ps && ps.anims) ps.anims.smugLv2 = keepA; ART_LAYOUT.enemyHeadMark = hm; }
  var b = ART_LAYOUT.hpEnemy, ix = b.x + 4, iw = b.w - 8, U = ART_UI;
  A.transformAts.forEach(function (at, k) {
    if (st > k + 1) return;
    var tx = ix + Math.round(iw * at);
    _uR(c, U.gold, tx, b.y, 1, b.h); _uP(c, U.paperLight, tx, b.y);
  });
  return true;
}

/* ---- 배경 ---- place 'castle'(성 앞 밤, 자물쇠 opts.locks) | 'throne'(왕좌 방) | 'ending'(줄서기 바탕) | 'paper'(크레딧 종이) | 'record'(모험 기록 종이).
   그림이 없으면 3막 동굴 배경(자리 표시). 반환 = 장면 함수가 drawLightTint로 덮을 light('day' — 성 앞 밤은 그림 자체가 밤이라 색조 없음) */
var ART_BG_ACT4 = { castle: "bg_castle_front_night", throne: "bg_throne_room", ending: "bg_ending_bow", paper: "bg_ending_paper", record: "bg_ending_record" };
function drawStageBgAct4(place, light, beat, ctx, opts) {
  var c = _ctx(ctx), id = ART_BG_ACT4[place] || ART_BG_ACT4.throne; opts = opts || {};
  if (!(SPRITES[id] && SPRITES[id].w === ART_LAYOUT.logical.w)) return drawStageBgAct3("cave", light, beat, c, { noProp: true });
  drawSprite(id, 0, 0, null, c);
  if (place === "castle" && opts.locks !== false) drawGateLocks(opts.locks || {}, beat, c);
  return light === "dusk" || light === "night" ? light : "day";
}

/* ---- 성문 자물쇠 4개 ---- st {opened: 열린 수 0~4, openAge: 마지막으로 열린 뒤 지난 박, failAge: 실패(덜컹) 뒤 지난 박}.
   열린 자물쇠 = open 프레임. 막 열린 것(openAge < 0.5)은 2px 튀고 금색 반짝. 실패 = 다음 자물쇠가 1박 동안 좌우 1px 덜컹 + 회색 점. 반환 = 자물쇠 사각형 4개 */
function drawGateLocks(st, beat, ctx) {
  var c = _ctx(ctx), G = ART_LAYOUT_ACT4.gate, s = SPRITES.prop_gate_lock, out = []; st = st || {};
  var n = Math.max(0, Math.min(4, st.opened || 0)), oa = st.openAge, fa = st.failAge;
  for (var i = 0; i < G.locks.length; i++) {
    var p = G.locks[i], open = i < n, dx = 0, dy = 0;
    if (open && i === n - 1 && oa !== undefined && oa >= 0 && oa < G.openPop) dy = oa < G.openPop / 2 ? -2 : -1;
    if (!open && i === n && fa !== undefined && fa >= 0 && fa < 1) dx = Math.floor(fa * 8) % 2 ? G.failShake : -G.failShake;
    if (s && s.anims) drawSprite("prop_gate_lock", p.x + dx, p.y + dy, { frame: (open ? s.anims.open : s.anims.closed)[0] }, c);
    else { _lnR(c, "0", p.x - 10, p.y - 22, 20, 22); _lnR(c, open ? "u" : "t", p.x - 9, p.y - 21, 18, 20); }
    if (open && i === n - 1 && oa !== undefined && oa >= 0 && oa < 0.5) { _artSparkle(c, p.x - 12, p.y - 30, oa < 0.25, "u"); _artSparkle(c, p.x + 12, p.y - 22, oa >= 0.25, "9"); }
    if (!open && i === n && fa !== undefined && fa >= 0 && fa < 0.8) for (var k = 0; k < 2; k++) { var py = Math.round(p.y - 38 - fa * 10 - k * 4), px = p.x + (k ? 7 : -7); _lnR(c, "0", px - 1, py - 1, 4, 4); _lnR(c, "o", px, py, 2, 2); }
    var w = s ? s.w : 20, h = s ? s.h : 22;
    out.push({ x: p.x - (s ? s.anchor.x : 10) + dx, y: p.y - (h - 1) + dy, w: w, h: h, open: open });
  }
  return out;
}

/* ---- 미니게임 「성문 암호」 mg_gate — 서명 (st, beat, ctx) ----
   st {opened, openAge, failAge, face, formation, hits?} — 성 앞 밤 + 자물쇠 + 3인 대열(3막 자리). 반환 {locks, party} */
function drawMgGate(st, beat, ctx) {
  var c = _ctx(ctx); st = st || {};
  drawStageBgAct4("castle", "day", beat, c, { locks: false });
  var locks = drawGateLocks(st, beat, c);
  var P = drawPartyAct3({ formation: st.formation, face: st.face || "brave", heroPose: st.heroPose, mage: st.mage, healer: st.healer }, beat, c);
  return { locks: locks, party: P };
}

/* ---- 막 표지 act4_card ---- 성 앞(자물쇠 닫힘) + 끈 매단 표지판(drawActBanner 'act4_card') + 표지판 아래 매단 골판지 성문 그림.
   t·timing = drawActBanner와 같다. 반환 = drawActBanner 반환(도트 글자를 못 그리면 false → 엔진 DOM) */
function drawActCardAct4(t, beat, ctx, timing) {
  var c = _ctx(ctx), B = ART_LAYOUT.scenes.banner, sg = B.sign, y0 = B.enterFromY;
  drawStageBgAct4("castle", "day", beat, c);
  var obj = t && typeof t === "object" ? t : null, T = artBannerTiming(timing || obj), tot = T.totalBeats || 1;
  var eb = Math.max(0, Math.min(tot, obj && typeof obj.elapsedBeats === "number" ? obj.elapsedBeats : (obj ? (obj.progress || 0) : (t || 0)) * tot));
  var outStart = T.inBeats + T.holdBeats, y = eb < T.inBeats ? Math.round(y0 + (sg.y - y0) * (eb / T.inBeats)) : (eb < outStart ? sg.y : (T.outBeats > 0 ? Math.round(sg.y + (y0 - sg.y) * Math.min(1, (eb - outStart) / T.outBeats)) : y0));
  var sw = beat && !beat.paused ? (beat.beatPhase < 0.5 ? 0 : (eb < T.inBeats ? 2 : 1)) * (beat.beatIndex % 2 ? 1 : -1) : 0;
  var gs = SPRITES.act4_card_gate, D = ART_LAYOUT_ACT4.card.gate, gx = sg.x + (sg.w >> 1) + D.dx + sw, gy = y + sg.h + D.dy;
  if (gs && gy - gs.h > 0) {
    _lnR(c, "0", gx - 18, y + sg.h - 2, 1, gy - gs.h - y - sg.h + 6); _lnR(c, "0", gx + 17, y + sg.h - 2, 1, gy - gs.h - y - sg.h + 6);
    drawSprite("act4_card_gate", gx, gy, null, c);
  }
  return drawActBanner("act4_card", t, beat, c, timing);
}

/* ---- 4막 변신(10박, ART_LAYOUT.transform.beats 비례) ---- t = 변신 시작 뒤 지난 박 / beats(0~1). opts {to: 2 | 3}(엔진: 새 단계 = battle.phase + 1).
   to 2 「왕관 반짝」: 0~2 1단계 서기 · 2~5 종이 왕관(prop_boss_crown)이 화면 위에서 박마다 내려와 머리에 · 5~5.5 쾅 금색 별 · 5.5~ 2단계 · 6~8 금색 반짝이 8개 퍼짐.
   to 3 「그림자 휘리릭」: 0~2 2단계 · 2~6 벽 그림자가 박마다 한 계단씩 벽 아래에서 솟아오름(벽 칸 안만) + 대마왕 둘레 남색 회오리 줄 6개(박마다 한 바퀴) · 6~ 3단계(앞은 작은 대마왕 그대로) · 6~7 그림자 크림 눈 반짝.
   카드 3장은 장면 함수가 숨긴다(문구 = messageWide). 머리 표식은 변신 중 안 그림. 반환 {stage}(지금 보이는 몸 단계) */
function drawTransformFxAct4(t, beat, ctx, opts) {
  var c = _ctx(ctx), L = ART_LAYOUT, q = Math.max(0, Math.min(1, t || 0)) * 10; opts = opts || {};
  var to = opts.to === 3 ? 3 : 2, from = to - 1, stage = q < (to === 2 ? 5.5 : 6) ? from : to;
  var ex = L.enemy.x, ey = L.enemy.y, top = artEnemyTopAct4(from), headY = top === null ? ey - 110 : top + 4;
  if (to === 3) {
    var rv = q < 2 ? 0 : Math.min(1, (q - 2) / 4);
    drawBossShadow(beat, c, { reveal: rv });
  }
  drawBoss(stage, "idle", beat, { y: ey }, c);
  _artTransformActive = true;
  var k, a;
  if (to === 2) {
    var cs = SPRITES.prop_boss_crown;
    if (q >= 2 && q < 5.5 && cs) {
      var p = Math.min(1, (q - 2) / 3), step = Math.floor(p * 6) / 6;                // 박마다 덜컹 내려옴(6단)
      drawSprite("prop_boss_crown", ex - 4, Math.round(-4 + (headY + 6 - -4) * step), null, c);
      if (Math.floor(q * 2) % 2 === 0) _artSparkle(c, ex + 14, Math.round(-4 + (headY - -4) * step) - 16, false, "u");
    }
    if (q >= 5 && q < 5.5) _artStar(c, ex - 4, headY - 4, q < 5.25 ? 14 : 9, "5", "0");
    if (q >= 6 && q < 8) {
      var pp = (q - 6) / 2;
      for (k = 0; k < 8; k++) { a = k * Math.PI / 4; if (pp < 0.8 + (k % 2) * 0.1) _artSparkle(c, Math.round(ex - 4 + Math.cos(a) * (14 + 40 * pp)), Math.round(headY + 10 + Math.sin(a) * (10 + 30 * pp)), k % 2 === 0, k % 3 ? "u" : "9"); }
    }
  } else {
    if (q >= 2 && q < 6) {
      var cy = ey - 60, rot = (q - 2) * Math.PI * 2;
      for (k = 0; k < 6; k++) {
        a = rot + k * Math.PI / 3;
        var r = 58 - (q - 2) * 5, sx = Math.round(ex + Math.cos(a) * r), sy = Math.round(cy + Math.sin(a) * r * 0.9);
        _lnR(c, "0", sx - 1, sy - 1, 7, 4); _lnR(c, "U", sx, sy, 5, 2); _lnR(c, "W", sx + 1, sy, 2, 1);
      }
    }
    if (q >= 6 && q < 7) { var W = ART_LAYOUT_ACT4.battle; _artSparkle(c, W.shadow.x - 30, W.shadow.y - 150, q < 6.5, "8"); }
  }
  return { stage: stage };
}

/* 일시정지 복귀 숫자(3·2·1) — 변신 문구(messageWide) 아래 resumeDigit 칸. 작은 종이 판 + 도트 숫자 4배(진한 글자). 크기 효과 없음(점검표 4번).
   n = 표시 숫자, 반환 = 칸 */
function drawResumeDigitAct4(n, ctx) {
  var c = _ctx(ctx), R = ART_LAYOUT_ACT4.resumeDigit;
  if (!n) return null;
  drawLabelPlate(R.x, R.y, R.w, R.h - 1, "tag", c);
  drawNumber(n, R.x + (R.w >> 1), R.y + 7, { align: "center", scale: 4, color: "0", shadow: "" }, c);
  return { x: R.x, y: R.y, w: R.w, h: R.h };
}

/* ---- 4막 마왕전 장면 ---- v = drawBattleSceneAct3와 같고 다른 점:
   v.enemy = {stage 1~3, pose, hp, max, startBeat}(layers 대신 단계), 배경 = 왕좌 방, 3단계면 벽 그림자(파티보다 먼저 = 뒤),
   v.transform = {t, to}(drawTransformFxAct4), v.resume = 복귀 숫자(있으면 resumeDigit 칸 — 변신 중이든 아니든 같은 칸).
   그리기 순서: 배경 → 그림자(벽 칸) → 대마왕 → 대열(힐러 → 법사 → 용사) → 효과 → UI(HP·적 패널·레인 판·카드·판정·콤보·카운트) → 복귀 숫자 */
function drawBattleSceneAct4(v, beat, ctx) {
  var c = _ctx(ctx), L = ART_LAYOUT, S = ART_LAYOUT_ACT3; v = v || {};
  _rect(c, "0", 0, 0, L.logical.w, L.logical.h);
  var tf = v.transform && v.transform.t < 1, E = v.enemy || null, st = E ? (E.stage || 1) : 1;
  var lt = drawStageBgAct4("throne", v.light || "day", beat, c);
  var shown = st;
  if (E) {
    if (tf) shown = drawTransformFxAct4(v.transform.t, beat, c, { to: v.transform.to || Math.min(3, st + 1) }).stage;
    else { if (st >= 3) drawBossShadow(beat, c); drawBoss(st, E.pose || "idle", beat, { startBeat: E.startBeat }, c); }
  }
  var P = drawPartyAct3(v, beat, c);
  if (E && v.heroPose === "attack") drawFx("fx_slash", L.enemy.x - 24, L.enemy.y - 52, beat, v.heroStart, c);
  if (v.magic && P.mage) drawMagicFx(v.magic.grade, P.mage.x + S.staff.dx, P.mage.y + S.staff.dy, L.enemy.x, L.enemy.y - 120, v.magic.age, c);
  if (v.heal) drawHealFx(v.heal.grade, P, v.heal.age, c);
  drawLightTint(lt, c);
  var notes = (v.notes || []).map(function (n) { if (n.owner) return n; var q = {}, k; for (k in n) q[k] = n[k]; q.owner = n.kind || "hero"; return q; });
  return artWithLayoutAct4(function () {
    // task#376 검수 반영(있으면): M2 회복 번쩍·머리 위 +n / M8 카드 레인 아이콘 / L7 판정 받침 / L8 '×2' 없음(점선만)
    var R6 = typeof drawHpBarHealR366 === "function";
    if (R6 && v.healNum) drawHpBarHealR366(v.hp, v.maxHp, v.healNum.age, c); else drawHpBar(v.hp, v.maxHp, beat, c);
    if (v.healNum) { if (R6) drawHealPopupR366(v.healNum.n, P, v.healNum.age, c, { full: v.healNum.full }); else drawHealNumber(v.healNum.n, v.healNum.age, c); }
    if (E) { if (tf) _artTransformActive = true; drawBossPanel(E.hp, E.max, shown, c, tf ? { headMark: false } : undefined); }
    if (v.turn) drawTurnList(v.turn.entries, v.turn.current, beat, c);
    var lay = drawLanePanelMulti(beat, S.lanes, notes, c);
    if (v.hits && v.hits.owners) drawMultiHit(v.hits.owners, v.hits.grade, v.hits.age, c, { layout: lay, mark: !R6 && v.hits.owners.length > 1 });
    if (v.cards !== false && !tf) { if (R6) drawPartyCardsIconR366(v.cardFaces || v.face, c, { only: v.cardsOnly }); else drawPartyCardsAct3(v.cardFaces || v.face, v.stars || 1, c, { only: v.cardsOnly }); }
    if (v.judge) { if (R6) drawJudgeTextLanesR366(4, v.judge.kind, v.judge.age, c); else drawJudgeTextLanes(4, v.judge.kind, v.judge.age, c); }
    drawComboLanes(4, v.combo, beat, c);
    if (v.countIn) drawCountIn(v.countIn, beat, c);
    var rd = v.resume ? drawResumeDigitAct4(v.resume, c) : null;
    return { lanes: lay, party: P, stage: shown, message: tf ? ART_LAYOUT_ACT4.messageWide : S.message, resume: rd };
  });
}

/* ---- 처치 대사 interlude_z(6줄) ---- st {line 1~6, t: 그 줄 시작 뒤 지난 박, formation?}. 배경 왕좌 방, 대열 3막 자리.
   1 「그림자가 없어졌어」 3단계 쓰러짐 + 벽 그림자 0~1박 깜빡 → 1~2박 흩어짐 1 → 2~3박 흩어짐 2 → 끝
   2 「왕관이 데구루루」 왕관(prop_boss_crown_roll)이 대마왕 발치에서 crownTo까지 2박 동안 반 박마다 1px 통통 굴러감, 대마왕 = 1단계 쓰러짐(왕관 없음)
   3 「미안해」 1단계 서기(왕관은 바닥) · 4 「같이 놀자」 모두 서기 · 5~6 「노래가 돌아옴」 1단계 서기 + 반짝이 6개가 화면 위로(3박 주기).
   반환 {stage, crown:{x,y}|null} */
function drawBossDefeatAct4(st, beat, ctx) {
  var c = _ctx(ctx), L = ART_LAYOUT, D = ART_LAYOUT_ACT4.defeat; st = st || {};
  var ln = st.line || 1, t = st.t || 0, ex = L.enemy.x, ey = L.enemy.y, crown = null;
  var lt = drawStageBgAct4("throne", "day", beat, c);
  if (ln === 1) {
    if (t < 1) { if (Math.floor(t * 8) % 2 === 0) drawBossShadow(beat, c); }
    else if (t < 3 && SPRITES.fx_boss_shadow_disperse) drawBossShadow(beat, c, { id: "fx_boss_shadow_disperse", frame: t < 2 ? 0 : 1 });
    drawBoss(3, "defeated", beat, {}, c);
  } else if (ln === 2) {
    drawBoss(1, "defeated", beat, {}, c);
    var p = Math.min(1, t / D.rollBeats), cx = Math.round(ex - 30 + (D.crownTo.x - (ex - 30)) * p), bob = p < 1 && Math.floor(t * 4) % 2 ? -1 : 0;
    if (p < 1 && SPRITES.prop_boss_crown_roll) drawSprite("prop_boss_crown_roll", cx, D.crownTo.y + bob, { flip: true }, c);
    else if (SPRITES.prop_boss_crown) drawSprite("prop_boss_crown", D.crownTo.x, D.crownTo.y, null, c);
    crown = { x: cx, y: D.crownTo.y };
  } else {
    if (SPRITES.prop_boss_crown) drawSprite("prop_boss_crown", D.crownTo.x, D.crownTo.y, null, c);
    crown = { x: D.crownTo.x, y: D.crownTo.y };
    drawBoss(1, "idle", beat, {}, c);
    if (ln >= 5) for (var k = 0; k < 6; k++) { var a = ((t + k * 0.5) % 3) / 3; _artSparkle(c, 120 + k * 80, Math.round(200 - a * 120), k % 2 === 0, k % 2 ? "u" : "9"); }
  }
  var P = drawPartyAct3({ formation: st.formation, face: ln === 1 || ln === 2 ? "tense" : "brave" }, beat, c);
  drawLightTint(lt, c);
  return { stage: ln === 1 ? 3 : 1, crown: crown, party: P };
}

/* ---- 엔딩 ① 꾸벅 인사 ending_bow ----
   st {t: 장면 시작 뒤 지난 박, bowAge?: 꾸벅 키(또는 자동) 뒤 지난 박, line?: 1~3(문구)}.
   줄서기: 10명이 왼쪽 다섯은 왼쪽 밖에서, 오른쪽 다섯은 오른쪽 밖에서 gatherBeats 간격으로 뛰어나와 runBeats 동안 slots 자리로(박 머리 2px 통통).
   꾸벅: bowAge 0~bowBeats 동안 모두 bow 프레임 → 다시 stand. 색종이: bowAge ≥ 0이면 confetti 7묶음이 문구 칸 아래 ~ 바닥 칸에서만 떨어짐(박마다 좌우 2px, 문구 가림 없음).
   반환 {people:[{who,x,y,box}], text: bowText, hint: bowHint} — 글자는 엔진 DOM */
function artEndingBox(who, x, y) {
  var id = "ending_" + who, s = SPRITES[id];
  if (!s) return null;
  var d = _artRows(id), L = 1e9, R = -1e9, T = 1e9;
  for (var f = 0; f < d.frames.length; f++) for (var yy = 0; yy < d.h; yy++) { var row = d.frames[f][yy]; for (var xx = 0; xx < row.length; xx++) if (row.charAt(xx) !== ".") { if (xx < L) L = xx; if (xx > R) R = xx; if (yy < T) T = yy; } }
  return { x: x - s.anchor.x + L, y: y - s.anchor.y + T, w: R - L + 1, h: s.anchor.y - T + 1 };
}
function drawEndingBow(st, beat, ctx) {
  var c = _ctx(ctx), E = ART_LAYOUT_ACT4.ending; st = st || {};
  var t = st.t === undefined ? 99 : st.t, ba = st.bowAge, out = [];
  drawStageBgAct4("ending", "day", beat, c);
  E.order.forEach(function (who, k) {
    var id = "ending_" + who, s = SPRITES[id];
    if (!s) return;
    var left = k < 5, order = left ? 4 - k : k - 5, start = order * E.gatherBeats, p = Math.max(0, Math.min(1, (t - start) / E.runBeats));
    if (t < start) return;
    var tx = E.slots[who], fromX = left ? -40 : ART_LAYOUT.logical.w + 40, x = Math.round(fromX + (tx - fromX) * p);
    var hop = p < 1 && beat && beat.beatPhase < 0.25 ? -2 : 0;
    var bow = ba !== undefined && ba >= 0 && ba < E.bowBeats;
    drawSprite(id, x, E.floorY + hop, { frame: (bow ? s.anims.bow : s.anims.stand)[0] }, c);
    out.push({ who: who, x: x, y: E.floorY, box: artEndingBox(who, x, E.floorY) });
  });
  if (ba !== undefined && ba >= 0 && SPRITES.fx_ending_confetti) {
    var cy0 = E.bowText.y + E.bowText.h + 2;                                   // 문구 칸(bowText)을 절대 덮지 않게 그 아래로 잘라서
    c.save(); c.beginPath(); c.rect(0, cy0, ART_LAYOUT.logical.w, E.floorY - cy0); c.clip();
    E.confetti.forEach(function (q) {
      var a = ba - q[1]; if (a < 0 || a > 3) return;
      var y = Math.round(-40 + a * 70), sway = Math.floor(a * 2) % 2 ? 2 : -2;
      drawSprite("fx_ending_confetti", q[0] + sway, y, { flip: Math.floor(a * 2) % 2 === 1 }, c);
    });
    c.restore();
  }
  return { people: out, text: E.bowText, hint: E.bowHint };
}

/* ---- 엔딩 ② 「끝」 ending_fin ---- t = 지난 박. 줄서기 바탕 + 골판지 표지판이 0~1박 위에서 내려와 2px 통통. 「끝」 글자는 도트 글꼴에 없어 DOM(finText 칸) */
function drawEndingFin(t, beat, ctx) {
  var c = _ctx(ctx), E = ART_LAYOUT_ACT4.ending, s = SPRITES.prop_fin_sign, a = t || 0;
  drawStageBgAct4("ending", "day", beat, c);
  var y = a < 1 ? Math.round(-10 + (E.finSign.y + 10) * a) : E.finSign.y - (a < 1.25 ? 2 : 0);
  if (s) drawSprite("prop_fin_sign", E.finSign.x, y, null, c);
  return { sign: s ? { x: E.finSign.x - s.anchor.x, y: y - s.h + 1, w: s.w, h: s.h } : null, text: { x: E.finText.x, y: E.finText.y + (y - E.finSign.y), w: E.finText.w, h: E.finText.h } };
}

/* ---- 엔딩 ③ 만든 사람들 ending_credits ----
   page = 장면 데이터 pages[i]({titleId, lineIds}), opts {index 0~2, count 3, hidden: [줄 ID…](엔진이 빈 {maker} 줄을 넣음), age: 쪽 넘김 뒤 지난 박}.
   숨긴 줄은 칸을 만들지 않고(빈 칸 없음) 남은 줄을 area 세로 가운데로 다시 모은다. 쪽 표시 점 3개. 반환 {title, lines:[{id, box}], hint} */
function artCreditsLayout(page, opts) {
  var C = ART_LAYOUT_ACT4.ending.credits; opts = opts || {};
  var hid = opts.hidden || [], ids = ((page && page.lineIds) || []).filter(function (id) { return hid.indexOf(id) < 0; });
  var tot = ids.length * C.lines.lineH, y0 = Math.round(C.area.y0 + Math.max(0, (C.area.y1 - C.area.y0 - tot) / 2));
  return { title: page && page.titleId ? { id: page.titleId, box: C.title } : null,
    lines: ids.map(function (id, k) { return { id: id, box: { x: C.lines.x, y: y0 + k * C.lines.lineH, w: C.lines.w, h: C.lines.h } }; }), hint: C.hint };
}
function drawEndingCredits(page, opts, beat, ctx) {
  var c = _ctx(ctx), C = ART_LAYOUT_ACT4.ending.credits; opts = opts || {};
  drawStageBgAct4("paper", "day", beat, c);
  var lay = artCreditsLayout(page, opts), n = opts.count || 3, idx = opts.index || 0;
  for (var k = 0; k < n; k++) { var dx = C.dots.x + (k - (n - 1) / 2) * 12; _lnR(c, "0", dx - 3, C.dots.y - 3, 7, 7); _lnR(c, k === idx ? "t" : "L", dx - 2, C.dots.y - 2, 5, 5); }
  return lay;
}

/* ---- 엔딩 ④ 모험 기록 ending_record ---- st {stamp: 'gold'|'silver'|'bronze'(artStampKind), stampAge: 도장 뒤 지난 박(없으면 찍힌 상태), lines: 표시 줄 수(6)}.
   도장은 0~0.25박 위 12px에서 쾅 내려오고 0.25~0.5박 1px 흔들림. 반환 {title, lines:[box×n], stamp, stampText, hint} */
function artStampKind(accuracyPct) { return accuracyPct >= 90 ? "gold" : (accuracyPct >= 75 ? "silver" : "bronze"); }
function drawEndingRecord(st, beat, ctx) {
  var c = _ctx(ctx), R = ART_LAYOUT_ACT4.ending.record, s = SPRITES.stamp_ending; st = st || {};
  drawStageBgAct4("record", "day", beat, c);
  var a = st.stampAge === undefined ? 9 : st.stampAge, kind = st.stamp || "bronze", sb = null;
  if (s && a >= 0) {
    var dy = a < 0.25 ? -Math.round((0.25 - a) * 48) : 0, dx = a >= 0.25 && a < 0.5 ? (Math.floor(a * 16) % 2 ? 1 : -1) : 0;
    drawSprite("stamp_ending", R.stamp.x + dx, R.stamp.y + dy, { frame: (s.anims[kind] || s.anims.gold)[0] }, c);
    sb = { x: R.stamp.x - s.anchor.x, y: R.stamp.y - s.anchor.y, w: s.w, h: s.h };
  }
  var n = st.lines || 6, lines = [];
  for (var k = 0; k < n; k++) lines.push({ x: R.lines.x, y: R.lines.y + k * R.lines.lineH, w: R.lines.w, h: R.lines.h });
  return { title: R.title, lines: lines, stamp: sb, stampText: R.stampText, hint: R.hint };
}

/* ---- 엔딩 ⑤ 엔딩 메뉴·막 고르기 ---- kind 'ending'(4칸) | 'actSelect'(5칸). 줄서기 바탕 + 골판지 패널 + drawCursorMenu(원본 그대로 — 잠긴 칸 = 원본 비활성 표현).
   opts = drawCursorMenu opts({items: MENUS_ACT4[kind].items, conditions: {notAct1Cleared…}} 또는 {disabled:[…]}), fx = 커서 연출.
   반환 {panel, title, items: drawCursorMenu 칸, locked: 잠긴 칸 안내 칸} */
function drawEndingMenu(kind, selected, beat, ctx, fx, opts) {
  var c = _ctx(ctx), M = ART_LAYOUT_ACT4.ending.menu, n = kind === "actSelect" ? 5 : 4;
  drawStageBgAct4("ending", "day", beat, c);
  var r = _artPanel(c, M.panel.x, M.panel.y, M.panel.w, M.panel.h);
  drawLabelPlate(M.title.x, M.title.y, M.title.w, M.title.h, "title", c);
  var items = drawCursorMenu(n, selected || 0, M.items.x, kind === "actSelect" ? M.items.y - 4 : M.items.y, M.items.w, M.items.h, beat, c, fx, opts);
  return { panel: r, title: M.title, items: items, locked: M.locked };
}

/* ---- 시작 화면(엔딩을 본 뒤) ---- 3칸 패널(새로 시작·이어하기·막 고르기) 자리와 「★ 모험 완료」 작은 판. 판만 그리고 글자 칸을 돌려준다 */
function drawTitleClearedBadge(ctx) {
  var c = _ctx(ctx), B = ART_LAYOUT_ACT4.title.badge;
  var p = drawLabelPlate(B.x, B.y, B.w, B.h, "tag", c);
  return p.text;
}

if (typeof module !== "undefined" && module.exports) {
  var _act4Exports = { ART_LAYOUT_ACT4: ART_LAYOUT_ACT4, artWithLayoutAct4: artWithLayoutAct4, artBossLayer: artBossLayer, artEnemyTopAct4: artEnemyTopAct4, drawBoss: drawBoss,
    drawBossShadow: drawBossShadow, drawBossPanel: drawBossPanel, ART_BG_ACT4: ART_BG_ACT4, drawStageBgAct4: drawStageBgAct4, drawGateLocks: drawGateLocks, drawMgGate: drawMgGate,
    drawActCardAct4: drawActCardAct4, drawTransformFxAct4: drawTransformFxAct4, drawResumeDigitAct4: drawResumeDigitAct4, drawBattleSceneAct4: drawBattleSceneAct4,
    drawBossDefeatAct4: drawBossDefeatAct4, artEndingBox: artEndingBox, drawEndingBow: drawEndingBow, drawEndingFin: drawEndingFin, artCreditsLayout: artCreditsLayout,
    drawEndingCredits: drawEndingCredits, artStampKind: artStampKind, drawEndingRecord: drawEndingRecord, drawEndingMenu: drawEndingMenu, drawTitleClearedBadge: drawTitleClearedBadge };
  Object.keys(_act4Exports).forEach(function (k) { module.exports[k] = _act4Exports[k]; });
}

/* ======================================================================
 * 1~3막 디자인 검수 반영(task#376 = 아트팀장 TASK#374 하위 B, 근거 game/verification/task366/design-review.md).
 * make_r366_candidate.py가 4막 후보(dev/wip/act4/draw_candidate.js) 끝에 이 파일을 붙여 dev/wip/r366/draw_candidate.js를 만든다.
 * 원본·4막 함수는 하나도 다시 정의하지 않는다. 고친 그림은 새 이름 함수(…R366)이고, 엔진 연결은 패치 조각(stage2/review366/patch_*.diff)으로 넘긴다.
 * 로드할 때 원본 배치값을 바꾸지 않는다. 시간은 beat·age(박)만. 화면 글자는 STRINGS ID만(heal_full) — 도트 글꼴에 없는 글자는 칸을 돌려줘 DOM으로.
 * 계약 문서: docs/visual-reference/pixel-renewal/stage2/review366/api_review366.md
 * ==================================================================== */
var ART_LAYOUT_R366 = {
  heal: { popDy: -86, popDx: 0, rise: 6, life: 1, flashLife: 0.5, scale: 2 },          // M2: '+n'(2배 = 14px) 힐러 머리 위, 가득이면 heal_full
  // M8: 레인 머리 아이콘. 축소 카드(54×70)는 아래 20px에 기술 이름표(09b actionCard, y+50)가 덮으므로 얼굴 왼쪽 위 모서리 배지(작은 아이콘, 진한 테두리 원판),
  // 1·2막 80×92 카드는 별 줄 자리(이름표는 그 아래 nameText)
  // task#379: 1배에서 또렷하게 — 크림 원판 반지름 9(진한 테두리 포함 지름 19) + 보통 크기 레인 아이콘(13~15px)
  cardIcon: { badge: { dx: 9, dy: 9, r: 8 } },
  helmet: { dy: -2 },                                                                  // M12: 투구 윗변 = 머리(왕관) 맨 윗줄 − 2
  judge: { missColor: "p", plate: true },                                              // L7: MISS 밝은 은백 + 판정 글자 뒤 진한 받침(레인 칸막이 가림)
  // L12: 막 끝 저장 — 파티 서 있음(막별 쉼터 자리), 모닥불 = 그 막 쉼터 자리, 별 도장·끈은 매단 달(240~328) 밖 오른쪽, 문구 칸은 달 아래·머리 위
  save: { star: { x: 440, y: 30, w: 64, h: 64 }, string: { x: 471, y: 0, w: 2, h: 30 }, text: { x: 216, y: 118, w: 208, h: 26 }, text2: { x: 216, y: 148, w: 208, h: 26 },
    act1: { hero: { x: 246, y: 286 } }, act2: { hero: { x: 400, y: 286 }, mage: { x: 246, y: 286 } }, act3: { hero: { x: 400, y: 286 }, mage: { x: 246, y: 286 }, healer: { x: 176, y: 286 } } },
  // L13: 대사와 소품 맞추기 + 3막 장면별 장소(거미줄은 동굴 입구·깊은 동굴 전투·막간만)
  story: { interlude_b: { bridge: { x: 470, y: 286 } }, interlude_c: { fire: { x: 452, y: 290 } } },
  place3: { gate: ["interlude_h2", "battle_t6", "interlude_i"], deep: ["interlude_h", "mg_echo"], noWeb: ["camp_act3", "interlude_i2", "act3_save", "act3_complete"] },
  // L15: 모닥불 막간(interlude_i2) 대열 — 법사·힐러를 12px 왼쪽으로(용사 망토가 법사 지팡이 끝을 덮지 않게). 쉼터 꼴깍 하트는 머리 위
  formation: { interlude_i2: { healer: { x: 118, y: 286 }, mage: { x: 184, y: 286 }, hero: { x: 280, y: 286 } } },
  campHeartDy: -88,
  // L14 메아리 수정 새 그림(1배 약 60px — 원본 32×40 2배와 비슷한 크기)은 넓어서 64px 간격(용사 오른끝 318 뒤, 화면 안)
  echo: { crystals: [["hero", 366, 274], ["mage", 430, 274], ["healer", 494, 274], ["enemy", 558, 274]] },
  title: { pressPlate: { x: 170, y: 172, w: 300, h: 26 } }                             // M15: '아무 키나 눌러서 시작해요' 받침판(엔진 plateText와 같은 칸)
};

/* ---- M2 힐러 회복 ----
   drawHpBarHealR366(hp, max, age, ctx): 파티 HP 바(drawHpBar) + 회복 순간 0~0.5박 동안 채운 칸을 초록으로 1/8박마다 번쩍(반투명 없음).
   drawHealPopupR366(n, P, age, ctx, opts{full}): 힐러 머리 위 '+n'(도트 숫자 2배 = 글자 높이 14px ≥ 10, 초록 + 진한 그림자) 1박 동안 6px 떠오름.
     opts.full(이미 가득)이면 숫자 대신 STRINGS heal_full('가득!') — 도트 글꼴에 없으면 반환 text 칸에 DOM. 반환 {x, y, text?} */
function drawHpBarHealR366(hp, max, age, ctx) {
  var c = _ctx(ctx), b = ART_LAYOUT.hpParty, H = ART_LAYOUT_R366.heal, a = age === undefined ? 9 : age;
  drawHpBar(hp, max, null, c);
  if (!(a >= 0 && a < H.flashLife) || Math.floor(a * 8) % 2 === 1) return false;
  var ix = b.x + 4, iy = b.y + 4, iw = b.w - 8, ih = b.h - 8, fw = Math.round(iw * Math.max(0, Math.min(1, max ? hp / max : 0)));
  if (fw <= 0) return false;
  _lnR(c, "m", ix, iy, fw, ih); _lnR(c, "l", ix, iy + ih - Math.max(1, Math.round(ih / 3)), fw, Math.max(1, Math.round(ih / 3))); _lnR(c, "9", ix + 1, iy, Math.min(6, fw - 2), 1);
  return true;
}
function drawHealPopupR366(n, P, age, ctx, opts) {
  var c = _ctx(ctx), H = ART_LAYOUT_R366.heal, a = age || 0; opts = opts || {};
  if (a < 0 || a > H.life) return null;
  var hl = (P && P.healer) || ART_LAYOUT_ACT3.party.healer, x = hl.x + H.popDx, y = hl.y + H.popDy - Math.round(a * H.rise);
  if (opts.full) {
    var ok = artText("heal_full", x, y, { big: true, align: "center", color: "6", shadow: "0", scale: 1 }, c);   // 글자 색은 옛 24색 이름: "6" = 초록(PALETTE m)
    return { x: x, y: y, text: ok ? null : { id: "heal_full", x: x - 40, y: y - 2, w: 80, h: 18 } };
  }
  if (!(n > 0)) return null;
  drawNumber("+" + n, x, y, { align: "center", color: "6", shadow: "0", scale: H.scale }, c);
  return { x: x, y: y };
}

/* ---- M8 카드: 별 대신 그 인물의 레인 머리 아이콘(메달·마름모·잎사귀 = drawLaneNode) ----
   drawPartyCardIconR366(who, faceState, ctx, opts) = drawPartyCardSmall(3막 54×70) 그린 뒤 별 줄을 종이로 덮고 가운데에 레인 아이콘.
   drawPartyCardsIconR366(faces, ctx, opts{only}) = 3장 한 줄. drawActionCardIconR366 / drawMageCardIconR366 = 1·2막 80×92 카드 같은 방식 */
function _artCardIconRow(c, who, x, y, w, cy) {
  var U = ART_UI;
  _uR(c, U.paper, x, cy - 7, w, 14);
  drawLaneNode(who, x + (w >> 1), cy, "normal", c);
}
function drawPartyCardIconR366(who, faceState, ctx, opts) {
  var c = _ctx(ctx), B = drawPartyCardSmall(who, faceState, 3, c, opts), G = ART_LAYOUT_R366.cardIcon.badge, U = ART_UI; opts = opts || {};
  if (!B) return null;
  if (opts.iconAt === "stars") { _artCardIconRow(c, who, B.x + 4, B.y, B.w - 8, B.stars[0].y); B.icon = { x: B.x + (B.w >> 1), y: B.stars[0].y }; return B; }
  _uR(c, U.paper, B.x + 4, B.stars[0].y - 7, B.w - 8, 14);                            // 별 줄 지움(이름표가 없을 때도 빈 별이 남지 않게)
  var bx = B.face.x + G.dx - 1, by = B.face.y + G.dy - 1;
  for (var j = -G.r - 1; j <= G.r + 1; j++) for (var i = -G.r - 1; i <= G.r + 1; i++) { var d = i * i + j * j; if (d <= (G.r + 1) * (G.r + 1)) _pP(c, d > G.r * G.r ? "0" : "L", bx + i, by + j); }
  drawLaneNode(who, bx, by, "normal", c);
  B.icon = { x: bx, y: by, r: G.r + 1 };
  return B;
}
function drawPartyCardsIconR366(faces, ctx, opts) {
  var c = _ctx(ctx), out = []; opts = opts || {};
  ART_LAYOUT_ACT3.cards.order.forEach(function (who) {
    if (opts.only && opts.only.indexOf(who) < 0) return;
    out.push(drawPartyCardIconR366(who, (typeof faces === "string" ? faces : faces && faces[who]) || "brave", c));
  });
  return out;
}
function drawActionCardIconR366(faceState, ctx) {
  var c = _ctx(ctx), a = ART_LAYOUT.actionCard, st = a.stars;
  drawActionCard(faceState, 3, c);
  _artCardIconRow(c, "hero", st.x, st.y, st.w, st.y + (st.h >> 1));
  return { x: a.x, y: a.y, w: a.w, h: a.h };
}
function drawMageCardIconR366(faceState, ctx) {
  var c = _ctx(ctx), a = ART_LAYOUT_ACT2.mageCard, st = a.stars;
  drawMageCard(faceState, 3, c);
  _artCardIconRow(c, "mage", st.x, st.y, st.w, st.y + (st.h >> 1));
  return { x: a.x, y: a.y, w: a.w, h: a.h };
}

/* ---- M12 갑옷 뒤 투구 유지 ----
   drawHeroHelmetR366(x, y, pose, beat, ctx, opts{startBeat, flip}): drawHero가 그린 같은 포즈·프레임의 머리 맨 윗줄(왕관 끝)을 찾아 그 위에 prop_hero_helmet.
   눈·볼은 가리지 않는다(투구 아래끝이 얼굴 칸 윗변 + 4 위). drawHeroArmoredR366 = drawHero + 투구. 머리 위치는 (몸 id·프레임)마다 한 번 계산 */
var _artHeadCache = {};
function _artHeadOf(id, frame) {
  var key = id + "#" + frame;
  if (_artHeadCache[key]) return _artHeadCache[key];
  var d = _artRows(id), s = SPRITES[id];
  if (!d) return null;
  var f = d.frames[frame], top = -1, xs = [];
  for (var y = 0; y < d.h && top < 0; y++) if (/[^.]/.test(f[y])) top = y;
  for (var yy = top; yy < Math.min(d.h, top + 14); yy++) for (var x = 0; x < d.w; x++) if (f[yy].charAt(x) !== ".") xs.push(x);
  xs.sort(function (p, q) { return p - q; });
  var cx = xs.length ? xs[xs.length >> 1] : s.anchor.x;
  return (_artHeadCache[key] = { top: top - s.anchor.y, cx: cx - s.anchor.x });
}
function drawHeroHelmetR366(x, y, pose, beat, ctx, opts) {
  var c = _ctx(ctx), hs = SPRITES.prop_hero_helmet; opts = opts || {};
  var na = ART_HERO_ANIMS[pose] || ART_HERO_ANIMS.idle, ns = SPRITES[na[0]];
  if (!hs || !ns || !ns.anims || !ns.anims[na[1]]) return null;
  var ev = ["idle", "walk", "potion"].indexOf(na[1]) < 0, fr = ns.anims[na[1]][_artAnimIndex(ns, na[1], beat, ev ? opts.startBeat : undefined)];
  var h = _artHeadOf(na[0], fr), fo = artFaceOffset(na[0], na[1]);
  if (!h) return null;
  var hx = Math.round(x + (opts.flip ? -h.cx : h.cx)), top = Math.round(y + h.top + ART_LAYOUT_R366.helmet.dy);
  var bottom = top + hs.h - 1;
  if (fo) bottom = Math.min(bottom, Math.round(y + fo.dy + 4));                       // 얼굴 칸 윗변 + 4 아래로는 안 내려옴(눈 보호)
  c.save(); c.beginPath(); c.rect(hx - hs.w, top, hs.w * 2, bottom - top + 1); c.clip();
  drawSprite("prop_hero_helmet", hx, top + hs.h - 1, { flip: opts.flip }, c);
  c.restore();
  return { x: hx - hs.anchor.x, y: top, w: hs.w, h: bottom - top + 1 };
}
function drawHeroArmoredR366(x, y, pose, faceState, beat, ctx, opts) {
  drawHero(x, y, pose, faceState, beat, ctx, opts);
  return drawHeroHelmetR366(x, y, pose, beat, ctx, opts);
}

/* ---- L7 판정 글자 ----
   drawJudgeTextLanesR366(n, kind, age, ctx): drawJudgeTextLanes와 같은 자리·크기(판정선 아래, 0.12박 2.5배 → 2배)인데
   ① 글자 뒤 진한 받침판(글자 폭 + 4, 레인 칸막이를 덮음) ② MISS '앗!' = 밝은 은백(p) + 진한 윤곽(남색 위 회색 → 대비 ↑). 반환 받침판 칸 */
function drawJudgeTextLanesR366(n, kind, age, ctx) {
  if (age === undefined || age > 1 || age < 0) return null;
  return _artWithLaneLayout(n, function () {
    var c = _ctx(ctx), ln = ART_LAYOUT.lane, inner = ln.inner || { x: ln.x + 5, y: ln.y + 5, w: ln.w - 10, h: ln.h - 10 };
    var id = { perfect: "judge_perfect", good: "judge_good", miss: "judge_miss", stray: "judge_stray" }[kind];
    var col = { perfect: "b", good: "5", miss: ART_LAYOUT_R366.judge.missColor, stray: "4" }[kind];
    var s = (typeof STRINGS !== "undefined" && STRINGS[id]) || "";
    if (!s || !artCanGlyph(s, true)) return null;
    var top = ln.judgeY + 3 + 4, bottom = inner.y + inner.h;
    var sc = age < 0.12 && kind !== "miss" && _artTightW(s, 2.5, 2) <= inner.w - 6 && top + 26 <= bottom ? 2.5 : 2;
    if (_artTightW(s, sc, 2) > inner.w - 6) sc = 1;
    var w = _artTightW(s, sc, 2), h = _artSc(10, sc), cx = inner.x + (inner.w >> 1), px = Math.round(cx - w / 2) - 3;
    var ty = Math.min(top, bottom - h - 1);
    _lnR(c, "0", px, ty - 2, w + 6, h + 4); _lnR(c, "U", px + 1, ty - 1, w + 4, h + 2);
    _artTightGlyphs(s, cx, ty, sc, 2, col, c);
    return { x: px, y: ty - 2, w: w + 6, h: h + 4, scale: sc };
  });
}

/* ---- L12 막 끝 저장 ---- st {act 'act1'|'act2'|'act3', t: 진행(drawSaveMark stamp와 같음), face}. 막별 쉼터 배경(밤) + 그 막 쉼터 자리 모닥불 +
   파티 서 있음(1막 용사 / 2막 용사·법사 / 3막 셋, 쉼터 자리) + 별 도장(달 줄과 떨어진 오른쪽). 반환 {text, text2} = DOM 문구 칸(save_act_end·growth_maxhp) */
function drawActEndSaveR366(st, beat, ctx) {
  var c = _ctx(ctx), R = ART_LAYOUT_R366.save; st = st || {};
  var act = st.act === "act2" || st.act === "act3" ? st.act : "act1", P = R[act], face = st.face || "brave";
  if (act === "act1") drawStageBg("camp", "night", beat, c);
  else if (act === "act2") drawStageBgAct2("night", beat, c, { fire: "camp" });
  else drawStageBgAct3("cave", "night", beat, c, { fire: "camp", noProp: true });
  if (P.healer) drawHealer(P.healer.x, P.healer.y, "idle", face, beat, c);
  if (P.mage) drawMage(P.mage.x, P.mage.y, "idle", face, beat, c);
  drawHero(P.hero.x, P.hero.y, "idle", face, beat, c);
  drawLightTint("night", c);
  var S = ART_LAYOUT.scenes.save, keep = { star: S.star, string: S.string };
  S.star = R.star; S.string = R.string;
  try { drawSaveMark("stamp", st.t, beat, c); } finally { S.star = keep.star; S.string = keep.string; }
  return { text: R.text, text2: R.text2 };
}

/* ---- L13 장면 소품·장소 ----
   artScenePlaceR366(actId, sceneId, menuOpen) → {place, noProp}: 3막 성문 장면 = 'gate', 깊은 동굴 = 'deep', 쉼터·저장·완료 = 거미줄 없음, 메뉴 열림 = 소품 없음.
   drawStoryPropsR366(sceneId, beat, ctx): interlude_b = 흔들다리(prop_story_rope_bridge, 용사 오른쪽 배경 자리), interlude_c = 모닥불(prop_camp_fire, 용사와 떨어진 오른쪽).
   배경 다음·인물 전에 부른다. 반환 = 그린 소품 id 목록 */
function artScenePlaceR366(actId, sceneId, menuOpen) {
  var Q = ART_LAYOUT_R366.place3;
  if (actId !== "act3") return { place: null, noProp: !!menuOpen };
  var place = Q.gate.indexOf(sceneId) >= 0 ? "gate" : (Q.deep.indexOf(sceneId) >= 0 ? "deep" : "cave");
  return { place: place, noProp: !!menuOpen || Q.noWeb.indexOf(sceneId) >= 0 };
}
function drawStoryPropsR366(sceneId, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_R366.story[sceneId], out = [];
  if (!S) return out;
  if (S.bridge && SPRITES.prop_story_rope_bridge) { drawSprite("prop_story_rope_bridge", S.bridge.x, S.bridge.y + artSwing(beat), null, c); out.push("prop_story_rope_bridge"); }
  if (S.fire && SPRITES.prop_camp_fire) {
    var s = SPRITES.prop_camp_fire;
    drawSprite("prop_camp_fire", S.fire.x, S.fire.y, s.anims && s.anims.flicker ? { frame: _artAnimFrame(s, "flicker", beat) } : null, c);
    out.push("prop_camp_fire");
  }
  return out;
}

/* ---- L14 반딧불 ---- drawMgFirefly와 같은 자리·움직임 + ① 새 그림 prop_firefly_r(꺼짐 = 어두운 겨자 불주머니, 켜짐 = 크림 빛 + 짧은 광선) + 켜진 반딧불 둘레 반짝
   ② 밤 색조는 '켜진 수(st.lit / st.total)'로만 밝아짐(실패하면 결과에서도 어두움 — 원본은 라운드 수 st.round). 반환 {lit, tint} */
function drawMgFireflyR366(st, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_ACT2.scenes.mg_firefly; st = st || {};
  drawStageBgAct2("night", beat, c);
  var H = _artPartyPos(st, S, "hero"), M = _artPartyPos(st, S, "mage");
  drawMage(M.x, M.y, st.magePose || "idle", st.face || "brave", beat, c, { startBeat: st.startBeat });
  drawHero(H.x, H.y, st.heroPose || "idle", st.face || "brave", beat, c, { startBeat: st.startBeat });
  var n = S.spots.length, total = Math.max(1, st.total || 1), on = Math.max(0, Math.min(n, Math.round(n * (st.lit || 0) / total)));
  var id = SPRITES.prop_firefly_r ? "prop_firefly_r" : "prop_firefly", fs = SPRITES[id], an = fs && fs.anims, stray = st.strayAge !== undefined && st.strayAge >= 0 && st.strayAge < 1 ? st.strayAge : -1;
  var spots = [];
  for (var i = 0; i < n; i++) {
    var x = S.spots[i][0], y = S.spots[i][1], lit = i < on;
    if (!lit && i === on && stray >= 0) {
      var f = stray < 0.5 ? stray / 0.5 : (1 - stray) / 0.5;
      x += Math.round(S.flyAway.dx * f); y += Math.round(S.flyAway.dy * f - 10 * Math.sin(f * Math.PI));
      if (Math.floor(stray * 16) % 2 === 1) continue;
    }
    if (lit && beat && !beat.paused && (beat.beatIndex + i) % 2 === 0 && beat.beatPhase < 0.5) y -= 1;
    if (fs && an) drawSprite(id, x, y, { frame: (lit ? an.on : an.off)[0] }, c);
    spots.push([x, y, lit]);
  }
  var tint = artFireflyTint(Math.round(4 * on / Math.max(1, n)));
  if (tint !== "#ffffff") { c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = tint; c.fillRect(0, 0, ART_LAYOUT.logical.w, ART_LAYOUT.logical.h); c.restore(); }
  spots.forEach(function (p, k) { if (p[2]) _artSparkle(c, p[0] + (k % 2 ? 7 : -7), p[1] - 14, beat && beat.beatPhase < 0.5, "u"); });   // 켜짐: 색조 위에 반짝(빛)
  return { lit: on, tint: tint };
}

/* ---- L14 메아리 동굴 ---- drawMgEcho와 같은 자리 + ① 수정 3단 그림(prop_crystal_<who>_r: dim 꺼짐 · glow 성공해서 켜진 채 · bright 막 맞힘 0~1박)
   ② 켜진 채 유지: st.litOwners(지금까지 성공한 레인 owner 목록) 또는 st.litCount(앞에서부터 그 수) ③ MISS·헛박 뒤 1박은 파티 얼굴 wince(st.missAge).
   반환 {lit, face} */
function drawMgEchoR366(st, beat, ctx) {
  var c = _ctx(ctx), S0 = ART_LAYOUT_ACT3.scenes.mg_echo, S = SPRITES.prop_crystal_hero_r ? ART_LAYOUT_R366.echo : S0; st = st || {};
  var lt = drawStageBgAct3("deep", "day", beat, c), cs = {}, k;
  (st.hits || []).forEach(function (h) { if (h && h.age >= 0 && h.age < 1) cs[h.owner] = Math.min(cs[h.owner] === undefined ? 9 : cs[h.owner], h.age); });
  var litSet = {};
  if (st.litOwners) st.litOwners.forEach(function (o) { litSet[o] = true; });
  else for (k = 0; k < Math.min(S.crystals.length, st.litCount || 0); k++) litSet[S.crystals[k][0]] = true;
  var bad = (st.missAge !== undefined && st.missAge >= 0 && st.missAge < 1) || (st.strayAge !== undefined && st.strayAge >= 0 && st.strayAge < 1);
  var face = bad ? "wince" : (st.face || "brave");
  var P = drawPartyAct3({ formation: st.formation, face: face, healer: { face: face }, mage: { face: face } }, beat, c);
  function crystal(q, stage, dy) {
    var id = "prop_crystal_" + q[0] + "_r", s = SPRITES[id];
    if (s && s.anims) drawSprite(id, q[1], q[2] + (dy || 0), { frame: s.anims[stage][0] }, c);
    else { var o = SPRITES["prop_crystal_" + q[0]]; if (o && o.anims) drawSprite("prop_crystal_" + q[0], q[1], q[2] + (dy || 0), { frame: (stage === "dim" ? o.anims.off : o.anims.on)[0], scale: S0.scale }, c); }
  }
  for (k = 0; k < S.crystals.length; k++) crystal(S.crystals[k], "dim", 0);
  artCaveTint(lt, c);
  for (k = 0; k < S.crystals.length; k++) {                                      // 켜진 것(성공 누적·막 맞힘)은 색조 위에 다시(빛)
    var q = S.crystals[k], a = cs[q[0]];
    if (a !== undefined) { crystal(q, "bright", a >= 0.5 && Math.floor((a - 0.5) * 8) % 2 === 0 ? -1 : 0); if (a < 0.25) { _artSparkle(c, q[1] - 14, q[2] - 50, true, "9"); _artSparkle(c, q[1] + 16, q[2] - 38, false, "9"); } }
    else if (litSet[q[0]]) crystal(q, "glow", 0);
  }
  return { lit: Object.keys(litSet).concat(Object.keys(cs).filter(function (o) { return !litSet[o]; })), face: face, party: P };
}

/* ---- L15 쉼터 ---- drawCamp / drawCampAct2 / drawCampAct3와 같은 장면인데 꼴깍 하트(fx_heal)를 용사 입 위(−40)가 아니라 머리 위(campHeartDy)로.
   서명 = 원본과 같음(st, beat, ctx). 반환 = 원본과 같은 꼴 */
function _artCampHeart(c, H, st, beat) {
  if (st.drinking && SPRITES.fx_heal && SPRITES.fx_heal.anims) drawSprite("fx_heal", H.x, H.y + ART_LAYOUT_R366.campHeartDy, { frame: _artAnimFrame(SPRITES.fx_heal, "play", beat) }, c);
}
function drawCampR366(st, beat, ctx) {
  var c = _ctx(ctx), C = ART_LAYOUT.scenes.camp; st = st || {};
  drawStageBg("camp", "night", beat, c);
  var pose = st.pose || (st.cough ? "cough" : (st.drinking ? "gulp" : "idle")), H = { x: C.hero.anchor.x, y: C.hero.anchor.y };
  drawHero(H.x, H.y, pose, st.face || "brave", beat, c, { startBeat: st.startBeat });
  _artCampHeart(c, H, st, beat);
  var ps = _artCharScale("hero_body", 64);
  if (!st.drinking) drawSprite("prop_potion", H.x + 16 * ps, H.y, { scale: SPRITES.prop_potion && SPRITES.prop_potion.h > 10 ? 1 : 2 }, c);
  drawLightTint("night", c);
  return { hero: H };
}
function drawCampAct2R366(st, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_ACT2.scenes.camp; st = st || {};
  drawStageBgAct2("night", beat, c, { fire: "camp" });
  var pose = st.pose || (st.cough ? "cough" : (st.drinking ? "gulp" : "idle"));
  var H = _artPartyPos(st, S, "hero"), M = _artPartyPos(st, S, "mage"), fcx = S.fire.x + (S.fire.w >> 1), hf = H.x > fcx, side = hf ? -1 : 1;
  drawMage(M.x, M.y, "sit", st.face || "brave", beat, c, { flip: M.x > fcx });
  drawHero(H.x, H.y, pose, st.face || "brave", beat, c, { startBeat: st.startBeat, flip: hf });
  _artCampHeart(c, H, st, beat);
  if (!st.drinking) drawSprite("prop_potion", H.x + 16 * side, H.y, { scale: SPRITES.prop_potion && SPRITES.prop_potion.h > 10 ? 1 : 2 }, c);
  drawLightTint("night", c);
  return { hero: H, mage: M };
}
function drawCampAct3R366(st, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_ACT3.scenes.camp; st = st || {};
  drawStageBgAct3("cave", "night", beat, c, { noProp: true });
  if (SPRITES.prop_cave_camp_ring) drawSprite("prop_cave_camp_ring", S.ring.x, S.ring.y, null, c);
  drawCampFire("camp", beat, c);
  var pose = st.pose || (st.cough ? "cough" : (st.drinking ? "gulp" : "idle"));
  var H = _artPartyPos(st, S, "hero"), M = _artPartyPos(st, S, "mage"), L = _artPartyPos(st, S, "healer"), fcx = S.fire.x + (S.fire.w >> 1), hf = H.x > fcx, side = hf ? -1 : 1;
  drawHealer(L.x, L.y, "sit", st.face || "brave", beat, c, { flip: L.x > fcx });
  drawMage(M.x, M.y, "sit", st.face || "brave", beat, c, { flip: M.x > fcx });
  drawHero(H.x, H.y, pose, st.face || "brave", beat, c, { startBeat: st.startBeat, flip: hf });
  _artCampHeart(c, H, st, beat);
  if (!st.drinking) drawSprite("prop_potion", H.x + 16 * side, H.y, { scale: SPRITES.prop_potion && SPRITES.prop_potion.h > 10 ? 1 : 2 }, c);
  drawLightTint("night", c);
  return { hero: H, mage: M, healer: L };
}

/* ---- M15 시작 안내 받침판 ---- drawTitlePressPlateR366(ctx): '아무 키나 눌러서 시작해요' 뒤 종이 받침판(drawLabelPlate tag, 엔진 plateText와 같은 칸). 반환 = 글자 칸 */
function drawTitlePressPlateR366(ctx) {
  var b = ART_LAYOUT_R366.title.pressPlate;
  return drawLabelPlate(b.x, b.y, b.w, b.h, "tag", _ctx(ctx)).text;
}

if (typeof module !== "undefined" && module.exports) {
  var _r366Exports = { ART_LAYOUT_R366: ART_LAYOUT_R366, drawHpBarHealR366: drawHpBarHealR366, drawHealPopupR366: drawHealPopupR366, drawPartyCardIconR366: drawPartyCardIconR366,
    drawPartyCardsIconR366: drawPartyCardsIconR366, drawActionCardIconR366: drawActionCardIconR366, drawMageCardIconR366: drawMageCardIconR366, drawHeroHelmetR366: drawHeroHelmetR366,
    drawHeroArmoredR366: drawHeroArmoredR366, drawJudgeTextLanesR366: drawJudgeTextLanesR366, drawActEndSaveR366: drawActEndSaveR366, artScenePlaceR366: artScenePlaceR366,
    drawStoryPropsR366: drawStoryPropsR366, drawMgFireflyR366: drawMgFireflyR366, drawMgEchoR366: drawMgEchoR366, drawCampR366: drawCampR366, drawCampAct2R366: drawCampAct2R366,
    drawCampAct3R366: drawCampAct3R366, drawTitlePressPlateR366: drawTitlePressPlateR366 };
  Object.keys(_r366Exports).forEach(function (k) { module.exports[k] = _r366Exports[k]; });
}

/* ======================================================================
 * 엔딩 커튼콜 구도(task#384 = 아트팀장 TASK#382, 부장 지적 — stage2/act4/captures/ending_bow_bow_2x·confetti_2x).
 * make_r382_candidate.py가 동결 원본 draw.js(531a613b…) 끝에 이 파일을 붙여 dev/wip/r382/draw_candidate.js를 만든다. sprites.js(1292ef89)는 그대로.
 * 원본 함수는 다시 정의하지 않는다. 다만 4막 엔딩 배치(ART_LAYOUT_ACT4.ending — 4막 전용 값)의 순서·자리·바닥선은 로드할 때 새 값으로 바꾼다
 *   → 엔진이 지금 부르는 원본 drawEndingBow도 새 순서·자리로 그린다. 무대 앞단·손 잇기·꾸벅 내림은 새 함수 drawEndingBowR382(같은 서명)에서.
 * 시간은 t·bowAge(박)·beat만. 화면 글자 없음(문구 칸만 돌려줌). 62색 문자만.
 * ==================================================================== */
var ART_LAYOUT_R382 = {
  // 부장 지시 순서: 마녀·도깨비·기사 | 힐러·법사·용사 | 대마왕 | 국자·거미·뽁뽁이 — 용사와 대마왕이 x≈320에서 손잡음
  order: ["witch", "goblin", "whistle", "healer", "mage", "hero", "boss", "ladle", "spider", "bubble"],
  // 바닥 가운데 x. 몸통 간격 24(도깨비–기사만 31: 같은 높이 손이 3px 넘게 겹치지 않는 최소), 용사 오른손–대마왕 왼손 가운데 = 320
  slots: { witch: 36, goblin: 93, whistle: 153, healer: 202, mage: 250, hero: 297, boss: 360, ladle: 429, spider: 498, bubble: 567 },
  floorY: 292,                                   // 무대 바닥 쪽으로 내림(옛 250). 그 아래 = 무대 앞단
  bowDip: 3,                                     // 꾸벅 프레임에서 몸 전체 3px 내림(1배에서 고개 숙임이 보이게)
  stage: { planks: { y0: 262, y1: 304, step: 11 }, lip: { y: 304, h: 10 }, face: { y: 314 }, lights: { y: 304, n: 9, x0: 32, step: 72 } },
  spot: { from: "healer", to: "hero", ry: 7, pad: 16 },   // 파티 발밑 밝은 바닥(조명 원) — 작은 아이 셋이 묻히지 않게
  hint: { x: 200, y: 326, w: 240, h: 26 },       // end_bow_hint — 무대 앞단 위 종이 판
  link: { overlapMax: 3, spiderHandY: -22 }      // 손 잇기: 이웃 손이 떨어져 있으면 피부색 팔 끝(2px + 윤곽)으로 이어 잡음
};
(function () {   // 로드할 때 4막 엔딩 배치를 새 값으로(4막 전용 값, 다른 막·원본 함수 동작은 그대로)
  var E = ART_LAYOUT_ACT4.ending, R = ART_LAYOUT_R382;
  E.order = R.order.slice(); E.slots = JSON.parse(JSON.stringify(R.slots)); E.floorY = R.floorY; E.bowHint = R.hint;
})();

/* 손 끝 위치(그 인물·프레임에서 가장 왼쪽·오른쪽 칠한 열의 가운데 y, anchor 기준). 거미는 다리라 몸통 옆 −22. 한 번만 셈 */
var _artHandCache = {};
function artHandsR382(who, anim) {
  var key = who + "#" + anim;
  if (_artHandCache[key]) return _artHandCache[key];
  var id = "ending_" + who, s = SPRITES[id], d = _artRows(id);
  if (!s || !d) return null;
  var f = d.frames[s.anims[anim][0]], L = 1e9, R = -1e9, x, y;
  for (y = 0; y < d.h; y++) for (x = 0; x < d.w; x++) if (f[y].charAt(x) !== ".") { if (x < L) L = x; if (x > R) R = x; }
  function ymid(col) { var a = 0, n = 0; for (var yy = 0; yy < d.h; yy++) if (f[yy].charAt(col) !== ".") { a += yy; n++; } return Math.round(a / Math.max(1, n)) - s.anchor.y; }
  var out = { L: { x: L - s.anchor.x, y: ymid(L) }, R: { x: R - s.anchor.x, y: ymid(R) } };
  if (who === "spider") {
    var cols = [], H = s.anchor.y + 1;
    for (x = 0; x < d.w; x++) { var n = 0; for (y = 0; y < d.h; y++) if (f[y].charAt(x) !== ".") n++; if (n >= H * 0.35 * 0.6) cols.push(x); }
    out = { L: { x: Math.min.apply(null, cols) - s.anchor.x - 1, y: ART_LAYOUT_R382.link.spiderHandY }, R: { x: Math.max.apply(null, cols) - s.anchor.x + 1, y: ART_LAYOUT_R382.link.spiderHandY } };
  }
  return (_artHandCache[key] = out);
}

/* 무대 앞단(코드 도형, 62색): 바닥 판자 줄 → 무대 턱(골판지 띠) → 앞면(진한 골판지 + 골 무늬) → 발 조명 9개. 관객·객석 없음 */
function drawStageFrontR382(beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_R382.stage, W = ART_LAYOUT.logical.w, H = ART_LAYOUT.logical.h, k, x;
  for (k = 0, x = S.planks.y0; x < S.planks.y1; x += S.planks.step, k++) {
    _lnR(c, "I", 0, x, W, 1);
    for (var jx = (k % 2 ? 40 : 0) + 20; jx < W; jx += 80) _lnR(c, "I", jx, x + 1, 1, Math.min(S.planks.step - 1, S.planks.y1 - x - 1));
  }
  var r = _artCardboard(c, -4, S.lip.y, W + 8, S.lip.h, 3);
  _lnR(c, "0", 0, S.face.y, W, 1); _lnR(c, "H", 0, S.face.y + 1, W, H - S.face.y - 1); _lnR(c, "F", 0, S.face.y + 1, W, 2);
  for (x = 3; x < W; x += 6) _lnR(c, "7", x, S.face.y + 4, 1, H - S.face.y - 4);
  var L = S.lights, glow = beat && !beat.paused && beat.beatPhase < 0.5;
  for (k = 0; k < L.n; k++) {
    var lx = L.x0 + k * L.step, ly = L.y;
    _lnR(c, "0", lx - 5, ly - 4, 11, 6); _lnR(c, "t", lx - 4, ly - 3, 9, 4); _lnR(c, "u", lx - 3, ly - 3, 5, 1); _lnR(c, "s", lx - 4, ly, 9, 1);
    if (glow && (k + (beat.beatIndex || 0)) % 2 === 0) { _pP(c, "u", lx, ly - 6); _pP(c, "9", lx, ly - 7); }
  }
  return { lip: r, face: S.face.y };
}

/* 손 잇기: 왼쪽 인물 오른손 P → 오른쪽 인물 왼손 Q. 이미 닿아 있으면(가로 1px 안·높이 2px 안) 그대로, 아니면 피부색 2px 선(진한 윤곽) + 가운데 맞잡은 손 덩어리 */
function _artLinkHands(c, P, Q) {
  if (Q.x - P.x <= 1 && Math.abs(Q.y - P.y) <= 2) return false;
  var n = Math.max(Math.abs(Q.x - P.x), Math.abs(Q.y - P.y)), i, pts = [];
  for (i = 0; i <= n; i++) pts.push([Math.round(P.x + (Q.x - P.x) * i / n), Math.round(P.y + (Q.y - P.y) * i / n)]);
  pts.forEach(function (p) { _lnR(c, "0", p[0] - 1, p[1] - 1, 4, 4); });
  pts.forEach(function (p) { _lnR(c, "3", p[0], p[1], 2, 2); });
  var m = pts[pts.length >> 1];
  _lnR(c, "0", m[0] - 2, m[1] - 2, 6, 6); _lnR(c, "3", m[0] - 1, m[1] - 1, 4, 4); _pP(c, "4", m[0] - 1, m[1] - 1);
  return true;
}

/* ---- 엔딩 ① 꾸벅 인사(커튼콜) ---- 서명·반환 = drawEndingBow와 같다 + {links: 이은 손 수, stage}.
   줄서기(gatherBeats 간격, 왼쪽 다섯은 왼쪽 밖·오른쪽 다섯은 오른쪽 밖에서), 꾸벅(bow 프레임 + bowDip 내림), 색종이(문구 칸 아래 ~ 바닥).
   그리기 순서: 배경 → 파티 발밑 조명 원 → 인물 10 → 손 잇기(모두 제자리일 때) → 무대 앞단 → 색종이 → 힌트 판(꾸벅 전에만, 반환 hint = 글자 칸 또는 null) */
function drawEndingBowR382(st, beat, ctx) {
  var c = _ctx(ctx), E = ART_LAYOUT_ACT4.ending, R = ART_LAYOUT_R382; st = st || {};
  var t = st.t === undefined ? 99 : st.t, ba = st.bowAge, bow = ba !== undefined && ba >= 0 && ba < E.bowBeats, an = bow ? "bow" : "stand", dip = bow ? R.bowDip : 0;
  drawStageBgAct4("ending", "day", beat, c);
  var sp = R.spot, x0 = R.slots[sp.from] - 24 - sp.pad, x1 = R.slots[sp.to] + 24 + sp.pad, cx = (x0 + x1) / 2, rx = (x1 - x0) / 2;
  for (var yy = -sp.ry; yy <= sp.ry; yy++) {                                  // 파티 발밑 조명 원: 바깥 주황 테 · 안쪽 크림 · 가운데 흰빛(62색)
    var hw = Math.round(rx * Math.sqrt(1 - (yy * yy) / (sp.ry * sp.ry))), ex = Math.round(cx - hw);
    _lnR(c, "t", ex, R.floorY + 1 + yy, 2 * hw, 1);
    if (hw > 3 && Math.abs(yy) < sp.ry) _lnR(c, "8", ex + 3, R.floorY + 1 + yy, 2 * hw - 6, 1);
    if (hw > 12 && Math.abs(yy) < sp.ry - 2) _lnR(c, "9", ex + 12, R.floorY + 1 + yy, 2 * hw - 24, 1);
  }
  var out = [], placed = {}, all = true;
  R.order.forEach(function (who, k) {
    var id = "ending_" + who, s = SPRITES[id];
    if (!s) { all = false; return; }
    var left = k < 5, ord = left ? 4 - k : k - 5, start = ord * E.gatherBeats, p = Math.max(0, Math.min(1, (t - start) / E.runBeats));
    if (t < start) { all = false; return; }
    if (p < 1) all = false;
    var tx = R.slots[who], fromX = left ? -40 : ART_LAYOUT.logical.w + 40, x = Math.round(fromX + (tx - fromX) * p);
    var hop = p < 1 && beat && beat.beatPhase < 0.25 ? -2 : 0, y = R.floorY + hop + dip;
    drawSprite(id, x, y, { frame: s.anims[an][0] }, c);
    placed[who] = { x: x, y: y };
    out.push({ who: who, x: x, y: R.floorY, box: artEndingBox(who, x, y) });
  });
  var links = 0;
  if (all) for (var i = 0; i + 1 < R.order.length; i++) {
    var a = R.order[i], b = R.order[i + 1], ha = artHandsR382(a, an), hb = artHandsR382(b, an);
    if (_artLinkHands(c, { x: placed[a].x + ha.R.x, y: placed[a].y + ha.R.y }, { x: placed[b].x + hb.L.x, y: placed[b].y + hb.L.y })) links++;
  }
  var stage = drawStageFrontR382(beat, c);
  if (ba !== undefined && ba >= 0 && SPRITES.fx_ending_confetti) {
    var cy0 = E.bowText.y + E.bowText.h + 2;
    c.save(); c.beginPath(); c.rect(0, cy0, ART_LAYOUT.logical.w, R.floorY - cy0); c.clip();
    E.confetti.forEach(function (q) {
      var a2 = ba - q[1]; if (a2 < 0 || a2 > 3) return;
      drawSprite("fx_ending_confetti", q[0] + (Math.floor(a2 * 2) % 2 ? 2 : -2), Math.round(-40 + a2 * 80), { flip: Math.floor(a2 * 2) % 2 === 1 }, c);
    });
    c.restore();
  }
  var h = ba === undefined ? drawLabelPlate(R.hint.x, R.hint.y, R.hint.w, R.hint.h, "tag", c).text : null;   // 힌트(꾸벅 전)일 때만 종이 판 — 빈 판 없음
  return { people: out, text: E.bowText, hint: h, links: links, stage: stage, dip: dip };
}

if (typeof module !== "undefined" && module.exports) {
  var _r382Exports = { ART_LAYOUT_R382: ART_LAYOUT_R382, artHandsR382: artHandsR382, drawStageFrontR382: drawStageFrontR382, drawEndingBowR382: drawEndingBowR382 };
  Object.keys(_r382Exports).forEach(function (k) { module.exports[k] = _r382Exports[k]; });
}

/* ======================================================================
 * 막 끝 저장 화면 받침판 가림 수정(task#386 = 아트팀장 TASK#385, 부장 확인 — game/verification/task383/new-game/act1_save/actEndSave-round4-2x.png).
 * make_r385_candidate.py가 동결 원본 draw.js(901f43ec…) 끝에 이 파일을 붙인다. 원본 함수 재정의 없음. sprites.js(1292ef89) 그대로.
 * 원인: 엔진 받침판 글자(09-label-plates 'save'·'growth')는 ART_LAYOUT.plates.saveText·saveGrowth(216,198 / 216,228)에 그린다 →
 *   drawActEndSaveR366가 세운 파티(용사 머리 y≈210)·모닥불 불꽃(y 214~)을 덮음. drawActEndSaveR366 반환 칸(216,118 / 216,148)은 받침판 칸에 반영되지 않았다.
 * 고침: 로드할 때 저장 화면 전용 배치값 4개(plates.saveText·saveGrowth, scenes.save.text·text2)를 달(0~113) 아래·머리(≥206) 위 빈 하늘 띠로 옮긴다.
 *   별 도장·끈은 drawActEndSaveR366가 이미 달 밖 오른쪽(440,30 / 끈 x 471)으로 옮긴다 → 받침판과 겹치지 않음(자동 검사 r385_save_check).
 * ==================================================================== */
var ART_LAYOUT_R385 = { saveText: { x: 216, y: 118, w: 208, h: 26, kind: "title" }, saveGrowth: { x: 216, y: 148, w: 208, h: 26, kind: "tag" } };
(function () {
  var P = ART_LAYOUT.plates, S = ART_LAYOUT.scenes.save, R = ART_LAYOUT_R385;
  P.saveText = JSON.parse(JSON.stringify(R.saveText)); P.saveGrowth = JSON.parse(JSON.stringify(R.saveGrowth));
  S.text = { x: R.saveText.x, y: R.saveText.y, w: R.saveText.w, h: R.saveText.h }; S.text2 = { x: R.saveGrowth.x, y: R.saveGrowth.y, w: R.saveGrowth.w, h: R.saveGrowth.h };
  if (typeof ART_LAYOUT_R366 !== "undefined") { ART_LAYOUT_R366.save.text = S.text; ART_LAYOUT_R366.save.text2 = S.text2; }
})();
if (typeof module !== "undefined" && module.exports) module.exports.ART_LAYOUT_R385 = ART_LAYOUT_R385;

/* ======================================================================
 * 엔딩 후속 화면 빈 바닥(task#388 = 아트팀장 TASK#387, 부장 확인 — game/verification/task383/final-new-game/ending_fin·ending_menu).
 * make_r387_candidate.py가 동결 원본 draw.js(0fee07c5…) 끝에 이 파일을 붙인다. 원본 함수 재정의 없음. sprites.js(1292ef89) 그대로, 새 그림·새 색 없음.
 * ① 로드할 때 4막 엔딩 배치(ART_LAYOUT_ACT4.ending의 finSign·finText·credits·record·menu)를 새 값으로 — 원본 drawEnding*를 불러도 새 칸.
 * ② 새 함수(원본과 같은 서명·반환) drawEndingFinR387 · drawEndingCreditsR387 · drawEndingRecordR387 · drawEndingMenuR387:
 *    「끝」·크레딧 = 성 마당 + 커튼콜 10명(r382 자리 그대로, 서기, 손잡은 채) + r382 무대 앞단 + 표지판/종이(인물 머리 위 하늘 칸으로 줄여 옮김)
 *    기록 = 기록 종이 + 무대 턱·앞면만(종이가 화면을 거의 가림), 메뉴·막 고르기 = 성 마당 + 무대 앞단 + 메뉴 판(판 안에 잠긴 칸 안내)
 * 시간은 t·beat만. 화면 글자 없음(칸만 돌려줌). 62색 문자만.
 * ==================================================================== */
var ART_LAYOUT_R387 = {
  headTop: 219,                                                                 // 커튼콜 줄 가장 높은 머리(어른 73, 바닥 292) — 표지판·종이 아래끝은 이 위
  fin: { sign: { x: 320, y: 212 }, text: { x: 256, y: 108, w: 128, h: 80 } },   // 표지판 202×140 → 73~212, 「끝」 칸은 표지판 안
  credits: { panel: { x: 104, y: 8, w: 432, h: 208 }, title: { x: 124, y: 20, w: 392, h: 28 }, lines: { x: 124, y: 54, w: 392, lineH: 29, h: 26 },
    area: { y0: 54, y1: 170 }, hint: { x: 200, y: 188, w: 240, h: 20 }, dots: { x: 320, y: 178 } },   // 종이 판 8~216(머리 219 위), 25자 줄(16px) 좌우 여백 ≥ 4
  record: { lineH: 26, stampText: { x: 412, y: 248, w: 200, h: 26 }, hint: { x: 84, y: 276, w: 300, h: 26 } },   // 무대 턱(304) 위로 안내 올림
  menu: { panel: { x: 176, y: 40, w: 288, h: 260 }, title: { x: 196, y: 54, w: 248, h: 26 }, items: { x: 220, y: 92, w: 200, h: 28 }, locked: { x: 192, y: 266, w: 256, h: 24 } }
};
(function () {   // 로드할 때 4막 엔딩 배치 값 반영(4막 전용 값)
  var E = ART_LAYOUT_ACT4.ending, R = ART_LAYOUT_R387, J = function (o) { return JSON.parse(JSON.stringify(o)); };
  E.finSign = J(R.fin.sign); E.finText = J(R.fin.text);
  E.credits = J(R.credits);
  E.record.lines.lineH = R.record.lineH; E.record.stampText = J(R.record.stampText); E.record.hint = J(R.record.hint);
  E.menu = J(R.menu);
})();

/* 성 마당 + (opts.people면 커튼콜 10명 서기·손잡음·파티 조명 원) + 무대 앞단(r382). 반환 {people:[{who,box}], links} */
function _artCurtainStageR387(c, beat, opts) {
  var R = ART_LAYOUT_R382, out = [], links = 0; opts = opts || {};
  drawStageBgAct4("ending", "day", beat, c);
  if (opts.people) {
    var sp = R.spot, x0 = R.slots[sp.from] - 24 - sp.pad, x1 = R.slots[sp.to] + 24 + sp.pad, cx = (x0 + x1) / 2, rx = (x1 - x0) / 2;
    for (var yy = -sp.ry; yy <= sp.ry; yy++) {
      var hw = Math.round(rx * Math.sqrt(1 - (yy * yy) / (sp.ry * sp.ry))), ex = Math.round(cx - hw);
      _lnR(c, "t", ex, R.floorY + 1 + yy, 2 * hw, 1);
      if (hw > 3 && Math.abs(yy) < sp.ry) _lnR(c, "8", ex + 3, R.floorY + 1 + yy, 2 * hw - 6, 1);
      if (hw > 12 && Math.abs(yy) < sp.ry - 2) _lnR(c, "9", ex + 12, R.floorY + 1 + yy, 2 * hw - 24, 1);
    }
    R.order.forEach(function (who) {
      var s = SPRITES["ending_" + who];
      if (!s) return;
      drawSprite("ending_" + who, R.slots[who], R.floorY, { frame: s.anims.stand[0] }, c);
      out.push({ who: who, box: artEndingBox(who, R.slots[who], R.floorY) });
    });
    for (var i = 0; i + 1 < R.order.length; i++) {
      var a = R.order[i], b = R.order[i + 1], ha = artHandsR382(a, "stand"), hb = artHandsR382(b, "stand");
      if (ha && hb && _artLinkHands(c, { x: R.slots[a] + ha.R.x, y: R.floorY + ha.R.y }, { x: R.slots[b] + hb.L.x, y: R.floorY + hb.L.y })) links++;
    }
  }
  drawStageFrontR382(beat, c);
  return { people: out, links: links };
}
/* 무대 턱·앞면·발 조명만(바닥 판자 줄 없이) — 화면을 덮는 종이 위에 아래만 무대로 */
function _artStageLowerR387(c, beat) {
  var S = ART_LAYOUT_R382.stage, W = ART_LAYOUT.logical.w;
  c.save(); c.beginPath(); c.rect(0, S.lip.y, W, ART_LAYOUT.logical.h - S.lip.y); c.clip();
  drawStageFrontR382(beat, c);
  c.restore();
}

/* 「끝」 — drawEndingFin과 같은 서명·반환(+people). 표지판은 0~1박 위에서 내려와 2px 통통, 아래끝 212(머리 219 위) */
function drawEndingFinR387(t, beat, ctx) {
  var c = _ctx(ctx), E = ART_LAYOUT_ACT4.ending, s = SPRITES.prop_fin_sign, a = t || 0;
  var st = _artCurtainStageR387(c, beat, { people: true });
  var y = a < 1 ? Math.round(-10 + (E.finSign.y + 10) * a) : E.finSign.y - (a < 1.25 ? 2 : 0);
  for (var k = -1; k <= 1; k += 2) if (s) _lnR(c, "0", E.finSign.x + k * 62, 0, 1, Math.max(0, y - s.h + 14));   // 끈 2줄
  if (s) drawSprite("prop_fin_sign", E.finSign.x, y, null, c);
  return { sign: s ? { x: E.finSign.x - s.anchor.x, y: y - s.h + 1, w: s.w, h: s.h } : null, text: { x: E.finText.x, y: E.finText.y + (y - E.finSign.y), w: E.finText.w, h: E.finText.h }, people: st.people };
}
/* 크레딧 — drawEndingCredits와 같은 서명·반환(+people, panel). 종이 판(골판지 틀 + 종이) 104,8,432×208 + 쪽 점 3개 */
function drawEndingCreditsR387(page, opts, beat, ctx) {
  var c = _ctx(ctx), C = ART_LAYOUT_ACT4.ending.credits; opts = opts || {};
  var st = _artCurtainStageR387(c, beat, { people: true });
  var p = C.panel, r = _artPanel(c, p.x, p.y, p.w, p.h), n = opts.count || 3, idx = opts.index || 0;
  for (var k = 0; k < n; k++) { var dx = C.dots.x + (k - (n - 1) / 2) * 12; _lnR(c, "0", dx - 3, C.dots.y - 3, 7, 7); _lnR(c, k === idx ? "t" : "L", dx - 2, C.dots.y - 2, 5, 5); }
  var lay = artCreditsLayout(page, opts);
  lay.panel = { x: p.x, y: p.y, w: p.w, h: p.h }; lay.paper = r; lay.people = st.people;
  return lay;
}
/* 모험 기록 — drawEndingRecord와 같은 서명·반환. 기록 종이 + 무대 턱·앞면(304~), 안내는 턱 위(276) */
function drawEndingRecordR387(st, beat, ctx) {
  var c = _ctx(ctx), R = ART_LAYOUT_ACT4.ending.record, s = SPRITES.stamp_ending; st = st || {};
  drawStageBgAct4("record", "day", beat, c);
  _artStageLowerR387(c, beat);
  var a = st.stampAge === undefined ? 9 : st.stampAge, kind = st.stamp || "bronze", sb = null;
  if (s && a >= 0) {
    var dy = a < 0.25 ? -Math.round((0.25 - a) * 48) : 0, dx = a >= 0.25 && a < 0.5 ? (Math.floor(a * 16) % 2 ? 1 : -1) : 0;
    drawSprite("stamp_ending", R.stamp.x + dx, R.stamp.y + dy, { frame: (s.anims[kind] || s.anims.gold)[0] }, c);
    sb = { x: R.stamp.x - s.anchor.x, y: R.stamp.y - s.anchor.y, w: s.w, h: s.h };
  }
  var n = st.lines || 6, lines = [];
  for (var k = 0; k < n; k++) lines.push({ x: R.lines.x, y: R.lines.y + k * R.lines.lineH, w: R.lines.w, h: R.lines.h });
  return { title: R.title, lines: lines, stamp: sb, stampText: R.stampText, hint: R.hint };
}
/* 엔딩 메뉴·막 고르기 — drawEndingMenu와 같은 서명·반환. 성 마당 + 무대 앞단 + 메뉴 판(40~300, 잠긴 칸 안내는 판 안 266) + 원본 drawCursorMenu */
function drawEndingMenuR387(kind, selected, beat, ctx, fx, opts) {
  var c = _ctx(ctx), M = ART_LAYOUT_ACT4.ending.menu, n = kind === "actSelect" ? 5 : 4;
  _artCurtainStageR387(c, beat, { people: false });
  var r = _artPanel(c, M.panel.x, M.panel.y, M.panel.w, M.panel.h);
  drawLabelPlate(M.title.x, M.title.y, M.title.w, M.title.h, "title", c);
  var items = drawCursorMenu(n, selected || 0, M.items.x, kind === "actSelect" ? M.items.y - 4 : M.items.y, M.items.w, M.items.h, beat, c, fx, opts);
  return { panel: r, title: M.title, items: items, locked: M.locked };
}

if (typeof module !== "undefined" && module.exports) {
  var _r387Exports = { ART_LAYOUT_R387: ART_LAYOUT_R387, drawEndingFinR387: drawEndingFinR387, drawEndingCreditsR387: drawEndingCreditsR387, drawEndingRecordR387: drawEndingRecordR387, drawEndingMenuR387: drawEndingMenuR387 };
  Object.keys(_r387Exports).forEach(function (k) { module.exports[k] = _r387Exports[k]; });
}

/* ======================================================================
 * 엔딩 재설계 2판 그림(task#395 = 아트팀장 TASK#394-도구). 근거: docs/구체화/엔딩 재설계.md 3·5·6·12장, 기획 결정 기록 183~199행(S-5·S-6·ART-5e).
 * make_r394_candidate.py가 동결 원본 draw.js(12474909…) 끝에 이 파일을 붙인다. 원본 함수 재정의 없음.
 * 그림 판(photo_body_*·photo_head_*·photo_prop_*)은 sprites 후보(원본 sprites.js 뒤에 sprites_r394_add.js 덧붙임)에 있다.
 * 새 함수: drawAlbumSpreadR394 · drawPrepPhotoR394 · drawCreditsRollR394 · drawCreditsFadeR394 · drawCreditPortraitR394 ·
 *          drawShutterR394 · drawGroupPhotoR394 · drawClassroomR394(교실 벽 바탕) · artPhotoItemsR394(검사용 배치 풀이)
 * 시간은 beat{beatIndex, barIndex, beatPhase, paused}와 엔진이 넘기는 나이(박 단위)만. 화면 글자 없음(글자 칸만 돌려줌). 62색 문자만, 반투명 없음.
 * ==================================================================== */
var ART_LAYOUT_R394 = {
  roll: {
    column: { x: 372, y: 40, w: 232, h: 280 }, fade: 24, fold: 352,
    photo: { x: 36, y: 70, w: 300, h: 196 }, inner: { dx: 8, dy: 8, w: 284, h: 180 }, stackMax: 2, stackStep: { x: -6, y: 6 },
    dropY: [-4, -3, -1, 0], tapeAt: [1, 1.25, 1.5, 1.75],                 // 1박 4프레임 내려앉기, 2박에 테이프 4개 차례로(나이 = 블록 시작부터 박)
    skipHint: { x: 452, y: 332, w: 172, h: 20 },                           // 「Esc: 사진 찍으러 가기」 12px(x 470 y 340 근처)
    portrait: { w: 32, h: 32 }
  },
  shutter: {
    guide: { x: 40, y: 12, w: 560, h: 30 }, start: { x: 180, y: 334, w: 280, h: 22 }, count: { x: 250, y: 58, w: 140, h: 44 },
    origin: { x: 98, y: 92 },                                              // 단체사진 배치(444×242 칸)를 화면에 놓는 자리
    brackets: [{ x: 56, y: 112, w: 528, h: 222 }, { x: 76, y: 128, w: 488, h: 206 }, { x: 96, y: 144, w: 448, h: 190 }, { x: 112, y: 156, w: 416, h: 178 }],
    arm: 22, thick: 4, flashBeats: 0.5, fadeBeats: 1, blinkBeats: 1.5, border: 10
  },
  photo: {
    rect: { x: 90, y: 30, w: 460, h: 266 }, border: { t: 8, l: 8, r: 8, b: 18 }, inner: { x: 98, y: 38, w: 444, h: 240 },
    date: "2026 12 20", dateRight: 540, dateY: 283, hint: { x: 170, y: 300, w: 300, h: 22 },
    slot: { x: 600, y: 52, w: 200, h: 140 }, dropY: [-8, -5, -2, 0], sparkles: [{ x: 96, y: 34 }, { x: 545, y: 120 }, { x: 300, y: 289 }]
  },
  // 크레딧 초상: 대사창 초상에서 30×30을 1:1로 잘라(정수 배율 1) 1px 테 안에. t5·t6 = 이미지 팀원 credit_t5_lv1·credit_t6_lv1(32×32, 64→32 정수 축소)을 통째로 — SPRITES에 아직 없으면 자리만 표시
  portraits: {
    hero: { id: "portrait_hero_brave", sx: 12, sy: 11 }, mage: { id: "portrait_mage_brave", sx: 14, sy: 12 }, healer: { id: "portrait_healer_brave", sx: 14, sy: 9 },
    t1: { id: "portrait_t1", sx: 10, sy: 16 }, t2: { id: "portrait_t2", sx: 9, sy: 18 }, t3: { id: "portrait_t3", sx: 9, sy: 19 }, t4: { id: "portrait_t4", sx: 10, sy: 19 },
    t5: { id: "credit_t5_lv1", full: 1 }, t6: { id: "credit_t6_lv1", full: 1 }, boss: { id: "portrait_boss", sx: 13, sy: 12 }
  },
  hatDy: { kid: -15, adult: -17 }
};

/* ---------- 교실 벽(준비 사진·셔터·단체사진 공용 바탕) ---------- */
/* o: {floor(위에서 바닥선까지), win(창 x, 없으면 null), draws([x…] 아이들 그림), accent("a1"|"a2"|"a3"|"a4"), garland(1)} */
function drawClassroomR394(c, X, Y, W, H, o) {
  o = o || {};
  var fy = Y + (o.floor || Math.round(H * 0.68)), k, x;
  _lnR(c, "S", X, Y, W, fy - Y);
  for (x = X + 7; x < X + W; x += 16) for (k = Y + 5 + ((x >> 4) % 3) * 5; k < fy - 26; k += 15) _lnR(c, "T", x, k, 1, 1);   // 벽 점무늬
  if (o.win !== null && o.win !== undefined) {
    var wx = X + o.win, wy = Y + (o.winY || 14), ww = o.winW || 52, wh = o.winH || 46;
    _lnR(c, "0", wx - 1, wy - 1, ww + 2, wh + 2); _lnR(c, "9", wx, wy, ww, wh); _lnR(c, "v", wx + 3, wy + 3, ww - 6, wh - 6);
    _lnR(c, "x", wx + 3, wy + wh - 12, ww - 6, 9);                       // 창밖 먼 나무줄
    _lnR(c, "9", wx + (ww >> 1) - 1, wy + 3, 2, wh - 6); _lnR(c, "9", wx + 3, wy + (wh >> 1) - 1, ww - 6, 2);
    for (k = 0; k < 6; k++) _lnR(c, "p", wx + 6 + k, wy + 12 - k, 1, 1);
    _lnR(c, "o", wx - 2, wy + wh + 1, ww + 4, 2);
  }
  (o.draws || []).forEach(function (dx, i) {
    var id = ["photo_prop_drawing_sun", "photo_prop_drawing_kids", "photo_prop_drawing_flower"][i % 3], dy = Y + (o.drawY || 30) + (i % 2) * 4;
    drawSprite(id, X + dx, dy + 15, null, c); _lnR(c, "G", X + dx - 2, dy - 1, 4, 2);
  });
  if (o.garland !== 0) {                                               // 색종이 고리(처진 줄)
    var cols = "ctmkhZs", gy0 = Y + (o.garlandY || 4);
    for (x = X + 2, k = 0; x < X + W - 4; x += 7, k++) {
      var t = (x - X) / W, gy = gy0 + Math.round(Math.sin(t * Math.PI * (o.sags || 2)) * 5 * (t * (o.sags || 2) % 1 < 1 ? 1 : 1)), col = cols.charAt(k % cols.length);
      gy = gy0 + Math.round(Math.abs(Math.sin(t * Math.PI * (o.sags || 2))) * 6);
      _lnR(c, "0", x - 1, gy - 1, 8, 7); _lnR(c, col, x, gy, 6, 5); _lnR(c, "0", x + 2, gy + 2, 2, 1);
    }
  }
  if (o.accent === "a1") {                                             // 골판지 갈색·초록: 종이 나무 그림판
    var tx = X + (o.treeX !== undefined ? o.treeX : (o.win === null || o.win === undefined) ? W - 40 : o.win > W / 2 ? o.win - 40 : o.win + 66), ty = Y + 28;
    _lnR(c, "0", tx - 1, ty - 1, 26, 34); _lnR(c, "J", tx, ty, 24, 32); _lnR(c, "G", tx, ty, 24, 1);
    _lnR(c, "F", tx + 10, ty + 18, 4, 11); _lnR(c, "l", tx + 4, ty + 5, 16, 13); _lnR(c, "m", tx + 5, ty + 4, 14, 12); _lnR(c, "A", tx + 7, ty + 6, 5, 3); _lnR(c, "m", tx + 2, ty + 9, 20, 6); _lnR(c, "l", tx + 2, ty + 14, 20, 2);
    _lnR(c, "G", tx + 9, ty - 3, 6, 3);
  }
  if (o.accent === "a2") {                                             // 종이달 + 남색 종이별
    var mx = X + (o.moonX || 30), my = Y + 34;
    for (var yy = -1; yy <= 17; yy++) for (var xx = -1; xx <= 17; xx++) {   // 초승달(큰 원 − 비낀 원)
      var d1 = (xx - 8) * (xx - 8) + (yy - 8) * (yy - 8), d2 = (xx - 12) * (xx - 12) + (yy - 5) * (yy - 5);
      if (d1 <= 64 && d2 > 42) _lnR(c, d1 > 49 || d2 <= 56 ? "0" : (xx < 4 ? "u" : "t"), mx + xx, my + yy, 1, 1);
    }
    [[mx + 22, my + 2], [mx + 34, my + 12], [mx + 18, my + 18]].forEach(function (p) { _lnR(c, "j", p[0] - 1, p[1], 3, 1); _lnR(c, "j", p[0], p[1] - 1, 1, 3); });
  }
  if (o.accent === "a3") {                                             // 솜구름
    var cx0 = X + (o.cloudX || 24), cy0 = Y + 36;
    _lnR(c, "o", cx0, cy0 + 4, 34, 9); _lnR(c, "9", cx0 + 1, cy0 + 4, 32, 7); _lnR(c, "o", cx0 + 6, cy0 - 1, 14, 6); _lnR(c, "9", cx0 + 7, cy0, 12, 5); _lnR(c, "o", cx0 + 18, cy0 + 1, 10, 4); _lnR(c, "9", cx0 + 19, cy0 + 2, 8, 3); _lnR(c, "v", cx0 + 3, cy0 + 10, 28, 1);
  }
  if (o.accent === "a4") for (x = X + 8, k = 0; x < X + W - 8; x += 14, k++) {   // 보라·금 삼각 깃발
    var py = Y + 16 + (k % 2), pc = k % 2 ? "t" : "g";
    for (var r = 0; r < 7; r++) _lnR(c, pc, x + r, py + r, 9 - 2 * r > 0 ? 9 - 2 * r : 1, 1);
    _lnR(c, "0", x, py - 1, 10, 1);
  }
  _lnR(c, "G", X, fy - 24, W, 2); _lnR(c, "F", X, fy - 22, W, 21); _lnR(c, "E", X, fy - 22, W, 1);   // 허리 판(벽 아래 나무)
  for (x = X + 20; x < X + W; x += 40) _lnR(c, "E", x, fy - 20, 1, 18);
  _lnR(c, "7", X, fy - 1, W, 1);
  _lnR(c, "K", X, fy, W, Y + H - fy); _lnR(c, "N", X, fy, W, 2);      // 교실 바닥(판자 줄 없음)
  for (k = 0; k < 4; k++) _lnR(c, "L", X + 20 + k * Math.round(W / 4), fy + 8 + (k % 2) * 10, 18, 1);
  return { floorY: fy };
}

/* ---------- 사진 속 배치 ---------- */
/* 사람 {f:"hero", x, y(발), p:포즈, e:표정, v:몸 변형, hx/hy(머리 옮김), flip, id}, 소품 {s:"crown", x, y} 또는 {s, at:사람 id, to:"head"|"top"|"neck"|"h0"|"h1", dx, dy}
 * 사각형 {r:"t", x, y, w, h}. face:1 = 얼굴에 일부러 얹는 것(안경·물감 점·코풍선) — 가림 검사에서 뺀다. gag:"…" = 웃음 포인트로 일부러 얼굴을 덮는 것 */
var _R394_KIDS = { hero: 1, mage: 1, healer: 1 };
function _r394Group(kind) {   // 단체사진 6-2 구도 + 6-3 반반 차림 + 6-4 결과 조각. 칸 444×240, 뒷줄 발 208, 앞줄 발 236
  var A = ["t5", "t4", "t2", "boss", "t1", "t3", "t6"], L = [], best = kind === "perfect", good = kind === "good", miss = kind === "miss";
  var ax = function (i) { return 222 + (i - 3) * 58; };
  A.forEach(function (w, i) {
    var it = { f: w, id: w, x: ax(i), y: 208, p: "stand", e: best ? "grin" : "smile" };
    if (w === "boss") { it.v = "_cape"; it.p = best ? "up" : "baton"; }
    if (w === "t5") { it.v = "_blanket"; }
    if (w === "t4") it.p = "shoulder";
    if (w === "t3") it.p = "underarm";
    if (w === "t1") { it.p = "hold"; if (miss) it.e = "sneeze"; }
    if (w === "t2" && good) it.e = "side";
    L.push(it);
  });
  L.push({ s: "hoop_neck", at: "t6", to: "neck", dx: 0, dy: 0 });          // map.md: 목에 건 후프 하나
  L.push({ s: "glasses", at: "t5", to: "head", dx: 0, dy: -11, face: 1 });
  L.push({ s: "sleep_cap_hand", at: "t5", to: "h0", dx: -2, dy: 4 });      // map.md: 수면모자를 손에
  L.push({ s: "horn_band_rb", at: "t2", to: "top", dx: 0, dy: -2 });
  L.push({ s: "ladle", at: "t4", to: "h1", dx: 2, dy: 2 });
  L.push({ s: "helmet_s", at: "t3", to: "h0", dx: -2, dy: 4 });
  if (best) L.push({ s: "baton_up", at: "boss", to: "h1", dx: 0, dy: 2 }); else L.push({ s: "baton", at: "boss", to: "h1", dx: 1, dy: 8 });
  if (miss) { L.push({ s: "witch_hat_s", at: "t1", to: "top", dx: 2, dy: -14 }); L.push({ s: "sneeze_puff", at: "t1", to: "head", dx: 5, dy: -6, face: 1 }); L.push({ s: "motion", at: "t1", to: "top", dx: -9, dy: -16 }); }
  else L.push({ s: "witch_hat_s", at: "t1", to: "h0", dx: -1, dy: 6 });
  L.push({ s: "tambourine", at: "t1", to: "h1", dx: 2, dy: 6 });
  var K = [["healer", 164], ["hero", 222], ["mage", 280]];
  K.forEach(function (k) {
    var it = { f: k[0], id: k[0], x: k[1], y: 236, p: best ? "vv" : "stand", e: best ? "grin" : "smile" };
    if (k[0] === "hero") { it.p = best ? "v" : "stand"; if (miss) it.e = "shut"; }
    if (k[0] === "healer" && !best) it.p = "hold";
    L.push(it);
  });
  L.push({ s: "crown", at: "hero", to: "top", dx: 0, dy: 1 });
  L.push({ s: good ? "star_hat_tilt" : "star_hat", at: "mage", to: "top", dx: good ? 2 : 0, dy: 3 });
  L.push({ s: "leaf_band", at: "healer", to: "top", dx: 0, dy: 3 });
  L.push({ s: "sword_worn", at: "hero", to: "h0", dx: -3, dy: 6 });
  if (!best) L.push({ s: "leaf_flute", at: "healer", to: "h1", dx: -2, dy: 0 });
  return L;
}
var _R394_PHOTOS = {
  // 공통 바탕: 교실 벽(색종이 고리·아이들 그림·창문). room = drawClassroomR394 인자. 사람 발 y는 바닥선(122) 아래
  prep_p1: { room: { floor: 122, win: 214, draws: [24, 84, 150], accent: "a1" }, items: [
    { s: "box_flat", x: 72, y: 168 }, { s: "box_closed", x: 246, y: 150 },
    { f: "boss", id: "boss", x: 48, y: 164, p: "hold", e: "smile" }, { s: "box_flat", x: 40, y: 172 },
    { s: "scissors", at: "boss", to: "h1", dx: 0, dy: 2 },
    { s: "box_back", x: 148, y: 150 }, { f: "hero", id: "hero", x: 148, y: 166, p: "vv", e: "grin" }, { s: "box_front", x: 148, y: 176 },
    { f: "mage", id: "mage", x: 94, y: 176, p: "hold", e: "smile" }, { s: "scissors", at: "mage", to: "h0", dx: 0, dy: 2 },
    { f: "t4", id: "t4", x: 226, y: 160, p: "tape", e: "grin" }, { s: "tape_roll", at: "t4", to: "h0", dx: 0, dy: 3 },
    { f: "healer", id: "healer", x: 204, y: 178, p: "paint", e: "smile" }, { s: "pencil", at: "healer", to: "h1", dx: 2, dy: 0 } ] },
  prep_p2: { room: { floor: 118, win: 20, draws: [110, 176, 236], accent: "a1" }, items: [
    { s: "tree_lean", x: 78, y: 150 }, { f: "t3", id: "t3", x: 138, y: 160, p: "support", e: "strain", flip: 1 }, { s: "motion", x: 122, y: 70 },
    { s: "tree_most", x: 222, y: 146 }, { f: "t4", id: "t4", x: 258, y: 164, p: "paint", e: "smile" }, { s: "brush", at: "t4", to: "h1", dx: -2, dy: 1, flip: 1 },
    { f: "healer", id: "healer", x: 44, y: 176, p: "up", e: "surprised" },
    { f: "hero", id: "hero", x: 196, y: 178, p: "paint", e: "grin" }, { s: "brush", at: "hero", to: "h1", dx: 0, dy: 0 } ] },
  prep_c1: { room: { floor: 118, win: 206, draws: [20, 80], accent: "a1" }, items: [
    { s: "mat", x: 128, y: 176 },
    { f: "t2", id: "t2", x: 168, y: 166, p: "hold", e: "smile" }, { s: "paint_dish", at: "t2", to: "h0", dx: 3, dy: 3 },
    { f: "hero", id: "hero", x: 116, y: 176, p: "paint", e: "tongue" }, { s: "sword_foil", at: "hero", to: "h1", dx: 4, dy: 12 }, { s: "brush", at: "hero", to: "h1", dx: -6, dy: 2 },
    { r: "c", at: "hero", to: "head", dx: -1, dy: -8, w: 3, h: 2, face: 1 }, { r: "d", at: "hero", to: "head", dx: -1, dy: -8, w: 1, h: 1, face: 1 },
    { s: "paint_dish", x: 88, y: 174 }, { r: "c", x: 100, y: 172, w: 2, h: 1 }, { r: "k", x: 138, y: 174, w: 2, h: 1 } ] },
  prep_c2: { room: { floor: 120, win: 206, draws: [130], accent: "a2", moonX: 28 }, items: [
    { f: "t1", id: "t1", x: 190, y: 166, p: "point", e: "grin" },
    { f: "mage", id: "mage", x: 120, y: 174, p: "reach", e: "smile" }, { s: "star_hat_big", at: "mage", to: "top", dx: 0, dy: 13, gag: "모자가 눈까지 내려옴" },
    { s: "squiggle", at: "mage", to: "h1", dx: 0, dy: 7 } ] },
  prep_c3: { room: { floor: 120, win: 20, draws: [96, 230], accent: "a3", cloudX: 150 }, items: [
    { f: "t6", id: "t6", x: 176, y: 166, p: "stand", e: "surprised" }, { s: "hair_blow", at: "t6", to: "top", dx: 10, dy: 6 },
    { f: "healer", id: "healer", x: 112, y: 174, p: "hold", e: "puff" }, { s: "leaf_band", at: "healer", to: "top", dx: 0, dy: 3 },
    { s: "leaf_flute", at: "healer", to: "head", dx: 2, dy: -4, face: 1 }, { s: "wind", at: "healer", to: "head", dx: 14, dy: -8 } ] },
  prep_c4: { room: { floor: 120, win: 212, draws: [20, 150], accent: "a1" }, items: [
    { f: "t1", id: "t1", x: 148, y: 164, p: "tape", e: "strain" }, { s: "witch_hat", at: "t1", to: "h0", dx: 4, dy: 18 }, { s: "tape_stuck", at: "t1", to: "h1", dx: 0, dy: -1 },
    { f: "hero", id: "hero", x: 66, y: 176, p: "shake", e: "grin" }, { s: "tambourine", at: "hero", to: "h1", dx: 4, dy: 7 }, { s: "motion", at: "hero", to: "h1", dx: 9, dy: -2 },
    { f: "healer", id: "healer", x: 230, y: 176, p: "shake", e: "grin" }, { s: "tambourine", at: "healer", to: "h0", dx: -4, dy: 7 }, { s: "motion", at: "healer", to: "h0", dx: -10, dy: -2 } ] },
  prep_c5: { room: { floor: 120, win: 20, draws: [100, 236], accent: "a1" }, items: [
    { f: "t2", id: "t2", x: 136, y: 164, p: "paint", e: "grin" }, { s: "horn_band_rb", at: "t2", to: "h0", dx: 4, dy: 2 }, { s: "brush", at: "t2", to: "h1", dx: 0, dy: 0 },
    { s: "smear", at: "t2", to: "head", dx: 2, dy: -6, face: 1 },
    { s: "rainbow_dish", x: 82, y: 174 }, { s: "horn_band", x: 56, y: 176 },
    { f: "mage", id: "mage", x: 200, y: 176, p: "v", e: "grin" } ] },
  prep_c6: { room: { floor: 120, win: 220, draws: [130], accent: "a2", moonX: 168 }, items: [
    { f: "healer", id: "healer", x: 34, y: 176, p: "stand", e: "side" }, { f: "hero", id: "hero", x: 62, y: 176, p: "stand", e: "side" }, { f: "mage", id: "mage", x: 90, y: 176, p: "stand", e: "side" },
    { f: "t3", id: "t3", x: 186, y: 166, p: "point", e: "smile" }, { s: "helmet", at: "t3", to: "head", dx: 0, dy: 1, gag: "투구 눈 구멍이 작아 반대쪽을 봄" },
    { s: "blast", at: "t3", to: "head", dx: 15, dy: -6 } ] },
  prep_c7: { room: { floor: 120, win: 214, draws: [100, 160], accent: "a2", moonX: 22 }, items: [
    { f: "t4", id: "t4", x: 64, y: 166, p: "baton", e: "grin" }, { s: "pot", at: "t4", to: "h0", dx: 2, dy: 6 }, { s: "ladle", at: "t4", to: "h1", dx: 0, dy: 6 }, { s: "bang", at: "t4", to: "h1", dx: 2, dy: -8 },
    { f: "hero", id: "hero", x: 140, y: 176, p: "lift", e: "grin" }, { s: "lid", at: "hero", to: "h1", dx: -3, dy: -2 }, { s: "bang", at: "hero", to: "h1", dx: -3, dy: -10 },
    { f: "healer", id: "healer", x: 190, y: 176, p: "lift", e: "grin" }, { s: "lid", at: "healer", to: "h1", dx: -3, dy: -2 }, { s: "bang", at: "healer", to: "h1", dx: -3, dy: -10 },
    { f: "mage", id: "mage", x: 242, y: 176, p: "hold", e: "surprised" }, { s: "lid", at: "mage", to: "h0", dx: 3, dy: 3 } ] },
  prep_c8: { room: { floor: 120, win: 214, draws: [140], accent: "a3", cloudX: 20 }, items: [
    { f: "t5", id: "t5", v: "_blanket", x: 96, y: 164, p: "pillow", e: "sleepy" }, { s: "glasses", at: "t5", to: "head", dx: 0, dy: -11, face: 1 }, { s: "sleep_cap", at: "t5", to: "top", dx: 2, dy: 2 }, { s: "pillow", at: "t5", to: "h0", dx: 4, dy: 4 },
    { s: "blanket_floor", x: 188, y: 176 },
    { f: "hero", id: "hero", x: 168, y: 174, p: "sitsleep", e: "sleep", hx: 3, hy: 3 }, { s: "nose_bubble", at: "hero", to: "head", dx: -13, dy: -9, flip: 1, face: 1 },
    { f: "healer", id: "healer", x: 210, y: 174, p: "sitsleep", e: "sleep", hx: -3, hy: 3 }, { s: "nose_bubble", at: "healer", to: "head", dx: 3, dy: -9, face: 1 } ] },
  prep_c9: { room: { floor: 120, win: 20, draws: [90, 220], accent: "a3", cloudX: 150 }, items: [
    { s: "hoop_back", x: 142, y: 118 },
    { f: "t6", id: "t6", x: 142, y: 166, p: "trapped", e: "surprised" },
    { s: "hoop_front", x: 142, y: 118 }, { s: "hoop_tall", x: 142, y: 140 }, { s: "tape_tangle", x: 142, y: 124 },
    { f: "mage", id: "mage", x: 60, y: 176, p: "hold", e: "grin" }, { s: "tape_color", at: "mage", to: "h0", dx: 3, dy: 3 },
    { f: "healer", id: "healer", x: 226, y: 176, p: "hold", e: "grin" }, { s: "tape_color_b", at: "healer", to: "h1", dx: -3, dy: 3 } ] },
  prep_c10: { room: { floor: 120, win: 20, draws: [96, 240], accent: "a4" }, items: [
    { s: "organ", x: 240, y: 132 },
    { f: "boss", id: "boss", v: "_cape", x: 130, y: 166, p: "baton", e: "grin" }, { s: "baton", at: "boss", to: "h1", dx: 1, dy: 8 },
    { s: "glitter_rain", at: "boss", to: "top", dx: 0, dy: 5 }, { s: "glitter_can", at: "boss", to: "h0", dx: 2, dy: 2 },
    { f: "mage", id: "mage", x: 60, y: 176, p: "v", e: "grin" },
    { f: "hero", id: "hero", x: 196, y: 178, p: "lift", e: "lookup" }, { s: "crown", at: "hero", to: "h1", dx: -3, dy: -4 },
    { f: "healer", id: "healer", x: 240, y: 178, p: "v", e: "grin" } ] },
  prep_p13: { room: { floor: 116, win: null, draws: [30, 120, 210], accent: "a4" }, items: (function () {
    var L = [{ r: "t", x: 4, y: 164, w: 276, h: 2 }], seq = [["t5", 20], ["t4", 48], ["t2", 76], ["boss", 106], ["healer", 132], ["hero", 153], ["mage", 174], ["t1", 202], ["t3", 230], ["t6", 259]];
    seq.forEach(function (s) {
      var kid = _R394_KIDS[s[0]], it = { f: s[0], id: s[0], x: s[1], y: kid ? 172 : 166, p: "link", e: "bow", hy: kid ? 4 : 6 };
      if (s[0] === "boss") it.v = "_cape"; if (s[0] === "t5") it.v = "_blanket";
      if (s[0] === "hero") { it.e = "shut"; it.hx = 6; it.hy = 4; }
      L.push(it);
      if (s[0] === "t6") L.push({ s: "hoop_neck", at: "t6", to: "neck", dx: 0, dy: 8 });   // 꾸벅: 머리가 내려온 만큼 후프도 아래
    });
    L.push({ s: "bump", at: "mage", to: "head", dx: -7, dy: -16, gag: "용사만 반대로 숙여 옆 사람과 머리 쿵" });
    L.forEach(function (it) { if (it.f === "mage") it.gag = "용사와 머리 쿵(웃음 포인트)"; });
    return L;
  })() }
};
_R394_PHOTOS.group_perfect = { room: { floor: 168, win: 360, winW: 60, winH: 56, winY: 26, draws: [30, 110, 290], drawY: 44, accent: "a4", garlandY: 4, sags: 3 }, items: _r394Group("perfect") };
_R394_PHOTOS.group_good = { room: _R394_PHOTOS.group_perfect.room, items: _r394Group("good") };
_R394_PHOTOS.group_miss = { room: _R394_PHOTOS.group_perfect.room, items: _r394Group("miss") };
ART_LAYOUT_R394.photos = _R394_PHOTOS;

/* 사람 하나(몸 + 머리). 반환 {neck, head, hands:[[x,y],[x,y]], top} — 화면 좌표 */
function _r394Pt(b, f, p, x, y, fl) { return [fl ? x + (b.anchor.x - p[0]) : x - b.anchor.x + p[0], y - b.anchor.y + p[1]]; }
function _r394Fig(c, it, ox, oy, draw) {
  var bid = "photo_body_" + it.f + (it.v || ""), b = SPRITES[bid], hid = "photo_head_" + it.f, h = SPRITES[hid];
  if (!b || !h) return null;
  var f = (b.anims[it.p || "stand"] || [0])[0], x = ox + it.x, y = oy + it.y, fl = !!it.flip;
  if (draw && !it.noShadow) { var sw = _R394_KIDS[it.f] ? (it.p && it.p.indexOf("sit") === 0 ? 20 : 11) : 15; _lnR(c, "N", x - sw, y - 1, sw * 2, 2); _lnR(c, "N", x - sw + 3, y + 1, sw * 2 - 6, 1); }
  if (draw) drawSprite(bid, x, y, { frame: f, flip: fl }, c);
  var nk = _r394Pt(b, f, b.neck[f], x, y, fl), hd = [nk[0] + (it.hx || 0), nk[1] + (it.hy || 0)], hf = (h.anims[it.e || "smile"] || [0])[0];
  if (draw) drawSprite(hid, hd[0], hd[1], { frame: hf, flip: !!it.hflip }, c);
  var kid = !!_R394_KIDS[it.f];
  return { neck: nk, head: hd, top: [hd[0], hd[1] + (kid ? ART_LAYOUT_R394.hatDy.kid : ART_LAYOUT_R394.hatDy.adult) - (it.f === "t4" ? 6 : 0)],
    hands: [_r394Pt(b, f, b.hands[f][0], x, y, fl), _r394Pt(b, f, b.hands[f][1], x, y, fl)],
    body: { x: x - b.anchor.x, y: y - b.anchor.y, w: b.w, h: b.h }, headBox: { x: hd[0] - h.anchor.x, y: hd[1] - h.anchor.y, w: h.w, h: h.h } };
}
/* 배치 풀이: 각 항목의 화면 자리(검사 도구도 이걸 쓴다). only = 그 번호 항목만 그림(나머지는 자리만 계산), draw=false면 그리지 않음 */
function artPhotoItemsR394(c, list, ox, oy, only, draw) {
  var figs = {}, out = [];
  list.forEach(function (it, i) {
    var dr = draw !== false && (only === undefined || only === null || only === i), rec = { i: i, it: it };
    if (it.f) { rec.fig = _r394Fig(c, it, ox, oy, dr); if (it.id) figs[it.id] = rec.fig; }
    else {
      var px = ox + (it.x || 0), py = oy + (it.y || 0);
      if (it.at) {
        var F = figs[it.at]; if (!F) { out.push(rec); return; }
        var base = it.to === "head" ? F.head : it.to === "top" ? F.top : it.to === "neck" ? F.neck : it.to === "h0" ? F.hands[0] : F.hands[1];
        px = base[0] + (it.dx || 0); py = base[1] + (it.dy || 0);
      }
      rec.x = px; rec.y = py;
      if (dr) { if (it.r) _lnR(c, it.r, px, py, it.w, it.h); else drawSprite("photo_prop_" + it.s, px, py, { flip: !!it.flip }, c); }
    }
    out.push(rec);
  });
  return out;
}

/* 준비 사진 한 장(스냅사진 틀 포함). id = "prep_p1"…"prep_p13", x,y = 틀 왼쪽 위(300×196). o: {tapes(0~4), frameOnly(더미)} */
function drawPrepPhotoR394(id, x, y, o, beat, ctx) {
  var c = _ctx(ctx), R = ART_LAYOUT_R394.roll, P = ART_LAYOUT_R394.photos[id], W = R.photo.w, H = R.photo.h; o = o || {};
  _lnR(c, "K", x + 2, y + H, W - 1, 1); _lnR(c, "K", x + W, y + 2, 1, H - 1);     // 그림자 1px(기울어진 느낌은 테이프와 그림자로)
  _lnR(c, "N", x, y, W, H); _lnR(c, "4", x + 1, y + 1, W - 2, H - 2); _lnR(c, "9", x + 1, y + 1, W - 2, 1);
  var ix = x + R.inner.dx, iy = y + R.inner.dy;
  _lnR(c, "N", ix - 1, iy - 1, R.inner.w + 2, R.inner.h + 2);
  if (!o.frameOnly && P) {
    c.save(); c.beginPath(); c.rect(ix, iy, R.inner.w, R.inner.h); c.clip();
    drawClassroomR394(c, ix, iy, R.inner.w, R.inner.h, P.room);
    artPhotoItemsR394(c, P.items, ix, iy);
    c.restore();
  } else _lnR(c, "L", ix, iy, R.inner.w, R.inner.h);
  var n = o.tapes === undefined ? 4 : o.tapes, T = [[x + 4, y + 4, -1], [x + W - 5, y + 4, 1], [x + W - 5, y + H - 5, -1], [x + 4, y + H - 5, 1]];
  for (var k = 0; k < n && k < 4; k++) _artTape(c, T[k][0], T[k][1], 14, T[k][2]);
  return { frame: { x: x, y: y, w: W + 1, h: H + 1 }, inner: { x: ix, y: iy, w: R.inner.w, h: R.inner.h } };
}

/* ---------- 앨범 펼친 면(크레딧 롤 바탕) ---------- */
function drawAlbumSpreadR394(beat, ctx) {
  var c = _ctx(ctx), R = ART_LAYOUT_R394.roll, C = R.column, F = R.fold, x, y;
  _lnR(c, "7", 0, 0, 640, 360); _lnR(c, "H", 3, 3, 634, 354);                    // 앨범 겉표지
  _lnR(c, "K", 10, 9, 620, 344); _lnR(c, "L", 12, 8, 616, 342);                  // 종이(아래 겹 종이 줄)
  _lnR(c, "N", 12, 350, 616, 1); _lnR(c, "K", 14, 352, 612, 1);
  for (y = 14; y < 346; y += 6) for (x = 16 + (y % 12 ? 0 : 3); x < 624; x += 6) {   // 종이 결(크레딧 칸 밖에만)
    if (x >= C.x - 4 && x < C.x + C.w + 4 && y >= C.y - 4 && y < C.y + C.h + 4) continue;
    if (((x * 7) ^ (y * 13)) % 5 === 0) _lnR(c, "S", x, y, 1, 1);
  }
  _lnR(c, "K", F - 6, 8, 3, 342); _lnR(c, "N", F - 3, 8, 2, 342); _lnR(c, "M", F - 1, 8, 2, 342); _lnR(c, "N", F + 1, 8, 2, 342); _lnR(c, "K", F + 3, 8, 3, 342);   // 접힌 선 x 352
  return { column: C, fold: F };
}
/* 크레딧 롤 한 화면. st: {photo:"prep_c1"|null, age:블록 시작부터 박, stack:["prep_p2","prep_p1"](가까운 것부터), hint:0|1|2(안내 없음·보통·밝게)} */
function drawCreditsRollR394(st, beat, ctx) {
  var c = _ctx(ctx), R = ART_LAYOUT_R394.roll, p = R.photo; st = st || {};
  var al = drawAlbumSpreadR394(beat, c), stack = (st.stack || []).slice(0, R.stackMax), out = { column: al.column, photo: null, stack: [], skipHint: st.hint ? R.skipHint : null };
  for (var k = stack.length - 1; k >= 0; k--) {
    var sx = p.x + R.stackStep.x * (k + 1), sy = p.y + R.stackStep.y * (k + 1);
    out.stack.push(drawPrepPhotoR394(stack[k], sx, sy, { frameOnly: true }, beat, c).frame);
  }
  if (st.photo && ART_LAYOUT_R394.photos[st.photo]) {
    var a = st.age === undefined ? 9 : Math.max(0, st.age), f = Math.min(3, Math.floor(a * 4)), tapes = 0;
    R.tapeAt.forEach(function (t) { if (a >= t) tapes++; });
    var r = drawPrepPhotoR394(st.photo, p.x, p.y + R.dropY[f], { tapes: tapes }, beat, c);
    out.photo = r.frame; out.inner = r.inner; out.dropFrame = f; out.tapes = tapes;
  }
  if (st.hint === 2) { var h = R.skipHint; _lnR(c, "9", h.x, h.y, h.w, h.h); _lnR(c, "K", h.x, h.y + h.h - 1, h.w, 1); }   // 아무 키: 안내 칸 1초 밝게(종이 흰 띠)
  return out;
}
/* 크레딧 줄 위·아래 24px을 종이색으로 흐리게(엔진이 칸 안 글자를 그린 다음 부른다. 반투명 대신 4×4 점 섞기) */
function drawCreditsFadeR394(ctx) {
  var c = _ctx(ctx), C = ART_LAYOUT_R394.roll.column, n = ART_LAYOUT_R394.roll.fade, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (var d = 0; d < n; d++) {
    var dens = 1 - d / n;
    [C.y + d, C.y + C.h - 1 - d].forEach(function (yy) {
      for (var x = C.x; x < C.x + C.w; x++) if (B[(yy & 3) * 4 + (x & 3)] / 16 < dens) _lnR(c, "L", x, yy, 1, 1);
    });
  }
  return { top: { x: C.x, y: C.y, w: C.w, h: n }, bottom: { x: C.x, y: C.y + C.h - n, w: C.w, h: n } };
}
/* 크레딧 초상 32×32: 대사창 초상을 1:1(정수 배율)로 30×30 잘라 1px 테 안에. src 없음(3막 둘) = 자리 표시만 */
function drawCreditPortraitR394(who, x, y, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_R394.portraits[who], box = { x: x, y: y, w: 32, h: 32 };
  _lnR(c, "0", x, y, 32, 32);
  if (!S || !SPRITES[S.id]) {
    _lnR(c, "K", x + 1, y + 1, 30, 30);
    for (var k = 0; k < 30; k += 4) { _lnR(c, "N", x + 1 + k, y + 1, 2, 1); _lnR(c, "N", x + 1 + k, y + 30, 2, 1); _lnR(c, "N", x + 1, y + 1 + k, 1, 2); _lnR(c, "N", x + 30, y + 1 + k, 1, 2); }
    _lnR(c, "N", x + 11, y + 8, 10, 10); _lnR(c, "N", x + 8, y + 20, 16, 9);
    box.placeholder = true; return box;
  }
  if (S.full) { drawSprite(S.id, x + SPRITES[S.id].anchor.x, y + SPRITES[S.id].anchor.y, null, c); return box; }   // 이미 32×32 크레딧 초상(이미지 팀원)
  _lnR(c, "L", x + 1, y + 1, 30, 30);
  var cv = typeof _artFrameCanvas === "function" ? _artFrameCanvas(S.id, 0) : null;
  if (cv) c.drawImage(cv, S.sx, S.sy, 30, 30, x + 1, y + 1, 30, 30);
  else { var rs = _artRows(S.id); if (rs) for (var yy = 0; yy < 30; yy++) for (var xx = 0; xx < 30; xx++) { var ch = rs.frames[0][S.sy + yy].charAt(S.sx + xx); if (ch !== ".") _lnR(c, ch, x + 1 + xx, y + 1 + yy, 1, 1); } }
  return box;
}

/* ---------- 셔터(ending_shutter) ---------- */
/* st: {phase:"guide"|"count"|"shoot"|"flash", step:0~3(사진기 틀 조임 단계), flashAge:찰칵부터 박, reduceMotion:bool} */
function _r394Brackets(c, r, arm, th) {
  var x0 = r.x, y0 = r.y, x1 = r.x + r.w, y1 = r.y + r.h;
  [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]].forEach(function (q) {
    var hx = q[2] > 0 ? q[0] : q[0] - arm, vy = q[3] > 0 ? q[1] : q[1] - arm, hy = q[3] > 0 ? q[1] : q[1] - th, vx = q[2] > 0 ? q[0] : q[0] - th;
    _lnR(c, "0", hx - 1, hy - 1, arm + 2, th + 2); _lnR(c, "0", vx - 1, vy - 1, th + 2, arm + 2);
    _lnR(c, "9", hx, hy, arm, th); _lnR(c, "9", vx, vy, th, arm);
  });
}
function drawShutterR394(st, beat, ctx) {
  var c = _ctx(ctx), S = ART_LAYOUT_R394.shutter, G = ART_LAYOUT_R394.photos.group_good; st = st || {};
  drawClassroomR394(c, 0, 0, 640, 360, { floor: 262, win: 532, winW: 72, winH: 64, winY: 52, draws: [40, 130, 452], drawY: 66, accent: "a4", garlandY: 46, sags: 3 });
  var base = G.items.map(function (it) { var o = {}; for (var k in it) o[k] = it[k]; if (o.f) { o.e = "smile"; if (o.f === "t2" || o.f === "t1") o.e = "smile"; } if (o.s === "star_hat_tilt") { o.s = "star_hat"; o.dx = 0; } return o; });
  var items = artPhotoItemsR394(c, base, S.origin.x, S.origin.y);
  var step = Math.max(0, Math.min(3, st.step || 0)), br = S.brackets[step];
  _r394Brackets(c, br, S.arm, S.thick);
  if (st.phase === "guide") { drawLabelPlate(S.guide.x, S.guide.y, S.guide.w, S.guide.h, "title", c); drawLabelPlate(S.start.x, S.start.y, S.start.w, S.start.h, "tag", c); }
  if (st.phase === "shoot") drawLabelPlate(S.count.x, S.count.y, S.count.w, S.count.h, "title", c);
  var out = { guide: st.phase === "guide" ? S.guide : null, start: st.phase === "guide" ? S.start : null, count: st.phase === "shoot" ? S.count : null, bracket: br, flash: null, people: items.filter(function (r) { return r.fig; }).map(function (r) { return r.fig.headBox; }) };
  if (st.phase === "flash") {
    var a = st.flashAge || 0, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    if (st.reduceMotion) {                                                 // 흔들림 끄기: 하얀 테두리 깜빡(번쩍임 없음)
      if (a < S.blinkBeats && Math.floor(a * 4) % 2 === 0) { var b = S.border; _lnR(c, "9", 0, 0, 640, b); _lnR(c, "9", 0, 360 - b, 640, b); _lnR(c, "9", 0, 0, b, 360); _lnR(c, "9", 640 - b, 0, b, 360); out.flash = "border"; }
    } else if (a < S.flashBeats) { _lnR(c, "9", 0, 0, 640, 360); out.flash = "full"; }
    else if (a < S.flashBeats + S.fadeBeats) {                             // 4×4 점 섞기로 걷힘(반투명 없음)
      var dens = 1 - (a - S.flashBeats) / S.fadeBeats;
      for (var y = 0; y < 360; y++) for (var x = 0; x < 640; x += 1) if (B[(y & 3) * 4 + (x & 3)] / 16 < dens) _lnR(c, "9", x, y, 1, 1);
      out.flash = "fade";
    }
  }
  return out;
}

/* ---------- 단체사진(ending_photo) ---------- */
function _r394Digits(c, s, right, y, col) {
  var x = right - (s.length * 6 - 1);
  for (var i = 0; i < s.length; i++) {
    var g = GLYPHS_5x7[s.charAt(i)];
    if (g) for (var r = 0; r < 7; r++) for (var q = 0; q < 5; q++) if (g[r].charAt(q) === "0") _lnR(c, col, x + q, y + r, 1, 1);
    x += 6;
  }
  return { x: right - (s.length * 6 - 1), y: y, w: s.length * 6 - 1, h: 7 };
}
/* result = "perfect"|"good"|"miss". st: {age: 사진이 뜬 뒤 박(내려앉기 4프레임)} */
function drawGroupPhotoR394(result, st, beat, ctx) {
  var c = _ctx(ctx), P = ART_LAYOUT_R394.photo, key = { perfect: "group_perfect", good: "group_good", miss: "group_miss" }[result] || "group_miss", D = ART_LAYOUT_R394.photos[key]; st = st || {};
  var a = st.age === undefined ? 9 : Math.max(0, st.age), f = Math.min(3, Math.floor(a * 4)), dy = P.dropY[f], x, y;
  _lnR(c, "K", 0, 0, 640, 360); _lnR(c, "L", 0, 2, 640, 356);                        // 앨범 페이지(여백)
  for (y = 8; y < 356; y += 6) for (x = 6 + (y % 12 ? 0 : 3); x < 640; x += 6) if (((x * 7) ^ (y * 13)) % 5 === 0) _lnR(c, "S", x, y, 1, 1);
  var sl = P.slot;                                                                    // 오른쪽 빈 사진 자리 모서리(왼쪽 두 귀만 보임)
  [[sl.x, sl.y, 1], [sl.x, sl.y + sl.h, -1]].forEach(function (q) { for (var r = 0; r < 12; r++) { var w = 12 - r; _lnR(c, "H", q[0], q[2] > 0 ? q[1] + r : q[1] - r - 1, w, 1); } _lnR(c, "7", q[0], q[2] > 0 ? q[1] : q[1] - 1, 12, 1); });
  _lnR(c, "K", sl.x + 3, sl.y + 14, 1, sl.h - 28);
  var R0 = P.rect, rx = R0.x, ry = R0.y + dy, I = P.inner, ix = I.x, iy = I.y + dy;
  _lnR(c, "N", rx + 2, ry + R0.h, R0.w - 1, 2); _lnR(c, "N", rx + R0.w, ry + 2, 2, R0.h - 1);   // 그림자
  _lnR(c, "o", rx, ry, R0.w, R0.h); _lnR(c, "9", rx + 1, ry + 1, R0.w - 2, R0.h - 2);            // 흰 테두리 인화 사진
  _lnR(c, "p", ix - 1, iy - 1, I.w + 2, I.h + 2);
  c.save(); c.beginPath(); c.rect(ix, iy, I.w, I.h); c.clip();
  drawClassroomR394(c, ix, iy, I.w, I.h, D.room);
  var items = artPhotoItemsR394(c, D.items, ix, iy);
  c.restore();
  var date = _r394Digits(c, P.date, P.dateRight, P.dateY + dy, "s");                        // 주황 도트 숫자(오른쪽 아래 테두리)
  var sp = [];
  if (result === "perfect") P.sparkles.forEach(function (q, i) {                            // 테두리 반짝임 3(박마다 하나씩 크게)
    var on = beat ? (beat.beatIndex % 3 === i) : i === 0;
    if (on) drawSprite("photo_prop_sparkle", q.x, q.y + dy, null, c); else { _lnR(c, "u", q.x, q.y + dy, 1, 1); }
    sp.push({ x: q.x - 3, y: q.y + dy - 3, w: 7, h: 7 });
  });
  return { photo: { x: rx, y: ry, w: R0.w, h: R0.h }, inner: { x: ix, y: iy, w: I.w, h: I.h }, date: date, hint: P.hint, sparkles: sp, dropFrame: f,
    people: items.filter(function (r) { return r.fig; }).map(function (r) { return { who: r.it.f, head: r.fig.headBox }; }) };
}

if (typeof module !== "undefined" && module.exports) {
  var _r394Exports = { ART_LAYOUT_R394: ART_LAYOUT_R394, drawClassroomR394: drawClassroomR394, drawPrepPhotoR394: drawPrepPhotoR394, drawAlbumSpreadR394: drawAlbumSpreadR394,
    drawCreditsRollR394: drawCreditsRollR394, drawCreditsFadeR394: drawCreditsFadeR394, drawCreditPortraitR394: drawCreditPortraitR394, drawShutterR394: drawShutterR394,
    drawGroupPhotoR394: drawGroupPhotoR394, artPhotoItemsR394: artPhotoItemsR394 };
  Object.keys(_r394Exports).forEach(function (k) { module.exports[k] = _r394Exports[k]; });
}

/* ======================================================================
 * 3막 몬스터 병합 연결(task#402). make_r394m_candidate.py가 1차 후보 draw(r394_candidate/draw_candidate.js c442023d…) 끝에 붙인다. 재정의 없음.
 * 그림 = sprites 병합 후보(1차 sprites + 이미지 팀원 최종 sprites_r394_monsters.js 2397000d… 23키 + 사진 판 의상 맞춤 6판).
 * ① 커튼콜 손 기준점: 새 자장가 거인·훌라후프 회오리 커튼콜 그림(ending_spider·ending_bubble)은 거미가 아니라 어른이다 → 옛 거미 다리 특례 대신
 *    이미지 팀원 hand_anchors_requested.json 값을 로드할 때 artHandsR382 결과 칸(_artHandCache)에 넣는다(함수 재정의 없음).
 * ② 3막 변신 키포즈(transform_t5/t6, 160×128, 새 ID): drawTransformFxR394m — 기존 128×96 솜판·성문 공유 ID는 덮지 않는다.
 * ③ 공격 투사체 prop_hoop_roll(t6): drawHoopRollR394m. 쓰러짐 굴림 소품(prop_pillow_roll·prop_hoop_roll)은 쓰지 않는다 — 아래 ART_LAYOUT_R394M.rollProps.
 * 시간은 t(박 진행률)·age(박)·beat만. 62색, 반투명 없음(점 섞기).
 * ==================================================================== */
var ART_LAYOUT_R394M = {
  frames: { special: 5, smirk: 6, panic: 7, t6Idle: [0, 1, 8, 9] },   // 전투 프레임 번호(이미지 팀원 pose_coverage.json): drawEnemy(layers, stage, "special"|"smirk"|"panic") — 모두 anims에 있다
  portrait: { lv1: { normal: 4, smug: 0, panic: 3 }, lv2: { normal: 5, smug: 1, panic: 2 } },   // 기존 0~2(smug·smugLv2·panicLv2) 유지 + 3~5 추가
  hands: {   // hand_anchors_requested.json(sha d3fc27d8…) — anchor 기준 손끝
    spider: { stand: { L: { x: -27, y: -27 }, R: { x: 27, y: -26 } }, bow: { L: { x: -27, y: -25 }, R: { x: 26, y: -27 } } },
    bubble: { stand: { L: { x: -30, y: -34 }, R: { x: 30, y: -33 } }, bow: { L: { x: -29, y: -33 }, R: { x: 30, y: -33 } } },
    spider_lv2: { stand: { L: { x: -28, y: -29 }, R: { x: 26, y: -30 } }, bow: { L: { x: -26, y: -24 }, R: { x: 24, y: -24 } } },
    bubble_lv2: { stand: { L: { x: -30, y: -28 }, R: { x: 18, y: -31 } }, bow: { L: { x: -24, y: -30 }, R: { x: 23, y: -30 } } }
  },
  transform: { key: { t5: ["transform_t5_lv1", "transform_t5_lv2"], t6: ["transform_t6_lv1", "transform_t6_lv2"] }, enterBeats: 1, popAt: 6, settle: [8, 8.5], puffEnd: 6.5, fromX: 700 },
  hoopThrow: { beats: 1, hop: 10 },
  /* 굴림 소품 결정: 쓰러짐(defeated, 프레임 4)에는 이미 바닥에 떨어진 베개·후프가 그려져 있다 → prop_pillow_roll·prop_hoop_roll을 쓰러짐에 겹쳐 굴리면 같은 소품이 둘 보인다.
     그래서 쓰러짐에는 굴림 소품을 쓰지 않는다(defeated 프레임만). prop_hoop_roll은 t6 공격 투사체로만 쓴다(공격 프레임 3은 본체 후프 1·2단계 2·4개라 투사체 1개를 더해 3·5개 — 겹치지 않음).
     prop_pillow_roll(_lv2)은 데이터에만 둔다(쓰는 곳 없음). 나중에 쓰러짐에서 굴리려면 defeated 프레임의 떨어진 소품 칸을 지운 새 프레임이 먼저 필요하다 */
  rollProps: { defeated: "notUsed", attackProjectile: "prop_hoop_roll(t6만)", pillowRoll: "dataOnly" }
};
(function () {   // ① 커튼콜 손 기준점(1단계 그림 = ending_spider·ending_bubble). 2단계 그림으로 바꿔 쓸 때는 artEndingStageR394m(2)
  if (typeof _artHandCache === "undefined") return;
  var H = ART_LAYOUT_R394M.hands;
  ["spider", "bubble"].forEach(function (w) { ["stand", "bow"].forEach(function (a) { _artHandCache[w + "#" + a] = JSON.parse(JSON.stringify(H[w][a])); }); });
})();
/* 커튼콜 3막 두 어른을 1단계(기본)·2단계 그림으로 — SPRITES.ending_spider·ending_bubble 자리에 _lv2를 넣고 그림·손 칸을 비운다. 엔진은 장면 들어갈 때 한 번 부른다 */
var _r394mEndingLv1 = null;
function artEndingStageR394m(stage) {
  if (!_r394mEndingLv1) _r394mEndingLv1 = { spider: SPRITES.ending_spider, bubble: SPRITES.ending_bubble };
  var lv2 = stage >= 2, H = ART_LAYOUT_R394M.hands;
  ["spider", "bubble"].forEach(function (w) {
    var id = "ending_" + w, src = lv2 ? SPRITES[id + "_lv2"] : _r394mEndingLv1[w];
    if (!src) return;
    SPRITES[id] = src;
    delete _artDecoded[id];
    for (var f = 0; f < src.frames.length; f++) delete _artCache[id + "#" + f];
    ["stand", "bow"].forEach(function (a) { _artHandCache[w + "#" + a] = JSON.parse(JSON.stringify(H[lv2 ? w + "_lv2" : w][a])); });
  });
  return lv2 ? 2 : 1;
}

/* ② 3막 변신(10박 기준, drawTransformFxAct3와 같은 박 순서). t5·t6이면 키포즈 판(transform_t*), 아니면 기존 drawTransformFxAct3.
   0~1박 a판(숨음)이 오른쪽에서 들어옴 · 1~6박 a판 흔들림(박마다 ±3→0px) + t6 색테이프 파편(fx_hoop_tape) · 6박 쾅 + 솜 퍼프 · 6~8박 b판(나옴, 4px 통통)
   · 8~8.5박 b판 → 2단계 몸(idle)으로 점 섞기 바뀜(짧게), 그 뒤 몸. 솜 퍼프는 6~6.5박만(b판을 가리지 않게). 반환 {key: "a"|"b"|"body", showName(6.5박부터 2단계 이름)} */
function drawTransformFxR394m(t, beat, ctx, opts) {
  var c = _ctx(ctx), T = ART_LAYOUT_R394M.transform, L = ART_LAYOUT; opts = opts || {};
  var k = opts.layers ? String(opts.layers[0]).split("_")[0] : "", K = T.key[k];
  if (!K || !SPRITES[K[0]] || !SPRITES[K[1]]) return typeof drawTransformFxAct3 === "function" ? drawTransformFxAct3(t, beat, c, opts) : null;
  _artTransformActive = true;
  var q = Math.max(0, Math.min(1, t || 0)) * 10, x = opts.x !== undefined ? opts.x : L.enemy.x, y = L.enemy.y, out = { key: "a", showName: q >= 6.5 };
  if (q < 6) {
    var sx = q < T.enterBeats ? Math.round(T.fromX + (x - T.fromX) * (q / T.enterBeats)) : x + (q >= 2 ? ART_TF_SHAKE[Math.floor(q - 2) % ART_TF_SHAKE.length] || 0 : 0);
    var hop = q >= 1 && (q % 1) < 0.15 ? 2 : 0;
    drawSprite(K[0], sx, y - hop, { frame: SPRITES[K[0]].anims.hide[0] }, c);
    if (k === "t6" && q >= 2 && SPRITES.fx_hoop_tape) { var ph = q % 1; if (ph < 0.5) drawSprite("fx_hoop_tape", x + (Math.floor(q) % 2 ? 34 : -34), y - 110, { frame: ph < 0.25 ? 0 : 1 }, c); }
    return out;
  }
  var bump = q < 6.25 ? 4 : (q < 6.5 ? 2 : 0), bodyP = q < T.settle[0] ? 0 : (q - T.settle[0]) / (T.settle[1] - T.settle[0]);
  out.key = bodyP >= 1 ? "body" : "b";
  if (bodyP < 1) _r394mDitherSprite(c, K[1], x, y - bump, SPRITES[K[1]].anims.emerge[0], 1 - bodyP);
  if (bodyP > 0) { var lay = opts.layers, id = lay[Math.min(lay.length - 1, 1)], s = SPRITES[id]; _r394mDitherSprite(c, id, x, y, s.anims.idle[0], bodyP); }
  if (q < T.puffEnd && SPRITES.fx_cotton_puff) { var bu = L.transform.burst; drawSprite("fx_cotton_puff", bu.x + (bu.w >> 1), bu.y + (bu.h >> 1) + 20 + Math.floor((q - 6) * 2) * 2, null, c); }
  return out;
}
var _R394M_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function _r394mDitherSprite(c, id, x, y, frame, p) {   // p(0~1) 비율 화소만 그림(반투명 없이 바뀜)
  if (p >= 1) return drawSprite(id, x, y, { frame: frame }, c);
  var s = SPRITES[id], rs = _artRows(id); if (!s || !rs || p <= 0) return false;
  var fr = rs.frames[frame], x0 = Math.round(x) - s.anchor.x, y0 = Math.round(y) - s.anchor.y;
  for (var j = 0; j < s.h; j++) for (var i = 0; i < s.w; i++) { var ch = fr[j].charAt(i); if (ch !== "." && _R394M_BAYER[((y0 + j) & 3) * 4 + ((x0 + i) & 3)] / 16 < p) _lnR(c, ch, x0 + i, y0 + j, 1, 1); }
  return true;
}

/* ③ t6 공격 투사체: 후프 하나가 적 손에서 파티 쪽으로 굴러감(1박, 작은 포물선). stage 1|2, age = 공격 시작 뒤 박(0~1), from/to = {x, y(바닥)} */
function drawHoopRollR394m(stage, age, from, to, ctx) {
  var c = _ctx(ctx), H = ART_LAYOUT_R394M.hoopThrow, id = stage >= 2 ? "prop_hoop_roll_lv2" : "prop_hoop_roll", s = SPRITES[id], a = age || 0;
  if (!s || a < 0 || a >= H.beats) return null;
  var p = a / H.beats, x = Math.round(from.x + (to.x - from.x) * p), y = Math.round(from.y + (to.y - from.y) * p - Math.sin(Math.PI * Math.min(1, p * 2)) * H.hop);
  drawSprite(id, x, y, { frame: s.anims.roll[Math.floor(a * 8) % s.anims.roll.length] }, c);
  return { x: x - s.anchor.x, y: y - s.anchor.y, w: s.w, h: s.h };
}

if (typeof module !== "undefined" && module.exports) {
  var _r394mExports = { ART_LAYOUT_R394M: ART_LAYOUT_R394M, artEndingStageR394m: artEndingStageR394m, drawTransformFxR394m: drawTransformFxR394m, drawHoopRollR394m: drawHoopRollR394m };
  Object.keys(_r394mExports).forEach(function (k) { module.exports[k] = _r394mExports[k]; });
}

/* ======================================================================
 * 2차분 그림(task#401 = 아트팀장 TASK#394 2차분). 근거: docs/구체화/아트·사운드 요청서 — 사용자 결정 반영.md 3·4·5·6장.
 * make_r394b_candidate.py가 1차 후보 draw(r394_candidate/draw_candidate.js) 끝에 이 파일을 붙인다. 원본·1차 함수 재정의 없음.
 * 그림 판(smirk_*·status_eyes_*·icon_*·status_paper_star·cheer_*·boss_plate_crown)은 sprites 2차 후보(1차 sprites 뒤 sprites_r394b_add.js)에 있다.
 * 시간은 beat와 엔진이 넘기는 나이(박)·진행률만. 화면 글자 없음. 62색 문자만 — 반투명 대신 4×4 점 섞기.
 * ==================================================================== */
var ART_LAYOUT_R394B = {
  statusNote: { sleep: { fill: "j", motif: "9" }, dizzy: { fill: "s", motif: "9", edge: "r" }, border: "e", ink: "0" },   // 적 노트와 같은 뾰족 별 마스크·크기, 테두리 = 적 노트와 같은 빨강 e
  veil: { color: "U", keep: 11 },                     // 졸음 70% 불투명 = 노트 화소 16칸 중 5칸(31%)을 레인 바탕색 U로 덮음(4×4 점 섞기)
  waves: { n: 3, beats: 4, rise: 12, w: 9 },          // 판 위쪽 테두리에서 오르는 물결 곡선 3개(글자 아님)
  dizzy: { rx: 9, ry: 3, dy: -4, turnBeats: 2, popBeats: 0.5 },
  statusIcon: { dx: 4, dy: 1, w: 12, h: 12, burstBeats: 0.6 },   // 체력 막대 오른쪽(ART_LAYOUT.hpParty 끝 + 4)
  healerIcon: { w: 12, h: 12, dy: 13, fadeSec: 0.2 },             // 힐러 레인 머리(지금 노드 아이콘 자리 iy + 13 가운데)
  cheer: { arc: 26, n: 3, beats: 1 },
  smirkBase: { t1: 1, t2: 1, t3: 1, t4: 1, boss: 1 },             // 이 판으로 몰래 웃음을 그리는 몬스터(t5·t6은 이미지 팀원 그림의 anims.smirk)
  bossCrown: { dy: -5 }
};
var _R394B_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function _r394bDither(x, y, p) { return _R394B_BAYER[(y & 3) * 4 + (x & 3)] / 16 < p; }
/* 점 섞기 붓: 1px 칠 호출을 p(0~1) 비율 화소에만 보낸다 — 반투명 없이 서서히 바뀌기(아이콘 바뀜·걷힘) */
function _r394bDitherCtx(c, p) {
  return { set fillStyle(v) { c.fillStyle = v; }, get fillStyle() { return c.fillStyle; },
    fillRect: function (x, y, w, h) { for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) if (_r394bDither(xx, yy, p)) c.fillRect(xx, yy, 1, 1); },
    save: function () { c.save(); }, restore: function () { c.restore(); }, translate: function (a, b) { c.translate(a, b); }, scale: function (a, b) { c.scale(a, b); },
    beginPath: function () { c.beginPath(); }, rect: function (a, b, w, h) { c.rect(a, b, w, h); }, clip: function () { c.clip(); },
    drawImage: function (cv, a, b) { var d = cv.getContext && cv.getContext("2d"); if (!d) return; var im = d.getImageData(0, 0, cv.width, cv.height).data;   // 오프스크린 프레임도 점 섞기
      for (var yy = 0; yy < cv.height; yy++) for (var xx = 0; xx < cv.width; xx++) { var k = (yy * cv.width + xx) * 4; if (!im[k + 3] || !_r394bDither(a + xx, b + yy, p)) continue; c.fillStyle = "rgb(" + im[k] + "," + im[k + 1] + "," + im[k + 2] + ")"; c.fillRect(a + xx, b + yy, 1, 1); } } };
}
function _r394bSprite(c, id, x, y, p, frame) {   // 그림을 p 비율로(점 섞기) 그림. p ≥ 1이면 보통
  if (p >= 1) return drawSprite(id, x, y, { frame: frame || 0 }, c);
  var s = SPRITES[id], rs = _artRows(id); if (!s || !rs || p <= 0) return false;
  var fr = rs.frames[frame || 0], x0 = Math.round(x) - s.anchor.x, y0 = Math.round(y) - s.anchor.y;
  for (var j = 0; j < s.h; j++) for (var i = 0; i < s.w; i++) { var ch = fr[j].charAt(i); if (ch !== "." && _r394bDither(x0 + i, y0 + j, p)) _lnR(c, ch, x0 + i, y0 + j, 1, 1); }
  return true;
}

/* ---------- 3장: 특수 노트(적 레인) ---------- */
/* kind = "sleep"(남색 + 흰 초승달) | "dizzy"(주황 + 흰 소용돌이). drawLaneNode('enemy')와 같은 뾰족 별 마스크·반지름(7, small이면 5)·바깥 윤곽. 반환 = 칠한 상자 */
function drawStatusNoteR394b(kind, x, y, state, ctx, opts) {
  var c = _ctx(ctx), S = ART_LAYOUT_R394B.statusNote, K = S[kind] || S.sleep, r = 7 - (opts && opts.small ? 2 : 0);
  var m = _artNodeMask("enemy", r), n = 2 * r + 1, x0 = Math.round(x) - r, y0 = Math.round(y) - r, i, j;
  function In(ii, jj) { return jj >= 0 && jj < n && ii >= 0 && ii < n && m[jj][ii]; }
  for (j = -1; j <= n; j++) for (i = -1; i <= n; i++) if (!In(i, j) && (In(i - 1, j) || In(i + 1, j) || In(i, j - 1) || In(i, j + 1))) _lnR(c, S.ink, x0 + i, y0 + j, 1, 1);
  var preview = state === "preview";
  for (j = 0; j < n; j++) for (i = 0; i < n; i++) {
    if (!In(i, j)) continue;
    var edge = !In(i - 1, j) || !In(i + 1, j) || !In(i, j - 1) || !In(i, j + 1), dx = i - r, dy = j - r;
    if (edge) { _lnR(c, S.border, x0 + i, y0 + j, 1, 1); continue; }
    if (preview) { var inner = !In(i - 2, j) || !In(i + 2, j) || !In(i, j - 2) || !In(i, j + 2); if (inner) _lnR(c, K.fill, x0 + i, y0 + j, 1, 1); continue; }
    var col = K.fill, rr = r - 2;
    if (kind === "dizzy") {                                   // 흰 소용돌이: 바깥 고리(오른쪽 위가 열림) + 안 고리(왼쪽 아래가 열림) + 가운데 점 — 글자 모양 아님
      var d = Math.sqrt(dx * dx + dy * dy);
      var sw = function (ax, ay) { var dd = Math.sqrt(ax * ax + ay * ay); return (Math.abs(dd - 3.6) < 0.62 && !(ax > 0 && ay < 0)) || (Math.abs(dd - 1.6) < 0.6 && !(ax < 0 && ay > 0)) || (ax === 0 && ay === 0) || (ax === 1 && ay === -3) || (ax === 2 && ay === -3); };
      if (sw(dx, dy)) col = K.motif; else if (sw(dx + 1, dy) || sw(dx - 1, dy) || sw(dx, dy + 1) || sw(dx, dy - 1)) col = K.edge || K.fill;
    } else {                                                  // 흰 초승달: 큰 원 − 오른쪽 위로 비낀 원
      var d1 = dx * dx + dy * dy, d2 = (dx - 2) * (dx - 2) + (dy + 1) * (dy + 1);
      if (d1 <= rr * rr && d2 > (rr - 1) * (rr - 1)) col = K.motif;
    }
    _lnR(c, col, x0 + i, y0 + j, 1, 1);
  }
  return { x: x0 - 1, y: y0 - 1, w: n + 2, h: n + 2 };
}
/* (참고) 빙글빙글 노트의 흰 소용돌이는 주황 바탕과 대비가 낮아 1배 판독을 위해 둘레 1px를 진한 주황 r로 감싼다 — drawStatusNoteR394b 안에서 처리 */

/* ---------- 3장: 졸음 — 노트 70% 불투명(점 섞기), 판 위쪽 물결 곡선 3개 ---------- */
/* 노트 하나를 그린 바로 뒤 부른다. owner·반지름은 drawLaneNode와 같다. 노트 화소(윤곽 포함) 16칸 중 5칸을 레인 바탕색으로 덮는다 */
function artNoteVeilR394b(owner, x, y, ctx, opts) {
  var c = _ctx(ctx), V = ART_LAYOUT_R394B.veil, o = ART_NODE[owner] ? owner : "hero", r = (o === "enemy" ? 7 : 6) - (opts && opts.small ? 2 : 0);
  var m = _artNodeMask(o, r), n = 2 * r + 1, x0 = Math.round(x) - r, y0 = Math.round(y) - r, i, j, cnt = 0;
  function In(ii, jj) { return jj >= 0 && jj < n && ii >= 0 && ii < n && m[jj][ii]; }
  for (j = -1; j <= n; j++) for (i = -1; i <= n; i++) {
    if (!(In(i, j) || In(i - 1, j) || In(i + 1, j) || In(i, j - 1) || In(i, j + 1))) continue;
    var px = x0 + i, py = y0 + j;
    if (_R394B_BAYER[(py & 3) * 4 + (px & 3)] >= V.keep) { _lnR(c, V.color, px, py, 1, 1); cnt++; }
  }
  return cnt;
}
/* 판 위쪽 테두리에서 천천히 오르는 'zzz 모양' 물결 곡선 3개(글자 아님). L = drawLanePanelMulti/artLaneLayout 반환 */
function drawSleepWavesR394b(L, beat, ctx) {
  var c = _ctx(ctx), W = ART_LAYOUT_R394B.waves, out = [];
  if (!L) return out;
  var pos = beat ? (beat.beatIndex + (beat.beatPhase || 0)) : 0;
  for (var k = 0; k < W.n; k++) {
    var ph = ((pos / W.beats) + k / W.n) % 1, x = Math.round(L.x + 6 + (L.w - 6 - W.w - 6) * (k + 0.5) / W.n) + (Math.floor(pos * 2 + k) % 2), y = Math.round(L.y + 9 - ph * W.rise);
    var dens = ph < 0.7 ? 1 : 1 - (ph - 0.7) / 0.3, size = k % 3;          // 오를수록 점 섞기로 옅어짐
    var pts = [[0, 2], [1, 1], [2, 0], [3, 0], [4, 1], [5, 2], [6, 2], [7, 1], [8, 0]].slice(0, 7 + (k % 2) * 2);   // 물결 한 줄(9칸) — 진한 테두리 + 흰 선
    pts.forEach(function (p) { var px = x + p[0], py = y + p[1]; if (_r394bDither(px, py, dens)) { _lnR(c, "0", px, py - 1, 1, 3); } });
    pts.forEach(function (p) { var px = x + p[0], py = y + p[1]; if (py >= 0 && _r394bDither(px, py, dens)) _lnR(c, "9", px, py, 1, 1); });
    out.push({ x: x, y: y, w: pts.length, h: 4 });
  }
  return out;
}

/* ---------- 3장: 빙글빙글 — 세 아이 머리 위 종이 별 3개 ---------- */
/* heads = [{x, y}](머리 꼭대기), opts.popAge = 풀린 뒤 박(0~0.5 별이 튀어 사라짐) */
function drawDizzyStarsR394b(heads, beat, ctx, opts) {
  var c = _ctx(ctx), D = ART_LAYOUT_R394B.dizzy, pos = beat ? (beat.beatIndex + (beat.beatPhase || 0)) : 0, out = []; opts = opts || {};
  var pop = opts.popAge === undefined ? -1 : opts.popAge;
  if (pop >= D.popBeats) return out;
  (heads || []).forEach(function (h) {
    for (var k = 0; k < 3; k++) {
      var a = 2 * Math.PI * (pos / D.turnBeats + k / 3), sx = h.x + Math.round(Math.cos(a) * D.rx), sy = h.y + D.dy + Math.round(Math.sin(a) * D.ry);
      if (pop >= 0) { var q = pop / D.popBeats; sx = h.x + Math.round(Math.cos(a) * (D.rx + 14 * q)); sy = h.y + D.dy + Math.round(Math.sin(a) * D.ry - 10 * q); if (!_r394bDither(sx, sy, 1 - q)) continue; }
      drawSprite("status_paper_star", sx, sy, null, c); out.push({ x: sx - 3, y: sy - 3, w: 7, h: 7 });
    }
  });
  return out;
}

/* ---------- 3장: 체력 막대 오른쪽 12×12 아이콘 + 풀릴 때 흰 빛 터짐 ---------- */
/* kind = "sleep"|"dizzy". opts {x, y(왼쪽 위, 생략하면 hpParty 오른쪽), clearAge: 풀린 뒤 박} */
function drawStatusIconR394b(kind, beat, ctx, opts) {
  var c = _ctx(ctx), I = ART_LAYOUT_R394B.statusIcon, hp = ART_LAYOUT.hpParty; opts = opts || {};
  var x = opts.x !== undefined ? opts.x : hp.x + hp.w + I.dx, y = opts.y !== undefined ? opts.y : hp.y + I.dy, id = kind === "dizzy" ? "icon_status_dizzy" : "icon_status_sleep";
  var box = { x: x, y: y, w: I.w, h: I.h }, a = opts.clearAge;
  if (a === undefined || a < 0) { drawSprite(id, x, y, null, c); return box; }
  if (a >= I.burstBeats) return null;
  var q = a / I.burstBeats, cx = x + 6, cy = y + 6;
  if (q < 0.25) { _r394bSprite(c, id, x, y, 1 - q * 2); _lnR(c, "9", cx - 3, cy - 3, 6, 6); }         // 하얗게 질림
  var r = Math.round(4 + q * 9), len = q < 0.6 ? 3 : 2;                                                  // 흰 빛살 8개가 퍼짐
  [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]].forEach(function (d, k) {
    for (var t = 0; t < len; t++) { var px = Math.round(cx + d[0] * (r + t)), py = Math.round(cy + d[1] * (r + t)); if (_r394bDither(px, py, 1 - q * 0.6)) _lnR(c, k < 4 ? "9" : "u", px, py, 1, 1); }
  });
  if (q < 0.5) _lnR(c, "9", cx - 1, cy - 1, 2, 2);
  return { x: cx - 16, y: cy - 16, w: 32, h: 32 };
}

/* ---------- 3장: 아이 표정 조각(졸린 눈꺼풀·빙글 눈) — drawHero/drawMage/drawHealer 바로 뒤에 같은 x, y, pose로 부른다. 위기 얼굴 위에 얹힌다 ---------- */
/* char = "hero"|"mage"|"healer", kind = "sleep"|"dizzy". 몸 그림·포즈는 그 아이 그리기 함수와 같은 표(ART_*_ANIMS)로 고르고, 얼굴 칸(faceBox)이 없는 포즈면 그리지 않는다 */
function drawStatusFaceR394b(char, kind, x, y, pose, ctx, opts) {
  var c = _ctx(ctx), id = "status_eyes_" + char + "_" + (kind === "dizzy" ? "dizzy" : "sleep"); opts = opts || {};
  var T = char === "mage" ? ART_MAGE_ANIMS : char === "healer" ? ART_HEALER_ANIMS : ART_HERO_ANIMS;
  var na = T[pose] || T.idle, ns = SPRITES[na[0]];
  if (ns && ns.anims && !ns.anims[na[1]]) { na = T.idle; ns = SPRITES[na[0]]; }
  if (!SPRITES[id] || !ns || !ns.faceBox) return false;
  var off = artFaceOffset(na[0], na[1]);
  if (!off) return false;
  var cv = _artFrameCanvas(id, 0);
  c.save();
  if (opts.flip) { c.translate(x - off.dx, y + off.dy); c.scale(-1, 1); _artBlit(c, cv, id, 0, 0, 0); }
  else _artBlit(c, cv, id, 0, x + off.dx, y + off.dy);
  c.restore();
  return { x: x + off.dx, y: y + off.dy, w: SPRITES[id].w, h: SPRITES[id].h };
}

/* ---------- 4장: 힐러 레인 머리 예고 아이콘 12×12 ---------- */
/* intent = "heal"|"cheer"|"clear", prev = 바로 전 아이콘, t = 바뀐 뒤 진행(0~1, 0.2초 = 1). 점 섞기로 서서히 바뀐다. (cx, cy) = 레인 머리 아이콘 가운데 */
var R394B_HEALER_ICON = { heal: "icon_healer_leaf", cheer: "icon_healer_cheer", clear: "icon_healer_clear" };
function drawHealerIntentIconR394b(intent, prev, t, cx, cy, ctx) {
  var c = _ctx(ctx), id = R394B_HEALER_ICON[intent] || R394B_HEALER_ICON.heal, pid = prev && R394B_HEALER_ICON[prev], x = Math.round(cx) - 6, y = Math.round(cy) - 6, p = t === undefined ? 1 : Math.max(0, Math.min(1, t));
  if (pid && pid !== id && p < 1) _r394bSprite(c, pid, x, y, 1 - p);
  _r394bSprite(c, id, x, y, p);
  return { x: x, y: y, w: 12, h: 12, icon: id };
}
/* 응원: 하늘색 반짝이가 힐러에서 용사·법사에게 날아감. from/targets = {x, y}, age = 박(0~1) */
function drawCheerFxR394b(from, targets, age, beat, ctx) {
  var c = _ctx(ctx), C = ART_LAYOUT_R394B.cheer, a = age || 0, out = [];
  if (a < 0 || a >= C.beats) return out;
  var q = a / C.beats;
  (targets || []).forEach(function (to) {
    for (var k = 0; k < C.n; k++) {
      var s = Math.max(0, Math.min(1, q * 1.25 - k * 0.12)); if (s <= 0 || s >= 1) continue;
      var px = Math.round(from.x + (to.x - from.x) * s), py = Math.round(from.y + (to.y - from.y) * s - Math.sin(Math.PI * s) * C.arc - k * 2);
      drawSprite("cheer_sparkle", px, py, null, c); out.push({ x: px - 2, y: py - 2, w: 5, h: 5 });
    }
    if (q > 0.8) { drawSprite("cheer_mark", to.x, to.y, null, c); }          // 도착 반짝
  });
  return out;
}
/* 다음 피해 숫자 옆 작은 하늘색 별(7×7). (x, y) = 별 가운데 */
function drawCheerMarkR394b(x, y, ctx) { drawSprite("cheer_mark", x, y, null, _ctx(ctx)); return { x: x - 3, y: y - 3, w: 7, h: 7 }; }

/* ---------- 5장: 몰래 웃음 1프레임 ---------- */
/* drawEnemy와 같은 인자. t1~t4·boss = idle 0프레임 + 얼굴 조각(smirk_<id>), 그림에 anims.smirk가 있으면(이미지 팀원 t5·t6) 그것. 반환 = 몰래 웃음으로 그렸는지 */
function drawEnemySmirkR394b(layers, stage, beat, opts, ctx) {
  var c = _ctx(ctx), L = ART_LAYOUT; opts = opts || {};
  var full = (layers || []).filter(function (id) { return SPRITES[id] && SPRITES[id].anims; });
  if (!full.length) return false;
  var id = full[Math.min(full.length - 1, stage >= 2 ? 1 : 0)], s = SPRITES[id];   // drawEnemy와 같은 고르기(얼굴 조각이 그 그림과 맞게)
  if (s.anims.smirk) { drawEnemy(layers, stage, "smirk", beat, opts, c); return true; }
  if (!SPRITES["smirk_" + id]) return false;
  var b0 = { beatIndex: 0, barIndex: 0, beatPhase: beat ? beat.beatPhase : 0, paused: beat ? beat.paused : false };   // idle 0프레임(얼굴 조각과 같은 그림)
  drawEnemy(layers, stage, "idle", b0, opts, c);
  var x = opts.x !== undefined ? opts.x : L.enemy.x, y = opts.y !== undefined ? opts.y : L.enemy.y;
  var sp = SPRITES["smirk_" + id]; drawSprite("smirk_" + id, x + sp.off[0], y + sp.off[1], { alpha: opts.alpha }, c);   // 얼굴 조각 왼쪽 위 = 몸 anchor + off
  return true;
}

/* ---------- 6장: 마왕 이름판(판 + 단계 왕관 배지). 글자는 엔진 DOM(enemy_boss_lv1~3) ---------- */
function drawBossNamePlateR394b(stage, box, ctx) {
  var c = _ctx(ctx), b = box || ART_LAYOUT.plates.enemyName, st = Math.max(1, Math.min(3, stage || 1));
  var p = drawLabelPlate(b.x, b.y, b.w, b.h, "name", c);
  drawSprite("boss_plate_crown", b.x + (b.w >> 1) - 6, b.y + ART_LAYOUT_R394B.bossCrown.dy + 5, { frame: st - 1 }, c);
  return p;
}

if (typeof module !== "undefined" && module.exports) {
  var _r394bExports = { ART_LAYOUT_R394B: ART_LAYOUT_R394B, drawStatusNoteR394b: drawStatusNoteR394b, artNoteVeilR394b: artNoteVeilR394b, drawSleepWavesR394b: drawSleepWavesR394b,
    drawDizzyStarsR394b: drawDizzyStarsR394b, drawStatusIconR394b: drawStatusIconR394b, drawStatusFaceR394b: drawStatusFaceR394b, drawHealerIntentIconR394b: drawHealerIntentIconR394b,
    drawCheerFxR394b: drawCheerFxR394b, drawCheerMarkR394b: drawCheerMarkR394b, drawEnemySmirkR394b: drawEnemySmirkR394b, drawBossNamePlateR394b: drawBossNamePlateR394b };
  Object.keys(_r394bExports).forEach(function (k) { module.exports[k] = _r394bExports[k]; });
}

/* ======================================================================
 * 특수 노트 판독성(task#404). make_r394c_candidate.py가 동결 원본 draw.js(f5fbd987…) 끝에 붙인다. 재정의 없음.
 * 졸음 별 = 남색 j 그대로 + 두꺼운 흰 초승달(대안 A), 빙글 별 = 주황 s 그대로 + 2px 흰 나선(둘레 진한 주황 r) + 몸 밖 가시 끝 흰색.
 * 그림은 sprites 후보의 note_status_sleep·note_status_dizzy(17×17, 적 노트와 같은 마스크·테두리 e·윤곽). 보통 노트(normal)만 이 판, 미리 보기(preview)·작은 노트(small)는 기존 drawStatusNoteR394b.
 * ==================================================================== */
function drawStatusNoteR394c(kind, x, y, state, ctx, opts) {
  var c = _ctx(ctx), id = "note_status_" + (kind === "dizzy" ? "dizzy" : "sleep");
  if (state === "preview" || (opts && opts.small) || !SPRITES[id]) return drawStatusNoteR394b(kind, x, y, state, c, opts);
  drawSprite(id, Math.round(x), Math.round(y), null, c);
  return { x: Math.round(x) - 8, y: Math.round(y) - 8, w: 17, h: 17 };
}
if (typeof module !== "undefined" && module.exports) module.exports.drawStatusNoteR394c = drawStatusNoteR394c;
