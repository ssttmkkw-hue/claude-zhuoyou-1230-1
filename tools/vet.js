/* 预审路线：把一册的三十六张图分给同组的四个词，每词九张，互不重图。
   运行：node tools/vet.js   每组列出几条推荐路线，选定后抄进 js/data.js
   judge 也供测试复核已收录的题组。 */
'use strict';
for (const f of ['features', 'data', 'ai', 'deal']) require(`../js/${f}.js`);
const { XZFeatures: F, XZTones: T, XZWords, XZDeal, XZAI } = globalThis;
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
module.exports = { judge, opposites };

/* 随机换图爬山：每次交换两个词的一张图，只要总问题数不增加就接受 */
function search(words, pool, random, steps = 6000) {
  const memo = new Map();
  const cost = (w, cards) => {
    const key = w + cards.slice().sort().join('');
    if (!memo.has(key)) memo.set(key, judge(w, cards, 20).length);
    return memo.get(key);
  };
  const ids = pool.map(id => [random(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const grids = words.map((_, i) => ids.slice(i * 9, i * 9 + 9));
  let costs = grids.map((g, i) => cost(words[i], g));
  const at = n => Math.floor(random() * n);
  for (let k = 0; k < steps; k++) {
    if (!costs.some(Boolean)) {
      if (grids.every((g, i) => !judge(words[i], g).length)) return grids.map(g => g.slice().sort());
    }
    const a = at(4), b = (a + 1 + at(3)) % 4, x = at(9), y = at(9);
    const swap = () => { [grids[a][x], grids[b][y]] = [grids[b][y], grids[a][x]]; };
    swap();
    const next = costs.slice();
    next[a] = cost(words[a], grids[a]); next[b] = cost(words[b], grids[b]);
    if (next[a] + next[b] <= costs[a] + costs[b]) costs = next; else swap();
  }
  return null;
}

if (require.main === module) {
  const names = XZWords.map(w => w.word);
  for (let g = 0; g < names.length / 4; g++) {
    const book = Math.floor(g / 3), pool = Object.keys(F).slice(book * 36, book * 36 + 36);
    const words = names.slice(g * 4, g * 4 + 4), found = [];
    for (let seed = 0; found.length < 12 && seed < 60; seed++) {
      let n = 0;
      const r = search(words, pool, () => XZDeal.chance(`route${g}.${seed}`, n++));
      if (r) found.push(r);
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
