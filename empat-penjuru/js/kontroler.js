'use strict';
// =====================================================================
// kontroler.js — layar HTML "Pilih kontroler" (#kontroler), layar "Sambungkan HP"
// (#koneksi), dan HP sebagai kontroler lewat ../pad/ (CoopPad).
//
// Pustaka pad (PeerJS, QR) baru dimuat bila ada slot yang memilih HP, supaya
// main tanpa HP tidak perlu internet.
// HP_SLOT: id perangkat HP → slot. HP yang memindai ulang kembali ke slot yang sama.
// Susunan kontrol HP mengikuti mode (aturSusunanHP dipanggil tiap frame):
//   main    : satu zona 'arah' selebar layar (seret = jalan, ketuk 2× = skill)
//   pilih   : ◀ ▶ SIAP + RESET (upgrade) + ATUR BOT
//   upgrade : 3 tombol pilihan upgrade
// =====================================================================

const KTR = { asal: 'menu', draf: null };

function bukaKontroler(asal) {
  KTR.asal = asal;
  KTR.draf = G.kontrol.slice();
  tampil('menu', false); tampil('jeda', false); tampil('akhir', false);
  segarkanKontroler();
  tampil('kontroler', true);
}

const NAMA_KUADRAN = ['kiri bawah', 'kanan bawah', 'kiri atas', 'kanan atas'];
function segarkanKontroler() {
  const kotak = document.getElementById('barisKontroler');
  kotak.innerHTML = '';
  // Grid diisi dari kiri atas; P3 dan P4 menempati baris atas.
  for (const s of [2, 3, 0, 1]) {
    const baris = document.createElement('label');
    baris.className = 'barisK';
    baris.innerHTML = '<span class="namaK" style="color:' + WARNA_SLOT[s] + '"><b>P' + (s + 1) + '</b> <small>' + NAMA_KUADRAN[s] + '</small></span>';
    const pilih = document.createElement('select');
    for (const k of URUT_KONTROLER) {
      const o = document.createElement('option');
      const K = KONTROLER[k];
      o.value = k; o.textContent = (K.ikon ? K.ikon + ' ' : '') + K.nama;
      // Keyboard 1/2/3 & mouse hanya untuk satu pemain: yang sudah dipakai slot lain redup.
      o.disabled = !!K.tunggal && KTR.draf.some((x, t) => t !== s && x === k);
      o.selected = KTR.draf[s] === k;
      pilih.appendChild(o);
    }
    pilih.addEventListener('change', () => { KTR.draf[s] = pilih.value; segarkanKontroler(); });
    baris.appendChild(pilih);
    kotak.appendChild(baris);
  }
  const adaManusia = KTR.draf.some(k => KONTROLER[k].manusia);
  document.getElementById('tKontrolerOK').disabled = !adaManusia;
  const catatan = [];
  if (!adaManusia) catatan.push('Minimal satu pemain memakai kontroler.');
  if (KTR.draf.includes('kb3')) catatan.push('Keyboard 3 bisa macet di sebagian keyboard (banyak tombol ditekan bersamaan). Untuk 3–4 pemain di depan komputer, sebaiknya HP sebagai kontroler.');
  if (KTR.draf.includes('hp')) catatan.push('HP sebagai kontroler: HP dan perangkat ini harus di WiFi router yang sama (hotspot HP tidak bisa).');
  document.getElementById('catatanKontroler').innerHTML = catatan.join('<br>');
}

function okKontroler() {
  Snd.siap();
  if (KTR.asal === 'menu') layarPenuh();
  G.kontrol = KTR.draf.slice();
  simpanan.kontrol = G.kontrol; tulisSimpanan();
  // HP yang slotnya tidak lagi memakai HP dilepas dari slot itu.
  for (const [id, s] of HP_SLOT) if (G.kontrol[s] !== 'hp') HP_SLOT.delete(id);
  segarkanSlot();
  tampil('kontroler', false);
  const selesai = () => {
    segarkanSlot();
    if (KTR.asal === 'menu') mulaiPilih();
    else { terapkanKontrolerTengah(); tampil('jeda', true); }
  };
  if (G.kontrol.includes('hp') && !semuaHPTersambung()) bukaKoneksi(selesai);
  else selesai();
}
function kembaliKontroler() {
  tampil('kontroler', false);
  if (KTR.asal === 'menu') { tampil('menu', true); segarkanMenu(); } else tampil('jeda', true);
}

// ---------------------------------------------------------------------
// HP sebagai kontroler
// ---------------------------------------------------------------------
let pad = null, padMemuat = null;
const HP_SLOT = new Map();
const HP_KETUK = [0, 0, 0, 0];
const KON = { lanjut: null, selesaiT: null };

function muatSkrip(src) {
  return new Promise((ok, gagal) => {
    const el = document.createElement('script');
    el.src = src; el.onload = ok; el.onerror = () => gagal(new Error('gagal memuat ' + src));
    document.head.appendChild(el);
  });
}
function siapkanPad() {
  if (pad) return Promise.resolve();
  if (padMemuat) return padMemuat;
  padMemuat = (async () => {
    if (!window.Peer) await muatSkrip('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js');
    if (!window.qrcode) await muatSkrip('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js');
    if (!window.CoopNet) await muatSkrip('../pad/koneksi.js');
    if (!window.CoopPad) await muatSkrip('../pad/kontrol.js');
    pad = CoopPad.host({
      susunan: susunanHP(),
      onSiap(kode, url) {
        document.getElementById('kodePad').textContent = kode;
        document.getElementById('urlPad').textContent = url.replace(/^https?:\/\//, '').replace(/#.*$/, '');
        const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
        document.getElementById('qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
        statusKoneksi(location.protocol === 'file:' ? 'Dibuka dari file lokal: QR hanya berguna di situs online.' : 'Menunggu HP…');
      },
      onMasuk: pasangHP, onKembali: pasangHP,
      onKeluar: () => segarkanKoneksi(),
      onGalat: err => statusKoneksi('Galat koneksi: ' + (err && err.type || err)),
      onAksi: aksiHP,
    });
  })();
  padMemuat.catch(err => statusKoneksi('Tidak bisa memuat pustaka HP (perlu internet). ' + err.message));
  return padMemuat;
}

function pasangHP(p) {
  if (!HP_SLOT.has(p.id)) {
    const dipakai = new Set(HP_SLOT.values());
    const s = [0, 1, 2, 3].find(t => G.kontrol[t] === 'hp' && !dipakai.has(t));
    if (s != null) HP_SLOT.set(p.id, s);
  }
  const s = HP_SLOT.get(p.id);
  // HP menampilkan nomor & warna slot game (dikirim bersama ping berikutnya).
  if (s != null) { p.nomor = s + 1; p.warna = WARNA_SLOT[s]; }
  segarkanKoneksi();
}
function hpDiSlot(s) {
  if (!pad) return null;
  for (const [id, t] of HP_SLOT) if (t === s) return pad.pemain.get(id) || null;
  return null;
}
function semuaHPTersambung() {
  return [0, 1, 2, 3].every(s => G.kontrol[s] !== 'hp' || (hpDiSlot(s) && hpDiSlot(s).tersambung));
}

// Dipanggil bacaInput untuk slot HP.
function bacaHP(s, v) {
  const p = hpDiSlot(s);
  if (!p || !p.aktif || G.mode !== 'main') return;
  const g = p.input.gerak;
  if (g && g.tahan && (g.x || g.y)) { v.mx = g.x; v.my = g.y; }
}
function aksiHP(p, id, arah, info) {
  const s = HP_SLOT.get(p.id);
  if (s == null) return;
  if (G.mode === 'main' && id === 'gerak') {
    // ketuk = sentuhan singkat tanpa geser (durasi diukur di HP); dua ketukan berdekatan = skill
    if (info.durasi >= KETUK_MAKS || info.geser > 0.05) return;
    const kini = performance.now();
    if (kini - HP_KETUK[s] < KETUK_JEDA + 150) { MINTA_SKILL[s] = true; HP_KETUK[s] = 0; } else HP_KETUK[s] = kini;
  } else if (G.mode === 'pilih') {
    const aksi = { kiri: 'kiri', kanan: 'kanan', siap: 'skill', bot: 'atas', reset: 'reset' }[id];
    if (aksi) tombolPilih(s, aksi);
  } else if (G.mode === 'cerita') {
    if (id === 'lanjut') lanjutCerita(); else if (id === 'lewati') lewatiCerita();
  } else if (G.mode === 'upgrade') {
    const i = ['u0', 'u1', 'u2'].indexOf(id);
    if (i >= 0) pilihUpgrade(s, URUT_JALUR[i]);
  }
}

function susunanHP() {
  if (G.mode === 'pilih') return SUSUNAN_HP.pilih;
  if (G.mode === 'upgrade') return SUSUNAN_HP.upgrade;
  if (G.mode === 'cerita') return SUSUNAN_HP.cerita;
  return SUSUNAN_HP.main;
}
const SUSUNAN_HP = {
  main: { nama: 'empat-main', orientasi: 'mendatar', tombol: [],
    zona: [{ id: 'gerak', jenis: 'arah', area: [0, 0, 1, 1], label: 'SERET = JALAN', warna: '#ffd23a', petunjuk: 'diam = serang · ketuk 2× = skill' }] },
  pilih: { nama: 'empat-pilih', orientasi: 'mendatar', zona: [], tombol: [
    { id: 'kiri', label: '◀', warna: '#9aa3c7', area: [0, 0, 0.3, 1] },
    { id: 'kanan', label: '▶', warna: '#9aa3c7', area: [0.3, 0, 0.6, 1] },
    { id: 'siap', label: 'SIAP', warna: '#7ee07a', area: [0.6, 0, 1, 0.6] },
    { id: 'reset', label: 'RESET', warna: '#ff8a6a', area: [0.6, 0.6, 0.8, 1] },
    { id: 'bot', label: 'ATUR BOT', warna: '#b48cff', area: [0.8, 0.6, 1, 1] },
  ] },
  cerita: { nama: 'empat-cerita', orientasi: 'mendatar', zona: [], tombol: [
    { id: 'lanjut', label: 'LANJUT ▶', warna: '#7ee07a', area: [0, 0, 0.72, 1] },
    { id: 'lewati', label: 'LEWATI ⏩', warna: '#c9b8a0', area: [0.72, 0, 1, 1] },
  ] },
  upgrade: { nama: 'empat-upgrade', orientasi: 'mendatar', zona: [], tombol: [
    { id: 'u0', label: 'OFENSIF', warna: '#ff7a5c', area: [0, 0, 1 / 3, 1] },
    { id: 'u1', label: 'DEFENSIF', warna: '#4fc3ff', area: [1 / 3, 0, 2 / 3, 1] },
    { id: 'u2', label: 'SKILL', warna: '#ffc34d', area: [2 / 3, 0, 1, 1] },
  ] },
};
// Tiap frame: kirim susunan baru ke HP bila mode berubah.
function aturSusunanHP() {
  if (!pad) return;
  const s = susunanHP();
  if (pad.susunan !== s) pad.gantiSusunan(s);
}

// ---------- layar "Sambungkan HP" ----------
function bukaKoneksi(lanjut) {
  KON.lanjut = lanjut;
  clearTimeout(KON.selesaiT);
  tampil('koneksi', true);
  segarkanKoneksi();
  siapkanPad().then(segarkanKoneksi, () => {});
}
function statusKoneksi(t) { document.getElementById('statusHP').textContent = t; }
function segarkanKoneksi() {
  const el = document.getElementById('daftarHP');
  if (!el) return;
  let html = '';
  for (let s = 0; s < 4; s++) {
    if (G.kontrol[s] !== 'hp') continue;
    const p = hpDiSlot(s), ok = p && p.tersambung;
    html += '<div style="color:' + WARNA_SLOT[s] + '"><b>P' + (s + 1) + '</b> 📱 ' + (ok ? '✔ tersambung' : p ? 'terputus…' : 'menunggu…') + '</div>';
  }
  el.innerHTML = html;
  const terbuka = !document.getElementById('koneksi').hidden;
  if (terbuka && semuaHPTersambung()) {
    statusKoneksi('Semua HP tersambung!');
    clearTimeout(KON.selesaiT);
    KON.selesaiT = setTimeout(selesaiKoneksi, 900);
  }
}
function selesaiKoneksi() {
  if (document.getElementById('koneksi').hidden) return;
  tampil('koneksi', false);
  const f = KON.lanjut; KON.lanjut = null;
  if (f) f();
}
// Slot HP yang belum tersambung diisi bot.
function lanjutTanpaHP() {
  for (let s = 0; s < 4; s++) if (G.kontrol[s] === 'hp' && !(hpDiSlot(s) && hpDiSlot(s).tersambung)) G.kontrol[s] = 'bot';
  if (!G.kontrol.some((k, s) => slotManusia(s))) G.kontrol[0] = 'sentuh';
  simpanan.kontrol = G.kontrol; tulisSimpanan();
  selesaiKoneksi();
}
function kembaliKoneksi() {
  clearTimeout(KON.selesaiT);
  tampil('koneksi', false);
  bukaKontroler(KTR.asal);
}

function pasangKontroler() {
  document.getElementById('tKontrolerOK').addEventListener('click', okKontroler);
  document.getElementById('tKontrolerKembali').addEventListener('click', kembaliKontroler);
  document.getElementById('tTanpaHP').addEventListener('click', lanjutTanpaHP);
  document.getElementById('tKoneksiKembali').addEventListener('click', kembaliKoneksi);
}
