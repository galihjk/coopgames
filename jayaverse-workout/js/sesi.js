// sesi.js — alur cerita per sesi (ditulis sebagai fungsi async) dan aturan permainan (bintang, rintangan, item).
// Waktu sesi hanya berjalan saat tidak dijeda. Saat kembali ke menu, semua penantian dibatalkan (BATAL).
(function () {
  const JW = window.JW = window.JW || {};
  const D = () => JW.dunia, G = () => JW.gerak, SU = () => JW.suara;

  const BATAL = { batal: true };
  const S = JW.sesi = { batasGerbang: 1, waktu: 0, token: 0, timer: [], syarat: [], kait: [], pantau: false, modus: null, lewatiKalibrasi: false };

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
    S.pantau = false; S.modus = null; S.zona = 0; S.kejarKayuh = false; S.kejarKepak = false; S.keranjang = null; G().majuTangan = null;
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
  const nP = () => Math.max(1, G().aktif().length);   // jumlah pemain yang sedang ikut

  // pemain gabung/keluar di tengah permainan (dipanggil gerak.js lewat main.js)
  S.saatGabung = function (p) {
    const s = JW.main.status.pemain[p.i];
    if (s.bintang === 0) { s.bintang = 3; s.pulih = 0; }
    SU().sfx.kilau(); SU().sfx.ayo();
    D().teksApung('Pemain ' + (p.i + 1) + ' bergabung!', D().W / 2, D().H * 0.3, '#ffd35a');
    SU().sela('G-GABUNG-1');
  };
  S.saatKeluar = function (p) {
    D().teksApung('Pemain ' + (p.i + 1) + ' istirahat', D().W / 2, D().H * 0.3, '#ffffff');
    SU().sela('G-KELUAR-1');
  };
  // langkah per pemain untuk mencapai Gerbang Jaya
  const LANGKAH_GERBANG = () => (santai() ? 8 : 12);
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
    tHilang[0] = tHilang[1] = 0;
    G().aktif().forEach(p => {
      const i = p.i, s = st.pemain[i];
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
      tHilang[i] = (G().mode === 'kamera' && !p.terlihat) ? p.tHilang : 0;
    });
    // Matahari Jingga: zona n bergerak dari (n-1)/6 ke n/6 sepanjang perkiraan lama zona itu
    if (S.zona) D().hud.matahari = Math.min(1, S.zona / 6, (S.zona - 1) / 6 + (S.waktu - S.tZona) / S.lamaZona / 6);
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
    st.hangat = Math.min(1, st.hangat + 0.035 / nP());
    if (S.modus === 'gerbang') D().gerbangTarget = Math.min(S.batasGerbang, D().gerbangTarget + 1 / (LANGKAH_GERBANG() * nP()));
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

  // dipanggil gerak.js tiap kali seorang pemain mengayuh
  S.saatKayuh = function () {
    if (S.modus !== 'laut' && S.modus !== 'danau') return;
    SU().sfx.kayuh(); if (S.modus === 'laut') D().gelembungNaik(5);
    if (S.kejarKayuh && D().kejar != null) D().kejar = Math.min(1, D().kejar + 0.075 / Math.sqrt(nP()));
  };

  // dipanggil gerak.js tiap kali seorang pemain meraih ke atas (panjat)
  S.saatPanjat = function () {
    if (S.modus !== 'lereng') return;
    SU().sfx.pasir();
  };

  // dipanggil gerak.js tiap kali seorang pemain mengepakkan tangan
  S.saatKepak = function () {
    if (S.modus !== 'langit') return;
    SU().sfx.kepak();
    if (S.kejarKepak && D().kejar != null) D().kejar = Math.min(1, D().kejar + 0.07 / Math.sqrt(nP()));
  };

  // dipanggil gerak.js tiap kali seorang pemain melempar: buah terbang ke keranjang bayi komodo yang sedang menunggu
  S.saatLempar = function (p) {
    const kr = S.keranjang;
    if (!kr || kr.dinilai || kr.terisi || kr.px == null || kr.d > 0.35) return;
    kr.terisi = true;
    const d = D(), wl = G().wilayah(p);
    SU().sfx.wus();
    d.buahTerbang.push({ t: 0, dur: 0.7, nama: acak(['buah-naga', 'mangga']), x0: d.W * wl.pusat, y0: d.H * 0.92,
      x1: kr.px, y1: kr.py - kr.pu * 0.6,
      saatTiba: () => {
        JW.main.status.buah++; SU().sfx.kumpul();
        d.kilauDi(kr.px, kr.py - kr.pu * 0.6, 14); d.teksApung('+1', kr.px, kr.py - kr.pu);
        kr.dinilai = true; kr.hilangSegera = true;
        if (Math.random() < 0.35) celetuk('puji', PUJI, 6);
      } });
  };

  // mulai zona: latar video, musik, Matahari Jingga
  function mulaiZona(n, klip, vp, faktor, musik, lama) {
    const d = D();
    d.dalamPermainan = true;
    d.aturLatar('video', klip, vp, faktor);
    if (d.hud.telur == null) d.hud.telur = JW.main.status.hangat;
    SU().musik(musik);
    S.zona = n; S.tZona = S.waktu; S.lamaZona = lama;
  }
  async function tutupZona() {
    S.pantau = false; S.modus = null; G().majuTangan = null; D().badaiTarget = 0;
    SU().sfx.wus(); D().kilat = 1.3;
    await S.tunggu(0.5);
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
    if (nP() === 2) await kata('A-00-KALIBRASI-DUO');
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
    const ikonJejak = d.tampilIsyarat('jejak', 1e9);
    // selama Kak Anti bicara gerbang hanya boleh mendekat setengah jalan, supaya tidak menunggu di depan gerbang
    S.batasGerbang = 0.5;
    await kata('A-00-GERBANG-1', 0);
    S.batasGerbang = 1;
    // pengingat kalau belum ada yang melangkah
    let tDiam = 0, nIngat = 0;
    const langkahAwal = () => G().aktif().reduce((a, p) => a + p.langkah, 0);
    let terakhir = langkahAwal();
    await S.selama(1e9, (dt) => {
      const kini = langkahAwal();
      if (kini !== terakhir) { terakhir = kini; tDiam = 0; } else tDiam += dt;
      if (tDiam > 4) { tDiam = 0; SU().sela(['G-TERUS-JALAN-1', 'G-TERUS-JALAN-2'][nIngat++ % 2]); }
      return d.gerbang >= 0.97;
    });
    if (d.isyarat === ikonJejak) d.isyarat = null;
    S.modus = null;
    SU().sfx.wus(); d.mulaiTransisi(1.1);
    await S.tunggu(1.05);

    // Lobi Pelangi
    d.aturLatar('video', 'zona0-lobi-a', { x: 0.5, y: 0.47 }, 1.7);
    anti('jalan');
    await kata('A-00-GERBANG-2');
    d.bubu.tampil = true; d.bubu.pose = 'membungkuk';
    await kata('B-00-KENALAN');
    await J().alur.lobi();   // bagian Lobi milik judul: buku yang dibuka, peribahasa pembuka
    await jalanSelama(2.5);
    S.pantau = false;
    SU().sfx.wus(); d.kilat = 1.3;
    await S.tunggu(0.4);
  }

  // ---------- Judul (cerita) ----------
  // Tiap judul = folder judul/<id>/ berisi alur.js, naskah.json, gambar/, musik/, suara/, video/. Daftarnya di
  // judul/daftar.js. alur.js memanggil JW.judul.daftar({...}); fungsi buat(alat) menerima alat bersama di bawah.
  const J = () => JW.judul.aktif;
  JW.judul = {
    terdaftar: {}, aktif: null,
    daftar(def) { this.terdaftar[def.id] = def; },
    alat: { JW, D, G, SU, S, kata, acak, santai, nP, anti, celetuk, PUJI, KENA, kena, mulaiZona, tutupZona, jalanSelama, hitungMundur },
  };

  S.mulaiPermainan = function (mulaiDari) {
    const j = J();
    const URUTAN = [['S0', sesi0], ...j.alur.urutan];
    S.jalankan(async () => {
      const awal = Math.max(0, URUTAN.findIndex(([k]) => k === mulaiDari));
      for (const [, fn] of URUTAN.slice(awal)) await fn();
      JW.main.selesai(j.berikutnya);
    });
  };
})();
