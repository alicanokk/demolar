/* Özkaymak · Varyasyon 1 · kaydırmaya bağlı sinematik akış + bilet (DEMO) */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var kis = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var r = function (p, a, b) { return kis((p - a) / (b - a), 0, 1); };
  var yum = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var azHareket = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- harf / kelime bölme ---------- */
  function harfle(el, i0) {
    var i = i0 || 0;
    var metin = el.textContent; el.textContent = "";
    Array.from(metin).forEach(function (c) {
      var s = document.createElement("span");
      s.className = "h"; s.setAttribute("aria-hidden", "true");
      s.textContent = c === " " ? " " : c;
      s.style.setProperty("--i", i++);
      el.appendChild(s);
    });
    return i;
  }
  var marka = $("#marka"); harfle(marka);
  var dev = $("#dev"), camBaslik = $("#camBaslik");
  $$(".satir", dev).forEach(function (s) { harfle(s); });
  $$(".satir", camBaslik).forEach(function (s) { harfle(s); });
  var devH = $$(".h", dev), camH = $$(".h", camBaslik), camSatir = $$(".satir", camBaslik);

  var cumle = $("#cumle");
  (function () {
    var parca = cumle.innerHTML.split(/<br\s*\/?>/i); cumle.innerHTML = "";
    parca.forEach(function (p, j) {
      p.trim().split(/\s+/).forEach(function (w, k) {
        var s = document.createElement("span"); s.className = "k"; s.textContent = w;
        cumle.appendChild(s); cumle.appendChild(document.createTextNode(" "));
      });
      if (j < parca.length - 1) cumle.appendChild(document.createElement("br"));
    });
  })();
  var cumleK = $$(".k", cumle);

  /* şerit */
  var seritMetin = "1960'LARDAN BERİ · KONYA · 2+1 KONFOR · 220 V PRİZ · KOLTUK ARKASI EKRAN · İNTERNET · YHT BAĞLANTISI · 7 OTEL · 444 42 06 · ";
  $("#seritIc").textContent = seritMetin + seritMetin + seritMetin;

  /* ---------- dokulu harfler: her harfe bloğun dokusunu hizala ---------- */
  var dokuOran = 1400 / 1661;
  var dokuImg = new Image(); dokuImg.onload = function () { dokuOran = dokuImg.naturalWidth / dokuImg.naturalHeight; dokula(); }; dokuImg.src = "img/doku-bulut.jpg";
  function dokula() {
    [dev, camBaslik].forEach(function (blok) {
      var w = blok.offsetWidth, h = blok.offsetHeight, bw = w, bh = w / dokuOran;
      if (bh < h) { bh = h; bw = h * dokuOran; }
      blok.style.setProperty("--bw", bw + "px"); blok.style.setProperty("--bh", bh + "px");
      $$(".h", blok).forEach(function (s) {
        s.style.setProperty("--x", s.offsetLeft + "px"); s.style.setProperty("--y", s.offsetTop + "px");
      });
    });
  }
  function markaSigdir() {
    marka.style.fontSize = "100px";
    var w = marka.scrollWidth; marka.style.fontSize = (100 * 0.6 * innerWidth / w) + "px";
  }

  /* ---------- ızgara ve kılavuz çizgileri ---------- */
  var izgara = $("#izgara"), NS = "http://www.w3.org/2000/svg", izgaraCizgi = [];
  (function () {
    var i, l;
    for (i = 0; i <= 12; i++) { l = document.createElementNS(NS, "line"); l.setAttribute("x1", i * 1600 / 12); l.setAttribute("x2", i * 1600 / 12); l.setAttribute("y1", 0); l.setAttribute("y2", 1000); izgara.appendChild(l); izgaraCizgi.push(l); }
    for (i = 0; i <= 9; i++) { l = document.createElementNS(NS, "line"); l.setAttribute("y1", i * 1000 / 9); l.setAttribute("y2", i * 1000 / 9); l.setAttribute("x1", 0); l.setAttribute("x2", 1600); izgara.appendChild(l); izgaraCizgi.push(l); }
  })();
  function cizgiHazirla(el) { var L = el.getTotalLength ? el.getTotalLength() : 2000; el.style.strokeDasharray = L; el.style.strokeDashoffset = L; el._L = L; return el; }
  izgaraCizgi.forEach(cizgiHazirla);
  var kilavuz = $$("#kilavuz path").map(cizgiHazirla);
  var olcuCizgi = $$("#olcu path").map(cizgiHazirla);
  function ciz(el, t) { el.style.strokeDashoffset = el._L * (1 - t); }

  /* ---------- sayaç (odometre) ---------- */
  var sayiSatir = $$(".s-sayi").map(function (el) {
    var d = el.getAttribute("data-deger"), kol = [];
    el.setAttribute("aria-label", d);
    Array.from(d).forEach(function (c) {
      var k = document.createElement("span"); k.className = "r";
      if (/\d/.test(c)) {
        var ic = document.createElement("span"), html = "";
        for (var t = 0; t < 30; t++) html += "<b>" + (t % 10) + "</b>";
        ic.innerHTML = html; k.appendChild(ic); kol.push({ el: ic, hedef: 20 + (+c) });
      } else { k.className = "r n"; k.textContent = c; }
      el.appendChild(k);
    });
    return kol;
  });

  /* ---------- öğeler ---------- */
  var sinema = $("#sinema"), sahne = $("#sahne"), teknik = $("#teknik");
  var k1 = $("#k1"), k1foto = $("#k1foto"), k3 = $("#k3"), k3foto = $("#k3foto"), k4 = $("#k4");
  var otobusCam = $("#otobusCam"), kabin = $("#kabin");
  var serit = $("#serit"), seritIc = $("#seritIc"), kucuk = $("#kucuk"), camDugme = $("#camDugme");
  var arama = $("#arama"), yatay = $("#yatayCizgi"), kaydir = $("#kaydir"), mikro = $("#mikro");
  var tOtobus = $("#tOtobus"), notlar = ["#n1", "#n4", "#n2", "#n3"].map(function (s) { return $(s); });
  var kilSira = [0, 3, 1, 2];
  var tBaslik = $("#tBaslik"), konforS = $$(".konfor span"), tP = $(".t-baslik p"), sayilar = $("#sayilar"), olcuAlt = $("#olcuAlt");
  var binis = $("#binis");

  function sinemaCiz(p) {
    var vw = innerWidth, vh = innerHeight;
    // 1 açılış: marka çözülür (yüklemede), kaydırınca başlığa geçer
    var mOut = r(p, .045, .12);
    marka.style.opacity = 1 - mOut;
    marka.style.filter = mOut ? "blur(" + (mOut * 22) + "px)" : "";
    marka.style.transform = "translate(-50%,-50%) scale(" + (1 + mOut * .12) + ")";
    var dIn = r(p, .06, .15), dOut = r(p, .215, .285), N = devH.length;
    devH.forEach(function (s, i) {
      var a = kis((dIn * 1.6 - i / N * .6) / 1, 0, 1), b = kis((dOut * 1.6 - i / N * .6) / 1, 0, 1);
      var o = a * (1 - b);
      s.style.opacity = o;
      s.style.filter = o > .99 ? "none" : "blur(" + ((1 - a) * 18 + b * 16) + "px)";
      s.style.transform = "translateY(" + ((1 - a) * 12 - b * 10) + "%)";
    });
    dev.style.setProperty("--dx", (-p * 260) + "px");
    dev.style.setProperty("--dy", (-p * 120) + "px");
    dev.style.visibility = (dIn > 0 && dOut < 1) ? "visible" : "hidden";

    // arama, çizgi, kaydır: ilk ekrana ait
    var ilk = 1 - r(p, .015, .06);
    arama.style.opacity = sahne.classList.contains("hazir") ? ilk : "";
    arama.style.pointerEvents = ilk > .5 ? "auto" : "none";
    yatay.style.opacity = 1 - r(p, .03, .1);
    kaydir.style.opacity = 1 - r(p, .3, .36);
    mikro.style.opacity = 1 - r(p, .38, .44);

    // 2 bulut üstü cümlesi
    var cIn = r(p, .25, .36), cOut = r(p, .41, .46);
    cumleK.forEach(function (s, i) {
      var a = kis(cIn * (cumleK.length + 2) - i, 0, 1);
      s.style.opacity = a * (1 - cOut);
      s.style.filter = "blur(" + ((1 - a) * 14 + cOut * 10) + "px)";
    });

    // arka plan: kaydırdıkça "video" ilerler (dolly + pan), kesme yok
    var g1 = r(p, 0, .46);
    k1foto.style.transform = "scale(" + (1.04 + .2 * g1) + ") translate3d(" + (-5 * g1) + "%," + (1.5 * g1) + "%,0)";
    var x1 = r(p, .39, .46);
    k1.style.opacity = 1 - x1;
    k1.style.filter = x1 > 0 ? "blur(" + (x1 * 14) + "px)" : "none";

    // 3 far yakın plan + mono şerit
    var x3 = r(p, .39, .46), y3 = r(p, .61, .68), g3 = r(p, .39, .68);
    k3.style.opacity = x3 * (1 - y3);
    k3.style.filter = (x3 < 1 || y3 > 0) ? "blur(" + ((1 - x3) * 16 + y3 * 14) + "px)" : "none";
    k3foto.style.transform = "scale(" + (1.1 - .1 * g3) + ") translate3d(" + (-2 + 3 * g3) + "%,0,0)";
    var sO = r(p, .45, .5) * (1 - r(p, .6, .645));
    serit.style.opacity = sO; kucuk.style.opacity = sO;
    seritIc.style.transform = "translate3d(" + (-(p - .38) * vw * 1.9) + "px,0,0)";

    // 4 cam: kamera cama yaklaşır, başlık camın üstüne biner
    var x4 = r(p, .61, .68), z = yum(r(p, .62, .97));
    k4.style.opacity = x4;
    k4.style.filter = x4 < 1 ? "blur(" + ((1 - x4) * 16) + "px)" : "none";
    otobusCam.style.transform = "translate(-50%,-42%) scale(" + (1 + .78 * z) + ") translate3d(" + (-3 * z) + "%," + (2 * z) + "%,0)";
    kabin.style.backgroundPosition = (50 - 14 * z) + "% 45%";
    kabin.style.transform = "scale(" + (1.12 - .08 * z) + ")";
    var hIn = r(p, .7, .86), M = camH.length;
    camH.forEach(function (s, i) {
      var a = kis(hIn * 1.7 - i / M * .7, 0, 1);
      s.style.opacity = a;
      s.style.filter = a > .99 ? "none" : "blur(" + ((1 - a) * 18) + "px)";
      s.style.transform = "translateY(" + ((1 - a) * 18) + "%)";
    });
    camSatir[1].style.transform = "translate3d(" + (-r(p, .72, 1) * 7) + "vw,0,0)";
    camSatir[0].style.transform = "translate3d(" + (r(p, .72, 1) * 2) + "vw,0,0)";
    camBaslik.style.setProperty("--dx", (-p * 200) + "px");
    camBaslik.style.visibility = hIn > 0 ? "visible" : "hidden";
    var dg = r(p, .84, .89);
    camDugme.style.opacity = dg; camDugme.classList.toggle("gor", dg > .5);
  }

  function teknikCiz(q) {
    var vh = innerHeight;
    // ızgara ve ölçü çizgileri çizilir
    var gz = r(q, 0, .1);
    izgaraCizgi.forEach(function (l, i) { ciz(l, kis(gz * 1.8 - i / izgaraCizgi.length * .8, 0, 1)); });
    olcuCizgi.forEach(function (l) { ciz(l, r(q, .05, .15)); });
    olcuAlt.style.opacity = r(q, .12, .16);
    // notlar ve kılavuzlar
    notlar.forEach(function (n, i) {
      var a = r(q, .1 + i * .06, .16 + i * .06);
      n.style.opacity = a; n.style.transform = "translateY(" + ((1 - a) * 10) + "px)";
      ciz(kilavuz[kilSira[i]], r(q, .1 + i * .06, .17 + i * .06));
    });
    // başlık ve paragraf
    konforS.forEach(function (s, i) {
      var a = r(q, .3 + i * .03, .38 + i * .03);
      s.style.opacity = a; s.style.transform = "translateY(" + ((1 - a) * 40) + "%)"; s.style.filter = a > .99 ? "none" : "blur(" + ((1 - a) * 10) + "px)";
    });
    tP.style.opacity = r(q, .38, .45);
    // sahne yukarı kayar: otobüs gider, başlık üste çıkar (çift gölge izi)
    var up = yum(r(q, .5, .62)), out = r(q, .64, .7);
    var ust = tBaslik.offsetHeight;
    tOtobus.style.transform = "translate3d(0," + (-up * vh * .55) + "px,0)";
    tOtobus.style.opacity = 1 - up;
    $("#kilavuz").style.opacity = 1 - up; izgara.style.opacity = 1 - out * .6;
    notlar.forEach(function (n) { n.style.opacity = Math.min(+n.style.opacity, 1 - up); });
    var hedef = -(vh - ust - vh * .06);
    tBaslik.style.transform = "translate3d(0," + (hedef * up - out * vh * .3) + "px,0)";
    tBaslik.style.opacity = 1 - out;
    var hiz = (up > 0 && up < 1) ? 6 : 0;
    $(".konfor").style.textShadow = hiz ? "0 " + hiz + "px 0 rgba(56,56,57,.35)" : "none";
    // sayılar: sayaç gibi döner
    var sg = r(q, .64, .7);
    sayilar.style.opacity = sg;
    sayiSatir.forEach(function (kol, i) {
      var t = yum(r(q, .66 + i * .05, .86 + i * .03));
      kol.forEach(function (k, j) {
        var t2 = kis(t * 1.15 - j * .04, 0, 1);
        var pos = k.hedef * t2;
        k.el.style.transform = "translate3d(0," + (-pos) + "em,0)";
      });
    });
  }

  /* ---------- gerçek biniş: kare dizisi ---------- */
  var binisN = 19, binisKare = [], binisYuklendi = false;
  var tuval = $("#binisTuval"), ctx = tuval.getContext("2d");
  function binisYukle() {
    if (binisYuklendi) return; binisYuklendi = true;
    for (var i = 0; i < binisN; i++) { var im = new Image(); im.decoding = "async"; im.src = "img/binis/k" + (i < 10 ? "0" : "") + i + ".jpg"; im.onload = sonCiz; binisKare.push(im); }
  }
  var sonB = 0;
  function sonCiz() { binisCiz(sonB); }
  function kapla(im, a) {
    if (!im || !im.complete || !im.naturalWidth) return false;
    var cw = tuval.width, ch = tuval.height, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
    var w = im.naturalWidth * s, h = im.naturalHeight * s;
    ctx.globalAlpha = a; ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h); ctx.globalAlpha = 1; return true;
  }
  function tuvalBoyut() {
    var b = tuval.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    var w = Math.round(b.width * d), h = Math.round(b.height * d);
    if (w && h && (tuval.width !== w || tuval.height !== h)) { tuval.width = w; tuval.height = h; }
  }
  function binisCiz(b) {
    sonB = b;
    var f = b * (binisN - 1), i = Math.floor(f), fr = f - i;
    if (kapla(binisKare[i], 1) && fr > 0) kapla(binisKare[Math.min(i + 1, binisN - 1)], fr);
    var sn = b * 22.5, s = Math.floor(sn), kare = Math.floor((sn - s) * 30);
    $("#binisTc").textContent = "00:" + (s < 10 ? "0" : "") + s + ":" + (kare < 10 ? "0" : "") + kare;
    $("#binisCubuk").style.transform = "scaleX(" + b + ")";
  }

  /* ---------- kaydırma döngüsü ---------- */
  var bekliyor = false;
  function guncelle() {
    bekliyor = false;
    var y = scrollY, vh = innerHeight;
    var sTop = sinema.offsetTop, sH = sinema.offsetHeight - vh;
    var p = kis((y - sTop) / sH, 0, 1);
    if (y < sTop + sinema.offsetHeight) sinemaCiz(p);
    var tTop = teknik.offsetTop;
    var kesildi = y >= tTop - 1;
    teknik.classList.toggle("acik", kesildi);            // tek sert kesme
    document.body.classList.toggle("acik-tema", kesildi);
    if (kesildi && y < tTop + teknik.offsetHeight) teknikCiz(kis((y - tTop) / (teknik.offsetHeight - vh), 0, 1));
    var bTop = binis.offsetTop;
    if (y > bTop - vh * 2.5) binisYukle();
    if (y > bTop - vh && y < bTop + binis.offsetHeight) binisCiz(kis((y - bTop) / (binis.offsetHeight - vh), 0, 1));
  }
  function iste() { if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); } }
  addEventListener("scroll", iste, { passive: true });
  addEventListener("resize", function () { markaSigdir(); dokula(); tuvalBoyut(); iste(); });

  /* ---------- bilet: koltuk planı (DEMO) ---------- */
  var KOLTUK = {"1":["img-1213","img-1215-t6","Ön sıra"],"2":["img-1204","img-1215-t6","Ön sıra"],"3":["img-1209","img-1215-t6","Ön sıra"],
    "4":["img-1207","img-1206","2. sıra"],"5":["img-1202","img-1206","2. sıra"],"6":["img-1217-t3","img-1206","2. sıra"],
    "7":["img-1203","img-1205","3–4. sıra"],"8":["img-1203","img-1206","3–4. sıra"],"9":["img-1203","img-1206","3–4. sıra"],"10":["img-1203","img-1205","3–4. sıra"],"11":["img-1203","img-1206","3–4. sıra"],"12":["img-1203","img-1206","3–4. sıra"],
    "13":["img-1226","img-1225","Orta-ön"],"14":["img-1226","img-1225","Orta-ön"],"15":["img-1226","img-1225","Orta-ön"],"16":["img-1226","img-1225","Orta-ön"],"17":["img-1226","img-1225","Orta-ön"],"18":["img-1226","img-1225","Orta-ön"],
    "19":["img-1219-t4","img-1221-t1","İkram dolabı civarı"],"20":["img-1219-t4","img-1221-t1","İkram dolabı civarı"],"21":["img-1219-t4","img-1221-t1","İkram dolabı civarı"],"22":["img-1219-t4","img-1221-t1","İkram dolabı civarı"],"23":["img-1219-t4","img-1221-t1","İkram dolabı civarı"],"24":["img-1219-t4","img-1221-t1","İkram dolabı civarı"]};
  var DOLU = [5, 11, 12, 20, 26, 33];
  var FIYAT = {"İstanbul>Konya":1800,"Konya>İzmir":1300,"Konya>Ankara":650,"Konya>Afyon":750,"Konya>Alanya":850,"Konya>Adana":950,"Konya>Mersin":1000,"Konya>Kütahya":950};
  var secili = 7, bak = "i";
  var planIzgara = $("#planIzgara"), btn = {};
  for (var sira = 1; sira <= 12; sira++) {
    [[3 * sira, 1], [3 * sira - 1, 2], [3 * sira - 2, 4]].forEach(function (k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "k-btn"; b.textContent = k[0];
      b.style.gridColumn = sira; b.style.gridRow = k[1];
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", "Koltuk " + k[0]);
      if (DOLU.indexOf(k[0]) > -1) { b.disabled = true; b.setAttribute("aria-label", "Koltuk " + k[0] + ", dolu (örnek)"); }
      b.addEventListener("click", function () { sec(k[0]); });
      planIzgara.appendChild(b); btn[k[0]] = b;
    });
  }
  function tip(n) { return n % 3 === 1 ? "Tekli" : (n % 3 === 0 ? "İkili · cam" : "İkili · koridor"); }
  function veri(n) {
    if (KOLTUK[n]) return { k: KOLTUK[n], yedek: false };
    var es = 19 + ((n - 25) % 6); return { k: KOLTUK[es], yedek: true };
  }
  function fiyat() {
    var a = $("#bNereden").value, b = $("#bNereye").value, f = FIYAT[a + ">" + b] || FIYAT[b + ">" + a];
    return f ? f.toLocaleString("tr-TR") + " TL" : "Sefere göre";
  }
  function goster() {
    var v = veri(secili), img = $("#gorusImg"), src = "img/koltuk/" + (bak === "i" ? v.k[0] : v.k[1]) + "-1280.jpg";
    if (img.getAttribute("src") !== src) { img.style.opacity = 0; var yeni = new Image(); yeni.onload = function () { img.src = src; img.style.opacity = 1; }; yeni.src = src; }
    $("#gorusEtiket").textContent = "KOLTUK " + secili + " · " + (bak === "i" ? "İLERİ" : "CAM");
    $("#gorusNot").textContent = v.yedek
      ? "Bu sıra için oturuş çekimi yok; en yakın bölgenin gerçek görüntüsü gösteriliyor. Camlar gizlilik için bulanık."
      : v.k[2] + " · gerçek kabin çekimi (bölge eşlemesi tahmini). Camlar gizlilik için bulanık.";
    $("#ozKoltuk").textContent = secili; $("#ozTip").textContent = tip(secili); $("#ozFiyat").textContent = fiyat();
    Object.keys(btn).forEach(function (k) { btn[k].setAttribute("aria-pressed", String(+k === secili)); });
    $("#demoMesaj").textContent = "";
  }
  function sec(n) { if (DOLU.indexOf(n) > -1) return; secili = n; goster(); }
  function kay(d) { var n = secili; do { n = ((n - 1 + d + 36) % 36) + 1; } while (DOLU.indexOf(n) > -1); sec(n); }
  $("#oncekiK").addEventListener("click", function () { kay(-1); });
  $("#sonrakiK").addEventListener("click", function () { kay(1); });
  $$(".bak button").forEach(function (b) {
    b.addEventListener("click", function () { bak = b.getAttribute("data-bak"); $$(".bak button").forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); }); goster(); });
  });
  (function () { // kaydırarak koltuk değiştir (dokunmatik)
    var c = $("#gorusCerceve"), x0 = null;
    c.addEventListener("pointerdown", function (e) { x0 = e.clientX; });
    c.addEventListener("pointerup", function (e) { if (x0 === null) return; var d = e.clientX - x0; x0 = null; if (Math.abs(d) > 40) kay(d < 0 ? 1 : -1); });
  })();
  $("#devam").addEventListener("click", function () { $("#demoMesaj").textContent = "Bu bir tasarım önizlemesi: satış ve ödeme yapılmaz."; });
  function rotaYaz() { $("#planRota").textContent = ($("#bNereden").value + " → " + $("#bNereye").value).toLocaleUpperCase("tr-TR"); goster(); }
  $("#bNereden").addEventListener("change", rotaYaz); $("#bNereye").addEventListener("change", rotaYaz);
  $("#bDegis").addEventListener("click", function () {
    var a = $("#bNereden"), b = $("#bNereye"), x = a.value, y = b.value;
    if (![].some.call(a.options, function (o) { return o.value === y; })) a.add(new Option(y));
    if (![].some.call(b.options, function (o) { return o.value === x; })) b.add(new Option(x));
    a.value = y; b.value = x; rotaYaz();
  });
  $("#bAra").addEventListener("click", function () { rotaYaz(); $("#demoMesaj").textContent = "Örnek sefer gösteriliyor (demo). Koltuğunu plandan seç."; });
  var yarin = new Date(Date.now() + 864e5), ys = yarin.toISOString().slice(0, 10);
  $("#bTarih").value = ys; $("#aTarih").value = ys; $("#bTarih").min = $("#aTarih").min = new Date().toISOString().slice(0, 10);
  $("#aAra").addEventListener("click", function () {
    var a = $("#bNereden"), b = $("#bNereye");
    [[a, $("#aNereden").value], [b, $("#aNereye").value]].forEach(function (x) {
      if (![].some.call(x[0].options, function (o) { return o.value === x[1]; })) x[0].add(new Option(x[1]));
      x[0].value = x[1];
    });
    $("#bTarih").value = $("#aTarih").value; rotaYaz();
    $("#bilet").scrollIntoView({ behavior: azHareket ? "auto" : "smooth" });
  });
  goster();

  /* ---------- popüler seferler ---------- */
  var SEFER = [["İstanbul", "Konya", 1800], ["Konya", "İzmir", 1300], ["Konya", "Ankara", 650], ["Konya", "Afyon", 750], ["Konya", "Alanya", 850], ["Konya", "Adana", 950], ["Konya", "Mersin", 1000], ["Konya", "Kütahya", 950]];
  $("#seferListe").innerHTML = SEFER.map(function (s, i) {
    return '<li><small>' + (i < 9 ? "0" : "") + (i + 1) + '</small><span class="rt">' + s[0].toLocaleUpperCase("tr-TR") + '<i>→</i>' + s[1].toLocaleUpperCase("tr-TR") +
      '</span><span class="fy">' + s[2].toLocaleString("tr-TR") + '<em>TL</em></span><a href="#bilet" data-a="' + s[0] + '" data-b="' + s[1] + '">Koltuk seç →</a></li>';
  }).join("");
  $$("#seferListe a").forEach(function (a) {
    a.addEventListener("click", function () {
      [[$("#bNereden"), a.getAttribute("data-a")], [$("#bNereye"), a.getAttribute("data-b")]].forEach(function (x) {
        if (![].some.call(x[0].options, function (o) { return o.value === x[1]; })) x[0].add(new Option(x[1]));
        x[0].value = x[1];
      });
      rotaYaz();
    });
  });

  /* ---------- oteller ---------- */
  var OTEL = [["konya", "Özkaymak Konya Hotel", "Selçuklu · Konya", "konya"], ["park", "Özkaymak Park Hotel", "Selçuklu · Konya", "park"], ["falez", "Özkaymak Falez Hotel", "Muratpaşa · Antalya", "falez"],
    ["otem", "Özkaymak Otem Hotel", "Kemer · Antalya", "otem"], ["marina", "Özkaymak Marina Hotel", "Kemer · Antalya", "marina"], ["incekum", "Özkaymak İncekum Hotel", "Avsallar · Alanya", "incekum"], ["select", "Özkaymak Select Resort", "Avsallar · Alanya", "select"]];
  $("#otelIzgara").innerHTML = OTEL.map(function (o, i) {
    return '<a class="otel" href="http://' + o[3] + '.ozkaymakhotels.com.tr/" target="_blank" rel="noopener"><figure><img loading="lazy" src="img/otel/' + o[0] + '.jpg" alt="' + o[1] + '"></figure><div><small>0' + (i + 1) + '</small><b>' + o[1] + '</b><span>' + o[2] + '</span></div></a>';
  }).join("") + '<a class="otel otel-not" href="https://ozkaymakhotels.com.tr/" target="_blank" rel="noopener"><b>Konya, Antalya,<br>Kemer, Alanya.</b><span>TÜM OTELLER →</span></a>';

  /* ---------- görünürlük ---------- */
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("gor"); io.unobserve(e.target); } }); }, { threshold: .25 });
  $$(".blok .blok-baslik, .sefer-liste li, .otel, .hizmet-liste li, .kur-metin, .alt-tel").forEach(function (el) { el.classList.add("gizli-g"); io.observe(el); });
  io.observe($("#rota"));

  /* ---------- mobil menü ---------- */
  $("#ustAc").addEventListener("click", function () {
    var m = $("#ustMenu"), a = m.classList.toggle("acik"); this.setAttribute("aria-expanded", String(a));
  });
  $$("#ustMenu a").forEach(function (a) { a.addEventListener("click", function () { $("#ustMenu").classList.remove("acik"); $("#ustAc").setAttribute("aria-expanded", "false"); }); });

  /* ---------- başlat ---------- */
  markaSigdir(); dokula(); tuvalBoyut();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { markaSigdir(); dokula(); });
  requestAnimationFrame(function () {
    marka.classList.add("gel"); sahne.classList.add("hazir"); setTimeout(function () { sahne.classList.add("bitti"); }, 2100);
    // önizleme ve ekran görüntüsü için: ?vh=230 sayfayı 230vh aşağı kaydırır
    var m = /[?&]vh=([\d.]+)/.exec(location.search);
    if (m) { scrollTo(0, parseFloat(m[1]) * innerHeight / 100); }
    if (/[?&]hepsi=1/.test(location.search)) { $$(".gizli-g").forEach(function (e) { e.classList.add("gor"); }); $("#rota").classList.add("gor"); }
    guncelle();
  });
})();
