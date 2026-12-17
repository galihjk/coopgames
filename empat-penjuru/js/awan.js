'use strict';
// =====================================================================
// awan.js — mekanik Pulau Awan (Level 9).
//   ~  lautan awan   : di gaya.awan, petak air digambar sebagai langit berawan. Tetap padat (pahlawan tidak bisa jatuh),
//                      tembakan dan musuh terbang melintas.
//   > <  arus angin  : petak jembatan berarus; pahlawan & musuh biasa terdorong ke timur (>) / barat (<) ARUS.laju px/dtk.
//                      Searah arus = lebih cepat, melawan arus = lebih lambat. Tidak melukai.
//   y  penangkal     : tiang penangkal petir (padat, tembakan lewat). Petir yang jatuh dalam PETIR.tarik dari tiang
//                      tertarik ke tiang itu (tanpa luka), jadi berdiri di dekat tiang = berlindung (petirDi).
//   petir            : LEVEL.petir = { zona: [k] }. Selama zona itu aktif, tiap PETIR.jeda dtk petir menyambar di bawah
//                      1–2 pahlawan. Jurus Roh Petir dan Fajar memakai petirDi yang sama.
//   Mata Badai       : fase Fajar (SERANGAN_M.mataBadai): Fajar melambung (kebal), badai menutupi arena kecuali lingkaran
//                      tenang yang berputar pelan. Di luar lingkaran: melambat + luka kecil + petir. Semua pahlawan yang
//                      berdiri bertahan di dalam lingkaran MATA_BADAI.isi dtk → Fajar terhempas (lebih rentan). Bot: botMataBadai.
// =====================================================================

const ARUS = { laju: 40 }; // parameter playtest (pahlawan 92–108 px/dtk: melawan arus tetap maju ±60%; 62 membuat bot solo macet)
const PETIR = { jeda: 3.0, siap: 1.3, r: 42, dmg: 11, tarik: 3.2 * T };
const MATA_BADAI = { r: 92, laju: 0.24, orbitX: 4 * T, orbitY: 3.2 * T, isi: 3.0, luka: 3, jedaLuka: 1.0, lambat: 0.72, jedaPetir: 2.4 };

function siapkanAwan() {
  L.awan = !!(L.def.gaya && L.def.gaya.awan);
  L.petakArus = []; L.penangkal = []; L.tipsArus = false; L.mataBadai = null;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const c = L.peta[y][x];
    if (c === '>' || c === '<') L.petakArus.push({ x, y, a: c === '>' ? 1 : -1 });
    if (c === 'y') L.penangkal.push({ x: (x + 0.5) * T, y: (y + 0.5) * T, isi: 0, kilat: 0 });
  }
  L.petir = L.def.petir ? { zona: L.def.petir.zona, t: 2.0, tips: false } : null;
}

const arusDi = o => {
  if (!L || !L.petakArus || !L.petakArus.length) return 0;
  const c = petak(Math.floor(o.x / T), Math.floor(o.y / T));
  return c === '>' ? 1 : c === '<' ? -1 : 0;
};

function updateAwan(dt) {
  for (const k of L.penangkal || []) { k.isi = Math.max(0, k.isi - dt); k.kilat = Math.max(0, k.kilat - dt); }
  if (L.petakArus && L.petakArus.length) {
    for (const p of tim) {
      const a = p.tumbang ? 0 : arusDi(p);
      if (!a) continue;
      gerakkan(p, a * ARUS.laju * dt, 0);
      if (!L.tipsArus && !p.bot) { L.tipsArus = true; pasangBanner('Arus angin! Searah arus melaju, melawan arus melambat', 2.4); }
    }
    for (const e of musuh) {
      if (!e.hidup || e.muncul > 0 || e.d.bos || e.d.tetap || e.d.terbang) continue;
      const a = arusDi(e);
      if (a) gerakkan(e, a * ARUS.laju * dt, 0);
    }
  }
  updatePetir(dt);
  updateMataBadai(dt);
}

// ---------- petir & tiang penangkal ----------
function penangkalDekat(x, y) {
  let terbaik = null, bd = PETIR.tarik;
  for (const k of L.penangkal || []) { const d = Math.hypot(k.x - x, k.y - y); if (d < bd) { bd = d; terbaik = k; } }
  return terbaik;
}
// Petir di (x, y): telegraf lingkaran, lalu sambaran. Dekat tiang penangkal = tertarik ke tiang (tanpa luka). true = melukai.
function petirDi(x, y, r, waktu, dmg, dari) {
  const k = penangkalDekat(x, y);
  if (k) {
    k.isi = Math.max(k.isi, waktu);
    jadwalkan(waktu, () => { efek.push({ jenis: 'petir', x: k.x, y: k.y - 26, t: 0, tMax: 0.35 }); k.kilat = 0.45; Snd.main('tink'); });
    return false;
  }
  buatBahaya(x, y, r, waktu, dmg, dari, { petir: true, mandiri: true });
  jadwalkan(waktu, () => { efek.push({ jenis: 'petir', x, y, t: 0, tMax: 0.35 }); G.goyang = Math.max(G.goyang || 0, 0.12); Snd.main('petir'); });
  return true;
}
function updatePetir(dt) {
  const pt = L.petir;
  if (!pt) return;
  if (!pt.zona.includes(L.zonaAktif) || !musuh.some(e => e.hidup)) { pt.t = Math.max(pt.t, 1.0); return; }
  pt.t -= dt;
  if (pt.t > 0) return;
  pt.t = PETIR.jeda;
  const sasaran = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, tim.length >= 3 ? 2 : 1);
  for (const p of sasaran) petirDi(p.x, p.y, PETIR.r, PETIR.siap * KES().siap, PETIR.dmg, null);
  if (sasaran.length) {
    Snd.main('tanda');
    if (!pt.tips) { pt.tips = true; pasangBanner('Badai petir! Berlindung di dekat tiang penangkal', 2.6); }
  }
}

// ---------- Mata Badai (Fajar) ----------
function mulaiMataBadai(e) {
  const z = L.zona.find(q => q.bos) || L.zona[L.zona.length - 1];
  const cx = (z.x + z.w / 2) * T, cy = (z.y + z.h / 2) * T;
  // mulai di sisi orbit yang paling dekat dengan tim, supaya selalu sempat dicapai
  const hidup = tim.filter(p => !p.tumbang);
  const tx = hidup.length ? hidup.reduce((s, p) => s + p.x, 0) / hidup.length : cx, ty = hidup.length ? hidup.reduce((s, p) => s + p.y, 0) / hidup.length : cy;
  const sudut = Math.atan2((ty - cy) / MATA_BADAI.orbitY, (tx - cx) / MATA_BADAI.orbitX);
  L.mataBadai = { e, cx, cy, sudut, x: cx + Math.cos(sudut) * MATA_BADAI.orbitX, y: cy + Math.sin(sudut) * MATA_BADAI.orbitY,
    isi: 0, lukaT: MATA_BADAI.jedaLuka, petirT: 1.6, terhempas: false };
}
// Sudah cukup lama semua pahlawan bertahan di mata badai? Arena tanpa pahlawan (dummy Tester) tidak pernah penuh.
const mataBadaiPenuh = () => !!L.mataBadai && L.mataBadai.isi >= MATA_BADAI.isi;
const diMataBadai = (p, m) => Math.hypot(p.x - m.x, p.y - m.y) < MATA_BADAI.r - p.r * 0.5;
function fajarTerhempas(e) {
  const m = L.mataBadai;
  if (m) m.terhempas = true;
  for (const p of tim) if (p.status) p.status.slow = p.status.slow.filter(s => !s.badaiMata);
  G.goyang = Math.max(G.goyang || 0, 0.5); Snd.main('dentum');
  for (let i = 0; i < 18; i++) partikel.push({ x: e.x + rnd(-30, 30), y: e.y - rnd(0, 40), vx: rnd(-150, 150), vy: rnd(-170, -20), g: 280, t: 0, tMax: rnd(0.5, 0.9), uk: rnd(3, 5), warna: acak(['#ffe9a8', '#ffffff', '#c9b8ff']), jenis: 'kotak', putar: rnd(0, 6) });
  if (!L.tester?.arenaDummy) pasangBanner('Fajar terhempas! Serang sekarang!', 2.2);
}
function selesaiMataBadai() {
  L.mataBadai = null;
  for (const p of tim) if (p.status) p.status.slow = p.status.slow.filter(s => !s.badaiMata);
}
function updateMataBadai(dt) {
  const m = L.mataBadai;
  if (!m) return;
  if (!musuh.includes(m.e) || !m.e.hidup) { selesaiMataBadai(); return; } // bos kalah / tim tumbang & arena diulang
  if (m.terhempas) return;
  m.sudut += MATA_BADAI.laju * dt;
  m.x = m.cx + Math.cos(m.sudut) * MATA_BADAI.orbitX; m.y = m.cy + Math.sin(m.sudut) * MATA_BADAI.orbitY;
  const hidup = tim.filter(p => !p.tumbang);
  const luar = hidup.filter(p => !diMataBadai(p, m));
  m.isi = hidup.length && !luar.length ? m.isi + dt : Math.max(0, m.isi - dt * 0.5);
  m.lukaT -= dt;
  const luka = m.lukaT <= 0;
  if (luka) m.lukaT = MATA_BADAI.jedaLuka;
  for (const p of hidup) {
    const ada = p.status && p.status.slow.find(s => s.badaiMata);
    if (!luar.includes(p)) { if (ada) ada.t = 0; continue; }
    if (ada) ada.t = Math.max(ada.t, 0.3);
    else if (beriStatus(p, 'slow', 0.3, MATA_BADAI.lambat)) p.status.slow[p.status.slow.length - 1].badaiMata = true;
    if (luka) lukaiPemain(p, MATA_BADAI.luka, p.x, p.y - 40, 0, L.pengaliKerusakanTim, { dari: m.e });
  }
  m.petirT -= dt;
  if (m.petirT <= 0) {
    m.petirT = MATA_BADAI.jedaPetir;
    const p = acak(luar);
    if (p) petirDi(p.x, p.y, 40, 1.2 * KES().siap, 10, m.e);
  }
}
// Bot saat Mata Badai: menuju pusat lingkaran tenang (dipanggil bot.js). null = tidak perlu.
function botMataBadai(p) {
  const m = L.mataBadai;
  if (!m || m.terhempas) return null;
  // sedikit di depan pusat (searah putaran), supaya tidak tertinggal lingkaran yang bergerak
  const x = m.cx + Math.cos(m.sudut + 0.25) * MATA_BADAI.orbitX, y = m.cy + Math.sin(m.sudut + 0.25) * MATA_BADAI.orbitY;
  return Math.hypot(x - p.x, y - p.y) > 10 ? { x, y } : null;
}

// ---------- gambar statis (sekali per level, dari gambarDasarPeta) ----------
const lantaiPulau = c => c !== '~' && c !== undefined && c !== '=' && c !== '>' && c !== '<';
// langit di bawah pulau: biru pucat berawan; tepat di bawah daratan = sisi bawah pulau (tanah & akar menggantung)
function gambarLangitPetak(g, x, y, r) {
  const px = x * T, py = y * T;
  g.fillStyle = (x + y) % 2 ? '#cfeafb' : '#c8e6fa'; g.fillRect(px, py, T, T);
  for (let i = 0; i < 2; i++) {
    if (r() < 0.45) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(px + r() * T, py + r() * T, 8 + r() * 10, 4 + r() * 4, 0, 0, TAU); g.fill(); }
  }
  const atas = y > 0 ? petak(x, y - 1) : '~';
  if (lantaiPulau(atas)) {
    g.fillStyle = '#9a7a58'; g.fillRect(px, py, T, 9);
    g.fillStyle = '#7d6146';
    for (let i = 0; i < 3; i++) { const bx = px + 3 + i * 10 + r() * 4, h = 8 + r() * 12; g.beginPath(); g.moveTo(bx, py + 8); g.lineTo(bx + 4, py + 8 + h); g.lineTo(bx + 8, py + 8); g.closePath(); g.fill(); }
    g.strokeStyle = '#6a8a3a'; g.lineWidth = 1.2; // akar menggantung
    if (r() < 0.6) { const ax = px + 6 + r() * 20; g.beginPath(); g.moveTo(ax, py + 8); g.quadraticCurveTo(ax + 3, py + 18, ax - 1, py + 26); g.stroke(); }
  } else if (atas === '=' || atas === '>' || atas === '<') {
    g.fillStyle = 'rgba(90,120,150,0.18)'; g.fillRect(px, py, T, 7); // bayangan jembatan
  }
  if (y + 1 < L.h && lantaiPulau(petak(x, y + 1))) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(px, py + T - 3, T, 3); }
}
// jembatan tali di atas awan; arus angin = papan biru muda dengan panah
function gambarJembatanAwan(g, x, y, arus) {
  const px = x * T, py = y * T;
  g.fillStyle = '#cfeafb'; g.fillRect(px, py, T, T);
  const atasLangit = petak(x, y - 1) === '~', bawahLangit = petak(x, y + 1) === '~';
  g.fillStyle = arus ? '#cdb48a' : '#c08a55'; g.fillRect(px, py + (atasLangit ? 3 : 0), T, T - (atasLangit ? 3 : 0) - (bawahLangit ? 3 : 0));
  g.strokeStyle = arus ? '#a88c62' : '#8f5f33'; g.lineWidth = 2;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(px + i * 8 + 2, py + 2); g.lineTo(px + i * 8 + 2, py + T - 2); g.stroke(); }
  g.strokeStyle = '#7a5a3a'; g.lineWidth = 2; // tali pegangan di tepi yang menghadap langit
  if (atasLangit) { g.beginPath(); g.moveTo(px, py + 3); g.lineTo(px + T, py + 3); g.stroke(); }
  if (bawahLangit) { g.beginPath(); g.moveTo(px, py + T - 3); g.lineTo(px + T, py + T - 3); g.stroke(); }
  if (arus) { // panah arus samar (yang bergerak digambar di gambarAwan)
    g.fillStyle = 'rgba(120,190,235,0.55)';
    const cx = px + T / 2, cy = py + T / 2;
    g.beginPath(); g.moveTo(cx + arus * 7, cy); g.lineTo(cx - arus * 4, cy - 6); g.lineTo(cx - arus * 4, cy + 6); g.closePath(); g.fill();
  }
}
function gambarTiangPenangkal(g, x, y) {
  const cx = (x + 0.5) * T, by = (y + 1) * T - 4;
  g.fillStyle = 'rgba(40,70,40,0.3)'; g.beginPath(); g.ellipse(cx, by, 13, 5, 0, 0, TAU); g.fill();
  g.fillStyle = '#9aa0a8'; g.fillRect(cx - 9, by - 8, 18, 8); // alas batu
  g.fillStyle = '#c3c8cf'; g.fillRect(cx - 9, by - 8, 18, 3);
  g.fillStyle = '#6c737d'; g.fillRect(cx - 2, by - 40, 4, 34); // tiang logam
  g.fillStyle = '#c98a3a'; g.beginPath(); g.moveTo(cx - 4, by - 40); g.lineTo(cx, by - 52); g.lineTo(cx + 4, by - 40); g.closePath(); g.fill(); // ujung tembaga
  g.strokeStyle = '#8a9098'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 7, by - 32); g.lineTo(cx + 7, by - 32); g.stroke();
}

// ---------- gambar dinamis ----------
// Petir: kilatan bergerigi dari langit ke titik sambaran.
function gambarPetir(f, k) {
  const a = 1 - k;
  ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.6);
  ctx.strokeStyle = '#fff6b0'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  const titik = []; let x = f.x + 10, y = f.y - 240;
  for (let i = 0; i <= 7; i++) { titik.push([x, y]); x = f.x + (i % 2 ? 14 : -12) * (1 - i / 7) + Math.sin(i * 7.3 + f.x) * 4; y += 240 / 7; }
  titik[titik.length - 1] = [f.x, f.y];
  ctx.beginPath(); titik.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,190,' + (a * 0.6) + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, 14 + k * 26, 0, TAU); ctx.fill();
  ctx.restore();
}
// Embusan Gumpal Awan: garis-garis angin melaju di sepanjang jalur.
function gambarHembus(f, k) {
  const g = f.g, a = Math.atan2(g.by - g.ay, g.bx - g.ax), l = Math.hypot(g.bx - g.ax, g.by - g.ay);
  ctx.save(); ctx.translate(g.ax, g.ay); ctx.rotate(a); ctx.globalAlpha = 1 - k;
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    const x0 = l * k * 0.9 + (i % 2) * 14, yy = i * g.lebar / 5;
    ctx.beginPath(); ctx.moveTo(x0 - 40, yy); ctx.quadraticCurveTo(x0 - 15, yy - 6, x0, yy); ctx.stroke();
  }
  ctx.restore();
}
// Telegraf petir: awan gelap kecil di atas lingkaran, percik listrik makin rapat.
function gambarAwanPetir(z, f) {
  const y = z.y - 70 - (1 - f) * 20;
  ctx.fillStyle = 'rgba(80,85,110,' + (0.45 + f * 0.35) + ')';
  for (const [dx, rr] of [[-14, 12], [0, 16], [14, 12]]) { ctx.beginPath(); ctx.arc(z.x + dx, y, rr, 0, TAU); ctx.fill(); }
  if (Math.sin(z.t * (20 + f * 30)) > 0.3) {
    ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(z.x - 4, y + 10); ctx.lineTo(z.x + 3, y + 20); ctx.lineTo(z.x - 2, y + 26); ctx.stroke();
  }
}
function gambarAwan(wkt) {
  if (!L.awan) return;
  const lx = cam.x - W / 2 / cam.z, ly = cam.y - H / 2 / cam.z, w = W / cam.z, h = H / cam.z;
  // garis arus angin bergerak di jembatan
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const q of L.petakArus) {
    const px = q.x * T, py = q.y * T;
    if (px < lx - T || px > lx + w || py < ly - T || py > ly + h) continue;
    for (let i = 0; i < 2; i++) {
      const f = ((wkt * ARUS.laju / T * 1.4 + i * 0.5 + q.y * 0.37) % 1 + 1) % 1, x = q.a > 0 ? px + f * T : px + T - f * T, yy = py + 9 + i * 13;
      ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - q.a * 9, yy); ctx.stroke();
    }
  }
  // tiang penangkal: menyala saat menarik petir
  for (const k of L.penangkal) {
    if (k.isi > 0) { ctx.fillStyle = 'rgba(255,240,150,' + (0.3 + 0.3 * Math.sin(wkt * 30)) + ')'; ctx.beginPath(); ctx.arc(k.x, k.y - 26, 10, 0, TAU); ctx.fill(); }
    if (k.kilat > 0) { ctx.fillStyle = 'rgba(255,250,200,' + k.kilat + ')'; ctx.beginPath(); ctx.arc(k.x, k.y - 26, 30, 0, TAU); ctx.fill(); }
  }
  const m = L.mataBadai;
  if (m && !m.terhempas) { // Mata Badai: badai menutupi arena kecuali lingkaran tenang
    ctx.save();
    ctx.beginPath(); ctx.rect(lx - 40, ly - 40, w + 80, h + 80); ctx.arc(m.x, m.y, MATA_BADAI.r, 0, TAU, true); // badai menutup seluruh layar
    ctx.fillStyle = 'rgba(70,75,100,0.32)'; ctx.fill('evenodd');
    ctx.restore();
    ctx.strokeStyle = 'rgba(220,230,255,0.55)'; ctx.lineWidth = 1.5; // hujan miring
    for (let i = 0; i < 60; i++) {
      const ac = (i * 97.13) % 1, bc = (i * 0.618) % 1;
      const x = lx + ((ac * w + wkt * 140) % w), y = ly + ((bc * h + wkt * 420 * (0.8 + ac * 0.4)) % h);
      if (Math.hypot(x - m.x, y - m.y) < MATA_BADAI.r) continue;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3; ctx.setLineDash([10, 7]);
    ctx.beginPath(); ctx.arc(m.x, m.y, MATA_BADAI.r, wkt * 0.8, wkt * 0.8 + TAU); ctx.stroke(); ctx.setLineDash([]);
    if (m.isi > 0) { // isi: berapa lama tim sudah bertahan bersama
      ctx.strokeStyle = '#ffe36a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(m.x, m.y, MATA_BADAI.r + 6, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, m.isi / MATA_BADAI.isi)); ctx.stroke();
    }
  }
  // awan tipis melintas di atas lautan awan
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  for (let i = 0; i < 26; i++) {
    const ac = (i * 0.731) % 1, bc = (i * 0.419) % 1;
    const x = ((ac * L.w * T + wkt * (10 + bc * 14)) % (L.w * T)), y = bc * L.h * T;
    if (x < lx - 60 || x > lx + w + 60 || y < ly - 30 || y > ly + h + 30 || petak(Math.floor(x / T), Math.floor(y / T)) !== '~') continue;
    ctx.beginPath(); ctx.ellipse(x, y, 34, 11, 0, 0, TAU); ctx.ellipse(x + 18, y - 6, 18, 9, 0, 0, TAU); ctx.fill();
  }
}
