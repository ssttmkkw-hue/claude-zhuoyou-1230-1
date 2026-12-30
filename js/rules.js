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

  root.XZRules = { MAX_PICKS, createRound, togglePick, lockPicks };
})(globalThis);
