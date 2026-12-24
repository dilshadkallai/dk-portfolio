/* Linqhaul: move trucks through four stages. A stage holds six, a press moves up to two, and one new truck arrives after every move. */
(function () {
  var box = document.getElementById('yard');
  if (!box) return;
  var CAP = 6, GOAL = 12, NAMES = ['The gate', 'Weighing', 'Loading', 'The exit'], $ = function (q) { return box.querySelector(q); };
  var cards = [].slice.call(box.querySelectorAll('.yd-list li')), say = $('.yd-say'), tip = $('.yd-tip'), s, moves, best;
  // state: four queues, trucks on the road, trucks out
  function step(a, i) {
    var n = Math.min(2, a[i], i < 3 ? CAP - a[i + 1] : 2);
    if (!n) return null;
    var b = a.slice(); b[i] -= n; if (i < 3) b[i + 1] += n; else b[5] = Math.min(GOAL, b[5] + n);
    b[4]++; var room = Math.min(CAP - b[0], b[4]); b[0] += room; b[4] -= room;
    return b;
  }
  // shortest way to finish: used for the tip and for the score at the end
  function solve(from) {
    var seen = {}, row = [[from, -1]], d = 0;
    while (row.length) {
      var next = [];
      for (var k = 0; k < row.length; k++) {
        if (row[k][0][5] >= GOAL) return { left: d, move: row[k][1] };
        for (var i = 3; i >= 0; i--) {
          var b = step(row[k][0], i), key = b && b.slice(0, 4) + '|' + b[5];
          if (b && !seen[key]) { seen[key] = 1; next.push([b, row[k][1] < 0 ? i : row[k][1]]); }
        }
      }
      row = next; d++;
    }
  }
  function draw() {
    var done = s[5] >= GOAL;
    cards.forEach(function (c, i) {
      var n = s[i], l = n >= CAP ? 2 : n === CAP - 1 ? 1 : 0;
      c.className = ['', 'yd-warn', 'yd-full'][l] + (c.classList.contains('yd-hint') ? ' yd-hint' : '');
      c.querySelector('.yd-state').textContent = ['Flowing', 'Busy', 'Full'][l];
      c.querySelector('.yd-num').textContent = n + ' of ' + CAP;
      [].forEach.call(c.querySelectorAll('i'), function (d, k) { d.className = k < n ? 'yd-on' : ''; });
      c.querySelector('button').setAttribute('aria-disabled', done);
    });
    $('.yd-out').textContent = s[5] + ' of ' + GOAL; $('.yd-moves').textContent = moves; $('.yd-road').textContent = s[4];
    tip.setAttribute('aria-disabled', done);
  }
  function clear() { cards.forEach(function (c) { c.classList.remove('yd-hint'); }); }
  function start() { s = [4, 6, 3, 1, 0, 0]; moves = 0; best = solve(s).left; clear(); say.textContent = 'Weighing is full. What would you move first?'; draw(); }
  cards.forEach(function (c, i) {
    c.querySelector('button').addEventListener('click', function () {
      if (s[5] >= GOAL) return;
      var b = step(s, i);
      if (!b) { say.textContent = s[i] ? NAMES[i + 1] + ' is full. Clear that first.' : NAMES[i] + ' is empty. Nothing to send.'; return; }
      var n = Math.min(2, s[i], i < 3 ? CAP - s[i + 1] : 2);
      s = b; moves++; clear();
      say.textContent = s[5] >= GOAL ? 'All twelve are out in ' + moves + ' moves. ' + (moves === best ? 'You can’t do better than that.' : 'It can be done in ' + best + '. Want another go?')
        : (n > 1 ? 'Two trucks' : 'One truck') + (i < 3 ? ' moved on.' : ' out.') + (s[4] ? ' The gate is full, so ' + s[4] + (s[4] > 1 ? ' are' : ' is') + ' waiting on the road.' : '');
      draw();
    });
  });
  tip.addEventListener('click', function () {
    if (s[5] >= GOAL) return;
    var r = solve(s); clear(); cards[r.move].classList.add('yd-hint');
    say.textContent = 'Try ' + ['the gate', 'weighing', 'loading', 'the exit'][r.move] + '. You could finish in ' + r.left + ' more ' + (r.left > 1 ? 'moves.' : 'move.');
  });
  $('.yd-new').addEventListener('click', start);
  start();
})();
