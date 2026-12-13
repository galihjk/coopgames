'use strict';
// =====================================================================
// data-aturan.js — tingkat kesulitan dan upgrade.
// =====================================================================

// Pengali per kesulitan. "Mudah" = nilai dasar (versi pertama game).
//   nyawa/jumlah : musuh lebih tebal / lebih banyak
//   dmg          : kerusakan yang diterima pemain
//   siap         : lama telegraf musuh (kecil = lebih cepat menyerang)
//   bangkit      : lama membangkitkan teman
const KESULITAN = {
  mudah:  { nama: 'Mudah',  nyawa: 1,    jumlah: 1,    dmg: 1,   siap: 1,    bangkit: 1 },
  normal: { nama: 'Normal', nyawa: 1.35, jumlah: 1.25, dmg: 1.5, siap: 0.9,  bangkit: 1.2 },
  sulit:  { nama: 'Sulit',  nyawa: 1.7,  jumlah: 1.5,  dmg: 2,   siap: 0.8,  bangkit: 1.5 },
};
const URUT_KESULITAN = Object.keys(KESULITAN);
function KES() { return KESULITAN[G.kesulitan] || KESULITAN.mudah; }
// Lama ancang-ancang serangan musuh setelah pengali kesulitan.
function siapM(sd) { return sd.siap * KES().siap; }
