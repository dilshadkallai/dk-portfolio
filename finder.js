/* Lifelong Aesthetics: pick a goal and the treatments that fit move to the front. The matches are the ones the clinic's own finder shows. */
(function () {
  var box = document.getElementById('finder');
  if (!box) return;
  var list = box.querySelector('.lf-list'), say = box.querySelector('.lf-say'), talk = box.querySelector('.lf-talk');
  var goals = [].slice.call(box.querySelectorAll('.lf-goals button')), cards = [].slice.call(list.querySelectorAll('[data-g]'));
  var still = matchMedia('(prefers-reduced-motion: reduce)'), first = say.textContent;
  goals.forEach(function (b) {
    b.addEventListener('click', function () {
      var g = b.dataset.g, all = cards.concat(talk), was = all.map(function (c) { return c.getBoundingClientRect(); });
      goals.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      var fit = cards.filter(function (c) { return c.dataset.g.indexOf(g) > -1; }), rest = cards.filter(function (c) { return fit.indexOf(c) < 0; });
      fit.concat(talk, rest).forEach(function (c) {
        var off = rest.indexOf(c) > -1;
        list.append(c); c.classList.toggle('lf-off', off); c.removeAttribute('aria-hidden');
        if (off) c.setAttribute('aria-hidden', 'true');
      });
      say.textContent = g === '' ? first : b.textContent + ': ' + fit.map(function (c) { return c.querySelector('h3').textContent; }).join(' or ') + '.';
      if (!still.matches) all.forEach(function (c, i) {
        var n = c.getBoundingClientRect(), x = was[i].left - n.left, y = was[i].top - n.top;
        if (x || y) c.animate([{ transform: 'translate(' + x + 'px,' + y + 'px)' }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.2,.7,.2,1)' });
      });
    });
  });
})();
