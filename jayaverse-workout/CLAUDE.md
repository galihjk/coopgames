# Jayaverse Work Out — catatan untuk sesi game

**Status: petualangan lengkap Sesi 0–7 (Ruang Gerbang sampai Pendinginan), versi uji** (26-12-2026). Sesi 0–2 sudah
dicoba pemilik (kamera/simulasi); Sesi 3–7 baru diuji simulasi. Semua baris naskah sudah bersuara. Baca `RENCANA.md` dulu: isinya keputusan pemilik, cerita, peta sesi, gerakan, dan tahapan.
Prompt untuk alat AI luar (Codex untuk naskah, Dreamina, gambar, Suno, ElevenLabs) ada di `prompt/`. Aturan proyek ada
di `../CLAUDE.md`.

## Peta kode
Skrip biasa (bukan modul), semuanya di bawah satu objek global `JW`, dimuat berurutan oleh `index.html`:
- `js/aset.js`: memuat aset **bersama** saat mulai (`aset/`, `data/naskah.json`) dan aset **judul** setelah judul
  dipilih (`aset.muatJudul(id)`), video latar (dua `<video>` per klip), `aset.sprite()` untuk sprite atlas. Alamat
  file selalu lewat `aset.urlMusik/urlVideo/urlSuara` (bersama atau folder judul aktif).
- `js/suara.js`: suara tokoh (`bicara(id)` → Promise selesai; `sela(id)` hanya kalau tidak ada yang bicara), musik
  dengan silang-pudar dan ducking, efek bunyi sintetis WebAudio. **MP3 yang belum ada tidak menghentikan alur**: baris
  tampil sebagai subtitle selama perkiraan waktu baca.
- `js/gerak.js`: kamera + MediaPipe Pose Landmarker (CDN jsdelivr, model lite dari Google Storage, maks. 2 orang) →
  fitur per pemain (langkah/irama, lompat, jongkok, geser, raih kiri/kanan, dua tangan, silang, kayuh, kepak,
  lempar, panjat, kursor tangan). Koordinat
  dicerminkan; ambang relatif "tors" (bahu→pinggul) dan ada di `AMBANG`. Garis dasar lutut/pinggul/tengah beradaptasi
  pelan, jadi kalibrasi hanya mengatur ulang garis dasar + memastikan badan utuh. Mode simulasi keyboard mengisi
  fitur yang sama.
- `js/dunia.js`: semua gambar di satu canvas. Proyeksi benda dari titik hilang (`vp` per zona, dalam koordinat video),
  Kak Anti (kiri bawah), Bubu, penghuni, Gelang Jaya, panel kamera (kanan atas; besar saat kalibrasi), layar uji.
- `js/sesi.js`: mesin waktu (`tunggu`, `sampai`, `selama`; berhenti saat jeda, dibatalkan saat ke menu) + `sesi0()`
  bersama (Ruang Gerbang, kalibrasi, pemanasan, Lobi) + aturan (bintang, pulih, celetukan berjarak waktu, Telur Fajar,
  Matahari Jingga per zona) + registri `JW.judul` (`daftar`, `aktif`, `alat` = fungsi bersama untuk alur judul).
- `judul/daftar.js`: judul yang tampil di menu (baris "Buku"). `judul/<id>/alur.js`: isi satu judul (lihat "Judul").
- `js/main.js`: menu (termasuk pilihan judul), jeda (Spasi / tombol / silang tangan 2 dtk), keyboard, subtitle,
  putaran utama.

## Judul (cerita)
Satu wahana (Ruang Gerbang + Lobi Pelangi + Kak Anti + Bubu), banyak judul/buku. **Pemain hanya mengunduh judul yang
dipilih** (keputusan pemilik 26-12-2026, menjelang judul kedua).
- Bersama: `aset/gambar` (Kak Anti, Bubu, ikon HUD), `aset/musik` (tema, menang, lobi), `aset/video/zona0-lobi-a`,
  `aset/suara` + `data/naskah.json` (baris `G-*`, `A-00-*` kecuali `A-00-BUKU`, `B-00-KENALAN`). Daftar musik/video
  bersama ada di `MUSIK_BERSAMA`/`VIDEO_BERSAMA` di `aset.js`; nama lain dicari di folder judul.
- Per judul `judul/<id>/`: `alur.js`, `naskah.json` (ID boleh sama dengan judul lain; MP3-nya dicari di folder judul),
  `gambar/`, `musik/`, `suara/`, `video/`.
- `alur.js` memanggil `JW.judul.daftar({ id, nama, lembar, gambarLepas, klipAwal, berikutnya, ringkasan, potret,
  buat(alat) })`. `buat` mengembalikan `{ lobi, urutan: [['S1', fn], ...] }`: `lobi()` = bagian Lobi milik judul
  (buku dibuka, peribahasa pembuka), dipanggil dari `sesi0`; `urutan` = zona judul setelah S0. `berikutnya` = null →
  layar akhir "Petualangan selesai!".
- `prompt/` berisi prompt aset Pulau Naga yang sudah dipakai. Alamat di dalamnya (`data/naskah.json`, `aset/...`) masih
  susunan sebelum dipisah: naskah dan aset khas Pulau Naga kini di `judul/pulau-naga/`. Judul baru perlu prompt baru.
- Judul baru: buat folder `judul/<id>/` dengan isi di atas, tambahkan satu baris di `judul/daftar.js`. Tes langsung:
  `?judul=<id>&mulai=S3`.
- **Belum dipisah:** gambar makhluk/benda khas Pulau Naga masih di `dunia.js` (kepiting, elang, komodo, Ratu, jembatan,
  sarang, …) dan penangan modus (`saatKayuh` laut/danau, `saatKepak`, `saatPanjat`, `saatLempar`) masih di `sesi.js`,
  begitu juga Telur Fajar/Matahari Jingga di HUD. Itu kode, bukan unduhan besar. Dipindah saat judul kedua dibuat,
  karena baru saat itu jelas mana yang umum.

Keputusan teknis:
- **Video dijangkar ke kiri atas** (cover), jadi yang terpotong selalu kanan/bawah: label "AI" tidak pernah hilang.
- Elemen video ditempel ke halaman (kotak 2 px nyaris transparan) dan semua klip mulai diunduh begitu aset dimuat.
  Klip yang error/macet dimuat ulang otomatis; selama belum siap tampil latar cadangan ungu, bukan hitam (laporan
  layar hitam di laptop pemilik 26-12-2026, penyebab pastinya belum diketahui). Status video ada di layar `T`.
- **Pemain bisa gabung/keluar di tengah permainan** (permintaan pemilik). `p.ikut` = sedang bermain; `g.aktif()`
  hanya berisi yang ikut, `g.jumlah` hanya pilihan awal di menu. Kamera selalu mendeteksi 2 orang dan mengisi dua slot;
  identitas dijaga dari posisi terakhir yang masih segar (< 3 dtk), jadi P1 tidak tertukar. Orang di slot kosong yang
  berdiri utuh ±2 dtk (dan tidak jauh lebih kecil dari temannya) **gabung**; pemain yang hilang > 6 dtk saat temannya
  masih terlihat **keluar**; pemain terakhir tidak pernah dikeluarkan. Kode yang menilai per pemain harus memakai
  `p.i` (bukan indeks di `aktif()`), jumlah pemain pakai `nP()` di sesi, wilayah kursor pakai `g.wilayah(p)` (dibagi
  menurut posisi berdiri). Simulasi: tombol J. Uji logika kamera: pose buatan di Node lewat `landmarker` palsu.
- Kecepatan video = irama langkah tim (rata-rata pemain). Benda mendekat dengan laju 0,55 + 0,45 × kecepatan,
  supaya tetap datang walau pemain berhenti. Rintangan **dinilai per pemain** menurut lajurnya (`geser` −1/0/1);
  kerang diraih tim (siapa saja yang mengangkat tangan di sisi itu).
- Kelapa = dua kelapa di dua lajur, satu lajur aman; ikon panah tetap tampil sampai kelapa tiba. Pemain perlu tahu
  posisinya sendiri (masukan pemilik 26-12-2026), jadi ada **papan tiga lajur** di bawah ikon (merah = kelapa, hijau =
  aman, bulatan tiap pemain di lajurnya, ✓ kalau benar) + lintasan putus-putus dan bayangan merah di titik tabrakan.
  Setelah kelapa lewat, lajur tengah disorot (kembali ke tengah).
- **Langkah dari dua sumber**: lutut/mata kaki/ujung kaki terangkat, atau **ayunan badan** (bahu+pinggul naik tiap
  langkah) untuk pemain bergamis/rok panjang yang lututnya tidak terdeteksi (masukan pemilik). Ayunan baru dihitung
  kalau ada ayunan kedua dalam 1,2 dtk; dua sumber yang berdekatan < 0,22 dtk dihitung satu langkah.
- **`jongkok` = merunduk apa saja**: pinggul turun (jongkok) **atau** bahu/hidung turun dari posisi berdiri (membungkuk
  sambil jalan kecil; masukan pemilik 26-12-2026: membungkuk tidak terbaca karena dulu hanya pinggul yang dilihat).
  `p.runduk` ≥ 1 = cukup; `tors` dibekukan selama merunduk karena badan memendek di gambar. Di bawah ikon lompat/merunduk
  tampil bulatan tiap pemain (✓ hijau = terbaca, bilah kuning = seberapa rendah), supaya pemain tahu gerakannya sudah benar.
- Gerbang Jaya: target naik per langkah (Santai 8, Bugar 12 langkah per pemain), tampilan mengejar target dengan mulus.
  Selama Kak Anti mengucapkan `A-00-GERBANG-1`, gerbang dibatasi setengah jalan supaya pemain tidak menunggu di
  depan gerbang yang sudah penuh layar. Pengingat jalan di tempat tiap 4 dtk diam.
- Bahan rintangan Pulau Naga (di `judul/pulau-naga/alur.js`, bisa disalin untuk judul lain): `rintanganLajur(aman, T, J)` (dua benda, satu lajur aman;
  `KELAPA`, `UBUR`), `rintanganPenuh('lompat'|'jongkok', T)` (selebar jalan: akar/dahan; lolos kalau sempat lompat/
  jongkok saat d < 0,25), `kerang()` (raih kiri/kanan), `gelembung()`/`awanBadai()` (melayang di depan menunggu disentuh kursor),
  `kilat()`, `keranjang()` (bayi komodo menunggu lemparan siapa saja), `intervalLari()` (bar terisi kalau tim lari
  kencang, tanpa hukuman). `rintanganPenuh` menerima sprite pengganti (semak). **Lempar**: pergelangan di atas kepala
  lalu dalam 0,8 dtk turun ke bawah bahu. **Panjat**: tangan bergantian naik melewati kepala (`majuTangan` = 'panjat').
- Zona 6 berganti video di tengah zona (lereng → danau) lewat `aturLatar` langsung. Jurang dan sarang memakai
  `D.bekukanVideo()` (berhenti di bingkai terakhir klip danau, saat sarang di tiang batu sudah dekat); posisi sarang
  (0,505; 0,285) dan kaki tiang (0,505; 0,47) diukur dari bingkai itu. **Daya Khayal**: semua pemain yang ikut harus
  `duaTangan` bersamaan; bar turun pelan kalau dilepas; setelah 40 dtk jembatan tetap jadi (tidak pernah buntu).
  Gambar Ratu Naga sudah memuat sarang + telur, jadi telur di tiang dipudarkan saat Ratu datang.
- Zona 7 memakai `D.lajuVideo` tetap (pemandangan bergerak sendiri, pemain tidak perlu melangkah) dan tanpa pantauan
  "lambat".
- `D.tambahObjek()` mengembalikan objek yang benar-benar digambar (salinan berisi nilai bawaan), jadi simpan hasilnya
  kalau sesi perlu membaca posisinya (`px`, `py`, `pu`).
- **Kursor tangan**: pergelangan relatif bahu dipetakan ke wilayah layar pemain (solo seluruh layar; berdua P1 kiri,
  P2 kanan). Karena perspektif membuat benda tetap dekat titik hilang sampai detik terakhir, gelembung diberi `hover`
  (berhenti di d = 0,15) dan lajur ±2 supaya cukup jauh ke samping untuk dijangkau. Berdua: gelembung tengah digeser
  ke ±1 karena tepat di batas wilayah P1/P2.
- **Kayuh**: kedua pergelangan merapat (< 0,8 tors) lalu mengembang (> 1,6 tors) = satu kayuhan. Di zona laut/langit
  (`gerak.majuTangan` = 'kayuh'/'kepak', dinyalakan sesi) kecepatan maju tiap pemain = yang lebih cepat dari langkah dan
  gerak tangan, jadi mengayuh/mengepak saja sudah maju (masukan pemilik). **Kepak**: rata-rata kedua pergelangan naik
  melewati bahu lalu turun di bawah bahu. Simulasi: tombol C/N mengisi kayuh dan kepak sekaligus. Kejar arus di Kota Karang diisi oleh kayuhan.
- Pose Kak Anti digambar dengan skala seragam (tinggi kotak ÷ 346), supaya pose mendatar (kayuh) tidak membesar.
- `aturLatar(..., faktor)`: pengali kecepatan video per klip (Lobi 1,7 karena gerak kameranya pelan; zona lain 1,15–1,2).
- Suara: `aset/suara/<id>.mp3` (bersama) atau `judul/<id>/suara/<id>.mp3`. Pemilik mengunduh ke Downloads; Claude menyalinnya dengan
  `loudnorm=I=-16:TP=-1.5:LRA=11`, mono 44,1 kHz 96 kbps.
- `?mulai=S1` … `S7` langsung ke zona itu. Tombol `T` = angka deteksi mentah (untuk menyetel `AMBANG`). `Enter` saat
  kalibrasi = lewati.

## Cara menjalankan & menguji
- Harus lewat http(s) (fetch JSON + kamera). `file://` gagal. Server statis harus mendukung **Range** supaya video
  bisa diulang; `python -m http.server` tidak mendukungnya. Situs Netlify mendukung.
- Uji headless (skrip di scratchpad, bukan repo): server Node kecil dengan Range, salinan `index.html` berisi
  `<base href="/jayaverse-workout/">` + skrip penggerak (klik simulasi, tahan tombol jalan, ikuti ikon panah, raih
  kerang), lalu Edge headless dikendalikan lewat **CDP** (WebSocket bawaan Node 24) dengan waktu sungguhan.
  `--virtual-time-budget` **tidak bisa dipakai** karena waktu virtual macet saat audio diputar.
- Jalur kamera bisa dicek dengan `--use-fake-device-for-media-stream --use-fake-ui-for-media-stream`: membuktikan
  MediaPipe termuat dan berjalan, **bukan** bahwa deteksinya akurat.

## Aturan yang wajib dijaga (keputusan pemilik, 24-12-2026)
- **Co-op 1–2 pemain di depan satu kamera**, ditambah mode solo.
- **Perangkat utama laptop/PC + webcam, layar mendatar.** Ini pengecualian dari kebiasaan "uji di HP tegak".
- **Target semua umur**, dengan tingkat Santai/Bugar.
- **Dunia novel tanpa tokoh utama novel**: Kak Anti, Bubu, dan penghuni Pulau Seribu Naga boleh dipakai.
  Akira, Kenzo, Nayla, Rafi, Si Ngebug, Si Penyapu, dan Om Baskara tidak muncul.
- **Tanpa kekerasan**: pukul/lempar diarahkan ke benda, bukan makhluk.
- **Tanpa gambar mata** di semua gambar, termasuk gambar yang digambar kode (siluet pemain, Bubu, efek).
  Rinciannya ada di `prompt/03-gambar.md`.
- **Bintang habis tidak menghentikan permainan**, karena pemain harus terus bergerak.
- Video kamera diproses lokal dan tidak dikirim ke mana pun.

## Aset video
- Mentah dari Dreamina (1248×704, 5–8 dtk, bitrate 7–34 Mbps) ada di folder Downloads pemilik dan **tidak masuk
  repo**. Hasil kompres disimpan di `judul/<id>/video/zonaN-nama-[a|b|c].mp4` (Lobi: `aset/video/`).
- Resep kompres (ffmpeg, path lengkapnya ada di memori): `-an -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p
  -movflags +faststart`. Hasilnya ±0,4–1,4 MB per klip, dan secara kasat mata sama dengan aslinya.
- Semua klip punya **watermark "Dreamina AI" di pojok kanan bawah**, kira-kira x ≥ 76% dan y ≥ 90% dari bingkai
  video. **Keputusan pemilik (24-12-2026): watermark ditutup Gelang Jaya (HUD) di pojok kanan bawah.** Video
  ditampilkan memenuhi layar (`object-fit: cover`) yang rasionya bisa berbeda, jadi posisi dan ukuran HUD harus
  dihitung dari bingkai video yang tampil, bukan dari ukuran layar.
- Di pojok kiri atas ada label kecil "AI" (penanda konten AI). **Jangan ditutup** (keputusan pemilik). Jangan
  letakkan elemen HUD di pojok kiri atas video.

## Aset musik
- Pemilik sudah mendengarkan dan menyetujui setiap MP3 dari Suno sebelum mengunduhnya. Mentahnya ada di Downloads.
- Resep: `atrim` sampai awal hening di ujung lagu (cari dengan `silencedetect=n=-45dB:d=0.4`), lalu
  `loudnorm=I=-16:TP=-1.5:LRA=11`, fade-out 0,3 dtk, 44,1 kHz, MP3 128 kbps → `aset/musik/` (tema, menang, lobi) atau `judul/<id>/musik/`.
- Sambungan loop **tidak bisa dinilai Claude** (tidak bisa mendengar). Game memutar lagu utuh lalu memudarkan
  ujung ke awal (crossfade ±2 dtk). Kalau sambungannya terdengar janggal, pemilik yang melapor.

## Aset gambar
- `aset/gambar/kak-anti-pose.png` (1024×1536, transparan asli) + `kak-anti-pose.json`: kotak `[x,y,w,h]` untuk
  16 pose bernama. Kotaknya didapat dari **deteksi sosok** (komponen terhubung kanal alfa), bukan dari potongan
  sel 4×4, karena 6 pose melewati batas selnya. Kilau dan garis gerak kecil digabung ke pose terdekat. Titik
  pijak = tengah bawah kotak. Skrip pendeteksinya sekali pakai dan tidak disimpan di repo. Untuk lembar baru,
  tulis ulang dengan cara yang sama.
- `aset/gambar/kak-anti-potret.png` (232×226): avatar bulat berlatar putih (tidak transparan), untuk ikon
  pembicara di subtitle.
- Lembar sprite lain: `bubu` (bersama), lalu di `judul/pulau-naga/gambar/`: `zona-pantai-laut`, `zona-bakau-langit`, `zona-savana-gunung` (`.png` + `.json`, kunci
  `sprite` → `[x,y,w,h]`, nama sprite ada di JSON). Kotaknya dihitung dengan cara lain: setiap komponen kanal alfa
  dikelompokkan ke sel 4×4 tempat **titik pusatnya** berada. Cara ini dipakai karena efek yang terpecah (gelembung
  pecah, awan buyar, konfeti) terdiri dari banyak potongan. Ambang alfa 40, kecuali `bubu` (140) dan `zona-pantai-laut`
  (100), karena pendar lebarnya menyambung antarsel pada ambang rendah. Akibatnya kotak sprite itu hanya mencakup
  inti sosok tanpa kabut pendar, dan pendar sebaiknya digambar kode.
- `zona-savana-gunung` asalnya JPEG berlatar magenta. Kuncinya: `colorkey=0xFF00FF:0.32:0.12` lalu buang tumpahan
  magenta hanya di piksel semi-transparan (`geq`: kurangi R dan B sebesar `(1−α)·max(0,min(R,B)−G)`). Filter despill
  bawaan ffmpeg tidak mendukung magenta. **Telur bingkai 2–4 masih berpinggiran merah muda**, jadi pakai `telur-1`
  dan gambar cahayanya dengan kode.
- Lembar D (`zona-bakau-langit`) aslinya 2048², sudah dikecilkan ke 1024². Lembar E juga.
- `ratu-naga.png` (1152×864, satu gambar, bukan atlas): dari JPEG magenta, dikunci dengan resep lembar E. Matanya
  tertutup tirai manik. Sisa merah muda tipis di pinggir kilau telur/sarang masih bisa diterima.
- `ikon-hud.png/.json` (2048² dikecilkan ke 1024², ambang 40, tanpa komponen yang melintasi batas sel): 16 ikon HUD,
  dengan kunci `sprite` → `[x,y,w,h]`.
- **Sprite kepiting (`kepiting-1..4`) dan elang (`elang-1..4`) sudah menggambar Telur Fajar** di punggung/cakarnya.
  Jangan gambar telur tambahan di atasnya. Saat makhluk itu tidak membawa telur, bagian telurnya dibuang dengan
  opsi `potongAtas`/`potongBawah` di `aset.sprite()` (pecahan per bingkai ada di `dunia.js`, `TELUR_ELANG`).
- **`kakaktua-1` jangan dipakai** karena terlihat dari depan, melanggar aturan "tanpa mata". Animasi kakaktua cukup
  memakai `kakaktua-2..4`. **Kelapa tetap dipakai**: lubangnya bentuk alami kelapa, bukan mata (keputusan
  pemilik 24-12-2026).

## Kredit (wajib ada di layar kredit/tentang)
Video: Dreamina AI · Musik: Suno AI · Suara: ElevenLabs · Gambar: ChatGPT / Gemini · Naskah: dibantu Codex.
Dunia dan tokoh: novel *Terjebak di Jayaverse* karya pemilik.

## Yang tidak bisa diuji Claude
Kamera dan deteksi pose tidak bisa diuji headless. Logika diuji lewat **mode simulasi keyboard** atau data
pose rekaman. Rasa gerakan dan ambang deteksi **harus diuji pemilik di laptop sungguhan**.
