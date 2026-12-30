/* 一局四轮：座次、换轮、总分、存档。纯函数，不碰页面。
   总分从各轮流水推算，不另存，所以结算多少次都不会重复入账。 */
(function (root) {
  'use strict';
  const R = root.XZRules, AI = root.XZAI;
  const ROUNDS = 4;
  const HUMANS = { solo: [0], duo: [0, 2] };
  const refuse = (game, reason) => ({ ok: false, reason, game });

  const humans = game => HUMANS[game.mode];
  const current = game => game.rounds.at(-1);
  const isHuman = (game, seat) => humans(game).includes(seat);

  function openRound(game) {
    const i = game.rounds.length;
    const topic = game.topics[i];
    return { ...game, rounds: [...game.rounds, { topic, sealed: {}, desk: R.createRound(topic), round: null }] };
  }

  /* rush：试玩规则“抢先一次”。每位真人每局有一次机会，在轮到机器对手时先指一张自己的图，
     指完仍由那名对手接着走。rushed 逐次记下 [第几轮, 第几步, 谁]。 */
  function create({ id, seed, mode = 'solo', level = 'normal', rush = false }) {
    const rivals = [0, 1, 2, 3].filter(s => !HUMANS[mode].includes(s));
    return openRound({ id: String(id), seed: String(seed), mode, level, rush: !!rush, rushed: [], seq: 0, over: false, rounds: [], topics: root.XZDeal.plan(seed, rivals, undefined, level) });
  }

  /* pick 选图；reveal 揭图；scored 本轮结束；final 总榜 */
  function stage(game) {
    if (game.over) return 'final';
    const { round } = current(game);
    return !round ? 'pick' : round.phase === 'reveal' ? 'reveal' : 'scored';
  }

  /* 现在该谁动手，没有人则为 null */
  function actor(game) {
    const s = stage(game), now = current(game);
    return s === 'pick' ? humans(game).find(h => !now.sealed[h]) : s === 'reveal' ? now.round.turn : null;
  }

  /* 真人全都坠落或没有图可指，剩下的只是旁观 */
  function canSkip(game) {
    if (stage(game) !== 'reveal') return false;
    const { round } = current(game);
    return humans(game).every(h => round.fallen[h] || !R.remaining(round, h).length);
  }

  /* 现在谁可以抢先，按席位列出 */
  function rushers(game) {
    if (!game.rush || stage(game) !== 'reveal' || isHuman(game, actor(game))) return [];
    const { round } = current(game);
    return humans(game).filter(h => !hasRushed(game, h) && !round.fallen[h] && R.remaining(round, h).length);
  }
  const hasRushed = (game, seat) => game.rushed.some(r => r[2] === seat);

  const patch = (game, change) => ({ ...game, rounds: [...game.rounds.slice(0, -1), { ...current(game), ...change }] });
  const aiPoint = (round, level) => R.pointCard(round, round.turn, AI.choosePoint(R.seatView(round, round.turn), level));

  function perform(game, action) {
    const at = stage(game), now = current(game), seat = actor(game);
    const wrong = refuse(game, 'stage');
    switch (action.type) {
      case 'toggle': {
        if (at !== 'pick') return wrong;
        const r = R.togglePick(now.desk, action.card);
        return r.ok ? { ok: true, game: patch(game, { desk: r.state }) } : refuse(game, r.reason);
      }
      case 'lock': {
        if (at !== 'pick') return wrong;
        const r = R.lockPicks(now.desk);
        if (!r.ok) return refuse(game, r.reason);
        const sealed = { ...now.sealed, [seat]: r.state.picks };
        const all = { ...now.topic.rivals, ...sealed };
        /* 换人时桌面清空，下一位从零选起 */
        const round = humans(game).every(h => sealed[h]) ? R.sealRound({
          word: now.topic.word, cards: now.topic.cards,
          picks: [0, 1, 2, 3].map(s => all[s]), first: (game.rounds.length - 1) % R.SEATS
        }) : null;
        return { ok: true, game: patch(game, { sealed, round, desk: R.createRound(now.topic) }) };
      }
      case 'point': {
        if (at !== 'reveal') return wrong;
        if (!isHuman(game, seat)) return refuse(game, 'turn');
        const r = R.pointCard(now.round, seat, action.card);
        return r.ok ? { ok: true, game: patch(game, { round: r.state }) } : refuse(game, r.reason);
      }
      case 'rush': {
        const by = action.seat ?? humans(game)[0];
        if (!rushers(game).includes(by)) return wrong;
        const r = R.pointCard({ ...now.round, turn: by }, by, action.card, undefined, seat);
        if (!r.ok) return refuse(game, r.reason);
        return { ok: true, game: { ...patch(game, { round: r.state }), rushed: [...game.rushed, [game.rounds.length - 1, now.round.ledger.length, by]] } };
      }
      case 'ai': {
        if (at !== 'reveal') return wrong;
        if (isHuman(game, seat)) return refuse(game, 'turn');
        return { ok: true, game: patch(game, { round: aiPoint(now.round, game.level).state }) };
      }
      case 'skip': {
        if (!canSkip(game)) return wrong;
        let round = now.round;
        while (round.phase === 'reveal') round = aiPoint(round, game.level).state;
        return { ok: true, game: patch(game, { round }) };
      }
      case 'next':
        if (at !== 'scored') return wrong;
        return { ok: true, game: game.rounds.length < ROUNDS ? openRound(game) : { ...game, over: true } };
    }
    return refuse(game, 'unknown');
  }

  /* seq 是出手时看到的动作序号，过期的重复提交会被拒 */
  function act(game, action, seq = game.seq) {
    if (seq !== game.seq) return refuse(game, 'stale');
    const r = perform(game, action);
    return r.ok ? { ok: true, reason: null, game: { ...r.game, seq: game.seq + 1 } } : r;
  }

  /* 总榜：每席各轮净分、合计、名次，同分共享名次 */
  function totals(game) {
    const done = game.rounds.filter(r => r.round && r.round.phase === 'done').map(r => R.scores(r.round));
    const rows = [0, 1, 2, 3].map(seat => {
      const each = done.map(s => s[seat].total);
      return { seat, each, total: each.reduce((a, b) => a + b, 0) };
    });
    return rows.map(r => ({ ...r, rank: 1 + rows.filter(o => o.total > r.total).length }))
      .sort((a, b) => a.rank - b.rank || a.seat - b.seat);
  }

  /* 两席在已揭完的各轮里选到一起的图。only 是其中没有第三个人选的。 */
  function rapport(game, a, b) {
    const shared = [], only = [];
    for (const { round } of game.rounds) {
      if (!round || round.phase !== 'done') continue;
      for (const card of round.cards) {
        const who = [0, 1, 2, 3].filter(s => round.picks[s].includes(card));
        if (!who.includes(a) || !who.includes(b)) continue;
        shared.push(card);
        if (who.length === 2) only.push(card);
      }
    }
    return { a, b, shared, only };
  }

  /* ---- 存档 ----
     只存种子、真人勾选和指图顺序，读档时从头按规则重放，任何一步不合规就整份作废。
     这一册的题库、标注或路线改过之后 stamp 会变，旧档不再使用。 */
  const VERSION = 2; // 对手选图的算法改动时也要加一，否则旧档重放会对不上

  function pack(game) {
    const now = current(game);
    return JSON.stringify({
      stamp: root.XZDeal.stampOf(game.seed, VERSION), id: game.id, seed: game.seed, mode: game.mode, level: game.level, rush: game.rush, rushed: game.rushed, seq: game.seq,
      roundNo: game.rounds.length, stage: stage(game), actor: actor(game), draft: now.desk.picks,
      log: game.rounds.map(r => ({ sealed: r.sealed, moves: r.round ? r.round.ledger.map(e => e.card) : [] }))
    });
  }

  function unpack(text) {
    try {
      const d = JSON.parse(text);
      if (d.stamp !== root.XZDeal.stampOf(d.seed, VERSION) || !HUMANS[d.mode] || !(d.log.length >= 1 && d.log.length <= ROUNDS)) return null;
      if (d.level !== undefined && !Object.hasOwn(AI.LEVELS, d.level)) return null; // 第 5 轮以前的存档没有难度，按标准读
      let game = create(d);
      /* 第 14 轮以前只有单人局能抢，记成一对数或 null */
      const early = Number.isInteger(d.rushed?.[0]) ? [[...d.rushed, 0]] : d.rushed || [];
      const go = action => {
        const r = act(game, action);
        if (!r.ok) throw new Error(r.reason);
        game = r.game;
      };
      d.log.forEach((entry, i) => {
        if (i) go({ type: 'next' });
        for (const h of humans(game)) {
          if (!entry.sealed[h]) break;
          for (const card of entry.sealed[h]) go({ type: 'toggle', card });
          go({ type: 'lock' });
        }
        for (const [n, card] of entry.moves.entries()) {
          const seat = actor(game), jump = early.find(r => r[0] === i && r[1] === n);
          go(jump ? { type: 'rush', card, seat: jump[2] } : isHuman(game, seat) ? { type: 'point', card } : { type: 'ai' });
          if (current(game).round.ledger.at(-1).card !== card) throw new Error('对手动作不符');
        }
      });
      for (const card of d.draft) go({ type: 'toggle', card });
      if (d.stage === 'final') go({ type: 'next' });
      if (stage(game) !== d.stage || actor(game) !== d.actor || !Number.isInteger(d.seq)) return null;
      return { ...game, seq: d.seq };
    } catch { return null; }
  }

  root.XZGame = { ROUNDS, create, act, stage, actor, humans, isHuman, current, canSkip, rushers, hasRushed, totals, rapport, pack, unpack };
})(globalThis);
