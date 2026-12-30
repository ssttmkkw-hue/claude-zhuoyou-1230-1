/* 预审题组：把十八张图平分成两半，找出两半对每个词都合格的分法。
   运行：node tools/vet.js        列出推荐分法，每行是一半，另一半是剩下的九张。选定后抄进 js/data.js
   judge 也供测试复核已收录的题组。 */
'use strict';
for (const f of ['features', 'data', 'ai', 'deal']) require(`../js/${f}.js`);
const { XZFeatures: F, XZTones: T, XZWords, XZDeal } = globalThis;
const SEEDS = 40;

const tone = (id, kind) => F[id].mood.some(m => T[kind].includes(m));
/* 共用一个物件、一暖一冷的图对 */
const opposites = cards => cards.flatMap(a => cards.filter(b =>
  tone(a, 'warm') && tone(b, 'cold') && F[a].thing.some(t => F[b].thing.includes(t))).map(b => [a, b]));

/* 返回不合格的原因，合格则为空 */
function judge(word, cards, seeds = SEEDS) {
  const bad = [];
  if (!opposites(cards).length) bad.push('没有同物反情的图对');
  let suits = 0, tension = 0, lean = 0;
  for (let i = 0; i < seeds; i++) {
    const rivals = XZDeal.rivalsFor(word, cards, `vet${i}`);
    const votes = cards.map(c => rivals.filter(p => p.includes(c)).length);
    if (XZDeal.suits(rivals)) suits++;
    if (votes.includes(1) && votes.some(v => v > 1)) tension++;
    if (rivals.every(p => p.length <= 5) && votes.filter(v => !v).length >= 2) lean++;
  }
  if (suits < seeds * .95) bad.push(`交集不稳 ${suits}/${seeds}`);
  if (tension < seeds * .8) bad.push(`缺少分歧 ${tension}/${seeds}`);
  if (lean < seeds * .8) bad.push(`选得太满 ${lean}/${seeds}`);
  return bad;
}
module.exports = { judge, opposites };

if (require.main === module) {
  const ids = Object.keys(F), found = [];
  const fine = cards => opposites(cards).length && XZWords.every(w => !judge(w.word, cards, 5).length && !judge(w.word, cards).length);
  (function split(i, a, b) {
    if (a.length > 9 || b.length > 9) return;
    if (i === ids.length) { if (fine(a) && fine(b)) found.push(a); return; }
    split(i + 1, [...a, ids[i]], b);
    if (i) split(i + 1, a, [...b, ids[i]]);
  })(0, [], []);
  console.log(`合格分法 ${found.length} 种，彼此差别最大的四种：`);
  const gap = (x, y) => Math.min(x.filter(c => !y.includes(c)).length, x.filter(c => y.includes(c)).length);
  const chosen = found.slice(0, 1);
  while (chosen.length < 4 && chosen.length < found.length) {
    const rest = found.filter(f => !chosen.includes(f));
    chosen.push(rest.reduce((best, f) =>
      Math.min(...chosen.map(c => gap(c, f))) > Math.min(...chosen.map(c => gap(c, best))) ? f : best));
  }
  for (const c of chosen) console.log(c.join(' '));
}
