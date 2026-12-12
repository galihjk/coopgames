'use strict';
// =====================================================================
// data-level.js — daftar level.
//
// Peta ASCII, 1 karakter = 1 petak (T px):
//   #  pohon (padat)          ~  air (padat, panah/sihir bisa lewat)
//   .  rumput                 ,  rumput berbunga
//   :  jalan tanah            =  jembatan
//   S  titik mulai tim        X  tempat bos muncul
//   1..9  gerbang semak: tertutup sampai zona ke-(angka) selesai
//
// zona: dibaca berurutan. Zona aktif saat ada pemain masuk kotaknya
//   (x, y, w, h dalam petak). Gelombang dipanggil satu per satu; tiap
//   gelombang = daftar [jenis, jumlah]. Jumlah dikali pengali ukuran tim.
//   Zona terakhir selesai = level tamat.
// =====================================================================

const LEVEL = [
  {
    nama: 'Lembah Bunga',
    peta: [
      '##############', // 0
      '###,......,###',
      '##..........##',
      '#,..........,#',
      '#............#',
      '#......X.....#', // 5
      '#............#',
      '#............#',
      '#,..........,#',
      '##..........##',
      '###...,....###', // 10
      '#####3333#####',
      '#####::::#####',
      '###,.::::.,###',
      '##....::....##',
      '#..,..::..,..#', // 15
      '#.....::.....#',
      '#~~~~~==~~~~~#',
      '#~~~~~==~~~~~#',
      '#.....::.....#',
      '#..,..::..,..#', // 20
      '##....::....##',
      '###...::...###',
      '#####2222#####',
      '#####::::#####',
      '###,.::::.,###', // 25
      '##....::....##',
      '#.....::.....#',
      '#..##.::.##..#',
      '#..##.::.##..#',
      '#.....::.....#', // 30
      '#,....::....,#',
      '##....::....##',
      '###...::...###',
      '#####1111#####',
      '#####::::#####', // 35
      '###,.::::.,###',
      '##....::....##',
      '#.....::.....#',
      '#..,..::..,..#',
      '#.....::.....#', // 40
      '#.....::.....#',
      '##....SS....##',
      '###,..::..,###',
      '##############',
    ],
    zona: [
      { x: 1, y: 35, w: 12, h: 9, judul: 'Lendir nakal!', gelombang: [[['lendir', 3]]] },
      { x: 1, y: 24, w: 12, h: 10, judul: 'Goblin datang!', gelombang: [
        [['lendir', 3], ['goblin', 2]],
        [['goblin', 3], ['jamur', 1]],
      ] },
      { x: 1, y: 12, w: 12, h: 11, judul: 'Awas spora jamur!', gelombang: [
        [['jamur', 2], ['lendir', 3]],
        [['goblin', 3], ['lendir', 2], ['jamur', 1]],
      ] },
      { x: 1, y: 1, w: 12, h: 10, judul: 'Golem Lumut bangun!', bos: true, gelombang: [[['golem', 1]]] },
    ],
  },
];
