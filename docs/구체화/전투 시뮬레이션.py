# 연속 흐름 전투 수치 시뮬레이션 (게임디자인팀, 사용자 변경 11·13)
# 실행: python3 "docs/구체화/전투 시뮬레이션.py" game/src/data/act1.js            (옛 한 레인 grid 형식)
#       python3 "docs/구체화/전투 시뮬레이션.py" "docs/구체화/제1막 레인 초안.js"  (사용자 변경 13 레인 형식)
#       python3 "docs/구체화/전투 시뮬레이션.py" "docs/구체화/제2막 데이터 초안.js"
# 막 데이터(var DATA_ACT<이름> = {...}\n;)의 tempo, cells, battles[].flow, tuning을 읽는다.
# 셀 형식
#   옛 형식  grid: ["H0H0E0E0"]                       칸마다 글자 하나
#   레인 형식 lanes: {"hero":"10101010","enemy":"00001010"} 레인마다 8칸 '1'/'0'. 같은 칸의 여러 레인 노트 = 동시 노트(화음)
# 동시 노트: 입력 1번으로 같은 칸의 노트 전부를 같은 등급으로 판정한다(사용자 변경 13). 콤보는 입력(화음) 1번에 +1.
# 넣지 않은 것: 헛박, 울먹임 위로 개그(노트 1개 삭제), 시작 회복 보상. 콤보는 적 방어 노트도 센다.
# 옛 형식 결과는 사용자 변경 13 전과 같다(칸마다 노트 하나라 화음 = 노트, 난수 순서 같음).
import json, random, re, sys

src = open(sys.argv[1] if len(sys.argv) > 1 else "game/src/data/act1.js", encoding="utf-8").read()
D = json.loads(re.search(r"var DATA_ACT\w* = (.*?)\n;", src, re.S).group(1))
OWNER = {"hero": "H", "mage": "M", "healer": "L", "enemy": "E"}

def slots(cell):
    """셀 → 8칸 목록. 칸마다 그 칸의 노트 글자 목록(빈 목록 = 쉼)."""
    if "lanes" in cell:
        n = len(next(iter(cell["lanes"].values())))
        return [[OWNER[o] for o, g in cell["lanes"].items() if g[i] == "1"] for i in range(n)]
    return [[] if ch == "0" else [ch] for ch in cell["grid"][0]]

CELLS = {k: slots(v) for k, v in D["cells"].items()}
T = D["tuning"]; W = T["judge"]["achievement"]; C = T["combo"]
FULL = {"H": T["hero"]["fullDamage"], "M": T.get("mage", {}).get("fullDamage", 0)}
WK = {"P": W["perfect"], "G": W["good"], "M": W["miss"]}
BPM = D["tempo"]["bpm"]; BEATS = D["tempo"]["beatsPerBar"]; REST = T["transform"].get("restSeconds", 0)
HALF = T["party"]["maxHp"] / 2

def seqs(f): return [[c for p in ph["phrases"] for c in p] for ph in f["phases"]]

def planned(f):
    seen, bars = set(), 0
    for s in seqs(f):
        for c in s:
            if c not in seen: seen.add(c); bars += 1  # 처음 보는 셀의 시범 1마디
            bars += 1
    return bars

def secs(bars, transformed=True): return bars * BEATS * 60 / BPM + (REST if transformed else 0)

def run(f, dist, seed, max_cycles=30):
    rnd = random.Random(seed); hp = f["maxHp"]; party = T["party"]["startHp"]
    combo = bars = phase = lost = cycles = 0; seen = set(); lost_planned = None; pb = planned(f)
    while True:
        trans = False; repeating = cycles > 0; phrase_lost = 0
        for i, c in enumerate(seqs(f)[phase]):
            if i % 4 == 0: phrase_lost = 0
            if c not in seen: seen.add(c); bars += 1
            bars += 1
            for members in CELLS[c]:
                if not members: continue
                g = rnd.choices("PGM", weights=dist)[0]           # 입력 1번 = 화음 전체 같은 등급
                combo = 0 if g == "M" else combo + 1               # 판정을 반영한 뒤의 콤보
                for ch in members:
                    if ch in "HM" and g != "M":
                        dmg = FULL[ch] * WK[g] * (1 + min(C["bonusMax"], (combo // C["stepEvery"]) * C["bonusPerStep"]))
                        if phase == 0 and hp - dmg <= f["maxHp"] * f["transformAt"]:
                            hp = f["maxHp"] * f["transformAt"]; phase = 1; cycles = 0; trans = True; break  # 초과 피해 버림
                        hp -= dmg
                        if hp <= 0: return dict(win=True, bars=bars, lost=lost, lp=lost if lost_planned is None else lost_planned)
                    if ch == "E" and g == "M":
                        d = f["repeatMissDamage"] if repeating else f["missDamage"]
                        if repeating: d = max(0, min(d, f["repeatPhraseDamageCap"] - phrase_lost))
                        party -= d; lost += d; phrase_lost += d
                        if party <= 0: return dict(win=False, bars=bars, lost=lost, lp=lost if lost_planned is None else lost_planned)
                if trans: break
            if trans: break
            if bars >= pb and lost_planned is None: lost_planned = lost
        if trans: continue
        cycles += 1
        if cycles > max_cycles: return dict(win=None, bars=bars, lost=lost, lp=lost_planned)

DISTS = [("GOOD만", (0, 1, 0)), ("PERFECT만", (1, 0, 0)), ("보통 P50·G40·M10", (5, 4, 1)),
         ("서툼 P20·G50·M30", (2, 5, 3)), ("매우 서툼 P10·G40·M50", (1, 4, 5)), ("전부 MISS", (0, 0, 1))]
print(f"{D['actId']}: {BPM} BPM, 1마디 {BEATS * 60 / BPM:.2f}초, 변신 {REST}초, 파티 최대 HP {T['party']['maxHp']}(절반 {HALF:g}), 시작 HP {T['party']['startHp']}")
for bid, b in D["battles"].items():
    f = b["flow"]; s = seqs(f); pbars = sum(ph["plannedBars"] for ph in f["phases"])
    cnt = {k: [sum(m.count(k) for c in x for m in CELLS[c]) for x in s] for k in "HME"}
    tot = sum(sum(v) for v in cnt.values())
    presses = sum(1 for x in s for c in x for m in CELLS[c] if m)
    chords = sum(1 for x in s for c in x for m in CELLS[c] if len(m) > 1)
    mage = f", 법사 노트 {cnt['M']}" if sum(cnt["M"]) else ""
    print(f"{bid}: 용사 노트 {cnt['H']}{mage}, 방어 노트 {cnt['E']}, 방어 비율 {sum(cnt['E'])/tot:.3f}, 마디당 노트 {tot/pbars:.2f}, 마디당 입력 {presses/pbars:.2f}, 동시 노트(입력 수) {chords}, 계획 마디(시범 포함) {planned(f)}(약 {secs(planned(f)):.0f}초), 전부 MISS 최대 손실 {sum(cnt['E'])*f['missDamage']}")
    for name, dist in DISTS:
        rs = [run(f, dist, s) for s in range(300)]
        wins = [r for r in rs if r["win"]]
        avg_s = f", 이긴 판 평균 {sum(secs(r['bars']) for r in wins)/len(wins):.0f}초" if wins else ""
        print(f"  {name}: 승률 {len(wins)/len(rs):.2f}, 평균 마디 {sum(r['bars'] for r in rs)/len(rs):.1f}, 최대 마디 {max(r['bars'] for r in rs)}, 계획 마디 안 HP 손실 {sum(r['lp'] or 0 for r in rs)/len(rs):.1f}, 전체 HP 손실 {sum(r['lost'] for r in rs)/len(rs):.1f}{avg_s}")
