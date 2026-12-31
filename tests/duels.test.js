/* 两人对战合起来看：还原选图、输赢与星数、只有两人想到的图、写名字与席位、备份。 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { playDuel } = require('../tools/balance.js');
for (const f of ['pair', 'daily', 'pack', 'record', 'duels', 'lean']) require(`../js/${f}.js`);
const { XZRecord: B, XZDuels: D, XZGame: G, XZPair: P } = globalThis;

const T0 = Date.UTC(2026, 11, 31), at = i => (T0 + i * 36e5 * 5).toString(36);
const SEEDS = ['27', '1c-3', '2c-4', '3c-5', 't1e-6', 't2d-7', '2d-8', '3d-9', 't3f-10', 't4f-11', '1e-12', '3e-13', 't1g-14', 't2g-15'];
const played = () => SEEDS.map((seed, i) => ({ ...playDuel(seed, { level: ['easy', 'normal', 'hard'][i % 3], rush: i % 2 > 0, key: i }), id: at(i) }));
const filed = (games, seatOf = i => i % 2) => games.reduce((b, g, i) => B.add(b, g, '小雨', seatOf(i)).book, B.empty());
const duels = (b, who = '小雨') => B.mates(b).find(m => m.who === who)?.duels || [];
const total = (g, h) => G.totals(g).find(r => r.seat === h).total;

test('从战绩还原两人选图与对手勾选；存取、备份、合并后不变', () => {
  const games = played(), book = filed(games);
  for (const b of [book, B.read(JSON.stringify(book)), B.restore(B.backup(book)), B.merge(B.empty(), book).book]) {
    assert.deepEqual(b.games, book.games);
    duels(b).forEach((e, i) => {
      assert.equal(e.me, i % 2);
      D.rounds(e).forEach((r, k) => {
        const { topic, round } = games[i].rounds[k];
        assert.equal(r.word, topic.word);
        [0, 2].forEach((h, s) => assert.deepEqual(r.picks[s].slice().sort(), round.picks[h].slice().sort()));
        [1, 3].forEach((h, s) => assert.deepEqual(r.bots[s], round.picks[h]));
      });
    });
  }
});

test('输赢、星数、想到一处的张数与逐局清点一致，换席位就对调', () => {
  const games = played();
  for (const flip of [0, 1]) {
    const sum = D.read(duels(filed(games, i => (i + flip) % 2))), of = (g, i, mine) => total(g, ((i + flip) % 2 === 0) === mine ? 0 : 2);
    assert.equal(sum.count, games.length);
    const gaps = games.map((g, i) => of(g, i, true) - of(g, i, false));
    assert.deepEqual([...sum.wins, sum.ties], [gaps.filter(x => x > 0).length, gaps.filter(x => x < 0).length, gaps.filter(x => !x).length]);
    assert.deepEqual(sum.stars, [true, false].map(m => games.reduce((n, g, i) => n + of(g, i, m), 0)));
    const pairs = games.map(g => G.rapport(g, 0, 2));
    assert.equal(sum.both, pairs.reduce((n, p) => n + p.shared.length, 0));
    assert.deepEqual(sum.only.map(x => x.card).sort(), pairs.flatMap(p => p.only).sort());
    assert.deepEqual(sum.rounds.map(r => r.length), [SEEDS.length * 4, SEEDS.length * 4]);
  }
});

test('没说席位的、以前走完的不算在内；没写名字的对战不进两人图鉴', () => {
  const games = played().slice(0, 3);
  let book = filed(games, () => null);
  assert.deepEqual([D.read(duels(book)).count, D.read(duels(book)).unseated], [0, 3]);
  book = B.seat(book, book.games[0].key, 1);
  book.games.push({ key: 'duo|normal|5', kind: 'duo', score: 9, won: 1, who: '小雨' });
  const { count, unseated, unknown } = D.read(duels(B.read(JSON.stringify(book))));
  assert.deepEqual([count, unseated, unknown], [1, 2, 1]);
  const bare = B.add(B.empty(), games[0]).book;
  assert.deepEqual(B.mates(bare), []);
  assert.deepEqual(B.restore(B.backup(bare)).games, bare.games);
  /* 给没写名字的默契局起名，不会把没写名字的对战也算到这个人头上 */
  assert.equal(B.rename(bare, '', '小雨').games[0].who, undefined);
  assert.equal(duels(B.rename(book, '小雨', '阿青'), '阿青').length, 4);
  assert.equal(B.rename(book, '小雨', '').games[0].me, undefined, '清掉名字，席位也无从说起');
});

test('接着玩沿用上一局的名字和席位，默契与对战互相沿用；同题重玩认不成同一局', () => {
  const [a, b] = played();
  const book = B.add(B.empty(), a, '小雨', 1).book, soon = { ...b, id: (T0 + 36e5).toString(36) };
  assert.deepEqual([B.before(book, soon).who, B.before(book, soon).me], ['小雨', 1]);
  assert.equal(B.before(book, { ...P.create({ id: soon.id, seed: '9' }) }).who, '小雨');
  assert.equal(B.before(book, b), null, '隔了五小时就不猜');
  assert.equal(B.find(book, a).who, '小雨');
  const again = playDuel('27', { level: 'easy', rush: false, key: 'x' });
  assert.equal(B.find(book, again), null);
  assert.equal(B.add(book, again, '阿青').counted, false);
});

test('写坏的记录只留分数，不出错', () => {
  const book = filed(played().slice(0, 1)), change = f => { const d = JSON.parse(JSON.stringify(book)); f(d.games[0]); return B.read(JSON.stringify(d)); };
  for (const f of [g => { g.p[0] = ['012']; }, g => { g.p[1][0] = '10'; }, g => { g.p = 'x'; }, g => { g.each[0][0]++; }, g => { g.won = 3; }, g => { delete g.at; }, g => { g.at = '<b>'; }, g => { g.each = null; }, g => { g.p[2][1] = ''; }]) {
    const b = change(f), [g] = b.games;
    assert.ok(g.p === undefined && g.each === undefined && Number.isFinite(g.score) && g.who === '小雨', JSON.stringify(g));
    assert.equal(D.read(duels(b)).unknown, 1);
    assert.deepEqual(B.restore(B.backup(b)), b);
  }
});

test('五百局对战的备份不到两万字', () => {
  let book = B.empty();
  const g = playDuel('1c-1', {});
  const [made] = B.add(B.empty(), { ...g, id: at(0) }, '小雨', 0).book.games;
  for (let i = 0; i < 500; i++) book.games.push({ ...made, key: `duo|normal|1c-${i * 8e6}`, at: at(i) });
  const text = B.backup(book);
  assert.deepEqual(B.restore(text).games, book.games);
  assert.ok(text.length < 20000, `${text.length}`);
});
