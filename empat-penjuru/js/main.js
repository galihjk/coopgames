'use strict';
// =====================================================================
// main.js — keadaan game (G), alur zona & gelombang, kamera, loop,
// dan penghubung menu HTML (#menu, #jeda, #akhir). Dimuat terakhir.
//
// G.mode: menu → (HTML: kontroler → koneksi HP) → pilih → main ⇄ jeda → akhir
//         → (lanjut) pilih level berikutnya
//         main → upgrade → main (sebelum bos; juga di awal level > 1 bila perlu)
// Slot pemain = kuadran (0 kiri bawah, 1 kanan bawah, 2 kiri atas, 3 kanan atas).
// G.kontrol[s] = kontroler slot itu (lihat KONTROLER di input.js); 'kosong' = tidak ikut.
// =====================================================================

const SIMPAN = 'empatpenjuru';
const G = {
  mode: 'menu',
  kontrol: ['sentuh', 'bot', 'bot', 'bot'], // kontroler per slot
  manusia: 1,          // jumlah slot manusia (dihitung segarkanSlot)
  pilih: [],           // per slot: { i (indeks URUT_PERAN), siap }
  atur: [-1, -1, -1, -1], // slot bot yang sedang diatur pemain keyboard/HP di layar pilih
  pilihT: 0,           // hitung mundur mulai setelah semua SIAP
  peran: [],           // peran tiap slot (bot juga) yang dipakai di level
  banner: null, mulaiT: 0, waktu: 0, kalahT: 0, menangT: 0, goyang: 0,
  levelIdx: 0,
  kesulitan: 'mudah',
  upgrade: Array.from({ length: 4 }, lvKosong), // build per slot, terbawa antar-level
  snapUpgrade: null,         // keadaan upgrade di awal level (untuk "main lagi")
  up: null, upgradeT: 0,
};
let simpanan = {};
try { simpanan = JSON.parse(localStorage.getItem(SIMPAN)) || {}; } catch (e) { simpanan = {}; }
function tulisSimpanan() { try { localStorage.setItem(SIMPAN, JSON.stringify(simpanan)); } catch (e) { /* abaikan */ } }

// ---------------------------------------------------------------------
// Mulai
// ---------------------------------------------------------------------
const pemainSlot = s => tim.find(p => p.slot === s) || null;

function mulaiPilih() {
  G.mode = 'pilih';
  // "Ganti peran" setelah level: upgrade kembali ke keadaan awal level itu
  if (G.ulangLevel && G.snapUpgrade) G.upgrade = salinUpgrade(G.snapUpgrade);
  const lama = simpanan.peran || [];
  G.pilih = [];
  for (let s = 0; s < 4; s++) {
    const i = URUT_PERAN.indexOf(lama[s]);
    // bot langsung siap; perannya tetap bisa diganti teman
    G.pilih.push({ i: i >= 0 ? i : s % URUT_PERAN.length, siap: !slotManusia(s), tahap: 'peran', kursor: null, tanyaReset: 0 });
    if (!slotManusia(s)) lengkapiJatah(s, URUT_PERAN[G.pilih[s].i]);
  }
  G.atur = [-1, -1, -1, -1]; G.pilihT = 0;
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  muatLevel(G.levelIdx);
  aturKamera(true);
  tampil('menu', false); tampil('akhir', false); tampil('jeda', false);
  // Mulai dari menu: Level 1 = prolog, level lain = adegan peta perjalanan level itu (sama dengan tombol LANJUT)
  if (G.dariMenu) {
    G.dariMenu = false;
    const adegan = G.levelIdx === 0 ? CERITA.prolog : CERITA.peta[G.levelIdx + 1];
    if (adegan) mulaiCerita(adegan);
  }
}

function mulaiMain() {
  G.peran = G.pilih.map(s => URUT_PERAN[s.i]);
  simpanan.peran = G.peran; tulisSimpanan();
  const asal = catatAsalTransisi();
  mulaiLevel(false);
  // transisi masuk: tokoh dari panel terbang ke titik mulai
  G.mode = 'transisi'; G.transT = 0; G.transAsal = asal;
}

// Upgrade direset dari menu awal; "main lagi" mengembalikan keadaan awal level.
function resetUpgrade() { G.upgrade = Array.from({ length: 4 }, lvKosong); G.snapUpgrade = null; }
const salinUpgrade = daftar => daftar.map(salinBuild);

function mulaiLevel(ulang) {
  if (ulang && G.snapUpgrade) G.upgrade = salinUpgrade(G.snapUpgrade);
  G.ulangLevel = false;
  muatLevel(G.levelIdx);
  for (let s = 0; s < 4; s++) {
    const id = PERAN[G.peran[s]] ? G.peran[s] : URUT_PERAN[s % URUT_PERAN.length];
    G.peran[s] = id;
    // Manusia memilih jatah pra-level di layar pilih peran. Alokasi acak melengkapi slot lainnya.
    lengkapiJatah(s, id);
    if (slotAktif(s)) tim.push(buatPemain(s, id, !slotManusia(s), G.upgrade[s]));
  }
  if (!ulang || !G.snapUpgrade) G.snapUpgrade = salinUpgrade(G.upgrade);
  G.up = null; G.upgradeT = 0; G.upgradeSblm = null;
  taruhTim(L.mulai);
  G.mode = 'main'; G.waktu = 0; G.kalahT = 0; G.menangT = 0; G.goyang = 0; G.fokus = null; G.lambatT = 0; G.kilat = 0; G.sinema = null;
  G.mulaiT = 3;
  G.banner = null;
  pasangBanner('Diam = serang otomatis!', 3);
  lepasSemuaJari();
  aturKamera(true);
  tampil('menu', false); tampil('akhir', false); tampil('jeda', false);
}

// Pengali jumlah & nyawa musuh menurut jumlah pemain (indeks = jumlah tokoh di tim).
// Uji pemilik 13-12-2026: tim lengkap di Level 2 Sulit terasa seperti Level 1 Mudah → nyawa tim 3–4 dinaikkan.
const PENGALI_JUMLAH_TIM = [1, 0.55, 0.8, 1.0, 1.2];
const PENGALI_NYAWA_TIM = [1, 0.55, 0.95, 1.5, 1.9]; // dinaikkan lagi setelah uji pemilik (tim masih mudah)

function taruhTim(titik) {
  const off = [[-20, 8], [20, 8], [-20, -26], [20, -26]];
  tim.forEach((p, i) => {
    const q = titikBebasDekat(titik.x + off[i][0], titik.y + off[i][1], p.r);
    p.x = q.x; p.y = q.y; p.vx = p.vy = 0; p.hanyut = null;
    p.hadap = -Math.PI / 2;
  });
}

// ---------------------------------------------------------------------
// Alur level: zona → gelombang → gerbang terbuka → zona berikutnya.
// ---------------------------------------------------------------------
function didalamZona(p, z) {
  // Kotak dikecilkan setengah petak: pemain yang baru berdiri di mulut gerbang belum dihitung masuk.
  const m = T * 0.5;
  return p.x > z.x * T + m && p.x < (z.x + z.w) * T - m && p.y > z.y * T + m && p.y < (z.y + z.h) * T - m;
}

// Tujuan bot bila tak ada manusia yang bisa diikuti.
function tujuanTim() {
  const ruang = tujuanRuang(); // Lv10 setelah bos: meja lalu portal di ruang penelitian (kelabu.js)
  if (ruang) return ruang;
  const pb = tujuanPerbatasan(); // Lv11: portal pendek ke pulau berikutnya (perbatasan.js)
  if (pb) return pb;
  if (zonaTuguMenunggu() >= 0) return { x: L.tugu.x, y: L.tugu.y };
  const pelat = L.zonaAktif < 0 ? pelatTerjangkau() : null; // pintu kristal tertutup: injak pelatnya dulu (gua.js)
  if (pelat) return { x: pelat.x, y: pelat.y, pelat: true };
  const k = L.zonaAktif >= 0 ? L.zonaAktif : L.zona.findIndex(z => z.status !== 'beres');
  if (k < 0) return null;
  const z = L.zona[k];
  return { x: (z.x + z.w / 2) * T, y: (z.y + z.h / 2) * T };
}

function aktifkanZona(k) {
  const z = L.zona[k];
  z.status = 'aktif';
  L.zonaAktif = k; L.gel = 0; L.gelT = 1.2;
  const hidup = tim.filter(p => !p.tumbang);
  L.pos = { x: hidup.reduce((s, p) => s + p.x, 0) / hidup.length, y: hidup.reduce((s, p) => s + p.y, 0) / hidup.length };
  pasangBanner(z.judul || 'Awas!');
  Snd.main('tanda');
}

// Kurva per level (masukan pemilik 19-12-2026: musuh makin lama terasa makin mudah, upgrade area kurang sasaran).
// jumlah = pengali jumlah musuh biasa (lebih bergerombol), nyawa = pengali nyawa musuh biasa, bos = pengali nyawa bos,
// dmg = pengali kerusakan semua musuh. Ditumpuk di atas KESULITAN & ukuran tim. Parameter sementara.
const SISA_KEJAR = { batas: 3, jauh: 240, cepat: 1.25 };
const KURVA_LEVEL = [
  { jumlah: 1, nyawa: 1, bos: 1, dmg: 1 }, { jumlah: 1.2, nyawa: 0.95, bos: 1, dmg: 1.05 }, { jumlah: 1.3, nyawa: 0.95, bos: 1, dmg: 1.1 },
  { jumlah: 1.4, nyawa: 1, bos: 1.05, dmg: 1.15 }, { jumlah: 1.5, nyawa: 1.05, bos: 1.1, dmg: 1.2 }, { jumlah: 1.5, nyawa: 1.1, bos: 1.15, dmg: 1.25 },
  { jumlah: 1.6, nyawa: 1.15, bos: 1.2, dmg: 1.3 }, { jumlah: 1.6, nyawa: 1.2, bos: 1.25, dmg: 1.35 }, { jumlah: 1.7, nyawa: 1.25, bos: 1.3, dmg: 1.4 },
  { jumlah: 1.7, nyawa: 1.3, bos: 1.3, dmg: 1.45 }, { jumlah: 1.8, nyawa: 1.35, bos: 1.3, dmg: 1.5 },
];
const kurvaLevel = () => KURVA_LEVEL[Math.min(KURVA_LEVEL.length - 1, Math.max(0, L.idx | 0))];
// Mulai Lv4: gelombang tanpa musuh penembak ditambah satu penembak khas level itu (upgrade pemantul/tangkis ada lawannya).
const PENEMBAK_LEVEL = [null, null, null, 'tunas', 'ularPasir', 'katak', 'manusiaSalju', 'goblinBom', 'rohPetir', 'bayanganPemanah', 'katak'];
const SERANGAN_PELURU = new Set(['sembur', 'semburAir', 'serpih', 'panahBayang', 'sinarBayang', 'ludahLumpur', 'bolaSalju', 'duriEs', 'ludahBisa', 'ketapel', 'bolaPetir']);
const penembak = jenis => MUSUH[jenis] && MUSUH[jenis].serang.some(s => SERANGAN_PELURU.has(s));
function panggilGelombang() {
  const z = L.zona[L.zonaAktif];
  // Ambil ukuran roster saat gelombang lahir. Anak buah memakai skala gelombang yang sedang berjalan.
  const kesulitan = KES(), jumlah = tim.length, nyawaTim = kesulitan.nyawaTim[jumlah];
  L.pengaliJumlah = PENGALI_JUMLAH_TIM[jumlah] * kesulitan.jumlah;
  L.pengaliNyawa = PENGALI_NYAWA_TIM[jumlah] * kesulitan.nyawa * nyawaTim;
  const kv = kurvaLevel();
  L.pengaliKerusakanTim = (1 + (nyawaTim - 1) / 2) * kv.dmg;
  L.hatiGel = 0; // hati yang sudah jatuh di gelombang ini (anak buah bos ikut gelombang bos)
  if (L.gel === 0) lahirkanSarang(L.zonaAktif);
  const isi = z.gelombang[L.gel].map(([j, n]) => [j, n]);
  const pj = PENEMBAK_LEVEL[L.idx];
  if (pj && !z.bos && !isi.some(([j]) => penembak(j))) isi.push([pj, tim.length >= 3 ? 2 : 1]);
  // musuh biasa muncul bergerombol: satu pusat per gelombang (dua bila ramai), sedikit di depan tim
  const total = isi.reduce((s, [j, n0]) => s + (MUSUH[j].bos ? 0 : Math.max(1, Math.round(n0 * L.pengaliJumlah * kv.jumlah))), 0);
  const pusat = [titikPusatGerombol(z)]; if (total > 7) pusat.push(titikPusatGerombol(z));
  let ke = 0;
  for (const [jenis, n0] of isi) {
    const bos = MUSUH[jenis].bos;
    const n = bos ? n0 : Math.max(1, Math.round(n0 * L.pengaliJumlah * kv.jumlah));
    for (let i = 0; i < n; i++) {
      const q = bos && L.bosXY ? L.bosXY : MUSUH[jenis].tetap ? titikMuncul(z, 150) : titikGerombol(z, pusat[ke++ % pusat.length]);
      musuh.push(buatMusuh(jenis, q.x, q.y, L.pengaliNyawa * (bos ? kv.bos : kv.nyawa)));
    }
  }
  if (L.gel > 0) pasangBanner('Gelombang ' + (L.gel + 1) + '!', 1.6);
}

function updateAlur(dt) {
  if (G.mulaiT > 0) { G.mulaiT -= dt; }
  if (G.upgradeT > 0) {
    G.upgradeT -= dt;
    if (G.upgradeT <= 0) bukaUpgrade(L.def.progres.akhir, 'Upgrade sebelum bos!', () => { G.mode = 'main'; pasangBanner('Siap melawan bos!'); });
  }

  // Hasil sah sudah dikunci selama jeda menuju sinematik.
  if (G.menangT > 0) {
    G.menangT -= dt;
    if (G.menangT <= 0) { // adegan setelah bos, lalu persinggahan istana bila level ini menutup satu penjuru (Lv3/5/7/9)
      const singgah = (!L.tester || L.tester.putarCerita) && CERITA.singgah && CERITA.singgah[G.levelIdx + 1]; // tester: hanya bila "Putar cerita"
      // Lv10: adegan Arka, lalu tim menuruni tangga ke ruang penelitian (kelabu.js); level selesai di portal
      const ruang = L.def.jebakanGerbang && L.portal && (!L.tester || L.tester.putarCerita); // tester: hanya bila "Putar cerita"
      if (L.perbatasan) { akhirArka(); return; } // Lv11: Arka kehilangan akal → fase Tahan (perbatasan.js; tester tanpa "Putar cerita" langsung ke fase Tahan)
      if (ruang) { adeganArkaLv10(); return; } // Lv10: Kabut surut → Arka datang (sorot) → dialog → Arka pergi (kelabu.js)
      mulaiCerita(CERITA.bos[G.levelIdx + 1], singgah ? () => mulaiCerita(singgah, selesaiLevel) : selesaiLevel);
    }
    return;
  }
  if (L.tahan) { alurTahan(dt); return; } // Lv11 "Tahan perhatian Arka": tanpa game over, tanpa zona (perbatasan.js)
  // Tim tumbang semua → bangkit lagi di pos terakhir (zona diulang).
  if (G.kalahT > 0) {
    G.kalahT -= dt;
    if (G.kalahT <= 0) ulangDariPos();
    return;
  }
  if (!L.tester && tim.length && tim.every(p => p.tumbang && !(p.bungaT > 0))) { // Bunga Kehidupan yang akan bangkit tidak dihitung
    G.kalahT = 2.8;
    pasangBanner('Semua tumbang… bangkit lagi!', 2.6);
    return;
  }
  if (L.zonaAktif < 0) {
    if (G.mulaiT > 0) return;
    const k = L.zona.findIndex(z => z.status !== 'beres');
    if (k >= 0 && L.zona[k].bos && L.tugu) return; // zona bos dimulai lewat Tugu Segel (tugu.js)
    if (k >= 0 && L.zona[k].bos && tahanZonaBos(k)) return; // Lv11: adegan pertemuan dengan Arka dulu (perbatasan.js)
    if (k >= 0 && tim.some(p => !p.tumbang && didalamZona(p, L.zona[k]))) aktifkanZona(k);
    return;
  }
  const z = L.zona[L.zonaAktif];
  if (L.gelT > 0) {
    L.gelT -= dt;
    if (L.gelT <= 0) panggilGelombang();
    return;
  }
  if (musuh.some(e => e.hidup)) return;
  if (L.gel < z.gelombang.length - 1) { L.gel++; L.gelT = 1.0; return; }
  if (z.bos && (bahaya.some(b => b.mandiri || b.aksi?.lepas) ||
      peluru.some(b => !b.mati && b.pihak === 'musuh'))) return;
  // zona beres
  z.status = 'beres';
  L.zonaAktif = -1;
  bahaya = [];
  // Yang tumbang ikut bangkit saat zona aman (tidak perlu dijemput).
  for (const p of tim) bangkitkanPemain(p, 0.5, 1);
  if (L.zona.every(q => q.status === 'beres')) {
    bosKalahTugu();
    G.menangT = 2.5;
    pasangBanner('Menang!', 2.5);
    Snd.main('menang');
  } else {
    pasangBanner('➜ Jalan terbuka', 1.8);
    Snd.main('buka');
    // peta tanpa tugu: upgrade sebelum bos tetap muncul setelah zona sebelumnya beres
    const berikut = L.zona.find(q => q.status !== 'beres');
    if (!L.tester && berikut?.bos && !L.tugu && !L.sudahUpgradeBos && adaJatahTugu(L.def)) {
      L.sudahUpgradeBos = true; G.upgradeT = 1.6;
    }
  }
}

function ulangDariPos() {
  if (G.menangT > 0) return;
  musuh = []; peluru = []; bahaya = []; barang = []; jadwal = []; efek = []; partikel = []; teksApung = [];
  L.hatiGel = 0; G.fokus = null; G.kalahT = 0; G.lambatT = 0; G.goyang = 0; G.kilat = 0;
  if (L.zonaAktif >= 0) { if (L.zona[L.zonaAktif].bos) ulangTugu(); L.zona[L.zonaAktif].status = 'tunggu'; }
  L.zonaAktif = -1;
  for (const p of tim) {
    bangkitkanPemain(p, 1, 2);
    p.hp = p.hpMax; p.kebal = 2; p.status = null; p.bangkit = 0; p.bungaT = 0;
    p.gelembung = false; p.perisai = p.perisaiT = 0;
    p.dashAngin = null; p.perisaiBerkah = false;
    p.cahayaT = p.kilat = p.ayun = p.diamT = p.samarT = 0;
    p.samar = p.bergerak = false; p.target = null;
  }
  taruhTim(L.pos);
  G.mulaiT = 1.5;
  aturKamera(true);
}

function selesaiLevel() {
  G.mode = 'akhir';
  if (L.tester) return;
  // catat tamat per kesulitan; level berikutnya terbuka
  simpanan.tamat = simpanan.tamat || {};
  const t = simpanan.tamat[G.kesulitan] = simpanan.tamat[G.kesulitan] || [];
  if (!t.includes(G.levelIdx)) t.push(G.levelIdx);
  tulisSimpanan();
  // Tamat (Lv11, setelah kredit): langsung kembali ke menu utama, tanpa layar ringkasan (pemilik 22-12-2026)
  if (L.perbatasan && L.tamat) { keMenu(); return; }
  const ada = G.levelIdx + 1 < LEVEL.length;
  const tl = document.getElementById('tLanjutLevel');
  tl.hidden = !ada;
  if (ada) tl.textContent = 'LANJUT: Level ' + (G.levelIdx + 2) + ' · ' + LEVEL[G.levelIdx + 1].nama + ' →';
  document.getElementById('tMainLagi').className = ada ? 'btn' : 'btn utama';
  const isi = document.getElementById('akhirIsi');
  const m = Math.floor(G.waktu / 60), d = Math.floor(G.waktu % 60);
  let html = '<p>Waktu: <b>' + m + ':' + String(d).padStart(2, '0') + '</b></p><table>';
  html += '<tr><th></th><th>Peran</th><th>Serangan</th><th>Skill</th><th>Bangkitkan</th><th>Pulihkan</th></tr>';
  for (const p of tim) {
    html += '<tr><td style="color:' + WARNA_SLOT[p.slot] + '"><b>' + ('P' + (p.slot + 1) + (p.bot ? ' 🤖' : '')) + '</b></td><td>' + p.d.nama +
      '</td><td>' + Math.round(p.stat.dmg) + '</td><td>' + p.stat.skill + '×</td><td>' + p.stat.bangkit + '×</td><td>' + Math.round(p.stat.pulih) + '</td></tr>';
  }
  html += '</table>';
  // Lv10 bukan akhir cerita (Arka pergi ke balik portal): jangan tampilkan "semua level tamat"
  document.getElementById('akhirJudul').textContent = L.def.jebakanGerbang ? 'Sang Pemudar kalah! Perjalanan belum selesai…' :
    L.perbatasan ? 'EMPAT PENJURU — TAMAT! 🎉' : // Lv11: akhir cerita
    L.def.nama + ' aman!' + (G.levelIdx + 1 >= LEVEL.length ? ' Semua level tamat! 🎉' : '');
  html = '<p>Level ' + (G.levelIdx + 1) + ' · ' + KES().nama + '</p>' + html;
  isi.innerHTML = html;
  tampil('akhir', true);
  // Tombol baru aktif setelah JEDA_AKHIR: ketukan terakhir dialog menang dulu sempat langsung mengenai MAIN LAGI.
  const ak = document.getElementById('akhir');
  if (ak.classList) { ak.classList.add('tunda'); clearTimeout(G.akhirT); G.akhirT = setTimeout(() => ak.classList.remove('tunda'), JEDA_AKHIR); }
}
const JEDA_AKHIR = 1300; // ms

// ---------------------------------------------------------------------
// Kamera bersama: membingkai seluruh tim. Pemain tidak bisa keluar dari
// bingkai terjauh (zoom minimum), jadi tim tetap berdekatan.
// ---------------------------------------------------------------------
function batasZoom() {
  const m = Math.min(W, H);
  return { min: m / 520, max: m / 300 };
}
function aturKamera(langsung, dt) {
  if (!L) return;
  const bz = batasZoom();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const isi = tim.length ? tim : [L.mulai];
  for (const p of isi) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  const tepi = 110;
  let z = clamp(Math.min(W / (x1 - x0 + tepi * 2), H / (y1 - y0 + tepi * 2)), bz.min, bz.max);
  let cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  // fase Tahan Lv11: keempat Penjaga (ukuran penuh) ikut dibingkai; zoom boleh lebih jauh dari batas biasa (perbatasan.js)
  const bp = L.perbatasan && typeof bingkaiPenjaga === 'function' ? bingkaiPenjaga() : null;
  if (bp) {
    const t = 60, ux0 = Math.min(x0 - t, bp.x0), uy0 = Math.min(y0 - t, bp.y0), ux1 = Math.max(x1 + t, bp.x1), uy1 = Math.max(y1 + t, bp.y1);
    z = clamp(Math.min(W / (ux1 - ux0), H / (uy1 - uy0)), bz.min * ZOOM_PENJAGA, bz.max);
    cx = (ux0 + ux1) / 2; cy = (uy0 + uy1) / 2;
  }
  let zz = z;
  // fokus adegan (pembicara, tugu, bos): kamera menuju titik itu, zoom boleh sedikit lebih dekat dari batas biasa
  // fokus.lebar: sinema yang perlu membingkai area lebih luas dari batas zoom biasa (mis. segel pecah Lv11)
  if (G.fokus) { cx = G.fokus.x; cy = G.fokus.y; if (G.fokus.z) zz = clamp(G.fokus.z, G.fokus.lebar ? bz.min * 0.6 : bz.min, bz.max * 1.35); }
  const k = langsung ? 1 : 1 - Math.pow(G.fokus ? 0.08 : 0.02, dt);
  cam.z = lerp(cam.z, zz, k);
  // jangan memperlihatkan terlalu banyak di luar peta
  const pw = L.w * T, ph = L.h * T, vw = W / cam.z, vh = H / cam.z;
  cx = vw >= pw ? pw / 2 : clamp(cx, vw / 2, pw - vw / 2);
  cy = vh >= ph ? ph / 2 : clamp(cy, vh / 2, ph - vh / 2);
  cam.x = lerp(cam.x, cx, k); cam.y = lerp(cam.y, cy, k);
}
function ikatTim() {
  const bz = batasZoom();
  const hw = W / (2 * bz.min) - 30, hh = H / (2 * bz.min) - 40;
  // pusat = titik tengah tim (bukan kamera, yang dibatasi tepi peta)
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of tim) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  if (x1 - x0 <= hw * 2 && y1 - y0 <= hh * 2) return;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  for (const p of tim) {
    if (p.tumbang) continue;
    const tx = clamp(p.x, cx - hw, cx + hw), ty = clamp(p.y, cy - hh, cy + hh);
    if (tx !== p.x || ty !== p.y) gerakPaksa(p, tx - p.x, ty - p.y);
  }
}

// ---------------------------------------------------------------------
// Loop
// ---------------------------------------------------------------------
function update(dt) {
  if (L?.tester) { // laju tester juga mempercepat sinema (uji cerita); jeda tidak menahan sinema
    if (L.tester.jeda && G.mode !== 'sinema') return;
    dt *= L.tester.laju;
  }
  if (G.mode === 'sinema') { updateSinema(dt); return; } // adegan efek (sinema.js): dunia berhenti
  if (G.lambatT > 0) { // gerak lambat pukulan terakhir bos
    G.lambatT -= dt; dt *= 0.3;
    if (G.lambatT <= 0 && G.fokus && G.fokus.lambat) G.fokus = null;
  }
  G.waktu += dt;
  if (G.goyang > 0) G.goyang -= dt;
  if (G.banner) { G.banner.t += dt; if (G.banner.t > G.banner.lama) G.banner = null; }
  bacaInput();
  for (const p of tim) if (p.bot) botUpdate(p, dt);
  for (const p of tim) updatePemain(p, dt);
  updateBangkit(dt);
  // sisa musuh sedikit → mereka mencari tim (masukan pemilik 19-12-2026: harus mencari musuh jauh yang tak terlihat)
  L.sisaKejar = L.zonaAktif >= 0 && !(L.gelT > 0) && musuh.filter(e => e.hidup && !e.d.bos && !e.d.tetap).length <= SISA_KEJAR.batas;
  for (const e of musuh) updateMusuh(e, dt);
  musuh = musuh.filter(e => e.hidup);
  pisahkanBadan(dt);
  updateWarisan(dt); // zona, kubah, naga mengejar (warisan.js)
  updatePeluru(dt);
  updateJadwal(dt); // kejadian tertunda: meteor jatuh, kawah api, putaran kedua, pantulan sinar
  updateBahaya(dt);
  updatePerangkap(dt);
  updateBarang(dt);
  updateEfek(dt);
  if (L?.tester) {
    updateArenaTester();
    if (L.tester.arenaDummy) return;
  }
  ikatTim();
  updateAlur(dt);
  updateTugu(dt);
  updateWarna(dt);
  updateRintangan(dt); // sarang, angin, buah
  updateGua(dt); // pelat tekan & catatan lama (gua.js)
  updateGurun(dt); // pasir isap & badai pasir (gurun.js)
  updateRawa(dt); // lumpur, kunang-kunang, akar hidup (rawa.js)
  updateSalju(dt); // es licin, longsoran, Badai Salju (salju.js)
  updateBenteng(dt); // jebakan duri, tuas Perisai Uap (benteng.js)
  updateAwan(dt); // arus angin, petir, Mata Badai (awan.js)
  updateKelabu(dt); // pusaran Kabut, Jantung Kabut, ruang penelitian (kelabu.js)
  updatePerbatasan(dt); // jembatan energi, portal pendek, adegan Lv11 (perbatasan.js)
  updateLendi(dt);
  aturKamera(false, dt);
}

function render() {
  if (G.mode === 'menu' && !L) { // menu: peta Arunika (peta.js)
    gambarMenuPeta();
    if (layarTegak()) gambarPutarHP();
    return;
  }
  gambarDunia();
  if (G.mode === 'pilih') { gambarPilih(); gambarTombolTengah('✕'); }
  else if (G.mode === 'main' || G.mode === 'jeda') gambarHUD();
  else if (G.mode === 'upgrade') gambarUpgrade();
  else if (G.mode === 'transisi') gambarTransisi();
  else if (G.mode === 'cerita') gambarCerita();
  else if (G.mode === 'sinema') gambarSinemaLayar();
  if (G.kilat > 0) { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.9, G.kilat * 2.2) + ')'; ctx.fillRect(0, 0, W, H); }
  if (layarTegak() && modeKanvas()) gambarPutarHP();
}
// Tombol bulat kecil di tengah atas (di layar pilih: kembali ke menu).
function gambarTombolTengah(t) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath(); ctx.arc(W / 2, TOMBOL_JEDA.y, TOMBOL_JEDA.r, 0, TAU); ctx.fill();
  ctx.fillStyle = '#4a5a3a'; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(t, W / 2, TOMBOL_JEDA.y + 1);
}
// HP dipegang tegak: game ini dimainkan mendatar.
function gambarPutarHP() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = 'rgba(40,70,30,0.92)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff8d8';
  ctx.font = '64px system-ui, sans-serif'; ctx.fillText('⟳', W / 2, H * 0.4);
  ctx.font = 'bold 20px system-ui, sans-serif'; ctx.fillText('Putar HP mendatar', W / 2, H * 0.4 + 60);
  ctx.font = '14px system-ui, sans-serif'; ctx.fillText('Taruh HP di meja, tiap pemain di satu pojok.', W / 2, H * 0.4 + 88);
}

let waktuLalu = 0;
function langkah(kini) {
  const dt = Math.min(0.05, (kini - waktuLalu) / 1000 || 0);
  waktuLalu = kini;
  if (G.kilat > 0) G.kilat -= dt;
  if (!L?.tester) aturSusunanHP();
  if (layarTegak()) { /* tunggu HP diputar mendatar */ }
  else if (G.mode === 'main' || G.mode === 'sinema') {
    // Laju tester > 1×: dipecah jadi beberapa langkah kecil agar tabrakan tetap sama seperti 1× (dt per langkah tidak membesar)
    const n = Math.max(1, Math.ceil(L?.tester?.laju || 1));
    for (let i = 0; i < n && (G.mode === 'main' || G.mode === 'sinema'); i++) update(dt / n);
  }
  else if (G.mode === 'pilih') updatePilih(dt);
  else if (G.mode === 'transisi') { G.transT += dt; if (G.transT >= LAMA_TRANSISI) G.mode = 'main'; }
  else if (G.mode === 'upgrade') { updateUpgrade(dt); updateEfek(dt); }
  else if (G.mode === 'cerita') updateCerita(dt * Math.max(1, L?.tester?.laju || 1)); // tester 2×/3×: teks dialog ikut cepat
  else if (G.mode === 'akhir') { updateEfek(dt); }
  render();
  if (L?.tester) gambarPanelTester();
  else pilihMusik();
  requestAnimationFrame(langkah);
}

// Lagu latar menurut keadaan permainan (Snd.musik tidak berbuat apa-apa bila lagunya sama).
//   jelajah level → menuju/di Tugu Segel: dengung tugu → bos → bos kalah: fanfare + tenang.
function pilihMusik() {
  let n = null;
  if (G.mode === 'cerita') n = G.cerita.musik;
  else if (G.mode === 'pilih' || G.mode === 'akhir') n = 'tenang';
  else if (L && (G.mode === 'main' || G.mode === 'sinema' || G.mode === 'upgrade' || G.mode === 'jeda' || G.mode === 'transisi')) {
    const m = L.def.musik || {};
    const bos = L.zonaAktif >= 0 && L.zona[L.zonaAktif].bos;
    if (L.ruang) n = 'tugu'; // Lv10: menyusuri ruang penelitian (dengung tugu)
    else if (G.menangT > 0 || L.tuguFase === 'pulih') n = 'tenang';
    else if (bos) n = m.bos || 'bos';
    else if (zonaTuguMenunggu() >= 0 || L.tuguFase === 'menyala') n = 'tugu';
    else n = m.jelajah || 'lembah';
  }
  if (L && L.musikPaksa !== undefined && G.mode !== 'pilih' && G.mode !== 'akhir') n = L.musikPaksa; // Lv10: kemenangan palsu / musik terhenti (null = sunyi)
  Snd.musik(n, G.mode === 'jeda');
}
// Tombol 🎵 Musik / 🔊 Efek (menu & jeda), disimpan.
function segarkanTombolSuara() {
  Snd.atur(simpanan.musik !== false, simpanan.efek !== false);
  document.querySelectorAll('.tMusik').forEach(b => { b.textContent = '🎵 Musik: ' + (simpanan.musik !== false ? 'Nyala' : 'Mati'); });
  document.querySelectorAll('.tEfek').forEach(b => { b.textContent = '🔊 Efek: ' + (simpanan.efek !== false ? 'Nyala' : 'Mati'); });
}

// ---------------------------------------------------------------------
// Menu HTML
// ---------------------------------------------------------------------
function tampil(id, ya) { const el = document.getElementById(id); if (el) el.hidden = !ya; }
function jeda() {
  if (G.mode !== 'main') return;
  if (L?.tester) { jedaArenaTester(!L.tester.jeda); return; }
  G.mode = 'jeda'; lepasSemuaJari();
  document.getElementById('daftarUpgradeJeda').innerHTML = htmlDaftarUpgrade();
  tampil('jeda', true);
}
function lanjut() {
  if (G.mode !== 'jeda' || !document.getElementById('kontroler').hidden || !document.getElementById('koneksi').hidden) return;
  G.mode = 'main'; tampil('jeda', false);
}
function keMenu() {
  G.mode = 'menu'; L = null; tim = []; musuh = []; G.up = null; G.petaPilih = null;
  tampil('jeda', false); tampil('akhir', false); tampil('kontroler', false); tampil('koneksi', false); tampil('menu', true);
  segarkanMenu();
}
function layarPenuh() {
  const el = document.documentElement;
  // Kunci mendatar hanya bisa saat layar penuh (Chrome Android); gagal pun tidak apa-apa.
  const kunci = () => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* abaikan */ } };
  try {
    if (!document.fullscreenElement && el.requestFullscreen) el.requestFullscreen().then(kunci, () => {});
    else kunci();
  } catch (e) { /* abaikan */ }
}

// Level terbuka = level 1 + satu setelah tiap level yang pernah ditamatkan (kesulitan apa pun).
function levelTerbuka(i) {
  if (!LEVEL[i]) return false;
  if (i === 0) return true;
  return Object.values(simpanan.tamat || {}).some(t => t.includes(i - 1));
}
// Menu: peta (peta.js) memilih lokasi; panel menampilkan lokasi terpilih, status tamat per kesulitan, dan MULAI.
function segarkanMenu() {
  if (!levelTerbuka(G.levelIdx)) G.levelIdx = 0;
  if (G.petaPilih == null || !lokasiAda(G.petaPilih)) G.petaPilih = G.levelIdx;
  const i = G.petaPilih, buka = levelTerbuka(i), tamat = tamatDiMana(i).map(k => KESULITAN[k].nama);
  document.getElementById('namaLokasi').textContent = 'Level ' + (i + 1) + ' · ' + namaLokasi(i);
  const status = document.getElementById('statusLokasi');
  if (!buka) status.textContent = '🔒 Terkunci' + (LEVEL[i] ? ' · tamatkan Level ' + i + ' dulu' : '');
  else if (tamat.length) status.innerHTML = '<span class="tamat">✔ Tamat: ' + tamat.join(', ') + '</span>';
  else status.textContent = 'Terbuka · belum ditamatkan';
  document.getElementById('tombolMulai').disabled = !buka;
  document.querySelectorAll('#pilihKesulitan button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === G.kesulitan)));
  const kurang = buka ? jatahUpgrade() : 0;
  document.getElementById('catatanUpgrade').textContent = kurang > 0 ? 'Mulai dari level ini: tiap pemain memilih ' + kurang + ' upgrade di awal.' : '';
}

// Ganti kontroler dari layar jeda: slot yang baru ikut mendapat tokoh di dekat tim,
// slot yang dikosongkan keluar, bot ⇄ manusia cukup berganti pengendali.
function terapkanKontrolerTengah() {
  if (!L) return;
  for (let s = 0; s < 4; s++) {
    const p = pemainSlot(s);
    if (!slotAktif(s)) { if (p) tim = tim.filter(q => q !== p); continue; }
    if (p) { p.bot = !slotManusia(s); continue; }
    const dipakai = tim.map(q => q.peranId);
    const id = PERAN[G.peran[s]] ? G.peran[s] : (URUT_PERAN.find(r => !dipakai.includes(r)) || URUT_PERAN[0]);
    G.peran[s] = id;
    const baru = buatPemain(s, id, !slotManusia(s), G.upgrade[s]);
    const acuan = tim.find(q => !q.tumbang) || tim[0];
    const t = acuan ? titikBebasDekat(acuan.x, acuan.y + 20, baru.r) : L.mulai;
    baru.x = t.x; baru.y = t.y; baru.kebal = 2;
    tim.push(baru);
    tim.sort((a, b) => a.slot - b.slot);
  }
  segarkanSlot();
}

function pasangMenu() {
  const k = simpanan.kontrol;
  if (Array.isArray(k) && k.length === 4 && k.every(x => KONTROLER[x])) G.kontrol = k.slice();
  segarkanSlot();
  G.kesulitan = KESULITAN[simpanan.kesulitan] ? simpanan.kesulitan : 'mudah';
  // menu dibuka di level tertinggi yang sudah terbuka (pemilik 21-12-2026; dulu level yang terakhir dimainkan)
  G.levelIdx = 0;
  for (let i = LEVEL.length - 1; i > 0; i--) if (levelTerbuka(i)) { G.levelIdx = i; break; }
  document.querySelectorAll('#pilihKesulitan button').forEach(b => b.addEventListener('click', () => { G.kesulitan = b.dataset.k; segarkanMenu(); }));
  segarkanMenu();
  pasangKontroler();
  pasangPetaMenu();
  document.getElementById('tombolMulai').addEventListener('click', () => {
    if (!levelTerbuka(G.levelIdx)) return;
    Snd.siap(); layarPenuh();
    simpanan.kesulitan = G.kesulitan; simpanan.level = G.levelIdx; tulisSimpanan();
    resetUpgrade(); G.ulangLevel = false; G.dariMenu = true; // prolog (Level 1) / peta perjalanan (level lain)
    bukaKontroler('menu');
  });
  document.getElementById('tGantiKontroler').addEventListener('click', () => bukaKontroler('jeda'));
  document.getElementById('tLanjut').addEventListener('click', lanjut);
  document.getElementById('tUlangPos').addEventListener('click', () => { lanjut(); ulangDariPos(); });
  // Sama dengan "Ganti peran" di layar akhir: kembali ke pilih peran, build dipulihkan ke awal level.
  document.getElementById('tUlangLevel').addEventListener('click', () => {
    if (G.mode !== 'jeda') return;
    Snd.siap(); G.ulangLevel = true; mulaiPilih();
  });
  document.getElementById('tMenu').addEventListener('click', keMenu);
  document.getElementById('tMainLagi').addEventListener('click', () => { Snd.siap(); mulaiLevel(true); });
  document.getElementById('tGantiPeran').addEventListener('click', () => { G.ulangLevel = true; mulaiPilih(); });
  // Lanjut ke level berikutnya: boleh ganti peran dulu, upgrade terbawa.
  document.getElementById('tLanjutLevel').addEventListener('click', () => {
    Snd.siap(); G.levelIdx++; G.ulangLevel = false;
    simpanan.level = G.levelIdx; tulisSimpanan();
    mulaiPilih();
    mulaiCerita(CERITA.peta[G.levelIdx + 1]); // peta perjalanan
  });
  document.getElementById('tMenu2').addEventListener('click', keMenu);
  document.querySelectorAll('.tMusik').forEach(b => b.addEventListener('click', () => { Snd.siap(); simpanan.musik = simpanan.musik === false; tulisSimpanan(); segarkanTombolSuara(); }));
  document.querySelectorAll('.tEfek').forEach(b => b.addEventListener('click', () => { Snd.siap(); simpanan.efek = simpanan.efek === false; tulisSimpanan(); segarkanTombolSuara(); }));
  segarkanTombolSuara();
  document.addEventListener('visibilitychange', () => { if (document.hidden) jeda(); });
  pasangModeDeveloper();
}

// Mode developer: tombol Arena Tester tersembunyi bagi pemain biasa. Ketuk judul menu 5× dalam 2 dtk untuk
// menyalakan/mematikannya; tersimpan per perangkat (kunci localStorage terpisah dari simpanan game).
// Ini bukan pengaman (kode tester publik, `?tester=1` tetap bisa dibuka), hanya agar menu pemain tetap bersih.
const KUNCI_DEV = 'empatpenjuru.dev';
function modeDeveloper() { try { return localStorage.getItem(KUNCI_DEV) === '1'; } catch (e) { return false; } }
function pasangModeDeveloper() {
  const judul = document.getElementById('judulMenu'), tombol = document.getElementById('tautanTester');
  if (!judul || !tombol) return;
  const segarkan = () => { tombol.hidden = !modeDeveloper(); };
  segarkan();
  let ketuk = [];
  judul.addEventListener('click', () => {
    const kini = performance.now();
    ketuk = ketuk.filter(t => kini - t < 2000); ketuk.push(kini);
    if (ketuk.length < 5) return;
    ketuk = [];
    const nyala = !modeDeveloper();
    try { if (nyala) localStorage.setItem(KUNCI_DEV, '1'); else localStorage.removeItem(KUNCI_DEV); } catch (e) { /* abaikan */ }
    segarkan();
    judul.textContent = nyala ? '🛠️ Mode developer aktif' : 'Mode developer mati';
    clearTimeout(judul.kembaliT); judul.kembaliT = setTimeout(() => { judul.textContent = 'Empat Penjuru'; }, 1500);
  });
}

if (/(^\?|&)tester=1(?:&|$)/.test(location.search || '')) pasangArenaTester();
else pasangMenu();
requestAnimationFrame(langkah);
