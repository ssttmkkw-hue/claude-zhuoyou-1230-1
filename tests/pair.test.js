'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'features', 'data', 'ai', 'deal', 'game', 'pair']) require(`../js/${f}.js`);
const { XZPair: P, XZGame, XZAI } = globalThis;

const must = (g, a) => { const r = P.act(g, a); assert.ok(r.ok, `${JSON.stringify(a)}：${r.reason}`); return r.game; };
const start = seed => P.create({ id: 'p', seed });
const lock = (g, places, bet) => {
  const { cards } = P.current(g).topic;
  for (const n of places) g = must(g, { type: 'toggle', card: cards[n - 1] });
  return must(g, { type: 'lock', bet: cards[bet - 1] });
};

test('固定局面：重合两张、押中一次得 3；押的图最后翻', () => {
  let g = lock(lock(start(1), [1, 2, 3, 4], 2), [2, 3, 5, 6], 6);
  assert.equal(P.stage(g), 'reveal');
  assert.equal(P.actor(g), null);
  const { cards } = P.current(g).topic, sums = [];
  assert.deepEqual(P.pages(P.current(g)).map(x => cards.indexOf(x.card) + 1), [1, 3, 4, 5, 2, 6]);
  while (P.stage(g) === 'reveal') { g = must(g, { type: 'flip' }); sums.push(P.total(g)); }
  assert.deepEqual(sums, [0, 1, 1, 1, 3, 3]);
});

test('满分每轮 6，全不重合为 0；押同一张记两次', () => {
  let g = lock(lock(start(2), [1, 2, 3, 4], 1), [1, 2, 3, 4], 1);
  assert.equal(P.total(must(g, { type: 'skip' })), 6);
  assert.equal(P.MOST, 24);
  g = lock(lock(start(2), [1, 2, 3, 4], 1), [6, 7, 8, 9], 6);
  assert.equal(P.total(must(g, { type: 'skip' })), 0);
});

test('不合规的操作都拒绝，局面不变', () => {
  const g = start(3), [a, b, c, d, e] = P.current(g).topic.cards;
  const no = (game, action, reason, seq) => { const r = P.act(game, action, seq); assert.equal(r.ok, false); assert.equal(r.reason, reason); assert.equal(r.game, game); };
  no(g, { type: 'toggle', card: 'zz' }, 'unknown');
  no(g, { type: 'lock', bet: a }, 'count');
  no(g, { type: 'flip' }, 'stage');
  no(g, { type: 'next' }, 'stage');
  no(g, { type: 'keep', card: a }, 'stage');
  let four = g;
  for (const card of [a, b, c, d]) four = must(four, { type: 'toggle', card });
  no(four, { type: 'toggle', card: e }, 'full');
  no(four, { type: 'lock', bet: e }, 'bet');
  no(four, { type: 'lock' }, 'bet');
  no(four, { type: 'lock', bet: a }, 'stale', 0);
  let done = must(lock(must(four, { type: 'lock', bet: a }), [1, 2, 3, 5], 1), { type: 'skip' });
  no(done, { type: 'keep', card: a }, 'unknown');
  done = must(done, { type: 'keep', card: d });
  assert.equal(P.total(done), 5, '收下的图不计分');
  assert.equal(must(done, { type: 'keep', card: e }).rounds[0].keep, e, '每轮只留一张');
  assert.equal(must(done, { type: 'keep', card: d }).rounds[0].keep, null);
});

test('三百局乱选：轮流先选、四轮不重图、分数与另算一致，均分接近页面写的数；每个状态都能存取', () => {
  let sum = 0;
  const N = 300;
  for (let seed = 0; seed < N; seed++) {
    let g = start(seed), n = 0, want = 0;
    const order = [], roll = k => Math.floor(XZAI.chance('pp', seed, n++) * k);
    const keep = () => { if (seed < 12) assert.deepEqual(P.unpack(P.pack(g)), g); };
    while (P.stage(g) !== 'final') {
      keep();
      const at = P.stage(g), t = P.current(g);
      if (at === 'pick') {
        if (t.desk.picks.length < 4) { g = must(g, { type: 'toggle', card: t.topic.cards.filter(c => !t.desk.picks.includes(c))[roll(9 - t.desk.picks.length)] }); continue; }
        order.push(P.actor(g));
        g = must(g, { type: 'lock', bet: t.desk.picks[roll(4)] });
      } else if (at === 'reveal') g = must(g, { type: roll(9) ? 'flip' : 'skip' });
      else {
        const lone = P.pages(t).find(x => x.who.length === 1);
        if (lone && !t.keep) { g = must(g, { type: 'keep', card: lone.card }); continue; }
        const [a, b] = [t.sealed[0], t.sealed[1]];
        want += a.picks.filter(c => b.picks.includes(c)).length + b.picks.includes(a.bet) + a.picks.includes(b.bet);
        g = must(g, { type: 'next' });
      }
    }
    keep();
    assert.deepEqual(order, [0, 1, 1, 0, 0, 1, 1, 0]);
    assert.equal(new Set(g.topics.flatMap(t => t.cards)).size, 36);
    assert.equal(P.total(g), want);
    sum += want;
  }
  assert.ok(Math.abs(sum / N - P.LUCK) < .7, `${sum / N} 对 ${P.LUCK}`);
});

test('存档改坏就作废；两种玩法的存档互不误认', () => {
  let g = lock(start(5), [1, 2, 3, 4], 1);
  const text = P.pack(g), edit = f => { const d = JSON.parse(text); f(d); return P.unpack(JSON.stringify(d)); };
  assert.ok(P.unpack(text));
  assert.equal(edit(d => { d.log[0].sealed[0].picks.pop(); }), null);
  assert.equal(edit(d => { d.log[0].sealed[0].bet = 'p99'; }), null);
  assert.equal(edit(d => { d.log[0].sealed = { 1: d.log[0].sealed[0] }; }), null, '第一轮应由甲先选');
  assert.equal(edit(d => { d.log[0].shown = 1; }), null);
  assert.equal(edit(d => { d.over = true; }), null);
  assert.equal(edit(d => { d.stamp = 1; }), null);
  assert.equal(P.unpack('{'), null);
  assert.equal(XZGame.unpack(text), null);
  assert.equal(P.unpack(XZGame.pack(XZGame.create({ id: 'x', seed: 5 }))), null);
});

test('乱选的机会：逐种列举一轮的结果，与 odds 一致；称号分数线各有依据', () => {
  /* 甲固定选前四张押第一张，乙的 126×4 种选法逐一数过，四轮卷积 */
  const one = Array(7).fill(0);
  for (let m = 0; m < 512; m++) {
    const b = [...Array(9).keys()].filter(i => m >> i & 1);
    if (b.length !== 4) continue;
    for (const bet of b) one[b.filter(i => i < 4).length + (bet < 4) + b.includes(0)] += 1 / 504;
  }
  let all = [1];
  for (let r = 0; r < 4; r++) {
    const next = Array(all.length + 6).fill(0);
    all.forEach((p, i) => one.forEach((q, j) => { next[i + j] += p * q; }));
    all = next;
  }
  for (let n = 0; n <= P.MOST; n++) assert.ok(Math.abs(P.odds(n) - all.slice(n).reduce((a, b) => a + b, 0)) < 1e-9, `${n} 分`);
  assert.ok(Math.abs(all.reduce((s, p, n) => s + p * n, 0) - P.LUCK) < 1e-9, '均值');
  assert.ok(P.odds(12) < .4 && P.odds(15) < .1 && P.odds(19) < .002);
  assert.deepEqual([0, 8, 9, 11, 12, 14, 15, 18, 19, 24].map(P.title), ['两双眼睛', '两双眼睛', '有同有异', '有同有异', '渐渐合拍', '渐渐合拍', '常常想到一处', '常常想到一处', '心照不宣', '心照不宣']);
});

test('替身两两组队：看法越相近分越高，几乎没有杂念的多半心照不宣', () => {
  const { TEAMS, measure } = require('../tools/pairs.js');
  const [luck, , , rough, close, same] = Object.keys(TEAMS).map(name => measure(name, 60));
  assert.ok(luck.mean < rough.mean && rough.mean < close.mean && close.mean < same.mean, [luck, rough, close, same].map(m => m.mean).join());
  assert.ok(same.sums.filter(s => s >= 19).length > same.sums.length * .8);
});
