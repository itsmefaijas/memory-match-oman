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
