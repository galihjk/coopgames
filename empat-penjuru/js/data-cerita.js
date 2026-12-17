'use strict';
// =====================================================================
// data-cerita.js — NASKAH adegan dialog. Boleh diubah tanpa menyentuh kode.
//
// Tiap baris: { siapa, wajah, teks, jikaAda, aksi }
//   siapa   : 'kisah' (narator, tanpa potret) | 'ratu' | 'lendi' | 'golem' | 'raja' | 'tirta'
//             (tokoh baru: tambah potretnya di TOKOH, cerita.js)
//   wajah   : biasa | senang | kaget | marah | malu | sedih | bingung | cemberut   (boleh dikosongkan = biasa)
//   jikaAda : (opsional) baris hanya muncul bila peran itu ada di tim: 'ksatria' | 'pemanah' | 'penyihir' | 'penyembuh'
//   aksi    : (opsional) kejadian di dunia saat baris ini mulai: 'lendiMuncul' | 'kabur' (bos penjahat lari)
// Pahlawan tidak berbicara (pemain = pahlawan). Usahakan ±6–8 baris per adegan.
//
// Kapan diputar:
//   prolog      : memulai Level 1 dari menu
//   peta[n]     : peta perjalanan sebelum Level n (n ≥ 2), setelah menekan LANJUT
//   tugu[n]     : saat semua berkumpul di Tugu Segel Level n, sebelum Tanda bangkit & upgrade (sekali)
//   bangun[n]   : setelah tugu menyala dan bos bangun, sebelum bertarung (sekali; bos sudah terlihat)
//   bos[n]      : setelah bos Level n kalah, sebelum ringkasan
// Adegan dilewati otomatis bila tidak ada pemain manusia (semua bot).
// musik: (opsional) lagu selama adegan; '@bos' = lagu bos level ini. Bawaan: 'tenang'.
// Di dunia, kamera menuju badan pembicara; Ratu tampil sebagai proyeksi (ia tidak hadir di Arunika secara langsung).
// =====================================================================

const CERITA = {
  prolog: { latar: 'hikayat', baris: [
    { siapa: 'kisah', teks: 'Dahulu kala, negeri Arunika hampir ditelan Kabut Kelabu, kabut yang memadamkan warna, suara, dan kehidupan.' },
    { siapa: 'kisah', teks: 'Lewat Gerbang Empat Penjuru, pahlawan dari dunia lain datang. Bersama para Penjaga Agung, mereka menyegel Kabut di sepuluh Tugu Segel.' },
    { siapa: 'kisah', teks: 'Seribu tahun berlalu. Kini segel itu retak, dan dari celahnya Kabut kembali merembes…' },
    { siapa: 'ratu', wajah: 'kaget', teks: 'Berhasil?! Gerbangnya… terbuka! Selamat datang di Arunika, para pahlawan!' },
    { siapa: 'ratu', wajah: 'malu', teks: 'Aku Ratu Kirana. Maaf memanggil kalian mendadak. Tadinya mantraku mau kuucapkan dengan lebih… megah.' },
    { siapa: 'ratu', wajah: 'sedih', teks: 'Tugu-tugu mulai padam. Bila semuanya padam, Arunika akan pudar untuk selamanya.' },
    { siapa: 'ratu', wajah: 'biasa', teks: 'Tanda bercahaya di tangan kalian adalah Tanda Penjuru. Setiap tugu yang menyala akan membangkitkannya.' },
    { siapa: 'ratu', wajah: 'senang', teks: 'Dan aku berjanji: bila sepuluh tugu menyala, Gerbang akan membawa kalian pulang.' },
    { siapa: 'ratu', wajah: 'kaget', teks: 'Oh, satu lagi! Kalian hanya kuat selama bersama. Jangan berpencar, ya!' },
  ] },

  peta: {
    2: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Tugu pertama menyala! Lihat, cahayanya sudah tampak di peta.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Berikutnya Hutan Gugur! Daunnya merah, kuning, jingga… seperti permen!' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Tapi katanya di sana banyak tawon.' },
      { siapa: 'ratu', wajah: 'bingung', teks: 'Kamu takut tawon, Lendi?' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Aku lengket. Tawon yang menempel di badanku tidak bisa lepas. Itu masalah untuk kami berdua.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Hati-hati juga dengan angin di lorong hutan. Berlindunglah di balik pohon.' },
    ] },
    3: { latar: 'peta', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Dua tugu menyala! Berikutnya Pantai Karang, di ujung selatan Arunika.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Di sana tinggal Tirta, si Penyu Karang, Penjaga Agung Selatan. Ia menjaga pantai itu sejak sebelum aku lahir.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Penjaga Agung? Yang besar seperti Golem?' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Jauh lebih besar. Dan kalau Kabut sudah merasukinya…' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Awas air pasang. Pasir basah bisa tergenang dalam sekejap. Tunggu surut sebelum menyeberang.' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Aku tidak bisa berenang. Aku cuma bisa… mengapung sedikit.' },
    ] },
  },

  tugu: {
    1: { musik: 'tugu', baris: [
      { siapa: 'ratu', wajah: 'senang', teks: 'Itu dia, Tugu Segel! Kalian berdiri bersama di dekatnya… rasakan, Tanda kalian bangkit!' },
      { siapa: 'ratu', wajah: 'bingung', teks: 'Hmm, siapa yang tidur di sana? Besar sekali… dan berlumut.' },
    ] },
    2: { musik: 'tugu', baris: [
      { siapa: 'lendi', wajah: 'kaget', teks: 'Eh, eh! Ada yang tidur di atas peti… pakai mahkota!' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Tugu dulu. Berdiri bersama, biarkan Tanda kalian bangkit.' },
    ] },
    3: { musik: 'tugu', baris: [
      { siapa: 'lendi', wajah: 'kaget', teks: 'Batu besar di sana… bernapas?' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Itu bukan batu, Lendi. Itu cangkangnya. Tirta sedang tidur… diselimuti Kabut.' },
    ] },
  },

  bangun: {
    1: { musik: '@bos', baris: [
      { siapa: 'golem', wajah: 'marah', teks: 'GRRR… PERGI… DARI… HUTANKU…' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Golem Lumut, penjaga rimba ini. Kabut merasukinya.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Jangan khawatir menyakitinya. Kalahkan dia, dan Kabut akan terlepas darinya.' },
      { siapa: 'ratu', wajah: 'kaget', teks: 'Penyembuh, jaga teman-temanmu! Pukulannya berat!', jikaAda: 'penyembuh' },
    ] },
    2: { musik: '@bos', baris: [
      { siapa: 'raja', wajah: 'senang', teks: 'HAH! Akhirnya kalian sampai! Akulah Raja Goblin, penguasa Hutan Gugur, calon penguasa seluruh Arunika, pemilik kapak terbesar, dan—' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Kapaknya kecil, kok.' },
      { siapa: 'raja', wajah: 'marah', teks: 'JANGAN POTONG PIDATOKU! Sang Kabut sudah berjanji: bila tugu ini padam, hutan ini milikku!' },
      { siapa: 'ratu', wajah: 'marah', teks: 'Bersekutu dengan Kabut? Kamu tidak tahu apa yang kamu lakukan!' },
      { siapa: 'raja', wajah: 'senang', teks: 'Aku tahu persis! Aku jadi kaya! Pasukan, SERBU!' },
    ] },
    3: { musik: '@bos', baris: [
      { siapa: 'tirta', wajah: 'marah', teks: 'Siii… apaaa… yang… menggaaanggu… tidurku…' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Bicaranya pelan sekali.' },
      { siapa: 'tirta', wajah: 'marah', teks: 'Pantai… ini… milik… Kabut… sekaraaang…' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Tirta, ini aku, Kirana! Cucu dari cucu dari… ah, sudahlah. Kabut sudah menguasainya.' },
      { siapa: 'ratu', wajah: 'biasa', teks: 'Ombaknya menyapu satu jalur lurus, menyingkirlah ke samping! Bila ia masuk cangkang, kalahkan anak-anak kepitingnya.' },
    ] },
  },

  bos: {
    1: { baris: [
      { siapa: 'golem', wajah: 'malu', teks: 'Maaf… tadi aku memukul kalian. Kabut itu membuat kepalaku pusing.' },
      { siapa: 'lendi', wajah: 'kaget', teks: 'Psst! Di bawah sini! Tolong angkat kakinya!', aksi: 'lendiMuncul' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Kamu menduduki aku. Dua kali.' },
      { siapa: 'golem', wajah: 'malu', teks: 'Dan penyihir itu membakar alisku.', jikaAda: 'penyihir' },
      { siapa: 'lendi', wajah: 'bingung', teks: '…Kamu tidak punya alis.', jikaAda: 'penyihir' },
      { siapa: 'golem', wajah: 'senang', teks: 'Pedang ksatria itu geli juga. Terima kasih sudah membangunkanku.', jikaAda: 'ksatria' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Bagus! Tugu pertama menyala! Tinggal… sembilan lagi. Hehe.' },
      { siapa: 'lendi', wajah: 'malu', teks: 'Namaku Lendi. Aku tersesat sendirian di hutan ini. Boleh aku ikut kalian?' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Tentu saja! Makin ramai, makin sulit Kabut mendekat.' },
    ] },
    2: { baris: [
      { siapa: 'raja', wajah: 'kaget', teks: 'Tidak mungkin! Aku kalah oleh… oleh rombongan aneh ini?!' },
      { siapa: 'raja', wajah: 'marah', teks: 'Awas kalian! Aku akan kembali! Dengan kapak yang LEBIH BESAR!' },
      { siapa: 'raja', wajah: 'kaget', teks: 'Mundur! MUNDUR!', aksi: 'kabur' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Dia lari meninggalkan mahkotanya… eh, tidak jadi, dia balik mengambilnya.' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Pemanah, tadi panahmu hampir mengenai aku.', jikaAda: 'pemanah' },
      { siapa: 'ratu', wajah: 'sedih', teks: 'Ternyata ada yang sengaja membantu Kabut… Raja Goblin pasti tidak sendirian.' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Tapi tugu kedua menyala! Hutan Gugur kembali berwarna.' },
      { siapa: 'lendi', wajah: 'senang', teks: 'Dua tugu! Eh… sepuluh itu masih jauh, ya?' },
      { siapa: 'ratu', wajah: 'malu', teks: 'Sedikit jauh. Sedikit sekali. Tinggal delapan. Berikutnya: Pantai Karang!' },
    ] },
    3: { baris: [
      { siapa: 'tirta', wajah: 'malu', teks: 'Ooh… kepalaku… terang… sekali…' },
      { siapa: 'tirta', wajah: 'bingung', teks: 'Kalian… siapa…? Apakah… sudah… waktunya… makan siang…?' },
      { siapa: 'lendi', wajah: 'bingung', teks: 'Dia lupa semuanya.' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Tirta, Penjaga Selatan! Kabut sudah lepas darimu. Mereka para pahlawan dari Gerbang.' },
      { siapa: 'tirta', wajah: 'senang', teks: 'Pahlawan… Gerbang… Aku… ingat… Seribu tahun… lalu… juga… begini…' },
      { siapa: 'tirta', wajah: 'malu', teks: 'Terima kasih… sudah… memijat… punggungku… yang… pegal…', jikaAda: 'penyembuh' },
      { siapa: 'tirta', wajah: 'biasa', teks: 'Aku… bersumpah… membantu kalian… nanti… bila… aku… sudah… sampai…' },
      { siapa: 'lendi', wajah: 'cemberut', teks: 'Sampai kapan?' },
      { siapa: 'ratu', wajah: 'senang', teks: 'Tiga tugu menyala, dan Penjaga Agung pertama ada di pihak kita!' },
    ] },
  },
};
