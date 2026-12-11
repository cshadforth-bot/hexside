// Textilesme patchwork simulator (draft 1.0: patchwork, Upcycle over any card, NINE EFFECTS on two cards each, Poach / Sold out / New season; day 2 is sewn
// from the cards that reached the day-1 quilt in both modes). EFFECTS_BY=collection restores the draft 0.9 six-collection effects; ASSIGN=code,code,... (18 codes by
// card number) tries another assignment; STATS=cards prints each card's seam value when played; SOLO_DAY2=all restores the draft 0.7 solo reshuffle.
// THE ORDER BOOK (expansion): ORDERS=code,code,... (or ORDERS=default) puts order cards out, three a day; the tailor whose card makes the pattern where it was not
// before takes the card's buttons. OVAL=code:v,... overrides values; OSPLIT=half (3 + the other 3; unclaimed day-1 orders turned over) | carry (unclaimed stay out) | all (all out all game).
// Usage: node sim-patchwork.js [games] [seam] [trend] [perfect] [upcycle|off] [effects: all|none|<effect>] [slopes]
const { CARDS } = require('./data.js');
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const arg = (i, d) => process.argv[i] === undefined ? d : process.argv[i];
const OPT = { seam: +arg(3, 2), trend: +arg(4, 1), perfect: +arg(5, 2), upcycle: arg(6, '-1') === 'off' ? null : +arg(6, -1), effects: arg(7, 'all') };
const EFFECT = { Tops: 'hands', Dresses: 'statement', Workwear: 'ripper', Outerwear: 'rummage', Accessories: 'finish', Linens: 'jumble' }; // draft 0.9, by collection
const CODE = { 'Second pair of hands': 'hands', 'Statement piece': 'statement', 'Seam ripper': 'ripper', 'Rummage': 'rummage', 'Finishing touch': 'finish', 'Remnant sale': 'jumble', 'Poach': 'poach', 'Sold out': 'soldout', 'New season': 'season' };
const BY_CARD = process.env.EFFECTS_BY !== 'collection';
let ASSIGN = process.env.ASSIGN ? process.env.ASSIGN.split(',') : CARDS.map(c => CODE[c.effect[0]]); // effect code per card number
const activeEffect = c => { const ef = BY_CARD ? ASSIGN[c.id] : EFFECT[c.col]; return (OPT.effects === 'all' || OPT.effects === ef) ? ef : null; };
const CS = CARDS.map(() => ({ n: 0, g: 0, up: 0 })); // per-card stats: times played, seam buttons (upcycle cost included), times upcycled
const TIP = +arg(12, 3); // Finishing touch
const STMT = +arg(9, 2), RIP = +arg(10, 2), LINEN = arg(11, 'swap1'); // Statement piece per seam, Seam ripper flat bonus, Linens effect (jumble | swap1 = Remnant sale)
const POACH = +(process.env.POACH || 2), POACH_SOLO = +(process.env.POACH_SOLO || 1); // Poach: take POACH buttons from the rival; solo takes POACH_SOLO from the box

// ---- The Order Book. Each order is a pattern read off the quilt around the card just laid; o = [top, bottom, left, right].
const at = (g, x, y) => g.quilt.get(key(x, y));
function maxRun(g, x, y) { let best = 0; for (const [dx, dy] of [[1, 0], [0, 1]]) { let n = 1; for (let s = 1; at(g, x + dx * s, y + dy * s); s++) n++; for (let s = 1; at(g, x - dx * s, y - dy * s); s++) n++; best = Math.max(best, n); } return best; }
function anyBlock(g, x, y, perfect) { // a 2x2 holding (x,y); perfect = all four inner seams match
  for (const x0 of [x - 1, x]) for (const y0 of [y - 1, y]) { const a = at(g, x0, y0), b = at(g, x0 + 1, y0), c = at(g, x0, y0 + 1), d = at(g, x0 + 1, y0 + 1); if (!(a && b && c && d)) continue;
    if (!perfect || (a.o[3] === b.o[2] && c.o[3] === d.o[2] && a.o[1] === c.o[0] && b.o[1] === d.o[0])) return true; } return false; }
function triple(g, x, y, same) { // three in a row or column holding (x,y), both joins seams; same = both seams in one fabric
  for (const [dx, dy] of [[1, 0], [0, 1]]) for (const k of [-2, -1, 0]) { const p = [0, 1, 2].map(i => at(g, x + dx * (k + i), y + dy * (k + i))); if (!(p[0] && p[1] && p[2])) continue;
    const j = (a, b) => dx ? (a.o[3] === b.o[2] ? a.o[3] : null) : (a.o[1] === b.o[0] ? a.o[1] : null); const s1 = j(p[0], p[1]), s2 = j(p[1], p[2]);
    if (s1 && s2 && (!same || s1 === s2)) return true; } return false; }
function anyBlock6(g, x, y) { for (const [w, h] of [[3, 2], [2, 3]]) for (let x0 = x - w + 1; x0 <= x; x0++) for (let y0 = y - h + 1; y0 <= y; y0++) { let ok = true; for (let i = 0; i < w && ok; i++) for (let j = 0; j < h; j++) if (!at(g, x0 + i, y0 + j)) { ok = false; break; } if (ok) return true; } return false; }
function anySquare9(g, x, y) { for (let x0 = x - 2; x0 <= x; x0++) for (let y0 = y - 2; y0 <= y; y0++) { let ok = true; for (let i = 0; i < 3 && ok; i++) for (let j = 0; j < 3; j++) if (!at(g, x0 + i, y0 + j)) { ok = false; break; } if (ok) return true; } return false; }
function seamsOf(g, x, y) { const me = at(g, x, y), out = []; for (const [dx, dy, mine, theirs] of NB) { const t = at(g, x + dx, y + dy); if (t && t.o[theirs] === me.o[mine]) out.push(me.o[mine]); } return out; }
const neighbours = (g, x, y) => NB.filter(([dx, dy]) => at(g, x + dx, y + dy)).length;
const ORDER_DEF = {
  line4: { v: 3, name: 'The Runner', f: (g, x, y) => maxRun(g, x, y) >= 4 },
  line5: { v: 4, name: 'The Bolt', f: (g, x, y) => maxRun(g, x, y) >= 5 },
  block4: { v: 3, name: 'The Square', f: (g, x, y) => anyBlock(g, x, y, false) },
  perfect4: { v: 5, name: 'The Perfect Block', f: (g, x, y) => anyBlock(g, x, y, true) },
  longseam: { v: 4, name: 'The Long Seam', f: (g, x, y) => triple(g, x, y, true) },
  run3: { v: 3, name: 'The Run', f: (g, x, y) => triple(g, x, y, false) },
  trend2: { v: 3, name: 'The Trim', f: (g, x, y) => seamsOf(g, x, y).filter(f => f === g.trend).length >= 2 },
  corner3: { v: 3, name: 'The Snug Corner', f: (g, x, y) => neighbours(g, x, y) >= 3 },
  square9: { v: 6, name: 'The Nine-Patch', f: (g, x, y) => g.solo ? anyBlock6(g, x, y) : anySquare9(g, x, y) }, // solo: a block of six (a solo quilt has about 8 cells a day)
  block6: { v: 5, name: 'The Six-Patch', f: (g, x, y) => anyBlock6(g, x, y) },
  twofab: { v: 3, name: 'The Mix', f: (g, x, y) => new Set(seamsOf(g, x, y)).size >= 2 },
};
const DEFAULT_ORDERS = ['line4', 'line5', 'perfect4', 'longseam', 'twofab', 'square9'];
const ORDERS = process.env.ORDERS ? (process.env.ORDERS === 'default' ? DEFAULT_ORDERS : process.env.ORDERS.split(',')) : null;
const OVAL = {}; for (const k in ORDER_DEF) OVAL[k] = ORDER_DEF[k].v;
if (process.env.OVAL) for (const kv of process.env.OVAL.split(',')) { const [k, v] = kv.split(':'); OVAL[k] = +v; }
const OSPLIT = process.env.OSPLIT || 'half';
function probe(g, x, y, o, c, fn) { const k = key(x, y), old = g.quilt.get(k); g.quilt.set(k, { o, col: c.col, id: c.id }); const r = fn(); if (old) g.quilt.set(k, old); else g.quilt.delete(k); return r; }
function claimsAt(g, x, y, o, c) { // the open orders this card would claim at (x,y): the pattern holds after and did not hold before (an empty cell holds nothing)
  if (!g.open || !g.open.length) return [];
  const before = at(g, x, y) ? g.open.map(k => ORDER_DEF[k].f(g, x, y)) : g.open.map(() => false);
  return probe(g, x, y, o, c, () => g.open.filter((k, i) => !before[i] && ORDER_DEF[k].f(g, x, y)));
}

const key = (x, y) => x + ',' + y;
const orient = (e, flip) => flip ? [e[1], e[0], e[3], e[2]] : [e[0], e[1], e[2], e[3]]; // [top,bottom,left,right]
const NB = [[0, -1, 0, 1], [0, 1, 1, 0], [-1, 0, 2, 3], [1, 0, 3, 2]]; // dx, dy, my edge, their edge

function scoreAt(g, x, y, o, trend) { // seams a card would make at (x,y); the cell may already be occupied (an Upcycle covers it)
  let pts = 0, touching = 0, matched = 0;
  for (const [dx, dy, mine, theirs] of NB) {
    const t = g.quilt.get(key(x + dx, y + dy)); if (!t) continue; touching++;
    if (t.o[theirs] === o[mine]) { matched++; pts += OPT.seam + (o[mine] === trend ? OPT.trend : 0); }
  }
  if (touching >= 2 && matched === touching) pts += OPT.perfect;
  return { pts, matched };
}
function spots(g) {
  const s = new Set(); for (const k of g.quilt.keys()) { const [x, y] = k.split(',').map(Number); NB.forEach(([dx, dy]) => { if (!g.quilt.has(key(x + dx, y + dy))) s.add(key(x + dx, y + dy)); }); }
  return [...s].map(k => k.split(',').map(Number));
}
function movesFor(g, c) {
  const out = [], ef = activeEffect(c);
  const add = (k, x, y, f, cost) => { const o = orient(c.e, f), { pts, matched } = scoreAt(g, x, y, o, g.trend), cl = claimsAt(g, x, y, o, c);
    out.push({ k, c, x, y, f, noise: Math.random() * 0.01, gain: pts + cost, seams: matched, orders: cl, ov: cl.reduce((s, k2) => s + OVAL[k2], 0), bonus: ef === 'statement' ? matched * STMT : ef === 'finish' ? TIP : ef === 'ripper' ? RIP : ef === 'jumble' && LINEN === 'swap1' ? 1 : ef === 'poach' ? (g.solo ? POACH_SOLO : POACH) : 0 }); };
  for (const [x, y] of spots(g)) for (const f of [0, 1]) add('sew', x, y, f, 0);
  if (OPT.upcycle !== null) for (const [k, t] of g.quilt) if (t.col === c.col || UPCYCLE_ANY) { const [x, y] = k.split(',').map(Number); for (const f of [0, 1]) add('upcycle', x, y, f, OPT.upcycle); }
  return out;
}
const bestGain = (g, c) => movesFor(g, c).reduce((b, m) => Math.max(b, m.gain + m.bonus + m.ov), 0);
const bestClaim = (g, c) => movesFor(g, c).reduce((b, m) => Math.max(b, m.ov), 0);
function place(g, m) { const k = key(m.x, m.y), old = g.quilt.get(k); g.quilt.set(k, { o: orient(m.c.e, m.f), col: m.c.col, id: m.c.id }); return old; } // the quilt only (lookahead)
function setCell(g, m) { const old = place(g, m); if (g.sewn) g.sewn.add(m.c.id); g.last = { c: m.c, o: orient(m.c.e, m.f) }; g.lastBy = g.cur; return old; } // a real move
function undo(g, m, old) { const k = key(m.x, m.y); if (old) g.quilt.set(k, old); else g.quilt.delete(k); }

function newDay(g, cards, keep) {
  g.quilt = new Map(); let first, fo;
  if (keep) { first = keep.c; fo = keep.o; g.deck = shuffle(cards.filter(c => c !== first)); }
  else { g.deck = shuffle(cards); first = g.deck.pop(); fo = orient(first.e, rnd(2) === 1); }
  g.quilt.set(key(0, 0), { o: fo, col: first.col, id: first.id, foundation: true }); if (g.sewn) g.sewn.add(first.id);
  g.trend = fo[0]; g.rail = []; refill(g);
}
const railSize = g => g.solo ? 3 : 4;
// Draft 0.8 solo (SOLO_DAY2=quilt): the oldest Rail card is sold as seen and leaves the game; day 2 is sewn from the cards that reached the day-1 quilt
// (covered ones included) and nothing is sold on day 2. Without the flag, the draft 0.7 solo: the card leaves the day and all 18 come back for day 2.
const DAY2_QUILT = process.env.SOLO_DAY2 !== 'all'; // draft 1.0: both modes sew day 2 from the cards that reached the day-1 quilt (all 18 in two-player unless Sold out binned some)
const UPCYCLE_ANY = process.env.UPCYCLE_SAME !== '1'; // draft 0.9: Upcycle over any card, the Foundation included. UPCYCLE_SAME=1 restores draft 0.8's same-collection rule
const LAST_STAYS = process.env.LAST_STAYS !== '0'; // draft 0.9: the last card sewn on day 1 stays on the table as day 2's Foundation, as it lies. LAST_STAYS=0 draws day 2's Foundation at random, as drafts 0.5-0.8 did
const START = process.env.START || 'p2'; // two-player day 2 starts with: p2 (as printed) | other (the player who did not sew the last card)
function refill(g) { while (g.rail.length < railSize(g) && g.deck.length) g.rail.push(g.deck.pop()); }

// effect values the bot assumes when comparing moves (a heuristic, not the truth)
const EFFECT_VALUE = { hands: 3, rummage: 2, ripper: 0, jumble: 0, poach: 0, soldout: 0, season: 0 };
function chooseMove(g, skill, only) {
  if (!only && g.rail.length && Math.random() < skill.eps) { const moves = g.rail.flatMap(c => movesFor(g, c)); return moves[rnd(moves.length)]; }
  const moves = (only ? [only] : g.rail).flatMap(c => movesFor(g, c));
  const best = pick(g, skill, moves);
  if (ORDERS && !only && best && g.open.length) { // how often the orders change the move: the same bot's pick with no order open, same tie-breaks
    const savedOpen = g.open; g.open = []; const b0 = pick(g, skill, moves.map(m => ({ ...m, orders: [], ov: 0 }))); g.open = savedOpen;
    g.log.turns++; if (!b0 || b0.c !== best.c || b0.x !== best.x || b0.y !== best.y || b0.f !== best.f || b0.k !== best.k) g.log.changed++; }
  return best;
}
function pick(g, skill, moves) {
  if (!moves.length) return null;
  let best = null, bv = -1e9;
  for (const m of moves) {
    const ef = activeEffect(m.c); let v = m.gain + m.bonus + m.ov + (EFFECT_VALUE[ef] || 0), setup = 0;
    if ((skill.deny && (!g.solo || ef === 'season')) || (skill.plan && g.open.length)) {
      const old = place(g, m), savedTrend = g.trend, savedOpen = g.open, others = g.rail.filter(c => c !== m.c); g.open = g.open.filter(k => !m.orders.includes(k));
      const best = () => others.map(c => bestGain(g, c)).sort((a, b) => b - a);
      if (ef === 'season') { g.trend = orient(m.c.e, m.f)[0]; const mine = best()[0] || 0; g.trend = savedTrend; v += 0.5 * (mine - (best()[0] || 0)); g.trend = orient(m.c.e, m.f)[0]; }
      if (!g.solo) { const d = best(); const danger = ef === 'soldout' ? (d[1] || 0) : (d[0] || 0); v -= skill.deny * danger; if (ef === 'poach') v += skill.deny * 2 * POACH; }
      if (skill.plan && g.open.length) { setup = Math.max(0, ...others.map(c => bestClaim(g, c))); v += skill.plan * setup; } // an order one of the other Rail cards could claim next turn
      g.trend = savedTrend; g.open = savedOpen; undo(g, m, old);
    }
    v += m.noise;
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}
function execute(g, cur, m, skill, depth) {
  const idx = g.rail.indexOf(m.c); if (idx >= 0) g.rail.splice(idx, 1);
  setCell(g, m); g.pts[cur] += m.gain + m.bonus; if (m.k === 'upcycle') g.log.upcycled++; else g.log.placed++;
  g.plays++; for (const k of m.orders) { g.open.splice(g.open.indexOf(k), 1); g.log.claims[k] = (g.log.claims[k] || 0) + 1; g.log.claimAt[k] = (g.log.claimAt[k] || 0) + g.plays; if (cur === 0) g.log.claimP1[k] = (g.log.claimP1[k] || 0) + 1; g.claimBy[cur] += OVAL[k]; if (m.k === 'upcycle') g.log.upClaims++; } g.pts[cur] += m.ov;
  CS[m.c.id].n++; CS[m.c.id].g += m.gain; if (m.k === 'upcycle') CS[m.c.id].up++;
  const ef = activeEffect(m.c); if (!ef) return;
  g.trig[cur][ef] = (g.trig[cur][ef] || 0) + 1;
  if (ef === 'hands' && depth === 0) { const m2 = chooseMove(g, skill); if (m2) execute(g, cur, m2, skill, depth + 1); }
  else if (ef === 'rummage' && depth === 0 && g.deck.length) { const c = g.deck.pop(); g.rail.push(c); const m2 = chooseMove(g, skill, c); execute(g, cur, m2, skill, depth + 1); }
  else if (ef === 'jumble' && LINEN.startsWith('swap')) { // swap the juiciest Rail card (the rival moves next) for the top card of the deck, if that helps
    if (g.deck.length && g.rail.length) { const top = g.deck[g.deck.length - 1]; let w = null, wv = -1; for (const c of g.rail) { const v = bestGain(g, c); if (v > wv) { wv = v; w = c; } }
      if (bestGain(g, top) < wv) { g.rail[g.rail.indexOf(w)] = g.deck.pop(); g.deck.unshift(w); } } } // the swapped card goes under the deck
  else if (ef === 'jumble') { g.rail = []; refill(g); }
  else if (ef === 'poach') { if (!g.solo) g.pts[1 - cur] -= POACH; } // the poacher's own gain is in m.bonus
  else if (ef === 'season') { g.trend = orient(m.c.e, m.f)[0]; } // the Trend becomes this card's top edge as laid
  else if (ef === 'soldout') { // put a Rail card on the sold pile, gone for the game: the rival's juiciest card; in solo, this turn's sold-as-seen card is your choice
    if (g.solo) g.chooseSold = true;
    else if (g.rail.length) { let w = null, wv = -1; for (const c of g.rail) { const v = bestGain(g, c); if (v > wv) { wv = v; w = c; } } g.rail.splice(g.rail.indexOf(w), 1); g.log.sold++; }
  }
  else if (ef === 'ripper') { // turn one card 180 degrees; the bot picks the turn that leaves the rival the least to take
    let bestK = null, bv = Math.max(0, ...g.rail.map(c => bestGain(g, c))) ; // baseline: no turn
    for (const [k, t] of g.quilt) { if (t.foundation) continue; const saved = t.o; t.o = orient(t.o, true);
      const danger = Math.max(0, ...g.rail.map(c => bestGain(g, c))); t.o = saved; if (danger < bv - 0.001) { bv = danger; bestK = k; } }
    if (bestK) { const t = g.quilt.get(bestK); t.o = orient(t.o, true); }
  }
}
function play(opts, skills) {
  const g = { solo: !!opts.solo, pts: opts.solo ? [0] : [0, 0], log: { placed: 0, upcycled: 0, sold: 0, claims: {}, out: {}, claimAt: {}, claimP1: {}, changed: 0, turns: 0, upClaims: 0 }, trig: opts.solo ? [{}] : [{}, {}], open: [], claimBy: opts.solo ? [0] : [0, 0], plays: 0 };
  const cards = CARDS.map((c, i) => ({ id: i, col: c.collection, e: c.edges.split('') }));
  const ocodes = ORDERS ? shuffle(ORDERS) : [];
  for (let day = 0; day < 2; day++) {
    if (ORDERS) { const next = ocodes.slice(day * 3, day * 3 + 3);
      if (OSPLIT === 'all') { if (day === 0) g.open = ocodes.slice(); } else if (OSPLIT === 'carry') g.open = g.open.concat(next); else g.open = next;
      for (const k of g.open) g.log.out[k] = (g.log.out[k] || 0) + 1; }
    g.plays = 0; // plays this day, for the claim timing
    const pool = (DAY2_QUILT && day === 1) ? cards.filter(c => g.sewn.has(c.id)) : cards;
    const keep = (LAST_STAYS && day === 1) ? g.last : null;
    if (day === 1) g.lastByDay1 = g.lastBy;
    g.sewn = new Set(); g.chooseSold = false; newDay(g, pool, keep);
    let cur = (day === 1 && !g.solo) ? (START === 'other' ? 1 - g.lastBy : 1) : 0, guard = 0;
    while (g.rail.length && guard++ < 200) {
      g.cur = cur; const m = chooseMove(g, skills[cur]); execute(g, cur, m, skills[cur], 0);
      if (g.solo && g.rail.length && !(DAY2_QUILT && day === 1)) {
        if (g.chooseSold) { let w = null, wv = 1e9; for (const c of g.rail) { const v = bestGain(g, c); if (v < wv) { wv = v; w = c; } } g.rail.splice(g.rail.indexOf(w), 1); g.log.sold++; }
        else g.rail.shift();
        g.chooseSold = false;
      }
      refill(g); if (!g.solo) cur = 1 - cur;
    }
  }
  return g;
}
const PLAN = +(process.env.PLAN ?? 0); // how much the strong bot values an order it could claim next turn (0 = grab only: with a shared Rail, building toward an order hands it to the rival; the planning bot lost 40/56)
const SK = { strong: { eps: 0, deny: 0.5, plan: PLAN }, casual: { eps: 0.15, deny: 0.5, plan: PLAN }, greedy: { eps: 0, deny: 0 }, grab: { eps: 0, deny: 0.5, plan: 0 } };
const N = +process.argv[2] || 400, m = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1), pct = (a, q) => a[Math.floor(q * (a.length - 1))];
function versus(label, s1, s2) {
  let w = [0, 0], t = 0, sc = [[], []], placed = 0, up = 0, sold = 0, lastWins = 0, lastGames = 0; const trig = {}, ob = { claims: {}, out: {}, claimAt: {}, claimP1: {}, by: [0, 0], changed: 0, turns: 0, upClaims: 0 };
  for (let i = 0; i < N; i++) { const g = play({}, [SK[s1], SK[s2]]); const [a, b] = g.pts; if (a > b) w[0]++; else if (b > a) w[1]++; else t++; sc[0].push(a); sc[1].push(b); placed += g.log.placed; up += g.log.upcycled; sold += g.log.sold;
    if (ORDERS) acc(ob, g, false);
    if (a !== b) { lastGames++; if ((a > b ? 0 : 1) === g.lastByDay1) lastWins++; }
    g.trig.forEach(o => { for (const k in o) trig[k] = (trig[k] || 0) + o[k]; }); }
  console.log(`${label}: P1 ${(100 * w[0] / N).toFixed(1)}% P2 ${(100 * w[1] / N).toFixed(1)}% tie ${(100 * t / N).toFixed(1)}% | mean ${m(sc[0])}/${m(sc[1])} | sewn ${(placed / N).toFixed(1)} upcycled ${(up / N).toFixed(1)} sold ${(sold / N).toFixed(1)} | day-1 last-card sewer wins ${(100 * lastWins / lastGames).toFixed(1)}%`);
  if (label.startsWith('strong v strong')) console.log('   effects per game:', Object.entries(trig).map(([k, v]) => k + ' ' + (v / N).toFixed(2)).join(', '));
  if (ORDERS) orderLine(ob, N);
}
function acc(ob, g, solo) { for (const k in g.log.claims) ob.claims[k] = (ob.claims[k] || 0) + g.log.claims[k]; for (const k in g.log.out) ob.out[k] = (ob.out[k] || 0) + g.log.out[k];
  for (const k in g.log.claimAt) ob.claimAt[k] = (ob.claimAt[k] || 0) + g.log.claimAt[k]; for (const k in g.log.claimP1) ob.claimP1[k] = (ob.claimP1[k] || 0) + g.log.claimP1[k];
  ob.by[0] += g.claimBy[0]; if (!solo) ob.by[1] += g.claimBy[1]; ob.changed += g.log.changed; ob.turns += g.log.turns; ob.upClaims += g.log.upClaims; }
function orderLine(ob, n) { const tot = Object.values(ob.claims).reduce((a, b) => a + b, 0);
  console.log(`   orders: ${ORDERS.map(k => `${k} ${(100 * (ob.claims[k] || 0) / Math.max(1, ob.out[k] || 0)).toFixed(0)}% of ${((ob.out[k] || 0) / n).toFixed(1)} days, play ${((ob.claimAt[k] || 0) / Math.max(1, ob.claims[k] || 0)).toFixed(1)}, P1 ${(100 * (ob.claimP1[k] || 0) / Math.max(1, ob.claims[k] || 0)).toFixed(0)}%`).join('; ')}`);
  console.log(`   claimed ${(tot / n).toFixed(2)} a game (${(100 * ob.upClaims / Math.max(1, tot)).toFixed(0)}% by Upcycle), order buttons ${ob.by.map(v => (v / n).toFixed(1)).join('/')}, moves changed by the orders ${(100 * ob.changed / Math.max(1, ob.turns)).toFixed(0)}%`); }
function solo(label, s) { const sc = []; let up = 0; const ob = { claims: {}, out: {}, claimAt: {}, claimP1: {}, by: [0, 0], changed: 0, turns: 0, upClaims: 0 };
  for (let i = 0; i < N; i++) { const g = play({ solo: true }, [SK[s]]); sc.push(g.pts[0]); up += g.log.upcycled; if (ORDERS) acc(ob, g, true); }
  sc.sort((a, b) => a - b); console.log(`${label} solo ${s}: mean ${m(sc)} p10 ${pct(sc, .1)} p25 ${pct(sc, .25)} p50 ${pct(sc, .5)} p75 ${pct(sc, .75)} p90 ${pct(sc, .9)} max ${sc[N - 1]} | upcycled ${(up / N).toFixed(1)}`);
  if (ORDERS) orderLine(ob, N); }
// value of one trigger of each effect: regress the score gap between the seats on the gap in triggers (strong v strong)
function slopes() {
  const sxy = {}, sxx = {}, base = ASSIGN.slice();
  for (let i = 0; i < N; i++) { ASSIGN = shuffle(base); // a random effect-to-card mapping each game removes card-quality confounding
   const g = play({}, [SK.strong, SK.strong]); const d = g.pts[0] - g.pts[1];
    for (const ef of new Set([...Object.keys(g.trig[0]), ...Object.keys(g.trig[1])])) { const dx = (g.trig[0][ef] || 0) - (g.trig[1][ef] || 0); sxy[ef] = (sxy[ef] || 0) + dx * d; sxx[ef] = (sxx[ef] || 0) + dx * dx; } }
  console.log('buttons per trigger (score gap on trigger gap):', Object.keys(sxx).map(k => k + ' ' + (sxy[k] / sxx[k]).toFixed(2)).join(', '));
}
console.log('seam', OPT.seam, 'trend', OPT.trend, 'perfect', OPT.perfect, 'upcycle', OPT.upcycle === null ? 'off' : OPT.upcycle, 'effects', OPT.effects, ORDERS ? `orders ${OSPLIT} ${ORDERS.map(k => k + '=' + OVAL[k]).join(' ')}` : '');
if (process.env.STATS === 'cards') { for (let i = 0; i < N; i++) play({}, [SK.strong, SK.strong]); for (let i = 0; i < N; i++) play({ solo: true }, [SK.strong]);
  console.log('card: played/game, seam buttons per play, upcycled share (strong bots, 2p + solo)'); CS.forEach((c, i) => console.log(String(i + 1).padStart(2, '0'), CARDS[i].name.padEnd(15), (c.n / (2 * N)).toFixed(2), (c.g / c.n).toFixed(2), (c.up / c.n).toFixed(2), ASSIGN[i])); }
else if (process.argv[8] === 'slopes') slopes(); else if (process.env.ONLY === 'solo') { solo('', 'strong'); solo('', 'casual'); }
else if (process.env.ONLY === 'svs') versus('strong v strong', 'strong', 'strong');
else if (process.env.ONLY === 'plan') { versus('strong(plans) v grab', 'strong', 'grab'); versus('grab(P1) v strong(plans)', 'grab', 'strong'); }
else if (process.env.ONLY === 'greedy') { versus('strong v greedy', 'strong', 'greedy'); versus('greedy(P1) v strong', 'greedy', 'strong'); }
else if (process.env.ONLY === 'pair') { versus('strong v strong', 'strong', 'strong'); versus('strong(P1) v casual', 'strong', 'casual'); versus('casual(P1) v strong', 'casual', 'strong'); } else {
  versus('strong v strong', 'strong', 'strong'); versus('greedy v greedy', 'greedy', 'greedy');
  versus('strong(P1) v casual', 'strong', 'casual'); versus('casual(P1) v strong', 'casual', 'strong'); versus('strong v greedy', 'strong', 'greedy');
  solo('', 'strong'); solo('', 'casual');
}
