# Empat Penjuru — Dokumentasi Cerita

**Status:** fondasi dan alur utama disepakati; siap menjadi acuan pengembangan naratif.  
**Ruang lingkup:** prolog, Level 1–11, penutup, sejarah dunia, karakter, dan kaitan cerita dengan gameplay.

**Revisi peta dan istana:** geografi, perjalanan kembali ke pusat, pertemuan fisik Kirana serta persinggahan setelah Level 3, 5, 7 dan 9 telah disepakati. Pemisahan lokasi Gerbang istana, Tugu Gerbang, segel Sang Pemudar dan portal Dimensi Perbatasan juga ditetapkan. Acuan desain visual dan menu: `PETA_ARUNIKA.md`.

**Revisi ending (ditetapkan pemilik 17-12-2026):** Raja Goblin mengira bekerja untuk Sang Pemudar, padahal yang selalu menemuinya adalah "si penyihir berjubah". Formasi empat penjuru berasal dari perang pertama dan ditanam lewat cerita Penjaga. Akhir Level 11 menjadi fase gameplay tanpa game over, "Buka jalan untuk Lendi", menggantikan adegan pemain tumbang. Perangkat Arka dilindungi medan penyedot Tanda, sehingga hanya Lendi yang tak memiliki Tanda dapat memasang kristal. Lihat Bagian 3, 4.6, 6 (Level 2, 3, 8, 9, 11), 7.2 dan 8.

**Revisi ending kedua (ditetapkan pemilik 17-12-2026, menggantikan sebagian revisi di atas).** Prinsipnya: *jangan bikin pemain bingung*. Medan penyedot Tanda, pilar Hampa, fase "Buka jalan untuk Lendi" dan potongan adegan Kirana memanggil Penjaga **dihapus**. Yang tetap: Raja Goblin dan "utusan berjubah", serta formasi empat penjuru dari perang pertama. Alur baru:

1. Instruksi Kirana di Level 10 tidak menunjuk siapa pun; Lendi memegang kristal karena tugasnya membawa barang.
2. Arka pergi ke portal bukan untuk kabur, melainkan melanjutkan tujuannya: mengambil kekuatan Hampa demi keabadian.
3. Setelah kalah, Arka kehilangan akal. Tujuannya berubah dari keabadian menjadi menghapus semua warna di seluruh negeri.
4. Lendi panik, lalu keempat Penjaga datang sebagai kejutan.
5. Lendi memutuskan sendiri. Gameplay "Tahan perhatian Arka" menjadi pengalih perhatian: tanpa bar HP dan tanpa game over.
6. Kejutan "Apa kamu melupakan sesuatu?", lalu penjelasan singkat di Kepulangan.

Ditambah aturan kosakata (Bagian 1.2) dan cameo Golem pada montase Level 10. Lihat Bagian 1.2, 4, 6 (Level 10, 11, Penutup), 7 dan 8.

Dokumen ini menjadi acuan naratif bagi pengembang. Bagian **Fondasi** memuat arah cerita yang telah dibahas dan diterima. Alur jebakan Level 10, pertahanan dan perpindahan Penjaga, pertarungan terakhir serta aksi Lendi adalah keputusan cerita. Dialog contoh, nama kerja, bentuk arena, dan koreografi merupakan rincian fleksibel yang masih dapat disempurnakan. Jangan menganggapnya sebagai perintah untuk langsung mengubah kode atau sebagai daftar fitur yang sudah diimplementasikan.

## 1. Fondasi cerita

Empat Penjuru adalah action RPG petualangan fantasi kooperatif berlatar negeri Arunika. Empat Penjaga Agung yang seharusnya melindungi negeri dirasuki Kabut Kelabu. Para pahlawan dari dunia lain dipanggil melalui Gerbang Empat Penjuru untuk memulihkan sepuluh tugu, membebaskan para Penjaga, dan menghentikan sumber bencana.

Seratus tahun sebelumnya, empat pahlawan legendaris pernah menyelamatkan negeri dari Sang Pemudar. Tiga kembali ke dunia asal; seorang Penyihir memilih tinggal. Ia berjasa bagi Arunika, tetapi kemudian tergoda oleh keabadian dan kekuatan Hampa. Pengkhianatannya menjadi penyebab utama bencana kedua. Identitas dan perannya terungkap bertahap, bukan dalam prolog.

Pemain memurnikan tugu kesepuluh tanpa bos penjaga tugu. Ritual pembukaan Gerbang pulang ternyata membebaskan Sang Pemudar akibat jebakan Arka. Pemain menghadapi Sang Pemudar di Level 10, kemudian Penyihir pengkhianat di Level 11. Level terakhir menjadi puncak petualangan sekaligus kesempatan menikmati sepuluh slot upgrade yang telah diperoleh. Ratu Kirana dan Lendi berperan langsung dalam penyelesaian konflik, tanpa mengambil alih perjuangan pemain.

### 1.1 Prinsip naratif

- Cerita mudah diikuti, dengan sebab-akibat yang jelas, motivasi antagonis yang konsisten, dan tujuan pemain yang konkret.
- Judul Empat Penjuru bermakna geografis, mitologis, dan tematis: empat penjuru negeri, empat Penjaga Agung, empat peran, dan perjalanan untuk memulihkan keseimbangan Arunika.
- Sang Pemudar dan Penyihir pengkhianat adalah antagonis yang bertindak atas ambisi mereka. Tidak semua penjahat perlu ditebus atau dijelaskan sebagai korban kesepian.
- Tidak semua misteri kuno perlu dijelaskan. Asal-usul Gerbang, Tugu, dan ramalan boleh tetap menjadi misteri; fungsi yang menentukan jalannya konflik harus jelas.
- Ritual berkumpul di tugu untuk memperoleh kekuatan merupakan identitas permainan dan bagian penting dari cerita. Mekanik lain tidak wajib memiliki penjelasan metafisik.
- Pertahankan nuansa petualangan yang cerah, humor Lendi dan Raja Goblin, serta adegan serius pada saat yang tepat. Hindari ceramah moral dan eksposisi panjang.
- Pemain adalah pahlawan tanpa dialog tetap. Jangan bergantung pada jumlah empat pemain manusia atau komposisi empat peran berbeda.

### 1.2 Kosakata untuk pemain (ditetapkan 17-12-2026)

Dialog pendek tidak boleh memuat banyak istilah. Satu benda punya satu nama di semua dialog. Nama kerja di dokumen ini (Tugu Penghubung, Tugu Gerbang, Kristal Jangkar, perangkat, jangkar penstabil) boleh dipakai pengembang, tetapi **tidak muncul di dialog**.

| Kata di dialog | Artinya | Catatan |
|---|---|---|
| **tugu** | kesepuluh tugu | Jangan "Tugu Segel", "Tugu Penghubung", atau "Tugu Gerbang" di dialog. Penanda urutan boleh ("tugu terakhir", "tugu kesepuluh"). |
| **segel** | penjara Sang Pemudar | Hanya untuk itu, tidak untuk tugu. |
| **Tanda** | Tanda Penjuru di tangan pahlawan | "Tanda Penjuru" lengkap cukup sesekali. |
| **Kabut** | Kabut Kelabu | |
| **Gerbang** | Gerbang Empat Penjuru di istana | jalan datang dan pulang pahlawan |
| **portal** | jalan ke dunia Arka di bawah Benteng Kelabu | Bukan "Gerbang". |
| **kristal** | artefak dari rawa | Jangan "Kristal Jangkar". |
| **alat** | alat penelitian Arka di Level 11 | Jangan "perangkat", "soket", atau "jangkar". |
| **Hampa** | kekuatan di balik retakan | Disebut sejak prolog: sumber kekuatan Sang Pemudar (pemilik 19-12-2026; dulu baru mulai Level 10). |

"Dimensi Perbatasan" hanya muncul sebagai judul tempat Level 11, tidak diucapkan tokoh. "Seratus tahun" / "seabad" (pemilik 19-12-2026; dulu dua ratus, bukan seribu). Dialog yang sudah ada di kode diselaraskan pada Tahap 7B.

## 2. Dunia dan aturan cerita

### 2.1 Arunika dan Empat Penjaga Agung

Arunika memiliki empat sumber kekuatan alam. Masing-masing dijaga oleh makhluk kuno yang sangat kuat. Ancaman utama dalam kedua peperangan adalah kekuatan para pelindung itu sendiri ketika mereka dirasuki.

| Penjuru | Penjaga Agung | Wujud | Dampak ketika dirasuki |
|---|---|---|---|
| Selatan | Tirta | Penyu Karang | Air pasang ekstrem, ombak dan banjir |
| Barat | Senja | Sfinks Pasir | Badai pasir, kekeringan, panas |
| Utara | Himawan | Beruang Es | Badai salju, pembekuan, longsoran |
| Timur | Fajar | Rajawali Badai | Angin dahsyat, petir, kerusakan pulau awan |

Golem Lumut dan Beringin Murung merupakan pelindung lokal, bukan Penjaga Agung tambahan. Mereka dapat dirasuki dan dimurnikan. Raja Goblin adalah penjahat yang secara sadar bekerja sama dengan pihak yang memanfaatkan Kabut. Makhluk yang terbentuk dari Kabut dapat buyar ketika dikalahkan.

### 2.2 Sepuluh Tugu Penjuru / Tugu Segel

Sepuluh tugu merupakan peninggalan kuno yang telah ada jauh sebelum peperangan pertama. Delapan berada di empat penjuru (masing-masing Penjaga Agung menjaga dua), dan dua lainnya berada di wilayah pusat.

Fungsi awalnya adalah menyalurkan dan menyeimbangkan energi alam Arunika. Jaringan ini dapat dicemari untuk menyebarkan Kabut, termasuk kepada Penjaga Agung yang terhubung dengannya. Setelah perang pertama, jaringan dimanfaatkan untuk mengurung Sang Pemudar, sehingga tugu dikenal sebagai **Tugu Segel**.

Rancangan pembagian tugu:

| Wilayah | Tugu | Level |
|---|---|---|
| Pusat | Tugu Penghubung dan Tugu Gerbang | 1 dan 10 |
| Selatan | Dua tugu wilayah Selatan | 2 dan 3 |
| Barat | Dua tugu wilayah Barat | 4 dan 5 |
| Utara | Dua tugu wilayah Utara | 6 dan 7 |
| Timur | Dua tugu wilayah Timur | 8 dan 9 |

Nama Tugu Penghubung dan Tugu Gerbang merupakan nama kerja. Pembagian wilayah telah ditetapkan: satu daratan utama dengan pusat kerajaan, empat penjuru dan Pulau Awan terapung di Timur. Lembah Bunga berada di pusat, Hutan Gugur merupakan awal perjalanan ke Selatan. Istana Kirana dan Benteng Kelabu sama-sama berada di kawasan pusat tetapi terpisah jelas. Gerbang Empat Penjuru berada di halaman istana; Tugu Gerbang di Benteng Kelabu menghubungkan energi menuju Gerbang, bukan Gerbang fisik itu sendiri. Arah perjalanan peta lokal mengikuti arah dominan pada peta dunia, tidak harus selalu ke kanan. Desain peta, menu dan jalur perjalanan mengikuti `PETA_ARUNIKA.md`.

Tugu Penghubung menyatukan jaringan energi; Tugu Gerbang mengatur penyaluran energi jaringan menuju Gerbang Empat Penjuru di istana. Segel Sang Pemudar berada di Benteng Kelabu, terhubung dengan jaringan tetapi bukan Tugu Gerbang itu sendiri. Arka menyabotase jalur penyaluran di Benteng Kelabu, bukan memindahkan Gerbang atau merusak istana. Tugu utama sebuah penjuru berhubungan erat dengan Penjaga Agung setempat. Delapan tugu penjuru tidak harus memiliki nama atau fungsi teknis yang berbeda satu per satu.

**Pertahanan jaringan (ditetapkan).** Setiap Penjaga dapat menyalurkan energi murni ke dua tugu wilayahnya untuk membendung pencemaran. Karena jaringan saling terhubung, gabungan empat aliran itu turut melindungi kedua tugu pusat. Energi tersebut menahan Kabut, bukan memberi daya tambahan kepada Sang Pemudar. Tugu dapat berkedip dan merembeskan sedikit Kabut, tetapi tidak padam sepenuhnya; penyebaran ke wilayah dan perasukan ulang dicegah selama pertahanan bertahan. Penjaga tidak dapat menahan serangan itu selamanya. Kirana mengoordinasikan pertahanan melalui proyeksi, bukan menggantikan kekuatan para Penjaga.

**Perpindahan Penjaga (ditetapkan).** Penjaga Agung dapat berpindah secara fisik melalui jaringan tugu ketika kesepuluh tugu aktif dan jaringan stabil. Kemampuan ini khusus Penjaga, tidak dapat dipakai ketika jaringan tercemar, belum lengkap atau sedang diperebutkan. Tirta memperkenalkannya singkat pada Level 3. Setelah Sang Pemudar kalah, jaringan pulih dan keempat Penjaga dapat muncul dari tugu kesepuluh ketika dipanggil Kirana. Mereka kemudian menyeberang portal fisik ke Dimensi Perbatasan; ini bukan teleportasi langsung lintas dimensi.

### 2.3 Gerbang dan Tanda Penjuru

Legenda kuno menyebutkan bahwa apabila pelindung empat penjuru berbalik menjadi ancaman, Gerbang Empat Penjuru dapat dibuka untuk memanggil pahlawan dari dunia lain. Tanda Penjuru muncul pada punggung tangan setiap pahlawan saat mereka melewati Gerbang. Bentuknya menyerupai tato kuno berbentuk lingkaran: sembilan simbol luar (tiga ATK, tiga DEF, tiga SKILL) dan satu simbol inti untuk Warisan Legenda. Saat pemanggilan, seluruh slot upgrade belum aktif; Tanda sendiri tetap dapat berpendar sebagai tanda kekuatan awal. Setiap upgrade membangkitkan simbol yang bersesuaian; simbol lama tetap aktif. Bentuk visual dan animasi mengikuti `HUD_TANDA_PENJURU.md`. Kerajaan mengetahui ritual pemanggilan, tetapi tidak harus mengetahui pencipta Gerbang maupun asal-usul legenda.

Tanda memberi kemampuan awal sesuai peran (Ksatria, Pemanah, Penyihir, Penyembuh), ketahanan terhadap pengaruh perasukan Kabut, serta kemampuan menerima energi tugu. Ketahanan bukan kekebalan terhadap semua serangan atau efek Kabut.

Ketika seluruh anggota rombongan berkumpul di tugu, Tanda mereka bersinar dan memurnikan tugu. Energi yang telah murni membangkitkan sebagian potensi Tanda. Ritual berlaku untuk rombongan yang ada, termasuk permainan solo, tanpa mengharuskan empat orang atau empat peran berbeda.

Tugu dimurnikan **sebelum pertarungan bos** pada Level 1–10. Khusus Level 10, tidak ada bos penjaga tugu; Sang Pemudar baru bebas setelah percobaan membuka Gerbang pulang. Makhluk yang sudah dirasuki tidak otomatis terbebas saat tugu menyala: Kabut yang tertanam di tubuhnya masih harus dilemahkan melalui pertarungan. Dengan demikian, upgrade sebelum bos tidak bertentangan dengan cerita pembebasan Penjaga.

- Satu tugu membuka satu slot/kesempatan upgrade; total sepuluh hingga Level 10.
- Pemain memilih pengembangan ATK, DEF, atau SKILL sesuai sistem upgrade. Warisan Legenda merupakan bentuk kemampuan tertinggi yang ditemukan empat pahlawan terdahulu, bukan dua belas pahlawan yang berbeda. Ketentuan syarat dan efek upgrade mengikuti dokumentasi mekanik/upgrade.
- Kesepuluh kesempatan tersedia sebelum pertarungan Sang Pemudar. Tidak ada tugu atau upgrade kesebelas. Kekuatan yang telah dibangkitkan tersimpan dalam Tanda dan tetap berfungsi di Dimensi Perbatasan.
- Ritual pemanggilan darurat dapat mendatangkan pahlawan meskipun jaringan belum pulih; pembukaan jalan pulang yang stabil memerlukan sepuluh tugu yang telah dipulihkan. Sumber energi persis ritual pemanggilan boleh tetap menjadi misteri. Pada Level 10 Arka diam-diam mengalihkan energi ritual pembukaannya untuk memecahkan segel, sehingga Gerbang gagal terbuka. Gerbang pulang baru berhasil dibuka pada ending setelah ancaman dan sabotase dihentikan. Kirana berjanji mengusahakan kepulangan mereka; jangan menyatakan mereka otomatis pulang tepat saat tugu kesepuluh menyala.

### 2.4 Kabut Kelabu, Hampa, dan Dimensi Perbatasan

**Hampa** adalah wilayah/kekuatan asing di luar Arunika. Asal-usul dan sifat akhirnya tidak perlu diungkap sepenuhnya. Tidak perlu memperkenalkan dewa atau penjahat baru dari Hampa.

**Kabut Kelabu** merupakan sarana yang ditemukan Sang Pemudar untuk memanfaatkan Hampa, merasuki makhluk, dan mencemari jaringan tugu. Kabut menghilangkan warna dan mengacaukan kehidupan. Sang Pemudar dan Arka menggunakannya dengan sengaja.

**Dimensi Perbatasan** berada di antara Arunika dan Hampa. Ia memiliki ruang terbuka, langit, daratan dan gravitasi, meskipun bentuknya tidak stabil. Pecahan lanskap dari berbagai penjuru Arunika hadir di sana. Hampa murni berada di balik retakan dan sangat berbahaya; arena final bukan ruang bawah tanah maupun bagian dalam Hampa murni.

Terdapat dua hubungan yang berbeda dan tidak boleh tertukar:

1. Portal antara Arunika dan Dimensi Perbatasan, digunakan rombongan untuk masuk dan pulang.
2. Hubungan penyerapan energi antara Dimensi Perbatasan dan Hampa, dibangun/dimanfaatkan Arka untuk memperoleh kekuatan.

Gerbang Empat Penjuru yang menghubungkan Arunika dengan dunia asal pahlawan juga berbeda dari portal Dimensi Perbatasan. Penutupan celah Hampa tidak berarti Gerbang kepulangan ikut hancur.

## 3. Sejarah Arunika (informasi untuk pengembang, bukan seluruhnya untuk prolog)

1. **Zaman kuno.** Empat Penjaga Agung, sepuluh Tugu Penjuru, Gerbang dan legenda pemanggilan sudah ada. Arunika hidup dalam keseimbangan.
2. **Munculnya Sang Pemudar.** Ia menginginkan kekuatan seluruh penjuru. Karena tidak mampu menundukkan para Penjaga secara langsung, ia menemukan cara menggunakan Hampa dan Kabut untuk mencemari jaringan tugu.
3. **Bencana pertama.** Keempat Penjaga dirasuki. Pasukan kerajaan tidak mampu melawan mereka; makhluk dan prajurit Arunika juga rentan terhadap perasukan.
4. **Pemanggilan pertama.** Kerajaan mengandalkan legenda dan memanggil empat pahlawan. Tanda Penjuru memungkinkan mereka melawan Kabut, memurnikan tugu, dan mengembangkan kekuatan tempur.
5. **Kemenangan pertama.** Empat pahlawan memulihkan kesepuluh tugu dan membebaskan para Penjaga. Bersama mereka, Sang Pemudar dikalahkan. Ia dapat memperoleh kembali kekuatannya selama masih terhubung dengan Hampa; karena belum dapat dimusnahkan secara permanen, ia dikurung menggunakan jaringan tugu. Penguncian itu dilakukan dengan **formasi empat penjuru**: keempat Penjaga mengepungnya dari arah masing-masing, masing-masing membawa satu kekuatan alam Arunika, sementara empat pahlawan bertarung di tengah. Formasi melekat pada para Penjaga, bukan pada tempat tertentu, dan hanya dapat dibentuk bila keempatnya bebas dan dapat hadir bersama.
6. **Perpisahan.** Tiga pahlawan kembali ke dunia asal. Pahlawan Penyihir, bernama Arka (nama kerja), memilih tinggal karena betah, memiliki kehidupan yang bermakna di Arunika, dan merasa tidak mempunyai tempat di dunia asal. Keputusan ini awalnya tulus dan tidak disebabkan niat jahat.
7. **Zaman kedamaian.** Arka menjadi penyihir dan peneliti kerajaan yang berjasa. Ia mempelajari tugu, Kabut, Gerbang, dan usia panjang Penjaga Agung. Sebagian hasil penelitiannya diwariskan dan benar-benar berguna bagi Arunika.
8. **Godaan dan pengkhianatan.** Ketika menyadari dirinya menua dan kekuatan Tanda mencapai batas, Arka mulai mendengarkan tawaran Sang Pemudar dari balik segel. Ia menginginkan keabadian dan kekuatan yang melampaui para Penjaga. Ia secara sadar membuat perjanjian untuk melemahkan segel dengan imbalan pengetahuan tentang Hampa. Keduanya berniat memanfaatkan satu sama lain.
9. **Hilangnya sang peneliti.** Arka berhasil memperpanjang usia melalui Hampa, lalu menghilang dari kehidupan publik. Kerajaan tidak mengetahui keberadaannya; catatan penelitiannya tertinggal. Tanda miliknya tercemar, sehingga tidak mampu memurnikan tugu sebagaimana dahulu.
10. **Bencana kedua.** Setelah waktu yang lama, rencana Arka dan Sang Pemudar membuat segel kembali rusak. Raja Goblin tergoda tawaran kekuasaan dan membantu sabotase. Kabut kembali merasuki Penjaga Agung. Arka membutuhkan pahlawan baru yang mampu memurnikan jaringan. Ia diam-diam memodifikasi jalur energi Tugu Gerbang agar ritual kepulangan mengalirkan energi penuh ke segel dan membebaskan Sang Pemudar; ia mengandalkan para pahlawan untuk mengalahkan Sang Pemudar sehingga dapat menyerap kekuatannya.
11. **Pemanggilan kedua.** Ratu Kirana membuka Gerbang berdasarkan legenda dan pengalaman perang pertama. Para pemain datang tanpa mengetahui pengkhianatan Arka.

Perang pertama terjadi 200 tahun sebelum masa sekarang. Waktu tepat Arka mulai berkhianat, menghilang, serta cara memperpanjang usia belum perlu ditetapkan.

## 4. Tokoh

### 4.1 Para pahlawan (pemain)

Tokoh utama dan pelaku kemenangan tempur. Mereka memperoleh kekuatan secara bertahap, bukan sudah menjadi petarung sempurna ketika datang. Jangan menuliskan dialog tetap atau tindakan yang mengasumsikan kelas tertentu hadir. Dalam narasi sejarah, empat pahlawan pertama memang mewakili empat peran; rombongan pemain saat ini bebas memilih komposisi.

### 4.2 Ratu Kirana

Pemimpin Arunika yang memanggil para pahlawan. Berada di istana; menyambut mereka secara fisik pada prolog, persinggahan istana setelah Level 3, 5, 7 dan 9, serta ending. Di lapangan ia berkomunikasi melalui proyeksi sihir. Hangat, terkadang gugup dan humoris, tetapi kompeten dan berani mengambil keputusan.

Kirana bukan hanya pemberi tugas. Ia ikut menyelidiki penyebab bencana melalui laporan lapangan serta catatan dan barang asli yang Lendi serahkan ketika rombongan singgah di istana. Ia memeriksa arsip kerajaan di sela perjalanan berikutnya. Lendi tetap membawa kristal setelah Kirana memeriksanya. Hasil penelitian Penyihir legendaris benar-benar membantu usahanya. Pada awalnya ia tidak mengetahui bahwa Arka masih hidup dan menjadi pengkhianat. Ia boleh berharap sang peneliti bisa ditemukan untuk membantu mereka. Kirana hanya tahu kelemahan makhluk yang ia kenal (Golem, Penjaga, penghuni wilayah Arunika). Untuk musuh asing (Cermin Kelabu, Goblinator) petunjuk diucapkan sebagai pengamatan saat itu atau oleh Lendi (pemilik 21-12-2026).

Menjelang Level 11, Kirana menggabungkan temuan sepanjang perjalanan, menjelaskan fungsi benda kunci, dan memberi strategi mengakhiri ancaman Arka. Ia mengetahui proyeksinya tidak bisa mencapai dimensi lain dan menyampaikan instruksi terakhir sebelum rombongan masuk. Pada Level 10 ia sigap menghubungi Penjaga di wilayah masing-masing untuk mempertahankan jaringan. Setelah jaringan pulih, ia mengawasi portal dari Arunika; saat portal bergetar hebat akibat Arka yang kehilangan akal, ia memanggil keempat Penjaga untuk membantu secara langsung. Ini tidak memerlukan komunikasi dengan rombongan di dalam dimensi. **Pemanggilan itu tidak ditampilkan saat kejadian** (kedatangan Penjaga adalah kejutan bagi pemain); Kirana baru menceritakannya di Kepulangan.

### 4.3 Lendi

Lendi adalah lendir kecil, sahabat Golem Lumut di Lembah Bunga. Ia mendapatkan kemampuan berbicara setelah sering berada di dekat tugu; penyebab pastinya tetap misterius. Ia tidak memiliki Tanda Penjuru dan bukan pahlawan yang dipanggil Gerbang.

Lendi menyukai kisah pahlawan terdahulu. Ia ingin ikut menyelamatkan Arunika dan memiliki patung bersama para pahlawan. Karena tidak bisa bertarung, ia diterima sebagai pembawa barang. Kirana secara konsisten mempercayainya untuk menjaga perlengkapan, termasuk artefak penelitian yang nantinya menjadi kunci kemenangan.

Karakter: lucu, banyak bertanya, mudah panik dan sering bersembunyi saat bertarung, tetapi tidak meninggalkan rombongan. Kemampuan alami lendir (tubuh lentur, melewati celah sempit, membawa barang) boleh diperkenalkan melalui humor dan kejadian kecil. Jangan memberinya kemampuan tempur baru atau mengungkap bahwa ia sebenarnya makhluk terpilih pada akhir cerita.

Lendi mendengarkan instruksi Kirana sebelum masuk Level 11. Instruksi itu tidak menunjuk siapa pun; Lendi hanya diminta menjaga kristal. Pada akhir Level 11, setelah Arka kehilangan akal dan semua pahlawan terpental, **Lendi memutuskan sendiri** untuk memasang kristal. Ia mengendap ke alat sementara para pahlawan menyibukkan Arka dan para Penjaga membelenggunya. Inilah puncak perkembangan wataknya: si penakut yang selalu bersembunyi akhirnya bertindak tanpa disuruh. Keberhasilannya lahir dari penanaman sejak Level 1 (pembawa barang, pandai bersembunyi, tubuh lentur, diremehkan Arka), bukan dari kekuatan baru. Arka tidak pernah menganggapnya ancaman, jadi tidak pernah mengawasinya.

Tidak perlu cerita lanjutan khusus tentang Lendi setelah kemenangan. Impian patung dapat dipenuhi melalui gambar penutup singkat bersama patung para pahlawan (usulan visual), tanpa epilog tambahan yang panjang.

### 4.4 Sang Pemudar

Penjahat asli sejak perang pertama. Ambisinya menguasai Arunika dan menyerap kekuatan keempat Penjaga. Ia menggunakan Kabut sebagai sarana pengendalian, membisikkan tawaran kepada pihak luar saat tersegel, dan memanfaatkan ambisi Arka serta Raja Goblin.

Ia mengira dapat memperalat Arka untuk memperoleh kebebasan. Setelah kalah di Level 10, Arka mengkhianatinya dan menyerap kekuatannya. Sang Pemudar **lenyap** saat diserap; tidak perlu kembali sebagai individu atau bos tersendiri pada Level 11. Kekuatan yang dicuri Arka tetap ada sampai akhir.

### 4.5 Arka — Pahlawan Penyihir legendaris

Mantan pahlawan pertama, penyihir kerajaan dan peneliti yang pernah sungguh-sungguh berjasa. Keputusannya tinggal di Arunika tidak langsung berarti pengkhianatan. Ia berubah karena ingin mempertahankan kehidupan, kekuasaan, dan kekuatan yang diperolehnya. Ia menyadari konsekuensi melemahkan segel, tetapi memilih melakukannya.

Ia memahami seluruh bentuk kekuatan Penyihir legendaris, mengembangkan sihir selama masa hidup panjangnya, mempelajari Hampa, dan akhirnya menyerap Sang Pemudar. Ia menjadi lawan terakhir yang melampaui kemampuan satu kelas pemain biasa.

Rencana: manfaatkan pahlawan baru untuk membebaskan para Penjaga dan memurnikan jaringan; alihkan energi ritual pembukaan Gerbang pulang agar Sang Pemudar bebas, lalu manfaatkan kekalahan Sang Pemudar di tangan pemain; rebut kekuatan Sang Pemudar, lalu gunakan Dimensi Perbatasan untuk mengakses Hampa dan menyerap energi dalam skala jauh lebih besar. Ia ingin menjadi makhluk yang tidak dapat ditandingi lagi.

Arka tidak perlu diberi penebusan. Setelah kalah dalam pertarungan, ia menolak menerima kekalahan, menyerap Hampa tanpa pembatas dan **kehilangan akal**. Tujuannya bergeser: semula hanya ingin hidup abadi, kini ia ingin menghapus semua warna di seluruh negeri, karena itulah sifat utama Hampa. Pergeseran ini membuat ancaman terakhir terasa sebesar mungkin dan berlawanan langsung dengan perjalanan pemain yang memulihkan warna. Tindakan Lendi memutus alat yang menopangnya dan ia lenyap ditelan Hampa.

Pada Level 10 Arka **tidak kabur** ke portal. Ia melanjutkan tujuannya: kekuatan Sang Pemudar baru langkah pertama, dan di balik portal ada Hampa yang ia yakini memberi keabadian.

### 4.6 Tokoh pendukung

- **Golem Lumut:** penjaga lokal yang dirasuki pada Level 1. Setelah dibebaskan, ia kembali menjaga lembah dan berpisah baik-baik dengan sahabatnya Lendi. Janjinya menjaga lembah ditepati: pada montase pertahanan Level 10 ada cameo ±2 detik, Golem memeluk tugu Lembah Bunga yang berkedip, tanpa dialog.
- **Raja Goblin:** antagonis berulang yang sombong dan lucu, sadar bekerja sama dengan pihak yang menjanjikan kekuasaan. Kabur pada Level 2, kembali bersama Goblinator pada Level 8. Ia memberi informasi karena kepentingannya sendiri dan/atau karena dikhianati, bukan karena semua penjahat wajib bertobat. **Ia mengira bekerja untuk Sang Pemudar**, padahal yang selalu datang menemuinya adalah "si penyihir berjubah" (Arka), yang mengaku sebagai utusan Sang Pemudar. Raja Goblin tidak pernah bertemu Sang Pemudar sendiri. Petunjuknya pada Level 8 jujur menurut sepengetahuannya, tetapi menyesatkan: pemain dan Kirana mencari "utusan" Sang Pemudar, bukan pahlawan lama.
- **Empat Penjaga Agung:** menyimpan ingatan perang pertama dan memberikan informasi bertahap setelah dimurnikan. Mereka menjadi sekutu dalam klimaks. Di Level 10 mereka membendung pencemaran dari wilayah masing-masing. Pada akhir Level 11, setelah pemain memenangkan boss fight dan Arka kehilangan akal, mereka datang tiba-tiba (dipanggil Kirana, diceritakan belakangan), lalu membelenggu Arka dengan formasi empat penjuru seperti pada perang pertama. Selama fase gameplay terakhir mereka hanya menahan, tidak menyerang. Mereka tidak menggantikan kemenangan tempur pemain dan tidak mengetahui rencana Lendi.

## 5. Pengungkapan misteri kepada pemain

Bagian ini mengatur kapan informasi boleh muncul. Nama Arka dan pengkhianatannya tidak boleh bocor melalui prolog, judul bab yang dilihat pemain, narator, nama dialog, potret, peta, atau ringkasan level sebelum saatnya.

| Tahap | Informasi yang diketahui pemain |
|---|---|
| Prolog | Dahulu empat pahlawan mengalahkan Sang Pemudar dan menyelamatkan Arunika. Kini segel retak dan bencana kembali terjadi. Tidak membahas nasib masing-masing pahlawan setelah perang. |
| Level 1–2 | Tanda, tugu, Kabut dan keberadaan pihak yang secara sengaja membantu sabotase. |
| Level 3 | Tirta mengenang bahwa tiga pahlawan pulang dan seorang Penyihir memilih tinggal; ia juga mengenalkan kemampuan Penjaga berpindah melalui jaringan yang pulih. Belum menyebut nama atau pengkhianatan. |
| Level 4 | Penemuan catatan seorang peneliti kerajaan yang menjelaskan jalur penyebaran Kabut. Pemain mulai mencari hasil penelitiannya sebagai solusi. |
| Level 5 | Senja atau arsip menghubungkan peneliti itu dengan Pahlawan Penyihir legendaris. Nama Arka baru boleh diperkenalkan. Ia masih dikenang sebagai pahlawan berjasa. |
| Level 6 | Penelitian Arka membantu menemukan bahwa aliran jaringan telah disabotase dengan sengaja. Belum membuktikan pelakunya. |
| Level 7 | Arka pernah meneliti hubungan antardimensi dan usia panjang Penjaga, kemudian hilang. Tidak ada kepastian apakah masih hidup. |
| Level 8 | Raja Goblin memberikan petunjuk mengenai pihak misterius yang membantunya. |
| Level 9 | Bukti mengarah pada seseorang yang sangat menguasai jaringan. Kirana mulai mempertimbangkan kemungkinan Arka masih hidup, tetapi identitas pelaku belum dikonfirmasi. |
| Level 10 | Ritual kepulangan gagal akibat jebakan, Sang Pemudar bebas dan dikalahkan. Arka muncul hidup, menyerap Sang Pemudar, dan mengungkap pengkhianatannya. Kirana menjelaskan rencana terakhir sebelum rombongan masuk portal. |
| Level 11 | Arka mengungkap ambisi serta alasan mengkhianati Arunika. Pemain menuntaskan konflik. |

Penelitian awal Arka harus benar-benar membantu pemain. Hindari membuat setiap catatan terdengar jahat, menyinggung keabadian secara berlebihan, atau memberi petunjuk yang begitu jelas sehingga misteri mudah tertebak sejak awal. Penelitian yang baik dapat beralih fungsi ketika peneliti mulai menyalahgunakannya.

## 6. Rancangan alur cerita per level

Setiap Level 1–10 memiliki satu tugu yang dimurnikan sebelum bos, satu kesempatan upgrade, pertarungan bos, dan perkembangan cerita. Tidak perlu menjadikan seluruh bagian berikut sebagai dialog literal. Gunakan dialog ringkas, aksi visual, dan narasi seperlunya.

**Persinggahan istana (ditetapkan).** Rombongan kembali ke istana setelah membebaskan setiap penjuru (Level 3, 5, 7 dan 9), kemudian berangkat ke penjuru berikutnya atau Benteng Kelabu. Gunakan transisi peta dan sinematik pendek, bukan level tambahan, perjalanan ulang yang dimainkan, upgrade, checkpoint atau mekanik inventaris baru. Kirana hadir fisik; proyeksi tetap digunakan di lapangan. Temuan dan informasi yang telah diperoleh menjadi bahan penelitiannya di sela perjalanan. Jangan memajukan pengungkapan misteri.

### Prolog — Pemanggilan kedua

Perlihatkan Arunika pada zaman damai, kemudian empat Penjaga Agung yang dirasuki dan bencana pada perang pertama. Empat siluet pahlawan datang melalui Gerbang; mereka menyelamatkan negeri dan menyegel Sang Pemudar. Jangan menceritakan siapa yang pulang, siapa yang tinggal, nama Arka, atau asal mula pengkhianatan.

Kini Kabut Kelabu kembali menyebar. Ratu Kirana membuka Gerbang Empat Penjuru di halaman istana dan menyambut rombongan secara fisik. Tanda bercahaya muncul di punggung tangan para pemain; perlihatkan ilustrasi tangan secara singkat, dengan semua slot upgrade belum aktif. Kirana menjelaskan tugas mereka: memulihkan kesepuluh tugu dan membebaskan Penjaga Agung sebelum menghadapi sumber bencana. Ia berjanji membantu rombongan kembali ke dunia asal setelah Arunika aman.

### Level 1 — Lembah Bunga

**Tugu:** pusat pertama, Tugu Penghubung (rancangan).  
**Bos:** Golem Lumut.  
**Perkembangan:** pengenalan ritual tugu, pertemuan Lendi, satu slot upgrade.

Lembah yang seharusnya penuh bunga mulai kehilangan warna. Kirana membimbing pemain menuju tugu pertama. Tanda menyala ketika semua berkumpul; para pahlawan merasakan kemampuan baru. Golem yang sedang dirasuki bangun dan menyerang. Setelah dikalahkan, ia kembali sadar.

Lendi keluar dari persembunyian dan menghampiri Golem, sahabatnya. Melalui percakapan singkat diketahui Lendi dapat berbicara entah karena apa setelah lama berada dekat tugu. Lendi mengenal kisah empat pahlawan dari cerita yang didengarnya. Ia bersemangat saat tahu rombongan adalah pahlawan baru dan meminta ikut karena ingin memiliki patung bersama mereka.

Kirana menanyakan apa yang dapat dilakukannya. Lendi tidak bisa bertarung, tetapi menawarkan diri sebagai pembawa barang. Kirana menerima tawarannya. Golem tetap tinggal menjaga lembah. Sejak Level 2, Lendi mengikuti rombongan.

### Level 2 — Hutan Gugur

**Tugu:** wilayah Selatan pertama.  
**Bos:** Raja Goblin.  
**Perkembangan:** bukti sabotase disengaja, dua slot upgrade.

Rombongan memasuki hutan dengan angin kuat, sarang tawon dan pasukan goblin. Raja Goblin mengaku mendapat janji kekuasaan dari Sang Pemudar jika tugu dipadamkan, disampaikan oleh seorang "utusan berjubah". Jangan menggambarkan sosok utusan itu secara jelas. Ia bersekutu secara sadar, tidak sekadar dirasuki. Pertahankan pidato sombongnya yang dipotong komentar Lendi.

Setelah tugu menyala dan Raja Goblin dikalahkan, ia melarikan diri sambil bersumpah kembali dengan senjata yang lebih besar. Kirana menyadari bencana ini bukan sekadar segel yang menua: seseorang sengaja membantu penyebaran Kabut. Lendi masih sibuk membayangkan ketenarannya kelak.

### Level 3 — Pantai Karang

**Tugu:** wilayah Selatan kedua, tugu utama Tirta.  
**Bos:** Tirta, Penjaga Agung Selatan.  
**Perkembangan:** Penjaga pertama dibebaskan; tiga slot upgrade.

Pantai dilanda pasang surut yang tidak wajar. Tugu dipulihkan, tetapi Tirta masih dirasuki dan harus dilawan. Setelah kalah, Penyu Karang yang besar dan lambat berbicara kembali sadar. Laut mulai tenang.

Tirta mengenang perang pertama. Ia menyebut sambil lalu bahwa dahulu keempat Penjaga mengepung Sang Pemudar dari empat penjuru (penanaman formasi untuk Level 11; jangan menjelaskannya sebagai rencana). Ia juga menyebut bahwa setelah kemenangan, tiga pahlawan pulang dan seorang Penyihir memilih menetap di Arunika. Informasi ini muncul sebagai kisah sejarah yang wajar, bukan petunjuk eksplisit bahwa Penyihir itu berkhianat. Lendi sangat antusias mendengar kisah para legenda. Tirta berjanji menjaga tugu Selatan dan membantu ketika dibutuhkan. Saat ditanya mengapa tidak ikut, ia menjelaskan bahwa Penjaga bisa berpindah melalui jaringan tugu, tetapi hanya setelah seluruh jaringan pulih dan stabil. Lendi boleh menanggapi dengan humor mengenai lambatnya Tirta.

**Persinggahan setelah Level 3 — Istana.** Kirana menerima laporan sabotase dan kesaksian Tirta tentang Penyihir yang menetap. Ia akan menelusuri arsip kerajaan, tanpa menyebut nama atau nasib penyihir. Rombongan berangkat ke Barat.

### Level 4 — Gua Kristal

**Tugu:** wilayah Barat pertama.  
**Bos:** Cermin Kelabu.  
**Perkembangan:** awal penyelidikan penelitian kuno, empat slot upgrade.

Kristal-kristal memantulkan cahaya dan sihir. Rombongan menemukan jejak penelitian lama, misalnya lembar catatan yang menjelaskan hubungan jaringan tugu dengan peredaran Kabut. Kirana mulai menelaahnya. Belum perlu menyebut nama Arka.

Cermin Kelabu menciptakan salinan kelabu dari peran yang hadir di tim. Melalui permukaan cermin dapat terlihat sekilas sosok Sang Pemudar. Setelah makhluk tersebut dikalahkan, rombongan memperoleh petunjuk tambahan. Lendi mulai membawa catatan dan barang penelitian, serta dapat menggunakan tubuh lenturnya untuk mengambil benda dari celah kecil. Ini menjadi penanaman alami untuk adegan final.

### Level 5 — Gurun Emas

**Tugu:** wilayah Barat kedua, tugu utama Senja.  
**Bos:** Senja, Penjaga Agung Barat.  
**Perkembangan:** identitas peneliti diketahui; lima slot upgrade.

Rombongan menghadapi panas, badai pasir dan pasir isap. Senja dapat memberikan teka-teki aneh akibat pengaruh Kabut sebelum pertarungan. Lendi menjawab dengan percaya diri meskipun keliru.

Setelah dimurnikan, Senja mengenali catatan yang dibawa rombongan. Ia menjelaskan bahwa peneliti tersebut adalah Pahlawan Penyihir legendaris yang memilih tinggal, bernama Arka. Ia dahulu membantu kerajaan mempelajari tugu dan memperbaiki negeri setelah perang. Kirana menyadari pentingnya mencari peninggalan penelitian lainnya. Arka tetap dipandang sebagai sosok berjasa.

**Persinggahan setelah Level 5 — Istana.** Lendi menyerahkan catatan asli dari Gua Kristal. Kirana membandingkan lambang penelitian dengan arsip kerajaan, menguatkan identitas Arka sebagai peneliti berjasa yang telah disebut Senja. Ia melanjutkan penelitian ketika rombongan berangkat ke Utara.

### Level 6 — Rawa Kunang

**Tugu:** wilayah Utara pertama.  
**Bos:** Beringin Murung.  
**Perkembangan:** bukti perubahan aliran energi, enam slot upgrade.

Rawa kehilangan cahaya karena Kabut. Kunang-kunang membantu penerangan; akar dan lumpur menjadi hambatan. Beringin Murung menyerang akibat perasukan dan dibebaskan melalui pertarungan.

Penelitian Arka membantu Kirana menemukan bahwa aliran energi pada jaringan sengaja diubah sehingga Kabut dapat menyebar kembali. Salah satu kemungkinan di sini adalah menemukan **Kristal Jangkar**, artefak penelitian yang kelak menjadi kunci kemenangan, bersama sketsa yang belum sepenuhnya dipahami. Lendi menyimpannya. Jangan ungkap kegunaan final benda tersebut sekarang. Pengantar fungsi sederhana (misalnya menstabilkan energi atau hubungan antardimensi) cukup untuk menanam petunjuk.

### Level 7 — Puncak Salju

**Tugu:** wilayah Utara kedua, tugu utama Himawan.  
**Bos:** Himawan, Penjaga Agung Utara.  
**Perkembangan:** misteri hilangnya Arka, tujuh slot upgrade.

Pemain melintasi es licin, salju dan longsoran. Setelah dikalahkan, Himawan mengingat pertemuannya dengan Arka ketika sang peneliti menyelidiki umur panjang Penjaga serta hubungan antara tugu dan dimensi lain. Arka kemudian menghilang; bahkan Penjaga tidak mengetahui keberadaannya. Jangan menyatakan ia pasti meninggal atau pasti pengkhianat.

Kirana mulai memahami bahwa penelitian yang mereka baca jauh melampaui penyelidikan Kabut biasa. Lendi tetap ikut meskipun takut menghadapi perjalanan yang semakin berbahaya. Himawan bersedia menjaga kedua tugu Utara dan membantu rombongan.

**Persinggahan setelah Level 7 — Istana.** Lendi menyerahkan kristal dan sketsa untuk diperiksa. Kirana menelaah keduanya bersama arsip tentang penelitian antardimensi, tetapi belum memahami fungsi terakhir kristal. Kirana mengembalikan kristal kepada Lendi agar tetap bersama rombongan; catatan atau salinannya tinggal untuk penelitian. Rombongan berangkat ke Timur.

### Level 8 — Benteng Goblin

**Tugu:** wilayah Timur pertama.  
**Bos:** Raja Goblin dan Goblinator.  
**Perkembangan:** dalang sabotase semakin jelas, delapan slot upgrade.

Raja Goblin kembali dengan mesin perang dan jebakan. Ia mengira telah memperoleh kekuatan yang akan menjadikannya penguasa negeri. Setelah mesin dan dirinya dikalahkan, terungkap bahwa "utusan Sang Pemudar" yang selalu menemuinya, si penyihir berjubah, mengetahui cara merusak jaringan tugu. Raja Goblin merasa ditipu karena janji kekuasaan tidak ditepati. Ia tetap yakin bekerja untuk Sang Pemudar.

Raja Goblin dapat memberi petunjuk demi menyelamatkan dirinya sendiri atau karena marah telah ditipu. Informasi tersebut membantu Kirana mempersempit pencarian. Lendi kembali berkontribusi sebagai pembawa dan pengambil barang penting, bukan petarung. Nasib Raja Goblin setelah level ini fleksibel; bantuan singkat pada Level 10 dapat dipertahankan jika tidak mengalihkan fokus cerita.

### Level 9 — Pulau Awan

**Tugu:** wilayah Timur kedua, tugu utama Fajar.  
**Bos:** Fajar, Penjaga Agung Timur.  
**Perkembangan:** empat penjuru pulih, sembilan slot upgrade.

Pulau melayang, jembatan, badai dan angin ekstrem menjadi tantangan. Fajar menukik dan menyerang akibat perasukan, kemudian kembali sadar setelah pertarungan.

Kini semua Penjaga Agung telah dibebaskan. Fajar dan Kirana menyimpulkan bahwa sabotase membutuhkan pengetahuan mendalam mengenai jaringan. Petunjuk mengarah pada penelitian lama, tetapi belum ada kepastian siapa pelakunya. Catatan menunjukkan adanya ruang penelitian dan jalur menuju dimensi lain di bawah Benteng Kelabu. Para Penjaga bersiap menjaga aliran energi sementara rombongan menuju pusat. Fajar boleh menyinggung singkat bahwa keempat Penjaga kini bebas kembali, untuk pertama kalinya sejak mereka mengepung Sang Pemudar dahulu (penanaman kedua formasi).

**Persinggahan setelah Level 9 — Istana.** Lendi menyerahkan peta goblin dan bukti terbaru. Kirana menyatukan temuan, menemukan hubungan dengan ruang penelitian bawah Benteng Kelabu, dan mempertimbangkan kemungkinan Arka masih hidup tanpa mengonfirmasi identitas dalang. Di halaman istana, Kirana memperlihatkan Gerbang dan menjelaskan bahwa Tugu Gerbang di Benteng Kelabu akan menyalurkan energi yang diperlukan untuk membuka jalan pulang di istana. Ia meminta rombongan menuju tugu terakhir, lalu kembali ke istana bila negeri aman. Kristal tetap dibawa Lendi.

### Level 10 — Benteng Kelabu

**Tugu:** pusat kedua, Tugu Gerbang (rancangan).  
**Bos:** Sang Pemudar.  
**Perkembangan:** sepuluh slot upgrade lengkap, identitas pengkhianat terungkap, akses Level 11.

Benteng dipenuhi Kabut dan musuh biasa. Rombongan mencapai tugu terakhir tanpa bos penjaga tugu, berkumpul dan memperoleh kesempatan upgrade kesepuluh. Seluruh simbol tugu menyala, Kabut mereda. Kirana dan Lendi mengira segel berhasil dipulihkan sebelum Sang Pemudar bangkit. Musik dan visual memberi kesan kemenangan. Kirana memulai ritual pembukaan Gerbang Empat Penjuru dari halaman istana untuk menyiapkan kepulangan para pahlawan. Rombongan masih berada di Benteng Kelabu; mereka bermaksud kembali ke istana setelah Gerbang siap. Perlihatkan kedua lokasi melalui potongan sinematik atau peta.

**Jebakan Arka.** Jalur energi telah dimodifikasi secara tersembunyi. Ketika Kirana memulai ritual di halaman istana, energi dari sepuluh tugu yang seharusnya disalurkan ke istana dialihkan di Tugu Gerbang menuju segel Sang Pemudar di Benteng Kelabu, memecahkannya. Cahaya Gerbang istana padam sebelum terbuka; kamera kembali kepada rombongan di benteng. Gerbang pulang tidak jadi terbuka. Sang Pemudar bebas sepenuhnya. Pemurnian oleh pemain bukan kesalahan; jebakan berada pada jalur ritual yang sebelumnya tidak diketahui Kirana.

**Pertahanan empat penjuru.** Sang Pemudar mencoba menguasai kembali seluruh jaringan seperti pada perang pertama. Simbol tugu meredup, Kabut mulai keluar. Kirana segera menghubungi Tirta, Senja, Himawan dan Fajar di wilayah masing-masing. Mereka memancarkan energi murni untuk membendung pencemaran pada delapan tugu wilayah. Empat aliran melalui jaringan turut melindungi kedua tugu pusat. Tugu kesepuluh berkedip karena dekat dengan sumber serangan; tidak ada yang benar-benar padam. Montase ini memuat cameo singkat Golem Lumut yang memeluk tugu Lembah Bunga (Bagian 4.6). Penjaga tidak kembali dirasuki karena pencemaran tertahan. Kekuatan yang telah dibangkitkan dalam Tanda pemain tidak hilang. Pertahanan hanya sementara, tetapi bukan timer gameplay.

**Boss fight Sang Pemudar.** Pemain menggunakan build lengkap. Sang Pemudar dapat memanggil bayangan para Penjaga (bukan Penjaga asli), memudarkan arena dan menyerang melalui Jantung Kabut. Para Penjaga tetap di tempat masing-masing menahan pencemaran. Jika ada aktivasi titik penjuru, mekaniknya wajib dapat diselesaikan oleh komposisi tim yang sah, termasuk solo. Setelah Sang Pemudar kalah, pengaruhnya atas jaringan terputus: seluruh tugu kembali normal dan para Penjaga tidak lagi perlu menahan pencemaran.

Arka muncul, mengungkap identitasnya, dan menyerap Sang Pemudar yang masih lemah. Sang Pemudar lenyap sepenuhnya. Arka mengakui perannya dalam jebakan dan penggunaan pahlawan baru. Ia tidak kabur: dengan tenang ia menyatakan bahwa kekuatan Sang Pemudar hanyalah langkah pertama, lalu pergi ke ruang penelitian bawah benteng dan melintasi portal untuk mengambil kekuatan Hampa yang ia yakini memberi keabadian.

Kirana menyadari bencana belum berakhir dan memberi instruksi tentang kristal (Bagian 7). Setelah seluruh jaringan pulih, portal Dimensi Perbatasan dapat dipertahankan oleh energi jaringan tugu secara terpisah dari perangkat Arka. Kirana tetap berada secara fisik di istana dan mengawasi kestabilan portal melalui jaringan tugu serta proyeksinya di sisi Arunika. Ia tidak dapat melihat kejadian di seberang portal. Level 11 baru terungkap setelah peristiwa ini; jangan tampilkan sebagai tujuan sejak prolog.

### Level 11 — Dimensi Perbatasan

**Tugu:** tidak ada.  
**Bos:** Arka.  
**Perkembangan:** puncak gameplay, pertarungan terakhir dan penyelesaian seluruh konflik.

Rombongan memasuki dimensi terbuka dengan pecahan lanskap Arunika. Proyeksi Kirana tidak lagi bisa dihubungi. Di sini para pemain menikmati seluruh build dan kemampuan spesial. Tantangan tidak sekadar satu arena bos, tetapi perjalanan yang menggabungkan pengalaman Level 1–10 dan pengalaman baru. Tidak ada upgrade kesebelas.

Contoh kombinasi: pulau es diterpa angin hutan; reruntuhan gurun dengan gelombang air; kristal yang membelokkan aliran sihir di atas jurang; jembatan energi dan portal pendek antarpulau. Variasi gravitasi atau perubahan arena dapat dipertimbangkan jika sesuai kontrol dan kamera. Jangan mewajibkan semua mekanik lama muncul satu per satu atau memaksakan durasi yang melelahkan.

Arka mengungkap bahwa ia tidak ingin kehilangan kehidupan dan kekuatan yang didapat di Arunika. Ia memilih mengkhianati negeri untuk melampaui batas Tanda dan memperoleh keabadian. Ia memahami kemampuan pahlawan karena dahulu ia adalah salah satu dari mereka. Namun, ia meremehkan kekuatan rombongan baru dan **secara terang-terangan menyuruh Lendi minggir** karena tidak penting (penanaman untuk kejutan akhir).

Pemain menghadapi Arka yang jauh lebih kuat daripada Penyihir dengan seluruh upgrade. Setelah kalah, Arka kehilangan akal, membuka Hampa tanpa batas, dan ingin menghapus semua warna di seluruh negeri. Semua pahlawan terpental. Lendi panik, lalu keempat Penjaga datang sebagai kejutan dan membelenggu Arka dengan formasi empat penjuru. Lendi memutuskan sendiri untuk memasang kristal. Fase terakhir, "Tahan perhatian Arka", dimainkan sebagai pengalih perhatian sampai Lendi tiba di alat. Rincian ada di Bagian 7–8.

### Penutup

Arka lenyap ditelan Hampa. Sang Pemudar sudah lenyap sejak diserap pada Level 10. Tidak ada kebangkitan penjahat tambahan, pengampunan wajib, atau pertarungan lagi setelah cutscene final.

Rombongan dan Lendi kembali bersama empat Penjaga melalui portal yang ditopang jaringan tugu. Setelah semua selamat, keempat Penjaga menutup portal Dimensi Perbatasan dengan bantuan Kirana melalui proyeksi. Jalur energi yang disabotase Arka dipulihkan oleh Kirana dan para Penjaga; cukup animasi singkat, tanpa misi atau ritual upgrade tambahan. Kirana menyambut mereka dari Arunika melalui proyeksi di Benteng Kelabu. Rombongan kemudian kembali ke istana; di halaman istana Kirana hadir fisik dan menepati janji membuka Gerbang menuju dunia asal para pahlawan.

Akhiri dengan adegan singkat Arunika kembali berwarna, para pahlawan berpamitan dan pulang. Gambar monumen para pahlawan bersama patung kecil Lendi dapat menjadi penutup visual atau bagian kredit. Tidak perlu menambah cerita khusus Lendi setelah cerita utama berakhir.

## 7. Rancangan strategi Kirana dan benda kunci kemenangan

### 7.1 Penanaman benda kunci

**Kristal Jangkar** merupakan nama kerja untuk artefak penelitian Arka. Rombongan menemukannya sebelum mencapai Benteng Kelabu (usulan: Level 6). Artefak tersebut tidak memberikan upgrade, tidak memiliki Tanda Penjuru, dan tidak dapat mengalahkan Arka melalui serangan. Ia merupakan alat pengendali hubungan energi antardimensi.

Kirana mempelajari catatan yang ditemukan secara bertahap. Sebagian catatan menjelaskan jaringan tugu, sebagian menjelaskan perpindahan antardimensi, dan sebagian menunjukkan cara menghentikan percobaan jika aliran Hampa menjadi tidak terkendali. Informasi diperoleh melalui proyeksi di lapangan dan penyerahan barang/catatan asli pada persinggahan istana. Kirana mempelajari arsip dan sketsa selama rombongan melanjutkan perjalanan. Penyerahan tidak menjadi mekanik gameplay tersendiri; pada kunjungan setelah Level 7, kristal diperiksa lalu dikembalikan kepada Lendi. Fungsi daruratnya baru dipahami sepenuhnya di Level 10.

Lendi menyimpan artefak sebagai bagian dari tanggung jawabnya membawa perlengkapan. Kenalkan bentuknya secara visual sebelum Level 11 agar pemain dapat mengenalinya saat muncul kembali. Hindari petunjuk yang langsung mengungkap bahwa artefak tersebut akan mengalahkan Arka.

### 7.2 Aturan alat Arka (rancangan logika)

Alat penelitian di Dimensi Perbatasan mempunyai dua fungsi terkait: mengatur besarnya energi Hampa yang dapat diserap Arka, serta mempertahankan kestabilan keberadaannya selama proses penyerapan. Alat memiliki tempat pemasangan kristal untuk menjalankan prosedur pemutusan hubungan darurat. Arka sengaja tidak membawa atau memasang kristal yang menjadi pengaman tersebut, dan menjaga alat dengan perlindungan sihirnya. Kristal ia tinggalkan di pondok rawa yang ia gelapkan sendiri; ia tak menyangka cahaya rawa bisa kembali (pemilik 21-12-2026). Catatan lain yang ditemukan rombongan adalah sisa penelitian lamanya yang tertinggal, bukan jejak yang sengaja ditinggalkan; satu-satunya yang disengaja adalah ujian lewat cermin di Gua Kristal. Perlindungan itu runtuh ketika Arka kalah dalam pertarungan.

Pada penggunaan normal, pemutusan hubungan menghentikan penyerapan dengan aman. Akan tetapi, jika Arka telah menyerap Hampa secara berlebihan sampai tidak mampu mempertahankan dirinya sendiri, ia menjadi bergantung pada penopang dari alat. Memasang kristal menghentikan penopang tersebut. Kekuatan Hampa yang sudah menyatu dengannya tidak serta-merta menghilang; Arka kehilangan kendali dan terseret kembali menuju sumbernya.

Dengan demikian, kristal bukan senjata baru yang lebih kuat daripada pemain. Ia hanya mengaktifkan fungsi alat yang sudah ada. Kepada pemain cukup disampaikan dengan bahasa sederhana: "kalahkan Arka, lalu pasang kristal ini pada alatnya". Tidak ada medan khusus yang menolak pemilik Tanda (dihapus pada revisi kedua). Pahlawan tidak memasang kristal karena kristal ada pada Lendi dan seluruh perhatian Arka tertuju pada para pahlawan; tidak perlu aturan tambahan.

Alat ini **tidak mengendalikan portal kepulangan ke Arunika**. Portal ditopang jaringan tugu yang telah pulih dan diawasi Kirana dari sisi Arunika; tidak memerlukan keempat Penjaga untuk terus memancarkan energi di sekelilingnya. Pastikan bentuk dan efek visual keduanya dapat dibedakan.

### 7.3 Instruksi terakhir sebelum masuk Level 11

Di ruang tersembunyi bawah Benteng Kelabu, setelah Arka melewati portal, Kirana menyatukan petunjuk dari catatan dan alat yang ditemukan. Ia mengetahui bahwa Arka memerlukan alat itu untuk menggunakan Hampa dalam skala besar.

Kirana menjelaskan kepada seluruh rombongan, termasuk Lendi:

1. Masuki portal dan temukan Arka.
2. Kalahkan Arka agar perlindungan sihirnya terhadap alat hancur.
3. Pasang kristal pada alatnya untuk memutus hubungan Arka dengan Hampa.
4. Kembali melalui portal yang ditopang jaringan tugu dan diawasi Kirana dari Arunika.

Instruksi ini **tidak menunjuk siapa yang memasang kristal**. Lendi hanya diminta menjaga kristal, sesuai tugasnya sebagai pembawa barang. Dengan begitu keputusan Lendi di akhir Level 11 benar-benar keputusannya sendiri.

Kirana memperingatkan bahwa proyeksinya tidak bisa melintasi portal. Ia tetap dapat menghubungi para Penjaga di Arunika dan memantau portal dari luar.

Contoh dialog (bukan naskah final):

> **Kirana:** Kalahkan Arka, lalu pasang kristal ini pada alatnya. Hubungannya dengan Hampa akan terputus.
>
> **Kirana:** Begitu kalian melewati portal, aku tidak akan bisa menghubungi kalian lagi. Aku akan mengawasinya dari sini.
>
> **Kirana:** Lendi, jaga kristal itu baik-baik.
>
> **Lendi:** Tenang saja! Aku pembawa barang terbaik di seluruh Arunika!

## 8. Rancangan pertarungan dan adegan terakhir

### 8.1 Arka sebagai bos terakhir

Arka mempunyai kekuatan jauh di atas satu Penyihir biasa. Selain pengetahuan dan kemampuan legendaris dari Tanda Penjuru, ia menguasai sihir hasil penelitiannya sendiri, kekuatan Sang Pemudar yang telah diserap, dan energi Hampa. Jangan membatasi desain serangannya pada pengulangan jurus pemain dengan angka damage lebih tinggi.

Rancangan tiga fase yang dapat dikembangkan:

| Fase | Identitas | Arah pertarungan |
|---|---|---|
| 1 | Penyihir legendaris | Kombinasi sihir tingkat tinggi, banyak serangan yang saling melengkapi, teleportasi, pelindung, meteor dan naga. |
| 2 | Penguasa Kabut | Kabut, bayangan, naga yang tercemar, perubahan kondisi arena, serangan gabungan dan penguasaan energi. |
| 3 | Sang Pelampau | Distorsi ruang, pusaran gravitasi, retakan, pecahan daratan, perubahan arena, kekuatan melampaui bentuk manusia. |

Nama fase dan jurus bukan keputusan final. Seluruh fase yang dimainkan harus dapat dikalahkan dengan build dan komposisi tim yang sah. Serangan tetap memiliki informasi visual yang cukup untuk direspons. Besarnya kekuatan Arka ditunjukkan melalui variasi, perubahan lingkungan dan presentasi, bukan membuat pertarungan tak adil.

Dimensi Perbatasan memungkinkan meteor, badai, naga, dan fenomena langit tanpa persoalan langit-langit ruang bawah tanah. Pertarungan akhir berlangsung di arena terbuka yang memiliki ruang untuk seluruh kemampuan pemain.

Selama boss fight Lendi bersembunyi di balik reruntuhan, seperti biasanya.

### 8.2 Kemenangan pemain dan Arka kehilangan akal

Pemain menyelesaikan seluruh fase pertarungan yang dapat dikontrol. Arka jatuh dan perlindungan sihir alat runtuh. Ini merupakan kemenangan nyata pemain, bukan kemenangan palsu yang menghapus kontribusi mereka: tanpa runtuhnya perlindungan itu, kristal tidak dapat dipasang.

Tanpa jeda untuk menyerahkan kristal, Arka menolak kalah. Ia membuka pembatas alat dan menyerap Hampa jauh melebihi kemampuan tubuhnya. Ia **kehilangan akal**: tujuannya berubah dari keabadian menjadi menghapus semua warna di seluruh negeri. Warna di sekitar arena memudar menjadi kelabu, retakan membesar, tubuh Arka mulai retak. Gelombang Hampa menghempaskan semua pahlawan. Seolah Arka menang.

### 8.3 Lendi panik, Penjaga datang

Lendi, gemetar di balik batu, berkata dengan polos bahwa dunia sepertinya akan kiamat. Tepat saat itu keempat Penjaga menerobos masuk. **Tidak ada potongan adegan Kirana memanggil mereka**; kedatangan mereka kejutan bagi pemain, sama seperti bagi Lendi. Penjelasannya baru diberikan di Kepulangan.

Para Penjaga langsung membentuk formasi empat penjuru yang pernah dikenang Tirta dan Fajar: Tirta membelenggu dengan air, Himawan membekukan gerak, Senja menekan Kabut dengan cahaya/api, Fajar mengurung dengan pusaran angin. Formasi menahan Arka di tengah arena tetapi tidak dapat mengalahkannya, dan belenggu perlahan retak karena Arka terus menyerap Hampa. Arka mengenali formasi itu (contoh: *"Formasi ini... dulu aku berdiri di sana."*), tanpa monolog panjang. Para pahlawan bangkit.

Kamera menyorot Lendi: kristal di tasnya, para pahlawan yang kembali menyerang, dan alat di seberang arena yang sudah tidak terlindungi. Lendi teringat instruksi Kirana ("kalahkan Arka, lalu pasang kristal ini pada alatnya"), lalu **memutuskan sendiri** tanpa memberi tahu siapa pun. Ia menyelinap. Pemain melihat keputusan ini; Arka tidak.

### 8.4 GAMEPLAY — Tahan perhatian Arka (pengalih perhatian)

Fase terakhir yang dimainkan, tanpa game over:

- **Arka tidak punya bar HP** dan tidak dapat dikalahkan. Ia terbelenggu di tengah dan menyerang para pahlawan dengan serangan bertelegraf (lingkaran, sinar, meteor). Makin lama, makin retak belenggunya dan makin ganas serangannya.
- **Para Penjaga** berdiri di empat penjuru arena, mengalirkan cahaya warnanya ke Arka. Seluruh tenaga mereka untuk menahan, jadi mereka tidak menyerang. Mereka tidak mengetahui rencana Lendi.
- **Lendi** terlihat kecil, mengendap dari batu ke batu menuju alat di sisi arena yang jauh dari arah pandang Arka.
- **Mekanik perhatian:** Lendi maju selama para pahlawan terus menyerang Arka. Bila Arka tidak diserang beberapa detik, ia mulai menoleh ke sekeliling dan Lendi membeku di balik batu sampai serangan berlanjut. Salah satu Penjaga berseru dengan kalimat yang tidak membocorkan rencana (contoh, Tirta: *"Jangan beri dia waktu bernapas!"*), jadi pemain tahu apa yang harus dilakukan tanpa layar petunjuk.
- Lendi tidak pernah ditemukan atau diserang; mekanik ini hanya menahan kemajuannya. Lendi tidak menjadi sasaran yang harus dilindungi pemain.
- Bila seluruh tim tumbang, para Penjaga tetap menahan Arka dan Lendi bersembunyi sampai tim bangkit.
- Durasi singkat, karena pemain baru menuntaskan pertarungan panjang. Fase harus dapat diselesaikan oleh seluruh komposisi tim yang sah, termasuk solo.

### 8.5 Kejutan: "Apa kamu melupakan sesuatu?"

**Sinematik.** Belenggu hampir putus; Arka melepaskan satu tangannya dan mendorong para Penjaga mundur. Ia mengira sudah menang dan berbicara kepada para pahlawan, membelakangi alat:

> **Arka:** Kalian hanya menunda. Sebentar lagi belenggu ini putus, dan seluruh Arunika akan kelabu selamanya.

Dari belakangnya terdengar suara kecil. Lendi sudah berdiri di atas alat, kristal di tangan:

> **Lendi:** Hei. Apa kamu melupakan sesuatu?

Klik. Kalimat ini membalas Arka yang di awal Level 11 menyuruh Lendi minggir. Alat menghentikan aliran Hampa dan penopangnya. Para Penjaga melepaskan belenggu dan menjauh dari tarikan Hampa. Arka kehilangan kendali atas kekuatannya sendiri. Pusaran menariknya menuju Hampa; ia berusaha bertahan dan melarikan diri, tetapi gagal. Ia lenyap bersama kekuatan yang dicuri dari Sang Pemudar.

Urutan sesudah klik (pemilik 21-12-2026): kristal terpasang → alat padam dan dimensi mulai runtuh (Arka: "apa yang sudah **kau**lakukan?") → ajakan kabur ke portal → Lendi heran: "Bukannya dia harusnya kembali normal?" → Hampa menarik Arka sampai lenyap → Lendi terguncang satu baris pendek → lari ke portal. **Lendi tidak tahu Arka akan tersedot.** Dari penjelasan Ratu ia hanya tahu kristal memutus hubungan dengan Hampa dan dimensi bisa runtuh; ia mengira Arka akan kembali menjadi orang biasa. Potret Arka tetap dalam rupa Hampa sampai ia lenyap (tidak ada momen "sadar").

Jangan menampilkan Sang Pemudar sebagai sosok terpisah pada adegan ini. Jangan menambahkan penebusan Arka atau mengisyaratkan bahwa kekalahannya belum selesai.

### 8.6 Kepulangan dan penjelasan

Rombongan keluar melalui portal bersama Lendi dan para Penjaga sebelum Dimensi Perbatasan menjadi terlalu tidak stabil. Kirana menyambut mereka dari sisi Arunika. Penjelasan cukup dua baris (dialog pemilik):

> **Kirana:** Aku merasakan portalnya bergetar hebat, jadi kupanggil para Penjaga.
>
> **Lendi:** Kamu tidak akan percaya apa yang sudah aku lakukan! Aku sendiri saja tidak!

Setelah semua selamat, para Penjaga menutup portal dengan arahan Kirana, secara terpisah dari alat Arka. Kirana dan para Penjaga memulihkan jalur energi Gerbang yang disabotase; tampilkan simbol asing yang padam dan aliran energi kembali menuju istana dalam animasi singkat. Rombongan kembali ke istana untuk ritual pulang. Tidak ada misi tambahan. Lendi tidak perlu memperoleh kekuatan baru atau gelar melalui dialog panjang.

Kemenangan merupakan hasil tindakan yang saling melengkapi:

| Tokoh | Kontribusi yang menentukan |
|---|---|
| Pemain | Memulihkan tugu dan Penjaga, mengalahkan dua antagonis secara tempur, meruntuhkan perlindungan alat, lalu menyibukkan Arka agar Lendi tidak terlihat. |
| Kirana | Menyelidiki catatan, menemukan fungsi kristal, menyusun rencana, memanggil para Penjaga, dan mengoordinasikan kepulangan. |
| Empat Penjaga Agung | Membendung Kabut pada Level 10, lalu membelenggu Arka pada klimaks Level 11. |
| Lendi | Memutuskan sendiri dan memasang kristal saat semua mata Arka tertuju pada para pahlawan. |

Tidak satu pun kontribusi ini menggantikan kontribusi lainnya. Arka tumbang karena kekalahan dalam pertarungan, kesalahan pilihannya sendiri, dan keberanian Lendi yang dimungkinkan oleh pengetahuan Kirana, keberhasilan para pahlawan serta belenggu empat Penjaga.

## 9. Pedoman kesinambungan dan implementasi naratif

- Pertahankan urutan bos Level 1–10; perubahan lore tidak dengan sendirinya mengharuskan mengganti peta, jurus, atau desain visual bos.
- Dialog lama Level 1–3 perlu diselaraskan dengan latar baru: prolog tanpa pengungkapan Arka; Lendi teman Golem dan ingin ikut sebagai pembawa barang; Tirta mengenang tiga pahlawan pulang dan seorang Penyihir menetap, serta mengenalkan perpindahan Penjaga melalui jaringan tugu.
- Ratu hadir secara fisik di istana pada prolog, empat persinggahan dan ending; di lapangan ia hadir melalui proyeksi sampai sebelum portal Level 11. Peta, menu dan transisi mengikuti `PETA_ARUNIKA.md`. Jangan menampilkan proyeksi atau dialog baru darinya di dalam Dimensi Perbatasan. Pemanggilan Penjaga oleh Kirana tidak ditampilkan saat kejadian, hanya diceritakan di Kepulangan.
- Punggung tangan diperlihatkan singkat pada prolog dan saat transformasi setelah pemilihan upgrade tugu (bukan HUD permanen). Jangan memutar animasi aktivasi saat mengulang bos dengan build yang sama.
- Gunakan adegan sebelum/sesudah ritual tugu dan sesudah bos untuk pengungkapan bertahap. Pertahankan jeda antara pertarungan dan cerita; tidak semua informasi harus masuk dalam satu percakapan.
- Beri petunjuk visual pada barang penelitian, kristal, dan perangkat sebelum adegan penyelesaian. Fungsi akhir kristal harus dijelaskan kepada pemain pada Level 10.
- Hindari spoiler melalui nama level, daftar bos, judul tambahan, ilustrasi prolog, dan ringkasan peta. Identitas Level 11 baru dibuka sesudah Level 10; jangan mengubahnya menjadi level bonus opsional.
- Bedakan pemurnian makhluk yang dirasuki, kekalahan penjahat sadar, dan buyarnya makhluk Kabut. Tidak semua musuh mendapat penyelesaian yang sama.
- Pastikan dialog dan adegan tugu, pertempuran, serta final konsisten untuk jumlah pemain dan komposisi peran yang didukung game. Fase "Tahan perhatian Arka" harus dapat diselesaikan oleh seluruh komposisi tim yang sah, termasuk solo.
- Jangan menjadikan fase akhir sebagai hukuman, kegagalan gameplay (tanpa game over) atau syarat membuka upgrade tambahan. Tidak ada tugu kesebelas.

## 10. Detail fleksibel untuk tahap pengembangan

| Topik | Rancangan saat ini |
|---|---|
| Nama tokoh pengkhianat | Arka sebagai nama kerja; waktu penyebutan pertama di Level 5 merupakan usulan. |
| Nama tugu pusat dan geografi | Tugu Penghubung Level 1, Tugu Gerbang Level 10; posisi geografis diselaraskan dengan peta. |
| Jangka waktu sejarah | 200 tahun (ditetapkan); waktu tepat pengkhianatan dan hilangnya Arka masih fleksibel. |
| Kristal (nama kerja Kristal Jangkar) | Bentuk, lokasi penemuan, wujud alat, dan visual pemutusan hubungan masih dapat disempurnakan. Di dialog cukup "kristal" dan "alat". |
| Penelitian Arka | Isi catatan, cara ditemukan, serta detail dialog yang menjelaskan fungsi artefak. |
| Level 11 | Nama Dimensi Perbatasan sebagai sebutan kerja, tata letak, kombinasi mekanik, durasi, desain musuh dan jurus Arka. |
| Fase akhir Level 11 | Durasi, berapa detik tanpa serangan sebelum Arka menoleh, apakah kemajuan Lendi diberi penanda di layar atau cukup terlihat dari posisinya, jurus Arka selama terbelenggu, koreografi formasi, dan lenyapnya Arka. Alur inti sudah ditetapkan. |
| Raja Goblin | Apakah membantu singkat di Level 10 atau cukup mengungkap petunjuk lalu kabur di Level 8. Ia mengira bekerja untuk Sang Pemudar lewat "utusan berjubah" (ditetapkan). |
| Penutup | Visual patung Lendi bersama para pahlawan, bila digunakan, cukup sebagai bagian ending tanpa cerita lanjutan. |

Keputusan tentang angka balancing, efek upgrade, desain peta terperinci, struktur kode dan implementasi teknis tetap berada di dokumentasi masing-masing. Dokumen cerita ini tidak menetapkan ulang detail tersebut.
