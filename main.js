/* ------------------------------------------------------------------
   1. FILL THESE IN. Leave linkedin or resume empty and its link stays hidden.
------------------------------------------------------------------- */
const SITE = {
  email: 'dilshadkallaii@gmail.com',
  linkedin: 'https://www.linkedin.com/in/dilshad-kallai/',               // e.g. 'https://www.linkedin.com/in/...'
  resume: 'https://www.dropbox.com/scl/fi/la9vsyygiae0peryph19g/Dilshad-Kallai-Resume.pdf?rlkey=46im4wo431kgpbjezknn6cqz4&dl=1'                  // e.g. 'dilshad-kallai-resume.pdf'
};
const HOME = { name: 'Kerala', tz: 'Asia/Kolkata' };
const CITIES = [
  // ask: the question that city gets in the headline
  { name: 'Sydney',  tz: 'Australia/Sydney', ask: 'Got an idea worth building?' },
  { name: 'Dubai',   tz: 'Asia/Dubai',       ask: 'Shall we design your app?' },
  { name: 'London',  tz: 'Europe/London',    ask: 'Need a brochure worth reading?' },
  { name: 'Toronto', tz: 'America/Toronto',  ask: 'Is your dashboard hard to use?' },
  { name: 'Chicago', tz: 'America/Chicago',  ask: 'Shall we build your website?' }
];
const ASK = 'What are we making today?';   // for a visitor whose city isn’t listed
const OFFICE = [9, 18];       // office hours drawn in the contact chart

/* 2. Time ---------------------------------------------------------- */
const DAY = 1440;
const $ = (s, el = document) => el.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const hhmm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60);
const mod = (n, d) => ((n % d) + d) % d;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

const clocks = {};
function minutesIn(tz, date) {                 // minutes past midnight in that zone
  const f = clocks[tz] ||= new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = f.formatToParts(date);
  return +p.find(x => x.type === 'hour').value * 60 + +p.find(x => x.type === 'minute').value;
}
const homeNow = () => minutesIn(HOME.tz, new Date());
// the real moment when Kerala's clock shows m today, so daylight saving is always right
const momentAt = m => new Date(Date.now() + (m - homeNow()) * 60000);

// the visitor's own city, from their time zone; null when they share Kerala's clock or it can't be told
const VISITOR = (() => {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (!tz.includes('/') || tz.startsWith('Etc/')) return null;
  try { return minutesIn(tz, new Date()) === homeNow() ? null : { name: tz.split('/').pop().replace(/_/g, ' '), tz }; } catch { return null; }
})();

/* 3. A slider that works with mouse, touch and keyboard ------------ */
function slider(node, { step, get, set, describe, label, pick, onDrag }) {
  node.tabIndex = 0;
  node.setAttribute('role', 'slider');
  node.setAttribute('aria-label', label);
  node.setAttribute('aria-valuemin', 0);
  node.setAttribute('aria-valuemax', DAY - 1);
  const say = () => { node.setAttribute('aria-valuenow', get()); node.setAttribute('aria-valuetext', describe()); };
  const go = m => { set(Math.min(DAY - step, Math.max(0, m))); say(); };
  let down = false;
  node.addEventListener('pointerdown', e => { if (e.button) return; down = true; node.setPointerCapture(e.pointerId); if (e.pointerType === 'mouse') { onDrag?.(true); go(pick(e)); } });
  node.addEventListener('pointermove', e => { if (down) { onDrag?.(true); go(pick(e)); } });
  node.addEventListener('pointerup', e => { if (down) go(pick(e)); down = false; onDrag?.(false); });
  node.addEventListener('pointercancel', () => { down = false; onDrag?.(false); });
  node.addEventListener('keydown', e => {
    const by = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 60, PageDown: -60 }[e.key];
    if (by) go(Math.round(get() / step) * step + by);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(DAY - step);
    else return;
    e.preventDefault();
  });
  say();
  return say;
}

/* 4. The day strip on the home page -------------------------------- */
const day = $('.day');
if (day) {
  const strip = $('.strip', day), tip = $('.tip', day), back = $('.back', day);
  const sideways = matchMedia('(max-width: 760px)');
  const lit = h => h >= 6 && h <= 18;
  const cols = Array.from({ length: 24 }, (_, h) => {
    const c = el('div', 'col' + (lit(h) ? ' lit' : ''));
    c.style.setProperty('--c', `var(--h${h})`);
    c.append(el('i', '', pad(h)));
    strip.append(c);
    return c;
  });
  const labels = CITIES.map(c => { const n = el('span', 'city', c.name + ' '); n.append(el('b')); return n; });
  const here = el('div', 'here'); const place = el('span', '', HOME.name), clock = el('b'); here.append(place, clock);
  let t = homeNow(), live = true, shown = -1;
  const lines = [...document.querySelectorAll('.hero h1 span')];
  const cityName = $('.hero h1 b'), question = $('.hero h1 em');
  // greet the city closest to 9 in the morning; the visitor's own city wins if it is morning there
  const waking = m => {
    const at = momentAt(m), up = c => { const l = minutesIn(c.tz, at); return l >= 420 && l < 720 ? Math.abs(l - 540) : Infinity; };
    if (VISITOR && up(VISITOR) < Infinity) return VISITOR;
    const [first] = CITIES.map(c => [up(c), c]).sort((x, y) => x[0] - y[0]);
    return first[0] < Infinity ? first[1] : null;
  };
  const headline = m => {
    const h = m / 60, city = waking(m);
    const line = h < 3 ? 'asleep' : h >= 6 && h < 9 ? 'kerala' : h < 23 && city ? 'morning' : 'somewhere';
    if (line === 'morning') { cityName.textContent = city.name; question.textContent = city.ask || CITIES.find(c => c.tz === city.tz)?.ask || ASK; }
    lines.forEach(s => s.classList.toggle('on', s.dataset.line === line));
  };
  headline(t);

  const draw = () => {
    const h = Math.floor(t / 60), at = momentAt(t);
    if (h !== shown) { cols[shown]?.classList.remove('on'); cols[h].classList.add('on'); cols[h].append(here); shown = h; day.style.setProperty('--act', h); }
    clock.textContent = hhmm(t);
    headline(t);
    cols.forEach(c => c.classList.remove('has'));
    CITIES.forEach((c, i) => { const m = minutesIn(c.tz, at); labels[i].lastChild.textContent = hhmm(m); const col = cols[Math.floor(m / 60)]; col.append(labels[i]); col.classList.add('has'); });
    tip.hidden = !live; back.hidden = live;
    tip.style.color = back.style.color = lit(h) ? 'var(--ink)' : '#fff';
  };
  const describe = () => `${HOME.name} ${hhmm(t)}. ` + CITIES.map(c => `${c.name} ${hhmm(minutesIn(c.tz, momentAt(t)))}`).join(', ');
  const pick = e => {
    const r = strip.getBoundingClientRect();
    if (sideways.matches) {                    // rows have different heights, so read the row itself
      const i = cols.findIndex(c => { const q = c.getBoundingClientRect(); return e.clientY >= q.top && e.clientY < q.bottom; });
      return i < 0 ? t : i === shown ? t : i * 60;
    }
    return Math.round((e.clientX - r.left) / r.width * DAY / 5) * 5;
  };
  let settle; addEventListener('resize', () => { day.classList.add('still'); clearTimeout(settle); settle = setTimeout(() => day.classList.remove('still'), 200); });
  const say = slider(strip, { step: 15, get: () => t, set: m => { live = false; t = m; draw(); }, describe, pick,
    label: 'Time in Kerala. Move it to see the time in other cities.', onDrag: on => day.classList.toggle('drag', on) });
  back.addEventListener('click', () => { live = true; t = homeNow(); draw(); say(); strip.focus({ preventScroll: true }); });
  setInterval(() => { if (live && t !== homeNow()) { t = homeNow(); draw(); say(); } }, 1000);

  // The opening: the hours drop in one after another like a wave, then the current hour opens once and the times fade in.
  // Every hour is already in its final place, so nothing flickers. On a phone the rows slide in from the left instead.
  draw();
  const ready = () => day.classList.add('day-ready');
  if (calm) ready();
  else {
    const soft = 'cubic-bezier(.16,1,.3,1)', from = sideways.matches ? 'translateX(-101%)' : 'translateY(-101%)';
    const wave = 1100, gap = 24, open = sideways.matches ? 700 : 850;           // one hour's drop, wait between hours, when now opens
    const anims = cols.map((c, h) => c.animate([{ transform: from }, { transform: 'none' }], { duration: wave, delay: h * gap, easing: soft, fill: 'backwards' }));
    const fade = (node, delay) => anims.push(node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay, easing: 'ease-out', fill: 'backwards' }));
    fade(here, open + 650); labels.forEach((l, k) => fade(l, open + 350 + k * 70)); fade(tip, open + 900);
    day.classList.add('day-drop');
    const timers = [setTimeout(() => day.classList.replace('day-drop', 'day-open'), open), setTimeout(() => finish(), open + 1700)];
    const finish = () => { timers.forEach(clearTimeout); anims.forEach(a => a.finish()); day.classList.remove('day-drop', 'day-open'); ready(); };
    strip.addEventListener('pointerdown', finish, { once: true, capture: true });   // touching it skips to the end
    strip.addEventListener('keydown', finish, { once: true, capture: true });
  }
}

/* 5. The shared hours chart ---------------------------------------- */
const chart = $('.chart');
if (chart) {
  const now = new Date(), base = homeNow();
  const mine = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const list = CITIES.map(c => ({ ...c, label: c.name + (c.tz === mine ? ' (you)' : '') }));
  // add the visitor's own city when it isn't listed already
  try {
    if (mine.includes('/') && !mine.startsWith('Etc/') && !CITIES.some(c => c.tz === mine) && minutesIn(mine, now) !== base)
      list.unshift({ name: mine.split('/').pop().replace(/_/g, ' '), tz: mine, label: mine.split('/').pop().replace(/_/g, ' ') + ' (you)' });
  } catch {}
  const open = (c, m) => { const l = minutesIn(c.tz, momentAt(m)); return l >= OFFICE[0] * 60 && l < OFFICE[1] * 60; };

  list.forEach(c => {
    const shift = mod(minutesIn(c.tz, now) - base, DAY);         // city minus Kerala
    const row = c.row = el('div', 'row'), name = el('span', '', c.label), bar = el('div', 'bar');
    name.append(c.time = el('time'));
    for (let h = OFFICE[0]; h < OFFICE[1]; h++) for (const wrap of [0, DAY]) {
      const x = mod(h * 60 - shift, DAY) - wrap;
      if (x > -60) { const b = el('i'); b.style.cssText = `left:${x / DAY * 100}%;background:var(--h${h})`; bar.append(b); }
    }
    row.append(name, bar); chart.append(row);
  });

  const plot = el('div', 'plot'), pin = el('div', 'pin');
  for (let h = 0; h < 24; h++) { const e = el('em', h % 6 ? '' : 'six', pad(h)); e.style.left = h / 24 * 100 + '%'; plot.append(e); }
  plot.append(pin); chart.append(plot);

  // start on the time that suits the most cities while Kerala is awake
  let t = 1230, best = -1;
  for (let m = 480; m <= 1380; m += 30) { const n = list.filter(c => open(c, m)).length; if (n > best) { best = n; t = m; } }

  const mail = $('.mail'), you = list.find(c => c.tz === mine);
  const draw = () => {
    pin.style.left = t / DAY * 100 + '%';
    list.forEach(c => { c.time.textContent = hhmm(minutesIn(c.tz, momentAt(t))); c.row.classList.toggle('in', open(c, t)); });
    mail.textContent = 'Email me about ' + hhmm(t);
    const body = `Hi Dilshad,\n\nCould we talk at ${hhmm(t)} your time${you ? ` (${hhmm(minutesIn(you.tz, momentAt(t)))} in ${you.name})` : ''}?\n\n`;
    mail.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`A call at ${hhmm(t)} Kerala time`)}&body=${encodeURIComponent(body)}`;
  };
  slider(plot, { step: 30, get: () => t, set: m => { t = m; draw(); }, label: 'Pick a time for a call, in Kerala time',
    describe: () => `${HOME.name} ${hhmm(t)}. ` + list.map(c => `${c.name} ${hhmm(minutesIn(c.tz, momentAt(t)))}${open(c, t) ? ', at work' : ''}`).join('. '),
    pick: e => { const r = plot.getBoundingClientRect(); return Math.round((e.clientX - r.left) / r.width * 48) * 30; } });
  draw();
}

/* 6. Small things -------------------------------------------------- */
document.querySelectorAll('[data-link]').forEach(a => { const url = SITE[a.dataset.link]; if (url) a.href = url; else a.hidden = true; });

const nav = $('.nav'), menu = $('.menu');
const shut = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
nav.addEventListener('click', e => { if (e.target.closest('nav a')) shut(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { shut(); menu.focus(); } });

/* 7. Fix this: three examples, each with its own progress ----------- */
const fix = $('.fix');
if (fix) {
  const note = $('.note', fix), count = $('.count', fix), done = $('.done', fix), mail = $('.fixmail', fix);
  const hello = note.textContent;
  const skies = [1, 4, 5, 6, 8, 10];           // midnight to mid-morning, one step per fix
  const examples = [...fix.querySelectorAll('.page')].map(page => ({
    page, tab: $('#' + page.getAttribute('aria-labelledby')), messy: page.innerHTML,
    total: page.querySelectorAll('.bug').length, what: page.dataset.what, end: page.dataset.end, said: hello
  }));
  let now = examples[0];
  const paint = () => {
    const n = now.total - now.page.querySelectorAll('.bug').length, all = n === now.total;
    const sky = skies[Math.round(n / now.total * (skies.length - 1))];
    fix.style.setProperty('--sky', `var(--h${sky})`);
    fix.style.setProperty('--up', n);
    fix.classList.toggle('light', sky >= 6);
    now.tab.classList.toggle('ok', all);
    if (all) now.said = now.end;
    note.textContent = now.said;
    count.textContent = all ? 'All fixed' : `${n} of ${now.total} fixed`;
    done.hidden = !all;
  };
  const show = ex => {
    now = ex;
    examples.forEach(x => { x.page.hidden = x !== ex; x.tab.setAttribute('aria-selected', String(x === ex)); x.tab.tabIndex = x === ex ? 0 : -1; });
    $('.what', fix).textContent = ex.what;
    mail.textContent = 'Send me your ' + ex.what;
    mail.href = `mailto:${SITE.email}?subject=${encodeURIComponent(`Can you fix this ${ex.what}?`)}&body=${encodeURIComponent(`Hi Dilshad,\n\nHere’s the ${ex.what} that confuses people: \n\nWhat they usually ask us: \n\n`)}`;
    paint();
  };
  examples.forEach((x, i) => {
    x.tab.addEventListener('click', () => show(x));
    x.tab.addEventListener('keydown', e => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: examples.length - 1 }[e.key];
      if (to == null) return;
      e.preventDefault();
      const next = examples[mod(to, examples.length)]; show(next); next.tab.focus();
    });
    x.page.addEventListener('click', e => {
      const bug = e.target.closest('.bug');
      if (!bug) return;
      const clear = bug.nextElementSibling.content.firstElementChild?.cloneNode(true);
      x.said = bug.dataset.note;
      x.page.style.minHeight = x.page.offsetHeight + 'px';   // nothing jumps while it is being fixed
      if (clear) { clear.classList.add('fixed'); bug.replaceWith(clear); } else bug.remove();
      paint();
      // keyboard users carry on from the next problem
      if (e.detail === 0) (x.page.querySelector('.bug') || mail).focus({ preventScroll: true });
    });
  });
  $('.again', fix).addEventListener('click', () => {
    now.page.innerHTML = now.messy; now.page.style.minHeight = ''; now.said = hello;
    paint(); now.page.querySelector('.bug').focus({ preventScroll: true });
  });
  let wide = innerWidth;                       // ignore height changes: phones hide their address bar while scrolling
  addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; examples.forEach(x => { x.page.style.minHeight = ''; }); } });
  show(now);
  fix.hidden = false;
}

/* 8. What I design: point at a panel, tap it, or use the arrow keys -- */
const panels = [...document.querySelectorAll('.panel')];
const openPanel = p => panels.forEach(q => { q.classList.toggle('on', q === p); q.setAttribute('aria-expanded', String(q === p)); });
panels.forEach((p, i) => {
  p.addEventListener('click', () => openPanel(p));
  p.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && innerWidth > 760) openPanel(p); });
  p.addEventListener('keydown', e => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = panels[mod(i + by, panels.length)]; next.focus(); openPanel(next);
  });
});

/* 9. Smooth scrolling (Lenis): mouse wheel, trackpad and links on the same page.
      Phones keep their own scrolling. Off for people who ask for less motion. */
if (window.Lenis && !calm) {
  new Lenis({ autoRaf: true, anchors: true, stopInertiaOnNavigate: true });
  $('.skip').addEventListener('click', e => e.stopPropagation());   // keyboard users get there at once
}

/* 10. Reveal, in the Work section only, always from top to bottom. A block of colour drops down each card, then slides
       off the bottom to uncover the picture. The words come down one line at a time and the sticker is stuck on last.
       Anything already on screen when the page opens stays put. Off for people who ask for less motion. */
const REVEAL = { ms: 700, gap: 140, colours: ['#5AA3E6', '#F08A5D', '#1C2656'] };   // speed, wait between neighbours, one colour per column
if (!calm && 'IntersectionObserver' in window) {
  const out = 'cubic-bezier(.2,.8,.2,1)', both = 'cubic-bezier(.7,0,.2,1)';
  const go = (el, frames, duration, delay, easing = out, fill = 'backwards') => el.animate(frames, { duration, delay, easing, fill });
  const title = (el, d) => {
    go(el, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 -20% 0)' }], REVEAL.ms, d);
    go(el, [{ transform: 'translateY(-60%)' }, { transform: 'none' }], REVEAL.ms, d);
  };
  const card = (el, d, colour) => {
    const { ms } = REVEAL, art = el.querySelector('.art'), sheet = document.createElement('i');
    sheet.className = 'sheet'; sheet.style.background = colour; art.append(sheet);
    go(el, [{ clipPath: 'inset(0 0 100% 0 round 4px)' }, { clipPath: 'inset(0 0 0 0 round 4px)' }], ms, d, both);
    go(sheet, [{ transform: 'none' }, { transform: 'translateY(101%)' }], ms, d + ms * .6, both, 'both').finished.then(() => sheet.remove(), () => sheet.remove());
    go(art.querySelector('img'), [{ transform: 'translateY(-9%) scale(1.22)' }, { transform: 'none' }], ms * 1.9, d + ms * .6);
    el.querySelectorAll('.txt > :not(.at)').forEach((line, i) =>
      go(line, [{ opacity: 0, transform: 'translateY(-20px)' }, { opacity: 1, transform: 'none' }], ms, d + ms * .75 + i * 80));
    const at = el.querySelector('.at');
    if (at) go(at, [{ opacity: 0, transform: 'scale(1.9) rotate(24deg)' }, { opacity: 1, transform: 'none' }], 420, d + ms * 1.7, 'cubic-bezier(.3,1.5,.5,1)');
  };
  const parts = document.querySelectorAll('.work > h2, .card');
  const seen = new IntersectionObserver(entries => {
    const left = e => e.boundingClientRect.left, top = e => e.boundingClientRect.top;
    entries.filter(e => {
      if (e.isIntersecting) return true;
      if (e.boundingClientRect.bottom < 0) { e.target.classList.remove('wait'); seen.unobserve(e.target); }   // jumped past it
      return false;
    }).sort((a, b) => top(a) - top(b) || left(a) - left(b)).forEach((e, i) => {
      const el = e.target, d = i * REVEAL.gap;
      seen.unobserve(el);
      el.classList.remove('wait');
      if (el.matches('.card')) card(el, d, REVEAL.colours[[...el.parentNode.children].indexOf(el) % 3]); else title(el, d);
    });
  }, { threshold: .15 });
  parts.forEach(p => { if (p.getBoundingClientRect().top > innerHeight) { p.classList.add('wait'); seen.observe(p); } });
}

// Home blog: sunlight through a window, on a dark wall
(() => {
  const wall = document.querySelector('.wl');
  if (!wall) return;
  const base = wall.querySelector('.wl-in');
  const glow = document.createElement('div');
  glow.className = 'wl-glow';
  const lit = document.createElement('div');
  lit.className = 'wl-lit';
  lit.setAttribute('aria-hidden', 'true');
  lit.inert = true;
  const copy = base.cloneNode(true);
  copy.querySelectorAll('h2,h3').forEach((h) => { // keep one set of headings in the page
    const d = document.createElement(h.tagName);
    d.setAttribute('role', 'presentation');
    d.append(...h.childNodes);
    h.replaceWith(d);
  });
  lit.append(copy);
  wall.append(glow, lit);

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const rows = [...base.querySelectorAll('.wl-row')];
  let W = 0, row = 0, top = 0, x = null, y = 0, hand = null, frame = 0;

  // Short panes on top, tall ones below: the bar between them stays clear of the words.
  // They lean the way low sun leans them
  const panes = (cx, cy) => {
    const phone = W < 760;
    const w = phone ? W * 0.92 : Math.min(W * 0.74, 1300);
    const h = row + top;
    const cols = phone ? 2 : 3, gap = phone ? 5 : 9, lean = phone ? 0.1 : 0.26, drop = phone ? 0.03 : 0.04;
    const pw = (w - gap * (cols - 1)) / cols, tall = [top - gap, row];
    const at = (u, v) => `${(cx - w / 2 + u - (v - h / 2) * lean).toFixed(1)} ${(cy - h / 2 + v + (u - w / 2) * drop).toFixed(1)}`;
    let d = '';
    for (let c = 0; c < cols; c++) for (let r = 0; r < 2; r++) {
      const u = c * (pw + gap), v = r * top, ph = tall[r];
      d += `M${at(u, v)}L${at(u + pw, v)}L${at(u + pw, v + ph)}L${at(u, v + ph)}Z`;
    }
    return d;
  };

  // No hand on it: the light rests on the post nearest the middle of the screen
  const rest = (r) => ({ x: W * (W < 760 ? 0.5 : 0.6), y: r.offsetTop + (r.offsetHeight - top) / 2 });
  const goal = () => {
    if (hand) return hand;
    const mid = innerHeight * 0.52 - wall.getBoundingClientRect().top;
    const far = (r) => Math.abs(r.offsetTop + r.offsetHeight / 2 - mid);
    return rest(rows.reduce((a, r) => (far(r) < far(a) ? r : a)));
  };
  const draw = () => {
    frame = 0;
    const g = goal();
    if (x === null || still.matches) { x = g.x; y = g.y; } else { x += (g.x - x) * 0.13; y += (g.y - y) * 0.13; }
    lit.style.clipPath = `path("${panes(x, y)}")`;
    glow.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    if (Math.abs(g.x - x) + Math.abs(g.y - y) > 0.4) wake();
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };
  const measure = () => { W = wall.clientWidth; row = Math.max(...rows.map((r) => r.offsetHeight)) - 8; top = W < 760 ? 34 : 108; wake(); };

  wall.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const b = wall.getBoundingClientRect();
    hand = { x: e.clientX - b.left, y: e.clientY - b.top };
    wake();
  });
  wall.addEventListener('pointerleave', () => { hand = null; wake(); });
  rows.forEach((r) => {
    r.addEventListener('focus', () => {
      if (r.matches(':focus-visible')) { hand = rest(r); wake(); }
    });
    r.addEventListener('blur', () => { hand = null; wake(); });
  });
  addEventListener('scroll', () => {
    const b = wall.getBoundingClientRect();
    if (!hand && b.top < innerHeight && b.bottom > 0) wake();
  }, { passive: true });
  new ResizeObserver(measure).observe(wall);
  measure();
})();
