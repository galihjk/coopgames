# Keputusan mekanik dan fondasi Tahap 3

Keputusan ini melengkapi `MEKANIK.md` dan `RENCANA_TEKNIS_TAHAP_3.md`. Implementasi Tahap 3 memakai aturan berikut pada mekanik aktif dan menyediakan jalur uji bagi mekanik yang baru diaktifkan pada tahap berikutnya.

Bagian tentang efek yang masih opt-in dan Berkah seketika mencatat kondisi akhir Tahap 3. Untuk aktivasi reguler dan perubahan Berkah pada Tahap 4, gunakan [PROGRESS.md](PROGRESS.md#tahap-4--revisi-upgrade-reguler) dan [UPGRADE.md](UPGRADE.md).

## Q1 · Pelaku, persiapan, dan pelepasan

- Satu instance aksi musuh mengendalikan persiapan, isi telegraf, pelepasan dan pemulihan. Dampak lingkaran dan lajur terjadi satu kali pada tick pelepasan. Jika pelaku kalah sebelum pelepasan, persiapan terikat dibuang.
- Stun membatalkan aksi terikat musuh biasa. Bos menyimpan instance, waktu persiapan/pemulihan dan kemajuan visualnya. Pergantian fase dan bantuan baru menunggu akhir stun serta akhir aksi yang sedang berjalan. Bantuan yang sudah muncul tetap hidup dan fase bos tidak membersihkan stun.
- Batu Golem mulai mandiri saat dilempar. Spora dan Sembur Air menjadi mandiri saat proyektil muncul. Meteor, kawah, dan area mandiri berjalan dengan waktu dunia. Pancur Tirta terikat sampai semburan muncul. Cooldown sesudahnya memperhitungkan waktu yang sebelumnya tumpang tindih dengan persiapan semburan.

## Q2 · Status dan waktu

- Setiap slow memiliki durasi sendiri. Slow terkuat yang masih aktif menentukan laju gerak dan fase aksi terikat pada bagian tick tersebut. Stun memakai sisa terpanjang sesudah resistansi. Profil bos dapat memberi imunitas stun setelah stun habis secara alami.
- Stun pemain menghentikan gerak sukarela, serangan dan skill. Input skill pada tick stun dibuang. Root menahan perpindahan sukarela dan tetap mengizinkan aksi diam. Cooldown, umur status, bakar, proyektil lepas dan efek terjadwal memakai waktu dunia. Dorongan dan hanyut tetap bergerak dengan collision, termasuk ketika pemain sedang stun atau root.
- Imunitas status membersihkan status yang sesuai saat aktif dan menolak aplikasi baru. Imunitas damage dan shield mempunyai jalur terpisah. Perlindungan yang aktif saat benturan diperiksa sebelum aplikasi status benturan. Berkah dasar tetap memberi pemulihan dan revive seketika tanpa cleanse tambahan.
- Profil resistansi, durasi imunitas bos, dan counter di fixture adalah parameter uji. Tahap 3 belum memasang profil status baru pada kemampuan reguler atau bos permainan.

## Q3 · Collision per keluarga

| Keluarga | Tembok dan karang biasa | Gerbang terkunci dan kabut arena |
| --- | --- | --- |
| Tebasan, putaran, hantam, sapu, capit, kontak fisik dan tornado | Menghalangi dampak per korban | Menghalangi |
| Panah, spora, sinar, bola api, tetes, dan serpihan | Menghentikan lintasan. Ledakan horizontal menguji garis dari pusat ke setiap korban. Pantulan memeriksa setiap segmen. | Menghalangi |
| Ombak Tirta | Menghentikan muka lajur. Telegraf, efek visual dan damage memakai lajur yang sama. | Menghalangi |
| Meteor, kawah, Hujan Langit, batu Golem, Pancur, aura, Berkah, taman dan pancingan | Dapat melintasi | Menghalangi penempatan melewati batas dan dampak lintas batas |
| Perangkap dan akar yang kelak ditanam | Gunakan `lokasiTanamSah` dan uji lintasan dari lokasi ke korban. | Menghalangi |
| Petir berantai dan manipulasi waktu yang kelak diaktifkan | Uji lintasan tiap lompatan petir. Efek waktu dapat melewati tembok biasa. | Menghalangi masing-masing sasaran |

Tugu menghalangi gerak dan ombak Tirta. Proyektil biasa dan ledakan melewati tugu. Status yang sudah melekat, termasuk bakar, tidak mengulangi pemeriksaan garis tembak.

`batasTempurBebas` memeriksa lintasan langsung dan wilayah yang menjadi terpisah karena gerbang atau kabut. Bagian tembok yang menyambung ke pemisah progres ikut membatasi efek. `seranganBebas` juga memeriksa tembok untuk keluarga horizontal.

## Q4 · Benturan dan counter

- Urutannya ialah validasi benturan, imunitas damage penuh, counter, Gelembung Mana dan shield, mitigasi, lalu HP.
- Perisai Tangkis memakai posisi diam dan kerucut depan. Counter melee memberi stun pada penyerang. Counter proyektil membatalkan benturan awal, membalik kecepatan tanpa homing, serta mengganti pihak dan kredit ke pemain. Referensi pelaku asal tersimpan walaupun pelaku sudah kalah. Proyektil refleksi hanya sekali dipantulkan dan dapat mengenai musuh lain.
- Efek area, langit dan berkala tidak dapat direfleksikan. Tangkis tetap memberi pengurangan biasa selama cooldown counter. Fondasi refleksi diuji dengan profil opt-in. Defleksi kubah aktif memakai jalur terpisah yang membelokkan lintasan tanpa mengambil alih pihak atau kredit. Kedua efek baru belum diaktifkan di gameplay reguler Tahap 3.

## Q5 · Revive, retry, dan hasil pertemuan

- `bangkitkanPemain` mengubah status jatuh, HP, kebal, momentum dan statistik satu kali. Dipakai oleh bantuan manual, Berkah, Bunga, zona aman, retry dan sinematik Tanda yang sudah ada. Revive lain segera menghapus Bunga yang menunggu. Kesempatan dikonsumsi saat Bunga dijadwalkan.
- Bunga Kehidupan tercatat per slot selama perjalanan level, termasuk ketika slot ditinggalkan dan diisi lagi. Retry pos mempertahankannya. Level baru dan **MAIN LAGI** memulai kesempatan baru. Bunga yang masih menunggu pada tokoh aktif menunda wipe.
- Retry mengembalikan HP dan posisi, menghapus status sementara, shield, gaya paksa, proyektil, ancang-ancang, barang dan callback encounter sebelumnya. Upgrade, cooldown yang tersisa dan pemakaian Bunga diteruskan. Gelembung kembali siap sesuai timer yang masih tersisa.
- Kemenangan bos menunggu musuh, proyektil lawan dan dampak mandiri yang masih berbahaya. Wipe sebelum pengesahan tetap sah. Setelah kemenangan disahkan, jeda menuju sinematik tidak membuka kembali hasil.

Tahap 3 tidak menambah field pada format simpanan. Catatan pelaksanaan dan bukti pengujian ada di [PROGRESS.md](PROGRESS.md).
