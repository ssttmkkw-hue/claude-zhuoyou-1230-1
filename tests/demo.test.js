'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'scenes', 'features', 'data', 'ai', 'deal', 'game', 'demo']) require(`../js/${f}.js`);
const { XZDemo: D, XZGame: G, XZRules: R, XZAI, XZScenes } = globalThis;

const run = path => {
  let g = D.choose(D.seal(D.create()), path);
  const seqs = [g.seq];
  while (G.stage(g) === 'reveal') { g = D.step(g); seqs.push(g.seq); assert.ok(D.line(g)); }
  return { round: G.current(g).round, seqs, next: D.upcoming(g) };
};

test('示范局的两条甲席路径与设计稿一致，每图只入账一次', () => {
  for (const [path, order, totals] of [[1, [1, 2, 4, 3], [3, 5, 2, 0]], [3, [3, 1, 2, 4], [0, 5, 2, 0]]]) {
    const { round, seqs, next } = run(path);
    assert.deepEqual(round.ledger.map(e => round.cards.indexOf(e.card) + 1), order);
    assert.equal(new Set(round.revealed).size, round.ledger.length);
    assert.deepEqual(R.scores(round).map(r => r.total), totals);
    assert.equal(round.dark, 0);
    assert.equal(next, undefined);
    assert.equal(new Set(seqs).size, seqs.length, '每步的动作序号都不同');
    // 已揭开的图再指一次，流水和分数都不变
    for (const card of round.cards) assert.equal(R.pointCard(round, 0, card).ok, false);
  }
});

test('示范局由玩家自己点：只认亮边的图，次序随意，每步都有提示', () => {
  let g = D.create();
  const { cards } = G.current(g).topic, nth = c => cards.indexOf(c) + 1;
  assert.deepEqual(D.cues(g).map(nth), [1, 2, 3]);
  assert.equal(D.tick(g, cards[4]), null);
  for (const n of [3, 1, 2]) {
    const seq = g.seq;
    g = D.tick(g, cards[n - 1]);
    assert.ok(g.seq > seq && D.line(g));
    assert.equal(D.tick(g, cards[n - 1]), null, '勾过的不再认');
  }
  assert.deepEqual(D.cues(g), []);
  g = D.seal(g);
  assert.deepEqual(D.cues(g).map(nth), [1, 3]);
  for (const path of [1, 3]) for (let s = D.choose(g, path); G.stage(s) === 'reveal'; s = D.step(s)) {
    const turn = G.current(s).round.turn;
    assert.deepEqual(D.cues(s).map(nth), turn === 0 ? [D.upcoming(s)] : []);
  }
});

test('示范局用的是真实图片，九张不重复', () => {
  const { cards } = G.current(D.create()).topic;
  assert.equal(new Set(cards).size, 9);
  assert.ok(cards.every(c => XZScenes[c]));
});

test('谁和谁想到一处：与逐图清点一致，未揭完的轮次不算', () => {
  const must = (g, a) => { const r = G.act(g, a); assert.ok(r.ok, r.reason); return r.game; };
  for (let seed = 0; seed < 40; seed++) {
    let g = G.create({ id: 'r', seed, mode: seed % 2 ? 'duo' : 'solo' }), n = 0;
    while (G.stage(g) !== 'final') {
      const at = G.stage(g), now = G.current(g);
      if (at === 'pick') {
        const card = now.topic.cards[Math.floor(XZAI.chance('rap', seed, n++) * 9)];
        if (!now.desk.picks.includes(card)) g = must(g, { type: 'toggle', card });
        if (G.current(g).desk.picks.length === 4) g = must(g, { type: 'lock' });
      } else if (at === 'reveal') {
        assert.ok(G.rapport(g, 0, 1).shared.every(c => !now.topic.cards.includes(c)));
        const s = G.actor(g);
        g = must(g, G.isHuman(g, s) ? { type: 'point', card: R.remaining(now.round, s)[0] } : { type: 'ai' });
      } else g = must(g, { type: 'next' });
    }
    for (const [a, b] of [[0, 1], [0, 2], [0, 3], [2, 3]]) {
      const both = g.rounds.flatMap(({ round: r }) => r.picks[a].filter(c => r.picks[b].includes(c)));
      const third = [0, 1, 2, 3].filter(s => s !== a && s !== b);
      const alone = both.filter(c => g.rounds.every(({ round: r }) => third.every(s => !r.picks[s].includes(c))));
      const got = G.rapport(g, a, b);
      assert.deepEqual(got.shared.slice().sort(), both.sort());
      assert.deepEqual(got.only.slice().sort(), alone.sort());
    }
  }
});
