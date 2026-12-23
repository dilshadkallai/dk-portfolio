/* ==========================================================
   The footer floor from the Designsuite website: the logo mark as isometric cubes on a tiled floor.
   Cubes drop in when the footer arrives, a slow wave rolls
   across them, and the cursor lifts the cubes and tiles near it.
   ========================================================== */
(() => {
  'use strict';
  const stage = document.getElementById('floor');
  const canvas = document.getElementById('floorCanvas');
  if (!stage || !canvas) return;
  const ctx = canvas.getContext('2d');
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LOGO = 'M45.0008 0C45.0008 11.7818 37.9684 17.8089 34.3456 19.2391C34.3456 20.0222 37.6213 21.6592 41.74 22.5278C42.7714 22.6957 43.7318 22.7892 44.9887 22.6957V44.9832C33.1514 44.9832 27.0958 37.9563 25.6589 34.3363C24.911 34.3363 23.3875 37.2945 22.4892 41.1223C22.3049 42.5313 22.226 43.6975 22.3049 45.0008H0C4.97729e-07 33.219 7.03248 27.1919 10.6553 25.7617C10.6553 24.9725 7.32772 23.3159 3.16332 22.4528C2.09227 22.2308 1.06328 22.1917 0 22.2875V0C11.8373 0 17.8928 7.02695 19.3297 10.6469C20.0816 10.6469 21.6169 7.65779 22.5132 3.80094C22.6959 2.33236 22.912 1.30338 22.6959 0H45.0008ZM22.8466 10.2934C21.6607 18.3306 16.5176 21.3479 9.86671 22.2019C18.0187 23.2321 21.1837 28.1756 22.1467 34.6572C23.338 26.6695 28.4479 23.6529 35.0594 22.7892C26.9418 21.7356 23.7978 16.7798 22.8466 10.2934Z';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const outBack = t => { const c = 1.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

  /* rasterise the four-petal mark into a grid of cubes */
  const N = 26;
  const cells = [];
  (() => {
    const c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d');
    x.scale(N / 45, N / 45);
    x.fill(new Path2D(LOGO), 'evenodd');
    const d = x.getImageData(0, 0, N, N).data;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (d[(j * N + i) * 4 + 3] > 120) cells.push({ i, j });
  })();

  // seeded floor shades
  let seed = 13;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const SHADES = [['#F2F2F2', .44], ['#FDFDFD', .2], ['#E9ECF1', .16], ['#EBF2FF', .08], ['#FFEDEB', .06], ['#FFEFD6', .06]];
  const shadeOf = new Map();
  const tileShade = (i, j) => {
    const k = i + ',' + j;
    if (!shadeOf.has(k)) { let r = rnd(), a = 0, c = SHADES[0][0]; for (const [col, w] of SHADES) { a += w; if (r <= a) { c = col; break; } } shadeOf.set(k, c); }
    return shadeOf.get(k);
  };
  const hex = h => [1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16));
  const toArr = c => (Array.isArray(c) ? c : hex(c));
  const mixA = (a, b, t) => { const A = toArr(a), B = toArr(b); return A.map((v, k) => v + (B[k] - v) * t); };
  const mix = (a, b, t) => `rgb(${mixA(a, b, t).map(Math.round).join(',')})`;

  // two small blocks that echo the hero
  const BLOCKS = [
    { i: -10, j: 12, w: 5, d: 3, h: 30, top: '#FDFDFD', left: '#E3E6EE', right: '#C5CBD8', label: 'design.fig', labelColor: '#EF4444' },
    { i: 30, j: 2, w: 4, d: 4, h: 46, top: '#223458', left: '#16223F', right: '#0E1730', glyph: '</>' },
  ];


  /* ---- living logo: the cubes rebuild themselves into words ---- */
  const FONT = {
    D: ['11110','10001','10001','10001','10001','10001','11110'], E: ['11111','10000','10000','11110','10000','10000','11111'],
    S: ['01111','10000','10000','01110','00001','00001','11110'], I: ['11111','00100','00100','00100','00100','00100','11111'],
    G: ['01111','10000','10000','10011','10001','10001','01111'], N: ['10001','11001','10101','10011','10001','10001','10001'],
    B: ['11110','10001','10001','11110','10001','10001','11110'], U: ['10001','10001','10001','10001','10001','10001','01110'],
    L: ['10000','10000','10000','10000','10000','10000','11111'], H: ['10001','10001','10001','11111','10001','10001','10001'],
    P: ['11110','10001','10001','11110','10000','10000','10000'],
  };
  const CUBES = cells.map(c => ({ i: c.i, j: c.j, ci: c.i, cj: c.j, dz: 0, vz: 0, kick: -1, kickV: 0 }));
  const M = CUBES.length;
  const sx = o => o.i - o.j;               // screen-x order
  const byX = [...CUBES.keys()].sort((a, b) => sx(CUBES[a]) - sx(CUBES[b]) || (CUBES[a].i + CUBES[a].j) - (CUBES[b].i + CUBES[b].j));
  const logoScene = CUBES.map(c => ({ i: c.i, j: c.j, z: 0, vis: 1, st: 0 }));
  function wordScene(word) {
    const pts = []; let x = 0;
    for (const ch of word) { const g = FONT[ch]; for (let r = 0; r < 7; r++) for (let k = 0; k < 5; k++) if (g[r][k] === '1') pts.push({ x: x + k, z: 6 - r }); x += 7; }
    const width = x - 1, i0 = Math.round(13 - width / 2);
    let tg = [];
    for (const d of [0]) for (const q of pts) tg.push({ i: i0 + q.x + 4, j: 15 + d, z: q.z, vis: 1 });
    tg = tg.slice(0, M).sort((a, b) => sx(a) - sx(b) || (a.i + a.j) - (b.i + b.j));
    const out = new Array(M);
    const used = new Set();
    tg.forEach((g, k) => { const idx = byX[Math.min(M - 1, Math.round(k * M / tg.length))]; if (!used.has(idx)) { used.add(idx); out[idx] = g; } });
    CUBES.forEach((c, k) => { if (!out[k]) out[k] = { i: c.i, j: c.j, z: -.6, vis: 0 }; });
    const xs = out.map(o => sx(o)), lo = Math.min(...xs), hi = Math.max(...xs);
    out.forEach(o => { o.st = (sx(o) - lo) / (hi - lo || 1); });
    return out;
  }
  const SCENES = [logoScene, wordScene('DESIGN'), wordScene('BUILD'), wordScene('SHIP')];
  SCENES[0].forEach((o, k) => { o.st = (sx(o) - (-N)) / (2 * N); });
  const HOLD = [6.5, 3.6, 3.6, 4], MOVE = 2.7, CYC = HOLD.reduce((a, b) => a + b, 0) + MOVE * HOLD.length;
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const ripples = [];

  let W = 0, H = 0, dpr = 1, U = 14, V = 8, ox = 0, oy = 0;
  function fit() {
    W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    // fit the mark inside the stage with room for the cubes' height and the lift
    const TOP = 84, BOTTOM = 62;                  // headroom above, label space below
    const vFit = (H - TOP - BOTTOM) / (2 * N);
    const narrow = W < 700;
    U = clamp(Math.min(W / (narrow ? 58 : 78), vFit / .5774), 4, 15.5); V = U * .5774;
    ox = W * (narrow ? .5 : .56);
    oy = TOP + ((H - TOP - BOTTOM) - 2 * N * V) / 2;
  }
  new ResizeObserver(fit).observe(stage); fit();
  const P = (i, j, z = 0) => [ox + (i - j) * U, oy + (i + j) * V - z];
  const toGrid = (x, y) => { const a = (x - ox) / U, b = (y - oy) / V; return [(a + b) / 2, (b - a) / 2]; };

  // pointer (eased)
  let mx = -99, my = -99, gx = -99, gy = -99, inside = false;
  stage.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    [mx, my] = toGrid(e.clientX - r.left, e.clientY - r.top); inside = true; kick();
  });
  stage.addEventListener('pointerleave', () => { inside = false; });
  stage.addEventListener('pointerdown', e => {
    if (REDUCED) return;
    const r = stage.getBoundingClientRect(), [qi, qj] = toGrid(e.clientX - r.left, e.clientY - r.top), now = performance.now();
    ripples.push({ i: qi, j: qj, t: now }); if (ripples.length > 4) ripples.shift();
    for (const c of CUBES) {
      const d = Math.hypot(c.ci + .5 - qi, c.cj + .5 - qj);
      c.kick = now + d * 26; c.kickV = 180 + 560 * Math.exp(-d / 14);
    }
    kick();
  });

  function quad(a, b, c, d, fill) {
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.lineTo(d[0], d[1]); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  function box(i, j, w, d, z0, h, top, left, right, edge) {
    const i1 = i + w, j1 = j + d, z1 = z0 + h;
    quad(P(i, j1, z1), P(i1, j1, z1), P(i1, j1, z0), P(i, j1, z0), left);
    quad(P(i1, j1, z1), P(i1, j, z1), P(i1, j, z0), P(i1, j1, z0), right);
    quad(P(i, j, z1), P(i1, j, z1), P(i1, j1, z1), P(i, j1, z1), top);
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = .7; ctx.stroke(); }
  }

  let t0 = 0, started = false, raf = 0, visible = false, last = 0;
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };

  function frame(now) {
    const t = now / 1000, dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
    const k = 1 - Math.pow(.86, dt * 60);
    const tx = inside ? mx : -99, ty = inside ? my : -99;
    if (gx < -90 && inside) { gx = tx; gy = ty; } else { gx += (tx - gx) * k; gy += (ty - gy) * k; }
    if (!inside && gx < -60) gx = gy = -99;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#FDFDFD'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // floor: tiles brighten and rise a touch near the cursor
    const [ga, gb] = toGrid(0, 0), [gc, gd] = toGrid(W, 0), [ge, gf] = toGrid(0, H), [gg, gh] = toGrid(W, H);
    const iMin = Math.floor(Math.min(ga, gc, ge, gg)) - 2, iMax = Math.ceil(Math.max(ga, gc, ge, gg)) + 2;
    const jMin = Math.floor(Math.min(gb, gd, gf, gh)) - 2, jMax = Math.ceil(Math.max(gb, gd, gf, gh)) + 2;
    const T = .07;
    for (let s = iMin + jMin; s <= iMax + jMax; s++) {
      for (let i = iMin; i <= iMax; i++) {
        const j = s - i; if (j < jMin || j > jMax) continue;
        const dx = i + .5 - gx, dy = j + .5 - gy, near = Math.exp(-(dx * dx + dy * dy) / 18);
        let ring = 0;
        for (const r of ripples) { const a = (now - r.t) / 1000; if (a > 1.8) continue; const dd = Math.hypot(i + .5 - r.i, j + .5 - r.j) - a * 38; ring += Math.exp(-dd * dd / 5) * (1 - a / 1.8); }
        const lift = near * 6 + ring * 10;
        const base = tileShade(i, j), hot = Math.min(1, near * 1.1 + ring * .9);
        quad(P(i + T, j + T, lift), P(i + 1 - T, j + T, lift), P(i + 1 - T, j + 1 - T, lift), P(i + T, j + 1 - T, lift),
          hot > .02 ? mix(base, ring > near ? '#FF9B9B' : '#FFC9C9', hot) : base);
      }
    }

    // gather drawables (cubes + blocks), paint back to front
    const items = [];
    const since = started ? (now - t0) : -1;
    let settling = false;
    // ---- morph timeline: logo → DESIGN → BUILD → SHIP → logo ----
    const mt = started && !REDUCED ? (since - 2600) / 1000 : -1;
    let A = 0, B = 0, tp = -1;            // scene from, scene to, transition time
    if (mt > 0) {
      let tt = mt % CYC, s = 0;
      for (let k = 0; k < SCENES.length; k++) {
        if (tt < s + HOLD[k]) { A = B = k; break; }
        s += HOLD[k];
        if (tt < s + MOVE) { A = k; B = (k + 1) % SCENES.length; tp = tt - s; break; }
        s += MOVE;
      }
    }
    const CH = U * 1.15;
    for (let n = 0; n < CUBES.length; n++) {
      const c = CUBES[n];
      const delay = (c.i + c.j) * 26;
      const p = started ? clamp((since - delay) / 720, 0, 1) : 0;
      if (p < 1) settling = true;
      if (p <= 0) continue;
      const drop = (1 - outBack(p)) * 260;
      const a = SCENES[A][n], b = SCENES[B][n];
      let e = 0;
      if (tp >= 0) e = ease(clamp((tp - b.st * .75) / 1.85, 0, 1));
      const ci = a.i + (b.i - a.i) * e, cj = a.j + (b.j - a.j) * e;
      const moved = a.i !== b.i || a.j !== b.j || a.z !== b.z;
      const cz = a.z + (b.z - a.z) * e + (moved ? Math.sin(Math.PI * e) * 2.6 : 0);
      const vis = a.vis + (b.vis - a.vis) * e;
      const logoW = (A === 0 ? 1 - e : 0) + (B === 0 && A !== 0 ? e : 0);
      c.ci = ci; c.cj = cj;
      // shockwave physics
      if (c.kick > 0 && now >= c.kick) { c.vz = Math.max(c.vz, c.kickV); c.kick = -1; }
      if (c.vz || c.dz) {
        c.dz += c.vz * dt; c.vz -= 1700 * dt;
        if (c.dz <= 0) { c.dz = 0; c.vz = Math.abs(c.vz) > 110 ? -c.vz * .34 : 0; }
      }
      if (vis < .03) continue;
      const dx = ci + .5 - gx, dy = cj + .5 - gy, near = Math.exp(-(dx * dx + dy * dy) / 12) * logoW;
      const wave = REDUCED ? 0 : (Math.sin(t * 1.5 - (ci + cj) * .33) + 1) * 3.2;
      const h = (logoW * (14 + wave + near * 38) + (1 - logoW) * CH) * vis;
      const glow = Math.min(1, near * 1.2 + Math.min(1, c.dz / 60) * .6);
      const amb = 1 - (ci + cj) / (2 * N);
      // light sweeps from the top of the screen to the bottom
      const yv = (ci + cj) - (cz * CH + c.dz) / V;
      const sweep = ((t % 5.5) / 5.5) * (2 * N + 40) - 20;
      const band = REDUCED ? 0 : Math.exp(-Math.pow(yv - sweep, 2) / 9);
      const topC = mix(mixA('#FF4A4A', '#FF8C8C', amb * .5), '#FFE6E6', Math.min(1, band * .7 + glow * .55));
      const leftC = mix('#E62E2E', '#FF7070', Math.min(1, band * .45 + glow * .4));
      const rightC = mix('#A81212', '#D83A3A', Math.min(1, band * .4 + glow * .4));
      const z0 = drop + c.dz + cz * CH;
      items.push({ key: ci + cj + cz * .01, draw: () => box(ci, cj, 1, 1, z0, h, topC, leftC, rightC, 'rgba(255, 255, 255, .24)') });
      if (c.vz || c.dz) settling = true;
    }
    if (started && since > 300) {
      const p = clamp((since - 300) / 900, 0, 1), e = outBack(p);
      for (const b of (W < 700 ? [] : BLOCKS)) {
        items.push({ key: b.i + b.w / 2 + b.j + b.d / 2, draw: () => {
          const h = b.h * e;
          if (h < .5) return;
          box(b.i, b.j, b.w, b.d, 0, h, b.top, b.left, b.right);
          ctx.save();
          if (b.label) {
            const o = P(b.i, b.j + b.d, h);
            ctx.setTransform(dpr * .866025, dpr * .5, 0, dpr, dpr * o[0], dpr * o[1]);
            const L = U / .866025;
            ctx.globalAlpha = e;
            ctx.fillStyle = b.labelColor; ctx.font = `500 ${Math.max(9, L * .62).toFixed(1)}px "Geist Mono", ui-monospace, monospace`;
            ctx.fillText(b.label, L * .45, Math.min(h - 4, L * .95));
          }
          if (b.glyph) {
            const o = P(b.i, b.j, h);
            ctx.setTransform(dpr * .866025, dpr * .5, -dpr * .866025, dpr * .5, dpr * o[0], dpr * o[1]);
            const L = U / .866025;
            ctx.globalAlpha = e;
            ctx.fillStyle = '#EF4444'; ctx.font = `500 ${(b.w * L * .36).toFixed(1)}px "Geist Mono", ui-monospace, monospace`;
            ctx.fillText(b.glyph, b.w * L * .14, b.d * L * .64);
          }
          ctx.restore();
        } });
      }
    }
    items.sort((a, b) => a.key - b.key).forEach(it => it.draw());

    while (ripples.length && now - ripples[0].t > 1800) ripples.shift();
    const active = visible && (!REDUCED || settling || ripples.length);
    raf = active ? requestAnimationFrame(frame) : 0;
  }

  // drop in each time the footer arrives
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !started) { started = true; t0 = performance.now() + 150; }
    if (visible) kick();
  }, { threshold: .25 }).observe(stage);
  // reset once it has fully left the screen, so scrolling back down replays the drop
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) { started = false; visible = false; }
  }, { threshold: 0 }).observe(stage);
})();
