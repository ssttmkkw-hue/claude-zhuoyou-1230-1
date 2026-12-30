/* 两人默契走完四轮后，看看各人这局多半从哪儿想起：画里的东西、画的感觉，还是画面的摆法。
   只比“选中的图里有几张沾边”和“闭着眼选大概有几张”，差得够多、又明显多过另外两样才说，否则就说看不出偏向。
   可以只看一局，也可以把和同一个人的几局合起来看。只讲选过的图，不评价人，也不参与计分。纯函数，不碰页面。
   分数线参照 node tools/pairs.js 400 lean（一局）与 400 lean 5（五局合看）。 */
(function (root) {
  'use strict';
  const GROUPS = ['thing', 'mood', 'view'];
  const FAR = 1.5, AHEAD = .7;
  /* 几局合起来看时，轮数越多，一点点差别也会显得很大，所以领先的要求跟着提高。单看一局时仍是 AHEAD。 */
  const lead = rounds => Math.max(AHEAD, .6 * Math.sqrt(rounds.length / 4));
  const found = (word, card, g) => {
    const { links } = root.XZWords.find(w => w.word === word);
    return root.XZFeatures[card][g].filter(f => links[g].includes(f));
  };
  const sum = list => list.reduce((a, b) => a + b, 0);

  /* rounds：某一席各轮的 { word, cards, picks }，不限几轮。
     返回 { group, count, luck, of, proof }；看不出偏向时 group 为 null，没有别的项。 */
  function read(rounds) {
    const rows = GROUPS.map(group => {
      let count = 0, luck = 0, spread = 0;
      for (const { word, cards, picks } of rounds) {
        const n = cards.length, k = picks.length, near = cards.filter(c => found(word, c, group).length).length;
        count += picks.filter(c => found(word, c, group).length).length;
        luck += k * near / n;
        spread += k * near / n * (1 - near / n) * (n - k) / (n - 1);   // 不放回地抽，超几何分布的方差
      }
      return { group, count, luck, far: spread ? (count - luck) / Math.sqrt(spread) : 0 };
    }).sort((a, b) => b.far - a.far);
    const [top, next] = rows;
    if (top.far < FAR || top.far - next.far < lead(rounds)) return { group: null };
    /* 举一张最说明问题的：别的两样都不沾边的优先，再挑这一轮里沾边的图最少的 */
    const others = GROUPS.filter(g => g !== top.group);
    const proof = rounds.flatMap(({ word, cards, picks }) => picks.map(card => ({
      word, card, found: found(word, card, top.group),
      doubt: sum(others.map(g => found(word, card, g).length)) * 10 + cards.filter(c => found(word, c, top.group).length).length
    }))).filter(x => x.found.length).sort((a, b) => a.doubt - b.doubt)[0];
    return { group: top.group, count: top.count, luck: Math.round(top.luck), of: sum(rounds.map(r => r.picks.length)), proof: { word: proof.word, card: proof.card, found: proof.found } };
  }

  /* 走完的两人默契局 → 两席各一份 */
  const ofGame = game => [0, 1].map(s => read(game.rounds.map(t => ({ word: t.topic.word, cards: t.topic.cards, picks: t.sealed[s].picks }))));

  const SAY = {
    thing: { head: '多半先看画里有什么', near: '画里有和词沾边的东西', why: f => `画里有${f.join('、')}` },
    mood: { head: '多半先看画的感觉', near: '感觉和词合得上', why: f => `感觉${f.join('、')}` },
    view: { head: '多半先看画面的摆法', near: '摆法和词合得上', why: f => `画面${f.join('、')}` }
  };
  const NONE = '看不出偏向哪一样';
  /* 一席的说法：{ head, count, why }，看不出偏向时只有 head */
  function say({ group, count, luck, of, proof }) {
    if (!group) return { head: NONE };
    const s = SAY[group];
    return { head: s.head, count: `选的 ${of} 张里，${count} 张${s.near}；闭着眼选约 ${luck} 张`, why: `“${proof.word}”选了这张，${s.why(proof.found)}` };
  }
  /* 两人放在一起的一句 */
  const together = ([a, b]) => !a.group && !b.group ? '两个人都看不出固定的路子。'
    : !a.group || !b.group ? '' : a.group === b.group ? '你们是从同一处想起的。' : '你们看的地方不一样，选得不同也不奇怪。';

  root.XZLean = { read, ofGame, say, together };
})(globalThis);
