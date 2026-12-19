'use strict';
// =====================================================================
// input.js — kontroler → IN[slot].
//
// Logika pemain HANYA membaca IN[i] = { mx, my, skill } (vektor gerak -1..1).
// Bot menulis IN[i] seperti jempol manusia. HP sebagai kontroler (kontroler.js)
// juga mengisi IN[i].
//
// Tiap slot (= kuadran) memakai satu kontroler: G.kontrol[s] ∈ URUT_KONTROLER.
// - Layar sentuh: wilayah sentuh = kuadran sendiri + kuadran tetangga yang tidak
//   dipakai pemain sentuh lain (tetangga sebaris dulu, lalu sekolom, lalu diagonal).
//   Jari pertama di wilayah itu = joystick mengambang: seret = jalan, diam = serang.
//   KETUK 2× di wilayah sendiri = skill. Jari lain di wilayah yang sama tidak
//   menggerakkan, tapi ketukannya dihitung (skill sambil menyeret).
// - Mouse: semua kejadian mouse (pointerType 'mouse') milik pemain Mouse, di mana pun
//   kursornya; seret = jalan, klik 2× = skill. Tanpa pemain Mouse, mouse bertingkah
//   seperti satu jari layar sentuh.
// - Keyboard 1/2/3: lihat KONTROLER[kbN].tombol.
// =====================================================================

const KONTROLER = {
  sentuh: { nama: 'Layar sentuh', ikon: '👆', manusia: true, skill: '2×' },
  mouse:  { nama: 'Mouse', ikon: '🖱️', manusia: true, tunggal: true, skill: '2×' },
  hp:     { nama: 'HP', ikon: '📱', manusia: true, skill: '2×' },
  kb1:    { nama: 'Keyboard 1 · WASD + Spasi', ikon: '⌨️1', manusia: true, tunggal: true, skill: 'Spasi',
            tombol: { atas: ['KeyW'], bawah: ['KeyS'], kiri: ['KeyA'], kanan: ['KeyD'], skill: ['Space'] } },
  kb2:    { nama: 'Keyboard 2 · Panah + Enter', ikon: '⌨️2', manusia: true, tunggal: true, skill: 'Enter',
            tombol: { atas: ['ArrowUp'], bawah: ['ArrowDown'], kiri: ['ArrowLeft'], kanan: ['ArrowRight'], skill: ['Enter', 'NumpadEnter'] } },
  kb3:    { nama: 'Keyboard 3 · IJKL + O', ikon: '⌨️3', manusia: true, tunggal: true, skill: 'O',
            tombol: { atas: ['KeyI'], bawah: ['KeyK'], kiri: ['KeyJ'], kanan: ['KeyL'], skill: ['KeyO'] } },
  bot:    { nama: 'Bot', ikon: '🤖' },
  kosong: { nama: 'Kosong', ikon: '' },
};
const URUT_KONTROLER = ['sentuh', 'mouse', 'hp', 'kb1', 'kb2', 'kb3', 'bot', 'kosong'];
const slotManusia = s => !!KONTROLER[G.kontrol[s]].manusia;
const slotAktif = s => G.kontrol[s] !== 'kosong';

const IN = [0, 1, 2, 3].map(() => ({ mx: 0, my: 0, skill: false }));
const KETUK_MAKS = 260;    // ms: sentuhan sesingkat ini dihitung "ketuk"
const KETUK_JEDA = 340;    // ms: batas jarak waktu dua ketukan
const KETUK_GESER = 18;    // px: ketukan tidak boleh bergeser lebih dari ini
const KETUK = [null, null, null, null]; // ketukan terakhir per slot { t, x, y }
const MINTA_SKILL = [false, false, false, false];
const JOY_R = 48;          // jari-jari joystick (px layar)
const ZONA_MATI = 0.2;     // seretan kecil dianggap diam
const JARI = new Map();    // pointerId → { k, ox, oy, x, y, ... }
const JOY = [null, null, null, null]; // pointerId pemegang joystick tiap slot
const TOMBOL_JEDA = { x: 0, y: 20, r: 17 }; // x diisi W/2 (tengah atas)
const PEMILIK = [-1, -1, -1, -1]; // kuadran → slot pemilik sentuhan di kuadran itu
let KODE_KB = {};                 // kode tombol → [slot, aksi]

// Dipanggil setiap susunan kontroler berubah.
function segarkanSlot() {
  G.manusia = [0, 1, 2, 3].filter(slotManusia).length;
  const sentuh = s => G.kontrol[s] === 'sentuh';
  for (let q = 0; q < 4; q++) {
    if (sentuh(q)) { PEMILIK[q] = q; continue; }
    const t = [q ^ 1, q ^ 2, q ^ 3].find(sentuh);
    PEMILIK[q] = t == null ? -1 : t;
  }
  KODE_KB = {};
  for (let s = 0; s < 4; s++) {
    const tb = KONTROLER[G.kontrol[s]].tombol;
    if (!tb) continue;
    for (const aksi in tb) for (const kode of tb[aksi]) KODE_KB[kode] = [s, aksi];
  }
  lepasSemuaJari();
}

// Slot pemilik sebuah sentuhan/klik saat bermain (-1 = tidak ada).
function slotPointer(e, x, y) {
  if (L?.tester) return 0;
  if (e.pointerType === 'mouse') {
    const m = G.kontrol.indexOf('mouse');
    if (m >= 0) return m;
  }
  return PEMILIK[kuadranDi(x, y)];
}

function posisiPointer(e) {
  const kotak = bidangKanvas && cv.getBoundingClientRect();
  return [e.clientX - (kotak?.left || 0), e.clientY - (kotak?.top || 0)];
}

cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  Snd.siap();
  const [x, y] = posisiPointer(e);
  if (layarTegak()) return;
  if (G.mode === 'pilih') {
    if (Math.hypot(x - W / 2, y - TOMBOL_JEDA.y) < TOMBOL_JEDA.r + 8) { keMenu(); return; }
    ketukPilih(x, y, e); return;
  }
  if (G.mode === 'upgrade') { ketukUpgrade(x, y, e); return; }
  if (G.mode === 'cerita') { ketukCerita(x, y); return; } // siapa pun boleh lanjut
  if (G.mode === 'sinema') { if (G.sinema && G.sinema.ketuk) G.sinema.ketuk(x, y); return; } // mis. KREDIT
  if (G.mode !== 'main' || L?.tester?.jeda) return;
  if (!L?.tester && Math.hypot(x - W / 2, y - TOMBOL_JEDA.y) < TOMBOL_JEDA.r + 10) { jeda(); return; }
  const k = slotPointer(e, x, y);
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
  [j.x, j.y] = posisiPointer(e);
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
cv.addEventListener('contextmenu', e => e.preventDefault());
function lepasSemuaJari() { JARI.clear(); JOY.fill(null); KETUK.fill(null); MINTA_SKILL.fill(false); }

// ---------- keyboard ----------
const KB = new Set();
const modeKanvas = () => G.mode === 'pilih' || G.mode === 'main' || G.mode === 'upgrade' || G.mode === 'transisi' || G.mode === 'cerita' || G.mode === 'sinema';
window.addEventListener('keydown', e => {
  if (L?.tester && e.target?.closest?.('#panelTester')) return;
  if (G.mode === 'cerita') { // adegan dialog: Esc = lewati, tombol skill pemain mana pun = lanjut
    const t = KODE_KB[e.code];
    if (e.code === 'Escape') lewatiCerita();
    else if (t && t[1] === 'skill' && !e.repeat) lanjutCerita();
    if (t || e.code === 'Escape') e.preventDefault();
    return;
  }
  if (G.mode === 'sinema' && G.sinema && G.sinema.ketuk) { // KREDIT: Esc = lewati, tombol skill = ketuk
    const t = KODE_KB[e.code];
    if (e.code === 'Escape') G.sinema.lewati(); else if (t && t[1] === 'skill' && !e.repeat) G.sinema.ketuk(null, null);
    if (t || e.code === 'Escape') e.preventDefault();
    return;
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (L?.tester && e.repeat) return;
    if (G.mode === 'main') jeda(); else if (G.mode === 'jeda') lanjut();
    else if (G.mode === 'pilih' && e.code === 'Escape') keMenu();
    return;
  }
  if (!modeKanvas()) return; // menu HTML: biarkan tombol bekerja seperti biasa
  const t = KODE_KB[e.code];
  if (!t) return;
  e.preventDefault();
  KB.add(e.code);
  if (e.repeat) return;
  const [s, aksi] = t;
  if (G.mode === 'main' && aksi === 'skill') MINTA_SKILL[s] = true;
  if (G.mode === 'pilih') tombolPilih(s, aksi);
  if (G.mode === 'upgrade') tombolUpgrade(s, aksi);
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
    const tb = KONTROLER[G.kontrol[k]].tombol;
    if (tb) {
      const tahan = a => tb[a].some(c => KB.has(c)) ? 1 : 0;
      const x = tahan('kanan') - tahan('kiri'), y = tahan('bawah') - tahan('atas'), m = Math.hypot(x, y);
      if (m) { v.mx = x / m; v.my = y / m; }
    }
    if (G.kontrol[k] === 'hp') bacaHP(k, v);
  }
}

// HP Android tegak: game ini butuh layar mendatar.
const layarKasar = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;
const layarTegak = () => !L?.tester && layarKasar && H > W;
