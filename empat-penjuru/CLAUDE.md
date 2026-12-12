# Empat Penjuru — catatan pengembangan

Petualangan fantasi cerah tampilan atas, co-op 1–4 pemain di **satu layar sentuh** (HP/tablet di meja,
tiap pemain duduk di satu sisi). Kontrol: **seret = jalan, diam = serang otomatis musuh di depan, ketuk 2× = skill**.
4 peran (Ksatria, Pemanah, Penyihir, Penyembuh). Slot kosong diisi bot. 2 level, 3 tingkat kesulitan,
upgrade sebelum bos.
Kode dibuat dari nol (bukan salinan Bara Kembar); yang diambil hanya polanya. Aturan proyek ada di `../CLAUDE.md`.

## Peta file (`js/`, script biasa tanpa modul; urutan muat di `index.html` penting)
- `inti.js`: matematika, kanvas (`W`,`H`,`DPR`), **`KURSI`** + `diKursi(k, fn)`, `WARNA_SLOT`, `teksTepi`.
- `data-peran.js`: `PERAN` (statistik + `serang` + `pasif` + `skill`), `URUT_PERAN`.
- `data-aturan.js`: `KESULITAN` + `KES()` + `siapM(sd)`, `UPGRADE` + `pasangKuat(p, daftar)`.
- `data-musuh.js`: `MUSUH`, serangan musuh `SERANGAN_M`, cara gerak `GERAK`, perilaku per frame `TIAP` (bos).
- `data-level.js`: `LEVEL` (peta ASCII + daftar zona & gelombang + `gaya` palet opsional). Legenda petak di komentar file.
- `suara.js`: `Snd.main(nama)`, semua bunyi sintetis.
- `dunia.js`: `muatLevel`, daftar isi dunia (`tim`, `musuh`, `peluru`, `bahaya`, `partikel`, `efek`, `teksApung`, `barang`),
  tabrakan petak (`tabrak`, `gerakkan`; musuh `terbang` melintasi air), `pandangBebas`, gerbang (`gerbangTutup`),
  gambar dasar peta (sekali per level, palet `GAYA_BAKU` ditimpa `LEVEL[i].gaya`).
- `entitas.js`: pemain (`updatePemain`, `cariTarget`, `SERANG`, `PASIF`, `SKILL`, `lukaiPemain`, `updateBangkit`),
  kejadian tertunda `jadwalkan`/`updateJadwal` (meteor),
  musuh (`updateMusuh`, `pilihSasaran`, `kalahkanMusuh`), `buatBahaya`/`updateBahaya`, proyektil, barang, efek.
- `bot.js`: `botUpdate` (hanya menulis `IN[slot]`), kapan memakai skill `BOT_SKILL[jenis]`, `botCekMacet`.
- `input.js`: `IN[0..3]` (`mx, my, skill`), joystick mengambang per kursi (`JOY`, `JARI`), ketuk 2× (`KETUK`,
  `MINTA_SKILL`), keyboard, `bacaInput`.
- `gambar.js`: `gambarDunia` (kamera `cam`), tokoh chibi `gambarPahlawan` + `GAMBAR_PERAN`, `GAMBAR_MUSUH`.
- `ui.js`: layar pilih peran di kanvas (`tataPanel`, `ketukPilih`, `gambarPilih`), layar upgrade (`bukaUpgrade`,
  `ketukUpgrade`, `gambarUpgrade`; panel memakai `tataPanel` yang sama), `gambarHUD` (strip kursi + lingkaran skill),
  `pasangBanner`.
- `main.js` (terakhir): `G`, alur zona/gelombang (`updateAlur`), kalah/menang, upgrade antar-level (`resetUpgrade`,
  `G.snapUpgrade`), kamera (`aturKamera`, `ikatTim`), loop `langkah`, menu HTML (`segarkanMenu`, `levelTerbuka`).

## Alur
`G.mode`: `menu` (HTML: jumlah pemain, level, kesulitan, bot) → `pilih` (tiap kursi memilih peran, semua SIAP) →
`main` ⇄ `jeda`, `main` → `upgrade` → `main` → `akhir` (ringkasan) → LANJUT ke `pilih` level berikutnya (boleh ganti
peran) / MAIN LAGI / ganti peran / menu. localStorage `empatpenjuru`: peran, jumlah pemain, level, kesulitan, `tamat`.

Level: peta dibagi **zona** berurutan. Pemain masuk kotak zona → zona aktif → gelombang musuh satu per satu →
zona beres → gerbang semak bernomor zona itu terbuka + panah kuning. Zona terakhir beres = menang.
Semua tumbang → seluruh tim bangkit penuh di **pos** (titik saat zona aktif) dan zona itu diulang.
Zona sebelum zona `bos: true` beres → layar upgrade (sekali per level, `L.sudahUpgradeBos`).

**Upgrade antar-level:** `G.upgrade[slot]` = daftar id, terbawa ke level berikutnya (per slot, bukan per peran, jadi
tetap berlaku walau ganti peran). `G.jumlahUpgrade` = berapa kali tim sudah memilih. Di awal level ke-N (indeks
`levelIdx`), bila `jumlahUpgrade < levelIdx`, tim memilih kekurangannya dulu: main langsung dari Level 2 = 1 upgrade di
awal. Menu awal → `resetUpgrade()`. MAIN LAGI / ganti peran → `mulaiLevel(true)` memulihkan `G.snapUpgrade` (keadaan
saat level dimulai) agar upgrade tidak menumpuk. Level terbuka = level 1 + satu setelah level yang pernah tamat
di kesulitan apa pun.

## Kursi & koordinat
- Pemain manusia ke-k = kursi k: 0 bawah, 1 atas, 2 kiri, 3 kanan. Slot bot selalu setelah manusia.
- Sentuhan dimiliki kursi aktif yang sisinya **terdekat** (`kursiTerdekat`, jarak dinormalkan per sumbu).
  Jari pertama di wilayah itu = joystick milik pemain itu; jari lain di wilayah yang sama diabaikan.
- Dunia digambar **tidak diputar** (satu kamera bersama). Arah seret = arah di layar, jadi benar dari sisi mana pun.
- Semua teks milik pemain (panel pilih, strip HUD, banner) digambar di `diKursi(k, …)` agar terbaca dari kursinya.
  Banner digambar sekali per kursi aktif.

## Keputusan desain
- **"Di depan" = kerucut arah hadap** (`serang.kerucut`). Arah hadap = arah seret terakhir. Saat menyerang, badan
  mengunci ke sasaran. Musuh yang menempel badan selalu bisa diserang. Segitiga berwarna di kaki = arah depan.
- **Semua serangan musuh pakai telegraf** lingkaran merah (`buatBahaya`), tanpa kerusakan sentuh badan. Musuh yang
  kalah saat ancang-ancang membatalkan lingkarannya. Ini yang menjaga game "tidak terlalu susah".
- **Ketuk 2× = skill:** ketukan = sentuhan < `KETUK_MAKS` ms dan bergeser < `KETUK_GESER` px; dua ketukan dalam
  `KETUK_JEDA` ms di wilayah kursi yang sama. Jari kedua di wilayah yang sudah punya joystick tidak menggerakkan
  tapi ketukannya dihitung, jadi skill bisa dipakai sambil menyeret. Saat waktu tunggu belum habis muncul teks
  "skill N dtk". Bintang kuning di samping kepala + lingkaran "2×" kuning di strip kursi = siap.
- **Kesulitan hanya berupa pengali** (`KESULITAN`), bukan cabang kode. Lama telegraf musuh selalu dibaca lewat
  `siapM(sd)`; kerusakan ke pemain dikali di `lukaiPemain`. "Mudah" = nilai versi pertama (permintaan pemilik).
- Upgrade berupa pengali `p.kuat = { dmg, hp, skill }`; kode serangan/skill wajib mengalikan `p.kuat.dmg`
  (skill juga `p.kuat.skill`). Bot memilih upgrade acak.
- **Aura pulih Penyembuh hanya saat diam** (`pasif.saatDiam`), waktunya juga berhenti berhitung selama bergerak
  (permintaan pemilik 13-12-2026: penyembuh tidak memulihkan sambil jalan). Skill Berkah tetap bisa sambil jalan.
- Bangkitkan teman = berdiri di dekatnya (`WAKTU_BANGKIT`), Penyembuh lebih cepat (`PERAN.bangkit`).
  Zona beres → yang tumbang ikut bangkit.
- Musuh dikali ukuran tim (`pengaliJumlah`, `pengaliNyawa`, tim 4 = nilai dasar). Bos tidak dikali jumlahnya.
- Kamera membingkai seluruh tim (termasuk yang tumbang) dalam batas zoom. `ikatTim` mencegah tim melebar melampaui
  bingkai zoom terjauh, jadi tidak ada pemain yang keluar layar.
- Tema cerah: monster kalah jadi konfeti, bukan mati.

## Menambah konten
- **Peran:** entri di `PERAN` + aksesori di `GAMBAR_PERAN`. Serangan/pasif/skill jenis baru → `SERANG`/`PASIF`/
  `SKILL` + aturan bot di `BOT_SKILL`. Bot otomatis menyerang (jarak ideal diambil dari `serang.jarak`).
- **Upgrade:** entri di `UPGRADE` (`terapkan(p)` mengubah `p.kuat`); layar upgrade otomatis menampilkan semua.
- **Musuh:** entri di `MUSUH` + `GAMBAR_MUSUH`; serangan baru di `SERANGAN_M` (`mulai` memasang telegraf, `lepas`
  saat ancang-ancang habis, `tiap` selama serangan, mis. lompatan Raja Goblin); cara gerak baru di `GERAK`.
  Bos memanggil anak buah lewat `panggilBantuan` di `TIAP`.
- **Level:** objek baru di `LEVEL` (peta 14 kolom cocok untuk HP tegak) dengan `gaya` bila ingin palet lain.
  Gerbang angka k menutup jalan keluar zona ke-k. Zona terakhir `bos: true`. Menu & tombol LANJUT otomatis
  mengikuti panjang `LEVEL`. Cek peta dengan flood fill dari `S` (semua petak non-pohon/air terjangkau).
- **Kontroler lain** (mis. HP sebagai stik lewat `../pad/`): cukup isi `IN[i].mx/my`. Logika tidak membaca sentuhan.

## Resep uji
- **Headless Node:** muat file sesuai urutan `<script src>` ke satu `vm` context, palsukan `document`
  (`getElementById`/`createElement` → elemen palsu, `getContext` → Proxy no-op dengan `measureText`),
  `innerWidth/innerHeight`, `localStorage`, `performance.now`. Lalu `G.manusia=0; G.pakaiBot=true;
  G.peranManusia=[]; mulaiLevel()` dan panggil `update(1/60)` ribuan kali: 4 bot memainkan level sampai
  `G.mode==='akhir'`. Atur juga `G.levelIdx`, `G.kesulitan`, `resetUpgrade()` sebelum `mulaiLevel()`. Dengan
  `G.manusia=0` layar upgrade dipilih bot langsung; dengan manusia, sim tertahan di `G.mode==='upgrade'`.
  Uji sentuhan: tangkap handler `addEventListener` kanvas lalu kirim event pointer palsu (sertakan `type`, dipakai
  deteksi ketuk). Bot menghindar terlalu sempurna; untuk menilai kesulitan, matikan penghindaran (kosongkan `bahaya`
  sementara selama `botUpdate`).
- **Screenshot:** salin `index.html` ke scratchpad, ganti `src` jadi absolut + `?v=<waktu>`, sisipkan skrip
  (mis. `G.manusia=4; mulaiPilih();`), lalu Edge headless 500×900.

## Riwayat uji HP
- 13-12-2026: versi pertama (1 level) dites pemilik, "bagus".
- Belum diuji di HP: ketuk 2× / skill, layar upgrade, Level 2, kesulitan Normal & Sulit.
