'use strict';
// =====================================================================
// ui.js — layar pilih peran & layar upgrade (kanvas, satu panel per kuadran),
// transisi masuk, HUD termometer di pojok kuadran, banner.
// Semua milik seorang pemain digambar di bingkai kuadrannya (diKursi): panel
// pemain layar sentuh di kuadran atas otomatis dibalik 180°.
// =====================================================================

// ---------- banner (pesan singkat bersama, cukup satu) ----------
function pasangBanner(teks, lama) { G.banner = { teks, t: 0, lama: lama || 2.2 }; }
const adaBalik = () => dibalik(2) || dibalik(3);

// Nama tombol keyboard untuk petunjuk di layar.
const NAMA_TOMBOL = { Space: 'Spasi', Enter: 'Enter', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' };
const namaTombol = kode => NAMA_TOMBOL[kode] || kode.replace(/^Key/, '');

// Lokasi panel & tombol di bingkai lokal kuadran s.
function tataPanel(s) {
  const q = kuadran(s), m = 8;
  const x = m, y = m, w = q.w - 2 * m, h = q.h - 2 * m;
  const bh = clamp(h * 0.24, 32, 52), by = y + h - bh - 8;
  const bw = clamp(w * 0.12, 38, 60), sw = clamp(w * 0.28, 80, 150), rw = clamp(w * 0.14, 46, 76);
  return {
    x, y, w, h, by,
    kiri:  { x: x + 8, y: by, w: bw, h: bh },
    kanan: { x: x + 14 + bw, y: by, w: bw, h: bh },
    reset: { x: x + 20 + 2 * bw, y: by, w: rw, h: bh },
    kembali: { x: x + 8, y: by, w: 2 * bw + 6, h: bh },
    siap:  { x: x + w - 8 - sw, y: by, w: sw, h: bh },
    tengah: { x: x + 8, y: y + 8, w: w - 16, h: by - y - 14 },
  };
}
const dalamKotak = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

// Bolehkah sentuhan/klik ini mengatur panel slot s?
// Panel layar sentuh: jari (atau mouse bila tak ada pemain Mouse). Panel mouse: mouse.
// Panel bot: siapa saja yang memakai jari/mouse. Panel keyboard/HP: lewat kontrolernya sendiri.
function bolehKetuk(s, e) {
  const k = G.kontrol[s], mouse = e.pointerType === 'mouse' && G.kontrol.includes('mouse');
  if (k === 'bot') return true;
  if (L?.tester && s === 0) return true; // Arena Tester: P1 (keyboard) juga boleh klik/ketuk kartu
  if (k === 'sentuh') return !mouse;
  if (k === 'mouse') return mouse;
  return false;
}

// ---------- layar pilih peran ----------
// G.pilih[s] = { i (indeks URUT_PERAN), siap, tahap: 'peran'|'kartu', kursor, tanyaReset (dtk) }
// G.atur[s] = slot bot yang sedang diatur pemain keyboard/HP s setelah SIAP (-1 = tidak).
// SIAP membuka tahap 'kartu' sampai jatah pra-level terpenuhi.
const jatahUpgrade = () => LEVEL[G.levelIdx]?.progres?.awal ?? 0;
const peranPilih = s => URUT_PERAN[G.pilih[s].i];
const opsiPraLevel = s => opsiUpgrade(peranPilih(s), G.upgrade[s], jatahUpgrade());

// Bot & slot kosong tidak memilih upgrade rahasia (pemilik 22-12-2026); Warisan biasa selalu ada bila rahasia tersedia.
const opsiBot = ada => ada.filter(j => j !== RAHASIA).length ? ada.filter(j => j !== RAHASIA) : ada;
// Bot (dan slot kosong) langsung diberi upgrade acak sampai jatah habis.
function lengkapiJatah(s, peran) {
  const lv = G.upgrade[s], jatah = jatahUpgrade();
  let ada = opsiUpgrade(peran, lv, jatah);
  while (ada.length) {
    ambilUpgrade(peran, lv, acak(opsiBot(ada)), jatah);
    ada = opsiUpgrade(peran, lv, jatah);
  }
}

function tekanSiap(s) {
  const ps = G.pilih[s];
  if (ps.siap) { ps.siap = false; G.atur[s] = -1; return; }
  const [awal] = opsiPraLevel(s);
  if (awal) { ps.tahap = 'kartu'; ps.kursor = awal; }
  else ps.siap = true;
}
function pilihKartu(s, j) {
  const ps = G.pilih[s];
  if (ps.tahap !== 'kartu' || !ambilUpgrade(peranPilih(s), G.upgrade[s], j, jatahUpgrade())) return;
  Snd.main('pilih');
  const ada = opsiPraLevel(s), [berikut] = ada;
  ps.kursor = ada.includes(j) ? j : berikut || null; // sorotan tetap di jalur yang sama bila masih bisa naik
  if (!berikut) { ps.tahap = 'peran'; ps.siap = true; }
}
const bisaReset = s => jatahUpgrade() > 0 && totalLv(G.upgrade[s]) > 0 && !G.pilih[s].siap && G.pilih[s].tahap === 'peran';
// Reset perlu dua kali tekan (konfirmasi), lalu memilih ulang lewat tahap kartu.
function mintaReset(s) {
  const ps = G.pilih[s];
  if (!bisaReset(s)) return;
  if (ps.tanyaReset > 0) { G.upgrade[s] = lvKosong(); ps.tanyaReset = 0; tambahTeksPanel(s); }
  else ps.tanyaReset = 3;
}
function tambahTeksPanel() { Snd.main('buka'); } // bunyi tanda reset
function geserKursor(ada, kunci, arah) {
  const i = Math.max(0, ada.indexOf(kunci));
  return ada[(i + arah + ada.length) % ada.length] || null;
}

function ketukPilih(sx, sy, e) {
  const s = kuadranDi(sx, sy);
  if (!slotAktif(s) || !bolehKetuk(s, e)) return;
  const [x, y] = keLokal(s, sx, sy);
  const P = tataPanel(s), ps = G.pilih[s], bot = !slotManusia(s);
  if (bot) {
    if (dalamKotak(P.kiri, x, y)) gantiPeran(s, -1);
    else if (dalamKotak(P.kanan, x, y) || dalamKotak(P.tengah, x, y)) gantiPeran(s, 1);
    else return;
  } else if (ps.tahap === 'kartu') {
    if (dalamKotak(P.kembali, x, y)) ps.tahap = 'peran';
    else {
      const r = ketukPilihan(P.tengah, opsiPraLevel(s), ps.kursor, x, y);
      if (!r) return;
      if (r.pilih) pilihKartu(s, r.pilih); else ps.kursor = r.sorot;
    }
  } else if (dalamKotak(P.siap, x, y)) tekanSiap(s);
  else if (ps.siap) return;
  else if (bisaReset(s) && dalamKotak(P.reset, x, y)) mintaReset(s);
  else if (dalamKotak(P.kiri, x, y)) gantiPeran(s, -1);
  else if (dalamKotak(P.kanan, x, y) || dalamKotak(P.tengah, x, y)) gantiPeran(s, 1);
  else return;
  Snd.main('ambil');
  cekSemuaSiap();
}
function gantiPeran(s, arah) {
  const ps = G.pilih[s];
  ps.i = (ps.i + arah + URUT_PERAN.length) % URUT_PERAN.length;
  ps.tanyaReset = 0;
}
const slotBot = () => [0, 1, 2, 3].filter(s => G.kontrol[s] === 'bot');
// Kontroler tanpa layar sentuh (keyboard, HP):
//   tahap peran : kiri/kanan = ganti, skill = SIAP (atau buka kartu upgrade), atas = reset (tekan 2×), bawah = batal
//   tahap kartu : atas/bawah = sorot (daftar pilihan tegak), kanan = sorot ke bawah, skill = pilih, kiri = kembali
//                 (HP: ◀/▶ = sorot naik/turun, RESET = kembali; lihat aksiHP)
//   sudah SIAP  : atas = atur panel bot berikutnya (kiri/kanan mengganti perannya), skill = selesai / batal SIAP
// HP mengirim 'reset' untuk tombol RESET; tombol ATUR BOT dikirim sebagai 'atas'.
function tombolPilih(s, aksi) {
  const ps = G.pilih[s];
  if (!ps) return;
  if (ps.siap) {
    const bots = slotBot(), t = G.atur[s];
    if (aksi === 'skill') { if (t >= 0) G.atur[s] = -1; else ps.siap = false; }
    else if (aksi === 'atas') {
      if (!bots.length) return;
      const i = bots.indexOf(t);
      G.atur[s] = i < 0 ? bots[0] : i + 1 < bots.length ? bots[i + 1] : -1;
    } else if ((aksi === 'kiri' || aksi === 'kanan') && t >= 0) gantiPeran(t, aksi === 'kiri' ? -1 : 1);
    else return;
  } else if (ps.tahap === 'kartu') {
    if (aksi === 'atas' || aksi === 'bawah' || aksi === 'kanan') ps.kursor = geserKursor(opsiPraLevel(s), ps.kursor, aksi === 'atas' ? -1 : 1);
    else if (aksi === 'skill') pilihKartu(s, ps.kursor);
    else if (aksi === 'kiri' || aksi === 'reset') ps.tahap = 'peran';
    else return;
  } else {
    if (aksi === 'kiri') gantiPeran(s, -1);
    else if (aksi === 'kanan') gantiPeran(s, 1);
    else if (aksi === 'skill') { if (ps.tanyaReset > 0) mintaReset(s); else tekanSiap(s); }
    else if (aksi === 'atas' || aksi === 'reset') mintaReset(s);
    else if (aksi === 'bawah') ps.tanyaReset = 0;
    else return;
  }
  Snd.main('ambil');
  cekSemuaSiap();
}
// Semua pemain SIAP dan tak ada yang sedang mengatur bot → mulai sebentar lagi.
function cekSemuaSiap() {
  const siap = [0, 1, 2, 3].every(s => !slotManusia(s) || (G.pilih[s].siap && G.atur[s] < 0));
  G.pilihT = siap && G.manusia > 0 ? 0.8 : 0;
}
function updatePilih(dt) {
  for (const ps of G.pilih) if (ps.tanyaReset > 0) ps.tanyaReset -= dt;
  if (G.pilihT > 0) { G.pilihT -= dt; if (G.pilihT <= 0) mulaiMain(); }
}

function petunjukPilih(s) {
  const k = G.kontrol[s], K = KONTROLER[k], ps = G.pilih[s], tb = K.tombol;
  const nt = a => tb ? namaTombol(tb[a][0]) : '';
  if (k === 'bot') return 'Peran bot bisa diganti teman';
  if (ps.siap) {
    if (G.atur[s] >= 0) return 'Mengatur bot P' + (G.atur[s] + 1) + ' · ' + (tb ? nt('skill') : 'SIAP') + ' = selesai';
    if (!slotBot().length || !(tb || k === 'hp')) return 'Menunggu teman…';
    return (tb ? nt('atas') : 'ATUR BOT') + ' = atur bot';
  }
  if (ps.tanyaReset > 0) return tb ? 'Reset upgrade? ' + nt('skill') + ' = ya · ' + nt('bawah') + ' = batal' : 'Tekan RESET sekali lagi';
  if (tb) return nt('kiri') + '/' + nt('kanan') + ' ganti · ' + nt('skill') + ' = SIAP' + (bisaReset(s) ? ' · ' + nt('atas') + ' = reset' : '');
  if (k === 'hp') return 'Pakai tombol di HP';
  return '';
}

function kartuPanel(P, warna, sorot) {
  ctx.fillStyle = 'rgba(255,250,235,0.94)';
  kotakBulat(P.x, P.y, P.w, P.h, 16); ctx.fill();
  ctx.strokeStyle = sorot || warna; ctx.lineWidth = sorot ? 6 : 4; ctx.stroke();
}
function tombolPanel(b, teks, isi, warnaTeks, uk) {
  ctx.fillStyle = isi;
  kotakBulat(b.x, b.y, b.w, b.h, 10); ctx.fill();
  ctx.fillStyle = warnaTeks;
  ctx.font = 'bold ' + (uk || 18) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(teks, b.x + b.w / 2, b.y + b.h / 2 + 1);
}
// Petunjuk singkat cara memilih upgrade untuk kontroler slot s (tombolHP = label tombol pilih di HP).
function petunjukPilihan(s, tombolHP) {
  const k = G.kontrol[s], tb = KONTROLER[k].tombol;
  // pilihan tersusun atas → bawah (bukan lagi 3 kartu kiri-tengah-kanan): sorot dengan atas/bawah
  if (tb) return namaTombol(tb.atas[0]) + '/' + namaTombol(tb.bawah[0]) + ' sorot · ' + namaTombol(tb.skill[0]) + ' pilih';
  if (k === 'hp') return '▲ ▼ di HP · ' + tombolHP + ' pilih';
  return 'Ketuk ikon → baca → PILIH';
}
// Teks kecil rata kanan di baris judul panel; dilewati bila bertabrakan dengan judul.
function petunjukJudul(teks, kanan, y, kiriJudul) {
  ctx.font = '10px system-ui, sans-serif';
  if (kanan - ctx.measureText(teks).width < kiriJudul + 8) return;
  ctx.fillStyle = '#7a6c55'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(teks, kanan, y);
}
// Tokoh di panel (dipakai juga oleh transisi masuk).
function posTokoh(s) {
  const c = tataPanel(s).tengah, uk = clamp(c.h / 46, 1, 2.2);
  return { x: c.x + 18 * uk + 2, y: c.y + c.h * 0.62, uk };
}
// ---------- pilihan upgrade dua langkah: sorot ikon → baca detail → PILIH ----------
// Dipakai layar tugu (mode upgrade) dan tahap kartu di layar pilih peran (permintaan pemilik 18-12-2026:
// kartu tiga sejajar terlalu sempit untuk membaca keterangan, dan sekali ketuk langsung terpilih).
// Kiri: satu ikon per pilihan (tiga jalur selalu tampil; saat Warisan tersedia, hanya opsi yang sah).
// Kanan: detail ikon tersorot (nama, keterangan penuh, tokoh dengan wujud sesudahnya) + tombol PILIH.
// Ketuk ikon yang sudah tersorot = jalan pintas PILIH.
const kunciKartu = opsi => opsi.some(j => URUT_WARISAN.includes(j)) ? opsi : URUT_JALUR;
function tataPilihan(a, opsi) {
  const kunci = kunciKartu(opsi), n = kunci.length;
  const top = a.y + 18, h = a.y + a.h - top, gap = 4;
  const iw = clamp(a.w * 0.2, 58, 86), ih = (h - gap * (n - 1)) / n;
  const ikon = kunci.map((j, i) => ({ j, b: { x: a.x + 2, y: top + i * (ih + gap), w: iw, h: ih } }));
  const detail = { x: a.x + iw + 8, y: top, w: a.w - iw - 10, h };
  const bh = clamp(h * 0.26, 26, 36), bw = clamp(detail.w * 0.28, 78, 116);
  const pilih = { x: detail.x + detail.w - bw - 6, y: detail.y + detail.h - bh - 6, w: bw, h: bh };
  return { ikon, detail, pilih };
}
// Hasil ketuk: { sorot: j } | { pilih: j } | null.
function ketukPilihan(a, opsi, kursor, x, y) {
  const T = tataPilihan(a, opsi);
  const k = T.ikon.find(o => opsi.includes(o.j) && dalamKotak(o.b, x, y));
  if (k) return k.j === kursor ? { pilih: k.j } : { sorot: k.j };
  if (kursor && opsi.includes(kursor) && dalamKotak(T.pilih, x, y)) return { pilih: kursor };
  return null;
}
const isiPilihan = (peran, lv, opsi, j) => opsi.includes(j) ? WARISAN[peran][j] || upgradeBerikut(peran, lv, j) : null;
function lvSesudah(lv, j) {
  const b = { ...lv };
  if (JALUR[j]) b[j] = (b[j] || 0) + 1; else b.warisan = j;
  return b;
}
// Petunjuk cara memilih (petunjukPilihan) digambar pemanggil di luar panel detail, supaya keterangan dapat ruang penuh.
function gambarPilihan(a, peran, lv, opsi, kursor, dipilih) {
  const T = tataPilihan(a, opsi), wkt = performance.now() / 1000;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const { j, b } of T.ikon) {
    const u = isiPilihan(peran, lv, opsi, j), J = gayaUpgrade(j), sorot = u && kursor === j;
    ctx.globalAlpha = u ? 1 : 0.35;
    ctx.fillStyle = sorot ? J.warna : '#f1e3c4';
    kotakBulat(b.x, b.y, b.w, b.h, 9); ctx.fill();
    if (sorot) { ctx.strokeStyle = '#3a3226'; ctx.lineWidth = 2.5; ctx.stroke(); }
    const dua = b.h >= 34, cy = b.y + b.h / 2 - (dua ? 7 : 0);
    ctx.font = clamp(b.h * 0.4, 12, 18) + 'px system-ui, sans-serif'; ctx.fillStyle = '#000';
    ctx.fillText(J.ikon, b.x + b.w * 0.3, cy);
    ctx.fillStyle = sorot ? '#fff' : J.warna; ctx.font = 'bold 12px system-ui, sans-serif';
    const tingkat = JALUR[j] ? (u ? 'Lv' + ((lv[j] || 0) + 1) : 'MAX') : PASANGAN_WARISAN[j].map(k => JALUR[k].ikon).join('');
    ctx.fillText(tingkat, b.x + b.w * 0.66, cy);
    if (dua) {
      ctx.font = '10px system-ui, sans-serif'; ctx.fillStyle = sorot ? '#fff' : '#6b5f4c';
      ctx.fillText(JALUR[j] ? JALUR[j].nama : j === RAHASIA ? 'Puncak' : 'Warisan', b.x + b.w / 2, cy + 15);
    }
    if (dipilih === j) { // centang: pilihan yang sudah dikunci
      ctx.fillStyle = '#3fbf5f'; ctx.beginPath(); ctx.arc(b.x + b.w - 7, b.y + 7, 7, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 10px system-ui, sans-serif'; ctx.fillText('✓', b.x + b.w - 7, b.y + 7.5);
    }
  }
  ctx.globalAlpha = 1;
  // detail
  const D = T.detail, u = isiPilihan(peran, lv, opsi, kursor), J = gayaUpgrade(kursor);
  ctx.fillStyle = '#fbf3df'; kotakBulat(D.x, D.y, D.w, D.h, 10); ctx.fill();
  ctx.strokeStyle = u ? J.warna : '#d8c8a6'; ctx.lineWidth = 2.5; ctx.stroke();
  if (!u) {
    ctx.fillStyle = '#7a6c55'; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Pilih satu ikon di kiri', D.x + D.w / 2, D.y + D.h / 2);
    return;
  }
  // tokoh dengan wujud sesudah upgrade (kanan atas, di atas tombol PILIH)
  const fw = clamp(D.h * 0.62, 46, 92), fh = T.pilih.y - D.y - 4, uk = clamp(Math.min(fh / 52, fw / 40), 0.8, 1.9);
  const fx = D.x + D.w - fw / 2 - 6, fy = D.y + fh * 0.62;
  gambarPahlawan(peran, fx, fy, uk, Math.PI / 2 + Math.sin(wkt * 2) * 0.25, 0, 0, { lv: lvSesudah(lv, kursor), diam: true });
  // teks
  const tx = D.x + 10, tw = D.w - fw - 20;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = J.warna; ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText(J.ikon + ' ' + (JALUR[kursor] ? JALUR[kursor].nama + ' Lv' + ((lv[kursor] || 0) + 1) : kursor === RAHASIA ? 'Puncak Legenda' : 'Warisan Legenda'), tx, D.y + 15);
  ctx.fillStyle = '#3a3226'; ctx.font = 'bold ' + clamp(D.w * 0.05, 13, 17) + 'px system-ui, sans-serif';
  tulisBaris(u.nama, tx, D.y + 33, tw, 17, 1);
  // keterangan boleh turun sampai sebaris tombol PILIH (lebarnya dibatasi tokoh di atas & tombol di bawah)
  const uk2 = clamp(D.h * 0.1, 11, 14), mulai = D.y + 33 + uk2 + 6;
  ctx.fillStyle = '#4e4434'; ctx.font = uk2 + 'px system-ui, sans-serif';
  tulisBaris(u.ket, tx, mulai, Math.min(tw, T.pilih.x - tx - 6), uk2 + 3, Math.max(1, Math.floor((D.y + D.h - 4 - mulai) / (uk2 + 3)) + 1));
  const sudah = dipilih === kursor;
  tombolPanel(T.pilih, sudah ? '✓ Dipilih' : '✓ PILIH', sudah ? '#3fbf5f' : J.warna, '#fff', Math.min(16, T.pilih.w * 0.16));
}
// Pohon upgrade kecil: kolom = jalur, baris = level (Lv1 di bawah).
function gambarPohon(a, peran, lv) {
  const maks = Math.max(...URUT_JALUR.map(j => UPGRADE[peran][j].length));
  const warisan = punyaWarisan(lv) && WARISAN[peran][lv.warisan];
  const cw = a.w / 3, top = a.y + 16, rh = (a.y + a.h - top - (warisan ? 16 : 0)) / maks;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  URUT_JALUR.forEach((j, ci) => {
    const J = JALUR[j], x = a.x + ci * cw;
    ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = '#000';
    ctx.fillText(J.ikon, x + cw / 2, a.y + 6);
    for (let n = 0; n < maks; n++) {
      const u = UPGRADE[peran][j][n], punya = n < (lv[j] || 0);
      const b = { x: x + 2, y: top + (maks - 1 - n) * rh + 2, w: cw - 4, h: rh - 4 };
      ctx.fillStyle = punya ? J.warna : 'rgba(0,0,0,0.06)';
      kotakBulat(b.x, b.y, b.w, b.h, 7); ctx.fill();
      ctx.fillStyle = punya ? '#fff' : 'rgba(58,50,38,0.5)';
      ctx.font = (punya ? 'bold ' : '') + clamp(b.w * 0.105, 9, 11) + 'px system-ui, sans-serif';
      tulisBaris(u ? u.nama : '—', b.x + b.w / 2, b.y + b.h / 2 - (b.h > 30 ? 5 : 0), b.w - 6, 11, 2);
    }
  });
  if (warisan) {
    ctx.fillStyle = gayaUpgrade(lv.warisan).warna; ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.fillText(gayaUpgrade(lv.warisan).ikon + ' ' + warisan.nama, a.x + a.w / 2, a.y + a.h - 7, a.w);
  }
}

// tanpaTokoh: dipakai transisi (tokoh digambar terbang terpisah).
function gambarPilih(tanpaTokoh) {
  const wkt = performance.now() / 1000;
  for (let s = 0; s < 4; s++) {
    diKursi(s, (lw, lh) => {
      const P = tataPanel(s);
      if (!slotAktif(s)) {
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; kotakBulat(P.x, P.y, P.w, P.h, 16); ctx.fill();
        ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        teksTepi('P' + (s + 1) + ' kosong', lw / 2, lh / 2, '#fff', 'rgba(50,70,30,0.7)', 3);
        return;
      }
      const ps = G.pilih[s], id = peranPilih(s), d = PERAN[id], w = WARNA_SLOT[s];
      const bot = !slotManusia(s), K = KONTROLER[G.kontrol[s]], lv = G.upgrade[s], c = P.tengah;
      const pengatur = [0, 1, 2, 3].find(t => G.atur[t] === s);
      kartuPanel(P, w, pengatur != null ? WARNA_SLOT[pengatur] : null);

      if (ps.tahap === 'kartu' && !bot) {
        // memilih upgrade sampai jatah habis
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = w; ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.fillText('P' + (s + 1) + ' · ' + d.nama + ' · Upgrade (' + (totalLv(lv) + 1) + '/' + jatahUpgrade() + ')', c.x + 2, c.y + 6);
        gambarPilihan(c, id, lv, opsiPraLevel(s), ps.kursor, null);
        tombolPanel(P.kembali, '◀ Peran', '#f1e3c4', '#6b5536', 15);
        const tb = K.tombol;
        ctx.fillStyle = '#7a6c55'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        tulisBaris(petunjukPilihan(s, 'SIAP') + (tb ? ' · ' + namaTombol(tb.kiri[0]) + ' kembali' : ''),
          (P.kembali.x + P.kembali.w + P.x + P.w) / 2, P.by + P.kiri.h / 2 - 6, P.w - P.kembali.w - 30, 13, 2);
        return;
      }

      const kunci = !bot && ps.siap;
      tombolPanel(P.kiri, '◀', kunci ? '#ddd' : '#f1e3c4', kunci ? '#aaa' : '#6b5536');
      tombolPanel(P.kanan, '▶', kunci ? '#ddd' : '#f1e3c4', kunci ? '#aaa' : '#6b5536');
      if (!bot && bisaReset(s)) {
        const tanya = ps.tanyaReset > 0;
        tombolPanel(P.reset, tanya ? 'Yakin?' : '↺ Reset', tanya ? '#ff8a6a' : '#f1e3c4', tanya ? '#fff' : '#6b5536', 13);
      }
      if (bot) tombolPanel(P.siap, '🤖 BOT', '#e6dcc6', '#6b5f4c', Math.min(16, P.siap.w * 0.16));
      else {
        const perlu = !ps.siap && opsiPraLevel(s).length > 0;
        tombolPanel(P.siap, ps.siap ? '✔ SIAP' : perlu ? 'UPGRADE ▶' : 'SIAP', ps.siap ? '#3fbf5f' : w, '#fff', Math.min(perlu ? 15 : 18, P.siap.w * 0.15));
      }
      // kiri: tokoh + nama · kanan: pohon upgrade
      const pt = posTokoh(s);
      gambarTandaLatar(pt.x, c.y + c.h / 2, Math.min(c.h * 0.5, c.w * 0.24), lv, 0.2); // simbol Tanda samar di belakang tokoh (tanda.js)
      if (!tanpaTokoh) gambarPahlawan(id, pt.x, pt.y, pt.uk, Math.PI / 2 + Math.sin(wkt * 2 + s) * 0.3, 0, 0, { lv, diam: true });
      const ax = pt.x + 18 * pt.uk + 6, pohonX = c.x + c.w * 0.45, aw = pohonX - ax - 6;
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = w; ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.fillText('P' + (s + 1) + ' ' + K.ikon, ax, c.y + 12);
      ctx.fillStyle = '#3a3226'; ctx.font = 'bold ' + clamp(aw * 0.15, 12, 18) + 'px system-ui, sans-serif';
      ctx.fillText(d.nama, ax, c.y + 32);
      ctx.fillStyle = '#6b5f4c'; ctx.font = clamp(aw * 0.085, 9, 12) + 'px system-ui, sans-serif';
      tulisBaris(d.ket, ax, c.y + 48, aw, 13, Math.max(1, Math.floor((c.h - 44) / 13)));
      gambarPohon({ x: pohonX, y: c.y, w: c.x + c.w - pohonX, h: c.h }, id, lv);
      // petunjuk di sela tombol
      const gx = (bisaReset(s) && !bot ? P.reset.x + P.reset.w : P.kanan.x + P.kanan.w) + 6, gw = P.siap.x - 6 - gx;
      const tunjuk = petunjukPilih(s);
      if (gw > 40 && tunjuk) {
        ctx.fillStyle = '#7a6c55'; ctx.font = '10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        tulisBaris(tunjuk, gx + gw / 2, P.by + P.kiri.h / 2 - 6, gw, 12, 3);
      }
    });
  }
  // judul bersama di tengah layar
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const judul = 'Level ' + (G.levelIdx + 1) + ' · ' + LEVEL[G.levelIdx].nama + ' · ' + KES().nama;
  ctx.font = 'bold 14px system-ui, sans-serif';
  const tw = ctx.measureText(judul).width + 28;
  ctx.fillStyle = 'rgba(60,90,40,0.92)'; kotakBulat(W / 2 - tw / 2, H / 2 - 14, tw, 28, 14); ctx.fill();
  ctx.fillStyle = '#fff8d8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(G.pilihT > 0 || G.mode === 'transisi' ? 'Mulai!' : judul, W / 2, H / 2 + 1);
}
// Teks terbungkus sederhana.
function tulisBaris(teks, x, y, lebar, tinggi, maks) {
  const kata = teks.split(' ');
  let baris = '', n = 0;
  for (const k of kata) {
    const uji = baris ? baris + ' ' + k : k;
    if (ctx.measureText(uji).width > lebar && baris) {
      ctx.fillText(baris, x, y); y += tinggi; n++;
      if (n >= maks) return;
      baris = k;
    } else baris = uji;
  }
  if (baris) ctx.fillText(baris, x, y);
}

// ---------- transisi masuk: tokoh di panel mengecil & terbang ke titik mulai ----------
const LAMA_TRANSISI = 0.9;
function catatAsalTransisi() {
  return [0, 1, 2, 3].filter(slotAktif).map(s => {
    const pt = posTokoh(s), [x, y] = keLayar(s, pt.x, pt.y);
    return { s, x, y, uk: pt.uk, putar: dibalik(s) ? Math.PI : 0 };
  });
}
function gambarTransisi() {
  const k = clamp(G.transT / LAMA_TRANSISI, 0, 1), e = 1 - Math.pow(1 - k, 3);
  const pudar = clamp(1 - k * 2.2, 0, 1);
  if (pudar > 0) { ctx.globalAlpha = pudar; gambarPilih(true); ctx.globalAlpha = 1; }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (const a of G.transAsal) {
    const p = pemainSlot(a.s);
    if (!p) continue;
    const tx = W / 2 + (p.x - cam.x) * cam.z, ty = H / 2 + (p.y - cam.y) * cam.z;
    const x = lerp(a.x, tx, e), y = lerp(a.y, ty, e) - Math.sin(k * Math.PI) * 40, uk = lerp(a.uk, cam.z, e);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a.putar * (1 - e));
    gambarPahlawan(p.peranId, 0, 0, uk, Math.PI / 2, 0, 0, { lv: p.lv, diam: true });
    ctx.restore();
  }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

// ---------- layar upgrade sebelum bos ----------
// Satu kesempatan per slot. Pilihan manusia dikomit bersama setelah masa konfirmasi.
const peranSlotIni = s => { const p = pemainSlot(s); return p ? p.peranId : (G.peran[s] || URUT_PERAN[s % URUT_PERAN.length]); };
function bukaUpgrade(jatah, judul, lanjut) {
  const opsi = G.upgrade.map((lv, s) => opsiUpgrade(peranSlotIni(s), lv, jatah));
  if (!opsi.some(ada => ada.length)) { lanjut(); return; }
  G.up = { jatah, judul, opsi, pilih: [null, null, null, null], kursor: opsi.map(ada => ada[0] || null), tunggu: 0, lanjut };
  G.modeSebelum = G.mode;
  G.mode = 'upgrade';
  lepasSemuaJari();
  Snd.main('tanda');
  if (upgradeLengkap()) pilihanUpgradeLengkap();
}
const upgradeLengkap = () => G.up?.opsi.every((ada, s) => !slotManusia(s) || !ada.length || !!G.up.pilih[s]);
function pilihUpgrade(s, j) {
  if (!G.up || !slotManusia(s) || !G.up.opsi[s].includes(j)) return;
  G.up.pilih[s] = j;
  G.up.kursor[s] = j;
  Snd.main('pilih');
  if (upgradeLengkap()) G.up.tunggu = 0.7; // jeda singkat: masih boleh berubah pikiran
}
// Dipanggil tiap frame dari loop selama mode 'upgrade'.
function updateUpgrade(dt) {
  const u = G.up;
  if (!u || u.tunggu <= 0) return;
  u.tunggu -= dt;
  if (u.tunggu <= 0 && upgradeLengkap()) pilihanUpgradeLengkap();
}
function pilihanUpgradeLengkap() {
  const u = G.up;
  if (!upgradeLengkap()) return;
  for (let s = 0; s < 4; s++) {
    const ada = u.opsi[s];
    if (!ada.length) continue;
    const j = slotManusia(s) ? u.pilih[s] : acak(opsiBot(ada));
    if (!ambilUpgrade(peranSlotIni(s), G.upgrade[s], j, u.jatah)) continue;
    const p = pemainSlot(s);
    if (p) pasangKuat(p, G.upgrade[s]);
  }
  G.up = null;
  u.lanjut();
}
const areaUpgrade = P => ({ x: P.x + 6, y: P.y + 12, w: P.w - 12, h: P.h - 20 });
function ketukUpgrade(sx, sy, e) {
  if (!G.up) return;
  const s = kuadranDi(sx, sy);
  if (!slotManusia(s) || !bolehKetuk(s, e)) return;
  const [x, y] = keLokal(s, sx, sy), P = tataPanel(s);
  const r = ketukPilihan(areaUpgrade(P), G.up.opsi[s], G.up.kursor[s], x, y);
  if (r?.pilih) pilihUpgrade(s, r.pilih);
  else if (r) { G.up.kursor[s] = r.sorot; Snd.main('ambil'); }
}
// Keyboard: kiri/kanan memindah sorotan, skill = pilih.
function tombolUpgrade(s, aksi) {
  const u = G.up;
  if (!u) return;
  const ada = u.opsi[s];
  if (!ada.length) return;
  // daftar tegak: atas/bawah menggeser sorotan; kiri/kanan tetap bekerja (naik/turun)
  if (['atas', 'bawah', 'kiri', 'kanan'].includes(aksi)) u.kursor[s] = geserKursor(ada, u.kursor[s], aksi === 'atas' || aksi === 'kiri' ? -1 : 1);
  else if (aksi === 'skill') pilihUpgrade(s, u.kursor[s]);
}
function gambarUpgrade() {
  const u = G.up;
  if (!u) return;
  for (let s = 0; s < 4; s++) {
    if (!slotManusia(s)) continue;
    diKursi(s, () => {
      const P = tataPanel(s), w = WARNA_SLOT[s];
      const peran = peranSlotIni(s), lv = G.upgrade[s];
      kartuPanel(P, w);
      gambarPilihan(areaUpgrade(P), peran, lv, u.opsi[s], u.kursor[s], u.pilih[s]);
      const judul = !u.opsi[s].length ? 'Jatah penuh' : u.pilih[s] ? (upgradeLengkap() ? 'Siap!' : 'Menunggu teman…') : u.judul;
      const teks = 'P' + (s + 1) + ' · ' + PERAN[peran].nama + ' · ' + judul;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = w; ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText(teks, P.x + 10, P.y + 16);
      if (u.opsi[s].length) petunjukJudul(petunjukPilihan(s, 'PILIH'), P.x + P.w - 12, P.y + 16, P.x + 10 + ctx.measureText(teks).width);
    });
  }
}

// Daftar upgrade (HTML) untuk layar jeda.
function htmlDaftarUpgrade() {
  let h = '';
  for (const p of tim) {
    const d = daftarUpgrade(p.peranId, p.lv);
    h += '<div style="margin:4px 0"><b style="color:' + WARNA_SLOT[p.slot] + '">P' + (p.slot + 1) + '</b> ' + p.d.nama + ': ' +
      (d.length ? d.map(x => gayaUpgrade(x.j).ikon + ' ' + x.u.nama).join(' · ') : '<i>belum ada upgrade</i>') + '</div>';
  }
  return h;
}

// ---------- HUD saat bermain ----------
// Tiap slot aktif: "termometer" di pojok luar kuadrannya. Bola di pojok = potret peran,
// batang nyawa memanjang ke arah tengah, lalu lingkaran skill + ikon kontroler.
function tataHUD(s) {
  const q = kuadran(s);
  const [cx, cy] = keLokal(s, s % 2 ? W : 0, s < 2 ? H : 0); // pojok luar dalam koordinat lokal
  const sx = cx === 0 ? 1 : -1, sy = cy === 0 ? 1 : -1;
  const R = 20, bx = cx + sx * (R + 8), by = cy + sy * (R + 8);
  const pj = clamp(q.h * 0.42, 50, 140);
  return { sx, sy, R, bx, by, pj };
}
function gambarHUD() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  // joystick
  for (let k = 0; k < 4; k++) {
    const j = JOY[k] != null ? JARI.get(JOY[k]) : null;
    if (!j) continue;
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = WARNA_SLOT[k]; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(j.ox, j.oy, JOY_R, 0, TAU); ctx.stroke();
    ctx.fillStyle = WARNA_SLOT[k];
    ctx.beginPath(); ctx.arc(j.x, j.y, 20, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (L?.tester) return; // HUD arena ada di panel HTML
  // tombol jeda (tengah atas)
  const b = TOMBOL_JEDA, jx = W / 2;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.arc(jx, b.y, b.r, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a5a3a';
  ctx.fillRect(jx - 6, b.y - 7, 4, 14); ctx.fillRect(jx + 2, b.y - 7, 4, 14);

  const wkt = performance.now() / 1000;
  for (let s = 0; s < 4; s++) {
    const p = pemainSlot(s);
    if (p) diKursi(s, () => gambarTermometer(s, p, wkt));
  }
  // 2 detik pertama: garis dari HUD ke tokohnya + ikon kontroler di atas kepala
  if (G.waktu < 2.5) {
    const a = clamp(2.5 - G.waktu, 0, 1);
    for (let s = 0; s < 4; s++) {
      const p = pemainSlot(s);
      if (!p) continue;
      const h = tataHUD(s), [hx, hy] = keLayar(s, h.bx, h.by);
      const px = W / 2 + (p.x - cam.x) * cam.z, py = H / 2 + (p.y - cam.y) * cam.z;
      ctx.globalAlpha = a * 0.8;
      ctx.strokeStyle = WARNA_SLOT[s]; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(px, py - 10); ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = a;
      ctx.font = '16px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(KONTROLER[G.kontrol[s]].ikon, px, py - p.r * cam.z - 34);
      ctx.globalAlpha = 1;
    }
  }
  // banner: satu, menghadap normal; salinan terbalik bila ada pemain sentuh di kuadran atas
  if (G.banner) {
    const bn = G.banner, a = Math.min(1, (bn.lama - bn.t) / 0.4, bn.t / 0.2);
    ctx.globalAlpha = clamp(a, 0, 1);
    const balik = adaBalik();
    for (const bl of balik ? [false, true] : [false]) {
      diLayar(bl, (lw, lh) => {
        const y = balik ? lh * 0.62 : lh * 0.3;
        let uk = 18;
        ctx.font = 'bold ' + uk + 'px system-ui, sans-serif';
        while (uk > 12 && ctx.measureText(bn.teks).width > lw * 0.5) { uk--; ctx.font = 'bold ' + uk + 'px system-ui, sans-serif'; }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        teksTepi(bn.teks, lw / 2, y, '#fff8d8', 'rgba(70,50,20,0.9)', 5);
      });
    }
    ctx.globalAlpha = 1;
  }
  gambarKartuBos(); // tugu.js
}

function gambarTermometer(s, p, wkt) {
  const h = tataHUD(s), { sx, sy, R, bx, by, pj } = h, w = WARNA_SLOT[s];
  const f = p.tumbang ? 0 : p.hp / p.hpMax, rendah = !p.tumbang && f <= 0.35;
  const warnaIsi = p.tumbang ? '#9a9a9a' : rendah ? '#ff4a3a' : w;
  // batang
  const lb = 14, y0 = by + sy * (R - 4), y1 = by + sy * (R + pj);
  const atas = Math.min(y0, y1), tinggi = Math.abs(y1 - y0);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  kotakBulat(bx - lb / 2 - 3, atas - 3, lb + 6, tinggi + 6, (lb + 6) / 2); ctx.fill();
  ctx.fillStyle = 'rgba(60,60,60,0.25)';
  kotakBulat(bx - lb / 2, atas, lb, tinggi, lb / 2); ctx.fill();
  if (f > 0) {
    const pi = tinggi * f;
    ctx.globalAlpha = rendah ? 0.65 + 0.35 * Math.sin(wkt * 10) : 1;
    ctx.fillStyle = warnaIsi;
    kotakBulat(bx - lb / 2, sy > 0 ? atas : atas + tinggi - pi, lb, pi, Math.min(lb / 2, pi / 2)); ctx.fill();
    ctx.globalAlpha = 1;
  }
  // bola = potret peran
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath(); ctx.arc(bx, by, R + 3, 0, TAU); ctx.fill();
  ctx.fillStyle = warnaIsi;
  ctx.beginPath(); ctx.arc(bx, by, R, 0, TAU); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.arc(bx, by, R - 2, 0, TAU); ctx.clip();
  ctx.fillStyle = '#fff8e8'; ctx.fillRect(bx - R, by - R, R * 2, R * 2);
  if (p.tumbang) ctx.globalAlpha = 0.45;
  gambarPahlawan(p.peranId, bx, by + 8, 0.95, Math.PI / 2, 0, 0);
  ctx.restore();
  ctx.globalAlpha = 1;
  if (p.tumbang && p.bangkit > 0) {
    ctx.strokeStyle = '#3fbf5f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(bx, by, R + 2, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(p.bangkit, 0, 1)); ctx.stroke(); // p.bangkit sudah 0..1 (dulu dibagi WAKTU_BANGKIT lagi: cincin berhenti ±40%)
  }
  // label pemain + lencana upgrade di samping bola
  ctx.textAlign = sx > 0 ? 'left' : 'right'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 13px system-ui, sans-serif';
  teksTepi(p.tumbang ? 'P' + (s + 1) + ' tumbang' : 'P' + (s + 1), bx + sx * (R + 8), by - sy * 6, p.tumbang ? '#ffd0c8' : '#fff', 'rgba(40,40,40,0.8)', 3);
  const ups = URUT_JALUR.map(j => JALUR[j].ikon.repeat(p.lv[j] || 0)).join('') + (punyaWarisan(p.lv) ? gayaUpgrade(p.lv.warisan).ikon : '');
  if (ups) { ctx.font = '11px system-ui, sans-serif'; ctx.fillText(ups, bx + sx * (R + 8), by + sy * 12); }
  // lingkaran skill di ujung batang + ikon kontroler
  const K = KONTROLER[G.kontrol[s]];
  const kx = bx, ky = y1 + sy * 18, siap = p.skillCd <= 0 && !p.tumbang;
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath(); ctx.arc(kx, ky, 16, 0, TAU); ctx.fill();
  ctx.fillStyle = siap ? '#ffd23a' : 'rgba(120,120,120,0.35)';
  ctx.beginPath(); ctx.arc(kx, ky, 14, 0, TAU); ctx.fill();
  if (!siap && !p.tumbang) {
    const fs = 1 - Math.max(0, p.skillCd) / (p.sk.jeda / p.kuat.skill);
    ctx.fillStyle = 'rgba(255,210,58,0.7)';
    ctx.beginPath(); ctx.moveTo(kx, ky); ctx.arc(kx, ky, 14, -Math.PI / 2, -Math.PI / 2 + TAU * fs); ctx.closePath(); ctx.fill();
  }
  const lab = K.skill || '2×';
  ctx.fillStyle = siap ? '#6b3a00' : '#fff';
  ctx.font = 'bold ' + (lab.length > 2 ? 8 : 11) + 'px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(lab, kx, ky + 0.5);
  ctx.font = '13px system-ui, sans-serif';
  ctx.globalAlpha = G.kontrol[s] === 'hp' && !(hpDiSlot(s) && hpDiSlot(s).aktif) ? 0.35 : 1;
  ctx.fillText(K.ikon, kx + sx * 30, ky);
  ctx.globalAlpha = 1;
}
