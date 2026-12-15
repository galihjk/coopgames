# AGENTS.md — Empat Penjuru

Pedoman kerja khusus subfolder `empat-penjuru/`. Hormati instruksi root repository yang berlaku. Proyek lain dalam repository tidak termasuk cakupan. Gunakan Bahasa Indonesia untuk komunikasi, dokumentasi, istilah game dan penamaan yang sesuai konvensi kode lama.

## Sumber kebenaran

- `CERITA.md`: lore, sejarah 200 tahun, alur 11 level dan aturan dunia.
- `NASKAH_GAME_EMPAT_PENJURU.md`: dialog, sinematik, gameplay dan urutan pengungkapan. Dialog contoh dan rincian koreografi fleksibel.
- `PETA_ARUNIKA.md`: geografi, menu berbasis peta, rute persinggahan dan perubahan dunia. Implementasi mengikuti Tahap 7A dan 7B di roadmap.
- `UPGRADE.md`: 48 definisi dan progres. Menggantikan aturan upgrade historis jika berbeda.
- `MEKANIK.md`: status, serangan, revive, collision dan keputusan setelah audit.
- `HUD_TANDA_PENJURU.md`: visual tangan hanya prolog/transformasi, HUD reguler dipertahankan.
- `RENCANA.md`: roadmap dan urutan implementasi.
- `PROGRESS.md`: fakta pekerjaan terakhir, hasil uji, risiko, pekerjaan berikutnya. Jangan timpa dengan versi historis.
- `AUDIT_PROYEK.md`: audit baseline `2027364`, bukan status terkini. `CLAUDE.md` (root dan subfolder), workbook v3 dan riwayat Git tetap berguna untuk konvensi/riwayat. Jika bertentangan dengan keputusan baru, gunakan dokumen domain terbaru; jangan menghidupkan kembali cerita lama atau efek v3 yang telah dikoreksi.

Instruksi pemilik terbaru mengungguli rancangan lama. Bedakan keputusan final, rekomendasi, nama kerja, parameter balancing dan asumsi teknis. Jangan diam-diam menetapkan keputusan desain terbuka. Catat konflik dan ajukan rekomendasi; pekerjaan lain yang tidak bergantung pada konflik boleh dilanjutkan sesuai cakupan.

## Batas kerja

- Baseline gameplay Tahap 4 adalah `22dd40c` pada `empat-penjuru/stabilisasi-fondasi`. Periksa branch, status dan log aktual terlebih dahulu. Pertahankan commit dokumentasi setelah baseline dan perubahan lokal pemilik.
- Pertahankan game browser statis Canvas 2D, skrip klasik, gaya prosedural, kontrol sederhana, single-screen co-op 1–4 tokoh, bot dan HP sebagai pengendali host. Tidak ada kebutuhan framework baru, server game, atau build step. Jangan ubah game lain atau protokol bersama `pad/` tanpa izin.
- Periksa urutan skrip `index.html`, kontrak global, state `G`, `L`, `tim`, `IN[slot]`, snapshot, save lama dan slot berlubang. Jangan merombak engine tanpa kebutuhan yang dapat dijelaskan. Utamakan perubahan kecil yang teruji, tidak menambah dependency bila tidak perlu.
- Pertahankan auto-attack saat diam, double-tap sesuai keputusan A8, input campuran, orientation landscape serta pembagian kuadran. Bot memakai kontrak input yang sama. Jangan desain level yang wajib empat manusia atau empat peran berbeda.
- Hindari spoiler Level 11 dan Arka. Pertahankan role Lendi, Kirana dan Penjaga sesuai naskah; jangan mengubah lore untuk mempermudah coding.
- Jangan mengganti gambar tangan dengan HUD permanen. Jangan mengambil aset internet yang status izinnya tidak jelas. Referensi tato adalah inspirasi, bukan perintah menyalin persis.
- Kerjakan satu milestone yang diminta; jangan menjalankan seluruh roadmap otomatis. Setiap milestone menghasilkan game yang dapat dimainkan atau fixture uji yang jelas terisolasi. Jika mekanik/angka belum ditentukan, ajukan usulan dan catat parameter sementara yang reversibel.

## Pengujian dan pelaporan

1. Sebelum perubahan: baca dokumen domain, telusuri fungsi nyata, cek Git dan baseline test. Buat rencana pendek (file/fungsi, kontrak, risiko dan uji).
2. Selama perubahan: tambah pengujian regresi untuk bug dan kontrak baru; jalankan test terfokus. Hormati ketentuan scratchpad dan uji pada root `CLAUDE.md`, serta harness permanen yang sudah dibuat.
3. Sebelum selesai: jalankan regresi existing, smoke test Edge dan matriks 36 benih asli jika relevan. Perintah historis: `node empat-penjuru/uji/stabilisasi.cjs`, `--edge`, `--matriks`; cek aktual sebelum pakai. Jangan mengganti benih atau menyembunyikan kegagalan. Bedakan Node/DOM tiruan, adapter HP, browser headless dan perangkat fisik. Jangan mengklaim uji HP nyata jika hanya simulasi.
4. Perbarui `PROGRESS.md` secara kumulatif: tanggal, baseline/commit, cakupan, file/fungsi, keputusan, hasil uji termasuk yang gagal, langkah playtest, risiko tersisa dan milestone berikut. Pertahankan informasi sebelumnya yang masih relevan.
5. Gunakan commit Git terpisah untuk milestone yang selesai apabila diminta pemilik. Stage hanya perubahan yang terkait, jangan stage file pengguna atau game lain. Jangan push tanpa perintah. Jika pengujian gagal, laporkan penyebab dan status, bukan klaim selesai sempurna.
6. Berhenti di akhir milestone dan laporkan ringkasan; jangan langsung beralih ke tahap lain.
