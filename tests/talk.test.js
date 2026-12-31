'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'scenes', 'scenes2', 'scenes3', 'scenes4', 'scenes5', 'scenes6', 'scenes7', 'features', 'data', 'ai', 'asks', 'talk']) require(`../js/${f}.js`);
const { XZTalk, XZWords, XZAsks, XZWordAsks, XZFeatures } = globalThis;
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

test('每幅画三句、每个词两句话头：不重样，够短，不叫甲乙；画的不提词', () => {
  assert.deepEqual(Object.keys(XZAsks), Object.keys(XZFeatures));
  assert.deepEqual(Object.keys(XZWordAsks).sort(), XZWords.map(w => w.word).sort());
  const all = Object.values(XZAsks).map(s => s.split('|')), words = Object.values(XZWordAsks).map(s => s.split('|'));
  assert.ok(all.every(l => l.length === 3) && words.every(l => l.length === 2));
  const flat = [...all, ...words].flat();
  assert.equal(new Set(flat).size, all.length * 3 + words.length * 2);
  for (const q of flat) assert.ok(q.length <= 20 && q.endsWith('？') && !/[甲乙]|你们|你俩|提示词|[“”]/.test(q), q);
});

const ask = (who, card, { bets = [], me = null, word = '家', seed = '9', past } = {}) =>
  XZTalk.questions(x(who, bets, card), { word, seed, names: me === null ? ['甲', '乙'] : ['你', '朋友'], me, past });

test('话头先问画，再问画和这轮的词；都选了不点名，单选先问选图的人', () => {
  const firsts = new Set(), about = XZWordAsks['家'].split('|');
  for (const card of Object.keys(XZAsks)) {
    const own = XZAsks[card].split('|'), at = (list, ...n) => n.map(i => list[i]).sort(), all = (list, f) => list.map(f).sort();
    const both = ask([0, 1], card), lone = ask([1], card), bet = ask([0], card, { bets: [0] }), far = ask([0], card, { me: 0 });
    firsts.add(own.indexOf(both[0]));
    assert.deepEqual(at(both, 0, 2, 4), all(own, q => q));
    assert.deepEqual(at(both, 1, 5), all(about, q => q));
    assert.deepEqual(at(lone, 0, 2, 4), all(own, q => `乙，${q}`));
    assert.match(bet[0], /最有把握/);
    assert.deepEqual(at(bet, 1, 3, 5), all(own, q => `甲，${q}`));
    assert.deepEqual(at(far, 0, 2, 4), all(own, q => `问问朋友：${q}`));
    assert.ok([...both, ...lone, ...bet, ...far].every(q => q.length <= 28));
  }
  assert.equal(firsts.size, 3, '不总是同一句打头');
});

test('再见到同一幅：不管哪一局、谁选的，连着三回打头的都不同；和同一个人见过就比一比上回的词', () => {
  for (const card of Object.keys(XZAsks)) {
    const heads = [0, 1, 2, 3].map(times => ask([0, 1], card, { seed: `1c-${times * 7}`, past: { times, word: '' } })[0]);
    assert.equal(new Set(heads.slice(0, 3)).size, 3);
    assert.equal(heads[3], heads[0]);
  }
  const twice = [0, 1].map(times => ask([0, 1], 'p01', { past: { times, word: '' } })[1]);
  assert.notEqual(twice[0], twice[1], '同一个词也换一句');
  assert.equal(ask([0], 'p01', { past: { times: 1, word: '归途' } })[1], '上回它配“归途”，这回配“家”，看法变了吗？');
  assert.match(ask([0], 'p01', { past: { times: 1, word: '家' } })[1], /^上回也是“家”/);
  assert.match(ask([0], 'p01', { bets: [0], past: { times: 1, word: '归途' } })[2], /^上回它配/);
  for (const a of XZWords) for (const w of ['归途', a.word]) {
    const list = ask([0, 1], 'p01', { me: 0, word: a.word, past: { times: 2, word: w } });
    assert.ok(list.every(q => q.length <= 28 && !/undefined/.test(q)));
    assert.equal(new Set(list).size, list.length);
  }
});
