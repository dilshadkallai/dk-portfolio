/* CenseIQ: choose what matters and see which flavour wins. Scores are from the example report; the sum is a plain weighted average. */
(function () {
  var box = document.getElementById('pick');
  if (!box) return;
  var list = box.querySelector('.pk-list'), win = box.querySelector('.pk-win'), rows = [].slice.call(list.children);
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  rows.forEach(function (r) { r.s = r.dataset.s.split(',').map(Number); r.n = r.querySelector('h3').textContent; });
  function draw(e) {
    var w = [0, 1, 2].map(function (k) { return +box.querySelector('[name=pk-' + k + ']:checked').value; }), all = w[0] + w[1] + w[2];
    var was = rows.map(function (r) { return r.getBoundingClientRect().top; });
    rows.forEach(function (r) {
      r.sum = r.s[0] * w[0] + r.s[1] * w[1] + r.s[2] * w[2]; r.v = r.sum / all;
      r.querySelector('.pk-num').textContent = r.v.toFixed(1); r.querySelector('i').style.width = r.v + '%';
    });
    var order = rows.slice().sort(function (a, b) { return b.sum - a.sum || rows.indexOf(a) - rows.indexOf(b); }), tie = order[0].sum === order[1].sum;
    order.forEach(function (r, i) { list.append(r); r.classList.toggle('pk-top', i === 0 || (tie && i === 1)); });
    win.textContent = tie ? 'It\u2019s a tie. ' + order[0].n + ' and ' + order[1].n + ' finish level.' : order[0].n + ' wins.' + (order[0].v - order[1].v < 1 ? ' Only just.' : '');
    if (e && !still.matches) rows.forEach(function (r, i) {
      var d = was[i] - r.getBoundingClientRect().top;
      if (d) r.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
    });
  }
  box.addEventListener('change', draw);
  draw();
})();
