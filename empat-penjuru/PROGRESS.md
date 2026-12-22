# Progres Empat Penjuru

## RILIS · 22 Desember 2026 (WIB)

- Branch `empat-penjuru/stabilisasi-fondasi` digabung (fast-forward) ke `main` pada `ad9073d` setelah pemilik mengecek di HP.
  Tayang di https://gcoopgames.netlify.app (dicek: galeri "10 level", dialog Arka terbaru). Berikutnya: mode endless (belum dirancang).


## Tamat → menu utama; navigasi upgrade tegak; rencana rilis lalu mode endless · 22 Desember 2026 (WIB)

- Setelah kredit Lv11 selesai, permainan langsung kembali ke menu utama (dulu layar ringkasan "TAMAT"). Catatan tamat
  tetap tersimpan. Arena tester tetap menampilkan layar akhir.
- RENCANA.md: tahap 11 = rilis (gabung ke `main` setelah uji HP & persetujuan pemilik), tahap 12 = mode endless
  (rancangan belum dibahas).
- **Navigasi pilihan upgrade** disesuaikan dengan daftar tegak (dulu 3 kartu kiri-tengah-kanan): keyboard atas/bawah
  menyorot (kiri = kembali di persiapan level), HP ▲ ▼ PILIH di layar upgrade tugu dan ◀ ▲ / ▶ ▼ di layar pilih,
  petunjuk di layar "W/S sorot · Spasi pilih".
- Uji: harness lulus, tes alur Lv11 sampai tamat memeriksa kembali ke menu, tes navigasi keyboard/HP baru.
  **Belum diuji di HP.**


## Naga lebih panjang & menyapu, jeratan akar terlihat · 22 Desember 2026 (WIB)

- **Penyihir Naga:** badan ±2× lebih panjang (±60 px). Sambaran: singgah ±0,25 dtk di tiap musuh lalu pindah ke musuh
  terdekat lain (maks 4), jadi badan menyapu kerumunan; melawan satu musuh (bos) naga menembus ke seberang lalu berbalik.
  Laju 110 → 150, jeda antarsambaran 1 dtk. Simulasi (tanpa skill): tambahan naga +76 damage/dtk ke kerumunan (dulu
  +59), +24 ke satu musuh (dulu +31).
- **Penjaga Hutan:** jeratan akar dulu satu garis hijau di bawah musuh (tertutup badan). Kini sulur cokelat berdaun &
  berduri melilit badan musuh selama terjerat (efek `jeratAkar` di atas musuh) + tiga sulur dari pusat area.
- Uji: harness (`--edge`), tes naga & jeratan diperbarui; screenshot naga menyapu & sulur melilit. **Belum diuji di HP.**


## Upgrade rahasia "Puncak Legenda" · 22 Desember 2026 (WIB)

- Syarat: Ofensif, Defensif, Skill Lv3 tanpa Warisan → di upgrade ke-10 muncul kartu ke-4 (✦ Puncak Legenda) di samping
  ketiga Warisan. Tidak tampil sebelum syaratnya terpenuhi. Bot dan slot kosong tidak memilihnya.
- Efek = gabungan ketiga Warisan peran itu: **Panglima Cakrawala**, **Pemanah Semesta**, **Mahapenyihir Semesta**,
  **Resi Semesta**. Kubah Penjaga Benteng dan Restu Mentari tidak lagi bertumpuk (potongan terbesar dipakai).
- Rupa: badan emas-putih, hiasan Warisan AD, cincin tiga warna (oranye/biru/ungu) berputar di kaki.
- Simulasi (damage/dtk · daya tahan dtk), Warisan terbaik → rahasia: Ksatria 558·240 → 717·240+, Pemanah 306·88 → 338·222,
  Penyihir 722·33 → 779·28, Penyembuh 90·49 → 110·37. Ksatria paling melonjak damage-nya; pantau saat playtest.
- Uji: harness 146/146 (`--edge`), tes baru (opsi kartu ke-4, bot tidak memilih, fitur gabungan, kubah+Restu, rupa);
  screenshot layar upgrade 4 kartu dan rupa keempat peran. **Belum diuji di HP.**


## Diskusi upgrade putaran kedua: meteor, aura, naga, pencapit, rupa Bintang · 22 Desember 2026 (WIB)

Dokumen diskusi: https://claude.ai/artifact/3cbJhmtY5BDctDhdYJbYTS
- **Meteor Beruntun (M-S3):** ketiga meteor sama besar (ukuran meteor samping lama) dan sama kuat, 0,65× masing-masing
  (dulu 0,6 + 1 + 0,6). Tetap skill dengan damage terbesar.
- **Pendeta Mentari (H-AD):** damage aura 60% → 50%.
- **Penyihir Naga (M-AD):** rupa baru (kepala bertanduk, badan panjang, biru), orbit 34 → 45 px, menyambar musuh terdekat
  tiap ±1,2 dtk (pelan, mengejar, ganti sasaran, pulang), sentuhan kepala/badan = luka berkala. Naga biru tanpa tulisan,
  lurus ke titik musuh pemicu, ledakan lebih besar (55 → 80) + gelombang & getar. Simulasi: naga kini menambah ±60
  damage/dtk (dulu ±8).
- **Hujan Perangkap (P-S2):** pencapit; batas 3 → 6, umur 12 → 20 dtk, rahang menutup 0,3 dtk setelah diinjak dan menjepit
  semua musuh di atasnya, damage 0,9 → 0,5, stun 1,4 → 1,5 dtk. Jebakan Rimba ikut berperilaku pencapit.
- **Rupa Penyihir Bintang & Pemanah Bintang** dibuat lebih beda (bulan sabit + rasi mengorbit topi; mahkota bintang,
  jubah rasi, tabung panah berbintang).
- Uji: harness 145/145 (`--edge`), tes pencapit/naga/meteor diperbarui; screenshot rupa, naga, tiga keadaan pencapit.
  **Belum diuji di HP.**


## Bunga Kehidupan HP penuh, revive Peri sejauh aura, kristal Lv11 terlihat · 21 Desember 2026 (WIB)

- **Bunga Kehidupan (H-D3):** Penyembuh bangkit dengan HP penuh (dulu 60%). Kartu & UPGRADE.md diperbarui.
- **Peri Kehidupan (H-DS) · D:** revive otomatis berlaku di seluruh lingkaran aura yang terlihat (dulu 110 px, lebih
  kecil dari aura 135 px). Visual baru: untaian cahaya dari Peri ke teman tumbang + cincin kelopak yang menyala sesuai
  bar bangkit. Teks kartu soal sayap tidak diubah (pilihan pemilik B).
- **Bug Lv11 (laporan pemilik):** 9 petak kristal padat tidak tergambar (hanya level bergaya gua yang menggambarnya),
  sehingga pemain terhalang tembok tak terlihat. Sekarang kristal selalu digambar.
- **Bug panel pemain:** cincin bar bangkit di panel pojok berhenti di ±40% (nilai 0..1 dibagi waktu bangkit lagi). Kini penuh.
- Uji: harness 143/143, tes baru Bunga/Peri & kristal per level, cincin panel; screenshot untaian Peri & kristal Lv11. **Belum diuji di HP.**


## Lanjutan masukan 21-12: naskah Lv8/Lv10/Lv11, animasi latar, ending Arka · 21 Desember 2026 (WIB)

- **Petunjuk musuh asing (revisi):** aturan Cermin diucapkan Cermin sendiri ("Kalahkan dulu bayangan kalian sendiri…"),
  aturan Goblinator dibanggakan Raja Goblin; tidak ada lagi baris yang merujuk serangan/bayangan sebelum terjadi.
- **Peta goblin (Lv8/Lv9)** memakai jalur tugu yang sama dengan gambar Arka (garis putus melengkung + panah ke Benteng).
- **Lv10:** Arka memulai penyerapan di barisnya sendiri sebelum Sang Pemudar protes; kabut terlihat mengalir dari Sang
  Pemudar ke ujung tongkat Arka.
- **Animasi latar** (aliran peta, sketsa, ilustrasi hikayat, Gerbang, panel ending) tidak lagi diulang tiap ganti dialog;
  hanya mulai ulang bila gambar latarnya berganti (`c.tGambar`).
- **Lv11 akhir (ide pemilik):** klik kristal di baris Lendi ("Terlambat!") → dimensi mulai runtuh (lantai retak, getar)
  → Fajar mengajak kabur → Lendi heran Arka tidak kembali normal → Arka tersedot → Lendi terguncang (satu baris), lari ke
  portal. Lendi tidak tahu Arka akan tersedot (CERITA.md §8.5). "kulakukan" → "kaulakukan".
- **Potret Arka** memakai rupa Hampa (jubah gelap, retakan & mata ungu) sejak ledakan Hampa sampai tersedot.
- **Batu persembunyian Lendi Lv11:** batu barat dipindah ke sisi timur; loncatan terakhir ke alat 6 petak (dulu 10,8).
- Uji: harness 142/142 (`--edge`), tes baru animasi latar & akhir Lv11, jarak lompatan Lendi. Screenshot dicek: aliran
  serap Arka, peta goblin, potret Arka Hampa, runtuh awal. **Belum diuji di HP.**


## Masukan pemilik 21-12: upgrade, tawon, naskah, ending, lingkaran tipis · 21 Desember 2026 (WIB)

Semua usulan bahan diskusi disetujui pemilik. Angka di bawah = **parameter sementara**, dituning lewat playtest.
- **Upgrade:** jalur Skill kini punya rupa (`kilauSkill`: cahaya + 1–3 bintang di ujung senjata, warna per peran).
  Pendekar Mentari: gelombang juga melingkar di sekitar Ksatria (`mentari.lingkar` 95), musuh kena damage sama,
  teman dapat Restu Mentari. Pendekar Badai: sambaran tambahan digambar sebagai petir dari langit. Penjaga Benteng:
  kubah mengurangi damage 40% (dulu 25%) dan teman di dalamnya memakai perisai + lencana terlihat; keterangan kartu diperbarui.
- **Menu:** dibuka di level tertinggi yang terbuka (dulu level terakhir dimainkan).
- **Tawon (Lv2):** per sarang paling banyak 2 tawon hidup (Sulit 3), tidak ikut jumlah pemain. Zona bersarang tidak
  lagi punya tawon di gelombang biasa (diganti goblin/jamur). Tujuan: Lv2 tidak lebih berat dari Lv3 saat tim baru 1 upgrade.
  Kalau masih terasa berat, opsi berikutnya: jatah upgrade ke-2 lebih awal.
- **Lv11:** alat Arka dipindah ke timur laut arena; Lendi di alat (adegan "lupa") tidak lagi tertutup Fajar.
- **Lingkaran milik pemain:** tepi tipis (aura Penyembuh, Gelembung Mana, Selubung Bintang/Berkah, kubah), penanda luas
  berupa daun/bintang kecil di tepi.
- **Naskah (usulan Claude, disetujui):** Lendi–Tirta tidak lagi "berangkat duluan"; catatan Lv4 = penelitian lama yang
  terselip; Ratu menjelaskan kristal ditinggal di rawa yang digelapkan Arka; petunjuk Cermin = pengamatan Ratu, petunjuk
  Goblinator diucapkan Lendi; alis Golem = lumut (potret ikut); lima kalimat dirapikan; Senja melihat kertas mencuat dari
  tas; singgah Lv7 memberi info baru (alat dipasang di tempat yang bukan bagian dunia mana pun). Suntingan pemilik (Lv10
  "Tumben tidak ada monster besar…") ikut.
- **Ending:** pamitan di Gerbang dulu, lalu epilog: panel kelabu → berwarna, Raja Goblin & Goblinator, Lendi & Golem di Lembah Bunga.
- Uji: harness 140/140 (`--edge`), matriks 147/147, tes baru "Masukan 21-12…". Screenshot dicek: Lendi di alat, ending
  (pamitan, panel kelabu → berwarna), alis lumut Golem, aura tipis, kilau skill. **Belum diuji di HP.**

## Arena Tester: laju 2×/3× & Level berikutnya · 20 Desember 2026 (WIB)

Permintaan pemilik: uji cerita lebih enak.
- Pilihan Laju sekarang ¼×, ½×, 1×, 2×, 3×. Di atas 1×, satu frame dipecah jadi 2–3 langkah kecil, jadi tabrakan tetap
  sama seperti 1× (hanya lebih berat di CPU). Laju juga mempercepat sinema dan ketikan dialog. Di ½×/¼× dialog tetap normal.
- Tombol "Level berikutnya ▶" di bilah atas arena aktif selama Uji Level Lv1–10 dan menyala hijau saat level selesai.
  Pengaturan panel tetap sama (peran, upgrade, kawan, "Putar cerita"). Dengan "Putar cerita", adegan peta level berikutnya
  ikut diputar. Upgrade yang dipilih di tengah level **tidak** terbawa (tester selalu memakai upgrade dari panel).
- Susulan: Uji Level 10 + "Putar cerita" kini memutar adegan Arka datang/menyerap Sang Pemudar/pergi, lalu ruang penelitian
  sampai portal (sebelumnya dilewati di tester). Tanpa "Putar cerita" tetap langsung selesai.
- Uji: harness 138/138 (`--edge`), tes baru "Tester · laju 2×/3×…". Screenshot bilah atas tester dicek. **Belum diuji di HP.**

## Naskah v3 pemilik + kredit penutup · 19 Desember 2026 (WIB)

- **Naskah v3** (data-cerita.js dari pemilik) dipasang tanpa diubah, kecuali baris terakhir `tamat` ("Empat Penjuru — Tamat."
  dan ilustrasi monumen) yang pindah ke kredit. Keputusan pemilik yang ikut diterapkan di luar naskah:
  - **Seratus tahun** (dulu dua ratus): ucapan Arka saat bertarung (data-musuh.js) dan CERITA.md disesuaikan.
  - **Hampa disebut sejak prolog** (sumber kekuatan Sang Pemudar), bukan baru di Lv10: aturan CERITA.md §1.2 dan tes anti-bocoran disesuaikan.
- **Kredit** (usul Claude, disetujui pemilik): sesudah `tamat`, perkamen dengan monumen & patung Lendi di kiri (membesar pelan),
  teks bergulir di kanan: judul → Para Pemilik Tanda (tokoh tiap pemain + peran + Warisan) → Para Tokoh → Perjalanan (11 lokasi + bos)
  → `tambahan` → penutup. Lalu "Empat Penjuru / — Tamat —" bertahan sampai pemain mengetuk (setelah 1,6 dtk). Ketuk = maju 3 dtk,
  Lewati (kanan atas, Esc, tombol LEWATI di HP) = ke penutup. Musik `lembah`. Keterangan tokoh di `CERITA.kredit` = **usulan Claude**;
  baris "Dibuat oleh" sengaja kosong (`tambahan`), diisi pemilik. Parameter sementara `KREDIT` (perbatasan.js): laju 38 px/dtk, min 18 dtk.
- Belum: salinan terbalik untuk pemain sentuh di sisi atas (kredit hanya digambar satu arah).
- **Uji**: tes Lv11 sampai TAMAT kini memeriksa kredit (isi tim/perjalanan/tokoh, ketuk tidak menutup, Lewati, penutup bertahan,
  ketukan setelah jeda menutup). Harness `--edge` 137/137. Screenshot Edge: awal, tengah, penutup. **Belum diuji di HP.**

## Stun ke pahlawan & Penjaga ukuran penuh (Lv11) · 19 Desember 2026 (WIB)

- **Sebelumnya tidak ada yang membuat pahlawan stun** di permainan biasa (hanya tombol Stun di Arena Tester), sehingga sisi "kebal
  stun" pada Zirah Emas dan Berkah Perisai tidak pernah terpakai.
- **Gelombang Hampa** (usul pemilik): jurus Arka terbelenggu di fase Tahan, sumber stun pertama ke pahlawan. Arka menghimpun
  Hampa ±1,4 dtk (aura gelap, cincin menyusut, cincin peringatan putus-putus di tepi arena, gelembung "Diam kalian!" = **usulan
  Claude**), lalu cincin kejut ke seluruh arena: semua pahlawan stun **tanpa damage**. Tidak bisa dihindari dengan bergerak; imun
  stun (Zirah Emas, Berkah Perisai) menangkal dengan teks "Kebal!". Arka diam selama stun berjalan (tidak ada pukulan gratis) dan
  baru melepasnya bila tak ada telegrafnya yang masih menunggu.
  Parameter sementara `GELOMBANG_HAMPA` (data-musuh.js): pertama 9 dtk setelah fase Tahan mulai, lalu tiap 15 dtk (makin retak
  belenggu makin sering, sampai 10,5 dtk), stun 1,5 dtk.
- **Pahlawan ikut pusing** di sinema belenggu putus: saat ledakan, pahlawan terhuyung dengan bintang pusing seperti Penjaga, sampai
  Arka tersedot (`p.pusingSinema`, hanya gambar, bukan status). Kamera mundur membingkai arena supaya keempat Penjaga terlihat terhempas.
- **Penjaga di Lv11 seukuran saat jadi bos** (dulu 0,55×). Tidak muat di zoom terjauh biasa, jadi: Penjaga Utara/Selatan 5 petak dari
  Arka (dulu 6), lemparan saat belenggu putus 45 px (dulu 70), dan selama fase Tahan kamera ikut membingkai keempat Penjaga, boleh
  mundur sampai 0,8× batas zoom biasa (pahlawan tampak sedikit lebih kecil, sesuai usul pemilik "zoom out").
- **Rumusan stun ke pahlawan (usulan Claude, menunggu pemilik)**: stun hanya dari jurus besar yang telegrafnya jelas; singkat
  (≤1,5 dtk); bila tak bisa dihindari harus tanpa damage dan musuh berhenti menyerang selama itu; tidak di Lv1–5 (keputusan pemilik
  17-12-2026). Kandidat berikutnya, **belum dibuat**: Bongkah Es Himawan (Lv7) yang mengenai langsung = beku 0,8 dtk; Tinju Mesin
  Goblinator (Lv8) = pusing 0,6 dtk; petir Fajar (Lv9) yang mengenai langsung = 0,6 dtk (tiang penangkal tetap melindungi).
- **Uji**: tes baru "Gelombang Hampa" (stun semua, tanpa damage, Berkah Perisai menangkal, pahlawan tak bergerak, Arka tidak
  menyerang selama stun, Penjaga skala 1); tes akhir Lv11 kini juga memeriksa pahlawan pusing lalu pulih. Harness `--edge` 137/137,
  semua matriks 144/144. Screenshot Edge: fase Tahan, ancang-ancang gelombang, pahlawan "Pusing!", segel pecah. **Belum diuji di HP.**

## Tahap 3 masukan 19-12: sinema akhir Lv11 · 19 Desember 2026 (WIB)

- **Arka berubah**: Arka (kalah di mana pun) melayang ke tengah arena dengan kamera tepat padanya, lalu meledak. Setelah berubah,
  aliran Hampa (retakan → alat → Arka) jadi liar: sulur bergerigi berkedip ungu/merah muda/putih, sulur mencambuk dari tubuh Arka.
- **Penjaga datang**: keempatnya tiba satu per satu, kamera menyorot masing-masing dengan nama berwarna (±1,2 dtk tiap Penjaga).
- **Belenggu putus**: Arka wujud Hampa menghimpun kekuatan ±2,5 dtk (aura gelap membesar, cincin menyusut, kilat, rantai menegang
  bergiliran, Penjaga terdorong), rantai putus satu per satu, ledakan; keempat Penjaga tergeletak miring dengan bintang pusing.
- **Arka tersedot & dimensi runtuh**: kristal terpasang → retakan melebar, puing dan cahaya tersedot berpilin, Arka terseret dan
  lenyap dalam kilat. Lendi tertawa kecil, Fajar: "Tempat ini runtuh! Semua, lari ke portal sekarang!" (**usulan Claude**). Lalu
  sinema: Hampa melahap pulau dari retakan sementara semua (pahlawan, Lendi, Penjaga) lari ke barat; potong ke portal pulang,
  masuk satu per satu, portal retak-mengerut-pecah berkeping, layar memutih "Kembali ke Arunika…". Aksi lama `warnaKembali` dan
  sinema `KEMBALI_ARUNIKA` dihapus (warna kembali kini hanya di Arunika).
- **Uji**: tes Lv11 memeriksa Arka di tengah, sorot keempat Penjaga, Penjaga pusing, Arka lenyap & runtuh, semua masuk portal &
  portal hancur sebelum adegan pulang. **Belum diuji di HP.**

## Tahap 2 masukan 19-12: adegan Lv10 · 19 Desember 2026 (WIB)

- **Ratu & alat**: di ruang penelitian Ratu kini menjelaskan alat dari **arsip kerajaan dan catatan Arka**, dengan latar baru
  `rancangAlat` (lembar arsip bercap + rancangan alat di kertas yang rupanya sama dengan alat di Lv11; kristal melayang ke lekukan).
  Baris Ratu baru dan baris Lendi Lv11 ("Itu alat yang ada di gambar Ratu!") = **usulan Claude**, menunggu persetujuan naskah.
- **Jebakan**: peta diperbesar ke Tugu Gerbang saat aliran dibajak (simbol asing + cakar mencengkeram tugu). Baris Ratu "menjauh
  dari tugu" diganti "Aliran Gerbang dibelokkan ke segel! Ada yang membajaknya… Bersiaplah!" (**usulan**). Setelah segel pecah,
  Sang Pemudar meraung dan menyemburkan gelombang Kabut yang mendorong tim, baru pindah ke peta: Kabut merambat lewat jalur
  energi tugu demi tugu. Montase Penjaga tanpa Golem. Peta "bertahan": Kabut menekan dari benteng, empat warna Penjaga berpendar
  dan berbenturan di tiap tugu. Peta "pulih": Kabut surut ke benteng, kilat, cahaya menyebar lagi dari pusat.
- **Arka**: datang disorot (cahaya dari atas, sekeliling meredup, kamera mendekat) sebelum dialog Ratu; pergi ke tangga disorot
  (kamera mengikuti) sebelum "Kejar dia!". Naskah `bos[10]` dipecah: `bos`/`arkaDatang`/`arkaPergi`, `jebakan`/`pertahanan`.
- **Uji**: tes adegan Lv10 memeriksa urutan (Kabut surut → Arka datang → dialog → Arka pergi → perintah Ratu), baris "menjauh
  dari tugu" hilang, latar `rancangAlat`. **Belum diuji di HP.** Zoom peta memakai salinan kanvas: perlu dicek tajam/lancar di HP.

## Tahap 1 masukan 19-12: jatuh dari jembatan, Lendi bersembunyi · 19 Desember 2026 (WIB)

Masukan pemilik dibagi tiga tahap (disetujui): 1) jembatan & Lendi, 2) adegan Lv10 (gambar alat, jebakan, sorotan Arka),
3) sinema Lv11 (Arka berubah, Penjaga datang, belenggu putus, dimensi runtuh). Ini tahap 1.

- **Jembatan energi Lv11**: pahlawan yang masih di jembatan saat padam **jatuh**: muncul lagi di daratan tempat mulai menyeberang,
  kehilangan 15% nyawa maksimal (`JATUH_JEMBATAN`, parameter sementara), tidak bisa tumbang (sisa minimal 1), kebal sesaat.
  Dulu hanya didorong ke darat terdekat tanpa luka. Musuh tetap didorong ke darat (kalau ikut jatuh/hilang, zona jadi terlalu mudah).
  Bot ikut aturan yang sama.
- **Lendi di semua level**: selama zona tempur aktif (termasuk bos) bersembunyi di luar zona di balik batu, sesekali mengintip;
  setelah zona beres menyusul tim. Zona yang mencakup titik mulai (tak ada "luar") → titik bebas terjauh dari tengah zona.
- **Uji**: tes jembatan Lv11 ditulis ulang (kembali ke titik awal, damage, tak tumbang); tes baru Lendi bersembunyi. **Belum diuji di HP.**

## Masukan main pemilik: tempur lebih padat, Arka lebih dramatis · 19 Desember 2026 (WIB)

Masukan pemilik (Normal + bot): musuh makin lama terasa makin mudah, yang sulit justru panjang level; sisa musuh jauh dan tak
terlihat; upgrade area kurang sasaran; upgrade pemantul jarang terasa; Penjaga Benteng terasa rugi; adegan Arka kurang dramatis.
Semua usulan Claude di bawah **disetujui pemilik** ("setuju, kerjakan"). Angka = parameter sementara.

- **Kurva per level** `KURVA_LEVEL` (main.js): jumlah musuh biasa (×1 Lv1 → ×1,8 Lv11), nyawa musuh biasa (×0,95 → ×1,35), nyawa bos
  (×1 → ×1,3), damage semua musuh (×1 → ×1,5). Ditumpuk di atas kesulitan & ukuran tim. Panjang level tidak diubah (pemilik: sudah ok).
- **Bergerombol**: tiap gelombang muncul di satu pusat (dua bila >7 musuh) 200–420 px dari tim (`titikPusatGerombol`, `titikGerombol`).
- **Sisa musuh mencari tim**: bila musuh biasa di zona aktif tinggal ≤3, yang jauh/tak terlihat berjalan memutar ke tim (BFS bot) ×1,25
  lebih cepat (`SISA_KEJAR`). **Panah merah di tepi layar** menunjuk musuh zona aktif di luar layar (`gambarPenunjukMusuh`).
- **Penembak**: mulai Lv4, gelombang tanpa musuh penembak ditambah 1 (tim ≥3: 2) penembak khas level (`PENEMBAK_LEVEL`). Musuh yang
  dulu tak menembak diberi tembakan: Ular Pasir (ludah bisa), Goblin Bom (ketapel), Roh Petir (bola petir). Bos yang belum punya
  proyektil diberi satu jurus kipas: Cermin, Himawan, Goblinator, Fajar, Sang Pemudar, Arka (`jurusKipas`, peluru umum `bolaBos`).
- **Penjaga Benteng (K-DS)**: skill kini **Putaran (lengkap dengan upgrade skill) lalu kubah**; saat kubah habis meledak menjadi
  hembusan (damage ×0,8 skill + dorong + slow). UPGRADE.md dulu menulis "Putaran diganti kubah"; diubah atas masukan pemilik.
- **Lv10**: Ratu memperingatkan Arka sebelum ia pergi ("Hampa bukan kekuatan… termasuk pikiranmu"), Arka menjawab. Ide pemilik.
- **Lv11, Arka berubah**: `bos[11]` dipecah → sinema `LEDAKAN_HAMPA` (partikel tersedot, gelombang Hampa, semua pahlawan terlempar
  dan **tumbang terlihat** sebelum dialog) → adegan `perbatasan.hampa` (Arka bicara dalam wujud Hampa; Lendi: "Itu… bukan Arka lagi.
  Ratu benar: Hampa sudah menelan pikirannya!"; Penjaga datang).
- **Lv11, fase segel** (menggantikan "maju selama diserang"): kemajuan = **damage ke Arka tanpa bar HP** (porsi nyawa Arka,
  `TAHAN.porsi`). Tiap tahap → **dunia dijeda**, kamera menyorot Lendi melompat ke batu berikutnya, mata Arka melirik, Lendi membeku.
  Segel terlihat dilawan: Arka menyentak (rantai menegang, getar), Penjaga mundur sedikit demi sedikit. Tahap terakhir → sinema
  `SEGEL_PECAH`: rantai putus satu per satu, Penjaga terhempas, **Arka bebas** ("Hahaha… Belenggu kalian sudah putus") → "Hei."
- **Arena Tester**: Skip Wave tetap melewati fase segel.
- **Uji**: tes fase Tahan ditulis ulang (ledakan → tumbang sebelum dialog, damage tersembunyi, sorot per batu, segel pecah & Arka
  bebas, sampai TAMAT); tes baru "Tempur · …"; tes Penjaga Benteng (Putaran + kubah + ledakan). **Belum diuji di HP.**
- **Susulan matriks bot**: 131/132 lulus; Lv9 Sulit 2 bot benih 3822 macet karena Elang Badai terbang melintasi awan ke balik
  gerbang tertutup dan kehilangan sasaran (zona tak pernah beres). Kini musuh terbang biasa tanpa sasaran terbang kembali ke tengah
  zona aktif, dan musuh terbang tidak ikut jalur kejar BFS. Kasus itu kini tamat (132,9 dtk, wipe 0).

## Tahap 8 (bagian 8): Level 11 Dimensi Perbatasan — level terakhir & ending · 18 Desember 2026 (WIB)

Perintah pemilik: "lanjut level 11, commit, push. nanti saya cek." Semua dibuat mengikuti NASKAH/CERITA bagian Level 11; bagian
yang tidak dirinci adalah **tafsiran Claude**, dan semua baris dialog baru adalah **usulan** (pemilik boleh mengubah).

- **Peta** 100×22 ke **timur** (dari portal di bawah Benteng Kelabu): pulau pecahan alam (bunga/hutan/pantai, portal pulang `O` di
  belakang titik mulai) → jembatan energi → pulau arus (es, pasir isap, kristal, lumpur) → **portal pendek** `P` → reruntuhan
  melayang (lajur duri, pilar, tarikan energi `a`) → arena Arka (alat `A` berkubah di tepi timur, empat titik Penjaga).
  Ruang hampa = petak `~` dengan `gaya.perbatasan` (langit berbintang, padat).
- **Jembatan energi** `E`: menyala → berkedip → padam bergiliran; padam = padat, yang masih di atasnya didorong ke darat **tanpa luka**
  (sama dengan air pasang Lv3). **Portal pendek**: setelah zona 2 beres, satu pahlawan mendekat → seluruh rombongan + Lendi pindah.
- **Gelembung kata** (`kata()`): ucapan pendek Lendi/Arka/Penjaga tanpa menghentikan permainan (dipakai di jalan, saat bertarung,
  dan fase Tahan). Usulan Claude agar level panjang ini tetap bercerita tanpa banyak jeda.
- **Arka** (3 fase, angka sementara: HP 3200, perisai sesaat −70% damage tiap ±13 dtk):
  - Fase 1: Bola Arka (meteor), Naga Arka (lajur), Kedip (pindah menjauh dari tim).
  - 66% **Kabut**: arena berkabut, ilusi Arka (maks 2, satu-satunya yang asli bertanda di tangan), lalu bayangan pahlawan bila ilusi
    penuh; + Gelombang Kabut. Memakai ulang pola fase Lv4/Lv10.
  - 33% **Melampaui batas**: arena retak, Retakan Hampa (lajur melewati pahlawan), Hujan Meteor, tarikan energi sementara di dekat
    pahlawan.
  - Kalah → berlutut, **kubah alat pecah** (pukulan terakhir pemain membuka alat).
- **"Seolah Arka menang"** (`bos[11]`): Arka membuka Hampa, arena memudar, tim terhempas; **empat Penjaga datang** (Tirta dulu),
  membelenggu Arka; pahlawan bangkit; Lendi menyelinap.
- **Fase Tahan** (tafsiran Claude untuk "tahan perhatian Arka"): Arka terbelenggu **tanpa bar HP**, menembak terus (makin kuat
  seiring waktu). Lendi maju dari batu ke batu **hanya selama Arka diserang**; berhenti ±2,4 dtk tanpa serangan = Arka menoleh,
  Lendi membeku. **Tanpa game over**: semua tumbang → bangkit sendiri 3 dtk. Lama total ±26 dtk serangan (`TAHAN.lama`).
- **Ending** (urutan): "lupa" (Lendi di atas alat: "Hei." / "Apa kamu melupakan sesuatu?") → "akhir" (klik, Arka terseret ke
  retakan, warna kembali) → sinema "Kembali ke Arunika…" → "pulang" (Kirana di peta aliran pulih) → "tamat" (montase lima Penjaga
  tersenyum, halaman istana dengan Gerbang terbuka, Lendi, ilustrasi monumen empat pahlawan + patung kecil Lendi dan tasnya) →
  layar ringkasan **"EMPAT PENJURU — TAMAT! 🎉"**.
- **Kosakata**: "Dimensi Perbatasan" hanya judul tempat (menu & banner), tidak diucapkan. Ratu tidak tampil/berbicara di dalam
  dimensi; baris Ratu baru di `pulang` dan `tamat` (sudah di Arunika).
- **Menu**: Lv11 tidak punya lokasi di daratan. Setelah Lv10 tamat muncul retakan ungu di samping Benteng Kelabu + kotak inset
  "Dimensi Perbatasan" di pojok kanan bawah peta (bisa diketuk / ←→). Sebelum itu tidak ada tanda apa pun (anti-spoiler).
- **Musik**: 2 lagu baru `perbatasan` (jelajah) dan `bosArka` (bos + fase Tahan).
- **Galeri dan CLAUDE.md root tidak diubah** (masih "10 level"), mengikuti aturan anti-spoiler Lv11. Pemilik yang memutuskan kapan diubah.
- **Parameter sementara**: `JEMBATAN_ENERGI`, `PORTAL_PENDEK`, `ARKA`, `TAHAN` (perbatasan.js), HP & jurus Arka (data-musuh.js).
  Bot solo Normal: Arka ±35 dtk (Pemudar ±34 dtk).
- **Perlu keputusan pemilik**: dialog peta `peta[11]` dan baris narator ending adalah usulan Claude (NASKAH tanpa dialog di sana).
- **Tambahan (permintaan pemilik "ya, buatkan")**:
  - **Penjaga ikut menyerang** selama fase Tahan, bergiliran dengan elemen masing-masing: bola air (Tirta), bola matahari (Senja),
    serpih es (Himawan), petir (Fajar). Tiap serangan **menunda jurus Arka berikutnya** (`SERBU_PENJAGA.tunda`), tapi tidak memajukan
    Lendi: kemajuan tetap hanya dari serangan pahlawan. Jeda makin panjang saat belenggu retak (Penjaga melemah). Angka sementara.
  - **Bunyi `klikAlat`** saat kristal terpasang: klak mekanis, denting kristal naik, dengung rendah yang padam.
- **Arena Tester** (laporan pemilik: skenario uji tidak punya Level 11): daftar Uji Level dulu dipotong 10 (`LEVEL.slice(0, 10)`), kini
  semua level. Tanpa "Putar cerita", Arka kalah langsung masuk fase Tahan (tanpa adegan), supaya mekaniknya bisa dicoba. **Skip Wave**
  saat fase Tahan = Lendi langsung sampai di alat (lanjut ke penutup).
- **Uji**: 7 tes "Level 11 · …" (peta terjangkau + jembatan, portal pendek + adegan, tiga fase Arka + kubah, fase Tahan sampai TAMAT,
  kosakata naskah, inset menu, bot solo & 4 bot) + "Matriks Lv11" di `--matriks` (benih 4000 + 10·jumlah + kesulitan, 12/12 tamat).
  Screenshot Edge 900×420 (pulau awal, pertarungan, Hampa, fase Tahan, montase, monumen, menu inset). **Belum diuji di HP.**

## Keduabelas Warisan Legenda aktif · 18 Desember 2026 (WIB)

Perintah pemilik: "mending sekalian saja dibuat dulu semua, commit, push, supaya saya bisa tes di mana saja". Sebelas Warisan
baru (Pendekar Mentari sudah ada) di `js/warisan.js`, mengikuti UPGRADE.md §2–5. Semua bisa dipilih di select **Warisan** Arena
Tester (tidak ada lagi "belum aktif"). Pemilik akan memberi catatan per Warisan setelah mencoba.

| Warisan | Yang dibuat (tafsiran Claude bila UPGRADE.md tidak merinci) | Rupa |
|---|---|---|
| K-AS Pendekar Badai | Petir ketiga menyambar ≤2 musuh lain dalam 230 px yang di luar jangkauan tebasan. Skill: pusaran petir 2 dtk mengikuti Ksatria (boleh berjalan), menarik & melukai tiap 0,25 dtk, sambaran pertama per musuh = stun 0,8 dtk; sesudahnya Angin Puyuh tertinggal di posisi akhir | Zirah biru tua, jambul petir |
| K-DS Penjaga Benteng | Tangkis melee / pantul proyektil juga melepas hembusan 360° (dorong + slow). Skill: Putaran **diganti** kubah 4,5 dtk yang mengikuti Ksatria: memancing musuh, membelokkan proyektil yang masuk, teman di dalam −25% damage | Zirah & jubah zamrud |
| P-AD Pemburu Rimba | Kristal pecah → elang menyambar lintasan Pemanah→sasaran (+60 px): semua musuh di lintasan kena damage kecil + slow. Berjalan menanam jebakan stun tiap 2,2 dtk, maks 2 aktif (terpisah dari batas Hujan Perangkap) | Elang di bahu |
| P-AS Pemanah Bintang | Kristal pecah → 6 serpihan bintang (yang pertama ke musuh terdekat berikutnya), tembus, slow. Skill: + panah bintang raksasa tembus segaris, jejak cahaya 3 dtk melukai & slow | Pakaian biru malam berbintang |
| P-DS Penjaga Hutan | Kamuflase aktif → area akar r 60 di tempat itu (7 dtk, menetap); skill → area akar r 95 di titik Hujan Langit. Musuh masuk dijerat sekali per area (root 1,6 dtk), bos hanya slow | Jubah daun lebat |
| M-AD Penyihir Naga | Naga api biru mengorbit, kontak = damage + terbakar, sekali per 0,7 dtk per musuh. Gelembung pecah / Kedip → naga meluncur mengejar musuh pemicu (atau terdekat), meledak, kembali setelah 4 dtk; tanpa sasaran tetap mengorbit | Jubah & topi merah tua, ekor naga |
| M-AS Penyihir Bintang Jatuh | Tiap 3 dtk meteor kecil ke musuh terdekat (≤260 px), juga saat berjalan, tanpa stun. Skill: Meteor Beruntun + 8 meteor kecil berurutan ke musuh sekitar | Jubah & topi biru malam berbintang |
| M-DS Penyihir Waktu | Kedip meninggalkan lingkaran waktu r 75 selama 5 dtk di lokasi lama (slow kuat). Skill: Meteor Beruntun + semua musuh aktif slow 4 dtk (gerak & laju aksi; proyektil yang sudah lepas tidak) | Jubah & topi perak, jam pasir |
| H-AD Pendeta Mentari | Tombak ketiga memulihkan teman yang dilewati + denyut cahaya 360° (r 95: melukai musuh, memulihkan teman). Aura pulih juga melukai musuh di dalamnya | Jubah putih, lingkar matahari |
| H-AS Druid Badai | Tombak ketiga memicu petir hijau berantai ≤5 lompatan (musuh dilukai, teman terluka dipulihkan). Berkah → badai hijau 5 dtk mengikuti Druid: sambaran tiap 0,6 dtk ke musuh dalam r 140, mini-stun 0,35 dtk | Jubah hijau tua, tanduk ranting |
| H-DS Peri Kehidupan | Teman tumbang dalam 110 px dari Peri bangkit sendiri ±5 dtk + perisai singkat. Berkah membangkitkan instan (40% HP + perisai). Taman ikut menambah progres bangkit. Sayap: melayang di atas air & pasir pasang, kebal pasir isap/lumpur/es licin/arus pasang (bukan lautan awan Lv9, tembok, gerbang) | Sayap peri |

- Warisan berpasangan Skill (AS, DS) mengganti teks skill dengan nama Warisan ("Pendekar Badai!").
- **Parameter sementara** semua di `ATURAN_REGULER` (badai, benteng, rimba, bintang, hutan, naga, bintangJatuh, waktu, pendeta,
  druid, peri). Belum ada balancing dengan pemain sungguhan; bot memakai skill seperti biasa.
- **Belum dibuat:** bot tidak tahu Peri bisa melayang di air (jalur bot tetap lewat darat); Warisan belum punya bunyi khusus
  (memakai bunyi yang ada).
- **Uji:** 6 tes baru "Warisan …" (fitur hanya dengan Warisan; uji efek inti tiap Warisan per peran; smoke 12 Warisan × musuh
  aktif + kawan + skill berulang + render). Screenshot rupa 12 Warisan dan tiga adegan efek di arena. **Belum diuji di HP.**

## Pilihan upgrade dua langkah + siluet Sang Pemudar di prolog · 18 Desember 2026 (WIB)

Usulan Claude yang disetujui pemilik ("setuju semua"). Di-commit sebagai `be3666e`.

- **Pilihan upgrade** (layar tugu dan tahap kartu di layar pilih peran):
  - Kiri: ikon per pilihan (⚔/🛡/✨ dengan level berikutnya, ◆ Warisan bila tersedia).
  - Kanan: detail ikon tersorot (nama besar, keterangan penuh, tokoh dengan wujud sesudah upgrade) + tombol **PILIH**.
  - Ketuk ikon = sorot saja; PILIH atau ketuk ikon yang sama lagi = pilih. Ikon yang sudah dipilih diberi centang, tombol jadi
    "✓ Dipilih". Jeda 0,7 dtk untuk berubah pikiran tetap.
  - Keyboard tidak berubah (kiri/kanan sorot, skill pilih). **HP sebagai stik**: susunan `empat-upgrade` kini ◀ ▶ PILIH
    (dulu tiga tombol jalur, sehingga Warisan tidak bisa dipilih dari HP).
  - Di tahap kartu, sorotan tetap di jalur yang baru diambil bila jalur itu masih bisa naik.
- **Prolog:** baris pertama menampilkan siluet Sang Pemudar sebagai dalang di belakang empat Penjaga (untaian kabut dari kedua
  tangannya); baris "Kini, Kabut Kelabu kembali." diakhiri sepasang mata ungu samar di kabut. Teks naskah tidak berubah.
  Sosok di cermin Lv4 dibiarkan berjubah (berbeda dari Sang Pemudar) sebagai petunjuk halus ke Arka; pemilik boleh mengubah.
- **Uji:** tes baru "Pilihan upgrade dua langkah…" (sentuh: ketuk pertama tidak memilih, ketuk ulang/PILIH memilih, berubah
  pikiran; HP ◀ ▶ PILIH; keyboard; tahap kartu). Helper `ketukKartuUji` memakai dua langkah. Screenshot Edge 900×420 dan 740×360
  (tugu dengan sentuh/keyboard/sentuh terbalik/HP, tahap kartu, tiga ilustrasi prolog). **Belum diuji di HP.**

## Warisan K-AD Pendekar Mentari · 18 Desember 2026 (WIB)

Permintaan pemilik: "1 spesial kesatria dulu, nanti aku coba lewat tester". Pilihan Claude: **Pendekar Mentari** (Ofensif + Defensif),
karena berdiri di atas Pedang Petir yang sudah ada dan efeknya pasif (tanpa tombol baru), sesuai UPGRADE.md §2.

- **A:** tiap tebasan petir ketiga (Pedang Petir) juga melepas **gelombang cahaya** ke arah hadap: sabit putih-emas yang menembus
  semua musuh di jalurnya (damage ×1,1 serangan dasar, jarak ±330 px, laju 340 px/dtk). Tembok tetap menghentikannya.
- **D:** Ksatria dan **teman yang dilewati gelombang** mendapat **Restu Mentari** 4 dtk: damage diterima −30% (bukan kebal),
  cincin emas berkilau di badan dan ikon perisai pada angka damage. Diperbarui tiap petir ketiga. Tanpa denyut heal (UPGRADE.md).
- **Rupa:** zirah dan helm putih-emas, jubah putih bertepi emas, jambul emas bersinar. Pedang petir tetap.
- **Arena Tester:** select **Warisan** di bawah tingkat jalur (Tanpa / tiga Warisan peran itu; yang belum dibuat diberi tanda
  "belum aktif"). Memilih Warisan otomatis menaikkan kedua jalur pasangannya ke Lv3. Ringkasan skenario menulis "◆ Pendekar Mentari",
  log tempur mencatat "Gelombang Mentari".
- **Parameter sementara** (`ATURAN_REGULER.mentari`): dmg 1,1, jarak 330, laju 340, lebar 22, pengurangan 30%, lama 4 dtk.
- Keterangan kartu diubah menjadi "Petir ketiga melepas gelombang cahaya yang menembus musuh dan melindungi teman".
- **Uji:** tes baru "Warisan K-AD Pendekar Mentari…" (fitur terpasang hanya dengan Warisan, gelombang menembus dua musuh, restu
  ke Ksatria & teman yang dilewati, damage berkurang tetapi tidak nol, restu habis, rupa tergambar). Harness 117/117. Screenshot
  panel tester dicek. **Belum diuji di HP.** Sebelas Warisan lain masih belum aktif. Di-commit sebagai `f180325`.

## Tahap 8 (bagian 7): Level 10 Benteng Kelabu · 18 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi`, baseline `638df29` · dikerjakan Claude Code atas perintah pemilik ("commit, push,
lanjut lv berikutnya"). Di-commit sebagai `c4fb22b` dan di-push ke branch dev.

- **Level 10 Benteng Kelabu** (`LEVEL[9]`, `PROGRES_TUGU[10]`), 78×24, perjalanan ke **barat** (tugu pusat kedua):
  1. Gerbang benteng.
  2. Halaman Kabut dengan tiga pusaran.
  3. Menara runtuh (tiga gelombang, tiga pusaran).
  4. Tugu dan segel Sang Pemudar.
  5. Ruang penelitian di bawah arena (tangga, meja, portal), baru terbuka setelah bos.
- `js/kelabu.js` (baru):
  - Petak `a` **pusaran Kabut**: menarik pahlawan dan musuh darat (46 px/dtk di tepi, lebih kuat di tengah). Intinya melukai
    2 per 0,5 dtk. Berhenti setelah kabut benteng buyar.
  - **Tugu tanpa bos penjaga** (`LEVEL.jebakanGerbang`), setelah tugu kesepuluh menyala:
    1. Dialog `menang[10]` (kemenangan palsu, kabut buyar, musik `tenang`).
    2. Sinema ritual Kirana di halaman istana (Gerbang perlahan terbuka) dan peta aliran energi menuju istana.
    3. Musik berhenti, aliran dibelokkan di Benteng Kelabu menuju segel, Gerbang menutup.
    4. Di benteng, simbol di lantai menyerap energi dan segel retak.
    5. Dialog `jebakan[10]` (segel pecah, peta meredup, montase empat Penjaga + cameo Golem, peta bertahan).
    6. Sang Pemudar bangun.
    - Kumpul ulang setelah tumbang langsung ke bos.
- **Musuh baru:** Hantu Kabut (cakar), Mata Kabut (diam, sinar Kabut berupa lajur), empat bayangan Penjaga (kelabu, kecil, satu
  jurus Penjaga masing-masing: Ombak, Cakar Senja, Tombak Es, Kepak Badai).
- **Bos Sang Pemudar** (hp 2300, tiga fase NASKAH):
  - Fase 1: Cakar Kabut, Bola Kabut (1 → 3 sasaran), memanggil bayangan Penjaga tiap 11 dtk. Paling banyak 1 bayangan hidup
    (tim ≥3: 2).
  - 66%: **Pudarkan Arena** (kebal sebentar, arena kelabu), lalu Gelombang Kabut (6/8 lajur radial). Pemanggilan bayangan
    berhenti.
  - 33%: **Jantung Kabut**. Pemudar kembali ke segel, kebal. Empat titik penjuru (warna Tirta/Senja/Himawan/Fajar) menyala bila
    ada pahlawan berdiri 1,2 dtk di atasnya; satu orang cukup. Keempatnya menyala → rentan ×1,5 sampai kalah (memakai
    `MACET.pengali`). Bot: `botJantung`.
  - Kalah: boneka `lemah` (Kabut mengerut). Diserap Arka dan lenyap di adegan.
- **Sesudah bos:** adegan `bos[10]` (Arka muncul dalam lingkaran sihir, menyerap Sang Pemudar, berjalan ke tangga) → tangga
  terbuka, banner "Kejar Arka!" → meja penelitian `catatan[10]` (Lendi membongkar tas, latar `kristal`) → dekat portal
  `portal[10]` → ringkasan "Sang Pemudar kalah! Perjalanan belum selesai…" (bukan "tamat").
- **Gambar dan suara:** tembok dan puing kelabu, pusaran, segel + aliran energi, titik penjuru, tangga/ruang/portal, Arka di
  dunia, 3 musuh + 4 bayangan + Pemudar (bangkit/bertarung/pudar/jantung/lemah/terserap), potret Sang Pemudar & Arka, latar
  `montase`, peta aliran energi (`peta.js`), Gerbang istana `'membuka'`. 2 lagu: `kelabu` (A minor, seruling) dan
  `bosPemudar` (D minor, terompet).
- Root galeri, CLAUDE.md root/game, dan RENCANA: "10 level".
- **Belum dikerjakan (milestone Lv11):** membuka Lv11 sesudah Lv10, peta yang menyorot retakan dan inset nama "Dimensi
  Perbatasan" (NASKAH "TRANSISI"). Peta menu tidak menggambar apa pun yang baru untuk Lv10.
- **Penempatan dialog (mohon ditinjau):**
  - Semua baris Lv10 dari NASKAH, tidak ada baris tambahan. `bangun[10]` tidak ada: dialog jebakan berakhir tepat sebelum arena
    terbuka.
  - "Jaringan masih bertahan" → "Semua tugu masih bertahan"; "Jaringan tugu akan menjaga portal" → "Tugu-tugu akan menjaga
    portal" (CERITA §1.2).
  - Baris Kirana "Kesepuluh tugu telah pulih!" ada di `tugu[10]` (latar peta semua tugu menyala), jadi diputar sebelum Tanda
    bangkit, bukan setelah upgrade seperti urutan NASKAH. Mesin tugu memutar dialog tugu sebelum upgrade di semua level.
  - Arahan NASKAH "Kirana membandingkan gambar di dinding" memakai latar `kristal` (sketsa alat berlekuk dari Lv6), tanpa
    animasi kristal masuk ke alat.
  - Arahan "Arka menghilang menuju langit asing" tidak digambar: Arka hilang di tangga; portal memperlihatkan langit dan pecahan
    pulau.
- **Parameter sementara:** hp Pemudar 2300, batas bayangan 1/2, jeda panggil 11 dtk, titik penjuru 1,2 dtk, pusaran (tarik 46,
  inti 0,6 petak, luka 2/0,5 dtk).
- **Uji:**
  - 5 tes baru "Level 10 · …" (peta & tangga & pusaran; rangkaian jebakan sampai bos; fase Pemudar & Jantung dibuka bot; adegan,
    kosakata, Arka, ruang sampai portal & judul; bot solo & 4 bot Normal) + "Matriks Lv10" 12/12 tamat tanpa wipe (123–239 dtk).
    Tes panah kini juga memeriksa Lv10 (ke barat). Fixture "Tahap 5A" ikut melewati dialog `tugu[10]` yang kini ada.
  - `--edge --matriks`: 125/126; satu-satunya kegagalan = smoke Edge ETIMEDOUT saat berjalan bersama matriks. Diulang sendiri
    (`--edge`): 118/118 lulus, smoke 15,9 dtk dari batas 30 dtk. Setelah perbaikan gambar peta: harness biasa 116/116.
  - Ditemukan & diperbaiki saat smoke: `G.menangT` berhenti negatif setelah bos sehingga meja tak pernah terpicu (kini di-nol-kan
    `bukaRuangBawah`); bot solo berhenti ±60 px dari tujuan, di luar radius portal (radius kini 3,6 petak).
  - Screenshot Edge dicek: awal, Halaman Kabut, segel retak, ritual di istana, peta belok/redup/bertahan, montase, Jantung Kabut,
    Arka, Sang Pemudar, ruang penelitian. Peta redup & segel di peta awalnya nyaris tak terlihat → dipertegas.
  - **Belum diuji di HP.** Lagu baru belum didengar di HP.

## Arah panah petunjuk gerbang · 18 Desember 2026 (WIB)

Permintaan pemilik: "cek dan perbaiki jika ada yang salah: arah panah saat suatu area terbuka". Di-commit sebagai `638df29` dan di-push ke branch dev.

- Audit semua gerbang Lv1–9 (BFS dari zona berikutnya, gerbang itu dianggap tertutup) menemukan dua kesalahan:
  - **Lv6 Rawa Kunang & Lv7 Puncak Salju:** keenam panah menunjuk ke kiri/kanan, padahal jalannya ke utara. Arah lama =
    sumbu dominan dari gerbang ke pusat zona, dan di peta berkelok pusat zona jauh ke samping.
  - **Lv9 Pulau Awan gerbang 1 & 2:** gerbang ada di dua jembatan, tetapi hanya satu panah di titik tengahnya (di atas awan).
- Perbaikan: `panahGerbang(k)` (gambar.js) menghitung arah dari sisi gerbang yang tersambung ke zona k (BFS di peta dasar,
  disimpan di `L.panahJalan`), satu panah per kelompok petak gerbang. Lv1–5 dan Lv8 hasilnya sama dengan sebelumnya.
- **Uji:** tes baru "Panah petunjuk gerbang…" (arah tiap gerbang per level, panah di atas petak gerbang, Lv9 dua panah).
  Harness `--edge` 113/113 lulus. Screenshot Lv7 (panah ke atas) dan Lv9 (panah di jembatan) dicek. **Belum diuji di HP.**

## Peta tugu di adegan mengikuti peta Arunika · 18 Desember 2026 (WIB)

Permintaan pemilik: "cek dan sesuaikan scene yang menunjukkan peta tugu Arunika (2 di utara, 2 di tengah, dsb)". Di-commit sebagai `638df29` dan di-push ke branch dev.

- Sebelumnya tiga latar memakai tata letak karangan sendiri:
  - `catatan` (Lv4): sudah 2 pusat + 2 per penjuru, tetapi posisinya bebas.
  - `aliran` (Lv6): 8 titik melingkar rata.
  - `petaGoblin` (Lv8/bos[9]): 9 titik melingkar, panah ke tengah kertas.
- Kini ketiganya memakai `sketsaArunika` (hikayat.js): garis pantai, Pulau Awan, dan sepuluh tugu di posisi peta menu.
- **Usulan Claude** (belum ada di CERITA): jalur energi `JALUR_TUGU` menghubungkan kedua tugu pusat. Tiap penjuru
  tersambung ke tugu pusat terdekat (Selatan & Timur ke Lembah Bunga, Barat & Utara ke Benteng Kelabu), lalu ke tugu keduanya.
- Peta goblin: semua panah kini menuju **Benteng Kelabu** (NASKAH bos[9]: "jalur-jalur yang sama menuju Benteng Kelabu").
  Tugu yang dicoret merah masih pola lama tanpa makna cerita (6 tugu); bisa ditetapkan pemilik.
- Latar baru `petaBanding` di baris Kirana bos[9] "Kami menemukan peta yang dipakai goblin…": peta goblin dan sketsa Arka
  berdampingan, Benteng Kelabu disorot di keduanya. Arahan NASKAH ini sebelumnya hanya diwakili peta goblin.
- **Uji:**
  - Tes baru "Peta tugu di latar adegan mengikuti geografi…": arah tiap penjuru terhadap istana, tugu pusat dekat istana,
    tiap jalur di dalam satu penjuru atau ke pusat, keempat latar digambar tanpa error.
  - Screenshot Edge keempat latar dicek. Potret Kirana menutupi sebagian lembar kiri `petaBanding`, sama seperti latar lain.
  - **Belum diuji di HP.**

## Tahap 8 (bagian 6): Level 9 Pulau Awan · 18 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi`, baseline `af3ccbe` (Lv8) · dikerjakan Claude Code atas perintah pemilik
("commit, push, lanjut"). Di-commit sebagai `ee91682` dan di-push ke branch dev.

- **Level 9 Pulau Awan** (`LEVEL[8]`, `PROGRES_TUGU[9]`), 78×21, perjalanan ke **timur** (tugu kedua di Timur, empat
  penjuru pulih):
  1. Pulau terapung.
  2. Jembatan angin: dua jembatan berarus dan pulau kecil di tengah.
  3. Badai petir di pulau besar dengan empat tiang penangkal.
  4. Tugu dan Fajar di pulau terbesar.
- `js/awan.js` (baru):
  - Petak `~` dengan `gaya.awan` digambar sebagai **lautan awan**. Petaknya tetap padat (pahlawan tidak bisa jatuh);
    tembakan dan musuh terbang tetap lewat. Sisi bawah pulau tampak bertanah dengan akar menggantung.
  - Petak `>` **arus angin** di jembatan mendorong pahlawan dan musuh biasa ke timur 40 px/dtk. Tidak melukai. `<` (ke barat)
    didukung kode tetapi tidak dipakai di peta.
  - Petak `y` **tiang penangkal** (padat, tembakan lewat). Petir yang jatuh dalam 3,2 petak dari tiang tertarik ke tiang
    tanpa melukai (`petirDi`).
  - **Petir** hanya selama zona 3 aktif: tiap 3 dtk menyambar di bawah 1–2 pahlawan (telegraf 1,3 dtk, awan gelap kecil).
    Jurus Roh Petir dan Fajar memakai `petirDi` yang sama, jadi tiang juga melindungi dari sambaran musuh.
- **Musuh baru:**
  - Elang Badai: terbang, menukik.
  - Roh Petir: memanggil petir ke posisi pemain. **Tidak terbang**: versi terbang mundur ke atas lautan awan yang tak terjangkau
    Ksatria, dan bot solo macet selamanya (benih 3812).
  - Gumpal Awan: embusan angin lurus yang mendorong jauh.
- **Bos Fajar**, Rajawali Badai (terbang):
  - Jurus: Kepak Badai (area dekat, dorongan kuat), Petir (1 → 3 di posisi pemain), Tukik (melesat lurus sepanjang jalur;
    boleh melintasi lautan awan).
  - Di 66% dan 33% HP: **Mata Badai**. Fajar melambung (kebal), badai menutup layar kecuali lingkaran tenang yang berputar
    pelan di arena. Di luar lingkaran: lambat, luka kecil tiap detik, dan petir. Lingkaran dimulai di sisi orbit terdekat tim.
  - Bila **semua** pahlawan yang berdiri bertahan bersama di dalam lingkaran selama 3 dtk, Fajar **terhempas**: tidak kebal,
    diam, dan menerima kerusakan ×1,5 selama 3,5 dtk (memakai `e.macet`/`MACET` dari Lv8).
  - Alasan: Senja/Himawan sudah memakai "berlindung" dan "pecahkan kristal". Mata Badai menguji tim untuk tetap berkumpul
    ("kalian hanya kuat selama bersama", prolog). Satu manusia yang tidak ikut masuk = fase hanya habis waktunya (16 dtk).
  - Kalah: dimurnikan (boneka `murni`, bulu berkilau).
  - Bot: `botMataBadai` menuju sedikit di depan pusat lingkaran.
- **Perbaikan bot (berlaku di semua level):** bot yang mengikuti pemimpin atau menuju kunang-kunang/tuas/mata badai kini juga
  mengecek jalur badan (`jalanLurusBebas`), bukan hanya pandangan. Sebelumnya, di atas air atau lautan awan pandangan bebas,
  jadi bot berjalan lurus menabrak tepi pulau (2 bot macet selamanya, benih 3821).
- **Adegan:**
  - peta[9].
  - tugu[9].
  - bangun[9]: NASKAH "Tugu kesembilan".
  - bos[9]: NASKAH "Petunjuk menuju pusat" (latar `petaGoblin` dan `peta`).
  - singgah[9]: NASKAH "Satu tugu tersisa", halaman istana dengan Gerbang tertutup.
  - Tanpa meja penelitian (`catatan[9]` tidak ada).
- **Gambar dan suara:**
  - 3 musuh dan Fajar (tidur bertengger / dirasuki / melambung / terhempas / murni), potret Fajar.
  - Fajar kecil terbang berputar di atas Pulau Awan di peta menu setelah Lv9 tamat (PETA_ARUNIKA §4).
  - 2 lagu: `awan` (E mayor, seruling) dan `bosFajar` (E minor, terompet). Bunyi sambaran memakai `petir` yang sudah ada.
- Root galeri, CLAUDE.md root/game, dan RENCANA: "9 level".
- **Penempatan dialog (mohon ditinjau):**
  - Baris NASKAH "Negeri di atas awan" (Lendi "Kalau aku jatuh…" dan Kirana "Sebaiknya kita tidak mencari tahu.") saya pindah
    ke adegan peta[9], karena level ini tidak punya meja/adegan tengah.
  - Arahan naskah "peta goblin dan sketsa tua berdampingan" saya wujudkan dengan latar `petaGoblin` saja (tanpa latar baru).
    "Empat aliran cahaya menuju titik kelabu" memakai latar `peta` biasa.
  - Arka disebut di bos[9] sesuai NASKAH ("Apakah mungkin… ia masih hidup?"). Identitas dalang tidak dikonfirmasi.
- **Dialog usulan saya (bukan dari NASKAH):**
  - peta[9]: Kirana "Delapan tugu menyala. Tugu kedua di Timur ada di Pulau Awan, tempat Fajar si Rajawali Badai." dan petunjuk
    "Arus angin di jembatan mendorong kalian. Saat badai petir, berlindunglah di dekat tiang penangkal."
  - tugu[9]: "Tugu kedua di Timur. Berdiri bersama, biarkan Tanda kalian bangkit." / Lendi "Bayangan besar barusan melintas di
    atas kita… burung apa sebesar itu?"
  - bangun[9]: petunjuk "Saat Fajar melambung ke dalam badai, ia tidak bisa dilukai. Berkumpullah di mata badai dan bertahan
    bersama!"
  - singgah[9]: Lendi "Timur pulih! Keempat Penjaga sudah bebas. Ayo pulang ke istana." (pola persinggahan sebelumnya)
- **Baris NASKAH yang saya ubah** (aturan kosakata §1.2: tanpa "jaringan"):
  - "Tetapi jaringan kita belum sepenuhnya aman" menjadi "Tetapi tugu-tugu kita belum sepenuhnya aman".
  - "memahami jaringan sedalam ini" menjadi "memahami semua tugu sedalam ini".
- **Parameter sementara (playtest):**
  - HP Fajar 1900. Musuh (HP): elang badai 30, roh petir 40, gumpal awan 84.
  - Arus 40 px/dtk. Nilai awal 62 membuat bot solo bolak-balik di jembatan saat kembali melawan arus sambil menghindari petir.
  - Petir zona: tiap 3 dtk, telegraf 1,3 dtk, r 42, dmg 11. Tarikan tiang 3,2 petak.
  - Roh Petir: jeda 2,6 dtk.
  - Mata Badai: maks 16 dtk, lingkaran r 92 px, orbit 4×3,2 petak, isi 3 dtk, luka 3/dtk, lambat ×0,72, petir tiap 2,4 dtk.
  - Terhempas 3,5 dtk, kerusakan ×1,5.
- **Uji:**
  - `node uji/stabilisasi.cjs --edge --matriks`: 118 tes, 116 lulus, 2 gagal. Uji arus Lv9 gagal karena ambangnya masih untuk laju
    62, jadi diperpanjang ke 1 dtk dengan ambang 30 px. Smoke Edge pertama timeout karena saya menjalankan screenshot Edge
    bersamaan. Keduanya diulang dengan `--test-name-pattern="Level 9|Smoke" --edge`: 7/7 lulus.
  - 5 uji Level 9 baru. Matriks Lv9 12/12 tamat tanpa wipe (73–190 dtk); bot solo Normal 127 dtk, 4 bot 120 dtk.
  - Matriks Lv4–Lv8 dan 36 benih audit tetap tamat semua. Perbaikan bot mengikuti pemimpin menggeser hasil acak: 3032 dan 3132
    tidak wipe lagi, tetapi Lv1 Sulit solo benih 3012 jadi 3 wipe (sebelumnya 0). Pembanding 8 benih tambahan Lv1 Sulit solo:
    kode baru 6 wipe (rata-rata ±191 dtk), kode lama 7 wipe (±195 dtk). Lv3 Sulit solo: masing-masing 1 wipe. Tidak ada
    kemunduran sistematis; Lv1 Sulit solo memang sering wipe sekali.
  - Screenshot Edge dicek: pulau awal & jembatan, jembatan angin, petir & tiang, Tukik, Mata Badai, Fajar terhempas, Fajar tidur,
    adegan bos[9] (potret Fajar, latar peta goblin), bangun[9], persinggahan di halaman istana, peta menu 9/10. Fajar kecil di
    peta menu terlalu kecil untuk dinilai di screenshot 900×420.
  - **Belum diuji di HP** (Lv6, Lv7, Lv8 juga belum).

## Tahap 8 (bagian 5): Level 8 Benteng Goblin · 18 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi`, baseline `ea11c28` (Lv7) · dikerjakan Claude Code atas perintah pemilik
("commit, push, bikin lv8"). Di-commit sebagai `af3ccbe` dan di-push ke branch dev.

- **Level 8 Benteng Goblin** (`LEVEL[7]`, `PROGRES_TUGU[8]`), 76×19, perjalanan ke **timur** (tugu pertama di Timur):
  1. Halaman benteng.
  2. Lorong jebakan.
  3. Ruang penjagaan, bukan zona. Ada tuas yang membuka pintu besi, dan meja di dalam sel berjeruji dengan peta tugu yang
     dicoret (adegan catatan[8]).
  4. Mesin perang (meriam).
  5. Tugu dan Goblinator.
- `js/benteng.js` (baru):
  - Petak `j` jebakan duri. Petak yang berdempetan membentuk lajur selebar 2 petak. Lajur bergantian menyala per kolom
    (telegraf 1 dtk, lalu duri mencuat), hanya selama zona 2–3 aktif. Lajur di sebelahnya selalu aman.
  - Petak `n` jeruji (padat, tembakan lewat) dan `z` lantai sel.
  - `o`/`g` di benteng digambar sebagai tuas dan pintu besi; mekaniknya tetap pelat dan pintu gua.js.
  - Tembok bata dengan bendera mahkota dan obor; hiasan jerami, tulang, dan peti.
- **Musuh baru:**
  - Goblin Perisai: menyeruduk dengan perisai, mendorong jauh.
  - Goblin Bom: melempar bom ke posisi pemain.
  - Meriam Goblin: diam, menembakkan bola besi sepanjang lajur; hanya menembak bila lajurnya tidak tertahan peti.
- **Bos Goblinator**, dikemudikan Raja Goblin:
  - Jurus: Tinju Mesin (area dekat), Roket Goblin (1 → 3 di posisi pemain), Gilas (mesin melaju lurus sepanjang jalurnya).
  - Di 66% dan 33% HP: **Perisai Uap**. Mesin kebal dan diselimuti uap, cincin uap melukai yang terlalu dekat.
  - Kedua tuas di tepi arena ditarik (berdiri sebentar di dekatnya) → pemberat jatuh, mesin **macet 3,5 dtk** dan menerima
    kerusakan ×1,5.
  - Kalah: mesin ambruk berasap (boneka `rusak`). Raja merangkak keluar, lalu kabur.
- **Adegan:**
  - peta[8].
  - catatan[8]: "Sambutan kerajaan" dan Lendi menyelip lewat jeruji (latar `petaGoblin`).
  - tugu[8].
  - bangun[8]: Raja memamerkan Goblinator, mesin mengangkat lengan dan Raja hampir jatuh.
  - bos[8]: NASKAH "Raja yang ditipu".
  - Tanpa persinggahan istana.
- **Teknis:**
  - Pembicara `raja` juga mencari Goblinator (`TOKOH.raja.jenisLain`).
  - Opsi baris `tanpaBadan`: kamera tetap, untuk suara dari kejauhan.
- **Gambar dan suara:** 3 musuh, Goblinator (tidur / uap / macet / rusak / pamer), reruntuhan + Raja pusing, latar `petaGoblin`,
  2 lagu (`benteng` D frigia dengan um-pa, `bosGoblinator` C minor).
- Root galeri, CLAUDE.md root/game, dan RENCANA: "8 level".
- **Penempatan dialog (mohon ditinjau):**
  - Baris NASKAH "Sambutan kerajaan" (Lendi "Aku ingat mahkota itu…", Raja "AKU MENDENGARNYA!") saya pindah ke awal adegan
    catatan[8] di dalam benteng (bendera mahkota terlihat), bukan adegan peta.
  - Teriakan Raja tanpa menggerakkan kamera.
- **Dialog usulan saya (bukan dari NASKAH):**
  - peta[8]: Kirana "Tujuh tugu menyala. Tugu pertama di Timur ada di Benteng Goblin." dan petunjuk "Bentengnya penuh
    jebakan. Duri mencuat bergantian, jadi pindahlah ke lajur yang tidak menyala. Cari tuas untuk membuka pintunya."
  - catatan[8]: Lendi "Ada peta di balik jeruji itu! Biar aku yang menyelip."
  - tugu[8]: "Tugu pertama di Timur. Berdiri bersama, biarkan Tanda kalian bangkit." / Lendi "Tumpukan besi di sana itu…
    barusan mendengkur!"
  - bangun[8]: petunjuk "Saat mesin itu diselimuti uap, ia tidak bisa dilukai. Tarik kedua tuas di tepi arena!"
- **Baris NASKAH yang saya ubah:** "Peta itu dibuat oleh seseorang yang memahami jaringan tugu" menjadi "…memahami semua tugu"
  (aturan kosakata §1.2: tanpa "jaringan").
- **Parameter sementara (playtest):**
  - HP Goblinator 1800. Musuh (HP): goblin perisai 78, goblin bom 34, meriam 70.
  - Jebakan: telegraf 1,0 dtk, dmg 8, siklus ±2 dtk per set.
  - Perisai Uap: maks 16 dtk; cincin uap tiap 2,6 dtk (r 128, dmg 10).
  - Tuas: ditahan 0,5 dtk dalam radius 0,9 petak.
  - Macet: 3,5 dtk, kerusakan ×1,5.
- **Uji:** `node uji/stabilisasi.cjs --edge --matriks` 112/112 lulus (5 uji Level 8 baru + Matriks Lv8 12/12 tamat tanpa wipe, 86–165 dtk; bot solo Normal 119 dtk, 4 bot 130 dtk). Screenshot Edge dicek: halaman, lorong jebakan, ruang penjagaan, lajur meriam, Gilas, Perisai Uap + tuas, pemberat, latar peta, Raja keluar dari bangkai. **Belum diuji di HP** (Lv6 dan Lv7 juga belum).

## Tahap 8 (bagian 4): Level 7 Puncak Salju · 18 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi`, baseline `339d8b1` · dikerjakan Claude Code atas perintah pemilik ("lanjut bikin
lv 7 aja"). Di-commit sebagai `ea11c28`.

- **Level 7 Puncak Salju** (`LEVEL[6]`, `PROGRES_TUGU[7]`), 48×44, perjalanan ke **utara** (mendaki, tugu kedua di Utara):
  1. Lereng bersalju.
  2. Danau es licin dengan bongkah es.
  3. Celah dua tebing dengan sisa tempat pengamatan (meja + sketsa, adegan catatan[7]).
  4. Longsoran, dengan bongkah es sebagai pelindung.
  5. Tugu dan Himawan di atas.
- `js/salju.js` (baru):
  - Petak `i` es licin: langkah meluncur (momentum), tetap meluncur sambil menyerang setelah seretan dilepas.
  - Petak `w` bongkah es: padat, menahan tembakan dan longsoran.
  - Longsoran di zona 3: lajur dari utara di bawah 1–2 pahlawan, bola salju menggelinding, terpotong bongkah es.
  - Salju turun (hiasan), lebih tebal saat Badai Salju.
- **Musuh baru:**
  - Serigala Salju: menerkam.
  - Manusia Salju: melempar bola salju.
  - Landak Es: duri es memancar ke 8 arah.
- **Bos Himawan, Beruang Es:**
  - Jurus: Hantaman Beku (area dekat + slow singkat), Tombak Es (lajur; 2 berkipas di bawah 50%), Bongkah Es (1 → 3 di posisi pemain).
  - Di 66% dan 33% HP: **Badai Salju**, yaitu kebal, tiga Kristal Badai muncul di arena, tim melambat dan sedikit terluka.
    Semua kristal pecah → badai reda.
  - Setelah kalah: dimurnikan, cahaya matahari di bulunya.
- **Pemilihan sasaran:** serangan otomatis pemain dan bot kini mendahulukan musuh yang tidak kebal (skor +2000). Tanpa ini bot
  terus memukul Himawan yang kebal. Berlaku juga untuk fase kebal bos lama; harness lama tetap lulus.
- **Adegan:** peta[7], catatan[7] (Lendi membeku lalu memungut sketsa, latar `retakan`), tugu[7], bangun[7], bos[7] (NASKAH
  "Sang peneliti yang hilang"), **singgah[7]** (persinggahan istana "Kristal dan sketsa", latar `kristal`).
- **Gambar dan suara:** potret Himawan, Himawan di peta dunia (setelah Lv7 tamat), latar `retakan`, 2 lagu (`salju` A lidia,
  `bosHimawan` F minor).
- Root galeri, CLAUDE.md root/game, dan RENCANA: "7 level".
- **Dialog usulan saya (mohon ditinjau, bukan dari NASKAH):**
  - peta[7]: petunjuk "Jalan ke puncak licin dan salju bisa longsor dari tebing. Berlindunglah di balik bongkah es."
  - catatan[7]: Lendi "Eh, ada kertas di sini. Gambarnya ada retakannya." dan Kirana "Aliran energi yang menyeberangi sebuah
    retakan… Simpan sketsa itu bersama kristalnya, Lendi." (NASKAH hanya menulis "Kirana menerima temuan itu").
  - tugu[7]: "Tugu kedua di Utara. Berdiri bersama, biarkan Tanda kalian bangkit." / Lendi "Ada yang bergerak di balik
    kabut putih itu… besar sekali!"
  - bangun[7]: petunjuk "Saat badai salju datang, ia tidak bisa dilukai. Hancurkan kristal badainya!"
  - singgah[7]: pembuka "Utara pulih! Tiga Penjaga sudah bebas. Ayo pulang ke istana." dan penutup "Jalur Timur sudah
    terbuka. Berangkatlah ke Benteng Goblin."
  - Baris lain sesuai NASKAH. Baris Lendi "Koreksi! Aku belum siap menghadapi dingin!" dipindah dari gameplay ke awal
    adegan tempat pengamatan (Lendi membeku di sana).
- **Parameter sementara (playtest):**
  - HP Himawan 1600. Musuh (HP): serigala 40, manusia salju 52, landak 58, kristal badai 60 (dikali pengali nyawa tim).
  - Es: sisa laju lama 6%/dtk saat diseret, 25%/dtk saat dilepas.
  - Longsoran: tiap 3,6 dtk, telegraf 1,5 dtk, lebar 54 px, dmg 10, dorong 240.
  - Hantaman Beku: slow 60% selama 1,6 dtk. Badai Salju: maks 14 dtk, slow 72%, luka 3 per dtk.
- **Uji:** `--edge --matriks` 106/106 lulus, termasuk 5 tes Level 7 dan Matriks Lv7 (12 kombinasi bot, semua tamat
  tanpa tim tumbang). Screenshot Edge lereng, danau es, longsoran, Badai Salju, adegan, dan peta sudah diperiksa.
  **Belum diuji di HP** (Lv6 juga belum).

## Tahap 8 (bagian 3): Level 6 Rawa Kunang · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi`, baseline `6a67bda` · dikerjakan Claude Code atas perintah pemilik ("lanjut lv6,
lalu commit dan push. masih di dev").

- **Level 6 Rawa Kunang** (`LEVEL[5]`, `PROGRES_TUGU[6]`), 48×42, perjalanan ke **utara** (tugu pertama di Utara):
  1. Rawa gelap.
  2. Lumpur, dengan jalur aman `:`.
  3. Akar hidup.
  4. Tugu dan Beringin Murung di atas.
- `js/rawa.js` (baru):
  - Petak `l` lumpur memberi slow lewat status Tahap 3 (imun slow menangkal).
  - Petak `f` sarang kunang-kunang menyala setelah didekati sebentar.
  - Kegelapan menutup tanah saja; cahaya dari pahlawan, tugu, kunang-kunang menyala, dan zona yang sudah beres.
  - Akar hidup di zona 3: lingkaran akar di bawah 1–2 pahlawan, kena = **root** (status pertama yang mengunci gerak).
  - Pondok penelitian rusak dengan meja `m` dan kristal kecil di dudukan logam.
- **Musuh baru:**
  - Katak Rawa: melompat, meludah lumpur.
  - Capung: terbang, menyambar.
  - Sulur Akar: diam, menjerat dengan akar (root).
- **Bos Beringin Murung:**
  - Jurus: Sabet Cabang (area dekat + dorong), Jerat Akar (1 → 3 lingkaran root), Hujan Biji (3 → 5 biji).
  - Di 66% dan 33% HP: **Padamkan Cahaya**, yaitu kebal, kunang-kunang arena padam, akar terus menjerat. Selesai lebih cepat bila
    ketiga sarang arena dinyalakan lagi. Bot menyalakannya (`botLentera`).
  - Setelah kalah: dimurnikan, kunang-kunang kembali.
- **Adegan:** peta[6], catatan[6] (pondok rawa: Lendi memungut kristal, `aksi: 'lendiKristal'`/`'lendiSimpan'`, latar `kristal`),
  tugu[6], bangun[6], bos[6] (Kirana: aliran energi sengaja diubah, latar `aliran`; pelaku tidak dibuka). Tanpa persinggahan.
- **Gambar dan suara:** potret Beringin, 2 latar adegan baru (hikayat.js), 2 lagu (`rawa` D dorian, `bosBeringin` D minor).
- Root galeri, CLAUDE.md root/game, dan RENCANA: "6 level".
- **Dialog usulan saya (mohon ditinjau, bukan dari NASKAH):**
  - peta[6]: "Lima tugu menyala. Tugu pertama di Utara ada di Rawa Kunang." / Lendi "Kunang? Seperti kunang-kunang yang
    berkedip-kedip itu?" / Kirana "Dulu rawa itu terang oleh kunang-kunang. Sekarang Kabut membuatnya gelap. Dekati
    kunang-kunang agar mereka menyala lagi, dan hati-hati dengan lumpurnya."
  - tugu[6]: "Tugu pertama di Utara. Berdiri bersama, biarkan Tanda kalian bangkit." / Lendi "Pohon besar itu gelap sekali.
    Kunang-kunangnya ke mana semua?"
  - bangun[6]: petunjuk "Saat ia memadamkan cahaya, ia tidak bisa dilukai. Nyalakan lagi kunang-kunang di sekitar kalian!"
  - catatan[6]: baris NASKAH, hanya dipecah agar aksi Lendi pas. bos[6]: baris NASKAH apa adanya.
- **Parameter sementara (playtest):**
  - HP Beringin 1500. Musuh (HP): katak 40, capung 22, sulur 64.
  - Lumpur: laju 62%, bertahan 0,25 dtk.
  - Kunang-kunang: didekati 1,4 petak selama 0,45 dtk.
  - Gelap: alfa 0,6 (0,8 saat padam), cahaya pahlawan 125 px, tugu 190 px.
  - Akar zona: tiap 3,4 dtk, telegraf 1,3 dtk, dmg 6, root 0,9 dtk. Jerat bos: root 1,0 dtk.
  - Padamkan Cahaya: maks 14 dtk, akar tiap 2,2 dtk.
- **Uji:**
  - 6 regresi baru "Level 6 · …":
    - peta ke utara dan seluruhnya terjangkau, jalur aman tanpa lumpur, slow lumpur satu entri, imun slow menangkal;
    - kunang-kunang menyala setelah didekati, tugu menyalakan sarang arena;
    - akar hanya di zona akar, root mengunci, imun root menangkal;
    - Padamkan Cahaya di 66%/33%: kebal, bot menyalakan sarang arena sebelum waktu habis, kalah → murni;
    - adegan: kristal dipungut & disimpan, latar kristal/aliran, kosakata, `L.kristal` gua.js tidak tertimpa;
    - bot solo dan 4 bot tamat Normal.
  - `--matriks` menambah "Matriks Lv6" (12 kombinasi, benih 3500 + 10·jumlah + kesulitan).
  - `--edge --matriks` (PowerShell): **100/100**. Matriks Lv6 12/12 tamat tanpa wipe (114–244 dtk); Lv4 dan Lv5 12/12; matriks
    asli 36/36 (tetap 1 wipe di Lv1 dan Lv2 Sulit 3 bot, tim tetap tamat).
  - Temuan saat uji, sudah diperbaiki: (1) sarang arena semula tersebar ±33 petak, bot solo tidak sempat menyalakan ketiganya
    dalam 14 dtk → dirapatkan di sekitar bos; (2) telegraf tepat di bawah badan membuat bot selalu menghindar ke kanan
    → kini ke arah tujuannya; (3) `L.kristal` rawa sempat menimpa daftar kristal gua.js → `L.kristalRawa`.
- Screenshot Edge sudah diperiksa: zona gelap dengan kunang-kunang, zona lumpur + lingkaran akar, arena bos (terang) dan fase
  padam (panah di atas sarang padam), latar kristal, latar aliran (Dulu/Sekarang), adegan peta[6].
- **Belum diuji di HP**: keterbacaan gelap di layar HP, rasa root, lagu baru.
- Pondok kristal berada tepat di samping lorong wajib antara gerbang 2 dan zona 3 (1–2 petak dari meja, pemicu 3,2 petak),
  jadi adegan kristal selalu terputar bila ada pemain manusia (tim bot saja melewatinya, seperti semua adegan).

## Tahap 8 (bagian 2): Level 5 Gurun Emas · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi`, baseline `164d965` · dikerjakan Claude Code atas perintah pemilik ("sudah dicek
di HP dan OK, lanjut").

- **Level 5 Gurun Emas** (`LEVEL[4]`, `PROGRES_TUGU[5]`), 76×17, perjalanan ke **barat**:
  1. Bukit pasir.
  2. Pasir isap, dengan jalur aman berliku dan badai.
  3. Reruntuhan berpilar, dengan badai.
  4. Tugu dan Senja di kiri.
- `js/gurun.js` (baru):
  - Petak `q` pasir isap memberi slow lewat status Tahap 3, jadi imunitas Zirah Emas dan Berkah Perisai ikut menangkal.
  - Petak `u` pilar reruntuhan.
  - Badai pasir berkala di zona 2–3: tanda → tiup, mendorong dan melukai kecil.
  - Petak teduh menyala biru muda saat badai.
  - Bot berlindung (`botBerlindung`).
  - Badai Senja memakai mesin yang sama.
- **Musuh baru:**
  - Burung Nasar: terbang, `tukik`.
  - Kalajengking: `sengatEkor`, jangkauan jauh.
  - Ular Pasir: zig-zag, `patukUlar`.
- **Bos Senja, Sfinks Pasir:**
  - Jurus: Cakar (area dekat), Pusaran Pasir (1 → 3 pusaran lambat di bawah 50%), Sengatan Panas (1 → 3 lingkaran di posisi pemain).
  - Di 66% dan 33% HP: **Badai Senja**, yaitu kebal, melayang, dan badai kuat menyapu arena dari satu sisi. Berlindung di balik pilar.
  - Setelah kalah: dimurnikan, cahaya emas.
- **Adegan:** peta[5], tugu[5], bangun[5] (teka-teki Senja dari NASKAH), bos[5] ("Nama sang peneliti": **Arka** pertama kali disebut, Lendi mengangkat catatan, `aksi: 'lendiCatatan'`, latar sketsa), dan **singgah[5]** (persinggahan istana "Catatan Arka").
- **Gambar dan suara:** potret Senja, gambar Senja di peta dunia, 2 lagu (`gurun` E frigia dominan, `bosSenja` A minor harmonik).
- Root galeri, CLAUDE.md root/game, dan RENCANA: "5 level".
- **Dialog usulan saya (mohon ditinjau, bukan dari NASKAH):**
  - peta[5]: "Empat tugu menyala! Tugu kedua di Barat ada di Gurun Emas. Di sana tinggal Senja, si Sfinks Pasir."
  - Sisipan "Pasir yang berputar itu pasir isap, langkah kalian akan melambat." sebelum baris NASKAH Kirana "Berlindunglah saat badai datang…".
  - tugu[5]: "Tugu kedua di Barat…" dan "Patung kucing besar di reruntuhan itu… barusan ekornya bergerak, kan?"
  - bangun[5]: petunjuk "Saat Senja memanggil badai, ia tidak bisa dilukai. Berlindunglah di balik pilar!"
  - bos[5]: Lendi "Ini! Catatan dari Gua Kristal. Aku yang membawanya!" (NASKAH hanya menulis aksinya).
  - singgah[5]: baris pembuka "Barat pulih! Ayo pulang ke istana. Catatan ini harus sampai ke tangan Ratu."
  - Kirana "memperbaiki **jaringan** tugu" di NASKAH menjadi "memperbaiki **semua** tugu", sama seperti Lv4.
  - Baris "lendir panggang" dari bagian gameplay NASKAH dipindah ke adegan peta.
  - Baris lain sesuai NASKAH. NASKAH belum diubah.
- **Parameter sementara (playtest):**
  - HP Senja 1350.
  - Pasir isap: laju 55%, bertahan 0,25 dtk.
  - Badai biasa: tenang 6,5 / tanda 1,8 / tiup 3,2 dtk; dorong 58; luka 4 per 0,7 dtk.
  - Badai Senja: tanda 1,9 / tiup 4,2 dtk; dorong 70; luka 6.
  - Musuh (HP): nasar 26, kalajengking 60, ular 36.
  - Bot berlindung dari badai biasa hanya bila HP < 60%.
- **Uji:**
  - 5 regresi baru "Level 5 · …":
    - peta ke barat dan seluruhnya terjangkau, jalur aman tanpa pasir isap, slow pasir satu entri, imun slow menangkal, pilar;
    - badai hanya di zona badai: yang terpapar terdorong dan terluka, yang di balik pilar aman;
    - Badai Senja di 66%/33%: kebal selama badai, bot berlindung, kalah → murni;
    - adegan: Arka hanya mulai bos[5], aksi Lendi, persinggahan;
    - bot solo dan 4 bot tamat Normal.
  - `--matriks` menambah "Matriks Lv5" (12 kombinasi, benih 3400 + 10·jumlah + kesulitan).
  - Simulasi scratchpad: 12/12 tamat tanpa wipe, 89–210 dtk (Lv4: 85–255). Saat Badai Senja, bot berada di tempat teduh 54–100% waktu.
  - `--edge --matriks` (PowerShell): **93/93**. Matriks asli 36/36 tamat (dengan pengali Sulit 4 pemain 1.7; 1 wipe di Lv1 dan Lv2 Sulit 3 bot, tim tetap tamat), Lv4 12/12, Lv5 12/12 tamat tanpa wipe (89–210 dtk).
- Screenshot Edge sudah diperiksa:
  - zona pasir isap saat badai (setelah kontras dipertegas: pasir isap cokelat tua, petak teduh biru);
  - arena bos dengan Badai Senja dan pusaran;
  - teka-teki Senja;
  - adegan Lendi dan catatan.
- **Uji HP:** pemilik sudah memainkan Lv5 di HP: OK.
- **Berikutnya** (perlu perintah pemilik): Level 6 Rawa Kunang (Utara 1).

## Masukan main Lv4 dari pemilik · 17 Desember 2026 (WIB)

- **Keputusan pemilik:** Lv1–4 tidak memakai slow/stun ke pemain. Mesin statusnya sudah siap sejak Tahap 3, tapi belum
  ada musuh yang memakainya. Kandidat yang diusulkan untuk Lv5+ (belum diputuskan): pasir isap (slow) di Lv5, lumpur dan
  akar (slow/root) di Lv6, es atau Himawan (stun singkat) di Lv7.
- Proyeksi Ratu tidak muncul di adegan catatan Lv4 karena semua baris Ratu memakai latar sketsa. `mulaiCerita` sekarang
  membuat proyeksi bila Ratu bicara di adegan dunia, termasuk lewat baris berlatar. Hanya `catatan[4]` yang berubah.
- Kartu upgrade yang jalurnya sudah penuh bertuliskan **MAX**, bukan "Lv4".
- Lag saat Cermin memanggil bayangan: bayangan digambar dengan `ctx.filter` grayscale, yang menyaring tiap panggilan
  gambar terpisah dan berat di Chrome Android. Sekarang diganti dengan mode `KELABU` di `gambar.js`, yaitu warna
  fill/stroke diubah ke abu-abu saat dipasang. Tampilan diperiksa lewat screenshot Edge. **Kelancaran di HP belum diuji.**
- Menu jeda punya tombol **Ulangi level (ganti peran)**. Alurnya sama dengan "Ganti peran" di layar akhir
  (`G.ulangLevel` → `mulaiPilih`), jadi build dipulihkan ke awal level. Ganti peran di tengah level tetap tidak ada.
- **Penyesuaian pemilik:** pengali nyawa musuh Sulit untuk 4 pemain diubah dari 1.8 menjadi **1.7**, karena di Sulit berempat
  HP yang terlalu tebal hanya membuat pertarungan lama, bukan menantang. Pengali kerusakan tim ikut turun menjadi 1.35.
  Tes A7 sudah disesuaikan. Matriks bot sudah dijalankan ulang dengan angka ini bersama Level 5 (lihat entri di atas).

## Tahap 8 (bagian 1): Level 4 Gua Kristal · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · dikerjakan Claude Code atas perintah pemilik ("lanjutkan buat level 4")

- **Peta** 72×17 ke **barat** (mulai kanan): 1 Mulut gua → 2 Lorong kristal → koridor (meja penelitian, pelat tekan, pintu
  kristal) → 3 Aula kristal → 4 Tugu + Cermin Kelabu (kiri). Gaya gua: lantai batu ungu, dinding batu, kristal tiga warna,
  gerbang zona berupa tumpukan batu-kristal. Jatah `PROGRES_TUGU[4]` (3 → 4).
- **Mekanik** (`js/gua.js` baru): kristal `c` memantulkan proyektil pemain dan musuh (maks 2×); pelat `o` sekali injak
  membuka pintu kristal `g` (bisa solo; bot tanpa manusia menuju pelat lewat `tujuanTim`; banner + panah petunjuk); meja
  `m` memutar adegan catatan di tengah level (Lendi memipih masuk celah, sketsa jaringan tugu tanpa nama penulis).
- **Musuh baru:** Kelelawar Gua (menukik), Kumbang Kristal (menyeruduk), Tunas Kristal (menembak serpih yang ikut memantul).
- **Bos Cermin Kelabu:** Gelombang Cermin (dekat, dorong), Sinar Cermin (lajur lurus; <50% dua lajur), Hujan Serpih (1→3
  sasaran). Di 70% dan 40% HP memanggil satu **bayangan kelabu per pahlawan** sesuai perannya (Ksatria tebas, Pemanah
  panah, Penyihir lingkaran api, Penyembuh memulihkan bayangan & sedikit cermin) dan kebal sampai bayangannya habis (maks
  7 dtk), pola cangkang Tirta. Kalah → cermin retak, bayangan buyar. Sosok berjubah kelabu muncul sekilas saat cermin bicara.
- **Adegan:** `peta[4]`, `catatan[4]` (baru), `tugu[4]`, `bangun[4]`, `bos[4]`; tokoh baru "Suara dari cermin". Lagu `gua`
  (lonceng kristal) dan `bosCermin`.
- **Dialog usulan saya (mohon ditinjau, bukan dari NASKAH):** peta[4] ketiga baris ("Sekarang ke Barat…", "Gua penuh
  kristal?…", "Kristal di sana memantulkan panah dan sihir…"); catatan "Ada kertas terselip di celah itu! Biar aku yang
  ambil." (supaya pemain tahu kenapa Lendi melompat); tugu[4] kedua baris ("Tugu pertama di Barat…", "Cermin besar di sana
  itu… kenapa bayanganku tidak ikut bergerak?"); bangun "Saat cermin memanggil bayangan, ia tidak bisa dilukai. Kalahkan
  bayangannya dulu!". Baris Kirana sesudah bos: "memulihkan **jaringan**" di NASKAH menjadi "memulihkan **semua tugu**"
  (kosakata §1.2). Baris lain sesuai NASKAH. NASKAH belum diubah.
- **Parameter sementara (playtest):** HP Cermin 1200, bayangan 50–70 HP × `KES().nyawa`, pantulan kristal 2, kebal
  bayangan maks 7 dtk, musuh gua (HP 22/56/44).
- **Uji:** 5 regresi baru "Level 4 · …" (peta & pelat/pintu & bot ke pelat; pantulan kristal & batas; adegan catatan sekali
  + tanpa manusia + kosakata; bayangan per pahlawan, kebal, retak, buyar, aksi Lendi; bot solo & 4 bot Normal tamat).
  `--matriks` menambah "Matriks Lv4" (12 kombinasi): sim awal 12/12 tamat **tanpa wipe**, 85–255 dtk. Screenshot Edge:
  koridor, aula, bos + 4 bayangan + dua sinar, sketsa catatan, Lendi ke celah, sosok di cermin, cermin retak.
  `--edge --matriks` (PowerShell): **86/86**, 36/36 asli tamat + 12/12 Lv4 tamat. Matriks asli kini punya 3 skenario dengan
  1 wipe (Lv1 sulit 3 & 4 bot, Lv2 sulit 3 bot); hasil yang sama persis (benih & detik) sudah muncul di `8aa5672` sebelum
  Level 4, jadi asalnya perubahan Jubah Daun/bidik otomatis yang matriksnya belum dijalankan ulang, bukan Level 4.
  **Belum diuji di HP.**
- Belum: persinggahan istana sesudah Lv5 (Tahap 8 berikutnya), pantulan avatar "tidak serempak" di permukaan cermin hanya
  lewat dialog (belum digambar), Lv5 Gurun Emas.

## Prolog bergambar, Gerbang menutup, Jubah Daun baru, dialog penyihir legendaris · 17 Desember 2026 (WIB)

- Ide pemilik. Prolog: siluet empat Penjaga Agung di empat penjuru yang diselimuti kabut, patung batu empat pahlawan di
  depan lengkung Gerbang, lalu patung itu tertutup kabut (`js/hikayat.js`). Teks narator baris berilustrasi turun ke bawah.
- Gerbang istana terbuka saat "Berhasil?! Gerbangnya terbuka!", menutup (pusaran mengecil, padam, bunyi) saat Kirana
  minta maaf soal mantranya; sesudah itu Gerbang di istana selalu tertutup.
- Pemanah Jubah Daun: +24 kecepatan (dulu +14), bonus tahan 8% dihapus, bidik otomatis musuh terdekat ke segala arah bila
  kerucut depan kosong. UPGRADE.md P-D1 diperbarui.
- Dialog diperjelas tanpa memperpanjang adegan (laporan pemilik: "penyihir tinggal" bisa dikira penyihir sembarang):
  Tirta "Tiga dari mereka pulang. Yang satu lagi, pahlawan penyihir… memilih tinggal.", Lendi di persinggahan "salah satu
  pahlawan, si penyihir, memilih tinggal di sini", Golem "penyihir kalian membakar alisku". NASKAH ikut diselaraskan.
- Uji: 2 tes baru (bidik otomatis + prolog/Gerbang/dialog). **Belum diuji di HP.**

## Tahap 6: Tanda Penjuru di punggung tangan · 17 Desember 2026 (WIB)

- File baru `js/tanda.js`: tangan kanan dilihat dari punggungnya (kanvas, satu warna kulit), simbol 9 slot luar
  (ATK atas, DEF kanan bawah, SKILL kiri bawah; segitiga/belah ketupat/lingkaran, Lv1→Lv3 searah jarum jam dan makin besar)
  + inti Warisan (bintang empat penjuru emas).
- Prolog: baris Kirana "tanda bercahaya di tangan kalian itu" kini memakai latar baru `tangan` (close-up satu tangan besar,
  Tanda berpendar, 10 slot redup, empat titik cahaya warna pemain mengitari). Keputusan pemilik: satu tangan bersama,
  satu warna kulit.
- POSE sesudah memilih upgrade: tangan muncul di kuadran pemain manusia yang mendapat upgrade. Slot lama tetap menyala,
  slot tujuan diisi cincin sebelum kilat, lalu slot PILIHAN berkilat saat wujud berganti (ide pemilik). Warisan: dua
  jalur prasyarat mengalir ke inti.
- Uji: `Tahap 6 · Tanda Penjuru…` di harness (keadaan slot, prolog sampai latar tangan, POSE hanya untuk manusia,
  render tanpa galat). Screenshot prolog dan POSE (sebelum/sesudah kilat) diperiksa.
- Arena Tester (laporan pemilik "di tester tidak ada pilih upgrade"): Uji Level dengan "Putar cerita" kini membuka satu
  pilihan upgrade di tugu (jatah = build panel + 1) lalu POSE dengan Tanda; P1 boleh klik/ketuk kartu. Tanpa centang
  tetap langsung ke bos.
- Revisi pemilik: tangan POSE lebih besar dan meluncur dari pojok ke arah tengah (berhenti di dalam kuadran, condong ke
  tengah), lalu kembali ke pojok. Layar pilih peran: simbol Tanda samar di belakang tokoh, slot build berjalan berwarna.
- Belum: tangan pada layar jeda/pohon upgrade, ikon per-upgrade di tiap slot (sekarang bentuk per jalur), warna lengan
  baju per peran (sekarang warna slot pemain). **Belum diuji di HP.**

## Tahap 7B (bagian 2): orientasi peta lokal · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · dikerjakan Claude Code

- Keputusan pemilik: level tidak harus searah dan boleh belok; level awal boleh mulai ke kanan agar mudah. Dicatat di `PETA_ARUNIKA.md` §3.1.
- Lv2 Hutan Gugur dibalik atas-bawah menjadi tangga **turun** (tepi hutan kiri atas → lorong angin turun → perkemahan → tugu & Raja Goblin kanan bawah), sesuai letaknya di selatan Lembah Bunga. Angin hanya mendatar, jadi mekaniknya tidak berubah. Lv1 (level belajar) dan Lv3 (sudah menyusuri pesisir selatan, laut di bawah) tidak diubah.
- Dua uji navigasi yang memakai koordinat tetap Lv2 dicerminkan. `--edge --matriks`: Lv2 12/12 tamat (1 wipe di Sulit 3 bot, tim tetap tamat); harness 73/73 setelah perbaikan koordinat. Android fisik belum.

## Tahap 7B (bagian 1): prolog dan dialog Lv1–3 mengikuti naskah, persinggahan istana sesudah Lv3 · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · dikerjakan Claude Code

- Prolog: hikayat (200 tahun lalu, Sang Pemudar, empat pahlawan) → **halaman istana** (Kirana hadir fisik, Gerbang bercahaya) → peta (rute istana → Lembah Bunga) → istana. Kirana menjelaskan bahwa di lapangan ia menemani lewat proyeksi.
- Dialog Lv1–3 diselaraskan dengan `NASKAH`: Lendi sahabat Golem yang ingin punya patung dan ikut sebagai pembawa barang (bukan "tersesat"), Golem menjaga *lembah*, tugu Lv2 menunjukkan bekas sabotase (tali, takik kapak, kapak goblin digambar di dunia; `LEVEL[1].sabotase`), Raja Goblin menyebut "utusan berjubah dari Sang Pemudar", Tirta menceritakan formasi empat penjuru, tiga pahlawan pulang dan Penyihir yang tinggal, serta perpindahan Penjaga lewat tugu. Kosakata §1.2 diterapkan (tanpa "Tugu Segel", "Seribu tahun").
- Persinggahan istana sesudah Lv3 (`CERITA.singgah[3]`): rute Pantai Karang → istana di peta, lalu ruang arsip (Kirana fisik, laporan Lendi). Perjalanan ke Lv4 kelak berangkat dari istana. Lendi kini membawa tas di potretnya.
- Baris yang **usulan saya** (bukan dari naskah, mohon ditinjau pemilik): prolog "Aku tidak bisa meninggalkan istana, tapi aku akan menemani kalian lewat proyeksi."; tugu Lv2 "Lihat tali dan bekas kapak di tugu ini…"; singgah "Selatan pulih! Ayo pulang ke istana dulu…", "Kalian kembali! Selatan sudah berwarna lagi…", "Tirta jalannya beginiii… pelaaan… sekaliii…"; Raja "Utusan *berjubah*"; Tirta "seluruh *tugu* telah pulih" (naskah: jaringan).
- Perbaikan laporan pemilik: P1 tidak bisa masuk jembatan saat hanya menyeret ke kanan → koreksi sudut `geserSudut` (dunia.js).
- Uji: 3 regresi baru (prolog & kosakata, persinggahan, jembatan). `--edge --matriks` (PowerShell): **76/76**, 36/36 tamat tanpa wipe. Screenshot Edge: halaman istana, ruang arsip, rute pulang ke istana, tugu Lv2 bersabotase. Android fisik belum.
- Belum: orientasi peta lokal Lv2–3 ke Selatan (bagian 2, perlu keputusan pemilik); ilustrasi tangan Tanda di prolog (Tahap 6).

## Revisi cerita kedua: ending Level 11 disederhanakan, aturan kosakata · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · dikerjakan Claude Code bersama pemilik · dokumen saja, kode tidak berubah

- Prinsip pemilik: *jangan bikin pemain bingung*. Menggantikan butir (3) dan (4) revisi sebelumnya: medan penyedot Tanda, pilar Hampa, fase "Buka jalan untuk Lendi" dan potongan adegan Kirana memanggil Penjaga dihapus.
- Alur baru: instruksi Kirana tidak menunjuk siapa pun (Lendi hanya menjaga kristal) → Arka pergi ke portal untuk mengejar keabadian lewat Hampa, bukan kabur → Arka kalah, kehilangan akal, ingin menghapus semua warna di seluruh negeri, semua pahlawan terpental → Lendi panik ("sepertinya dunia akan kiamat"), keempat Penjaga datang sebagai kejutan dan membelenggu Arka → Lendi memutuskan sendiri → gameplay "Tahan perhatian Arka" (tanpa bar HP, tanpa game over; Lendi maju selama Arka diserang, membeku bila Arka menoleh; Penjaga hanya menahan) → "Hei. Apa kamu melupakan sesuatu?" → penjelasan di Kepulangan (dialog pemilik). Arka menyuruh Lendi minggir di awal Lv11 sebagai penanaman.
- Aturan kosakata dialog (`CERITA.md` §1.2): tugu, segel, Tanda, Kabut, Gerbang, portal, kristal, alat, Hampa. Cameo Golem memeluk tugu Lembah Bunga di montase Lv10.
- `NASKAH`: baris Lv1 "Itu tugunya!", baris rawa Lv6, Lv10 (cameo, kalimat Arka, instruksi), seluruh akhir Lv11, catatan penyutradaraan. Dialog di kode (`data-cerita.js`: "Tugu Segel", "Seribu tahun") diselaraskan di Tahap 7B.

## Tahap 7A (bagian 1): peta Arunika untuk menu dan adegan perjalanan · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · dikerjakan Claude Code

- Keputusan pemilik: gaya ilustrasi cerah; lokasi Lv4–10 tampil berkabut dengan nama dan status Terkunci; menu dengan HP tegak meminta HP diputar mendatar.
- `js/peta.js` baru: geografi Arunika sesuai skema `PETA_ARUNIKA.md` §2.1 (pusat: Istana, Lembah Bunga, Benteng Kelabu terpisah di barat laut; Selatan Lv2–3, Barat Lv4–5, Utara Lv6–7, Timur Lv8–9 dengan Pulau Awan terapung). Bioma berwarna, landmark unik per lokasi, jaringan jalan, Kabut pada lokasi yang belum pulih, tugu menyala, miniatur Tirta setelah Lv3, kompas, indikator "Tugu menyala n/10" (penyebut selalu 10). Lv11 tidak digambar.
- Menu: daftar level diganti peta di kanvas + panel kanan (lokasi terpilih, status tamat per kesulitan, kesulitan, MULAI, audio, cara main). Ketuk marker atau ←/→. Lokasi terkunci boleh dilihat, MULAI nonaktif. Simpanan lama (`level`, `tamat`) tidak berubah.
- Adegan peta perjalanan (`CERITA.peta[n]`) memakai peta yang sama: progres perjalanan (bukan simpanan global), rombongan berjalan di jalan dari level sebelumnya dengan jejak emas. Cincin tugu lama (`PETA_SUDUT`) dihapus. `rutePeta` lewat istana untuk perjalanan antarpenjuru (persinggahan 7B).
- Satu baris dialog `CERITA.peta[2]` disesuaikan ("Gerbang sudah terisi sedikit" → "cahayanya sudah tampak di peta") karena indikator Gerbang diganti indikator tugu. Penulisan ulang dialog tetap di 7B.
- Uji: 2 regresi baru "Tahap 7A · …" (pilih terbuka/terkunci, status tamat, keyboard, tanpa Lv11, simpanan lama; progres perjalanan, rute lewat istana). `--edge --matriks` (PowerShell): **73/73**, 36/36 tamat tanpa wipe. Edge nyata: ketuk marker memilih level, marker terkunci menonaktifkan MULAI, MULAI → kontroler → adegan peta. Screenshot 900×420 dan 740×360 (menu), adegan dengan satu dan dua kotak dialog. Android fisik belum.
- Belum dikerjakan di 7A: animasi transisi ke/dari istana (bersama persinggahan 7B), keadaan sinematik Lv10 (fixture), Penjaga selain Tirta (levelnya belum ada), ambient tambahan.

## Revisi cerita: Raja Goblin, formasi empat penjuru, ending Level 11 · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · dikerjakan Claude Code bersama pemilik · dokumen saja, kode tidak berubah

- Keputusan pemilik dari diskusi cerita: (1) Raja Goblin mengira bekerja untuk Sang Pemudar, padahal yang selalu menemuinya "si penyihir berjubah" (Arka) yang mengaku utusan; (2) formasi empat penjuru adalah cara Sang Pemudar dikurung pada perang pertama, ditanam lewat Tirta (Lv3) dan Fajar (Lv9); (3) akhir Level 11 menjadi fase gameplay tanpa game over "Buka jalan untuk Lendi" (Arka terkunci formasi, pemain menghancurkan pilar Hampa di jalur Lendi), menggantikan adegan semua pahlawan tumbang; (4) perangkat Arka diselubungi medan penyedot Tanda yang menolak pemilik Tanda, sehingga hanya Lendi yang dapat memasang kristal.
- `CERITA.md` (catatan revisi, §3, §4.3, §4.6, Level 2/3/8/9/11, §7.2–7.3, §8.3–8.5, §9, §10) dan `NASKAH_GAME_EMPAT_PENJURU.md` (dialog Lv2, Lv3, Lv8, Lv9, ending Lv11, catatan penyutradaraan) diselaraskan. Implementasi Level 11 tetap di Tahap 9; penyelarasan dialog Lv1–3 dalam game di Tahap 7B.

## Gelembung Mana memantulkan proyektil · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · dikerjakan Claude Code

- Ide pemilik: Gelembung Mana (M-D2) memantulkan proyektil. Sim 4 bot (Lv1–3, Normal/Sulit, 3 benih) sebelum memutuskan jeda: ±90% pukulan yang mengenai Penyihir bot adalah proyektil; Gelembung menyerap 40–64% damage pada jeda 8 dan 34–73% pada jeda 6. Damage pantulan = damage proyektil (spora 8, tetes air 6), ±+1 dps dibanding serangan dasar ±15 dps. Keputusan pemilik: jeda **7 dtk** (`ATURAN_REGULER.gelembung.jeda`).
- `lukaiPemain`: saat Gelembung pecah oleh `kena.jenis === 'proyektil'`, `pantulkanKeMusuh` membalik proyektil (teks "Pantul!", bunyi `tink`, status proyektil tidak diterapkan). Pukulan dekat/area tetap hanya diserap. Selubung Bintang tidak memantulkan. Regresi baru "Gelembung Mana (M-D2) memantulkan proyektil…" (gagal tanpa perubahan); dua regresi lama disesuaikan ke 7 dtk.
- `--edge --matriks` (PowerShell): **71/71**, 36/36 tamat tanpa wipe. Android fisik belum.

## Jeda Selubung/Gelembung dipercepat, tabrakan antar-manusia lunak · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · Baseline `a07726f` · dikerjakan Claude Code

- Playtest pemilik: jeda Selubung Bintang 12 dtk terasa terlalu lama. Pemilik juga menyoroti bahwa Gelembung Mana (Lv2) kehilangan +20% HP Jubah Bintang yang dulu terbawa dari Lv1. Keputusan pemilik: `ATURAN_REGULER.selubung.jeda` 12 → **8**, `ATURAN_REGULER.gelembung.jeda` 8 → **6** (parameter playtest; kemudian 7 bersama pantulan, lihat entri di atas). Teks kartu, UPGRADE.md dan regresi Selubung/indikator ikut diperbarui.
- `entitas.js` `pisahkanBadan(dt)`: antar-pemain manusia, dorongan per frame dibatasi `DORONG_SESAMA` = 30 px/dtk (kecepatan jalan 92–108). Yang berjalan tetap maju dan menggeser temannya ke samping, sedangkan yang diam bertumpuk memisah perlahan. Pasangan manusia–bot dan bot–bot tidak berubah. Regresi baru "Sesama pemain manusia saling menyelinap…" (gagal pada kode lama).
- Mode developer (ketuk judul 5×) sudah dicoba pemilik di HP: OK.
- `--edge --matriks` (PowerShell): **70/70**, 36/36 tamat, **tanpa wipe**. Wipe Lv3 sulit 3 bot · benih 3232 yang muncul sejak Selubung kini hilang. Android fisik belum untuk jeda baru dan tabrakan lunak.

## Bot rekan tidak menghalangi pemain · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · Baseline `bbf7eae` · dikerjakan Claude Code

- Laporan pemilik: main bersama 3 bot, susah bergerak karena terhalang pemain lain. Sim (pemain bolak-balik 320 frame di antara 3 bot): frame melambat 21 (sendiri) → 62 (pemain P1) / 98 (pemain P2). Penyebab: `pisahkanBadan` membagi dorongan teman 50:50, dan titik ikut bot slot 0 = `[0,0]`, yaitu tepat di badan pemain bila manusianya di slot lain.
- `entitas.js` `pisahkanBadan`: pasangan manusia–bot, hanya bot yang didorong (manusia tak pernah tertahan/terbelok). `bot.js`: saat mengikuti manusia, titik ikut dihitung per urutan bot (`[-40,28]`, `[40,28]`, `[0,52]`, `[0,-52]`). Alur semua-bot tetap memakai titik lama. Setelahnya sim: frame melambat 21/320 (sama dengan main sendiri).
- Regresi baru "Bot rekan mengalah…" (gagal pada kode lama, lulus sekarang). `--edge --matriks` (PowerShell): **69/69**, 36/36 tamat (wipe 1 tetap di Lv3 sulit 3 bot · benih 3232). Android fisik belum.

## Adegan pembuka saat mulai dari level tengah · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · Baseline `e4d3643` · dikerjakan Claude Code

- Laporan pemilik: MULAI dari menu di Level 2 langsung ke layar pilih peran tanpa cerita, berbeda dengan LANJUT setelah Level 1. Penyebab: `mulaiPilih` hanya memutar `CERITA.prolog` untuk Level 1; adegan `CERITA.peta[n]` hanya dipicu tombol LANJUT.
- `main.js` `mulaiPilih`: bila `G.dariMenu`, Level 1 memutar prolog dan level lain memutar `CERITA.peta[level]`, sama dengan LANJUT. Regresi baru "Mulai dari menu…" (Level 1/2/3).
- Arena Tester sengaja melewati cerita (Uji Level langsung bertarung). Atas persetujuan pemilik ditambah centang **"Putar cerita pembuka"** (`#testerCerita`, hanya tampil untuk Uji Level, bawaan mati): `mulaiCeritaPembukaTester` memutar prolog (Level 1) atau `CERITA.peta[level]`, lalu kembali bertarung. Petunjuk kontrol tester disembunyikan selama adegan. Musik tetap mati di tester (perilaku lama). Regresi baru "Tester · Uji Level dengan Putar cerita…".
- `--edge --matriks` (PowerShell): **68/68**, 36/36 tamat (wipe 1 tetap di Lv3 sulit 3 bot · benih 3232). Dicek juga di Edge: alur klik MULAI → OK kontroler memutar prolog (Lv1) dan peta (Lv2); panel tester menampilkan adegan peta. Catatan: di Edge headless `requestAnimationFrame` hampir tidak berjalan, jadi kemajuan adegan diuji dengan memanggil `updateCerita` manual. Android fisik belum.

## Selubung Bintang menggantikan Jubah Bintang · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · Baseline `fa9a9e4` · dikerjakan Claude Code

- Playtest pemilik di Arena Tester (kepiting, Sulit, Defensif 0→1): Ksatria 15→13, Pemanah 22→20, Penyihir 22→22, Penyembuh 22→22. Jubah Bintang (+20% HP) tidak terasa sebagai "baju" dan manfaatnya tidak terlihat. Keputusan pemilik: M-D1 menjadi gelembung versi lemah.
- `data-upgrade.js`: M-D1 **Selubung Bintang** `fitur: 'selubung'`, `ATURAN_REGULER.selubung = { jeda: 12, serap: 0.5 }` (parameter playtest). Bonus `stat.hp` Jubah Bintang dihapus; bonus umum +15% HP per tingkat defensif tetap.
- `entitas.js`: Selubung dan Gelembung Mana memakai keadaan yang sama (`p.gelembung`, `p.gelembungT`), lewat `punyaGelembung`/`jedaGelembung`. Selubung hanya berlaku bila pemain punya fitur `selubung` tanpa `gelembung`: pukulan tetap diproses dengan damage dikali 0,5 dan ditandai tertahan (angka biru-kelabu + ikon perisai). `p.gelembung` tanpa fitur apa pun tetap berarti gelembung penuh (dipakai fixture lama).
- `gambar.js`: `gambarSelubungBintang` (garis putus-putus ungu muda bertepi gelap, empat bintang kecil berputar), riak `pecahMana` versi `kecil`, indikator cooldown ungu muda 12 dtk.
- Uji: regresi baru "Selubung Bintang (M-D1)…" (separuh damage dibanding Penyihir Lv0, jeda 12 dtk, Lv2 tetap menyerap penuh 8 dtk). `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks` dari PowerShell: **66/66** lulus, **36/36** skenario bot tamat; satu skenario kini mengalami 1 wipe (Lv3 sulit 3 bot · benih 3232 · 256 dtk), kemungkinan karena Penyihir bot Df1 tak lagi mendapat +20% HP. Screenshot Edge Lv1 vs Lv2 diperiksa. Android fisik belum.
- Catatan lingkungan: dari Git Bash, `msedge --dump-dom` keluar dengan status 0 tanpa keluaran, sehingga kedua smoke Edge gagal dengan "Edge belum menghasilkan keluaran". Dari PowerShell berjalan normal. Jalankan `--edge` dari PowerShell.
- **Tudung Bunga (H-D1), dicek atas permintaan pemilik, belum diubah:** jari-jari aura 100 → 135 (luas +82%). Sim 4 bot: porsi waktu teman berada di dalam aura saat Penyembuh diam naik 11–23 poin. Namun di Lv0 lingkaran aura hanya berupa denyut singkat yang hampir tak terlihat, sedangkan Lv1 menampilkan area hijau tetap; pemain melihat "aura muncul", bukan "aura meluas". Disetujui pemilik: `gambarCincinPemain` kini menggambar cincin putus-putus tipis berjari-jari aura untuk Penyembuh Lv0 yang diam (tidak saat stun), sehingga perluasan di Lv1 terlihat. Angka tidak berubah. Verifikasi ulang `--edge --matriks` (PowerShell): 66/66, 36/36 tamat, hasil wipe sama.

## Variasi jurus bos · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · Baseline `26aa0e6`

- Sebelumnya `updateMusuh` mengambil jurus pertama yang lolos. Pada jarak melee, syarat minimum Lempar Batu dan Terjang membuat Golem dan Raja Goblin cenderung mengulang Hantam dan Putar. Sapu mendahului jurus air Tirta. Syarat giliran Ombak dan Pancur juga bisa menahan pilihan ketika sasaran keluar dari jangkauan Pancur.
- Golem kini bisa melempar batu dari dekat. Raja Goblin bisa melakukan Terjang dari dekat dengan lintasan pendek. Ia memeriksa jalur untuk lebar badan dan mendarat di tepi posisi sasaran saat jurus dimulai. Pusat telegraf dan benturan ada di titik mendarat. Tirta bisa memilih Sapu, Ombak, atau Pancur jika posisi memenuhi syarat masing-masing. Ombak mulai dari tepi badan Tirta dan tetap dipotong oleh penghalang.
- `pilihSeranganMusuh` mendahulukan pilihan selain jurus terakhir jika ada. Di antara pilihan yang sah, jurus di luar tiga pilihan terakhir didahulukan. Bila hanya jurus jauh yang sama tersedia, bos mencoba mendekat hingga 1,2 detik setelah cooldown normal sebelum boleh mengulang. Nilai `JEDA_ULANG_SERANG_BOS` adalah parameter playtest. Cangkang Tirta tetap mengikuti fase HP tanpa mengubah riwayat jurus.
- Baseline lulus 62/62. Verifikasi akhir dengan `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks` lulus **65/65** dan **36/36** skenario bot pada benih asli, seluruhnya tanpa wipe. Uji mencakup variasi jarak dekat, pengulangan yang sah pada jarak jauh, jalur badan Terjang, fase Cangkang, dan filter Aksi bos di Edge.
- Untuk playtest, pilih satu bos sebagai lawan aktif di Arena Tester dan pilih filter **Aksi bos**. Coba melawan dari dekat selama beberapa jurus, lalu jaga jarak. Log mencatat jurus ketika ancang-ancang dimulai. Fixture 35 detik per bos memeriksa seluruh jurusnya muncul saat pemain tetap dekat dan tak ada pengulangan langsung. Pengujian awal menemukan badan Raja Goblin mendorong pemain sebelum dampak Terjang. Titik mendarat dipindahkan ke tepi badan sasaran, lalu fixture lulus. Uji Android fisik masih terbuka.

## Audit visual reguler dan perbaikan tangkisan · 17 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · Baseline `7d891a9`

Audit 36 upgrade memeriksa rupa saat diam dan tanda saat efek aktif. Rupa senjata dan pakaian tetap bertingkat per jalur. Tanda skill mengikuti area, waktu, atau sasaran yang dipakai simulasi.

| Peran dan jalur | Lv1 | Lv2 | Lv3 |
|---|---|---|---|
| Ksatria ofensif | Pedang Baja berbilah lebar dengan jejak biru | Tebasan balik berjejak ungu dan bergerak dari arah sebaliknya | Bilah emas dan petir bercabang 360° |
| Ksatria defensif | Helm, pelat bahu, dan zirah perak | Perisai berujung, diangkat saat diam. Kilatan dan bunyi tangkisan | Helm dan pelat emas serta kilatan saat kubah menahan benturan |
| Ksatria skill | Dua lengkung biru membentang pada Putaran Lebar | Lengkung hijau kebiruan dengan panah ke dalam selama tarikan | Pusaran terang berlapis dan tanda slow pada korban |
| Pemanah ofensif | Busur emas dan mata panah panjang | Ujung busur ganda dan dua panah berbulu ungu | Busur sian, panah berbatang kristal dan pecahan area |
| Pemanah defensif | Jubah berlapis daun | Jubah hijau mint dan dua jejak dash dari titik berangkat | Tudung rimbun dan daun mengitari sosok samar |
| Pemanah skill | Kipas pancaran emas dan bulu panah terang | Tiga lemparan melengkung dengan tanda mendarat dan picu | Area biru dengan panah jatuh dan kilat saat mendekati tanah |
| Penyihir ofensif | Api pada tongkat dan topi, bola serta cincin ledak lebih jelas | Tiga api kecil di perlengkapan dan tiga bola berjejak | Api sian dan lidah api biru pada tubuh korban selama burn |
| Penyihir defensif | Jubah berpotongan bintang | Gelembung sian, riak saat pecah, dan meter isi ulang | Jubah bertepi ungu, riak di asal dan tujuan, meter sendiri |
| Penyihir skill | Meteor batu besar berpijar, penanda tanah dan benturan | Kawah gelap berurat menyala dan lidah api | Tiga sasaran dengan satu sampai tiga bintang, meteor baru terlihat saat gilirannya jatuh |
| Penyembuh ofensif | Tongkat berbintang dan jejak pantulan emas | Sinar merah muda dengan jejak hijau menuju kawan | Ujung tongkat berbentuk tombak, proyektil emas tebal dan stun terlihat |
| Penyembuh defensif | Tudung berbunga kecil dan batas aura | Kerah daun, penanda keliling, dan riak saat aura meredam pukulan kawan | Bunga besar menutup tubuh lalu mekar saat bangkit |
| Penyembuh skill | Kelopak di tepi area dan di atas penerima | Selubung emas berbintang dan riak saat menerima atau menyerap benturan | Taman berbunga menetap dengan denyut pemulihan |

- Perisai Tangkis tetap memicu saat diam dan menghadap serangan. Tangkisan melee menampilkan “tangkis” dan bunyi logam saja sebagai umpan balik pukulan. Tidak ada angka damage mengambang, kilat sakit, atau impuls knockback dari pukulan yang ditangkis. HP yang terpotong tetap masuk log Tester. Pengali sementara 0,25 sebelum perisai dan zirah. Counter berbagi cooldown 5 detik dengan pantulan proyektil, sebelumnya 4 detik. Blok biasa memakai jalur pengurangan semula.
- Hantam Golem Lumut, Putar Raja Goblin, dan Sapu Tirta bisa ditangkis. Stun 1,25 detik pada musuh biasa dan 0,625 detik pada bos berkat resistansi 50%. Imunitas stun bos tetap berlaku. Tangkisan dan pengurangan damage tetap terjadi selama imunitas itu. Serangan jarak jauh dan bahaya area tetap memakai jenis benturan masing-masing.
- Baseline lulus 60/60. Verifikasi dengan `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks` lulus 62/62 dan 36/36 skenario bot pada benih asli, tanpa wipe. Edge juga memeriksa piksel panah tajam, riak pecah Gelembung Mana, serta efek yang sudah diuji sebelumnya. Pada uji awal, fixture cooldown masih mengharapkan satu meter dan fixture bos masih menyimpan aksi sebelumnya. Keduanya disesuaikan dengan lifecycle game. Satu proses Edge awal habis waktu, lalu pengulangan lulus.
- Empat lembar sementara di Edge menampilkan sembilan tingkat per peran memakai fungsi gambar game. Untuk mengulang playtest, pilih satu jalur dan tingkat di Arena Tester, arahkan karakter menghadap dummy, lalu bandingkan serangan dasar, pemicu defensif, atau skill dengan tingkat sebelumnya. Untuk parry bos, gunakan Ksatria Defensif Lv2 dan dummy aktif Golem, Raja Goblin, atau Tirta. Hadap bos dan diam dalam jangkauan melee sampai serangan dilepas. Coba lagi saat indikator masih mengisi untuk melihat blok biasa. Uji Android fisik masih terbuka.

## Tuning dan keterbacaan efek tempur · 16 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · Baseline `119c7b1` · Tindak lanjut playtest pemilik

- `entitas.js` dan `gambar.js` memberi efek tersendiri untuk refleksi, defleksi, parry melee, serta benturan yang ditahan Zirah Emas. Proyektil yang berubah arah membawa jejak sampai habis. Visual stun memakai bintang kuning lebih besar. Slow memakai bayangan ungu dan chevron turun agar mudah dibedakan dari penanda sasaran. Kedip memakai indikator cooldown pasif yang sama dengan Tangkis, dengan 10 detik.
- `SERANG.panah` memakai ritme 2 → 2 → 1 pada Ofensif Lv3. Panah kristal berbatang sian memicu satu pecahan area saat kontak pertama, sambil mempertahankan tembus Panah Tajam. `pecahKristal` mengenai setiap musuh sah di radius 110 dan menghormati penghalang horizontal serta batas progres. Pecahan memberi 45% damage panah dan slow selama 2,2 detik pada 42% laju normal.
- `lemparPerangkap` menjadwalkan tiga lemparan setelah kipas panah, masing-masing dengan sebaran dan waktu terbang sendiri. Stun atau tumbang membatalkan lemparan yang belum dilepas. Lemparan yang sudah lepas mengunci titik mendarat dan memeriksa tanah serta batas progres lagi saat ditanam. Perangkap bertahan 12 detik, radius 24, maksimum tiga per slot. Jebakan tertua diganti saat lemparan baru mendarat, dan setiap jebakan dipicu satu kali. Skip Wave membersihkan jebakan aktif serta lemparan tertunda.
- Parameter playtest ada di `ATURAN_REGULER`. Angin Puyuh dan Hujan Langit menurunkan laju menjadi 45% selama 0,65 dan 0,7 detik per aplikasi. Stun reguler naik menjadi 1,05 detik untuk Pedang Petir, 1,25 untuk counter melee, 1,4 untuk perangkap dan 1,3 untuk Meteor Raksasa. Tombak Cahaya memberi 1,05 detik per korban. Resistansi stun bos 50% dan jeda imun 1 detik tetap berlaku. Taman Berkah menampilkan hamparan bunga dan denyut pada setiap tik pemulihan.
- Baseline lulus 58/58. Verifikasi akhir `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks` lulus **60/60**, termasuk **36/36** benih bot asli tanpa wipe. Regresi mengukur perpindahan musuh pada 42% laju normal, batas tembok pecahan, timing dan cap jebakan, stun Tombak, serta indikator Kedip. Edge headless memeriksa piksel pecahan, Taman, parry, slow dan perangkap. Preview lokal menyajikan build terbaru.
- Playtest di Arena Tester. Pakai Goblin aktif untuk melihat perubahan gerak saat slow, Jamur Sembur untuk refleksi, dan Goblin yang sudah mendekat untuk parry. Untuk Zirah Emas, turunkan HP Ksatria kemudian beri dua pukulan dalam jendela 5 detik. Gunakan beberapa dummy berjajar untuk ritme kristal, lalu Hujan Perangkap dengan laju ¼× untuk melihat jeda lemparan. Uji Kedip melawan bos dengan telegraf dan Taman Berkah dengan kawan yang terluka. Perangkat Android fisik masih perlu diuji.

## Skip Wave di Arena Tester · 16 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · Baseline `b355ade`

- **Skip Wave** ada di toolbar tester. Di Arena dummy, tombol mengalahkan semua dummy yang ada dan mengosongkan arena. Gunakan **Terapkan & mulai ulang** untuk membuat ulang skenario. Catatan tempur merekam skip tanpa menambah angka damage P1.
- Untuk gelombang kampanye, pilih **Pengaturan arena → Skenario → Uji Level**, terapkan, lalu masuk zona yang ingin diuji. Skenario memakai gelombang, gerbang, tugu, dan sinematik level asli. Build P1 mengikuti panel dan kawan tambahan memakai bot. Auto-bangkit tester tetap aktif.
- `tester.js:skipWaveTester` melewati tepat satu gelombang, termasuk yang sedang menunggu kemunculan. Tombol mengakhiri monster dan bos lewat `kalahkanMusuh`, membersihkan proyektil, bahaya, perangkap, dan callback lama, lalu menyerahkan transisi kepada `updateAlur`. Pada bos, alur kemenangan dan pembukaan arena tetap berjalan melalui resolver normal. `selesaiLevel` mengakhiri sesi uji sebelum penulisan progres kampanye.
- Baseline lulus 55/55. Verifikasi `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks` lulus **58/58**, termasuk smoke Edge untuk tombol di kedua skenario dan **36/36** simulasi kampanye dengan benih asli. Regresi bos memakai Tirta yang kebal bersama anak kepiting, bahaya mandiri, dan proyektil. Status kemenangan dikunci dan simpanan lama identik setelah penutupan level uji.
- Playtest lokal. Coba Skip Wave dari Arena dummy, lalu pilih Uji Level 1 dan lewati kedua gelombang di zona setelah Lendir. Dekati Tugu dan uji tombol saat bos sudah aktif. Android fisik belum diuji.

## Arena Tester · 16 Desember 2026 (WIB)

Branch `empat-penjuru/stabilisasi-fondasi` · Baseline `780b9d1` · Permintaan pemilik untuk playtest build dan mekanik tempur

- Buka **Arena Tester** dari menu Empat Penjuru atau tambahkan `?tester=1` ke URL game. Skenario awal langsung memperlihatkan Ksatria Ofensif Lv2 melawan satu Goblin pasif. Di **Pengaturan arena**, pilih peran P1 dan tingkat reguler tiap jalur, 0–8 lawan dengan jenis per dummy, serta 0–3 kawan dengan pilihan peran. Lawan bisa pasif atau memakai AI asli. Kawan bisa pasif atau dikendalikan bot. **Terapkan & mulai ulang** mengembalikan posisi, HP, cooldown, status, timer, dan catatan ke awal.
- Lawan selalu punya minimal 1 HP dan setiap hit tetap tercatat. Pemanggilan anak buah dibatasi supaya jumlah lawan sesuai pengaturan. Tirta aktif tetap bisa masuk fase cangkang. P1 dan kawan bisa tumbang dan otomatis pulih penuh setelah 2, 4, 8, atau 12 detik simulasi. Bunga Kehidupan dan revive manual oleh pemain atau bot dapat menuntaskan revive lebih awal.
- Aksi uji bisa memicu pukulan, tumbang, heal, stun, dan slow. Toolbar menyediakan jeda, laju 1×/½×/¼×, isi cooldown skill dan pakai skill. Log mencatat waktu simulasi hingga dua desimal, sumber, sasaran, dan nilai efek. Buffer berisi 180 peristiwa terbaru dan panel menampilkan hingga 60 baris sesuai filter. Hit ke lawan dan damage tim tetap terukur saat dummy berada di 1 HP.
- `index.html` dan `tester.css` memuat panel arena. `tester.js` membuat peta tanpa zona kampanye, memakai build, bot, collision, status dan revive asli. `main.js:update` menjalankan simulasi tempur yang sama dan melewati alur zona, tugu dan akhir level di skenario Arena dummy. Hook `L.catatTempur` dipasang hanya untuk sesi tester. Menu tester membaca pengaturan efek suara dan tidak menulis progres kampanye. Kartu Warisan masih mengikuti status Tahap 5A, sehingga pengaturan tester menawarkan upgrade reguler yang bisa dimainkan.
- Baseline `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks` lulus 51/51 sebelum perubahan. Regresi tester mengukur dua hit Ksatria pada dummy ber-HP minimum, stun dan slow efektif, heal dan shield, auto-bangkit mengikuti jam simulasi, perilaku lawan aktif, serta jumlah dummy saat HP bos rendah.
- Verifikasi final dengan perintah yang sama lulus **55/55**, terdiri dari 47 regresi VM, 5 uji adapter tiruan, 2 smoke Edge desktop headless dan matriks kampanye **36/36** tanpa wipe. Smoke tester pada viewport sempit memeriksa konfigurasi, jeda, filter, skill, dan progres kampanye. Preview lokal juga memberi respons 200 untuk halaman, stylesheet dan skrip tester.
- Playtest cepat. Periksa catatan **Tebasan utama** dan **Ayunan balik** di skenario awal dengan laju ¼×. Untuk heal, pakai Penyembuh dan beri pukulan pada kawan sebelum memakai Berkah. Pilih Tirta aktif untuk membandingkan durasi stun setelah resistansi dan fase cangkang. Coba aksi **Tumbangkan** pada tim lalu jeda untuk memastikan hitungan auto-bangkit ikut berhenti. Android fisik belum diuji.
- Kelanjutan roadmap tetap tahap efek dan rupa unik Warisan Legenda. Gunakan Arena Tester untuk playtest kemampuan baru ketika efeknya sudah aktif di build.

## Tahap 5A · Fondasi build 9+1

16 Desember 2026 (WIB) · Branch `empat-penjuru/stabilisasi-fondasi` · HEAD `1df5bcc` dengan perubahan Tahap 4 yang sudah ada di working tree

| Bagian | Titik masuk dan perilaku |
| --- | --- |
| Definisi dan syarat | `js/data-upgrade.js` memuat 36 reguler dan 12 definisi kartu Warisan. `opsiUpgrade` dan `ambilUpgrade` dipakai pilihan manusia serta alokasi acak bot/slot kosong. Dua jalur Lv3 membuka Warisan pada kesempatan ketujuh atau sesudahnya. Jika ketiganya Lv3 sebelum memilih, ada tiga opsi. Batas satu Warisan dan sembilan reguler berlaku per slot. |
| Jatah kampanye | `js/data-level.js:PROGRES_TUGU` menetapkan total pra-level dan setelah ritual. Definisi level menunjuk metadata tersebut. Lv10 punya jatah 9→10 dan Lv11 10→10. `main.js` membuka fallback sebelum bos hanya di level yang mempunyai jatah ritual. `tugu.js` memakai batas yang sama dan membagikan satu pilihan per slot pada ritual pertama. |
| Pemilihan dan tampilan | `ui.js` menggunakan daftar opsi yang sama untuk sentuh, mouse, keyboard dan alur tombol HP. Ritual menerapkan pilihan bersama setelah konfirmasi. Pohon build, daftar jeda, HUD dan label POSE menampilkan Warisan yang dipilih. `sinema.js:POSE` membandingkan snapshot sebelum/sesudah per slot, sehingga Warisan muncul dengan nama dan ikon tanpa tingkat reguler. |
| Lifecycle | `G.upgrade` dan snapshot awal level menyimpan nilai build per slot. Ulang pos mempertahankan pilihan ritual. Main Lagi memulihkan snapshot pra-level. Slot kosong menerima jatah yang sama, lalu memakai build itu jika pengendali masuk di tengah level. `localStorage.empatpenjuru` tetap menyimpan preferensi dan catatan tamat. |

### Keputusan sementara

- `warisan` di build berjalan berisi salah satu kode pasangan `AD`, `AS`, `DS` atau `null`. Di fixture, ganti peran memetakan pasangan yang sama ke definisi peran baru dan menjaga total jatah. Ini menguji usulan di `UPGRADE.md` dengan penyimpanan sesi saja. Kebijakan lintas peran untuk rilis dan skema simpan permanen masih menunggu keputusan pemilik.
- Dua belas Warisan tersedia sebagai data, pilihan dan presentasi build. Efek pertarungan serta bentuk unik per Warisan menjadi pekerjaan berikutnya. Kampanye saat ini memainkan Lv1–3. Harness memakai salinan arena Lv1 dengan metadata Lv10/Lv11 untuk menguji alur pilihan dan retry tanpa membuka konten kampanye baru.

### Verifikasi dan kelanjutan

- Baseline Tahap 4 lulus 47/47 pada `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks`. Empat regresi Tahap 5A menambah cakupan syarat 9+1, ritual kesepuluh, sentuh dan keyboard, input tombol HP yang diwakili VM, reset, ganti peran, slot kosong, serta penghapusan bonus fallback Lv11.
- Uji lengkap pertama lulus 50/51. Smoke Edge menangkap referensi `butuhUpgrade` yang tertinggal di tombol SIAP. Layar pilih peran sekarang memakai validator yang sama dengan kartu, dengan regresi render di fixture Lv10. Uji ulang terfokus dengan `--edge` lulus 50/50 dan memilih Warisan AS dari tiga kartu, menghasilkan total 10, tanpa galat halaman.
- Uji final `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks` lulus **51/51**, mencakup 44 regresi VM, 5 adapter tiruan, satu smoke Edge dan matriks **36/36** benih asli. Semua skenario bot tamat tanpa wipe. Benih 3110 tamat 114,9 detik dan 3012 tamat 160,5 detik simulasi.
- Tahap berikutnya adalah efek dan penampilan 12 Warisan, per peran. Gunakan `p.lv.warisan` untuk memilih definisi pada build yang sudah sah, lalu pasang efek pada titik masuk di `SERANG`, `SKILL`, benturan dan revive yang relevan. Gunakan fixture build penuh untuk membuktikan perilaku, batas progres, keputusan bot, dan komposisi 1–4 tokoh. Catat parameter tuning dan hasil uji di sini.
- Playtest fisik masih terbuka. Di Lv2/Lv3, pilih kartu pra-level lewat sentuh dan HP, ubah satu peran, ulang pos setelah ritual, lalu pilih MAIN LAGI. Periksa jatah dan orientasi kartu dengan Android landscape serta dua HP di WiFi yang sama.

## Tahap 4 · Revisi upgrade reguler

16 Desember 2026 (WIB) · Basis kerja `1df5bcc`, fondasi gameplay `22dd40c` · Branch `empat-penjuru/stabilisasi-fondasi`

### Implementasi

| Peran | Perilaku aktif dan titik masuk |
| --- | --- |
| Ksatria | `SERANG.tebas` menjadwalkan ayunan balik ke korban awal. Pada serangan ketiga Pedang Petir mengganti susulan dengan tebasan 360° yang memberi stun per korban yang terjangkau. `pasangKuat` mengaktifkan counter Perisai Tangkis dan `lukaiPemain` tetap memberi mitigasi frontal saat counter cooldown. Zirah Emas mengaktifkan 5 detik imunitas damage, slow dan stun. Angin Puyuh memberi slow pada tiap tik yang sah. |
| Pemanah | `SERANG.panah` menghitung proyektil serangan dasar, termasuk setiap panah dalam Tembakan Ganda. Panah keempat pecah sekali, dan serpihannya memberi slow. `mulaiLangkahAngin` mencegah damage pemicu ketika ada input gerak dan ruang untuk melesat. Langkah dilacak per bagian dan berhenti di penghalang badan/batas progres. `SKILL.hujanPanah` mempertahankan kipas dan meluncurkan satu panah perangkap. Perangkap ditanam pada titik tujuan atau sebelum penghalang jika tanah sah, lalu melukai dan memberi stun pada satu musuh darat yang menyentuhnya. Hujan Langit menambah slow. |
| Penyihir | `SKILL.meteor` mengunci titik dekat, utama dan jauh pada garis bidik saat cast. `jatuhkanMeteor` menyimpan posisi, damage, jenis benturan dan flag kawah; titik di luar wilayah sah dilewati. Meteor Raksasa memberi stun saat jatuh, lalu kawah mengikuti jam dunia. |
| Penyembuh | `SKILL.berkah` memberi progres kepada pemain tumbang. `updateBangkit` memakai resolver yang sama untuk bantuan manual dan Bunga Kehidupan. Bunga membungkus pemain saat menunggu, mekar saat bangkit, lalu memulihkan teman hidup di wilayah sah. Shield Berkah membersihkan slow/stun pada saat diberikan dan menolaknya selama shield aktif. Taman mengurangi sisa slow tiap tik, termasuk saat HP penerima penuh. `BOT_SKILL.berkah` memperhitungkan radius sebenarnya, wilayah progres dan jarak penolong. |

Nama dan efek kartu menggunakan `UPGRADE` dan diperiksa untuk keempat peran. `gambar.js` menampilkan kesiapan Tangkis, Zirah dan Langkah Angin, penanda slow/stun, perangkap, serta gelombang Bunga. `main.js` membersihkan status, dash dan isi encounter pada retry. Jatah Bunga, cooldown, pengenal slot, serta build tiga tingkat tetap mengikuti kontrak Tahap 3.

### Keputusan sementara untuk playtest

- `ATURAN_REGULER` di `js/data-upgrade.js` mengumpulkan tuning yang dipakai. Zirah Emas memakai ambang baseline di bawah 35% HP, cooldown 30 detik dan pengaman fatal yang menyisakan 1 HP. Durasi 5 detik dan imunitas damage/slow/stun mengikuti D12. Ambang dan pengaman fatal masih perlu keputusan pemilik.
- Ayunan balik biasa memakai 55% damage ayunan utama setelah 0,12 detik. Petir memakai 90% dan stun 0,6 detik. Counter 4 detik dengan stun melee 0,8 detik. Bos menerima separuh durasi stun dan 1 detik imunitas setelahnya. Nilai slow, dash dan perangkap dirujuk langsung dari `ATURAN_REGULER`.
- Panah perangkap memakai jarak sampai 145 px, usia perangkap 7 detik dan batas 3 perangkap per slot. Perangkap menyimpan kredit objek pemain asal; penggantian slot menggunakan batas yang sama. Serangan yang sudah dilepas dan trap memakai jam dunia.
- Berkah menambah 35 poin persentase progres hingga 90% dan membiarkan progres yang sudah lebih tinggi. Bantuan dekat memakai HP bangkit baseline 50%. Bunga memakai HP bangkit baseline 60% dan memulihkan 24 HP bagi teman dalam radius aura. Shield Berkah dapat diberikan kepada teman hidup dengan HP penuh; target tumbang menerima progres bantuan. Taman memotong sisa slow 0,4 detik tiap denyut 0,5 detik.

### Verifikasi dan playtest

- Baseline awal `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks` mencatat 37 regresi, smoke Edge, dan 36/36 benih bot. Benih 3110 tamat 114,9 detik dan 3012 tamat 160,5 detik simulasi, keduanya tanpa wipe.
- Verifikasi final dengan perintah yang sama lulus **47/47**. Terdiri dari 40 regresi VM, 5 adapter tiruan, smoke Edge desktop headless dengan pemeriksaan piksel telegraf, ombak dan perangkap, serta matriks **36/36** benih bot asli. Semua skenario matriks tamat tanpa wipe. Benih 3110 tamat 114,9 detik dan 3012 tamat 160,5 detik simulasi.
- Regresi Tahap 4 mencakup kartu, ayunan dan status, counter, dash di empat penghalang, panah dan perangkap, titik dan urutan meteor, Berkah dan penyelesaian revive, shield serta Bunga/Taman. Fixture memakai input skill yang dikonsumsi `updatePemain`. Uji lokal pertama lulus 44/45 karena musuh di belakang pada fixture tebasan masih berada dalam radius pemilihan sasaran jarak dekat. Setelah penempatan korban diperbaiki, regresi lulus.
- Android fisik dan PeerJS antarperangkat masih perlu diuji. Di level yang sudah terbuka, periksa K-D2/D3 saat diserang dari depan, P-D2 di tepi karang atau area sempit, M-S3 di tepi kabut, serta dua Penyembuh dengan Berkah, Bunga dan bantuan manual. Uji keterbacaan penanda status di layar landscape dan pairing dua HP pada WiFi yang sama. Kontak badan proyektil reguler masih memakai posisi akhir langkah seperti di Tahap 3.

### Titik mulai Tahap 5

1. Baca aturan 9+1 di [UPGRADE.md](UPGRADE.md), batas kampanye di [RENCANA.md](RENCANA.md), kontrak tempur di [MEKANIK_TAHAP_3.md](MEKANIK_TAHAP_3.md), serta hasil verifikasi di atas.
2. Jalankan harness dengan `--edge --matriks` dari root repo. Telusuri alokasi `ui.js` dan `data-upgrade.js`, snapshot di `main.js`/ritual, serta perpindahan build ketika slot atau peran berubah. Konfirmasi representasi pasangan Warisan sebelum migrasi data.
3. Mulai dari eligibility, jatah, pilihan, snapshot/retry dan fixture build penuh. Sediakan metadata progres agar Lv10 menerima pilihan kesepuluh pada ritual dan Lv11 memakai total 10 sejak awal. Jaga kompatibilitas save lama. Tambahkan 12 Warisan per peran sesuai gate Tahap 5.

## Serah terima sebelum Tahap 4 · 16 Desember 2026 (WIB)

- Gunakan HEAD `empat-penjuru/stabilisasi-fondasi`. Rantai baseline mencakup audit `2027364`, A1–A6 `d74f3ae`, fondasi gameplay `3451d46`, dan Tahap 3 `22dd40c`. Commit serah terima berikutnya mengonsolidasikan dokumentasi.
- Keputusan Q1–Q5 dan kontrak yang sudah aktif tercatat di [MEKANIK_TAHAP_3.md](MEKANIK_TAHAP_3.md). Perilaku double-tap A8 tetap berlaku. Data live masih memakai versi upgrade reguler lama. Status baru dan profil counter telah tersedia untuk fixture.
- Paket Arunika dicocokkan dengan ZIP pemilik. Keempat Markdown dalam workspace sudah identik dengan paket sebelum konsolidasi roadmap. Gunakan [PETA_ARUNIKA.md](PETA_ARUNIKA.md), `CERITA.md` dan naskah terbaru untuk peta hidup, persinggahan istana Lv3/5/7/9 dan pemisahan Gerbang istana, Tugu Gerbang, segel dan portal. Tahap 7A menangani peta/menu/transisi dan 7B menyelaraskan prolog/Lv1–3. Persinggahan berikutnya serta ending mengikuti milestone level masing-masing.
- Bukti baseline Tahap 3 adalah 32 regresi VM, 5 adapter tiruan, satu smoke Edge desktop dan 36/36 skenario bot asli. Benih 3110 dan 3012 tamat dalam 114,9 dan 160,5 detik simulasi tanpa wipe. Finalisasi ini memeriksa dokumen dan Git tanpa menjalankan ulang uji gameplay.
- Risiko yang dibawa ke sesi berikutnya meliputi Android fisik dan PeerJS dua perangkat yang belum diverifikasi, collision badan proyektil pada akhir langkah, serta tuning status dan shield yang masih perlu playtest.

### Mulai Tahap 4 saat sesi dilanjutkan

1. Baca `AGENTS.md`, `UPGRADE.md`, `MEKANIK.md`, `MEKANIK_TAHAP_3.md` dan gerbang Tahap 4 di `RENCANA.md`. `PROMPT_CODEX.md` merekam tugas historis Tahap 2. Audit historis tersedia di [AUDIT_PROYEK.md](AUDIT_PROYEK.md) bila perlu menelusuri asal temuan.
2. Jalankan `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks` sebagai baseline sesi. Cocokkan 36 definisi reguler dengan `js/data-upgrade.js`, jalur benturan/status/revive di `js/entitas.js`, kartu upgrade, dan penggunaan skill bot. Implementasikan per peran dengan regresi per efek. Perubahan Berkah dasar menuju revive bertahap masuk Tahap 4 dan memakai resolver yang sudah ada.
3. Gunakan angka definitif dari desain. Tandai parameter uji dan angka terbuka. Warisan Legenda, Peri, 9+1, Tanda Penjuru, peta dan perluasan level mengikuti gate masing-masing. Pertahankan kompatibilitas save dan 36 benih asli.

## Tahap 3 · Fondasi gameplay

15 Desember 2026 (WIB) · Baseline `3451d46` · Branch `empat-penjuru/stabilisasi-fondasi`

| Urutan | Perubahan dan titik integrasi |
| --- | --- |
| 3.0 | `uji/stabilisasi.cjs` mereproduksi damage Ayun sebelum tick lepas, Bunga tertunda setelah Berkah, dan adjudikasi wipe/kemenangan. Fixture mencakup langkah 1/60, 1/30 dan 0,05 detik. |
| 3.1 | `js/entitas.js` `mulaiAksiMusuh`, `updateMusuh`, `buatBahaya` dan `updateBahaya` menyatukan kemajuan telegraf dengan fase aksi. `js/data-musuh.js` menentukan titik lepas Pancur dan titik transisi Tirta. `js/gambar.js` membaca kemajuan persiapan dari titik lepas yang sama. |
| 3.2 | `js/entitas.js` `beriStatus`, `beriImunitasStatus`, `tickStatus`, `updatePemain` dan `updateMusuh` memisahkan jam aksi, gerak dan dunia. Dorongan dan hanyut memakai `gerakPaksa` di `js/dunia.js` dan `updatePasang` di `js/rintangan.js`, termasuk saat aktor berstatus. Parameter profil status pada fixture belum menjadi balancing. |
| 3.3 | `js/dunia.js` `kontakPetak`, `batasTempurBebas` dan `seranganBebas` memisahkan tabrakan tembok dari batas progres. `js/entitas.js` menerapkan kebijakan per keluarga dan resolusi benturan berurutan. Fixture menguji refleksi dan defleksi secara terpisah. Klip ombak A9 tetap dipakai. |
| 3.4 | `bangkitkanPemain` dipakai oleh `updateBangkit`, `SKILL.berkah`, `updateAlur`, `ulangDariPos` dan `TANDA_BANGKIT` di `js/sinema.js`. Pemakaian Bunga disimpan per slot di memori level. Retry membersihkan encounter tanpa mengatur ulang build dan cooldown. Kemenangan bos menunggu ancaman lepas, lalu mengunci hasil. |
| 3.5 | `uji/stabilisasi.cjs` mempertahankan matriks dan benih baseline. `js/bot.js` `botHindari` mencari arah yang benar-benar keluar dari telegraf sebelum mencapai dinding. Cache BFS untuk navigasi tetap digunakan. |

Keputusan Q1–Q5 tercatat di [MEKANIK_TAHAP_3.md](MEKANIK_TAHAP_3.md). Profil status dan counter baru masih opt-in untuk fixture. Berkah lama, Zirah Emas lama, input double-tap, cerita, HUD dan format save tetap berlaku. Tahap ini berakhir sebelum revisi upgrade reguler, Warisan Legenda, 9+1, peta baru dan animasi Tanda Penjuru baru.

### Hasil verifikasi

`node empat-penjuru/uji/stabilisasi.cjs --edge --matriks`

| Bukti | Hasil |
| --- | --- |
| Regresi Node VM dengan DOM/Canvas tiruan | **32 lulus.** Mencakup mekanik Tahap 3, A1–A4, A7/A9, navigasi, serta roster dengan slot berlubang dan peran duplikat. Fixture A7 memakai penempatan di area gelombang yang sah agar tetap mengisolasi scaling dari aturan gerbang. |
| Adapter tiruan | **5 lulus.** Pemasangan HP, draf kontroler, simpanan lama dan pemulihan kegagalan muat pustaka. |
| Microsoft Edge desktop headless | **Lulus.** Alur kontroler sampai permainan, tanpa galat halaman. Sampel piksel telegraf/ombak aktif di dalam lajur dan kosong sesudah ujungnya. Ayun memberi damage saat pelepasan. |
| Simulasi bot berbenih | **36/36 tamat**, mencakup tiga level, tiga kesulitan dan 1–4 tokoh dengan benih asli. Benih 3110 tamat 114,9 detik dan 3012 tamat 160,5 detik simulasi, masing-masing tanpa wipe. Benih navigasi tambahan 3111, 3117 dan 3129 juga tamat. |

Matriks saat integrasi sempat gagal pada 3012, 3110 dan 3112. Pemeriksaan wilayah membetulkan pemisah kabut yang sebelumnya telah diasumsikan sebagai satu kolom. Sisa kegagalan 3012 terjadi saat bot berulang kali terjebak dalam Hantam Golem di sudut. Perbaikan penghindaran memakai jalur keluar dari seluruh area. Benih, batas 720 detik dan assertion tamat tidak diubah. Output matriks kini juga menampilkan posisi dan HP bila sebuah skenario mencapai batas waktu.

### Playtest pemilik dan risiko

1. Di Lembah Bunga, kalahkan jamur saat persiapan dan sesudah spora lepas. Saat melawan Golem, periksa batu yang sudah di udara, ancang-ancang di sudut, serta jeda sebelum kemenangan saat ancaman masih hidup.
2. Di Pantai Karang, bandingkan Pancur dengan lingkaran sapu, lalu lindungi diri di karang dan tugu saat ombak. Perhatikan ujung visual dan damage pada ombak tunggal dan kipas ganda. Coba retry saat terseret pasang, lalu cocokkan posisi pos dan cooldown skill.
3. Di Android landscape dengan dua HP pada WiFi yang sama, ulangi pairing dari jeda, batalkan draf, lalu coba konfirmasi pertukaran perangkat. Dengan build Bunga Kehidupan, bangkitkan slot tersebut sebelum Bunga selesai, coba lagi sesudah retry, lalu keluarkan dan masukkan slot yang sama. Android fisik dan PeerJS antarperangkat memerlukan verifikasi terpisah.
4. Refleksi, resistansi, imunitas status dan aplikasi slow/root baru tersedia pada fixture. Rasa permainan, angka final dan keterbacaan status di perangkat masih perlu divalidasi saat kemampuan terkait diaktifkan.
5. Sweep proyektil menguji petak sepanjang lintasan. Kontak badan lawan tetap diperiksa di posisi akhir langkah, sehingga proyektil yang sangat cepat dan korban kecil memerlukan kasus khusus jika kecepatan atau ukuran berubah pada tahap mendatang.

## Review teknis Tahap 2

15 Desember 2026 (WIB) · Baseline `3451d46` · Branch `empat-penjuru/stabilisasi-fondasi`

- Paket desain pemilik telah ditelaah, termasuk referensi Tanda Penjuru. Versi domain terbaru menjadi acuan. `RENCANA.md` sudah berubah sebelum review. Paket desain, referensi, dan `AUDIT_PROYEK.md` masih untracked saat review dimulai.
- [RENCANA_TEKNIS_TAHAP_3.md](RENCANA_TEKNIS_TAHAP_3.md) mencocokkan 48 definisi desain dengan 36 upgrade reguler runtime, mendokumentasikan selisih collision A10, progres 9+1, batas Lv11, dan titik integrasi POSE/HUD. Proposal mencakup waktu aksi/status, collision dan sumber damage, serta revive/lifecycle. Build spesial, revisi efek reguler, ilustrasi Tanda/HUD, serta kampanye tetap pada tahap yang ditentukan roadmap.
- Probe baca-saja menemukan Ayun Goblin dapat memberi damage satu frame sebelum `aksi.lepas`, Berkah instan menyisakan timer Bunga tertunda, dan wipe menang atas tie sebelum hasil bos dikunci. Alokasi jatah hipotetis 10 terhenti pada 9 reguler. Detail dan skenario regresi ada di rencana teknis.
- Verifikasi baseline `node empat-penjuru/uji/stabilisasi.cjs --edge --matriks` lulus 25/25. Cakupan terdiri dari 23 regresi Node/adapter, smoke Edge desktop dengan pemeriksaan Canvas, dan matriks 36/36 bot benih asli. Benih 3110 tamat 110,7 dtk dan 3012 226,8 dtk simulasi. Android fisik dan pairing antarperangkat belum diuji.
- Setelah persetujuan Tahap 3, playtest perlu memeriksa sinkronisasi damage/telegraf saat status, collision dekat gerbang/kabut, interaksi Bunga dan revive, serta roster/HP setelah retry dan jeda. Pertanyaan pemilik yang masih terbuka meliputi cue pelepasan Tirta, stack/imunitas status, cakupan A10, resolusi refleksi, dan kebijakan revive/retry/tie.
- Pengerjaan berhenti pada Tahap 2. Source, aset, konfigurasi, save dan desain pemilik tetap sebagaimana saat review dimulai. Tidak ada commit atau push. Mulai Tahap 3 setelah rencana dan keputusan terkait disetujui.


## Penyempurnaan fondasi gameplay

15 Desember 2026 (WIB) · Baseline `d74f3ae` · Branch `empat-penjuru/stabilisasi-fondasi`

| Cakupan | Implementasi |
| --- | --- |
| Navigasi bot | `botUpdate` di `js/bot.js` membedakan `pandangBebas` untuk garis tembak dari `jalanLurusBebas` di `js/dunia.js` untuk gerak badan. Saat mendekat, jalur diperiksa sampai posisi yang cukup dekat untuk menyerang. Air, pasir yang tergenang dan penghalang badan dapat memicu rute memutar. Penembak masih dapat berhenti dan menembak dari seberang air. `arahJalan` memakai cache BFS per bot seperti sebelumnya, dengan penyegaran sekitar 0,5 detik pemakaian atau saat petak sasaran berubah. `botHindari` mencoba langkah serong atau menyamping ketika arah menjauh bertabrakan dengan medan. |
| A7 · Scaling tim | `panggilGelombang` di `js/main.js` mengambil jumlah tokoh aktif saat musuh baru mulai lahir, termasuk pada gelombang bos dan ulang dari pos. Jumlah musuh, HP, damage, sarang, dan anak buah mengikuti skala gelombang itu. Selama gelombang berjalan, perubahan roster tidak menulis ulang HP, damage atau statistik musuh yang sudah ada. Musuh menyimpan pengali damage-nya di `buatMusuh`, diteruskan ke telegraf dan proyektil. Serangan yang masih meluncur saat gelombang berikutnya tiba memakai pengali asal. Manusia menjadi bot dengan jumlah tokoh tetap menghasilkan pengali yang sama. |
| A8 · Double-tap | Keputusan pemilik dicatat. Implementasi input yang sekarang dipertahankan. |
| A9 · Ombak Tirta | `panjangOmbak` di `js/data-musuh.js` memotong seluruh muka lajur pada kontak pertama dengan penghalang, termasuk penghalang yang hanya menyentuh tepinya. Batu karang, pohon/dinding, tugu, gerbang tertutup, kabut arena tertutup, dan tepi peta menghentikannya. Air dan pasir pasang dapat dilalui. Bila muka ombak langsung terhalang, lajur tidak terbentuk. `gambarBahaya`, `gambarOmbak` dan `dalamBahaya` memakai geometri yang sama. Buih diklip dalam lajur, dan damage berhenti di ujung rata. Sisi lajur masih mempertimbangkan irisan badan pemain. |
| A10 · Serangan dan tembok | Inventaris perilaku aktual dicatat di bawah sebagai bahan spesifikasi. Perubahan collision pada serangan dibatasi pada ombak Tirta di A9. |

### A10 · Inventaris collision saat ini

`padat` (`js/dunia.js`) menahan badan di pohon/dinding (`#`), air (`~`), tugu (`T`), karang (`r`), pasir saat pasang (`p`), gerbang dan kabut arena tertutup. `halangiTembak` menahan garis tembak dan proyektil pada pohon/dinding, karang, gerbang dan kabut tertutup, termasuk di luar peta. Air, pasir dan tugu dapat dilewati proyektil. Gerbang terbuka dan kabut arena yang terbuka dapat dilewati keduanya.

| Jenis serangan atau efek pemain | Perilaku terhadap penghalang | Rujukan `js/entitas.js` |
| --- | --- | --- |
| Tebasan Ksatria, Pedang Baja, Tebasan Beruntun, Pedang Petir | Target utama auto-attack harus lolos garis pandang. Sektor tebas, termasuk tebasan ke belakang, tidak memeriksa dinding per korban. Musuh lain yang berada di seberang dinding bisa ikut terkena. Petir susulan mengenai korban tebasan yang masih hidup tanpa pemeriksaan garis kedua. | `cariTarget`, `SERANG.tebas`, `tebasArah`. |
| Putaran Pedang dan Putaran Lebar, Pusaran Penarik, Angin Puyuh | Kedua putaran, pancingan, dan damage/tarikan berkala dari pusaran memakai jarak tanpa pemeriksaan dinding. Perpindahan badan akibat dorong atau tarik tetap memakai collision gerak. | `SKILL.putar`, `lukaiMusuh`, `updateMusuh`; `dunia.js` `gerakkan`. |
| Panah biasa, Panah Tajam, Tembakan Ganda, Panah Kristal | Panah dan serpihan berhenti saat pusat proyektil mencapai tile penghalang tembakan. Tembus berlaku antarentitas. Pemilihan tujuan serpihan memakai jarak, sehingga serpihan bisa mencoba menuju musuh di balik dinding. Jika tidak ada kandidat lain, tusukan susulan pada korban semula merupakan damage terjadwal tanpa pemeriksaan dinding baru. | `SERANG.panah`, `updatePeluru`, `pecahKristal`. |
| Hujan Panah, Hujan Lebat, Panah Pantul, Hujan Langit | Kipas panah dan panah yang membelok tetap mengikuti penghalang proyektil. Pencarian tujuan pantul memakai jarak. Tusukan ulang ke sasaran yang sama terjadi langsung lewat jadwal. Zona jatuhnya panah Hujan Langit melukai berkala melalui radius walau dinding berada di antara pusat zona dan korban. | `SKILL.hujanPanah`, `updatePeluru`, `pantulkan`. |
| Bola Api, Api Besar, Api Beruntun, Api Biru | Proyektil berhenti dan meledak saat mencapai penghalang, mengenai musuh atau habis umur. Radius ledakan tidak dioklusi dinding. Bakar yang sudah menempel pada musuh ditangani sebagai kerusakan berkala, tanpa garis tembak baru. | `SERANG.bolaApi`, `updatePeluru`, `ledakkan`, `updateMusuh`. |
| Meteor, Meteor Raksasa, Kawah Api, Meteor Beruntun | Pemilihan titik jatuh memakai jangkauan dan arah hadap tanpa garis pandang. Benturan meteor dan tik kawah memakai radius yang juga dapat mengenai musuh di balik dinding. Meteor susulan mengikuti sasaran atau lokasi yang dipilih tanpa collision peluncuran. | `SKILL.meteor`, `jatuhkanMeteor`, `ledakkan`. |
| Sinar Penyembuh, Sinar Terang, Sinar Kasih, Tombak Cahaya | Sinar, pantulan ke musuh/teman dan Tombak berhenti pada penghalang tembakan. Tombak menembus entitas. Pencarian kandidat pantulan berdasarkan jarak, termasuk teman yang akan dipulihkan. Tusukan ulang yang memakai jadwal tidak mengulangi pemeriksaan dinding. | `SERANG.sinar`, `pantulkan`, `updatePeluru`. |
| Aura Pulih, Aura Teduh, Berkah, Berkah Melimpah, Berkah Perisai, Taman Berkah, revive | Efek bantuan memakai jarak ke teman atau pusat zona, termasuk revive dekat, perlindungan Aura Teduh, dan perisai Berkah. Dinding tidak memotong radius bantuan. Gelembung Mana, Zirah Emas, Perisai Tangkis, Langkah Angin, Bunga Kehidupan dan Kamuflase bekerja pada diri pemain. Kedip tetap mengikuti batas progres A3. | `PASIF.auraPulih`, `SKILL.berkah`, `lukaiPemain`, `updateBangkit`, `kedipKeluar`. |

| Jenis serangan atau efek musuh | Perilaku terhadap penghalang | Rujukan |
| --- | --- | --- |
| Lendir `loncat`; Goblin `ayun`; kepiting `capit` dan `capitKecil` | Lingkaran dekat pelaku mengenai korban menurut radius tanpa pemeriksaan penghalang. Gerak dorongan atau lompatan badan mengikuti collision gerak; kepiting dapat bergerak melalui air. | `data-musuh.js` `SERANGAN_M`; `entitas.js` `updateBahaya`, `updateMusuh`; `dunia.js` `gerakkan`. |
| Tawon `sengat` dan Camar `tukik` | Awal aksi jarak jauh perlu garis pandang ke sasaran. Lingkaran memakai titik sasaran dan radius tanpa clip dinding. Badan penyerang terbang melalui air dan memakai penghalang tembakan untuk movement. | `data-musuh.js` `sengat`, `tukik`; `entitas.js` `updateMusuh`, `updateBahaya`. |
| Jamur `sembur` dan Kerang `semburAir` | Spora dan tiga tetes air mengikuti penghalang tembakan sepanjang lintasan titik pusat proyektil. Proyektil yang sudah terlepas dapat terus berjalan setelah penyerang kalah. | `data-musuh.js` `sembur`, `semburAir`; `entitas.js` `updatePeluru`. |
| Golem `hantam` dan `lempar` | Hantam memakai radius badan bos tanpa potongan dinding. Lempar memerlukan garis pandang untuk memulai aksi ke sasaran utama, lalu memunculkan batu jatuh pada posisi anggota tim yang dipilih, termasuk anggota lain di balik penghalang. Radius benturan tidak dipotong. Batu yang sudah jatuh tetap aktif sesudah bos kalah. | `data-musuh.js` `hantam`, `lempar`; `entitas.js` `updateMusuh`, `kalahkanMusuh`, `updateBahaya`. |
| Raja Goblin `putar` dan `terjang` | Putaran dan radius pendaratan memakai telegraf lingkaran tanpa clip. Terjang perlu garis pandang untuk memulai. Perpindahan visual/logika bos menguji `tabrak` pada langkah lompatan dengan radius diperkecil, sedangkan lingkaran yang sudah dipasang tetap di titik awal bidikan. | `data-musuh.js` `SERANGAN_M.putar`, `terjang`; `entitas.js` `dalamBahaya`. |
| Tirta `sapu`, `pancur`, `ombak` | Sapu dan pancur memakai radius tanpa clip dinding. Pancur memulai dari sasaran utama yang lolos garis pandang dan bisa menandai anggota lain di balik halangan. Ombak yang sudah disesuaikan A9 memakai lajur yang berhenti di penghalang. | `data-musuh.js` `sapu`, `pancur`, `ombak`, `panjangOmbak`; `entitas.js` `dalamBahaya`. |
| Pemanggilan bantuan Golem/Raja Goblin, sarang tawon, cangkang Tirta | Pemanggilan dan cangkang tidak menimbulkan damage langsung. Titik kemunculan bantuan bos diuji dengan `tabrak`; anak kepiting memakai aturan lintas air. Sarang memunculkan tawon dekat sarang tanpa tes tabrakan tambahan di titik lahir. | `data-musuh.js` `TIAP.golem`, `panggilBantuan`, `cangkang`; `rintangan.js` `TIAP.sarang`. |
| Kontak badan, angin, dan pasang | Kontak hanya memisahkan badan. Angin bisa ditahan petak padat di sisi datangnya angin dan memakai collision badan; pasang menyeret ke darat. Angin dan pasang tidak menimbulkan damage langsung. | `entitas.js` `pisahkanBadan`; `rintangan.js` `terlindung`, `updateAngin`, `hanyutkan`. |

Catatan untuk spesifikasi lanjutan. Garis auto-attack hanya menyaring sasaran awal. Ia tidak menetapkan apa yang terjadi saat ledakan, tebasan tambahan, pantulan, atau zona berkala mencapai korban lain. Pemeriksaan proyektil saat ini memakai posisi pusat per frame, sehingga lintasan pada frame yang panjang belum dijamin menyapu seluruh jalur di dekat sudut. Collision semua efek itu dicatat sebagai perilaku saat ini.

### Verifikasi tahap gameplay

- **Node dengan DOM/Canvas tiruan.** 18 uji regresi lulus. Kasus terarah tahap ini mencakup garis pandang dan jalur jalan, cache BFS, penembak di seberang air, langkah menghindar di dekat tembok, scaling 4→1/1→4, penggantian manusia ke bot, serta ombak dekat karang, di tepi lajur, dan diagonal.
- **Adapter tiruan.** Lima uji pengendali HP dan pemuatan pustaka dari tahap A1–A6 lulus.
- **Edge desktop headless.** Mode panel kontroler sampai main lulus tanpa error halaman. Pemeriksaan piksel Canvas mengonfirmasi telegraf dan buih terlihat di dalam lajur pendek, dengan piksel tepat di belakang ujung tetap transparan. Pairing fisik dan rasa permainan di Android masih perlu playtest.
- **Matriks.** Semua 36 skenario audit dengan benih asli mencapai layar akhir. Benih 3110 tamat dalam 110,7 detik simulasi. Pada Lv2 Mudah dengan satu bot, benih tambahan 3111, 3117 dan 3129 masing-masing tamat dalam 133,1, 114,0 dan 103,6 detik. Pada iterasi awal, benih 3012 (Lv1 Sulit satu bot) gagal karena Ksatria berulang kali mencoba menjauh ke dinding saat hantaman Golem. Setelah arah menyamping tersedia, benih yang sama tamat dalam 226,8 detik. Skenario terlama pada revisi ini adalah Lv2 Sulit empat bot, benih 3142, 560,0 detik dengan dua wipe. Waktu simulasi bot tidak mengukur kenyamanan pemain manusia.

### Playtest tahap gameplay

1. Di Hutan Gugur, bawa Ksatria bot dan Pemanah ke sisi danau. Lihat apakah Ksatria mengambil rute darat sementara Pemanah tetap bisa menembak saat jarak memungkinkan. Coba memancing Golem di dekat dinding untuk melihat arah menghindar bot.
2. Di tengah gelombang, ubah roster dari empat menjadi satu, lalu coba arah sebaliknya pada run lain. Bandingkan HP dan damage musuh yang sudah muncul dengan musuh pada gelombang berikutnya. Uji juga manusia menjadi bot dengan jumlah yang sama.
3. Di Pantai Karang, berlindung rapat di belakang karang atau tugu saat Tirta melepas ombak, lalu lakukan percobaan pembanding di lajur yang terbuka. Periksa ombak tunggal dan kipas ganda saat HP Tirta rendah, termasuk puncak animasi dan batas telegraf.

### Risiko yang tersisa

- BFS empat arah masih berbasis tile. Target di tengah air tanpa tetangga yang dapat dicapai dan sudut sempit bisa memerlukan perilaku tambahan. Pemeriksaan jalur langsung memakai langkah sampel radius badan, bukan sweep kontinu.
- Ombak menghentikan seluruh muka ketika tepi menyentuh penghalang. Lajur bisa habis sangat dini ketika Tirta berdiri dekat dinding atau tugu. Geometri ditetapkan saat ancang-ancang dan dipakai sampai dampak. Pengujian otomatis belum mengukur seberapa mudah pemain membaca lajur pendek saat main di ponsel.
- Inventaris A10 menyisakan perbedaan antarproyektil, area, dan efek susulan sebagai bahan spesifikasi baru. A8 tetap sesuai keputusan pemilik.

## Stabilisasi fondasi A1–A6

15 Desember 2026 (WIB) · Baseline audit `2027364` · Cakupan A1–A6

### Perubahan

| Temuan | Perubahan | Berkas dan fungsi |
| --- | --- | --- |
| A1 · Aksi musuh setelah kalah | Entitas yang kalah berhenti diproses sebelum aksi atau pemanggilan bantuan. Persiapan yang masih terikat pada pelaku dibatalkan. Proyektil yang sudah meluncur dan batu Golem yang sudah dirender jatuh tetap menyelesaikan lintasannya. Zona bos menunggu dampak batu yang masih aktif sebelum dinyatakan aman, sehingga tim yang tumbang karena batu masih bisa mengulang zona tersebut. | `js/entitas.js` `updateMusuh`, `kalahkanMusuh`; `js/data-musuh.js` `SERANGAN_M.lempar`; `js/main.js` `updateAlur`. |
| A2 · Posisi Lendi | Saat musuh tepat di pusat tim, Lendi memakai titik ikut normal di belakang rombongan. Posisi yang tidak valid diabaikan saat mencari target. Jika posisi Lendi rusak, ia dipulihkan ke dekat tim atau titik mulai, tanpa memakai koordinat rusak sebagai awal busur lompatan. | `js/sinema.js` `posisiLendiValid`, `updateLendi`, `lendiLoncat`. |
| A3 · Kedip dan batas progres | Tujuan harus tetap bebas bahaya dan tabrakan. Saat ada gerbang atau kabut tertutup, jalur langsung diperiksa terhadap batas progres. Tujuan juga harus berada di bagian peta yang terhubung, sehingga tembok di samping gerbang tidak menjadi jalan pintas. Rintangan biasa tetap dapat dilompati ketika kedua titik terhubung. Pencarian jarak petak memakai BFS yang juga dipakai bot, dengan aturan bot yang sama. | `js/entitas.js` `kedipKeluar`; `js/dunia.js` `penghalangProgres`, `garisBebas`, `petaJarak`; `js/bot.js` `arahJalan`. |
| A4 · Checkpoint dan gerak paksa | Penempatan ulang menghapus lintasan hanyut lama bersama momentum dorongan, sehingga frame pasang berikutnya tidak menimpa posisi pos. Siklus pasang dan aturan checkpoint yang lain tetap mengikuti gameplay yang ada. | `js/main.js` `taruhTim`, dipanggil oleh `ulangDariPos`. |
| A5 · Pembatalan perubahan kontroler | Pilihan kontroler dan mapping HP disiapkan sebagai draf. Hanya konfirmasi yang menerapkan kontroler, mapping, roster dan save. Kembali dari pairing membuka lagi draf untuk diedit. Kembali dari panel kontroler membuang draf. | `js/kontroler.js` `okKontroler`, `terapkanPilihanKontroler`, `kembaliKoneksi`, `kembaliKontroler`; jalur roster tetap melalui `js/main.js` `terapkanKontrolerTengah`. |
| A6 · Slot HP dan pemulihan pairing | ID lama mempertahankan slot saat tersambung kembali. Di layar pairing, HP terhubung mengisi slot kosong dahulu, kemudian menggantikan ID yang terputus jika diperlukan. Lanjut tanpa HP melepaskan mapping pada slot yang menjadi bot. Timer batal saat koneksi tidak lengkap dan semua slot diperiksa ulang saat timer selesai. Pemuatan pustaka yang gagal dapat diulang dengan Kembali lalu OK, termasuk bila sebagian pustaka sudah berhasil dimuat. | `js/kontroler.js` `isiSlotHP`, `hpDiSlot`, `bacaHP`, `aksiHP`, `segarkanKoneksi`, `selesaiKoneksi`, `lanjutTanpaHP`, `siapkanPad`, `muatSkrip`. |

Format `localStorage.empatpenjuru` tetap kompatibel. Uji memakai simpanan lama dengan daftar level tamat, level pilihan dan pengaturan suara. Pembatalan mempertahankan isi save, sedangkan konfirmasi hanya memperbarui pilihan kontroler. Tidak ada perubahan pada protokol bersama `pad/`. A7–A10 di luar tahap ini.

### Cara menjalankan pengujian dan hasil tahap A1–A6

Jalankan dari root repositori menggunakan Node.js. Pengujian regresi permanen ada di `uji/stabilisasi.cjs` agar bisa dijalankan ulang pada revisi berikutnya. Skrip diagnosis dan profil browser dibuat di luar repositori.

```powershell
node empat-penjuru/uji/stabilisasi.cjs
node empat-penjuru/uji/stabilisasi.cjs --edge
node empat-penjuru/uji/stabilisasi.cjs --matriks
```

Jika Edge terpasang di lokasi lain, set `EDGE_EXE` ke path `msedge.exe` sebelum menjalankan opsi `--edge`.

| Jenis bukti | Hasil |
| --- | --- |
| Regresi simulasi Node dengan DOM/Canvas tiruan | **8 lulus** untuk aksi musuh dan serangan independen, posisi Lendi, gerbang/kabut/Kedip, dan Ulangi dari pos saat karakter masih punya hanyut/dorongan. |
| Regresi dengan adapter HP dan muat skrip tiruan | **5 lulus** untuk pembatalan dan konfirmasi dari jeda, save lama, kegagalan timer, sambung ulang dan penggantian HP, Lanjut tanpa HP, serta retry saat dependensi terakhir gagal dimuat. |
| Browser nyata, Edge desktop headless | **Lulus.** Urutan panel kontroler → prolog → pilih peran → transisi → main ditampilkan dengan dua tokoh dan Path2D aktif. Tidak ada error JavaScript halaman pada smoke test. |
| Matriks bot berbenih, Node | **35/36 tamat** pada batas 720 detik simulasi. Lv1 12/12, Lv2 11/12, dan Lv3 12/12. Sebanyak 34 kasus tamat dalam 360 detik. Lv1 Sulit dengan tiga bot selesai dalam 374,9 detik. Perintah matriks keluar dengan status gagal karena satu kasus mencapai batas waktu. |
| Android fisik dan PeerJS antarperangkat | Belum diuji dalam tahap ini. Smoke Edge memakai alur lokal. Uji HP terarah memakai adapter dan timer tiruan. |

### Temuan matriks saat tahap A1–A6

Benih **3110**, Lv2 Hutan Gugur, Mudah, satu bot Ksatria, berhenti di Perkemahan Goblin pada gelombang kedua. Setelah 720 detik, bot berada di petak (35,7), goblin terakhir di (42,11) dengan 23 HP, dan garis pandang di antaranya melintasi air. `pandangBebas` bernilai benar, sehingga `botUpdate` mencoba mendekat langsung. `arahJalan` memberi arah memutar jika dipanggil.

Pada baseline, benih yang sama tamat dalam 136,2 detik. Menonaktifkan sementara hanya guard A1 di salinan proses uji mengembalikan hasil baseline. Guard tersebut mengubah jumlah pemanggilan angka acak dari entitas yang kalah, sehingga susunan gelombang kemudian berbeda dan memunculkan kondisi navigasi ini. Benih pemeriksaan tambahan 3111 dengan konfigurasi identik tamat dalam 144,8 detik. Navigasi tempur bot berada di luar A1–A6; skenario 3110 tetap ada dalam matriks agar kegagalannya terlihat.

### Playtest tahap A1–A6

1. **Lembah Bunga, bos dan penembak.** Kalahkan Golem saat batu sudah di udara dan kalahkan jamur setelah spora terlepas. Pastikan serangan yang terlepas masih bisa mengenai pemain, ancang-ancang yang dibatalkan hilang, serta Golem tidak memunculkan lendir baru setelah kalah.
2. **Hutan Gugur, Lendi dan danau.** Bermain dengan satu pemain dan satu bot. Berhenti dekat Lendi saat tawon mendekati pusat rombongan, lalu lewatkan lorong dan danau. Periksa kelancaran Lendi mengikuti tim dan kemungkinan bot bertahan terlalu lama mengejar musuh di seberang air. Benih 3110 dapat direproduksi tepat lewat matriks.
3. **Pantai Karang, Kedip dan checkpoint.** Pakai Penyihir Defensif Lv3 setelah upgrade Tugu. Coba memicu Kedip ketika telegraf Tirta mendesak pemain dekat batas kabut dan pastikan pemain tetap di arena. Dalam perjalanan menuju tugu, jeda saat tokoh mulai terseret pasang, pilih Ulangi dari pos terakhir, dan pastikan tokoh bertahan di pos. Gerbang terkunci sebelum ritual tercakup lewat fixture karena build Lv3 normal baru mendapat upgrade ketiga di Tugu.
4. **Dua HP fisik di WiFi yang sama.** Dari jeda, ubah susunan kontroler, OK, lalu kembali dua kali untuk membatalkan. Cocokkan jumlah tokoh, slot, dan roster dengan konfigurasi aktif sebelumnya. Ulangi pairing dan putuskan satu HP ketika layar menampilkan semua HP tersambung. Layar harus tetap menunggu. Sambungkan ulang HP yang sama, lalu coba HP pengganti ketika ID lama offline. Pastikan hanya perangkat yang memperoleh slot dapat menggerakkan tokohnya. Coba pula Lanjut tanpa HP.
5. **Muatan pustaka gagal.** Pada tab baru sebelum pernah memilih HP, putus akses internet ketika membuka pairing. Setelah layar melaporkan gagal memuat pustaka, pulihkan koneksi, pilih Kembali lalu OK. Pastikan kode ruang dan QR muncul tanpa memuat ulang halaman game.
