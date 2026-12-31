/* 把各条路线调得一样难：从现有的路线出发，一次换一张图，直到两种替身坐首席得第一的机会都落进目标，
   同时每个词平均得星不太多也不太少、照样通过预审。已经合格的路线原样留下。
   运行：node tools/level.js 0 1   第一个数是第几组词（从 0 数起），第二个数换一换结果也换（默认 1）。
         node tools/level.js show  只列出 STEADY 各条路线现在的胜率和各词得星。
   第一册从 FULL 出发、每条路线必须用上指定的三幅新画；后两册从 LATEST 出发，已有的增页不减少。 */
'use strict';
const { judge, rounds } = require('./vet.js');
const { XZBooks, XZDeal, XZAI } = globalThis;
const GOAL = { plain: [.5, .61], rough: [.79, .87] };          // 搜的时候瞄得窄一点
const STARS = { plain: [6.2, 8.8], rough: [7.1, 8.4] }, LAG = { plain: [-.5, 1], rough: [-1.7, -.4] };
const off = (x, [low, high]) => Math.max(0, low - x, x - high);
const EYES = ['plain', 'rough'];

const memo = new Map();
function look(word, cards, n) {
  const key = `${word}${n}${cards.slice().sort().join('')}`;
  if (!memo.has(key)) {
    const played = rounds(word, cards, n), mean = (eye, f) => played[eye].reduce((sum, each) => sum + f(each) / n, 0);
    const own = {}, lag = {};
    for (const eye of EYES) { own[eye] = mean(eye, e => e[0]); lag[eye] = Math.max(...[1, 2, 3].map(r => mean(eye, e => e[r] - e[0]))); }
    memo.set(key, { played, own, lag, bad: judge(word, cards).length });
  }
  return memo.get(key);
}
/* 四题各抽一轮拼成一局，看首席得第一的机会 */
function wins(seen, games) {
  return Object.fromEntries(EYES.map(eye => {
    let win = 0;
    for (let g = 0; g < games; g++) {
      const sum = [0, 0, 0, 0];
      seen.forEach((x, i) => { const p = x.played[eye]; p[Math.floor(XZAI.chance('level', g, i) * p.length)].forEach((v, s) => { sum[s] += v; }); });
      if (sum[0] >= Math.max(...sum)) win += 1 / games;
    }
    return [eye, win];
  }));
}
/* others 是同组别的路线，同一个词的图别太像；must 是一定要用上的图；keep 是至少要有几张后来添的 */
function price(words, grids, { others, must, later, keep }, n, games) {
  const seen = words.map((w, i) => look(w, grids[i], n)), win = wins(seen, games), used = grids.flat();
  const stars = seen.reduce((sum, x) => sum + 4 * x.bad + EYES.reduce((t, e) => t + .7 * off(x.own[e], STARS[e]) + .7 * off(x.lag[e], LAG[e]), 0), 0);
  const alike = others.reduce((sum, o) => sum + o.reduce((t, cards, i) => t + .2 * Math.max(0, grids[i].filter(c => cards.includes(c)).length - 5), 0), 0);
  return { win, cost: stars + alike + 8 * (off(win.plain, GOAL.plain) + off(win.rough, GOAL.rough))
    + must.filter(c => !used.includes(c)).length + .5 * Math.max(0, keep - later.filter(c => used.includes(c)).length) };
}
function climb(words, start, pool, rule, random, steps = 700) {
  let grids = start.map(g => g.slice()), spare = pool.filter(c => !grids.flat().includes(c));
  const at = n => Math.floor(random() * n), cost = () => price(words, grids, rule, 100, 1500).cost;
  let now = cost();
  for (let k = 0; k < steps && now > 0; k++) {
    const before = [grids.map(g => g.slice()), spare.slice()];
    const a = at(4), x = at(9), lack = rule.must.filter(c => spare.includes(c));
    if (lack.length || (spare.length && random() < .4)) {
      const y = lack.length ? spare.indexOf(lack[at(lack.length)]) : at(spare.length);
      [grids[a][x], spare[y]] = [spare[y], grids[a][x]];
    } else { const b = (a + 1 + at(3)) % 4, y = at(9); [grids[a][x], grids[b][y]] = [grids[b][y], grids[a][x]]; }
    const next = cost(), slack = k < steps / 2 ? random() * random() * .25 : 0;
    if (next <= now + slack) now = next; else [grids, spare] = before;
  }
  return grids;
}

if (require.main === module) {
  const pct = x => `${Math.round(x * 100)}%`;
  const tell = (words, grids) => {
    const seen = words.map((w, i) => look(w, grids[i], 400)), win = wins(seen, 8000);
    return `只看物件 ${pct(win.plain)}，看得粗 ${pct(win.rough)}；${words.map((w, i) => `${w} ${seen[i].own.plain.toFixed(1)}/${seen[i].own.rough.toFixed(1)}`).join(' ')}`;
  };
  if (process.argv[2] === 'show') {
    for (const b of XZBooks) for (const r of b.steady) console.log(tell(r.map(t => t.word), r.map(t => t.cards)));
  } else {
    const g = Number(process.argv[2]), key = process.argv[3] || '1', book = XZBooks[Math.floor(g / 3)], first = g < 3;
    const later = book.all.filter(c => !(first ? book.pools[4] : book.pools[3]).includes(c));
    const from = (first ? book.full : book.latest).slice(g % 3 * 4, g % 3 * 4 + 4), words = from[0].map(t => t.word), done = [];
    from.forEach((route, r) => {
      const start = route.map(t => t.cards), must = first ? [0, 1, 3].map(i => later[(g * 4 + r + i) % 6]) : [];
      const rule = { others: [...done, ...(first ? [] : from.slice(r + 1).map(o => o.map(t => t.cards)))], must, later, keep: first ? 3 : Math.max(1, later.filter(c => start.flat().includes(c)).length) };
      let n = 0;
      const best = climb(words, start, book.all, rule, () => XZDeal.chance('level', g, r, key, n++));
      done.push(best);
      console.log(`    [${g}, '${best.map(c => c.map(id => Number(id.slice(1))).sort((a, b) => a - b).map(x => String(x).padStart(2, '0')).join(' ')).join(' / ')}'],   // ${price(words, best, rule, 400, 8000).cost.toFixed(2)}；${tell(words, best)}`);
    });
  }
}
