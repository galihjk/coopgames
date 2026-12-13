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
  raja: { nama: 'Raja Goblin', warna: '#b8323f', blip: 330, sisi: 'kanan', gambar: potretRaja, jenis: 'rajaGoblin' },
  tirta: { nama: 'Tirta', warna: '#3f8a6a', blip: 150, sisi: 'kanan', gambar: potretTirta, jenis: 'tirta' },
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
  G.cerita = { baris, i: 0, n: 0, jedaT: 0, t: 0, latar, musik, lalu, modeLama: G.mode, tombol: [], fokusLama: G.fokus,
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
function entitasPembicara(siapa) {
  if (!L) return null;
  if (siapa === 'lendi') return L.lendi || null;
  const j = TOKOH[siapa] && TOKOH[siapa].jenis;
  if (!j) return null;
  return musuh.find(e => e.hidup && e.jenis === j) || [L.bosMurni, L.bosTidur].find(o => o && o.jenis === j) || null;
}
function posPembicara(c) {
  const b = c.baris[c.i];
  if (c.latar !== 'dunia') return null;
  if (b.siapa === 'ratu') return c.proyeksi ? { x: c.proyeksi.x, y: c.proyeksi.y - 30 } : null;
  const e = entitasPembicara(b.siapa);
  return e ? { x: e.x, y: e.y - (e.r || 10) } : null;
}
function updateCerita(dt) {
  const c = G.cerita;
  if (!c) return;
  c.t += dt;
  const b = c.baris[c.i], len = b.teks.length;
  // dunia: efek tetap bergerak, kamera menuju pembicara, badannya melonjak kecil selama berbicara
  if (c.latar === 'dunia') {
    updateEfek(dt);
    const pos = posPembicara(c);
    G.fokus = pos ? { x: pos.x, y: pos.y } : c.fokusLama;
    aturKamera(false, dt);
    const e = entitasPembicara(b.siapa);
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
  c.i++; c.n = 0; c.jedaT = 0;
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
  if (c.latar === 'hikayat') gambarLatarHikayat();
  else if (c.latar === 'peta') gambarLatarPeta();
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
    const lh2 = fs * 1.45, yA = y0 + hr / 2 - (jumlah - 1) * lh2 / 2;
    ctx.fillStyle = c.latar === 'hikayat' ? '#4a3626' : '#fff8e0';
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
  const gr = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, Math.max(W, H) * 0.7);
  gr.addColorStop(0, '#fbefd2'); gr.addColorStop(1, '#d9bf8a');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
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
// Peta perjalanan Arunika: tugu-tugu mengelilingi Benteng Kelabu di tengah. Perjalanan berputar searah jarum jam
// dari tenggara: 3 = Selatan, 5 = Barat, 7 = Utara, 9 = Timur (tugu Penjaga Agung, lebih besar), 10 = tengah.
// Sudut layar (0 = timur, 90° = selatan karena y ke bawah); null = pusat.
const PETA_SUDUT = [30, 58, 90, 135, 180, 225, 270, 315, 360, null];
const PETA_PENJURU = { 2: 'Selatan', 4: 'Barat', 6: 'Utara', 8: 'Timur' }; // indeks level → penjuru
function gambarLatarPeta() {
  gambarLatarHikayat(true);
  const menyala = G.levelIdx, n = 10, wkt = performance.now() / 1000;
  // potret pembicara menempati pojok kiri bawah (dan kanan atas bila ada pemain terbalik): peta menghindarinya
  const balik = adaBalik(), cx = balik ? W / 2 : W * 0.58, cy = balik ? H / 2 : H * 0.36;
  const rx = Math.min(balik ? W * 0.27 : W * 0.3, 360), ry = balik ? H * 0.13 : H * 0.24;
  const titik = PETA_SUDUT.map(a => a === null ? { x: cx, y: cy } : { x: cx + Math.cos(a * Math.PI / 180) * rx, y: cy + Math.sin(a * Math.PI / 180) * ry });
  // mawar angin besar di pusat + huruf penjuru di luar lingkaran
  ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx); ctx.globalAlpha = 0.1; ctx.fillStyle = '#7a5a2a';
  for (let k = 0; k < 4; k++) {
    ctx.rotate(Math.PI / 2); const r = rx * 1.12;
    ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.09, -r * 0.09); ctx.lineTo(0, 0); ctx.lineTo(-r * 0.09, -r * 0.09); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#7a5a2a'; ctx.lineWidth = 3 * rx / ry; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.stroke();
  ctx.restore(); ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // jalur perjalanan: garis putus-putus melengkung sedikit ke luar; bagian yang sudah dilalui berwarna emas
  for (let i = 1; i < n; i++) {
    const a = titik[i - 1], b = titik[i], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const ke = i < n - 1 ? 1.12 : 0.6, kx = cx + (mx - cx) * ke, ky = cy + (my - cy) * ke;
    ctx.strokeStyle = i <= menyala ? 'rgba(232,170,40,0.9)' : 'rgba(122,90,42,0.5)'; ctx.lineWidth = i <= menyala ? 4 : 3;
    ctx.setLineDash([8, 7]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(kx, ky, b.x, b.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  // Benteng Kelabu: gumpalan kabut di pusat
  for (let k = 0; k < 6; k++) {
    const s = k * TAU / 6 + wkt * 0.3;
    ctx.fillStyle = 'rgba(120,120,135,0.28)'; ctx.beginPath(); ctx.arc(cx + Math.cos(s) * 16, cy + Math.sin(s) * 8, 15, 0, TAU); ctx.fill();
  }
  titik.forEach((p, i) => {
    const besar = PETA_PENJURU[i] ? 1.35 : i === n - 1 ? 1.25 : 1, h = 13 * besar, w = 6 * besar;
    if (i < menyala) {
      ctx.fillStyle = 'rgba(255,214,90,0.35)'; ctx.beginPath(); ctx.arc(p.x, p.y, 17 * besar + Math.sin(wkt * 3 + i) * 2, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f2b632';
    } else ctx.fillStyle = i === n - 1 ? '#8a8a96' : i === menyala ? '#fff8e0' : '#a89a80';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - h); ctx.lineTo(p.x + w, p.y + 9); ctx.lineTo(p.x - w, p.y + 9); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6a4f2a'; ctx.lineWidth = 1.5; ctx.stroke();
    if (i === menyala) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * Math.sin(wkt * 5)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, 19 * besar, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#5a4630'; ctx.font = (i === menyala ? 'bold ' : '') + '11px system-ui, sans-serif';
    let y = p.y + 21;
    if (LEVEL[i]) { ctx.fillText(LEVEL[i].nama, p.x, y); y += 12; } // wilayah yang belum ada: tanpa nama
    if (PETA_PENJURU[i]) { ctx.font = 'italic 10px Georgia, serif'; ctx.fillStyle = '#8a6a3a'; ctx.fillText('Penjaga ' + PETA_PENJURU[i], p.x, y); }
  });
  // pengisi Gerbang: pojok kiri atas peta
  const gw = 120, gx = 14, gy = cy - ry - 4;
  ctx.textAlign = 'left'; ctx.fillStyle = '#4a3626'; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('Gerbang ' + menyala + '/' + n, gx, gy - 12);
  ctx.fillStyle = 'rgba(90,70,40,0.25)'; kotakBulat(gx, gy, gw, 12, 6); ctx.fill();
  ctx.fillStyle = '#b48cff'; kotakBulat(gx, gy, Math.max(12, gw * menyala / n), 12, 6); ctx.fill();
  // mawar angin kecil penunjuk arah (U/T/S/B), di kanan pengisi Gerbang
  const mx = gx + gw + 34, my = gy + 2, mr = 15;
  ctx.fillStyle = '#7a5a2a'; ctx.textAlign = 'center'; ctx.font = 'bold 9px Georgia, serif';
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2 - Math.PI / 2, ux = Math.cos(a), uy = Math.sin(a);
    ctx.globalAlpha = k === 0 ? 0.9 : 0.55;
    ctx.beginPath(); ctx.moveTo(mx + ux * mr, my + uy * mr); ctx.lineTo(mx - uy * 3.5, my + ux * 3.5); ctx.lineTo(mx + uy * 3.5, my - ux * 3.5); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1; ctx.fillText('UTSB'[k], mx + ux * (mr + 7), my + uy * (mr + 7));
  }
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
    ctx.beginPath(); ctx.moveTo(x - sx * s * 1.1, ay + naik + dIn); ctx.lineTo(x + sx * s * 1.1, ay + naik - dIn * 0.2); ctx.stroke();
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
  wajahEks(eks, 0, -62, 26, { mata: dirasuki ? '#8a7fd8' : '#4a3a20', pipi: false, alis: '#5a5248' });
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
