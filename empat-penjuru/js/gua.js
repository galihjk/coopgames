'use strict';
// =====================================================================
// gua.js — mekanik Gua Kristal (Level 4).
//   c  kristal   : padat & menghalangi pandangan, tetapi proyektil (pemain maupun musuh) yang membenturnya
//                  MEMANTUL (pantulKristal, paling banyak PANTUL_KRISTAL_MAKS kali), bukan hilang.
//   o  pelat     : sekali diinjak pemain mana pun (bot juga) tetap tertekan. Semua pelat tertekan → semua
//                  pintu kristal terbuka. Satu orang cukup, jadi bisa diselesaikan solo (RENCANA §4).
//   g  pintu     : padat & penghalang progres selama tertutup (dunia.js penghalangProgres).
//   m  meja      : meja penelitian tua. Tim (bukan tester tanpa "Putar cerita") yang mendekat saat tak ada zona
//                  aktif memutar CERITA.catatan[n]: Lendi menyusup ke celah di dinding di atas meja (aksi lendiCelah).
// Bot tanpa pemimpin manusia menuju pelat lewat tujuanTim (main.js) begitu pelat terjangkau dan pintu masih tertutup.
// =====================================================================

const PANTUL_KRISTAL_MAKS = 2;  // pantulan per proyektil (parameter playtest)
const JARAK_MEJA = 3.2 * T;     // jarak pemain ke meja untuk memicu adegan catatan
const R_PELAT = 0.55 * T;       // pemain dianggap berdiri di pelat

function siapkanGua() {
  L.pelat = []; L.pintu = []; L.kristal = []; L.meja = null; L.catatan = null; L.tipsPelat = false; L.pelatJarak = null;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const c = L.peta[y][x], cx = (x + 0.5) * T, cy = (y + 0.5) * T;
    if (c === 'o') L.pelat.push({ tx: x, ty: y, x: cx, y: cy, injak: false });
    else if (c === 'g') L.pintu.push({ x, y });
    else if (c === 'c') L.kristal.push({ x, y });
    else if (c === 'm') L.meja = { tx: x, ty: y, x: cx, y: cy };
  }
  L.pintuBuka = !L.pintu.length || !L.pelat.length;
  if (L.meja) L.catatan = 'ada'; // ada | diambil
}
const pintuKristalTutup = () => !L.pintuBuka;

// Pelat belum diinjak yang sudah bisa dicapai salah satu pemain (gerbang sebelumnya terbuka). null = tidak ada.
function pelatTerjangkau() {
  if (!L.pelat || L.pintuBuka) return null;
  const o = L.pelat.find(q => !q.injak);
  if (!o) return null;
  const kunci = L.zona.map(z => z.status[0]).join('') + (L.arenaTutup ? 'k' : '');
  if (!L.pelatJarak || L.pelatJarak.kunci !== kunci || L.pelatJarak.o !== o) L.pelatJarak = { kunci, o, peta: petaJarak(o.tx, o.ty) };
  const pj = L.pelatJarak.peta;
  return tim.some(p => !p.tumbang && pj[Math.floor(p.x / T) + Math.floor(p.y / T) * L.w] >= 0) ? o : null;
}

function updateGua(dt) {
  if (!L.pelat) return;
  for (const o of L.pelat) if (!o.injak && tim.some(p => !p.tumbang && Math.hypot(p.x - o.x, p.y - o.y) < R_PELAT + p.r * 0.5)) injakPelat(o);
  if (!L.pintuBuka && !L.tipsPelat && L.zonaAktif < 0 && pelatTerjangkau()) {
    L.tipsPelat = true;
    pasangBanner(L.benteng ? 'Tarik tuas untuk membuka pintu besi!' : 'Injak pelat batu untuk membuka pintu kristal!', 3);
  }
  // catatan lama di meja penelitian: adegan sekali per level, hanya saat tidak ada pertarungan
  if (L.catatan === 'ada' && G.mode === 'main' && L.zonaAktif < 0 && !G.menangT && !G.kalahT &&
      (!L.tester || L.tester.putarCerita) && tim.some(p => !p.tumbang && jarak(p, L.meja) < JARAK_MEJA)) {
    L.catatan = 'diambil';
    mulaiCerita(CERITA.catatan && CERITA.catatan[L.idx + 1], null);
  }
}

function injakPelat(o) {
  o.injak = true;
  Snd.main('pilih');
  for (let i = 0; i < 10; i++) partikel.push(percikan(o.x, o.y, '#9ff0ff', 90));
  if (L.pelat.every(q => q.injak)) bukaPintuKristal();
}
function bukaPintuKristal() {
  if (L.pintuBuka) return;
  L.pintuBuka = true;
  L.wilayahTempur = null; L.pelatJarak = null; // batas tempur & jalan bot dihitung ulang
  for (const g of L.pintu) for (let i = 0; i < 10; i++) {
    const s = Math.random() * TAU, v = rnd(60, 180);
    partikel.push({ x: (g.x + 0.5) * T, y: (g.y + 0.5) * T, vx: Math.cos(s) * v, vy: Math.sin(s) * v - 80, g: 300, t: 0, tMax: rnd(0.6, 1.1), uk: rnd(4, 7), jenis: 'kotak', putar: rnd(0, 6), warna: acak(['#9ff0ff', '#d6b8ff', '#e8fbff']) });
  }
  G.goyang = Math.max(G.goyang || 0, 0.25);
  pasangBanner(L.benteng ? 'Pintu besi terbuka!' : 'Pintu kristal terbuka!', 1.8);
  Snd.main('buka');
}

// Proyektil yang membentur kristal (petak kena, f = fraksi kontak) memantul: komponen kecepatan yang menembus
// sisi petak dibalik. Sudut tepat = keduanya. false = tidak memantul (habis jatah / mulai di dalam kristal).
function pantulKristal(b, awal, f, kena) {
  const n = b.pantulKristal || 0;
  if (n >= PANTUL_KRISTAL_MAKS || !(f > 0)) return false;
  const px = lerp(awal.x, b.x, f), py = lerp(awal.y, b.y, f);
  const x0 = kena.x * T, y0 = kena.y * T;
  const sx = Math.min(Math.abs(px - x0), Math.abs(px - x0 - T)), sy = Math.min(Math.abs(py - y0), Math.abs(py - y0 - T));
  if (sx <= sy + 0.05) b.vx = -b.vx;
  if (sy <= sx + 0.05) b.vy = -b.vy;
  const v = Math.hypot(b.vx, b.vy) || 1;
  b.x = px + b.vx / v * 0.5; b.y = py + b.vy / v * 0.5;
  b.pantulKristal = n + 1; b.pangkal = null;
  for (let i = 0; i < 4; i++) partikel.push(percikan(px, py, acak(['#c8f6ff', '#ffd6f6', '#ffffff']), 70));
  return true;
}

// ---------- gambar statis (sekali per level, dari gambarDasarPeta) ----------
function gambarBatuGua(g, x, y, r) {
  const cx = (x + 0.5) * T + (r() - 0.5) * 6, cy = (y + 0.5) * T + (r() - 0.5) * 6;
  const w = r() < 0.5 ? ['#433b5c', '#554c72'] : ['#3b3452', '#4b4365'];
  g.fillStyle = 'rgba(15,10,30,0.25)'; g.beginPath(); g.ellipse(cx, cy + 14, 17, 6, 0, 0, TAU); g.fill();
  g.fillStyle = w[0]; g.beginPath(); g.arc(cx, cy - 1, 20, 0, TAU); g.fill();
  g.fillStyle = w[1]; g.beginPath(); g.arc(cx - 5, cy - 7, 12, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.arc(cx - 8, cy - 10, 5, 0, TAU); g.fill();
  // kristal kecil tumbuh di dinding yang menghadap lantai
  if (petak(x, y + 1) !== '#' && r() < 0.3) {
    const warna = [['#7fe3ff', '#d6f8ff'], ['#f3a3ea', '#ffe0f8'], ['#b6a2ff', '#ece4ff']][Math.floor(r() * 3)];
    for (const [dx, h, a] of [[-5, 11, -0.35], [2, 15, 0.05], [8, 9, 0.4]]) {
      const bx = cx + dx, by = cy + 14;
      g.save(); g.translate(bx, by); g.rotate(a);
      g.fillStyle = warna[0]; g.beginPath(); g.moveTo(-3, 0); g.lineTo(-3, -h + 3); g.lineTo(0, -h); g.lineTo(3, -h + 3); g.lineTo(3, 0); g.closePath(); g.fill();
      g.fillStyle = warna[1]; g.fillRect(-2.5, -h + 3, 2, h - 4);
      g.restore();
    }
  }
}
const WARNA_KRISTAL = [['#6fdcf5', '#d4f9ff', '#2a86aa'], ['#ef94e0', '#ffdcf6', '#9a3f92'], ['#a28ff2', '#e6dcff', '#5440a0']];
function gambarKristalPetak(g, x, y, r) {
  const px = x * T, py = y * T, w = WARNA_KRISTAL[Math.floor(r() * WARNA_KRISTAL.length)];
  g.fillStyle = 'rgba(20,10,40,0.3)'; g.beginPath(); g.ellipse(px + 16, py + 28, 15, 5, 0, 0, TAU); g.fill();
  for (const [dx, h, lb, a] of [[-8, 22, 6, -0.35], [9, 19, 6, 0.32], [0, 32, 8, 0]]) {
    g.save(); g.translate(px + 16 + dx, py + 28); g.rotate(a);
    g.fillStyle = w[0]; g.strokeStyle = w[2]; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(-lb, 0); g.lineTo(-lb, -h + lb); g.lineTo(0, -h); g.lineTo(lb, -h + lb); g.lineTo(lb, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = w[1]; g.beginPath(); g.moveTo(-lb + 1.5, -1); g.lineTo(-lb + 1.5, -h + lb); g.lineTo(0, -h + 2); g.lineTo(0, -1); g.closePath(); g.fill();
    g.restore();
  }
}
function gambarMejaPetak(g, x, y, tanpaKertas) {
  const px = x * T, py = y * T;
  g.fillStyle = 'rgba(20,10,40,0.3)'; g.beginPath(); g.ellipse(px + 16, py + 29, 20, 5, 0, 0, TAU); g.fill();
  g.fillStyle = '#6a4426'; g.fillRect(px + 1, py + 14, 4, 15); g.fillRect(px + 27, py + 14, 4, 15); // kaki
  g.fillStyle = '#8a5a35'; g.fillRect(px - 4, py + 8, 40, 9); // papan
  g.fillStyle = '#a8744a'; g.fillRect(px - 4, py + 8, 40, 3);
  if (tanpaKertas) return; // benteng: peta di atas meja digambar dinamis (benteng.js)
  // lembar sketsa: titik-titik tugu dihubungkan garis
  g.fillStyle = '#f1e2bd'; g.save(); g.translate(px + 10, py + 5); g.rotate(-0.12); g.fillRect(-9, -6, 18, 12);
  g.strokeStyle = '#7a5a3a'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-6, -3); g.lineTo(0, 0); g.lineTo(6, -3); g.moveTo(0, 0); g.lineTo(-4, 4); g.moveTo(0, 0); g.lineTo(5, 4); g.stroke();
  g.fillStyle = '#7a5a3a'; for (const [a, b] of [[-6, -3], [0, 0], [6, -3], [-4, 4], [5, 4]]) { g.beginPath(); g.arc(a, b, 1.2, 0, TAU); g.fill(); }
  g.restore();
  // buku tua & botol tinta
  g.fillStyle = '#5a3a6a'; g.fillRect(px + 20, py + 1, 11, 8); g.fillStyle = '#e8dcc0'; g.fillRect(px + 21, py + 2, 9, 2);
  g.fillStyle = '#2a3550'; g.beginPath(); g.arc(px + 27, py + 0, 2.5, 0, TAU); g.fill();
}

// ---------- gambar dinamis (tiap frame, gambarDunia) ----------
function gambarGua(wkt) {
  if (!L.pelat) return;
  // kilau kristal
  for (const k of L.kristal) {
    const f = Math.sin(wkt * 1.7 + k.x * 2.1 + k.y * 1.3);
    if (f > 0.75) gambarBintang(k.x * T + 16 + Math.sin(k.x) * 5, k.y * T + 4 + Math.cos(k.y) * 4, 2 + (f - 0.75) * 10, 'rgba(255,255,255,0.9)');
  }
  // pelat tekan
  for (const o of L.pelat) {
    if (L.benteng) { gambarTuasPintu(o); continue; } // benteng.js
    const d = o.injak ? 0 : 3;
    ctx.fillStyle = '#5a5272'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 3, 13, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = o.injak ? '#7d76a0' : '#9a92bd'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 3 - d, 12, 8, 0, 0, TAU); ctx.fill();
    const a = o.injak ? 0.9 : 0.45 + 0.4 * Math.sin(wkt * 4);
    ctx.strokeStyle = 'rgba(160,240,255,' + a + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(o.x - 5, o.y + 3 - d); ctx.lineTo(o.x, o.y - 2 - d); ctx.lineTo(o.x + 5, o.y + 3 - d); ctx.lineTo(o.x, o.y + 8 - d); ctx.closePath(); ctx.stroke();
  }
  // panah ke pelat selama pintu tertutup dan pelat bisa dicapai
  const tuju = L.zonaAktif < 0 ? pelatTerjangkau() : null;
  if (tuju) {
    const b = Math.sin(wkt * 6) * 5, x = tuju.x, y = tuju.y - 30 + b;
    ctx.fillStyle = 'rgba(255,240,120,0.95)'; ctx.strokeStyle = 'rgba(90,70,0,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x + 12, y); ctx.lineTo(x + 5, y); ctx.lineTo(x + 5, y - 12); ctx.lineTo(x - 5, y - 12); ctx.lineTo(x - 5, y); ctx.lineTo(x - 12, y); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  // pintu kristal tertutup: dinding kristal bening yang berkilau
  if (!L.pintuBuka) for (const p of L.pintu) {
    if (L.benteng) { gambarPintuBesi(p); continue; } // benteng.js
    const x = p.x * T, y = p.y * T, kilau = 0.5 + 0.3 * Math.sin(wkt * 3 + p.y);
    ctx.fillStyle = 'rgba(150,225,255,0.55)'; ctx.fillRect(x + 4, y - 4, T - 8, T + 4);
    ctx.strokeStyle = 'rgba(40,110,160,0.9)'; ctx.lineWidth = 2; ctx.strokeRect(x + 4, y - 4, T - 8, T + 4);
    ctx.fillStyle = 'rgba(255,255,255,' + kilau + ')'; ctx.beginPath(); ctx.moveTo(x + 8, y + 24); ctx.lineTo(x + 14, y - 2); ctx.lineTo(x + 17, y - 2); ctx.lineTo(x + 11, y + 24); ctx.closePath(); ctx.fill();
  }
  // celah di dinding di atas meja + ujung kertas yang tersangkut (sampai Lendi mengambilnya). Meja di rawa tanpa celah
  // (kristal dalam dudukan digambar rawa.js; sketsa di tempat pengamatan salju.js).
  if (L.meja && !(L.def.gaya && (L.def.gaya.rawa || L.def.gaya.salju || L.def.gaya.benteng))) {
    const cx = L.meja.x, cy = L.meja.ty * T - 4;
    ctx.strokeStyle = '#1a1428'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - 2, cy - 24); ctx.lineTo(cx + 3, cy - 14); ctx.lineTo(cx - 1, cy - 6); ctx.lineTo(cx + 2, cy + 2); ctx.stroke();
    const q = L.lendi, tampil = L.catatan === 'ada' || (q && q.celah && wkt - q.celah.mulai < 1.3);
    if (tampil) {
      ctx.fillStyle = '#f1e2bd'; ctx.save(); ctx.translate(cx + 2, cy - 10); ctx.rotate(0.5); ctx.fillRect(-3, -5, 8, 10); ctx.restore();
      if (Math.sin(wkt * 5) > 0.3) gambarBintang(cx + 8, cy - 16, 3, '#fff8d0');
    }
  }
}

// Lendi menyusup ke celah (aksi naskah lendiCelah): melompat ke celah, memipih masuk, lalu keluar membawa kertas.
// Jam gambar (wkt), supaya tetap bergerak selama dialog (dunia berhenti).
function lendiKeCelah() {
  const q = L.lendi;
  if (!q || !L.meja) return;
  const t = titikBebasDekat(L.meja.x + T, L.meja.y + T * 0.6, q.r);
  q.celah = { mulai: performance.now() / 1000, x0: q.x, y0: q.y, cx: L.meja.x, cy: L.meja.ty * T - 10 };
  q.x = t.x; q.y = t.y; q.loncat = null; q.botJalan = null; q.macetT = 0;
}
// Gambar Lendi selama animasi celah. true = sudah digambar di sini.
function gambarLendiCelah(q, wkt) {
  const c = q.celah;
  if (!c) return false;
  const k = wkt - c.mulai;
  if (k >= 4) { q.celah = null; return false; }
  let x = q.x, y = q.y + 9, sx = 0.3, sy = 0.3, a = 1, kertas = false;
  if (k < 0.6) { // melompat dari tempat semula ke bawah celah
    const f = k / 0.6; x = lerp(c.x0, c.cx, f); y = lerp(c.y0, c.cy + 18, f) + 9 - Math.sin(f * Math.PI) * 40;
  } else if (k < 1.1) { // memipih & menyusup ke atas
    const f = (k - 0.6) / 0.5; x = c.cx; y = c.cy + 18 - f * 14 + 9; sx = 0.3 * (1 - f * 0.7); sy = 0.3 * (1 + f * 0.3); a = 1 - f;
  } else if (k < 1.9) { a = 0; // di dalam celah
  } else if (k < 2.4) { // keluar membawa kertas
    const f = (k - 1.9) / 0.5; x = c.cx; y = c.cy + 4 + f * 14 + 9; sx = 0.3 * (0.3 + f * 0.7); sy = 0.3 * (1.3 - f * 0.3); a = f; kertas = true;
  } else { // melompat turun ke samping meja sambil mengangkat kertas
    const f = Math.min(1, (k - 2.4) / 0.5); x = lerp(c.cx, q.x, f); y = lerp(c.cy + 18, q.y, f) + 9 - Math.sin(f * Math.PI) * 26; kertas = k < 3.6;
  }
  if (a <= 0) return true;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(sx, sy);
  potretLendi(q.wajah || 'senang', wkt);
  ctx.restore();
  if (kertas) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#f1e2bd'; ctx.translate(x + 2, y - 26); ctx.rotate(-0.2 + Math.sin(wkt * 8) * 0.15); ctx.fillRect(-6, -5, 12, 10); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.8; ctx.strokeRect(-6, -5, 12, 10); ctx.restore(); }
  ctx.globalAlpha = 1;
  return true;
}
// Lendi melompat ke balik cermin yang retak dan kembali membawa lembar sketsa (aksi naskah lendiSketsa).
function lendiKeCermin() {
  const q = L.lendi, b = L.bosMurni;
  if (!q || !b) return;
  q.celah = { mulai: performance.now() / 1000 - 0.0, x0: q.x, y0: q.y, cx: b.x, cy: b.y - 6 };
}
