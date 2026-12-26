# Jayaverse Work Out by Jayanti Fun-Lab — Rencana

Game olahraga co-op dengan deteksi gerak lewat kamera. Pemain **berjalan di tempat** di depan kamera
laptop/PC, dan layar menampilkan dunia Jayaverse yang **bergerak maju dari sudut pandang orang pertama**.
Satu permainan berlangsung ±10 menit dan dipandu **Kak Anti**.

Sumber dunia: novel *Terjebak di Jayaverse* (`D:\Galih\novel bikin\terjebak-di-jayaverse`), terutama
`03-dunia-jayaverse/dunia.md`, `02-tokoh/visual-tokoh.md`, dan `01-konsep/peribahasa-bubu.md`.

## 1. Keputusan pemilik (24-12-2026)

| Hal | Keputusan |
|---|---|
| Pemain | **1–2 pemain**, berdiri berdampingan di depan **satu kamera**. Mode solo tetap tersedia. Aksi kompak tertentu dilakukan berdua. |
| Perangkat | **Laptop/PC + webcam** (layar mendatar, boleh disambung ke TV). Pemain berdiri ±2 m dari kamera. |
| Target | **Semua umur.** Ada pilihan tingkat **Santai** dan **Bugar**. |
| Dunia | Satu dunia dulu: **"Legenda Pulau Seribu Naga"**, versi cerita normal **"Estafet Telur"** (tanpa error). |
| Pemandu | **Kak Anti** memandu setiap sesi. **Bubu** menyampaikan fakta ilmu. |
| Video | **Dreamina**: sudut pandang orang pertama bergerak maju, bisa diulang (looping). |
| Gambar | **ChatGPT/Gemini**, PNG berlatar transparan. Sprite dibuat dalam **grid 4×4** supaya hemat. **Tanpa gambar mata** di semua gambar: mata Kak Anti tertutup visor, Bubu berupa bola cahaya tanpa wajah, hewan digambar dari belakang, mata Ratu Naga tertutup tirai mahkota, benda tanpa wajah. |
| Naskah | Ditulis **Codex** dari spesifikasi `prompt/01-naskah.md`, hasilnya langsung ke `data/naskah.json` (satu sumber untuk suara dan kode). |
| Suara | **ElevenLabs** (suara AI), satu file per baris naskah. |
| Musik | **Suno AI**, **a cappella tanpa alat musik** (vokal, beatbox, tepuk, jentik jari). |

## 2. Batasan konten (diturunkan dari novel)

- **Pemain adalah dirinya sendiri**, yaitu pengunjung Jayaverse. Akira, Kenzo, Nayla, Rafi, Si Ngebug, Si
  Penyapu, dan Om Baskara **tidak muncul**. Tidak ada bocoran isi novel. Yang dipakai hanya dunia, Kak Anti,
  Bubu, dan tokoh cerita milik judul ini (penghuni pulau).
- **Tanpa kekerasan.** Tidak ada makhluk yang dipukul. "Memukul" dan "melempar" diarahkan ke benda:
  gelembung, awan badai, buah ke keranjang, sampah ke jaring.
- **Penghuni pulau tidak jahat.** Setiap perpindahan telur terjadi karena salah sangka yang dijelaskan dengan
  fakta alam ("Bermain itu belajar").
- **Nuansa islami halus**, hanya lewat ucapan (misalnya *bismillah* di gerbang, *alhamdulillah* di akhir,
  "minum sambil duduk"). Tanpa umpatan.
- **Peribahasa Bubu** hanya dari daftar `peribahasa-bubu.md`, dan selalu dibetulkan. Pemain tidak bisa
  bicara, jadi Bubu meralat dirinya sendiri ("Saya tadi sedang menguji Anda semua...").
- **Tanpa layar melayang yang ramai.** Info pemain ditampilkan di **Gelang Jaya** kecil di pojok (Bintang
  Semangat, langkah, semangat), dan waktu ditunjukkan oleh **Matahari Jingga**. Teks di layar hanya subtitle
  pendek dan ikon gerakan.

## 3. Cerita: "Estafet Telur"

**Premis.** Pagi hari, gempa kecil gunung api membuat **Telur Fajar** milik Ratu Naga Komodo tergelincir dari
sarangnya di puncak. Telur itu berpindah dari satu penghuni pulau ke penghuni berikutnya karena salah sangka.
Telur harus kembali ke sarang **sebelum matahari terbenam**. Kalau tidak, gunung "marah" dan pulau tenggelam.

**Makna (benang merah).**
1. **"Sedikit demi sedikit, lama-lama menjadi bukit."** Telur Fajar tetap hangat dan bercahaya dari
   *semangat* pemain, yaitu setiap langkah. Di awal, Bubu salah mengucapkan peribahasa ini ("...menjadi
   bakwan!"). Di akhir, Bubu mengucapkannya dengan benar saat jumlah langkah tim ditampilkan: *langkah-langkah
   kecil kalianlah yang mengantar telur pulang.* Inilah jembatan antara cerita dan olahraga.
2. **Jangan cepat menuduh.** Kepiting, ombak, akar bakau, dan elang bukan pencuri. Mereka hanya salah sangka.
   Pemain belajar mengenal sebelum menilai ("Tak kenal maka tak sayang").
3. **Kompak itu kuat.** Rintangan terakhir hanya bisa dilewati dengan **Daya Khayal** bersama: jembatan
   cahaya jingga. Kalau main berdua, keduanya harus melakukannya bersamaan. Kalau solo, Kak Anti ikut
   membantu.
4. **Lelah itu nyata, dan tubuh perlu dirawat.** Ada pemanasan, pendinginan, dan pengingat minum, sesuai
   aturan Jayaverse di novel.

**Waktu dalam cerita.** Matahari Jingga bergerak dari terbit (zona 1) sampai terbenam (zona 6). Cahaya setiap
video ikut berubah: fajar → pagi → siang → sore → keemasan → senja.

## 4. Peta sesi (±10 menit)

Gua Kristal Gelap **tidak dipakai** karena mekaniknya (tawa menyalakan kristal) tidak bisa dideteksi kamera
dan suasana gelap menyulitkan deteksi. Gua disimpan untuk bonus atau dunia berikutnya.

| # | Sesi | Waktu cerita | Durasi | Kejadian | Gerakan utama | Fakta (Bubu) |
|---|---|---|---|---|---|---|
| 0 | **Ruang Gerbang → Lobi Pelangi** | — | 1:30 | Kak Anti menyambut, kalibrasi badan, pemanasan kocak ("Komodo Menguap", "Lompat Kodok Kesiangan"). *Bismillah*, lewat Gerbang Jaya, buka buku "Legenda Pulau Seribu Naga". | regang, jalan pelan, lompat kecil | — |
| 1 | **Pantai Pasir Bernyanyi** | fajar | 1:20 | Gempa kecil, telur menggelinding ke pantai. Kepiting kelapa mengira telur itu kelapa lalu membawanya lari. Pasir berbunyi tiap kali diinjak. Kepiting kaget, telur jatuh ke laut. | jalan di tempat, **geser kiri/kanan** menghindari kelapa yang menggelinding, raih kerang | Kepiting kelapa (capit sangat kuat, bisa memanjat pohon), pasang surut |
| 2 | **Kota Karang Cahaya** (bawah laut) | pagi | 1:20 | Mengejar telur yang terbawa arus. Gelembung berisi sampah plastik menutupi karang, dan pemain memecahkannya. Ikan badut pedagang memberi petunjuk. Arus membawa telur ke hutan bakau. | **kayuh tangan** (gaya dada) sambil jalan, **pecahkan gelembung** dengan tangan, hindari ubur-ubur | Karang adalah hewan; karang memutih kalau laut kepanasan |
| 3 | **Hutan Bakau Berjalan** | siang | 1:20 | Telur tersangkut di akar bakau. Pohon-pohon bakau bergosip memberi petunjuk. Seekor elang laut mengira telur itu benda berkilau lalu membawanya terbang. | **lompat** akar, **jongkok** di bawah dahan, geser | Akar bakau menahan ombak dan menjadi rumah ikan kecil |
| 4 | **Langit Kepulauan** | sore | 1:20 | Terbang dengan layang-layang raksasa mengejar elang. Awan badai datang, dan pemain menepisnya sampai buyar. Badai membuat elang menjatuhkan telur ke savana. | **kepak tangan**, **tepis awan** dengan tangan, geser menghindari kilat | Awan terbentuk dari uap air yang naik lalu mendingin; arah angin |
| 5 | **Savana Komodo** | keemasan | 1:20 | Para komodo "mencium" jejak telur dengan lidahnya, lalu berlari menunjukkan jalan. Sprint bersama, lompati semak. Telur ditemukan di kaki gunung. | **lari kencang** (interval), lompat semak, **lempar** buah ke keranjang bayi komodo | Komodo mencium dengan lidah bercabang; bayi komodo memanjat pohon supaya aman |
| 6 | **Gunung Api Merah** | senja | 1:30 | Memanjat lereng, mendayung rakit batu apung di danau kawah, lalu jurang terakhir dilewati dengan **Daya Khayal** (jembatan jingga, aksi kompak). Telur diletakkan di sarang dengan dua tangan terangkat. Ratu Naga berterima kasih, dan gunung tenang. | **panjat** (tangan bergantian + lutut), **dayung**, **Daya Khayal** (angkat dua tangan bersama, tahan), angkat telur | Batu apung mengapung karena berongga (Krakatau 1883) |
| 7 | **Pendinginan** | terbenam | 1:00 | Duduk di tepi kawah menatap matahari terbenam. Napas, regang, *"Jangan lupa minum, sambil duduk ya."* Rekap langkah, lalu Bubu mengucapkan peribahasa dengan benar. Gerbang Pulang muncul, *alhamdulillah*. | napas, regang | — |

Total ±10:40, dan durasi tiap zona akan disetel saat pengujian.

**Pola setiap zona:** Kak Anti membuka (sambil pemain jalan pelan) → contoh gerakan (Kak Anti memperagakan +
ikon) → permainan (rintangan dan item datang bergelombang) → kejadian puncak kecil → fakta Bubu (saat
intensitas turun, jangan saat rintangan padat) → transisi ke zona berikutnya.

**Peran Kak Anti di dunia cerita.** Avatarnya mengikuti dunia (sesuai novel): baju penjelajah di darat, baju
selam di Kota Karang (gambar acuan `kak-anti-01-penyelam.png`). Ia tampil sebagai potret di pojok layar saat
bicara, dan sebagai peraga gerakan.

## 5. Gerakan dan cara deteksinya

Deteksi memakai **MediaPipe Pose Landmarker** (berjalan di browser, maksimal 2 orang). Video kamera **tidak
dikirim ke mana pun**, dan ini dinyatakan di layar awal.

| Gerakan | Deteksi | Dipakai untuk |
|---|---|---|
| Jalan/lari di tempat | lutut kiri dan kanan bergantian naik melewati ambang (relatif panjang badan) | **kecepatan dunia** (`playbackRate` video + kecepatan rintangan), hitung langkah |
| Lompat | pinggul dan kedua pergelangan kaki naik cepat di atas garis dasar | akar, semak, kelapa rendah |
| Jongkok | pinggul turun jauh relatif tinggi berdiri | dahan, kilat rendah |
| Geser kiri/kanan | titik tengah pinggul berpindah | menghindar |
| Tangan sebagai kursor | pergelangan tangan dipetakan ke layar (seperti cermin) | pecahkan gelembung, tepis awan, raih item |
| Lempar | pergelangan dari atas kepala bergerak cepat ke depan/bawah | buah ke keranjang |
| Kepak | kedua tangan naik-turun berulang | terbang (zona 4) |
| Kayuh / dayung | siklus gerak tangan | berenang (zona 2), rakit (zona 6) |
| Panjat | tangan bergantian di atas kepala + lutut | lereng (zona 6) |
| **Daya Khayal** | kedua tangan di atas kepala, ditahan ±2 dtk. Kalau berdua, **keduanya harus bersamaan** | aksi kompak |
| Jeda | tangan menyilang di dada ±2 dtk, tombol layar, atau tombol Spasi | jeda kapan saja |

- **Kalibrasi** di sesi 0: pemain berdiri sampai seluruh badan terlihat, lalu tinggi badan dan panjang badan
  dicatat sebagai acuan. Semua ambang dihitung relatif terhadap acuan ini, supaya anak dan orang dewasa sama
  adilnya.
- **Dua pemain**: P1 di kiri layar, P2 di kanan (seperti cermin). Masing-masing punya siluet kecil dan Gelang
  Jaya sendiri. Rintangan berlaku untuk keduanya, item dihitung untuk tim.
- **Bintang Semangat** hanya berkurang karena terkena rintangan, dan tidak pernah membuat permainan berhenti.
  Kalau habis, bintang terisi lagi setelah pemain melakukan gerakan pemulihan (misalnya jalan pelan 5 detik).
  Ini game olahraga, jadi pemain tidak boleh "kalah lalu berhenti bergerak".
- **Tingkat Santai/Bugar** mengatur kepadatan rintangan, kecepatan, dan panjang interval lari.
- **Mode simulasi keyboard** (untuk pengembangan dan uji tanpa kamera): tombol untuk tiap gerakan.

## 6. Teknik

- HTML statis tanpa build step, seperti game lain. MediaPipe Tasks Vision dimuat dari CDN (perlu internet).
- **Video latar**: dua elemen `<video>` yang saling memudar (*crossfade*) supaya sambungan loop tidak terlihat,
  dan bisa bergantian antara 2–3 klip per zona. `playbackRate` mengikuti irama langkah.
- **Rintangan dan item** adalah sprite PNG yang digambar di atas video, membesar dari **titik hilang di tengah
  layar**. Karena itu video harus jalan lurus dengan titik hilang di tengah (lihat prompt Dreamina).
- **Suara**: satu MP3 per baris naskah dengan nama file = ID baris. Musik dipelankan otomatis (*ducking*) saat
  ada yang bicara.
- Rencana struktur folder:
  ```
  jayaverse-workout/
    index.html
    js/            (deteksi gerak, alur sesi, gambar, audio)
    data/naskah.json           (baris bersama: Ruang Gerbang, Lobi, seruan umum)
    aset/video/  aset/gambar/  aset/suara/  aset/musik/   (aset bersama)
    judul/daftar.js            (judul yang bisa dipilih)
    judul/<id>/                (satu judul: alur.js, naskah.json, gambar/ musik/ suara/ video/; diunduh hanya bila dipilih)
    prompt/        (spesifikasi naskah untuk Codex, prompt Dreamina, gambar, Suno, ElevenLabs)
  ```
- Gelang Jaya (HUD) diletakkan di **pojok kanan bawah** untuk menutup watermark Dreamina (keputusan pemilik
  24-12-2026).
- Ukuran aset dijaga: video 720p dengan bitrate rendah (±1–3 MB per klip), musik MP3 128 kbps.

## 7. Tahapan

1. **Prototipe deteksi gerak** (Claude): kamera + MediaPipe, kalibrasi, jalan di tempat → video kotak-kotak
   sementara bergerak, lompat/jongkok/geser/tangan, dua pemain. Diuji pemilik di laptop.
   *Sambil itu, pemilik menjalankan spesifikasi naskah lewat Codex.*
2. **Naskah**: `data/naskah.json` buatan Codex diperiksa Claude (konsistensi dunia, panjang baris, peribahasa), lalu
   dijadikan `data/naskah.json`. Setelah itu suara dibuat di ElevenLabs.
3. **Aset**: video Dreamina, gambar grid 4×4, musik Suno. Claude membuat alat pemotong grid dan penghapus
   latar hijau.
4. **Satu zona utuh** (Pantai) dengan aset asli, dari awal sampai akhir. Diuji pemilik.
5. Zona lainnya, pembuka dan penutup, penyetelan durasi dan kesulitan.
6. Layar **kredit/tentang** yang mencantumkan alat AI: Dreamina (video), Suno (musik), ElevenLabs (suara),
   ChatGPT/Gemini (gambar), Codex (naskah). Label "AI" bawaan video tidak ditutup.
7. Kartu di galeri (chip: 1–2 pemain, satu layar, 📷 Kamera).
