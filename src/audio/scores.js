/* game/src/audio/scores.js
 * BGM 악보 데이터(박 단위 격자). 일반 브라우저 스크립트. globalThis.AUDIO.scores 로 노출한다.
 * 2단계(관문 B 병합): 110 BPM, 박마다 킥 1개. task#315: 마디별 화음 chords·chordSplit, AUDIO.chordTone, 막별 편성 layers.
 * [2막 작업 사본 — game/src/audio/dev/wip/scores_act2.js, task#321] 2막 곡 3개 추가(115 BPM): battle2, battle2_crisis, ingame2.
 *   1막 4곡(title·battle1·battle1_crisis·ingame)은 원본과 한 글자도 다르지 않다. 원본 교체는 아트팀장만 한다.
 * [후보 사본 — game/src/audio/dev/wip/scores_candidate.js, task#336] 전투곡 4개에 guard(적 레인 악기 음높이 칸표) 필드, AUDIO.guardTone 추가.
 *   원본(73e2f030…)에 덧붙이기만 했다. events·chords·layers 는 그대로.
 * [후보 사본 — game/src/audio/dev/wip/scores_candidate.js, task#350] 전투곡 4개에 enemyLine(적별 막기 선율 = 곡 화음을 따르는 대선율), AUDIO.enemyTone 추가,
 *   그리고 전투곡 4개 BGM 리드(track 'lead') vel ×0.7(레이어 자리 — 아래 LEAD_ROOM). 그 밖 events·chords·layers·guard 는 원본(d5ceb66e…)과 같다. 교체는 아트팀장만.
 *
 * scores[trackId] = { bpm, bars, loop:true, sections:{A:[시작박,끝박],...},
 *                     chords:[[MIDI...] × bars], chordSplit:{마디:[{step, notes:[MIDI]}]},
 *                     layers:{act1, act2, act3}, events:[{beat, synth, note, dur, vel, track}] }
 *  - beat: 4분음 단위(0.5 = 8분음). dur: 박 단위. note: MIDI. vel: 0~1.
 *  - track('lead'|'pad'|'bass'|'drums')은 엔진이 트랙을 켜고 끌 때 쓰는 추가 정보다(없어도 재생 가능).
 *  - chords[마디] = 그 마디 첫 박의 화음 구성음(근음 위치, 근음 C4~B4, 길이 = bars).
 *    마디 중간에 화음이 바뀌는 마디만 chordSplit[마디] = [{step: 바뀌는 칸, notes}] (그 칸부터 마디 끝까지).
 *  - 루프 규칙: 곡 위치 마디가 bars 를 넘으면 bar % bars(음수도 0~bars-1 로 감음). chordTone 이 이 규칙을 쓴다.
 *  - step = 마디 안 8분음 칸 0~7 (data/act1.js tempo.gridPerBar 8 과 같음, CHORD_STEPS_PER_BAR).
 *
 * 메인 모티브(2마디, 직접 만든 진행): 「솔도 미- 레도 솔- | 라솔 미도 레-- 쉼」
 * 모든 곡의 1~2마디에 같은 리듬·음정으로 넣는다(조옮김·단조화만 다름).
 */
(function () {
  'use strict';

  var AUDIO = (globalThis.AUDIO = globalThis.AUDIO || {});

  // ---------- 음이름 -> MIDI ----------
  var PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(name) {
    var m = /^([A-G])(b|#)?(-?\d)$/.exec(name);
    if (!m) throw new Error('scores: 음이름 오류 ' + name);
    return 12 * (+m[3] + 1) + PC[m[1]] + (m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0);
  }

  // ---------- 화음 ----------
  var CH = {
    C: ['C4', 'E4', 'G4'], Dm: ['D4', 'F4', 'A4'], Em: ['E4', 'G4', 'B4'], F: ['F4', 'A4', 'C5'],
    G: ['G4', 'B4', 'D5'], Am: ['A4', 'C5', 'E5'], Bb: ['Bb4', 'D5', 'F5'], Gm: ['G4', 'Bb4', 'D5'],
    Cm: ['C4', 'Eb4', 'G4'], Ab: ['Ab4', 'C5', 'Eb5'], Fm: ['F4', 'Ab4', 'C5'],
    // 2막(D장조·A장조)
    D: ['D4', 'F#4', 'A4'], Bm: ['B4', 'D5', 'F#5'], A: ['A4', 'C#5', 'E5'], E: ['E4', 'G#4', 'B4'], 'F#m': ['F#4', 'A4', 'C#5']
  };
  function chordNotes(sym) {
    if (!CH[sym]) throw new Error('scores: 화음 오류 ' + sym);
    return CH[sym].map(midi);
  }
  // prog: 마디별 화음 기호. 'F|G' 는 마디 앞 2박 F, 뒤 2박 G.
  // 반환: { chords: 마디별 MIDI 배열, chordSplit: {마디: [{step, notes}]} } (마디 = startBar 부터)
  var CHORD_STEPS_PER_BAR = 8;
  function barChords(startBar, prog, into) {
    into = into || { chords: [], chordSplit: {} };
    prog.forEach(function (p, i) {
      var parts = p.split('|'), bar = startBar + i;
      into.chords[bar] = chordNotes(parts[0]);
      if (parts.length > 1) {
        into.chordSplit[bar] = parts.slice(1).map(function (sym, j) {
          return { step: (j + 1) * CHORD_STEPS_PER_BAR / parts.length, notes: chordNotes(sym) };
        });
      }
    });
    return into;
  }
  function withChords(sc, ch) { sc.chords = ch.chords; sc.chordSplit = ch.chordSplit; return sc; }

  // ---------- 멜로디: 마디 문자열 'G4/.5 C5/.5 E5/1 r/.5' ----------
  function melody(startBar, barStrs, synth, vel, track, transpose) {
    var out = [];
    barStrs.forEach(function (str, i) {
      var pos = 0;
      str.trim().split(/\s+/).forEach(function (tok) {
        var p = tok.split('/'), d = +p[1];
        if (!(d > 0)) throw new Error('scores: 길이 오류 ' + tok);
        if (p[0] !== 'r') {
          out.push({ beat: (startBar + i) * 4 + pos, synth: synth, note: midi(p[0]) + (transpose || 0), dur: d, vel: vel, track: track });
        }
        pos += d;
      });
      if (Math.abs(pos - 4) > 1e-9) throw new Error('scores: 마디 길이 ' + pos + '박 (' + (startBar + i + 1) + '마디: ' + str + ')');
    });
    return out;
  }

  // ---------- 베이스: 마디별 화음의 근음(옥타브 2) ----------
  // pattern: 'half'(근음·5도 2분음) | 'quarter'(근-근-5-근) | 'eighth'(근음·옥타브 8분음 교대)
  function bassLine(startBar, prog, pattern, vel) {
    var out = [];
    prog.forEach(function (p, i) {
      var parts = p.split('|'), len = 4 / parts.length;
      parts.forEach(function (sym, j) {
        var root = chordNotes(sym)[0] - 24, fifth = chordNotes(sym)[2] - 24;
        var b0 = (startBar + i) * 4 + j * len;
        var seq;
        if (pattern === 'half') seq = [[0, root, 2], [2, fifth, 2]];
        else if (pattern === 'quarter') seq = [[0, root, 1], [1, root, 1], [2, fifth, 1], [3, root, 1]];
        else seq = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5].map(function (t, k) { return [t, k % 2 ? root + 12 : root, 0.5]; });
        seq.forEach(function (s) {
          if (s[0] < len) out.push({ beat: b0 + s[0], synth: 'inst_bass', note: s[1], dur: Math.min(s[2], len - s[0]) * 0.9, vel: vel, track: 'bass' });
        });
      });
    });
    return out;
  }

  // ---------- 패드: 화음의 3음·5음 2성부, 화음 길이만큼 ----------
  function padLine(startBar, prog, vel) {
    var out = [];
    prog.forEach(function (p, i) {
      var parts = p.split('|'), len = 4 / parts.length;
      parts.forEach(function (sym, j) {
        var n = chordNotes(sym), b0 = (startBar + i) * 4 + j * len;
        out.push({ beat: b0, synth: 'inst_pad', note: n[1], dur: len, vel: vel, track: 'pad' });
        out.push({ beat: b0, synth: 'inst_pad', note: n[2], dur: len, vel: vel * 0.85, track: 'pad' });
      });
    });
    return out;
  }

  // ---------- 드럼: 마디 안 박 위치 목록 ----------
  function drums(startBar, nBars, pat) {
    var out = [];
    for (var b = 0; b < nBars; b++) {
      ['kick', 'snare', 'hat'].forEach(function (k) {
        if (!pat[k]) return;
        pat[k].forEach(function (t) {
          out.push({ beat: (startBar + b) * 4 + t, synth: 'inst_' + k, note: 0, dur: 0.25, vel: pat[k + 'Vel'], track: 'drums' });
        });
      });
    }
    return out;
  }

  var EIGHTHS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];
  function sortEvents(ev) {
    return ev.sort(function (a, b) { return a.beat - b.beat || (a.track < b.track ? -1 : 1); });
  }

  // ---------- 메인 모티브(C장조 기준 2마디) ----------
  var MOTIF = ['G4/.5 C5/.5 E5/1 D5/.5 C5/.5 G5/1', 'A5/.5 G5/.5 E5/.5 C5/.5 D5/1.5 r/.5'];
  var MOTIF_MINOR = ['G4/.5 C5/.5 Eb5/1 D5/.5 C5/.5 G5/1', 'Ab5/.5 G5/.5 Eb5/.5 C5/.5 D5/1.5 r/.5'];

  // ---------- 2단계 템포(task #292) ----------
  // 판정 장면 곡(title, battle1, battle1_crisis, ingame)은 모두 110 BPM 고정. 1박 = 60/110 ≈ 0.545초.
  // 계획만(아직 곡 없음): 원장님 전투곡은 130 BPM(1박 ≈ 0.462초)으로 따로 만든다 — 이 파일에는 넣지 않는다.
  var BPM = 110;

  // 박마다 킥 1개: 0박 ~ 마지막 박(bars*4-1)까지 정박마다 inst_kick 하나.
  // 이미 있는 정박 킥과 겹치면 합친다(같은 박에 둘 이상이면 vel 큰 것 하나만). 루프 경계(bars*4 = 다음 회차 0박)에는 넣지 않아 중복이 없다.
  // 새로 넣는 킥의 세기는 같은 마디에 원래 있던 킥과 같게(마디에 없으면 곡 안 원래 킥의 최댓값).
  function kickEveryBeat(sc) {
    var total = sc.bars * 4, byBeat = {}, rest = [], maxVel = 0;
    sc.events.forEach(function (e) {
      if (e.synth !== 'inst_kick') { rest.push(e); return; }
      maxVel = Math.max(maxVel, e.vel);
      var k = e.beat;
      if (k !== Math.floor(k) || k < 0 || k >= total) return;     // 정박이 아닌 킥·범위 밖 킥은 두지 않는다
      if (!byBeat[k] || e.vel > byBeat[k].vel) byBeat[k] = e;
    });
    var kicks = [];
    for (var b = 0; b < total; b++) {
      if (byBeat[b]) { kicks.push(byBeat[b]); continue; }
      var bar0 = b - (b % 4), v = 0;
      for (var j = bar0; j < bar0 + 4; j++) if (byBeat[j]) v = Math.max(v, byBeat[j].vel);
      kicks.push({ beat: b, synth: 'inst_kick', note: 0, dur: 0.25, vel: v || maxVel || 0.7, track: 'drums' });
    }
    sc.events = sortEvents(rest.concat(kicks));
    return sc;
  }

  var scores = {};

  // ===== 1) title 「모험의 시작」 : 8마디, C장조, 리코더풍 리드로 모티브 소개 =====
  (function () {
    var prog = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F|G', 'C'];
    var lead = MOTIF.concat([
      'A4/.5 C5/.5 F5/1 E5/.5 D5/.5 C5/1',
      'D5/.5 E5/.5 F5/.5 G5/.5 B4/1.5 r/.5',
      MOTIF[0],
      'A5/.5 G5/.5 E5/.5 G5/.5 C6/1.5 r/.5',
      'A5/1 F5/.5 A5/.5 G5/1 D5/.5 B4/.5',
      'C5/3 r/1'
    ]);
    scores.title = {
      name: '모험의 시작', bpm: BPM, bars: 8, loop: true,
      sections: { A: [0, 32] },
      events: sortEvents([].concat(
        melody(0, lead, 'inst_lead', 0.8, 'lead'),
        padLine(0, prog, 0.5),
        bassLine(0, prog, 'half', 0.7),
        drums(0, 8, { kick: [0, 2], kickVel: 0.6, hat: [0, 1, 2, 3], hatVel: 0.25 })
      ))
    };
    withChords(scores.title, barChords(0, prog));
  })();

  // ===== 2) battle1 「작은 용사의 행진」 : A 8마디 + B 8마디, 1막 편성(드럼+베이스+멜로디) =====
  var BATTLE_DRUMS = { kick: [0, 1, 2, 3], kickVel: 1, snare: [1, 3], snareVel: 0.6, hat: EIGHTHS, hatVel: 0.3 };
  (function () {
    var progA = ['C', 'C', 'F', 'G', 'C', 'Am', 'F', 'G'];
    var progB = ['Am', 'Em', 'F', 'C', 'Dm', 'Em', 'F', 'G'];
    var leadA = MOTIF.concat([
      'F5/1 E5/.5 F5/.5 A5/1 F5/1',
      'G5/1.5 F5/.5 E5/1 D5/1',
      MOTIF[0],
      'A5/.5 G5/.5 E5/.5 C5/.5 E5/1.5 r/.5',
      'C6/1 A5/.5 F5/.5 A5/1 C6/1',
      'B5/1 A5/.5 G5/.5 D5/2'
    ]);
    var leadB = [
      'E5/.5 A5/.5 C6/1 B5/.5 A5/.5 E5/1',
      'G5/.5 E5/.5 B4/1 E5/1 G5/1',
      'A5/.5 G5/.5 F5/.5 E5/.5 F5/1 C5/1',
      'E5/1.5 D5/.5 C5/1 G4/1',
      'D5/.5 F5/.5 A5/1 G5/.5 F5/.5 D5/1',
      'E5/.5 G5/.5 B5/1 A5/.5 G5/.5 E5/1',
      'F5/1 A5/1 C6/1 A5/1',
      'G5/1 B5/1 D6/1.5 r/.5'
    ];
    scores.battle1 = {
      name: '작은 용사의 행진', bpm: BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      events: sortEvents([].concat(
        melody(0, leadA, 'inst_lead', 0.85, 'lead'),
        melody(8, leadB, 'inst_lead', 0.85, 'lead'),
        bassLine(0, progA, 'quarter', 0.85),
        bassLine(8, progB, 'quarter', 0.85),
        drums(0, 16, BATTLE_DRUMS)
      ))
    };
    withChords(scores.battle1, barChords(8, progB, barChords(0, progA)));
  })();

  // ===== battle1_crisis : 위기 변주 4마디, C단조(멜로디 단조화), 베이스 8분음 =====
  (function () {
    var prog = ['Cm', 'Ab', 'Fm', 'G'];
    var lead = MOTIF_MINOR.concat([
      'F5/.5 Ab5/.5 C6/1 Ab5/.5 G5/.5 F5/1',
      'D5/.5 Eb5/.5 F5/.5 G5/.5 B4/2'
    ]);
    scores.battle1_crisis = {
      name: '작은 용사의 행진(위기)', bpm: BPM, bars: 4, loop: true,
      sections: { A: [0, 16] },
      events: sortEvents([].concat(
        melody(0, lead, 'inst_lead', 0.85, 'lead'),
        bassLine(0, prog, 'eighth', 0.85),
        drums(0, 4, BATTLE_DRUMS)
      ))
    };
    withChords(scores.battle1_crisis, barChords(0, prog));
  })();

  // ===== 3) ingame 「쉬어 가는 길」 : A 8마디(가벼움) / B 8마디(하이햇 8분음, 미니게임용), F장조 =====
  (function () {
    var prog = ['F', 'Dm', 'Bb', 'C', 'F', 'Dm', 'Gm|C', 'F'];
    var T = 5; // 모티브를 F장조로(완전4도 위)
    var leadA = [
      'F5/1 D5/1 Bb4/1 D5/1',
      'E5/1.5 F5/.5 G5/2',
      'A5/1 C6/1 A5/1 F5/1',
      'D5/1 F5/.5 E5/.5 D5/2',
      'Bb4/1 D5/1 E5/1 G5/1',
      'F5/3 r/1'
    ];
    var leadB = [
      'D5/.5 F5/.5 Bb5/1 A5/.5 F5/.5 D5/1',
      'E5/.5 G5/.5 C6/1 Bb5/.5 G5/.5 E5/1',
      'F5/.5 A5/.5 C6/.5 A5/.5 F5/.5 A5/.5 C6/1',
      'D6/1 A5/1 F5/.5 E5/.5 D5/1',
      'G5/.5 Bb5/.5 D6/1 C6/.5 Bb5/.5 G5/.5 E5/.5',
      'F5/2 C5/1 r/1'
    ];
    // 1~2마디는 모티브(조옮김), 나머지는 F장조로 적은 음 그대로
    var ev = [].concat(
      melody(0, MOTIF, 'inst_lead', 0.7, 'lead', T),
      melody(2, leadA, 'inst_lead', 0.7, 'lead'),
      melody(8, MOTIF, 'inst_lead', 0.75, 'lead', T),
      melody(10, leadB, 'inst_lead', 0.75, 'lead'),
      padLine(0, prog, 0.45), padLine(8, prog, 0.45),
      bassLine(0, prog, 'half', 0.7), bassLine(8, prog, 'quarter', 0.75),
      drums(0, 8, { kick: [0, 2], kickVel: 0.6, snare: [1, 3], snareVel: 0.3 }),
      drums(8, 8, { kick: [0, 2], kickVel: 0.7, snare: [1, 3], snareVel: 0.35, hat: EIGHTHS, hatVel: 0.3 })
    );
    scores.ingame = {
      name: '쉬어 가는 길', bpm: BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      events: sortEvents(ev)
    };
    withChords(scores.ingame, barChords(8, prog, barChords(0, prog)));
  })();

  // ======================================================================
  // ===== 2막 「종이달 언덕」 (task#321) — 115 BPM, 1박 ≈ 0.522초, 8분음 261ms =====
  // 법사 엇박 단서를 위해 '높은 자리 비우기' 규칙(check_act2.js 가 검사):
  //  - 음높이 있는 BGM 음(리드·패드·베이스·아르페지오)은 E5(76) 이하. 엇박(x.5박) 자리 음은 C5(72) 이하.
  //  - 하이햇은 정박에만(엇박 8분 하이햇 없음). 스네어 2·4박.
  //  - 법사 inst_mage 는 chordTone idx 6~7(근음·3음 +2옥타브, C6=84 이상, 최고 D7 부근) → BGM 천장(76)과 8반음 이상, 엇박에서는 12반음 이상 떨어진다.
  //  - 용사 inst_hero 는 idx 3~5(근음+1옥타브, C5~). 같은 화음에서 법사보다 5반음 이상 낮다.
  // 메인 모티브: battle2 1~2마디(D장조, 10반음 아래), ingame2 1~2·9~10마디(A장조, 8반음 아래) — 음정·리듬 그대로.
  var ACT2_BPM = 115;
  var BGM_CEIL = 76, OFFBEAT_CEIL = 72;
  function fold(n, lo, hi) { while (n > hi) n -= 12; while (n < lo) n += 12; return n; }
  // 패드(2막): 화음 3음·5음을 55~69 로 접어 2성부
  function padLow(startBar, prog, vel) {
    var out = [];
    prog.forEach(function (p, i) {
      var parts = p.split('|'), len = 4 / parts.length;
      parts.forEach(function (sym, j) {
        var n = chordNotes(sym), b0 = (startBar + i) * 4 + j * len;
        out.push({ beat: b0, synth: 'inst_pad', note: fold(n[1], 55, 69), dur: len, vel: vel, track: 'pad' });
        out.push({ beat: b0, synth: 'inst_pad', note: fold(n[2], 55, 69), dur: len, vel: vel * 0.85, track: 'pad' });
      });
    });
    return out;
  }
  // 아르페지오(2단계 층): 8분음 근-3-5-3 을 57~69 로 접음. 엇박 음은 0.7배로 약하게(법사 자리 양보)
  function arpLow(startBar, prog, vel) {
    var out = [], ORDER = [0, 1, 2, 1];
    prog.forEach(function (p, i) {
      var parts = p.split('|'), len = 4 / parts.length;
      parts.forEach(function (sym, j) {
        var n = chordNotes(sym), b0 = (startBar + i) * 4 + j * len;
        for (var t = 0; t < len; t += 0.5) {
          var off = t % 1 !== 0;
          out.push({ beat: b0 + t, synth: 'inst_pad', note: fold(n[ORDER[(t * 2) % 4]], 57, 69), dur: 0.45, vel: off ? vel * 0.7 : vel, track: 'arp' });
        }
      });
    });
    return out;
  }

  // ===== 4) battle2 「종이달 행진」 : 전투 3·4 공용, A 8마디 + B 8마디, D장조 =====
  // layers: t3_s1(호루라기 기사) → t3_s2(대장군, +아르페지오) / t4_s1(국자 장군, +패드, 리드 12.5%로 보글보글) → t4_s2(냄비 대장군, +패드+아르페지오)
  var BATTLE2_DRUMS = { kick: [0, 1, 2, 3], kickVel: 1, snare: [1, 3], snareVel: 0.6, hat: [0, 1, 2, 3], hatVel: 0.26 };
  (function () {
    var progA = ['D', 'Bm', 'G', 'A', 'D', 'Bm', 'Em|A', 'D'];
    var progB = ['G', 'A', 'F#m', 'Bm', 'G', 'Em', 'A', 'A'];
    var T = -10; // 모티브(C장조 기준)를 D장조 낮은 자리로
    var leadA = [
      'B3/.5 D4/.5 G4/1 F#4/.5 G4/.5 B4/1',
      'C#5/1.5 B4/.5 A4/1 E4/1'
    ];
    var leadA2 = [
      'B4/.5 A4/.5 F#4/.5 D4/.5 F#4/1.5 r/.5',
      'G4/1 E4/.5 G4/.5 A4/1 C#5/1',
      'D5/3 r/1'
    ];
    var leadB = [
      'D5/1 B4/.5 G4/.5 B4/1 D5/1',
      'C#5/1 A4/.5 E4/.5 A4/1 C#5/1',
      'C#5/1 A4/.5 F#4/.5 A4/1 C#5/1',
      'D5/1.5 B4/.5 A4/1 F#4/1',
      'G4/.5 A4/.5 B4/1 D5/1 B4/1',
      'E5/1 D5/.5 B4/.5 G4/1 E4/1',
      'C#5/1 E5/1 A4/1 C#5/1',
      'E5/2 C#5/1 r/1'
    ];
    scores.battle2 = {
      name: '종이달 행진', bpm: ACT2_BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      events: sortEvents([].concat(
        melody(0, MOTIF, 'inst_lead', 0.85, 'lead', T),
        melody(2, leadA, 'inst_lead', 0.85, 'lead'),
        melody(4, [MOTIF[0]], 'inst_lead', 0.85, 'lead', T),
        melody(5, leadA2, 'inst_lead', 0.85, 'lead'),
        melody(8, leadB, 'inst_lead', 0.85, 'lead'),
        bassLine(0, progA, 'quarter', 0.85),
        bassLine(8, progB, 'quarter', 0.85),
        padLow(0, progA, 0.4), padLow(8, progB, 0.4),
        arpLow(0, progA, 0.32), arpLow(8, progB, 0.32),
        drums(0, 16, BATTLE2_DRUMS)
      ))
    };
    withChords(scores.battle2, barChords(8, progB, barChords(0, progA)));
    var P = ['inst_hero', 'inst_mage'];
    scores.battle2.layers = {
      t3_s1: { tracks: ['lead', 'bass', 'drums'], party: P.slice(), lead: {} },
      t3_s2: { tracks: ['lead', 'bass', 'drums', 'arp'], party: P.slice(), lead: {} },
      t4_s1: { tracks: ['lead', 'pad', 'bass', 'drums'], party: P.slice(), lead: { duty: 0.125 } },
      t4_s2: { tracks: ['lead', 'pad', 'bass', 'drums', 'arp'], party: P.slice(), lead: { duty: 0.125 } }
    };
  })();

  // ===== battle2_crisis : 위기 변주 4마디, D단조(모티브 단조화), 베이스 8분음 =====
  (function () {
    var prog = ['Dm', 'Bb', 'Gm', 'A'];
    var lead = [
      'G4/.5 Bb4/.5 D5/1 Bb4/.5 A4/.5 G4/1',
      'E4/.5 F4/.5 G4/.5 A4/.5 C#5/2'
    ];
    scores.battle2_crisis = {
      name: '종이달 행진(위기)', bpm: ACT2_BPM, bars: 4, loop: true,
      sections: { A: [0, 16] },
      events: sortEvents([].concat(
        melody(0, MOTIF_MINOR, 'inst_lead', 0.85, 'lead', -10),
        melody(2, lead, 'inst_lead', 0.85, 'lead'),
        bassLine(0, prog, 'eighth', 0.85),
        drums(0, 4, BATTLE2_DRUMS)
      ))
    };
    withChords(scores.battle2_crisis, barChords(0, prog));
    scores.battle2_crisis.layers = { act2: { tracks: ['lead', 'bass', 'drums'], party: ['inst_hero', 'inst_mage'], lead: {} } };
  })();

  // ===== 5) ingame2 「반딧불 언덕길」 : 2막 막간·미니게임·쉼터, A 8마디(가벼움) / B 8마디(미니게임), A장조 =====
  // 리드 기본은 오르골풍 사인(8-3-2 ② 2막). B 는 하이햇을 정박 4분음으로만(1막 ingame B 의 8분 하이햇 대신 — 엇박을 법사 노트에 비워 둠).
  (function () {
    var prog = ['A', 'F#m', 'D', 'E', 'A', 'F#m', 'Bm|E', 'A'];
    var T = -8;
    var leadA = [
      'F#4/1 A4/1 D5/1 A4/1',
      'G#4/1.5 A4/.5 B4/2',
      'C#5/1 E5/1 C#5/1 A4/1',
      'B4/1 A4/.5 F#4/.5 E4/2',
      'D4/1 F#4/1 G#4/1 B4/1',
      'A4/3 r/1'
    ];
    var leadB = [
      'A4/1 F#4/.5 A4/.5 D5/1 A4/1',
      'B4/1 G#4/.5 B4/.5 E5/1 B4/1',
      'C#5/1 A4/.5 E4/.5 A4/1 C#5/1',
      'C#5/1.5 B4/.5 A4/1 F#4/1',
      'D5/1 B4/1 E5/1 D5/.5 B4/.5',
      'A4/2 E4/1 r/1'
    ];
    var ev = [].concat(
      melody(0, MOTIF, 'inst_lead', 0.7, 'lead', T),
      melody(2, leadA, 'inst_lead', 0.7, 'lead'),
      melody(8, MOTIF, 'inst_lead', 0.75, 'lead', T),
      melody(10, leadB, 'inst_lead', 0.75, 'lead'),
      padLow(0, prog, 0.42), padLow(8, prog, 0.42),
      bassLine(0, prog, 'half', 0.7), bassLine(8, prog, 'quarter', 0.75),
      drums(0, 8, { kick: [0, 2], kickVel: 0.6, snare: [1, 3], snareVel: 0.3 }),
      drums(8, 8, { kick: [0, 2], kickVel: 0.7, snare: [1, 3], snareVel: 0.35, hat: [0, 1, 2, 3], hatVel: 0.28 })
    );
    scores.ingame2 = {
      name: '반딧불 언덕길', bpm: ACT2_BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      // 장면별 구간(데이터만): 막 표지·막간·쉼터 = A, 미니게임 mg_spell·mg_firefly = B
      sectionFor: { act2_card: 'A', interlude: 'A', camp_act2: 'A', mg_spell: 'B', mg_firefly: 'B' },
      events: sortEvents(ev)
    };
    withChords(scores.ingame2, barChords(8, prog, barChords(0, prog)));
    scores.ingame2.layers = { act2: { tracks: ['lead', 'pad', 'bass', 'drums'], party: ['inst_hero', 'inst_mage'], lead: { wave: 'sine' } } };
  })();
  // 2막 규칙 상수(검사·미리듣기용)
  AUDIO.act2Rules = { bpm: ACT2_BPM, bgmCeil: BGM_CEIL, offbeatCeil: OFFBEAT_CEIL, tracks: ['battle2', 'battle2_crisis', 'ingame2'], heroIdx: [3, 5], mageIdx: [6, 7] };

  Object.keys(scores).forEach(function (id) { kickEveryBeat(scores[id]); });

  // ---------- 막별 편성 층(task#315, 데이터만 — 엔진 연결은 기술팀) ----------
  // layers[actN] = { tracks: 켤 악보 이벤트 track 이름, party: 플레이어 입력으로 울리는 캐릭터 악기 synth, lead: inst_lead 에 덧붙일 opts }
  // 근거: 아트사운드 선택지 8-3-1 ②(동료 합류 = 악기 합류), 8-3-2 ②(인게임 막별 리드 교체), 8-2(타이틀 변주 없음).
  //  - act1 = 지금 편성 그대로(이 곡의 모든 track, 리드 기본 음색), 파티는 용사만.
  //  - act2 법사 합류(+inst_mage), act3 힐러 합류(+inst_healer). 4막 원장님 마왕전은 따로 만드는 곡이라 여기 없다.
  //  - 전투곡의 2·3막 새 트랙(8-3-1 ②의 아르페지오·패드·대선율)은 아직 작곡하지 않았다 → tracks 는 1막과 같다.
  //  - 인게임만 막별 리드 음색: 1막 리코더풍 사각파 25%(기본), 2막 오르골풍 사인파, 3막 피리풍 삼각파.
  var PARTY = { act1: ['inst_hero'], act2: ['inst_hero', 'inst_mage'], act3: ['inst_hero', 'inst_mage', 'inst_healer'] };
  var LEAD_BY_ACT = { ingame: { act1: {}, act2: { wave: 'sine' }, act3: { wave: 'triangle' } } };
  Object.keys(scores).forEach(function (id) {
    if (scores[id].layers) return;               // 2막 곡은 자기 layers 를 위에서 정했다
    var sc = scores[id], tracks = [];
    ['lead', 'pad', 'bass', 'drums'].forEach(function (t) {
      if (sc.events.some(function (e) { return e.track === t; })) tracks.push(t);
    });
    sc.layers = {};
    Object.keys(PARTY).forEach(function (act) {
      var lead = (LEAD_BY_ACT[id] && LEAD_BY_ACT[id][act]) || {};
      sc.layers[act] = { tracks: tracks.slice(), party: PARTY[act].slice(), lead: JSON.parse(JSON.stringify(lead)) };
    });
  });

  // ---------- 화음 구성음 결정 함수(task#315, 난수 없음) ----------
  // AUDIO.chordTone(track, bar, step, idx) -> MIDI 정수(트랙이 없으면 null)
  //  - bar: 노트의 원래 곡 위치 마디(0부터). bars 를 넘으면 bar % bars (루프 규칙).
  //  - step: 마디 안 8분음 칸 0~7. 8 이상이면 다음 마디로 넘김(bar += floor(step/8)). 소수는 내림.
  //  - idx: 구성음 번호. 0 근음, 1 3음, 2 5음, 3 = 한 옥타브 위 근음 … (idx = 3·옥타브 + k). 음수면 아래 옥타브.
  //  - 값은 chords·chordSplit 의 음(근음 C4~B4 위치) 기준. 캐릭터 악기는 60~100 밖이면 옥타브를 스스로 옮긴다.
  function chordTone(track, bar, step, idx) {
    var sc = scores[track];
    if (!sc || !sc.chords || !sc.chords.length) return null;
    var n = sc.chords.length;
    var st = Math.floor(+step);
    if (!isFinite(st)) st = 0;
    var b = Math.floor(+bar);
    if (!isFinite(b)) b = 0;
    b += Math.floor(st / CHORD_STEPS_PER_BAR);
    st = ((st % CHORD_STEPS_PER_BAR) + CHORD_STEPS_PER_BAR) % CHORD_STEPS_PER_BAR;
    b = ((b % n) + n) % n;
    var notes = sc.chords[b];
    var sp = sc.chordSplit && sc.chordSplit[b];
    if (sp) sp.forEach(function (c) { if (st >= c.step) notes = c.notes; });
    var i = Math.floor(+idx);
    if (!isFinite(i)) i = 0;
    var len = notes.length, oct = Math.floor(i / len), k = i - oct * len;
    var m = notes[k] + 12 * oct;
    return m < 0 ? 0 : m > 127 ? 127 : m;
  }
  chordTone.STEPS_PER_BAR = CHORD_STEPS_PER_BAR;

  // ---------- 적 레인(막기) 성공 악기 음높이(task#336, 후보 사본 game/src/audio/dev/wip/scores_candidate.js, 덧붙이기만) ----------
  // scores[전투곡].guard = { idx: [8칸 화음 번호], low, high }
  //  - idx[step] = 그 8분음 칸에 쓸 chordTone 구성음 번호(0 근음, 1 3음, 2 5음). 결과를 low~high 한 옥타브로 접는다(= synth inst_guard 음역 60~71).
  //  - 음악적 의도: 적 노트가 용사 한 옥타브 아래에서 화음을 짚는 낮은 층. 1박은 늘 근음(마디 머리를 잡는다).
  //    1막 battle1 [0,1,2,1,…]: 2·4박 5음, 엇박 3음 / 2막 battle2 [0,1,1,2,…]: 2·4박 3음, 엇박 3음·5음 번갈아(1막과 다른 걸음).
  //    위기곡 [0,1,0,1,…]: 정박 근음, 엇박 단3도(어두운 색).
  //  - 칸표는 측정으로 골랐다(dev/wip/check_enemy.js F2): 위기곡 베이스가 엇박마다 근음 옥타브(예 G3)를 치는데, 그 위에 5음을 두면
  //    5음의 2배음이 베이스 3배음과 같은 높이라 묻힌다(−6.6dB) → 엇박을 3음으로. battle2 는 리드가 B3~D4 까지 내려와 2·4박을 3음으로.
  //  - 층(layers t3_s1~t4_s2)은 BGM 편성만 바뀌고 화음은 같다 → battle2 하나의 guard 를 모든 층이 쓴다.
  var GUARD_LOW = 60, GUARD_HIGH = 71;
  var GUARD_IDX = {
    battle1: [0, 1, 2, 1, 0, 1, 2, 1],
    battle1_crisis: [0, 1, 0, 1, 0, 1, 0, 1],
    battle2: [0, 1, 1, 2, 0, 1, 1, 2],
    battle2_crisis: [0, 1, 0, 1, 0, 1, 0, 1]
  };
  Object.keys(GUARD_IDX).forEach(function (id) {
    if (scores[id]) scores[id].guard = { idx: GUARD_IDX[id].slice(), low: GUARD_LOW, high: GUARD_HIGH };
  });
  // AUDIO.guardTone(track, bar, step) -> MIDI 정수(트랙이 없으면 null). bar·step 은 chordTone 과 같은 규칙(루프 bar % bars, step 8 이상 넘김, 소수 내림).
  //  - guard 가 없는 곡(전투곡이 아닌 곡)은 근음·5음 기본 [0,1,0,1,0,1,0,1](정박 근음·엇박 3음)로 같은 음역에.
  function guardTone(track, bar, step) {
    var sc = scores[track];
    if (!sc || !sc.chords || !sc.chords.length) return null;
    var st = Math.floor(+step);
    if (!isFinite(st)) st = 0;
    var b = Math.floor(+bar);
    if (!isFinite(b)) b = 0;
    var g = sc.guard || { idx: [0, 1, 0, 1, 0, 1, 0, 1], low: GUARD_LOW, high: GUARD_HIGH };
    var k = ((st % CHORD_STEPS_PER_BAR) + CHORD_STEPS_PER_BAR) % CHORD_STEPS_PER_BAR;
    var m = chordTone(track, b, st, g.idx[k]);
    while (m < g.low) m += 12;
    while (m > g.high) m -= 12;
    return m;
  }
  guardTone.LOW = GUARD_LOW;
  guardTone.HIGH = GUARD_HIGH;

  // ---------- 적별 막기 성공 선율(task#350, 후보 사본 — 덧붙이기만) ----------
  // scores[전투곡].enemyLine = { low, notes: [마디 × 8칸 MIDI] } — 곡 화음을 따르는 대선율 한 줄(직접 만든 진행).
  //  - 정박 칸(0·2·4·6)은 그 칸 화음 구성음, 엇박 칸(1·3·5·7)은 이웃 정박 음을 잇는 음계 경과음·보조음.
  //    → 적 노트를 연달아 막으면(셀의 이어진 적 노트) 선율 조각이 들린다. 한 음씩 끊어 들어도 화음 안 음이 박에 온다.
  //  - 한 줄이 한 옥타브(low~low+12) 안 → 적마다 옥타브만 옮기면(AUDIO.enemyTone) 윤곽이 그대로다.
  //  - 리드와 맞물리게: 리드가 오르면 내려가고(반진행), 리드가 긴 음·쉼일 때 움직인다(곡마다 아래 주석).
  //  - 같은 칸 용사(chordTone idx 3~5)·법사(idx 6~8) 음과는 적 음역(ENEMY_SHIFT)으로 옥타브가 갈린다.
  function lineBars(rows) {
    var out = [];
    rows.forEach(function (r, i) {
      var t = r.trim().split(/\s+/);
      if (t.length !== CHORD_STEPS_PER_BAR) throw new Error('scores: enemyLine 칸 수 ' + t.length + ' (' + (i + 1) + '마디)');
      t.forEach(function (n) { out.push(midi(n)); });
    });
    return out;
  }
  var ENEMY_LINE = {
    // C장조, C5~C6. A(1~8마디): 리드 모티브(G4→G5 상행)에 하행으로 답하고, 리드 2분음·쉼 자리(2·4·8마디 끝)에서 위로 채운다.
    battle1: { low: 72, rows: [
      'E5 F5 G5 F5 E5 D5 C5 D5', 'E5 G5 C6 B5 G5 F5 E5 D5', 'C5 D5 F5 G5 A5 G5 F5 E5', 'D5 E5 G5 A5 B5 A5 G5 F5',
      'E5 D5 C5 E5 G5 A5 G5 E5', 'A5 G5 E5 D5 C5 D5 E5 C5', 'F5 E5 F5 G5 A5 C6 A5 G5', 'B5 A5 G5 F5 D5 E5 G5 D5',
      // B(9~16마디): 리드가 높은 자리(C6·D6)로 갈 때 아래에서 받치고, 4·8마디 끝 쉼에서 한 박 앞서 오른다.
      'C5 E5 A5 G5 E5 D5 C5 D5', 'E5 G5 B5 A5 G5 A5 B5 G5', 'A5 G5 F5 E5 F5 G5 A5 C6', 'C6 B5 G5 F5 E5 D5 C5 D5',
      'F5 E5 D5 E5 F5 G5 A5 F5', 'G5 F5 E5 D5 E5 G5 B5 G5', 'A5 C6 A5 G5 F5 G5 A5 B5', 'B5 A5 G5 A5 B5 A5 G5 D5'] },
    // C단조(위기), C5~C6. 리드(단조 모티브)와 반진행, 3마디 끝 C6 에서 정점 → 4마디 G7 로 내려와 다시 1마디 Eb5 로.
    battle1_crisis: { low: 72, rows: [
      'Eb5 D5 C5 D5 Eb5 F5 G5 Eb5', 'C6 Bb5 Ab5 G5 Ab5 Bb5 C6 Ab5', 'Ab5 G5 F5 Eb5 F5 G5 Ab5 C6', 'B5 C6 B5 G5 D5 F5 G5 D5'] },
    // D장조, C#5~B5. A: 리드가 B3~D4 낮은 자리에서 시작 → 대선율은 F#5 에서 내려와 리드와 벌어진다. B: 리드 상행(D5·E5)에 하행으로 답한다.
    battle2: { low: 72, rows: [
      'F#5 E5 D5 E5 F#5 G5 A5 F#5', 'B5 A5 F#5 E5 D5 E5 F#5 D5', 'D5 E5 G5 A5 B5 A5 G5 D5', 'C#5 D5 E5 F#5 A5 G5 E5 C#5',
      'D5 E5 F#5 A5 F#5 E5 D5 E5', 'F#5 G5 B5 A5 F#5 E5 D5 C#5', 'E5 F#5 G5 A5 A5 G5 E5 C#5', 'D5 C#5 D5 E5 F#5 E5 D5 E5',
      'D5 E5 G5 A5 B5 A5 G5 F#5', 'E5 F#5 A5 G5 E5 D5 C#5 D5', 'C#5 D5 F#5 G5 A5 G5 F#5 E5', 'D5 E5 F#5 A5 B5 A5 F#5 E5',
      'D5 C#5 D5 E5 G5 F#5 G5 A5', 'B5 A5 G5 F#5 E5 F#5 G5 B5', 'A5 G5 E5 F#5 E5 D5 C#5 D5', 'E5 F#5 A5 B5 A5 G5 E5 C#5'] },
    // D단조(위기, 4마디 Dm Bb Gm A), C#5~Bb5. 2마디 Bb5 정점에서 내려오고 4마디 A(C#) 로 긴장을 남긴다.
    battle2_crisis: { low: 72, rows: [
      'F5 E5 D5 E5 F5 G5 A5 F5', 'Bb5 A5 F5 E5 D5 E5 F5 D5', 'D5 E5 G5 A5 Bb5 A5 G5 D5', 'C#5 D5 E5 F5 A5 G5 E5 C#5'] }
  };
  Object.keys(ENEMY_LINE).forEach(function (id) {
    if (scores[id]) scores[id].enemyLine = { low: ENEMY_LINE[id].low, notes: lineBars(ENEMY_LINE[id].rows) };
  });
  // 적 ID → 옥타브 이동과 음역(= synth.js MIX.ENEMY_REG). 1막 선율(C5~C6): t1 +12(C6~C7, 용사 위), t2 −12(C4~C5, 용사 아래).
  // 2막 선율(C#5~B5): t3 +24(C#7~B7, 법사 위·4kHz 아래), t4 −12(C#4~B4, 용사 아래).
  var ENEMY_SHIFT = { t1: { shift: 12, low: 84, high: 96 }, t2: { shift: -12, low: 60, high: 72 }, t3: { shift: 24, low: 95, high: 107 }, t4: { shift: -12, low: 60, high: 72 } };
  // AUDIO.enemyTone(track, bar, step, enemyId) -> MIDI 정수(트랙이 없으면 null). bar·step 은 chordTone·guardTone 과 같은 규칙(루프 bar % bars, step 8 이상 넘김, 소수 내림).
  //  - enemyLine 이 없는 곡이나 ENEMY_SHIFT 에 없는 적 ID 는 guardTone(track, bar, step) 그대로(지금 inst_guard 음).
  function enemyTone(track, bar, step, enemyId) {
    var sc = scores[track], reg = ENEMY_SHIFT[enemyId];
    if (!sc || !sc.chords || !sc.chords.length) return null;
    if (!sc.enemyLine || !reg) return guardTone(track, bar, step);
    var st = Math.floor(+step);
    if (!isFinite(st)) st = 0;
    var b = Math.floor(+bar);
    if (!isFinite(b)) b = 0;
    b += Math.floor(st / CHORD_STEPS_PER_BAR);
    st = ((st % CHORD_STEPS_PER_BAR) + CHORD_STEPS_PER_BAR) % CHORD_STEPS_PER_BAR;
    var n = sc.enemyLine.notes.length / CHORD_STEPS_PER_BAR;
    b = ((b % n) + n) % n;
    var m = sc.enemyLine.notes[b * CHORD_STEPS_PER_BAR + st] + reg.shift;
    while (m < reg.low) m += 12;
    while (m > reg.high) m -= 12;
    return m;
  }
  enemyTone.SHIFT = ENEMY_SHIFT;
  // 레이어 자리 만들기(task#350): 전투곡 4개의 BGM 리드(track 'lead')를 ×LEAD_ROOM(−3.1dB)로 낮춘다. 베이스·드럼·패드·아르페지오는 그대로.
  //  - 근거: 낮은 자리 적 악기(t2 붓 C4~C5, t4 국자 B3~B4)가 리드와 같은 음역(같은 음까지 겹침)이라 리드 긴 음에 첫소리·울림이 묻혔다
  //    (dev/wip/check_voice.js E — 리드 그대로일 때 붓 첫소리 최소 −0.8dB, 국자 울림 최소 −1.9dB). 반주(베이스·리듬)가 바닥을 깔고
  //    용사·법사·적 노트 소리가 그 위에 쌓이게 하려는 사용자 의도(task#350)에 맞춰 리드를 한 걸음 뒤로 뺀다. 음·리듬은 그대로.
  var LEAD_ROOM = 0.7;
  Object.keys(ENEMY_LINE).forEach(function (id) {
    if (!scores[id]) return;
    scores[id].events.forEach(function (e) { if (e.track === 'lead') e.vel = Math.round(e.vel * LEAD_ROOM * 1000) / 1000; });
  });

  // ======================================================================
  // ===== 3막 「솜구름 동굴」 (task#354, 후보 사본 — 덧붙이기만) — 120 BPM, 1박 0.5초, 8분음 250ms =====
  // 근거: docs/구체화/제3막 데이터.md 10장(곡 목록 요청서). 파티 층 = 용사·법사·힐러(풀피리).
  // 힐러 자리 비우기 규칙(dev/wip/check_act3.js 가 검사, 2막보다 한 걸음 낮춤):
  //  - 음높이 있는 BGM 음(리드·패드·베이스·아르페지오)은 D5(74) 이하, 엇박 자리 음은 C5(72) 이하. 하이햇은 정박에만, 스네어 2·4박.
  //  - 힐러 inst_healer 는 chordTone idx 4~6(용사 바로 위 구성음, 3음+1옥타브 = 최저 E5 76) → BGM 천장(74)보다 위. 법사 idx 6~8, 용사 idx 3~5(synth MIX.PARTY_INDEX).
  //  - 법사 idx 8(5음 + 2옥타브)이 100 을 넘어 접히지 않게 근음이 Bb·B 인 화음은 쓰지 않는다(접히면 법사가 힐러 아래로 내려온다).
  //  - BGM 리드는 처음부터 vel 0.6(= 2막 리드 0.85 × LEAD_ROOM 0.7, task#350 레이어 자리와 같은 세기).
  var ACT3_BPM = 120, ACT3_CEIL = 74, ACT3_OFFBEAT_CEIL = 72, ACT3_LEAD = 0.6;
  CH.Eb = ['Eb4', 'G4', 'Bb4'];
  var ACT3_DRUMS = { kick: [0, 1, 2, 3], kickVel: 1, snare: [1, 3], snareVel: 0.6, hat: [0, 1, 2, 3], hatVel: 0.26 };
  var P3 = ['inst_hero', 'inst_mage', 'inst_healer'];
  function act3Song(id, sc, chords) { scores[id] = withChords(sc, chords); kickEveryBeat(scores[id]); return scores[id]; }

  // ===== 6) battle3_t5 「고무줄 동굴」 : 전투 5, A 8마디 + B 8마디, F장조. 통통 튀게 — 베이스 8분음(근음·옥타브), 1·2막 메인 모티브를 F장조 낮은 자리(7반음 아래)로 =====
  // layers: t5_s1(고무줄 거미) → t5_s2(여왕거미, +아르페지오)
  (function () {
    var progA = ['F', 'Dm', 'Gm', 'C', 'F', 'Am', 'Gm|C', 'F'];
    var progB = ['Dm', 'Am', 'Gm', 'C', 'F', 'Dm', 'Gm', 'C'];
    var T = -7;
    var leadA = ['Bb4/1 A4/.5 G4/.5 D4/1 G4/1', 'E4/.5 G4/.5 C5/1 Bb4/1 G4/1'];
    var leadA2 = ['E4/.5 A4/.5 C5/1 A4/.5 E4/.5 A4/1', 'D4/.5 G4/.5 Bb4/1 C5/.5 G4/.5 E4/1', 'F4/1 A4/1 F4/1 r/1'];
    var leadB = [
      'A4/1 F4/.5 D4/.5 F4/1 A4/1', 'C5/1 A4/.5 E4/.5 A4/1 C5/1', 'D5/1 Bb4/.5 G4/.5 Bb4/1 D5/1', 'C5/1.5 Bb4/.5 G4/1 E4/1',
      'A4/.5 C5/.5 A4/1 F4/1 C4/1', 'D4/.5 F4/.5 A4/1 D5/1 A4/1', 'G4/1 Bb4/1 D5/1 Bb4/1', 'C5/2 G4/1 r/1'
    ];
    var sc = act3Song('battle3_t5', {
      name: '고무줄 동굴', bpm: ACT3_BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      events: sortEvents([].concat(
        melody(0, MOTIF, 'inst_lead', ACT3_LEAD, 'lead', T),
        melody(2, leadA, 'inst_lead', ACT3_LEAD, 'lead'),
        melody(4, [MOTIF[0]], 'inst_lead', ACT3_LEAD, 'lead', T),
        melody(5, leadA2, 'inst_lead', ACT3_LEAD, 'lead'),
        melody(8, leadB, 'inst_lead', ACT3_LEAD, 'lead'),
        bassLine(0, progA, 'eighth', 0.8), bassLine(8, progB, 'eighth', 0.8),
        arpLow(0, progA, 0.3), arpLow(8, progB, 0.3),
        drums(0, 16, ACT3_DRUMS)
      ))
    }, barChords(8, progB, barChords(0, progA)));
    sc.layers = {
      t5_s1: { tracks: ['lead', 'bass', 'drums'], party: P3.slice(), lead: {} },
      t5_s2: { tracks: ['lead', 'bass', 'drums', 'arp'], party: P3.slice(), lead: {} }
    };
  })();

  // ===== 7) battle3_t6 「뽁뽁 성문」 : 전투 6, A 8마디 + B 8마디, A단조(화성단음계 G#). 3막에서 가장 긴장 — 마왕전 쪽 단조 기울기 =====
  // layers: t6_s1(뽁뽁이 문지기) → t6_s2(거인, +패드 +아르페지오)
  (function () {
    var progA = ['Am', 'F', 'Dm', 'E', 'Am', 'F', 'Dm|E', 'Am'];
    var progB = ['F', 'G', 'C', 'E', 'Dm', 'Am', 'Dm|E', 'E'];
    var leadA = [
      'E4/.5 A4/.5 C5/1 B4/.5 A4/.5 E4/1', 'F4/.5 A4/.5 C5/1 A4/1 F4/1', 'D5/1 C5/.5 A4/.5 F4/1 A4/1', 'G#4/1.5 A4/.5 B4/1 E4/1',
      'A4/.5 C5/.5 E4/1 A4/.5 B4/.5 C5/1', 'C5/1 A4/.5 F4/.5 C5/1 D5/1', 'D5/.5 C5/.5 A4/1 B4/.5 G#4/.5 E4/1', 'A4/3 r/1'
    ];
    var leadB = [
      'C5/1 A4/.5 F4/.5 A4/1 C5/1', 'D5/1 B4/.5 G4/.5 B4/1 D5/1', 'C5/1.5 B4/.5 G4/1 E4/1', 'G#4/.5 B4/.5 D5/1 B4/.5 G#4/.5 E4/1',
      'F4/.5 A4/.5 D5/1 C5/.5 A4/.5 F4/1', 'E4/1 A4/1 C5/1 A4/1', 'D4/.5 F4/.5 A4/1 G#4/1 B4/1', 'E4/2 G#4/1 r/1'
    ];
    var sc = act3Song('battle3_t6', {
      name: '뽁뽁 성문', bpm: ACT3_BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      events: sortEvents([].concat(
        melody(0, leadA, 'inst_lead', ACT3_LEAD, 'lead'),
        melody(8, leadB, 'inst_lead', ACT3_LEAD, 'lead'),
        bassLine(0, progA, 'quarter', 0.85), bassLine(8, progB, 'quarter', 0.85),
        padLow(0, progA, 0.38), padLow(8, progB, 0.38),
        arpLow(0, progA, 0.3), arpLow(8, progB, 0.3),
        drums(0, 16, ACT3_DRUMS)
      ))
    }, barChords(8, progB, barChords(0, progA)));
    sc.layers = {
      t6_s1: { tracks: ['lead', 'bass', 'drums'], party: P3.slice(), lead: {} },
      t6_s2: { tracks: ['lead', 'pad', 'bass', 'drums', 'arp'], party: P3.slice(), lead: { duty: 0.125 } }
    };
  })();

  // ===== 8) battle3_crisis 「솜구름 위기」 : 전투 5·6 공용(파티 HP ≤ 30%), 4마디, G단조, 리드·베이스·드럼만(battle2_crisis 방식) =====
  (function () {
    var prog = ['Gm', 'Eb', 'Cm', 'D'];
    var lead = ['Bb4/.5 G4/.5 Eb4/.5 G4/.5 Bb4/1.5 r/.5', 'G4/.5 C5/.5 Eb4/1 G4/.5 C5/.5 G4/1', 'F#4/.5 A4/.5 D5/1 C5/.5 A4/.5 F#4/1'];
    var sc = act3Song('battle3_crisis', {
      name: '솜구름 위기', bpm: ACT3_BPM, bars: 4, loop: true,
      sections: { A: [0, 16] },
      events: sortEvents([].concat(
        melody(0, [MOTIF_MINOR[0]], 'inst_lead', ACT3_LEAD, 'lead', -5),
        melody(1, lead, 'inst_lead', ACT3_LEAD, 'lead'),
        bassLine(0, prog, 'eighth', 0.85),
        drums(0, 4, ACT3_DRUMS)
      ))
    }, barChords(0, prog));
    sc.layers = { act3: { tracks: ['lead', 'bass', 'drums'], party: P3.slice(), lead: {} } };
  })();

  // ===== 9) ingame3 「솜구름 동굴길」 : 막간·미니게임(B)·쉼터, A 8마디(가벼움) / B 8마디(미니게임, 하이햇 정박), G장조. 부드럽고 폭신하게 — 리드는 사인, 고역 비움 =====
  (function () {
    var prog = ['G', 'Em', 'C', 'D', 'G', 'Em', 'Am|D', 'G'];
    var leadA = ['B3/1 D4/1 G4/1 D4/1', 'E4/1.5 G4/.5 B4/2', 'C4/1 E4/1 G4/1 E4/1', 'D4/1 F#4/.5 A4/.5 D5/2',
      'B4/1 G4/1 D4/1 G4/1', 'E4/1 G4/.5 B4/.5 E4/2', 'A4/1 C5/1 F#4/1 A4/1', 'G4/3 r/1'];
    var leadB = ['D4/.5 G4/.5 B4/1 A4/.5 G4/.5 D4/1', 'E4/.5 G4/.5 B4/1 G4/1 E4/1', 'C4/.5 E4/.5 G4/1 C5/1 G4/1', 'D4/.5 F#4/.5 A4/1 C5/1 A4/1',
      'B3/.5 D4/.5 G4/1 B4/1 D5/1', 'E4/.5 G4/.5 B4/1 A4/1 G4/1', 'A4/.5 C5/.5 A4/1 F#4/1 D4/1', 'G4/2 D4/1 r/1'];
    var sc = act3Song('ingame3', {
      name: '솜구름 동굴길', bpm: ACT3_BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      // 장면별 구간(데이터만): 막 표지·막간·쉼터 = A, 미니게임 mg_leaf·mg_echo = B
      sectionFor: { act3_card: 'A', interlude: 'A', camp_act3: 'A', mg_leaf: 'B', mg_echo: 'B' },
      events: sortEvents([].concat(
        melody(0, leadA, 'inst_lead', 0.55, 'lead'),
        melody(8, leadB, 'inst_lead', 0.6, 'lead'),
        padLow(0, prog, 0.4), padLow(8, prog, 0.4),
        bassLine(0, prog, 'half', 0.7), bassLine(8, prog, 'quarter', 0.75),
        drums(0, 8, { kick: [0, 2], kickVel: 0.6, snare: [1, 3], snareVel: 0.3 }),
        drums(8, 8, { kick: [0, 2], kickVel: 0.7, snare: [1, 3], snareVel: 0.35, hat: [0, 1, 2, 3], hatVel: 0.28 })
      ))
    }, barChords(8, prog, barChords(0, prog)));
    sc.layers = { act3: { tracks: ['lead', 'pad', 'bass', 'drums'], party: P3.slice(), lead: { wave: 'sine' } } };
  })();
  AUDIO.act3Rules = { bpm: ACT3_BPM, bgmCeil: ACT3_CEIL, offbeatCeil: ACT3_OFFBEAT_CEIL, tracks: ['battle3_t5', 'battle3_t6', 'battle3_crisis', 'ingame3'],
    heroIdx: [3, 5], healerIdx: [4, 6], mageIdx: [6, 8], party: P3.slice(), minGap: 3 };

  // 3막 적 선율(task#350 과 같은 방식, C5~B5 한 줄 → t5 −12(C4~B4, 용사 아래), t6 +24(C7~B7, 법사 위·4kHz 아래))
  var ENEMY_LINE3 = {
    // F장조. 리드 모티브(C4→C5 상행)에 하행으로 답하고, 리드 쉼(8·16마디 끝)에서 위로 채운다.
    battle3_t5: { low: 72, rows: [
      'A5 G5 F5 E5 C5 D5 F5 G5', 'A5 G5 F5 E5 D5 E5 F5 D5', 'D5 E5 G5 A5 Bb5 A5 G5 F5', 'E5 F5 G5 F5 E5 D5 C5 E5',
      'F5 G5 A5 G5 F5 E5 F5 A5', 'A5 G5 E5 D5 C5 D5 E5 C5', 'D5 F5 G5 A5 G5 F5 E5 D5', 'C5 D5 F5 E5 F5 G5 A5 G5',
      'F5 E5 D5 E5 F5 G5 A5 F5', 'E5 D5 C5 D5 E5 G5 A5 E5', 'G5 F5 D5 E5 G5 A5 Bb5 G5', 'G5 F5 E5 D5 C5 D5 E5 G5',
      'A5 Bb5 A5 G5 F5 E5 F5 G5', 'A5 G5 F5 E5 D5 E5 F5 A5', 'Bb5 A5 G5 F5 D5 F5 G5 A5', 'G5 F5 E5 F5 G5 F5 E5 D5'] },
    // A단조(화성단음계). 리드가 E4~D5 낮은 자리에서 움직일 때 위에서 G#5·B5 이끎음으로 긴장을 만든다.
    battle3_t6: { low: 72, rows: [
      'E5 D5 C5 D5 E5 F5 E5 C5', 'C5 D5 F5 G5 A5 G5 F5 E5', 'D5 E5 F5 E5 D5 E5 F5 A5', 'G#5 A5 B5 A5 G#5 F5 E5 D5',
      'C5 D5 E5 F5 E5 D5 C5 D5', 'F5 E5 C5 D5 F5 G5 A5 F5', 'D5 E5 F5 E5 E5 F5 G#5 E5', 'A5 G#5 A5 B5 A5 E5 C5 E5',
      'A5 G5 F5 E5 C5 D5 F5 A5', 'B5 A5 G5 F5 D5 E5 G5 B5', 'C5 D5 E5 F5 G5 F5 E5 C5', 'E5 F5 G#5 A5 B5 A5 G#5 F5',
      'F5 E5 D5 E5 F5 G5 A5 F5', 'E5 D5 C5 D5 E5 G#5 A5 E5', 'D5 E5 F5 G5 G#5 A5 B5 G#5', 'B5 A5 G#5 F5 E5 D5 E5 F5'] },
    // G단조(위기). 1마디 Bb5 에서 내려와 4마디 D(F#) 로 올라 다시 1마디로.
    battle3_crisis: { low: 72, rows: ['Bb5 A5 G5 A5 Bb5 A5 G5 D5', 'Eb5 F5 G5 F5 Eb5 F5 G5 Bb5', 'C5 D5 Eb5 F5 G5 F5 Eb5 D5', 'D5 Eb5 F#5 G5 A5 G5 F#5 A5'] }
  };
  Object.keys(ENEMY_LINE3).forEach(function (id) {
    scores[id].enemyLine = { low: ENEMY_LINE3[id].low, notes: lineBars(ENEMY_LINE3[id].rows) };
  });
  ENEMY_SHIFT.t5 = { shift: -12, low: 60, high: 72 };
  ENEMY_SHIFT.t6 = { shift: 24, low: 95, high: 107 };


  // ======================================================================
  // ===== 4막 「대마왕 성」 + 엔딩 (task#370, 후보 사본 — 덧붙이기만) — 130 BPM, 1박 0.4615초, 8분음 231ms =====
  // 근거: docs/구체화/제4막 데이터.md 4-4장(풍금)·9장(곡·소리 요청서 1~5·11번).
  // 레이어 자리 규칙(dev/wip/check_act4.js 가 검사, 3막보다 한 걸음 더 비움):
  //  - 마왕 풍금 inst_boss 가 C4~C5(60~72)에서 울린다 → 4막 곡(battle4_*·ingame4)의 음높이 있는 반주 음(리드·패드·베이스·아르페지오)은 B3(59) 이하.
  //    3막 천장(D5 74)·엇박 천장(C5 72)도 그대로 지켜진다(더 낮으므로). 레인 악기는 모두 그 위: 풍금 60~72 < 용사 72~ < 힐러 76~ < 법사 84~.
  //  - 하이햇은 정박에만, 스네어 2·4박(3막과 같음). 예외: battle4_boss_final 의 '빠른 하이햇'(요청서 2번)은 8분음, 엇박은 0.6배로 약하게.
  //  - 리드 세기 0.6(3막 ACT3_LEAD 와 같음), 버스 비율은 엔진 그대로 → 반주 음량 상한도 3막과 같다.
  //  - 화음: 다장조/가단조(풍금 음 = 시작 곡 음 = C장조 온음계와 부딪히지 않게). G# 이 드는 E장조, 법사 idx 8 이 접히는 Bb·B 근음 화음은 쓰지 않는다.
  // 메인 모티브: battle4_boss 1~2마디(C장조 두 옥타브 아래), ingame4 1~2마디(D단조), battle4_crisis 1마디(가단조, 단조 모티브) — 음정·리듬 그대로.
  var ACT4_BPM = 130, ACT4_CEIL = 59, ACT4_LEAD = 0.6;
  // 낮은 패드(4막): 화음 3음·5음을 lo~hi 로 접어 2성부
  function padDeep(startBar, prog, vel, lo, hi) {
    var out = [];
    prog.forEach(function (p, i) {
      var parts = p.split('|'), len = 4 / parts.length;
      parts.forEach(function (sym, j) {
        var n = chordNotes(sym), b0 = (startBar + i) * 4 + j * len;
        out.push({ beat: b0, synth: 'inst_pad', note: fold(n[1], lo, hi), dur: len, vel: vel, track: 'pad' });
        out.push({ beat: b0, synth: 'inst_pad', note: fold(n[2], lo, hi), dur: len, vel: vel * 0.85, track: 'pad' });
      });
    });
    return out;
  }
  // 낮은 아르페지오(4막 2단계 층): 8분음 근-3-5-3 을 lo~hi 로 접음, 엇박 0.7배
  function arpDeep(startBar, prog, vel, lo, hi) {
    var out = [], ORDER = [0, 1, 2, 1];
    prog.forEach(function (p, i) {
      var parts = p.split('|'), len = 4 / parts.length;
      parts.forEach(function (sym, j) {
        var n = chordNotes(sym), b0 = (startBar + i) * 4 + j * len;
        for (var t = 0; t < len; t += 0.5) out.push({ beat: b0 + t, synth: 'inst_pad', note: fold(n[ORDER[(t * 2) % 4]], lo, hi), dur: 0.4, vel: t % 1 ? vel * 0.7 : vel, track: 'arp' });
      });
    });
    return out;
  }
  // 장난감 행진 스네어 '두룹'(마디 끝 16분음 2개, 4·8·12·16마디)
  function snareRoll(bars, vel) {
    var out = [];
    bars.forEach(function (b) { [3.5, 3.75].forEach(function (t) { out.push({ beat: b * 4 + t, synth: 'inst_snare', note: 0, dur: 0.25, vel: vel, track: 'drums' }); }); });
    return out;
  }
  var ACT4_DRUMS = { kick: [0, 1, 2, 3], kickVel: 1, snare: [1, 3], snareVel: 0.55, hat: [0, 1, 2, 3], hatVel: 0.24 };
  var P4 = ['inst_hero', 'inst_mage', 'inst_healer'];
  function act4Song(id, sc, chords) { scores[id] = withChords(sc, chords); kickEveryBeat(scores[id]); return scores[id]; }

  // ===== 10) battle4_boss 「대마왕 행진」 : 마왕전 1·2단계, A 8마디(C장조) + B 8마디(A단조). 장난감 행진 + 무게감 있는 베이스 =====
  // 리드는 두 옥타브 아래(G2~B3) '장난감 튜바' — 풍금·레인 악기 자리를 비우고 행진 걸음을 맡는다. layers: boss_s1(지휘봉) → boss_s2(왕관, +아르페지오)
  var BOSS_PROG_A = ['C', 'Am', 'F', 'G', 'Am', 'F', 'Dm|G', 'C'];
  var BOSS_PROG_B = ['Am', 'F', 'C', 'G', 'Am', 'Dm', 'F', 'G'];
  var BOSS_LEAD_A = ['A2/.5 C3/.5 F3/1 A3/1 F3/1', 'G3/1.5 F3/.5 D3/1 B2/1', 'A2/.5 C3/.5 E3/1 D3/.5 C3/.5 A2/1',
    'F3/1 A3/.5 F3/.5 C3/1 F3/1', 'D3/.5 F3/.5 A3/1 G3/.5 D3/.5 B2/1', 'C3/2 G2/1 r/1'];
  var BOSS_LEAD_B = ['E3/1 A3/1 E3/.5 C3/.5 A2/1', 'F3/1 C3/1 A2/1 r/1', 'G3/1 E3/1 C3/.5 E3/.5 G3/1', 'B3/1.5 A3/.5 G3/1 r/1',
    'A3/1 E3/.5 A3/.5 B3/1 A3/1', 'F3/1 D3/1 A2/1 D3/1', 'C3/.5 F3/.5 A3/1 G3/1 F3/1', 'D3/1 G3/1 B3/1.5 r/.5'];
  function bossCore(extra) {
    return [].concat(
      melody(0, MOTIF, 'inst_lead', ACT4_LEAD, 'lead', -24),
      melody(2, BOSS_LEAD_A, 'inst_lead', ACT4_LEAD, 'lead'),
      melody(8, BOSS_LEAD_B, 'inst_lead', ACT4_LEAD, 'lead'),
      bassLine(0, BOSS_PROG_A, 'quarter', 0.85), bassLine(8, BOSS_PROG_B, 'quarter', 0.85),
      arpDeep(0, BOSS_PROG_A, 0.28, 48, 59), arpDeep(8, BOSS_PROG_B, 0.28, 48, 59),
      snareRoll([3, 7, 11, 15], 0.32), extra);
  }
  (function () {
    var sc = act4Song('battle4_boss', {
      name: '대마왕 행진', bpm: ACT4_BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      events: sortEvents(bossCore(drums(0, 16, ACT4_DRUMS)))
    }, barChords(8, BOSS_PROG_B, barChords(0, BOSS_PROG_A)));
    sc.layers = {
      boss_s1: { tracks: ['lead', 'bass', 'drums'], party: P4.slice(), lead: { duty: 0.5 } },
      boss_s2: { tracks: ['lead', 'bass', 'drums', 'arp'], party: P4.slice(), lead: { duty: 0.5 } }
    };
  })();

  // ===== 11) battle4_boss_final 「그림자 대마왕」 : 마왕전 3단계. battle4_boss 와 같은 템포·박·조·화음·리드(16마디) + 낮은 패드(G2~G3) + 빠른 하이햇(8분음) =====
  // 엔진은 마디 경계에서 곡을 바꾼다(core/03-audio setTrack). 화음표가 같아 바뀐 순간에도 레인 악기 음(chordTone)이 같은 규칙으로 이어진다.
  (function () {
    var hats = [];
    for (var b = 0; b < 16; b++) for (var t = 0; t < 4; t += 0.5) hats.push({ beat: b * 4 + t, synth: 'inst_hat', note: 0, dur: 0.25, vel: t % 1 ? 0.15 : 0.26, track: 'drums' });
    var sc = act4Song('battle4_boss_final', {
      name: '그림자 대마왕', bpm: ACT4_BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      events: sortEvents(bossCore([].concat(
        drums(0, 16, { kick: [0, 1, 2, 3], kickVel: 1, snare: [1, 3], snareVel: 0.6 }), hats,
        padDeep(0, BOSS_PROG_A, 0.36, 43, 55), padDeep(8, BOSS_PROG_B, 0.36, 43, 55))))
    }, barChords(8, BOSS_PROG_B, barChords(0, BOSS_PROG_A)));
    var all = { tracks: ['lead', 'pad', 'bass', 'drums', 'arp'], party: P4.slice(), lead: { duty: 0.5 } };
    sc.layers = { boss_s3: all, boss_s1: JSON.parse(JSON.stringify(all)), boss_s2: JSON.parse(JSON.stringify(all)) };
  })();

  // ===== 12) battle4_crisis 「대마왕 위기」 : 마왕전 공용(파티 HP ≤ 30%), 4마디, A단조, 리드·베이스·드럼만(3막 위기곡 규칙) =====
  (function () {
    var prog = ['Am', 'F', 'Dm', 'Em'];
    var lead = ['F3/.5 E3/.5 C3/.5 A2/.5 C3/1.5 r/.5', 'D3/.5 F3/.5 A3/1 G3/.5 F3/.5 D3/1', 'E3/.5 G3/.5 B3/1 A3/.5 G3/.5 E3/1'];
    var sc = act4Song('battle4_crisis', {
      name: '대마왕 위기', bpm: ACT4_BPM, bars: 4, loop: true,
      sections: { A: [0, 16] },
      events: sortEvents([].concat(
        melody(0, [MOTIF_MINOR[0]], 'inst_lead', ACT4_LEAD, 'lead', -27),
        melody(1, lead, 'inst_lead', ACT4_LEAD, 'lead'),
        bassLine(0, prog, 'eighth', 0.85),
        drums(0, 4, ACT4_DRUMS), snareRoll([3], 0.32)
      ))
    }, barChords(0, prog));
    sc.layers = { act4: { tracks: ['lead', 'bass', 'drums'], party: P4.slice(), lead: { duty: 0.5 } } };
  })();

  // ===== 13) ingame4 「성문 암호」 : 4막 표지·막간(A 8마디, 조용히) / 성문 암호 mg_gate(B 8마디, 끊어 치는 장난스러운 긴장), D단조 =====
  (function () {
    var prog = ['Dm', 'Gm', 'C', 'F', 'Dm', 'Gm', 'A', 'Dm'];
    var leadA = ['G3/1 E3/1 C3/1 E3/1', 'F3/1.5 A3/.5 C3/2', 'D3/1 F3/.5 A3/.5 D3/2', 'G3/1 Bb3/1 G3/.5 D3/.5 Bb2/1', 'A2/.5 C#3/.5 E3/1 A3/1 G3/1', 'F3/1 E3/1 D3/2'];
    var leadB = ['D3/.5 r/.5 F3/.5 r/.5 A3/.5 G3/.5 F3/1', 'G3/.5 r/.5 Bb3/.5 r/.5 A3/.5 G3/.5 D3/1', 'E3/.5 G3/.5 C3/.5 G3/.5 E3/1 C3/1', 'F3/.5 A3/.5 C3/.5 A3/.5 F3/2',
      'A2/.5 D3/.5 F3/.5 D3/.5 A3/1 F3/1', 'Bb2/.5 D3/.5 G3/.5 D3/.5 Bb3/1 G3/1', 'C#3/.5 E3/.5 A3/1 G3/.5 E3/.5 C#3/1', 'D3/2 A2/1 r/1'];
    var sc = act4Song('ingame4', {
      name: '성문 암호', bpm: ACT4_BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      sectionFor: { act4_card: 'A', interlude: 'A', mg_gate: 'B' },
      events: sortEvents([].concat(
        melody(0, MOTIF_MINOR, 'inst_lead', 0.5, 'lead', -22),
        melody(2, leadA, 'inst_lead', 0.5, 'lead'),
        melody(8, leadB, 'inst_lead', ACT4_LEAD, 'lead'),
        padDeep(0, prog, 0.34, 48, 59), padDeep(8, prog, 0.3, 48, 59),
        bassLine(0, prog, 'half', 0.7), bassLine(8, prog, 'quarter', 0.8),
        drums(0, 8, { kick: [0, 2], kickVel: 0.6, snare: [1, 3], snareVel: 0.3 }),
        drums(8, 8, { kick: [0, 1, 2, 3], kickVel: 0.75, snare: [1, 3], snareVel: 0.4, hat: [0, 1, 2, 3], hatVel: 0.26 }),
        snareRoll([11, 15], 0.28)
      ))
    }, barChords(8, prog, barChords(0, prog)));
    sc.layers = { act4: { tracks: ['lead', 'pad', 'bass', 'drums'], party: P4.slice(), lead: {} } };
  })();
  AUDIO.act4Rules = { bpm: ACT4_BPM, bgmCeil: ACT4_CEIL, organ: [60, 72], tracks: ['battle4_boss', 'battle4_boss_final', 'battle4_crisis', 'ingame4'],
    fastHat: ['battle4_boss_final'], heroIdx: [3, 5], healerIdx: [4, 6], mageIdx: [6, 8], party: P4.slice(), minGap: 3 };

  // ===== 14) event_ending 「노래가 돌아왔어」 : 엔딩 전체(꾸벅 → 끝 → 만든 사람들 → 모험 기록 → 메뉴). 이벤트 곡 계열, 판정 없음 =====
  // 템포: 110 BPM = 시작 곡 「모험의 시작」과 같은 걸음(검사기 기본 템포, 막 번호 없는 곡). C장조 16마디.
  //  A(1~8마디): 시작 곡 선율 그대로 + 실로폰(용사 악기) 반짝 대선율·패드·통통 베이스 — 밝게 다시 부르기.
  //  B(9~16마디): 선율을 친구 악기가 이어 받는다 — 9·10 피리(힐러), 11 종(법사), 12 마왕 풍금이 마왕전 마지막 풍금 「레 미 파 솔 → 시」(c_b_organ2)에서
  //   멈췄던 곳까지 → 13마디 첫 박에 풍금이 도(C5)로 풀리고 다 같이 C장조. 15마디 끝 시(B4) → 16마디 도(C5)에서 한 번 더 풀린다.
  (function () {
    var prog = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F|G', 'C'];
    var title = ['G4/.5 C5/.5 E5/1 D5/.5 C5/.5 G5/1', 'A5/.5 G5/.5 E5/.5 C5/.5 D5/1.5 r/.5', 'A4/.5 C5/.5 F5/1 E5/.5 D5/.5 C5/1', 'D5/.5 E5/.5 F5/.5 G5/.5 B4/1.5 r/.5',
      'G4/.5 C5/.5 E5/1 D5/.5 C5/.5 G5/1', 'A5/.5 G5/.5 E5/.5 G5/.5 C6/1.5 r/.5', 'A5/1 F5/.5 A5/.5 G5/1 D5/.5 B4/.5', 'C5/3 r/1'];
    function bells(startBar, pr, vel) {   // 실로폰 대선율: 박마다 화음음 1·2·3·2(한 옥타브 위)
      var out = [];
      pr.forEach(function (p, i) {
        var parts = p.split('|'), len = 4 / parts.length;
        parts.forEach(function (sym, j) {
          var n = chordNotes(sym), b0 = (startBar + i) * 4 + j * len;
          for (var t = 0; t < len; t++) out.push({ beat: b0 + t, synth: 'inst_hero', note: n[[0, 1, 2, 1][t % 4]] + 12, dur: 0.5, vel: t ? vel * 0.7 : vel, track: 'bell' });
        });
      });
      return out;
    }
    var ev = [].concat(
      melody(0, title, 'inst_lead', 0.7, 'lead'),
      bells(0, prog, 0.45),
      melody(8, title.slice(0, 2), 'inst_healer', 0.75, 'flute'),
      melody(10, [title[2]], 'inst_mage', 0.8, 'celesta', 12),
      melody(11, ['D4/.5 E4/.5 F4/.5 G4/.5 B4/1.5 r/.5', 'C5/3 r/1'], 'inst_boss', 0.9, 'organ'),
      melody(12, ['C5/2 E5/1 G5/1', title[5], title[6], title[7]], 'inst_lead', 0.7, 'lead'),
      melody(14, ['r/3.5 B4/.5', 'C5/3 r/1'], 'inst_boss', 0.8, 'organ'),
      melody(12, ['C6/1 r/3'], 'inst_mage', 0.7, 'celesta', 12),
      bells(12, prog.slice(4), 0.45),
      padLine(0, prog, 0.4), padLine(8, prog, 0.4),
      bassLine(0, prog, 'quarter', 0.7), bassLine(8, prog, 'quarter', 0.75),
      drums(0, 16, { kick: [0, 1, 2, 3], kickVel: 0.5, snare: [1, 3], snareVel: 0.25, hat: EIGHTHS, hatVel: 0.16 })
    );
    var sc = act4Song('event_ending', {
      name: '노래가 돌아왔어', bpm: BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      events: sortEvents(ev)
    }, barChords(8, prog, barChords(0, prog)));
    sc.layers = { ending: { tracks: ['lead', 'bell', 'flute', 'celesta', 'organ', 'pad', 'bass', 'drums'], party: [], lead: {} } };
    sc.resolve = { stuck: 'B4', bar: 12, to: 'C5', memo: '마왕전 c_b_organ2 마지막 음(시)이 13마디 첫 박 도(C5)로 풀림' };
  })();

  // ---------- 마왕 풍금 음높이(task#370) — 셀 enemyPitches / defendMelody.fallbackByPhase ----------
  // 시작 곡 「모험의 시작」 첫 선율(1~4마디: 솔도 미- 레도 솔- | 라솔 미도 레-- | 라도 파- 미레 도- | 레미파솔 시--)에서 뽑은 음. 음 개수는 자리표 그대로.
  //  - c_b_organ(4)  도 미 레 도      = 1마디(못갖춘 솔 뒤) C·E·D·C
  //  - c_b_baton(2)  라 솔            = 2마디 첫 두 음 A·G (자리표와 같은 음 — 우연히 이미 선율 음)
  //  - c_b_crown(3)  미 도 레         = 2마디 끝 E·C·D (레에서 멈춤 = 아직 덜 돌아옴)
  //  - c_b_organ2(5) 레 미 파 솔 시   = 4마디 D·E·F·G·B (시에서 멈춤 → event_ending 13마디에서 도로 풀림)
  //  - fallbackByPhase(셀에 음표가 없는 적 노트, 셀 안 k번째 적 노트 → [k % 4]): 1단계 솔 도 미 레(곡 첫 네 음) / 2단계 솔 라 솔 미 / 3단계 레 미 파 솔
  //  단조·트릴·한 음 꾸밈으로 시작하는 유명한 오르간 곡 첫머리와 달리 모두 장조 온음계 차례걸음이다(사람 귀 확인 항목).
  AUDIO.act4Pitches = {
    cells: { c_b_organ: ['C4', 'E4', 'D4', 'C4'], c_b_baton: ['A4', 'G4'], c_b_crown: ['E4', 'C4', 'D4'], c_b_organ2: ['D4', 'E4', 'F4', 'G4', 'B4'] },
    fallbackByPhase: [['G4', 'C4', 'E4', 'D4'], ['G4', 'A4', 'G4', 'E4'], ['D4', 'E4', 'F4', 'G4']]
  };
  // AUDIO.bossTone(cell, step, phase, defendMelody) -> MIDI(60~72) 또는 null(셀 없음·음 없음 → 엔진은 지금 경로 enemyTone/guardTone)
  //  - cell: 데이터 셀(lanes.enemy '01' 문자열), step: 셀 안 8분음 칸(노트의 step — 시범 노트와 실제 노트가 같은 값), phase: 0부터.
  //  - k = 그 칸 앞에 있는 적 노트 수(셀 안 몇 번째 적 노트). 음 = cell.enemyPitches[k] → 없으면 defendMelody.fallbackByPhase[phase][k % 길이].
  //    셀 안 차례로 정하므로 같은 셀의 시범과 직접 입력이 언제나 같은 음이다(전투 전체 누적 순번은 시범·실제가 달라져 쓰지 않음).
  //  - 음이름('C4') 또는 MIDI 숫자. 결과는 C4~C5(60~72)로 접는다(synth ENEMY_REG.boss 와 같음).
  function bossTone(cell, step, phase, defendMelody) {
    if (!cell) return null;
    var lane = cell.lanes && cell.lanes.enemy, st = Math.floor(+step), k = 0, i;
    if (!isFinite(st) || st < 0) st = 0;
    if (typeof lane === 'string') { for (i = 0; i < st && i < lane.length; i++) if (lane.charAt(i) === '1') k++; }
    else k = Math.floor(st / 2);
    var name = cell.enemyPitches && cell.enemyPitches[k];
    if (name == null) {
      var fb = defendMelody && defendMelody.fallbackByPhase, ph = Math.max(0, Math.floor(+phase) || 0);
      var row = fb && (fb[Math.min(ph, fb.length - 1)]);
      if (row && row.length) name = row[k % row.length];
    }
    if (name == null) return null;
    var m = typeof name === 'number' ? Math.round(name) : midi(String(name));
    while (m < 60) m += 12;
    while (m > 72) m -= 12;
    return m;
  }
  bossTone.LOW = 60;
  bossTone.HIGH = 72;
  AUDIO.bossTone = bossTone;


  // ======================================================================
  // ===== task#394(TASK#397) 엔딩 크레딧 곡 재구성 + 컷씬 곡 + 3막 전투곡 다시 만듦 (후보 사본 — 덧붙이기만) =====
  // 근거(최신 우선): docs/구체화/아트·사운드 요청서 — 사용자 결정 반영.md 8장, 엔딩 재설계.md 4장(시간표 110 BPM)·6-0(셔터)·7장(곡 구조)·13장, 결정 기록 113~121행(배경음악 6곡).
  // 위 14) event_ending 을 같은 이름으로 다시 만든다(이 블록이 덮어씀). 판정 없는 이벤트 곡이라 레인 음역 규칙은 없다. 박수 없음.
  // 하프타임 느낌: 킥은 박마다 하나(곡 계약 그대로)지만 1박만 세고 3박은 중간, 2·4박은 아주 약하게 + 스네어는 3박에만 + 하이햇은 정박에만 작게.
  function halfDrums(startBar, nBars, k) {
    var out = [], KV = [0.5, 0.16, 0.32, 0.16];
    k = k || 1;
    for (var b = startBar; b < startBar + nBars; b++) for (var t = 0; t < 4; t++) {
      out.push({ beat: b * 4 + t, synth: 'inst_kick', note: 0, dur: 0.25, vel: KV[t] * k, track: 'drums' });
      out.push({ beat: b * 4 + t, synth: 'inst_hat', note: 0, dur: 0.25, vel: (t % 2 ? 0.08 : 0.12) * k, track: 'drums' });
      if (t === 2) out.push({ beat: b * 4 + t, synth: 'inst_snare', note: 0, dur: 0.25, vel: 0.24 * k, track: 'drums' });
    }
    return out;
  }
  // 실로폰 대선율(용사 악기): 박마다 화음음 1·2·3·2, 한 옥타브 위
  function endBells(startBar, pr, v) {
    var out = [];
    pr.forEach(function (p, i) {
      var parts = p.split('|'), len = 4 / parts.length;
      parts.forEach(function (sym, j) {
        var n = chordNotes(sym), b0 = (startBar + i) * 4 + j * len;
        for (var t = 0; t < len; t++) out.push({ beat: b0 + t, synth: 'inst_hero', note: n[[0, 1, 2, 1][t % 4]] + 12, dur: 0.5, vel: t ? v * 0.7 : v, track: 'bell' });
      });
    });
    return out;
  }
  // 합주 덧칠: 힐러 피리(화음 3음 +12, 2박) + 법사 종(마디 첫 박 근음 +24)
  function endTutti(startBar, pr, v) {
    var out = [];
    pr.forEach(function (p, i) {
      var n = chordNotes(p.split('|')[0]), b0 = (startBar + i) * 4;
      out.push({ beat: b0, synth: 'inst_healer', note: n[1] + 12, dur: 1.8, vel: 0.6 * v, track: 'flute' });
      out.push({ beat: b0 + 2, synth: 'inst_healer', note: n[2] + 12, dur: 1.8, vel: 0.5 * v, track: 'flute' });
      out.push({ beat: b0, synth: 'inst_mage', note: n[0] + 24, dur: 1, vel: 0.6 * v, track: 'celesta' });
    });
    return out;
  }
  var END_TITLE = ['G4/.5 C5/.5 E5/1 D5/.5 C5/.5 G5/1', 'A5/.5 G5/.5 E5/.5 C5/.5 D5/1.5 r/.5', 'A4/.5 C5/.5 F5/1 E5/.5 D5/.5 C5/1', 'D5/.5 E5/.5 F5/.5 G5/.5 B4/1.5 r/.5',
    'G4/.5 C5/.5 E5/1 D5/.5 C5/.5 G5/1', 'A5/.5 G5/.5 E5/.5 G5/.5 C6/1.5 r/.5', 'A5/1 F5/.5 A5/.5 G5/1 D5/.5 B4/.5', 'C5/3 r/1'];
  // 캐릭터 한 소절(블록 앞 2마디): C4~C5 자리 기준. 'A' = 화음 C·Am 위, 'F' = 화음 F·G 위. 악기마다 옥타브(shift)만 옮겨 그 악기 음역 안에 통째로 들어가게(접혀서 윤곽이 깨지지 않게).
  var END_PHRASE = { A: ['C4/.5 E4/.5 G4/1 E4/.5 D4/.5 C4/1', 'A4/1 G4/.5 E4/.5 G4/2'], F: ['F4/.5 A4/.5 C5/1 A4/.5 G4/.5 F4/1', 'D4/1 G4/.5 B4/.5 G4/2'] };
  var END_PROG5 = { A: ['C', 'Am', 'F', 'G', 'C|G'], F: ['F', 'G', 'Em', 'Am', 'Dm|G'] };
  var END_LEAD5 = { A: [END_TITLE[2], END_TITLE[3], 'C5/2 r/2'], F: ['B4/.5 E5/.5 G5/1 E5/.5 D5/.5 B4/1', 'C5/1 E5/.5 A5/.5 G5/1 E5/1', 'F5/2 r/2'] };
  var END_TAG = 'r/2 D4/1 G4/1';   // 블록 마지막 마디 뒤 2박: 그 캐릭터 악기가 한 번 더 대답(G 화음음)
  // 크레딧 블록(엔딩 재설계.md 3-4·11장 blocks 와 같은 차례·마디). who = 블록 앞 소절을 맡는 악기.
  var END_WHO = {
    hero: { synth: 'inst_hero', shift: 12, ph: 'A' }, mage: { synth: 'inst_mage', shift: 24, ph: 'F' }, healer: { synth: 'inst_healer', shift: 12, ph: 'A', dur: true },
    t1: { synth: 'inst_tambourine', shift: 24, ph: 'F' }, t2: { synth: 'inst_brush', shift: 0, ph: 'A' }, t3: { synth: 'inst_whistle', shift: 36, ph: 'A' },
    t4: { synth: 'inst_ladle', shift: 0, ph: 'F' }, t5: { synth: 'demo_lullaby', shift: -12, ph: 'F' }, t6: { synth: 'demo_hoop', shift: 36, ph: 'A' }
  };
  var END_BLOCKS = [
    { id: 'open', bars: 2 }, { id: 'M1', bars: 6, who: 'all' }, { id: 'M2', bars: 6, who: 'all' },
    { id: 'C1', bars: 5, who: 'hero' }, { id: 'C2', bars: 5, who: 'mage' }, { id: 'C3', bars: 5, who: 'healer' },
    { id: 'C4', bars: 5, who: 't1' }, { id: 'C5', bars: 5, who: 't2' }, { id: 'C6', bars: 5, who: 't3' }, { id: 'C7', bars: 5, who: 't4' },
    { id: 'C8', bars: 5, who: 't5' }, { id: 'C9', bars: 5, who: 't6' }, { id: 'C10', bars: 6, who: 'boss' },
    { id: 'outro', bars: 4, who: 'all' }, { id: 'close', bars: 2 }
  ];
  function endVoice(w, startBar, strs, v) {
    var ev = melody(startBar, strs, w.synth, v, 'voice', w.shift);
    if (!w.dur) ev.forEach(function (e) { e.dur = Math.min(e.dur, 1); });   // 타악·종 악기는 짧게(BGM dur 는 쓰지 않음), 힐러 피리만 음 길이
    return ev;
  }
  (function () {
    var ev = [], prog = [], bar = 0, blocks = [];
    function put(pr, list) { prog = prog.concat(pr); ev = ev.concat(list); }
    // --- A 8마디: 꾸벅 인사·「끝」. 시작 곡 선율을 밝게 + 빼앗긴 노래(마왕전 c_b_organ2 레 미 파 솔 → 시)가 5마디 첫 박 도로 풀림 ---
    var progA = ['C', 'Am', 'F', 'G', 'C', 'Am', 'F|G', 'C'];
    put(progA, [].concat(
      melody(0, END_TITLE, 'inst_lead', 0.7, 'lead'),
      endBells(0, progA, 0.42),
      melody(3, ['D4/.5 E4/.5 F4/.5 G4/.5 B4/1.5 r/.5', 'C5/2 r/2', 'C5/1 r/3', 'r/3.5 B4/.5', 'C5/3 r/1'], 'inst_boss', 0.85, 'organ'),
      padLine(0, progA, 0.36), bassLine(0, progA, 'quarter', 0.7), halfDrums(0, 8)));
    bar = 8;
    var B0 = bar;
    END_BLOCKS.forEach(function (bl) {
      var s = bar, pr, list = [];
      if (bl.id === 'open') {           // 앨범이 펼쳐진다: 오르골 한 줄 + 패드
        pr = ['F', 'G'];
        list = [].concat(melody(s, ['C6/1 E6/1 F6/1 A6/1', 'G6/2 D6/1 B5/1'], 'inst_musicbox', 0.5, 'musicbox'), padLine(s, pr, 0.3), bassLine(s, pr, 'half', 0.6), halfDrums(s, 2, 0.7));
      } else if (bl.id === 'M1' || bl.id === 'M2') {   // 제작 정보: 다 같이(리드 + 실로폰 + 피리 + 종)
        pr = bl.id === 'M1' ? ['C', 'Am', 'F', 'G', 'F|G', 'C'] : ['Am', 'F', 'C', 'G', 'F|G', 'C'];
        var lead = bl.id === 'M1' ? [END_TITLE[0], END_TITLE[1], END_TITLE[2], END_TITLE[3], END_TITLE[6], 'C5/3 r/1']
          : ['E5/1 C5/.5 E5/.5 A5/1 G5/1', 'F5/1 A5/.5 F5/.5 C5/2', 'E5/.5 G5/.5 C6/1 G5/.5 E5/.5 C5/1', 'D5/.5 G5/.5 B5/1 A5/.5 G5/.5 D5/1', END_TITLE[6], 'C5/3 r/1'];
        list = [].concat(melody(s, lead, 'inst_lead', 0.6, 'lead'), endBells(s, pr, 0.38), endTutti(s, pr, 1), padLine(s, pr, 0.32), bassLine(s, pr, 'quarter', 0.7), halfDrums(s, 6));
      } else if (bl.id === 'C10') {     // 마왕 장난감 풍금: 빼앗긴 노래 레 미 파 솔 시 → 도(이번엔 처음부터 풀린다) + 리드가 받아 마무리
        pr = ['G', 'C', 'Am', 'F', 'Dm|G', 'C'];
        list = [].concat(
          melody(s, ['D4/.5 E4/.5 F4/.5 G4/.5 B4/1.5 r/.5', 'C5/2 E4/1 G4/1'], 'inst_boss', 0.9, 'voice'),
          melody(s + 2, ['E5/1 C5/.5 E5/.5 A5/1 G5/1', 'F5/1 A5/.5 F5/.5 C5/2', 'D5/.5 F5/.5 A5/1 G5/.5 D5/.5 B4/1', 'C5/3 r/1'], 'inst_lead', 0.55, 'lead'),
          melody(s + 5, [END_TAG.replace('D4/1 G4/1', 'E4/1 C5/1')], 'inst_boss', 0.8, 'voice'),
          padLine(s, pr, 0.32), bassLine(s, pr, 'half', 0.65), halfDrums(s, 6));
      } else if (bl.id === 'outro') {   // 마무리는 모두: 박마다 한 명씩 한 음(용사→…→풍금) 뒤 다 같이
        pr = ['F', 'G', 'Em|Am', 'Dm|G'];
        var order = ['inst_hero', 'inst_mage', 'inst_healer', 'inst_tambourine', 'inst_brush', 'inst_whistle', 'inst_ladle', 'demo_lullaby', 'demo_hoop', 'inst_boss'];
        order.forEach(function (n, i) {
          var b = s * 4 + i, ch = chordNotes(pr[Math.floor(i / 4)].split('|')[(i % 4) < 2 ? 0 : pr[Math.floor(i / 4)].split('|').length - 1]);
          list.push({ beat: b, synth: n, note: ch[i % 3] + 12, dur: n === 'inst_healer' ? 0.9 : 0.5, vel: 0.75, track: 'voice' });
        });
        list = list.concat(
          melody(s, [END_TITLE[2], END_TITLE[3], 'E5/1 G5/1 A5/1 C6/1', 'D6/1 C6/1 B5/1 G5/1'], 'inst_lead', 0.55, 'lead'),
          endBells(s + 2, pr.slice(2), 0.4), endTutti(s + 2, pr.slice(2), 1),
          [{ beat: (s + 2) * 4 + 2, synth: 'inst_boss', note: 69, dur: 1, vel: 0.7, track: 'voice' }, { beat: (s + 3) * 4 + 2, synth: 'inst_boss', note: 67, dur: 1, vel: 0.7, track: 'voice' }],
          padLine(s, pr, 0.32), bassLine(s, pr, 'quarter', 0.7), halfDrums(s, 4));
      } else if (bl.id === 'close') {   // 닫는 칸: 줄이 위로 빠진다 — 길게 C
        pr = ['C', 'C'];
        list = [].concat(melody(s, ['E5/2 G5/2', 'C6/3 r/1'], 'inst_lead', 0.5, 'lead'), endBells(s, pr, 0.3), padLine(s, pr, 0.3), bassLine(s, pr, 'half', 0.6), halfDrums(s, 2, 0.8));
      } else {                          // C1~C9: 앞 2마디 그 캐릭터 악기 한 소절 → 리드가 받고 → 마지막 마디 뒤 2박 캐릭터 대답
        var w = END_WHO[bl.who];
        pr = END_PROG5[w.ph];
        list = [].concat(
          endVoice(w, s, END_PHRASE[w.ph], 0.9),
          endVoice(w, s + 4, [END_TAG], 0.8),
          melody(s + 2, END_LEAD5[w.ph], 'inst_lead', 0.5, 'lead'),
          padLine(s, pr, 0.3), bassLine(s, pr, 'half', 0.62), halfDrums(s, 5));
      }
      if (pr.length !== bl.bars) throw new Error('scores: 엔딩 블록 마디 ' + bl.id);
      blocks.push({ id: bl.id, who: bl.who || null, bars: bl.bars, startBar: s - B0, songBar: s });
      put(pr, list);
      bar += bl.bars;
    });
    var Bn = bar - B0;
    // --- 고리 4마디: 셔터 안내 대기(키를 누를 때까지 반복). 부드러운 긴 음 + 실로폰 ---
    var progL = ['C', 'Am', 'F', 'G'], L0 = bar;
    put(progL, [].concat(melody(L0, ['E5/2 G5/2', 'A5/2 E5/2', 'F5/1 A5/1 C6/2', 'B5/2 D5/2'], 'inst_lead', 0.45, 'lead'),
      endBells(L0, progL, 0.3), padLine(L0, progL, 0.3), bassLine(L0, progL, 'half', 0.6), halfDrums(L0, 4, 0.8)));
    bar += 4;
    var sc = scores.event_ending = withChords({
      name: '노래가 돌아왔어', bpm: BPM, bars: bar, loop: true,
      sections: { A: [0, 32], B: [B0 * 4, (B0 + Bn) * 4], L: [L0 * 4, (L0 + 4) * 4] },
      events: sortEvents(ev)
    }, barChords(0, prog));
    kickEveryBeat(sc);
    sc.layers = { ending: { tracks: ['lead', 'bell', 'flute', 'celesta', 'organ', 'voice', 'musicbox', 'pad', 'bass', 'drums'], party: [], lead: {} } };
    sc.resolve = { stuck: 'B4', bar: 4, to: 'C5', memo: '마왕전 c_b_organ2 마지막 음(시)이 A 4마디 끝 → 5마디 첫 박 도(C5)로 풀림' };
    // 엔진 연결(patch_r394_core.diff): 구간 A·B 는 한 번, 끝나면 고리 L 로 이어서 반복. 셔터는 따로 곡 event_ending_shutter(C + 꼬리).
    sc.ending = { then: { A: 'L', B: 'L' }, loop: 'L', shutterTrack: 'event_ending_shutter', blocks: blocks, bBars: Bn };
    // 지금 엔진(패치 전)은 이 곡 전체(A+B+고리)를 그대로 반복한다 — 셔터 카운트 소리는 이 곡에 없어 엉뚱한 때 울리지 않는다.
  })();
  // --- event_ending_shutter: C 2마디(카운트인 + 「하나·둘·셋!」, 셋 박 = 마지막 화음) + 꼬리 3마디(여운 → 오르골 첫 소절 → 조용히). 엔딩 재생기(patch_r394_core.diff)는 한 번만 재생 ---
  //   loop: true 는 곡 계약(모든 곡이 루프 경계에서 박마다 킥 하나 — game/tests/audio-stage2)을 지키려는 표시일 뿐이다. 기본 재생기로 이 곡을 직접 setTrack 하지 않는다.
  (function () {
    var ev = [], C = ['G', 'G|C'], T = ['C', 'C', 'C'];
    for (var t = 0; t < 4; t++) ev.push({ beat: t, synth: 'countin', note: 0, dur: 0.2, vel: 0.5, track: 'count' });                      // 카운트인 똑딱
    [0, 1, 2].forEach(function (st) { ev.push({ beat: 4 + st, synth: 'sfx_count', note: [76, 76, 79][st], dur: 0.11, vel: 1, track: 'count', step: st }); });   // 하나·둘·셋!
    var FIN = 6;   // 「셋!」 = 2마디 3박(곡 시작부터 6박)
    ev = ev.concat(
      melody(0, ['D5/2 B4/2', 'D5/1 B4/1 r/2'], 'inst_lead', 0.4, 'lead'),
      padLine(0, ['G'], 0.28), bassLine(0, ['G'], 'half', 0.55),
      [{ beat: 4, synth: 'inst_pad', note: 71, dur: 2, vel: 0.26, track: 'pad' }, { beat: 4, synth: 'inst_pad', note: 74, dur: 2, vel: 0.22, track: 'pad' }],
      // 마지막 화음(셋!): C장조 — 패드 3음 + 베이스 + 리드 + 실로폰·종·피리 한꺼번에, 패드·베이스는 꼬리까지 길게(4박)
      [64, 67, 72].map(function (n, i) { return { beat: FIN, synth: 'inst_pad', note: n, dur: 4, vel: 0.34 - i * 0.03, track: 'pad' }; }),
      [{ beat: FIN, synth: 'inst_bass', note: 36, dur: 4, vel: 0.7, track: 'bass' }, { beat: FIN, synth: 'inst_lead', note: 84, dur: 2.5, vel: 0.55, track: 'lead' },
        { beat: FIN, synth: 'inst_hero', note: 84, dur: 0.5, vel: 0.7, track: 'bell' }, { beat: FIN, synth: 'inst_mage', note: 91, dur: 1, vel: 0.6, track: 'celesta' },
        { beat: FIN, synth: 'inst_healer', note: 76, dur: 2, vel: 0.5, track: 'flute' }, { beat: FIN, synth: 'inst_snare', note: 0, dur: 0.25, vel: 0.3, track: 'drums' }],
      // 꼬리: 오르골로 시작 곡 첫 소절 한 번(G5 C6 E6 …, 도로 끝냄), 그 밑 C 패드 아주 작게. 5마디째는 빈 마디(조용히)
      melody(2, ['G5/.5 C6/.5 E6/1 D6/.5 C6/.5 G6/1', 'A6/.5 G6/.5 E6/.5 D6/.5 C6/2', 'r/4'], 'inst_musicbox', 0.55, 'musicbox'),
      [{ beat: 8, synth: 'inst_pad', note: 64, dur: 8, vel: 0.14, track: 'pad' }, { beat: 8, synth: 'inst_pad', note: 67, dur: 8, vel: 0.12, track: 'pad' }]);
    // 킥은 곡 계약대로 박마다 하나 — 셋 박까지는 하프타임 세기, 그 뒤 여운·꼬리(7~19박)는 거의 안 들리는 0.06(조용히)
    for (var k = 0; k < 20; k++) ev.push({ beat: k, synth: 'inst_kick', note: 0, dur: 0.25, vel: k > FIN ? 0.06 : [0.5, 0.16, 0.32, 0.16][k % 4] * (k === FIN ? 1.2 : 1), track: 'drums' });
    var sc = scores.event_ending_shutter = withChords({ name: '하나, 둘, 셋!', bpm: BPM, bars: 5, loop: true, sections: { C: [0, 8], T: [8, 20] }, events: sortEvents(ev) }, barChords(0, C.concat(T)));
    sc.layers = { ending: { tracks: ['lead', 'bell', 'flute', 'celesta', 'musicbox', 'count', 'pad', 'bass', 'drums'], party: [], lead: {} } };
    sc.shutter = { beat: FIN, countBeats: [4, 5, 6], countInBars: 1, quietKickFrom: FIN + 1, memo: '셋 박(6박) = 셔터 노트 시각 = 마지막 화음. 7박부터 킥 0.06(꼬리 조용히)' };
  })();

  // ===== event_cutscene 「이야기가 움직일 때」 : 컷씬(이야기 전환 대사 장면) 전용, 110 BPM 하프타임, C장조 16마디 반복 =====
  // 근거: 아트·사운드 요청서 8장 9번(110 BPM 하프타임 확정 — 부장 2026-11-25, ART-1c 의 100 은 BPM 조정 P-1 로 110). 곡 ID 는 기술 task398 R.cutsceneTrackFor 가 쓰는 'event_cutscene'
  //   (요청서 표기 `cutscene` 과 다름 — 같은 곡). 쓰는 곳은 기술 코드가 고른다: 오프닝, 법사·힐러 합류(interlude_d·g), 각 전투 처치 직후 대사, 마왕 처치 대사.
  // 시작 곡 모티브(G-C-E …)를 1~2마디에 긴 음으로 늘려 이야기 분위기로 → 9~10마디에 원래 리듬으로 한 번. 판정 없음. 1막 템포(110)와 같아 빌드 악보 검사 그대로 통과.
  (function () {
    var prog = ['C', 'Am', 'F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'Am', 'F', 'G', 'F', 'G', 'F|G', 'C'];
    var lead = ['G4/1 C5/1 E5/2', 'D5/1 C5/1 A4/2', 'A4/1 C5/1 F5/2', 'E5/1.5 D5/.5 B4/2', 'G4/1 B4/1 E5/2', 'C5/1 E5/1 A5/2', 'F5/1 E5/1 D5/1 A4/1', 'B4/2 D5/2',
      MOTIF[0], 'A5/.5 G5/.5 E5/.5 C5/.5 D5/2', 'C5/1 A4/1 F5/2', 'D5/1 G5/1 B4/2', 'A4/1 C5/1 F5/1 A5/1', 'G5/1.5 F5/.5 D5/2', 'C5/1 A4/1 B4/1 D5/1', 'C5/3 r/1'];
    var sc = scores.event_cutscene = withChords({
      name: '이야기가 움직일 때', bpm: BPM, bars: 16, loop: true, sections: { A: [0, 64] },
      events: sortEvents([].concat(melody(0, lead, 'inst_lead', 0.45, 'lead'), padLine(0, prog, 0.32), bassLine(0, prog, 'half', 0.55), halfDrums(0, 16, 0.75)))
    }, barChords(0, prog));
    kickEveryBeat(sc);
    sc.layers = { cutscene: { tracks: ['lead', 'pad', 'bass', 'drums'], party: [], lead: {} } };
  })();

  // ===== 3막 전투곡 다시 만듦(요청서 8장 6·7번) — 120 BPM, 3막 규칙 그대로(음높이 BGM ≤ D5 74, 엇박 ≤ C5 72, 하이햇 정박, 스네어 2·4, 리드 ≤ 0.6, 킥 박마다) =====
  // 적 음역이 바뀌었다: t5 실로폰 C3~C4(48~60) → battle3_t5 반주는 이 자리를 비운다(베이스 근음만 C2~B2 36~47, 패드·리드·오르골 아르페지오는 D4 62 이상).
  function rootBass(startBar, prog, beats, vel) {   // 근음만(5음 없음) — 5음을 두면 C3~G3(실로폰 자리)로 올라온다
    var out = [];
    prog.forEach(function (p, i) {
      var parts = p.split('|'), len = 4 / parts.length;
      parts.forEach(function (sym, j) {
        var root = fold(chordNotes(sym)[0], 36, 47), b0 = (startBar + i) * 4 + j * len;
        beats.forEach(function (t) { if (t < len) out.push({ beat: b0 + t, synth: 'inst_bass', note: root, dur: Math.min(beats.length > 2 ? 0.9 : 1.8, len - t), vel: vel, track: 'bass' }); });
      });
    });
    return out;
  }
  function padRange(startBar, prog, vel, lo, hi) {
    var out = [];
    prog.forEach(function (p, i) {
      var parts = p.split('|'), len = 4 / parts.length;
      parts.forEach(function (sym, j) {
        var n = chordNotes(sym), b0 = (startBar + i) * 4 + j * len;
        out.push({ beat: b0, synth: 'inst_pad', note: fold(n[1], lo, hi), dur: len, vel: vel, track: 'pad' });
        out.push({ beat: b0, synth: 'inst_pad', note: fold(n[2], lo, hi), dur: len, vel: vel * 0.85, track: 'pad' });
      });
    });
    return out;
  }
  // 아르페지오: 8분음, 화음 구성음을 lo~hi 안에서 낮은 것부터 늘어놓고 order 차례로(엇박 0.7배)
  function arpRange(startBar, prog, vel, lo, hi, synth, order, track) {
    var out = [];
    prog.forEach(function (p, i) {
      var parts = p.split('|'), len = 4 / parts.length;
      parts.forEach(function (sym, j) {
        var pcs = chordNotes(sym).map(function (n) { return n % 12; }), pool = [];
        for (var m = lo; m <= hi; m++) if (pcs.indexOf(m % 12) >= 0) pool.push(m);
        var b0 = (startBar + i) * 4 + j * len;
        for (var t = 0; t < len; t += 0.5) {
          var k = order[(t * 2) % order.length], off = t % 1 !== 0;
          out.push({ beat: b0 + t, synth: synth, note: pool[Math.min(k, pool.length - 1)], dur: 0.45, vel: off ? vel * 0.7 : vel, track: track || 'arp' });
        }
      });
    });
    return out;
  }
  // ===== 6) battle3_t5 「자장가 동굴」 : 전투 5 자장가 거인, A 8마디 + B 8마디, F장조. 졸린 듯 부드럽지만 박은 또렷하게 =====
  // 리드(사인)는 흔들리는 자장가 선율(직접 만듦, 길게 끌고 2박마다 내려앉음). layers: t5_s1(자장가 거인) → t5_s2(꿈나라 거인, +오르골 아르페지오)
  (function () {
    var progA = ['F', 'Dm', 'Gm', 'C', 'F', 'Am', 'Gm|C', 'F'];
    var progB = ['Dm', 'Am', 'Gm', 'C', 'F', 'Dm', 'Gm', 'C'];
    var leadA = ['A4/1.5 G4/.5 F4/1 A4/1', 'D5/1.5 C5/.5 A4/2', 'Bb4/1 A4/.5 G4/.5 D4/1 G4/1', 'E4/1 G4/1 C5/2',
      'A4/1.5 G4/.5 F4/1 A4/1', 'C5/1 A4/1 E4/1 A4/1', 'D5/1 Bb4/1 G4/1 E4/1', 'F4/3 r/1'];
    var leadB = ['F4/1 A4/1 D5/2', 'E4/1 A4/1 C5/2', 'D4/1 G4/1 Bb4/2', 'C5/1.5 Bb4/.5 G4/2',
      'A4/1 C5/1 A4/1 F4/1', 'D5/1.5 C5/.5 A4/1 F4/1', 'G4/1 Bb4/1 D5/1 Bb4/1', 'C5/2 G4/1 r/1'];
    var sc = act3Song('battle3_t5', {
      name: '자장가 동굴', bpm: ACT3_BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      events: sortEvents([].concat(
        melody(0, leadA, 'inst_lead', 0.55, 'lead'), melody(8, leadB, 'inst_lead', ACT3_LEAD, 'lead'),
        padRange(0, progA, 0.3, 62, 72), padRange(8, progB, 0.3, 62, 72),
        rootBass(0, progA, [0, 2], 0.55), rootBass(8, progB, [0, 1, 2, 3], 0.55),   // 베이스 2배음이 실로폰 기음(C3~C4)과 같은 높이라 세기를 낮춤(check_r394 D)
        arpRange(0, progA, 0.22, 62, 72, 'inst_musicbox', [0, 1, 2, 1, 2, 1, 0, 1]), arpRange(8, progB, 0.22, 62, 72, 'inst_musicbox', [0, 1, 2, 1, 2, 1, 0, 1]),
        drums(0, 16, { kick: [0, 1, 2, 3], kickVel: 0.55, snare: [1, 3], snareVel: 0.35, hat: [0, 1, 2, 3], hatVel: 0.2 })   // 킥 첫소리(150Hz)가 실로폰 기음 자리라 졸린 곡답게 작게 — 박은 하이햇·스네어가 함께 세운다(check_r394 D)
      ))
    }, barChords(8, progB, barChords(0, progA)));
    sc.layers = {
      t5_s1: { tracks: ['lead', 'pad', 'bass', 'drums'], party: P3.slice(), lead: { wave: 'sine' } },
      t5_s2: { tracks: ['lead', 'pad', 'bass', 'drums', 'arp'], party: P3.slice(), lead: { wave: 'sine' } }
    };
  })();
  // ===== 7) battle3_t6 「회오리 성문」 : 전투 6 훌라후프 회오리, A 8마디 + B 8마디, A단조(화성단음계 G#). 3막에서 가장 긴장 — 빙글빙글 도는 아르페지오 =====
  // 화음 차례는 지금 곡과 같다(적 선율 ENEMY_LINE3.battle3_t6 그대로 맞음). 아르페지오는 1단계부터(회오리의 정체), 오르내리며 돈다. layers: t6_s1 → t6_s2(대회오리, +패드)
  (function () {
    var progA = ['Am', 'F', 'Dm', 'E', 'Am', 'F', 'Dm|E', 'Am'];
    var progB = ['F', 'G', 'C', 'E', 'Dm', 'Am', 'Dm|E', 'E'];
    var leadA = ['A4/.5 C5/.5 B4/.5 A4/.5 E4/1 A4/1', 'F4/.5 A4/.5 C5/1 A4/.5 F4/.5 C5/1', 'D5/1 A4/.5 F4/.5 D4/1 F4/1', 'G#4/.5 B4/.5 D5/1 B4/.5 G#4/.5 E4/1',
      'C5/.5 B4/.5 A4/.5 E4/.5 A4/1 C5/1', 'A4/.5 C5/.5 F4/1 A4/.5 C5/.5 D5/1', 'D5/.5 C5/.5 A4/1 B4/.5 G#4/.5 E4/1', 'A4/2 E4/1 r/1'];
    var leadB = ['C5/1 A4/.5 F4/.5 C5/1 A4/1', 'D5/1 B4/.5 G4/.5 D5/1 B4/1', 'C5/.5 G4/.5 E4/1 G4/.5 C5/.5 E4/1', 'B4/1 G#4/1 E4/1 G#4/1',
      'F4/.5 A4/.5 D5/1 A4/.5 F4/.5 D4/1', 'E4/1 A4/.5 C5/.5 B4/1 A4/1', 'D4/.5 F4/.5 A4/1 G#4/1 B4/1', 'E4/1 G#4/1 B4/1 r/1'];
    var SPIN = [0, 1, 2, 3, 4, 3, 2, 1];
    var sc = act3Song('battle3_t6', {
      name: '회오리 성문', bpm: ACT3_BPM, bars: 16, loop: true,
      sections: { A: [0, 32], B: [32, 64] },
      events: sortEvents([].concat(
        melody(0, leadA, 'inst_lead', ACT3_LEAD, 'lead'), melody(8, leadB, 'inst_lead', ACT3_LEAD, 'lead'),
        bassLine(0, progA, 'quarter', 0.85), bassLine(8, progB, 'quarter', 0.85),
        padLow(0, progA, 0.36), padLow(8, progB, 0.36),
        arpRange(0, progA, 0.3, 57, 72, 'inst_pad', SPIN), arpRange(8, progB, 0.3, 57, 72, 'inst_pad', SPIN),
        drums(0, 16, ACT3_DRUMS)
      ))
    }, barChords(8, progB, barChords(0, progA)));
    sc.layers = {
      t6_s1: { tracks: ['lead', 'bass', 'drums', 'arp'], party: P3.slice(), lead: {} },
      t6_s2: { tracks: ['lead', 'pad', 'bass', 'drums', 'arp'], party: P3.slice(), lead: { duty: 0.125 } }
    };
  })();
  // 적 선율: battle3_t5 는 새 자장가 대선율(F장조 C5~B5 한 줄, 정박 = 화음 구성음, 차례걸음으로 흔들림), battle3_t6·위기곡은 지금 줄 그대로.
  //  t5 이동 −24(C3~C4, 실로폰), t6 +24 그대로(C7~B7, 휘잉). 위기곡(공용)의 t5 음도 같은 이동으로 C3~C4.
  scores.battle3_t5.enemyLine = { low: 72, notes: lineBars([
    'A5 G5 F5 G5 A5 G5 F5 C5', 'F5 E5 D5 E5 F5 E5 D5 A5', 'G5 A5 Bb5 A5 G5 F5 D5 F5', 'E5 F5 G5 F5 E5 D5 C5 D5',
    'C5 D5 F5 E5 F5 G5 A5 G5', 'A5 G5 E5 D5 C5 D5 E5 C5', 'G5 F5 D5 E5 C5 D5 E5 F5', 'F5 E5 F5 G5 A5 G5 F5 C5',
    'D5 E5 F5 G5 A5 G5 F5 E5', 'C5 D5 E5 F5 E5 D5 C5 E5', 'D5 E5 G5 A5 Bb5 A5 G5 F5', 'C5 D5 E5 F5 G5 F5 E5 D5',
    'F5 G5 A5 G5 F5 E5 C5 E5', 'A5 G5 F5 E5 D5 E5 F5 G5', 'Bb5 A5 G5 F5 D5 E5 G5 A5', 'G5 F5 E5 D5 C5 D5 E5 G5']) };
  scores.battle3_t6.enemyLine = { low: 72, notes: lineBars(ENEMY_LINE3.battle3_t6.rows) };
  ENEMY_SHIFT.t5 = { shift: -24, low: 48, high: 60 };
  AUDIO.scores = scores;
  AUDIO.enemyTone = enemyTone;
  AUDIO.guardTone = guardTone;
  AUDIO.chordTone = chordTone;
})();
