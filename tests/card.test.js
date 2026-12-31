'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
for (const f of ['rules', 'scenes', 'scenes2', 'scenes3', 'scenes4', 'scenes5', 'scenes6', 'scenes7', 'features', 'data', 'ai', 'deal', 'game', 'pair', 'daily', 'pack', 'record', 'qr', 'card']) require(`../js/${f}.js`);
const { XZPair: P, XZRecord: B, XZQR, XZCard, XZThemes } = globalThis;

const T0 = Date.UTC(2026, 11, 31, 3);
const idAt = hours => (T0 + hours * 36e5).toString(36);
/* overlap：每轮重合几张；keep：没全中的轮次收下一张聊来的 */
function play(seed, overlap, { id = idAt(0), keep = false } = {}) {
  let g = P.create({ id, seed });
  const go = a => { const r = P.act(g, a); assert.ok(r.ok, r.reason); g = r.game; };
  for (const n of overlap) {
    for (let k = 0; k < 2; k++) {
      const s = P.actor(g), { cards } = P.current(g).topic, at = [0, 1, 2, 3].map(i => s ? i + 4 - n : i);
      for (const i of at) go({ type: 'toggle', card: cards[i] });
      go({ type: 'lock', bet: cards[at[s ? 0 : 3]] });
    }
    go({ type: 'skip' });
    if (keep && n < 4) go({ type: 'keep', card: P.pages(P.current(g)).find(x => x.who.length === 1).card });
    go({ type: 'next' });
  }
  return g;
}

test('二维码：各版本的首尾长度与核对过的方阵一致，再长就不给', () => {
  /* 这些方阵用独立的解码库 jsQR 逐一读出过原文（1–106 字节全部长度都读过） */
  const known = [[1, 21, '848f621f7ecfca7e'], [14, 21, '381f465cecde7ad3'], [15, 25, 'b4a746832b73743f'], [26, 25, '5bce6e3e5726cacb'],
    [27, 29, '106e1df80f2b5d4f'], [42, 29, '0e5948eb782f9007'], [43, 33, '04f3148c500024f6'], [62, 33, 'd38db546f2022c65'],
    [63, 37, 'b9e11a00883c41e3'], [84, 37, '75e5aed3246e4039'], [85, 41, '0b1fb449217867ae'], [106, 41, 'c8caf59951526631']];
  for (const [n, size, sum] of known) {
    const m = XZQR.encode('https://example.github.io/'.repeat(5).slice(0, n));
    assert.equal(m.length, size);
    assert.equal(crypto.createHash('sha256').update(m.map(r => r.join('')).join('\n')).digest('hex').slice(0, 16), sum, `${n} 字节`);
  }
  assert.equal(XZQR.encode('x'.repeat(107)), null);
});

test('默契图片：重合 0 到 16 张都排得下，每张都在、不重复、不出界', () => {
  for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) for (const keep of [false, true]) {
    const g = play(`${a * 5 + b}`, [a, b, b, a], { keep }), items = XZCard.items(g), met = 2 * (a + b);
    const kept = keep ? [a, b, b, a].filter(n => n < 4).length : 0;
    assert.equal(items.length, met + kept || 2);
    assert.equal(new Set(items.map(x => x.card)).size, items.length);
    if (met) assert.equal(items[0].bets, Math.max(...items.map(x => x.bets)), '押中最多的放大');
    const card = XZCard.build(g, { who: '小雨', url: 'https://example.github.io/x/' });
    assert.equal(card.count, items.length);
    assert.ok(card.height <= 1950 && card.height >= 960, `${card.height}`);
    const cells = [...card.svg.matchAll(/<clipPath id="\w+"><rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)].map(m => m.slice(1).map(Number));
    assert.equal(cells.length, items.length);
    for (const [i, [x, y, w, h]] of cells.entries()) {
      assert.ok(x >= 71 && x + w <= 1009 && y + h < card.height - 150);
      for (const [x2, y2, w2, h2] of cells.slice(i + 1)) assert.ok(x + w <= x2 + .01 || x2 + w2 <= x + .01 || y + h <= y2 || y2 + h2 <= y, '两张图叠在一起');
    }
  }
});

test('默契图片：名字里的符号不会变成标记；网址太长就不放二维码；不带外部资源', () => {
  const g = play('27', [2, 1, 0, 2]);
  const card = XZCard.build(g, { who: '<b>&"\'', day: '2026年12月31日', url: 'https://example.github.io/x/' });
  assert.doesNotMatch(card.svg, /<b>/);
  assert.match(card.svg, /我和&#60;b&#62;&#38;&#34;&#39;/);
  assert.match(card.svg, /crispEdges/);
  assert.doesNotMatch(card.svg.replace('http://www.w3.org/2000/svg', ''), /https?:|<image|@import/);
  assert.doesNotMatch(XZCard.build(g, { url: `https://${'x'.repeat(200)}` }).svg, /crispEdges/);
});

test('两人图鉴：按名字分开收，改名、合并、清掉名字，备份带得走', () => {
  let book = B.empty();
  const add = (g, who) => { const r = B.add(book, g, who); assert.ok(r.counted); book = r.book; };
  const one = play('1', [2, 1, 0, 3], { keep: true }), two = play('2', [1, 1, 1, 1], { id: idAt(1) }), three = play('3', [4, 0, 0, 0], { id: idAt(2) });
  add(one, ' 小 雨\n'); add(two, '阿青'); add(three);
  assert.deepEqual(B.mates(book).map(m => [m.who, m.games.length, m.cards.length]), [['', 1, 4], ['阿青', 1, 4], ['小 雨', 1, 6]]);
  const both = one.rounds.flatMap(t => P.pages(t).filter(x => x.points).map(x => x.card));
  assert.deepEqual(B.mates(book)[2].cards.map(c => c.card), both, '聊来的图不算一起想到的');
  assert.equal(B.mates(book)[2].cards[0].times[0].word, one.rounds[0].topic.word);

  book = B.assign(book, B.keyOf(three), '小 雨');
  assert.deepEqual(B.mates(book).map(m => [m.who, m.games.length]), [['小 雨', 2], ['阿青', 1]], '按最近一局排');
  book = B.rename(book, '阿青', '小 雨');
  assert.equal(B.mates(book).length, 1);
  assert.deepEqual(B.read(JSON.stringify(book)), book);
  assert.deepEqual(B.restore(B.backup(book)), book);
  assert.deepEqual(B.merge(B.empty(), book).book, book);
  book = B.rename(book, '小 雨', '');
  assert.equal(B.mates(book)[0].who, '');
  assert.ok(book.games.every(g => !('who' in g)));

  assert.equal(B.nameOf('一二三四五六七八九十'), '一二三四五六七八');
  assert.equal(B.nameOf('   '), '');
  assert.equal(B.nameOf('😀'.repeat(9)), '😀'.repeat(8), '不把表情切成半个');
});

test('认出是同一局：重看算，同题重玩不算；三小时内接着玩沿用名字，异地不猜', () => {
  const g = play('5', [2, 2, 2, 2]);
  const { book } = B.add(B.empty(), g, '小雨');
  assert.equal(B.find(book, { ...g, id: idAt(30) }).who, '小雨');
  assert.equal(B.find(book, play('5', [1, 2, 2, 2])), null);
  assert.equal(B.carry(book, { id: idAt(1) }), '小雨');
  assert.equal(B.carry(book, { id: idAt(4) }), '');
  assert.equal(B.carry(book, { id: idAt(-1) }), '', '手机时间往回拨了');
  assert.equal(B.carry(book, { id: idAt(1), far: {} }), '');
  assert.equal(B.carry(B.empty(), { id: idAt(1) }), '');
});

test('旧记录没有逐图内容也能读；坏掉的内容丢开，分数留下', () => {
  const old = { key: 'pair|normal|9', kind: 'pair', score: 12 };
  const bad = [{ met: 'x' }, { met: [] }, { met: Array(4).fill({ w: '<b>', c: [] }), at: 'a' }, { met: Array(4).fill({ w: '归途', c: ['p999'] }), at: 'a' }, { met: Array(4).fill({ w: '归途', c: ['p01'] }), at: '<b>' }, { met: Array(4).fill({ w: '归途', c: ['toString'] }), at: 'a' }];
  const book = B.read(JSON.stringify({ games: [old, ...bad.map((x, i) => ({ ...old, key: `k${i}`, ...x, who: 5 })), { key: 's', kind: 'solo', level: 'easy', score: 1, won: 0 }], album: {} }));
  assert.equal(book.games.length, 8);
  assert.deepEqual(book.games[0], old);
  const all = B.mates(book), m = all.find(x => x.who === '');
  assert.equal(m.blank, 1);
  assert.equal(all.find(x => x.who === '5').blank, 6);
  assert.deepEqual(m.cards, []);
});

test('最合拍的一类词：两类都玩够三轮、分得出高下才说', () => {
  const t = (name, rounds, hits) => ({ name, rounds, hits });
  assert.equal(B.closest({ themes: [t('a', 9, 9), t('b', 2, 8)] }), null);
  assert.equal(B.closest({ themes: [t('a', 4, 8), t('b', 3, 6)] }), null);
  assert.deepEqual(B.closest({ themes: [t('a', 4, 8), t('b', 3, 9)] }), { name: 'b', mean: 3 });
  assert.equal(XZThemes.length, 4);
});

test('成绩图片：星数对得上，不露词和图，二维码是同一局；网址太长就不放', () => {
  const G = globalThis.XZGame, D = globalThis.XZDaily, URL0 = 'https://ssttmkkw-hue.github.io/claude-zhuoyou-1230-1/';
  for (const seed of ['27', '3-4294967295', 't3b-4294967295', 't4d-4294967295', 'd20270102']) for (const n of [1, 6]) {
    let g = G.create({ id: idAt(0), seed });
    const go = a => { const r = G.act(g, a); assert.ok(r.ok, r.reason); g = r.game; };
    while (G.stage(g) !== 'final') {
      const now = G.current(g), at = G.stage(g);
      if (at === 'pick') { for (const card of now.topic.cards.slice(0, n)) go({ type: 'toggle', card }); go({ type: 'lock' }); }
      else if (at === 'scored') go({ type: 'next' });
      else go(G.actor(g) ? { type: 'ai' } : { type: 'point', card: now.round.picks[0].find(c => !now.round.revealed.includes(c)) });
    }
    const result = D.report(g), url = `${URL0}?seed=${seed}&level=normal&rush=1&star=${result.score}`;
    const card = XZCard.score(g, { result, title: '标准难度', url });
    assert.equal(card.coded, true, '最长的种子也放得下二维码');
    const shown = XZCard.strangers(g);
    assert.equal(new Set(shown).size, 3);
    for (const t of g.topics) {
      assert.ok(!card.svg.includes(t.word));
      assert.ok(!t.cards.some(c => shown.includes(c)));
    }
    assert.equal(card.svg.match(/<circle [^>]*r="27"/g).length, 4 * n);
    assert.ok(card.svg.includes(`>${result.score}<tspan`));
    assert.doesNotMatch(card.svg, /NaN|undefined/);
    assert.equal(XZCard.score(g, { result, url: url + 'x'.repeat(60) }).coded, false);
  }
});

test('几局合起来看：两人的选图和押中次数从战绩还原，坐哪一席、异地、备份都对得上', () => {
  const far = { me: 1, code: '', hands: [] };
  const games = [play('1c-1', [2, 1, 0, 3]), play('t1e-2', [1, 1, 1, 1], { id: idAt(1) }), { ...play('3c-3', [4, 0, 2, 0], { id: idAt(2) }), far }];
  let book = B.empty();
  for (const g of games) book = B.add(book, g, '小雨').book;
  const of = b => B.together(B.mates(b).find(m => m.who === '小雨'));
  assert.equal(book.games[2].me, 1, '异地局自己知道坐哪席');
  assert.deepEqual([of(book).count, of(book).unseated], [1, 2]);
  book = B.seat(B.seat(book, book.games[0].key, 0), book.games[1].key, 1);
  assert.equal(B.seat(book, book.games[2].key, 0).games[2].me, 1, '异地的不能改');
  const want = seatOf => games.flatMap((g, i) => g.rounds.map(t => ({ word: t.topic.word, cards: t.topic.cards, picks: t.sealed[seatOf(i)].picks.slice().sort() })));
  const sorted = list => list.map(r => ({ ...r, picks: r.picks.slice().sort() }));
  const check = b => {
    const sum = of(b), me = [0, 1, 1];
    assert.equal(sum.count, 3);
    assert.deepEqual(sorted(sum.rounds[0]), want(i => me[i]));
    assert.deepEqual(sorted(sum.rounds[1]), want(i => 1 - me[i]));
    assert.deepEqual(sum.hits, [0, 1].map(k => games.reduce((n, g, i) => n + g.rounds.filter(t => { const s = k ? 1 - me[i] : me[i]; return t.sealed[1 - s].picks.includes(t.sealed[s].bet); }).length, 0)));
  };
  check(book);
  check(B.read(JSON.stringify(book)));
  check(B.restore(B.backup(book)));
  check(B.merge(B.empty(), book).book);
  /* 改名后还在；清掉名字就不知道谁坐哪席 */
  assert.deepEqual(B.mates(B.rename(book, '小雨', '阿青')).map(m => B.together(m).count), [3]);
  assert.deepEqual(B.rename(book, '小雨', '').games.map(g => g.me), [undefined, undefined, 1]);
  /* 接着玩沿用名字和席位 */
  assert.equal(B.before(B.assign(book, 'none', ''), { id: idAt(2) }).me, 1);
  const next = B.add(book, play('1c-9', [1, 1, 1, 1], { id: idAt(3) }), '小雨', 1).book.games.at(-1);
  assert.equal(next.me, 1);
  assert.ok(!('me' in B.add(book, play('1c-9', [1, 1, 1, 1]), '', 1).book.games.at(-1)));
});

test('几局合起来看：旧战绩没记选图照常能读、能认出；记坏了或和题目对不上的不算', () => {
  const g = play('2c-4', [2, 2, 1, 2]), book = B.seat(B.add(B.empty(), g, '小雨').book, 'pair|normal|2c-4', 0);
  const change = f => { const d = JSON.parse(JSON.stringify(book)); f(d.games[0]); return B.read(JSON.stringify(d)); };
  const count = b => { const s = B.together(B.mates(b)[0]); return [s.count, s.unseated, s.unknown]; };
  assert.deepEqual(count(book), [1, 0, 0]);
  const old = change(x => { x.met.forEach(r => { delete r.p; }); });
  assert.deepEqual(count(old), [0, 0, 1]);
  assert.equal(B.find(old, g).who, '小雨', '升级前记的，重看仍认得是同一局');
  assert.equal(B.find(old, play('2c-4', [1, 2, 1, 2])), null);
  for (const p of ['x', ['0123'], ['0123', '0129'], ['0123', '0012'], [1234, '0123'], ['0123', '<b>1']]) {
    const bad = change(x => { x.met[1].p = p; });
    assert.deepEqual(count(bad), [0, 0, 1], JSON.stringify(p));
    assert.equal(bad.games[0].met.length, 4, '一起想到的图留下');
  }
  assert.deepEqual(count(change(x => { x.met[0].p = ['0123', '5678']; })), [0, 0, 1], '和一起想到的图对不上');
  assert.deepEqual(count(change(x => { x.met.reverse(); })), [0, 0, 1], '词的次序对不上');
  assert.deepEqual(count(change(x => { x.me = 7; })), [0, 1, 0]);
});
