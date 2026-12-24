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
    geserMasuk: 0.45, geserKeluar: 0.25,    // pinggul bergeser ke samping
    tanganAtas: 0.15,                       // pergelangan di atas bahu
    iramaNormal: 1.8,                       // langkah/detik yang dianggap "jalan biasa" (kecepatan 1)
  };
  JW.AMBANG = AMBANG;

  function buatPemain(i) {
    return {
      i, terlihat: false, utuh: false, terkalibrasi: false, tHilang: 0,
      lm: null,                 // landmark halus (cermin): [{x,y,v}]
      tors: 0.2, tenang: 0, tSiap: 0,
      base: null,               // { pinggulY, tengahX, lutut:[kiri,kanan] }
      angkat: [0, 0], atas: [false, false], sisiTerakhir: -1, tLangkahTerakhir: 0,
      riwayat: [], langkah: 0, irama: 0, kecepatan: 0,
      lompat: false, jongkok: false, geser: 0, lompatN: 0, jongkokN: 0,
      raihKiri: false, raihKanan: false, duaTangan: false, silang: false, tSilang: 0,
      nilai: {},                // angka mentah untuk layar uji (tombol T)
      simAkum: 0,
    };
  }

  const g = JW.gerak = {
    mode: null, jumlah: 1, pemain: [buatPemain(0), buatPemain(1)],
    video: null, aspek: 4 / 3, landmarker: null, tVideo: -1, waktu: 0,
    tim: { kecepatan: 0 }, tombol: new Set(),
  };

  g.aktif = () => g.pemain.slice(0, g.jumlah);

  g.reset = function () {
    g.pemain = [buatPemain(0), buatPemain(1)];
    g.tim.kecepatan = 0;
  };

  // ---------- Kamera + MediaPipe ----------
  g.mulaiKamera = async function (jumlah, pesan) {
    g.jumlah = jumlah; g.mode = 'kamera'; g.reset();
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
    g.jumlah = jumlah; g.mode = 'simulasi'; g.reset();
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
    for (const p of g.aktif()) hitungIrama(p, dt);
    const ak = g.aktif();
    g.tim.kecepatan = ak.reduce((a, p) => a + p.kecepatan, 0) / ak.length;
  };

  function cermin(lm) {
    return lm.map(t => ({ x: (1 - t.x) * g.aspek, y: t.y, v: t.visibility == null ? 1 : t.visibility }));
  }
  const tengah = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, v: Math.min(a.v, b.v) });

  // Bagikan pose yang terdeteksi ke slot pemain. Dua pemain: yang di kiri layar = P1.
  function bagikan(daftar, dt) {
    const pose = daftar.map(cermin).map(lm => ({ lm, x: tengah(lm[23], lm[24]).x, tors: tengah(lm[23], lm[24]).y - tengah(lm[11], lm[12]).y }));
    const ak = g.aktif();
    const dapat = new Array(ak.length).fill(null);
    if (ak.length === 1) {
      if (pose.length) dapat[0] = pose.reduce((a, b) => (b.tors > a.tors ? b : a));
    } else if (pose.length >= 2) {
      const urut = pose.slice(0, 2).sort((a, b) => a.x - b.x);
      dapat[0] = urut[0]; dapat[1] = urut[1];
    } else if (pose.length === 1) {
      const q = pose[0];
      const jarak = ak.map(p => (p.lm ? Math.abs(tengah(p.lm[23], p.lm[24]).x - q.x) : Infinity));
      let k;
      if (jarak[0] === Infinity && jarak[1] === Infinity) k = q.x < g.aspek / 2 ? 0 : 1;
      else k = jarak[0] <= jarak[1] ? 0 : 1;
      dapat[k] = q;
    }
    ak.forEach((p, k) => {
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
    p.tors += (torsBaru - p.tors) * 0.08;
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

    // --- langkah: lutut terangkat relatif pinggul, atau mata kaki lebih tinggi dari mata kaki satunya ---
    const kakiTerlihat = lm[27].v > 0.5 && lm[28].v > 0.5;
    for (let s = 0; s < 2; s++) {
      // garis dasar lutut = posisi lutut terendah, naik cepat dan turun pelan
      B.lutut[s] += (dk[s] - B.lutut[s]) * (dk[s] > B.lutut[s] ? 0.2 : 0.003);
      let angkat = (B.lutut[s] - dk[s]) / T;
      if (kakiTerlihat) {
        const kaki = s === 0 ? lm[27] : lm[28], lain = s === 0 ? lm[28] : lm[27];
        angkat = Math.max(angkat, (lain.y - kaki.y) / T * 0.8);
      }
      p.angkat[s] = angkat;
      if (!p.atas[s] && angkat > AMBANG.lututNaik) {
        p.atas[s] = true;
        if (p.sisiTerakhir !== s || g.waktu - p.tLangkahTerakhir > 0.7) catatLangkah(p, s);
      } else if (p.atas[s] && angkat < AMBANG.lututTurun) p.atas[s] = false;
    }

    // --- lompat / jongkok: pinggul naik atau turun dari garis dasar ---
    const naik = (B.pinggulY - pinggul.y) / T;
    if (!p.lompat && naik > AMBANG.lompatNaik) { p.lompat = true; p.lompatN++; }
    else if (p.lompat && naik < AMBANG.lompatTurun) p.lompat = false;
    if (!p.jongkok && naik < -AMBANG.jongkokTurun) { p.jongkok = true; p.jongkokN++; }
    else if (p.jongkok && naik > -AMBANG.jongkokNaik) p.jongkok = false;
    if (Math.abs(naik) < 0.1) B.pinggulY += (pinggul.y - B.pinggulY) * 0.01;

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

    // --- kesiapan kalibrasi: badan utuh dan diam ±1 detik ---
    p.tSiap = p.utuh && p.tenang < 0.6 ? p.tSiap + dt : 0;

    p.nilai = { angkatK: p.angkat[0], angkatKa: p.angkat[1], naik, dx, tors: T, tenang: p.tenang };
  }

  g.kalibrasi = function (p) {
    if (!p.lm) { p.terkalibrasi = true; return; }
    const lm = p.lm, pinggul = tengah(lm[23], lm[24]);
    p.base = { pinggulY: pinggul.y, tengahX: pinggul.x, lutut: [lm[25].y - lm[23].y, lm[26].y - lm[24].y] };
    p.terkalibrasi = true;
  };

  function catatLangkah(p, s) {
    p.sisiTerakhir = s; p.tLangkahTerakhir = g.waktu;
    p.langkah++; p.riwayat.push(g.waktu);
    if (g.onLangkah) g.onLangkah(p);
  }

  function hitungIrama(p, dt) {
    while (p.riwayat.length && g.waktu - p.riwayat[0] > 2) p.riwayat.shift();
    const target = p.riwayat.length / 2;
    p.irama += (target - p.irama) * Math.min(1, dt * 3);
    p.kecepatan = Math.min(1.7, p.irama / AMBANG.iramaNormal);
  }

  // ---------- Simulasi keyboard ----------
  const KUNCI = [
    { jalan: 'KeyF', lari: 'KeyG', kiri: 'KeyA', kanan: 'KeyD', lompat: 'KeyW', jongkok: 'KeyS', raihKiri: 'KeyQ', raihKanan: 'KeyE', dua: 'KeyR' },
    { jalan: 'KeyK', lari: 'KeyL', kiri: 'ArrowLeft', kanan: 'ArrowRight', lompat: 'ArrowUp', jongkok: 'ArrowDown', raihKiri: 'KeyU', raihKanan: 'KeyO', dua: 'KeyI' },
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
    p.lompat = lompat; p.jongkok = jongkok;
    p.geser = t.has(k.kiri) ? -1 : t.has(k.kanan) ? 1 : 0;
    p.raihKiri = t.has(k.raihKiri); p.raihKanan = t.has(k.raihKanan);
    p.duaTangan = t.has(k.dua);
    p.terlihat = p.utuh = true;
  }
  g.KUNCI_SIM = new Set(KUNCI.flatMap(k => Object.values(k)));
})();
