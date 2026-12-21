'use strict';
// =====================================================================
// kelabu.js — mekanik Benteng Kelabu (Level 10).
//   a  pusaran Kabut : bisa dilalui. Pahlawan & musuh biasa dalam PUSARAN.r ditarik pelan ke intinya; inti melukai pahlawan
//                      sedikit. Kabut buyar (L.kabutBuyar) setelah tugu kesepuluh menyala.
//   X  segel         : segel Sang Pemudar (L.segel) di tengah arena. LEVEL.jebakanGerbang = tugu tanpa bos penjaga: setelah
//                      upgrade terakhir, rangkaianJebakan (dipanggil mulaiTugu) memutar kemenangan palsu → ritual Kirana di
//                      istana → aliran dibajak di Tugu Gerbang (peta diperbesar) → segel retak & pecah → Sang Pemudar
//                      menyemburkan Kabut (PEMUDAR_BERAKSI) → Kabut merambat lewat jalur tugu (peta) → montase Penjaga →
//                      Sang Pemudar dilawan. Sesudah kalah: Kabut surut (peta 'pulih') → Arka datang disorot (ARKA_DATANG)
//                      → dialog → Arka pergi disorot (ARKA_PERGI) → "Kejar dia!" (adeganArkaLv10, usul pemilik 19-12-2026).
//   Sang Pemudar     : fase 1 memanggil bayangan Penjaga (panggilBayanganPenjaga), 66% arena memudar + gelombang Kabut,
//                      33% Jantung Kabut: kebal sampai keempat titik penjuru (LEVEL.titikPenjuru) dinyalakan (berdiri di
//                      dekatnya JANTUNG.tahan dtk; bisa solo, tanpa batas waktu), lalu jantungnya terbuka (rentan ×MACET).
//                      Bot: botJantung.
//   e / d / O / m    : tangga (padat sampai L.tanggaBuka), lantai ruang penelitian, portal (padat), meja (gua.js).
//                      Setelah adegan bos: bukaRuangBawah → tim menuruni tangga → meja (catatan[10]) → portal (portal[10])
//                      → selesaiLevel. Bot tanpa manusia diarahkan tujuanRuang (main.js tujuanTim).
//   Arka             : sosok di dunia selama adegan bos[10] (L.arka, AKSI_KELABU), lalu pergi ke tangga.
// =====================================================================

const PUSARAN = { r: 2.4 * T, tarik: 46, inti: 0.6 * T, luka: 2, jedaLuka: 0.5 };
const JANTUNG = { r: 0.95 * T, tahan: 1.2 };
const PEMUDAR = { jedaPanggil: 11 };
const RUANG = { portal: 3.6 * T }; // radius pemicu adegan portal; bot berhenti ±60 px dari tujuanRuang, jadi harus muat
const WARNA_PENJAGA = { tirta: '#5fc8ff', senja: '#ff9a3c', himawan: '#e6f6ff', fajar: '#ffd84a' };
const NAMA_BAYANGAN = { bayanganTirta: 'Tirta', bayanganSenja: 'Senja', bayanganHimawan: 'Himawan', bayanganFajar: 'Fajar' };

function siapkanKelabu() {
  L.kelabu = !!(L.def.gaya && L.def.gaya.kelabu);
  L.pusaran = []; L.tangga = []; L.portal = null; L.tanggaBuka = false; L.tipsPusaran = false;
  L.segel = null; L.jantung = null; L.arenaPudar = false; L.kabutBuyar = 0; L.musikPaksa = undefined;
  L.arka = null; L.lingkaranSihir = null; L.ruang = null; L.tuguRedup = false; L.alirSegel = 0;
  // pusaran juga dipakai Dimensi Perbatasan (Lv11, tarikan energi), jadi dipindai di semua level
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.peta[y][x] === 'a') L.pusaran.push({ x: (x + 0.5) * T, y: (y + 0.5) * T, lukaT: 0 });
  if (!L.kelabu) return;
  let px = 0, py = 0, pn = 0;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const c = L.peta[y][x];
    if (c === 'e') L.tangga.push({ x, y });
    if (c === 'O') { px += x; py += y; pn++; }
  }
  if (pn) L.portal = { x: (px / pn + 0.5) * T, y: (py / pn + 0.5) * T };
  if (L.def.jebakanGerbang && L.bosXY) L.segel = { x: L.bosXY.x, y: L.bosXY.y, retak: 0, pecah: false };
  if (L.def.jebakanGerbang && L.meja) L.catatan = 'terkunci'; // meja di ruang bawah: baru setelah tangga terbuka
}

function updateKelabu(dt) {
  updatePusaran(dt); // Lv10 & Lv11
  if (!L.kelabu) return;
  if (L.kabutBuyar > 0) L.kabutBuyar = Math.min(1, L.kabutBuyar + dt * 0.8);
  updateJantung(dt);
  updateRuang();
}

// ---------- pusaran Kabut ----------
function updatePusaran(dt) {
  if (L.kabutBuyar || !L.pusaran.length) return;
  const hidup = tim.filter(p => !p.tumbang);
  for (const q of L.pusaran) {
    for (const o of hidup.concat(musuh.filter(e => e.hidup && !(e.muncul > 0) && !e.d.bos && !e.d.tetap && !e.d.terbang))) {
      const dx = q.x - o.x, dy = q.y - o.y, d = Math.hypot(dx, dy);
      if (d > PUSARAN.r || d < 3) continue;
      const k = PUSARAN.tarik * (0.4 + 0.6 * (1 - d / PUSARAN.r)) * dt;
      gerakkan(o, dx / d * k, dy / d * k);
      if (!L.tipsPusaran && o.slot != null && !o.bot) { L.tipsPusaran = true; pasangBanner(L.perbatasan ? 'Tarikan energi! Jangan terseret ke intinya' : 'Pusaran Kabut! Jangan terseret ke intinya', 2.4); }
    }
    q.lukaT -= dt;
    if (q.lukaT > 0) continue;
    q.lukaT = PUSARAN.jedaLuka;
    for (const p of hidup) if (jarak(p, q) < PUSARAN.inti) lukaiPemain(p, PUSARAN.luka, q.x, q.y, 0, L.pengaliKerusakanTim, {});
  }
}

// ---------- Sang Pemudar ----------
// Fase 1: bayangan Penjaga bergiliran (Tirta → Senja → Himawan → Fajar), paling banyak 1 (tim ≥3: 2) sekaligus.
function panggilBayanganPenjaga(e) {
  const batas = tim.length >= 3 ? 2 : 1;
  if (musuh.filter(q => q.hidup && q.d.tiru).length >= batas) return false;
  const urut = ['bayanganTirta', 'bayanganSenja', 'bayanganHimawan', 'bayanganFajar'];
  e.bayangN = (e.bayangN || 0) + 1;
  const jenis = urut[(e.bayangN - 1) % urut.length], s = rnd(0, TAU);
  const q = titikBebasDekat(e.x + Math.cos(s) * (e.r + 50), e.y + Math.sin(s) * (e.r + 40), MUSUH[jenis].r);
  musuh.push(buatMusuh(jenis, q.x, q.y, L.pengaliNyawa));
  for (let i = 0; i < 12; i++) partikel.push(percikan(q.x, q.y, '#8a84a0', 110));
  if (!L.tester?.arenaDummy) pasangBanner('Bayangan ' + NAMA_BAYANGAN[jenis] + '!', 1.8);
  Snd.main('tanda');
  return true;
}
// Fase 3: Jantung Kabut. Pemudar kembali ke segel dan kebal; empat titik penjuru menunggu dinyalakan.
function mulaiJantung(e) {
  const pusat = L.bosXY || { x: e.x, y: e.y };
  for (let i = 0; i < 16; i++) partikel.push(percikan(e.x, e.y, '#8a84a0', 140));
  e.x = pusat.x; e.y = pusat.y; e.kebal = true; e.jantung = 'tutup';
  if (e.aksi) batalkanAksiMusuh(e);
  const daftar = L.def.titikPenjuru || [[-4, 0, 'senja'], [4, 0, 'fajar'], [0, -4, 'himawan'], [0, 4, 'tirta']].map(([dx, dy, p]) => [pusat.x / T - 0.5 + dx, pusat.y / T - 0.5 + dy, p]);
  L.jantung = { e, titik: daftar.map(([x, y, p]) => ({ x: (x + 0.5) * T, y: (y + 0.5) * T, penjaga: p, isi: 0, nyala: false })) };
  G.goyang = Math.max(G.goyang || 0, 0.4);
  if (!L.tester?.arenaDummy) pasangBanner('Jantung Kabut! Nyalakan keempat titik penjuru', 3);
  Snd.main('raung');
}
const jantungTitikSisa = () => L.jantung ? L.jantung.titik.filter(t => !t.nyala) : [];
function updateJantung(dt) {
  const j = L.jantung;
  if (!j) return;
  if (!musuh.includes(j.e) || !j.e.hidup) { L.jantung = null; return; } // bos kalah / tim tumbang & arena diulang
  if (j.e.jantung !== 'tutup') return;
  const hidup = tim.filter(p => !p.tumbang);
  for (const t of j.titik) {
    if (t.nyala) continue;
    const ada = hidup.some(p => Math.hypot(p.x - t.x, p.y - t.y) < JANTUNG.r + p.r * 0.5);
    t.isi = ada ? t.isi + dt / JANTUNG.tahan : Math.max(0, t.isi - dt * 0.5);
    if (t.isi < 1) continue;
    t.nyala = true; t.isi = 1;
    for (let i = 0; i < 12; i++) partikel.push(percikan(t.x, t.y, WARNA_PENJAGA[t.penjaga], 120));
    efek.push({ jenis: 'sinarPenjuru', x: t.x, y: t.y, e: j.e, warna: WARNA_PENJAGA[t.penjaga], t: 0, tMax: 0.7 });
    Snd.main('bangkit');
  }
  if (j.titik.every(t => t.nyala)) jantungTerbuka(j.e);
}
function jantungTerbuka(e) {
  e.kebal = false; e.jantung = 'buka'; e.macet = true; // rentan ×MACET.pengali sampai kalah (entitas.js lukaiMusuh)
  G.goyang = Math.max(G.goyang || 0, 0.5); G.kilat = 0.2; Snd.main('dentum');
  for (let i = 0; i < 20; i++) partikel.push({ x: e.x + rnd(-20, 20), y: e.y - rnd(10, 40), vx: rnd(-160, 160), vy: rnd(-170, -20), g: 260, t: 0, tMax: rnd(0.5, 0.9), uk: rnd(3, 5), warna: acak(['#c9a8ff', '#ffffff', '#8a84a0']), jenis: 'kotak', putar: rnd(0, 6) });
  if (!L.tester?.arenaDummy) pasangBanner('Jantung Kabut terbuka! Serang sekarang!', 2.4);
}
// Bot: menuju titik penjuru yang belum menyala dan terdekat (berbagi tugas lewat urutan slot di antara bot).
function botJantung(p) {
  const sisa = jantungTitikSisa();
  if (!sisa.length || !L.jantung || L.jantung.e.jantung !== 'tutup') return null;
  const bot = tim.filter(q => q.bot && !q.tumbang), i = Math.max(0, bot.indexOf(p));
  const urut = [...sisa].sort((a, b) => jarak(p, a) - jarak(p, b));
  const t = urut[i % urut.length];
  return { x: t.x, y: t.y };
}

// ---------- rangkaian jebakan (mulaiTugu, tugu.js) ----------
// Langkah setelah tugu menyala, sebelum Sang Pemudar bangun. Hanya pertama kali; setelah tumbang langsung bangun.
function rangkaianJebakan() {
  const n = L.idx + 1;
  return [
    next => { L.kabutBuyar = 0.01; L.musikPaksa = 'tenang'; mulaiCerita(CERITA.menang && CERITA.menang[n], next); },
    sinema(RITUAL_GERBANG()),
    sinema(ALIRAN_BELOK()),
    sinema(SEGEL_RETAK()),
    next => { L.musikPaksa = undefined; mulaiCerita(CERITA.jebakan && CERITA.jebakan[n], next); },
    next => { if (!L.bosTidur) AKSI_KELABU.segelPecah(); L.alirSegel = 0; next(); },
    sinema(PEMUDAR_BERAKSI()),
    sinema(KABUT_MERAMBAT()),
    next => mulaiCerita(CERITA.pertahanan && CERITA.pertahanan[n], next),
  ];
}
// Sesudah Sang Pemudar kalah (main.js, Lv10 bukan tester): Kabut surut, Arka datang disorot, dialog, Arka pergi disorot,
// lalu perintah Ratu; sesudahnya tangga ke ruang penelitian terbuka.
function adeganArkaLv10() {
  const n = L.idx + 1;
  urutan([
    next => mulaiCerita(CERITA.bos[n], next),
    sinema(ARKA_DATANG()),
    next => mulaiCerita(CERITA.arkaDatang && CERITA.arkaDatang[n], next),
    sinema(ARKA_PERGI()),
    next => mulaiCerita(CERITA.arkaPergi && CERITA.arkaPergi[n], next),
  ], bukaRuangBawah);
}
// fake adegan untuk menggambar latar istana di luar mode cerita
const adeganGerbang = (gerbang, t) => ({ baris: [{ gerbang, teks: '' }], i: 0, tBaris: t, tLatar: t, tGambar: t });
function teksJudulSinema(teks, f) {
  ctx.globalAlpha = clamp(f * 3, 0, 1) * clamp((1 - f) * 4, 0, 1);
  ctx.font = 'bold ' + Math.round(clamp(H * 0.045, 13, 22)) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  teksTepi(teks, W / 2, 10, '#fff8e0', 'rgba(40,30,20,0.85)', 4);
  ctx.globalAlpha = 1;
}
// Kirana memulai ritual di halaman istana (Gerbang terbuka perlahan), lalu peta: energi kesepuluh tugu mengalir lewat
// Tugu Gerbang menuju istana.
const RITUAL_GERBANG = () => ({
  lama: 5.4,
  mulai() { G.fokus = null; Snd.main('tandaNaik'); },
  layar(k) {
    const t = k * this.lama;
    if (t < 2.6) {
      gambarLatarIstana(adeganGerbang('membuka', t));
      const a = areaPanggung(), s = clamp(a.h / 300, 0.6, 1.6);
      ctx.save(); ctx.translate(W / 2 - 110 * s, a.y0 + a.h * 0.72 + 4); ctx.scale(s * 0.62, s * 0.62);
      TOKOH.ratu.gambar('senang', t); ctx.restore();
      teksJudulSinema('Halaman istana', t / 2.6);
    } else {
      gambarLayarPeta('istana', t - 2.6);
      teksJudulSinema('Peta Arunika', (t - 2.6) / 2.8);
    }
  },
});
// Musik berhenti. Peta diperbesar ke Tugu Gerbang: simbol asing mencengkeram tugu, aliran ke istana dibajak menuju segel;
// lalu peta mengecil lagi dan cahaya Gerbang istana padam.
const BELOK = { peta: 4.6, dekat: 1.0, jauh: 3.8, z: 2.3 };
const ALIRAN_BELOK = () => ({
  lama: 7.0,
  mulai() { L.musikPaksa = null; Snd.main('raung'); },
  tiap(k) {
    const t = k * this.lama;
    if (t >= 1.1 && !this.cengkeram) { this.cengkeram = true; Snd.main('kristal'); }
    if (t >= BELOK.peta + GERBANG_TUTUP.padam && !this.padam) { this.padam = true; Snd.main('gerbangTutup'); }
  },
  layar(k) {
    const t = k * this.lama;
    if (t < BELOK.peta) {
      const masuk = clamp(t / BELOK.dekat, 0, 1), keluar = clamp((t - BELOK.jauh) / (BELOK.peta - BELOK.jauh), 0, 1);
      const m = masuk * masuk * (3 - 2 * masuk) * (1 - keluar * keluar * (3 - 2 * keluar));
      const G0 = LOKASI_PETA[9];
      gambarLayarPeta('belok', t, { x: (G0.x + SEGEL_PETA.x) / 2, y: (G0.y + SEGEL_PETA.y) / 2, z: 1 + (BELOK.z - 1) * m });
    } else gambarLatarIstana(adeganGerbang('menutup', t - BELOK.peta));
  },
});
// Segel sudah pecah: Sang Pemudar meraung dan menyemburkan gelombang Kabut yang mendorong para pahlawan menjauh.
const PEMUDAR_BERAKSI = () => ({
  lama: 3.2,
  mulai() {
    const s = L.segel || L.bosXY;
    G.fokus = { x: s.x, y: s.y - 10, z: cam.z * 1.12 };
    Snd.main('raung');
  },
  tiap(k, dt) {
    const s = L.segel || L.bosXY, t = k * this.lama;
    if (t >= 0.9 && !this.sembur) {
      this.sembur = performance.now() / 1000; G.goyang = Math.max(G.goyang || 0, 0.7); G.kilat = 0.2;
      Snd.main('dentum'); Snd.main('sembur');
    }
    if (!this.sembur) return;
    const r = (t - 0.9) / 1.2 * 9 * T; // muka gelombang
    for (const p of tim) {
      if (p.tumbang) continue;
      const dx = p.x - s.x, dy = p.y - s.y, d = Math.hypot(dx, dy) || 1;
      p.dorongKabut = p.dorongKabut || 0;
      if (d < r && p.dorongKabut < 70) { const v = Math.min(70 - p.dorongKabut, 260 * dt); p.dorongKabut += v; gerakPaksa(p, dx / d * v, dy / d * v); }
    }
    if (Math.random() < 0.6) partikel.push({ x: s.x + rnd(-20, 20), y: s.y - rnd(0, 30), vx: rnd(-200, 200), vy: rnd(-160, 60), t: 0, tMax: rnd(0.7, 1.2), uk: rnd(7, 12), warna: 'rgba(120,114,140,0.6)' });
  },
  dunia(k, wkt) {
    if (!this.sembur) return;
    const s = L.segel || L.bosXY, u = clamp((wkt - this.sembur) / 1.4, 0, 1), r = 20 + u * 9 * T;
    ctx.globalAlpha = (1 - u) * 0.45; ctx.fillStyle = '#4a4660'; ctx.beginPath(); ctx.ellipse(s.x, s.y, r, r * 0.72, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1 - u; ctx.strokeStyle = '#a8a2c0'; ctx.lineWidth = 14 * (1 - u) + 3; ctx.beginPath(); ctx.ellipse(s.x, s.y, r, r * 0.72, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 12; i++) { // gumpalan Kabut di muka gelombang
      const a = i / 12 * TAU + wkt * 0.4;
      ctx.fillStyle = 'rgba(160,154,180,' + 0.5 * (1 - u) + ')'; ctx.beginPath(); ctx.ellipse(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r * 0.72, 26, 12, a, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  selesai() { G.fokus = null; for (const p of tim) p.dorongKabut = 0; },
});
// Peta: dari Benteng Kelabu, Kabut merambat lewat jalur energi menuju setiap tugu (peta diperbesar lalu mengecil).
const KABUT_MERAMBAT = () => ({
  lama: 4.6,
  mulai() { Snd.main('sembur'); },
  tiap(k) { if (k * this.lama > 1.6 && !this.tanda) { this.tanda = true; Snd.main('tanda'); } },
  layar(k) {
    const t = k * this.lama, f = clamp(t / 1.4, 0, 1), G0 = LOKASI_PETA[9];
    gambarLayarPeta('rambat', t, { x: G0.x, y: G0.y, z: 1 + 1.2 * (1 - f * f * (3 - 2 * f)) });
    teksJudulSinema('Peta Arunika', t / this.lama);
  },
});
// Sang Pemudar sudah kalah dan Kabut berhenti: lingkaran sihir menyala, Arka muncul; kamera menyorotnya.
const ARKA_DATANG = () => ({
  lama: 3.0,
  mulai() { Snd.main('kedip'); },
  tiap(k) {
    if (k >= 0.2 && !this.muncul) {
      this.muncul = true; AKSI_KELABU.arkaMuncul();
      const a = L.arka; if (a) G.fokus = { x: a.x, y: a.y - 14, z: cam.z * 1.3 };
    }
  },
  dunia(k, wkt) { // sorot cahaya dari atas ke Arka
    const a = L.arka; if (!a || k < 0.2) return;
    const f = clamp((k - 0.2) / 0.3, 0, 1);
    const g = ctx.createLinearGradient(a.x, a.y - 160, a.x, a.y + 10);
    g.addColorStop(0, 'rgba(200,180,255,0)'); g.addColorStop(1, 'rgba(200,180,255,' + 0.35 * f + ')');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(a.x - 14, a.y - 160); ctx.lineTo(a.x + 14, a.y - 160); ctx.lineTo(a.x + 34, a.y + 10); ctx.lineTo(a.x - 34, a.y + 10); ctx.closePath(); ctx.fill();
  },
  layar(k) { // sekeliling meredup
    ctx.fillStyle = 'rgba(10,6,20,' + 0.35 * clamp((k - 0.2) / 0.3, 0, 1) * clamp((1 - k) / 0.15, 0, 1) + ')'; ctx.fillRect(0, 0, W, H);
  },
  selesai() { G.fokus = null; },
});
// Arka membuka jalan rahasia dan melangkah ke tangga; kamera mengikutinya sampai ia menghilang.
const ARKA_PERGI = () => ({
  lama: 3.0,
  mulai() { AKSI_KELABU.arkaPergi(); this.z = cam.z * 1.2; },
  tiap() {
    const p = posArka(performance.now() / 1000);
    if (p) G.fokus = { x: p.x, y: p.y - 10, z: this.z };
  },
  selesai() { G.fokus = null; },
});
// Kembali ke benteng: simbol asing di lantai menyerap energi tugu, segel retak.
const SEGEL_RETAK = () => ({
  lama: 2.8,
  mulai() { const s = L.segel; if (s) G.fokus = { x: (s.x + L.tugu.x) / 2, y: s.y - 10, z: cam.z * 1.05 }; L.alirSegel = 0.01; },
  tiap(k, dt) {
    L.alirSegel = k;
    if (L.segel) L.segel.retak = k;
    G.goyang = Math.max(G.goyang || 0, k * 0.25);
    if (k > 0.85 && !this.kilat) { this.kilat = true; G.kilat = 0.2; Snd.main('dentum'); }
  },
});

// ---------- ruang penelitian di bawah benteng ----------
function bukaRuangBawah() {
  L.tanggaBuka = true; L.ruang = 'turun'; L.musikPaksa = undefined;
  G.menangT = 0; // hitung mundur menang berhenti di bawah nol; pemicu meja (gua.js) mensyaratkan !G.menangT
  L.bosMurni = null; L.lingkaranSihir = null;
  if (L.arka) L.arka.hilang = true;
  if (L.catatan === 'terkunci') L.catatan = 'ada';
  for (const q of L.tangga) for (let i = 0; i < 6; i++) partikel.push(percikan((q.x + 0.5) * T, (q.y + 0.5) * T, '#8a84a0', 70));
  pasangBanner('Kejar Arka! Turuni tangga di bawah benteng', 3);
  Snd.main('buka');
}
function updateRuang() {
  if (L.ruang !== 'turun' || !L.portal || G.mode !== 'main') return;
  if (L.catatan === 'ada') return; // adegan meja dulu (gua.js), meja berada di antara tangga dan portal
  if (!tim.some(p => !p.tumbang && jarak(p, L.portal) < RUANG.portal)) return;
  L.ruang = 'selesai';
  mulaiCerita(CERITA.portal && CERITA.portal[L.idx + 1], selesaiLevel);
}
function tujuanRuang() {
  if (!L || L.ruang !== 'turun') return null;
  if (L.catatan === 'ada' && L.meja) return { x: L.meja.x + T, y: L.meja.y + T };
  return L.portal ? { x: L.portal.x + T * 1.2, y: L.portal.y } : null;
}

// ---------- aksi naskah (digabung ke AKSI_CERITA di sinema.js) ----------
const AKSI_KELABU = {
  // segel pecah, Kabut menyembur membentuk Sang Pemudar (boneka yang nanti bangun lewat BANGUN)
  segelPecah() {
    if (!L || !L.segel) return;
    L.segel.pecah = true; L.segel.retak = 1; L.alirSegel = 0;
    if (!L.bosTidur) L.bosTidur = bonekaBos('pemudar', L.segel.x, L.segel.y, 'bangkit');
    L.bosTidur.lahir = performance.now() / 1000;
    for (let i = 0; i < 26; i++) partikel.push({ x: L.segel.x + rnd(-30, 30), y: L.segel.y - rnd(0, 30), vx: rnd(-160, 160), vy: rnd(-200, -30), t: 0, tMax: rnd(0.8, 1.4), uk: rnd(6, 11), warna: 'rgba(120,114,140,0.7)' });
    G.goyang = Math.max(G.goyang || 0, 0.6); G.kilat = 0.25; Snd.main('dentum'); Snd.main('raung');
  },
  // gelombang kelabu menjalar ke tugu kesepuluh: tugu berkedip (selama pertarungan)
  tuguRedup() { if (L) { L.tuguRedup = true; Snd.main('tanda'); } },
  // lingkaran sihir di bawah Sang Pemudar yang lemah, musik terhenti, Arka muncul di tepinya
  arkaMuncul() {
    const b = L && L.bosMurni;
    if (!L || L.arka) return;
    const pusat = b || L.segel || L.tugu;
    L.lingkaranSihir = { x: pusat.x, y: pusat.y, t0: performance.now() / 1000 };
    const q = titikBebasDekat(pusat.x - 3.2 * T, pusat.y + 0.5 * T, 12);
    L.arka = { arka: true, x: q.x, y: q.y, r: 12, hadap: 0, muncul: performance.now() / 1000, tanda: 'kelabu' };
    L.musikPaksa = null;
    for (let i = 0; i < 14; i++) partikel.push(percikan(q.x, q.y - 10, '#9a90c0', 90));
    Snd.main('tink');
  },
  // Kabut dari tubuh Sang Pemudar tersedot ke lingkaran sihir
  serapPemudar() { const b = L && L.bosMurni; if (b) b.serap = performance.now() / 1000; Snd.main('sembur'); },
  // Sang Pemudar buyar seluruhnya; Tanda Arka berubah warna, bayangan raksasa menyatu dengan tubuhnya
  pemudarLenyap() {
    const b = L && L.bosMurni;
    if (b) { b.lenyap = performance.now() / 1000; if (!b.serap) b.serap = b.lenyap; }
    if (L && L.arka) { L.arka.tanda = 'gelap'; L.arka.berubah = performance.now() / 1000; }
    G.goyang = Math.max(G.goyang || 0, 0.4); Snd.main('raung');
  },
  // Arka membuka jalan rahasia ke bawah benteng dan melangkah masuk dengan tenang
  arkaPergi() {
    if (!L) return;
    L.tanggaBuka = true;
    if (L.arka && !L.arka.pergi) {
      const q = L.tangga.length ? { x: (L.tangga.reduce((s, t) => s + t.x, 0) / L.tangga.length + 0.5) * T, y: (L.tangga[0].y + 0.5) * T } : { x: L.arka.x, y: L.arka.y + 80 };
      L.arka.pergi = { t0: performance.now() / 1000, dari: { x: L.arka.x, y: L.arka.y }, ke: q };
    }
    Snd.main('buka');
  },
  // Lendi membongkar tas: buku, barang kecil, lalu kristal (ruang penelitian)
  lendiBongkar() {
    const q = L && L.lendi;
    if (!q) return;
    for (const w of ['#c98a4a', '#e8d8b0', '#8fd0ff', '#ff8fb8', '#ffe28c', '#9a6430']) partikel.push({ x: q.x, y: q.y - 12, vx: rnd(-70, 70), vy: rnd(-160, -90), g: 320, t: 0, tMax: 0.9, uk: 5, warna: w, jenis: 'kotak', putar: rnd(0, 6) });
    q.kristal = true; q.wajah = 'senang';
    Snd.main('pop');
  },
};
// posisi Arka saat ini (berjalan ke tangga memakai jam gambar, jadi tetap jalan selama dialog)
function posArka(wkt) {
  const a = L && L.arka;
  if (!a) return null;
  if (!a.pergi) return { x: a.x, y: a.y, alfa: clamp((wkt - a.muncul) / 0.8, 0, 1) };
  const f = clamp((wkt - a.pergi.t0) / 2.6, 0, 1);
  return { x: lerp(a.pergi.dari.x, a.pergi.ke.x, f), y: lerp(a.pergi.dari.y, a.pergi.ke.y, f), alfa: f > 0.85 ? (1 - f) / 0.15 : 1, jalan: f < 1 };
}

// ---------- gambar petak dasar (dunia.js gambarDasarPeta, gaya.kelabu) ----------
function gambarTembokKelabu(g, x, y, r) {
  const px = x * T, py = y * T, atas = petak(x, y - 1) !== '#', bawah = petak(x, y + 1) !== '#';
  g.fillStyle = '#4a4655'; g.fillRect(px, py, T, T);
  g.fillStyle = '#5c5868';
  for (let k = 0; k < 2; k++) { const oy = py + 2 + k * 16, ox = (y + k) % 2 ? 0 : 8; for (let i = -1; i < 2; i++) g.fillRect(px + ox + i * 16 + 1, oy, 14, 13); }
  if (r() < 0.35) { g.strokeStyle = '#2f2c38'; g.lineWidth = 1.5; g.beginPath(); const sx = px + 6 + r() * 20; g.moveTo(sx, py + 2); g.lineTo(sx + 4, py + 12); g.lineTo(sx - 2, py + 20); g.stroke(); }
  if (atas) { g.fillStyle = '#6d6979'; g.fillRect(px, py, T, 5); if (r() < 0.45) { g.fillStyle = '#4a4655'; g.fillRect(px + r() * 20, py, 9, 6); } }
  if (bawah) { g.fillStyle = 'rgba(20,18,28,0.45)'; g.fillRect(px, py + T - 5, T, 5); }
  if (r() < 0.12) { g.fillStyle = 'rgba(160,150,190,0.18)'; g.beginPath(); g.ellipse(px + 16, py + 16, 18, 8, 0, 0, TAU); g.fill(); } // kabut menempel
}
function gambarPuingKelabu(g, px, py, r) {
  for (let i = 0; i < 3; i++) { g.fillStyle = r() < 0.5 ? '#7d7987' : '#6a6674'; g.beginPath(); g.moveTo(px + 4 + r() * 20, py + 8 + r() * 18); g.lineTo(px + 8 + r() * 20, py + 6 + r() * 18); g.lineTo(px + 10 + r() * 18, py + 12 + r() * 16); g.closePath(); g.fill(); }
  g.strokeStyle = '#8f8a78'; g.lineWidth = 1.4; const rx = px + 8 + r() * 14, ry = py + 26;
  for (const a of [-0.4, 0, 0.35]) { g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.sin(a) * 7, ry - Math.cos(a) * 7); g.stroke(); } // rumput kering
}
function gambarLantaiRuang(g, x, y, r) {
  const px = x * T, py = y * T;
  g.fillStyle = (x + y) % 2 ? '#3a3644' : '#36323f'; g.fillRect(px, py, T, T);
  g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1; g.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
  if (r() < 0.1) { g.fillStyle = 'rgba(239,224,184,0.55)'; g.save(); g.translate(px + 16, py + 16); g.rotate(r() * 2 - 1); g.fillRect(-7, -5, 14, 10); g.restore(); } // kertas berserakan
}
function gambarPortalPetak(g, x, y) { // dasar gelap; pusaran portal digambar di gambarKelabu
  g.fillStyle = '#26222e'; g.fillRect(x * T, y * T, T, T);
}

// ---------- gambar overlay (dipanggil gambarDunia) ----------
function gambarKelabu(wkt) {
  if (!L) return;
  // pusaran Kabut (memudar saat kabut buyar); di Lv11 tarikan energi ungu (pusaran Arka mengecil saat habis)
  const pa = 1 - (L.kabutBuyar || 0);
  if (pa > 0.02) for (const q of L.pusaran) {
    const k = q.sisa != null ? clamp(q.sisa / 0.6, 0, 1) * clamp((ARKA.lamaPusaran - q.sisa) / 0.5, 0, 1) : 1, w = L.perbatasan ? '150,110,230,' : '130,122,155,';
    for (let i = 0; i < 3; i++) {
      const rr = PUSARAN.r * (0.3 + i * 0.3) * k;
      ctx.strokeStyle = 'rgba(' + w + (0.35 * pa * (1 - i * 0.25)) + ')'; ctx.lineWidth = 5 - i;
      ctx.beginPath(); ctx.arc(q.x, q.y, rr, wkt * (1.6 - i * 0.4) + i, wkt * (1.6 - i * 0.4) + i + 3.6); ctx.stroke();
    }
    const gr = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, PUSARAN.inti * 1.3);
    gr.addColorStop(0, 'rgba(60,52,80,' + 0.65 * pa + ')'); gr.addColorStop(1, 'rgba(60,52,80,0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(q.x, q.y, PUSARAN.inti * 1.3, 0, TAU); ctx.fill();
  }
  if (!L.kelabu) return;
  gambarSegel(wkt);
  gambarTitikPenjuru(wkt);
  gambarTanggaPortal(wkt);
  gambarArka(wkt);
  // arena memudar (fase 2–3 Sang Pemudar): kabut kelabu menutupi arena, berpusar di tepi
  if (L.arenaPudar && L.zonaAktif >= 0 && L.zona[L.zonaAktif].bos) {
    const z = L.zona[L.zonaAktif];
    ctx.fillStyle = 'rgba(90,86,104,0.28)'; ctx.fillRect(z.x * T, z.y * T, z.w * T, z.h * T);
    for (let i = 0; i < 10; i++) {
      const a = wkt * 0.3 + i * 0.63, x = (z.x + z.w / 2) * T + Math.cos(a) * z.w * T * 0.46, y = (z.y + z.h / 2) * T + Math.sin(a) * z.h * T * 0.46;
      ctx.fillStyle = 'rgba(150,144,170,0.22)'; ctx.beginPath(); ctx.ellipse(x, y, 60, 22, a, 0, TAU); ctx.fill();
    }
  }
}
function gambarSegel(wkt) {
  const s = L.segel;
  if (!s) return;
  // aliran energi dari tugu ke segel (jebakan) + simbol asing di lantai
  if (L.alirSegel > 0 && L.tugu) {
    const f = L.alirSegel;
    ctx.strokeStyle = 'rgba(184,150,255,' + (0.4 + 0.4 * Math.sin(wkt * 20)) + ')'; ctx.lineWidth = 3 + f * 4;
    ctx.beginPath(); ctx.moveTo(L.tugu.x, L.tugu.y - 20); ctx.quadraticCurveTo((L.tugu.x + s.x) / 2, s.y - 70, s.x, s.y); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const u = (wkt * 0.8 + i / 6) % 1, x = lerp(L.tugu.x, s.x, u), y = lerp(L.tugu.y - 20, s.y, u) - Math.sin(u * Math.PI) * 35;
      ctx.fillStyle = '#e0d0ff'; ctx.beginPath(); ctx.arc(x, y, 3.5, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(184,150,255,' + f * 0.9 + ')'; ctx.lineWidth = 2.5; // simbol asing tersembunyi
    ctx.beginPath(); ctx.arc(s.x, s.y, 74, 0, TAU); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + wkt * 0.4; ctx.beginPath(); ctx.moveTo(s.x + Math.cos(a) * 74, s.y + Math.sin(a) * 74); ctx.lineTo(s.x + Math.cos(a + 2.1) * 74, s.y + Math.sin(a + 2.1) * 74); ctx.stroke(); }
  }
  if (s.pecah) { // pecahan segel di lantai
    ctx.strokeStyle = 'rgba(60,56,72,0.8)'; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) { const a = i * 0.9; ctx.beginPath(); ctx.moveTo(s.x + Math.cos(a) * 14, s.y + Math.sin(a) * 9); ctx.lineTo(s.x + Math.cos(a + 0.2) * 52, s.y + Math.sin(a + 0.2) * 34); ctx.stroke(); }
    return;
  }
  // segel utuh: lingkaran rune berlapis, berdenyut pelan
  ctx.save(); ctx.translate(s.x, s.y); ctx.scale(1, 0.62);
  ctx.strokeStyle = 'rgba(70,64,90,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 56, 0, TAU); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,150,200,' + (0.35 + 0.2 * Math.sin(wkt * 1.5)) + ')'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.stroke();
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + wkt * 0.15; ctx.save(); ctx.rotate(a); ctx.strokeRect(-12, 30, 24, 12); ctx.restore(); }
  ctx.fillStyle = 'rgba(40,36,52,0.85)'; ctx.beginPath(); ctx.arc(0, 0, 22, 0, TAU); ctx.fill();
  if (s.retak > 0) { // retakan menjalar
    ctx.strokeStyle = 'rgba(220,200,255,' + (0.5 + 0.5 * s.retak) + ')'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4, l = 60 * s.retak; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * l * 0.5, Math.sin(a) * l * 0.5 + 6); ctx.lineTo(Math.cos(a + 0.3) * l, Math.sin(a + 0.3) * l); ctx.stroke(); }
  }
  ctx.restore();
}
function gambarTitikPenjuru(wkt) {
  const j = L.jantung;
  if (!j) return;
  for (const t of j.titik) {
    const w = WARNA_PENJAGA[t.penjaga];
    ctx.save(); ctx.translate(t.x, t.y);
    ctx.fillStyle = t.nyala ? w : 'rgba(80,76,96,0.85)'; ctx.globalAlpha = t.nyala ? 0.5 + 0.2 * Math.sin(wkt * 5) : 1;
    ctx.beginPath(); ctx.ellipse(0, 4, JANTUNG.r, JANTUNG.r * 0.55, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = w; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 4, JANTUNG.r, JANTUNG.r * 0.55, 0, 0, TAU); ctx.stroke();
    if (!t.nyala && t.isi > 0) { ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 4, JANTUNG.r + 5, JANTUNG.r * 0.55 + 4, 0, -Math.PI / 2, -Math.PI / 2 + t.isi * TAU); ctx.stroke(); }
    bintangPenjuru(0, -2, 10, t.nyala ? wkt * 0.8 : 0, t.nyala ? '#ffffff' : w, t.nyala ? 1 : 0.7);
    if (t.nyala) { // sinar ke jantung
      ctx.restore(); ctx.strokeStyle = w; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(wkt * 8); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(j.e.x, j.e.y - 20); ctx.stroke(); ctx.globalAlpha = 1; continue;
    }
    if (Math.sin(wkt * 4) > 0) { ctx.fillStyle = w; ctx.beginPath(); ctx.moveTo(-6, -30); ctx.lineTo(6, -30); ctx.lineTo(0, -21); ctx.closePath(); ctx.fill(); } // panah kecil
    ctx.restore();
  }
}
function gambarTanggaPortal(wkt) {
  for (const q of L.tangga) { // tangga batu menurun; tertutup = lempeng batu
    const px = q.x * T, py = q.y * T;
    if (!L.tanggaBuka) { ctx.fillStyle = '#5c5868'; ctx.fillRect(px, py, T, T); ctx.strokeStyle = '#3a3644'; ctx.lineWidth = 2; ctx.strokeRect(px + 2, py + 2, T - 4, T - 4); continue; }
    for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#6d6979', '#5c5868', '#4a4655', '#3a3644'][i]; ctx.fillRect(px, py + i * 8, T, 8); }
  }
  if (L.portal) { // portal: pusaran bercahaya, di dalamnya langit luas & pecahan pulau
    const { x, y } = L.portal, rx = T * 0.95, ry = T * 1.85;
    ctx.save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.clip();
    const gr = ctx.createLinearGradient(0, y - ry, 0, y + ry); gr.addColorStop(0, '#7a5ab8'); gr.addColorStop(1, '#2a3a6a');
    ctx.fillStyle = gr; ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
    for (let i = 0; i < 4; i++) { const yy = y - ry + ((wkt * 14 + i * 30) % (ry * 2)); ctx.fillStyle = 'rgba(200,190,240,0.6)'; ctx.beginPath(); ctx.moveTo(x - 8 + i * 4, yy); ctx.lineTo(x + i * 3, yy - 6); ctx.lineTo(x + 8 + i * 2, yy); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(200,170,255,' + (0.6 + 0.3 * Math.sin(wkt * 3)) + ')'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = wkt * 2 + i * 1.26; gambarBintang(x + Math.cos(a) * (rx + 6), y + Math.sin(a) * (ry + 6), 2.5, '#e0d0ff'); }
  }
}
// Arka: penyihir berjubah, tongkat berlambang bulan sabit + bintang (lambang penelitian), Tanda kelabu → gelap
function gambarArka(wkt) {
  const ls = L.lingkaranSihir;
  if (ls) { // lingkaran sihir di lantai
    const f = clamp((wkt - ls.t0) / 0.8, 0, 1);
    ctx.save(); ctx.translate(ls.x, ls.y); ctx.scale(1, 0.6); ctx.rotate(wkt * 0.5);
    ctx.strokeStyle = 'rgba(150,120,220,' + 0.8 * f + ')'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 70 * f, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 56 * f, 0, TAU); ctx.stroke();
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 56 * f, Math.sin(a) * 56 * f); ctx.lineTo(Math.cos(a + 2.51) * 56 * f, Math.sin(a + 2.51) * 56 * f); ctx.stroke(); }
    ctx.restore();
    const b = L.bosMurni;
    // kabut Sang Pemudar tersedot ke tongkat Arka (pemilik 21-12-2026: penyerapan harus terlihat dari Arka, bukan ke lingkaran)
    const pa = L.arka && !L.arka.hilang && posArka(wkt), tx = pa ? pa.x + 9 : ls.x, ty = pa ? pa.y - 24 : ls.y;
    if (b && b.serap && !(b.lenyap && wkt - b.lenyap > 1)) {
      const al = b.lenyap ? clamp(1 - (wkt - b.lenyap), 0, 1) : clamp((wkt - b.serap) * 2, 0, 1);
      ctx.save(); ctx.globalAlpha = al; ctx.lineCap = 'round';
      for (let g = 0; g < 2; g++) { // dua pita kabut berkelok dari Sang Pemudar ke tongkat
        ctx.beginPath();
        for (let n = 0; n <= 16; n++) { const u = n / 16, o = Math.sin(u * 9 - wkt * 6 + g * 2) * 10 * Math.sin(u * Math.PI);
          const x = lerp(b.x, tx, u), y = lerp(b.y - 30, ty, u) + o; n ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = g ? 'rgba(170,150,220,0.55)' : 'rgba(110,104,135,0.5)'; ctx.lineWidth = g ? 3 : 7; ctx.stroke();
      }
      for (let i = 0; i < 10; i++) {
        const u = (wkt * 1.1 + i / 10) % 1, a = i * 0.8 + wkt;
        ctx.fillStyle = 'rgba(120,114,140,' + (0.7 * (1 - u * 0.6)) + ')';
        ctx.beginPath(); ctx.arc(lerp(b.x + Math.cos(a) * 26, tx, u), lerp(b.y - 30 + Math.sin(a) * 12, ty, u), 7 * (1 - u) + 2, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = 'rgba(200,180,255,' + (0.35 + 0.2 * Math.sin(wkt * 9)) + ')'; ctx.beginPath(); ctx.arc(tx, ty, 9, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
  const a = L.arka, pos = posArka(wkt);
  if (!a || !pos || a.hilang || pos.alfa <= 0) return;
  const gelap = a.tanda === 'gelap', ub = a.berubah ? wkt - a.berubah : 99;
  ctx.save(); ctx.translate(pos.x, pos.y); ctx.globalAlpha = pos.alfa;
  if (gelap) { // bayangan raksasa di belakangnya (menyatu perlahan)
    const s = ub < 1.6 ? 1 + (1 - ub / 1.6) * 1.8 : 1, al = ub < 1.6 ? 0.55 : 0.22;
    ctx.fillStyle = 'rgba(30,24,44,' + al + ')';
    ctx.beginPath(); ctx.moveTo(0, -46 * s); ctx.quadraticCurveTo(-22 * s, -40 * s, -18 * s, -12 * s); ctx.lineTo(-26 * s, 16); ctx.lineTo(26 * s, 16); ctx.lineTo(18 * s, -12 * s); ctx.quadraticCurveTo(22 * s, -40 * s, 0, -46 * s); ctx.fill();
  }
  const ayun = pos.jalan ? Math.sin(wkt * 9) * 2 : 0;
  ctx.fillStyle = 'rgba(20,16,28,0.35)'; ctx.beginPath(); ctx.ellipse(0, 14, 13, 5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3b3150'; // jubah
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(-11, -27, -10, -14); ctx.lineTo(-15 - ayun, 14); ctx.lineTo(15 + ayun, 14); ctx.lineTo(10, -14); ctx.quadraticCurveTo(11, -27, 0, -30); ctx.fill();
  ctx.strokeStyle = '#9a8ac0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(14, 12); ctx.stroke();
  ctx.fillStyle = '#d8c8b0'; ctx.beginPath(); ctx.arc(0, -18, 5.5, 0, TAU); ctx.fill(); // wajah tua di balik tudung
  ctx.fillStyle = '#e8e4ec'; ctx.beginPath(); ctx.moveTo(-4, -15); ctx.lineTo(0, -6); ctx.lineTo(4, -15); ctx.closePath(); ctx.fill(); // janggut
  ctx.fillStyle = gelap ? '#c9a8ff' : '#2a2a2a'; ctx.fillRect(-3, -20, 2, 1.6); ctx.fillRect(1, -20, 2, 1.6);
  ctx.fillStyle = '#3b3150'; ctx.beginPath(); ctx.arc(0, -21, 7.5, Math.PI, 0); ctx.fill(); // tudung
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(12, 12); ctx.lineTo(14, -32); ctx.stroke(); // tongkat
  ctx.strokeStyle = '#d8c070'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(14, -36, 5, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
  gambarBintang(16, -36, 2.4, '#ffe28c');
  const tc = gelap ? '#a060ff' : '#b8b4c4', tr = 4 + Math.sin(wkt * 6) * 1; // Tanda di punggung tangan
  ctx.fillStyle = tc; ctx.globalAlpha = pos.alfa * 0.5; ctx.beginPath(); ctx.arc(-11, -6, tr + 3, 0, TAU); ctx.fill();
  ctx.globalAlpha = pos.alfa; bintangPenjuru(-11, -6, tr, wkt * 0.6, tc, 1);
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- latar montase Pertahanan Empat Penjuru (cerita.js) ----------
// Empat panel bergiliran: tiap Penjaga di wilayahnya mengalirkan kekuatan ke tugunya yang berkedip. Waktu = c.tGambar.
// Golem Lumut tidak ikut (dulu cameo): ia bukan Penjaga dan tidak mengalirkan energi ke tugu (pemilik 19-12-2026).
function gambarLatarMontase(c) {
  const t = c.tGambar || 0, a = areaPanggung();
  ctx.fillStyle = '#1c1830'; ctx.fillRect(0, 0, W, H);
  const pw = Math.min((W - 30) / 2, a.h * 0.95), ph = (a.h - 18) / 2, x0 = a.cx - pw - 5, y0 = a.y0 + 6;
  const panel = [['tirta', '#3a8ac0', '#bfeaff'], ['senja', '#d08a3a', '#ffe0a8'], ['himawan', '#9ac8e8', '#ffffff'], ['fajar', '#e8b840', '#fff4c0']];
  panel.forEach(([nama, w1, w2], i) => {
    const f = clamp((t - i * 0.35) / 0.3, 0, 1);
    if (f <= 0) return;
    const px = x0 + (i % 2) * (pw + 10), py = y0 + Math.floor(i / 2) * (ph + 6);
    ctx.save(); ctx.globalAlpha = f; ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
    const gr = ctx.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, w1); gr.addColorStop(1, '#2a2440');
    ctx.fillStyle = gr; ctx.fillRect(px, py, pw, ph);
    // tugu berkedip di kanan panel, aliran kekuatan Penjaga mengalir ke tugu
    const tx = px + pw * 0.76, ty = py + ph * 0.86, s = ph / 120;
    for (let k = 0; k < 7; k++) {
      const u = (t * 0.9 + k / 7) % 1;
      ctx.fillStyle = w2; ctx.globalAlpha = f * Math.sin(u * Math.PI);
      ctx.beginPath(); ctx.arc(lerp(px + pw * 0.3, tx, u), lerp(py + ph * 0.55, ty - 30 * s, u) - Math.sin(u * Math.PI) * 14 * s, 3.5 * s, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = f;
    const kedip = 0.55 + 0.45 * Math.abs(Math.sin(t * 7 + i));
    ctx.fillStyle = 'rgba(255,240,180,' + kedip + ')';
    ctx.beginPath(); ctx.moveTo(tx - 7 * s, ty); ctx.lineTo(tx - 4 * s, ty - 34 * s); ctx.lineTo(tx, ty - 42 * s); ctx.lineTo(tx + 4 * s, ty - 34 * s); ctx.lineTo(tx + 7 * s, ty); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(140,134,160,0.35)'; ctx.beginPath(); ctx.ellipse(tx, ty - 8 * s, 18 * s * (1.2 - kedip * 0.4), 7 * s, 0, 0, TAU); ctx.fill(); // kabut tertahan
    ctx.save(); ctx.translate(px + pw * 0.28, py + ph + 6 * s); ctx.scale(s * 0.95, s * 0.95);
    TOKOH[nama].gambar('marah', t); ctx.restore();
    ctx.restore();
    ctx.strokeStyle = 'rgba(200,170,255,0.6)'; ctx.lineWidth = 1.5; ctx.globalAlpha = f; ctx.strokeRect(px, py, pw, ph); ctx.globalAlpha = 1;
  });
}

// ---------- rupa musuh Lv10 (GAMBAR_MUSUH, gambar.js) ----------
Object.assign(GAMBAR_MUSUH, {
  hantuKabut(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1, bob = Math.sin(wkt * 4 + e.animT) * 2;
    ctx.globalAlpha *= 0.72 + 0.2 * Math.sin(wkt * 3 + e.animT);
    ctx.translate(0, bob - 4);
    ctx.fillStyle = '#8a84a0';
    ctx.beginPath(); ctx.arc(0, -8, 11, Math.PI, 0); ctx.lineTo(11, 6);
    for (let i = 0; i <= 4; i++) ctx.lineTo(11 - i * 5.5, 6 + (i % 2 ? 5 : 0) + Math.sin(wkt * 6 + i) * 1.5); // ekor bergelombang
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b6b0c8'; ctx.beginPath(); ctx.arc(-3, -12, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = siap ? '#ff9a6a' : '#e0d0ff';
    ctx.beginPath(); ctx.ellipse(-3.5 + ka * 2, -9, 2, 3, 0, 0, TAU); ctx.ellipse(3.5 + ka * 2, -9, 2, 3, 0, 0, TAU); ctx.fill();
    if (siap > 0) { ctx.strokeStyle = '#6a6480'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ka * 8, -4); ctx.lineTo(ka * (14 + siap * 6), -10 - siap * 6); ctx.stroke(); }
  },
  mataKabut(e, wkt, siap) {
    const ay = -14 + Math.sin(wkt * 2 + e.animT) * 3;
    for (let i = 0; i < 3; i++) { const a = wkt * 1.4 + i * 2.1; ctx.fillStyle = 'rgba(120,114,140,0.45)'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 10, ay + Math.sin(a) * 6, 13, 7, a, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#e8e4f0'; ctx.beginPath(); ctx.arc(0, ay, 12, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#4a4655'; ctx.lineWidth = 2.5; ctx.stroke();
    const ox = Math.cos(e.hadap) * 4, oy = Math.sin(e.hadap) * 3;
    ctx.fillStyle = siap ? '#ff7a5a' : '#8a5ad8'; ctx.beginPath(); ctx.arc(ox, ay + oy, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1c1830'; ctx.beginPath(); ctx.arc(ox, ay + oy, 3, 0, TAU); ctx.fill();
    if (siap > 0) { ctx.strokeStyle = 'rgba(255,200,180,' + siap + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, ay, 15 + siap * 4, 0, TAU); ctx.stroke(); }
  },
  pemudar(e, wkt, siap) {
    const lemah = e.boneka === 'lemah', lahir = e.boneka === 'bangkit' && e.lahir ? clamp((wkt - e.lahir) / 1.2, 0, 1) : 1;
    let alfa = 1;
    if (e.serap) alfa = clamp(1 - (wkt - e.serap) / 3.2, 0.35, 1);
    if (e.lenyap) alfa = Math.min(alfa, clamp(1 - (wkt - e.lenyap) / 0.9, 0, 1));
    if (alfa <= 0) return;
    const s = (lemah ? 0.5 : 1) * (0.3 + 0.7 * lahir), angkat = siap, ka = Math.cos(e.hadap) >= 0 ? 1 : -1;
    ctx.globalAlpha *= alfa; ctx.scale(s, s);
    for (let i = 0; i < 5; i++) { // badan kabut berlapis yang bergoyang
      const a = wkt * 1.5 + i, c = 62 + i * 13;
      ctx.fillStyle = 'rgba(' + c + ',' + (c - 6) + ',' + (c + 22) + ',0.88)';
      ctx.beginPath(); ctx.ellipse(Math.sin(a) * 6, -6 - i * 12, 36 - i * 4, 17, 0, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(78,70,100,0.95)'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    for (const sx of [-1, 1]) { // lengan berkabut & cakar
      const ux = sx * (50 + angkat * 6), uy = -16 - angkat * 34;
      ctx.beginPath(); ctx.moveTo(sx * 22, -44); ctx.quadraticCurveTo(sx * 50, -48 - angkat * 20, ux, uy); ctx.stroke();
      ctx.lineWidth = 3; ctx.strokeStyle = '#2c2838';
      for (const d of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(ux + sx * Math.cos(d) * 10, uy + 6 + Math.sin(d) * 8); ctx.stroke(); }
      ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(78,70,100,0.95)';
    }
    ctx.fillStyle = '#3a3448'; // mahkota duri kabut
    ctx.beginPath(); ctx.moveTo(-16, -74); for (let i = 0; i <= 6; i++) ctx.lineTo(-16 + i * 5.3, -74 - (i % 2 ? 6 : 16) - Math.sin(wkt * 3 + i) * 2); ctx.lineTo(16, -74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d4cfdc'; ctx.beginPath(); ctx.ellipse(0, -64, 14, 16, 0, 0, TAU); ctx.fill(); // topeng pucat
    ctx.fillStyle = siap ? '#ff7a9a' : '#a060ff';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 5.5 + ka * 1.5, -66, 3.6, 2.2, sx * -0.3, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#2c2838'; ctx.beginPath(); ctx.ellipse(ka * 1.5, -55, 5, 1.8, 0, 0, TAU); ctx.fill();
    if (e.jantung === 'buka') { // Jantung Kabut terbuka: berdenyut terang
      const r = 9 + Math.sin(wkt * 8) * 2;
      ctx.fillStyle = 'rgba(200,150,255,0.45)'; ctx.beginPath(); ctx.arc(0, -32, r + 7, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e8d0ff'; ctx.beginPath(); ctx.arc(0, -32, r, 0, TAU); ctx.fill();
    } else if (e.jantung === 'tutup') { // pertahanan berlapis rune
      for (let i = 0; i < 4; i++) {
        const a = wkt * 1.2 + i * Math.PI / 2;
        ctx.fillStyle = 'rgba(190,170,240,0.8)'; ctx.save(); ctx.translate(Math.cos(a) * 46, -34 + Math.sin(a) * 22); ctx.rotate(a);
        ctx.fillRect(-6, -9, 12, 18); ctx.restore();
      }
      ctx.strokeStyle = 'rgba(220,210,255,' + (0.5 + 0.3 * Math.sin(wkt * 6)) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -34, 50, 58, 0, 0, TAU); ctx.stroke();
    } else if (e.kebal) { ctx.strokeStyle = 'rgba(220,210,255,' + (0.5 + 0.4 * Math.sin(wkt * 9)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, -34, 46, 54, 0, 0, TAU); ctx.stroke(); }
  },
  bayanganTirta(e, wkt, siap) { gambarBayanganPenjaga(e, wkt, siap); },
  bayanganSenja(e, wkt, siap) { gambarBayanganPenjaga(e, wkt, siap); },
  bayanganHimawan(e, wkt, siap) { gambarBayanganPenjaga(e, wkt, siap); },
  bayanganFajar(e, wkt, siap) { gambarBayanganPenjaga(e, wkt, siap); },
});
// bayangan Penjaga: rupa Penjaga aslinya diperkecil, kelabu (mode KELABU, bukan ctx.filter), lingkar putus-putus ungu
function gambarBayanganPenjaga(e, wkt, siap) {
  const asli = MUSUH[e.d.tiru], s = e.r / asli.r;
  ctx.save(); ctx.scale(s, s); ctx.globalAlpha *= 0.88;
  KELABU.aktif = true;
  try { GAMBAR_MUSUH[e.d.tiru](e, wkt, siap); } finally { KELABU.aktif = false; }
  ctx.restore();
  ctx.strokeStyle = 'rgba(170,150,220,' + (0.45 + 0.25 * Math.sin(wkt * 5 + e.animT)) + ')'; ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]); ctx.lineDashOffset = -wkt * 20;
  ctx.beginPath(); ctx.ellipse(0, -e.r * 0.5, e.r * 1.2, e.r * 1.4, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
}
// efek: sinar Kabut (lajur) & sinar titik penjuru ke Jantung Kabut
function gambarSinarKabut(f, k) {
  const g = f.g, a = Math.atan2(g.by - g.ay, g.bx - g.ax), l = Math.hypot(g.bx - g.ax, g.by - g.ay);
  ctx.save(); ctx.translate(g.ax, g.ay); ctx.rotate(a);
  ctx.fillStyle = 'rgba(110,100,140,' + 0.7 * (1 - k) + ')'; ctx.fillRect(0, -g.lebar / 2 * (1 - k * 0.5), l, g.lebar * (1 - k * 0.5));
  ctx.fillStyle = 'rgba(220,200,255,' + 0.8 * (1 - k) + ')'; ctx.fillRect(0, -g.lebar * 0.12, l, g.lebar * 0.24);
  ctx.restore();
}
function gambarSinarPenjuru(f, k) {
  if (!f.e) return;
  ctx.strokeStyle = f.warna; ctx.globalAlpha = 1 - k; ctx.lineWidth = 10 * (1 - k) + 2;
  ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.e.x, f.e.y - 30); ctx.stroke(); ctx.globalAlpha = 1;
}
