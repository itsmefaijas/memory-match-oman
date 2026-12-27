const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../game.js');
test('deal', () => {
  for (const [lvl, L] of Object.entries(G.LEVELS)) { const s = G.deal(lvl, G.rng(3)); assert.equal(s.cards.length, L.pairs * 2); const counts = {}; s.cards.forEach(c => counts[c.pair] = (counts[c.pair] || 0) + 1); assert.ok(Object.values(counts).every(v => v === 2)); }
  assert.equal(new Set(G.PICS.map(p => p[0])).size, 18);
});
test('flip rules', () => {
  let s = G.deal('easy', G.rng(1)); const a = 0, b = s.cards.findIndex((c, i) => i !== 0 && c.pair === s.cards[0].pair), x = s.cards.findIndex(c => c.pair !== s.cards[0].pair);
  let r = G.flip(s, a); assert.equal(r.event, 'flip'); assert.equal(G.flip(r.state, a).event, 'ignore');
  r = G.flip(r.state, x); assert.equal(r.event, 'miss'); assert.equal(r.state.moves, 1); assert.equal(G.flip(r.state, b).event, 'ignore');
  s = G.hide(r.state); r = G.flip(G.flip(s, a).state, b); assert.equal(r.event, 'match'); assert.deepEqual(r.state.matched, [a, b]); assert.equal(G.flip(r.state, a).event, 'ignore');
});
test('perfect game and stars', () => {
  let s = G.deal('medium', G.rng(9)), ev;
  for (let p = 0; p < 8; p++) { const idx = s.cards.map((c, i) => c.pair === p ? i : -1).filter(i => i >= 0); s = G.flip(s, idx[0]).state; const r = G.flip(s, idx[1]); s = r.state; ev = r.event; }
  assert.equal(ev, 'win'); assert.equal(s.moves, 8); assert.ok(s.done);
  assert.equal(G.stars(8, 8), 3); assert.equal(G.stars(17, 8), 2); assert.equal(G.stars(30, 8), 1);
});
test('decks and word mode', () => {
  for (const [k, d] of Object.entries(G.DECKS)) { assert.equal(d.pics.length, 18, k); assert.equal(new Set(d.pics.map(p => p[0])).size, 18, k); const s = G.deal('expert', G.rng(4), { deck: k }); assert.equal(s.cards.length, 36); }
  const w = G.deal('easy', G.rng(2), { deck: 'numbers', mode: 'word' }); assert.equal(w.cards.filter(c => c.face === 'word').length, 6);
  for (let p = 0; p < 6; p++) { const two = w.cards.filter(c => c.pair === p); assert.deepEqual(two.map(c => c.face).sort(), ['pic', 'word']); }
  assert.equal(G.deal('easy', G.rng(2)).cards.every(c => c.face === 'pic'), true);
});
test('players, daily seed, memory, points', () => {
  assert.equal(G.nextPlayer('miss', 0, 2), 1); assert.equal(G.nextPlayer('match', 1, 2), 1); assert.equal(G.nextPlayer('miss', 1, 2), 0);
  assert.equal(G.seedFor('2026-12-27'), G.seedFor('2026-12-27')); assert.notEqual(G.seedFor('2026-12-27'), G.seedFor('2026-12-28'));
  const s = G.deal('easy', G.rng(1)), a = 0, b = s.cards.findIndex((c, i) => i && c.pair === s.cards[0].pair);
  assert.deepEqual(G.known(s, [a, b, 3]).length, s.cards[3].pair === s.cards[0].pair ? 0 : 1);
  assert.equal(G.points(6, 6, 0), 600); assert.equal(G.points(10, 6, 10), 600 - 60 + 50);
});
