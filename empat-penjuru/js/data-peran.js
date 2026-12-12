'use strict';
// =====================================================================
// data-peran.js — daftar peran (role) pemain. Peran baru cukup ditambah
// di sini + gambar aksesorinya di GAMBAR_PERAN (gambar.js). Jenis serangan
// baru: tambah fungsi di SERANG (entitas.js); jenis pasif baru: PASIF.
//
//   hp, cepat (px/dtk), r (jari-jari badan)
//   tahan     : potongan kerusakan yang diterima (0..1)
//   ancaman   : pengali "menarik perhatian" musuh (besar = lebih sering diincar)
//   bangkit   : pengali kecepatan membangkitkan teman
//   serang    : serangan otomatis saat diam. jenis = kunci SERANG.
//               jarak, kerucut (setengah sudut "di depan", radian), dmg, jeda (dtk)
//   pasif     : kemampuan yang jalan sendiri. jenis = kunci PASIF.
//   warna     : warna baju (dipakai juga di layar pilih peran)
// =====================================================================

const PERAN = {
  ksatria: {
    nama: 'Ksatria', ket: 'Tebasan dekat, tahan banting, dikejar musuh',
    hp: 150, cepat: 92, r: 14, tahan: 0.3, ancaman: 1.8,
    serang: { jenis: 'tebas', jarak: 50, kerucut: 1.25, busur: 2.2, dmg: 13, jeda: 0.55, dorong: 140 },
    warna: '#5b7fd6',
  },
  pemanah: {
    nama: 'Pemanah', ket: 'Panah jarak jauh yang cepat',
    hp: 90, cepat: 108, r: 13, ancaman: 0.8,
    serang: { jenis: 'panah', jarak: 240, kerucut: 0.9, dmg: 9, jeda: 0.42, laju: 470 },
    warna: '#4f9d4a',
  },
  penyihir: {
    nama: 'Penyihir', ket: 'Bola api yang meledak mengenai banyak musuh',
    hp: 85, cepat: 98, r: 13, ancaman: 0.9,
    serang: { jenis: 'bolaApi', jarak: 200, kerucut: 0.9, dmg: 14, jeda: 0.95, laju: 300, ledak: 48 },
    warna: '#8a5bd6',
  },
  penyembuh: {
    nama: 'Penyembuh', ket: 'Memulihkan teman di dekatnya, cepat membangkitkan',
    hp: 110, cepat: 100, r: 13, ancaman: 0.8, bangkit: 2.2,
    serang: { jenis: 'sinar', jarak: 180, kerucut: 0.9, dmg: 6, jeda: 0.7, laju: 380 },
    pasif: { jenis: 'auraPulih', jarak: 100, pulih: 9, jeda: 1.6 },
    warna: '#f2ede0',
  },
};
const URUT_PERAN = Object.keys(PERAN);
