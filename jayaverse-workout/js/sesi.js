// sesi.js — alur cerita per sesi (ditulis sebagai fungsi async) dan aturan permainan (bintang, rintangan, item).
// Waktu sesi hanya berjalan saat tidak dijeda. Saat kembali ke menu, semua penantian dibatalkan (BATAL).
(function () {
  const JW = window.JW = window.JW || {};
  const D = () => JW.dunia, G = () => JW.gerak, SU = () => JW.suara;

  const BATAL = { batal: true };
  const S = JW.sesi = { waktu: 0, token: 0, timer: [], syarat: [], kait: [], pantau: false, modus: null, lewatiKalibrasi: false };

  // ---------- Mesin waktu ----------
  S.tunggu = d => new Promise((res, rej) => S.timer.push({ t: S.waktu + d, res, rej, tok: S.token }));
  S.sampai = (fn, batas = Infinity) => new Promise((res, rej) => S.syarat.push({ fn, res, rej, batas: S.waktu + batas, tok: S.token }));
  // jalankan fn(dt) tiap bingkai selama `detik`; berhenti lebih awal kalau fn mengembalikan true
  S.selama = (detik, fn) => new Promise((res, rej) => S.kait.push({ fn, sisa: detik, res, rej, tok: S.token }));

  S.update = function (dt) {
    S.waktu += dt;
    const timer = S.timer; S.timer = [];
    for (const t of timer) (S.waktu >= t.t ? t.res() : S.timer.push(t));
    const syarat = S.syarat; S.syarat = [];
    for (const s of syarat) { if (s.fn()) s.res(true); else if (S.waktu >= s.batas) s.res(false); else S.syarat.push(s); }
    const kait = S.kait; S.kait = [];
    for (const k of kait) { k.sisa -= dt; if (k.fn(dt) === true || k.sisa <= 0) k.res(); else S.kait.push(k); }
    aturan(dt);
  };

  S.hentikan = function () {
    S.token++;
    for (const x of [...S.timer, ...S.syarat, ...S.kait]) x.rej(BATAL);
    S.timer = []; S.syarat = []; S.kait = [];
    S.pantau = false; S.modus = null;
    SU().diam();
  };

  S.jalankan = function (fn) {
    S.hentikan();
    S.waktu = 0;
    fn().catch(e => { if (e !== BATAL) { console.error(e); tampilGalat(e); } });
  };

  function tampilGalat(e) {
    const el = document.createElement('div');
    el.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:99;background:#a22;color:#fff;padding:8px 12px;border-radius:8px;font:14px sans-serif';
    el.textContent = 'Galat: ' + (e && e.message || e);
    document.body.appendChild(el);
  }

  // ucapkan satu baris naskah dan tunggu sampai selesai
  async function kata(id, jeda = 0.25) {
    const tok = S.token;
    await SU().bicara(id);
    if (tok !== S.token) throw BATAL;
    if (jeda) await S.tunggu(jeda);
  }
  const acak = a => a[(Math.random() * a.length) | 0];
  const santai = () => JW.main.tingkat === 'santai';
  function anti(pose, daftar, periode = 1.2) { const a = D().anti; a.tampil = true; a.pose = pose; a.daftar = daftar || null; a.periode = periode; }

  // ---------- Celetukan dengan jarak waktu ----------
  const terakhir = {};
  function celetuk(kunci, daftar, jarak) {
    if (terakhir[kunci] != null && S.waktu - terakhir[kunci] < jarak) return false;
    const urutan = (terakhir[kunci + '#'] || 0);
    if (SU().sela(daftar[urutan % daftar.length])) { terakhir[kunci] = S.waktu; terakhir[kunci + '#'] = urutan + 1; return true; }
    return false;
  }
  const PUJI = ['G-PUJI-1', 'G-PUJI-2', 'G-PUJI-3', 'G-PUJI-4', 'G-PUJI-5', 'G-PUJI-6', 'G-PUJI-7', 'G-PUJI-8'];
  const KENA = ['G-KENA-1', 'G-KENA-2', 'G-KENA-3', 'G-KENA-4'];
  const LAMBAT = ['G-LAMBAT-1', 'G-LAMBAT-2', 'G-LAMBAT-3', 'G-LAMBAT-4'];

  // ---------- Aturan permainan (dipanggil tiap bingkai) ----------
  let tLambat = 0;
  const tHilang = [0, 0];
  function aturan(dt) {
    const st = JW.main.status;
    G().aktif().forEach((p, i) => {
      const s = st.pemain[i];
      // bintang habis: terisi lagi setelah jalan ±5 detik (permainan tidak pernah berhenti)
      if (s.bintang === 0) {
        if (p.kecepatan > 0.3) s.pulih += dt;
        if (s.pulih >= 5) {
          s.bintang = 3; s.pulih = 0; SU().sfx.kilau();
          const L = D().tataLetak(); D().kilauDi(L.hud.x + L.hud.w * 0.3, L.hud.y + L.hud.h * 0.4, 16);
          celetuk('pulih', ['G-BINTANG-PULIH-1'], 3);
        }
      }
      // pemain hilang dari kamera
      tHilang[i] = (G().mode === 'kamera' && !p.terlihat) ? tHilang[i] + dt : 0;
    });
    // Telur Fajar: hangat karena langkah, mendingin pelan kalau semua berhenti
    st.hangat = Math.max(0, st.hangat - dt * 0.025);
    if (D().hud.telur != null) D().hud.telur += (st.hangat - D().hud.telur) * Math.min(1, dt * 3);
    if (!S.pantau) { tLambat = 0; return; }
    tLambat = G().tim.kecepatan < 0.15 ? tLambat + dt : 0;
    if (tLambat > 7 && celetuk('lambat', LAMBAT, 14)) tLambat = 0;
    if (Math.max(...tHilang) > 3) celetuk('hilang', ['G-TAK-TERLIHAT-2'], 12);
    if (D().hud.telur != null && st.hangat < 0.2) celetuk('redup', ['G-TELUR-REDUP-1'], 30);
  }

  // dipanggil gerak.js setiap kali seorang pemain melangkah
  S.saatLangkah = function (p) {
    const st = JW.main.status;
    st.hangat = Math.min(1, st.hangat + 0.035 / G().jumlah);
    if (S.modus === 'gerbang') D().gerbang = Math.min(1, D().gerbang + 1 / (14 * G().jumlah));
    if (S.modus === 'pasir') { SU().sfx.pasir(); D().notPasir(p.i); }
  };

  function kena(i) {
    const s = JW.main.status.pemain[i];
    if (s.bintang === 0) return;
    s.bintang--; JW.main.status.kena++;
    D().merah = 1; D().goyang = 1; SU().sfx.kena();
    if (s.bintang === 0) { s.pulih = 0; SU().diam(); SU().sela('G-BINTANG-HABIS-1'); }
    else if (Math.random() < 0.6) celetuk('kena', KENA, 5);
  }

  // ---------- Rintangan & item ----------
  // Dua kelapa menggelinding di dua lajur, menyisakan satu lajur aman (kiri atau kanan).
  function kelapa(aman, T) {
    const lajur = [-1, 0, 1].filter(l => l !== aman);
    // ikon panah tetap tampil sampai kelapa tiba (kecepatan tiba ikut irama langkah, jadi waktunya tidak tetap)
    const isyarat = D().tampilIsyarat(aman < 0 ? 'panah-kiri' : 'panah-kanan', T * 3);
    SU().sela(aman < 0 ? acak(['G-KIRI-1', 'G-KIRI-2']) : acak(['G-KANAN-1', 'G-KANAN-2']));
    anti(aman < 0 ? 'geser-kiri' : 'geser-kanan');
    lajur.forEach((l, k) => D().tambahObjek({
      lembar: 'pantai', sprite: o => 'kelapa-' + (1 + (Math.floor(o.umur * 7) % 4)), lajur: l, durasi: T, ukuran: 0.22, loncat: true,
      saatTiba: k ? null : () => {
        if (D().isyarat === isyarat) isyarat.dur = Math.min(isyarat.dur, isyarat.t + 0.3);
        let lolos = 0;
        G().aktif().forEach((p, i) => { if (lajur.includes(p.geser)) kena(i); else lolos++; });
        if (lolos) {
          SU().sfx.lolos(); JW.main.status.lolos++;
          if (lolos === 2 && G().jumlah === 2 && Math.random() < 0.5) celetuk('duo', ['G-PUJI-DUO-1', 'G-PUJI-DUO-2', 'G-PUJI-DUO-3'], 10);
          else if (Math.random() < 0.4) celetuk('puji', PUJI, 6);
        }
      },
    }));
  }

  // Kerang/bintang laut berkilau di kiri atau kanan atas: diraih dengan tangan di sisi itu.
  function kerang(sisi, T) {
    D().tambahObjek({
      lembar: 'pantai', sprite: acak(['kerang', 'bintang-laut']), lajur: sisi, tinggi: 0.85, ukuran: 0.16, durasi: T,
      cahaya: 'rgba(255,225,130,.9)', dNilai: 0.02,
      saatDekat: o => {
        if (o.d > 0.4) return;
        const raih = G().aktif().some(p => (sisi < 0 ? p.raihKiri : p.raihKanan));
        if (!raih) return;
        o.terkumpul = true; o.tk = 0; o.dinilai = true;
        JW.main.status.kerang++; SU().sfx.kumpul(); D().kilauDi(o.px, o.py - o.pu / 2, 14);
        D().teksApung('+1', o.px, o.py - o.pu);
        if (Math.random() < 0.3) celetuk('puji', PUJI, 6);
      },
    });
  }

  // jalan beberapa detik tanpa rintangan
  const jalanSelama = d => S.selama(d, () => {});

  async function hitungMundur() {
    for (const [id, t] of [['G-HITUNG-3', '3'], ['G-HITUNG-2', '2'], ['G-HITUNG-1', '1']]) {
      SU().sfx.hitung(); D().teksApung(t, D().W / 2, D().H * 0.4, '#fff'); SU().bicara(id);
      await S.tunggu(0.9);
    }
    SU().sfx.ayo(); D().teksApung('Ayo!', D().W / 2, D().H * 0.4, '#ffd35a'); SU().bicara('G-HITUNG-AYO');
    await S.tunggu(0.7);
  }

  // ---------- Sesi 0: Ruang Gerbang → Lobi Pelangi ----------
  async function kalibrasi() {
    const g = G();
    if (g.mode !== 'kamera') { await S.tunggu(0.8); return; }
    let ulang = 0;
    S.lewatiKalibrasi = false;
    for (;;) {
      const beres = await S.sampai(() => {
        for (const p of g.aktif()) if (!p.terkalibrasi && p.tSiap >= 1.0) { g.kalibrasi(p); SU().sfx.kilau(); }
        if (S.lewatiKalibrasi) g.aktif().forEach(p => { if (!p.terkalibrasi) g.kalibrasi(p); });
        return g.aktif().every(p => p.terkalibrasi);
      }, 12);
      if (beres) return;
      await kata(ulang++ === 0 ? 'A-00-KALIBRASI-2' : 'G-TAK-TERLIHAT-1');
    }
  }

  const PANAS = [
    ['A-00-PANAS-1', ['regang'], p => p.duaTangan],
    ['A-00-PANAS-2', ['kepak', 'regang']],
    ['A-00-PANAS-3', ['bicara']],
    ['A-00-PANAS-4', ['geser-kiri', 'geser-kanan'], p => p.geser !== 0],
    ['A-00-PANAS-5', ['regang', 'jempol']],
    ['A-00-PANAS-6', ['lompat-kodok', 'jalan'], p => p.lompat],
  ];

  async function sesi0() {
    const d = D();
    d.aturLatar('gerbang'); d.dalamPermainan = true;
    SU().musik('musik-zona0-lobi');
    anti('lambai'); await kata('A-00-SAMBUT-1');
    anti('bicara'); await kata('A-00-SAMBUT-2');
    await kata('A-00-AMAN-1');

    d.kameraBesar = true;
    if (G().jumlah === 2) await kata('A-00-KALIBRASI-DUO');
    await kata('A-00-KALIBRASI-1');
    await kalibrasi();
    d.kameraBesar = false;
    anti('jempol'); await kata('A-00-KALIBRASI-OK');

    anti('bicara'); await kata('A-00-PANAS-INTRO');
    const lama = santai() ? 4 : 3;
    for (const [id, pose, cek] of PANAS) {
      anti(pose[0], pose.length > 1 ? pose : null, 1.0);
      await kata(id, 0);
      let sudah = false;
      await S.selama(lama, () => {
        if (!sudah && cek && G().aktif().some(cek)) {
          sudah = true; SU().sfx.kilau(); d.kilauDi(d.W * 0.5, d.H * 0.45, 18);
        }
      });
    }
    anti('jempol'); await kata('A-00-PANAS-SELESAI');

    // melangkah masuk Gerbang Jaya
    anti('jalan'); S.modus = 'gerbang'; S.pantau = true;
    await kata('A-00-GERBANG-1');
    await S.sampai(() => d.gerbang >= 1);
    S.modus = null;
    SU().sfx.wus(); d.kilat = 1.3;
    await S.tunggu(0.4);

    // Lobi Pelangi
    d.aturLatar('video', 'zona0-lobi-a', { x: 0.5, y: 0.47 });
    anti('jalan');
    await kata('A-00-GERBANG-2');
    d.bubu.tampil = true; d.bubu.pose = 'membungkuk';
    await kata('B-00-KENALAN');
    d.bubu.pose = 'senang';
    anti('bicara'); await kata('A-00-BUKU');
    anti('jalan'); await jalanSelama(4);
    d.hud.telur = JW.main.status.hangat; d.bubu.pose = 'bangga';
    await kata('B-00-PERIBAHASA');
    d.bubu.tampil = false;
    await jalanSelama(2.5);
    S.pantau = false;
    SU().sfx.wus(); d.kilat = 1.3;
    await S.tunggu(0.4);
  }

  // ---------- Sesi 1: Pantai Pasir Bernyanyi ----------
  async function sesi1() {
    const d = D();
    d.dalamPermainan = true;
    d.aturLatar('video', 'zona1-pantai-a', { x: 0.72, y: 0.5 });
    if (d.hud.telur == null) d.hud.telur = JW.main.status.hangat;
    SU().musik('musik-zona1-pantai');
    const t0 = S.waktu;
    const matahari = S.selama(1e9, () => { d.hud.matahari = Math.min(1 / 6, (S.waktu - t0) / 110 / 6); });
    matahari.catch(() => {});
    S.modus = 'pasir'; S.pantau = true;
    const T = santai() ? 3.4 : 2.6, jarak = santai() ? 4.2 : 3.0;

    anti('lambai'); await kata('A-01-BUKA-1');
    anti('jalan'); await kata('A-01-BUKA-2');
    await jalanSelama(3);
    d.kakaktua = { t: 0, dur: 4.5, cermin: false };
    await kata('K-01-KABAR');
    anti('bicara'); await kata('A-01-TUJUAN');

    // belajar geser
    anti('geser-kiri', ['geser-kiri', 'geser-kanan'], 0.9);
    await kata('A-01-AJAR-GESER');
    const urutGeser = santai() ? [-1, 1, 1, -1] : [-1, 1, 1, -1, 1, -1];
    for (const a of urutGeser) { kelapa(a, T); await S.tunggu(jarak); }
    anti('jalan'); await S.tunggu(T * 0.6);

    // raih kerang
    anti('regang'); SU().bicara('G-TANGAN-ATAS-1'); d.tampilIsyarat('sentuh', 2.5);
    for (const s of [-1, 1, -1]) { kerang(s, T * 1.1); await S.tunggu(jarak * 0.8); }
    anti('jalan'); await S.tunggu(T * 0.6);

    // campuran
    const campur = santai() ? [['k', 1], ['r', -1], ['k', -1]] : [['k', 1], ['r', -1], ['k', -1], ['r', 1], ['k', 1]];
    for (const [j, s] of campur) { if (j === 'k') kelapa(s, T); else { kerang(s, T * 1.1); anti('regang'); } await S.tunggu(jarak); }
    anti('jalan'); await S.tunggu(T);

    // kepiting kelapa membawa telur
    d.kepiting = { d: 1.1, dTarget: 0.75, lajur: 0, bawaTelur: true };
    anti('bicara'); await kata('A-01-KEPITING');
    anti('jalan');
    d.bubu.tampil = true; d.bubu.pose = 'jelaskan';
    await kata('B-01-FAKTA');
    d.bubu.tampil = false;

    // kejar!
    anti('lari'); await kata('A-01-KEJAR', 0.1);
    await hitungMundur();
    d.kejar = 0;
    const ambangLari = santai() ? 0.8 : 1.05;
    let tSeru = 0;
    await S.selama(santai() ? 10 : 12, (dt) => {
      const v = G().tim.kecepatan;
      d.kejar = Math.min(1, d.kejar + dt * (v > ambangLari ? 0.11 : v > 0.4 ? 0.03 : 0));
      d.kepiting.dTarget = 0.8 - 0.45 * d.kejar;
      tSeru += dt;
      if (tSeru > 4 && v < ambangLari) { tSeru = 0; SU().sela(acak(['G-LARI-1', 'G-LARI-2'])); }
      return d.kejar >= 1;
    });

    // puncak: kepiting kaget, telur jatuh ke laut
    const L = d.tataLetak();
    const pk = d.proyeksi(d.kepiting.d, 0, 0, L);
    const uk = d.H * 0.9 * pk.f;
    d.kepiting.kaget = 0; d.kepiting.bawaTelur = false; SU().sfx.kaget();
    d.telurTerbang = { t: 0, dur: 1.3, x0: pk.x, y0: pk.y - uk * 0.85, x1: d.W * 0.2, y1: d.H * 0.62 };
    d.kejar = null;
    anti('tertawa'); await kata('A-01-PUNCAK');
    d.kepiting.dTarget = 1.3;
    anti('jalan'); SU().sela('G-PELAN-2');
    await jalanSelama(4);
    d.kepiting = null;
    anti('lambai'); await kata('A-01-TUTUP');
    S.pantau = false; S.modus = null;
    await S.tunggu(0.6);
  }

  S.mulaiPermainan = function (mulaiDari) {
    S.jalankan(async () => {
      if (mulaiDari !== 'S1') await sesi0();
      await sesi1();
      JW.main.selesai();
    });
  };
})();
