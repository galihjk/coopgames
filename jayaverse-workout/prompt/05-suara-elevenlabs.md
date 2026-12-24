# Panduan suara (ElevenLabs)

**Urutan:** buat suara **setelah** `data/naskah.json` (buatan Codex) diperiksa Claude. Teks yang dimasukkan ke ElevenLabs = isi `"teks"` tiap entri, nama file = isi `"id"` + `.mp3`. Paling mudah: buka `prompt/05-daftar-rekam.html` di browser (dikelompokkan per suara, ada tombol salin dan centang selesai).
Kalau suara dibuat dari naskah yang masih berubah, banyak file harus dibuat ulang.

## Model
- **Eleven v3**: mendukung bahasa Indonesia dan tag emosi seperti `[excited]` dan `[laughs]` yang ada di
  naskah.
- Kalau hasil v3 kurang stabil untuk baris pendek (1–3 kata), pakai **Multilingual v2** khusus untuk baris
  `G-...` lalu hapus tag kurung sikunya.

## Suara per tokoh (pakai Voice Design, atau pilih dari Voice Library)
Setelah cocok, **simpan suaranya** supaya semua baris memakai suara yang sama.

| Kode | Tokoh | Deskripsi untuk Voice Design |
|---|---|---|
| A | Kak Anti | `A cheerful young Indonesian woman in her mid-twenties, warm and friendly, energetic like a fun family fitness instructor for all ages, clear Indonesian pronunciation, smiling voice, slightly playful` |
| B | Bubu | `An adult Indonesian man in his thirties with a bright, crisp, formal voice, like a confident radio announcer reading the news, polite and proper, precise articulation, light and airy tone, clear Indonesian pronunciation` (Jangan memakai kata *small / tiny / high pitched / cute*: ElevenLabs menganggapnya suara anak dan memblokir. Kesan "bola cahaya kecil" bisa ditambahkan nanti dengan menaikkan nada sedikit lewat ffmpeg tanpa mengubah kecepatan. Game akan menambahkan sedikit gema dan bunyi "ting!" sendiri, jadi tidak perlu dibuat di ElevenLabs. Naskah sengaja tidak memuat "Ting!".) |
| K | Kakaktua | `An adult Indonesian man with a fast, nasal, excitable cartoon-parrot style voice, comedic and over the top, talks quickly and repeats words, clear Indonesian pronunciation` |
| P | Pohon Bakau | `An old chatty auntie, gossipy and dramatic, loud whisper style, warm and funny, Indonesian` |
| R | Ratu Naga | `A majestic, deep, warm motherly female voice, slow and gentle, royal and kind, slight resonance, Indonesian` |

## Pengaturan awal (disetel sambil mendengar)
- Stability: **sedang** (±40–50%). Terlalu rendah membuat suara melantur, terlalu tinggi membuatnya datar.
- Kak Anti boleh lebih ekspresif. Ratu Naga lebih stabil.
- Kecepatan: Kak Anti normal sampai agak cepat, Ratu Naga lambat.

## Ekspor
- **MP3 44,1 kHz 128 kbps.**
- **Satu file per baris**, nama file = ID persis, mis. `A-01-BUKA-1.mp3`, `G-LOMPAT-2.mp3`.
- Kumpulkan dalam satu folder lalu kirim ke Claude.
- Kalau ada kata yang salah ucap (nama tempat dan sebagainya), tulis ejaan bunyinya di teks, mis.
  "Jaya-vers", lalu catat kata itu supaya konsisten.
