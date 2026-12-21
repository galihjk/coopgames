'use strict';
// =====================================================================
// peta.js — Peta Arunika: SATU geografi untuk menu (pilih level) dan adegan peta perjalanan.
// Acuan desain: PETA_ARUNIKA.md (Utara di atas; pusat = Istana, Lembah Bunga, Benteng Kelabu;
// Selatan Lv2–3, Barat Lv4–5, Utara Lv6–7, Timur Lv8–9 + Pulau Awan). Lv11 tidak pernah digambar.
//
// Koordinat dunia peta: PETA_W × PETA_H. Lapisan statis (laut, daratan, bioma, hiasan, landmark,
// jalan) digambar sekali ke kanvas offscreen per ukuran tampil (`cachePeta`). Lapisan keadaan
// (Kabut, jalan yang sudah dilalui, marker, Penjaga, rombongan) digambar tiap frame dari objek
// keadaan `k`, sehingga menu (progres tersimpan) dan adegan (progres perjalanan) memakai gambar yang sama:
//   k = { selesai(i), terbuka(i), pilih, nyala, rute?, ruteT? }
// =====================================================================

const PETA_W = 1000, PETA_H = 640;
// Lokasi level (indeks 0 = Level 1). Nama level yang belum dibuat diambil dari sini.
const LOKASI_PETA = [
  { x: 505, y: 410, nama: 'Lembah Bunga', ikon: 'bunga', label: 'kanan' },
  { x: 462, y: 505, nama: 'Hutan Gugur', ikon: 'gugur', label: 'kiri' },
  { x: 548, y: 578, nama: 'Pantai Karang', ikon: 'karang', penjaga: 'tirta' },
  { x: 318, y: 352, nama: 'Gua Kristal', ikon: 'kristal' },
  { x: 150, y: 318, nama: 'Gurun Emas', ikon: 'obelisk', penjaga: 'senja' },
  { x: 548, y: 190, nama: 'Rawa Kunang', ikon: 'rawa' },
  { x: 470, y: 80, nama: 'Puncak Salju', ikon: 'gunung', penjaga: 'himawan' },
  { x: 690, y: 338, nama: 'Benteng Goblin', ikon: 'menara' },
  { x: 888, y: 262, nama: 'Pulau Awan', ikon: 'pulau', penjaga: 'fajar' },
  { x: 392, y: 252, nama: 'Benteng Kelabu', ikon: 'kelabu' },
];
const ISTANA_PETA = { x: 520, y: 318 };
// Jaringan jalan (simpul 'i' = istana, angka = indeks level). Persinggahan istana mengikuti jalan ini.
const JALAN_PETA = [['i', 0], [0, 1], [1, 2], ['i', 3], [3, 4], ['i', 5], [5, 6], ['i', 7], [7, 8], ['i', 9]];
const JUMLAH_TUGU = 10; // penyebut indikator tugu selalu 10 (Lv11 tanpa tugu)

// Lv11 (indeks 10) bukan lokasi di daratan: retakan bercahaya di bawah Benteng Kelabu + inset nama tempat, baru tampil
// setelah Lv10 tamat (PETA_ARUNIKA: Lv11 tidak boleh bocor sebelum pengungkapan). Diketuk lewat kotak inset (PETA_INSET).
const RETAKAN_PETA = { x: 352, y: 232 }; // kiri atas marker Benteng Kelabu, menjauhi labelnya
let PETA_INSET = null;
const lokasiAda = i => !!LOKASI_PETA[i] || (i === 10 && !!LEVEL[10] && levelTerbuka(10));
const perbatasanTampil = k => !!LEVEL[10] && (k.terbuka(10) || k.selesai(10) || k.pilih === 10);
const simpulPeta = n => n === 'i' ? ISTANA_PETA : LOKASI_PETA[n];
const namaLokasi = i => (LEVEL[i] && LEVEL[i].nama) || LOKASI_PETA[i].nama;

// Daratan utama: elips bergelombang (deterministik), Utara di atas.
const DARAT = { x: 432, y: 330, rx: 382, ry: 296 };
function jariDarat(a) {
  return 1 + 0.055 * Math.sin(3 * a + 1.1) + 0.04 * Math.sin(5 * a + 2.3) + 0.028 * Math.sin(9 * a + 0.4) +
    0.016 * Math.sin(15 * a + 1.7) + 0.009 * Math.sin(23 * a + 0.2);
}
function diDarat(x, y, tepi = 0) {
  const dx = (x - DARAT.x) / DARAT.rx, dy = (y - DARAT.y) / DARAT.ry;
  return Math.hypot(dx, dy) < jariDarat(Math.atan2(dy, dx)) - tepi;
}
function jalurDarat(g, skala = 1) {
  g.beginPath();
  for (let i = 0; i <= 160; i++) {
    const a = i / 160 * TAU, r = jariDarat(a) * skala;
    const x = DARAT.x + Math.cos(a) * DARAT.rx * r, y = DARAT.y + Math.sin(a) * DARAT.ry * r;
    i ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.closePath();
}
// Pulau Awan: gugusan pulau terapung di Timur (bukan daratan utama kedua).
const PULAU_AWAN = [{ x: 888, y: 262, r: 34 }, { x: 838, y: 318, r: 20 }, { x: 930, y: 330, r: 17 }, { x: 900, y: 188, r: 15 }];

// Bioma: noda warna di atas hijau pusat, dipotong garis pantai.
const BIOMA_PETA = [
  { x: 495, y: 540, r: 175, warna: '240,150,60' },   // Selatan: hutan gugur jingga
  { x: 545, y: 610, r: 80, warna: '238,214,160' },   // pesisir pasir
  { x: 150, y: 330, r: 215, warna: '242,206,110' },  // Barat: pasir keemasan
  { x: 318, y: 352, r: 75, warna: '190,170,235' },   // kilau kristal
  { x: 475, y: 60, r: 175, warna: '244,248,255' },   // Utara: salju
  { x: 548, y: 190, r: 95, warna: '96,170,150' },    // rawa
  { x: 712, y: 330, r: 165, warna: '176,150,120' },  // Timur: dataran tinggi
  { x: 392, y: 252, r: 62, warna: '128,128,140' },   // Benteng Kelabu: tanah kelabu
];

// RNG deterministik untuk hiasan statis.
function rngPeta(benih) { return () => { benih = (benih + 0x6D2B79F5) | 0; let t = benih; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- lapisan statis ----------
let cachePeta = null;
function kanvasStatisPeta(s) {
  const lebar = Math.max(1, Math.round(PETA_W * s * DPR)), tinggi = Math.max(1, Math.round(PETA_H * s * DPR));
  if (cachePeta && cachePeta.w === lebar && cachePeta.h === tinggi) return cachePeta.kv;
  const kv = document.createElement('canvas');
  kv.width = lebar; kv.height = tinggi;
  const g = kv.getContext('2d');
  g.setTransform(s * DPR, 0, 0, s * DPR, 0, 0);
  gambarStatisPeta(g);
  cachePeta = { w: lebar, h: tinggi, kv };
  return kv;
}

function gambarStatisPeta(g) {
  // laut
  const laut = g.createLinearGradient(0, 0, 0, PETA_H);
  laut.addColorStop(0, '#6cc3e6'); laut.addColorStop(1, '#4aa6d4');
  g.fillStyle = laut; g.fillRect(-20, -20, PETA_W + 40, PETA_H + 40);
  const acak = rngPeta(7);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2;
  for (let i = 0; i < 46; i++) { // riak laut
    const x = acak() * PETA_W, y = acak() * PETA_H;
    if (diDarat(x, y, -0.06)) continue;
    g.beginPath(); g.arc(x, y, 7, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  }
  // Pulau Awan: bayangan awan di laut lalu pulau
  for (const p of PULAU_AWAN) {
    g.fillStyle = 'rgba(255,255,255,0.55)';
    g.beginPath(); g.ellipse(p.x, p.y + p.r * 0.75, p.r * 1.25, p.r * 0.45, 0, 0, TAU); g.fill();
    g.fillStyle = '#c9b089'; g.beginPath(); g.ellipse(p.x, p.y + p.r * 0.18, p.r, p.r * 0.62, 0, 0, TAU); g.fill();
    g.fillStyle = '#9fd47a'; g.beginPath(); g.ellipse(p.x, p.y, p.r, p.r * 0.55, 0, 0, TAU); g.fill();
  }
  // pantai + daratan
  jalurDarat(g, 1.035); g.fillStyle = '#f3e2b3'; g.fill();
  jalurDarat(g); g.fillStyle = '#8fd16a'; g.fill();
  g.save(); jalurDarat(g); g.clip();
  for (const b of BIOMA_PETA) {
    const gr = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
    gr.addColorStop(0, 'rgba(' + b.warna + ',0.95)'); gr.addColorStop(0.6, 'rgba(' + b.warna + ',0.75)'); gr.addColorStop(1, 'rgba(' + b.warna + ',0)');
    g.fillStyle = gr; g.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
  }
  // sungai dari rawa ke pantai selatan, melewati pusat
  g.strokeStyle = '#5fb6e0'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(560, 215); g.bezierCurveTo(600, 300, 560, 380, 590, 450); g.bezierCurveTo(615, 510, 600, 560, 620, 640); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 1.6; g.stroke();
  g.restore();
  jalurDarat(g); g.strokeStyle = 'rgba(60,110,60,0.55)'; g.lineWidth = 2.5; g.stroke();
  // hiasan bioma (hindari marker, istana dan jalan utama)
  const titikPenting = [...LOKASI_PETA, ISTANA_PETA];
  for (let i = 0; i < 420; i++) {
    const x = 60 + acak() * 760, y = 30 + acak() * 590;
    if (!diDarat(x, y, 0.04) || titikPenting.some(p => Math.hypot(p.x - x, p.y - y) < 44)) continue;
    hiasanPeta(g, x, y, acak);
  }
  // jalan (tanah) — yang sudah dilalui ditimpa emas di lapisan keadaan
  g.setLineDash([9, 7]); g.lineCap = 'round';
  for (const [a, b] of JALAN_PETA) {
    const p = simpulPeta(a), q = simpulPeta(b), c = kontrolJalan(p, q);
    g.strokeStyle = 'rgba(255,250,235,0.8)'; g.lineWidth = 6.5;
    g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(c.x, c.y, q.x, q.y); g.stroke();
    g.strokeStyle = 'rgba(122,92,52,0.75)'; g.lineWidth = 3.2; g.stroke();
  }
  g.setLineDash([]);
  // landmark tiap lokasi + istana
  LOKASI_PETA.forEach(l => landmarkPeta(g, l));
  gambarIstanaPeta(g, ISTANA_PETA.x, ISTANA_PETA.y);
}

// Lengkung jalan: titik kontrol digeser tegak lurus, deterministik per pasangan.
function kontrolJalan(p, q) {
  const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1;
  const geser = ((p.x * 7 + q.y * 3) % 2 ? 1 : -1) * d * 0.16;
  return { x: mx - dy / d * geser, y: my + dx / d * geser };
}
function titikJalan(p, q, t) {
  const c = kontrolJalan(p, q), u = 1 - t;
  return { x: u * u * p.x + 2 * u * t * c.x + t * t * q.x, y: u * u * p.y + 2 * u * t * c.y + t * t * q.y };
}

// Hiasan kecil menurut bioma terdekat.
function hiasanPeta(g, x, y, acak) {
  const d = (bx, by) => Math.hypot(x - bx, y - by);
  if (d(392, 252) < 70) { g.fillStyle = 'rgba(90,90,100,0.6)'; g.beginPath(); g.ellipse(x, y, 5, 3, 0, 0, TAU); g.fill(); return; }
  if (y < 135) { // salju: gunung kecil
    const s = 9 + acak() * 7;
    g.fillStyle = '#9aa7bb'; g.beginPath(); g.moveTo(x - s, y + s * 0.6); g.lineTo(x, y - s); g.lineTo(x + s, y + s * 0.6); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - s * 0.38, y - s * 0.24); g.lineTo(x, y - s); g.lineTo(x + s * 0.38, y - s * 0.24); g.closePath(); g.fill();
    return;
  }
  if (y < 250 && x > 420 && x < 680) { // kaki gunung & rawa: pinus atau kolam
    if (acak() < 0.3) { g.fillStyle = 'rgba(40,100,110,0.6)'; g.beginPath(); g.ellipse(x, y, 8, 4, 0, 0, TAU); g.fill(); return; }
    g.fillStyle = '#2f7a55'; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x + 5, y + 3); g.lineTo(x - 5, y + 3); g.closePath(); g.fill();
    return;
  }
  if (x < 250) { // gurun: bukit pasir
    g.strokeStyle = 'rgba(190,140,60,0.7)'; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y + 6, 9, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
    return;
  }
  if (x < 380 && y > 260 && y < 440) { // perbukitan kristal
    g.fillStyle = 'rgba(160,130,230,0.8)'; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 3, y); g.lineTo(x, y + 4); g.lineTo(x - 3, y); g.closePath(); g.fill();
    return;
  }
  if (x > 620) { // timur: batu & tebing
    g.fillStyle = 'rgba(120,96,80,0.75)'; g.beginPath(); g.moveTo(x - 7, y + 4); g.lineTo(x - 2, y - 6); g.lineTo(x + 6, y + 4); g.closePath(); g.fill();
    return;
  }
  if (y > 450) { // selatan: pohon gugur
    const w = ['#e8862a', '#f2b632', '#d8642a'][Math.floor(acak() * 3)];
    g.fillStyle = '#7a5230'; g.fillRect(x - 1, y, 2, 5);
    g.fillStyle = w; g.beginPath(); g.arc(x, y - 2, 6, 0, TAU); g.fill();
    return;
  }
  // pusat: pohon hijau atau bunga
  if (acak() < 0.55) {
    g.fillStyle = '#6b4a2a'; g.fillRect(x - 1, y, 2, 5);
    g.fillStyle = '#4fae4a'; g.beginPath(); g.arc(x, y - 2, 6, 0, TAU); g.fill();
  } else {
    for (let k = 0; k < 4; k++) {
      g.fillStyle = ['#ff7fb0', '#fff27a', '#ffffff', '#c792ff'][k];
      g.beginPath(); g.arc(x + (acak() - 0.5) * 12, y + (acak() - 0.5) * 8, 1.8, 0, TAU); g.fill();
    }
  }
}

// Landmark unik per lokasi, digambar sedikit di atas marker.
function landmarkPeta(g, l) {
  const x = l.x, y = l.y - 26;
  g.save(); g.lineJoin = 'round';
  switch (l.ikon) {
    case 'bunga':
      for (let k = 0; k < 7; k++) {
        const a = k * TAU / 7;
        g.fillStyle = ['#ff7fb0', '#fff27a', '#c792ff', '#ffffff'][k % 4];
        g.beginPath(); g.arc(x + Math.cos(a) * 13, y + 6 + Math.sin(a) * 6, 4, 0, TAU); g.fill();
      }
      g.fillStyle = '#ffd65a'; g.beginPath(); g.arc(x, y + 6, 5, 0, TAU); g.fill();
      break;
    case 'gugur':
      g.fillStyle = '#7a5230'; g.fillRect(x - 2.5, y, 5, 12);
      g.fillStyle = '#e8862a'; g.beginPath(); g.arc(x, y - 4, 13, 0, TAU); g.fill();
      g.fillStyle = '#f2b632'; g.beginPath(); g.arc(x - 6, y - 8, 6, 0, TAU); g.fill();
      break;
    case 'karang':
      g.fillStyle = '#ff8a7a';
      for (const [dx, h] of [[-8, 14], [0, 20], [8, 12]]) { g.fillRect(x + dx - 2.5, y + 10 - h, 5, h); g.beginPath(); g.arc(x + dx, y + 10 - h, 3.5, 0, TAU); g.fill(); }
      break;
    case 'kristal':
      for (const [dx, h, w] of [[-9, 16, 6], [0, 24, 8], [9, 14, 6]]) {
        g.fillStyle = '#b48cff'; g.strokeStyle = '#6a4fb0'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(x + dx, y + 10 - h); g.lineTo(x + dx + w / 2, y + 10 - h * 0.4); g.lineTo(x + dx, y + 10); g.lineTo(x + dx - w / 2, y + 10 - h * 0.4); g.closePath(); g.fill(); g.stroke();
      }
      break;
    case 'obelisk':
      g.fillStyle = '#d9a64a'; g.strokeStyle = '#8a6424'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(x - 5, y + 10); g.lineTo(x - 3, y - 14); g.lineTo(x, y - 19); g.lineTo(x + 3, y - 14); g.lineTo(x + 5, y + 10); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(x - 20, y + 10); g.lineTo(x - 10, y - 2); g.lineTo(x - 1, y + 10); g.closePath(); g.fillStyle = '#e8c06a'; g.fill(); g.stroke();
      break;
    case 'rawa':
      g.fillStyle = 'rgba(40,100,110,0.8)'; g.beginPath(); g.ellipse(x, y + 8, 16, 5, 0, 0, TAU); g.fill();
      g.fillStyle = '#4a3a24'; g.fillRect(x - 3, y - 6, 6, 14);
      g.fillStyle = '#3f7a4a'; g.beginPath(); g.arc(x, y - 10, 12, 0, TAU); g.fill();
      g.fillStyle = '#ffef8a'; for (const [dx, dy] of [[-12, -16], [10, -20], [14, -4]]) { g.beginPath(); g.arc(x + dx, y + dy, 1.8, 0, TAU); g.fill(); }
      break;
    case 'gunung':
      g.fillStyle = '#8796ad'; g.beginPath(); g.moveTo(x - 22, y + 10); g.lineTo(x, y - 22); g.lineTo(x + 22, y + 10); g.closePath(); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x - 9, y - 9); g.lineTo(x, y - 22); g.lineTo(x + 9, y - 9); g.lineTo(x + 3, y - 6); g.lineTo(x - 3, y - 9); g.closePath(); g.fill();
      break;
    case 'menara':
      g.fillStyle = '#7a5a3a'; g.fillRect(x - 7, y - 12, 14, 22);
      g.fillStyle = '#5a3f26'; for (let k = -7; k < 7; k += 5) g.fillRect(x + k, y - 16, 3, 4);
      g.fillStyle = '#c0392b'; g.beginPath(); g.moveTo(x, y - 16); g.lineTo(x, y - 28); g.lineTo(x + 10, y - 24); g.lineTo(x, y - 20); g.fill();
      break;
    case 'pulau':
      g.fillStyle = '#ffffff';
      for (const [dx, dy, r] of [[-10, 6, 7], [0, 2, 9], [11, 6, 7]]) { g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }
      break;
    case 'kelabu':
      g.fillStyle = '#5c5c68'; g.strokeStyle = '#34343c'; g.lineWidth = 1.2;
      g.fillRect(x - 16, y - 6, 32, 16); g.strokeRect(x - 16, y - 6, 32, 16);
      for (const dx of [-16, 10]) { g.fillRect(x + dx, y - 18, 6, 28); g.strokeRect(x + dx, y - 18, 6, 28); }
      g.fillStyle = '#34343c'; g.fillRect(x - 3, y + 2, 6, 8);
      break;
  }
  g.restore();
}

function gambarIstanaPeta(g, x, y) {
  y -= 8;
  g.fillStyle = '#fffaf0'; g.strokeStyle = '#8a7a5a'; g.lineWidth = 1.2;
  g.fillRect(x - 15, y - 4, 30, 16); g.strokeRect(x - 15, y - 4, 30, 16);
  for (const dx of [-17, 11]) { g.fillRect(x + dx, y - 12, 6, 24); g.strokeRect(x + dx, y - 12, 6, 24); }
  g.fillRect(x - 4, y - 16, 8, 14); g.strokeRect(x - 4, y - 16, 8, 14);
  g.fillStyle = '#4a7ad8';
  for (const [dx, w, top] of [[-14, 3, -12], [14, 3, -12], [0, 4, -16]]) { g.beginPath(); g.moveTo(x + dx - w - 1, y + top); g.lineTo(x + dx, y + top - 9); g.lineTo(x + dx + w + 1, y + top); g.closePath(); g.fill(); }
  g.fillStyle = '#b48cff'; g.beginPath(); g.arc(x, y + 7, 4, Math.PI, 0); g.fillRect(x - 4, y + 7, 8, 5); g.fill(); // Gerbang
}

// ---------- tata letak & lapisan keadaan ----------
let PETA_TATA = null; // { s, ox, oy } tata terakhir yang digambar (untuk hit-test)
function tataPeta(area) {
  const s = Math.min(area.w / PETA_W, area.h / PETA_H);
  return { s, ox: area.x + (area.w - PETA_W * s) / 2, oy: area.y + (area.h - PETA_H * s) / 2 };
}
const kePetaLayar = (t, p) => ({ x: t.ox + p.x * t.s, y: t.oy + p.y * t.s });

// Gambar peta lengkap ke area layar {x,y,w,h} menurut keadaan k.
function gambarPeta(area, k) {
  const t = tataPeta(area), wkt = performance.now() / 1000;
  PETA_TATA = t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(kanvasStatisPeta(t.s), Math.round(t.ox * DPR), Math.round(t.oy * DPR));
  ctx.setTransform(DPR * t.s, 0, 0, DPR * t.s, DPR * t.ox, DPR * t.oy);
  // jalan yang sudah dilalui: emas
  ctx.setLineDash([9, 7]); ctx.lineCap = 'round';
  for (const [a, b] of JALAN_PETA) {
    const ok = n => n === 'i' || k.selesai(n);
    if (!(ok(a) && (k.selesai(b) || k.terbuka(b)))) continue;
    const p = simpulPeta(a), q = simpulPeta(b), c = kontrolJalan(p, q);
    ctx.strokeStyle = 'rgba(242,182,50,0.95)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.quadraticCurveTo(c.x, c.y, q.x, q.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  // Kabut: lokasi yang belum pulih tampak kelabu & berkabut
  LOKASI_PETA.forEach((l, i) => { if (!k.selesai(i)) gambarKabutPeta(l, wkt, i, i === 9 ? 1.5 : 1); });
  // awan yang berarak di atas Pulau Awan
  for (let c = 0; c < 3; c++) {
    const x = 800 + ((wkt * 6 + c * 70) % 210), y = 215 + c * 45;
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(x, y, 20, 7, 0, 0, TAU); ctx.fill();
  }
  // Penjaga yang sudah bebas: miniatur di wilayahnya
  LOKASI_PETA.forEach((l, i) => { if (l.penjaga && k.selesai(i)) gambarPenjagaPeta(l, wkt); });
  if (k.aliran) gambarAliranPeta(k.aliran, k.aliranT || 0, wkt); // Lv10: aliran energi tugu (jebakan Gerbang)
  // marker & rombongan (skala layar tetap, supaya terbaca di layar kecil)
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const ist = kePetaLayar(t, ISTANA_PETA);
  teksPeta('Istana', ist.x, ist.y + 15, '11px', '#5a4630');
  LOKASI_PETA.forEach((l, i) => gambarMarkerPeta(kePetaLayar(t, l), i, k, wkt));
  PETA_INSET = null;
  if (perbatasanTampil(k)) gambarInsetPerbatasan(t, area, k, wkt);
  if (k.rute && k.rute.length > 1) gambarRombonganPeta(t, k.rute, k.ruteT || 0, wkt);
  gambarKompasPeta(t, area);
  gambarIndikatorTugu(area, k.nyala);
}

function gambarKabutPeta(l, wkt, i, besar) {
  const gr = ctx.createRadialGradient(l.x, l.y - 10, 0, l.x, l.y - 10, 62 * besar);
  gr.addColorStop(0, 'rgba(150,150,160,0.7)'); gr.addColorStop(1, 'rgba(150,150,160,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(l.x, l.y - 10, 62 * besar, 0, TAU); ctx.fill();
  for (let j = 0; j < 4; j++) {
    const a = j * TAU / 4 + wkt * 0.25 + i;
    ctx.fillStyle = 'rgba(200,200,210,0.35)';
    ctx.beginPath(); ctx.ellipse(l.x + Math.cos(a) * 24 * besar, l.y - 12 + Math.sin(a) * 10 * besar, 18 * besar, 8 * besar, 0, 0, TAU); ctx.fill();
  }
}

function gambarPenjagaPeta(l, wkt) {
  const ay = Math.sin(wkt * 2) * 2;
  if (l.penjaga === 'tirta') { // Penyu Karang mengapung di lepas pantai
    const x = l.x + 46, y = l.y + 22 + ay;
    ctx.fillStyle = '#4f9a6a'; ctx.beginPath(); ctx.arc(x + 11, y, 4.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3f7a5a'; ctx.beginPath(); ctx.ellipse(x, y, 11, 8, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#a8e0b0'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(x, y, 6, 4, 0, 0, TAU); ctx.stroke();
    return;
  }
  if (l.penjaga === 'senja') { // Sfinks Pasir berbaring di samping obelisk
    const x = l.x + 40, y = l.y + 16 + ay * 0.5;
    ctx.fillStyle = '#c99a4e'; ctx.beginPath(); ctx.ellipse(x, y, 12, 6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8c062'; ctx.beginPath(); ctx.moveTo(x - 14, y + 1); ctx.lineTo(x - 13, y - 10); ctx.quadraticCurveTo(x - 9, y - 15, x - 5, y - 10); ctx.lineTo(x - 4, y + 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a6aa8'; ctx.fillRect(x - 13, y - 9, 8, 1.6);
    return;
  }
  if (l.penjaga === 'himawan') { // Beruang Es duduk di lereng
    const x = l.x + 38, y = l.y + 14 + ay * 0.5;
    ctx.fillStyle = '#eef4f9'; ctx.beginPath(); ctx.ellipse(x, y, 10, 7, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 8, y - 7, 5.5, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(x - 11, y - 12, 2, 0, TAU); ctx.arc(x - 5, y - 12, 2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#2a2f38'; ctx.beginPath(); ctx.arc(x - 12.5, y - 6, 1.3, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(80,120,150,0.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(x, y, 10, 7, 0, 0, TAU); ctx.stroke();
    return;
  }
  if (l.penjaga === 'fajar') { // Rajawali Badai terbang berputar di atas Pulau Awan (PETA_ARUNIKA §4)
    const a = wkt * 0.9, x = l.x + Math.cos(a) * 30, y = l.y - 26 + Math.sin(a) * 10, ka = -Math.sin(a) >= 0 ? 1 : -1, kepak = Math.sin(wkt * 7) * 3;
    ctx.fillStyle = '#b5823a';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sx * 6, y - 5 - kepak, x + sx * 12, y - 2 - kepak); ctx.quadraticCurveTo(x + sx * 6, y + 1, x, y + 2); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(x, y + 1, 3, 4, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + ka * 2, y - 2, 2.2, 0, TAU); ctx.fill();
    return;
  }
  // Penjaga lain (level belum dibuat): bola cahaya berwarna penjuru
  const w = { senja: '#ffcf5a', himawan: '#bfe6ff', fajar: '#ffe9a8' }[l.penjaga] || '#fff';
  ctx.fillStyle = w; ctx.beginPath(); ctx.arc(l.x + 30, l.y - 30 + ay, 5, 0, TAU); ctx.fill();
}

// Rombongan di ruang layar (tt = tata peta): ukuran tetap di layar kecil maupun besar.
function gambarRombonganPeta(tt, rute, t, wkt) {
  const seg = rute.length - 1, f = clamp(t, 0, 1) * seg, i = Math.min(seg - 1, Math.floor(f));
  const p = kePetaLayar(tt, titikJalan(rute[i], rute[i + 1], f - i));
  // jejak cahaya dari awal rute
  const awal = kePetaLayar(tt, rute[0]);
  ctx.strokeStyle = 'rgba(255,226,110,0.95)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(awal.x, awal.y);
  for (let j = 0; j <= i; j++) {
    const ujung = j < i ? 1 : f - i;
    for (let u = 0.05; u <= ujung + 1e-6; u += 0.05) { const q = kePetaLayar(tt, titikJalan(rute[j], rute[j + 1], Math.min(u, ujung))); ctx.lineTo(q.x, q.y); }
  }
  ctx.lineTo(p.x, p.y); ctx.stroke();
  // miniatur rombongan: tiga titik warna pemain + panji
  const lompat = Math.abs(Math.sin(wkt * 9)) * 2.5;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, 13, 4, 0, 0, TAU); ctx.fill();
  [[-7, 1], [0, -2], [7, 1]].forEach(([dx, dy], j) => {
    ctx.fillStyle = WARNA_SLOT[j]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(p.x + dx, p.y + dy - lompat, 4.5, 0, TAU); ctx.fill(); ctx.stroke();
  });
  ctx.strokeStyle = '#6a4f2a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x + 11, p.y + 2); ctx.lineTo(p.x + 11, p.y - 16 - lompat); ctx.stroke();
  ctx.fillStyle = '#ffd65a'; ctx.beginPath(); ctx.moveTo(p.x + 11, p.y - 16 - lompat); ctx.lineTo(p.x + 21, p.y - 13 - lompat); ctx.lineTo(p.x + 11, p.y - 10 - lompat); ctx.fill();
}

function teksPeta(teks, x, y, ukuran, warna, tebal) {
  ctx.font = (tebal ? 'bold ' : '') + ukuran + ' system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(255,252,240,0.92)'; ctx.lineWidth = 3.5; ctx.strokeText(teks, x, y);
  ctx.fillStyle = warna; ctx.fillText(teks, x, y);
}

function gambarMarkerPeta(p, i, k, wkt) {
  const selesai = k.selesai(i), buka = k.terbuka(i), dipilih = k.pilih === i;
  const r = dipilih ? 13 : 11;
  if (selesai) { // tugu menyala
    ctx.fillStyle = 'rgba(255,214,90,0.45)'; ctx.beginPath(); ctx.arc(p.x, p.y, r + 7 + Math.sin(wkt * 3 + i) * 1.5, 0, TAU); ctx.fill();
  } else if (buka) { // terbuka, belum tamat: cincin berdenyut
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.45 + 0.45 * Math.sin(wkt * 4)) + ')'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 6, 0, TAU); ctx.stroke();
  }
  if (dipilih) { ctx.strokeStyle = '#e0a92a'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(p.x, p.y, r + 4, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = selesai ? '#f2b632' : buka ? '#ffffff' : '#a4a4ac';
  ctx.strokeStyle = selesai ? '#8a5a12' : buka ? '#3f8f33' : '#6a6a72'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = buka || selesai ? '#3a3226' : '#5a5a62';
  ctx.font = 'bold ' + (dipilih ? 13 : 12) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(i + 1), p.x, p.y + 1);
  if (!buka && !selesai) gambarGembokPeta(p.x + r * 0.8, p.y - r * 0.8);
  // label di bawah, atau di samping bila lokasi tetangga terlalu dekat (LOKASI_PETA[i].label)
  const sisi = LOKASI_PETA[i].label, ukuran = dipilih ? '12px' : '11px', warna = buka || selesai ? '#3a3226' : '#6a6a72';
  if (sisi) {
    ctx.font = (dipilih ? 'bold ' : '') + ukuran + ' system-ui, sans-serif';
    const lw = ctx.measureText(namaLokasi(i)).width, arah = sisi === 'kanan' ? 1 : -1;
    teksPeta(namaLokasi(i), p.x + arah * (r + 6 + lw / 2), p.y, ukuran, warna, dipilih);
  } else teksPeta(namaLokasi(i), p.x, p.y + r + 10, ukuran, warna, dipilih);
}
function gambarGembokPeta(x, y) {
  ctx.fillStyle = '#5a5a62'; ctx.strokeStyle = '#5a5a62'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y - 2, 2.6, Math.PI, 0); ctx.stroke();
  ctx.fillRect(x - 3.6, y - 2, 7.2, 5.5);
}

function gambarKompasPeta(t, area) {
  const x = Math.min(area.x + area.w, t.ox + PETA_W * t.s) - 26, y = Math.max(area.y, t.oy) + 30, r = 16;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255,250,235,0.85)'; ctx.beginPath(); ctx.arc(0, 0, r + 5, 0, TAU); ctx.fill();
  for (let j = 0; j < 4; j++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = j === 3 ? '#c0392b' : '#7a5a2a';
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(3.5, -3.5); ctx.lineTo(0, 0); ctx.lineTo(-3.5, -3.5); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = '#c0392b'; ctx.font = 'bold 10px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('U', x, y - r - 11);
}

function gambarIndikatorTugu(area, nyala) {
  const x = area.x + 10, y = area.y + 12, w = 112;
  ctx.fillStyle = 'rgba(255,250,235,0.85)'; kotakBulat(x - 6, y - 6, w + 12, 36, 10); ctx.fill();
  ctx.fillStyle = '#4a3626'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('Tugu menyala ' + nyala + '/' + JUMLAH_TUGU, x, y + 6);
  ctx.fillStyle = 'rgba(90,70,40,0.25)'; kotakBulat(x, y + 15, w, 8, 4); ctx.fill();
  if (nyala > 0) { ctx.fillStyle = '#f2b632'; kotakBulat(x, y + 15, Math.max(8, w * nyala / JUMLAH_TUGU), 8, 4); ctx.fill(); }
}

// Retakan di bawah Benteng Kelabu + kotak inset "Dimensi Perbatasan" di pojok kanan bawah peta (satuan layar).
function gambarInsetPerbatasan(t, area, k, wkt) {
  const r = kePetaLayar(t, RETAKAN_PETA), dipilih = k.pilih === 10, selesai = k.selesai(10);
  ctx.save(); ctx.translate(r.x, r.y);
  const gr = ctx.createRadialGradient(0, 0, 2, 0, 0, 22); gr.addColorStop(0, 'rgba(190,140,255,0.8)'); gr.addColorStop(1, 'rgba(190,140,255,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 22 + Math.sin(wkt * 3) * 2, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1a1030'; ctx.strokeStyle = '#d0b0ff'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-3, -12); ctx.lineTo(3, -5); ctx.lineTo(-1, 0); ctx.lineTo(4, 6); ctx.lineTo(0, 13); ctx.lineTo(-3, 6); ctx.lineTo(-6, 0); ctx.lineTo(-2, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  const w = 168, h = 46, x = area.x + area.w - w - 8, y = area.y + area.h - h - 8;
  PETA_INSET = { x, y, w, h };
  ctx.strokeStyle = 'rgba(190,140,255,0.7)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
  ctx.beginPath(); ctx.moveTo(r.x, r.y + 8); ctx.lineTo(x + w / 2, y); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(32,24,60,0.92)'; kotakBulat(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = dipilih ? '#e0a92a' : '#b08aff'; ctx.lineWidth = dipilih ? 3.5 : 2; kotakBulat(x, y, w, h, 10); ctx.stroke();
  const ix = x + 24, iy = y + h / 2; // pusaran portal + nomor
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = ['#c9a8ff', '#8fd0ff', '#ffffff'][i]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ix, iy, 13 - i * 4, wkt * (2 + i) + i, wkt * (2 + i) + i + 4.2); ctx.stroke(); }
  ctx.fillStyle = selesai ? '#f2b632' : '#ffffff'; ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('11', ix, iy + 1);
  ctx.textAlign = 'left'; ctx.fillStyle = '#f4ecff'; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText(namaLokasi(10), x + 44, y + 17);
  ctx.fillStyle = selesai ? '#ffd86a' : '#c9b8f0'; ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(selesai ? '✔ Tamat' : 'Di balik portal', x + 44, y + 33);
}
// Lokasi di bawah titik layar (x, y), atau -1.
function ketukPeta(x, y) {
  if (!PETA_TATA) return -1;
  const q = PETA_INSET;
  if (q && x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) return 10;
  let best = -1, bd = 26;
  LOKASI_PETA.forEach((l, i) => {
    const p = kePetaLayar(PETA_TATA, l), d = Math.hypot(p.x - x, p.y - y);
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}

// Rute di jaringan jalan (BFS) dari simpul a ke b, berupa daftar titik peta.
function rutePeta(a, b) {
  const kunci = n => String(n), tetangga = n => JALAN_PETA.filter(e => e[0] === n || e[1] === n).map(e => e[0] === n ? e[1] : e[0]);
  const asal = new Map([[kunci(a), null]]), antre = [a];
  while (antre.length) {
    const n = antre.shift();
    if (n === b) break;
    for (const m of tetangga(n)) if (!asal.has(kunci(m))) { asal.set(kunci(m), n); antre.push(m); }
  }
  if (!asal.has(kunci(b))) return [];
  const jalur = [];
  for (let n = b; n !== null; n = asal.get(kunci(n))) jalur.unshift(simpulPeta(n));
  return jalur;
}

// ---------- menu ----------
// Progres dunia di menu = kumulatif (tamat di kesulitan apa pun); terbuka mengikuti levelTerbuka.
function tamatDiMana(i) { return URUT_KESULITAN.filter(k => (simpanan.tamat && simpanan.tamat[k] || []).includes(i)); }
function keadaanPetaMenu() {
  const selesai = i => tamatDiMana(i).length > 0;
  return { selesai, terbuka: i => levelTerbuka(i), pilih: G.petaPilih ?? G.levelIdx,
    nyala: LOKASI_PETA.filter((_, i) => selesai(i)).length };
}
// Area peta di menu: sisa layar di samping (landscape) atau di atas (tegak) panel menu.
function areaPetaMenu() {
  const kotak = document.querySelector?.('#menu .kotak'), menu = document.getElementById('menu');
  const r = !menu?.hidden && kotak?.getBoundingClientRect?.();
  if (r && r.width) {
    if (r.left > W * 0.3) return { x: 6, y: 6, w: r.left - 12, h: H - 12 };
    if (r.top > H * 0.25) return { x: 6, y: 6, w: W - 12, h: r.top - 12 };
  }
  if (!menu?.hidden && W > H) { const pw = Math.min(340, W * 0.4) + 20; return { x: 6, y: 6, w: W - pw - 12, h: H - 12 }; }
  return { x: 6, y: 6, w: W - 12, h: H - 12 };
}
function gambarMenuPeta() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#4aa6d4'; ctx.fillRect(0, 0, W, H);
  gambarPeta(areaPetaMenu(), keadaanPetaMenu());
}
// Pilih lokasi dengan ketukan/klik di peta (menu). Lokasi terkunci boleh dilihat, tidak bisa dimulai.
function pilihLokasiPeta(i) {
  if (i < 0) return false;
  G.petaPilih = i;
  if (levelTerbuka(i)) G.levelIdx = i;
  Snd.main('pilih');
  segarkanMenu();
  return true;
}
function pasangPetaMenu() {
  cv.addEventListener('pointerdown', e => {
    if (G.mode !== 'menu' || document.getElementById('menu').hidden || layarTegak()) return;
    const [x, y] = posisiPointer(e);
    pilihLokasiPeta(ketukPeta(x, y));
  });
  // keyboard: ←/→ berpindah antar-lokasi yang terbuka
  window.addEventListener('keydown', e => {
    if (G.mode !== 'menu' || document.getElementById('menu').hidden) return;
    if (e.code !== 'ArrowLeft' && e.code !== 'ArrowRight') return;
    const buka = [...LOKASI_PETA.map((_, i) => i), ...(LEVEL[10] ? [10] : [])].filter(levelTerbuka);
    const j = buka.indexOf(G.levelIdx), n = buka.length;
    if (!n) return;
    e.preventDefault();
    pilihLokasiPeta(buka[((j < 0 ? 0 : j) + (e.code === 'ArrowRight' ? 1 : -1) + n) % n]);
  });
}

// ---------- adegan peta perjalanan ----------
// Progres perjalanan (bukan simpanan global): level sebelum level yang akan dimainkan dianggap pulih.
// Level penutup tiap penjuru (Lv3/5/7/9, indeks 2/4/6/8): sesudahnya rombongan singgah di istana (adegan CERITA.singgah),
// jadi perjalanan ke level berikutnya berangkat dari istana.
const SINGGAH_ISTANA = [2, 4, 6, 8];
function keadaanPetaPerjalanan() {
  const bp = G.cerita && G.cerita.baris[G.cerita.i];
  if (bp && bp.peta) return keadaanPetaAliran(bp.peta, G.cerita.tGambar || 0); // baris Lv10 dengan mode aliran
  const c = G.cerita, t0 = c ? clamp(((c.tLatar ?? c.t) - 0.4) / 2.6, 0, 1) : 1, ruteT = t0 * t0 * (3 - 2 * t0);
  if (c && c.keIstana) { // pulang ke istana sesudah level penutup penjuru
    const i0 = Math.min(G.levelIdx, 9); // Lv11 tidak punya lokasi di daratan
    return { selesai: i => i <= i0, terbuka: () => false, pilih: -1, nyala: i0 + 1, rute: rutePeta(i0, 'i'), ruteT };
  }
  const ke = G.levelIdx, dari = ke - 1;
  if (!LOKASI_PETA[ke]) return { selesai: i => i < ke, terbuka: i => i === ke, pilih: ke, nyala: Math.min(ke, JUMLAH_TUGU), rute: null, ruteT }; // Lv11: retakan + inset
  return { selesai: i => i < ke, terbuka: i => i === ke, pilih: ke, nyala: ke,
    rute: dari >= 0 && !SINGGAH_ISTANA.includes(dari) ? rutePeta(dari, ke) : rutePeta('i', ke), ruteT };
}

// ---------- aliran energi tugu (Lv10, jebakan Gerbang) ----------
// Mode (baris cerita `peta: …` atau sinema kelabu.js):
//   'nyala'    : kesepuluh tugu menyala, kilau tenang di sepanjang jalur energi (JALUR_TUGU, hikayat.js)
//   'istana'   : energi mengalir dari semua tugu ke Tugu Gerbang (Benteng Kelabu), lalu sinar tebal ke istana
//   'belok'    : aliran ke istana surut, dibelokkan di Tugu Gerbang menuju segel di sampingnya; cahaya istana padam
//   'belok'    : (lanjutan) simbol asing mencengkeram Tugu Gerbang; ALIRAN_BELOK memperbesar peta ke sana
//   'rambat'   : Kabut merambat dari Benteng Kelabu lewat jalur energi, tugu demi tugu (KABUT_MERAMBAT)
//   'redup'    : gelombang kelabu menyebar dari Benteng Kelabu, Kabut merembes di tiap tugu
//   'bertahan' : empat aliran warna Penjaga dari wilayahnya menuju kedua tugu pusat; tugu berkedip, Kabut tertahan
//   'pulih'    : Kabut surut ke Benteng Kelabu (kilat), cahaya menyebar lagi dari pusat; lalu semua tugu berkilau
const keadaanPetaAliran = (mode, t) => ({ selesai: () => true, terbuka: () => false, pilih: -1, nyala: JUMLAH_TUGU, rute: null, aliran: mode, aliranT: t });
const SEGEL_PETA = { x: 336, y: 226 }; // segel Sang Pemudar di samping Benteng Kelabu (kiri atas, menjauhi label)
// fokus (opsional) = { x, y, z } dalam koordinat peta: layar diperbesar z kali di sekitar titik itu (sinema kelabu.js)
function gambarLayarPeta(mode, t, fokus) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#4aa6d4'; ctx.fillRect(0, 0, W, H);
  gambarPeta({ x: 8, y: 8, w: W - 16, h: H - 16 }, keadaanPetaAliran(mode, t));
  if (fokus && fokus.z > 1.01 && PETA_TATA) { const p = kePetaLayar(PETA_TATA, fokus); perbesarLayar(p.x, p.y, fokus.z); }
}
// Salin isi kanvas lalu gambar ulang bagian di sekitar (px, py) (satuan layar) diperbesar z kali.
let KANVAS_ZOOM = null;
function perbesarLayar(px, py, z) {
  const c = KANVAS_ZOOM || (KANVAS_ZOOM = document.createElement('canvas'));
  if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
  const g = c.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0);
  const sw = cv.width / z, sh = cv.height / z;
  const sx = clamp(px * DPR - sw / 2, 0, cv.width - sw), sy = clamp(py * DPR - sh / 2, 0, cv.height - sh);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
// jarak (jumlah jalur) tiap tugu dari Tugu Gerbang (indeks 9)
function jarakKeGerbang() {
  const jarakG = { 9: 0 }, antri = [9];
  for (let i = 0; i < antri.length; i++) for (const [a, b] of JALUR_TUGU) {
    const n = a === antri[i] ? b : b === antri[i] ? a : null;
    if (n != null && jarakG[n] == null) { jarakG[n] = jarakG[antri[i]] + 1; antri.push(n); }
  }
  return jarakG;
}
// urutan aliran menuju Tugu Gerbang (indeks 9): tiap jalur diarahkan ke ujung yang lebih dekat ke tugu itu
function jalurKeGerbang() {
  const jarakG = jarakKeGerbang();
  return JALUR_TUGU.map(([a, b]) => jarakG[a] > jarakG[b] ? [a, b] : [b, a]);
}
// simbol asing (ungu gelap) mencengkeram Tugu Gerbang: lingkaran rune berputar + cakar yang menutup
function gambarCengkeramPeta(p, f, wkt) {
  if (f <= 0) return;
  ctx.save(); ctx.translate(p.x, p.y);
  const r = 52 + 14 * (1 - f); // lebih besar dari penanda lokasi supaya tidak tertutup
  ctx.globalAlpha = f;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.8);
  g.addColorStop(0, 'rgba(70,30,110,0.55)'); g.addColorStop(1, 'rgba(70,30,110,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.8, 0, TAU); ctx.fill();
  ctx.rotate(-wkt * 1.6);
  ctx.strokeStyle = '#c8a4ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  for (let i = 0; i < 6; i++) { // rune
    const a = i / 6 * TAU; ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(-7, -9); ctx.lineTo(7, 0); ctx.lineTo(-7, 9); ctx.stroke(); ctx.restore();
  }
  ctx.rotate(wkt * 1.6);
  ctx.lineCap = 'round'; // empat cakar menutup ke tugu
  for (const [w, lw] of [['#c8a4ff', 13], ['#2a1440', 8]]) for (let i = 0; i < 4; i++) {
    const a = i / 4 * TAU + 0.4, r0 = r * 1.7, r1 = r * (1.7 - 1.05 * f);
    ctx.strokeStyle = w; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.quadraticCurveTo(Math.cos(a + 0.5) * (r0 + r1) / 2, Math.sin(a + 0.5) * (r0 + r1) / 2, Math.cos(a + 0.35) * r1, Math.sin(a + 0.35) * r1); ctx.stroke();
  }
  ctx.restore(); ctx.globalAlpha = 1;
}
// benturan dua kekuatan di satu tugu: cincin berdenyut warna Penjaga vs kelabu, percikan
function gambarBenturanPeta(p, warna, wkt, i) {
  const d = Math.sin(wkt * 5 + i * 1.3), r = 16 + d * 4;
  ctx.strokeStyle = warna; ctx.lineWidth = 4; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(p.x, p.y - 10, r, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(140,134,160,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y - 10, r + 7 - d * 5, 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
  for (let j = 0; j < 5; j++) {
    const a = (j / 5) * TAU + wkt * 2 + i, rr = r + 3;
    if (Math.sin(wkt * 11 + j * 2 + i) < 0.2) continue;
    ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a) * rr, p.y - 10 + Math.sin(a) * rr); ctx.lineTo(p.x + Math.cos(a) * (rr + 8), p.y - 10 + Math.sin(a) * (rr + 8)); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
function titikAlir(p, q, n, t, laju, warna, r) {
  for (let i = 0; i < n; i++) {
    const u = (t * laju + i / n) % 1;
    ctx.fillStyle = warna; ctx.globalAlpha = Math.sin(u * Math.PI);
    ctx.beginPath(); ctx.arc(lerp(p.x, q.x, u), lerp(p.y, q.y, u), r, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
function gambarAliranPeta(mode, t, wkt) {
  const L0 = LOKASI_PETA, G0 = L0[9], ist = ISTANA_PETA;
  ctx.lineCap = 'round';
  if (mode === 'pulih' && t < 2.4) { // Kabut surut ke benteng, kilat, cahaya menyebar lagi dari pusat
    const jg = jarakKeGerbang(), surut = clamp(t / 1.0, 0, 1), sebar = (t - 1.0) * 3;
    ctx.fillStyle = 'rgba(80,76,100,' + 0.4 * (1 - surut) + ')'; ctx.fillRect(0, 0, PETA_W, PETA_H);
    if (surut < 1) {
      ctx.strokeStyle = 'rgba(120,114,140,0.7)'; ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(G0.x, G0.y, 8 + (1 - surut) * 600, 0, TAU); ctx.stroke();
      for (let i = 0; i < 10; i++) if (Math.hypot(L0[i].x - G0.x, L0[i].y - G0.y) < (1 - surut) * 600) gambarKabutPeta(L0[i], wkt, i, 1);
    }
    if (t > 0.9 && t < 1.4) { // kilat di benteng
      const f = 1 - Math.abs(t - 1.1) / 0.3, gr = ctx.createRadialGradient(G0.x, G0.y, 0, G0.x, G0.y, 120);
      gr.addColorStop(0, 'rgba(255,250,220,' + f + ')'); gr.addColorStop(1, 'rgba(255,250,220,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(G0.x, G0.y, 120, 0, TAU); ctx.fill();
    }
    for (const [a, b] of jalurKeGerbang()) { // a lebih jauh dari pusat: cahaya merambat dari b (dekat) ke a
      const f = clamp(sebar - jg[b], 0, 1);
      if (f <= 0) continue;
      const u = { x: lerp(L0[b].x, L0[a].x, f), y: lerp(L0[b].y, L0[a].y, f) };
      ctx.strokeStyle = 'rgba(255,226,140,0.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(L0[b].x, L0[b].y); ctx.lineTo(u.x, u.y); ctx.stroke();
    }
    return;
  }
  if (mode === 'nyala' || mode === 'pulih') {
    for (const [a, b] of JALUR_TUGU) { ctx.strokeStyle = 'rgba(255,226,140,0.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L0[a].x, L0[a].y); ctx.lineTo(L0[b].x, L0[b].y); ctx.stroke(); titikAlir(L0[a], L0[b], 2, wkt, 0.4, '#fff1b8', 4); }
    if (mode === 'pulih') for (let i = 0; i < 10; i++) gambarBintang(L0[i].x + Math.cos(wkt * 2 + i) * 18, L0[i].y - 14 + Math.sin(wkt * 2 + i) * 8, 4, '#fff6b0');
    return;
  }
  if (mode === 'istana' || mode === 'belok') {
    const surut = mode === 'belok' ? clamp((t - 0.6) / 1.2, 0, 1) : 0, isi = mode === 'istana' ? clamp(t / 1.4, 0, 1) : 1;
    for (const [a, b] of jalurKeGerbang()) { // dari semua tugu menuju Tugu Gerbang
      ctx.strokeStyle = 'rgba(255,226,140,0.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(L0[a].x, L0[a].y); ctx.lineTo(L0[b].x, L0[b].y); ctx.stroke();
      titikAlir(L0[a], L0[b], 3, wkt, 0.7, '#fff1b8', 4.5);
    }
    // sinar Tugu Gerbang → istana (memanjang saat ritual, surut saat dibelokkan)
    const panjang = isi * (1 - surut);
    if (panjang > 0) {
      const ujung = { x: lerp(G0.x, ist.x, panjang), y: lerp(G0.y, ist.y, panjang) };
      ctx.strokeStyle = 'rgba(255,236,160,0.9)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(G0.x, G0.y); ctx.lineTo(ujung.x, ujung.y); ctx.stroke();
      titikAlir(G0, ujung, 4, wkt, 1.1, '#ffffff', 5);
    }
    const cahayaIstana = mode === 'istana' ? clamp((t - 1.2) / 1.0, 0, 1) : 1 - surut;
    if (cahayaIstana > 0) { // Gerbang istana mulai terbuka
      const gr = ctx.createRadialGradient(ist.x, ist.y, 0, ist.x, ist.y, 60);
      gr.addColorStop(0, 'rgba(200,160,255,' + 0.8 * cahayaIstana + ')'); gr.addColorStop(1, 'rgba(200,160,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(ist.x, ist.y, 60, 0, TAU); ctx.fill();
    }
    if (mode === 'belok') { // dibelokkan ke segel: aliran ungu kelabu berputar masuk ke lingkaran segel
      const f = clamp((t - 0.4) / 1.0, 0, 1), s = SEGEL_PETA;
      const gs = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, 46);
      gs.addColorStop(0, 'rgba(150,110,220,' + 0.75 * f + ')'); gs.addColorStop(1, 'rgba(150,110,220,0)');
      ctx.fillStyle = gs; ctx.beginPath(); ctx.arc(s.x, s.y, 46, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(150,110,220,' + 0.9 * f + ')'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(G0.x, G0.y); ctx.quadraticCurveTo(G0.x - 20, G0.y - 40, s.x, s.y); ctx.stroke();
      titikAlir(G0, s, 4, wkt, 1.3, 'rgba(220,200,255,0.95)', 5);
      ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(wkt * 2); ctx.strokeStyle = 'rgba(200,170,255,' + f + ')'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.stroke(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); ctx.lineTo(Math.cos(a + 2.51) * 26, Math.sin(a + 2.51) * 26); ctx.stroke(); }
      ctx.restore();
      if (t > 2.2) { ctx.strokeStyle = 'rgba(255,255,255,' + clamp((t - 2.2) * 2, 0, 1) + ')'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = i * 1.6; ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(a) * 34, s.y + Math.sin(a) * 34); } ctx.stroke(); } // segel retak
      gambarCengkeramPeta(G0, clamp((t - 0.3) / 0.9, 0, 1), wkt); // dibajak simbol asing
    }
    return;
  }
  if (mode === 'rambat') { // Kabut merambat dari benteng ke tugu demi tugu
    const jg = jarakKeGerbang(), maju = (t - 0.6) * 1.6;
    ctx.fillStyle = 'rgba(80,76,100,' + 0.35 * clamp(t / 3, 0, 1) + ')'; ctx.fillRect(0, 0, PETA_W, PETA_H);
    gambarKabutPeta(G0, wkt, 9, 1.4);
    for (const [a, b] of jalurKeGerbang()) { // b dekat pusat → a
      const f = clamp(maju - jg[b], 0, 1);
      if (f <= 0) continue;
      const u = { x: lerp(L0[b].x, L0[a].x, f), y: lerp(L0[b].y, L0[a].y, f) };
      ctx.strokeStyle = 'rgba(110,104,130,0.85)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(L0[b].x, L0[b].y); ctx.lineTo(u.x, u.y); ctx.stroke();
      titikAlir(L0[b], u, 3, wkt, 0.8, 'rgba(200,196,215,0.9)', 4);
      if (f >= 1) gambarKabutPeta(L0[a], wkt, a, 1.1);
    }
    return;
  }
  if (mode === 'redup') {
    const f = clamp(t / 1.6, 0, 1), r = f * 700;
    ctx.fillStyle = 'rgba(80,76,100,' + 0.4 * f + ')'; ctx.fillRect(0, 0, PETA_W, PETA_H); // negeri memudar
    ctx.strokeStyle = 'rgba(120,114,140,' + 0.6 * (1 - f) + ')'; ctx.lineWidth = 20; ctx.beginPath(); ctx.arc(G0.x, G0.y, r, 0, TAU); ctx.stroke();
    for (let i = 0; i < 10; i++) if (Math.hypot(L0[i].x - G0.x, L0[i].y - G0.y) < r) gambarKabutPeta(L0[i], wkt, i, 1.3);
    return;
  }
  if (mode === 'bertahan') { // Kabut menekan dari benteng, empat warna Penjaga menahan di tiap tugu
    const aliran = [[[1, 2], 0, '#5fc8ff'], [[7, 8], 0, '#ffd84a'], [[3, 4], 9, '#ff9a3c'], [[5, 6], 9, '#e6f6ff']]; // Tirta, Fajar, Senja, Himawan
    ctx.fillStyle = 'rgba(60,56,80,0.25)'; ctx.fillRect(0, 0, PETA_W, PETA_H);
    for (const [a, b] of jalurKeGerbang()) { // tekanan Kabut keluar dari benteng
      ctx.strokeStyle = 'rgba(110,104,130,0.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(L0[b].x, L0[b].y); ctx.lineTo(L0[a].x, L0[a].y); ctx.stroke();
      titikAlir(L0[b], L0[a], 2, wkt, 0.7, 'rgba(190,186,205,0.85)', 4);
    }
    const warnaTugu = {};
    aliran.forEach(([asal, ke, w], j) => {
      const f = clamp((t - j * 0.25) / 0.6, 0, 1);
      if (f <= 0) return;
      for (const a of asal) {
        warnaTugu[a] = warnaTugu[a] || w; if (f >= 1) warnaTugu[ke] = warnaTugu[ke] || w;
        const p = L0[a], q = L0[ke], ujung = { x: lerp(p.x, q.x, f), y: lerp(p.y, q.y, f) };
        ctx.strokeStyle = w; ctx.globalAlpha = 0.3; ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ujung.x, ujung.y); ctx.stroke(); // pendar
        ctx.globalAlpha = 0.9; ctx.lineWidth = 5; ctx.stroke(); ctx.globalAlpha = 1;
        titikAlir(p, ujung, 4, wkt, 1.1, '#ffffff', 3.5);
      }
    });
    for (let i = 0; i < 10; i++) {
      if (warnaTugu[i]) gambarBenturanPeta(L0[i], warnaTugu[i], wkt, i);
      if (Math.sin(wkt * 7 + i * 1.7) > 0.5) gambarKabutPeta(L0[i], wkt, i, 0.7); // Kabut tertahan, berkedip
    }
  }
}
