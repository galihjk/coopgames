'use strict';
// =====================================================================
// ui.js — layar pilih peran (kanvas, per kursi), HUD, banner, joystick.
// Semua yang dibaca seorang pemain digambar di bingkai kursinya (diKursi).
// =====================================================================

// ---------- banner (pesan singkat untuk semua) ----------
function pasangBanner(teks, lama) { G.banner = { teks, t: 0, lama: lama || 2.2 }; }

// Lokasi panel pilih peran di bingkai lokal kursi k.
function tataPanel(k) {
  const K = KURSI[k], lw = K.lw(), lh = K.lh();
  const sisi = G.manusia >= 3;
  const dalam = Math.min(150, H * 0.2, (sisi ? W * 0.3 : W * 0.6));
  let pw = lw;
  if (k >= 2) pw = H - 2 * dalam - 16; // panel samping di antara panel atas & bawah
  else if (sisi) pw = lw;
  pw = Math.min(pw, 460);
  const x = (lw - pw) / 2, y = lh - dalam;
  const t = dalam - 12;
  const tb = Math.min(48, pw * 0.13);
  return {
    x, y, w: pw, h: dalam,
    kiri:  { x: x + 6, y: y + 6, w: tb, h: t },
    kanan: { x: x + pw - 6 - tb - Math.min(100, pw * 0.26) - 6, y: y + 6, w: tb, h: t },
    siap:  { x: x + pw - 6 - Math.min(100, pw * 0.26), y: y + 6, w: Math.min(100, pw * 0.26), h: t },
    tengah: { x: x + 6 + tb, w: pw - 12 - 2 * tb - Math.min(100, pw * 0.26) - 6 },
  };
}
const dalamKotak = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

function ketukPilih(sx, sy) {
  for (let k = 0; k < G.manusia; k++) {
    const [x, y] = KURSI[k].keLokal(sx, sy);
    const P = tataPanel(k), s = G.pilih[k];
    if (!dalamKotak(P, x, y)) continue;
    if (dalamKotak(P.siap, x, y)) s.siap = !s.siap;
    else if (!s.siap && dalamKotak(P.kiri, x, y)) gantiPeran(k, -1);
    else if (!s.siap && (dalamKotak(P.kanan, x, y) || x > P.tengah.x && x < P.tengah.x + P.tengah.w)) gantiPeran(k, 1);
    Snd.main('ambil');
    cekSemuaSiap();
    return;
  }
}
function gantiPeran(k, arah) {
  const s = G.pilih[k];
  s.i = (s.i + arah + URUT_PERAN.length) % URUT_PERAN.length;
}
// Keyboard: P1 A/D ganti, Enter = semua siap (untuk uji di komputer).
function tombolPilih(kode) {
  if (kode === 'KeyA' || kode === 'ArrowLeft') gantiPeran(0, -1);
  if (kode === 'KeyD' || kode === 'ArrowRight') gantiPeran(0, 1);
  if (kode === 'Enter' || kode === 'Space') { for (const s of G.pilih) s.siap = true; cekSemuaSiap(); }
}
function cekSemuaSiap() {
  if (G.pilih.length && G.pilih.every(s => s.siap)) mulaiMain();
}

function gambarPilih() {
  // latar: area mulai level dengan tim belum ada
  const wkt = performance.now() / 1000;
  for (let k = 0; k < G.manusia; k++) {
    diKursi(k, (lw, lh) => {
      const P = tataPanel(k), s = G.pilih[k], id = URUT_PERAN[s.i], d = PERAN[id];
      const w = WARNA_SLOT[k];
      ctx.fillStyle = 'rgba(255,250,235,0.94)';
      kotakBulat(P.x, P.y, P.w, P.h + 20, 18); ctx.fill();
      ctx.strokeStyle = w; ctx.lineWidth = 4; ctx.stroke();
      // tombol panah
      for (const [b, t] of [[P.kiri, '◀'], [P.kanan, '▶']]) {
        ctx.fillStyle = s.siap ? '#ddd' : '#f1e3c4';
        kotakBulat(b.x, b.y, b.w, b.h, 10); ctx.fill();
        ctx.fillStyle = s.siap ? '#aaa' : '#6b5536';
        ctx.font = 'bold 20px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(t, b.x + b.w / 2, b.y + b.h / 2);
      }
      // tombol siap
      const b = P.siap;
      ctx.fillStyle = s.siap ? '#3fbf5f' : w;
      kotakBulat(b.x, b.y, b.w, b.h, 12); ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold ' + Math.min(18, b.w * 0.2) + 'px system-ui, sans-serif';
      ctx.fillText(s.siap ? '✔ SIAP' : 'SIAP', b.x + b.w / 2, b.y + b.h / 2);
      // tokoh + nama
      const c = P.tengah, uk = Math.min(2.6, P.h / 38);
      const tx = c.x + Math.min(c.w * 0.22, 50);
      gambarPahlawan(id, tx, P.y + P.h * 0.55, uk, Math.PI / 2 + Math.sin(wkt * 2) * 0.3, 0, 0);
      const ax = tx + 18 * uk + 8, aw = c.x + c.w - ax;
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = w; ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('P' + (k + 1), ax, P.y + 22);
      ctx.fillStyle = '#3a3226'; ctx.font = 'bold ' + Math.min(20, aw * 0.16) + 'px system-ui, sans-serif';
      ctx.fillText(d.nama, ax, P.y + 44);
      ctx.fillStyle = '#6b5f4c'; ctx.font = Math.min(13, aw * 0.1) + 'px system-ui, sans-serif';
      tulisBaris(d.ket, ax, P.y + 62, aw, 15, 3);
      // petunjuk di atas panel
      ctx.textAlign = 'center';
      ctx.font = 'bold 14px system-ui, sans-serif';
      teksTepi(s.siap ? 'Menunggu teman…' : 'Pilih peranmu, lalu SIAP', lw / 2, P.y - 14, '#fff', 'rgba(50,70,30,0.85)', 4);
    });
  }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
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

// ---------- layar upgrade (sebelum bos / awal level) ----------
// G.up = { ke, total, pilih: [id|null per kursi], tunggu, lanjut() }
function bukaUpgrade(total, judul, lanjut) {
  if (total <= 0) { lanjut(); return; }
  G.up = { ke: 1, total, judul, pilih: Array(G.manusia).fill(null), tunggu: 0, lanjut };
  G.modeSebelum = G.mode;
  G.mode = 'upgrade';
  lepasSemuaJari();
  Snd.main('tanda');
  while (G.manusia === 0 && G.up) pilihanUpgradeLengkap(); // uji tanpa manusia: bot memilih semua
}
function pilihUpgrade(k, id) {
  if (!G.up) return;
  G.up.pilih[k] = id;
  Snd.main('pilih');
  if (G.up.pilih.every(x => x)) G.up.tunggu = 0.7; // jeda singkat: masih boleh berubah pikiran
}
// Dipanggil tiap frame dari loop selama mode 'upgrade'.
function updateUpgrade(dt) {
  const u = G.up;
  if (!u || u.tunggu <= 0) return;
  u.tunggu -= dt;
  if (u.tunggu <= 0) pilihanUpgradeLengkap();
}
function pilihanUpgradeLengkap() {
  const u = G.up;
  for (let s = 0; s < 4; s++) {
    const id = s < G.manusia ? u.pilih[s] : acak(URUT_UPGRADE); // bot memilih acak
    G.upgrade[s].push(id);
    const p = tim[s];
    if (p) pasangKuat(p, G.upgrade[s]);
  }
  G.jumlahUpgrade++;
  if (u.ke < u.total) {
    u.ke++; u.pilih.fill(null);
    return;
  }
  G.up = null;
  u.lanjut();
}
function ketukUpgrade(sx, sy) {
  if (!G.up) return;
  for (let k = 0; k < G.manusia; k++) {
    const [x, y] = KURSI[k].keLokal(sx, sy);
    const P = tataPanel(k);
    if (!dalamKotak(P, x, y)) continue;
    const cw = (P.w - 12) / URUT_UPGRADE.length;
    const i = clamp(Math.floor((x - P.x - 6) / cw), 0, URUT_UPGRADE.length - 1);
    pilihUpgrade(k, URUT_UPGRADE[i]);
    return;
  }
}
// Keyboard: 1/2/3 = pilihan P1, Enter = pemain lain memilih acak.
function tombolUpgrade(kode) {
  const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(kode);
  if (i >= 0) pilihUpgrade(0, URUT_UPGRADE[i]);
  if (kode === 'Enter' && G.up) G.up.pilih.forEach((x, k) => { if (!x) pilihUpgrade(k, acak(URUT_UPGRADE)); });
}
function gambarUpgrade() {
  const u = G.up;
  if (!u) return;
  for (let k = 0; k < G.manusia; k++) {
    diKursi(k, (lw, lh) => {
      const P = tataPanel(k), w = WARNA_SLOT[k];
      ctx.fillStyle = 'rgba(255,250,235,0.94)';
      kotakBulat(P.x, P.y, P.w, P.h + 20, 18); ctx.fill();
      ctx.strokeStyle = w; ctx.lineWidth = 4; ctx.stroke();
      const cw = (P.w - 12) / URUT_UPGRADE.length;
      URUT_UPGRADE.forEach((id, i) => {
        const U = UPGRADE[id], x = P.x + 6 + i * cw, y = P.y + 6, h = P.h - 12;
        const dipilih = u.pilih[k] === id;
        ctx.fillStyle = dipilih ? U.warna : '#f1e3c4';
        kotakBulat(x + 3, y, cw - 6, h, 12); ctx.fill();
        if (dipilih) { ctx.strokeStyle = '#3a3226'; ctx.lineWidth = 3; ctx.stroke(); }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = Math.min(30, h * 0.26) + 'px system-ui, sans-serif';
        ctx.fillStyle = '#000';
        ctx.fillText(U.ikon, x + cw / 2, y + h * 0.24);
        ctx.fillStyle = dipilih ? '#fff' : '#3a3226';
        ctx.font = 'bold ' + Math.min(16, cw * 0.14) + 'px system-ui, sans-serif';
        ctx.fillText(U.nama, x + cw / 2, y + h * 0.52);
        ctx.fillStyle = dipilih ? '#fff' : '#6b5f4c';
        ctx.font = Math.min(12, cw * 0.1) + 'px system-ui, sans-serif';
        tulisBaris(U.ket, x + cw / 2, y + h * 0.72, cw - 14, 13, 2);
      });
      // judul + upgrade yang sudah dimiliki
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 15px system-ui, sans-serif';
      const judul = u.judul + (u.total > 1 ? ' (' + u.ke + '/' + u.total + ')' : '');
      teksTepi(u.pilih[k] ? (u.pilih.every(x => x) ? 'Siap!' : 'Menunggu teman…') : judul, lw / 2, P.y - 34, '#fff', 'rgba(50,70,30,0.85)', 4);
      const punya = G.upgrade[k].map(id => UPGRADE[id].ikon).join(' ');
      ctx.font = '13px system-ui, sans-serif';
      teksTepi(punya ? 'Upgrade-mu: ' + punya : 'Pilih satu', lw / 2, P.y - 14, '#fff', 'rgba(50,70,30,0.85)', 4);
    });
  }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

// ---------- HUD saat bermain ----------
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
  // tombol jeda
  const b = TOMBOL_JEDA;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a5a3a';
  ctx.fillRect(b.x - 6, b.y - 7, 4, 14); ctx.fillRect(b.x + 2, b.y - 7, 4, 14);

  // strip tiap kursi: siapa duduk di sini + nyawanya
  for (let k = 0; k < G.manusia; k++) {
    const p = tim[k];
    if (!p) continue;
    diKursi(k, (lw, lh) => {
      const w = Math.min(170, lw * 0.42), x = (lw - w) / 2 - 16, y = lh - 16;
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      kotakBulat(x - 6, y - 20, w + 44, 30, 10); ctx.fill();
      // skill: lingkaran waktu tunggu, kuning berkilau saat siap (ketuk 2×)
      const sx = x + w + 20, sy = y - 5, siap = p.skillCd <= 0 && !p.tumbang;
      ctx.fillStyle = siap ? '#ffd23a' : 'rgba(120,120,120,0.35)';
      ctx.beginPath(); ctx.arc(sx, sy, 12, 0, TAU); ctx.fill();
      if (!siap && !p.tumbang) {
        const f = 1 - Math.max(0, p.skillCd) / (p.d.skill.jeda / p.kuat.skill);
        ctx.fillStyle = 'rgba(255,210,58,0.7)';
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.arc(sx, sy, 12, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = siap ? '#6b3a00' : '#fff';
      ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('2×', sx, sy + 0.5);
      ctx.fillStyle = WARNA_SLOT[k];
      ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('P' + (k + 1) + ' · ' + p.d.nama, x, y - 10);
      ctx.fillStyle = 'rgba(60,60,60,0.35)'; ctx.fillRect(x, y - 2, w, 7);
      ctx.fillStyle = p.tumbang ? '#aaa' : p.hp / p.hpMax > 0.35 ? '#3fbf5f' : '#ff5a4a';
      ctx.fillRect(x, y - 2, w * p.hp / p.hpMax, 7);
      if (p.tumbang) {
        ctx.fillStyle = '#c0392b'; ctx.textAlign = 'right';
        ctx.fillText('TUMBANG', x + w, y - 10);
      }
    });
  }
  // banner
  if (G.banner) {
    const bn = G.banner, a = Math.min(1, (bn.lama - bn.t) / 0.4, bn.t / 0.2);
    ctx.globalAlpha = clamp(a, 0, 1);
    const n = Math.max(1, G.manusia);
    for (let k = 0; k < n; k++) {
      diKursi(k, (lw, lh) => {
        const y = lh - Math.min(lh * 0.32, 160);
        const maks = k >= 2 ? H - 2 * 180 : lw * 0.9;
        let uk = 20;
        ctx.font = 'bold ' + uk + 'px system-ui, sans-serif';
        while (uk > 12 && ctx.measureText(bn.teks).width > maks) { uk--; ctx.font = 'bold ' + uk + 'px system-ui, sans-serif'; }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        teksTepi(bn.teks, lw / 2, y, '#fff8d8', 'rgba(70,50,20,0.9)', 5);
      });
    }
    ctx.globalAlpha = 1;
  }
}
