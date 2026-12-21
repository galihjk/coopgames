'use strict';
// =====================================================================
// cerita.js — adegan dialog bergaya RPG (RENCANA §4.6). Naskah ada di data-cerita.js.
//
// mulaiCerita(adegan, lalu): G.mode → 'cerita' (dunia berhenti), selesai → mode semula lalu lalu().
//   Lanjut boleh ditekan pemain mana pun (ketuk/klik di mana saja, tombol skill keyboard, tombol HP),
//   tapi baru berlaku setelah semua huruf tampil + JEDA_LANJUT; menekan saat huruf masih berjalan =
//   tampilkan seluruh baris. "Lewati ⏩" (atau Esc / tombol HP) menutup adegan.
//   Tanpa pemain manusia (semua bot) adegan langsung dilewati.
// Potret digambar di kanvas (TOKOH[siapa].gambar), ekspresi lewat wajahEks().
// Latar: 'dunia' (bawaan, dunia game di belakang), 'hikayat' (perkamen), 'peta' (peta Arunika, peta.js),
//   'istana' (halaman istana + Gerbang), 'arsip' (ruang arsip istana), 'tangan' (close-up Tanda Penjuru, tanda.js),
//   'catatan' (sketsa jaringan tugu dari Gua Kristal, hikayat.js), 'kristal' (sketsa alat + kristal, Rawa Kunang),
//   'aliran' (proyeksi Kirana: aliran tugu dulu vs sekarang, Rawa Kunang). Baris boleh punya `latar` sendiri
//   (mis. prolog: hikayat → istana → peta); `c.tLatar` mulai dari 0 tiap kali latar berganti, `c.tBaris` tiap baris,
//   `c.tGambar` tiap kali GAMBAR latar berganti (kunciGambar: latar + peta/ilustrasi/pulih/gerbang). Animasi latar memakai
//   tGambar agar baris berurutan dengan gambar sama tidak memutar ulang animasinya (mis. Kabut surut di adegan pulang).
//   Baris hikayat boleh punya `ilustrasi` ('penjaga' | 'patung' | 'kabut', gambar tinta di perkamen); baris istana boleh
//   punya `gerbang` ('buka' | 'menutup'); tanpa itu Gerbang tampil TERTUTUP (lengkung batu).
// Kotak dialog satu menghadap normal; salinan terbalik bila ada pemain sentuh di kuadran atas.
// =====================================================================

const KECEPATAN_HURUF = 42;   // huruf per detik
const JEDA_LANJUT = 0.35;     // dtk setelah baris lengkap sebelum boleh lanjut
const JEDA_AWAL = 0.4;        // ketukan di awal adegan diabaikan (sisa ketuk 2× skill)

const TOKOH = {
  kisah: { nama: '', warna: '#8a6a3a', blip: 0 },
  ratu: { nama: 'Ratu Kirana', warna: '#9b6ad8', blip: 640, sisi: 'kiri', gambar: potretRatu },
  lendi: { nama: 'Lendi', warna: '#4fae3a', blip: 900, sisi: 'kanan', gambar: potretLendi },
  golem: { nama: 'Golem Lumut', warna: '#6b8f3c', blip: 210, sisi: 'kanan', gambar: potretGolem, jenis: 'golem' },
  raja: { nama: 'Raja Goblin', warna: '#b8323f', blip: 330, sisi: 'kanan', gambar: potretRaja, jenis: 'rajaGoblin', jenisLain: ['goblinator'] }, // Lv8: Raja di kokpit Goblinator
  tirta: { nama: 'Tirta', warna: '#3f8a6a', blip: 150, sisi: 'kanan', gambar: potretTirta, jenis: 'tirta' },
  cermin: { nama: 'Suara dari cermin', warna: '#5a5272', blip: 260, sisi: 'kanan', gambar: potretCermin, jenis: 'cermin' },
  senja: { nama: 'Senja', warna: '#b8862e', blip: 380, sisi: 'kanan', gambar: potretSenja, jenis: 'senja' },
  beringin: { nama: 'Beringin', warna: '#4a6e3a', blip: 170, sisi: 'kanan', gambar: potretBeringin, jenis: 'beringin' },
  himawan: { nama: 'Himawan', warna: '#4f86a8', blip: 120, sisi: 'kanan', gambar: potretHimawan, jenis: 'himawan' },
  fajar: { nama: 'Fajar', warna: '#b5823a', blip: 520, sisi: 'kanan', gambar: potretFajar, jenis: 'fajar' },
  pemudar: { nama: 'Sang Pemudar', warna: '#5a5272', blip: 110, sisi: 'kanan', gambar: potretPemudar, jenis: 'pemudar' },
  arka: { nama: 'Arka', warna: '#4a3d66', blip: 300, sisi: 'kanan', gambar: potretArka, jenis: 'arka', jenisLain: ['arkaBelenggu'] }, // badan di dunia: L.arka (Lv10, kelabu.js) / bos & boneka (Lv11)
};

const adaManusia = () => [0, 1, 2, 3].some(s => slotManusia(s));

// Aksi dunia yang dipicu baris naskah ({ aksi }), lihat AKSI_CERITA (sinema.js). Baris yang dilewati tetap menjalankan aksinya.
function jalankanAksi(b) { if (b && b.aksi && AKSI_CERITA[b.aksi]) AKSI_CERITA[b.aksi](); }
function mulaiCerita(adegan, lalu) {
  const ada = new Set([0, 1, 2, 3].filter(slotAktif).map(s => G.peran && G.peran[s]));
  const baris = adegan ? adegan.baris.filter(b => !b.jikaAda || ada.has(b.jikaAda)) : [];
  if (!baris.length || !adaManusia()) { baris.forEach(jalankanAksi); if (lalu) lalu(); return; }
  const latar = adegan.latar || 'dunia';
  let musik = adegan.musik || 'tenang';
  if (musik[0] === '@') musik = (L && L.def.musik && L.def.musik[musik.slice(1)]) || musik.slice(1); // '@bos' = lagu bos level ini
  G.cerita = { baris, i: 0, n: 0, jedaT: 0, t: 0, tLatar: 0, tBaris: 0, tGambar: 0, latar, musik, lalu, modeLama: G.mode, tombol: [], fokusLama: G.fokus,
    keIstana: !!adegan.keIstana,
    // Proyeksi muncul bila Ratu ikut bicara, termasuk bila barisnya berlatar (mis. sketsa catatan Lv4):
    // ia sudah tampil di dunia sejak baris pertama.
    proyeksi: latar === 'dunia' && baris.some(b => b.siapa === 'ratu') ? tempatProyeksi() : null };
  G.mode = 'cerita';
  G.banner = null;
  lepasSemuaJari();
  jalankanAksi(baris[0]);
}
// Proyeksi Ratu: dari puncak Tugu Segel bila tim di dekatnya, selain itu melayang di atas tim.
function tempatProyeksi() {
  const h = tim.filter(p => !p.tumbang);
  if (!L || !h.length) return null;
  if (L.tugu && h.some(p => jarak(p, L.tugu) < TUGU_R * 1.6)) return { x: L.tugu.x, y: L.tugu.y - 64, dariTugu: true };
  const cx = h.reduce((s, p) => s + p.x, 0) / h.length, atas = Math.min(...h.map(p => p.y));
  return { x: cx, y: atas - 56, dariTugu: false };
}
// Badan pembicara di dunia (bos sungguhan / boneka bos / Lendi); Ratu = proyeksinya.
const latarBaris = c => (c.baris[c.i] && c.baris[c.i].latar) || c.latar;
// Identitas gambar latar baris ini; selama sama, animasi latar (c.tGambar) berjalan terus.
const kunciGambar = c => { const b = c.baris[c.i] || {}; return [latarBaris(c), b.peta, b.ilustrasi, b.pulih, b.gerbang].join('|'); };
function entitasPembicara(siapa) {
  if (!L) return null;
  if (siapa === 'lendi') return L.lendi || null;
  if (siapa === 'arka') { const a = posArka(performance.now() / 1000); if (a) return { x: a.x, y: a.y, r: 22 }; }
  const t = TOKOH[siapa];
  if (!t || !t.jenis) return null;
  const pj = (L.penjagaFinal || []).find(o => o.jenis === t.jenis); // Lv11: keempat Penjaga di arena (perbatasan.js)
  if (pj) return pj;
  for (const j of [t.jenis, ...(t.jenisLain || [])]) {
    const e = musuh.find(e => e.hidup && e.jenis === j) || [L.bosMurni, L.bosTidur].find(o => o && o.jenis === j);
    if (e) return e;
  }
  return null;
}
function posPembicara(c) {
  const b = c.baris[c.i];
  if (latarBaris(c) !== 'dunia') return null;
  if (b.siapa === 'ratu') return c.proyeksi ? { x: c.proyeksi.x, y: c.proyeksi.y - 30 } : null;
  if (b.fokus) return titikFokusCerita(b.fokus); // kamera ke titik tertentu (mis. alat Arka, perbatasan.js)
  if (b.tanpaBadan) return null; // suara dari kejauhan: kamera tetap
  const e = entitasPembicara(b.siapa);
  return e ? { x: e.x, y: e.y - (e.r || 10) } : null;
}
function updateCerita(dt) {
  const c = G.cerita;
  if (!c) return;
  const tb0 = c.tBaris || 0, tg0 = c.tGambar || 0;
  c.t += dt; c.tLatar += dt; c.tBaris = tb0 + dt; c.tGambar = tg0 + dt;
  const b = c.baris[c.i], len = b.teks.length;
  if (b.gerbang === 'menutup' && tg0 < GERBANG_TUTUP.padam && c.tGambar >= GERBANG_TUTUP.padam) Snd.main('gerbangTutup');
  // dunia: efek tetap bergerak, kamera menuju pembicara, badannya melonjak kecil selama berbicara
  if (latarBaris(c) === 'dunia') {
    updateEfek(dt);
    const pos = posPembicara(c);
    G.fokus = pos ? { x: pos.x, y: pos.y } : c.fokusLama;
    aturKamera(false, dt);
    const e = b.tanpaBadan ? null : entitasPembicara(b.siapa);
    if (e) { e.lompatTinggi = c.n < len ? Math.abs(Math.sin(c.t * 14)) * 3 : 0; if (e.lendi) e.wajah = b.wajah || 'biasa'; c.badan = e; }
  }
  if (c.n < len) {
    const lama = Math.floor(c.n);
    c.n = Math.min(len, c.n + dt * KECEPATAN_HURUF);
    const tk = TOKOH[b.siapa] || TOKOH.kisah;
    for (let k = lama; k < Math.floor(c.n); k++) if (k % 2 === 0 && b.teks[k] !== ' ' && tk.blip) Snd.blip(tk.blip);
  } else c.jedaT += dt;
}
function lanjutCerita() {
  const c = G.cerita;
  if (!c || c.t < JEDA_AWAL) return;
  const len = c.baris[c.i].teks.length;
  if (c.n < len) { c.n = len; c.jedaT = 0; return; }
  if (c.jedaT < JEDA_LANJUT) return;
  if (c.badan && !(c.badan.boneka === 'tidur' && c.badan.jenis === 'rajaGoblin')) c.badan.lompatTinggi = 0;
  const latarLama = latarBaris(c), gambarLama = kunciGambar(c);
  c.i++; c.n = 0; c.jedaT = 0; c.tBaris = 0;
  if (c.i < c.baris.length && latarBaris(c) !== latarLama) c.tLatar = 0;
  if (c.i < c.baris.length && kunciGambar(c) !== gambarLama) c.tGambar = 0;
  if (c.i >= c.baris.length) selesaiCerita();
  else jalankanAksi(c.baris[c.i]);
}
function lewatiCerita() { if (G.cerita && G.cerita.t >= JEDA_AWAL) selesaiCerita(); }
function selesaiCerita() {
  const c = G.cerita;
  G.cerita = null;
  for (let i = c.i + 1; i < c.baris.length; i++) jalankanAksi(c.baris[i]); // baris yang dilewati
  if (c.badan && !(c.badan.boneka === 'tidur' && c.badan.jenis === 'rajaGoblin')) c.badan.lompatTinggi = 0;
  G.fokus = c.fokusLama;
  G.mode = c.modeLama;
  lepasSemuaJari();
  if (c.lalu) c.lalu();
}
function ketukCerita(x, y) {
  const c = G.cerita;
  if (!c) return;
  if (c.tombol.some(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)) lewatiCerita();
  else lanjutCerita();
}

// ---------- gambar ----------
function gambarCerita() {
  const c = G.cerita;
  if (!c) return;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const latar = latarBaris(c);
  if (latar === 'hikayat') gambarLatarHikayat();
  else if (latar === 'peta') gambarLatarPeta();
  else if (latar === 'istana') gambarLatarIstana(c);
  else if (latar === 'arsip') gambarLatarArsip(c);
  else if (latar === 'tangan') gambarLatarTangan(c);
  else if (latar === 'catatan') gambarLatarCatatan(c); // sketsa catatan peneliti (hikayat.js)
  else if (latar === 'kristal') gambarLatarKristal(c); // sketsa alat berlekuk + kristal (hikayat.js)
  else if (latar === 'aliran') gambarLatarAliran(c); // dua arah aliran energi tugu (hikayat.js)
  else if (latar === 'retakan') gambarLatarRetakan(c); // sketsa aliran energi menyeberangi retakan (hikayat.js)
  else if (latar === 'petaGoblin') gambarLatarPetaGoblin(c); // peta tugu yang dicoret dari Benteng Goblin (hikayat.js)
  else if (latar === 'petaBanding') gambarLatarPetaBanding(c); // peta goblin + sketsa Arka berdampingan, bos[9] (hikayat.js)
  else if (latar === 'montase') gambarLatarMontase(c); // pertahanan empat Penjaga, pertahanan[10] (kelabu.js)
  else if (latar === 'rancangAlat') gambarLatarRancangAlat(c); // gambar alat Arka di kertas, catatan[10] (hikayat.js)
  else if (latar === 'pulih') gambarLatarPulih(c); // ending: Arunika kembali berwarna (perbatasan.js)
  else {
    // sorotan: sekeliling gelap, pembicara terang
    const pos = posPembicara(c);
    c.layarPembicara = null;
    if (pos) {
      const sx = (pos.x - cam.x) * cam.z + W / 2, sy = (pos.y - cam.y) * cam.z + H / 2;
      c.layarPembicara = { x: sx, y: sy };
      const gr = ctx.createRadialGradient(sx, sy, 34 * cam.z, sx, sy, 150 * cam.z);
      gr.addColorStop(0, 'rgba(10,20,10,0)'); gr.addColorStop(1, 'rgba(10,20,10,0.5)');
      ctx.fillStyle = gr;
    } else ctx.fillStyle = 'rgba(20,30,20,0.35)';
    ctx.fillRect(0, 0, W, H);
  }
  c.tombol = [];
  const balik = adaBalik();
  for (const bl of balik ? [false, true] : [false]) diLayar(bl, (lw, lh) => gambarKotakDialog(c, lw, lh, balik ? lh / 2 : lh, bl));
}

function bungkusTeks(teks, lebar) {
  const kata = teks.split(' '), baris = [];
  let b = '';
  for (const k of kata) {
    const coba = b ? b + ' ' + k : k;
    if (b && ctx.measureText(coba).width > lebar) { baris.push(b); b = k; } else b = coba;
  }
  if (b) baris.push(b);
  return baris;
}
// Teks yang sedang diketik: bungkus kalimat utuh (agar kata tidak melompat baris), lalu potong sejumlah huruf tampil.
function barisTampil(teks, n, lebar) {
  const semua = bungkusTeks(teks, lebar), hasil = [];
  let sisa = n;
  for (const b of semua) { if (sisa <= 0) break; hasil.push(b.slice(0, sisa)); sisa -= b.length + 1; }
  return { hasil, jumlah: semua.length };
}

function gambarKotakDialog(c, lw, lh, hr, bl) {
  const b = c.baris[c.i], tk = TOKOH[b.siapa] || TOKOH.kisah;
  const siap = c.n >= b.teks.length && c.jedaT >= JEDA_LANJUT;
  const y0 = lh - hr; // atas wilayah salinan ini
  // tombol Lewati
  const tw = 92, th = 30, tx = lw - tw - 12, ty = y0 + 10;
  ctx.fillStyle = 'rgba(255,248,228,0.85)'; kotakBulat(tx, ty, tw, th, 15); ctx.fill();
  ctx.fillStyle = '#5a4630'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('Lewati ⏩', tx + tw / 2, ty + th / 2 + 1);
  c.tombol.push(bl ? { x: W - tx - tw, y: H - ty - th, w: tw, h: th } : { x: tx, y: ty, w: tw, h: th });

  if (b.siapa === 'kisah') { // narator: teks di tengah wilayah, tanpa potret
    const fs = hr > 300 ? 21 : 17;
    ctx.font = 'italic ' + fs + 'px Georgia, serif';
    const { hasil, jumlah } = barisTampil(b.teks, Math.floor(c.n), Math.min(640, lw - 80));
    // baris berilustrasi (hikayat.js): teks turun ke bawah wilayah, ilustrasi di atasnya
    const bawah = b.ilustrasi || latarBaris(c) === 'pulih'; // montase ending (perbatasan.js) juga menempati bagian atas
    const lh2 = fs * 1.45, yA = bawah ? y0 + hr - 24 - (jumlah - 0.5) * lh2 : y0 + hr / 2 - (jumlah - 1) * lh2 / 2;
    ctx.fillStyle = latarBaris(c) === 'hikayat' || latarBaris(c) === 'pulih' ? '#4a3626' : '#fff8e0';
    hasil.forEach((t, i) => ctx.fillText(t, lw / 2, yA + i * lh2));
    if (siap) gambarSegitigaLanjut(lw / 2, yA + jumlah * lh2 + 4, c.t, ctx.fillStyle);
    return;
  }
  const bh = clamp(hr * 0.32, 74, 120), bw = Math.min(780, lw - 24), bx = (lw - bw) / 2, by = lh - bh - 8;
  // potret di sisi yang berlawanan dengan badan pembicara di dunia, supaya badannya tidak tertutup
  const lpS = c.layarPembicara && (bl ? { x: W - c.layarPembicara.x, y: H - c.layarPembicara.y } : c.layarPembicara);
  const ps = clamp(hr * 0.62, 84, 210), kiri = lpS ? lpS.x > lw / 2 : tk.sisi !== 'kanan';
  const px = kiri ? bx + ps * 0.42 : bx + bw - ps * 0.42;
  // potret: muncul sedikit memantul di awal baris
  const loncat = Math.max(0, 1 - c.n / 6) * 6;
  ctx.save(); ctx.translate(px, by + bh * 0.3 - loncat); ctx.scale(ps / 100, ps / 100);
  tk.gambar(b.wajah || 'biasa', c.t);
  ctx.restore();
  // kotak
  ctx.fillStyle = 'rgba(255,249,232,0.97)'; ctx.strokeStyle = tk.warna; ctx.lineWidth = 3;
  kotakBulat(bx, by, bw, bh, 14); ctx.fill(); ctx.stroke();
  // segitiga dari kotak menunjuk badan pembicara di dunia
  const lp = c.layarPembicara && (bl ? { x: W - c.layarPembicara.x, y: H - c.layarPembicara.y } : c.layarPembicara);
  if (lp && lp.y < by - 24 && lp.y > lh - hr) {
    const sx = clamp(lp.x, bx + 40, bx + bw - 40), ux = sx + clamp((lp.x - sx) * 0.25, -14, 14);
    ctx.beginPath(); ctx.moveTo(sx - 10, by + 1.5); ctx.lineTo(ux, by - 15); ctx.lineTo(sx + 10, by + 1.5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(sx - 10, by); ctx.lineTo(ux, by - 15); ctx.lineTo(sx + 10, by); ctx.stroke();
  }
  // papan nama
  ctx.font = 'bold 15px system-ui, sans-serif';
  const nw = ctx.measureText(tk.nama).width + 24, nx = kiri ? bx + ps * 0.85 : bx + bw - ps * 0.85 - nw;
  ctx.fillStyle = tk.warna; kotakBulat(nx, by - 13, nw, 26, 9); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(tk.nama, nx + nw / 2, by + 1);
  // teks
  let fs = bh > 100 ? 17 : 15;
  ctx.font = fs + 'px system-ui, sans-serif';
  const lebar = bw - 40;
  let { hasil, jumlah } = barisTampil(b.teks, Math.floor(c.n), lebar);
  if (jumlah * fs * 1.35 > bh - 26) { fs = 13; ctx.font = fs + 'px system-ui, sans-serif'; ({ hasil, jumlah } = barisTampil(b.teks, Math.floor(c.n), lebar)); }
  ctx.fillStyle = '#3e3020'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  hasil.forEach((t, i) => ctx.fillText(t, bx + 20, by + 22 + fs + i * fs * 1.35));
  if (siap) gambarSegitigaLanjut(bx + bw - 22, by + bh - 16, c.t, tk.warna);
}
function gambarSegitigaLanjut(x, y, t, warna) {
  const g = Math.sin(t * 6) * 3;
  ctx.fillStyle = warna;
  ctx.beginPath(); ctx.moveTo(x - 7, y - 4 + g); ctx.lineTo(x + 7, y - 4 + g); ctx.lineTo(x, y + 5 + g); ctx.closePath(); ctx.fill();
}

// latar perkamen + mawar penjuru (prolog)
function gambarLatarHikayat(tanpaMawar) {
  const c = G.cerita, il = !tanpaMawar && c && c.baris[c.i] && c.baris[c.i].ilustrasi;
  if (il) tanpaMawar = true; // mawar besar diganti ilustrasi
  const gr = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, Math.max(W, H) * 0.7);
  gr.addColorStop(0, '#fbefd2'); gr.addColorStop(1, '#d9bf8a');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  if (il) { gambarIlustrasiHikayat(il, c); return; }
  if (tanpaMawar) return; // peta perjalanan menggambar mawar anginnya sendiri
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.globalAlpha = 0.13;
  const r = Math.min(W, H) * 0.42;
  ctx.fillStyle = '#7a5a2a';
  for (let i = 0; i < 4; i++) { // empat penjuru
    ctx.rotate(Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.16, -r * 0.16); ctx.lineTo(0, 0); ctx.lineTo(-r * 0.16, -r * 0.16); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, TAU); ctx.stroke();
  ctx.restore(); ctx.globalAlpha = 1;
}
// Peta perjalanan: geografi Arunika yang sama dengan menu (peta.js), rombongan berjalan dari level sebelumnya.
// Area peta menghindari kotak dialog di bawah (dan salinannya di atas bila ada pemain terbalik).
function gambarLatarPeta() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#4aa6d4'; ctx.fillRect(0, 0, W, H);
  const balik = adaBalik(), hr = balik ? H / 2 : H, kotak = clamp(hr * 0.32, 74, 120) + 22;
  gambarPeta({ x: 8, y: balik ? kotak : 8, w: W - 16, h: H - kotak - (balik ? kotak : 8) }, keadaanPetaPerjalanan());
}

// Area tengah di antara kotak dialog (bawah, dan atas bila ada pemain terbalik): tempat panggung latar istana/arsip.
function areaPanggung() {
  const balik = adaBalik(), hr = balik ? H / 2 : H, kotak = clamp(hr * 0.32, 74, 120) + 22;
  const y0 = balik ? kotak : 0, y1 = H - kotak;
  return { y0, y1, h: y1 - y0, cx: W / 2 };
}
// Halaman istana: langit, dinding & menara istana, lantai batu, Gerbang Empat Penjuru bercahaya di tengah.
function gambarLatarIstana(c) {
  const wkt = performance.now() / 1000, a = areaPanggung();
  const lantai = a.y0 + a.h * 0.72, s = clamp(a.h / 300, 0.6, 1.6);
  let gr = ctx.createLinearGradient(0, 0, 0, lantai);
  gr.addColorStop(0, '#8fd0f5'); gr.addColorStop(1, '#e6f5ff');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  // awan
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let k = 0; k < 4; k++) {
    const x = ((k * 0.29 + wkt * 0.006) % 1.2 - 0.1) * W, y = a.y0 + a.h * (0.1 + 0.07 * (k % 2));
    ctx.beginPath(); ctx.ellipse(x, y, 46 * s, 13 * s, 0, 0, TAU); ctx.ellipse(x + 26 * s, y - 7 * s, 28 * s, 11 * s, 0, 0, TAU); ctx.fill();
  }
  // dinding istana & menara
  const dTop = lantai - 120 * s;
  ctx.fillStyle = '#f3ead6'; ctx.fillRect(0, dTop, W, lantai - dTop);
  ctx.fillStyle = '#e2d5b8';
  for (let x = 0; x < W; x += 26 * s) ctx.fillRect(x, dTop - 10 * s, 15 * s, 10 * s); // gerigi
  for (const fx of [0.12, 0.88, 0.3, 0.7]) {
    const tx = W * fx, tw = (fx === 0.3 || fx === 0.7 ? 34 : 48) * s, th = (fx === 0.3 || fx === 0.7 ? 150 : 190) * s;
    ctx.fillStyle = '#f7f0e0'; ctx.fillRect(tx - tw / 2, lantai - th, tw, th);
    ctx.strokeStyle = '#cbb994'; ctx.lineWidth = 2; ctx.strokeRect(tx - tw / 2, lantai - th, tw, th);
    ctx.fillStyle = '#4a7ad8';
    ctx.beginPath(); ctx.moveTo(tx - tw / 2 - 5 * s, lantai - th); ctx.lineTo(tx, lantai - th - 42 * s); ctx.lineTo(tx + tw / 2 + 5 * s, lantai - th); ctx.closePath(); ctx.fill();
    // bendera
    const by = lantai - th - 42 * s, kib = Math.sin(wkt * 3 + fx * 9) * 3 * s;
    ctx.strokeStyle = '#7a6a4a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(tx, by); ctx.lineTo(tx, by - 20 * s); ctx.stroke();
    ctx.fillStyle = '#9b6ad8'; ctx.beginPath(); ctx.moveTo(tx, by - 20 * s); ctx.lineTo(tx + 18 * s, by - 15 * s + kib); ctx.lineTo(tx, by - 10 * s); ctx.closePath(); ctx.fill();
    // jendela
    ctx.fillStyle = '#8aa6c8'; ctx.beginPath(); ctx.arc(tx, lantai - th * 0.62, 5 * s, Math.PI, 0); ctx.fillRect(tx - 5 * s, lantai - th * 0.62, 10 * s, 12 * s); ctx.fill();
  }
  // lantai batu halaman
  gr = ctx.createLinearGradient(0, lantai, 0, H);
  gr.addColorStop(0, '#d9cfb8'); gr.addColorStop(1, '#bfb193');
  ctx.fillStyle = gr; ctx.fillRect(0, lantai, W, H - lantai);
  ctx.strokeStyle = 'rgba(120,100,70,0.25)'; ctx.lineWidth = 1;
  for (let k = 1; k < 6; k++) { const y = lantai + k * k * 6 * s; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // semak & bunga di kaki dinding
  for (let x = 10; x < W; x += 54 * s) {
    ctx.fillStyle = '#6cbf4a'; ctx.beginPath(); ctx.ellipse(x, lantai, 20 * s, 11 * s, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = ['#ff8fb1', '#ffd84a', '#ffffff'][Math.floor(x) % 3]; ctx.beginPath(); ctx.arc(x + 6 * s, lantai - 7 * s, 3 * s, 0, TAU); ctx.fill();
  }
  // Gerbang Empat Penjuru: lengkung batu; terbuka = pusaran cahaya ungu, tertutup = dinding batu gelap
  const gx = a.cx, gy = lantai, gw = 70 * s, gh = 130 * s, buka = bukaGerbang(c), pcy = gy - gh * 0.45;
  ctx.save();
  ctx.beginPath(); ctx.moveTo(gx - gw, gy); ctx.lineTo(gx - gw, gy - gh + gw); ctx.arc(gx, gy - gh + gw, gw, Math.PI, 0); ctx.lineTo(gx + gw, gy); ctx.closePath();
  const batu = ctx.createLinearGradient(0, gy - gh, 0, gy);
  batu.addColorStop(0, '#6e6452'); batu.addColorStop(1, '#8f846c');
  ctx.fillStyle = batu; ctx.fill(); ctx.clip();
  ctx.strokeStyle = 'rgba(40,32,20,0.25)'; ctx.lineWidth = 1.5;
  for (let y = gy - 16 * s, r = 0; y > gy - gh; y -= 16 * s, r++) { // susunan bata
    ctx.beginPath(); ctx.moveTo(gx - gw, y); ctx.lineTo(gx + gw, y); ctx.stroke();
    for (let x = gx - gw + (r % 2 ? 14 : 0) * s; x < gx + gw; x += 28 * s) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 16 * s); ctx.stroke(); }
  }
  if (buka > 0) {
    const R = gh * 0.95 * Math.sqrt(buka); // menutup: pusaran mengecil ke tengah
    const sinar = ctx.createRadialGradient(gx, pcy, 2, gx, pcy, Math.max(3, R));
    sinar.addColorStop(0, '#fff6ff'); sinar.addColorStop(0.35, '#c9a6ff'); sinar.addColorStop(0.85, '#6a3ec2'); sinar.addColorStop(1, 'rgba(106,62,194,0)');
    ctx.fillStyle = sinar; ctx.beginPath(); ctx.arc(gx, pcy, Math.max(3, R), 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3 * s;
    for (let k = 0; k < 3; k++) {
      const rr = (18 + k * 20) * s * Math.sqrt(buka), v = 1.2 + k * 0.4 + (1 - buka) * 6;
      ctx.beginPath(); ctx.arc(gx, pcy, rr, wkt * v + k, wkt * v + k + 2.2); ctx.stroke();
    }
  }
  ctx.restore();
  const kilau = bukaGerbang(c, true); // sisa cahaya sesaat setelah padam
  if (kilau > 0) {
    ctx.globalAlpha = kilau; ctx.fillStyle = '#f4e8ff';
    ctx.beginPath(); ctx.arc(gx, pcy, (6 + (1 - kilau) * 26) * s, 0, TAU); ctx.fill();
    for (let k = 0; k < 8; k++) { const sd = k * TAU / 8; gambarBintang(gx + Math.cos(sd) * (1 - kilau) * 60 * s, pcy + Math.sin(sd) * (1 - kilau) * 60 * s, 3 * s, '#e9d8ff'); }
    ctx.globalAlpha = 1;
  }
  ctx.strokeStyle = '#9a8a6a'; ctx.lineWidth = 12 * s;
  ctx.beginPath(); ctx.moveTo(gx - gw - 6 * s, gy); ctx.lineTo(gx - gw - 6 * s, gy - gh + gw); ctx.arc(gx, gy - gh + gw, gw + 6 * s, Math.PI, 0); ctx.lineTo(gx + gw + 6 * s, gy); ctx.stroke();
  // empat lambang penjuru di lengkung (warna Penjaga), redup saat Gerbang tertutup
  ['#3fa0d8', '#f08a3a', '#9fd8ff', '#ffd84a'].forEach((w, k) => {
    const ang = Math.PI + (k + 0.5) * Math.PI / 4;
    ctx.globalAlpha = 0.35 + 0.65 * buka;
    ctx.fillStyle = w; ctx.beginPath(); ctx.arc(gx + Math.cos(ang) * (gw + 6 * s), gy - gh + gw + Math.sin(ang) * (gw + 6 * s), 5 * s, 0, TAU); ctx.fill();
  });
  ctx.globalAlpha = 1;
}
// Keadaan Gerbang di latar istana: 1 = terbuka, 0 = tertutup. 'menutup' = pusaran mengecil lalu padam (+ bunyi).
// sisa = true → kekuatan kilau sesaat setelah padam (0..1).
const GERBANG_TUTUP = { mulai: 0.7, padam: 1.9, kilau: 0.6 };
function bukaGerbang(c, sisa) {
  const g = (c.baris[c.i] || {}).gerbang, t = c.tGambar || 0, G0 = GERBANG_TUTUP;
  if (sisa) return g === 'menutup' && t >= G0.padam ? clamp(1 - (t - G0.padam) / G0.kilau, 0, 1) : 0;
  if (g === 'buka') return 1;
  if (g === 'membuka') return clamp((t - 0.3) / 1.6, 0, 1); // ritual Kirana (Lv10, kelabu.js)
  if (g === 'menutup') return clamp(1 - (t - G0.mulai) / (G0.padam - G0.mulai), 0, 1);
  return 0;
}
// Ruang arsip istana: dinding kayu, rak buku, meja dengan gulungan dan lilin, jendela bercahaya.
function gambarLatarArsip(c) {
  const wkt = performance.now() / 1000, a = areaPanggung();
  const lantai = a.y0 + a.h * 0.8, s = clamp(a.h / 300, 0.6, 1.6);
  ctx.fillStyle = '#7a5434'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let x = 0; x < W; x += 40 * s) ctx.fillRect(x, 0, 2, lantai); // papan dinding
  // jendela tinggi di tengah dengan berkas cahaya
  const jx = a.cx, jw = 60 * s, jt = a.y0 + a.h * 0.08, jh = a.h * 0.5;
  ctx.fillStyle = '#cfeaff'; ctx.beginPath(); ctx.moveTo(jx - jw / 2, jt + jh); ctx.lineTo(jx - jw / 2, jt + jw / 2); ctx.arc(jx, jt + jw / 2, jw / 2, Math.PI, 0); ctx.lineTo(jx + jw / 2, jt + jh); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4e3420'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(jx, jt); ctx.lineTo(jx, jt + jh); ctx.moveTo(jx - jw / 2, jt + jh * 0.55); ctx.lineTo(jx + jw / 2, jt + jh * 0.55); ctx.stroke();
  ctx.fillStyle = 'rgba(255,240,190,0.13)';
  ctx.beginPath(); ctx.moveTo(jx - jw / 2, jt + jh); ctx.lineTo(jx + jw / 2, jt + jh); ctx.lineTo(jx + jw * 1.6, lantai); ctx.lineTo(jx - jw * 0.4, lantai); ctx.closePath(); ctx.fill();
  // rak buku kiri & kanan
  const warnaBuku = ['#b8323f', '#3f6ab8', '#4fae3a', '#d8a23a', '#8a4ab8', '#c96a2a'];
  for (const sisi of [-1, 1]) {
    const rw = Math.min(W * 0.3, 260 * s), rx = sisi < 0 ? 16 : W - 16 - rw, rt = a.y0 + a.h * 0.06;
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(rx, rt, rw, lantai - rt);
    const rak = 4, tinggi = (lantai - rt) / rak;
    for (let r = 0; r < rak; r++) {
      const y = rt + r * tinggi;
      ctx.fillStyle = '#3e2614'; ctx.fillRect(rx + 6, y + 6, rw - 12, tinggi - 10);
      let x = rx + 10, n = 0;
      while (x < rx + rw - 18) {
        const bw = (7 + ((n * 7 + r * 3 + sisi) % 5) * 2) * s * 0.7, bh = tinggi - 18 - ((n * 5 + r) % 3) * 4;
        ctx.fillStyle = warnaBuku[(n + r * 2 + (sisi > 0 ? 3 : 0)) % warnaBuku.length];
        ctx.fillRect(x, y + tinggi - 4 - bh, bw, bh);
        x += bw + 2; n++;
      }
      ctx.fillStyle = '#7a5434'; ctx.fillRect(rx, y + tinggi - 4, rw, 5);
    }
  }
  // lantai
  ctx.fillStyle = '#5e3e24'; ctx.fillRect(0, lantai, W, H - lantai);
  // meja dengan gulungan, buku terbuka, dan lilin
  const mw = 220 * s, mx = a.cx - mw / 2, my = lantai - 46 * s;
  ctx.fillStyle = '#8a5e36'; ctx.fillRect(mx, my, mw, 12 * s);
  ctx.fillStyle = '#6a4426'; ctx.fillRect(mx + 10 * s, my + 12 * s, 10 * s, 34 * s); ctx.fillRect(mx + mw - 20 * s, my + 12 * s, 10 * s, 34 * s);
  ctx.fillStyle = '#f5e8c8'; ctx.fillRect(mx + 40 * s, my - 8 * s, 60 * s, 8 * s); // buku terbuka
  ctx.strokeStyle = '#b8a27a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx + 70 * s, my - 8 * s); ctx.lineTo(mx + 70 * s, my); ctx.stroke();
  ctx.fillStyle = '#efe0b8'; ctx.beginPath(); ctx.ellipse(mx + 140 * s, my - 5 * s, 22 * s, 5 * s, 0, 0, TAU); ctx.fill(); // gulungan
  ctx.fillStyle = '#c9a66a'; ctx.beginPath(); ctx.arc(mx + 118 * s, my - 5 * s, 5 * s, 0, TAU); ctx.arc(mx + 162 * s, my - 5 * s, 5 * s, 0, TAU); ctx.fill();
  const lx = mx + mw - 40 * s, ly = my - 20 * s, nyala = 1 + Math.sin(wkt * 9) * 0.08;
  ctx.fillStyle = '#fff4d8'; ctx.fillRect(lx - 4 * s, ly, 8 * s, 20 * s);
  const cahaya = ctx.createRadialGradient(lx, ly - 6 * s, 2, lx, ly - 6 * s, 90 * s * nyala);
  cahaya.addColorStop(0, 'rgba(255,214,120,0.45)'); cahaya.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = cahaya; ctx.beginPath(); ctx.arc(lx, ly - 6 * s, 90 * s * nyala, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffb030'; ctx.beginPath(); ctx.ellipse(lx, ly - 6 * s, 3 * s, 7 * s * nyala, 0, 0, TAU); ctx.fill();
}

// ---------- potret (satuan: tinggi ±100, titik asal = bawah tengah) ----------
// kanvasPotret: bila diisi, potret digambar ke konteks itu (proyeksi Ratu, sinema.js) alih-alih kanvas utama.
let kanvasPotret = null;
const ctxUtama = () => ctx;
// Mata, alis, mulut, dan pipi menurut ekspresi. o: { kulit, mata, pipi }
function wajahEks(eks, cx, cy, r, o) {
  const ctx = kanvasPotret || ctxUtama();
  o = o || {};
  const mx = r * 0.38, my = cy - r * 0.02, s = r * 0.14, gelap = o.mata || '#2a2a2a';
  for (const sx of [-1, 1]) {
    const x = cx + sx * mx;
    ctx.fillStyle = gelap; ctx.strokeStyle = gelap; ctx.lineWidth = s * 0.5; ctx.lineCap = 'round';
    if (eks === 'senang') { ctx.beginPath(); ctx.arc(x, my + s * 0.5, s * 0.9, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); }
    else if (eks === 'kaget') {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, my, s * 1.3, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = gelap; ctx.beginPath(); ctx.arc(x, my, s * 0.5, 0, TAU); ctx.fill();
    } else if (eks === 'malu') { ctx.beginPath(); ctx.ellipse(x, my + s * 0.5, s * 0.7, s * 0.55, 0, 0, TAU); ctx.fill(); }
    else if (eks === 'cemberut') {
      ctx.beginPath(); ctx.ellipse(x, my + s * 0.2, s * 0.8, s * 0.7, 0, 0, Math.PI); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - s, my + s * 0.1); ctx.lineTo(x + s, my + s * 0.1); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(x, my, s * 0.85, s * 1.15, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(x - s * 0.25, my - s * 0.4, s * 0.32, 0, TAU); ctx.fill();
    }
    // alis
    const ay = my - s * 2.1;
    ctx.strokeStyle = o.alis || gelap; ctx.lineWidth = s * 0.45;
    let dIn = 0; // + = sisi dalam lebih rendah
    if (eks === 'marah') dIn = s * 0.9; else if (eks === 'sedih' || eks === 'malu') dIn = -s * 0.7;
    const naik = eks === 'kaget' ? -s * 0.8 : (eks === 'bingung' && sx < 0) ? -s * 0.9 : 0;
    if (o.alisLumut) { // Golem: "alis" = gumpalan lumut (naskah Lv1: "itu lumut, bukan alis"), tetap ikut ekspresi
      ctx.fillStyle = o.alisLumut;
      for (let k = 0; k < 3; k++) {
        const q = k / 2, ax = lerp(x - sx * s * 1.1, x + sx * s * 1.1, q), ayy = lerp(ay + naik + dIn, ay + naik - dIn * 0.2, q);
        ctx.beginPath(); ctx.arc(ax, ayy - s * 0.1, s * (0.42 + (k === 1 ? 0.12 : 0)), 0, TAU); ctx.fill();
      }
    } else { ctx.beginPath(); ctx.moveTo(x - sx * s * 1.1, ay + naik + dIn); ctx.lineTo(x + sx * s * 1.1, ay + naik - dIn * 0.2); ctx.stroke(); }
  }
  // mulut
  const y = cy + r * 0.42, w = r * 0.24;
  ctx.strokeStyle = '#7a3a2a'; ctx.fillStyle = '#9a3a3a'; ctx.lineWidth = r * 0.06; ctx.lineCap = 'round';
  ctx.beginPath();
  if (eks === 'senang') { ctx.arc(cx, y - w * 0.3, w, 0.1, Math.PI - 0.1); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ff8a8a'; ctx.beginPath(); ctx.arc(cx, y + w * 0.35, w * 0.45, 0, Math.PI); ctx.fill(); }
  else if (eks === 'kaget') { ctx.ellipse(cx, y, w * 0.4, w * 0.55, 0, 0, TAU); ctx.fill(); }
  else if (eks === 'marah') { ctx.ellipse(cx, y, w * 0.85, w * 0.45, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(cx - w * 0.7, y - w * 0.4, w * 1.4, w * 0.25); }
  else if (eks === 'sedih' || eks === 'cemberut') { ctx.arc(cx, y + w * 0.7, w * 0.7, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
  else if (eks === 'malu') { ctx.moveTo(cx - w * 0.6, y); ctx.quadraticCurveTo(cx - w * 0.3, y - w * 0.3, cx, y); ctx.quadraticCurveTo(cx + w * 0.3, y + w * 0.3, cx + w * 0.6, y); ctx.stroke(); }
  else if (eks === 'bingung') { ctx.moveTo(cx - w * 0.5, y + w * 0.15); ctx.lineTo(cx + w * 0.5, y - w * 0.15); ctx.stroke(); }
  else { ctx.arc(cx, y - w * 0.5, w * 0.7, 0.35, Math.PI - 0.35); ctx.stroke(); }
  // pipi merona & keringat
  if (o.pipi !== false && (eks === 'senang' || eks === 'malu' || eks === 'biasa')) {
    ctx.fillStyle = eks === 'malu' ? 'rgba(255,90,110,0.55)' : 'rgba(255,120,130,0.3)';
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + sx * r * 0.58, cy + r * 0.25, r * 0.16, r * 0.09, 0, 0, TAU); ctx.fill(); }
  }
  if (eks === 'malu' || eks === 'kaget') {
    ctx.fillStyle = '#9ad8ff'; const kx = cx + r * 0.85, ky = cy - r * 0.45;
    ctx.beginPath(); ctx.moveTo(kx, ky - r * 0.18); ctx.quadraticCurveTo(kx + r * 0.12, ky + r * 0.02, kx, ky + r * 0.06); ctx.quadraticCurveTo(kx - r * 0.12, ky + r * 0.02, kx, ky - r * 0.18); ctx.fill();
  }
  if (eks === 'bingung') { ctx.fillStyle = o.mata || '#2a2a2a'; ctx.font = 'bold ' + (r * 0.6) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('?', cx + r * 1.05, cy - r * 0.9); }
}

function potretRatu(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  const napas = Math.sin(t * 2) * 0.8;
  // rambut belakang (panjang)
  ctx.fillStyle = '#4a3570';
  ctx.beginPath(); ctx.ellipse(0, -60, 31, 34, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-31, -60); ctx.lineTo(-34, -14); ctx.lineTo(34, -14); ctx.lineTo(31, -60); ctx.fill();
  // gaun
  ctx.fillStyle = '#8e5bd6';
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-36, -30 + napas, -18, -34 + napas); ctx.lineTo(18, -34 + napas); ctx.quadraticCurveTo(36, -30 + napas, 40, 0); ctx.fill();
  ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-16, -33 + napas); ctx.quadraticCurveTo(0, -20 + napas, 16, -33 + napas); ctx.stroke();
  ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(0, -22 + napas, 3.5, 0, TAU); ctx.fill();
  // leher & wajah
  ctx.fillStyle = '#ffe2c6'; ctx.fillRect(-6, -42, 12, 10);
  ctx.beginPath(); ctx.arc(0, -62, 24, 0, TAU); ctx.fill();
  // poni
  ctx.fillStyle = '#4a3570';
  ctx.beginPath(); ctx.arc(0, -66, 25, Math.PI * 1.02, Math.PI * 1.98); ctx.quadraticCurveTo(10, -76, -2, -72); ctx.quadraticCurveTo(-12, -78, -24, -68); ctx.fill();
  // mahkota
  ctx.fillStyle = '#ffd24a';
  ctx.beginPath(); ctx.moveTo(-15, -84); ctx.lineTo(-15, -96); ctx.lineTo(-8, -89); ctx.lineTo(0, -100); ctx.lineTo(8, -89); ctx.lineTo(15, -96); ctx.lineTo(15, -84); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4fc3ff'; ctx.beginPath(); ctx.arc(0, -90, 2.6, 0, TAU); ctx.fill();
  wajahEks(eks, 0, -60, 24, { kulit: '#ffe2c6', alis: '#4a3570' });
}
function potretLendi(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  const g = Math.sin(t * 4) * 1.5;
  // tas pembawa barang, mengintip dari balik badan (kanan)
  ctx.fillStyle = '#9a6a3a'; kotakBulatG(ctx, 22, -34 - g * 0.5, 30, 30, 6); ctx.fill();
  ctx.fillStyle = '#b8834a'; kotakBulatG(ctx, 22, -34 - g * 0.5, 30, 12, 6); ctx.fill();
  ctx.fillStyle = '#e8c46a'; ctx.fillRect(41, -25 - g * 0.5, 5, 5);
  ctx.fillStyle = '#5fb83f';
  ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-44, -58 - g, 0, -62 - g); ctx.quadraticCurveTo(44, -58 - g, 40, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7ed957';
  ctx.beginPath(); ctx.moveTo(-35, -4); ctx.quadraticCurveTo(-38, -54 - g, 0, -57 - g); ctx.quadraticCurveTo(38, -54 - g, 35, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-18, -44 - g, 7, 4, -0.6, 0, TAU); ctx.fill();
  // tunas kecil
  ctx.strokeStyle = '#3f8f3a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -60 - g); ctx.lineTo(0, -70 - g); ctx.stroke();
  ctx.fillStyle = '#58ad4c'; ctx.beginPath(); ctx.ellipse(5, -71 - g, 6, 3, -0.4, 0, TAU); ctx.fill();
  wajahEks(eks, 0, -28, 30, { mata: '#1f3a1a' });
}
function potretGolem(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  const dirasuki = eks === 'marah';
  const kotak = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  ctx.fillStyle = '#7d756a'; kotak(-46, -36, 92, 40, 16); ctx.fill(); // bahu
  ctx.fillStyle = '#a49b8c'; kotak(-32, -98, 64, 66, 16); ctx.fill(); // kepala
  ctx.strokeStyle = 'rgba(70,60,50,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-20, -60); ctx.lineTo(-12, -54); ctx.lineTo(-16, -44); ctx.moveTo(22, -86); ctx.lineTo(16, -78); ctx.stroke();
  // lumut
  ctx.fillStyle = '#6b8f3c';
  ctx.beginPath(); ctx.moveTo(-34, -84); ctx.quadraticCurveTo(-30, -104, 0, -102); ctx.quadraticCurveTo(30, -104, 34, -84);
  for (let i = 0; i <= 6; i++) { const x = 34 - i * 68 / 6; ctx.lineTo(x, -84 + (i % 2 ? 9 : 2)); }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff8fb8'; ctx.beginPath(); ctx.arc(18, -96, 3.5, 0, TAU); ctx.fill();
  if (dirasuki) { // kabut kelabu berputar di sekitar kepala
    ctx.fillStyle = 'rgba(150,150,170,0.35)';
    for (let i = 0; i < 5; i++) { const a = t * 1.5 + i * 1.26; ctx.beginPath(); ctx.arc(Math.cos(a) * 40, -66 + Math.sin(a) * 30, 9, 0, TAU); ctx.fill(); }
  }
  wajahEks(eks, 0, -62, 26, { mata: dirasuki ? '#8a7fd8' : '#4a3a20', pipi: false, alisLumut: '#6b8f3c' });
}
function potretRaja(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  ctx.fillStyle = '#b8323f'; // jubah
  ctx.beginPath(); ctx.moveTo(-42, 0); ctx.lineTo(-30, -38); ctx.lineTo(30, -38); ctx.lineTo(42, 0); ctx.fill();
  ctx.fillStyle = '#9a6a3a'; ctx.beginPath(); ctx.ellipse(0, -14, 20, 18, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillRect(-30, -40, 60, 6); // kerah bulu
  ctx.fillStyle = '#7fb84a';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 16, -68); ctx.lineTo(s * 44, -80 + Math.sin(t * 3) * 2); ctx.lineTo(s * 18, -54); ctx.fill(); } // telinga
  ctx.beginPath(); ctx.arc(0, -62, 23, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffd24a';
  ctx.beginPath(); ctx.moveTo(-16, -80); ctx.lineTo(-16, -96); ctx.lineTo(-8, -88); ctx.lineTo(0, -99); ctx.lineTo(8, -88); ctx.lineTo(16, -96); ctx.lineTo(16, -80); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff5a7a'; ctx.beginPath(); ctx.arc(0, -87, 2.6, 0, TAU); ctx.fill();
  wajahEks(eks, 0, -60, 23, { mata: '#2a2a10', pipi: false, alis: '#3f5a20' });
  if (eks !== 'kaget' && eks !== 'marah') { ctx.fillStyle = '#fff'; ctx.fillRect(-7, -49, 3.5, 4); ctx.fillRect(4, -49, 3.5, 4); } // taring
}
function potretTirta(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  const dirasuki = eks === 'marah', angguk = Math.sin(t * 1.2) * 1.5;
  // cangkang di belakang (bahu)
  ctx.fillStyle = '#3f6a4a'; ctx.beginPath(); ctx.ellipse(0, -10, 50, 30, 0, Math.PI, 0); ctx.lineTo(50, 0); ctx.lineTo(-50, 0); ctx.fill();
  ctx.fillStyle = '#5f8f6a'; ctx.beginPath(); ctx.ellipse(0, -12, 44, 25, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ff8f7a'; ctx.beginPath(); ctx.arc(-30, -24, 6, 0, TAU); ctx.arc(34, -20, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#ffd06a'; ctx.beginPath(); ctx.arc(-22, -30, 4, 0, TAU); ctx.fill();
  // leher & kepala tua berkeriput
  ctx.fillStyle = '#7fae7a'; ctx.fillRect(-12, -46 + angguk, 24, 30);
  ctx.beginPath(); ctx.ellipse(0, -62 + angguk, 27, 24, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(40,70,40,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-10, -34 + angguk); ctx.lineTo(10, -34 + angguk); ctx.moveTo(-8, -28 + angguk); ctx.lineTo(8, -28 + angguk); ctx.stroke();
  if (dirasuki) {
    ctx.fillStyle = 'rgba(150,150,170,0.35)';
    for (let i = 0; i < 5; i++) { const a = t * 1.2 + i * 1.26; ctx.beginPath(); ctx.arc(Math.cos(a) * 40, -60 + Math.sin(a) * 28, 9, 0, TAU); ctx.fill(); }
  }
  wajahEks(eks, 0, -60 + angguk, 24, { mata: dirasuki ? '#8a7fd8' : '#2a3a2a', pipi: false, alis: '#f4f4f0' });
  // alis putih lebat & janggut kecil
  ctx.fillStyle = '#f4f4f0';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 11, -73 + angguk, 9, 3.5, sx * 0.25, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-6, -42 + angguk); ctx.quadraticCurveTo(0, -30 + angguk, 6, -42 + angguk); ctx.fill();
}
// Senja, Sfinks Pasir: wajah tenang bertudung bergaris emas-biru, sayap di bahu. Dirasuki = mata kelabu + kabut.
function potretSenja(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  const dirasuki = eks === 'marah';
  ctx.fillStyle = '#d8b66a'; // sayap di belakang bahu
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 30, -24); ctx.quadraticCurveTo(sx * 62, -70, sx * 70, -30); ctx.lineTo(sx * 48, -6); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = '#c99a4e'; ctx.beginPath(); ctx.ellipse(0, -6, 48, 24, 0, Math.PI, 0); ctx.lineTo(48, 0); ctx.lineTo(-48, 0); ctx.fill(); // bahu singa
  // tudung bergaris
  ctx.fillStyle = '#e8c062';
  ctx.beginPath(); ctx.moveTo(-40, -16); ctx.lineTo(-32, -82); ctx.quadraticCurveTo(0, -112, 32, -82); ctx.lineTo(40, -16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a6aa8'; ctx.lineWidth = 4;
  for (const y of [-70, -56, -42, -28]) { ctx.beginPath(); ctx.moveTo(-37, y); ctx.lineTo(-27, y); ctx.moveTo(27, y); ctx.lineTo(37, y); ctx.stroke(); }
  ctx.fillStyle = '#e0b27a'; ctx.beginPath(); ctx.ellipse(0, -58, 24, 28, 0, 0, TAU); ctx.fill(); // wajah
  ctx.fillStyle = '#3a6aa8'; ctx.fillRect(-26, -86, 52, 6); // pita dahi
  ctx.fillStyle = '#ffd45a'; ctx.beginPath(); ctx.arc(0, -90, 5, 0, TAU); ctx.fill();
  ctx.fillStyle = '#3a6aa8'; ctx.fillRect(-4, -32, 8, 14); // janggut bergaris
  if (dirasuki) {
    ctx.fillStyle = 'rgba(150,150,170,0.35)';
    for (let i = 0; i < 5; i++) { const a = t * 1.3 + i * 1.26; ctx.beginPath(); ctx.arc(Math.cos(a) * 44, -58 + Math.sin(a) * 30, 9, 0, TAU); ctx.fill(); }
  }
  wajahEks(eks, 0, -58, 24, { mata: dirasuki ? '#9a96ac' : '#7a4a10', pipi: false, alis: '#8a6a30' });
}
// Beringin Murung: batang tua berwajah di bawah tajuk lebar, akar gantung. Dirasuki (marah) = tajuk kusam, mata kelabu, kabut.
function potretBeringin(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  const dirasuki = eks === 'marah';
  const daun = dirasuki ? ['#3d5f45', '#4a6e50'] : ['#4f9a48', '#66b85a'];
  for (const [dx, dy, r, w] of [[-46, -92, 34, 0], [46, -94, 34, 0], [0, -112, 42, 1], [0, -84, 36, 1]]) {
    ctx.fillStyle = daun[w]; ctx.beginPath(); ctx.arc(dx, dy, r, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = '#6a4a2c'; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.quadraticCurveTo(-30, -40, -36, -80); ctx.lineTo(36, -80); ctx.quadraticCurveTo(30, -40, 40, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(40,25,12,0.45)'; ctx.lineWidth = 3;
  for (const dx of [-24, 22]) { ctx.beginPath(); ctx.moveTo(dx, 0); ctx.quadraticCurveTo(dx + 5, -40, dx - 3, -78); ctx.stroke(); }
  ctx.strokeStyle = '#7a5a36'; ctx.lineWidth = 3; // akar gantung
  for (const dx of [-62, -50, 50, 62]) { ctx.beginPath(); ctx.moveTo(dx, -70); ctx.quadraticCurveTo(dx + Math.sin(t + dx) * 4, -40, dx - 2, -10); ctx.stroke(); }
  if (dirasuki) {
    ctx.fillStyle = 'rgba(150,150,170,0.35)';
    for (let i = 0; i < 5; i++) { const a = t * 1.1 + i * 1.26; ctx.beginPath(); ctx.arc(Math.cos(a) * 50, -60 + Math.sin(a) * 34, 10, 0, TAU); ctx.fill(); }
  } else for (let i = 0; i < 5; i++) { const a = t * 0.8 + i * 1.3; ctx.fillStyle = 'rgba(240,255,170,' + (0.6 + 0.4 * Math.sin(t * 4 + i)) + ')'; ctx.beginPath(); ctx.arc(Math.cos(a) * 56, -100 + Math.sin(a * 1.3) * 24, 2.5, 0, TAU); ctx.fill(); }
  wajahEks(eks, 0, -44, 24, { mata: dirasuki ? '#9a96ac' : '#ffd56a', pipi: false, alis: '#3a2410' });
}
// Himawan, Beruang Es: kepala beruang putih, telinga bulat, kristal es di bahu. Dirasuki (marah) = mata kelabu & kabut.
function potretHimawan(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  const dirasuki = eks === 'marah';
  ctx.fillStyle = '#eaf1f7'; ctx.beginPath(); ctx.ellipse(0, 10, 70, 44, 0, Math.PI, TAU); ctx.fill(); // bahu
  ctx.fillStyle = '#9fd8f2'; ctx.strokeStyle = '#4f9cc4'; ctx.lineWidth = 2;
  for (const [dx, h] of [[-52, 26], [-38, 36], [38, 36], [52, 26]]) { ctx.beginPath(); ctx.moveTo(dx - 7, -18); ctx.lineTo(dx, -18 - h); ctx.lineTo(dx + 7, -18); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = '#f3f7fb';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 30, -82, 13, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#c8d8e6'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 30, -82, 6.5, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#f3f7fb'; ctx.beginPath(); ctx.arc(0, -52, 40, 0, TAU); ctx.fill(); // kepala
  ctx.fillStyle = '#dde8f1'; ctx.beginPath(); ctx.ellipse(0, -36, 19, 14, 0, 0, TAU); ctx.fill(); // moncong
  ctx.fillStyle = '#2a2f38'; ctx.beginPath(); ctx.ellipse(0, -43, 7, 5, 0, 0, TAU); ctx.fill(); // hidung
  if (dirasuki) {
    ctx.fillStyle = 'rgba(150,150,170,0.35)';
    for (let i = 0; i < 5; i++) { const a = t * 1.1 + i * 1.26; ctx.beginPath(); ctx.arc(Math.cos(a) * 52, -56 + Math.sin(a) * 30, 10, 0, TAU); ctx.fill(); }
  } else { ctx.fillStyle = 'rgba(255,230,150,0.3)'; ctx.beginPath(); ctx.arc(-20, -70, 26, 0, TAU); ctx.fill(); }
  wajahEks(eks, 0, -60, 26, { mata: dirasuki ? '#9a96ac' : '#4a3a2a', pipi: false, alis: '#8a9aaa' });
}
// Fajar, Rajawali Badai: kepala putih berjambul, paruh emas bengkok, sayap cokelat keemasan di bahu.
function potretFajar(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  const dirasuki = eks === 'marah';
  ctx.fillStyle = dirasuki ? '#8e744e' : '#b5823a'; ctx.beginPath(); ctx.ellipse(0, 14, 74, 46, 0, Math.PI, TAU); ctx.fill(); // sayap di bahu
  ctx.strokeStyle = dirasuki ? '#5e4c34' : '#7a5222'; ctx.lineWidth = 2;
  for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) { const x = sx * (30 + i * 11); ctx.beginPath(); ctx.moveTo(x, -18 + i * 6); ctx.lineTo(x + sx * 6, 4 + i * 4); ctx.stroke(); }
  ctx.fillStyle = '#ffffff';
  for (const [dx, h] of [[-14, 22], [0, 28], [14, 22]]) { ctx.beginPath(); ctx.moveTo(dx - 7, -78); ctx.lineTo(dx + (dx < 0 ? -6 : dx > 0 ? 6 : 0), -78 - h); ctx.lineTo(dx + 7, -78); ctx.closePath(); ctx.fill(); } // jambul
  ctx.fillStyle = '#f7f5ef'; ctx.beginPath(); ctx.arc(0, -52, 38, 0, TAU); ctx.fill(); // kepala
  if (dirasuki) {
    ctx.fillStyle = 'rgba(150,150,170,0.35)';
    for (let i = 0; i < 5; i++) { const a = t * 1.1 + i * 1.26; ctx.beginPath(); ctx.arc(Math.cos(a) * 54, -54 + Math.sin(a) * 30, 10, 0, TAU); ctx.fill(); }
  } else { ctx.fillStyle = 'rgba(255,230,150,0.3)'; ctx.beginPath(); ctx.arc(-22, -72, 26, 0, TAU); ctx.fill(); }
  wajahEks(eks, 0, -62, 26, { mata: dirasuki ? '#9a96ac' : '#8a4a1a', pipi: false, alis: '#5a4a3a' });
  // paruh digambar sesudah wajah supaya menutupi mulut bawaan wajahEks
  ctx.fillStyle = '#f2b632'; ctx.beginPath(); ctx.moveTo(-12, -50); ctx.quadraticCurveTo(0, -58, 12, -50); ctx.quadraticCurveTo(7, -22, 0, -15); ctx.quadraticCurveTo(-7, -22, -12, -50); ctx.fill();
  ctx.strokeStyle = '#b07a1a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-9, -38); ctx.quadraticCurveTo(0, -33, 9, -38); ctx.stroke();
}
// Cermin Kelabu: cermin berbingkai kristal, permukaan kabut, mata ungu (tanpa wajah tokoh).
// Sang Pemudar: kepala kabut berlapis, topeng pucat, mahkota duri kabut, mata ungu.
function potretPemudar(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  for (let i = 0; i < 5; i++) { const c = 70 + i * 12; ctx.fillStyle = 'rgba(' + c + ',' + (c - 6) + ',' + (c + 22) + ',0.9)'; ctx.beginPath(); ctx.ellipse(Math.sin(t * 1.4 + i) * 6, -12 - i * 16, 58 - i * 6, 24, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#3a3448'; ctx.beginPath(); ctx.moveTo(-26, -96); for (let i = 0; i <= 6; i++) ctx.lineTo(-26 + i * 8.7, -96 - (i % 2 ? 10 : 26) - Math.sin(t * 3 + i) * 3); ctx.lineTo(26, -96); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d4cfdc'; ctx.beginPath(); ctx.ellipse(0, -72, 24, 28, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = eks === 'marah' || eks === 'kaget' ? '#ff6a9a' : '#a060ff';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 9, -76, 6, eks === 'kaget' ? 5 : 3.4, sx * -0.3, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#2c2838'; ctx.beginPath(); ctx.ellipse(0, -58, eks === 'kaget' ? 6 : 9, eks === 'kaget' ? 5 : 2.6, 0, 0, TAU); ctx.fill();
}
// Arka: penyihir tua bertudung ungu tua, janggut putih, tongkat berlambang bulan sabit + bintang (lambang penelitian).
// Arka dikuasai Hampa (Lv11 sesudah ledakan Hampa, sampai tersedot): potret ikut rupa di arena (perbatasan.js rupaArka
// fase 3): jubah lebih gelap, retakan ungu bercahaya, mata ungu. Tanpa momen "sadar": CERITA.md §8.5 melarang penebusan Arka.
function arkaDikuasaiHampa() {
  if (!L || !L.perbatasan) return false;
  const b = L.bosMurni;
  return !!(b && b.jenis === 'arka' && ['hampa', 'belenggu', 'terseret'].includes(b.boneka)) || musuh.some(e => e.hidup && e.jenis === 'arkaBelenggu');
}
function potretArka(eks, t) {
  const ctx = kanvasPotret || ctxUtama(), hampa = arkaDikuasaiHampa(), jubah = hampa ? '#2a2238' : '#3b3150';
  if (hampa) { // kabut Hampa merembes di sekeliling
    const g = ctx.createRadialGradient(0, -50, 10, 0, -50, 75); g.addColorStop(0, 'rgba(160,96,255,0.35)'); g.addColorStop(1, 'rgba(160,96,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -50, 75, 0, TAU); ctx.fill();
  }
  ctx.fillStyle = jubah; ctx.beginPath(); ctx.moveTo(-50, 0); ctx.quadraticCurveTo(-46, -50, -30, -62); ctx.lineTo(30, -62); ctx.quadraticCurveTo(46, -50, 50, 0); ctx.closePath(); ctx.fill(); // jubah
  ctx.strokeStyle = '#9a8ac0'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, -50); ctx.lineTo(-8, 0); ctx.moveTo(8, -50); ctx.lineTo(8, 0); ctx.stroke();
  if (hampa) { // retakan bercahaya di jubah
    ctx.strokeStyle = 'rgba(200,150,255,' + (0.6 + 0.3 * Math.sin(t * 7)) + ')'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-34, -40); ctx.lineTo(-24, -24); ctx.lineTo(-32, -8); ctx.moveTo(26, -44); ctx.lineTo(20, -28); ctx.lineTo(30, -12); ctx.stroke();
  }
  ctx.fillStyle = '#e2d2bc'; ctx.beginPath(); ctx.arc(0, -70, 24, 0, TAU); ctx.fill(); // wajah
  ctx.strokeStyle = 'rgba(120,90,70,0.5)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-14, -84); ctx.lineTo(-6, -84); ctx.moveTo(6, -84); ctx.lineTo(14, -84); ctx.stroke(); // kerut
  if (hampa) { ctx.fillStyle = 'rgba(201,168,255,0.35)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 9, -73, 7, 0, TAU); ctx.fill(); } } // mata berpendar
  wajahEks(eks, 0, -72, 24, { alis: '#e8e4ec', mata: hampa ? '#a070f0' : undefined });
  ctx.fillStyle = '#eeeaf2'; ctx.beginPath(); ctx.moveTo(-18, -62); ctx.quadraticCurveTo(0, -20, 18, -62); ctx.quadraticCurveTo(0, -52, -18, -62); ctx.fill(); // janggut menutupi mulut
  ctx.fillStyle = jubah; ctx.beginPath(); ctx.moveTo(-30, -62); ctx.quadraticCurveTo(-32, -104, 0, -108); ctx.quadraticCurveTo(32, -104, 30, -62); ctx.lineTo(24, -66); ctx.quadraticCurveTo(22, -94, 0, -94); ctx.quadraticCurveTo(-22, -94, -24, -66); ctx.closePath(); ctx.fill(); // tudung
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(44, 0); ctx.lineTo(50, -110); ctx.stroke(); // tongkat
  ctx.strokeStyle = '#d8c070'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(50, -118, 10, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke();
  gambarBintang(53, -118, 4.5, '#ffe28c');
  const gelap = L && L.arka && L.arka.tanda === 'gelap', w = gelap ? '#a060ff' : '#b8b4c4'; // Tanda Penjuru tua di punggung tangan
  ctx.fillStyle = '#e2d2bc'; ctx.beginPath(); ctx.arc(38, -24, 8, 0, TAU); ctx.fill();
  bintangPenjuru(38, -24, 6 + Math.sin(t * 5), t * 0.5, w, 1);
}
function potretCermin(eks, t) {
  const ctx = kanvasPotret || ctxUtama();
  ctx.fillStyle = '#8a82a8'; ctx.beginPath(); ctx.ellipse(0, -52, 36, 50, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#3d3556'; ctx.lineWidth = 3; ctx.stroke();
  for (const [dx, h, a, w] of [[-20, 16, -0.5, '#a28ff2'], [0, 22, 0, '#6fdcf5'], [20, 16, 0.5, '#ef94e0']]) {
    ctx.save(); ctx.translate(dx, -98); ctx.rotate(a); ctx.fillStyle = w;
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-5, -h + 5); ctx.lineTo(0, -h); ctx.lineTo(5, -h + 5); ctx.lineTo(5, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -52, 28, 41, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = '#3a3550'; ctx.fillRect(-30, -95, 60, 86);
  ctx.strokeStyle = 'rgba(190,185,215,0.35)'; ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) { const a = t * 1.1 + i * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * 6, -52 + Math.sin(a) * 10, 12 + i * 7, a, a + 2.2); ctx.stroke(); }
  ctx.fillStyle = 'rgba(22,19,31,' + (0.18 + 0.3 * Math.max(0, Math.sin(t * 1.7))) + ')'; // bayang sosok berjubah, samar & timbul-tenggelam
  ctx.beginPath(); ctx.moveTo(0, -84); ctx.quadraticCurveTo(-14, -80, -13, -64); ctx.lineTo(-20, -14); ctx.lineTo(20, -14); ctx.lineTo(13, -64); ctx.quadraticCurveTo(14, -80, 0, -84); ctx.fill();
  ctx.fillStyle = '#c9a8ff';
  for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 5, -68, 2.6, 1.6, sx * 0.25, 0, TAU); ctx.fill(); }
  ctx.restore();
}
