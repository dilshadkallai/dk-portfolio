/* A working version of the Oscar Link affordability page. A rough guide only: one rate, one term, average tax and bills. */
(function () {
  var box = document.getElementById('afford');
  if (!box) return;
  var RATE = .05 / 12, MONTHS = 300, TAX = .0075 / 12, BILLS = 210, // 5% over 25 years; yearly tax near 0.75% of the price
      PER = RATE / (1 - Math.pow(1 + RATE, -MONTHS)); // monthly payment for each dollar borrowed
  var ins = box.querySelectorAll('input'), cards = box.querySelectorAll('.af-card');
  function cash(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function draw() {
    ins.forEach(function (i) {
      var t = cash(i.value); i.parentNode.querySelector('output').textContent = t; i.setAttribute('aria-valuetext', t);
      i.style.setProperty('--at', (i.value - i.min) / (i.max - i.min) * 100 + '%');
    });
    var pay = ins[0].value / 12, debt = +ins[1].value, down = +ins[2].value;
    cards.forEach(function (c) {
      var share = +c.dataset.share, home = pay * share - debt,
          price = (home - BILLS + PER * down) / (PER + TAX), ok = price >= down;
      c.classList.toggle('no', !ok);
      c.querySelector('.af-price').textContent = ok ? cash(Math.round(price / 1000) * 1000) : 'Not yet';
      c.querySelector('.af-home').textContent = ok ? cash(home) + ' a month' : 'The debts take too much';
      var h = ok ? home / pay * 100 : 0, d = Math.min(100, debt / pay * 100);
      c.querySelector('.af-h').style.width = h + '%'; c.querySelector('.af-d').style.width = d + '%';
    });
  }
  ins.forEach(function (i) { i.addEventListener('input', draw); });
  draw();
})();
