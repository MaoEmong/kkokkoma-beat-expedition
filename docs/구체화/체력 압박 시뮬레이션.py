# 체력 압박 시뮬레이션 (게임디자인팀, 사용자 변경 14 — TASK#338, 3막 추가 — TASK#349, 4막·3단계 변신 — TASK#365)
# 실행: python3 "docs/구체화/체력 압박 시뮬레이션.py"
#   읽는 파일(읽기만 한다): game/src/data/act1.js, act2.js, act3.js(없으면 docs/구체화/제3막 데이터 초안.js),
#   docs/구체화/제4막 데이터 초안.js(있으면)
#   값은 모두 데이터 파일에서 읽는다(사용자 변경 14 값은 기술팀이 act1·act2에 이미 넣었다).
#   다른 4막 파일로 돌리기: 뒤에 그 경로를 붙인다.
# 정확도 모델: 입력(동시 노트 묶음) 1번마다 독립으로 성공 확률 = 정확도. 성공 중 PERFECT 비율은 PERF_SHARE.
#   실제 사람은 실수가 몰려 나오므로 '최악 10%' 열을 같이 본다.
# 넣은 것: 셀 레인·동시 노트 판정, 콤보 보너스, 변신(초과 피해 버림), 반복 구간 피해·프레이즈 상한,
#   단계별(변신 전·뒤) 피해(…ByPhase), 힐러 노트 회복(tuning.healer.healByGrade, 넘치면 버림),
#   미니게임 보상(전투 시작 회복), 쉼터 물약(첫 MISS에서 멈춤), 막 끝 성장(+10, 회복 없음), 패배 재시작 HP 하한,
#   전투별 defeatOverride.fullHpFromTry(마왕전: 3번째 도전부터 HP 가득).
# 변신: flow.transformAts(여러 번) 또는 transformAt(한 번). 마왕전은 3단계(66%·33%).
# 안 넣은 것: 헛박, 울먹임 위로 개그(적 노트 1개 삭제 — 실제 게임은 이 표보다 조금 덜 아프다).
# 1·2막 결과는 TASK#338 문서 표와 같다(같은 값·같은 난수 순서).
# TASK#393: 상태이상 특수 노트(flow.statusNotes, tuning.status), 힐러 우선순위(tuning.healer.priority: 해제 → 비율 미만 회복 → 응원)를 넣었다.
#   데이터에 이 키가 없으면 예전과 똑같이 돈다. 3막 파일을 바꿔 돌리기: 환경 변수 SIM_A3=경로
# TASK#400(엔진 규칙 기준, 부장 결정): ① 용사·법사 피해는 엔진처럼 곱을 모두 한 뒤 Math.round(0.5는 올림) 한 번
#   ② 상태이상은 MISS 시각부터 정확히 4마디(8분 칸 시계, 시범 마디·변신 쉼 시간도 흐름) ③ 같은 입력에서 힐러가 새로 준 응원은 다음 입력에서 쓴다
#   ENGINE_RULES = False 로 바꾸면 TASK#393 계산(소수 피해, 셀 단위 상태 시간)으로 돈다(비교용).
import json, math, os, random, re, sys

def load(path):
    s = open(path, encoding="utf-8").read()
    return json.loads(re.search(r"var DATA_ACT\w* = (\{.*?\n\})\s*;", s, re.S).group(1))
A1, A2 = load("game/src/data/act1.js"), load("game/src/data/act2.js")
A3_PATH = os.environ.get("SIM_A3") or ("game/src/data/act3.js" if os.path.exists("game/src/data/act3.js") else "docs/구체화/제3막 데이터 초안.js")
A3 = load(A3_PATH) if os.path.exists(A3_PATH) else None
A4_PATH = sys.argv[1] if len(sys.argv) > 1 else "docs/구체화/제4막 데이터 초안.js"
A4 = load(A4_PATH) if A3 and os.path.exists(A4_PATH) else None
OWNER = {"hero": "H", "mage": "M", "healer": "L", "enemy": "E"}
PERF_SHARE = 0.5
ACCS = [0.95, 0.85, 0.80, 0.75, 0.65]  # TASK#400: 80% 추가(다른 정확도의 난수 순서는 그대로)
N = 400
HEAL_ON = True          # False = 힐러 노트를 쳐도 회복 없음(힐러 가치 비교용)
STATUS_ON = True        # False = 상태이상 특수 노트를 보통 적 노트로 셈(비교용)
ENGINE_RULES = os.environ.get("SIM_OLD_RULES") != "1"
def jsround(x): return math.floor(x + 0.5)

def slots(cell):
    if "lanes" in cell:
        n = len(next(iter(cell["lanes"].values())))
        return [[OWNER[o] for o, g in cell["lanes"].items() if g[i] == "1"] for i in range(n)]
    return [[] if ch == "0" else [ch] for ch in cell["grid"][0]]

def grade(rnd, acc):
    if rnd.random() >= acc: return "M"
    return "P" if rnd.random() < PERF_SHARE else "G"

def by_phase(f, key, phase):
    v = f.get(key + "ByPhase")
    return v[phase] if v else f[key]

def battle(D, bid, start_hp, max_hp, acc, rnd, max_cycles=30, stat=None):
    f = D["battles"][bid]["flow"]; T = D["tuning"]
    W = T["judge"]["achievement"] if "judge" in T else A1["tuning"]["judge"]["achievement"]; C = T["combo"]
    WK = {"P": W["perfect"], "G": W["good"]}
    FULL = {"H": T["hero"]["fullDamage"], "M": T.get("mage", {}).get("fullDamage", 0)}
    HB = T.get("healer", {}).get("healByGrade", {})
    HEAL = {"P": HB.get("perfect", 0), "G": HB.get("good", 0)}
    cells = {k: slots(v) for k, v in D["cells"].items()}
    seqs = [[c for p in ph["phrases"] for c in p] for ph in f["phases"]]
    TS = f.get("transformAts") or [f["transformAt"]]
    hp = f["maxHp"]; party = start_hp; combo = bars = phase = cycles = 0; seen = set(); healed = 0
    SN = {(x["phase"], x["seqIndex"], x["step"]): x["status"] for x in f.get("statusNotes", [])} if STATUS_ON else {}
    STD = T.get("status", {}); PRI = T.get("healer", {}).get("priority")
    STEPS_PER_BAR = D["tempo"].get("gridPerBar", 8) if "tempo" in D else 8
    REST_STEPS = T.get("transform", {}).get("restSeconds", 5) / (60 / D["tempo"]["bpm"] / 2) if "tempo" in D else 0
    clock = 0.0; status_until = 0.0
    status = None; status_left = 0; cheer = False; cnt = {"status": 0, "clear": 0, "cheer": 0}
    def done(win, left):
        if stat is not None: stat["healed"] = healed; stat.update(cnt)
        return win, left, bars
    while True:
        trans = False; repeating = cycles > 0; phrase_lost = 0
        for i, c in enumerate(seqs[phase]):
            if i % 4 == 0: phrase_lost = 0
            if c not in seen: seen.add(c); bars += 1; clock += STEPS_PER_BAR
            bars += 1
            if status and not ENGINE_RULES:
                status_left -= 1
                if status_left <= 0: status = None
            for step, members in enumerate(cells[c]):
                if not members: continue
                if ENGINE_RULES and status and clock + step >= status_until: status = None
                a = acc - (STD.get(status, {}).get("accPenalty", 0) if status else 0)
                g = grade(rnd, a); combo = 0 if g == "M" else combo + 1; used_cheer = False; new_cheer = False
                for ch in members:
                    if ch in "HM" and g != "M":
                        dmg = FULL[ch] * WK[g] * (1 + min(C["bonusMax"], (combo // C["stepEvery"]) * C["bonusPerStep"]))
                        if status: dmg *= STD.get(status, {}).get("attackMul", 1)
                        if cheer: dmg *= 1 + PRI["cheerBonus"]; used_cheer = True
                        if ENGINE_RULES: dmg = jsround(dmg)
                        if phase < len(TS) and hp - dmg <= f["maxHp"] * TS[phase]:
                            hp = f["maxHp"] * TS[phase]; phase += 1; cycles = 0; trans = True; break
                        hp -= dmg
                        if hp <= 0: return done(True, party)
                    if ch == "L" and g != "M" and HEAL_ON:
                        if PRI and status: status = None; cnt["clear"] += 1
                        elif PRI and party >= max_hp * PRI["healBelowRatio"]: new_cheer = True; cnt["cheer"] += 1
                        else: before = party; party = min(max_hp, party + HEAL[g]); healed += party - before
                    if ch == "E" and g == "M":
                        if repeating:
                            d = max(0, min(by_phase(f, "repeatMissDamage", phase), by_phase(f, "repeatPhraseDamageCap", phase) - phrase_lost))
                        else:
                            d = by_phase(f, "missDamage", phase)
                        party -= d; phrase_lost += d
                        if party <= 0: return done(False, 0)
                        k = SN.get((phase, i, step))
                        if k: status = k; status_left = STD[k]["bars"]; status_until = clock + step + STD[k]["bars"] * STEPS_PER_BAR; cnt["status"] += 1
                if ENGINE_RULES:
                    if used_cheer: cheer = False
                    if new_cheer: cheer = True
                else:
                    if new_cheer: cheer = True
                    if used_cheer: cheer = False
                if trans: break
            clock += STEPS_PER_BAR
            if trans: clock += REST_STEPS; break
        if trans: continue
        cycles += 1
        if cycles > max_cycles: return done(None, party)

def enemy_notes(D, bid):
    f = D["battles"][bid]["flow"]; cells = {k: slots(v) for k, v in D["cells"].items()}
    return [sum(m.count("E") for p in ph["phrases"] for c in p for m in cells[c]) for ph in f["phases"]]

def mg_reward(D, mid, acc, rnd):
    m = D["minigames"][mid]; r = D["rewards"][m["rewardId"]]; W = A1["tuning"]["judge"]["achievement"]
    ids = m.get("cellIds") or m["patternIds"]; rounds = sum(s["rounds"] for s in m["stages"])
    pats = {**A1.get("patterns", {}), **D.get("patterns", {})}; cells = {**A1["cells"], **D["cells"]}
    succ = 0; tot = 0; score = 0
    for i in range(rounds):
        cid = ids[i % len(ids)]; obj = cells.get(cid) or pats[cid]
        n = sum(1 for s in slots(obj) if s); sc = 0
        for _ in range(n):
            g = grade(rnd, acc); sc += {"P": W["perfect"], "G": W["good"], "M": 0}[g]
        tot += n; score += sc
        if sc / n >= (m.get("stagePassRatio") or 0.5): succ += 1
    ratio = succ / rounds if r.get("measure") == "stagePassRatio" else score / tot
    return next(t["heal"] for t in r["tiers"] if ratio >= t["minAchievement"])

def camp(D, acc, rnd, beats=4):
    per = next(iter(D["rest"].values()))["healPerBeat"]; h = 0
    for _ in range(beats):
        if rnd.random() >= acc: break
        h += per
    return h

def fight(D, bid, hp, mx, acc, rnd, log):
    start = hp; tries = 0
    floor = -(-mx * A1["tuning"]["defeat"].get("restoreFloorRatio", 0) // 1)
    while True:
        tries += 1
        st = {}
        win, left, bars = battle(D, bid, hp, mx, acc, rnd, stat=st)
        if win:
            log.append((bid, tries, start, left, st.get("healed", 0))); return left
        if win is None or tries > 20:
            log.append((bid, 99, start, 0, 0)); return None
        full_from = D["battles"][bid].get("defeatOverride", {}).get("fullHpFromTry")
        hp = mx if full_from and tries + 1 >= full_from else max(start, int(floor))

ACTS = [(A1, "mg_armor", "battle_t1"), (A1, "mg_bridge", "battle_t2"), ("camp", A1), ("grow",),
        (A2, "mg_spell", "battle_t3"), (A2, "mg_firefly", "battle_t4"), ("camp", A2), ("grow",)]
if A3:
    ACTS += [(A3, "mg_leaf", "battle_t5"), (A3, "mg_echo", "battle_t6"), ("camp", A3), ("grow",)]
if A4:
    ACTS += [(A4, "mg_gate", "battle_boss")]
BIDS = [s[2] for s in ACTS if len(s) == 3]

def campaign(acc, seed, rewards=True, camps=True):
    rnd = random.Random(seed); log = []; mx = 100; hp = 100
    for step in ACTS:
        if step[0] == "camp":
            if camps: hp = min(mx, hp + camp(step[1], acc, rnd))
            continue
        if step[0] == "grow": mx += 10; continue
        D, mid, bid = step
        if rewards: hp = min(mx, hp + mg_reward(D, mid, acc, rnd))
        hp = fight(D, bid, hp, mx, acc, rnd, log)
        if hp is None: return log, False
    return log, True

def pct(xs, q): xs = sorted(xs); return xs[min(len(xs) - 1, int(len(xs) * q))]

def table1(rows):
    print("전투 | 적 노트(단계별) | 계획 마디 전부 MISS 손실 | 정확도: 평균 남은 HP / 최악 10% / 패배율 (힐러 회복 평균)")
    for D, bid, mx in rows:
        f = D["battles"][bid]["flow"]; en = enemy_notes(D, bid)
        allmiss = sum(n * by_phase(f, "missDamage", i) for i, n in enumerate(en))
        cols = []
        for acc in ACCS:
            rs = []; heals = []
            for s in range(N):
                st = {}; rs.append(battle(D, bid, mx, mx, acc, random.Random(s), stat=st)); heals.append(st.get("healed", 0))
            left = [r[1] for r in rs]; lose = sum(1 for r in rs if not r[0]) / N
            h = f" (회복 {sum(heals)/N:.0f})" if any(heals) else ""
            cols.append(f"{int(acc*100)}%: {sum(left)/N:.0f} / {pct(left, 0.1)} / {lose:.0%}{h}")
        print(f"{bid} | {en} | {allmiss} | " + " | ".join(cols))

def table2(label, **kw):
    print(f"\n[2] 1막부터 이어서 ({label}). 전투별: 시작 HP 평균 → 이긴 뒤 남은 HP 평균, 첫 도전 패배율, 평균 도전 횟수")
    for acc in ACCS:
        rows = {}; done = 0
        for s in range(N):
            log, ok = campaign(acc, 1000 + s, **kw); done += ok
            for bid, tries, start, left, healed in log:
                r = rows.setdefault(bid, [[], [], []]); r[0].append(start); r[1].append(left); r[2].append(tries)
        parts = []
        for bid in BIDS:
            if bid not in rows: continue
            st, lf, tr = rows[bid]; first_loss = sum(1 for t in tr if t > 1) / len(tr)
            parts.append(f"{bid.split('_')[-1]} {sum(st)/len(st):.0f}→{sum(lf)/len(lf):.0f} 패{first_loss:.0%} 도전{sum(t for t in tr if t < 99)/max(1,sum(1 for t in tr if t < 99)):.2f}")
        print(f"  {int(acc*100)}%: " + " | ".join(parts) + f" | 끝까지 {done/N:.0%}")

print("값: 데이터 파일 그대로 | 정확도 = 입력마다 성공 확률, 성공의 절반 PERFECT |", N, "판", "| 3막:", A3_PATH if A3 else "없음", "| 4막:", A4_PATH if A4 else "없음")
print("\n[1] 전투 하나, 가득 찬 HP에서 시작 (1막 100, 2막 110, 3막 120, 4막 130)")
rows = [(A1, "battle_t1", 100), (A1, "battle_t2", 100), (A2, "battle_t3", 110), (A2, "battle_t4", 110)]
if A3: rows += [(A3, "battle_t5", 120), (A3, "battle_t6", 120)]
if A4: rows += [(A4, "battle_boss", 130)]
table1(rows)
table2("보상·쉼터 있음")
table2("미니게임 보상·쉼터 없음(회복이 없을 때)", rewards=False, camps=False)
if A3:
    HEAL_ON = False
    print("\n[3] 비교: 힐러 노트를 쳐도 회복이 없을 때(힐러 가치)")
    table1([(A3, "battle_t5", 120), (A3, "battle_t6", 120)] + ([(A4, "battle_boss", 130)] if A4 else []))
    table2("보상·쉼터 있음, 힐러 회복 없음")
    HEAL_ON = True
