'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const f of ['rules', 'scenes']) require(`../js/${f}.js`);
const { MAX_PICKS, createRound, togglePick, lockPicks } = globalThis.XZRules;
const fresh = () => createRound({ word: '题', cards: ['p01', 'p02', 'p03', 'p04', 'p05', 'p06', 'p07', 'p08', 'p09'] });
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
