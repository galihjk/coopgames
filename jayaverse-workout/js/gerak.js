// gerak.js — kamera + MediaPipe Pose Landmarker (maks. 2 orang), lalu diterjemahkan menjadi gerakan per pemain:
// langkah & irama (jalan/lari di tempat), lompat, jongkok, geser kiri/kanan, raih kiri/kanan, dua tangan ke atas,
// tangan menyilang (jeda). Ada juga mode simulasi keyboard untuk uji tanpa kamera.
//
// Koordinat: x sudah DICERMINKAN (kiri layar = kiri pemain, seperti bercermin) dan dikalikan rasio kamera,
// sehingga x dan y memakai satuan yang sama (tinggi bingkai kamera). Semua ambang dinyatakan relatif terhadap
// panjang badan atas (bahu→pinggul, "tors"), supaya adil untuk anak dan orang dewasa, dekat atau jauh dari kamera.
(function () {
  const JW = window.JW = window.JW || {};

  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

  // Ambang (satuan: tors). Disetel lewat uji pemilik; tekan T di game untuk melihat angkanya langsung.
  const AMBANG = {
    lututNaik: 0.12, lututTurun: 0.06,      // langkah: lutut/kaki terangkat
    lompatNaik: 0.18, lompatTurun: 0.08,    // pinggul naik
    jongkokTurun: 0.30, jongkokNaik: 0.18,  // pinggul turun
    rundukBahu: 0.18, rundukKepala: 0.28,   // membungkuk: bahu / hidung turun dari posisi berdiri (cukup salah satu)
    geserMasuk: 0.45, geserKeluar: 0.25,    // pinggul bergeser ke samping
    ayunNaik: 0.05, ayunTurun: 0.015,       // langkah cadangan: badan naik-turun (rok panjang menutupi lutut)
    tanganAtas: 0.15,                       // pergelangan di atas bahu
    kayuhRapat: 0.8, kayuhLebar: 1.6,       // kayuh (gaya dada): jarak kedua pergelangan rapat → lebar
    iramaKayuhNormal: 0.8,                  // kayuhan/detik yang dianggap "maju biasa" di zona laut
    kepakAtas: 0.15, kepakBawah: 0.35,      // kepak: rata-rata pergelangan di atas bahu → di bawah bahu
    iramaKepakNormal: 0.8,
    iramaPanjatNormal: 0.9,                 // raihan panjat/detik yang dianggap "maju biasa" di lereng                  // kepakan/detik yang dianggap "maju biasa" di zona langit
    iramaNormal: 1.8,                       // langkah/detik yang dianggap "jalan biasa" (kecepatan 1)
  };
  JW.AMBANG = AMBANG;

  function buatPemain(i) {
    return {
      i, terlihat: false, utuh: false, terkalibrasi: false, tHilang: 0,
      ikut: false, pernah: false, tGabung: 0, tPergi: 0,   // ikut = sedang bermain (bisa gabung/keluar di tengah)
      lm: null,                 // landmark halus (cermin): [{x,y,v}]
      tors: 0.2, tenang: 0, tSiap: 0,
      base: null,               // { pinggulY, tengahX, lutut:[kiri,kanan] }
      angkat: [0, 0], atas: [false, false], sisiTerakhir: -1, tLangkahTerakhir: 0,
      ayunDasar: null, ayun: 0, ayunAtas: false, tAyunTerakhir: -9,
      riwayat: [], langkah: 0, irama: 0, kecepatan: 0,
      lompat: false, jongkok: false, geser: 0, lompatN: 0, jongkokN: 0,
      raihKiri: false, raihKanan: false, duaTangan: false, silang: false, tSilang: 0,
      tangan: [{ x: 0.3, y: 0.7, ada: false }, { x: 0.7, y: 0.7, ada: false }],  // kursor tangan (0..1 layar)
      kayuhRapat: false, kayuhN: 0, riwayatKayuh: [], iramaKayuh: 0,
      kepakAtas: false, kepakN: 0, riwayatKepak: [], iramaKepak: 0,
      lemparSiap: [-9, -9], lemparN: 0, tLempar: -9,
      panjatAtas: [false, false], panjatSisi: -1, panjatN: 0, riwayatPanjat: [], iramaPanjat: 0,
      nilai: {},                // angka mentah untuk layar uji (tombol T)
      simAkum: 0,
    };
  }

  const g = JW.gerak = {
    mode: null, jumlah: 1, pemain: [buatPemain(0), buatPemain(1)],
    video: null, aspek: 4 / 3, landmarker: null, tVideo: -1, waktu: 0,
    tim: { kecepatan: 0 }, tombol: new Set(),
  };

  // pemain yang sedang ikut bermain. g.jumlah = pilihan awal di menu; jumlah yang ikut bisa berubah di tengah.
  g.aktif = () => g.pemain.filter(p => p.ikut);
  // wilayah layar untuk kursor tangan: sendirian = seluruh layar, berdua = dibagi dua menurut posisi berdiri
  // (biasanya P1 kiri, tapi pemain yang gabung belakangan bisa berdiri di sisi mana saja)
  const posX = p => (g.mode === 'kamera' && p.lm ? (p.lm[23].x + p.lm[24].x) / 2 : p.i);
  g.wilayah = function (p) {
    const ak = g.aktif().slice().sort((a, b) => posX(a) - posX(b)), n = Math.max(1, ak.length), k = Math.max(0, ak.indexOf(p));
    return { lebar: 1 / n, pusat: (k + 0.5) / n };
  };
  function ikutAwal(jumlah) { g.pemain.forEach((p, k) => { p.ikut = p.pernah = k < jumlah; }); }
  g.gabung = function (p) {
    if (p.ikut) return;
    p.ikut = p.pernah = true; p.tGabung = 0; p.tPergi = 0;
    p.riwayat = []; p.irama = 0; p.kecepatan = 0;
    if (g.mode === 'simulasi') p.terlihat = p.utuh = p.terkalibrasi = true;
    else if (!p.terkalibrasi) g.kalibrasi(p);
    if (g.onGabung) g.onGabung(p);
  };
  g.keluar = function (p) {
    if (!p.ikut || g.aktif().length < 2) return;   // pemain terakhir tidak pernah dikeluarkan
    p.ikut = false; p.tPergi = 0; p.tGabung = 0;
    if (g.onKeluar) g.onKeluar(p);
  };
  // Kamera: orang kedua yang berdiri utuh ±2 dtk ikut bermain; pemain yang hilang > 6 dtk (dan temannya masih
  // terlihat) keluar. Simulasi: tombol J = P2 gabung/keluar.
  function aturIkut(dt) {
    if (g.mode === 'simulasi') {
      const j = g.tombol.has('KeyJ');
      if (j && !g.simJ) { const p2 = g.pemain[1]; if (p2.ikut) g.keluar(p2); else g.gabung(p2); }
      g.simJ = j;
      return;
    }
    if (g.mode !== 'kamera') return;
    for (const p of g.pemain) {
      const lain = g.pemain[1 - p.i];
      if (!p.ikut) {
        const cukupBesar = !lain.ikut || !lain.terlihat || p.tors > lain.tors * 0.5;   // bukan orang jauh di belakang
        p.tGabung = p.terlihat && p.utuh && cukupBesar ? p.tGabung + dt : 0;
        if (p.tGabung > 2) g.gabung(p);
      } else {
        p.tPergi = !p.terlihat && lain.ikut && lain.terlihat ? p.tPergi + dt : 0;
        if (p.tPergi > 6) g.keluar(p);
      }
    }
  }

  g.reset = function () {
    g.pemain = [buatPemain(0), buatPemain(1)];
    g.tim.kecepatan = 0;
  };

  // ---------- Kamera + MediaPipe ----------
  g.mulaiKamera = async function (jumlah, pesan) {
    g.jumlah = jumlah; g.mode = 'kamera'; g.reset(); ikutAwal(jumlah);
    pesan('Meminta izin kamera…');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
      throw new Error('Browser ini tidak mendukung kamera, atau halaman tidak dibuka lewat https/localhost.');
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }, audio: false,
    });
    const v = document.createElement('video');
    v.srcObject = stream; v.muted = true; v.playsInline = true;
    await v.play();
    g.video = v;
    g.aspek = (v.videoWidth || 640) / (v.videoHeight || 480);

    pesan('Memuat pendeteksi gerak (sekali saja, perlu internet)…');
    const vision = await import(MP + '/vision_bundle.mjs');
    const fileset = await vision.FilesetResolver.forVisionTasks(MP + '/wasm');
    const opsi = (delegate) => ({
      baseOptions: { modelAssetPath: MODEL, delegate },
      runningMode: 'VIDEO', numPoses: 2,
      minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5,
    });
    try { g.landmarker = await vision.PoseLandmarker.createFromOptions(fileset, opsi('GPU')); }
    catch (e) { console.warn('GPU gagal, pakai CPU', e); g.landmarker = await vision.PoseLandmarker.createFromOptions(fileset, opsi('CPU')); }
  };

  g.mulaiSimulasi = function (jumlah) {
    g.jumlah = jumlah; g.mode = 'simulasi'; g.reset(); ikutAwal(jumlah);
    for (const p of g.aktif()) {
      p.terlihat = p.utuh = p.terkalibrasi = true;
    }
  };

  g.berhenti = function () {
    if (g.video && g.video.srcObject) g.video.srcObject.getTracks().forEach(t => t.stop());
    g.video = null; g.mode = null;
  };

  // ---------- Pemrosesan per bingkai ----------
  g.update = function (tMs, dt) {
    g.waktu += dt;
    if (g.mode === 'kamera') {
      if (g.landmarker && g.video && g.video.readyState >= 2 && g.video.currentTime !== g.tVideo) {
        g.tVideo = g.video.currentTime;
        let hasil = null;
        try { hasil = g.landmarker.detectForVideo(g.video, tMs); } catch (e) { console.warn(e); }
        if (hasil) bagikan(hasil.landmarks || [], dt);
      }
    } else if (g.mode === 'simulasi') {
      for (const p of g.aktif()) simulasi(p, dt);
    }
    aturIkut(dt);
    for (const p of g.aktif()) hitungIrama(p, dt);
    const ak = g.aktif();
    g.tim.kecepatan = ak.length ? ak.reduce((a, p) => a + p.kecepatan, 0) / ak.length : 0;
  };

  function cermin(lm) {
    return lm.map(t => ({ x: (1 - t.x) * g.aspek, y: t.y, v: t.visibility == null ? 1 : t.visibility }));
  }
  const tengah = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, v: Math.min(a.v, b.v) });

  // Bagikan pose yang terdeteksi ke slot pemain. Dua pemain: yang di kiri layar = P1.
  function bagikan(daftar, dt) {
    const pose = daftar.map(cermin).map(lm => ({ lm, x: tengah(lm[23], lm[24]).x, tors: tengah(lm[23], lm[24]).y - tengah(lm[11], lm[12]).y }));
    // Dua slot selalu diisi (yang belum ikut bisa jadi pemain yang baru gabung). Identitas dijaga dari posisi
    // terakhir yang masih segar (< 3 dtk), supaya P1 tidak tertukar saat orang kedua masuk dari sisi mana pun.
    const dapat = [null, null];
    const posX = g.pemain.map(p => (p.lm && p.tHilang < 3 ? tengah(p.lm[23], p.lm[24]).x : null));
    const dekat = (q, x) => Math.abs(q.x - x);
    if (pose.length >= 2) {
      const [a, b] = pose.slice(0, 2).sort((u, v) => u.x - v.x);
      if (posX[0] != null && posX[1] != null) {
        const lurus = dekat(a, posX[0]) + dekat(b, posX[1]), silang = dekat(b, posX[0]) + dekat(a, posX[1]);
        if (lurus <= silang) { dapat[0] = a; dapat[1] = b; } else { dapat[0] = b; dapat[1] = a; }
      } else if (posX[0] != null || posX[1] != null) {
        const k = posX[0] != null ? 0 : 1, x = posX[k];
        dapat[k] = dekat(a, x) <= dekat(b, x) ? a : b; dapat[1 - k] = dapat[k] === a ? b : a;
      } else { dapat[0] = a; dapat[1] = b; }
    } else if (pose.length === 1) {
      const q = pose[0];
      const jarak = posX.map(x => (x == null ? Infinity : dekat(q, x)));
      let k;
      if (jarak[0] === Infinity && jarak[1] === Infinity) k = g.pemain[0].ikut || !g.pemain[1].ikut ? 0 : 1;
      else k = jarak[0] <= jarak[1] ? 0 : 1;
      dapat[k] = q;
    }
    g.pemain.forEach((p, k) => {
      if (dapat[k]) olah(p, dapat[k].lm, dt);
      else { p.tHilang += dt; if (p.tHilang > 0.4) { p.terlihat = false; p.utuh = false; } }
    });
  }

  function olah(p, mentah, dt) {
    // haluskan; kalau loncat jauh (pemain tertukar/baru masuk), mulai ulang
    if (!p.lm || Math.abs(p.lm[23].x - mentah[23].x) > 0.3) p.lm = mentah.map(t => ({ ...t }));
    else for (let i = 0; i < mentah.length; i++) {
      const a = p.lm[i], b = mentah[i];
      a.x += (b.x - a.x) * 0.6; a.y += (b.y - a.y) * 0.6; a.v = b.v;
    }
    const lm = p.lm;
    p.tHilang = 0;
    const bahu = tengah(lm[11], lm[12]), pinggul = tengah(lm[23], lm[24]);
    p.terlihat = bahu.v > 0.5 && pinggul.v > 0.5;
    if (!p.terlihat) return;
    p.utuh = lm[0].v > 0.5 && lm[27].v > 0.5 && lm[28].v > 0.5 && lm[27].y < 0.99 && lm[28].y < 0.99 && lm[0].y > 0.01;
    const torsBaru = Math.max(0.04, pinggul.y - bahu.y);
    // tors dibekukan selama merunduk/membungkuk (badan memendek di gambar), supaya ukurannya tetap ukuran berdiri
    if (!p.jongkok && torsBaru > p.tors * 0.85) p.tors += (torsBaru - p.tors) * 0.08;
    else if (!p.jongkok && torsBaru <= p.tors * 0.85) p.tors += (torsBaru - p.tors) * 0.004;
    const T = p.tors;

    // ketenangan (untuk kalibrasi): kecepatan pinggul relatif tors
    if (p._pp) {
      const v = Math.hypot(pinggul.x - p._pp.x, pinggul.y - p._pp.y) / Math.max(dt, 1e-3) / T;
      p.tenang += (v - p.tenang) * 0.15;
    }
    p._pp = { x: pinggul.x, y: pinggul.y };

    const dk = [lm[25].y - lm[23].y, lm[26].y - lm[24].y];   // jarak lutut di bawah pinggul (kiri, kanan)
    if (!p.base) p.base = { pinggulY: pinggul.y, tengahX: pinggul.x, lutut: dk.slice() };
    const B = p.base;

    // --- langkah: lutut terangkat relatif pinggul, atau mata kaki / ujung kaki lebih tinggi dari kaki satunya ---
    const kakiTerlihat = lm[27].v > 0.5 && lm[28].v > 0.5;
    const jariTerlihat = lm[31].v > 0.5 && lm[32].v > 0.5;
    for (let s = 0; s < 2; s++) {
      // garis dasar lutut = posisi lutut terendah, naik cepat dan turun pelan
      B.lutut[s] += (dk[s] - B.lutut[s]) * (dk[s] > B.lutut[s] ? 0.2 : 0.003);
      let angkat = (B.lutut[s] - dk[s]) / T;
      if (kakiTerlihat) {
        const kaki = s === 0 ? lm[27] : lm[28], lain = s === 0 ? lm[28] : lm[27];
        angkat = Math.max(angkat, (lain.y - kaki.y) / T * 0.8);
      }
      if (jariTerlihat) {
        const jari = s === 0 ? lm[31] : lm[32], lain = s === 0 ? lm[32] : lm[31];
        angkat = Math.max(angkat, (lain.y - jari.y) / T * 0.8);
      }
      p.angkat[s] = angkat;
      if (!p.atas[s] && angkat > AMBANG.lututNaik) {
        p.atas[s] = true;
        if (p.sisiTerakhir !== s || g.waktu - p.tLangkahTerakhir > 0.7) cobaLangkah(p, s);
      } else if (p.atas[s] && angkat < AMBANG.lututTurun) p.atas[s] = false;
    }

    // --- lompat / jongkok: pinggul naik atau turun dari garis dasar ---
    const naik = (B.pinggulY - pinggul.y) / T;
    if (!p.lompat && naik > AMBANG.lompatNaik) { p.lompat = true; p.lompatN++; }
    else if (p.lompat && naik < AMBANG.lompatTurun) p.lompat = false;
    // merunduk = jongkok (pinggul turun) ATAU membungkuk (bahu/kepala turun). p.runduk ≥ 1 berarti sudah cukup.
    const hidung = lm[0];
    if (B.bahuY == null) B.bahuY = bahu.y;
    if (B.hidungY == null && hidung.v > 0.5) B.hidungY = hidung.y;
    const turunBahu = (bahu.y - B.bahuY) / T;
    const turunKepala = hidung.v > 0.5 && B.hidungY != null ? (hidung.y - B.hidungY) / T : 0;
    p.runduk = Math.max(0, -naik / AMBANG.jongkokTurun, turunBahu / AMBANG.rundukBahu, turunKepala / AMBANG.rundukKepala);
    if (!p.jongkok && p.runduk >= 1) { p.jongkok = true; p.jongkokN++; }
    else if (p.jongkok && p.runduk < AMBANG.jongkokNaik / AMBANG.jongkokTurun) p.jongkok = false;
    if (Math.abs(naik) < 0.1 && !p.jongkok && p.runduk < 0.4) {
      B.pinggulY += (pinggul.y - B.pinggulY) * 0.01;
      B.bahuY += (bahu.y - B.bahuY) * 0.01;
      if (hidung.v > 0.5) B.hidungY += (hidung.y - B.hidungY) * 0.01;
    }

    // --- langkah cadangan dari ayunan badan: saat jalan di tempat, bahu+pinggul naik sedikit tiap langkah.
    // Dipakai kalau lutut tertutup (rok/gamis panjang). Ayunan pertama tidak dihitung; harus ada ayunan lain
    // dalam 1,2 dtk, supaya goyangan sesekali saat berdiri tidak dianggap langkah.
    const badanY = (bahu.y + pinggul.y) / 2;
    if (p.ayunDasar == null) p.ayunDasar = badanY;
    p.ayunDasar += (badanY - p.ayunDasar) * Math.min(1, dt * 2.5);
    p.ayun = (p.ayunDasar - badanY) / T;
    if (!p.ayunAtas && p.ayun > AMBANG.ayunNaik && !p.lompat && !p.jongkok && Math.abs(naik) < 0.15) {
      p.ayunAtas = true;
      if (g.waktu - p.tAyunTerakhir < 1.2) cobaLangkah(p, 1 - Math.max(0, p.sisiTerakhir));
      p.tAyunTerakhir = g.waktu;
    } else if (p.ayunAtas && p.ayun < AMBANG.ayunTurun) p.ayunAtas = false;

    // --- geser kiri/kanan ---
    const dx = (pinggul.x - B.tengahX) / T;
    if (p.geser === 0) {
      if (dx > AMBANG.geserMasuk) p.geser = 1; else if (dx < -AMBANG.geserMasuk) p.geser = -1;
      else if (Math.abs(dx) < 0.2) B.tengahX += (pinggul.x - B.tengahX) * 0.003;
    } else if (Math.abs(dx) < AMBANG.geserKeluar) p.geser = 0;

    // --- tangan ---
    const pgK = lm[15], pgKa = lm[16];
    const atasBahu = t => t.v > 0.4 && t.y < bahu.y - AMBANG.tanganAtas * T;
    p.raihKiri = [pgK, pgKa].some(t => atasBahu(t) && t.x < pinggul.x - 0.15 * T);
    p.raihKanan = [pgK, pgKa].some(t => atasBahu(t) && t.x > pinggul.x + 0.15 * T);
    const batasAtas = lm[0].v > 0.5 ? lm[0].y : bahu.y - 0.5 * T;
    p.duaTangan = pgK.v > 0.4 && pgKa.v > 0.4 && pgK.y < batasAtas && pgKa.y < batasAtas;
    const diDada = t => t.v > 0.4 && t.y > bahu.y - 0.1 * T && t.y < pinggul.y;
    p.silang = diDada(pgK) && diDada(pgKa) && pgK.x > pinggul.x + 0.05 * T && pgKa.x < pinggul.x - 0.05 * T;
    p.tSilang = p.silang ? p.tSilang + dt : 0;

    // --- tangan sebagai kursor: posisi pergelangan relatif bahu, dipetakan ke "wilayah" layar pemain itu
    // (solo: seluruh layar; berdua: P1 setengah kiri, P2 setengah kanan). Rentang lengan ±1,4 tors ≈ 90% wilayah.
    const wl = g.wilayah(p), lebarW = wl.lebar, pusatW = wl.pusat;
    [pgK, pgKa].forEach((t, k) => {
      const c = p.tangan[k];
      c.ada = t.v > 0.4;
      if (!c.ada) return;
      const x = pusatW + (t.x - bahu.x) / T * 0.32 * lebarW, y = 0.5 + (t.y - bahu.y) / T * 0.28;
      c.x += (Math.max(0, Math.min(1, x)) - c.x) * 0.5; c.y += (Math.max(0, Math.min(1, y)) - c.y) * 0.5;
    });

    // --- kayuh: kedua tangan merapat di depan dada lalu mengembang ke samping = satu kayuhan ---
    if (pgK.v > 0.4 && pgKa.v > 0.4) {
      const lebar = Math.abs(pgK.x - pgKa.x) / T;
      if (lebar < AMBANG.kayuhRapat) p.kayuhRapat = true;
      else if (p.kayuhRapat && lebar > AMBANG.kayuhLebar) { p.kayuhRapat = false; catatKayuh(p); }
      p.nilai.kayuh = lebar;
      // --- kepak: kedua tangan naik melewati bahu lalu turun di bawah bahu = satu kepakan ---
      const dy = ((pgK.y + pgKa.y) / 2 - bahu.y) / T;
      if (dy < -AMBANG.kepakAtas) p.kepakAtas = true;
      else if (p.kepakAtas && dy > AMBANG.kepakBawah) { p.kepakAtas = false; catatKepak(p); }
      p.nilai.kepak = dy;
    }

    // --- lempar: pergelangan di atas kepala, lalu dalam 0,8 dtk turun cepat ke bawah bahu = satu lemparan ---
    [pgK, pgKa].forEach((t, k) => {
      if (t.v < 0.4) return;
      if (t.y < batasAtas) p.lemparSiap[k] = g.waktu;
      else if (t.y > bahu.y + 0.1 * T && g.waktu - p.lemparSiap[k] < 0.8) { p.lemparSiap[k] = -9; catatLempar(p); }
    });

    // --- panjat: tangan bergantian naik melewati kepala (kiri, kanan, kiri, ...) = satu raihan per tangan ---
    [pgK, pgKa].forEach((t, k) => {
      const atas = t.v > 0.4 && t.y < batasAtas;
      if (atas && !p.panjatAtas[k] && k !== p.panjatSisi) catatPanjat(p, k);
      p.panjatAtas[k] = atas;
    });

    // --- kesiapan kalibrasi: badan utuh dan diam ±1 detik ---
    p.tSiap = p.utuh && p.tenang < 0.6 ? p.tSiap + dt : 0;

    p.nilai = { angkatK: p.angkat[0], angkatKa: p.angkat[1], ayun: p.ayun, naik, runduk: p.runduk, dx, tors: T, tenang: p.tenang, kayuh: p.nilai.kayuh, kepak: p.nilai.kepak };
  }

  g.kalibrasi = function (p) {
    if (!p.lm) { p.terkalibrasi = true; return; }
    const lm = p.lm, pinggul = tengah(lm[23], lm[24]);
    p.base = { pinggulY: pinggul.y, tengahX: pinggul.x, lutut: [lm[25].y - lm[23].y, lm[26].y - lm[24].y] };
    p.terkalibrasi = true;
  };

  // satu langkah bisa terbaca dua sumber sekaligus (lutut + ayunan): yang berdekatan < 0,22 dtk dihitung sekali
  function cobaLangkah(p, s) {
    if (g.waktu - p.tLangkahTerakhir < 0.22) return;
    catatLangkah(p, s);
  }

  function catatLangkah(p, s) {
    p.sisiTerakhir = s; p.tLangkahTerakhir = g.waktu;
    p.langkah++; p.riwayat.push(g.waktu);
    if (g.onLangkah) g.onLangkah(p);
  }

  function catatKayuh(p) {
    p.kayuhN++; p.riwayatKayuh.push(g.waktu);
    if (g.onKayuh) g.onKayuh(p);
  }
  // dua tangan sekaligus atau dua sumber berdekatan dihitung satu lemparan
  function catatLempar(p) {
    if (g.waktu - p.tLempar < 0.4) return;
    p.tLempar = g.waktu; p.lemparN++;
    if (g.onLempar) g.onLempar(p);
  }
  function catatPanjat(p, k) {
    p.panjatSisi = k; p.panjatN++; p.riwayatPanjat.push(g.waktu);
    if (g.onPanjat) g.onPanjat(p);
  }
  function catatKepak(p) {
    p.kepakN++; p.riwayatKepak.push(g.waktu);
    if (g.onKepak) g.onKepak(p);
  }

  function hitungIrama(p, dt) {
    while (p.riwayatKayuh.length && g.waktu - p.riwayatKayuh[0] > 3) p.riwayatKayuh.shift();
    p.iramaKayuh += (p.riwayatKayuh.length / 3 - p.iramaKayuh) * Math.min(1, dt * 3);
    while (p.riwayatKepak.length && g.waktu - p.riwayatKepak[0] > 3) p.riwayatKepak.shift();
    p.iramaKepak += (p.riwayatKepak.length / 3 - p.iramaKepak) * Math.min(1, dt * 3);
    while (p.riwayatPanjat.length && g.waktu - p.riwayatPanjat[0] > 3) p.riwayatPanjat.shift();
    p.iramaPanjat += (p.riwayatPanjat.length / 3 - p.iramaPanjat) * Math.min(1, dt * 3);
    while (p.riwayat.length && g.waktu - p.riwayat[0] > 2) p.riwayat.shift();
    const target = p.riwayat.length / 2;
    p.irama += (target - p.irama) * Math.min(1, dt * 3);
    p.kecepatan = Math.min(1.7, p.irama / AMBANG.iramaNormal);
    // zona laut/langit: gerak tangan (kayuh/kepak) juga membuat maju (ambil yang lebih cepat dari langkah dan tangan)
    if (g.majuTangan === 'kayuh') p.kecepatan = Math.max(p.kecepatan, Math.min(1.7, p.iramaKayuh / AMBANG.iramaKayuhNormal));
    if (g.majuTangan === 'panjat') p.kecepatan = Math.max(p.kecepatan, Math.min(1.7, p.iramaPanjat / AMBANG.iramaPanjatNormal));
    if (g.majuTangan === 'kepak') p.kecepatan = Math.max(p.kecepatan, Math.min(1.7, p.iramaKepak / AMBANG.iramaKepakNormal));
  }

  // ---------- Simulasi keyboard ----------
  const KUNCI = [
    { jalan: 'KeyF', lari: 'KeyG', kiri: 'KeyA', kanan: 'KeyD', lompat: 'KeyW', jongkok: 'KeyS', raihKiri: 'KeyQ', raihKanan: 'KeyE', dua: 'KeyR', kayuh: 'KeyC', lempar: 'KeyV' },
    { jalan: 'KeyK', lari: 'KeyL', kiri: 'ArrowLeft', kanan: 'ArrowRight', lompat: 'ArrowUp', jongkok: 'ArrowDown', raihKiri: 'KeyU', raihKanan: 'KeyO', dua: 'KeyI', kayuh: 'KeyN', lempar: 'KeyM' },
  ];
  function simulasi(p, dt) {
    const k = KUNCI[p.i], t = g.tombol;
    const laju = t.has(k.lari) ? 3.2 : t.has(k.jalan) ? 1.9 : 0;
    if (laju) {
      p.simAkum += dt * laju;
      while (p.simAkum >= 1) { p.simAkum -= 1; catatLangkah(p, 1 - Math.max(0, p.sisiTerakhir)); }
    } else p.simAkum = 0.9;  // tekan berikutnya langsung melangkah
    p.angkat = [p.sisiTerakhir === 0 && laju ? 0.3 : 0, p.sisiTerakhir === 1 && laju ? 0.3 : 0];
    const lompat = t.has(k.lompat), jongkok = t.has(k.jongkok);
    if (lompat && !p.lompat) p.lompatN++;
    if (jongkok && !p.jongkok) p.jongkokN++;
    p.lompat = lompat; p.jongkok = jongkok; p.runduk = jongkok ? 1.2 : 0;
    p.geser = t.has(k.kiri) ? -1 : t.has(k.kanan) ? 1 : 0;
    p.raihKiri = t.has(k.raihKiri); p.raihKanan = t.has(k.raihKanan);
    p.duaTangan = t.has(k.dua);
    // lempar: satu lemparan tiap kali tombol mulai ditekan
    const lempar = t.has(k.lempar);
    if (lempar && !p.simLempar) catatLempar(p);
    p.simLempar = lempar;
    // kayuh/kepak: tahan tombol → 1,2 kayuhan (dan kepakan)/detik
    if (t.has(k.kayuh)) { p.simKayuh = (p.simKayuh || 0) + dt * 1.2; if (p.simKayuh >= 1) { p.simKayuh -= 1; catatKayuh(p); catatKepak(p); catatPanjat(p, 1 - Math.max(0, p.panjatSisi)); } }
    else p.simKayuh = 0.9;
    // kursor tangan: raih kiri/kanan = tangan di kiri/kanan atas wilayah pemain, dua tangan = tengah atas
    const wl = g.wilayah(p), lebarW = wl.lebar, pusatW = wl.pusat;
    const posisi = p.duaTangan ? [[pusatW - 0.04, 0.45], [pusatW + 0.04, 0.45]]
      : [[p.raihKiri ? pusatW - 0.24 * lebarW : pusatW - 0.12 * lebarW, p.raihKiri ? 0.5 : 0.75],
         [p.raihKanan ? pusatW + 0.24 * lebarW : pusatW + 0.12 * lebarW, p.raihKanan ? 0.5 : 0.75]];
    p.tangan.forEach((c, i) => { c.ada = true; c.x += (posisi[i][0] - c.x) * 0.4; c.y += (posisi[i][1] - c.y) * 0.4; });
    p.terlihat = p.utuh = true;
  }
  g.KUNCI_SIM = new Set([...KUNCI.flatMap(k => Object.values(k)), 'KeyJ']);
})();
