'use strict';
// =====================================================================
// suara.js — bunyi sintetis WebAudio (tanpa file). Snd.main('nama').
// =====================================================================

const Snd = (() => {
  let ac = null, master = null, derau = null;
  function siap() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain();
        master.gain.value = 0.35;
        master.connect(ac.destination);
        derau = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
        const d = derau.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') ac.resume();
  }
  function nada(f, dur, tipe, vol, geser, t0) {
    const t = ac.currentTime + (t0 || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (geser) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * geser), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function desis(dur, vol, frek, t0) {
    const t = ac.currentTime + (t0 || 0);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = derau; s.loop = true;
    f.type = 'bandpass'; f.frequency.value = frek; f.Q.value = 1.2;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t); s.stop(t + dur + 0.02);
  }
  const B = {
    tebas()   { desis(0.12, 0.25, 2600); },
    panah()   { nada(950, 0.08, 'triangle', 0.1, 0.5); },
    api()     { desis(0.25, 0.15, 700); nada(260, 0.2, 'sawtooth', 0.04, 0.5); },
    sinar()   { nada(1200, 0.1, 'sine', 0.07, 1.5); },
    ledak()   { desis(0.3, 0.22, 500); },
    pulih()   { nada(660, 0.15, 'sine', 0.08); nada(990, 0.2, 'sine', 0.06, 1, 0.08); },
    kena()    { nada(320, 0.06, 'square', 0.05, 0.6); },
    pop()     { nada(520, 0.08, 'triangle', 0.12, 1.6); nada(780, 0.1, 'triangle', 0.1, 1.4, 0.06); },
    sakit()   { nada(200, 0.18, 'sawtooth', 0.1, 0.5); },
    tumbang() { nada(400, 0.5, 'triangle', 0.12, 0.4); },
    bangkit() { [523, 659, 784].forEach((f, i) => nada(f, 0.18, 'triangle', 0.1, 1, i * 0.08)); },
    ambil()   { nada(880, 0.1, 'sine', 0.12, 1.5); },
    dentum()  { nada(90, 0.45, 'sine', 0.45, 0.4); desis(0.3, 0.2, 300); },
    lempar()  { desis(0.2, 0.12, 400); },
    sembur()  { desis(0.15, 0.1, 1200); },
    tanda()   { nada(440, 0.15, 'square', 0.05); nada(660, 0.22, 'square', 0.05, 1, 0.12); },
    buka()    { [392, 523].forEach((f, i) => nada(f, 0.2, 'triangle', 0.1, 1, i * 0.1)); },
    putar()   { desis(0.3, 0.3, 1800); nada(300, 0.25, 'triangle', 0.08, 2); },
    hujan()   { for (let i = 0; i < 4; i++) nada(900 + i * 80, 0.07, 'triangle', 0.07, 0.5, i * 0.04); },
    meteor()  { nada(700, 0.5, 'sine', 0.08, 0.3); },
    pilih()   { nada(700, 0.08, 'triangle', 0.1, 1.3); },
    angin()   { desis(1.9, 0.14, 450); desis(1.6, 0.08, 1100, 0.15); },
    menang()  { [523, 659, 784, 1047].forEach((f, i) => nada(f, 0.35, 'triangle', 0.14, 1, i * 0.14)); },
  };
  const terakhir = {};
  function main(n) {
    if (!ac || !B[n]) return;
    const kini = performance.now();
    if (terakhir[n] && kini - terakhir[n] < 45) return; // cegah bunyi menumpuk
    terakhir[n] = kini;
    try { B[n](); } catch (e) { /* abaikan */ }
  }
  return { siap, main };
})();
