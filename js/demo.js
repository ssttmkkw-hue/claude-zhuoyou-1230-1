/* 示范局：设计稿“专项验收”的固定局面，两条路线只差你先指哪张。
   勾选和指图顺序是排好的，得分仍由 XZRules 裁判。整局的形状与 XZGame 相同，页面可以直接画，但不存档。 */
(function (root) {
  'use strict';
  const R = root.XZRules;
  const cards = 'p15 p01 p09 p16 p20 p33 p05 p12 p27'.split(' ');
  const at = (...ns) => ns.map(n => cards[n - 1]);
  const topic = { word: '归途', cards, rivals: {} };
  const PICKS = [at(1, 2, 3), at(1, 2), at(2), at(4)];
  const INTRO = '哪几张会让别人也想到“归途”？\n这局带你走一遍，点亮着边的三张图';
  /* 每勾一张说一句 */
  const TICKS = {
    1: '热汤和亮着的灯，像有人在等。\n别人多半也会想到它',
    2: '列车亮着灯往家开。\n想到它的人应该不少',
    3: '雪地脚印，你觉得像回家的路。\n别人也这么想吗？有点冒险'
  };
  const FORK = '四席张数已公开，内容还保密。\n你最多，在黑暗里（☾），坠落要倒扣星。\n先指哪张？点第 1 张或第 3 张';
  /* 键是先指的那张。每步写明指第几张、说什么 */
  const PATHS = {
    1: [
      [1, '第 1 张阿陶也选了。\n正好两人选中，各得 3 星'],
      [2, '阿陶指第 2 张，你和小满也选了。\n三人各得 2 星，不必是自己指的'],
      [4, '小满的图都揭开了，跳过。\n老顾指第 4 张，没有别人选，坠落。\n你还剩第 3 张，只能指它'],
      [3, '第 3 张只有你选，坠落。得过的星不清零，\n可你在黑暗里，得过星的两张各扣 1 星。\n5 星剩下 3 星']
    ],
    3: [
      [3, '第 3 张只有你选，坠落。\n这轮不能再指图，也不再得星'],
      [1, '阿陶指第 1 张。你选过，仍算两人。\n阿陶得 3 星，你已坠落，没有星'],
      [2, '小满指第 2 张，三人选过。\n阿陶和小满各得 2 星，你还是没有'],
      [4, '老顾指第 4 张，没有别人选，坠落。\n没有人能再指图了']
    ]
  };

  const make = (seq, path, step, round, picks = PICKS[0]) => ({
    id: `demo${path || ''}`, mode: 'solo', level: 'normal', seq, over: false, topics: [topic],
    rounds: [{ topic, sealed: {}, desk: { ...R.createRound(topic), picks }, round }],
    demo: { path, step }
  });
  const sealed = () => R.sealRound({ word: topic.word, cards, picks: PICKS, first: 0 });

  const create = () => make(0, null, 0, null, []);
  /* 玩家照着提示自己勾；提示之外的图返回 null */
  function tick(game, card) {
    return cues(game).includes(card) && !game.rounds[0].round ? make(game.seq + 1, null, 0, null, [...game.rounds[0].desk.picks, card]) : null;
  }
  const seal = game => make(game.seq + 1, null, 0, sealed());
  const choose = (game, path) => step(make(game.seq, path, 0, sealed()));
  function step(game) {
    const { path, step: n } = game.demo, { round } = game.rounds[0];
    const r = R.pointCard(round, round.turn, cards[PATHS[path][n][0] - 1]);
    if (!r.ok) throw new Error(r.reason);
    return make(game.seq + 1, path, n + 1, r.state);
  }

  function line(game) {
    const { path, step: n } = game.demo;
    const { round, desk } = game.rounds[0];
    return path ? PATHS[path][n - 1][1] : round ? FORK : desk.picks.length ? TICKS[cards.indexOf(desk.picks.at(-1)) + 1] : INTRO;
  }
  /* 下一步要指第几张，走完则为 undefined */
  const upcoming = game => PATHS[game.demo.path][game.demo.step]?.[0];

  /* 现在该点哪几张，页面给它们亮边。轮到对手时为空 */
  function cues(game) {
    const { round, desk } = game.rounds[0];
    if (!round) return PICKS[0].filter(c => !desk.picks.includes(c));
    if (!game.demo.path) return at(1, 3);
    return round.turn === 0 ? at(upcoming(game)) : [];
  }

  root.XZDemo = { cues, tick, create, seal, choose, step, line, upcoming };
})(globalThis);
