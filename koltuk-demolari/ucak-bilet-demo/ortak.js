/* Turna Hava Yolları (UYDURMA marka) - ortak durum, veri, çizim yardımcıları.
   Global: window.Turna. Hiçbir veri bir yere gönderilmez (yalnız sessionStorage). */
(function () {
  'use strict';

  var ANAHTAR = 'turna';
  var bellek = null;            // sessionStorage yoksa yedek
  var demoYuklendi = false;     // ?demo=1 sayfa yüklemesi başına bir kez uygulanır

  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  var AYLAR_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  var GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  var GUNLER_KISA = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

  /* ---------- Havalimanları (yurt içi 14, yurt dışı 10). tz: kış saati UTC farkı ---------- */
  var HAVALIMANLARI = [
    { kod: 'IST', sehir: 'İstanbul', ad: 'İstanbul Havalimanı', ic: true, lat: 41.275, lon: 28.751, tz: 3 },
    { kod: 'SAW', sehir: 'İstanbul', ad: 'Sabiha Gökçen', ic: true, lat: 40.898, lon: 29.309, tz: 3 },
    { kod: 'ESB', sehir: 'Ankara', ad: 'Esenboğa', ic: true, lat: 40.128, lon: 32.995, tz: 3 },
    { kod: 'ADB', sehir: 'İzmir', ad: 'Adnan Menderes', ic: true, lat: 38.292, lon: 27.157, tz: 3 },
    { kod: 'AYT', sehir: 'Antalya', ad: 'Antalya Havalimanı', ic: true, lat: 36.899, lon: 30.800, tz: 3 },
    { kod: 'BJV', sehir: 'Bodrum', ad: 'Milas-Bodrum', ic: true, lat: 37.250, lon: 27.664, tz: 3 },
    { kod: 'DLM', sehir: 'Dalaman', ad: 'Dalaman Havalimanı', ic: true, lat: 36.713, lon: 28.793, tz: 3 },
    { kod: 'ADA', sehir: 'Adana', ad: 'Şakirpaşa', ic: true, lat: 36.982, lon: 35.280, tz: 3 },
    { kod: 'GZT', sehir: 'Gaziantep', ad: 'Gaziantep Havalimanı', ic: true, lat: 36.947, lon: 37.479, tz: 3 },
    { kod: 'TZX', sehir: 'Trabzon', ad: 'Trabzon Havalimanı', ic: true, lat: 40.995, lon: 39.790, tz: 3 },
    { kod: 'ASR', sehir: 'Kayseri', ad: 'Erkilet', ic: true, lat: 38.771, lon: 35.495, tz: 3 },
    { kod: 'DIY', sehir: 'Diyarbakır', ad: 'Diyarbakır Havalimanı', ic: true, lat: 37.894, lon: 40.201, tz: 3 },
    { kod: 'VAN', sehir: 'Van', ad: 'Ferit Melen', ic: true, lat: 38.468, lon: 43.332, tz: 3 },
    { kod: 'ERZ', sehir: 'Erzurum', ad: 'Erzurum Havalimanı', ic: true, lat: 39.957, lon: 41.170, tz: 3 },
    { kod: 'LHR', sehir: 'Londra', ad: 'Heathrow', ic: false, lat: 51.470, lon: -0.454, tz: 0 },
    { kod: 'CDG', sehir: 'Paris', ad: 'Charles de Gaulle', ic: false, lat: 49.010, lon: 2.548, tz: 1 },
    { kod: 'FRA', sehir: 'Frankfurt', ad: 'Frankfurt Havalimanı', ic: false, lat: 50.033, lon: 8.571, tz: 1 },
    { kod: 'AMS', sehir: 'Amsterdam', ad: 'Schiphol', ic: false, lat: 52.309, lon: 4.764, tz: 1 },
    { kod: 'FCO', sehir: 'Roma', ad: 'Fiumicino', ic: false, lat: 41.800, lon: 12.239, tz: 1 },
    { kod: 'MAD', sehir: 'Madrid', ad: 'Barajas', ic: false, lat: 40.472, lon: -3.561, tz: 1 },
    { kod: 'ATH', sehir: 'Atina', ad: 'Atina Havalimanı', ic: false, lat: 37.936, lon: 23.947, tz: 2 },
    { kod: 'BER', sehir: 'Berlin', ad: 'Brandenburg', ic: false, lat: 52.362, lon: 13.501, tz: 1 },
    { kod: 'DXB', sehir: 'Dubai', ad: 'Dubai Havalimanı', ic: false, lat: 25.253, lon: 55.366, tz: 4 },
    { kod: 'JFK', sehir: 'New York', ad: 'John F. Kennedy', ic: false, lat: 40.641, lon: -73.778, tz: -5 }
  ];

  var PAKETLER = [
    { id: 'hafif', ad: 'Hafif', sinif: 'ekonomi', kabinKg: 8, bagajKg: 0, koltuk: 'Koltuk seçimi ücretli', degisiklik: 'Değişiklik yok', iade: 'İade yok',
      ozellikler: ['8 kg kabin bagajı', 'Koltuk seçimi ücretli', 'Değişiklik yok'] },
    { id: 'standart', ad: 'Standart', sinif: 'ekonomi', kabinKg: 8, bagajKg: 20, koltuk: 'Standart koltuk ücretsiz', degisiklik: 'Değişiklik ücretli', iade: 'İade yok',
      ozellikler: ['8 kg kabin + 20 kg bagaj', 'Standart koltuk ücretsiz', 'Değişiklik ücretli'] },
    { id: 'esnek', ad: 'Esnek', sinif: 'ekonomi', kabinKg: 8, bagajKg: 30, koltuk: 'Tüm ekonomi koltuklar ücretsiz', degisiklik: 'Ücretsiz değişiklik', iade: 'İade var',
      ozellikler: ['8 kg kabin + 30 kg bagaj', 'Tüm ekonomi koltuklar ücretsiz', 'Ücretsiz değişiklik ve iade'] },
    { id: 'business', ad: 'Business', sinif: 'business', kabinKg: 16, bagajKg: 64, koltuk: 'Koltuk dahil', degisiklik: 'Ücretsiz değişiklik', iade: 'İade var',
      ozellikler: ['2 x 32 kg bagaj', 'Salon girişi', 'Öncelikli biniş', 'Yatak olan suit koltuk'] }
  ];

  var YEMEKLER = [
    { id: 'tavuk', ad: 'Fırın tavuk, pilav' },
    { id: 'balik', ad: 'Izgara levrek, sebze' },
    { id: 'vejetaryen', ad: 'Sebzeli makarna' },
    { id: 'cocuk', ad: 'Çocuk menüsü' }
  ];
  var BAGAJ_SECENEKLERI = [0, 10, 15, 20, 30];
  var YEMEK_FIYAT = 165;
  var SIGORTA_FIYAT = 149;
  var KOLTUK_UCRET = { standart: 190, on: 350, genis: 650 };

  /* ---------- küçük yardımcılar ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tl(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0;
    var s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '-' : '') + s + ' TL';
  }
  function iso3(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return null;
    return { y: +m[1], m: +m[2], d: +m[3], t: new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) };
  }
  function tarihYaz(iso, kisa) {
    var p = iso3(iso);
    if (!p) return '';
    var g = p.t.getUTCDay();
    if (kisa) return GUNLER_KISA[g] + ', ' + p.d + ' ' + AYLAR_KISA[p.m - 1];
    return p.d + ' ' + AYLAR[p.m - 1] + ' ' + p.y + ', ' + GUNLER[g];
  }
  function sureYaz(dk) {
    dk = Math.round(Number(dk) || 0);
    var h = Math.floor(dk / 60), m = dk % 60;
    if (!h) return m + ' dk';
    return m ? h + ' sa ' + m + ' dk' : h + ' sa';
  }
  function tarihEkle(iso, gun) {
    var p = iso3(iso);
    if (!p) return iso;
    var t = new Date(p.t.getTime() + gun * 86400000);
    return t.getUTCFullYear() + '-' + String(t.getUTCMonth() + 1).padStart(2, '0') + '-' + String(t.getUTCDate()).padStart(2, '0');
  }
  function sorgu(ad) {
    var m = new RegExp('[?&]' + ad + '=([^&]*)').exec(location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
  }
  function hhmm(dk) {
    dk = ((dk % 1440) + 1440) % 1440;
    return String(Math.floor(dk / 60)).padStart(2, '0') + ':' + String(dk % 60).padStart(2, '0');
  }
  function dkOku(s) { var p = String(s || '00:00').split(':'); return (+p[0]) * 60 + (+p[1]); }

  /* tohumlu rastgele */
  function tohum(str) {
    var h = 1779033703 ^ str.length;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function rng(str) {
    var a = tohum(str);
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function havalimani(kod) {
    for (var i = 0; i < HAVALIMANLARI.length; i++) if (HAVALIMANLARI[i].kod === kod) return HAVALIMANLARI[i];
    return null;
  }
  function mesafe(a, b) {
    var A = typeof a === 'string' ? havalimani(a) : a, B = typeof b === 'string' ? havalimani(b) : b;
    if (!A || !B) return 0;
    var R = 6371, rad = Math.PI / 180;
    var dLat = (B.lat - A.lat) * rad, dLon = (B.lon - A.lon) * rad;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(A.lat * rad) * Math.cos(B.lat * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return Math.round(2 * R * Math.asin(Math.sqrt(x)));
  }
  function yuz(n) { return Math.round(n / 10) * 10; }
  function paketBul(id) {
    for (var i = 0; i < PAKETLER.length; i++) if (PAKETLER[i].id === id) return PAKETLER[i];
    return PAKETLER[1];
  }

  /* ---------- Kabin (geniş gövde, A350 benzeri) ---------- */
  var kabin = (function () {
    var KANAT = { ilk: 18, son: 28 };
    var ACIL = [10, 26];
    var koltuklar = [];
    var harita = {};
    var siraZ = {};
    var BIZ_HARF = ['A', 'D', 'G', 'K'];
    var EKO_HARF = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K'];
    var X_BIZ = { A: -2.3, D: -0.55, G: 0.55, K: 2.3 };
    var X_EKO = { A: -2.55, B: -2.05, C: -1.55, D: -0.5, E: 0, F: 0.5, G: 1.55, H: 2.05, K: 2.55 };

    var i, r, h, no, konum, tip, ucret, k;
    for (r = 1; r <= 7; r++) siraZ[r] = -22 + (r - 1) * 2.0;
    var idx = 0;
    var ekoSiralar = [];
    for (r = 10; r <= 42; r++) {
      if (r === 13) continue;
      siraZ[r] = -3.5 + idx * 0.82;
      idx++;
      ekoSiralar.push(r);
    }

    function ekle(k) { koltuklar.push(k); harita[k.no] = k; }

    for (r = 1; r <= 7; r++) {
      for (i = 0; i < BIZ_HARF.length; i++) {
        h = BIZ_HARF[i];
        konum = (h === 'A' || h === 'K') ? 'pencere' : 'koridor';
        ekle({ no: r + h, sira: r, harf: h, sinif: 'business', tip: 'business', ucret: 0, konum: konum,
          pencere: konum === 'pencere', koridor: true, kanatGorunur: false, acil: false,
          x: X_BIZ[h], z: siraZ[r], aciklama: 'Yatak olan suit' });
      }
    }
    for (i = 0; i < ekoSiralar.length; i++) {
      r = ekoSiralar[i];
      for (k = 0; k < EKO_HARF.length; k++) {
        h = EKO_HARF[k];
        konum = (h === 'A' || h === 'K') ? 'pencere' : (h === 'B' || h === 'E' || h === 'H') ? 'orta' : 'koridor';
        tip = ACIL.indexOf(r) >= 0 ? 'genis' : (r >= 11 && r <= 14) ? 'on' : 'standart';
        ucret = KOLTUK_UCRET[tip];
        ekle({ no: r + h, sira: r, harf: h, sinif: 'ekonomi', tip: tip, ucret: ucret, konum: konum,
          pencere: konum === 'pencere', koridor: konum === 'koridor', kanatGorunur: konum === 'pencere' && r >= KANAT.ilk && r <= KANAT.son,
          acil: tip === 'genis', x: X_EKO[h], z: siraZ[r],
          aciklama: tip === 'genis' ? 'Geniş bacak alanı' : tip === 'on' ? 'Ön sıra' : 'Standart koltuk' });
      }
    }

    return {
      boy: 66, genislik: 5.6,
      kanat: KANAT, acil: ACIL,
      ucretler: KOLTUK_UCRET,
      siralar: { business: [1, 2, 3, 4, 5, 6, 7], ekonomi: ekoSiralar },
      harfler: { business: BIZ_HARF, ekonomi: EKO_HARF },
      gruplar: { business: [['A'], ['D', 'G'], ['K']], ekonomi: [['A', 'B', 'C'], ['D', 'E', 'F'], ['G', 'H', 'K']] },
      duzen: { business: '1-2-1', ekonomi: '3-3-3' },
      servis: [
        { tur: 'mutfak', sira: 8.5, z: -8, aciklama: 'Ön mutfak ve tuvalet (8-9. sıra arası)' },
        { tur: 'tuvalet', sira: 8.5, z: -6.5, aciklama: 'Ön tuvalet' },
        { tur: 'mutfak', sira: 43, z: 24.5, aciklama: 'Arka mutfak' },
        { tur: 'tuvalet', sira: 43, z: 26, aciklama: 'Arka tuvaletler' }
      ],
      koltuklar: koltuklar,
      z: function (sira) { return siraZ[sira]; },
      bul: function (no) { return harita[String(no).toUpperCase()] || null; },
      liste: function (sinif) { return koltuklar.filter(function (s) { return s.sinif === sinif; }); }
    };
  })();

  /* koltuk ücreti pakete göre (koltuk nesnesi ya da numara) */
  function koltukUcret(koltuk, paket) {
    var k = typeof koltuk === 'string' ? kabin.bul(koltuk) : koltuk;
    if (!k || k.sinif === 'business' || paket === 'business') return 0;
    if (paket === 'esnek') return 0;
    if (paket === 'standart') return k.tip === 'standart' ? 0 : k.ucret;
    return k.ucret;
  }

  /* tohumlu doluluk: koltuk no kümesi (%55-80) */
  var doluOnbellek = {};
  function dolu(ucusId) {
    if (doluOnbellek[ucusId]) return doluOnbellek[ucusId];
    var r = rng('dolu|' + ucusId);
    var oran = 0.55 + r() * 0.25;
    var set = new Set();
    kabin.koltuklar.forEach(function (k) {
      if (r() < (k.sinif === 'business' ? oran * 0.85 : oran)) set.add(k.no);
    });
    doluOnbellek[ucusId] = set;
    return set;
  }

  /* ---------- Uçuş üretici ---------- */
  function ucuslar(nereden, nereye, tarih, sinif) {
    sinif = sinif === 'business' ? 'business' : 'ekonomi';
    var A = havalimani(nereden), B = havalimani(nereye);
    if (!A || !B || nereden === nereye || !iso3(tarih)) return [];
    var km = mesafe(A, B);
    var yurtDisi = !(A.ic && B.ic);
    var r = rng('turna|' + nereden + '|' + nereye + '|' + tarih);
    var gunKatsayi = 0.9 + rng('gun|' + nereden + nereye + tarih)() * 0.3;
    var adet = 5 + Math.floor(r() * 5);
    var sureDk = Math.round((yurtDisi ? 50 + km / 12.5 : 38 + km / 10.8) / 5) * 5;
    var tabanFiyat = yurtDisi ? 3900 + km * 2.1 : 1200 + km * 1.05;
    var noTaban = 1000 + (tohum(nereden + nereye) % 1800);
    noTaban -= noTaban % 2;
    var liste = [];
    for (var i = 0; i < adet; i++) {
      var slot = 360 + (adet > 1 ? i * (960 / (adet - 1)) : 0) + (r() - 0.5) * 50;
      var kalkisDk = Math.max(330, Math.min(1380, Math.round(slot / 5) * 5));
      var saatFaktor = (kalkisDk < 540 || (kalkisDk > 1020 && kalkisDk < 1200)) ? 1.08 : (kalkisDk >= 660 && kalkisDk <= 900) ? 0.94 : 1;
      var f = tabanFiyat * gunKatsayi * saatFaktor * (0.92 + r() * 0.16);
      f = yurtDisi ? Math.max(3600, Math.min(17500, f)) : Math.max(1200, Math.min(3500, f));
      f = yuz(f);
      var varisDk = kalkisDk + sureDk + (B.tz - A.tz) * 60;
      var id = 'TN' + (noTaban + i * 6) + '-' + nereden + nereye + '-' + tarih;
      var paketler;
      if (sinif === 'business') {
        paketler = { business: yuz(f * 3.5) };
      } else {
        paketler = { hafif: f, standart: yuz(f * 1.16), esnek: yuz(f * 1.38) };
      }
      var doluSet = dolu(id), doluSinif = 0;
      doluSet.forEach(function (no) { var k = kabin.bul(no); if (k && k.sinif === sinif) doluSinif++; });
      var toplamSinif = kabin.liste(sinif).length;
      liste.push({
        id: id, no: 'TN ' + (noTaban + i * 6), nereden: nereden, nereye: nereye, tarih: tarih, sinif: sinif,
        kalkis: hhmm(kalkisDk), varis: hhmm(varisDk), ertesiGun: varisDk >= 1440 ? 1 : (varisDk < 0 ? -1 : 0),
        sure: sureDk, ucak: 'A350-900', aktarmasiz: true, yurtDisi: yurtDisi, km: km,
        fiyat: sinif === 'business' ? paketler.business : f, paketler: paketler,
        doluluk: Math.round(doluSinif / toplamSinif * 100), kalanKoltuk: toplamSinif - doluSinif
      });
    }
    liste.sort(function (a, b) { return dkOku(a.kalkis) - dkOku(b.kalkis); });
    return liste;
  }

  function enUcuz(nereden, nereye, tarih, sinif) {
    var l = ucuslar(nereden, nereye, tarih, sinif);
    if (!l.length) return null;
    return Math.min.apply(null, l.map(function (u) { return u.fiyat; }));
  }
  /* tarih şeridi için: merkez tarih etrafında n gün ve en ucuz fiyatlar */
  function gunler(merkez, adet, nereden, nereye, sinif) {
    adet = adet || 7;
    var yari = Math.floor(adet / 2), out = [];
    for (var i = -yari; i < adet - yari; i++) {
      var t = tarihEkle(merkez, i);
      out.push({ tarih: t, secili: i === 0, fiyat: enUcuz(nereden, nereye, t, sinif) });
    }
    return out;
  }

  /* uçuş + paket -> durum.ucus nesnesi */
  function ucusSec(u, paket) {
    var p = u.sinif === 'business' ? 'business' : (paket || 'standart');
    return {
      id: u.id, no: u.no, nereden: u.nereden, nereye: u.nereye, kalkis: u.kalkis, varis: u.varis, sure: u.sure,
      ucak: u.ucak, tarih: u.tarih, sinif: u.sinif, paket: p, paketFiyat: u.paketler[p], ertesiGun: u.ertesiGun || 0
    };
  }

  /* ---------- Durum ---------- */
  var ORNEK_AD = [
    ['Ayşe', 'Yılmaz', 'K', '1991-04-17'], ['Mehmet', 'Yılmaz', 'E', '1988-09-03'],
    ['Elif', 'Yılmaz', 'K', '2016-06-21'], ['Can', 'Yılmaz', 'E', '2024-02-10'],
    ['Zeynep', 'Demir', 'K', '1994-11-30'], ['Kerem', 'Demir', 'E', '1992-01-12']
  ];
  function varsayilanArama() {
    return { nereden: 'IST', nereye: 'AYT', gidis: '2026-12-12', donus: null, tip: 'tek', yolcu: { yetiskin: 1, cocuk: 0, bebek: 0 }, sinif: 'ekonomi' };
  }
  function bosDurum() {
    return { arama: varsayilanArama(), ucus: null, koltuklar: [], yolcular: [], ekstralar: { bagaj: [], yemek: [], sigorta: false }, pnr: null, toplam: 0 };
  }
  function normalizeEt(d) {
    var b = bosDurum();
    d = d && typeof d === 'object' ? d : {};
    d.arama = Object.assign(b.arama, d.arama || {});
    d.arama.yolcu = Object.assign({ yetiskin: 1, cocuk: 0, bebek: 0 }, d.arama.yolcu || {});
    d.ekstralar = Object.assign(b.ekstralar, d.ekstralar || {});
    if (!Array.isArray(d.ekstralar.bagaj)) d.ekstralar.bagaj = [];
    if (!Array.isArray(d.ekstralar.yemek)) d.ekstralar.yemek = [];
    if (!Array.isArray(d.koltuklar)) d.koltuklar = [];
    if (!Array.isArray(d.yolcular)) d.yolcular = [];
    if (d.ucus === undefined) d.ucus = null;
    if (d.pnr === undefined) d.pnr = null;
    return d;
  }
  function yolcuSayisi(arama, bebekDahil) {
    var y = arama.yolcu || {};
    return (+y.yetiskin || 0) + (+y.cocuk || 0) + (bebekDahil ? (+y.bebek || 0) : 0);
  }

  function ornekUcus(arama, paket) {
    var l = ucuslar(arama.nereden, arama.nereye, arama.gidis, arama.sinif);
    if (!l.length) { l = ucuslar('IST', 'AYT', '2026-12-12', 'ekonomi'); }
    var u = l[Math.min(1, l.length - 1)];
    return ucusSec(u, paket || 'standart');
  }
  function ornekYolcular(arama) {
    var y = arama.yolcu, out = [], i, n = 0;
    function ekle(tur, adet) {
      for (i = 0; i < adet; i++) {
        var o = ORNEK_AD[n % ORNEK_AD.length];
        var dogum = o[3];
        if (tur === 'cocuk' && +dogum.slice(0, 4) < 2010) dogum = '2016-06-21';
        if (tur === 'bebek') dogum = '2025-03-14';
        if (tur === 'yetiskin' && +dogum.slice(0, 4) > 2008) dogum = '1990-05-05';
        out.push({ tur: tur, ad: o[0], soyad: o[1], cinsiyet: o[2], dogum: dogum, eposta: 'ornek' + (n + 1) + '@example.com', tel: '0555 000 00 0' + (n % 10) });
        n++;
      }
    }
    ekle('yetiskin', +y.yetiskin || 0);
    ekle('cocuk', +y.cocuk || 0);
    ekle('bebek', +y.bebek || 0);
    return out;
  }
  function ornekKoltuklar(d) {
    var n = yolcuSayisi(d.arama, false);
    var sinif = d.ucus ? d.ucus.sinif : d.arama.sinif;
    var dolular = d.ucus ? dolu(d.ucus.id) : new Set();
    var paket = d.ucus ? d.ucus.paket : 'standart';
    var tercih = sinif === 'business' ? ['3A', '3D', '4A', '4D', '5A', '5K', '6A', '6K'] : ['22A', '22B', '22C', '23A', '23B', '23C', '24A', '24B'];
    var out = [], i, k;
    var secenek = kabin.liste(sinif);
    for (i = 0; i < n; i++) {
      var sec = null;
      for (k = 0; k < tercih.length; k++) {
        var t = kabin.bul(tercih[k]);
        if (t && !dolular.has(t.no) && !out.some(function (o) { return o.koltuk === t.no; })) { sec = t; break; }
      }
      if (!sec) {
        for (k = 0; k < secenek.length; k++) {
          if (!dolular.has(secenek[k].no) && !out.some(function (o) { return o.koltuk === secenek[k].no; })) { sec = secenek[k]; break; }
        }
      }
      if (sec) out.push({ yolcu: i, koltuk: sec.no, tip: sec.tip, ucret: koltukUcret(sec, paket) });
    }
    return out;
  }
  /* Gerçek akışta ekstra seçili gelmez: yolcu sayısı kadar bagaj 0, yemek null */
  function bosEkstra(arama) {
    var n = Math.max(1, yolcuSayisi(arama, true)), b = [], y = [], i;
    for (i = 0; i < n; i++) { b.push(0); y.push(null); }
    return { bagaj: b, yemek: y, sigorta: false };
  }
  function ornek() {
    var d = bosDurum();
    d.ucus = ornekUcus(d.arama, 'standart');
    d.yolcular = ornekYolcular(d.arama);
    d.koltuklar = ornekKoltuklar(d);
    d.ekstralar = { bagaj: [0], yemek: ['tavuk'], sigorta: false };
    d.pnr = 'TN7K2Q';
    d.toplam = toplam(d).toplam;
    return d;
  }

  function oku() {
    try {
      var s = sessionStorage.getItem(ANAHTAR);
      if (s) return JSON.parse(s);
    } catch (e) { /* sessionStorage yok ya da bozuk */ }
    return bellek ? JSON.parse(JSON.stringify(bellek)) : null;
  }
  function kaydet(d) {
    bellek = JSON.parse(JSON.stringify(d));
    try { sessionStorage.setItem(ANAHTAR, JSON.stringify(d)); } catch (e) { /* sessizce geç */ }
  }
  function bildirDegisti(d) {
    try { document.dispatchEvent(new CustomEvent('turna:degisti', { detail: d })); } catch (e) { /* eski tarayıcı */ }
  }

  /* al(gerek): gerek = ['ucus','koltuklar','yolcular'] gibi; boş olanlar örnekle doldurulur ve kaydedilir.
     Hiçbir şey kayıtlı değilse yalnız varsayılan arama döner. ?demo=1 örnek durumu zorlar. */
  function al(gerek) {
    if (!demoYuklendi && /[?&]demo=1(&|$)/.test(location.search)) {
      demoYuklendi = true;
      kaydet(ornek());
    }
    var d = normalizeEt(oku());
    var degisti = false;
    (gerek || []).forEach(function (a) {
      if (a === 'ucus' && !d.ucus) { d.ucus = ornekUcus(d.arama, 'standart'); degisti = true; }
      if (a === 'yolcular' && !d.yolcular.length) { d.yolcular = ornekYolcular(d.arama); degisti = true; }
      if (a === 'koltuklar' && !d.koltuklar.length) {
        if (!d.ucus) d.ucus = ornekUcus(d.arama, 'standart');
        d.koltuklar = ornekKoltuklar(d); degisti = true;
      }
      if (a === 'ekstralar' && !d.ekstralar.bagaj.length && !d.ekstralar.yemek.length) { d.ekstralar = bosEkstra(d.arama); degisti = true; }
      if (a === 'pnr' && !d.pnr) { d.pnr = 'TN7K2Q'; degisti = true; }
    });
    d.toplam = toplam(d).toplam;
    if (degisti) kaydet(d);
    return d;
  }
  /* yaz(obj): üst düzey anahtarları değiştirir (birleştirir), toplamı yeniler, kaydeder, olay yollar */
  function yaz(obj) {
    var d = al();
    Object.keys(obj || {}).forEach(function (k) { d[k] = obj[k]; });
    d = normalizeEt(d);
    d.toplam = toplam(d).toplam;
    kaydet(d);
    bildirDegisti(d);
    return d;
  }
  function sifirla() {
    bellek = null;
    try { sessionStorage.removeItem(ANAHTAR); } catch (e) { /* geç */ }
    bildirDegisti(normalizeEt(null));
  }

  /* ---------- Fiyat ---------- */
  function bagajFiyat(kg) { return yuz((+kg || 0) * 38); }
  function toplam(d) {
    var satirlar = [], t = 0;
    if (!d || !d.ucus) return { satirlar: [], toplam: 0 };
    var a = d.arama, u = d.ucus, p = paketBul(u.paket);
    var pf = +u.paketFiyat || 0;
    var yetiskin = +a.yolcu.yetiskin || 0, cocuk = +a.yolcu.cocuk || 0, bebek = +a.yolcu.bebek || 0;
    var yurtDisi = !(havalimani(u.nereden) && havalimani(u.nereden).ic && havalimani(u.nereye) && havalimani(u.nereye).ic);
    var gidisDonus = a.tip === 'gidis-donus' && d.donusUcus;
    var pfDonus = gidisDonus ? (+d.donusUcus.paketFiyat || 0) : 0;
    function ekle(ad, tutar) { if (tutar) { satirlar.push({ ad: ad, tutar: tutar }); t += tutar; } }

    ekle('Bilet, ' + p.ad + ' (' + yetiskin + ' yetişkin)', pf * yetiskin);
    if (cocuk) ekle('Bilet, ' + p.ad + ' (' + cocuk + ' çocuk)', yuz(pf * 0.75) * cocuk);
    if (bebek) ekle('Bebek bileti (' + bebek + ' bebek)', yuz(pf * 0.1) * bebek);
    if (gidisDonus) ekle('Dönüş bileti (' + (yetiskin + cocuk) + ' yolcu)', pfDonus * yetiskin + yuz(pfDonus * 0.75) * cocuk);
    var vergi = (yurtDisi ? 690 : 285) * (yetiskin + cocuk) * (gidisDonus ? 2 : 1);
    ekle('Havalimanı ve vergiler', vergi);

    var koltukTop = 0;
    (d.koltuklar || []).forEach(function (k) { koltukTop += +k.ucret || 0; });
    ekle('Koltuk seçimi', koltukTop);

    var ek = d.ekstralar || {};
    var bagajTop = 0;
    (ek.bagaj || []).forEach(function (kg) { bagajTop += bagajFiyat(kg); });
    ekle('Ek bagaj', bagajTop);
    var yemekN = 0;
    (ek.yemek || []).forEach(function (y) { if (y) yemekN++; });
    if (u.paket !== 'business') ekle('Yemek (' + yemekN + ' porsiyon)', yemekN * YEMEK_FIYAT);
    if (ek.sigorta) ekle('Seyahat sigortası', SIGORTA_FIYAT * (yetiskin + cocuk + bebek));

    return { satirlar: satirlar, toplam: t };
  }

  function pnrUret(tohumMetni) {
    var r = rng('pnr|' + (tohumMetni || Date.now()));
    var s = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', out = 'TN';
    for (var i = 0; i < 4; i++) out += s.charAt(Math.floor(r() * s.length));
    return out;
  }

  /* ---------- Çizim: logo, üst bar, adım çubuğu, özet, alt not ---------- */
  var LOGO_SVG = '<svg class="logo-isaret" viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M4 25.5c5.2-1 9.6-4.4 12-9.8l1.8-4.1c.5-1.1 1.7-1.6 2.8-1.2l4.6 1.8 4.2-3.3c.5-.4 1.2-.3 1.5.2.3.5.1 1.1-.4 1.4l-2.5 1.9 1.6.7c.8.3 1.1 1.3.6 2l-1.1 1.5c-1.1 1.5-2.1 3-2.4 4.7-.9 5-5.3 8.6-10.4 8.6H9.6l-3.2 3.1c-.5.5-1.4.5-1.8-.1-.4-.5-.3-1.2.2-1.6l2.3-2.3c-1.7-.4-3.1-1.3-3.9-2.7-.4-.7 0-1.6.8-1.7z"/>' +
    '<path fill="currentColor" opacity=".55" d="M17.2 16.2c-1.6 4.4-4.9 7.6-9.6 9.2 5.2 1.4 10.9.4 14.6-3.4-1.8-.6-3.8-2.6-5-5.8z"/></svg>';

  var MENU = [
    { ad: 'Uçuş ara', href: 'index.html' },
    { ad: 'Biletim', href: 'bilet.html' },
    { ad: 'Seyahat rehberi', href: '#', demo: true },
    { ad: 'Yardım', href: '#', demo: true }
  ];

  function hedefBul(el, yedekSec, onEkle) {
    if (typeof el === 'string') el = document.querySelector(el);
    if (el) return el;
    el = document.createElement('div');
    if (onEkle && document.body.firstChild) document.body.insertBefore(el, document.body.firstChild);
    else document.body.appendChild(el);
    return el;
  }

  function ustBar(hedefEl) {
    var el = hedefBul(hedefEl, null, true);
    var sayfa = (location.pathname.split('/').pop() || 'index.html');
    if (['ucuslar.html', 'koltuk.html', 'yolcu.html', 'odeme.html'].indexOf(sayfa) >= 0) sayfa = 'index.html';
    el.classList.add('ust');
    el.innerHTML =
      '<div class="ust-ic">' +
      '<a class="logo" href="index.html" aria-label="Turna Hava Yolları ana sayfa">' + LOGO_SVG +
      '<span class="logo-yazi"><b>TURNA</b><small>Hava Yolları</small></span></a>' +
      '<nav class="menu" id="turna-menu" aria-label="Ana menü">' +
      MENU.map(function (m) {
        return '<a href="' + m.href + '"' + (m.demo ? ' data-demo="1"' : '') + (m.href === sayfa ? ' aria-current="page"' : '') + '>' + esc(m.ad) + '</a>';
      }).join('') + '</nav>' +
      '<span class="ust-demo">Demo</span>' +
      '<button class="menu-dugme" type="button" aria-label="Menüyü aç" aria-expanded="false" aria-controls="turna-menu"><span></span><span></span><span></span></button>' +
      '</div>';
    var dugme = el.querySelector('.menu-dugme');
    dugme.addEventListener('click', function () {
      var ac = !el.classList.contains('menu-acik');
      el.classList.toggle('menu-acik', ac);
      dugme.setAttribute('aria-expanded', ac ? 'true' : 'false');
    });
    el.querySelectorAll('a[data-demo]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); bildir('Bu sayfa demoda yok.'); });
    });
    return el;
  }

  var ADIMLAR = [
    { ad: 'Uçuş', href: 'ucuslar.html' },
    { ad: 'Koltuk', href: 'koltuk.html' },
    { ad: 'Yolcu', href: 'yolcu.html' },
    { ad: 'Ödeme', href: 'odeme.html' },
    { ad: 'Bilet', href: 'bilet.html' }
  ];
  function adimlar(hedefEl, aktif) {
    var el = hedefBul(hedefEl, null, false);
    aktif = Math.max(1, Math.min(5, +aktif || 1));
    el.classList.add('adimlar');
    el.setAttribute('aria-label', 'Rezervasyon adımları');
    el.innerHTML = '<ol class="adimlar-liste">' + ADIMLAR.map(function (a, i) {
      var n = i + 1;
      var durum = n < aktif ? 'bitti' : n === aktif ? 'aktif' : 'bekler';
      var icerik = '<span class="adim-no">' + (n < aktif ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : n) + '</span><span class="adim-ad">' + a.ad + '</span>';
      var link = (n < aktif && aktif < 5) ? '<a href="' + a.href + '">' + icerik + '</a>' : '<span' + (n === aktif ? ' aria-current="step"' : '') + '>' + icerik + '</span>';
      return '<li class="adim adim-' + durum + '">' + link + '</li>';
    }).join('') + '</ol>';
    return el;
  }

  var TUR_YAZI = { yetiskin: 'Yetişkin', cocuk: 'Çocuk', bebek: 'Bebek' };
  var ozetler = [];
  function ozetHtml(d) {
    var h = '', t = toplam(d);
    var u = d.ucus;
    h += '<button class="ozet-bas" type="button" aria-expanded="false"><span class="ozet-bas-yazi"><small>Toplam</small><strong>' + tl(t.toplam) + '</strong></span>' +
      '<span class="ozet-bas-detay">Özeti gör <i class="ozet-ok" aria-hidden="true"></i></span></button>';
    h += '<div class="ozet-govde"><h3 class="ozet-baslik">Yolculuk özeti</h3>';
    if (u) {
      var A = havalimani(u.nereden), B = havalimani(u.nereye), p = paketBul(u.paket);
      h += '<section class="ozet-bolum"><div class="ozet-et">Uçuş</div>' +
        '<div class="ozet-rota">' + esc(A ? A.sehir : u.nereden) + ' <b>' + esc(u.nereden) + '</b> <span class="ok">&rarr;</span> ' + esc(B ? B.sehir : u.nereye) + ' <b>' + esc(u.nereye) + '</b></div>' +
        '<div class="ozet-alt">' + esc(u.no) + ' &middot; ' + esc(tarihYaz(u.tarih)) + '<br>' + esc(u.kalkis) + ' &ndash; ' + esc(u.varis) + (u.ertesiGun > 0 ? ' (+1)' : '') + ' &middot; ' + esc(sureYaz(u.sure)) + '</div>' +
        '<span class="rozet' + (u.paket === 'business' ? ' rozet-altin' : '') + '">' + esc(p.ad) + '</span></section>';
    } else {
      h += '<section class="ozet-bolum"><div class="ozet-et">Uçuş</div><div class="ozet-bos">Henüz uçuş seçilmedi.</div></section>';
    }
    var ad = function (i) { var y = d.yolcular[i]; return y && (y.ad || y.soyad) ? (y.ad + ' ' + y.soyad).trim() : 'Yolcu ' + (i + 1); };
    h += '<section class="ozet-bolum"><div class="ozet-et">Koltuk</div>';
    if (d.koltuklar.length) {
      h += '<ul class="ozet-liste">' + d.koltuklar.map(function (k) {
        return '<li><span>' + esc(ad(k.yolcu)) + '</span><b>' + esc(k.koltuk) + '</b></li>';
      }).join('') + '</ul>';
    } else h += '<div class="ozet-bos">Koltuk seçilmedi.</div>';
    h += '</section>';
    h += '<section class="ozet-bolum"><div class="ozet-et">Yolcular</div>';
    if (d.yolcular.length) {
      h += '<ul class="ozet-liste">' + d.yolcular.map(function (y, i) {
        return '<li><span>' + esc(ad(i)) + '</span><small>' + esc(TUR_YAZI[y.tur] || y.tur || '') + '</small></li>';
      }).join('') + '</ul>';
    } else h += '<div class="ozet-bos">Bilgiler sonraki adımda.</div>';
    h += '</section>';
    var ek = d.ekstralar || {}, ekSatir = [];
    (ek.bagaj || []).forEach(function (kg, i) { if (kg) ekSatir.push('+' + kg + ' kg bagaj (' + esc(ad(i)) + ')'); });
    (ek.yemek || []).forEach(function (y, i) {
      if (y) { var ym = YEMEKLER.filter(function (m) { return m.id === y; })[0]; ekSatir.push(esc(ym ? ym.ad : y) + ' (' + esc(ad(i)) + ')'); }
    });
    if (ek.sigorta) ekSatir.push('Seyahat sigortası');
    if (ekSatir.length) h += '<section class="ozet-bolum"><div class="ozet-et">Ekstralar</div><ul class="ozet-liste ozet-liste-sade">' + ekSatir.map(function (s) { return '<li><span>' + s + '</span></li>'; }).join('') + '</ul></section>';
    h += '<section class="ozet-bolum ozet-fiyat">';
    t.satirlar.forEach(function (s) { h += '<div class="ozet-satir"><span>' + esc(s.ad) + '</span><span>' + tl(s.tutar) + '</span></div>'; });
    h += '<div class="ozet-toplam"><span>Toplam</span><strong>' + tl(t.toplam) + '</strong></div></section>';
    h += '</div>';
    return h;
  }
  function ozetCiz(el) {
    el.innerHTML = ozetHtml(al());
    var bas = el.querySelector('.ozet-bas');
    bas.addEventListener('click', function () {
      var ac = !el.classList.contains('acik');
      el.classList.toggle('acik', ac);
      bas.setAttribute('aria-expanded', ac ? 'true' : 'false');
    });
    if (el.classList.contains('acik')) bas.setAttribute('aria-expanded', 'true');
  }
  function ozet(hedefEl) {
    var el = hedefBul(hedefEl, null, false);
    el.classList.add('ozet');
    document.body.classList.add('ozetli');
    if (ozetler.indexOf(el) < 0) ozetler.push(el);
    ozetCiz(el);
    return el;
  }
  document.addEventListener('turna:degisti', function () {
    ozetler = ozetler.filter(function (e) { return document.body.contains(e); });
    ozetler.forEach(ozetCiz);
  });

  var ALT_NOT = 'Bu bir tasarım demosudur. Turna Hava Yolları gerçek bir firma değildir; uçuşlar, fiyatlar ve koltuklar örnektir.';
  function altNot(hedefEl) {
    var el = hedefBul(hedefEl, null, false);
    el.classList.add('alt-not');
    el.innerHTML = '<div class="alt-not-ic">' + LOGO_SVG + '<p>' + esc(ALT_NOT) + '</p></div>';
    return el;
  }

  var toastZamanlayici = null;
  function bildir(mesaj, tur) {
    var t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = mesaj;
    t.className = 'toast goster' + (tur ? ' toast-' + tur : '');
    clearTimeout(toastZamanlayici);
    toastZamanlayici = setTimeout(function () { t.classList.remove('goster'); }, 3200);
  }

  function favicon() {
    try {
      if (document.querySelector('link[rel~="icon"]')) return;
      var svg = LOGO_SVG.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ').replace('class="logo-isaret"', 'width="64" height="64"').replace(/currentColor/g, '#F07820');
      svg = svg.replace('viewBox="0 0 40 40"', 'viewBox="-4 -4 48 48"').replace('<path', '<rect x="-4" y="-4" width="48" height="48" rx="10" fill="#0E1B2E"/><path');
      var l = document.createElement('link');
      l.rel = 'icon'; l.type = 'image/svg+xml';
      l.href = 'data:image/svg+xml,' + encodeURIComponent(svg);
      (document.head || document.documentElement).appendChild(l);
    } catch (e) { /* ikon olmasa da olur */ }
  }
  favicon();

  function baslat() {
    var u = document.querySelector('[data-turna-ust]');
    if (u) ustBar(u);
    var a = document.querySelector('[data-turna-adimlar]');
    if (a) adimlar(a, +a.getAttribute('data-turna-adimlar') || 1);
    var o = document.querySelector('[data-turna-ozet]');
    if (o) ozet(o);
    if (!document.querySelector('.alt-not')) {
      var f = document.createElement('footer');
      document.body.appendChild(f);
      altNot(f);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', baslat);
  else baslat();

  window.Turna = {
    al: al, yaz: yaz, sifirla: sifirla, ornek: ornek,
    HAVALIMANLARI: HAVALIMANLARI, havalimani: havalimani, mesafe: mesafe,
    PAKETLER: PAKETLER, paket: paketBul, YEMEKLER: YEMEKLER, BAGAJ_SECENEKLERI: BAGAJ_SECENEKLERI, bagajFiyat: bagajFiyat,
    YEMEK_FIYAT: YEMEK_FIYAT, SIGORTA_FIYAT: SIGORTA_FIYAT,
    ucuslar: ucuslar, enUcuz: enUcuz, gunler: gunler, ucusSec: ucusSec, dolu: dolu,
    kabin: kabin, koltukUcret: koltukUcret,
    toplam: toplam, tl: tl, tarihYaz: tarihYaz, sureYaz: sureYaz, tarihEkle: tarihEkle, sorgu: sorgu, esc: esc, pnrUret: pnrUret,
    ustBar: ustBar, adimlar: adimlar, ozet: ozet, altNot: altNot, bildir: bildir,
    ALT_NOT: ALT_NOT, LOGO_SVG: LOGO_SVG, rng: rng
  };
})();
