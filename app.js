(function () {
  'use strict';
  var G = window.Game, $ = function (id) { return document.getElementById(id); }, s, t0 = 0, timer = null, hideT = null, BK = 'memory-oman-best', PK = 'memory-oman-played', seed = null, players = 1, turn = 0, pscore = [0, 0], streak = 0, bestStreak = 0, ac = null, limit = 0, locked = false;
  Object.keys(G.DECKS).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = G.DECKS[k].name; $('deck').appendChild(o); });
  function key() { return $('deck').value + '-' + $('mode').value + '-' + $('level').value; }
  function beep(f, d) { if (!$('sound').checked) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = 0.05; o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + (d || 0.08)); } catch (e) {} }
  function played() { try { return JSON.parse(localStorage.getItem(PK)) || { games: 0, wins: 0 }; } catch (e) { return { games: 0, wins: 0 }; } }
  function paintPlayed() { var p = played(); $('played').textContent = p.games ? 'You have finished ' + p.games + (p.games === 1 ? ' game' : ' games') + ' here.' : ''; }
  function bests() { try { return JSON.parse(localStorage.getItem(BK)) || {}; } catch (e) { return {}; } }
  function fmt(ms) { var x = Math.floor(ms / 1000); return Math.floor(x / 60) + ':' + (x % 60 < 10 ? '0' : '') + x % 60; }
  function showBest() { var b = bests()[key()]; $('best').textContent = b ? 'Best: ' + b.moves + ' moves, ' + fmt(b.ms) : ''; }
  function build() {
    var box = $('board'); box.textContent = ''; box.style.gridTemplateColumns = 'repeat(' + s.cols + ',1fr)';
    s.cards.forEach(function (c, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'card3d'; b.dataset.i = i; b.setAttribute('aria-label', 'Hidden card ' + (i + 1));
      var back = document.createElement('div'); back.className = 'face back';
      var front = document.createElement('div'); front.className = 'face front' + (c.face === 'word' ? ' word' : ''); var local = $('ar').checked, isNum = $('deck').value === 'numbers';
      if (c.face === 'word') { var wd = document.createElement('span'); wd.className = 'w'; wd.textContent = isNum ? c.pic[2] : (local ? c.pic[2] : c.pic[1]); if (/[\u0600-\u06FF]/.test(wd.textContent)) wd.dir = 'rtl'; front.appendChild(wd); }
      else { front.appendChild(document.createTextNode(c.pic[0])); var sm = document.createElement('small'); sm.textContent = local ? c.pic[2] : c.pic[1]; if (/[\u0600-\u06FF]/.test(sm.textContent)) sm.dir = 'rtl'; front.appendChild(sm); }
      b.appendChild(back); b.appendChild(front); box.appendChild(b);
    });
  }
  function sync() {
    Array.prototype.forEach.call($('board').children, function (b, i) { var ok = s.matched.indexOf(i) >= 0, up = s.up.indexOf(i) >= 0; b.className = 'card3d' + (ok ? ' ok' : up ? ' up' : ''); b.setAttribute('aria-label', ok || up ? s.cards[i].pic[1] + (ok ? ', matched' : '') : 'Hidden card ' + (i + 1)); });
    $('moves').textContent = 'Moves ' + s.moves; $('streak').textContent = streak > 1 ? '🔥 ' + streak + ' in a row' : '';
    if (players > 1) { $('p0').textContent = 'Player 1: ' + pscore[0]; $('p1').textContent = 'Player 2: ' + pscore[1]; $('p0').className = turn === 0 ? 'turn' : ''; $('p1').className = turn === 1 ? 'turn' : ''; }
  }
  function start(daySeed) {
    clearInterval(timer); clearTimeout(hideT); seed = daySeed || null; s = G.deal($('level').value, seed ? G.rng(seed) : null, { deck: $('deck').value, mode: $('mode').value });
    t0 = 0; players = +$('players').value; turn = 0; pscore = [0, 0]; streak = 0; bestStreak = 0; $('pl').hidden = players < 2; limit = $('timed').checked ? s.cards.length / 2 * 8 : 0;
    $('time').textContent = limit ? fmt(limit * 1000) : '0:00'; $('win').textContent = seed ? "Today's game: everyone gets this same layout." : ''; build(); sync(); showBest(); paintPlayed();
    if ($('peek').checked) { locked = true; Array.prototype.forEach.call($('board').children, function (b) { b.classList.add('up'); }); setTimeout(function () { locked = false; sync(); }, 3000); } else locked = false;
  }
  function tickClock() { var el = Date.now() - t0; if (limit) { var left = limit * 1000 - el; $('time').textContent = fmt(Math.max(0, left)); $('time').classList.toggle('low', left < 10000); if (left <= 0) { clearInterval(timer); s = Object.assign({}, s, { done: true }); $('win').textContent = "⏰ Time's up! You found " + s.matched.length / 2 + ' of ' + s.cards.length / 2 + ' pairs.'; beep(180, 0.3); } } else $('time').textContent = fmt(el); }
  $('board').addEventListener('click', function (e) {
    var b = e.target.closest('.card3d'); if (!b || locked) return;
    if (s.up.length === 2) { clearTimeout(hideT); s = G.hide(s); }
    var r = G.flip(s, +b.dataset.i); if (r.event === 'ignore') return;
    if (!t0) { t0 = Date.now(); timer = setInterval(tickClock, 250); }
    if (r.event === 'match' || r.event === 'win') { streak++; bestStreak = Math.max(bestStreak, streak); pscore[turn]++; beep(660); setTimeout(function () { beep(880); }, 90); }
    else if (r.event === 'miss') { streak = 0; beep(220); } else beep(440, 0.03);
    if (players > 1) turn = G.nextPlayer(r.event, turn, players);
    s = r.state; sync();
    if (r.event === 'miss') hideT = setTimeout(function () { s = G.hide(s); sync(); }, 900);
    if (r.event === 'win') {
      clearInterval(timer); var ms = Date.now() - t0, pairs = s.cards.length / 2, st = G.stars(s.moves, pairs), all = bests(), k = key(), old = all[k], pl = played(); pl.games++; try { localStorage.setItem(PK, JSON.stringify(pl)); } catch (e3) {}
      if (players > 1) { $('win').textContent = pscore[0] === pscore[1] ? '🤝 A tie, ' + pscore[0] + ' pairs each!' : '🏆 Player ' + (pscore[0] > pscore[1] ? 1 : 2) + ' wins, ' + Math.max.apply(null, pscore) + ' pairs to ' + Math.min.apply(null, pscore) + '.'; paintPlayed(); return; }
      $('win').textContent = 'You found all ' + pairs + ' pairs in ' + s.moves + ' moves and ' + fmt(ms) + '. ' + new Array(st + 1).join('⭐') + (bestStreak > 2 ? ' Longest run: ' + bestStreak + ' pairs in a row.' : '') + (limit ? ' Score ' + G.points(s.moves, pairs, Math.round(limit - ms / 1000)) + '.' : '');
      if (!old || s.moves < old.moves || (s.moves === old.moves && ms < old.ms)) { all[k] = { moves: s.moves, ms: ms }; try { localStorage.setItem(BK, JSON.stringify(all)); } catch (e2) {} $('win').textContent += ' New best!'; }
      showBest(); paintPlayed(); beep(990, 0.25);
    }
  });
  $('new').onclick = function () { start(); }; ['level', 'deck', 'mode', 'players', 'timed'].forEach(function (k) { $(k).onchange = function () { start(); }; });
  $('daily').onclick = function () { var d = new Date(); start(G.seedFor(d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate() + key())); }; $('ar').onchange = function () { var keep = s; build(); s = keep; sync(); };
  start();
})();
