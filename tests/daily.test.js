/* 每日一题与备份：排班、日期、成绩文字、连续天数、合并。 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { playOut, PLAYERS } = require('../tools/balance.js');
for (const f of ['pair', 'daily', 'pack', 'record']) require(`../js/${f}.js`);
const { XZDaily: D, XZDeal, XZGame: G, XZRecord: B, XZRules: R } = globalThis;

const FIRST = 'd20261230';
const days = n => Array.from({ length: n }, (_, i) => D.shift(FIRST, i));
/* 某天开始做、走完一局 */
function play(seed, began = seed, who = '看得粗 4 张') {
  const at = new Date(Number(began.slice(1, 5)), began.slice(5, 7) - 1, Number(began.slice(7, 9)), 12);
  return { ...playOut(seed, PLAYERS[who]), id: at.getTime().toString(36) };
}

test('日期种子：第几期、跨月跨年闰日、乱写的不认', () => {
  assert.deepEqual([D.no(FIRST), D.no('d20261231'), D.no('d20270101'), D.no('d20280229')], [1, 2, 3, 427]);
  for (const bad of ['d20261229', 'd20270229', 'd20271301', 'd20270100', 'd2027011', '20270101', 'd202701011', 'x', '', undefined, 27]) assert.equal(D.no(bad), null, String(bad));
  assert.equal(D.shift('d20270301', -1), 'd20270228');
  assert.equal(D.shift(FIRST, -1), null);
  assert.equal(D.seedOf(new Date(2027, 0, 5, 23, 59)), 'd20270105');
  assert.equal(D.seedOf(new Date(2020, 0, 5)), FIRST, '手机日历错得离谱时给第 1 期');
  assert.equal(D.label('d20270105'), '1月5日');
});

test('一年的题：每天合格可重现，连着三天不重图，连着九天不重词', () => {
  const all = days(365).map(seed => ({ seed, topics: XZDeal.plan(seed) }));
  for (const [i, { seed, topics }] of all.entries()) {
    assert.deepEqual(XZDeal.plan(seed), topics);
    assert.equal(XZDeal.bookOf(seed), D.no(seed) % 3);
    assert.ok(topics.every(t => XZDeal.suits(Object.values(t.rivals))));
    const near = all.slice(Math.max(0, i - 8), i + 1);
    assert.equal(new Set(near.flatMap(d => d.topics.map(t => t.word))).size, near.length * 4, seed);
    assert.equal(new Set(near.slice(-3).flatMap(d => d.topics.flatMap(t => t.cards))).size, Math.min(3, near.length) * 36, seed);
  }
  const routes = new Set(all.slice(0, 36).map(d => d.topics.map(t => t.word + t.cards.slice().sort()).sort().join()));
  assert.ok(routes.size > 30, `三十六天里有 ${routes.size} 条不同路线`);
});

test('头两期已经有人做过，题目不变；第 3 期起用调平后的路线，第 5 期第三册带增页，第 6 期起三册都带，第 7 期起后两册用第二批增页，第 8 期起用调匀的路线', () => {
  const [a, b] = days(2);
  assert.equal(XZDeal.chance(JSON.stringify([XZDeal.plan(a), XZDeal.plan(b)])), 0.6378166584763676);
  assert.equal(XZDeal.stampOf(a, 2), XZDeal.stampOf('2-1', 2));
  for (const seed of days(40).slice(2)) assert.equal(XZDeal.stampOf(seed, 2), XZDeal.stampOf((D.no(seed) < 6 ? ['1b-1', '2b-1', '3b-1'] : D.no(seed) < 7 ? ['1c-1', '2c-1', '3c-1'] : D.no(seed) < 8 ? ['1c-1', '2d-1', '3d-1'] : ['1e-1', '2e-1', '3e-1'])[D.no(seed) % 3], 2), seed);
  assert.equal(D.no('d20270104'), 6);
  assert.equal(D.no('d20270106'), 8);
});

test('只有标准难度的单人局才算每日一题；存档能原样读回', () => {
  const g = G.create({ id: 'a', seed: FIRST });
  assert.equal(D.is(g), true);
  assert.deepEqual(G.unpack(G.pack(g)), g);
  for (const o of [{ level: 'hard' }, { mode: 'duo' }, { rush: true }, { seed: '27' }]) assert.equal(D.is(G.create({ id: 'a', seed: FIRST, ...o })), false);
});

test('成绩与流水一致；文字里没有词、图和对手的名字', () => {
  for (const [i, seed] of days(40).entries()) {
    const g = play(seed, seed, Object.keys(PLAYERS)[i % 7]), r = D.report(g);
    assert.equal(r.score, r.each.reduce((a, b) => a + b));
    g.rounds.forEach(({ round }, n) => {
      assert.equal(r.marks[n].length, round.picks[0].length);
      const { total, penalty } = { penalty: 0, ...R.scores(round)[0] };
      assert.equal([...r.marks[n]].reduce((a, b) => a + Number(b), 0) - penalty, total);
      assert.equal(r.each[n], total);
    });
    const text = D.text(r, 'http://x/?day=1');
    for (const t of g.topics) { assert.ok(!text.includes(t.word)); for (const c of t.cards) assert.ok(!text.includes(c)); }
    assert.doesNotMatch(text, /阿陶|小满|老顾/);
    assert.equal(text.split('\n').length, 8);
  }
});

test('只记第一次；隔天才开始算补做，跨零点走完不算；连续天数从今天或昨天往回数', () => {
  let book = B.empty();
  const add = (seed, began, who) => { const r = B.add(book, play(seed, began, who)); book = r.book; return r.counted; };
  const [a, b, c, d, e] = days(5);
  assert.equal(add(a), true);
  const score = book.games[0].score;
  assert.equal(add(a, a, '看得准 4 张'), false);
  assert.equal(book.games[0].score, score);
  add(b); add(c, d); add(d);
  assert.equal(book.games[2].late, true);
  assert.equal(book.games[3].late, undefined);
  const streak = today => D.history(book.games, today).streak;
  assert.deepEqual([streak(b), streak(c), streak(d), streak(e), streak(D.shift(e, 1))], [2, 2, 1, 1, 0], '补做的第三天不接上连续');
  assert.deepEqual(B.read(JSON.stringify(book)), book);
  assert.match(B.summary(book)[0].text, /得第一 \d 次，最高 \d+ 星/);
  assert.equal(B.summary(book)[0].count, 4);
  assert.ok(!B.summary(book).some(r => /标准/.test(r.name)), '不混进平常的单人战绩');
});

test('坏的每日成绩读不进来', () => {
  const [g] = B.add(B.empty(), play(FIRST)).book.games;
  for (const bad of [{ day: 'd20261229' }, { day: 3 }, { rank: 5 }, { each: [1, 2] }, { each: [1, 2, 3, '<b>'] }, { marks: ['3', '2', '0', '<i>'] }, { marks: null }])
    assert.equal(B.read(JSON.stringify({ games: [{ ...g, ...bad }] })).games.length, 0, JSON.stringify(bad));
});

test('备份：原样还原；夹在别的话里、被折行也行；少字改字都不认', () => {
  let book = B.empty();
  for (const seed of [...days(4), '2-5', '3-9', '27']) book = B.add(book, play(seed)).book;
  const text = B.backup(book);
  assert.deepEqual(B.restore(text), book);
  assert.deepEqual(B.restore(`我的备份：\n${text.replace(/(.{40})/g, '$1\n')}。收好`), book);
  assert.deepEqual(B.restore(B.backup(B.empty())), B.empty());
  for (let i = 0; i < text.length; i += 7) {
    assert.equal(B.restore(text.slice(0, i) + text.slice(i + 1)), null, `少了第 ${i} 个字`);
    assert.equal(B.restore(text.slice(0, i) + (text[i] === 'k' ? 'j' : 'k') + text.slice(i + 1)), null, `改了第 ${i} 个字`);
  }
  for (const junk of ['', 'XZ1', '你好', '{}', null]) assert.equal(B.restore(junk), null);
});

test('合并：两边都保留，重复的以本机为准，合并两次不变；满员时不挤掉本机的', () => {
  let a = B.empty(), b = B.empty();
  for (const s of ['1', '2', '3']) a = B.add(a, play(s)).book;
  for (const s of ['3', '4', '2-4']) b = B.add(b, play(s, FIRST, '看得准 4 张')).book;
  const r = B.merge(a, b);
  assert.equal(r.games, 2);
  assert.equal(r.book.games.length, 5);
  assert.deepEqual(r.book.games.find(g => g.key.endsWith('|3')), a.games[2]);
  for (const from of [a, b]) for (const [c, words] of Object.entries(from.album)) assert.ok(words.every(w => r.book.album[c].includes(w)));
  assert.equal(r.cards, Object.keys(r.book.album).length - Object.keys(a.album).length);
  const again = B.merge(r.book, b);
  assert.deepEqual([again.book, again.games, again.cards], [r.book, 0, 0]);
  const full = { games: Array.from({ length: 500 }, (_, i) => ({ ...a.games[0], key: `k${i}` })), album: {} };
  assert.deepEqual([B.merge(full, b).book.games, B.merge(full, b).games], [full.games, 0]);
});
