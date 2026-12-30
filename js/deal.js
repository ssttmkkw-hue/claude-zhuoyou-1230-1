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

  /* 返回 { 席位: 勾选 } */
  const rivalsFor = (word, cards, seed, seats = RIVALS, level) =>
    Object.fromEntries(seats.map(seat => [seat, choosePicks({ word, cards, seat, seed, level })]));

  /* seats 是由机器扮演的席位；routes 可传入自定的路线供测试；level 见 XZAI.LEVELS */
  function plan(seed, seats = RIVALS, routes = root.XZRoutes, level = 'normal') {
    const order = shuffled(routes, seed, 'route');
    for (let n = 0; n < order.length * 20; n++) {
      const key = `${seed}.${n}`;
      const topics = shuffled(order[n % order.length], key, 'order').map(({ word, cards }) =>
        ({ word, cards: shuffled(cards, key, 'place'), rivals: rivalsFor(word, cards, key, seats, level) }));
      if (topics.every(t => suits(Object.values(t.rivals)))) return topics;
    }
    throw new Error('没有合格的路线');
  }

  root.XZDeal = { plan, suits, rivalsFor, chance };
})(globalThis);
