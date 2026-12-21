'use strict';
// =====================================================================
// perbatasan.js — Dimensi Perbatasan (Level 11, level terakhir). Dimuat setelah sinema.js.
//   ~  ruang hampa   : di gaya.perbatasan, petak air digambar sebagai langit berbintang di bawah pulau melayang. Padat,
//                      tembakan & musuh terbang lewat (sayap Peri juga tidak bisa melintas).
//   E  jembatan energi: menyala → berkedip → padam bergiliran (JEMBATAN_ENERGI). Padam = padat; yang masih berdiri di
//                      atasnya terdorong ke daratan terdekat (tanpa luka).
//   P / Q            : portal pendek (zona `portalPendek`) aktif setelah zonanya beres; pahlawan mana pun mendekat → seluruh
//                      rombongan (dan Lendi) berpindah ke titik tiba Q di pulau berikutnya.
//   A                : alat Arka di tepi arena, dilindungi kubah sampai Arka kalah; retakan Hampa di ruang hampa di
//                      belakangnya. O = portal pulang di belakang titik mulai (ditopang tugu-tugu di Arunika).
//   alur             : adegan masuk → zona 1–3 (zona `lihatAlat` beres → adegan alat) → masuk arena: adegan pertemuan
//                      (tahanZonaBos) → Arka 3 fase (data-musuh.js) → bos[11] "Seolah Arka menang" (Penjaga datang) →
//                      fase TAHAN (mulaiTahan/alurTahan: Arka terbelenggu tanpa bar HP, Lendi maju selama Arka diserang,
//                      tanpa game over) → adegan "lupa", "akhir", sinema kembali, "pulang", ending (CERITA.tamat) →
//                      selesaiLevel (TAMAT).
// Semua adegan memakai CERITA.perbatasan.* (data-cerita.js); di Arena Tester hanya bila "Putar cerita" dicentang.
// =====================================================================

const JEMBATAN_ENERGI = { nyala: 4.4, kedip: 1.2, padam: 2.2, geser: 0.4 }; // dtk; geser = lama musuh terdorong ke darat
// Pahlawan yang masih di jembatan saat padam jatuh ke ruang hampa: muncul lagi di daratan tempat mulai menyeberang dan kehilangan
// sebagian nyawa (usul pemilik 19-12-2026). Tidak bisa membuat tumbang. Parameter sementara.
const JATUH_JEMBATAN = { porsi: 0.15, kebal: 1.2 };
const PORTAL_PENDEK = { r: 1.5 * T };
const ARKA = { perisai: 2.2, kurang: 0.3, jedaPerisai: 13, jedaPanggil: 12, jedaPusaran: 9, lamaPusaran: 6, batasIlusi: 2 };
// Fase segel: kemajuan = damage ke Arka yang terbelenggu (tanpa bar HP), dibandingkan dengan porsi nyawa Arka saat bertarung.
// Tiap tahap tercapai → permainan dijeda, Lendi disorot melompat ke batu berikutnya. Tahap terakhir = segel pecah, Arka lepas.
// tarik = dtk antar-sentakan Arka melawan segel (hiasan), bangkit = dtk sebelum tim yang tumbang semua bangkit sendiri.
const TAHAN = { porsi: 0.6, bangkit: 3, tarik: 3.6, mundur: 26 };
// Penjaga ikut menyerang Arka selama fase Tahan: tiap serangan menunda jurus Arka berikutnya (tunda dtk). Tidak menggantikan
// serangan pahlawan (kemajuan Lendi tetap hanya dari pahlawan). Jeda makin panjang saat belenggu retak (Penjaga melemah).
const SERBU_PENJAGA = { jeda: 5.5, tambahJeda: 4, tunda: 0.8, lama: 0.5 };
// Penjaga di Lv11 seukuran saat mereka menjadi bos (pemilik 19-12-2026; dulu 0,55). Tinggi dada untuk pangkal rantai, serangan, bintang.
const SKALA_PENJAGA = 1;
const dadaPenjaga = o => (o.r || 38) * (o.skala || 1) * 0.85;
// Ukuran penuh tidak muat di zoom terjauh biasa (dunia setinggi 520 px): selama fase Tahan kamera membingkai keempat Penjaga
// dan boleh mundur sampai ZOOM_PENJAGA × batas zoom biasa (main.js aturKamera).
const ZOOM_PENJAGA = 0.8;
function bingkaiPenjaga() {
  if (!L.tahan || L.tahan.selesai || !L.penjagaFinal) return null;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const o of L.penjagaFinal) {
    const r = (o.r || 38) * (o.skala || 1) + 16;
    x0 = Math.min(x0, o.x - r); x1 = Math.max(x1, o.x + r); y0 = Math.min(y0, o.y - dadaPenjaga(o) * 2.6); y1 = Math.max(y1, o.y + 24);
  }
  return { x0, y0, x1, y1 };
}
const RETAKAN_HAMPA = { dx: 2.4 * T }; // retakan Hampa di ruang hampa, di belakang alat

const adeganPerbatasan = nama => (!L.tester || L.tester.putarCerita) && CERITA.perbatasan ? CERITA.perbatasan[nama] : null;

function siapkanPerbatasan() {
  L.perbatasan = !!(L.def.gaya && L.def.gaya.perbatasan);
  L.petakE = []; L.portalPendek = null; L.titikTiba = null; L.alat = null; L.portalPulang = null; L.batuLendi = [];
  L.jembatanT = 0; L.jembatanFase = 'nyala'; L.daratE = {}; L.tipsJembatan = false; L.sudahMasuk = false; L.sudahBertemu = false;
  L.lihatAlat = false; L.lompatPortal = false; L.arenaKabut = false; L.arenaRetak = false; L.tahan = null;
  L.penjagaFinal = null; L.belenggu = false; L.kata = []; L.hampa = null; L.pudarHampa = null; L.kataAman = false; L.serbu = [];
  L.runtuh = 0; L.runtuhPortal = 0; L.portalHancur = 0;
  for (const p of tim) { p.masukPortal = false; p.pusingSinema = 0; }
  if (L.lendi) L.lendi.masukPortal = false;
  if (!L.perbatasan) return;
  const rata = ch => { let sx = 0, sy = 0, n = 0; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.peta[y][x] === ch) { sx += x; sy += y; n++; } return n ? { x: (sx / n + 0.5) * T, y: (sy / n + 0.5) * T } : null; };
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.peta[y][x] === 'E') L.petakE.push({ x, y });
  L.portalPendek = rata('P'); L.titikTiba = rata('Q'); L.portalPulang = rata('O');
  const a = rata('A');
  if (a) L.alat = { x: a.x, y: a.y, kubah: true, pecah: 0, kristal: 0 };
  // batu persembunyian Lendi: pilar di arena (zona bos), urut dari barat ke timur menuju alat
  const zb = L.zona.find(z => z.bos);
  if (zb) for (let y = zb.y; y < zb.y + zb.h; y++) for (let x = zb.x; x < zb.x + zb.w; x++) if (L.peta[y][x] === 'u') L.batuLendi.push({ x: (x + 0.5) * T, y: (y + 0.5) * T });
  L.batuLendi.sort((p, q) => p.x - q.x);
  if (L.bosXY) L.bosTidur = bonekaBos('arka', L.bosXY.x, L.bosXY.y, 'tidur'); // Arka melayang menunggu di tengah arena
}

// ---------- jembatan energi ----------
const SIKLUS_JEMBATAN = () => JEMBATAN_ENERGI.nyala + JEMBATAN_ENERGI.kedip + JEMBATAN_ENERGI.padam;
function faseJembatan() {
  const t = (L.jembatanT || 0) % SIKLUS_JEMBATAN();
  return t < JEMBATAN_ENERGI.nyala ? 'nyala' : t < JEMBATAN_ENERGI.nyala + JEMBATAN_ENERGI.kedip ? 'kedip' : 'padam';
}
const jembatanPadam = () => !!L && L.perbatasan && faseJembatan() === 'padam';
const halangiGeserE = (x, y) => petak(x, y) !== 'E' && padat(x, y);
const diJembatanE = o => {
  const x0 = Math.floor((o.x - o.r) / T), x1 = Math.floor((o.x + o.r) / T), y0 = Math.floor((o.y - o.r) / T), y1 = Math.floor((o.y + o.r) / T);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (petak(x, y) === 'E') return true;
  return false;
};
function updateJembatan(dt) {
  if (!L.petakE.length) return;
  L.jembatanT += dt;
  const f = faseJembatan();
  if (f !== L.jembatanFase) {
    if (f === 'padam') for (const o of [...tim, ...musuh]) { // pahlawan di jembatan jatuh; musuh terdorong ke darat
      if (tim.includes(o)) { if (!o.tumbang && diJembatanE(o) && tabrak(o.x, o.y, o.r)) jatuhDariJembatan(o); continue; }
      if (o.hidup === false || (o.d && o.d.terbang) || !diJembatanE(o) || !tabrak(o.x, o.y, o.r)) continue;
      const q = daratDekat(o);
      if (q) { o.geserE = { x0: o.x, y0: o.y, x1: q.x, y1: q.y, t: 0 }; for (let i = 0; i < 8; i++) partikel.push(percikan(o.x, o.y, '#9ff0ff', 100)); }
    }
    if (f === 'kedip') Snd.main('tink');
    L.jembatanFase = f;
  }
  // titik darat terakhir tiap pahlawan sebelum naik jembatan = titik kembali bila jatuh
  for (const p of tim) if (!p.tumbang && !diJembatanE(p) && !tabrak(p.x, p.y, p.r)) L.daratE[p.slot] = { x: p.x, y: p.y };
  for (const o of [...tim, ...musuh]) {
    const h = o.geserE;
    if (!h) continue;
    h.t += dt;
    const k = Math.min(1, h.t / JEMBATAN_ENERGI.geser), e = 1 - (1 - k) * (1 - k);
    gerakPaksa(o, lerp(h.x0, h.x1, e) - o.x, lerp(h.y0, h.y1, e) - o.y, halangiGeserE);
    if (k >= 1) o.geserE = null;
  }
  if (!L.tipsJembatan && tim.some(p => !p.bot && !p.tumbang && L.petakE.some(q => Math.hypot((q.x + 0.5) * T - p.x, (q.y + 0.5) * T - p.y) < 4 * T))) {
    L.tipsJembatan = true; pasangBanner('Jembatan energi! Menyeberang selagi menyala', 2.6);
  }
}

function jatuhDariJembatan(p) {
  const asal = L.daratE[p.slot], q = asal && !tabrak(asal.x, asal.y, p.r) ? asal : daratDekat(p);
  if (!q) return;
  efek.push({ jenis: 'jatuhHampa', x: p.x, y: p.y, t: 0, tMax: 0.7 });
  for (let i = 0; i < 10; i++) partikel.push(percikan(p.x, p.y, '#9ff0ff', 90));
  p.x = q.x; p.y = q.y; p.vx = p.vy = 0; p.geserE = null; p.luncur = null;
  const dmg = Math.max(1, Math.round(p.hpMax * JATUH_JEMBATAN.porsi)), sebelum = p.hp;
  p.hp = Math.max(1, p.hp - dmg); p.kebal = Math.max(p.kebal || 0, JATUH_JEMBATAN.kebal); p.kilat = 0.2;
  tambahTeks(p.x, p.y - 22, '-' + (sebelum - p.hp), '#ff4a4a');
  tambahTeks(p.x, p.y - 40, 'Jatuh!', '#9ff0ff');
  for (let i = 0; i < 10; i++) partikel.push(percikan(p.x, p.y, '#9ff0ff', 110));
  Snd.main('sakit');
  L?.catatTempur?.('damage', null, p, sebelum - p.hp);
}
// sosok mengecil & berputar masuk ke ruang hampa di titik jatuh
function gambarJatuhHampa(f, k) {
  ctx.save(); ctx.translate(f.x, f.y + k * 18); ctx.rotate(k * 5); ctx.globalAlpha = 1 - k;
  const r = 12 * (1 - k * 0.85);
  ctx.fillStyle = '#e8f6ff'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#9ff0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r + 6 * k + 3, 0, TAU * 0.7); ctx.stroke();
  ctx.restore();
}

// ---------- ucapan pendek di dunia (gelembung kata, tanpa menghentikan permainan) ----------
function kata(siapa, teks, lama) {
  if (!L || L.tester?.arenaDummy) return;
  L.kata = (L.kata || []).filter(k => k.siapa !== siapa);
  L.kata.push({ siapa, teks, t: 0, lama: lama || Math.max(2.6, teks.length * 0.065) });
}
const kataArka = teks => kata('arka', teks, 3.4);
function posKata(siapa) {
  if (siapa === 'lendi') return L.lendi;
  if (siapa === 'arka') return musuh.find(e => e.hidup && (e.jenis === 'arka' || e.jenis === 'arkaBelenggu')) || L.bosMurni || L.bosTidur;
  return (L.penjagaFinal || []).find(q => q.jenis === siapa) || null;
}

// ---------- Arka (dipanggil SERANGAN_M / TIAP.arka, data-musuh.js) ----------
function tujuanKedipArka(e) {
  const z = L.zona.find(q => q.bos), hidup = tim.filter(p => !p.tumbang);
  const cx = hidup.length ? hidup.reduce((s, p) => s + p.x, 0) / hidup.length : e.x, cy = hidup.length ? hidup.reduce((s, p) => s + p.y, 0) / hidup.length : e.y;
  for (let i = 0; i < 30 && z; i++) {
    const x = (z.x + 1 + Math.random() * (z.w - 2)) * T, y = (z.y + 1 + Math.random() * (z.h - 2)) * T, d = Math.hypot(x - cx, y - cy);
    if (d < 140 || d > 320 || tabrak(x, y, e.r + 4) || petak(Math.floor(x / T), Math.floor(y / T)) === 'A') continue;
    return { x, y };
  }
  return { x: e.x, y: e.y };
}
function panggilIlusiArka(e) {
  const ada = musuh.filter(q => q.hidup && q.d.ilusi).length, n = ARKA.batasIlusi - ada;
  if (n <= 0) return false;
  for (let i = 0; i < n; i++) {
    const s = rnd(0, TAU), q = titikBebasDekat(e.x + Math.cos(s) * 120, e.y + Math.sin(s) * 90, MUSUH.ilusiArka.r);
    musuh.push(buatMusuh('ilusiArka', q.x, q.y, L.pengaliNyawa));
    for (let k = 0; k < 10; k++) partikel.push(percikan(q.x, q.y, '#8a84a0', 100));
  }
  if (!L.tester?.arenaDummy) pasangBanner('Ilusi Arka! Cari yang bertanda di tangannya', 2.4);
  Snd.main('tanda');
  return true;
}
function panggilBayanganPahlawan(e) {
  const batas = tim.length >= 3 ? 2 : 1;
  if (musuh.filter(q => q.hidup && q.d.bayangan).length >= batas) return false;
  const hidup = tim.filter(p => !p.tumbang);
  if (!hidup.length) return false;
  const jenis = JENIS_BAYANGAN[acak(hidup).peranId], s = rnd(0, TAU);
  const q = titikBebasDekat(e.x + Math.cos(s) * (e.r + 50), e.y + Math.sin(s) * (e.r + 40), MUSUH[jenis].r);
  musuh.push(buatMusuh(jenis, q.x, q.y, L.pengaliNyawa));
  for (let i = 0; i < 10; i++) partikel.push(percikan(q.x, q.y, '#8a84a0', 110));
  Snd.main('tanda');
  return true;
}
// fase 3: tarikan gravitasi sementara di dekat seorang pahlawan (memakai mesin pusaran kelabu.js)
function pusaranArka(e) {
  const hidup = tim.filter(p => !p.tumbang);
  if (!hidup.length) return;
  const p = acak(hidup), s = rnd(0, TAU), q = titikBebasDekat(p.x + Math.cos(s) * 80, p.y + Math.sin(s) * 80, 10);
  L.pusaran.push({ x: q.x, y: q.y, lukaT: 0.6, sisa: ARKA.lamaPusaran, arka: true });
  for (let i = 0; i < 12; i++) partikel.push(percikan(q.x, q.y, '#a060ff', 120));
  Snd.main('sembur');
}

// ---------- alur level (dipanggil main.js) ----------
function updatePerbatasan(dt) {
  if (!L.perbatasan) return;
  updateJembatan(dt);
  for (const k of L.kata) k.t += dt;
  L.kata = L.kata.filter(k => k.t < k.lama);
  // pusaran sementara Arka habis
  if (L.pusaran.some(q => q.sisa != null)) {
    for (const q of L.pusaran) if (q.sisa != null) q.sisa -= dt;
    L.pusaran = L.pusaran.filter(q => q.sisa == null || q.sisa > 0);
  }
  const zb = L.zona.find(z => z.bos);
  // boneka Arka hilang saat Arka sungguhan muncul; kembali bila tim tumbang & arena diulang
  if (L.bosTidur && L.bosTidur.jenis === 'arka' && musuh.some(e => e.jenis === 'arka')) L.bosTidur = null;
  if (zb && zb.status === 'tunggu' && !L.bosTidur && !L.bosMurni && !L.tahan && L.bosXY) {
    L.bosTidur = bonekaBos('arka', L.bosXY.x, L.bosXY.y, 'tidur');
    L.arenaKabut = L.arenaRetak = false; L.pusaran = L.pusaran.filter(q => !q.arka);
  }
  // kubah alat pecah tepat saat Arka kalah (pukulan terakhir pemain)
  if (L.alat && L.alat.kubah && L.bosMurni && L.bosMurni.jenis === 'arka') pecahKubahAlat();
  if (G.mode !== 'main' || G.menangT > 0) return;
  if (!L.sudahMasuk) { L.sudahMasuk = true; mulaiCerita(adeganPerbatasan('masuk')); return; }
  const z = L.zona;
  if (!L.kataAman && z[0] && z[0].status === 'beres' && L.zonaAktif < 0) { L.kataAman = true; kata('lendi', 'Bunga, hutan, pantai… seperti seluruh perjalanan kita ditumpahkan ke sini!'); }
  // portal pendek: zonanya beres → pahlawan mana pun mendekat → seluruh rombongan berpindah
  const zp = z.find(q => q.portalPendek);
  if (zp && zp.status === 'beres' && !L.lompatPortal && L.portalPendek && L.titikTiba &&
      tim.some(p => !p.tumbang && jarak(p, L.portalPendek) < PORTAL_PENDEK.r)) lompatPortalPendek();
  // zona sebelum arena beres → adegan alat dari kejauhan
  const za = z.find(q => q.lihatAlat);
  if (za && za.status === 'beres' && !L.lihatAlat && L.zonaAktif < 0) { L.lihatAlat = true; mulaiCerita(adeganPerbatasan('alat')); }
}
function lompatPortalPendek() {
  L.lompatPortal = true;
  sinema({
    lama: 1.3,
    mulai() { G.fokus = { x: L.portalPendek.x, y: L.portalPendek.y, z: cam.z * 1.1 }; Snd.main('tandaNaik'); },
    tiap(k) {
      if (k >= 0.5 && !this.pindah) {
        this.pindah = true; G.kilat = 0.3;
        const n = tim.length;
        tim.forEach((p, i) => {
          const s = i / Math.max(1, n) * TAU, q = titikBebasDekat(L.titikTiba.x + Math.cos(s) * 26, L.titikTiba.y + Math.sin(s) * 22, p.r);
          p.x = q.x; p.y = q.y; p.vx = p.vy = 0; p.geserE = null; p.luncur = null;
        });
        if (L.lendi) { const q = titikBebasDekat(L.titikTiba.x - 30, L.titikTiba.y + 26, L.lendi.r); L.lendi.x = q.x; L.lendi.y = q.y; L.lendi.loncat = null; }
        G.fokus = { x: L.titikTiba.x, y: L.titikTiba.y, z: cam.z };
        aturKamera(true);
      }
    },
    selesai() { G.fokus = null; kata('lendi', 'Aku lebih suka jembatan biasa! Bahkan jembatan Golem yang miring itu!'); },
  })(() => {});
}
// Bot: menuju portal pendek bila zonanya sudah beres dan rombongan belum melompat.
function tujuanPerbatasan() {
  if (!L || !L.perbatasan) return null;
  const zp = L.zona.find(q => q.portalPendek);
  if (zp && zp.status === 'beres' && !L.lompatPortal && L.portalPendek) return { x: L.portalPendek.x, y: L.portalPendek.y, pelat: true }; // berdiri tepat di portal
  if (L.tahan && L.bosXY) return { x: L.bosXY.x - 3 * T, y: L.bosXY.y };
  return null;
}
// Zona bos: sebelum aktif pertama kali, adegan pertemuan dengan Arka. true = updateAlur tidak perlu memeriksa zona ini.
function tahanZonaBos(k) {
  if (!L.perbatasan || L.sudahBertemu) return false;
  if (!tim.some(p => !p.tumbang && didalamZona(p, L.zona[k]))) return true;
  L.sudahBertemu = true;
  mulaiCerita(adeganPerbatasan('bertemu'), () => { aktifkanZona(k); L.gelT = 0.3; });
  return true;
}
// Setelah Arka kalah (main.js, G.menangT habis).
function akhirArka() {
  const putar = !L.tester || L.tester.putarCerita;
  urutan([
    next => mulaiCerita(putar ? CERITA.bos[11] : null, next),
    sinema(LEDAKAN_HAMPA()),
    next => mulaiCerita(adeganPerbatasan('hampa'), next),
    next => putar ? sinema(PENJAGA_DATANG())(next) : next(),
    next => mulaiCerita(adeganPerbatasan('penjaga'), next),
  ], mulaiTahan);
}
// Keempat Penjaga datang satu per satu; kamera menyorot masing-masing dengan namanya (usul pemilik 19-12-2026).
const PENJAGA_DATANG = () => ({
  lama: 4.8, tiap1: 1.2,
  mulai() {
    AKSI_PERBATASAN.penjagaDatang();
    for (const o of L.penjagaFinal || []) o.datang = Infinity;
    this.z = cam.z * 1.3; this.i = -1;
  },
  tiap(k) {
    const ps = L.penjagaFinal || [], i = Math.min(ps.length - 1, Math.floor(k * this.lama / this.tiap1));
    while (this.i < i) {
      const o = ps[++this.i]; if (!o) break;
      o.datang = nowW(); G.fokus = { x: o.x, y: o.y - 14, z: this.z }; G.kilat = 0.12;
      for (let j = 0; j < 18; j++) partikel.push(percikan(o.x, o.y - 10, WARNA_PENJAGA[o.jenis], 160));
      Snd.main(this.i ? 'tandaTiba' : 'ombak', this.i);
    }
  },
  layar(k) {
    const o = (L.penjagaFinal || [])[this.i]; if (!o) return;
    const u = (k * this.lama - this.i * this.tiap1) / this.tiap1;
    ctx.globalAlpha = clamp(u * 5, 0, 1) * clamp((1 - u) * 5, 0, 1);
    ctx.font = 'bold ' + Math.round(clamp(H * 0.07, 18, 34)) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    teksTepi(TOKOH[o.jenis] ? TOKOH[o.jenis].nama : o.jenis, W / 2, H * 0.2, WARNA_PENJAGA[o.jenis], 'rgba(20,14,40,0.9)', 5);
    ctx.globalAlpha = 1;
  },
  selesai() { G.fokus = null; const t = nowW(); for (const o of L.penjagaFinal || []) if (o.datang === Infinity) o.datang = t; },
});
// Arka menolak kalah: Hampa meledak dari tubuhnya, semua pahlawan terlempar dan tumbang SEBELUM dialog berikutnya.
const LEDAKAN_HAMPA = () => ({
  lama: 3.6,
  mulai() {
    L.musikPaksa = null; this.c = L.bosXY;
    if (!L.bosMurni) L.bosMurni = bonekaBos('arka', this.c.x, this.c.y, 'berlutut');
    this.dari = { x: L.bosMurni.x, y: L.bosMurni.y }; // Arka kalah di mana saja; ia melayang ke tengah arena dulu
    this.z = cam.z * 1.25;
    G.fokus = { x: this.dari.x, y: this.dari.y - 20, z: this.z, lambat: false };
    Snd.main('raung');
  },
  tiap(k, dt) {
    const c = this.c, b = L.bosMurni;
    if (b && k <= 0.22) { // melayang ke tengah, kamera mengikuti tepat di Arka
      const f = clamp(k / 0.2, 0, 1), e = f * f * (3 - 2 * f);
      b.x = lerp(this.dari.x, c.x, e); b.y = lerp(this.dari.y, c.y, e);
      G.fokus = { x: b.x, y: b.y - 20, z: this.z };
    }
    if (k < 0.45) { // menghimpun: partikel gelap tersedot ke Arka, getar makin kuat
      G.goyang = Math.max(G.goyang || 0, k * 0.5);
      for (let i = 0; i < 3; i++) { const s = rnd(0, TAU), r = rnd(120, 220); partikel.push({ x: c.x + Math.cos(s) * r, y: c.y + Math.sin(s) * r, vx: -Math.cos(s) * r * 2.2, vy: -Math.sin(s) * r * 2.2, t: 0, tMax: 0.4, uk: rnd(2, 4), warna: acak(['#2a1a40', '#6a4aa8', '#120a20']) }); }
    }
    if (k >= 0.2 && !this.hampa) { this.hampa = true; AKSI_PERBATASAN.arkaHampa(); }
    if (k >= 0.48 && !this.ledak) { // gelombang Hampa: semua pahlawan terlempar ke tepi arena
      this.ledak = true;
      L.gelombangHampa = nowW();
      for (const p of tim) {
        const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1, q = titikBebasDekat(c.x + dx / d * 6.5 * T, c.y + dy / d * 5 * T, p.r);
        p.terlempar = { x0: p.x, y0: p.y, x1: q.x, y1: q.y, t: 0 };
      }
      for (let i = 0; i < 40; i++) partikel.push(percikan(c.x, c.y - 20, acak(['#3a2a5a', '#120a20', '#a080ff']), 320));
      G.goyang = 1.1; G.kilat = 0.55; Snd.main('dentum'); Snd.main('raung');
    }
    if (this.ledak) for (const p of tim) {
      const h = p.terlempar; if (!h) continue;
      h.t = Math.min(1, h.t + (dt || 1 / 60) / 0.4);
      const e = 1 - (1 - h.t) * (1 - h.t);
      p.x = lerp(h.x0, h.x1, e); p.y = lerp(h.y0, h.y1, e); p.poseAngkat = Math.sin(h.t * Math.PI) * 30;
      if (h.t >= 1) { p.terlempar = null; p.poseAngkat = 0; if (!p.tumbang) { p.tumbang = true; p.hp = 0; p.bangkit = 0; p.terhempas = true; Snd.main('tumbang'); } }
    }
    if (k >= 0.7) G.fokus = { x: c.x, y: c.y - 20, z: Math.max(0.5, cam.z * 0.995) };
  },
  selesai() {
    if (L.bosMurni) { L.bosMurni.x = this.c.x; L.bosMurni.y = this.c.y; }
    for (const p of tim) { if (p.terlempar) { p.x = p.terlempar.x1; p.y = p.terlempar.y1; p.terlempar = null; } p.poseAngkat = 0; if (!p.tumbang) { p.tumbang = true; p.hp = 0; p.bangkit = 0; p.terhempas = true; } }
    G.fokus = null;
  },
});
function pecahKubahAlat() {
  const a = L.alat;
  a.kubah = false; a.pecah = performance.now() / 1000;
  for (let i = 0; i < 26; i++) partikel.push({ x: a.x + rnd(-40, 40), y: a.y - rnd(0, 50), vx: rnd(-170, 170), vy: rnd(-200, -20), g: 280, t: 0, tMax: rnd(0.6, 1.1), uk: rnd(3, 6), warna: acak(['#c9a8ff', '#ffffff', '#8fd0ff']), jenis: 'kotak', putar: rnd(0, 6) });
  Snd.main('tink');
}

// ---------- fase TAHAN: "Tahan perhatian Arka" (tanpa bar HP, tanpa game over) ----------
function mulaiTahan() {
  if (!L.penjagaFinal) AKSI_PERBATASAN.penjagaDatang();
  AKSI_PERBATASAN.belenggu(); AKSI_PERBATASAN.pahlawanBangkit(); AKSI_PERBATASAN.lendiSelinap();
  musuh = []; bahaya = []; peluru = peluru.filter(b => b.pihak !== 'musuh');
  L.bosMurni = null; L.bosTidur = null;
  const e = buatMusuh('arkaBelenggu', L.bosXY.x, L.bosXY.y, 1);
  e.muncul = 0; e.cd = 2.2; e.diserangT = 0; e.serap = 0;
  musuh.push(e);
  const jalur = titikLendiTahan();
  // damage yang dibutuhkan: porsi nyawa Arka saat bertarung (ikut kesulitan, ukuran tim, dan kurva level)
  const target = Math.max(200, MUSUH.arka.hp * (L.pengaliNyawa || 1) * (typeof kurvaLevel === 'function' ? kurvaLevel().bos : 1) * TAHAN.porsi);
  L.tahan = { k: 0, target, jalur, tahap: 0, nTahap: Math.max(1, jalur.length - 2), bangkitT: 0, selesai: false, kataK: 0, serbuN: 0, tarikT: TAHAN.tarik, sorotN: 0 };
  L.serbu = []; L.rantaiPutus = 0;
  (L.penjagaFinal || []).forEach((o, i) => { o.serbuT = 1.5 + i * 1.4; o.x0 = o.x; o.y0 = o.y; }); // bergiliran
  L.musikPaksa = 'bosArka';
  kata('fajar', 'Serang dia terus! Selama ia melawan kalian, segel kami bertahan!', 3.2);
  pasangBanner('Tahan Arka! Serang terus', 2.4);
  if (L.tester) L.tester.tahan = true;
}
function titikLendiTahan() {
  const b = L.batuLendi, pusat = L.bosXY, jalur = [];
  for (const q of b) { // sisi batu yang membelakangi Arka
    const dx = q.x - pusat.x, dy = q.y - pusat.y, d = Math.hypot(dx, dy) || 1;
    jalur.push(titikBebasDekat(q.x + dx / d * 0.95 * T, q.y + dy / d * 0.95 * T, 10));
  }
  if (L.alat) jalur.push(titikBebasDekat(L.alat.x - 0.2 * T, L.alat.y + 1.6 * T, 10));
  return jalur;
}
// dipanggil updateAlur (main.js) selama L.tahan; mengganti cek kalah & zona
function alurTahan(dt) {
  const t = L.tahan;
  if (t.selesai) return;
  const e = musuh.find(q => q.jenis === 'arkaBelenggu');
  if (!e) return;
  // semua tumbang: Penjaga tetap menahan, Lendi bersembunyi, tim bangkit sendiri
  if (tim.length && tim.every(p => p.tumbang && !(p.bungaT > 0))) {
    t.bangkitT += dt;
    if (t.bangkitT >= TAHAN.bangkit) { t.bangkitT = 0; for (const p of tim) bangkitkanPemain(p, 0.6, 2); pasangBanner('Bangkit lagi!', 1.6); }
  } else t.bangkitT = 0;
  t.k = Math.min(1, (e.serap || 0) / t.target);
  updateSerbuPenjaga(dt, e);
  // Arka menyentak segel: getar, satu rantai berkedip, Penjaga terdorong mundur sedikit demi sedikit
  t.tarikT -= dt;
  if (t.tarikT <= 0) {
    t.tarikT = TAHAN.tarik * rnd(0.8, 1.2);
    t.sentak = nowW(); t.sentakKe = Math.floor(Math.random() * 4);
    G.goyang = Math.max(G.goyang || 0, 0.25 + t.k * 0.3); Snd.main('raung');
    const pj = (L.penjagaFinal || [])[t.sentakKe];
    if (pj) for (let i = 0; i < 8; i++) partikel.push(percikan(pj.x, pj.y - 16, WARNA_PENJAGA[pj.jenis], 110));
  }
  for (const o of L.penjagaFinal || []) { // mundur menurut kemajuan (segel makin lemah)
    if (o.x0 == null) continue;
    const dx = o.x0 - L.bosXY.x, dy = o.y0 - L.bosXY.y, d = Math.hypot(dx, dy) || 1;
    o.x = o.x0 + dx / d * TAHAN.mundur * t.k; o.y = o.y0 + dy / d * TAHAN.mundur * t.k;
  }
  const ucap = [[0.15, 'arka', 'Belenggu ini tidak akan bertahan lama!'], [0.45, 'senja', 'Cahaya kami mulai redup!'], [0.8, 'tirta', 'Dia terlalu kuat… tahan sebentar lagi!']];
  while (t.kataK < ucap.length && t.k >= ucap[t.kataK][0]) { const [, s, x] = ucap[t.kataK++]; kata(s, x); }
  const q = L.lendi;
  if (q) { const j = t.jalur[t.tahap] || L.mulai; q.x = j.x; q.y = j.y; q.lompatTinggi = 0; q.mengendap = 'beku'; q.wajah = 'biasa'; q.hadap = 0; }
  // tahap tercapai → jeda, sorot Lendi melompat ke batu berikutnya
  if (t.tahap < t.nTahap - 0 && t.tahap + 1 < t.jalur.length - 1 && t.k >= (t.tahap + 1) / (t.nTahap + 1)) { sorotLendi(); return; }
  if (t.k >= 1) selesaiTahan();
}
// Sinema singkat: dunia berhenti, kamera ke Lendi; ia melompat ke batu berikutnya, Arka hampir menoleh, Lendi membeku.
const UCAP_LOMPAT = ['Aku cuma batu… batu yang berjalan pelan…', 'Jangan lihat ke sini, jangan lihat ke sini…', 'Sedikit lagi… sedikit lagi…'];
function sorotLendi() {
  const t = L.tahan, q = L.lendi, dari = t.jalur[t.tahap], ke = t.jalur[t.tahap + 1];
  t.tahap++; t.sorotN++;
  if (!q || !dari || !ke) return;
  sinema({
    lama: 2,
    mulai() { G.fokus = { x: (dari.x + ke.x) / 2, y: (dari.y + ke.y) / 2, z: cam.z * 1.35 }; q.wajah = 'biasa'; q.mengendap = 'jalan'; Snd.main('pilih'); },
    tiap(k, dt) {
      const g = clamp((k - 0.1) / 0.45, 0, 1);
      q.x = lerp(dari.x, ke.x, g); q.y = lerp(dari.y, ke.y, g); q.lompatTinggi = Math.sin(g * Math.PI) * 18; q.gerak = (q.gerak || 0) + (dt || 1 / 60);
      if (k >= 0.6 && !this.toleh) { this.toleh = true; q.wajah = 'kaget'; q.mengendap = 'beku'; q.lompatTinggi = 0; L.arkaMelirik = nowW(); kata('arka', '…?', 1.2); Snd.main('tink'); }
    },
    selesai() { G.fokus = null; q.x = ke.x; q.y = ke.y; q.lompatTinggi = 0; kata('lendi', UCAP_LOMPAT[(t.sorotN - 1) % UCAP_LOMPAT.length], 2.6); },
  })(() => {});
}
// Penjaga menyerang Arka dengan elemennya: air (Tirta), sinar matahari (Senja), serpih es (Himawan), petir (Fajar)
function updateSerbuPenjaga(dt, e) {
  const BUNYI = { tirta: 'ombak', senja: 'sembur', himawan: 'kristal', fajar: 'petir' };
  for (const o of L.penjagaFinal || []) {
    o.serbuT = (o.serbuT ?? 2) - dt;
    if (o.serbuT > 0) continue;
    o.serbuT = SERBU_PENJAGA.jeda + L.tahan.k * SERBU_PENJAGA.tambahJeda + rnd(-0.6, 0.6);
    L.serbu.push({ jenis: o.jenis, x0: o.x, y0: o.y - dadaPenjaga(o) * 1.2, t: 0, kena: false });
    o.serbuKilat = nowW();
    Snd.main(BUNYI[o.jenis] || 'sembur');
  }
  for (const s of L.serbu) {
    s.t += dt;
    if (!s.kena && s.t >= (s.jenis === 'fajar' ? 0.08 : SERBU_PENJAGA.lama)) {
      s.kena = true; L.tahan.serbuN++;
      e.cd = (e.cd || 0) + SERBU_PENJAGA.tunda; e.kilat = 0.1; // jurus Arka berikutnya tertunda
      for (let i = 0; i < 12; i++) partikel.push(percikan(e.x + rnd(-14, 14), e.y - 24 + rnd(-14, 14), WARNA_PENJAGA[s.jenis], 150));
      efek.push({ jenis: 'aura', x: e.x, y: e.y - 20, r: 46, t: 0, tMax: 0.35 });
    }
  }
  L.serbu = L.serbu.filter(s => s.t < SERBU_PENJAGA.lama + 0.35);
}
function gambarSerbuPenjaga(wkt, sasaran) {
  if (!L.serbu || !sasaran) return;
  const bx = sasaran.x, by = sasaran.y - 24;
  for (const s of L.serbu) {
    const w = WARNA_PENJAGA[s.jenis];
    if (s.jenis === 'fajar') { // petir zigzag sekejap
      const a = clamp(1 - s.t / 0.4, 0, 1); if (a <= 0) continue;
      ctx.globalAlpha = a; ctx.strokeStyle = w; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s.x0, s.y0);
      for (let i = 1; i < 7; i++) { const f = i / 7; ctx.lineTo(lerp(s.x0, bx, f) + Math.sin(i * 7.3 + s.x0) * 12, lerp(s.y0, by, f) + Math.cos(i * 5.1) * 12); }
      ctx.lineTo(bx, by); ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.globalAlpha = 1;
      continue;
    }
    const f = clamp(s.t / SERBU_PENJAGA.lama, 0, 1);
    if (s.kena) continue;
    const x = lerp(s.x0, bx, f), y = lerp(s.y0, by, f) - Math.sin(f * Math.PI) * 26, sud = Math.atan2(by - s.y0, bx - s.x0);
    for (let i = 4; i >= 0; i--) { // ekor
      const g = Math.max(0, f - i * 0.05), tx = lerp(s.x0, bx, g), ty = lerp(s.y0, by, g) - Math.sin(g * Math.PI) * 26;
      ctx.globalAlpha = 0.5 - i * 0.09; ctx.fillStyle = w; ctx.beginPath(); ctx.arc(tx, ty, 7 - i, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.save(); ctx.translate(x, y); ctx.rotate(sud);
    if (s.jenis === 'himawan') { ctx.fillStyle = '#dff6ff'; ctx.strokeStyle = '#7cc8f0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -6); ctx.lineTo(-4, 0); ctx.lineTo(-8, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    else if (s.jenis === 'senja') { ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ff8a3a'; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + wkt * 4; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 11, Math.sin(a) * 11); ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); ctx.stroke(); } }
    else { ctx.fillStyle = '#bfe9ff'; ctx.strokeStyle = '#3a8ac0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(-2, -2, 4, Math.PI, Math.PI * 1.6); ctx.stroke(); }
    ctx.restore();
  }
}
function selesaiTahan() {
  const t = L.tahan;
  t.selesai = true; t.k = 1; L.serbu = [];
  musuh = []; bahaya = []; peluru = peluru.filter(b => b.pihak !== 'musuh');
  L.pusaran = L.pusaran.filter(q => !q.arka);
  L.bosMurni = bonekaBos('arka', L.bosXY.x, L.bosXY.y, 'belenggu');
  for (const p of tim) bangkitkanPemain(p, 0.5, 2);
  urutan([
    sinema(SEGEL_PECAH()),
    next => mulaiCerita(adeganPerbatasan('lupa'), next),
    next => mulaiCerita(adeganPerbatasan('akhir'), next),
    sinema(ARKA_TERSEDOT()),
    next => mulaiCerita(adeganPerbatasan('runtuh'), next),
    sinema(DIMENSI_RUNTUH()),
    next => { L.musikPaksa = undefined; mulaiCerita(adeganPerbatasan('pulang'), next); },
    next => mulaiCerita(adeganPerbatasan('tamat'), next),
    next => adaManusia() && adeganPerbatasan('tamat') && CERITA.kredit ? sinema(ADEGAN_KREDIT())(next) : next(),
  ], () => {
    L.tamat = true; if (L.lendi) { L.lendi.dikendali = false; L.lendi.masukPortal = false; }
    for (const p of tim) { p.masukPortal = false; p.pusingSinema = 0; }
    selesaiLevel();
  });
}
// ---------- KREDIT (pemilik 19-12-2026: gambar monumen & patung Lendi tidak boleh hilang karena sekali ketuk) ----------
// Sinema bertahan (def.tahan, sinema.js): monumen di kiri, teks CERITA.kredit bergulir di kanan. Ketuk = maju KREDIT.loncat dtk,
// tombol Lewati (kanan atas) = langsung ke penutup. Penutup bertahan sampai ada ketukan setelah KREDIT.jeda dtk.
// Tanpa pemain manusia (bot/sim) atau Arena Tester tanpa "Putar cerita": dilewati.
const KREDIT = { laju: 38, loncat: 3, jeda: 1.6, minLama: 18 };
function isiKredit() {
  const K = CERITA.kredit, isi = [];
  isi.push({ jenis: 'judul', teks: K.judul, h: 70 });
  const bagian = (judul, baris) => { if (!baris.length) return; isi.push({ jenis: 'bagian', teks: judul, h: 44 }); isi.push(...baris); isi.push({ jenis: 'jarak', h: 26 }); };
  bagian(K.tim, [...tim].sort((a, b) => a.slot - b.slot).map(p => {
    const w = p.lv && punyaWarisan(p.lv) && WARISAN[p.peranId] && WARISAN[p.peranId][p.lv.warisan];
    return { jenis: 'tim', p, teks: 'P' + (p.slot + 1) + ' · ' + PERAN[p.peranId].nama, sub: w ? w.nama : '', h: 62 };
  }));
  bagian(K.tokoh.judul, K.tokoh.baris.map(([teks, sub]) => ({ jenis: 'baris', teks, sub, h: 44 })));
  bagian(K.perjalanan, LEVEL.map(l => {
    const z = l.zona.find(z => z.bos), j = z && z.gelombang[0] && z.gelombang[0][0] && z.gelombang[0][0][0];
    return { jenis: 'baris', teks: l.nama, sub: j && MUSUH[j] ? MUSUH[j].nama : '', h: 44 };
  }));
  for (const b of K.tambahan || []) bagian(b.judul, (b.baris || []).map(([teks, sub]) => ({ jenis: 'baris', teks, sub: sub || '', h: 44 })));
  if (K.penutup) isi.push({ jenis: 'penutup', teks: K.penutup, h: 60 });
  return isi;
}
const ADEGAN_KREDIT = () => ({
  kredit: true, tahan: true, lama: KREDIT.minLama, tombol: null, lepas: false,
  mulai() {
    this.isi = isiKredit();
    this.tinggi = this.isi.reduce((s, b) => s + b.h, 0);
    this.lama = Math.max(KREDIT.minLama, (this.tinggi + H * 0.9) / KREDIT.laju);
    G.fokus = null; L.musikPaksa = 'lembah';
  },
  ketuk(x, y) {
    if (this.t < 0.8) return; // ketukan terakhir dialog tidak langsung menggulir
    if (this.t < this.lama) {
      const b = this.tombol;
      if (b && x != null && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) this.t = this.lama;
      else this.t = Math.min(this.lama, this.t + KREDIT.loncat);
    } else if (this.t - this.lama >= KREDIT.jeda) this.lepas = true;
  },
  lewati() { if (this.t >= 0.8 && this.t < this.lama) this.t = this.lama; },
  selesai() { L.musikPaksa = undefined; },
  layar(k, wkt) { gambarKredit(this, wkt); },
});
function gambarKredit(s, wkt) {
  gambarLatarHikayat(true); // perkamen polos
  // kiri: monumen + patung kecil Lendi (ilustrasi 'monumen' hikayat.js), membesar pelan
  const ah = H - 24, lebarIl = Math.min(W * 0.62, ah * 0.86 * 0.82 * 2.3) + 24;
  const sk = Math.min(0.95, W * 0.52 / lebarIl) * (1 + 0.05 * Math.min(1, s.t / s.lama));
  ctx.save(); ctx.translate(W * 0.28, H / 2); ctx.scale(sk, sk); ctx.translate(-W / 2, -H / 2);
  ilustrasiPatung({ y0: 12, y1: 12 + ah, h: ah, cx: W / 2 }, s.t + 1.2, wkt, 0, true);
  ctx.restore();
  const x0 = W * 0.56, x1 = W * 0.97, cx = (x0 + x1) / 2, atas = 10, bawah = H - 10;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (s.t < s.lama) {
    let y = H * 0.9 - s.t * KREDIT.laju;
    ctx.save(); ctx.beginPath(); ctx.rect(x0 - 20, atas, x1 - x0 + 40, bawah - atas); ctx.clip();
    for (const b of s.isi) {
      const tengah = y + b.h / 2;
      if (tengah > atas - 60 && tengah < bawah + 60) {
        ctx.globalAlpha = clamp((tengah - atas) / 50, 0, 1) * clamp((bawah - tengah) / 50, 0, 1);
        gambarBlokKredit(b, cx, y, wkt);
      }
      y += b.h;
    }
    ctx.restore(); ctx.globalAlpha = 1;
    // tombol Lewati
    const tw = 92, th = 28; s.tombol = { x: W - tw - 10, y: 10, w: tw, h: th };
    ctx.fillStyle = 'rgba(74,50,24,0.18)'; kotakBulat(s.tombol.x, s.tombol.y, tw, th, 8); ctx.fill();
    ctx.font = 'bold 13px system-ui, sans-serif'; ctx.fillStyle = TINTA; ctx.fillText('Lewati ⏩', s.tombol.x + tw / 2, s.tombol.y + th / 2 + 1);
    return;
  }
  s.tombol = null;
  // penutup: judul besar bertahan sampai pemain mengetuk
  const a = clamp((s.t - s.lama) / 1.2, 0, 1), teks = String(CERITA.kredit.akhir || '').split(' — ');
  ctx.globalAlpha = a; ctx.fillStyle = TINTA;
  const fs = Math.min(40, (x1 - x0) / Math.max(6, teks[0].length * 0.62));
  ctx.font = 'bold ' + fs + 'px Georgia, serif'; ctx.fillText(teks[0], cx, H * 0.42);
  if (teks[1]) { ctx.font = 'italic ' + Math.round(fs * 0.7) + 'px Georgia, serif'; ctx.fillText('— ' + teks[1].replace(/\.$/, '') + ' —', cx, H * 0.42 + fs * 1.2); }
  if (s.t - s.lama >= KREDIT.jeda) {
    ctx.globalAlpha = 0.45 + 0.35 * Math.sin(wkt * 3); ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('ketuk untuk lanjut', cx, H * 0.42 + fs * 2.6);
  }
  ctx.globalAlpha = 1;
}
function gambarBlokKredit(b, cx, y, wkt) {
  ctx.fillStyle = TINTA;
  if (b.jenis === 'judul') { ctx.font = 'bold 30px Georgia, serif'; ctx.fillText(b.teks, cx, y + 34); }
  else if (b.jenis === 'bagian') {
    ctx.font = 'bold 16px Georgia, serif'; ctx.fillStyle = '#7a5a2a'; ctx.fillText(b.teks, cx, y + 22);
    const w = ctx.measureText(b.teks).width / 2 + 12; ctx.strokeStyle = 'rgba(122,90,42,0.5)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - w - 40, y + 22); ctx.lineTo(cx - w, y + 22); ctx.moveTo(cx + w, y + 22); ctx.lineTo(cx + w + 40, y + 22); ctx.stroke();
  } else if (b.jenis === 'tim') {
    const p = b.p, px = cx - 92;
    ctx.fillStyle = WARNA_SLOT[p.slot]; ctx.globalAlpha *= 0.25; ctx.beginPath(); ctx.ellipse(px, y + 50, 17, 6, 0, 0, TAU); ctx.fill(); ctx.globalAlpha /= 0.25;
    gambarPahlawan(p.peranId, px, y + 44, 1.05, Math.PI / 2, 0, 0, { lv: p.lv, diam: true });
    ctx.textAlign = 'left'; ctx.fillStyle = WARNA_SLOT[p.slot]; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.fillText(b.teks, px + 28, y + 24);
    if (b.sub) { ctx.fillStyle = '#7a5a2a'; ctx.font = 'italic 13px Georgia, serif'; ctx.fillText(b.sub, px + 28, y + 43); }
    ctx.textAlign = 'center';
  } else if (b.jenis === 'baris') {
    ctx.font = 'bold 16px Georgia, serif'; ctx.fillText(b.teks, cx, y + 15);
    if (b.sub) { ctx.fillStyle = '#7a5a2a'; ctx.font = 'italic 12px Georgia, serif'; ctx.fillText(b.sub, cx, y + 32); }
  } else if (b.jenis === 'penutup') { ctx.font = 'italic 17px Georgia, serif'; ctx.fillText(b.teks, cx, y + 30); }
}
// Segel empat penjuru kalah: Arka (wujud Hampa) menghimpun kekuatan besar, keempat rantai putus satu per satu, ledakan
// melempar Penjaga yang lalu tergeletak pusing. Arka bebas melayang. Disangka Arka menang (usul pemilik 19-12-2026).
const PECAH = { himpun: 0.5, putus: 0.045, ledak: 0.7 };
const SEGEL_PECAH = () => ({
  lama: 5.2,
  mulai() { G.fokus = { x: L.bosXY.x, y: L.bosXY.y - 20, z: cam.z * 1.15 }; L.musikPaksa = null; Snd.main('raung'); this.sentak = 0; },
  tiap(k, dt) {
    const c = L.bosXY;
    if (k < PECAH.himpun) { // menghimpun: Hampa tersedot ke Arka, rantai menegang bergiliran, Penjaga terdorong
      const f = k / PECAH.himpun;
      G.goyang = Math.max(G.goyang || 0, 0.15 + f * 0.6);
      for (let i = 0; i < 2 + f * 4; i++) { const s = rnd(0, TAU), r = rnd(110, 240); partikel.push({ x: c.x + Math.cos(s) * r, y: c.y - 20 + Math.sin(s) * r, vx: -Math.cos(s) * r * 2.4, vy: -Math.sin(s) * r * 2.4, t: 0, tMax: 0.4, uk: rnd(2, 5), warna: acak(['#2a1a40', '#a080ff', '#120a20', '#e0c8ff']) }); }
      this.sentak -= dt || 0;
      if (this.sentak <= 0 && L.tahan) { this.sentak = 0.32 - f * 0.18; L.tahan.sentakKe = (L.tahan.sentakKe + 1 || 0) % 4; L.tahan.sentak = nowW(); Snd.main('tink'); }
      for (const o of L.penjagaFinal || []) { const dx = o.x - c.x, dy = o.y - c.y, d = Math.hypot(dx, dy) || 1, v = 10 * (dt || 0); o.x += dx / d * v; o.y += dy / d * v; }
      if (f > 0.3 && !this.raung) { this.raung = true; Snd.main('raung'); }
    }
    const n = k < PECAH.himpun ? 0 : Math.min(4, 1 + Math.floor((k - PECAH.himpun) / PECAH.putus));
    while ((L.rantaiPutus || 0) < n) {
      const o = (L.penjagaFinal || [])[L.rantaiPutus++];
      G.goyang = Math.max(G.goyang || 0, 0.5); G.kilat = 0.15; Snd.main('petir');
      if (o) for (let i = 0; i < 14; i++) partikel.push(percikan(lerp(o.x, L.bosXY.x, 0.5), lerp(o.y, L.bosXY.y, 0.5) - 20, WARNA_PENJAGA[o.jenis], 200));
    }
    if (k >= PECAH.ledak && !this.lepas) {
      this.lepas = true; L.belenggu = false; L.gelombangHampa = nowW();
      G.fokus = { x: L.bosXY.x, y: L.bosXY.y - 10, z: batasZoom().min * 0.85, lebar: true }; // mundur: keempat Penjaga terlihat terhempas
      const b = L.bosMurni; if (b) { b.boneka = 'hampa'; b.ubah = nowW(); }
      for (const o of L.penjagaFinal || []) { const dx = o.x - L.bosXY.x, dy = o.y - L.bosXY.y, d = Math.hypot(dx, dy) || 1; o.terhempas = { x0: o.x, y0: o.y, x1: o.x + dx / d * 45, y1: o.y + dy / d * 45 }; }
      for (const p of tim) p.pusingSinema = nowW(); // gelombang yang sama membuat para pahlawan pusing (pemilik 19-12-2026)
      for (let i = 0; i < 50; i++) partikel.push(percikan(c.x, c.y - 20, acak(['#3a2a5a', '#120a20', '#a080ff', '#ffffff']), 360));
      G.goyang = 1.2; G.kilat = 0.55; Snd.main('dentum'); Snd.main('raung');
    }
    if (this.lepas) for (const o of L.penjagaFinal || []) {
      const h = o.terhempas; if (!h) continue;
      const g = clamp((k - PECAH.ledak) / 0.12, 0, 1); o.x = lerp(h.x0, h.x1, g); o.y = lerp(h.y0, h.y1, g); o.lemah = true;
      if (g >= 1 && !o.pusing) o.pusing = nowW();
    }
  },
  dunia(k, wkt) { // aura kekuatan Hampa yang membesar di sekeliling Arka, kilat ungu ke segala arah
    if (k >= PECAH.ledak) return;
    const c = L.bosXY, f = clamp(k / PECAH.himpun, 0, 1), r = 30 + f * 90 + Math.sin(wkt * 20) * 6 * f;
    const g = ctx.createRadialGradient(c.x, c.y - 24, 4, c.x, c.y - 24, r);
    g.addColorStop(0, 'rgba(10,4,20,' + (0.3 + 0.5 * f) + ')'); g.addColorStop(0.7, 'rgba(120,70,220,' + 0.35 * f + ')'); g.addColorStop(1, 'rgba(120,70,220,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y - 24, r, 0, TAU); ctx.fill();
    for (let i = 0; i < 3; i++) { // cincin menyusut ke Arka
      const u = (wkt * 1.5 + i / 3) % 1;
      ctx.strokeStyle = 'rgba(200,160,255,' + (0.6 * u * f) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(c.x, c.y - 24, 20 + (1 - u) * 150, 0, TAU); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(230,210,255,' + (0.4 + 0.5 * f) + ')'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 2 + f * 5; i++) { // kilat
      const a = Math.floor(wkt * 12) * 1.7 + i * 2.3; let x = c.x, y = c.y - 24;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let j = 0; j < 4; j++) { x += Math.cos(a + Math.sin(j * 3 + i) * 0.8) * 22 * (0.6 + f); y += Math.sin(a + Math.cos(j * 2 + i) * 0.8) * 16 * (0.6 + f); ctx.lineTo(x, y); }
      ctx.stroke();
    }
  },
  selesai() {
    G.fokus = null; L.belenggu = false; L.rantaiPutus = 4; L.musikPaksa = 'bosArka';
    for (const o of L.penjagaFinal || []) { const h = o.terhempas; if (h) { o.x = h.x1; o.y = h.y1; } if (!o.pusing) o.pusing = nowW(); }
    for (const p of tim) if (!p.pusingSinema) p.pusingSinema = nowW();
  },
});
// Kristal terpasang: retakan Hampa melebar, segala sesuatu tersedot ke arahnya, Arka terseret masuk dan lenyap. Dimensi mulai
// runtuh (L.runtuh). Penjaga bangun dari pusingnya.
const ARKA_TERSEDOT = () => ({
  lama: 3.4,
  mulai() {
    AKSI_PERBATASAN.arkaTerseret();
    L.hampa = { a: L.hampa ? nilaiAnim(L.hampa) : 1, b: 2.6, t0: nowW(), lama: 2.8 };
    const r = titikRetakan(), b = L.bosMurni || L.bosXY;
    G.fokus = { x: (r.x + b.x) / 2, y: (r.y + b.y) / 2 - 10, z: Math.max(0.45, cam.z * 0.85) };
    L.musikPaksa = null; Snd.main('sembur'); Snd.main('raung');
    for (const o of L.penjagaFinal || []) o.pusing = null;
    for (const p of tim) p.pusingSinema = 0;
  },
  tiap(k) {
    const r = titikRetakan();
    G.goyang = Math.max(G.goyang || 0, 0.35 + k * 0.5);
    for (let i = 0; i < 4; i++) { // puing & cahaya tersedot ke retakan
      const s = rnd(0, TAU), d = rnd(4, 11) * T, x = r.x + Math.cos(s) * d, y = r.y + Math.sin(s) * d * 0.7;
      partikel.push({ x, y, vx: (r.x - x) * 1.6, vy: (r.y - y) * 1.6, t: 0, tMax: 0.6, uk: rnd(3, 7), warna: acak(['#6a6478', '#9a90b0', '#a080ff', '#3a2a5a']), jenis: Math.random() < 0.5 ? 'kotak' : undefined, putar: rnd(0, 6) });
    }
    if (k >= 0.8 && !this.lenyap) {
      this.lenyap = true; L.bosMurni = null; L.runtuh = nowW();
      G.kilat = 0.6; G.goyang = 1.2; Snd.main('dentum');
      for (let i = 0; i < 40; i++) partikel.push(percikan(r.x, r.y, acak(['#ffffff', '#a080ff', '#120a20']), 300));
    }
  },
  dunia(k, wkt) { // garis isapan berpilin menuju retakan
    const r = titikRetakan();
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const u = (wkt * 1.2 + i / 14) % 1, a = i * 2.4 + wkt * 0.8, d = (1 - u) * 10 * T + T;
      ctx.strokeStyle = 'rgba(200,170,255,' + (0.55 * u) + ')'; ctx.lineWidth = 2 + 3 * u;
      ctx.beginPath(); ctx.arc(r.x, r.y, d, a, a + 0.5 + u * 0.6); ctx.stroke();
    }
  },
  selesai() { G.fokus = null; L.bosMurni = null; if (!L.runtuh) L.runtuh = nowW(); const q = L.lendi; if (q) q.wajah = 'kaget'; },
});
const titikRetakan = () => L.alat ? { x: L.alat.x + RETAKAN_HAMPA.dx, y: L.alat.y } : L.bosXY;
// Dimensi runtuh: semua (pahlawan, Lendi, Penjaga) berlari menjauhi Hampa; potong ke portal pulang, satu per satu masuk,
// lalu portal hancur dan layar memutih.
const RUNTUH = { lari: 2.4, masuk: 2.7, jeda: 0.22, hancur: 4.7 };
const DIMENSI_RUNTUH = () => ({
  lama: 6.2,
  mulai() {
    AKSI_PERBATASAN.jalanPulang();
    if (!L.runtuh) L.runtuh = nowW();
    L.musikPaksa = null;
    this.orang = [...tim, ...(L.lendi ? [L.lendi] : []), ...(L.penjagaFinal || [])];
    for (const o of this.orang) { const q = titikBebasDekat(o.x - 7 * T, o.y + rnd(-20, 20), o.r || 12); o.lari = { x0: o.x, y0: o.y, x1: q.x, y1: q.y }; }
    this.z = Math.max(0.45, cam.z * 0.8);
    Snd.main('raung');
  },
  tiap(k) {
    const t = k * this.lama, P = L.portalPulang;
    G.goyang = Math.max(G.goyang || 0, 0.5);
    if (Math.random() < 0.5) Snd.main('dentum');
    // puing berjatuhan di sekitar kamera
    for (let i = 0; i < 2; i++) partikel.push({ x: cam.x + rnd(-W, W) / cam.z * 0.6, y: cam.y - H / cam.z * 0.6, vx: rnd(-40, 40), vy: rnd(260, 420), t: 0, tMax: rnd(0.6, 1.1), uk: rnd(3, 7), warna: acak(['#6a6478', '#4a4458', '#9a90b0']), jenis: 'kotak', putar: rnd(0, 6) });
    if (t < RUNTUH.lari) {
      const f = t / RUNTUH.lari, e = f * (2 - f);
      let cx = 0, cy = 0;
      for (const o of this.orang) { o.x = lerp(o.lari.x0, o.lari.x1, e); o.y = lerp(o.lari.y0, o.lari.y1, e); o.hadap = Math.PI; o.gerak = (o.gerak || 0) + 0.1; cx += o.x; cy += o.y; }
      G.fokus = { x: cx / this.orang.length - 2 * T, y: cy / this.orang.length, z: this.z };
      return;
    }
    if (!P) return;
    if (!this.potong) { // potong ke portal pulang: rombongan tiba dari timur
      this.potong = true; G.kilat = 0.7;
      this.orang.forEach((o, i) => { const q = titikBebasDekat(P.x + (2.6 + (i % 4) * 0.7) * T, P.y + ((i % 3) - 1) * 0.8 * T, o.r || 12); o.lari = { x0: q.x, y0: q.y, x1: P.x, y1: P.y, t: RUNTUH.masuk + i * RUNTUH.jeda }; o.x = q.x; o.y = q.y; });
      G.fokus = { x: P.x + 1.5 * T, y: P.y, z: cam.z }; aturKamera(true);
      L.runtuhPortal = nowW();
    }
    for (const o of this.orang) {
      if (o.masukPortal) continue;
      const f = clamp((t - o.lari.t) / 0.45, 0, 1);
      o.x = lerp(o.lari.x0, o.lari.x1, f); o.y = lerp(o.lari.y0, o.lari.y1, f); o.hadap = Math.PI;
      if (f >= 1) { o.masukPortal = true; for (let i = 0; i < 10; i++) partikel.push(percikan(P.x, P.y, '#fff1b8', 140)); Snd.main('pop'); }
    }
    if (t >= RUNTUH.hancur && !L.portalHancur) { L.portalHancur = nowW(); G.goyang = 1.2; Snd.main('dentum'); Snd.main('petir'); }
  },
  layar(k) {
    const t = k * this.lama;
    if (t > RUNTUH.hancur + 0.5) { // memutih, kembali ke Arunika
      const f = clamp((t - RUNTUH.hancur - 0.5) / 0.9, 0, 1);
      ctx.fillStyle = 'rgba(255,252,240,' + f + ')'; ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = f; ctx.font = 'bold ' + Math.round(clamp(H * 0.05, 14, 24)) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      teksTepi('Kembali ke Arunika…', W / 2, H * 0.5, '#5a4630', 'rgba(255,255,255,0.9)', 4); ctx.globalAlpha = 1;
    }
  },
  selesai() { G.fokus = null; for (const o of this.orang) { o.masukPortal = true; o.lari = null; } },
});

// ---------- aksi naskah (digabung ke AKSI_CERITA) ----------
const nowW = () => performance.now() / 1000;
const AKSI_PERBATASAN = {
  lendiLambai() { const q = L && L.lendi; if (q) { q.wajah = 'bingung'; q.lambai = nowW(); } },
  lendiMinggir() {
    const q = L && L.lendi, b = L && L.batuLendi[0];
    if (q && b) lendiLoncat(b.x - 0.9 * T, b.y + 0.6 * T);
  },
  sunyi() { if (L) L.musikPaksa = null; },
  // Arka berdiri lagi, membuka pembatas alat; Hampa membesar, arena memudar kelabu
  arkaHampa() {
    if (!L) return;
    const b = L.bosMurni || (L.bosMurni = bonekaBos('arka', L.bosXY.x, L.bosXY.y, 'hampa'));
    b.boneka = 'hampa'; b.ubah = nowW();
    L.hampa = { a: 0.2, b: 1, t0: nowW(), lama: 2.4 };
    L.pudarHampa = { a: 0, b: 0.85, t0: nowW(), lama: 3 };
    G.goyang = Math.max(G.goyang || 0, 0.5); G.kilat = 0.2; Snd.main('raung');
  },
  // gelombang hitam: semua pahlawan terhempas ke tepi arena (sinematik)
  hempas() {
    if (!L) return;
    const c = L.bosXY;
    for (const p of tim) {
      const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy) || 1, q = titikBebasDekat(c.x + dx / d * 6 * T, c.y + dy / d * 5 * T, p.r);
      p.x = q.x; p.y = q.y; p.vx = p.vy = 0;
      if (!p.tumbang) { p.tumbang = true; p.hp = 0; p.bangkit = 0; p.terhempas = true; }
    }
    efek.push({ jenis: 'aura', x: c.x, y: c.y, r: 7 * T, t: 0, tMax: 0.8 });
    for (let i = 0; i < 30; i++) partikel.push(percikan(c.x, c.y, '#3a2a5a', 260));
    G.goyang = Math.max(G.goyang || 0, 0.8); G.kilat = 0.35; Snd.main('dentum');
  },
  // keempat Penjaga menerobos masuk dan mengambil posisi di empat penjuru arena
  penjagaDatang() {
    if (!L) return;
    const t0 = nowW();
    L.penjagaFinal = (L.def.titikPenjuru || []).map(([x, y, j], i) => {
      const o = bonekaBos(j, (x + 0.5) * T, (y + 0.5) * T, 'murni');
      o.penjagaFinal = true; o.datang = t0 + i * 0.25; o.skala = SKALA_PENJAGA;
      o.hadap = Math.atan2(L.bosXY.y - o.y, L.bosXY.x - o.x);
      return o;
    });
    L.musikPaksa = 'bosArka';
    G.kilat = 0.2; Snd.main('ombak');
  },
  belenggu() { if (!L) return; L.belenggu = true; const b = L.bosMurni; if (b && b.jenis === 'arka') b.boneka = 'belenggu'; Snd.main('bangkit'); },
  pahlawanBangkit() { if (!L) return; for (const p of tim) { if (p.terhempas || p.tumbang) bangkitkanPemain(p, 1, 2); p.terhempas = false; } Snd.main('bangkit'); },
  lendiSelinap() {
    const q = L && L.lendi;
    if (!q || !L.tahan && !L.bosXY) return;
    q.dikendali = true; q.kristal = false;
    const j = titikLendiTahan();
    if (j[0]) { q.loncat = { x0: q.x, y0: q.y, k: 0 }; q.x = j[0].x; q.y = j[0].y; }
  },
  // "Kalian hanya menunda": Arka melepas satu tangan, Penjaga terdorong mundur
  arkaLepasTangan() {
    if (!L) return;
    for (const o of L.penjagaFinal || []) { const dx = o.x - L.bosXY.x, dy = o.y - L.bosXY.y, d = Math.hypot(dx, dy) || 1; o.x += dx / d * 20; o.y += dy / d * 20; }
    const b = L.bosMurni; if (b) { b.lepasTangan = true; b.hadap = Math.PI; }
    G.goyang = Math.max(G.goyang || 0, 0.3); Snd.main('raung');
  },
  // Lendi sudah berdiri di atas alat, kristal di tangan
  lendiDiAlat() {
    const q = L && L.lendi, a = L && L.alat;
    if (!q || !a) return;
    q.dikendali = true; q.loncat = { x0: q.x, y0: q.y, k: 0 }; q.x = a.x; q.y = a.y - 6; q.kristal = true; q.wajah = 'senang'; q.mengendap = null;
    q.lompatTinggi = 0;
  },
  arkaMenoleh() { const b = L && L.bosMurni; if (b) b.hadap = 0; Snd.main('tink'); },
  // Klik: kristal terpasang. Aliran Hampa & penopang padam, Penjaga melepas belenggu dan menjauh.
  klik() {
    if (!L) return;
    if (L.alat) { L.alat.kristal = nowW(); L.alat.kubah = false; }
    const q = L.lendi; if (q) q.kristal = false;
    L.belenggu = false; L.musikPaksa = null; L.serbu = [];
    for (const o of L.penjagaFinal || []) { const dx = o.x - L.bosXY.x, dy = o.y - L.bosXY.y, d = Math.hypot(dx, dy) || 1; o.x += dx / d * 40; o.y += dy / d * 40; }
    G.kilat = 0.3; Snd.main('klikAlat');
  },
  // Kristal terpasang, alat padam: dimensi mulai runtuh (lantai retak, getar, puing). Lubang Hampa yang melahap pulau
  // (L.runtuh) baru mulai saat Arka tersedot, supaya tidak menelan arena selama dialog.
  runtuhMulai() {
    if (!L) return;
    L.arenaRetak = true; G.goyang = Math.max(G.goyang || 0, 0.35); Snd.main('dentum');
    for (let i = 0; i < 16; i++) partikel.push({ x: cam.x + rnd(-W, W) / cam.z * 0.6, y: cam.y - H / cam.z * 0.6, vx: rnd(-40, 40), vy: rnd(260, 420), t: 0, tMax: rnd(0.6, 1.1), uk: rnd(3, 7), warna: acak(['#6a6478', '#4a4458', '#9a90b0']), jenis: 'kotak', putar: rnd(0, 6) });
  },
  // "LEPASKAN AKU!": retakan mulai melebar, tanah bergetar (tarikan sesungguhnya di sinema ARKA_TERSEDOT)
  hampaMenarik() {
    if (!L) return;
    L.hampa = { a: L.hampa ? nilaiAnim(L.hampa) : 1, b: 1.4, t0: nowW(), lama: 1.5 };
    G.goyang = Math.max(G.goyang || 0, 0.5); Snd.main('sembur');
  },
  // Hampa yang sudah diserap menarik Arka ke retakan
  arkaTerseret() {
    const b = L && L.bosMurni;
    if (!b || !L.alat) return;
    b.boneka = 'terseret'; b.terseret = { t0: nowW(), dari: { x: b.x, y: b.y }, ke: { x: L.alat.x + RETAKAN_HAMPA.dx, y: L.alat.y } };
    G.goyang = Math.max(G.goyang || 0, 0.6); Snd.main('sembur');
  },
  jalanPulang() { if (L) { L.jalanPulang = nowW(); if (L.lendi) L.lendi.dikendali = true; } },
};
Object.assign(AKSI_CERITA, AKSI_PERBATASAN);
// titik fokus kamera untuk baris naskah dengan `fokus` (cerita.js posPembicara)
function titikFokusCerita(nama) {
  if (!L) return null;
  if (nama === 'alat' && L.alat) return { x: L.alat.x - T, y: L.alat.y };
  if (nama === 'arena' && L.bosXY) return { x: L.bosXY.x, y: L.bosXY.y };
  if (nama === 'portal' && L.portalPulang) return { x: L.portalPulang.x, y: L.portalPulang.y };
  return null;
}
const nilaiAnim = o => o ? lerp(o.a, o.b, clamp((nowW() - o.t0) / o.lama, 0, 1)) : 0;

// =====================================================================
// GAMBAR
// =====================================================================
// petak dasar (dunia.js gambarDasarPeta): ruang hampa berbintang; di bawah tepi pulau tampak sisi batu yang menggantung
function gambarHampaPetak(g, x, y, r) {
  const px = x * T, py = y * T;
  g.fillStyle = (x + y) % 2 ? '#211e44' : '#1f1c40'; g.fillRect(px, py, T, T);
  for (let i = 0; i < 2; i++) if (r() < 0.45) { g.fillStyle = r() < 0.3 ? '#ffe8a8' : '#cfc8ff'; g.fillRect(px + r() * T, py + r() * T, 1.6, 1.6); }
  if (r() < 0.04) { g.fillStyle = 'rgba(160,120,230,0.18)'; g.beginPath(); g.arc(px + 16, py + 16, 10 + r() * 10, 0, TAU); g.fill(); } // kabut nebula
  const atas = petak(x, y - 1), darat = c => c !== '~' && c !== 'E' && c !== '#' || c === '#' && y > 0 && L.peta[y - 1][x] === '#';
  if (y > 0 && atas !== '~' && atas !== 'E') { // sisi bawah pulau: lapisan tanah & batu meruncing
    g.fillStyle = '#7a5a3a'; g.beginPath(); g.moveTo(px, py); g.lineTo(px + T, py); g.lineTo(px + T * (0.7 + r() * 0.2), py + T * 0.55); g.lineTo(px + T * (0.25 + r() * 0.2), py + T * 0.75); g.closePath(); g.fill();
    g.fillStyle = '#5a4030'; g.fillRect(px, py, T, 5);
    g.fillStyle = 'rgba(120,200,255,0.25)'; if (r() < 0.25) g.fillRect(px + 8 + r() * 14, py + 4, 2, 18 + r() * 10); // tetesan air terjun ke ruang kosong
  }
  void darat;
}
function gambarRuinPetak(g, x, y) { // dasar alat/portal pendek: lantai batu berukir
  const px = x * T, py = y * T;
  g.fillStyle = '#b9b2c8'; g.fillRect(px, py, T, T);
  g.strokeStyle = '#8d86a0'; g.lineWidth = 1.5; g.strokeRect(px + 1.5, py + 1.5, T - 3, T - 3);
}

// lapisan di atas tanah, di bawah tokoh (gambarDunia: setelah gambarPudar)
function gambarPudarHampa() {
  if (!L || !L.perbatasan || !L.pudarHampa) return;
  const f = nilaiAnim(L.pudarHampa), z = L.zona.find(q => q.bos);
  if (f <= 0.01 || !z) return;
  ctx.save(); ctx.globalAlpha = f;
  ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = '#808080';
  ctx.fillRect(z.x * T - T, z.y * T - T, (z.w + 3) * T, (z.h + 2) * T);
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = f * 0.25; ctx.fillStyle = '#3a3448';
  ctx.fillRect(z.x * T - T, z.y * T - T, (z.w + 3) * T, (z.h + 2) * T);
  ctx.restore();
}

// lapisan atas (gambarDunia: setelah gambarKelabu)
function gambarPerbatasan(wkt) {
  if (!L || !L.perbatasan) return;
  gambarRuntuh(wkt);
  gambarGelombangHampa(wkt);
  gambarJembatanEnergi(wkt);
  gambarPortalPendek(wkt);
  gambarPortalPulang(wkt);
  gambarRetakanHampa(wkt);
  gambarAlatArka(wkt);
  const zb = L.zona.find(z => z.bos);
  if (zb && (L.arenaKabut || L.arenaRetak) && L.zonaAktif >= 0 && L.zona[L.zonaAktif].bos) { // arena berubah per fase Arka
    if (L.arenaKabut) {
      ctx.fillStyle = 'rgba(90,86,104,0.2)'; ctx.fillRect(zb.x * T, zb.y * T, zb.w * T, zb.h * T);
      for (let i = 0; i < 8; i++) { const a = wkt * 0.3 + i * 0.8, x = (zb.x + zb.w / 2) * T + Math.cos(a) * zb.w * T * 0.46, y = (zb.y + zb.h / 2) * T + Math.sin(a) * zb.h * T * 0.44; ctx.fillStyle = 'rgba(150,144,170,0.2)'; ctx.beginPath(); ctx.ellipse(x, y, 60, 20, a, 0, TAU); ctx.fill(); }
    }
    if (L.arenaRetak) { // retakan ungu berdenyut di lantai arena
      ctx.strokeStyle = 'rgba(160,96,255,' + (0.35 + 0.2 * Math.sin(wkt * 4)) + ')'; ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        let x = (zb.x + 2 + (i * 37 % (zb.w - 4))) * T, y = (zb.y + 2 + (i * 53 % (zb.h - 4))) * T;
        ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += Math.cos(i * 2.1 + k) * 26; y += Math.sin(i * 1.7 + k * 1.3) * 18; ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
  }
  gambarPenjagaFinal(wkt);
  gambarKata(wkt);
}
function gambarJembatanEnergi(wkt) {
  if (!L.petakE.length) return;
  const f = faseJembatan(), kedip = f === 'kedip' ? (Math.sin(wkt * 26) > 0 ? 0.85 : 0.25) : 1;
  for (const q of L.petakE) {
    const px = q.x * T, py = q.y * T;
    if (f === 'padam') { // bekas jembatan: garis putus-putus samar
      ctx.strokeStyle = 'rgba(130,220,255,0.28)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]);
      ctx.strokeRect(px + 2, py + 4, T - 4, T - 8); ctx.setLineDash([]);
      continue;
    }
    ctx.globalAlpha = kedip;
    ctx.fillStyle = 'rgba(120,220,255,0.55)'; ctx.fillRect(px, py + 3, T, T - 6);
    ctx.fillStyle = 'rgba(220,250,255,0.9)'; ctx.fillRect(px, py + 3, T, 3); ctx.fillRect(px, py + T - 6, T, 3);
    const u = (wkt * 1.6 + q.x * 0.25) % 1;
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(px + u * T, py + 8, 4, T - 16);
    ctx.globalAlpha = 1;
  }
}
function gambarPusarPortal(x, y, rx, ry, w1, w2, wkt, alfa) {
  ctx.save(); ctx.globalAlpha = alfa;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.clip();
  const gr = ctx.createRadialGradient(x, y, 2, x, y, Math.max(rx, ry)); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, w1); gr.addColorStop(1, w2);
  ctx.fillStyle = gr; ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(x, y, rx * (0.3 + i * 0.25), ry * (0.3 + i * 0.25), wkt * (1.5 + i), 0.3, 3.6); ctx.stroke(); }
  ctx.restore();
  ctx.globalAlpha = alfa; ctx.strokeStyle = w1; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
}
function gambarPortalPendek(wkt) {
  const p = L.portalPendek;
  if (p) {
    const zp = L.zona.find(q => q.portalPendek), aktif = zp && zp.status === 'beres' && !L.lompatPortal;
    gambarPusarPortal(p.x, p.y, T * 0.85, T * 1.05, aktif ? '#7fe3ff' : '#6a7a90', aktif ? '#2a5a9a' : '#2a2a40', wkt, aktif ? 1 : 0.45);
    if (aktif) { const b = Math.sin(wkt * 6) * 6; gambarBintang(p.x, p.y - T * 1.6 + b, 6, '#fff3a0'); }
  }
  const q = L.titikTiba;
  if (q) { // lingkaran rune titik tiba
    ctx.strokeStyle = 'rgba(127,227,255,' + (L.lompatPortal ? 0.5 : 0.25) + ')'; ctx.lineWidth = 2;
    ctx.save(); ctx.translate(q.x, q.y); ctx.scale(1, 0.55); ctx.rotate(wkt * 0.4);
    ctx.beginPath(); ctx.arc(0, 0, T * 1.1, 0, TAU); ctx.stroke();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * T * 0.8, Math.sin(a) * T * 0.8); ctx.lineTo(Math.cos(a + 2.1) * T * 0.8, Math.sin(a + 2.1) * T * 0.8); ctx.stroke(); }
    ctx.restore();
  }
}
// portal pulang: di dalamnya bukit hijau & langit Arunika (beda dari retakan Hampa yang gelap)
function gambarPortalPulang(wkt) {
  const p = L.portalPulang;
  if (!p) return;
  const hancur = L.portalHancur ? clamp((wkt - L.portalHancur) / 0.9, 0, 1) : 0;
  if (hancur >= 1) return;
  if (hancur > 0) { // retak, lalu mengerut dan pecah berkeping
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) { const a = i * 0.9; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(a) * T * 1.6 * (0.5 + hancur), p.y + Math.sin(a) * T * 2 * (0.5 + hancur)); ctx.stroke(); }
    if (!L.kepingPortal) { L.kepingPortal = true; for (let i = 0; i < 30; i++) partikel.push({ x: p.x + rnd(-T, T), y: p.y + rnd(-1.4 * T, 1.4 * T), vx: rnd(-260, 260), vy: rnd(-260, 120), g: 300, t: 0, tMax: rnd(0.7, 1.2), uk: rnd(4, 8), warna: acak(['#cfeefd', '#ffe28c', '#7ccf5a', '#ffffff']), jenis: 'kotak', putar: rnd(0, 6) }); }
  }
  const sk = 1 - hancur * hancur;
  const rx = T * 0.95 * sk, ry = T * 1.5 * sk;
  ctx.save(); ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, 0, 0, TAU); ctx.clip();
  const gr = ctx.createLinearGradient(0, p.y - ry, 0, p.y + ry); gr.addColorStop(0, '#8fd0f5'); gr.addColorStop(0.6, '#cfeefd'); gr.addColorStop(0.61, '#7ccf5a'); gr.addColorStop(1, '#4f9e3a');
  ctx.fillStyle = gr; ctx.fillRect(p.x - rx, p.y - ry, rx * 2, ry * 2);
  ctx.fillStyle = '#ffe28c'; ctx.beginPath(); ctx.arc(p.x + 8, p.y - ry * 0.45, 5, 0, TAU); ctx.fill();
  ctx.restore();
  const nyala = L.jalanPulang ? 1 : 0.6 + 0.2 * Math.sin(wkt * 3);
  ctx.strokeStyle = 'rgba(255,230,150,' + nyala + ')'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, 0, 0, TAU); ctx.stroke();
  if (L.jalanPulang && L.bosXY) { // jalur energi menuju portal pulang menyala
    const f = clamp(wkt - L.jalanPulang, 0, 1.2) / 1.2;
    ctx.strokeStyle = 'rgba(255,226,140,0.75)'; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -wkt * 60;
    ctx.beginPath(); ctx.moveTo(L.bosXY.x, L.bosXY.y + 10); ctx.lineTo(lerp(L.bosXY.x, p.x, f), lerp(L.bosXY.y + 10, p.y + 20, f)); ctx.stroke();
    ctx.setLineDash([]);
  }
}
// Dimensi runtuh: Hampa melahap pulau dari retakan (lingkaran ruang hampa berbintang yang meluas, tepi ungu bergerigi),
// dan di dekat portal pulang tepi dunia ikut gelap.
function gambarRuntuh(wkt) {
  if (!L.runtuh) return;
  const pusatR = titikRetakan(), u = wkt - L.runtuh;
  const lubang = (x, y, R) => {
    if (R <= 2) return;
    ctx.fillStyle = '#07040f'; ctx.beginPath();
    for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, rr = R * (1 + 0.12 * Math.sin(a * 5 + wkt * 3)); ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.75); }
    ctx.fill();
    ctx.strokeStyle = 'rgba(176,122,255,0.85)'; ctx.lineWidth = 4; ctx.stroke();
    for (let i = 0; i < 18; i++) { const a = i * 2.39, rr = R * ((i * 0.37) % 1); gambarBintang(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.75, 2, 'rgba(230,220,255,0.7)'); }
  };
  lubang(pusatR.x, pusatR.y, Math.min(u * 2.6 * T, 40 * T));
  if (L.runtuhPortal && L.portalPulang) { // Hampa juga datang dari timur di dekat portal
    const v = wkt - L.runtuhPortal, P = L.portalPulang;
    lubang(P.x + 9 * T, P.y, Math.min(v * 1.6 * T, 5.5 * T));
  }
}
// retakan Hampa di ruang kosong di belakang alat
function gambarRetakanHampa(wkt) {
  if (!L.alat) return;
  const x = L.alat.x + RETAKAN_HAMPA.dx, y = L.alat.y, buka = L.hampa ? nilaiAnim(L.hampa) : 0.2, h = T * (3 + 6 * buka), w = T * (0.5 + 1.4 * buka);
  const denyut = 1 + Math.sin(wkt * 3) * 0.06;
  ctx.save(); ctx.translate(x, y); ctx.scale(denyut, denyut);
  const gr = ctx.createRadialGradient(0, 0, 2, 0, 0, h * 0.7); gr.addColorStop(0, 'rgba(160,96,255,0.45)'); gr.addColorStop(1, 'rgba(160,96,255,0)');
  ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(0, 0, w * 2.2, h * 0.75, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#07040f'; ctx.strokeStyle = '#b07aff'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(0, -h / 2);
  for (let i = 1; i <= 6; i++) ctx.lineTo((i % 2 ? w : w * 0.35) * (1 - Math.abs(i - 3) / 4), -h / 2 + h * i / 6.5);
  ctx.lineTo(0, h / 2);
  for (let i = 6; i >= 1; i--) ctx.lineTo(-(i % 2 ? w * 0.4 : w) * (1 - Math.abs(i - 3) / 4), -h / 2 + h * i / 6.5);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
  // aliran Hampa: retakan → alat → Arka (selama Arka bertarung / terbelenggu, sebelum kristal terpasang)
  const a = musuh.find(e => e.hidup && (e.jenis === 'arka' || e.jenis === 'arkaBelenggu')) || (L.bosMurni && L.bosMurni.jenis === 'arka' && L.bosMurni.boneka !== 'terseret' ? L.bosMurni : null) || (L.bosTidur && L.bosTidur.jenis === 'arka' ? L.bosTidur : null);
  if (L.alat.kristal) return;
  const titik = [[x, y], [L.alat.x, L.alat.y - 20]];
  if (a) titik.push([a.x, a.y - 30]);
  ctx.lineCap = 'round';
  // Arka sudah berubah wujud (L.hampa penuh): aliran menjadi liar, tiga sulur bergerigi yang berkedip & menyentak (pemilik 19-12)
  const gila = L.hampa && L.hampa.b >= 1;
  if (gila) {
    for (let i = 0; i + 1 < titik.length; i++) {
      const [ax, ay] = titik[i], [bx, by] = titik[i + 1], d = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / d, ny = (bx - ax) / d;
      ctx.strokeStyle = 'rgba(20,8,40,0.6)'; ctx.lineWidth = 18 + Math.sin(wkt * 9) * 5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
      for (let s = 0; s < 3; s++) {
        const lompat = Math.floor(wkt * 14 + s * 5); // bentuk berganti cepat seperti kilat
        ctx.strokeStyle = s === 1 ? 'rgba(255,255,255,0.9)' : (lompat % 3 ? 'rgba(176,122,255,0.95)' : 'rgba(255,110,220,0.9)'); ctx.lineWidth = s === 1 ? 2 : 3.5;
        ctx.beginPath(); ctx.moveTo(ax, ay);
        for (let j = 1; j < 9; j++) { const u = j / 9, o = Math.sin(lompat * 1.7 + j * 2.3 + s) * (10 + 8 * Math.sin(wkt * 5 + s)); ctx.lineTo(lerp(ax, bx, u) + nx * o, lerp(ay, by, u) + ny * o); }
        ctx.lineTo(bx, by); ctx.stroke();
      }
      for (let k = 0; k < 7; k++) { const u = (wkt * 2.2 + k / 7) % 1, o = Math.sin(wkt * 11 + k) * 8; gambarBintang(lerp(ax, bx, u) + nx * o, lerp(ay, by, u) + ny * o, 4, k % 2 ? '#ffffff' : '#e0a8ff'); }
    }
    if (a) for (let i = 0; i < 5; i++) { // sulur Hampa mencambuk dari tubuh Arka
      const s = i / 5 * TAU + Math.sin(wkt * 2 + i) * 0.6, len = 40 + 20 * Math.sin(wkt * 6 + i * 2);
      ctx.strokeStyle = 'rgba(120,70,220,0.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a.x, a.y - 30);
      ctx.quadraticCurveTo(a.x + Math.cos(s + 0.6) * len * 0.6, a.y - 30 + Math.sin(s + 0.6) * len * 0.6, a.x + Math.cos(s) * len, a.y - 30 + Math.sin(s) * len); ctx.stroke();
    }
    return;
  }
  for (let i = 0; i + 1 < titik.length; i++) {
    const [ax, ay] = titik[i], [bx, by] = titik[i + 1];
    ctx.strokeStyle = 'rgba(60,30,110,0.55)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = 'rgba(190,140,255,0.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    for (let k = 0; k < 4; k++) { const u = (wkt * 0.8 + k / 4) % 1; gambarBintang(lerp(ax, bx, u), lerp(ay, by, u), 3, '#e0c8ff'); }
  }
}
// alat Arka: alas batu, bingkai berukir, inti ungu, lekukan kristal; kubah pelindung sampai Arka kalah
function gambarAlatArka(wkt) {
  const a = L.alat;
  if (!a) return;
  ctx.save(); ctx.translate(a.x, a.y + 10);
  ctx.fillStyle = 'rgba(20,16,30,0.35)'; ctx.beginPath(); ctx.ellipse(0, 18, 40, 11, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5c5868'; ctx.beginPath(); ctx.ellipse(0, 10, 36, 14, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#76718a'; ctx.beginPath(); ctx.ellipse(0, 6, 30, 11, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3a3644'; ctx.lineWidth = 5; // bingkai lengkung
  ctx.beginPath(); ctx.moveTo(-22, 6); ctx.lineTo(-22, -34); ctx.arc(0, -34, 22, Math.PI, 0); ctx.lineTo(22, 6); ctx.stroke();
  ctx.strokeStyle = '#9a8ac0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -34, 17, Math.PI, 0); ctx.stroke();
  const terpasang = a.kristal ? clamp((wkt - a.kristal) / 0.8, 0, 1) : 0;
  const inti = terpasang ? 'rgba(255,214,90,' + (0.6 + 0.3 * Math.sin(wkt * 5)) + ')' : 'rgba(160,96,255,' + (0.5 + 0.3 * Math.sin(wkt * 4)) + ')';
  ctx.fillStyle = inti; ctx.beginPath(); ctx.arc(0, -34, 12, 0, TAU); ctx.fill();
  // lekukan kristal (heksagon) di muka alas
  ctx.save(); ctx.translate(0, -8);
  ctx.beginPath(); for (let i = 0; i < 6; i++) { const s = i / 6 * TAU + Math.PI / 6; ctx[i ? 'lineTo' : 'moveTo'](Math.cos(s) * 7, Math.sin(s) * 7); } ctx.closePath();
  ctx.fillStyle = terpasang ? '#bfe6ff' : '#2a2638'; ctx.fill(); ctx.strokeStyle = terpasang ? '#ffe28c' : '#9a8ac0'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
  if (terpasang) { // cahaya keemasan merambat ke seluruh alat
    ctx.strokeStyle = 'rgba(255,226,140,' + terpasang + ')'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-22 * terpasang, -8 - 30 * terpasang); ctx.moveTo(0, -8); ctx.lineTo(22 * terpasang, -8 - 30 * terpasang); ctx.stroke();
  }
  if (a.kubah) { // kubah pelindung berpola
    const g = ctx.createRadialGradient(0, -16, 6, 0, -16, 52); g.addColorStop(0, 'rgba(200,170,255,0.05)'); g.addColorStop(1, 'rgba(170,130,255,0.35)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -10, 50, Math.PI, 0); ctx.lineTo(50, 14); ctx.ellipse(0, 14, 50, 14, 0, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(220,200,255,' + (0.5 + 0.3 * Math.sin(wkt * 3)) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -10, 50, Math.PI, 0); ctx.stroke();
    for (let i = 0; i < 5; i++) { const s = Math.PI + (i + 0.5) / 5 * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(s) * 50, -10 + Math.sin(s) * 50); ctx.lineTo(Math.cos(s) * 20, -10 + Math.sin(s) * 26); ctx.stroke(); }
  } else if (a.pecah && wkt - a.pecah < 0.8) { // pecah: kilau memudar
    ctx.strokeStyle = 'rgba(255,255,255,' + (1 - (wkt - a.pecah) / 0.8) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -10, 50 + (wkt - a.pecah) * 40, Math.PI, 0); ctx.stroke();
  }
  ctx.restore();
}
// Gelombang Hampa fase Tahan (data-musuh.js): semua pahlawan stun tanpa damage; yang kebal stun diberi tahu
function gelombangHampaStun(e) {
  L.gelombangHampa = nowW();
  for (const p of tim) {
    if (p.tumbang) continue;
    if (beriStatus(p, 'stun', GELOMBANG_HAMPA.stun, undefined, e)) tambahTeks(p.x, p.y - 34, 'Pusing!', '#e0c8ff');
    else tambahTeks(p.x, p.y - 34, 'Kebal!', '#ffe66f');
  }
  for (let i = 0; i < 36; i++) partikel.push(percikan(e.x, e.y - 20, acak(['#3a2a5a', '#120a20', '#a080ff', '#ffffff']), 320));
  G.goyang = Math.max(G.goyang || 0, 0.7); G.kilat = Math.max(G.kilat || 0, 0.25); Snd.main('dentum');
}
// gelombang Hampa (LEDAKAN_HAMPA, SEGEL_PECAH, jurus fase Tahan): cincin ungu-hitam melebar dari Arka; mata Arka melirik saat Lendi melompat
function gambarGelombangHampa(wkt) {
  const t = L.gelombangHampa ? wkt - L.gelombangHampa : 9, c = L.bosXY;
  const ab = musuh.find(e => e.jenis === 'arkaBelenggu'), ah = ab && ab.aksi;
  if (c && ah && ah.nama === 'gelombangHampa' && !ah.lepas) { // ancang-ancang: Hampa terhimpun, cincin peringatan di tepi arena
    const f = clamp(ah.t / ah.lepasT, 0, 1), r = 30 + f * 70 + Math.sin(wkt * 20) * 5 * f;
    const g = ctx.createRadialGradient(c.x, c.y - 24, 4, c.x, c.y - 24, r);
    g.addColorStop(0, 'rgba(10,4,20,' + (0.3 + 0.5 * f) + ')'); g.addColorStop(0.7, 'rgba(120,70,220,' + 0.35 * f + ')'); g.addColorStop(1, 'rgba(120,70,220,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y - 24, r, 0, TAU); ctx.fill();
    for (let i = 0; i < 3; i++) { const u = (wkt * 1.6 + i / 3) % 1; ctx.strokeStyle = 'rgba(200,160,255,' + 0.7 * u * f + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(c.x, c.y, 20 + (1 - u) * 9 * T, (20 + (1 - u) * 9 * T) * 0.7, 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(wkt * 14); ctx.strokeStyle = '#a080ff'; ctx.lineWidth = 4; ctx.setLineDash([14, 10]);
    ctx.beginPath(); ctx.ellipse(c.x, c.y, 9 * T, 9 * T * 0.7, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
  }
  if (c && t < 0.8) {
    const k = t / 0.8, r = 20 + k * 9 * T;
    ctx.globalAlpha = (1 - k) * 0.5; ctx.fillStyle = '#1a1028'; ctx.beginPath(); ctx.ellipse(c.x, c.y, r, r * 0.7, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#a080ff'; ctx.lineWidth = 10 * (1 - k) + 2; ctx.beginPath(); ctx.ellipse(c.x, c.y, r, r * 0.7, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#120a20'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(c.x, c.y, r * 0.92, r * 0.64, 0, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  const m = L.arkaMelirik ? wkt - L.arkaMelirik : 9, a = musuh.find(e => e.jenis === 'arkaBelenggu');
  if (a && m < 1) { // dua titik mata menyala ke arah Lendi
    ctx.globalAlpha = Math.min(1, (1 - m) * 2); ctx.fillStyle = '#e0c8ff';
    for (const dx of [-5, 5]) { ctx.beginPath(); ctx.arc(a.x + dx + 3, a.y - 44, 2.6, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
}
// empat Penjaga di empat penjuru arena + belenggu warna ke Arka
function gambarPenjagaFinal(wkt) {
  const ps = L.penjagaFinal;
  if (!ps) return;
  const sasaran = musuh.find(e => e.jenis === 'arkaBelenggu') || (L.bosMurni && L.bosMurni.jenis === 'arka' ? L.bosMurni : null);
  const retak = L.tahan ? L.tahan.k : 0;
  if (L.belenggu && sasaran) {
    ctx.lineCap = 'round';
    ps.forEach((o, i) => {
      if (i < (L.rantaiPutus || 0)) return;
      const w = WARNA_PENJAGA[o.jenis], f = clamp((wkt - o.datang) / 0.5, 0, 1);
      if (f <= 0) return;
      const sentak = L.tahan && L.tahan.sentakKe === i && wkt - (L.tahan.sentak || 0) < 0.4;
      ctx.globalAlpha = f * (0.55 + 0.25 * Math.sin(wkt * 6 + o.x));
      const dy0 = dadaPenjaga(o);
      ctx.strokeStyle = w; ctx.lineWidth = (7 - retak * 3) * (sentak ? 1.6 : 1); ctx.beginPath(); ctx.moveTo(o.x, o.y - dy0);
      if (sentak) for (let k = 1; k < 6; k++) ctx.lineTo(lerp(o.x, sasaran.x, k / 6) + Math.sin(wkt * 60 + k) * 6, lerp(o.y - dy0, sasaran.y - 26, k / 6) + Math.cos(wkt * 50 + k) * 6); // rantai menegang
      ctx.lineTo(sasaran.x, sasaran.y - 26); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    });
    ctx.globalAlpha = 1;
    // cincin belenggu empat warna, makin retak
    const r = 34;
    ['tirta', 'senja', 'himawan', 'fajar'].forEach((j, i) => {
      if (i < (L.rantaiPutus || 0)) return;
      ctx.strokeStyle = WARNA_PENJAGA[j]; ctx.lineWidth = 5;
      const a0 = i * Math.PI / 2 + wkt * 0.6, celah = 0.15 + retak * 0.6;
      ctx.beginPath(); ctx.ellipse(sasaran.x, sasaran.y - 24, r, r * 0.55, 0, a0 + celah, a0 + Math.PI / 2 - celah); ctx.stroke();
    });
  }
  if (L.tahan && !L.tahan.selesai) gambarSerbuPenjaga(wkt, sasaran);
  for (const o of ps) {
    const f = clamp((wkt - o.datang) / 0.5, 0, 1);
    if (f <= 0 || o.masukPortal) continue;
    if (o.serbuKilat && wkt - o.serbuKilat < 0.3) { // kilau saat melepas serangan
      ctx.globalAlpha = 1 - (wkt - o.serbuKilat) / 0.3; ctx.fillStyle = WARNA_PENJAGA[o.jenis];
      ctx.beginPath(); ctx.arc(o.x, o.y - dadaPenjaga(o), 24 * o.skala / 0.55, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
    if (f < 1) for (let i = 0; i < 2; i++) partikel.push(percikan(o.x, o.y - 10, WARNA_PENJAGA[o.jenis], 60));
    ctx.save(); ctx.translate(o.x, o.y - (1 - f) * 40); ctx.globalAlpha = f;
    ctx.fillStyle = 'rgba(30,60,20,0.25)'; ctx.beginPath(); ctx.ellipse(0, 6, o.r * o.skala, o.r * o.skala * 0.35, 0, 0, TAU); ctx.fill();
    if (o.pusing) ctx.rotate((o.x < L.bosXY.x ? -1 : 1) * (0.45 + Math.sin(wkt * 3 + o.x) * 0.08)); // tergeletak miring, terhuyung
    ctx.scale(o.skala, o.skala);
    GAMBAR_MUSUH[o.jenis](o, wkt, 0);
    ctx.restore(); ctx.globalAlpha = 1;
    if (o.pusing) for (let i = 0; i < 3; i++) { const a = wkt * 4 + i * 2.1 + o.x; gambarBintang(o.x + Math.cos(a) * 16 * o.skala / 0.55, o.y - dadaPenjaga(o) * 2.4 + Math.sin(a) * 5, 4 + o.skala * 2, '#ffd24a'); } // bintang pusing
  }
}
// gelembung kata kecil di atas pembicara (ukuran layar tetap)
function gambarKata(wkt) {
  if (!L.kata.length) return;
  const z = cam.z || 1, fs = 12 / z;
  ctx.font = 'bold ' + fs + 'px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  for (const k of L.kata) {
    const o = posKata(k.siapa);
    if (!o) continue;
    const tk = TOKOH[k.siapa] || TOKOH.kisah, alfa = clamp(k.t / 0.2, 0, 1) * clamp((k.lama - k.t) / 0.3, 0, 1);
    const maks = 190 / z, baris = [], kata2 = k.teks.split(' ');
    let b = '';
    for (const w of kata2) { const c = b ? b + ' ' + w : w; if (ctx.measureText(c).width > maks && b) { baris.push(b); b = w; } else b = c; }
    if (b) baris.push(b);
    const lh = fs * 1.25, pad = 6 / z, lw = Math.max(...baris.map(s => ctx.measureText(s).width), ctx.measureText(tk.nama || '').width);
    const w = lw + pad * 2, h = lh * (baris.length + (tk.nama ? 1 : 0)) + pad * 2;
    const tinggi = (o.r || 12) * (o.skala ? 2.2 : 1) + 34;
    const x = o.x - w / 2, y = o.y - tinggi - h - (o.lompatTinggi || 0);
    ctx.globalAlpha = alfa;
    ctx.fillStyle = 'rgba(255,252,240,0.94)'; ctx.strokeStyle = tk.warna || '#555'; ctx.lineWidth = 2 / z;
    kotakBulatDunia(x, y, w, h, 6 / z); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(o.x - 5 / z, y + h); ctx.lineTo(o.x, y + h + 7 / z); ctx.lineTo(o.x + 5 / z, y + h); ctx.closePath(); ctx.fill();
    let yy = y + pad;
    if (tk.nama) { ctx.fillStyle = tk.warna; ctx.fillText(tk.nama, x + pad, yy); yy += lh; }
    ctx.fillStyle = '#3a3226'; for (const s of baris) { ctx.fillText(s, x + pad, yy); yy += lh; }
  }
  ctx.globalAlpha = 1;
}

// ---------- Arka (GAMBAR_MUSUH) ----------
// rupa: penyihir berjubah (sama dengan Lv10) diperbesar. Fase 2: kabut berpusar; fase 3: tubuh retak, pecahan batu mengorbit.
function rupaArka(e, wkt, siap, o) {
  const fase = o.fase, s = o.skala || 1.5, keadaan = e.boneka;
  const berlutut = keadaan === 'berlutut', naik = berlutut ? 0 : (o.naik ?? 8) + Math.sin(wkt * 2 + (e.animT || 0)) * 3;
  ctx.save();
  ctx.fillStyle = 'rgba(20,16,28,0.3)'; ctx.beginPath(); ctx.ellipse(0, 12, 16, 6, 0, 0, TAU); ctx.fill();
  ctx.translate(0, -naik); ctx.scale(s, s);
  if (fase >= 2) for (let i = 0; i < 4; i++) { // kabut berpusar
    const a = wkt * 1.3 + i * 1.6;
    ctx.fillStyle = 'rgba(110,100,140,0.38)'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 14, -14 + Math.sin(a) * 8, 13, 7, a, 0, TAU); ctx.fill();
  }
  if (fase >= 3) { // aura Hampa & pecahan batu mengorbit
    const g = ctx.createRadialGradient(0, -16, 4, 0, -16, 40); g.addColorStop(0, 'rgba(160,96,255,0.4)'); g.addColorStop(1, 'rgba(160,96,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -16, 40, 0, TAU); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a = wkt * 1.1 + i * TAU / 4;
      ctx.save(); ctx.translate(Math.cos(a) * 30, -16 + Math.sin(a) * 12); ctx.rotate(a);
      ctx.fillStyle = '#7a6a5a'; ctx.beginPath(); ctx.moveTo(-5, -3); ctx.lineTo(4, -5); ctx.lineTo(6, 3); ctx.lineTo(-3, 5); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  const tinggiJubah = berlutut ? 0.62 : 1, jubah = fase >= 3 ? '#2a2238' : '#3b3150';
  ctx.save(); ctx.scale(1, tinggiJubah); if (berlutut) ctx.translate(0, 8);
  ctx.fillStyle = jubah;
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(-11, -27, -10, -14); ctx.lineTo(-15, 14); ctx.lineTo(15, 14); ctx.lineTo(10, -14); ctx.quadraticCurveTo(11, -27, 0, -30); ctx.fill();
  ctx.strokeStyle = '#9a8ac0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-14, 12); ctx.lineTo(14, 12); ctx.stroke();
  if (fase >= 3) { // retakan bercahaya di jubah
    ctx.strokeStyle = 'rgba(200,150,255,' + (0.6 + 0.3 * Math.sin(wkt * 7)) + ')'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-6, -12); ctx.lineTo(-2, -2); ctx.lineTo(-7, 6); ctx.moveTo(5, -8); ctx.lineTo(2, 2); ctx.lineTo(8, 10); ctx.stroke();
  }
  ctx.restore();
  const wy = berlutut ? 8 : 0;
  ctx.fillStyle = '#d8c8b0'; ctx.beginPath(); ctx.arc(0, -18 + wy, 5.5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#e8e4ec'; ctx.beginPath(); ctx.moveTo(-4, -15 + wy); ctx.lineTo(0, -6 + wy); ctx.lineTo(4, -15 + wy); ctx.closePath(); ctx.fill(); // janggut
  const mata = fase >= 2 || keadaan === 'hampa' ? '#c9a8ff' : '#2a2a2a', hd = Math.cos(e.hadap || 0) >= 0 ? 1 : -1;
  ctx.fillStyle = mata; ctx.fillRect(-3 + hd * 0.8, -20 + wy, 2, 1.6); ctx.fillRect(1 + hd * 0.8, -20 + wy, 2, 1.6);
  ctx.fillStyle = jubah; ctx.beginPath(); ctx.arc(0, -21 + wy, 7.5, Math.PI, 0); ctx.fill(); // tudung
  // tongkat (retak saat berlutut), terangkat saat merapal
  const angkat = siap * 8;
  ctx.save(); if (berlutut) { ctx.translate(12, 12); ctx.rotate(0.5); ctx.translate(-12, -12); }
  ctx.strokeStyle = '#7a4a2a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(12, 12 - angkat); ctx.lineTo(14, -32 - angkat); ctx.stroke();
  ctx.strokeStyle = '#d8c070'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(14, -36 - angkat, 5, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
  gambarBintang(16, -36 - angkat, 2.4, siap > 0 ? '#ffffff' : '#ffe28c');
  if (berlutut) { ctx.strokeStyle = '#1a1020'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(12, -10); ctx.lineTo(15, -14); ctx.lineTo(12, -18); ctx.stroke(); }
  ctx.restore();
  if (siap > 0) { ctx.strokeStyle = 'rgba(220,190,255,' + siap + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(14, -36 - angkat, 6 + siap * 6, 0, TAU); ctx.stroke(); }
  if (!o.tanpaTanda) { // Tanda kelabu-ungu di punggung tangan: pembeda sosok asli dari ilusi
    const tr = 4 + Math.sin(wkt * 6);
    ctx.fillStyle = '#a060ff'; ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.arc(-11, -6 + wy, tr + 3, 0, TAU); ctx.fill(); ctx.globalAlpha /= 0.5;
    bintangPenjuru(-11, -6 + wy, tr, wkt * 0.6, '#a060ff', 1);
  }
  if (e.perisaiT > 0) { ctx.strokeStyle = 'rgba(200,180,255,' + (0.5 + 0.3 * Math.sin(wkt * 9)) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -12, 24, 30, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = 'rgba(200,180,255,0.12)'; ctx.fill(); }
  ctx.restore();
}
Object.assign(GAMBAR_MUSUH, {
  arka(e, wkt, siap) {
    const k = e.boneka;
    if (k === 'terseret' && e.terseret) { // ditarik Hampa ke retakan: mengecil, memudar
      const f = clamp((wkt - e.terseret.t0) / 2.8, 0, 1);
      if (f >= 1) return;
      ctx.translate(lerp(0, e.terseret.ke.x - e.terseret.dari.x, f * f), lerp(0, e.terseret.ke.y - e.terseret.dari.y, f * f) - f * 30);
      ctx.rotate(f * 6); ctx.globalAlpha *= 1 - f * 0.7; ctx.scale(1 - f * 0.7, 1 - f * 0.7);
      rupaArka(e, wkt, 0, { fase: 3, naik: 20 });
      return;
    }
    if (k === 'hampa' || k === 'belenggu') { rupaArka(e, wkt, 0, { fase: 3, naik: k === 'hampa' ? 26 : 16, skala: 1.65 }); return; }
    if (k === 'berlutut') { rupaArka(e, wkt, 0, { fase: 1 }); return; }
    rupaArka(e, wkt, siap, { fase: e.pelampau ? 3 : e.pudar ? 2 : 1, skala: e.pelampau ? 1.65 : 1.5 });
  },
  arkaBelenggu(e, wkt, siap) { rupaArka(e, wkt, siap, { fase: 3, naik: 16, skala: 1.65 }); },
  ilusiArka(e, wkt, siap) {
    ctx.globalAlpha *= 0.55 + 0.15 * Math.sin(wkt * 5 + e.animT);
    rupaArka(e, wkt, siap, { fase: 2, skala: 1.25, tanpaTanda: true });
  },
});
// efek: naga api / naga Kabut menerjang di sepanjang lajur, retakan ruang
function gambarNagaArka(f, k) {
  const g = f.g, a = Math.atan2(g.by - g.ay, g.bx - g.ax), l = Math.hypot(g.bx - g.ax, g.by - g.ay), u = Math.min(1, k * 1.4);
  ctx.save(); ctx.translate(g.ax, g.ay); ctx.rotate(a);
  const w1 = f.kelabu ? 'rgba(120,110,150,' : 'rgba(255,140,60,', w2 = f.kelabu ? '#c9c0e0' : '#ffe08a';
  ctx.fillStyle = w1 + 0.5 * (1 - k) + ')'; ctx.fillRect(0, -g.lebar * 0.35, l * u, g.lebar * 0.7); // jejak api
  const hx = l * u; // kepala naga
  ctx.fillStyle = f.kelabu ? '#7a7090' : '#e0502a';
  ctx.beginPath(); ctx.moveTo(hx + 22, 0); ctx.lineTo(hx + 4, -14); ctx.lineTo(hx - 14, -10); ctx.lineTo(hx - 14, 10); ctx.lineTo(hx + 4, 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = w2; ctx.beginPath(); ctx.arc(hx + 6, -6, 2.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = f.kelabu ? '#5a5070' : '#a02a1a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(hx - 4, -12); ctx.lineTo(hx - 14, -22); ctx.moveTo(hx - 4, 12); ctx.lineTo(hx - 14, 22); ctx.stroke(); // tanduk
  for (let i = 1; i < 6; i++) { const x = hx - i * 22; if (x < 0) break; ctx.fillStyle = f.kelabu ? 'rgba(122,112,144,0.8)' : 'rgba(224,80,42,0.85)'; ctx.beginPath(); ctx.arc(x, Math.sin(i * 1.3 + k * 10) * 7, 11 - i * 1.3, 0, TAU); ctx.fill(); }
  ctx.restore();
}
function gambarRetakanArka(f, k) {
  const g = f.g;
  ctx.strokeStyle = 'rgba(20,8,40,' + (0.9 * (1 - k)) + ')'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(g.ax, g.ay);
  for (let i = 1; i <= 8; i++) { const u = i / 8; ctx.lineTo(lerp(g.ax, g.bx, u) + (i % 2 ? 8 : -8), lerp(g.ay, g.by, u) + (i % 2 ? -6 : 6)); }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190,140,255,' + (1 - k) + ')'; ctx.lineWidth = 2; ctx.stroke();
}
// meteor Arka jatuh (dipanggil gambarBahaya untuk telegraf bertanda meteorArka)
function gambarMeteorArka(z) {
  const f = clamp(z.t / z.tMax, 0, 1), tinggi = (1 - f) * (z.kecil ? 120 : 220), r = z.kecil ? 6 : z.hampa ? 9 : 10;
  const x = z.x + (1 - f) * 60, y = z.y - tinggi;
  ctx.strokeStyle = z.hampa ? 'rgba(160,96,255,0.5)' : 'rgba(255,140,60,0.5)'; ctx.lineWidth = r; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 30, y - 40); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = z.hampa ? '#2a1848' : '#e0502a'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.fillStyle = z.hampa ? '#c9a8ff' : '#ffe08a'; ctx.beginPath(); ctx.arc(x - 2, y - 2, r * 0.45, 0, TAU); ctx.fill();
}

// ---------- latar cerita: Arunika kembali berwarna (ending) ----------
// Baris epilog memilih gambarnya lewat `pulih` (data-cerita.js; pemilik 21-12-2026: gambar harus sesuai kalimat):
//   'warna'  (bawaan): lima panel bergiliran (Golem, Tirta, Senja, Himawan, Fajar), mulai kelabu lalu berwarna
//   'goblin' : Raja Goblin di samping Goblinator yang sedang diperbaiki (Benteng Goblin, Timur)
//   'lembah' : Lendi duduk bersama Golem di Lembah Bunga
function gambarLatarPulih(c) {
  const t = c.tGambar || 0, a = areaPanggung(), jenis = c.baris[c.i]?.pulih || 'warna';
  ctx.fillStyle = '#fff6dc'; ctx.fillRect(0, 0, W, H);
  if (jenis === 'goblin' || jenis === 'lembah') { gambarPanelEpilog(jenis, t, a); return; }
  const panel = [['golem', '#bfe8ff', '#7ccf5a'], ['tirta', '#9fdcff', '#3a8ac0'], ['senja', '#ffb070', '#e8c070'], ['himawan', '#dff2ff', '#ffffff'], ['fajar', '#ffe8a8', '#cfeefd']];
  const n = panel.length, gap = 6, pw = Math.min((W - 20 - gap * (n - 1)) / n, a.h * 0.8), ph = Math.min(a.h * 0.72, pw * 1.4), x0 = W / 2 - (pw * n + gap * (n - 1)) / 2, y0 = a.y0 + 8; // teks narator di bawah panel
  panel.forEach(([nama, w1, w2], i) => {
    const f = clamp((t - i * 0.4) / 0.35, 0, 1);
    if (f <= 0) return;
    const px = x0 + i * (pw + gap), py = y0 + (1 - f) * 12;
    ctx.save(); ctx.globalAlpha = f; ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
    const gr = ctx.createLinearGradient(0, py, 0, py + ph); gr.addColorStop(0, w1); gr.addColorStop(1, w2);
    ctx.fillStyle = gr; ctx.fillRect(px, py, pw, ph);
    if (nama === 'senja') { ctx.fillStyle = '#ff8a3a'; ctx.beginPath(); ctx.arc(px + pw * 0.7, py + ph * 0.55, pw * 0.16, 0, TAU); ctx.fill(); }
    if (nama === 'golem') for (let k = 0; k < 6; k++) { ctx.fillStyle = ['#ff8fb8', '#fff27a', '#ffffff'][k % 3]; ctx.beginPath(); ctx.arc(px + pw * (0.15 + k * 0.14), py + ph * 0.9, 3, 0, TAU); ctx.fill(); }
    const s = ph / 150;
    ctx.save(); ctx.translate(px + pw / 2, py + ph * 0.95); ctx.scale(s, s); TOKOH[nama].gambar('senang', t); ctx.restore();
    // "Kabut Kelabu sirna": panel mulai kelabu & berkabut, warnanya kembali bergiliran
    const abu = 1 - clamp((t - 0.7 - i * 0.3) / 1.1, 0, 1);
    if (abu > 0) {
      ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = f * abu; ctx.fillStyle = '#808080'; ctx.fillRect(px, py, pw, ph);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = f * abu * 0.45; ctx.fillStyle = '#c4c4cc';
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(px + pw * (0.2 + k * 0.3), py + ph * (0.3 + (k % 2) * 0.35) - (1 - abu) * 20, pw * 0.35, ph * 0.12, 0, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
    ctx.globalAlpha = f; ctx.strokeStyle = '#e0a92a'; ctx.lineWidth = 2; ctx.strokeRect(px, py, pw, ph); ctx.globalAlpha = 1;
  });
}
// Panel lebar epilog (gambarLatarPulih): 'goblin' = Raja Goblin & Goblinator yang diperbaiki, 'lembah' = Lendi & Golem.
function gambarPanelEpilog(jenis, t, a) {
  const f = clamp(t / 0.4, 0, 1), pw = Math.min(W - 40, a.h * 2), ph = Math.min(a.h * 0.74, pw * 0.56);
  const px = W / 2 - pw / 2, py = a.y0 + 8 + (1 - f) * 12, s = ph / 150;
  ctx.save(); ctx.globalAlpha = f; ctx.beginPath(); ctx.rect(px, py, pw, ph); ctx.clip();
  const gr = ctx.createLinearGradient(0, py, 0, py + ph);
  if (jenis === 'lembah') { gr.addColorStop(0, '#bfe8ff'); gr.addColorStop(1, '#7ccf5a'); }
  else { gr.addColorStop(0, '#e8dcc2'); gr.addColorStop(1, '#9a8a70'); } // halaman Benteng Goblin (Timur)
  ctx.fillStyle = gr; ctx.fillRect(px, py, pw, ph);
  if (jenis === 'lembah') {
    for (let k = 0; k < 16; k++) { // bunga di rumput
      ctx.fillStyle = ['#ff8fb8', '#fff27a', '#ffffff'][k % 3];
      ctx.beginPath(); ctx.arc(px + pw * (0.04 + k * 0.061), py + ph * (0.86 + (k % 3) * 0.04), 3.2, 0, TAU); ctx.fill();
    }
    for (const [nama, x, sk] of [['golem', 0.34, 1], ['lendi', 0.68, 0.72]]) {
      ctx.save(); ctx.translate(px + pw * x, py + ph * 0.97); ctx.scale(s * sk, s * sk); TOKOH[nama].gambar('senang', t); ctx.restore();
    }
  } else {
    ctx.strokeStyle = 'rgba(90,76,60,0.35)'; ctx.lineWidth = 1; // dinding bata benteng
    for (let y = py + 14; y < py + ph * 0.6; y += 14) for (let x = px + ((y - py) % 28 ? 0 : 14); x < px + pw; x += 28) ctx.strokeRect(x, y, 28, 14);
    ctx.save(); ctx.translate(px + pw * 0.66, py + ph * 0.7); ctx.scale(s * 1.25, s * 1.25);
    GAMBAR_MUSUH.goblinator({ boneka: 'tidur', rajaKeluar: true, hadap: Math.PI }, t, 0); ctx.restore();
    if (Math.sin(t * 6) > 0.55) gambarBintang(px + pw * 0.55, py + ph * 0.6, 6, '#fff3a0'); // "klang!" palu di mesin
    ctx.save(); ctx.translate(px + pw * 0.28, py + ph * 0.97); ctx.scale(s * 0.85, s * 0.85); TOKOH.raja.gambar('senang', t); ctx.restore();
  }
  ctx.restore();
  ctx.globalAlpha = f; ctx.strokeStyle = '#e0a92a'; ctx.lineWidth = 2; ctx.strokeRect(px, py, pw, ph); ctx.globalAlpha = 1;
}
