'use strict';
// =====================================================================
// data-cerita.js — NASKAH adegan dialog. Boleh diubah tanpa menyentuh kode.
//
// Tiap baris: { siapa, wajah, teks, jikaAda, aksi, latar }
//   siapa   : 'kisah' (narator, tanpa potret) | 'ratu' | 'lendi' | 'golem' | 'raja' | 'tirta' | 'cermin' | 'senja' | 'beringin' | 'himawan' | 'fajar' |
//             'pemudar' | 'arka'
//             (tokoh baru: tambah potretnya di TOKOH, cerita.js)
//   wajah   : biasa | senang | kaget | marah | malu | sedih | bingung | cemberut   (boleh dikosongkan = biasa)
//   jikaAda : (opsional) baris hanya muncul bila peran itu ada di tim: 'ksatria' | 'pemanah' | 'penyihir' | 'penyembuh'
//   aksi    : (opsional) kejadian di dunia saat baris ini mulai: 'lendiMuncul' | 'kabur' (bos penjahat lari) |
//             'lendiCelah' / 'lendiSketsa' (Lendi mengambil kertas dari celah / balik cermin) | 'sosokCermin' |
//             'lendiCatatan' (Lendi melompat ke depan bos yang dimurnikan sambil mengangkat catatan) |
//             'lendiKristal' / 'lendiSimpan' (Lendi memungut kristal di pondok rawa / memasukkannya ke tas) |
//             'lendiBeku' / 'lendiAmbilSketsa' / 'lendiSimpanSketsa' (Puncak Salju: membeku, memungut & menyimpan sketsa) |
//             'lendiJeruji' / 'lendiSimpanPeta' (Benteng Goblin: menyelip lewat jeruji mengambil peta, menyimpannya) |
//             'mesinPamer' (Goblinator mengangkat lengan) | 'rajaKeluar' (Raja merangkak keluar dari reruntuhan mesin) |
//             Benteng Kelabu (kelabu.js): 'segelPecah' | 'tuguRedup' | 'arkaMuncul' | 'serapPemudar' | 'pemudarLenyap' | 'arkaPergi' | 'lendiBongkar'
//   tanpaBadan: (opsional) kamera tidak menuju badan pembicara (mis. Raja berteriak dari kejauhan)
//   latar   : (opsional) ganti latar untuk baris ini: 'hikayat' | 'istana' | 'arsip' | 'peta' | 'tangan' | 'catatan' | 'kristal' | 'aliran' | 'retakan' | 'petaGoblin' | 'petaBanding' | 'montase' | 'dunia'
//   peta    : (opsional, latar peta, Lv10) aliran energi tugu: 'nyala' | 'redup' | 'bertahan' | 'pulih' (peta.js gambarAliranPeta)
//   ilustrasi: (opsional, latar hikayat) gambar tinta: 'penjaga' | 'patung' | 'kabut' (hikayat.js)
//   gerbang : (opsional, latar istana) 'buka' | 'menutup'; tanpa itu Gerbang tampil tertutup
// Pahlawan tidak berbicara (pemain = pahlawan). Usahakan ±6–8 baris per adegan.
// Kosakata dialog mengikuti CERITA.md §1.2: tugu, segel, Tanda, Kabut, Gerbang, portal, kristal, alat, Hampa.
//
// Kapan diputar:
//   prolog      : memulai Level 1 dari menu
//   peta[n]     : peta perjalanan sebelum Level n (n ≥ 2), setelah menekan LANJUT
//   tugu[n]     : saat semua berkumpul di tugu Level n, sebelum Tanda bangkit & upgrade (sekali)
//   bangun[n]   : setelah tugu menyala dan bos bangun, sebelum bertarung (sekali; bos sudah terlihat)
//   catatan[n]  : di tengah level, saat tim mendekati meja penelitian (petak 'm', gua.js; Lv4 gua, Lv6 pondok rawa, Lv7 tempat pengamatan, Lv8 sel berjeruji) dan tak ada zona aktif
//   bos[n]      : setelah bos Level n kalah, sebelum ringkasan
//   menang[n], jebakan[n], portal[n] : khusus Level 10 (jebakan Gerbang), lihat komentar di bagian itu
//   singgah[n]  : setelah bos[n] bila Level n menutup satu penjuru (3/5/7/9): pulang ke istana (keIstana = rute peta
//                 ke istana), Kirana hadir fisik. Perjalanan ke level berikutnya lalu berangkat dari istana.
// Adegan dilewati otomatis bila tidak ada pemain manusia (semua bot).
// musik: (opsional) lagu selama adegan; '@bos' = lagu bos level ini. Bawaan: 'tenang'.
// Di dunia, kamera menuju badan pembicara; di lapangan Ratu tampil sebagai proyeksi. Ia hadir fisik di istana
// (prolog, persinggahan, ending).
// =====================================================================

const CERITA = {
  prolog: { latar: 'hikayat', baris: [
    { siapa: 'kisah', ilustrasi: 'penjaga', teks: 'Dua ratus tahun lalu, Sang Pemudar merasuki empat Penjaga Agung. Pelindung Arunika berubah menjadi bencana.' },
    { siapa: 'kisah', ilustrasi: 'patung', teks: 'Legenda menjadi kenyataan. Empat pahlawan dari dunia lain datang lewat Gerbang, membebaskan para Penjaga, dan menyegel Sang Pemudar dengan kekuatan sepuluh tugu.' },
    { siapa: 'kisah', ilustrasi: 'kabut', teks: 'Kini, Kabut Kelabu kembali.' },
    { siapa: 'ratu', wajah: 'kaget', latar: 'istana', gerbang: 'buka', teks: 'Berhasil?! Gerbangnya terbuka! Ah… selamat datang di Arunika! Aku Ratu Kirana.' },
    { siapa: 'ratu', wajah: 'malu', latar: 'istana', gerbang: 'menutup', teks: 'Maaf memanggil kalian mendadak. Tadinya mantraku mau kuucapkan dengan lebih… megah.' },
    { siapa: 'ratu', wajah: 'sedih', latar: 'tangan', teks: 'Empat Penjaga kami kembali mengamuk. Hanya pemilik Tanda Penjuru, tanda bercahaya di tangan kalian itu, yang bisa memurnikan tugu.' },
    { siapa: 'ratu', wajah: 'biasa', latar: 'peta', teks: 'Pulihkan sepuluh tugu dan bebaskan para Penjaga. Setiap tugu akan membangkitkan bagian dari Tanda kalian.' },
    { siapa: 'ratu', wajah: 'senang', latar: 'peta', teks: 'Setelah negeri ini aman, aku akan membuka jalan pulang kalian. Kita mulai dari Lembah Bunga, yang terdekat.' },
    { siapa: 'ratu', wajah: 'biasa', latar: 'istana', teks: 'Aku tidak bisa meninggalkan istana, tapi aku akan menemani kalian lewat proyeksi.' },
    { siapa: 'ratu', wajah: 'kaget', latar: 'istana', teks: 'Oh, satu lagi! Kalian hanya kuat selama bersama. Jangan berpencar, ya!' },
  ] },

  peta: {
    2: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Tugu pertama menyala! Lihat, cahayanya sudah tampak di peta.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Dua tugu di Selatan dijaga Tirta. Kita mulai dari Hutan Gugur.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Daun merah, kuning, jingga… seperti permen! Tapi katanya banyak tawon.' },
      { siapa: 'ratu', wajah: 'bingung', teks: 'Kamu takut tawon, Lendi?' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Kalau menempel di badanku, mereka susah lepas. Itu masalah untuk kami berdua.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Hati-hati juga dengan angin di lorong hutan. Berlindunglah di balik pohon.' },
    ] },
    3: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Dua tugu menyala! Berikutnya Pantai Karang, di ujung selatan Arunika.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Di sana tinggal Tirta, si Penyu Karang. Ia menjaga lautan sejak zaman kuno. Jika ia dirasuki, kota di daratan pun bisa tenggelam.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Lebih besar dari Golem?' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Jauh lebih besar.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Awas air pasang. Pasir basah bisa tergenang dalam sekejap. Tunggu surut sebelum menyeberang.' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Aku bisa mengapung. Tapi aku tidak bisa memilih mau ke mana.' },
    ] },
    4: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Sekarang ke Barat. Tugu pertamanya ada di Gua Kristal.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Gua penuh kristal? Aku bisa melihat wajahku seratus kali!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Kristal di sana memantulkan panah dan sihir. Pakai pantulannya, tapi awas tembakan musuh yang ikut memantul.' },
    ] },
    5: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Empat tugu menyala! Tugu kedua di Barat ada di Gurun Emas. Di sana tinggal Senja, si Sfinks Pasir.' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Aku mulai merasa seperti lendir panggang.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Pasir yang berputar itu pasir isap, langkah kalian akan melambat. Berlindunglah saat badai datang. Tugu berikutnya tidak jauh lagi.' },
    ] },
    6: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Lima tugu menyala. Tugu pertama di Utara ada di Rawa Kunang.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Kunang? Seperti kunang-kunang yang berkedip-kedip itu?' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Dulu rawa itu terang oleh kunang-kunang. Sekarang Kabut membuatnya gelap. Dekati kunang-kunang agar mereka menyala lagi, dan hati-hati dengan lumpurnya.' },
    ] },
    7: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Himawan menjaga Utara. Jika kita bisa membebaskannya, mungkin ia ingat lebih banyak tentang penelitian Arka.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Baik. Aku sudah siap menghadapi apa pun!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Jalan ke puncak licin dan salju bisa longsor dari tebing. Berlindunglah di balik bongkah es.' },
    ] },
    8: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tujuh tugu menyala. Tugu pertama di Timur ada di Benteng Goblin.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Bentengnya penuh jebakan. Duri mencuat bergantian, jadi pindahlah ke lajur yang tidak menyala. Cari tuas untuk membuka pintunya.' },
    ] },
    // Lv9: dua baris tengah = NASKAH "Negeri di atas awan" (di naskah diucapkan saat tiba, dipindah ke adegan peta)
    9: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Delapan tugu menyala. Tugu kedua di Timur ada di Pulau Awan, tempat Fajar si Rajawali Badai.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Kalau aku jatuh, apakah aku akan terus jatuh sampai ke pantai?' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Sebaiknya kita tidak mencari tahu.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Arus angin di jembatan mendorong kalian. Saat badai petir, berlindunglah di dekat tiang penangkal.' },
    ] },
    // Lv10: NASKAH "Menuju jantung bencana"
    10: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Di benteng ini ada tugu terakhir. Pulihkan tugu itu, lalu kita hentikan Sang Pemudar untuk selamanya.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Sembilan tugu, empat Penjaga… aku mulai percaya kita benar-benar bisa menang.' },
    ] },
    // Lv11: hanya setelah Lv10 tamat (peta menyorot retakan di bawah Benteng Kelabu + inset nama tempat). Usulan Claude:
    // NASKAH tidak memberi dialog peta untuk Lv11.
    11: { latar: 'peta', baris: [
      { siapa: 'lendi', wajah: 'bingung', teks: 'Portal di bawah benteng itu… Arka pasti sudah jauh di seberang sana.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Kristal? Ada. Tas? Ada. Keberanian? …Sedikit. Ayo!' },
    ] },
  },

  // Di tengah level: meja penelitian tua (Lv4). Lendi menyusup ke celah sempit mengambil catatan.
  catatan: {
    4: { baris: [
      { siapa: 'lendi', wajah: 'kaget', aksi: 'lendiCelah', teks: 'Ada kertas terselip di celah itu! Biar aku yang ambil.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Barang berhasil diselamatkan! Ada bonus untuk pembawa barang?' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'catatan', teks: 'Ini catatan peneliti kerajaan. Lihat, jalur energi menghubungkan semua tugu.' },
      { siapa: 'ratu', wajah: 'sedih', latar: 'catatan', teks: 'Kalau benar, Kabut bisa menyebar lewat jalur itu. Aku akan mempelajarinya.' },
    ] },
    // Lv6: pondok penelitian rusak. Lendi memungut kristal kecil dari dudukan logam (NASKAH "Cahaya di tengah rawa").
    6: { baris: [
      { siapa: 'lendi', wajah: 'kaget', aksi: 'lendiKristal', teks: 'Ini permata? Boleh aku simpan?' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'kristal', teks: 'Tunggu. Bentuknya sama dengan lekukan di gambar itu. Sepertinya bagian dari sebuah alat.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Jadi bukan permata?' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'kristal', teks: 'Belum tentu. Simpan baik-baik. Benda ini mungkin berguna.' },
      { siapa: 'ratu', wajah: 'biasa', aksi: 'lendiSimpan', teks: 'Catatan Arka juga menunjukkan arah aliran tugu. Aku akan membandingkannya dengan kondisi sekarang.' },
    ] },
    // Lv7: sisa tempat pengamatan di celah dua tebing. Lendi membeku sesaat, lalu memungut sketsa (NASKAH "Mendaki puncak").
    7: { baris: [
      { siapa: 'lendi', wajah: 'kaget', aksi: 'lendiBeku', teks: 'Koreksi! Aku belum siap menghadapi dingin!' },
      { siapa: 'lendi', wajah: 'bingung', aksi: 'lendiAmbilSketsa', teks: 'Eh, ada kertas di sini. Gambarnya ada retakannya.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'retakan', aksi: 'lendiSimpanSketsa', teks: 'Aliran energi yang menyeberangi sebuah retakan… Simpan sketsa itu bersama kristalnya, Lendi.' },
    ] },
    // Lv8: ruang penjagaan Benteng Goblin. Peta di meja dalam sel berjeruji; Lendi menyelip mengambilnya (NASKAH "Sambutan kerajaan").
    8: { baris: [
      { siapa: 'lendi', wajah: 'senang', teks: 'Aku ingat mahkota itu. Kita akan bertemu si kapak kecil lagi!' },
      { siapa: 'raja', wajah: 'marah', tanpaBadan: true, teks: 'AKU MENDENGARNYA!' },
      { siapa: 'lendi', wajah: 'kaget', aksi: 'lendiJeruji', teks: 'Ada peta di balik jeruji itu! Biar aku yang menyelip.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'petaGoblin', teks: 'Peta itu dibuat oleh seseorang yang memahami semua tugu. Simpan, Lendi.' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'lendiSimpanPeta', teks: 'Siap! Tas semakin berat, jasa semakin besar!' },
    ] },
    // Lv10: ruang penelitian di bawah benteng (setelah bos[10], meja terbuka). NASKAH "Ruang penelitian di bawah benteng".
    10: { baris: [
      { siapa: 'ratu', wajah: 'biasa', latar: 'kristal', aksi: 'lendiBongkar', teks: 'Lendi, keluarkan kristal yang kita temukan di rawa.' },
      // usul 19-12-2026 (pemilik: Ratu tahu soal alat harus berdasar): arsip kerajaan + catatan Arka, alatnya digambar di kertas
      { siapa: 'ratu', wajah: 'biasa', latar: 'rancangAlat', teks: 'Arsip kerajaan dan catatan Arka yang kita kumpulkan menggambarkan alat ini. Arka membangunnya di seberang portal itu.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'rancangAlat', teks: 'Lihat lekukan ini. Bentuknya sama dengan kristal itu: inilah pengamannya. Dengan kristal ini, kita bisa memutus hubungan alat itu dengan Hampa.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Tinggal pasang saja? Kenapa kita tidak melakukannya tadi?' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Alatnya ada di seberang portal, dan dilindungi sihirnya. Kalahkan Arka dulu, lalu pasang kristal ini pada alatnya.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Begitu aliran Hampa terputus, ia tidak bisa mengambil kekuatan baru dari sana. Setelah itu, segera kembali ke portal ini.' },
    ] },
  },

  tugu: {
    1: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Itu tugunya! Berdirilah bersama. Biarkan Tanda kalian menerima kekuatannya.' },
      { siapa: 'ratu', wajah: 'bingung', teks: 'Hmm, siapa yang tidur di sana? Besar sekali… dan berlumut.' },
    ] },
    2: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'kaget', teks: 'Lihat tali dan bekas kapak di tugu ini. Tugu ini tidak sekadar retak. Ada yang mencoba merobohkannya!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Eh, eh! Ada yang tidur di atas peti… pakai mahkota!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu dulu. Berdiri bersama, biarkan Tanda kalian bangkit.' },
    ] },
    3: { musik: 'tugu', baris: [
      { siapa: 'lendi', wajah: 'kaget', teks: 'Pulau di sana itu… bernapas?' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Itu bukan pulau, Lendi. Itu cangkangnya. Tirta sedang tidur… diselimuti Kabut.' },
    ] },
    4: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu pertama di Barat. Berdiri bersama, biarkan Tanda kalian bangkit.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Cermin besar di sana itu… kenapa bayanganku tidak ikut bergerak?' },
    ] },
    5: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu kedua di Barat. Berdiri bersama, biarkan Tanda kalian bangkit.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Patung kucing besar di reruntuhan itu… barusan ekornya bergerak, kan?' },
    ] },
    6: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu pertama di Utara. Berdiri bersama, biarkan Tanda kalian bangkit.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Pohon besar itu gelap sekali. Kunang-kunangnya ke mana semua?' },
    ] },
    7: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu kedua di Utara. Berdiri bersama, biarkan Tanda kalian bangkit.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Ada yang bergerak di balik kabut putih itu… besar sekali!' },
    ] },
    8: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu pertama di Timur. Berdiri bersama, biarkan Tanda kalian bangkit.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Tumpukan besi di sana itu… barusan mendengkur!' },
    ] },
    9: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu kedua di Timur. Berdiri bersama, biarkan Tanda kalian bangkit.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Bayangan besar barusan melintas di atas kita… burung apa sebesar itu?' },
    ] },
    // Lv10: NASKAH "Tugu kesepuluh" (peta: kesepuluh tugu hidup)
    10: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'senang', latar: 'peta', peta: 'nyala', teks: 'Kesepuluh tugu telah pulih! Inilah seluruh kekuatan yang dapat dibangkitkan oleh Tanda Penjuru.' },
    ] },
  },

  bangun: {
    1: { musik: '@bos', baris: [
      { siapa: 'golem', wajah: 'marah', teks: 'GRRR… PERGI… DARI… LEMBAHKU…' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Golem Lumut! Dia biasanya menjaga lembah ini. Kabut masih menguasainya.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Jangan khawatir menyakitinya. Kalahkan dia, dan Kabut akan terlepas darinya.' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Penyembuh, jaga teman-temanmu! Pukulannya berat!', jikaAda: 'penyembuh' },
    ] },
    2: { musik: '@bos', baris: [
      { siapa: 'raja', wajah: 'senang', teks: 'HAH! Akulah Raja Goblin, penguasa Hutan Gugur, calon penguasa seluruh Arunika, pemilik kapak terbesar, dan—' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Kapaknya kecil, kok.' },
      { siapa: 'raja', wajah: 'marah', teks: 'JANGAN POTONG PIDATOKU! Utusan berjubah dari Sang Pemudar sendiri yang berjanji: hutan ini milikku kalau aku memadamkan tugu!' },
      { siapa: 'ratu', wajah: 'marah', teks: 'Kamu sengaja membantu Sang Pemudar?!' },
      { siapa: 'raja', wajah: 'senang', teks: 'Tentu! Aku akan jadi kaya! Pasukan, SERBU!' },
    ] },
    3: { musik: '@bos', baris: [
      { siapa: 'tirta', wajah: 'marah', teks: 'Siii… apaaa… yang… menggaaanggu… tidurku…' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Bicaranya pelan sekali.' },
      { siapa: 'tirta', wajah: 'marah', teks: 'Pantai… ini… milik… Kabut… sekaraaang…' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Tirta, ini aku, Kirana! Cucu dari cucu dari… ah, sudahlah. Kabut masih ada dalam tubuhnya.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Ombaknya menyapu satu jalur lurus, menyingkirlah ke samping! Bila ia masuk cangkang, kalahkan anak-anak kepitingnya.' },
    ] },
    4: { musik: '@bos', baris: [
      { siapa: 'cermin', wajah: 'marah', aksi: 'sosokCermin', teks: 'Pahlawan… datang lagi. Mari lihat seberapa kuat kalian.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Tadi ada orang di dalam sana! Dan itu bukan aku!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Saat cermin memanggil bayangan, ia tidak bisa dilukai. Kalahkan bayangannya dulu!' },
    ] },
    5: { musik: '@bos', baris: [
      { siapa: 'senja', wajah: 'marah', teks: 'Jawab teka-tekiku. Apa yang memiliki empat kaki pada pagi hari, dua pada siang hari, dan tiga pada sore hari?' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Aku tahu! Golem habis jatuh dari tangga!' },
      { siapa: 'senja', wajah: 'marah', teks: 'SALAH! SEMUA JAWABAN SALAH!' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Bahkan teka-tekinya sudah kacau. Bersiaplah!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Saat Senja memanggil badai, ia tidak bisa dilukai. Berlindunglah di balik pilar!' },
    ] },
    6: { musik: '@bos', baris: [
      { siapa: 'beringin', wajah: 'marah', teks: 'Pergi… semua cahaya harus padam…' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Pohon bisa bicara juga? Aku kira cuma aku yang aneh.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Saat ia memadamkan cahaya, ia tidak bisa dilukai. Nyalakan lagi kunang-kunang di sekitar kalian!' },
    ] },
    7: { musik: '@bos', baris: [
      { siapa: 'himawan', wajah: 'marah', teks: 'Kalian… tidak boleh mencapai puncak ini!' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Himawan! Kami datang untuk membebaskanmu!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Saat badai salju datang, ia tidak bisa dilukai. Hancurkan kristal badainya!' },
    ] },
    8: { musik: '@bos', baris: [
      { siapa: 'raja', wajah: 'senang', aksi: 'mesinPamer', teks: 'KUBILANG AKU AKAN KEMBALI! Perkenalkan… GOBLINATOR!' },
      { siapa: 'lendi', wajah: 'biasa', teks: 'Kapakmu memang lebih besar sekarang.' },
      { siapa: 'raja', wajah: 'senang', teks: 'AKHIRNYA KAU MENGAKUINYA!' },
      { siapa: 'raja', wajah: 'marah', teks: 'Setelah kalian kalah, seluruh Arunika akan menjadi milikku!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Saat mesin itu diselimuti uap, ia tidak bisa dilukai. Tarik kedua tuas di tepi arena!' },
    ] },
    9: { musik: '@bos', baris: [
      { siapa: 'fajar', wajah: 'marah', teks: 'Tidak seorang pun boleh melewati langit ini!' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Penjaga terakhir… bebaskan dia, lalu kita bisa menuju pusat Arunika!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Saat Fajar melambung ke dalam badai, ia tidak bisa dilukai. Berkumpullah di mata badai dan bertahan bersama!' },
    ] },
  },

  bos: {
    1: { baris: [
      { siapa: 'golem', wajah: 'malu', teks: 'Maaf… tadi aku memukul kalian. Kepalaku tadi… berkabut.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Psst! Golem! Angkat tanganmu! Aku masih di bawah sini!', aksi: 'lendiMuncul' },
      { siapa: 'golem', wajah: 'kaget', teks: 'Lendi? Maaf, maaf!' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Kamu hampir membuatku jadi selai!' },
      { siapa: 'golem', wajah: 'malu', teks: 'Dan penyihir kalian membakar alisku.', jikaAda: 'penyihir' },
      { siapa: 'lendi', wajah: 'bingung', teks: '…Kamu tidak punya alis.', jikaAda: 'penyihir' },
      { siapa: 'ratu', wajah: 'bingung', teks: 'Lendir yang bisa berbicara?' },
      { siapa: 'golem', wajah: 'senang', teks: 'Sejak sering bermain dekat tugu, dia tidak pernah berhenti bicara.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Tunggu! Tanda itu… kalian pahlawan dari legenda?! Aku hafal semua kisahnya! Boleh aku ikut? Aku ingin punya patung seperti mereka!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Kamu bisa bertarung?' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Tidak. Tapi aku bisa membawa barang! Lihat tasku!' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Baiklah. Jaga perlengkapan mereka, ya.' },
      { siapa: 'golem', wajah: 'senang', teks: 'Hati-hati, Lendi. Aku akan menjaga lembah.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Tunggu aku pulang sebagai pahlawan terkenal!' },
    ] },
    2: { baris: [
      { siapa: 'raja', wajah: 'kaget', teks: 'Tidak mungkin! Aku kalah oleh… oleh rombongan aneh ini?!' },
      { siapa: 'raja', wajah: 'marah', teks: 'Awas kalian! Aku akan kembali! Dengan kapak yang LEBIH BESAR!' },
      { siapa: 'raja', wajah: 'kaget', teks: 'Mundur! MUNDUR!', aksi: 'kabur' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Dia lari meninggalkan mahkotanya… eh, tidak jadi, dia balik mengambilnya. Raja yang aneh.' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Pemanah, tadi panahmu hampir mengenai aku.', jikaAda: 'pemanah' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Sang Pemudar belum sepenuhnya bebas, tetapi sudah punya kaki tangan.' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Tapi tugu kedua menyala! Kita harus segera menemui Tirta di Pantai Karang.' },
    ] },
    3: { baris: [
      { siapa: 'tirta', wajah: 'malu', teks: 'Ooh… kepalaku… terang lagi…' },
      { siapa: 'tirta', wajah: 'bingung', teks: 'Apakah… sudah waktunya… makan siang?' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Tirta! Kabut sudah lepas darimu. Mereka pahlawan yang dipanggil melalui Gerbang.' },
      { siapa: 'tirta', wajah: 'senang', teks: 'Pahlawan Gerbang… aku ingat. Dahulu ada empat. Mereka membebaskan kami… seperti kalian sekarang.' },
      { siapa: 'tirta', wajah: 'biasa', teks: 'Lalu kami berempat mengepung Sang Pemudar dari empat penjuru… sementara mereka bertarung di tengah. Begitulah… ia dikurung.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Aku tahu! Lalu mereka semua pulang dan punya patung!' },
      { siapa: 'tirta', wajah: 'biasa', teks: 'Tiga dari mereka pulang. Yang satu lagi, pahlawan penyihir… memilih tinggal. Dia sangat menyukai negeri ini.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Berarti aku juga bisa tinggal setelah punya patung!' },
      { siapa: 'tirta', wajah: 'malu', teks: 'Terima kasih… sudah… memijat… punggungku… yang pegal…', jikaAda: 'penyembuh' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Tirta, kamu tidak ikut? Berapa lama kamu berjalan sampai ke Barat?' },
      { siapa: 'tirta', wajah: 'biasa', teks: 'Kami para Penjaga… bisa berpindah melalui tugu. Tapi hanya jika… seluruh tugu telah pulih.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Oh! Pantas saja kamu tidak pernah terburu-buru.' },
      { siapa: 'tirta', wajah: 'senang', teks: 'Pergilah ke Barat. Aku akan menjaga… dua tugu Selatan.' },
    ] },
    4: { baris: [
      { siapa: 'ratu', wajah: 'sedih', teks: 'Sang Pemudar mulai bisa menjangkau penjuru lain. Kita harus memulihkan semua tugu sebelum segelnya benar-benar lepas.' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'lendiSketsa', teks: 'Catatan lagi? Pahlawan ternyata banyak membaca.' },
    ] },
    5: { baris: [
      { siapa: 'senja', wajah: 'senang', teks: 'Terima kasih, para pemilik Tanda. Apa yang kalian bawa itu?' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'lendiCatatan', teks: 'Ini! Catatan dari Gua Kristal. Aku yang membawanya!' },
      { siapa: 'senja', wajah: 'biasa', latar: 'catatan', teks: 'Aku mengenal tulisan ini. Milik Arka, Penyihir dari empat pahlawan dahulu.' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Jadi peneliti yang kami cari adalah pahlawan yang memilih tinggal?' },
      { siapa: 'senja', wajah: 'senang', teks: 'Benar. Ia membantu kami memperbaiki tugu selepas perang. Arunika banyak berutang kepadanya.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Kalau catatan ini masih tersimpan, mungkin ada cara menghentikan Kabut tanpa mengulang bencana pertama. Aku akan mencari arsip lainnya.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Pahlawan, penyihir, peneliti… patungnya pasti besar sekali.' },
    ] },
    6: { baris: [
      { siapa: 'beringin', wajah: 'senang', teks: 'Hangat… sudah lama aku tidak melihat cahaya seperti ini.' },
      { siapa: 'ratu', wajah: 'kaget', latar: 'aliran', teks: 'Aku menemukan sesuatu. Arah aliran energi tidak cocok dengan catatan lama. Seseorang sengaja mengubahnya agar Kabut menyebar kembali.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Jadi tugu-tugu itu bukan rusak sendiri?' },
      { siapa: 'ratu', wajah: 'marah', teks: 'Bukan. Kita harus menemukan siapa yang mengubahnya.' },
    ] },
    7: { baris: [
      { siapa: 'himawan', wajah: 'senang', teks: 'Aku mengenali cahaya Tanda itu. Sudah lama sekali sejak pahlawan terakhir mengunjungiku.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Apakah Arka pernah datang ke sini?' },
      { siapa: 'himawan', wajah: 'biasa', teks: 'Ya. Ia ingin mengetahui mengapa kami dapat hidup begitu lama. Ia juga meneliti celah antara dunia kita dan dunia lain.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Lalu ke mana ia pergi?' },
      { siapa: 'himawan', wajah: 'sedih', teks: 'Ia berangkat untuk melanjutkan penelitiannya. Setelah itu, aku tidak pernah melihatnya lagi.' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Seandainya catatan terakhirnya masih ada…' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Kita cari saja! Kita sudah jauh-jauh naik gunung, masa berhenti sekarang?' },
      { siapa: 'himawan', wajah: 'senang', teks: 'Aku akan menjaga tugu-tugu Utara. Teruskan perjalanan kalian.' },
    ] },
    8: { baris: [
      { siapa: 'raja', wajah: 'kaget', aksi: 'rajaKeluar', teks: 'Ini semua gara-gara penyihir itu! Katanya mesin ini tidak akan bisa dikalahkan!' },
      { siapa: 'ratu', wajah: 'bingung', teks: 'Penyihir? Bukankah kamu bekerja untuk Sang Pemudar?' },
      { siapa: 'raja', wajah: 'marah', teks: 'Iya! Utusannya yang selalu datang, si penyihir berjubah. Dia yang menunjukkan cara merusak tugu. Katanya aku akan mendapat kerajaan!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Kamu pernah bertemu Sang Pemudar sendiri?' },
      { siapa: 'raja', wajah: 'malu', teks: 'Er… belum. Tapi utusannya bilang Sang Pemudar sangat terkesan padaku!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Siapa utusan itu?' },
      { siapa: 'raja', wajah: 'marah', teks: 'Mana aku tahu! Dia selalu menutupi wajahnya. Kalau bertemu dia lagi, sampaikan aku minta ganti rugi!' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'kabur', teks: 'Kapak besar, mesin besar, kekalahan besar.' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Seseorang membantu Sang Pemudar dari luar segel. Peta tadi mungkin menunjukkan bagaimana ia melakukannya.' },
    ] },
    // Lv9: NASKAH "Petunjuk menuju pusat"; "jaringan" → "tugu" (CERITA.md §1.2)
    9: { baris: [
      { siapa: 'fajar', wajah: 'senang', teks: 'Empat penjuru kembali bebas. Terakhir kali kami berempat bebas bersamaan adalah saat mengepung Sang Pemudar dahulu. Tetapi tugu-tugu kita belum sepenuhnya aman.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'petaBanding', teks: 'Kami menemukan peta yang dipakai goblin. Arahnya cocok dengan catatan penelitian Arka.' },
      { siapa: 'fajar', wajah: 'biasa', teks: 'Hanya sedikit orang yang memahami semua tugu sedalam ini. Dahulu Arka mempelajarinya selama bertahun-tahun.' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Apakah mungkin… ia masih hidup?' },
      { siapa: 'fajar', wajah: 'biasa', teks: 'Aku tidak tahu. Namun, ia pernah menyebut ruang penelitian di bawah benteng itu.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Semoga kita menemukannya. Kita sudah membawa banyak sekali barang miliknya.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'peta', teks: 'Kita lihat nanti. Sekarang, pulihkan tugu terakhir dan kalahkan Sang Pemudar.' },
      { siapa: 'fajar', wajah: 'senang', teks: 'Kami akan menjaga tugu-tugu kami. Pergilah. Kami tidak akan membiarkan Arunika jatuh lagi.' },
    ] },
    // Lv10: NASKAH "Kemenangan yang dirampas", dipecah (kelabu.js adeganArkaLv10): bos[10] (Kabut surut di peta) → sinema
    // ARKA_DATANG → arkaDatang[10] → sinema ARKA_PERGI → arkaPergi[10]. Sesudahnya tangga terbuka, level selesai di portal.
    10: { baris: [
      { siapa: 'ratu', wajah: 'senang', latar: 'peta', peta: 'pulih', teks: 'Kabut berhenti! Semua tugu kembali normal!' },
    ] },
    // Lv11: NASKAH "Seolah Arka menang" + "Sepertinya dunia akan kiamat". Sesudahnya fase Tahan (perbatasan.js mulaiTahan).
    // Lv11: NASKAH "Seolah Arka menang". Sesudahnya sinema LEDAKAN_HAMPA (pahlawan terlempar & tumbang, perbatasan.js), lalu
    // CERITA.perbatasan.hampa (Arka kehilangan akal, Penjaga datang), lalu fase segel (mulaiTahan).
    11: { baris: [
      { siapa: 'lendi', wajah: 'bingung', teks: 'Kita… menang?' },
      { siapa: 'arka', wajah: 'marah', aksi: 'sunyi', teks: 'Tidak. Dua ratus tahun… aku tidak akan kehilangan semuanya sekarang.' },
      // usulan Claude: aba-aba sebelum ledakan Hampa
      { siapa: 'arka', wajah: 'marah', teks: 'Kalau tubuh ini terlalu lemah… biar Hampa yang menjadi kekuatanku!' },
    ] },
  },

  // Lv10: sesudah sinema ARKA_DATANG (Arka sudah terlihat & disorot)
  arkaDatang: {
    10: { baris: [
      { siapa: 'ratu', wajah: 'kaget', teks: 'Tanda itu… tidak mungkin. Arka?' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Pahlawan dari cerita?! Kau masih hidup?!' },
      { siapa: 'arka', wajah: 'senang', teks: 'Rupanya kalian menemukan catatan-catatanku. Bagus. Berarti aku tidak meninggalkannya dengan sia-sia.' },
      { siapa: 'pemudar', wajah: 'marah', teks: 'Akhirnya kau datang. Pulihkan kekuatanku! Kita akan menaklukkan negeri ini!' },
      { siapa: 'pemudar', wajah: 'kaget', aksi: 'serapPemudar', teks: 'Apa yang kau lakukan?! Kita punya perjanjian!' },
      { siapa: 'arka', wajah: 'biasa', aksi: 'pemudarLenyap', teks: 'Kau telah mengajariku semua yang kubutuhkan. Sekarang kekuatanmu juga akan menjadi milikku.' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Jadi kaulah yang merusak segel…' },
      { siapa: 'arka', wajah: 'biasa', teks: 'Tanda milikku tidak lagi mampu memurnikan tugu. Aku membutuhkan kalian untuk menghidupkan semuanya.' },
      { siapa: 'arka', wajah: 'senang', teks: 'Energi yang kalian gunakan untuk pulang tadi justru membebaskannya. Dan sekarang kalian sudah mengalahkannya untukku.' },
      { siapa: 'ratu', wajah: 'marah', teks: 'Kau mempertaruhkan seluruh Arunika demi kekuatan itu?!' },
      { siapa: 'arka', wajah: 'biasa', teks: 'Kekuatan Sang Pemudar hanyalah langkah pertama. Di balik portal itu ada Hampa: kekuatan tanpa batas. Dengan itu, aku tidak akan pernah menua lagi.' },
      // Peringatan Ratu (ide pemilik 19-12-2026): menyiapkan Arka kehilangan akal di Lv11
      { siapa: 'ratu', wajah: 'marah', teks: 'Arka, hentikan! Hampa bukan kekuatan. Ia menelan apa pun yang menyentuhnya, termasuk pikiranmu.' },
      { siapa: 'arka', wajah: 'senang', teks: 'Itu yang selalu dikatakan mereka yang takut melampaui batasnya.' },
    ] },
  },
  // Lv10: sesudah sinema ARKA_PERGI (Arka sudah menghilang ke bawah benteng)
  arkaPergi: {
    10: { baris: [
      { siapa: 'ratu', wajah: 'marah', teks: 'Dia membawa kekuatan Sang Pemudar. Jika dibiarkan, bencana akan dimulai lagi. Kejar dia!' },
    ] },
  },

  // Persinggahan istana setelah satu penjuru pulih (PETA_ARUNIKA.md §3). Kirana hadir fisik.
  singgah: {
    3: { latar: 'arsip', keIstana: true, baris: [
      { siapa: 'lendi', wajah: 'senang', latar: 'peta', teks: 'Selatan pulih! Ayo pulang ke istana dulu. Aku mau cerita semuanya ke Ratu!' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Kalian kembali! Selatan sudah berwarna lagi. Bagaimana perjalanannya?' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Tirta jalannya beginiii… pelaaan… sekaliii… Tapi dia baik!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Tirta bilang dulu salah satu pahlawan, si penyihir, memilih tinggal di sini. Dan tugu di hutan itu ternyata sengaja dirusak!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Aku akan memeriksa arsip lama. Kalian sudah menyelamatkan Selatan. Sekarang kita menuju Barat.' },
    ] },
    5: { latar: 'arsip', keIstana: true, baris: [
      { siapa: 'lendi', wajah: 'senang', latar: 'peta', teks: 'Barat pulih! Ayo pulang ke istana. Catatan ini harus sampai ke tangan Ratu.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Ini catatannya! Kenapa penyihir zaman dulu suka menulis banyak-banyak?' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'catatan', teks: 'Arka, benar. Catatannya mungkin membantu kita memperbaiki semua tugu. Aku akan mencari arsip lainnya.' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Sementara itu, pergilah ke Utara.' },
    ] },
    7: { latar: 'arsip', keIstana: true, baris: [
      { siapa: 'lendi', wajah: 'senang', latar: 'peta', teks: 'Utara pulih! Tiga Penjaga sudah bebas. Ayo pulang ke istana.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'kristal', teks: 'Bentuknya sama dengan sketsa ini. Aku belum tahu persis bagaimana alatnya bekerja.' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Simpan kristalnya baik-baik, ya. Mungkin kita menemukan alat pasangannya.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Tenang! Belum pernah ada barang yang hilang dari tasku!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Jalur Timur sudah terbuka. Berangkatlah ke Benteng Goblin.' },
    ] },
    // Lv9: NASKAH "Satu tugu tersisa" (halaman istana, Gerbang di belakang Kirana). Baris pertama = usulan pola persinggahan.
    9: { latar: 'istana', keIstana: true, baris: [
      { siapa: 'lendi', wajah: 'senang', latar: 'peta', teks: 'Timur pulih! Keempat Penjaga sudah bebas. Ayo pulang ke istana.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'peta', teks: 'Semua petunjuk mengarah ke benteng ini. Kita akan mencari tahu apa yang terjadi di sana.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Setelah ini tinggal pulang, kan?' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu terakhir akan menyalurkan energi untuk membuka Gerbang ini. Kalau negeri sudah aman, kembalilah ke sini. Bawa kristalnya, untuk berjaga-jaga.' },
    ] },
  },

  // Lv10 (LEVEL.jebakanGerbang, kelabu.js rangkaianJebakan): setelah tugu kesepuluh menyala. menang[n] = kemenangan palsu
  // (NASKAH "Seolah sudah menang"); lalu sinema ritual di istana & aliran dibelokkan; jebakan[n] = "Jebakan" + "Pertahanan
  // Empat Penjuru". Baris boleh membawa `peta`: mode aliran energi di latar peta (peta.js gambarAliranPeta).
  menang: {
    10: { baris: [
      { siapa: 'lendi', wajah: 'senang', teks: 'Sepuluh! Lengkap! Eh... kali ini tidak ada monster besar?' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Sepertinya kita berhasil memulihkan segel sebelum Sang Pemudar bangkit.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Jadi sudah boleh membuat patung?' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Kalian bisa kembali ke istana. Aku akan menyiapkan Gerbang Empat Penjuru.' },
    ] },
  },
  jebakan: {
    // dipecah (kelabu.js rangkaianJebakan): jebakan[10] → sinema PEMUDAR_BERAKSI & KABUT_MERAMBAT → pertahanan[10]
    10: { musik: '@bos', baris: [
      // usul 19-12-2026: dulu "menjauh dari tugu" (pemilik: terasa aneh)
      { siapa: 'ratu', wajah: 'kaget', teks: 'Aliran Gerbang dibelokkan ke segel! Ada yang membajaknya… Bersiaplah!' },
      { siapa: 'pemudar', wajah: 'marah', aksi: 'segelPecah', teks: 'Dua ratus tahun aku menunggu. Akhirnya aku bebas!' },
    ] },
  },
  pertahanan: {
    10: { musik: '@bos', baris: [
      { siapa: 'ratu', wajah: 'kaget', latar: 'peta', peta: 'redup', aksi: 'tuguRedup', teks: 'Dia mencoba menguasai semua tugu lagi! Para Penjaga, bantu aku!' },
      { siapa: 'ratu', wajah: 'marah', latar: 'montase', teks: 'Tirta! Senja! Himawan! Fajar! Alirkan kekuatan kalian ke tugu masing-masing!' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'peta', peta: 'bertahan', teks: 'Berhasil! Semua tugu masih bertahan. Tapi mereka tidak bisa menahannya selamanya!' },
      { siapa: 'pemudar', wajah: 'marah', teks: 'Kita lihat sampai kapan mereka mampu menahanku!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Aku tarik kembali ucapanku soal monster besar!' },
    ] },
  },
  // Lv10: NASKAH "Instruksi terakhir", saat tim mendekati portal di ruang penelitian (kelabu.js updateRuang); lalu ringkasan.
  portal: {
    10: { baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Aku tidak bisa menghubungi kalian setelah kalian melewati portal. Tugu-tugu akan menjaga portal tetap terbuka. Aku akan mengawasinya dari istana.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Jadi… tidak ada yang bisa memberi tahu kami kalau kami salah jalan?' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Kalian sudah sampai sejauh ini. Aku percaya kalian bisa menyelesaikannya.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Lendi, jaga kristal itu baik-baik.' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'lendiSimpan', teks: 'Siap! Pembawa barang terbaik Arunika tidak akan mengecewakanmu!' },
    ] },
  },

  // Lv11 Dimensi Perbatasan (perbatasan.js). Ratu tidak tampil di dalam dimensi ini (CERITA §9): baris Ratu baru di `pulang`.
  //   masuk   : awal level (NASKAH "Memasuki dunia lain")      alat  : zona ketiga beres, alat terlihat dari kejauhan
  //   bertemu : masuk arena, sebelum Arka bertarung             hampa : sesudah ledakan Hampa (bos[11] → sinema → hampa)
  //   penjaga : sesudah sinema PENJAGA_DATANG (keempat Penjaga disorot satu per satu), lalu fase segel
  //   lupa    : segel pecah, Arka bebas ("Apa kamu melupakan sesuatu?")
  //   akhir   : kristal terpasang, Hampa menarik Arka → sinema ARKA_TERSEDOT
  //   runtuh  : dimensi runtuh → sinema DIMENSI_RUNTUH (lari ke portal, portal hancur)
  //                                                            pulang: kembali di Arunika (penjelasan dua baris pemilik)
  //   tamat   : ending (Arunika berwarna, Gerbang istana, monumen), lalu layar TAMAT
  // Ucapan pendek selama bermain (gelembung kata, bukan adegan) ada di perbatasan.js: Lendi setelah zona 1 & portal pendek,
  // Arka saat bertarung, Penjaga/Lendi selama fase Tahan.
  perbatasan: {
    masuk: { baris: [
      { siapa: 'lendi', wajah: 'bingung', aksi: 'lendiLambai', teks: 'Ratu? …Baiklah. Sekarang benar-benar hanya kita.' },
    ] },
    alat: { baris: [
      { siapa: 'lendi', wajah: 'kaget', fokus: 'alat', teks: 'Itu alat yang ada di gambar Ratu! Kita kalahkan Arka, baru pasang kristalnya. Aku masih ingat!' },
    ] },
    bertemu: { musik: 'tugu', baris: [
      { siapa: 'arka', wajah: 'biasa', teks: 'Kalian masih mengejarku? Dulu aku juga datang ke Arunika dengan Tanda seperti milik kalian.' },
      { siapa: 'arka', wajah: 'biasa', teks: 'Di dunia asal, aku bukan siapa-siapa. Di sini aku menjadi legenda. Tetapi bahkan seorang legenda akan mati jika ia tidak melampaui batasnya.' },
      { siapa: 'arka', wajah: 'senang', teks: 'Selama hampir dua ratus tahun aku mencari cara agar kekuatan ini tidak pernah berakhir. Sang Pemudar hanyalah satu langkah.' },
      { siapa: 'arka', wajah: 'senang', teks: 'Pahlawan dari dunia lain… dan seekor lendir pembawa barang. Minggir, makhluk kecil. Kau tidak penting.' },
      { siapa: 'lendi', wajah: 'cemberut', aksi: 'lendiMinggir', teks: 'Tas ini penting, tahu!' },
      { siapa: 'arka', wajah: 'biasa', teks: 'Mari kulihat apakah kalian benar-benar pantas mewarisi kekuatanku.' },
    ] },
    // sesudah sinema LEDAKAN_HAMPA (pahlawan sudah tergeletak): Arka kehilangan akal, Penjaga datang membelenggu
    hampa: { musik: '@bos', baris: [
      { siapa: 'arka', wajah: 'marah', teks: 'Keabadian? …Itu terlalu kecil. Sekarang aku mengerti Hampa. Tanpa warna. Tanpa akhir.' },
      { siapa: 'arka', wajah: 'marah', teks: 'Akan kuhapus semua warna. Dari tempat ini… sampai seluruh negeri!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Itu… bukan Arka lagi. Ratu benar: Hampa sudah menelan pikirannya!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Se… sepertinya dunia akan kiamat…' },
    ] },
    // sesudah sinema PENJAGA_DATANG (keempat Penjaga sudah tiba & disorot)
    penjaga: { musik: '@bos', baris: [
      { siapa: 'tirta', wajah: 'marah', teks: 'Belum selesai!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Tirta?! Kok kamu bisa sampai sini?!' },
      { siapa: 'tirta', wajah: 'biasa', teks: 'Kau pikir aku berjalan ke sini?' },
      { siapa: 'arka', wajah: 'kaget', aksi: 'belenggu', teks: 'Formasi ini… dulu aku berdiri di sana.' },
      { siapa: 'himawan', wajah: 'marah', aksi: 'pahlawanBangkit', teks: 'Kami bisa menahannya, tapi tidak bisa menghentikannya!' },
      // usulan Claude: menjelaskan mekanik fase segel
      { siapa: 'fajar', wajah: 'marah', teks: 'Para pahlawan, serang dia terus! Selama ia sibuk melawan kalian, segel kami bertahan!' },
      { siapa: 'lendi', wajah: 'bingung', aksi: 'lendiSelinap', teks: '(berbisik) Kalahkan Arka, lalu pasang kristalnya… Arka sudah kalah tadi. Berarti… tinggal pasang.' },
    ] },
    // sesudah fase segel + sinema SEGEL_PECAH: rantai putus, Arka bebas. Disangka Arka menang (ide pemilik 19-12-2026)
    lupa: { musik: '@bos', baris: [
      { siapa: 'arka', wajah: 'senang', teks: 'Hahaha… Belenggu kalian sudah putus. Tidak ada lagi yang bisa menghentikanku!' },
      { siapa: 'lendi', wajah: 'biasa', aksi: 'lendiDiAlat', teks: 'Hei.' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'arkaMenoleh', teks: 'Apa kamu melupakan sesuatu?' },
      { siapa: 'arka', wajah: 'kaget', teks: 'Kau… pembawa barang—' },
    ] },
    akhir: { baris: [
      { siapa: 'arka', wajah: 'kaget', aksi: 'klik', teks: 'Tidak… aku yang mengendalikanmu!' },
      { siapa: 'arka', wajah: 'marah', aksi: 'hampaMenarik', teks: 'AKU TIDAK MUNGKIN KALAH!' },
    ] },
    // sesudah sinema ARKA_TERSEDOT (Arka lenyap, dimensi mulai runtuh)
    runtuh: { baris: [
      // usulan Claude: NASKAH tidak memberi dialog di sini (Lendi gemetar lalu tertawa kecil)
      { siapa: 'lendi', wajah: 'senang', teks: 'He… hehe… hehehe!' },
      // usulan Claude (pemilik 19-12-2026: dimensi runtuh, semua kabur)
      { siapa: 'fajar', wajah: 'marah', teks: 'Tempat ini runtuh! Semua, lari ke portal sekarang!' },
    ] },
    // Kepulangan: proyeksi Kirana di ruang bawah Benteng Kelabu; ditampilkan di atas peta aliran tugu yang pulih
    pulang: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', peta: 'pulih', teks: 'Kalian kembali! Aku merasakan portalnya bergetar hebat, jadi kupanggil para Penjaga.' },
      { siapa: 'lendi', wajah: 'senang', peta: 'pulih', teks: 'Kamu tidak akan percaya apa yang sudah aku lakukan! Aku sendiri saja tidak!' },
      { siapa: 'ratu', wajah: 'senang', peta: 'pulih', teks: 'Arunika selamat. Terima kasih, semuanya.' },
    ] },
    // Ending. Baris narator (kisah) = usulan Claude untuk montase & gambar terakhir yang di NASKAH tanpa dialog.
    tamat: { latar: 'istana', musik: 'lembah', baris: [
      { siapa: 'kisah', latar: 'pulih', teks: 'Seluruh penjuru Arunika kembali berwarna.' },
      { siapa: 'ratu', wajah: 'senang', gerbang: 'buka', teks: 'Kalian datang ketika Arunika kehilangan harapan. Kini seluruh penjuru kembali aman.' },
      { siapa: 'ratu', wajah: 'senang', gerbang: 'buka', teks: 'Seperti janjiku… Gerbang telah siap membawa kalian pulang. Terima kasih, para pahlawan.' },
      { siapa: 'lendi', wajah: 'senang', gerbang: 'buka', teks: 'Kalau kalian datang lagi, cari aku! Aku tahu semua jalan di Arunika sekarang!' },
      { siapa: 'kisah', latar: 'hikayat', ilustrasi: 'monumen', teks: 'Empat Penjuru — Tamat.' },
    ] },
  },
};
