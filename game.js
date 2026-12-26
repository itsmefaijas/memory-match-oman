/* Memory match game logic. Browser: window.Game. Node: require('./game.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Game = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var PICS = [
    ['🐪', 'Camel', 'جمل'], ['🌴', 'Date palm', 'نخلة'], ['⛵', 'Dhow', 'سفينة'], ['🏰', 'Old fort', 'حصن'], ['🕌', 'Mosque', 'مسجد'], ['🏜️', 'Desert dunes', 'صحراء'],
    ['🐢', 'Green turtle', 'سلحفاة'], ['☕', 'Kahwa', 'قهوة'], ['🌙', 'Crescent moon', 'هلال'], ['🐬', 'Dolphin', 'دلفين'], ['⛰️', 'Mountains', 'جبال'], ['🦅', 'Falcon', 'صقر'],
    ['🌹', 'Mountain rose', 'وردة'], ['🐐', 'Goat', 'ماعز'], ['🌊', 'Sea', 'بحر'], ['🍮', 'Halwa', 'حلوى'], ['🐟', 'Kingfish', 'سمك'], ['🌿', 'Frankincense tree', 'لبان']
  ];
  var LEVELS = { easy: { pairs: 6, cols: 4 }, medium: { pairs: 8, cols: 4 }, hard: { pairs: 12, cols: 6 }, expert: { pairs: 18, cols: 6 } };
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /** new game state */
  function deal(level, r) {
    r = r || Math.random; var L = LEVELS[level] || LEVELS.easy, picks = shuffle(PICS, r).slice(0, L.pairs), cards = [];
    picks.forEach(function (p, k) { cards.push({ pair: k, pic: p }, { pair: k, pic: p }); });
    return { level: level, cols: L.cols, cards: shuffle(cards, r), up: [], matched: [], moves: 0, done: false };
  }
  /** flip card i; returns {state, event: 'flip'|'match'|'miss'|'ignore'|'win'} — on 'miss' call hide() after a short delay */
  function flip(s, i) {
    if (s.done || s.matched.indexOf(i) >= 0 || s.up.indexOf(i) >= 0 || s.up.length >= 2 || i < 0 || i >= s.cards.length) return { state: s, event: 'ignore' };
    var up = s.up.concat(i), n = Object.assign({}, s, { up: up });
    if (up.length < 2) return { state: n, event: 'flip' };
    n.moves = s.moves + 1;
    if (s.cards[up[0]].pair === s.cards[up[1]].pair) { n.matched = s.matched.concat(up); n.up = []; n.done = n.matched.length === s.cards.length; return { state: n, event: n.done ? 'win' : 'match' }; }
    return { state: n, event: 'miss' };
  }
  function hide(s) { return Object.assign({}, s, { up: [] }); }
  /** 3 stars at most pairs×1.5 moves, 2 at pairs×2.2, else 1 */
  function stars(moves, pairs) { return moves <= Math.ceil(pairs * 1.5) ? 3 : moves <= Math.ceil(pairs * 2.2) ? 2 : 1; }
  return { PICS: PICS, LEVELS: LEVELS, rng: rng, shuffle: shuffle, deal: deal, flip: flip, hide: hide, stars: stars };
});
