'use strict';
// =====================================================================
// data-upgrade.js — upgrade per peran (RENCANA.md §5–6).
//
// Tiap peran punya 3 JALUR (ofensif, defensif, skill), masing-masing bertingkat
// (Lv1, Lv2, …: indeks array). Yang disimpan per slot hanya LEVEL tiap jalur:
//   G.upgrade[s] = { ofensif: n, defensif: n, skill: n }
// Isinya ditentukan peran yang sedang dipakai, jadi saat ganti peran levelnya tetap
// tapi wujudnya ikut peran baru.
//
// Entri upgrade:
//   nama, ket     : tampil di kartu & pohon upgrade
//   serang/skill/pasif : tambahan angka ke data peran (mis. { jarak: 10 })
//   stat          : tambahan { tahan, cepat, hp (pengali) }
//   fitur         : nama perilaku baru; kodenya di entitas.js (cari p.fitur.has('…'))
// Tiap level jalur juga menambah sedikit angka umum (lihat pasangKuat).
// Tingkat yang belum ditulis (spesial) otomatis belum bisa dipilih.
// =====================================================================

const JALUR = {
  ofensif:  { nama: 'Ofensif',  ikon: '⚔️', warna: '#ff7a4a' },
  defensif: { nama: 'Defensif', ikon: '🛡️', warna: '#4a8aff' },
  skill:    { nama: 'Skill',    ikon: '✨', warna: '#b05ae8' },
};
const URUT_JALUR = Object.keys(JALUR);

const UPGRADE = {
  ksatria: {
    ofensif: [
      { nama: 'Pedang Baja', ket: 'Tebasan lebih lebar & jauh, pedang berkilau', serang: { busur: 0.7, jarak: 10 } },
      { nama: 'Tebasan Beruntun', ket: 'Tiap tebasan ke-3 juga menebas ke belakang', fitur: 'tebasBelakang' },
      { nama: 'Pedang Petir', ket: 'Tebasan ke-3 menyambar petir ke musuh yang kena, pedang menyala kuning', fitur: 'petir' },
    ],
    defensif: [
      { nama: 'Zirah Perak', ket: 'Zirah perak, kerusakan diterima berkurang', stat: { tahan: 0.12 } },
      { nama: 'Perisai Tangkis', ket: 'Saat diam, kerusakan dari depan berkurang setengah', fitur: 'tangkis' },
      { nama: 'Zirah Emas', ket: 'Nyawa rendah: perisai cahaya melindungi 3 dtk (sekali per 30 dtk)', fitur: 'zirahEmas' },
    ],
    skill: [
      { nama: 'Putaran Lebar', ket: 'Putaran lebih luas & kuat, jejak pedang biru', skill: { jarak: 24, dmg: 8 } },
      { nama: 'Pusaran Penarik', ket: 'Berputar 2×, putaran pertama menarik musuh ke tengah', fitur: 'pusaran' },
      { nama: 'Angin Puyuh', ket: 'Meninggalkan pusaran angin yang terus melukai ±2 dtk', fitur: 'puyuh' },
    ],
  },
  pemanah: {
    ofensif: [
      { nama: 'Panah Tajam', ket: 'Panah menembus 1 musuh, busur baru', serang: { tembus: 1 } },
      { nama: 'Tembakan Ganda', ket: 'Menembak 2 panah sekaligus', fitur: 'ganda' },
      { nama: 'Panah Kristal', ket: 'Tiap panah ke-4 pecah jadi serpihan ke musuh sekitar', fitur: 'kristal' },
    ],
    defensif: [
      { nama: 'Jubah Daun', ket: 'Langkah lebih cepat, sedikit lebih tahan', stat: { cepat: 14, tahan: 0.08 } },
      { nama: 'Langkah Angin', ket: 'Setelah terkena: kebal 1 dtk & lari cepat sebentar', fitur: 'langkahAngin' },
      { nama: 'Kamuflase', ket: 'Diam 2 dtk = tersamar, musuh berhenti mengincar (±4 dtk)', fitur: 'kamuflase' },
    ],
    skill: [
      { nama: 'Hujan Lebat', ket: 'Lebih banyak panah & lebih rapat, bulu panah emas', skill: { n: 4, sebar: -0.25 } },
      { nama: 'Panah Pantul', ket: 'Panah skill memantul ke musuh lain (atau menusuk lagi)', fitur: 'pantul' },
      { nama: 'Hujan Langit', ket: 'Panah juga berjatuhan dari langit di satu area ±2 dtk', fitur: 'hujanLangit' },
    ],
  },
  penyihir: {
    ofensif: [
      { nama: 'Api Besar', ket: 'Bola api lebih kuat & ledakan lebih luas, ujung topi menyala', serang: { ledak: 18, dmg: 4 } },
      { nama: 'Api Beruntun', ket: 'Tiap serangan ke-3 jadi 3 bola api', fitur: 'apiBeruntun' },
      { nama: 'Api Biru', ket: 'Musuh terbakar (kerusakan berlanjut), semua api jadi biru', fitur: 'apiBiru' },
    ],
    defensif: [
      { nama: 'Jubah Bintang', ket: 'Jubah bertabur bintang, nyawa lebih banyak', stat: { hp: 0.2 } },
      { nama: 'Gelembung Mana', ket: 'Gelembung menyerap 1 pukulan tiap 8 dtk', fitur: 'gelembung' },
      { nama: 'Kedip', ket: 'Tiap 10 dtk: otomatis berpindah keluar dari lingkaran merah yang hampir penuh', fitur: 'kedip' },
    ],
    skill: [
      { nama: 'Meteor Raksasa', ket: 'Meteor lebih besar & kuat', skill: { r: 22, dmg: 18 } },
      { nama: 'Kawah Api', ket: 'Meteor meninggalkan lantai api ±2 dtk', fitur: 'kawah' },
      { nama: 'Meteor Beruntun', ket: '3 meteor jatuh beruntun', fitur: 'meteorBeruntun' },
    ],
  },
  penyembuh: {
    ofensif: [
      { nama: 'Sinar Terang', ket: 'Sinar memantul ke 1 musuh lagi', fitur: 'sinarPantul' },
      { nama: 'Sinar Kasih', ket: 'Memantul 1× lagi, juga ke teman (memulihkan)', fitur: 'sinarKasih' },
      { nama: 'Tombak Cahaya', ket: 'Tiap sinar ke-3 jadi tombak besar yang menembus', fitur: 'tombak' },
    ],
    defensif: [
      { nama: 'Tudung Bunga', ket: 'Tudung berbunga, aura pulih lebih luas', pasif: { jarak: 35 } },
      { nama: 'Aura Teduh', ket: 'Teman di dalam aura menerima kerusakan lebih kecil', fitur: 'auraTeduh' },
      { nama: 'Bunga Kehidupan', ket: 'Sekali per level: bangkit sendiri saat tumbang', fitur: 'bungaHidup' },
    ],
    skill: [
      { nama: 'Berkah Melimpah', ket: 'Berkah lebih sering & lebih luas, kelopak bunga beterbangan', skill: { jeda: -3, jarak: 40 } },
      { nama: 'Berkah Perisai', ket: 'Yang dipulihkan juga mendapat perisai', fitur: 'berkahPerisai' },
      { nama: 'Taman Berkah', ket: 'Menyisakan taman penyembuh ±4 dtk', fitur: 'taman' },
    ],
  },
};

const lvKosong = () => ({ ofensif: 0, defensif: 0, skill: 0 });
const totalLv = lv => URUT_JALUR.reduce((n, j) => n + (lv[j] || 0), 0);
// Upgrade berikutnya di jalur j untuk peran itu (null = sudah tertinggi yang tersedia).
const upgradeBerikut = (peran, lv, j) => UPGRADE[peran][j][lv[j] || 0] || null;
const jalurTersedia = (peran, lv) => URUT_JALUR.filter(j => upgradeBerikut(peran, lv, j));
// Semua upgrade yang dimiliki (untuk pohon/daftar): [{ j, n (level), u }]
function daftarUpgrade(peran, lv) {
  const hasil = [];
  for (const j of URUT_JALUR) for (let n = 0; n < (lv[j] || 0); n++) {
    const u = UPGRADE[peran][j][n];
    if (u) hasil.push({ j, n: n + 1, u });
  }
  return hasil;
}

// Hitung ulang statistik pemain dari level jalurnya. Nyawa yang bertambah langsung terisi.
//   p.sr / p.sk / p.ps = data serang / skill / pasif setelah upgrade
//   p.tahan, p.cepat, p.fitur (Set), p.kuat = { dmg, hp, skill } pengali umum
function pasangKuat(p, lv) {
  lv = lv || lvKosong();
  const d = p.d, hpLama = p.hpMax;
  p.lv = { ofensif: lv.ofensif || 0, defensif: lv.defensif || 0, skill: lv.skill || 0 };
  p.kuat = { dmg: 1 + 0.1 * p.lv.ofensif, hp: 1 + 0.15 * p.lv.defensif, skill: 1 + 0.1 * p.lv.skill };
  p.sr = { ...d.serang }; p.sk = { ...d.skill }; p.ps = d.pasif ? { ...d.pasif } : null;
  p.tahan = d.tahan || 0; p.cepat = d.cepat; p.fitur = new Set();
  const tambah = (tujuan, dari) => { if (tujuan && dari) for (const k in dari) tujuan[k] = (tujuan[k] || 0) + dari[k]; };
  for (const { u } of daftarUpgrade(p.peranId, p.lv)) {
    tambah(p.sr, u.serang); tambah(p.sk, u.skill); tambah(p.ps, u.pasif);
    if (u.stat) { p.tahan += u.stat.tahan || 0; p.cepat += u.stat.cepat || 0; p.kuat.hp += u.stat.hp || 0; }
    if (u.fitur) p.fitur.add(u.fitur);
  }
  p.hpMax = Math.round(d.hp * p.kuat.hp);
  if (hpLama) p.hp = Math.min(p.hpMax, p.hp + Math.max(0, p.hpMax - hpLama));
  else p.hp = p.hpMax;
}
