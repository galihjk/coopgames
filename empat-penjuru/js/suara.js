'use strict';
// =====================================================================
// suara.js — bunyi sintetis WebAudio (tanpa file).
//   Snd.main('nama')        : efek bunyi.
//   Snd.musik(nama, redam)  : lagu latar (null = diam). Dipanggil tiap frame oleh pilihMusik() (main.js);
//                             nama sama = tidak berbuat apa-apa. Ganti lagu = memudar silang.
//   Snd.atur(musik, efek)   : nyala/mati musik & efek (tombol di menu & jeda).
// Musik = sequencer 16 langkah per birama, dijadwalkan ±0,25 dtk di depan (setInterval), jadi tetap rapi
// walau frame game tersendat. Lagu ditulis sebagai akor + melodi teks (lihat LAGU di bawah).
// =====================================================================

const Snd = (() => {
  let ac = null, master = null, gEfek = null, gMusik = null, derau = null;
  let musikNyala = true, efekNyala = true;
  function siap() {
    if (!ac) {
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        master = ac.createGain();
        master.gain.value = 0.35;
        master.connect(ac.destination);
        gEfek = ac.createGain(); gEfek.gain.value = efekNyala ? 1 : 0; gEfek.connect(master);
        gMusik = ac.createGain(); gMusik.gain.value = 0.55; gMusik.connect(master);
        derau = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
        const d = derau.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        setInterval(jadwalMusik, 60);
      } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') ac.resume();
  }
  // ---------- efek ----------
  function nada(f, dur, tipe, vol, geser, t0) {
    const t = ac.currentTime + (t0 || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (geser) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * geser), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(gEfek);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function desis(dur, vol, frek, t0) {
    const t = ac.currentTime + (t0 || 0);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = derau; s.loop = true;
    f.type = 'bandpass'; f.frequency.value = frek; f.Q.value = 1.2;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(gEfek);
    s.start(t); s.stop(t + dur + 0.02);
  }
  const B = {
    tebas()   { desis(0.12, 0.25, 2600); },
    panah()   { nada(950, 0.08, 'triangle', 0.1, 0.5); },
    api()     { desis(0.25, 0.15, 700); nada(260, 0.2, 'sawtooth', 0.04, 0.5); },
    sinar()   { nada(1200, 0.1, 'sine', 0.07, 1.5); },
    ledak()   { desis(0.3, 0.22, 500); },
    pulih()   { nada(660, 0.15, 'sine', 0.08); nada(990, 0.2, 'sine', 0.06, 1, 0.08); },
    // --- Tanda bangkit & transformasi upgrade (sakral, bukan bunyi peringatan 'tanda') ---
    // dengung naik: dua nada sedikit sumbang menyapu naik + desis halus, lalu kerlip
    tandaNaik() {
      nada(220, 1.2, 'sine', 0.06, 2); nada(223, 1.2, 'triangle', 0.035, 2);
      desis(1.0, 0.05, 1800);
      for (let i = 0; i < 6; i++) nada(1400 + i * 180, 0.12, 'sine', 0.025, 1, 0.3 + i * 0.13);
    },
    // lonceng tiba di tiap pahlawan: nada naik menurut urutan (C E G C)
    tandaTiba(i) {
      const f = [523, 659, 784, 1047][(i || 0) % 4];
      nada(f, 0.9, 'sine', 0.09); nada(f * 2.76, 0.35, 'sine', 0.025); nada(f * 2, 0.6, 'triangle', 0.02);
    },
    // puncak: akor mayor berkilau + gong rendah
    tandaPuncak() {
      for (const [f, t] of [[523, 0], [659, 0.04], [784, 0.08], [1047, 0.12], [1568, 0.16]]) { nada(f, 1.4, 'sine', 0.06, 1, t); nada(f * 2.01, 0.6, 'sine', 0.015, 1, t); }
      nada(131, 1.6, 'sine', 0.12, 0.98); desis(0.5, 0.08, 4000);
    },
    // transformasi wujud: desis naik lalu "cring" berkilau
    ubah() {
      nada(300, 0.35, 'sawtooth', 0.025, 4); desis(0.35, 0.07, 2500);
      for (const [f, t] of [[1319, 0.3], [1760, 0.36], [2093, 0.42], [2637, 0.48]]) nada(f, 0.5, 'sine', 0.04, 1, t);
      nada(659, 0.8, 'triangle', 0.06, 1, 0.3); nada(988, 0.8, 'triangle', 0.04, 1, 0.3);
    },
    kena()    { nada(320, 0.06, 'square', 0.05, 0.6); },
    gerbangTutup() { nada(620, 0.45, 'sine', 0.07, 0.25); desis(0.3, 0.09, 650); nada(1200, 0.2, 'sine', 0.025, 0.5, 0.05); },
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
    raung()   { nada(110, 0.7, 'sawtooth', 0.12, 0.6); nada(165, 0.6, 'square', 0.05, 0.5); desis(0.5, 0.15, 400); },
    angin()   { desis(1.9, 0.14, 450); desis(1.6, 0.08, 1100, 0.15); },
    petir()   { desis(0.18, 0.28, 3200); nada(1400, 0.12, 'square', 0.05, 0.3); },
    kedip()   { nada(1300, 0.12, 'sine', 0.08, 2); nada(700, 0.1, 'sine', 0.06, 0.5, 0.06); },
    kristal() { [1760, 2350, 2960].forEach((f, i) => nada(f, 0.12, 'sine', 0.05, 1, i * 0.03)); },
    tink()    { nada(1900, 0.09, 'triangle', 0.08, 0.9); },
    // kristal terpasang di alat Arka (Lv11): klak mekanis, kristal berdenting naik, dengung rendah yang padam
    klikAlat() {
      nada(180, 0.05, 'square', 0.14, 0.5); desis(0.04, 0.12, 2600); nada(2400, 0.05, 'square', 0.05, 0.7, 0.05);
      for (const [f, t] of [[1047, 0.18], [1319, 0.26], [1568, 0.34], [2093, 0.42]]) nada(f, 0.6, 'sine', 0.05, 1, t);
      nada(98, 1.4, 'sawtooth', 0.05, 0.5, 0.2); nada(147, 1.2, 'sine', 0.07, 0.6, 0.2);
    },
    tangkis() { nada(1450, 0.13, 'triangle', 0.1, 0.78); nada(2350, 0.18, 'sine', 0.07, 0.9, 0.025); },
    ombak()   { desis(1.1, 0.22, 380); desis(0.9, 0.12, 900, 0.2); },
    pasang()  { desis(1.6, 0.1, 320); nada(196, 0.5, 'sine', 0.05, 0.8, 0.1); },
    // saat musik menyala, fanfare lagu 'tenang' menggantikan bunyi menang
    menang()  { if (musikNyala && laguNama) return; [523, 659, 784, 1047].forEach((f, i) => nada(f, 0.35, 'triangle', 0.14, 1, i * 0.14)); },
  };
  const terakhir = {};
  function main(n, x) {
    if (!ac || !B[n] || !efekNyala) return;
    const kini = performance.now();
    if (terakhir[n] && kini - terakhir[n] < 45) return; // cegah bunyi menumpuk
    terakhir[n] = kini;
    try { B[n](x); } catch (e) { /* abaikan */ }
  }

  // ---------- alat musik (waktu mutlak t, tujuan g) ----------
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function osc(g, tipe, f, t, dur, vol, serang, saring) {
    const o = ac.createOscillator(), v = ac.createGain();
    o.type = tipe; o.frequency.setValueAtTime(f, t);
    v.gain.setValueAtTime(0.0001, t);
    v.gain.linearRampToValueAtTime(vol, t + (serang || 0.01));
    v.gain.setTargetAtTime(0.0001, t + Math.max(serang || 0.01, dur * 0.6), dur * 0.35 + 0.02);
    let ujung = v;
    if (saring) { const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = saring; v.connect(f2); ujung = f2; }
    o.connect(v); ujung.connect(g);
    o.start(t); o.stop(t + dur * 1.6 + 0.3);
  }
  const ALAT = {
    bas: (g, m, t, d) => osc(g, 'sawtooth', hz(m), t, d, 0.13, 0.01, 520),
    tuba: (g, m, t, d) => { osc(g, 'triangle', hz(m), t, d, 0.2, 0.01); osc(g, 'square', hz(m), t, d, 0.05, 0.01, 800); },
    pad: (g, m, t, d) => { osc(g, 'triangle', hz(m), t, d, 0.035, 0.12); osc(g, 'sine', hz(m) * 1.004, t, d, 0.03, 0.2); },
    padLembut: (g, m, t, d) => { osc(g, 'sine', hz(m), t, d, 0.05, d * 0.3); osc(g, 'sine', hz(m) * 1.006, t, d, 0.03, d * 0.4); },
    petik: (g, m, t, d) => osc(g, 'triangle', hz(m), t, Math.min(d, 0.25), 0.05, 0.005),
    seruling: (g, m, t, d) => { osc(g, 'triangle', hz(m), t, d, 0.09, 0.03); osc(g, 'sine', hz(m) * 2, t, d, 0.015, 0.05); },
    terompet: (g, m, t, d) => osc(g, 'square', hz(m), t, d, 0.06, 0.02, 2200),
    lonceng: (g, m, t, d) => { osc(g, 'sine', hz(m), t, d * 2.2, 0.09, 0.005); osc(g, 'sine', hz(m) * 2.76, t, d * 0.9, 0.025, 0.005); },
    stab: (g, m, t, d) => osc(g, 'square', hz(m), t, Math.min(d, 0.12), 0.03, 0.005, 1600),
    marimba: (g, m, t, d) => { osc(g, 'sine', hz(m), t, Math.min(d, 0.35), 0.11, 0.004); osc(g, 'sine', hz(m) * 4, t, 0.07, 0.025, 0.002); },
  };
  function kick(g, t, vol) {
    const o = ac.createOscillator(), v = ac.createGain();
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(v); v.connect(g); o.start(t); o.stop(t + 0.25);
  }
  function derauPendek(g, t, dur, vol, tipe, frek) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = derau; f.type = tipe; f.frequency.value = frek;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(v); v.connect(g);
    s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.02);
  }
  const snare = (g, t, vol) => { derauPendek(g, t, 0.13, vol, 'bandpass', 1900); osc(g, 'triangle', 190, t, 0.06, vol * 0.4, 0.002); };
  const hat = (g, t, vol) => derauPendek(g, t, 0.035, vol, 'highpass', 7000);

  // ---------- lagu ----------
  // Melodi: 16 token per birama. Nama not = mulai, '-' = tahan, '.' = diam.
  function nadaTeks(n) {
    const m = /^([A-G])(#|b)?(\d)$/.exec(n);
    return 12 * (+m[3] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function uraiMelodi(baris) {
    return baris.map(b => {
      const tk = b.trim().split(/\s+/), isi = new Array(16).fill(null);
      tk.forEach((x, i) => {
        if (x === '-' || x === '.') return;
        let p = 1; while (tk[i + p] === '-') p++;
        isi[i] = { m: nadaTeks(x), p };
      });
      return isi;
    });
  }
  // Akor = 3 not midi (oktaf bas). Pola: bas (jalan|dorong|umpah|dengung), drum (ringan|berat|umpah|null).
  const LAGU = {
    // Level 1, Lembah Bunga: riang, C mayor
    lembah: { bpm: 104, bas: 'jalan', drum: 'ringan', pad: 'pad', arp: false, lead: 'seruling',
      akor: [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]],
      melodi: [
        'E5 - G5 - C6 - - - B5 - G5 - E5 - - -', 'A5 - - - G5 - E5 - C5 - D5 - E5 - - -',
        'F5 - A5 - C6 - A5 - G5 - F5 - E5 - D5 -', 'D5 - - - E5 - D5 - B4 - - - G4 - - -',
        'C5 - E5 - G5 - E5 - C6 - - - G5 - - -', 'A5 - C6 - B5 - A5 - E5 - - - . . . .',
        'F5 - E5 - D5 - C5 - A4 - C5 - F5 - - -', 'G5 - - - F5 - D5 - B4 - D5 - G5 - - -'] },
    // Level 2, Hutan Gugur: sendu tapi melangkah, A minor, petikan
    gugur: { bpm: 96, bas: 'jalan', drum: 'ringan', pad: 'pad', arp: true, lead: 'seruling',
      akor: [[45, 48, 52], [43, 47, 50], [41, 45, 48], [40, 44, 47]],
      melodi: [
        'A4 - - - C5 - E5 - D5 - C5 - B4 - A4 -', 'G4 - - - B4 - D5 - - - C5 - B4 - - -',
        'A4 - C5 - F5 - - - E5 - D5 - C5 - - -', 'B4 - - - G#4 - - - E4 - - - . . . .',
        'E5 - - - D5 - C5 - D5 - E5 - A5 - - -', 'G5 - - - F5 - E5 - D5 - - - B4 - - -',
        'C5 - D5 - E5 - F5 - E5 - D5 - C5 - A4 -', 'B4 - - - - - - - G#4 - - - B4 - - -'] },
    // Tugu Segel: dengung sakral, lonceng jarang
    tugu: { bpm: 56, bas: 'dengung', drum: null, pad: 'padLembut', arp: false, lead: 'lonceng',
      akor: [[38, 45, 50], [38, 45, 53], [38, 43, 50], [38, 45, 52]],
      melodi: [
        'D5 - - - - - - - A4 - - - - - - -', 'F5 - - - - - - - E5 - - - - - - -',
        'C5 - - - - - - - D5 - - - - - - -', 'A4 - - - - - - - . . . . . . . .'] },
    // Bos (Golem): cepat, gendang berat, D minor
    bos: { bpm: 138, bas: 'dorong', drum: 'berat', pad: 'pad', arp: false, lead: 'terompet',
      akor: [[38, 41, 45], [38, 41, 45], [34, 38, 41], [36, 40, 43], [38, 41, 45], [38, 41, 45], [43, 46, 50], [45, 49, 52]],
      melodi: [
        'D5 - - - A4 - D5 - F5 - E5 - D5 - C5 -', 'D5 - - - - - - - A4 - - - C5 - D5 -',
        'F5 - - - E5 - D5 - Bb4 - - - D5 - F5 -', 'E5 - - - - - - - C5 - D5 - E5 - G5 -',
        'A5 - - - G5 - F5 - E5 - F5 - D5 - - -', 'D5 - F5 - A5 - - - G5 - F5 - E5 - - -',
        'G5 - - - F5 - E5 - D5 - - - Bb4 - - -', 'A4 - - - C#5 - - - E5 - - - A5 - - -'] },
    // Bos Raja Goblin: konyol-gagah, um-pa, G minor
    bosGoblin: { bpm: 150, bas: 'umpah', drum: 'umpah', pad: null, arp: false, lead: 'terompet',
      akor: [[43, 46, 50], [38, 42, 45], [43, 46, 50], [36, 39, 43], [43, 46, 50], [38, 42, 45], [39, 43, 46], [38, 42, 45]],
      melodi: [
        'G4 . Bb4 . D5 . . . D5 . Eb5 . D5 . . .', 'C5 . Bb4 . A4 . . . F#4 . A4 . D5 . . .',
        'G4 . Bb4 . D5 . G5 . F5 . Eb5 . D5 . . .', 'Eb5 . D5 . C5 . . . G4 . . . C5 . . .',
        'D5 - - - Bb4 . G4 . D5 - - - Bb4 . G4 .', 'A4 . C5 . F#5 . . . D5 . . . A4 . . .',
        'G5 . F5 . Eb5 . D5 . C5 . Bb4 . G4 . . .', 'F#4 . . . A4 . . . D5 . . . . . . .'] },
    // Level 3, Pantai Karang: riang bergoyang, F mayor, marimba
    pantai: { bpm: 112, bas: 'jalan', drum: 'ringan', pad: 'pad', arp: true, lead: 'marimba',
      akor: [[41, 45, 48], [36, 40, 43], [38, 41, 45], [34, 38, 41], [41, 45, 48], [36, 40, 43], [34, 38, 41], [41, 45, 48]],
      melodi: [
        'F5 . A5 . C6 - A5 . G5 . F5 . D5 - - -', 'E5 . G5 . C6 - - - Bb5 . A5 . G5 - - -',
        'D5 . F5 . A5 - F5 . D5 . F5 . A5 . D6 .', 'C6 - Bb5 . A5 - G5 . F5 - - - . . . .',
        'A5 . A5 . C6 . A5 . G5 - F5 . G5 - - -', 'E5 . E5 . G5 . C6 . Bb5 - A5 . G5 - - -',
        'F5 . D5 . F5 . A5 . Bb5 . A5 . G5 . E5 .', 'F5 - - - C5 - - - F5 - - - . . . .'] },
    // Bos Tirta: berat & bergelombang, E minor
    bosTirta: { bpm: 126, bas: 'dorong', drum: 'berat', pad: 'pad', arp: false, lead: 'terompet',
      akor: [[40, 43, 47], [40, 43, 47], [36, 40, 43], [38, 42, 45], [40, 43, 47], [40, 43, 47], [36, 40, 43], [35, 39, 42]],
      melodi: [
        'E5 - - - B4 - E5 - G5 - F#5 - E5 - D5 -', 'E5 - - - - - - - B4 - - - D5 - E5 -',
        'G5 - - - F#5 - E5 - C5 - - - E5 - G5 -', 'F#5 - - - - - - - D5 - E5 - F#5 - A5 -',
        'B5 - - - A5 - G5 - F#5 - G5 - E5 - - -', 'E5 - G5 - B5 - - - A5 - G5 - F#5 - - -',
        'G5 - - - E5 - C5 - E5 - - - G5 - - -', 'F#5 - - - D#5 - - - F#5 - - - B5 - - -'] },
    // Level 4, Gua Kristal: misterius tapi cerah, D dorian, lonceng kristal
    gua: { bpm: 92, bas: 'jalan', drum: 'ringan', pad: 'padLembut', arp: true, lead: 'lonceng',
      akor: [[38, 41, 45], [36, 40, 43], [34, 38, 41], [33, 36, 40]],
      melodi: [
        'D5 - F5 - A5 - - - G5 - F5 - E5 - D5 -', 'E5 - - - G5 - C6 - - - B5 - G5 - - -',
        'F5 - D5 - F5 - Bb5 - - - A5 - F5 - - -', 'E5 - - - C5 - - - A4 - - - . . . .',
        'A5 - - - G5 - F5 - G5 - A5 - D6 - - -', 'C6 - - - B5 - G5 - E5 - - - G5 - - -',
        'D5 - F5 - Bb5 - A5 - G5 - F5 - D5 - - -', 'E5 - - - - - - - C#5 - - - E5 - - -'] },
    // Bos Cermin Kelabu: dingin & tegang, B minor
    bosCermin: { bpm: 132, bas: 'dorong', drum: 'berat', pad: 'pad', arp: true, lead: 'terompet',
      akor: [[35, 38, 42], [35, 38, 42], [31, 35, 38], [33, 37, 40], [35, 38, 42], [35, 38, 42], [40, 43, 47], [42, 46, 49]],
      melodi: [
        'B4 - - - F#5 - B5 - A5 - F#5 - D5 - E5 -', 'F#5 - - - - - - - D5 - - - E5 - F#5 -',
        'G5 - - - F#5 - E5 - D5 - - - B4 - D5 -', 'C#5 - - - - - - - A4 - C#5 - E5 - A5 -',
        'B5 - - - A5 - F#5 - E5 - F#5 - D5 - - -', 'B4 - D5 - F#5 - - - E5 - D5 - C#5 - - -',
        'E5 - - - G5 - B5 - A5 - - - G5 - - -', 'F#5 - - - A#4 - - - C#5 - - - F#5 - - -'] },
    // Level 5, Gurun Emas: hangat & berkelok, E frigia dominan, seruling
    gurun: { bpm: 100, bas: 'jalan', drum: 'ringan', pad: 'padLembut', arp: true, lead: 'seruling',
      akor: [[40, 44, 47], [41, 45, 48], [40, 44, 47], [38, 41, 45]],
      melodi: [
        'E5 - F5 - G#5 - - - A5 - G#5 - F5 - E5 -', 'F5 - - - E5 - D5 - C5 - - - D5 - - -',
        'E5 - G#5 - B5 - - - A5 - G#5 - F5 - - -', 'E5 - - - - - - - . . . . . . . .',
        'B5 - - - A5 - G#5 - A5 - B5 - C6 - - -', 'B5 - A5 - G#5 - F5 - E5 - - - F5 - - -',
        'D5 - F5 - A5 - - - G#5 - F5 - E5 - D5 -', 'E5 - - - - - - - G#4 - - - E5 - - -'] },
    // Bos Senja: megah & panas, A minor harmonik
    bosSenja: { bpm: 136, bas: 'dorong', drum: 'berat', pad: 'pad', arp: true, lead: 'terompet',
      akor: [[33, 36, 40], [33, 36, 40], [38, 41, 45], [40, 44, 47], [33, 36, 40], [41, 45, 48], [38, 41, 45], [40, 44, 47]],
      melodi: [
        'A4 - - - E5 - A5 - G#5 - F5 - E5 - D5 -', 'E5 - - - - - - - C5 - - - D5 - E5 -',
        'F5 - - - E5 - D5 - F5 - - - A5 - F5 -', 'E5 - - - - - - - G#4 - B4 - E5 - G#5 -',
        'A5 - - - G#5 - F5 - E5 - F5 - C5 - - -', 'A4 - C5 - F5 - - - E5 - D5 - C5 - - -',
        'D5 - - - F5 - A5 - G#5 - - - F5 - - -', 'E5 - - - B4 - - - G#4 - - - E5 - - -'] },
    // Rawa Kunang: pelan & misterius, D dorian, seruling di atas dengung
    rawa: { bpm: 84, bas: 'dengung', drum: 'ringan', pad: 'padLembut', arp: true, lead: 'seruling',
      akor: [[38, 41, 45], [36, 40, 43], [34, 38, 41], [36, 40, 43]],
      melodi: [
        'D5 - - - F5 - A5 - - - G5 - F5 - - -', 'E5 - - - - - - - C5 - - - D5 - - -',
        'D5 - - - F5 - A5 - C6 - - - B5 - - -', 'A5 - - - - - - - . . . . . . . .',
        'G5 - - - A5 - B5 - - - A5 - G5 - - -', 'F5 - - - E5 - D5 - - - C5 - - - - -',
        'D5 - F5 - A5 - - - G5 - F5 - E5 - - -', 'D5 - - - - - - - A4 - - - D5 - - -'] },
    // Bos Beringin: berat & gelap, D minor (akhir frasa A mayor)
    bosBeringin: { bpm: 128, bas: 'dorong', drum: 'berat', pad: 'pad', arp: true, lead: 'terompet',
      akor: [[38, 41, 45], [38, 41, 45], [34, 38, 41], [36, 40, 43], [38, 41, 45], [33, 36, 40], [34, 38, 41], [33, 37, 40]],
      melodi: [
        'D5 - - - A4 - D5 - F5 - E5 - D5 - C5 -', 'D5 - - - - - - - A4 - - - C5 - D5 -',
        'Bb4 - - - D5 - F5 - Bb5 - - - A5 - G5 -', 'A5 - - - - - - - E5 - - - C#5 - - -',
        'D6 - - - C6 - Bb5 - A5 - G5 - F5 - - -', 'E5 - F5 - G5 - - - A5 - - - E5 - - -',
        'F5 - - - G5 - A5 - Bb5 - - - A5 - G5 -', 'A5 - - - C#5 - - - E5 - - - A4 - - -'] },
    // Puncak Salju: jernih & dingin, A lidia, lonceng di atas dengung
    salju: { bpm: 92, bas: 'dengung', drum: 'ringan', pad: 'padLembut', arp: true, lead: 'lonceng',
      akor: [[33, 37, 40], [35, 39, 42], [33, 37, 40], [28, 32, 35]],
      melodi: [
        'E5 - - - A5 - B5 - C#6 - - - B5 - - -', 'D#6 - - - C#6 - B5 - A5 - - - - - - -',
        'E5 - - - F#5 - G#5 - A5 - - - B5 - - -', 'G#5 - - - - - - - . . . . . . . .',
        'C#6 - - - B5 - A5 - G#5 - A5 - B5 - - -', 'D#6 - - - C#6 - - - B5 - - - A5 - - -',
        'A5 - B5 - C#6 - E6 - D#6 - C#6 - B5 - - -', 'A5 - - - - - - - E5 - - - A5 - - -'] },
    // Bos Himawan: berat & megah, F minor, terompet menderu
    bosHimawan: { bpm: 124, bas: 'dorong', drum: 'berat', pad: 'pad', arp: true, lead: 'terompet',
      akor: [[29, 32, 36], [29, 32, 36], [37, 41, 44], [36, 40, 43], [29, 32, 36], [34, 37, 41], [37, 41, 44], [36, 40, 43]],
      melodi: [
        'F4 - - - C5 - F5 - G#5 - G5 - F5 - - -', 'C5 - - - - - - - G#4 - - - C5 - - -',
        'C#5 - - - F5 - G#5 - C#6 - - - C6 - Bb5 -', 'C6 - - - - - - - G5 - - - E5 - - -',
        'F5 - - - G5 - G#5 - Bb5 - G#5 - G5 - - -', 'Bb4 - - - C#5 - F5 - - - Eb5 - C#5 - - -',
        'C#5 - F5 - G#5 - - - C6 - - - Bb5 - G#5 -', 'G5 - - - E5 - - - C5 - - - - - - -'] },
    // Benteng Goblin: berderap nakal, D frigia (Eb), marimba
    benteng: { bpm: 108, bas: 'jalan', drum: 'umpah', pad: 'pad', arp: false, lead: 'marimba',
      akor: [[38, 41, 45], [39, 43, 46], [38, 41, 45], [36, 40, 43]],
      melodi: [
        'D5 . F5 . A5 - - - G5 . F5 . Eb5 - - -', 'D5 - - - F5 . Eb5 . D5 . C5 . D5 - - -',
        'A5 . A5 . Bb5 - A5 . G5 . F5 . G5 - - -', 'E5 - - - C5 - - - G4 - - - . . . .',
        'D5 . D5 . F5 . A5 . D6 - - - C6 . Bb5 .', 'A5 - - - G5 . F5 . Eb5 - - - D5 - - -',
        'F5 . E5 . F5 . A5 . G5 . F5 . Eb5 . D5 .', 'C5 - - - E5 - - - G5 - - - C6 - - -'] },
    // Bos Goblinator: mesin um-pa yang berat, C minor
    bosGoblinator: { bpm: 144, bas: 'umpah', drum: 'berat', pad: 'pad', arp: false, lead: 'terompet',
      akor: [[36, 39, 43], [36, 39, 43], [32, 36, 39], [31, 35, 38], [36, 39, 43], [41, 44, 48], [32, 36, 39], [31, 35, 38]],
      melodi: [
        'C5 . Eb5 . G5 - - - G5 . Ab5 . G5 - F5 -', 'Eb5 - - - D5 . C5 . G4 - - - C5 - - -',
        'Ab4 . C5 . Eb5 - Ab5 - G5 . F5 . Eb5 - - -', 'D5 - - - B4 - - - G4 . B4 . D5 . G5 .',
        'C6 - - - Bb5 . Ab5 . G5 - Eb5 . C5 - - -', 'F5 . Ab5 . C6 - - - Bb5 . Ab5 . G5 - F5 -',
        'Eb5 - Ab5 - C6 - - - Bb5 - Ab5 - G5 - - -', 'G5 - - - B4 - - - D5 - - - G5 - - -'] },
    // Pulau Awan: lapang & ringan, E mayor, seruling di atas dengung
    awan: { bpm: 100, bas: 'dengung', drum: 'ringan', pad: 'padLembut', arp: true, lead: 'seruling',
      akor: [[40, 44, 47], [37, 40, 44], [33, 37, 40], [35, 39, 42]],
      melodi: [
        'E5 - - - G#5 - B5 - C#6 - B5 - G#5 - - -', 'E5 - - - - - - - B4 - - - C#5 - E5 -',
        'A5 - - - G#5 - F#5 - E5 - C#5 - E5 - - -', 'F#5 - - - - - - - D#5 - - - . . . .',
        'B5 - - - C#6 - E6 - D#6 - C#6 - B5 - - -', 'G#5 - - - E5 - G#5 - B5 - - - A5 - G#5 -',
        'A5 - B5 - C#6 - - - B5 - A5 - G#5 - F#5 -', 'E5 - - - - - - - B4 - - - E5 - - -'] },
    // Bos Fajar: badai yang megah, E minor, terompet melambung
    bosFajar: { bpm: 138, bas: 'dorong', drum: 'berat', pad: 'pad', arp: true, lead: 'terompet',
      akor: [[40, 43, 47], [40, 43, 47], [36, 40, 43], [38, 42, 45], [40, 43, 47], [33, 36, 40], [36, 40, 43], [35, 39, 42]],
      melodi: [
        'E5 - - - B5 - - - G5 - A5 - B5 - - -', 'E5 - - - - - - - B4 - - - E5 - - -',
        'C6 - - - B5 - A5 - G5 - - - E5 - G5 -', 'F#5 - - - A5 - - - D5 - - - F#5 - - -',
        'G5 - A5 - B5 - - - E6 - - - D6 - B5 -', 'C6 - - - B5 - A5 - E5 - - - A5 - - -',
        'G5 - E5 - G5 - C6 - B5 - - - A5 - G5 -', 'F#5 - - - D#5 - - - B4 - - - - - - -'] },
    // Benteng Kelabu: muram & waspada, A minor, seruling di atas dengung
    kelabu: { bpm: 92, bas: 'dengung', drum: 'ringan', pad: 'pad', arp: true, lead: 'seruling',
      akor: [[45, 48, 52], [41, 45, 48], [38, 41, 45], [40, 44, 47]],
      melodi: [
        'A4 - - - C5 - E5 - D5 - C5 - B4 - - -', 'C5 - - - - - - - A4 - - - F4 - - -',
        'D5 - - - F5 - A5 - G5 - F5 - E5 - D5 -', 'E5 - - - - - - - G#4 - - - . . . .',
        'E5 - - - A5 - - - G5 - E5 - C5 - - -', 'F5 - - - E5 - C5 - A4 - - - C5 - D5 -',
        'F5 - E5 - D5 - - - C5 - B4 - A4 - G#4 -', 'A4 - - - - - - - E4 - - - A4 - - -'] },
    // Bos Sang Pemudar: gelap & mendesak, D minor, terompet
    bosPemudar: { bpm: 140, bas: 'dorong', drum: 'berat', pad: 'pad', arp: true, lead: 'terompet',
      akor: [[38, 41, 45], [38, 41, 45], [34, 38, 41], [36, 40, 43], [38, 41, 45], [43, 46, 50], [34, 38, 41], [33, 37, 40]],
      melodi: [
        'D5 - - - A5 - - - F5 - G5 - A5 - - -', 'D5 - - - - - - - A4 - - - D5 - - -',
        'Bb5 - - - A5 - G5 - F5 - - - D5 - F5 -', 'E5 - - - G5 - - - C5 - - - E5 - - -',
        'F5 - G5 - A5 - - - D6 - - - C6 - A5 -', 'Bb5 - - - A5 - G5 - D5 - - - G5 - - -',
        'F5 - D5 - F5 - Bb5 - A5 - - - G5 - F5 -', 'E5 - - - C#5 - - - A4 - - - - - - -'] },
    // Dimensi Perbatasan (Lv11): petualangan terakhir, melayang & bersemangat, E minor ke G mayor, marimba
    perbatasan: { bpm: 116, bas: 'jalan', drum: 'ringan', pad: 'padLembut', arp: true, lead: 'marimba',
      akor: [[40, 43, 47], [36, 40, 43], [43, 47, 50], [38, 42, 45], [40, 43, 47], [36, 40, 43], [33, 36, 40], [35, 39, 42]],
      melodi: [
        'E5 - G5 - B5 - - - A5 - G5 - F#5 - E5 -', 'E5 - - - C5 - E5 - G5 - - - - - - -',
        'D5 - G5 - B5 - D6 - C6 - B5 - A5 - - -', 'F#5 - - - A5 - - - D5 - - - . . . .',
        'B5 - - - E6 - - - D6 - B5 - G5 - - -', 'C6 - - - B5 - G5 - E5 - - - G5 - A5 -',
        'A5 - - - C6 - B5 - A5 - G5 - E5 - - -', 'D#5 - - - F#5 - - - B5 - - - - - - -'] },
    // Bos Arka: pertarungan terakhir, megah & mendesak, C minor, terompet
    bosArka: { bpm: 148, bas: 'dorong', drum: 'berat', pad: 'pad', arp: true, lead: 'terompet',
      akor: [[36, 39, 43], [44, 48, 51], [41, 44, 48], [43, 47, 50], [36, 39, 43], [39, 43, 46], [44, 48, 51], [43, 47, 50]],
      melodi: [
        'C5 - - - G5 - - - Eb5 - F5 - G5 - - -', 'Ab5 - - - G5 - - - Eb5 - - - C5 - - -',
        'F5 - - - Ab5 - C6 - Bb5 - Ab5 - G5 - F5 -', 'G5 - - - B4 - - - D5 - - - G5 - - -',
        'C6 - - - Bb5 - G5 - Eb5 - - - G5 - C6 -', 'Bb5 - - - G5 - Eb5 - Bb4 - - - Eb5 - - -',
        'Ab5 - G5 - F5 - Eb5 - F5 - - - Ab5 - C6 -', 'B5 - - - D6 - - - G5 - - - - - - -'] },
    // Tenang: layar pilih, ringkasan, setelah bos kalah (diawali fanfare)
    tenang: { bpm: 80, bas: 'dengung', drum: null, pad: 'padLembut', arp: true, lead: 'lonceng',
      akor: [[41, 45, 48], [38, 41, 45], [46, 50, 53], [36, 40, 43]],
      melodi: [
        'A5 - - - - - - - C6 - - - - - - -', 'D6 - - - - - - - A5 - - - - - - -',
        'Bb5 - - - - - - - F5 - - - G5 - - -', 'E5 - - - - - - - - - - - . . . .'] },
  };
  for (const k in LAGU) LAGU[k].mel = uraiMelodi(LAGU[k].melodi);

  function mainkanLangkah(L, bar, s, t, d, g) {
    const c = L.akor[bar % L.akor.length], [a, b, e] = c;
    if (s === 0 && L.pad) for (const m of c) ALAT[L.pad](g, m + 12, t, d * 16);
    if (L.arp && s % 2 === 0) ALAT.petik(g, [a, b, e, b + 12][(s / 2) % 4] + 24, t, d * 2);
    // bas
    if (L.bas === 'jalan' && (s === 0 || s === 6 || s === 8 || s === 12)) ALAT.bas(g, { 0: a, 6: e, 8: a + 12, 12: b }[s], t, d * 3);
    if (L.bas === 'dorong' && s % 2 === 0) ALAT.bas(g, s % 8 === 6 ? a + 12 : a, t, d * 1.6);
    if (L.bas === 'umpah') {
      if (s === 0 || s === 8) ALAT.tuba(g, s === 0 ? a : e, t, d * 2);
      if (s === 4 || s === 12) for (const m of c) ALAT.stab(g, m + 12, t, d);
    }
    if (L.bas === 'dengung' && s === 0) ALAT.padLembut(g, a, t, d * 16);
    // drum
    if (L.drum === 'ringan') {
      if (s === 0 || s === 10) kick(g, t, 0.22);
      if (s === 4 || s === 12) snare(g, t, 0.05);
      if (s % 2 === 0) hat(g, t, s % 4 === 2 ? 0.035 : 0.02);
    } else if (L.drum === 'berat') {
      if (s % 4 === 0 || s === 14) kick(g, t, 0.34);
      if (s === 4 || s === 12) snare(g, t, 0.14);
      hat(g, t, s % 2 ? 0.02 : 0.04);
    } else if (L.drum === 'umpah') {
      if (s === 0 || s === 8) kick(g, t, 0.26);
      if (s === 4 || s === 12) snare(g, t, 0.08);
    }
    // melodi
    const n = L.mel[bar % L.mel.length][s];
    if (n) ALAT[L.lead](g, n.m, t, n.p * d * 0.92);
  }
  // fanfare pendek (C mayor naik, lalu akor panjang); kembalikan lamanya (dtk)
  function fanfare(g, t) {
    const d = 0.13;
    [[72, 0, 1], [76, 1, 1], [79, 2, 1], [84, 3, 5]].forEach(([m, i, p]) => { ALAT.terompet(g, m, t + i * d, p * d); ALAT.terompet(g, m - 12, t + i * d, p * d); });
    for (const m of [60, 64, 67, 72]) ALAT.pad(g, m, t + 3 * d, 1.4);
    kick(g, t + 3 * d, 0.3); snare(g, t + 3 * d, 0.1);
    return 3 * d + 1.3;
  }

  let laguNama = null, lagu = null, gLagu = null, langkah = 0, tBerikut = 0, redam = false;
  function jadwalMusik() {
    if (!ac || !lagu) return;
    const d = 60 / lagu.bpm / 4;
    if (tBerikut < ac.currentTime - 0.5) tBerikut = ac.currentTime + 0.05; // tab sempat tidur: jangan menyusul
    while (tBerikut < ac.currentTime + 0.25) {
      mainkanLangkah(lagu, Math.floor(langkah / 16), langkah % 16, tBerikut, d, gLagu);
      langkah++; tBerikut += d;
    }
  }
  function musik(nama, diredam) {
    if (!musikNyala) nama = null;
    if (ac && !!diredam !== redam) { redam = !!diredam; gMusik.gain.setTargetAtTime(redam ? 0.2 : 0.55, ac.currentTime, 0.15); }
    if (!ac || nama === laguNama) return; // sebelum siap(): jangan dicatat, supaya lagu mulai setelah ketukan pertama
    const dari = laguNama;
    laguNama = nama;
    const t = ac.currentTime;
    if (gLagu) { const lama = gLagu; lama.gain.setTargetAtTime(0.0001, t, 0.25); setTimeout(() => lama.disconnect(), 2500); }
    lagu = nama ? LAGU[nama] : null; gLagu = null;
    if (!lagu) return;
    gLagu = ac.createGain(); gLagu.connect(gMusik);
    langkah = 0; tBerikut = t + 0.1;
    if (nama === 'tenang' && dari && dari.startsWith('bos')) tBerikut += fanfare(gLagu, t + 0.05);
    else { gLagu.gain.setValueAtTime(0.0001, t); gLagu.gain.setTargetAtTime(1, t, 0.3); }
  }
  function atur(m, e) {
    musikNyala = !!m; efekNyala = !!e;
    if (ac) gEfek.gain.value = efekNyala ? 1 : 0;
    if (!musikNyala) musik(null);
  }
  // bunyi 'blip' tiap huruf adegan dialog; nada khas per tokoh
  let blipT = 0;
  function blip(f) {
    if (!ac || !efekNyala) return;
    const kini = performance.now();
    if (kini - blipT < 40) return;
    blipT = kini;
    nada(f * (0.94 + Math.random() * 0.12), 0.05, 'square', 0.03, 1.08);
  }
  return { siap, main, musik, atur, blip, get laguNama() { return laguNama; } };
})();
