# Empat Penjuru — rencana pengembangan

Dokumen diskusi pemilik + Claude, mulai 13-12-2026. Status: disepakati; **§8 langkah 1–5 sudah dikodekan 13-12-2026** (termasuk musik); **upgrade Lv3 dan Level 3 Pantai Karang dikodekan 14-12-2026** (draf, belum disetujui); upgrade spesial & level 4–10 belum.
Tanda **[USUL]** = usul Claude yang belum dikonfirmasi pemilik. Tanda **[TANYA]** = perlu jawaban pemilik.
Setelah disepakati, dokumen ini menjadi sumber kebenaran desain. `CLAUDE.md` tetap untuk catatan kode.

## 0. Arah umum
- Tahap sekarang: **bukan menambah level, tapi menyesuaikan sampai nyaman.** Kode tetap 2 level.
  Level 3–10 cukup ditulis di dokumen ini sebagai rencana.
- Total rencana: **10 level**, satu upgrade sebelum tiap bos, jadi 10 upgrade per perjalanan.

---

## 1. Alur layar
```
Judul ─► Pilih kontroler ─► (ada HP?) Koneksi HP ─► Pilih peran ─► Transisi masuk ─► Level
                                                        ▲  (+ pilih/reset upgrade)          │
                                                        │                                   ▼
                                                        │                    Tugu Segel: upgrade ─► Bos
                                                        └──────── Ringkasan ◄───────────────────────┘
```
1. **Menu awal** (disetujui 13-12-2026): pilih level (terkunci/✔ per kesulitan, catatan jatah upgrade bila mulai
   dari level > 1), kesulitan, MULAI, Cara main, ← Galeri. Pilihan "jumlah pemain" dan centang bot **dihapus**.
2. **Pilih kontroler** (disetujui): 4 baris P1–P4, tiap baris memilih
   `Layar sentuh · Mouse · HP · Keyboard 1 · Keyboard 2 · Keyboard 3 · Bot · Kosong`. Tombol "← Kembali" ke menu,
   satu tombol **OK** untuk semua.
   - Jumlah pemain & bot mengikuti pilihan. **Kosong** = tim memang lebih kecil (musuh disesuaikan seperti sekarang);
     **Bot** = rekan komputer.
   - OK aktif bila minimal satu baris memakai kontroler (manusia).
   - Susunan terakhir diingat (localStorage), jadi sesi berikutnya cukup OK.
   - Layar jeda punya tombol **"Ganti kontroler"** untuk pemain yang ikut/keluar di tengah sesi.
3. **Koneksi HP**: hanya muncul bila ada yang memilih "HP sebagai kontroler". QR + kode, tiap slot HP
   menunggu HP-nya tersambung. Lanjut otomatis setelah semua tersambung (atau tombol "lanjut tanpa HP").
4. **Pilih peran**: **selalu ada sebelum tiap level.** Peran dan upgrade dari level sebelumnya terbawa
   sebagai pilihan awal; boleh ganti peran dan reset upgrade (lihat §5.4). Dikendalikan dengan kontroler
   masing-masing.
5. **Transisi masuk**: tokoh yang dipilih di panel mengecil dan terbang ke titik mulai di peta, sehingga
   jelas "tokoh ini milik panel/pemain itu" (§3.4).
6. **Level** → **Tugu Segel** (kumpul, upgrade, bos bangun, arena tertutup) → **Bos** → **Ringkasan** →
   kembali ke Pilih peran untuk level berikutnya.

## 2. Kontroler

| Kontroler | Gerak | Skill | Di layar pilih peran | Boleh dipakai berapa pemain |
|---|---|---|---|---|
| Layar sentuh | seret di wilayah sendiri | ketuk 2× | ketuk ◀ ▶ SIAP di panel | banyak |
| Mouse (pilihan tersendiri, disetujui) | seret (tahan klik) | klik 2× | klik panel | 1 |
| HP sebagai kontroler | seret | ketuk 2× | tombol ◀ ▶ SIAP (+ reset) di HP | banyak (1 HP = 1 pemain) |
| Keyboard 1 | W A S D | **Spasi** | A/D ganti, Spasi = SIAP, W = reset upgrade | 1 |
| Keyboard 2 | panah | **Enter** | ←/→ ganti, Enter = SIAP, ↑ = reset upgrade | 1 |
| Keyboard 3 | I J K L | **O** | J/L ganti, O = SIAP, I = reset upgrade | 1 |

- Tombol skill keyboard disetujui 13-12-2026. **Keyboard 3** disetujui dengan catatan yang tampil di layar kontroler:
  "bisa macet di sebagian keyboard" (banyak keyboard laptop tidak membaca banyak tombol sekaligus/ghosting).
  Untuk 3–4 pemain di depan komputer, sarankan HP sebagai kontroler. Gamepad USB = kemungkinan nanti, belum direncanakan.
- **Tidak bisa bentrok:** Keyboard 1, Keyboard 2, Keyboard 3, dan Mouse masing-masing hanya untuk satu pemain. Di layar
  pilih kontroler, pilihan yang sudah dipakai pemain lain tampil redup.
- Alasan tombol skill: Keyboard 1 duduk di kiri, jempol kiri sudah berada di Spasi saat jari di WASD.
  Keyboard 2 di kanan: Enter dekat tombol panah dan besar. (Pilihan lain: Shift kanan / Numpad 0.)
- **Reset upgrade dengan keyboard:** tekan atas → muncul "Reset upgrade? ↓ batal · [skill] ya".
- **Mouse** memakai cara layar sentuh (seret = jalan, diam = serang, klik 2× = skill), tapi **tidak dibalik**
  walau kebagian kuadran atas. **Disetujui (13-12-2026):** jari dan mouse dibedakan lewat `pointerType`
  (`'touch'`/`'pen'` vs `'mouse'`; touchpad terbaca mouse).
  - Ada pemain "Mouse" → semua kejadian mouse milik pemain itu, di mana pun kursornya; tidak memakai wilayah sentuh.
  - Tidak ada pemain "Mouse" → mouse bertingkah seperti satu jari layar sentuh (seperti sekarang, untuk uji di PC).
  - Di layar menu, mouse dan jari sama-sama bisa mengklik.
- **HP sebagai kontroler**: di permainan sama seperti layar sentuh (seret + ketuk 2× di seluruh layar HP).
  Di layar pilih peran, susunan HP berganti: tombol kiri, kanan, SIAP (+ reset upgrade).
  [TANYA teknis] Perlu dicek apakah `pad/` bisa mengganti susunan HP di tengah sesi dan mengenali
  ketuk 2× di zona gerak; kalau belum, ditambahkan di `pad/` (bukan halaman HP terpisah, sesuai aturan pad).

## 3. Tata layar (landscape)

### 3.1 Layar dikunci landscape, dibagi 4 kuadran
**Disetujui pemilik (13-12-2026):** urutan kuadran **P1 kiri bawah, P2 kanan bawah, P3 kiri atas, P4 kanan atas.**
Alasan: main berdua di satu HP = keduanya di sisi bawah, berdampingan, tanpa ada yang dibalik.
Pemain 3 & 4 baru duduk di seberang.

### 3.2 HUD per kuadran
- HUD menempel di **pojok** kuadran, bentuk **vertikal** (bukan strip horizontal), supaya bagian tengah layar
  (arena) terasa luas. Isi dari pojok ke arah tengah: potret peran berwarna slot, **HP seperti termometer**
  (batang tegak), lingkaran skill "2×", ikon kontroler (👆 / 🖱️ / 📱 / ⌨️1 / ⌨️2), lencana upgrade kecil.
- Kuadran atas + kontroler **layar sentuh** → HUD diputar 180° (dibaca dari seberang meja).
  Kuadran atas + kontroler lain (keyboard, HP, mouse) → HUD tegak normal.
- Kuadran bot: HUD tetap ada, ikon 🤖 menggantikan ikon kontroler. Kuadran kosong: tanpa HUD.
- **Mockup disetujui 13-12-2026:** bola termometer di pojok = potret peran; batang HP mengalir dari pojok ke arah
  tengah (kuadran bawah ke atas, kuadran atas ke bawah); lingkaran skill + ikon kontroler di ujung batang;
  lencana upgrade di samping bola. HP rendah = merah berkedip; tumbang = kelabu + lingkaran bangkit.
```
┌────────────────────────────────────────────────────────┐
│(🏹) ◆◇◇                                     ◆◆◇ (🔥)  │
│ ┃█┃                                               ┃█┃  │
│ ◎2× ⌨️2                                     📱 ◎2×  │
│                     (dunia / arena)                    │
│ ◎2× 👆                                      🤖 ◎2×  │
│ ┃█┃                                               ┃█┃  │
│(⚔️) ◆◆◇                                     ◇◇◇ (✚)  │
└────────────────────────────────────────────────────────┘
```

### 3.3 Wilayah sentuh
- Pemain layar sentuh memiliki kuadrannya sendiri **ditambah kuadran tetangga yang tidak dipakai pemain
  sentuh lain** (kuadran bot, kosong, atau pemain non-sentuh). Kalau hanya satu pemain sentuh: seluruh layar jadi wilayahnya.
- (disetujui 13-12-2026) Aturan bila kuadran kosong bertetangga dengan dua pemain sentuh: utamakan tetangga **satu baris**
  (kiri/kanan), karena duduk di sisi meja yang sama; baru tetangga atas/bawah.

### 3.4 Teks & pengenal pemain
- Teks bersama (banner, judul) **cukup satu**, menghadap landscape normal. Hanya bila ada pemain layar sentuh
  di kuadran atas, ditambah satu salinan terbalik untuk mereka.
- **Banner sistem selama main dibuat singkat dan kecil** (disetujui 13-12-2026): mis. "Jalan terbuka" cukup panah
  kuning, tanpa teks panjang. Sejalan dengan "saat bermain, fokus bermain" (§4.6).
- Pengenal "tokoh ini milik siapa": warna cincin (sudah ada) + transisi masuk dari panel (§1.5) +
  (disetujui 13-12-2026) selama 2 dtk awal level, garis tipis berwarna dari HUD pojok ke tokohnya, dan ikon kontroler kecil
  di atas kepala.

---

## 4. Cerita: "Hikayat Empat Penjuru"
Premis disetujui pemilik 13-12-2026 (fantasi epik, visual tetap cerah; tamat = pulang). Nama tokoh/tempat masih
boleh diganti.

### 4.1 Latar
- Negeri **Arunika**. Seribu tahun lalu hampir ditelan **Kabut Kelabu**, kabut yang memadamkan warna, suara,
  dan kehidupan. Empat **Penjaga Agung** (raksasa purba di empat penjuru) tak mampu menahannya sendiri.
- Penyihir kerajaan membuka **Gerbang Empat Penjuru** dan memanggil pahlawan dari dunia lain. Bersama para
  Penjaga, mereka menyegel Kabut di **sepuluh Tugu Segel**.
- **Kini segel retak.** Kabut kembali, para Penjaga dirasuki Kabut, dan **Gerhana Kelabu** mendekat: bila semua
  tugu padam, Arunika memudar selamanya.

### 4.1a Asal-usul Kabut: Hampa (disetujui pemilik 13-12-2026)
- Di antara dunia-dunia ada **Hampa**: ruang tanpa warna, suara, dan waktu. **Kabut Kelabu = Hampa yang merembes**,
  bukan makhluk, tetapi lapar akan warna. Ia hanya bisa masuk lewat **celah** antar-dunia.
- **Celah pertama dibuka Arunika sendiri:** ±1.200 tahun lalu **Penyihir Agung Arunika** (leluhur Ratu Kirana)
  mencoba membuka gerbang ke dunia lain untuk membuktikan dunia lain itu ada. Gagal: ruang antar-dunia robek, Kabut
  merembes.
- Satu-satunya perbaikan juga lewat Gerbang: pahlawan dunia lain menyeberangi Hampa **tanpa pudar** karena membawa
  warna dunia asalnya. **Warna itulah Tanda Penjuru.** Orang Arunika tak pernah menyeberangi Hampa, jadi tak bisa
  memikulnya.
- **Kabut makan dari kesepian dan keputusasaan.** Makhluk yang sendirian/ketakutan paling mudah dirasuki (Lendi dulu
  tersesat sendirian). Kebersamaan menolak Kabut → dasar cerita tali antar-pemain dan bangkit di dekat teman.
- **Kenapa segel retak sekarang:** Sang Pemudar sendirian seribu tahun; kesepiannya memberi makan Kabut sampai ia
  menjadi jantungnya, lalu dari dalam ia meretakkan tugu demi tugu.
- **Tamat:** Pemudar tak lagi sendirian → jantung Kabut padam; Gerbang membawa semua pulang lalu **menutup celah
  selamanya**. Ratu menebus kesalahan leluhurnya.
- **Rahasia dibuka bertahap:** prolog hanya menyebut "celah"; tengah perjalanan Sang Pemudar membongkar *"leluhur
  ratumu yang membuka celah itu"*; menjelang akhir Ratu mengaku (ia memanggil pahlawan untuk memperbaiki kesalahan
  keluarganya, bukan memanfaatkan mereka).

### 4.2 Yang mengundang, tujuan, dan janji pulang
- **Pengundang: Ratu Kirana**, ratu terakhir Arunika, keturunan penyihir pemanggil. Ia membuka Gerbang Empat
  Penjuru dengan sisa kekuatan kerajaan. Ia juga pemandu sepanjang permainan: suaranya terdengar lewat Tanda di
  tangan pahlawan (gelembung kata pendek di dalam dunia).
- **Tujuan undangan:** nyalakan kembali **sepuluh Tugu Segel**, murnikan para Penjaga, dan segel Kabut sebelum
  Gerhana Kelabu.
- **Janji pulang** (disampaikan jelas di prolog): *"Gerbang hanya bisa dibuka lagi dengan kekuatan sepuluh tugu yang
  menyala. Nyalakan semuanya, dan gerbang akan membawa kalian pulang."*
  - Tiap tugu yang menyala **mengisi Gerbang** (tampil di peta perjalanan, mis. 3/10). Jadi kemajuan permainan =
    menyelamatkan Arunika **dan** mendekat ke rumah.

### 4.3 Tanda Penjuru (dasar mekanik upgrade)
Hanya jiwa dari dunia lain yang bisa memikul **Tanda Penjuru**, lambang bercahaya di tangan pahlawan. Orang Arunika
yang menyentuhnya hangus. Menyalakan tugu membangkitkan Tanda satu tingkat.

| Mekanik | Dalam cerita |
|---|---|
| Upgrade di tugu | Tanda bangkit: **Tanda Pedang** (ofensif), **Tanda Perisai** (defensif), **Tanda Bintang** (skill) |
| 12 peran spesial | **Warisan Legenda**: Tanda yang matang membangkitkan kekuatan salah satu dari 12 pahlawan pemanggilan seribu tahun lalu |
| Bos | Penjaga Agung yang dirasuki Kabut; bangun saat tugu menyala, arena ditutup dinding kabut |
| Bos kalah | Penjaga dimurnikan (tidak dibunuh) dan bersumpah membantu; wilayah kembali berwarna |
| Monster jadi konfeti | makhluk yang dirasuki Kabut terbebas |
| Tali antar-pemain | **Sumpah Gerbang**: pahlawan datang bersama dan hanya kuat selama bersama |
| Bangkit di dekat teman | Tanda saling menguatkan; pahlawan tumbang hanya memudar |
| Semua tumbang | Gerbang menarik semua kembali ke tugu/pos terakhir |
| Bot | **dianggap pahlawan biasa** di cerita (keputusan pemilik 13-12-2026), bukan tokoh khusus |
| Ganti peran / reset upgrade | menempa ulang Tanda di depan tugu (layar pilih peran) |

### 4.4 Penjahat: Sang Pemudar
- Pemimpin Kabut. Sepanjang perjalanan hanya terlihat sekilas (bayangan di balik kabut, suara mengejek).
- **Rahasia:** ia pahlawan pemanggilan seribu tahun lalu. Di pertempuran terakhir dulu, Kabut merusak Gerbang.
  Ia **bertahan menahan Gerbang** agar teman-temannya bisa pulang, lalu terkunci di Arunika. Berabad-abad sendirian,
  Tanda-nya memudar jadi kelabu, dan ia menjadi inti Kabut itu sendiri.
- **Ketegangan tengah cerita** (sekitar Level 5–7): ia mulai berbicara kepada pemain. *"Ratu juga menjanjikan
  pulang kepadaku."* Pemain dibuat ragu: apakah Ratu Kirana jujur?
- Jawaban: Ratu tidak berbohong. Janji itu dulu gagal karena Gerbang dirusak Kabut, dan Ratu menyimpan rasa
  bersalah leluhurnya. Kali ini Gerbang dijaga para Penjaga yang sudah dimurnikan.

### 4.4a Golongan musuh (disetujui pemilik 13-12-2026)
| Golongan | Contoh | Saat dikalahkan |
|---|---|---|
| 🌿 **Dirasuki Kabut** (bukan jahat) | lendir, jamur, tawon, Golem Lumut, Beringin Murung | konfeti, kembali jinak |
| 🛡️ **Penjaga Agung** (dirasuki) | Tirta, Senja, Himawan, Fajar | dimurnikan, bersumpah membantu di final |
| 🌫️ **Makhluk Kabut** (bukan makhluk hidup) | bayangan kelabu, Cermin Kelabu | buyar jadi asap kelabu |
| 👑 **Penjahat sungguhan** | **Raja Goblin** + gerombolannya, sekutu Kabut karena serakah | kabur: *"Awas kalian, aku akan kembali!"* |

- **Raja Goblin = penjahat yang muncul berulang** (gaya Tim Roket): sombong, banyak omong, pidatonya dipotong Lendi.
  Muncul di Level 2 dan 8, dikhianati Sang Pemudar di Level 8, membantu sekali di final lalu kabur lagi.
- Yang jahat hanya **gerombolan** Raja Goblin, bukan bangsa goblin. Goblin penduduk desa yang baik boleh muncul.

### 4.5 Tamat: pulang
- Level 10: Benteng Kelabu. Semua Penjaga yang sudah dimurnikan datang membantu di arena terakhir.
- Sang Pemudar kalah, lalu Tanda kelabunya pulih berwarna ketika para pahlawan menyentuhnya bersama.
- Sepuluh tugu menyala, Gerbang terbuka penuh. Ratu menepati janji: **para pahlawan pulang, dan Sang Pemudar ikut
  pulang bersama mereka**, seribu tahun kemudian, tetapi di dunia asal hanya sekejap berlalu.
- Penutup: pemain kembali ke "meja" (layar galeri/menu). Arunika di balik layar tetap berwarna.

### 4.6 Cara bercerita
**Dikodekan 14-12-2026 untuk Level 1–2** (`cerita.js` + naskah `data-cerita.js`): prolog, peta perjalanan, adegan tugu,
adegan setelah bos, potret kanvas 4 tokoh × 8 ekspresi. Belum: Lembaran Hikayat.
**Poles 14-12-2026** (`sinema.js`): pembicara terlihat di dunia (kamera ke pembicara + sorotan + segitiga penunjuk,
potret di sisi berlawanan), bos tidur terlihat sejak awal, Lendi ikut di dunia sejak Level 2, rangkaian Tugu dramatis
(kabut naik → dialog → Tanda bangkit → upgrade → pose → tugu menyala → bos bangun → dialog bangun), gerak lambat pada
pukulan terakhir bos, **proyeksi hologram Ratu** (±1,5× tokoh) dari puncak tugu atau dari Tanda pahlawan.
Ditunda (pemilik): efek proyeksi tersendat di wilayah Kabut.
Prinsip (pemilik, 13-12-2026): **saat bermain, fokus bermain.** Cerita hanya muncul di jeda alami, dalam bentuk
**adegan dialog bergaya RPG**. Tidak ada celetukan/gelembung kata selama permainan berjalan.

**Adegan dialog**
- Muncul hanya di: prolog, peta perjalanan sebelum level, momen Tugu Segel (sebelum bos), setelah bos kalah,
  dan tamat. Permainan berhenti selama adegan.
- Gaya: kotak dialog di bawah, **potret besar** pembicara (kiri/kanan) dengan ekspresi (senang, kaget, marah,
  malu, sedih…), papan nama, teks muncul huruf demi huruf, bunyi "blip" bernada khas tiap tokoh.
- Pendek: ±6–8 baris per adegan. Ada tombol **Lewati ⏩**.
- **Lanjut boleh ditekan pemain mana pun** (keputusan pemilik 13-12-2026), tetapi baru bisa setelah semua huruf
  tampil **ditambah jeda singkat**; ikon "lanjut ▼" baru muncul setelah jeda itu. Menekan saat huruf masih
  berjalan = langsung tampilkan seluruh baris (tidak melompat ke baris berikutnya).
- Satu kotak dialog menghadap landscape normal; salinan terbalik hanya bila ada pemain layar sentuh di kuadran atas (§3.4).
- **Pahlawan tidak berbicara** (pahlawan diam ala RPG klasik; pemain = pahlawan). NPC boleh menyapa atau
  mengomentari mereka, termasuk menyebut peran yang ada di tim (mis. "Hei, Penyihir, jangan bakar hutannya!").
- Naskah dipisah di file data (rencana `data-cerita.js`), mis.
  `{ siapa: 'golem', wajah: 'malu', teks: '…', jikaAda: 'penyihir' }`, sehingga pemilik bisa menulis/mengubah
  lelucon tanpa menyentuh kode. `jikaAda` = baris hanya muncul bila peran itu ada di tim.
- **Potret digambar di kanvas dengan gaya gambar yang sekarang** (keputusan pemilik 13-12-2026; tidak memakai file gambar).

**Pemeran** (Lendi disetujui 13-12-2026; yang lain usul)
- **Ratu Kirana**: anggun dan berwibawa, tapi kadang canggung (lupa mantra, salah sebut nama).
- **Lendi**: lendir kecil yang dibebaskan di Level 1 lalu ikut rombongan; badut tim, sering salah paham, penakut.
  **Usulan Claude 14-12-2026 (disetujui pemilik untuk dicatat; detail naskah belum):** Lendi = **cermin Sang Pemudar**.
  Keduanya pernah dirasuki Kabut karena sendirian (Lendi tersesat; Sang Pemudar seribu tahun). Sepanjang perjalanan
  cukup ditanam tipis: Lendi takut kabut, sesekali menatap Sang Pemudar saat ia bicara, pernah bertanya "dia juga
  sendirian?". Di final (fase 2→3), saat cara biasa gagal, Lendi yang penakut maju sendirian ke Sang Pemudar:
  *"Aku juga dulu sendirian… lalu mereka datang."* Itu membuka jalan ke fase Jantung Kabut, dan sejalan dengan tamat
  (Sang Pemudar ikut pulang). Lendi tetap tidak bertarung.
- **Para Penjaga Agung**: setelah dimurnikan, malu karena tadi menyerang; sifatnya berbeda-beda.
- **Sang Pemudar**: dingin dan mengejek, sesekali terlihat kesepian.
- **Raja Goblin** (disetujui 13-12-2026): sombong, banyak omong, selalu kabur; pidatonya sering dipotong Lendi.

Contoh gaya (setelah Golem Lumut kalah):
> **Golem Lumut** *(malu)*: Maaf… tadi aku memukul kalian. Kabut itu membuat kepalaku pusing.
> **Lendi** *(cemberut)*: Kamu juga menduduki aku. Dua kali.
> **Golem Lumut** *(melirik Penyihir)*: Dan penyihir itu membakar alisku.
> **Lendi** *(bingung)*: …Kamu tidak punya alis.
> **Ratu Kirana** *(senang)*: Bagus! Tugu pertama menyala! Tinggal… sembilan lagi. Hehe.

**Di luar adegan**
- Prolog bergaya hikayat (sekali, bisa dilewati) + undangan & janji pulang dari Ratu Kirana (sebagai adegan dialog),
  diakhiri adegan pemanggilan = transisi tokoh masuk ke dunia (§1.5).
- **Peta perjalanan Arunika** di antara level: jalur ke Benteng Kelabu, tugu menyala, pengisi Gerbang (n/10).
- **Cerita lewat dunia:** wilayah pudar pulih zona demi zona, monster jadi konfeti, tugu menyala warna pemain.
- **Kartu nama bos** ("Golem Lumut — Penjaga Rimba Purba, Dirasuki Kabut") di akhir adegan tugu.
- Petunjuk selama bermain berupa visual (lingkaran tugu bercahaya, panah jalan), bukan dialog.
- **Lembaran Hikayat** tersembunyi (opsional, nanti).

### 4.7 Untuk 2 level yang ada
Prolog, peta perjalanan (2 tugu), Tugu Segel + kartu bos di Level 1–2, dan beberapa kalimat Ratu sudah cukup.
Level 1: Golem Lumut (🌿). Level 2: Raja Goblin tetap bos sebagai penjahat yang kabur (disetujui 13-12-2026, §4.4a).
~~Ganti bos Level 2 menjadi Penjaga, atau Raja Goblin = "panglima Kabut"?~~ → terjawab.

## 5. Sistem upgrade

### 5.1 Rumus
- **3 jalur** per peran: **Ofensif**, **Defensif**, **Skill**, masing-masing **Lv1–Lv3** = 9 upgrade.
- **Upgrade spesial** (ke-10): terbuka bila **dua jalur sudah Lv3**, berupa gabungan kedua jalur itu
  (Ofensif+Defensif, Ofensif+Skill, atau Defensif+Skill). Hasilnya "peran lanjutan":
  **4 peran × 3 gabungan = 12 peran khusus**. Hanya satu spesial per perjalanan.
- Jatah: 1 upgrade sebelum tiap bos, jadi upgrade ke-N didapat sebelum bos Level N. Total 10 = semua jalur
  Lv3 + 1 spesial.
- Fokus 2 jalur → spesial bisa diambil di upgrade ke-7 (sebelum bos Level 7), sisanya jalur ketiga.
  Merata → semua Lv3 di upgrade ke-9, dan spesial di upgrade ke-10 memilih satu dari tiga gabungan.

### 5.2 Kartu di layar upgrade
- Normal: 3 kartu (jalur yang belum Lv3). Jalur yang sudah Lv3 tidak muncul.
- Begitu ada dua jalur Lv3, muncul kartu **spesial** (paling mencolok, berkilau). Bila tiga jalur Lv3,
  muncul tiga kartu spesial untuk dipilih satu.
- Tiap kartu menampilkan nama upgrade **khusus peran itu** + efek singkat + gambar perubahan tokoh,
  bukan hanya "Serangan +25%".

### 5.3 Penyimpanan
- Disimpan **per slot pemain** sebagai level jalur: `{ ofensif: 0..3, defensif: 0..3, skill: 0..3,
  spesial: null | 'of+df' | 'of+sk' | 'df+sk' }`. Isi tiap level ditentukan oleh peran.
  Jadi saat ganti peran, levelnya tetap tapi wujudnya ikut peran baru (Ofensif Lv2 Ksatria ≠ Ofensif Lv2 Pemanah).

### 5.4 Jatah, reset, dan mulai dari level tengah
- **Jatah** = jumlah bos yang sudah dilewati = (nomor level − 1) di layar pilih peran.
- **Layar pilih peran** menampilkan upgrade yang dimiliki. Pemain boleh **reset upgrade** (kecuali di Level 1,
  karena belum punya upgrade). Reset → memilih ulang satu per satu sampai jatah habis, dengan penanda jatah,
  mis. **"Upgrade (1/3): Ofensif / Defensif / Skill"**.
- **Mulai dari menu langsung di Level N** (bukan lanjutan): sama seperti reset, pemain memilih N−1 upgrade
  di layar pilih peran sebelum SIAP. Contoh: pilih Level 4 → "Upgrade (1/3)", "(2/3)", "(3/3)".
- Upgrade sebelum bos tetap di Tugu Segel (bukan di layar pilih peran).

### 5.5 Melihat daftar upgrade ("pohon upgrade")
(disetujui 13-12-2026) Di layar pilih peran, panel tiap pemain punya tampilan pohon kecil: 3 kolom (Ofensif / Defensif / Skill)
× 3 baris + 1 kotak spesial di atas yang bercabang dari pasangan kolom. Kotak yang dimiliki menyala, yang belum
redup tapi namanya terbaca. Ganti peran (◀ ▶) langsung menampilkan pohon peran itu. Pohon yang sama bisa dibuka
dari layar jeda (cukup dua tempat itu).
- Panel di kuadran masing-masing; urutan di panel: pilih peran ◀ ▶ → bila masih ada jatah, 3 kartu upgrade khas
  peran → SIAP (+ reset). Bagian tengah: nama level + Gerbang n/10.
- **Panel bot:** awalnya otomatis (peran yang belum dipakai, upgrade acak, langsung SIAP), tetapi **bisa diatur
  pemain manusia** (disetujui 13-12-2026). Cara mengatur: lihat §9.

## 6. Daftar upgrade per peran
**Lv1–2 disetujui pemilik 13-12-2026** (isi & nama; angka menyusul saat dibuat). Lv3 & spesial masih draf. **Lv3 dikodekan 14-12-2026** (draf, menunggu uji pemilik); nama skill Lv3 dibuat Claude karena belum ada: Angin Puyuh, Hujan Langit, Meteor Beruntun, Taman Berkah.
Prinsip: tiap upgrade **mengubah perilaku atau menambah efek, dan terlihat** (baju, senjata, warna efek).
Angka statistik boleh ikut naik, tapi bukan satu-satunya isi.

### Ksatria (skill: Putaran Pedang)
| | Lv1 | Lv2 | Lv3 |
|---|---|---|---|
| Ofensif | **Pedang Baja**: tebasan lebih lebar, pedang berkilau | **Tebasan Beruntun**: tiap tebasan ke-3 jadi dua arah (depan + belakang) | **Pedang Petir**: tebasan ke-3 menyambar petir ke musuh yang kena; pedang menyala kuning |
| Defensif | **Zirah Perak**: baju zirah lebih bagus, kerusakan diterima berkurang | **Perisai Tangkis**: saat diam, perisai terangkat dan kerusakan dari arah depan berkurang setengah | **Zirah Emas**: zirah emas berjubah; saat nyawa rendah, perisai cahaya melindungi 3 dtk (sekali per 30 dtk) |
| Skill | **Putaran Lebar**: jangkauan lebih luas, jejak pedang biru | **Pusaran Penarik**: berputar 2× dan menarik musuh ke tengah | **Angin Puyuh**: meninggalkan pusaran angin yang terus melukai 2 dtk |

Spesial: **Pendekar Mentari** (Of+Df: tebasan melepas gelombang cahaya, zirah putih-emas),
**Pendekar Badai** (Of+Sk: bisa berjalan sambil berputar, petir menyambar), **Penjaga Benteng** (Df+Sk: skill
menjadi kubah pelindung seluruh tim 3 dtk + memancing semua musuh).

### Pemanah (skill: Hujan Panah)
| | Lv1 | Lv2 | Lv3 |
|---|---|---|---|
| Ofensif | **Panah Tajam**: menembus 1 musuh, busur baru | **Tembakan Ganda**: 2 panah sekaligus | **Panah Kristal**: tiap panah ke-4 pecah jadi serpihan ke musuh sekitar |
| Defensif | **Jubah Daun**: jubah baru, langkah lebih cepat, kerusakan diterima sedikit berkurang | **Langkah Angin**: setelah terkena, kebal 1 dtk + lari lebih cepat sebentar (jejak daun); kendali tetap di pemain | **Kamuflase**: diam 2 dtk = tersamar, musuh berhenti mengincar (dikodekan: tersamar paling lama 4 dtk, jeda 3 dtk; bergerak/terkena = batal; bos tetap mengincar bila tidak ada sasaran lain) |
| Skill | **Hujan Lebat**: lebih banyak panah, bulu panah emas | **Panah Pantul**: panah memantul ke musuh lain | **Hujan Langit**: hujan panah dari langit di satu area selama 2 dtk |

Spesial: **Pemburu Rimba** (Of+Df: ditemani elang yang ikut menyerang), **Pemanah Bintang** (Of+Sk: skill jadi
panah bintang raksasa yang menembus satu garis), **Penjaga Hutan** (Df+Sk: skill memasang perangkap akar yang
mengikat musuh).

### Penyihir (skill: Meteor)
| | Lv1 | Lv2 | Lv3 |
|---|---|---|---|
| Ofensif | **Api Besar**: ledakan lebih luas, ujung topi menyala | **Api Beruntun**: tiap serangan ke-3 = 3 bola api kecil menyebar | **Api Biru**: musuh terbakar (kerusakan berlanjut), semua api jadi biru |
| Defensif | **Jubah Bintang**: jubah bertabur bintang | **Gelembung Mana**: gelembung terlihat yang menyerap 1 pukulan tiap 8 dtk | **Kedip**: sekali per 10 dtk, otomatis berpindah keluar dari lingkaran merah yang hampir penuh |
| Skill | **Meteor Raksasa**: meteor lebih besar, jejak api panjang | **Kawah Api**: meninggalkan lantai api 2 dtk | **Meteor Beruntun**: 3 meteor beruntun |

Spesial: **Penyihir Naga** (Of+Df: naga api kecil pendamping), **Penyihir Bintang Jatuh** (Of+Sk: hujan meteor
ke banyak musuh), **Penyihir Waktu** (Df+Sk: skill memperlambat semua musuh & telegraf 4 dtk).

### Penyembuh (skill: Berkah)
| | Lv1 | Lv2 | Lv3 |
|---|---|---|---|
| Ofensif | **Sinar Terang**: sinar memantul ke 1 musuh lagi | **Sinar Kasih**: sinar juga memulihkan teman yang dilewati | **Tombak Cahaya**: tiap sinar ke-3 jadi tombak besar yang menembus |
| Defensif | **Tudung Bunga**: tudung berbunga, aura lebih luas | **Aura Teduh**: teman di dalam aura menerima kerusakan lebih kecil | **Bunga Kehidupan**: sekali per level, bangkit sendiri saat tumbang |
| Skill | **Berkah Melimpah**: pulih lebih besar, kelopak bunga beterbangan | **Berkah Perisai**: yang dipulihkan juga mendapat perisai sementara | **Taman Berkah**: menyisakan taman penyembuh 4 dtk |

Spesial: **Pendeta Mentari** (Of+Df: aura juga melukai musuh di dalamnya), **Druid Badai** (Of+Sk: skill juga
menyambar musuh di sekitar dengan petir hijau), **Peri Kehidupan** (Df+Sk: bersayap peri, teman yang tumbang di
dekatnya bangkit sendiri dengan cepat).

## 7. Rencana 10 level
Tiap level punya **mekanik khas** dan **bentuk peta** sendiri, bukan hanya musuh baru, supaya tidak terasa
mengulang. Peta landscape: perjalanan umumnya **ke kanan**, tidak selalu lurus.

**Disetujui pemilik 13-12-2026** (urutan, bos, dan nama Penjaga). Angka & detail jurus masih boleh berubah saat dibuat. Urutan disusun ulang agar 4 Penjaga Agung = 4 penjuru di level 3/5/7/9.
Golongan bos: 🌿 dirasuki Kabut (dimurnikan), 🛡️ Penjaga Agung (dimurnikan, membantu di final), 🌫️ makhluk Kabut
(buyar), 👑 penjahat sungguhan (kabur).

| # | Wilayah | Mekanik khas peta | Bos | Gol. |
|---|---|---|---|---|
| 1 | Lembah Bunga | pengenalan: gerak, serang, skill, bangkitkan | **Golem Lumut**, penjaga rimba kecil | 🌿 |
| 2 | Hutan Gugur | sarang tawon, embusan angin bertelegraf | **Raja Goblin** (kabur: "Aku akan kembali!") | 👑 |
| 3 | Pantai Karang | air pasang-surut menutup/membuka jalur | **Tirta**, Penyu Karang, Penjaga Selatan | 🛡️ |
| 4 | Gua Kristal | pelat tekan (2+ pemain), kristal memantulkan | **Cermin Kelabu** | 🌫️ |
| 5 | Gurun Emas | badai pasir (pandangan sempit), pasir isap | **Senja**, Sfinks Pasir, Penjaga Barat | 🛡️ |
| 6 | Rawa Kunang | gelap; kunang-kunang menerangi, lumpur memperlambat | **Beringin Murung**, pohon tua yang kesepian | 🌿 |
| 7 | Puncak Salju | lantai licin, longsoran bertelegraf | **Himawan**, Beruang Es, Penjaga Utara | 🛡️ |
| 8 | Benteng Goblin | jebakan & tuas, gerombolan berbaris | **Raja Goblin + Goblinator** (mesin perang kayu) | 👑 |
| 9 | Pulau Awan | pulau melayang & jembatan, angin | **Fajar**, Rajawali Badai, Penjaga Timur | 🛡️ |
| 10 | Benteng Kelabu | sekilas semua mekanik; Penjaga membantu | **Sang Pemudar** (3 fase) | — |

Rincian jurus & alur cerita per bos ada di §7.1.

### 7.1 Rincian bos (disetujui 13-12-2026)
1. **Golem Lumut:** hantam (lingkaran), lempar batu, panggil lendir. *(sudah ada di kode)* Cerita: Lendi
   dibebaskan di level ini.
2. **Raja Goblin:** terjang berlompatan, putar kapak, panggil gerombolan. *(sudah ada di kode)* Kalah → kabur
   sambil mengancam; memperkenalkan dirinya sebagai sekutu Kabut yang ingin menguasai Arunika.
3. **Tirta:** ombak menyapu satu jalur (telegraf garis); masuk cangkang (kebal) sambil anak kepiting keluar,
   kepala keluar lagi = saat menyerang. Penjaga pertama yang dimurnikan; tua, pelupa, sangat lambat bicara.
   *(dikodekan 14-12-2026: ombak jalur bergantian dengan semburan air di bawah kaki pemain, cangkang di nyawa 70% & 40%
   keluar lebih cepat bila semua anak kepiting kalah, di bawah 50% ombak jadi dua jalur; ombak berhenti di penghalang,
   jadi karang/pohon bisa jadi tempat berlindung)*
4. **Cermin Kelabu:** memunculkan **salinan kelabu dari peran-peran yang ada di tim** (Ksatria kelabu memutar
   pedang, dst.); kristal di arena memantulkan tembakan. Pertama kali Sang Pemudar terlihat sekilas di cermin.
5. **Senja:** menyelam ke pasir lalu muncul dengan telegraf, pusaran pasir isap, badai pasir. Adegan tugu: ia
   memberi teka-teki konyol sebelum bertarung (Lendi menjawab salah).
6. **Beringin Murung:** akar menyembul bertelegraf, menyedot cahaya (arena gelap; memukul kunang-kunang
   menerangi), memanggil jamur. Bukti "Kabut makan kesepian". Setelah ini Sang Pemudar mulai berbicara:
   *"Ratu juga menjanjikan pulang kepadaku."*
7. **Himawan:** berguling jadi bola salju, longsoran, **dinding es membelah arena** (tim terpisah, dinding dipecah
   dari dua sisi). Sang Pemudar membongkar: *"Leluhur ratumu yang membuka celah itu."*
8. **Raja Goblin + Goblinator:** fase 1 mesin (meriam, tuas jebakan), fase 2 Raja Goblin turun sendiri. Kalah →
   Sang Pemudar mengkhianatinya (gerombolannya diserap Kabut). Raja Goblin kabur, menyesal. Ratu Kirana mengaku.
9. **Fajar:** terbang di luar arena lalu menukik (telegraf garis), kepakan sayap mendorong ke tepi pulau, bulu
   petir. Penjaga terakhir; Gerbang 9/10.
10. **Sang Pemudar:** fase 1 memanggil bayangan keempat Penjaga sekilas (para Penjaga asli datang menahan
    bayangannya); fase 2 memudarkan arena (lantai kelabu memperlambat; tim yang berdekatan menolak pudar);
    fase 3 **Jantung Kabut**: semua pemain berdiri di empat titik penjuru bersamaan untuk menyalakannya.
    Raja Goblin muncul membantu sekali (lucu, lalu kabur lagi). Tamat (§4.5).

## 8. Penyesuaian 2 level yang ada (pekerjaan berikutnya)
Urutan usul, dari yang paling memengaruhi kenyamanan:
1. Layar & kontroler: landscape, kuadran, HUD termometer, wilayah sentuh meluas, layar pilih kontroler,
   koneksi HP, keyboard 1/2, mouse.
2. Layar pilih peran baru (pohon upgrade, reset, jatah) + transisi masuk.
3. Tugu Segel + arena bos tertutup + warna pulih. **Dikodekan 13-12-2026 (`tugu.js`), dipasang di peta lama**; peta landscape menyusul di langkah 5.
4. Upgrade unik untuk 4 peran sampai **Lv1–2** (disetujui: yang mungkin dicapai di 2 level). Lv3 & spesial menyusul.
5. **Level 1 & 2 dirombak untuk landscape.** **Peta, sarang, angin, buah (`rintangan.js`) dan musik (`suara.js`) dikodekan 13-12-2026.** Level 2 dibuat terasa beda: bentuk peta tidak lurus, sarang tawon,
   angin, palet gugur. Catatan uji pemilik: "sebelum bos muncul rasanya seperti mengulang level".
   **Rancangan disetujui 13-12-2026:**
   - Peta melebar (tinggi ±14–16 petak, panjang ±50–60), perjalanan ke kanan; tiap zona punya bentuk ruang dan
     pelajaran sendiri; zona terakhir = Tugu Segel + arena tertutup.
   - **Level 1 Lembah Bunga** (hampir lurus): 1 Padang (jalan & serang, lendir) → 2 Tepi sungai (jembatan,
     goblin dari seberang; menghindar lingkaran) → 3 Kebun jamur (penghalang; skill, spora) → 4 Tugu + Golem.
   - **Level 2 Hutan Gugur** (bentuk tangga: kanan, naik, kanan): 1 Tepi hutan (**sarang tawon** memunculkan
     tawon sampai dihancurkan) → 2 Lorong angin (**embusan angin** bertanda daun mendorong ke samping; berlindung
     di ceruk/balik pohon) → 3 Danau daun (naik, perkemahan goblin, musuh dari **dua arah**, 2 sarang) →
     4 Tugu + Raja Goblin (memanggil gerombolan, kabur di akhir).
   - **Musik berbeda per level** (sintetis) dan **buah pulih** di tengah Level 2.
   - (disetujui 13-12-2026) Susunan musik (game belum punya BGM sama sekali; sekarang hanya efek bunyi): lagu jelajah per level →
     di Tugu Segel musik mereda jadi dengung sakral → **lagu bos** (lebih cepat, gendang lebih berat; Raja Goblin
     versi konyol-gagah) → bos kalah: fanfare pendek lalu lagu tenang untuk adegan dialog. Final Sang Pemudar
     punya lagu sendiri. Ada tombol musik nyala/mati terpisah dari efek bunyi.

6. **(14-12-2026) Level 3 Pantai Karang + upgrade Lv3** dikodekan (draf Claude, belum dinilai pemilik). Peta 72×15,
   4 zona: 1 Pantai (kepiting, camar) → 2 Gosong pasir (pulau yang terputus saat pasang, kerang) → 3 Dermaga →
   4 Tugu + Tirta. **Air pasang-surut:** pasir basah (`p`) berganti jalan ↔ air bertanda; yang masih berdiri di
   sana saat pasang terseret ke darat terdekat **tanpa kerusakan** (tujuannya mengubah jalur, bukan menghukum).
   Batu karang (`r`) = penghalang yang juga menahan tembakan. Musuh baru: kepiting (jalan menyamping, capit),
   kepiting kecil, camar (menukik), kerang (menyembur air, diam). 2 lagu baru (pantai & bos Tirta).

## 9. Pertanyaan terbuka
1. ~~Urutan kuadran~~ → disetujui (§3.1).
2. ~~Mouse~~, ~~bot/kosong~~, ~~tombol skill keyboard~~, ~~Keyboard 3~~, ~~menu awal~~ → disetujui (§1, §2).
5. ~~Cerita~~ → premis, asal-usul Kabut (Hampa), golongan musuh, bos Level 2, 10 bos & nama Penjaga disetujui
   (§4, §7). ~~Nama Arunika, Ratu Kirana, Sang Pemudar~~ → tetap (13-12-2026).
6. ~~Upgrade spesial hanya 1 per perjalanan~~ → disetujui (§5.1).
7. ~~Upgrade sampai Lv2 dulu~~ → disetujui (§8).
8. ~~Tingkat kesulitan~~ → tetap 3: Mudah/Normal/Sulit (13-12-2026).
9. ~~Banner sistem singkat/kecil~~ → disetujui (§3.4).
10. ~~Cara mengatur panel bot~~ → disetujui 13-12-2026: pemain layar sentuh/mouse langsung mengetuk ◀ ▶ di panel bot;
    pemain keyboard/HP, setelah SIAP, tombol kiri/kanan berpindah mengatur panel bot.
11. ~~Musik~~ → disetujui 13-12-2026 (§8).

Semua topik diskusi tahap ini sudah disetujui (13-12-2026). Coding dimulai dari §8 langkah 1.

## 10. Ide yang dicatat (belum dikodekan)
- **Ikon perisai di angka kerusakan** (ide pemilik 13-12-2026, jangan di-push dulu): pukulan yang dikurangi
  pertahanan aktif menampilkan ikon perisai kecil di samping angkanya, angkanya berwarna biru-kelabu, bukan merah.
  Usul Claude: ikon hanya untuk pertahanan yang "terjadi saat itu" (perisai Berkah, Perisai Tangkis, Aura Teduh,
  Gelembung Mana), bukan untuk potongan tetap (`tahan` peran/Zirah Perak), supaya ikonnya bermakna. Terserap
  habis = ikon perisai saja tanpa angka (menggantikan teks "perisai"/"Plop!"). Ikon digambar dengan canvas, bukan
  emoji, agar sama di semua HP. Status: disetujui & dikodekan 13-12-2026.
- **Analisa balancing 13-12-2026** (sim bot `sim15`; bot menghindar & memakai skill lebih baik dari manusia, angka
  untuk perbandingan). Status: dicatat, **belum diputuskan**.
  - Kerusakan per detik ke 1 sasaran (dasar → Ofensif Lv2): Ksatria 26 → 31, Pemanah 22 → **52**, Penyihir 20 → **22**,
    Penyembuh 9 → 17. Gerombolan 6: Ksatria & Penyihir ±110, Pemanah ±37 (sesuai peran).
  - Tim 4 bot: kerusakan Penyihir ±35%, Pemanah ±32%, Ksatria ±20–27%, Penyembuh ±10% + pulih 45–500/level.
  - **Tim terlalu mudah, solo terlalu sulit:** tim 4 bot (tanpa menghindar pun) tamat ±1 menit dan hampir 0 tumbang
    sampai Sulit; solo hanya Ksatria yang andal, Pemanah/Penyihir (nyawa 85–90) & Penyembuh sering gagal di
    Normal+. Sebab: total nyawa musuh solo ±0,39× tim 4 padahal tenaga ¼ dan semua serangan ke satu orang.
  - Usul: (A) Tembakan Ganda tiap panah 65%; (B) Api Besar juga +kerusakan (14 → 18); (C) ubah pengali jumlah
    pemain: solo lebih ringan, tim 3–4 lebih berat. **C menunggu pendapat pemilik** (rasa main bareng manusia,
    target kesulitan); (D) bot mendekati musuh yang tak terlihat (Jamur di balik penghalang membuat bot solo macet).
  - Jalur Defensif & dukungan Penyembuh (perisai/aura ke teman): lihat analisa defensif di bawah.
- **Analisa defensif 13-12-2026** (`sim16`). Status: dicatat, belum diputuskan.
  - Solo diam di depan Golem (L1 Normal), detik sampai tumbang, Defensif Lv0/Lv1/Lv2: Ksatria 26/34/**69**,
    Pemanah 12/14/17, Penyihir 12/14/22, Penyembuh 19/22/36. Uji diam menguntungkan Perisai Tangkis dan
    meremehkan Jubah Daun/Langkah Angin (bernilai saat bergerak). Aura Teduh ikut melindungi Penyembuh sendiri.
  - Perlindungan tim (tim 4 bot tanpa menghindar, nyawa tim hilang per level): Berkah Perisai **dipakai tiap siap**
    menyerap ±100 (Normal) – ±180 (Sulit) dan menurunkan nyawa hilang ±25–30%; dengan aturan bot sekarang (Berkah
    hanya bila ≥2 teman <60% / ada yang tumbang) hampir tak pernah terpakai (serap 0–36). Aura Teduh −10…35%.
    Berkah Melimpah (Lv1) hampir tak berguna: pemulihan lebihnya terbuang karena teman sering masih penuh.
  - **A–H disetujui pemilik 13-12-2026 dan dikodekan** (F = Tangkis tetap ×0,5; C = `PENGALI_TIM` 0,55/0,8/1,0/1,2;
    G = Berkah Melimpah jeda −3 dtk & jangkauan +40). Hasil ukur ulang: lihat laporan sesi.
  - Usul: (E) aturan bot Berkah lebih sering, terutama bila punya Berkah Perisai & ada musuh dekat; (F) Perisai
    Tangkis ×0,5 → ×0,6 atau tetap (Ksatria = tameng tim, tapi sudah terkuat solo); (G) Berkah Melimpah diganti
    jangkauan lebih luas / pemulihan lebih yang menjadi perisai kecil; (H) putuskan Aura Teduh ikut diri sendiri atau tidak.
- **Lanjutan 13-12-2026** (disetujui & dikodekan, belum commit): serangan sinar Penyembuh 6 → 8; Sinar Kasih = 2 pantulan
  ke musuh/teman terdekat (teman dipulihkan 6, diri sendiri ⅓, yang baru kena dikecualikan). Perbaikan bug dari uji:
  `pandangBebas` vs proyektil, bot berhenti bila sudah dalam jangkauan.
  - **Temuan:** Penyembuh-lah yang membuat tim tak pernah tumbang. Tim 4 bot tanpa menghindar, Sulit: dengan Penyembuh
    ±0,1 tumbang/level, tanpa Penyembuh (diganti Pemanah/Ksatria/Penyihir) 6–8 tumbang/level & kadang semua tumbang.
    **Diputuskan pemilik:** aura pulih 9 → 6; Sinar Kasih saat semua penuh & musuh tunggal tetap 1× tusukan ulang.
    Hasil: tim + Penyembuh Sulit tanpa menghindar masih ±0,25 tumbang/level (sasaran 2–3 belum tercapai) → dibahas lagi.
    Lalu (disetujui): Berkah jeda 14 → 20 dtk, pulih 40 → 30 (sim: ±1–2 tumbang/level). **Balancing tahap ini selesai.**
- **Uji pemilik 13-12-2026:** tim lengkap L2 Sulit terasa seperti L1 Mudah (skill banyak sasaran menghabisi musuh).
  Diputuskan & dikodekan: pengali nyawa tim dipisah dari jumlah: nyawa 0,55/0,85/1,3/1,6, jumlah tetap 0,55/0,8/1,0/1,2;
  hati maksimal 2 per gelombang (gelombang bos termasuk, dari anak buahnya). Perlu dicoba pemilik, angka bisa dinaikkan.
- **Uji pemilik berikutnya 13-12-2026:** masih mudah → hati maks 1 per gelombang; nyawa tim 0,55/0,95/1,5/1,9;
  Normal nyawa 1,45; Sulit nyawa 2,0, kerusakan 2,2, ancang-ancang 0,75. Sim tim 4 bot Sulit: menghindar ±2 tumbang/level,
  tanpa menghindar ±15.
