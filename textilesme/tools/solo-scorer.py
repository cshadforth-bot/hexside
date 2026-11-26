#!/usr/bin/env python3
"""Textilesme solo tracker. State lives in solo-state.json next to this file.
Commands:
  new F R1 R2 R3        start a day: Foundation card F, Rail (oldest first)
  show                  print quilt, rail, buttons
  best [ID]             best placements for each Rail card (or one card)
  sew ID x y [r]        sew ID at x,y (r = turned 180)
  up ID x y [r]         upcycle: sew ID over the card at x,y (same collection), pay 1
  rip x y               Seam ripper: turn the card at x,y 180 (+2)
  cold                  oldest Rail card goes cold (leaves the day)
  draw ID [ID..]        add drawn cards to the end of the Rail
  swap OLD NEW          Remnant sale: OLD leaves the Rail, NEW (top of deck) joins it
  take ID               a card leaves the Rail without being played (e.g. used via Second pair of hands: use sew/up instead)
  add N note            add N buttons with a note
  undo                  go back one step
Grid: x to the right, y downward. Foundation is at 0,0.
"""
import json, sys, os, copy
HERE = os.path.dirname(os.path.abspath(__file__))
STATE = os.path.join(HERE, "solo-state.json")
# id: (name, collection, top, bottom, left, right)
CARDS = {
 1:("Pocket Tee","Tops","W","S","W","S"),
 2:("Scarf","Accessories","S","C","C","L"),
 3:("Scrunchie","Accessories","S","K","C","C"),
 4:("Tote Bag","Workwear","S","S","K","W"),
 5:("Beanie","Accessories","S","K","K","S"),
 6:("Hankie","Linens","C","D","D","L"),
 7:("Denim Jacket","Outerwear","S","C","C","D"),
 8:("Cardigan","Tops","L","S","K","L"),
 9:("Slip Dress","Dresses","L","W","W","L"),
 10:("Boiler Suit","Workwear","W","L","W","C"),
 11:("Peacoat","Outerwear","W","W","S","W"),
 12:("Kimono","Tops","D","K","D","K"),
 13:("Pinafore","Workwear","D","K","D","L"),
 14:("Shawl","Linens","K","D","L","D"),
 15:("Patchwork Coat","Outerwear","C","C","L","W"),
 16:("Wedding Dress","Dresses","D","K","K","C"),
 17:("Quilt","Linens","S","D","D","W"),
 18:("Evening Gown","Dresses","C","L","K","L"),
}
FAB = {"D":"Denim","W":"Wool","S":"Silk","L":"Lace","K":"Knit","C":"Canvas"}
EFFECT = {
 "Tops":"Second pair of hands: take another Rail card and use it (same turn).",
 "Dresses":"Statement piece: +2 for each matching seam this card made.",
 "Workwear":"Seam ripper: you may turn any one quilt card 180 (not the Foundation). Take 2 buttons.",
 "Outerwear":"Rummage: draw the top card of the deck and use it (same turn).",
 "Accessories":"Finishing touch: take 3 buttons.",
 "Linens":"Remnant sale: you may swap one Rail card for the top of the deck. Take 1 button.",
}
def edges(cid, rot):
    n, col, t, b, l, r = CARDS[cid]
    return (b, t, r, l) if rot else (t, b, l, r)   # top,bottom,left,right as placed
def load():
    return json.load(open(STATE))
def save(st):
    json.dump(st, open(STATE, "w"), indent=1)
def key(x, y): return f"{x},{y}"
def quilt(st):
    return {tuple(map(int, k.split(","))): tuple(v) for k, v in st["quilt"].items()}
def score_at(st, cid, rot, x, y, upcycle=False):
    q = quilt(st)
    trend = st["trend"]
    t, b, l, r = edges(cid, rot)
    pts = 0; touches = 0; matches = 0; lines = []
    for (dx, dy, mine, theirs_idx, where) in ((0,-1,t,1,"above"),(0,1,b,0,"below"),(-1,0,l,3,"left"),(1,0,r,2,"right")):
        nb = q.get((x+dx, y+dy))
        if not nb: continue
        touches += 1
        theirs = edges(nb[0], nb[1])[theirs_idx]
        if mine == theirs:
            matches += 1; s = 2 + (1 if mine == trend else 0); pts += s
            lines.append(f"{FAB[mine]} seam {where} with {CARDS[nb[0]][0]}: +{s}" + (" (Trend)" if mine == trend else ""))
        else:
            lines.append(f"{FAB[mine]} v {FAB[theirs]} {where} with {CARDS[nb[0]][0]}: 0")
    if touches >= 2 and matches == touches:
        pts += 2; lines.append("Perfect fit: +2")
    col = CARDS[cid][1]
    eff = 0
    if col == "Dresses": eff = 2*matches
    elif col == "Accessories": eff = 3
    elif col == "Workwear": eff = 2
    elif col == "Linens": eff = 1
    if eff: lines.append(f"{col} effect: +{eff}")
    if upcycle: pts -= 1; lines.append("Upcycle: -1")
    return pts, eff, touches, lines
def valid_spots(st, cid):
    q = quilt(st)
    spots = []
    cells = set()
    for (x, y) in q:
        for dx, dy in ((0,1),(0,-1),(1,0),(-1,0)):
            if (x+dx, y+dy) not in q: cells.add((x+dx, y+dy))
    for (x, y) in cells:
        for rot in (0, 1): spots.append((x, y, rot, False))
    for (x, y), (oid, orot) in q.items():
        if CARDS[oid][1] == CARDS[cid][1]:
            for rot in (0, 1): spots.append((x, y, rot, True))
    return spots
def show(st):
    q = quilt(st)
    xs = [x for x, y in q]; ys = [y for x, y in q]
    print(f"Trend: {FAB[st['trend']]}   Buttons today: {st['buttons']}   (banked from earlier days: {st.get('banked',0)})")
    print(f"Rail (oldest first): " + ", ".join(f"{c:02d} {CARDS[c][0]}" for c in st["rail"]))
    print(f"Cold: {len(st['cold'])}  Covered: {len(st['covered'])}  Played today: {st['played']}")
    for y in range(min(ys), max(ys)+1):
        rows = ["", "", ""]
        for x in range(min(xs), max(xs)+1):
            c = q.get((x, y))
            if c:
                t, b, l, r = edges(c[0], c[1])
                nm = CARDS[c[0]][0][:9]
                rows[0] += f"|    {t}      "
                rows[1] += f"|{l} {c[0]:02d}{nm:<9}{r}"[:12] + " " * max(0, 12 - len(f"|{l} {c[0]:02d}{nm:<9}{r}"))
                rows[1] = rows[1][:len(rows[0])]
                rows[2] += f"|    {b}      "
            else:
                rows[0] += "|           "; rows[1] += "|           "; rows[2] += "|           "
        print("+" + "-----------+" * (max(xs)-min(xs)+1))
        for rr in rows: print(rr + "|")
    print("+" + "-----------+" * (max(xs)-min(xs)+1))
    for y in range(min(ys), max(ys)+1):
        for x in range(min(xs), max(xs)+1):
            c = q.get((x, y))
            if c:
                t, b, l, r = edges(c[0], c[1])
                print(f"  ({x},{y}) {c[0]:02d} {CARDS[c[0]][0]} [{CARDS[c[0]][1]}]{' turned' if c[1] else ''}: top {FAB[t]}, bottom {FAB[b]}, left {FAB[l]}, right {FAB[r]}")
def best(st, only=None):
    for cid in st["rail"]:
        if only and cid != only: continue
        opts = []
        for (x, y, rot, up) in valid_spots(st, cid):
            pts, eff, touches, lines = score_at(st, cid, rot, x, y, up)
            opts.append((pts+eff, pts, eff, x, y, rot, up, lines))
        opts.sort(key=lambda o: (-o[0], o[6], o[5]))
        print(f"\n{cid:02d} {CARDS[cid][0]} [{CARDS[cid][1]}] — {EFFECT[CARDS[cid][1]]}")
        seen = 0
        for o in opts:
            if seen >= 4: break
            tot, pts, eff, x, y, rot, up, lines = o
            q = quilt(st)
            how = f"upcycle over {CARDS[q[(x,y)][0]][0]} at ({x},{y})" if up else f"sew at ({x},{y})"
            print(f"  {tot:>2} total ({pts} seams{'+'+str(eff)+' effect' if eff else ''}): {how}{' TURNED' if rot else ''}")
            for ln in lines: print(f"       {ln}")
            seen += 1
def push(st):
    st.setdefault("history", []).append(copy.deepcopy({k: v for k, v in st.items() if k != "history"}))
def main(a):
    if not a or a[0] in ("-h", "help"): print(__doc__); return
    cmd = a[0]
    if cmd == "new":
        f = int(a[1]); rail = [int(v) for v in a[2:]]
        banked = 0
        if os.path.exists(STATE):
            old = load(); banked = old.get("banked", 0) + old.get("buttons", 0)
        st = {"trend": CARDS[f][2], "foundation": f, "quilt": {key(0,0): [f, 0]}, "rail": rail,
              "buttons": 0, "banked": banked, "cold": [], "covered": [], "played": 0, "history": []}
        save(st); print(f"Day set up. Foundation {f:02d} {CARDS[f][0]}, Trend = {FAB[st['trend']]} (its top edge)."); show(st); return
    st = load()
    if cmd == "show": show(st); return
    if cmd == "best": best(st, int(a[1]) if len(a) > 1 else None); return
    if cmd == "undo":
        h = st.get("history", [])
        if not h: print("nothing to undo"); return
        prev = h.pop(); prev["history"] = h; save(prev); print("undone"); show(prev); return
    push(st)
    if cmd in ("sew", "up"):
        cid = int(a[1]); x = int(a[2]); y = int(a[3]); rot = 1 if len(a) > 4 and a[4] in ("r", "1", "t") else 0
        q = quilt(st); up = cmd == "up"
        if up:
            if (x, y) not in q: print("no card there to upcycle"); return
            old = q[(x, y)]
            if CARDS[old[0]][1] != CARDS[cid][1]: print(f"not the same collection: {CARDS[old[0]][0]} is {CARDS[old[0]][1]}"); return
        else:
            if (x, y) in q: print("occupied"); return
            if not any((x+dx, y+dy) in q for dx, dy in ((0,1),(0,-1),(1,0),(-1,0))): print("must touch a card"); return
        pts, eff, touches, lines = score_at(st, cid, rot, x, y, up)
        if touches == 0: print("must touch at least one card"); return
        if up: st["covered"].append(q[(x, y)][0])
        st["quilt"][key(x, y)] = [cid, rot]
        if cid in st["rail"]: st["rail"].remove(cid)
        auto = eff if CARDS[cid][1] in ("Dresses", "Accessories", "Workwear", "Linens") else 0
        st["buttons"] += pts + auto; st["played"] += 1
        save(st)
        for ln in lines: print("  " + ln)
        print(f"=> {pts + auto} buttons this card. Effect: {EFFECT[CARDS[cid][1]]}")
        print(f"Buttons today: {st['buttons']}")
        return
    if cmd == "rip":
        x = int(a[1]); y = int(a[2]); k = key(x, y)
        if k not in st["quilt"]: print("no card there"); return
        if k == key(0,0): print("the Foundation cannot be turned"); return
        st["quilt"][k][1] ^= 1; save(st); print(f"turned {CARDS[st['quilt'][k][0]][0]}"); show(st); return
    if cmd == "cold":
        if not st["rail"]: print("rail empty"); return
        c = st["rail"].pop(0); st["cold"].append(c); save(st); print(f"{c:02d} {CARDS[c][0]} goes cold. Rail now: " + ", ".join(f"{v:02d} {CARDS[v][0]}" for v in st["rail"])); return
    if cmd == "draw":
        for v in a[1:]: st["rail"].append(int(v))
        save(st); print("Rail (oldest first): " + ", ".join(f"{v:02d} {CARDS[v][0]}" for v in st["rail"])); return
    if cmd == "swap":
        o, n = int(a[1]), int(a[2]); i = st["rail"].index(o); st["rail"][i] = n; st["cold"].append(o); save(st)
        print(f"{CARDS[o][0]} out (leaves the day), {CARDS[n][0]} in at the same place. Rail: " + ", ".join(f"{v:02d} {CARDS[v][0]}" for v in st["rail"])); return
    if cmd == "take":
        st["rail"].remove(int(a[1])); save(st); print("removed"); return
    if cmd == "add":
        st["buttons"] += int(a[1]); save(st); print(f"+{a[1]} ({' '.join(a[2:])}) -> {st['buttons']} today"); return
    print("unknown command"); print(__doc__)
if __name__ == "__main__":
    main(sys.argv[1:])
