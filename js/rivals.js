/* 把走完的单人局（含每日一题）合起来看：和三位对手里谁更常想到一处、哪类词得星多、自己多半从哪儿想起。
   战绩里只记自己选了哪几个位置和各轮得星，词、图和对手的勾选都由种子重新算出。只讲已经揭晓的局，不影响出题和计分。纯函数，不碰页面。 */
(function (root) {
  'use strict';
  const RIVALS = [1, 2, 3];
  /* 只看最近这么多局：局数多了算得久，太久以前的眼光也未必还作数 */
  const LOOK = 60;
  /* 至少几轮才比三位对手；最合拍的要明显多过闭着眼选（FAR），又比第二名高出一截（AHEAD）才说。参照 node tools/rivals.js */
  const LEAST = 8, FAR = 1.5, AHEAD = .9;

  /* 从记下的位置还原一局：[{ word, cards, picks, rivals, net }]。没记选图的旧局返回 null */
  const opened = new Map();
  function rounds(g) {
    if (!g.p) return null;
    const id = JSON.stringify([g.key, g.p]);
    if (!opened.has(id)) opened.set(id, restore(g));
    return opened.get(id);
  }
  function restore(g) {
    const [, level, seed] = g.key.split('|');
    try {
      return root.XZDeal.plan(seed, RIVALS, undefined, level).map(({ word, cards, rivals }, i) =>
        ({ word, cards, rivals, level, picks: [...g.p[i]].map(n => cards[n]), net: g.each[i] }));
    } catch { return null; }
  }

  const solo = g => g.kind === 'solo' || g.kind === 'day';
  const mean = list => list.reduce((a, b) => a + b, 0) / list.length;

  /* words 给出时只算这些词的轮次，得星按词分；不给就全算，得星按主题分。
     返回 { count 用上几局, unknown 没记选图的局数, rounds, picks 共选几张, bots, stars }：
     bots 每位对手一份：same 选到一起几张，luck 闭着眼选大约几张，only 没有第三个人选的图，soft 撞见几次为心头好多选；
     closest 是最合拍的那位的席位，看不出就是 null。 */
  function read({ games }, words = null) {
    const all = games.filter(solo), used = [], list = [];
    for (const g of all.filter(g => g.p).slice(-LOOK)) {
      const got = rounds(g)?.filter(r => !words || words.includes(r.word));
      if (got?.length) { used.push(g); list.push(...got); }
    }
    const bots = RIVALS.map(seat => {
      const b = { seat, same: 0, luck: 0, spread: 0, only: [], soft: 0 };
      for (const { word, cards, picks, rivals, level } of list) {
        const n = cards.length, k = picks.length, m = rivals[seat].length;
        b.luck += k * m / n;
        b.spread += k * m / n * (1 - m / n) * (n - k) / (n - 1);   // 超几何分布的方差
        for (const card of picks.filter(c => rivals[seat].includes(c))) {
          b.same++;
          if (RIVALS.every(s => s === seat || !rivals[s].includes(card))) b.only.push({ card, word });
        }
        b.soft += rivals[seat].filter(c => root.XZAI.quirky(word, c, seat, rivals[seat], level)).length;
      }
      return { ...b, far: b.spread ? (b.same - b.luck) / Math.sqrt(b.spread) : 0 };
    });
    const [first, next] = bots.slice().sort((a, b) => b.far - a.far);
    const groups = words ? words.map(w => ({ name: w, words: [w] })) : root.XZThemes;
    const stars = groups.map(({ name, words: own }) => ({ name, nets: list.filter(r => own.includes(r.word)).map(r => r.net) }))
      .filter(s => s.nets.length).map(({ name, nets }) => ({ name, rounds: nets.length, mean: mean(nets) })).sort((a, b) => b.mean - a.mean);
    return {
      count: used.length, unknown: all.filter(g => !g.p).length, rounds: list, picks: list.reduce((n, r) => n + r.picks.length, 0), bots, stars,
      closest: list.length >= LEAST && first.far >= FAR && first.far - next.far >= AHEAD ? first.seat : null
    };
  }

  root.XZRivals = { read, rounds, LOOK, LEAST };
})(globalThis);
