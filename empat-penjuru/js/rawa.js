'use strict';
// =====================================================================
// rawa.js — mekanik Rawa Kunang (Level 6).
//   l  lumpur   : bisa dilalui, memperlambat pemain & musuh darat (satu entri slow bertanda `lumpur`, pola pasir isap
//                 gurun.js). Bos, musuh terbang & musuh tetap tidak terpengaruh.
//   f  sarang kunang-kunang : bisa dilalui. Pahlawan yang berdiri di dekatnya sebentar (LENTERA.tahan) menyalakannya;
//                 yang menyala menerangi sekitarnya dan kunang-kunangnya terbang menuntun ke tujuan berikutnya.
//                 Sarang di arena bos menyala sendiri saat tugu menyala (NASKAH: kunang-kunang kembali di sekitar tugu).
//   gelap       : LEVEL.gelap. Lapisan gelap di atas TANAH saja (di bawah telegraf, tokoh & musuh, supaya serangan tetap
//                 terbaca). Terang: pahlawan, sarang yang menyala, tugu yang menyala, zona yang sudah pulih.
//                 Digambar di kanvas kecil (¼ layar) lalu diperbesar: murah di HP (tanpa ctx.filter).
//   akar hidup  : LEVEL.akar = { zona: [k] }. Selama zona itu bertarung, akar mencuat di bawah 1–2 pahlawan (telegraf
//                 lingkaran): terluka kecil + terjerat (root) bila tidak menyingkir.
//   Beringin Murung (data-musuh.js `padamkanCahaya`): memadamkan sarang di arena (L.padam), kebal sampai semuanya
//                 dinyalakan lagi atau waktu habis. Bot menuju sarang padam terdekat (botLentera).
//   m  meja     : meja di pondok penelitian rusak memakai mesin catatan gua.js (CERITA.catatan[6]); di rawa yang
//                 dipungut kristal kecil dalam dudukan logam (L.kristalRawa; L.kristal = daftar petak kristal gua.js), bukan kertas dari celah.
// =====================================================================

const LUMPUR = { laju: 0.62, tahan: 0.25 };                     // laju gerak di lumpur; slow bertahan sebentar setelah keluar
const LENTERA = { r: 1.4 * T, tahan: 0.45, cahaya: 150 };       // jarak menyalakan, lama berdiri, radius terang (px dunia)
const GELAP = { alfa: 0.6, alfaPadam: 0.8, pahlawan: 125, tugu: 190 };
const AKAR = { jeda: 3.4, r: 30, siap: 1.3, dmg: 6, root: 0.9 }; // akar hidup zona (parameter playtest)

function siapkanRawa() {
  L.lumpur = []; L.lentera = []; L.gelap = !!L.def.gelap; L.padam = null; L.lenteraTugu = false;
  L.akar = L.def.akar ? { zona: L.def.akar.zona, t: 2.5, tips: false } : null;
  L.tipsLumpur = false; L.tipsLentera = false;
  const kBos = L.zona.findIndex(z => z.bos), zb = L.zona[kBos];
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const c = L.peta[y][x];
    if (c === 'l') L.lumpur.push({ x, y });
    else if (c === 'f') L.lentera.push({ tx: x, ty: y, x: (x + 0.5) * T, y: (y + 0.5) * T, nyala: false, t: 0,
      bos: !!zb && x >= zb.x && x < zb.x + zb.w && y >= zb.y && y < zb.y + zb.h });
  }
  L.kristalRawa = L.meja && L.def.gaya && L.def.gaya.rawa ? 'ada' : null; // ada | diambil
}

const diLumpur = o => petak(Math.floor(o.x / T), Math.floor(o.y / T)) === 'l';
function perlambatLumpur(o) {
  const ada = o.status && o.status.slow.find(e => e.lumpur);
  if (ada) { ada.t = Math.max(ada.t, LUMPUR.tahan); return true; }
  if (!beriStatus(o, 'slow', LUMPUR.tahan, LUMPUR.laju)) return false;
  o.status.slow[o.status.slow.length - 1].lumpur = true;
  return true;
}

function updateRawa(dt) {
  if (!L.lentera) return;
  if (L.lumpur.length) {
    for (const p of tim) {
      if (p.tumbang || !diLumpur(p) || p.fitur.has('peri')) continue; // Peri melayang
      perlambatLumpur(p);
      if (!L.tipsLumpur && !p.bot) { L.tipsLumpur = true; pasangBanner('Lumpur! Langkahmu melambat', 2.2); }
    }
    for (const e of musuh) if (e.hidup && e.muncul <= 0 && !e.d.terbang && !e.d.bos && !e.d.tetap && diLumpur(e)) perlambatLumpur(e);
  }
  // sarang kunang-kunang: berdiri di dekatnya sebentar → menyala
  for (const o of L.lentera) {
    if (o.nyala) continue;
    const dekat = tim.some(p => !p.tumbang && Math.hypot(p.x - o.x, p.y - o.y) < LENTERA.r);
    o.t = dekat ? o.t + dt : Math.max(0, o.t - dt);
    if (o.t >= LENTERA.tahan) nyalakanLentera(o);
  }
  if (L.gelap && !L.tipsLentera && L.lentera.some(o => !o.nyala && !o.bos && tim.some(p => !p.bot && !p.tumbang && Math.hypot(p.x - o.x, p.y - o.y) < 4 * T))) {
    L.tipsLentera = true;
    pasangBanner('Dekati kunang-kunang untuk menerangi rawa', 2.6);
  }
  // tugu menyala → kunang-kunang di sekitar arena ikut menyala
  if (!L.lenteraTugu && (L.tuguFase === 'menyala' || L.tuguFase === 'bos')) {
    L.lenteraTugu = true;
    for (const o of L.lentera) if (o.bos && !o.nyala) nyalakanLentera(o, true);
  }
  if (L.padam && !musuh.includes(L.padam.e)) selesaiPadam(); // tim tumbang & arena diulang
  updateAkarZona(dt);
}

function nyalakanLentera(o, senyap) {
  o.nyala = true; o.t = 0;
  for (let i = 0; i < 10; i++) {
    const s = Math.random() * TAU, v = rnd(30, 90);
    partikel.push({ x: o.x, y: o.y - 8, vx: Math.cos(s) * v, vy: Math.sin(s) * v - 30, t: 0, tMax: rnd(0.6, 1.1), uk: rnd(2.5, 4), warna: acak(['#eaff8a', '#fff6b0', '#c8ff7a']) });
  }
  if (!senyap) Snd.main('pilih');
}

// ---------- Beringin Murung: Padamkan Cahaya ----------
function padamkanLenteraBos(e) {
  L.padam = { e };
  for (const o of L.lentera || []) if (o.bos) { o.nyala = false; o.t = 0; }
}
// Semua sarang di arena menyala lagi? Arena tanpa sarang (arena Tester di level lain) = langsung selesai.
function lenteraBosMenyala() {
  const b = (L.lentera || []).filter(o => o.bos);
  return !b.length || b.every(o => o.nyala);
}
function selesaiPadam() {
  if (!L.padam) return;
  L.padam = null;
  for (const o of L.lentera || []) if (o.bos && !o.nyala) nyalakanLentera(o, true); // kunang-kunang kembali
}
// Bot saat Padamkan Cahaya: menuju sarang padam terdekat di arena (dipanggil bot.js). null = tidak perlu.
function botLentera(p) {
  if (!L.padam || !L.lentera) return null;
  let terbaik = null, bd = Infinity;
  for (const o of L.lentera) {
    if (!o.bos || o.nyala) continue;
    const d = Math.hypot(o.x - p.x, o.y - p.y);
    if (d < bd) { bd = d; terbaik = o; }
  }
  return terbaik && bd > LENTERA.r * 0.5 ? { x: terbaik.x, y: terbaik.y } : null;
}

// ---------- akar hidup di zona ----------
function updateAkarZona(dt) {
  const a = L.akar;
  if (!a || !a.zona.includes(L.zonaAktif) || !musuh.some(e => e.hidup)) return;
  a.t -= dt;
  if (a.t > 0) return;
  a.t = AKAR.jeda;
  const berdiri = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, tim.length >= 3 ? 2 : 1);
  for (const p of berdiri) buatBahaya(p.x, p.y, AKAR.r, AKAR.siap * KES().siap, AKAR.dmg, null,
    { akar: true, mandiri: true, status: [{ jenis: 'root', durasi: AKAR.root }] });
  if (berdiri.length && !a.tips) { a.tips = true; pasangBanner('Akar hidup! Menyingkir dari lingkaran akar', 2.4); }
}

// ---------- gambar statis (sekali per level, dari gambarDasarPeta) ----------
function gambarLumpurPetak(g, x, y, r) {
  const px = x * T, py = y * T;
  g.fillStyle = (x + y) % 2 ? '#5c4a30' : '#56452d'; g.fillRect(px, py, T, T);
  g.fillStyle = 'rgba(40,30,18,0.45)';
  for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(px + 6 + r() * 20, py + 6 + r() * 20, 5 + r() * 4, 3 + r() * 2, r() * 3, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(160,140,100,0.35)'; g.beginPath(); g.arc(px + 6 + r() * 20, py + 6 + r() * 20, 2, 0, TAU); g.fill(); // kilap basah
}
// alang-alang tempat kunang-kunang bersarang (padam: kelabu, cahayanya digambar dinamis)
function gambarAlangKunang(g, x, y, r) {
  const cx = (x + 0.5) * T, by = (y + 1) * T - 4;
  g.fillStyle = 'rgba(20,40,30,0.3)'; g.beginPath(); g.ellipse(cx, by, 13, 4, 0, 0, TAU); g.fill();
  for (let i = 0; i < 6; i++) {
    const dx = (i - 2.5) * 4 + (r() - 0.5) * 2, h = 14 + r() * 10, a = (i - 2.5) * 0.08;
    g.strokeStyle = i % 2 ? '#5f8a52' : '#4d7444'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx + dx, by); g.quadraticCurveTo(cx + dx + a * 20, by - h * 0.6, cx + dx + a * 40, by - h); g.stroke();
    if (i % 2 === 0) { g.fillStyle = '#6a4a2e'; g.beginPath(); g.ellipse(cx + dx + a * 40, by - h - 3, 2.2, 4.5, a, 0, TAU); g.fill(); } // bulir
  }
}
// batu berlumut pondok penelitian yang rusak
function gambarPilarRawa(g, x, y) {
  const px = x * T, py = y * T, atas = petak(x, y - 1) !== 'u', bawah = petak(x, y + 1) !== 'u';
  if (bawah) { g.fillStyle = 'rgba(20,40,30,0.35)'; g.beginPath(); g.ellipse(px + 16, py + 30, 15, 5, 0, 0, TAU); g.fill(); }
  g.fillStyle = '#7d8a80'; g.fillRect(px + 4, py + (atas ? 6 : 0), 24, T - (atas ? 6 : 0) - (bawah ? 3 : 0));
  g.fillStyle = '#95a297'; g.fillRect(px + 6, py + (atas ? 6 : 0), 6, T - (atas ? 6 : 0) - (bawah ? 3 : 0));
  g.strokeStyle = 'rgba(40,50,44,0.5)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(px + 4, py + 16); g.lineTo(px + 28, py + 16); g.stroke();
  g.fillStyle = '#5f8a52'; // lumut
  g.beginPath(); g.ellipse(px + 12, py + (atas ? 7 : 2), 9, 4, 0, 0, TAU); g.fill();
  g.beginPath(); g.ellipse(px + 24, py + 20, 4, 6, 0, 0, TAU); g.fill();
}
// bunga & paku rawa
function gambarBungaRawa(g, px, py, r) {
  for (let i = 0; i < 3; i++) {
    const fx = px + 5 + r() * (T - 10), fy = py + 6 + r() * (T - 12);
    g.strokeStyle = '#4d7444'; g.lineWidth = 1.5;
    for (const a of [-0.6, 0, 0.6]) { g.beginPath(); g.moveTo(fx, fy + 4); g.lineTo(fx + Math.sin(a) * 7, fy + 4 - Math.cos(a) * 7); g.stroke(); }
    if (i === 0) { g.fillStyle = '#d8e8ff'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(fx + Math.cos(k * 1.26) * 2.4, fy - 3 + Math.sin(k * 1.26) * 2.4, 1.6, 0, TAU); g.fill(); } }
  }
}
function gambarTeratai(g, px, py, r) {
  if (r() > 0.35) return;
  const cx = px + 8 + r() * 16, cy = py + 8 + r() * 16, a = r() * TAU;
  g.fillStyle = '#4f8a5a'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 7, a, a + TAU * 0.85); g.closePath(); g.fill();
  if (r() < 0.4) { g.fillStyle = '#f2c6e0'; g.beginPath(); g.arc(cx + 1, cy - 1, 2.5, 0, TAU); g.fill(); }
}

// ---------- gambar dinamis ----------
// Lapisan tanah (di bawah gelap): gelembung lumpur.
function gambarRawa(wkt) {
  if (!L.lentera) return;
  ctx.strokeStyle = 'rgba(150,125,85,0.6)'; ctx.lineWidth = 1.5;
  for (const q of L.lumpur) {
    if ((q.x * 5 + q.y * 3) % 4) continue;
    const f = (wkt * 0.6 + q.x * 0.37 + q.y * 0.21) % 1, cx = (q.x + 0.5) * T + Math.sin(q.y) * 6, cy = (q.y + 0.5) * T + Math.cos(q.x) * 6;
    ctx.beginPath(); ctx.arc(cx, cy, 1.5 + f * 5, 0, TAU); ctx.stroke();
  }
}

let kanvasGelap = null;
// Gelap rawa: kanvas ¼ layar (satuan layar), lubang cahaya dengan destination-out, lalu diperbesar ke layar.
function gambarGelap(wkt) {
  if (!L.gelap || L.zona.every(z => z.status === 'beres' && (z.pulihT || 0) >= 1)) return;
  const s = 4, w = Math.ceil(W / s), h = Math.ceil(H / s);
  if (!kanvasGelap) kanvasGelap = document.createElement('canvas');
  if (kanvasGelap.width !== w || kanvasGelap.height !== h) { kanvasGelap.width = w; kanvasGelap.height = h; }
  const g = kanvasGelap.getContext('2d');
  if (!g) return;
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(6,14,18,' + (L.padam ? GELAP.alfaPadam : GELAP.alfa) + ')';
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  const k = cam.z / s, sx = x => (x - cam.x) * k + w / 2, sy = y => (y - cam.y) * k + h / 2;
  for (const z of L.zona) if (z.status === 'beres' && z.pulihT > 0) { // zona pulih: kunang-kunang kembali, terang
    g.fillStyle = 'rgba(0,0,0,' + clamp(z.pulihT, 0, 1) + ')';
    g.fillRect(sx((z.x - 1) * T), sy((z.y - 1) * T), (z.w + 2) * T * k, (z.h + 2) * T * k);
  }
  const terang = (x, y, r) => {
    const cx = sx(x), cy = sy(y), rr = r * k;
    if (cx < -rr || cy < -rr || cx > w + rr || cy > h + rr) return;
    const gr = g.createRadialGradient(cx, cy, rr * 0.35, cx, cy, rr);
    gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.fill();
  };
  for (const p of tim) terang(p.x, p.y, GELAP.pahlawan * (p.tumbang ? 0.6 : 1));
  for (const o of L.lentera) if (o.nyala) terang(o.x, o.y, LENTERA.cahaya * (0.93 + 0.07 * Math.sin(wkt * 3 + o.tx)));
  if (L.tugu && L.tuguFase !== 'padam') terang(L.tugu.x, L.tugu.y, GELAP.tugu);
  if (L.lendi) terang(L.lendi.x, L.lendi.y, 50);
  g.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(kanvasGelap, 0, 0, w * s, h * s);
  ctx.restore();
}

// Lapisan atas gelap: kunang-kunang (menyala: berkerumun & menuntun; padam: kerlip kecil supaya sarangnya terlihat),
// kristal dalam dudukan logam di pondok penelitian.
function gambarKunang(wkt) {
  if (!L.lentera) return;
  const tuju = tujuanKunang();
  for (const o of L.lentera) {
    if (!o.nyala) { // padam: satu-dua kerlip & cincin tipis saat sedang dinyalakan
      const a = 0.35 + 0.25 * Math.sin(wkt * 2 + o.tx);
      ctx.fillStyle = 'rgba(220,255,150,' + a + ')'; ctx.beginPath(); ctx.arc(o.x + Math.sin(wkt + o.ty) * 4, o.y - 16, 2, 0, TAU); ctx.fill();
      if (o.t > 0) { ctx.strokeStyle = 'rgba(235,255,150,0.9)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(o.x, o.y, 16, -Math.PI / 2, -Math.PI / 2 + TAU * o.t / LENTERA.tahan); ctx.stroke(); }
      if (L.padam && o.bos) { // panah kecil di atas sarang yang harus dinyalakan lagi
        const b = Math.sin(wkt * 6) * 4, y = o.y - 40 + b;
        ctx.fillStyle = 'rgba(235,255,150,0.95)'; ctx.strokeStyle = 'rgba(40,70,20,0.7)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(o.x, y + 12); ctx.lineTo(o.x + 9, y); ctx.lineTo(o.x + 4, y); ctx.lineTo(o.x + 4, y - 9); ctx.lineTo(o.x - 4, y - 9); ctx.lineTo(o.x - 4, y); ctx.lineTo(o.x - 9, y); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      continue;
    }
    ctx.fillStyle = 'rgba(220,255,140,0.12)'; ctx.beginPath(); ctx.arc(o.x, o.y - 10, 26, 0, TAU); ctx.fill();
    for (let i = 0; i < 6; i++) { // berkerumun
      const a = wkt * (0.8 + i * 0.13) + i * 1.7, rr = 10 + (i * 5) % 14;
      gambarKelip(o.x + Math.cos(a) * rr, o.y - 14 + Math.sin(a * 1.3) * rr * 0.6, wkt * 5 + i);
    }
    if (tuju && !o.bos && Math.hypot(o.x - tuju.x, o.y - tuju.y) > 3 * T) for (let i = 0; i < 3; i++) { // menuntun ke tujuan
      const f = (wkt * 0.25 + i / 3 + o.tx * 0.1) % 1, d = Math.min(Math.hypot(tuju.x - o.x, tuju.y - o.y), 7 * T);
      const ang = Math.atan2(tuju.y - o.y, tuju.x - o.x), x = o.x + Math.cos(ang) * d * f, y = o.y - 14 + Math.sin(ang) * d * f + Math.sin(f * 12 + i) * 6;
      ctx.globalAlpha = Math.sin(f * Math.PI); gambarKelip(x, y, wkt * 5 + i * 2); ctx.globalAlpha = 1;
    }
  }
  if (L.kristalRawa === 'ada' && L.meja) gambarKristalDudukan(L.meja.x + T * 0.95, L.meja.y - 2, wkt);
}
function gambarKelip(x, y, f) {
  const a = 0.6 + 0.4 * Math.sin(f);
  ctx.fillStyle = 'rgba(230,255,140,' + (a * 0.35) + ')'; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(250,255,200,' + a + ')'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, TAU); ctx.fill();
}
// Arah kunang-kunang menuntun: tugu bila menunggu tim berkumpul, selain itu gerbang/zona berikutnya.
function tujuanKunang() {
  if (L.zonaAktif >= 0) return null;
  if (zonaTuguMenunggu() >= 0) return L.tugu;
  const k = L.zona.findIndex(z => z.status !== 'beres');
  if (k < 0) return null;
  const z = L.zona[k];
  return { x: (z.x + z.w / 2) * T, y: (z.y + z.h / 2) * T };
}
// Kristal kecil (bentuk yang dikenali lagi kelak): prisma heksagonal pucat dalam cincin logam berkaki tiga.
function gambarKristalDudukan(x, y, wkt) {
  ctx.strokeStyle = '#6f6a62'; ctx.lineWidth = 2;
  for (const dx of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(x + dx * 0.4, y - 4); ctx.lineTo(x + dx, y + 8); ctx.stroke(); }
  ctx.strokeStyle = '#a8a196'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, y - 5, 7, 3, 0, 0, TAU); ctx.stroke();
  gambarKristalKecil(x, y - 13, 1, wkt);
}
function gambarKristalKecil(x, y, uk, wkt) {
  const nyala = 0.5 + 0.5 * Math.sin(wkt * 3);
  ctx.fillStyle = 'rgba(170,220,255,' + (0.18 + nyala * 0.2) + ')'; ctx.beginPath(); ctx.arc(x, y, 11 * uk, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.scale(uk, uk);
  ctx.fillStyle = '#bfe6ff'; ctx.strokeStyle = '#4a6fa8'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(4.5, -4.5); ctx.lineTo(4.5, 4.5); ctx.lineTo(0, 9); ctx.lineTo(-4.5, 4.5); ctx.lineTo(-4.5, -4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#eef8ff'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 9); ctx.lineTo(-4.5, 4.5); ctx.lineTo(-4.5, -4.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(74,111,168,0.6)'; ctx.beginPath(); ctx.moveTo(-4.5, -4.5); ctx.lineTo(0, -1); ctx.lineTo(4.5, -4.5); ctx.moveTo(0, -1); ctx.lineTo(0, 9); ctx.stroke();
  ctx.restore();
}
