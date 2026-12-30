/* 每日一题：同一天打开的人拿到同一局，标准难度的单人局。日期就是种子，不需要服务器。
   第一次走完的成绩算数，可以复制一段不露词、不露图的文字发给朋友。纯函数，存取和“今天”由页面给出。 */
(function (root) {
  'use strict';
  const no = seed => root.XZDeal.dayNo(seed);
  const DAY_MS = 864e5;
  const two = n => String(n).padStart(2, '0');
  const stamp = (y, m, d) => `d${y}${two(m)}${two(d)}`;

  const is = game => game.mode === 'solo' && game.level === 'normal' && !game.rush && no(game.seed) !== null;
  /* 按这部手机的日历算是哪天。日历早于第 1 期时就给第 1 期。 */
  function seedOf(date) {
    const seed = stamp(date.getFullYear(), date.getMonth() + 1, date.getDate());
    return no(seed) === null ? 'd20261230' : seed;
  }
  const parts = seed => [Number(seed.slice(1, 5)), Number(seed.slice(5, 7)), Number(seed.slice(7, 9))];
  const label = seed => { const [, m, d] = parts(seed); return `${m}月${d}日`; };
  const brief = seed => { const [, m, d] = parts(seed); return `${m}/${d}`; };
  /* 往前或往后几天，早于第 1 期则为 null */
  function shift(seed, days) {
    const [y, m, d] = parts(seed), at = new Date(Date.UTC(y, m - 1, d) + days * DAY_MS);
    const next = stamp(at.getUTCFullYear(), at.getUTCMonth() + 1, at.getUTCDate());
    return no(next) === null ? null : next;
  }

  /* 一局的成绩：各轮净分、名次，以及每轮自己选的每张图得了几颗星，从多到少排，看不出是哪几张。
     late：过了那天才开始做的，算补做。开局时刻写在局号里，跨过零点才走完的不算补做。 */
  function report(game) {
    const me = root.XZGame.totals(game).find(r => r.seat === 0);
    const marks = game.rounds.map(({ round }) => round.picks[0]
      .map(c => round.ledger.find(e => e.card === c)?.gains[0] || 0).sort((a, b) => b - a).join(''));
    const began = new Date(parseInt(game.id, 36));
    const late = !Number.isNaN(began.getTime()) && no(seedOf(began)) > no(game.seed);
    return { day: game.seed, score: me.total, rank: me.rank, each: me.each, marks, ...(late && { late }) };
  }
  const four = (list, ok) => Array.isArray(list) && list.length === 4 && list.every(ok);
  const valid = g => typeof g.day === 'string' && no(g.day) !== null && [1, 2, 3, 4].includes(g.rank)
    && four(g.each, Number.isInteger) && four(g.marks, m => typeof m === 'string' && /^[023]{1,6}$/.test(m));

  const DOT = { 3: '🟡', 2: '🔵', 0: '⚫' };
  function text(r, url) {
    const rows = r.marks.map((m, i) => `${[...m].map(n => DOT[n]).join('')} ${r.each[i]}`);
    return `【心照图鉴】${label(r.day)}，每日一题第 ${no(r.day)} 期\n${r.score} 星，四席里第 ${r.rank} 名\n${rows.join('\n')}\n🟡两人想到 🔵多人想到 ⚫没得星\n${url}`;
  }

  /* 走完过的各天，以及到今天为止连着几天当天就做了。今天还没做时，算到昨天。 */
  function history(games, today) {
    const done = new Map(games.filter(g => g.kind === 'day').map(g => [g.day, g]));
    const kept = day => done.has(day) && !done.get(day).late;
    let streak = 0;
    for (let day = kept(today) ? today : shift(today, -1); day && kept(day); day = shift(day, -1)) streak++;
    return { done, streak };
  }

  root.XZDaily = { is, no, seedOf, label, brief, shift, report, valid, text, history };
})(globalThis);
