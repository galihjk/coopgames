# Pembaruan desain Arunika — untuk Codex

Pembaruan tambahan atas paket desain sebelumnya. Ekstrak ke folder `empat-penjuru/` setelah Tahap 3 selesai dan perubahan lokal telah diamankan. Ganti `CERITA.md` dan `NASKAH_GAME_EMPAT_PENJURU.md` dengan revisi ini setelah memeriksa diff; tambahkan `PETA_ARUNIKA.md`. Jika ada perubahan lokal pada ketiga dokumen, rekonsiliasi alih-alih menimpanya. Jangan mengganti `MEKANIK.md`, `UPGRADE.md`, `HUD_TANDA_PENJURU.md`, `PROGRESS.md`, atau `RENCANA_TEKNIS_TAHAP_3.md` yang mungkin telah diperbarui Codex.

## Prompt pencatatan (bukan implementasi)

> Baca PETUNJUK_PEMBARUAN_PETA.md, PETA_ARUNIKA.md, CERITA.md, dan NASKAH_GAME_EMPAT_PENJURU.md terbaru. Ini keputusan desain pemilik yang menambahkan peta utama hidup sebagai menu pemilihan level, rute kembali ke istana setelah Lv3/5/7/9, Kirana fisik di istana, serta pemisahan Gerbang istana, Tugu Gerbang, segel Sang Pemudar dan portal Dimensi Perbatasan. Rekonsiliasi dokumen tersebut dengan versi lokal, tambahkan PETA_ARUNIKA.md sebagai sumber kebenaran di AGENTS.md, dan perbarui bagian peta/cerita di RENCANA.md. Pisahkan Tahap 7 menjadi 7A (peta utama/menu/transisi) dan 7B (penyelarasan prolog dan Lv1–3 termasuk persinggahan pertama dan orientasi lokal). Aktivasi persinggahan berikutnya dan adegan akhir mengikuti milestone masing-masing. Pertahankan seluruh keputusan Q1–Q5, hasil kerja Tahap 3 dan milestone upgrade. Tidak mengubah source code, aset, save atau aturan pertarungan dalam pekerjaan dokumentasi ini. Jangan langsung memulai implementasi peta; catat perubahan dan berhenti.

## Catatan konsistensi

- Tidak ada level, tugu, upgrade atau gameplay istana baru. Satu geografi digunakan untuk menu, perjalanan dan sinematik; Lv11 tetap tersembunyi hingga pengungkapan.
- Gerbang yang gagal pada Lv10 adalah Gerbang yang sama yang berhasil pada ending. Pemain berada di benteng saat ritual awal dilakukan Kirana di istana.
- Untuk menghindari kontradiksi lama bahwa Gerbang baru dapat digunakan setelah seluruh tugu pulih, naskah membedakan pemanggilan darurat pada prolog dari pembukaan jalan pulang yang stabil. Ini penegasan kontinuitas, bukan penambahan sumber energi, artefak atau gameplay baru; rincian asal energi pemanggilan tidak dikunci.
- Koordinat, ilustrasi, durasi, teknik render, dan efek ambient adalah rancangan fleksibel. Dokumen ini tidak menetapkan desain grafis final.
