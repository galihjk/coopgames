'use strict';
// =====================================================================
//  STIK (GAMEPAD) yang dicolok/disambung ke PC — Gamepad API browser. Rancangan pemilik (26-12-2026):
//    analog kiri = gerak · analog kanan = arah hadap/bidik · L1 = ganti senjata · R1 = minum
//    L2 = gerak defensif (tameng/guling) · R2 = gerak ofensif (tebas/panah)
//  Sama seperti kontroler lain, stik hanya mengisi IN[i]. Stik pertama = P1, kedua = P2 (mode solo: hanya P1).
//  Browser baru melihat stik setelah salah satu tombolnya ditekan.
//
//  SUSUNAN: stik Xbox/PlayStation memakai susunan "standard" (GP_STD). Stik murah/generik memberi nomor sumbu &
//  tombol yang berbeda (uji pemilik 26-12-2026: analog kanan naik-turun terbaca sebagai kiri-kanan, kiri-kanannya tak
//  terbaca), jadi ada layar ATUR STIK di menu awal (gpSetup*) yang merekam susunan tiap jenis stik ke SAVE.gpMap[id].
// =====================================================================
const GPB = { A: 0, B: 1, X: 2, Y: 3, L1: 4, R1: 5, L2: 6, R2: 7, BACK: 8, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
// susunan: sumbu {i, s} (s = tanda, agar kanan/bawah = positif); tombol {t:'b', i} atau sumbu-pemicu {t:'a', i, s, base}
const GP_STD = {
  lx: { i: 0, s: 1 }, ly: { i: 1, s: 1 }, rx: { i: 2, s: 1 }, ry: { i: 3, s: 1 },
  R2: { t: 'b', i: GPB.R2 }, L2: { t: 'b', i: GPB.L2 }, L1: { t: 'b', i: GPB.L1 }, R1: { t: 'b', i: GPB.R1 },
  A: { t: 'b', i: GPB.A }, START: { t: 'b', i: GPB.START },
};
const GP = [0, 1].map(() => ({ prev: {}, lock: null, last: { aim: null, t: -9 }, ganti: -9, ramuan: -9 }));
const gpCtrl = () => SAVE.ctrl === 'gp' || SAVE.ctrl === 'gp2';
const gpList = () => { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected); } catch (e) { return []; } };
const gpOf = i => gpList()[i] || null;
const gpMapOf = g => (SAVE.gpMap && SAVE.gpMap[g.id]) || GP_STD;
const gpAx = (g, m) => m ? (g.axes[m.i] || 0) * m.s : 0;
const gpBtn = (g, m) => !m ? false : m.t === 'b' ? !!g.buttons[m.i] && (g.buttons[m.i].pressed || g.buttons[m.i].value > .5) : ((g.axes[m.i] || 0) - m.base) * m.s > .5;
const gpRawBtn = (g, k) => !!g.buttons[k] && (g.buttons[k].pressed || g.buttons[k].value > .5);
// zona mati analog (stik bekas sering tidak tepat di tengah); di luar zona, panjang dipetakan ulang 0..1
function gpAxis(x, y, dz = .2) { const l = Math.hypot(x, y); if (l < dz) return [0, 0]; const k = Math.min(1, (l - dz) / (1 - dz)) / l; return [x * k, y * k]; }

function pollGamepad() {
  if (!gpCtrl() || GPS.on) return; // saat layar atur stik terbuka, stik hanya dibaca oleh perekam susunan
  const pads = gpList();
  for (let i = 0; i < (G.solo ? 1 : 2); i++) {
    const g = pads[i], st = GP[i]; if (!g) continue;
    const m = gpMapOf(g);
    const now = { R2: gpBtn(g, m.R2), L2: gpBtn(g, m.L2), L1: gpBtn(g, m.L1), R1: gpBtn(g, m.R1), A: gpBtn(g, m.A), START: gpBtn(g, m.START),
      LEFT: gpRawBtn(g, GPB.LEFT) || gpAx(g, m.lx) < -.6, RIGHT: gpRawBtn(g, GPB.RIGHT) || gpAx(g, m.lx) > .6 }; // pilih level: D-pad atau analog kiri
    const edge = k => now[k] && !st.prev[k];
    gpMenu(i, edge);
    if (G.mode === 'play') {
      const n = IN[i], [mx, my] = gpAxis(gpAx(g, m.lx), gpAx(g, m.ly)), [ax, ay] = gpAxis(gpAx(g, m.rx), gpAx(g, m.ry), .35);
      n.mx = mx; n.my = my;
      n.h[0] = now.R2 ? 1 : 0; n.h[1] = now.L2 ? 1 : 0;
      // tombol 3 di game: ketuk = ganti, tahan = minum. Di stik keduanya tombol terpisah → denyut singkat / panjang.
      if (edge('L1')) st.ganti = G.t;
      if (edge('R1')) st.ramuan = G.t;
      n.h[2] = G.t - st.ganti < .1 || G.t - st.ramuan < .45 ? 1 : 0;
      // arah: analog kanan bila didorong; kalau dilepas sambil menahan L2/R2, arah terkunci (sama seperti HP sebagai stik)
      const hold = n.h[0] || n.h[1];
      if (!hold) st.lock = null; else if (st.lock == null) st.lock = players[i].face;
      n.aim = ax || ay ? Math.atan2(ay, ax) : hold ? st.lock : null;
      if (hold && (ax || ay)) st.lock = n.aim; // kunci ikut bidikan terakhir, bukan arah sebelum membidik
      if (n.aim != null) { st.last.aim = n.aim; st.last.t = G.t; }
      else if (G.t - st.last.t < .2) n.aim = st.last.aim; // panah lepas di frame yang sama dengan R2 dilepas
    }
    st.prev = now;
  }
}
// navigasi menu dasar: A = OK/MULAI/LANJUT, D-pad/analog kiri ◂ ▸ = pilih level, Start = jeda/lanjut
function gpMenu(i, edge) {
  if (edge('START') && (G.mode === 'play' || G.mode === 'pause')) { togglePause(); return; }
  if (!edge('A') && !edge('LEFT') && !edge('RIGHT')) return;
  const host = i === 0;
  if (G.mode === 'menu' && host && edge('A')) { const q = MENU.querySelector('.quick:not([disabled])'); if (q && q.click) q.click(); }
  else if (G.mode === 'title' && host) {
    if (edge('LEFT')) pickLevel(-1); else if (edge('RIGHT')) pickLevel(1);
    else if (isUnlocked(G.sel)) startGame(G.sel); else Snd.fail();
  }
  else if (G.mode === 'intro' && edge('A')) introOk(i);
  else if (G.mode === 'pause' && host && edge('A')) { G.mode = 'play'; G.gestureWarn = false; }
  else if (G.mode === 'clear' && host && edge('A')) { if (G.clearT > .6 && G.fadeDir === 0) continueAfterClear(); }
  else if (G.mode === 'win' && host && edge('A')) { if (G.winT > WIN_BTN_T) G.mode = 'title'; }
}
function gpVib(i, ms) {
  const g = gpOf(i), a = g && g.vibrationActuator;
  try { if (a && a.playEffect) a.playEffect('dual-rumble', { duration: ms * 2, strongMagnitude: .6, weakMagnitude: .45 }).catch(() => { }); } catch (e) { }
}
const gpStatus = i => gpOf(i) ? 'terdeteksi' : 'tekan tombol apa saja di stik';
// stik dicabut di tengah permainan → jeda
addEventListener('gamepaddisconnected', () => { if (gpCtrl() && G.mode === 'play') togglePause(); });

// ---------- perekam susunan (layar ATUR STIK di menu awal) ----------
// Tiap langkah menunggu satu gerakan: sumbu yang bergeser jauh dari posisi diamnya, atau tombol yang baru ditekan.
// Sebelum langkah berikutnya, semua harus kembali diam (agar satu dorongan tidak terekam dua kali).
const GPS_STEPS = [
  ['lx', 'Dorong analog KIRI ke KANAN'], ['ly', 'Dorong analog KIRI ke BAWAH'],
  ['rx', 'Dorong analog KANAN ke KANAN'], ['ry', 'Dorong analog KANAN ke BAWAH'],
  ['R2', 'Tekan R2 (serang)'], ['L2', 'Tekan L2 (bertahan)'], ['L1', 'Tekan L1 (ganti senjata)'], ['R1', 'Tekan R1 (minum)'],
  ['A', 'Tekan tombol A / ✕ (OK di menu)'], ['START', 'Tekan Start (jeda)'],
];
const GPS = { on: false, pad: 0, step: 0, map: null, base: null, btn0: null, wait: false, id: '' };
function gpSetupStart(pad) {
  const g = gpOf(pad); if (!g) return false;
  Object.assign(GPS, { on: true, pad, step: 0, map: {}, base: g.axes.slice(), btn0: g.buttons.map(b => b.pressed || b.value > .5), wait: true, id: g.id });
  return true;
}
const gpSetupStop = () => { GPS.on = false; };
// dipanggil berkala oleh menu; mengembalikan true bila keadaan berubah (perlu digambar ulang)
function gpSetupPoll() {
  if (!GPS.on) return false;
  const g = gpOf(GPS.pad); if (!g) return false;
  const moved = g.axes.map((v, k) => v - (GPS.base[k] || 0)), pressedNow = g.buttons.map(b => b.pressed || b.value > .5);
  if (GPS.wait) { // tunggu semua kembali diam
    if (moved.every(d => Math.abs(d) < .3) && pressedNow.every((p, k) => !p || GPS.btn0[k])) GPS.wait = false;
    return false;
  }
  const [key] = GPS_STEPS[GPS.step], stick = key.length === 2 && /^[lr][xy]$/.test(key);
  const usedAx = new Set(['lx', 'ly', 'rx', 'ry'].map(k => GPS.map[k] && GPS.map[k].i).filter(v => v != null));
  let bind = null;
  const k = moved.reduce((b, d, i) => Math.abs(d) > Math.abs(moved[b] || 0) ? i : b, 0);
  if (stick) { if (Math.abs(moved[k]) > .6) bind = { i: k, s: Math.sign(moved[k]) }; }
  else {
    const b = pressedNow.findIndex((p, i) => p && !GPS.btn0[i]);
    if (b >= 0) bind = { t: 'b', i: b };
    else if (Math.abs(moved[k]) > .6 && !usedAx.has(k)) bind = { t: 'a', i: k, s: Math.sign(moved[k]), base: GPS.base[k] || 0 }; // pemicu analog
  }
  if (!bind) return false;
  GPS.map[key] = bind; GPS.step++; GPS.wait = true; Snd.swap();
  if (GPS.step >= GPS_STEPS.length) { // selesai: simpan untuk jenis stik ini
    SAVE.gpMap = SAVE.gpMap || {}; SAVE.gpMap[GPS.id] = GPS.map; saveGame(); GPS.on = false;
  }
  return true;
}
function gpSetupSkip() { // lewati langkah: pakai susunan standard untuk tombol itu
  if (!GPS.on) return;
  const [key] = GPS_STEPS[GPS.step]; GPS.map[key] = GP_STD[key]; GPS.step++; GPS.wait = true;
  if (GPS.step >= GPS_STEPS.length) { SAVE.gpMap = SAVE.gpMap || {}; SAVE.gpMap[GPS.id] = GPS.map; saveGame(); GPS.on = false; }
}
