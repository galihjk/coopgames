# Progres Empat Penjuru — stabilisasi fondasi

15 Desember 2026 (WIB) · Baseline audit `2027364` · Cakupan A1–A6

## Perubahan

| Temuan | Perubahan | Berkas dan fungsi |
| --- | --- | --- |
| A1 · Aksi musuh setelah kalah | Entitas yang kalah berhenti diproses sebelum aksi atau pemanggilan bantuan. Persiapan yang masih terikat pada pelaku dibatalkan. Proyektil yang sudah meluncur dan batu Golem yang sudah dirender jatuh tetap menyelesaikan lintasannya. Zona bos menunggu dampak batu yang masih aktif sebelum dinyatakan aman, sehingga tim yang tumbang karena batu masih bisa mengulang zona tersebut. | `js/entitas.js` `updateMusuh`, `kalahkanMusuh`; `js/data-musuh.js` `SERANGAN_M.lempar`; `js/main.js` `updateAlur`. |
| A2 · Posisi Lendi | Saat musuh tepat di pusat tim, Lendi memakai titik ikut normal di belakang rombongan. Posisi yang tidak valid diabaikan saat mencari target. Jika posisi Lendi rusak, ia dipulihkan ke dekat tim atau titik mulai, tanpa memakai koordinat rusak sebagai awal busur lompatan. | `js/sinema.js` `posisiLendiValid`, `updateLendi`, `lendiLoncat`. |
| A3 · Kedip dan batas progres | Tujuan harus tetap bebas bahaya dan tabrakan. Saat ada gerbang atau kabut tertutup, jalur langsung diperiksa terhadap batas progres. Tujuan juga harus berada di bagian peta yang terhubung, sehingga tembok di samping gerbang tidak menjadi jalan pintas. Rintangan biasa tetap dapat dilompati ketika kedua titik terhubung. Pencarian jarak petak memakai BFS yang juga dipakai bot, dengan aturan bot yang sama. | `js/entitas.js` `kedipKeluar`; `js/dunia.js` `penghalangProgres`, `garisBebas`, `petaJarak`; `js/bot.js` `arahJalan`. |
| A4 · Checkpoint dan gerak paksa | Penempatan ulang menghapus lintasan hanyut lama bersama momentum dorongan, sehingga frame pasang berikutnya tidak menimpa posisi pos. Siklus pasang dan aturan checkpoint yang lain tetap mengikuti gameplay yang ada. | `js/main.js` `taruhTim`, dipanggil oleh `ulangDariPos`. |
| A5 · Pembatalan perubahan kontroler | Pilihan kontroler dan mapping HP disiapkan sebagai draf. Hanya konfirmasi yang menerapkan kontroler, mapping, roster dan save. Kembali dari pairing membuka lagi draf untuk diedit. Kembali dari panel kontroler membuang draf. | `js/kontroler.js` `okKontroler`, `terapkanPilihanKontroler`, `kembaliKoneksi`, `kembaliKontroler`; jalur roster tetap melalui `js/main.js` `terapkanKontrolerTengah`. |
| A6 · Slot HP dan pemulihan pairing | ID lama mempertahankan slot saat tersambung kembali. Di layar pairing, HP terhubung mengisi slot kosong dahulu, kemudian menggantikan ID yang terputus jika diperlukan. Lanjut tanpa HP melepaskan mapping pada slot yang menjadi bot. Timer batal saat koneksi tidak lengkap dan semua slot diperiksa ulang saat timer selesai. Pemuatan pustaka yang gagal dapat diulang dengan Kembali lalu OK, termasuk bila sebagian pustaka sudah berhasil dimuat. | `js/kontroler.js` `isiSlotHP`, `hpDiSlot`, `bacaHP`, `aksiHP`, `segarkanKoneksi`, `selesaiKoneksi`, `lanjutTanpaHP`, `siapkanPad`, `muatSkrip`. |

Format `localStorage.empatpenjuru` tetap kompatibel. Uji memakai simpanan lama dengan daftar level tamat, level pilihan dan pengaturan suara. Pembatalan mempertahankan isi save, sedangkan konfirmasi hanya memperbarui pilihan kontroler. Tidak ada perubahan pada protokol bersama `pad/`. A7–A10 di luar tahap ini.

## Pengujian

Jalankan dari root repositori menggunakan Node.js. Pengujian regresi permanen ada di `uji/stabilisasi.cjs` agar bisa dijalankan ulang pada revisi berikutnya. Skrip diagnosis dan profil browser dibuat di luar repositori.

```powershell
node empat-penjuru/uji/stabilisasi.cjs
node empat-penjuru/uji/stabilisasi.cjs --edge
node empat-penjuru/uji/stabilisasi.cjs --matriks
```

Jika Edge terpasang di lokasi lain, set `EDGE_EXE` ke path `msedge.exe` sebelum menjalankan opsi `--edge`.

| Jenis bukti | Hasil |
| --- | --- |
| Regresi simulasi Node dengan DOM/Canvas tiruan | **8 lulus** untuk aksi musuh dan serangan independen, posisi Lendi, gerbang/kabut/Kedip, dan Ulangi dari pos saat karakter masih punya hanyut/dorongan. |
| Regresi dengan adapter HP dan muat skrip tiruan | **5 lulus** untuk pembatalan dan konfirmasi dari jeda, save lama, kegagalan timer, sambung ulang dan penggantian HP, Lanjut tanpa HP, serta retry saat dependensi terakhir gagal dimuat. |
| Browser nyata, Edge desktop headless | **Lulus.** Urutan panel kontroler → prolog → pilih peran → transisi → main ditampilkan dengan dua tokoh dan Path2D aktif. Tidak ada error JavaScript halaman pada smoke test. |
| Matriks bot berbenih, Node | **35/36 tamat** pada batas 720 detik simulasi. Lv1 12/12, Lv2 11/12, dan Lv3 12/12. Sebanyak 34 kasus tamat dalam 360 detik. Lv1 Sulit dengan tiga bot selesai dalam 374,9 detik. Perintah matriks keluar dengan status gagal karena satu kasus mencapai batas waktu. |
| Android fisik dan PeerJS antarperangkat | Belum diuji dalam tahap ini. Smoke Edge memakai alur lokal. Uji HP terarah memakai adapter dan timer tiruan. |

### Temuan matriks yang masih terbuka

Benih **3110**, Lv2 Hutan Gugur, Mudah, satu bot Ksatria, berhenti di Perkemahan Goblin pada gelombang kedua. Setelah 720 detik, bot berada di petak (35,7), goblin terakhir di (42,11) dengan 23 HP, dan garis pandang di antaranya melintasi air. `pandangBebas` bernilai benar, sehingga `botUpdate` mencoba mendekat langsung. `arahJalan` memberi arah memutar jika dipanggil.

Pada baseline, benih yang sama tamat dalam 136,2 detik. Menonaktifkan sementara hanya guard A1 di salinan proses uji mengembalikan hasil baseline. Guard tersebut mengubah jumlah pemanggilan angka acak dari entitas yang kalah, sehingga susunan gelombang kemudian berbeda dan memunculkan kondisi navigasi ini. Benih pemeriksaan tambahan 3111 dengan konfigurasi identik tamat dalam 144,8 detik. Navigasi tempur bot berada di luar A1–A6; skenario 3110 tetap ada dalam matriks agar kegagalannya terlihat.

## Playtest pemilik

1. **Lembah Bunga, bos dan penembak.** Kalahkan Golem saat batu sudah di udara dan kalahkan jamur setelah spora terlepas. Pastikan serangan yang terlepas masih bisa mengenai pemain, ancang-ancang yang dibatalkan hilang, serta Golem tidak memunculkan lendir baru setelah kalah.
2. **Hutan Gugur, Lendi dan danau.** Bermain dengan satu pemain dan satu bot. Berhenti dekat Lendi saat tawon mendekati pusat rombongan, lalu lewatkan lorong dan danau. Periksa kelancaran Lendi mengikuti tim dan kemungkinan bot bertahan terlalu lama mengejar musuh di seberang air. Benih 3110 dapat direproduksi tepat lewat matriks.
3. **Pantai Karang, Kedip dan checkpoint.** Pakai Penyihir Defensif Lv3 setelah upgrade Tugu. Coba memicu Kedip ketika telegraf Tirta mendesak pemain dekat batas kabut dan pastikan pemain tetap di arena. Dalam perjalanan menuju tugu, jeda saat tokoh mulai terseret pasang, pilih Ulangi dari pos terakhir, dan pastikan tokoh bertahan di pos. Gerbang terkunci sebelum ritual tercakup lewat fixture karena build Lv3 normal baru mendapat upgrade ketiga di Tugu.
4. **Dua HP fisik di WiFi yang sama.** Dari jeda, ubah susunan kontroler, OK, lalu kembali dua kali untuk membatalkan. Cocokkan jumlah tokoh, slot, dan roster dengan konfigurasi aktif sebelumnya. Ulangi pairing dan putuskan satu HP ketika layar menampilkan semua HP tersambung. Layar harus tetap menunggu. Sambungkan ulang HP yang sama, lalu coba HP pengganti ketika ID lama offline. Pastikan hanya perangkat yang memperoleh slot dapat menggerakkan tokohnya. Coba pula Lanjut tanpa HP.
5. **Muatan pustaka gagal.** Pada tab baru sebelum pernah memilih HP, putus akses internet ketika membuka pairing. Setelah layar melaporkan gagal memuat pustaka, pulihkan koneksi, pilih Kembali lalu OK. Pastikan kode ruang dan QR muncul tanpa memuat ulang halaman game.
