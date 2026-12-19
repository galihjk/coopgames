'use strict';
// =====================================================================
// data-musuh.js — jenis musuh, cara bergeraknya, dan serangannya.
//
// Musuh baru: tambah entri di MUSUH + gambar di GAMBAR_MUSUH (gambar.js).
//   gerak   : kunci GERAK (cara mendekati sasaran)
//   serang  : daftar kunci SERANGAN_M. Bos memilih berdasarkan jarak dan riwayat jurus.
//   dekat   : jarak berhenti mendekat (gerak 'jalan')
//   tiap    : (opsional) fungsi per frame, mis. bos memanggil anak buah
//   bos     : true = bar nyawa besar, tak terdorong, tak ikut pengali jumlah
//   terbang : true = bisa melintas di atas air
//   renang  : true = melintasi air & pasir pasang (kepiting); digambar setengah terendam di air
//   kebal   : (keadaan) e.kebal = true → tak bisa dilukai (Tirta di dalam cangkang, Cermin memanggil bayangan, dll.);
//             pemain & bot mendahulukan musuh lain yang tidak kebal
//   tiapDummy : TIAP tetap jalan di arena boneka Tester (fase bos yang ingin diamati)
//   bayangan  : salinan kelabu sebuah peran (digambar dengan gambarPahlawan); anakBuyar (bos) = buyar saat bos kalah
//   retak     : bos kalah jadi boneka 'retak' (Cermin Kelabu), bukan dimurnikan
//   rusak     : bos kalah jadi boneka 'rusak' (Goblinator: mesin ambruk berasap), bukan dimurnikan
//
// Serangan musuh memiliki ancang-ancang. Serangan area memakai telegraf merah
// (buatBahaya) yang mengisi penuh sebelum melukai.
//   siap  : lama ancang-ancang (musuh diam di tempat)
//   pulih : jeda diam setelah serangan
//   jeda  : waktu tunggu sebelum boleh menyerang lagi
//   mulai(e, a) : dipanggil saat ancang-ancang dimulai
//   lepas(e, a) : dipanggil saat ancang-ancang selesai
//   tiap(e, a, dt, siap) : (opsional) tiap frame selama serangan berlangsung
// Lama ancang-ancang selalu dibaca lewat siapM(sd) agar ikut tingkat kesulitan.
// =====================================================================

const JEDA_ULANG_SERANG_BOS = 1.2; // detik tambahan untuk mendekat sebelum mengulang serangan jauh

const MUSUH = {
  lendir: { nama: 'Lendir', hp: 28, cepat: 48, r: 13, gerak: 'lompat', serang: ['loncat'], warna: '#7ed957' },
  goblin: { nama: 'Goblin', hp: 42, cepat: 60, r: 13, gerak: 'jalan', dekat: 26, serang: ['ayun'] },
  jamur:  { nama: 'Jamur Sembur', hp: 34, cepat: 30, r: 14, gerak: 'jaga', jarakJaga: 170, serang: ['sembur'] },
  golem:  { nama: 'Golem Lumut', gelar: 'Penjaga Rimba Purba · dirasuki Kabut', hp: 1000, cepat: 34, r: 34, bos: true, gerak: 'jalan', dekat: 50,
            serang: ['hantam', 'lempar'], tiap: 'golem' },
  tawon:  { nama: 'Tawon', hp: 22, cepat: 80, r: 11, gerak: 'terbang', terbang: true, serang: ['sengat'] },
  // sarang: diam, tidak menyerang, melahirkan tawon (rintangan.js)
  sarang: { nama: 'Sarang Tawon', hp: 80, cepat: 0, r: 16, gerak: 'diam', tetap: true, serang: [], tiap: 'sarang' },
  // ---- Level 3: Pantai Karang ----
  kepiting: { nama: 'Kepiting', hp: 40, cepat: 66, r: 13, gerak: 'samping', dekat: 24, renang: true, serang: ['capit'] },
  kepitingKecil: { nama: 'Anak Kepiting', hp: 18, cepat: 78, r: 10, gerak: 'samping', dekat: 20, renang: true, serang: ['capitKecil'] },
  camar:  { nama: 'Camar', hp: 24, cepat: 96, r: 11, gerak: 'terbang', terbang: true, serang: ['tukik'] },
  kerang: { nama: 'Kerang Sembur', hp: 48, cepat: 16, r: 15, gerak: 'jaga', jarakJaga: 190, serang: ['semburAir'] },
  tirta:  { nama: 'Tirta', gelar: 'Penyu Karang · Penjaga Agung Selatan · dirasuki Kabut', hp: 1300, cepat: 24, r: 38, bos: true,
            gerak: 'jalan', dekat: 58, serang: ['sapu', 'ombak', 'pancur'], tiap: 'tirta', tiapDummy: true },
  rajaGoblin: { nama: 'Raja Goblin', gelar: 'Raja para Goblin · sekutu Kabut', kabur: 'Aku akan kembali!', hp: 1100, cepat: 46, r: 26, bos: true, gerak: 'jalan', dekat: 40,
            serang: ['putar', 'terjang'], tiap: 'rajaGoblin' },
  // ---- Level 4: Gua Kristal ----
  kelelawar: { nama: 'Kelelawar Gua', hp: 22, cepat: 92, r: 11, gerak: 'terbang', terbang: true, serang: ['sambar'] },
  kumbang: { nama: 'Kumbang Kristal', hp: 56, cepat: 50, r: 14, gerak: 'jalan', dekat: 30, serang: ['seruduk'] },
  tunas:  { nama: 'Tunas Kristal', hp: 44, cepat: 12, r: 14, gerak: 'jaga', jarakJaga: 200, serang: ['serpih'] },
  cermin: { nama: 'Cermin Kelabu', gelar: 'Cermin tua Gua Kristal · dirasuki Kabut', hp: 1200, cepat: 22, r: 32, bos: true,
            gerak: 'jalan', dekat: 110, serang: ['tolakCermin', 'sinarCermin', 'serpihCermin', 'pecahanCermin'], tiap: 'cermin', tiapDummy: true,
            anakBuyar: true, retak: true },
  // salinan kelabu yang keluar dari cermin; satu per pahlawan, meniru perannya
  bayanganKsatria: { nama: 'Bayangan Ksatria', hp: 70, cepat: 72, r: 12, gerak: 'jalan', dekat: 22, serang: ['tebasBayang'], bayangan: 'ksatria' },
  bayanganPemanah: { nama: 'Bayangan Pemanah', hp: 50, cepat: 62, r: 12, gerak: 'jaga', jarakJaga: 210, serang: ['panahBayang'], bayangan: 'pemanah' },
  bayanganPenyihir: { nama: 'Bayangan Penyihir', hp: 50, cepat: 52, r: 12, gerak: 'jaga', jarakJaga: 190, serang: ['apiBayang'], bayangan: 'penyihir' },
  bayanganPenyembuh: { nama: 'Bayangan Penyembuh', hp: 56, cepat: 56, r: 12, gerak: 'jaga', jarakJaga: 170, serang: ['sinarBayang'], bayangan: 'penyembuh', tiap: 'pulihBayang' },
  // ---- Level 5: Gurun Emas ----
  nasar: { nama: 'Burung Nasar', hp: 26, cepat: 88, r: 12, gerak: 'terbang', terbang: true, serang: ['tukik'] },
  kalajengking: { nama: 'Kalajengking', hp: 60, cepat: 50, r: 14, gerak: 'jalan', dekat: 30, serang: ['sengatEkor'] },
  ularPasir: { nama: 'Ular Pasir', hp: 36, cepat: 72, r: 12, gerak: 'samping', dekat: 26, serang: ['patukUlar', 'ludahBisa'] },
  senja: { nama: 'Senja', gelar: 'Sfinks Pasir · Penjaga Agung Barat · dirasuki Kabut', hp: 1350, cepat: 30, r: 34, bos: true,
           gerak: 'jalan', dekat: 64, serang: ['cakarSenja', 'pusaranPasir', 'panasSenja'], tiap: 'senja', tiapDummy: true },
  // ---- Level 6: Rawa Kunang ----
  katak: { nama: 'Katak Lumpur', hp: 40, cepat: 46, r: 13, gerak: 'lompat', serang: ['ludahLumpur'] },
  capung: { nama: 'Capung Kabut', hp: 22, cepat: 96, r: 11, gerak: 'terbang', terbang: true, serang: ['sambar'] },
  // sulur: berakar di tempat (tak terdorong), menjerat dari jauh
  sulur: { nama: 'Sulur Kabut', hp: 64, cepat: 0, r: 15, gerak: 'diam', tetap: true, serang: ['jeratAkar'] },
  beringin: { nama: 'Beringin Murung', gelar: 'Pohon tua Rawa Kunang · dirasuki Kabut', hp: 1500, cepat: 0, r: 40, bos: true,
              gerak: 'diam', dekat: 0, serang: ['sabetCabang', 'jeratBeringin', 'hujanBiji'], tiap: 'beringin', tiapDummy: true },
  // ---- Level 7: Puncak Salju ----
  serigala: { nama: 'Serigala Salju', hp: 40, cepat: 84, r: 13, gerak: 'jalan', dekat: 26, serang: ['terkam'] },
  manusiaSalju: { nama: 'Manusia Salju', hp: 52, cepat: 22, r: 15, gerak: 'jaga', jarakJaga: 200, serang: ['bolaSalju'] },
  landak: { nama: 'Landak Es', hp: 58, cepat: 38, r: 14, gerak: 'jalan', dekat: 70, serang: ['duriEs'] },
  himawan: { nama: 'Himawan', gelar: 'Beruang Es · Penjaga Agung Utara · dirasuki Kabut', hp: 1600, cepat: 34, r: 38, bos: true,
             gerak: 'jalan', dekat: 60, serang: ['hantamBeku', 'tombakEs', 'bongkahEs', 'serpihBeku'], tiap: 'himawan', tiapDummy: true },
  // kristal yang menghidupi Badai Salju Himawan: diam, tidak menyerang; semua pecah → badai reda
  kristalBadai: { nama: 'Kristal Badai', hp: 60, cepat: 0, r: 15, gerak: 'diam', tetap: true, serang: [] },
  // ---- Level 8: Benteng Goblin ----
  goblinPerisai: { nama: 'Goblin Perisai', hp: 78, cepat: 44, r: 15, gerak: 'jalan', dekat: 26, serang: ['hantamPerisai'] },
  goblinBom: { nama: 'Goblin Bom', hp: 34, cepat: 58, r: 12, gerak: 'jaga', jarakJaga: 190, serang: ['ketapel', 'lemparBom'] },
  // meriam: mesin perang yang dipasang di tempat (tak terdorong), menembakkan bola besi sepanjang lajur
  meriam: { nama: 'Meriam Goblin', hp: 70, cepat: 0, r: 16, gerak: 'diam', tetap: true, serang: ['tembakMeriam'] },
  // Goblinator dikemudikan Raja Goblin. Kalah = mesin rusak (boneka 'rusak'); Raja keluar & kabur lewat adegan bos[8].
  goblinator: { nama: 'Goblinator', gelar: 'Mesin perang Raja Goblin', hp: 1800, cepat: 30, r: 40, bos: true, rusak: true,
                gerak: 'jalan', dekat: 62, serang: ['tinjuMesin', 'roketGoblin', 'gilasMesin', 'pelurMesin'], tiap: 'goblinator', tiapDummy: true },
  // ---- Level 9: Pulau Awan ----
  elangBadai: { nama: 'Elang Badai', hp: 30, cepat: 98, r: 12, gerak: 'terbang', terbang: true, serang: ['tukik'] },
  // roh petir: awan kecil bermuatan listrik yang melayang rendah di atas pulau (tidak melintasi lautan awan, supaya tidak
  // mundur ke tempat yang tak terjangkau pahlawan jarak dekat); sambarannya tertarik ke tiang penangkal (awan.js)
  rohPetir: { nama: 'Roh Petir', hp: 40, cepat: 40, r: 13, gerak: 'jaga', jarakJaga: 210, serang: ['bolaPetir', 'sambarPetir'] },
  gumpalAwan: { nama: 'Gumpal Awan', hp: 84, cepat: 36, r: 16, gerak: 'jalan', dekat: 70, serang: ['hembusAwan'] },
  // Fajar, Rajawali Badai: terbang (melintas di atas lautan awan). Mata Badai di 66%/33% (awan.js).
  fajar: { nama: 'Fajar', gelar: 'Rajawali Badai · Penjaga Agung Timur · dirasuki Kabut', hp: 1900, cepat: 46, r: 38, bos: true, terbang: true,
           gerak: 'jalan', dekat: 66, serang: ['kepakBadai', 'petirFajar', 'tukikFajar', 'buluBadai'], tiap: 'fajar', tiapDummy: true },
};
const JENIS_BAYANGAN = { ksatria: 'bayanganKsatria', pemanah: 'bayanganPemanah', penyihir: 'bayanganPenyihir', penyembuh: 'bayanganPenyembuh' };

const SERANGAN_M = {
  loncat: {
    jarak: 46, siap: 0.6, pulih: 0.55, jeda: 1.0, pindah: true,
    mulai(e, a) { a.zx = e.x + Math.cos(a.a) * 26; a.zy = e.y + Math.sin(a.a) * 26; buatBahaya(a.zx, a.zy, 26, siapM(this), 8, e, { melee: true }); },
    lepas(e, a) { e.vx += Math.cos(a.a) * 200; e.vy += Math.sin(a.a) * 200; },
  },
  ayun: {
    jarak: 42, siap: 0.65, pulih: 0.45, jeda: 0.9,
    mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 24, e.y + Math.sin(a.a) * 24, 30, siapM(this), 10, e, { melee: true }); },
    lepas() { Snd.main('tebas'); },
  },
  sembur: {
    jarak: 240, siap: 0.6, pulih: 0.5, jeda: 1.9,
    lepas(e, a) {
      const t = a.sasaran;
      const sd = Math.atan2(t.y - e.y, t.x - e.x);
      peluru.push({ pihak: 'musuh', jenis: 'spora', dari: e, x: e.x, y: e.y - 6, vx: Math.cos(sd) * 125, vy: Math.sin(sd) * 125, r: 7, dmg: 8, pengaliTim: e.pengaliTim, umur: 2.6 });
      Snd.main('sembur');
    },
  },
  // ---- bos: Golem Lumut ----
  hantam: {
    nama: 'Hantam', jarak: 85, siap: 1.1, pulih: 0.7, jeda: 0.8,
    mulai(e) { buatBahaya(e.x, e.y, 92, siapM(this), 16, e, { dorong: 240, melee: true }); },
    lepas(e) {
      G.goyang = 0.35; Snd.main('dentum');
      for (let i = 0; i < 18; i++) {
        const s = i / 18 * TAU;
        partikel.push({ x: e.x + Math.cos(s) * 40, y: e.y + Math.sin(s) * 40, vx: Math.cos(s) * 90, vy: Math.sin(s) * 90, t: 0, tMax: 0.5, warna: '#b79e74', uk: 5, jenis: 'bulat' });
      }
    },
  },
  lempar: {
    nama: 'Lempar Batu', jarak: 420, siap: 0.55, pulih: 0.6, jeda: 1.3,
    mulai(e) {
      // Makin terdesak, makin banyak batu (1 → 2 → 3 sasaran).
      const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
      const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
      for (const p of hidup) buatBahaya(p.x, p.y, 40, 1.5 * KES().siap, 14, e, { batu: true, mandiri: true });
      Snd.main('lempar');
    },
  },
};

// ---- Tawon: lingkaran di posisi sasaran, lalu menukik ke sana ----
SERANGAN_M.sengat = {
  jarak: 130, siap: 0.75, pulih: 0.5, jeda: 1.7, pindah: true,
  mulai(e, a) { a.zx = a.sasaran.x; a.zy = a.sasaran.y; buatBahaya(a.zx, a.zy, 24, siapM(this), 7, e); },
  lepas(e, a) { e.vx += (a.zx - e.x) * 5.5; e.vy += (a.zy - e.y) * 5.5; Snd.main('sembur'); },
};
// ---- bos: Raja Goblin ----
SERANGAN_M.putar = {
  nama: 'Putar', jarak: 70, siap: 0.95, pulih: 0.6, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 80, siapM(this), 15, e, { dorong: 220, melee: true }); },
  lepas(e) { Snd.main('putar'); efek.push({ jenis: 'putar', ikut: e, r: 80, t: 0, tMax: 0.35 }); },
};
// Titik mendarat berhenti di tepi badan sasaran yang diam. Pusat telegraf mengikuti titik ini.
function titikTerjang(e, t) {
  const langkah = Math.max(0, 1 - (e.r + t.r) / (jarak(e, t) || 1));
  return { x: lerp(e.x, t.x, langkah), y: lerp(e.y, t.y, langkah) };
}
SERANGAN_M.terjang = {
  nama: 'Terjang', jarak: 380, siap: 1.1, pulih: 0.8, jeda: 1.3, pindah: true,
  boleh(e, t) {
    const titik = titikTerjang(e, t);
    return jalanLurusBebas(e, titik.x, titik.y);
  },
  mulai(e, a) {
    const titik = titikTerjang(e, a.sasaran);
    a.zx = titik.x; a.zy = titik.y;
    buatBahaya(a.zx, a.zy, 58, siapM(this), 18, e, { dorong: 200 });
    Snd.main('tanda');
  },
  // 40% terakhir ancang-ancang: melompat menuju titik sasaran, mendarat tepat saat lingkaran penuh.
  tiap(e, a, dt, siap) {
    if (a.t < siap * 0.6 || dt <= 0) return;
    const sisa = Math.max(dt, siap - a.t), f = Math.min(1, dt / sisa);
    const nx = lerp(e.x, a.zx, f), ny = lerp(e.y, a.zy, f);
    if (jalanLurusBebas(e, nx, ny) &&
        batasTempurBebas(e, { x: nx, y: ny })) { e.x = nx; e.y = ny; }
    e.lompatTinggi = Math.sin(clamp((a.t - siap * 0.6) / (siap * 0.4), 0, 1) * Math.PI) * 40;
  },
  lepas(e) { e.lompatTinggi = 0; G.goyang = 0.3; Snd.main('dentum'); },
};

// ---- Level 3 ----
SERANGAN_M.capit = {
  jarak: 40, siap: 0.55, pulih: 0.45, jeda: 1.0,
  mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 22, e.y + Math.sin(a.a) * 22, 26, siapM(this), 10, e, { melee: true }); },
  lepas() { Snd.main('tebas'); },
};
SERANGAN_M.capitKecil = {
  jarak: 32, siap: 0.5, pulih: 0.4, jeda: 1.1,
  mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 16, e.y + Math.sin(a.a) * 16, 20, siapM(this), 6, e, { melee: true }); },
};
SERANGAN_M.tukik = { // camar menukik ke titik sasaran
  jarak: 150, siap: 0.7, pulih: 0.5, jeda: 1.6, pindah: true,
  mulai(e, a) { a.zx = a.sasaran.x; a.zy = a.sasaran.y; buatBahaya(a.zx, a.zy, 24, siapM(this), 8, e); },
  lepas(e, a) { e.vx += (a.zx - e.x) * 5.5; e.vy += (a.zy - e.y) * 5.5; Snd.main('sembur'); },
};
SERANGAN_M.semburAir = { // 3 tetes air menyebar
  jarak: 250, siap: 0.65, pulih: 0.5, jeda: 2.1,
  lepas(e, a) {
    const t = a.sasaran, sd = Math.atan2(t.y - e.y, t.x - e.x);
    for (const da of [-0.28, 0, 0.28]) peluru.push({ pihak: 'musuh', jenis: 'air', dari: e, x: e.x, y: e.y - 6, vx: Math.cos(sd + da) * 140, vy: Math.sin(sd + da) * 140, r: 6, dmg: 6, pengaliTim: e.pengaliTim, umur: 2.2 });
    Snd.main('sembur');
  },
};
// ---- bos: Tirta ----
// Tirta memilih di antara sapuan sirip, lajur ombak, dan pancuran di posisi pemain.
SERANGAN_M.sapu = {
  nama: 'Sapu', jarak: 92, siap: 1.0, pulih: 0.7, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 98, siapM(this), 15, e, { dorong: 240, melee: true }); },
  lepas(e) { G.goyang = 0.3; Snd.main('ombak'); efek.push({ jenis: 'putar', ikut: e, r: 98, t: 0, tMax: 0.35, biru: true }); },
};
// Ujung lajur = kontak pertama antara seluruh muka ombak dan petak penghalang.
function panjangOmbak(x, y, c, s, lebar, maks) {
  const setengah = lebar / 2, sx = Math.abs(s) * setengah, sy = Math.abs(c) * setengah;
  const tujuanX = x + c * maks, tujuanY = y + s * maks;
  const x0 = Math.floor((Math.min(x, tujuanX) - sx) / T), x1 = Math.floor((Math.max(x, tujuanX) + sx) / T);
  const y0 = Math.floor((Math.min(y, tujuanY) - sy) / T), y1 = Math.floor((Math.max(y, tujuanY) + sy) / T);
  const setengahPetak = T / 2, rentangMaju = (Math.abs(c) + Math.abs(s)) * setengahPetak;
  let panjang = maks;
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!halangiTembak(tx, ty) && petak(tx, ty) !== 'T') continue;
    const dx = (tx + 0.5) * T - x, dy = (ty + 0.5) * T - y;
    // Cari selang tumpang tindih pada sumbu X, Y, dan arah maju ombak.
    let masuk = 0, keluar = panjang;
    for (const [laju, jarak, rentang] of [[c, dx, setengahPetak + sx], [s, dy, setengahPetak + sy], [1, dx * c + dy * s, rentangMaju]]) {
      if (Math.abs(laju) < 1e-10) {
        if (Math.abs(jarak) > rentang) { keluar = -1; break; }
      } else {
        const tengah = jarak / laju, sisi = rentang / Math.abs(laju);
        masuk = Math.max(masuk, tengah - sisi);
        keluar = Math.min(keluar, tengah + sisi);
      }
    }
    if (masuk <= keluar && keluar > 0) panjang = masuk;
  }
  return panjang;
}
SERANGAN_M.ombak = {
  nama: 'Ombak', jarak: 640, siap: 1.25, pulih: 0.9, jeda: 1.5,
  boleh: (e, t, d) => d >= e.r,
  mulai(e, a) {
    // nyawa < 50%: dua jalur berkipas
    const arah = e.hp < e.hpMax * 0.5 ? [a.a - 0.33, a.a + 0.33] : [a.a];
    a.jalur = [];
    for (const sudut of arah) {
      const c = Math.cos(sudut), s = Math.sin(sudut), lebar = 66;
      const ax = e.x + c * e.r, ay = e.y + s * e.r;
      const l = panjangOmbak(ax, ay, c, s, lebar, 600 - e.r);
      if (l > 0) a.jalur.push({ ax, ay, bx: ax + c * l, by: ay + s * l, lebar });
    }
    for (const g of a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 17, e, { garis: g, dorong: 260 });
    Snd.main('tanda');
  },
  lepas(e, a) {
    for (const g of a.jalur) efek.push({ jenis: 'ombak', g, t: 0, tMax: 0.55 });
    G.goyang = 0.25; Snd.main('ombak');
  },
};
SERANGAN_M.pancur = {
  nama: 'Pancur', jarak: 470, siap: 0.5, dampak: 1.4, pulih: 0.6, jeda: 1.3,
  mulai(e) {
    const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
    for (const p of hidup) buatBahaya(p.x, p.y, 38, this.dampak * KES().siap, 13, e, { air: true });
    Snd.main('sembur');
  },
};
// Masuk cangkang (dipicu TIAP.tirta di batas nyawa): kebal, anak kepiting keluar. Anak habis → kepala keluar lebih cepat.
SERANGAN_M.cangkang = {
  nama: 'Masuk Cangkang', jarak: 0, siap: 0.35, pulih: 4.2, jeda: 0.6,
  mulai(e, a) {
    e.kebal = true; e.anak = [];
    const dummy = L.tester?.arenaDummy;
    const n = dummy ? 0 : Math.max(2, Math.round(3 * L.pengaliJumlah));
    for (let i = 0; i < n; i++) {
      const s = i / n * TAU, x = e.x + Math.cos(s) * 70, y = e.y + Math.sin(s) * 70;
      if (tabrak(x, y, 10, true)) continue;
      const k = buatMusuh('kepitingKecil', x, y, L.pengaliNyawa); k.muncul = 0.5;
      e.anak.push(k); musuh.push(k);
    }
    if (!dummy) pasangBanner('Tirta masuk cangkang! Kalahkan anak kepiting');
    Snd.main('tink');
  },
  tiap(e, a, dt, siap) {
    const akhir = siap + this.pulih;
    if (!L.tester?.arenaDummy && a.t > siap + 0.8 && a.t < akhir - 0.5 && !e.anak.some(k => k.hidup)) a.t = akhir - 0.5;
    if (a.t >= akhir - 0.4 && e.kebal) { e.kebal = false; Snd.main('raung'); }
  },
};

// ---- Level 4: Gua Kristal ----
SERANGAN_M.sambar = { // kelelawar menukik ke titik sasaran
  jarak: 140, siap: 0.65, pulih: 0.5, jeda: 1.5, pindah: true,
  mulai(e, a) { a.zx = a.sasaran.x; a.zy = a.sasaran.y; buatBahaya(a.zx, a.zy, 24, siapM(this), 8, e); },
  lepas(e, a) { e.vx += (a.zx - e.x) * 5.5; e.vy += (a.zy - e.y) * 5.5; Snd.main('sembur'); },
};
SERANGAN_M.seruduk = { // kumbang: menyeruduk pendek ke depan
  jarak: 70, siap: 0.75, pulih: 0.6, jeda: 1.4, pindah: true,
  mulai(e, a) { a.zx = e.x + Math.cos(a.a) * 40; a.zy = e.y + Math.sin(a.a) * 40; buatBahaya(a.zx, a.zy, 30, siapM(this), 12, e, { melee: true, dorong: 160 }); },
  lepas(e, a) { e.vx += Math.cos(a.a) * 260; e.vy += Math.sin(a.a) * 260; Snd.main('tebas'); },
};
SERANGAN_M.serpih = { // tunas kristal: serpihan yang ikut memantul di kristal
  jarak: 250, siap: 0.7, pulih: 0.5, jeda: 2.0,
  lepas(e, a) {
    const t = a.sasaran, sd = Math.atan2(t.y - e.y, t.x - e.x);
    peluru.push({ pihak: 'musuh', jenis: 'serpih', dari: e, x: e.x, y: e.y - 6, vx: Math.cos(sd) * 150, vy: Math.sin(sd) * 150, r: 6, dmg: 8, pengaliTim: e.pengaliTim, umur: 2.6 });
    Snd.main('tink');
  },
};
// ---- bos: Cermin Kelabu ----
SERANGAN_M.tolakCermin = {
  nama: 'Gelombang Cermin', jarak: 92, siap: 1.0, pulih: 0.7, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 96, siapM(this), 14, e, { dorong: 240, melee: true }); },
  lepas(e) { G.goyang = 0.25; Snd.main('dentum'); efek.push({ jenis: 'putar', ikut: e, r: 96, t: 0, tMax: 0.35, biru: true }); },
};
SERANGAN_M.sinarCermin = { // sinar lurus dari permukaan cermin; nyawa < 50%: dua sinar berkipas
  nama: 'Sinar Cermin', jarak: 560, siap: 1.15, pulih: 0.8, jeda: 1.5,
  boleh: (e, t, d) => d >= e.r,
  mulai(e, a) {
    const arah = e.hp < e.hpMax * 0.5 ? [a.a - 0.35, a.a + 0.35] : [a.a];
    a.jalur = [];
    for (const sudut of arah) {
      const c = Math.cos(sudut), s = Math.sin(sudut), lebar = 44;
      const ax = e.x + c * e.r, ay = e.y + s * e.r;
      const l = panjangOmbak(ax, ay, c, s, lebar, 560 - e.r);
      if (l > 0) a.jalur.push({ ax, ay, bx: ax + c * l, by: ay + s * l, lebar });
    }
    for (const g of a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 15, e, { garis: g });
    Snd.main('tanda');
  },
  lepas(e, a) { for (const g of a.jalur) efek.push({ jenis: 'sinarCermin', g, t: 0, tMax: 0.45 }); Snd.main('tink'); },
};
SERANGAN_M.serpihCermin = { // serpihan cermin jatuh di posisi pemain (1 → 2 → 3 sasaran)
  nama: 'Hujan Serpih', jarak: 470, siap: 0.5, dampak: 1.35, pulih: 0.6, jeda: 1.3,
  mulai(e) {
    const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
    for (const p of hidup) buatBahaya(p.x, p.y, 36, this.dampak * KES().siap, 12, e, { serpih: true });
    Snd.main('lempar');
  },
};
// Memanggil bayangan (dipicu TIAP.cermin): kebal, satu salinan kelabu per pahlawan. Bayangan habis → selesai lebih cepat.
SERANGAN_M.bayangkan = {
  nama: 'Panggil Bayangan', jarak: 0, siap: 0.4, pulih: 7.0, jeda: 0.6,
  mulai(e, a) {
    e.kebal = true; e.anak = [];
    const dummy = L.tester?.arenaDummy;
    const daftar = dummy ? [] : tim.map(p => JENIS_BAYANGAN[p.peranId]).filter(Boolean);
    daftar.forEach((jenis, i) => {
      const s = Math.PI / 2 + (i - (daftar.length - 1) / 2) * 0.9, q = titikBebasDekat(e.x + Math.cos(s) * 78, e.y + Math.sin(s) * 78, 12);
      const k = buatMusuh(jenis, q.x, q.y, KES().nyawa); k.muncul = 0.6;
      e.anak.push(k); musuh.push(k);
    });
    if (!dummy) pasangBanner('Cermin memanggil bayangan kalian! Kalahkan bayangannya');
    Snd.main('tink');
  },
  tiap(e, a, dt, siap) {
    const akhir = siap + this.pulih;
    if (a.t > siap + 0.8 && a.t < akhir - 0.5 && !e.anak.some(k => k.hidup)) a.t = akhir - 0.5;
    if (a.t >= akhir - 0.4 && e.kebal) { e.kebal = false; Snd.main('raung'); }
  },
};
// ---- bayangan: serangan meniru peran, lebih lemah dari aslinya ----
SERANGAN_M.tebasBayang = {
  jarak: 40, siap: 0.6, pulih: 0.45, jeda: 1.0,
  mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 22, e.y + Math.sin(a.a) * 22, 28, siapM(this), 10, e, { melee: true }); },
  lepas() { Snd.main('tebas'); },
};
SERANGAN_M.panahBayang = {
  jarak: 260, siap: 0.6, pulih: 0.5, jeda: 1.6,
  lepas(e, a) {
    const t = a.sasaran, sd = Math.atan2(t.y - e.y, t.x - e.x);
    peluru.push({ pihak: 'musuh', jenis: 'bayang', panah: true, dari: e, x: e.x, y: e.y - 6, vx: Math.cos(sd) * 210, vy: Math.sin(sd) * 210, r: 5, dmg: 8, pengaliTim: e.pengaliTim, umur: 2 });
    Snd.main('sembur');
  },
};
SERANGAN_M.apiBayang = { // lingkaran api kelabu di tempat sasaran
  jarak: 240, siap: 0.9, pulih: 0.5, jeda: 2.0,
  mulai(e, a) { buatBahaya(a.sasaran.x, a.sasaran.y, 34, siapM(this), 11, e); },
  lepas() { Snd.main('sembur'); },
};
SERANGAN_M.sinarBayang = {
  jarak: 220, siap: 0.6, pulih: 0.5, jeda: 1.8,
  lepas(e, a) {
    const t = a.sasaran, sd = Math.atan2(t.y - e.y, t.x - e.x);
    peluru.push({ pihak: 'musuh', jenis: 'bayang', dari: e, x: e.x, y: e.y - 6, vx: Math.cos(sd) * 130, vy: Math.sin(sd) * 130, r: 6, dmg: 6, pengaliTim: e.pengaliTim, umur: 2.4 });
  },
};

// ---- Level 5: Gurun Emas ----
SERANGAN_M.sengatEkor = { // kalajengking: ekor menyengat jauh ke depan
  jarak: 62, siap: 0.8, pulih: 0.5, jeda: 1.2,
  mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 36, e.y + Math.sin(a.a) * 36, 26, siapM(this), 12, e, { melee: true }); },
  lepas() { Snd.main('tebas'); },
};
SERANGAN_M.patukUlar = { // ular pasir: melesat pendek lalu mematuk
  jarak: 80, siap: 0.6, pulih: 0.55, jeda: 1.3, pindah: true,
  mulai(e, a) { a.zx = e.x + Math.cos(a.a) * 42; a.zy = e.y + Math.sin(a.a) * 42; buatBahaya(a.zx, a.zy, 24, siapM(this), 9, e, { melee: true }); },
  lepas(e, a) { e.vx += Math.cos(a.a) * 240; e.vy += Math.sin(a.a) * 240; Snd.main('sembur'); },
};
// ---- bos: Senja ----
SERANGAN_M.cakarSenja = {
  nama: 'Cakar', jarak: 96, siap: 0.95, pulih: 0.7, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 94, siapM(this), 15, e, { dorong: 230, melee: true }); },
  lepas(e) { G.goyang = 0.25; Snd.main('tebas'); efek.push({ jenis: 'putar', ikut: e, r: 94, t: 0, tMax: 0.35, emas: true }); },
};
SERANGAN_M.pusaranPasir = { // pusaran pasir bergerak lambat ke arah pemain; nyawa < 50%: tiga berkipas
  nama: 'Pusaran Pasir', jarak: 520, siap: 0.85, pulih: 0.6, jeda: 1.6,
  lepas(e, a) {
    const t = a.sasaran, sd = Math.atan2(t.y - e.y, t.x - e.x);
    for (const da of e.hp < e.hpMax * 0.5 ? [-0.4, 0, 0.4] : [0])
      peluru.push({ pihak: 'musuh', jenis: 'pusaran', dari: e, x: e.x + Math.cos(sd + da) * e.r, y: e.y + Math.sin(sd + da) * e.r,
        vx: Math.cos(sd + da) * 115, vy: Math.sin(sd + da) * 115, r: 14, dmg: 11, pengaliTim: e.pengaliTim, umur: 3.6 });
    Snd.main('angin');
  },
};
SERANGAN_M.panasSenja = { // semburan panas jatuh di posisi pemain (1 → 2 → 3 sasaran)
  nama: 'Sengatan Panas', jarak: 470, siap: 0.5, dampak: 1.4, pulih: 0.6, jeda: 1.3,
  mulai(e) {
    const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
    for (const p of hidup) buatBahaya(p.x, p.y, 40, this.dampak * KES().siap, 13, e, { panas: true });
    Snd.main('sembur');
  },
};
// Badai Senja (dipicu TIAP.senja): Senja terbang di dalam badai dan kebal; badai menyapu arena dari satu sisi.
// Pemain yang berlindung di balik pilar/dinding aman (gurun.js). Selesai bersama badainya.
SERANGAN_M.badaiSenja = {
  nama: 'Badai Senja', jarak: 0, siap: 0.5, pulih: 6.4, jeda: 0.6, // pulih ≥ BADAI.tandaBos + tiupBos (gurun.js)
  mulai(e) {
    e.kebal = true;
    mulaiBadaiSenja(e, Math.random() < 0.5 ? -1 : 1);
    pasangBanner('Badai Senja! Berlindung di balik pilar', 2.6);
  },
  tiap(e, a, dt, siap) {
    if (a.t >= siap + 0.6 && e.kebal && (!L.badai || !L.badai.bos)) { e.kebal = false; Snd.main('raung'); }
  },
};

// ---- Level 6: Rawa Kunang ----
// Jerat akar: lingkaran akar di bawah sasaran; yang terkena terluka & terjerat (root: tak bisa berjalan, tetap bisa
// menyerang). Imunitas root tetap berlaku (lukaiPemain). Status dibawa telegraf lewat `status` (updateBahaya).
const JERAT_AKAR = { root: 0.9, rootBos: 1.0 }; // lama terjerat (dtk), parameter playtest
SERANGAN_M.ludahLumpur = { // katak: gumpalan lumpur melambung lurus ke sasaran
  jarak: 200, siap: 0.6, pulih: 0.5, jeda: 1.8,
  lepas(e, a) {
    const t = a.sasaran, sd = Math.atan2(t.y - e.y, t.x - e.x);
    peluru.push({ pihak: 'musuh', jenis: 'lumpur', dari: e, x: e.x, y: e.y - 6, vx: Math.cos(sd) * 150, vy: Math.sin(sd) * 150, r: 7, dmg: 8, pengaliTim: e.pengaliTim, umur: 2.2 });
    Snd.main('sembur');
  },
};
SERANGAN_M.jeratAkar = { // sulur kabut: akar mencuat di bawah sasaran
  jarak: 280, siap: 0.5, dampak: 1.2, pulih: 0.6, jeda: 2.4,
  mulai(e, a) {
    const t = a.sasaran;
    buatBahaya(t.x, t.y, 30, this.dampak * KES().siap, 8, e, { akar: true, mandiri: true, status: [{ jenis: 'root', durasi: JERAT_AKAR.root }] });
  },
  lepas() { Snd.main('tebas'); },
};
// ---- bos: Beringin Murung (tidak berjalan; sulur & cabangnya yang menyerang) ----
SERANGAN_M.sabetCabang = {
  nama: 'Sabetan Cabang', jarak: 130, siap: 1.0, pulih: 0.7, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 125, siapM(this), 15, e, { dorong: 260, melee: true }); },
  lepas(e) { G.goyang = 0.25; Snd.main('putar'); efek.push({ jenis: 'putar', ikut: e, r: 125, t: 0, tMax: 0.4, daun: true }); },
};
SERANGAN_M.jeratBeringin = { // akar mencuat di bawah pemain (1 → 2 → 3 sasaran)
  nama: 'Jerat Akar', jarak: 480, siap: 0.5, dampak: 1.3, pulih: 0.6, jeda: 1.4,
  mulai(e) {
    const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
    for (const p of hidup) buatBahaya(p.x, p.y, 38, this.dampak * KES().siap, 12, e, { akar: true, mandiri: true, status: [{ jenis: 'root', durasi: JERAT_AKAR.rootBos }] });
    Snd.main('tanda');
  },
};
SERANGAN_M.hujanBiji = { // biji keras berkipas ke arah sasaran (3; nyawa < 50%: 5)
  nama: 'Hujan Biji', jarak: 520, siap: 0.8, pulih: 0.6, jeda: 1.6,
  lepas(e, a) {
    const t = a.sasaran, sd = Math.atan2(t.y - e.y, t.x - e.x);
    for (const da of e.hp < e.hpMax * 0.5 ? [-0.5, -0.25, 0, 0.25, 0.5] : [-0.3, 0, 0.3])
      peluru.push({ pihak: 'musuh', jenis: 'biji', dari: e, x: e.x + Math.cos(sd + da) * e.r, y: e.y - 10 + Math.sin(sd + da) * e.r,
        vx: Math.cos(sd + da) * 165, vy: Math.sin(sd + da) * 165, r: 7, dmg: 9, pengaliTim: e.pengaliTim, umur: 3 });
    Snd.main('lempar');
  },
};
// Padamkan Cahaya (dipicu TIAP.beringin): kunang-kunang di arena padam, arena makin gelap, Beringin kebal. Nyalakan
// lagi semua sarang kunang-kunang di arena (berdiri di dekatnya) → kebal selesai lebih cepat. Selama itu akar terus
// mencuat di bawah pemain. Batas waktu = pulih (rawa.js mengatur lentera & gelap).
SERANGAN_M.padamkanCahaya = {
  nama: 'Padamkan Cahaya', jarak: 0, siap: 0.5, pulih: 14, jeda: 0.6, jedaAkar: 2.2,
  mulai(e, a) {
    e.kebal = true; a.akarT = 1.2;
    padamkanLenteraBos(e);
    pasangBanner('Beringin memadamkan cahaya! Nyalakan lagi kunang-kunang', 2.8);
    Snd.main('raung');
  },
  tiap(e, a, dt, siap) {
    const akhir = siap + this.pulih;
    if (a.t > siap && a.t < akhir - 0.5) {
      a.akarT -= dt;
      if (a.akarT <= 0) {
        a.akarT = this.jedaAkar;
        const p = acak(tim.filter(q => !q.tumbang));
        if (p) buatBahaya(p.x, p.y, 34, 1.3 * KES().siap, 10, e, { akar: true, mandiri: true, status: [{ jenis: 'root', durasi: JERAT_AKAR.root }] });
      }
      if (a.t > siap + 0.8 && lenteraBosMenyala()) a.t = akhir - 0.5;
    }
    if (a.t >= akhir - 0.4 && e.kebal) { e.kebal = false; selesaiPadam(); Snd.main('raung'); }
  },
};

// ---- Level 7: Puncak Salju ----
SERANGAN_M.terkam = { // serigala: menerkam pendek ke depan
  jarak: 90, siap: 0.65, pulih: 0.55, jeda: 1.4, pindah: true,
  mulai(e, a) { a.zx = e.x + Math.cos(a.a) * 46; a.zy = e.y + Math.sin(a.a) * 46; buatBahaya(a.zx, a.zy, 26, siapM(this), 10, e, { melee: true }); },
  lepas(e, a) { e.vx += Math.cos(a.a) * 260; e.vy += Math.sin(a.a) * 260; Snd.main('tebas'); },
};
SERANGAN_M.bolaSalju = { // manusia salju: melempar bola salju
  jarak: 250, siap: 0.7, pulih: 0.5, jeda: 2.0,
  lepas(e, a) {
    const t = a.sasaran, sd = Math.atan2(t.y - e.y, t.x - e.x);
    peluru.push({ pihak: 'musuh', jenis: 'salju', dari: e, x: e.x, y: e.y - 10, vx: Math.cos(sd) * 140, vy: Math.sin(sd) * 140, r: 8, dmg: 9, pengaliTim: e.pengaliTim, umur: 2.4 });
    Snd.main('lempar');
  },
};
SERANGAN_M.duriEs = { // landak es: duri es memancar ke segala arah
  jarak: 120, siap: 0.8, pulih: 0.6, jeda: 2.2,
  lepas(e) {
    for (let i = 0; i < 8; i++) {
      const s = i / 8 * TAU + 0.2;
      peluru.push({ pihak: 'musuh', jenis: 'duri', dari: e, x: e.x + Math.cos(s) * 12, y: e.y + Math.sin(s) * 12, vx: Math.cos(s) * 150, vy: Math.sin(s) * 150, r: 5, dmg: 7, pengaliTim: e.pengaliTim, umur: 1.1 });
    }
    Snd.main('tink');
  },
};
// ---- bos: Himawan, Beruang Es ----
const DINGIN = { laju: 0.6, lama: 1.6 }; // Hantaman Beku: kena = melambat sebentar (parameter playtest)
SERANGAN_M.hantamBeku = {
  nama: 'Hantaman Beku', jarak: 100, siap: 1.05, pulih: 0.75, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 104, siapM(this), 16, e, { dorong: 220, melee: true, status: [{ jenis: 'slow', durasi: DINGIN.lama, laju: DINGIN.laju }] }); },
  lepas(e) {
    G.goyang = 0.35; Snd.main('dentum'); efek.push({ jenis: 'putar', ikut: e, r: 104, t: 0, tMax: 0.4, biru: true });
    for (let i = 0; i < 16; i++) { const s = i / 16 * TAU; partikel.push({ x: e.x + Math.cos(s) * 50, y: e.y + Math.sin(s) * 40, vx: Math.cos(s) * 110, vy: Math.sin(s) * 90, t: 0, tMax: 0.6, warna: i % 2 ? '#ffffff' : '#bfe6ff', uk: 4, jenis: 'bulat' }); }
  },
};
SERANGAN_M.tombakEs = { // deretan tombak es mencuat lurus ke arah sasaran; nyawa < 50%: dua deret berkipas
  nama: 'Tombak Es', jarak: 540, siap: 1.2, pulih: 0.8, jeda: 1.5,
  boleh: (e, t, d) => d >= e.r,
  mulai(e, a) {
    const arah = e.hp < e.hpMax * 0.5 ? [a.a - 0.35, a.a + 0.35] : [a.a];
    a.jalur = [];
    for (const sudut of arah) {
      const c = Math.cos(sudut), s = Math.sin(sudut), lebar = 46;
      const ax = e.x + c * e.r, ay = e.y + s * e.r;
      const l = panjangOmbak(ax, ay, c, s, lebar, 540 - e.r);
      if (l > 0) a.jalur.push({ ax, ay, bx: ax + c * l, by: ay + s * l, lebar });
    }
    for (const g of a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 15, e, { garis: g });
    Snd.main('tanda');
  },
  lepas(e, a) { for (const g of a.jalur) efek.push({ jenis: 'tombakEs', g, t: 0, tMax: 0.7 }); G.goyang = 0.2; Snd.main('tink'); },
};
SERANGAN_M.bongkahEs = { // bongkah es jatuh dari tebing di posisi pemain (1 → 2 → 3 sasaran)
  nama: 'Bongkah Es', jarak: 480, siap: 0.5, dampak: 1.4, pulih: 0.6, jeda: 1.3,
  mulai(e) {
    const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
    for (const p of hidup) buatBahaya(p.x, p.y, 40, this.dampak * KES().siap, 13, e, { es: true, mandiri: true });
    Snd.main('lempar');
  },
};
// Badai Salju (dipicu TIAP.himawan): Himawan kebal di dalam badai; kristal badai muncul di arena dan badai membuat tim
// melambat & sedikit terluka (salju.js). Semua kristal pecah → badai reda lebih cepat. Batas waktu = pulih.
SERANGAN_M.badaiSalju = {
  nama: 'Badai Salju', jarak: 0, siap: 0.5, pulih: 14, jeda: 0.6,
  mulai(e) {
    e.kebal = true;
    mulaiBadaiSalju(e);
    if (!L.tester?.arenaDummy) pasangBanner('Badai Salju! Hancurkan kristal badai', 2.8);
    Snd.main('raung');
  },
  tiap(e, a, dt, siap) {
    const akhir = siap + this.pulih;
    if (a.t > siap + 0.8 && a.t < akhir - 0.5 && !(e.anak || []).some(k => k.hidup)) a.t = akhir - 0.5;
    if (a.t >= akhir - 0.4 && e.kebal) { e.kebal = false; selesaiBadaiSalju(e); Snd.main('raung'); }
  },
};

// ---- Level 8: Benteng Goblin ----
SERANGAN_M.hantamPerisai = { // goblin perisai: menyeruduk dengan perisai, mendorong jauh
  jarak: 46, siap: 0.75, pulih: 0.6, jeda: 1.3,
  mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 26, e.y + Math.sin(a.a) * 26, 32, siapM(this), 11, e, { dorong: 230, melee: true }); },
  lepas(e, a) { e.vx += Math.cos(a.a) * 160; e.vy += Math.sin(a.a) * 160; Snd.main('dentum'); },
};
// ---------- proyektil yang bisa ditangkis/dipantulkan (masukan pemilik 19-12-2026: upgrade pemantul jarang terasa) ----------
// Satu bentuk peluru umum 'bolaBos' (bola bercahaya, warna per pemilik) supaya tiap level/bos punya tembakan tanpa gambar baru.
function tembakKipas(e, sasaran, o) {
  const sd = Math.atan2(sasaran.y - e.y, sasaran.x - e.x), n = o.n || 1, sebar = o.sebar || 0;
  for (let i = 0; i < n; i++) {
    const da = n > 1 ? (i / (n - 1) - 0.5) * sebar : 0;
    peluru.push({ pihak: 'musuh', jenis: o.jenis || 'bolaBos', warna: o.warna, inti: o.inti, dari: e, x: e.x + Math.cos(sd + da) * (e.r * 0.6), y: e.y - 8 + Math.sin(sd + da) * (e.r * 0.6),
      vx: Math.cos(sd + da) * o.laju, vy: Math.sin(sd + da) * o.laju, r: o.r || 6, dmg: o.dmg, pengaliTim: e.pengaliTim, umur: o.umur || 2.6 });
  }
  Snd.main(o.bunyi || 'sembur');
}
const jurusKipas = o => ({ nama: o.nama, jarak: o.jarak || 320, siap: o.siap || 0.7, pulih: o.pulih || 0.5, jeda: o.jeda || 2.4, boleh: o.boleh,
  lepas(e, a) { const besar = e.d.bos && e.hp < e.hpMax * 0.5; tembakKipas(e, a.sasaran, { ...o, n: besar && o.nBesar ? o.nBesar : o.n }); } });
const separuh = () => Math.random() < 0.5; // musuh biasa: bergantian dengan jurus lamanya
SERANGAN_M.ludahBisa = jurusKipas({ jarak: 230, jeda: 2.2, n: 1, laju: 165, dmg: 8, warna: '#9ad84a', inti: '#efffc0', boleh: (e, t, d) => d > 70 });
SERANGAN_M.ketapel = jurusKipas({ jarak: 250, jeda: 2, n: 1, laju: 190, dmg: 8, r: 5, warna: '#8a6a44', inti: '#c8a878', boleh: separuh, bunyi: 'lempar' });
SERANGAN_M.bolaPetir = jurusKipas({ jarak: 280, jeda: 2.4, n: 1, laju: 160, dmg: 9, warna: '#ffd84a', inti: '#ffffff', boleh: separuh, bunyi: 'kedip' });
SERANGAN_M.pecahanCermin = jurusKipas({ nama: 'Pecahan Cermin', jarak: 420, jeda: 1.8, n: 3, nBesar: 5, sebar: 0.7, laju: 165, dmg: 10, warna: '#b8c2d8', inti: '#ffffff', bunyi: 'kristal' });
SERANGAN_M.serpihBeku = jurusKipas({ nama: 'Serpih Beku', jarak: 420, jeda: 1.8, n: 3, nBesar: 5, sebar: 0.8, laju: 160, dmg: 11, warna: '#9fdcff', inti: '#ffffff', bunyi: 'kristal' });
SERANGAN_M.pelurMesin = jurusKipas({ nama: 'Peluru Mesin', jarak: 420, jeda: 1.8, n: 4, nBesar: 6, sebar: 0.5, laju: 190, dmg: 10, r: 5, warna: '#7a7a82', inti: '#ffcf6a', bunyi: 'lempar' });
SERANGAN_M.buluBadai = jurusKipas({ nama: 'Bulu Badai', jarak: 440, jeda: 1.8, n: 5, nBesar: 7, sebar: 1, laju: 175, dmg: 10, r: 5, warna: '#e8c070', inti: '#fff4d0', bunyi: 'angin' });
SERANGAN_M.kipasKabut = jurusKipas({ nama: 'Kipas Kabut', jarak: 440, jeda: 1.8, n: 5, nBesar: 7, sebar: 1.1, laju: 160, dmg: 12, r: 7, warna: '#8a84a0', inti: '#e4e0ef' });
SERANGAN_M.kipasHampa = jurusKipas({ nama: 'Kipas Hampa', jarak: 460, jeda: 1.8, n: 5, nBesar: 8, sebar: 1.2, laju: 175, dmg: 13, r: 7, warna: '#6a4aa8', inti: '#e0c8ff' });
SERANGAN_M.lemparBom = { // goblin bom: bom bersumbu dilempar ke posisi sasaran
  jarak: 240, siap: 0.45, dampak: 1.1, pulih: 0.5, jeda: 2.3,
  mulai(e, a) { buatBahaya(a.sasaran.x, a.sasaran.y, 32, this.dampak * KES().siap, 9, e, { bom: true, mandiri: true }); Snd.main('lempar'); },
};
SERANGAN_M.tembakMeriam = { // meriam: bola besi menggelinding lurus ke arah sasaran, terhenti di dinding/peti
  jarak: 460, siap: 1.15, pulih: 0.8, jeda: 2.6,
  // hanya bila lajur ke sasaran cukup panjang (tidak tertahan peti/tembok di depan laras)
  boleh(e, t) { const a = Math.atan2(t.y - e.y, t.x - e.x); return panjangOmbak(e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r, Math.cos(a), Math.sin(a), 34, 460) > 2 * T; },
  mulai(e, a) {
    const c = Math.cos(a.a), s = Math.sin(a.a), lebar = 34, ax = e.x + c * e.r, ay = e.y + s * e.r;
    const l = panjangOmbak(ax, ay, c, s, lebar, 460);
    a.jalur = l > T ? { ax, ay, bx: ax + c * l, by: ay + s * l, lebar } : null;
    if (a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 12, e, { garis: a.jalur, dorong: 160 });
  },
  lepas(e, a) { if (a.jalur) efek.push({ jenis: 'peluruMeriam', g: a.jalur, t: 0, tMax: 0.55 }); G.goyang = Math.max(G.goyang || 0, 0.12); Snd.main('dentum'); },
};
// ---- bos: Goblinator (dikemudikan Raja Goblin) ----
SERANGAN_M.tinjuMesin = { // kedua lengan besi menghantam tanah
  nama: 'Tinju Mesin', jarak: 100, siap: 1.05, pulih: 0.75, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 102, siapM(this), 16, e, { dorong: 240, melee: true }); },
  lepas(e) {
    G.goyang = 0.35; Snd.main('dentum'); efek.push({ jenis: 'putar', ikut: e, r: 102, t: 0, tMax: 0.4 });
    for (let i = 0; i < 16; i++) { const s = i / 16 * TAU; partikel.push({ x: e.x + Math.cos(s) * 50, y: e.y + Math.sin(s) * 40, vx: Math.cos(s) * 110, vy: Math.sin(s) * 90, t: 0, tMax: 0.6, warna: i % 2 ? '#8d8579' : '#c9b38a', uk: 4, jenis: 'bulat' }); }
  },
};
SERANGAN_M.roketGoblin = { // roket dari punggung mesin jatuh di posisi pemain (1 → 2 → 3 sasaran)
  nama: 'Roket Goblin', jarak: 480, siap: 0.5, dampak: 1.4, pulih: 0.6, jeda: 1.3,
  mulai(e) {
    const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
    for (const p of hidup) buatBahaya(p.x, p.y, 42, this.dampak * KES().siap, 13, e, { bom: true, roket: true, mandiri: true });
    Snd.main('lempar');
  },
};
SERANGAN_M.gilasMesin = { // mesin melaju lurus menggilas jalur di depannya; berhenti di dinding
  nama: 'Gilas', jarak: 420, siap: 1.25, pulih: 0.9, jeda: 1.6,
  boleh: (e, t, d) => d >= e.r + 40,
  mulai(e, a) {
    const c = Math.cos(a.a), s = Math.sin(a.a), lebar = e.r * 1.7, ax = e.x + c * e.r, ay = e.y + s * e.r;
    const l = panjangOmbak(ax, ay, c, s, lebar, 400);
    a.jalur = l > T ? { ax, ay, bx: ax + c * l, by: ay + s * l, lebar } : null;
    a.tuju = a.jalur ? { x: a.jalur.bx - c * e.r, y: a.jalur.by - s * e.r } : null;
    if (a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 18, e, { garis: a.jalur, dorong: 200 });
    Snd.main('tanda');
  },
  // 35% terakhir ancang-ancang: melaju ke ujung jalur, tiba tepat saat jalur penuh
  tiap(e, a, dt, siap) {
    if (!a.tuju || a.t < siap * 0.65 || dt <= 0) return;
    const sisa = Math.max(dt, siap - a.t), f = Math.min(1, dt / sisa);
    gerakkan(e, (a.tuju.x - e.x) * f, (a.tuju.y - e.y) * f);
    if (Math.random() < 0.5) partikel.push({ x: e.x + rnd(-20, 20), y: e.y + e.r * 0.7, vx: rnd(-30, 30), vy: rnd(-40, -10), t: 0, tMax: 0.5, warna: 'rgba(120,110,100,0.6)', uk: rnd(5, 9) });
  },
  lepas(e) { G.goyang = 0.3; Snd.main('dentum'); },
};
// Perisai Uap (dipicu TIAP.goblinator): mesin berhenti, diselimuti uap panas (kebal, cincin uap di sekelilingnya).
// Tarik dua tuas di tepi arena (benteng.js) → pemberat jatuh, mesin macet & lebih rentan beberapa detik. Batas waktu = pulih.
SERANGAN_M.perisaiUap = {
  nama: 'Perisai Uap', jarak: 0, siap: 0.5, pulih: 16, jeda: 0.6, jedaUap: 2.6,
  mulai(e, a) {
    e.kebal = true; a.uapT = 1.4;
    mulaiPerisaiUap(e);
    if (!L.tester?.arenaDummy) pasangBanner('Perisai uap! Tarik kedua tuas di tepi arena', 2.8);
    Snd.main('raung');
  },
  tiap(e, a, dt, siap) {
    const akhir = siap + this.pulih;
    if (e.kebal && a.t > siap && a.t < akhir - 0.5) {
      a.uapT -= dt;
      if (a.uapT <= 0) { a.uapT = this.jedaUap; buatBahaya(e.x, e.y, 128, 1.2 * KES().siap, 10, e, { uap: true, mandiri: true, dorong: 200 }); }
      if (a.t > siap + 0.8 && tuasBosDitarik()) { // mesin macet: tidak kebal, diam & lebih rentan selama MACET.lama
        e.kebal = false; e.macet = true; a.t = Math.max(a.t, akhir - MACET.lama);
        mesinMacet(e);
      }
    }
    if (a.t >= akhir - 0.4 && (e.kebal || e.macet)) { e.kebal = false; e.macet = false; selesaiPerisaiUap(e); Snd.main('raung'); }
  },
};

// ---- Level 9: Pulau Awan ----
SERANGAN_M.sambarPetir = { // roh petir: petir menyambar posisi sasaran (tertarik ke tiang penangkal terdekat, awan.js)
  jarak: 260, siap: 0.5, dampak: 1.1, pulih: 0.5, jeda: 2.6,
  mulai(e, a) { petirDi(a.sasaran.x, a.sasaran.y, 34, this.dampak * KES().siap, 10, e); Snd.main('tanda'); },
};
SERANGAN_M.hembusAwan = { // gumpal awan: embusan angin lurus yang mendorong jauh
  jarak: 200, siap: 0.9, pulih: 0.6, jeda: 2.2,
  mulai(e, a) {
    const c = Math.cos(a.a), s = Math.sin(a.a), lebar = 56, ax = e.x + c * e.r, ay = e.y + s * e.r;
    const l = panjangOmbak(ax, ay, c, s, lebar, 220);
    a.jalur = l > T ? { ax, ay, bx: ax + c * l, by: ay + s * l, lebar } : null;
    if (a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 8, e, { garis: a.jalur, dorong: 320 });
  },
  lepas(e, a) { if (a.jalur) efek.push({ jenis: 'hembus', g: a.jalur, t: 0, tMax: 0.5 }); Snd.main('sembur'); },
};
// ---- bos: Fajar, Rajawali Badai ----
SERANGAN_M.kepakBadai = { // kepakan sayap: angin kencang di sekeliling, mendorong jauh
  nama: 'Kepak Badai', jarak: 110, siap: 1.0, pulih: 0.7, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 108, siapM(this), 15, e, { dorong: 320, melee: true }); },
  lepas(e) {
    G.goyang = 0.3; Snd.main('sembur'); efek.push({ jenis: 'putar', ikut: e, r: 108, t: 0, tMax: 0.4, biru: true });
    for (let i = 0; i < 14; i++) { const s = i / 14 * TAU; partikel.push({ x: e.x + Math.cos(s) * 40, y: e.y + Math.sin(s) * 30, vx: Math.cos(s) * 180, vy: Math.sin(s) * 140, t: 0, tMax: 0.6, warna: i % 2 ? '#ffffff' : '#ffe9a8', uk: 4, jenis: 'kotak', putar: s }); }
  },
};
SERANGAN_M.petirFajar = { // petir di posisi pemain (1 → 2 → 3 sasaran)
  nama: 'Petir', jarak: 500, siap: 0.5, dampak: 1.4, pulih: 0.6, jeda: 1.3,
  mulai(e) {
    const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
    for (const p of hidup) petirDi(p.x, p.y, 44, this.dampak * KES().siap, 13, e);
    Snd.main('tanda');
  },
};
SERANGAN_M.tukikFajar = { // menukik lurus menyapu jalurnya (terbang: jalur boleh melintasi lautan awan)
  nama: 'Tukik', jarak: 440, siap: 1.2, pulih: 0.9, jeda: 1.6,
  boleh: (e, t, d) => d >= e.r + 40,
  mulai(e, a) {
    const c = Math.cos(a.a), s = Math.sin(a.a), lebar = e.r * 1.5, ax = e.x + c * e.r, ay = e.y + s * e.r;
    const l = panjangOmbak(ax, ay, c, s, lebar, 420);
    a.jalur = l > T ? { ax, ay, bx: ax + c * l, by: ay + s * l, lebar } : null;
    a.tuju = a.jalur ? { x: a.jalur.bx - c * e.r, y: a.jalur.by - s * e.r } : null;
    if (a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 17, e, { garis: a.jalur, dorong: 220 });
    Snd.main('tanda');
  },
  // 35% terakhir ancang-ancang: melesat ke ujung jalur, tiba tepat saat jalur penuh
  tiap(e, a, dt, siap) {
    if (!a.tuju || a.t < siap * 0.65 || dt <= 0) return;
    const sisa = Math.max(dt, siap - a.t), f = Math.min(1, dt / sisa);
    gerakkan(e, (a.tuju.x - e.x) * f, (a.tuju.y - e.y) * f);
    if (Math.random() < 0.6) partikel.push({ x: e.x + rnd(-20, 20), y: e.y + rnd(-10, 10), vx: rnd(-30, 30), vy: rnd(-30, 30), t: 0, tMax: 0.4, warna: 'rgba(255,255,255,0.7)', uk: rnd(4, 7) });
  },
  lepas(e) { G.goyang = 0.3; Snd.main('dentum'); },
};
// Mata Badai (dipicu TIAP.fajar): Fajar melambung ke dalam badai (kebal); di luar lingkaran tenang yang bergerak, tim
// melambat dan sedikit terluka (awan.js). Semua pahlawan yang berdiri bertahan bersama di dalam mata badai MATA_BADAI.isi
// dtk → Fajar terhempas: tidak kebal, diam & lebih rentan selama MACET.lama (pengali MACET, benteng.js). Batas waktu = pulih.
SERANGAN_M.mataBadai = {
  nama: 'Mata Badai', jarak: 0, siap: 0.5, pulih: 16, jeda: 0.6,
  mulai(e) {
    e.kebal = true; e.melambung = true;
    mulaiMataBadai(e);
    if (!L.tester?.arenaDummy) pasangBanner('Mata Badai! Berkumpullah di lingkaran tenang', 2.8);
    Snd.main('raung');
  },
  tiap(e, a, dt, siap) {
    const akhir = siap + this.pulih;
    if (e.kebal && a.t > siap + 0.8 && a.t < akhir - 0.5 && mataBadaiPenuh()) {
      e.kebal = false; e.melambung = false; e.macet = true; a.t = Math.max(a.t, akhir - MACET.lama);
      fajarTerhempas(e);
    }
    if (a.t >= akhir - 0.4 && (e.kebal || e.macet)) { e.kebal = false; e.macet = false; e.melambung = false; selesaiMataBadai(); Snd.main('raung'); }
  },
};

// Cara bergerak mendekati sasaran. (ux, uy) = arah ke sasaran, d = jaraknya.
const GERAK = {
  diam() {},
  // Terbang mengitari sasaran sambil sesekali mendekat.
  terbang(e, t, ux, uy, d, dt) {
    e.putarArah = e.putarArah || (Math.random() < 0.5 ? -1 : 1);
    const mendekat = d > 100 ? 1 : d < 70 ? -0.5 : 0.15;
    const vx = ux * mendekat - uy * e.putarArah * 0.8, vy = uy * mendekat + ux * e.putarArah * 0.8;
    const m = Math.hypot(vx, vy) || 1;
    gerakkan(e, vx / m * e.d.cepat * dt, vy / m * e.d.cepat * dt);
  },
  jalan(e, t, ux, uy, d, dt) {
    if (d > (e.d.dekat || 30) + t.r) gerakkan(e, ux * e.d.cepat * dt, uy * e.d.cepat * dt);
  },
  lompat(e, t, ux, uy, d, dt) {
    e.lompatT += dt * 1.6;
    const f = Math.max(0, Math.sin(e.lompatT * TAU));
    if (d > 26 + t.r) gerakkan(e, ux * e.d.cepat * 2.2 * f * dt, uy * e.d.cepat * 2.2 * f * dt);
  },
  // kepiting: mendekat sambil bergeser ke samping
  samping(e, t, ux, uy, d, dt) {
    e.sisiT = (e.sisiT || 0) - dt;
    if (e.sisiT <= 0) { e.sisiT = rnd(0.6, 1.2); e.sisi = Math.random() < 0.5 ? -1 : 1; }
    if (d <= (e.d.dekat || 24) + t.r) return;
    const vx = ux * 0.75 - uy * e.sisi * 0.65, vy = uy * 0.75 + ux * e.sisi * 0.65, m = Math.hypot(vx, vy) || 1;
    gerakkan(e, vx / m * e.d.cepat * dt, vy / m * e.d.cepat * dt);
  },
  jaga(e, t, ux, uy, d, dt) {
    const ideal = e.d.jarakJaga;
    const s = d > ideal + 30 ? 1 : d < ideal - 50 ? -0.8 : 0;
    if (s) gerakkan(e, ux * s * e.d.cepat * dt, uy * s * e.d.cepat * dt);
  },
};

// Perilaku tambahan per frame.
// Memanggil anak buah saat nyawa bos turun melewati batas (sekali per batas).
function panggilBantuan(e, batas, daftar, pesan) {
  e.panggil = e.panggil || 0;
  if (e.panggil >= batas.length || e.hp >= e.hpMax * batas[e.panggil]) return;
  e.panggil++;
  const isi = [];
  for (const [jenis, n0] of daftar) for (let i = 0; i < Math.max(1, Math.round(n0 * L.pengaliJumlah)); i++) isi.push(jenis);
  isi.forEach((jenis, i) => {
    const s = i / isi.length * TAU;
    const x = e.x + Math.cos(s) * 75, y = e.y + Math.sin(s) * 75;
    if (!tabrak(x, y, 13)) musuh.push(buatMusuh(jenis, x, y, L.pengaliNyawa));
  });
  pasangBanner(pesan);
  Snd.main('tanda');
}

const TIAP = {
  // Tirta masuk cangkang saat nyawanya turun ke 70% dan 40%
  tirta(e) {
    e.cangkangN = e.cangkangN || 0;
    const batas = [0.7, 0.4];
    if (e.cangkangN >= batas.length || e.hp >= e.hpMax * batas[e.cangkangN] || e.aksi) return; // tunggu serangan yang sedang berjalan selesai
    e.cangkangN++;
    mulaiAksiMusuh(e, 'cangkang', e.target);
  },
  // Cermin Kelabu memanggil bayangan saat nyawanya turun ke 70% dan 40% (pola cangkang Tirta)
  cermin(e) {
    e.bayangN = e.bayangN || 0;
    const batas = [0.7, 0.4];
    if (e.bayangN >= batas.length || e.hp >= e.hpMax * batas[e.bayangN] || e.aksi) return;
    e.bayangN++;
    mulaiAksiMusuh(e, 'bayangkan', e.target);
  },
  // Senja memanggil Badai Senja saat nyawanya turun ke 66% dan 33%
  senja(e) {
    e.badaiN = e.badaiN || 0;
    const batas = [0.66, 0.33];
    if (e.badaiN >= batas.length || e.hp >= e.hpMax * batas[e.badaiN] || e.aksi) return;
    e.badaiN++;
    mulaiAksiMusuh(e, 'badaiSenja', e.target);
  },
  // Beringin Murung memadamkan cahaya saat nyawanya turun ke 66% dan 33%
  beringin(e) {
    e.padamN = e.padamN || 0;
    const batas = [0.66, 0.33];
    if (e.padamN >= batas.length || e.hp >= e.hpMax * batas[e.padamN] || e.aksi) return;
    e.padamN++;
    mulaiAksiMusuh(e, 'padamkanCahaya', e.target);
  },
  // Himawan memanggil Badai Salju saat nyawanya turun ke 66% dan 33%
  himawan(e) {
    e.badaiN = e.badaiN || 0;
    const batas = [0.66, 0.33];
    if (e.badaiN >= batas.length || e.hp >= e.hpMax * batas[e.badaiN] || e.aksi) return;
    e.badaiN++;
    mulaiAksiMusuh(e, 'badaiSalju', e.target);
  },
  // Bayangan Penyembuh: tiap 3,2 dtk memulihkan bayangan lain (20%) dan cermin (1%) di dekatnya
  pulihBayang(e, dt) {
    e.pulihT = (e.pulihT ?? 2) - dt;
    if (e.pulihT > 0) return;
    e.pulihT = 3.2;
    let ada = false;
    for (const q of musuh) {
      if (!q.hidup || q === e || q.muncul > 0 || jarak(q, e) > 220 || q.hp >= q.hpMax) continue;
      if (!q.d.bayangan && !q.d.bos) continue;
      const n = Math.round(q.hpMax * (q.d.bos ? 0.01 : 0.2));
      q.hp = Math.min(q.hpMax, q.hp + n); ada = true;
      tambahTeks(q.x, q.y - q.r - 6, '+' + n, '#b9b4cc');
    }
    if (ada) efek.push({ jenis: 'aura', ikut: e, r: 220, t: 0, tMax: 0.6 });
  },
  // Goblinator menyalakan Perisai Uap saat nyawanya turun ke 66% dan 33%
  goblinator(e) {
    e.uapN = e.uapN || 0;
    const batas = [0.66, 0.33];
    if (e.uapN >= batas.length || e.hp >= e.hpMax * batas[e.uapN] || e.aksi) return;
    e.uapN++;
    mulaiAksiMusuh(e, 'perisaiUap', e.target);
  },
  // Fajar memanggil Mata Badai saat nyawanya turun ke 66% dan 33%
  fajar(e) {
    e.mataN = e.mataN || 0;
    const batas = [0.66, 0.33];
    if (e.mataN >= batas.length || e.hp >= e.hpMax * batas[e.mataN] || e.aksi) return;
    e.mataN++;
    mulaiAksiMusuh(e, 'mataBadai', e.target);
  },
  rajaGoblin(e) { panggilBantuan(e, [0.66, 0.33], [['goblin', 2], ['tawon', 1]], 'Raja Goblin memanggil pasukan!'); },
  // Golem memanggil lendir saat nyawanya turun ke 66% dan 33%.
  golem(e) {
    e.panggil = e.panggil || 0;
    const batas = [0.66, 0.33];
    if (e.panggil < batas.length && e.hp < e.hpMax * batas[e.panggil]) {
      e.panggil++;
      const n = Math.max(2, Math.round(3 * L.pengaliJumlah));
      for (let i = 0; i < n; i++) {
        const s = i / n * TAU;
        const x = e.x + Math.cos(s) * 75, y = e.y + Math.sin(s) * 75;
        if (!tabrak(x, y, 13)) musuh.push(buatMusuh('lendir', x, y, L.pengaliNyawa));
      }
      pasangBanner('Golem memanggil lendir!');
      Snd.main('tanda');
    }
  },
};

// ---- Level 10: Benteng Kelabu (kelabu.js) ----
Object.assign(MUSUH, {
  hantuKabut: { nama: 'Hantu Kabut', hp: 46, cepat: 70, r: 13, gerak: 'jalan', dekat: 24, serang: ['cakarHantu'] },
  // mata Kabut melayang diam di tempat, menembakkan sinar lurus (lajur berhenti di tembok)
  mataKabut: { nama: 'Mata Kabut', hp: 70, cepat: 0, r: 16, gerak: 'diam', tetap: true, serang: ['sinarKabut'] },
  pemudar: { nama: 'Sang Pemudar', gelar: 'Penguasa Kabut Kelabu', hp: 2300, cepat: 42, r: 40, bos: true, lemah: true,
             gerak: 'jalan', dekat: 70, serang: ['cakarKabut', 'bolaKabut', 'gelombangKabut', 'kipasKabut'], tiap: 'pemudar', tiapDummy: true },
  // bayangan Penjaga yang dipanggil Sang Pemudar (bukan Penjaga asli): rupa & satu jurus Penjaga itu, kelabu & kecil
  bayanganTirta: { nama: 'Bayangan Tirta', hp: 140, cepat: 26, r: 22, gerak: 'jalan', dekat: 50, serang: ['ombak'], tiru: 'tirta' },
  bayanganSenja: { nama: 'Bayangan Senja', hp: 130, cepat: 40, r: 20, gerak: 'jalan', dekat: 60, serang: ['cakarSenja'], tiru: 'senja' },
  bayanganHimawan: { nama: 'Bayangan Himawan', hp: 150, cepat: 32, r: 22, gerak: 'jalan', dekat: 60, serang: ['tombakEs'], tiru: 'himawan' },
  bayanganFajar: { nama: 'Bayangan Fajar', hp: 120, cepat: 52, r: 22, gerak: 'jalan', dekat: 80, serang: ['kepakBadai'], tiru: 'fajar' },
});
SERANGAN_M.cakarHantu = { // hantu Kabut: cakar pendek ke depan
  jarak: 44, siap: 0.6, pulih: 0.5, jeda: 1.0,
  mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 24, e.y + Math.sin(a.a) * 24, 28, siapM(this), 9, e, { melee: true }); },
  lepas() { Snd.main('tebas'); },
};
SERANGAN_M.sinarKabut = { // mata Kabut: sinar kelabu lurus ke arah sasaran, terhenti di tembok
  jarak: 380, siap: 1.1, pulih: 0.7, jeda: 2.4,
  boleh(e, t) { const a = Math.atan2(t.y - e.y, t.x - e.x); return panjangOmbak(e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r, Math.cos(a), Math.sin(a), 30, 380) > 2 * T; },
  mulai(e, a) {
    const c = Math.cos(a.a), s = Math.sin(a.a), lebar = 30, ax = e.x + c * e.r, ay = e.y + s * e.r;
    const l = panjangOmbak(ax, ay, c, s, lebar, 380);
    a.jalur = l > T ? { ax, ay, bx: ax + c * l, by: ay + s * l, lebar } : null;
    if (a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 11, e, { garis: a.jalur });
  },
  lepas(e, a) { if (a.jalur) efek.push({ jenis: 'sinarKabut', g: a.jalur, t: 0, tMax: 0.45 }); Snd.main('sembur'); },
};
// ---- bos: Sang Pemudar ----
SERANGAN_M.cakarKabut = { // cakar Kabut di sekeliling, mendorong
  nama: 'Cakar Kabut', jarak: 116, siap: 1.0, pulih: 0.7, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 110, siapM(this), 16, e, { dorong: 250, melee: true }); },
  lepas(e) {
    G.goyang = 0.3; Snd.main('tebas'); efek.push({ jenis: 'putar', ikut: e, r: 110, t: 0, tMax: 0.4 });
    for (let i = 0; i < 12; i++) { const s = i / 12 * TAU; partikel.push({ x: e.x + Math.cos(s) * 40, y: e.y + Math.sin(s) * 30, vx: Math.cos(s) * 150, vy: Math.sin(s) * 110, t: 0, tMax: 0.6, warna: 'rgba(120,114,140,0.7)', uk: 7 }); }
  },
};
SERANGAN_M.bolaKabut = { // gumpalan Kabut jatuh di posisi pemain (1 → 2 → 3 sasaran)
  nama: 'Bola Kabut', jarak: 520, siap: 0.5, dampak: 1.4, pulih: 0.6, jeda: 1.3,
  mulai(e) {
    const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
    for (const p of hidup) buatBahaya(p.x, p.y, 46, this.dampak * KES().siap, 13, e, { kabut: true, mandiri: true });
    Snd.main('tanda');
  },
};
SERANGAN_M.gelombangKabut = { // fase 2+: enam lajur Kabut memancar dari tubuhnya; berdiri di celah antarlajur
  nama: 'Gelombang Kabut', jarak: 600, siap: 1.3, pulih: 0.9, jeda: 1.8,
  boleh: e => !!e.pudar,
  mulai(e, a) {
    a.jalur = [];
    const a0 = rnd(0, TAU), n = e.hp < e.hpMax * 0.33 ? 8 : 6;
    for (let i = 0; i < n; i++) {
      const s = a0 + i / n * TAU, c = Math.cos(s), sn = Math.sin(s), lebar = 44, ax = e.x + c * e.r, ay = e.y + sn * e.r;
      const l = panjangOmbak(ax, ay, c, sn, lebar, 440);
      if (l > T) a.jalur.push({ ax, ay, bx: ax + c * l, by: ay + sn * l, lebar });
    }
    for (const g of a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 15, e, { garis: g, dorong: 160 });
    Snd.main('tanda');
  },
  lepas(e, a) { for (const g of a.jalur) efek.push({ jenis: 'sinarKabut', g, t: 0, tMax: 0.5, tebal: true }); G.goyang = 0.3; Snd.main('raung'); },
};
// 66%: arena memudar (kebal sesaat, gelombang pudar menyebar), gelombang Kabut masuk daftar jurus
SERANGAN_M.pudarkanArena = {
  nama: 'Pudarkan Arena', jarak: 0, siap: 1.2, pulih: 0.8, jeda: 0.6,
  mulai(e) { e.kebal = true; if (!L.tester?.arenaDummy) pasangBanner('Arena memudar! Awas gelombang Kabut', 2.6); Snd.main('raung'); },
  lepas(e) {
    e.kebal = false; e.pudar = true; L.arenaPudar = true;
    efek.push({ jenis: 'aura', ikut: e, r: 360, t: 0, tMax: 0.9 }); G.goyang = 0.45; G.kilat = 0.15; Snd.main('dentum');
  },
};
// Fase 1: bayangan Penjaga bergiliran. 66%: pudarkan arena. 33%: Jantung Kabut (kebal sampai keempat titik penjuru menyala).
TIAP.pemudar = function (e, dt) {
  if (!e.pudar) {
    e.panggilT = (e.panggilT ?? 3) - dt;
    if (e.panggilT <= 0) { e.panggilT = PEMUDAR.jedaPanggil; panggilBayanganPenjaga(e); }
  }
  if (!e.pudar && e.hp < e.hpMax * 0.66) { mulaiAksiMusuh(e, 'pudarkanArena', e.target); return; }
  if (e.pudar && !e.jantung && e.hp < e.hpMax * 0.33) mulaiJantung(e);
};

// ---- Level 11: Dimensi Perbatasan (perbatasan.js) ----
// Arka: tiga fase (NASKAH): Penyihir legendaris → 66% Penguasa Kabut (gelombang Kabut, ilusi, bayangan pahlawan) →
// 33% Sang Pelampau (retakan, hujan meteor, tarikan gravitasi sementara). Kalah = berlutut (boneka), lalu adegan akhir.
// arkaBelenggu: Arka terbelenggu formasi empat penjuru (fase "Tahan perhatian Arka"): tanpa bar HP, tidak bisa kalah.
Object.assign(MUSUH, {
  arka: { nama: 'Arka', gelar: 'Penyihir yang Mengkhianati Arunika', hp: 3200, cepat: 48, r: 22, bos: true, berlutut: true,
          gerak: 'jalan', dekat: 150,
          serang: ['bolaArka', 'nagaArka', 'kedipArka', 'kipasHampa', 'gelombangKabut', 'retakanArka', 'hujanMeteorArka'], tiap: 'arka', tiapDummy: true },
  ilusiArka: { nama: 'Ilusi Arka', hp: 90, cepat: 52, r: 18, gerak: 'jalan', dekat: 170, serang: ['bolaIlusi'], ilusi: true },
  arkaBelenggu: { nama: 'Arka', hp: 1, cepat: 0, r: 24, bos: true, abadi: true, tanpaBar: true, tetap: true, gerak: 'diam',
                  serang: ['bolaBelenggu', 'sinarBelenggu', 'meteorBelenggu'], tiap: 'arkaBelenggu' },
});
// Gelombang Hampa (usul pemilik 19-12-2026): satu-satunya sumber stun ke pahlawan. Arka terbelenggu menghimpun Hampa lalu melepas
// cincin kejut ke seluruh arena: semua pahlawan stun TANPA damage. Tidak bisa dihindari dengan bergerak; hanya imunitas stun
// (Zirah Emas, Berkah Perisai) yang menangkal. Arka diam selama stun berjalan (pulih), jadi tidak ada pukulan gratis.
// Dipicu TIAP.arkaBelenggu (bukan daftar serang) dan hanya bila tak ada telegrafnya yang masih menunggu.
const GELOMBANG_HAMPA = { awal: 9, jeda: 15, cepat: 0.3, stun: 1.5 };
const faseArka = e => e.pelampau ? 3 : e.pudar ? 2 : 1;
SERANGAN_M.bolaArka = { // meteor penyihir di posisi pahlawan (fase 1: 1, fase 2: 2, fase 3: 3 sasaran)
  nama: 'Meteor Arka', jarak: 560, siap: 0.5, dampak: 1.3, pulih: 0.5, jeda: 1.2,
  mulai(e) {
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, faseArka(e));
    for (const p of hidup) buatBahaya(p.x, p.y, 50, this.dampak * KES().siap, 14, e, { meteorArka: true, mandiri: true });
    Snd.main('tanda');
  },
};
SERANGAN_M.nagaArka = { // naga api menerjang lurus ke arah sasaran (fase 2+: naga Kabut kelabu)
  nama: 'Naga Api', jarak: 460, siap: 1.1, pulih: 0.6, jeda: 1.6,
  boleh(e, t) { const a = Math.atan2(t.y - e.y, t.x - e.x); return panjangOmbak(e.x + Math.cos(a) * e.r, e.y + Math.sin(a) * e.r, Math.cos(a), Math.sin(a), 46, 460) > 3 * T; },
  mulai(e, a) {
    const c = Math.cos(a.a), s = Math.sin(a.a), lebar = 46, ax = e.x + c * e.r, ay = e.y + s * e.r;
    const l = panjangOmbak(ax, ay, c, s, lebar, 460);
    a.jalur = l > T ? { ax, ay, bx: ax + c * l, by: ay + s * l, lebar } : null;
    if (a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 16, e, { garis: a.jalur, dorong: 180 });
  },
  lepas(e, a) { if (a.jalur) efek.push({ jenis: 'nagaArka', g: a.jalur, kelabu: faseArka(e) >= 2, t: 0, tMax: 0.6 }); Snd.main('sembur'); },
};
SERANGAN_M.kedipArka = { // berpindah tempat: lingkaran meledak di titik tiba
  nama: 'Langkah Bayang', jarak: 640, siap: 0.9, pulih: 0.5, jeda: 1.4,
  mulai(e, a) {
    a.ke = tujuanKedipArka(e);
    buatBahaya(a.ke.x, a.ke.y, 84, siapM(this), 12, e, { dorong: 220 });
    for (let i = 0; i < 10; i++) partikel.push(percikan(e.x, e.y - 10, '#9a80d8', 90));
  },
  lepas(e, a) {
    for (let i = 0; i < 14; i++) partikel.push(percikan(e.x, e.y - 10, '#6a5a90', 120));
    e.x = a.ke.x; e.y = a.ke.y;
    efek.push({ jenis: 'aura', ikut: e, r: 84, t: 0, tMax: 0.4 }); G.goyang = Math.max(G.goyang || 0, 0.2); Snd.main('dentum');
  },
};
SERANGAN_M.retakanArka = { // fase 3: retakan ruang melintang di bawah pahlawan
  nama: 'Retakan Ruang', jarak: 640, siap: 1.3, pulih: 0.7, jeda: 1.6,
  boleh: e => !!e.pelampau,
  mulai(e, a) {
    a.jalur = [];
    for (const p of tim.filter(q => !q.tumbang).slice(0, 3)) {
      const s = rnd(0, TAU), c = Math.cos(s), sn = Math.sin(s), l = 250;
      a.jalur.push({ ax: p.x - c * l, ay: p.y - sn * l, bx: p.x + c * l, by: p.y + sn * l, lebar: 40 });
    }
    for (const g of a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 15, e, { garis: g, retakan: true });
    Snd.main('tanda');
  },
  lepas(e, a) { for (const g of a.jalur) efek.push({ jenis: 'retakanArka', g, t: 0, tMax: 0.7 }); G.goyang = 0.35; Snd.main('raung'); },
};
SERANGAN_M.hujanMeteorArka = { // fase 3: hujan meteor di sekitar tim, jatuh bergiliran
  nama: 'Hujan Meteor', jarak: 640, siap: 0.6, pulih: 0.8, jeda: 2.2,
  boleh: e => !!e.pelampau,
  mulai(e) {
    const hidup = tim.filter(p => !p.tumbang);
    for (let i = 0; i < 6 && hidup.length; i++) {
      const p = hidup[i % hidup.length], s = rnd(0, TAU), d = i < hidup.length ? 0 : rnd(40, 140);
      const q = { x: p.x + Math.cos(s) * d, y: p.y + Math.sin(s) * d };
      buatBahaya(q.x, q.y, 42, (1.2 + i * 0.16) * KES().siap, 12, e, { meteorArka: true, mandiri: true });
    }
    Snd.main('tanda');
  },
};
// pengalih fase: kebal sesaat, lalu fase berikutnya
SERANGAN_M.kabutArka = {
  nama: 'Penguasa Kabut', jarak: 0, siap: 1.2, pulih: 0.6, jeda: 0.6,
  mulai(e) { e.kebal = true; if (!L.tester?.arenaDummy) kataArka('Bahkan kekuatan para Penjaga tak akan cukup untuk menghentikanku!'); Snd.main('raung'); },
  lepas(e) {
    e.kebal = false; e.pudar = true; L.arenaKabut = true;
    panggilIlusiArka(e);
    efek.push({ jenis: 'aura', ikut: e, r: 360, t: 0, tMax: 0.9 }); G.goyang = 0.45; G.kilat = 0.15; Snd.main('dentum');
  },
};
SERANGAN_M.pelampauArka = {
  nama: 'Sang Pelampau', jarak: 0, siap: 1.5, pulih: 0.6, jeda: 0.6,
  mulai(e) { e.kebal = true; if (!L.tester?.arenaDummy) pasangBanner('Arka melampaui batas tubuhnya!', 2.4); Snd.main('raung'); },
  lepas(e) {
    e.kebal = false; e.pelampau = true; L.arenaRetak = true;
    efek.push({ jenis: 'aura', ikut: e, r: 420, t: 0, tMax: 1 }); G.goyang = 0.6; G.kilat = 0.25; Snd.main('dentum');
  },
};
SERANGAN_M.bolaIlusi = { // ilusi: satu bola sihir kecil
  jarak: 420, siap: 0.9, dampak: 1.2, pulih: 0.5, jeda: 2.2,
  mulai(e, a) { if (a.sasaran) buatBahaya(a.sasaran.x, a.sasaran.y, 34, this.dampak * KES().siap, 7, e, { meteorArka: true, kecil: true, mandiri: true }); },
};
// Arka terbelenggu: makin retak belenggunya (L.tahan.k), makin banyak sasaran & makin cepat
const kTahan = () => (L && L.tahan ? L.tahan.k : 0);
SERANGAN_M.bolaBelenggu = {
  nama: 'Lingkaran Hampa', jarak: 700, siap: 0.5, dampak: 1.4, pulih: 0.4, jeda: 1.5,
  mulai(e) {
    const n = 1 + Math.floor(kTahan() * 3);
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
    for (const p of hidup) buatBahaya(p.x, p.y, 48, this.dampak * KES().siap, 10, e, { meteorArka: true, hampa: true, mandiri: true });
    Snd.main('tanda');
  },
};
SERANGAN_M.sinarBelenggu = {
  nama: 'Sinar Hampa', jarak: 700, siap: 1.2, pulih: 0.5, jeda: 1.6,
  mulai(e, a) {
    a.jalur = [];
    const hidup = tim.filter(p => !p.tumbang), n = kTahan() > 0.5 ? 2 : 1;
    for (const p of hidup.slice(0, n)) {
      const s = Math.atan2(p.y - e.y, p.x - e.x), c = Math.cos(s), sn = Math.sin(s), ax = e.x + c * e.r, ay = e.y + sn * e.r;
      const l = panjangOmbak(ax, ay, c, sn, 34, 520);
      if (l > T) a.jalur.push({ ax, ay, bx: ax + c * l, by: ay + sn * l, lebar: 34 });
    }
    for (const g of a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 12, e, { garis: g });
  },
  lepas(e, a) { for (const g of a.jalur) efek.push({ jenis: 'sinarKabut', g, t: 0, tMax: 0.45 }); Snd.main('sembur'); },
};
SERANGAN_M.meteorBelenggu = {
  nama: 'Hujan Hampa', jarak: 700, siap: 0.6, pulih: 0.6, jeda: 2.4,
  boleh: () => kTahan() > 0.3,
  mulai(e) { SERANGAN_M.hujanMeteorArka.mulai.call(SERANGAN_M.hujanMeteorArka, e); },
};
// Fase 1: perisai sesaat. 66%: Penguasa Kabut (ilusi + bayangan pahlawan). 33%: Sang Pelampau (tarikan gravitasi berkala).
TIAP.arka = function (e, dt) {
  e.perisaiT = Math.max(0, (e.perisaiT || 0) - dt);
  e.perisaiJeda = (e.perisaiJeda ?? 6) - dt;
  if (e.perisaiJeda <= 0 && !e.pelampau) { e.perisaiJeda = ARKA.jedaPerisai; e.perisaiT = ARKA.perisai; Snd.main('tink'); }
  if (!e.kataAwal && e.hp < e.hpMax * 0.92 && !L.tester?.arenaDummy) { e.kataAwal = true; kataArka('Kekuatan yang kalian banggakan itu… sudah kukuasai sejak dua ratus tahun lalu!'); }
  if (!e.pudar && e.hp < e.hpMax * 0.66) { mulaiAksiMusuh(e, 'kabutArka', e.target); return; }
  if (e.pudar && !e.pelampau && e.hp < e.hpMax * 0.33) { mulaiAksiMusuh(e, 'pelampauArka', e.target); return; }
  if (e.pudar) {
    e.panggilT = (e.panggilT ?? 4) - dt;
    if (e.panggilT <= 0) { e.panggilT = ARKA.jedaPanggil; if (!panggilIlusiArka(e)) panggilBayanganPahlawan(e); }
  }
  if (e.pelampau) {
    e.pusaranT = (e.pusaranT ?? 2) - dt;
    if (e.pusaranT <= 0) { e.pusaranT = ARKA.jedaPusaran; pusaranArka(e); }
    if (!e.kataAkhir && e.hp < e.hpMax * 0.12 && !L.tester?.arenaDummy) { e.kataAkhir = true; kataArka('Tidak… aku tidak mungkin kalah oleh kalian!'); }
  }
};
TIAP.arkaBelenggu = function (e, dt) {
  e.cd -= dt * kTahan() * 0.7; // makin retak belenggu, makin ganas
  e.gelombangT = (e.gelombangT ?? GELOMBANG_HAMPA.awal) - dt;
  if (e.gelombangT <= 0 && !bahaya.some(z => z.dari === e)) {
    e.gelombangT = GELOMBANG_HAMPA.jeda * (1 - GELOMBANG_HAMPA.cepat * kTahan());
    mulaiAksiMusuh(e, 'gelombangHampa', e.target);
  }
};
SERANGAN_M.gelombangHampa = {
  nama: 'Gelombang Hampa', jarak: 0, siap: 1.4, pulih: GELOMBANG_HAMPA.stun + 0.4, jeda: 1.2,
  mulai() { kataArka('Diam kalian!'); Snd.main('raung'); },
  lepas(e) { gelombangHampaStun(e); },
};
