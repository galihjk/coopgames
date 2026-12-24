# Spesifikasi naskah dialog (dikerjakan Codex)

## Cara pakai (untuk pemilik)
Buka Codex di folder repo `d:\Galih\bikin game\coopgames`, lalu tempel perintah ini:

```
Baca jayaverse-workout/prompt/01-naskah.md dan kerjakan semua isinya. Tulis hasilnya hanya ke
jayaverse-workout/data/naskah.json. Jangan mengubah file lain, jangan commit.
```

Setelah Codex selesai, minta Claude memeriksa `data/naskah.json` sebelum suaranya dibuat di ElevenLabs.
Kalau ada baris yang perlu diubah, ubah di file itu juga (satu sumber), jangan di salinan lain.

---

# Untuk Codex: tugasmu

Kamu penulis naskah untuk game olahraga keluarga berbahasa Indonesia berjudul
"Jayaverse Work Out by Jayanti Fun-Lab". Tuliskan SEMUA baris suara sesuai daftar ID di bawah, lalu
simpan sebagai **`jayaverse-workout/data/naskah.json`** (format di bagian "Format keluaran").

**Batasan kerja:**
- Hanya buat atau ubah satu file: `jayaverse-workout/data/naskah.json`. Jangan mengubah file lain, jangan commit.
- Boleh membaca (tanpa mengubah) bahan acuan:
  - `jayaverse-workout/RENCANA.md`: rencana game, cerita, peta sesi;
  - `D:\Galih\novel bikin\terjebak-di-jayaverse\03-dunia-jayaverse\dunia.md`: aturan dunia;
  - `D:\Galih\novel bikin\terjebak-di-jayaverse\02-tokoh\tokoh.md`: watak Kak Anti dan Bubu;
  - `D:\Galih\novel bikin\terjebak-di-jayaverse\01-konsep\peribahasa-bubu.md`: aturan peribahasa.

  Kalau bahan acuan bertentangan dengan dokumen ini, **dokumen ini yang berlaku**. Contohnya: tokoh
  utama novel (Akira, Kenzo, Nayla, Rafi, Si Ngebug, Si Penyapu, Om Baskara) TIDAK muncul di game.

## Tentang game
- Pemain (1–2 orang, semua umur: anak, remaja, orang tua) berdiri di depan kamera laptop dan
  BERJALAN DI TEMPAT. Layar menampilkan dunia yang bergerak maju dari sudut pandang orang pertama.
  Pemain menghindari rintangan (lompat, jongkok, geser kiri/kanan), mengayuh tangan, mengepak,
  memanjat, memecahkan gelembung, dan melempar buah ke keranjang.
- Satu permainan ±10 menit. Semua baris akan dijadikan SUARA (ElevenLabs), dan pemain mendengarnya
  SAMBIL BERGERAK. Jadi kalimatnya harus pendek dan jelas, enak didengar, dan tidak perlu dibaca.
- Pemain adalah DIRINYA SENDIRI, yaitu pengunjung wahana Jayaverse. Panggil mereka "Penjelajah"
  (atau "kalian"). Jangan beri pemain nama tokoh.

## Dunia
Jayaverse adalah wahana dunia khayal di taman wisata ilmu Jayanti Fun-Lab. Semboyan pendirinya,
Eyang Jayanti: "Bermain itu belajar." Tubuh pemain benar-benar bergerak, jadi Jayaverse disebut
"wahana bermain sambil bugar". Lelah itu nyata, dan minum air itu penting.
Alat: Visor Jaya, Gelang Jaya (menampilkan Bintang Semangat dan jumlah langkah), Gerbang Jaya
(lengkungan cahaya pelangi yang beriak seperti tirai air hangat). Setelah gerbang ada Lobi Pelangi,
pulau kecil melayang berisi rak buku raksasa, dan setiap buku adalah satu dunia.
Matahari Jingga menjadi penanda waktu: terbit di awal cerita dan terbenam di akhir.
Daya Khayal: benda bisa diwujudkan dengan membayangkannya bersama-sama. Makin kompak, makin kokoh.
Tidak bisa dipakai membuat senjata.

## Judul cerita yang dimainkan: "Legenda Pulau Seribu Naga" (cerita "Estafet Telur")
Pagi hari, gempa kecil gunung api membuat Telur Fajar (telur emas bercahaya milik Ratu Naga Komodo
bersayap) tergelincir dari sarangnya di puncak Gunung Api Merah. Telur harus kembali ke sarang
sebelum matahari terbenam. Kalau tidak, gunung "marah" dan pulau tenggelam. Telur berpindah-pindah
karena SALAH SANGKA para penghuni pulau, bukan dicuri penjahat:
1. Pantai Pasir Bernyanyi (fajar): pasir berbunyi nada saat diinjak. Kepiting kelapa sebesar kulkas
   mengira telur itu kelapa lalu membawanya lari. Kepiting kaget, telur jatuh ke laut.
2. Kota Karang Cahaya (pagi, bawah laut): kota karang bercahaya, ikan badut menjadi pedagang.
   Gelembung berisi sampah plastik menutupi karang, dan pemain memecahkannya. Arus membawa telur
   ke hutan bakau.
3. Hutan Bakau Berjalan (siang): pohon bakau bisa berjalan dengan akarnya dan suka bergosip.
   Telur tersangkut di akar. Elang laut mengira telur itu benda berkilau lalu membawanya terbang.
4. Langit Kepulauan (sore): terbang dengan layang-layang raksasa, menepis awan badai. Badai membuat
   elang menjatuhkan telur ke savana.
5. Savana Komodo (cahaya keemasan): para komodo mencium jejak telur dengan lidah bercabangnya lalu
   berlari menunjukkan jalan. Pemain melempar buah ke keranjang bayi komodo. Telur ditemukan di
   kaki gunung.
6. Gunung Api Merah (senja): memanjat lereng, mendayung rakit batu apung di danau kawah, dan
   jurang terakhir diseberangi dengan Daya Khayal (jembatan cahaya jingga). Telur diletakkan di
   sarang, Ratu Naga berterima kasih, gunung tenang.
Lalu pendinginan di tepi kawah sambil menatap matahari terbenam, dan Gerbang Pulang muncul.

## Benang merah (wajib terasa, tanpa ceramah)
- "Sedikit demi sedikit, lama-lama menjadi bukit": Telur Fajar tetap hangat dan bercahaya dari
  semangat pemain, yaitu setiap langkah. Di awal (ID B-00-PERIBAHASA) Bubu SALAH mengucapkannya,
  kata terakhir dipelesetkan jadi "bakwan", lalu ia meralat dirinya sendiri. Di akhir
  (ID B-07-PERIBAHASA) Bubu mengucapkannya dengan BENAR dan penuh percaya diri, dan Kak Anti terharu.
- Jangan cepat menuduh: penghuni pulau tidak jahat, mereka cuma salah sangka. ("Tak kenal maka tak
  sayang" boleh dipakai sekali.)
- Kompak itu kuat: jembatan jingga Daya Khayal hanya kokoh kalau dilakukan bersama.
- Tubuh perlu dirawat: pemanasan, pendinginan, minum.

## Tokoh yang bicara (HANYA ini)
- KAK ANTI (kode A): petugas Jayanti Fun-Lab, 24 tahun, muslimah berkerudung ungu, memakai visor
  putih berkaca ungu. Ramah, jenaka, sedikit ceroboh (suka lupa menaruh barang, padahal ada di
  kantong jasnya), sangat sayang pada pengunjung. Gayanya seperti instruktur senam yang lucu dan
  hangat, bukan guru galak. Bicaranya santai ("yuk", "ayo", "keren!"), tetap sopan untuk semua umur.
  Dialah pemandu utama di setiap sesi.
- BUBU (kode B): pemandu digital berupa bola cahaya sebesar jeruk. Sebelum ia bicara selalu
  terdengar bunyi "ting!", tetapi bunyi itu diputar oleh game. JANGAN tulis "Ting!" di teks. Bicaranya sopan, formal, dan sangat percaya diri seperti penyiar berita, padahal sering
  salah. Ia memanggil pemain "Tuan-tuan dan Nona-nona" atau "Para Penjelajah". Bubu yang
  menyampaikan FAKTA ILMU (singkat, benar, menarik). Selalu ditulis "Bubu", tidak pernah "Bu".
- KAKAKTUA (kode K): kakaktua jambul kuning, utusan Ratu Naga. Bicaranya cepat dan suka mengulang
  kata terakhir ("Telur! Telur! Hilang! Hilang!").
- POHON BAKAU (kode P): pohon bakau tua yang suka bergosip, gayanya seperti ibu-ibu yang heboh
  berbisik.
- RATU NAGA (kode R): Ratu Naga Komodo bersayap. Suaranya agung, dalam, dan hangat seperti ibu.
  Hanya muncul di zona 6.
Kepiting, elang, ikan badut, dan komodo tidak bicara (cukup efek suara).

## Aturan menulis
1. Baris saat pemain sedang bergerak/menghindar: MAKSIMAL 10 kata. Baris pembuka dan penutup sesi:
   maksimal 25 kata per baris. Pecah jadi beberapa baris (beberapa ID) kalau perlu.
2. Bahasa Indonesia sehari-hari yang hangat dan jelas, cocok untuk anak sampai kakek-nenek. Hindari
   bahasa gaul yang cepat basi. Tanpa umpatan, tanpa mengejek tubuh atau kemampuan.
3. Nuansa islami halus dan alami, hanya di tempat yang ditandai: "Bismillah" sebelum masuk gerbang,
   "Alhamdulillah" di akhir, "minum sambil duduk ya". Jangan berlebihan.
4. Tanpa kekerasan: tidak ada makhluk yang dipukul atau dikalahkan. Yang dipukul hanya gelembung dan
   awan, yang dilempar hanya buah ke keranjang.
5. Peribahasa Bubu: pola "kata terakhir dipelesetkan jadi benda sehari-hari, lalu dibetulkan
   beserta artinya dalam satu kalimat". Pemain tidak bisa menjawab, jadi Bubu meralat dirinya
   sendiri dengan gaya sok percaya diri: "Ehem. Saya tadi sedang menguji Anda semua. Yang benar
   adalah ...". Gunakan HANYA peribahasa berikut, dan masing-masing paling banyak sekali:
   - Sedikit demi sedikit, lama-lama menjadi bukit (WAJIB, di B-00-PERIBAHASA dan B-07-PERIBAHASA)
   - Tak kenal maka tak sayang
   - Sambil menyelam minum air
   - Bersatu kita teguh, bercerai kita runtuh (boleh diucapkan BENAR oleh Bubu saat jembatan jingga)
   - Malu bertanya, sesat di jalan
6. Fakta ilmu harus BENAR secara ilmiah, singkat (1–2 kalimat), dan dikaitkan dengan kejadian.
7. Variasi: baris dalam satu kelompok (misalnya 4 pujian) harus berbeda isi, jangan sekadar
   sinonim.
8. Untuk ElevenLabs v3, kamu BOLEH menambahkan tag emosi dalam kurung siku bahasa Inggris di awal
   atau tengah kalimat, misalnya [excited], [laughs], [whispers], [gasps], [warmly], [out of breath].
   Paling banyak 1–2 tag per baris. Jangan tulis tag lain di luar kurung siku.
9. Pemain bisa 1 atau 2 orang. Tulis kalimat yang cocok untuk keduanya ("kalian" juga terasa wajar
   untuk satu orang plus Kak Anti), KECUALI ID yang berakhiran -SOLO atau -DUO.

## Format keluaran: `jayaverse-workout/data/naskah.json`
JSON UTF-8, indentasi 2 spasi, dengan struktur:
```json
{
  "judul": "Legenda Pulau Seribu Naga",
  "versi": 1,
  "tokoh": { "A": "Kak Anti", "B": "Bubu", "K": "Kakaktua", "P": "Pohon Bakau", "R": "Ratu Naga" },
  "baris": [
    { "id": "G-LOMPAT-1", "bagian": "G", "tokoh": "A", "teks": "[excited] Lompat!", "rasa": "tegas, ceria" }
  ]
}
```
- `id`: persis seperti daftar di bawah. Jangan diubah, jangan dilewati, jangan ditambah. Urutan sama dengan
  daftar. ID ini akan menjadi nama file suara (`<id>.mp3`) dan dipakai langsung oleh kode game.
- `bagian`: kode bagian dari judul daftar (`G`, `S0`, `S1`, …, `S7`).
- `tokoh`: kode tokoh (A/B/K/P/R). Untuk ID yang tokohnya sudah tertulis di daftar, ikuti daftar.
  ID yang berawalan huruf tokoh (`A-`, `B-`, `K-`, `P-`, `R-`) memakai tokoh itu. ID `G-` memakai Kak Anti
  kecuali disebut lain.
- `teks`: kalimat yang diucapkan, boleh memuat tag emosi ElevenLabs dalam kurung siku (aturan 8). Game akan
  membuang tag itu saat menampilkan subtitle.
- `rasa`: petunjuk singkat cara mengucapkan (misalnya "ceria, sedikit ngos-ngosan").

## DAFTAR ID YANG HARUS DITULIS

Cara membaca singkatan di daftar:
- `G-LOMPAT-1/2` berarti dua ID: `G-LOMPAT-1` dan `G-LOMPAT-2`.
- `G-PUJI-1 s.d. G-PUJI-8` berarti delapan ID: `G-PUJI-1`, `G-PUJI-2`, …, `G-PUJI-8`.
- `A-00-SAMBUT-1, A-00-SAMBUT-2` berarti dua ID terpisah, masing-masing satu baris.
- Catatan "(gabung ke ID X)" berarti isi itu ditulis di baris ID X, bukan di ID yang sedang dijelaskan.

### G. Baris umum (dipakai berulang di semua zona; Kak Anti kecuali disebut lain)
Aba-aba gerakan, masing-masing 2 versi (-1 dan -2), sangat pendek (1–4 kata):
G-LOMPAT-1/2, G-JONGKOK-1/2, G-KIRI-1/2 (geser ke kiri), G-KANAN-1/2, G-TANGAN-ATAS-1/2 (raih ke
atas), G-PECAHKAN-1/2 (pecahkan gelembung/tepis dengan tangan), G-LEMPAR-1/2, G-KEPAK-1/2,
G-KAYUH-1/2 (kayuh tangan seperti berenang), G-DAYUNG-1/2, G-PANJAT-1/2, G-LARI-1/2 (lari kencang
di tempat), G-PELAN-1/2 (jalan pelan, atur napas), G-TERUS-JALAN-1/2 (ingatkan tetap jalan di tempat)
Pujian saat berhasil (singkat): G-PUJI-1 s.d. G-PUJI-8
Pujian kompak saat berdua sama-sama berhasil: G-PUJI-DUO-1 s.d. G-PUJI-DUO-3
Saat terkena rintangan (lucu, tidak menyalahkan, menyemangati): G-KENA-1 s.d. G-KENA-4
Saat pemain melambat atau berhenti (lembut, menyemangati, tidak memarahi): G-LAMBAT-1 s.d. G-LAMBAT-4
Saat Bintang Semangat habis (tenang, ajak jalan pelan untuk mengisi lagi): G-BINTANG-HABIS-1, G-BINTANG-PULIH-1
Hitung mundur 3-2-1 sebelum rintangan besar: G-HITUNG-3, G-HITUNG-2, G-HITUNG-1, G-HITUNG-AYO
Pengingat minum (dari Gelang Jaya, suara Kak Anti): G-MINUM-1
Jeda dan lanjut: G-JEDA-1 ("permainan dijeda", tenang), G-LANJUT-1
Pemain tidak terlihat kamera (minta mundur atau masuk bingkai): G-TAK-TERLIHAT-1, G-TAK-TERLIHAT-2
Telur Fajar meredup karena semua berhenti bergerak (ajak bergerak lagi, tetap hangat): G-TELUR-REDUP-1

### S0. Ruang Gerbang dan Lobi Pelangi (pembuka, ±1,5 menit)
A-00-SAMBUT-1, A-00-SAMBUT-2: Kak Anti menyambut di Ruang Gerbang Jayanti Fun-Lab, memperkenalkan
  diri, dan menyebut wahana bermain sambil bugar.
A-00-AMAN-1: minta pastikan ada ruang kosong di sekitar dan tidak ada benda yang bisa tersandung.
A-00-KALIBRASI-1, A-00-KALIBRASI-2, A-00-KALIBRASI-OK: minta berdiri sampai seluruh badan terlihat di
  layar, lalu "sudah kelihatan, mantap". Boleh ada candaan Kak Anti mencari sesuatu di kantong jasnya.
A-00-KALIBRASI-DUO: saat dua pemain terdeteksi, menyapa dua penjelajah dan meminta berdiri
  berdampingan.
A-00-PANAS-INTRO: pemanasan wajib, karena tubuh benar-benar bergerak.
A-00-PANAS-1 s.d. A-00-PANAS-6: aba-aba senam pemanasan kocak bernama lucu, misalnya "Gerakan
  Komodo Menguap" (regang tangan ke atas), "Lompat Kodok Kesiangan" (lompat kecil), putar bahu,
  tengok kiri-kanan pelan, jalan di tempat. Tiap baris berupa nama gerakan + instruksi singkat.
A-00-PANAS-SELESAI
A-00-GERBANG-1: ajak melangkah ke Gerbang Jaya, ada "Bismillah".
A-00-GERBANG-2: rasanya seperti menembus tirai air hangat, lalu tiba di Lobi Pelangi.
B-00-KENALAN: Bubu memperkenalkan diri dengan sangat resmi.
A-00-BUKU: Kak Anti menunjuk buku paling terang, "Legenda Pulau Seribu Naga", dan mengajak membukanya.
B-00-PERIBAHASA: Bubu menjelaskan bahwa Telur Fajar hangat dari semangat, yaitu setiap langkah,
  lalu mengucapkan peribahasa dengan kata terakhir salah ("bakwan"), jeda, lalu meralat sendiri:
  "Ehem... sedang menguji". (Boleh 2–3 kalimat.)

### S1. Pantai Pasir Bernyanyi
A-01-BUKA-1, A-01-BUKA-2: tiba di pantai saat fajar, pasirnya bernyanyi kalau diinjak, ajak jalan
  di tempat.
K-01-KABAR: kakaktua datang panik membawa kabar Telur Fajar tergelincir dari sarang.
A-01-TUJUAN: Kak Anti menjelaskan misi: kembalikan telur sebelum matahari terbenam.
A-01-AJAR-GESER: kelapa akan menggelinding, ajarkan geser kiri/kanan.
A-01-KEPITING: kepiting kelapa raksasa terlihat membawa telur, dikira kelapa. Lucu.
B-01-FAKTA: fakta kepiting kelapa (capitnya termasuk paling kuat di dunia hewan, dan ia bisa
  memanjat pohon).
A-01-KEJAR: ayo kejar, jangan sampai ketinggalan.
A-01-PUNCAK: kepiting kaget, telur terlepas dan jatuh ke laut lalu terbawa arus.
A-01-TUTUP: ajak menyelam mengejar telur.

### S2. Kota Karang Cahaya (bawah laut)
A-02-BUKA-1, A-02-BUKA-2: kagum masuk ke kota karang yang bercahaya, ajak kayuh tangan sambil tetap
  jalan. (Kak Anti sekarang memakai baju selam, boleh disinggung lucu.)
B-02-PERIBAHASA: "Sambil menyelam minum... (dipelesetkan)", lalu meralat sendiri beserta artinya,
  dikaitkan dengan mengejar telur sambil membersihkan karang.
A-02-AJAR-GELEMBUNG: gelembung berisi sampah plastik menutupi karang, ajak pecahkan dengan tangan.
B-02-FAKTA: karang itu hewan, bukan batu atau tumbuhan. Karang memutih kalau laut terlalu panas.
A-02-UBUR: hati-hati ubur-ubur, geser.
A-02-IKAN: ikan badut pedagang memberi petunjuk bahwa arus membawa telur ke hutan bakau (diceritakan
  Kak Anti, karena ikan tidak bicara).
A-02-TUTUP: karangnya lebih bersih, berterima kasih, lalu naik ke permukaan menuju hutan bakau.

### S3. Hutan Bakau Berjalan
A-03-BUKA: tiba di hutan bakau, akarnya bergerak-gerak.
P-03-GOSIP-1, P-03-GOSIP-2: pohon bakau bergosip heboh soal "benda emas tersangkut di akar si
  anu", sambil memberi petunjuk.
A-03-AJAR-LOMPAT: akar mencuat, ajak lompat.
A-03-AJAR-JONGKOK: dahan rendah, ajak jongkok.
B-03-FAKTA: akar bakau menahan ombak dan menjadi rumah ikan kecil.
A-03-PUNCAK: telur ditemukan, tapi elang laut menyambarnya karena mengira benda berkilau.
P-03-TUTUP: pohon bakau berteriak "Tuh kan, sudah kubilang!" dengan lucu.
A-03-TUTUP: ajak naik layang-layang raksasa mengejar elang.

### S4. Langit Kepulauan
A-04-BUKA: terbang dengan layang-layang raksasa, angin kencang, ajak kepak tangan.
A-04-AJAR-AWAN: awan badai datang, tepis dengan tangan supaya buyar.
B-04-FAKTA: awan terbentuk dari uap air yang naik lalu mendingin menjadi titik-titik air.
A-04-KILAT: hindari kilat, geser.
K-04-SEMANGAT: kakaktua terbang di samping memberi semangat dengan gaya mengulang kata.
A-04-PUNCAK: badai membuat elang kaget, telur jatuh ke savana di bawah. Kak Anti tidak menyalahkan
  elang.
A-04-TUTUP: meluncur turun ke savana.

### S5. Savana Komodo
A-05-BUKA: padang rumput keemasan, kawanan komodo bersayap.
B-05-FAKTA: komodo "mencium" bau dengan lidah bercabangnya.
A-05-KOMODO: para komodo mencium jejak telur lalu berlari menunjukkan jalan.
A-05-AJAR-LARI: ajak lari kencang di tempat mengikuti komodo (interval pendek, sesuaikan
  kemampuan).
A-05-ISTIRAHAT: jalan pelan dulu, atur napas (di sela interval).
A-05-AJAR-LEMPAR: bayi komodo lapar, ajak lempar buah ke keranjang. Bubu boleh menimpali dengan
  fakta bayi komodo memanjat pohon supaya aman (gabung ke baris B-05-FAKTA-2).
B-05-FAKTA-2
B-05-PERIBAHASA: "Tak kenal maka tak... (dipelesetkan)", meralat sendiri, lalu dikaitkan: komodo
  tampak seram tapi ternyata menolong.
A-05-PUNCAK: telur ditemukan di kaki gunung, cahayanya hangat. Matahari mulai turun.
A-05-TUTUP: ayo naik ke Gunung Api Merah sebelum senja.

### S6. Gunung Api Merah
A-06-BUKA: lereng merah, uap panas, waktu tinggal sedikit. Tegang tapi tetap ceria.
A-06-AJAR-PANJAT: ajak memanjat dengan tangan bergantian sambil mengangkat lutut.
A-06-DANAU: danau kawah toska, rakit batu apung, ajak mendayung.
B-06-FAKTA: batu apung mengapung karena penuh rongga udara. Sesudah letusan Krakatau 1883 ada
  "pulau" batu apung yang terapung di laut.
A-06-JURANG-1: jurang terakhir, tidak ada jalan. Satu-satunya cara: Daya Khayal.
A-06-JURANG-DUO: ajak dua penjelajah mengangkat kedua tangan BERSAMAAN dan membayangkan jembatan
  cahaya jingga.
A-06-JURANG-SOLO: ajak satu penjelajah mengangkat kedua tangan, dan Kak Anti ikut membayangkan
  bersamanya.
A-06-JURANG-TAHAN: "tahan... bayangkan... jangan lepas!"
B-06-BERSATU: Bubu mengucapkan "Bersatu kita teguh, bercerai kita runtuh" dengan BENAR saat jembatan
  terbentuk. Kak Anti kaget kecil (gabung ke A-06-KAGET).
A-06-KAGET
A-06-SARANG: letakkan telur di sarang dengan mengangkat dua tangan tinggi-tinggi.
R-06-RATU-1, R-06-RATU-2: Ratu Naga muncul dan berterima kasih dengan hangat seperti ibu. Ia menyebut
  bahwa telurnya pulang karena langkah-langkah kecil para penjelajah dan karena mereka tidak
  menuduh penghuni pulau.
A-06-TUTUP: gunung tenang, matahari hampir terbenam.

### S7. Pendinginan dan penutup
A-07-DINGIN-INTRO: duduk atau berdiri santai di tepi kawah, menatap matahari terbenam.
A-07-DINGIN-1 s.d. A-07-DINGIN-4: napas dalam, regang kaki, regang tangan, putar bahu pelan.
A-07-MINUM: ajak minum air sungguhan, "sambil duduk ya, baca bismillah".
A-07-REKAP: Kak Anti menyebut hasil hari ini (angka langkah akan disisipkan game lewat teks layar,
  jadi kalimatnya jangan menyebut angka. Misalnya "Lihat Gelang Jaya kalian...").
B-07-PERIBAHASA: Bubu mengucapkan "Sedikit demi sedikit, lama-lama menjadi bukit" dengan BENAR,
  bangga, dan mengaitkannya dengan langkah-langkah hari ini.
A-07-TERHARU: Kak Anti terharu karena Bubu benar.
A-07-GERBANG: Gerbang Pulang muncul, "Alhamdulillah", ajak pulang.
A-07-PAMIT-1, A-07-PAMIT-2: pamit hangat, ajak datang lagi, pesan untuk tetap bergerak dan menjaga
  tubuh. Boleh lelucon terakhir Kak Anti menemukan barangnya di kantong jas.

## Pemeriksaan sebelum selesai (wajib)
Jalankan pemeriksaan otomatis, misalnya skrip Node sekali pakai yang **tidak disimpan di repo**:
1. File bisa di-parse sebagai JSON.
2. Semua ID di daftar ada tepat satu kali, tanpa ID tambahan, dan urutannya sama.
3. Baris aba-aba dan baris saat bergerak (`G-`, `-AJAR-`, `-KEJAR`, `-UBUR`, `-KILAT`, `-JURANG-TAHAN`, dan
   sejenisnya) paling banyak 10 kata, tanpa menghitung tag kurung siku. Baris lain paling banyak 25 kata.
4. Tidak ada teks yang memuat "Ting", nama tokoh utama novel, atau umpatan.

## Laporan akhir (di jawabanmu, bukan di file)
1. Jumlah total baris dan total karakter teks, tanpa tag kurung siku (untuk menghitung kuota ElevenLabs).
2. Daftar peribahasa yang terpakai beserta ID-nya.
3. Hasil pemeriksaan otomatis di atas.
