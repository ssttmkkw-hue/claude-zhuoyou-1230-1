'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'features', 'data', 'ai', 'deal', 'game']) require(`../js/${f}.js`);
const { XZGame: G, XZRules: R, XZAI } = globalThis;

const must = (game, action) => {
  const r = G.act(game, action);
  assert.ok(r.ok, `${JSON.stringify(action)}：${r.reason}`);
  return r.game;
};
const start = (mode, seed) => G.create({ id: 'g', seed, mode });
/* 真人每步都随手决定的完整一局；each 在每个状态上回调 */
function playOut(mode, seed, each = () => {}) {
  let g = start(mode, seed), n = 0;
  const roll = k => Math.floor(XZAI.chance('play', seed, n++) * k);
  while (G.stage(g) !== 'final') {
    each(g);
    const at = G.stage(g), now = G.current(g), seat = G.actor(g);
    if (at === 'scored') g = must(g, { type: 'next' });
    else if (at === 'pick') {
      const want = 1 + roll(6);
      while (G.current(g).desk.picks.length < want) {
        const card = now.topic.cards[roll(9)];
        if (!G.current(g).desk.picks.includes(card)) { g = must(g, { type: 'toggle', card }); each(g); }
      }
      g = must(g, { type: 'lock' });
    } else if (G.isHuman(g, seat)) {
      const mine = R.remaining(now.round, seat);
      g = must(g, { type: 'point', card: mine[roll(mine.length)] });
    } else g = must(g, { type: 'ai' });
  }
  each(g);
  return g;
}

test('两种模式各一百局：四轮不重图，首家轮换，总分等于四轮流水另算之和', () => {
  for (const mode of ['solo', 'duo']) for (let seed = 0; seed < 100; seed++) {
    const g = playOut(mode, seed);
    assert.equal(g.rounds.length, 4);
    assert.equal(new Set(g.rounds.flatMap(r => r.topic.cards)).size, 36);
    assert.deepEqual(g.rounds.map(r => r.round.first), [0, 1, 2, 3]);
    const sums = [0, 0, 0, 0];
    for (const { round } of g.rounds) for (let s = 0; s < 4; s++) {
      let hits = 0;
      for (const e of round.ledger) if (e.gains[s]) { hits++; sums[s] += e.who.length === 2 ? 3 : 2; }
      if (round.dark === s && round.fallen[s]) sums[s] -= hits;
    }
    const table = G.totals(g);
    for (const row of table) {
      assert.equal(row.total, sums[row.seat]);
      assert.equal(row.each.length, 4);
      assert.equal(row.rank, 1 + sums.filter(v => v > row.total).length, '同分同名次');
    }
  }
});

test('存档：每个状态都能原样读回，包括选到一半', () => {
  for (const mode of ['solo', 'duo']) for (let seed = 0; seed < 8; seed++) {
    playOut(mode, seed, g => assert.deepEqual(G.unpack(G.pack(g)), g));
  }
});

test('第二、三册：两种模式各二十局走完，存档原样读回；与第一册的指纹不同', () => {
  for (const book of [2, 3]) for (const mode of ['solo', 'duo']) for (let i = 0; i < 20; i++) {
    const g = playOut(mode, `${book}-${i}`, x => { if (i < 3) assert.deepEqual(G.unpack(G.pack(x)), x); });
    assert.equal(new Set(g.rounds.flatMap(r => r.topic.cards)).size, 36);
    assert.ok(g.topics.every(t => t.cards.every(c => Math.ceil(Number(c.slice(1)) / 36) === book)));
  }
  const d = JSON.parse(G.pack(start('solo', '2-1')));
  assert.notEqual(d.stamp, JSON.parse(G.pack(start('solo', 1))).stamp);
  assert.equal(G.unpack(JSON.stringify({ ...d, seed: '1' })), null, '换了册的存档作废');
});

test('存档被改坏、题库换过、内容不合规时一律作废', () => {
  let g = start('solo', 3);
  const cards = G.current(g).topic.cards;
  g = must(g, { type: 'toggle', card: cards[0] });
  g = must(g, { type: 'lock' });
  g = must(g, { type: 'point', card: cards[0] });
  const text = G.pack(g);
  const spoil = change => { const d = JSON.parse(text); change(d); return G.unpack(JSON.stringify(d)); };
  assert.ok(G.unpack(text));
  for (const bad of [null, '', '{}', 'x', text.slice(0, -5)]) assert.equal(G.unpack(bad), null);
  assert.equal(spoil(d => { d.stamp += 1; }), null);
  assert.equal(spoil(d => { d.mode = 'trio'; }), null);
  assert.equal(spoil(d => { d.stage = 'final'; }), null);
  assert.equal(spoil(d => { d.log[0].moves.push(cards[0]); }), null, '同一张图不能再入账');
  assert.equal(spoil(d => { d.log[0].sealed[0] = cards.slice(0, 7); }), null);
  assert.equal(spoil(d => { d.log[0].moves = []; d.draft = [cards[1]]; }), null);
  assert.equal(spoil(d => { d.log = []; }), null);
});

test('过期序号与错阶段的动作都被拒，局面不变', () => {
  let g = start('solo', 5);
  const card = G.current(g).topic.cards[0];
  for (const type of ['ai', 'skip', 'next', 'point', '乱写']) assert.equal(G.act(g, { type, card }).ok, false, type);
  assert.equal(G.act(g, { type: 'lock' }).reason, 'empty');
  g = must(g, { type: 'toggle', card });
  const old = g.seq;
  g = must(g, { type: 'lock' });
  const again = G.act(g, { type: 'lock' }, old);
  assert.deepEqual([again.ok, again.reason, again.game === g], [false, 'stale', true]);
  assert.equal(G.act(g, { type: 'ai' }).reason, 'turn', '不能替真人走');
  while (G.stage(g) === 'reveal') g = must(g, G.isHuman(g, G.actor(g)) ? { type: 'point', card } : { type: 'ai' });
  const seq = g.seq, total = G.totals(g);
  assert.deepEqual(G.totals(g), total, '反复结算不重复入账');
  g = must(g, { type: 'next' });
  assert.equal(G.act(g, { type: 'next' }, seq).reason, 'stale', '连点不会跳过一轮');
});

test('双人：甲锁定后桌面清空，乙看不到；对手勾选与真人怎么选无关', () => {
  let g = start('duo', 9);
  const { cards, rivals } = G.current(g).topic;
  assert.deepEqual(Object.keys(rivals), ['1', '3']);
  assert.equal(G.actor(g), 0);
  g = must(g, { type: 'toggle', card: cards[0] });
  g = must(g, { type: 'lock' });
  assert.deepEqual([G.actor(g), G.stage(g), G.current(g).desk.picks.length], [2, 'pick', 0]);
  g = must(g, { type: 'toggle', card: cards[1] });
  g = must(g, { type: 'lock' });
  const { round } = G.current(g);
  assert.deepEqual(round.picks, [[cards[0]], rivals[1], [cards[1]], rivals[3]]);
  assert.equal(G.stage(g), 'reveal');
});

test('跳到结算：真人都出局才行，结果与逐步旁观完全一样', () => {
  let compared = 0;
  for (const mode of ['solo', 'duo']) for (let seed = 0; seed < 60; seed++) {
    let done = false;
    playOut(mode, seed, g => {
      if (done || G.stage(g) !== 'reveal') return;
      const { round } = G.current(g);
      const free = G.humans(g).some(h => !round.fallen[h] && R.remaining(round, h).length);
      assert.equal(G.canSkip(g), !free);
      if (free) { assert.equal(G.act(g, { type: 'skip' }).ok, false); return; }
      let slow = g;
      while (G.stage(slow) === 'reveal') slow = must(slow, { type: 'ai' });
      assert.deepEqual(G.current(must(g, { type: 'skip' })), G.current(slow));
      done = true;
      compared++;
    });
  }
  assert.ok(compared > 40, `只比较了 ${compared} 局`);
});

test('抢先一次：只在轮到对手时、每局一回；指完由那名对手接着走；存取、战绩分开', () => {
  let used = 0;
  for (let seed = 0; seed < 60; seed++) {
    let g = G.create({ id: 'r', seed, rush: true });
    while (G.stage(g) !== 'final') {
      const at = G.stage(g), now = G.current(g), seat = G.actor(g);
      if (seed < 8) assert.deepEqual(G.unpack(G.pack(g)), g);
      if (at === 'pick') {
        assert.deepEqual(G.rushers(g), []);
        for (const card of now.topic.cards.slice(0, 3)) g = must(g, { type: 'toggle', card });
        g = must(g, { type: 'lock' });
      } else if (at === 'scored') g = must(g, { type: 'next' });
      else if (G.rushers(g).length) {
        assert.deepEqual(g.rushed, []);
        const card = now.round.picks[0].find(c => !now.round.revealed.includes(c));
        assert.equal(G.act(g, { type: 'rush', card: now.topic.cards[8] }).ok, false, '没选过的图不能抢');
        g = must(g, { type: 'rush', card });
        used++;
        const { round } = G.current(g), e = round.ledger.at(-1);
        assert.deepEqual([e.seat, e.card], [0, card]);
        if (round.picks[seat].some(c => !round.revealed.includes(c))) assert.equal(round.turn, seat, '还给被抢的对手');
        assert.deepEqual(G.rushers(g), []);
        assert.equal(G.act(g, { type: 'rush', card }).ok, false);
        /* 第 14 轮以前的存档把抢先记成一对数 */
        const old = JSON.parse(G.pack(g));
        old.rushed = old.rushed[0].slice(0, 2);
        assert.deepEqual(G.unpack(JSON.stringify(old)), g);
      } else g = must(g, seat === 0 ? { type: 'point', card: now.round.picks[0].find(c => !now.round.revealed.includes(c)) } : { type: 'ai' });
    }
    if (seed < 8) assert.deepEqual(G.unpack(G.pack(g)), g);
  }
  assert.equal(used, 60);
  for (const mode of ['solo', 'duo']) {
    const g = G.create({ id: 'x', seed: 1, mode }), old = { ...JSON.parse(G.pack(g)), rushed: null };
    assert.equal(g.rush, false);
    assert.deepEqual(G.unpack(JSON.stringify(old)), g);
  }
});

test('两人对战抢先一次：甲乙各一回，只能抢在机器前面；每图只入账一次；存取一致', () => {
  const used = [0, 0], both = [];
  for (let seed = 0; seed < 60; seed++) {
    let g = G.create({ id: 'r', seed, mode: 'duo', rush: true });
    while (G.stage(g) !== 'final') {
      const at = G.stage(g), now = G.current(g), seat = G.actor(g);
      assert.deepEqual(G.unpack(G.pack(g)), g);
      if (at === 'pick') {
        const from = seat ? 2 : 0;
        for (const card of now.topic.cards.slice(from, from + 4)) g = must(g, { type: 'toggle', card });
        g = must(g, { type: 'lock' });
        continue;
      }
      if (at === 'scored') { g = must(g, { type: 'next' }); continue; }
      const can = G.rushers(g), open = h => now.round.picks[h].find(c => !now.round.revealed.includes(c));
      if (G.isHuman(g, seat)) {
        assert.deepEqual(can, []);
        assert.equal(G.act(g, { type: 'rush', card: open(2 - seat), seat: 2 - seat }).ok, false, '不能抢在真人前面');
        g = must(g, { type: 'point', card: open(seat) });
      } else if (can.length) {
        if (can.length === 2) both.push(seed);
        const by = can.at(-1);
        assert.equal(G.act(g, { type: 'rush', card: open(by), seat }).ok, false, '机器不能抢');
        g = must(g, { type: 'rush', card: open(by), seat: by });
        used[by / 2]++;
        const { round } = G.current(g);
        assert.equal(round.ledger.at(-1).seat, by);
        assert.equal(new Set(round.revealed).size, round.ledger.length);
        if (round.picks[seat].some(c => !round.revealed.includes(c))) assert.equal(round.turn, seat, '还给被抢的对手');
        assert.ok(G.hasRushed(g, by) && !G.rushers(g).includes(by));
      } else g = must(g, { type: 'ai' });
    }
    assert.ok(g.rushed.length <= 2 && new Set(g.rushed.map(r => r[2])).size === g.rushed.length);
  }
  assert.ok(used.every(n => n > 50), used.join());
  assert.ok(both.length > 5, `${both.length} 次两人都能抢`);
});

test('主题局：单人双人都能走完，存档原样读回', () => {
  for (const seed of ['t1-3', 't2-3', 't3-3', 't4-3']) for (const mode of ['solo', 'duo']) {
    const game = playOut(mode, seed);
    assert.ok(game.over);
    assert.deepEqual(G.unpack(G.pack(game)), game);
  }
});
