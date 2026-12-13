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
//   T  Tugu Segel (padat)     K  dinding kabut: jalan biasa, padat selama arena bos tertutup
//   Zona bos (bos: true) tidak aktif lewat kotak zona, tapi saat tim berkumpul di lingkaran tugu (tugu.js).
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
      '#,.....X....,#',
      '#............#',
      '#............#', // 5
      '#............#',
      '#......T.....#',
      '#,..........,#',
      '##..........##',
      '###KKKKKKKK###', // 10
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
  {
    nama: 'Hutan Gugur',
    // daun jingga-merah-kuning; rumput agak keemasan
    gaya: {
      rumput: ['#b9d46a', '#b2cd62'], helai: ['#cfe08a', '#9fb84f'], jalan: ['#e6c48e', '#d4ad74'],
      pohon: [['#e0782f', '#f29a52'], ['#cf4f2f', '#ea7650'], ['#e3b23a', '#f3cf68']],
      pohonLangka: [['#3f9a3d', '#5cba50'], 0.12], hutan: '#a8552c',
    },
    peta: [
      '##############', // 0
      '##,........,##',
      '#............#',
      '#,.....X.....#',
      '#............#',
      '#............#', // 5
      '#......T....,#',
      '#............#',
      '##..........##',
      '####KKKKKK####',
      '#####3333#####', // 10
      '#####::::#####',
      '##,..::::...,#',
      '#....::......#',
      '#..#.::...#..#',
      '#....::......#', // 15
      '#~~~.::...~~~#',
      '#~~~~==~~~~~~#',
      '#~~~.::...~~~#',
      '#....::......#',
      '#..#.::..#...#', // 20
      '##,..::....,##',
      '#####2222#####',
      '#####::::#####',
      '##,.::::....##',
      '#...::::.....#', // 25
      '#.,......,...#',
      '#.....##.....#',
      '#.....##.....#',
      '#............#',
      '#,....::....,#', // 30
      '##....::....##',
      '###...::...###',
      '#####1111#####',
      '#####::::#####',
      '###,.::::.,###', // 35
      '##....::....##',
      '#..,..::..,..#',
      '#.....::.....#',
      '#.....::.....#',
      '##....SS....##', // 40
      '###,..::..,###',
      '##############',
    ],
    zona: [
      { x: 1, y: 34, w: 12, h: 8, judul: 'Tawon berdengung!', gelombang: [[['goblin', 2], ['tawon', 2]]] },
      { x: 1, y: 23, w: 12, h: 10, judul: 'Serbuan dari hutan!', gelombang: [
        [['tawon', 3], ['lendir', 2]],
        [['goblin', 3], ['jamur', 2]],
      ] },
      { x: 1, y: 11, w: 12, h: 11, judul: 'Tawon di atas danau!', gelombang: [
        [['jamur', 2], ['tawon', 3]],
        [['goblin', 3], ['tawon', 2], ['jamur', 1]],
      ] },
      { x: 1, y: 1, w: 12, h: 9, judul: 'Raja Goblin menantang!', bos: true, gelombang: [[['rajaGoblin', 1]]] },
    ],
  },
];
