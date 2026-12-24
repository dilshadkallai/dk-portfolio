/* Microsoft Clarity, with no pop-up. Outside Europe it runs without cookies. In Europe the law needs a yes first, so nothing
   loads there unless someone accepts on the privacy page. That page also lets anyone switch it off. Never shared for ads. */
(function () {
  var ID = 'zxppha5bmz', LIVE = ['www.dilshadkallai.com', 'dilshadkallai.com', 'dk-portfolio-amber.vercel.app'], KEY = 'clarity-choice', MONTHS = 9;
  var europe = /^(Europe|Arctic)\/|^Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)$|^Asia\/(Nicosia|Famagusta)$|^Africa\/Ceuta$/;
  var live = LIVE.indexOf(location.hostname) > -1, zone = '', loaded = false;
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
    status(say);
    if (say === 'yes') load(true);
    else if (loaded) { consent(false); location.reload(); } // a fresh page is the sure way to stop it
  }
  function status(say) {
    var el = document.querySelector('[data-choice]');
    if (el) el.textContent = say === 'yes' ? 'You accepted. Thank you.' : say === 'no' ? 'You rejected it, so Clarity is off.' : 'You haven\u2019t chosen, so the usual setting below applies.';
  }
  document.querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { answer(b.dataset.say); }; });
  var say = read(); status(say);
  if (say === 'yes') load(true);
  else if (!say && zone && !europe.test(zone)) load(false);
})();
