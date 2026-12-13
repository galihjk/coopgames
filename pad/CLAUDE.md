# pad/ — acuan format "Layar + HP pengendali"

Fondasi bersama untuk game yang tampil di layar komputer/TV, dengan tiap pemain memakai HP-nya
sendiri sebagai kontroler (memindai QR). Aturan proyek ada di `../CLAUDE.md`.
Contoh pemakaian lengkap: `../uji-koneksi/index.html` (±200 baris).

## Isi folder
| File | Dipakai oleh | Isi |
|---|---|---|
| `koneksi.js` | layar & HP | `CoopNet`: transport PeerJS (WebRTC), kode ruang, ping, sambung ulang, diagnosis. Game tidak memanggilnya langsung. |
| `kontrol.js` | layar (game) | `CoopPad.host(...)`: slot pemain, warna, input bernama, aksi, input netral saat HP diam, statistik ping, preset `SUSUNAN`. **Ini API untuk game.** |
| `index.html` | HP | Pengendali generik, alamatnya `/pad/#KODE`. Menggambar kontrol sesuai susunan yang dikirim layar. Satu halaman untuk semua game. |

## Membuat game baru format ini
1. Di HTML game, muat berurutan: PeerJS 1.5.4 (jsdelivr), `qrcode-generator@1.4.4` (jsdelivr),
   `../pad/koneksi.js`, `../pad/kontrol.js`.
2. `const pad = CoopPad.host({ susunan, onSiap(kode, url){ tampilkan QR berisi url }, onAksi(p, id, arah){...}, ... })`.
   API lengkapnya ada di komentar kepala `kontrol.js`.
3. Tiap frame, baca `p.input` untuk setiap `p` di `pad.pemain`. Data game per pemain disimpan di
   Map terpisah dengan kunci `p.id`, jangan ditempel ke objek `p`.
4. Tentukan aturan saat pemain terputus atau diam (`onKeluar`, `onDiam`, `p.tersambung`, `p.aktif`):
   jeda, bot mengambil alih, atau karakter diam. Itu keputusan game. Input sudah dinetralkan
   otomatis oleh `kontrol.js`.
5. Susunan kontrol: **tata letak dan isi dipisah.** Pakai tata letak yang ada, lalu isi slotnya
   dengan aksi game sendiri, mis. `CoopPad.TATA.aksi({ gerak:{...}, arahAtas:{...}, arahBawah:{...},
   tombolAtas:{...}, tombolBawah:{...} })`. Slot boleh dikosongkan.
   `CoopPad.SUSUNAN.aksi` (RANGED/SHIELD/MELEE/DASH) **hanya contoh pengisian**, jangan dianggap
   aturan.
6. Jenis serangan dari satu kontrol: `onAksi(p, id, arah, info)` membawa `info = {arah, durasi, geser}`.
   `durasi` diukur di HP, jadi tidak terpengaruh jaringan. `CoopPad.jenis(info, batasMs)` memberi
   `'tap' | 'tahan' | 'cepat-berarah' | 'bidik'`. Untuk animasi isi tenaga: `onTekan` +
   `p.input[id].lama`. Contohnya ada di RANGED pada `uji-koneksi`.
   Batasan: di zona berarah, "tahan tanpa arah" dan "awal membidik" sama sampai jempol bergeser.
   Aksi yang harus aktif *selama* ditahan tanpa menunggu arah (mis. perisai) sebaiknya diberi zona
   atau tombol sendiri. Bentuk area di luar tata letak yang ada boleh dibuat langsung dengan format di
   `kontrol.js`; kalau berguna untuk game lain, jadikan tata letak baru di `CoopPad.TATA`.
   Kalau butuh jenis kontrol baru (mis. slider atau tampilan pribadi per pemain untuk game
   asimetris), tambahkan di `index.html` + `kontrol.js` sebagai jenis zona/tombol baru, jangan
   membuat halaman HP terpisah.

## Keputusan desain (jangan diubah tanpa alasan)
- **Semua kontrol berupa area kotak** (relatif 0..1), bukan titik. Hasil uji HP (24 & 25-11-2026):
  saat mata menatap layar komputer, jempol tidak bisa membidik tombol kecil, dan tombol yang jauh
  (mis. SKILL di tengah atas) terasa terlalu jauh.
  - Zona (`stik`/`arah`) **mengambang**: titik jempol mendarat di dalam area = pusat lingkaran.
  - Tombol = **area besar di pinggir** yang bisa ditemukan dengan meraba. Boleh berbentuk L (beberapa kotak).
  - Tata letak `aksi` adalah rancangan pemilik (25-11-2026): separuh kiri gerak; separuh kanan =
    dua zona berarah bertumpuk (atas & bawah), masing-masing dengan satu tombol tanpa arah di
    pinggir kanannya. Isi tiap slot ditentukan per game.
- **Tombol mengirim tekan, tahan, dan lepas.** `onAksi` saat ditekan (lebih cepat), `onLepas` saat
  dilepas, dan `p.input[id].tahan` selama ditahan (mis. tangkisan). Zona `arah` memicu `onAksi` saat
  dilepas, karena bidikannya baru final saat itu.
- **Aksi dikirim sebagai penghitung**, bukan sebagai kejadian: aksi tidak hilang walaupun ada paket
  jatuh. Kanal PeerJS `reliable:false` = tanpa urutan; paket ber-nomor-urut lama dibuang.
- **HP mengirim minimal 10×/dtk.** Kalau tidak ada data >0,4 dtk, layar menganggap HP diam dan
  menetralkan inputnya, supaya karakter tidak terus berjalan dengan input terakhir.
- **Slot mengikuti ID perangkat** (localStorage HP): menutup browser lalu memindai QR lagi kembali ke
  slot yang sama. **Kode ruang disimpan per tab** (sessionStorage layar): layar yang dimuat ulang
  memakai kode yang sama dan HP tersambung ulang sendiri (±2 dtk).
- **Tanpa registrasi:** server perantara publik PeerJS + STUN Google.
- **Putus dari server perantara BUKAN galat** (perbaikan 13-12-2026). PeerJS melapor `network`
  ("Lost connection to server.") setiap kali WebSocket ke perantara putus, misalnya saat layar HP
  sempat redup. Jalur langsung yang sudah terbuka tidak terpengaruh. Dulu:
  - HP menampilkan "Galat koneksi" yang menempel di atas kontrol selamanya, karena `sambung()`
    tidak melapor ulang selama sambungan masih terbuka;
  - layar melapor "Galat koneksi… Muat ulang halaman" tanpa kabar pulih (Bara Kembar menampilkan ⚠
    menggantikan QR).

  Sekarang: HP mengabaikan galat itu selama jalur langsung terbuka. Layar memanggil
  `onPerantara(false/true)` dan menyambung ulang sendiri. `onGalat` hanya untuk galat yang tidak pulih.

## Batasan jaringan (diuji di HP sungguhan, 24-11-2026)
- **WiFi router yang sama: jalan, ping ±15 ms.** Cukup untuk game aksi.
- **Laptop di hotspot HP: gagal** di langkah jalur langsung (ICE). Relay (TURN) gratis tanpa
  registrasi sudah tidak ada: relay bawaan PeerJS dan Open Relay tidak bisa di-resolve.
  Kalau hotspot perlu didukung, tambahkan relay berakun (mis. Metered/ExpressTURN) di `koneksi.js`.
  Konsekuensinya: kunci relay terlihat di kode statis.
- HP menampilkan diagnosis bertahap (perantara → layar ditemukan → jalur langsung) bila gagal.

## Resep uji otomatis
Skrip uji disimpan di scratchpad, bukan di repo.
1. Server statis Node: `/` = repo, `/__uji/` = folder uji di scratchpad.
2. Halaman pembungkus di `/__uji/` berisi iframe layar (`/uji-koneksi/` atau halaman game) dan
   iframe HP `/pad/?id=hp1#KODE`, `/pad/?id=hp2#KODE`. Parameter `?id=` memaksa ID perangkat
   berbeda per iframe, karena localStorage dipakai bersama satu origin.
3. Edge headless `--remote-debugging-port`, dikendalikan dari Node lewat WebSocket bawaan
   (DevTools Protocol). Baca `kode` dari iframe layar, klik `#tombolGabung` di iframe HP, lalu kirim
   sentuhan dengan `Input.dispatchTouchEvent` (koordinat halaman = posisi iframe + posisi di HP).
   Koneksinya memakai server PeerJS sungguhan.
4. Periksa lewat `Runtime.evaluate`: `ujiState.pad.pemain` (input, aktif, tersambung),
   `st` di iframe HP. Untuk meniru HP mendadak diam: `net.kirim=()=>false` di iframe HP.
   Untuk meniru jalur langsung gagal: ganti `window.Peer` di iframe HP dengan subclass yang
   memakai `config:{iceServers:[], iceTransportPolicy:'relay'}`.
   Untuk meniru putus dari server perantara: simpan setiap instance lewat subclass `Peer`
   (`window.__peers.push(this)`), lalu `__peers[0].socket._socket.close()`. Di halaman layar, subclass
   harus disisipkan sebelum `koneksi.js` dimuat (salin HTML ke scratchpad + `<base href>`).

## Hasil uji di HP sungguhan
- 25-11-2026: tata letak `aksi` versi dua zona berarah (contoh RANGED/SHIELD + MELEE/DASH) dinyatakan
  **OK** oleh pemilik di halaman `uji-koneksi` (WiFi router yang sama).
- Belum dilaporkan khusus: menutup browser HP lalu memindai lagi, dan memuat ulang halaman layar,
  di jaringan sungguhan (sudah lulus uji otomatis).
