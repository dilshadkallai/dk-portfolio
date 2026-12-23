/* Cannect: two plans for the same home. Same sums as the live calculator: Canadian mortgages compound twice a year. */
(function () {
  var box = document.getElementById('compare');
  if (!box) return;
  var $ = function (s, el) { return (el || box).querySelector(s); }, RATE = .0429, CLOSING = 2700, plans = [].slice.call(box.querySelectorAll('.cp-plan'));
  function money(n) { return '$' + Math.round(n).toLocaleString('en-CA'); }
  function tax(p) { return .005 * Math.min(p, 55000) + .01 * Math.max(0, Math.min(p, 250000) - 55000) + .015 * Math.max(0, Math.min(p, 400000) - 250000) + .02 * Math.max(0, p - 400000); }
  function show(i, t) { i.style.setProperty('--at', (i.value - i.min) / (i.max - i.min) * 100 + '%'); i.setAttribute('aria-valuetext', t); i.parentNode.querySelector('output').textContent = t; }
  function draw() {
    var price = +$('.cp-price').value, first = $('.cp-first').checked, city = $('.cp-city').checked, t = tax(price);
    var due = Math.max(0, t - (first ? 4000 : 0)) + (city ? Math.max(0, t - (first ? 4475 : 0)) : 0);
    show($('.cp-price'), money(price));
    var r = plans.map(function (el) {
      var d = $('.cp-down', el), y = $('.cp-years', el), down = price * d.value / 100, loan = price - down, n = y.value * 12, m = Math.pow(1 + RATE / 2, 1 / 6) - 1;
      var pay = loan * m / (1 - Math.pow(1 + m, -n)), q = { el: el, pay: pay, int: pay * n - loan, cash: down + due + CLOSING };
      show(d, d.value + '%, ' + money(down)); show(y, y.value + ' years');
      $('.cp-pay', el).textContent = money(pay); $('.cp-cash', el).textContent = money(q.cash); $('.cp-int', el).textContent = money(q.int);
      return q;
    });
    r.forEach(function (q, i) {
      var o = r[1 - i], good = [];
      if (o.pay - q.pay >= 1) good.push('Lower payment');
      if (o.int - q.int >= 1) good.push('Less interest');
      if (o.cash - q.cash >= 1) good.push('Less cash up front');
      $('.cp-good', q.el).textContent = good.join(' \u00b7 ') || (Math.abs(o.pay - q.pay) < 1 ? 'Same as the other plan' : 'No better on any of the three');
    });
    var a = r[0], b = r[1], p = b.pay - a.pay, i = b.int - a.int, s;
    if (Math.abs(p) < 1 && Math.abs(i) < 1) s = 'Both plans are the same. Move something.';
    else {
      s = Math.abs(p) < 1 ? 'Plan B costs the same each month' : 'Plan B costs ' + money(Math.abs(p)) + (p > 0 ? ' more' : ' less') + ' a month';
      s += (p > 0) === (i > 0) ? ' and ' : ', but '; s += (i > 0 ? 'adds ' : 'saves ') + money(Math.abs(i)) + ' in interest.';
    }
    $('.cp-say').textContent = s;
  }
  box.addEventListener('input', draw);
  draw();
})();
