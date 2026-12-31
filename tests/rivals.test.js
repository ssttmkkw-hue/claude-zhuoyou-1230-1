/* 单人局合起来看：还原选图、与三位对手想到一处的张数、各类词得星、最合拍的说得准不准。 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { career, closest } = require('../tools/rivals.js');
const { LEANERS } = require('../tools/pairs.js');
const { playOut, PLAYERS } = require('../tools/balance.js');
const { XZRecord: B, XZRivals: V, XZGame: G, XZAI, XZThemes } = globalThis;

const SEEDS = ['27', '1c-3', '2c-4', '3c-5', 't1e-6', 't2d-7', 't3d-8', 't4d-9', 'd20270108', '1e-10', '2e-11', 't1g-12', 't3g-13'];
const played = () => SEEDS.flatMap((seed, i) => (seed[0] === 'd' ? ['normal'] : ['easy', 'normal', 'hard']).map(level =>
  playOut(seed, PLAYERS[Object.keys(PLAYERS)[i % 7]], { level })));

test('从战绩还原的选图、对手勾选、得星，与牌局本身一致；存取、备份后不变', () => {
  const games = played();
  let book = B.empty();
  for (const g of games) book = B.add(book, g).book;
  assert.equal(book.games.length, games.length);
  for (const b of [book, B.read(JSON.stringify(book)), B.restore(B.backup(book)), B.merge(B.empty(), book).book]) {
    assert.deepEqual(b.games, book.games);
    b.games.forEach((e, i) => {
      const list = V.rounds(e), mine = G.totals(games[i]).find(r => r.seat === 0);
      list.forEach((r, k) => {
        const { topic, round } = games[i].rounds[k];
        assert.equal(r.word, topic.word);
        assert.deepEqual(r.cards, topic.cards);
        assert.deepEqual(r.picks.slice().sort(), round.picks[0].slice().sort());
        assert.deepEqual(r.rivals, topic.rivals);
        assert.equal(r.net, mine.each[k]);
      });
    });
  }
});

test('合起来的数与逐局清点一致；按主题只算那九个词', () => {
  const games = played();
  let book = B.empty();
  for (const g of games) book = B.add(book, g).book;
  for (const theme of [null, ...XZThemes]) {
    const sum = V.read(book, theme?.words), mine = games.flatMap(g => g.rounds.map((t, k) => ({ g, t, k }))).filter(x => !theme || theme.words.includes(x.t.topic.word));
    assert.equal(sum.rounds.length, mine.length);
    for (const b of sum.bots) {
      const shared = mine.flatMap(({ t }) => t.round.picks[0].filter(c => t.round.picks[b.seat].includes(c)).map(c => ({ t, c })));
      assert.equal(b.same, shared.length);
      assert.equal(b.only.length, shared.filter(({ t, c }) => t.round.picks.filter(p => p.includes(c)).length === 2).length);
      assert.equal(b.soft, mine.reduce((n, { g, t }) => n + t.round.picks[b.seat].filter(c => XZAI.quirky(t.topic.word, c, b.seat, t.round.picks[b.seat], g.level)).length, 0));
      assert.ok(Math.abs(b.luck - mine.reduce((n, { t }) => n + t.round.picks[0].length * t.round.picks[b.seat].length / 9, 0)) < 1e-9);
    }
    assert.equal(sum.stars.reduce((n, s) => n + s.rounds, 0), mine.length);
    const net = mine.reduce((n, { g, k }) => n + G.totals(g).find(r => r.seat === 0).each[k], 0);
    assert.ok(Math.abs(sum.stars.reduce((n, s) => n + s.rounds * s.mean, 0) - net) < 1e-9);
  }
});

test('没记选图的旧局、对战和默契都不算；种子认不得也不出错；局数多时只看最近的', () => {
  const book = career(LEANERS['乱选'], 3), { count } = V.read(book);
  assert.equal(count, 3);
  const mixed = { ...book, games: [{ key: 'solo|easy|1', kind: 'solo', level: 'easy', score: 3, won: 0 }, { key: 'duo|normal|2', kind: 'duo', score: 9, won: 1 }, { key: 'pair|normal|3', kind: 'pair', score: 9 }, ...book.games] };
  const sum = V.read(mixed);
  assert.deepEqual([sum.count, sum.unknown], [3, 1]);
  assert.deepEqual(sum.bots, V.read(book).bots);
  assert.deepEqual(V.read(B.empty()), { ...V.read(B.empty()), count: 0, unknown: 0, picks: 0, stars: [], closest: null });
  const odd = B.read(JSON.stringify({ games: [{ ...book.games[0], key: 'solo|normal' }] }));
  assert.ok(V.read(odd).count <= 1);
  const many = career(LEANERS['乱选'], V.LOOK + 5);
  assert.equal(V.read(many).count, V.LOOK);
  assert.deepEqual(V.read(many).rounds, V.read({ games: many.games.slice(-V.LOOK) }).rounds);
});

test('最合拍的：看法像谁就说谁，乱选的多半不下结论，不到两局不说', () => {
  for (const [name, seat, least] of [['只认物件，杂念五成', 1, .55], ['只认感觉，杂念五成', 2, .9], ['只认摆法，杂念五成', 3, .9]]) {
    const got = closest(LEANERS[name], 60, 5);
    assert.ok(got[seat] > least, `${name} ${got}`);
    assert.equal(V.read(career(LEANERS[name], 1)).closest, null);
  }
  assert.ok(closest(LEANERS['乱选'], 100, 5)[0] > .8);
});
