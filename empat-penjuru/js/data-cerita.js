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
//   pulih   : (opsional, latar pulih = epilog ending) gambar: 'warna' (lima panel, kelabu → berwarna) | 'goblin' | 'lembah' (perbatasan.js)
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
    { siapa: 'kisah', ilustrasi: 'penjaga', teks: 'Seratus tahun silam, Sang Pemudar merasuki empat Penjaga Agung dengan kekuatan dari Hampa.' },
    { siapa: 'kisah', ilustrasi: 'patung', teks: 'Empat pahlawan dari dunia lain datang lewat Gerbang, membebaskan para Penjaga, lalu menyegel Sang Pemudar dengan sepuluh tugu.' },
    { siapa: 'kisah', ilustrasi: 'kabut', teks: 'Seabad berlalu. Kini, Kabut Kelabu kembali.' },
    { siapa: 'ratu', wajah: 'kaget', latar: 'istana', gerbang: 'buka', teks: 'Terbuka! Akhirnya! Kalian tidak apa-apa? Selamat datang di Arunika. Aku Kirana, ratu negeri ini.' },
    { siapa: 'ratu', wajah: 'malu', latar: 'istana', gerbang: 'menutup', teks: 'Maaf memanggil kalian begitu mendadak. Keadaan di sini sudah gawat.' },
    { siapa: 'ratu', wajah: 'sedih', latar: 'tangan', teks: 'Para Penjaga kembali mengamuk. Lihat tangan kalian. Itu Tanda Penjuru. Hanya pemiliknya yang bisa memurnikan tugu.' },
    { siapa: 'ratu', wajah: 'biasa', latar: 'peta', teks: 'Gerbang tadi menghabiskan cadangan tenaga istana. Untuk membukanya kembali, kesepuluh tugu harus pulih.' },
    { siapa: 'ratu', wajah: 'senang', latar: 'peta', teks: 'Aku berjanji akan mengantar kalian pulang. Kita mulai dari Lembah Bunga, tugu terdekat.' },
    { siapa: 'ratu', wajah: 'biasa', latar: 'istana', teks: 'Aku harus menjaga Gerbang di istana. Tapi tenang, aku akan menemani kalian lewat proyeksi.' },
    { siapa: 'ratu', wajah: 'kaget', latar: 'istana', teks: 'Dan tolong jangan berpencar! Tanda kalian bekerja paling baik saat kalian bersama.' },
  ] },

  peta: {
    2: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Lihat titik terang itu! Tugu di Lembah Bunga sudah menyala.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Dua tugu Selatan dijaga Tirta. Yang pertama ada di Hutan Gugur.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Hutan Gugur? Bagus! Merah, kuning, jingga... Asal tidak bertemu tawon.' },
      { siapa: 'ratu', wajah: 'bingung', teks: 'Memangnya tawon mengejar lendir?' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Kalau menabrakku, mereka menempel. Yang repot justru aku!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Kalau angin di lorong hutan bertiup kencang, berlindunglah di balik pohon.' },
    ] },
    3: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Dua tugu sudah menyala. Kita menuju Pantai Karang, di ujung Selatan.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Di sanalah Tirta, Penyu Karang, tinggal. Kalau ia masih dikuasai Kabut, gelombangnya bisa menenggelamkan kota.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Segede Golem?' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Golem bisa tidur di atas punggungnya.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Perhatikan pasir yang basah. Air bisa pasang mendadak. Tunggu surut sebelum menyeberang.' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Aku bisa mengapung, sih. Cuma belum bisa menentukan arahnya.' },
    ] },
    4: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Selatan sudah aman. Berikutnya Gua Kristal, tugu pertama di Barat.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Berarti aku bisa melihat seratus Lendi sekaligus!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Kristalnya juga memantulkan panah dan sihir. Manfaatkan itu, tapi awas kena pantulan serangan musuh.' },
    ] },
    5: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Tugu keempat sudah menyala. Kita ke Gurun Emas, tempat Senja, si Sfinks Pasir, menjaga Barat.' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Panas sekali! Kalau aku mengering, tolong siram pakai air.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Hindari pasir yang berputar, itu pasir isap. Kalau badai datang, cari tempat berlindung.' },
    ] },
    6: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Separuh perjalanan kita sudah lewat. Di Utara, tugu pertama ada di Rawa Kunang.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Aku pernah dengar tempat itu. Katanya cantik sekali kalau malam.' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Dulu, iya. Kabut membuat rawa gelap. Dekati kunang-kunang agar menyala lagi. Awas terjebak lumpur.' },
    ] },
    7: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Kita harus menemui Himawan di puncak. Mungkin dulu Arka pernah menemuinya saat meneliti.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Gunung? Rawa saja sudah lewat. Apa susahnya naik gunung?' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Jalannya licin. Kalau salju longsor dari tebing, cepat berlindung di balik bongkah es.' },
    ] },
    8: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tujuh tugu menyala. Berikutnya Benteng Goblin, tugu pertama di Timur.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Awasi lantainya. Duri keluar bergantian, jadi pilih lajur yang tidak menyala. Cari tuas untuk membuka pintu.' },
    ] },
    // Lv9: dua baris tengah = NASKAH "Negeri di atas awan" (di naskah diucapkan saat tiba, dipindah ke adegan peta)
    9: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Delapan tugu pulih. Kita ke Pulau Awan, tempat Fajar, si Rajawali Badai, menjaga tugu kedua Timur.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Kalau aku jatuh dari sana, kira-kira mendaratnya di mana?' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Sebaiknya kita tidak mencari tahu.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Awas angin di jembatan. Kalau badai petir datang, merapatlah ke tiang penangkal.' },
    ] },
    // Lv10: NASKAH "Menuju jantung bencana"
    10: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Benteng Kelabu. Tugu terakhir ada di dalam sana. Kali ini, kita akhiri ancaman Sang Pemudar.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Sembilan tugu, empat Penjaga. Dulu aku cuma dengar ceritanya. Sekarang aku ikut!' },
    ] },
    // Lv11: hanya setelah Lv10 tamat (peta menyorot retakan di bawah Benteng Kelabu + inset nama tempat). Usulan Claude:
    // NASKAH tidak memberi dialog peta untuk Lv11.
    11: { latar: 'peta', baris: [
      { siapa: 'lendi', wajah: 'bingung', teks: 'Arka sudah menyeberangi portal di bawah benteng. Ayo susul!' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Kristal aman. Tas aman. Aku? Ya... mudah-mudahan aman. Ayo!' },
    ] },
  },

  // Di tengah level: meja penelitian tua (Lv4). Lendi menyusup ke celah sempit mengambil catatan.
  catatan: {
    4: { baris: [
      { siapa: 'lendi', wajah: 'kaget', aksi: 'lendiCelah', teks: 'Ada kertas nyangkut di situ. Tunggu, cuma aku yang muat masuk!' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Dapat! Untung yang ambil bukan Golem. Bisa hancur sekalian dindingnya.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'catatan', teks: 'Catatan penelitian lama. Kertasnya sudah menguning, pasti terselip di sini bertahun-tahun. Lihat, energi semua tugu saling terhubung.' },
      { siapa: 'ratu', wajah: 'sedih', latar: 'catatan', teks: 'Kalau begitu, Kabut mungkin bisa merambat lewat tugu. Akan kupelajari gambar ini.' },
    ] },
    // Lv6: pondok penelitian rusak. Lendi memungut kristal kecil dari dudukan logam (NASKAH "Cahaya di tengah rawa").
    6: { baris: [
      { siapa: 'lendi', wajah: 'kaget', aksi: 'lendiKristal', teks: 'Wih, kristal kecil! Boleh kubawa?' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'kristal', teks: 'Coba perhatikan bentuknya. Pas sekali dengan lekukan pada gambar alat ini.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Jadi ini barang penting? Bukan oleh-oleh?' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'kristal', teks: 'Bisa jadi. Jangan sampai hilang, ya. Kita cari tahu alat apa itu.' },
      { siapa: 'ratu', wajah: 'biasa', aksi: 'lendiSimpan', teks: 'Catatan Arka juga menunjukkan arah aliran tugu. Akan kubandingkan dengan keadaan sekarang.' },
    ] },
    // Lv7: sisa tempat pengamatan di celah dua tebing. Lendi membeku sesaat, lalu memungut sketsa (NASKAH "Mendaki puncak").
    7: { baris: [
      { siapa: 'lendi', wajah: 'kaget', aksi: 'lendiBeku', teks: 'O-oke! Gunung ternyata jauh lebih susah daripada rawa!' },
      { siapa: 'lendi', wajah: 'bingung', aksi: 'lendiAmbilSketsa', teks: 'Eh, ada gambar di sini. Seperti dua tempat yang dipisahkan retakan.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'retakan', aksi: 'lendiSimpanSketsa', teks: 'Aliran energi ini menyeberangi retakan. Apa ini ada hubungannya dengan Hampa? Simpan sketsanya, Lendi.' },
    ] },
    // Lv8: ruang penjagaan Benteng Goblin. Peta di meja dalam sel berjeruji; Lendi menyelip mengambilnya (NASKAH "Sambutan kerajaan").
    8: { baris: [
      { siapa: 'lendi', wajah: 'senang', teks: 'Lihat lambang mahkotanya. Benteng si Kapak Kecil, rupanya!' },
      { siapa: 'raja', wajah: 'marah', tanpaBadan: true, teks: 'NAMANYA RAJA GOBLIN!' },
      { siapa: 'lendi', wajah: 'kaget', aksi: 'lendiJeruji', teks: 'Ups. Ada peta di balik jeruji itu. Sini, biar aku yang ambil!' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'petaGoblin', teks: 'Dia punya peta seluruh tugu? Pasti ada yang memberinya. Simpan dulu, Lendi.' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'lendiSimpanPeta', teks: 'Tasku sudah seperti ruang arsip Ratu.' },
    ] },
    // Lv10: ruang penelitian di bawah benteng (setelah bos[10], meja terbuka). NASKAH "Ruang penelitian di bawah benteng".
    10: { baris: [
      { siapa: 'ratu', wajah: 'biasa', latar: 'kristal', aksi: 'lendiBongkar', teks: 'Lendi, masih ada kristal yang kamu temukan di rawa?' },
      // usul 19-12-2026 (pemilik: Ratu tahu soal alat harus berdasar): arsip kerajaan + catatan Arka, alatnya digambar di kertas
      { siapa: 'ratu', wajah: 'biasa', latar: 'rancangAlat', teks: 'Arsip kerajaan dan catatan terakhir ini cocok. Arka merancang alat di rawa, lalu memasangnya di seberang portal.' },
      // usulan Claude 21-12-2026: kenapa kristal tak dijaga (catatan lain = sisa penelitian lama Arka, bukan sengaja ditinggal)
      { siapa: 'ratu', wajah: 'biasa', latar: 'rancangAlat', teks: 'Ia sengaja melepas kristal pengaman agar alat terus bekerja, lalu meninggalkannya di rawa yang ia gelapkan sendiri.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'rancangAlat', teks: 'Ia tak menyangka cahaya rawa bisa kembali. Pasang kristal itu untuk memutus aliran Hampa.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Kalau sesederhana itu, kenapa kita tidak langsung memasangnya?' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Alatnya dilindungi sihir Arka. Begitu dia kalah, pelindungnya akan lenyap.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Alat itu juga menjaga dimensi tetap stabil. Begitu alirannya terputus, tempat itu bisa runtuh. Segera ke portal!' },
    ] },
  },

  tugu: {
    1: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Ini dia tugunya! Merapat. Setiap tugu yang pulih akan memperkuat Tanda kalian.' },
      { siapa: 'ratu', wajah: 'bingung', teks: 'Sebentar... gundukan lumut di sana kok mendengkur?' },
    ] },
    2: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'kaget', teks: 'Tali dan bekas kapak! Ada yang mencoba merobohkan tugu ini!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Di atas peti! Ada yang tidur pakai mahkota!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Jangan dekati dulu. Kita pulihkan tugu ini bersama-sama.' },
    ] },
    3: { musik: 'tugu', baris: [
      { siapa: 'lendi', wajah: 'kaget', teks: 'Ratu... sejak kapan pulau bisa bernapas?' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Itu cangkang Tirta. Dia tertidur. Lihat Kabut yang menyelimuti tubuhnya.' },
    ] },
    4: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu pertama di Barat. Ayo, merapat.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Tadi aku melambai ke cermin itu. Kok bayanganku diam saja?' },
    ] },
    5: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tinggal satu tugu untuk memulihkan Barat. Berkumpul di sini.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Patung kucing itu baru saja menggerakkan ekornya. Kalian lihat juga, kan?' },
    ] },
    6: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Ayo, kita kembalikan cahaya tugu Rawa Kunang.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Di bawah pohon besar itu gelap sekali. Kunang-kunangnya ke mana?' },
    ] },
    7: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu Utara yang kedua. Rapat dulu, biar Tanda kalian menyala.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Ada sesuatu di balik salju itu. Besar sekali!' },
    ] },
    8: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu masih berdiri! Ayo, pulihkan sebelum ada yang merusaknya lagi.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Benda dari besi itu... kok mendengkur?' },
    ] },
    9: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Satu tugu lagi untuk Timur! Berkumpul di sini.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Tadi ada bayangan lewat di atas kepala! Itu Fajar?' },
    ] },
    // Lv10: NASKAH "Tugu kesepuluh" (peta: kesepuluh tugu hidup)
    10: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'senang', latar: 'peta', peta: 'nyala', teks: 'Sepuluh tugu menyala! Tanda Penjuru kalian akhirnya mencapai kekuatan penuhnya.' },
    ] },
  },

  bangun: {
    1: { musik: '@bos', baris: [
      { siapa: 'golem', wajah: 'marah', teks: 'PERGI... JANGAN INJAK... BUNGAKU!' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Golem Lumut? Biasanya dia menjaga bunga-bunga di sini. Kabut menguasainya.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Kalahkan Golem agar Kabut lepas dari tubuhnya. Kita masih bisa menyelamatkannya!' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Penyembuh, tetap dekat teman-temanmu! Pukulan Golem sangat berat.', jikaAda: 'penyembuh' },
    ] },
    2: { musik: '@bos', baris: [
      { siapa: 'raja', wajah: 'senang', teks: 'Akulah Raja Goblin, penguasa Hutan Gugur, pemilik kapak TERBESAR se-Arunika, sekaligus calon...' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Kapak yang itu? Kecil, kok.' },
      { siapa: 'raja', wajah: 'marah', teks: 'DIAM! Utusan Sang Pemudar sudah berjanji! Kalau tugu ini padam, seluruh hutan jadi milikku!' },
      { siapa: 'ratu', wajah: 'marah', teks: 'Kamu rela menghancurkan hutan supaya bisa jadi raja?!' },
      { siapa: 'raja', wajah: 'senang', teks: 'Nanti aku punya istana sendiri! Minggir, atau rasakan kapak TERBESAR ini!' },
    ] },
    3: { musik: '@bos', baris: [
      { siapa: 'tirta', wajah: 'marah', teks: 'Siapa... yang mengganggu tidurku?' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Tirta, bangun! Eh, matanya sudah terbuka.' },
      { siapa: 'tirta', wajah: 'marah', teks: 'Pergilah. Pantai ini... milik Kabut.' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Tirta, ini Kirana! Dengarkan aku! Ah, dia tidak mengenaliku.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Menyingkirlah ke samping saat ombak datang! Kalau Tirta masuk cangkang, kalahkan kepiting-kepitingnya.' },
    ] },
    4: { musik: '@bos', baris: [
      { siapa: 'cermin', wajah: 'marah', aksi: 'sosokCermin', teks: 'Pemilik Tanda... kembali juga akhirnya. Tunjukkan kekuatan kalian.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Ada orang di dalam cermin! Dia melihat ke arah kita!' },
      // usulan Claude 21-12-2026: aturan dari mulut Cermin sendiri (ujian Arka), Ratu hanya bereaksi. Saat bertarung,
      // banner "Cermin memanggil bayangan kalian!" muncul begitu bayangan keluar.
      { siapa: 'cermin', wajah: 'marah', teks: 'Kalahkan dulu bayangan kalian sendiri. Selama mereka masih ada, aku tak tersentuh.' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Bayangan kita sendiri? Semuanya, hati-hati!' },
    ] },
    5: { musik: '@bos', baris: [
      { siapa: 'senja', wajah: 'marah', teks: 'Jawab pertanyaanku! Siapa yang berjalan dengan empat kaki di pagi hari, dua di siang hari, tiga di sore hari?' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Yang tidak punya kaki seperti aku boleh ikut menebak?' },
      { siapa: 'senja', wajah: 'marah', teks: 'APA PUN JAWABAN KALIAN, SALAH!' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Dia tak peduli jawabannya. Kabut masih menguasainya!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Senja kebal selama memanggil badai. Cepat berlindung di balik pilar!' },
    ] },
    6: { musik: '@bos', baris: [
      { siapa: 'beringin', wajah: 'marah', teks: 'Padamkan semuanya... tinggalkan aku dalam gelap.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Kenapa dia malah tidak suka cahaya? Bukannya pohon perlu cahaya?' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Dia kebal saat cahaya padam. Dekati kunang-kunang dan nyalakan lagi!' },
    ] },
    7: { musik: '@bos', baris: [
      { siapa: 'himawan', wajah: 'marah', teks: 'Turun dari gunungku! Kalian tidak boleh sampai ke puncak!' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Himawan, sadarlah! Kami bukan musuhmu!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Ketika badai salju datang, serangan kalian percuma. Hancurkan kristal badainya!' },
    ] },
    8: { musik: '@bos', baris: [
      { siapa: 'raja', wajah: 'senang', aksi: 'mesinPamer', teks: 'SAMBUT RAJA KALIAN! Kali ini aku membawa... GOBLINATOR!' },
      { siapa: 'lendi', wajah: 'biasa', teks: 'Nah, kalau yang ini baru bisa dibilang kapak besar.' },
      { siapa: 'raja', wajah: 'senang', teks: 'HA! AKHIRNYA KAU PUNYA SELERA!' },
      { siapa: 'raja', wajah: 'marah', teks: 'Bersujudlah! Setelah hari ini, seluruh Arunika menjadi milik Raja Goblin!' },
      // usulan Claude 21-12-2026: Raja sendiri yang membocorkan rahasia mesinnya (belum ada uap sebelum bertarung). Saat
      // bertarung, banner "Perisai uap! Tarik kedua tuas di tepi arena" muncul begitu uapnya keluar.
      { siapa: 'raja', wajah: 'senang', teks: 'Kalau sudah berselimut uap, GOBLINATOR tak mempan diserang! Dan jangan berani-berani menarik dua tuas di tepi arena itu!' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Wah, terima kasih sudah memberi tahu.' },
    ] },
    9: { musik: '@bos', baris: [
      { siapa: 'fajar', wajah: 'marah', teks: 'Langit ini milikku! Siapa pun yang melintas akan kujatuhkan!' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Fajar! Bertahanlah! Kamu Penjaga terakhir yang belum kami bebaskan!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Fajar kebal saat berada dalam badai. Berkumpul di mata badai dan bertahanlah bersama!' },
    ] },
  },

  bos: {
    1: { baris: [
      { siapa: 'golem', wajah: 'malu', teks: 'Maaf... tadi semua yang mendekat kelihatan seperti musuh.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Golem! Angkat tanganmu sedikit! Aku di bawah sini!', aksi: 'lendiMuncul' },
      { siapa: 'golem', wajah: 'kaget', teks: 'Lendi?! Astaga, maaf!' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Nyaris jadi selai aku tadi!' },
      { siapa: 'golem', wajah: 'malu', teks: 'Penyihir itu juga membuat alisku gosong.', jikaAda: 'penyihir' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Golem... itu lumut, bukan alis.', jikaAda: 'penyihir' },
      { siapa: 'ratu', wajah: 'bingung', teks: 'Sebentar... lendir itu bisa bicara?' },
      { siapa: 'golem', wajah: 'senang', teks: 'Sejak sering main dekat tugu. Sejak itu juga dia tidak pernah diam.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Eh, Tanda Penjuru! Kalian pahlawan seperti di legenda! Aku boleh ikut? Aku juga mau punya patung!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Memangnya kamu bisa bertarung?' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Tidak. Tapi aku punya tas! Titipkan barang kalian padaku.' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Baiklah, kamu boleh ikut. Jaga perlengkapannya, ya.' },
      { siapa: 'golem', wajah: 'senang', teks: 'Hati-hati, Lendi. Aku akan menjaga lembah sampai kau pulang.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Kalau aku sudah terkenal, kamu yang pertama boleh lihat patungku!' },
    ] },
    2: { baris: [
      { siapa: 'raja', wajah: 'kaget', teks: 'Mustahil! Aku hampir menang! Kalian pasti curang!' },
      { siapa: 'raja', wajah: 'marah', teks: 'Tunggu saja! Aku akan kembali dengan kapak yang JAUH LEBIH BESAR!' },
      { siapa: 'raja', wajah: 'kaget', teks: 'Ini bukan kabur! Aku hanya... mundur sementara!', aksi: 'kabur' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Mahkotanya jatuh... eh, masih sempat diambil. Prioritasnya bagus juga.' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Pemanah, aku bukan sasaran, ya!', jikaAda: 'pemanah' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Aneh. Sang Pemudar masih tersegel. Siapa yang membawa perintahnya ke luar?' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Untung tugu kedua sudah pulih. Kita harus menemukan Tirta di Pantai Karang.' },
    ] },
    3: { baris: [
      { siapa: 'tirta', wajah: 'malu', teks: 'Ah... Kabutnya sudah hilang. Sudah lewat jam makan siang, ya?' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Tirta! Akhirnya kamu sadar. Mereka pahlawan yang kupanggil melalui Gerbang.' },
      { siapa: 'tirta', wajah: 'senang', teks: 'Oh... aku masih ingat empat pahlawan yang dahulu datang. Mereka juga membebaskan kami dari Kabut.' },
      { siapa: 'tirta', wajah: 'biasa', teks: 'Kami para Penjaga mengepung Sang Pemudar dari empat arah. Para pahlawan bertarung di tengah sampai ia tersegel.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Aku tahu lanjutannya! Mereka semua pulang, terus dibikinkan patung!' },
      { siapa: 'tirta', wajah: 'biasa', teks: 'Tidak semuanya. Tiga orang pulang. Penyihir mereka memilih tinggal. Katanya, ia sudah menemukan rumah di sini.' },
      { siapa: 'tirta', wajah: 'malu', teks: 'Ah, terima kasih, Penyembuh. Pegal di punggungku ikut hilang.', jikaAda: 'penyembuh' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Tirta, kamu mau ikut kami ke Barat?' },
      { siapa: 'tirta', wajah: 'biasa', teks: 'Belum bisa. Kami bisa berpindah lewat tugu kalau kesepuluhnya pulih. Untuk sekarang, dua tugu Selatan akan kujaga.' },
    ] },
    4: { baris: [
      { siapa: 'ratu', wajah: 'sedih', teks: 'Suara dari cermin itu mengenali Tanda kalian. Seolah sudah menunggu kedatangan kalian. Siapa sebenarnya dia?' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'lendiSketsa', teks: 'Ada catatan lagi di balik cermin! Makin lama tasku makin mirip perpustakaan.' },
    ] },
    5: { baris: [
      { siapa: 'senja', wajah: 'senang', teks: 'Terima kasih, para pemilik Tanda. Hmm, kertas apa yang mencuat dari tasmu itu, si kecil?' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'lendiCatatan', teks: 'Yang ini? Aku ambil sendiri dari Gua Kristal!' },
      { siapa: 'senja', wajah: 'biasa', latar: 'catatan', teks: 'Aku kenal tulisan tangan ini. Arka. Ia penyihir dari empat pahlawan yang datang dahulu.' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Arka? Pahlawan yang memilih tinggal di sini?' },
      { siapa: 'senja', wajah: 'senang', teks: 'Ia membantu kami memperbaiki tugu sehabis perang. Tak ada yang lebih paham seluk-beluk tugu daripada dia.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Mungkin catatannya bisa membantu kita memulihkan tugu. Akan kuperiksa arsip lama.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Pahlawan, penyihir, peneliti... Wah, patungnya pasti besar sekali!' },
    ] },
    6: { baris: [
      { siapa: 'beringin', wajah: 'senang', teks: 'Akhirnya... cahaya mereka kembali. Rawa ini terasa hidup lagi.' },
      { siapa: 'ratu', wajah: 'kaget', latar: 'aliran', teks: 'Lihat! Arah aliran di tugu yang rusak berlawanan dengan catatan Arka. Itu sebabnya Kabut merambat!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Jadi ada yang sengaja membalik alirannya?' },
      { siapa: 'ratu', wajah: 'marah', teks: 'Iya. Dan dia tahu persis caranya.' },
    ] },
    7: { baris: [
      { siapa: 'himawan', wajah: 'senang', teks: 'Cahaya Tanda itu... sudah lama tidak kulihat.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Himawan, Arka pernah datang ke sini?' },
      { siapa: 'himawan', wajah: 'biasa', teks: 'Ia pernah datang. Ia ingin tahu mengapa umur kami panjang. Ia juga meneliti celah antara dunia kami dan dunia lain.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Setelah itu dia ke mana?' },
      { siapa: 'himawan', wajah: 'sedih', teks: 'Katanya ia masih punya satu penelitian. Sejak itu, aku tak pernah melihatnya lagi.' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Kalau saja aku bisa membaca hasil penelitian terakhirnya...' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Jangan menyerah dulu, Ratu! Siapa tahu kita menemukan catatan lain.' },
      { siapa: 'himawan', wajah: 'senang', teks: 'Kalian teruskan perjalanan. Utara aman bersamaku.' },
    ] },
    8: { baris: [
      { siapa: 'raja', wajah: 'kaget', aksi: 'rajaKeluar', teks: 'Penyihir kurang ajar! Katanya mesin ini TIDAK TERKALAHKAN!' },
      { siapa: 'ratu', wajah: 'bingung', teks: 'Penyihir? Bukankah kamu mengaku bekerja untuk Sang Pemudar?' },
      { siapa: 'raja', wajah: 'marah', teks: 'Utusannya seorang penyihir berjubah! Dia memberi tahu cara merusak tugu. Dia yang menjanjikan kerajaan kepadaku!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Jadi kamu pernah berbicara langsung dengan Sang Pemudar?' },
      { siapa: 'raja', wajah: 'malu', teks: 'Belum, sih. Tapi katanya namaku sering disebut-sebut.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Siapa nama penyihir itu?' },
      { siapa: 'raja', wajah: 'marah', teks: 'Mana aku tahu? Wajahnya selalu tertutup! Kalau ketemu, bilang dia berutang satu mesin baru padaku!' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'kabur', teks: 'Kapaknya makin besar, kerajaannya masih belum dapat.' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Berarti ada yang membantu Sang Pemudar dari luar segel. Kita periksa lagi peta itu.' },
    ] },
    // Lv9: NASKAH "Petunjuk menuju pusat"; "jaringan" → "tugu" (CERITA.md §1.2)
    9: { baris: [
      { siapa: 'fajar', wajah: 'senang', teks: 'Kami berempat pernah mengepung Sang Pemudar bersama. Kini kami bebas lagi, tapi bencana belum usai.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'petaBanding', teks: 'Lihat peta yang dibawa goblin ini. Jalur-jalurnya sama persis dengan gambar Arka.' },
      { siapa: 'fajar', wajah: 'biasa', teks: 'Sulit dipercaya kalau itu kebetulan. Tak banyak yang mengetahui seluruh jalur tugu selain Arka.' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Fajar... apa mungkin Arka masih hidup?' },
      { siapa: 'fajar', wajah: 'biasa', teks: 'Entahlah. Dulu ia pernah menyebut ruang penelitian di bawah Benteng Kelabu.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Semoga ketemu. Tasku penuh barang miliknya!' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'peta', teks: 'Baik. Benteng itu tujuan kita berikutnya. Tugu terakhir juga ada di sana.' },
      { siapa: 'fajar', wajah: 'senang', teks: 'Pergilah. Kami akan menjaga tugu masing-masing. Jangan khawatirkan kami.' },
    ] },
    // Lv10: NASKAH "Kemenangan yang dirampas", dipecah (kelabu.js adeganArkaLv10): bos[10] (Kabut surut di peta) → sinema
    // ARKA_DATANG → arkaDatang[10] → sinema ARKA_PERGI → arkaPergi[10]. Sesudahnya tangga terbuka, level selesai di portal.
    10: { baris: [
      { siapa: 'ratu', wajah: 'senang', latar: 'peta', peta: 'pulih', teks: 'Kabutnya surut! Tugu-tugu sudah kembali normal!' },
    ] },
    // Lv11: NASKAH "Seolah Arka menang" + "Sepertinya dunia akan kiamat". Sesudahnya fase Tahan (perbatasan.js mulaiTahan).
    // Lv11: NASKAH "Seolah Arka menang". Sesudahnya sinema LEDAKAN_HAMPA (pahlawan terlempar & tumbang, perbatasan.js), lalu
    // CERITA.perbatasan.hampa (Arka kehilangan akal, Penjaga datang), lalu fase segel (mulaiTahan).
    11: { baris: [
      { siapa: 'lendi', wajah: 'bingung', teks: 'Arka tidak bergerak... kita menang?' },
      { siapa: 'arka', wajah: 'marah', aksi: 'sunyi', teks: 'Tidak! Seratus tahun aku berjuang. Aku tak akan kehilangan semuanya sekarang!' },
      // usulan Claude: aba-aba sebelum ledakan Hampa
      { siapa: 'arka', wajah: 'marah', teks: 'Tak perlu kubatasi lagi alirannya! Akan kuambil seluruh kekuatan Hampa!' },
    ] },
  },

  // Lv10: sesudah sinema ARKA_DATANG (Arka sudah terlihat & disorot)
  arkaDatang: {
    10: { baris: [
      { siapa: 'ratu', wajah: 'kaget', teks: 'Tanda itu... Arka?' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Arka yang itu? Pahlawan penyihir dari cerita?!' },
      { siapa: 'arka', wajah: 'senang', teks: 'Sejak menguji kalian lewat cermin di gua itu, aku tahu Tanda kalian cukup kuat.' },
      { siapa: 'pemudar', wajah: 'marah', teks: 'Arka! Cepat pulihkan kekuatanku. Kita akan menguasai negeri ini bersama!' },
      // usulan Claude 21-12-2026: Arka memulai penyerapan dulu (dulu Sang Pemudar langsung protes tanpa sebab yang terlihat)
      { siapa: 'arka', wajah: 'senang', aksi: 'serapPemudar', teks: 'Memulihkanmu? Bukan itu tujuanku datang ke sini.' },
      { siapa: 'pemudar', wajah: 'kaget', teks: 'Hentikan, Arka! Aku sudah mengajarimu rahasia Hampa! Kita punya perjanjian!' },
      { siapa: 'arka', wajah: 'biasa', aksi: 'pemudarLenyap', teks: 'Kini aku tahu bagaimana kau mengambil kekuatan dari Hampa. Dan kekuatanmu pun sudah menjadi milikku.' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Jadi kaulah yang merusak segel. Kau juga mengubah aliran tugu.' },
      // usulan Claude 22-12-2026, dipilih pemilik: Arka bicara langsung ke Kirana (dulu menyebutnya orang ketiga)
      { siapa: 'arka', wajah: 'biasa', teks: 'Tandaku tercemar Hampa, tak bisa lagi memurnikan tugu. Kubiarkan Kabut menyebar, Kirana. Aku tahu kau akan memanggil pahlawan baru.' },
      { siapa: 'arka', wajah: 'senang', teks: 'Tugu memang pulih, tapi jalur Gerbang tetap kubelokkan ke segel. Kalian bahkan mengalahkan Sang Pemudar untukku.' },
      { siapa: 'ratu', wajah: 'marah', teks: 'Kau pernah menyelamatkan negeri ini, Arka! Sekarang kau sendiri yang hampir menghancurkannya!' },
      { siapa: 'arka', wajah: 'biasa', teks: 'Dengan kekuatan Sang Pemudar, tubuhku sanggup menahan aliran Hampa dari alatku. Aku tak akan menua lagi.' },
      // Peringatan Ratu (ide pemilik 19-12-2026): menyiapkan Arka kehilangan akal di Lv11
      { siapa: 'ratu', wajah: 'marah', teks: 'Catatanmu sendiri menyebut Hampa bisa menelan tubuh dan pikiran orang yang menyentuhnya, Arka!' },
      { siapa: 'arka', wajah: 'senang', teks: 'Itu sebabnya aku merancang alat untuk mengendalikan alirannya. Aku sudah memperhitungkan semuanya.' },
    ] },
  },
  // Lv10: sesudah sinema ARKA_PERGI (Arka sudah menghilang ke bawah benteng)
  arkaPergi: {
    10: { baris: [
      { siapa: 'ratu', wajah: 'marah', teks: 'Dia membawa kekuatan Sang Pemudar! Kejar dia sebelum sempat menarik kekuatan langsung dari Hampa!' },
    ] },
  },

  // Persinggahan istana setelah satu penjuru pulih (PETA_ARUNIKA.md §3). Kirana hadir fisik.
  singgah: {
    3: { latar: 'arsip', keIstana: true, baris: [
      { siapa: 'lendi', wajah: 'senang', latar: 'peta', teks: 'Selatan sudah aman! Ayo kembali ke istana. Banyak yang harus kita ceritakan.' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Selamat datang kembali! Aku sudah melihat cahaya dari Selatan. Kalian luar biasa!' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Ratu, saking besarnya Tirta, aku tadi sempat mengira dia pulau!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Ratu, soal penyihir yang diceritakan Tirta tadi, masih ada catatan tentang dia di istana?' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Akan kucari catatan tentang dia. Kalian lanjutkan ke Barat.' },
    ] },
    5: { latar: 'arsip', keIstana: true, baris: [
      { siapa: 'lendi', wajah: 'senang', latar: 'peta', teks: 'Barat aman! Ayo bawa catatan ini ke istana.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Ini semuanya. Aku tidak bisa baca separuhnya. Tulisan penyihir memang begini, ya?' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'catatan', teks: 'Benar, ada nama Arka di arsip kerajaan. Semoga penelitian lamanya membantu kita menemukan penyebabnya.' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Aku lanjut mencari di sini. Kalian berangkatlah ke Utara.' },
    ] },
    7: { latar: 'arsip', keIstana: true, baris: [
      { siapa: 'lendi', wajah: 'senang', latar: 'peta', teks: 'Utara aman! Tinggal satu Penjaga lagi. Ayo bawa temuan kita ke istana.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'kristal', teks: 'Kata arsip, alat seperti ini harus dipasang di tempat yang bukan bagian dunia mana pun. Aku belum tahu di mana.' }, // usulan Claude 21-12-2026: info baru (dulu mengulang catatan Lv6)
      { siapa: 'ratu', wajah: 'senang', teks: 'Simpan baik-baik. Mungkin kita akan menemukan alat pasangannya.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Tenang, Ratu! Aku tahu mana barang penting dan mana bekal makan.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Jalur Timur terbuka. Selanjutnya, Benteng Goblin.' },
    ] },
    // Lv9: NASKAH "Satu tugu tersisa" (halaman istana, Gerbang di belakang Kirana). Baris pertama = usulan pola persinggahan.
    9: { latar: 'istana', keIstana: true, baris: [
      { siapa: 'lendi', wajah: 'senang', latar: 'peta', teks: 'Timur aman! Empat Penjaga sudah bebas! Ayo, kita kembali menemui Ratu.' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'peta', teks: 'Peta goblin dan catatan Arka mengarah ke Benteng Kelabu. Aku rasa semua jawaban ada di sana.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Kalau tugu terakhir pulih, teman-teman ini harus pulang, ya?' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Energi tugu terakhir akan membuka Gerbang ini. Kembalilah setelah aman. Bawa kristalnya, Lendi.' },
    ] },
  },

  // Lv10 (LEVEL.jebakanGerbang, kelabu.js rangkaianJebakan): setelah tugu kesepuluh menyala. menang[n] = kemenangan palsu
  // (NASKAH "Seolah sudah menang"); lalu sinema ritual di istana & aliran dibelokkan; jebakan[n] = "Jebakan" + "Pertahanan
  // Empat Penjuru". Baris boleh membawa `peta`: mode aliran energi di latar peta (peta.js gambarAliranPeta).
  menang: {
    10: { baris: [
      { siapa: 'lendi', wajah: 'senang', teks: 'Sepuluh! Akhirnya lengkap! Tumben tidak ada monster besar yang datang.' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Aliran tugu sudah normal. Segelnya juga terlihat stabil. Sepertinya kita berhasil!' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Lho, berarti... petualangan kita sudah selesai?' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Kembalilah ke istana. Aku akan menyiapkan Gerbang Empat Penjuru seperti janjiku.' },
    ] },
  },
  jebakan: {
    // dipecah (kelabu.js rangkaianJebakan): jebakan[10] → sinema PEMUDAR_BERAKSI & KABUT_MERAMBAT → pertahanan[10]
    10: { musik: '@bos', baris: [
      // usul 19-12-2026: dulu "menjauh dari tugu" (pemilik: terasa aneh)
      { siapa: 'ratu', wajah: 'kaget', teks: 'Tunggu! Tenaga Gerbang mengalir ke segel! Ada yang membelokkannya! Bersiap!' },
      { siapa: 'pemudar', wajah: 'marah', aksi: 'segelPecah', teks: 'Seratus tahun aku terkurung! Akhirnya bebas. Sekarang giliran kalian kehilangan cahaya!' },
    ] },
  },
  pertahanan: {
    10: { musik: '@bos', baris: [
      { siapa: 'ratu', wajah: 'kaget', latar: 'peta', peta: 'redup', aksi: 'tuguRedup', teks: 'Ia mengincar semua tugu! Para Penjaga, dengarkan aku!' },
      { siapa: 'ratu', wajah: 'marah', latar: 'montase', teks: 'Tirta! Senja! Himawan! Fajar! Salurkan seluruh tenaga kalian ke tugu masing-masing!' },
      { siapa: 'ratu', wajah: 'biasa', latar: 'peta', peta: 'bertahan', teks: 'Bagus! Tugu masih bertahan, tapi mereka tidak bisa menahannya lama!' },
      { siapa: 'pemudar', wajah: 'marah', teks: 'Akan kupadamkan satu per satu tugu yang mengurungku!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Aku tarik kembali ucapanku soal monster besar!' },
    ] },
  },
  // Lv10: NASKAH "Instruksi terakhir", saat tim mendekati portal di ruang penelitian (kelabu.js updateRuang); lalu ringkasan.
  portal: {
    10: { baris: [
      { siapa: 'ratu', wajah: 'biasa', teks: 'Hubunganku dengan kalian akan terputus. Dari istana, akan kujaga tugu-tugu agar portal tetap terbuka.' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Berarti tidak ada yang bisa menegur kami kalau salah jalan?' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Kalian sudah sampai sejauh ini. Aku percaya pada kalian. Kembalilah dengan selamat.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Lendi, aku titip kristal itu padamu.' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'lendiSimpan', teks: 'Siap, Ratu. Kristalnya aman di tasku.' },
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
  //   tamat   : ending (pamitan di Gerbang istana, lalu epilog: Arunika berwarna, Raja Goblin, Lendi & Golem), lalu KREDIT (`kredit` di bawah), lalu layar TAMAT
  // Ucapan pendek selama bermain (gelembung kata, bukan adegan) ada di perbatasan.js: Lendi setelah zona 1 & portal pendek,
  // Arka saat bertarung, Penjaga/Lendi selama fase Tahan.
  perbatasan: {
    masuk: { baris: [
      { siapa: 'lendi', wajah: 'bingung', aksi: 'lendiLambai', teks: 'Ratu? Ratu? ...Tidak ada jawaban. Jangan jauh-jauh dariku, ya.' },
    ] },
    alat: { baris: [
      { siapa: 'lendi', wajah: 'kaget', fokus: 'alat', teks: 'Itu alatnya! Aku ingat gambarnya. Kalahkan Arka dulu, baru pasang kristal ke lekukannya.' },
    ] },
    bertemu: { musik: 'tugu', baris: [
      { siapa: 'arka', wajah: 'biasa', teks: 'Ternyata kalian menyusulku. Ketika pertama kali datang ke Arunika, aku juga punya Tanda seperti kalian.' },
      { siapa: 'arka', wajah: 'biasa', teks: 'Di duniaku, tak seorang pun mengenalku. Di sini, orang-orang menyebut namaku. Untuk pertama kalinya aku merasa berarti.' },
      { siapa: 'arka', wajah: 'senang', teks: 'Sihir bisa memperpanjang umurku, tapi tubuh ini tetap menua. Aku tak mau kehilangan semua yang kudapat di sini.' },
      { siapa: 'arka', wajah: 'senang', teks: 'Para pemilik Tanda... dan lendir pembawa barang? Minggir, makhluk kecil. Kau tidak penting.' },
      { siapa: 'lendi', wajah: 'cemberut', aksi: 'lendiMinggir', teks: 'Enak saja! Aku punya nama, tahu. Lendi!' },
      { siapa: 'arka', wajah: 'biasa', teks: 'Baiklah, coba hentikan aku. Mari kita lihat sejauh mana Tanda kalian sanggup bertahan.' },
    ] },
    // sesudah sinema LEDAKAN_HAMPA (pahlawan sudah tergeletak): Arka kehilangan akal, Penjaga datang membelenggu
    hampa: { musik: '@bos', baris: [
      { siapa: 'arka', wajah: 'marah', teks: 'Hampa... betapa tenangnya. Rasanya aku sudah menjadi bagian darinya.' },
      { siapa: 'arka', wajah: 'marah', teks: 'Tak perlu warna. Tak perlu kenangan. Akan kubuat semuanya lenyap. Semuanya!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Arka? Hei, masih dengar aku? ...Ratu benar. Hampa sudah menguasainya.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Teman-teman, bangun! Tolong bangun...' },
    ] },
    // sesudah sinema PENJAGA_DATANG (keempat Penjaga sudah tiba & disorot)
    penjaga: { musik: '@bos', baris: [
      { siapa: 'tirta', wajah: 'marah', teks: 'Jangan menyerah! Kami datang!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Tirta?! Bagaimana kamu bisa sampai ke sini?!' },
      { siapa: 'tirta', wajah: 'biasa', teks: 'Kirana memanggil kami. Kami berpindah ke tugu benteng, lalu menyusul kalian lewat portal.' },
      { siapa: 'arka', wajah: 'kaget', aksi: 'belenggu', teks: 'Formasi yang sama! Dulu aku bertarung bersama kalian!' },
      { siapa: 'himawan', wajah: 'marah', aksi: 'pahlawanBangkit', teks: 'Kami akan menahannya! Tapi tenaga kami terbatas. Bangkitlah, para pemilik Tanda!' },
      // usulan Claude: menjelaskan mekanik fase segel
      { siapa: 'fajar', wajah: 'marah', teks: 'Terus serang Arka! Selama dia sibuk melawan kalian, segel kami akan bertahan!' },
      { siapa: 'lendi', wajah: 'bingung', aksi: 'lendiSelinap', teks: 'Tunggu... Arka sudah kalah tadi! Berarti pelindung alatnya sudah hilang. Ini kesempatanku!' },
    ] },
    // sesudah fase segel + sinema SEGEL_PECAH: rantai putus, Arka bebas. Disangka Arka menang (ide pemilik 19-12-2026)
    lupa: { musik: '@bos', baris: [
      { siapa: 'arka', wajah: 'senang', teks: 'Lihat! Segel kalian pecah! Siapa lagi yang bisa menahanku sekarang?!' },
      { siapa: 'lendi', wajah: 'biasa', aksi: 'lendiDiAlat', teks: 'Hei. Pak Penyihir.' },
      { siapa: 'lendi', wajah: 'senang', aksi: 'arkaMenoleh', teks: 'Kayaknya kamu lupa sesuatu.' },
      { siapa: 'arka', wajah: 'kaget', teks: 'Kau? Si pembawa barang?! Jangan sentuh itu!' },
    ] },
    // Ide pemilik 21-12-2026: kristal dipasang → dimensi mulai runtuh → ayo kabur → Lendi heran Arka tidak kembali normal
    // (dari penjelasan Ratu ia mengira kristal hanya memutus Hampa & membuat dimensi runtuh; ia tidak tahu Arka akan tersedot).
    akhir: { baris: [
      { siapa: 'lendi', wajah: 'senang', aksi: 'klik', teks: 'Terlambat!' }, // usulan Claude 21-12-2026: klik terlihat, di baris Lendi
      { siapa: 'arka', wajah: 'kaget', aksi: 'runtuhMulai', teks: 'Tidak... apa yang sudah kaulakukan?' },
      // usulan Claude 21-12-2026
      { siapa: 'fajar', wajah: 'marah', teks: 'Alatnya padam! Tempat ini mulai runtuh. Semua, ke portal!' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Tunggu... Arka kenapa? Bukannya dia harusnya kembali normal?' },
      { siapa: 'arka', wajah: 'marah', aksi: 'hampaMenarik', teks: 'LEPASKAN AKU! AKU TIDAK MAU LENYAP!' },
    ] },
    // sesudah sinema ARKA_TERSEDOT (Arka lenyap, dimensi mulai runtuh)
    runtuh: { baris: [
      // usulan Claude 21-12-2026: satu baris pendek, Lendi terguncang (ajakan kabur sudah di adegan akhir)
      { siapa: 'lendi', wajah: 'sedih', teks: 'Dia... hilang. Aku tidak tahu akan begini...' },
    ] },
    // Kepulangan: proyeksi Kirana di ruang bawah Benteng Kelabu; ditampilkan di atas peta aliran tugu yang pulih
    pulang: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', peta: 'pulih', teks: 'Syukurlah kalian selamat! Portalnya langsung hancur begitu kalian keluar. Untung aku sempat memanggil para Penjaga.' },
      { siapa: 'lendi', wajah: 'senang', peta: 'pulih', teks: 'Ratu, aku tadi takut sekali! Tapi kristalnya masuk... dan Arka... pokoknya, kita berhasil!' },
      { siapa: 'ratu', wajah: 'sedih', peta: 'pulih', teks: 'Aku hanya ingin mengantar kalian pulang. Tanpa sadar, Gerbang yang kubuka justru membebaskan Sang Pemudar.' },
      { siapa: 'lendi', wajah: 'biasa', peta: 'pulih', teks: 'Arka yang menjebak kita, Ratu. Kalau kamu tidak memanggil para Penjaga, kami belum tentu selamat.' },
      { siapa: 'ratu', wajah: 'senang', peta: 'pulih', teks: 'Terima kasih, Lendi. Terima kasih, semuanya. Arunika selamat berkat kalian.' },
    ] },
    // Ending. Baris narator (kisah) = usulan Claude untuk montase & gambar terakhir yang di NASKAH tanpa dialog.
    tamat: { latar: 'istana', musik: 'lembah', baris: [
      // pemilik 21-12-2026 (usulan Claude): pamitan di Gerbang dulu, baru epilog (dulu Lendi sudah pulang ke Lembah Bunga
      // lalu muncul lagi di Gerbang). Tiap baris epilog punya gambar sendiri: pulih = 'warna' | 'goblin' | 'lembah' (perbatasan.js)
      { siapa: 'ratu', wajah: 'senang', gerbang: 'buka', teks: 'Kalian datang sebagai orang asing. Hari ini, seluruh Arunika berutang budi pada kalian.' },
      { siapa: 'ratu', wajah: 'senang', gerbang: 'buka', teks: 'Sekarang saatnya aku menepati janji. Gerbang sudah siap. Selamat jalan, para pahlawan.' },
      { siapa: 'lendi', wajah: 'senang', gerbang: 'buka', teks: 'Kalau kalian datang lagi, cari aku di Lembah Bunga, ya. Masih banyak tempat bagus yang belum kita datangi!' },
      { siapa: 'kisah', latar: 'pulih', pulih: 'warna', teks: 'Kabut Kelabu sirna. Warna-warna Arunika kembali.' },
      { siapa: 'kisah', latar: 'pulih', pulih: 'goblin', teks: 'Di Timur, Raja Goblin sibuk memperbaiki Goblinator. Konon, kali ini ia memesan kapak yang lebih kecil.' },
      { siapa: 'kisah', latar: 'pulih', pulih: 'lembah', teks: 'Di Lembah Bunga, Lendi akhirnya pulang menemui teman lamanya.' },
      { siapa: 'golem', wajah: 'senang', latar: 'pulih', pulih: 'lembah', teks: 'Lendi! Jadi, sekarang kau sudah punya patung?' },
      { siapa: 'lendi', wajah: 'senang', latar: 'pulih', pulih: 'lembah', teks: 'Belum! Tapi sini, duduk dulu. Aku punya banyak cerita. Panjang, lho!' },
    ] },
  },
  // KREDIT (perbatasan.js KREDIT), diputar sesudah perbatasan.tamat. Ilustrasi monumen & patung Lendi tetap di kiri layar,
  // teks bergulir di kanan. Ketukan hanya mempercepat guliran; "Lewati" melompat ke penutup. `akhir` lalu tampil besar dan
  // bertahan sampai pemain mengetuk (baru setelah jeda), supaya gambar monumen tidak hilang karena satu ketukan.
  // `tim` (pemilik Tanda: peran & Warisan tiap pemain) dan `perjalanan` (lokasi + bos tiap level) diisi otomatis dari permainan.
  // Teks di bawah = usulan Claude, silakan diubah. Bagian baru: tambahkan { judul, baris: [[nama, keterangan], ...] } ke `tambahan`.
  kredit: {
    judul: 'Empat Penjuru',
    tim: 'Para Pemilik Tanda',
    tokoh: { judul: 'Para Tokoh', baris: [
      ['Lendi', 'pembawa tas paling setia'],
      ['Kirana', 'Ratu Arunika'],
      ['Golem Lumut', 'penjaga bunga Lembah Bunga'],
      ['Raja Goblin', 'pemilik kapak TERBESAR se-Arunika'],
      ['Tirta', 'Penjaga Agung Selatan'],
      ['Senja', 'Penjaga Agung Barat'],
      ['Himawan', 'Penjaga Agung Utara'],
      ['Fajar', 'Penjaga Agung Timur'],
      ['Arka', 'pahlawan yang memilih tinggal'],
      ['Sang Pemudar', 'yang ingin memudarkan warna'],
    ] },
    perjalanan: 'Perjalanan',
    // mis. { judul: 'Dibuat oleh', baris: [['Nama', 'cerita & ide']] }
    tambahan: [],
    penutup: 'Terima kasih sudah bermain bersama.',
    akhir: 'Empat Penjuru — Tamat.',
  },
};
