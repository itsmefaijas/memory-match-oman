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
  var DECKS = {
    oman: { name: 'Oman and the Gulf', pics: PICS },
    kerala: { name: 'Kerala', pics: [['🐘', 'Elephant', 'ആന'], ['🥥', 'Coconut', 'തേങ്ങ'], ['🛶', 'Houseboat', 'വള്ളം'], ['🍌', 'Banana', 'പഴം'], ['🌧️', 'Monsoon', 'മഴ'], ['🐟', 'Fish curry', 'മീൻ'], ['🌺', 'Hibiscus', 'ചെമ്പരത്തി'], ['🍛', 'Sadya', 'സദ്യ'], ['🦜', 'Parrot', 'തത്ത'], ['🌴', 'Coconut palm', 'തെങ്ങ്'], ['🏖️', 'Beach', 'കടപ്പുറം'], ['☕', 'Tea', 'ചായ'], ['🪔', 'Oil lamp', 'നിലവിളക്ക്'], ['🥭', 'Mango', 'മാങ്ങ'], ['🐄', 'Cow', 'പശു'], ['🌾', 'Paddy', 'നെല്ല്'], ['🦋', 'Butterfly', 'പൂമ്പാറ്റ'], ['🌶️', 'Chilli', 'മുളക്']] },
    food: { name: 'Food', pics: [['🍎', 'Apple', 'تفاحة'], ['🍞', 'Bread', 'خبز'], ['🧀', 'Cheese', 'جبن'], ['🍇', 'Grapes', 'عنب'], ['🍉', 'Watermelon', 'بطيخ'], ['🥚', 'Egg', 'بيضة'], ['🍋', 'Lemon', 'ليمون'], ['🍯', 'Honey', 'عسل'], ['🥛', 'Milk', 'حليب'], ['🍚', 'Rice', 'أرز'], ['🍊', 'Orange', 'برتقال'], ['🍓', 'Strawberry', 'فراولة'], ['🥕', 'Carrot', 'جزر'], ['🧅', 'Onion', 'بصل'], ['🍅', 'Tomato', 'طماطم'], ['🥒', 'Cucumber', 'خيار'], ['🍪', 'Biscuit', 'بسكويت'], ['🧃', 'Juice', 'عصير']] },
    numbers: { name: 'Arabic numbers', pics: [['1', 'One', '١'], ['2', 'Two', '٢'], ['3', 'Three', '٣'], ['4', 'Four', '٤'], ['5', 'Five', '٥'], ['6', 'Six', '٦'], ['7', 'Seven', '٧'], ['8', 'Eight', '٨'], ['9', 'Nine', '٩'], ['10', 'Ten', '١٠'], ['11', 'Eleven', '١١'], ['12', 'Twelve', '١٢'], ['20', 'Twenty', '٢٠'], ['30', 'Thirty', '٣٠'], ['50', 'Fifty', '٥٠'], ['100', 'Hundred', '١٠٠'], ['15', 'Fifteen', '١٥'], ['25', 'Twenty-five', '٢٥']] }
  };
  var LEVELS = { easy: { pairs: 6, cols: 4 }, medium: { pairs: 8, cols: 4 }, hard: { pairs: 12, cols: 6 }, expert: { pairs: 18, cols: 6 } };
  function rng(seed) { var s = (seed >>> 0) || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /** new game state */
  /** opts.deck picks the pictures; opts.mode 'word' pairs each picture with its word (card.face 'pic' or 'word') */
  function deal(level, r, opts) {
    r = r || Math.random; opts = opts || {}; var L = LEVELS[level] || LEVELS.easy, deck = (DECKS[opts.deck] || DECKS.oman).pics, picks = shuffle(deck, r).slice(0, L.pairs), cards = [], word = opts.mode === 'word';
    picks.forEach(function (p, k) { cards.push({ pair: k, pic: p, face: 'pic' }, { pair: k, pic: p, face: word ? 'word' : 'pic' }); });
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
  /** whose turn after an event in a game for n players (a match keeps the turn) */
  function nextPlayer(event, cur, n) { return event === 'miss' ? (cur + 1) % n : cur; }
  /** a seed from a date, so everyone gets the same daily layout */
  function seedFor(ymd) { var h = 17; String(ymd).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h || 1; }
  /** cards already seen once, whose partner has also been seen: the pairs a sharp memory could take now */
  function known(s, seen) { var byPair = {}; seen.forEach(function (i) { if (s.matched.indexOf(i) >= 0) return; var p = s.cards[i].pair; (byPair[p] = byPair[p] || []).push(i); }); return Object.keys(byPair).filter(function (p) { return byPair[p].length === 2; }).map(function (p) { return byPair[p]; }); }
  /** a score for timed play: more for fewer moves and more time left */
  function points(moves, pairs, secLeft) { return Math.max(0, pairs * 100 - Math.max(0, moves - pairs) * 15 + Math.max(0, secLeft) * 5); }
  return { DECKS: DECKS, nextPlayer: nextPlayer, seedFor: seedFor, known: known, points: points, PICS: PICS, LEVELS: LEVELS, rng: rng, shuffle: shuffle, deal: deal, flip: flip, hide: hide, stars: stars };
});
