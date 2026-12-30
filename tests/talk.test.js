'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'scenes', 'scenes2', 'scenes3', 'scenes4', 'features', 'data', 'ai', 'talk']) require(`../js/${f}.js`);
const { XZTalk, XZWords } = globalThis;
const x = (who, bets = []) => ({ card: 'p01', who, bets });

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
