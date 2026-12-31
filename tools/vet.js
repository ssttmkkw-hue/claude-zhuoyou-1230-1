/* 预审路线：把一册的图分给同组的四个词，每词九张，互不重图；连增页一起配，多出来的不用。
   运行：node tools/vet.js   每组列出几条推荐路线，选定后抄进 js/data.js
   node tools/vet.js 3 只重筛第三册，node tools/vet.js 0 2 只重筛第 2 组词（从 0 数起）。
   node tools/vet.js 0 7 2 后面再写一个数，改用主题局那条更严的标准（见 even），数字不同结果也不同；第三册第 6 组用 3、第 7 组用 2 配成（第 16 轮）。
   第 17 轮的 FULL 都按 even 配：第 0–3、5 组用 1，第 4 组从 1、2、3、5 里各挑一条，第 6 组从 1、4 里挑，第 8 组从 1、3 里挑，第 7 组没动。
   除了合格，还要求好得星（见 yields），免得有的词怎么选都落空，所以慢，一组约五分钟。
   node tools/vet.js t3 给第 3 个主题单独配九宫格：每册三个词，除好得星外还要求和对手差距适中（见 even），后面可再写第几册。
   node tools/vet.js t1 2 1 第三个数也写上，就用对手更强一点的标准（见 FIRM）配五条候选，“人与人”用；再由 tools/blend.js 按整局胜率挑。
   node tools/vet.js 0 3 s1 或 t3 2 s1，第三个数写成 s 加数字，就用第 21 轮的标准（见 calm）：各词平均得星要落在同一范围，四题合成一局的胜率也要合适。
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

/* 这一题好不好得星：两种替身各选四张、由稳到险地指，平均每轮得几星；lag 是最强的对手平均每轮比替身多几星。
   plain 只认点题的物件，rough 大致看得出三组标注。对手与正式局的标准档相同。 */
function yields(word, cards, seeds = SEEDS) {
  const played = rounds(word, cards, seeds), mean = f => list => list.reduce((n, each) => n + f(each) / seeds, 0);
  const own = mean(each => each[0]), lag = list => Math.max(...[1, 2, 3].map(r => mean(each => each[r] - each[0])(list)));
  return { plain: own(played.plain), rough: own(played.rough), lag: { plain: lag(played.plain), rough: lag(played.rough) } };
}
/* 两种替身各打几轮，每轮记下四席的净分 */
function rounds(word, cards, seeds) {
  const things = XZWords.find(w => w.word === word).links.thing;
  const luck = (i, c) => XZAI.chance('yield', i, c);
  const eyes = {
    plain: (i, c) => F[c].thing.filter(t => things.includes(t)).length + luck(i, c) * .5,
    rough: (i, c) => XZAI.common(word, c) + luck(i, c) * 5
  };
  const played = { plain: [], rough: [] };
  for (let i = 0; i < seeds; i++) {
    const rivals = [1, 2, 3].map(seat => XZAI.choosePicks({ word, cards, seat, seed: `yield${i}` }));
    for (const k in eyes) {
      const mine = cards.map(c => [eyes[k](i, c), c]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1]);
      let round = R.sealRound({ word, cards, picks: [mine, ...rivals], first: i % 4 });
      while (round.phase === 'reveal') {
        const card = round.turn ? XZAI.choosePoint(R.seatView(round, round.turn)) : mine.find(c => !round.revealed.includes(c));
        round = R.pointCard(round, round.turn, card).state;
      }
      played[k].push(R.scores(round).map(r => r.total));
    }
  }
  return played;
}
/* 离好得星还差多少，够了为零。门槛定在前两册各词的常见水平附近。 */
const FAIR = { plain: 5.5, rough: 7 };
function short(word, cards, seeds) {
  const y = yields(word, cards, seeds);
  return Math.max(0, FAIR.plain - y.plain) + 1.5 * Math.max(0, FAIR.rough - y.rough);
}
/* 主题局再多一条：最强的对手领先替身多少，要落在这个范围里，太难太容易都不好。
   范围取自“人与人”“日子”“心事”三类的平均水平。 */
const EVEN = { plain: [-.4, .8], rough: [-1.6, -.6] };
const off = (x, [low, high]) => Math.max(0, low - x, x - high);
const evenIn = band => (word, cards, seeds) => {
  const { plain, rough, lag } = yields(word, cards, seeds);
  return Math.max(0, FAIR.plain - plain) + 1.5 * Math.max(0, FAIR.rough - rough)
    + .7 * off(lag.plain, band.plain) + off(lag.rough, band.rough);
};
const even = evenIn(EVEN);
/* “人与人”三名对手各有擅长的词，一局下来互相抵消，单看每轮差距会偏容易，所以要对手再强一点 */
const FIRM = { plain: [.2, 1.2], rough: [-1.1, -.2] };
module.exports = { judge, opposites, yields, rounds, winning };

/* 第 21 轮再添两头的限制：替身平均每轮得星不能太多也不能太少，词与词之间才不会差太远 */
const CALM = { plain: [6.4, 8.6], rough: [7.2, 8.3] };
const calm = (word, cards, seeds) => {
  const { plain, rough, lag } = yields(word, cards, seeds);
  return .7 * off(plain, CALM.plain) + 1.2 * off(rough, CALM.rough) + .7 * off(lag.plain, EVEN.plain) + off(lag.rough, EVEN.rough);
};

/* 单看每轮合格的四题，合成一局仍可能很难赢，所以再看整局：两种替身坐首席得第一的机会，各在一个范围里 */
const WINS = { plain: [.45, .76], rough: [.74, .91] };
function winning(words, grids, n = 200, games = 4000) {
  const played = grids.map((cards, i) => rounds(words[i], cards, n));
  return Object.fromEntries(['plain', 'rough'].map(eye => {
    let win = 0;
    for (let g = 0; g < games; g++) {
      const sum = [0, 0, 0, 0];
      played.forEach((p, i) => p[eye][Math.floor(XZAI.chance('win', g, i) * n)].forEach((x, s) => { sum[s] += x; }));
      if (sum[0] >= Math.max(...sum)) win += 1 / games;
    }
    return [eye, win];
  }));
}
const winnable = (words, grids) => { const w = winning(words, grids); return !off(w.plain, WINS.plain) && !off(w.rough, WINS.rough); };

/* 随机换图爬山：每次交换两个词的一张图，只要总问题不增加就接受。
   还计较好不好得星，前半程偶尔容忍变差，免得卡住；不达标也返回，由分数排先后。
   词比 pool.length / 9 少时，剩下的图不用。 */
function search(words, pool, random, taste = short) {
  const memo = new Map(), steps = 2500;
  const cost = (w, cards) => {
    const key = w + cards.slice().sort().join('');
    if (!memo.has(key)) memo.set(key, judge(w, cards, 20).length * 4 + taste(w, cards, 16));
    return memo.get(key);
  };
  const ids = pool.map(id => [random(), id]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const size = Math.ceil(pool.length / 9), grids = Array.from({ length: size }, (_, i) => ids.slice(i * 9, i * 9 + 9));
  const price = i => words[i] ? cost(words[i], grids[i]) : 0;
  let costs = grids.map((_, i) => price(i));
  const at = n => Math.floor(random() * n);   // 有增页时，最后一堆不足九张
  const sound = () => words.every((w, i) => !judge(w, grids[i]).length);
  for (let k = 0; k < steps; k++) {
    if (!costs.some(Boolean) && sound()) break;
    const a = at(size), b = (a + 1 + at(size - 1)) % size, x = at(grids[a].length), y = at(grids[b].length);
    const swap = () => { [grids[a][x], grids[b][y]] = [grids[b][y], grids[a][x]]; };
    swap();
    const next = costs.slice();
    next[a] = price(a); next[b] = price(b);
    const slack = k < steps / 2 ? random() * random() * .6 : 0;
    if (next[a] + next[b] <= costs[a] + costs[b] + slack) costs = next; else swap();
  }
  return sound() ? Object.assign(words.map((_, i) => grids[i].slice().sort()), { cost: costs.reduce((a, b) => a + b) }) : null;
}

/* 找 want 条候选，再挑 count 条：同一个词在不同路线里的图越不一样越好 */
function pick(words, pool, key, want, taste, most, count = 4) {
  const found = [];
  for (let seed = 0; found.length < want && seed < 60; seed++) {
    let n = 0;
    const r = search(words, pool, () => XZDeal.chance(`${key}.${seed}`, n++), taste);
    if (r && most(r)) found.push(r);
  }
  const total = found.length;
  const same = (p, q) => Math.max(...p.map((cards, i) => cards.filter(c => q[i].includes(c)).length));
  const chosen = found.splice(0, 1);
  while (chosen.length < count && found.length) {
    const worst = r => Math.max(...chosen.map(c => same(c, r)));
    found.sort((a, b) => worst(a) - worst(b));
    chosen.push(found.shift());
  }
  return { chosen, total };
}
const row = (g, r) => `    [${g}, '${r.map(c => c.map(id => Number(id.slice(1))).sort((a, b) => a - b).map(n => String(n).padStart(2, '0')).join(' ')).join(' / ')}'],`;

if (require.main === module) {
  const names = XZWords.map(w => w.word), group = process.argv[3], cardsOf = book => globalThis.XZBooks[book].all;
  const theme = /^t([1-4])$/.exec(process.argv[2] || '')?.[1];
  if (theme) {
    for (let book = 0; book < 3; book++) {
      if (group !== undefined && Number(group) !== book + 1) continue;
      const words = globalThis.XZThemes[theme - 1].words.filter(w => names.slice(book * 12, book * 12 + 12).includes(w));
      /* 搜的时候只试十几局，容易碰巧；挑的时候用两百局重算 */
      const fair = names => r => r.every((c, i) => even(names[i], c, 200) < .9);
      const extra = process.argv[4], firm = evenIn(FIRM);
      const calmly = /^s\d+$/.test(extra || '');
      const { chosen } = calmly ? pick(words, cardsOf(book), `theme${theme}.${book}${extra}`, 5, calm, r => r.every((c, i) => calm(words[i], c, 200) < .9))
        : extra ? pick(words, cardsOf(book), `theme${theme}.${book}f${extra}`, 5, firm, r => r.every((c, i) => firm(words[i], c, 200) < .7), 5)
        : pick(words, cardsOf(book), `theme${theme}.${book}`, 8, even, fair(words));
      console.log(`// ${words.join(' ')}`);
      for (const r of chosen) console.log(row(book, r));
    }
  } else {
    const only = Number(process.argv[2]) || 0;
    for (let g = 0; g < names.length / 4; g++) {
      const book = Math.floor(g / 3);
      if ((only && only !== book + 1) || (group !== undefined && Number(group) !== g)) continue;
      const words = names.slice(g * 4, g * 4 + 4);
      const key = process.argv[4], calmly = /^s\d+$/.test(key || '');
      const { chosen, total } = calmly ? pick(words, cardsOf(book), `route${g}${key}`, 5, calm, r => r.every((c, i) => calm(words[i], c, 200) < 1) && winnable(words, r))
        : key ? pick(words, cardsOf(book), `route${g}e${process.argv[4]}`, 5, even, r => r.every((c, i) => even(words[i], c, 200) < 1.3))
        : pick(words, cardsOf(book), `route${g}`, 6, short, r => r.cost < 1.5);
      console.log(`// ${words.join(' ')}：第 ${book + 1} 册，候选 ${total} 条`);
      for (const r of chosen) console.log(row(g, r));
    }
  }
}
