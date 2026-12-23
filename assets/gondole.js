/* Ski Gudauri Rental : la page se prend en télécabine. Aucune librairie. Sans ce fichier, ou en « animations réduites », la page reste complète. */
(function () {
  var R = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var lim = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var pas = function (a, b, v) { v = lim((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  if (!R.classList.contains('pret')) return;
  var P = function (x, y) { return 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; };

  /* ---------- palettes de gare : chaque case claque par une suite de caractères ---------- */
  var actifs = [], tourne = false, D = 78, RUS = R.lang === 'ru', LET = RUS ? 'АБВГДЕЖЗИКЛМНОПРСТУЦЫ' : 'ABCDEFGHIKLMNOPRSTUW';
  function equipe(c) { var v = c.textContent; c.innerHTML = '<s class="h"><b></b></s><s class="l"><b></b></s><s class="h f"><b></b></s><s class="l f"><b></b></s>'; c.classList.add('v'); c.p = [].slice.call(c.children); c.b = c.p.map(function (s) { return s.firstChild; }); c.v = v; pose(c, v, v); }
  function pose(c, neuf, vieux) { c.b[0].textContent = neuf; c.b[1].textContent = vieux; c.b[2].textContent = vieux; c.b[3].textContent = neuf; }
  function claque(c, but, retard, tours) {
    if (!c.p) equipe(c); if ((c.but === undefined ? c.v : c.but) === but && !tours) return; c.but = but;
    var s = [], j = /[A-ZА-Я]/i.test(but) ? LET : '0123456789'; for (var k = 0; k < (tours || 3); k++) s.push(j.charAt(Math.floor(Math.random() * j.length))); s.push(but);
    c.q = s; c.k = -1; c.t0 = performance.now() + (retard || 0); c.vieux = c.v; if (actifs.indexOf(c) < 0) actifs.push(c); if (!tourne) { tourne = true; requestAnimationFrame(tour); }
  }
  function tour(t) {
    actifs = actifs.filter(function (c) {
      var d = t - c.t0; if (d < 0) return true; var k = Math.floor(d / D), u = d / D - k;
      if (k >= c.q.length) { c.v = c.but; pose(c, c.v, c.v); c.p[2].style.visibility = c.p[3].style.visibility = 'hidden'; return false; }
      if (k !== c.k) { var a = k ? c.q[k - 1] : c.vieux; c.k = k; c.v = c.q[k]; pose(c, c.v, a); }
      c.p[2].style.visibility = u < .5 ? 'visible' : 'hidden'; c.p[3].style.visibility = u < .5 ? 'hidden' : 'visible';
      if (u < .5) c.p[2].style.transform = 'rotateX(' + (-180 * u).toFixed(1) + 'deg)'; else c.p[3].style.transform = 'rotateX(' + (180 * (1 - u)).toFixed(1) + 'deg)';
      return true;
    });
    if (actifs.length) requestAnimationFrame(tour); else tourne = false;
  }
  function affiche(pal, txt, retard, tours) { var c = pal.children, n = c.length; txt = String(txt); while (txt.length < n) txt = ' ' + txt; for (var i = 0; i < n; i++) claque(c[i], txt.charAt(i), (retard || 0) + i * 70, tours ? tours + i : 0); }
  function vide(pal) { [].forEach.call(pal.children, function (c) { if (!c.p) equipe(c); c.v = c.but = ' '; pose(c, c.v, c.v); }); }

  /* souris et doigt */
  var tx = 0, ty = 0, mx = 0, my = 0;
  addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  /* une boucle par scène, arrêtée hors de l'écran et onglet caché */
  function scene(el, dessine, marge) {
    var vu = false, va = false, avant = 0;
    function f(t) { if (!vu || document.hidden) { va = false; return; } var dt = Math.min(.05, (t - avant) / 1000 || .016); avant = t; dessine(t, dt); requestAnimationFrame(f); }
    function go() { if (vu && !va) { va = true; avant = 0; requestAnimationFrame(f); } }
    new IntersectionObserver(function (l) { vu = l[l.length - 1].isIntersecting; go(); }, { rootMargin: marge || '0px' }).observe(el);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) go(); });
  }
  function toile(cv, max) { var r = Math.min(devicePixelRatio || 1, 1.5), w = cv.clientWidth, h = cv.clientHeight; cv.width = Math.round(w * r); cv.height = Math.round(h * r); var g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); return g; }

  /* ---------- l'ouverture : dans la cabine, elle s'arrête, les portes s'ouvrent, on sort ---------- */
  var ouv = $('.ouv');
  if (ouv) (function () {
    var glisse = $('.glisse', ouv), fond = $('.fond', ouv), gare = $('.garep', ouv), h1 = $('h1', ouv), txt = $('.in p', ouv), btn = $('.btn', ouv), cab = $('.cab', ouv), hab = $('.habit', ouv), pg = $('.pg', ouv), pd = $('.pd', ouv), po = $$('.po', ouv), lum = $('.lum', ouv), tapis = $('.tapis', ouv), cv = $('.poudre', ouv), rats = $('.rats', ouv), rat = $('.rat', ouv), omb = $('.omb', ouv), sk = $$('.sk', ouv).map(function (e) { return { e: e, a: 0, v: 0, pose: 0 }; }), vis = [], F = [], g;
    var W, H, mob, tw, th, tl, tt, t0 = 0, saut = 0, fini = false, N = [];
    function taille() {
      W = ouv.clientWidth; H = ouv.clientHeight; mob = W <= 900; var s = h1.style.transform; h1.style.transform = 'none'; var a = h1.getBoundingClientRect(), b = ouv.getBoundingClientRect(), q = document.createRange(); q.selectNodeContents(h1); var z = q.getBoundingClientRect(); h1.style.transform = s;
      tw = z.width; th = a.height; tl = a.left - b.left; tt = a.top - b.top; g = toile(cv);
      var rx = rats.offsetLeft + rat.offsetLeft - rat.offsetWidth / 2, ry = rat.offsetTop; vis = sk.filter(function (s) { return s.e.offsetWidth; }); vis.forEach(function (s) { s.x = rx + s.e.offsetLeft + s.e.offsetWidth / 2; s.y = ry + s.e.offsetTop; s.h = s.e.offsetHeight; s.w = s.e.offsetWidth; });
    }
    taille(); addEventListener('resize', taille); if (document.fonts && document.fonts.ready) document.fonts.ready.then(taille);
    for (var i = 0; i < (innerWidth < 700 ? 46 : 110); i++) N.push({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7, p: Math.random() * 6.3 });
    if (scrollY > innerHeight * .6) saut = 9;
    ouv.addEventListener('pointerdown', function (ev) {
      if (!t0) return; if (!fini) { saut += .55; return; }
      var x = ev.clientX - ouv.getBoundingClientRect().left, s = vis.slice().sort(function (a, b) { return Math.abs(a.x - x) - Math.abs(b.x - x); })[0]; if (s) { s.v += (x < s.x ? 1 : -1) * 46; neige(s, 12); }
    });
    /* un peu de neige tombe du ski et saute à son pied */
    function neige(s, n) { for (var i = 0; i < n; i++) { var pied = i % 3; F.push(pied ? { x: s.x + (Math.random() - .5) * s.w * .7, y: s.y + s.h * .955, u: (Math.random() - .5) * 170, v: -50 - Math.random() * 120, r: 1 + Math.random() * 2.4, l: 1 } : { x: s.x + (Math.random() - .2) * s.w * .6, y: s.y + s.h * (.05 + Math.random() * .35), u: (Math.random() - .5) * 26, v: 10, r: .9 + Math.random() * 1.7, l: 1.2 }); } }
    var ralenti = function (t, d) { return Math.exp(-d * t); };
    scene(ouv, function (now, dt) {
      var t = (t0 ? (now - t0) / 1000 : 0) + saut, arr = 1 - Math.pow(1 - lim(t / 1.3, 0, 1), 2.6), j = Math.max(0, t - 1.18);
      var o = pas(1.12, 1.98, t), e = lim((t - 1.72) / 1.75, 0, 1); e = e < .5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
      mx += (tx - mx) * .05; my += (ty - my) * .05; var sc = lim(scrollY / H, 0, 1.2), vie = Math.sin(t * .22);
      var secousse = j > 0 ? Math.sin(j * 15) * ralenti(j, 4.2) : 0, roulis = Math.sin(t * 3.1 + .6) * .42 * ralenti(t, .9) + secousse * .34;
      /* le dehors */
      glisse.style.transform = P(-(1 - arr) * W * .15, -(1 - e) * H * .045) + ' scale(' + (.95 + .05 * e).toFixed(4) + ')';
      fond.style.transform = P((1 - arr) * W * .09 - mx * 9 - vie * 5, -my * 5 + sc * H * .14);
      gare.style.transform = P(-mx * 20 * e, -my * 7 * e + sc * H * .05);
      /* le râtelier est au premier plan ; les skis glissent, se calent, puis plus rien ne bouge */
      rats.style.transform = P(-(1 - arr) * W * .20 - mx * 26 * e, (1 - e) * H * .05 - my * 8 * e);
      var cale = 0; vis.forEach(function (s, k) {
        var u = lim((t - 2.2 - k * (vis.length > 3 ? .26 : .36)) / .66, 0, 1), v = 1 - Math.pow(1 - u, 2.6), q = 1 - v, c = k % 2 ? 1 : -1; cale += v;
        if (u >= .94 && !s.pose) { s.pose = 1; s.v += c * 44; neige(s, 20); }
        for (var i = 0; i < 2; i++) { s.v += (-230 * s.a - 9.5 * s.v) * dt / 2; s.a += s.v * dt / 2; } if (Math.abs(s.a) + Math.abs(s.v) < .01) s.a = s.v = 0;
        s.e.style.transform = P(q * W * .10 * c, q * H * .74) + ' rotate(' + (q * 15 * c + s.a).toFixed(3) + 'deg) scale(' + (1 + .34 * q).toFixed(4) + ')';
      }); omb.style.opacity = vis.length ? (cale / vis.length).toFixed(3) : 1;
      /* le titre est dehors : lu à travers la vitre, il grandit quand on sort */
      var s0 = lim((mob ? .60 : .335) * W / tw, .3, 1), s = s0 + (1 - s0) * e, x0 = W / 2 - tw * s0 / 2, y0 = H * (mob ? .335 : .345) - th * s0 / 2;
      h1.style.transform = P((x0 - tl) * (1 - e) - mx * 7 * e, (y0 - tt) * (1 - e) - my * 4 * e - sc * H * .06) + ' scale(' + s.toFixed(4) + ')'; h1.style.opacity = pas(.02, .45, t).toFixed(3);
      var v = pas(.55, .95, e); txt.style.opacity = v.toFixed(3); txt.style.transform = P(0, (1 - v) * 26); if (!mob) { btn.style.opacity = pas(.35, .85, e).toFixed(3); btn.style.transform = P(0, (1 - pas(.35, .9, e)) * 26); }
      /* la cabine */
      if (e < 1) {
        if (fini) { fini = false; cab.classList.remove('dehors'); }
        var z = 1 + 2.9 * Math.pow(e, 1.7); cab.style.transform = P(-mx * 10 * (1 - e), secousse * 3) + ' rotate(' + roulis.toFixed(3) + 'deg) scale(' + z.toFixed(4) + ')'; cab.style.opacity = (1 - pas(.74, .97, e)).toFixed(3);
        var c = o * (W > 600 ? 22.4 : 40) / 100 * hab.clientWidth, recul = 1 - .018 * pas(1.10, 1.24, t); pg.style.transform = P(-c, 0) + ' scale(' + recul + ')'; pd.style.transform = P(c, 0) + ' scale(' + recul + ')';
        po.forEach(function (p, k) { p.style.transform = 'rotate(' + ((Math.sin(t * 5.1 + k * .5) * 5 * ralenti(t, .55) + secousse * 7) * (1 + k * .08)).toFixed(2) + 'deg)'; });
        lum.style.opacity = (.46 * o * (1 - pas(.35, .95, e))).toFixed(3); tapis.style.opacity = (.75 * o).toFixed(3);
      } else if (!fini) { fini = true; cab.classList.add('dehors'); lum.style.opacity = 0; }
      /* neige soufflée au ras du sol */
      g.clearRect(0, 0, W, H); if (F.length) { g.fillStyle = '#fff'; F = F.filter(function (n) { n.l -= dt * 1.25; n.v += 420 * dt; n.x += n.u * dt; n.y += n.v * dt; if (n.l <= 0) return false; g.globalAlpha = Math.min(1, n.l * 1.6) * .95; g.beginPath(); g.arc(n.x, n.y, n.r, 0, 6.3); g.fill(); return true; }); g.globalAlpha = 1; }
      var f = pas(.3, 1, e) * .55; if (f > 0 && sc < 1) {
        g.fillStyle = '#fff'; var raf = .5 + .5 * Math.sin(t * .5) * Math.sin(t * .23 + 1);
        N.forEach(function (n) { n.x -= dt * (.035 + .10 * raf * n.z) * (1 + n.z); n.y += dt * .018 * n.z; if (n.x < -.02) { n.x = 1.02; n.y = Math.random(); } if (n.y > 1) n.y = 0; var y = n.y * n.y; g.globalAlpha = f * n.z * (.25 + .6 * n.y) * .9; g.beginPath(); g.arc((n.x + mx * .012 * n.z) * W, (.30 + .70 * Math.sqrt(n.y) + Math.sin(t * .9 + n.p) * .008) * H, .8 + n.z * (mob ? 1.7 : 2.3), 0, 6.3); g.fill(); }); g.globalAlpha = 1;
      }
    });
    var part = function () { if (!t0) t0 = performance.now(); };
    Promise.all($$('.monde img,.cadre-c,.pg,.pd', ouv).filter(function (i) { return i.getClientRects().length; }).map(function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(part); setTimeout(part, 2500);
  })();

  /* ---------- la descente : la cabine suit le doigt, chaque pylône affiche un prix ---------- */
  var ride = $('.ride');
  if (ride) (function () {
    var colle = $('.colle', ride), fond = $('.r-fond', ride), cv = $('.cable', ride), gon = $('.gondole', ride), pyl = $$('.pyl', ride), loin = $$('.mobi', ride), sol = $('.r-sol', ride), soli = sol.firstChild, voile = $('.voile', ride), mots = $('.r-txt', ride), split = $('.split', mots), tab = $('.tableau', mots), mis = false, jeu, rang = $$('.tableau>div', ride), pal = rang.map(function (r) { return $('.pal', r); }), txt = pal.map(function (p) { return p.dataset.v; }), g;
    var W, H, U, S, ax, ay, mob, X0, L, TW, xc = -1, vx = 0, th = 0, om = 0, etat = [0, 0, 0], sag;
    var PW = 6.4, CW = 2.9;                                              /* largeur en mètres des images pylône et cabine */
    pal.forEach(vide);
    function taille() {
      W = colle.clientWidth; H = colle.clientHeight; mob = W <= 900; var sb = split.offsetTop + split.offsetHeight, tt = tab.offsetTop; U = mob ? Math.max(W * .105, Math.min(H * .072, W * .170, (tt - sb - 10) / 5.8)) : Math.min(H * .142, W * .098); S = mob ? 7.6 : 9.6; sag = S * .042; X0 = mob ? 4.6 : 5.6; L = X0 + 2 * S + S * .45;
      ax = W * (mob ? .52 : .745); ay = mob ? Math.max(sb + U * 1.62, Math.min(H * .300, tt - U * 4.25)) : H * .295; ride.style.setProperty('--u', U + 'px'); g = toile(cv); jeu = tab.offsetTop - split.offsetTop - split.offsetHeight - 10; TW = parseFloat(getComputedStyle(sol).getPropertyValue('--tw'));
      gon.style.width = CW * U + 'px'; pyl.forEach(function (p) { p.style.width = PW * U + 'px'; }); loin.forEach(function (p) { p.style.width = CW * U * .86 + 'px'; });
    }
    taille(); addEventListener('resize', taille);
    var pente = .15, yc = function (x) { var u = (x - X0) / S; u -= Math.floor(u); return pente * x + 4 * sag * u * (1 - u); };
    gon.addEventListener('pointerdown', function (e) { om += (e.clientX > gon.getBoundingClientRect().left + gon.offsetWidth / 2 ? 1 : -1) * 1.5; });
    scene(ride, function (now, dt) {
      var r = ride.getBoundingClientRect(), q = (H - r.top) / H, p = lim(-r.top / Math.max(1, r.height - H), 0, 1), t = now / 1000;
      var but = (q < 1 ? -(1 - q) * 3.2 : 0) + p * L; if (xc === -1 || Math.abs(but - xc) > 14) { xc = but; vx = 0; }
      var v0 = vx, nx = xc + (but - xc) * (1 - Math.exp(-dt * 9)); vx = (nx - xc) / dt; var a = lim((vx - v0) / dt, -60, 60);
      for (var k = 0; k < 3; k++) { var X = X0 + k * S; if ((xc - X) * (nx - X) < 0) om += (vx > 0 ? 1 : -1) * .55; } xc = nx;
      om += (-9.6 * th - 1.25 * om - a * .030) * dt; th = lim(th + om * dt, -.24, .24);
      var cx = xc - ax / U, cy = pente * xc - ay / U, X_ = function (x) { return (x - cx) * U; }, Y_ = function (x) { return (yc(x) - cy) * U; };
      /* câbles */
      g.clearRect(0, 0, W, H); [[1.69, .30, .75], [0, 0, 1]].forEach(function (d) {
        [['#0b1d36', .040], ['rgba(190,214,240,.75)', .012]].forEach(function (m, i) { g.beginPath(); for (var x = -12; x <= W + 24; x += 18) { var w = x / U + cx - d[0], y = (yc(w) - cy + d[1] - (i ? .010 : 0)) * U; x < -11 ? g.moveTo(x, y) : g.lineTo(x, y); } g.lineWidth = Math.max(i ? .8 : 2, m[1] * U * d[2]); g.strokeStyle = m[0]; g.stroke(); });
      });
      pyl.forEach(function (e, k) { var X = X0 + k * S, x = X_(X) - PW * U * .3672, y = Y_(X) - PW * U * .2125, s = x + PW * U * .5; e.style.transform = P(x, y); e.lastElementChild.style.opacity = (mob ? pas(W * .24, W * .36, s) : pas(W * .46, W * .53, s)).toFixed(3); if (!mob) e.firstElementChild.style.opacity = (.10 + .90 * pas(W * .36, W * .50, s)).toFixed(3); });
      loin.forEach(function (e, k) { var pas_ = mob ? 8.5 : 12.4, n = 3 * pas_, x = ((k * pas_ + 4 - xc * 1.55 - t * .55) % n + n) % n - 3.2 + cx, w = CW * U * .86; e.style.transform = P(X_(x) + 1.69 * U - w / 2, (yc(x) - cy + .30) * U - w * .110) + ' rotate(' + (Math.sin(t * 1.2 + k * 2) * 1.3).toFixed(2) + 'deg)'; });
      gon.style.transform = P(ax - CW * U / 2, Y_(xc) - CW * U * .1102) + ' rotate(' + (th * 57.3 + Math.sin(t * .9) * .7).toFixed(2) + 'deg)';
      var fw = fond.offsetWidth; fond.style.transform = P(-(fw - W) * (.10 + .75 * p) - mx * 6, H * (.10 - .16 * p));
      var fin = pas(.74, 1, p); sol.style.transform = P(0, -H * (mob ? .22 : .20) * fin + H * .01); soli.style.transform = 'translate3d(' + (-((cx * U * 1.12 % TW + TW) % TW)).toFixed(1) + 'px,0,0)';
      voile.style.opacity = (1 - pas(.45, .98, q + p * 3)).toFixed(3);
      rang.forEach(function (e, k) { var X = X0 + k * S, on = xc > X - .5 ? 1 : xc < X - 1.6 ? 0 : etat[k]; if (on === etat[k]) return; etat[k] = on; e.classList.toggle('on', !!on); if (on) affiche(pal[k], txt[k], 0, 3); });
      /* le texte arrive avec la scène : titre d'abord, tableau en place tout de suite, ses palettes claquent une fois, puis à chaque pylône */
      var ty = (1 - pas(.35, .75, q)) * H * (mob ? .085 : .10); split.style.transform = P(0, ty); tab.style.transform = P(0, mob ? -Math.min(Math.max(0, 1 - q) * H, Math.max(0, jeu - ty)) : ty);
      split.style.opacity = pas(.10, .34, q).toFixed(3); tab.style.opacity = pas(mob ? .26 : .22, mob ? .5 : .48, q).toFixed(3);
      if (!mis && q > .42) { mis = true; tab.classList.add('mis'); pal.forEach(function (e, k) { affiche(e, txt[k], k * 110, 3); }); } else if (mis && q < .12) { mis = false; tab.classList.remove('mis'); pal.forEach(vide); }
    });
  })();

  /* ---------- le calcul : une cabine par set, le total claque ---------- */
  var file = $('.file');
  if (file) (function () {
    var svg = $('svg path', file), pal = $('.res .pal'), mod = $('.q', file), C = [], quoi = '', n = 0, W, w, vu = false, dern;
    var src = $('img', mod).getAttribute('src').replace(/cab-\w+\.webp/, ''); ['ski', 'board', 'single'].forEach(function (s) { new Image().src = src + 'cab-' + s + '.webp'; });
    for (var i = 0; i < 12; i++) { var q = i ? mod.cloneNode(true) : mod; if (i) file.appendChild(q); q.im = $('img', q); q.i = i; C.push(q); }
    var fl = function (x) { var u = x / W; return 10 + 4 * 26 * u * (1 - u); };
    function place(q, x) { q.style.transform = 'translate3d(' + (x - w / 2).toFixed(1) + 'px,' + (fl(lim(x, 0, W)) - 14 - w * .110).toFixed(1) + 'px,0)'; }
    function mesure() { W = file.clientWidth; w = Math.min(innerWidth < 900 ? 104 : 172, (W - 24) / Math.max(1, dern ? dern.q : 1) * .93); }
    function xs(i) { var e = Math.min(w * 1.42, (W - 24 - w) / Math.max(1, n - 1)); return W / 2 + (i - (n - 1) / 2) * e; }
    function range(neuf) {
      C.forEach(function (q, i) {
        q.im.style.width = w + 'px'; if (i >= n) { q.classList.add('sort'); place(q, -w); q.la = false; return; } q.classList.remove('sort');
        if (!q.la || neuf) { q.classList.add('net'); q.im.src = src + 'cab-' + quoi + '.webp'; place(q, W + w + i * w * .6); q.offsetWidth; q.classList.remove('net'); }
        q.la = true; place(q, xs(i)); q.classList.remove('bal'); q.offsetWidth; q.classList.add('bal');
      });
    }
    function maj(d) {
      var avant = dern; dern = d; if (!vu) return; n = d.q; mesure(); svg.setAttribute('d', 'M0 10Q' + W / 2 + ' ' + (10 + 52) + ' ' + W + ' 10');
      affiche(pal, d.tot, 0, avant && avant.tot === d.tot && quoi ? 0 : 3);
      if (quoi && quoi !== d.set) { quoi = d.set; C.forEach(function (q) { if (q.la) { q.classList.add('sort'); place(q, -w - (n - q.i) * 4); } }); setTimeout(function () { range(true); }, 420); return; } quoi = d.set; range(false);
    }
    vide(pal); C.forEach(function (q) { W = file.clientWidth; w = 92; q.classList.add('net'); place(q, W + 200); q.offsetWidth; q.classList.remove('net'); });
    document.addEventListener('calc', function (e) { maj(e.detail); }); dern = window.CALC;
    var oeil_ = new IntersectionObserver(function (l, o) { if (l.some(function (e) { return e.isIntersecting; })) { o.disconnect(); vu = true; maj(dern); } }, { rootMargin: '0px 0px -12% 0px' }); oeil_.observe(file); oeil_.observe(pal);
    addEventListener('resize', function () { if (vu) { mesure(); range(false); } });
  })();

  /* ---------- palettes posées dans la page : elles claquent en arrivant, et au doigt ---------- */
  $$('.pal[data-seul]').forEach(function (p) {
    var v = p.dataset.v, tete = p.closest('.titre-pal'), parti = false; vide(p);
    var joue = function () { affiche(p, v, 0, tete ? 6 : 3); };
    if (tete) { var go = function () { if (!parti) { parti = true; joue(); } }; (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go); setTimeout(go, 900); p.addEventListener('click', joue); p.addEventListener('pointerover', function (e) { var c = e.target.closest('i.v'); if (c && actifs.indexOf(c) < 0 && e.pointerType === 'mouse') claque(c, v.charAt([].indexOf.call(p.children, c)), 0, 4); }); }
    else new IntersectionObserver(function (l, o) { if (l[0].isIntersecting) { o.disconnect(); joue(); } }, { rootMargin: '0px 0px -8% 0px' }).observe(p);
  });

  /* ---------- fin : la cabine entre en gare, les portes s'ouvrent, le numéro s'allume ---------- */
  var arr = $('.arrivee');
  if (arr) (function () {
    var pied = arr.parentElement, nui = $('.nuitc', arr), bal = nui.firstElementChild, st = $('.st', arr), fil = $('svg', arr), x = -1, v = 0, th = 0, om = 0;
    scene(arr, function (t, dt) {
      var r = pied.getBoundingClientRect(), h = innerHeight, reste = document.documentElement.scrollHeight - scrollY - h, p = lim((h - r.top) / Math.min(r.height, h) * 1.06 - .10, 0, 1); if (reste < 6) p = 1;
      var b = 1 - Math.pow(1 - p, 1.5), W = arr.clientWidth, dock = nui.offsetLeft, sx = dock + W * .16, cab = st.clientWidth * .2787; if (x < 0) x = b;
      var v0 = v, nx = x + (b - x) * (1 - Math.exp(-dt * 5)); v = (nx - x) / dt; x = nx; om += (-14 * th - 1.6 * om - lim((v - v0) / dt, -9, 9) * .16) * dt; th = lim(th + om * dt, -.2, .2);
      var d = (1 - x) * sx, bord = dock - st.offsetLeft - st.clientWidth * .066, y = d > bord ? (d - bord) / (st.offsetLeft + st.clientWidth * .066 - parseFloat(getComputedStyle(fil).left)) * .266 * arr.clientHeight : 0;
      nui.style.transform = P(-d, -y); bal.style.transform = 'rotate(' + (th * 57.3).toFixed(2) + 'deg)';
      var la = x > .985; if (la !== pied.classList.contains('arr')) { pied.classList.toggle('arr', la); nui.classList.toggle('la', la); }
    });
  })();

  /* ---------- où nous sommes : la gare est un vrai premier plan, elle glisse devant la montagne ---------- */
  var quai = $('.loc .im');
  if (quai) (function () {
    var f = $('.fond', quai), g = $('.garep', quai), t0 = 0;
    scene(quai, function (n) {
      if (!t0) t0 = n; var t = (n - t0) / 1000, a = 1 - Math.pow(1 - lim((t - .3) / 2.2, 0, 1), 3), r = quai.getBoundingClientRect(), s = lim(-r.top / r.height, 0, 1), v = Math.sin(t * .35); mx += (tx - mx) * .05; my += (ty - my) * .05;
      f.style.transform = P(-mx * 6 - v * 3, s * r.height * .16 - my * 3); g.style.transform = P(-mx * 16 - v * 8, (1 - a) * r.height * .05 + s * r.height * .05 - my * 5) + ' scale(' + (1.05 - .05 * a).toFixed(4) + ')';
    });
  })();

  /* téléphone : le bouton collé s'efface au-dessus d'un autre bouton jaune */
  var autres = $$('main .btn:not([href^="tel:"])'), dessous = [];
  if (autres.length) {
    var bande = new IntersectionObserver(function (l) {
      l.forEach(function (e) { var i = dessous.indexOf(e.target); if (e.isIntersecting && i < 0) dessous.push(e.target); if (!e.isIntersecting && i >= 0) dessous.splice(i, 1); });
      var c = $('.ctafixe'); if (c) c.classList.toggle('cede', dessous.length > 0);
    }, { rootMargin: '-84% 0px 0px 0px' });
    autres.forEach(function (b) { bande.observe(b); });
  }

  /* ---------- photos qui respirent, plaque qui se balance, arrivées ---------- */
  var pan = $$('.wide .pan img,.bande img,.pano img'), prevu = false;
  function defile() { prevu = false; pan.forEach(function (i) { var r = i.parentElement.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { var k = (r.top + r.height / 2 - innerHeight / 2) / (innerHeight + r.height); i.style.transform = 'translate3d(0,' + (-k * 9).toFixed(2) + '%,0) scale(1.12)'; } }); }
  if (pan.length) { addEventListener('scroll', function () { if (!prevu) { prevu = true; requestAnimationFrame(defile); } }, { passive: true }); defile(); }
  var oeil = new IntersectionObserver(function (l) { l.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('la'); oeil.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  $$('.plate').forEach(function (e) { oeil.observe(e); });
  $$('.calc h2,.calc fieldset,.calc .steps,.here h2,.here .row,main .list li,.days h2,.days p,.days tbody tr,.poles>*,.find h2,.find .facts div,.post .sign,.book h2,.book li,.book img').forEach(function (e) {
    if (e.getBoundingClientRect().top < innerHeight) return; if (/^(LI|TR)$/.test(e.tagName) || e.matches('.sign,.facts div')) e.style.setProperty('--d', Math.min([].indexOf.call(e.parentElement.children, e), 6) * .07 + 's'); e.classList.add('av'); oeil.observe(e);
  });
})();
