'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('../js/rules.js');
require('../js/scenes.js');
require('../js/data.js');
const { MAX_PICKS, createRound, togglePick, lockPicks } = globalThis.XZRules;
const fresh = () => createRound(globalThis.XZTopics[0]);
const pickAll = (s, ids) => ids.reduce((acc, id) => togglePick(acc, id).state, s);

test('勾选、取消，且不改动旧状态', () => {
  const a = fresh();
  const b = togglePick(a, 'p01').state;
  assert.deepEqual(a.picks, []);
  assert.deepEqual(b.picks, ['p01']);
  assert.deepEqual(togglePick(b, 'p01').state.picks, []);
});

test('第七张被拒，取消一张后可再选', () => {
  const s = pickAll(fresh(), ['p01', 'p02', 'p03', 'p04', 'p05', 'p06']);
  assert.equal(s.picks.length, MAX_PICKS);
  const r = togglePick(s, 'p07');
  assert.equal(r.reason, 'full');
  assert.equal(r.state, s);
  assert.deepEqual(pickAll(s, ['p02', 'p07']).picks, ['p01', 'p03', 'p04', 'p05', 'p06', 'p07']);
});

test('空选不能锁定，锁定后不能改也不能重复锁', () => {
  assert.equal(lockPicks(fresh()).reason, 'empty');
  const s = lockPicks(pickAll(fresh(), ['p03'])).state;
  assert.equal(s.phase, 'locked');
  assert.equal(togglePick(s, 'p03').reason, 'locked');
  assert.equal(lockPicks(s).reason, 'locked');
});

test('盘外图号被拒', () => assert.equal(togglePick(fresh(), 'p99').reason, 'unknown'));

test('题库：每题九张不重复，图都存在，图中无 id 与外链', () => {
  for (const t of globalThis.XZTopics) {
    assert.equal(new Set(t.cards).size, 9);
    for (const id of t.cards) {
      const s = globalThis.XZScenes[id];
      assert.ok(s, id);
      assert.doesNotMatch(s.art, /\sid=|href|url\(|undefined|NaN/);
      assert.ok(!s.alt.includes(t.word), `${id} 的说明泄露了提示词`);
    }
  }
});
