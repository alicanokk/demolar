/* Varyasyon 4 — kaydırmaya bağlı sahneler. Kamera sabit, otobüs hareket eder. Dış kütüphane yok. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var seg = function (p, a, b) { return clamp((p - a) / (b - a), 0, 1); };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };
  var vw = innerWidth, vh = innerHeight, mobil = vw <= 760;

  function ilerleme(el) {
    var r = el.getBoundingClientRect();
    return clamp(-r.top / (r.height - vh), 0, 1);
  }

  /* ---------- SEFER ARAMA (demo) ---------- */
  var sehirler = ["Konya", "İstanbul", "Ankara", "İzmir", "Antalya", "Alanya", "Manavgat", "Seydişehir", "Adana", "Mersin", "Afyon", "Kütahya", "Bursa", "Samsun"];
  var nereden = $("#nereden"), nereye = $("#nereye"), tarih = $("#tarih"), not = $("#aramaNot");
  sehirler.forEach(function (s) {
    nereden.add(new Option(s, s)); nereye.add(new Option(s, s));
  });
  nereden.value = "Ankara"; nereye.value = "Alanya";
  var yarin = new Date(Date.now() + 864e5);
  tarih.value = yarin.toISOString().slice(0, 10);
  function yhtIpucu() {
    var yht = /^(Ankara|İstanbul)$/.test(nereden.value) && /^(Antalya|Alanya|Manavgat|Seydişehir)$/.test(nereye.value);
    return yht ? "<b>YHT + Otobüs:</b> Konya'ya hızlı trenle, oradan Özkaymak ile. Ortalama 3–4 saat daha kısa." : "";
  }
  function notYaz(ek) { not.innerHTML = [yhtIpucu(), ek || ""].filter(Boolean).join(" "); }
  nereden.addEventListener("change", function () { notYaz(); });
  nereye.addEventListener("change", function () { notYaz(); });
  $("#arama").addEventListener("submit", function (e) {
    e.preventDefault();
    if (nereden.value === nereye.value) { notYaz("Kalkış ve varış aynı olamaz."); return; }
    var t = new Date(tarih.value + "T12:00:00");
    var ts = isNaN(t) ? "" : t.toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
    notYaz("Demo: " + nereden.value + " › " + nereye.value + (ts ? ", " + ts : "") + " seferleri burada listelenir; satış yapılmaz.");
  });
  notYaz();

  /* ---------- SAYAÇ ---------- */
  var sayacSayi = $("#sayacSayi"), hedef = 50;
  var parametre = new URLSearchParams(location.search);
  if (parametre.has("y") || parametre.has("vh")) sayacSayi.textContent = hedef;
  else {
    var t0 = performance.now();
    (function say(t) {
      var k = easeOut(clamp((t - t0) / 1400, 0, 1));
      sayacSayi.textContent = Math.round(k * hedef);
      if (k < 1) requestAnimationFrame(say);
    })(t0);
  }

  /* ---------- ÜST MENÜ ---------- */
  var ust = $("#ust"), sonY = scrollY;
  $("#menuAc").addEventListener("click", function () {
    var a = ust.classList.toggle("acik"); this.setAttribute("aria-expanded", a);
  });
  document.querySelectorAll(".ust-menu a").forEach(function (a) { a.addEventListener("click", function () { ust.classList.remove("acik"); }); });
  var temali = Array.prototype.slice.call(document.querySelectorAll("[data-tema]"));
  function menuGuncelle() {
    var y = scrollY;
    if (y > 90 && y > sonY + 4 && !ust.classList.contains("acik")) ust.classList.add("gizli");
    else if (y < sonY - 4 || y <= 90) ust.classList.remove("gizli");
    sonY = y;
    var tema = "acik";
    for (var i = 0; i < temali.length; i++) {
      var r = temali[i].getBoundingClientRect();
      if (r.top <= 32 && r.bottom > 32 && temali[i].tagName !== "DIV") tema = temali[i].dataset.tema;
    }
    ust.classList.toggle("koyu", tema === "koyu");
  }

  /* ---------- 1-2 HERO: bagaj hikâyesi ---------- */
  var sahne = $("#sahne"), arac = $("#arac"), kapak = $("#kapak"), valiz = $("#valiz"), bagajIc = $(".bagaj-ic");
  var heroYazi = $("#heroYazi"), sayac = $("#sayac"), zemin = $("#zemin"), yukselen = $("#yukselen"), marki = $("#marki1"), hiz1 = $("#hiz1");
  function hero() {
    var p = ilerleme(sahne);
    var W = mobil ? vw * 0.98 : Math.min(vw * 0.58, vh * 1.07);
    var H = W * 607 / 1800;
    var zem0 = vh * (mobil ? 0.86 : 0.9), zem1 = vh * (mobil ? 0.5 : 0.42);
    var r = ease(seg(p, 0.56, 0.9));
    var lacUst = lerp(vh, zem1, r);            // lacivert bölümün üst kenarı (alttan yükselir)
    var zem = Math.min(zem0, lacUst);           // otobüs, kenar zemine ulaşınca onun üstüne biner
    var olcek = lerp(1, mobil ? 0.8 : 0.74, r);
    var x0 = mobil ? vw * 0.01 : vw * 0.1, x1 = mobil ? vw * 0.16 : vw * 0.3;
    var sur = ease(seg(p, 0.5, 0.95));
    var x = lerp(x0, x1, sur);
    var titre = (sur > 0 && sur < 1) ? Math.sin(p * 900) * 0.6 : 0;
    arac.style.width = W + "px";
    arac.style.left = "0px"; arac.style.top = "0px";
    arac.style.transform = "translate(" + x + "px," + (zem - H + titre) + "px) scale(" + olcek + ")";
    arac.style.transformOrigin = "0 100%";

    // yazılar yukarı kayıp gider
    var yk = seg(p, 0.03, 0.3);
    heroYazi.style.transform = "translateY(" + (-yk * vh * 0.5) + "px)";
    heroYazi.style.opacity = 1 - seg(p, 0.12, 0.28);
    sayac.style.transform = heroYazi.style.transform;
    sayac.style.opacity = heroYazi.style.opacity;
    heroYazi.style.pointerEvents = p > 0.2 ? "none" : "";

    // bagaj kapağı açılır, valiz girer, kapak kapanır
    var ac = ease(seg(p, 0.06, 0.17)) * (1 - ease(seg(p, 0.41, 0.5)));
    kapak.style.transform = "perspective(" + (W * 1.2) + "px) rotateX(" + (-ac * 72) + "deg)";
    bagajIc.style.opacity = ac > 0.01 ? 1 : 0;
    var git = ease(seg(p, 0.15, 0.3)), kalk = ease(seg(p, 0.29, 0.34)), gir = ease(seg(p, 0.34, 0.41));
    var vx = lerp(1.04, 0.646, git) * W - 1.04 * W;          // left:104% başlangıç
    var vy = -kalk * 0.095 * H;
    valiz.style.transform = "translate(" + vx + "px," + vy + "px) scale(" + lerp(1, 0.78, gir) + ")";
    valiz.style.opacity = 1 - gir;
    valiz.style.filter = "brightness(" + lerp(1, 0.35, gir) + ")";
    valiz.style.visibility = gir >= 1 ? "hidden" : "visible";

    // lacivert bölüm alttan yükselir; zemin çizgisi onun kenarı olur
    zemin.style.top = zem + "px";
    zemin.style.opacity = lacUst < zem0 + 2 ? 0 : 0.55;
    yukselen.style.transform = "translateY(" + (lacUst - vh) + "px)";
    marki.style.opacity = 0.1 * seg(p, 0.55, 0.68);
    marki.style.transform = "translateX(" + (vw * 0.06 - (p - 0.5) * vw * 1.5) + "px)";
    hiz1.style.opacity = seg(p, 0.5, 0.58);
    hiz1.firstChild.textContent = Math.round(seg(p, 0.5, 0.9) * 39);
  }

  /* ---------- 4-6 YOL + PANELLER ---------- */
  var yol = $("#yol"), yolAna = $("#yolAna"), yolYedek = $("#yolYedek"), yolSerit = $("#yolSerit"), yolOto = $("#yolOtobus");
  var yolKaranlik = $("#yolKaranlik"), yolBaslik = $("#yolBaslik"), panelSol = $("#panelSol"), panelSag = $("#panelSag"), hiz2 = $("#hiz2"), hiz3 = $("#hiz3");
  var LA = yolAna.getTotalLength(), LY = yolYedek.getTotalLength();
  // dikey bölümün başladığı uzunluk (x=800, y=640)
  var dDikey = (function () { for (var d = 0; d < LA; d += 2) { var q = yolAna.getPointAtLength(d); if (q.y >= 640) return d; } return LA * 0.6; })();
  yolAna.style.strokeDasharray = LA + " " + LA;
  yolYedek.style.strokeDasharray = LY + " " + LY;

  var koltuklar = [
    { n: 12, f: "img-1203", c: "img-1206", b: "12 · CAM KENARI<br>· TEKLİ", m: "3–4. sıra, tek kişilik taraf. Görüntü bu bölgeden, gerçek çekim." },
    { n: 1, f: "img-1213", c: "img-1215-t6", b: "1 · ÖN SIRA<br>· YOL MANZARASI", m: "Ön sıra. Ön camdan yolu gören koltuk; görüntü bu bölgeden." },
    { n: 4, f: "img-1207", c: "img-1206", b: "4 · İKİNCİ SIRA", m: "2. sıra. Görüntü bu bölgeden, gerçek çekim." },
    { n: 16, f: "img-1226", c: "img-1225", b: "16 · ORTA BÖLÜM", m: "Orta-ön bölüm. Ekranlar ve koridor önünüzde." },
    { n: 21, f: "img-1219-t4", c: "img-1221-t1", b: "21 · DOLAP YANI", m: "Dolap civarı. Görüntü bu bölgeden, gerçek çekim." }
  ];
  var secKutu = $("#koltukSec"), foto = $("#koltukFoto"), kBaslik = $("#koltukBaslik"), kMetin = $("#koltukMetin"), bakis = $("#bakis");
  var seciliK = 0, camda = false, sonKaydirmaK = -1;
  koltuklar.forEach(function (k, i) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = k.n; b.setAttribute("role", "tab");
    b.setAttribute("aria-label", "Koltuk " + k.n);
    b.addEventListener("click", function () { camda = false; koltukSec(i); });
    secKutu.appendChild(b);
    [k.f, k.c].forEach(function (s) { var im = new Image(); im.src = "img/koltuk/" + s + "-1280.jpg"; });
  });
  function koltukSec(i) {
    seciliK = i;
    var k = koltuklar[i];
    Array.prototype.forEach.call(secKutu.children, function (b, j) { b.setAttribute("aria-selected", j === i); });
    var yeni = "img/koltuk/" + (camda ? k.c : k.f) + "-1280.jpg";
    if (foto.getAttribute("src") !== yeni) {
      foto.style.opacity = 0.2;
      setTimeout(function () { foto.src = yeni; foto.onload = function () { foto.style.opacity = 1; }; }, 120);
    }
    foto.alt = "Koltuk " + k.n + (camda ? ": cam tarafı, gerçek görüntü" : ": ileri bakış, gerçek görüntü");
    kBaslik.innerHTML = k.b; kMetin.textContent = k.m;
    bakis.textContent = camda ? "İleri bak" : "Cam tarafına bak";
  }
  bakis.addEventListener("click", function () { camda = !camda; koltukSec(seciliK); });
  koltukSec(0);

  function yolSahne() {
    var p = ilerleme(yol);
    // yol ekranda kıvrılarak çizilir
    var ciz = ease(seg(p, 0, 0.14));
    yolAna.style.strokeDashoffset = LA * (1 - ciz);
    yolYedek.style.strokeDashoffset = LY * (1 - ease(seg(p, 0.05, 0.2)));
    yolSerit.style.opacity = seg(p, 0.1, 0.18);
    // otobüs yol boyunca: soldan girer, kıvrımı alır, aşağı döner
    var d, nokta, aci;
    if (p < 0.48) {
      var a = seg(p, 0.02, 0.36), b = seg(p, 0.36, 0.48);
      d = lerp(120, dDikey, ease(a)) + b * 520;
      d = Math.min(d, LA - 1);
      nokta = yolAna.getPointAtLength(d);
      var n2 = yolAna.getPointAtLength(Math.min(d + 2, LA));
      aci = Math.atan2(n2.y - nokta.y, n2.x - nokta.x) * 180 / Math.PI;
    } else {
      var c = seg(p, 0.5, 1);
      nokta = { x: 800, y: lerp(-260, 1160, c) };
      aci = 90;
    }
    yolOto.setAttribute("transform", "translate(" + nokta.x + " " + nokta.y + ") rotate(" + aci + ")");
    yolKaranlik.setAttribute("opacity", seg(p, 0.36, 0.45));
    yolBaslik.style.opacity = 1 - seg(p, 0.34, 0.42);
    yolBaslik.style.transform = "translateY(" + (seg(p, 0.34, 0.42) * 40) + "px)";
    var kmh = Math.round(36 + 6 * Math.sin(p * 9) + seg(p, 0, 0.3) * 6);
    hiz2.firstChild.textContent = kmh; hiz3.textContent = kmh;
    hiz2.style.opacity = 1 - seg(p, 0.36, 0.42);
    var e = easeOut(seg(p, 0.4, 0.5));
    panelSol.style.transform = "translateX(" + (-(1 - e) * 112) + "%)";
    panelSag.style.transform = "translateX(" + ((1 - e) * 112) + "%)";
    // kaydırdıkça koltuk değişir
    var ki = Math.min(koltuklar.length - 1, Math.floor(seg(p, 0.52, 0.97) * koltuklar.length));
    if (p > 0.5 && ki !== sonKaydirmaK) { sonKaydirmaK = ki; camda = false; koltukSec(ki); }
  }

  /* ---------- 7 GECE OTOBAN ---------- */
  var gece = $("#gece"), tuval = $("#geceTuval"), ctx = tuval.getContext("2d"), sis = $("#sis"), geceYazi = $("#geceYazi");
  var kesit = new Image(); kesit.src = "img/kesit.jpg";
  var dpr = Math.min(devicePixelRatio || 1, 2);
  var arabalar = [];
  (function () {
    var s = 7;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < 26; i++) {
      var karsi = i % 2 === 1;
      arabalar.push({ serit: karsi ? 1 + Math.floor(rnd() * 3) : Math.floor(rnd() * 3) - 1, karsi: karsi, y: rnd() * 40 - 20, hiz: 0.6 + rnd() * 0.8, renk: rnd() });
    }
  })();
  var geceP = 0, geceGorunur = false;
  function tuvalBoyut() {
    tuval.width = Math.round(vw * dpr); tuval.height = Math.round(vh * dpr);
  }
  tuvalBoyut();
  function yuvarlakDik(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function geceCiz(zaman) {
    var p = geceP;
    var W = tuval.width, Hh = tuval.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // yakın plandan uzaklaşma (gemi karesi gibi)
    var z = p < 0.3 ? lerp(1.9, 1.0, ease(seg(p, 0, 0.3))) : lerp(1.0, 0.22, ease(seg(p, 0.55, 1)));
    var Lb = Hh * 0.62 * z;            // otobüs boyu (piksel)
    var u = Lb / 5;                    // otobüs eni
    var cx = W / 2, cy = Hh / 2;
    var ak = (p * 26 + zaman * 0.00045) ; // ilerleme (otobüs boyu cinsinden)
    // zemin
    ctx.fillStyle = "#050a16"; ctx.fillRect(0, 0, W, Hh);
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, Hh) * 0.7);
    g.addColorStop(0, "rgba(45,65,145,.38)"); g.addColorStop(1, "rgba(5,10,22,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
    // kenar ağaçları / ışık noktaları (kuşbakışı kır)
    ctx.fillStyle = "rgba(87,116,175,.10)";
    for (var t = 0; t < 70; t++) {
      var tx = ((t * 137.5) % 1) ; var kol = (t * 0.618) % 1;
      var yan = t % 2 ? 1 : -1;
      var x = cx + yan * (u * (5.5 + (t * 7919 % 97) / 97 * 14));
      var y = (((t * 211) % 1000) / 1000 * 3 - ak * 0.5) % 3; if (y < 0) y += 3;
      y = (y - 1.5) * Lb * 1.4 + cy;
      ctx.beginPath(); ctx.arc(x, y, u * (0.3 + kol * 0.5), 0, 6.283); ctx.fill();
    }
    // asfalt: sol yön 3 şerit (otobüs ortada), refüj, karşı yön 3 şerit
    var s = u * 1.45;
    var solKenar = cx - s * 1.5, refuj0 = cx + s * 1.5, refuj1 = refuj0 + s * 0.7, sagKenar = refuj1 + s * 3;
    ctx.fillStyle = "#0e1320"; ctx.fillRect(solKenar - s * 0.35, 0, (refuj0 - solKenar) + s * 0.35, Hh);
    ctx.fillRect(refuj1, 0, (sagKenar - refuj1) + s * 0.35, Hh);
    ctx.fillStyle = "#0a0f1a"; ctx.fillRect(refuj0, 0, refuj1 - refuj0, Hh);
    // kenar çizgileri
    ctx.fillStyle = "rgba(255,255,255,.35)";
    [solKenar, refuj0 - u * 0.05, refuj1, sagKenar].forEach(function (x) { ctx.fillRect(x, 0, Math.max(1, u * 0.05), Hh); });
    // şerit kesikleri (yol yukarı akar: otobüs aşağı gider)
    var adim = Lb * 0.55, boy = Lb * 0.22;
    var kay = (ak * Lb) % adim;
    ctx.fillStyle = "rgba(255,255,255,.55)";
    [cx - s * 0.5, cx + s * 0.5, refuj1 + s, refuj1 + s * 2].forEach(function (x, i) {
      var k2 = i >= 2 ? ((ak * Lb * 1.8) % adim) : kay;
      for (var y = -adim + (adim - k2); y < Hh + adim; y += adim) ctx.fillRect(x - u * 0.03, y, Math.max(1, u * 0.06), boy);
    });
    // refüj lambaları
    var lamAdim = Lb * 1.6, lk = (ak * Lb) % lamAdim;
    for (var ly = -lamAdim + (lamAdim - lk); ly < Hh + lamAdim; ly += lamAdim) {
      var lx = (refuj0 + refuj1) / 2;
      var lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, s * 2.2);
      lg.addColorStop(0, "rgba(255,196,130,.30)"); lg.addColorStop(1, "rgba(255,196,130,0)");
      ctx.fillStyle = lg; ctx.fillRect(lx - s * 2.2, ly - s * 2.2, s * 4.4, s * 4.4);
      ctx.fillStyle = "rgba(255,226,180,.9)"; ctx.beginPath(); ctx.arc(lx, ly, u * 0.08, 0, 6.283); ctx.fill();
    }
    // arabalar
    arabalar.forEach(function (a) {
      var ax = a.karsi ? refuj1 + s * (a.serit - 0.5) : cx + s * a.serit;
      var goreli = a.karsi ? (a.y + ak * (1 + a.hiz)) : (a.y + ak * (1 - a.hiz * 0.6));
      var aralik = 40;
      var yy = ((goreli % aralik) + aralik) % aralik - aralik / 2;
      if (!a.karsi && a.serit === 0 && Math.abs(yy) < 1.2) yy += yy < 0 ? -1.4 : 1.4;
      var ay = cy - yy * Lb * 0.5;
      var al = Lb * 0.37, aw = u * 0.72;
      if (ay < -al * 3 || ay > Hh + al * 3) return;
      var on = a.karsi ? -1 : 1; // +1: ön aşağıda
      // far ışığı
      var fy = ay + on * al * 0.5;
      var fg = ctx.createLinearGradient(0, fy, 0, fy + on * al * 1.6);
      fg.addColorStop(0, "rgba(255,246,220,.34)"); fg.addColorStop(1, "rgba(255,246,220,0)");
      ctx.fillStyle = fg;
      ctx.beginPath(); ctx.moveTo(ax - aw * 0.4, fy); ctx.lineTo(ax + aw * 0.4, fy);
      ctx.lineTo(ax + aw * 1.1, fy + on * al * 1.6); ctx.lineTo(ax - aw * 1.1, fy + on * al * 1.6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = a.renk > 0.6 ? "#c9ccd4" : a.renk > 0.3 ? "#2a3142" : "#5b1416";
      yuvarlakDik(ax - aw / 2, ay - al / 2, aw, al, aw * 0.3); ctx.fill();
      ctx.fillStyle = "rgba(10,14,22,.75)";
      yuvarlakDik(ax - aw * 0.38, ay - al * 0.18, aw * 0.76, al * 0.36, aw * 0.12); ctx.fill();
      ctx.fillStyle = "rgba(255,40,36,.95)";
      ctx.fillRect(ax - aw * 0.42, ay - on * al * 0.5 - (on > 0 ? 0 : u * 0.06), aw * 0.22, u * 0.06);
      ctx.fillRect(ax + aw * 0.2, ay - on * al * 0.5 - (on > 0 ? 0 : u * 0.06), aw * 0.22, u * 0.06);
    });
    // otobüs (kesit, önü aşağı)
    var fy2 = cy + Lb / 2;
    var bg = ctx.createLinearGradient(0, fy2, 0, fy2 + Lb * 0.9);
    bg.addColorStop(0, "rgba(255,246,220,.38)"); bg.addColorStop(1, "rgba(255,246,220,0)");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(cx - u * 0.45, fy2); ctx.lineTo(cx + u * 0.45, fy2); ctx.lineTo(cx + u * 1.5, fy2 + Lb * 0.9); ctx.lineTo(cx - u * 1.5, fy2 + Lb * 0.9); ctx.closePath(); ctx.fill();
    if (kesit.complete && kesit.naturalWidth) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 2);
      ctx.drawImage(kesit, -Lb / 2, -u / 2, Lb, u);
      ctx.restore();
    }
    // açık zemine bulut/sis geçişi
    var son = seg(p, 0.9, 1);
    if (son > 0) { ctx.fillStyle = "rgba(242,242,242," + son + ")"; ctx.fillRect(0, 0, W, Hh); }
  }
  function geceSahne() {
    geceP = ilerleme(gece);
    var p = geceP;
    var yaz = seg(p, 0.14, 0.26) * (1 - seg(p, 0.66, 0.78));
    geceYazi.style.opacity = yaz;
    geceYazi.style.transform = "translateY(" + ((1 - seg(p, 0.14, 0.26)) * 30 - seg(p, 0.66, 0.78) * 30) + "px)";
    var sp = seg(p, 0.66, 0.97);
    sis.style.opacity = Math.min(1, sp * 1.6);
    sis.style.transform = "scale(" + lerp(2.2, 0.9, easeOut(sp)) + ")";
  }
  function geceDongu(t) {
    if (geceGorunur) geceCiz(t || 0);
    requestAnimationFrame(geceDongu);
  }

  /* ---------- 8 DERGİ ---------- */
  var binis = $("#binis"), binisImg = $("#binisImg"), binisCubuk = $("#binisCubuk"), KARE = 24, sonKare = -1;
  var onyukle = [];
  for (var i = 0; i < KARE; i++) { var im = new Image(); im.src = "img/binis/b" + (i < 10 ? "0" : "") + i + ".jpg"; onyukle.push(im); }
  function binisSahne() {
    var r = binis.getBoundingClientRect();
    var f = clamp((vh * 0.85 - r.top) / (vh * 0.85 + r.height * 0.2), 0, 1);
    var k = Math.min(KARE - 1, Math.floor(f * KARE));
    if (k !== sonKare) { sonKare = k; binisImg.src = onyukle[k].src; }
    binisCubuk.style.width = (f * 100) + "%";
  }

  var seferler = [
    ["İstanbul", "Konya", 1800], ["Konya", "İzmir", 1300], ["Konya", "Ankara", 650], ["Konya", "Afyon", 750],
    ["Konya", "Alanya", 850], ["Konya", "Adana", 950], ["Konya", "Mersin", 1000], ["Konya", "Kütahya", 950]
  ];
  var liste = $("#seferListe");
  seferler.forEach(function (s) {
    var li = document.createElement("li"), b = document.createElement("button");
    b.type = "button";
    b.innerHTML = "<span>" + s[0] + " › " + s[1] + "</span><em>" + s[2].toLocaleString("tr-TR") + " TL</em>";
    b.addEventListener("click", function () {
      nereden.value = s[0]; nereye.value = s[1]; notYaz("Form dolduruldu; «Sefer Ara» ile devam edin.");
      scrollTo({ top: 0, behavior: "smooth" });
    });
    li.appendChild(b); liste.appendChild(li);
  });

  var oteller = [
    ["select", "Select Resort", "Avsallar, Alanya"], ["incekum", "İncekum", "Avsallar, Alanya"], ["falez", "Falez", "Antalya merkez"],
    ["otem", "Otem", "Kemer, Antalya"], ["marina", "Marina", "Kemer, Antalya"], ["park", "Park", "Selçuklu, Konya"], ["konya", "Konya Hotel", "Selçuklu, Konya"]
  ];
  var serit = $("#otelSerit"), otelBuyuk = $("#otelBuyuk"), otelKim = $("#otelKim");
  oteller.forEach(function (o, i) {
    var li = document.createElement("li"), b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-pressed", i === 0);
    b.innerHTML = '<img src="img/otel/' + o[0] + '.jpg" alt="Özkaymak ' + o[1] + '" loading="lazy" width="1100" height="619"><span>' + o[1] + "</span>";
    b.addEventListener("click", function () {
      otelBuyuk.src = "img/otel/" + o[0] + ".jpg"; otelBuyuk.alt = "Özkaymak " + o[1];
      otelKim.textContent = o[1] + " · " + o[2];
      Array.prototype.forEach.call(serit.querySelectorAll("button"), function (x) { x.setAttribute("aria-pressed", x === b); });
    });
    li.appendChild(b); serit.appendChild(li);
  });

  /* ---------- DÖNGÜ ---------- */
  var bekliyor = false;
  function guncelle() {
    bekliyor = false;
    hero(); yolSahne(); geceSahne(); binisSahne(); menuGuncelle();
    var r = gece.getBoundingClientRect();
    geceGorunur = r.top < vh && r.bottom > 0;
  }
  addEventListener("scroll", function () { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); } }, { passive: true });
  addEventListener("resize", function () { vw = innerWidth; vh = innerHeight; mobil = vw <= 760; tuvalBoyut(); guncelle(); });

  // ekran görüntüsü için: ?y=piksel ya da ?vh=ekran-boyu
  if (parametre.has("y") || parametre.has("vh")) {
    history.scrollRestoration = "manual";
    var hedefY = parametre.has("y") ? +parametre.get("y") : +parametre.get("vh") * vh;
    scrollTo(0, hedefY);
    sonY = scrollY;
  }
  guncelle();
  requestAnimationFrame(geceDongu);
  kesit.onload = function () { if (geceGorunur) geceCiz(0); };
})();
