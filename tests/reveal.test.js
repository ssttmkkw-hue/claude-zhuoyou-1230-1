'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'scenes', 'data', 'ai']) require(`../js/${f}.js`);
const { MAX_PICKS, sealRound, pointCard, scores, standings, seatView } = globalThis.XZRules;
const { choosePoint } = globalThis.XZAI;
const CARDS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
const seal = (picks, first = 0) => sealRound({ word: '题', cards: CARDS, picks, first });
const go = (r, ...moves) => moves.reduce((s, [seat, card]) => {
  const x = pointCard(s, seat, card);
  assert.ok(x.ok, `${seat} 指 ${card}：${x.reason}`);
  return x.state;
}, r);
const totals = r => scores(r).map(s => s.total);
const [甲, 乙, 丙, 丁] = [0, 1, 2, 3];
const FIXED = [[1, 2, 3], [1, 2], [2], [4]];

test('设计稿固定局面：3、5、2、0，每一项来源可查', () => {
  let r = seal(FIXED);
  assert.equal(r.dark, 甲);
  r = go(r, [甲, 1]);
  assert.deepEqual(r.ledger[0].gains, [3, 3, 0, 0]);
  r = go(r, [乙, 2]);
  assert.deepEqual(r.ledger[1].gains, [2, 2, 2, 0]);
  assert.deepEqual([r.passed, r.turn], [[丙], 丁]);
  r = go(r, [丁, 4]);
  assert.deepEqual([r.fallen[丁], r.turn], [true, 甲]);
  r = go(r, [甲, 3]);
  assert.equal(r.phase, 'done');
  assert.equal(r.turn, null);
  assert.deepEqual(totals(r), [3, 5, 2, 0]);
  const s = scores(r);
  assert.deepEqual([s[甲].got, s[甲].penalty], [[3, 2], 2]);
  assert.deepEqual(standings(r).map(x => [x.seat, x.rank]), [[乙, 1], [甲, 2], [丙, 3], [丁, 4]]);
});

test('甲先坠落：暗选仍算人数，乙得 3，甲得零', () => {
  let r = go(seal(FIXED), [甲, 3], [乙, 1]);
  assert.deepEqual(r.ledger[1].who, [甲, 乙]);
  assert.deepEqual(r.ledger[1].gains, [0, 3, 0, 0]);
  r = go(r, [丙, 2], [丁, 4]);
  assert.deepEqual(r.ledger[2].gains, [0, 2, 2, 0]);
  assert.equal(r.phase, 'done');
  assert.deepEqual(totals(r), [0, 5, 2, 0]);
});

test('并列最多没有黑暗，坠落也不扣', () => {
  const r = go(seal([[1, 3], [1, 2], [5], [6]]), [甲, 1], [乙, 2], [丙, 5], [丁, 6], [甲, 3]);
  assert.equal(r.dark, null);
  assert.deepEqual(totals(r), [3, 3, 0, 0]);
});

test('独自最多但全中，不扣', () => {
  const r = go(seal([[1, 2, 3], [1, 2], [3], [3]]), [甲, 1], [乙, 2], [丙, 3]);
  assert.equal(r.phase, 'done');
  assert.equal(r.dark, 甲);
  assert.deepEqual(totals(r), [8, 6, 2, 2]);
});

test('四人都选仍各得 2；同分共享名次', () => {
  const r = go(seal([[1], [1], [1], [1]]), [甲, 1]);
  assert.deepEqual(totals(r), [2, 2, 2, 2]);
  assert.deepEqual(standings(r).map(x => x.rank), [1, 1, 1, 1]);
});

test('首位指图的人可以是任意席，按顺序绕回', () => {
  const r = go(seal([[1, 2], [1, 2], [3, 1], [3]], 丁), [丁, 3]);
  assert.equal(r.turn, 甲);
});

test('非法操作原样退回', () => {
  const r = seal(FIXED);
  const no = (s, reason, ...args) => {
    const x = pointCard(s, ...args);
    assert.deepEqual([x.ok, x.reason, x.state], [false, reason, s]);
  };
  no(r, 'turn', 乙, 1);
  no(r, 'unpicked', 甲, 4);
  no(r, 'unpicked', 甲, 99);
  const after = go(r, [甲, 1]);
  assert.equal(r.ledger.length, 0, '旧状态不变');
  no(after, 'stale', 甲, 1, 0);
  no(after, 'revealed', 乙, 1);
  const done = go(after, [乙, 2], [丁, 4], [甲, 3]);
  no(done, 'over', 甲, 3);
  for (const bad of [[], [1, 1], [99], [1, 2, 3, 4, 5, 6, 7]]) assert.throws(() => seal([bad, [1], [1], [1]]));
  assert.throws(() => seal([[1], [1], [1]]));
});

/* 与实现无关的对账：直接从原始勾选和指图顺序重算 */
function audit(picks, r) {
  const down = new Set(), stars = [0, 0, 0, 0], hits = [0, 0, 0, 0];
  for (const { seat, card } of r.ledger) {
    const who = [0, 1, 2, 3].filter(s => picks[s].includes(card));
    if (who.length === 1) { down.add(seat); continue; }
    for (const s of who) if (!down.has(s)) { stars[s] += who.length === 2 ? 3 : 2; hits[s]++; }
  }
  const n = picks.map(p => p.length), top = Math.max(...n);
  if (n.filter(x => x === top).length === 1 && down.has(n.indexOf(top))) stars[n.indexOf(top)] -= hits[n.indexOf(top)];
  return stars;
}

test('两千局随机盘面：都能结束，每图只揭一次，分数与独立重算一致', () => {
  let seed = 7;
  const rnd = n => (seed = (seed * 48271) % 2147483647) % n;
  for (let g = 0; g < 2000; g++) {
    const picks = [0, 1, 2, 3].map(() => {
      const bag = CARDS.slice();
      return Array.from({ length: 1 + rnd(6) }, () => bag.splice(rnd(bag.length), 1)[0]);
    });
    let r = seal(picks, rnd(4)), steps = 0;
    while (r.phase !== 'done') {
      r = go(r, [r.turn, choosePoint(seatView(r, r.turn))]);
      assert.ok(++steps <= 9);
    }
    assert.equal(new Set(r.revealed).size, r.ledger.length);
    assert.deepEqual(totals(r), audit(picks, r));
    for (const s of [0, 1, 2, 3]) assert.ok(r.fallen[s] || picks[s].every(c => r.revealed.includes(c)));
  }
});

test('对手的副本不含别人的暗选，换掉别人没揭开的图，决定不变', () => {
  const a = go(seal([[1, 5, 6], [2, 1, 7], [2], [4]]), [甲, 1]);
  const b = go(seal([[1, 8, 9], [2, 1, 7], [3], [7]]), [甲, 1]);
  assert.deepEqual(seatView(a, 乙), seatView(b, 乙));
  assert.equal(choosePoint(seatView(a, 乙)), choosePoint(seatView(b, 乙)));
  assert.equal('picks' in seatView(a, 乙), false);
  const v = seatView(a, 乙);
  v.mine.pop(); v.revealed.push(9);
  assert.deepEqual([a.picks[乙], a.revealed], [[2, 1, 7], [1]], '改副本不影响裁判');
});

test('预设对手：勾选合规，至少两席有交集，三席不全同', () => {
  for (const t of globalThis.XZTopics) {
    assert.equal(t.rivals.length, 3);
    for (const p of t.rivals) {
      assert.ok(p.length >= 1 && p.length <= MAX_PICKS && new Set(p).size === p.length);
      assert.ok(p.every(c => t.cards.includes(c)));
    }
    const all = t.rivals.flat();
    assert.ok(new Set(all).size < all.length);
    assert.ok(new Set(t.rivals.map(p => p.slice().sort().join())).size > 1);
  }
});
