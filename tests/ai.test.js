'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'scenes']) require(`../js/${f}.js`);
const { judge, opposites } = require('../tools/vet.js');
const { XZRules, XZScenes, XZFeatures, XZWords, XZGrids, XZAI, XZDeal } = globalThis;
const { MAX_PICKS, sealRound, pointCard, seatView } = XZRules;
const IDS = Object.keys(XZScenes);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('图与标注一一对应；图里无 id 与外链；说明不含提示词和情绪词', () => {
  assert.deepEqual(Object.keys(XZFeatures), IDS);
  assert.equal(new Set(IDS.map(id => XZScenes[id].art)).size, IDS.length);
  const moods = new Set(IDS.flatMap(id => XZFeatures[id].mood));
  for (const id of IDS) {
    assert.doesNotMatch(XZScenes[id].art, /\sid=|href|url\(|undefined|NaN/);
    for (const w of [...moods, ...XZWords.map(x => x.word)]) assert.ok(!XZScenes[id].alt.includes(w), `${id} 含 ${w}`);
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
    const picks = XZAI.choosePicks({ word: w.word, cards: IDS, seat, seed });
    assert.ok(picks.length >= 1 && picks.length <= MAX_PICKS && new Set(picks).size === picks.length);
    for (const c of picks) assert.ok(XZAI.score(w.word, c, seat) >= 2.7 - 1e-9);
    if (picks.length < MAX_PICKS) for (const c of IDS) if (XZAI.score(w.word, c, seat) > 3.3 + 1e-9) assert.ok(picks.includes(c));
    if (picks.some(c => XZAI.score(w.word, c, seat) < 3 + 1e-9)) flips++;
  }
  assert.ok(flips > 0, '扰动确实会改变临界图');
});

test('选图与九张图的摆放、席位外的信息无关', () => {
  const cards = XZGrids[0];
  for (const w of XZWords) for (const seat of [1, 2, 3]) {
    const ask = list => XZAI.choosePicks({ word: w.word, cards: list, seat, seed: 5 });
    assert.deepEqual(ask(cards), ask(cards.slice().reverse()));
  }
});

test('收录的题组：每半九张、互不重图，对每个词都通过预审', () => {
  assert.equal(XZGrids.length % 2, 0);
  for (let i = 0; i < XZGrids.length; i += 2) {
    assert.deepEqual([...XZGrids[i], ...XZGrids[i + 1]].sort(), IDS);
    assert.equal(XZGrids[i].length, 9);
  }
  for (const g of XZGrids) {
    assert.ok(opposites(g).length);
    for (const w of XZWords) assert.deepEqual(judge(w.word, g), [], `${w.word} ${g}`);
  }
});

test('一千个种子各发四题：题组合格、相邻不重图、四词不重复；重跑完全一致', () => {
  const run = () => Array.from({ length: 1000 }, (_, seed) => {
    const out = [];
    for (let i = 0; i < 4; i++) out.push(XZDeal.deal(seed, i, i ? out[i - 1].cards : []));
    return out;
  });
  const all = run();
  for (const game of all) {
    assert.equal(new Set(game.map(t => t.word)).size, 4);
    game.forEach((t, i) => {
      assert.ok(XZDeal.suits(t.rivals));
      assert.equal(new Set(t.cards).size, 9);
      if (i) assert.ok(!t.cards.some(c => game[i - 1].cards.includes(c)));
    });
  }
  assert.deepEqual(run(), all);
  assert.ok(new Set(all.map(g => g[0].cards.join())).size > 900, '不同种子不该总是同一局');
});

test('不合格的题组会被跳过，全都不合格则报错', () => {
  assert.equal(XZDeal.suits([['a'], ['a'], ['a']]), false);
  assert.equal(XZDeal.suits([['a', 'b'], ['b', 'a'], ['a', 'b']]), false);
  assert.equal(XZDeal.suits([['a'], ['b'], ['c']]), false);
  assert.equal(XZDeal.suits([['a'], ['a'], ['c']]), true);
  // 只有一张图时三席必然全同
  const bad = [IDS[9]];
  for (let s = 0; s < 20; s++) assert.deepEqual(XZDeal.deal(s, 0, [], [bad, XZGrids[0]]).cards.slice().sort(), XZGrids[0]);
  assert.throws(() => XZDeal.deal(1, 0, [], [bad]));
});

test('指图：取自己未揭图里平均分最高的，不看黑暗席、张数和别人的勾', () => {
  let checked = 0;
  for (let seed = 0; seed < 200; seed++) {
    const t = XZDeal.deal(seed, 0);
    const mine = t.cards.slice(0, 3), other = t.cards.slice(4, 9);
    let a = sealRound({ word: t.word, cards: t.cards, picks: [mine, ...t.rivals], first: 1 });
    // 换掉玩家的暗选，再换掉另外两名对手的暗选
    let b = sealRound({ word: t.word, cards: t.cards, picks: [other, t.rivals[0], mine, other], first: 1 });
    const pa = XZAI.choosePoint(seatView(a, 1));
    assert.equal(pa, XZAI.choosePoint(seatView(b, 1)));
    const best = Math.max(...t.rivals[0].map(c => XZAI.common(t.word, c)));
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
    const t = XZDeal.deal(seed, 0);
    let r = sealRound({ word: t.word, cards: t.cards, picks: [[t.rivals[0][0]], ...t.rivals], first: 1 });
    while (r.phase !== 'done') r = pointCard(r, r.turn, XZAI.choosePoint(seatView(r, r.turn))).state;
    for (const e of r.ledger.filter(x => x.fell)) {
      found++;
      const all = Object.values(XZFeatures[e.card]).flat();
      assert.ok(XZAI.whyPicked(t.word, e.card, e.seat).length, '误判的一方有依据');
      for (const s of [1, 2, 3]) {
        const o = XZAI.outlook(t.word, e.card, s);
        for (const f of [...o.found, ...o.seen, ...XZAI.whyPicked(t.word, e.card, s)]) assert.ok(all.includes(f));
        if (s !== e.seat) assert.ok(XZAI.score(t.word, e.card, s) <= 3.3 + 1e-9 || t.rivals[s - 1].length === MAX_PICKS);
      }
    }
  }
  assert.ok(found > 50, `只出现 ${found} 次`);
});
