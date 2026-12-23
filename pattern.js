/* Colour in the Flowmate+ pattern. Only the brand's own colours are on offer, and the mark itself never changes. */
(function () {
  var box = document.getElementById('pattern');
  if (!box) return;
  var C = { purple: '#8D5DF1', pink: '#FF7DBF', peach: '#FFE3D7', white: '#FFFFFF' }, names = Object.keys(C);
  var grid = box.querySelector('.fmp-grid'), says = box.querySelector('.fmp-say'), grounds = [].slice.call(box.querySelectorAll('[data-g]'));
  var N = 40, ground = 'white', tiles = [], NS = 'http://www.w3.org/2000/svg';
  function use(t, c) { t.c = c; t.style.color = C[c]; t.setAttribute('aria-label', 'Mark ' + (tiles.indexOf(t) + 1) + ', ' + c); }
  function able() { return names.filter(function (n) { return n !== ground; }); }
  function cols() { return getComputedStyle(grid).gridTemplateColumns.split(' ').length; }
  function start(i) { return able()[(i % cols() + (i / cols() | 0)) % 3]; }
  for (var i = 0; i < N; i++) (function () {
    var b = document.createElement('button'), s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
    b.type = 'button'; b.tabIndex = i ? -1 : 0; s.setAttribute('viewBox', '379 165 250 250'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#fm-mark');
    s.append(u); b.append(s); grid.append(b); tiles.push(b);
    b.onclick = function () { var a = able(); use(b, a[(a.indexOf(b.c) + 1) % a.length]); b.classList.remove('fmp-hit'); void b.offsetWidth; b.classList.add('fmp-hit'); };
  })();
  // one tab stop, then the arrow keys
  grid.addEventListener('keydown', function (e) {
    var at = tiles.indexOf(e.target), to = at + ({ ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols(), ArrowDown: cols() }[e.key] || 0);
    if (at < 0 || to === at || !tiles[to]) return;
    e.preventDefault(); tiles[at].tabIndex = -1; tiles[to].tabIndex = 0; tiles[to].focus();
  });
  function setGround(g) {
    var old = ground; ground = g; grid.style.background = C[g];
    grounds.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.g === g); });
    tiles.forEach(function (t) { use(t, t.c === g ? old : t.c); });
  }
  grounds.forEach(function (b) { b.onclick = function () { setGround(b.dataset.g); }; });
  box.querySelector('.fmp-mix').onclick = function () { tiles.forEach(function (t) { var a = able(); use(t, a[Math.random() * a.length | 0]); }); says.textContent = 'Colours mixed'; };
  box.querySelector('.fmp-back').onclick = function () { ground = 'white'; tiles.forEach(function (t, i) { use(t, start(i)); }); setGround('white'); says.textContent = 'Back to the start'; };
  tiles.forEach(function (t, i) { use(t, start(i)); });
})();
