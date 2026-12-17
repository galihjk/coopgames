# Empat Penjuru — Peta Arunika dan menu utama

**Status:** konsep geografi, menu berbasis peta, perubahan dunia dan persinggahan istana disepakati pemilik. Desain grafis, koordinat, durasi animasi, teknik render dan angka layout masih fleksibel. Acuan naratif: `CERITA.md` dan `NASKAH_GAME_EMPAT_PENJURU.md` revisi persinggahan istana. Dokumen ini adalah spesifikasi desain untuk milestone mendatang, bukan perintah mengubah kode ketika Tahap 3 sedang berlangsung.

## 1. Tujuan

Peta adalah identitas visual dunia Arunika, bukan sekadar diagram progres. Satu geografi dipakai untuk menu utama, pemilihan level, animasi perjalanan dan sinematik perubahan dunia. Pemain dapat melihat bahwa tindakannya mengembalikan warna negeri serta menghidupkan jaringan sepuluh tugu. Peta harus tetap mudah dibaca di layar landscape kecil maupun layar bersama empat pemain.

## 2. Bentuk negeri dan landmark

Satu daratan utama dengan garis pantai organik, wilayah pusat yang subur dan empat penjuru dengan karakter alam berbeda. Pulau Awan merupakan gugusan pulau terapung di sisi Timur, terhubung secara visual dengan dataran tinggi Timur, bukan daratan utama kedua. Utara di atas, Selatan di bawah, Barat di kiri, Timur di kanan. Bukan lingkaran geometris kaku.

| Wilayah | Karakter alam | Landmark dan lokasi |
|---|---|---|
| Pusat | Padang hijau, sungai, taman, jalan batu kerajaan | Lembah Bunga (Lv1, tugu pusat pertama), Istana Kirana dan Gerbang di halaman suci, Benteng Kelabu (Lv10, tugu pusat kedua) terpisah dari istana di sisi pusat yang lebih terpencil. |
| Selatan / Tirta | Hutan gugur berwarna jingga, aliran air, tebing pesisir, laut biru kehijauan | Hutan Gugur (Lv2), Pantai Karang (Lv3), karang dan ombak. |
| Barat / Senja | Bukit batu, kristal bercahaya, pasir keemasan, reruntuhan gurun | Gua Kristal (Lv4), Gurun Emas (Lv5), kristal besar dan obelisk pasir. |
| Utara / Himawan | Rawa berhias kunang-kunang, kaki pegunungan, pinus, puncak bersalju | Rawa Kunang (Lv6), Puncak Salju (Lv7), pohon rawa besar dan gunung es. |
| Timur / Fajar | Dataran tinggi, jurang, benteng kasar, tebing angin, pulau melayang | Benteng Goblin (Lv8), Pulau Awan (Lv9), menara goblin dan pulau terapung. |

Istana dan Benteng Kelabu bukan tempat yang sama. Istana berada di pusat yang relatif aman; Benteng Kelabu tampak terisolasi oleh medan dan Kabut. Gerbang Empat Penjuru di halaman istana adalah sambungan antar dunia asal pahlawan dan Arunika. Tugu Gerbang di Benteng Kelabu mengatur penyaluran energi jaringan menuju istana, bukan Gerbang fisik kedua. Segel Sang Pemudar berada di Benteng Kelabu dan terhubung dengan jaringan, tetapi bukan tugu itu sendiri. Arka menyabotase jalur energi di benteng; ritual pulang di istana mengalihkan energi ke segel, bukan membuka Gerbang. Peta memperlihatkan aliran normal dari Tugu Gerbang ke istana, lalu pembelokan di benteng menuju segel. Portal Dimensi Perbatasan di ruang bawah benteng adalah sambungan lain, baru terungkap setelah Lv10. Perangkat Hampa di Lv11 adalah sambungan ketiga, bukan portal pulang.

### 2.1 Skema posisi konseptual

```text
                             UTARA
                         [7 Puncak Salju]
                         [6 Rawa Kunang]
                                  |
 [5 Gurun Emas] -- [4 Gua Kristal] -- PUSAT -- [8 Benteng Goblin] -- [9 Pulau Awan]
        BARAT                  [10 Benteng Kelabu]                    TIMUR
                               [Istana / Gerbang]
                               [1 Lembah Bunga]
                                  |
                            [2 Hutan Gugur]
                            [3 Pantai Karang]
                             SELATAN
```

Skema ini hanya mengunci relasi geografis, bukan koordinat piksel atau bentuk garis pantai. Letakkan Lv10 terpisah jelas dari Istana dan Lv1. Hindari label saling menutup; lokasi tidak harus segaris dengan kompas. Untuk rancangan pertama, istana boleh di tengah, Lv1 sedikit ke Selatan dan Lv10 sedikit ke Barat Laut pusat. Posisi tepat boleh disesuaikan setelah prototipe visual. Dimensi Perbatasan tidak digambar pada peta fisik ini.

## 3. Jalur kampanye dan persinggahan istana

Urutan tetap Lv1–11. Rombongan kembali ke pusat setiap kali selesai satu penjuru, mengantar temuan Lendi dan menerima arahan langsung dari Kirana. Perjalanan antarlokasi ditunjukkan lewat peta, bukan dengan memaksa pemain berjalan ulang melalui level lama.

| Transisi | Jalur | Beat cerita |
|---|---|---|
| Prolog → 1 | Istana → Lembah Bunga | Kirana membuka Gerbang dan menyambut pemain secara fisik. |
| 1 → 2 → 3 | Pusat → Selatan | Lendi ikut, sabotase terlihat, Tirta bebas. |
| 3 → 4 | Pantai Karang → Istana → Gua Kristal | Laporan sabotase dan kisah Penyihir yang menetap; belum ada nama Arka. |
| 4 → 5 | Gua Kristal → Gurun Emas | Catatan peneliti dibawa, Senja memperkenalkan nama Arka secara positif. |
| 5 → 6 | Gurun Emas → Istana → Rawa Kunang | Serah terima catatan asli, Kirana menelusuri arsip. |
| 6 → 7 | Rawa Kunang → Puncak Salju | Temuan kristal dan sketsa, riset umur panjang dan dimensi. |
| 7 → 8 | Puncak Salju → Istana → Benteng Goblin | Kirana memeriksa kristal dan sketsa; kristal dikembalikan kepada Lendi untuk dibawa. Fungsi final belum terbongkar. |
| 8 → 9 | Benteng Goblin → Pulau Awan | Petunjuk dalang dari goblin dan Fajar. |
| 9 → 10 | Pulau Awan → Istana → Benteng Kelabu | Lendi menyerahkan peta/bukti; Kirana menghubungkan temuan dan menjelaskan hubungan Tugu Gerbang dengan Gerbang istana di halaman suci. Ia mempertimbangkan kemungkinan Arka masih hidup tanpa kepastian. |
| 10 → 11 | Benteng Kelabu → portal bawah benteng | Setelah Pemudar kalah dan Arka terungkap; bukan jalur darat pada peta. |
| Ending | Portal → Benteng Kelabu → Istana → dunia asal | Setelah semua selamat, sabotase diperbaiki dan Gerbang pulang dibuka. |

Persinggahan istana bukan level, hub gameplay, misi sampingan, kesempatan upgrade atau checkpoint baru. Gunakan satu latar istana yang dapat dipakai ulang (halaman untuk prolog/ending, ruang arsip atau sudut ruang penelitian untuk laporan). Cukup aksi serah terima barang, 2–5 baris dialog jika diperlukan, lalu lanjut; target tempo singkat, bisa dilewati. Ratu tetap memakai proyeksi di lapangan, tetapi hadir fisik di istana. Tidak dapat memproyeksikan diri ke Dimensi Perbatasan. Tidak ada tambahan mekanik inventaris wajib atau perjalanan balik yang dimainkan. Detail dialog mengikuti naskah.

### 3.1 Hubungan dengan orientasi gameplay

Arah dominan dari spawn menuju tugu/bos/keluar mengikuti perjalanan pada peta, dengan variasi cabang, lekukan dan ruang pertarungan. Karena rombongan singgah di pusat, masuk ke wilayah berikutnya dari sisi yang masuk akal. Rancangan orientasi dominan: Lv1 fleksibel sesuai posisi awal istana; Lv2–3 ke Selatan, Lv4–5 ke Barat, Lv6–7 ke Utara, Lv8–9 ke Timur, Lv10 menuju Benteng Kelabu dari istana (sesuaikan posisi final). Lv11 bebas, bukan geografi Arunika. Ini bukan aturan setiap langkah pemain.

**Keputusan pemilik 17-12-2026:** level tidak harus searah dan boleh belok. Level awal boleh dimulai ke kanan agar mudah, lalu belok bila perlu. Penerapan Tahap 7B: Lv1 tetap ke kanan (level belajar); Lv2 menjadi tangga turun (ke kanan lalu ke bawah, menuju selatan); Lv3 sudah menyusuri pesisir selatan ke kanan dengan laut di bawah, tidak diubah.

Jangan sekadar memutar gambar peta lama. Jika merotasi/mencerminkan layout, transformasikan zona, spawn, tugu, gerbang, jembatan, telegraf, arah angin/ombak, kamera, staging sinema dan navigasi bot. Uji konektivitas, collision dan keterbacaan pada landscape; peta vertikal boleh memiliki ruang arena lebih lebar dan jalan berkelok. Pertahankan mekanik level yang telah berfungsi. Peta dunia tetap Utara di atas; jangan putar peta global mengikuti slot pemain.

## 4. Menu utama berbasis peta

**Keputusan:** peta menggantikan pemilihan level berbentuk daftar yang sekarang, bukan menghapus semua fungsi menu. Pertahankan pilihan kesulitan, tombol mulai, audio, konfigurasi kontroler, pairing, pilihan peran dan aturan save/progres. Pemilihan kontroler/peran berlangsung setelah MULAI seperti alur yang telah ada, kecuali perubahan tersebut disetujui pada tahap UI.

Rancangan layout: peta mendominasi layar landscape, judul Empat Penjuru, kompas sederhana, indikator pemulihan, serta panel informasi lokasi terpilih di sisi atau bagian bawah yang tidak menutup titik penting. Klik/sentuh atau kontrol menu yang sah memilih marker; nama lokasi, nomor level, status progres, kesulitan dan tombol MULAI terlihat jelas. Zoom/geser ringan ketika lokasi dipilih boleh digunakan, tetapi pilihan tetap dapat dibatalkan dan keseluruhan peta mudah ditemukan. Tidak perlu mini-game perjalanan.

- Marker lokasi memiliki ikon landmark unik dan nomor; tugu punya simbol cahaya yang konsisten. Lokasi penjaga utama memakai identitas Penjaga tanpa nama/bos tersembunyi yang membocorkan cerita.
- Status terkunci: siluet berkabut/redup, tidak dapat memulai. Status terbuka belum tamat: jelas dapat dipilih, tetapi lingkungan belum dianggap pulih. Status tamat: warna pulih dan simbol tugu menyala. Pemilihan ulang level yang telah tamat tetap tersedia.
- Istana adalah landmark/persinggahan, bukan marker level yang memberi tombol mulai kampanye baru.
- Benteng Kelabu tampak sebagai tujuan terakhir. Sebelum pengungkapan Lv10, jangan tampilkan Lv11, jumlah total 11, placeholder titik, siluet portal, label Arka, informasi bos final, atau progres yang membocorkan level tersembunyi.
- Setelah pengungkapan Lv10, menu dapat menawarkan akses Dimensi Perbatasan melalui indikator portal pada Benteng Kelabu atau panel terpisah, bukan tugu baru di daratan. Detail UI akses ulang masih fleksibel. Denominator indikator tugu selalu 10, termasuk setelah Lv11.
- Pertahankan keterbacaan tanpa bergantung pada warna saja (ikon, bentuk, teks singkat dan status). Hindari tooltip yang hanya dapat dipakai mouse; dukung sentuh dan input menu existing. Uji layar kecil dan klik/tap marker yang berdekatan.

## 5. Peta yang hidup dan berubah

Satu aset geografi/layer bersama, bukan gambar terpisah yang bentuk pulaunya berubah setiap kali. Usulan lapisan: laut/latar, relief daratan, bioma/landmark, jalur, animasi dekoratif, Kabut, jaringan tugu, Penjaga, rombongan, marker interaktif, panel UI. Pertahankan gaya visual game; teknik prosedural Canvas atau aset buatan sendiri dapat dipilih. Ilustrasi peta yang dibahas adalah konsep, bukan aset final. Tidak memakai aset internet berizin tidak jelas.

| Keadaan | Visual dan makna |
|---|---|
| Prolog sejarah | Peta damai, kemudian serangan Kabut dua ratus tahun lalu; kembali damai sesaat sebelum kondisi masa sekarang. |
| Awal kampanye | Istana/area pusat aman relatif, Lembah Bunga masih perlu dipulihkan. Penjuru berkabut, tugu belum aktif. |
| Ritual tugu selesai | Marker tugu menyala sebelum bos; jangan samakan dengan wilayah sudah selamat. |
| Bos kalah | Kabut wilayah mereda, warna bioma pulih, dan jalur berikutnya terbuka. |
| Penjaga dibebaskan | Simbol/siluet Penjaga setempat kembali berwarna; ia tetap di wilayahnya. |
| Sembilan tugu | Keempat Penjaga pulih, aliran jaringan terlihat. Benteng Kelabu masih redup. |
| Tugu ke-10 menyala | Sepuluh simbol terang; dunia tampak pulih, musik memberi kesan kemenangan, tetapi progres level belum sah. |
| Jebakan Gerbang | Kirana di istana memulai ritual. Rombongan masih di Benteng Kelabu. Aliran yang semula menuju istana dibelokkan di Tugu Gerbang menuju segel di benteng. Gerbang istana padam sebelum terbuka; segel pecah. |
| Pemudar menyerang | Kesepuluh tugu berkedip/redup, Kabut mulai merembes dari masing-masing. |
| Pertahanan Penjaga | Empat aliran energi dari wilayah menuju kedua tugu pusat, membendung Kabut. Penjaga tetap di wilayah masing-masing. Tidak ada timer gameplay. |
| Pemudar kalah | Seluruh tugu kembali normal; setelah Arka terungkap, akses portal Lv11 tersedia. |
| Akhir kampanye | Arunika aman. Para Penjaga menutup portal setelah semua keluar, lalu membantu Kirana memulihkan jalur energi yang disabotase. Rombongan kembali ke istana dan Gerbang berhasil dibuka. Tidak ada tugu kesebelas. |

Animasi ambient yang diinginkan: ombak pesisir, awan bergerak, pepohonan bergoyang, kunang-kunang, Kabut bergerak, Penjaga dalam wujud miniatur setelah bebas (mis. Fajar terbang di sekitar Pulau Awan). Jaga agar marker tetap terbaca. Musik menu yang semakin kaya saat penjuru pulih merupakan usulan polishing, bukan syarat MVP. Tidak perlu menambah beban render berlebih; gunakan cache lapisan statis dan efek ringan jika sesuai runtime.

## 6. Data progres dan konsistensi sinematik

Pisahkan minimal state berikut secara konseptual: lokasi dapat dipilih, level tamat, tugu dimurnikan, wilayah pulih, Penjaga bebas, event pencemaran/pertahanan sementara, pengungkapan Lv11 dan tamat kampanye. Jangan menggunakan indeks level saja untuk semua state. Pilih representasi teknis minimal sesuai engine; tidak mewajibkan migrasi besar.

- Menu membaca progres tersimpan sesuai aturan unlock yang sudah berlaku. Pemilihan kesulitan tidak diam-diam menghapus akses level yang telah terbuka; peta tidak boleh mengubah aturan progres per kesulitan tanpa keputusan pemilik. Indikator tamat per kesulitan boleh terpisah dari pemulihan dunia kumulatif. Cara menyajikan keduanya merupakan keputusan UI fleksibel.
- Peta sinematik membaca progres perjalanan/run serta overlay kejadian sementara. Jangan mengambil seluruh warna dari save global ketika sedang memutar ulang Level 3 atau Lv10. Replay tidak mengurangi progres permanen yang telah sah.
- Mulai langsung dari level terbuka: rekonstruksi konteks naratif prasyarat yang semestinya (temuan Lendi, penelitian Kirana, Penjaga dan tugu sebelumnya). Tidak memaksa main ulang semua level, tidak menggandakan upgrade atau item. Simpanan lama tetap kompatibel.
- Skip cutscene menyelesaikan event penyerahan barang, perubahan lokasi dan pengungkapan yang sah sekali saja. Persinggahan istana tidak memberi tambahan poin. Retry checkpoint tidak mengulangi persinggahan atau prolog.
- Transisi peta memakai jalur yang sama dengan geografi; gerak miniatur rombongan/jejak cahaya singkat menunjukkan kunjungan ke istana bila relevan. Adegan naratif tidak menahan pemain hanya karena animasi perjalanan panjang.

## 7. Urutan implementasi dan kriteria penerimaan

Kerjakan sebagai milestone khusus peta (Tahap 7A, sesudah Tahap 6 dan sebelum/bersama penyelarasan cerita serta level lokal Tahap 7B). Jangan menggeser pekerjaan Tahap 3 yang sedang berjalan. Tahap 7A membuat peta/menu/transisi inti dengan konten Lv1–3 yang nyata serta fixture state masa depan yang terisolasi; persinggahan setelah Lv5/7/9 dan sinematik Lv10/11 diaktifkan saat level bersangkutan tersedia. Tahap 7B menyelaraskan prolog, Lendi, Tirta, persinggahan pertama, dan orientasi peta lokal lama. Tidak membuka level yang belum bisa dimainkan hanya karena markernya telah digambar.

Kriteria minimal:

1. Semua lokasi Lv1–10, istana, empat penjuru dan dua tugu pusat terlihat dalam geografi konsisten. Lv11 tidak bocor sebelum waktunya.
2. Pemilihan level terbuka, kesulitan, mulai, kontroler, peran, audio, dan save lama tetap berfungsi; marker terkunci tidak dapat dimulai.
3. Peta perjalanan menggunakan aset/geografi yang sama; rute kembali ke istana setelah Lv3/5/7/9; scene fisik Kirana dan penyerahan barang mengikuti naskah.
4. Tugu menyala sebelum bos; pemulihan wilayah setelah bos; keadaan sinematik sementara tidak merusak save/replay. Fixture memperlihatkan urutan Lv10 lengkap tanpa membuka progres sungguhan.
5. Uji desktop, landscape kecil, sentuh/pointer, slot kontroler yang didukung, mulai langsung level terbuka, skip, replay, dan transisi tanpa duplikasi poin. Jalankan regresi existing dan smoke/matriks bila perubahan menyentuh runtime kampanye.
6. Catat hasil visual dan risiko performa; tidak mengklaim uji Android/HP fisik bila hanya headless atau simulasi.

## 8. Detail yang belum dikunci

Garis pantai, koordinat relatif, ukuran tiap bioma, gaya top-down/isometrik ilustratif, nama daerah non-level, ikon final, rincian latar istana, kamera, durasi, intensitas Kabut, musik, serta mekanisme akses ulang Lv11. Prototipe boleh memberi usulan, tetapi jangan mengubah urutan kampanye, posisi regional, fungsi istana, tiga sambungan antardimensi, aturan spoiler atau batas 10 tugu tanpa keputusan pemilik.
