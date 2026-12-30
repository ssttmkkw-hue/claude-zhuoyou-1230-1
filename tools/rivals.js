/* “和谁最合拍”判得准不准：让几种替身连打几局单人局，看各被说成和谁最合拍。
   运行：node tools/rivals.js [组数，默认 200] [每组几局，默认 5]
   偏物件的本该和阿陶合拍，偏感觉的和小满，偏摆法的和老顾；乱选的和三样都看的最好不下结论。它们只是参照，不等于真人。 */
'use strict';
const { LEANERS } = require('./pairs.js');
const { playOut } = require('./balance.js');
for (const f of ['daily', 'pack', 'record', 'rivals']) require(`../js/${f}.js`);
const { XZRecord: B, XZRivals: V } = globalThis;

/* 一名替身连打 games 局标准难度，记成战绩。每局选四张 */
function career(who, games, key = 0, level = 'normal') {
  let book = B.empty();
  for (let i = 0; i < games; i++) {
    const choose = (g, t) => t.cards.map(c => [who(t.word, c, g.seed, 'solo'), c]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1]);
    book = B.add(book, playOut(`${(key + i) % 3 + 1}c-${key * 100 + i}`, choose, { level })).book;
  }
  return book;
}
function closest(who, n, games) {
  const got = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) got[V.read(career(who, games, i)).closest ?? 0] += 1 / n;
  return got;
}
module.exports = { career, closest };

if (require.main === module) {
  const n = Number(process.argv[2]) || 200, games = Number(process.argv[3]) || 5;
  console.log(`${games} 局合起来看。不下结论 | 阿陶 | 小满 | 老顾`);
  for (const [name, who] of Object.entries(LEANERS)) console.log(closest(who, n, games).map(x => `${(x * 100).toFixed(0)}%`.padStart(5)).join(' '), name);
}
