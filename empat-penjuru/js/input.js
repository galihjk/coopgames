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
// =====================================================================

const IN = [0, 1, 2, 3].map(() => ({ mx: 0, my: 0 }));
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
  if (G.mode !== 'main') return;
  if (Math.hypot(x - TOMBOL_JEDA.x, y - TOMBOL_JEDA.y) < TOMBOL_JEDA.r + 10) { jeda(); return; }
  const k = kursiTerdekat(x, y);
  if (k < 0 || JOY[k] != null) return;
  JOY[k] = e.pointerId;
  JARI.set(e.pointerId, { k, ox: x, oy: y, x, y });
  try { cv.setPointerCapture(e.pointerId); } catch (_) { /* abaikan */ }
});
cv.addEventListener('pointermove', e => {
  const j = JARI.get(e.pointerId);
  if (!j) return;
  j.x = e.clientX; j.y = e.clientY;
  // Pangkal joystick ikut tertarik bila jari melewati batas: arah baru langsung terasa.
  const dx = j.x - j.ox, dy = j.y - j.oy, d = Math.hypot(dx, dy);
  if (d > JOY_R) { j.ox = j.x - dx / d * JOY_R; j.oy = j.y - dy / d * JOY_R; }
});
function lepasJari(e) {
  const j = JARI.get(e.pointerId);
  if (!j) return;
  JARI.delete(e.pointerId);
  if (JOY[j.k] === e.pointerId) JOY[j.k] = null;
}
// pointercancel WAJIB ditangani (gestur 3 jari Android memutus semua sentuhan).
cv.addEventListener('pointerup', lepasJari);
cv.addEventListener('pointercancel', lepasJari);
function lepasSemuaJari() { JARI.clear(); JOY.fill(null); }

// ---------- keyboard (untuk uji di komputer) ----------
// P1 WASD, P2 panah, P3 IJKL, P4 numpad 8456.
const TOMBOL_KB = {
  KeyW: [0, 0, -1], KeyS: [0, 0, 1], KeyA: [0, -1, 0], KeyD: [0, 1, 0],
  ArrowUp: [1, 0, -1], ArrowDown: [1, 0, 1], ArrowLeft: [1, -1, 0], ArrowRight: [1, 1, 0],
  KeyI: [2, 0, -1], KeyK: [2, 0, 1], KeyJ: [2, -1, 0], KeyL: [2, 1, 0],
  Numpad8: [3, 0, -1], Numpad5: [3, 0, 1], Numpad4: [3, -1, 0], Numpad6: [3, 1, 0],
};
const KB = new Set();
window.addEventListener('keydown', e => {
  if (TOMBOL_KB[e.code]) { KB.add(e.code); e.preventDefault(); }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (G.mode === 'main') jeda(); else if (G.mode === 'jeda') lanjut();
  }
  if (G.mode === 'pilih') tombolPilih(e.code);
});
window.addEventListener('keyup', e => KB.delete(e.code));
window.addEventListener('blur', () => KB.clear());

// Dipanggil sekali per frame sebelum bot & pemain.
function bacaInput() {
  for (let k = 0; k < 4; k++) {
    const v = IN[k];
    v.mx = 0; v.my = 0;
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
