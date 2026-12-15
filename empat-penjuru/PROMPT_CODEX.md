# Prompt untuk Codex — Tahap 2

Lanjutkan pengembangan Empat Penjuru dari repository lokal saat ini. Baseline terakhir yang dilaporkan adalah commit `3451d46` pada branch `empat-penjuru/stabilisasi-fondasi`. Cek branch, log dan status Git; jangan reset atau menimpa perubahan yang lebih baru.

Saya telah memasukkan paket dokumentasi desain konsolidasi ke folder `empat-penjuru/`. Baca `AGENTS.md`, `CERITA.md`, `NASKAH_GAME_EMPAT_PENJURU.md`, `UPGRADE.md`, `MEKANIK.md`, `HUD_TANDA_PENJURU.md` (termasuk gambar `referensi/tanda-penjuru.webp`), `RENCANA.md`, dan `PROMPT_CODEX.md`. Baca juga `PROGRESS.md` lokal terbaru, `AUDIT_PROYEK.md` jika tersedia, serta `CLAUDE.md` root dan folder game. Dokumen domain baru menggantikan rancangan lama yang bertentangan; worksheet v3 dan audit lama bukan status terkini. Jangan menghapus riwayat.

## Tugas sekarang: Tahap 2 — konsolidasi dan review teknis (belum implementasi)

1. Cocokkan 48 upgrade, kontrak status, revive, collision, progres 9+1, aturan Level 11, dan animasi Tanda Penjuru dengan source code aktual. Verifikasi fungsi, tipe data dan dependensi yang disebut dokumentasi; jangan menganggap usulan desain sudah diimplementasikan.
2. Baca inventaris collision A10 pada PROGRESS.md terbaru. Cocokkan dengan matriks usulan di MEKANIK.md. Identifikasi konflik, kasus yang belum ditentukan dan dampaknya terhadap A1–A9.
3. Susun rencana implementasi **Tahap 3 saja** dalam `RENCANA_TEKNIS_TAHAP_3.md`: pecahan milestone kecil, file/fungsi yang terdampak, kontrak lifecycle/status, cara membedakan aksi terikat dan independen, aturan collision/counter/revive yang dibutuhkan, migrasi state bila diperlukan, serta pengujian. Pertahankan arsitektur yang ada; tidak perlu framework/engine baru.
4. Identifikasi keputusan yang wajib saya konfirmasi sebelum implementasi, terutama jika menyangkut perilaku gameplay yang belum ditetapkan. Beri rekomendasi konkret dan alasan; jangan mengulang pertanyaan yang sudah terjawab dalam dokumen. Parameter balancing sementara yang tidak mendasar boleh diusulkan, bukan diam-diam dinyatakan final.
5. Untuk Tanda Penjuru, pastikan titik integrasi POSE/transformasi dan HUD aktual. Tangan hanya diperlihatkan singkat pada prolog dan sementara saat transformasi setelah pemain memilih upgrade di tugu, bukan HUD permanen. Referensi memiliki 8 slot luar, desain game harus 9+1. Pertahankan ikon upgrade HUD lama dan tambah ikon spesial nantinya. Tahap ini hanya menilai kelayakan, jangan menggambar atau mengimplementasikan UI.
6. Pastikan dokumen tidak bertentangan dengan instruksi root. Jika menemukan konflik, laporkan dan usulkan revisi; jangan menimpa keputusan desain pemilik. Tambah catatan pada PROGRESS.md tanpa menghilangkan catatan sebelumnya. Bila perlu, jalankan baseline regresi yang sudah ada untuk memastikan lingkungan dan baseline tetap sehat, tanpa mengubah kode.

## Batasan

- Jangan mengubah source code, konfigurasi, aset game, peta, balancing, kontrol, cerita atau fitur pada tahap ini. Jangan menambah level, status, upgrade atau HUD. Hanya review dan dokumentasi teknis.
- Jangan mengubah game lain, protokol pad, save pemilik, atau menghapus CLAUDE.md/riwayat Git. Jangan melakukan commit/push tanpa perintah lebih lanjut. Laporkan jika ada perubahan yang sudah berada di working tree sebelum tugas.
- Setelah selesai, berikan ringkasan review, daftar pertanyaan yang benar-benar menghambat Tahap 3, dan rencana teknis. Berhenti, jangan langsung mengimplementasikan Tahap 3 sebelum saya setujui.
