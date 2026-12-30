/* 三档难度：不偷看、可重现、强弱次序正确；标准档与设计稿算法一致。 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { playOut, measure, PLAYERS } = require('../tools/balance.js');
const { XZAI, XZDeal, XZGame, XZRules } = globalThis;
const LEVELS = Object.keys(XZAI.LEVELS);

test('标准档就是设计稿算法：不写难度与写 normal 完全相同', () => {
  for (let s = 0; s < 200; s++) assert.deepEqual(XZDeal.plan(s, [1, 2, 3], undefined, 'normal'), XZDeal.plan(s));
  const { others, bar, least, most, shaky } = XZAI.LEVELS.normal;
  assert.deepEqual([others, bar, least, most, !!shaky], [0, 3, 1, 6, false]);
});

test('每档单人双人各三百个种子：题组合格、不重图、张数合规、可重现', () => {
  for (const level of LEVELS) for (const seats of [[1, 2, 3], [1, 3]]) for (let i = 0; i < 300; i++) {
    const s = i % 2 ? `2-${i}` : i;
    const topics = XZDeal.plan(s, seats, undefined, level);
    assert.equal(new Set(topics.flatMap(t => t.cards)).size, 36);
    for (const t of topics) {
      const rivals = Object.values(t.rivals);
      assert.ok(XZDeal.suits(rivals));
      for (const p of rivals) assert.ok(p.length >= XZAI.LEVELS[level].least && p.length <= XZAI.LEVELS[level].most);
    }
    if (i < 50) assert.deepEqual(XZDeal.plan(s, seats, undefined, level), topics);
  }
});

test('每档都不偷看：换掉别人没揭开的暗选，指图不变；轻松档先指最没把握的', () => {
  let checked = 0;
  for (const level of LEVELS) for (let s = 0; s < 100; s++) {
    const { word, cards, rivals } = XZDeal.plan(s, [1, 2, 3], undefined, level)[0];
    const seal = mine => XZRules.sealRound({ word, cards, picks: [mine, rivals[1], rivals[2], rivals[3]], first: 1 });
    const ask = round => XZAI.choosePoint(XZRules.seatView(round, 1), level);
    const a = seal(cards.slice(0, 2)), b = seal(cards.slice(5, 7));
    if (a.dark !== b.dark) continue;
    checked++;
    assert.equal(ask(a), ask(b));
    const sure = rivals[1].map(c => XZAI.common(word, c));
    assert.equal(XZAI.common(word, ask(a)), (level === 'easy' ? Math.min : Math.max)(...sure));
  }
  assert.ok(checked > 200);
});

test('难度次序：轻松、标准、较难，同一名替身的胜率依次下降，且较难仍赢得了', () => {
  const win = (name, level) => measure(name, 200, { level }).win;
  const rough = LEVELS.map(l => win('看得粗 4 张', l));
  assert.ok(rough[0] > rough[1] + .05 && rough[1] > rough[2] + .2, rough.join());
  assert.ok(win('看得准 4 张', 'hard') > .5);
});

test('存档带难度；没有难度的旧档按标准读，乱写的作废', () => {
  for (const level of LEVELS) {
    const game = playOut('s1', PLAYERS['看得粗 4 张'], { level });
    assert.deepEqual(XZGame.unpack(XZGame.pack(game)), game);
  }
  const d = JSON.parse(XZGame.pack(playOut('s1', PLAYERS['看得粗 4 张'])));
  delete d.level;
  assert.equal(XZGame.unpack(JSON.stringify(d)).level, 'normal');
  for (const level of ['constructor', 'mean', null, 3]) assert.equal(XZGame.unpack(JSON.stringify({ ...d, level })), null);
});
