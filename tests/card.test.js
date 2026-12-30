'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
for (const f of ['rules', 'scenes', 'scenes2', 'scenes3', 'scenes4', 'scenes5', 'features', 'data', 'ai', 'deal', 'game', 'pair', 'daily', 'record', 'qr', 'card']) require(`../js/${f}.js`);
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
