# Empat Penjuru — catatan pengembangan

Petualangan fantasi cerah tampilan atas, co-op 1–4 pemain di **satu layar sentuh** (HP/tablet di meja,
tiap pemain duduk di satu sisi). Kontrol: **seret = jalan, diam = serang otomatis musuh di depan**.
4 peran (Ksatria, Pemanah, Penyihir, Penyembuh). Slot kosong diisi bot. Saat ini baru 1 level.
Kode dibuat dari nol (bukan salinan Bara Kembar); yang diambil hanya polanya. Aturan proyek ada di `../CLAUDE.md`.

## Peta file (`js/`, script biasa tanpa modul; urutan muat di `index.html` penting)
- `inti.js`: matematika, kanvas (`W`,`H`,`DPR`), **`KURSI`** + `diKursi(k, fn)`, `WARNA_SLOT`, `teksTepi`.
- `data-peran.js`: `PERAN` (statistik + `serang` + `pasif`), `URUT_PERAN`.
- `data-musuh.js`: `MUSUH`, serangan musuh `SERANGAN_M`, cara gerak `GERAK`, perilaku per frame `TIAP` (bos).
- `data-level.js`: `LEVEL` (peta ASCII + daftar zona & gelombang). Legenda petak ada di komentar file.
- `suara.js`: `Snd.main(nama)`, semua bunyi sintetis.
- `dunia.js`: `muatLevel`, daftar isi dunia (`tim`, `musuh`, `peluru`, `bahaya`, `partikel`, `efek`, `teksApung`, `barang`),
  tabrakan petak (`tabrak`, `gerakkan`), `pandangBebas`, gerbang (`gerbangTutup`), gambar dasar peta (sekali per level).
- `entitas.js`: pemain (`updatePemain`, `cariTarget`, `SERANG`, `PASIF`, `lukaiPemain`, `updateBangkit`),
  musuh (`updateMusuh`, `pilihSasaran`, `kalahkanMusuh`), `buatBahaya`/`updateBahaya`, proyektil, barang, efek.
- `bot.js`: `botUpdate` (hanya menulis `IN[slot]`), `botCekMacet`.
- `input.js`: `IN[0..3]`, joystick mengambang per kursi (`JOY`, `JARI`), keyboard, `bacaInput`.
- `gambar.js`: `gambarDunia` (kamera `cam`), tokoh chibi `gambarPahlawan` + `GAMBAR_PERAN`, `GAMBAR_MUSUH`.
- `ui.js`: layar pilih peran di kanvas (`tataPanel`, `ketukPilih`, `gambarPilih`), `gambarHUD`, `pasangBanner`.
- `main.js` (terakhir): `G`, alur zona/gelombang (`updateAlur`), kalah/menang, kamera (`aturKamera`, `ikatTim`),
  loop `langkah`, menu HTML (`#menu`, `#jeda`, `#akhir`).

## Alur
`G.mode`: `menu` (HTML: jumlah pemain + bot) → `pilih` (tiap kursi memilih peran di panelnya, semua SIAP) →
`main` ⇄ `jeda` → `akhir` (ringkasan per pemain). Peran & jumlah pemain diingat di localStorage `empatpenjuru`.

Level: peta dibagi **zona** berurutan. Pemain masuk kotak zona → zona aktif → gelombang musuh satu per satu →
zona beres → gerbang semak bernomor zona itu terbuka + panah kuning. Zona terakhir beres = menang.
Semua tumbang → seluruh tim bangkit penuh di **pos** (titik saat zona aktif) dan zona itu diulang.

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
- Bangkitkan teman = berdiri di dekatnya (`WAKTU_BANGKIT`), Penyembuh lebih cepat (`PERAN.bangkit`).
  Zona beres → yang tumbang ikut bangkit.
- Musuh dikali ukuran tim (`pengaliJumlah`, `pengaliNyawa`, tim 4 = nilai dasar). Bos tidak dikali jumlahnya.
- Kamera membingkai seluruh tim (termasuk yang tumbang) dalam batas zoom. `ikatTim` mencegah tim melebar melampaui
  bingkai zoom terjauh, jadi tidak ada pemain yang keluar layar.
- Tema cerah: monster kalah jadi konfeti, bukan mati.

## Menambah konten
- **Peran:** entri di `PERAN` + aksesori di `GAMBAR_PERAN`. Serangan/pasif jenis baru → `SERANG`/`PASIF`.
  Bot otomatis memakainya (jarak ideal diambil dari `serang.jarak`).
- **Musuh:** entri di `MUSUH` + `GAMBAR_MUSUH`; serangan baru di `SERANGAN_M` (`mulai` memasang telegraf, `lepas`
  saat ancang-ancang habis); cara gerak baru di `GERAK`.
- **Level:** objek baru di `LEVEL` (peta 14 kolom cocok untuk HP tegak). Gerbang angka k menutup jalan keluar
  zona ke-k. Sekarang game selalu memakai `G.levelIdx = 0`; belum ada pemilih level atau lanjut ke level berikutnya.
- **Kontroler lain** (mis. HP sebagai stik lewat `../pad/`): cukup isi `IN[i].mx/my`. Logika tidak membaca sentuhan.

## Resep uji
- **Headless Node:** muat file sesuai urutan `<script src>` ke satu `vm` context, palsukan `document`
  (`getElementById`/`createElement` → elemen palsu, `getContext` → Proxy no-op dengan `measureText`),
  `innerWidth/innerHeight`, `localStorage`, `performance.now`. Lalu `G.manusia=0; G.pakaiBot=true;
  G.peranManusia=[]; mulaiLevel()` dan panggil `update(1/60)` ribuan kali: 4 bot memainkan level sampai
  `G.mode==='akhir'`. Uji sentuhan: tangkap handler `addEventListener` kanvas lalu kirim event pointer palsu.
- **Screenshot:** salin `index.html` ke scratchpad, ganti `src` jadi absolut + `?v=<waktu>`, sisipkan skrip
  (mis. `G.manusia=4; mulaiPilih();`), lalu Edge headless 500×900.

## Belum diuji di HP
- Semua (versi pertama, 12-12-2026). Terutama: kenyamanan 3–4 orang di satu HP tegak, ukuran tokoh, wilayah sentuh
  per kursi, dan tingkat kesulitan untuk manusia (bot menamatkan level ±1 menit tanpa tumbang).
