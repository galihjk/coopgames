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

  // ---------- Rintangan & item ----------
  // Dua kelapa menggelinding di dua lajur, menyisakan satu lajur aman (kiri atau kanan).
  const KELAPA = { lembar: 'pantai', sprite: o => 'kelapa-' + (1 + (Math.floor(o.umur * 7) % 4)), ukuran: 0.22, loncat: true, tinggi: 0, ikon: { lembar: 'pantai', nama: 'kelapa-1' } };
  const UBUR = { lembar: 'pantai', sprite: 'ubur-ubur', ukuran: 0.24, loncat: true, tinggi: 0.3, ikon: { lembar: 'pantai', nama: 'ubur-ubur' } };
  const kelapa = (aman, T) => rintanganLajur(aman, T, KELAPA);
  const uburUbur = (aman, T) => rintanganLajur(aman, T, UBUR);

  function rintanganLajur(aman, T, J) {
    const lajur = [-1, 0, 1].filter(l => l !== aman);
    // ikon panah tetap tampil sampai kelapa tiba (kecepatan tiba ikut irama langkah, jadi waktunya tidak tetap)
    const isyarat = D().tampilIsyarat(aman < 0 ? 'panah-kiri' : 'panah-kanan', T * 3);
    SU().sela(aman < 0 ? acak(['G-KIRI-1', 'G-KIRI-2']) : acak(['G-KANAN-1', 'G-KANAN-2']));
    anti(aman < 0 ? 'geser-kiri' : 'geser-kanan');
    const papan = D().tampilLajur('kelapa', aman, null, J.ikon);
    lajur.forEach((l, k) => D().tambahObjek({
      lembar: J.lembar, sprite: J.sprite, lajur: l, durasi: T, ukuran: J.ukuran, loncat: J.loncat, tinggi: J.tinggi, jejak: true,
      saatTiba: k ? null : () => {
        if (D().isyarat === isyarat) isyarat.dur = Math.min(isyarat.dur, isyarat.t + 0.3);
        // kelapa lewat: sorot lajur tengah supaya pemain kembali ke tengah
        if (D().lajur === papan) D().tampilLajur('tengah', 0, 1.6);
        let lolos = 0;
        G().aktif().forEach(p => { if (lajur.includes(p.geser)) kena(p.i); else lolos++; });
        if (lolos) {
          SU().sfx.lolos(); JW.main.status.lolos++;
          if (lolos === 2 && nP() === 2 && Math.random() < 0.5) celetuk('duo', ['G-PUJI-DUO-1', 'G-PUJI-DUO-2', 'G-PUJI-DUO-3'], 10);
          else if (Math.random() < 0.4) celetuk('puji', PUJI, 6);
        }
      },
    }));
  }

  // Kilat dari awan badai: dua lajur tersambar, satu lajur aman (pola sama dengan kelapa).
  const KILAT = { lembar: 'bakau', sprite: 'kilat', ukuran: 0.42, loncat: false, tinggi: 0.35, ikon: { lembar: 'bakau', nama: 'kilat' } };
  function kilat(aman, T) {
    rintanganLajur(aman, T, KILAT);
    D().kilat = Math.max(D().kilat, 0.35); SU().sfx.guruh();
  }

  // Awan badai: seperti gelembung, melayang di depan menunggu ditepis kursor tangan sampai buyar.
  function awanBadai(lajur, T) {
    if (lajur === 0 && nP() === 2) lajur = acak([-1, 1]);
    D().tambahObjek({
      lembar: 'bakau', sprite: 'awan-badai', lajur, tinggi: 0.72, ukuran: 0.34, durasi: T,
      cahaya: 'rgba(150,140,220,.6)', dNilai: -0.05, hover: { d: 0.15, lama: santai() ? 3.5 : 2.5 }, hoverT: 0,
      saatDekat: o => {
        if (o.d > 0.3 || o.px == null) return;
        const r = Math.max(D().H * 0.11, o.pu * 0.75), cy = o.py - o.pu / 2;
        const kena = G().aktif().some(p => p.tangan.some(c => c.ada && Math.hypot(c.x * D().W - o.px, c.y * D().H - cy) < r));
        if (!kena) return;
        o.dinilai = true; o.d = -1;
        JW.main.status.awan++; SU().sfx.wus();
        D().partikelBaru({ jenis: 'sprite', lembar: 'bakau', nama: 'awan-buyar', x: o.px, y: cy, umur: 0.7, ukuran: o.pu / D().H * 1.3 });
        D().kilauDi(o.px, cy, 10, '#e6e2ff'); D().teksApung('+1', o.px, cy - o.pu * 0.5);
        if (Math.random() < 0.3) celetuk('puji', PUJI, 6);
      },
    });
  }

  // Keranjang bayi komodo di tepi jalan: berhenti di dekat pemain dan menunggu dilempari buah (satu lemparan siapa saja).
  function keranjang(sisi, T) {
    S.keranjang = D().tambahObjek({
      lembar: 'savana', sprite: 'bayi-komodo', lajur: sisi * 1.3, tinggi: 0.05, ukuran: 0.42, durasi: T,
      cahaya: 'rgba(255,220,140,.7)', dNilai: -0.05, hover: { d: 0.12, lama: santai() ? 4 : 3 }, hoverT: 0,
      saatDekat: o => { if (o.hilangSegera) o.d = -1; },
    });
    D().tampilIsyarat('lempar', T * 2);
    SU().sela(acak(['G-LEMPAR-1', 'G-LEMPAR-2']));
  }
  const SEMAK = { lembar: 'savana', sprite: 'semak', ukuran: 0.2 };
  const BATU = { lembar: 'savana', sprite: 'batu', ukuran: 0.2, loncat: true, tinggi: 0, ikon: { lembar: 'savana', nama: 'batu' } };

  // latihan gerak tangan: Kak Anti mengingatkan kalau tidak ada gerakan (penghitung = nama properti, mis. 'panjatN')
  async function latihanTangan(lama, penghitung, ingat) {
    let awal = G().aktif().reduce((a, p) => a + p[penghitung], 0), tDiam = 0, n = 0;
    await S.selama(lama, (dt) => {
      const k = G().aktif().reduce((a, p) => a + p[penghitung], 0);
      if (k !== awal) { awal = k; tDiam = 0; } else tDiam += dt;
      if (tDiam > 3.5) { tDiam = 0; SU().sela(ingat[n++ % ingat.length]); }
    });
  }

  // Interval lari cepat mengikuti kawanan komodo: bar terisi kalau tim berlari kencang. Tidak ada hukuman.
  async function intervalLari(lama) {
    const d = D();
    anti('lari'); d.kejar = 0; d.kejarIkon = { lembar: 'savana', nama: 'komodo-1' };
    SU().sela(acak(['G-LARI-1', 'G-LARI-2']));
    let tIngat = 0;
    await S.selama(lama, (dt) => {
      const v = G().tim.kecepatan;
      if (v > 1.15) d.kejar = Math.min(1, d.kejar + dt / (lama * 0.7));
      if (d.kawanan) d.kawanan.dTarget = 0.7 - 0.3 * Math.min(1, v / 1.4);
      tIngat += dt;
      if (tIngat > 4 && v < 1.15) { tIngat = 0; SU().sela(acak(['G-LARI-1', 'G-LARI-2'])); }
    });
    const berhasil = d.kejar >= 0.6;
    d.kejar = null; d.kejarIkon = null;
    if (berhasil) celetuk('puji', PUJI, 3);
    if (d.kawanan) d.kawanan.dTarget = 0.5;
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

  // Gelembung berisi sampah: mendekat lalu melayang di depan (lajur -2 / 0 / 2 = kiri, tengah, kanan) menunggu
  // disentuh kursor tangan. Yang tidak dipecahkan hanyut lewat tanpa hukuman.
  function gelembung(lajur, T) {
    // berdua: lajur tengah persis di batas wilayah tangan P1/P2, jadi digeser sedikit ke salah satu sisi
    if (lajur === 0 && nP() === 2) lajur = acak([-1, 1]);
    D().tambahObjek({
      lembar: 'pantai', sprite: acak(['gelembung-botol', 'gelembung-plastik']), lajur, tinggi: 0.7, ukuran: 0.3, durasi: T,
      cahaya: 'rgba(170,230,255,.8)', dNilai: -0.05, hover: { d: 0.15, lama: santai() ? 3.5 : 2.5 }, hoverT: 0,
      saatDekat: o => {
        if (o.d > 0.3 || o.px == null) return;
        const r = Math.max(D().H * 0.1, o.pu * 0.7), cy = o.py - o.pu / 2;
        const kena = G().aktif().some(p => p.tangan.some(c => c.ada && Math.hypot(c.x * D().W - o.px, c.y * D().H - cy) < r));
        if (!kena) return;
        o.dinilai = true; o.d = -1;
        JW.main.status.gelembung++; SU().sfx.pecah();
        D().partikelBaru({ jenis: 'sprite', lembar: 'pantai', nama: 'gelembung-pecah', x: o.px, y: cy, umur: 0.5, ukuran: o.pu / D().H * 1.2 });
        D().kilauDi(o.px, cy, 10, '#bff3ff'); D().teksApung('+1', o.px, cy - o.pu * 0.5);
        if (Math.random() < 0.3) celetuk('puji', PUJI, 6);
      },
    });
  }

  // Rintangan selebar jalan: akar (lompat) atau dahan rendah (jongkok). Dinilai per pemain: lolos kalau sempat
  // melompat/jongkok saat rintangan sudah dekat.
  function rintanganPenuh(jenis, T, ganti) {
    const lompat = jenis === 'lompat';
    const isyarat = D().tampilIsyarat(lompat ? 'lompat' : 'jongkok', T * 3);
    SU().sela(lompat ? acak(['G-LOMPAT-1', 'G-LOMPAT-2']) : acak(['G-JONGKOK-1', 'G-JONGKOK-2']));
    anti(lompat ? 'lompat' : 'jongkok');
    const lolos = [false, false];
    isyarat.lolos = lolos;   // tanda ✓ per pemain di bawah ikon
    [-1, 0, 1].forEach((l, k) => D().tambahObjek({
      lembar: ganti ? ganti.lembar : 'bakau', sprite: ganti ? ganti.sprite : (lompat ? 'akar' : 'dahan'), lajur: l, durasi: T,
      tinggi: lompat ? 0 : 0.72, ukuran: ganti ? ganti.ukuran : (lompat ? 0.2 : 0.24),
      dNilai: -0.03,
      saatDekat: k ? null : o => { if (o.d < 0.25) G().aktif().forEach(p => { if (!lolos[p.i] && (lompat ? p.lompat : p.jongkok)) { lolos[p.i] = true; SU().sfx.aman(); } }); },
      saatTiba: k ? null : () => {
        if (D().isyarat === isyarat) isyarat.dur = Math.min(isyarat.dur, isyarat.t + 0.3);
        let n = 0;
        G().aktif().forEach(p => { if (lolos[p.i] || (lompat ? p.lompat : p.jongkok)) n++; else kena(p.i); });
        if (n) {
          SU().sfx.lolos(); JW.main.status.lolos++;
          if (n === 2 && nP() === 2 && Math.random() < 0.5) celetuk('duo', ['G-PUJI-DUO-1', 'G-PUJI-DUO-2', 'G-PUJI-DUO-3'], 10);
          else if (Math.random() < 0.4) celetuk('puji', PUJI, 6);
        }
      },
    }));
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
    d.aturLatar('video', 'zona1-pantai-a', { x: 0.72, y: 0.5 }, 1.15);
    if (d.hud.telur == null) d.hud.telur = JW.main.status.hangat;
    SU().musik('musik-zona1-pantai');
    S.zona = 1; S.tZona = S.waktu; S.lamaZona = 110;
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
    d.telurTerbang = { t: 0, dur: 1.3, x0: pk.x, y0: pk.y - uk * 0.8, x1: d.W * 0.2, y1: d.H * 0.62 };
    d.kejar = null;
    anti('tertawa'); await kata('A-01-PUNCAK');
    d.kepiting.dTarget = 1.3;
    anti('jalan'); SU().sela('G-PELAN-2');
    await jalanSelama(4);
    d.kepiting = null;
    anti('lambai'); await kata('A-01-TUTUP');
    await tutupZona();
  }

  // ---------- Sesi 2: Kota Karang Cahaya ----------
  async function sesi2() {
    const d = D();
    mulaiZona(2, 'zona2-karang-a', { x: 0.5, y: 0.58 }, 1.2, 'musik-zona2-karang', 120);
    S.modus = 'laut'; S.pantau = true; G().majuTangan = 'kayuh';
    const T = santai() ? 3.4 : 2.6, jarak = santai() ? 4.2 : 3.0;

    anti('lambai'); await kata('A-02-BUKA-1');
    anti('kayuh'); await kata('A-02-BUKA-2');
    // latihan kayuh sambil jalan
    let kayuhAwal = G().aktif().reduce((a, p) => a + p.kayuhN, 0), tDiam = 0, nIngat = 0;
    await S.selama(santai() ? 8 : 6, (dt) => {
      const k = G().aktif().reduce((a, p) => a + p.kayuhN, 0);
      if (k !== kayuhAwal) { kayuhAwal = k; tDiam = 0; } else tDiam += dt;
      if (tDiam > 3.5) { tDiam = 0; SU().sela(['G-KAYUH-1', 'G-KAYUH-2'][nIngat++ % 2]); }
    });
    d.bubu.tampil = true; d.bubu.pose = 'senang';
    await kata('B-02-PERIBAHASA');
    d.bubu.tampil = false;

    // pecahkan gelembung sampah
    anti('regang'); d.tampilTangan = true;
    await kata('A-02-AJAR-GELEMBUNG');
    const pola = santai() ? [-2, 2, 0, 2, -2, 0] : [-2, 2, 0, 2, -2, 0, -2, 2];
    for (const l of pola) { gelembung(l, T * 1.1); await S.tunggu(jarak * 0.8); }
    await S.tunggu(T * 1.2);
    d.tampilTangan = false;
    anti('jalan');
    d.bubu.tampil = true; d.bubu.pose = 'jelaskan';
    await kata('B-02-FAKTA');
    d.bubu.tampil = false;

    // ubur-ubur
    anti('geser-kiri', ['geser-kiri', 'geser-kanan'], 0.9);
    await kata('A-02-UBUR');
    for (const a of (santai() ? [1, -1, 1] : [1, -1, -1, 1, -1])) { uburUbur(a, T); await S.tunggu(jarak); }
    anti('jalan'); await S.tunggu(T * 0.6);

    // campuran
    d.tampilTangan = true;
    const campur = santai() ? [['g', -2], ['u', -1], ['g', 2], ['u', 1]] : [['g', -2], ['u', -1], ['g', 2], ['u', 1], ['g', 0], ['u', -1]];
    for (const [j, x] of campur) { if (j === 'g') { gelembung(x, T * 1.1); anti('regang'); } else uburUbur(x, T); await S.tunggu(jarak); }
    await S.tunggu(T);
    d.tampilTangan = false;

    // kejar Telur Fajar yang hanyut: kayuh sekuat tenaga
    d.telurDepan = { d: 1.2, dTarget: 0.75, lajur: 0, tinggi: 0.5, ayun: true };
    anti('kayuh'); SU().bicara('G-KAYUH-2');
    await S.tunggu(1.5);
    d.kejar = 0; d.kejarIkon = { telur: true }; S.kejarKayuh = true;
    let tIngat = 0;
    await S.selama(santai() ? 13 : 15, (dt) => {
      if (G().tim.kecepatan > 0.4) d.kejar = Math.min(1, d.kejar + dt * 0.012);
      d.telurDepan.dTarget = 0.75 - 0.35 * d.kejar;
      tIngat += dt;
      if (tIngat > 4) { tIngat = 0; SU().sela(acak(['G-KAYUH-1', 'G-KAYUH-2'])); }
      return d.kejar >= 1;
    });
    S.kejarKayuh = false; d.kejar = null; d.kejarIkon = null;
    // arus membawa telur ke hutan bakau
    d.telurDepan.dTarget = 1.5; d.telurDepan.lajur = -0.6;
    anti('bicara'); await kata('A-02-IKAN');
    d.telurDepan = null;
    anti('lambai'); await kata('A-02-TUTUP');
    await tutupZona();
  }

  // ---------- Sesi 3: Hutan Bakau Berjalan ----------
  async function sesi3() {
    const d = D();
    mulaiZona(3, 'zona3-bakau-a', { x: 0.47, y: 0.54 }, 1.2, 'musik-zona3-bakau', 110);
    S.pantau = true;
    const T = santai() ? 3.4 : 2.6, jarak = santai() ? 4.2 : 3.0;

    anti('lambai'); await kata('A-03-BUKA');
    anti('jalan'); await jalanSelama(2);
    d.pohon = { sisi: 1, tampil: true, nama: 'bakau-1' };
    await kata('P-03-GOSIP-1');
    d.pohon.tampil = false;

    anti('lompat-kodok'); await kata('A-03-AJAR-LOMPAT');
    for (let i = 0; i < (santai() ? 3 : 4); i++) { rintanganPenuh('lompat', T); await S.tunggu(jarak); }
    anti('jalan'); await S.tunggu(T * 0.5);

    anti('jongkok'); await kata('A-03-AJAR-JONGKOK');
    for (let i = 0; i < (santai() ? 3 : 4); i++) { rintanganPenuh('jongkok', T); await S.tunggu(jarak); }
    anti('jalan'); await S.tunggu(T * 0.5);

    d.pohon = { sisi: -1, tampil: true, nama: 'bakau-2' };
    await kata('P-03-GOSIP-2');
    d.pohon.tampil = false;
    const campur = santai() ? ['lompat', 'jongkok', 'lompat', 'jongkok'] : ['lompat', 'jongkok', 'jongkok', 'lompat', 'lompat', 'jongkok'];
    for (const j of campur) { rintanganPenuh(j, T); await S.tunggu(jarak); }
    anti('jalan'); await S.tunggu(T);

    d.bubu.tampil = true; d.bubu.pose = 'jelaskan';
    await kata('B-03-FAKTA');
    d.bubu.tampil = false;

    // telur tersangkut di akar, lalu disambar elang laut
    d.telurDepan = { d: 1.2, dTarget: 0.4, lajur: 0, tinggi: 0.05 };
    await jalanSelama(2.5);
    const td = d.telurDepan;
    d.elang = { t: 0, dur: 2.6, x0: d.W * 1.1, y0: -d.H * 0.1, xm: td.px || d.W / 2, ym: td.py || d.H * 0.6, x1: d.W * 0.25, y1: -d.H * 0.25,
      saatAmbil: () => SU().sfx.kaget() };
    SU().sfx.wus();
    anti('tertawa'); await kata('A-03-PUNCAK');
    d.pohon = { sisi: 1, tampil: true, nama: 'bakau-1' };
    await kata('P-03-TUTUP');
    d.pohon.tampil = false;
    d.layang = { t: 0 };
    anti('lambai'); await kata('A-03-TUTUP');
    await S.tunggu(1);
    d.layang = null;
    await tutupZona();
  }

  // ---------- Sesi 4: Langit Kepulauan ----------
  async function sesi4() {
    const d = D();
    mulaiZona(4, 'zona4-langit-a', { x: 0.48, y: 0.5 }, 1.0, 'musik-zona4-langit', 110);
    S.modus = 'langit'; S.pantau = true; G().majuTangan = 'kepak';
    const T = santai() ? 3.4 : 2.6, jarak = santai() ? 4.2 : 3.0;
    // elang pembawa telur terlihat jauh di depan
    d.elangDepan = { d: 1.4, dTarget: 0.9, lajur: 0.35, tinggi: 0.75 };

    anti('kepak'); await kata('A-04-BUKA');
    // latihan kepak (jalan di tempat juga tetap membuat maju)
    let kepakAwal = G().aktif().reduce((a, p) => a + p.kepakN, 0), tDiam = 0, nIngat = 0;
    await S.selama(santai() ? 7 : 6, (dt) => {
      const k = G().aktif().reduce((a, p) => a + p.kepakN, 0);
      if (k !== kepakAwal) { kepakAwal = k; tDiam = 0; } else tDiam += dt;
      if (tDiam > 3.5) { tDiam = 0; SU().sela(['G-KEPAK-1', 'G-KEPAK-2'][nIngat++ % 2]); }
    });

    // awan badai datang: tepis dengan tangan
    d.badaiTarget = 0.3;
    anti('regang'); d.tampilTangan = true;
    await kata('A-04-AJAR-AWAN');
    const pola = santai() ? [-2, 2, 0, -2, 2] : [-2, 2, 0, 2, -2, 0, 2];
    for (const l of pola) { awanBadai(l, T * 1.1); await S.tunggu(jarak * 0.8); }
    await S.tunggu(T * 1.2);
    d.tampilTangan = false;
    d.badaiTarget = 0.15;
    anti('kepak');
    d.bubu.tampil = true; d.bubu.pose = 'jelaskan';
    await kata('B-04-FAKTA');
    d.bubu.tampil = false;

    // kilat: geser ke lajur aman
    d.badaiTarget = 0.45;
    anti('geser-kiri', ['geser-kiri', 'geser-kanan'], 0.9);
    await kata('A-04-KILAT');
    for (const a of (santai() ? [1, -1, 1] : [-1, 1, -1, 1])) { kilat(a, T); await S.tunggu(jarak); }
    anti('kepak'); await S.tunggu(T * 0.6);

    // campuran awan + kilat
    d.tampilTangan = true;
    const campur = santai() ? [['a', -2], ['k', 1], ['a', 2], ['k', -1]] : [['a', -2], ['k', 1], ['a', 2], ['k', -1], ['a', 0], ['k', 1]];
    for (const [j, x] of campur) { if (j === 'a') { awanBadai(x, T * 1.1); anti('regang'); } else kilat(x, T); await S.tunggu(jarak); }
    await S.tunggu(T);
    d.tampilTangan = false;

    // kejar elang: kepak sekuat tenaga, kakaktua menyemangati
    anti('kepak'); d.kakaktua = { t: 0, dur: 4.5, cermin: false };
    await kata('K-04-SEMANGAT');
    d.kejar = 0; d.kejarIkon = { lembar: 'bakau', nama: 'elang-1' }; S.kejarKepak = true;
    let tIngat = 0;
    await S.selama(santai() ? 13 : 15, (dt) => {
      if (G().tim.kecepatan > 0.4) d.kejar = Math.min(1, d.kejar + dt * 0.012);
      if (d.elangDepan) d.elangDepan.dTarget = 0.9 - 0.5 * d.kejar;
      tIngat += dt;
      if (tIngat > 4) { tIngat = 0; SU().sela(acak(['G-KEPAK-1', 'G-KEPAK-2'])); }
      return d.kejar >= 1;
    });
    S.kejarKepak = false; d.kejar = null; d.kejarIkon = null;

    // puncak: guruh besar, elang kaget, telur jatuh ke savana
    d.badaiTarget = 0.6; d.kilat = 0.9; d.goyang = 0.6; SU().sfx.guruh(); SU().sfx.kaget();
    const ed = d.elangDepan;
    if (ed) {
      ed.lepas = true; ed.dTarget = 1.6;
      d.telurJatuh = { x: ed.tx || d.W * 0.6, y: ed.ty || d.H * 0.4, vy: -d.H * 0.1, uk: Math.max(d.H * 0.05, (ed.uk || d.H * 0.3) * 0.28), t: 0 };
    }
    anti('tertawa'); await kata('A-04-PUNCAK');
    d.badaiTarget = 0;
    anti('lambai'); await kata('A-04-TUTUP');
    d.elangDepan = null;
    await tutupZona();
  }

  // ---------- Sesi 5: Savana Komodo ----------
  async function sesi5() {
    const d = D();
    mulaiZona(5, 'zona5-savana-a', { x: 0.48, y: 0.57 }, 1.15, 'musik-zona5-savana', 120);
    S.pantau = true;
    const T = santai() ? 3.4 : 2.6, jarak = santai() ? 4.2 : 3.0;
    const lari = santai() ? 7 : 9, istirahat = santai() ? 6 : 5;

    d.kawanan = { d: 1.2, dTarget: 0.5, tampil: true, diam: true };
    anti('lambai'); await kata('A-05-BUKA');
    d.bubu.tampil = true; d.bubu.pose = 'jelaskan';
    await kata('B-05-FAKTA');
    d.bubu.tampil = false;
    d.kawanan.diam = false;
    anti('jalan'); await kata('A-05-KOMODO');

    // interval lari 1
    anti('lari'); await kata('A-05-AJAR-LARI');
    await hitungMundur();
    await intervalLari(lari);
    anti('jalan'); await kata('A-05-ISTIRAHAT');
    await jalanSelama(istirahat);

    // lompati semak
    anti('lompat-kodok'); SU().sela('G-LOMPAT-1');
    for (let i = 0; i < (santai() ? 3 : 4); i++) { rintanganPenuh('lompat', T, SEMAK); await S.tunggu(jarak); }
    anti('jalan'); await S.tunggu(T * 0.5);

    // interval lari 2 (Bugar: ditambah satu lagi)
    for (let k = 0; k < (santai() ? 1 : 2); k++) {
      await hitungMundur();
      await intervalLari(lari);
      anti('jalan'); SU().sela('A-05-ISTIRAHAT');
      await jalanSelama(istirahat);
    }

    // lempar buah ke keranjang bayi komodo
    d.kawanan.dTarget = 0.85;
    anti('bicara'); await kata('A-05-AJAR-LEMPAR');
    for (const s of (santai() ? [-1, 1, -1, 1] : [-1, 1, 1, -1, 1, -1])) { keranjang(s, T); await S.tunggu(jarak * 1.1); }
    await S.tunggu(T);
    S.keranjang = null;
    anti('jalan');
    d.bubu.tampil = true; d.bubu.pose = 'jelaskan';
    await kata('B-05-FAKTA-2');
    d.bubu.tampil = false;

    // campuran semak + keranjang
    const campur = santai() ? ['s', 'k', 's', 'k'] : ['s', 'k', 's', 's', 'k', 'k'];
    for (const j of campur) { if (j === 's') rintanganPenuh('lompat', T, SEMAK); else keranjang(acak([-1, 1]), T); await S.tunggu(jarak); }
    await S.tunggu(T);
    S.keranjang = null;

    anti('tertawa');
    d.bubu.tampil = true; d.bubu.pose = 'senang';
    await kata('B-05-PERIBAHASA');
    d.bubu.tampil = false;

    // Telur Fajar ditemukan di kaki gunung; kawanan berhenti di sampingnya
    d.telurDepan = { d: 1.3, dTarget: 0.32, lajur: -0.3, tinggi: 0.02 };
    d.kawanan.dTarget = 0.75;   // kawanan menunggu di belakang telur
    await jalanSelama(2.5);
    d.kawanan.diam = true;
    SU().sfx.kilau();
    anti('jempol'); await kata('A-05-PUNCAK');
    JW.main.status.hangat = Math.min(1, JW.main.status.hangat + 0.2); d.hud.telur = JW.main.status.hangat;
    anti('lambai'); await kata('A-05-TUTUP');
    d.telurDepan = null; d.kawanan.tampil = false;
    await tutupZona();
  }

  // ---------- Sesi 6: Gunung Api Merah ----------
  async function sesi6() {
    const d = D();
    mulaiZona(6, 'zona6-gunung-lereng-a', { x: 0.5, y: 0.45 }, 1.1, 'musik-zona6-gunung', 150);
    S.modus = 'lereng'; S.pantau = true; G().majuTangan = 'panjat'; d.uapAktif = true;
    const T = santai() ? 3.4 : 2.6, jarak = santai() ? 4.2 : 3.0;

    // lereng: panjat (tangan bergantian + lutut), hindari batu yang menggelinding
    anti('panjat'); await kata('A-06-BUKA');
    await kata('A-06-AJAR-PANJAT');
    await latihanTangan(santai() ? 7 : 6, 'panjatN', ['G-PANJAT-1', 'G-PANJAT-2']);
    for (const a of (santai() ? [1, -1, 1] : [-1, 1, -1, 1])) { rintanganLajur(a, T, BATU); await S.tunggu(jarak); }
    anti('panjat'); await latihanTangan(santai() ? 5 : 6, 'panjatN', ['G-PANJAT-2', 'G-PANJAT-1']);

    // danau kawah: naik rakit batu apung, dayung
    SU().sfx.wus(); d.kilat = 1.1; d.uapAktif = false;
    d.aturLatar('video', 'zona6-gunung-danau-a', { x: 0.5, y: 0.5 }, 1.1);
    S.modus = 'danau'; G().majuTangan = 'kayuh';
    anti('kayuh'); await kata('A-06-DANAU');
    await latihanTangan(santai() ? 6 : 5, 'kayuhN', ['G-DAYUNG-1', 'G-DAYUNG-2']);
    d.bubu.tampil = true; d.bubu.pose = 'jelaskan';
    await kata('B-06-FAKTA');
    d.bubu.tampil = false;
    // dayung menuju tiang sarang
    d.kejar = 0; d.kejarIkon = { telur: true }; S.kejarKayuh = true;
    let tIngat = 0;
    await S.selama(santai() ? 12 : 14, (dt) => {
      if (G().tim.kecepatan > 0.4) d.kejar = Math.min(1, d.kejar + dt * 0.012);
      tIngat += dt;
      if (tIngat > 4) { tIngat = 0; SU().sela(acak(['G-DAYUNG-1', 'G-DAYUNG-2'])); }
      return d.kejar >= 1;
    });
    S.kejarKayuh = false; d.kejar = null; d.kejarIkon = null;

    // jurang: Daya Khayal, semua pemain mengangkat dua tangan bersamaan dan menahannya
    S.modus = null; G().majuTangan = null; S.pantau = false;
    d.bekukanVideo();
    anti('bicara'); await kata('A-06-JURANG-1');
    const isy = d.tampilIsyarat('daya-khayal', 999);
    d.jembatan = { p: 0 }; d.kejar = 0; d.kejarIkon = { lembar: 'ikon', nama: 'daya-khayal' };
    anti('daya-khayal'); await kata(nP() === 2 ? 'A-06-JURANG-DUO' : 'A-06-JURANG-SOLO');
    const butuh = santai() ? 3 : 4;
    let tahan = false; tIngat = 0;
    await S.selama(40, (dt) => {
      const semua = G().aktif().every(p => p.duaTangan);
      if (semua) {
        d.kejar = Math.min(1, d.kejar + dt / butuh);
        if (!tahan) { tahan = true; SU().sela('A-06-JURANG-TAHAN'); }
        tIngat = 0;
      } else {
        d.kejar = Math.max(0, d.kejar - dt * 0.15);
        tIngat += dt;
        if (tIngat > 6) { tIngat = 0; SU().sela(nP() === 2 ? 'A-06-JURANG-DUO' : 'A-06-JURANG-SOLO'); }
      }
      d.jembatan.p = d.kejar;
      return d.kejar >= 1;
    });
    // tidak pernah buntu: setelah 40 dtk jembatan tetap jadi
    d.kejar = null; d.kejarIkon = null; d.jembatan.p = 1; isy.dur = isy.t + 0.3;
    SU().sfx.kilau(); d.kilauDi(d.W / 2, d.H * 0.6, 30);
    d.bubu.tampil = true; d.bubu.pose = 'senang';
    await kata('B-06-BERSATU');
    d.bubu.tampil = false;
    anti('tertawa'); await kata('A-06-KAGET');
    anti('jalan'); S.pantau = true;
    await jalanSelama(3);

    // taruh Telur Fajar di sarang dengan dua tangan terangkat
    anti('daya-khayal'); await kata('A-06-SARANG');
    const isy2 = d.tampilIsyarat('daya-khayal', 999);
    await S.selama(10, () => G().aktif().some(p => p.duaTangan));
    isy2.dur = isy2.t + 0.3;
    d.hud.telur = null;
    await new Promise((res, rej) => {
      d.sarang = { t: 0, dur: 1.4, x0: d.W / 2, y0: d.H * 0.95, saatTiba: res };
      S.tunggu(3).then(res, rej);
    });
    SU().sfx.aman(); JW.main.status.hangat = 1;
    d.jembatan = null; d.goyang = 0.3;
    await S.tunggu(1);
    // Ratu Naga datang; telur di tiang memudar karena kini dijaga sang Ratu (gambarnya memeluk sarang dan telur)
    d.ratu = { t: 0 };
    await S.selama(2, (dt) => { d.sarang.a = Math.max(0, 1 - (d.ratu.t / 2)); });
    anti('jempol'); await kata('R-06-RATU-1');
    await kata('R-06-RATU-2');
    anti('lambai'); await kata('A-06-TUTUP');
    d.ratu = null; d.sarang = null;
    await tutupZona();
  }

  // ---------- Sesi 7: Pendinginan ----------
  async function sesi7() {
    const d = D();
    mulaiZona(7, 'zona7-dingin-a', { x: 0.5, y: 0.45 }, 1, 'musik-zona7-dingin', 70);
    S.pantau = false; d.lajuVideo = 0.45;   // pemandangan bergerak pelan sendiri, pemain tidak perlu melangkah
    d.hud.telur = null;
    anti('bicara'); await kata('A-07-DINGIN-INTRO');
    d.napas = { t: 0 };
    anti('regang'); await kata('A-07-DINGIN-1');
    await S.tunggu(santai() ? 12 : 10);
    d.napas = null;
    anti('regang'); await kata('A-07-DINGIN-2');
    await S.tunggu(8);
    await kata('A-07-DINGIN-3');
    await S.tunggu(6);
    await kata('A-07-DINGIN-4');
    await S.tunggu(6);
    const isy = d.tampilIsyarat('air-minum', 999);
    anti('bicara'); await kata('A-07-MINUM');
    await S.tunggu(8);
    isy.dur = isy.t + 0.3;
    // rekap: Gelang Jaya berkilau, total langkah tampil besar
    const L = d.tataLetak(), total = G().pemain.reduce((a, p) => a + p.langkah, 0);
    d.kilauDi(L.hud.x + L.hud.w * 0.4, L.hud.y + L.hud.h * 0.4, 30);
    d.teksApung(total + ' langkah!', d.W / 2, d.H * 0.4, '#ffd35a');
    anti('jempol'); await kata('A-07-REKAP');
    d.bubu.tampil = true; d.bubu.pose = 'senang';
    await kata('B-07-PERIBAHASA');
    d.bubu.tampil = false;
    anti('tertawa'); await kata('A-07-TERHARU');
    d.gerbangPulang = { t: 0 }; SU().sfx.kilau();
    anti('lambai'); await kata('A-07-GERBANG');
    await kata('A-07-PAMIT-1');
    await kata('A-07-PAMIT-2');
    d.mulaiTransisi(2.5);
    await S.tunggu(2.6);
    d.gerbangPulang = null;
  }

  const URUTAN = [['S0', sesi0], ['S1', sesi1], ['S2', sesi2], ['S3', sesi3], ['S4', sesi4], ['S5', sesi5], ['S6', sesi6], ['S7', sesi7]];
  const BERIKUTNYA = null;   // petualangan lengkap

  S.mulaiPermainan = function (mulaiDari) {
    S.jalankan(async () => {
      const awal = Math.max(0, URUTAN.findIndex(([k]) => k === mulaiDari));
      for (const [, fn] of URUTAN.slice(awal)) await fn();
      JW.main.selesai(BERIKUTNYA);
    });
  };
})();
