/* game/src/audio/synth.js
 * Web Audio 합성 함수 모음 (효과음 + BGM 악기).
 * 일반 브라우저 스크립트. import/export 없음. globalThis.AUDIO.synth 로 노출한다.
 * 2단계(관문 B 병합): 킥을 저역에 짧게, BGM 버스 안 덕킹(킥 예약 시각 기반). 이름·반환 계약은 그대로.
 * task#315: 캐릭터 악기 inst_hero·inst_mage·inst_healer 추가(기존 35개 이름 그대로), 믹싱 정책 상수 AUDIO.mix.
 * [2막 작업 사본 — game/src/audio/dev/wip/synth_act2.js, task#321] 적 방어 음색 demo_whistle·demo_ladle 추가. 그 밖은 원본과 같다.
 *   원본 교체는 아트팀장만 한다.
 * [후보 사본 — game/src/audio/dev/wip/synth_candidate.js, task#336] 적 레인(막기) 성공 악기 inst_guard, AUDIO.mix.OWNER_INST·GUARD·GUARD_WITH_PARTY·groupPlan 추가.
 *   원본(84e39a18…)에 덧붙이기만 했다. 기존 이름·기존 함수 동작은 그대로.
 * [후보 사본 — game/src/audio/dev/wip/synth_candidate.js, task#350] 적별 막기 악기 inst_tambourine(t1)·inst_brush(t2)·inst_whistle(t3)·inst_ladle(t4),
 *   AUDIO.mix.ENEMY_INST·ENEMY_REG·enemyInst 추가, groupPlan 이 members 의 enemyId·stage 를 읽게 감쌈(enemyId 없으면 결과 그대로).
 *   원본(a3a7b81e…)에 덧붙이기만 했다. 기존 41개 이름·동작 그대로(dev/wip/check_voice.js A). 교체는 아트팀장만.
 *
 * 계약: synth[name](ctx, when, dest, opts) -> 끝나는 시각(AudioContext 초)
 *  - ctx, dest(GainNode)는 엔진이 넘긴다. when 시각에 예약만 한다.
 *  - AudioContext 생성, setTimeout/setInterval/requestAnimationFrame 사용 금지.
 *  - 만든 소스 노드는 stop(끝 시각)으로 스스로 끝난다.
 *  - 모든 엔벨로프는 0에서 시작해 최소 2ms 어택, 0으로 끝나는 릴리스(클릭음 방지).
 */
(function () {
  'use strict';

  var AUDIO = (globalThis.AUDIO = globalThis.AUDIO || {});

  var MIN_RAMP = 0.002; // 2ms
  var TAIL = 0.01;      // stop 여유
  var waveCache = new WeakMap();
  var noiseCache = new WeakMap();

  // ---------- BGM 버스 안 덕킹(2단계) ----------
  // 엔진이 넘기는 BGM 버스(dest)마다 '덕 게인' 노드 1개를 만들어 dest 에 잇고, 킥을 뺀 BGM 악기(리드·패드·베이스·스네어·하이햇)는
  // 이 노드를 거쳐 나간다. 킥은 dest 로 바로 나가며, 자기 예약 시각에 덕 게인을 잠깐 낮췄다 올린다(−3.1dB, 6ms 내려가고 130ms 안에 복귀).
  // - 판정음·시범음은 엔진의 sfx 버스로 가므로 영향 없음. master·엔진 버스 게인도 건드리지 않는다.
  // - 예약 시각 기반: 킥마다 cancelScheduledValues(when)로 그 시각 뒤의 남은 자동화를 지우고 새로 건다
  //   → 곡 전환 뒤 첫 킥에서 이전 곡의 남은 자동화가 정리된다. 박 간격(0.545초) > 복귀 130ms 라 앞 킥 자동화와 겹치지 않는다.
  // - 취소(엔진 cancel)는 BGM 버스를 새로 만들므로 새 dest 에 새 덕 게인이 생기고, 옛 노드의 자동화는 연결이 끊긴 채 버려진다.
  var duckCache = new WeakMap();
  var DUCK_DEPTH = 0.7, DUCK_ATTACK = 0.006, DUCK_RELEASE = 0.13;
  function duckBus(ctx, dest) {
    var g = duckCache.get(dest);
    if (!g) {
      g = ctx.createGain();
      g.gain.value = 1;
      g._bgmDuck = true;            // 검사용 표시
      g.connect(dest);
      duckCache.set(dest, g);
    }
    return g;
  }
  // 앞 덕(시작 시각 last)이 그린 곡선의 t 시각 값. 앞 덕이 아직 복귀 중일 때 새 덕을 이어 붙여 값이 튀지 않게(클릭 방지).
  function duckValueAt(last, t) {
    var dt = t - last;
    if (!(dt >= 0) || dt >= DUCK_RELEASE) return 1;
    if (dt < DUCK_ATTACK) return 1 + (DUCK_DEPTH - 1) * dt / DUCK_ATTACK;
    return DUCK_DEPTH + (1 - DUCK_DEPTH) * (dt - DUCK_ATTACK) / (DUCK_RELEASE - DUCK_ATTACK);
  }
  function scheduleDuck(ctx, dest, when) {
    var g = duckBus(ctx, dest), p = g.gain;
    var start = g._lastDuck == null ? 1 : duckValueAt(g._lastDuck, when);
    p.cancelScheduledValues(when);               // 그 시각 뒤 남은 자동화(앞 덕의 복귀, 이전 곡의 것) 정리
    p.setValueAtTime(start, when);
    p.linearRampToValueAtTime(DUCK_DEPTH, when + DUCK_ATTACK);
    p.linearRampToValueAtTime(1, when + DUCK_RELEASE);
    g._lastDuck = when;
  }

  // ---------- 기본 도우미 ----------
  function mtof(n) { return 440 * Math.pow(2, (n - 69) / 12); }
  function semi(n) { return Math.pow(2, n / 12); }
  function vel(opts) {
    var v = opts && opts.vel != null ? +opts.vel : 1;
    if (!(v >= 0)) v = 0;
    return v > 1 ? 1 : v;
  }
  function beatSec(opts) { return 60 / ((opts && opts.bpm) || 100); }
  function nyq(ctx, f) { return Math.min(f, ctx.sampleRate / 2 - 100); }

  // 결정적 난수(LCG). opts.seed 가 없으면 Math.random 으로 시드.
  function rng(seed) {
    var s = (seed == null ? Math.floor(Math.random() * 2147483646) : Math.floor(seed)) % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  // 펄스파(듀티 d) PeriodicWave. a_n = sin(2πnd)/(nπ), b_n = 2 sin²(πnd)/(nπ)
  function pulseWave(ctx, duty) {
    var m = waveCache.get(ctx);
    if (!m) { m = {}; waveCache.set(ctx, m); }
    var key = String(duty);
    if (m[key]) return m[key];
    var N = 48, re = new Float32Array(N), im = new Float32Array(N);
    for (var n = 1; n < N; n++) {
      re[n] = Math.sin(2 * Math.PI * n * duty) / (n * Math.PI);
      var s = Math.sin(Math.PI * n * duty);
      im[n] = 2 * s * s / (n * Math.PI);
    }
    m[key] = ctx.createPeriodicWave(re, im);
    return m[key];
  }

  function noiseBuffer(ctx) {
    var b = noiseCache.get(ctx);
    if (b) return b;
    var len = Math.floor(ctx.sampleRate);
    b = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = b.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    noiseCache.set(ctx, b);
    return b;
  }

  /* 엔벨로프: 0 -> peak (a) -> peak*s (d, 지수) -> 유지(hold) -> 0 (r, 선형)
   * 반환: 끝 시각 */
  function envelope(p, when, o, peak) {
    var a = Math.max(MIN_RAMP, o.a || 0);
    var d = Math.max(0, o.d || 0);
    var s = o.s == null ? 0 : o.s;
    var hold = Math.max(0, o.hold || 0);
    var r = Math.max(MIN_RAMP, o.r || 0);
    var floor = peak * 0.001;
    var t = when + a;
    p.setValueAtTime(0, when);
    p.linearRampToValueAtTime(peak, t);
    var lvl = peak;
    if (d > 0) {
      lvl = Math.max(peak * s, floor);
      t += d;
      p.exponentialRampToValueAtTime(lvl, t);
    }
    if (hold > 0) { t += hold; p.setValueAtTime(lvl, t); }
    t += r;
    p.linearRampToValueAtTime(0, t);
    return t;
  }

  function addFilter(ctx, input, when, type, f, fEnd, q, dur) {
    var flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.setValueAtTime(nyq(ctx, f), when);
    if (fEnd) flt.frequency.exponentialRampToValueAtTime(nyq(ctx, fEnd), when + Math.max(MIN_RAMP, dur));
    if (q != null) flt.Q.setValueAtTime(q, when);
    input.connect(flt);
    return flt;
  }

  /* 음 하나. o = { wave:'pulse'|'sine'|'triangle'|'square'|'sawtooth', duty, freq, freqEnd, glide,
   *   a,d,s,hold,r, peak, lp, vibRate, vibDepth(비율), vibDelay } */
  function tone(ctx, when, dest, o) {
    var peak = o.peak;
    if (!(peak > 0) || !(o.freq > 0)) return when;
    var osc = ctx.createOscillator();
    if ((o.wave || 'pulse') === 'pulse') osc.setPeriodicWave(pulseWave(ctx, o.duty || 0.5));
    else osc.type = o.wave;
    var g = ctx.createGain();
    var end = envelope(g.gain, when, o, peak);
    osc.frequency.setValueAtTime(o.freq, when);
    if (o.freqEnd) osc.frequency.exponentialRampToValueAtTime(o.freqEnd, when + (o.glide || (end - when)));
    osc.connect(g);
    var out = g;
    if (o.lp) out = addFilter(ctx, g, when, 'lowpass', o.lp, null, 0.7, 0);
    out.connect(dest);
    if (o.vibRate) {
      var lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(o.vibRate, when);
      var lg = ctx.createGain();
      var depth = o.freq * (o.vibDepth || 0.01);
      var vd = when + (o.vibDelay || 0);
      lg.gain.setValueAtTime(0, when);
      lg.gain.setValueAtTime(0, vd);
      lg.gain.linearRampToValueAtTime(depth, Math.min(end, vd + 0.08) + MIN_RAMP);
      lfo.connect(lg);
      lg.connect(osc.frequency);
      lfo.start(when);
      lfo.stop(end + TAIL);
    }
    osc.start(when);
    osc.stop(end + TAIL);
    return end;
  }

  /* 노이즈 하나. o = { ft:'bandpass'|'highpass'|'lowpass', f, fEnd, q, ft2, f2, a,d,s,hold,r, peak } */
  function noise(ctx, when, dest, o) {
    var peak = o.peak;
    if (!(peak > 0)) return when;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx);
    src.loop = true;
    var g = ctx.createGain();
    var end = envelope(g.gain, when, o, peak);
    var node = src;
    if (o.ft) node = addFilter(ctx, node, when, o.ft, o.f, o.fEnd, o.q, o.sweep || (end - when));
    if (o.ft2) node = addFilter(ctx, node, when, o.ft2, o.f2, null, o.q2, 0);
    node.connect(g);
    g.connect(dest);
    src.start(when, Math.random() * 0.5);
    src.stop(end + TAIL);
    return end;
  }

  function maxEnd() {
    var m = arguments[0];
    for (var i = 1; i < arguments.length; i++) if (arguments[i] > m) m = arguments[i];
    return m;
  }

  // ---------- 음색 부품(시범음 등에서 재사용) ----------
  function tambourineCore(ctx, t, dest, ratio, gmul) {
    return maxEnd(
      noise(ctx, t, dest, { ft: 'bandpass', f: 7500 * ratio, q: 1.2, a: 0.001, d: 0.065, r: 0.004, peak: 0.28 * gmul }),
      tone(ctx, t, dest, { wave: 'triangle', freq: nyq(ctx, 5280 * ratio), a: 0.001, d: 0.04, r: 0.004, peak: 0.035 * gmul }),
      tone(ctx, t, dest, { wave: 'triangle', freq: nyq(ctx, 7040 * ratio), a: 0.001, d: 0.03, r: 0.004, peak: 0.025 * gmul })
    );
  }
  function brushCore(ctx, t, dest, ratio, gmul) {
    return maxEnd(
      noise(ctx, t, dest, { ft: 'highpass', f: 2500 * ratio, a: 0.001, d: 0.008, r: 0.002, peak: 0.18 * gmul }),
      noise(ctx, t, dest, { ft: 'bandpass', f: 800 * ratio, q: 10, a: 0.001, d: 0.027, r: 0.002, peak: 0.6 * gmul }),
      tone(ctx, t, dest, { wave: 'sine', freq: 800 * ratio, a: 0.001, d: 0.025, r: 0.003, peak: 0.07 * gmul })
    );
  }
  function rustleBurst(ctx, t, dest, rand, peak) {
    var end = t;
    for (var i = 0; i < 5; i++) {
      var at = t + i * 0.045 + rand() * 0.015;
      end = maxEnd(end, noise(ctx, at, dest, {
        ft: 'bandpass', f: 1800 + rand() * 2200, q: 0.9, a: 0.002, d: 0.03, r: 0.01, peak: peak * (0.6 + rand() * 0.4)
      }));
    }
    return end;
  }

  // ---------- synth 목록 ----------
  var S = {};

  // ===== BGM 악기 (opts.note MIDI, opts.dur 초, opts.vel 0~1) =====
  // 리드: 기본 리코더풍 사각파 25%. opts.duty, opts.wave('pulse'|'sine'|'triangle')로 막별 교체 가능.
  S.inst_lead = function (ctx, when, dest, opts) {
    opts = opts || {};
    dest = duckBus(ctx, dest);
    var dur = Math.max(0.05, opts.dur || 0.3);
    var wave = opts.wave || 'pulse';
    var base = wave === 'pulse' ? 0.2 : 0.3;
    return tone(ctx, when, dest, {
      wave: wave, duty: opts.duty || 0.25, freq: mtof(opts.note == null ? 72 : opts.note),
      a: 0.006, d: 0.06, s: 0.65, hold: Math.max(0, dur - 0.066 - 0.02), r: 0.06,
      peak: base * vel(opts), lp: 5000,
      vibRate: dur > 0.3 ? 5 : 0, vibDepth: 0.004, vibDelay: 0.18
    });
  };
  // 화음 패드(2성부 화음용 부드러운 사각파 50%)
  S.inst_pad = function (ctx, when, dest, opts) {
    opts = opts || {};
    dest = duckBus(ctx, dest);
    var dur = Math.max(0.1, opts.dur || 1);
    return tone(ctx, when, dest, {
      wave: 'pulse', duty: opts.duty || 0.5, freq: mtof(opts.note == null ? 64 : opts.note),
      a: 0.03, d: 0.12, s: 0.7, hold: Math.max(0, dur - 0.15 - 0.05), r: 0.12,
      peak: 0.07 * vel(opts), lp: 1800
    });
  };
  // 삼각파 베이스
  S.inst_bass = function (ctx, when, dest, opts) {
    opts = opts || {};
    dest = duckBus(ctx, dest);
    var dur = Math.max(0.05, opts.dur || 0.3);
    return tone(ctx, when, dest, {
      wave: 'triangle', freq: mtof(opts.note == null ? 36 : opts.note),
      a: 0.004, d: 0.05, s: 0.8, hold: Math.max(0, dur - 0.054 - 0.03), r: 0.04,
      peak: 0.4 * vel(opts)
    });
  };
  // 킥(2단계): 저역에 짧게 — 사인파 150→48Hz(80ms 하강), 몸통 약 0.12초, 어택 클릭은 1.2kHz 아래로 낮춰 판정음 대역(1~4kHz)과 떨어뜨림.
  // 자기 예약 시각에 BGM 버스 안 덕 게인을 잠깐 낮춘다(위 덕킹 설명). 킥 자체는 덕 게인을 거치지 않는다.
  S.inst_kick = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    scheduleDuck(ctx, dest, when);
    return maxEnd(
      tone(ctx, when, dest, { wave: 'sine', freq: 150, freqEnd: 48, glide: 0.08, a: 0.002, d: 0.1, r: 0.015, peak: 0.9 * v }),
      noise(ctx, when, dest, { ft: 'lowpass', f: 1200, a: 0.002, d: 0.006, r: 0.002, peak: 0.12 * v })
    );
  };
  // 스네어: 노이즈 + 삼각파 몸통
  S.inst_snare = function (ctx, when, dest, opts) {
    var v = vel(opts);
    dest = duckBus(ctx, dest);
    return maxEnd(
      noise(ctx, when, dest, { ft: 'highpass', f: 1200, a: 0.002, d: 0.12, r: 0.02, peak: 0.32 * v }),
      tone(ctx, when, dest, { wave: 'triangle', freq: 190, freqEnd: 150, a: 0.002, d: 0.06, r: 0.01, peak: 0.22 * v })
    );
  };
  // 하이햇: 고역 노이즈. opts.open 이면 길게.
  S.inst_hat = function (ctx, when, dest, opts) {
    var v = vel(opts);
    dest = duckBus(ctx, dest);
    var open = opts && opts.open;
    return noise(ctx, when, dest, { ft: 'highpass', f: 7000, a: 0.002, d: open ? 0.14 : 0.03, r: 0.006, peak: 0.13 * v });
  };

  // ===== 9-1 판정·입력 (BGM보다 3~6dB 낮게, 4kHz 위 감쇠) =====
  // PERFECT: 사각파 25%, 2음 상승(기본 G6->C7). opts.note=첫 음, opts.note2=둘째 음(기본 note+5).
  S.judge_perfect = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    var n1 = opts.note == null ? 91 : opts.note;
    var n2 = opts.note2 == null ? n1 + 5 : opts.note2;
    tone(ctx, when, dest, { wave: 'pulse', duty: 0.25, freq: mtof(n1), a: 0.002, d: 0.028, s: 0.4, r: 0.005, peak: 0.12 * v, lp: 4000 });
    return tone(ctx, when + 0.035, dest, { wave: 'pulse', duty: 0.25, freq: mtof(n2), a: 0.002, d: 0.025, s: 0, r: 0.02, peak: 0.12 * v, lp: 4000 });
  };
  // GOOD: 사각파 50%, 1음(기본 C6)
  S.judge_good = function (ctx, when, dest, opts) {
    opts = opts || {};
    return tone(ctx, when, dest, {
      wave: 'pulse', duty: 0.5, freq: mtof(opts.note == null ? 84 : opts.note),
      a: 0.002, d: 0.04, s: 0, r: 0.015, peak: 0.1 * vel(opts), lp: 4000
    });
  };
  // MISS: 노이즈 + 삼각파 220->110Hz 「푸슉」
  // 2단계: 박마다 킥과 같은 순간에 울리므로 몸통을 완전5도 위(330→165Hz)로 올리고 노이즈를 +3dB — 킥 대역(250Hz 이하)과 덜 겹치게
  S.judge_miss = function (ctx, when, dest, opts) {
    var v = vel(opts);
    return maxEnd(
      tone(ctx, when, dest, { wave: 'triangle', freq: 330, freqEnd: 165, a: 0.005, d: 0.08, s: 0, r: 0.03, peak: 0.3 * v }),
      noise(ctx, when, dest, { ft: 'bandpass', f: 2200, fEnd: 600, q: 0.8, a: 0.005, d: 0.08, s: 0, r: 0.03, peak: 0.17 * v })
    );
  };
  // 헛박: 짧고 작은 노이즈
  S.empty_hit = function (ctx, when, dest, opts) {
    return noise(ctx, when, dest, { ft: 'bandpass', f: 1400, q: 1, a: 0.002, d: 0.025, r: 0.003, peak: 0.08 * vel(opts) });
  };

  // ===== 9-2 턴 행동 =====
  S.hero_attack = function (ctx, when, dest, opts) {
    var v = vel(opts);
    return maxEnd(
      noise(ctx, when, dest, { ft: 'bandpass', f: 6000, fEnd: 2500, q: 0.7, a: 0.002, d: 0.08, r: 0.018, peak: 0.22 * v }),
      tone(ctx, when, dest, { wave: 'pulse', duty: 0.5, freq: 880, freqEnd: 440, a: 0.002, d: 0.08, r: 0.018, peak: 0.1 * v, lp: 4500 })
    );
  };
  // 방어 성공(방어 GOOD 도 같은 소리): 저역 노이즈 + 사각파 330Hz 「퉁」
  // 2단계: 몸통 330→440Hz, 저역 노이즈를 대역 통과 700Hz 로(250Hz 아래 킥 대역 에너지 제거) — 킥과 같은 박에 울려도 '퉁'이 묻히지 않게
  S.guard_ok = function (ctx, when, dest, opts) {
    var v = vel(opts);
    return maxEnd(
      noise(ctx, when, dest, { ft: 'bandpass', f: 700, q: 0.8, a: 0.002, d: 0.05, r: 0.018, peak: 0.45 * v }),
      tone(ctx, when, dest, { wave: 'pulse', duty: 0.5, freq: 440, a: 0.002, d: 0.05, r: 0.018, peak: 0.12 * v, lp: 3000 })
    );
  };
  S.hurt = function (ctx, when, dest, opts) {
    var v = vel(opts);
    return maxEnd(
      noise(ctx, when, dest, { ft: 'bandpass', f: 1500, q: 0.7, a: 0.002, d: 0.15, r: 0.028, peak: 0.2 * v }),
      tone(ctx, when, dest, { wave: 'pulse', duty: 0.5, freq: 440, freqEnd: 165, a: 0.002, d: 0.15, r: 0.028, peak: 0.13 * v, lp: 3500 })
    );
  };
  // 몬스터 처치: 하강 사각파 660->220 + 「퐁」 두 번(분장 조각이 굴러감)
  S.enemy_down = function (ctx, when, dest, opts) {
    var v = vel(opts);
    return maxEnd(
      tone(ctx, when, dest, { wave: 'pulse', duty: 0.5, freq: 660, freqEnd: 220, glide: 0.3, a: 0.002, d: 0.3, s: 0.2, r: 0.1, peak: 0.13 * v, lp: 3500 }),
      tone(ctx, when + 0.3, dest, { wave: 'sine', freq: 520, freqEnd: 300, a: 0.002, d: 0.07, r: 0.02, peak: 0.22 * v }),
      tone(ctx, when + 0.39, dest, { wave: 'sine', freq: 440, freqEnd: 280, a: 0.002, d: 0.05, r: 0.02, peak: 0.12 * v })
    );
  };

  // ===== 9-4 선생님 시범 음색 (1막: T1 탬버린, T2 붓) =====
  // opts.stage 2: 완전4도 위 같은 소리를 50%로 겹침. opts.special: 5도 위 겹침(특수 노트 경고).
  S.demo_tambourine = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    var end = tambourineCore(ctx, when, dest, 1, v);
    if (opts.stage === 2) {
      end = maxEnd(end,
        tambourineCore(ctx, when + 0.015, dest, 1, v),          // 짤-랑(15ms 뒤 한 번 더)
        tambourineCore(ctx, when, dest, semi(5), 0.5 * v));     // 완전4도 위 50%
    }
    if (opts.special) end = maxEnd(end, tambourineCore(ctx, when, dest, semi(7), 0.6 * v));
    return end;
  };
  // opts.pong: 9-4 표의 물감통 「퐁」(사인파 300->200Hz)을 추가로 겹침(선택)
  S.demo_brush = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    var end = brushCore(ctx, when, dest, 1, v);
    if (opts.stage === 2) end = maxEnd(end, brushCore(ctx, when, dest, semi(5), 0.5 * v));
    if (opts.special) end = maxEnd(end, brushCore(ctx, when, dest, semi(7), 0.6 * v));
    if (opts.pong) end = maxEnd(end, tone(ctx, when, dest, { wave: 'sine', freq: 300, freqEnd: 200, a: 0.002, d: 0.08, r: 0.02, peak: 0.25 * v }));
    return end;
  };

  // ===== 2막 적 방어 음색(task#321, 사운드팀 제안본) — 1막 시범음과 같은 opts: stage 2(변신 뒤), special(5도 위 겹침), vel =====
  // T3 호루라기 기사: 「삑」 — 2.6kHz 삼각파 + 빠른 떨림(완두콩 호루라기의 구르는 소리, 31Hz·2.5%) + 숨 노이즈. 약 0.12초.
  // stage 2(호루라기 대장군, 큰 호루라기): 장3도 아래(2.06kHz)로 굵게 + 0.2초로 길게 + 숨 노이즈 강하게. 4kHz 위는 로우패스로 줄인다(8-4).
  function whistleCore(ctx, t, dest, f, len, gmul) {
    return maxEnd(
      tone(ctx, t, dest, { wave: 'triangle', freq: nyq(ctx, f), freqEnd: nyq(ctx, f * 0.985), glide: len, a: 0.004, d: 0.02, s: 0.85, hold: Math.max(0, len - 0.05), r: 0.025,
        peak: 0.16 * gmul, lp: 4500, vibRate: 31, vibDepth: 0.025, vibDelay: 0 }),
      noise(ctx, t, dest, { ft: 'bandpass', f: f * 1.1, q: 3, a: 0.004, d: 0.02, s: 0.6, hold: Math.max(0, len - 0.05), r: 0.02, peak: 0.08 * gmul })
    );
  }
  S.demo_whistle = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    if (!(v > 0)) return when;
    var big = opts.stage === 2;
    var f = big ? 2060 : 2600, len = big ? 0.2 : 0.12;
    var end = whistleCore(ctx, when, dest, f, len, big ? 1.15 * v : v);
    if (big) end = maxEnd(end, noise(ctx, when, dest, { ft: 'bandpass', f: 1500, q: 1.2, a: 0.006, d: 0.05, s: 0.5, hold: 0.1, r: 0.03, peak: 0.07 * v }));
    if (opts.special) end = maxEnd(end, whistleCore(ctx, when, dest, f * semi(7) > 4000 ? f / semi(5) : f * semi(7), len, 0.5 * v));
    return end;
  };
  // T4 국자 장군: 「탁」 — 국자로 솥 가장자리를 치는 소리. 비정수 배음 사인 3개(0.62/1.48/2.35kHz, 빠른 감쇠) + 짧은 타격 노이즈. 약 0.13초.
  // stage 2(냄비 대장군, 뚜껑 방패): 「쾅」 — 더 낮고 넓은 뚜껑 배음(0.43/1.01/1.69/2.71kHz) 0.3초 + 굵은 타격 노이즈.
  S.demo_ladle = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    if (!(v > 0)) return when;
    var lid = opts.stage === 2;
    var parts = lid ? [[430, 0.28, 0.13], [1010, 0.2, 0.09], [1690, 0.13, 0.06], [2710, 0.08, 0.035]]
                    : [[620, 0.12, 0.12], [1480, 0.08, 0.08], [2350, 0.05, 0.045]];
    function hitAt(t, k, gmul) {
      var e = noise(ctx, t, dest, { ft: 'bandpass', f: (lid ? 1400 : 1900) * k, q: lid ? 1.5 : 3, a: 0.002, d: lid ? 0.03 : 0.015, r: 0.004, peak: (lid ? 0.3 : 0.22) * gmul });
      parts.forEach(function (p) {
        if (p[0] * k > 4000) return;              // 4kHz 위 배음은 빼서 판정음 고역(8-4)과 겹치지 않게(special 5도 위 겹침에서)
        e = maxEnd(e, tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, p[0] * k), a: 0.002, d: p[1], s: 0, r: 0.01, peak: p[2] * gmul }));
      });
      return e;
    }
    var end = hitAt(when, 1, v);
    if (opts.special) end = maxEnd(end, hitAt(when, semi(7), 0.6 * v));
    return end;
  };

  // ===== 변신 연출 =====
  // 숨기: 「부스럭」 2회, 2박 (opts.bpm 기본 100, opts.seed)
  S.transform_hide = function (ctx, when, dest, opts) {
    var v = vel(opts), b = beatSec(opts), rand = rng(opts && opts.seed);
    return maxEnd(rustleBurst(ctx, when, dest, rand, 0.22 * v), rustleBurst(ctx, when + b, dest, rand, 0.22 * v));
  };
  // 옷 갈아입기: 박마다 「슥」「툭」을 무작위 순서로, 4박
  S.transform_rustle = function (ctx, when, dest, opts) {
    var v = vel(opts), b = beatSec(opts), rand = rng(opts && opts.seed), end = when;
    function suk(t) {
      return noise(ctx, t, dest, { ft: 'bandpass', f: 2500, fEnd: 6000, q: 0.8, a: 0.012, d: 0.08, r: 0.02, peak: 0.2 * v });
    }
    function tuk(t) {
      return maxEnd(
        noise(ctx, t, dest, { ft: 'lowpass', f: 450, a: 0.002, d: 0.04, r: 0.01, peak: 0.35 * v }),
        tone(ctx, t, dest, { wave: 'sine', freq: 130, freqEnd: 80, a: 0.002, d: 0.04, r: 0.01, peak: 0.3 * v })
      );
    }
    for (var i = 0; i < 4; i++) {
      var t0 = when + i * b, t1 = t0 + b / 2;
      if (rand() < 0.5) end = maxEnd(end, suk(t0), tuk(t1));
      else end = maxEnd(end, tuk(t0), suk(t1));
    }
    return end;
  };
  // 변신 등장: 사각파 상승 아르페지오 + 탬버린, 1박
  S.transform_appear = function (ctx, when, dest, opts) {
    var v = vel(opts), b = beatSec(opts), step = b / 4, notes = [72, 76, 79, 84], end = when;
    for (var i = 0; i < 4; i++) {
      var last = i === 3;
      end = maxEnd(end, tone(ctx, when + i * step, dest, {
        wave: 'pulse', duty: 0.25, freq: mtof(notes[i]), a: 0.002, d: last ? 0.12 : 0.05, s: last ? 0.3 : 0.5,
        hold: last ? 0.1 : 0, r: last ? 0.08 : 0.02, peak: 0.14 * v, lp: 4500
      }));
    }
    return maxEnd(end, tambourineCore(ctx, when + 3 * step, dest, 1, 0.8 * v));
  };

  // ===== 9-5 쉼터·메뉴·막 구조 =====
  // 꼴깍: 사인파 300->600Hz, opts.step 0~3 마다 온음씩 상승
  S.gulp = function (ctx, when, dest, opts) {
    opts = opts || {};
    var st = Math.max(0, Math.min(3, opts.step | 0)), k = semi(2 * st);
    return tone(ctx, when, dest, { wave: 'sine', freq: 300 * k, freqEnd: 600 * k, a: 0.005, d: 0.06, s: 0.3, r: 0.025, peak: 0.3 * vel(opts) });
  };
  // 기침: 1kHz 노이즈 2회
  S.cough = function (ctx, when, dest, opts) {
    var v = vel(opts);
    return maxEnd(
      noise(ctx, when, dest, { ft: 'bandpass', f: 1000, q: 1.5, a: 0.004, d: 0.06, r: 0.016, peak: 0.4 * v }),
      noise(ctx, when + 0.12, dest, { ft: 'bandpass', f: 950, q: 1.5, a: 0.004, d: 0.06, r: 0.016, peak: 0.32 * v })
    );
  };
  // 커서 이동: 880Hz, opts.onBeat 이면 1760Hz
  // 정박: 밝은 사각파 25%(2배음 3520Hz가 살아 「반짝」), 45ms, +3dB / 엇박: 어두운 사각파 50%(lp 1800), 28ms, 0dB
  S.cursor_move = function (ctx, when, dest, opts) {
    opts = opts || {};
    if (opts.onBeat) {
      return tone(ctx, when, dest, { wave: 'pulse', duty: 0.25, freq: 1760, a: 0.002, d: 0.033, r: 0.01, peak: 0.127 * vel(opts), lp: 5000 });
    }
    return tone(ctx, when, dest, { wave: 'pulse', duty: 0.5, freq: 880, a: 0.002, d: 0.018, r: 0.008, peak: 0.09 * vel(opts), lp: 1800 });
  };
  S.select = function (ctx, when, dest, opts) {
    return tone(ctx, when, dest, { wave: 'pulse', duty: 0.5, freq: 660, freqEnd: 990, glide: 0.06, a: 0.002, d: 0.06, s: 0.3, r: 0.038, peak: 0.11 * vel(opts), lp: 4000 });
  };
  // 카운트인: 박마다 1회 호출. 앞 박은 하이햇, opts.last 이면 사각파(opts.note 기본 C6)
  S.countin = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    if (opts.last) {
      return tone(ctx, when, dest, { wave: 'pulse', duty: 0.25, freq: mtof(opts.note == null ? 84 : opts.note), a: 0.002, d: 0.03, s: 0.3, r: 0.008, peak: 0.12 * v, lp: 4000 });
    }
    return noise(ctx, when, dest, { ft: 'highpass', f: 7000, a: 0.002, d: 0.032, r: 0.006, peak: 0.2 * v });
  };
  // 커튼 닫힘: 필터 노이즈 저->고, 2박
  S.curtain_close = function (ctx, when, dest, opts) {
    var len = 2 * beatSec(opts);
    return noise(ctx, when, dest, { ft: 'bandpass', f: 300, fEnd: 4000, q: 1.4, sweep: len, a: 0.15, d: 0.05, s: 0.9, hold: Math.max(0, len - 0.4), r: 0.2, peak: 0.25 * vel(opts) });
  };
  // 커튼 열림: 필터 노이즈 고->저, 2박
  S.curtain_open = function (ctx, when, dest, opts) {
    var len = 2 * beatSec(opts);
    return noise(ctx, when, dest, { ft: 'bandpass', f: 4000, fEnd: 300, q: 1.4, sweep: len, a: 0.15, d: 0.05, s: 0.9, hold: Math.max(0, len - 0.4), r: 0.2, peak: 0.25 * vel(opts) });
  };
  function sparkle(ctx, t, dest, v) {
    return maxEnd(
      tone(ctx, t, dest, { wave: 'sine', freq: 1319, a: 0.002, d: 0.06, s: 0.2, r: 0.02, peak: 0.12 * v }),
      tone(ctx, t + 0.07, dest, { wave: 'sine', freq: 1568, a: 0.002, d: 0.09, s: 0.2, r: 0.04, peak: 0.12 * v }),
      tone(ctx, t + 0.07, dest, { wave: 'sine', freq: 1568 * 3, a: 0.002, d: 0.05, r: 0.02, peak: 0.015 * v })
    );
  }
  // 저장(작은): 별 반짝 2음만(중립 아이콘안)
  S.save_small = function (ctx, when, dest, opts) {
    return sparkle(ctx, when, dest, 0.7 * vel(opts));
  };
  // 저장(도장): 별 도장 「쾅」 + 반짝 2음, 약 200ms
  S.save_stamp = function (ctx, when, dest, opts) {
    var v = vel(opts);
    return maxEnd(
      noise(ctx, when, dest, { ft: 'lowpass', f: 350, a: 0.002, d: 0.028, r: 0.01, peak: 0.5 * v }),
      tone(ctx, when, dest, { wave: 'sine', freq: 95, freqEnd: 50, a: 0.002, d: 0.03, r: 0.01, peak: 0.4 * v }),
      sparkle(ctx, when + 0.04, dest, v)
    );
  };
  // 승리: 사각파 4음 C5-E5-G5-C6, 1.2s
  S.victory = function (ctx, when, dest, opts) {
    var v = vel(opts), notes = [72, 76, 79], end = when;
    for (var i = 0; i < 3; i++) {
      end = maxEnd(end, tone(ctx, when + i * 0.12, dest, { wave: 'pulse', duty: 0.5, freq: mtof(notes[i]), a: 0.003, d: 0.05, s: 0.6, hold: 0.04, r: 0.02, peak: 0.14 * v, lp: 4500 }));
    }
    var t = when + 0.36;
    return maxEnd(end,
      tone(ctx, t, dest, { wave: 'pulse', duty: 0.5, freq: mtof(84), a: 0.004, d: 0.1, s: 0.6, hold: 0.5, r: 0.24, peak: 0.15 * v, lp: 4500, vibRate: 5.5, vibDepth: 0.006, vibDelay: 0.2 }),
      tone(ctx, t, dest, { wave: 'pulse', duty: 0.25, freq: mtof(76), a: 0.01, d: 0.1, s: 0.6, hold: 0.5, r: 0.24, peak: 0.06 * v, lp: 3000 }),
      tone(ctx, t, dest, { wave: 'pulse', duty: 0.25, freq: mtof(79), a: 0.01, d: 0.1, s: 0.6, hold: 0.5, r: 0.24, peak: 0.06 * v, lp: 3000 })
    );
  };
  // 패배: 삼각파 하강 3음 G4-E4-C4, 1.5s (마지막 음이 살짝 처짐)
  S.defeat = function (ctx, when, dest, opts) {
    var v = vel(opts);
    return maxEnd(
      tone(ctx, when, dest, { wave: 'triangle', freq: mtof(67), a: 0.01, d: 0.1, s: 0.6, hold: 0.15, r: 0.06, peak: 0.35 * v }),
      tone(ctx, when + 0.35, dest, { wave: 'triangle', freq: mtof(64), a: 0.01, d: 0.1, s: 0.6, hold: 0.15, r: 0.06, peak: 0.35 * v }),
      tone(ctx, when + 0.7, dest, { wave: 'triangle', freq: mtof(60), freqEnd: mtof(59), glide: 0.8, a: 0.01, d: 0.2, s: 0.5, hold: 0.35, r: 0.24, peak: 0.38 * v, vibRate: 4, vibDepth: 0.01, vibDelay: 0.3 })
    );
  };

  // ===== 9-5 미니게임 ① 갑옷 입기 =====
  // 조각이 붙음: 노이즈 「척」 + 사각파, opts.step 0~3 -> C5 D5 E5 G5. step 3(4번째 조각)에서 「짠」
  S.mg_armor_piece = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts), st = Math.max(0, Math.min(3, opts.step | 0)), notes = [72, 74, 76, 79];
    var end = maxEnd(
      noise(ctx, when, dest, { ft: 'bandpass', f: 2500, q: 1, a: 0.002, d: 0.03, r: 0.008, peak: 0.25 * v }),
      tone(ctx, when, dest, { wave: 'pulse', duty: 0.5, freq: mtof(notes[st]), a: 0.002, d: 0.04, s: 0.2, r: 0.018, peak: 0.12 * v, lp: 4000 })
    );
    if (st === 3) {
      [84, 88, 91].forEach(function (n) {
        end = maxEnd(end, tone(ctx, when + 0.06, dest, { wave: 'pulse', duty: 0.25, freq: mtof(n), a: 0.003, d: 0.15, s: 0.3, hold: 0.05, r: 0.08, peak: 0.06 * v, lp: 4000 }));
      });
    }
    return end;
  };
  // 투구 거꾸로: 하강 「뽀잉」 사인파 600->300Hz, 200ms
  S.mg_armor_fail = function (ctx, when, dest, opts) {
    return tone(ctx, when, dest, { wave: 'sine', freq: 600, freqEnd: 300, a: 0.004, d: 0.12, s: 0.4, hold: 0.03, r: 0.045, peak: 0.3 * vel(opts), vibRate: 14, vibDepth: 0.05 });
  };
  // ===== ② 흔들다리 =====
  S.mg_bridge_step = function (ctx, when, dest, opts) {
    var v = vel(opts);
    return maxEnd(
      tone(ctx, when, dest, { wave: 'triangle', freq: 220, a: 0.002, d: 0.03, r: 0.008, peak: 0.35 * v }),
      noise(ctx, when, dest, { ft: 'bandpass', f: 1800, q: 1, a: 0.001, d: 0.006, r: 0.002, peak: 0.08 * v })
    );
  };
  // 다리 흔들림 「삐걱」: 저역 공진 노이즈 + 낮은 펄스파 음높이 흔들림, 120ms
  S.mg_bridge_creak = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    var end = noise(ctx, when, dest, { ft: 'bandpass', f: 380, fEnd: 520, q: 9, a: 0.01, d: 0.08, s: 0.5, r: 0.03, peak: 0.7 * v });
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.setPeriodicWave(pulseWave(ctx, 0.125));
    osc.frequency.setValueAtTime(140, when);
    osc.frequency.linearRampToValueAtTime(165, when + 0.05);
    osc.frequency.linearRampToValueAtTime(128, when + 0.12);
    var e2 = envelope(g.gain, when, { a: 0.01, d: 0.08, s: 0.5, r: 0.03 }, 0.05 * v);
    var lp = addFilter(ctx, osc, when, 'lowpass', 1200, null, 2, 0);
    lp.connect(g);
    g.connect(dest);
    osc.start(when);
    osc.stop(e2 + TAIL);
    return maxEnd(end, e2);
  };
  // 엉덩방아: 노이즈 「쿵」 + 하강음, 250ms
  S.mg_bridge_fall = function (ctx, when, dest, opts) {
    var v = vel(opts);
    return maxEnd(
      noise(ctx, when, dest, { ft: 'lowpass', f: 500, a: 0.002, d: 0.12, r: 0.03, peak: 0.45 * v }),
      tone(ctx, when, dest, { wave: 'sine', freq: 120, freqEnd: 55, a: 0.002, d: 0.12, r: 0.03, peak: 0.4 * v }),
      tone(ctx, when, dest, { wave: 'pulse', duty: 0.5, freq: 440, freqEnd: 110, a: 0.002, d: 0.2, s: 0.3, r: 0.05, peak: 0.08 * v, lp: 3000 })
    );
  };

  // ===== 캐릭터 악기 3종(task#315) — 플레이어가 노트를 맞힐 때 엔진의 sfx 버스로 울린다(BGM 덕킹을 거치지 않는다) =====
  // 공통 opts:
  //  - midi: MIDI 음(없으면 opts.note, 둘 다 없으면 악기 기본음). 보통 AUDIO.chordTone(track, bar, step, idx) 의 값을 넣는다.
  //    소리를 중고역에 두려고 CHAR_LOW(60, 262Hz)~CHAR_HIGH(100) 밖이면 옥타브 단위로 안으로 옮긴다
  //    → 모든 음 성분이 250Hz 위(킥 에너지 99.7%가 든 250Hz 대역 이하와 겹치지 않음).
  //  - judge: 'PERFECT'(기본, 강하고 밝게) | 'GOOD'(같은 음, MIX.INST_GAIN.GOOD 배율로 약하게, 밝은 배음·타격음 줄임)
  //           | 'MISS'(소리 없음, 반환 = when). 대소문자 무시, 모르는 값은 PERFECT.
  //  - vel: 0~1 추가 배율(기본 1). dur(초): inst_healer 만 쓴다(피리는 길이가 있다). 실로폰·종은 타악기라 길이가 정해져 있다.
  // 반환: 끝 시각(다른 synth 와 같은 계약).
  var CHAR_LOW = 60, CHAR_HIGH = 100;

  // ---------- 믹싱 정책(판정음과 캐릭터 악기가 같은 순간 겹칠 때) — README 「캐릭터 악기·믹싱」 ----------
  // 순서: 캐릭터 악기를 입력 순간(ctx.currentTime)에 먼저, 판정음(judge_perfect/judge_good)은 JUDGE_DELAY 뒤에 JUDGE_WITH_INST 배율로.
  //  - 음악(화음 구성음)이 주인공, 판정음은 '맞았다' 확인용 → 판정음 −6dB.
  //  - 20ms 어긋나게 치면 두 소리의 어택이 한 점에 쌓이지 않으면서 한 번의 소리로 들린다.
  // MISS: 캐릭터 악기는 울리지 않고 judge_miss 를 원래 세기로 입력 순간에.
  // 악기 없이(캐릭터 악기를 쓰지 않는 장면) 판정음만 낼 때는 판정음을 원래 세기·입력 순간에.
  // 악기 = 노트의 owner(hero/mage/healer) 악기(턴 개념 없음). 키 반복·메뉴 입력으로는 울리지 않는다.
  var MIX = {
    INST_GAIN: { PERFECT: 1, GOOD: 0.56 },   // 악기 세기 배율(GOOD −5dB)
    INST_BRIGHT: { PERFECT: 1, GOOD: 0.35 }, // 밝은 배음·타격음 배율(GOOD 은 덜 반짝이게)
    JUDGE_WITH_INST: 0.5,                    // 악기와 겹칠 때 판정음 vel 배율(−6dB)
    JUDGE_DELAY: 0.02,                       // 악기 뒤 판정음 지연(초)
    MISS_VEL: 1                              // MISS 판정음 세기(악기 없음)
  };
  var JUDGE_SYNTH = { PERFECT: 'judge_perfect', GOOD: 'judge_good', MISS: 'judge_miss' };
  function judgeKey(j) {
    var k = j == null ? 'PERFECT' : String(j).toUpperCase();
    return k === 'GOOD' || k === 'MISS' ? k : 'PERFECT';
  }
  // 엔진용 결정 함수: 한 노트 판정에 무엇을 언제 얼마나 울릴지. 난수 없음.
  // inst: 'inst_hero' | 'inst_mage' | 'inst_healer' | null(악기 없음), midi: 악기 음.
  // 반환: [{ name, delay(초, 입력 순간 기준 상대값), opts }] — 엔진은 t = ctx.currentTime 에 synth[name](ctx, t + delay, sfx버스, opts) 로 예약한다(지난 박 시각 금지).
  MIX.plan = function (judge, inst, midi) {
    var k = judgeKey(judge);
    if (k === 'MISS') return [{ name: JUDGE_SYNTH.MISS, delay: 0, opts: { vel: MIX.MISS_VEL } }];
    if (!inst) return [{ name: JUDGE_SYNTH[k], delay: 0, opts: { vel: 1 } }];
    return [
      { name: inst, delay: 0, opts: { midi: midi, judge: k } },
      { name: JUDGE_SYNTH[k], delay: MIX.JUDGE_DELAY, opts: { vel: MIX.JUDGE_WITH_INST } }
    ];
  };

  function charMidi(opts, def) {
    var m = opts.midi != null ? +opts.midi : opts.note != null ? +opts.note : def;
    if (!isFinite(m)) m = def;
    m = Math.round(m);
    while (m < CHAR_LOW) m += 12;
    while (m > CHAR_HIGH) m -= 12;
    return m;
  }
  // 반환: { v: 전체 세기, b: 밝은 성분 세기 } 또는 null(MISS·vel 0 → 소리 없음)
  function charLevel(opts) {
    var k = judgeKey(opts.judge);
    if (k === 'MISS') return null;
    var v = vel(opts) * MIX.INST_GAIN[k];
    return v > 0 ? { v: v, b: v * MIX.INST_BRIGHT[k] } : null;
  }

  // 용사: 밝은 장난감 실로폰 「딩」 — 사인 기음(0.3초 감쇠) + 3배음(나무 막대 조율 배음, 짧게) + 비정수 3.98배 반짝임 + 말렛 타격 노이즈. 기본 E5.
  S.inst_hero = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = charLevel(opts);
    if (!L) return when;
    var f = mtof(charMidi(opts, 76));
    return maxEnd(
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f), a: 0.002, d: 0.3, s: 0, r: 0.02, peak: 0.17 * L.v }),
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 3), a: 0.002, d: 0.09, s: 0, r: 0.01, peak: 0.05 * L.v }),
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 3.98), a: 0.002, d: 0.045, s: 0, r: 0.008, peak: 0.03 * L.b }),
      noise(ctx, when, dest, { ft: 'bandpass', f: Math.min(9000, Math.max(1500, f * 4)), q: 2, a: 0.002, d: 0.012, r: 0.003, peak: 0.06 * L.b })
    );
  };
  // 법사: 반짝이는 종(첼레스타풍) — 사인 기음 + 0.4% 높인 사인(느린 맥놀이로 반짝임) + 옥타브 배음 + 비정수 5.4배 반짝임, 0.7초 울림. 기본 C6.
  S.inst_mage = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = charLevel(opts);
    if (!L) return when;
    var f = mtof(charMidi(opts, 84));
    return maxEnd(
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f), a: 0.002, d: 0.7, s: 0, r: 0.03, peak: 0.11 * L.v }),
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 1.004), a: 0.004, d: 0.55, s: 0, r: 0.03, peak: 0.05 * L.v }),
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 2), a: 0.002, d: 0.3, s: 0, r: 0.02, peak: 0.045 * L.v }),
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 5.4), a: 0.002, d: 0.06, s: 0, r: 0.01, peak: 0.014 * L.b }),
      noise(ctx, when, dest, { ft: 'highpass', f: 4000, a: 0.002, d: 0.006, r: 0.002, peak: 0.025 * L.b })
    );
  };
  // 힐러: 부드러운 피리 — 사인 기음(35ms 부드러운 어택, 0.3초 넘으면 늦은 비브라토) + 옅은 2배음 + 숨소리 노이즈(음 길이만큼) + PERFECT 의 짧은 '칙' 첫소리. 기본 G5, dur 기본 0.36초.
  S.inst_healer = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = charLevel(opts);
    if (!L) return when;
    var f = mtof(charMidi(opts, 79));
    var dur = Math.max(0.12, opts.dur > 0 ? +opts.dur : 0.36);
    var hold = Math.max(0, dur - 0.035 - 0.06 - 0.08);
    var bf = Math.min(8000, Math.max(1200, f * 2));
    return maxEnd(
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f), a: 0.035, d: 0.06, s: 0.8, hold: hold, r: 0.08, peak: 0.15 * L.v,
        vibRate: dur > 0.3 ? 5 : 0, vibDepth: 0.004, vibDelay: 0.15 }),
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 2), a: 0.035, d: 0.06, s: 0.6, hold: hold, r: 0.08, peak: 0.02 * L.v }),
      noise(ctx, when, dest, { ft: 'bandpass', f: bf, q: 1.5, a: 0.02, d: 0.06, s: 0.5, hold: hold, r: 0.06, peak: 0.035 * L.v }),
      noise(ctx, when, dest, { ft: 'bandpass', f: Math.min(9000, Math.max(1500, f * 3)), q: 4, a: 0.002, d: 0.025, r: 0.005, peak: 0.05 * L.b })
    );
  };

  // ===== 적 레인(막기) 성공 악기(task#336) — 적 공격 노트를 막아 냈을 때 sfx 버스로 울린다. MISS 는 소리 없음(피격음 hurt 는 엔진이 따로) =====
  // 골판지 방패 북 「통·팍」: 둔탁한 타악. 캐릭터 악기와 같은 opts(midi|note, judge, vel)·같은 세기 규칙(MIX.INST_GAIN/INST_BRIGHT)을 쓴다.
  //  - 음역: GUARD.LOW(60, C4)~GUARD.HIGH(71, B4) 한 옥타브로 접는다 → 용사(chordTone idx 3~5, 72 이상)·법사(idx 6~7, 84 이상)보다 아래 옥타브.
  //    모든 발진기 ≥ 262Hz(킥 250Hz 대역 위), 노이즈 필터 ≥ 1kHz — 캐릭터 악기와 같은 대역 규칙.
  //  - 감쇠가 짧다(몸통 0.11초, 전체 약 0.13초) → 용사 실로폰(0.3초)·법사 종(0.7초)과 겹쳐도 꼬리가 쌓이지 않는다.
  //  - 몸통: 삼각파가 1.5배(완전5도 위)에서 제 음으로 25ms 만에 떨어지며(북 가죽 '통'), 2.4kHz 로우패스로 둔탁하게.
  //    + 옥타브 사인(음높이를 BGM 리드·베이스 배음 사이로 또렷하게, 70ms) + 3배음(짧게) + 골판지 면 '팍'(대역 노이즈, f×4, 1.1~4kHz)
  //    + 방패 테 '탁'(2.6kHz 좁은 대역, 8ms). '팍'·'탁'·3배음은 밝은 성분(GOOD 에서 ×0.35).
  //  - 세기: 혼자 울릴 때 용사와 비슷(첫 0.1초 RMS 차 1dB 안) — 적 노트는 용사 한 옥타브 아래라 BGM 리드·베이스와 겹쳐 이만큼은 있어야
  //    묻히지 않는다(dev/wip/check_enemy.js F2). 파티와 동시면 MIX.groupPlan 이 대역을 나눈다(아래).
  //  - GOOD: 전체 ×0.56(−5dB), '팍'·'탁'은 ×0.35 → 덜 단단하게(막긴 막았는데 밀린 느낌).
  //  - opts.withParty: true 면 파티 악기와 같은 순간(동시 노트) — 1.59·2.14배 배음을 빼고 몸통은 1.12배→제 음, 로우패스 900Hz(아래 MIX.groupPlan 이 넣는다).
  //  - 기본 음 E4(64).
  var GUARD = { LOW: 60, HIGH: 71 };
  function guardMidi(opts) {
    var m = opts.midi != null ? +opts.midi : opts.note != null ? +opts.note : 64;
    if (!isFinite(m)) m = 64;
    m = Math.round(m);
    while (m < GUARD.LOW) m += 12;
    while (m > GUARD.HIGH) m -= 12;
    return m;
  }
  S.inst_guard = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = charLevel(opts);
    if (!L) return when;
    var f = mtof(guardMidi(opts));
    var solo = !opts.withParty, lp = solo ? 2000 : 900;      // withParty: 용사·법사 음역(약 520Hz 위)의 배음을 빼고 몸통·'팍'만
    return maxEnd(
      tone(ctx, when, dest, { wave: 'triangle', freq: nyq(ctx, f * (solo ? 1.5 : 1.12)), freqEnd: nyq(ctx, f), glide: 0.025, a: 0.002, d: 0.11, s: 0, r: 0.015, peak: 0.35 * L.v, lp: lp }),
      solo ? tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 1.59), a: 0.002, d: 0.06, s: 0, r: 0.01, peak: 0.15 * L.v }) : when,
      solo ? tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 2.14), a: 0.002, d: 0.03, s: 0, r: 0.008, peak: 0.07 * L.b }) : when,
      noise(ctx, when, dest, { ft: 'bandpass', f: Math.min(4000, Math.max(1100, f * 4)), q: 1.4, a: 0.002, d: 0.024, r: 0.004, peak: 0.38 * L.b }),
      noise(ctx, when, dest, { ft: 'bandpass', f: 2600, q: 3, a: 0.002, d: 0.008, r: 0.003, peak: 0.06 * L.b })
    );
  };
  // 노트 주인 → 악기(엔진 연결용 표). 적 레인 = inst_guard. MIX.plan 은 그대로 쓴다: MIX.plan(grade, MIX.OWNER_INST[owner], midi).
  MIX.OWNER_INST = { hero: 'inst_hero', mage: 'inst_mage', healer: 'inst_healer', enemy: 'inst_guard' };
  MIX.GUARD = GUARD;
  // 동시 노트(한 번 누름에 여러 레인 = 한 판정): 파티 악기(용사·법사·힐러)가 같이 울리면 적 악기에 opts.withParty = true,
  //  vel = GUARD_WITH_PARTY 를 준다 → 용사·법사 음역과 겹치는 배음(1.59·2.14배)을 빼고, 몸통은 장2도 위에서만 떨어지며(5도 위 시작음이
  //  용사 음역에 닿지 않게) 로우패스 900Hz, 그리고 '팍'만 낸다(대역 나눔).
  //  - 적 악기는 혼자일 때는 BGM 위로 들려야 하고, 파티와 겹칠 때는 파티 선율을 가리지 않아야 한다.
  MIX.GUARD_WITH_PARTY = 0.85;
  // 엔진용: 한 판정(같은 순간 노트 묶음)에 무엇을 언제 얼마나 울릴지. 난수 없음. MIX.plan 을 레인마다 부르고 판정음은 한 번만 남긴다.
  // members: [{ owner: 'hero'|'mage'|'healer'|'enemy', midi }] (판정 노트의 members 순서 그대로)
  // 반환: [{ name, delay(초, 입력 순간 기준), opts, owner }] — 엔진은 t = ctx.currentTime 에 synth[name](ctx, t + delay, sfx버스, opts).
  //  - MISS: judge_miss 하나(악기 없음). 적 레인 MISS 의 피격음 hurt 는 지금처럼 엔진이 따로 낸다.
  //  - 판정음: 악기가 하나라도 있으면 JUDGE_DELAY 뒤 ×JUDGE_WITH_INST 한 번, 악기가 없으면(모르는 owner 만) 원래 세기로 입력 순간에 한 번.
  MIX.groupPlan = function (judge, members) {
    var k = judgeKey(judge), list = [], party = false, judgeEv = null, i, m, p, j;
    members = members || [];
    if (k === 'MISS' || !members.length) return MIX.plan(k, null);   // MISS = judge_miss 만, 빈 묶음 = 판정음만(원래 세기)
    for (i = 0; i < members.length; i++) if (members[i] && MIX.OWNER_INST[members[i].owner] && members[i].owner !== 'enemy') party = true;
    for (i = 0; i < members.length; i++) {
      m = members[i] || {};
      p = MIX.plan(k, MIX.OWNER_INST[m.owner] || null, m.midi);
      for (j = 0; j < p.length; j++) {
        if (p[j].name === JUDGE_SYNTH[k]) { if (!judgeEv || (judgeEv.delay === 0 && p[j].delay > 0)) judgeEv = p[j]; continue; }
        if (m.owner === 'enemy' && party) { p[j].opts.vel = MIX.GUARD_WITH_PARTY; p[j].opts.withParty = true; }
        p[j].owner = m.owner;
        list.push(p[j]);
      }
    }
    if (k !== 'MISS' && list.length && judgeEv && judgeEv.delay === 0) judgeEv = { name: JUDGE_SYNTH[k], delay: MIX.JUDGE_DELAY, opts: { vel: MIX.JUDGE_WITH_INST } };
    if (judgeEv) list.push(judgeEv);
    return list;
  };

  // ===== 적별 막기 성공 악기(task#350, 후보 사본 — 덧붙이기만) — 적마다 고유 음색, 곡을 따르는 선율(AUDIO.enemyTone)로 울린다 =====
  // 기준: 2막 demo_whistle 처럼 '그 적의 소품 소리'를 음높이 있는 악기로. 선생님 시범 음색 표(아트사운드 선택지 9-4)의 물건·변신 규칙을 따른다.
  // 공통 opts(캐릭터 악기와 같은 계약): midi|note, judge('PERFECT'|'GOOD'|'MISS' → MISS 무음, 반환 when), vel(0~1),
  //   stage(1 기본 | 2 = 변신 뒤 — 같은 악기의 더 강한 변주), withParty(true = 같은 순간 파티 악기가 같이 울림 → 겹치는 배음을 빼고 ×MIX.GUARD_WITH_PARTY).
  //  - GOOD: 전체 ×0.56, 밝은 성분(방울·타격음·숨소리) ×0.35 — MIX.INST_GAIN/INST_BRIGHT 그대로.
  //  - 음역(ENEMY_REG, scores.js AUDIO.enemyTone 과 같은 값): 받은 midi 를 그 적 음역 한 옥타브 안으로 접는다(안전장치).
  //    1막(파티 = 용사 72~90): t1 탬버린 84~96(용사 위), t2 붓 60~72(용사 아래)
  //    2막(용사 74~90, 법사 86~102): t3 호루라기 95~107(B6~B7, 1.98~3.95kHz, 법사 위·4kHz 아래), t4 국자 60~72(C4~C5, 용사 아래)
  //  - 발진기는 모두 ≥ 262Hz(킥 250Hz 대역 위, dev/check.js 캐릭터 악기 규칙), 4kHz 넘는 음 성분은 노이즈(탬버린 방울)만.
  var ENEMY_REG = { t1: { LOW: 84, HIGH: 96 }, t2: { LOW: 60, HIGH: 72 }, t3: { LOW: 95, HIGH: 107 }, t4: { LOW: 60, HIGH: 72 } };
  function enemyMidi(opts, reg, def) {
    var m = opts.midi != null ? +opts.midi : opts.note != null ? +opts.note : def;
    if (!isFinite(m)) m = def;
    m = Math.round(m);
    while (m < reg.LOW) m += 12;
    while (m > reg.HIGH) m -= 12;
    return m;
  }
  // opts.vel 은 charLevel 이 이미 곱했다(withParty 의 ×GUARD_WITH_PARTY 는 groupPlan 이 vel 로 넣는다). withParty 면 밝은 성분만 ×0.5 더.
  function enemyLevel(opts) {
    var L = charLevel(opts);
    if (!L) return null;
    return { v: L.v, b: L.b * (opts.withParty ? 0.5 : 1), party: !!opts.withParty, stage2: +opts.stage === 2 };
  }

  // t1 탬버린 마녀: 「찰랑」 — 음높이 있는 방울 종(사인 기음 0.18초 + 2.76배 종 배음) + 탬버린 방울(6~9kHz 노이즈 두 번, 12ms 간격).
  //   stage 2(탬버린 대마녀, 탬버린 2개): 방울 한 번 더(짤-랑, 15ms 뒤) + 완전4도 위 같은 종 50%. 기본 E6.
  S.inst_tambourine = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = enemyLevel(opts);
    if (!L) return when;
    var f = mtof(enemyMidi(opts, ENEMY_REG.t1, 88));
    function bell(t, ff, g) {
      return maxEnd(
        tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, ff), a: 0.002, d: 0.18, s: 0, r: 0.02, peak: 0.13 * g }),
        L.party || ff * 2.76 > 4000 ? t : tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, ff * 2.76), a: 0.002, d: 0.05, s: 0, r: 0.01, peak: 0.03 * g * (L.b / L.v) })
      );
    }
    function jingle(t, g) {
      return noise(ctx, t, dest, { ft: 'bandpass', f: 7500, q: 1.3, a: 0.002, d: 0.045, r: 0.01, peak: 0.16 * g });
    }
    var end = maxEnd(bell(when, f, L.v), jingle(when, L.b), jingle(when + 0.012, 0.6 * L.b));
    if (L.stage2) end = maxEnd(end, jingle(when + 0.027, 0.7 * L.b), L.party ? when : bell(when, f * semi(5), 0.5 * L.v));
    return end;
  };
  // t2 물감 도깨비: 「톡·퐁」 — 붓대로 팔레트를 치는 나무 소리(삼각파 몸통 + 4배음 나무 공진, 짧게) + 붓 끝 '칙'(2.5kHz 클릭).
  //   (+ 2.4배 나무 배음 — 낮은 자리라 BGM 리드·베이스 배음 사이로 첫소리를 세운다)
  //   stage 2(무지개 도깨비): 물감통 「퐁」(사인 1.5배→제 음으로 떨어짐) + 완전4도 위 같은 나무 소리 50%. 기본 E4.
  S.inst_brush = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = enemyLevel(opts);
    if (!L) return when;
    var f = mtof(enemyMidi(opts, ENEMY_REG.t2, 64));
    function wood(t, ff, g, gb) {
      return maxEnd(
        tone(ctx, t, dest, { wave: 'triangle', freq: nyq(ctx, ff * 1.04), freqEnd: nyq(ctx, ff), glide: 0.012, a: 0.002, d: 0.09, s: 0, r: 0.012, peak: 0.34 * g, lp: L.party ? 1400 : 2200 }),
        tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, ff * 2.4), a: 0.002, d: 0.04, s: 0, r: 0.008, peak: (L.party ? 0.09 : 0.12) * g }),
        tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, ff * 4), a: 0.002, d: 0.025, s: 0, r: 0.006, peak: (L.party ? 0.08 : 0.2) * gb }),
        noise(ctx, t, dest, { ft: 'bandpass', f: 2500, q: 2, a: 0.002, d: 0.012, r: 0.003, peak: 0.4 * gb })
      );
    }
    var end = wood(when, f, L.v, L.b);
    if (L.stage2) end = maxEnd(end,
      tone(ctx, when + 0.02, dest, { wave: 'sine', freq: nyq(ctx, f * 1.5), freqEnd: nyq(ctx, f), glide: 0.06, a: 0.003, d: 0.08, s: 0, r: 0.02, peak: (L.party ? 0.08 : 0.16) * L.v }),
      L.party ? when : wood(when, f * semi(5), 0.5 * L.v, 0.5 * L.b));
    return end;
  };
  // t3 호루라기 기사: 「삑」 — demo_whistle 의 소리(삼각파 + 31Hz 완두콩 떨림 + 숨 노이즈)를 음높이 있는 악기로. 0.11초.
  //   stage 2(호루라기 대장군, 두 사람이 부는 소리): 완전5도 아래(= 4도 위의 옥타브 아래, 4kHz 를 넘지 않게) 두 번째 호루라기 50% + 0.16초로 길게 + 숨 강하게. 기본 E7.
  S.inst_whistle = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = enemyLevel(opts);
    if (!L) return when;
    var f = mtof(enemyMidi(opts, ENEMY_REG.t3, 100)), len = L.stage2 ? 0.16 : 0.11;
    function blow(t, ff, g, gb) {
      return maxEnd(
        tone(ctx, t, dest, { wave: 'triangle', freq: nyq(ctx, ff), freqEnd: nyq(ctx, ff * 0.99), glide: len, a: 0.004, d: 0.02, s: 0.8, hold: Math.max(0, len - 0.05), r: 0.022,
          peak: 0.15 * g, lp: 4500, vibRate: 31, vibDepth: 0.022, vibDelay: 0 }),
        noise(ctx, t, dest, { ft: 'bandpass', f: Math.min(4300, ff * 1.1), q: 3, a: 0.004, d: 0.02, s: 0.6, hold: Math.max(0, len - 0.05), r: 0.02, peak: 0.07 * gb })
      );
    }
    var end = blow(when, f, L.v, L.b);
    if (L.stage2) end = maxEnd(end, blow(when + 0.006, f / semi(7), (L.party ? 0.3 : 0.5) * L.v, 0.8 * L.b));
    return end;
  };
  // t4 국자 장군: 「땡」 — 국자로 냄비를 치는 금속 소리(사인 기음 0.22초 + 2.01배(맥놀이) + 비정수 2.76·5.4배 금속 배음 + 사각파 공진 짧게 + 3kHz 타격 노이즈).
  //   stage 2(냄비 대장군, 양손 뚜껑): 뚜껑 「챙」(5kHz 대역 노이즈 0.28초 감쇠) + 완전4도 위 같은 냄비 50%. 기본 E4.
  S.inst_ladle = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = enemyLevel(opts);
    if (!L) return when;
    var f = mtof(enemyMidi(opts, ENEMY_REG.t4, 64));
    function pot(t, ff, g, gb) {
      return maxEnd(
        tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, ff), a: 0.002, d: 0.22, s: 0, r: 0.02, peak: 0.24 * g }),
        tone(ctx, t, dest, { wave: 'pulse', duty: 0.5, freq: nyq(ctx, ff), a: 0.002, d: 0.05, s: 0, r: 0.01, peak: 0.1 * g, lp: L.party ? 900 : 2500 }),
        L.party ? t : tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, ff * 2.01), a: 0.002, d: 0.2, s: 0, r: 0.015, peak: 0.09 * g }),
        L.party ? t : tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, ff * 2.76), a: 0.002, d: 0.16, s: 0, r: 0.01, peak: 0.12 * gb }),
        L.party ? t : tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, Math.min(4000, ff * 5.4)), a: 0.002, d: 0.04, s: 0, r: 0.008, peak: 0.03 * gb }),
        noise(ctx, t, dest, { ft: 'bandpass', f: 3000, q: 2.5, a: 0.002, d: 0.014, r: 0.004, peak: 0.3 * gb })
      );
    }
    var end = pot(when, f, L.v, L.b);
    if (L.stage2) end = maxEnd(end,
      noise(ctx, when + 0.004, dest, { ft: 'bandpass', f: 5000, q: 1.2, a: 0.003, d: 0.28, s: 0, r: 0.03, peak: (L.party ? 0.03 : 0.06) * L.b }),
      L.party ? when : pot(when, f * semi(5), 0.5 * L.v, 0.5 * L.b));
    return end;
  };
  // 적 ID → 악기(엔진 연결용 표). 표에 없는 적(3막 이후·모르는 ID)은 지금 악기 inst_guard 그대로(대체 경로).
  MIX.ENEMY_INST = { t1: 'inst_tambourine', t2: 'inst_brush', t3: 'inst_whistle', t4: 'inst_ladle' };
  MIX.ENEMY_REG = ENEMY_REG;
  MIX.enemyInst = function (enemyId) {
    return (enemyId != null && MIX.ENEMY_INST[enemyId]) || MIX.OWNER_INST.enemy;
  };
  // groupPlan 덧붙임: members 의 적 멤버에 enemyId·stage 가 있으면 그 적 악기로(없으면 지금처럼 inst_guard). 다른 결과는 그대로.
  var groupPlanGuard = MIX.groupPlan;
  MIX.groupPlan = function (judge, members) {
    var list = groupPlanGuard(judge, members);
    var en = (members || []).filter(function (m) { return m && m.owner === 'enemy'; }), e = 0;
    list.forEach(function (p) {
      if (p.owner !== 'enemy') return;
      var m = en[e++] || {};
      p.name = MIX.enemyInst(m.enemyId);
      if (m.stage != null) p.opts.stage = m.stage;
    });
    return list;
  };

  // ===== 3막 「솜구름 동굴」(task#354, 후보 사본 — 덧붙이기만) =====
  // 근거: docs/구체화/제3막 데이터.md 4장(적 2종 고유 소리)·10장(곡 목록 요청서 5~9번). 120 BPM, 1박 0.5초.
  // --- 노트 시각 예고음(defendSynth, 엔진 flowPlan 이 vel .45·stage 로 예약 — demo_whistle 과 같은 opts: stage, special, vel) ---
  // t5 고무줄 거미 「띠용」: 튕긴 고무줄. 시작음 하나에서 아래로 미끄러진다(삼각파 1.5배 → 제 음, 16Hz 떨림) + 튕김 클릭. 1단계 G4 약 0.15초.
  //   stage 2(여왕거미): 더 낮고(완전5도 아래 C4) 긴 「띠요옹」 0.25초, 떨림 느리고 깊게, 사각파 몸통을 더해 굵게.
  function rubberCore(ctx, t, dest, f, len, g, big) {
    return maxEnd(
      tone(ctx, t, dest, { wave: 'triangle', freq: nyq(ctx, f * 1.5), freqEnd: nyq(ctx, f), glide: big ? 0.09 : 0.05, a: 0.002, d: len * 0.6, s: 0.3, hold: len * 0.2, r: len * 0.2,
        peak: 0.3 * g, lp: big ? 1600 : 2600, vibRate: big ? 11 : 16, vibDepth: big ? 0.05 : 0.03, vibDelay: 0.03 }),
      big ? tone(ctx, t, dest, { wave: 'pulse', duty: 0.25, freq: nyq(ctx, f * 1.5), freqEnd: nyq(ctx, f), glide: 0.09, a: 0.003, d: len * 0.5, s: 0, r: 0.03, peak: 0.07 * g, lp: 1200 }) : t,
      noise(ctx, t, dest, { ft: 'bandpass', f: 2200, q: 2, a: 0.001, d: 0.006, r: 0.002, peak: 0.2 * g })
    );
  }
  S.demo_rubber = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    if (!(v > 0)) return when;
    var big = opts.stage === 2, f = big ? 262 : 392;
    var end = rubberCore(ctx, when, dest, f, big ? 0.25 : 0.15, big ? 1.1 * v : v, big);
    if (opts.special) end = maxEnd(end, rubberCore(ctx, when, dest, f * semi(7), big ? 0.25 : 0.15, 0.5 * v, big));
    return end;
  };
  // t6 뽁뽁이 문지기 「뽁」: 에어캡이 터지는 짧은 소리. 시작음 하나(두 번 터지지 않음) — 대역 노이즈 터짐 + 아주 짧게 떨어지는 사인(1.3배 → 제 음 25ms). 1단계 1.6kHz 약 0.06초.
  //   stage 2(뽁뽁이 거인): 더 낮고(1.1kHz) 굵은 「뽀옥」 0.12초 — 한 옥타브 아래 삼각파 몸통을 같은 시작 시각에 더한다(시작음은 여전히 하나).
  function bubbleCore(ctx, t, dest, f, big, g) {
    return maxEnd(
      noise(ctx, t, dest, { ft: 'bandpass', f: Math.min(4000, f * 1.2), q: 3, a: 0.001, d: big ? 0.03 : 0.016, r: 0.004, peak: 0.3 * g }),
      tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, f * 1.3), freqEnd: nyq(ctx, f), glide: big ? 0.05 : 0.025, a: 0.001, d: big ? 0.1 : 0.05, s: 0, r: 0.01, peak: 0.2 * g }),
      big ? tone(ctx, t, dest, { wave: 'triangle', freq: nyq(ctx, f * 0.65), freqEnd: nyq(ctx, f * 0.5), glide: 0.05, a: 0.002, d: 0.1, s: 0, r: 0.015, peak: 0.18 * g, lp: 1800 }) : t
    );
  }
  S.demo_bubble = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    if (!(v > 0)) return when;
    var big = opts.stage === 2, f = big ? 1100 : 1600;
    var end = bubbleCore(ctx, when, dest, f, big, v);
    if (opts.special) end = maxEnd(end, bubbleCore(ctx, when, dest, f * semi(7) > 3600 ? f / semi(5) : f * semi(7), big, 0.5 * v));
    return end;
  };

  // --- 적별 막기 성공 악기(task#350 과 같은 계약: midi|note, judge, vel, stage, withParty) ---
  // 음역: 3막 파티(용사 72~90, 힐러 76~95, 법사 84~102)를 피해 t5 = 용사 아래 C4~C5(60~72), t6 = 법사 위 B6~B7(95~107, 4kHz 아래).
  ENEMY_REG.t5 = { LOW: 60, HIGH: 72 };
  ENEMY_REG.t6 = { LOW: 95, HIGH: 107 };
  // t5 고무줄 거미: 「띠용」을 음높이 있는 악기로 — 4도 위에서 제 음으로 50ms 미끄러지는 삼각파 + 2배 사인 + 2.4배 고무 배음 + 튕김 클릭. 약 0.16초.
  //   stage 2(여왕거미): 더 굵고 어둡고 긴 「띠요옹」 — 5도 위에서 90ms 로 내려와 제 음 반음 아래까지 출렁였다 돌아옴(느린 떨림), 사각파 25% 몸통, 로우패스 1.4kHz, 0.26초.
  //   (음높이 자체는 곡 선율 음 그대로 — 선율·음역 규칙과 250Hz 아래 금지 때문. '더 낮게'는 예고음 demo_rubber 가 실제로 5도 낮아진다)
  S.inst_rubber = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = enemyLevel(opts);
    if (!L) return when;
    var f = mtof(enemyMidi(opts, ENEMY_REG.t5, 64)), big = L.stage2, len = big ? 0.26 : 0.16;
    return maxEnd(
      tone(ctx, when, dest, { wave: 'triangle', freq: nyq(ctx, f * (big ? semi(7) : semi(5))), freqEnd: nyq(ctx, f), glide: big ? 0.09 : 0.05, a: 0.002, d: len * 0.6, s: 0.25, hold: len * 0.15, r: len * 0.25,
        peak: 0.32 * L.v, lp: L.party ? 1000 : big ? 1400 : 2400, vibRate: big ? 9 : 15, vibDepth: big ? 0.03 : 0.015, vibDelay: big ? 0.07 : 0.05 }),
      big ? tone(ctx, when, dest, { wave: 'pulse', duty: 0.25, freq: nyq(ctx, f * semi(7)), freqEnd: nyq(ctx, f), glide: 0.09, a: 0.003, d: 0.15, s: 0, r: 0.03, peak: (L.party ? 0.04 : 0.08) * L.v, lp: 1200 }) : when,
      L.party ? when : tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 2), a: 0.002, d: 0.07, s: 0, r: 0.012, peak: 0.1 * L.v }),
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 2.4), a: 0.002, d: 0.035, s: 0, r: 0.008, peak: (L.party ? 0.06 : 0.12) * L.b }),
      noise(ctx, when, dest, { ft: 'bandpass', f: 2200, q: 2, a: 0.001, d: 0.008, r: 0.002, peak: 0.3 * L.b })
    );
  };
  // t6 뽁뽁이 문지기: 「뽁」을 음높이 있는 악기로 — 제 음의 1.12배에서 25ms 만에 떨어지는 사인 + 터짐 노이즈(제 음 대역) + 0.5배 삼각파 살짝. 약 0.07초.
  //   stage 2(뽁뽁이 거인): 더 낮고 굵은 「뽀옥」 — 한 옥타브 아래 삼각파 몸통(0.65배 → 0.5배)을 크게, 0.13초. 시작음은 하나.
  S.inst_bubble = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = enemyLevel(opts);
    if (!L) return when;
    var f = mtof(enemyMidi(opts, ENEMY_REG.t6, 100)), big = L.stage2;
    return maxEnd(
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, Math.min(4000, f * 1.12)), freqEnd: nyq(ctx, f), glide: 0.025, a: 0.001, d: big ? 0.09 : 0.055, s: 0, r: 0.01, peak: 0.16 * L.v }),
      noise(ctx, when, dest, { ft: 'bandpass', f: Math.min(4000, f), q: 3.5, a: 0.001, d: big ? 0.025 : 0.014, r: 0.004, peak: 0.26 * L.b }),
      L.party && !big ? when : tone(ctx, when, dest, { wave: 'triangle', freq: nyq(ctx, f * (big ? 0.65 : 0.5)), freqEnd: nyq(ctx, f * 0.5), glide: 0.05, a: 0.002, d: big ? 0.11 : 0.04, s: 0, r: 0.015,
        peak: (big ? (L.party ? 0.08 : 0.16) : 0.05) * L.v, lp: 2500 })
    );
  };
  MIX.ENEMY_INST.t5 = 'inst_rubber';
  MIX.ENEMY_INST.t6 = 'inst_bubble';

  // --- 미니게임·장면 효과음 ---
  // mg_leaf_bloom: 풀피리 배우기에서 맞힌 힐러 노트마다 시든 풀이 핀다. opts.step 0~3 → G5 A5 C6 D6(5음 음계로 오름) 부드러운 피리 「뿌」 + 잎 펴지는 사각 노이즈.
  //   step 3(4포기째): 위로 E6·G6 반짝임을 더한다(mg_armor_piece 의 「짠」과 같은 자리). 약 0.3초.
  S.mg_leaf_bloom = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts), st = Math.max(0, Math.min(3, opts.step | 0)), notes = [79, 81, 84, 86];
    if (!(v > 0)) return when;
    var f = mtof(notes[st]);
    var end = maxEnd(
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f), a: 0.025, d: 0.08, s: 0.6, hold: 0.1, r: 0.09, peak: 0.16 * v, vibRate: 6, vibDepth: 0.006, vibDelay: 0.12 }),
      tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 2), a: 0.025, d: 0.08, s: 0.3, hold: 0.06, r: 0.06, peak: 0.025 * v }),
      noise(ctx, when, dest, { ft: 'bandpass', f: 3500, fEnd: 5000, q: 1.5, a: 0.01, d: 0.05, r: 0.02, peak: 0.08 * v })
    );
    if (st === 3) [88, 91].forEach(function (n, i) {
      end = maxEnd(end, tone(ctx, when + 0.07 + i * 0.05, dest, { wave: 'sine', freq: nyq(ctx, mtof(n)), a: 0.002, d: 0.15, s: 0, r: 0.03, peak: 0.06 * v }));
    });
    return end;
  };
  // sfx_leaf_slap: 힐러 합류 장면 — 잎사귀가 코에 '찰싹' 붙는 웃음 소리. 짧은 대역 노이즈 '찰' + 작은 사인 「뾰잉」(880 → 520Hz). 약 0.2초. 가볍게.
  S.sfx_leaf_slap = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    return maxEnd(
      noise(ctx, when, dest, { ft: 'bandpass', f: 1800, q: 0.9, a: 0.001, d: 0.03, r: 0.008, peak: 0.35 * v }),
      noise(ctx, when + 0.012, dest, { ft: 'highpass', f: 4000, a: 0.001, d: 0.02, r: 0.005, peak: 0.08 * v }),
      tone(ctx, when + 0.03, dest, { wave: 'sine', freq: 880, freqEnd: 520, glide: 0.12, a: 0.004, d: 0.12, s: 0.2, r: 0.04, peak: 0.12 * v, vibRate: 12, vibDepth: 0.03 })
    );
  };

  // --- 3막 파티 음역·힐러·메아리 규칙(엔진 연결용 상수) ---
  // PARTY_INDEX: playPartyNote 의 chordTone 구성음 번호 바탕(+ note.step%3). 용사 3(근음+1옥타브~), 힐러 4(용사 바로 위 구성음), 법사 6(근음+2옥타브~).
  //  → 같은 노트(같은 step)에서 용사 < 힐러 < 법사, 용사~힐러는 이웃 구성음(3~5반음), 힐러~법사는 두 구성음 위(7반음 이상).
  //  지금 엔진의 힐러 바탕 1(용사 아래)을 바꾸는 것 — 1·2막에는 힐러 노트가 없어서 소리가 달라지는 곳은 3막뿐이다.
  MIX.PARTY_INDEX = { hero: 3, mage: 6, healer: 4 };
  // 힐러 풀피리 길이: 정박에만 오는 긴 음 — 0.9박. 엔진은 opts.dur = HEALER_BEATS(박)로 넘기고 core/03-audio.js scheduleEvent 가 초로 바꿔 synth 에 준다(120 BPM 0.45초).
  //  (지금 엔진은 dur 를 안 넘겨 기본 0.2박 = 0.1초 → inst_healer 최소 0.12초로 짧게 울린다)
  MIX.HEALER_BEATS = 0.9;
  // 메아리(mg_echo, 제3막 데이터 6장·10장 9번): 맞힌 노트의 레인 악기를 다음 박(1박 뒤)에 반 세기로 한 번 더. 판정음은 메아리하지 않는다. 새 소리 없음.
  MIX.ECHO = { BEATS: 1, VEL: 0.5 };
  // echoPlan(plan, spb): MIX.plan/groupPlan 결과에서 악기만 골라 delay + ECHO.BEATS × spb, vel × ECHO.VEL, opts.echo = true 로 돌려준다.
  MIX.echoPlan = function (plan, spb) {
    var out = [], d = MIX.ECHO.BEATS * (spb > 0 ? spb : 0.5);
    (plan || []).forEach(function (p) {
      if (!p || /^judge_/.test(p.name)) return;
      var o = {}, k;
      for (k in p.opts) o[k] = p.opts[k];
      o.vel = (o.vel != null ? +o.vel : 1) * MIX.ECHO.VEL;
      o.echo = true;
      out.push({ name: p.name, delay: (p.delay || 0) + d, opts: o, owner: p.owner });
    });
    return out;
  };


  // ===== 4막 「대마왕 성」 + 엔딩(task#370, 후보 사본 — 덧붙이기만) =====
  // 근거: docs/구체화/제4막 데이터.md 4-4장(풍금)·9장(곡·소리 11항목). 130 BPM, 1박 0.4615초.
  // --- 마왕 고유 악기 inst_boss 「빼앗긴 노래」 장난감 풍금(리드 오르간) ---
  // 적 노트를 직접 막아 낸 순간(PERFECT·GOOD) 그 노트의 음높이(AUDIO.bossTone — 셀 enemyPitches)로 울린다. 시범(flowPlan)도 같은 함수·같은 음. MISS = 무음.
  // 계약은 다른 적 악기와 같다: midi|note, judge, vel, stage(1 지휘봉 · 2 왕관 · 3 그림자), withParty.
  //  - 음역 C4~C5(60~72, ENEMY_REG.boss)로 접는다 → 용사 실로폰(72~)·힐러 플루트(76~)·법사 첼레스타(84~) 아래, 4막 반주(B3 59 이하) 위.
  //  - 소리: 리드(떨판) 두 개 — 펄스 30% + 0.6% 높인 펄스 45%(맥놀이 = 풍금 리드의 '웅' 떨림) → 로우패스 2.6kHz + 바람통 숨(대역 노이즈 1.6kHz)
  //    + 6Hz 트레몰로 대신 느린 비브라토(2.5% 아님, 0.3%) + 건반 '탁'(짧은 대역 노이즈 3kHz). 어택 12ms(풍금은 부드럽게 열림), 0.25초.
  //  - stage 2(왕관): 4피트 스톱(옥타브 위 사인) 35% 를 더해 반짝. stage 3(그림자): 리드 하나를 더(1.006배 아래 = 넓은 떨림), 로우패스 1.6kHz 로 어둡게, 0.3초.
  //  - 모든 발진기 ≥ 262Hz(C4), 노이즈 필터 ≥ 1kHz — 캐릭터 악기 대역 규칙(dev/check.js).
  ENEMY_REG.boss = { LOW: 60, HIGH: 72 };
  S.inst_boss = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = enemyLevel(opts);
    if (!L) return when;
    var f = mtof(enemyMidi(opts, ENEMY_REG.boss, 67)), st = Math.max(1, Math.min(3, Math.round(+opts.stage) || 1));
    var len = st === 3 ? 0.3 : 0.25;
    // BGM 악보(event_ending)는 opts.note + opts.dur(초)로 부른다 → 그때만 길이를 따른다. 레인(입력·시범)은 opts.midi 라 늘 0.25초(엔진 기본 dur 무시).
    if (opts.midi == null && opts.note != null && opts.dur > len) len = Math.min(4, +opts.dur);
    var hold = Math.max(0, len - 0.012 - 0.05 - 0.06), lp = L.party ? 1400 : st === 3 ? 1600 : 2600;
    function reed(ff, duty, g) {
      return tone(ctx, when, dest, { wave: 'pulse', duty: duty, freq: nyq(ctx, ff), a: 0.012, d: 0.05, s: 0.75, hold: hold, r: 0.06, peak: g, lp: lp,
        vibRate: 5.5, vibDepth: 0.003, vibDelay: 0.08 });
    }
    var end = maxEnd(
      reed(f, 0.3, 0.13 * L.v),
      reed(f * 1.006, 0.45, 0.07 * L.v),
      noise(ctx, when, dest, { ft: 'bandpass', f: 1600, q: 1.2, a: 0.012, d: 0.05, s: 0.5, hold: hold, r: 0.05, peak: 0.025 * L.b }),
      noise(ctx, when, dest, { ft: 'bandpass', f: 3000, q: 2, a: 0.002, d: 0.01, r: 0.003, peak: 0.08 * L.b })
    );
    if (st === 2 && !L.party) end = maxEnd(end, tone(ctx, when, dest, { wave: 'sine', freq: nyq(ctx, f * 2), a: 0.012, d: 0.05, s: 0.6, hold: hold, r: 0.06, peak: 0.045 * L.b }));
    if (st === 3) end = maxEnd(end, reed(f / 1.006, 0.3, (L.party ? 0.04 : 0.07) * L.v));
    return end;
  };
  MIX.ENEMY_INST.boss = 'inst_boss';

  // --- 변신 효과음 2종(엔진: 4막 변신 때 'transform' 대신 — patch_act4_core.diff) ---
  // transform_crown 「반짝」: 1차 변신(왕관). 높은 종 3음 C7·E7·G7 이 40ms 간격으로 오르고(사인 + 2.76배 종 배음 약하게) 마지막 음이 0.5초 울림 + 반짝 노이즈. 약 0.7초.
  S.transform_crown = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    var end = noise(ctx, when, dest, { ft: 'highpass', f: 6000, a: 0.004, d: 0.12, r: 0.04, peak: 0.06 * v });
    [96, 100, 103].forEach(function (n, i) {
      var t = when + i * 0.04, ff = mtof(n), last = i === 2;
      end = maxEnd(end,
        tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, ff), a: 0.002, d: last ? 0.5 : 0.12, s: 0, r: 0.04, peak: 0.13 * v }),
        tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, Math.min(9000, ff * 2.76)), a: 0.002, d: 0.05, s: 0, r: 0.01, peak: 0.025 * v }));
    });
    return end;
  };
  // transform_shadow 「휘리릭」: 2차 변신(그림자). 낮게 쓸어내리는 바람 — 대역 노이즈 2.4kHz → 220Hz(0.6초) + 사인 420 → 90Hz 미끄럼(10Hz 떨림) + 끝 '훅'. 약 0.75초.
  S.transform_shadow = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    return maxEnd(
      noise(ctx, when, dest, { ft: 'bandpass', f: 2400, fEnd: 220, q: 2.2, sweep: 0.6, a: 0.05, d: 0.2, s: 0.7, hold: 0.25, r: 0.2, peak: 0.32 * v }),
      tone(ctx, when + 0.02, dest, { wave: 'triangle', freq: 420, freqEnd: 90, glide: 0.6, a: 0.04, d: 0.25, s: 0.5, hold: 0.2, r: 0.2, peak: 0.16 * v, vibRate: 10, vibDepth: 0.04, vibDelay: 0.05 }),
      noise(ctx, when + 0.6, dest, { ft: 'lowpass', f: 400, a: 0.01, d: 0.08, r: 0.05, peak: 0.25 * v })
    );
  };
  // --- 성문 암호(mg_gate) 자물쇠 ---
  // mg_lock_open 「철컥」: 라운드 통과. 쇠 걸쇠 두 번(3.2kHz '철' → 50ms 뒤 1.8kHz '컥') + 사인 1.2kHz 울림 짧게. 약 0.2초. opts.step 0~3(자물쇠 번호)이면 울림음이 C6 D6 E6 G6 로 오른다.
  S.mg_lock_open = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    if (!(v > 0)) return when;
    var ring = opts.step == null ? 84 : [84, 86, 88, 91][Math.max(0, Math.min(3, opts.step | 0))];
    return maxEnd(
      noise(ctx, when, dest, { ft: 'bandpass', f: 3200, q: 3, a: 0.001, d: 0.018, r: 0.004, peak: 0.4 * v }),
      noise(ctx, when + 0.05, dest, { ft: 'bandpass', f: 1800, q: 2.5, a: 0.001, d: 0.03, r: 0.006, peak: 0.45 * v }),
      tone(ctx, when + 0.05, dest, { wave: 'sine', freq: mtof(ring), a: 0.002, d: 0.14, s: 0, r: 0.02, peak: 0.1 * v }),
      tone(ctx, when + 0.05, dest, { wave: 'pulse', duty: 0.5, freq: 330, a: 0.002, d: 0.025, s: 0, r: 0.006, peak: 0.07 * v, lp: 1500 })
    );
  };
  // mg_lock_fail 「덜컹」: 라운드 실패. 안 열린 자물쇠가 문에 부딪혀 세 번 흔들림(로우패스 노이즈 + 낮은 펄스 150Hz, 55·120ms 간격, 점점 약하게). 약 0.3초.
  S.mg_lock_fail = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    var end = when;
    [[0, 1, 160], [0.055, 0.7, 140], [0.12, 0.45, 150]].forEach(function (k) {
      var t = when + k[0], g = k[1] * v;
      end = maxEnd(end,
        noise(ctx, t, dest, { ft: 'lowpass', f: 700, a: 0.002, d: 0.05, r: 0.01, peak: 0.4 * g }),
        tone(ctx, t, dest, { wave: 'pulse', duty: 0.5, freq: k[2], freqEnd: k[2] * 0.8, a: 0.002, d: 0.06, s: 0, r: 0.012, peak: 0.12 * g, lp: 900 }),
        noise(ctx, t, dest, { ft: 'bandpass', f: 1400, q: 2, a: 0.001, d: 0.012, r: 0.003, peak: 0.12 * g }));
    });
    return end;
  };
  // --- 엔딩 ---
  // sfx_bow_ta 「짠!」: 다 같이 꾸벅. 파티 악기 한 화음(C장조) — 실로폰풍 C6 + 피리풍 E5·G5 + 종풍 C7 을 한 번에, 장난감 '짠'(펄스 화음 0.35초) + 반짝. 박수 소리 없음.
  S.sfx_bow_ta = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    var end = sparkle(ctx, when + 0.05, dest, 0.8 * v);
    [72, 76, 79, 84].forEach(function (n) {
      end = maxEnd(end, tone(ctx, when, dest, { wave: 'pulse', duty: 0.25, freq: mtof(n), a: 0.003, d: 0.08, s: 0.55, hold: 0.18, r: 0.1, peak: 0.06 * v, lp: 4000 }));
    });
    return maxEnd(end,
      tone(ctx, when, dest, { wave: 'sine', freq: mtof(96), a: 0.002, d: 0.35, s: 0, r: 0.03, peak: 0.06 * v }),
      tone(ctx, when, dest, { wave: 'sine', freq: mtof(84), a: 0.002, d: 0.3, s: 0, r: 0.02, peak: 0.12 * v }));
  };
  // sfx_confetti 「퐁퐁」: 색종이 터짐. 작은 '퐁' 5개(사인이 위로 튀는 짧은 음, 높이·간격은 정해진 난수 seed) + 종이 사각 노이즈. 약 0.6초. 박수처럼 들리지 않게 노이즈는 짧고 약하게.
  S.sfx_confetti = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    if (!(v > 0)) return when;
    var rand = rng(opts.seed == null ? 4 : opts.seed), end = when, t = when;
    for (var i = 0; i < 5; i++) {
      var f = 520 + rand() * 480;
      end = maxEnd(end,
        tone(ctx, t, dest, { wave: 'sine', freq: f, freqEnd: f * 1.7, glide: 0.05, a: 0.002, d: 0.07, s: 0, r: 0.015, peak: 0.16 * v * (1 - i * 0.12) }),
        noise(ctx, t + 0.01, dest, { ft: 'highpass', f: 5000, a: 0.002, d: 0.02, r: 0.006, peak: 0.03 * v }));
      t += 0.08 + rand() * 0.05;
    }
    return end;
  };
  // sfx_page_turn: 크레딧·기록 쪽 넘김. 종이가 휙 넘어가는 대역 노이즈(1.2 → 4kHz, 0.13초) + 끝에 종이가 닿는 '팔'(로우패스 노이즈 짧게). 약 0.18초.
  S.sfx_page_turn = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    return maxEnd(
      noise(ctx, when, dest, { ft: 'bandpass', f: 1200, fEnd: 4000, q: 1.1, sweep: 0.13, a: 0.03, d: 0.06, s: 0.5, hold: 0.02, r: 0.03, peak: 0.16 * v }),
      noise(ctx, when + 0.13, dest, { ft: 'lowpass', f: 900, a: 0.002, d: 0.03, r: 0.01, peak: 0.12 * v })
    );
  };
  // 4막 효과음 → 엔진 장면(patch_act4_core.diff 와 api_act4_sound.md 3장). 엔진은 이 표에서 이름만 읽는다.
  MIX.ACT4_SFX = { transform: ['transform_crown', 'transform_shadow'], lockOpen: 'mg_lock_open', lockFail: 'mg_lock_fail', bow: ['sfx_bow_ta', 'sfx_confetti'], page: 'sfx_page_turn' };



  // ===== task#394(TASK#397) 3막 몬스터 되돌림 · 상태이상·응원 · 엔딩 셔터 소리 (후보 사본 — 덧붙이기만) =====
  // 근거: docs/구체화/아트·사운드 요청서 — 사용자 결정 반영.md 3·4·8장(최신, 우선), 엔딩 재설계.md 6-0·13장, 결정 기록 203행(ART-20).
  // t5 = 자장가 거인(→ 꿈나라 거인), t6 = 훌라후프 회오리(→ 대회오리). 적 ID·셀·HP 는 그대로, 고유음·음역을 바꾼다.
  // 이름(요청서 8장 = 데이터 act3.js defendSynthByPhase = 기술 task398 RhythmGame.enemyDemoId 가 돌려주는 이름):
  //   demo_lullaby(1단계 실로폰 — stage 2 면 오르골) · demo_musicbox(2단계 오르골) · demo_hoop(1단계 휘잉 — stage 2 면 휘이잉) · demo_hoop_big(2단계 휘이잉).
  //   직접 누름 경로는 같은 함수의 inst_ 별칭: MIX.ENEMY_INST.t5 = inst_lullaby(= demo_lullaby), t6 = inst_hoop(= demo_hoop), stage 로 2단계 소리.
  // 계약(다른 적 악기와 같음): midi|note, judge(MISS = 무음), vel, stage(1|2), withParty, special(특수 노트 = 5도 위 겹음, 2막 규칙).
  //  - midi 가 없으면(지금 엔진 시범 경로는 음을 안 넘김) 그 적의 자장가·휘잉 줄에서 '다음 음'을 하나씩 쓴다(요청서 8장 1번). 엔진이 midi 를 넘기면(patch_r394_core.diff) 곡 선율 음.
  //  - 음역: 실로폰 C3~C4(48~60, 요청서 'C3~G3' — 마림바 느낌), 오르골 C6~C7(84~96, 요청서 'C6~G6 근처') + 4도 위 겹음, 휘잉 B6~B7(95~107, inst_guard C4~B4 와 멀리).
  //    ★ 실로폰은 이 파일의 '발진기 ≥ 250Hz' 규칙(dev/check.js 캐릭터 악기)에서 뺀다 — 낮은 음역이 요청 자체. 기음 대신 4배음(마림바 조율 배음)·말렛 소리가 킥 대역 위에서 음높이를 실어 준다.
  var R394_REG = { lullaby: { LOW: 48, HIGH: 60 }, musicbox: { LOW: 84, HIGH: 96 }, hoop: { LOW: 95, HIGH: 107 } };
  ENEMY_REG.t5 = R394_REG.lullaby;      // 적 t5 음역 = 실로폰(scores ENEMY_SHIFT.t5 −24 와 같음). 옛 inst_rubber 도 이 표를 읽는다(없애는 소리)
  function foldTo(m, reg) { m = Math.round(m); while (m < reg.LOW) m += 12; while (m > reg.HIGH) m -= 12; return m; }
  // 음이 안 넘어올 때 쓰는 '다음 음' 줄(직접 만든 자장가 조각 / 휘잉 오르내림). ctx 마다 따로 센다(같은 ctx 안에서만 이어짐).
  var R394_ROW = { lullaby: [55, 52, 55, 52, 53, 50, 52, 48, 52, 53, 55, 57, 55, 53, 52, 50], hoop: [100, 103, 105, 103, 100, 98, 100, 103] };
  var rowCount = new WeakMap();
  function nextRowNote(ctx, key) {
    var c = rowCount.get(ctx); if (!c) { c = {}; rowCount.set(ctx, c); }
    var i = c[key] || 0; c[key] = i + 1;
    return R394_ROW[key][i % R394_ROW[key].length];
  }
  function r394Midi(ctx, opts, key) {
    var m = opts.midi != null ? +opts.midi : opts.note != null ? +opts.note : NaN;
    return isFinite(m) ? m : nextRowNote(ctx, key);
  }
  // --- 실로폰(마림바 느낌) 「통」: 사인 기음 0.26초(약하게 — 킥 첫소리 150Hz 와 같은 자리) + 4배음(마림바 막대 조율 배음, 가장 크게 — 첫소리를 킥 대역 위로 실음) + 10배음 반짝(짧게) + 삼각파 몸통(로우패스 800Hz) + 털실 말렛 '톡'(900Hz) ---
  function xyloCore(ctx, t, dest, f, g, gb, party) {
    return maxEnd(
      tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, f), a: 0.003, d: 0.26, s: 0, r: 0.03, peak: 0.12 * g }),
      tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, f * 4), a: 0.002, d: 0.14, s: 0, r: 0.015, peak: (party ? 0.12 : 0.24) * g }),
      party ? t : tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, f * 10), a: 0.002, d: 0.018, s: 0, r: 0.006, peak: 0.03 * gb }),
      tone(ctx, t, dest, { wave: 'triangle', freq: nyq(ctx, f), a: 0.003, d: 0.07, s: 0, r: 0.012, peak: 0.05 * g, lp: 800 }),
      noise(ctx, t, dest, { ft: 'bandpass', f: 900, q: 1.4, a: 0.002, d: 0.018, r: 0.004, peak: 0.3 * gb })
    );
  }
  // --- 오르골 「팅~」: 빗살 튕김. 사인 기음 0.38초 감쇠(약 0.4초) + 0.3% 맥놀이 + 2배음(4kHz 아래만) + 4.2배 '팅'(4kHz 아래만) + 튕김 클릭(5kHz 위 노이즈 4ms) ---
  function musicBoxCore(ctx, t, dest, f, g, gb, party, d) {
    d = d || 0.38;
    return maxEnd(
      tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, f), a: 0.002, d: d, s: 0, r: 0.03, peak: 0.2 * g }),
      tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, f * 1.003), a: 0.004, d: d * 0.8, s: 0, r: 0.03, peak: 0.07 * g }),
      party || f * 2 > 4000 ? t : tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, f * 2), a: 0.002, d: d * 0.35, s: 0, r: 0.02, peak: 0.06 * g }),
      f * 4.2 > 4000 ? t : tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, f * 4.2), a: 0.002, d: 0.05, s: 0, r: 0.01, peak: (party ? 0.03 : 0.06) * gb }),
      noise(ctx, t, dest, { ft: 'highpass', f: 5000, a: 0.001, d: 0.004, r: 0.002, peak: 0.09 * gb })
    );
  }
  // --- 휘잉: 0.85배에서 제 음으로 60ms 올라가는 사인(7Hz 출렁임) + 바람 노이즈(1.2kHz → 제 음 근처로 쓸어 올림) + 끝 '잉'(삼각파). 시작음 하나 ---
  function hoopCore(ctx, t, dest, f, len, g, gb, party) {
    return maxEnd(
      tone(ctx, t, dest, { wave: 'sine', freq: nyq(ctx, f * 0.85), freqEnd: nyq(ctx, f), glide: 0.06, a: 0.012, d: 0.03, s: 0.7, hold: Math.max(0, len - 0.08), r: 0.04,
        peak: 0.13 * g, vibRate: 7, vibDepth: 0.018, vibDelay: 0.06 }),
      party ? t : tone(ctx, t, dest, { wave: 'triangle', freq: nyq(ctx, f), a: 0.02, d: 0.04, s: 0, r: 0.02, peak: 0.04 * g, lp: 4200 }),
      noise(ctx, t, dest, { ft: 'bandpass', f: 1200, fEnd: Math.min(4000, f), q: 1.4, a: 0.02, d: 0.04, s: 0.5, hold: Math.max(0, len - 0.09), r: 0.03, sweep: len, peak: (party ? 0.06 : 0.12) * gb })
    );
  }
  // 겹음 음높이: 4도 위(+5)·5도 위(+7)를 같은 음역 안에 둔다(넘치면 한 옥타브 아래 — 휘잉·오르골이 4kHz 를 넘지 않게).
  function upIn(m, k, reg) { var u = m + k; return u > reg.HIGH ? u - 12 : u; }
  function lullabyVoice(ctx, when, dest, opts, big) {
    opts = opts || {};
    var L = enemyLevel(opts);
    if (!L) return when;
    var m = r394Midi(ctx, opts, 'lullaby'), end, g = L.v, gb = L.b;
    if (big) {   // 꿈나라 거인 오르골: 1단계 음과 같은 음이름을 C6~C7 로 + 4도 위 겹음(ART-20)
      var mb = foldTo(m, R394_REG.musicbox), up = upIn(mb, 5, R394_REG.musicbox);
      end = maxEnd(musicBoxCore(ctx, when, dest, mtof(mb), 1.1 * g, gb, L.party), musicBoxCore(ctx, when, dest, mtof(up), (L.party ? 0.3 : 0.5) * g, 0.6 * gb, true));
      if (opts.special) end = maxEnd(end, musicBoxCore(ctx, when, dest, mtof(upIn(mb, 7, R394_REG.musicbox)), 0.45 * g, 0.5 * gb, true));
      return end;
    }
    var mx = foldTo(m, R394_REG.lullaby);
    end = xyloCore(ctx, when, dest, mtof(mx), 1.3 * g, 1.3 * gb, L.party);   // ×1.3(+2.3dB): 낮은 자리라 반주 위로 세움(check_r394 D)
    if (opts.special) end = maxEnd(end, xyloCore(ctx, when, dest, mtof(mx + 7), 0.5 * g, 0.5 * gb, true));
    return end;
  }
  function hoopVoice(ctx, when, dest, opts, big) {
    opts = opts || {};
    var L = enemyLevel(opts);
    if (!L) return when;
    var m = foldTo(r394Midi(ctx, opts, 'hoop'), R394_REG.hoop), f = mtof(m), len = big ? 0.3 : 0.2;
    // 대회오리 「휘이잉」: 더 크고(×1.25) 길고 넓게(30ms 뒤 두 번째 바람) + 4도 위 겹음(ART-20). 시작음은 같은 시각 하나
    var end = hoopCore(ctx, when, dest, f, len, (big ? 1.25 : 1) * L.v, (big ? 1.3 : 1) * L.b, L.party);
    if (big) end = maxEnd(end, hoopCore(ctx, when, dest, mtof(upIn(m, 5, R394_REG.hoop)), len, (L.party ? 0.3 : 0.5) * L.v, 0.7 * L.b, true),
      noise(ctx, when + 0.03, dest, { ft: 'bandpass', f: 1000, fEnd: 2600, q: 0.9, a: 0.03, d: 0.08, s: 0.4, hold: 0.08, r: 0.05, sweep: len, peak: (L.party ? 0.04 : 0.08) * L.b }));
    if (opts.special) end = maxEnd(end, hoopCore(ctx, when, dest, mtof(upIn(m, 7, R394_REG.hoop)), len, 0.5 * L.v, 0.5 * L.b, true));
    return end;
  }
  S.demo_lullaby = function (ctx, when, dest, opts) { return lullabyVoice(ctx, when, dest, opts, +(opts && opts.stage) === 2); };
  S.demo_musicbox = function (ctx, when, dest, opts) { return lullabyVoice(ctx, when, dest, opts, true); };
  S.demo_hoop = function (ctx, when, dest, opts) { return hoopVoice(ctx, when, dest, opts, +(opts && opts.stage) === 2); };
  S.demo_hoop_big = function (ctx, when, dest, opts) { return hoopVoice(ctx, when, dest, opts, true); };
  // 직접 누름(레인 악기) 경로 이름: 기존 규칙대로 inst_ 접두(엔진·테스트가 레인 악기를 inst_* 로 센다). 같은 함수의 별칭이라 소리는 demo_lullaby·demo_hoop 과 같다.
  S.inst_lullaby = S.demo_lullaby;
  S.inst_hoop = S.demo_hoop;
  MIX.ENEMY_INST.t5 = 'inst_lullaby';
  MIX.ENEMY_INST.t6 = 'inst_hoop';
  // 시범(flowPlan)에도 곡 선율 음·특수 표시를 넘기면 좋은 적(patch_r394_core.diff ③ 이 읽는다). 없으면 위 '다음 음' 줄.
  MIX.DEMO_MELODY = { t5: true, t6: true };
  MIX.R394_REG = R394_REG;

  // 오르골 단독(BGM: 엔딩 여는 칸·꼬리, battle3_t5 2단계 층 아르페지오). opts.note|midi 를 60~96 으로 접는다. vel·judge 규칙은 캐릭터 악기와 같다.
  S.inst_musicbox = function (ctx, when, dest, opts) {
    opts = opts || {};
    var L = charLevel(opts);
    if (!L) return when;
    var m = opts.midi != null ? +opts.midi : opts.note != null ? +opts.note : 84;
    if (!isFinite(m)) m = 84;
    return musicBoxCore(ctx, when, dest, mtof(foldTo(m, { LOW: 60, HIGH: 96 })), L.v, L.b, false, 0.9);
  };

  // --- 상태이상·응원(요청서 3·4장) — 엔진: 02e-status 'statusChanged'·'healerCheer' 이벤트가 데이터 sfxOn·sfxClear·cheerSfx 이름으로 울린다 ---
  // sfx_status_on: 걸림(졸음·빙글빙글 공통). 내려가는 부드러운 3음 G5 → E5 → C5(장난스럽게 음마다 살짝 미끄러져 내림), 삼각파 + 옥타브 사인. 약 0.4초.
  S.sfx_status_on = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    var end = when;
    [79, 76, 72].forEach(function (n, i) {
      var t = when + i * 0.11, f = mtof(n);
      end = maxEnd(end,
        tone(ctx, t, dest, { wave: 'triangle', freq: f * 1.02, freqEnd: f * 0.985, glide: 0.1, a: 0.008, d: 0.08, s: 0.3, r: 0.04, peak: 0.16 * v, lp: 3000 }),
        tone(ctx, t, dest, { wave: 'sine', freq: f * 2, a: 0.006, d: 0.06, s: 0, r: 0.02, peak: 0.03 * v }));
    });
    return end;
  };
  // sfx_status_clear: 해제. 위로 튀는 맑은 2음 C6 → G6(사인 + 2.76배 종 배음) + 반짝(6kHz 위 노이즈 + E7 짧은 종). 약 0.3초.
  S.sfx_status_clear = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    var end = when;
    [84, 91].forEach(function (n, i) {
      var t = when + i * 0.07, f = mtof(n);
      end = maxEnd(end,
        tone(ctx, t, dest, { wave: 'sine', freq: f * 0.97, freqEnd: f, glide: 0.02, a: 0.002, d: i ? 0.2 : 0.08, s: 0, r: 0.02, peak: 0.15 * v }),
        f * 2.76 > 4000 ? t : tone(ctx, t, dest, { wave: 'sine', freq: f * 2.76, a: 0.002, d: 0.04, s: 0, r: 0.01, peak: 0.03 * v }));
    });
    return maxEnd(end,
      noise(ctx, when + 0.12, dest, { ft: 'highpass', f: 6000, a: 0.002, d: 0.06, r: 0.02, peak: 0.05 * v }),
      tone(ctx, when + 0.13, dest, { wave: 'sine', freq: mtof(100), a: 0.002, d: 0.1, s: 0, r: 0.02, peak: 0.04 * v }));
  };
  // sfx_cheer: 응원 「빠밤」 2음 G5 → C6, 힐러 풀피리 음색(사인 + 옅은 2배음 + 숨소리 + '칙' 첫소리). 약 0.25초.
  //   엔진이 힐러 노트의 inst_healer 대신 울린다(소리 하나 규칙 — 겹쳐 울리지 않는 것은 엔진 몫, api_r394_sound.md 3장).
  S.sfx_cheer = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    function puff(t, n, dur, g) {
      var f = mtof(n);
      return maxEnd(
        tone(ctx, t, dest, { wave: 'sine', freq: f, a: 0.015, d: 0.03, s: 0.8, hold: Math.max(0, dur - 0.08), r: 0.035, peak: 0.16 * g }),
        tone(ctx, t, dest, { wave: 'sine', freq: f * 2, a: 0.015, d: 0.03, s: 0.5, hold: Math.max(0, dur - 0.08), r: 0.03, peak: 0.025 * g }),
        noise(ctx, t, dest, { ft: 'bandpass', f: Math.min(8000, f * 2), q: 1.5, a: 0.01, d: 0.03, s: 0.4, hold: Math.max(0, dur - 0.07), r: 0.03, peak: 0.035 * g }),
        noise(ctx, t, dest, { ft: 'bandpass', f: Math.min(9000, f * 3), q: 4, a: 0.002, d: 0.02, r: 0.004, peak: 0.05 * g })
      );
    }
    return maxEnd(puff(when, 79, 0.08, v), puff(when + 0.09, 84, 0.15, 1.05 * v));
  };

  // --- 엔딩 셔터(엔딩 재설계.md 6-0·13장) ---
  // sfx_count: 「하나·둘·셋!」 사각파 삑. opts.step 0·1·2 → E5·E5·G5(또는 opts.note), 한 음 60ms(2ms 어택 + 48ms 유지 + 10ms 릴리스).
  //   event_ending_shutter 악보 C 2마디째 1·2·3박에 들어 있다(엔진이 따로 울리지 않아도 된다).
  S.sfx_count = function (ctx, when, dest, opts) {
    opts = opts || {};
    var v = vel(opts);
    if (!(v > 0)) return when;
    var st = Math.max(0, Math.min(2, opts.step | 0)), n = opts.note != null ? +opts.note : [76, 76, 79][st];
    return tone(ctx, when, dest, { wave: 'square', freq: nyq(ctx, mtof(n)), a: 0.002, d: 0, hold: 0.048, r: 0.01, peak: 0.09 * v, lp: 5000 });
  };
  // sfx_shutter 「찰칵」: 고역 클릭(7kHz 위 3ms, 맨 앞) + 노이즈 2단(찰 = 3.2kHz 대역 22ms, 칵 = 35ms 뒤 1.6kHz 대역 30ms + 작은 삼각파). 약 80ms.
  //   엔진이 셔터 판정 순간(「셋!」 창 안 첫 입력, 또는 창이 끝나 저절로 찍힐 때) 한 번 울린다 — 결과(PERFECT·GOOD·MISS)와 상관없이 같은 소리.
  S.sfx_shutter = function (ctx, when, dest, opts) {
    var v = vel(opts);
    if (!(v > 0)) return when;
    return maxEnd(
      noise(ctx, when, dest, { ft: 'highpass', f: 7000, a: 0.001, d: 0.003, r: 0.002, peak: 0.22 * v }),
      noise(ctx, when + 0.002, dest, { ft: 'bandpass', f: 3200, q: 1.8, a: 0.001, d: 0.018, r: 0.004, peak: 0.42 * v }),
      noise(ctx, when + 0.035, dest, { ft: 'bandpass', f: 1600, q: 2.2, a: 0.001, d: 0.03, r: 0.012, peak: 0.36 * v }),
      tone(ctx, when + 0.035, dest, { wave: 'triangle', freq: 520, freqEnd: 330, glide: 0.03, a: 0.001, d: 0.03, s: 0, r: 0.01, peak: 0.08 * v })
    );
  };
  // 이 블록의 효과음 → 엔진(api_r394_sound.md). 사진 내려앉음은 4막 sfx_page_turn 재사용.
  MIX.R394_SFX = { count: 'sfx_count', shutter: 'sfx_shutter', photoDrop: 'sfx_page_turn', statusOn: 'sfx_status_on', statusClear: 'sfx_status_clear', cheer: 'sfx_cheer' };
  AUDIO.synth = S;
  AUDIO.mtof = mtof;
  AUDIO.mix = MIX;
})();
