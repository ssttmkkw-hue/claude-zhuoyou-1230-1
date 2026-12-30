'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'scenes', 'scenes2', 'scenes3', 'scenes4', 'scenes5', 'features', 'data', 'ai', 'asks', 'talk']) require(`../js/${f}.js`);
const { XZTalk, XZWords, XZAsks, XZFeatures } = globalThis;
const x = (who, bets = [], card = 'p01') => ({ card, who, bets });

test('话头：每个词、每种情形都有好几句，不重样，放得进两行；押过的图先问押图的人', () => {
  for (const { word } of XZWords) for (const [names, me] of [[['甲', '乙'], null], [['你', '朋友'], 0], [['朋友', '你'], 1]]) {
    for (const [who, bets] of [[[0], []], [[1], []], [[0], [0]], [[1], [1]], [[0, 1], []], [[0, 1], [0, 1]]]) {
      const list = XZTalk.questions(x(who, bets), { word, seed: '27', names, me });
      assert.ok(list.length >= 4);
      assert.equal(new Set(list).size, list.length);
      for (const q of list) assert.ok(q.length <= 28 && !/undefined/.test(q), q);
      if (who.length === 1 && bets.length) assert.match(list[0], /最有把握/);
      assert.deepEqual(XZTalk.questions(x(who, bets), { word, seed: '27', names, me }), list, '同一局同一张图次序不变');
    }
  }
});

test('不在一处时，话头不会叫甲乙，也分得清是谁选的', () => {
  const mine = XZTalk.questions(x([0]), { word: '家', seed: '1', names: ['你', '朋友'], me: 0 });
  const theirs = XZTalk.questions(x([0]), { word: '家', seed: '1', names: ['朋友', '你'], me: 1 });
  assert.ok(![...mine, ...theirs].some(q => /[甲乙]/.test(q)));
  assert.ok(mine.some(q => /你是怎么想到/.test(q)) && theirs.some(q => /问问朋友/.test(q)));
});

test('每幅画都有自己的两句话头：不重样，够短，不提词，也不叫甲乙', () => {
  assert.deepEqual(Object.keys(XZAsks), Object.keys(XZFeatures));
  const all = Object.values(XZAsks).map(s => s.split('|'));
  assert.ok(all.every(l => l.length === 2));
  assert.equal(new Set(all.flat()).size, all.length * 2);
  for (const q of all.flat()) assert.ok(q.length <= 20 && q.endsWith('？') && !/[甲乙]|你们|你俩|提示词/.test(q), q);
});

test('话头先问画：没押过的图头一句就问画里的东西，第三句再问一句；都选了不点名，单选先问选图的人', () => {
  const firsts = new Set();
  for (const card of Object.keys(XZAsks)) {
    const own = XZAsks[card].split('|'), of = (who, bets, me = null) => XZTalk.questions(x(who, bets, card), { word: '家', seed: '9', names: me === null ? ['甲', '乙'] : ['你', '朋友'], me });
    const both = of([0, 1], []), lone = of([1], []), bet = of([0], [0]), far = of([0], [], 0);
    firsts.add(own.indexOf(both[0]));
    assert.deepEqual([both[0], both[2]].sort(), own.slice().sort());
    assert.deepEqual([lone[0], lone[2]].sort(), own.map(q => `乙，${q}`).sort());
    assert.match(bet[0], /最有把握/);
    assert.ok(own.map(q => `甲，${q}`).includes(bet[1]));
    assert.ok(own.map(q => `问问朋友：${q}`).includes(far[0]));
    assert.ok([...both, ...lone, ...bet, ...far].every(q => q.length <= 28));
  }
  assert.equal(firsts.size, 2, '不总是同一句打头');
});
