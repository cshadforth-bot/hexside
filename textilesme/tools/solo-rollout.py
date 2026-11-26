"""Rollout evaluation for day 2 (no cold step): for each first move, average total over random deck orders with a greedy continuation."""
import sys, copy, random, time
sys.path.insert(0, ".")
import importlib; tx = importlib.import_module("solo-scorer")
random.seed(7)
def opts(s, cid):
    out = []
    for (x, y, rot, up) in tx.valid_spots(s, cid):
        pts, eff, touches, lines = tx.score_at(s, cid, rot, x, y, up)
        if touches == 0: continue
        out.append((pts + eff, x, y, rot, up))
    return out
def play(s, cid, x, y, rot, up):
    s2 = copy.deepcopy(s)
    if up: s2["quilt"].pop(tx.key(x, y))
    s2["quilt"][tx.key(x, y)] = [cid, rot]
    return s2
def use_card(s, cid, rail, deck, mv=None):
    """play cid with the best (or given) placement; resolve Tops/Outerwear chains greedily. returns (score, s, rail, deck)"""
    if mv is None:
        o = opts(s, cid)
        if not o: return 0, s, rail, deck
        mv = max(o, key=lambda v: v[0])
    v, x, y, rot, up = mv
    s = play(s, cid, x, y, rot, up)
    total = v
    col = tx.CARDS[cid][1]
    if col == "Tops" and rail:
        # second pair of hands: greedy best rail card
        best = None
        for c in rail:
            o = opts(s, c)
            if o:
                m = max(o, key=lambda z: z[0])
                if best is None or m[0] > best[1][0]: best = (c, m)
        if best:
            c, m = best; rail = [r for r in rail if r != c]
            sc, s, rail, deck = use_card(s, c, rail, deck, m); total += sc
    elif col == "Outerwear" and deck:
        c = deck.pop(0)
        sc, s, rail, deck = use_card(s, c, rail, deck); total += sc
    return total, s, rail, deck
def rollout(s, rail, deck):
    total = 0
    while rail:
        best = None
        for c in rail:
            o = opts(s, c)
            if o:
                m = max(o, key=lambda z: z[0])
                if best is None or m[0] > best[1][0]: best = (c, m)
        if best is None: break
        c, m = best; rail = [r for r in rail if r != c]
        sc, s, rail, deck = use_card(s, c, rail, deck, m); total += sc
        while len(rail) < 3 and deck: rail.append(deck.pop(0))
    return total
st = tx.load()
rail0 = list(st["rail"])
pool = [c for c in (1,5,12,17)]
N = int(sys.argv[1]) if len(sys.argv) > 1 else 150
t0 = time.time()
results = []
for cid in rail0:
    for mv in sorted(opts(st, cid), key=lambda v: -v[0])[:6]:
        tot = 0
        for i in range(N):
            deck = pool[:]; random.shuffle(deck)
            rail = [r for r in rail0 if r != cid]
            sc, s, rail, deck = use_card(st, cid, rail, deck, mv)
            while len(rail) < 3 and deck: rail.append(deck.pop(0))
            tot += sc + rollout(s, rail, deck)
        results.append((tot / N, cid, mv))
results.sort(key=lambda r: -r[0])
for avg, cid, (v, x, y, rot, up) in results[:10]:
    print(f"{avg:5.1f}  {tx.CARDS[cid][0]:<14} {v:>2} now at ({x},{y}){' T' if rot else ''}{' UP' if up else ''}")
print(f"{time.time()-t0:.0f}s, {N} orders each")
