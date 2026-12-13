'use strict';
// =====================================================================
// gambar.js — menggambar dunia (kamera bersama) dan semua entitas.
// Tokoh baru: tambah fungsi di GAMBAR_PERAN / GAMBAR_MUSUH.
// =====================================================================

const cam = { x: 0, y: 0, z: 1 };

function gambarDunia() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = L ? ((L.def.gaya && L.def.gaya.hutan) || GAYA_BAKU.hutan) : GAYA_BAKU.hutan;
  ctx.fillRect(0, 0, W, H);
  if (!L) return;
  const gx = G.goyang > 0 ? rnd(-1, 1) * G.goyang * 14 : 0, gy = G.goyang > 0 ? rnd(-1, 1) * G.goyang * 14 : 0;
  const z = cam.z;
  ctx.setTransform(DPR * z, 0, 0, DPR * z, DPR * (W / 2 - cam.x * z + gx), DPR * (H / 2 - cam.y * z + gy));
  ctx.drawImage(L.kanvas, 0, 0);
  gambarPudar(); // zona yang belum beres tampil kelabu (tugu.js)
  const wkt = performance.now() / 1000;

  gambarKilauAir(wkt);
  gambarGerbang(wkt);
  gambarKabut(wkt);
  gambarLingkaranTugu(wkt);
  gambarPetunjukJalan(wkt);
  gambarBuah(wkt); gambarSarangTidur(wkt); // rintangan.js
  for (const z2 of bahaya) gambarBahaya(z2);
  for (const h of barang) gambarHati(h, wkt);
  for (const f of efek) if (f.jenis === 'aura' || f.jenis === 'meteor' || f.jenis === 'kawah') gambarEfek(f);

  // bayangan, lalu badan diurut dari atas ke bawah
  const semua = [];
  const timTampil = G.mode === 'transisi' ? [] : tim; // saat transisi tokoh digambar terbang (ui.js)
  for (const p of timTampil) semua.push(p);
  for (const e of musuh) if (e.hidup) semua.push(e);
  for (const o of [L.bosTidur, L.bosMurni, L.lendi]) if (o) semua.push(o); // boneka bos & Lendi (sinema.js)
  const tugu = L.tugu ? { tugu: true, x: L.tugu.x, y: L.tugu.y + 4, r: 0 } : null;
  for (const o of semua) {
    ctx.fillStyle = 'rgba(30,60,20,0.25)';
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.r * 0.8, o.r * 0.95, o.r * 0.38, 0, 0, TAU); ctx.fill();
  }
  for (const p of timTampil) gambarCincinPemain(p, wkt);
  if (tugu) semua.push(tugu);
  semua.sort((a, b) => a.y - b.y);
  for (const o of semua) {
    if (o.tugu) gambarTugu(wkt);
    else if (o.slot != null) gambarPemain(o, wkt);
    else if (o.lendi) gambarLendiDunia(o, wkt);
    else if (o.boneka) { gambarBonekaBawah(o); gambarMusuh(o.gemetar ? { ...o, x: o.x + Math.sin(wkt * 60) * 2 * o.gemetar } : o, wkt); gambarBonekaAtas(o, wkt); }
    else gambarMusuh(o, wkt);
  }
  for (const b of peluru) gambarPeluru(b);
  for (const f of efek) if (f.jenis !== 'aura' && f.jenis !== 'meteor' && f.jenis !== 'kawah') gambarEfek(f);
  // bola meteor digambar DI ATAS tokoh, supaya tidak tertutup badan musuh tepat sebelum membentur
  for (const f of efek) if (f.jenis === 'meteor') gambarBolaMeteor(f);
  gambarAngin(wkt);
  gambarSinemaDunia(wkt); // efek rangkaian tugu
  if (G.mode === 'cerita' && G.cerita) gambarProyeksiRatu(G.cerita, wkt);
  for (const q of partikel) {
    const a = 1 - q.t / q.tMax;
    ctx.globalAlpha = Math.min(1, a * 1.5);
    ctx.fillStyle = q.warna;
    if (q.jenis === 'kotak') {
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate((q.putar || 0) + q.t * 8);
      ctx.fillRect(-q.uk / 2, -q.uk / 4, q.uk, q.uk / 2); ctx.restore();
    } else if (q.jenis === 'kelopak') { // kelopak bunga: lonjong bertepi, bergoyang ke kiri-kanan
      ctx.save(); ctx.translate(q.x + Math.sin(q.t * 5 + q.putar) * 5, q.y); ctx.rotate(q.putar + Math.sin(q.t * 4) * 0.9);
      ctx.beginPath(); ctx.ellipse(0, 0, q.uk, q.uk * 0.55, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(190,60,110,0.7)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-q.uk * 0.3, -q.uk * 0.1, q.uk * 0.35, q.uk * 0.18, 0, 0, TAU); ctx.fill();
      ctx.restore();
    } else { ctx.beginPath(); ctx.arc(q.x, q.y, q.uk * (0.5 + a * 0.5), 0, TAU); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  for (const e of musuh) if (e.hidup && e.muncul <= 0) gambarNyawaMusuh(e);
  for (const p of timTampil) gambarNyawaPemain(p);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const t of teksApung) {
    ctx.globalAlpha = 1 - Math.max(0, t.t - 0.5) / 0.3;
    if (!t.perisai) { teksTepi(t.isi, t.x, t.y, t.warna, 'rgba(40,40,40,0.8)', 3); continue; }
    // angka + ikon perisai di kanannya (isi kosong = ikon saja, sedikit lebih besar)
    if (!t.isi) { gambarIkonPerisai(t.x, t.y, 9); continue; }
    const w = ctx.measureText(t.isi).width, ik = 7;
    teksTepi(t.isi, t.x - ik, t.y, t.warna, 'rgba(40,40,40,0.8)', 3);
    gambarIkonPerisai(t.x + w / 2 + 4, t.y, ik);
  }
  ctx.globalAlpha = 1;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}

// Ikon perisai kecil (dipakai di angka kerusakan yang tertahan). s = setengah lebar.
function gambarIkonPerisai(x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.quadraticCurveTo(x, y - s * 1.35, x + s, y - s);
  ctx.quadraticCurveTo(x + s, y + s * 0.5, x, y + s * 1.3);
  ctx.quadraticCurveTo(x - s, y + s * 0.5, x - s, y - s);
  ctx.closePath();
  ctx.fillStyle = '#6f9ad6'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(30,40,70,0.9)'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; // kilau di sisi kiri
  ctx.beginPath(); ctx.moveTo(x - s * 0.6, y - s * 0.7); ctx.lineTo(x - s * 0.1, y - s * 0.85);
  ctx.lineTo(x - s * 0.1, y + s * 0.6); ctx.quadraticCurveTo(x - s * 0.6, y + s * 0.2, x - s * 0.6, y - s * 0.7); ctx.fill();
}

// ---------- latar ----------
function gambarKilauAir(wkt) {
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    if (L.peta[y][x] !== '~') continue;
    const f = Math.sin(wkt * 2 + x * 1.7 + y * 2.3);
    if (f > 0.6) ctx.fillRect(x * T + 8 + Math.sin(wkt + x) * 6, y * T + 14, 10, 2);
  }
}
function gambarGerbang(wkt) {
  for (const c in L.gerbang) {
    if (!gerbangTutup(c)) continue;
    for (const g of L.gerbang[c]) {
      const x = g.x * T, y = g.y * T;
      ctx.fillStyle = '#3d7a33';
      ctx.beginPath(); ctx.arc(x + 16, y + 18, 17, 0, TAU); ctx.fill();
      ctx.fillStyle = '#58a046';
      ctx.beginPath(); ctx.arc(x + 10, y + 12, 9, 0, TAU); ctx.arc(x + 22, y + 14, 8, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#2b5a25'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 4 + i * 8, y + 28); ctx.lineTo(x + 8 + i * 8, y + 20); ctx.stroke(); }
      ctx.fillStyle = '#ff8fb8';
      ctx.beginPath(); ctx.arc(x + 8, y + 20, 3, 0, TAU); ctx.arc(x + 24, y + 9, 3, 0, TAU); ctx.fill();
    }
  }
}
// Panah memantul di gerbang yang baru terbuka: "lewat sini".
function gambarPetunjukJalan(wkt) {
  if (L.zonaAktif >= 0) return;
  const k = L.zona.findIndex(z => z.status !== 'beres');
  if (k <= 0) return;
  const g = L.gerbang[String(k)], z = L.zona[k];
  if (!g || tim.some(p => !p.tumbang && didalamZona(p, z))) return;
  const x = g.reduce((s, q) => s + q.x, 0) / g.length * T + T / 2, y = g.reduce((s, q) => s + q.y, 0) / g.length * T + T / 2;
  // arah: dari gerbang menuju zona berikutnya (sumbu yang dominan saja: kanan / atas / ...)
  const dx = (z.x + z.w / 2) * T - x, dy = (z.y + z.h / 2) * T - y;
  const a = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : Math.PI) : (dy > 0 ? Math.PI / 2 : -Math.PI / 2);
  const b = Math.sin(wkt * 6) * 6;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); // bentuk panah aslinya menghadap ke atas
  ctx.fillStyle = 'rgba(255,240,120,0.95)'; ctx.strokeStyle = 'rgba(90,70,0,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -18 + b); ctx.lineTo(16, 2 + b); ctx.lineTo(6, 2 + b); ctx.lineTo(6, 18 + b);
  ctx.lineTo(-6, 18 + b); ctx.lineTo(-6, 2 + b); ctx.lineTo(-16, 2 + b); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
}

// ---------- telegraf ----------
function gambarBahaya(z) {
  const f = clamp(z.t / z.tMax, 0, 1);
  ctx.fillStyle = 'rgba(255,70,60,0.16)';
  ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,70,60,' + (0.2 + f * 0.25) + ')';
  ctx.beginPath(); ctx.arc(z.x, z.y, z.r * f, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  if (z.batu) {
    // batu jatuh dari langit
    const h = (1 - f) * 220;
    ctx.fillStyle = '#8d8172';
    ctx.beginPath(); ctx.arc(z.x, z.y - h, 10 + f * 4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6b8f3c';
    ctx.beginPath(); ctx.arc(z.x - 3, z.y - h - 4, 5, 0, TAU); ctx.fill();
  }
}

function gambarHati(h, wkt) {
  if (h.t > 11 && Math.floor(h.t * 8) % 2) return;
  const y = h.y - 6 + Math.sin(wkt * 4 + h.x) * 3;
  gambarBentukHati(h.x, y, 8, '#ff5a7a');
}
function gambarBintang(x, y, r, warna) {
  ctx.fillStyle = warna;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,0,0.6)'; ctx.lineWidth = 1; ctx.stroke();
}
function gambarBentukHati(x, y, s, warna) {
  ctx.fillStyle = warna;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.1, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath(); ctx.arc(x - s * 0.45, y - s * 0.3, s * 0.2, 0, TAU); ctx.fill();
}

// ---------- pemain ----------
function gambarCincinPemain(p, wkt) {
  const w = WARNA_SLOT[p.slot];
  ctx.strokeStyle = w; ctx.lineWidth = 3;
  ctx.globalAlpha = p.tumbang ? 0.5 : 0.9;
  ctx.beginPath(); ctx.ellipse(p.x, p.y + p.r * 0.7, p.r + 3, (p.r + 3) * 0.42, 0, 0, TAU); ctx.stroke();
  ctx.globalAlpha = 1;
  if (p.tumbang) return;
  // Aura Teduh aktif (Penyembuh diam): lingkaran hijau tipis
  if (p.fitur.has('auraTeduh') && !p.bergerak) {
    ctx.fillStyle = 'rgba(120,230,140,0.10)';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.ps.jarak, 0, TAU); ctx.fill();
  }
  // penanda arah hadap (= arah serangan)
  const a = p.hadap, r = p.r + 10;
  ctx.fillStyle = w;
  ctx.globalAlpha = p.bergerak ? 0.45 : 0.85;
  ctx.beginPath();
  ctx.moveTo(p.x + Math.cos(a) * (r + 7), p.y + Math.sin(a) * (r + 7));
  ctx.lineTo(p.x + Math.cos(a + 0.4) * r, p.y + Math.sin(a + 0.4) * r);
  ctx.lineTo(p.x + Math.cos(a - 0.4) * r, p.y + Math.sin(a - 0.4) * r);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  // tanda sasaran
  if (p.target && p.target.hidup) {
    const t = p.target, s = t.r + 6 + Math.sin(wkt * 10) * 1.5;
    ctx.strokeStyle = w; ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const b = i * Math.PI / 2 + Math.PI / 4;
      ctx.beginPath(); ctx.arc(t.x, t.y, s, b - 0.3, b + 0.3); ctx.stroke();
    }
  }
}

function gambarPemain(p, wkt) {
  if (p.tumbang) {
    ctx.save(); ctx.globalAlpha = 0.75;
    ctx.translate(p.x, p.y + 4); ctx.rotate(Math.PI / 2);
    gambarPahlawan(p.peranId, 0, 0, 1, Math.PI / 2, 0, 0);
    ctx.restore();
    // cincin progres bangkit
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 12, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#ffe04a';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 12, -Math.PI / 2, -Math.PI / 2 + TAU * p.bangkit); ctx.stroke();
    // bintang berputar
    for (let i = 0; i < 3; i++) {
      const s = wkt * 3 + i * TAU / 3;
      ctx.fillStyle = '#ffe04a';
      ctx.beginPath(); ctx.arc(p.x + Math.cos(s) * 12, p.y - 16 + Math.sin(s) * 4, 2.5, 0, TAU); ctx.fill();
    }
    ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    teksTepi('Tolong!', p.x, p.y - 32, '#fff', 'rgba(150,40,40,0.9)', 3);
    return;
  }
  const kedip = p.kebal > 0 && p.kilat <= 0 && Math.floor(wkt * 20) % 2 === 0;
  ctx.globalAlpha = kedip ? 0.55 : 1;
  const lompat = p.bergerak ? Math.abs(Math.sin(p.jalanT)) * 2.5 : 0;
  gambarPahlawan(p.peranId, p.x, p.y - lompat, 1, p.hadap, p.ayun > 0 ? p.ayun / 0.2 : 0, p.kilat > 0 ? 1 : 0, { lv: p.lv, diam: !p.bergerak });
  ctx.globalAlpha = 1;
  // Gelembung Mana siap
  if (p.gelembung) {
    ctx.strokeStyle = 'rgba(150,210,255,0.85)'; ctx.lineWidth = 2;
    ctx.fillStyle = 'rgba(190,230,255,0.18)';
    ctx.beginPath(); ctx.arc(p.x, p.y - 3 - lompat, p.r + 7, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath(); ctx.arc(p.x - 7, p.y - 12 - lompat, 2.5, 0, TAU); ctx.fill();
  }
  // perisai dari Berkah Perisai
  if (p.perisai > 0) {
    ctx.strokeStyle = 'rgba(255,215,90,' + (0.5 + 0.3 * Math.sin(wkt * 8)) + ')'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y - 3, p.r + 9, 0, TAU); ctx.stroke();
  }
  // skill siap: bintang kecil berkelip di samping kepala
  if (p.skillCd <= 0) {
    const s = 3.5 + Math.sin(wkt * 6) * 1;
    gambarBintang(p.x + 13, p.y - 18 - lompat, s, '#ffe04a');
  }
}

// Tokoh chibi. Juga dipakai di layar pilih peran (s = skala).
// rupa = { lv: level jalur upgrade, diam } → perubahan wujud karena upgrade (RUPA dibaca GAMBAR_PERAN).
let RUPA = { lv: {}, diam: true };
const lvR = j => RUPA.lv[j] || 0;
const WARNA_BADAN_UPGRADE = { ksatria: '#a9b8cc', penyihir: '#3f3a9a' }; // zirah perak / jubah bintang
function gambarPahlawan(peranId, x, y, s, hadap, ayun, putih, rupa) {
  const d = PERAN[peranId];
  RUPA = rupa || { lv: {}, diam: true };
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  const kanan = Math.cos(hadap) >= 0 ? 1 : -1;
  const belakang = Math.sin(hadap) < -0.6;
  const aks = GAMBAR_PERAN[peranId] || {};
  if (belakang && aks.depan) aks.depan(hadap, ayun);        // senjata di belakang badan
  if (aks.belakang) aks.belakang(hadap, kanan);
  // badan
  ctx.fillStyle = putih ? '#fff' : (lvR('defensif') >= 1 && WARNA_BADAN_UPGRADE[peranId]) || d.warna;
  ctx.beginPath(); ctx.ellipse(0, 3, 10, 9, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.2; ctx.stroke();
  if (aks.badan && !putih) aks.badan();
  // kaki
  ctx.fillStyle = '#5a4433';
  ctx.beginPath(); ctx.ellipse(-4, 11, 3.2, 2.2, 0, 0, TAU); ctx.ellipse(4, 11, 3.2, 2.2, 0, 0, TAU); ctx.fill();
  // kepala
  ctx.fillStyle = putih ? '#fff' : '#ffd9b3';
  ctx.beginPath(); ctx.arc(0, -8, 8.5, 0, TAU); ctx.fill(); ctx.stroke();
  if (!belakang) {
    const ox = Math.cos(hadap) * 2.5;
    ctx.fillStyle = '#3a2a20';
    ctx.beginPath(); ctx.arc(-3 + ox, -7.5, 1.4, 0, TAU); ctx.arc(3 + ox, -7.5, 1.4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,120,0.45)';
    ctx.beginPath(); ctx.arc(-5 + ox, -4.5, 1.6, 0, TAU); ctx.arc(5 + ox, -4.5, 1.6, 0, TAU); ctx.fill();
  }
  if (aks.kepala) aks.kepala(hadap, kanan, belakang);
  if (!belakang && aks.depan) aks.depan(hadap, ayun);
  ctx.restore();
}

// Senjata: digambar searah hadap. ayun 1→0 selama animasi serang.
function senjata(hadap, ayun, panjang, fn) {
  ctx.save();
  ctx.rotate(hadap + (ayun ? (ayun - 0.5) * 1.6 : 0));
  ctx.translate(7, 2);
  fn(panjang);
  ctx.restore();
}
const GAMBAR_PERAN = {
  ksatria: {
    belakang(h, kanan) { // jubah
      ctx.fillStyle = '#2f4fa8';
      ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.lineTo(11, 12); ctx.lineTo(-11, 12); ctx.closePath(); ctx.fill();
    },
    kepala(h, kanan, blk) { // helm perak berjambul
      ctx.fillStyle = '#d5dde8';
      ctx.beginPath(); ctx.arc(0, -9, 9, Math.PI, 0); ctx.lineTo(9, -6); ctx.lineTo(-9, -6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8b97a8'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#e8434f';
      ctx.beginPath(); ctx.ellipse(0, -18, 3, 5, 0, 0, TAU); ctx.fill();
    },
    depan(h, ayun) {
      const baja = lvR('ofensif') >= 1;
      senjata(h, ayun, baja ? 22 : 18, p => {
        ctx.fillStyle = '#eef3f8'; ctx.fillRect(4, -2, p, 4);
        if (baja) { ctx.fillStyle = 'rgba(150,215,255,0.9)'; ctx.fillRect(6, -1, p - 4, 1.5); }
        ctx.fillStyle = '#c9a43a'; ctx.fillRect(2, -5, 3, 10);
      });
      // perisai (Perisai Tangkis: lebih besar, terangkat ke depan saat diam)
      // Posisi di depan perut searah hadap (tidak diputar dari tengah badan, supaya tidak naik ke kepala).
      const tangkis = lvR('defensif') >= 2, angkat = tangkis && RUPA.diam;
      const maju = angkat ? 10 : 5, sx = Math.cos(h) * maju, sy = 4 + Math.sin(h) * maju * 0.6;
      const r = tangkis ? 8 : 6;
      ctx.save(); ctx.translate(sx, sy);
      ctx.fillStyle = '#3b63c9'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = tangkis ? '#ffd24a' : 'rgba(0,0,0,0.3)'; ctx.lineWidth = tangkis ? 1.6 : 1; ctx.stroke();
      ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
      ctx.restore();
    },
  },
  pemanah: {
    kepala(h, kanan, blk) { // tudung hijau
      ctx.fillStyle = '#3d7f3a';
      ctx.beginPath(); ctx.arc(0, -9, 9.5, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(-kanan * 6, -20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath(); ctx.moveTo(kanan * 4, -16); ctx.lineTo(kanan * 12, -22); ctx.lineTo(kanan * 7, -14); ctx.fill();
    },
    belakang(h, kanan) { // Jubah Daun
      if (lvR('defensif') < 1) return;
      ctx.fillStyle = '#5fa83f';
      for (const [x, y] of [[-9, 4], [9, 4], [-6, 11], [6, 11], [0, 12]]) { ctx.beginPath(); ctx.ellipse(x, y, 4.5, 2.6, x * 0.08, 0, TAU); ctx.fill(); }
    },
    depan(h, ayun) {
      const baru = lvR('ofensif') >= 1, r = baru ? 11.5 : 10; // busur baru keemasan
      senjata(h, 0, 0, () => {
        ctx.strokeStyle = baru ? '#d9a53a' : '#8a5a2b'; ctx.lineWidth = baru ? 3 : 2.5;
        ctx.beginPath(); ctx.arc(6, 0, r, -1.3, 1.3); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(6 + Math.cos(-1.3) * r, Math.sin(-1.3) * r); ctx.lineTo(6 - ayun * 4 + 2, 0); ctx.lineTo(6 + Math.cos(1.3) * r, Math.sin(1.3) * r); ctx.stroke();
      });
    },
  },
  penyihir: {
    kepala(h, kanan, blk) { // topi runcing berbintang
      ctx.fillStyle = '#5a3aa8';
      ctx.beginPath(); ctx.ellipse(0, -13, 12, 3.5, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(7, -14); ctx.lineTo(-kanan * 4, -30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe04a';
      ctx.beginPath(); ctx.arc(0, -19, 2.2, 0, TAU); ctx.fill();
      if (lvR('ofensif') >= 1) { // Api Besar: ujung topi menyala
        ctx.fillStyle = 'rgba(255,150,40,0.5)'; ctx.beginPath(); ctx.arc(-kanan * 4, -30, 4.5, 0, TAU); ctx.fill();
        ctx.fillStyle = '#ffb03a'; ctx.beginPath(); ctx.arc(-kanan * 4, -30, 2.4, 0, TAU); ctx.fill();
      }
    },
    badan() { // Jubah Bintang
      if (lvR('defensif') < 1) return;
      ctx.fillStyle = '#ffe9a0';
      for (const [x, y] of [[-5, 1], [4, -1], [1, 7], [-3, 9], [6, 6]]) ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
    },
    depan(h, ayun) {
      senjata(h, ayun * 0.4, 0, () => {
        ctx.strokeStyle = '#7a4f2a'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-2, 4); ctx.lineTo(16, -4); ctx.stroke();
        ctx.fillStyle = ayun ? '#fff3a0' : '#ff9a3a';
        ctx.beginPath(); ctx.arc(17, -5, 4 + ayun * 2, 0, TAU); ctx.fill();
      });
    },
  },
  penyembuh: {
    kepala(h, kanan, blk) { // tudung hijau muda bertepi emas
      ctx.fillStyle = '#9fdc8c';
      ctx.beginPath(); ctx.arc(0, -9, 9.8, Math.PI * 0.9, Math.PI * 2.1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e0b43a'; ctx.lineWidth = 1.5; ctx.stroke();
      if (lvR('defensif') >= 1) { // Tudung Bunga
        for (const [x, y, w] of [[-6, -16, '#ff8fb8'], [0, -19, '#fff27a'], [6, -16, '#ff8fb8']]) {
          ctx.fillStyle = w; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill();
        }
      }
    },
    belakang() { // selempang emas
      ctx.strokeStyle = '#e0b43a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(7, 9); ctx.stroke();
    },
    depan(h, ayun) {
      senjata(h, ayun * 0.4, 0, () => {
        ctx.strokeStyle = '#c9a43a'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-2, 4); ctx.lineTo(16, -4); ctx.stroke();
        ctx.save(); ctx.translate(18, -6);
        gambarBentukHati(0, 0, 4.5 + ayun * 1.5, '#ff6f91');
        ctx.restore();
      });
    },
  },
};

function gambarNyawaPemain(p) {
  if (p.tumbang) return;
  const w = 26, x = p.x - w / 2, y = p.y - p.r - 22;
  ctx.fillStyle = 'rgba(40,40,40,0.55)'; ctx.fillRect(x - 1, y - 1, w + 2, 6);
  ctx.fillStyle = p.hp / p.hpMax > 0.35 ? '#4fd16a' : '#ff5a4a';
  ctx.fillRect(x, y, w * p.hp / p.hpMax, 4);
  ctx.font = 'bold 9px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  teksTepi('P' + (p.slot + 1), p.x, y - 7, WARNA_SLOT[p.slot], 'rgba(255,255,255,0.9)', 3);
}

// ---------- musuh ----------
function gambarMusuh(e, wkt) {
  if (e.muncul > 0) {
    // muncul: lingkaran berkilau lalu tumbuh
    const f = 1 - e.muncul / 0.7;
    ctx.strokeStyle = 'rgba(200,120,255,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1.6 - f * 0.6), 0, TAU); ctx.stroke();
    ctx.save(); ctx.translate(e.x, e.y); ctx.scale(f, f); ctx.globalAlpha = f;
    GAMBAR_MUSUH[e.jenis](e, wkt, 0);
    ctx.restore(); ctx.globalAlpha = 1;
    return;
  }
  const siap = e.aksi && !e.aksi.lepas ? e.aksi.t / SERANGAN_M[e.aksi.nama].siap : 0;
  ctx.save(); ctx.translate(e.x, e.y - (e.lompatTinggi || 0));
  GAMBAR_MUSUH[e.jenis](e, wkt, siap);
  ctx.restore();
  if (e.kilat > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, TAU); ctx.fill();
  }
  if (siap > 0) { // tanda seru saat ancang-ancang
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    teksTepi('!', e.x, e.y - e.r - 14, '#ffef5a', 'rgba(150,40,40,0.9)', 3);
  }
}
function mata(x, y, ox, uk) {
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x - 4, y, uk, 0, TAU); ctx.arc(x + 4, y, uk, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2a2a2a';
  ctx.beginPath(); ctx.arc(x - 4 + ox, y, uk * 0.55, 0, TAU); ctx.arc(x + 4 + ox, y, uk * 0.55, 0, TAU); ctx.fill();
}
const GAMBAR_MUSUH = {
  // sarang tawon: kerucut bergaris menggantung, lubang gelap; berdenyut saat melahirkan tawon
  sarang(e, wkt, siap) {
    const dy = e.denyut > 0 ? Math.sin(e.denyut / 0.35 * Math.PI) * 0.12 : 0;
    ctx.scale(1 + dy, 1 + dy);
    ctx.fillStyle = '#7a4f2a'; ctx.fillRect(-2, -26, 4, 10); // tangkai
    const lapis = [[-14, 13, '#d9a43a'], [-6, 16, '#c88f2c'], [2, 15, '#d9a43a'], [9, 11, '#c88f2c']];
    for (const [y, r, w] of lapis) { ctx.fillStyle = e.tidur ? '#b49a6a' : w; ctx.beginPath(); ctx.ellipse(0, y, r, 6, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(90,55,20,0.5)'; ctx.lineWidth = 1.5;
    for (const [y, r] of lapis) { ctx.beginPath(); ctx.ellipse(0, y + 3, r * 0.92, 3, 0, 0.15, Math.PI - 0.15); ctx.stroke(); }
    ctx.fillStyle = '#3a2410'; ctx.beginPath(); ctx.ellipse(0, 2, 4.5, 3.6, 0, 0, TAU); ctx.fill();
  },
  tawon(e, wkt, siap) {
    const kepak = Math.sin(wkt * 40 + e.animT) * 0.5;
    const naik = -6 + Math.sin(e.animT * 4) * 2;
    ctx.translate(0, naik);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-5, -8, 6, 3.5 + kepak, -0.6, 0, TAU); ctx.ellipse(5, -8, 6, 3.5 - kepak, 0.6, 0, TAU); ctx.fill();
    ctx.save(); ctx.rotate(e.hadap);
    ctx.fillStyle = '#ffcf2a';
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 7.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a2a20';
    ctx.fillRect(-5, -7, 3, 14); ctx.fillRect(1, -7, 3, 14);
    ctx.beginPath(); ctx.moveTo(-11, -2); ctx.lineTo(-17 - siap * 4, 0); ctx.lineTo(-11, 2); ctx.fill();
    ctx.restore();
    mata(Math.cos(e.hadap) * 5, -3 + Math.sin(e.hadap) * 3, Math.cos(e.hadap), 2);
  },
  rajaGoblin(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1;
    ctx.scale(1.9, 1.9);
    // jubah
    ctx.fillStyle = '#b8323f';
    ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(10, -3); ctx.lineTo(13, 12); ctx.lineTo(-13, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9a6a3a';
    ctx.beginPath(); ctx.ellipse(0, 5, 9, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7fb84a';
    ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(-18, -14); ctx.lineTo(-7, -4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -9); ctx.lineTo(18, -14); ctx.lineTo(7, -4); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -7, 9, 0, TAU); ctx.fill();
    mata(ka * 1.5, -8, ka * 1.2, 2.2);
    ctx.fillStyle = '#fff'; ctx.fillRect(-3 + ka * 1.5, -2, 2, 2); ctx.fillRect(1 + ka * 1.5, -2, 2, 2);
    // mahkota
    ctx.fillStyle = '#ffd24a';
    ctx.beginPath(); ctx.moveTo(-7, -13); ctx.lineTo(-7, -20); ctx.lineTo(-3.5, -16); ctx.lineTo(0, -21); ctx.lineTo(3.5, -16); ctx.lineTo(7, -20); ctx.lineTo(7, -13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff5a7a'; ctx.beginPath(); ctx.arc(0, -15, 1.5, 0, TAU); ctx.fill();
    // gada besar (berputar saat ancang-ancang putar)
    const putar = e.aksi && e.aksi.nama === 'putar' ? e.aksi.t * 14 : 0;
    ctx.save(); ctx.rotate(e.hadap - siap * 1.5 + putar);
    ctx.fillStyle = '#7a4f2a'; ctx.fillRect(6, -2, 15, 4);
    ctx.fillStyle = '#8d8579'; ctx.beginPath(); ctx.arc(22, 0, 6, 0, TAU); ctx.fill();
    ctx.restore();
  },
  lendir(e, wkt, siap) {
    const lonjong = siap ? 1 + siap * 0.35 : 1 + Math.max(0, Math.sin(e.lompatT * TAU)) * -0.15;
    const sx = lonjong, sy = 1 / lonjong;
    ctx.fillStyle = '#7ed957';
    ctx.beginPath(); ctx.ellipse(0, 4 - (sy - 1) * 8, 14 * sx, 12 * sy, 0, Math.PI, 0); ctx.lineTo(14 * sx, 8); ctx.lineTo(-14 * sx, 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4fa63a'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(-6, -4, 3, 2, -0.5, 0, TAU); ctx.fill();
    mata(0, 0, Math.cos(e.hadap) * 1.5, 2.6);
  },
  goblin(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1;
    const goyang = Math.sin(e.animT * 10) * 1.5;
    ctx.fillStyle = '#9a6a3a';
    ctx.beginPath(); ctx.ellipse(0, 5, 9, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8fc45a';
    ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(-18, -13 + goyang); ctx.lineTo(-7, -4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -9); ctx.lineTo(18, -13 - goyang); ctx.lineTo(7, -4); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -7, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5f8f3a'; ctx.lineWidth = 1.2; ctx.stroke();
    mata(ka * 1.5, -8, ka * 1.2, 2.4);
    ctx.fillStyle = '#5f3a2a'; ctx.fillRect(-3 + ka * 1.5, -2, 6, 1.5);
    // pentungan
    ctx.save(); ctx.rotate(e.hadap - siap * 1.8);
    ctx.fillStyle = '#7a4f2a'; ctx.fillRect(6, -2, 14, 4);
    ctx.beginPath(); ctx.arc(21, 0, 4.5, 0, TAU); ctx.fill();
    ctx.restore();
  },
  jamur(e, wkt, siap) {
    const gemuk = 1 + siap * 0.25;
    ctx.fillStyle = '#f6ecd8';
    ctx.fillRect(-6, -2, 12, 12);
    ctx.fillStyle = '#e8483f';
    ctx.beginPath(); ctx.ellipse(0, -4, 16 * gemuk, 11 * gemuk, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-7, -9, 3, 0, TAU); ctx.arc(5, -11, 2.5, 0, TAU); ctx.arc(9, -5, 2, 0, TAU); ctx.fill();
    mata(0, 4, Math.cos(e.hadap) * 1.2, 2.2);
  },
  golem(e, wkt, siap) {
    const naik = siap * 10;
    // lengan
    ctx.fillStyle = '#8d8579';
    ctx.beginPath(); ctx.arc(-34, 6 - naik, 13, 0, TAU); ctx.arc(34, 6 - naik, 13, 0, TAU); ctx.fill();
    // badan batu
    ctx.fillStyle = '#a39b8e';
    ctx.beginPath(); ctx.ellipse(0, 4, 32, 28, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6e675d'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#8d8579';
    ctx.beginPath(); ctx.arc(-12, 14, 6, 0, TAU); ctx.arc(14, 18, 5, 0, TAU); ctx.fill();
    // lumut & bunga
    ctx.fillStyle = '#6cb84a';
    ctx.beginPath(); ctx.ellipse(0, -20, 26, 10, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(-34, -2 - naik, 7, 0, TAU); ctx.arc(34, -2 - naik, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd1e6';
    ctx.beginPath(); ctx.arc(-10, -24, 3, 0, TAU); ctx.arc(12, -22, 3, 0, TAU); ctx.fill();
    // mata bercahaya
    const nyala = siap ? '#ff7a4a' : '#7fffd0';
    ctx.fillStyle = nyala;
    ctx.beginPath(); ctx.arc(-9, -4, 4, 0, TAU); ctx.arc(9, -4, 4, 0, TAU); ctx.fill();
  },
};

function gambarNyawaMusuh(e) {
  if (e.d.bos) {
    const w = 120, x = e.x - w / 2, y = e.y - e.r - 26;
    ctx.fillStyle = 'rgba(40,40,40,0.6)'; ctx.fillRect(x - 2, y - 2, w + 4, 10);
    ctx.fillStyle = '#ff7a4a'; ctx.fillRect(x, y, w * Math.max(0, e.hp) / e.hpMax, 6);
    ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    teksTepi(e.d.nama, e.x, y - 10, '#fff', 'rgba(60,40,20,0.85)', 3);
    return;
  }
  if (e.hp >= e.hpMax) return;
  const w = 22, x = e.x - w / 2, y = e.y - e.r - 8;
  ctx.fillStyle = 'rgba(40,40,40,0.5)'; ctx.fillRect(x - 1, y - 1, w + 2, 5);
  ctx.fillStyle = '#ff9a3a'; ctx.fillRect(x, y, w * Math.max(0, e.hp) / e.hpMax, 3);
}

// ---------- proyektil & efek ----------
function gambarPeluru(b) {
  const a = Math.atan2(b.vy, b.vx);
  if (b.jenis === 'panah') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    ctx.strokeStyle = '#7a4f2a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(6, 0); ctx.stroke();
    ctx.fillStyle = '#dfe6ee'; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(5, -3); ctx.lineTo(5, 3); ctx.fill();
    ctx.fillStyle = b.emas ? '#ffcf3a' : '#e74c3c'; ctx.fillRect(-11, -2.5, 4, 5);
    ctx.restore();
  } else if (b.jenis === 'api') {
    ctx.fillStyle = 'rgba(255,150,40,0.45)'; ctx.beginPath(); ctx.arc(b.x - b.vx * 0.03, b.y - b.vy * 0.03, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(b.x, b.y, 3.5, 0, TAU); ctx.fill();
  } else if (b.jenis === 'sinar') {
    ctx.fillStyle = 'rgba(255,240,150,0.5)'; ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(b.x, b.y, 3.5, 0, TAU); ctx.fill();
  } else if (b.jenis === 'spora') {
    ctx.fillStyle = 'rgba(200,90,255,0.35)'; ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, TAU); ctx.fill();
    ctx.fillStyle = '#b25ae8'; ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f0c8ff'; ctx.beginPath(); ctx.arc(b.x - 2, b.y - 2, 2, 0, TAU); ctx.fill();
  }
}
// Meteor jatuh makin cepat (k²) dan menyentuh tanah tepat saat kerusakannya dihitung.
function gambarBolaMeteor(f) {
  const k = f.t / f.tMax, j = 1 - k * k, h = j * 300, x = f.x + h * 0.45, y = f.y - h;
  const besar = f.besar ? 1.35 : 1;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,140,40,0.45)'; ctx.lineWidth = 14 * besar;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 45 * besar, y - 100 * besar); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,140,0.6)'; ctx.lineWidth = 5 * besar;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 25 * besar, y - 55 * besar); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = 'rgba(255,150,40,0.5)'; ctx.beginPath(); ctx.arc(x, y, 17 * besar, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ff7a2a'; ctx.beginPath(); ctx.arc(x, y, 12 * besar, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(x, y, 5.5 * besar, 0, TAU); ctx.fill();
}
function gambarEfek(f) {
  const k = f.t / f.tMax;
  if (f.jenis === 'tebas') {
    ctx.strokeStyle = (f.kilau ? 'rgba(170,225,255,' : 'rgba(255,255,255,') + (1 - k) + ')'; ctx.lineWidth = 6 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.7 + k * 0.3), f.a - f.busur / 2, f.a + f.busur / 2); ctx.stroke();
  } else if (f.jenis === 'aura') {
    const p = f.ikut;
    ctx.strokeStyle = 'rgba(120,230,140,' + (0.7 * (1 - k)) + ')'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, f.r * (0.3 + k * 0.7), 0, TAU); ctx.stroke();
  } else if (f.jenis === 'putar') {
    const p = f.ikut;
    ctx.strokeStyle = (f.biru ? 'rgba(110,180,255,' : 'rgba(255,255,255,') + (1 - k) + ')'; ctx.lineWidth = 8 * (1 - k) + 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, f.r * (0.5 + k * 0.5), k * 8, k * 8 + 5); ctx.stroke();
    if (f.tarik) { // Pusaran Penarik: 3 lengkung biru menyusut ke tengah
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(150,200,255,' + (1 - k) + ')';
      for (let i = 0; i < 3; i++) {
        const a = i * TAU / 3 - k * 6;
        ctx.beginPath(); ctx.arc(p.x, p.y, f.r * (1.6 - k * 1.2), a, a + 1.4); ctx.stroke();
      }
    }
  } else if (f.jenis === 'tangkis') {
    const p = f.ikut;
    ctx.strokeStyle = 'rgba(255,230,120,' + (1 - k) + ')'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 10, f.a - 0.8, f.a + 0.8); ctx.stroke();
  } else if (f.jenis === 'kawah') {
    const a = Math.min(1, (1 - k) * 3);
    ctx.fillStyle = 'rgba(255,110,30,' + (0.28 * a) + ')';
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,200,80,' + (0.5 * a) + ')';
    for (let i = 0; i < 6; i++) {
      const s = i * 1.7 + f.t * 3, rr = f.r * (0.3 + 0.5 * ((i * 37) % 10) / 10);
      ctx.beginPath(); ctx.arc(f.x + Math.cos(s) * rr, f.y + Math.sin(s) * rr, 3 + Math.sin(f.t * 9 + i) * 1.5, 0, TAU); ctx.fill();
    }
  } else if (f.jenis === 'berkah') {
    const p = f.ikut;
    ctx.fillStyle = 'rgba(140,255,150,' + (0.3 * (1 - k)) + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, f.r * (0.4 + k * 0.6), 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(80,220,110,' + (1 - k) + ')'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(p.x, p.y, f.r * (0.4 + k * 0.6), 0, TAU); ctx.stroke();
  } else if (f.jenis === 'meteor') {
    // tanda biru di tanah (bolanya digambar terpisah: gambarBolaMeteor)
    ctx.fillStyle = 'rgba(90,150,255,' + (0.12 + 0.18 * k) + ')';
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(90,150,255,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k * k, 0, TAU); ctx.stroke();
    // bayangan meteor yang membesar
    ctx.fillStyle = 'rgba(20,20,40,' + (0.35 * k) + ')';
    ctx.beginPath(); ctx.ellipse(f.x, f.y, 6 + 14 * k, 3 + 6 * k, 0, 0, TAU); ctx.fill();
  } else if (f.jenis === 'dentum') {
    // benturan meteor: kilat putih, gelombang kejut, cincin api
    if (k < 0.25) {
      ctx.fillStyle = 'rgba(255,250,220,' + (0.85 * (1 - k / 0.25)) + ')';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.6 + k * 1.6), 0, TAU); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,120,30,' + (0.45 * (1 - k)) + ')';
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.5 + k * 0.6), 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,120,' + (1 - k) + ')'; ctx.lineWidth = 8 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.6 + k * 0.7), 0, TAU); ctx.stroke();
  } else if (f.jenis === 'kabur') {
    gambarKabur(f, performance.now() / 1000);
  } else if (f.jenis === 'ledak') {
    ctx.fillStyle = 'rgba(255,170,60,' + (0.5 * (1 - k)) + ')';
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.4 + k * 0.6), 0, TAU); ctx.fill();
  }
}
