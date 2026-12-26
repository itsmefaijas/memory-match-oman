(function () {
  'use strict';
  var G = window.Game, $ = function (id) { return document.getElementById(id); }, s, t0 = 0, timer = null, hideT = null, BK = 'memory-oman-best';
  function bests() { try { return JSON.parse(localStorage.getItem(BK)) || {}; } catch (e) { return {}; } }
  function fmt(ms) { var x = Math.floor(ms / 1000); return Math.floor(x / 60) + ':' + (x % 60 < 10 ? '0' : '') + x % 60; }
  function showBest() { var b = bests()[$('level').value]; $('best').textContent = b ? 'Best: ' + b.moves + ' moves, ' + fmt(b.ms) : ''; }
  function build() {
    var box = $('board'); box.textContent = ''; box.style.gridTemplateColumns = 'repeat(' + s.cols + ',1fr)';
    s.cards.forEach(function (c, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'card3d'; b.dataset.i = i; b.setAttribute('aria-label', 'Hidden card ' + (i + 1));
      var back = document.createElement('div'); back.className = 'face back';
      var front = document.createElement('div'); front.className = 'face front'; front.appendChild(document.createTextNode(c.pic[0])); var sm = document.createElement('small'); sm.textContent = $('ar').checked ? c.pic[2] : c.pic[1]; if ($('ar').checked) sm.dir = 'rtl'; front.appendChild(sm);
      b.appendChild(back); b.appendChild(front); box.appendChild(b);
    });
  }
  function sync() {
    Array.prototype.forEach.call($('board').children, function (b, i) { var ok = s.matched.indexOf(i) >= 0, up = s.up.indexOf(i) >= 0; b.className = 'card3d' + (ok ? ' ok' : up ? ' up' : ''); b.setAttribute('aria-label', ok || up ? s.cards[i].pic[1] + (ok ? ', matched' : '') : 'Hidden card ' + (i + 1)); });
    $('moves').textContent = 'Moves ' + s.moves;
  }
  function start() { clearInterval(timer); clearTimeout(hideT); s = G.deal($('level').value); t0 = 0; $('time').textContent = '0:00'; $('win').textContent = ''; build(); sync(); showBest(); }
  $('board').addEventListener('click', function (e) {
    var b = e.target.closest('.card3d'); if (!b) return;
    if (s.up.length === 2) { clearTimeout(hideT); s = G.hide(s); }
    var r = G.flip(s, +b.dataset.i); if (r.event === 'ignore') return;
    if (!t0) { t0 = Date.now(); timer = setInterval(function () { $('time').textContent = fmt(Date.now() - t0); }, 500); }
    s = r.state; sync();
    if (r.event === 'miss') hideT = setTimeout(function () { s = G.hide(s); sync(); }, 900);
    if (r.event === 'win') {
      clearInterval(timer); var ms = Date.now() - t0, pairs = s.cards.length / 2, st = G.stars(s.moves, pairs), all = bests(), old = all[s.level];
      $('win').textContent = 'You found all ' + pairs + ' pairs in ' + s.moves + ' moves and ' + fmt(ms) + '. ' + new Array(st + 1).join('⭐');
      if (!old || s.moves < old.moves || (s.moves === old.moves && ms < old.ms)) { all[s.level] = { moves: s.moves, ms: ms }; try { localStorage.setItem(BK, JSON.stringify(all)); } catch (e2) {} $('win').textContent += ' New best!'; }
      showBest();
    }
  });
  $('new').onclick = start; $('level').onchange = start; $('ar').onchange = function () { var keep = s; build(); s = keep; sync(); };
  start();
})();
