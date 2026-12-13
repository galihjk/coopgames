'use strict';
// =====================================================================
// rintangan.js — isi peta yang hidup (RENCANA §8 langkah 5):
//   sarang tawon ('h') : musuh diam (MUSUH.sarang) yang lahir saat zonanya aktif dan melahirkan tawon
//                        sampai dihancurkan. Gelombang berikutnya baru datang setelah sarangnya hancur.
//   embusan angin      : LEVEL.angin = { zona: k }. Selama zona k aktif: tenang → tanda (daun mulai
//                        berhembus) → tiup (mendorong ke samping). Berlindung = ada pohon/penghalang
//                        di sisi datangnya angin, dekat badan.
//   semak buah ('b')   : disentuh pemain yang terluka → pulih, lalu tumbuh lagi.
// =====================================================================

const SARANG_JEDA = 4.5;          // dtk antar-kelahiran tawon
const ANGIN = { tenang: 3.4, tanda: 1.3, tiup: 2.0, kuat: 78, lindung: 2.2 * T };
const BUAH = { pulih: 0.35, tumbuh: 28 };

// dipanggil muatLevel: kumpulkan sarang & buah dari peta
function siapkanRintangan() {
  L.sarang = []; L.buah = []; L.angin = null;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const c = L.peta[y][x];
    if (c !== 'h' && c !== 'b') continue;
    const p = { x: (x + 0.5) * T, y: (y + 0.5) * T };
    if (c === 'b') { L.buah.push({ ...p, siap: true, t: 0 }); continue; }
    p.k = L.zona.findIndex(z => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h);
    L.sarang.push(p);
  }
  if (L.def.angin) L.angin = { k: L.def.angin.zona, fase: 'tenang', t: 0, arah: 1, tips: false };
}

// dipanggil panggilGelombang saat gelombang pertama zona k
function lahirkanSarang(k) {
  for (const s of L.sarang) if (s.k === k) {
    const e = buatMusuh('sarang', s.x, s.y, L.pengaliNyawa);
    e.lahirT = 1.5; e.anak = [];
    musuh.push(e);
  }
}
TIAP.sarang = function (e, dt) {
  e.lahirT -= dt; e.denyut = Math.max(0, (e.denyut || 0) - dt);
  e.anak = e.anak.filter(a => a.hidup);
  const batas = Math.max(1, Math.round(2 * L.pengaliJumlah));
  if (e.lahirT > 0 || e.anak.length >= batas) return;
  e.lahirT = SARANG_JEDA * KES().siap;
  const s = Math.random() * TAU, a = buatMusuh('tawon', e.x + Math.cos(s) * 18, e.y + Math.sin(s) * 18, L.pengaliNyawa);
  a.muncul = 0.4;
  e.anak.push(a); musuh.push(a);
  e.denyut = 0.35;
};

function updateRintangan(dt) {
  updateAngin(dt);
  for (const b of L.buah) {
    if (!b.siap) { b.t -= dt; if (b.t <= 0) b.siap = true; continue; }
    for (const p of tim) {
      if (p.tumbang || p.hp >= p.hpMax || jarak(p, b) > p.r + 16) continue;
      const n = Math.round(Math.min(p.hpMax * BUAH.pulih, p.hpMax - p.hp));
      p.hp += n; b.siap = false; b.t = BUAH.tumbuh;
      tambahTeks(p.x, p.y - 22, '+' + n, '#2fae55');
      for (let i = 0; i < 8; i++) partikel.push({ x: b.x, y: b.y - 6, vx: rnd(-60, 60), vy: rnd(-90, -20), g: 160, t: 0, tMax: rnd(0.4, 0.7), uk: 3, warna: '#e8384f' });
      Snd.main('ambil');
      break;
    }
  }
}

// ---------- angin ----------
function anginAktif() { return !!L.angin && !!L.zona[L.angin.k] && L.zona[L.angin.k].status === 'aktif'; }
// terlindung bila ada penghalang di sisi datangnya angin, sebaris dengan badan, dalam ANGIN.lindung
function terlindung(o, arah) {
  for (let s = o.r; s <= ANGIN.lindung; s += 6) {
    const x = o.x - arah * s;
    if (padat(Math.floor(x / T), Math.floor(o.y / T))) return true;
  }
  return false;
}
function updateAngin(dt) {
  const a = L.angin;
  if (!a) return;
  if (!anginAktif()) { a.fase = 'tenang'; a.t = 0; return; }
  a.t += dt;
  if (a.fase === 'tenang' && a.t >= ANGIN.tenang) {
    a.fase = 'tanda'; a.t = 0; a.arah = Math.random() < 0.5 ? -1 : 1;
    if (!a.tips) { a.tips = true; pasangBanner('Angin! Berlindung di balik pohon', 2.2); }
  } else if (a.fase === 'tanda' && a.t >= ANGIN.tanda) {
    a.fase = 'tiup'; a.t = 0; Snd.main('angin');
  } else if (a.fase === 'tiup') {
    if (a.t >= ANGIN.tiup) { a.fase = 'tenang'; a.t = 0; return; }
    const z = L.zona[a.k];
    const kuat = ANGIN.kuat * Math.min(1, a.t / 0.3); // naik cepat di awal
    for (const p of tim) if (!p.tumbang && didalamKotak(p, z) && !terlindung(p, a.arah)) gerakkan(p, a.arah * kuat * dt, 0);
    for (const e of musuh) if (e.hidup && e.muncul <= 0 && !e.d.bos && !e.d.tetap && didalamKotak(e, z) && !terlindung(e, a.arah))
      gerakkan(e, a.arah * kuat * 0.7 * dt, 0);
  }
}
const didalamKotak = (o, z) => o.x > z.x * T && o.x < (z.x + z.w) * T && o.y > z.y * T && o.y < (z.y + z.h) * T;

// garis-garis angin & daun beterbangan di atas zona (lapisan atas)
function gambarAngin(wkt) {
  const a = L.angin;
  if (!a || a.fase === 'tenang' || !anginAktif()) return;
  const z = L.zona[a.k], x0 = z.x * T, y0 = z.y * T, w = z.w * T, h = z.h * T;
  const kuat = a.fase === 'tiup' ? 1 : a.t / ANGIN.tanda * 0.45;
  const n = Math.round(14 + 26 * kuat), laju = a.fase === 'tiup' ? 520 : 200;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  for (let i = 0; i < n; i++) {
    const ac = (i * 97.13) % 1, by = y0 + ((i * 0.618) % 1) * h;
    const px = ((ac * w + wkt * laju * (0.7 + ac * 0.6)) % (w + 120)) - 60;
    const x = a.arah > 0 ? x0 + px : x0 + w - px, y = by + Math.sin(wkt * 3 + i) * 8;
    if (i % 3 === 0) { // daun gugur
      ctx.save(); ctx.translate(x, y); ctx.rotate(wkt * 7 + i);
      ctx.fillStyle = ['#e0782f', '#e3b23a', '#cf4f2f'][((i / 3) | 0) % 3];
      ctx.beginPath(); ctx.ellipse(0, 0, 5, 2.6, 0, 0, TAU); ctx.fill(); ctx.restore();
    } else { // garis angin
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.18 + kuat * 0.3) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - a.arah * (20 + kuat * 36), y); ctx.stroke();
    }
  }
  ctx.restore();
  // panah besar di tepi zona tempat angin datang (saat tanda)
  if (a.fase === 'tanda') {
    const tx = a.arah > 0 ? x0 + 26 : x0 + w - 26, kedip = 0.5 + 0.5 * Math.sin(wkt * 12);
    ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + kedip * 0.4) + ')';
    for (const ty of [y0 + h * 0.3, y0 + h * 0.7]) {
      ctx.beginPath(); ctx.moveTo(tx + a.arah * 14, ty); ctx.lineTo(tx - a.arah * 8, ty - 12); ctx.lineTo(tx - a.arah * 8, ty + 12); ctx.closePath(); ctx.fill();
    }
  }
}

// ---------- gambar sarang tidur & semak buah (lapisan tanah) ----------
function gambarSarangTidur(wkt) {
  for (const s of L.sarang) {
    const z = L.zona[s.k];
    if (z && z.status === 'tunggu') { ctx.save(); ctx.translate(s.x, s.y); GAMBAR_MUSUH.sarang({ animT: 0, denyut: 0, tidur: true }, wkt, 0); ctx.restore(); }
  }
}
function gambarBuah(wkt) {
  for (const b of L.buah) {
    ctx.fillStyle = 'rgba(30,60,20,0.25)';
    ctx.beginPath(); ctx.ellipse(b.x, b.y + 10, 15, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3f8f3a';
    for (const [dx, dy, r] of [[-7, 2, 9], [7, 2, 9], [0, -5, 10]]) { ctx.beginPath(); ctx.arc(b.x + dx, b.y + dy, r, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#58ad4c';
    ctx.beginPath(); ctx.arc(b.x - 3, b.y - 8, 5, 0, TAU); ctx.fill();
    if (!b.siap) continue;
    const goyang = Math.sin(wkt * 3 + b.x) * 0.8;
    for (const [dx, dy] of [[-7, 0], [5, -6], [6, 4], [-1, -11], [-3, 6]]) {
      ctx.fillStyle = '#e8384f'; ctx.beginPath(); ctx.arc(b.x + dx + goyang, b.y + dy, 3.4, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(b.x + dx + goyang - 1, b.y + dy - 1.2, 1, 0, TAU); ctx.fill();
    }
  }
}
