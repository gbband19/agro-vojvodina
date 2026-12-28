// Ulaz u aplikaciju: krug oko loga se puni dok se podaci učitavaju, a na dodir se logo
// raspe u komadiće koji se slože u traktor. Traktor se zatim odveze i otvori se aplikacija.
(function () {
  var el = document.getElementById('splash'), ring = document.getElementById('sRing'), pct = document.getElementById('sPct'),
    logo = document.getElementById('sLogo'), img = document.getElementById('sImg'), tap = document.getElementById('sTap');
  var CREAM = [251, 250, 244], WHEAT = [244, 211, 94], cur = 0, goal = 30, done = false, started = false;
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var direct = /^#m-/.test(location.hash);          // link na određeni mod: ulazi se bez dodira
  var lang; try { lang = localStorage.getItem('fsmods-lang'); } catch (e) {}
  lang = lang || (navigator.language || 'hr').slice(0, 2);
  var TAP = { hr: 'Dodirni logo za ulaz', de: 'Tippe auf das Logo', en: 'Tap the logo to enter' };
  var txt = TAP[lang] || TAP.hr;
  document.documentElement.style.overflow = 'hidden';

  var timer = setInterval(function () {
    var cap = done ? 100 : Math.min(goal, 95);
    if (cur < cap) cur = Math.min(cap, cur + Math.max(.6, (cap - cur) * (done ? .14 : .07)));
    else if (!done && cur < 95) cur += .05;
    ring.style.strokeDashoffset = 100 - cur; pct.textContent = Math.floor(cur) + ' %'; el.setAttribute('aria-valuenow', Math.floor(cur));
    if (done && cur >= 100) { clearInterval(timer); setTimeout(ready, 200); }
  }, 30);

  function ready() {
    if (direct) return go();
    el.classList.add('ready'); el.removeAttribute('role'); tap.textContent = txt;
    logo.disabled = false; logo.setAttribute('aria-label', txt); logo.onclick = go;
    try { logo.focus({ preventScroll: true }); } catch (e) {}
  }
  function close() { document.documentElement.style.overflow = ''; el.remove(); }

  // Traktor nacrtan u polju 360 × 250; boje: krem, kotači sa žutim naplatkom
  function tractor(g) {
    var c = 'rgb(' + CREAM + ')', w = 'rgb(' + WHEAT + ')';
    function disc(x, y, r, f) { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    function hole(x, y, r) { g.globalCompositeOperation = 'destination-out'; disc(x, y, r, '#000'); g.globalCompositeOperation = 'source-over'; }
    g.fillStyle = c;
    g.fillRect(62, 14, 128, 13);                                                          // krov
    g.beginPath(); g.moveTo(76, 27); g.lineTo(89, 27); g.lineTo(80, 112); g.lineTo(66, 112); g.fill();   // stupovi kabine
    g.beginPath(); g.moveTo(166, 27); g.lineTo(178, 27); g.lineTo(188, 104); g.lineTo(175, 104); g.fill();
    g.beginPath(); g.moveTo(40, 112); g.quadraticCurveTo(60, 88, 110, 92); g.lineTo(170, 100); g.lineTo(300, 100);   // blatobran i hauba
    g.quadraticCurveTo(324, 102, 328, 124); g.lineTo(334, 178); g.lineTo(150, 186); g.lineTo(60, 160); g.fill();
    g.fillRect(250, 44, 11, 58); g.fillRect(247, 38, 17, 10);                             // auspuh
    g.globalCompositeOperation = 'destination-out';                                       // rešetka
    g.fillRect(216, 118, 92, 7); g.fillRect(216, 135, 96, 7);
    g.globalCompositeOperation = 'source-over';
    hole(98, 168, 80); disc(98, 168, 73, c); hole(98, 168, 44); disc(98, 168, 36, w); hole(98, 168, 11);
    hole(290, 194, 53); disc(290, 194, 46, c); hole(290, 194, 27); disc(290, 194, 21, w); hole(290, 194, 7);
  }
  function sample(W, H, step, draw) {
    var c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d', { willReadFrequently: true }); draw(g);
    var d = g.getImageData(0, 0, W, H).data, out = [];
    for (var y = step / 2; y < H; y += step) for (var x = step / 2; x < W; x += step) {
      var i = ((y | 0) * W + (x | 0)) * 4; if (d[i + 3] > 128) out.push([x, y, d[i], d[i + 1], d[i + 2]]);
    }
    return out;
  }
  function mix(a, b, t) { return a + (b - a) * t; }

  function go() {
    if (started) return; started = true;
    if (calm) { el.classList.add('out'); return setTimeout(close, 400); }
    var r = img.getBoundingClientRect(), from, to;
    try {
      from = sample(300, 300, 6, function (g) { g.drawImage(img, 0, 0, 300, 300); });
      to = sample(360, 250, 3.6, tractor);
    } catch (e) { return close(); }
    if (!from.length) return close();
    var cv = document.getElementById('sCanvas'), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, g = cv.getContext('2d');
    cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr);
    var k = r.width / 300, tw = Math.min(W * .86, 460), s = tw / 360, ox = (W - tw) / 2, oy = r.top + r.height / 2 - 125 * s;
    // nasumičan par: komadić loga → točka traktora
    for (var i = to.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, x = to[i]; to[i] = to[j]; to[j] = x; }
    var n = Math.max(from.length, to.length), P = [];
    for (i = 0; i < n; i++) {
      var a = from[i % from.length], b = to[i % to.length], an = Math.random() * 6.283, far = 40 + Math.random() * Math.min(W, 520) * .45;
      P.push({ x: r.left + a[0] * k, y: r.top + a[1] * k, c: a, tx: ox + b[0] * s, ty: oy + b[1] * s, d: b,
        mx: Math.cos(an) * far, my: Math.sin(an) * far, w: Math.random() * .28, v: Math.random(), s0: 6 * k + .6, s1: 3.6 * s + .5 });
    }
    el.classList.add('burst');
    var t0 = 0, FORM = 1500, HOLD = 550, DRIVE = 1000;
    function frame(now) {
      t0 = t0 || now; var t = now - t0, out = Math.max(0, t - FORM - HOLD) / DRIVE;
      g.clearRect(0, 0, W, H);
      if (out > .3) el.classList.add('open');
      var idle = t > FORM ? Math.sin(t / 26) * 1.1 : 0, go = out * out * (W + tw) * 1.05;
      for (var i = 0; i < P.length; i++) {
        var p = P[i], u = Math.min(1, Math.max(0, (t / FORM - p.w) / .72)), e = u * u * (3 - 2 * u), arc = Math.sin(u * Math.PI);
        var x = mix(p.x, p.tx, e) + p.mx * arc, y = mix(p.y, p.ty, e) + p.my * arc + idle, z = mix(p.s0, p.s1, e), al = 1;
        if (out > 0) {
          if (p.v < .16) { x += go * p.v * 1.6; y -= out * 70 * p.v * 6; al = Math.max(0, 1 - out * 1.7); z *= 1 + out; }   // prašina ostaje iza
          else x += go;
        }
        if (al <= 0 || x > W + 10) continue;
        g.globalAlpha = al;
        g.fillStyle = 'rgb(' + (mix(p.c[2], p.d[2], e) | 0) + ',' + (mix(p.c[3], p.d[3], e) | 0) + ',' + (mix(p.c[4], p.d[4], e) | 0) + ')';
        g.fillRect(x - z / 2, y - z / 2, z, z);
      }
      if (out < 1) requestAnimationFrame(frame); else close();
    }
    requestAnimationFrame(frame);
  }
  window.__splash = function (v) { if (v > goal) goal = v; };
  window.__splashDone = function () { done = true; };
  setTimeout(function () { done = true; }, 12000);   // sigurnosno: ulaz se nikad ne zaglavi
})();
