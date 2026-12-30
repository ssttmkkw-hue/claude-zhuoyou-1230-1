/* 两人默契：没有机器对手，也没有坠落。每轮两人各选四张并押一张，看想到一处的有几张。
   张数固定，免得靠多选凑出重合。对外接口与 XZGame 同名，页面可以统一调用。纯函数，不碰页面。 */
(function (root) {
  'use strict';
  const ROUNDS = 4, PICKS = 4, SEATS = [0, 1];
  const MOST = ROUNDS * (PICKS + 2);
  /* 两人都闭眼乱选时的平均分：每张图被两人都选中的机会是 (4/9)²，每次押中的机会是 4/9 */
  const LUCK = ROUNDS * (9 * (PICKS / 9) ** 2 + 2 * PICKS / 9);
  const TITLES = [[19, '心照不宣'], [15, '常常想到一处'], [10, '有同有异'], [0, '两双眼睛']];
  const refuse = (game, reason) => ({ ok: false, reason, game });

  const current = game => game.rounds.at(-1);
  const humans = () => SEATS;
  const isHuman = (game, seat) => SEATS.includes(seat);
  const openRound = game => ({
    ...game, rounds: [...game.rounds, { topic: game.topics[game.rounds.length], sealed: {}, desk: { picks: [] }, shown: 0, keep: null }]
  });
  function create({ id, seed }) {
    const topics = root.XZDeal.plan(seed).map(({ word, cards }) => ({ word, cards }));
    return openRound({ id: String(id), seed: String(seed), mode: 'pair', level: 'normal', seq: 0, over: false, rounds: [], topics });
  }

  const bothIn = table => SEATS.every(s => table.sealed[s]);
  /* 两人选过的图，按摆放顺序翻开，押的图留到最后。锁齐之前不能调用。 */
  function pages(table) {
    const [a, b] = SEATS.map(s => table.sealed[s]);
    const all = table.topic.cards.map(card => ({
      card, who: SEATS.filter(s => table.sealed[s].picks.includes(card)), bets: SEATS.filter(s => table.sealed[s].bet === card)
    })).filter(x => x.who.length);
    const last = x => x.card === a.bet || x.card === b.bet;
    return [...all.filter(x => !last(x)), ...all.filter(last)].map(x => ({ ...x, points: x.who.length === 2 ? 1 + x.bets.length : 0 }));
  }
  const open = table => bothIn(table) ? pages(table).slice(0, table.shown) : [];
  const points = table => open(table).reduce((n, x) => n + x.points, 0);
  const total = game => game.rounds.reduce((n, t) => n + points(t), 0);
  const title = n => TITLES.find(([least]) => n >= least)[1];

  function stage(game) {
    if (game.over) return 'final';
    const table = current(game);
    return !bothIn(table) ? 'pick' : table.shown < pages(table).length ? 'reveal' : 'scored';
  }
  /* 选图时轮到谁；单数轮甲先选，双数轮乙先选。揭图时两人一起看，没有行动者。 */
  function actor(game) {
    if (stage(game) !== 'pick') return null;
    const order = game.rounds.length % 2 ? SEATS : [1, 0];
    return order.find(s => !current(game).sealed[s]);
  }
  const canSkip = game => stage(game) === 'reveal';

  const patch = (game, change) => ({ ok: true, game: { ...game, rounds: [...game.rounds.slice(0, -1), { ...current(game), ...change }] } });
  function perform(game, action) {
    const at = stage(game), table = current(game), wrong = refuse(game, 'stage');
    switch (action.type) {
      case 'toggle': {
        if (at !== 'pick') return wrong;
        const { picks } = table.desk, { card } = action;
        if (!table.topic.cards.includes(card)) return refuse(game, 'unknown');
        if (picks.includes(card)) return patch(game, { desk: { picks: picks.filter(c => c !== card) } });
        return picks.length < PICKS ? patch(game, { desk: { picks: [...picks, card] } }) : refuse(game, 'full');
      }
      case 'lock': {
        if (at !== 'pick') return wrong;
        const { picks } = table.desk;
        if (picks.length !== PICKS) return refuse(game, 'count');
        if (!picks.includes(action.bet)) return refuse(game, 'bet');
        return patch(game, { sealed: { ...table.sealed, [actor(game)]: { picks, bet: action.bet } }, desk: { picks: [] } });
      }
      case 'flip':
        return at === 'reveal' ? patch(game, { shown: table.shown + 1 }) : wrong;
      case 'skip':
        return at === 'reveal' ? patch(game, { shown: pages(table).length }) : wrong;
      /* 聊过之后，从只有一人选的图里共同收下一张。只留作纪念，不计分；再点一次放回。 */
      case 'keep':
        if (at !== 'scored') return wrong;
        if (!pages(table).some(x => x.card === action.card && x.who.length === 1)) return refuse(game, 'unknown');
        return patch(game, { keep: table.keep === action.card ? null : action.card });
      case 'next':
        if (at !== 'scored') return wrong;
        return { ok: true, game: game.rounds.length < ROUNDS ? openRound(game) : { ...game, over: true } };
    }
    return refuse(game, 'unknown');
  }
  function act(game, action, seq = game.seq) {
    if (seq !== game.seq) return refuse(game, 'stale');
    const r = perform(game, action);
    return r.ok ? { ok: true, reason: null, game: { ...r.game, seq: game.seq + 1 } } : r;
  }

  /* 存档只记种子和两人的动作，读档时按规则重放 */
  const STAMP = root.XZAI.chance(JSON.stringify(['pair1', root.XZWords, root.XZFeatures, root.XZRoutes]));
  function pack(game) {
    return JSON.stringify({
      stamp: STAMP, id: game.id, seed: game.seed, mode: 'pair', seq: game.seq, over: game.over, draft: current(game).desk.picks,
      log: game.rounds.map(({ sealed, shown, keep }) => ({ sealed, shown, keep }))
    });
  }
  function unpack(text) {
    try {
      const d = JSON.parse(text);
      if (d.stamp !== STAMP || d.mode !== 'pair' || !Number.isInteger(d.seq) || !(d.log.length >= 1 && d.log.length <= ROUNDS)) return null;
      let game = create(d);
      const go = action => {
        const r = act(game, action);
        if (!r.ok) throw new Error(r.reason);
        game = r.game;
      };
      d.log.forEach(({ sealed, shown, keep }, i) => {
        if (i) go({ type: 'next' });
        for (let s = actor(game); s !== null && sealed[s]; s = actor(game)) {
          for (const card of sealed[s].picks) go({ type: 'toggle', card });
          go({ type: 'lock', bet: sealed[s].bet });
        }
        if (Object.keys(sealed).length !== Object.keys(current(game).sealed).length) throw new Error('顺序不符');
        for (let n = 0; n < shown; n++) go({ type: 'flip' });
        if (keep) go({ type: 'keep', card: keep });
      });
      for (const card of d.draft) go({ type: 'toggle', card });
      if (d.over) go({ type: 'next' });
      if (game.over !== d.over) return null;
      return { ...game, seq: d.seq };
    } catch { return null; }
  }

  root.XZPair = { ROUNDS, PICKS, MOST, LUCK, create, act, stage, actor, humans, isHuman, current, canSkip, pages, open, points, total, title, pack, unpack };
})(globalThis);
