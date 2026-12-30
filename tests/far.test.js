'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'features', 'data', 'ai', 'deal', 'game', 'pair', 'daily', 'pack', 'record']) require(`../js/${f}.js`);
const { XZPair: P, XZGame: G, XZAI, XZRecord: B } = globalThis;

const must = (g, a, rule = P) => { const r = rule.act(g, a); assert.ok(r.ok, `${JSON.stringify(a)}：${r.reason}`); return r.game; };
const roller = key => { let n = 0; return k => Math.floor(XZAI.chance(key, n++) * k); };
const same = g => assert.deepEqual(P.unpack(P.pack(g)), g);
function pickFour(g, roll) {
  const t = P.current(g);
  while (P.current(g).desk.picks.length < 4) g = must(g, { type: 'toggle', card: t.topic.cards.filter(c => !P.current(g).desk.picks.includes(c))[roll(9 - P.current(g).desk.picks.length)] });
  return must(g, { type: 'lock', bet: P.current(g).desk.picks[roll(4)] });
}
function host(seed, roll, check) {
  let g = P.create({ id: 'h', seed, far: { me: 0 } });
  while (P.stage(g) !== 'sent') { check?.(g); g = pickFour(g, roll); }
  check?.(g);
  return g;
}
function finish(g, roll, check) {
  while (P.stage(g) !== 'final') {
    check?.(g);
    const at = P.stage(g);
    g = at === 'pick' ? pickFour(g, roll) : must(g, { type: at === 'scored' ? 'next' : roll(3) ? 'flip' : 'skip' });
  }
  check?.(g);
  return g;
}
const hand = (g, s) => g.rounds.map(t => ({ picks: [...t.sealed[s].picks].sort(), bet: t.sealed[s].bet }));

test('二百局：邀请与回信一字不差地还原两人的选图，两边总分相同，每个状态能存取', () => {
  for (let i = 0; i < 200; i++) {
    const seed = i % 2 ? `2-${i}` : String(i * 7919), roll = roller(`far${i}`), check = i < 8 ? same : null;
    const a = host(seed, roll, check), invite = P.letter(a);
    assert.match(invite, /^[\w-]+\.[0-9a-z]{1,7}\.[0-9a-z]{4}$/);
    const b = finish(P.create({ id: 'g', seed: 'x', far: { me: 1, code: invite } }), roll, check);
    assert.equal(b.seed, seed);
    assert.deepEqual(b.topics, a.topics);
    assert.deepEqual(hand(b, 0), hand(a, 0));
    const reply = P.letter(b);
    const c = finish(P.create({ id: 'v', far: { me: 0, code: reply } }), roll, check);
    assert.equal(c.rounds.every((t, n) => n || t.sealed[1]), true);
    assert.deepEqual([hand(c, 0), hand(c, 1)], [hand(b, 0), hand(b, 1)]);
    assert.equal(P.total(c), P.total(b));
    assert.equal(P.letter(c), reply);
  }
});

test('选到头尾两种极端组合也能还原', () => {
  for (const at of [[0, 1, 2, 3, 0], [5, 6, 7, 8, 3]]) {
    let g = P.create({ id: 'e', seed: '3', far: { me: 0 } });
    while (P.stage(g) !== 'sent') {
      const { cards } = P.current(g).topic;
      for (const k of at.slice(0, 4)) g = must(g, { type: 'toggle', card: cards[k] });
      g = must(g, { type: 'lock', bet: cards[at[at[4]]] });
    }
    assert.deepEqual(P.decode(P.letter(g)).hands[0].map(r => ({ picks: [...r.picks].sort(), bet: r.bet })), hand(g, 0));
  }
});

test('链接少一截、改一个字都打不开；没选完没有链接', () => {
  const code = P.letter(host('2-77', roller('x')));
  for (let i = 0; i < code.length; i++) {
    assert.equal(P.decode(code.slice(0, i)), null);
    assert.equal(P.decode(code.slice(0, i) + (code[i] === '1' ? '2' : '1') + code.slice(i + 1)), null, `第 ${i} 位`);
  }
  for (const bad of ['', '...', 'a.b', '<b>.1.1', `${code}.`, `${code}0`]) assert.equal(P.decode(bad), null);
  assert.throws(() => P.create({ id: 'z', far: { me: 1, code: 'bad' } }));
  assert.equal(P.letter(P.create({ id: 'z', seed: '1', far: { me: 0 } })), null);
});

test('异地时：出题的甲不能揭图；乙锁定后马上能揭；别人那席不能代选', () => {
  const roll = roller('y'), a = host('9', roll);
  assert.equal(P.act(a, { type: 'flip' }).reason, 'stage');
  assert.equal(P.act(a, { type: 'next' }).reason, 'stage');
  assert.equal(P.actor(a), null);
  let b = P.create({ id: 'g', far: { me: 1, code: P.letter(a) } });
  assert.equal(P.actor(b), 1);
  assert.deepEqual(P.open(P.current(b)), [], '揭晓前不给出甲的选图');
  b = pickFour(b, roll);
  assert.equal(P.stage(b), 'reveal');
  const text = P.pack(b), edit = f => { const d = JSON.parse(text); f(d); return P.unpack(JSON.stringify(d)); };
  assert.ok(edit(() => {}));
  assert.equal(edit(d => { d.far.code = '1.2.3'; }), null);
  assert.equal(edit(d => { d.far.me = 7; }), null);
});

test('战绩：三种玩法各记一笔，图鉴只收对上的图，同一题不重复记', () => {
  let book = B.empty();
  const roll = roller('book'), pair = finish(P.create({ id: 'p', seed: '5' }), roll);
  let r = B.add(book, pair);
  const both = pair.rounds.flatMap(t => t.sealed[0].picks.filter(c => t.sealed[1].picks.includes(c)));
  assert.deepEqual([...r.fresh].sort(), both.sort());
  assert.equal(r.counted, true);
  book = r.book;
  r = B.add(book, pair);
  assert.equal(r.counted, false);
  assert.equal(r.book, book);
  for (const mode of ['solo', 'duo']) {
    let g = G.create({ id: mode, seed: '6', mode });
    while (G.stage(g) !== 'final') {
      const at = G.stage(g), t = G.current(g), s = G.actor(g);
      if (at === 'pick') {
        for (const card of t.topic.cards.slice(0, 4)) g = must(g, { type: 'toggle', card }, G);
        g = must(g, { type: 'lock' }, G);
      } else if (at === 'scored') g = must(g, { type: 'next' }, G);
      else g = must(g, G.isHuman(g, s) ? { type: 'point', card: globalThis.XZRules.remaining(t.round, s)[0] } : { type: 'ai' }, G);
    }
    const before = Object.keys(book.album).length;
    r = B.add(book, g);
    assert.equal(Object.keys(r.book.album).length, before + r.fresh.length);
    if (mode === 'solo') {
      const mine = g.rounds.flatMap(t => t.round.ledger.filter(e => e.gains[0] > 0).map(e => e.card));
      assert.ok(mine.length && mine.every(c => r.book.album[c]));
    } else for (const t of g.rounds) for (const c of t.topic.cards.slice(0, 4)) assert.ok(r.book.album[c].includes(t.topic.word));
    book = r.book;
  }
  assert.deepEqual(B.summary(book).map(x => [x.name, x.count]), [['一个人玩，标准', 1], ['两人对战', 1], ['两人默契', 1]]);
  assert.deepEqual(B.read(JSON.stringify(book)), book);
});

test('战绩存坏了：只留认得的部分', () => {
  for (const bad of [null, '', '{', '[]', '3', 'null', '{"games":{},"album":[]}']) assert.deepEqual(B.read(bad), B.empty());
  const got = B.read(JSON.stringify({ games: [null, { key: 'a', kind: 'solo', level: 'toString', score: 1 }, { key: 'b', kind: 'far', score: 9 }], album: { p01: ['归途', '<b>'], zz: ['归途'], p02: 'x' } }));
  assert.equal(got.games.length, 1);
  assert.deepEqual(got.album, { p01: ['归途'] });
});
