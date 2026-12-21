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
//   h  sarang tawon (lahir saat zonanya aktif)   b  semak buah pulih
//   p  pasir pasang (tergenang saat air pasang)  r  batu karang (padat, menghalangi tembakan)
//   c  kristal (padat, MEMANTULKAN proyektil)     o  pelat tekan (sekali injak, membuka semua pintu kristal)
//   g  pintu kristal (padat sampai pelat diinjak) m  meja penelitian (padat; catatan lama, adegan CERITA.catatan)
//   q  pasir isap (bisa dilalui, memperlambat)    u  pilar reruntuhan (padat, menghalangi tembakan, teduh dari badai)
//   l  lumpur (bisa dilalui, memperlambat)         f  sarang kunang-kunang (bisa dilalui, menyala saat didekati)
//   i  es licin (bisa dilalui, langkah meluncur)    w  bongkah es (padat, menghalangi tembakan & longsoran)
//   j  jebakan duri (bisa dilalui; lajur bergantian) n  jeruji (padat, tembakan lewat)   z  lantai sel (padat)
//   v  tuas arena (Perisai Uap Goblinator)          o/g di benteng = tuas & pintu besi
//   > <  arus angin di jembatan (mendorong ke timur / barat)   y  tiang penangkal petir (padat; menarik sambaran)
//   ~ di Pulau Awan (gaya.awan) = lautan awan
//   a  pusaran Kabut (bisa dilalui; menarik, intinya melukai; berhenti setelah kabut benteng buyar)
//   e  tangga ke ruang bawah (padat sampai Arka pergi)   d  lantai ruang penelitian   O  portal (padat)
//   X di level jebakanGerbang = segel Sang Pemudar (kelabu.js)
//   Dimensi Perbatasan (gaya.perbatasan, perbatasan.js): ~ ruang hampa, E jembatan energi (padat saat padam),
//   P portal pendek (aktif setelah zonanya beres), Q titik tiba portal, A alat Arka (padat), O portal pulang (padat)
//   Zona bos (bos: true) tidak aktif lewat kotak zona, tapi saat tim berkumpul di lingkaran tugu (tugu.js).
//
// Peta landscape: perjalanan ke kanan (Lv4–5 ke kiri/barat, Lv6–7 ke atas/utara, Lv8–9 ke kanan/timur, Lv10 ke barat, Lv11 ke timur). angin: { zona: k } = embusan angin di zona ke-k (indeks 0, rintangan.js).
// badai: { zona: [k, ...] } = badai pasir berkala selama salah satu zona itu aktif (gurun.js).
// gelap: true = rawa gelap, diterangi pahlawan, kunang-kunang & zona yang sudah pulih (rawa.js).
// akar: { zona: [k, ...] } = akar hidup mencuat di bawah pahlawan selama zona itu aktif (rawa.js).
// longsor: { zona: [k, ...] } = longsoran salju dari utara selama zona itu aktif (salju.js).
// jebakan: { zona: [k, ...] } = lajur jebakan duri bergantian selama zona itu aktif (benteng.js).
// petir: { zona: [k, ...] } = petir menyambar di bawah pahlawan selama zona itu aktif; tiang penangkal menariknya (awan.js).
// jebakanGerbang: true = tugu tanpa bos penjaga; bos muncul dari segel setelah ritual (kelabu.js). titikPenjuru:
//   [[x, y, penjaga], ...] = petak empat titik Jantung Kabut di arena.
// zona: dibaca berurutan. Zona aktif saat ada pemain masuk kotaknya
//   (x, y, w, h dalam petak). Gelombang dipanggil satu per satu; tiap
//   gelombang = daftar [jenis, jumlah]. Jumlah dikali pengali ukuran tim.
//   Zona terakhir selesai = level tamat.
// =====================================================================

// Jatah per slot sebelum level dan setelah kesempatan upgrade di level itu.
// Definisi level menunjuk entri ini agar pergantian urutan menu tidak mengubah jatah.
const PROGRES_TUGU = {
  1: { awal: 0, akhir: 1 },
  2: { awal: 1, akhir: 2 },
  3: { awal: 2, akhir: 3 },
  4: { awal: 3, akhir: 4 },
  5: { awal: 4, akhir: 5 },
  6: { awal: 5, akhir: 6 },
  7: { awal: 6, akhir: 7 },
  8: { awal: 7, akhir: 8 },
  9: { awal: 8, akhir: 9 },
  10: { awal: 9, akhir: 10 },
  11: { awal: 10, akhir: 10 },
};

const LEVEL = [
  {
    nama: 'Lembah Bunga',
    progres: PROGRES_TUGU[1],
    musik: { jelajah: 'lembah', bos: 'bos' }, // nama lagu di LAGU (suara.js)
    // 1 Padang → 2 Tepi sungai (jembatan) → 3 Kebun jamur → 4 Tugu Segel + Golem
    peta: [
      '################################################################', // 0
      '#.....,..,......#......,~~....,,.#..............#######...######',
      '#...............#.......~~.......#..,....##,....#####,......####',
      '#.....#,.......,#..:::::==:::::..#..##,..##.....###...........##',
      '#..........,#...#,.:....~~....:..#..##..........###......,....##',
      '#...........,...#..:....~~....:..#......,..##...##...,....,,...#', // 5
      '#..........,....1..:....~~....:,.2.........##...3.K...........,#',
      '#.SS::::::::::::1:::.,..~~,...:::2::::::::::::::3.K..T.....X...#',
      '#.SS........,...1..:....~~....:..2....,,........3.K,...........#',
      '#......,,......,#..:.,..~~....:..#....##....,...##.............#',
      '#...#,..........#..:....~~....:..#....##....##..###...........##', // 10
      '#........#......#..:::::==:::::..#.##......,##..###.........,.##',
      '#........,......#.......~~.......#.##...........#####.,.....####',
      '#...............#,......~~.......#..............#######,..######',
      '################################################################',
    ],
    zona: [
      { x: 1, y: 1, w: 15, h: 13, judul: 'Lendir nakal!', gelombang: [[['lendir', 3]]] },
      { x: 17, y: 1, w: 16, h: 13, judul: 'Goblin dari seberang sungai!', gelombang: [
        [['lendir', 3], ['goblin', 2]],
        [['goblin', 3], ['jamur', 1]],
      ] },
      { x: 34, y: 1, w: 14, h: 13, judul: 'Kebun jamur!', gelombang: [
        [['jamur', 2], ['lendir', 3]],
        [['goblin', 3], ['lendir', 2], ['jamur', 1]],
      ] },
      { x: 51, y: 1, w: 12, h: 13, judul: 'Golem Lumut bangun!', bos: true, gelombang: [[['golem', 1]]] },
    ],
  },
  {
    nama: 'Hutan Gugur',
    progres: PROGRES_TUGU[2],
    musik: { jelajah: 'gugur', bos: 'bosGoblin' },
    sabotase: true, // tugu dililit tali dan berbekas kapak (petunjuk sabotase, CERITA.tugu[2])
    // daun jingga-merah-kuning; rumput agak keemasan
    gaya: {
      rumput: ['#b9d46a', '#b2cd62'], helai: ['#cfe08a', '#9fb84f'], jalan: ['#e6c48e', '#d4ad74'],
      pohon: [['#e0782f', '#f29a52'], ['#cf4f2f', '#ea7650'], ['#e3b23a', '#f3cf68']],
      pohonLangka: [['#3f9a3d', '#5cba50'], 0.12], hutan: '#a8552c',
    },
    // bentuk tangga TURUN (Hutan Gugur di selatan Lembah Bunga; PETA_ARUNIKA §3.1: ke kanan lalu belok): 1 Tepi hutan (sarang)
    // → turun 2 Lorong angin (buah di ujung) → 3 Danau daun (2 sarang) → 4 Tugu + Raja Goblin
    angin: { zona: 1 },
    peta: [
      '################################################################', // 0
      '#.................#............#################################',
      '#.,...........#...#............#################################',
      '#.........,.......#.....,.....,#################################',
      '#,......#.........#..##.,......#################################',
      '#.SS..............1...........,#################################', // 5
      '#.SS::::::::::::::1............#################################',
      '#..........,......1............#################################',
      '#.................#........##,.#################################',
      '#...........#.....#............#################################',
      '#....#............#....,..,.,..#################################', // 10
      '#..............h..#,...........#################################',
      '#...............,.#,.##.....,..#################################',
      '###################,,..........#################################',
      '###################......,.....#.,.,..........,.################',
      '###################.......,....#....::::::::,...################', // 15
      '###################...,....##..#..h.............#####.......####',
      '###################............2................####.........###',
      '###################..,.........2,.....~~~~..,.#.###...........##',
      '###################....##......2....~~~~~~~~....##.............#',
      '###################.b........b.#....~~~~~~~~....##.............#', // 20
      '###################....,.......#...~~~~~~~~~~...3.K............#',
      '################################....~~~~~~~~....3.K..T.....X...#',
      '################################,,..~~~~~~~~....3.K.........,..#',
      '################################......~~~~......##.............#',
      '################################.#......,...,.,.###...........##', // 25
      '################################.............h..####.........###',
      '################################....::::::::....#####.......####',
      '################################................################',
      '################################################################',
    ],
    zona: [
      { x: 1, y: 1, w: 17, h: 12, judul: 'Sarang tawon!', gelombang: [[['goblin', 3]]] }, // tawon dari sarang saja
      { x: 19, y: 1, w: 12, h: 21, judul: 'Lorong angin!', gelombang: [
        [['tawon', 2], ['lendir', 2]],
        [['goblin', 3], ['jamur', 2]],
      ] },
      { x: 32, y: 14, w: 16, h: 15, judul: 'Perkemahan goblin!', gelombang: [
        [['jamur', 2], ['goblin', 2]],
        [['goblin', 3], ['jamur', 2]], // tawon dari 2 sarang saja
      ] },
      { x: 51, y: 15, w: 12, h: 14, judul: 'Raja Goblin menantang!', bos: true, gelombang: [[['rajaGoblin', 1]]] },
    ],
  },
  {
    nama: 'Pantai Karang',
    progres: PROGRES_TUGU[3],
    musik: { jelajah: 'pantai', bos: 'bosTirta' },
    // pasir, laut biru-hijau, pohon kelapa
    gaya: {
      rumput: ['#ecd9a6', '#e6d29c'], helai: ['#f4e6bf', '#d9c38c'], jalan: ['#d9b77a', '#c9a468'],
      pohon: [['#3f9a5d', '#62bf6e'], ['#2f8a52', '#4fae5f']], pohonLangka: [['#3f9a5d', '#62bf6e'], 0], hutan: '#2f86b5',
      air: '#3fb6d8', basah: ['#cdb98c', '#c6b183'], kelapa: true,
    },
    // pasang-surut: petak 'p' tergenang berkala (rintangan.js). 1 Pantai landai → 2 Gosong (jalan pintas lewat
    // gosong pasir & pulau, atau memutar lewat atas) → 3 Teluk dermaga → 4 Tugu + Tirta. Peta 72 kolom.
    peta: [
      '########################################################################', // 0
      '#.......,....rr#....,...............,...#.,....rr.....#######......#####',
      '#..r...........#..r....#####....r.......#.............#####..........###',
      '#.......r......#.......#...#.......r....#..r..,....r..####............##',
      '#..............#..#.........#..#........#.............###..............#',
      '#.....,........#....~~~~~~~~~~~~~~~~....#.......,.....###..............#', // 5
      '#..............1....pppp........pppp....2....r........3.K..............#',
      '#.SS:::::::::::1:::.pppp..,.rr..pppp.:::2:::::::::....3.K..T......X....#',
      '#.SS...........1....pppp........pppp....2.............3.K..............#',
      '#......r.......#....~~~~~~~~~~~~~~~~....#.....pppppp..###..............#',
      '#..r.........r.#..~~~~~~~~~~~~~~~~~~~~..#...pppppppppp###...........pp.#', // 10
      '#...pppppppp...#.pp~~~~~~~~~~~~~~~~~~pp.#.ppppp==ppppp####.........ppp.#',
      '#pppppppppppppp#ppp~~~~~~~~~~~~~~~~~~ppp#pppp~~==~~ppp#####.......pppp##',
      '#~~pppppppppp~~#~~~~~~~~~~~~~~~~~~~~~~~~#~~~~~~==~~~~~########~~~~~~####',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 14
    ],
    zona: [
      { x: 1, y: 1, w: 14, h: 13, judul: 'Kepiting pantai!', gelombang: [
        [['kepiting', 3]],
        [['kepiting', 2], ['camar', 1]],
      ] },
      { x: 16, y: 1, w: 24, h: 13, judul: 'Gosong pasir!', gelombang: [
        [['kerang', 2], ['kepiting', 2]],
        [['camar', 2], ['kepiting', 2], ['kerang', 1]],
      ] },
      { x: 41, y: 1, w: 13, h: 13, judul: 'Teluk dermaga!', gelombang: [
        [['kepiting', 3], ['kerang', 1], ['camar', 1]],
        [['kepiting', 2], ['camar', 2], ['kerang', 2]],
      ] },
      { x: 57, y: 1, w: 14, h: 13, judul: 'Tirta bangun!', bos: true, gelombang: [[['tirta', 1]]] },
    ],
  },
  {
    nama: 'Gua Kristal',
    progres: PROGRES_TUGU[4],
    musik: { jelajah: 'gua', bos: 'bosCermin' },
    // batu ungu kelabu, kristal bercahaya; '#' digambar sebagai dinding batu gua (gua: true)
    gaya: {
      rumput: ['#867ca0', '#7f7599'], helai: ['#9a91b4', '#6f6689'], jalan: ['#b3a9c9', '#a398bb'],
      pohon: [['#4a4262', '#5a5176']], pohonLangka: [['#4a4262', '#5a5176'], 0], hutan: '#2b2540', gua: true,
    },
    // Perjalanan ke BARAT (PETA_ARUNIKA §3.1): mulai di kanan. 1 Mulut gua → 2 Lorong kristal → koridor (meja
    // penelitian + catatan, pelat tekan membuka pintu kristal) → 3 Aula kristal → 4 Tugu + Cermin Kelabu (kiri).
    // c = kristal (padat, memantulkan proyektil), o = pelat tekan, g = pintu kristal, m = meja penelitian (gua.js).
    peta: [
      '########################################################################', // 0
      '#######.....##########......,....#######################################',
      '####...........#####...c......c...########..######....############..####',
      '###.............###.........,......######.o.####..........#####.......##',
      '##..............###..c....c....c...######...###...c....c..####....,....#',
      '##..,...........###................#####....##.....,......###..c.......#', // 5
      '#..............####....,...........##.m.....##..c......c..##...........#',
      '#.....X.....T..K.3.......c...c......g........2.............1.......SS..#',
      '#..........,...K.3::::::::::::::::::g::::::::2:::::::::::::1:::::::SS..#',
      '#..............K.3.......c...c......g........2.............1...........#',
      '#..............####................##.......##..c......c..##...........#', // 10
      '##..........,..####..c....c....c...####...####......,.....###....c.....#',
      '##..............###........,.......############...c....c..####...,.....#',
      '###............#####...c......c...##############..........#####.......##',
      '####..........########.....,.....#################....############..####',
      '#######.....###########........#########################################', // 15
      '########################################################################',
    ],
    zona: [
      { x: 60, y: 2, w: 11, h: 13, judul: 'Kelelawar gua!', gelombang: [
        [['kelelawar', 3]],
        [['kelelawar', 2], ['kumbang', 1]],
      ] },
      { x: 46, y: 2, w: 12, h: 13, judul: 'Lorong kristal!', gelombang: [
        [['kumbang', 2], ['tunas', 1]],
        [['kelelawar', 2], ['kumbang', 1], ['tunas', 1]],
      ] },
      { x: 19, y: 1, w: 16, h: 15, judul: 'Aula kristal!', gelombang: [
        [['tunas', 2], ['kumbang', 2]],
        [['kelelawar', 3], ['kumbang', 2], ['tunas', 1]],
      ] },
      { x: 1, y: 1, w: 14, h: 15, judul: 'Cermin Kelabu!', bos: true, gelombang: [[['cermin', 1]]] },
    ],
  },
  {
    nama: 'Gurun Emas',
    progres: PROGRES_TUGU[5],
    musik: { jelajah: 'gurun', bos: 'bosSenja' },
    // pasir keemasan; '#' digambar sebagai bukit batu pasir (gurun: true)
    gaya: {
      rumput: ['#ecd394', '#e7cd8b'], helai: ['#f5e2ad', '#d9b876'], jalan: ['#d9b06c', '#cba062'],
      pohon: [['#b8864a', '#cf9d5c']], pohonLangka: [['#b8864a', '#cf9d5c'], 0], hutan: '#b98446', gurun: true,
    },
    // Perjalanan ke BARAT lagi (Gurun Emas di barat Gua Kristal, PETA_ARUNIKA §2.1): mulai di kanan.
    // 1 Bukit pasir → 2 Pasir isap (jalur aman berliku, badai) → 3 Reruntuhan (pilar, badai) → 4 Tugu + Senja (kiri).
    badai: { zona: [1, 2] },
    peta: [
      '############################################################################', // 0
      '###...,,,....#######.......,............####qqqqqqqqqqqqqq####.....,.....###',
      '#.......u......#####..,.................####qqqqqqqqqqqqqq####...........###',
      '#..u....u......###..,,......,..u..........#qqqqqq::::::::qq#..,..##....,.###',
      '#..u...........###....u.....,..u......u...#qqqqqq::::::::qq#.............,.#',
      '#...........,..###....u.....qqq.......u...#qqqqqq::qqqq::qq#.......,....,..#', // 5
      '#....,.........###..........qqq,.u........#qqqqqq::qqqq::qq#.,..,..,.......#',
      '#.....u.,......K,3..........,..........,..2::::qq::..,q::::1..........SS...#',
      '#...........T..K.3::::::::::::::::::qq::::2::::qq::...q::::1::::::::::SS.,.#',
      '#....X.........K,3......u...........qq....2::::qq::...q::::1.,...........,.#',
      '#.....,........###..................qq....#qq::qq::qqqqqqqq#........,......#', // 10
      '#.........,....###,..,.....u.......u......#qq::qq::qqqqqqqq#.........,.....#',
      '#..u...........###.....qqq.u...,...u......#qq::::::qqqqqqqq#......##.......#',
      '#..u....u......###.....qqq......,.........#qq::::::qqqqqqqq#............####',
      '#.......u......#####............,.......####qqqqqqqqqqqqqq####.,........####',
      '###..........#######............,...,...####qqqqqqqqqqqqqq####..........####', // 15
      '############################################################################',
    ],
    zona: [
      { x: 60, y: 1, w: 15, h: 15, judul: 'Bukit pasir!', gelombang: [
        [['nasar', 2], ['kalajengking', 1]],
        [['kalajengking', 2], ['nasar', 1]],
      ] },
      { x: 43, y: 1, w: 16, h: 15, judul: 'Pasir isap!', gelombang: [
        [['ularPasir', 2], ['kalajengking', 1]],
        [['nasar', 2], ['ularPasir', 2]],
      ] },
      { x: 18, y: 1, w: 24, h: 15, judul: 'Reruntuhan!', gelombang: [
        [['kalajengking', 2], ['ularPasir', 2]],
        [['nasar', 2], ['kalajengking', 2], ['ularPasir', 1]],
      ] },
      { x: 1, y: 1, w: 14, h: 15, judul: 'Senja bangun!', bos: true, gelombang: [[['senja', 1]]] },
    ],
  },
  {
    nama: 'Rawa Kunang',
    progres: PROGRES_TUGU[6],
    musik: { jelajah: 'rawa', bos: 'bosBeringin' },
    // rawa gelap kehijauan; '#' pohon rawa, '~' genangan keruh; gelap ditembus cahaya pahlawan & kunang-kunang (rawa.js)
    gaya: {
      rumput: ['#5d7a5c', '#577456'], helai: ['#6f8e66', '#48644a'], jalan: ['#8c7b58', '#7e6e4e'],
      pohon: [['#2c4a36', '#3d5f45'], ['#30503a', '#44684a']], pohonLangka: [['#3a4f44', '#556b5a'], 0.15], hutan: '#1b2e24',
      air: '#3f6b66', rawa: true,
    },
    // Perjalanan ke UTARA (PETA_ARUNIKA §3.1, Lv6–7): mulai di bawah, naik berkelok. 1 Tepi rawa → 2 Lumpur (jalur
    // aman ':' berliku) → pondok penelitian rusak (meja: kristal & sketsa, adegan catatan[6]) → 3 Akar hidup →
    // 4 Tugu + Beringin Murung (atas). l = lumpur (memperlambat), f = sarang kunang-kunang (menyala saat didekati).
    gelap: true,
    akar: { zona: [2] },
    peta: [
      '################################################', // 0
      '####.....#.#..#.#....#.....##...........#.##.###',
      '##....~~~....................##..............###',
      '##....~~~...............X.......f............###',
      '##...........................................###',
      '##..............f.............................##', // 5
      '##......................................~~~~.###',
      '###.............##......f.........T.....~~~~..##',
      '##..............##................::..........##',
      '##...#..#..#.##......#.#........##::.........###',
      '#################################KKK############', // 10
      '#################################333############',
      '###.##..#..#...#.##..#.##......#.#::..#.......##',
      '###.................~~............::.........###',
      '##......###.........~~............::....###..###',
      '###...f.###.......................::....###...##', // 15
      '##......###...............~~~~....::.........###',
      '###.....................f.~~~~....::.........###',
      '###............##.................::....f.....##',
      '####..#...#..........#..#.##...###::.....#....##',
      '########...#####.uuu..uu....#.##..::.#~~~~######', // 20
      '######...........u..m...u..f......::..~~~~######',
      '#####.......::::::::::::::::::::::::.......#####',
      '#######..###::......#.####..#..##.##...##.######',
      '###########222##################################',
      '##....#..##.::#...#..##...#....#.##......~~~~###', // 25
      '##.lllllllll::.llll.llllll.llllllfll.l.l.~~~~###',
      '##.lllllllll::llllllll::::::::::::::::::lllll.##',
      '##.......f....................................##',
      '###l.lllllll::::::::::::lll.l:::::::::::lllll###',
      '###~~~~.lllll.l.lllllllll.lll::lllllllllllll.###', // 30
      '###~~~~..#.....##.#.##....#..::.......#....#####',
      '#############################111################',
      '#########...#......#.....#.##::.####..####.##.##',
      '###..~~~~....................::...##.....,....##',
      '###..~~~~.................,..::..............###', // 35
      '###..~~~~...f.........:::::::::...............##',
      '##.............##.....::..............~~~~~...##',
      '##........,....##.....SS..............~~~~~...##',
      '###...................SS............f.~~~~~..###',
      '####..##.#...#....#....#.##...##......#.......##', // 40
      '################################################',
    ],
    zona: [
      { x: 1, y: 33, w: 46, h: 8, judul: 'Rawa gelap!', gelombang: [
        [['katak', 2], ['capung', 1]],
        [['capung', 2], ['katak', 1]],
      ] },
      { x: 1, y: 25, w: 46, h: 7, judul: 'Lumpur!', gelombang: [
        [['katak', 2], ['sulur', 1]],
        [['capung', 2], ['katak', 2]],
      ] },
      { x: 1, y: 12, w: 46, h: 8, judul: 'Akar hidup!', gelombang: [
        [['sulur', 2], ['katak', 1]],
        [['capung', 2], ['sulur', 1], ['katak', 2]],
      ] },
      { x: 1, y: 1, w: 46, h: 9, judul: 'Beringin Murung!', bos: true, gelombang: [[['beringin', 1]]] },
    ],
  },
  {
    nama: 'Puncak Salju',
    progres: PROGRES_TUGU[7],
    musik: { jelajah: 'salju', bos: 'bosHimawan' },
    // lereng bersalju; '#' pinus bersalju, 'i' es licin, 'w' bongkah es (salju.js)
    gaya: {
      rumput: ['#eef3f8', '#e6edf5'], helai: ['#d6e2ee', '#ffffff'], jalan: ['#d2dbe4', '#c2ccd6'],
      pohon: [['#2f6a5a', '#3f8a72']], pohonLangka: [['#3a6f80', '#4f8ea0'], 0.12], hutan: '#cfdce8',
      air: '#7fb2d6', salju: true,
    },
    // Perjalanan ke UTARA, mendaki (PETA_ARUNIKA §3.1, Lv6–7): 1 Lereng bersalju → 2 Danau es (licin, bongkah es) →
    // celah dua tebing dengan sisa tempat pengamatan (meja: sketsa, adegan catatan[7]) → 3 Longsoran (bongkah es =
    // pelindung) → 4 Tugu + Himawan (atas). i = es licin (meluncur), w = bongkah es (padat, menahan tembakan & longsoran).
    longsor: { zona: [2] },
    peta: [
      '################################################', // 0
      '####.#..#.......#.#..####.....#...##.#........##',
      '###.iii...............................iiiii..###',
      '##..iii.........w.......X.......w.....iiiii...##',
      '###.............w...............w.....iiiii...##',
      '##............................................##', // 5
      '###..........................................###',
      '##..........T.......ww.......iii...........#####',
      '##..........::...............iii...........#####',
      '######.#.#..::#..#...##...#......#...###.#.#####',
      '###########KKK##################################', // 10
      '###########333##################################',
      '##..####.###::....#.#...###..#...#.#.#...##.####',
      '##..##......::....w...........................##',
      '###.........::.......ww...........ww.........###',
      '##.....ww...::::::::::::::...................###', // 15
      '##......................::.ww...........ww....##',
      '##............ww........::::::::::::iiii......##',
      '###.......iii...........###....w..::..........##',
      '###..###.#.#..#....#...#####...#..::...##.#...##',
      '###############################u::...u##########', // 20
      '###############################.::m..u##########',
      '###############################.::....##########',
      '###############################.:::...##########',
      '#################################222############',
      '##....##....#..#.#.#.#.#.......##.###.....#.####', // 25
      '##..iiiiiiiiwiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii..##',
      '##..iiiiiiiiiiiiiiiiwwiiiiiiiiiiiwwiiiiiiiii.###',
      '##..iiiiwwiiiiiii..iiiiiiiiiiiiiiiii..iiiiii.###',
      '###.iiiiiiiiiiiiiiiiiiiiiiiwwiiiiiiiiiiiiiii.###',
      '###.iiiiiiiiiiiwwiiiiiiiiiiiii..iiiiiiiwwiii..##', // 30
      '##..iiiiiiiiiiiiiiiiiiiiiwiiii..iiiiiiiiiiii..##',
      '###.##.#.......#.#..#..#..#.#.###.#.###..#....##',
      '##########111###################################',
      '###.#..##.::::::::::::::.#......#.##...#..######',
      '##................##..::......#..............###', // 35
      '##......iiii......##..::......#..........##..###',
      '###.....iiii..........::.................##...##',
      '###...................::::::::::::::::........##',
      '##........................iiii......::.,.....###',
      '###...,.............................SS.......###', // 40
      '###.................................SS........##',
      '##....#.#..##.......#...##........##..##......##',
      '################################################',
    ],
    zona: [
      { x: 1, y: 34, w: 46, h: 9, judul: 'Lereng bersalju!', gelombang: [
        [['serigala', 2], ['manusiaSalju', 1]],
        [['landak', 2], ['serigala', 1]],
      ] },
      { x: 1, y: 25, w: 46, h: 8, judul: 'Es licin!', gelombang: [
        [['serigala', 2], ['landak', 1]],
        [['manusiaSalju', 2], ['serigala', 2]],
      ] },
      { x: 1, y: 12, w: 46, h: 8, judul: 'Longsoran!', gelombang: [
        [['manusiaSalju', 2], ['serigala', 1]],
        [['landak', 2], ['manusiaSalju', 1], ['serigala', 2]],
      ] },
      { x: 1, y: 1, w: 46, h: 9, judul: 'Himawan!', bos: true, gelombang: [[['himawan', 1]]] },
    ],
  },
  {
    nama: 'Benteng Goblin',
    progres: PROGRES_TUGU[8],
    musik: { jelajah: 'benteng', bos: 'bosGoblinator' },
    // benteng batu Raja Goblin; '#' tembok bata berbendera mahkota, lantai batu (benteng.js)
    gaya: {
      rumput: ['#b9ae99', '#b3a892'], helai: ['#a59a84', '#c6bca8'], jalan: ['#9f927b', '#968970'],
      pohon: [['#6e6557', '#857a69']], pohonLangka: [['#6e6557', '#857a69'], 0], hutan: '#4f473d',
      air: '#5c8fa8', benteng: true,
    },
    // Perjalanan ke TIMUR (PETA_ARUNIKA §3.1, Lv8–9): 1 Halaman luar → 2 Lorong jebakan (lajur duri bergantian) →
    // ruang penjagaan (meja di balik jeruji: peta tugu yang dicoret, adegan catatan[8]; tuas membuka pintu besi) →
    // 3 Mesin perang (meriam, jebakan) → 4 Tugu + Goblinator (kanan; tuas v untuk Perisai Uap).
    jebakan: { zona: [1, 2] },
    peta: [
      '############################################################################', // 0
      '#................###########################.............####.............##',
      '#..,.............####################zzzz###.....jj.jj...##..........v.....#',
      '#.....##.........#..jj..jj..jj....###zmzz###.....jj.jj#..##................#',
      '#.............#..#..jj..jj..jj.,..###nnnn###..##.jj.jj...##................#',
      '#........,.......#..jj..jj..jj....#........#.....jj.jj...##..............,.#', // 5
      '#................#..jj..jj..jj....#,.......#.....jj.jj..,##................#',
      '#................1..jj..jj..jj....2........g.............3K................#',
      '#.SS:::::::::::::1..jj..jj..jj....2::::::::g:::::::::::::3K................#',
      '#.SS:::::::::::::1..jj..jj..jj....2::::::::g:::::::::::::3K....T......X....#',
      '#................1..jj..jj..jj....2........g.............3K................#', // 10
      '#.......,......,.#..jj..jj..jj....#........#.,...........##................#',
      '#...,............#..jj..jj..jj....#........#.....jj.jj...##................#',
      '#...........#....#.,jj..jj..jj....#.o....,.#.....jj.jj...##..,.............#',
      '#....#.....##....#..jj..jj..jj....#........#..##.jj.jj...##................#',
      '#................###########################.....jj.jj##.##................#', // 15
      '#.........,......###########################.....jj.jj...##..........v.....#',
      '#................###########################.............####.............##',
      '############################################################################',
    ],
    zona: [
      { x: 1, y: 1, w: 16, h: 17, judul: 'Halaman benteng!', gelombang: [
        [['goblin', 3], ['goblinBom', 1]],
        [['goblinPerisai', 2], ['goblin', 2]],
      ] },
      { x: 18, y: 3, w: 16, h: 12, judul: 'Lorong jebakan!', gelombang: [
        [['goblin', 2], ['goblinBom', 2]],
        [['goblinPerisai', 2], ['goblinBom', 1], ['goblin', 1]],
      ] },
      { x: 44, y: 1, w: 13, h: 17, judul: 'Mesin perang!', gelombang: [
        [['meriam', 2], ['goblin', 2]],
        [['goblinPerisai', 2], ['goblinBom', 2], ['meriam', 1]],
      ] },
      { x: 58, y: 1, w: 17, h: 17, judul: 'Goblinator!', bos: true, gelombang: [[['goblinator', 1]]] },
    ],
  },
  {
    nama: 'Pulau Awan',
    progres: PROGRES_TUGU[9],
    musik: { jelajah: 'awan', bos: 'bosFajar' },
    // gugusan pulau terapung; '~' = lautan awan (padat, tembakan & musuh terbang lewat), '#' pohon pulau (awan.js)
    gaya: {
      rumput: ['#a6dc8c', '#9dd484'], helai: ['#bde9a4', '#86c470'], jalan: ['#dccb9e', '#cfbd8e'],
      pohon: [['#4caf6a', '#6cc784'], ['#3f9e60', '#5fbb78']], pohonLangka: [['#f2a7c8', '#f7c6dc'], 0.15], hutan: '#bfe3f7',
      air: '#cfeafb', awan: true,
    },
    // Perjalanan ke TIMUR (PETA_ARUNIKA §3.1, Lv8–9): 1 Pulau terapung → 2 Jembatan angin (arus '>' ke timur di kedua
    // jembatan, pulau kecil di tengah) → 3 Badai petir (y = tiang penangkal: sambaran di dekatnya
    // tertarik ke tiang) → 4 Tugu + Fajar (pulau terbesar, kanan).
    petir: { zona: [2] },
    peta: [
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 0
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.~~~~~~~~~~~~~~~~~~~#~..~~~~~~~~',
      '~~~~~~~~~.~~~~~~~~~~~~~~~~~~~~~~~~~~~~~..,##....#.~~~~~~~~~~~~~#...#...,.~~~~~',
      '~~~~........~~~~~~~~~~~~~~~~~~~~~~~~~~...........,.~~~~~~~~~~~#,..........~~~~',
      '~~~#..,..,...~~~~~~~~~~....~~~~~~~~~~...............#~~~~~~~~...,..........~~~',
      '~~.,......#...==1>>>>>......>>>>>2=....y.............~~~~~~~.....,..#...,..#~~', // 5
      '~.........#...==1>>>>>......>>>>>2=........#..#...y...~~~~~~..............,.#~',
      '~..............~~~~~~~......~~~~~~~........#,.........~~~~~.........#........~',
      '~......,.......~~~~~~~.......~~~~~.......,............~~~~~..................~',
      '~..SS..........~~~~~~........~~~~~.........#.#,,.......=3K=.................#~',
      '~..SS...,.......~~~~~........~~~~~.............#.,.....=3K.....T........X....~', // 10
      '~#.....#.......~~~~~~.......~~~~~~~...........#........~~~~..................~',
      '~..............~~~~~~~......~~~~~~~...................~~~~~.................#~',
      '~,.......,.....~~~~~~~......~~~~~~~...........#......#~~~~~.................~~',
      '~~.......,....==1>>>>>......>>>>>2==.........#....y...~~~~~~...............,~~',
      '~~~,.........===1>>>>><....>>>>><2==...y.......,.....~~~~~~~~...........#..~~~', // 15
      '~~~~..#...#.~~~~~~~~~~~~~~~~~~~~~~~~~.........,....~~~~~~~~~~~.......,#..#~~~~',
      '~~~~~~~~~.~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~...,.....#~~~~~~~~~~~~~......,..~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#~#~~~~~~~~~~~~~~~~~~~#~..~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 20
    ],
    zona: [
      { x: 1, y: 1, w: 15, h: 18, judul: 'Pulau terapung!', gelombang: [
        [['elangBadai', 2], ['gumpalAwan', 1]],
        [['rohPetir', 1], ['elangBadai', 2], ['gumpalAwan', 1]],
      ] },
      { x: 17, y: 3, w: 16, h: 14, judul: 'Jembatan angin!', gelombang: [
        [['gumpalAwan', 2], ['elangBadai', 1]],
        [['rohPetir', 2], ['gumpalAwan', 1], ['elangBadai', 1]],
      ] },
      { x: 34, y: 1, w: 21, h: 18, judul: 'Badai petir!', gelombang: [
        [['rohPetir', 2], ['elangBadai', 2]],
        [['gumpalAwan', 2], ['rohPetir', 2], ['elangBadai', 1]],
      ] },
      { x: 58, y: 1, w: 19, h: 18, judul: 'Fajar!', bos: true, gelombang: [[['fajar', 1]]] },
    ],
  },
  {
    nama: 'Benteng Kelabu',
    progres: PROGRES_TUGU[10],
    musik: { jelajah: 'kelabu', bos: 'bosPemudar' },
    // benteng kelabu yang runtuh; '#' tembok batu kelabu retak berkabut, lantai batu pucat (kelabu.js)
    gaya: {
      rumput: ['#a9a6ae', '#a3a0a8'], helai: ['#96939c', '#b6b3bb'], jalan: ['#8f8b96', '#87838e'],
      pohon: [['#5d5868', '#736e7e']], pohonLangka: [['#5d5868', '#736e7e'], 0], hutan: '#3d3946',
      air: '#6a6478', kelabu: true,
    },
    // Perjalanan ke BARAT dari istana (PETA_ARUNIKA §3.1: Benteng Kelabu di pusat, barat laut istana):
    // 1 Gerbang benteng → 2 Halaman Kabut → 3 Menara runtuh (a = pusaran Kabut: menarik ke intinya, inti melukai) →
    // 4 arena: Tugu Gerbang (T) + segel Sang Pemudar (X). Tugu kesepuluh TANPA bos penjaga: setelah upgrade terakhir
    // rangkaian jebakan memecahkan segel (jebakanGerbang, kelabu.js), baru Sang Pemudar dilawan.
    // Setelah adegan bos: tangga (e) di bawah arena terbuka → ruang penelitian (d lantai, m meja: adegan catatan[10],
    // O portal: adegan portal[10] lalu level selesai).
    jebakanGerbang: true,
    // titik penjuru fase Jantung Kabut (petak, mengelilingi segel): Utara/Timur/Selatan/Barat, warna aliran Penjaga
    titikPenjuru: [[8, 4, 'himawan'], [12, 8, 'fajar'], [8, 12, 'tirta'], [4, 8, 'senja']],
    peta: [
      '##############################################################################', // 0
      '#.#...............#.##...........##.....#..................#...............#.#',
      '#...................##..###,.....##.....#...##......###....#...###....##...#.#',
      '#....,..............##..###......##...,.#...##.............#...###....##...#.#',
      '#...............T...##..###...a.........#..........a...,...#..........##.....#',
      '#...................##..............##..#.......,..........#......,..........#', // 5
      '#...................K3......#...........2..................1.................#',
      '#...................K3::::::::::::::::::2::::::::::::::::::1:::::::::::::SS:.#',
      '#.......X...........K3::::::::::::::::::2::::::::::::::::::1:::::::::::::SS:.#',
      '#...................K3......#...........2..................1.,...............#',
      '#...................##.............a....#.,...........a....#............,....#', // 10
      '#..,................##.###.a...###......#.....a............#..###............#',
      '#............,......##.###.....###...##.#..##...........##.#..###....####..#.#',
      '#...................##.........###.,.##.#..##....##.....##.#..###..........#.#',
      '#.#...............#.##..................#........##........#...............#.#',
      '################ee############################################################', // 15
      '#dddddddddddddddddd###########################################################',
      '#dOOddddddmddddddddd##########################################################',
      '#dOOdddddddddddddddd##########################################################',
      '#dOOdddddddddddddddd##########################################################',
      '#dOOdddddddddddddddd##########################################################', // 20
      '#ddddddddddddddddddd##########################################################',
      '##dddd#dddddd#dddddd##########################################################',
      '##############################################################################',
    ],
    zona: [
      { x: 60, y: 1, w: 17, h: 14, judul: 'Gerbang benteng!', gelombang: [
        [['hantuKabut', 3], ['bayanganKsatria', 1]],
        [['hantuKabut', 2], ['bayanganPemanah', 2]],
      ] },
      { x: 41, y: 1, w: 18, h: 14, judul: 'Halaman Kabut!', gelombang: [
        [['mataKabut', 2], ['hantuKabut', 2]],
        [['bayanganKsatria', 2], ['bayanganPenyihir', 1], ['hantuKabut', 1]],
      ] },
      { x: 22, y: 1, w: 18, h: 14, judul: 'Menara runtuh!', gelombang: [
        [['hantuKabut', 3], ['mataKabut', 1]],
        [['bayanganKsatria', 1], ['bayanganPemanah', 1], ['bayanganPenyihir', 1], ['bayanganPenyembuh', 1]],
        [['mataKabut', 2], ['hantuKabut', 2]],
      ] },
      { x: 1, y: 1, w: 19, h: 14, judul: 'Sang Pemudar!', bos: true, gelombang: [[['pemudar', 1]]] },
    ],
  },
  {
    nama: 'Dimensi Perbatasan',
    progres: PROGRES_TUGU[11],
    musik: { jelajah: 'perbatasan', bos: 'bosArka' },
    // pecahan lanskap Arunika melayang di dimensi terbuka; '~' = ruang hampa berbintang (padat, tembakan lewat; perbatasan.js)
    gaya: {
      rumput: ['#9fdc86', '#97d47e'], helai: ['#b6eba0', '#7fc46a'], jalan: ['#d8c7a0', '#cbb990'],
      pohon: [['#e0803a', '#f2a54e'], ['#4caf6a', '#6cc784']], pohonLangka: [['#f2a7c8', '#f7c6dc'], 0.2], hutan: '#1c1a3a',
      air: '#2a2752', basah: ['#d8c79a', '#cfbd8e'], perbatasan: true,
    },
    // Tanpa tugu (CERITA Lv11). Perjalanan ke TIMUR menjauhi portal pulang (O, di belakang titik mulai):
    // 1 Pecahan alam (bunga, hutan gugur, pasir pasang & karang; angin) → 2 Arus yang bertabrakan (pasir isap, lumpur, kristal,
    // es; E = jembatan energi yang menyala-padam bergiliran; P = portal pendek ke pulau berikutnya setelah zona beres) →
    // 3 Reruntuhan di langit (Q = titik tiba portal; lajur jebakan duri; a = tarikan energi) → 4 arena Arka (A = alat Arka di timur laut, tidak sejajar Fajar supaya Lendi di alat tidak tertutup, pemilik 21-12-2026;
    // batu u = tempat Lendi bersembunyi/mengendap). Zona bos aktif lewat adegan pertemuan (perbatasan.js), bukan tugu.
    angin: { zona: 0 },
    jebakan: { zona: [2] },
    // empat Penjaga di empat penjuru arena saat fase "Tahan perhatian Arka" (petak): Utara/Timur/Selatan/Barat
    // Utara/Selatan 5 petak dari Arka (bukan 6) supaya Penjaga ukuran penuh muat di layar mendatar (pemilik 19-12-2026)
    titikPenjuru: [[89, 6, 'himawan'], [94, 11, 'fajar'], [89, 16, 'tirta'], [83, 11, 'senja']],
    peta: [
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 0
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~~..................~~~~~~~~.......~~~~~~~~......~~~~~~~~...............~~~~~~~~~~~~~~~~~~~~~~~~~~',
      '~~~...........##.......~~~~~~.........~~~~~~.iiii...~~~~~~....jj.....jj....~~~~~~~~.............~~~~',
      '~~......##..........#...~~~~.qqqq..lll.~~~~..iiiic...~~~~.....jj..u..jj.a...~~~~~~...............~~~',
      '~.......#...,...,....#...~~~.qqqq..lll.EEEE..iiii..c.~~~....u.jj.....jj......~~~~............,....~~', // 5
      '~.....,...........,......~~~.qqqq..lll.EEEE..........~~~......jj.u.u.jj..u...~~~....,...........AA.~',
      '~......,..,......#.......~~~.qqqq......~~~~...c......~~~...,..jj.....jj......~~~........,.......AA.~',
      '~.....................#..~~~...........~~~~.iiiiii...~~~.....,jj.....jj......~~~...................~',
      '~.OO..........,..........1::.....c..c..~~~~.iiiiii...~~~......jj..u..jj....u.~~~...,...............~',
      '~.OO.SS..................1:::::::::::::~~~~.iiiiiiPP.~~~.QQ...jj.....jj......3::...................~', // 10
      '~....SS.........,........1:::::::::::::~~~~.iiiiiiPP.~~~.QQ...jj..a..jj.,....3::.........X.........~',
      '~..........,........,....1::...........~~~~.iiiiii...~~~......jj,....jj......~~~...................~',
      '~......,.....,........,..~~~..lll.qqqq.~~~~.iiiiii...~~~......jj..u..jj......~~~...................~',
      '~........,..r..r.........~~~..lll.qqqq.EEEE....c.....~~~...u..jj.....jj......~~~.....,.............~',
      '~...#...ppppppppppp......~~~..lll.qqqq.EEEE.c........~~~......jj.u.u.jj..u...~~~............,......~', // 15
      '~....#.rpppppppppppr.....~~~..lll.qqqq.~~~~..iiii..c.~~~....u.jj.....jj......~~~..u................~',
      '~~......ppppppppppp#....~~~~..lll......~~~~..iiii....~~~~.....jj..u..jj.....~~~~~.............u...~~',
      '~~~.......p#.p..p......~~~~~~......c..~~~~~~.iiii...~~~~~~....jj.....jj....~~~~~~~....u...u......~~~',
      '~~~~..................~~~~~~~~.......~~~~~~~~......~~~~~~~~...............~~~~~~~~~.............~~~~',
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', // 20
      '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    ],
    zona: [
      { x: 1, y: 2, w: 24, h: 18, judul: 'Pecahan alam!', gelombang: [
        [['goblin', 2], ['jamur', 1], ['camar', 1]],
        [['kepiting', 1], ['lendir', 2], ['goblin', 1]],
      ] },
      { x: 28, y: 2, w: 25, h: 18, judul: 'Arus yang bertabrakan!', portalPendek: true, gelombang: [
        [['kumbang', 2], ['kalajengking', 1], ['capung', 1]],
        [['katak', 2], ['landak', 1], ['ularPasir', 1]],
      ] },
      { x: 56, y: 2, w: 21, h: 18, judul: 'Reruntuhan di langit!', lihatAlat: true, gelombang: [
        [['hantuKabut', 2], ['goblinPerisai', 1], ['mataKabut', 1]],
        [['bayanganKsatria', 1], ['bayanganPenyihir', 1], ['elangBadai', 1], ['goblinBom', 1]],
      ] },
      { x: 80, y: 3, w: 19, h: 17, judul: 'Arka!', bos: true, gelombang: [[['arka', 1]]] },
    ],
  },
];
