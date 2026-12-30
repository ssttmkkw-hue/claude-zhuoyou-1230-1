/* 预审路线：把一册的三十六张图分给同组的四个词，每词九张，互不重图。
   运行：node tools/vet.js   每组列出几条推荐路线，选定后抄进 js/data.js
   node tools/vet.js 3 只重筛第三册，node tools/vet.js 0 2 只重筛第 2 组词（从 0 数起）。
   除了合格，还要求好得星（见 yields），免得有的词怎么选都落空，所以慢，一组约五分钟。
   前两册最早的路线（XZRoutes 前 24 条）没有这一条要求，留着给旧链接用。
   judge、yields 也供测试复核已收录的题组。 */
'use strict';
for (const f of ['rules', 'features', 'data', 'ai', 'deal']) require(`../js/${f}.js`);
const { XZFeatures: F, XZTones: T, XZWords, XZDeal, XZAI, XZRules: R } = globalThis;
const SEEDS = 40;

const tone = (id, kind) => F[id].mood.some(m => T[kind].includes(m));
/* 共用一个物件、一暖一冷的图对 */
const opposites = cards => cards.flatMap(a => cards.filter(b =>
  tone(a, 'warm') && tone(b, 'cold') && F[a].thing.some(t => F[b].thing.includes(t))).map(b => [a, b]));

/* 返回不合格的原因，合格则为空。duo 指双人局：对手只剩阿陶和老顾。 */
function judge(word, cards, seeds = SEEDS) {
  const bad = [];
  if (!opposites(cards).length) bad.push('没有同物反情的图对');
  const plain = cards.filter(c => XZWords.find(w => w.word === word).links.thing.some(t => F[c].thing.includes(t))).length;
  if (plain < 4) bad.push(`点题的物件太少 ${plain}/4`);
  let suits = 0, duo = 0, tension = 0, lean = 0, thin = 0;
  for (let i = 0; i < seeds; i++) {
    /* 只看稳定的偏好；偶尔多选的心头好不参与预审 */
    const rivals = [1, 2, 3].map(seat => XZAI.choosePicks({ word, cards, seat, seed: `vet${i}`, quirk: false }));
    const votes = cards.map(c => rivals.filter(p => p.includes(c)).length);
    if (XZDeal.suits(rivals)) suits++;
    if (XZDeal.suits([rivals[0], rivals[2]])) duo++;
    if (votes.includes(1) && votes.some(v => v > 1)) tension++;
    if (rivals.every(p => p.length <= 5) && votes.filter(v => !v).length >= 2) lean++;
    if (rivals.filter(p => p.length === 1).length > 1) thin++;
  }
  if (suits < seeds * .95) bad.push(`交集不稳 ${suits}/${seeds}`);
  if (duo < seeds * .8) bad.push(`双人局交集不稳 ${duo}/${seeds}`);
  if (tension < seeds * .8) bad.push(`缺少分歧 ${tension}/${seeds}`);
  if (lean < seeds * .8) bad.push(`选得太满 ${lean}/${seeds}`);
  if (thin > seeds * .2) bad.push(`选得太少 ${thin}/${seeds}`);
  return bad;
}

/* 这一题好不好得星：两种替身各选四张、由稳到险地指，平均每轮得几星。
   plain 只认点题的物件，rough 大致看得出三组标注。对手与正式局的标准档相同。 */
function yields(word, cards, seeds = SEEDS) {
  const things = XZWords.find(w => w.word === word).links.thing;
  const luck = (i, c) => XZAI.chance('yield', i, c);
  const eyes = {
    plain: (i, c) => F[c].thing.filter(t => things.includes(t)).length + luck(i, c) * .5,
    rough: (i, c) => XZAI.common(word, c) + luck(i, c) * 5
  };
  const sum = { plain: 0, rough: 0 };
  for (let i = 0; i < seeds; i++) {
    const rivals = [1, 2, 3].map(seat => XZAI.choosePicks({ word, cards, seat, seed: `yield${i}` }));
    for (const k in eyes) {
      const mine = cards.map(c => [eyes[k](i, c), c]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1]);
      let round = R.sealRound({ word, cards, picks: [mine, ...rivals], first: i % 4 });
      while (round.phase === 'reveal') {
        const card = round.turn ? XZAI.choosePoint(R.seatView(round, round.turn)) : mine.find(c => !round.revealed.includes(c));
        round = R.pointCard(round, round.turn, card).state;
      }
      sum[k] += R.scores(round)[0].total / seeds;
    }
  }
  return sum;
}
/* 离好得星还差多少，够了为零。门槛定在前两册各词的常见水平附近。 */
const FAIR = { plain: 5.5, rough: 7 };
function short(word, cards, seeds) {
  const y = yields(word, cards, seeds);
  return Math.max(0, FAIR.plain - y.plain) + 1.5 * Math.max(0, FAIR.rough - y.rough);
}
module.exports = { judge, opposites, yields };

/* 随机换图爬山：每次交换两个词的一张图，只要总问题不增加就接受。
   还计较好不好得星，前半程偶尔容忍变差，免得卡住；不达标也返回，由分数排先后。 */
function search(words, pool, random) {
  const memo = new Map(), steps = 2500;
  const cost = (w, cards) => {
    const key = w + cards.slice().sort().join('');
    if (!memo.has(key)) memo.set(key, judge(w, cards, 20).length * 4 + short(w, cards, 16));
    return memo.get(key);
  };
  const ids = pool.map(id => [random(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const grids = words.map((_, i) => ids.slice(i * 9, i * 9 + 9));
  let costs = grids.map((g, i) => cost(words[i], g));
  const at = n => Math.floor(random() * n);
  const sound = () => grids.every((g, i) => !judge(words[i], g).length);
  for (let k = 0; k < steps; k++) {
    if (!costs.some(Boolean) && sound()) break;
    const a = at(4), b = (a + 1 + at(3)) % 4, x = at(9), y = at(9);
    const swap = () => { [grids[a][x], grids[b][y]] = [grids[b][y], grids[a][x]]; };
    swap();
    const next = costs.slice();
    next[a] = cost(words[a], grids[a]); next[b] = cost(words[b], grids[b]);
    const slack = k < steps / 2 ? random() * random() * .6 : 0;
    if (next[a] + next[b] <= costs[a] + costs[b] + slack) costs = next; else swap();
  }
  return sound() ? Object.assign(grids.map(g => g.slice().sort()), { cost: costs.reduce((a, b) => a + b) }) : null;
}

if (require.main === module) {
  const names = XZWords.map(w => w.word), only = Number(process.argv[2]) || 0, group = process.argv[3];
  for (let g = 0; g < names.length / 4; g++) {
    const book = Math.floor(g / 3), pool = Object.keys(F).slice(book * 36, book * 36 + 36);
    if ((only && only !== book + 1) || (group !== undefined && Number(group) !== g)) continue;
    const words = names.slice(g * 4, g * 4 + 4), found = [];
    for (let seed = 0; found.length < 6 && seed < 60; seed++) {
      let n = 0;
      const r = search(words, pool, () => XZDeal.chance(`route${g}.${seed}`, n++));
      if (r && r.cost < 1.5) found.push(r);
    }
    /* 同一个词在不同路线里的图越不一样越好 */
    const same = (p, q) => Math.max(...p.map((cards, i) => cards.filter(c => q[i].includes(c)).length));
    const chosen = found.splice(0, 1);
    while (chosen.length < 4 && found.length) {
      const worst = r => Math.max(...chosen.map(c => same(c, r)));
      found.sort((a, b) => worst(a) - worst(b));
      chosen.push(found.shift());
    }
    console.log(`// ${words.join(' ')}：第 ${book + 1} 册，候选 ${found.length + chosen.length} 条`);
    for (const r of chosen) console.log(`    [${g}, '${r.map(c => c.map(id => Number(id.slice(1))).sort((a, b) => a - b).map(n => String(n).padStart(2, '0')).join(' ')).join(' / ')}'],`);
  }
}
