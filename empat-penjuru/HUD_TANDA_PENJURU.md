# Empat Penjuru — Tanda Penjuru dan animasi transformasi

**Status:** konsep disepakati. Ini spesifikasi presentasi, bukan permintaan mengganti HUD permanen. Gambar referensi pemilik: [`referensi/tanda-penjuru.webp`](referensi/tanda-penjuru.webp).

![Referensi tato punggung tangan](referensi/tanda-penjuru.webp)

Referensi memiliki delapan simbol luar dan satu inti; **game memerlukan sembilan simbol luar dan satu inti**. Gunakan gaya tato geometris kuno dan simbol melingkar, bukan menyalin jumlah, ikon atau detail persis. Gambar ini referensi desain internal, bukan aset produksi yang sudah ditetapkan.

## 1. Keputusan visual dan lore

- Tanda muncul di punggung tangan setiap pahlawan saat melewati Gerbang. Prolog memperlihatkan tangan bertato sekali dengan singkat, semua 10 slot belum aktif. Tanda sendiri bisa berpendar sebagai kemampuan awal.
- Sembilan slot luar = tiga ATK, tiga DEF, tiga SKILL. Satu inti tengah = Warisan Legenda. Setiap upgrade yang dipilih menyalakan simbol tepatnya, bukan slot bebas berikutnya. Simbol yang sudah diperoleh tetap menyala ketika tangan ditampilkan lagi.
- **Tangan tidak menjadi HUD permanen.** Ilustrasi tangan muncul hanya saat animasi transformasi setelah memilih upgrade di tugu, di area HUD masing-masing pemain, bersamaan dengan transformasi avatar di dunia. Setelah selesai, kembali ke HUD biasa.
- Pertahankan ikon upgrade HUD lama (ikon jalur berulang sesuai level). Tambahkan satu ikon Warisan Legenda jika sudah dipilih; desain ikon bisa mengikuti spesialisasi, jangan merombak HUD, termometer HP atau status skill. Tidak ada tato permanen tambahan yang menghabiskan ruang.
- Tanda hanya tampil untuk slot pemain/karakter aktif yang relevan dalam animasi. Sesuaikan orientasi dengan kuadran HUD (termasuk rotasi 180° pada posisi sentuh atas sesuai aturan lama). Tidak wajib empat gambar bila bermain solo. Jangan menampilkan tangan atau upgrade palsu untuk slot kosong.

## 2. Integrasi dengan animasi yang sudah ada

Audit dan ZIP lama mencatat ritual `TANDA_BANGKIT` → pilihan upgrade → `POSE` (perubahan rupa) → `NYALA` → `BANGUN`. `POSE` berada dalam `sinema.js` dan melibatkan transformasi, kilatan, perubahan rupa dan nama upgrade. HUD reguler tidak dirender pada mode sinema pada ZIP lama. Cek implementasi aktual di commit lokal sebelum menambah layer. Gunakan fase transformasi lama, tidak membuat satu cutscene baru sesudahnya.

| Fase | Apa yang terlihat |
|---|---|
| Awal POSE | Tangan bertato muncul di area HUD masing-masing; keadaan slot sebelum pilihan masih terlihat. Karakter mulai transformasi. |
| Antisipasi | Energi berkumpul menuju simbol upgrade terpilih, simbol belum aktif lain redup. |
| Kilatan transformasi | Simbol baru menyala tepat ketika perubahan rupa karakter terjadi. Warisan Legenda: cahaya dari dua jalur prasyarat mengalir ke inti, inti menyala menampilkan bentuk spesial terpilih. |
| Akhir POSE | Tahan sebentar tampilan build baru dan nama upgrade yang sudah tersedia; tangan menghilang, HUD normal kembali ketika mode mengizinkan. |

Durasi 2,6 detik merupakan acuan animasi lama dari diskusi, bukan syarat baru. Contoh timing (sesuaikan cue aktual): 0–0,5 muncul; 0,5–1,1 energi; ±1,1 kilatan; 1,1–2,2 tahan; 2,2–2,6 fade. Spesial boleh lebih megah namun jangan menunda pemain dengan adegan berulang panjang. Jika timing aktual berbeda, ikuti event transformasi, bukan angka ini.

## 3. Tata letak dan aset

- Ilustrasi punggung tangan literal seperti referensi, bukan emblem bundar saja. Satu ilustrasi dasar dengan overlay tato, ikon dan glow dinamis adalah usulan teknik yang hemat aset. Gaya cocok dengan visual prosedural game; boleh menggambar Canvas atau aset yang sah, tanpa menambah dependency/CDN berat.
- Letak sembilan slot tetap untuk seluruh peran. Tiga kelompok berurutan di lingkaran. Usulan: gunakan warna jalur `JALUR` aktual (ofensif oranye, defensif biru, skill ungu); inti emas/putih atau campuran dua jalur. Jangan bergantung pada warna saja: ikon/simbol dan tingkat berbeda harus jelas.
- Ikon setiap slot mewakili kemampuan masing-masing peran (48 definisi di UPGRADE.md); slot inti menggambarkan spesial pilihan. Slot belum aktif redup tetapi tetap terbaca, slot lama aktif stabil, slot baru bersinar lebih terang. Jika semua slot selesai, sembilan luar + inti menyala.
- Posisi, skala dan orientasi mengikuti fungsi kuadran/HUD nyata (`inti.js`, `ui.js`, `main.js`, `sinema.js`, `gambar.js`); jangan menutup karakter/tugu/teks dialog. Uji landscape kecil, 1–4 tokoh, mouse/keyboard/sentuh/HP. Tidak perlu menambah tato ke layar pengendali HP kecuali ada kebutuhan jelas.

## 4. State dan kasus batas

Gunakan snapshot build sebelum/sesudah pilihan (bukan jumlah total global), slot stabil dan peran aktual. Jangan memakai urutan pembelian untuk menetapkan posisi simbol. Pemilihan spesial menyalakan inti, bukan salah satu slot reguler. Jika transformasi di-skip, build akhir dan HUD tetap benar. Jangan mengubah state upgrade dari renderer. Hindari glow baru saat retry bos/pos dengan pilihan yang sama. Alokasi pra-level/reset/ganti peran bukan ritual pemberian kekuatan baru; jangan otomatis mengulang sinema tugu. Jika UI perlu preview, pisahkan preview dari status nyata.

## 5. Kriteria penerimaan

1. Prolog: ilustrasi sekali, 9+1 belum menyala, tidak membocorkan Arka.
2. Upgrade reguler: satu simbol baru menyala sesuai jalur/tingkat tepat saat avatar berubah; simbol lama tetap menyala.
3. Spesial: simbol tengah aktif, dua jalur prasyarat sudah lengkap, tidak mengambil slot luar. Build 10 menampilkan semua simbol.
4. Setelah sinema: gambar tangan hilang dan ikon upgrade HUD yang lama tetap bekerja dengan tambahan ikon spesial. Tidak ada overlay menetap atau salah orientasi.
5. Retry/skip, bot, slot berlubang, peran duplikat, HP, viewport landscape kecil: tidak salah slot, tidak menambah poin, tidak mengganggu kendali, dialog atau progres. Uji visual melalui screenshot/playtest aktual.
