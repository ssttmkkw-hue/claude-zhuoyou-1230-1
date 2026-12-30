/* 规则层：纯函数，不碰页面。浏览器与 Node 测试共用。 */
(function (root) {
  'use strict';
  const MAX_PICKS = 6;

  function createRound(topic) {
    return { phase: 'pick', word: topic.word, cards: topic.cards.slice(), picks: [] };
  }

  const refuse = (state, reason) => ({ ok: false, reason, state });
  const accept = state => ({ ok: true, reason: null, state });

  /* 勾选或取消一张。被拒绝时原样返回旧状态。 */
  function togglePick(state, card) {
    if (state.phase !== 'pick') return refuse(state, 'locked');
    if (!state.cards.includes(card)) return refuse(state, 'unknown');
    if (state.picks.includes(card)) {
      return accept({ ...state, picks: state.picks.filter(c => c !== card) });
    }
    if (state.picks.length >= MAX_PICKS) return refuse(state, 'full');
    return accept({ ...state, picks: [...state.picks, card] });
  }

  function lockPicks(state) {
    if (state.phase !== 'pick') return refuse(state, 'locked');
    if (!state.picks.length) return refuse(state, 'empty');
    return accept({ ...state, phase: 'locked' });
  }

  /* ---- 揭图 ----
     四席的勾选封存后不再改动。得分不单独存，全部从 ledger（逐图流水）推算，同一张图只会入账一次。 */
  const SEATS = 4;
  const seatList = [0, 1, 2, 3];

  function sealRound({ word, cards, picks, first = 0 }) {
    if (picks.length !== SEATS) throw new Error('需要四席');
    for (const p of picks) {
      if (!p.length || p.length > MAX_PICKS || new Set(p).size !== p.length || p.some(c => !cards.includes(c))) {
        throw new Error('勾选不合规');
      }
    }
    const most = Math.max(...picks.map(p => p.length));
    const top = seatList.filter(s => picks[s].length === most);
    return {
      phase: 'reveal', word, cards: cards.slice(), picks: picks.map(p => p.slice()), first,
      dark: top.length === 1 ? top[0] : null,
      revealed: [], fallen: [false, false, false, false], ledger: [],
      turn: first, passed: [], seq: 0
    };
  }

  const remaining = (round, seat) => round.picks[seat].filter(c => !round.revealed.includes(c));

  /* 能不能指这张。seq 是出手时看到的动作序号，过期的重复提交会被拒。返回 null 表示可以。 */
  function pointProblem(round, seat, card, seq = round.seq) {
    if (round.phase !== 'reveal') return 'over';
    if (seq !== round.seq) return 'stale';
    if (seat !== round.turn) return 'turn';
    if (round.revealed.includes(card)) return 'revealed';
    if (!round.picks[seat].includes(card)) return 'unpicked';
    return null;
  }

  function pointCard(round, seat, card, seq, from = seat + 1) {
    const reason = pointProblem(round, seat, card, seq);
    if (reason) return refuse(round, reason);
    const who = seatList.filter(s => round.picks[s].includes(card));
    const fell = who.length === 1;
    const star = fell ? 0 : who.length === 2 ? 3 : 2;
    const gains = seatList.map(s => (who.includes(s) && !round.fallen[s] ? star : 0));
    const next = {
      ...round,
      revealed: [...round.revealed, card],
      fallen: round.fallen.map((f, s) => f || (fell && s === seat)),
      ledger: [...round.ledger, { seq: round.seq, seat, card, who, gains, fell }],
      seq: round.seq + 1,
      passed: []
    };
    /* 从 from（平时是下家）起最多看四席，跳过坠落的和没图可指的 */
    for (let i = 0; i < SEATS; i++) {
      const s = (from + i) % SEATS;
      if (next.fallen[s]) continue;
      if (remaining(next, s).length) return accept({ ...next, turn: s });
      next.passed = [...next.passed, s];
    }
    return accept({ ...next, turn: null, phase: 'done' });
  }

  /* 每席：得星合计、得星图数、黑暗扣分、净分 */
  function scores(round) {
    return seatList.map(s => {
      const got = round.ledger.map(e => e.gains[s]).filter(Boolean);
      const stars = got.reduce((a, b) => a + b, 0);
      const penalty = round.dark === s && round.fallen[s] ? got.length : 0;
      return { seat: s, got, stars, penalty, total: stars - penalty };
    });
  }

  /* 名次从高到低，同分共享名次 */
  function standings(round) {
    const all = scores(round);
    return all.map(r => ({ ...r, rank: 1 + all.filter(o => o.total > r.total).length }))
      .sort((a, b) => a.rank - b.rank || a.seat - b.seat);
  }

  /* 某一席能看到的局面：公开信息加自己的勾选。对手只拿这份副本做决定。 */
  function seatView(round, seat) {
    const { picks, ...open } = round;
    return structuredClone({ ...open, seat, mine: picks[seat], counts: picks.map(p => p.length) });
  }

  root.XZRules = {
    MAX_PICKS, SEATS, createRound, togglePick, lockPicks,
    sealRound, remaining, pointProblem, pointCard, scores, standings, seatView
  };
})(globalThis);
