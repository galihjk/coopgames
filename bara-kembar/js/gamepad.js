'use strict';
// =====================================================================
//  STIK (GAMEPAD) yang dicolok/disambung ke PC — Gamepad API browser. Rancangan pemilik (26-12-2026):
//    analog kiri = gerak · analog kanan = arah hadap/bidik · L1 = ganti senjata · R1 = minum
//    L2 = gerak defensif (tameng/guling) · R2 = gerak ofensif (tebas/panah)
//  Sama seperti kontroler lain, stik hanya mengisi IN[i]. Stik pertama = P1, kedua = P2 (mode solo: hanya P1).
//  Indeks tombol mengikuti susunan "standard" (Xbox/PlayStation); stik murah bersusunan lain bisa tertukar.
//  Browser baru melihat stik setelah salah satu tombolnya ditekan.
// =====================================================================
const GPB = { A: 0, B: 1, X: 2, Y: 3, L1: 4, R1: 5, L2: 6, R2: 7, BACK: 8, START: 9, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 };
const GP = [0, 1].map(() => ({ prev: [], lock: null, last: { aim: null, t: -9 }, ganti: -9, ramuan: -9 }));
const gpCtrl = () => SAVE.ctrl === 'gp' || SAVE.ctrl === 'gp2';
const gpList = () => { try { return [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter(g => g && g.connected); } catch (e) { return []; } };
const gpOf = i => gpList()[i] || null;
// zona mati analog (stik bekas sering tidak tepat di tengah); di luar zona, panjang dipetakan ulang 0..1
function gpAxis(x, y, dz = .2) { const l = Math.hypot(x, y); if (l < dz) return [0, 0]; const k = Math.min(1, (l - dz) / (1 - dz)) / l; return [x * k, y * k]; }

function pollGamepad() {
  if (!gpCtrl()) return;
  const pads = gpList();
  for (let i = 0; i < (G.solo ? 1 : 2); i++) {
    const g = pads[i], st = GP[i]; if (!g) continue;
    const down = k => { const b = g.buttons[k]; return !!b && (b.pressed || b.value > .5); };
    const edge = k => down(k) && !st.prev[k];
    gpMenu(i, edge);
    if (G.mode === 'play') {
      const n = IN[i], [mx, my] = gpAxis(g.axes[0] || 0, g.axes[1] || 0), [ax, ay] = gpAxis(g.axes[2] || 0, g.axes[3] || 0, .35);
      n.mx = mx; n.my = my;
      n.h[0] = down(GPB.R2) ? 1 : 0; n.h[1] = down(GPB.L2) ? 1 : 0;
      // tombol 3 di game: ketuk = ganti, tahan = minum. Di stik keduanya tombol terpisah → denyut singkat / panjang.
      if (edge(GPB.L1)) st.ganti = G.t;
      if (edge(GPB.R1)) st.ramuan = G.t;
      n.h[2] = G.t - st.ganti < .1 || G.t - st.ramuan < .45 ? 1 : 0;
      // arah: analog kanan bila didorong; kalau dilepas sambil menahan L2/R2, arah terkunci (sama seperti HP sebagai stik)
      const hold = n.h[0] || n.h[1];
      if (!hold) st.lock = null; else if (st.lock == null) st.lock = players[i].face;
      n.aim = ax || ay ? Math.atan2(ay, ax) : hold ? st.lock : null;
      if (hold && (ax || ay)) st.lock = n.aim; // kunci ikut bidikan terakhir, bukan arah sebelum membidik
      if (n.aim != null) { st.last.aim = n.aim; st.last.t = G.t; }
      else if (G.t - st.last.t < .2) n.aim = st.last.aim; // panah lepas di frame yang sama dengan R2 dilepas
    }
    st.prev = g.buttons.map(b => b.pressed || b.value > .5);
  }
}
// navigasi menu dasar: A = OK/MULAI/LANJUT, D-pad ◂ ▸ = pilih level, Start = jeda/lanjut
function gpMenu(i, edge) {
  if (edge(GPB.START) && (G.mode === 'play' || G.mode === 'pause')) { togglePause(); return; }
  if (!edge(GPB.A) && !edge(GPB.LEFT) && !edge(GPB.RIGHT)) return;
  const host = i === 0;
  if (G.mode === 'menu' && host && edge(GPB.A)) { const q = MENU.querySelector('.quick:not([disabled])'); if (q) q.click(); }
  else if (G.mode === 'title' && host) {
    if (edge(GPB.LEFT)) pickLevel(-1); else if (edge(GPB.RIGHT)) pickLevel(1);
    else if (isUnlocked(G.sel)) startGame(G.sel); else Snd.fail();
  }
  else if (G.mode === 'intro' && edge(GPB.A)) introOk(i);
  else if (G.mode === 'pause' && host && edge(GPB.A)) { G.mode = 'play'; G.gestureWarn = false; }
  else if (G.mode === 'clear' && host && edge(GPB.A)) { if (G.clearT > .6 && G.fadeDir === 0) continueAfterClear(); }
  else if (G.mode === 'win' && host && edge(GPB.A)) { if (G.winT > WIN_BTN_T) G.mode = 'title'; }
}
function gpVib(i, ms) {
  const g = gpOf(i), a = g && g.vibrationActuator;
  try { if (a && a.playEffect) a.playEffect('dual-rumble', { duration: ms * 2, strongMagnitude: .6, weakMagnitude: .45 }).catch(() => { }); } catch (e) { }
}
const gpStatus = i => gpOf(i) ? 'terdeteksi' : 'tekan tombol apa saja di stik';
// stik dicabut di tengah permainan → jeda
addEventListener('gamepaddisconnected', () => { if (gpCtrl() && G.mode === 'play') togglePause(); });
