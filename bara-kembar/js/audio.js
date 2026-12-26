'use strict';
// =====================================================================
//  AUDIO (WebAudio sintetis)
// =====================================================================
const Snd = (() => {
  let ac = null, out, nb, drone, droneG, musicG;
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    out = ac.createGain(); out.gain.value = .6;
    const comp = ac.createDynamicsCompressor(); out.connect(comp); comp.connect(ac.destination);
    nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // drone ambient
    droneG = ac.createGain(); droneG.gain.value = .035;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220;
    [55, 55.5, 82.4].forEach(f => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(lp); o.start(); });
    lp.connect(droneG); droneG.connect(out);
    musicG = ac.createGain(); musicG.gain.value = .0; musicG.connect(out);
  }
  function env(g, t, a, v, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); }
  function tone(f, d, type = 'sine', v = .2, f2 = 0, delay = 0, dest) {
    if (!ac) return; const t = ac.currentTime + delay;
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    env(g, t, .006, v, d); o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + d + .05);
  }
  function noise(d, v, f, type = 'lowpass', q = 1, f2 = 0, delay = 0) {
    if (!ac) return; const t = ac.currentTime + delay;
    const s = ac.createBufferSource(); s.buffer = nb; s.loop = true;
    const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    const g = ac.createGain(); env(g, t, .005, v, d);
    s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + d + .05);
  }
  let musicOn = false, theme = null, step = 0, nextT = 0, level = 1;
  // ---------- instrumen musik (semua ke musicG, dijadwalkan pada waktu t) ----------
  function mVoice(f, t, d, type, v, cut, att = .01, det = 0) {
    const o = ac.createOscillator(), g = ac.createGain(), fl = ac.createBiquadFilter();
    o.type = type; o.frequency.setValueAtTime(f, t); if (det) o.detune.value = det;
    fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut, t); fl.Q.value = .7;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + att); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(fl); fl.connect(g); g.connect(musicG); o.start(t); o.stop(t + d + .05);
  }
  function mNoise(t, d, v, f, type, q = 1) {
    const s = ac.createBufferSource(); s.buffer = nb; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(musicG); s.start(t, Math.random() * .5); s.stop(t + d + .05);
  }
  function mDrop(t, f0, f1, d, v) { // kick / taiko: nada sinus yang turun cepat
    const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(musicG); o.start(t); o.stop(t + d + .05);
  }
  const DRUM = {
    k: t => mDrop(t, 120, 38, .32, .9),                                   // kick
    t: t => { mDrop(t, 90, 52, .55, .8); mNoise(t, .12, .12, 400, 'lowpass'); }, // taiko
    o: t => mDrop(t, 160, 90, .25, .45),                                  // tom
    s: t => { mNoise(t, .16, .32, 1900, 'bandpass', .8); mDrop(t, 210, 150, .08, .25); }, // snare
    h: t => mNoise(t, .035, .09, 7500, 'highpass'),                       // hi-hat
    c: t => mNoise(t, .09, .16, 3200, 'bandpass', 9),                     // dentang logam (rantai)
    x: t => mNoise(t, 1.1, .16, 5000, 'highpass'),                        // simbal
  };
  const SCALE = { minor: [0, 2, 3, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11], phryg: [0, 1, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], locr: [0, 1, 3, 5, 6, 8, 10] };
  const DEG = '0123456789abcdefghij';
  const freq = (th, d, oct) => { const sc = SCALE[th.scale], n = sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7); return th.root * Math.pow(2, n / 12 + oct); };
  // panjang nada = 1 langkah + jumlah '-' sesudahnya
  const holdLen = (str, i) => { let n = 1; while (str[(i + n) % str.length] === '-' && n < str.length) n++; return n; };
  function playStep(th, n, t, lvl) {
    const sd = 60 / (th.bpm * (1 + (lvl - 1) * .1)) / 4;
    for (const [k, lane] of Object.entries(th.drum)) { // lajur drum: 'x' = pukul; '2' = hanya di fase intens
      const c = lane[n % lane.length]; if (c === 'x' || (c === '2' && lvl >= 2) || (c === '3' && lvl >= 3)) DRUM[k](t);
    }
    if (lvl >= 2 && th.drum.h === undefined && n % 2 === 0) DRUM.h(t); // fase intens: hi-hat tambahan
    const play = (str, oct, type, v, cut, att, det) => {
      const c = str[n % str.length], d = DEG.indexOf(c); if (d < 0) return;
      const len = holdLen(str, n % str.length) * sd;
      mVoice(freq(th, d, oct), t, len * .95, type, v, cut, att, 0); if (det) mVoice(freq(th, d, oct), t, len * .95, type, v * .7, cut, att, det);
    };
    play(th.bass, -1, 'sawtooth', .2, 380 + lvl * 120, .008); // ±40–120 Hz: masih terdengar di speaker HP/laptop
    if (th.pad) play(th.pad, 0, 'sawtooth', .04, 900 + lvl * 200, .25, 12);   // "paduan suara": dua sawtooth sumbang, serangan lambat
    if (th.pad2) play(th.pad2, 0, 'sawtooth', .035, 900 + lvl * 200, .25, -10);
    play(th.lead, lvl >= 3 ? 1 : 0, th.leadWave || 'square', .06, 2200 + lvl * 500, .01, 7);
    if (th.lead2) play(th.lead2, 0, th.lead2Wave || 'triangle', .07, 2600, .01, 0);
    if (lvl >= 2 && th.arp) play(th.arp, 1, 'triangle', .035, 3000, .005, 0);  // fase intens: arpeggio di atas
  }
  // ---------- tema tiap bos ----------
  // String per langkah (1/16 ketukan): digit/huruf = derajat tangga nada (0 = akar), '-' = tahan, '.' = diam.
  const THEMES = {
    warden: { bpm: 118, root: 110, scale: 'minor', // Penjaga Gerbang: mars berat & lugas
      drum: { k: 'x.......x.x.....', s: '....x.......x...', h: '2.2.2.2.2.2.2.2.' },
      bass: '0...0...4.0.0...0...0...6.5.4...',
      pad: '7---------------5---------------',
      lead: '7---6-5-4---2-3-4-----2-0-------7---9-a-b---a-9-7-----6-7-------' },
    queen: { bpm: 104, root: 98, scale: 'harm', // Ratu Abu: anggun, licik, paduan suara
      drum: { t: 'x.....x.....x...', s: '........2.......', h: '..x...x...x...x.' },
      bass: '0-----0-----4---3-----3-----6---',
      pad: '7---------------6---------------', pad2: '9---------------8---------------',
      lead: '9-8-7-6-7---4---5-6-7-8-9---6---b-a-9-8-9---7---8-7-6-5-6-------',
      arp: '0.2.4.7.4.2.0.2.' },
    exec: { bpm: 128, root: 103.8, scale: 'phryg', // Algojo Rantai: industrial, dentang rantai
      drum: { k: 'x..x..x...x..x..', c: '....x.......x..x', s: '....x.......x...', h: '2.2.2.2.2.2.2.2.' },
      bass: '0.0.1.0.0.0.3.1.0.0.1.0.5.4.3.1.',
      lead: '7-----8-7---5---4-5-7-----8-a---7-----8-7---5---4-3-1-----0-----' },
    knight: { bpm: 140, root: 116.5, scale: 'dorian', // Ksatria Gerhana: derap kuda, heroik-gelap
      drum: { k: 'x.xx..x.x.xx..x.', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', x: '2...............' },
      bass: '0.00..0.0.00..0.5.55..5.4.44..4.',
      pad: '7---------------9---------------',
      lead: '7-----9-a---9-7-b-----a-9---7---c-----b-a---9-7-9-----7-6-------',
      arp: '0.4.7.4.0.4.7.4.' },
    snuffer: { bpm: 92, root: 92.5, scale: 'locr', // Sang Pemadam: lambat, mencekam, taiko
      drum: { t: 'x.......x.x.....', s: '............x...', x: '3...............' },
      bass: '0---------------4-----3---------',
      pad: '7---------------8---------------', pad2: '9---------------a---------------',
      lead: '........7---8---........b---a---........9---8---7-------4-------',
      arp: '0...1...4...1...' },
    ember: { bpm: 134, root: 110, scale: 'harm', // Kembar Bara: dua melodi saling bersahutan
      drum: { k: 'x...x...x...x...', s: '....x.......x...', h: '..x...x...x...x.', o: '2.....2.....2.2.' },
      bass: '0.0.0.0.4.4.4.4.3.3.3.3.5.5.6.6.',
      lead: '7-9-a-b-a-9-7---................b-a-9-8-9-7-6---................', leadWave: 'square',
      lead2: '................e-c-b-a-b-9-7---................a-b-c-b-a-9-7---', lead2Wave: 'sawtooth',
      arp: '0.2.4.6.4.2.0.2.' },
    lantern: { bpm: 100, root: 87.3, scale: 'minor', // Penjaga Lentera: lonceng menakutkan, jarang
      drum: { k: 'x...........x...', s: '........x.......', h: '2...2...2...2...' },
      bass: '0---------------5-------4-------',
      pad: '7---------------7---------------', pad2: '9---------------8---------------',
      lead: 'e...c...b...9...e...c...b...a...e...c...b...9...7...9...a...b...', leadWave: 'triangle',
      arp: '7.9.b.e.b.9.7.9.' },
    wolfA: { bpm: 152, root: 98, scale: 'phryg', // Serigala Kembar: perburuan cepat, tom berderap
      drum: { k: 'x..x..x.x..x..x.', o: '..x..x....x..x.x', s: '....x.......x...', h: '2.2.2.2.2.2.2.2.' },
      bass: '0.01.0.01.0.3.1.0.01.0.01.5.4.3.',
      lead: '7.8.7.5.7---4---7.8.a.8.7---5---b.a.8.7.8---5---7.5.4.1.0-------' },
    wyvern: { bpm: 124, root: 103.8, scale: 'dorian', // Induk Wyvern: melodi melayang panjang, taiko
      drum: { t: 'x.....x...x.....', k: '....x.......x...', s: '....x.......x...', h: '2.2.2.2.2.2.2.2.' },
      bass: '0-----0---4-----3-----3---5-----',
      pad: '7---------------9---------------',
      lead: '7---------9---a-b-----------9---c---------b---a-9-------------7-', leadWave: 'sawtooth',
      arp: '0.4.7.b.7.4.0.4.' },
    dragon: { bpm: 90, root: 82.4, scale: 'harm', // Naga Bara Purba: berat & lambat, makin cepat tiap fase
      drum: { t: 'x.......x.....x.', k: '2...2...2...2...', s: '....x.......x...', h: '3.3.3.3.3.3.3.3.', x: 'x...............' },
      bass: '0---0-0-0---4---3---3-3-3---6-5-',
      pad: '7---------------6---------------', pad2: '9---------------8---------------',
      lead: '7-------6---4---5-----6-7-------b-------a---9---8-----7-6-------', leadWave: 'sawtooth',
      lead2: '................................e---d---c---b---a-------b-------',
      arp: '0.2.4.7.4.2.0.2.' },
  };
  THEMES.ash = THEMES.ember; THEMES.wolfB = THEMES.wolfA;
  return {
    init,
    get ok() { return !!ac; },
    swing: () => noise(.16, .22, 700, 'bandpass', 1.4, 2800),
    swingHeavy: () => { noise(.26, .3, 400, 'bandpass', 1.2, 2000); },
    hit: () => { tone(160, .12, 'square', .12, 50); noise(.08, .3, 1800, 'lowpass'); },
    crit: () => { tone(90, .4, 'sawtooth', .2, 40); noise(.3, .4, 3000, 'lowpass', 1, 300); tone(1200, .25, 'triangle', .08, 600); },
    parry: () => { tone(1500, .35, 'triangle', .18, 1450); tone(2250, .3, 'sine', .12); noise(.06, .3, 6000, 'highpass'); },
    block: () => { tone(260, .12, 'square', .08, 180); noise(.1, .25, 2500, 'bandpass', 2); },
    guardBreak: () => { tone(140, .4, 'sawtooth', .18, 60); noise(.3, .3, 1500, 'bandpass'); },
    hurt: () => { tone(220, .2, 'sawtooth', .12, 80); noise(.12, .3, 900); },
    bow: () => { tone(320, .12, 'triangle', .14, 140); noise(.08, .15, 3000, 'highpass'); },
    bowFull: () => { tone(500, .15, 'triangle', .14, 200); noise(.12, .2, 4000, 'highpass'); },
    arrowHit: () => { noise(.05, .2, 2500, 'bandpass', 3); },
    roll: () => noise(.25, .15, 500, 'lowpass', 1, 150),
    heal: () => { [523, 659, 784].forEach((f, i) => tone(f, .35, 'sine', .08, 0, i * .08)); },
    swap: () => { tone(800, .05, 'square', .05); tone(500, .06, 'square', .05, 0, .07); },
    tele: () => tone(540, .12, 'sine', .05, 700),
    bossTele: () => { tone(110, .4, 'sawtooth', .07, 160); },
    slam: () => { tone(70, .6, 'sine', .4, 28); noise(.5, .4, 600, 'lowpass', 1, 80); },
    roar: () => { tone(95, 1.2, 'sawtooth', .22, 55); tone(140, 1.1, 'sawtooth', .12, 70); noise(1.1, .3, 900, 'bandpass', .7, 200); },
    fire: () => { noise(.3, .18, 1200, 'bandpass', .8, 300); },
    pillar: () => { tone(60, .5, 'sine', .3, 30); noise(.5, .35, 2000, 'lowpass', .7, 200); },
    die: () => { tone(300, .5, 'triangle', .1, 60); noise(.3, .2, 800); },
    enemyDie: () => { noise(.3, .2, 1200, 'lowpass', 1, 200); tone(200, .3, 'sine', .06, 70); },
    bonfire: () => { noise(1.2, .2, 300, 'lowpass', 1, 1800); [392, 523, 659].forEach((f, i) => tone(f, .9, 'sine', .06, 0, .1 + i * .15)); },
    fog: () => noise(1, .15, 3000, 'bandpass', .5, 600),
    portal: () => { [440, 554, 659, 880].forEach((f, i) => tone(f, .6, 'sine', .07, 0, i * .1)); },
    fail: () => tone(150, .08, 'square', .05),
    chain: () => tone(1800, .05, 'sine', .04),
    over: () => { [220, 207, 174].forEach((f, i) => tone(f, 1.6, 'sawtooth', .07, f * .7, i * .25)); noise(2, .1, 400); },
    victory: () => { [262, 330, 392, 523, 659].forEach((f, i) => tone(f, 2.2, 'triangle', .07, 0, i * .12)); },
    // musik bos: on/off + tema (kunci bos, lihat THEMES). Mengikuti pilihan "Musik" di layar judul (SAVE.music).
    music(on, key) {
      musicOn = on && SAVE.music !== false;
      if (on && key && THEMES[key]) { theme = THEMES[key]; step = 0; nextT = ac ? ac.currentTime + .1 : 0; level = 1; }
      if (ac) { musicG.gain.setTargetAtTime(musicOn ? .42 : 0, ac.currentTime, musicOn ? .3 : .6); droneG.gain.setTargetAtTime(musicOn ? .02 : .035, ac.currentTime, .5); }
    },
    musicLevel(n) { level = n; },
    // dipanggil tiap frame: menjadwalkan langkah sequencer sedikit di depan jam audio (tempo stabil walau game melambat)
    musicTick() {
      if (!ac || !musicOn || !theme) return;
      if (nextT < ac.currentTime - .3) nextT = ac.currentTime + .05; // tab sempat tidak aktif: jangan menyusul ratusan langkah
      while (nextT < ac.currentTime + .15) { playStep(theme, step, nextT, level); nextT += 60 / (theme.bpm * (1 + (level - 1) * .1)) / 4; step++; }
    },
  };
})();
