/* Özkaymak · Varyasyon 2 · etkileşimler (dış kaynak yok) */
(function () {
  'use strict';
  var body = document.body;
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };

  /* Yazı tipleri yüklenince giriş */
  /* Dar yazı: metni sar, yatay sıkıştır, boşalan genişliği negatif kenar boşluğuyla geri al */
  var DAR = '.hero-kelime-ic span, .iki-kelime .dev span, .dagilim span, .konfor .dev, .oteller .dev, .dev-orta, .fiyat, .koltuk-foto .no, .binis-sayac span, .saat span, .kapanis-kelime-ic';
  function darla() {
    $$(DAR).forEach(function (el) {
      if (el.classList.contains('dar-i')) return;
      var i = el.firstElementChild && el.firstElementChild.classList.contains('dar-i') ? el.firstElementChild : null;
      if (!i) { i = document.createElement('span'); i.className = 'dar-i'; while (el.firstChild) i.appendChild(el.firstChild); el.appendChild(i); }
      var k = parseFloat(getComputedStyle(el).getPropertyValue('--dk')) || 0.56;
      i.style.marginRight = (-(1 - k) * i.offsetWidth) + 'px';
    });
  }
  window.darla = darla;
  var basla = function () { darla(); body.classList.add('yuklendi'); };
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(basla); setTimeout(basla, 1500); } else basla();

  /* Menü ve sefer paneli */
  var menuDug = $('.kapsul-menu'), seferDug = $('.kapsul-sefer');
  function menu(ac) {
    body.classList.toggle('menu-acik', ac); menuDug.setAttribute('aria-expanded', ac);
    $('.tam-menu').setAttribute('aria-hidden', !ac); if (ac) sefer(false);
  }
  function sefer(ac) {
    body.classList.toggle('sefer-acik', ac); seferDug.setAttribute('aria-expanded', ac);
    $('.sefer-panel').setAttribute('aria-hidden', !ac); if (ac) menu(false);
  }
  menuDug.addEventListener('click', function () { menu(!body.classList.contains('menu-acik')); });
  seferDug.addEventListener('click', function () { sefer(!body.classList.contains('sefer-acik')); });
  $$('.tam-menu a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); sefer(false); } });
  $$('[data-sefer]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var f = $('.sefer-panel');
      if (a.dataset.a) { f.nereden.value = a.dataset.a; f.nereye.value = a.dataset.b; }
      sefer(true);
    });
  });
  var form = $('.sefer-panel');
  var bugun = new Date(); form.tarih.value = bugun.toISOString().slice(0, 10);
  $('.ters', form).addEventListener('click', function () {
    var a = form.nereden.value, b = form.nereye.value;
    if (![].some.call(form.nereye.options, function (o) { return o.value === a; })) return;
    form.nereye.value = a; if ([].some.call(form.nereden.options, function (o) { return o.value === b; })) form.nereden.value = b;
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var akd = /Alanya|Antalya/.test(form.nereye.value) && /İstanbul|Ankara/.test(form.nereden.value);
    $('.sonuc', form).textContent = 'DEMO: ' + form.nereden.value + ' → ' + form.nereye.value + ' için sefer listesi burada açılır.' +
      (akd ? ' YHT aktarmalı seçenek de gösterilir.' : '');
  });

  /* Karo sahneleri: 4x2 karo, sütun gecikmeli */
  $$('.karo-sahne').forEach(function (s) {
    var kap = $('.karolar', s), img = s.dataset.img, pos = s.dataset.pos || '50% 50%';
    var mobil = window.matchMedia('(max-width:760px)').matches, sut = mobil ? 2 : 4, sat = 2;
    for (var r = 0; r < sat; r++) for (var c = 0; c < sut; c++) {
      var k = document.createElement('div'); k.className = 'karo';
      var i = document.createElement('i');
      i.style.backgroundImage = 'url(' + img + ')';
      i.style.backgroundSize = (sut * 100) + '% ' + (sat * 100) + '%';
      i.dataset.c = c; i.dataset.r = r;
      i.style.transitionDelay = (c * 0.14 + r * 0.08) + 's';
      k.appendChild(i); kap.appendChild(k);
    }
    s._pos = pos;
  });
  /* cover benzeri konum: görselin oranına göre karo arka planı */
  function karoKonum() {
    $$('.karo-sahne').forEach(function (s) {
      var w = s.clientWidth, h = s.clientHeight, im = s._im;
      if (!im) { im = s._im = new Image(); im.onload = karoKonum; im.src = s.dataset.img; return; }
      if (!im.naturalWidth) return;
      var olc = Math.max(w / im.naturalWidth, h / im.naturalHeight), bw = im.naturalWidth * olc, bh = im.naturalHeight * olc;
      var p = s._pos.split(' '), px = parseFloat(p[0]) / 100, py = parseFloat(p[1]) / 100;
      var ox = (w - bw) * px, oy = (h - bh) * py;
      $$('.karo i', s).forEach(function (i) {
        var kw = i.parentNode.clientWidth, kh = i.parentNode.clientHeight;
        i.style.backgroundSize = bw + 'px ' + bh + 'px';
        i.style.backgroundPosition = (ox - i.dataset.c * kw) + 'px ' + (oy - i.dataset.r * kh) + 'px';
      });
    });
  }
  karoKonum(); window.addEventListener('resize', karoKonum);

  /* Görünürlük: bölüm girince sınıf */
  var io = new IntersectionObserver(function (gir) {
    gir.forEach(function (g) { if (g.isIntersecting) g.target.classList.add('gorundu'); });
  }, { threshold: 0.28 });
  $$('.karo-sahne, .iki-kelime, #koltuk-baslik, .yol').forEach(function (el) { io.observe(el); });

  /* Koyu bölümde ızgara rengi + üst şerit */
  var koyular = $$('.koyu, .kapanis');
  function kaydir() {
    var y = window.scrollY, vh = window.innerHeight, orta = vh * 0.5, koyu = false;
    koyular.forEach(function (k) { var r = k.getBoundingClientRect(); if (r.top < orta && r.bottom > orta) koyu = true; });
    body.classList.toggle('koyu-modda', koyu);
    body.classList.toggle('serit-acik', y > vh * 0.9);
    /* hero: dev yazı yatay kayma, otobüsler hafif paralaks */
    if (y < vh * 1.2) {
      $('.hero-kelime-ic').style.translate = (-y * 0.35) + 'px 0';
      $('.otobus-on').style.transform = 'translateY(' + (y * -0.08) + 'px)';
      $('.otobus-yan').style.transform = 'translateY(' + (y * -0.16) + 'px)';
    }
    binisCiz();
  }

  /* Gerçek biniş: kaydırmaya bağlı kare dizisi */
  var N = 25, kareler = [], tuval = $('.binis-tuval'), ctx = tuval.getContext('2d'), sonKare = -1;
  for (var n = 0; n < N; n++) {
    var im = new Image(); im.decoding = 'async';
    im.src = 'img/binis/b' + (n < 10 ? '0' : '') + n + '.jpg';
    if (n === 0) im.onload = function () { sonKare = -1; binisCiz(); };
    kareler.push(im);
  }
  function ciz(im) {
    var cw = tuval.width, ch = tuval.height, r = tuval.getBoundingClientRect();
    var oran = r.width / r.height; /* canvas iç çözünürlüğünü kutu oranına uydur */
    var hedefW = 1280, hedefH = Math.round(1280 / oran);
    if (cw !== hedefW || ch !== hedefH) { tuval.width = hedefW; tuval.height = hedefH; cw = hedefW; ch = hedefH; }
    var olc = Math.max(cw / im.naturalWidth, ch / im.naturalHeight), w = im.naturalWidth * olc, h = im.naturalHeight * olc;
    ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
  }
  function binisCiz() {
    var s = $('.binis'), r = s.getBoundingClientRect(), vh = window.innerHeight;
    var p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
    var i = Math.round(p * (N - 1));
    $('.binis-cubuk i').style.width = (p * 100) + '%';
    if (i === sonKare) return;
    var im = kareler[i];
    if (!im.complete || !im.naturalWidth) return;
    sonKare = i; ciz(im);
    $('.binis-sayac span').textContent = (i < 10 ? '0' : '') + i;
  }
  window.addEventListener('scroll', kaydir, { passive: true });
  window.addEventListener('resize', function () { sonKare = -1; darla(); kaydir(); });

  /* Koltuk görüntüleyici (görüntüler: garaj çekimi 2026-11-30, cam dışı bulanık; numara eşlemesi bölge tahmini) */
  var K = 'img/koltuk/img-';
  var V = {
    1: ['1213', '1215-t6', 'ön sıra'], 2: ['1204', '1215-t6', 'ön sıra'], 3: ['1209', '1215-t6', 'ön sıra'],
    4: ['1207', '1206', '2. sıra'], 5: ['1202', '1206', '2. sıra'], 6: ['1217-t3', '1206', '2. sıra'],
    7: ['1203', '1205', '3-4. sıra'], 8: ['1203', '1206', '3-4. sıra'], 9: ['1203', '1206', '3-4. sıra'],
    10: ['1203', '1205', '3-4. sıra'], 11: ['1203', '1206', '3-4. sıra'], 12: ['1203', '1206', '3-4. sıra'],
    13: ['1226', '1225', 'orta-ön'], 14: ['1226', '1225', 'orta-ön'], 15: ['1226', '1225', 'orta-ön'],
    16: ['1226', '1225', 'orta-ön'], 17: ['1226', '1225', 'orta-ön'], 18: ['1226', '1225', 'orta-ön'],
    19: ['1219-t4', '1221-t1', 'dolap civarı'], 20: ['1219-t4', '1221-t1', 'dolap civarı'], 21: ['1219-t4', '1221-t1', 'dolap civarı'],
    22: ['1219-t4', '1221-t1', 'dolap civarı'], 23: ['1219-t4', '1221-t1', 'dolap civarı'], 24: ['1219-t4', '1221-t1', 'dolap civarı']
  };
  var plan = $('.plan'), secili = 7, bakis = 'ileri';
  for (var sira = 0; sira < 8; sira++) {
    var no = sira * 3 + 1;
    [no, 0, no + 1, no + 2].forEach(function (k) {
      var b = document.createElement('button');
      if (!k) { b.className = 'koridor'; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
      else { b.textContent = k; b.dataset.k = k; b.setAttribute('aria-label', 'Koltuk ' + k); }
      plan.appendChild(b);
    });
  }
  function tip(k) { return (k - 1) % 3 === 0 ? 'TEKLİ' : ((k - 1) % 3 === 1 ? 'İKİLİ · CAM YANI' : 'İKİLİ · KORİDOR'); }
  function goster(k, b) {
    secili = k; if (b) bakis = b;
    $$('.plan button[data-k]').forEach(function (x) { x.classList.toggle('secili', +x.dataset.k === k); });
    $$('.bakis button').forEach(function (x) { x.classList.toggle('secili', x.dataset.bakis === bakis); });
    var img = $('.koltuk-foto img'), v = V[k], src = K + (bakis === 'ileri' ? v[0] : v[1]) + '-1280.jpg';
    $('.koltuk-foto .no').textContent = (k < 10 ? '0' : '') + k;
    $('.koltuk-foto .bilgi').innerHTML = tip(k) + ' · ' + (bakis === 'ileri' ? 'İLERİ BAKIŞ' : 'CAM TARAFI') +
      '<br><small>' + v[2].toLocaleUpperCase('tr') + ' · BÖLGE TAHMİNİ · CAM DIŞI BULANIK</small>';
    if (img.getAttribute('src') === src) return;
    img.classList.add('degisiyor');
    var yeni = new Image(); yeni.onload = function () { img.src = src; img.classList.remove('degisiyor'); }; yeni.src = src;
  }
  plan.addEventListener('click', function (e) { var b = e.target.closest('button[data-k]'); if (b) goster(+b.dataset.k); });
  $$('.bakis button').forEach(function (b) { b.addEventListener('click', function () { goster(secili, b.dataset.bakis); }); });
  $$('.koltuk-foto .ok button').forEach(function (b) {
    b.addEventListener('click', function () { var k = secili + (+b.dataset.yon); if (k < 1) k = 24; if (k > 24) k = 1; goster(k); });
  });
  /* yatay kaydırma (dokunmatik) */
  var bx = null, foto = $('.koltuk-foto');
  foto.addEventListener('touchstart', function (e) { bx = e.touches[0].clientX; }, { passive: true });
  foto.addEventListener('touchend', function (e) {
    if (bx === null) return; var d = e.changedTouches[0].clientX - bx; bx = null;
    if (Math.abs(d) > 40) { var k = secili + (d < 0 ? 1 : -1); if (k < 1) k = 24; if (k > 24) k = 1; goster(k); }
  });
  goster(7);
  kaydir();

  /* Ekran görüntüsü için: ?y=bölüm-id ya da piksel (yalnız denetim) */
  var q = /[?&]y=([^&]+)/.exec(location.search);
  if (q) {
    document.documentElement.style.scrollBehavior = 'auto';
    var hedef = decodeURIComponent(q[1]), el = document.getElementById(hedef);
    var git = function () {
      var y = el ? el.getBoundingClientRect().top + window.scrollY + (+(/[?&]d=(-?\d+)/.exec(location.search) || [0, 0])[1]) : +hedef;
      window.scrollTo(0, y); kaydir();
      if (/[?&]hepsi/.test(location.search)) $$('.karo-sahne, .iki-kelime, #koltuk-baslik, .yol').forEach(function (e) { e.classList.add('gorundu'); });
    };
    git(); setTimeout(git, 300); setTimeout(git, 1200);
  }
})();
