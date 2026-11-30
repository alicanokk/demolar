(function () {
  "use strict";
  var KARE_SAYI = 213, BINIS_SAYI = 90;
  var $ = function (s, k) { return (k || document).querySelector(s); };
  var $$ = function (s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); };
  var sinir = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  var yum = function (t) { t = sinir(t, 0, 1); return t * t * (3 - 2 * t); };
  var ara = function (a, b, t) { return a + (b - a) * t; };
  var pad = function (n) { return ("00" + n).slice(-3); };
  var mobil = function () { return innerWidth <= 760; };

  /* ---------- Kare dizileri ---------- */
  function Dizi(yol, sayi, tuval) {
    this.res = new Array(sayi); this.yuklu = 0; this.sayi = sayi; this.yol = yol;
    this.tuval = tuval; this.ctx = tuval.getContext("2d"); this.son = -1; this.basladi = false;
  }
  Dizi.prototype.yukle = function (bitince, ilkN, ilkBitince) {
    if (this.basladi) return; this.basladi = true;
    var self = this, sira = [], i;
    // önce seyrek (her 8. kare), sonra kalanlar: kaydırma hemen kaba çalışır
    for (i = 0; i < this.sayi; i += 8) sira.push(i);
    for (i = 0; i < this.sayi; i++) if (i % 8) sira.push(i);
    var eszamanli = 6, k = 0;
    function sonraki() {
      if (k >= sira.length) return;
      var n = sira[k++], im = new Image();
      im.decoding = "async";
      im.onload = im.onerror = function () {
        self.res[n] = im.naturalWidth ? im : null; self.yuklu++;
        if (ilkBitince && self.yuklu === ilkN) ilkBitince();
        if (self.yuklu === self.sayi && bitince) bitince();
        self.son = -1; sonraki();
      };
      im.src = self.yol(n);
    }
    for (i = 0; i < eszamanli; i++) sonraki();
  };
  Dizi.prototype.en_yakin = function (n) {
    for (var d = 0; d < this.sayi; d++) {
      if (this.res[n - d]) return this.res[n - d];
      if (this.res[n + d]) return this.res[n + d];
    }
    return null;
  };
  Dizi.prototype.ciz = function (n) {
    n = sinir(Math.round(n), 0, this.sayi - 1);
    var t = this.tuval, r = Math.min(devicePixelRatio || 1, 2);
    var w = Math.round(t.clientWidth * r), h = Math.round(t.clientHeight * r);
    if (t.width !== w || t.height !== h) { t.width = w; t.height = h; this.son = -1; }
    if (n === this.son) return;
    var im = this.en_yakin(n); if (!im) return;
    var s = Math.max(w / im.naturalWidth, h / im.naturalHeight);
    var iw = im.naturalWidth * s, ih = im.naturalHeight * s;
    this.ctx.drawImage(im, (w - iw) / 2, (h - ih) / 2, iw, ih);
    if (this.res[n]) this.son = n;
  };

  var ucus = new Dizi(function (n) { return "kare/d" + pad(n) + ".jpg"; }, KARE_SAYI, $("#ucusTuval"));
  var binis = new Dizi(function (n) { return "binis/g" + pad(n) + ".jpg"; }, BINIS_SAYI, $("#binisTuval"));

  /* ---------- Yükleyici ---------- */
  var yk = $("#yukleyici"), izgara = $("#ykIzgara"), bloklar = [];
  for (var b = 0; b < 60; b++) { var i = document.createElement("i"); izgara.appendChild(i); bloklar.push(i); }
  var acildi = false;
  function ac() {
    if (acildi) return; acildi = true;
    ucus.ciz(0);
    var karisik = bloklar.slice().sort(function () { return Math.random() - 0.5; });
    karisik.forEach(function (el, k) { el.style.transitionDelay = (k * 14) + "ms"; });
    requestAnimationFrame(function () { yk.classList.add("acik"); guncelle(); });
    setTimeout(function () { yk.remove(); }, 60 * 14 + 600);
  }
  var yuzdeEl = $("#ykYuzde");
  var yuzdeT = setInterval(function () {
    yuzdeEl.textContent = Math.round(100 * ucus.yuklu / KARE_SAYI);
    if (acildi) clearInterval(yuzdeT);
  }, 80);
  ucus.yukle(null, 28, ac);
  setTimeout(ac, 6000);

  /* ---------- Köşe kelimeleri: harf harf ---------- */
  var ucluler = $$(".uclu").map(function (u) {
    var kelimeler = $$(".kelime", u).map(function (k) {
      var metin = k.textContent; k.textContent = ""; k.setAttribute("aria-label", metin);
      var harfler = Array.prototype.map.call(metin, function (c) {
        var s = document.createElement("span"); s.className = "h"; s.textContent = c; s.setAttribute("aria-hidden", "true");
        k.appendChild(s); return s;
      });
      return harfler;
    });
    return { el: u, bas: +u.dataset.bas, son: +u.dataset.son, kelimeler: kelimeler, aktif: true };
  });
  function ucluGuncelle(p) {
    ucluler.forEach(function (u) {
      var q = (p - u.bas) / (u.son - u.bas);
      var icinde = q > -0.05 && q < 1.05;
      if (!icinde && !u.aktif) return;
      u.aktif = icinde;
      u.kelimeler.forEach(function (harfler, w) {
        var n = harfler.length;
        harfler.forEach(function (h, j) {
          var gir = yum((q - 0.03 - w * 0.07 - (j / n) * 0.16) / 0.09);
          var cik = yum((q - 0.80 - w * 0.025 - (j / n) * 0.09) / 0.08);
          var o = gir * (1 - cik);
          h.style.opacity = o.toFixed(3);
          h.style.filter = o > 0.995 ? "none" : "blur(" + ((1 - gir) * 16 + cik * 18).toFixed(1) + "px)";
          h.style.transform = "translateX(" + ((1 - gir) * -0.06 + cik * 0.08).toFixed(3) + "em)";
        });
      });
    });
  }

  /* ---------- Koltuk karesi ---------- */
  var kPanel = $("#kPanel"), kAd = $(".k-ad"), yildiz = $(".yildiz"), kNo = $("#kNo");
  var sayaclar = $$(".sayac"), sayacDondu = false, kNot = $("#kNot");
  var secili = 12, gorunum = "ileri";
  var harita = $("#kHarita");
  for (var sira = 1; sira <= 8; sira++) {
    [[3 * sira, 1], [3 * sira - 1, 2], [3 * sira - 2, 4]].forEach(function (d) {
      var bt = document.createElement("button");
      bt.textContent = d[0]; bt.dataset.no = d[0];
      bt.style.gridColumn = sira; bt.style.gridRow = d[1];
      bt.setAttribute("aria-label", "Koltuk " + d[0]);
      if (d[0] === 12) bt.className = "secili";
      harita.appendChild(bt);
    });
  }
  function fotoYukle() {
    var v = (window.KOLTUKLAR || {})[secili]; if (!v) return;
    var src = "img/koltuk/" + v[gorunum];
    var a = $("#kFoto"), b2 = $("#kFoto2");
    if (a.getAttribute("src") === src) return;
    b2.onload = function () {
      b2.style.opacity = 1;
      setTimeout(function () { a.src = src; a.alt = "Koltuk " + secili + ", " + (gorunum === "cam" ? "cama" : "ileri") + " bakış, gerçek çekim"; b2.style.opacity = 0; }, 620);
    };
    b2.src = src;
    var kenar = (secili % 3 === 2) ? "KORİDOR" : "CAM KENARI";
    $("#kAlt").textContent = (secili % 3 === 1 ? "TEKLİ" : "2+1") + " · " + kenar;
    kNot.textContent = "Gerçek çekim · " + (v.not || "").replace(/;.*$/, "") + " · konum bölge tahmini";
  }
  function noDondur(hedef) {
    var bas = +kNo.textContent || 1, t0 = performance.now();
    (function ad(t) {
      var x = yum((t - t0) / 450);
      kNo.textContent = Math.round(ara(bas, hedef, x));
      if (x < 1) requestAnimationFrame(ad);
    })(t0);
  }
  harita.addEventListener("click", function (e) {
    var bt = e.target.closest("button"); if (!bt) return;
    $$("button", harita).forEach(function (x) { x.classList.toggle("secili", x === bt); });
    secili = +bt.dataset.no; noDondur(secili); fotoYukle();
  });
  $$(".k-gorunum button").forEach(function (bt) {
    bt.addEventListener("click", function () {
      $$(".k-gorunum button").forEach(function (x) { x.classList.toggle("aktif", x === bt); });
      gorunum = bt.dataset.g; fotoYukle();
    });
  });
  function sayacDon() {
    if (sayacDondu) return; sayacDondu = true;
    sayaclar.forEach(function (s, k) {
      var el = $(".sayi", s), hedef = el.dataset.hedef;
      if (!/^\d+$/.test(hedef)) return;
      var son = +hedef, bas = son > 100 ? son - 60 : 0, t0 = performance.now() + k * 120;
      (function ad(t) {
        var x = yum((t - t0) / 1300);
        el.textContent = Math.round(ara(bas, son, x));
        if (x < 1) requestAnimationFrame(ad);
      })(performance.now());
    });
  }
  function koltukGuncelle() {
    var s = $("#koltuk"), r = s.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < 0 || r.top > vh) return;
    var k = sinir(-r.top / (s.offsetHeight - vh), 0, 1);
    var a = yum(k / 0.4);
    // giriş: sol yarı tam boy cam panel (ref 05) -> üst şerit (ref 06)
    var yuk = mobil() ? ara(vh, 210, a) : ara(vh, Math.max(0.14 * vh, 128), a);
    if (r.top > 0) yuk = vh;
    kPanel.style.top = "0px"; kPanel.style.height = yuk + "px";
    var adY = r.top > 0 ? vh * 0.50 : ara(vh * 0.50, vh * (mobil() ? 0.56 : 0.32), a);
    kAd.style.top = (adY - kAd.offsetHeight / 2) + "px";
    yildiz.style.opacity = yum((k - 0.3) / 0.15); $(".k-arti").style.opacity = yum((k - 0.3) / 0.15);
    sayaclar.forEach(function (x) { x.style.opacity = yum((k - 0.25) / 0.15); });
    if (k > 0.32) sayacDon();
  }

  /* ---------- Lacivert pencere ---------- */
  var fPencere = $("#fPencere"), fCumle = $("#fCumle"), fOynat = $("#fOynat"), fNot = $("#fNot"), fEtiket = $("#fEtiket");
  var cumleHarf = [];
  $$("span", fCumle).forEach(function (sat) {
    var m = sat.textContent; sat.textContent = "";
    Array.prototype.forEach.call(m, function (c) { var h = document.createElement("span"); h.textContent = c; h.style.display = "inline"; sat.appendChild(h); cumleHarf.push(h); });
  });
  function filoGuncelle() {
    var s = $("#filo"), r = s.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    if (r.top < vh * 2) binis.yukle();
    if (r.bottom < 0 || r.top > vh) return;
    var f = sinir(-r.top / (s.offsetHeight - vh), 0, 1);
    var g = yum((f - 0.06) / 0.16);
    var m = mobil();
    var x0 = m ? 16 : 0.174 * vw, y0 = m ? 0.3 * vh : 0.238 * vh, w0 = m ? vw - 32 : 0.653 * vw, h0 = m ? 0.36 * vh : 0.524 * vh;
    fPencere.style.left = ara(x0, 0, g) + "px"; fPencere.style.top = ara(y0, 0.092 * vh, g) + "px";
    fPencere.style.width = ara(w0, vw, g) + "px"; fPencere.style.height = ara(h0, 0.815 * vh, g) + "px";
    var n = cumleHarf.length, q = sinir((f + (r.top > 0 ? -r.top / vh * 0.3 : 0)) / 0.08 + 0.4, 0, 1.4);
    cumleHarf.forEach(function (h, j) {
      var o = yum((q - j / n * 0.8) / 0.2);
      h.style.opacity = (0.15 + 0.85 * o).toFixed(2); h.style.filter = o > 0.99 ? "none" : "blur(" + ((1 - o) * 6).toFixed(1) + "px)";
    });
    var b = (f - 0.27) / 0.68, canli = b > 0;
    binis.tuval.style.opacity = canli ? 1 : 0;
    fOynat.style.opacity = g > 0.5 ? 0 : 1;
    fNot.style.opacity = canli ? 0.85 : 0;
    fEtiket.textContent = canli ? "GERÇEK BİNİŞ" : "FİLO";
    if (canli) binis.ciz(sinir(b, 0, 1) * (BINIS_SAYI - 1));
  }

  /* ---------- Alıntı: kelime kelime netleşir ---------- */
  var alinti = $("#alintiYazi"), alintiK = [];
  (function () {
    var m = alinti.textContent.split(" "); alinti.textContent = "";
    m.forEach(function (w, k) { var s = document.createElement("span"); s.className = "s bulanik"; s.textContent = w + (k < m.length - 1 ? " " : ""); alinti.appendChild(s); alintiK.push(s); });
  })();
  function alintiGuncelle() {
    var r = alinti.getBoundingClientRect(), vh = innerHeight;
    var q = sinir((vh * 0.92 - r.top) / (vh * 0.55), 0, 1);
    var sinirK = Math.round(q * alintiK.length);
    alintiK.forEach(function (s, k) { s.classList.toggle("bulanik", k >= sinirK); });
  }

  /* ---------- Genel kaydırma döngüsü ---------- */
  var paragraflar = $$(".paragraf, .ucus-son"), etiket = $("#ucusEtiket");
  var hedefKare = 0, simdiKare = 0;
  var acikBolumler = $$("[data-acik]");
  function guncelle() {
    var s = $("#ucus"), r = s.getBoundingClientRect(), vh = innerHeight;
    var p = sinir(-r.top / (s.offsetHeight - vh), 0, 1);
    hedefKare = p * (KARE_SAYI - 1);
    ucluGuncelle(p);
    paragraflar.forEach(function (el) { el.classList.toggle("gor", p >= +el.dataset.bas && p <= +el.dataset.son); });
    etiket.textContent = p < 0.215 ? "GERÇEK FOTOĞRAF · GECE TONU" : (p > 0.935 ? "GERÇEK FOTOĞRAF" : "3D KABİN · KOLTUK 12");
    koltukGuncelle(); filoGuncelle(); alintiGuncelle();
    var acik = acikBolumler.some(function (b) { var q = b.getBoundingClientRect(); return q.top <= 44 && q.bottom >= 44; });
    document.body.classList.toggle("acik-zemin", acik);
  }
  function dongu() {
    simdiKare += (hedefKare - simdiKare) * 0.22;
    if (Math.abs(hedefKare - simdiKare) < 0.05) simdiKare = hedefKare;
    if (acildi) ucus.ciz(simdiKare);
    requestAnimationFrame(dongu);
  }
  addEventListener("scroll", guncelle, { passive: true });
  addEventListener("resize", function () { ucus.son = -1; binis.son = -1; guncelle(); });
  guncelle(); requestAnimationFrame(dongu);

  /* ---------- Menü, oteller, arama ---------- */
  var menu = $("#menu"), menuAc = $("#menuAc");
  menuAc.addEventListener("click", function () {
    var acik = menu.hidden; menu.hidden = !acik; menuAc.setAttribute("aria-expanded", acik);
  });
  $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.hidden = true; menuAc.setAttribute("aria-expanded", false); }); });
  var serit = $("#otelSerit"), otelSira = $("#otelSira");
  function otelKay(y) { var f = $("figure", serit); serit.scrollBy({ left: y * (f.offsetWidth + innerWidth * 0.016), behavior: "smooth" }); }
  $("#otelGeri").addEventListener("click", function () { otelKay(-1); });
  $("#otelIleri").addEventListener("click", function () { otelKay(1); });
  serit.addEventListener("scroll", function () {
    var f = $("figure", serit), n = Math.round(serit.scrollLeft / (f.offsetWidth + innerWidth * 0.016)) + 1;
    otelSira.textContent = ("0" + sinir(n, 1, 7)).slice(-2) + " / 07";
  }, { passive: true });
  $("#nereye").addEventListener("input", function (e) {
    $("#yhtRozet").hidden = !/antalya|alanya|manavgat|seydişehir/i.test(e.target.value);
  });
  // ekran görüntüsü için: ?y=<vh cinsinden kaydırma> (yükleyici atlanır, kare doğrudan çizilir)
  var yq = /[?&]y=([\d.]+)/.exec(location.search);
  if (yq) {
    yk.remove(); acildi = true;
    var git = function () { scrollTo(0, +yq[1] * innerHeight / 100); guncelle(); simdiKare = hedefKare; ucus.son = -1; ucus.ciz(simdiKare); };
    git(); setTimeout(git, 300); setTimeout(git, 1500); setTimeout(git, 4000);
  }
  window.__v5 = { ucus: ucus, binis: binis, ac: ac };
})();
