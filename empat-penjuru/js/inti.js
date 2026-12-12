'use strict';
// =====================================================================
// inti.js — matematika kecil, kanvas, ukuran layar, dan "kursi" pemain.
// Dimuat pertama. Semua file lain berbagi variabel global (script biasa).
// =====================================================================

const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rnd = (a, b) => a + Math.random() * (b - a);
const acak = arr => arr[Math.floor(Math.random() * arr.length)];
// Selisih sudut b - a dalam rentang -PI..PI.
function sudutBeda(a, b) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}
// Acak berbenih (untuk dekorasi peta yang sama tiap kali dimuat).
function acakBenih(benih) {
  let s = benih >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- kanvas ----------
const cv = document.getElementById('layar');
const ctx = cv.getContext('2d');
let W = 0, H = 0, DPR = 1;
function ubahUkuran() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth;
  H = window.innerHeight;
  cv.width = Math.round(W * DPR);
  cv.height = Math.round(H * DPR);
  cv.style.width = W + 'px';
  cv.style.height = H + 'px';
}
window.addEventListener('resize', ubahUkuran);
ubahUkuran();

// ---------- kursi ----------
// Perangkat ditaruh di meja; tiap pemain manusia duduk di satu sisi layar.
// Pemain ke-i (manusia) = kursi i: 0 bawah, 1 atas, 2 kiri, 3 kanan.
// Tiap kursi punya bingkai "lokal" (lw × lh) yang diputar sehingga sisi
// bawah bingkai = sisi layar tempat pemain itu duduk. Teks & panel milik
// seorang pemain digambar di bingkainya agar terbaca dari tempat duduknya.
//   m       : matriks kanvas [a,b,c,d,e,f] (lokal → layar)
//   keLokal : layar → lokal (untuk hit-test)
//   jauh    : jarak titik layar ke sisi kursi, dinormalkan 0..1
const KURSI = [
  { nama: 'bawah', m: () => [1, 0, 0, 1, 0, 0],   lw: () => W, lh: () => H, keLokal: (x, y) => [x, y],         jauh: (x, y) => (H - y) / H },
  { nama: 'atas',  m: () => [-1, 0, 0, -1, W, H], lw: () => W, lh: () => H, keLokal: (x, y) => [W - x, H - y], jauh: (x, y) => y / H },
  { nama: 'kiri',  m: () => [0, 1, -1, 0, W, 0],  lw: () => H, lh: () => W, keLokal: (x, y) => [y, W - x],     jauh: (x, y) => x / W },
  { nama: 'kanan', m: () => [0, -1, 1, 0, 0, H],  lw: () => H, lh: () => W, keLokal: (x, y) => [H - y, x],     jauh: (x, y) => (W - x) / W },
];

// Gambar di bingkai kursi k: fn(lw, lh) dengan koordinat lokal.
function diKursi(k, fn) {
  const K = KURSI[k], m = K.m();
  ctx.setTransform(m[0] * DPR, m[1] * DPR, m[2] * DPR, m[3] * DPR, m[4] * DPR, m[5] * DPR);
  fn(K.lw(), K.lh());
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

// Warna tiap slot pemain (cincin di kaki, joystick, HUD).
const WARNA_SLOT = ['#2f86ff', '#ff4f6d', '#2fbf6a', '#ffab1f'];

// Teks dengan garis tepi (mudah dibaca di atas rumput).
function teksTepi(t, x, y, isi, tepi, lebarTepi) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = lebarTepi || 4;
  ctx.strokeStyle = tepi || 'rgba(40,50,30,0.85)';
  ctx.strokeText(t, x, y);
  ctx.fillStyle = isi || '#fff';
  ctx.fillText(t, x, y);
}
function kotakBulat(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
