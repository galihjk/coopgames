# Cara memasang paket dokumentasi Empat Penjuru

Ekstrak **isi** ZIP ke folder `coopgames/empat-penjuru/` (bukan root coopgames). Jika ada file dengan nama yang sama, tinjau diff atau buat salinan dahulu. RENCANA.md baru sengaja menggantikan roadmap lama; CERITA.md dan NASKAH_GAME_EMPAT_PENJURU.md merupakan versi final terbaru ditambah konsep tangan. Git menyimpan riwayat versi lama.

Paket tidak berisi source code, tidak mengganti PROGRESS.md, AUDIT_PROYEK.md atau CLAUDE.md lokal, tidak menyertakan worksheet sebagai sumber kebenaran baru. Referensi gambar berada di `referensi/`. Pastikan `AGENTS.md` diletakkan di subfolder game agar tidak memengaruhi proyek lain.

Buka Codex di repository `coopgames`, salin isi `PROMPT_CODEX.md`, lalu jalankan. Tugas pertama hanya review teknis dan penyusunan rencana Tahap 3, bukan implementasi fitur. Kirim hasil review, RENCANA_TEKNIS_TAHAP_3.md dan PROGRESS.md terbaru ke percakapan desain.

## Isi

- AGENTS.md — pedoman kerja
- UPGRADE.md — 48 definisi upgrade
- MEKANIK.md — kontrak pertarungan
- HUD_TANDA_PENJURU.md — gambar tangan temporer pada transformasi
- CERITA.md — versi cerita dengan tambahan lore tanda
- NASKAH_GAME_EMPAT_PENJURU.md — versi skenario dengan tambahan animasi
- RENCANA.md — roadmap baru
- PROMPT_CODEX.md — prompt tahap berikutnya
- referensi/tanda-penjuru.webp — gambar referensi pemilik

## Catatan sumber dan batas

Paket disusun dari CERITA.md/NASKAH terbaru yang tersedia, worksheet v3, source ZIP lama, AUDIT_PROYEK.md, PROGRESS.md setelah A1–A6, laporan commit 3451d46 oleh pemilik, dan keputusan percakapan setelahnya. Tidak mengakses disk lokal Codex atau menguji commit terbaru secara independen. Inventaris A10 terbaru ada di PROGRESS.md lokal, tidak tersedia sebagai file di paket ini; Codex harus membacanya. Angka balancing yang belum disepakati, matriks collision terperinci, dan role swap spesial ditandai sebagai usulan. Jangan menganggap seluruh spesifikasi sudah terimplementasi.
