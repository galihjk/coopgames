'use strict';
// =====================================================================
// tanda.js — Tanda Penjuru di punggung tangan (HUD_TANDA_PENJURU.md, Tahap 6).
//
// gambarTanganTanda(x, y, tinggi, o): satu tangan kanan dilihat dari punggungnya, jari ke atas.
//   (x, y) = tengah bawah lengan baju; tinggi = px dari bawah lengan sampai ujung jari tengah.
//   o = { lv (build), baru: { j, k } (slot yang baru menyala, k 0..1), incar: { j, k } (slot yang
//         sedang diisi sebelum kilat), pendar (0..1, cahaya Tanda), putar (rad), lengan (warna) }
// Satuan gambar: tinggi tangan 100, titik asal = bawah tengah. Satu warna kulit untuk semua tokoh.
// Simbol: 9 slot luar (3 ATK atas, 3 DEF kanan bawah, 3 SKILL kiri bawah, Lv1→Lv3 searah jarum jam,
//   makin tinggi makin besar) + inti tengah (Warisan Legenda). Bentuk per jalur berbeda, tidak hanya warna.
// Dipakai di: latar cerita 'tangan' (prolog, cerita.js) dan POSE sesudah memilih upgrade (sinema.js).
// =====================================================================

const KULIT_TANGAN = { isi: '#f0c49c', tepi: '#8a5a3a', bayang: '#d9a37c', kuku: '#f8ddd0' };
const TINTA_TANDA = 'rgba(92,48,36,0.6)';
const PUSAT_TANDA = { y: -50, r: 16 };

// Sudut slot luar: jalur j, tingkat n (1..3). 0 = kanan, −π/2 = atas.
const sudutSlotTanda = (j, n) => -Math.PI / 2 + URUT_JALUR.indexOf(j) * TAU / 3 + (n - 2) * 0.5;
// Keadaan satu slot: 'baru' (baru menyala), 'aktif', atau 'redup'. j = jalur atau 'inti'.
function keadaanSlotTanda(lv, j, n, baru) {
  if (j === 'inti') {
    if (!punyaWarisan(lv)) return 'redup';
    return baru && !URUT_JALUR.includes(baru) ? 'baru' : 'aktif';
  }
  if (n > (lv[j] || 0)) return 'redup';
  return baru === j && n === lv[j] ? 'baru' : 'aktif';
}

function kapsul(x, y, w, len, sudut) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(sudut);
  ctx.beginPath(); ctx.moveTo(-w / 2, 4); ctx.lineTo(-w / 2, -len + w / 2);
  ctx.arc(0, -len + w / 2, w / 2, Math.PI, 0); ctx.lineTo(w / 2, 4); ctx.closePath();
  ctx.restore();
}
// [x, panjang, sudut] jari telunjuk → kelingking; jempol di kiri (tangan kanan dari punggung)
const JARI_TANGAN = [[-18, 27, -0.1], [-6, 31, -0.03], [6, 28, 0.04], [17.5, 21, 0.13]];
function jalurTelapak() {
  ctx.beginPath();
  ctx.moveTo(-17, -12); ctx.lineTo(-17, -24);
  ctx.quadraticCurveTo(-27, -40, -25.5, -62);
  ctx.quadraticCurveTo(-24, -71, -13, -71);
  ctx.lineTo(13, -71);
  ctx.quadraticCurveTo(24.5, -70, 24, -60);
  ctx.quadraticCurveTo(23, -40, 17, -24);
  ctx.lineTo(17, -12); ctx.closePath();
}
function bentukTangan(isi) {
  const f = () => { if (isi) ctx.fill(); else ctx.stroke(); };
  JARI_TANGAN.forEach(([x, len, s]) => { kapsul(x, -64, 11.5, len, s); f(); });
  kapsul(-21, -34, 12.5, 26, -0.85); f(); // jempol
  jalurTelapak(); f();
}

function gambarTanganTanda(x, y, tinggi, o = {}) {
  const s = tinggi / 100, wkt = performance.now() / 1000;
  ctx.save(); ctx.translate(x, y); if (o.putar) ctx.rotate(o.putar); ctx.scale(s, s);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // garis tepi dulu (tebal), lalu isi: siluet menyatu tanpa garis di pangkal jari
  ctx.strokeStyle = KULIT_TANGAN.tepi; ctx.lineWidth = 3.2; bentukTangan(false);
  ctx.fillStyle = KULIT_TANGAN.isi; bentukTangan(true);
  // kuku & lipatan buku jari
  JARI_TANGAN.forEach(([x0, len, sd]) => {
    ctx.save(); ctx.translate(x0, -64); ctx.rotate(sd);
    ctx.fillStyle = KULIT_TANGAN.kuku; ctx.beginPath(); ctx.ellipse(0, -len + 6, 3.4, 4.6, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = KULIT_TANGAN.bayang; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, -len * 0.45, 2.6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.restore();
  });
  ctx.strokeStyle = KULIT_TANGAN.bayang; ctx.lineWidth = 1.4;
  for (const [x0] of JARI_TANGAN) { ctx.beginPath(); ctx.arc(x0, -66, 3, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
  // lengan baju + manset
  ctx.fillStyle = o.lengan || '#5b5f8a'; kotakBulatTangan(-23, -18, 46, 18, 4); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-23, -18, 46, 4);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5; kotakBulatTangan(-23, -18, 46, 18, 4); ctx.stroke();
  ctx.translate(0, PUSAT_TANDA.y);
  gambarSimbolTanda(o.lv || lvKosong(), o, wkt);
  ctx.restore();
}
function kotakBulatTangan(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// Bentuk slot per jalur: ofensif = segitiga ke luar, defensif = belah ketupat, skill = lingkaran bertitik.
function bentukSlot(j, u) {
  ctx.beginPath();
  if (j === 'ofensif') { ctx.moveTo(u * 1.15, 0); ctx.lineTo(-u * 0.75, -u); ctx.lineTo(-u * 0.75, u); ctx.closePath(); }
  else if (j === 'defensif') { ctx.moveTo(u, 0); ctx.lineTo(0, -u); ctx.lineTo(-u, 0); ctx.lineTo(0, u); ctx.closePath(); }
  else ctx.arc(0, 0, u * 0.85, 0, TAU);
}
function gambarSimbolTanda(lv, o, wkt) {
  const R = PUSAT_TANDA.r, r0 = 11.5, alfa = ctx.globalAlpha, baru = o.baru && o.baru.j;
  const pendar = o.pendar || 0;
  if (pendar > 0) { // Tanda berpendar (kemampuan awal)
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, R * 1.9);
    g.addColorStop(0, 'rgba(255,236,160,' + 0.55 * pendar + ')'); g.addColorStop(1, 'rgba(255,236,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R * 1.9, 0, TAU); ctx.fill();
  }
  // lingkar luar, lingkar inti, dan pemisah kelompok (gaya tato geometris)
  ctx.strokeStyle = TINTA_TANDA; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, R + 2.2, 0, TAU); ctx.setLineDash([1.5, 2]); ctx.stroke(); ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(0, 0, 6.2, 0, TAU); ctx.stroke();
  for (let g = 0; g < 3; g++) {
    const s = -Math.PI / 2 + g * TAU / 3 + Math.PI / 3, c = Math.cos(s), n = Math.sin(s);
    ctx.beginPath(); ctx.moveTo(c * 7.5, n * 7.5); ctx.lineTo(c * (R + 3.5), n * (R + 3.5)); ctx.stroke();
  }
  if (pendar > 0) { // lingkar luar ikut bersinar
    ctx.strokeStyle = 'rgba(255,226,120,' + 0.7 * pendar + ')'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
  }
  // Warisan: cahaya dua jalur prasyarat mengalir ke inti
  const inti = keadaanSlotTanda(lv, 'inti', 0, baru);
  if (inti !== 'redup') {
    const f = inti === 'baru' ? Math.min(1, o.baru.k / 0.45) : 1;
    ctx.lineWidth = 1.8;
    for (const j of PASANGAN_WARISAN[lv.warisan]) {
      const s = sudutSlotTanda(j, 2), x1 = Math.cos(s) * r0, y1 = Math.sin(s) * r0;
      ctx.strokeStyle = JALUR[j].warna; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 * (1 - f * 0.55), y1 * (1 - f * 0.55)); ctx.stroke();
    }
  }
  // sembilan slot luar
  for (const j of URUT_JALUR) for (let n = 1; n <= 3; n++) {
    const s = sudutSlotTanda(j, n), x = Math.cos(s) * r0, y = Math.sin(s) * r0, u = 1.9 + n * 0.45;
    const kd = keadaanSlotTanda(lv, j, n, baru), w = JALUR[j].warna;
    const incar = o.incar && o.incar.j === j && n === (lv[j] || 0) + 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(s);
    if (kd === 'redup') {
      ctx.strokeStyle = TINTA_TANDA; ctx.lineWidth = 0.9; bentukSlot(j, u); ctx.stroke();
      if (incar) { // sedang diisi: cincin warna jalur mengecil ke slot
        const k = o.incar.k;
        ctx.globalAlpha = alfa * k; ctx.strokeStyle = w; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(0, 0, u + 6 * (1 - k) + 1, 0, TAU); ctx.stroke();
        ctx.fillStyle = w; ctx.globalAlpha = alfa * k * 0.5; bentukSlot(j, u); ctx.fill();
        ctx.globalAlpha = alfa;
      }
    } else {
      const k = kd === 'baru' ? o.baru.k : 1, kilau = kd === 'baru' ? 1 - k : 0;
      if (!o.diam) {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, u * (2.2 + kilau * 3));
        g.addColorStop(0, kd === 'baru' ? 'rgba(255,255,255,0.9)' : w); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = alfa * (kd === 'baru' ? 0.9 : 0.45 + 0.1 * Math.sin(wkt * 3 + n));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, u * (2.2 + kilau * 3), 0, TAU); ctx.fill();
        ctx.globalAlpha = alfa;
      }
      const sk = 1 + kilau * 0.7;
      ctx.scale(sk, sk);
      ctx.fillStyle = kilau > 0.5 ? '#ffffff' : w; bentukSlot(j, u); ctx.fill();
      ctx.strokeStyle = '#fffbe8'; ctx.lineWidth = 0.7; ctx.stroke();
      if (j === 'skill') { ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(0, 0, u * 0.3, 0, TAU); ctx.fill(); }
      if (kd === 'baru' && k < 1) { // gelombang cincin menyebar
        ctx.globalAlpha = alfa * (1 - k); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(0, 0, u + k * 9, 0, TAU); ctx.stroke(); ctx.globalAlpha = alfa;
      }
    }
    ctx.restore();
  }
  // inti (Warisan Legenda): bintang empat penjuru
  if (inti === 'redup') {
    ctx.save(); ctx.globalAlpha = alfa * 0.6; bintangPenjuru(0, 0, 4.6, 0, TINTA_TANDA, alfa * 0.6); ctx.restore();
    if (pendar > 0) bintangPenjuru(0, 0, 4.6, 0, 'rgba(255,230,140,' + pendar * 0.8 + ')', alfa);
  } else {
    const k = inti === 'baru' ? o.baru.k : 1, kilau = inti === 'baru' ? 1 - k : 0;
    if (!o.diam) {
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 9 + kilau * 10);
      g.addColorStop(0, 'rgba(255,240,170,0.95)'); g.addColorStop(1, 'rgba(255,210,74,0)');
      ctx.globalAlpha = alfa * (0.8 + 0.2 * Math.sin(wkt * 4));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 9 + kilau * 10, 0, TAU); ctx.fill();
      ctx.globalAlpha = alfa;
    }
    bintangPenjuru(0, 0, 5.4 + kilau * 3, o.diam ? 0 : wkt * 0.6, '#ffd24a', alfa);
  }
  ctx.globalAlpha = alfa;
}

// ---------- latar cerita 'tangan' (prolog: "tanda bercahaya di tangan kalian itu") ----------
function gambarLatarTangan(c) {
  const wkt = performance.now() / 1000, a = areaPanggung(), t = c.tLatar ?? c.t;
  const muncul = clamp(t / 0.7, 0, 1), e = muncul * muncul * (3 - 2 * muncul);
  const cy = a.y0 + a.h * 0.5;
  const bg = ctx.createRadialGradient(a.cx, cy, 10, a.cx, cy, Math.max(W, H) * 0.7);
  bg.addColorStop(0, '#4a3670'); bg.addColorStop(1, '#130d24');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  const tinggi = Math.min(a.h * 1.02, W * 0.7), y = a.y1 + tinggi * 0.1 + (1 - e) * tinggi * 0.25;
  const ty = y + PUSAT_TANDA.y * tinggi / 100;
  // empat titik cahaya warna pemain berputar mengelilingi Tanda (empat pahlawan)
  for (let k = 0; k < 4; k++) {
    const s = wkt * 0.7 + k * TAU / 4, rx = tinggi * 0.42, ry = tinggi * 0.16;
    const x = a.cx + Math.cos(s) * rx, yy = ty + Math.sin(s) * ry, belakang = Math.sin(s) < 0;
    if (!belakang) continue;
    ctx.globalAlpha = e * 0.8; bintangPenjuru(x, yy, 6, wkt * 2, WARNA_SLOT[k], e * 0.8);
  }
  ctx.globalAlpha = e;
  gambarTanganTanda(a.cx, y, tinggi, { lv: lvKosong(), pendar: (0.55 + 0.35 * Math.sin(wkt * 2.4)) * e });
  for (let k = 0; k < 4; k++) {
    const s = wkt * 0.7 + k * TAU / 4, rx = tinggi * 0.42, ry = tinggi * 0.16;
    if (Math.sin(s) < 0) continue;
    bintangPenjuru(a.cx + Math.cos(s) * rx, ty + Math.sin(s) * ry, 7, wkt * 2, WARNA_SLOT[k], e);
  }
  // kilau naik dari Tanda
  ctx.fillStyle = '#fff3b0';
  for (let k = 0; k < 10; k++) {
    const f = (wkt * 0.35 + k / 10) % 1;
    ctx.globalAlpha = e * Math.sin(f * Math.PI) * 0.8;
    ctx.beginPath(); ctx.arc(a.cx + Math.sin(k * 2.3 + wkt * 0.5) * tinggi * 0.2, ty - f * tinggi * 0.55, 1.5 + (k % 3), 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---------- tangan di kuadran pemain selama POSE (sinema.js) ----------
// t = { p, lama, kini, j } ; k = kemajuan POSE 0..1 ; kilat = titik k saat wujud & slot berganti.
// Tangan meluncur dari pojok luar kuadran KE ARAH tengah layar (berhenti di dalam kuadran, tidak menutupi tim di tengah),
// condong ke tengah; diam selama kilat supaya slot baru terbaca; lalu kembali ke pojok saat nama upgrade muncul.
const POSE_TANGAN = { masuk: 0.18, keluar: 0.8 };
function gambarTanganPose(t, k, kilat) {
  const s = t.p.slot, h0 = v => v * v * (3 - 2 * v);
  const f = h0(clamp(k / POSE_TANGAN.masuk, 0, 1)) * (1 - h0(clamp((k - POSE_TANGAN.keluar) / (1 - POSE_TANGAN.keluar), 0, 1)));
  if (f <= 0) return;
  diKursi(s, (lw, lh) => {
    const h = tataHUD(s), tinggi = clamp(lh * 1.0, 80, 220), luar = h.sx > 0 ? 0 : lw;
    // pojok luar (di luar layar) → ke arah tengah: menyamping ±40% lebar kuadran, condong 0,35 rad
    const x = luar + h.sx * lerp(-tinggi * 0.3, lw * 0.4, f), dalam = lerp(tinggi * 0.75, tinggi * 0.04, f), condong = 0.35 * f;
    const sesudah = k >= kilat;
    const o = sesudah
      ? { lv: t.kini, baru: { j: t.j, k: clamp((k - kilat) / 0.4, 0, 1) }, pendar: 0.4 }
      : { lv: t.lama, incar: URUT_JALUR.includes(t.j) ? { j: t.j, k: k / kilat } : null, pendar: 0.3 + 0.5 * k / kilat };
    o.lengan = WARNA_SLOT[s];
    if (h.sy < 0) gambarTanganTanda(x, lh + dalam, tinggi, { ...o, putar: h.sx * condong }); // pojok bawah: naik dari tepi bawah
    else gambarTanganTanda(x, -dalam, tinggi, { ...o, putar: Math.PI - h.sx * condong }); // pojok atas: turun dari tepi atas
  });
}

// ---------- latar simbol di panel pilih peran (ui.js) ----------
// Tipis & diam (tanpa pendar/putar) supaya tidak bersaing dengan teks dan pohon upgrade; slot build berjalan berwarna samar.
function gambarTandaLatar(x, y, r, lv, alfa) {
  const sk = r / (PUSAT_TANDA.r + 3.5);
  ctx.save(); ctx.translate(x, y); ctx.scale(sk, sk); ctx.globalAlpha = alfa;
  gambarSimbolTanda(lv || lvKosong(), { diam: true }, 0);
  ctx.restore();
}
