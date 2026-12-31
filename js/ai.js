/* 规则型对手：按图片标注与词的关联打分，选图、指图、解释都用同一套分数。
   选图只看词、九张图、自己的席位和种子；指图只看 XZRules.seatView 给出的副本。 */
(function (root) {
  'use strict';
  const GROUPS = ['thing', 'mood', 'view'];
  const LABEL = { thing: '物件', mood: '情绪', view: '构图' };
  const WEIGHTS = [null, { thing: 6, mood: 2, view: 2 }, { thing: 2, mood: 6, view: 2 }, { thing: 2, mood: 2, view: 6 }];
  const BAR = 3, NOISE = .3, MOST = 6;
  /* 三档难度都不看别人的勾。normal 就是设计稿的算法。
     others：选图时“大家的平均看法”占几成；least：至少选几张；shaky：先指最没把握的图，容易早早坠落。
     参数由 tools/balance.js 的模拟局选定。 */
  const LEVELS = {
    easy: { name: '轻松', note: '对手爱先指没把握的图，容易坠落', others: 0, bar: BAR, least: 1, most: MOST, shaky: true },
    normal: { name: '标准', note: '对手按自己的偏好选图，先指最稳的', others: 0, bar: BAR, least: 1, most: MOST },
    hard: { name: '较难', note: '对手会兼顾别人的看法，彼此更合拍', others: .5, bar: 2.5, least: 3, most: 5 }
  };

  /* 各人的心头好：见到就容易心软，哪怕和词不太像。每轮有 QUIRK 的机会多选一张，不会超过张数上限。 */
  const SOFT = [null, { name: '船', things: ['船'] }, { name: '小动物', things: ['鸟', '猫', '鱼', '鲸鱼'] }, { name: '月亮', things: ['月亮'] }];
  const QUIRK = .2;

  const related = word => root.XZWords.find(w => w.word === word).links;
  const hits = (word, card, g) => root.XZFeatures[card][g].filter(f => related(word)[g].includes(f));
  const favourite = seat => GROUPS.find(g => WEIGHTS[seat][g] === 6);

  /* 组分＝命中数÷关联项数，空组记零，再乘权重，满分 10 */
  function work(word, card, seat) {
    return GROUPS.reduce((sum, g) => {
      const all = related(word)[g].length;
      return sum + (all ? WEIGHTS[seat][g] * hits(word, card, g).length / all : 0);
    }, 0);
  }

  /* 词和标注都是固定的，算过一次就记下；图鉴把几十局合起来看时，同一个分数要用上千次 */
  const known = new Map();
  function score(word, card, seat) {
    let of = known.get(word);
    if (!of) known.set(word, of = [null, new Map(), new Map(), new Map()]);
    let n = of[seat].get(card);
    if (n === undefined) of[seat].set(card, n = work(word, card, seat));
    return n;
  }

  /* 文本散列成 0–1 的小数。同一种子、席位、图片总得到同一个扰动，与计算顺序无关。 */
  function chance(...parts) {
    let h = 2166136261;
    for (const ch of parts.join('|')) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
    h = Math.imul(h ^ h >>> 16, 2246822507);
    h = Math.imul(h ^ h >>> 13, 3266489909);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }

  /* 某席在这个难度下有多想选这张，不含扰动 */
  function wish(word, card, seat, level = 'normal') {
    const { others } = LEVELS[level];
    return others ? (1 - others) * score(word, card, seat) + others * common(word, card) : score(word, card, seat);
  }

  function rate(word, cards, seat, seed, level) {
    return cards.map(card => ({ card, value: wish(word, card, seat, level) + (chance(seed, word, seat, card) * 2 - 1) * NOISE }))
      .sort((a, b) => b.value - a.value || (a.card < b.card ? -1 : 1));
  }

  function choosePicks({ word, cards, seat, seed, level = 'normal', quirk = true }) {
    const { bar, least, most } = LEVELS[level];
    const rated = rate(word, cards, seat, seed, level);
    const good = rated.filter(r => r.value >= bar).slice(0, most);
    if (good.length < least) return rated.slice(0, least).map(r => r.card);
    const picks = good.map(r => r.card);
    if (quirk && picks.length < most && chance(seed, word, seat, 'quirk') < QUIRK) {
      const extra = rated.find(r => tempts(word, r.card, seat, level));
      if (extra) picks.push(extra.card);
    }
    return picks;
  }

  /* 有心头好，而按分数绝不会选：扰动再大也到不了门槛 */
  const tempts = (word, card, seat, level = 'normal') =>
    wish(word, card, seat, level) < LEVELS[level].bar - NOISE && root.XZFeatures[card].thing.some(t => SOFT[seat].things.includes(t));
  /* 已选的这张是不是出于偏爱。凑足最少张数时也会选低分图，那时张数正好等于 least，不算偏爱。 */
  const quirky = (word, card, seat, picks, level = 'normal') =>
    picks.includes(card) && picks.length > LEVELS[level].least && tempts(word, card, seat, level);

  /* 三种偏好的平均分，也就是“大家大概会想到”的程度 */
  const common = (word, card) => (score(word, card, 1) + score(word, card, 2) + score(word, card, 3)) / 3;

  function choosePoint(view, level = 'normal') {
    const way = LEVELS[level].shaky ? -1 : 1;
    const open = view.mine.filter(card => !view.revealed.includes(card));
    return open.sort((a, b) => way * (common(view.word, b) - common(view.word, a)) || (a < b ? -1 : 1))[0] ?? null;
  }

  /* 没选的图里，这张其实够格，只是名额让给了更想选的 */
  const nearMiss = (word, card, seat, level = 'normal') => wish(word, card, seat, level) > LEVELS[level].bar + NOISE;

  /* 图里所有与词有关的标注，对该席贡献大的组排前面 */
  const whyPicked = (word, card, seat) => ranked(word, card, seat).map(([, f]) => f);
  /* 同上，每项带着属于哪一组 */
  function ranked(word, card, seat) {
    const all = related(word);
    return GROUPS.map(g => ({ g, found: hits(word, card, g) })).filter(x => x.found.length)
      .sort((a, b) => WEIGHTS[seat][b.g] * b.found.length / all[b.g].length - WEIGHTS[seat][a.g] * a.found.length / all[a.g].length)
      .flatMap(x => x.found.map(f => [x.g, f]));
  }

  /* 某席在自己最在意的那一组里看到了什么：found 与词有关，seen 是全部 */
  function outlook(word, card, seat) {
    const g = favourite(seat);
    const found = hits(word, card, g);
    return { group: LABEL[g], found, seen: root.XZFeatures[card][g].slice() };
  }

  root.XZAI = { ranked, favourite, SOFT, quirky, WEIGHTS, LEVELS, BAR, NOISE, chance, score, wish, nearMiss, common, choosePicks, choosePoint, whyPicked, outlook, favours: seat => LABEL[favourite(seat)] };
})(globalThis);
