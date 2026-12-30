/* 规则型对手：按图片标注与词的关联打分，选图、指图、解释都用同一套分数。
   选图只看词、九张图、自己的席位和种子；指图只看 XZRules.seatView 给出的副本。 */
(function (root) {
  'use strict';
  const GROUPS = ['thing', 'mood', 'view'];
  const LABEL = { thing: '物件', mood: '情绪', view: '构图' };
  const WEIGHTS = [null, { thing: 6, mood: 2, view: 2 }, { thing: 2, mood: 6, view: 2 }, { thing: 2, mood: 2, view: 6 }];
  const BAR = 3, NOISE = .3, MOST = 6;

  const related = word => root.XZWords.find(w => w.word === word).links;
  const hits = (word, card, g) => root.XZFeatures[card][g].filter(f => related(word)[g].includes(f));
  const favourite = seat => GROUPS.find(g => WEIGHTS[seat][g] === 6);

  /* 组分＝命中数÷关联项数，空组记零，再乘权重，满分 10 */
  function score(word, card, seat) {
    return GROUPS.reduce((sum, g) => {
      const all = related(word)[g].length;
      return sum + (all ? WEIGHTS[seat][g] * hits(word, card, g).length / all : 0);
    }, 0);
  }

  /* 文本散列成 0–1 的小数。同一种子、席位、图片总得到同一个扰动，与计算顺序无关。 */
  function chance(...parts) {
    let h = 2166136261;
    for (const ch of parts.join('|')) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    h = Math.imul(h ^ h >>> 16, 2246822507);
    h = Math.imul(h ^ h >>> 13, 3266489909);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }

  function rate(word, cards, seat, seed) {
    return cards.map(card => ({ card, value: score(word, card, seat) + (chance(seed, word, seat, card) * 2 - 1) * NOISE }))
      .sort((a, b) => b.value - a.value || (a.card < b.card ? -1 : 1));
  }

  function choosePicks({ word, cards, seat, seed }) {
    const rated = rate(word, cards, seat, seed);
    const good = rated.filter(r => r.value >= BAR).slice(0, MOST);
    return (good.length ? good : rated.slice(0, 1)).map(r => r.card);
  }

  /* 三种偏好的平均分，也就是“大家大概会想到”的程度 */
  const common = (word, card) => (score(word, card, 1) + score(word, card, 2) + score(word, card, 3)) / 3;

  function choosePoint(view) {
    const open = view.mine.filter(card => !view.revealed.includes(card));
    return open.sort((a, b) => common(view.word, b) - common(view.word, a) || (a < b ? -1 : 1))[0] ?? null;
  }

  /* 图里所有与词有关的标注，对该席贡献大的组排前面 */
  function whyPicked(word, card, seat) {
    const all = related(word);
    return GROUPS.map(g => ({ g, found: hits(word, card, g) })).filter(x => x.found.length)
      .sort((a, b) => WEIGHTS[seat][b.g] * b.found.length / all[b.g].length - WEIGHTS[seat][a.g] * a.found.length / all[a.g].length)
      .flatMap(x => x.found);
  }

  /* 某席在自己最在意的那一组里看到了什么：found 与词有关，seen 是全部 */
  function outlook(word, card, seat) {
    const g = favourite(seat);
    const found = hits(word, card, g);
    return { group: LABEL[g], found, seen: root.XZFeatures[card][g].slice() };
  }

  root.XZAI = { WEIGHTS, BAR, NOISE, chance, score, common, choosePicks, choosePoint, whyPicked, outlook, favours: seat => LABEL[favourite(seat)] };
})(globalThis);
