# Empat Penjuru — Spesifikasi upgrade

**Status:** acuan desain konsolidasi 15 Desember 2026. Efek dan syarat berikut adalah target pengembangan, bukan klaim sudah terimplementasi. Parameter yang tidak ditentukan tetap memakai baseline atau dituning lewat playtest. Sumber: `data-upgrade.js` lama, worksheet `Empat_Penjuru_Ide_Upgrade_v3.xlsx`, diskusi koreksi setelah v3, dan keputusan pemilik setelah audit. Dokumen ini mengungguli worksheet jika bertentangan. `MEKANIK.md` mengatur status, collision, revive dan scaling. `HUD_TANDA_PENJURU.md` mengatur presentasi.

## 1. Progres dan prinsip

- Empat peran, masing-masing 3 jalur (ATK/ofensif, DEF/defensif, SKILL) × 3 tingkat, serta 3 alternatif Warisan Legenda. Total 36 reguler + 12 spesial = 48 definisi.
- Tiap tingkat harus dibeli berurutan pada jalurnya. Satu tugu memberi satu pilihan per slot; tidak wajib komposisi empat peran. Kesempatan ke-7 paling awal untuk spesial (dua jalur Lv3). Spesial memakai satu kesempatan; maksimal satu per build. Jika ketiga jalur Lv3 sebelum memilih, ketiga alternatif tersedia **ditambah upgrade rahasia** (lihat di bawah). Tidak ada spesial gratis.
- Level 10: 9 reguler + 1 spesial sebelum Sang Pemudar. Level 11: build penuh, tidak ada tugu/upgrade. Jatah pra-level ketika mulai langsung dari menu mengikuti jumlah tugu yang seharusnya sudah dilalui; Lv11 tepat 10, tidak 11. Jangan memberi ulang poin saat retry. Pertahankan aturan snapshot, reset, pemilihan bot dan slot kosong serta save lama.
- ATK+DEF memberi dua efek pasif tanpa aktivasi skill. ATK+SKILL memperkuat serangan biasa dan skill; DEF+SKILL memperkuat pertahanan pasif dan skill. Efek reguler kumulatif kecuali penggantian disebutkan. Pertahankan bonus angka dan perubahan rupa yang masih cocok. Tidak ada tombol tambahan; serangan saat diam dan double-tap tetap.
- Jangan nerf dengan menghapus konsep spesial sebelum mencoba; tiap spesialisasi harus terasa kuat dalam aspek berbeda. Balancing damage, radius, durasi, cooldown, target cap, biaya performa dan ko-op melalui playtest. Nama kemampuan mengikuti tabel, nama kerja spesial dapat disempurnakan dengan persetujuan.
- Usulan teknis untuk pergantian peran: simpan pasangan jalur spesial, bukan ID bentuk peran; tafsirkan pasangan menjadi spesial peran baru seperti tingkat reguler. Ini menjaga jatah, tetapi belum keputusan eksplisit pemilik. Verifikasi sebelum mengunci migrasi data. Berganti peran/replay tidak memberi upgrade ekstra.

## 2. Ksatria

Serangan dasar tebasan sektor; skill Putaran Pedang. Ketahanan bawaan dan ancaman lebih tinggi dipertahankan.

| ID | Nama | Efek target |
|---|---|---|
| K-A1 | Pedang Baja | Tebasan lebih lebar dan jauh, pedang berkilau. |
| K-A2 | Tebasan Beruntun | Setiap ayunan utama diikuti ayunan balik ke sasaran yang sama (bukan tebas belakang, bukan hanya ketiga). Susulan punya damage sendiri; jika terlalu kuat turunkan angka susulan, jangan hapus. |
| K-A3 | Pedang Petir | Setiap serangan ketiga ayunan utama normal, ayunan balik diganti tebasan petir 360° yang melukai dan memberi stun singkat. Serangan lain tetap dua ayunan. Pedang menyala kuning. |
| K-D1 | Zirah Perak | Damage diterima berkurang, zirah perak. |
| K-D2 | Perisai Tangkis | Saat diam, blok mengurangi damage serangan depan. Counter siap setiap 5 detik. Tangkisan melee meniadakan dorongan dari benturan dan menyisakan seperempat damage awal sebelum perisai atau zirah. Tampilkan “tangkis” dan bunyi logam. Penyerang bisa terkena stun, dengan durasi lebih singkat untuk bos. Proyektil yang bisa dipantulkan berbalik dengan jejak terang dan dapat mengenai musuh lain. |
| K-D3 | Zirah Emas | Aktif otomatis ketika HP rendah, imun damage, slow dan stun 5 detik; tetap bisa bergerak, menyerang, skill. Kubah emas berkilat di arah pukulan yang ditahan. Ada indikator cooldown. Ambang HP belum dikunci; 20% dan CD 30 detik adalah kandidat, bukan angka final. Kandidat proteksi pukulan fatal jika siap perlu persetujuan saat merinci trigger. |
| K-S1 | Putaran Lebar | Putaran lebih luas dan kuat, jejak biru. |
| K-S2 | Pusaran Penarik | Dua putaran; pertama menarik musuh ke tengah. |
| K-S3 | Angin Puyuh | Pusaran tersisa memberi damage berkala dan slow; baseline tarikan ringan dapat dipertahankan. |
| K-AD | Pendekar Mentari | A: petir ketiga juga melepas gelombang cahaya menembus musuh, ke depan dan melingkar di sekitar Ksatria (efek sama; pemilik 21-12-2026). D: teman yang dilewati dan Ksatria mendapat pengurangan damage sementara, bukan imunitas. Skill reguler tetap. **Tidak ada denyut heal 360°** (salah masuk v3, milik Pendeta Mentari). Zirah putih-emas. |
| K-AS | Pendekar Badai | A: petir ketiga menyambar musuh tambahan, digambar sebagai petir dari langit (21-12-2026). S: bisa bergerak sambil berputar, pusaran mengikuti dan menarik, petir pertama per musuh selama satu aktivasi memberi stun; sesudah putaran pusaran tersisa seperti Angin Puyuh. |
| K-DS | Penjaga Benteng | D: Tangkisan Angin mengembangkan Perisai Tangkis, tetap stun melee dan **memantulkan** proyektil depan, ditambah hembusan 360° mendorong dan slow. S: Putaran tetap jalan (dengan upgrade skill-nya), lalu kubah pelindung tim di sekitar Ksatria (keputusan pemilik 19-12-2026; dulu "Putaran diganti kubah"), memancing musuh dan **membelokkan** proyektil masuk (bukan refleksi pasif); teman di dalamnya memakai perisai terlihat yang mengurangi damage (21-12-2026); efek angin di tepi; saat habis kubah meledak menjadi hembusan. Durasi dan cara mitigasi kubah dituning. |

## 3. Pemanah

Serangan dasar panah jarak jauh; skill Hujan Panah (kipas panah ke depan, Lv3 juga hujan dari langit).

| ID | Nama | Efek target |
|---|---|---|
| P-A1 | Panah Tajam | Panah menembus satu musuh tambahan, busur baru. |
| P-A2 | Tembakan Ganda | Dua panah sekaligus. |
| P-A3 | Panah Kristal | Pola serangan berulang: dua panah, dua panah, lalu satu panah kristal dengan batang biru terang. Benturan pertama kristal menyebarkan pecahan yang melukai dan memperlambat semua musuh dalam area yang terjangkau dari titik benturan. Panah Tajam tetap memberi tembus terhadap musuh. |
| P-D1 | Jubah Daun | Gerak jauh lebih cepat (tanpa bonus tahan). Saat diam dan tidak ada musuh di kerucut depan, otomatis membidik musuh terdekat dalam jangkauan ke segala arah (garis pandang tetap wajib). Musuh di depan tetap diutamakan, jadi pemain masih memilih sasaran lewat arah hadap. Keputusan pemilik 17-12-2026. |
| P-D2 | Langkah Angin | Saat bergerak dan akan terkena damage, batalkan damage pemicu, otomatis dash sesuai arah gerak dan kebal damage selama dash. Tidak menembus dinding, jurang, gerbang terkunci atau batas progres. Indikator siap dan cooldown. Bukan lari cepat setelah menerima damage. |
| P-D3 | Kamuflase | Diam 2 detik menjadi tersamar, musuh berhenti mengincar sementara sesuai aturan tipe musuh baseline (±4 detik lama); visual jelas. |
| P-S1 | Hujan Lebat | Panah lebih banyak dan rapat, bulu emas. |
| P-S2 | Hujan Perangkap | Kipas Hujan Lebat diikuti tiga lemparan perangkap berurutan yang melengkung ke titik berbeda di depan. Jebakan berupa **pencapit**: saat diinjak, rahang menutup sesaat kemudian dan menjepit **semua** musuh darat di atasnya (damage + stun), lalu hilang. Batas 6 jebakan aktif dengan umur panjang, sehingga cast ke-3 yang menggusur jebakan cast pertama (pemilik 22-12-2026; dulu batas 3, satu musuh, langsung terpicu). Jebakan juga hilang saat kedaluwarsa. Jebakan jejak Pemburu Rimba memakai perilaku pencapit yang sama. |
| P-S3 | Hujan Langit | Selain kipas, panah jatuh dari langit pada area; musuh dalam area mendapat damage dan slow. |
| P-AD | Pemburu Rimba | A: elang menyambar saat Panah Kristal terpicu; semua musuh di lintasan serangan terkena slow, bukan saat hanya terbang mendampingi. D: bergerak meninggalkan trap stun berkala, jumlah trap aktif dibatasi. Skill reguler tetap. |
| P-AS | Pemanah Bintang | A: serpihan bintang mengganti serpihan kristal, tetap slow dan menembus musuh. S: seluruh Hujan Lebat, Perangkap, Langit tetap aktif; tambahan satu panah bintang raksasa menembus musuh segaris dan meninggalkan jejak cahaya yang melukai serta slow. |
| P-DS | Penjaga Hutan | D: saat Kamuflase mulai aktif, area akar hidup tumbuh pada tanah di posisi saat itu, menetap walau pemanah bergerak atau kamuflase habis. Musuh masuk dijerat sekali per area; bos hanya slow. S: semua efek Hujan Panah tetap, ditambah area akar lebih luas yang menetap. Area pasif dan skill bisa hidup bersamaan di tempat berbeda. Akar visual menjangkau musuh, bukan aura mengikuti karakter. |

## 4. Penyihir

Serangan dasar bola api dengan ledakan; skill Meteor.

| ID | Nama | Efek target |
|---|---|---|
| M-A1 | Api Besar | Damage dan luas ledakan meningkat; ujung topi menyala. |
| M-A2 | Api Beruntun | Tiap serangan ketiga menjadi tiga bola api. |
| M-A3 | Api Biru | Api biru, musuh terbakar (damage berkala). |
| M-D1 | Selubung Bintang | Selubung mana tipis berbintang menahan separuh damage satu pukulan, lalu muncul lagi setelah 8 detik (parameter playtest; 12 dtk terasa terlalu lama, 17-12-2026). Versi lemah Gelembung Mana; jubah berbintang tetap menjadi wujud tokoh. Menggantikan Jubah Bintang (+HP) atas keputusan pemilik 17-12-2026. |
| M-D2 | Gelembung Mana | Menyerap satu pukulan, pecah dengan riak sian, lalu muncul kembali. Proyektil yang memecahkannya dipantulkan balik (aturan pantul sama dengan Ksatria; status proyektil tidak kena). Indikator mengisi selama cooldown 7 detik (dulu 8; pantulan dan jeda 7 dtk keputusan pemilik 17-12-2026, mengganti +20% HP Jubah Bintang yang hilang). |
| M-D3 | Kedip | Otomatis pindah keluar telegraf lingkaran/lajur yang hampir aktif saat siap. Pertahankan perbaikan batas progres A3; rintangan biasa dapat dilompati sesuai konektivitas sah. Indikator cooldown terlihat saat kesiapan pulih. Baseline cooldown 10 detik. |
| M-S1 | Meteor Raksasa | Meteor lebih besar dan kuat, benturan memberi stun. |
| M-S2 | Kawah Api | Meteor menyisakan lantai api yang melukai berkala. |
| M-S3 | Meteor Beruntun | Tiga meteor berbaris, **sama besar dan sama kuat** (pemilik 22-12-2026: yang tengah dikecilkan; total damage sedikit turun, tetap skill terkuat): tambahan dekat pemain, titik utama, tambahan lebih jauh pada garis yang sama. Ketiga titik ditetapkan saat cast, jatuh berurutan dekat ke jauh (tidak retarget/acak). Damage tiap benturan dapat mengenai target yang sama; stun pakai durasi tersisa terpanjang. Semua efek meteor reguler berlaku. |
| M-AD | Penyihir Naga | A: naga biru (kepala bertanduk, badan panjang) mengorbit seperti peliharaan, lalu sering menyambar: terbang pelan ke musuh terdekat, diam sebentar saja, lalu pindah ke musuh terdekat lain yang belum disambar (maks 4) sehingga badan panjangnya menyapu kerumunan; bila hanya ada satu musuh (bos), naga menembus ke seberang lalu berbalik menyapunya lagi; lalu pulang ke orbit. Kepala/badan yang menyentuh musuh memberi damage berkala + burn (pemilik 22-12-2026). D: Gelembung pecah atau Kedip memicu naga biru melesat lurus ke **titik** musuh pemicu saat itu (tidak mengejar, tanpa tulisan) lalu meledak besar. Jika bahaya lingkungan/tidak ada musuh pemicu, pilih musuh terdekat yang valid; jika tidak ada, tetap orbit. Orbit hilang sementara saat meluncur; naga muncul kembali setelah jeda. Skill reguler tetap. |
| M-AS | Penyihir Bintang Jatuh | A: meteor kecil berkala ke musuh sekitar walau sedang bergerak, damage tanpa stun. S: Meteor Beruntun tetap, ditambah hujan meteor kecil ke musuh sekitar selama beberapa detik; meteor kecil tidak memberi stun. |
| M-DS | Penyihir Waktu | D: Kedip meninggalkan lingkaran waktu tetap di lokasi lama, musuh di area slow. S: Meteor Beruntun tetap, ditambah slow gerak dan laju aksi semua musuh aktif selama 4 detik; serangan independen tidak melambat. |

## 5. Penyembuh

Serangan dasar sinar cahaya; aura pulih saat diam dan revive normal lebih cepat. **Berkah dasar memulihkan dan mempercepat revive, tidak langsung membangkitkan** (keputusan setelah audit; mengubah perilaku baseline). Revive instan khusus Peri Kehidupan. Pertahankan aturan pemulihan diri baseline yang tidak diubah secara eksplisit.

| ID | Nama | Efek target |
|---|---|---|
| H-A1 | Sinar Terang | Sinar memantul ke satu musuh tambahan. |
| H-A2 | Sinar Kasih | Tambahan satu pantulan; dapat memantul ke teman dan memulihkan. |
| H-A3 | Tombak Cahaya | Setiap sinar ketiga diganti tombak besar yang menembus dan memberi stun pada tiap musuh yang terkena. |
| H-D1 | Tudung Bunga | Jangkauan aura pulih bertambah. |
| H-D2 | Aura Teduh | Teman dalam aura menerima damage lebih kecil. |
| H-D3 | Bunga Kehidupan | Sekali per level saat tumbang, bunga besar membungkus lalu mekar dan membangkitkan Penyembuh dengan HP penuh (pemilik 21-12-2026). Gelombang kehidupan memulihkan teman sekitar. Tidak mengonsumsi upgrade lain. |
| H-S1 | Berkah Melimpah | Berkah lebih sering dan luas, kelopak bunga. |
| H-S2 | Berkah Perisai | Teman yang dipulihkan memperoleh shield; selama shield aktif kebal slow/stun. |
| H-S3 | Taman Berkah | Taman di lokasi awal memulihkan berkala dan mempercepat hilangnya slow. Area bertabur bunga jelas terlihat dan berdenyut saat memulihkan. |
| H-AD | Pendeta Mentari | A: Tombak Cahaya ketiga memulihkan teman yang dilewati. D: Aura Teduh tetap memulihkan/melindungi teman dan sekaligus melukai musuh (50% damage serangan; dulu 60%, pemilik 22-12-2026). Saat Tombak keluar, denyut cahaya 360° melukai musuh dan memulihkan teman sekitar. Skill reguler tetap. |
| H-AS | Druid Badai | A: Tombak ketiga memicu petir hijau berantai melukai musuh dan memulihkan teman. S: seluruh efek Berkah, perisai dan Taman tetap; tambahan badai petir hijau mengikuti Druid, memberi mini-stun. Taman tetap pada lokasi cast. |
| H-DS | Peri Kehidupan | D: teman tumbang di dalam lingkaran aura Peri yang hidup menjalani revive otomatis (jangkauan = aura yang terlihat; untaian cahaya dari Peri + cincin kelopak menunjukkan progres), setelah bangkit mendapat shield singkat; Bunga Kehidupan tetap untuk diri sendiri. S: seluruh Berkah tetap dan semua teman tumbang dalam jangkauan bangkit instan dengan sebagian HP; Taman juga menjalankan revive otomatis di areanya. Sayap memungkinkan melayang melewati air dan rintangan rendah tanpa penalti gerak medan ringan, bukan tembok, jurang atau gerbang terkunci. Tetap dapat diserang. |

## 5b. Upgrade rahasia (Puncak Legenda)

Keputusan pemilik 22-12-2026. Syarat: ketiga jalur Lv3 **tanpa** Warisan, jadi baru muncul di upgrade ke-10 sebagai kartu ke-4 di samping ketiga Warisan. Benar-benar tersembunyi: tidak tampil di mana pun sebelum syaratnya terpenuhi. Efek: **gabungan ketiga Warisan peran itu** (AD + AS + DS), dengan rupa sendiri (badan emas-putih, hiasan Warisan AD, cincin tiga warna di kaki). Bot dan slot kosong tidak memilihnya. Harga yang dibayar: melewati Lv7–Lv9 tanpa Warisan, sehingga kekuatannya hanya terasa di bos Lv10 dan Lv11.

| Kode | Nama | Isi | Catatan |
|---|---|---|---|
| K-ADS | Panglima Cakrawala | Pendekar Mentari + Pendekar Badai + Penjaga Benteng | Kubah dan Restu Mentari tidak bertumpuk: dipakai potongan terbesar. |
| P-ADS | Pemanah Semesta | Pemburu Rimba + Pemanah Bintang + Penjaga Hutan | Penuh. |
| M-ADS | Mahapenyihir Semesta | Penyihir Naga + Penyihir Bintang Jatuh + Penyihir Waktu | Penuh. |
| H-ADS | Resi Semesta | Pendeta Mentari + Druid Badai + Peri Kehidupan | Penuh; kekuatan pemulihan tim perlu diuji bersama. |

### Peri dan balancing revive

Jangan menghilangkan kemampuan Peri karena tampak OP di atas kertas. Kandidat balancing: revive otomatis memerlukan waktu, HP bangkit sebagian, revive instan mengikuti cooldown Berkah, Bunga tetap sekali per level, beberapa Peri tidak menumpuk percepatan otomatis tanpa batas. Besar progres tambahan Berkah biasa, durasi revive otomatis/taman, HP bangkit, shield, dan interaksi revive bersamaan harus ditetapkan saat implementasi dengan uji solo dan tim. Usulan cleanse Berkah dasar dari v3 **belum disetujui**, jangan implementasikan diam-diam.

## 6. Kriteria penerimaan

- 52 definisi unik; 9 reguler/3 spesial/1 rahasia per peran. Uji syarat ke-7, pilihan semua jalur Lv3, reset, snapshot, retry, ganti peran, mulai langsung Lv10/11, bot dan slot kosong. Semua pemain akhir Lv10 memiliki 10 slot, hanya satu spesial.
- Uji setiap kemampuan yang diubah: trigger tepat, cooldown, kekebalan, sumber damage, interaksi dinding, status, visual siap, tidak double-hit karena frame, tidak memicu rekursi counter/chain tanpa batas. Perubahan rupa cocok dengan efek.
- Uji semua 12 spesial sendiri dan kombinasi tim, kelas duplikat, solo semua kelas, 1–4 tokoh, tiga kesulitan. Uji dengan fixture build penuh tanpa harus membuat Level 11 dahulu; fixture hanya alat uji, bukan shortcut pemain.
- Pertahankan semua regresi baseline dan matriks bot; update kartu, deskripsi, pohon upgrade, HUD, kontroler HP, bot dan animasi sesuai kemampuan sebenarnya. Tidak mengubah angka reguler yang tak berkaitan tanpa alasan dan catatan.
