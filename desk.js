/* Play the patient: a small working copy of the Medicalsuite AI Front Desk panel. All names and times are made up. */
(function () {
  var box = document.getElementById('desk');
  if (!box) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var talk = {
    call: { to: 'On the phone', first: 'Hi, I’d like to see a doctor early next week.', you: 'You',
      reply: 'Of course. Dr. Patel is free on Tuesday at 10:30 or Wednesday at 4:15. Which is better for you?',
      picks: [['Tuesday at 10:30, please', 'Tue, 10:30 am', 'Mon, 6 pm', '10:30'], ['Wednesday at 4:15, please', 'Wed, 4:15 pm', 'Tue, 6 pm', '4:15']],
      done: 'Visit booked', type: 'New patient', tag: 'Booked', who: 'Dr. Patel' },
    text: { to: 'By text', first: 'I can’t make Thursday any more. Can I move it?', you: 'You',
      reply: 'No problem. Dr. Patel also has Friday at 9:15 or Monday at 2:00. Which one works?',
      picks: [['Friday at 9:15', 'Fri, 9:15 am', 'Thu, 6 pm', '9:15'], ['Monday at 2:00', 'Mon, 2:00 pm', 'Sun, 6 pm', '2:00']],
      done: 'Visit moved', type: 'Follow-up', tag: 'Moved', who: 'Dr. Patel' },
    ref: { to: 'From the referral app', first: 'I’m sending you a patient for a heart check.', you: 'You, a doctor',
      reply: 'Thank you. Dr. Shah can see them on Thursday at 11:00 or Friday at 3:30. Which should I hold?',
      picks: [['Hold Thursday at 11:00', 'Thu, 11:00 am', 'Wed, 6 pm', '11:00'], ['Hold Friday at 3:30', 'Fri, 3:30 pm', 'Thu, 6 pm', '3:30']],
      done: 'Referral booked', type: 'Heart check', tag: 'Booked', who: 'Dr. Shah' }
  };
  var order = ['call', 'text', 'ref'], done = {}, timers = [], now;
  var log = box.querySelector('.fd-log'), out = box.querySelector('.fd-out'), to = box.querySelector('.fd-to'),
      count = box.querySelector('.fd-count'), tabs = [].slice.call(box.querySelectorAll('.fd-in button'));

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
  function later(f, ms) { timers.push(setTimeout(f, calm ? 0 : ms)); }
  function say(cls, name, text) { var p = el('p', 'fd-msg ' + cls); p.append(el('span', '', name), text); log.append(p); }
  function wait(text) { var p = el('p', 'fd-wait', text); log.append(p); return p; }
  function choose(list) {
    var row = el('div', 'fd-picks');
    list.forEach(function (c) { var b = el('button', '', c[0]); b.type = 'button'; b.onclick = function () { row.remove(); log.focus({ preventScroll: true }); c[1](); }; row.append(b); });
    log.append(row);
  }
  function tell(html) { out.textContent = ''; out.append.apply(out, html); }
  function empty() { tell([el('p', 'fd-none', 'Nothing booked yet. Pick a time and it shows up here.')]); }

  function finish(t, p) {
    done[now] = 1;
    var tab = tabs[order.indexOf(now)]; tab.querySelector('i').textContent = t.tag; tab.classList.add('ok');
    var n = Object.keys(done).length; count.textContent = n + ' of 3 sorted';
    var card = el('div', 'fd-card'), dl = el('dl');
    card.append(el('h3', '', t.done));
    [['When', p[1]], ['With', t.who], ['Type', t.type]].forEach(function (r) { var d = el('div'); d.append(el('dt', '', r[0]), el('dd', '', r[1])); dl.append(d); });
    card.append(dl);
    var note = el('div', 'fd-card'); note.append(el('p', 'fd-when', 'Reminder, ' + p[2]), el('p', '', '“See you tomorrow at ' + p[3] + ' with ' + t.who + '. Reply C to confirm.”'));
    tell([card, note]);
    var next = order.filter(function (k) { return !done[k]; })[0];
    choose([next ? ['Take the next one', function () { open(next); }] : ['Start the day again', reset]]);
  }
  function open(k) {
    timers.forEach(clearTimeout); timers = []; now = k;
    var t = talk[k];
    tabs.forEach(function (b, i) { b.setAttribute('aria-pressed', order[i] === k); });
    log.textContent = ''; to.textContent = t.to; empty();
    say('me', t.you, t.first);
    var w; later(function () { w = wait('Checking the calendar'); }, 500);
    later(function () { w.remove(); say('ai', 'AI Front Desk', t.reply);
      choose(t.picks.map(function (p) { return [p[0], function () {
        say('me', t.you, p[0] + '.'); var b; later(function () { b = wait('Putting it in the calendar'); }, 350);
        later(function () { b.remove(); finish(t, p); }, 1500);
      }]; }));
    }, 1700);
  }
  function reset() {
    done = {}; count.textContent = '0 of 3 sorted';
    tabs.forEach(function (b) { b.classList.remove('ok'); b.querySelector('i').textContent = 'Waiting'; });
    open('call');
  }
  tabs.forEach(function (b, i) { b.onclick = function () { open(order[i]); }; });
  empty();
  // the first call comes in when you reach it
  var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); open('call'); } }, { threshold: .35 });
  io.observe(box);
})();
