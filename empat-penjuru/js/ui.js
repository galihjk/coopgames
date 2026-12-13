'use strict';
// =====================================================================
// ui.js — layar pilih peran & layar upgrade (kanvas, satu panel per kuadran),
// HUD termometer di pojok kuadran, banner.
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
  const bh = clamp(h * 0.26, 34, 54), by = y + h - bh - 8;
  const bw = clamp(w * 0.14, 40, 64), sw = clamp(w * 0.3, 80, 150);
  return {
    x, y, w, h, by,
    kiri:  { x: x + 8, y: by, w: bw, h: bh },
    kanan: { x: x + 14 + bw, y: by, w: bw, h: bh },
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
  if (k === 'sentuh') return !mouse;
  if (k === 'mouse') return mouse;
  return false;
}

// ---------- layar pilih peran ----------
// G.pilih[s] = { i (indeks URUT_PERAN), siap }; G.atur[s] = slot bot yang sedang diatur
// pemain keyboard/HP s setelah SIAP (-1 = tidak).
function ketukPilih(sx, sy, e) {
  const s = kuadranDi(sx, sy);
  if (!slotAktif(s) || !bolehKetuk(s, e)) return;
  const [x, y] = keLokal(s, sx, sy);
  const P = tataPanel(s), ps = G.pilih[s], bot = !slotManusia(s);
  if (!bot && dalamKotak(P.siap, x, y)) { ps.siap = !ps.siap; G.atur[s] = -1; }
  else if (bot || !ps.siap) {
    if (dalamKotak(P.kiri, x, y)) gantiPeran(s, -1);
    else if (dalamKotak(P.kanan, x, y) || dalamKotak(P.tengah, x, y)) gantiPeran(s, 1);
    else return;
  } else return;
  Snd.main('ambil');
  cekSemuaSiap();
}
function gantiPeran(s, arah) {
  const ps = G.pilih[s];
  ps.i = (ps.i + arah + URUT_PERAN.length) % URUT_PERAN.length;
}
const slotBot = () => [0, 1, 2, 3].filter(s => G.kontrol[s] === 'bot');
// Kontroler tanpa layar sentuh (keyboard, HP): kiri/kanan = ganti, skill = SIAP.
// Setelah SIAP: atas = atur panel bot berikutnya (kiri/kanan mengganti perannya),
// skill = selesai mengatur / batal SIAP.
function tombolPilih(s, aksi) {
  const ps = G.pilih[s];
  if (!ps) return;
  if (!ps.siap) {
    if (aksi === 'kiri') gantiPeran(s, -1);
    else if (aksi === 'kanan') gantiPeran(s, 1);
    else if (aksi === 'skill') ps.siap = true;
    else return;
  } else {
    const bots = slotBot(), t = G.atur[s];
    if (aksi === 'skill') { if (t >= 0) G.atur[s] = -1; else ps.siap = false; }
    else if (aksi === 'atas') {
      if (!bots.length) return;
      const i = bots.indexOf(t);
      G.atur[s] = i < 0 ? bots[0] : i + 1 < bots.length ? bots[i + 1] : -1;
    } else if ((aksi === 'kiri' || aksi === 'kanan') && t >= 0) gantiPeran(t, aksi === 'kiri' ? -1 : 1);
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
  if (G.pilihT > 0) { G.pilihT -= dt; if (G.pilihT <= 0) mulaiMain(); }
}

function petunjukPilih(s) {
  const k = G.kontrol[s], K = KONTROLER[k], ps = G.pilih[s];
  if (k === 'bot') return 'Peran bot bisa diganti teman';
  if (ps.siap) {
    if (G.atur[s] >= 0) return 'Mengatur bot P' + (G.atur[s] + 1) + ' · ' + (K.tombol ? namaTombol(K.tombol.skill[0]) : 'SIAP') + ' = selesai';
    if (!slotBot().length || !(K.tombol || k === 'hp')) return 'Menunggu teman…';
    return (K.tombol ? namaTombol(K.tombol.atas[0]) : 'ATUR BOT') + ' = atur bot';
  }
  if (K.tombol) return namaTombol(K.tombol.kiri[0]) + '/' + namaTombol(K.tombol.kanan[0]) + ' ganti · ' + namaTombol(K.tombol.skill[0]) + ' = SIAP';
  if (k === 'hp') return 'Pakai tombol di HP';
  return 'Pilih peran, lalu SIAP';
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

function gambarPilih() {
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
      const ps = G.pilih[s], id = URUT_PERAN[ps.i], d = PERAN[id], w = WARNA_SLOT[s];
      const bot = !slotManusia(s), K = KONTROLER[G.kontrol[s]];
      const pengatur = [0, 1, 2, 3].find(t => G.atur[t] === s);
      kartuPanel(P, w, pengatur != null ? WARNA_SLOT[pengatur] : null);
      const kunci = !bot && ps.siap;
      tombolPanel(P.kiri, '◀', kunci ? '#ddd' : '#f1e3c4', kunci ? '#aaa' : '#6b5536');
      tombolPanel(P.kanan, '▶', kunci ? '#ddd' : '#f1e3c4', kunci ? '#aaa' : '#6b5536');
      if (bot) tombolPanel(P.siap, '🤖 BOT', '#e6dcc6', '#6b5f4c', Math.min(16, P.siap.w * 0.16));
      else tombolPanel(P.siap, ps.siap ? '✔ SIAP' : 'SIAP', ps.siap ? '#3fbf5f' : w, '#fff', Math.min(18, P.siap.w * 0.17));
      // tokoh + nama + keterangan
      const c = P.tengah, uk = clamp(c.h / 40, 1.1, 2.4);
      const tx = c.x + 18 * uk + 4;
      gambarPahlawan(id, tx, c.y + c.h * 0.58, uk, Math.PI / 2 + Math.sin(wkt * 2 + s) * 0.3, 0, 0);
      const ax = tx + 18 * uk + 10, aw = c.x + c.w - ax;
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = w; ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText('P' + (s + 1) + '  ' + K.ikon + ' ' + K.nama.split(' · ')[0], ax, c.y + 12);
      ctx.fillStyle = '#3a3226'; ctx.font = 'bold ' + clamp(aw * 0.13, 14, 20) + 'px system-ui, sans-serif';
      ctx.fillText(d.nama, ax, c.y + 34);
      ctx.fillStyle = '#6b5f4c'; ctx.font = clamp(aw * 0.075, 11, 13) + 'px system-ui, sans-serif';
      tulisBaris(d.ket, ax, c.y + 52, aw, 15, Math.max(1, Math.floor((c.h - 48) / 15)));
      // petunjuk di sela tombol
      const gx = P.kanan.x + P.kanan.w + 6, gw = P.siap.x - 6 - gx;
      if (gw > 40) {
        ctx.fillStyle = '#7a6c55'; ctx.font = '11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        tulisBaris(petunjukPilih(s), gx + gw / 2, P.by + P.kiri.h / 2 - 6, gw, 13, 2);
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
  ctx.fillText(G.pilihT > 0 ? 'Mulai!' : judul, W / 2, H / 2 + 1);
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
// G.up = { ke, total, judul, pilih: [id|null per slot], kursor: [indeks per slot], tunggu, lanjut() }
function bukaUpgrade(total, judul, lanjut) {
  if (total <= 0) { lanjut(); return; }
  G.up = { ke: 1, total, judul, pilih: [null, null, null, null], kursor: [0, 0, 0, 0], tunggu: 0, lanjut };
  G.modeSebelum = G.mode;
  G.mode = 'upgrade';
  lepasSemuaJari();
  Snd.main('tanda');
  while (G.manusia === 0 && G.up) pilihanUpgradeLengkap(); // uji tanpa manusia: bot memilih semua
}
const upgradeLengkap = () => G.up && [0, 1, 2, 3].every(s => !slotManusia(s) || G.up.pilih[s]);
function pilihUpgrade(s, id) {
  if (!G.up || !slotManusia(s)) return;
  G.up.pilih[s] = id;
  G.up.kursor[s] = URUT_UPGRADE.indexOf(id);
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
  for (let s = 0; s < 4; s++) {
    const id = slotManusia(s) ? u.pilih[s] : acak(URUT_UPGRADE); // bot (dan slot kosong) memilih acak
    G.upgrade[s].push(id);
    const p = pemainSlot(s);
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
function kartuUpgrade(P, i) {
  const n = URUT_UPGRADE.length, top = P.y + 30, cw = (P.w - 12) / n;
  return { x: P.x + 6 + i * cw + 3, y: top, w: cw - 6, h: P.y + P.h - 8 - top };
}
function ketukUpgrade(sx, sy, e) {
  if (!G.up) return;
  const s = kuadranDi(sx, sy);
  if (!slotManusia(s) || !bolehKetuk(s, e)) return;
  const [x, y] = keLokal(s, sx, sy), P = tataPanel(s);
  for (let i = 0; i < URUT_UPGRADE.length; i++) {
    if (dalamKotak(kartuUpgrade(P, i), x, y)) { pilihUpgrade(s, URUT_UPGRADE[i]); return; }
  }
}
// Keyboard: kiri/kanan memindah sorotan, skill = pilih.
function tombolUpgrade(s, aksi) {
  const u = G.up;
  if (!u) return;
  const n = URUT_UPGRADE.length;
  if (aksi === 'kiri') u.kursor[s] = (u.kursor[s] + n - 1) % n;
  else if (aksi === 'kanan') u.kursor[s] = (u.kursor[s] + 1) % n;
  else if (aksi === 'skill') pilihUpgrade(s, URUT_UPGRADE[u.kursor[s]]);
}
function gambarUpgrade() {
  const u = G.up;
  if (!u) return;
  for (let s = 0; s < 4; s++) {
    if (!slotManusia(s)) continue;
    diKursi(s, () => {
      const P = tataPanel(s), w = WARNA_SLOT[s], K = KONTROLER[G.kontrol[s]];
      kartuPanel(P, w);
      URUT_UPGRADE.forEach((id, i) => {
        const U = UPGRADE[id], b = kartuUpgrade(P, i);
        const dipilih = u.pilih[s] === id, sorot = !!K.tombol && u.kursor[s] === i && !u.pilih[s];
        ctx.fillStyle = dipilih ? U.warna : '#f1e3c4';
        kotakBulat(b.x, b.y, b.w, b.h, 12); ctx.fill();
        if (dipilih || sorot) { ctx.strokeStyle = sorot ? w : '#3a3226'; ctx.lineWidth = 3; ctx.stroke(); }
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = Math.min(28, b.h * 0.26) + 'px system-ui, sans-serif';
        ctx.fillStyle = '#000';
        ctx.fillText(U.ikon, b.x + b.w / 2, b.y + b.h * 0.24);
        ctx.fillStyle = dipilih ? '#fff' : '#3a3226';
        ctx.font = 'bold ' + Math.min(16, b.w * 0.14) + 'px system-ui, sans-serif';
        ctx.fillText(U.nama, b.x + b.w / 2, b.y + b.h * 0.52);
        ctx.fillStyle = dipilih ? '#fff' : '#6b5f4c';
        ctx.font = Math.min(12, b.w * 0.1) + 'px system-ui, sans-serif';
        tulisBaris(U.ket, b.x + b.w / 2, b.y + b.h * 0.72, b.w - 12, 13, 2);
      });
      // judul + upgrade yang sudah dimiliki
      const judul = u.judul + (u.total > 1 ? ' (' + u.ke + '/' + u.total + ')' : '');
      const punya = G.upgrade[s].map(id => UPGRADE[id].ikon).join('');
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = w; ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.fillText('P' + (s + 1) + ' · ' + (u.pilih[s] ? (upgradeLengkap() ? 'Siap!' : 'Menunggu teman…') : judul), P.x + 10, P.y + 16);
      ctx.textAlign = 'right'; ctx.fillStyle = '#6b5f4c'; ctx.font = '12px system-ui, sans-serif';
      if (punya) ctx.fillText('punya: ' + punya, P.x + P.w - 10, P.y + 16);
    });
  }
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
    ctx.beginPath(); ctx.arc(bx, by, R + 2, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(p.bangkit / WAKTU_BANGKIT, 0, 1)); ctx.stroke();
  }
  // label pemain + lencana upgrade di samping bola
  ctx.textAlign = sx > 0 ? 'left' : 'right'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 13px system-ui, sans-serif';
  teksTepi(p.tumbang ? 'P' + (s + 1) + ' tumbang' : 'P' + (s + 1), bx + sx * (R + 8), by - sy * 6, p.tumbang ? '#ffd0c8' : '#fff', 'rgba(40,40,40,0.8)', 3);
  const ups = G.upgrade[s].map(id => UPGRADE[id].ikon).join('');
  if (ups) { ctx.font = '11px system-ui, sans-serif'; ctx.fillText(ups, bx + sx * (R + 8), by + sy * 12); }
  // lingkaran skill di ujung batang + ikon kontroler
  const K = KONTROLER[G.kontrol[s]];
  const kx = bx, ky = y1 + sy * 18, siap = p.skillCd <= 0 && !p.tumbang;
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath(); ctx.arc(kx, ky, 16, 0, TAU); ctx.fill();
  ctx.fillStyle = siap ? '#ffd23a' : 'rgba(120,120,120,0.35)';
  ctx.beginPath(); ctx.arc(kx, ky, 14, 0, TAU); ctx.fill();
  if (!siap && !p.tumbang) {
    const fs = 1 - Math.max(0, p.skillCd) / (p.d.skill.jeda / p.kuat.skill);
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
