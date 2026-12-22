# Empat Penjuru — Roadmap pengembangan

**Revisi 16 Desember 2026.** Gunakan roadmap ini bersama spesifikasi domain terkini. `CLAUDE.md` dan Git menyimpan keputusan historis.

## 1. Kondisi terakhir

- Game Canvas 2D statis, 4 peran, 1–4 tokoh, co-op satu layar, bot, pengendali HP, 3 kesulitan dan 10 level (Lv4 Gua Kristal, Lv5 Gurun Emas, Lv6 Rawa Kunang sejak 17-12-2026, Lv7 Puncak Salju, Lv8 Benteng Goblin, Lv9 Pulau Awan dan Lv10 Benteng Kelabu sejak 18-12-2026, Tahap 8) dengan dialog/sinema serta ritual. Tahap 4 merevisi 36 upgrade reguler. Dua belas Warisan Legenda, Level 11 dan ending mengikuti milestone masing-masing.
- Audit: `2027364`. Stabilisasi A1–A6 dilaporkan selesai pada `d74f3ae`. Penyempurnaan navigasi bot, A7/A9, A8 dipertahankan dan inventaris A10 dilaporkan pada `3451d46`. Branch `empat-penjuru/stabilisasi-fondasi`.
- Tahap 3 selesai pada `22dd40c`. Pengujian mencatat 37 regresi, smoke Edge, dan 36/36 skenario bot dengan benih asli. Lihat `PROGRESS.md` untuk bukti, hasil per jenis uji dan risiko.
- Tahap 4 selesai dengan 45 regresi, smoke Edge, dan 36/36 skenario bot asli. Parameter playtest dan panduan melanjutkan Tahap 5 ada di [PROGRESS.md](PROGRESS.md).
- Tahap 5A menyiapkan pilihan build 9+1, metadata jatah kampanye, serta 12 definisi kartu Warisan. Fixture menguji Lv10/Lv11. Efek pertarungan dan bentuk unik Warisan menjadi kelanjutan Tahap 5.
- Risiko terbuka: navigasi sudut sempit, keterbacaan ombak sangat pendek, Android fisik/multi-touch/PeerJS, pergantian roster dan berlindung rapat di karang. Lihat `PROGRESS.md` lokal terbaru; jangan timpa dengan versi unggahan sebelumnya.

## 2. Visi yang tidak berubah

Action RPG fantasi yang mudah dikendalikan namun kaya kombinasi build. Seret untuk bergerak, diam auto-attack, double-tap skill, satu kamera/satu layar. Solo maupun co-op dengan bot dan kelas duplikat harus dapat menyelesaikan kampanye. Kekuatan karakter dan visual berkembang tiap tugu. 10 pilihan sebelum bos Level 10, 11 level total. Level 11 wajib dan menjadi tempat menikmati build penuh. Cerita singkat, misteri terungkap bertahap, tidak menghambat gameplay. Fokus kesenangan dan identitas kemampuan, kemudian balancing angka melalui playtest.

## 3. Milestone dan gate

| Tahap | Cakupan | Syarat selesai |
|---|---|---|
| 0 | Audit dan stabilisasi A1–A6 | Dilaporkan selesai d74f3ae; regresi tetap dijaga. |
| 1 | Navigasi bot, A7, A9; A8 tetap, A10 inventaris | Dilaporkan selesai 3451d46; uji fisik masih terbuka. |
| 2 | Konsolidasi dokumentasi dan review implementabilitas | Semua dokumen desain ditempatkan di folder game; Codex rekonsiliasi dengan kode, inventaris A10 dan root instructions; catat pertanyaan terbuka. Belum mengubah gameplay. |
| 3 | Fondasi status pertarungan | Kontrak aksi terikat/independen, slow, stun, root, imunitas, waktu, collision, provenance damage/refleksi, lifecycle/revive; perubahan kecil dengan fixture/regresi. Putuskan rincian terbuka yang diperlukan. |
| 4 | Revisi 36 reguler | Per peran, pertahankan skill yang tidak berubah. Berkah biasa bukan instant; Peri belum di tahap ini. Perbarui kartu/visual/bot dan uji semua efek. |
| 5 | Data build dan 12 Warisan Legenda | 9+1, eligibility, UI pilihan, bot, snapshot, replay, role swap, penampilan dan kemampuan spesial. Uji build penuh dengan fixture walau level masih 3. Dapat dipecah per peran/kontrak. |
| 6 | Tanda Penjuru | Prolog singkat, tangan sementara dalam POSE, simbol baru dan inti, HUD lama + ikon spesial. Uji skip/retry, 1–4 slot, orientasi, tampilan kecil. |
| 7A | Peta utama, menu dan transisi | Satu geografi untuk pemilihan level, perjalanan dan sinematik menurut `PETA_ARUNIKA.md`. Gunakan Lv1–3 yang dapat dimainkan dan fixture terisolasi untuk state mendatang. Pertahankan kontroler, akses per kesulitan dan save lama. Lv11 tersembunyi hingga pengungkapan. |
| 7B | Penyelarasan prolog dan Lv1–3 | Kirana hadir fisik di istana, Lendi dan petunjuk sabotase mengikuti naskah, orientasi lokal mengikuti perjalanan, dan persinggahan pertama sesudah Lv3 terhubung ke perjalanan menuju Lv4. |
| 8 | Level 4–9 | Bangun berurutan; Gua Kristal sebagai contoh mesin petunjuk/dialog di tengah zona, lalu perluas. Uji solo/bot/kelas duplikat, medan, boss outcome dan ritme cerita. |
| 9 | Level 10–11 + ending | Jebakan Gerbang, pertahanan tugu, Pemudar, Arka, portal, build penuh, kemenangan gameplay dan final sinema Lendi/Penjaga. Tidak ada upgrade kesebelas. |
| 10 | Polishing | Playtest manusia solo/co-op, Android dan HP, tuning angka, visual/audio, optimasi, bug, kompatibilitas save. |
| 11 | **Rilis** | Gabungkan branch dev ke `main` (= rilis ke pemain) setelah pemilik menguji di HP dan menyetujui. Didahulukan sebelum mode endless. |
| 12 | Mode endless | Setelah rilis. Rancangan belum dibahas, lihat §7. |

Urutan 3–5 mendahului perluasan level agar level baru dirancang terhadap mekanik sesungguhnya. Jangan mencoba seluruh tahap dalam satu commit. Tahap 3 boleh dipecah menjadi status waktu, collision/counter dan revive/lifecycle, sesuai dependensi kode. Tahap 6 boleh memakai preview fixture, tetapi tidak mengubah cerita dan ritual level di luar cakupan. Setiap milestone harus mempertahankan versi yang dapat dimainkan.

## 4. Kampanye dan geografi

Nama level/bos tetap; posisi tugu/peta rinci fleksibel. Dua tugu pusat terhubung empat penjuru. Peta lokal dominan mengikuti arah perjalanan pada peta dunia. Transformasi layout lama harus memperhitungkan zona, spawn, gerbang, jembatan, angin, kamera, pathfinding dan sinema; jangan sekadar rotasi gambar. Jangan paksa semua peta punya layout sama.

Peta Arunika memperlihatkan pemulihan wilayah dan menggantikan daftar pemilihan level. Istana menjadi persinggahan naratif setelah Lv3, Lv5, Lv7 dan Lv9. Kirana hadir fisik di istana dan memakai proyeksi di lapangan. Persinggahan setelah Lv5/7/9 aktif bersama level terkait di Tahap 8. Jebakan Gerbang, portal dan kepulangan mengikuti Tahap 9. Sepuluh tugu tetap menjadi batas progres tugu.

| Lv | Lokasi | Tugu | Bos / hasil dan mekanik |
|---|---|---|---|
| 1 | Lembah Bunga | Pusat 1 | Golem Lumut; sungai/jembatan, Lendi diperkenalkan sebagai teman Golem. |
| 2 | Hutan Gugur | Selatan 1 | Raja Goblin kabur; angin, sarang, buah, petunjuk sabotase. |
| 3 | Pantai Karang | Selatan 2 | Tirta Penyu Karang dimurnikan; pasang surut, ombak terhalang karang; legenda penyihir tinggal dan perpindahan Penjaga. |
| 4 | Gua Kristal | Barat 1 | Cermin Kelabu meniru peran hadir; kristal/refleksi, pelat tekan yang dapat diselesaikan solo, catatan penelitian. |
| 5 | Gurun Emas | Barat 2 | Senja Sfinks Pasir; pasir isap, badai, teka-teki; Arka dikenang positif. |
| 6 | Rawa Kunang | Utara 1 | Beringin Murung; akar, gelap, lumpur, kunang; artefak/kajian jaringan. |
| 7 | Puncak Salju | Utara 2 | Himawan Beruang Es; licin, longsoran, dinding es; riset umur panjang/antardimensi, hilangnya Arka. |
| 8 | Benteng Goblin | Timur 1 | Raja Goblin dan Goblinator; mesin perang, jebakan, tuas, petunjuk dalang. |
| 9 | Pulau Awan | Timur 2 | Fajar Rajawali Badai; pulau, jembatan, angin; semua Penjaga pulih. |
| 10 | Benteng Kelabu | Pusat 2 · Tugu Gerbang | Kirana memulai ritual di Gerbang istana ketika rombongan masih di benteng. Sabotase membelokkan energi dari Tugu Gerbang menuju segel Sang Pemudar. Gerbang istana gagal terbuka. Setelah pertarungan, Arka masuk portal Dimensi Perbatasan yang terpisah di bawah benteng. |
| 11 | Dimensi Perbatasan | Tidak ada | Level wajib tersembunyi sampai Lv10; build penuh, kombinasi medan, Arka boss terakhir dan sinematik. |

Rincian fase bos, pelat, riddle, desain arena, nama kerja Kristal Jangkar dan Dimensi Perbatasan mengikuti `CERITA.md` dan `NASKAH_GAME_EMPAT_PENJURU.md`. Semua puzzle, arena, tugu dan mekanik boss bisa diselesaikan solo, dengan bot, dan kelas duplikat; tidak wajib empat pemain/peran. Jangan memajukan pengungkapan Arka karena kemudahan UI.

## 5. Arsitektur perluasan (panduan, bukan refactor wajib)

- Pisahkan kemurnian tugu, pemberian upgrade, pemunculan bos, outcome makhluk, penyelesaian level dan event sinema. Saat Lv10 tugu menyala, jangan langsung menampilkan kemenangan atau membuka level berikut; setelah jebakan, Pemudar harus dikalahkan. Lv11 tidak memiliki fallback upgrade, ending tunggu sinema selesai.
- Representasikan 10 slot per pemain dengan tiga level jalur dan satu spesial. Satu sumber validasi dipakai kartu, bot, HP, HUD, POSE, reset, save/snapshot. Jatah dihitung berdasarkan tugu, bukan indeks mentah yang membuat Lv11 punya 11 poin.
- Pisahkan batas progres dari penghalang biasa, garis tembak dari keterjangkauan berjalan. Jangan regresi A1–A9 dan navigasi bot. Pertahankan event bebas frame-rate; pastikan pergantian fase/mode tidak mengeksekusi efek dua kali.
- Jangan merusak save `localStorage.empatpenjuru` lama. Validasi struktur baru dan kasus mulai langsung dari level terbuka; artefak/narasi dapat dipulihkan sesuai tahap cerita tanpa mensyaratkan main ulang seluruh kampanye.
- Final: tiga sambungan berbeda (Gerbang pulang, portal Dimensi Perbatasan, perangkat Hampa). Jaringan tugu melindungi portal. Penjaga berpindah via tugu 10 setelah dipanggil Kirana; mereka masuk dan menahan Arka, Lendi memasang kristal setelah pemain memenangkan boss fight. Tidak ada proyeksi Kirana di dalam dimensi dan tidak ada wipe gameplay dari tumbang naratif. Arka lenyap, semua pulang, ending ringkas.

## 6. Keputusan yang masih terbuka

Q1–Q5 telah disahkan dan tercatat di `MEKANIK_TAHAP_3.md`. Ambang HP dan cooldown Zirah Emas, proteksi fatal, angka slow/stun/resistansi, cooldown dan cap counter/trap, angka percepatan revive Berkah dan HP revive, stack Peri, serta pergantian peran spesial masih perlu diselaraskan dengan spesifikasi dan playtest. Koordinat, ikon, ilustrasi, durasi animasi dan teknik render peta tetap fleksibel.

## 7. Rencana sesudah kampanye (pemilik 22-12-2026)

- **Urutan: rilis dulu, baru mode endless.** Kampanye (Lv1–11, ending, kredit) dirilis ke `main` lebih dulu. Mode endless
  baru dikerjakan setelah rilis itu.
- **Mode endless:** pemilik ingin membuatnya. Isi, aturan, cara membukanya, dan hubungannya dengan build/upgrade belum
  dibahas. Diskusikan dengan pemilik sebelum merancang; jangan mulai mengode tanpa keputusan.
- Setelah tamat (kredit Lv11 selesai) permainan langsung kembali ke menu utama, tanpa layar ringkasan.

## 8. Pelaporan

Gunakan `PROGRESS.md` sebagai catatan hidup. Lanjutkan **efek dan penampilan Warisan Legenda per peran** di Tahap 5. Perintah uji dan cakupan commit mengikuti `AGENTS.md`.
