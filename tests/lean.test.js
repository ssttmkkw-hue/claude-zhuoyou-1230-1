'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { play, LEANERS, leanings } = require('../tools/pairs.js');
const { XZLean: L, XZFeatures, XZWords } = globalThis;

const near = (word, card, g) => XZFeatures[card][g].some(f => XZWords.find(w => w.word === word).links[g].includes(f));

test('从哪儿想起：张数、举证的图都对得上，看不出偏向就不举', () => {
  let told = 0;
  for (const who of Object.values(LEANERS)) for (let i = 0; i < 30; i++) {
    const game = play(`${i % 3 + 1}c-${i}`, [who, who]);
    L.ofGame(game).forEach((x, s) => {
      if (!x.group) return assert.deepEqual(L.say(x), { head: '看不出偏向哪一样' });
      told++;
      const picks = game.rounds.flatMap(t => t.sealed[s].picks.map(card => ({ word: t.topic.word, card })));
      assert.equal(x.of, 16);
      assert.equal(x.count, picks.filter(p => near(p.word, p.card, x.group)).length);
      assert.ok(x.count > x.luck, '要比闭着眼选的多');
      assert.ok(picks.some(p => p.word === x.proof.word && p.card === x.proof.card), '举的是自己选过的图');
      assert.ok(x.proof.found.length && x.proof.found.every(f => XZFeatures[x.proof.card][x.group].includes(f)));
      assert.doesNotMatch(Object.values(L.say(x)).join(), /undefined|null|NaN/);
    });
  }
  assert.ok(told > 100);
});

test('从哪儿想起：只认一样的看得出来，乱选的多半不下结论', () => {
  for (const [name, g] of [['只认物件，杂念五成', 'thing'], ['只认感觉，杂念五成', 'mood'], ['只认摆法，杂念五成', 'view']]) assert.ok(leanings(LEANERS[name], 60)[g] > .85, name);
  assert.ok(leanings(LEANERS['乱选'], 100).null > .8);
});

test('从哪儿想起：几局合起来看，有偏向的更认得出，没偏向的更少误判；只有一局时和单看一样', () => {
  for (const name of ['偏感觉，杂念五成', '偏摆法，杂念五成']) {
    const g = name[1] === '感' ? 'mood' : 'view', one = leanings(LEANERS[name], 100)[g], five = leanings(LEANERS[name], 120, 5)[g];
    assert.ok(five > one + .1, `${name} ${one} → ${five}`);
  }
  for (const name of ['乱选', '三样都看，杂念五成']) {
    const one = leanings(LEANERS[name], 100).null, five = leanings(LEANERS[name], 120, 5).null;
    assert.ok(five > one, `${name} ${one} → ${five}`);
  }
});

test('从哪儿想起：全都沾边或全不沾边时不判；两人放在一起的话分四种', () => {
  const word = XZWords[0].word, cards = Object.keys(XZFeatures).filter(c => ['thing', 'mood', 'view'].every(g => !near(word, c, g))).slice(0, 9);
  assert.ok(cards.length > 4);
  assert.deepEqual(L.read([{ word, cards, picks: cards.slice(0, 4) }]), { group: null });
  const [t, m, n] = [{ group: 'thing' }, { group: 'mood' }, { group: null }];
  assert.match(L.together([t, t]), /同一处/);
  assert.match(L.together([t, m]), /不一样/);
  assert.equal(L.together([t, n]), '');
  assert.match(L.together([n, n]), /看不出/);
});
