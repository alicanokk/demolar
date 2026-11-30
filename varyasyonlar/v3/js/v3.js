// Varyasyon 3: karanlık garaj vitrini. Tek nesne, tek sahne; kurumsal içerik altta düz bölümlerde.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobil = () => innerWidth <= 760;

// Adres çubuğu açılıp kapanınca zıplamasın: vh birimini sabitle
function vhAyarla() { document.documentElement.style.setProperty('--vh', (innerHeight / 100) + 'px'); }
vhAyarla();

function ilerleme(el) {
  const r = el.getBoundingClientRect();
  const yol = r.height - innerHeight;
  return yol <= 0 ? 0 : clamp(-r.top / yol);
}

// ---------------- Sahne 1: hero + yaklaşma ----------------
const s1 = { kamera: $('#kamera1'), arac: $('#arac1'), garaj: $('#s1 .garaj'), sahne: $('#s1'), bloklar: $$('#kolon1 .blok'), kaydir: $('#kaydir') };
// odak: aracın yerel koordinatı (0-1); hedef: ekran oranı
const K1 = [
  { p: 0.00, s: 1.00, f: [0.50, 0.50], t: null, far: .25 },
  { p: 0.12, s: 1.00, f: [0.50, 0.50], t: null, far: .3 },
  { p: 0.34, s: 1.16, f: [0.50, 0.55], t: null, far: 1 },
  { p: 0.56, s: 1.85, f: [0.50, 0.33], t: [0.63, 0.47], far: 1 },
  { p: 0.78, s: 2.45, f: [0.42, 0.40], t: [0.63, 0.50], far: 1 },
  { p: 1.00, s: 4.30, f: [0.865, 0.815], t: [0.60, 0.50], far: 1 },
];
let aktifBlok = 0;
function sahne1(p) {
  const W = innerWidth, H = innerHeight;
  const a = s1.arac; const ax = a.offsetLeft - a.offsetWidth / 2, ay = a.offsetTop, aw = a.offsetWidth, ah = a.offsetHeight;
  const merkez = [(ax + aw / 2) / W, (ay + ah / 2) / H];
  let i = 0; while (i < K1.length - 2 && p > K1[i + 1].p) i++;
  const A = K1[i], B = K1[i + 1];
  const t = ease(clamp((p - A.p) / (B.p - A.p)));
  const s = lerp(A.s, B.s, t);
  const mb = mobil(); const mt = (x) => x && mb ? [0.5, x[1] - 0.08] : x;
  const fA = A.f, fB = B.f, tA = mt(A.t) || merkez, tB = mt(B.t) || merkez;
  const fx = ax + lerp(fA[0], fB[0], t) * aw, fy = ay + lerp(fA[1], fB[1], t) * ah;
  const tx = lerp(tA[0], tB[0], t) * W, ty = lerp(tA[1], tB[1], t) * H;
  s1.kamera.style.transform = `translate(${tx - fx * s}px, ${ty - fy * s}px) scale(${s})`;
  s1.garaj.style.transform = `scale(${1 + (s - 1) * 0.18})`;
  s1.arac.style.setProperty('--far', lerp(A.far, B.far, t).toFixed(3));
  const blok = p < 0.12 ? 0 : p < 0.45 ? 1 : p < 0.67 ? 2 : p < 0.89 ? 3 : 4;
  s1.sahne.style.setProperty('--golge', clamp((p - 0.1) / 0.15).toFixed(3));
  if (blok !== aktifBlok) { s1.bloklar[aktifBlok].classList.remove('aktif'); s1.bloklar[blok].classList.add('aktif'); aktifBlok = blok; }
  s1.kaydir.style.opacity = p < 0.04 ? .55 : 0;
}

// ---------------- Ara bölüm ----------------
const ara = $('#ara');
new IntersectionObserver((g) => g.forEach((e) => e.isIntersecting && ara.classList.add('gorundu')), { threshold: 0.45 }).observe(ara);

// ---------------- Sahne 2: geniş plan + form + 3D seçici ----------------
const s2 = {
  bolum: $('#sahne2'), sahne: $('#s2'), kamera: $('#kamera2'), arac: $('#arac2'), garaj: $('#s2 .garaj'), tuval: $('#uc'),
  form: $('#sefer-formu'), cubuk: $('#secici'), sira: $('#cubuk-sira'), koltuk: $('#cubuk-koltuk'), baslik: $('#secici-baslik'),
  gercek: $('#gercek'), gImg: $('#gercek-img'), geri: $('#geri'), yuk: $('#yukleniyor'),
};
let ui = { p2: 0, r: 0, secim: null, mod: 'sahne' }; // mod: sahne | ucus | gercek

function sahne2(p) {
  ui.p2 = p;
  const foto = 1 - clamp((p - 0.30) / 0.10);
  const s = 1 + clamp(p / 0.32) * 0.06;
  s2.kamera.style.transform = `translate(${(1 - s) * innerWidth * (mobil() ? .5 : .64)}px, ${(1 - s) * innerHeight * 0.6}px) scale(${s})`;
  s2.kamera.style.opacity = foto.toFixed(3);
  s2.arac.style.setProperty('--far', '0.9');
  const uc = clamp((p - 0.31) / 0.09);
  s2.tuval.style.opacity = (uc * (ui.mod === 'gercek' ? 0 : 1)).toFixed(3);
  s2.form.classList.toggle('aktif', p > 0.09 && p < 0.31);
  const seciciAcik = p >= 0.40;
  s2.cubuk.classList.toggle('aktif', seciciAcik);
  s2.baslik.classList.toggle('aktif', seciciAcik && ui.mod === 'sahne');
  // 3D yörünge: 0 önden → 0.5 yandan → 1 üstten kesit
  ui.r = p < 0.40 ? 0 : p < 0.68 ? 0.5 * ease(clamp((p - 0.40) / 0.28)) : 0.5 + 0.5 * ease(clamp((p - 0.68) / 0.22));
  if (p > 0.2) ucYukle();
  if (p > 0.25 && p < 1) ciz = true;
}

// --- 3D ---
let renderer, sahne, kamera, model, merkez = new THREE.Vector3(), uzunluk = 12.3, koltukNesne = {}, isaretler = [], kameralar = {}, yerlesim = [], gorunum = null;
let yukleniyor = false, hazir = false, ciz = true;
const ucus = { aktif: false, t0: 0, sure: 1200, aPos: new THREE.Vector3(), aHed: new THREE.Vector3(), bPos: new THREE.Vector3(), bHed: new THREE.Vector3(), aUp: new THREE.Vector3(), bUp: new THREE.Vector3(), aKay: 0, bKay: 0, aFov: 30, bFov: 30, bitti: null };
const anlik = { pos: new THREE.Vector3(), hed: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), kay: 0, fov: 30 };

async function ucYukle() {
  if (yukleniyor) return; yukleniyor = true;
  try {
    const [y, k, g] = await Promise.all([
      fetch('model/yerlesim.json').then((r) => r.json()),
      fetch('model/kameralar.json').then((r) => r.json()),
      fetch('js/koltuk-gorunum.json').then((r) => r.json()),
    ]);
    yerlesim = y.koltuklar; gorunum = g;
    for (const c of k.kameralar) kameralar[c.no] = c;
    seciciKur();
    renderer = new THREE.WebGLRenderer({ canvas: s2.tuval, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    sahne = new THREE.Scene();
    sahne.fog = new THREE.Fog(0x0d0f1a, 24, 62);
    kamera = new THREE.PerspectiveCamera(30, 1, 0.05, 200);
    sahne.add(new THREE.HemisphereLight(0xe6eaff, 0x2a2840, 2.6));
    const d = new THREE.DirectionalLight(0xffffff, 1.6); d.position.set(-6, 14, -8); sahne.add(d);
    const gltf = await new Promise((ok, hata) => new GLTFLoader().load('model/kabin.glb', ok, undefined, hata));
    model = gltf.scene;
    model.traverse((o) => {
      if (/^dis_/.test(o.name) || o.name === 'tavan' || /^raf_/.test(o.name)) o.visible = false;
      const m = /^koltuk_(\d+)$/.exec(o.name); if (m) koltukNesne[+m[1]] = o;
      if (o.isMesh && o.material) {
        o.material.side = THREE.DoubleSide; o.material.fog = true;
        if (/^duvar_|^arka$|^on$/.test(o.name)) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = o.name === 'on' || o.name === 'arka' ? .55 : .1; o.material.depthWrite = false; }
      }
    });
    sahne.add(model);
    const kutu = new THREE.Box3();
    model.traverse((o) => { if (o.isMesh && o.visible && !/^cam_|^on_cam/.test(o.name)) kutu.expandByObject(o); });
    kutu.getCenter(merkez); uzunluk = kutu.max.z - kutu.min.z;
    // zemin yansıma izi: koyu parlak düzlem
    const zemin = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ color: 0x090a12, transparent: true, opacity: .55 }));
    zemin.rotation.x = -Math.PI / 2; zemin.position.set(merkez.x, kutu.min.y - 0.02, merkez.z); sahne.add(zemin);
    zemin.material.opacity = .9; zemin.material.depthWrite = false; zemin.renderOrder = 2;
    // zeminde ışık havuzu (ıslak zemin parlaması)
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const cx = cv.getContext('2d');
    const gr = cx.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(190,195,255,.55)'); gr.addColorStop(.5, 'rgba(120,125,200,.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, 256, 256);
    const havuz = new THREE.Mesh(new THREE.PlaneGeometry(uzunluk * 1.5, 9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    havuz.rotation.x = -Math.PI / 2; havuz.position.set(merkez.x, kutu.min.y + 0.01, merkez.z); havuz.renderOrder = 3; sahne.add(havuz);
    // kesit çerçevesi: gövde hatları ince çizgi
    const boyut = new THREE.Vector3(); kutu.getSize(boyut);
    const cerceve = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(boyut.x, boyut.y, boyut.z)), new THREE.LineBasicMaterial({ color: 0xc8d0ff, transparent: true, opacity: .38 }));
    cerceve.position.copy(merkez); sahne.add(cerceve);
    const ust = new THREE.SpotLight(0xffffff, 60, 30, Math.PI / 5, .6); ust.position.set(merkez.x, 9, merkez.z); ust.target.position.copy(merkez); sahne.add(ust, ust.target);
    hazir = true; s2.yuk.hidden = true;
    boyutla(); ciz = true;
    const q = new URLSearchParams(location.search).get('koltuk');
    if (q) setTimeout(() => koltukSec(+q, true), 50);
  } catch (e) {
    console.error(e); s2.yuk.hidden = false; s2.yuk.textContent = 'Kabin açılamadı (yerel sunucuyla açın).';
  }
}

const YON = [new THREE.Vector3(-0.32, 0.42, -1).normalize(), new THREE.Vector3(-1, 0.30, 0.02).normalize(), new THREE.Vector3(-0.001, 1, 0.0005).normalize()];
const UP = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)];
function yorunge(r, hedef) {
  const ust = r > 0.5; const t = ust ? (r - 0.5) / 0.5 : r / 0.5;
  const a = YON[ust ? 1 : 0], b = YON[ust ? 2 : 1];
  const yon = new THREE.Vector3().copy(a).lerp(b, t).normalize();
    const mesafe = mobil() ? (ust ? lerp(55, 31, t) : lerp(30, 55, t)) : (ust ? lerp(20, 20.5, t) : lerp(19, 20, t));
  hedef.pos.copy(merkez).addScaledVector(yon, mesafe);
  hedef.hed.copy(merkez);
  const ustUp = mobil() ? new THREE.Vector3(0, 0, -1) : UP[2];
  hedef.up.copy(ust ? UP[1] : UP[0]).lerp(ust ? ustUp : UP[1], ust ? t : 0).normalize();
  hedef.kay = mobil() ? 0 : (r < 0.5 ? lerp(0.14, 0, ease(t)) : 0); // önden görünüşte fotoğraftaki konum (%64)
  hedef.fov = 30;
}

function kameraUygula(d) {
  const W = s2.tuval.clientWidth, H = s2.tuval.clientHeight;
  kamera.fov = d.fov; kamera.position.copy(d.pos); kamera.up.copy(d.up); kamera.lookAt(d.hed);
  if (d.kay) kamera.setViewOffset(W, H, -d.kay * W, 0, W, H); else kamera.clearViewOffset();
  kamera.updateProjectionMatrix();
}

function boyutla() {
  vhAyarla();
  if (!renderer) return;
  const W = s2.tuval.clientWidth, H = s2.tuval.clientHeight;
  renderer.setSize(W, H, false); kamera.aspect = W / H; kamera.updateProjectionMatrix(); ciz = true;
}
addEventListener('resize', () => { boyutla(); guncelle(); });

function kare(now) {
  if (hazir && (ciz || ucus.aktif) && ui.p2 > 0.25) {
    if (ucus.aktif) {
      const t = ease(clamp((now - ucus.t0) / ucus.sure));
      anlik.pos.lerpVectors(ucus.aPos, ucus.bPos, t); anlik.hed.lerpVectors(ucus.aHed, ucus.bHed, t);
      anlik.up.lerpVectors(ucus.aUp, ucus.bUp, t).normalize(); anlik.kay = lerp(ucus.aKay, ucus.bKay, t); anlik.fov = lerp(ucus.aFov, ucus.bFov, t);
      if (t >= 1) { ucus.aktif = false; const f = ucus.bitti; ucus.bitti = null; f && f(); }
    } else if (ui.mod === 'sahne') {
      yorunge(ui.r, anlik);
    }
    isaretler.forEach((m) => { m.material.opacity = 0.55 + 0.45 * Math.sin(now / 260); });
    kameraUygula(anlik);
    renderer.render(sahne, kamera);
    ciz = isaretler.length > 0;
  }
  requestAnimationFrame(kare);
}
requestAnimationFrame(kare);

// --- seçici çubuğu ---
const TARAF = { tekli: 'Tekli', 'ikili-koridor': 'İkili · koridor', 'ikili-cam': 'İkili · cam kenarı' };
let seciliSira = null;
function seciciKur() {
  const siralar = [...new Set(yerlesim.map((k) => k.sira))];
  s2.sira.innerHTML = '';
  const etiket = document.createElement('span'); etiket.className = 'cip'; etiket.style.opacity = '.6'; etiket.style.cursor = 'default'; etiket.textContent = 'Sıra'; s2.sira.append(etiket);
  for (const n of siralar) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cip'; b.textContent = n; b.dataset.sira = n;
    b.setAttribute('aria-label', `Sıra ${n}`);
    b.addEventListener('click', () => siraSec(n)); s2.sira.append(b);
  }
}
function siraSec(n) {
  seciliSira = n;
  $$('.cip', s2.sira).forEach((b) => b.classList.toggle('secili', +b.dataset.sira === n));
  s2.koltuk.innerHTML = '';
  for (const k of yerlesim.filter((k) => k.sira === n)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'cip';
    b.innerHTML = `<span class="renk"></span>${k.no} · ${TARAF[k.taraf] || k.taraf}`;
    b.addEventListener('click', () => koltukSec(k.no)); s2.koltuk.append(b);
  }
  isaretKoy(yerlesim.filter((k) => k.sira === n).map((k) => k.no));
}
function isaretKoy(nolar) {
  isaretler.forEach((m) => m.parent && m.parent.remove(m)); isaretler = [];
  if (!hazir) return;
  for (const no of nolar) {
    const o = koltukNesne[no]; if (!o) continue;
    const kutu = new THREE.Box3().setFromObject(o);
    const boy = new THREE.Vector3(); kutu.getSize(boy); const c = new THREE.Vector3(); kutu.getCenter(c);
    const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(boy.x * 1.06, boy.y * 1.04, boy.z * 1.06));
    const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xff5a4f, transparent: true, opacity: 1, depthTest: false }));
    m.position.copy(c); m.renderOrder = 10; sahne.add(m); isaretler.push(m);
  }
  ciz = true;
}

function koltukSec(no, hizli = false) {
  if (!hazir) return;
  const k = yerlesim.find((x) => x.no === no); if (!k) return;
  if (seciliSira !== k.sira) siraSec(k.sira);
  $$('.cip', s2.koltuk).forEach((b) => b.classList.toggle('secili', b.textContent.startsWith(no + ' ')));
  isaretKoy([no]);
  const c = kameralar[no];
  ui.mod = 'ucus'; s2.baslik.classList.remove('aktif');
  ucus.aPos.copy(anlik.pos); ucus.aHed.copy(anlik.hed); ucus.aUp.copy(anlik.up); ucus.aKay = anlik.kay; ucus.aFov = anlik.fov;
  ucus.bPos.set(...c.pos); ucus.bHed.set(...c.hedef); ucus.bUp.set(0, 1, 0); ucus.bKay = 0; ucus.bFov = 62;
  ucus.t0 = performance.now(); ucus.sure = hizli || azHareket ? 1 : 1300; ucus.aktif = true;
  ucus.bitti = () => gercekGoster(no, hizli);
}

let bakis = 'ileri', gosterilen = null;
function fotoBul(no) {
  const kok = gorunum.kok, kk = gorunum.koltuklar;
  if (kk[no]) return { v: kk[no], yakin: false };
  // 25–36 için oturuş çekimi yok: en yakın numaranın görüntüsü, etiketle
  let en = null; for (const n of Object.keys(kk).map(Number)) if (en === null || Math.abs(n - no) < Math.abs(en - no)) en = n;
  return { v: kk[en], yakin: true, kok };
}
function gercekGoster(no, hizli) {
  gosterilen = no;
  const k = yerlesim.find((x) => x.no === no); const f = fotoBul(no);
  s2.gImg.src = gorunum.kok + (bakis === 'cam' ? f.v.cam : f.v.ileri);
  s2.gImg.alt = `Koltuk ${no} bölgesinden gerçek görünüm`;
  $('#g-no').textContent = `Koltuk ${no}`;
  $('#g-not').textContent = `${TARAF[k.taraf] || k.taraf} · ${f.yakin ? 'bu sıra için çekim yok, en yakın gerçek çekim' : 'gerçek çekim, konum bölge tahmini'}`;
  s2.gercek.hidden = false; s2.geri.hidden = false;
  s2.gercek.classList.remove('giris'); void s2.gercek.offsetWidth;
  if (!hizli) s2.gercek.classList.add('giris');
  ui.mod = 'gercek'; s2.tuval.style.opacity = 0;
}
$$('.g-dugmeler .cip').forEach((b) => b.addEventListener('click', () => {
  bakis = b.dataset.bakis; $$('.g-dugmeler .cip').forEach((x) => x.classList.toggle('secili', x === b));
  if (gosterilen) gercekGoster(gosterilen, false);
}));
s2.geri.addEventListener('click', (e) => {
  e.preventDefault();
  s2.gercek.hidden = true; s2.geri.hidden = true; gosterilen = null;
  const hedef = { pos: new THREE.Vector3(), hed: new THREE.Vector3(), up: new THREE.Vector3(), kay: 0, fov: 30 };
  yorunge(ui.r, hedef);
  ucus.aPos.copy(anlik.pos); ucus.aHed.copy(anlik.hed); ucus.aUp.copy(anlik.up); ucus.aKay = anlik.kay; ucus.aFov = anlik.fov;
  ucus.bPos.copy(hedef.pos); ucus.bHed.copy(hedef.hed); ucus.bUp.copy(hedef.up); ucus.bKay = hedef.kay; ucus.bFov = hedef.fov;
  ui.mod = 'ucus'; s2.tuval.style.opacity = 1; ucus.t0 = performance.now(); ucus.sure = 1000; ucus.aktif = true;
  ucus.bitti = () => { ui.mod = 'sahne'; guncelle(); };
});
// 3D'de koltuğa dokun
const isin = new THREE.Raycaster();
s2.tuval.addEventListener('click', (e) => {
  if (!hazir || ui.mod !== 'sahne' || ui.p2 < 0.40) return;
  const r = s2.tuval.getBoundingClientRect();
  isin.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), kamera);
  const hit = isin.intersectObjects(Object.values(koltukNesne), true)[0];
  if (!hit) return;
  let o = hit.object; while (o && !/^koltuk_\d+$/.test(o.name)) o = o.parent;
  if (o) koltukSec(+o.name.split('_')[1]);
});

// form (demo)
$('#f-tarih').valueAsDate = new Date();
$('#f-ara').addEventListener('click', () => {
  const nereye = $('#f-nereye').value;
  const akdeniz = ['Antalya', 'Alanya'].includes(nereye);
  $('#f-not').textContent = akdeniz ? 'Demo: Akdeniz yönünde YHT aktarmalı seçenek de var. Koltuk seçiciye geçiliyor.' : 'Demo: satış yapılmaz. Koltuk seçiciye geçiliyor.';
  const b = s2.bolum; const hedef = b.offsetTop + (b.offsetHeight - innerHeight) * 0.45;
  scrollTo({ top: hedef, behavior: azHareket ? 'auto' : 'smooth' });
});

// ---------------- Gerçek biniş: kare dizisi ----------------
const binis = { bolum: $('#binis'), kareler: $$('#binis-kare img'), dolu: $('#binis-dolu'), yazi: $('#binis-adim'), son: 0 };
const BINIS_YAZI = [
  'Kapıdan gir. Üç basamak, sonra şoför bölümü.',
  'Sağda şoför, önde geniş cam.',
  'Koridora dön: solda tekli, sağda ikili sıra.',
  'Kırmızı perde, gri halı, koltuk arkasında ekran.',
  'Koridorun ortası. Her sıra aynı genişlikte.',
  'İkram dolabı kabinin ortasında.',
  'Arka bölüm. Mercedes-Benz Tourismo.',
  'Son sıra. Yolculuk burada başlıyor.',
];
function binisGuncelle() {
  const p = ilerleme(binis.bolum);
  const i = Math.min(binis.kareler.length - 1, Math.floor(p * binis.kareler.length));
  if (i !== binis.son) { binis.kareler[binis.son].classList.remove('g'); binis.kareler[i].classList.add('g'); binis.yazi.textContent = BINIS_YAZI[i]; binis.son = i; }
  binis.dolu.style.width = (p * 100).toFixed(1) + '%';
}

// YHT çubukları
const rota = $('.rota');
new IntersectionObserver((g) => g.forEach((e) => e.isIntersecting && rota.classList.add('acildi')), { threshold: 0.4 }).observe(rota);

// üst menü zemini: açık bölümlerin üstünde koyu yazı
const ust = $('#ust');
function ustGuncelle() {
  const acik = [ara, ...$$('.beyaz'), $('#iletisim')].some((el) => { const r = el.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
  ust.classList.toggle('beyaz-zemin', acik && !(document.elementFromPoint(10, 40)?.closest('.alt')));
}

// ---------------- döngü ----------------
function guncelle() {
  sahne1(ilerleme($('#sahne1')));
  sahne2(ilerleme(s2.bolum));
  binisGuncelle();
  ustGuncelle();
}
let bekliyor = false;
addEventListener('scroll', () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(() => { bekliyor = false; guncelle(); }); } }, { passive: true });

// ekran görüntüsü / sunum için: ?y=0.35 (sayfa oranı) ya da ?yp=1200 (piksel), ?koltuk=14
const q = new URLSearchParams(location.search);
function ilkKonum() {
  if (q.has('yp')) scrollTo(0, +q.get('yp'));
  else if (q.has('y')) scrollTo(0, +q.get('y') * (document.documentElement.scrollHeight - innerHeight));
  if (q.has('koltuk')) { const b = s2.bolum; scrollTo(0, b.offsetTop + (b.offsetHeight - innerHeight) * 0.80); ucYukle(); }
  guncelle();
}
if (document.readyState === 'complete') ilkKonum(); else addEventListener('load', ilkKonum);
guncelle();
// 3D'yi boşta önceden yükle
(window.requestIdleCallback || ((f) => setTimeout(f, 1500)))(() => ucYukle());
