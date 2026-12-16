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
let bidangKanvas = null; // tester menempatkan kanvas di bidangnya sendiri
function ubahUkuran() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = bidangKanvas?.clientWidth || window.innerWidth;
  H = bidangKanvas?.clientHeight || window.innerHeight;
  cv.width = Math.round(W * DPR);
  cv.height = Math.round(H * DPR);
  cv.style.width = W + 'px';
  cv.style.height = H + 'px';
}
window.addEventListener('resize', ubahUkuran);
ubahUkuran();

// ---------- kuadran (landscape) ----------
// Layar mendatar dibagi 4 kuadran, satu per slot pemain:
//   slot 0 = P1 kiri bawah, 1 = P2 kanan bawah, 2 = P3 kiri atas, 3 = P4 kanan atas.
// Pemain layar sentuh di kuadran atas duduk di seberang meja, jadi panel & HUD-nya
// diputar 180° (dibalik). Kontroler lain (keyboard, mouse, HP) tidak dibalik.
// diKursi(s, fn) menggambar di bingkai lokal kuadran s: fn(lw, lh), (0,0) = pojok
// kiri atas kuadran menurut arah baca pemiliknya.
function kuadran(s) {
  const w = W / 2, h = H / 2;
  return { x: (s % 2) * w, y: s < 2 ? h : 0, w, h };
}
const dibalik = s => s >= 2 && G.kontrol[s] === 'sentuh';
const kuadranDi = (x, y) => (x < W / 2 ? 0 : 1) + (y < H / 2 ? 2 : 0);
// layar → lokal kuadran s
function keLokal(s, x, y) {
  const q = kuadran(s);
  return dibalik(s) ? [q.x + q.w - x, q.y + q.h - y] : [x - q.x, y - q.y];
}
// lokal kuadran s → layar
function keLayar(s, x, y) {
  const q = kuadran(s);
  return dibalik(s) ? [q.x + q.w - x, q.y + q.h - y] : [q.x + x, q.y + y];
}
function diKursi(s, fn) {
  const q = kuadran(s);
  if (dibalik(s)) ctx.setTransform(-DPR, 0, 0, -DPR, (q.x + q.w) * DPR, (q.y + q.h) * DPR);
  else ctx.setTransform(DPR, 0, 0, DPR, q.x * DPR, q.y * DPR);
  fn(q.w, q.h);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
// Gambar di seluruh layar, diputar 180° bila balik = true (salinan untuk pemain di seberang).
function diLayar(balik, fn) {
  if (balik) ctx.setTransform(-DPR, 0, 0, -DPR, W * DPR, H * DPR);
  else ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  fn(W, H);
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
