/* 默契称号的依据：乱选的分布用精确概率算，再让几种替身两两组队，看各得多少分。
   运行：node tools/pairs.js [每册局数，默认 400]；后面加 lean 看“从哪儿想起”判得准不准，lean 5 是五局合起来看
   替身的每张图得分＝看法×(1−杂念)＋杂念，杂念是各人各图独立的随机数。它们只是参照，不等于真人。 */
'use strict';
for (const f of ['rules', 'features', 'data', 'ai', 'deal', 'game', 'pair', 'lean']) require(`../js/${f}.js`);
const { XZPair: P, XZAI: AI, XZBooks } = globalThis;

/* 看法：seat 为 null 时取大众看法，否则偏向物件（1）、情绪（2）或构图（3） */
const view = (seat, noise) => (word, card, ...key) =>
  (seat ? AI.score(word, card, seat) : AI.common(word, card)) / 10 * (1 - noise) + AI.chance('pairs', ...key, card) * noise;
const TEAMS = {
  '都乱选': [view(null, 1), view(null, 1)],
  '一个看物件，一个看构图': [view(1, .5), view(3, .5)],
  '一个看物件，一个看情绪': [view(1, .5), view(2, .5)],
  '看法相近，杂念多': [view(null, .6), view(null, .6)],
  '看法相近，杂念少': [view(null, .4), view(null, .4)],
  '看法相近，几乎没有杂念': [view(null, .2), view(null, .2)]
};

function play(seed, team) {
  let game = P.create({ id: 'x', seed });
  const go = a => { const r = P.act(game, a); if (!r.ok) throw new Error(r.reason); game = r.game; };
  while (!game.over) {
    const at = P.stage(game), { topic } = P.current(game), seat = P.actor(game);
    if (at === 'reveal') go({ type: 'skip' });
    else if (at === 'scored') go({ type: 'next' });
    else {
      const best = topic.cards.map(card => ({ card, v: team[seat](topic.word, card, seed, seat) })).sort((a, b) => b.v - a.v).slice(0, P.PICKS);
      for (const { card } of best) go({ type: 'toggle', card });
      go({ type: 'lock', bet: best[0].card });
    }
  }
  return game;
}

function measure(name, n) {
  const sums = XZBooks.flatMap((_, b) => Array.from({ length: n }, (_, i) => P.total(play(b ? `${b + 1}-${i}` : `pp${i}`, TEAMS[name])))).sort((a, b) => a - b);
  return { mean: sums.reduce((a, b) => a + b, 0) / sums.length, low: sums[Math.floor(sums.length * .1)], high: sums[Math.floor(sums.length * .9)], sums };
}
/* “从哪儿想起”的替身：图里有一样沾边就想选（only），或按对手那套偏好打分（view） */
const only = (g, noise) => (word, card, ...key) => {
  const { links } = globalThis.XZWords.find(w => w.word === word);
  return (globalThis.XZFeatures[card][g].some(f => links[g].includes(f)) ? 1 - noise : 0) + AI.chance('lean', ...key, card) * noise;
};
const LEANERS = {
  '乱选': view(null, 1), '三样都看，杂念三成': view(null, .3), '三样都看，杂念五成': view(null, .5),
  '只认物件，杂念五成': only('thing', .5), '只认感觉，杂念五成': only('mood', .5), '只认摆法，杂念五成': only('view', .5),
  '偏物件，杂念五成': view(1, .5), '偏感觉，杂念五成': view(2, .5), '偏摆法，杂念五成': view(3, .5)
};
/* games：把同一个人的几局合起来看，只统计甲席 */
function leanings(who, n, games = 1) {
  const got = { thing: 0, mood: 0, view: 0, null: 0 };
  if (games > 1) {
    for (let i = 0; i < n; i++) {
      const rounds = Array.from({ length: games }, (_, k) => play(`${(i + k) % 3 + 1}c-${i * games + k}`, [who, who]).rounds).flat();
      got[globalThis.XZLean.read(rounds.map(t => ({ word: t.topic.word, cards: t.topic.cards, picks: t.sealed[0].picks }))).group] += 1 / n;
    }
    return got;
  }
  for (const b of [1, 2, 3]) for (let i = 0; i < n; i++) for (const { group } of globalThis.XZLean.ofGame(play(`${b}c-${i}`, [who, who]))) got[group] += 1 / (n * 6);
  return got;
}
module.exports = { TEAMS, play, measure, LEANERS, leanings };

if (require.main === module) {
  const n = Number(process.argv[2]) || 400, pct = x => `${(x * 100).toFixed(1)}%`.padStart(6);
  if (process.argv[3] === 'lean') {
    console.log('判成物件 | 感觉 | 摆法 | 看不出');
    for (const [name, who] of Object.entries(LEANERS)) console.log(Object.values(leanings(who, n, Number(process.argv[4]) || 1)).map(pct).join(' '), name);
    process.exit();
  }
  console.log('乱选得到至少这么多分的机会');
  console.log(Array.from({ length: P.MOST + 1 }, (_, k) => `${k}:${pct(P.odds(k)).trim()}`).join('  '));
  console.log(`\n平均 | 一成在此以下 | 一成在此以上 | 各称号所占`);
  for (const name of Object.keys(TEAMS)) {
    const m = measure(name, n), share = {};
    for (const s of m.sums) share[P.title(s)] = (share[P.title(s)] || 0) + 1 / m.sums.length;
    console.log(m.mean.toFixed(1).padStart(5), String(m.low).padStart(3), String(m.high).padStart(3), ' ', P.TITLES.map(([, t]) => `${t}${pct(share[t] || 0)}`).join(' '), name);
  }
}
