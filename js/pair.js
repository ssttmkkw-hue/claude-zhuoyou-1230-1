/* 两人默契：没有机器对手，也没有坠落。每轮两人各选四张并押一张，看想到一处的有几张。
   张数固定，免得靠多选凑出重合。对外接口与 XZGame 同名，页面可以统一调用。纯函数，不碰页面。 */
(function (root) {
  'use strict';
  const ROUNDS = 4, PICKS = 4, SEATS = [0, 1];
  const MOST = ROUNDS * (PICKS + 2);
  /* 两人都闭眼乱选时的平均分：每张图被两人都选中的机会是 (4/9)²，每次押中的机会是 4/9 */
  const LUCK = ROUNDS * (9 * (PICKS / 9) ** 2 + 2 * PICKS / 9);
  /* 两人都闭眼乱选时，恰好得 k 分的机会，逐种情形精确算出。
     重合 n 张的机会按超几何分布；已知重合 n 张，每人押中的机会各是 n/4，互不影响。 */
  const choose = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
  const ONE = Array(PICKS + 3).fill(0);
  for (let n = 0; n <= PICKS; n++) for (const [hit, p] of [[0, (1 - n / PICKS) ** 2], [1, 2 * n / PICKS * (1 - n / PICKS)], [2, (n / PICKS) ** 2]]) {
    ONE[n + hit] += choose(PICKS, n) * choose(9 - PICKS, PICKS - n) / choose(9, PICKS) * p;
  }
  let spread = [1];
  for (let r = 0; r < ROUNDS; r++) {
    const next = Array(spread.length + PICKS + 2).fill(0);
    spread.forEach((p, i) => ONE.forEach((q, j) => { next[i + j] += p * q; }));
    spread = next;
  }
  /* 乱选得到至少 n 分的机会 */
  const odds = n => spread.slice(n).reduce((a, b) => a + b, 0);
  /* 分数线参照 odds 与 tools/pairs.js：乱选的两人有 38% 到 12 分，8% 到 15 分，千分之一到 19 分 */
  const TITLES = [[19, '心照不宣'], [15, '常常想到一处'], [12, '渐渐合拍'], [9, '有同有异'], [0, '两双眼睛']];
  const refuse = (game, reason) => ({ ok: false, reason, game });

  const current = game => game.rounds.at(-1);
  const humans = () => SEATS;
  const isHuman = (game, seat) => SEATS.includes(seat);
  const topicsOf = seed => root.XZDeal.plan(seed).map(({ word, cards }) => ({ word, cards }));
  const stampOf = seed => root.XZDeal.stampOf(seed, 'pair1');

  /* ---- 异地默契的链接 ----
     甲一口气选完四轮，选图写进链接；乙打开后逐轮选、逐轮揭晓，再把两人的选图写进回信。
     格式为 种子.甲[.乙].校验。每轮从九张里选四张、押一张，共 126×4 种，四轮合成一个数，
     再错开一段，免得一眼看出选了什么。这只防误看，不是加密。 */
  const FOURS = [];
  for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) for (let c = b + 1; c < 9; c++) for (let d = c + 1; d < 9; d++) FOURS.push([a, b, c, d]);
  const WAYS = FOURS.length * PICKS, SPAN = WAYS ** ROUNDS;
  const sendable = seed => /^[\w-]{1,20}$/.test(seed);
  const shift = (seed, seat) => Math.floor(root.XZAI.chance(seed, 'far', seat) * SPAN);
  const checkOf = (seed, parts) => Math.floor(root.XZAI.chance(stampOf(seed), seed, ...parts) * 36 ** 4).toString(36).padStart(4, '0');

  function encode(seed, topics, hands) {
    const parts = hands.map((rounds, seat) => {
      const n = rounds.reduce((sum, { picks, bet }, i) => {
        const at = picks.map(c => topics[i].cards.indexOf(c)).sort((a, b) => a - b);
        return sum * WAYS + FOURS.findIndex(f => f.join() === at.join()) * PICKS + at.indexOf(topics[i].cards.indexOf(bet));
      }, 0);
      return ((n + shift(seed, seat)) % SPAN).toString(36);
    });
    return [seed, ...parts, checkOf(seed, parts)].join('.');
  }
  /* 返回 { seed, hands: [甲的四轮, 乙的四轮?] }；链接残缺、改过或图库已变则为 null */
  function decode(code) {
    const [seed, ...parts] = String(code).split('.'), check = parts.pop();
    if (!sendable(seed) || !(parts.length === 1 || parts.length === 2) || parts.some(p => !/^[0-9a-z]{1,7}$/.test(p) || parseInt(p, 36) >= SPAN)) return null;
    if (check !== checkOf(seed, parts)) return null;
    const topics = topicsOf(seed);
    return { seed, hands: parts.map((p, seat) => {
      let n = (parseInt(p, 36) - shift(seed, seat) + SPAN) % SPAN;
      const ways = [];
      for (let i = 0; i < ROUNDS; i++) { ways.unshift(n % WAYS); n = Math.floor(n / WAYS); }
      return ways.map((w, i) => {
        const picks = FOURS[Math.floor(w / PICKS)].map(k => topics[i].cards[k]);
        return { picks, bet: picks[w % PICKS] };
      });
    }) };
  }

  const openRound = game => {
    const i = game.rounds.length, sealed = {};
    game.far?.hands.forEach((hand, s) => { sealed[s] = hand[i]; });
    return { ...game, rounds: [...game.rounds, { topic: game.topics[i], sealed, desk: { picks: [] }, shown: 0, keep: null }] };
  };
  /* far：异地默契。me 是屏幕前的人坐哪一席；code 是打开的链接，没有就是由甲新出一局。 */
  function create({ id, seed, far = null }) {
    if (far) {
      const letter = far.code ? decode(far.code) : { seed, hands: [] };
      if (!letter || !sendable(String(letter.seed)) || !SEATS.includes(far.me)) throw new Error('链接无效');
      seed = letter.seed;
      far = { me: far.me, code: far.code || '', hands: letter.hands };
    }
    return openRound({ id: String(id), seed: String(seed), mode: 'pair', level: 'normal', far, seq: 0, over: false, rounds: [], topics: topicsOf(seed) });
  }
  /* 出题的甲：四轮连着选，中间不揭晓 */
  const hosting = game => !!game.far && !game.far.hands.length;
  /* 要发出去的链接：甲选完四轮，或乙走完整局之后才有 */
  function letter(game) {
    if (!game.far || !['sent', 'final'].includes(stage(game))) return null;
    const seats = hosting(game) ? [0] : SEATS;
    return encode(game.seed, game.topics, seats.map(s => game.rounds.map(t => t.sealed[s])));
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
    if (hosting(game)) return table.sealed[0] ? 'sent' : 'pick';
    return !bothIn(table) ? 'pick' : table.shown < pages(table).length ? 'reveal' : 'scored';
  }
  /* 异地时只有屏幕前的人。同处一地，单数轮甲先选，双数轮乙先选。揭图时两人一起看，没有行动者。 */
  function actor(game) {
    if (stage(game) !== 'pick') return null;
    if (game.far) return game.far.me;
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
        const r = patch(game, { sealed: { ...table.sealed, [actor(game)]: { picks, bet: action.bet } }, desk: { picks: [] } });
        return hosting(game) && game.rounds.length < ROUNDS ? { ok: true, game: openRound(r.game) } : r;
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
  function pack(game) {
    return JSON.stringify({
      stamp: stampOf(game.seed), id: game.id, seed: game.seed, mode: 'pair', ...(game.far && { far: { me: game.far.me, code: game.far.code } }), seq: game.seq, over: game.over, draft: current(game).desk.picks,
      log: game.rounds.map(({ sealed, shown, keep }) => ({ sealed, shown, keep }))
    });
  }
  function unpack(text) {
    try {
      const d = JSON.parse(text);
      if (d.stamp !== stampOf(d.seed) || d.mode !== 'pair' || !Number.isInteger(d.seq) || !(d.log.length >= 1 && d.log.length <= ROUNDS)) return null;
      let game = create(d);
      const go = action => {
        const r = act(game, action);
        if (!r.ok) throw new Error(r.reason);
        game = r.game;
      };
      d.log.forEach(({ sealed, shown, keep }, i) => {
        if (hosting(game)) {
          if (game.rounds.length !== i + 1) throw new Error('轮次不符');
          if (!sealed[0]) return;
          for (const card of sealed[0].picks) go({ type: 'toggle', card });
          return go({ type: 'lock', bet: sealed[0].bet });
        }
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
      if (game.over !== d.over || game.rounds.length !== d.log.length) return null;
      return { ...game, seq: d.seq };
    } catch { return null; }
  }

  root.XZPair = { ROUNDS, PICKS, MOST, LUCK, topicsOf, create, act, stage, actor, humans, isHuman, current, canSkip, pages, open, points, total, title, odds, TITLES, hosting, letter, decode, pack, unpack };
})(globalThis);
