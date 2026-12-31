/* 备份压短：各种玩法原样还原、旧备份照认、长度、编号不变；以前见过哪些图。 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'features', 'data', 'ai', 'deal', 'game', 'pair', 'daily', 'pack', 'record']) require(`../js/${f}.js`);
const { XZPair: P, XZRecord: B, XZPack, XZAI, XZFeatures, XZWords } = globalThis;

const T0 = Date.UTC(2026, 11, 31);
/* 按 key 定下的假随机，每次跑都一样 */
const dice = (...key) => n => Math.floor(XZAI.chance(...key) * n);
function play(seed, at, tag = '') {
  let g = P.create({ id: at.toString(36), seed });
  const go = a => { const r = P.act(g, a); assert.ok(r.ok, r.reason); g = r.game; };
  for (let k = 0; k < 4; k++) {
    for (let s = 0; s < 2; s++) {
      const picks = P.current(g).topic.cards.map(c => [XZAI.chance(seed, tag, k, s, c), c]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(x => x[1]);
      picks.forEach(card => go({ type: 'toggle', card }));
      go({ type: 'lock', bet: picks[0] });
    }
    go({ type: 'skip' });
    const lone = P.pages(P.current(g)).find(x => x.who.length === 1);
    if (lone && k % 2) go({ type: 'keep', card: lone.card });
    go({ type: 'next' });
  }
  return g;
}
const HEADS = ['', '2-', '3-', '1b-', '2b-', '3b-', '1c-', '2c-', '3c-', ...[1, 2, 3, 4].flatMap(n => [`t${n}-`, `t${n}c-`, `t${n}d-`]), 't3b-', 't1e-', '2d-', '3d-', 't2f-', 't3f-', 't4f-', '1e-', '2e-', '3e-', 't1g-', 't2g-', 't3g-', 't4g-'];
function many(n) {
  let book = B.empty();
  for (let i = 0; i < n; i++) {
    const roll = dice('many', i), g = play(`${HEADS[i % HEADS.length]}${roll(2 ** 32)}`, T0 + i * 36e5 * 30 + roll(1e6));
    book = B.add(book, i % 5 === 4 ? { ...g, far: { me: i % 2, code: '', hands: [] } } : g, ['小雨', '阿青😀', ''][i % 3], i % 4 ? i % 2 : null).book;
  }
  return book;
}
const same = book => { const text = B.backup(book); assert.deepEqual(B.restore(text), B.read(JSON.stringify(book))); return text; };

test('默契局：各种种子、异地、有无名字和席位都原样还原；三百局约一万字符', () => {
  same(many(HEADS.length * 3));
  const book = many(300), text = same(book);
  const before = Math.ceil(Buffer.byteLength(JSON.stringify(book)) * 4 / 3);
  assert.ok(text.length < 10300 && text.length < before / 10, `${before} → ${text.length}`);
  assert.equal(new Set(B.restore(text).games.map(g => g.key)).size, 300);
});

test('其余玩法和升级前的旧局也还原；写法特别的改存原文，不丢不错', () => {
  const [g] = many(1).games, bare = g.met.map(({ p, ...r }) => r), week = [...'0123'].map(Number);
  const games = [
    { key: 'solo|easy|27', kind: 'solo', level: 'easy', score: 0, won: 0 },
    { key: 'solo|hard|1c-4294967295|rush', kind: 'solo', level: 'hard', score: 41, won: 1, rush: true },
    { key: 'duo|normal|t3d-0', kind: 'duo', score: 22, won: 2 }, { key: 'duo|easy|5|rush', kind: 'duo', score: 9, won: 0 },
    { key: 'solo|normal|d20280229', kind: 'day', won: 0, day: 'd20280229', score: -1, rank: 4, each: [-6, 0, 2, 3], marks: ['0', '000000', '2', '30'], late: true },
    { key: 'pair|normal|9', kind: 'pair', score: 12 },
    { ...g, key: 'pair|normal|8', met: bare, who: '小雨', me: 1 },
    /* 种子写法特别、图和题对不上、次序不同、多了不认识的字段 */
    ...['007', '4294967296', '99999999999999999999', 'abc-1', '中文|x', '1c-07', '-5', 't9-1'].map(s => ({ key: `solo|normal|${s}`, kind: 'solo', level: 'normal', score: 7, won: 0 })),
    { ...g, key: 'pair|normal|1c-1' },
    { ...g, key: `${g.key}|x` },
    { ...g, met: g.met.map(m => ({ ...m, p: m.p.map(p => p[0] + [...p.slice(1)].reverse().join('')) })) },
    { key: 'solo|easy|28', kind: 'solo', level: 'easy', score: 2.5, won: 0 },
    { key: 'solo|easy|29', kind: 'solo', level: 'easy', score: 2, won: 0, later: { a: week } }
  ];
  const album = Object.fromEntries(Object.keys(XZFeatures).map((c, i) => [c, XZWords.slice(i % 30, i % 30 + i % 6).map(w => w.word).reverse()]).filter(x => x[1].length));
  const back = B.restore(B.backup({ games, album }));
  assert.deepEqual(back, B.read(JSON.stringify({ games, album })));
  assert.equal(back.games.length, games.length);
  assert.equal(JSON.stringify(back.games.map(x => x.met)), JSON.stringify(games.map(x => x.met)), '连次序也一样，才认得出是同一局');
});

test('记了选图的单人局和每日一题也还原；写坏的选图改存原文，不丢', () => {
  const solo = { key: 'solo|hard|t2d-7|rush', kind: 'solo', level: 'hard', score: 7, won: 1, rush: true, each: [-3, 0, 12, -2], p: ['0', '012345', '3578', '48'] };
  const day = { key: 'solo|normal|d20270105', kind: 'day', won: 0, day: 'd20270105', score: 9, rank: 2, each: [3, 5, 0, 1], marks: ['30', '320', '0', '2'], p: ['01', '135', '8', '7'] };
  const games = [solo, { ...solo, key: 'solo|easy|27', level: 'easy', rush: undefined, won: 0 }, day, { ...day, key: 'solo|normal|d20270106', day: 'd20270106', late: true },
    { ...solo, key: 'solo|hard|abc' }, { key: 'solo|easy|28', kind: 'solo', level: 'easy', score: 4, won: 0 }].map(g => JSON.parse(JSON.stringify(g)));
  assert.deepEqual(B.restore(B.backup({ games, album: {} })).games, games);
  const long = Array.from({ length: 500 }, (_, i) => ({ ...solo, key: `solo|hard|1c-${4e9 + i}|rush` }));
  assert.ok(B.backup({ games: long, album: {} }).length < 11000);
  /* 对不上的选图读的时候就去掉，分数留着 */
  for (const bad of [{ p: ['10', '1', '2', '3'] }, { p: ['9', '1', '2', '3'] }, { p: ['0123456', '1', '2', '3'] }, { p: ['0', '1', '2'] }, { p: 'x' }, { each: [1, 2, 3, 4] }, { each: null }, { p: undefined }]) {
    const { p, each, ...rest } = solo, raw = { ...solo, ...bad };
    assert.deepEqual(B.read(JSON.stringify({ games: [raw] })).games, [JSON.parse(JSON.stringify(rest))]);
    assert.deepEqual(B.restore(B.backup({ games: [JSON.parse(JSON.stringify(raw))], album: {} })).games, [JSON.parse(JSON.stringify(rest))]);
  }
  const { p, ...rest } = day;
  assert.deepEqual(B.read(JSON.stringify({ games: [{ ...day, p: ['x'] }] })).games, [rest], '每日一题的各轮得星不受影响');
  assert.deepEqual(B.restore('XZ2.ALBQAAAAcAj_URCVCDPfTgMVQBANQgSLHwQ0IAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA.038u6tl').games, [{"key":"solo|hard|1c-7","kind":"solo","level":"hard","score":7,"won":1,"each":[-3,0,12,-2],"p":["0","012345","3578","48"]},{"key":"solo|normal|d20270105","kind":"day","won":0,"day":"d20270105","score":9,"rank":2,"each":[3,5,0,1],"marks":["30","320","0","2"],"p":["01","135","8","7"]}], '第 20 轮的写法以后也要读得出');
});

test('编号不能变：以前压好的备份，以后也要读得出', () => {
  const old = 'XZ1.eyJnYW1lcyI6W3sia2V5IjoicGFpcnxub3JtYWx8MWMtNyIsImtpbmQiOiJwYWlyIiwic2NvcmUiOjIwLCJhdCI6Im15YXNydW8wIiwibWV0IjpbeyJ3Ijoi56ul5bm0IiwiYyI6WyJwMDMiLCJwMDQiLCJwMzUiXSwicCI6WyIxMDIzIiwiMjEzNCJdfSx7InciOiLlvZLpgJQiLCJjIjpbInAwMSIsInAxNiIsInAxMjYiXSwicCI6WyIyMTM0IiwiMTAyMyJdfSx7InciOiLlhpLpmakiLCJjIjpbInAzMiIsInAyMCIsInAyNCJdLCJwIjpbIjEwMjMiLCIyMTM0Il19LHsidyI6IuenmOWvhiIsImMiOlsicDA5IiwicDA2IiwicDI3Il0sInAiOlsiMjEzNCIsIjEwMjMiXX1dLCJtZSI6MCwid2hvIjoi5bCP6ZuoIn1dLCJhbGJ1bSI6eyJwMDMiOlsi56ul5bm0Il0sInAwNCI6WyLnq6XlubQiXSwicDM1IjpbIuerpeW5tCJdLCJwMDEiOlsi5b2S6YCUIl0sInAxNiI6WyLlvZLpgJQiXSwicDEyNiI6WyLlvZLpgJQiXSwicDMyIjpbIuWGkumZqSJdLCJwMjAiOlsi5YaS6ZmpIl0sInAyNCI6WyLlhpLpmakiXSwicDA5IjpbIuenmOWvhiJdLCJwMDYiOlsi56eY5a-GIl0sInAyNyI6WyLnp5jlr4YiXX19.0sam096';
  const book = {"games":[{"key":"pair|normal|1c-7","kind":"pair","score":20,"at":"myasruo0","met":[{"w":"童年","c":["p03","p04","p35"],"p":["1023","2134"]},{"w":"归途","c":["p01","p16","p126"],"p":["2134","1023"]},{"w":"冒险","c":["p32","p20","p24"],"p":["1023","2134"]},{"w":"秘密","c":["p09","p06","p27"],"p":["2134","1023"]}],"me":0,"who":"小雨"}],"album":{"p03":["童年"],"p04":["童年"],"p35":["童年"],"p01":["归途"],"p16":["归途"],"p126":["归途"],"p32":["冒险"],"p20":["冒险"],"p24":["冒险"],"p09":["秘密"],"p06":["秘密"],"p27":["秘密"]}};
  assert.deepEqual(B.restore(old), book, '第 18 轮复制的 XZ1');
  assert.deepEqual(B.restore('XZ2.CblsI_pm6gMFAAAAB1BWBA38qVZoAXCcIBAFwnCAUIAkACCIIECAQIAABAAAgwAQYBAgAEGAQQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAA.04xfx3h'), book, '第 19 轮复制的 XZ2');
  const text = B.backup(many(40));
  assert.equal(XZAI.chance(text), 0.0566901620477438);
  assert.deepEqual(B.merge(B.restore(old), B.restore(B.backup(book))).games, 0, '新旧两份是同一局');
});

test('校验对得上但内容不成样子的，不会出错也不会卡住', () => {
  for (let i = 0; i < 300; i++) {
    const body = Array.from({ length: 1 + i % 60 }, (_, k) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[dice('junk', i, k)(64)]).join('');
    for (const v of [1, 2]) {
      const book = B.restore(`XZ${v}.${body}.${Math.floor(XZAI.chance('backup', body) * 36 ** 6).toString(36).padStart(7, '0')}`);
      assert.ok(book === null || Array.isArray(book.games));
    }
  }
});

test('以前见过的图：数对次数，记得和同一个人上回配的词；这一局和以后的不算', () => {
  const games = [play('1c-1', T0), play('1c-2', T0 + 36e5), play('1c-3', T0 + 72e5)];
  let book = B.empty();
  games.forEach((g, i) => { book = B.add(book, g, i === 1 ? '阿青' : '小雨').book; });
  const seen = g => g.rounds.flatMap(t => P.pages(t).map(x => [x.card, t.topic.word]));
  assert.deepEqual(B.shown(book, games[0], '小雨'), {});
  const two = B.shown(book, games[2], '小雨'), want = {};
  for (const [i, g] of games.slice(0, 2).entries()) for (const [c, w] of seen(g)) { want[c] ||= { times: 0, word: '' }; want[c].times++; if (!i) want[c].word = w; }
  assert.deepEqual(two, want);
  assert.ok(Object.values(B.shown(book, games[2])).every(x => x.word === ''), '不知道是谁就不提上回');
  /* 没记选图的旧局，按一起想到的和收下的算 */
  const old = { ...book, games: book.games.map(g => ({ ...g, met: g.met.map(({ p, ...r }) => r) })) };
  const count = m => Object.values(m).reduce((n, x) => n + x.times, 0);
  assert.equal(count(B.shown(old, games[1])), book.games[0].met.reduce((n, m) => n + m.c.length + (m.k ? 1 : 0), 0));
});
