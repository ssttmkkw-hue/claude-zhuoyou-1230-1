/* 发题：一局四题由种子决定路线、词序和摆放。每题都检查对手是否既有交集又不雷同，
   有一题不合格就整条换成下一条预审路线，这样四题始终不重图。 */
(function (root) {
  'use strict';
  const { chance, choosePicks } = root.XZAI;
  const RIVALS = [1, 2, 3];

  /* 至少两席有交集，且各席并非完全相同 */
  function suits(rivals) {
    const all = rivals.flat();
    return new Set(all).size < all.length && new Set(rivals.map(p => p.slice().sort().join())).size > 1;
  }

  const shuffled = (list, ...key) => list.map(item => ({ item, at: chance(...key, JSON.stringify(item)) }))
    .sort((a, b) => a.at - b.at).map(x => x.item);

  /* 每日一题的种子写成“d年月日”，如 d20261231。返回它是第几期，2026-12-30 是第 1 期；不是这种种子则为 null。 */
  const EPOCH = Date.UTC(2026, 11, 29), DAY_MS = 864e5;
  function dayNo(seed) {
    const [, y, m, d] = /^d(\d{4})(\d\d)(\d\d)$/.exec(seed) || [];
    const at = Date.UTC(y, m - 1, d), real = new Date(at);
    if (!(at > EPOCH) || real.getUTCMonth() !== m - 1 || real.getUTCDate() !== Number(d)) return null;
    return (at - EPOCH) / DAY_MS;
  }

  /* 种子写成“2-数字”的用第二册，“3-数字”的用第三册，每日一题逐日轮换，其余都用第一册，这样以前发出去的链接题目不变 */
  const bookOf = seed => dayNo(seed) !== null ? dayNo(seed) % 3 : Number(/^([23])-\d+$/.exec(seed)?.[1] || 1) - 1;

  /* 路线的先后：第一条合格的就用。每日一题按期数排班，连着三天不重图，连着九天不重词，三十六天走遍各条路线。 */
  function lineUp(seed) {
    const { routes } = root.XZBooks[bookOf(seed)], no = dayNo(seed);
    if (no === null) return shuffled(routes, seed, 'route');
    const group = Math.floor(no / 3) % 3, turn = Math.floor(no / 9) % 4;
    return [0, 1, 2, 3].map(i => routes[group * 4 + (turn + i) % 4]);
  }
  /* 记住最近几局：再多一局，词就必然重样 */
  const RECALL = root.XZWords.length / 4 - 1;
  /* 一册题库的指纹。题库改过之后变化，旧存档作废；别的册的改动不影响它。 */
  function stampOf(seed, tag) {
    const { words, cards, routes } = root.XZBooks[bookOf(seed)];
    return chance(JSON.stringify([tag, words, Object.fromEntries(cards.map(c => [c, root.XZFeatures[c]])), routes]));
  }

  /* 新开一局的种子：各册轮流，用最久没玩过的一册，一样久就用上一局的下一册，头一局用第二册；再尽量避开最近几局用过的词。
     recent 从新到旧，每项 { seed, words }；roll 给出随机数字；wordsOf 说出某个种子的四个词。 */
  function fresh(recent, roll, wordsOf) {
    const played = recent.map(r => bookOf(r.seed));
    const ago = book => played.includes(book) ? played.indexOf(book) : Infinity;
    const all = root.XZBooks.length;
    const book = root.XZBooks.map((_, i) => ((played[0] ?? 0) + 1 + i) % all).reduce((a, b) => ago(b) > ago(a) ? b : a);
    const used = recent.slice(0, RECALL).flatMap(r => r.words);
    let best = null, least = Infinity;
    for (let i = 0; i < 60 && least > 0; i++) {
      const seed = `${book ? `${book + 1}-` : ''}${roll()}`;
      const n = wordsOf(seed).filter(w => used.includes(w)).length;
      if (n < least) [best, least] = [seed, n];
    }
    return best;
  }

  /* 返回 { 席位: 勾选 } */
  const rivalsFor = (word, cards, seed, seats = RIVALS, level) =>
    Object.fromEntries(seats.map(seat => [seat, choosePicks({ word, cards, seat, seed, level })]));

  /* seats 是由机器扮演的席位；routes 可传入自定的路线供测试；level 见 XZAI.LEVELS */
  function plan(seed, seats = RIVALS, routes, level = 'normal') {
    const order = routes ? shuffled(routes, seed, 'route') : lineUp(seed);
    for (let n = 0; n < order.length * 20; n++) {
      const key = `${seed}.${n}`;
      const topics = shuffled(order[n % order.length], key, 'order').map(({ word, cards }) =>
        ({ word, cards: shuffled(cards, key, 'place'), rivals: rivalsFor(word, cards, key, seats, level) }));
      if (topics.every(t => suits(Object.values(t.rivals)))) return topics;
    }
    throw new Error('没有合格的路线');
  }

  root.XZDeal = { plan, suits, rivalsFor, chance, bookOf, dayNo, stampOf, fresh, RECALL };
})(globalThis);
