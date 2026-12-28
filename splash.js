// Ulaz u aplikaciju: krug oko loga se puni dok se podaci učitavaju, a na dodir se logo
// raspe u komadiće koji se slože u natpis AGVO. Natpis se zatim razleti i otvori se aplikacija.
(function () {
  var el = document.getElementById('splash'), ring = document.getElementById('sRing'), pct = document.getElementById('sPct'),
    logo = document.getElementById('sLogo'), img = document.getElementById('sImg'), tap = document.getElementById('sTap');
  var CREAM = [251, 250, 244], cur = 0, goal = 30, done = false, started = false;
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var direct = /^#(m-|app$)/.test(location.hash);          // link na određeni mod: ulazi se bez dodira
  var lang; try { lang = localStorage.getItem('fsmods-lang'); } catch (e) {}
  lang = lang || (navigator.language || 'hr').slice(0, 2);
  var TAP = { hr: 'Dodirni logo za ulaz', de: 'Tippe auf das Logo', en: 'Tap the logo to enter' };
  var txt = TAP[lang] || TAP.hr;
  document.documentElement.style.overflow = 'hidden';
  try { document.fonts.load('600 100px Inter', 'AGVO'); } catch (e) {}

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

  // Natpis: tamna zaobljena pločica 360 × 92 s listom od kockica i bijelim slovima AGVO
  var FW = 360, FH = 92, LEAF = [
    '.........KKKKKK.', '.....KKKKHHHHLK.', '...KKHHHHLLLLLK.', '..KHHLLLLLLLVLK.', '.KHLLLLLLLLVLLK.', '.KHLLLLLLVVLLLK.', 'KHLLLLLVVLLLLLK.', 'KHLLLVVLLLLLLK..',
    'KHLLVLLLLLLLLK..', 'KHLVLLLLLLLLK...', 'KLVLLLLLLLLLK...', '.KVLLLLLLLKK....', '.KSKLLLKKK......', '.KSKKKK.........', '.KSK............', '..K.............'],
    COL = { K: '#0a0f08', L: '#b6ea45', H: '#ecffb8', V: '#4c8a26', S: '#58a87a' };
  function word(g) {
    g.fillStyle = '#34343a'; g.beginPath(); g.moveTo(22, 0); g.arcTo(FW, 0, FW, FH, 22); g.arcTo(FW, FH, 0, FH, 22); g.arcTo(0, FH, 0, 0, 22); g.arcTo(0, 0, FW, 0, 22); g.closePath(); g.fill();
    LEAF.forEach(function (row, y) { for (var x = 0; x < 16; x++) if (COL[row[x]]) { g.fillStyle = COL[row[x]]; g.fillRect(23 + x * 4, 14 + y * 4, 4.05, 4.05); } });
    g.fillStyle = 'rgb(' + CREAM + ')'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    var f = '600 100px Inter, "Helvetica Neue", Arial, sans-serif'; g.font = f;
    var z = Math.min(86, 100 * 236 / g.measureText('AGVO').width), m;
    g.font = f.replace('100px', z + 'px'); m = g.measureText('AGVO'); g.fillText('AGVO', 98 + (240 - m.width) / 2, 46 + z * .364);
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
      to = sample(FW, FH, 3, word);
    } catch (e) { return close(); }
    if (!from.length) return close();
    var cv = document.getElementById('sCanvas'), dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, g = cv.getContext('2d');
    cv.width = W * dpr; cv.height = H * dpr; g.scale(dpr, dpr);
    var k = r.width / 300, tw = Math.min(W * .86, 460), s = tw / 360, ox = (W - tw) / 2, oy = r.top + r.height / 2 - FH / 2 * s;
    // oštar natpis koji se pokaže kad su komadići na mjestu
    var crisp = document.createElement('canvas'), cg; crisp.width = tw * dpr; crisp.height = FH * s * dpr; cg = crisp.getContext('2d'); cg.scale(s * dpr, s * dpr); word(cg);
    // nasumičan par: komadić loga → točka natpisa
    for (var i = to.length - 1; i > 0; i--) { var j = Math.random() * (i + 1) | 0, x = to[i]; to[i] = to[j]; to[j] = x; }
    var n = Math.max(from.length, to.length), P = [];
    for (i = 0; i < n; i++) {
      var a = from[i % from.length], b = to[i % to.length], an = Math.random() * 6.283, far = 40 + Math.random() * Math.min(W, 520) * .45;
      P.push({ x: r.left + a[0] * k, y: r.top + a[1] * k, c: a, tx: ox + b[0] * s, ty: oy + b[1] * s, d: b,
        mx: Math.cos(an) * far, my: Math.sin(an) * far, w: Math.random() * .28, v: Math.random(), s0: 6 * k + .6, s1: 3 * s + .5 });
    }
    el.classList.add('burst');
    var t0 = 0, FORM = 1500, HOLD = 1000, LEAVE = 900;
    function frame(now) {
      t0 = t0 || now; var t = now - t0, out = Math.max(0, t - FORM - HOLD) / LEAVE;
      g.clearRect(0, 0, W, H);
      if (out > .3) el.classList.add('open');
      var fly = out * out;
      for (var i = 0; i < P.length; i++) {
        var p = P[i], u = Math.min(1, Math.max(0, (t / FORM - p.w) / .72)), e = u * u * (3 - 2 * u), arc = Math.sin(u * Math.PI);
        var x = mix(p.x, p.tx, e) + p.mx * arc, y = mix(p.y, p.ty, e) + p.my * arc, z = mix(p.s0, p.s1, e), al = 1;
        if (out > 0) {
          x += ((x - W / 2) * (1.2 + p.v * 2) + p.mx) * fly; y += ((p.ty - oy - FH / 2 * s) * (2 + p.v * 4) + p.my * 1.6) * fly;
          al = Math.max(0, 1 - out * (1 + p.v * .5)); z *= 1 + out * .6;
        }
        if (al <= 0) continue;
        g.globalAlpha = al;
        g.fillStyle = 'rgb(' + (mix(p.c[2], p.d[2], e) | 0) + ',' + (mix(p.c[3], p.d[3], e) | 0) + ',' + (mix(p.c[4], p.d[4], e) | 0) + ')';
        g.fillRect(x - z / 2, y - z / 2, z, z);
      }
      if (!out && t > FORM - 150) { g.globalAlpha = Math.min(1, (t - FORM + 150) / 200); g.drawImage(crisp, ox, oy, tw, FH * s); }
      if (out < 1) requestAnimationFrame(frame); else close();
    }
    requestAnimationFrame(frame);
  }
  window.__splash = function (v) { if (v > goal) goal = v; };
  window.__splashDone = function () { done = true; };
  setTimeout(function () { done = true; }, 12000);   // sigurnosno: ulaz se nikad ne zaglavi
})();
