/* The Deep: scroll depth, depth gauge, tentacle, marine snow. Decorative only; the page works without it. */
(function () {
  var body = document.body;
  if (!body.classList.contains('deep')) return;
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var zones = [].slice.call(document.querySelectorAll('[data-depth]'));
  var gNum = document.querySelector('.deep-gauge .g-num');
  var gZone = document.querySelector('.deep-gauge .g-zone');
  var mob = document.querySelector('.deep-mobile-depth');
  var tent = document.querySelector('.deep-tentacle');
  var path = tent && tent.querySelector('path');
  var suckers = tent ? [].slice.call(tent.querySelectorAll('circle')) : [];
  var len = 0, ticking = false, lastDepth = -1;

  function fmt(m) { return m.toLocaleString('en-US') + ' m'; }

  function buildTentacle() {
    if (!tent || window.innerWidth <= 1100) return;
    var main = document.getElementById('main');
    var h = main.offsetHeight, x = 46, d = 'M' + x + ' 0', y = 0, side = 1;
    while (y < h) { var ny = Math.min(y + 260, h); d += ' Q' + (x + side * 34) + ' ' + (y + 130) + ' ' + x + ' ' + ny; y = ny; side = -side; }
    tent.setAttribute('height', h); tent.setAttribute('viewBox', '0 0 90 ' + h); tent.style.height = h + 'px';
    path.setAttribute('d', d);
    len = path.getTotalLength();
    path.style.strokeDasharray = len; path.style.strokeDashoffset = reduce ? 0 : len;
    suckers.forEach(function (c, i) {
      var p = path.getPointAtLength(len * (i + 1) / (suckers.length + 1));
      c.setAttribute('cx', p.x + 12); c.setAttribute('cy', p.y); c.setAttribute('r', 4);
      c.dataset.at = (i + 1) / (suckers.length + 1);
    });
  }

  function update() {
    ticking = false;
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    var d = Math.min(1, Math.max(0, window.scrollY / max));
    root.style.setProperty('--d', d.toFixed(4));
    body.style.setProperty('--d', d.toFixed(4));

    // depth readout: interpolate between the zone in view and the next one
    var mid = window.scrollY + window.innerHeight * 0.3, cur = zones[0], next = null;
    for (var i = 0; i < zones.length; i++) { if (zones[i].offsetTop <= mid) { cur = zones[i]; next = zones[i + 1] || null; } }
    if (cur) {
      var a = +cur.dataset.depth, m = a;
      if (next) { var t = (mid - cur.offsetTop) / Math.max(1, next.offsetTop - cur.offsetTop); m = a + (+next.dataset.depth - a) * Math.min(1, Math.max(0, t)); }
      m = Math.round(m / 10) * 10;
      if (m !== lastDepth) {
        lastDepth = m;
        if (gNum) gNum.textContent = fmt(m);
        if (gZone) gZone.textContent = cur.dataset.zone;
        if (mob) mob.textContent = fmt(m);
      }
    }
    if (path && len && !reduce) {
      var mainTop = document.getElementById('main').offsetTop;
      var drawn = Math.min(1, Math.max(0, (window.scrollY + window.innerHeight * 0.75 - mainTop) / (path.getBoundingClientRect().height || 1)));
      path.style.strokeDashoffset = (len * (1 - drawn)).toFixed(1);
      suckers.forEach(function (c) { c.classList.toggle('lit', drawn >= +c.dataset.at); });
    } else { suckers.forEach(function (c) { c.classList.add('lit'); }); }
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  // sections settle in as they arrive
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('here'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.deep-in').forEach(function (el) { io.observe(el); });
  } else { document.querySelectorAll('.deep-in').forEach(function (el) { el.classList.add('here'); }); }

  // marine snow: small, slow, pauses when hidden; skipped for reduced motion
  function snow() {
    if (reduce) return;
    var c = document.getElementById('deep-snow'); if (!c || !c.getContext) return;
    var x = c.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 1.5), W, H, P = [];
    var n = window.innerWidth < 768 ? 26 : 56;
    function size() { W = c.width = Math.floor(innerWidth * dpr); H = c.height = Math.floor(innerHeight * dpr); }
    size(); window.addEventListener('resize', size, { passive: true });
    for (var i = 0; i < n; i++) P.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, s: .00008 + Math.random() * .00022, w: Math.random() * 6.28 });
    var running = true;
    document.addEventListener('visibilitychange', function () { running = !document.hidden; if (running) requestAnimationFrame(frame); });
    function frame(t) {
      if (!running) return;
      var d = parseFloat(body.style.getPropertyValue('--d')) || 0;
      x.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        p.y -= p.s * 16; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        var px = (p.x + Math.sin(t / 4000 + p.w) * .006) * W, py = p.y * H;
        var g = d * d; // cream near the surface, gold and glowing in the deep
        x.fillStyle = 'rgba(' + Math.round(255) + ',' + Math.round(247 - 36 * g) + ',' + Math.round(230 - 123 * g) + ',' + (0.18 + 0.5 * g).toFixed(2) + ')';
        if (g > .2) { x.shadowColor = 'rgba(255,211,107,.8)'; x.shadowBlur = 8 * dpr * g; } else { x.shadowBlur = 0; }
        x.beginPath(); x.arc(px, py, p.r * dpr * (1 + g * .6), 0, 6.283); x.fill();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { buildTentacle(); onScroll(); }, { passive: true });
  window.addEventListener('load', function () {
    buildTentacle(); update();
    (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(snow);
  });
  update();
})();
