'use strict';
// =====================================================================
// kontroler.js — layar HTML "Pilih kontroler" (#kontroler), layar "Sambungkan HP"
// (#koneksi), dan HP sebagai kontroler lewat ../pad/ (CoopPad).
//
// Pustaka pad (PeerJS, QR) baru dimuat bila ada slot yang memilih HP, supaya
// main tanpa HP tidak perlu internet.
// HP_SLOT: id perangkat HP → slot aktif. Pemetaan saat menyambungkan HP masih berupa draf.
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
  const slot = new Map([...HP_SLOT].filter(([, s]) => KTR.draf[s] === 'hp'));
  isiSlotHP(slot);
  tampil('kontroler', false);
  if (semuaHPTersambung(slot)) terapkanPilihanKontroler(slot);
  else bukaKoneksi(slot);
}
function terapkanPilihanKontroler(slot) {
  G.kontrol = KTR.draf;
  KTR.draf = null;
  HP_SLOT = new Map([...slot].filter(([, s]) => G.kontrol[s] === 'hp'));
  HP_KETUK.fill(0);
  for (const [id, s] of HP_SLOT) tandaiHP(pad.pemain.get(id), s);
  simpanan.kontrol = G.kontrol; tulisSimpanan();
  if (KTR.asal === 'menu') {
    segarkanSlot();
    mulaiPilih();
  } else {
    terapkanKontrolerTengah();
    tampil('jeda', true);
  }
}
function kembaliKontroler() {
  KTR.draf = null;
  tampil('kontroler', false);
  if (KTR.asal === 'menu') { tampil('menu', true); segarkanMenu(); } else tampil('jeda', true);
}

// ---------------------------------------------------------------------
// HP sebagai kontroler
// ---------------------------------------------------------------------
let pad = null, padMemuat = null, HP_SLOT = new Map();
const HP_KETUK = [0, 0, 0, 0];
const KON = { slot: null, selesaiT: null };

function muatSkrip(src) {
  return new Promise((ok, gagal) => {
    const el = document.createElement('script');
    el.src = src; el.onload = ok;
    el.onerror = () => { el.remove(); gagal(new Error('gagal memuat ' + src)); };
    document.head.appendChild(el);
  });
}
function siapkanPad() {
  if (pad) return Promise.resolve();
  if (padMemuat) return padMemuat;
  padMemuat = (async () => {
    if (!window.Peer) await muatSkrip('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js');
    if (!window.qrcode) await muatSkrip('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js');
    if (typeof CoopNet === 'undefined') await muatSkrip('../pad/koneksi.js');
    if (typeof CoopPad === 'undefined') await muatSkrip('../pad/kontrol.js');
    pad = CoopPad.host({
      susunan: susunanHP(),
      onSiap(kode, url) {
        document.getElementById('kodePad').textContent = kode;
        document.getElementById('urlPad').textContent = url.replace(/^https?:\/\//, '').replace(/#.*$/, '');
        const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
        document.getElementById('qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
        if (KON.slot && !semuaHPTersambung(KON.slot)) {
          statusKoneksi(location.protocol === 'file:' ? 'Dibuka dari file lokal: QR hanya berguna di situs online.' : 'Menunggu HP…');
        }
      },
      onMasuk: pasangHP, onKembali: pasangHP,
      onKeluar: () => segarkanKoneksi(),
      onGalat: err => statusKoneksi('Galat koneksi: ' + (err && err.type || err)),
      onAksi: aksiHP,
    });
  })().finally(() => { padMemuat = null; });
  return padMemuat;
}

function tandaiHP(p, s) {
  // HP menampilkan nomor & warna slot game (dikirim bersama ping berikutnya).
  if (p) { p.nomor = s + 1; p.warna = WARNA_SLOT[s]; }
}
function pasangHP(p) {
  const s = HP_SLOT.get(p.id);
  if (s != null) { tandaiHP(p, s); HP_KETUK[s] = 0; }
  segarkanKoneksi();
}
// Prioritaskan slot kosong, lalu slot yang HP lamanya terputus. Slot aktif baru berubah saat dikonfirmasi.
function isiSlotHP(slot) {
  if (!pad) return;
  const idDiSlot = new Map([...slot].map(([id, s]) => [s, id]));
  const kosong = [], putus = [];
  KTR.draf.forEach((k, s) => {
    if (k !== 'hp') return;
    const id = idDiSlot.get(s);
    if (id == null) kosong.push(s);
    else if (!pad.pemain.get(id)?.tersambung) putus.push(s);
  });
  const tersedia = [...kosong, ...putus];
  for (const p of pad.pemain.values()) {
    if (!tersedia.length) break;
    if (!p.tersambung || slot.has(p.id)) continue;
    const s = tersedia.shift();
    slot.delete(idDiSlot.get(s));
    slot.set(p.id, s);
  }
}
function hpDiSlot(s, slot = HP_SLOT) {
  if (pad) for (const [id, t] of slot) if (t === s) return pad.pemain.get(id) || null;
  return null;
}
function semuaHPTersambung(slot) {
  return KTR.draf.every((k, s) => k !== 'hp' || hpDiSlot(s, slot)?.tersambung);
}

// Dipanggil bacaInput untuk slot HP.
function bacaHP(s, v) {
  const p = hpDiSlot(s);
  if (!p || !p.tersambung || !p.aktif || G.mode !== 'main') return;
  const g = p.input.gerak;
  if (g && g.tahan && (g.x || g.y)) { v.mx = g.x; v.my = g.y; }
}
function aksiHP(p, id, arah, info) {
  const s = HP_SLOT.get(p.id);
  if (s == null || !p.tersambung) return;
  if (G.mode === 'main' && id === 'gerak') {
    // ketuk = sentuhan singkat tanpa geser (durasi diukur di HP); dua ketukan berdekatan = skill
    if (info.durasi >= KETUK_MAKS || info.geser > 0.05) return;
    const kini = performance.now();
    if (kini - HP_KETUK[s] < KETUK_JEDA + 150) { MINTA_SKILL[s] = true; HP_KETUK[s] = 0; } else HP_KETUK[s] = kini;
  } else if (G.mode === 'pilih') {
    // tahap kartu: daftar pilihan tegak → ◀ = sorot naik, ▶ = sorot turun (RESET = kembali)
    const kartu = G.pilih?.[s]?.tahap === 'kartu';
    const aksi = { kiri: kartu ? 'atas' : 'kiri', kanan: kartu ? 'bawah' : 'kanan', siap: 'skill', bot: 'atas', reset: 'reset' }[id];
    if (aksi) tombolPilih(s, aksi);
  } else if (G.mode === 'cerita') {
    if (id === 'lanjut') lanjutCerita(); else if (id === 'lewati') lewatiCerita();
  } else if (G.mode === 'sinema' && G.sinema && G.sinema.ketuk) { // KREDIT
    if (id === 'lanjut') G.sinema.ketuk(null, null); else if (id === 'lewati') G.sinema.lewati();
  } else if (G.mode === 'upgrade') {
    const aksi = { atas: 'atas', bawah: 'bawah', kiri: 'atas', kanan: 'bawah', pilih: 'skill' }[id];
    if (aksi) tombolUpgrade(s, aksi);
  }
}

function susunanHP() {
  if (G.mode === 'pilih') return SUSUNAN_HP.pilih;
  if (G.mode === 'upgrade') return SUSUNAN_HP.upgrade;
  if (G.mode === 'cerita' || (G.mode === 'sinema' && G.sinema && G.sinema.ketuk)) return SUSUNAN_HP.cerita;
  return SUSUNAN_HP.main;
}
const SUSUNAN_HP = {
  main: { nama: 'empat-main', orientasi: 'mendatar', tombol: [],
    zona: [{ id: 'gerak', jenis: 'arah', area: [0, 0, 1, 1], label: 'SERET = JALAN', warna: '#ffd23a', petunjuk: 'diam = serang · ketuk 2× = skill' }] },
  pilih: { nama: 'empat-pilih', orientasi: 'mendatar', zona: [], tombol: [
    { id: 'kiri', label: '◀ ▲', warna: '#9aa3c7', area: [0, 0, 0.3, 1] }, // ganti peran; saat memilih upgrade = sorot naik
    { id: 'kanan', label: '▶ ▼', warna: '#9aa3c7', area: [0.3, 0, 0.6, 1] },
    { id: 'siap', label: 'SIAP', warna: '#7ee07a', area: [0.6, 0, 1, 0.6] },
    { id: 'reset', label: 'RESET', warna: '#ff8a6a', area: [0.6, 0.6, 0.8, 1] },
    { id: 'bot', label: 'ATUR BOT', warna: '#b48cff', area: [0.8, 0.6, 1, 1] },
  ] },
  cerita: { nama: 'empat-cerita', orientasi: 'mendatar', zona: [], tombol: [
    { id: 'lanjut', label: 'LANJUT ▶', warna: '#7ee07a', area: [0, 0, 0.72, 1] },
    { id: 'lewati', label: 'LEWATI ⏩', warna: '#c9b8a0', area: [0.72, 0, 1, 1] },
  ] },
  upgrade: { nama: 'empat-upgrade', orientasi: 'mendatar', zona: [], tombol: [
    // dua langkah seperti di layar: sorot (baca keterangannya di layar) lalu PILIH; juga mencakup Warisan
    // pilihan di layar tersusun atas → bawah: tombol ▲ ▼ bertumpuk
    { id: 'atas', label: '▲', warna: '#9aa3c7', area: [0, 0, 0.6, 0.5] },
    { id: 'bawah', label: '▼', warna: '#9aa3c7', area: [0, 0.5, 0.6, 1] },
    { id: 'pilih', label: 'PILIH ✓', warna: '#7ee07a', area: [0.6, 0, 1, 1] },
  ] },
};
// Tiap frame: kirim susunan baru ke HP bila mode berubah.
function aturSusunanHP() {
  if (!pad) return;
  const s = susunanHP();
  if (pad.susunan !== s) pad.gantiSusunan(s);
}

// ---------- layar "Sambungkan HP" ----------
function bukaKoneksi(slot) {
  KON.slot = slot;
  tampil('koneksi', true);
  statusKoneksi(pad ? 'Menunggu HP…' : 'Memuat…');
  segarkanKoneksi();
  siapkanPad().then(() => {
    if (KON.slot === slot) segarkanKoneksi();
  }, err => {
    if (KON.slot === slot) statusKoneksi('Tidak bisa memuat pustaka HP. Periksa internet, tekan Kembali, lalu OK untuk mencoba lagi. ' + err.message);
  });
}
function statusKoneksi(t) { document.getElementById('statusHP').textContent = t; }
function segarkanKoneksi() {
  const slot = KON.slot;
  if (!slot) return;
  const sempatSiap = KON.selesaiT !== null;
  clearTimeout(KON.selesaiT);
  KON.selesaiT = null;
  isiSlotHP(slot);
  let html = '';
  for (let s = 0; s < 4; s++) {
    if (KTR.draf[s] !== 'hp') continue;
    const p = hpDiSlot(s, slot), ok = p && p.tersambung;
    html += '<div style="color:' + WARNA_SLOT[s] + '"><b>P' + (s + 1) + '</b> 📱 ' + (ok ? '✔ tersambung' : p ? 'terputus…' : 'menunggu…') + '</div>';
  }
  document.getElementById('daftarHP').innerHTML = html;
  if (semuaHPTersambung(slot)) {
    statusKoneksi('Semua HP tersambung!');
    KON.selesaiT = setTimeout(selesaiKoneksi, 900);
  } else if (sempatSiap) statusKoneksi('Menunggu HP…');
}
function tutupKoneksi() {
  clearTimeout(KON.selesaiT);
  KON.selesaiT = null; KON.slot = null;
  tampil('koneksi', false);
}
function selesaiKoneksi() {
  const slot = KON.slot;
  if (!slot) return;
  if (!semuaHPTersambung(slot)) { segarkanKoneksi(); return; }
  tutupKoneksi();
  terapkanPilihanKontroler(slot);
}
// Slot HP yang belum tersambung diisi bot.
function lanjutTanpaHP() {
  const slot = KON.slot;
  if (!slot) return;
  isiSlotHP(slot);
  KTR.draf = KTR.draf.map((k, s) => k === 'hp' && !hpDiSlot(s, slot)?.tersambung ? 'bot' : k);
  if (!KTR.draf.some(k => KONTROLER[k].manusia)) KTR.draf[0] = 'sentuh';
  selesaiKoneksi();
}
function kembaliKoneksi() {
  tutupKoneksi();
  segarkanKontroler();
  tampil('kontroler', true);
}

function pasangKontroler() {
  document.getElementById('tKontrolerOK').addEventListener('click', okKontroler);
  document.getElementById('tKontrolerKembali').addEventListener('click', kembaliKontroler);
  document.getElementById('tTanpaHP').addEventListener('click', lanjutTanpaHP);
  document.getElementById('tKoneksiKembali').addEventListener('click', kembaliKoneksi);
}
