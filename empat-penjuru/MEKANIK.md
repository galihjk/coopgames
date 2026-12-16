# Empat Penjuru — Kontrak mekanik pertarungan

**Status:** keputusan desain + usulan teknis yang ditandai. Baseline laporan Codex: commit `3451d46`, branch `empat-penjuru/stabilisasi-fondasi`. Jangan menganggap seluruh target di dokumen ini sudah terimplementasi. Periksa source aktual di repository sebelum coding.

## 1. Keputusan pemilik setelah audit

| ID | Aturan |
|---|---|
| A7 | Scaling ukuran tim berlaku saat gelombang berikutnya mulai. Musuh aktif dan proyektil terlepas mempertahankan pengali asal. Pergantian manusia/bot dengan jumlah sama tidak mengubah scaling. Sudah dilaporkan di 3451d46. |
| A8 | Pertahankan perilaku double-tap sekarang, termasuk skill pada ketukan kedua yang kemudian ditahan/digeser. Jangan mengubah kontrol. |
| A9 | Karang/penghalang memotong lajur ombak Tirta; telegraf, animasi, damage konsisten. Sudah dilaporkan di 3451d46. |
| A10 | Interaksi serangan area dan tembok bergantung jenis serangan; lihat usulan matriks §5. |
| D11 | Berkah dasar mempercepat revive, tidak instan. Revive instan melalui skill khusus Peri Kehidupan. |
| D12 | Zirah Emas otomatis aktif saat HP rendah, imun damage/slow/stun 5 detik. Ambang dan cooldown dituning. |

Pertahankan A1–A6, BFS bot dan pengujian yang sudah ada. Satu layar bersama, 1–4 tokoh termasuk bot, minimal satu manusia di sesi normal; peran duplikat sah. Gameplay solo tidak boleh tergantung tombol atau kemampuan kelas tertentu.

## 2. Status bersama

| Efek | Musuh biasa | Bos |
|---|---|---|
| Slow | Gerak dan kecepatan aksi/serangan melambat, termasuk ancang-ancang dan recovery yang terikat pelaku. | Sama dengan resistansi/besaran lebih ringan yang dituning. |
| Stun | Berhenti bergerak/bertindak, batalkan aksi serangan yang belum terlepas. | Berhenti sementara; lanjutkan aksi yang sama dari titik sebelumnya setelah stun habis. Durasi lebih pendek; kekebalan singkat setelah stun untuk mencegah penguncian tanpa batas. |
| Root | Gerak tertahan; bukan stun dan tidak otomatis menghentikan serangan. | Akar Penjaga Hutan memberi slow, bukan root. |
| Burn | Damage berkala. | Damage berkala, bukan penundaan aksi. |
| Knockback/tarikan | Perpindahan paksa dengan collision. | Pertahankan imunitas dorongan bos yang ada; perubahan khusus memerlukan keputusan balancing. |

- Stun yang diterapkan lagi menggunakan `max(sisa_lama, durasi_baru_efektif)`; tidak dijumlah atau dipotong oleh stun lebih pendek. Hitung resistansi bos sebelum perbandingan. Jeda imunitas bos dimulai saat stun berakhir, bukan setiap frame. Angka resistansi, durasi imun dan stun reguler tidak final.
- Slow tidak menurunkan kecepatan cooldown skill pemain. Efek atas pemain dan musuh harus jelas; status yang diblok oleh Zirah Emas/Berkah Perisai tidak boleh diperbarui tanpa batas. Usulan teknis: slow terkuat yang masih aktif, bukan penjumlahan; konfirmasi jika mengubah gameplay yang sudah ada.
- Imunitas damage tidak otomatis berarti imunitas status kecuali tertulis. Zirah Emas eksplisit kebal damage/slow/stun, Berkah Perisai menyerap damage dan kebal slow/stun selama shield aktif. Usulan teknis: saat imunitas terhadap status mulai, lepaskan status terkait yang sedang aktif agar sesuai pengalaman pemain; putuskan dalam implementasi, bukan cleanse universal.
- Root sekali per musuh per area akar Penjaga Hutan; area berbeda dapat memberi efek sendiri. Hindari stun/root/slow berkali-kali setiap frame. Gunakan identitas area/serangan dan interval tick.
- Cleanse seluruh slow/stun melalui Berkah dasar masih usulan lama, **tidak ditetapkan**. Jangan memasukkannya sebagai bagian otomatis perubahan revive.

## 3. Aksi terikat vs independen

Perbedaan utama: apakah aksi masih bergantung pada pelaku, atau objek/efek sudah dilepaskan? Jangan mengalikan seluruh `dt` dunia oleh status satu tokoh.

| Contoh | Sebelum dilepas / terikat | Setelah dilepas / independen |
|---|---|---|
| Golem | Ancang-ancang hantaman, pemanggilan yang belum terjadi | Batu yang sudah dilempar/jatuh tetap berjalan |
| Raja Goblin | Putaran/terjang/gerakan lompatan yang masih dilakukan bos | Objek serangan yang sudah dilepas, jika ada |
| Tirta | Sapuan, persiapan ombak | Ombak yang telah diluncurkan; pancur setelah benar-benar dipicu |
| Proyektil | Ancang-ancang menembak | Panah, spora, bola api yang telah meluncur |
| Meteor | Persiapan sebelum komitmen cast | Meteor yang telah dijadwalkan sebagai serangan independen, kawah api yang sudah terbentuk |
| Area | Aura yang mensyaratkan pelaku hidup/diam mengikuti prasyaratnya | Taman/akar/perangkap/jejak yang sudah ditanam menurut aturan kemampuan |

Slow memperlambat timer aksi terikat; stun musuh biasa membatalkan aksi terikat dan telegraf terkait, bos menjeda timer serta telegraf lalu melanjutkan. Visual merah tidak boleh terus maju sementara dampak belum bisa terjadi; recovery ikut laju aksi. Efek yang sudah independen tidak diperlambat, dibatalkan atau diulang karena stun/slow pelakunya. Penyihir Waktu juga mengikuti aturan ini. Pelaku kalah tidak memulai aksi, tidak memanggil bantuan baru; serangan independen yang telah lepas tetap selesai sesuai A1.

Usulan teknis: klasifikasikan pemilik aksi, status lifecycle, momen komitmen/pelepasan, dan ID serangan. Gunakan waktu simulasi (`dt`), bukan waktu dinding, serta event/counter yang tidak tergantung FPS. Jangan menambah timer async yang masih bekerja setelah level dibongkar. Verifikasi `e.aksi`, `bahaya`, `peluru`, `jadwal` dan `TIAP` pada kode terbaru.

Bos memilih jurus yang sah untuk sasaran saat ini. Jika ada alternatif, lewati jurus terakhir dan utamakan jurus yang belum muncul dalam tiga pilihan terakhir. Bila hanya jurus jauh yang sama tersedia, bos mencoba mendekat sejenak sebelum boleh mengulanginya. Masa cangkang Tirta mengikuti batas HP dan berjalan terpisah dari riwayat pilihan. Terjang Raja Goblin memeriksa jalur badan ke tepi sasaran dan memakai titik mendarat sebagai pusat benturan.

## 4. Damage, counter, cooldown dan revive

- Refleksi (Perisai Tangkis/Tangkisan Angin) mengubah proyektil menjadi serangan balik yang sah, lintasan berbalik menurut desain, tidak auto-lock penembak. Dapat mengenai musuh lain. Bedakan refleksi dari defleksi kubah Penjaga Benteng yang membelokkan proyektil keluar tanpa menjanjikan damage balik. Hindari refleksi berulang, damage ganda dan pemicu loop antar counter; simpan sumber, tim, provenance dan ID proyektil.
- Saat diam menghadap sumber melee, Ksatria dengan Perisai Tangkis yang siap mengambil seperempat damage awal dari pukulan, sebelum perisai dan zirah, serta meniadakan dorongan dari pukulan itu. Blok depan biasa memakai pengali setengah setelah serapan perisai. Tangkis dan refleksi berbagi cooldown 5 detik. Stun tangkisan 1,25 detik mengikuti resistansi dan imunitas stun bos yang sudah ada. Tangkisan tetap melindungi Ksatria jika penyerang sedang imun terhadap stun. Hantam Golem, Putar Raja Goblin, dan Sapu Tirta memakai jalur melee. Batu, ombak, pancuran, dan benturan area Terjang tetap mengikuti jalur bahaya area.
- Langkah Angin dicek sebelum damage pemicu benar-benar mengurangi HP; jika siap dan bergerak, batalkan damage dan dash aman. Tidak menembus tembok, air yang tidak dapat dilalui, jurang, gerbang dan kabut arena. Kedip memakai aturan A3; sayap Peri tidak mengabaikan batas progres. Gunakan perbedaan garis pandang vs jalur gerak untuk bot.
- Cooldown pasif punya indikator siap; status stun tidak mempercepat cooldown. Gunakan satu sumber waktu dan aturan pemicu yang jelas. Ambang HP Zirah Emas belum dikunci. Usulan 20%/30 detik dan penyelamatan pukulan fatal sebagai kandidat balancing, perlu diputuskan sebelum coding trigger. Durasi imunitas 5 detik sudah disepakati.
- Berkah biasa memulihkan teman hidup dan menambah progres revive teman tumbang dalam jangkauan. **Tidak melakukan instant revive**. Besar tambahan progres belum ditentukan; pastikan beda nyata dari Peri. Penyembuh tetap punya kecepatan revive normal lebih tinggi. Peri hidup mengaktifkan revive otomatis dekatnya; Taman Peri membantu revive otomatis area tetap; skill Peri membangkitkan instan semua teman tumbang dalam jangkauan dengan sebagian HP. Bunga Kehidupan self-revive sekali per level, bukan per frame/gelombang.
- Usulan teknis: satukan jalur penyelesaian revive agar `tumbang`, HP, timer/progres revive, Bunga tertunda, status gerak paksa dan status lain tidak bertentangan. Jangan membangkitkan orang dua kali karena Berkah/Bunga/Taman bersamaan. Pertahankan revive otomatis setelah zona dan aturan wipe baseline selama tidak diubah. Kandidat: beberapa Peri tidak menjumlahkan laju revive otomatis, HP bangkit tidak penuh, Peri tetap rentan ketika melayang. Detail angka dan prioritas event diuji.
- Shield/perlindungan pengurang damage Pendekar Mentari bukan imunitas. Pertahankan aturan healing diri yang sudah berlaku, jangan mengubah seluruh sumber heal untuk menyesuaikan satu spesial.

## 5. Serangan dan tembok (A10)

Keputusan pemilik: **bergantung jenis serangan**. Matriks berikut merupakan rekomendasi klasifikasi awal, bukan keputusan terperinci yang telah dikonfirmasi. Cocokkan dengan inventaris A10 pada `PROGRESS.md` terbaru (lokal); laporkan konflik dan minta persetujuan bila mengubah perilaku signifikan.

| Kelompok | Contoh | Usulan terhadap tembok/karang |
|---|---|---|
| Serangan fisik dekat | Tebasan, putaran | Target di balik dinding tidak kena |
| Proyektil horizontal | Panah, bola api, gelombang cahaya, Panah Bintang | Terhalang menurut lintasan; tembus musuh bukan tembus tembok |
| Ledakan/gelombang horizontal | Ledakan bola api, ombak Tirta | Dinding menghalangi propagasi; ombak A9 wajib |
| Serangan turun dari langit | Meteor, Hujan Langit, petir turun | Boleh menghantam area sah tanpa garis horizontal; tidak menembus batas progres |
| Dukungan area | Aura pemulihan, Berkah | Tidak dibatasi tembok biasa (usulan) |
| Waktu | Penyihir Waktu | Tidak dibatasi tembok biasa, hanya musuh aktif yang sah (usulan) |
| Area menetap/chain/counter | Akar, trap, kawah, tornado, petir rantai, refleksi | Tetapkan berdasarkan mekanisme/asal; jangan otomatis menyamakan semua AoE |

Batas progres berbeda dari dinding biasa. Serangan tidak boleh mengaktifkan/menyelesaikan zona yang belum sah, menembus gerbang terkunci untuk mengakali progres, membunuh bos belum muncul, atau melewati batas arena. Cocokkan telegraf, visual dan hitbox; periksa radius/kapsul saat dekat dinding. AI boleh menembak melintasi air saat valid, tetapi harus mencari jalur gerak jika mendekat tidak mungkin.

## 6. Retry, kemenangan, transisi dan data

- Pertahankan perbaikan checkpoint A4, kontroler atomik A5, pemulihan pairing A6. Jangan mengembalikan perbaikan ini saat mengubah sistem status. Snapshot build tetap menurut slot dan jatah yang sah. Perubahan roster tidak menggandakan jatah atau mengulang ritual.
- Retry membersihkan state sementara yang tidak boleh terbawa (hanyut/dorong telah diperbaiki); inventaris status, jadwal, summon, trap, cooldown dan Bunga, tentukan mana direset vs tetap menurut aturan checkpoint. Pemakaian Bunga dibatasi per level; definisi retry yang mereset kesempatan perlu diselaraskan dengan baseline dan persetujuan, jangan menambah eksploit diam-diam.
- A1: serangan independen yang sudah dilepas boleh menyelesaikan lintasan. Kemenangan zona/bos mengikuti kebijakan aman yang telah diperbaiki; jangan diam-diam menghapus batu untuk memenangkan tim. Saat transisi naratif final, pisahkan kemenangan gameplay yang sudah sah dari tumbang sinematik, agar tidak memicu wipe/retry atau progres ganda. Efek tersisa tidak mengganggu cutscene final setelah kontrol diambil. Tentukan kebijakan tie (tim wipe dan bos mati) dari baseline sebelum perubahan.
- Ritual memurnikan tugu terpisah dari status bos/zona. Lv10 tidak langsung membangkitkan bos setelah ritual; Lv11 tidak memberi fallback upgrade. Lihat cerita, naskah dan roadmap.

## 7. Pengujian minimum

Pertahankan `node empat-penjuru/uji/stabilisasi.cjs`, opsi `--edge`, `--matriks` (cek nama/perintah terbaru). Tambah uji unit/fixture yang dapat diulang untuk slow timer, stun biasa vs bos, stun overlap, imunitas boss, projectile/meteor/kawah independen, refleksi, dash/Kedip, Zirah, shield, revive bersamaan, Bunga, collision dan retry. Uji semua peran, 1–4 tokoh, bot, kelas duplikat dan tiga kesulitan. Pastikan matriks 36 benih asli tetap dijalankan, termasuk 3110 dan 3012; laporkan kegagalan, jangan ganti benih. Bedakan fixture/adapter, headless, dan playtest Android/PeerJS fisik. Angka balancing tidak dapat dianggap final dari simulasi saja.
