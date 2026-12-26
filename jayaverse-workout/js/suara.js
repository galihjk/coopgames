// suara.js — suara tokoh (satu MP3 per baris naskah), musik latar dengan silang-pudar, dan efek bunyi sintetis.
// Kalau MP3 suatu baris belum ada, baris itu tetap tampil sebagai subtitle selama perkiraan waktu bacanya.
(function () {
  const JW = window.JW = window.JW || {};

  const s = JW.suara = {
    sedang: null,     // baris yang sedang diucapkan: { id, tokoh, teks }
    jeda: false,
    volMusik: 0.5,
  };

  let ac = null, master = null, gema = null;

  s.siapkan = function () {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
      // gema pendek untuk efek "pasir bernyanyi" dan kilau
      gema = ac.createDelay(); gema.delayTime.value = 0.18;
      const umpan = ac.createGain(); umpan.gain.value = 0.32;
      gema.connect(umpan); umpan.connect(gema); gema.connect(master);
    }
    if (ac.state === 'suspended') ac.resume();
  };

  // ---------- Suara tokoh ----------
  function tutup(cur) {
    if (cur.beres) return;
    cur.beres = true;
    if (cur.audio) { cur.audio.pause(); cur.audio.src = ''; }
    if (s.sedang === cur) s.sedang = null;
    cur.selesai();
  }

  s.bicara = function (id) {
    const b = JW.aset.naskah[id];
    if (!b) { console.warn('ID naskah tidak ada:', id); return Promise.resolve(); }
    if (s.sedang) tutup(s.sedang);
    return new Promise(res => {
      const teks = JW.aset.teksBersih(b.teks);
      const kata = teks.split(/\s+/).length;
      const cur = { id, tokoh: b.tokoh, teks, selesai: res, sisa: null, mulai: false, batasMuat: 2.5, beres: false };
      cur.cadangan = Math.max(1.6, kata * 0.42 + 0.6);
      s.sedang = cur;
      const a = new Audio(`aset/suara/${id}.mp3`);
      cur.audio = a;
      const gagal = () => {
        if (cur.beres || cur.mulai || cur.sisa != null) return;
        cur.audio = null; cur.sisa = cur.cadangan;   // tanpa file: subtitle saja
      };
      a.addEventListener('error', gagal);
      a.addEventListener('ended', () => tutup(cur));
      a.play().then(() => { cur.mulai = true; if (s.jeda) a.pause(); }).catch(gagal);
    });
  };

  // Celetukan pendek (pujian, aba-aba): hanya diucapkan kalau tidak ada yang sedang bicara.
  s.sela = function (id) {
    if (s.sedang) return false;
    s.bicara(id);
    return true;
  };

  s.diam = function () { if (s.sedang) tutup(s.sedang); };

  // ---------- Musik ----------
  const musik = {
    el: [new Audio(), new Audio()], vol: [0, 0], target: [0, 0], aktif: 0, nama: null, ulang: true, duck: 1,
  };
  const SILANG = 2; // detik silang-pudar di ujung lagu

  s.musik = function (nama, ulang = true) {
    if (musik.nama === nama) return;
    musik.target[musik.aktif] = 0;
    musik.aktif = 1 - musik.aktif;
    const el = musik.el[musik.aktif];
    musik.nama = nama; musik.ulang = ulang;
    if (!nama) return;
    el.src = `aset/musik/${nama}.mp3`;
    el.currentTime = 0; el.volume = 0;
    musik.vol[musik.aktif] = 0; musik.target[musik.aktif] = 1;
    el.play().catch(() => {});
  };

  s.update = function (dt) {
    // suara tokoh: hitung mundur cadangan / batas muat
    const cur = s.sedang;
    if (cur && !s.jeda) {
      if (cur.sisa != null) { cur.sisa -= dt; if (cur.sisa <= 0) tutup(cur); }
      else if (!cur.mulai) { cur.batasMuat -= dt; if (cur.batasMuat <= 0) { cur.audio = null; cur.sisa = cur.cadangan; } }
    }
    // ducking musik saat ada yang bicara, dan lebih pelan saat jeda
    const duckTarget = s.jeda ? 0.3 : (s.sedang ? 0.32 : 1);
    musik.duck += (duckTarget - musik.duck) * Math.min(1, dt * 4);
    const aktif = musik.el[musik.aktif];
    if (musik.nama && musik.ulang && aktif.duration && aktif.currentTime > aktif.duration - SILANG && musik.target[musik.aktif] > 0) {
      // ulang lagu: mulai salinan di elemen satunya, lalu silang-pudar
      const nama = musik.nama; musik.nama = null; s.musik(nama, true);
    }
    for (let i = 0; i < 2; i++) {
      const el = musik.el[i];
      const laju = musik.target[i] > musik.vol[i] ? dt / SILANG : dt / 1.2;
      musik.vol[i] += Math.max(-laju, Math.min(laju, musik.target[i] - musik.vol[i]));
      el.volume = Math.max(0, Math.min(1, musik.vol[i] * s.volMusik * musik.duck));
      if (musik.vol[i] <= 0.001 && musik.target[i] === 0 && !el.paused) el.pause();
    }
  };

  s.setJeda = function (b) {
    s.jeda = b;
    if (s.sedang && s.sedang.audio) { if (b) s.sedang.audio.pause(); else s.sedang.audio.play().catch(() => {}); }
  };

  // ---------- Efek bunyi sintetis ----------
  function nada(frek, dur, { tipe = 'sine', vol = 0.18, tunda = 0, keGema = false, geserKe = null } = {}) {
    if (!ac) return;
    const t = ac.currentTime + tunda;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tipe; o.frequency.setValueAtTime(frek, t);
    if (geserKe) o.frequency.exponentialRampToValueAtTime(geserKe, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); if (keGema) g.connect(gema);
    o.start(t); o.stop(t + dur + 0.05);
  }

  const PENTATONIK = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66];
  s.sfx = {
    pasir() { const f = PENTATONIK[(Math.random() * PENTATONIK.length) | 0]; nada(f, 0.5, { tipe: 'triangle', vol: 0.07, keGema: true }); nada(f * 2, 0.25, { vol: 0.025 }); },
    kumpul() { nada(880, 0.18, { vol: 0.14 }); nada(1318.5, 0.35, { vol: 0.14, tunda: 0.09, keGema: true }); },
    lolos() { nada(660, 0.12, { tipe: 'triangle', vol: 0.08 }); nada(990, 0.2, { tipe: 'triangle', vol: 0.08, tunda: 0.07 }); },
    kena() { nada(220, 0.3, { tipe: 'square', vol: 0.06, geserKe: 110 }); nada(160, 0.25, { vol: 0.15, geserKe: 70 }); },
    wus() { nada(200, 0.9, { tipe: 'sawtooth', vol: 0.03, geserKe: 1200 }); nada(400, 1.1, { vol: 0.05, geserKe: 1800, keGema: true }); },
    kilau() { [1046.5, 1318.5, 1568, 2093].forEach((f, i) => nada(f, 0.3, { vol: 0.06, tunda: i * 0.06, keGema: true })); },
    aman() { nada(1318.5, 0.12, { vol: 0.07 }); nada(1760, 0.2, { vol: 0.06, tunda: 0.06, keGema: true }); },
    pecah() { nada(900, 0.12, { vol: 0.12, geserKe: 1800 }); nada(1400, 0.18, { tipe: 'triangle', vol: 0.06, tunda: 0.04, keGema: true }); },
    kayuh() { nada(300, 0.35, { vol: 0.05, geserKe: 700 }); nada(600, 0.3, { tipe: 'triangle', vol: 0.03, tunda: 0.08, geserKe: 1200, keGema: true }); },
    hitung() { nada(740, 0.15, { tipe: 'triangle', vol: 0.12 }); },
    ayo() { nada(988, 0.35, { tipe: 'triangle', vol: 0.14, keGema: true }); },
    kaget() { nada(500, 0.25, { tipe: 'triangle', vol: 0.1, geserKe: 1400 }); },
    kepak() { nada(260, 0.3, { tipe: 'triangle', vol: 0.05, geserKe: 120 }); nada(520, 0.25, { vol: 0.02, tunda: 0.05, geserKe: 260, keGema: true }); },
    guruh() { nada(70, 1.4, { tipe: 'sawtooth', vol: 0.06, geserKe: 40 }); nada(110, 1.0, { tipe: 'sawtooth', vol: 0.04, tunda: 0.15, geserKe: 50, keGema: true }); },
    cebur() { nada(300, 0.6, { tipe: 'sawtooth', vol: 0.03, geserKe: 60 }); nada(900, 0.4, { vol: 0.04, geserKe: 200, tunda: 0.05 }); },
  };
})();
