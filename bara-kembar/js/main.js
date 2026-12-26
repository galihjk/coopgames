'use strict';
// =====================================================================
//  UPDATE
// =====================================================================
function update(dt) {
  if (G.mode === 'play') {
    L.stats.t += dt; REC().time[L.idx] = (REC().time[L.idx] || 0) + dt;
    G.saveT = (G.saveT || 0) + dt; if (G.saveT > 15) { G.saveT = 0; saveGame(); } // simpan waktu bermain berkala
  }
  L.fieldT -= dt; if (L.fieldT <= 0) { computeFields(); L.fieldT = .3; }
  if (G.solo) botUpdate(players[1], players[0], dt); // bot mengisi IN[1] sebelum pemain diproses
  for (const p of players) updatePlayer(p, dt);
  for (const e of L.enemies) updateEnemy(e, dt);
  L.enemies = L.enemies.filter(e => !e.dead || e.deadT < 1.5);
  separate();
  updateProj(dt);
  updateParticles(dt);
  updateFlow(dt);
  if (L.bossState === 'active') { // intensitas musik: 1 normal, 2 bos fase dua, 3 naga fase tiga
    const bs = aliveBosses(); Snd.musicLevel(bs.some(b => b.phase >= 3) ? 3 : bs.some(b => b.p2 || b.phase >= 2) ? 2 : 1);
  }
  if (G.mode === 'over') { G.overT += dt; if (G.overT > 3.6) respawnAll(); }
}
// Mode solo: pusat kamera = P1 (bot yang berlari/berguling tidak lagi menggeser layar); bot hanya memengaruhi zoom
// supaya tetap terbingkai saat dekat (kalau jauh, ada panah penunjuk). Mode 2 pemain: bingkai keduanya.
const SOLO_NEAR = 480;
// HP tegak (sentuh): sisi bawah layar tertutup joystick/tombol/jempol, jadi P1 digeser ke tengah area yang terlihat.
// Sisi bawah HP = x logis kecil (lihat baseT), maka kamera digeser ke −x.
const TOUCH_LIFT = 125; // ≈ setengah tinggi area HUD+tombol (±250 U dari bawah)
function updateCam(dt) {
  let list = players.filter(p => !p.dead); if (!list.length) list = players;
  const p0 = players[0], soloFocus = G.solo && p0.alive;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, tx, ty;
  if (soloFocus) {
    tx = p0.x; ty = p0.y;
    const b = players[1], near = b.alive && dist(p0, b) <= SOLO_NEAR;
    const hx = near ? Math.abs(b.x - p0.x) : 0, hy = near ? Math.abs(b.y - p0.y) : 0; // bingkai simetris di sekitar P1
    x0 = p0.x - hx; x1 = p0.x + hx; y0 = p0.y - hy; y1 = p0.y + hy;
  } else {
    for (const p of list) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    tx = (x0 + x1) / 2; ty = (y0 + y1) / 2;
  }
  for (const b of L.bossState === 'active' ? aliveBosses() : []) { tx = lerp(tx, b.x, .18 / aliveBosses().length); ty = lerp(ty, b.y, .18 / aliveBosses().length); }
  const tz = clamp(Math.min(W * .6 / (x1 - x0 + 170), H * .8 / (y1 - y0 + 150)), ZMIN / (bossFight() && !G.solo ? BOSS_SLACK : 1), ZMAX);
  if (soloFocus && portrait && !sharedScreen()) tx -= TOUCH_LIFT * U / Math.max(cam.z, .01);
  const k = 1 - Math.pow(.02, dt);
  cam.x = lerp(cam.x, tx, k); cam.y = lerp(cam.y, ty, k); cam.z = lerp(cam.z, tz, 1 - Math.pow(.1, dt));
}

// kunci tegak di kedua mode: P1 di sisi bawah HP, P2 di sisi atas (solo: HP dipegang tegak)
function lockOrientation() {
  const o = touchLand() ? 'landscape' : 'portrait'; // HP mendatar (konsol genggam) / HP tegak & HP di meja
  try { screen.orientation && screen.orientation.lock && screen.orientation.lock(o).catch(() => { }); } catch (e) { }
}
function tryFullscreen() {
  try {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen({ navigationUI: 'hide' }).then(lockOrientation).catch(() => { });
    else lockOrientation();
  } catch (e) { }
}
function startGame(idx) {
  Snd.init(); if (!sharedScreen()) tryFullscreen(); // layar komputer: tanpa layar penuh paksa & kunci arah
  players[0].weapon = 'sword'; players[1].weapon = 'bow';
  resetBot();
  for (const n of IN) { n.tb = [0, 0, 0]; n.joy = null; n.pv = [1, 1, 1]; n.buf = [-1, -1, -1]; }
  ptrs.clear();
  G.banners = []; G.fx = []; G.slowT = 0;
  loadLevel(idx); G.mode = 'play'; G.fade = 1; G.fadeDir = -1;
  levelIntro();
  // layar "Cara main" sekali per browser dibuka (tidak disimpan), sebelum level berjalan
  if (!G.introSeen[SAVE.ctrl]) { G.mode = 'intro'; G.introOk = [false, G.solo]; }
}

// =====================================================================
//  LOOP
// =====================================================================
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  try { step(now); } catch (err) { console.error(err); }
}
function step(now) {
  let dt = Math.min(.05, (now - last) / 1000); last = now; G.t += dt;
  pollInput();
  Snd.musicTick(); // jadwal musik ikut jam audio, bukan dt game (tetap stabil saat hit-stop/gerak lambat)
  if (G.mode === 'play' || G.mode === 'over') {
    let ran = false;
    if (G.hitStop > 0) G.hitStop -= dt;
    else {
      if (G.slowT > 0) G.slowT -= dt;
      update(dt * (G.slowT > 0 ? .3 : 1)); ran = true;
    }
    updateCam(dt);
    G.shake = Math.max(0, G.shake - dt * 30);
    for (const b of G.banners) b.t += dt;
    G.banners = G.banners.filter(b => b.t < b.dur);
    if (ran) endInput();
  } else endInput();
  // fade
  if (G.fadeDir === 1) { G.fade += dt * 1.8; if (G.fade >= 1) { G.fade = 1; G.fadeDir = -1; const cb = G.fadeCb; G.fadeCb = null; cb && cb(); } }
  else if (G.fadeDir === -1) { G.fade -= dt * 1.4; if (G.fade <= 0) { G.fade = 0; G.fadeDir = 0; } }
  render();
}
addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'play') togglePause(); });
resize();
requestAnimationFrame(frame);
