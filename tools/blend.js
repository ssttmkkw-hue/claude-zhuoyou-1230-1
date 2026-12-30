/* 主题局按整局胜率挑九宫格：每个词从现有的和新配的里各留四套，让替身得第一的机会落在目标上。
   单看每一轮的差距看不出一局难不难：几名对手各强各的词，合起来反而容易赢。
   运行：node tools/blend.js 1 候选文件…   1 是第几个主题；候选文件是 node tools/vet.js t1 2 1 的输出。
   先列出现在的胜率和各候选，再给出挑中的，照抄进 js/data.js。 */
'use strict';
const fs = require('node:fs');
const { rounds } = require('./vet.js');
const { XZThemes, XZBooks, XZWords, XZAI } = globalThis;
const AIM = { plain: .61, rough: .83 }, ROUNDS = 80, GAMES = 6000, KEEP = 4;

const theme = XZThemes[Number(process.argv[2]) - 1];
const pool = Object.fromEntries(theme.words.map(w => [w, XZBooks.flatMap(b => b.full.flat()).filter(t => t.word === w).map(t => ({ ...t, old: true }))]));
for (const file of process.argv.slice(3)) for (const [, book, text] of fs.readFileSync(file, 'utf8').matchAll(/\[(\d), '([^']+)'\]/g)) {
  const words = theme.words.filter(w => XZBooks[book].words.some(x => x.word === w));
  text.split(' / ').forEach((cards, i) => pool[words[i]].push({ word: words[i], cards: cards.split(' ').map(n => `p${n}`) }));
}
/* 每套先各打几十轮，记下四席的净分；整局就是从四套里各抽一轮拼起来 */
for (const t of Object.values(pool).flat()) t.played = rounds(t.word, t.cards, ROUNDS);

function winning(chosen, n = GAMES) {
  let k = 0;
  const roll = m => Math.floor(XZAI.chance('blend', k++) * m), win = { plain: 0, rough: 0 };
  for (let g = 0; g < n; g++) {
    const words = theme.words.slice(), four = [];
    for (let tries = 0; four.length < 4 && tries < 60; tries++) {
      const at = roll(words.length), t = chosen[words[at]][roll(chosen[words[at]].length)];
      if (four.some(x => x.cards.some(c => t.cards.includes(c)))) continue;
      four.push(t); words.splice(at, 1);
    }
    if (four.length < 4) { g--; continue; }
    for (const eye of ['plain', 'rough']) {
      const sum = [0, 0, 0, 0];
      for (const t of four) t.played[eye][roll(ROUNDS)].forEach((x, s) => { sum[s] += x; });
      if (sum[0] >= Math.max(...sum)) win[eye] += 1 / n;
    }
  }
  return win;
}
const far = w => Math.abs(w.plain - AIM.plain) + Math.abs(w.rough - AIM.rough);
/* 同一个词的四套越不像越好，多重一张算一点代价 */
const alike = list => list.reduce((sum, a, i) => sum + list.slice(i + 1).reduce((n, b) => n + Math.max(0, a.cards.filter(c => b.cards.includes(c)).length - 4), 0), 0);
const price = c => far(winning(c, 1500)) + .004 * Object.values(c).reduce((n, list) => n + alike(list), 0);

let chosen = Object.fromEntries(theme.words.map(w => [w, pool[w].slice(0, KEEP)])), n = 0;
const show = c => { const w = winning(c); return `只看物件 ${(w.plain * 100).toFixed(1)}%，看得粗 ${(w.rough * 100).toFixed(1)}%`; };
console.log(`现在：${show(chosen)}\n候选：${theme.words.map(w => `${w} ${pool[w].length}`).join('，')}`);
let cost = price(chosen);
for (let step = 0; step < 1200; step++) {
  const roll = m => Math.floor(XZAI.chance('pick', n++) * m), w = theme.words[roll(theme.words.length)];
  const spare = pool[w].filter(t => !chosen[w].includes(t));
  if (!spare.length) continue;
  const list = chosen[w].slice();
  list[roll(KEEP)] = spare[roll(spare.length)];
  const next = { ...chosen, [w]: list }, c = price(next);
  if (c < cost) { chosen = next; cost = c; }
}
console.log(`挑后：${show(chosen)}`);
for (const [w, list] of Object.entries(chosen)) for (const t of list) console.log(`    ['${w}', '${t.cards.map(c => c.slice(1)).join(' ')}'],${t.old ? '   // 原有' : ''}`);
