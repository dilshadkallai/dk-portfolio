/* Microsoft Clarity, with a yes or no first. Visitors in Europe: nothing loads until they accept.
   Everyone else: it runs without cookies until they answer. Reject switches it off. Never shared for ads. */
(function () {
  var ID = 'zxppha5bmz', LIVE = ['www.dilshadkallai.com', 'dilshadkallai.com', 'dk-portfolio-amber.vercel.app'], KEY = 'clarity-choice', MONTHS = 9;
  var europe = /^(Europe|Arctic)\/|^Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)$|^Asia\/(Nicosia|Famagusta)$|^Africa\/Ceuta$/;
  var live = LIVE.indexOf(location.hostname) > -1, zone = '', loaded = false, bar;
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY)); return v && Date.now() - v.at < MONTHS * 30 * 864e5 ? v.say : ''; } catch (e) { return ''; }
  }
  function consent(yes) { window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: yes ? 'granted' : 'denied' }); }
  function load(yes) {
    if (!live) return;
    if (!loaded) {
      loaded = true;
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.clarity.ms/tag/' + ID; document.head.append(s);
    }
    consent(yes);
  }
  function answer(say) {
    try { localStorage.setItem(KEY, JSON.stringify({ say: say, at: Date.now() })); } catch (e) {}
    if (bar) { bar.remove(); bar = null; }
    status(say);
    if (say === 'yes') load(true);
    else if (loaded) { consent(false); location.reload(); } // a fresh page is the sure way to stop it
  }
  function status(say) {
    var el = document.querySelector('[data-choice]');
    if (el) el.textContent = say === 'yes' ? 'You accepted. Thank you.' : say === 'no' ? 'You rejected it, so Clarity is off.' : 'You haven\u2019t answered yet.';
  }
  document.querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { answer(b.dataset.say); }; });
  var say = read(); status(say);
  if (say === 'yes') load(true);
  else if (!say) {
    if (!zone || !europe.test(zone)) { if (zone) load(false); }
    if (document.querySelector('[data-choice]')) return; // the privacy page has its own buttons
    bar = document.createElement('section'); bar.className = 'recbar'; bar.setAttribute('aria-label', 'Privacy choice');
    bar.innerHTML = '<h2>I can\u2019t fix what I can\u2019t see.</h2><p>I\u2019m a designer, so that bugs me. Let me record your clicks and scrolls, and I\u2019ll use them to make this site better. <a href="privacy.html">What\u2019s recorded</a></p><div><button type="button">Reject</button><button type="button">Accept</button></div>';
    var b = bar.querySelectorAll('button'); b[0].onclick = function () { answer('no'); }; b[1].onclick = function () { answer('yes'); };
    document.body.append(bar);
  }
})();
