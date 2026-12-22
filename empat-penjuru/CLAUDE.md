# Empat Penjuru — catatan pengembangan

Petualangan fantasi cerah tampilan atas, co-op 1–4 pemain di **satu layar mendatar yang dibagi 4 kuadran**
(satu per pemain). Tiap pemain memilih kontroler: layar sentuh, mouse, HP sebagai stik (`../pad/`),
Keyboard 1/2/3, bot, atau kosong. Kontrol: **seret = jalan, diam = serang otomatis musuh di depan, ketuk 2× = skill**.
4 peran (Ksatria, Pemanah, Penyihir, Penyembuh). 11 level (Lv11 = level terakhir + ending, disembunyikan sampai Lv10 tamat), 3 tingkat kesulitan, upgrade di tugu sebelum bos.
Kode dibuat dari nol (bukan salinan Bara Kembar); yang diambil hanya polanya. Aturan proyek ada di `../CLAUDE.md`.
Gunakan [RENCANA.md](RENCANA.md) untuk roadmap 11 level, [UPGRADE.md](UPGRADE.md) untuk efek dan jatah build, serta
[PROGRESS.md](PROGRESS.md) untuk status implementasi, parameter sementara dan pekerjaan berikutnya.

## Peta file (`js/`, script biasa tanpa modul; urutan muat di `index.html` penting)
- `inti.js`: matematika, kanvas (`W`,`H`,`DPR`), **kuadran**: `kuadran(s)`, `kuadranDi`, `dibalik(s)`, `keLokal`/`keLayar`,
  `diKursi(s, fn)` (bingkai lokal kuadran), `diLayar(balik, fn)`, `WARNA_SLOT`, `teksTepi`.
- `data-peran.js`: `PERAN` (statistik + `serang` + `pasif` + `skill`), `URUT_PERAN`.
- `data-aturan.js`: `KESULITAN` + `KES()` + `siapM(sd)`.
- `data-upgrade.js`: `JALUR` (ofensif/defensif/skill), `UPGRADE[peran][jalur][level]` (nama, ket, tambahan angka,
  `fitur`), `WARISAN[peran][pasangan]`, validasi `opsiUpgrade`/`ambilUpgrade`, dan `pasangKuat(p, lv)`.
  `G.upgrade` dan snapshot memuat build per slot di memori. `lv.warisan` menyimpan pasangan jalur (AD/AS/DS).
- `data-cerita.js`: **naskah** adegan dialog `CERITA` (prolog, peta[n], catatan[n], tugu[n], bangun[n], bos[n], singgah[n]); pemilik boleh mengubahnya.
  Kosakata dialog mengikuti `CERITA.md` §1.2 (diuji: istilah lama seperti "Tugu Segel" tidak boleh muncul).
  Baris boleh punya `aksi` (nama fungsi di `AKSI_CERITA`, dijalankan saat baris tampil, juga bila dilewati);
  `musik: '@bos'` = lagu bos level itu.
- `data-musuh.js`: `MUSUH`, serangan musuh `SERANGAN_M`, cara gerak `GERAK`, perilaku per frame `TIAP` (bos).
- `data-level.js`: `LEVEL` (peta ASCII, zona, gelombang, dan palet). `progres` menunjuk jatah kampanye
  dari `PROGRES_TUGU`. `awal` dipakai layar pilih peran dan `akhir` membatasi pilihan ritual.
- `suara.js`: `Snd.main(nama)` efek bunyi, `Snd.musik(nama, redam)` lagu latar (sequencer, lagu = akor + melodi teks
  di `LAGU`), `Snd.atur(musik, efek)`. Semua sintetis.
- `dunia.js`: `muatLevel`, daftar isi dunia (`tim`, `musuh`, `peluru`, `bahaya`, `partikel`, `efek`, `teksApung`, `barang`),
  tabrakan petak (`tabrak`, `gerakkan`; musuh `terbang`/`renang` melintasi air; `r` karang padat & menahan tembakan,
  `p` pasir basah padat hanya saat `pasangTutup()`), `pandangBebas`, gerbang (`gerbangTutup`),
  gambar dasar peta (sekali per level, palet `GAYA_BAKU` ditimpa `LEVEL[i].gaya`).
- `entitas.js`: pemain (`updatePemain`, `cariTarget`, `SERANG`, `PASIF`, `SKILL`, `lukaiPemain`, `updateBangkit`;
  perilaku upgrade dicari lewat `p.fitur.has('…')`). `bangkitkanPemain` menutup revive satu kali. Berkah
  mengisi progres bangkit atau memberi heal/shield sesuai kondisi penerima. Status, proyektil dan efek
  terjadwal memakai pembagian waktu dari `MEKANIK_TAHAP_3.md`. Referensi objek pelaku pada perangkap,
  proyektil dan meteor menjaga kredit saat roster berubah. Angka reguler sementara berada di `ATURAN_REGULER`.
  `pecahKristal` menyelesaikan area dari kontak pertama, dan `lemparPerangkap` menjadwalkan pelepasan
  serta pendaratan pada jam dunia. Di jalur parry, keberhasilan tangkisan ditentukan oleh jenis dan arah
  benturan serta kesiapan pemain. Stun penyerang diproses terpisah supaya imunitas stun bos tetap berlaku.
  Kejadian tertunda memakai `jadwalkan`/`updateJadwal`,
  musuh (`updateMusuh`, `pilihSasaran`, `kalahkanMusuh`), `buatBahaya`/`updateBahaya`/`dalamBahaya` (lingkaran atau
  jalur `garis {ax,ay,bx,by,lebar}`), proyektil, barang, efek. Musuh `e.kebal` (cangkang Tirta) menolak semua kerusakan.
- `bot.js`: `botUpdate` (hanya menulis `IN[slot]`), kapan memakai skill `BOT_SKILL[jenis]`, `botCekMacet`.
- `input.js`: `KONTROLER` (jenis kontroler + skema keyboard), `segarkanSlot()` (wajib dipanggil setelah `G.kontrol`
  berubah: menghitung `PEMILIK` wilayah sentuh & `KODE_KB`), `IN[0..3]` (`mx, my, skill`), joystick mengambang per slot
  (`JOY`, `JARI`), ketuk 2× (`KETUK`, `MINTA_SKILL`), `slotPointer` (jari vs mouse), `bacaInput`, `layarTegak`.
- `kontroler.js`: layar HTML pilih kontroler (`bukaKontroler(asal)`), layar Sambungkan HP (`bukaKoneksi`), HP sebagai
  kontroler: `siapkanPad` (memuat PeerJS/QR/pad hanya bila perlu), `HP_SLOT` (id HP → slot aktif), `bacaHP`, `aksiHP`,
  `SUSUNAN_HP` per mode + `aturSusunanHP` (tiap frame).
- `gambar.js`: `gambarDunia` (kamera `cam`), tokoh chibi `gambarPahlawan` + `GAMBAR_PERAN`, `GAMBAR_MUSUH`.
  Rupa senjata dan pakaian memakai tingkat jalur. Efek sesaat memakai metadata serangan atau keadaan yang
  sudah diputuskan simulasi. Gambar telegraf meteor tetap terlihat selama giliran menunggu, tubuh meteor baru muncul saat jatuh.
- `warisan.js` (setelah gambar.js): sebelas Warisan Legenda selain Pendekar Mentari: logika (dipanggil dari titik kait entitas.js),
  `updatePemainWarisan`, `updateWarisan`, gambar efek/proyektil (`gambarEfekWarisan`, `gambarPeluruWarisan`, kait di awal
  `gambarEfek`/`gambarPeluru`), hiasan di sekitar pemain (`gambarPemainWarisan`) dan rupa (`RUPA_WARISAN`, `gambarRupaWarisan`).
- `ui.js`: layar pilih peran per kuadran (`tataPanel`, `ketukPilih`, `tombolPilih`, `tekanSiap`, `pilihKartu`,
  `mintaReset`, `lengkapiJatah`, `gambarPohon`, `gambarPilih`), transisi masuk (`catatAsalTransisi`, `gambarTransisi`),
  layar upgrade sebelum bos (`bukaUpgrade`, `ketukUpgrade`, `tombolUpgrade`, `gambarUpgrade`). Pilihan upgrade dua langkah
  dipakai bersama layar tugu & tahap kartu: `tataPilihan` (ikon kiri, detail kanan, tombol PILIH), `ketukPilihan`, `gambarPilihan`
  (tokoh wujud sesudah = `lvSesudah`), `petunjukPilihan`. `htmlDaftarUpgrade` (layar jeda),
  `gambarHUD` + `gambarTermometer` (HUD di pojok kuadran), `pasangBanner`.
- `tugu.js`: Tugu Segel & arena bos (`updateTugu`, `mulaiTugu`, `ulangTugu`, `bosKalahTugu`, `L.tuguFase`), kartu nama
  bos (`G.kartuBos`), warna pudar per zona (`siapkanPudar`/`updateWarna`/`gambarPudar`), gambar tugu/kabut/bos kabur.
- `rintangan.js`: sarang tawon (`MUSUH.sarang`, `TIAP.sarang`, `lahirkanSarang`), embusan angin (`updateAngin`,
  `terlindung`, `gambarAngin`), semak buah pulih (`L.buah`), air pasang-surut (`PASANG`, `L.pasang`, `updatePasang`,
  `pasangTutup`, `daratDekat`, `hanyutkan`, `gambarPasang`). Data dari peta (`h`, `b`, `p`) dan `LEVEL.angin`.
- `gua.js` (setelah rintangan.js): mekanik **Gua Kristal** (Lv4). Petak `c` kristal (padat; proyektil yang membentur
  memantul, `pantulKristal`, maks `PANTUL_KRISTAL_MAKS`), `o` pelat tekan (sekali injak, `injakPelat`), `g` pintu kristal
  (`pintuKristalTutup`, penghalang progres), `m` meja penelitian (adegan `CERITA.catatan[n]` via `updateGua`).
  `pelatTerjangkau` (BFS dari pelat, cache per status zona) dipakai `tujuanTim` dan panah petunjuk. Gambar petak gua
  (`gambarBatuGua`, `gambarKristalPetak`, `gambarMejaPetak`, dipanggil `gambarDasarPeta` bila `gaya.gua`), overlay
  `gambarGua`, animasi Lendi ke celah / balik cermin (`lendiKeCelah`, `lendiKeCermin`, `gambarLendiCelah`).
- `gurun.js` (setelah gua.js): mekanik **Gurun Emas** (Lv5). Petak `q` pasir isap (`perlambatPasir`: satu entri slow
  bertanda `pasir` yang diperbarui tiap frame), `u` pilar reruntuhan (padat, menahan tembakan). Badai pasir `L.badai`
  (`LEVEL.badai.zona`, `updateBadai`, fase tenang → tanda → tiup) memakai `terlindung` dari rintangan.js; Badai Senja =
  mesin yang sama lewat `mulaiBadaiSenja` (`L.badai.bos`). `petakTeduh` (cache per arah + status gerbang/kabut) dipakai
  gambar petak teduh dan bot (`botBerlindung` → `tempatBerlindung`). Gambar `gambarPasirIsapPetak`, `gambarBukitPasir`,
  `gambarPilarPetak` (dari `gambarDasarPeta` bila `gaya.gurun`), overlay `gambarGurun` (tanah) dan `gambarBadai` (atas).
- `rawa.js` (setelah gurun.js): mekanik **Rawa Kunang** (Lv6). Petak `l` lumpur (`perlambatLumpur`, satu entri slow
  bertanda `lumpur`), `f` sarang kunang-kunang (`L.lentera`, menyala setelah didekati `LENTERA.tahan` dtk; `bos` = di arena,
  ikut menyala saat tugu menyala). Kegelapan `LEVEL.gelap` (`gambarGelap`: kanvas ¼ ukuran, lubang cahaya di pahlawan,
  tugu, kunang-kunang menyala, dan zona beres; hanya menutup tanah, tokoh tetap terlihat). Akar hidup `LEVEL.akar.zona`
  (`updateAkarZona`, telegraf `akar` dengan `status` root). Fase Beringin `L.padam` (`padamkanLenteraBos`,
  `lenteraBosMenyala`, `selesaiPadam`, bot `botLentera`). Meja `m` di pondok rawa (adegan `catatan[6]` lewat gua.js) dengan
  kristal di dudukan (`L.kristalRawa`; `L.kristal` tetap daftar petak kristal gua.js).
- `salju.js` (setelah rawa.js): mekanik **Puncak Salju** (Lv7). Petak `i` es licin (`diEs`, `luncurEs` dipanggil
  `updatePemain`: momentum `p.luncur`, tetap meluncur & menyerang setelah seretan dilepas), `w` bongkah es (padat, menahan
  tembakan & longsoran). Longsoran `LEVEL.longsor.zona` (`updateLongsor`: lajur `garis` utara→selatan di bawah 1–2 pahlawan,
  terpotong bongkah es/pinus lewat `panjangOmbak`, efek `longsor`). Badai Salju Himawan `L.badaiSalju` (`mulaiBadaiSalju`
  memunculkan `kristalBadai`, `updateBadaiSalju` slow `dingin` + luka kecil, `selesaiBadaiSalju`). Sketsa di meja
  (`L.sketsaSalju`, adegan `catatan[7]`). Gambar `gambarEsPetak`, `gambarBongkahEs`, `gambarPinusSalju`, `gambarBatuSalju`,
  overlay `gambarSalju` (salju turun, lebih tebal saat badai).
- `benteng.js` (setelah salju.js): mekanik **Benteng Goblin** (Lv8). Petak `j` jebakan duri: petak berdempetan = lajur
  tegak selebar 2 petak (`L.jebakan.lajur`), set A/B bergantian per kolom (`updateJebakan`, telegraf `garis` + `jebakan`,
  efek `duriJebakan`) selama zona `LEVEL.jebakan.zona` aktif. `n` jeruji (padat, tembakan lewat), `z` lantai sel (padat),
  `o`/`g` = pelat & pintu gua.js yang digambar sebagai tuas & pintu besi (`gambarTuasPintu`, `gambarPintuBesi`). Meja di sel
  berjeruji: peta tugu (`L.petaGoblin`, adegan `catatan[8]`, `lendiKeJeruji` memakai animasi celah gua.js). `v` tuas arena
  untuk Perisai Uap Goblinator (`L.tuasBos`, `mulaiPerisaiUap`, `tuasBosDitarik`, `mesinMacet`, `selesaiPerisaiUap`, bot
  `botTuas`). Gambar `gambarTembokBenteng` (bata, bendera mahkota, obor), `gambarHiasBenteng`, `gambarJebakanPetak`,
  `gambarLantaiSel`, `gambarJerujiPetak`, overlay `gambarBenteng`.
- `awan.js` (setelah benteng.js): mekanik **Pulau Awan** (Lv9). `~` dengan `gaya.awan` = lautan awan (tetap padat, tembakan &
  musuh terbang lewat; `gambarLangitPetak`). `>`/`<` arus angin di jembatan (`arusDi`, mendorong pahlawan & musuh biasa,
  `L.petakArus`). `y` tiang penangkal (`L.penangkal`). **Semua petir lewat `petirDi`** (zona `LEVEL.petir.zona`, Roh Petir, Fajar):
  dekat tiang = tertarik ke tiang tanpa luka. Mata Badai Fajar `L.mataBadai` (`mulaiMataBadai`, `mataBadaiPenuh`, `fajarTerhempas`,
  `selesaiMataBadai`, bot `botMataBadai`). Gambar `gambarJembatanAwan`, `gambarTiangPenangkal`, efek `petir`/`hembus`, telegraf
  `gambarAwanPetir`, overlay `gambarAwan` (garis arus, tiang menyala, badai + lingkaran tenang, awan melintas).
- `kelabu.js` (setelah awan.js): mekanik & cerita **Benteng Kelabu** (Lv10). `a` pusaran Kabut (`updatePusaran`: menarik, inti
  melukai; berhenti saat `L.kabutBuyar`). `LEVEL.jebakanGerbang`: X = segel (`L.segel`); `mulaiTugu` menyisipkan
  `rangkaianJebakan()` setelah NYALA (dialog `menang[n]` → sinema `RITUAL_GERBANG`/`ALIRAN_BELOK` (peta diperbesar ke Tugu
  Gerbang, `gambarCengkeramPeta`)/`SEGEL_RETAK` → dialog `jebakan[n]` → segel pecah → sinema `PEMUDAR_BERAKSI` (gelombang
  Kabut mendorong tim) / `KABUT_MERAMBAT` (peta) → dialog `pertahanan[n]`). Dialog dipecah supaya sinema bisa disisipkan. `L.musikPaksa` (undefined = biasa, null = sunyi) dibaca `pilihMusik`. Sang Pemudar:
  `panggilBayanganPenjaga`, `mulaiJantung`/`updateJantung`/`jantungTerbuka` (titik `LEVEL.titikPenjuru`, bot `botJantung`).
  Setelah bos kalah (tester hanya dengan "Putar cerita"): `adeganArkaLv10` = `bos[n]` (Kabut surut di peta) → sinema `ARKA_DATANG` (sorot) →
  `arkaDatang[n]` → sinema `ARKA_PERGI` (kamera mengikuti) → `arkaPergi[n]` (usul pemilik 19-12-2026). Lalu `bukaRuangBawah` (tangga `e` terbuka, meja `catatan[n]`), `updateRuang` (dekat portal `O` → `portal[n]` →
  `selesaiLevel`), `tujuanRuang` (dipakai `tujuanTim`). `AKSI_KELABU` (digabung ke `AKSI_CERITA`), Arka di dunia (`L.arka`,
  `posArka`), gambar petak/overlay `gambarKelabu`, latar `montase` (empat Penjaga saja; Golem tidak ikut karena bukan Penjaga), `GAMBAR_MUSUH` Pemudar & bayangan Penjaga.
- `perbatasan.js` (setelah sinema.js): mekanik, alur & cerita **Dimensi Perbatasan** (Lv11, level terakhir). `~` dengan `gaya.perbatasan` =
  ruang hampa (`gambarHampaPetak`). `E` jembatan energi (`faseJembatan`, `jembatanPadam` dibaca `padat`; padam → pahlawan `jatuhDariJembatan` ke
  `L.daratE[slot]` = titik darat terakhir sebelum naik jembatan, luka tapi tak tumbang; musuh `geserE` ke darat).
  `P`/`Q` portal pendek (zona `portalPendek`, `lompatPortalPendek`, bot lewat `tujuanPerbatasan`). `A` alat Arka (`L.alat`, kubah pecah
  saat Arka kalah), `O` portal pulang. Gelembung kata di dunia `kata(siapa, teks)`. Arka: data di data-musuh.js (`arka`, `ilusiArka`,
  `arkaBelenggu`, `TIAP.arka`), pembantu di sini (`tujuanKedipArka`, `panggilIlusiArka`, `pusaranArka` → pusaran sementara di
  `L.pusaran` kelabu.js). Alur: `updatePerbatasan` (adegan masuk/alat), `tahanZonaBos` (adegan bertemu sebelum zona bos aktif),
  `akhirArka` → `bos[11]` → `LEDAKAN_HAMPA` → `hampa` → `PENJAGA_DATANG` → `penjaga` → **fase Tahan** (`mulaiTahan`, `alurTahan`
  menggantikan cek kalah/zona di `updateAlur`, `selesaiTahan` → `SEGEL_PECAH` → `lupa` → `akhir` → `ARKA_TERSEDOT` → `runtuh` →
  `DIMENSI_RUNTUH` → `pulang` → `tamat` → `ADEGAN_KREDIT` → `selesaiLevel`). Dimensi runtuh dua tahap: aksi `runtuhMulai` (adegan `akhir`, sesudah klik kristal: lantai retak + getar + puing saja) lalu
  `L.runtuh` (lubang Hampa meluas, `gambarRuntuh`) baru saat Arka tersedot: kalau dipasang saat dialog, lubangnya menelan arena sebelum adegan selesai.
  Potret Arka ikut rupa Hampa selama `arkaDikuasaiHampa()` (cerita.js), tanpa momen sadar (CERITA.md §8.5). Batu persembunyian Lendi (`u`) melengkung
  ke alat supaya loncatan terakhir (adegan `lupa`) setara sorot lompatan lain (tes harness).
  `L.portalHancur`; `masukPortal` menyembunyikan pahlawan/Lendi/Penjaga (dibersihkan sebelum `selesaiLevel` & di `siapkanPerbatasan`). `AKSI_PERBATASAN` digabung ke `AKSI_CERITA`; `titikFokusCerita` (baris `fokus`);
  latar `pulih` (`gambarLatarPulih`; baris epilog memilih gambar lewat `pulih: 'warna'|'goblin'|'lembah'`, `gambarPanelEpilog`). Rupa `GAMBAR_MUSUH.arka`/`arkaBelenggu`/`ilusiArka` (`rupaArka`).
- `peta.js` (sebelum cerita.js): **peta Arunika**, satu geografi untuk menu dan adegan peta perjalanan
  (PETA_ARUNIKA.md). `LOKASI_PETA` (10 lokasi; Lv11 bukan lokasi daratan: retakan `RETAKAN_PETA` + kotak inset `PETA_INSET`, hanya bila `perbatasanTampil`), `ISTANA_PETA`, `JALAN_PETA` (jaringan jalan;
  `rutePeta` = BFS, jadi persinggahan istana otomatis), lapisan statis di-cache per ukuran (`kanvasStatisPeta`),
  lapisan keadaan `gambarPeta(area, k)` dengan `k = { selesai, terbuka, pilih, nyala, rute, ruteT }`. Menu:
  `keadaanPetaMenu` (progres tersimpan, kumulatif semua kesulitan), `areaPetaMenu`, `pasangPetaMenu` (ketuk marker,
  ←/→). Adegan: `keadaanPetaPerjalanan` (progres perjalanan = level sebelum `G.levelIdx`, bukan simpanan). Baris cerita
  dengan `peta: mode` dan sinema Lv10 memakai `keadaanPetaAliran` + `gambarAliranPeta` (aliran energi tugu: nyala, istana, belok,
  rambat, redup, bertahan, pulih); `gambarLayarPeta(mode, t, fokus)` = peta selebar layar untuk sinema; `fokus {x,y,z}`
  memperbesar layar di titik peta (`perbesarLayar` menyalin kanvas, bukan menggambar ulang peta statis di skala baru).
- `tanda.js` (sebelum cerita.js): **Tanda Penjuru** di punggung tangan (HUD_TANDA_PENJURU.md). `gambarTanganTanda(x, y, tinggi, o)`
  (satu tangan, satu warna kulit untuk semua tokoh), `gambarSimbolTanda` (9 slot luar + inti), `keadaanSlotTanda`
  (`redup`/`aktif`/`baru`), `sudutSlotTanda`, latar cerita `tangan` (`gambarLatarTangan`) dan tangan di kuadran saat POSE
  (`gambarTanganPose`).
- `hikayat.js` (sebelum cerita.js): ilustrasi tinta baris narator prolog (`ilustrasi`: `penjaga` siluet empat Penjaga
  Agung + kabut + siluet Sang Pemudar sebagai dalang (`siluetPemudar`, bentuk = bos Lv10), `patung` patung empat pahlawan di depan Gerbang,
  `kabut` patung tertutup kabut lalu mata Sang Pemudar (`mataDiKabut`)); `areaIlustrasi`. Latar adegan `catatan` (Lv4/5), `kristal` & `aliran` (Lv6), `retakan` (Lv7), `petaGoblin` (Lv8), `petaBanding` (bos[9]: peta goblin + sketsa Arka
  berdampingan). **Latar yang menggambar tugu-tugu memakai `sketsaArunika`** (posisi dari `LOKASI_PETA`/`DARAT`/`PULAU_AWAN` peta.js,
  jalur energi `JALUR_TUGU`), jadi letak tugu selalu sama dengan peta menu: 2 pusat (Lv1, Lv10), 2 per penjuru.
- `cerita.js`: mesin adegan dialog (`mulaiCerita(adegan, lalu)`, `lanjutCerita`, `lewatiCerita`, `ketukCerita`,
  `gambarCerita`), latar `dunia`/`hikayat`/`peta`/`istana` (halaman + Gerbang)/`arsip`; baris boleh membawa `latar` sendiri
  (`latarBaris`, `c.tLatar` direset saat berganti, `c.tBaris` tiap baris, `c.tGambar` saat `kunciGambar` berganti; **animasi latar
  memakai `tGambar`**, jadi baris berurutan dengan gambar sama tidak memutar ulang animasinya; baris baru yang ingin animasi
  diulang harus mengganti `peta`/`ilustrasi`/`pulih`/`gerbang`), potret kanvas `TOKOH` + ekspresi `wajahEks`.
  Gerbang istana per baris (`gerbang: 'buka'|'membuka'|'menutup'`, `bukaGerbang`), bawaan TERTUTUP.
- `sinema.js` (setelah cerita.js): penata adegan tanpa dialog. `urutan([f(next)…])` menjalankan langkah bergiliran,
  `sinema(def)` = mode `sinema` selama `def.lama` (`mulai`/`tiap`/`selesai`/`dunia`). Langkah Tugu `KABUT_NAIK`,
  `TANDA_BANGKIT`, `POSE`, `NYALA`, `BANGUN`. Boneka bos (`L.bosTidur`/`L.bosMurni`, `siapkanBosTidur`,
  `bosDikalahkan`), `AKSI_CERITA`, Lendi di dunia (`L.lendi`, `updateLendi`), proyeksi Ratu (`gambarProyeksiRatu`).
- `main.js` (terakhir): `G`, `pemainSlot(s)`, alur zona/gelombang (`updateAlur`), kalah/menang, upgrade antar-level
  (`resetUpgrade`, `G.snapUpgrade`), `terapkanKontrolerTengah` (ganti kontroler dari jeda), kamera (`aturKamera`,
  `ikatTim`), loop `langkah`, menu HTML (`segarkanMenu`, `levelTerbuka`), `layarPenuh` (+ kunci landscape).
- `tester.js`: `pasangArenaTester` untuk `?tester=1`, `mulaiArenaTester` untuk membuat skenario uji,
  dan `L.catatTempur` untuk menerima peristiwa dari simulasi. Tester berbagi loop tempur dengan kampanye.
  Mode ini menangani jeda, laju, dan auto-bangkit sendiri. Uji Level menjalankan zona dan tugu tanpa menyimpan tamat.
  `skipWaveTester` memakai resolver kalah musuh dan alur zona yang sama. Lihat `PROGRESS.md` untuk resep uji.
  Uji Level langsung bertarung tanpa cerita kecuali centang "Putar cerita pembuka" (`mulaiCeritaPembukaTester`).
  Laju 2×/3× dipecah jadi beberapa `update` kecil per frame (`langkah`) supaya tabrakan sama dengan 1×; laju juga berlaku
  untuk sinema dan ketikan dialog (dialog tidak ikut melambat di ½×/¼×). "Level berikutnya ▶" (`adaLevelBerikutTester`) memulai
  Uji Level sesudahnya dengan pengaturan panel yang sama, jadi cerita bisa diikuti berurutan bila "Putar cerita" dicentang.
  Tombol "Arena Tester" di menu tersembunyi bagi pemain biasa (`#tautanTester[hidden]`). **Mode developer** = ketuk
  judul menu 5× dalam 2 dtk (`pasangModeDeveloper`, main.js), disimpan per perangkat di `localStorage`
  `empatpenjuru.dev`, terpisah dari simpanan game. Tanpa password (keputusan pemilik 17-12-2026): situs statis, kode
  tester publik, dan tester hanya memengaruhi browser sendiri, jadi password di klien tidak melindungi apa pun.

## Alur
`G.mode`: `menu` (peta Arunika di kanvas + panel HTML: lokasi terpilih, kesulitan) → MULAI → HTML `#kontroler` (kontroler per slot) → bila ada HP yang belum
tersambung: `#koneksi` → `pilih` (panel per kuadran, semua manusia SIAP → hitung mundur `G.pilihT`) → `transisi`
(tokoh terbang dari panel ke peta, `LAMA_TRANSISI`) → `main` ⇄ `jeda`
(bisa "Ganti kontroler"), `main` → `upgrade` → `main` → `akhir` (ringkasan). Mode `cerita` (adegan dialog) menyela di
mana saja: prolog (MULAI dari menu di Level 1, `G.dariMenu`; MULAI dari level lain = adegan peta level itu), peta perjalanan (LANJUT), tugu (sebelum upgrade, sekali
per level), setelah bos (`G.menangT` habis → adegan → `selesaiLevel`). Mode `sinema` (sinema.js) juga menyela. Selesai = kembali ke mode semula + `lalu()` → LANJUT ke `pilih` level berikutnya /
MAIN LAGI / ganti peran / menu. localStorage `empatpenjuru`: `kontrol`, `peran` (per slot, bot juga), level,
kesulitan, `tamat`.

Level: peta dibagi **zona** berurutan. Pemain masuk kotak zona → zona aktif → gelombang musuh satu per satu →
zona beres → gerbang semak bernomor zona itu terbuka + panah kuning. Zona terakhir beres = menang.
Semua tumbang → seluruh tim bangkit penuh di **pos** (titik saat zona aktif) dan zona itu diulang.
**Zona bos lewat Tugu Segel** (peta punya `T`): zona sebelum bos beres → lingkaran di sekitar tugu bercahaya
(`L.tuguFase` `padam`), "Kumpul di Tugu! (n/m)". Semua pemain yang berdiri masuk lingkaran → dinding kabut `K` menutup
(`L.arenaTutup`) → layar upgrade (sekali per level, `L.sudahUpgradeBos`) → `menyala` (tugu bersinar warna pemain) →
`bos` (zona aktif + kartu nama bos). Semua tumbang → arena dibuka, kembali `padam`, kumpul lagi (upgrade tidak
muncul lagi). Bos kalah → `pulih` (warna kembali melebar dari tugu). Bot ikut masuk lingkaran bila pemimpinnya sudah di
sana (`tujuanTim` juga menunjuk tugu). Peta tanpa `T`: alur lama (kotak zona bos + upgrade sebelumnya).

**Upgrade:** `G.upgrade[slot]` memuat build yang terbawa ke level berikutnya. Tingkat reguler ditafsirkan menurut
peran yang dipakai. Aturan sementara ganti peran dengan Warisan dicatat di `PROGRESS.md`.
**Jatah** diambil dari metadata level. Menekan SIAP membuka tahap `kartu` jika pemain masih punya pilihan pra-level.
Bot dan slot kosong diisi acak (`lengkapiJatah`). Tekan Reset dua kali untuk mengonfirmasi. Ritual memberi satu pilihan
melalui mode `upgrade` di level yang memiliki jatah tambahan.
Menu awal → `resetUpgrade()`. `G.snapUpgrade` = keadaan saat level dimulai: MAIN LAGI (`mulaiLevel(true)`) dan
"Ganti peran" (`G.ulangLevel` di `mulaiPilih`) memulihkannya agar upgrade bos tidak menumpuk. Level terbuka =
level 1 + satu setelah level yang pernah tamat di kesulitan apa pun.

## Slot, kuadran & kontroler
- Slot = kuadran tetap: 0 = P1 kiri bawah, 1 = P2 kanan bawah, 2 = P3 kiri atas, 3 = P4 kanan atas.
  Grid pilih kontroler diisi dalam urutan baca P3, P4, P1, P2 agar selaras dengan kuadran.
  `G.kontrol[s]` menentukan pengendalinya; `'kosong'` = slot tidak ikut (tim lebih kecil, musuh disesuaikan).
  `tim` hanya berisi slot aktif, jadi selalu cari tokoh lewat `pemainSlot(s)`, bukan `tim[s]`.
- **Dibalik 180° hanya bila kuadran atas + layar sentuh** (`dibalik`). Semua panel/HUD milik pemain digambar lewat
  `diKursi(s, …)`; hit-test lewat `keLokal`. Teks bersama (banner, judul) satu saja, ditambah salinan terbalik
  (`diLayar(true, …)`) bila ada pemain sentuh di atas.
- **Wilayah sentuh** (`PEMILIK[kuadran]`): kuadran sendiri + tetangga yang tidak dipakai pemain sentuh lain, urutan
  sebaris → sekolom → diagonal (jadi satu pemain sentuh = seluruh layar).
- **Mouse vs jari** dibedakan `pointerType`. Ada pemain Mouse → semua kejadian mouse miliknya di mana pun. Tanpa
  pemain Mouse → mouse = satu jari (untuk uji di PC).
- Keyboard: K1 WASD+Spasi, K2 panah+Enter, K3 IJKL+O (skema di `KONTROLER`). Di layar pilih: kiri/kanan
  ganti peran, skill = SIAP/pilih, atas = atur panel bot (setelah SIAP). Daftar pilihan upgrade tersusun atas → bawah, jadi
  saat memilih upgrade: atas/bawah = sorot (kanan juga turun), kiri = kembali (persiapan level); di layar upgrade tugu
  keempat arah menyorot. HP: layar upgrade ▲ ▼ PILIH; layar pilih ◀ ▲ / ▶ ▼ (saat memilih upgrade = naik/turun, `aksiHP`).
- HP: susunan `main` = satu zona `arah` selebar layar. Gerak = arah bidik zona itu (selalu kecepatan penuh), ketuk 2×
  = dua `onAksi` singkat (durasi diukur di HP) dalam `KETUK_JEDA + 150` ms. HP menampilkan nomor & warna slot game
  (`p.nomor`/`p.warna` ditimpa). HP terputus = tokoh diam (tetap menyerang otomatis), ikon 📱 di HUD redup.
- Saat memilih kontroler, `KTR.draf` dan `KON.slot` memegang pilihan sementara. Konfirmasi koneksi atau Lanjut
  tanpa HP menerapkan kontroler, mapping dan roster. HP lama dapat kembali ke slot aktifnya. Penggantian dengan
  ID HP lain dilakukan melalui layar sambungkan HP.
- Panel bot di layar pilih bisa diatur siapa pun lewat jari/mouse; pemain keyboard/HP: SIAP lalu atas/ATUR BOT.
  Mulai ditunda selama ada pemain yang masih mengatur bot.
- Dunia digambar **tidak diputar** (satu kamera bersama). Tombol jeda di tengah atas.
- HP dipegang tegak (`layarTegak`: pointer kasar + tinggi > lebar) → layar "Putar HP mendatar" dan game berhenti.
  `layarPenuh()` mencoba `screen.orientation.lock('landscape')` (hanya jalan saat layar penuh).

## Keputusan desain
- **"Di depan" = kerucut arah hadap** (`serang.kerucut`). Arah hadap = arah seret terakhir. Saat menyerang, badan
  mengunci ke sasaran. Musuh yang menempel badan selalu bisa diserang. Segitiga berwarna di kaki = arah depan.
- Serangan musuh punya ancang-ancang tanpa kerusakan sentuh badan. Saat musuh kalah, `kalahkanMusuh` membuang
  telegraf yang masih terikat padanya. Proyektil yang sudah meluncur dan batu yang sudah jatuh tetap diselesaikan.
- **Ketuk 2× = skill:** ketukan = sentuhan < `KETUK_MAKS` ms dan bergeser < `KETUK_GESER` px; dua ketukan dalam
  `KETUK_JEDA` ms di wilayah slot yang sama. Jari kedua di wilayah yang sudah punya joystick tidak menggerakkan
  tapi ketukannya dihitung, jadi skill bisa dipakai sambil menyeret. Saat waktu tunggu belum habis muncul teks
  "skill N dtk". Bintang kuning di samping kepala + lingkaran skill kuning di HUD termometer = siap.
- **Kesulitan hanya berupa pengali** (`KESULITAN`), bukan cabang kode. Lama telegraf musuh selalu dibaca lewat
  `siapM(sd)`; kerusakan ke pemain dikali di `lukaiPemain`. "Mudah" = nilai versi pertama (permintaan pemilik).
- **Upgrade mengubah perilaku dan terlihat** (RENCANA §6), tidak hanya angka. `pasangKuat` menyalin data peran ke
  `p.sr`/`p.sk`/`p.ps` + tambahan angka, mengisi `p.fitur`, `p.tahan`, `p.cepat`, dan pengali umum `p.kuat`
  (tiap level jalur sedikit menaikkan dmg/hp/skill). Kode pemain WAJIB membaca `p.sr`/`p.sk`/`p.ps`/`p.tahan`/`p.cepat`,
  bukan `p.d.*`, dan mengalikan `p.kuat.dmg` (skill juga `p.kuat.skill`). Wujud: `gambarPahlawan(..., rupa)` dengan
  `rupa = { lv, diam }`, dibaca GAMBAR_PERAN lewat `lvR(jalur)`. Jalur Skill = `kilauSkill` di ujung senjata (semua peran).
  Bot memilih upgrade acak.
- **Lingkaran milik pemain bertepi tipis** (pemilik 21-12-2026: tepi tebal mengganggu): aura Penyembuh, perisai, kubah = isian
  lembut + tepi tipis + hiasan kecil di tepi (daun/bintang/angin) sebagai penanda luas. Saat bekerja ditandai denyut/riak (efek),
  bukan garis tebal permanen. Semua pemain digambar sama (tidak ada "milikku" di satu layar).
- **Defensif Penyihir = sihir pelindung bertingkat:** Selubung Bintang (Lv1, separuh satu pukulan, 8 dtk) → Gelembung
  Mana (Lv2, satu pukulan penuh + memantulkan proyektil pemecahnya, 7 dtk) → Kedip. Selubung & Gelembung berbagi `p.gelembung`/`p.gelembungT`
  (`punyaGelembung`, `jedaGelembung`). Dulu Lv1 = Jubah Bintang (+HP); diganti karena pemilik menguji damage dan
  bonus nyawa tidak terasa maupun terlihat (17-12-2026).
- Aura Penyembuh Lv0 digambar sebagai cincin tipis putus-putus (diam saja), Lv1+ sebagai area hijau: supaya pemain
  bisa melihat Tudung Bunga memperluasnya, bukan sekadar "aura muncul" (17-12-2026).
- **Aura pulih Penyembuh hanya saat diam** (`pasif.saatDiam`), waktunya juga berhenti berhitung selama bergerak
  (permintaan pemilik 13-12-2026: penyembuh tidak memulihkan sambil jalan). Skill Berkah tetap bisa sambil jalan.
- **Penyembuh memulihkan dirinya sendiri hanya `PULIH_DIRI` (±⅓)** dari aura & Berkah, perisai Berkah ½. Alasan
  (uji pemilik 13-12-2026): solo, Penyembuh bisa mengalahkan bos hanya dengan diam + skill. Kekuatannya harus datang
  dari menolong teman. Patokan sim "solo diam di depan bos" (`sim13`): Penyembuh tumbang, tidak menang.
- **Upgrade harus terasa juga saat melawan bos sendirian.** Teks skill memakai nama upgrade skill tertinggi
  (`namaSkill`). Sinar dan serpihan kristal punya dampak susulan pada sasaran semula jika tidak ada sasaran pantul.
- **Kejadian tertunda lewat `jadwalkan`** (meteor, kawah, putaran kedua Pusaran, dampak susulan) berjalan dari
  `updateJadwal(dt)` dalam loop utama. Panggilan itu sempat tidak ada sejak skill dibuat, jadi meteor
  tak pernah melukai (ketahuan dari video pemilik 13-12-2026). Uji `sim14` mengukur kerusakan tiap skill lewat loop
  `update` biasa. Bola meteor digambar di atas tokoh (`gambarBolaMeteor`), jatuh k², lalu efek `dentum`.
- **Ikon perisai di angka kerusakan pemain** (`tambahTeks(..., perisai)`, `gambarIkonPerisai`): hanya bila pukulan
  dikurangi pertahanan AKTIF (perisai Berkah, Tangkis, Aura Teduh, Gelembung), bukan `tahan` tetap, supaya ikonnya
  bermakna. Angka biru-kelabu `WARNA_TERTAHAN`; terserap habis = ikon saja.
- Bangkitkan teman = berdiri di dekatnya (`WAKTU_BANGKIT`), Penyembuh lebih cepat (`PERAN.bangkit`).
  Zona beres → yang tumbang ikut bangkit.
- Musuh dikali ukuran tim lewat `PENGALI_JUMLAH_TIM` & `PENGALI_NYAWA_TIM` [jumlah tokoh] (main.js) → `pengaliJumlah`,
  `pengaliNyawa`; bos tidak dikali jumlahnya. **Nyawa naik lebih tajam dari jumlah** untuk tim 3–4: menambah jumlah
  musuh justru menguntungkan skill yang mengenai banyak sasaran (uji pemilik 13-12-2026: tim lengkap L2 Sulit terasa
  seperti L1 Mudah). `KES().nyawaTim` memberi pengali tambahan untuk nyawa musuh dan bos di Normal/Sulit berdasarkan
  ukuran tim saat `panggilGelombang`, termasuk bot. Persentase tambahan damage musuh karena ukuran tim adalah
  setengah persentase tambahan nyawanya. Serangan yang masih berjalan membawa pengali gelombang asalnya.
  Hati jatuh dibatasi `HATI_PER_GELOMBANG` (1) (`L.hatiGel`, direset tiap
  gelombang; anak buah bos ikut gelombang bos).
- **Bot mencari jalan** (`arahJalan`, BFS petak 4 arah, cache 0,5 dtk pemakaian atau sampai petak sasaran berubah)
  bila musuh tak terlihat, jauh, atau pendekatan langsung terhalang collision badan (`jalanLurusBebas`). Air
  dapat dilalui tembakan, sehingga bot jarak jauh yang sudah berada dalam jangkauan bisa menyerang dari seberang.
  Untuk menghindari telegraf, `botHindari` mencoba menyingkir menyamping saat arah menjauh terhalang.
- **Bot rekan mengalah pada manusia** (`pisahkanBadan`): pasangan manusia–bot = bot yang didorong penuh, manusia tidak
  pernah tertahan/terbelok; bot terjepit dinding → badan boleh bertumpuk sementara. Titik ikut bot dihitung per urutan
  di antara bot saat pemimpinnya manusia (dulu per slot: bot slot 0 mengincar titik badan pemain). Laporan pemilik
  17-12-2026 "main bareng 3 bot susah gerak". Bot–bot tetap 50:50. **Antar-manusia lunak** (`DORONG_SESAMA` px/dtk,
  di bawah kecepatan jalan): bisa saling menyelinap, yang diam bertumpuk memisah perlahan (permintaan pemilik 17-12-2026).
- Aura Teduh hanya untuk teman (bukan Penyembuh sendiri), sesuai prinsip PULIH_DIRI.
- **Sinar Kasih** (`pantulkan` dengan `b.kasih`): total 2 pantulan, tujuan = musuh ATAU teman yang belum penuh
  (Penyembuh sendiri pulih × PULIH_DIRI), yang terdekat; hanya sasaran yang baru saja terkena (`b.terakhir`) yang
  dikecualikan. Sinar menuju teman terus mengarah ke teman itu (`b.kePemain`) dan tidak mengenai musuh di jalan.
  Tanpa tujuan → menusuk musuh yang sama lagi (aturan pantul lama), jadi kerusakan tidak terbuang.
- **`pandangBebas` menelusuri semua petak** yang dilewati garis (`garisBebas`, 3 garis sejajar ±3 px), bukan sampel
  per n px. Dulu sudut pohon yang terpotong tipis lolos dari cek, padahal proyektil menabraknya: penembak (bot maupun
  manusia) diam membidik sasaran yang tak bisa dikenai, dan bot solo macet selamanya.
- Bot yang musuhnya sudah terlihat & dalam jangkauan serang berhenti untuk menyerang, walau belum di jarak nyamannya
  (mis. tawon di atas air: dulu bot terus mendekat, tertahan air, dan tidak pernah menyerang).
- Kamera membingkai seluruh tim (termasuk yang tumbang) dalam batas zoom. `ikatTim` mencegah tim melebar melampaui
  bingkai zoom terjauh, jadi tidak ada pemain yang keluar layar.
- **Sarang tawon = musuh diam** (`tetap: true`, kebal dorong seperti bos), lahir bersama gelombang pertama zonanya
  dan melahirkan tawon (batas hidup `SARANG_BATAS` per kesulitan, tidak ikut ukuran tim; zona bersarang tanpa tawon di gelombangnya). Gelombang berikutnya baru datang setelah sarang hancur, jadi
  pemain harus memprioritaskannya. Sebelum zona aktif digambar sebagai sarang tidur (kelabu).
- **Angin hanya saat zonanya aktif**, siklus tenang → tanda (garis tipis + panah di tepi asal angin, banner sekali per
  level) → tiup (mendorong pemain & musuh biasa ke samping, `gerakkan` jadi tetap kena tabrakan). Terlindung = ada
  petak padat di sisi datangnya angin, sebaris, dalam `ANGIN.lindung`. Tidak melukai; bahayanya terdorong ke telegraf.
- `didalamZona` = kotak zona dikecilkan setengah petak di semua sisi (dulu: tanpa baris bawah, khusus peta tegak).
  Panah petunjuk tampil sampai ada yang masuk zona berikutnya. Arahnya dari `panahGerbang` (gambar.js): sisi gerbang yang
  tersambung ke zona itu tanpa melewati gerbang (BFS, disimpan per level), satu panah per kelompok petak gerbang. Bukan arah
  ke pusat zona: di peta berkelok (Lv6/Lv7) pusat zona serong dari gerbang dan panah dulu menunjuk ke dinding.
- Bot memakai `arahJalan` juga saat mengikuti pemimpin/tujuan tim yang terhalang: di peta bertangga (L2) gerbang ada
  di sisi lain dinding, dan bot yang berjalan lurus tersangkut selamanya (ditemukan sim bot solo).
- **Musik dipilih dari keadaan, bukan dipicu kejadian:** `pilihMusik()` (main.js) dipanggil tiap frame di `langkah`;
  `Snd.musik` diam saja bila lagunya sama. Jadi alur apa pun (ulang dari pos, ganti kontroler, MAIN LAGI) otomatis
  mendapat lagu yang benar. Lagu per level di `LEVEL[i].musik = { jelajah, bos }`; tugu & tenang bersama.
  Pindah dari lagu `bos*` ke `tenang` = fanfare dulu (menggantikan bunyi `menang`). Jeda = musik diredam.
  Not dijadwalkan lewat `setInterval` ±0,25 dtk di depan `currentTime`, dan baru dimulai di `Snd.siap()`
  (ketukan pertama), jadi sim Node tidak tertahan oleh timer. Tombol 🎵/🔊 di menu & jeda (`simpanan.musik/efek`).
- **Adegan dialog:** dunia berhenti (`G.mode = 'cerita'`, `modeLama` dipulihkan setelahnya). Lanjut boleh dari pemain
  mana pun (ketuk di mana saja, tombol skill keyboard, tombol HP `SUSUNAN_HP.cerita`), tapi baru setelah huruf lengkap +
  `JEDA_LANJUT`; ketukan selama `JEDA_AWAL` diabaikan supaya ketuk 2× skill tidak langsung melompati baris. Esc /
  "Lewati ⏩" menutup adegan. **Tanpa pemain manusia, adegan dilewati** (bot & sim tidak tertahan). Baris `jikaAda`
  dibaca dari `G.peran` slot aktif. Musik selama adegan = `adegan.musik` (bawaan `tenang`). Pahlawan tidak berbicara.
- **Rangkaian Tugu** (`mulaiTugu`): kabut naik → dialog tugu → Tanda bangkit → upgrade → pose → tugu menyala → bos
  bangun → dialog bangun → kartu nama. Kumpul ulang setelah tumbang hanya kabut → menyala → bangun (tanpa dialog &
  upgrade). Mode `sinema` = dunia berhenti; `update()` meneruskannya ke `updateSinema`, jadi sim yang hanya memanggil
  `update` tetap maju. Kamera sinema/dialog lewat `G.fokus {x,y,z?,lambat?}` (dibaca `aturKamera`), kilat layar
  `G.kilat`, gerak lambat `G.lambatT` (pukulan terakhir bos). Semua direset di `mulaiLevel`/`ulangDariPos`.
- **Bos terlihat sebelum bertarung** sebagai boneka (`boneka: 'tidur'|'murni'|'pusing'`, digambar lewat `gambarMusuh`,
  bukan anggota `musuh`), supaya pemain tahu siapa yang menunggu. Setelah kalah: boneka murni (Golem) / pusing (Raja,
  lalu kabur lewat `aksi:'kabur'` di naskah) sebagai lawan bicara adegan setelah bos.
- **Pembicara terlihat di dunia:** kamera ke badan pembicara, sorotan radial, segitiga di kotak dialog menunjuk ke
  badannya, potret di sisi berlawanan. Ratu di lapangan → **proyeksi hologram** (di istana ia hadir fisik: latar `istana`/`arsip`, tanpa proyeksi) (potret digambar ke kanvas offscreen
  lewat `kanvasPotret`, karena `ctx` const; tiap potret memakai `const ctx = kanvasPotret || ctxUtama()`), dari puncak
  tugu bila tim di tugu, selain itu dari Tanda tiap pahlawan; meredup saat tokoh lain bicara.
- **Peta Arunika (Tahap 7A)**: menu dan adegan peta perjalanan memakai gambar yang sama (`peta.js`), gaya ilustrasi
  cerah, Utara di atas (keputusan pemilik 17-12-2026). Lokasi Lv4–10 tampil berkabut dengan nama dan gembok; marker
  terkunci boleh diketuk untuk dilihat, MULAI dinonaktifkan. Menu dengan HP tegak: panel disembunyikan (CSS
  `orientation: portrait` + `pointer: coarse`) dan kanvas menampilkan "Putar HP mendatar". `#menu` tidak menangkap
  ketukan (`pointer-events: none`) kecuali panelnya, supaya ketukan di peta sampai ke kanvas. Marker, label, dan
  rombongan digambar dalam satuan layar (bukan satuan peta) supaya terbaca di layar kecil; lokasi yang berdekatan
  memakai label samping (`LOKASI_PETA[i].label`). Dialog adegan peta di area di atas kotak dialog (`gambarLatarPeta`).
- **Persinggahan istana (Tahap 7B)**: setelah adegan bos level penutup penjuru (`CERITA.singgah[n]`, kini Lv3, Lv5, Lv7 dan Lv9; Lv6 dan Lv8 tanpa singgah)
  diputar adegan singgah: baris pertama latar peta dengan rute ke istana (`keIstana`), lalu ruang arsip. Perjalanan ke
  level sesudah `SINGGAH_ISTANA` (peta.js) berangkat dari istana. Di Arena Tester hanya bila "Putar cerita" dicentang
  (centang yang sama juga membuka satu pilihan upgrade di tugu + POSE, `mulaiTugu`).
- **Koreksi sudut** (`geserSudut`, dunia.js): gerak satu sumbu yang terhalang menggeser badan tegak lurus ke celah
  terdekat (≤0,9 r). Laporan pemilik 17-12-2026: P1 tidak bisa masuk jembatan bila hanya menyeret ke kanan dan badannya
  sedikit di atas jalur jembatan (sudut petak air menahan, gerak per sumbu tidak meluncur).
- **Tanda Penjuru (Tahap 6)**: prolog menampilkan close-up satu tangan besar sebagai simbol bersama (latar `tangan`, baris
  "tanda bercahaya di tangan kalian itu"), semua slot redup. Saat POSE, tangan muncul di kuadran tiap pemain **manusia**
  yang mendapat upgrade (bot tidak, supaya kuadran kosong tidak berisi tangan), besar (± setinggi kuadran), meluncur dari
  pojok luar KE ARAH tengah layar dan condong ke tengah, tapi berhenti di dalam kuadran agar tim di tengah tidak tertutup
  (permintaan pemilik 17-12-2026: "ke arah tengah, bukan sampai tengah"); pojok atas = tangan dari tepi atas. Sebelum kilat slot tujuan diisi cincin warna jalur; tepat saat kilat slot PILIHAN
  menyala (ide pemilik 17-12-2026), Warisan = cahaya dua jalur prasyarat mengalir ke inti. Satu tangan & satu warna kulit
  = keputusan pemilik 17-12-2026. Lapisan layar sinema: `def.layar(k, wkt)` lewat `gambarSinemaLayar` (main.js render).
  Layar pilih peran: simbol Tanda samar (garis, alfa ±0,2, DIAM tanpa pendar) di belakang tokoh tiap panel, slot build
  berjalan berwarna (`gambarTandaLatar`); tidak tampil di tahap kartu upgrade supaya kartu tetap bersih.
- **Prolog bergambar** (ide pemilik 17-12-2026): tiga baris narator memakai ilustrasi tinta di perkamen; baris
  berilustrasi menurunkan teks narator ke bawah layar. Penjaga Agung hanya siluet (rupa Penjaga level berikutnya tidak
  dibuka); patung pahlawan tanpa wajah/nama (CERITA.md §3, tidak membuka siapa yang tinggal), menyambung impian patung
  Lendi. **Gerbang istana menutup** di baris kedua Kirana ("Maaf memanggil kalian mendadak…": pusaran mengecil, padam,
  bunyi `gerbangTutup`), jadi janji "membuka jalan pulang" terasa; di semua adegan istana lain Gerbang tertutup
  (dibutuhkan persinggahan Lv5/7/9 dan ritual Lv10 nanti).
- **Jubah Daun (Pemanah DEF Lv1)** = kecepatan +24 tanpa bonus tahan + `bidikOtomatis` (`cariTarget(p, semuaArah)`):
  diam tanpa musuh di kerucut depan → bidik musuh terdekat ke segala arah. Kerucut depan tetap diutamakan supaya pemain
  masih memilih sasaran lewat arah hadap. Keputusan pemilik 17-12-2026.
- **Gua Kristal (Lv4, Tahap 8)** — keputusan sementara Claude, perlu ditinjau pemilik:
  - Arah ke **barat** (mulai kanan, tugu & bos kiri), sesuai PETA_ARUNIKA §3.1. Kode tidak mengandaikan arah ke kanan.
  - Kristal memantulkan proyektil KEDUA pihak (CERITA: "kristal memantulkan cahaya dan sihir"), maks 2 pantulan supaya
    tembakan tidak berputar selamanya. Garis pandang AI tetap menganggap kristal penghalang (tidak membidik lewat pantulan).
  - Pelat tekan: sekali injak tetap tertekan, satu orang cukup (RENCANA §4: puzzle wajib bisa solo/bot). Pelat ada di
    koridor antara gerbang 2 dan pintu kristal (bukan kotak zona), jadi baru terjangkau setelah zona 2 beres. Bot tanpa
    manusia diarahkan `tujuanTim` (berdiri tepat di pelat, bukan jarak ikut 60 px).
  - Catatan lama = "mesin petunjuk/dialog di tengah zona" (RENCANA Tahap 8): adegan diputar saat tim dekat meja dan tak ada
    zona aktif, sekali per level, tester hanya dengan "Putar cerita". Latar `catatan` (hikayat.js) = sketsa jaringan tugu,
    nama penulis berupa noda tinta (NASKAH: nama tak terbaca; Arka baru di Lv5).
  - **Cermin Kelabu** memakai pola cangkang Tirta: di 70%/40% HP `bayangkan` → kebal, satu bayangan kelabu PER PAHLAWAN
    meniru perannya (`JENIS_BAYANGAN`, nyawa dikali `KES().nyawa` saja karena jumlahnya sudah mengikuti ukuran tim);
    bayangan habis → kebal selesai lebih cepat. Bayangan digambar `gambarPahlawan` dalam mode `KELABU`
    (gambar.js: setter fillStyle/strokeStyle mengubah warna jadi abu-abu). **Jangan pakai `ctx.filter`**: tiap
    panggilan gambar disaring terpisah, sehingga Chrome Android lag saat empat bayangan muncul. Bos kalah → boneka
    `retak` (`d.retak`), bayangan yang tersisa buyar (`d.anakBuyar`). Sosok berjubah hanya sekilas (`aksi: 'sosokCermin'`).
- **Gurun Emas (Lv5, Tahap 8)** — keputusan sementara Claude, perlu ditinjau pemilik:
  - Ke **barat** lagi (mulai kanan, tugu & bos kiri). Zona 2 penuh pasir isap dengan jalur aman `:` berliku selebar 2 petak.
  - **Pasir isap = slow**, bukan tenggelam/luka. Ini satu-satunya status ke pemain di Lv1–5 (pemilik 17-12-2026: Lv1–4
    tanpa slow/stun). Imunitas slow (Zirah Emas, Berkah Perisai) menangkalnya, Taman Berkah mempercepat hilangnya. Bos
    dan musuh terbang tidak terpengaruh.
  - **Badai pasir** hanya selama zona 2–3 aktif (seperti angin Lv2), mendorong + melukai kecil yang tidak terlindung.
    Petak teduh digambar biru muda saat badai supaya pemain tahu tempat aman. Bot biasa baru berlindung bila nyawa < 60%
    (supaya tetap bertarung); saat Badai Senja selalu berlindung.
  - **Senja**: di 66%/33% HP memanggil **Badai Senja** (pola fase kebal Tirta/Cermin): kebal & melayang selama badai,
    badai lebih kuat menyapu arena dari satu sisi; berlindung di balik pilar `u` / dinding. Selesai bersama badainya.
    Teka-teki = adegan `bangun[5]` (NASKAH), bukan mekanik.
  - Nama **Arka** pertama kali di `bos[5]` (NASKAH). Persinggahan istana `singgah[5]`; "memperbaiki jaringan tugu" di
    NASKAH menjadi "memperbaiki semua tugu" (sama dengan Lv4).
- **Rawa Kunang (Lv6, Tahap 8)** — keputusan sementara Claude, perlu ditinjau pemilik:
  - Ke **utara** (mulai bawah, tugu & bos di atas), peta 48×42. Zona 2 hampir penuh lumpur dengan jalur aman `:`.
  - **Lumpur = slow** (seperti pasir isap Lv5), imun slow menangkal; bos, musuh terbang, dan musuh diam tidak terpengaruh.
  - **Gelap** hanya menutup tanah (tokoh, musuh, telegraf tetap terlihat) supaya tidak menyulitkan di layar HP kecil; cahaya dari
    tiap pahlawan, tugu, dan kunang-kunang yang menyala; zona beres jadi terang. Kunang-kunang opsional di jalan (bantu
    melihat), wajib hanya saat fase padam bos.
  - **Akar hidup** hanya di zona 3: lingkaran akar di bawah 1–2 pahlawan tiap 3,4 dtk, kena = root singkat. Ini status pertama
    yang mengunci gerak (pemilik sebelumnya menyebut slow/root di Lv6 sebagai kandidat). Root hanya menghentikan gerak;
    menyerang & skill tetap jalan. Imunitas root menangkalnya.
  - **Beringin Murung**: di 66%/33% HP **Padamkan Cahaya** (pola fase kebal Tirta/Cermin/Senja): kunang-kunang arena padam, bos
    kebal dan menjerat dengan akar; selesai lebih cepat bila ketiga sarang arena dinyalakan lagi. Sarang arena sengaja
    rapat (±17 petak jalan untuk ketiganya), karena solo harus sempat; telegraf akar tepat di bawah bot membuat bot keluar
    ke arah sarang tujuannya (dulu selalu ke kanan, bot solo bolak-balik).
  - Kristal kecil (adegan `catatan[6]`, NASKAH) heksagon biru pucat; fungsinya tidak dijelaskan (CERITA: jangan bocorkan).
    Latar `kristal` (sketsa alat berlekuk) dan `aliran` (proyeksi Kirana: aliran dulu vs sekarang, tanpa pelaku), hikayat.js.
  - Tanpa persinggahan istana sesudah Lv6 (`SINGGAH_ISTANA`).
- **Puncak Salju (Lv7, Tahap 8)** — keputusan sementara Claude, perlu ditinjau pemilik:
  - Ke **utara** lagi (mendaki), 48×44: lereng → danau es → celah dua tebing (tempat pengamatan) → longsoran → arena.
  - **Es licin = momentum**, bukan status: tidak melukai, hanya membuat belok & berhenti perlu waktu; melepas seretan tetap
    meluncur sambil menyerang. Hanya pahlawan (musuh tidak) supaya sederhana. Bot ikut meluncur.
  - **Longsoran** hanya di zona 3, lajur dari utara di bawah pahlawan (bot menyingkir tegak lurus lajur). Bongkah es `w` =
    tempat berlindung (lajur berhenti di sana), varian dari pilar Lv5 tapi berbentuk lajur, bukan seluruh area.
  - **Himawan**: Hantaman Beku (area dekat + slow singkat), Tombak Es (lajur), Bongkah Es (1→3 di posisi pemain). Di 66%/33%
    **Badai Salju**: kebal, tiga Kristal Badai muncul di arena, tim melambat & sedikit terluka selama badai; semua kristal pecah
    → badai reda (pola fase kebal). Sisa kristal saat waktu habis pecah tanpa hadiah.
  - **Musuh kebal didahulukan paling akhir**: `cariTarget` dan bot memberi musuh `kebal` skor +2000, jadi saat Himawan kebal
    serangan otomatis & bot menyasar kristal. Berlaku juga untuk fase kebal bos lama (Tirta/Cermin/Beringin).
  - Lendi membeku sesaat lalu memungut sketsa di tempat pengamatan (`catatan[7]`, latar `retakan`: aliran menyeberangi
    retakan, seberangnya hanya arsiran + tanda tanya). Persinggahan `singgah[7]`: kristal & sketsa diperiksa (latar `kristal`).
- **Benteng Goblin (Lv8, Tahap 8)** — keputusan sementara Claude, perlu ditinjau pemilik:
  - Ke **timur** (kanan), 76×19: halaman luar → lorong jebakan → ruang penjagaan (tuas & pintu besi, peta di balik jeruji) →
    mesin perang (meriam) → arena. Tanpa persinggahan istana sesudahnya.
  - **Jebakan duri = lajur bergantian**, bukan petak acak: lajur selebar 2 petak supaya bot (dan jempol di HP) punya tempat
    aman yang jelas; telegraf `garis` biasa, jadi bot menyingkir tanpa aturan khusus. Hanya melukai pahlawan.
  - Tuas & pintu besi memakai ulang pelat & pintu gua.js (sekali tarik, satu orang cukup). Meriam = musuh diam yang menembak
    lajur; hanya menembak bila lajurnya cukup panjang (`boleh`).
  - **Goblinator** (dikemudikan Raja): Tinju Mesin (area dekat), Roket Goblin (1→3 di posisi pemain), Gilas (melaju lurus di
    jalurnya). Di 66%/33% **Perisai Uap**: kebal, cincin uap di sekeliling mesin; tarik kedua tuas `v` di tepi arena →
    pemberat jatuh, mesin **macet** `MACET.lama` dtk dan menerima kerusakan ×`MACET.pengali`. Beda dari fase kebal lain:
    menyelesaikan fase memberi jendela serang, bukan sekadar mengakhiri kebal.
  - Kalah → boneka `rusak` (mesin ambruk berasap, `d.rusak`), bukan konfeti/dimurnikan. Di `bos[8]` aksi `rajaKeluar`
    memindahkan reruntuhan ke `L.bosRuntuh` dan memunculkan boneka Raja pusing; `kabur` memakai efek Lv2.
  - Pembicara `raja` juga mencari `goblinator` (`TOKOH.raja.jenisLain`). Baris `tanpaBadan` = kamera tidak menuju badan
    ("AKU MENDENGARNYA!" dari kejauhan). Baris "Sambutan kerajaan" NASKAH dipindah ke awal `catatan[8]` (di dalam benteng,
    bendera mahkota terlihat), bukan adegan peta. "Memahami jaringan tugu" → "memahami semua tugu" (§1.2).
- **Pulau Awan (Lv9, Tahap 8)** — keputusan sementara Claude, perlu ditinjau pemilik:
  - Ke **timur** lagi, 78×21: gugusan pulau di atas lautan awan. Awan = petak `~` yang tetap padat: tema cerah, tidak ada jatuh/mati.
  - **Arus angin** hanya ke timur (membantu maju, menghambat saat kembali). Arus berlawanan di jalur utama + dorongan musuh +
    menghindari petir membuat bot solo macet; arus 40 px/dtk, bukan 62.
  - **Petir** di zona 3, tiang penangkal = tempat berlindung (pola pilar Lv5 / bongkah es Lv7, tetapi berupa radius). Semua
    petir (zona, Roh Petir, Fajar) lewat `petirDi` supaya aturannya satu.
  - **Musuh yang tidak terbang di peta pulau.** Musuh darat berjalan lurus (tanpa cari jalan) dan musuh `jaga` yang terbang
    mundur ke atas awan: tak terjangkau Ksatria. Roh Petir karena itu tidak terbang; hanya Elang (menukik ke pemain) dan Fajar yang
    terbang.
  - **Fajar**: Kepak Badai, Petir (1→3), Tukik (jalur, boleh melintasi awan). Di 66%/33% **Mata Badai**: kebal & melambung, badai di
    luar lingkaran tenang yang berputar. Semua pahlawan berdiri bertahan bersama di dalamnya 3 dtk → **terhempas** (pakai `e.macet`/
    `MACET` Lv8: ×1,5 selama 3,5 dtk). Satu fase kebal yang menuntut berkumpul, bukan berlindung/memecah/menarik.
  - Bot mengikuti pemimpin juga mengecek **jalur badan** (`jalanLurusBebas`), bukan hanya pandangan: air/awan tidak menghalangi
    pandangan, dulu bot menabrak tepi pulau selamanya.
  - Persinggahan `singgah[9]` di halaman istana (latar `istana`, Gerbang tertutup): Kirana menjelaskan tugu terakhir membuka Gerbang.
- **Benteng Kelabu (Lv10, Tahap 8)** — keputusan sementara Claude, perlu ditinjau pemilik:
  - Ke **barat** (tugu pusat kedua), 78×24: gerbang benteng → Halaman Kabut (pusaran) → menara runtuh → arena; di bawah arena
    ruang penelitian (tangga `e`, meja, portal `O`) yang baru terbuka setelah bos. Tanpa persinggahan istana.
  - **Pusaran Kabut** = tarikan lembut + inti yang melukai kecil, bukan status baru (Lv10 sudah punya cukup mekanik di bos).
  - **Tugu tanpa bos penjaga** (CERITA §5): zona bos baru aktif setelah rangkaian jebakan; boneka Sang Pemudar baru dibuat
    saat segel pecah (`siapkanBosTidur` menunggu `L.segel.pecah`). Kumpul ulang setelah tumbang langsung bangun, tanpa jebakan.
    Arena Tester tanpa "Putar cerita" langsung memecahkan segel.
  - **Sang Pemudar** (tiga fase NASKAH): bayangan Penjaga (bukan Penjaga asli, CERITA) bergiliran Tirta → Senja → Himawan →
    Fajar, paling banyak 1 (tim ≥3: 2) sekaligus; 66% **Pudarkan Arena** (+ Gelombang Kabut, lajur radial); 33% **Jantung
    Kabut**: kebal, empat titik penjuru (warna Penjaga) dinyalakan dengan berdiri 1,2 dtk; satu orang cukup (solo/bot), lalu
    rentan ×`MACET.pengali` sampai kalah. Pertahanan Penjaga hanya tekanan cerita, bukan batas waktu.
  - Kalah → boneka `lemah` (Kabut mengerut). `adeganArkaLv10`: Arka muncul (`L.arka`, pembicara `arka`), menyerap Sang Pemudar
    (`serap`/`lenyap`, tidak ada sisa), lalu berjalan ke tangga. Level selesai di portal, bukan saat bos kalah; judul ringkasan
    bukan "tamat". Membuka Lv11 dan inset "Dimensi Perbatasan" di peta = milestone Lv11.
- **Pilihan upgrade dua langkah** (permintaan pemilik 18-12-2026): ketuk ikon = sorot dan baca detail (nama, keterangan penuh,
  tokoh dengan wujud sesudahnya), PILIH atau ketuk ikon yang sama lagi = pilih. Dulu tiga kartu sejajar di satu kuadran: keterangan
  terpotong dan sekali ketuk langsung terpilih. Keyboard atas/bawah + skill (22-12-2026, mengikuti daftar tegak); HP ▲ ▼ PILIH (dulu tiga tombol
  jalur, tanpa Warisan). Petunjuk kontroler di luar panel detail supaya keterangan muat di layar HP kecil.
- **Siluet Sang Pemudar di prolog** (ide pemilik 18-12-2026): baris pertama = dalang di belakang empat Penjaga, baris "Kini, Kabut
  Kelabu kembali" = sepasang matanya di kabut. Bentuknya sengaja sama dengan bos Lv10 supaya dikenali. Sosok di cermin Lv4 tetap
  berjubah (berbeda dari Sang Pemudar) sebagai petunjuk halus ke Arka.
- **Layar akhir** (`#akhir`) muncul pelan dan tombolnya baru aktif setelah `JEDA_AKHIR` (kelas `tunda`): ketukan
  terakhir dialog menang dulu langsung mengenai MAIN LAGI (laporan pemilik 14-12-2026).
- **Lendi** ikut di dunia sejak Level 2 (dibebaskan di adegan bos L1), hanya hiasan: mengekor tim, menjauhi musuh.
  Saat zona tempur aktif (termasuk bos) ia bersembunyi di luar kotak zona (`titikSembunyiLendi`, dipilih sekali per
  zona; zona yang mencakup titik mulai → titik bebas terjauh dari tengah zona), meringkuk di balik batu (`q.ngumpet`),
  lalu menyusul tim setelah zona beres (usul pemilik 19-12-2026: Lendi hanya ikut saat sudah aman).
  Terhalang → `arahJalan` seperti bot; tak maju 1,2 dtk atau terlalu jauh → `lendiLoncat` (posisi logika langsung
  pindah, gambarnya menempuh busur `q.loncat` memakai jam gambar, jadi tetap jalan saat dunia berhenti). `mulaiTugu`
  meloncatkan Lendi ke samping tugu, karena selama sinema/dialog `updateLendi` tidak jalan dan dulu ia tertinggal di
  luar kabut (laporan pemilik 14-12-2026).
- **Tanda bangkit & transformasi upgrade** (sinema.js `TANDA_BANGKIT`, `POSE`): bola cahaya dari tugu mengisi penuh
  nyawa tiap pahlawan saat tiba dan membangkitkan yang masih tumbang. Lalu muncul
  lingkaran rune + `bintangPenjuru` (lambang Tanda), lalu setelah memilih upgrade pahlawan digambar dengan wujud LAMA
  (`p.poseLv`, dibaca `gambarPemain`) sampai kilat, baru wujud baru, supaya perubahan rupa terlihat. `p.poseAngkat`
  = tinggi terangkat. Bunyinya khusus (`tandaNaik`, `tandaTiba(i)`, `tandaPuncak`, `ubah`; `Snd.main(nama, arg)`),
  bukan `tanda` yang dipakai sebagai bunyi peringatan serangan musuh.
- **Upgrade Lv3.** Zirah Emas mempertahankan pengaman fatal baseline sebagai parameter sementara. D12
  mendefinisikan perlindungan damage dan status aktif. Lihat `PROGRESS.md` untuk keputusan tuning ini.
  Bunga Kehidupan: selama `p.bungaT` berjalan tokoh belum dihitung tumbang (cek kalah di main.js), supaya tim satu
  orang tidak langsung kalah. Kamuflase: bos tetap mengincar pemain tersamar bila tak ada sasaran lain (bos tidak
  boleh diam selamanya melawan Pemanah solo). Kedip memakai `dalamBahaya`, jadi berlaku juga untuk jalur ombak.
- **Air pasang-surut tidak melukai**, hanya menyeret ke darat terdekat (`hanyutkan`): tujuannya mengubah jalur dan
  memutus pulau, bukan menghukum. Bot meninggalkan pasir basah sejak fase `tanda`. Musuh `renang` (kepiting) tidak
  terhalang air dan digambar setengah terendam.
- **Pemilihan jurus bos** memakai `pilihSeranganMusuh` setelah cooldown normal dan mengikuti sasaran, jarak,
  serta halangan. Jika ada alternatif, lewati jurus terakhir dan utamakan jurus di luar tiga pilihan terakhir.
  Terjang Raja Goblin memeriksa jalur badan ke tepi sasaran. Titik mendarat juga menjadi pusat telegraf dan benturan.
  `panjangOmbak` Tirta memotong lajur pada kontak pertama muka ombak dengan penghalang. Telegraf, animasi dan damage
  memakai lajur yang sama. Cangkang di 70% dan 40% HP dipicu `TIAP.tirta` antara jurus tanpa mengubah riwayat serangan.
  Cangkang selesai lebih cepat bila semua anak kepiting kalah. Filter **Aksi bos** di Arena Tester melihat urutan jurus.
- Tema cerah: monster kalah jadi konfeti, bukan mati. Bos dengan `kabur` (Raja Goblin) tidak meledak konfeti: ia jadi
  boneka pusing, lalu berlari keluar (efek `kabur`) saat baris naskah `aksi:'kabur'`, sesuai cerita (ia kembali di level lain).
- **Warna pudar** per zona belum beres (komposit `saturation` dengan Path2D per zona, tiap petak milik zona terdekat),
  pulih saat zona beres. Path2D tidak ada di Node: `L.pudar=null`, tidak digambar.
- Pemicu upgrade sebelum bos dan aktivasi kotak zona bos dilewati bila `L.tugu` ada; uji alur tugu: `sim21`
  (4 bot tamat L1/L2 lewat tugu, arena tertutup, bot ikut pemimpin manusia, tumbang → kumpul ulang); rintangan: `sim22`; cerita: `sim24`; sinema/poles: `sim25` (urutan mode tugu L1/L2, proyeksi, fokus, musik bangun, boneka, Lendi, kumpul ulang); upgrade Lv3: `sim26` (kerusakan dengan vs tanpa fitur, Zirah, Kamuflase, Kedip, Bunga); Lendi & transformasi: `sim28` (Lendi terhalang sampai ke tim, masuk lingkaran tugu, wujud lama→baru); Level 3: `sim27` (siklus pasang,
  hanyut, tabrakan `p`/`r`, fase Tirta, bot tamat di semua kesulitan & ukuran tim); Level 4: 5 tes "Level 4 · …" di harness
  permanen + `--matriks` menambah "Matriks Lv4" (12 kombinasi, benih 3300 + 10·jumlah + kesulitan); Level 5: 5 tes
  "Level 5 · …" + "Matriks Lv5" (benih 3400 + 10·jumlah + kesulitan); Level 6: 6 tes "Level 6 · …" + "Matriks Lv6" (benih 3500 + 10·jumlah + kesulitan); Level 7: 5 tes "Level 7 · …" + "Matriks Lv7" (benih 3600 + 10·jumlah + kesulitan); Level 8: 5 tes "Level 8 · …" + "Matriks Lv8" (benih 3700 + 10·jumlah + kesulitan); Level 9: 5 tes "Level 9 · …" + "Matriks Lv9" (benih 3800 + 10·jumlah + kesulitan); Level 10: 5 tes "Level 10 · …" + "Matriks Lv10" (benih 3900 + 10·jumlah + kesulitan); Level 11: 7 tes "Level 11 · …" + "Matriks Lv11" (benih 4000 + 10·jumlah + kesulitan; fase Tahan diuji dengan `lukaiMusuh` langsung tiap frame); musik: `sim23` (AudioContext tiruan mencatat oscillator; `setInterval` ditangkap lalu dipanggil
  manual sambil memajukan `currentTime`).

- **Dimensi Perbatasan (Lv11, Tahap 8)** — keputusan sementara Claude, perlu ditinjau pemilik:
  - Ke **timur**, 100×22, tanpa tugu (`adaJatahTugu`: jatah awal = akhir = 10, tanpa upgrade di level). Zona bos dimulai lewat adegan
    pertemuan, bukan kotak zona saja.
  - Ruang hampa tetap padat (tema cerah: tidak jatuh/mati); jembatan padam juga hanya menggeser ke darat. Portal pendek memindahkan
    **seluruh** rombongan supaya tidak ada yang tertinggal di pulau lain (kamera satu layar).
  - Arka memakai ulang pola fase kebal/panggilan (Lv4 bayangan, Lv10 Gelombang Kabut & pusaran) + perisai sesaat, supaya bos terakhir
    merangkum perjalanan. Ilusi tidak bertanda Tanda di tangan (rupa `tanpaTanda`).
  - **Ledakan Hampa** (`LEDAKAN_HAMPA`): pahlawan terlempar & tumbang SEBELUM dialog Arka-Hampa, supaya kekalahan terasa (pemilik 19-12-2026).
    Arka melayang dulu ke tengah arena (`L.bosXY`, tempat `arkaBelenggu` nanti) dan kamera tepat di dirinya. Setelah berubah
    (`L.hampa.b >= 1`) aliran Hampa digambar liar. Keempat Penjaga disorot satu per satu (`PENJAGA_DATANG`), dialognya dipecah
    (`hampa`/`penjaga`) supaya sinema bisa disisipkan.
  - **Akhir** (pemilik 19-12-2026): sebelum belenggu putus Arka menghimpun kekuatan (aura, kilat, rantai menegang), Penjaga lalu
    tergeletak pusing (`o.pusing`). Kristal terpasang → retakan melebar & menyedot, Arka lenyap (`ARKA_TERSEDOT`) → dimensi runtuh,
    semua lari, potong ke portal pulang, masuk satu per satu, portal hancur (`DIMENSI_RUNTUH`). Kabur berupa sinema, bukan
    dimainkan, supaya pemain tidak bisa gagal di detik terakhir.
  - **Penjaga seukuran bos** (`SKALA_PENJAGA`, pemilik 19-12-2026). Tidak muat di zoom terjauh biasa, jadi selama fase Tahan
    `aturKamera` ikut membingkai mereka (`bingkaiPenjaga`, zoom boleh sampai `ZOOM_PENJAGA` × batas biasa) dan Penjaga Utara/Selatan
    5 petak dari Arka. `G.fokus.lebar` = sinema boleh mundur melewati batas zoom (wide shot segel pecah).
  - **Gelombang Hampa** = satu-satunya sumber stun ke pahlawan (pemilik 19-12-2026): jurus Arka terbelenggu lewat `TIAP.arkaBelenggu`
    (bukan daftar `serang`), stun semua tanpa damage, Arka diam selama stun (`pulih`), menunggu telegrafnya sendiri habis dulu.
    Imun stun (Zirah Emas, Berkah Perisai) menangkal. Pahlawan pusing di sinema segel pecah = `p.pusingSinema` (gambar saja).
  - **Kredit** (`ADEGAN_KREDIT`, pemilik 19-12-2026): sinema bertahan (`def.tahan`, sinema.js) supaya ilustrasi monumen & patung Lendi
    tidak hilang karena sekali ketuk. Ketuk = mempercepat, Lewati = ke penutup, penutup ditutup hanya oleh ketukan setelah jeda. Teks di
    `CERITA.kredit`; tim & perjalanan diisi otomatis. Ketukan layar/tombol skill/HP diteruskan ke `G.sinema.ketuk`/`lewati` (input.js,
    kontroler.js). Dilewati tanpa pemain manusia atau tester tanpa "Putar cerita".
  - **Ending** (21-12-2026): pamitan di Gerbang dulu, baru epilog bergambar sesuai kalimat (latar `pulih`). Alat Arka (`A`) di timur
    laut arena, tidak sejajar titik Fajar, supaya Lendi di alat (adegan `lupa`) tidak tertutup Penjaga ukuran penuh.
  - **Fase segel** tanpa bar HP dan tanpa game over (`e.d.abadi`: damage ditampung di `e.serap`). Kemajuan = damage dibanding porsi
    nyawa Arka; tiap tahap dunia dijeda dan Lendi disorot (`sorotLendi`). Tahap akhir segel pecah (`SEGEL_PECAH`) dan Arka BEBAS dulu,
    baru Lendi beraksi (ide pemilik: disangka Arka menang). Penjaga ikut menyerang (`updateSerbuPenjaga`)
    hanya untuk menunda jurus Arka, tidak memajukan Lendi, supaya peran pemain tidak diambil alih.
  - Ratu tidak tampil di dalam dimensi (CERITA §9); kamera ke alat lewat baris `fokus`. Ucapan pendek selama bermain = gelembung kata,
    bukan adegan, supaya level panjang tidak sering berhenti.
  - Menu: inset Lv11 baru tampil setelah Lv10 tamat (atau sedang dipilih), anti-spoiler. Galeri masih menulis 10 level.
- **Tempur padat (pemilik 19-12-2026)**: `KURVA_LEVEL` menaikkan jumlah/nyawa/damage per level karena kekuatan pemain menumpuk
  sementara musuh dulu tetap. Musuh muncul bergerombol (upgrade area punya sasaran), sisa ≤3 mencari tim lewat BFS + panah tepi layar
  (level tidak terasa kosong), dan mulai Lv4 tiap gelombang punya penembak (`PENEMBAK_LEVEL`) supaya upgrade tangkis/pantul terasa.

## Menambah konten
- **Peran:** entri di `PERAN` + aksesori di `GAMBAR_PERAN`. Serangan/pasif/skill jenis baru → `SERANG`/`PASIF`/
  `SKILL` + aturan bot di `BOT_SKILL`. Bot otomatis menyerang (jarak ideal diambil dari `serang.jarak`).
- **Upgrade:** entri baru di `UPGRADE[peran][jalur]` (Lv3 = elemen ke-3). Angka cukup lewat `serang/skill/pasif/stat`;
  perilaku baru = `fitur: 'nama'` + kodenya di entitas.js; wujud di GAMBAR_PERAN (`lvR`). Kartu, pohon, dan jatah
  otomatis mengikuti panjang array.
- **Warisan Legenda (upgrade spesial):** efeknya = `fitur` di entri `WARISAN[peran][pasangan]` (data-upgrade.js); `pasangKuat`
  memasangnya lewat `daftarUpgrade` bila syarat terpenuhi. Angka di `ATURAN_REGULER`. Rupa membaca `RUPA.lv.warisan`
  (mis. `mentariR`, `WARNA_BADAN_WARISAN`, `PALET_WARISAN`, `RUPA_WARISAN`). Entri tanpa `fitur` = belum aktif (panel tester menandai
  "belum aktif"). **Keduabelas sudah aktif** (18-12-2026). Penjaga Benteng: Putaran tetap jalan lalu kubah (`pasangKubah`, `ledakKubah`), bukan mengganti Putaran (pemilik 19-12-2026). Pendekar Mentari ada di entitas.js (`lepasGelombangMentari`, `p.mentariT`);
  sebelas lainnya di `warisan.js`, dipanggil dari titik kait entitas.js yang memeriksa `p.fitur.has('…')`: petir ketiga (`badai`),
  Putaran (`badai`, `benteng` → kubah), tangkis/pantul (`benteng` → `hembusBenteng`), `pecahKristal` (`rimba`, `bintang`), Hujan
  Panah (`bintang`, `hutan`), Kamuflase (`hutan`), Kedip (`waktu`, `naga`), Gelembung pecah (`naga`), Meteor (`bintangJatuh`,
  `waktu`), Tombak (`pendeta`, `druid`), aura (`pendeta`), Berkah & Taman (`druid`, `peri`), `updateBangkit` (`peri`). Yang berjalan
  sendiri: `updatePemainWarisan` (per pemain: jebakan jejak, naga, meteor kecil, badai hijau, kubah) dan `updateWarisan` (main.js,
  sebelum `updatePeluru`: zona waktu, akar, jejak bintang, kubah membelokkan proyektil, peluru ber-`kejar`). Warisan berpasangan Skill
  mengganti teks skill dengan namanya (`namaSkill`). Sayap Peri = fungsi halang `sayapPeri` di `gerakkan` (air & pasir pasang bisa
  dilewati, lautan awan Lv9 tidak) + kebal pasir isap, lumpur, es licin, dan arus pasang.
  Revive otomatis Peri (`periDekat`) memakai jangkauan aura pulih yang terlihat (`ps.jarak`), bukan angka terpisah: dulu
  110 px < aura 135 px sehingga teman di tepi aura tidak bangkit. Petak kristal `c` digambar di semua level (dulu hanya
  gaya `gua`, sehingga 9 kristal Lv11 padat tapi tak terlihat).
  **Upgrade rahasia** (22-12-2026) = pasangan keempat `RAHASIA = 'ADS'` di `PASANGAN_WARISAN` (syarat ketiga jalur Lv3),
  jadi semua alur Warisan (opsi, snapshot, tester, kredit, Tanda, `namaSkill`) ikut tanpa cabang khusus. `fitur`-nya berupa
  daftar ketiga fitur Warisan (`pasangKuat` menerima string atau array). Bot/slot kosong menyaring lewat `opsiBot` (ui.js).
  Gaya kartu `GAYA_RAHASIA` (✦, "Puncak Legenda"). Rupa: `RUPA_WARISAN[peran].ADS` = cincin tiga warna + hiasan AD; Ksatria
  memakai rupa Mentari (`mentariR`). Kubah & Restu Mentari tidak bertumpuk (`lukaiPemain`, potongan terbesar).
  Naga (22-12-2026): `p.naga.mode` orbit → sambar (singgah `diam` dtk di tiap musuh, lalu musuh terdekat lain yang belum
  di `n.disambar`; sasaran tunggal → `n.tembus` = titik di seberang, supaya badan menyapu bos berulang) → pulang;
  posisi kepala `n.x/n.y`, badan = `n.jejak`; sentuhan kepala ATAU badan = luka berkala per musuh. Naga biru = peluru
  lurus ke titik (umur = jarak/laju, meledak saat umur habis), tidak memakai `kejar`. Rupa naga `gambarNaga` dipakai orbit
  dan peluru. Pencapit (Hujan Perangkap & Jebakan Rimba) berfase `f.injak` → `f.tutup` di `picuPerangkap(f, dt)`:
  jepitan menunggu `perangkap.tunda` supaya musuh lain sempat ikut menginjak, lalu mengenai semua musuh di atasnya.
  Jeratan Penjaga Hutan: area `akarHutan` ada di lapisan bawah (tertutup badan musuh), jadi lilitan sulur di badan
  musuh adalah efek terpisah `jeratAkar` (ikut musuh, bukan EFEK_BAWAH).
- **Musuh:** entri di `MUSUH` + `GAMBAR_MUSUH`; serangan baru di `SERANGAN_M` (`mulai` memasang telegraf, `lepas`
  saat ancang-ancang habis, `tiap` selama serangan, mis. lompatan Raja Goblin); cara gerak baru di `GERAK`.
  Bos memanggil anak buah lewat `panggilBantuan` di `TIAP`.
- **Level:** objek baru di `LEVEL` (peta landscape; tinggi ±15–30, lebar 64–72) dengan `gaya` bila ingin palet lain. Arah
  utama mengikuti peta dunia tetapi boleh belok; level awal boleh mulai ke kanan (keputusan pemilik 17-12-2026,
  PETA_ARUNIKA §3.1). Membalik/memutar peta lama = ubah juga kotak zona dan koordinat tetap di uji.
  Gerbang angka k menutup jalan keluar zona ke-k. Zona terakhir `bos: true`. Menu & tombol LANJUT otomatis
  mengikuti panjang `LEVEL`. Cek peta dengan flood fill dari `S` (semua petak non-pohon/air terjangkau; peta berair pasang: cek saat surut DAN pasang).
- **Kontroler baru:** entri di `KONTROLER` (+ isi `IN[s]` di `bacaInput`). Logika tidak membaca sentuhan.

## Resep uji
- Stabilisasi A1–A6 punya regresi yang dapat dijalankan dengan `node empat-penjuru/uji/stabilisasi.cjs` dari root.
  Opsi `--edge` menguji halaman di Edge dan `--matriks` menjalankan matriks bot. Cakupan dan hasil ada di `PROGRESS.md`.
- **Headless Node:** muat file sesuai urutan `<script src>` ke satu `vm` context, palsukan `document`
  (`getElementById`/`createElement` → elemen palsu, `getContext` → Proxy no-op dengan `measureText`),
  `innerWidth/innerHeight` (landscape, mis. 800×400), `localStorage`, `performance.now`. Lalu
  `G.kontrol=['bot','bot','bot','bot'];
  segarkanSlot(); G.peran=[]; mulaiLevel()` dan panggil `update(1/60)` ribuan kali: 4 bot memainkan level sampai
  `G.mode==='akhir'`. Atur juga `G.levelIdx`, `G.kesulitan`, `resetUpgrade()` sebelum `mulaiLevel()`. Dengan
  semua slot bot, layar upgrade dipilih bot langsung; dengan manusia, sim tertahan di `G.mode==='upgrade'`.
  Uji sentuhan: tangkap handler `addEventListener` kanvas lalu kirim event pointer palsu (sertakan `type`, dipakai
  deteksi ketuk). Bot menghindar terlalu sempurna; untuk menilai kesulitan, matikan penghindaran (kosongkan `bahaya`
  sementara selama `botUpdate`).
- **Screenshot:** jangan menimpa `langkah` (Edge headless baru mencetak kanvas bila loop `requestAnimationFrame` tetap
  hidup; timpa `update`/`render` saja). Salin `index.html` ke scratchpad, ganti `src` jadi absolut + `?v=<waktu>`, sisipkan skrip
  (mis. `G.kontrol=['sentuh','kb2','sentuh','bot']; segarkanSlot(); mulaiPilih();`), lalu Edge headless **900×420**
  (HP mendatar) lewat PowerShell `Start-Process -Wait` (tanpa `-Wait` file PNG belum jadi).
- Harness permanen `uji/stabilisasi.cjs` dengan `--edge` harus dijalankan **dari PowerShell**: dari Git Bash, `msedge --dump-dom`
  tidak mengeluarkan apa pun dan kedua smoke Edge gagal palsu (17-12-2026).
- Uji klik nyata di Edge: `--dump-dom` dipanggil dari Node (`spawnSync`, seperti harness), bukan langsung dari
  PowerShell (keluaran kosong). Hasil ditulis ke `<pre id="hasil">`, ambil kecocokan terakhir.
- HP sebagai kontroler belum bisa diuji headless di game ini; resep uji pad ada di `../pad/CLAUDE.md`.

## Riwayat uji HP
- 19-12-2026 masukan pemilik: kurva per level, gerombolan, penembak, sisa musuh mencari tim + panah, Penjaga Benteng Putaran+kubah,
  peringatan Ratu Lv10, ledakan Hampa & fase segel baru Lv11: lulus harness + matriks + screenshot Edge; **belum diuji di HP**.
- 18-12-2026 Level 11 Dimensi Perbatasan (jembatan energi, portal pendek, Arka 3 fase, fase Tahan, ending sampai TAMAT, inset menu,
  2 lagu): lulus harness + matriks Lv11 + screenshot Edge; **belum diuji di HP**.
- 18-12-2026 keduabelas Warisan Legenda aktif (sebelas baru di warisan.js, rupa masing-masing): lulus harness (uji per peran +
  smoke 12 Warisan × musuh aktif) + screenshot rupa & efek; **belum diuji di HP**, angka masih sementara.
- 18-12-2026 pilihan upgrade dua langkah (tugu & tahap kartu, HP ◀ ▶ PILIH) + siluet Sang Pemudar di prolog: lulus harness +
  screenshot Edge 900×420 & 740×360; **belum diuji di HP** (sentuh asli & HP sebagai stik belum dicoba).
- 18-12-2026 Warisan K-AD Pendekar Mentari + pilihan Warisan di panel Arena Tester: lulus harness + screenshot tester;
  **belum diuji di HP** (pemilik akan mencoba lewat tester).
- 18-12-2026 Level 10 Benteng Kelabu (pusaran Kabut, tugu tanpa bos penjaga + jebakan Gerbang, Sang Pemudar 3 fase + Jantung
  Kabut, Arka & ruang penelitian sampai portal, 2 lagu): lulus harness + matriks Lv10 + screenshot Edge; **belum diuji di HP**.
- 18-12-2026 Level 9 Pulau Awan (lautan awan, arus angin, petir & tiang penangkal, 3 musuh, Fajar + Mata Badai, adegan petunjuk
  Arka & persinggahan istana, 2 lagu; bot mengikuti pemimpin mengecek jalur badan): lulus harness + matriks Lv9 + screenshot Edge;
  **belum diuji di HP**.
- 18-12-2026 Level 8 Benteng Goblin (jebakan duri bergantian, tuas & pintu besi, peta di balik jeruji, 3 musuh, Goblinator +
  Perisai Uap & tuas arena, adegan Raja yang ditipu, 2 lagu): lulus harness + matriks Lv8 + screenshot Edge; **belum diuji di HP**.
- 18-12-2026 Level 7 Puncak Salju (es licin, longsoran & bongkah es, 3 musuh, Himawan + Badai Salju, adegan sketsa & persinggahan,
  2 lagu): lulus harness + matriks Lv7 + screenshot Edge; **belum diuji di HP**.
- 17-12-2026 Level 6 Rawa Kunang (lumpur, gelap & kunang-kunang, akar hidup/root, 3 musuh, Beringin + Padamkan Cahaya, adegan
  kristal & aliran, 2 lagu): lulus harness + matriks Lv6 + screenshot Edge; **belum diuji di HP**.
- 17-12-2026 Level 5 Gurun Emas (pasir isap, badai pasir & petak teduh, 3 musuh, Senja + Badai Senja, adegan sampai
  persinggahan istana, 2 lagu): lulus harness + matriks Lv5 + screenshot Edge; **dicoba pemilik di HP: OK** (17-12-2026).
- 17-12-2026 pemilik menguji di HP: Level 4, lag bayangan (sudah tanpa `ctx.filter`), tombol Ulangi level → OK.
- 17-12-2026 Level 4 Gua Kristal (kristal pemantul, pelat & pintu, catatan lama, 3 musuh, Cermin Kelabu + bayangan,
  adegan, 2 lagu): lulus harness + matriks Lv4 + screenshot Edge; **belum diuji di HP**.
- 14-12-2026 upgrade Lv3 + Level 3 Pantai Karang (pasang-surut, 4 musuh baru, Tirta, adegan, 2 lagu): lulus
  sim12/14/17/21–27 + screenshot; **belum diuji di HP**.
- 14-12-2026 laporan pemilik: angka pulih pecahan (hati/buah), Lendi tertinggal saat kumpul di tugu, efek Tanda
  bangkit terlalu sederhana → diperbaiki (sim28 + screenshot); **belum diuji ulang di HP**.
- 13-12-2026: versi pertama (1 level) dites pemilik, "bagus".
- Belum diuji di HP: ketuk 2× / skill, layar upgrade, Level 2, kesulitan Normal & Sulit.
- 13-12-2026 langkah 2+4 (pohon upgrade, jatah, reset, transisi, upgrade unik Lv1–2): lulus uji headless +
  screenshot; **belum diuji di HP**.
- 13-12-2026 pemilik menguji langkah 2+4 di HP: upgrade skill hanya terasa pada Penyembuh, Penyembuh terlalu kuat
  (menang lawan bos hanya diam + skill), meteor tanpa efek (ternyata `updateJadwal` tidak pernah dipanggil) → diperbaiki (lihat keputusan di
  atas), **belum diuji ulang di HP**.
- 14-12-2026 adegan cerita (prolog, peta, tugu, setelah bos L1–L2): lulus sim24 + screenshot; **belum diuji di HP**.
- 14-12-2026 poles adegan (sinema, proyeksi Ratu, bos tidur, Lendi, gerak lambat): lulus sim12/14/17/21–25 +
  screenshot; **belum diuji di HP**.
- 13-12-2026 musik (6 lagu + tombol): lulus sim23 + Edge tanpa error; **belum didengar di HP** (keseimbangan volume
  musik vs efek dan bas di speaker HP belum dinilai).
- 13-12-2026 langkah 5 (peta landscape, sarang, angin, buah): lulus sim12/14/17/21/22 + bot solo/duo/4 tamat +
  screenshot; **belum diuji di HP**.
- 13-12-2026 langkah 3 (Tugu Segel di peta lama): lulus sim12/14/17/21 + screenshot; **belum diuji di HP**.
- 13-12-2026 tahap 1 (landscape, kuadran, HUD termometer, layar kontroler, keyboard 1–3, mouse, HP sebagai stik):
  lulus uji headless + screenshot; dites pemilik di HP 13-12-2026: **OK**.
