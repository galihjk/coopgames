'use strict';
// =====================================================================
//  KONTROLER "LAYAR + HP" (../pad/): game tampil di laptop/TV, tiap pemain memakai HP-nya sebagai stik.
//  Pustakanya (PeerJS, QR, koneksi.js, kontrol.js) baru dimuat saat kontroler ini dipilih.
//  Sama seperti kontroler lain, HP hanya mengisi IN[i] (lihat pollPad), jadi logika game tidak berubah.
//
//  Susunan HP (tata letak "aksi" milik pad/):
//    lihat PAD_SUSUNAN di bawah
//  HP bernomor 1 = P1, nomor 2 = P2 (mode solo: hanya nomor 1; P2 = bot). HP lain diabaikan.
// =====================================================================
const PAD_LIBS = [
  'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js',
  'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js',
  '../pad/koneksi.js', '../pad/kontrol.js',
];
// Susunan khusus Bara Kembar (area relatif bidang kontrol HP mendatar, format di ../pad/kontrol.js).
// Hasil uji pemilik (27-11-2026): serang & tameng bertumpuk atas-bawah tidak nyaman, harus BERDAMPINGAN.
//   ┌──────────────┬──────────┬──────────┐
//   │              │  GANTI   │  RAMUAN  │  pita atas: aksi jarang
//   │    GERAK     ├──────────┼──────────┤
//   │              │  TAMENG  │  SERANG  │  serang di tepi (paling sering, mudah diraba); tameng di sebelah dalam
//   └──────────────┴──────────┴──────────┘
const PAD_SUSUNAN = {
  nama: 'barakembar', orientasi: 'mendatar',
  zona: [
    { id: 'gerak', jenis: 'stik', area: [0, 0, .5, 1], label: 'GERAK', warna: '#9aa3c7' },
    { id: 'tameng', jenis: 'arah', area: [.5, .24, .75, 1], label: 'TAMENG', warna: '#62d6cf', petunjuk: 'busur: guling · geser = arah' },
    { id: 'serang', jenis: 'arah', area: [.75, .24, 1, 1], label: 'SERANG', warna: '#ffb347', petunjuk: 'geser = bidik' },
  ],
  tombol: [
    { id: 'ganti', label: 'GANTI', warna: '#e8d9b0', area: [.5, 0, .75, .24] },
    { id: 'ramuan', label: 'RAMUAN', warna: '#ff8a70', area: [.75, 0, 1, .24] },
  ],
};
const PADS = { host: null, kode: null, url: null, galat: null, memuat: false };
// ketukan sangat singkat bisa selesai di antara dua paket; kontrol.js tetap melaporkannya sebagai penghitung,
// jadi tiap tekanan dijadikan "denyut" tombol beberapa saat agar pressed()/released() di game melihatnya.
const PAD_PULSE = [0, 1].map(() => ({ serang: -9, tameng: -9, ganti: -9, ramuan: -9 }));
const PAD_WAIT = [false, false];
const PAD_LOST = new Map(), PAD_GRACE = 2500; // id HP → saat mulai hilang (ms); jeda bila lebih lama dari PAD_GRACE
const PAD_LOCK = [null, null]; // arah hadap yang dikunci selama SERANG/TAMENG ditahan tanpa digeser
// arah bidik terakhir tetap dipakai sebentar setelah dilepas: anak panah lepas di frame yang sama dengan jempol diangkat
const PAD_LAST = [0, 1].map(() => ({ aim: null, t: -9 })), PAD_AIM_KEEP = .2;
const padOn = () => SAVE.ctrl === 'pad' && !!PADS.host;
const padSlot = p => p.nomor - 1 < (G.solo ? 1 : 2) ? p.nomor - 1 : -1;
const padPlayer = i => PADS.host ? [...PADS.host.pemain.values()].find(p => padSlot(p) === i) : null;

function padStart(onUpdate) {
  if (PADS.host || PADS.memuat) return;
  PADS.memuat = true;
  const next = k => {
    if (k >= PAD_LIBS.length) { PADS.memuat = false; padHost(onUpdate); return; }
    const s = document.createElement('script'); s.src = PAD_LIBS[k];
    s.onload = () => next(k + 1);
    s.onerror = () => { PADS.memuat = false; PADS.galat = 'Gagal memuat pustaka koneksi. Periksa internet, lalu muat ulang halaman.'; onUpdate(); };
    document.head.appendChild(s);
  };
  next(0);
}
function padHost(onUpdate) {
  const warnai = p => { const i = padSlot(p); if (i >= 0) p.warna = PALETTE[SAVE.colors[i] % PALETTE.length][0]; }; // HP menampilkan warna karakternya
  // HP diam/terputus: jangan langsung jeda (uji pemilik 07-12-2026: sinyal WiFi sering hilang sekejap).
  // Waktunya dicatat; pollPad baru menjeda kalau HP belum kembali setelah PAD_GRACE.
  const putus = p => { if (!PAD_LOST.has(p.id)) PAD_LOST.set(p.id, performance.now()); onUpdate(); };
  const pulih = p => { PAD_LOST.delete(p.id); onUpdate(); };
  PADS.host = CoopPad.host({
    susunan: PAD_SUSUNAN,
    onSiap(kode, url) { PADS.kode = kode; PADS.url = url; onUpdate(); },
    onMasuk(p) { warnai(p); onUpdate(); },
    onKembali(p) { warnai(p); pulih(p); },
    onKeluar: putus, onDiam: putus,
    onAktif: pulih,
    onTekan(p, id) {
      const i = padSlot(p); if (i < 0 || !(id in PAD_PULSE[i])) return;
      // serang = OK di layar Cara main; sentuhan itu bukan serangan, jadi diabaikan sampai jempol diangkat
      if (G.mode === 'intro' && id === 'serang') { introOk(i); PAD_WAIT[i] = true; return; }
      PAD_PULSE[i][id] = G.t;
    },
    onGalat(err) { PADS.galat = 'Galat koneksi: ' + (err && err.type || err) + '. Muat ulang halaman.'; onUpdate(); },
  });
}
// HP → IN[i]. Dipanggil di akhir pollInput (setiap frame).
function pollPad() {
  if (!padOn()) return;
  for (const p of PADS.host.pemain.values()) {
    const i = padSlot(p); if (i < 0) continue;
    padMap(i, p.input); // HP yang diam: input sudah dinetralkan kontrol.js → karakter berhenti
    const t0 = PAD_LOST.get(p.id);
    if (t0 != null && G.mode === 'play' && performance.now() - t0 > PAD_GRACE) { PAD_LOST.set(p.id, performance.now()); togglePause(); } // status tampil di layar jeda; bila dilanjutkan sementara HP masih hilang, jeda lagi setelah PAD_GRACE
  }
}
const padLost = i => { const p = SAVE.ctrl === 'pad' && padPlayer(i); return !!p && PAD_LOST.has(p.id); };
// Susunan "zona berarah" → IN[i]. Dipakai HP sebagai stik (input dari kontrol.js) DAN layar sentuh mendatar
// (input dari jari di layar yang sama, lihat TL di bawah), supaya rasanya sama persis.
function padMap(i, inp) {
  const n = IN[i], g = inp.gerak, s = inp.serang, t = inp.tameng, q = PAD_PULSE[i], since = k => G.t - q[k];
  n.mx = g.x; n.my = g.y;
  if (PAD_WAIT[i] && !s.tahan) PAD_WAIT[i] = false;
  n.h[0] = !PAD_WAIT[i] && (s.tahan || since('serang') < .07) ? 1 : 0;
  n.h[1] = t.tahan || since('tameng') < .07 ? 1 : 0;
  // tombol 3 di game: ketuk = ganti, tahan ≥0,38 dtk = ramuan. Di sini keduanya tombol terpisah,
  // jadi GANTI = denyut singkat, RAMUAN = denyut cukup panjang untuk memicu minum.
  n.h[2] = since('ganti') < .1 || since('ramuan') < .45 ? 1 : 0;
  // Zona berarah yang digeser = arah bidik/arah tameng (terpisah dari arah gerak). Ditahan tanpa digeser:
  // arah hadap TERKUNCI ke arah saat mulai ditahan (uji pemilik 27-11-2026: dulu ikut joystick gerak, membingungkan),
  // jadi joystick gerak hanya menggeser pelan sambil tetap menghadap musuh.
  const hold = s.tahan || t.tahan;
  if (!hold) PAD_LOCK[i] = null;
  else if (PAD_LOCK[i] == null) PAD_LOCK[i] = players[i].face;
  n.aim = s.tahan && (s.x || s.y) ? Math.atan2(s.y, s.x) : t.tahan && (t.x || t.y) ? Math.atan2(t.y, t.x) : hold ? PAD_LOCK[i] : null;
  if (hold && n.aim != null) PAD_LOCK[i] = n.aim; // jempol digeser balik ke tengah: tetap ke bidikan terakhir
  const last = PAD_LAST[i];
  if (n.aim != null) { last.aim = n.aim; last.t = G.t; }
  else if (G.t - last.t < PAD_AIM_KEEP) n.aim = last.aim; // uji pemilik: panah dulu melesat ke arah gerak saat dilepas
}

// ---------- layar sentuh mendatar (solo): tombol bulat yang bisa DIGESER ----------
// Uji pemilik: tombol bulat biasa = jempol kanan tak bisa mengarahkan (kalah jauh dari Layar + HP), tetapi zona
// berarah setinggi layar menghalangi pandangan & jempol menutupi arena (01-12-2026). Jadi tombol serang & tameng
// tetap bulat di kanan bawah, namun berperilaku seperti zona berarah: tahan = arah hadap terkunci, geser = bidik.
// Tombol ganti/ramuan tetap seperti biasa (ketuk = ganti, tahan = minum) lewat IN[0].tb[2].
const TL = { input: { gerak: { x: 0, y: 0 }, serang: { tahan: false, x: 0, y: 0 }, tameng: { tahan: false, x: 0, y: 0 } }, ptr: new Map() };
const TL_DRAG = 34; // jarak geser (satuan U) untuk arah penuh; di bawah seperempatnya dianggap belum digeser
const TL_BTN = ['serang', 'tameng'];
// tombol bulat 0/1 yang tersentuh (indeks), atau -1
function tlButtonAt(q) {
  let best = -1, bd = 1e9;
  for (let k = 0; k < 2; k++) { const b = ctrls[0].b[k], d = Math.hypot(q.x - b.x, q.y - b.y) / b.r; if (d < 1.45 && d < bd) { bd = d; best = k; } }
  return best;
}
function tlDown(pid, q, k) {
  const id = TL_BTN[k]; PAD_PULSE[0][id] = G.t;
  TL.ptr.set(pid, { id, k, ox: q.x, oy: q.y }); Object.assign(TL.input[id], { tahan: true, x: 0, y: 0 });
}
function tlMove(pid, q) {
  const p = TL.ptr.get(pid); if (!p) return;
  const dx = q.x - p.ox, dy = q.y - p.oy, l = Math.hypot(dx, dy), r = TL_DRAG * U;
  Object.assign(TL.input[p.id], l < r * .25 ? { x: 0, y: 0 } : { x: dx / l, y: dy / l });
}
function tlUp(pid) { const p = TL.ptr.get(pid); if (!p) return; TL.ptr.delete(pid); Object.assign(TL.input[p.id], { tahan: false, x: 0, y: 0 }); }
function tlReset() { TL.ptr.clear(); for (const k of TL_BTN) Object.assign(TL.input[k], { tahan: false, x: 0, y: 0 }); }
function pollTouchL() {
  if (!touchLand()) return;
  const n = IN[0], j = n.joy, h2 = n.tb[2];
  TL.input.gerak = j ? { x: j.dx, y: j.dy } : { x: 0, y: 0 };
  padMap(0, TL.input);
  n.h[2] = h2 ? 1 : 0; // tombol ganti/ramuan bulat: logika ketuk/tahan bawaan game
}
function padVib(i, ms) { const p = padPlayer(i); if (p && p.tersambung) PADS.host.getar(p, ms); }
// status sambungan per slot, untuk lobi & layar jeda
function padStatus(i) {
  const p = padPlayer(i);
  return !p ? 'belum ada HP' : !p.tersambung ? 'terputus' : !p.aktif ? 'diam (layar HP mati?)' : 'tersambung';
}
const padReady = () => [0, 1].slice(0, G.solo ? 1 : 2).every(i => { const p = padPlayer(i); return p && p.tersambung && p.aktif; });
