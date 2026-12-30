/* 发题：由种子决定词序、九宫格和摆放，再检查三名对手是否既有交集又不雷同，不合格就换下一组。 */
(function (root) {
  'use strict';
  const { chance, choosePicks } = root.XZAI;
  const RIVALS = [1, 2, 3];

  /* 至少两席有交集，且三席并非完全相同 */
  function suits(rivals) {
    const all = rivals.flat();
    return new Set(all).size < all.length && new Set(rivals.map(p => p.slice().sort().join())).size > 1;
  }

  const shuffled = (list, ...key) => list.map(item => ({ item, at: chance(...key, JSON.stringify(item)) }))
    .sort((a, b) => a.at - b.at).map(x => x.item);

  const rivalsFor = (word, cards, seed) => RIVALS.map(seat => choosePicks({ word, cards, seat, seed }));

  /* 每对组合互不重图，所以总能避开上一轮的九张；grids 可传入自定的组合供测试 */
  function deal(seed, index, previous = [], grids = root.XZGrids) {
    const words = shuffled(root.XZWords.map(w => w.word), seed, 'word');
    const word = words[index % words.length];
    const key = `${seed}.${index}`;
    const repeats = cards => cards.filter(c => previous.includes(c)).length;
    const order = shuffled(grids, key, 'grid').sort((a, b) => repeats(a) - repeats(b));
    const tried = order.map(cards => ({ cards, rivals: rivalsFor(word, cards, key) }));
    const pick = tried.find(t => suits(t.rivals));
    if (!pick) throw new Error(`“${word}”没有合格的题组`);
    return { word, cards: shuffled(pick.cards, key, 'place'), rivals: pick.rivals };
  }

  root.XZDeal = { deal, suits, rivalsFor };
})(globalThis);
