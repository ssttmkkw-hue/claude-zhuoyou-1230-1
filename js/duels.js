/* 把和同一个人的几局两人对战合起来看：谁赢得多、各得几星、有几张想到一处、只有你们俩想到的是哪些。
   战绩里只记两人各选了哪几个位置和各轮净分，词、图和两名对手的勾选由种子重新算出。只讲走完的局，不影响出题和计分。纯函数，不碰页面。 */
(function (root) {
  'use strict';
  const BOTS = [1, 3], LOOK = 60;

  /* 还原一局：[{ word, cards, picks: [甲的, 乙的], bots: [阿陶的, 老顾的] }]。没记选图的旧局返回 null */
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
      return root.XZDeal.plan(seed, BOTS, undefined, level).map(({ word, cards, rivals }, i) =>
        ({ word, cards, picks: g.p[i].map(s => [...s].map(n => cards[n])), bots: BOTS.map(b => rivals[b]) }));
    } catch { return null; }
  }
  const total = (g, seat) => g.each[seat].reduce((a, b) => a + b);

  /* games 是记在一个人名下的对战。下面成对的数都是 [手机主人, 对方]。
     unseated 是不知道手机主人坐哪一席的，unknown 是没记下选图的旧局，都不算在内。 */
  function read(games) {
    const sum = { count: 0, unseated: 0, unknown: 0, wins: [0, 0], ties: 0, stars: [0, 0], picks: [0, 0], both: 0, luck: 0, only: [], rounds: [[], []] };
    for (const g of games.slice(-LOOK)) {
      const list = rounds(g);
      if (!list) { sum.unknown++; continue; }
      if (![0, 1].includes(g.me)) { sum.unseated++; continue; }
      const seats = [g.me, 1 - g.me], [mine, theirs] = seats.map(s => total(g, s));
      sum.count++;
      sum.stars[0] += mine; sum.stars[1] += theirs;
      if (mine === theirs) sum.ties++; else sum.wins[mine > theirs ? 0 : 1]++;
      for (const { word, cards, picks, bots } of list) {
        const [a, b] = seats.map(s => picks[s]), shared = a.filter(c => b.includes(c));
        sum.picks[0] += a.length; sum.picks[1] += b.length;
        sum.both += shared.length;
        sum.luck += a.length * b.length / cards.length;
        sum.only.push(...shared.filter(c => !bots.some(x => x.includes(c))).map(card => ({ card, word })));
        [a, b].forEach((mine, i) => sum.rounds[i].push({ word, cards, picks: mine }));
      }
    }
    return sum;
  }

  root.XZDuels = { read, rounds, LOOK };
})(globalThis);
