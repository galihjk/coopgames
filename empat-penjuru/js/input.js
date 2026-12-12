'use strict';
// =====================================================================
// input.js — sentuhan & keyboard → IN[slot].
//
// Logika pemain HANYA membaca IN[i] = { mx, my } (vektor gerak -1..1).
// Bot menulis IN[i] seperti jempol manusia. Kontroler baru (mis. HP sebagai
// stik lewat ../pad/) cukup mengisi IN[i] juga.
//
// Sentuh: layar dibagi ke kursi manusia yang aktif (sisi terdekat).
// Jari pertama yang menempel di wilayah sebuah kursi menjadi joystick
// mengambang milik pemain itu: seret = jalan, diam/lepas = menyerang.
// KETUK 2× di wilayah sendiri = skill (IN[i].skill, dibaca sekali lalu dihapus).
// Jari lain di wilayah yang sama tidak menggerakkan, tapi ketukannya tetap
// dihitung, jadi skill bisa dipakai sambil tetap menyeret.
// =====================================================================

const IN = [0, 1, 2, 3].map(() => ({ mx: 0, my: 0, skill: false }));
const KETUK_MAKS = 260;    // ms: sentuhan sesingkat ini dihitung "ketuk"
const KETUK_JEDA = 340;    // ms: batas jarak waktu dua ketukan
const KETUK_GESER = 18;    // px: ketukan tidak boleh bergeser lebih dari ini
const KETUK = [null, null, null, null]; // ketukan terakhir per kursi { t, x, y }
const MINTA_SKILL = [false, false, false, false];
const JOY_R = 48;          // jari-jari joystick (px layar)
const ZONA_MATI = 0.2;     // seretan kecil dianggap diam
const JARI = new Map();    // pointerId → { k, ox, oy, x, y }
const JOY = [null, null, null, null]; // pointerId pemegang joystick tiap kursi
const TOMBOL_JEDA = { x: 26, y: 26, r: 20 };

function kursiTerdekat(x, y) {
  let terbaik = -1, bd = 1e9;
  for (let k = 0; k < G.manusia; k++) {
    const d = KURSI[k].jauh(x, y);
    if (d < bd) { bd = d; terbaik = k; }
  }
  return terbaik;
}

cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  Snd.siap();
  const x = e.clientX, y = e.clientY;
  if (G.mode === 'pilih') { ketukPilih(x, y); return; }
  if (G.mode === 'upgrade') { ketukUpgrade(x, y); return; }
  if (G.mode !== 'main') return;
  if (Math.hypot(x - TOMBOL_JEDA.x, y - TOMBOL_JEDA.y) < TOMBOL_JEDA.r + 10) { jeda(); return; }
  const k = kursiTerdekat(x, y);
  if (k < 0) return;
  const kini = performance.now(), kt = KETUK[k];
  if (kt && kini - kt.t < KETUK_JEDA && Math.hypot(x - kt.x, y - kt.y) < 60) { MINTA_SKILL[k] = true; KETUK[k] = null; }
  const j = { k, ox: x, oy: y, x, y, t0: kini, sx: x, sy: y, geser: 0, joy: JOY[k] == null };
  if (j.joy) JOY[k] = e.pointerId;
  JARI.set(e.pointerId, j);
  try { cv.setPointerCapture(e.pointerId); } catch (_) { /* abaikan */ }
});
cv.addEventListener('pointermove', e => {
  const j = JARI.get(e.pointerId);
  if (!j) return;
  j.x = e.clientX; j.y = e.clientY;
  j.geser = Math.max(j.geser, Math.hypot(j.x - j.sx, j.y - j.sy));
  // Pangkal joystick ikut tertarik bila jari melewati batas: arah baru langsung terasa.
  const dx = j.x - j.ox, dy = j.y - j.oy, d = Math.hypot(dx, dy);
  if (d > JOY_R) { j.ox = j.x - dx / d * JOY_R; j.oy = j.y - dy / d * JOY_R; }
});
function lepasJari(e) {
  const j = JARI.get(e.pointerId);
  if (!j) return;
  JARI.delete(e.pointerId);
  if (JOY[j.k] === e.pointerId) JOY[j.k] = null;
  const kini = performance.now();
  if (e.type === 'pointerup' && kini - j.t0 < KETUK_MAKS && j.geser < KETUK_GESER) KETUK[j.k] = { t: kini, x: j.sx, y: j.sy };
}
// pointercancel WAJIB ditangani (gestur 3 jari Android memutus semua sentuhan).
cv.addEventListener('pointerup', lepasJari);
cv.addEventListener('pointercancel', lepasJari);
function lepasSemuaJari() { JARI.clear(); JOY.fill(null); KETUK.fill(null); MINTA_SKILL.fill(false); }

// ---------- keyboard (untuk uji di komputer) ----------
// P1 WASD, P2 panah, P3 IJKL, P4 numpad 8456.
const TOMBOL_KB = {
  KeyW: [0, 0, -1], KeyS: [0, 0, 1], KeyA: [0, -1, 0], KeyD: [0, 1, 0],
  ArrowUp: [1, 0, -1], ArrowDown: [1, 0, 1], ArrowLeft: [1, -1, 0], ArrowRight: [1, 1, 0],
  KeyI: [2, 0, -1], KeyK: [2, 0, 1], KeyJ: [2, -1, 0], KeyL: [2, 1, 0],
  Numpad8: [3, 0, -1], Numpad5: [3, 0, 1], Numpad4: [3, -1, 0], Numpad6: [3, 1, 0],
};
// Skill: P1 E, P2 Shift kanan, P3 O, P4 numpad 0.
const TOMBOL_SKILL = { KeyE: 0, ShiftRight: 1, KeyO: 2, Numpad0: 3 };
const KB = new Set();
window.addEventListener('keydown', e => {
  if (TOMBOL_KB[e.code]) { KB.add(e.code); e.preventDefault(); }
  if (TOMBOL_SKILL[e.code] != null && !e.repeat) MINTA_SKILL[TOMBOL_SKILL[e.code]] = true;
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (G.mode === 'main') jeda(); else if (G.mode === 'jeda') lanjut();
  }
  if (G.mode === 'pilih') tombolPilih(e.code);
  if (G.mode === 'upgrade') tombolUpgrade(e.code);
});
window.addEventListener('keyup', e => KB.delete(e.code));
window.addEventListener('blur', () => KB.clear());

// Dipanggil sekali per frame sebelum bot & pemain.
function bacaInput() {
  for (let k = 0; k < 4; k++) {
    const v = IN[k];
    v.mx = 0; v.my = 0;
    v.skill = MINTA_SKILL[k]; MINTA_SKILL[k] = false;
    const j = JOY[k] != null ? JARI.get(JOY[k]) : null;
    if (j) {
      const dx = (j.x - j.ox) / JOY_R, dy = (j.y - j.oy) / JOY_R, m = Math.hypot(dx, dy);
      if (m > ZONA_MATI) {
        const s = Math.min(1, (m - ZONA_MATI) / (1 - ZONA_MATI) * 1.25) / m;
        v.mx = dx * s; v.my = dy * s;
      }
    }
  }
  const kb = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (const c of KB) { const t = TOMBOL_KB[c]; kb[t[0]][0] += t[1]; kb[t[0]][1] += t[2]; }
  for (let k = 0; k < 4; k++) {
    const m = Math.hypot(kb[k][0], kb[k][1]);
    if (m) { IN[k].mx = kb[k][0] / m; IN[k].my = kb[k][1] / m; }
  }
}
