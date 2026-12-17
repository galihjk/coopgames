'use strict';
// =====================================================================
// benteng.js — mekanik Benteng Goblin (Level 8).
//   j  jebakan duri : lantai besi berlubang. Petak j yang berdempetan membentuk lajur tegak (lebar 2 petak). Selama zona
//                     di LEVEL.jebakan.zona aktif, lajur bergantian (set A/B menurut urutan kolom) mencuatkan duri
//                     setelah telegraf JEBAKAN.siap. Lajur set lain selalu turun, jadi selalu ada tempat aman di sebelahnya.
//                     Duri hanya melukai pahlawan (goblin hafal jebakannya sendiri).
//   o / g           : tuas & pintu besi = pelat & pintu gua.js (sekali tarik, semua pintu terbuka; gambar lain bila
//                     gaya.benteng).
//   n  jeruji       : padat, tembakan lewat.   z  lantai sel (padat; ruang di balik jeruji).
//   m  meja         : di dalam sel berjeruji: peta tugu yang dicoret (adegan catatan[8] lewat gua.js; Lendi menyelip lewat
//                     jeruji, L.petaGoblin = 'ada' | 'diambil').
//   v  tuas arena   : dipakai Perisai Uap Goblinator (SERANGAN_M.perisaiUap). Berdiri di dekatnya TUAS.tahan dtk = ditarik.
//                     Kedua tuas ditarik → pemberat jatuh, mesin macet (e.macet: kerusakan ×MACET.pengali). Bot: botTuas.
// =====================================================================

const JEBAKAN = { siap: 1.0, naik: 0.55, jeda: 0.45, dmg: 8, dorong: 70 }; // parameter playtest
const TUAS = { r: 0.9 * T, tahan: 0.5 };
const MACET = { lama: 3.5, pengali: 1.5 };

function siapkanBenteng() {
  L.benteng = !!(L.def.gaya && L.def.gaya.benteng);
  L.jebakan = null; L.tuasBos = null; L.uap = null; L.petaGoblin = null;
  const lajur = [], dipakai = new Set(), tuas = [];
  for (let x = 0; x < L.w; x++) for (let y = 0; y < L.h; y++) {
    const c = L.peta[y][x];
    if (c === 'v') tuas.push({ x: (x + 0.5) * T, y: (y + 0.5) * T, tarik: false, t: 0 });
    if (c !== 'j' || dipakai.has(x + ',' + y)) continue;
    let y1 = y;
    while (petak(x, y1 + 1) === 'j') y1++;
    const w = petak(x + 1, y) === 'j' ? 2 : 1;
    for (let yy = y; yy <= y1; yy++) for (let k = 0; k < w; k++) dipakai.add((x + k) + ',' + yy);
    lajur.push({ x, w, y0: y, y1, ax: (x + w / 2) * T, ay: y * T, by: (y1 + 1) * T, lebar: w * T - 4, tanda: 0, naik: 0 });
  }
  const kolom = [...new Set(lajur.map(l => l.x))].sort((a, b) => a - b);
  for (const l of lajur) l.set = kolom.indexOf(l.x) % 2;
  if (lajur.length) L.jebakan = { lajur, zona: (L.def.jebakan && L.def.jebakan.zona) || [], fase: 0, t: 1.2, tips: false, antri: [] };
  if (tuas.length) L.tuasBos = tuas;
  L.petaGoblin = L.meja && L.benteng ? 'ada' : null;
}

function updateBenteng(dt) {
  if (!L.jebakan && !L.tuasBos) return;
  updateJebakan(dt);
  updateTuasBos(dt);
}

// ---------- jebakan duri ----------
const lajurDiZona = (l, z) => l.x >= z.x && l.x < z.x + z.w && l.y1 >= z.y && l.y0 < z.y + z.h;
function updateJebakan(dt) {
  const jb = L.jebakan;
  if (!jb) return;
  for (const l of jb.lajur) { l.tanda = Math.max(0, l.tanda - dt); l.naik = Math.max(0, l.naik - dt); }
  for (const a of jb.antri) {
    a.t -= dt;
    if (a.t <= 0) { a.l.naik = JEBAKAN.naik; efek.push({ jenis: 'duriJebakan', l: a.l, t: 0, tMax: JEBAKAN.naik }); }
  }
  if (jb.antri.some(a => a.t <= 0)) Snd.main('tebas');
  jb.antri = jb.antri.filter(a => a.t > 0);
  const z = L.zonaAktif >= 0 && jb.zona.includes(L.zonaAktif) ? L.zona[L.zonaAktif] : null;
  if (!z || !musuh.some(e => e.hidup)) { jb.t = Math.max(jb.t, 0.8); return; }
  jb.t -= dt;
  if (jb.t > 0) return;
  const siap = JEBAKAN.siap * KES().siap, set = jb.fase;
  jb.t = siap + JEBAKAN.naik + JEBAKAN.jeda; jb.fase = 1 - jb.fase;
  let ada = false;
  for (const l of jb.lajur) {
    if (l.set !== set || !lajurDiZona(l, z)) continue;
    const g = { ax: l.ax, ay: l.ay, bx: l.ax, by: l.by, lebar: l.lebar };
    buatBahaya(l.ax, l.ay, 0, siap, JEBAKAN.dmg, null, { garis: g, mandiri: true, jebakan: true, dorong: JEBAKAN.dorong });
    l.tanda = siap; jb.antri.push({ l, t: siap }); ada = true;
  }
  if (ada && !jb.tips) { jb.tips = true; pasangBanner('Jebakan duri! Pindah ke lajur yang tidak menyala', 2.6); }
}

// ---------- Perisai Uap Goblinator: dua tuas di tepi arena ----------
function mulaiPerisaiUap(e) {
  L.uap = { e, macet: false };
  for (const o of L.tuasBos || []) { o.tarik = false; o.t = 0; }
}
// Kedua tuas sudah ditarik? Arena tanpa tuas (arena Tester di level lain) = langsung macet.
function tuasBosDitarik() {
  const b = L.tuasBos || [];
  return !b.length || b.every(o => o.tarik);
}
function mesinMacet(e) {
  if (L.uap) L.uap.macet = true;
  efek.push({ jenis: 'pemberat', x: e.x, y: e.y - 10, t: 0, tMax: 0.7 });
  jadwalkan(0.45, () => {
    G.goyang = Math.max(G.goyang || 0, 0.5); Snd.main('dentum');
    for (let i = 0; i < 16; i++) partikel.push({ x: e.x + rnd(-24, 24), y: e.y - rnd(0, 30), vx: rnd(-140, 140), vy: rnd(-160, -20), g: 300, t: 0, tMax: rnd(0.4, 0.8), uk: rnd(2, 4), warna: acak(['#ffd24a', '#ff9a3a', '#ffffff']) });
  });
  if (!L.tester?.arenaDummy) pasangBanner('Mesin macet! Serang sekarang!', 2.2);
}
function selesaiPerisaiUap() {
  L.uap = null;
  for (const o of L.tuasBos || []) { o.tarik = false; o.t = 0; }
}
function updateTuasBos(dt) {
  const u = L.uap;
  if (!u) return;
  if (!musuh.includes(u.e) || !u.e.hidup) { selesaiPerisaiUap(); return; } // bos kalah / tim tumbang & arena diulang
  if (u.macet) return;
  for (const o of L.tuasBos || []) {
    if (o.tarik) continue;
    const dekat = tim.some(p => !p.tumbang && Math.hypot(p.x - o.x, p.y - o.y) < TUAS.r);
    o.t = dekat ? o.t + dt : Math.max(0, o.t - dt);
    if (o.t >= TUAS.tahan) {
      o.tarik = true; Snd.main('pilih');
      for (let i = 0; i < 8; i++) partikel.push(percikan(o.x, o.y - 14, '#ffd24a', 80));
    }
  }
}
// Bot saat Perisai Uap: menuju tuas arena terdekat yang belum ditarik (dipanggil bot.js). null = tidak perlu.
function botTuas(p) {
  if (!L.uap || L.uap.macet || !L.tuasBos) return null;
  let terbaik = null, bd = Infinity;
  for (const o of L.tuasBos) {
    if (o.tarik) continue;
    const d = Math.hypot(o.x - p.x, o.y - p.y);
    if (d < bd) { bd = d; terbaik = o; }
  }
  return terbaik && bd > TUAS.r * 0.4 ? { x: terbaik.x, y: terbaik.y } : null;
}

// Lendi menyelip lewat jeruji ke meja di dalam sel, lalu keluar membawa peta (aksi naskah lendiJeruji).
// Memakai animasi celah gua.js: titik "celah" = tengah jeruji di bawah meja.
function lendiKeJeruji() {
  const q = L.lendi;
  if (!q || !L.meja) return;
  const t = titikBebasDekat(L.meja.x + T, L.meja.y + T * 2.2, q.r);
  q.celah = { mulai: performance.now() / 1000, x0: q.x, y0: q.y, cx: L.meja.x, cy: (L.meja.ty + 1) * T + 4 };
  q.x = t.x; q.y = t.y; q.loncat = null; q.botJalan = null; q.macetT = 0; q.wajah = 'senang';
  if (L.petaGoblin === 'ada') L.petaGoblin = 'diambil';
}

// ---------- gambar statis (sekali per level, dari gambarDasarPeta) ----------
// tembok batu benteng: atap tembok terang, sisi depan bata (tampak bila petak di bawahnya lantai), sesekali bendera mahkota
function gambarTembokBenteng(g, x, y, r) {
  const px = x * T, py = y * T, depan = petak(x, y + 1) !== '#' && y + 1 < L.h;
  g.fillStyle = (x + y) % 2 ? '#6e6557' : '#695f52'; g.fillRect(px, py, T, T);
  g.strokeStyle = 'rgba(40,32,24,0.35)'; g.lineWidth = 1;
  g.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
  if (!depan) return;
  // sisi depan: bata
  g.fillStyle = '#857a69'; g.fillRect(px, py + 12, T, T - 12);
  g.strokeStyle = 'rgba(50,40,30,0.45)';
  for (let k = 0; k < 3; k++) {
    const yy = py + 12 + k * 7;
    g.beginPath(); g.moveTo(px, yy); g.lineTo(px + T, yy); g.stroke();
    for (let bx = (k % 2) * 8; bx < T; bx += 16) { g.beginPath(); g.moveTo(px + bx, yy); g.lineTo(px + bx, yy + 7); g.stroke(); }
  }
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px, py + T - 3, T, 3);
  if (r() < 0.22) { // bendera merah bergambar mahkota
    g.fillStyle = '#5a3a20'; g.fillRect(px + 6, py + 4, 20, 3);
    g.fillStyle = '#b8323f'; g.beginPath(); g.moveTo(px + 8, py + 6); g.lineTo(px + 24, py + 6); g.lineTo(px + 24, py + 28); g.lineTo(px + 16, py + 23); g.lineTo(px + 8, py + 28); g.closePath(); g.fill();
    g.fillStyle = '#ffd24a';
    g.beginPath(); g.moveTo(px + 11, py + 17); g.lineTo(px + 11, py + 11); g.lineTo(px + 13.5, py + 14); g.lineTo(px + 16, py + 10); g.lineTo(px + 18.5, py + 14); g.lineTo(px + 21, py + 11); g.lineTo(px + 21, py + 17); g.closePath(); g.fill();
  } else if (r() < 0.12) { // obor
    g.fillStyle = '#5a3a20'; g.fillRect(px + 14, py + 12, 4, 10);
    g.fillStyle = '#ff9a3a'; g.beginPath(); g.ellipse(px + 16, py + 9, 4, 6, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffe27a'; g.beginPath(); g.ellipse(px + 16, py + 10, 2, 3.5, 0, 0, TAU); g.fill();
  }
}
// hiasan lantai benteng (','): tumpukan jerami, tulang, atau peti kecil
function gambarHiasBenteng(g, px, py, r) {
  const k = r();
  if (k < 0.4) {
    g.fillStyle = '#d9b860'; g.beginPath(); g.ellipse(px + 16, py + 20, 11, 6, 0, 0, TAU); g.fill();
    g.strokeStyle = '#b8963f'; g.lineWidth = 1;
    for (let i = 0; i < 6; i++) { const sx = px + 7 + r() * 18; g.beginPath(); g.moveTo(sx, py + 21); g.lineTo(sx + (r() - 0.5) * 8, py + 13); g.stroke(); }
  } else if (k < 0.7) {
    g.fillStyle = '#ece3cf'; g.save(); g.translate(px + 16, py + 18); g.rotate(r() * 3);
    g.fillRect(-7, -1.5, 14, 3); for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 7, -1.5, 2.2, 0, TAU); g.arc(s * 7, 1.5, 2.2, 0, TAU); g.fill(); }
    g.restore();
  } else {
    g.fillStyle = 'rgba(30,20,10,0.25)'; g.fillRect(px + 7, py + 23, 20, 4);
    g.fillStyle = '#9a6a3a'; g.fillRect(px + 7, py + 9, 18, 15);
    g.strokeStyle = '#6a4423'; g.lineWidth = 1.5; g.strokeRect(px + 7, py + 9, 18, 15);
    g.beginPath(); g.moveTo(px + 7, py + 9); g.lineTo(px + 25, py + 24); g.moveTo(px + 25, py + 9); g.lineTo(px + 7, py + 24); g.stroke();
  }
}
function gambarJebakanPetak(g, x, y) {
  const px = x * T, py = y * T;
  g.fillStyle = '#7d8189'; g.fillRect(px + 1, py + 1, T - 2, T - 2);
  g.strokeStyle = '#5a5e66'; g.lineWidth = 1.5; g.strokeRect(px + 1.5, py + 1.5, T - 3, T - 3);
  g.fillStyle = '#3a3c42';
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(px + 7 + i * 9, py + 7 + k * 9, 1.8, 0, TAU); g.fill(); }
}
function gambarLantaiSel(g, x, y) {
  const px = x * T, py = y * T;
  g.fillStyle = (x + y) % 2 ? '#5e5547' : '#584f42'; g.fillRect(px, py, T, T);
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(px, py, T, 6);
}
function gambarJerujiPetak(g, x, y) {
  const px = x * T, py = y * T;
  g.fillStyle = '#5e5547'; g.fillRect(px, py, T, T);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(px, py + T - 6, T, 6);
  g.fillStyle = '#3c3f46'; g.fillRect(px, py + 2, T, 3); g.fillRect(px, py + T - 6, T, 3);
  for (let i = 0; i < 4; i++) {
    const bx = px + 3 + i * 8;
    g.fillStyle = '#4a4e57'; g.fillRect(bx, py, 3, T);
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(bx, py, 1, T);
  }
}

// ---------- gambar dinamis (tiap frame, gambarDunia; di tanah) ----------
function gambarBenteng(wkt) {
  if (!L.benteng && !L.tuasBos) return;
  // duri jebakan: ujung duri mengintip saat telegraf, mencuat penuh saat menyerang
  if (L.jebakan) for (const l of L.jebakan.lajur) {
    if (!(l.tanda > 0 || l.naik > 0)) continue;
    const h = l.naik > 0 ? 12 : 2 + Math.max(0, Math.sin(wkt * 30)) * 2;
    for (let ty = l.y0; ty <= l.y1; ty++) for (let k = 0; k < l.w; k++) {
      const px = (l.x + k) * T, py = ty * T;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
        const sx = px + 7 + i * 9, sy = py + 9 + j * 9;
        ctx.fillStyle = '#c9ccd3'; ctx.beginPath(); ctx.moveTo(sx - 2.5, sy); ctx.lineTo(sx, sy - h); ctx.lineTo(sx + 2.5, sy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#7d8189'; ctx.fillRect(sx - 2.5, sy - 0.5, 5, 1.5);
      }
    }
  }
  // peta tugu di meja dalam sel, sampai Lendi mengambilnya
  const q = L.lendi;
  if (L.meja && L.benteng && (L.petaGoblin === 'ada' || (q && q.celah && wkt - q.celah.mulai < 1.3))) {
    const x = L.meja.x, y = L.meja.y - 4;
    ctx.save(); ctx.translate(x - 2, y); ctx.rotate(-0.1);
    ctx.fillStyle = '#efe0b8'; ctx.fillRect(-12, -7, 24, 14);
    ctx.strokeStyle = '#8a6a40'; ctx.lineWidth = 1; ctx.strokeRect(-12, -7, 24, 14);
    ctx.strokeStyle = '#b8323f'; ctx.lineWidth = 1.5; // tugu yang dicoret
    for (const [a, b] of [[-7, -2], [1, 3], [6, -3]]) { ctx.beginPath(); ctx.moveTo(a - 2, b - 2); ctx.lineTo(a + 2, b + 2); ctx.moveTo(a + 2, b - 2); ctx.lineTo(a - 2, b + 2); ctx.stroke(); }
    ctx.restore();
    if (Math.sin(wkt * 5) > 0.3) gambarBintang(x + 10, y - 10, 3, '#fff8d0');
  }
  // tuas arena (Perisai Uap): pegangan turun saat ditarik; cincin isi saat sedang ditarik; panah saat perlu ditarik
  for (const o of L.tuasBos || []) {
    const aktif = !!(L.uap && !L.uap.macet);
    ctx.fillStyle = 'rgba(30,20,10,0.3)'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 8, 13, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a4e57'; ctx.fillRect(o.x - 10, o.y - 2, 20, 10);
    const a = o.tarik ? 0.9 : -0.9 + (o.t / TUAS.tahan) * 1.8 * (aktif ? 1 : 0);
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(a);
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-2, -22, 4, 22);
    ctx.fillStyle = o.tarik ? '#7fd85a' : '#e8483f'; ctx.beginPath(); ctx.arc(0, -23, 5, 0, TAU); ctx.fill();
    ctx.restore();
    if (aktif && !o.tarik) {
      if (o.t > 0) { ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(o.x, o.y, TUAS.r * 0.7, -Math.PI / 2, -Math.PI / 2 + TAU * o.t / TUAS.tahan); ctx.stroke(); }
      const b = Math.sin(wkt * 6) * 5, ay = o.y - 50 + b;
      ctx.fillStyle = 'rgba(255,240,120,0.95)'; ctx.strokeStyle = 'rgba(90,70,0,0.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(o.x, ay + 14); ctx.lineTo(o.x + 12, ay); ctx.lineTo(o.x + 5, ay); ctx.lineTo(o.x + 5, ay - 12); ctx.lineTo(o.x - 5, ay - 12); ctx.lineTo(o.x - 5, ay); ctx.lineTo(o.x - 12, ay); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }
}
// tuas pembuka pintu besi (pelat gua.js di benteng) & pintu besi tertutup (pintu gua.js di benteng)
function gambarTuasPintu(o) {
  ctx.fillStyle = 'rgba(30,20,10,0.3)'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 8, 13, 5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a4e57'; ctx.fillRect(o.x - 10, o.y - 2, 20, 10);
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.injak ? 0.9 : -0.9);
  ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-2, -22, 4, 22);
  ctx.fillStyle = o.injak ? '#7fd85a' : '#e8483f'; ctx.beginPath(); ctx.arc(0, -23, 5, 0, TAU); ctx.fill();
  ctx.restore();
}
function gambarPintuBesi(p) {
  const x = p.x * T, y = p.y * T;
  ctx.fillStyle = 'rgba(20,16,12,0.35)'; ctx.fillRect(x + 2, y - 4, T - 4, T + 4);
  for (let i = 0; i < 4; i++) {
    const bx = x + 3 + i * 8;
    ctx.fillStyle = '#3c3f46'; ctx.fillRect(bx, y - 6, 4, T + 6);
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(bx, y - 6, 1, T + 6);
    ctx.fillStyle = '#3c3f46'; ctx.beginPath(); ctx.moveTo(bx - 1, y + T); ctx.lineTo(bx + 2, y + T + 5); ctx.lineTo(bx + 5, y + T); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#4a4e57'; ctx.fillRect(x, y + 4, T, 3); ctx.fillRect(x, y + 18, T, 3);
}
