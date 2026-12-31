'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'scenes', 'scenes2', 'scenes3', 'scenes4', 'scenes5', 'scenes6', 'scenes7']) require(`../js/${f}.js`);
const { judge, opposites, yields, winning } = require('../tools/vet.js');
const { XZRules, XZScenes, XZFeatures, XZWords, XZRoutes, XZBooks, XZAI, XZDeal } = globalThis;
const { MAX_PICKS, sealRound, pointCard, seatView } = XZRules;
const IDS = Object.keys(XZScenes);
const OLD27 = [['离开','p19,p17,p34,p28,p31,p07,p32,p01,p21'],
  ['守护','p30,p03,p08,p13,p33,p36,p06,p22,p11'],
  ['梦境','p24,p05,p15,p29,p02,p20,p18,p14,p12'],
  ['礼物','p26,p27,p23,p35,p09,p04,p25,p16,p10']];
const OLD_STAMP = 0.8244113114196807, OLD_STAMP2 = 0.1242453008890152;
const T3_STAMP = 0.18452956667169929;
const OLD_SHAPES = [0.3653728028293699, 0.943444428499788, 0.5734421431552619, 0.5629041939973831, 0.37340621650218964, 0.7855771235190332, 0.5048556730616838, 0.1267393969465047, 0.01499143149703741, 0.842325056437403];
const OLD_SHAPES16 = [0.4019734796602279, 0.955538536189124, 0.2565959559287876, 0.48904488142579794, 0.04398699966259301, 0.6586263638455421];
const OLD_SHAPES17 = [0.2812145226635039, 0.8478260282427073, 0.13990123197436333, 0.6502257080283016, 0.18656707555055618, 0.6867620907723904, 0.6077313367277384, 0.6640247444156557];
const OLD_SHAPES21 = [0.9955287696793675, 0.6406529585365206, 0.14059606287628412, 0.5660518724471331, 0.2041417588479817, 0.5940368266310543];
const T3_27 = '魔法p47p43p56p49p41p54p67p44p52,梦境p20p30p14p21p28p11p13p12p34,逃跑p86p103p89p90p73p85p76p75p95,冒险p09p29p03p05p26p16p23p27p32';
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('图与标注一一对应；图里无 id 与外链；说明不含同册的提示词和情绪词', () => {
  assert.deepEqual(Object.keys(XZFeatures), IDS);
  assert.equal(new Set(IDS.map(id => XZScenes[id].art)).size, IDS.length);
  const moods = new Set(IDS.flatMap(id => XZFeatures[id].mood));
  for (const id of IDS) {
    assert.doesNotMatch(XZScenes[id].art, /\sid=|href|url\(|undefined|NaN/);
    const words = XZBooks.find(b => b.all.includes(id)).words.map(x => x.word);
    for (const w of [...moods, ...words]) assert.ok(!XZScenes[id].alt.includes(w), `${id} 含 ${w}`);
  }
});

test('词的每个关联项都真的标在某张图上，“房子”之类写错会被发现', () => {
  for (const w of XZWords) for (const g of ['thing', 'mood', 'view']) {
    assert.ok(w.links[g].length);
    for (const f of w.links[g]) assert.ok(IDS.some(id => XZFeatures[id][g].includes(f)), `${w.word} ${f}`);
  }
});

test('打分等于手算：归途 × 站台长椅、归途 × 雨中列车', () => {
  // p10 命中 列车 1/4、思念 1/2、远处＋空位 2/2；p01 命中 列车＋灯 2/4、温暖 1/2、构图 0
  [[1, 1.5 + 1 + 2], [2, .5 + 3 + 2], [3, .5 + 1 + 6]].forEach(([s, v]) => near(XZAI.score('归途', 'p10', s), v));
  [[1, 3 + 1], [2, 1 + 3], [3, 1 + 1]].forEach(([s, v]) => near(XZAI.score('归途', 'p01', s), v));
  near(XZAI.common('归途', 'p10'), (4.5 + 5.5 + 7.5) / 3);
});

test('空组记零，不出现除零', () => {
  XZWords.push({ word: '空', links: { thing: [], mood: [], view: ['伸向远处'] } });
  near(XZAI.score('空', 'p10', 3), 6);
  near(XZAI.score('空', 'p01', 1), 0);
  const only = XZAI.choosePicks({ word: '空', cards: ['p01', 'p04'], seat: 1, seed: 's' });
  assert.equal(only.length, 1, '都不够 3 分时取最高的一张');
  XZWords.pop();
});

test('选图：扰动不越过 ±0.3，够 3 分才选，最多六张', () => {
  let flips = 0;
  for (const w of XZWords) for (const seat of [1, 2, 3]) for (let seed = 0; seed < 100; seed++) {
    const picks = XZAI.choosePicks({ word: w.word, cards: IDS, seat, seed, quirk: false });
    assert.ok(picks.length >= 1 && picks.length <= MAX_PICKS && new Set(picks).size === picks.length);
    for (const c of picks) assert.ok(XZAI.score(w.word, c, seat) >= 2.7 - 1e-9);
    if (picks.length < MAX_PICKS) for (const c of IDS) if (XZAI.score(w.word, c, seat) > 3.3 + 1e-9) assert.ok(picks.includes(c));
    if (picks.some(c => XZAI.score(w.word, c, seat) < 3 + 1e-9)) flips++;
  }
  assert.ok(flips > 0, '扰动确实会改变临界图');
});

test('心头好：偶尔多选一张够不上门槛的偏爱之物，其余勾选不变，三档都能认出来', () => {
  for (const level of Object.keys(XZAI.LEVELS)) {
    const { bar, most } = XZAI.LEVELS[level];
    let rounds = 0, extra = 0;
    for (const { word, cards } of XZRoutes.flat()) for (const seat of [1, 2, 3]) for (let seed = 0; seed < 40; seed++) {
      const ask = quirk => XZAI.choosePicks({ word, cards, seat, seed, level, quirk });
      const base = ask(false), picks = ask(true);
      rounds++;
      assert.deepEqual(picks.slice(0, base.length), base);
      assert.ok(picks.length <= base.length + 1 && picks.length <= most);
      assert.deepEqual(base.filter(c => XZAI.quirky(word, c, seat, base, level)), [], '正常选的不会被说成偏爱');
      if (picks.length === base.length) continue;
      extra++;
      const card = picks.at(-1);
      assert.ok(XZAI.quirky(word, card, seat, picks, level));
      assert.ok(XZAI.wish(word, card, seat, level) < bar - .3);
      assert.ok(XZFeatures[card].thing.some(t => XZAI.SOFT[seat].things.includes(t)));
    }
    assert.ok(extra / rounds > .04 && extra / rounds < .2, `${level} ${extra}/${rounds}`);
  }
});

test('选图与九张图的摆放、席位外的信息无关', () => {
  const cards = XZRoutes[0][0].cards;
  for (const w of XZWords) for (const seat of [1, 2, 3]) {
    const ask = list => XZAI.choosePicks({ word: w.word, cards: list, seat, seed: 5 });
    assert.deepEqual(ask(cards), ask(cards.slice().reverse()));
  }
});

test('三册共一百零八图，另有四十二张增页；三十六词互不相同，每词都有四套预审九宫格', () => {
  assert.equal(IDS.length, 150);
  assert.deepEqual(XZBooks.flatMap(b => b.cards), IDS.slice(0, 108));
  assert.deepEqual(XZBooks.flatMap(b => b.all).sort(), IDS.slice().sort());
  assert.deepEqual(XZBooks.map(b => b.all.length), [48, 48, 54]);
  assert.deepEqual(XZBooks.flatMap(b => b.words), XZWords);
  assert.deepEqual(XZBooks.flatMap(b => b.routes), XZRoutes);
  assert.equal(new Set(XZWords.map(w => w.word)).size, 36);
  for (const w of XZWords) assert.equal(XZRoutes.flat().filter(t => t.word === w.word).length, 4, w.word);
});

test('收录的路线：四题四词，正好用完一册三十六张图，每题都通过单人与双人预审', () => {
  for (const book of XZBooks) for (const route of [...book.routes, ...book.tuned]) {
    assert.equal(new Set(route.map(t => t.word)).size, 4);
    assert.deepEqual(route.flatMap(t => t.cards).sort(), book.cards.slice().sort());
    assert.ok(route.every(t => book.words.some(w => w.word === t.word)));
    for (const t of route) {
      assert.equal(t.cards.length, 9);
      assert.ok(opposites(t.cards).length);
      assert.deepEqual(judge(t.word, t.cards), [], `${t.word} ${t.cards}`);
    }
  }
});

test('第三册的增页：新路线每条从四十八张里用三十六张，十二张新图都用得上，每题都通过预审', () => {
  const { pools: { 3: all }, cards, words, grown } = XZBooks[2], fresh = all.filter(c => !cards.includes(c));
  assert.equal(fresh.length, 12);
  assert.equal(grown.length, 12);
  for (const w of words) assert.equal(grown.flat().filter(t => t.word === w.word).length, 4, w.word);
  for (const route of grown) {
    const used = route.flatMap(t => t.cards);
    assert.equal(new Set(used).size, 36);
    assert.ok(used.every(c => all.includes(c)));
    assert.ok(used.filter(c => fresh.includes(c)).length >= 5, '每局都见得到几张新图');
    for (const t of route) assert.deepEqual(judge(t.word, t.cards), [], `${t.word} ${t.cards}`);
  }
  for (const c of fresh) assert.ok(grown.flat().filter(t => t.cards.includes(c)).length >= 4, c);
  assert.deepEqual([XZBooks[0].grown, XZBooks[1].grown], [XZBooks[0].tuned, XZBooks[1].tuned], '前两册没有变');
});

test('第 17 轮的路线：三册都用得上增页，每条四题不重图，每题都通过预审', () => {
  for (const { pools: { 3: all }, cards, words, full, grown } of XZBooks) {
    const fresh = all.filter(c => !cards.includes(c));
    assert.equal(full.length, 12);
    for (const w of words) assert.equal(new Set(full.flat().filter(t => t.word === w.word).map(t => t.cards.slice().sort().join())).size, 4, w.word);
    for (const route of full) {
      const used = route.flatMap(t => t.cards);
      assert.equal(new Set(route.map(t => t.word)).size, 4);
      assert.equal(new Set(used).size, 36);
      assert.ok(used.every(c => all.includes(c)));
      assert.ok(used.filter(c => fresh.includes(c)).length >= 2, '每局都见得到新图');
      for (const t of route) assert.deepEqual(judge(t.word, t.cards), [], `${t.word} ${t.cards}`);
    }
    for (const c of fresh) assert.ok(full.flat().filter(t => t.cards.includes(c)).length >= 4, c);
    if (cards[0] === 'p73') assert.deepEqual(full.slice(4, 8), grown.slice(4, 8), '第三册中间那组没有动');
  }
});

test('第 21 轮的路线：后两册用上第二批增页，第一册不变；每条四题不重图，每题都通过预审', () => {
  assert.deepEqual(XZBooks[0].latest, XZBooks[0].full);
  assert.deepEqual(XZBooks[0].pools[4], XZBooks[0].pools[3]);
  for (const { pools: { 3: old, 4: all }, words, latest } of XZBooks.slice(1)) {
    const fresh = all.filter(c => !old.includes(c));
    assert.equal(fresh.length, 6);
    assert.equal(latest.length, 12);
    for (const w of words) assert.equal(new Set(latest.flat().filter(t => t.word === w.word).map(t => t.cards.slice().sort().join())).size, 4, w.word);
    for (const route of latest) {
      const used = route.flatMap(t => t.cards);
      assert.equal(new Set(route.map(t => t.word)).size, 4);
      assert.equal(new Set(used).size, 36);
      assert.ok(used.every(c => all.includes(c)));
      assert.ok(used.some(c => fresh.includes(c)), '每局都见得到新图');
      for (const t of route) assert.deepEqual(judge(t.word, t.cards), [], `${t.word} ${t.cards}`);
    }
    for (const c of fresh) assert.ok(latest.flat().filter(t => t.cards.includes(c)).length >= 4, c);
  }
});

test('第 22 轮的路线：三册都重调过，第一册添六张新图；每条四题不重图，每题都通过预审', () => {
  assert.deepEqual(XZBooks.map(b => b.all.length - b.pools[4].length), [6, 0, 0]);
  for (const [i, { all, pools, words, steady }] of XZBooks.entries()) {
    const fresh = all.filter(c => !pools[i ? 3 : 4].includes(c));
    assert.equal(fresh.length, 6);
    assert.equal(steady.length, 12);
    for (const w of words) assert.equal(new Set(steady.flat().filter(t => t.word === w.word).map(t => t.cards.slice().sort().join())).size, 4, w.word);
    for (const route of steady) {
      const used = route.flatMap(t => t.cards);
      assert.equal(new Set(route.map(t => t.word)).size, 4);
      assert.equal(new Set(used).size, 36);
      assert.ok(used.every(c => all.includes(c)));
      assert.ok(used.filter(c => fresh.includes(c)).length >= (i ? 1 : 3), '每局都见得到新图');
      for (const t of route) assert.deepEqual(judge(t.word, t.cards), [], `${t.word} ${t.cards}`);
    }
    for (const c of fresh) assert.ok(steady.flat().filter(t => t.cards.includes(c)).length >= 4, c);
  }
});

test('三十六条路线一样难：坐首席得第一的机会，只看物件的都在四成二到六成八，大致看得懂的都在七成三到九成', () => {
  for (const route of XZBooks.flatMap(b => b.steady)) {
    const w = winning(route.map(t => t.word), route.map(t => t.cards), 240, 4000), name = `${route.map(t => t.word)} ${w.plain} ${w.rough}`;
    assert.ok(w.plain > .42 && w.plain < .68, name);
    assert.ok(w.rough > .73 && w.rough < .9, name);
  }
  /* “童年、时间”以前认准东西就行，平均每轮九星半 */
  for (const word of ['童年', '时间']) {
    const list = XZBooks[0].steady.flat().filter(t => t.word === word);
    assert.ok(list.reduce((n, t) => n + yields(word, t.cards, 100).plain / 4, 0) < 8.5, word);
  }
});

test('后两册的词调匀了：四套平均下来，每个词都不太容易也不太难', () => {
  for (const b of XZBooks.slice(1)) for (const { word } of b.words) {
    const list = b.latest.flat().filter(t => t.word === word).map(t => yields(word, t.cards, 100)), mean = k => list.reduce((n, y) => n + y[k] / 4, 0);
    assert.ok(mean('plain') > 5.8 && mean('plain') < 9.2 && mean('rough') > 6.9 && mean('rough') < 8.7, `${word} ${mean('plain')} ${mean('rough')}`);
  }
});

test('三册一样难：每题最强的对手，平均领先“大致看得懂”的替身都不到半星', () => {
  for (const t of XZBooks.flatMap(b => [...b.full, ...b.latest, ...b.steady].flat())) assert.ok(yields(t.word, t.cards, 120).lag.rough < .5, `${t.word} ${t.cards}`);
});

test('新开的局每题都不难得星：只认物件的替身每轮四星半以上，大致看得懂的六星以上', () => {
  for (const t of XZBooks.flatMap(b => [...b.tuned, ...b.grown, ...b.full, ...b.latest, ...b.steady].flat())) {
    const y = yields(t.word, t.cards, 60);
    assert.ok(y.plain >= 4.5 && y.rough >= 6, `${t.word} ${t.cards} ${y.plain} ${y.rough}`);
  }
});

test('三册的单人双人各一千个种子：四题合格、全程不重图；重跑完全一致', () => {
  for (const pre of ['', '2-', '3-', '1b-', '2b-', '3b-', '1c-', '2c-', '3c-', '2d-', '3d-', '1e-', '2e-', '3e-']) for (const seats of [[1, 2, 3], [1, 3]]) {
    const run = () => Array.from({ length: 1000 }, (_, seed) => XZDeal.plan(pre + seed, seats));
    const all = run();
    for (const game of all) {
      assert.equal(game.length, 4);
      assert.equal(new Set(game.map(t => t.word)).size, 4);
      assert.equal(new Set(game.flatMap(t => t.cards)).size, 36);
      for (const t of game) {
        assert.deepEqual(Object.keys(t.rivals).map(Number), seats);
        assert.ok(XZDeal.suits(Object.values(t.rivals)));
      }
    }
    assert.deepEqual(run(), all);
    assert.ok(new Set(all.map(g => g[0].cards.join())).size > 900, '不同种子不该总是同一局');
    assert.equal(new Set(all.map(g => g[0].word)).size, 12, '每个词都有机会打头');
  }
});

test('老种子的题目不变：没有“2-”“3-”前缀的都用第一册', () => {
  for (const seed of [27, '27', 'abc', '2', '-2', '2-', '2-x', '12-5', '3', '3-x', '4-5', '13-5', '4b-5', '3b-', '1d-5', '4d-5', '4e-5', '1e-', 't5g-1', 't1g-', '1c-', '1b-', '1b-x', 't5-1', 't1-x', 't0-1', 't1b-1', 't4b-1', 't3b-', 't3c-', 't3d-', 't2e-1', 't3e-1', 't1f-1', 't2h-1']) assert.equal(XZDeal.bookOf(seed), 0, seed);
  assert.equal(XZDeal.bookOf('2-27'), 1);
  assert.equal(XZDeal.bookOf('3-27'), 2);
  assert.equal(XZDeal.bookOf('1b-27'), 0);
  assert.equal(XZDeal.bookOf('2b-27'), 1);
  assert.equal(XZDeal.bookOf('3b-27'), 2);
  assert.deepEqual(['1c-27', '2c-27', '3c-27', '2d-27', '3d-27'].map(XZDeal.bookOf), [0, 1, 2, 1, 2]);
  /* 有增页以前的第三册和各主题：题目与存档指纹都不变 */
  const shape = seed => XZDeal.chance(JSON.stringify([XZDeal.plan(seed), XZDeal.stampOf(seed, 2), XZDeal.stampOf(seed, 'pair1')]));
  assert.deepEqual(['3-27', 't1-27', 't2-27', 't3-27', 't4-27', 't3b-27', '1b-27', '2b-27', 'd20270101', 'd20270102'].map(shape), OLD_SHAPES);
  assert.deepEqual(['3b-27', 't1c-27', 't2c-27', 't3c-27', 't4c-27', 'd20270103'].map(shape), OLD_SHAPES16, '第 16 轮的也不变');
  assert.deepEqual(['1c-27', '2c-27', '3c-27', 't1d-27', 't2d-27', 't3d-27', 't4d-27', 'd20270104'].map(shape), OLD_SHAPES17, '第 17 轮的也不变');
  assert.deepEqual(['2d-27', '3d-27', 't2f-27', 't3f-27', 't4f-27', 'd20270105'].map(shape), OLD_SHAPES21, '第 21 轮的也不变');
  assert.deepEqual(['1e-27', '2e-27', '3e-27', 'd20270106', 'd20270107', 'd20270108'].map(XZDeal.bookOf), [0, 1, 2, 2, 0, 1]);
  assert.equal(XZDeal.stampOf('2-27', 2), OLD_STAMP2, '第二册的旧存档仍可接着玩');
  // 第 7 轮发布时 27 号单人局的样子，发出去的链接靠它
  assert.deepEqual(XZDeal.plan(27).map(t => t.word), OLD27.map(t => t[0]));
  assert.deepEqual(XZDeal.plan(27).map(t => t.cards.join()), OLD27.map(t => t[1]));
  assert.equal(XZDeal.stampOf(27, 2), OLD_STAMP, '第一册的旧存档仍可接着玩');
});

test('连着开五十局：任意三局不重图，任意九局的三十六个词不重样', () => {
  let recent = [], n = 0;
  const topicsOf = seed => XZDeal.plan(seed), log = [];
  for (let i = 0; i < 50; i++) {
    const seed = XZDeal.fresh(recent, () => Math.floor(XZDeal.chance('fresh', n++) * 1e9), topicsOf);
    assert.match(seed, /^[123]e-\d+$/, '新局都用最新的路线');
    log.push(XZDeal.plan(seed));
    recent = [{ seed, words: topicsOf(seed).map(t => t.word) }, ...recent].slice(0, XZDeal.RECALL);
  }
  for (let i = 2; i < log.length; i++) assert.equal(new Set(log.slice(i - 2, i + 1).flat().flatMap(t => t.cards)).size, 108);
  for (let i = 8; i < log.length; i++) assert.equal(new Set(log.slice(i - 8, i + 1).flat().map(t => t.word)).size, 36);
});

test('换册：头一局用第二册；只玩过前两册的老玩家，下一局就是第三册', () => {
  const next = (...seeds) => XZDeal.bookOf(XZDeal.fresh(seeds.map(seed => ({ seed, words: [] })), () => 7, () => []));
  assert.equal(next(), 1);
  assert.equal(next('2-1'), 2);
  assert.equal(next('5', '2-1', '6', '2-2', '7'), 2);
  assert.equal(next('2-1', '5', '2-2', '6'), 2);
  assert.equal(next('3-1', '2-1', '5'), 0);
  assert.equal(next('t1-5', '1b-1', '3-1'), 1, '主题局不算哪一册');
  assert.equal(next('3-1', '3-2', '3-3'), 0, '反复开第三册的链接，也会换开');
});

test('主题：四类各九个词，正好分完三十六个；每局四个词都在主题里，四题不重图，可重现', () => {
  assert.deepEqual(XZThemes.flatMap(t => t.words).sort(), XZWords.map(w => w.word).sort());
  assert.ok(XZThemes.every(t => t.words.length === 9));
  const known = new Set(XZBooks.flatMap(b => b.tuned.flat()).map(t => t.word + t.cards.slice().sort()));
  const keys = list => new Set(list.flat().map(t => t.word + t.cards.slice().sort())), wonder = XZThemes[2];
  const grown = keys(XZBooks.flatMap(b => b.grown));
  for (const [k, theme, pre, from] of [...XZThemes.map((t, k) => [k, t, `t${k + 1}`, known]), [2, wonder, 't3b', keys(wonder.grids)],
    ...XZThemes.map((t, k) => [k, t, `t${k + 1}c`, k === 2 ? keys(wonder.grown) : grown]),
    ...XZThemes.map((t, k) => [k, t, `t${k + 1}d`, keys(k === 2 ? wonder.full : XZBooks.flatMap(b => b.full))]), [0, XZThemes[0], 't1e', keys(XZThemes[0].even)],
    ...[1, 2, 3].map(k => [k, XZThemes[k], `t${k + 1}f`, keys(k === 2 ? wonder.latest : XZBooks.flatMap(b => b.latest))]),
    ...XZThemes.map((t, k) => [k, t, `t${k + 1}g`, keys(XZBooks.flatMap(b => b.steady))])]) {
    const used = new Set(), words = new Set();
    for (const seats of [[1, 2, 3], [1, 3]]) for (let i = 0; i < 400; i++) {
      const seed = `${pre}-${i}`, topics = XZDeal.plan(seed, seats, undefined, ['easy', 'normal', 'hard'][i % 3]);
      assert.equal(XZDeal.themeOf(seed), k);
      assert.equal(new Set(topics.map(t => t.word)).size, 4);
      assert.equal(new Set(topics.flatMap(t => t.cards)).size, 36);
      for (const t of topics) {
        assert.ok(theme.words.includes(t.word));
        assert.ok(from.has(t.word + t.cards.slice().sort()), '只用预审过的九宫格');
        assert.ok(XZDeal.suits(Object.values(t.rivals)));
        used.add(t.word + t.cards.slice().sort()); words.add(t.word);
      }
      if (i < 40) assert.deepEqual(XZDeal.plan(seed, seats, undefined, ['easy', 'normal', 'hard'][i % 3]), topics);
    }
    assert.equal(words.size, 9);
    assert.ok(used.size >= 34, `${pre} 用到 ${used.size} 套`);
  }
  assert.equal(new Set(['1b-1', '2b-1', '3-1', '1', '2-1', 't1-1', 't2-1', 't3-1', 't4-1', 't3b-1', '3b-1', 't1c-1', 't2c-1', 't3c-1', 't4c-1', '1c-1', '2c-1', '3c-1', 't1d-1', 't2d-1', 't3d-1', 't4d-1', 't1e-1', '2d-1', '3d-1', 't2f-1', 't3f-1', 't4f-1', '1e-1', '2e-1', '3e-1', 't1g-1', 't2g-1', 't3g-1', 't4g-1'].map(s => XZDeal.stampOf(s, 2))).size, 35);
});

test('“奇遇”单独配的九宫格：九个词各四套，同一行不重图，都通过预审也不难得星；旧链接“t3-”的题目不变', () => {
  const { grids, grown, full, latest, words } = XZThemes[2];
  assert.deepEqual(full.slice(8), grown.slice(8));
  for (const list of [grids, grown, full, latest]) {
    assert.equal(list.length, 12);
    for (const w of words) assert.equal(list.flat().filter(t => t.word === w).length, 4, w);
  }
  assert.deepEqual(grown.slice(0, 8), grids.slice(0, 8));
  for (const row of [...grids, ...grown.slice(8), ...full.slice(0, 8), ...latest.slice(4)]) {
    const book = XZBooks.find(b => b.words.some(w => w.word === row[0].word));
    assert.equal(new Set(row.flatMap(t => t.cards)).size, 27);
    for (const t of row) {
      assert.ok(book.words.some(w => w.word === t.word) && t.cards.every(c => book.all.includes(c)), '词和图同一册');
      assert.deepEqual(judge(t.word, t.cards), [], `${t.word} ${t.cards}`);
      const y = yields(t.word, t.cards, 60);
      assert.ok(y.plain >= 4.5 && y.rough >= 6, `${t.word} ${t.cards} ${y.plain} ${y.rough}`);
    }
  }
  assert.equal(XZDeal.stampOf('t3-1', 2), T3_STAMP);
  assert.equal(XZDeal.plan('t3-27').map(t => t.word + t.cards.join('')).join(), T3_27);
});

test('“人与人”单独配的九宫格：九个词各四套，都通过预审也不难得星；四类主题得第一的机会相近', () => {
  const { even, words } = XZThemes[0], { measure } = require('../tools/balance.js');
  for (const w of words) assert.equal(new Set(even.filter(t => t.word === w).map(t => t.cards.join())).size, 4, w);
  for (const t of even) {
    const book = XZBooks.find(b => b.words.some(w => w.word === t.word));
    assert.equal(new Set(t.cards).size, 9);
    assert.ok(t.cards.every(c => book.all.includes(c)), '词和图同一册');
    assert.deepEqual(judge(t.word, t.cards), [], `${t.word} ${t.cards}`);
    const y = yields(t.word, t.cards, 60);
    assert.ok(y.plain >= 4.5 && y.rough >= 6, `${t.word} ${t.cards} ${y.plain} ${y.rough}`);
  }
  for (const [who, low, high] of [['只看物件 4 张', .45, .68], ['看得粗 4 张', .75, .89]]) for (const book of ['t1e', 't2d', 't3d', 't4d', 't2f', 't3f', 't4f', 't1g', 't2g', 't3g', 't4g']) {
    const { win } = measure(who, 500, { book });
    assert.ok(win > low && win < high, `${book} ${who} ${win}`);
  }
});

test('玩过主题局再玩“不限”：换到最近见得最少的一册', () => {
  let recent = [], n = 0, again = 0;
  for (let i = 0; i < 60; i++) {
    const seed = XZDeal.fresh(recent, () => Math.floor(XZDeal.chance('mix', n++) * 1e9), s => XZDeal.plan(s), i % 2 ? -1 : (i >> 1) % 4);
    const topics = XZDeal.plan(seed), cards = topics.flatMap(t => t.cards), last = recent[0]?.cards || [];
    if (i % 2) {
      const same = cards.filter(c => last.includes(c)).length;
      assert.ok(same <= 18, `重了 ${same} 张`);   // 还要顾到再往前几局，所以不一定是最少的那册
      again += same / 30;
    }
    recent = [{ seed, words: topics.map(t => t.word), cards }, ...recent].slice(0, XZDeal.RECALL);
  }
  assert.ok(again < 9, `平均重 ${again} 张`);
});

test('连着开同一主题：很少碰到上一局的词，图只重一部分', () => {
  XZThemes.forEach((_, k) => {
    let recent = [], n = 0, words = 0, cards = 0;
    for (let i = 0; i < 40; i++) {
      const seed = XZDeal.fresh(recent, () => Math.floor(XZDeal.chance('theme', k, n++) * 1e9), s => XZDeal.plan(s), k), topics = XZDeal.plan(seed);
      const now = { seed, words: topics.map(t => t.word), cards: topics.flatMap(t => t.cards) };
      if (recent[0]) {
        words += now.words.filter(w => recent[0].words.includes(w)).length;
        cards += now.cards.filter(c => recent[0].cards.includes(c)).length;
      }
      recent = [now, ...recent].slice(0, XZDeal.RECALL);
    }
    assert.ok(words <= 12, `${k} 重词 ${words}`);
    assert.ok(cards / 39 < 14, `${k} 重图 ${cards / 39}`);
  });
  assert.match(XZDeal.fresh([{ seed: '5', words: [] }], () => 7, s => XZDeal.plan(s), 0), /^t1g-7$/, '旧记录里没有图号也能开');
});

test('不合格的题组会被跳过，全都不合格则报错', () => {
  assert.equal(XZDeal.suits([['a'], ['a'], ['a']]), false);
  assert.equal(XZDeal.suits([['a', 'b'], ['b', 'a'], ['a', 'b']]), false);
  assert.equal(XZDeal.suits([['a'], ['b'], ['c']]), false);
  assert.equal(XZDeal.suits([['a'], ['a'], ['c']]), true);
  // 只有一张图时三席必然全同，整条路线都要换掉
  const good = XZRoutes[0], bad = [...good.slice(1), { word: '归途', cards: [IDS[9]] }];
  for (let s = 0; s < 20; s++) assert.equal(new Set(XZDeal.plan(s, [1, 2, 3], [bad, good]).flatMap(t => t.cards)).size, 36);
  assert.throws(() => XZDeal.plan(1, [1, 2, 3], [bad]));
});

test('指图：取自己未揭图里平均分最高的，不看黑暗席、张数和别人的勾', () => {
  let checked = 0;
  for (let seed = 0; seed < 200; seed++) {
    const t = XZDeal.plan(seed)[0];
    const mine = t.cards.slice(0, 3), other = t.cards.slice(4, 9);
    let a = sealRound({ word: t.word, cards: t.cards, picks: [mine, ...Object.values(t.rivals)], first: 1 });
    // 换掉玩家的暗选，再换掉另外两名对手的暗选
    let b = sealRound({ word: t.word, cards: t.cards, picks: [other, t.rivals[1], mine, other], first: 1 });
    const pa = XZAI.choosePoint(seatView(a, 1));
    assert.equal(pa, XZAI.choosePoint(seatView(b, 1)));
    const best = Math.max(...t.rivals[1].map(c => XZAI.common(t.word, c)));
    near(XZAI.common(t.word, pa), best);
    // 走到底：每一步都只换别人没揭开的暗选，副本相同则动作相同
    while (a.phase !== 'done') {
      const seat = a.turn, view = seatView(a, seat);
      const hidden = { ...a, picks: a.picks.map((p, s) => s === seat ? p : p.map(c => a.revealed.includes(c) ? c : 'x')) };
      assert.deepEqual(seatView(hidden, seat), view);
      const card = seat ? XZAI.choosePoint(view) : view.mine.find(c => !a.revealed.includes(c));
      assert.equal(seat ? XZAI.choosePoint(seatView(hidden, seat)) : card, card);
      a = pointCard(a, seat, card).state;
      checked++;
    }
  }
  assert.ok(checked > 800);
});

test('可解释的误判：对手指了没人附和的图，依据都来自这张图的标注', () => {
  let found = 0;
  for (let seed = 0; seed < 200; seed++) {
    const t = XZDeal.plan(seed)[0];
    let r = sealRound({ word: t.word, cards: t.cards, picks: [[t.rivals[1][0]], ...Object.values(t.rivals)], first: 1 });
    while (r.phase !== 'done') r = pointCard(r, r.turn, XZAI.choosePoint(seatView(r, r.turn))).state;
    for (const e of r.ledger.filter(x => x.fell)) {
      found++;
      const all = Object.values(XZFeatures[e.card]).flat();
      assert.ok(XZAI.whyPicked(t.word, e.card, e.seat).length || XZAI.quirky(t.word, e.card, e.seat, r.picks[e.seat]), '误判的一方有依据，或是出于偏爱');
      for (const s of [1, 2, 3]) {
        const o = XZAI.outlook(t.word, e.card, s);
        for (const f of [...o.found, ...o.seen, ...XZAI.whyPicked(t.word, e.card, s)]) assert.ok(all.includes(f));
        if (s !== e.seat) assert.ok(XZAI.score(t.word, e.card, s) <= 3.3 + 1e-9 || t.rivals[s].length === MAX_PICKS);
      }
    }
  }
  assert.ok(found > 50, `只出现 ${found} 次`);
});

test('对手的口吻：三人各不相同，依据都在图上，第二层联想来自另一组标注', () => {
  require('../js/voices.js');
  const { XZVoices: V } = globalThis, seen = [null, new Set(), new Set(), new Set()];
  let two = 0;
  for (const { word } of XZWords) for (const card of Object.keys(XZFeatures)) for (const s of [1, 2, 3]) {
    const hits = XZAI.ranked(word, card, s);
    assert.deepEqual(hits.map(h => h[1]), XZAI.whyPicked(word, card, s));
    if (!hits.length) continue;
    const text = V.tell(s, word, card, XZAI.favourite(s), hits, undefined, undefined, Number(card.slice(1)) % 7);
    assert.ok(!/[{}]|undefined/.test(text) && text.length <= 70, text);
    const [head] = text.split('：“');
    for (const [g, t] of hits.filter(h => h[0] === hits[0][0])) assert.ok(XZFeatures[card][g].includes(t) && head.includes(t));
    if (new Set(hits.map(h => h[0])).size > 1) two++;
    seen[s].add(text);
  }
  /* 三人看同一张图，各说各的，没有哪句联想出现两次 */
  for (const [word, card] of [['离开', 'p19'], ['寂静', 'p54']]) {
    const all = [1, 2, 3].map(s => XZAI.ranked(word, card, s)), { used, mains } = V.share(all);
    const quotes = [1, 2, 3].flatMap((s, i) => V.tell(s, word, card, XZAI.favourite(s), all[i], used, mains[i]).split('：“')[1].slice(0, -1).split('。').filter(Boolean).map(q => q.replace(new RegExp(`^(${[1, 2, 3].flatMap(k => V.MANNERS[k].join).join('|')})`), '')));
    assert.ok(quotes.length >= 3 && new Set(quotes).size === quotes.length, quotes.join('/'));
  }
  assert.ok(two > 500, `${two}`);
  for (const [a, b] of [[1, 2], [1, 3], [2, 3]]) assert.ok([...seen[a]].every(t => !seen[b].has(t)), '同一句话不会出自两个人');
});

test('对手的口吻：一轮里挨个换说法，几种没选的说法也都读得通', () => {
  const { XZVoices: V } = globalThis;
  for (const s of [1, 2, 3]) {
    const own = XZAI.ranked('归途', 'p10', s)[0][0], heads = Array.from({ length: 6 }, (_, turn) => V.tell(s, '归途', 'p10', own, XZAI.ranked('归途', 'p10', s), undefined, undefined, turn).split('：“')[0]);
    assert.equal(new Set(heads).size, 6, '一轮最多选六张，句句开头不同');
    const more = [0, 1, 2, 3].flatMap(t => [V.blank(s, '家', ['不安'], t), V.almost(s, '家', true, t), V.almost(s, '家', false, t), V.melt(s, '家', t)]);
    assert.ok(new Set(more).size >= 9 && more.every(x => x && x.length <= 40 && !/[{}]|undefined/.test(x)), more.join('\n'));
    assert.equal(V.tell(s, '归途', 'p10', own, XZAI.ranked('归途', 'p10', s)), V.tell(s, '归途', 'p10', own, XZAI.ranked('归途', 'p10', s)), '同一张图每次说的一样');
  }
});

test('理由：三十六个词每词两套、每套八句，每个关联项都有话说，读得通、不重样', () => {
  require('../js/voices.js');
  const { XZVoices } = globalThis, seen = new Set();
  assert.deepEqual(Object.keys(XZVoices.LINES), XZWords.map(w => w.word));
  assert.deepEqual(Object.keys(XZVoices.AGAIN), Object.keys(XZVoices.LINES));
  for (const w of XZWords) {
    for (const set of [XZVoices.LINES, XZVoices.AGAIN]) assert.equal(set[w.word].split('|').length, 8, w.word);
    for (const link of Object.values(w.links).flat()) assert.equal(new Set([1, 2, 3, 4].map(n => XZVoices.say(w.word, link, n))).size, 2, '两句都轮得到');
    for (const [link, line] of Object.entries(XZVoices.table[w.word]).flatMap(([l, two]) => two.map(x => [l, x]))) {
      assert.ok(line && line.length <= 16 && !/[。“”]/.test(line), `${w.word} ${link} ${line}`);
      assert.ok(!seen.has(line), line);
      seen.add(line);
    }
  }
});
