'use strict';
// =====================================================================
// salju.js — mekanik Puncak Salju (Level 7).
//   i  es licin   : langkah pahlawan meluncur (momentum, luncurEs dipanggil updatePemain). Melepas seretan = tetap
//                   meluncur sebentar sambil menyerang. Berbelok perlu waktu. Musuh tidak terpengaruh (sederhana).
//   w  bongkah es : padat, menghalangi tembakan dan menghentikan longsoran (tempat berlindung).
//   longsoran     : LEVEL.longsor = { zona: [k] }. Selama zona itu aktif, tiap LONGSOR.jeda dtk lajur longsor
//                   (telegraf jalur dari tepi utara zona ke selatan) jatuh di bawah 1–2 pahlawan. Lajur terpotong di
//                   bongkah es / pinus pertama (panjangOmbak), jadi yang berdiri di balik bongkah es aman.
//   m  meja       : sisa tempat pengamatan di celah dua tebing; sketsa di atasnya diambil Lendi (adegan catatan[7]
//                   lewat gua.js; L.sketsaSalju = 'ada' | 'diambil').
//   Badai Salju   : fase Himawan (SERANGAN_M.badaiSalju): kristal badai muncul di arena; selama badai tim melambat dan
//                   sedikit terluka. Semua kristal pecah → badai reda (L.badaiSalju).
// =====================================================================

const ES = { cengkeram: 0.06, lepas: 0.25 }; // sisa kecepatan lama per detik: saat diseret / saat dilepas (parameter playtest)
const LONGSOR = { jeda: 3.6, siap: 1.5, lebar: 54, dmg: 10, dorong: 240 };
const BADAI_SALJU = { laju: 0.72, luka: 3, jedaLuka: 1.0, kristal: 3, jarak: 170 };

function siapkanSalju() {
  let es = 0;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.peta[y][x] === 'i') es++;
  L.es = es > 0; L.tipsEs = false;
  L.salju = !!(L.def.gaya && L.def.gaya.salju);
  L.longsor = L.def.longsor ? { zona: L.def.longsor.zona, t: 2.2, tips: false, antri: [] } : null;
  L.badaiSalju = null;
  L.sketsaSalju = L.meja && L.salju ? 'ada' : null;
}

const diEs = o => !!(L && L.es) && petak(Math.floor(o.x / T), Math.floor(o.y / T)) === 'i';
// Gerak di es: kecepatan mendekati arah seretan perlahan (cengkeram), dan tanpa seretan berkurang perlahan (lepas).
// Menabrak dinding = kecepatan sumbu itu habis.
function luncurEs(p, v, gerak, dt) {
  const ix = v ? v.mx * p.cepat : 0, iy = v ? v.my * p.cepat : 0;
  const q = p.luncur || (p.luncur = { x: ix, y: iy }); // baru menginjak es: membawa laju langkah terakhir
  const f = 1 - Math.pow(v ? ES.cengkeram : ES.lepas, dt);
  q.x += (ix - q.x) * f; q.y += (iy - q.y) * f;
  if (Math.hypot(q.x, q.y) < 4) { q.x = 0; q.y = 0; return; }
  const dx = q.x * gerak, dy = q.y * gerak, x0 = p.x, y0 = p.y;
  gerakkan(p, dx, dy);
  if (Math.abs(p.x - x0) < Math.abs(dx) * 0.5) q.x = 0;
  if (Math.abs(p.y - y0) < Math.abs(dy) * 0.5) q.y = 0;
  if (!v) p.jalanT += gerak * 2; // kaki tetap bergoyang sedikit saat meluncur
}

function updateSalju(dt) {
  if (!L.salju && !L.longsor && !L.badaiSalju) return;
  if (L.es && !L.tipsEs && tim.some(p => !p.bot && !p.tumbang && diEs(p))) {
    L.tipsEs = true;
    pasangBanner('Es licin! Langkahmu meluncur', 2.2);
  }
  updateLongsor(dt);
  updateBadaiSalju(dt);
}

// ---------- longsoran ----------
function updateLongsor(dt) {
  const ls = L.longsor;
  if (!ls) return;
  for (const a of ls.antri) a.t -= dt;
  for (const a of ls.antri) if (a.t <= 0) { efek.push({ jenis: 'longsor', g: a.g, t: 0, tMax: 0.75 }); Snd.main('dentum'); G.goyang = Math.max(G.goyang || 0, 0.15); }
  ls.antri = ls.antri.filter(a => a.t > 0);
  if (!ls.zona.includes(L.zonaAktif) || !musuh.some(e => e.hidup)) return;
  ls.t -= dt;
  if (ls.t > 0) return;
  ls.t = LONGSOR.jeda;
  const z = L.zona[L.zonaAktif];
  const sasaran = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, tim.length >= 3 ? 2 : 1);
  let ada = false;
  for (const p of sasaran) {
    // Longsor mulai di bawah tepi utara zona (pinus yang tak rata): baris pertama yang bebas selebar lajur. Bongkah es
    // / pinus yang lebih ke bawah memotong lajur (panjangOmbak), jadi yang berdiri di baliknya aman.
    const tx = Math.floor(p.x / T), blok = y => halangiTembak(tx - 1, y) || halangiTembak(tx, y) || halangiTembak(tx + 1, y);
    let ty = z.y;
    while (ty < z.y + z.h && blok(ty)) ty++;
    const ax = p.x, ay = ty * T + 2;
    const l = panjangOmbak(ax, ay, 0, 1, LONGSOR.lebar, (z.y + z.h) * T - ay);
    if (l < T) continue;
    const g = { ax, ay, bx: ax, by: ay + l, lebar: LONGSOR.lebar }, siap = LONGSOR.siap * KES().siap;
    buatBahaya(ax, ay, 0, siap, LONGSOR.dmg, null, { garis: g, dorong: LONGSOR.dorong, mandiri: true, longsor: true });
    ls.antri.push({ g, t: siap });
    ada = true;
  }
  if (ada) {
    Snd.main('tanda');
    if (!ls.tips) { ls.tips = true; pasangBanner('Longsoran! Menyingkir atau berlindung di balik bongkah es', 2.6); }
  }
}

// ---------- Badai Salju (Himawan) ----------
function mulaiBadaiSalju(e) {
  L.badaiSalju = { e, lukaT: BADAI_SALJU.jedaLuka };
  e.anak = [];
  if (L.tester?.arenaDummy) return;
  const pusat = L.bosXY || { x: e.x, y: e.y };
  for (let i = 0; i < BADAI_SALJU.kristal; i++) {
    const s = Math.PI / 2 + (i - (BADAI_SALJU.kristal - 1) / 2) * 1.15; // berkipas ke bawah (arena di selatan bos)
    const q = titikBebasDekat(pusat.x + Math.cos(s) * BADAI_SALJU.jarak * 1.35, pusat.y + Math.sin(s) * BADAI_SALJU.jarak, 16);
    const k = buatMusuh('kristalBadai', q.x, q.y, L.pengaliNyawa); k.muncul = 0.6;
    e.anak.push(k); musuh.push(k);
  }
}
function selesaiBadaiSalju(e) {
  L.badaiSalju = null;
  for (const k of (e && e.anak) || []) if (k.hidup && k.jenis === 'kristalBadai') { // sisa kristal pecah tanpa hadiah
    k.hidup = false;
    for (let i = 0; i < 10; i++) partikel.push({ x: k.x, y: k.y - 8, vx: rnd(-80, 80), vy: rnd(-90, 10), g: 200, t: 0, tMax: rnd(0.5, 0.9), uk: rnd(2, 4), warna: i % 2 ? '#ffffff' : '#bfe6ff', jenis: 'kotak', putar: rnd(0, 6) });
  }
  for (const p of tim) if (p.status) p.status.slow = p.status.slow.filter(s => !s.dingin);
}
function updateBadaiSalju(dt) {
  const b = L.badaiSalju;
  if (!b) return;
  if (!musuh.includes(b.e) || !b.e.hidup) { selesaiBadaiSalju(b.e); return; } // tim tumbang & arena diulang
  b.lukaT -= dt;
  const luka = b.lukaT <= 0;
  if (luka) b.lukaT = BADAI_SALJU.jedaLuka;
  for (const p of tim) {
    if (p.tumbang) continue;
    const ada = p.status && p.status.slow.find(s => s.dingin);
    if (ada) ada.t = Math.max(ada.t, 0.3);
    else if (beriStatus(p, 'slow', 0.3, BADAI_SALJU.laju)) p.status.slow[p.status.slow.length - 1].dingin = true;
    if (luka) lukaiPemain(p, BADAI_SALJU.luka, p.x, p.y - 40, 0, L.pengaliKerusakanTim, { dari: b.e });
  }
}

// ---------- gambar statis (sekali per level, dari gambarDasarPeta) ----------
function gambarEsPetak(g, x, y, r) {
  const px = x * T, py = y * T;
  g.fillStyle = (x + y) % 2 ? '#bfe2f3' : '#b6dcef'; g.fillRect(px, py, T, T);
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 2; // kilap
  const k = r() * 10;
  g.beginPath(); g.moveTo(px + 4 + k, py + 26); g.lineTo(px + 14 + k, py + 16); g.stroke();
  g.strokeStyle = 'rgba(90,150,190,0.45)'; g.lineWidth = 1; // retak halus
  if (r() < 0.4) { const sx = px + r() * T, sy = py + r() * T; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 6, sy + 4); g.lineTo(sx + 9, sy + 11); g.stroke(); }
}
function gambarBatuSalju(g, px, py, r) {
  for (let i = 0; i < 2; i++) {
    const bx = px + 6 + r() * (T - 12), by = py + 8 + r() * (T - 14), uk = 3 + r() * 3;
    g.fillStyle = '#8f99a6'; g.beginPath(); g.ellipse(bx, by, uk + 1, uk * 0.75, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(bx - 0.5, by - uk * 0.45, uk, uk * 0.4, 0, 0, TAU); g.fill();
  }
  if (r() < 0.5) { const rx = px + 10 + r() * 12, ry = py + 24; g.strokeStyle = '#a8946a'; g.lineWidth = 1.3; for (const a of [-0.4, 0, 0.4]) { g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.sin(a) * 7, ry - Math.cos(a) * 7); g.stroke(); } }
}
function gambarBongkahEs(g, x, y, r) {
  const px = x * T, py = y * T, kiri = petak(x - 1, y) === 'w', kanan = petak(x + 1, y) === 'w';
  g.fillStyle = 'rgba(60,100,140,0.25)'; g.beginPath(); g.ellipse(px + 16, py + 29, 16, 5, 0, 0, TAU); g.fill();
  const x0 = px + (kiri ? 0 : 3), x1 = px + T - (kanan ? 0 : 3);
  g.fillStyle = '#8cc8e8'; g.fillRect(x0, py + 6, x1 - x0, T - 8);           // sisi depan
  g.fillStyle = '#d8f1fc'; g.fillRect(x0, py + 2, x1 - x0, 9);               // permukaan atas (bersalju)
  g.fillStyle = '#ffffff'; g.fillRect(x0 + 2, py + 2, x1 - x0 - 4, 3);
  g.strokeStyle = 'rgba(40,110,160,0.55)'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(x0, py + 11); g.lineTo(x1, py + 11); g.stroke();
  if (!kiri) { g.beginPath(); g.moveTo(x0, py + 2); g.lineTo(x0, py + T - 2); g.stroke(); }
  if (!kanan) { g.beginPath(); g.moveTo(x1, py + 2); g.lineTo(x1, py + T - 2); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2; // kilap miring
  const k = r() * 8; g.beginPath(); g.moveTo(x0 + 5 + k, py + 26); g.lineTo(x0 + 12 + k, py + 14); g.stroke();
}
function gambarPinusSalju(g, x, y, r) {
  const cx = (x + 0.5) * T + (r() - 0.5) * 6, cy = (y + 0.5) * T + (r() - 0.5) * 6;
  const terbuka = petak(x, y + 1) !== '#';
  g.fillStyle = 'rgba(70,100,130,0.22)'; g.beginPath(); g.ellipse(cx, cy + 14, 15, 5, 0, 0, TAU); g.fill();
  if (terbuka) { g.fillStyle = '#7a5434'; g.fillRect(cx - 3, cy + 6, 6, 10); }
  const hijau = r() < 0.5 ? ['#2f6a5a', '#3a7c68'] : ['#2b5f55', '#356f62'];
  for (let i = 0; i < 3; i++) { // tiga tingkat daun jarum, tiap tingkat bertopi salju
    const ty = cy + 8 - i * 9, lebar = 17 - i * 4.5;
    g.fillStyle = hijau[i % 2]; g.beginPath(); g.moveTo(cx - lebar, ty); g.lineTo(cx, ty - 14); g.lineTo(cx + lebar, ty); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx - lebar * 0.55, ty - 6); g.lineTo(cx, ty - 14); g.lineTo(cx + lebar * 0.55, ty - 6); g.quadraticCurveTo(cx, ty - 8, cx - lebar * 0.55, ty - 6); g.fill();
  }
}

// ---------- gambar dinamis ----------
// Sketsa di meja pengamatan (sampai Lendi mengambilnya).
function gambarSketsaMeja(wkt) {
  if (L.sketsaSalju !== 'ada' || !L.meja) return;
  const x = L.meja.x + 2, y = L.meja.y - 6;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.15 + Math.sin(wkt * 2) * 0.03);
  ctx.fillStyle = '#f4ead0'; ctx.fillRect(-9, -6, 18, 12);
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1; ctx.strokeRect(-9, -6, 18, 12);
  ctx.strokeStyle = 'rgba(70,50,30,0.8)'; ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(-1, -2); ctx.lineTo(0, 3); ctx.lineTo(6, -1); ctx.stroke(); // retakan
  ctx.restore();
  const k = 0.5 + 0.5 * Math.sin(wkt * 4); // kilau penanda
  ctx.fillStyle = 'rgba(255,255,220,' + (0.3 + k * 0.5) + ')';
  gambarBintang(x + 10, y - 10, 3 + k * 1.5, 'rgba(255,250,200,' + (0.5 + k * 0.4) + ')');
}
// Salju turun di area kamera; tebal & menyamping saat Badai Salju.
function gambarSalju(wkt) {
  if (!L.salju) return;
  gambarSketsaMeja(wkt);
  const badai = !!L.badaiSalju;
  const lx = cam.x - W / 2 / cam.z, ly = cam.y - H / 2 / cam.z, w = W / cam.z, h = H / cam.z;
  const n = badai ? 90 : 34, angin = badai ? 220 : 24, jatuh = badai ? 160 : 46;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < n; i++) {
    const ac = (i * 97.13) % 1, bc = (i * 0.618) % 1;
    const x = lx + ((ac * (w + 60) + wkt * angin * (0.6 + bc * 0.6)) % (w + 60)) - 30;
    const y = ly + ((bc * (h + 60) + wkt * jatuh * (0.7 + ac * 0.6)) % (h + 60)) - 30 + Math.sin(wkt * 2 + i) * 4;
    ctx.beginPath(); ctx.arc(x, y, 1.2 + (i % 3) * 0.8, 0, TAU); ctx.fill();
  }
  if (badai) { ctx.fillStyle = 'rgba(220,235,250,0.22)'; ctx.fillRect(lx, ly, w, h); }
}
