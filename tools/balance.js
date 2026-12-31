/* 平衡检查：让几种“替身玩家”各打若干局，看胜率、每轮得星和各词差异。
   运行：node tools/balance.js [局数，默认 600] [第几册，默认 1；1b、2b 是调平后的，1c–3c 是第 17 轮三册都带增页的，2d、3d、t2f–t4f 是第 21 轮的，1e–3e、t1g–t4g 是第 22 轮起的，其余是以前的；duo 看两人对战的抢先一次]
   替身只看公开标注和自己的勾选，不看对手暗选。它们只是参照，不等于真人。 */
'use strict';
for (const f of ['rules', 'features', 'data', 'ai', 'deal', 'game']) require(`../js/${f}.js`);
const { XZGame: G, XZAI: AI, XZWords, XZFeatures: F, XZRules: R } = globalThis;

const top = (cards, n, f) => cards.map(c => [f(c), c]).sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1)).slice(0, n).map(x => x[1]);
const plain = (word, c) => F[c].thing.filter(t => XZWords.find(w => w.word === word).links.thing.includes(t)).length;
const luck = (game, c) => AI.chance('stand-in', game.seed, game.rounds.length, c);

/* 返回按把握从高到低排好的勾选，指图也照这个次序 */
const PLAYERS = {
  '随便点 3 张': (g, t) => top(t.cards, 3, c => luck(g, c)),
  '随便点 6 张': (g, t) => top(t.cards, 6, c => luck(g, c)),
  '只看物件 4 张': (g, t) => top(t.cards, 4, c => plain(t.word, c) + luck(g, c) * .5),
  '看得粗 4 张': (g, t) => top(t.cards, 4, c => AI.common(t.word, c) + luck(g, c) * 5),
  '看得准 2 张': (g, t) => top(t.cards, 2, c => AI.common(t.word, c)),
  '看得准 4 张': (g, t) => top(t.cards, 4, c => AI.common(t.word, c)),
  '看得准 6 张': (g, t) => top(t.cards, 6, c => AI.common(t.word, c))
};

/* 用一名替身坐甲席打完整局 */
function playOut(seed, choose, options = {}) {
  let game = G.create({ id: 'b', seed, ...options }), order;
  const go = a => { const r = G.act(game, a); if (!r.ok) throw new Error(r.reason); game = r.game; };
  while (!game.over) {
    const at = G.stage(game);
    if (at === 'pick') {
      order = choose(game, G.current(game).topic);
      for (const card of order) go({ type: 'toggle', card });
      go({ type: 'lock' });
    } else if (at === 'scored') go({ type: 'next' });
    else if (G.actor(game) === 0) go({ type: 'point', card: order.find(c => !G.current(game).round.revealed.includes(c)) });
    else go({ type: 'ai' });
  }
  return game;
}

function measure(name, n, { book = 1, ...options } = {}) {
  let win = 0, rank = 0, fell = 0, dark = 0;
  const mean = [0, 0, 0, 0], words = {};
  for (let i = 0; i < n; i++) {
    const game = playOut(String(book) === '1' ? `bal${i}` : `${book}-${i}`, PLAYERS[name], options), rows = G.totals(game);
    const me = rows.find(r => r.seat === 0);
    if (me.rank === 1) win++;
    rank += me.rank;
    for (const r of rows) mean[r.seat] += r.total / n / 4;
    for (const { topic, round } of game.rounds) {
      const s = R.scores(round);
      if (round.fallen[0]) fell++;
      if (round.dark === 0) dark++;
      const w = words[topic.word] ||= { n: 0, me: 0, rivals: 0, picks: 0 };
      w.n++; w.me += s[0].total; w.rivals += (s[1].total + s[2].total + s[3].total) / 3;
      w.picks += (round.picks[1].length + round.picks[2].length + round.picks[3].length) / 3;
    }
  }
  return { win: win / n, rank: rank / n, fell: fell / n / 4, dark: dark / n / 4, mean, words };
}
/* 打完一局两人对战：甲乙都是“看得粗 4 张”，各有各的杂念。rushing 里的人一有机会就抢先；key 换了，杂念也换 */
function playDuel(seed, { level = 'normal', rush = true, rushing = [0, 2], key = 0 } = {}) {
  let game = G.create({ id: 'b', seed, mode: 'duo', level, rush });
  const go = a => { const r = G.act(game, a); if (!r.ok) throw new Error(r.reason); game = r.game; };
  const best = (seat, cards, k) => top(cards, k, c => AI.common(G.current(game).topic.word, c) + AI.chance('duel', seat, key, game.rounds.length, c) * 5);
  while (!game.over) {
    const at = G.stage(game), seat = G.actor(game), by = G.rushers(game).filter(h => rushing.includes(h));
    const next = h => best(h, R.remaining(G.current(game).round, h), 1)[0];
    if (at === 'pick') { for (const card of best(seat, G.current(game).topic.cards, 4)) go({ type: 'toggle', card }); go({ type: 'lock' }); }
    else if (at === 'scored') go({ type: 'next' });
    else if (G.isHuman(game, seat)) go({ type: 'point', card: next(seat) });
    else if (by.length) { const h = by[(Number(key) || 0) % by.length]; go({ type: 'rush', card: next(h), seat: h }); }
    else go({ type: 'ai' });
  }
  return game;
}
/* 比较不能抢、只有一方会抢、两方一有机会就抢 */
function duel(n, rushing, book = '1c') {
  const sum = [0, 0, 0, 0], win = [0, 0];
  for (let i = 0; i < n; i++) {
    const rows = G.totals(playDuel(`${book}-${i}`, { rushing, key: i }));
    for (const r of rows) sum[r.seat] += r.total / n;
    const [a, b] = [0, 2].map(h => rows.find(r => r.seat === h).total);
    if (a > b) win[0]++; else if (b > a) win[1]++;
  }
  return { mean: sum, win: win.map(x => x / n) };
}
module.exports = { PLAYERS, playOut, playDuel, measure };

if (require.main === module && process.argv[3] === 'duo') {
  const n = Number(process.argv[2]) || 600;
  for (const [name, who] of [['都不抢', []], ['只有甲抢', [0]], ['只有乙抢', [2]], ['都抢', [0, 2]]]) {
    const { mean, win } = duel(n, who);
    console.log(name, `甲胜 ${Math.round(win[0] * 100)}%，乙胜 ${Math.round(win[1] * 100)}%，每局星（甲 阿陶 乙 老顾）${mean.map(x => x.toFixed(1)).join(' ')}`);
  }
} else if (require.main === module) {
  const n = Number(process.argv[2]) || 600, book = process.argv[3] || 1, pct = x => `${Math.round(x * 100)}%`.padStart(5);
  for (const level of Object.keys(AI.LEVELS)) {
    console.log(`\n== ${AI.LEVELS[level].name}，各 ${n} 局\n第一 | 平均名次 | 坠落 | 黑暗 | 每轮星：玩家 / 三席`);
    let sample;
    for (const name of Object.keys(PLAYERS)) {
      const m = measure(name, n, { level, book });
      if (name === '看得粗 4 张') sample = m;
      console.log(pct(m.win), m.rank.toFixed(2), pct(m.fell), pct(m.dark), m.mean.map(x => x.toFixed(1).padStart(5)).join(' '), name);
    }
    console.log('词（看得粗 4 张）：玩家每轮星／对手均值／对手张数');
    for (const [w, v] of Object.entries(sample.words)) console.log(' ', w, (v.me / v.n).toFixed(1), (v.rivals / v.n).toFixed(1), (v.picks / v.n).toFixed(1));
  }
}
