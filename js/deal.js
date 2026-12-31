/* 发题：一局四题由种子决定路线、词序和摆放。种子的前缀说明用哪一册、哪一版，或哪个主题。每题都检查对手是否既有交集又不雷同，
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

  /* 种子写成“t1-数字”到“t4-数字”的是主题局，返回第几个主题（从 0 数起），不是则为 -1。
     数字前的字母是第几版九宫格：没有字母的用各册的；“t3b-”是“奇遇”单独配的；“tNc-”用上了第三册的增页，“tNd-”用上了三册的增页；“t1e-”是“人与人”单独配的；“tNf-”是另外三类用上第二批增页的；“tNg-”是第 22 轮按整局胜率调匀的，四类都有。新局用 newest 给的那一版，旧链接不变。 */
  const themeOf = seed => {
    const [, no, own] = /^t([1-4])([bcdefg]?)-\d+$/.exec(seed) || [], theme = root.XZThemes[no - 1];
    return no && (own !== 'b' || theme.grids) && (own !== 'e' || theme.even) && (own !== 'f' || !theme.even) ? no - 1 : -1;
  };
  const newest = theme => `t${theme + 1}g`;
  function gridsOf(seed) {
    const theme = root.XZThemes[themeOf(seed)], own = seed[2];
    return own === 'g' ? theme.steady || root.XZBooks.map(b => b.steady) : own === 'e' ? theme.even : own === 'b' ? theme.grids : own === 'c' ? theme.grown || root.XZBooks.map(b => b.grown)
      : own === 'd' ? theme.full || root.XZBooks.map(b => b.full) : own === 'f' ? theme.latest || root.XZBooks.map(b => b.latest) : root.XZBooks.map(b => b.tuned);
  }
  /* 第几册（从 0 数起）。“1b-数字”“2b-数字”是前两册调平后的路线，“2-数字”是第二册原来的，“3-数字”是第三册，“3b-数字”是第三册加了增页的，“1c-数字”到“3c-数字”是第 17 轮三册都有增页的，“2d-数字”“3d-数字”是第 21 轮后两册再添增页的，“1e-数字”到“3e-数字”是第 22 轮把各条路线调得一样难的，
     每日一题逐日轮换，其余都是第一册原来的，这样以前发出去的链接题目不变。主题局三册混用，返回 -1。 */
  const bookOf = seed => themeOf(seed) >= 0 ? -1 : dayNo(seed) !== null ? dayNo(seed) % 3 : Number(/^(?:([123])[bce]|([23])d?)-\d+$/.exec(seed)?.slice(1).find(Boolean) || 1) - 1;
  /* 每日一题从第 3 期（2027-01-01）起用调平后的路线，第 5 期（2027-01-03）第三册带上增页，从第 6 期（2027-01-04）起三册都带，第 7 期（2027-01-05）起后两册用上第二批增页，第 8 期（2027-01-06）起用第 22 轮调匀的路线，之前已经有人做过的不动 */
  const EDITIONS = ['routes', 'tuned', 'grown', 'full', 'latest', 'steady'];
  const editionOf = seed => /^[123]e-\d+$/.test(seed) || dayNo(seed) >= 8 ? 5 : /^[23]d-\d+$/.test(seed) || dayNo(seed) >= 7 ? 4 : /^[123]c-\d+$/.test(seed) || dayNo(seed) >= 6 ? 3 : /^3b-\d+$/.test(seed) || dayNo(seed) >= 5 ? 2 : /^[12]b-\d+$/.test(seed) || dayNo(seed) >= 3 ? 1 : 0;
  const routesOf = seed => root.XZBooks[bookOf(seed)][EDITIONS[editionOf(seed)]];

  /* 路线的先后：第一条合格的就用。每日一题按期数排班，连着三天不重图，连着九天不重词，三十六天走遍各条路线。 */
  function lineUp(seed) {
    const routes = routesOf(seed), no = dayNo(seed);
    if (no === null) return shuffled(routes, seed, 'route');
    const group = Math.floor(no / 3) % 3, turn = Math.floor(no / 9) % 4;
    return [0, 1, 2, 3].map(i => routes[group * 4 + (turn + i) % 4]);
  }
  /* 主题局：从主题的九个词里凑四个，每个词挑一套已经预审过的九宫格，要求四套互不重图。
     按 key 打乱后逐个试，走不通就退回去换；key 相同则结果相同。 */
  function gather(seed, key) {
    const grids = gridsOf(seed).flat(2);
    const words = shuffled(root.XZThemes[themeOf(seed)].words, key, 'theme')
      .map(word => shuffled(grids.filter(t => t.word === word), key, 'grid'));
    const seek = (from, got) => {
      if (got.length === 4) return got;
      for (let i = from; i < words.length; i++) for (const t of words[i]) {
        if (got.some(g => g.cards.some(c => t.cards.includes(c)))) continue;
        const all = seek(i + 1, [...got, t]);
        if (all) return all;
      }
      return null;
    };
    return seek(0, []);
  }
  /* 记住最近几局：再多一局，词就必然重样 */
  const RECALL = root.XZWords.length / 4 - 1;
  /* 一册题库的指纹。题库改过之后变化，旧存档作废；别的册的改动不影响它。 */
  function stampOf(seed, tag) {
    const theme = themeOf(seed), marks = cards => Object.fromEntries(cards.map(c => [c, root.XZFeatures[c]]));
    /* 增页出现以前的种子只认最初的一百零八张，指纹才不会变 */
    const pool = { c: 2, d: 3, e: 3, f: 4, g: 5 }[seed[2]] || 1;
    if (theme >= 0) return chance(JSON.stringify([tag, root.XZThemes[theme].words, root.XZWords, marks(root.XZBooks.flatMap(b => b.pools[pool])), gridsOf(seed)]));
    const { words, pools } = root.XZBooks[bookOf(seed)];
    return chance(JSON.stringify([tag, words, marks(pools[editionOf(seed)]), routesOf(seed)]));
  }

  /* 这些图最近见过多少：每往前一局折半，所以最久没见的总是最低。没记图号的旧记录，按那一册全见过算。 */
  const seen = (recent, cards) => recent.reduce((sum, r, i) => {
    const had = r.cards || root.XZBooks[bookOf(r.seed)]?.cards || [];
    return sum + cards.filter(c => had.includes(c)).length / 2 ** i;
  }, 0);

  /* 新开一局的种子：用最近见得最少的一册，只玩“不限”时就是三册轮流；一样少就用上一局的下一册，头一局用第二册；再尽量避开最近几局用过的词。
     recent 从新到旧，每项 { seed, words, cards }；roll 给出随机数字；topicsOf 说出某个种子的四题。
     指定主题时只有九个词，三册混用，就先避开上一局的词，再避开更早的词和最近见过的图。 */
  function fresh(recent, roll, topicsOf, theme = -1) {
    if (theme >= 0) {
      const cost = topics => topics.reduce((sum, { word, cards }) => sum
        + recent.reduce((n, r, i) => n + (r.words.includes(word) ? (i ? 6 / i : 40) : 0), 0)
        + seen(recent, cards), 0);
      let best = null, least = Infinity;
      for (let i = 0; i < 160 && (i < 40 || least >= 40); i++) {
        const seed = `${newest(theme)}-${roll()}`, n = cost(topicsOf(seed));
        if (n < least) [best, least] = [seed, n];
      }
      return best;
    }
    const last = recent.map(r => bookOf(r.seed)).find(b => b >= 0) ?? 0, all = root.XZBooks.length;
    const stale = root.XZBooks.map(b => seen(recent, b.all));
    const book = stale.map((_, i) => (last + 1 + i) % all).reduce((a, b) => stale[b] < stale[a] ? b : a);
    const used = recent.slice(0, RECALL).flatMap(r => r.words);
    let best = null, least = Infinity;
    for (let i = 0; i < 60 && least > 0; i++) {
      const seed = `${['1e', '2e', '3e'][book]}-${roll()}`;
      const n = topicsOf(seed).filter(t => used.includes(t.word)).length;
      if (n < least) [best, least] = [seed, n];
    }
    return best;
  }

  /* 返回 { 席位: 勾选 } */
  const rivalsFor = (word, cards, seed, seats = RIVALS, level) =>
    Object.fromEntries(seats.map(seat => [seat, choosePicks({ word, cards, seat, seed, level })]));

  /* seats 是由机器扮演的席位；routes 可传入自定的路线供测试；level 见 XZAI.LEVELS */
  function plan(seed, seats = RIVALS, routes, level = 'normal') {
    const theme = routes ? -1 : themeOf(seed);
    const order = theme >= 0 ? null : routes ? shuffled(routes, seed, 'route') : lineUp(seed);
    for (let n = 0; n < (order?.length || 4) * 20; n++) {
      const key = `${seed}.${n}`;
      const topics = shuffled(order ? order[n % order.length] : gather(seed, key), key, 'order').map(({ word, cards }) =>
        ({ word, cards: shuffled(cards, key, 'place'), rivals: rivalsFor(word, cards, key, seats, level) }));
      if (topics.every(t => suits(Object.values(t.rivals)))) return topics;
    }
    throw new Error('没有合格的路线');
  }

  root.XZDeal = { plan, suits, rivalsFor, chance, bookOf, themeOf, dayNo, stampOf, fresh, RECALL };
})(globalThis);
