'use strict';
// =====================================================================
// data-upgrade.js — upgrade reguler per peran (UPGRADE.md).
//
// Tiap peran punya 3 JALUR (ofensif, defensif, skill), masing-masing bertingkat
// (Lv1, Lv2, …: indeks array). Bentuk build:
//   G.upgrade[s] = { ofensif: n, defensif: n, skill: n, warisan: kodePasangan }
// Build berjalan disimpan per slot di memori. Tingkat reguler tetap saat ganti
// peran. Kode pasangan Warisan sementara dipakai fixture untuk aturan 9+1.
//
// Entri upgrade:
//   nama, ket     : tampil di kartu & pohon upgrade
//   serang/skill/pasif : tambahan angka ke data peran (mis. { jarak: 10 })
//   stat          : tambahan { tahan, cepat, hp (pengali) }
//   fitur         : nama perilaku baru; kodenya di entitas.js (cari p.fitur.has('…'))
// Tiap level jalur juga menambah sedikit angka umum (lihat pasangKuat).
// =====================================================================

const JALUR = {
  ofensif:  { nama: 'Ofensif',  ikon: '⚔️', warna: '#ff7a4a' },
  defensif: { nama: 'Defensif', ikon: '🛡️', warna: '#4a8aff' },
  skill:    { nama: 'Skill',    ikon: '✨', warna: '#b05ae8' },
};
const URUT_JALUR = Object.keys(JALUR);

// Parameter playtest reguler. Laju slow adalah fraksi dari laju normal.
const ATURAN_REGULER = {
  susulanTebas: { tunda: 0.12, dmg: 0.55 },
  petirPedang: { jenis: 'stun', durasi: 1.05 },
  // Pendekar Mentari (K-AD, parameter sementara): gelombang cahaya dari petir ketiga; Restu Mentari = damage diterima berkurang
  mentari: { dmg: 1.1, laju: 340, jarak: 330, r: 22, kurang: 0.3, lama: 4, lingkar: 95 }, // lingkar: gelombang melingkar di sekitar Ksatria (pemilik 21-12-2026)
  // Sebelas Warisan lain (warisan.js), parameter sementara 18-12-2026 (lihat PROGRESS.md)
  badai: { sambar: 2, jarakSambar: 230, dmgSambar: 0.7, lama: 2, tik: 0.25, dmg: 0.3, tarik: 70, stun: 0.8 },
  benteng: { hembus: 95, dorong: 240, slow: { jenis: 'slow', durasi: 1.5, laju: 0.5 }, kubah: 100, lamaKubah: 4.5, kurang: 0.4, ledak: 0.8 }, // kurang 0.25 → 0.4 (21-12-2026: perisai kubah kurang terasa)
  rimba: { lebarElang: 28, dmgElang: 0.5, slow: { jenis: 'slow', durasi: 2, laju: 0.5 }, jeda: 2.2, batas: 2, lamaJebak: 10, radius: 20, dmgJebak: 0.6, stun: 1.1 },
  bintang: { serpih: 6, dmgSerpih: 0.35, jarakSerpih: 130, slow: { jenis: 'slow', durasi: 1.6, laju: 0.5 }, dmgRaksasa: 2.4, jejak: 3, dmgJejak: 0.25, lebarJejak: 22 },
  hutan: { rPasif: 60, rSkill: 95, lama: 7, root: 1.6, slowBos: { jenis: 'slow', durasi: 2, laju: 0.5 }, dmg: 0.4 },
  // Naga (pemilik 22-12-2026): orbit lebih lebar, berkala menyambar musuh terdekat pelan (mengejar, ganti sasaran), sentuhan = luka berkala
  naga: { orbit: 45, laju: 2.6, dmg: 0.45, jeda: 0.25, sentuh: 14, jedaSambar: 1, jarakSambar: 160, lajuSambar: 150, lamaSambar: 3, diam: 0.25, maksSambar: 4, tembus: 50, lajuPulang: 240,
    ledak: 80, dmgLedak: 1.8, lajuBiru: 340, kembali: 4 },
  bintangJatuh: { jeda: 3, jarak: 260, r: 26, dmg: 0.55, hujan: 8 },
  waktu: { r: 75, lama: 5, laju: 0.4, lamaSkill: 4, lajuSkill: 0.55 },
  pendeta: { pulihLewat: 10, denyut: 95, dmgDenyut: 0.8, pulihDenyut: 8, dmgAura: 0.5 },
  druid: { lompat: 5, jarak: 180, dmg: 0.6, pulih: 7, lama: 5, jedaBadai: 0.6, rBadai: 140, dmgBadai: 0.8, stun: 0.35 },
  peri: { laju: 0.5, perisai: 22, perisaiT: 4, hpBangkit: 0.4, taman: 0.35 },
  tangkis: { jeda: 5, stun: 1.25, dmg: 0.25 },
  zirahEmas: { ambang: 0.35, jeda: 30, lama: 5 },
  puyuh: { jenis: 'slow', durasi: 0.65, laju: 0.45 },
  kristal: { jenis: 'slow', durasi: 2.2, laju: 0.42, radius: 110, dmg: 0.45 },
  langkahAngin: { jeda: 4, lama: 0.22, laju: 360 },
  // Pencapit (pemilik 22-12-2026): batas 6 & umur 20 dtk (cast ke-3 baru menggusur cast pertama); diinjak → rahang menutup
  // setelah `tunda` dan menjepit SEMUA musuh di atasnya. Jebakan Rimba ikut berperilaku sama (angkanya sendiri).
  perangkap: { lama: 20, batas: 6, radius: 24, jarak: 145, dmg: 0.5, stun: 1.5, tunda: 0.3, tutup: 0.45 },
  hujanLangit: { jenis: 'slow', durasi: 0.7, laju: 0.45 },
  gelembung: { jeda: 7 },
  selubung: { jeda: 8, serap: 0.5 }, // Selubung Bintang (M-D1): gelembung tipis, menahan separuh satu pukulan
  kedip: { jeda: 10 },
  meteor: { jenis: 'stun', durasi: 1.3 },
  meteorBeruntun: 0.65, // pengali damage tiap meteor Meteor Beruntun (ketiganya sama)
  tombak: { jenis: 'stun', durasi: 1.05 },
  bos: { resistansiStun: 0.5, imunStun: 1 },
  berkahBangkit: { tambah: 0.35, batas: 0.9 },
  pulihBunga: 24,
  peluruhanTaman: 0.4,
};

const UPGRADE = {
  ksatria: {
    ofensif: [
      { nama: 'Pedang Baja', ket: 'Tebasan lebih lebar & jauh, pedang berkilau', serang: { busur: 0.7, jarak: 10 } },
      { nama: 'Tebasan Beruntun', ket: 'Setiap tebasan disusul ayunan balik ke sasaran yang sama', fitur: 'tebasBeruntun' },
      { nama: 'Pedang Petir', ket: 'Ayunan balik setiap serangan ke-3 menjadi tebasan petir 360° yang memberi stun', fitur: 'petir' },
    ],
    defensif: [
      { nama: 'Zirah Perak', ket: 'Zirah perak, kerusakan diterima berkurang', stat: { tahan: 0.12 } },
      { nama: 'Perisai Tangkis', ket: 'Diam: blok serangan depan. Saat siap, tangkis melee tanpa terpental atau pantulkan proyektil', fitur: 'tangkis' },
      { nama: 'Zirah Emas', ket: 'Saat nyawa rendah, kebal kerusakan, slow dan stun selama 5 dtk', fitur: 'zirahEmas' },
    ],
    skill: [
      { nama: 'Putaran Lebar', ket: 'Putaran lebih luas & kuat, jejak pedang biru', skill: { jarak: 24, dmg: 8 } },
      { nama: 'Pusaran Penarik', ket: 'Berputar 2×, putaran pertama menarik musuh ke tengah', fitur: 'pusaran' },
      { nama: 'Angin Puyuh', ket: 'Pusaran ±2 dtk melukai dan memperlambat musuh', fitur: 'puyuh' },
    ],
  },
  pemanah: {
    ofensif: [
      { nama: 'Panah Tajam', ket: 'Panah menembus 1 musuh, busur baru', serang: { tembus: 1 } },
      { nama: 'Tembakan Ganda', ket: 'Menembak 2 panah sekaligus', fitur: 'ganda' },
      { nama: 'Panah Kristal', ket: 'Dua panah, dua panah, lalu satu kristal yang pecah dan memperlambat area', fitur: 'kristal' },
    ],
    defensif: [
      { nama: 'Jubah Daun', ket: 'Langkah jauh lebih cepat. Diam tanpa musuh di depan: membidik musuh terdekat ke segala arah', stat: { cepat: 24 }, fitur: 'bidikOtomatis' },
      { nama: 'Langkah Angin', ket: 'Saat bergerak dan siap, menghindari satu pukulan dengan melesat ke arah gerak', fitur: 'langkahAngin' },
      { nama: 'Kamuflase', ket: 'Diam 2 dtk = tersamar, musuh berhenti mengincar (±4 dtk)', fitur: 'kamuflase' },
    ],
    skill: [
      { nama: 'Hujan Lebat', ket: 'Lebih banyak panah & lebih rapat, bulu panah emas', skill: { n: 4, sebar: -0.25 } },
      { nama: 'Hujan Perangkap', ket: 'Selain kipas panah, lempar 3 pencapit berurutan. Diinjak: menjepit semua musuh di atasnya, melukai dan memberi stun', fitur: 'hujanPerangkap' },
      { nama: 'Hujan Langit', ket: 'Panah juga berjatuhan di satu area, melukai dan memperlambat musuh', fitur: 'hujanLangit' },
    ],
  },
  penyihir: {
    ofensif: [
      { nama: 'Api Besar', ket: 'Bola api lebih kuat & ledakan lebih luas, ujung topi menyala', serang: { ledak: 18, dmg: 4 } },
      { nama: 'Api Beruntun', ket: 'Tiap serangan ke-3 jadi 3 bola api', fitur: 'apiBeruntun' },
      { nama: 'Api Biru', ket: 'Musuh terbakar (kerusakan berlanjut), semua api jadi biru', fitur: 'apiBiru' },
    ],
    defensif: [
      { nama: 'Selubung Bintang', ket: 'Selubung tipis menahan separuh 1 pukulan tiap 8 dtk', fitur: 'selubung' },
      { nama: 'Gelembung Mana', ket: 'Gelembung menyerap 1 pukulan tiap 7 dtk, proyektil dipantulkan', fitur: 'gelembung' },
      { nama: 'Kedip', ket: 'Tiap 10 dtk: otomatis berpindah keluar dari lingkaran merah yang hampir penuh', fitur: 'kedip' },
    ],
    skill: [
      { nama: 'Meteor Raksasa', ket: 'Meteor lebih besar & kuat, benturannya memberi stun', skill: { r: 22, dmg: 18 }, fitur: 'meteorRaksasa' },
      { nama: 'Kawah Api', ket: 'Meteor meninggalkan lantai api ±2 dtk', fitur: 'kawah' },
      { nama: 'Meteor Beruntun', ket: 'Tiga meteor jatuh berurutan dari titik dekat, utama, lalu jauh', fitur: 'meteorBeruntun' },
    ],
  },
  penyembuh: {
    ofensif: [
      { nama: 'Sinar Terang', ket: 'Sinar memantul ke 1 musuh lagi', fitur: 'sinarPantul' },
      { nama: 'Sinar Kasih', ket: 'Memantul 1× lagi, juga ke teman (memulihkan)', fitur: 'sinarKasih' },
      { nama: 'Tombak Cahaya', ket: 'Tiap sinar ke-3 jadi tombak besar yang menembus dan memberi stun', fitur: 'tombak' },
    ],
    defensif: [
      { nama: 'Tudung Bunga', ket: 'Tudung berbunga, aura pulih lebih luas', pasif: { jarak: 35 } },
      { nama: 'Aura Teduh', ket: 'Teman di dalam aura menerima kerusakan lebih kecil', fitur: 'auraTeduh' },
      { nama: 'Bunga Kehidupan', ket: 'Sekali per level: bunga membangkitkan diri dengan HP penuh dan memulihkan teman sekitar', fitur: 'bungaHidup' },
    ],
    skill: [
      { nama: 'Berkah Melimpah', ket: 'Berkah lebih sering & lebih luas, kelopak bunga beterbangan', skill: { jeda: -3, jarak: 40 } },
      { nama: 'Berkah Perisai', ket: 'Teman yang diberkahi mendapat perisai yang melindungi dari slow dan stun', fitur: 'berkahPerisai' },
      { nama: 'Taman Berkah', ket: 'Taman ±4 dtk memulihkan teman dan mempercepat hilangnya slow', fitur: 'taman' },
    ],
  },
};

const PASANGAN_WARISAN = {
  AD: ['ofensif', 'defensif'],
  AS: ['ofensif', 'skill'],
  DS: ['defensif', 'skill'],
  // Upgrade rahasia (pemilik 22-12-2026): ketiga jalur Lv3 TANPA Warisan → di upgrade ke-10 muncul kartu ke-4 yang
  // menyatukan ketiga Warisan peran itu. Tersembunyi: tidak tampil di mana pun sebelum syaratnya terpenuhi. Bot tidak memilihnya.
  ADS: ['ofensif', 'defensif', 'skill'],
};
const RAHASIA = 'ADS';
const URUT_WARISAN = Object.keys(PASANGAN_WARISAN);
const GAYA_WARISAN = { ikon: '◆', warna: '#966316' };
const GAYA_RAHASIA = { ikon: '✦', warna: '#7a3fc0' };
const WARISAN = {
  ksatria: {
    AD: { id: 'K-AD', nama: 'Pendekar Mentari', ket: 'Petir ketiga melepas gelombang cahaya yang menembus musuh dan melindungi teman', fitur: 'mentari' },
    AS: { id: 'K-AS', nama: 'Pendekar Badai', ket: 'Petir ketiga menyambar musuh lain. Putaran jadi pusaran petir yang ikut bergerak', fitur: 'badai' },
    DS: { id: 'K-DS', nama: 'Penjaga Benteng', ket: 'Tangkisan melepas hembusan angin. Sesudah Putaran, kubah melindungi tim & membelokkan proyektil', fitur: 'benteng' },
    ADS: { id: 'K-ADS', nama: 'Panglima Cakrawala', ket: 'Menyatukan Pendekar Mentari, Pendekar Badai, dan Penjaga Benteng', fitur: ['mentari', 'badai', 'benteng'] },
  },
  pemanah: {
    AD: { id: 'P-AD', nama: 'Pemburu Rimba', ket: 'Elang menyambar saat kristal pecah, berjalan menebar jebakan', fitur: 'rimba' },
    AS: { id: 'P-AS', nama: 'Pemanah Bintang', ket: 'Kristal pecah jadi serpihan bintang. Skill menambah panah raksasa berjejak cahaya', fitur: 'bintang' },
    DS: { id: 'P-DS', nama: 'Penjaga Hutan', ket: 'Kamuflase dan Hujan Panah menumbuhkan akar yang menjerat musuh', fitur: 'hutan' },
    ADS: { id: 'P-ADS', nama: 'Pemanah Semesta', ket: 'Menyatukan Pemburu Rimba, Pemanah Bintang, dan Penjaga Hutan', fitur: ['rimba', 'bintang', 'hutan'] },
  },
  penyihir: {
    AD: { id: 'M-AD', nama: 'Penyihir Naga', ket: 'Naga mengorbit dan berkala menyambar musuh, melukai yang disentuhnya. Gelembung/Kedip: naga biru meledak di musuh', fitur: 'naga' },
    AS: { id: 'M-AS', nama: 'Penyihir Bintang Jatuh', ket: 'Meteor kecil berkala dan hujan meteor susulan', fitur: 'bintangJatuh' },
    DS: { id: 'M-DS', nama: 'Penyihir Waktu', ket: 'Kedip meninggalkan zona waktu. Skill memperlambat semua musuh', fitur: 'waktu' },
    ADS: { id: 'M-ADS', nama: 'Mahapenyihir Semesta', ket: 'Menyatukan Penyihir Naga, Penyihir Bintang Jatuh, dan Penyihir Waktu', fitur: ['naga', 'bintangJatuh', 'waktu'] },
  },
  penyembuh: {
    AD: { id: 'H-AD', nama: 'Pendeta Mentari', ket: 'Tombak memulihkan teman, memicu denyut cahaya, dan aura melukai musuh', fitur: 'pendeta' },
    AS: { id: 'H-AS', nama: 'Druid Badai', ket: 'Petir berantai dan badai hijau yang mengikuti penyembuh', fitur: 'druid' },
    DS: { id: 'H-DS', nama: 'Peri Kehidupan', ket: 'Melayang di atas air, membantu revive otomatis dan membangkitkan dengan skill', fitur: 'peri' },
    ADS: { id: 'H-ADS', nama: 'Resi Semesta', ket: 'Menyatukan Pendeta Mentari, Druid Badai, dan Peri Kehidupan', fitur: ['pendeta', 'druid', 'peri'] },
  },
};

const lvKosong = () => ({ ofensif: 0, defensif: 0, skill: 0, warisan: null });
const syaratWarisan = (lv, j) => URUT_WARISAN.includes(j) && PASANGAN_WARISAN[j].every(jalur => lv[jalur] === 3);
const punyaWarisan = lv => syaratWarisan(lv, lv.warisan);
const totalLv = lv => URUT_JALUR.reduce((n, j) => n + (lv[j] || 0), punyaWarisan(lv) ? 1 : 0);
const gayaUpgrade = j => JALUR[j] || (j === RAHASIA ? GAYA_RAHASIA : GAYA_WARISAN);

function salinBuild(lv) {
  const hasil = lvKosong();
  for (const j of URUT_JALUR) {
    const n = lv?.[j];
    if (Number.isInteger(n)) hasil[j] = clamp(n, 0, 3);
  }
  if (syaratWarisan(hasil, lv?.warisan)) hasil.warisan = lv.warisan;
  return hasil;
}

// Upgrade berikutnya di jalur j untuk peran itu (null = sudah tertinggi yang tersedia).
const upgradeBerikut = (peran, lv, j) => UPGRADE[peran]?.[j]?.[lv[j] || 0] || null;
const jalurTersedia = (peran, lv) => URUT_JALUR.filter(j => upgradeBerikut(peran, lv, j));
function opsiUpgrade(peran, lv, jatah) {
  if (!(totalLv(lv) < jatah) || !UPGRADE[peran]) return [];
  const opsi = jalurTersedia(peran, lv);
  if (!punyaWarisan(lv)) opsi.push(...URUT_WARISAN.filter(j => syaratWarisan(lv, j)));
  return opsi;
}
function ambilUpgrade(peran, lv, j, jatah) {
  if (!opsiUpgrade(peran, lv, jatah).includes(j)) return false;
  if (URUT_JALUR.includes(j)) lv[j] = (lv[j] || 0) + 1;
  else lv.warisan = j;
  return true;
}

// Semua upgrade yang dimiliki (untuk pohon/daftar): [{ j, n (level), u }]
function daftarUpgrade(peran, lv) {
  const hasil = [];
  for (const j of URUT_JALUR) for (let n = 0; n < (lv[j] || 0); n++) {
    const u = UPGRADE[peran][j][n];
    if (u) hasil.push({ j, n: n + 1, u });
  }
  if (punyaWarisan(lv)) hasil.push({ j: lv.warisan, n: null, u: WARISAN[peran][lv.warisan] });
  return hasil;
}

// Hitung ulang statistik pemain dari level jalurnya. Nyawa yang bertambah langsung terisi.
//   p.sr / p.sk / p.ps = data serang / skill / pasif setelah upgrade
//   p.tahan, p.cepat, p.fitur (Set), p.kuat = { dmg, hp, skill } pengali umum
function pasangKuat(p, lv) {
  const d = p.d, hpLama = p.hpMax;
  p.lv = salinBuild(lv);
  p.kuat = { dmg: 1 + 0.1 * p.lv.ofensif, hp: 1 + 0.15 * p.lv.defensif, skill: 1 + 0.1 * p.lv.skill };
  p.sr = { ...d.serang }; p.sk = { ...d.skill }; p.ps = d.pasif ? { ...d.pasif } : null;
  p.tahan = d.tahan || 0; p.cepat = d.cepat; p.fitur = new Set();
  const tambah = (tujuan, dari) => { if (tujuan && dari) for (const k in dari) tujuan[k] = (tujuan[k] || 0) + dari[k]; };
  for (const { u } of daftarUpgrade(p.peranId, p.lv)) {
    tambah(p.sr, u.serang); tambah(p.sk, u.skill); tambah(p.ps, u.pasif);
    if (u.stat) { p.tahan += u.stat.tahan || 0; p.cepat += u.stat.cepat || 0; p.kuat.hp += u.stat.hp || 0; }
    if (u.fitur) for (const f of [].concat(u.fitur)) p.fitur.add(f); // upgrade rahasia: daftar fitur
  }
  p.counterTangkis = p.fitur.has('tangkis') ? ATURAN_REGULER.tangkis : null;
  p.hpMax = Math.round(d.hp * p.kuat.hp);
  if (hpLama) p.hp = Math.min(p.hpMax, p.hp + Math.max(0, p.hpMax - hpLama));
  else p.hp = p.hpMax;
}
