// Textilesme patchwork simulator (draft 1.0: patchwork, Upcycle over any card, NINE EFFECTS on two cards each, Poach / Sold out / New season; day 2 is sewn
// from the cards that reached the day-1 quilt in both modes). EFFECTS_BY=collection restores the draft 0.9 six-collection effects; ASSIGN=code,code,... (18 codes by
// card number) tries another assignment; STATS=cards prints each card's seam value when played; SOLO_DAY2=all restores the draft 0.7 solo reshuffle.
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
  const add = (k, x, y, f, cost) => { const { pts, matched } = scoreAt(g, x, y, orient(c.e, f), g.trend);
    out.push({ k, c, x, y, f, gain: pts + cost, seams: matched, bonus: ef === 'statement' ? matched * STMT : ef === 'finish' ? TIP : ef === 'ripper' ? RIP : ef === 'jumble' && LINEN === 'swap1' ? 1 : ef === 'poach' ? (g.solo ? POACH_SOLO : POACH) : 0 }); };
  for (const [x, y] of spots(g)) for (const f of [0, 1]) add('sew', x, y, f, 0);
  if (OPT.upcycle !== null) for (const [k, t] of g.quilt) if (t.col === c.col || UPCYCLE_ANY) { const [x, y] = k.split(',').map(Number); for (const f of [0, 1]) add('upcycle', x, y, f, OPT.upcycle); }
  return out;
}
const bestGain = (g, c) => movesFor(g, c).reduce((b, m) => Math.max(b, m.gain + m.bonus), 0);
function setCell(g, m) { const k = key(m.x, m.y), old = g.quilt.get(k); g.quilt.set(k, { o: orient(m.c.e, m.f), col: m.c.col, id: m.c.id }); if (g.sewn) g.sewn.add(m.c.id); g.last = { c: m.c, o: orient(m.c.e, m.f) }; g.lastBy = g.cur; return old; }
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
  const moves = (only ? [only] : g.rail).flatMap(c => movesFor(g, c));
  if (!moves.length) return null;
  if (Math.random() < skill.eps) return moves[rnd(moves.length)];
  let best = null, bv = -1e9;
  for (const m of moves) {
    const ef = activeEffect(m.c); let v = m.gain + m.bonus + (EFFECT_VALUE[ef] || 0);
    if (skill.deny && (!g.solo || ef === 'season')) {
      const old = setCell(g, m), savedTrend = g.trend, others = g.rail.filter(c => c !== m.c);
      const best = () => others.map(c => bestGain(g, c)).sort((a, b) => b - a);
      if (ef === 'season') { g.trend = orient(m.c.e, m.f)[0]; const mine = best()[0] || 0; g.trend = savedTrend; v += 0.5 * (mine - (best()[0] || 0)); g.trend = orient(m.c.e, m.f)[0]; }
      if (!g.solo) { const d = best(); const danger = ef === 'soldout' ? (d[1] || 0) : (d[0] || 0); v -= skill.deny * danger; if (ef === 'poach') v += skill.deny * 2 * POACH; }
      g.trend = savedTrend; undo(g, m, old);
    }
    v += Math.random() * 0.01;
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}
function execute(g, cur, m, skill, depth) {
  const idx = g.rail.indexOf(m.c); if (idx >= 0) g.rail.splice(idx, 1);
  setCell(g, m); g.pts[cur] += m.gain + m.bonus; if (m.k === 'upcycle') g.log.upcycled++; else g.log.placed++;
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
  const g = { solo: !!opts.solo, pts: opts.solo ? [0] : [0, 0], log: { placed: 0, upcycled: 0, sold: 0 }, trig: opts.solo ? [{}] : [{}, {}] };
  const cards = CARDS.map((c, i) => ({ id: i, col: c.collection, e: c.edges.split('') }));
  for (let day = 0; day < 2; day++) {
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
const SK = { strong: { eps: 0, deny: 0.5 }, casual: { eps: 0.15, deny: 0.5 }, greedy: { eps: 0, deny: 0 } };
const N = +process.argv[2] || 400, m = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1), pct = (a, q) => a[Math.floor(q * (a.length - 1))];
function versus(label, s1, s2) {
  let w = [0, 0], t = 0, sc = [[], []], placed = 0, up = 0, sold = 0, lastWins = 0, lastGames = 0; const trig = {};
  for (let i = 0; i < N; i++) { const g = play({}, [SK[s1], SK[s2]]); const [a, b] = g.pts; if (a > b) w[0]++; else if (b > a) w[1]++; else t++; sc[0].push(a); sc[1].push(b); placed += g.log.placed; up += g.log.upcycled; sold += g.log.sold;
    if (a !== b) { lastGames++; if ((a > b ? 0 : 1) === g.lastByDay1) lastWins++; }
    g.trig.forEach(o => { for (const k in o) trig[k] = (trig[k] || 0) + o[k]; }); }
  console.log(`${label}: P1 ${(100 * w[0] / N).toFixed(1)}% P2 ${(100 * w[1] / N).toFixed(1)}% tie ${(100 * t / N).toFixed(1)}% | mean ${m(sc[0])}/${m(sc[1])} | sewn ${(placed / N).toFixed(1)} upcycled ${(up / N).toFixed(1)} sold ${(sold / N).toFixed(1)} | day-1 last-card sewer wins ${(100 * lastWins / lastGames).toFixed(1)}%`);
  if (label.startsWith('strong v strong')) console.log('   effects per game:', Object.entries(trig).map(([k, v]) => k + ' ' + (v / N).toFixed(2)).join(', '));
}
function solo(label, s) { const sc = []; let up = 0; for (let i = 0; i < N; i++) { const g = play({ solo: true }, [SK[s]]); sc.push(g.pts[0]); up += g.log.upcycled; } sc.sort((a, b) => a - b); console.log(`${label} solo ${s}: mean ${m(sc)} p10 ${pct(sc, .1)} p25 ${pct(sc, .25)} p50 ${pct(sc, .5)} p75 ${pct(sc, .75)} p90 ${pct(sc, .9)} max ${sc[N - 1]} | upcycled ${(up / N).toFixed(1)}`); }
// value of one trigger of each effect: regress the score gap between the seats on the gap in triggers (strong v strong)
function slopes() {
  const sxy = {}, sxx = {}, base = ASSIGN.slice();
  for (let i = 0; i < N; i++) { ASSIGN = shuffle(base); // a random effect-to-card mapping each game removes card-quality confounding
   const g = play({}, [SK.strong, SK.strong]); const d = g.pts[0] - g.pts[1];
    for (const ef of new Set([...Object.keys(g.trig[0]), ...Object.keys(g.trig[1])])) { const dx = (g.trig[0][ef] || 0) - (g.trig[1][ef] || 0); sxy[ef] = (sxy[ef] || 0) + dx * d; sxx[ef] = (sxx[ef] || 0) + dx * dx; } }
  console.log('buttons per trigger (score gap on trigger gap):', Object.keys(sxx).map(k => k + ' ' + (sxy[k] / sxx[k]).toFixed(2)).join(', '));
}
console.log('seam', OPT.seam, 'trend', OPT.trend, 'perfect', OPT.perfect, 'upcycle', OPT.upcycle === null ? 'off' : OPT.upcycle, 'effects', OPT.effects);
if (process.env.STATS === 'cards') { for (let i = 0; i < N; i++) play({}, [SK.strong, SK.strong]); for (let i = 0; i < N; i++) play({ solo: true }, [SK.strong]);
  console.log('card: played/game, seam buttons per play, upcycled share (strong bots, 2p + solo)'); CS.forEach((c, i) => console.log(String(i + 1).padStart(2, '0'), CARDS[i].name.padEnd(15), (c.n / (2 * N)).toFixed(2), (c.g / c.n).toFixed(2), (c.up / c.n).toFixed(2), ASSIGN[i])); }
else if (process.argv[8] === 'slopes') slopes(); else if (process.env.ONLY === 'solo') { solo('', 'strong'); solo('', 'casual'); }
else if (process.env.ONLY === 'svs') versus('strong v strong', 'strong', 'strong');
else if (process.env.ONLY === 'pair') { versus('strong v strong', 'strong', 'strong'); versus('strong(P1) v casual', 'strong', 'casual'); versus('casual(P1) v strong', 'casual', 'strong'); } else {
  versus('strong v strong', 'strong', 'strong'); versus('greedy v greedy', 'greedy', 'greedy');
  versus('strong(P1) v casual', 'strong', 'casual'); versus('casual(P1) v strong', 'casual', 'strong'); versus('strong v greedy', 'strong', 'greedy');
  solo('', 'strong'); solo('', 'casual');
}
