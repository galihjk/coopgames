'use strict';
// =====================================================================
// gurun.js — mekanik Gurun Emas (Level 5).
//   q  pasir isap : bisa dilalui, tetapi pemain & musuh darat yang berdiri di atasnya diperlambat (status slow
//                   dari fondasi Tahap 3, jadi Zirah Emas / Berkah Perisai / Taman Berkah ikut berguna). Bos dan
//                   musuh terbang tidak terpengaruh. Jalur aman ':' berliku di antara pasir isap.
//   u  pilar      : reruntuhan batu pasir, padat & menghalangi tembakan. Tempat berlindung dari badai.
//   badai pasir   : LEVEL.badai = { zona: [k, ...] }. Selama salah satu zona itu aktif: tenang → tanda (debu mulai
//                   berhembus, petak teduh di balik batu menyala) → tiup (mendorong & melukai yang tidak terlindung).
//                   Terlindung = ada penghalang di sisi datangnya angin (terlindung(), rintangan.js).
//                   Bos Senja memakai mesin yang sama untuk Badai Senja (L.badai.bos), lebih kuat.
// Bot: saat Badai Senja (dan saat badai biasa bila nyawanya < 60%) mencari petak teduh terdekat (tempatBerlindung).
// =====================================================================

const PASIR_ISAP = { laju: 0.55, tahan: 0.25 };   // laju gerak di pasir isap; slow bertahan sebentar setelah keluar
const BADAI = {
  tenang: 6.5, tanda: 1.8, tiup: 3.2, kuat: 58, luka: 4, jedaLuka: 0.7,   // badai biasa di zona
  tandaBos: 1.9, tiupBos: 4.2, kuatBos: 70, lukaBos: 6,                   // Badai Senja
};

function siapkanGurun() {
  L.pasirIsap = []; L.badai = null; L.tipsPasir = false; L.teduh = null;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.peta[y][x] === 'q') L.pasirIsap.push({ x, y });
  if (L.def.badai) L.badai = buatBadai(L.def.badai.zona);
}
const buatBadai = zona => ({ zona: zona || [], fase: 'tenang', t: 0, arah: 1, tips: false, bos: null, lukaT: 0 });

const diPasirIsap = o => petak(Math.floor(o.x / T), Math.floor(o.y / T)) === 'q';
// Slow pasir isap memakai satu entri status yang diperbarui tiap frame (bukan entri baru per frame).
function perlambatPasir(o) {
  const ada = o.status && o.status.slow.find(e => e.pasir);
  if (ada) { ada.t = Math.max(ada.t, PASIR_ISAP.tahan); return true; }
  if (!beriStatus(o, 'slow', PASIR_ISAP.tahan, PASIR_ISAP.laju)) return false;
  o.status.slow[o.status.slow.length - 1].pasir = true;
  return true;
}

function updateGurun(dt) {
  if (L.pasirIsap && L.pasirIsap.length) {
    for (const p of tim) {
      if (p.tumbang || !diPasirIsap(p) || p.fitur.has('peri')) continue; // Peri melayang
      perlambatPasir(p);
      if (!L.tipsPasir && !p.bot) { L.tipsPasir = true; pasangBanner('Pasir isap! Langkahmu melambat', 2.2); }
    }
    for (const e of musuh) if (e.hidup && e.muncul <= 0 && !e.d.terbang && !e.d.bos && !e.d.tetap && diPasirIsap(e)) perlambatPasir(e);
  }
  updateBadai(dt);
}

// ---------- badai pasir ----------
function badaiAktif() {
  const b = L.badai;
  return !!b && (!!b.bos || b.zona.includes(L.zonaAktif));
}
const badaiBerbahaya = () => !!L.badai && (L.badai.fase === 'tanda' || L.badai.fase === 'tiup') && badaiAktif();
// Badai Senja: dipanggil serangan bos. Mulai langsung dari tanda.
function mulaiBadaiSenja(e, arah) {
  if (!L.badai) L.badai = buatBadai([]);
  const b = L.badai;
  b.bos = { e, arah }; b.fase = 'tanda'; b.t = 0; b.arah = arah;
  Snd.main('angin');
}
function updateBadai(dt) {
  const b = L.badai;
  if (!b) return;
  if (b.bos && !musuh.includes(b.bos.e)) b.bos = null; // bos hilang (tim tumbang & arena diulang)
  if (!badaiAktif()) { b.fase = 'tenang'; b.t = 0; return; }
  b.t += dt;
  const tanda = b.bos ? BADAI.tandaBos : BADAI.tanda, tiup = b.bos ? BADAI.tiupBos : BADAI.tiup;
  if (b.fase === 'tenang' && b.t >= BADAI.tenang) {
    b.fase = 'tanda'; b.t = 0; b.arah = Math.random() < 0.5 ? -1 : 1;
    if (!b.tips) { b.tips = true; pasangBanner('Badai pasir! Berlindung di balik batu', 2.4); }
    Snd.main('angin');
  } else if (b.fase === 'tanda' && b.t >= tanda) {
    b.fase = 'tiup'; b.t = 0; b.lukaT = 0.25; Snd.main('angin');
  } else if (b.fase === 'tiup') {
    if (b.t >= tiup) { b.fase = 'tenang'; b.t = 0; b.bos = null; return; }
    const kuat = (b.bos ? BADAI.kuatBos : BADAI.kuat) * Math.min(1, b.t / 0.3);
    b.lukaT -= dt;
    const luka = b.lukaT <= 0;
    if (luka) b.lukaT = BADAI.jedaLuka;
    for (const p of tim) {
      if (p.tumbang || terlindung(p, b.arah)) continue;
      gerakkan(p, b.arah * kuat * dt, 0);
      if (luka) lukaiPemain(p, b.bos ? BADAI.lukaBos : BADAI.luka, p.x - b.arah * 80, p.y, 0, L.pengaliKerusakanTim, { dari: b.bos ? b.bos.e : null });
    }
    for (const e of musuh) if (e.hidup && e.muncul <= 0 && !e.d.bos && !e.d.tetap && !terlindung(e, b.arah)) gerakkan(e, b.arah * kuat * 0.6 * dt, 0);
  }
}

// Petak teduh: petak lantai di sisi hilir penghalang (dalam ANGIN.lindung, sebaris). Dihitung ulang per arah bila gerbang /
// dinding kabut berubah (penghalangnya ikut berubah).
function petakTeduh(arah) {
  const kunci = arah + L.zona.map(z => z.status[0]).join('') + (L.arenaTutup ? 'k' : '');
  L.teduh = L.teduh || {};
  if (L.teduh[arah] && L.teduh[arah].kunci === kunci) return L.teduh[arah];
  const hasil = [];
  hasil.kunci = kunci;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    if (padat(x, y) || petak(x, y) === 'K') continue;
    const o = { x: (x + 0.5) * T, y: (y + 0.5) * T, r: 12 };
    if (terlindung(o, arah)) hasil.push({ x, y });
  }
  return (L.teduh[arah] = hasil);
}
// Titik teduh terdekat yang bisa dicapai (null = tidak ada dalam 7 petak).
function tempatBerlindung(o, arah) {
  let terbaik = null, bd = 7 * T;
  for (const q of petakTeduh(arah)) {
    const x = (q.x + 0.5) * T, y = (q.y + 0.5) * T, d = Math.hypot(x - o.x, y - o.y);
    if (d >= bd || tabrak(x, y, o.r) || !batasTempurBebas(o, { x, y })) continue;
    bd = d; terbaik = { x, y };
  }
  return terbaik;
}
// Bot menuju tempat teduh? (dipanggil bot.js). Mengembalikan titik tujuan atau null.
function botBerlindung(p) {
  const b = L.badai;
  if (!b || !badaiBerbahaya() || terlindung(p, b.arah)) return null;
  if (!b.bos && p.hp >= p.hpMax * 0.6) return null;
  return tempatBerlindung(p, b.arah);
}

// ---------- gambar statis (sekali per level, dari gambarDasarPeta) ----------
function gambarPasirIsapPetak(g, x, y, r) {
  const px = x * T, py = y * T;
  g.fillStyle = (x + y) % 2 ? '#b07a38' : '#a97434'; g.fillRect(px, py, T, T);
  g.strokeStyle = 'rgba(80,48,16,0.5)'; g.lineWidth = 2;
  const a0 = r() * TAU;
  g.beginPath(); g.arc(px + 16, py + 16, 9, a0, a0 + 3.6); g.stroke();
  g.beginPath(); g.arc(px + 16, py + 16, 4, a0 + 2, a0 + 5); g.stroke();
}
function gambarBukitPasir(g, x, y, r) {
  const cx = (x + 0.5) * T + (r() - 0.5) * 6, cy = (y + 0.5) * T + (r() - 0.5) * 6;
  const w = r() < 0.5 ? ['#b8864a', '#cf9d5c'] : ['#a97a42', '#c39253'];
  g.fillStyle = 'rgba(90,60,20,0.25)'; g.beginPath(); g.ellipse(cx, cy + 14, 17, 6, 0, 0, TAU); g.fill();
  g.fillStyle = w[0]; g.beginPath(); g.moveTo(cx - 20, cy + 12); g.lineTo(cx - 14, cy - 10); g.lineTo(cx + 2, cy - 18); g.lineTo(cx + 18, cy - 8); g.lineTo(cx + 20, cy + 12); g.closePath(); g.fill();
  g.fillStyle = w[1]; g.beginPath(); g.moveTo(cx - 12, cy - 8); g.lineTo(cx + 1, cy - 15); g.lineTo(cx + 8, cy - 4); g.lineTo(cx - 4, cy); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(90,55,20,0.35)'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(cx - 10, cy + 4); g.lineTo(cx + 12, cy + 2); g.stroke();
}
function gambarPilarPetak(g, x, y) {
  const px = x * T, py = y * T, atas = petak(x, y - 1) !== 'u', bawah = petak(x, y + 1) !== 'u';
  if (bawah) { g.fillStyle = 'rgba(90,60,20,0.3)'; g.beginPath(); g.ellipse(px + 16, py + 30, 15, 5, 0, 0, TAU); g.fill(); }
  g.fillStyle = '#d8b779'; g.fillRect(px + 6, py + (atas ? 4 : 0), 20, T - (atas ? 4 : 0) - (bawah ? 3 : 0));
  g.fillStyle = '#ecd29a'; g.fillRect(px + 8, py + (atas ? 4 : 0), 5, T - (atas ? 4 : 0) - (bawah ? 3 : 0));
  g.strokeStyle = 'rgba(120,85,40,0.45)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(px + 18, py + 8); g.lineTo(px + 21, py + 16); g.lineTo(px + 17, py + 22); g.stroke();
  if (atas) { g.fillStyle = '#c9a466'; g.fillRect(px + 3, py + 1, 26, 6); }
  if (bawah) { g.fillStyle = '#c9a466'; g.fillRect(px + 3, py + T - 6, 26, 6); }
}

// ---------- gambar dunia (tiap frame) ----------
// Pasir isap berputar pelan (lapisan tanah).
function gambarGurun(wkt) {
  if (!L.pasirIsap || !L.pasirIsap.length) return;
  ctx.strokeStyle = 'rgba(240,205,140,0.55)'; ctx.lineWidth = 2;
  for (const q of L.pasirIsap) {
    if ((q.x * 7 + q.y * 3) % 2) continue;
    const a = wkt * 1.6 + q.x + q.y * 2, cx = (q.x + 0.5) * T, cy = (q.y + 0.5) * T;
    ctx.beginPath(); ctx.arc(cx, cy, 10, a, a + 2.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 5, a + 3, a + 4.6); ctx.stroke();
  }
}
// Badai (lapisan atas): petak teduh menyala saat tanda, debu & garis pasir melintas, layar kekuningan.
function gambarBadai(wkt) {
  const b = L.badai;
  if (!b || b.fase === 'tenang' || !badaiAktif()) return;
  const tanda = b.bos ? BADAI.tandaBos : BADAI.tanda;
  const kuat = b.fase === 'tiup' ? 1 : Math.min(1, b.t / tanda) * 0.45;
  // petak teduh di sekitar kamera
  const x0 = Math.floor((cam.x - W / 2 / cam.z) / T) - 1, x1 = Math.ceil((cam.x + W / 2 / cam.z) / T) + 1;
  const y0 = Math.floor((cam.y - H / 2 / cam.z) / T) - 1, y1 = Math.ceil((cam.y + H / 2 / cam.z) / T) + 1;
  // teduh = biru muda sejuk, kontras dengan pasir hangat
  ctx.fillStyle = 'rgba(170,225,255,' + (0.38 + 0.12 * Math.sin(wkt * 6)) + ')';
  ctx.strokeStyle = 'rgba(235,250,255,0.75)'; ctx.lineWidth = 1.5;
  for (const q of petakTeduh(b.arah)) if (q.x >= x0 && q.x <= x1 && q.y >= y0 && q.y <= y1) {
    ctx.fillRect(q.x * T + 2, q.y * T + 2, T - 4, T - 4); ctx.strokeRect(q.x * T + 2, q.y * T + 2, T - 4, T - 4);
  }
  // debu melintas di area kamera
  const lx = cam.x - W / 2 / cam.z, ly = cam.y - H / 2 / cam.z, w = W / cam.z, h = H / cam.z;
  const n = Math.round(18 + 40 * kuat), laju = b.fase === 'tiup' ? 620 : 240;
  for (let i = 0; i < n; i++) {
    const ac = (i * 97.13) % 1, by = ly + ((i * 0.618) % 1) * h;
    const px = ((ac * w + wkt * laju * (0.7 + ac * 0.6)) % (w + 140)) - 70;
    const x = b.arah > 0 ? lx + px : lx + w - px, y = by + Math.sin(wkt * 3 + i) * 10;
    if (i % 3 === 0) { ctx.fillStyle = 'rgba(150,100,40,' + (0.4 + kuat * 0.4) + ')'; ctx.beginPath(); ctx.arc(x, y, 2 + (i % 4), 0, TAU); ctx.fill(); }
    else { ctx.strokeStyle = 'rgba(140,95,40,' + (0.25 + kuat * 0.4) + ')'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - b.arah * (24 + kuat * 40), y); ctx.stroke(); }
  }
  ctx.fillStyle = 'rgba(200,150,80,' + (0.06 + kuat * (b.bos ? 0.16 : 0.1)) + ')';
  ctx.fillRect(lx, ly, w, h);
  // panah arah datangnya badai di tepi layar (saat tanda)
  if (b.fase === 'tanda') {
    const tx = b.arah > 0 ? lx + 30 : lx + w - 30, kedip = 0.5 + 0.5 * Math.sin(wkt * 12);
    ctx.fillStyle = 'rgba(255,240,200,' + (0.45 + kedip * 0.45) + ')';
    for (const ty of [ly + h * 0.3, ly + h * 0.7]) {
      ctx.beginPath(); ctx.moveTo(tx + b.arah * 16, ty); ctx.lineTo(tx - b.arah * 10, ty - 14); ctx.lineTo(tx - b.arah * 10, ty + 14); ctx.closePath(); ctx.fill();
    }
  }
}
