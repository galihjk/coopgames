'use strict';
// =====================================================================
// data-aturan.js — tingkat kesulitan dan upgrade.
// =====================================================================

// Pengali per kesulitan. "Mudah" = nilai dasar (versi pertama game).
//   nyawa/jumlah : musuh lebih tebal / lebih banyak
//   dmg          : kerusakan yang diterima pemain
//   siap         : lama telegraf musuh (kecil = lebih cepat menyerang)
//   bangkit      : lama membangkitkan teman
//   nyawaTim     : pengali tambahan nyawa musuh, diindeks jumlah tokoh aktif
const KESULITAN = {
  mudah:  { nama: 'Mudah',  nyawa: 1,    jumlah: 1,    dmg: 1,   siap: 1,    bangkit: 1,   nyawaTim: [1, 1, 1, 1, 1] },
  normal: { nama: 'Normal', nyawa: 1.45, jumlah: 1.25, dmg: 1.5, siap: 0.9,  bangkit: 1.2, nyawaTim: [1, 1, 1.1, 1.2, 1.4] },
  sulit:  { nama: 'Sulit',  nyawa: 2.0,  jumlah: 1.5,  dmg: 2.2, siap: 0.75, bangkit: 1.5, nyawaTim: [1, 1, 1.2, 1.4, 1.7] },
};
const URUT_KESULITAN = Object.keys(KESULITAN);
function KES() { return KESULITAN[G.kesulitan] || KESULITAN.mudah; }
// Lama ancang-ancang serangan musuh setelah pengali kesulitan.
function siapM(sd) { return sd.siap * KES().siap; }
