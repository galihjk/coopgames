'use strict';
// =====================================================================
// gambar.js — menggambar dunia (kamera bersama) dan semua entitas.
// Tokoh baru: tambah fungsi di GAMBAR_PERAN / GAMBAR_MUSUH.
// =====================================================================

const cam = { x: 0, y: 0, z: 1 };

function gambarDunia() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = L ? ((L.def.gaya && L.def.gaya.hutan) || GAYA_BAKU.hutan) : GAYA_BAKU.hutan;
  ctx.fillRect(0, 0, W, H);
  if (!L) return;
  const gx = G.goyang > 0 ? rnd(-1, 1) * G.goyang * 14 : 0, gy = G.goyang > 0 ? rnd(-1, 1) * G.goyang * 14 : 0;
  const z = cam.z;
  ctx.setTransform(DPR * z, 0, 0, DPR * z, DPR * (W / 2 - cam.x * z + gx), DPR * (H / 2 - cam.y * z + gy));
  ctx.drawImage(L.kanvas, 0, 0);
  gambarPudar(); // zona yang belum beres tampil kelabu (tugu.js)
  gambarPudarHampa(); // Lv11: arena memudar saat Arka membuka Hampa (perbatasan.js)
  const wkt = performance.now() / 1000;

  gambarKilauAir(wkt);
  gambarPasang(wkt); // air pasang di pasir basah (rintangan.js)
  gambarGerbang(wkt);
  gambarGua(wkt); // pelat, pintu kristal, kilau kristal, celah catatan (gua.js)
  gambarBenteng(wkt); // duri jebakan, peta di meja sel, tuas arena (benteng.js)
  gambarGurun(wkt); // pasir isap berputar (gurun.js)
  gambarRawa(wkt); // gelembung lumpur (rawa.js)
  gambarGelap(wkt); // rawa gelap: hanya menutupi tanah, telegraf & tokoh tetap terang (rawa.js)
  gambarKunang(wkt); // kunang-kunang & kristal di pondok (rawa.js)
  gambarKabut(wkt);
  gambarLingkaranTugu(wkt);
  gambarPetunjukJalan(wkt);
  gambarBuah(wkt); gambarSarangTidur(wkt); // rintangan.js
  for (const z2 of bahaya) gambarBahaya(z2);
  for (const h of barang) gambarHati(h, wkt);
  for (const f of efek) if (EFEK_BAWAH.has(f.jenis)) gambarEfek(f);

  // bayangan, lalu badan diurut dari atas ke bawah
  const semua = [];
  const timTampil = G.mode === 'transisi' ? [] : tim; // saat transisi tokoh digambar terbang (ui.js)
  for (const p of timTampil) semua.push(p);
  for (const e of musuh) if (e.hidup) semua.push(e);
  for (const o of [L.bosTidur, L.bosMurni, L.bosRuntuh, L.lendi]) if (o) semua.push(o); // boneka bos, reruntuhan Goblinator & Lendi (sinema.js)
  const tugu = L.tugu ? { tugu: true, x: L.tugu.x, y: L.tugu.y + 4, r: 0 } : null;
  for (const o of semua) {
    ctx.fillStyle = 'rgba(30,60,20,0.25)';
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.r * 0.8, o.r * 0.95, o.r * 0.38, 0, 0, TAU); ctx.fill();
  }
  for (const p of timTampil) gambarCincinPemain(p, wkt);
  if (tugu) semua.push(tugu);
  semua.sort((a, b) => a.y - b.y);
  for (const o of semua) {
    if (o.tugu) gambarTugu(wkt);
    else if (o.slot != null) gambarPemain(o, wkt);
    else if (o.lendi) gambarLendiDunia(o, wkt);
    else if (o.boneka) { gambarBonekaBawah(o); gambarMusuh(o.gemetar ? { ...o, x: o.x + Math.sin(wkt * 60) * 2 * o.gemetar } : o, wkt); gambarBonekaAtas(o, wkt); }
    else gambarMusuh(o, wkt);
    if (o.hidup && o.nomorTester != null) gambarLabelTester(o);
  }
  for (const b of peluru) gambarPeluru(b);
  for (const f of efek) if (!EFEK_BAWAH.has(f.jenis)) gambarEfek(f);
  // bola meteor digambar DI ATAS tokoh, supaya tidak tertutup badan musuh tepat sebelum membentur
  for (const f of efek) if (f.jenis === 'meteor') gambarBolaMeteor(f);
  gambarAngin(wkt);
  gambarBadai(wkt); // badai pasir & petak teduh (gurun.js)
  gambarSalju(wkt); // sketsa di meja & salju turun / Badai Salju (salju.js)
  gambarAwan(wkt); // arus angin, tiang penangkal, Mata Badai, awan melintas (awan.js)
  gambarKelabu(wkt); // pusaran Kabut, segel, titik penjuru, tangga & portal, Arka (kelabu.js)
  gambarPerbatasan(wkt); // jembatan energi, portal, alat & retakan Hampa, Penjaga, gelembung kata (perbatasan.js)
  gambarSinemaDunia(wkt); // efek rangkaian tugu
  if (G.mode === 'cerita' && G.cerita) gambarProyeksiRatu(G.cerita, wkt);
  for (const q of partikel) {
    const a = 1 - q.t / q.tMax;
    ctx.globalAlpha = Math.min(1, a * 1.5);
    ctx.fillStyle = q.warna;
    if (q.jenis === 'kotak') {
      ctx.save(); ctx.translate(q.x, q.y); ctx.rotate((q.putar || 0) + q.t * 8);
      ctx.fillRect(-q.uk / 2, -q.uk / 4, q.uk, q.uk / 2); ctx.restore();
    } else if (q.jenis === 'kelopak') { // kelopak bunga: lonjong bertepi, bergoyang ke kiri-kanan
      ctx.save(); ctx.translate(q.x + Math.sin(q.t * 5 + q.putar) * 5, q.y); ctx.rotate(q.putar + Math.sin(q.t * 4) * 0.9);
      ctx.beginPath(); ctx.ellipse(0, 0, q.uk, q.uk * 0.55, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(190,60,110,0.7)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-q.uk * 0.3, -q.uk * 0.1, q.uk * 0.35, q.uk * 0.18, 0, 0, TAU); ctx.fill();
      ctx.restore();
    } else { ctx.beginPath(); ctx.arc(q.x, q.y, q.uk * (0.5 + a * 0.5), 0, TAU); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  for (const e of musuh) if (e.hidup && e.muncul <= 0) gambarNyawaMusuh(e);
  for (const p of timTampil) gambarNyawaPemain(p);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const t of teksApung) {
    ctx.globalAlpha = 1 - Math.max(0, t.t - 0.5) / 0.3;
    if (!t.perisai) { teksTepi(t.isi, t.x, t.y, t.warna, 'rgba(40,40,40,0.8)', 3); continue; }
    // angka + ikon perisai di kanannya (isi kosong = ikon saja, sedikit lebih besar)
    if (!t.isi) { gambarIkonPerisai(t.x, t.y, 9); continue; }
    const w = ctx.measureText(t.isi).width, ik = 7;
    teksTepi(t.isi, t.x - ik, t.y, t.warna, 'rgba(40,40,40,0.8)', 3);
    gambarIkonPerisai(t.x + w / 2 + 4, t.y, ik);
  }
  ctx.globalAlpha = 1;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  gambarPenunjukMusuh(wkt);
}

// Panah kecil di tepi layar menunjuk musuh zona aktif yang berada di luar layar (masukan pemilik 19-12-2026).
function gambarPenunjukMusuh(wkt) {
  if (G.mode !== 'main' || L.zonaAktif < 0) return;
  const z = cam.z, mx = 66, my = 30, cx = W / 2, cy = H / 2; // di dalam kolom HUD termometer kiri/kanan
  let n = 0;
  for (const e of musuh) {
    if (!e.hidup || e.muncul > 0 || n >= 8) continue;
    const sx = cx + (e.x - cam.x) * z, sy = cy + (e.y - cam.y) * z;
    if (sx > -4 && sx < W + 4 && sy > -4 && sy < H + 4) continue;
    const a = Math.atan2(sy - cy, sx - cx), k = Math.min((cx - mx) / Math.abs(Math.cos(a) || 1e-6), (cy - my) / Math.abs(Math.sin(a) || 1e-6));
    const x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k, s = e.d.bos ? 1.4 : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    ctx.globalAlpha = 0.75 + 0.25 * Math.sin(wkt * 6 + n);
    ctx.fillStyle = '#ff6a4a'; ctx.strokeStyle = 'rgba(60,20,10,0.85)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-7, -8); ctx.lineTo(-3, 0); ctx.lineTo(-7, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1; n++;
  }
}

// Efek yang digambar di tanah (di bawah badan).
const EFEK_BAWAH = new Set(['aura', 'meteor', 'kawah', 'puyuh', 'taman', 'denyutTaman', 'perangkap', 'gelombangPerangkap']);

// Ikon perisai kecil (dipakai di angka kerusakan yang tertahan). s = setengah lebar.
function gambarIkonPerisai(x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.quadraticCurveTo(x, y - s * 1.35, x + s, y - s);
  ctx.quadraticCurveTo(x + s, y + s * 0.5, x, y + s * 1.3);
  ctx.quadraticCurveTo(x - s, y + s * 0.5, x - s, y - s);
  ctx.closePath();
  ctx.fillStyle = '#6f9ad6'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(30,40,70,0.9)'; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; // kilau di sisi kiri
  ctx.beginPath(); ctx.moveTo(x - s * 0.6, y - s * 0.7); ctx.lineTo(x - s * 0.1, y - s * 0.85);
  ctx.lineTo(x - s * 0.1, y + s * 0.6); ctx.quadraticCurveTo(x - s * 0.6, y + s * 0.2, x - s * 0.6, y - s * 0.7); ctx.fill();
}

// ---------- latar ----------
function gambarKilauAir(wkt) {
  if (L.awan || L.perbatasan) return; // lautan awan / ruang hampa tidak berkilau air
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    if (L.peta[y][x] !== '~') continue;
    const f = Math.sin(wkt * 2 + x * 1.7 + y * 2.3);
    if (f > 0.6) ctx.fillRect(x * T + 8 + Math.sin(wkt + x) * 6, y * T + 14, 10, 2);
  }
}
function gambarGerbang(wkt) {
  const gua = L.def.gaya && L.def.gaya.gua, gurun = L.def.gaya && L.def.gaya.gurun;
  for (const c in L.gerbang) {
    if (!gerbangTutup(c)) continue;
    for (const g of L.gerbang[c]) {
      const x = g.x * T, y = g.y * T;
      if (gurun) { // gurun: tumpukan balok batu pasir
        ctx.fillStyle = 'rgba(90,60,20,0.25)'; ctx.beginPath(); ctx.ellipse(x + 16, y + 28, 15, 5, 0, 0, TAU); ctx.fill();
        for (const [bx, by, bw, w] of [[3, 17, 26, '#c9a160'], [6, 7, 20, '#d9b676'], [10, -1, 12, '#e6c88c']]) {
          ctx.fillStyle = w; ctx.fillRect(x + bx, y + by, bw, 10);
          ctx.strokeStyle = 'rgba(120,85,40,0.5)'; ctx.lineWidth = 1.2; ctx.strokeRect(x + bx, y + by, bw, 10);
        }
        continue;
      }
      if (gua) { // gua: tumpukan batu dengan kristal kecil
        ctx.fillStyle = '#5d5578'; ctx.beginPath(); ctx.arc(x + 16, y + 19, 16, 0, TAU); ctx.fill();
        ctx.fillStyle = '#756c94'; ctx.beginPath(); ctx.arc(x + 10, y + 12, 9, 0, TAU); ctx.arc(x + 23, y + 15, 8, 0, TAU); ctx.fill();
        ctx.fillStyle = '#7fe3ff'; ctx.beginPath(); ctx.moveTo(x + 13, y + 22); ctx.lineTo(x + 16, y + 6); ctx.lineTo(x + 19, y + 22); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ef94e0'; ctx.beginPath(); ctx.moveTo(x + 21, y + 26); ctx.lineTo(x + 25, y + 15); ctx.lineTo(x + 27, y + 26); ctx.closePath(); ctx.fill();
        continue;
      }
      ctx.fillStyle = '#3d7a33';
      ctx.beginPath(); ctx.arc(x + 16, y + 18, 17, 0, TAU); ctx.fill();
      ctx.fillStyle = '#58a046';
      ctx.beginPath(); ctx.arc(x + 10, y + 12, 9, 0, TAU); ctx.arc(x + 22, y + 14, 8, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#2b5a25'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 4 + i * 8, y + 28); ctx.lineTo(x + 8 + i * 8, y + 20); ctx.stroke(); }
      ctx.fillStyle = '#ff8fb8';
      ctx.beginPath(); ctx.arc(x + 8, y + 20, 3, 0, TAU); ctx.arc(x + 24, y + 9, 3, 0, TAU); ctx.fill();
    }
  }
}
// Panah memantul di gerbang yang baru terbuka: "lewat sini". Satu panah per kelompok petak gerbang (Lv9: gerbang yang
// sama di dua jembatan), arahnya dari `panahGerbang`.
function gambarPetunjukJalan(wkt) {
  if (L.zonaAktif >= 0) return;
  const k = L.zona.findIndex(z => z.status !== 'beres');
  if (k <= 0) return;
  const g = L.gerbang[String(k)], z = L.zona[k];
  if (!g || tim.some(p => !p.tumbang && didalamZona(p, z))) return;
  const b = Math.sin(wkt * 6) * 6;
  for (const { x, y, a } of panahGerbang(k)) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); // bentuk panah aslinya menghadap ke atas
    ctx.fillStyle = 'rgba(255,240,120,0.95)'; ctx.strokeStyle = 'rgba(90,70,0,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -18 + b); ctx.lineTo(16, 2 + b); ctx.lineTo(6, 2 + b); ctx.lineTo(6, 18 + b);
    ctx.lineTo(-6, 18 + b); ctx.lineTo(-6, 2 + b); ctx.lineTo(-16, 2 + b); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
}
// Posisi & arah panah gerbang k (dihitung sekali per level, disimpan di L.panahJalan). Arah = sisi gerbang yang tersambung
// ke zona k TANPA melewati gerbang itu (BFS 4 arah dari petak zona k di peta dasar; gerbang, pintu, kabut arena dan pasir
// pasang dianggap terbuka supaya hasilnya tidak bergantung keadaan). Dulu arah = sumbu dominan gerbang → pusat zona: salah
// di peta berkelok (Lv6/Lv7 panah menyamping padahal jalannya ke utara) dan satu panah di tengah dua jembatan (Lv9).
function panahGerbang(k) {
  const simpan = L.panahJalan || (L.panahJalan = {});
  if (simpan[k]) return simpan[k];
  const g = L.gerbang[String(k)], z = L.zona[k], kunci = (x, y) => x + ',' + y;
  const diGerbang = new Set(g.map(q => kunci(q.x, q.y)));
  const berubah = c => c === 'p' || c === 'g' || c === 'K' || (c >= '1' && c <= '9');
  const jalan = (x, y) => { const c = petak(x, y); return c !== '#' && !diGerbang.has(kunci(x, y)) && (berubah(c) || !padat(x, y)); };
  const jarak = new Map(), antri = [];
  for (let y = z.y; y < z.y + z.h; y++) for (let x = z.x; x < z.x + z.w; x++) if (jalan(x, y)) { jarak.set(kunci(x, y), 0); antri.push([x, y]); }
  const ARAH = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (let i = 0; i < antri.length; i++) {
    const [x, y] = antri[i], d = jarak.get(kunci(x, y)) + 1;
    for (const [dx, dy] of ARAH) { const nx = x + dx, ny = y + dy; if (!jarak.has(kunci(nx, ny)) && jalan(nx, ny)) { jarak.set(kunci(nx, ny), d); antri.push([nx, ny]); } }
  }
  // kelompok petak gerbang yang bersambung
  const sisa = new Set(diGerbang), hasil = [];
  for (const q of g) {
    if (!sisa.has(kunci(q.x, q.y))) continue;
    const kel = [q]; sisa.delete(kunci(q.x, q.y));
    for (let i = 0; i < kel.length; i++) for (const [dx, dy] of ARAH) {
      const kk = kunci(kel[i].x + dx, kel[i].y + dy);
      if (sisa.has(kk)) { sisa.delete(kk); kel.push({ x: kel[i].x + dx, y: kel[i].y + dy }); }
    }
    const x = kel.reduce((s, p) => s + p.x, 0) / kel.length * T + T / 2, y = kel.reduce((s, p) => s + p.y, 0) / kel.length * T + T / 2;
    let a = null, terbaik = Infinity;
    ARAH.forEach(([dx, dy], i) => {
      for (const p of kel) { const d = jarak.get(kunci(p.x + dx, p.y + dy)); if (d !== undefined && d < terbaik) { terbaik = d; a = i * Math.PI / 2; } }
    });
    if (a === null) { // cadangan: sumbu dominan menuju pusat zona
      const dx = (z.x + z.w / 2) * T - x, dy = (z.y + z.h / 2) * T - y;
      a = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : Math.PI) : (dy > 0 ? Math.PI / 2 : -Math.PI / 2);
    }
    hasil.push({ x, y, a });
  }
  return (simpan[k] = hasil);
}

// ---------- telegraf ----------
function gambarBahaya(z) {
  const f = clamp(z.t / z.tMax, 0, 1);
  if (z.garis) { // jalur lurus (ombak): mengisi dari pangkal ke ujung
    const g = z.garis, a = Math.atan2(g.by - g.ay, g.bx - g.ax), l = Math.hypot(g.bx - g.ax, g.by - g.ay), w = g.lebar;
    ctx.save(); ctx.translate(g.ax, g.ay); ctx.rotate(a);
    ctx.beginPath(); ctx.rect(0, -w / 2, l, w); ctx.clip();
    ctx.fillStyle = 'rgba(255,70,60,0.16)'; ctx.fillRect(0, -w / 2, l, w);
    ctx.fillStyle = 'rgba(255,70,60,' + (0.2 + f * 0.25) + ')'; ctx.fillRect(0, -w / 2, l * f, w);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
    ctx.strokeRect(0, -w / 2, l, w); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; // panah arah ombak
    if (!z.jebakan) for (let x = 40; x < l; x += 70) { ctx.beginPath(); ctx.moveTo(x + 10, 0); ctx.lineTo(x - 6, -9); ctx.lineTo(x - 6, 9); ctx.closePath(); ctx.fill(); }
    if (z.longsor) { // bola-bola salju bergetar di pangkal lajur (tepi utara)
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#9ab8d2'; ctx.lineWidth = 1;
      for (const dy of [-12, 0, 12]) { ctx.beginPath(); ctx.arc(8 + Math.sin(z.t * 40 + dy) * 1.5, dy, 7 + f * 3, 0, TAU); ctx.fill(); ctx.stroke(); }
    }
    ctx.restore();
    return;
  }
  if (z.meteorArka) gambarMeteorArka(z); // meteor Arka jatuh ke telegrafnya (perbatasan.js)
  ctx.fillStyle = 'rgba(255,70,60,0.16)';
  ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,70,60,' + (0.2 + f * 0.25) + ')';
  ctx.beginPath(); ctx.arc(z.x, z.y, z.r * f, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke();
  ctx.setLineDash([]);
  if (z.air) { // semburan air akan naik: gelembung di dalam lingkaran
    ctx.fillStyle = 'rgba(200,240,255,0.8)';
    for (let i = 0; i < 5; i++) { const s = i * 1.3 + z.t * 4, rr = z.r * 0.55 * ((i * 37) % 10) / 10; ctx.beginPath(); ctx.arc(z.x + Math.cos(s) * rr, z.y + Math.sin(s) * rr * 0.6 - f * 6, 2 + f * 2, 0, TAU); ctx.fill(); }
  }
  if (z.panas) { // sengatan panas Senja: nyala jingga naik dari pasir
    for (let i = 0; i < 4; i++) {
      const s = i * 1.57 + z.t * 2, rr = z.r * 0.5;
      gambarLidahApi(z.x + Math.cos(s) * rr, z.y + Math.sin(s) * rr * 0.6, 3 + f * 5, false);
    }
  }
  if (z.akar) { // akar hidup: ujung akar mulai mencuat dari tanah, menjulang saat telegraf penuh
    ctx.strokeStyle = '#5a3d22'; ctx.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const s = i * 1.26 + 0.4, rr = z.r * (0.35 + (i % 2) * 0.3), x = z.x + Math.cos(s) * rr, y = z.y + Math.sin(s) * rr * 0.6;
      const h = 3 + f * f * 16;
      ctx.lineWidth = 4 - f; ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.quadraticCurveTo(x + 4, y - h * 0.5, x - 2, y - h); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  }
  if (z.serpih) { // serpihan cermin jatuh dari langit-langit gua
    const h = (1 - f) * 200;
    ctx.save(); ctx.translate(z.x, z.y - h); ctx.rotate(z.t * 5);
    ctx.fillStyle = 'rgba(200,190,230,0.9)'; ctx.strokeStyle = '#5a5272'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(7, 2); ctx.lineTo(-2, 9); ctx.lineTo(-7, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  if (z.bom) { // bom / roket goblin jatuh di lingkaran
    const h = (1 - f) * 220;
    ctx.save(); ctx.translate(z.x, z.y - h);
    if (z.roket) { ctx.fillStyle = '#b8323f'; ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(-6, 2); ctx.lineTo(-6, -12); ctx.lineTo(6, -12); ctx.lineTo(6, 2); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffd24a'; ctx.fillRect(-6, -6, 12, 3); gambarLidahApi(0, -16, 5, false); }
    else { ctx.rotate(z.t * 6); ctx.fillStyle = '#2f3138'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill(); if (Math.sin(z.t * 40) > 0) gambarBintang(5, -8, 3, '#ffcf3a'); }
    ctx.restore();
  }
  if (z.petir) gambarAwanPetir(z, f); // awan petir kecil di atas lingkaran (awan.js)
  if (z.uap) { // cincin uap panas di sekeliling Goblinator
    for (let i = 0; i < 8; i++) { const s = i * TAU / 8 + z.t, rr = z.r * (0.45 + 0.4 * f); ctx.fillStyle = 'rgba(245,245,250,' + (0.25 + f * 0.35) + ')'; ctx.beginPath(); ctx.arc(z.x + Math.cos(s) * rr, z.y + Math.sin(s) * rr * 0.7, 6 + f * 6, 0, TAU); ctx.fill(); }
  }
  if (z.es) { // bongkah es jatuh dari tebing (Himawan)
    const h = (1 - f) * 220;
    ctx.save(); ctx.translate(z.x, z.y - h); ctx.rotate(z.t * 3);
    ctx.fillStyle = '#bfe6f8'; ctx.strokeStyle = '#4f9cc4'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(11, -4); ctx.lineTo(8, 10); ctx.lineTo(-7, 11); ctx.lineTo(-12, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(11, -4); ctx.lineTo(2, -3); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  if (z.batu) {
    // batu jatuh dari langit
    const h = (1 - f) * 220;
    ctx.fillStyle = '#8d8172';
    ctx.beginPath(); ctx.arc(z.x, z.y - h, 10 + f * 4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6b8f3c';
    ctx.beginPath(); ctx.arc(z.x - 3, z.y - h - 4, 5, 0, TAU); ctx.fill();
  }
}

function gambarHati(h, wkt) {
  if (h.t > 11 && Math.floor(h.t * 8) % 2) return;
  const y = h.y - 6 + Math.sin(wkt * 4 + h.x) * 3;
  gambarBentukHati(h.x, y, 8, '#ff5a7a');
}
function gambarBintang(x, y, r, warna) {
  ctx.fillStyle = warna;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,80,0,0.6)'; ctx.lineWidth = 1; ctx.stroke();
}
function gambarBentukHati(x, y, s, warna) {
  ctx.fillStyle = warna;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.4, y - s * 0.1, x - s * 0.6, y - s * 1.1, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.4, y - s * 0.1, x, y + s * 0.9);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath(); ctx.arc(x - s * 0.45, y - s * 0.3, s * 0.2, 0, TAU); ctx.fill();
}

// ---------- pemain ----------
function gambarCincinPemain(p, wkt) {
  const w = WARNA_SLOT[p.slot];
  ctx.strokeStyle = w; ctx.lineWidth = 3;
  ctx.globalAlpha = p.tumbang ? 0.5 : 0.9;
  ctx.beginPath(); ctx.ellipse(p.x, p.y + p.r * 0.7, p.r + 3, (p.r + 3) * 0.42, 0, 0, TAU); ctx.stroke();
  ctx.globalAlpha = 1;
  if (p.tumbang) return;
  const teduh = p.fitur.has('auraTeduh');
  // Aura pulih Penyembuh saat diam. Pemilik 21-12-2026: tepi tebal mengganggu, jadi isian lembut yang memudar ke tepi,
  // tepi tipis, dan daun kecil di tepi sebagai penanda luas (Lv0 lebih samar & sedikit daun, Tudung Bunga ke atas lebih jelas).
  // Saat aura bekerja, efek 'aura' (denyut) yang menandainya.
  if (p.peranId === 'penyembuh' && !p.bergerak && (teduh || !(p.status?.stun > 0))) {
    const r = p.ps.jarak, def = p.lv.defensif > 0, w0 = teduh ? '26,140,120' : '110,205,130';
    const g = ctx.createRadialGradient(p.x, p.y, r * 0.5, p.x, p.y, r);
    g.addColorStop(0, 'rgba(' + w0 + ',0)'); g.addColorStop(0.88, 'rgba(' + w0 + ',' + (def ? 0.2 : 0.1) + ')'); g.addColorStop(1, 'rgba(' + w0 + ',0.05)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = teduh ? 'rgba(170,255,220,0.6)' : 'rgba(225,255,215,0.55)'; ctx.lineWidth = 1.3; ctx.stroke();
    const n = def ? 10 : 6;
    for (let i = 0; i < n; i++) {
      const a = i * TAU / n + wkt * 0.13;
      gambarDaun(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, def ? 4 : 3, a, teduh ? '#d0ffe1' : 'rgba(215,255,205,0.85)');
    }
  }
  // penanda arah hadap (= arah serangan)
  const a = p.hadap, r = p.r + 10;
  ctx.fillStyle = w;
  ctx.globalAlpha = p.bergerak ? 0.45 : 0.85;
  ctx.beginPath();
  ctx.moveTo(p.x + Math.cos(a) * (r + 7), p.y + Math.sin(a) * (r + 7));
  ctx.lineTo(p.x + Math.cos(a + 0.4) * r, p.y + Math.sin(a + 0.4) * r);
  ctx.lineTo(p.x + Math.cos(a - 0.4) * r, p.y + Math.sin(a - 0.4) * r);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  // tanda sasaran
  if (p.target && p.target.hidup) {
    const t = p.target, s = t.r + 6 + Math.sin(wkt * 10) * 1.5;
    ctx.strokeStyle = w; ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      const b = i * Math.PI / 2 + Math.PI / 4;
      ctx.beginPath(); ctx.arc(t.x, t.y, s, b - 0.3, b + 0.3); ctx.stroke();
    }
  }
}

function gambarPemain(p, wkt) {
  if (p.masukPortal) return; // Lv11: sudah masuk portal pulang saat dimensi runtuh (perbatasan.js)
  if (p.tumbang) {
    ctx.save(); ctx.globalAlpha = 0.75;
    ctx.translate(p.x, p.y + 4); ctx.rotate(Math.PI / 2);
    gambarPahlawan(p.peranId, 0, 0, 1, Math.PI / 2, 0, 0, { lv: p.lv, diam: false });
    ctx.restore();
    if (p.bungaT > 0) {
      const tutup = clamp(1 - p.bungaT / WAKTU_BUNGA, 0, 1);
      gambarMahkotaBunga(p.x, p.y, 13 + tutup * 4, -tutup, '#ff92c4');
    }
    gambarBenangPeri(p, wkt); // Peri Kehidupan sedang membangkitkan (warisan.js)
    // cincin progres bangkit
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 12, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#ffe04a';
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 12, -Math.PI / 2, -Math.PI / 2 + TAU * p.bangkit); ctx.stroke();
    // bintang berputar
    for (let i = 0; i < 3; i++) {
      const s = wkt * 3 + i * TAU / 3;
      ctx.fillStyle = '#ffe04a';
      ctx.beginPath(); ctx.arc(p.x + Math.cos(s) * 12, p.y - 16 + Math.sin(s) * 4, 2.5, 0, TAU); ctx.fill();
    }
    ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    teksTepi('Tolong!', p.x, p.y - 32, '#fff', 'rgba(150,40,40,0.9)', 3);
    return;
  }
  const kedip = p.kebal > 0 && p.cahayaT <= 0 && p.kilat <= 0 && !(p.tangkisT > 0) && Math.floor(wkt * 20) % 2 === 0;
  if (p.dashAngin) gambarJejakAngin(p);
  ctx.globalAlpha = p.samar ? 0.56 : kedip ? 0.55 : 1;
  const lompat = (p.bergerak ? Math.abs(Math.sin(p.jalanT)) * 2.5 : 0) + (p.poseAngkat || 0); // poseAngkat: transformasi upgrade
  const huyung = p.pusingSinema ? Math.sin(wkt * 3 + p.slot * 1.7) * 0.22 : 0; // pusing di sinema segel pecah Lv11: terhuyung
  if (huyung) { ctx.save(); ctx.translate(p.x, p.y + 8); ctx.rotate(huyung); ctx.translate(-p.x, -p.y - 8); }
  gambarPahlawan(p.peranId, p.x, p.y - lompat, 1, p.hadap, p.ayun > 0 ? p.ayun / 0.2 : 0, p.kilat > 0 ? 1 : 0, { lv: p.poseLv || p.lv, diam: !p.bergerak });
  if (huyung) ctx.restore();
  ctx.globalAlpha = 1;
  if (p.gelembung) {
    if (!p.fitur.has('selubung') || p.fitur.has('gelembung')) gambarGelembungMana(p.x, p.y - 3 - lompat, p.r + 8);
    else gambarSelubungBintang(p.x, p.y - 3 - lompat, p.r + 8, wkt);
  }
  // Zirah Emas: kubah cahaya
  if (p.cahayaT > 0) {
    const a = Math.min(1, p.cahayaT / 0.4);
    ctx.fillStyle = 'rgba(255,225,120,' + 0.22 * a + ')'; ctx.strokeStyle = 'rgba(255,215,90,' + (0.6 + 0.3 * Math.sin(wkt * 10)) * a + ')'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y - 4, p.r + 12, 0, TAU); ctx.fill(); ctx.stroke();
  }
  if (p.samar) {
    ctx.strokeStyle = '#75b98f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, p.r + 8, 9, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = wkt * 2 + i * TAU / 5;
      gambarDaun(p.x + Math.cos(a) * 21, p.y - 2 + Math.sin(a) * 11, 5, a, '#a7f2a5');
    }
  }
  if (p.perisai > 0) {
    if (p.perisaiBerkah) gambarSelubungBerkah(p.x, p.y - 3, p.r + 9, wkt);
    else {
      ctx.strokeStyle = '#ffe383'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x, p.y - 3, p.r + 9, 0, TAU); ctx.stroke();
    }
  }
  if (p.mentariT > 0) { // Restu Mentari: lingkar cahaya emas berkilau, memudar di detik terakhir
    ctx.save(); ctx.globalAlpha = Math.min(1, p.mentariT) * 0.85;
    ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(p.x, p.y - 3, p.r + 6, 0, TAU); ctx.stroke();
    for (let i = 0; i < 3; i++) { const s = wkt * 2.4 + i * TAU / 3; gambarBintang(p.x + Math.cos(s) * (p.r + 6), p.y - 3 + Math.sin(s) * (p.r + 6), 2.6, '#fff6c8'); }
    ctx.restore();
  }
  gambarPemainWarisan(p, wkt); // naga, kubah, badai hijau (warisan.js)
  const fitur = p.fitur;
  if (fitur.has('tangkis')) gambarSiapPasif(p.x - 9, p.y + 18, p.counterCd, ATURAN_REGULER.tangkis.jeda, '#dfe9ff');
  if (fitur.has('zirahEmas')) gambarSiapPasif(p.x + 9, p.y + 18, p.zirahCd, ATURAN_REGULER.zirahEmas.jeda, '#ffe27a');
  if (fitur.has('langkahAngin')) gambarSiapPasif(p.x, p.y + 18, p.anginCd, ATURAN_REGULER.langkahAngin.jeda, '#b9e27a');
  if (punyaGelembung(p)) gambarSiapPasif(p.x - 9, p.y + 18, p.gelembungT, jedaGelembung(p), fitur.has('gelembung') ? '#85f0ef' : '#d9c8ff');
  if (fitur.has('kedip')) gambarSiapPasif(p.x + 9, p.y + 18, p.kedipCd, ATURAN_REGULER.kedip.jeda, '#c2b5ff');
  gambarStatusTempur(p, wkt);
  // skill siap: bintang kecil berkelip di samping kepala
  if (p.skillCd <= 0) {
    const s = 3.5 + Math.sin(wkt * 6) * 1;
    gambarBintang(p.x + 13, p.y - 18 - lompat, s, '#ffe04a');
  }
}

function gambarDaun(x, y, r, sudut, warna) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(sudut);
  ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r, r, 0);
  ctx.quadraticCurveTo(0, r, -r, 0); ctx.closePath();
  ctx.fillStyle = warna; ctx.fill();
  ctx.strokeStyle = '#37664c'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
}

function gambarMahkotaBunga(x, y, r, putar, warna) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(putar);
  for (let i = 0; i < 6; i++) {
    const a = i * TAU / 6, d = r * 0.68;
    ctx.beginPath(); ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * 0.59, r * 0.31, a, 0, TAU);
    ctx.fillStyle = i % 2 ? '#ffd3ed' : warna; ctx.fill();
    ctx.strokeStyle = '#984c7b'; ctx.lineWidth = 1.3; ctx.stroke();
  }
  gambarBintang(0, 0, r * 0.4, '#fff596');
  ctx.restore();
}

function gambarJejakAngin(p) {
  const a = p.dashAngin, langkah = Math.hypot(p.x - a.x, p.y - a.y);
  ctx.save(); ctx.translate(p.x, p.y + 3); ctx.rotate(p.hadap); ctx.lineCap = 'round';
  for (const sisi of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(-langkah, sisi * 6);
    ctx.quadraticCurveTo(-langkah * 0.3, sisi * 20, 8, sisi * 12);
    ctx.strokeStyle = 'rgba(31,88,82,0.72)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = '#c5ffdf'; ctx.lineWidth = 3; ctx.stroke();
  }
  ctx.restore();
}

// Lingkaran milik pemain bertepi tipis (pemilik 21-12-2026: tepi tebal mengganggu); pukulan yang tertahan ditandai riak.
function gambarGelembungMana(x, y, r) {
  ctx.fillStyle = 'rgba(117,217,252,0.18)'; ctx.strokeStyle = 'rgba(67,110,172,0.55)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#aeecff'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, y, r - 4, -2.75, -1.7); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r - 4, 0.18, 0.6); ctx.stroke();
}

// Selubung Bintang (Lv1): lebih tipis & samar dari Gelembung Mana, bintang kecil berputar pelan
function gambarSelubungBintang(x, y, r, wkt) {
  ctx.fillStyle = 'rgba(196,176,255,0.1)';
  ctx.setLineDash([5, 4]); ctx.lineDashOffset = -wkt * 8;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(80,62,140,0.4)'; ctx.lineWidth = 1.4; ctx.stroke(); // tepi tipis (bintang di tepi jadi penanda)
  ctx.setLineDash([]);
  for (let i = 0; i < 4; i++) {
    const a = wkt * 0.9 + i * TAU / 4;
    gambarBintang(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.6, '#f3ecff');
  }
}

function gambarSelubungBerkah(x, y, r, wkt) {
  ctx.fillStyle = 'rgba(255,202,112,0.18)'; ctx.strokeStyle = 'rgba(118,82,63,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = wkt * 1.6 + i * TAU / 3;
    gambarBintang(x + Math.cos(a) * r, y + Math.sin(a) * r, 4, '#fff0bc');
  }
}

function gambarSiapPasif(x, y, sisa, jeda, warna) {
  ctx.fillStyle = 'rgba(22,28,41,0.8)';
  ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
  const siap = 1 - clamp(sisa / jeda, 0, 1);
  ctx.strokeStyle = warna; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 3.5, -Math.PI / 2, -Math.PI / 2 + TAU * siap); ctx.stroke();
}

function gambarStatusTempur(o, wkt) {
  if (o.status?.slow.some(s => s.t > 0)) {
    ctx.fillStyle = 'rgba(37,52,115,0.52)';
    ctx.beginPath(); ctx.ellipse(o.x, o.y + 6, o.r + 7, (o.r + 7) * 0.48, 0, 0, TAU); ctx.fill();
    for (const sisi of [-1, 1]) {
      const x = o.x + sisi * (o.r + 5), y = o.y + 5 + Math.sin(wkt * 6 + sisi) * 2;
      ctx.beginPath();
      for (const jarak of [-4, 3]) {
        ctx.moveTo(x - 5, y + jarak - 3); ctx.lineTo(x, y + jarak + 2); ctx.lineTo(x + 5, y + jarak - 3);
      }
      ctx.strokeStyle = '#27366f'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = '#9ff5ff'; ctx.lineWidth = 2.4; ctx.stroke();
    }
  }
  if (o.status?.stun > 0 || o.pusingSinema) for (let i = 0; i < 3; i++) {
    const a = i * TAU / 3 + wkt * 6, x = o.x + Math.cos(a) * Math.min(o.r + 3, 27);
    const y = o.y - o.r - 13 - (o.lompatTinggi || 0) + Math.sin(a) * 5;
    gambarBintang(x, y, 7, '#734515');
    gambarBintang(x, y, 5.6, '#ffe66f');
  }
}

// Tokoh chibi. Juga dipakai di layar pilih peran (s = skala).
// rupa = { lv: level jalur upgrade, diam } → perubahan wujud karena upgrade (RUPA dibaca GAMBAR_PERAN).
let RUPA = { lv: {}, diam: true };
const lvR = j => RUPA.lv[j] || 0;
const WARNA_BADAN_UPGRADE = { ksatria: '#a9b8cc', penyihir: '#3f3a9a' }; // zirah perak / jubah bintang
const WARNA_BADAN_LV3 = { ksatria: '#e2b64a' }; // zirah emas
const WARNA_BADAN_WARISAN = { ksatria: { AD: '#f7f0dc' } }; // Pendekar Mentari: zirah putih-emas
const mentariR = () => (RUPA.lv.warisan === 'AD' || RUPA.lv.warisan === RAHASIA) && punyaWarisan(RUPA.lv); // rupa Pendekar Mentari (dibaca GAMBAR_PERAN.ksatria)
// Palet Warisan lain untuk jubah/helm/jambul Ksatria dan topi Penyihir (hiasan lain di warisan.js).
const PALET_WARISAN = {
  ksatria: { AS: { jubah: '#2b3f8f', helm: '#d7e0ff', jambul: '#ffe44a', pelat: '#e8eeff', tepi: '#3c4f9a' },
             DS: { jubah: '#2f6d58', helm: '#cdeedd', jambul: '#4fbf9a', pelat: '#e6fff4', tepi: '#2f6d58' } },
  penyihir: { AD: { topi: '#8a1f1f' }, AS: { topi: '#1f2a6c' }, DS: { topi: '#9a96b8' }, ADS: { topi: '#d8b445' } },
};
const paletR = peran => punyaWarisan(RUPA.lv) ? PALET_WARISAN[peran]?.[RUPA.lv.warisan] : null;
function gambarPahlawan(peranId, x, y, s, hadap, ayun, putih, rupa) {
  const d = PERAN[peranId];
  RUPA = rupa || { lv: {}, diam: true };
  ctx.save();
  ctx.translate(x, y); ctx.scale(s, s);
  const kanan = Math.cos(hadap) >= 0 ? 1 : -1;
  const belakang = Math.sin(hadap) < -0.6;
  const aks = GAMBAR_PERAN[peranId] || {};
  if (belakang && aks.depan) aks.depan(hadap, ayun);        // senjata di belakang badan
  if (aks.belakang) aks.belakang(hadap, kanan);
  gambarRupaWarisan(peranId, 'belakang', hadap, kanan); // warisan.js
  // badan
  ctx.fillStyle = putih ? '#fff' : (punyaWarisan(RUPA.lv) && WARNA_BADAN_WARISAN[peranId]?.[RUPA.lv.warisan]) || (lvR('defensif') >= 3 && WARNA_BADAN_LV3[peranId]) || (lvR('defensif') >= 1 && WARNA_BADAN_UPGRADE[peranId]) || d.warna;
  ctx.beginPath(); ctx.ellipse(0, 3, 10, 9, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.2; ctx.stroke();
  if (aks.badan && !putih) aks.badan();
  // kaki
  ctx.fillStyle = '#5a4433';
  ctx.beginPath(); ctx.ellipse(-4, 11, 3.2, 2.2, 0, 0, TAU); ctx.ellipse(4, 11, 3.2, 2.2, 0, 0, TAU); ctx.fill();
  // kepala
  ctx.fillStyle = putih ? '#fff' : '#ffd9b3';
  ctx.beginPath(); ctx.arc(0, -8, 8.5, 0, TAU); ctx.fill(); ctx.stroke();
  if (!belakang) {
    const ox = Math.cos(hadap) * 2.5;
    ctx.fillStyle = '#3a2a20';
    ctx.beginPath(); ctx.arc(-3 + ox, -7.5, 1.4, 0, TAU); ctx.arc(3 + ox, -7.5, 1.4, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,120,0.45)';
    ctx.beginPath(); ctx.arc(-5 + ox, -4.5, 1.6, 0, TAU); ctx.arc(5 + ox, -4.5, 1.6, 0, TAU); ctx.fill();
  }
  if (aks.kepala) aks.kepala(hadap, kanan, belakang);
  gambarRupaWarisan(peranId, 'kepala', hadap, kanan);
  if (!belakang && aks.depan) aks.depan(hadap, ayun);
  ctx.restore();
}

// Kilau jalur Skill (pemilik 21-12-2026: upgrade skill juga mengubah rupa, seperti ofensif/defensif).
// Di ujung senjata (koordinat lokal senjata): Lv1 cahaya kecil + 1 bintang, Lv2 lebih terang + 2 bintang, Lv3 + 3 bintang berputar.
const WARNA_KILAU_SKILL = { ksatria: '120,190,255', pemanah: '255,225,120', penyihir: '205,170,255', penyembuh: '170,255,190' };
function kilauSkill(peranId, x, y) {
  const lv = lvR('skill'), w = WARNA_KILAU_SKILL[peranId];
  if (!lv || !w) return;
  const t = performance.now() / 1000, rg = 4 + lv * 2.4 + Math.sin(t * 5) * 0.8;
  const g = ctx.createRadialGradient(x, y, 0, x, y, rg);
  g.addColorStop(0, 'rgba(' + w + ',' + (0.45 + lv * 0.15) + ')'); g.addColorStop(1, 'rgba(' + w + ',0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rg, 0, TAU); ctx.fill();
  for (let i = 0; i < lv; i++) {
    const a = t * 2.2 + i * TAU / lv, r = 2.5 + lv * 1.6, uk = (1.4 + lv * 0.45) * (0.6 + 0.4 * Math.abs(Math.sin(t * 4 + i * 1.7)));
    gambarBintang(x + Math.cos(a) * r, y + Math.sin(a) * r, uk, '#ffffff');
  }
}

// Senjata: digambar searah hadap. ayun 1→0 selama animasi serang.
function senjata(hadap, ayun, panjang, fn) {
  ctx.save();
  ctx.rotate(hadap + (ayun ? (ayun - 0.5) * 1.6 : 0));
  ctx.translate(7, 2);
  fn(panjang);
  ctx.restore();
}
const GAMBAR_PERAN = {
  ksatria: {
    belakang(h, kanan) { // jubah (Zirah Emas: jubah merah tua lebih panjang)
      const pw = paletR('ksatria');
      ctx.fillStyle = mentariR() ? '#fffaf0' : pw ? pw.jubah : lvR('defensif') >= 3 ? '#b8323f' : '#2f4fa8'; // Mentari: jubah putih bertepi emas
      if (mentariR()) { ctx.strokeStyle = '#e2b64a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(10, -3); ctx.lineTo(14, 16); ctx.lineTo(-14, 16); ctx.closePath(); ctx.fill(); ctx.stroke(); return; }
      if (lvR('defensif') >= 3) { ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(10, -3); ctx.lineTo(13, 15); ctx.lineTo(-13, 15); ctx.closePath(); ctx.fill(); return; }
      ctx.beginPath(); ctx.moveTo(-9, -2); ctx.lineTo(9, -2); ctx.lineTo(11, 12); ctx.lineTo(-11, 12); ctx.closePath(); ctx.fill();
    },
    kepala(h, kanan, blk) { // helm perak berjambul
      const def = lvR('defensif');
      const pw = paletR('ksatria');
      ctx.fillStyle = mentariR() ? '#fffdf5' : pw ? pw.helm : def >= 3 ? '#f6ce69' : def >= 1 ? '#eef8ff' : '#d5dde8';
      ctx.beginPath(); ctx.arc(0, -9, def ? 10 : 9, Math.PI, 0); ctx.lineTo(9, -6); ctx.lineTo(-9, -6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8b97a8'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = mentariR() ? '#f2b632' : pw ? pw.jambul : def >= 3 ? '#ac253d' : '#e8434f'; // Mentari: jambul emas
      ctx.beginPath(); ctx.ellipse(0, -18, 3, def >= 3 ? 7 : 5, 0, 0, TAU); ctx.fill();
      if (mentariR()) { ctx.save(); ctx.translate(0, -19); for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); ctx.fillStyle = 'rgba(255,226,120,0.8)'; ctx.fillRect(4, -0.8, 4, 1.6); } ctx.restore(); }
      if (def >= 1) {
        ctx.fillStyle = def >= 3 ? '#fff0a8' : '#c0d6ec';
        ctx.fillRect(-10, -9, 20, 3);
      }
    },
    badan() {
      const def = lvR('defensif');
      if (!def) return;
      const pw = paletR('ksatria');
      ctx.fillStyle = mentariR() ? '#ffffff' : pw ? pw.pelat : def >= 3 ? '#ffe69a' : '#e3f2ff';
      ctx.strokeStyle = mentariR() ? '#d9a02e' : pw ? pw.tepi : def >= 3 ? '#a36c36' : '#647d9e'; ctx.lineWidth = 1.2;
      for (const x of [-9, 9]) {
        ctx.beginPath(); ctx.ellipse(x, 1, 5, 4, x * 0.03, 0, TAU); ctx.fill(); ctx.stroke();
      }
      ctx.fillRect(-5, 7, 10, 3);
    },
    depan(h, ayun) {
      const atk = lvR('ofensif'), baja = atk >= 1, petir = atk >= 3;
      senjata(h, ayun, baja ? 26 : 20, p => {
        const lebar = petir ? 4.5 : baja ? 3.5 : 2.3;
        ctx.fillStyle = petir ? '#fff178' : '#e8f6ff';
        ctx.strokeStyle = petir ? '#a45b2a' : '#486989'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(4, -lebar); ctx.lineTo(p - 4, -lebar);
        ctx.lineTo(p + 3, 0); ctx.lineTo(p - 4, lebar); ctx.lineTo(4, lebar); ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = petir ? '#ffab36' : atk >= 2 ? '#727acb' : '#9ed2ed';
        if (baja) ctx.fillRect(6, -0.8, p - 9, 1.6);
        ctx.fillStyle = '#c9a43a'; ctx.fillRect(1, -5, 4, 10);
        if (atk >= 2) {
          ctx.fillStyle = '#c9f3ff'; ctx.fillRect(1, -7, 4, 2); ctx.fillRect(1, 5, 4, 2);
          if (petir) gambarBintang(p - 1, 0, 5, '#fffacb');
        }
        kilauSkill('ksatria', p - 2, 0);
      });
      // perisai (Perisai Tangkis: lebih besar, terangkat ke depan saat diam)
      // Posisi di depan perut searah hadap (tidak diputar dari tengah badan, supaya tidak naik ke kepala).
      const tangkis = lvR('defensif') >= 2, angkat = tangkis && RUPA.diam;
      const maju = angkat ? 10 : 5, sx = Math.cos(h) * maju, sy = 4 + Math.sin(h) * maju * 0.6;
      const r = tangkis ? 8 : 6;
      ctx.save(); ctx.translate(sx, sy);
      ctx.fillStyle = tangkis ? '#284b91' : '#3b63c9';
      ctx.beginPath();
      if (tangkis) {
        ctx.moveTo(-r, -r * 0.72); ctx.lineTo(0, -r - 1); ctx.lineTo(r, -r * 0.72);
        ctx.quadraticCurveTo(r + 1, r * 0.42, 0, r + 2);
        ctx.quadraticCurveTo(-r - 1, r * 0.42, -r, -r * 0.72); ctx.closePath();
      } else ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = tangkis ? '#ffe086' : '#30447c'; ctx.lineWidth = tangkis ? 2 : 1; ctx.stroke();
      gambarBintang(0, -1, tangkis ? 4 : 2.8, '#ffe086');
      ctx.restore();
    },
  },
  pemanah: {
    kepala(h, kanan, blk) { // tudung hijau
      ctx.fillStyle = '#3d7f3a';
      ctx.beginPath(); ctx.arc(0, -9, 9.5, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(-kanan * 6, -20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e74c3c';
      ctx.beginPath(); ctx.moveTo(kanan * 4, -16); ctx.lineTo(kanan * 12, -22); ctx.lineTo(kanan * 7, -14); ctx.fill();
      if (lvR('defensif') >= 3) { // Kamuflase: daun-daun di tudung
        ctx.fillStyle = '#6fbf4a';
        for (const [x, y, a] of [[-7, -15, -0.6], [-2, -19, 0.2], [5, -17, 0.8]]) { ctx.beginPath(); ctx.ellipse(x, y, 4, 2, a, 0, TAU); ctx.fill(); }
      }
    },
    belakang() {
      const def = lvR('defensif');
      if (!def) return;
      for (const [x, y, a] of [[-9, 4, -0.8], [9, 4, 0.8], [-7, 10, -0.25], [7, 10, 0.25], [0, 13, 1.5]]) {
        gambarDaun(x, y, 7, a, def >= 2 ? '#83dfaa' : '#8dca59');
      }
    },
    depan(h, ayun) {
      const atk = lvR('ofensif'), kristal = atk >= 3, r = atk > 0 ? 12 : 10;
      senjata(h, 0, 0, () => {
        const ujung = Math.cos(1.3) * r, y = Math.sin(1.3) * r;
        ctx.strokeStyle = '#453449'; ctx.lineWidth = atk > 0 ? 6 : 4;
        ctx.beginPath(); ctx.arc(6, 0, r, -1.3, 1.3); ctx.stroke();
        ctx.strokeStyle = kristal ? '#77e9ff' : atk > 0 ? '#ffd46a' : '#a56a37';
        ctx.lineWidth = atk > 0 ? 3.5 : 2.4; ctx.stroke();
        ctx.strokeStyle = '#fff7d6'; ctx.lineWidth = 1.15;
        ctx.beginPath(); ctx.moveTo(6 + ujung, -y); ctx.lineTo(8 - ayun * 4, 0); ctx.lineTo(6 + ujung, y); ctx.stroke();
        if (atk >= 2) for (const sisi of [-1, 1]) {
          gambarBintang(9 + ujung, sisi * y, kristal ? 4.5 : 3.4, kristal ? '#d7ffff' : '#ffeaaa');
        }
        kilauSkill('pemanah', 6 + r, 0);
      });
    },
  },
  penyihir: {
    kepala(h, kanan, blk) { // topi runcing berbintang (warnanya ikut Warisan)
      ctx.fillStyle = paletR('penyihir')?.topi || '#5a3aa8';
      ctx.beginPath(); ctx.ellipse(0, -13, 12, 3.5, 0, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(7, -14); ctx.lineTo(-kanan * 4, -30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe04a';
      ctx.beginPath(); ctx.arc(0, -19, 2.2, 0, TAU); ctx.fill();
      if (lvR('ofensif') >= 1) { // Api Besar: ujung topi menyala (Api Biru: biru)
        const biru = lvR('ofensif') >= 3;
        ctx.fillStyle = biru ? 'rgba(60,140,255,0.5)' : 'rgba(255,150,40,0.5)'; ctx.beginPath(); ctx.arc(-kanan * 4, -30, 4.5, 0, TAU); ctx.fill();
        ctx.fillStyle = biru ? '#8fd0ff' : '#ffb03a'; ctx.beginPath(); ctx.arc(-kanan * 4, -30, 2.4, 0, TAU); ctx.fill();
      }
    },
    badan() { // Jubah Bintang
      const def = lvR('defensif');
      if (!def) return;
      ctx.fillStyle = def >= 3 ? '#7f64c6' : '#665cb1';
      ctx.beginPath(); ctx.moveTo(-7, 1); ctx.lineTo(0, 7); ctx.lineTo(7, 1);
      ctx.lineTo(9, 10); ctx.lineTo(0, 15); ctx.lineTo(-9, 10); ctx.closePath(); ctx.fill();
      for (const [x, y, r] of [[-5, 4, 2], [5, 5, 2], [1, 9, 3.6]]) gambarBintang(x, y, r, '#ffeda7');
      if (def >= 2) {
        ctx.strokeStyle = def >= 3 ? '#d6bfff' : '#a0edf8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-9, 8); ctx.lineTo(0, 14); ctx.lineTo(9, 8); ctx.stroke();
      }
    },
    depan(h, ayun) {
      senjata(h, ayun * 0.4, 0, () => {
        const atk = lvR('ofensif'), biru = atk >= 3;
        ctx.strokeStyle = atk > 0 ? '#a96a4d' : '#7a4f2a'; ctx.lineWidth = atk > 0 ? 4 : 2.5;
        ctx.beginPath(); ctx.moveTo(-2, 4); ctx.lineTo(17, -4); ctx.stroke();
        gambarLidahApi(17, -6, 4 + ayun * 2 + (atk > 0 ? 2 : 0), biru);
        if (atk >= 2) for (const sisi of [-1, 1]) gambarLidahApi(14 + sisi * 7, -10, 3, biru);
        kilauSkill('penyihir', 15, -3); // tongkat berkilauan
      });
      if (lvR('defensif') >= 3) { // Kedip: bintang kecil mengitari
        const a = performance.now() / 300;
        gambarBintang(Math.cos(a) * 14, -6 + Math.sin(a) * 5, 2.4, '#cfe0ff');
      }
    },
  },
  penyembuh: {
    kepala(h, kanan, blk) { // tudung hijau muda bertepi emas
      ctx.fillStyle = '#9fdc8c';
      ctx.beginPath(); ctx.arc(0, -9, 9.8, Math.PI * 0.9, Math.PI * 2.1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#e0b43a'; ctx.lineWidth = 1.5; ctx.stroke();
      const def = lvR('defensif');
      if (def >= 3) gambarMahkotaBunga(0, -20, 7, 0.25, '#fb7db5');
      else if (def >= 1) for (const x of [-6, 0, 6]) {
        gambarMahkotaBunga(x, x ? -16 : -20, 3.5, x * 0.08, '#ff9bbf');
      }
    },
    badan() {
      if (lvR('defensif') < 2) return;
      ctx.fillStyle = '#287c6e';
      ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(0, 6); ctx.lineTo(9, 0);
      ctx.lineTo(8, 8); ctx.lineTo(0, 12); ctx.lineTo(-8, 8); ctx.closePath(); ctx.fill();
      gambarDaun(0, 7, 5, -Math.PI / 4, '#b7f4b5');
    },
    belakang() { // selempang emas
      ctx.strokeStyle = '#e0b43a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(7, 9); ctx.stroke();
    },
    depan(h, ayun) {
      senjata(h, ayun * 0.4, 0, () => {
        const atk = lvR('ofensif');
        ctx.strokeStyle = atk >= 2 ? '#b87d5d' : '#c9a43a'; ctx.lineWidth = atk >= 3 ? 4 : 2.5;
        ctx.beginPath(); ctx.moveTo(-2, 4); ctx.lineTo(18, -4); ctx.stroke();
        if (atk >= 3) {
          ctx.fillStyle = '#fff0ab'; ctx.strokeStyle = '#a47538'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(15, -12); ctx.lineTo(28, -10); ctx.lineTo(20, 0); ctx.closePath();
          ctx.fill(); ctx.stroke();
          gambarBintang(21, -7, 4, '#fffdf0');
        } else {
          if (atk >= 1) gambarBintang(18, -6, 8 + ayun, '#fff0a1');
          gambarBentukHati(18, -6, 4.5 + ayun * 1.5, atk >= 2 ? '#ff9bbb' : '#ff6f91');
        }
        kilauSkill('penyembuh', 16, -3);
      });
    },
  },
};

function gambarNyawaPemain(p) {
  if (p.tumbang) return;
  const w = 26, x = p.x - w / 2, y = p.y - p.r - 22;
  ctx.fillStyle = 'rgba(40,40,40,0.55)'; ctx.fillRect(x - 1, y - 1, w + 2, 6);
  ctx.fillStyle = p.hp / p.hpMax > 0.35 ? '#4fd16a' : '#ff5a4a';
  ctx.fillRect(x, y, w * p.hp / p.hpMax, 4);
  ctx.font = 'bold 9px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  teksTepi('P' + (p.slot + 1), p.x, y - 7, WARNA_SLOT[p.slot], 'rgba(255,255,255,0.9)', 3);
}

// ---------- musuh ----------
function gambarMusuh(e, wkt) {
  if (e.muncul > 0) {
    // muncul: lingkaran berkilau lalu tumbuh
    const f = 1 - e.muncul / 0.7;
    ctx.strokeStyle = 'rgba(200,120,255,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1.6 - f * 0.6), 0, TAU); ctx.stroke();
    ctx.save(); ctx.translate(e.x, e.y); ctx.scale(f, f); ctx.globalAlpha = f;
    GAMBAR_MUSUH[e.jenis](e, wkt, 0);
    ctx.restore(); ctx.globalAlpha = 1;
    return;
  }
  const siap = e.aksi && !e.aksi.lepas && !['cangkang', 'bayangkan', 'badaiSenja', 'padamkanCahaya', 'badaiSalju', 'perisaiUap', 'mataBadai', 'pudarkanArena'].includes(e.aksi.nama) ? e.aksi.t / e.aksi.lepasT : 0;
  ctx.save(); ctx.translate(e.x, e.y - (e.lompatTinggi || 0));
  GAMBAR_MUSUH[e.jenis](e, wkt, siap);
  ctx.restore();
  if (e.d && e.d.renang && terendam(e)) { // kepiting di air: setengah terendam
    ctx.fillStyle = 'rgba(92,195,234,0.8)'; ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.35, e.r * 1.35, e.r * 0.55, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(230,250,255,' + (0.6 + 0.3 * Math.sin(wkt * 6 + e.x)) + ')'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.35, e.r * 1.35, e.r * 0.55, 0, 0, TAU); ctx.stroke();
  }
  if (e.kilat > 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, TAU); ctx.fill();
  }
  if (e.bakar) for (let i = 0; i < 3; i++) {
    const a = wkt * 3 + i * TAU / 3;
    gambarLidahApi(e.x + Math.cos(a) * (e.r + 2),
      e.y + Math.sin(a) * e.r * 0.4 + 4 - (e.lompatTinggi || 0), 5 + Math.sin(a * 2), true);
  }
  gambarStatusTempur(e, wkt);
  if (siap > 0 && !(e.status?.stun > 0)) { // tanda seru saat ancang-ancang
    ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    teksTepi('!', e.x, e.y - e.r - 14, '#ffef5a', 'rgba(150,40,40,0.9)', 3);
  }
}
const terendam = e => { const c = petak(Math.floor(e.x / T), Math.floor(e.y / T)); return c === '~' || (c === 'p' && pasangTutup()); };
function mata(x, y, ox, uk) {
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x - 4, y, uk, 0, TAU); ctx.arc(x + 4, y, uk, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2a2a2a';
  ctx.beginPath(); ctx.arc(x - 4 + ox, y, uk * 0.55, 0, TAU); ctx.arc(x + 4 + ox, y, uk * 0.55, 0, TAU); ctx.fill();
}
// Salinan kelabu seorang pahlawan (Cermin Kelabu): gambar pahlawan biasa, dikelabukan, mata ungu.
// Mode kelabu: selama aktif, setiap warna string yang dipasang ke fillStyle/strokeStyle diubah menjadi abu-abu
// (setara grayscale + brightness 0,72 + contrast 1,15). Pengganti ctx.filter, yang sangat berat di Chrome Android
// karena tiap panggilan gambar disaring terpisah (lag saat Cermin memanggil empat bayangan).
const KELABU = { aktif: false, cache: new Map(), uji: null };
function warnaKelabu(v) {
  let w = KELABU.cache.get(v);
  if (w) return w;
  if (!KELABU.uji) KELABU.uji = document.createElement('canvas').getContext('2d');
  const u = KELABU.uji;
  if (!u) return v;
  u.fillStyle = '#000'; u.fillStyle = v;
  const s = String(u.fillStyle);
  let r, g, b, a = 1, m;
  if ((m = /^#([0-9a-f]{6})$/i.exec(s))) { const n = parseInt(m[1], 16); r = n >> 16; g = (n >> 8) & 255; b = n & 255; }
  else if ((m = /rgba?\(([^)]+)\)/.exec(s))) { [r, g, b, a = 1] = m[1].split(',').map(Number); }
  else return v;
  const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255 * 0.72;
  const c = Math.round(clamp(((l - 0.5) * 1.15 + 0.5) * 255, 0, 255));
  w = 'rgba(' + c + ',' + c + ',' + c + ',' + a + ')';
  if (KELABU.cache.size < 500) KELABU.cache.set(v, w);
  return w;
}
(function pasangKelabu() {
  const proto = Object.getPrototypeOf(ctx);
  for (const k of ['fillStyle', 'strokeStyle']) {
    const d = proto && Object.getOwnPropertyDescriptor(proto, k);
    if (!d || !d.set || !d.get) continue;
    Object.defineProperty(ctx, k, { configurable: true, get() { return d.get.call(this); },
      set(v) { d.set.call(this, KELABU.aktif && typeof v === 'string' ? warnaKelabu(v) : v); } });
  }
})();
function gambarBayangan(e, wkt, siap) {
  ctx.save();
  ctx.globalAlpha *= 0.9;
  KELABU.aktif = true;
  try { gambarPahlawan(e.d.bayangan, 0, 0, 1, e.hadap, siap > 0 ? 1 - siap : 0, 0, { lv: {}, diam: !siap }); }
  finally { KELABU.aktif = false; }
  ctx.restore();
  const ox = Math.cos(e.hadap) * 2.5;
  if (Math.sin(e.hadap) > -0.6) { // mata ungu menyala
    ctx.fillStyle = '#d9b8ff';
    ctx.beginPath(); ctx.arc(-3 + ox, -7.5, 1.6, 0, TAU); ctx.arc(3 + ox, -7.5, 1.6, 0, TAU); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(170,150,220,' + (0.45 + 0.25 * Math.sin(wkt * 5 + e.animT)) + ')'; ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]); ctx.lineDashOffset = -wkt * 20;
  ctx.beginPath(); ctx.ellipse(0, 1, 15, 19, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
}
const GAMBAR_MUSUH = {
  // ---- Level 9 ----
  elangBadai(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1, kepak = Math.sin(wkt * 14 + e.animT * 3), naik = -14 + Math.sin(e.animT * 2) * 2;
    ctx.translate(0, naik);
    ctx.fillStyle = '#7a5a3e'; ctx.strokeStyle = '#4a3422'; ctx.lineWidth = 1;
    for (const sx of [-1, 1]) { // sayap
      ctx.beginPath(); ctx.moveTo(sx * 4, -2); ctx.quadraticCurveTo(sx * 16, -10 - kepak * 8, sx * 24, -2 - kepak * 10); ctx.quadraticCurveTo(sx * 14, 2, sx * 4, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e8e2d4'; ctx.beginPath(); ctx.moveTo(sx * 20, -3 - kepak * 9); ctx.lineTo(sx * 24, -2 - kepak * 10); ctx.lineTo(sx * 19, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#7a5a3e';
    }
    ctx.fillStyle = '#6a4c34'; ctx.beginPath(); ctx.ellipse(0, 1, 7, 9, 0, 0, TAU); ctx.fill(); // badan
    ctx.fillStyle = '#f4f0e6'; ctx.beginPath(); ctx.arc(ka * 3, -8, 5.5, 0, TAU); ctx.fill(); // kepala putih
    ctx.fillStyle = '#f2b632'; ctx.beginPath(); ctx.moveTo(ka * 7, -9); ctx.lineTo(ka * 12, -7); ctx.lineTo(ka * 7, -5.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = siap ? '#ff8a4a' : '#9a94b8'; ctx.beginPath(); ctx.arc(ka * 4.5, -9, 1.4, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.2; // garis angin di belakang
    for (const dy of [-4, 3]) { ctx.beginPath(); ctx.moveTo(-ka * 10, dy); ctx.lineTo(-ka * (18 + Math.sin(wkt * 9) * 3), dy); ctx.stroke(); }
  },
  rohPetir(e, wkt, siap) {
    const ay = -12 + Math.sin(wkt * 3 + e.animT) * 3, kembang = 1 + siap * 0.2;
    ctx.translate(0, ay); ctx.scale(kembang, kembang);
    ctx.fillStyle = '#6a6f8c';
    for (const [dx, dy, rr] of [[-8, 2, 7], [0, -3, 9], [8, 2, 7], [0, 4, 7]]) { ctx.beginPath(); ctx.arc(dx, dy, rr, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#8a8fac'; ctx.beginPath(); ctx.arc(-3, -6, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = siap ? '#ffffff' : '#ffe36a'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 4, 0, 2, 2.6, 0, 0, TAU); ctx.fill(); }
    if (Math.sin(wkt * 23 + e.animT * 5) > 0.2 || siap > 0.5) { // percik listrik
      ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 1.6;
      const s = (Math.floor(wkt * 12) % 3) - 1;
      ctx.beginPath(); ctx.moveTo(s * 5, 9); ctx.lineTo(s * 5 + 3, 14); ctx.lineTo(s * 5 - 1, 17); ctx.lineTo(s * 5 + 2, 22); ctx.stroke();
    }
  },
  gumpalAwan(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1, napas = Math.sin(wkt * 2.4 + e.animT) * 1.2, gembung = siap * 4;
    ctx.fillStyle = 'rgba(90,110,140,0.25)'; ctx.beginPath(); ctx.ellipse(0, 15, 17, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f1f5fa'; ctx.strokeStyle = '#a9b8cc'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (const [dx, dy, rr] of [[-11, 4, 9], [11, 4, 9], [-5, -6 + napas, 10], [6, -7 + napas, 11], [0, 6, 10]]) { ctx.moveTo(dx + rr, dy); ctx.arc(dx, dy, rr + (dx * ka > 0 ? gembung * 0.4 : 0), 0, TAU); }
    ctx.fill();
    ctx.fillStyle = '#d6e0ec'; ctx.beginPath(); ctx.ellipse(0, 9, 13, 4, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#3a4250'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(ka * 3 + sx * 5, -2, 1.8, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,170,190,0.55)'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(ka * 3 + sx * 8, 2, 2.4 + gembung * 0.4, 0, TAU); ctx.fill(); } // pipi menggembung
    ctx.fillStyle = '#3a4250'; ctx.beginPath(); ctx.ellipse(ka * (5 + gembung * 0.5), 4, 1.6 + gembung * 0.4, 1.6 + gembung * 0.3, 0, 0, TAU); ctx.fill(); // mulut meniup
    ctx.fillStyle = 'rgba(150,150,170,0.25)'; ctx.beginPath(); ctx.arc(-6, -10, 5, 0, TAU); ctx.fill(); // kabut kelabu
  },
  // Fajar, Rajawali Badai: rajawali emas besar berkepala putih. tidur = bertengger, sayap terlipat; dirasuki = kabut & mata
  // kelabu; melambung (Mata Badai, kebal) = terbang tinggi berselubung awan badai; macet (terhempas) = jatuh, pusing;
  // murni = bulu berkilau, mata hangat.
  fajar(e, wkt, siap) {
    const tidur = e.boneka === 'tidur' && !e.bangun, murni = e.boneka === 'murni', ka = Math.cos(e.hadap) >= 0 ? 1 : -1;
    const tinggi = e.melambung ? 52 + Math.sin(wkt * 2) * 6 : 0, jatuh = !!e.macet;
    const kepak = tidur ? 0 : jatuh ? 0.2 : e.melambung ? Math.sin(wkt * 9) : Math.sin(wkt * 4 + (e.animT || 0)) * 0.5 + siap * 0.8;
    ctx.translate(0, -tinggi);
    if (jatuh) ctx.rotate(ka * 0.35);
    const bulu = murni ? '#c98a2e' : '#a87a3e', buluGelap = murni ? '#8a5a1e' : '#6e5636', sayapBuka = tidur ? 0.15 : 1;
    for (const sx of [-1, 1]) { // sayap
      ctx.save(); ctx.scale(sx, 1);
      ctx.fillStyle = bulu; ctx.strokeStyle = buluGelap; ctx.lineWidth = 2;
      const ujung = -18 - kepak * 22, lebar = 18 + 42 * sayapBuka;
      ctx.beginPath(); ctx.moveTo(10, -10); ctx.quadraticCurveTo(10 + lebar * 0.5, ujung - 12, 10 + lebar, ujung); ctx.lineTo(10 + lebar * 0.85, ujung + 10);
      for (let i = 0; i < 4; i++) ctx.lineTo(10 + lebar * (0.75 - i * 0.16), ujung + 16 + i * 6);
      ctx.quadraticCurveTo(14, 12, 8, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = murni ? '#fff1c8' : '#d8cdb6'; // ujung bulu terang
      ctx.beginPath(); ctx.moveTo(10 + lebar, ujung); ctx.lineTo(10 + lebar * 0.85, ujung + 10); ctx.lineTo(10 + lebar * 0.92, ujung + 2); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = buluGelap; ctx.beginPath(); ctx.moveTo(-10, 18); ctx.lineTo(0, 34); ctx.lineTo(10, 18); ctx.closePath(); ctx.fill(); // ekor
    ctx.fillStyle = bulu; ctx.beginPath(); ctx.ellipse(0, 4, 20, 24, 0, 0, TAU); ctx.fill(); // badan
    ctx.fillStyle = murni ? '#f3d58a' : '#c9b48e'; ctx.beginPath(); ctx.ellipse(0, 10, 12, 15, 0, 0, TAU); ctx.fill(); // dada
    ctx.fillStyle = '#e8b030'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 8, 27, 5, 3, 0, 0, TAU); ctx.fill(); } // cakar
    // kepala putih + paruh emas
    const hy = tidur ? -14 : -24;
    ctx.fillStyle = murni ? '#ffffff' : '#ecebe6'; ctx.beginPath(); ctx.arc(ka * 2, hy, 13, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f2b632'; ctx.beginPath(); ctx.moveTo(ka * 10, hy - 3); ctx.quadraticCurveTo(ka * 22, hy - 1, ka * 16, hy + 7); ctx.lineTo(ka * 10, hy + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; for (const dx of [-8, -3]) { ctx.beginPath(); ctx.moveTo(ka * dx, hy - 10); ctx.lineTo(ka * (dx - 4), hy - 18); ctx.lineTo(ka * (dx + 3), hy - 11); ctx.closePath(); ctx.fill(); } // jambul
    if (tidur) { ctx.strokeStyle = '#3a3020'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(ka * 6, hy - 2, 3, 0.2, Math.PI - 0.2); ctx.stroke(); }
    else {
      ctx.fillStyle = murni ? '#8a4a1a' : e.kebal ? '#b89ae8' : siap ? '#ff8a4a' : '#9a96ac';
      ctx.beginPath(); ctx.arc(ka * 6, hy - 2, 3, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#3a3020'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ka * 1, hy - 7); ctx.lineTo(ka * 10, hy - 5 + (murni ? -1 : 1)); ctx.stroke(); // alis
      if (murni) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ka * 6.8, hy - 3, 1, 0, TAU); ctx.fill(); }
    }
    if (jatuh) for (let i = 0; i < 3; i++) { const a = wkt * 4 + i * 2.1; gambarBintang(Math.cos(a) * 14, hy - 18 + Math.sin(a) * 4, 3.5, '#ffd24a'); }
    if (murni) { ctx.fillStyle = 'rgba(255,230,150,0.3)'; ctx.beginPath(); ctx.arc(0, -6, 34, 0, TAU); ctx.fill(); }
    else if (!tidur) { // kabut kelabu di sayap
      ctx.fillStyle = 'rgba(150,150,170,0.32)';
      for (let i = 0; i < 6; i++) { const a = wkt * 1.2 + i * 1.05; ctx.beginPath(); ctx.arc(Math.cos(a) * 40, -6 + Math.sin(a) * 18, 8, 0, TAU); ctx.fill(); }
    }
    if (e.melambung) { // selubung awan badai berputar
      ctx.fillStyle = 'rgba(90,95,120,0.45)';
      for (let i = 0; i < 9; i++) { const a = -wkt * 2.2 + i * TAU / 9; ctx.beginPath(); ctx.arc(Math.cos(a) * 58, 6 + Math.sin(a) * 24, 13 + (i % 3) * 3, 0, TAU); ctx.fill(); }
      if (Math.sin(wkt * 17) > 0.7) { ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-40, 20); ctx.lineTo(-32, 34); ctx.lineTo(-38, 40); ctx.lineTo(-30, 54); ctx.stroke(); }
    }
  },
  // ---- Level 8 ----
  goblinPerisai(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1;
    GAMBAR_MUSUH.goblin({ ...e, hadap: e.hadap + Math.PI * 0.9 }, wkt, 0); // pentungan di belakang
    ctx.fillStyle = '#8d8579'; ctx.beginPath(); ctx.ellipse(0, -12, 9.5, 5, 0, Math.PI, 0); ctx.fill(); // helm besi
    ctx.fillRect(-9.5, -13, 19, 2);
    // perisai kayu berpaku besi di depan
    const dx = ka * (10 + siap * 6);
    ctx.fillStyle = '#9a6a3a'; ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 2;
    kotakBulatDunia(dx - 6, -12, 12, 24, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c9ccd3'; for (const y of [-7, 0, 7]) { ctx.beginPath(); ctx.arc(dx, y, 1.6, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#ffd24a'; ctx.fillRect(dx - 6, -2, 12, 2);
  },
  goblinBom(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1;
    GAMBAR_MUSUH.goblin({ ...e, hadap: e.hadap + Math.PI }, wkt, 0);
    ctx.fillStyle = '#b8323f'; ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(9, -12); ctx.lineTo(0, -20); ctx.closePath(); ctx.fill(); // topi merah
    const bx = ka * 13, by = -4 - siap * 12;
    ctx.fillStyle = '#2f3138'; ctx.beginPath(); ctx.arc(bx, by, 6, 0, TAU); ctx.fill(); // bom
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(bx - 2, by - 2, 2, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#a08050'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx + 2, by - 5); ctx.quadraticCurveTo(bx + 5, by - 9, bx + 3, by - 11); ctx.stroke();
    if (Math.sin(wkt * 30) > -0.3) gambarBintang(bx + 3, by - 12, 2.5 + siap * 2, '#ffcf3a'); // sumbu menyala
  },
  meriam(e, wkt, siap) {
    const a = e.hadap, mundur = siap > 0.85 ? (siap - 0.85) * 30 : 0;
    ctx.fillStyle = 'rgba(30,20,10,0.25)'; ctx.beginPath(); ctx.ellipse(0, 12, 18, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7a4f2a'; ctx.fillRect(-14, 2, 28, 8); // kereta kayu
    ctx.fillStyle = '#5a3a20'; for (const x of [-9, 9]) { ctx.beginPath(); ctx.arc(x, 10, 6, 0, TAU); ctx.fill(); } // roda
    ctx.fillStyle = '#9a6a3a'; for (const x of [-9, 9]) { ctx.beginPath(); ctx.arc(x, 10, 2.5, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(0, 0); ctx.rotate(a);
    ctx.fillStyle = '#3c3f46'; kotakBulatDunia(-8 - mundur, -6, 26, 12, 5); ctx.fill(); // laras besi
    ctx.fillStyle = '#4a4e57'; ctx.fillRect(15 - mundur, -7, 4, 14);
    ctx.fillStyle = '#16171a'; ctx.beginPath(); ctx.arc(19 - mundur, 0, 3.5, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#b8323f'; ctx.fillRect(-3, -14, 2, 10); ctx.beginPath(); ctx.moveTo(-1, -14); ctx.lineTo(8, -11); ctx.lineTo(-1, -8); ctx.fill(); // bendera kecil
    if (siap > 0.4) { ctx.fillStyle = 'rgba(255,200,80,' + siap + ')'; ctx.beginPath(); ctx.arc(-8, -2, 2 + siap * 2, 0, TAU); ctx.fill(); } // sumbu
  },
  // Goblinator: mesin perang besar berkaki rantai, dua lengan besi, cerobong; Raja Goblin duduk di kokpit atas.
  // tidur = lampu mati, Raja tertidur; kebal (Perisai Uap) = uap panas menyelimuti; macet = percikan, Raja pusing;
  // rusak (boneka setelah kalah) = miring, berasap; pamer (aksi mesinPamer) = lengan terangkat, Raja hampir jatuh.
  goblinator(e, wkt, siap) {
    const tidur = e.boneka === 'tidur' && !e.bangun, rusak = e.boneka === 'rusak', ka = Math.cos(e.hadap) >= 0 ? 1 : -1;
    const pamer = e.pamer ? clamp(performance.now() / 1000 - e.pamer, 0, 9) : 9, angkat = pamer < 1.6 ? Math.sin(pamer / 1.6 * Math.PI) : 0;
    const getar = (!tidur && !rusak) ? Math.sin(wkt * 30) * 0.8 : 0;
    if (rusak) ctx.rotate(0.12);
    // rantai roda
    ctx.fillStyle = '#3c3f46'; kotakBulatDunia(-36, 14, 72, 18, 8); ctx.fill();
    ctx.fillStyle = '#5a5e66'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-28 + i * 11.2, 23, 4, 0, TAU); ctx.fill(); }
    // lengan (tinju besi): terangkat saat ancang-ancang / pamer
    const naik = Math.max(siap, angkat) * 22;
    for (const s of [-1, 1]) {
      const lx = s * 40, ly = -4 - naik * (s === ka || angkat ? 1 : 0.4);
      ctx.strokeStyle = '#6e6557'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(s * 26, -6); ctx.lineTo(lx, ly); ctx.stroke();
      ctx.fillStyle = '#8d8579'; ctx.beginPath(); ctx.arc(lx, ly + 4, 11, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#4a4e57'; ctx.lineWidth = 2; ctx.stroke();
    }
    // badan kotak bertambal
    ctx.fillStyle = rusak ? '#6e665c' : '#8a7f6c'; kotakBulatDunia(-30, -26 + getar, 60, 44, 8); ctx.fill();
    ctx.strokeStyle = '#4a4238'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = '#a08f72'; ctx.fillRect(-18, -12 + getar, 14, 10); // tambalan
    ctx.fillStyle = '#c9ccd3'; for (const [x, y] of [[-26, -22], [26, -22], [-26, 14], [26, 14], [-16, -10], [-6, -4]]) { ctx.beginPath(); ctx.arc(x, y + getar, 1.6, 0, TAU); ctx.fill(); } // paku keling
    // lambang mahkota di dada
    ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.moveTo(4, 4 + getar); ctx.lineTo(4, -4 + getar); ctx.lineTo(8, 0 + getar); ctx.lineTo(12, -6 + getar); ctx.lineTo(16, 0 + getar); ctx.lineTo(20, -4 + getar); ctx.lineTo(20, 4 + getar); ctx.closePath(); ctx.fill();
    // mata lampu
    const nyala = tidur || rusak ? '#4a4238' : e.macet ? (Math.sin(wkt * 20) > 0 ? '#ffd24a' : '#4a4238') : '#ff5a3a';
    ctx.fillStyle = '#2a2622'; kotakBulatDunia(-22, -22 + getar, 44, 9, 4); ctx.fill();
    ctx.fillStyle = nyala; for (const x of [-12, 12]) { ctx.beginPath(); ctx.arc(x + ka * 3, -17.5 + getar, 3.2, 0, TAU); ctx.fill(); }
    // cerobong
    ctx.fillStyle = '#4a4e57'; ctx.fillRect(-26, -40 + getar, 8, 16);
    if (!tidur && (Math.sin(wkt * 7) > 0.2 || rusak)) partikelAsap(e, -22, -42, rusak);
    // kokpit + Raja Goblin
    if (!e.rajaKeluar) {
      ctx.save(); ctx.translate(8 + (angkat ? Math.sin(wkt * 18) * 4 * angkat : 0), -36 + getar - angkat * 4); ctx.rotate(angkat ? Math.sin(wkt * 14) * 0.35 * angkat : 0); ctx.scale(0.6, 0.6);
      GAMBAR_MUSUH.rajaGoblin({ ...e, jenis: 'rajaGoblin', aksi: null, hadap: tidur ? Math.PI / 2 : e.hadap, boneka: null }, wkt, 0);
      ctx.restore();
      if (tidur) { ctx.fillStyle = '#7fb84a'; for (const x of [5, 12]) { ctx.beginPath(); ctx.arc(x, -40.5, 3, 0, TAU); ctx.fill(); } ctx.strokeStyle = '#2a2a10'; ctx.lineWidth = 1.2; for (const x of [5, 12]) { ctx.beginPath(); ctx.arc(x, -41.5, 2, 0.3, Math.PI - 0.3); ctx.stroke(); } }
      if (e.macet || rusak) for (let i = 0; i < 3; i++) { const a = wkt * 4 + i * 2.1; gambarBintang(9 + Math.cos(a) * 12, -56 + Math.sin(a) * 4, 3.5, '#ffd24a'); }
    }
    ctx.fillStyle = '#6e6557'; kotakBulatDunia(-6, -30 + getar, 30, 8, 3); ctx.fill(); // bibir kokpit
    // Perisai Uap: gumpalan uap panas berputar
    if (e.kebal) for (let i = 0; i < 10; i++) {
      const a = wkt * 1.6 + i * TAU / 10, rr = 46 + Math.sin(wkt * 3 + i) * 5;
      ctx.fillStyle = 'rgba(240,240,245,' + (0.45 + 0.2 * Math.sin(wkt * 5 + i)) + ')';
      ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr * 0.6 - 4, 11 + (i % 3) * 3, 0, TAU); ctx.fill();
    }
    if (e.macet && Math.random() < 0.4) partikel.push(percikan(e.x + rnd(-30, 30), e.y - rnd(0, 40), '#ffd24a', 90));
  },
  // ---- Level 7 ----
  serigala(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1, l = Math.sin(e.animT * 14) * 2.5;
    ctx.fillStyle = '#9aa6b4'; // kaki
    for (const [dx, f] of [[-7, 1], [-3, -1], [4, 1], [8, -1]]) ctx.fillRect(ka * dx - 1.5, 4, 3, 7 + l * f * 0.4);
    ctx.fillStyle = '#c9d3de'; ctx.beginPath(); ctx.moveTo(-ka * 11, 0); ctx.quadraticCurveTo(-ka * 20, -6 + Math.sin(wkt * 6) * 2, -ka * 18, -10); ctx.lineTo(-ka * 12, -3); ctx.fill(); // ekor
    ctx.fillStyle = '#dfe6ee'; ctx.beginPath(); ctx.ellipse(0, 1, 12, 7, 0, 0, TAU); ctx.fill(); // badan
    ctx.fillStyle = '#b8c4d0'; ctx.beginPath(); ctx.ellipse(-ka * 2, -2, 9, 3, 0, 0, TAU); ctx.fill(); // punggung
    const hx = ka * (11 + siap * 3), hy = -5 + siap * 2;
    ctx.fillStyle = '#e8eef4'; ctx.beginPath(); ctx.arc(hx, hy, 6.5, 0, TAU); ctx.fill(); // kepala
    ctx.beginPath(); ctx.ellipse(hx + ka * 6, hy + 2, 4, 2.6, 0, 0, TAU); ctx.fill(); // moncong
    ctx.fillStyle = '#c9d3de'; for (const dx of [-3, 3]) { ctx.beginPath(); ctx.moveTo(hx + dx - 2.5, hy - 4); ctx.lineTo(hx + dx, hy - 11); ctx.lineTo(hx + dx + 2.5, hy - 4); ctx.fill(); } // telinga
    ctx.fillStyle = '#2a2a33'; ctx.beginPath(); ctx.arc(hx + ka * 9.5, hy + 1.5, 1.4, 0, TAU); ctx.fill(); // hidung
    ctx.fillStyle = siap ? '#ff8a4a' : '#9a94b8'; ctx.beginPath(); ctx.arc(hx + ka * 2.5, hy - 1.5, 1.6, 0, TAU); ctx.fill(); // mata kelabu (kabut)
  },
  manusiaSalju(e, wkt, siap) {
    const goyang = Math.sin(wkt * 3 + e.animT) * 1.2, ka = Math.cos(e.hadap) >= 0 ? 1 : -1;
    ctx.fillStyle = '#f6fbff'; ctx.strokeStyle = 'rgba(120,150,180,0.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(0, 4, 12, 0, TAU); ctx.fill(); ctx.stroke(); // badan bawah
    ctx.beginPath(); ctx.arc(goyang * 0.5, -10, 8.5, 0, TAU); ctx.fill(); ctx.stroke(); // kepala
    ctx.strokeStyle = '#6a4a2c'; ctx.lineWidth = 2; ctx.lineCap = 'round'; // tangan ranting
    const angkat = siap * 10;
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-17, -5 - (ka < 0 ? angkat : 0)); ctx.moveTo(9, 0); ctx.lineTo(17, -5 - (ka > 0 ? angkat : 0)); ctx.stroke();
    ctx.lineCap = 'butt';
    if (siap > 0.2) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ka * 18, -7 - angkat, 4, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#3a3a44'; for (const y of [0, 5, 10]) { ctx.beginPath(); ctx.arc(0, y - 2, 1.3, 0, TAU); ctx.fill(); } // kancing batu
    ctx.fillStyle = siap ? '#ff8a4a' : '#8a86a8'; ctx.beginPath(); ctx.arc(-3 + goyang * 0.5, -12, 1.5, 0, TAU); ctx.arc(3 + goyang * 0.5, -12, 1.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f08a3a'; ctx.beginPath(); ctx.moveTo(goyang * 0.5, -9.5); ctx.lineTo(goyang * 0.5 + ka * 7, -8.5); ctx.lineTo(goyang * 0.5, -7.5); ctx.fill(); // hidung wortel
    ctx.fillStyle = 'rgba(150,150,170,0.3)'; ctx.beginPath(); ctx.arc(goyang, -20, 7, 0, TAU); ctx.fill(); // kabut di kepala
  },
  landak(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1, panjang = 6 + siap * 5;
    ctx.fillStyle = '#a8dcf2'; ctx.strokeStyle = '#4f9cc4'; ctx.lineWidth = 1;
    for (let i = 0; i < 11; i++) { // duri es di punggung
      const s = Math.PI + 0.15 + i / 10 * (Math.PI - 0.3), x = Math.cos(s) * 10, y = 2 + Math.sin(s) * 9;
      ctx.beginPath(); ctx.moveTo(x - Math.sin(s) * 2.5, y + Math.cos(s) * 2.5); ctx.lineTo(Math.cos(s) * (10 + panjang), 2 + Math.sin(s) * (9 + panjang)); ctx.lineTo(x + Math.sin(s) * 2.5, y - Math.cos(s) * 2.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#8a7a6a'; ctx.beginPath(); ctx.ellipse(0, 3, 12, 8, 0, 0, TAU); ctx.fill(); // badan
    ctx.fillStyle = '#c9b8a2'; ctx.beginPath(); ctx.ellipse(ka * 9, 5, 5.5, 4.5, 0, 0, TAU); ctx.fill(); // wajah
    ctx.fillStyle = '#2a2020'; ctx.beginPath(); ctx.arc(ka * 14, 5, 1.6, 0, TAU); ctx.fill();
    ctx.fillStyle = siap ? '#ff8a4a' : '#9a94b8'; ctx.beginPath(); ctx.arc(ka * 9, 3, 1.4, 0, TAU); ctx.fill();
  },
  kristalBadai(e, wkt, siap) {
    const den = 1 + Math.sin(wkt * 5 + e.animT) * 0.06;
    ctx.fillStyle = 'rgba(80,130,170,0.25)'; ctx.beginPath(); ctx.ellipse(0, 12, 14, 5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; // pusaran salju di sekeliling
    for (let i = 0; i < 2; i++) { const a = wkt * 4 + i * Math.PI; ctx.beginPath(); ctx.ellipse(0, -2, 19, 8, 0, a, a + 2.2); ctx.stroke(); }
    ctx.save(); ctx.scale(den, den);
    ctx.fillStyle = '#9fd8f2'; ctx.strokeStyle = '#3f86b0'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(8, -12); ctx.lineTo(7, 8); ctx.lineTo(0, 13); ctx.lineTo(-7, 8); ctx.lineTo(-8, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e4f6ff'; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(8, -12); ctx.lineTo(1, -8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(160,150,200,0.55)'; ctx.beginPath(); ctx.arc(0, -4, 4, 0, TAU); ctx.fill(); // inti kabut
    ctx.restore();
  },
  // Himawan, Beruang Es: badan putih besar berkristal es di bahu. Tidur = berbaring; dirasuki = mata kelabu & kabut;
  // Badai Salju (kebal) = selubung salju berputar; murni = mata hangat, matahari di bulu.
  himawan(e, wkt, siap) {
    const tidur = e.boneka === 'tidur' && !e.bangun, murni = e.boneka === 'murni', kebal = !!e.kebal;
    const napas = Math.sin(wkt * (tidur ? 1.2 : 2.4) + (e.animT || 0)) * 1.2, angkat = siap * 12;
    ctx.fillStyle = 'rgba(70,100,130,0.3)'; ctx.beginPath(); ctx.ellipse(0, 30, 44, 11, 0, 0, TAU); ctx.fill();
    if (tidur) ctx.translate(0, 12);
    ctx.fillStyle = '#d4e2ee'; // kaki belakang
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 22, 22, 11, 8, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = murni ? '#fbfdff' : '#eaf1f7'; ctx.beginPath(); ctx.ellipse(0, 6 + napas, 36, tidur ? 22 : 28, 0, 0, TAU); ctx.fill(); // badan
    ctx.fillStyle = 'rgba(150,180,205,0.45)'; ctx.beginPath(); ctx.ellipse(0, 18 + napas, 28, 12, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#9fd8f2'; ctx.strokeStyle = '#4f9cc4'; ctx.lineWidth = 1.2; // kristal es di bahu
    for (const [dx, h] of [[-24, 14], [-17, 19], [17, 19], [24, 14]]) { ctx.beginPath(); ctx.moveTo(dx - 4, -12 + napas); ctx.lineTo(dx, -12 - h + napas); ctx.lineTo(dx + 4, -12 + napas); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#eaf1f7'; // lengan depan, terangkat saat ancang-ancang
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(sx * 26, 12 - angkat, 10, 14, sx * 0.3, 0, TAU); ctx.fill();
      ctx.fillStyle = '#5a6a7a'; for (const c of [-4, 0, 4]) { ctx.beginPath(); ctx.arc(sx * 26 + c, 24 - angkat, 1.6, 0, TAU); ctx.fill(); } ctx.fillStyle = '#eaf1f7';
    }
    // kepala
    const hy = tidur ? -8 : -26 + napas;
    ctx.fillStyle = murni ? '#fbfdff' : '#eef4f9'; ctx.beginPath(); ctx.arc(0, hy, 19, 0, TAU); ctx.fill();
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 13, hy - 14, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#c8d8e6'; ctx.beginPath(); ctx.arc(sx * 13, hy - 14, 3, 0, TAU); ctx.fill(); ctx.fillStyle = murni ? '#fbfdff' : '#eef4f9'; }
    ctx.fillStyle = '#dde8f1'; ctx.beginPath(); ctx.ellipse(0, hy + 7, 9, 7, 0, 0, TAU); ctx.fill(); // moncong
    ctx.fillStyle = '#2a2f38'; ctx.beginPath(); ctx.ellipse(0, hy + 3.5, 3.6, 2.6, 0, 0, TAU); ctx.fill(); // hidung
    if (tidur) {
      ctx.strokeStyle = '#2a2f38'; ctx.lineWidth = 2; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 7, hy - 4, 3, 0.2, Math.PI - 0.2); ctx.stroke(); }
    } else {
      ctx.fillStyle = murni ? '#6a4a2a' : kebal ? '#b89ae8' : siap ? '#ff8a4a' : '#b9b4cc';
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 7, hy - 4, 2.8, 0, TAU); ctx.fill(); }
      if (murni) { ctx.fillStyle = '#ffffff'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 7 + 0.9, hy - 5, 0.9, 0, TAU); ctx.fill(); } }
      ctx.strokeStyle = '#2a2f38'; ctx.lineWidth = 1.6; ctx.beginPath();
      if (murni) ctx.arc(0, hy + 7, 4, 0.3, Math.PI - 0.3); else { ctx.moveTo(-4, hy + 11); ctx.lineTo(4, hy + 11); }
      ctx.stroke();
    }
    if (murni) { // cahaya matahari di bulu
      ctx.fillStyle = 'rgba(255,230,150,0.35)'; ctx.beginPath(); ctx.arc(-10, -10, 22, 0, TAU); ctx.fill();
    } else if (!tidur) { // kabut kelabu
      ctx.fillStyle = 'rgba(150,150,170,0.3)';
      for (let i = 0; i < 5; i++) { const a = wkt * 1.1 + i * 1.26; ctx.beginPath(); ctx.arc(Math.cos(a) * 34, -6 + Math.sin(a) * 20, 8, 0, TAU); ctx.fill(); }
    }
    if (kebal) { // Badai Salju: selubung salju berputar, tak bisa dilukai
      ctx.strokeStyle = 'rgba(235,245,255,' + (0.6 + 0.3 * Math.sin(wkt * 7)) + ')'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) { const a = -wkt * 5 + i * 2.1; ctx.beginPath(); ctx.ellipse(0, -4, 52 - i * 5, 44 - i * 5, 0, a, a + 2.2); ctx.stroke(); }
      ctx.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) { const a = wkt * 3 + i * 0.8; ctx.beginPath(); ctx.arc(Math.cos(a) * 46, -4 + Math.sin(a) * 38, 2, 0, TAU); ctx.fill(); }
    }
  },
  // ---- Level 6 ----
  katak(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1, lompat = Math.max(0, Math.sin((e.lompatT || 0) * TAU)) * 6, gembung = siap * 3;
    ctx.translate(0, -lompat);
    ctx.fillStyle = '#4e6a32'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 9, 9, 6, 3.5, sx * 0.3, 0, TAU); ctx.fill(); } // kaki
    ctx.fillStyle = '#6f8f3e'; ctx.beginPath(); ctx.ellipse(0, 3, 12 + gembung, 9 + gembung * 0.6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#a7b86a'; ctx.beginPath(); ctx.ellipse(ka * 2, 7, 8, 4.5, 0, 0, TAU); ctx.fill(); // perut
    ctx.fillStyle = '#5c4a2e'; for (const [dx, dy] of [[-5, -1], [4, -3], [-1, 2]]) { ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, TAU); ctx.fill(); } // cipratan lumpur
    for (const sx of [-1, 1]) { // mata menonjol
      ctx.fillStyle = '#6f8f3e'; ctx.beginPath(); ctx.arc(ka * 3 + sx * 5, -6, 4, 0, TAU); ctx.fill();
      ctx.fillStyle = siap ? '#ffb06a' : '#f4f0c8'; ctx.beginPath(); ctx.arc(ka * 3 + sx * 5, -6.5, 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1a1a10'; ctx.fillRect(ka * 3 + sx * 5 - 1.6, -7, 3.2, 1.2);
    }
  },
  capung(e, wkt, siap) {
    const kepak = Math.sin(wkt * 40 + e.animT * 3), naik = -11 + Math.sin(e.animT * 3) * 2, a = e.hadap;
    ctx.translate(0, naik);
    ctx.fillStyle = 'rgba(200,220,235,0.55)'; ctx.strokeStyle = 'rgba(120,140,160,0.7)'; ctx.lineWidth = 0.8;
    for (const sx of [-1, 1]) for (const dy of [-2, 2]) { // empat sayap bening
      ctx.save(); ctx.rotate(a + sx * (Math.PI / 2 - 0.25 * kepak) + (dy > 0 ? sx * 0.35 : 0));
      ctx.beginPath(); ctx.ellipse(9, 0, 9, 2.8, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    ctx.save(); ctx.rotate(a);
    ctx.fillStyle = '#6c7a8a'; ctx.fillRect(-16, -1.5, 14, 3); // ekor panjang
    ctx.fillStyle = '#8a9aa8'; ctx.beginPath(); ctx.ellipse(0, 0, 5, 3.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = siap ? '#ff9a6a' : '#b9b4cc'; ctx.beginPath(); ctx.arc(5, -2.2, 2.2, 0, TAU); ctx.arc(5, 2.2, 2.2, 0, TAU); ctx.fill(); // mata kelabu (kabut)
    ctx.restore();
  },
  sulur(e, wkt, siap) {
    ctx.fillStyle = '#3d2e1c'; ctx.beginPath(); ctx.ellipse(0, 10, 15, 6, 0, 0, TAU); ctx.fill(); // tanah tersibak
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { // sulur meliuk
      const dx = (i - 1.5) * 6, goyang = Math.sin(wkt * 2 + i * 1.3 + e.animT) * (4 + siap * 6), h = 18 + (i % 2) * 8 + siap * 6;
      ctx.strokeStyle = i % 2 ? '#5d7a3a' : '#4a6630'; ctx.lineWidth = 5 - i * 0.5;
      ctx.beginPath(); ctx.moveTo(dx, 9); ctx.quadraticCurveTo(dx + goyang, 9 - h * 0.5, dx - goyang * 0.6, 9 - h); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.fillStyle = 'rgba(150,150,170,0.35)'; ctx.beginPath(); ctx.arc(0, -8, 10, 0, TAU); ctx.fill(); // kabut di pucuk
    ctx.fillStyle = siap ? '#ff9a6a' : '#c9c4dc'; ctx.beginPath(); ctx.arc(-3, -6, 1.8, 0, TAU); ctx.arc(3, -6, 1.8, 0, TAU); ctx.fill();
  },
  // Beringin Murung: batang tua berwajah, akar gantung, tajuk lebar. Dirasuki = mata kelabu & kabut; Padamkan Cahaya
  // (kebal) = aura gelap berputar; murni = tajuk hijau segar dengan kunang-kunang.
  beringin(e, wkt, siap) {
    const tidur = e.boneka === 'tidur' && !e.bangun, murni = e.boneka === 'murni', kebal = !!e.kebal;
    const goyang = Math.sin(wkt * 1.2 + (e.animT || 0)) * (tidur ? 0.5 : 1.5) + siap * Math.sin(wkt * 30) * 2;
    ctx.fillStyle = 'rgba(20,30,20,0.35)'; ctx.beginPath(); ctx.ellipse(0, 30, 46, 11, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a3d22'; ctx.lineCap = 'round'; // akar di tanah
    for (const [dx, dy, l] of [[-1, 0.2, 30], [1, 0.25, 32], [-0.6, 0.8, 20], [0.7, 0.7, 22]]) { ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(dx * 12, 22); ctx.quadraticCurveTo(dx * (12 + l * 0.6), 24 + dy * 4, dx * (12 + l), 26 + dy * 10); ctx.stroke(); }
    ctx.fillStyle = '#6a4a2c'; // batang
    ctx.beginPath(); ctx.moveTo(-20, 28); ctx.quadraticCurveTo(-14, 0, -18, -26); ctx.lineTo(18, -26); ctx.quadraticCurveTo(14, 0, 20, 28); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,25,12,0.5)'; ctx.lineWidth = 1.5;
    for (const dx of [-10, -3, 6, 12]) { ctx.beginPath(); ctx.moveTo(dx, 26); ctx.quadraticCurveTo(dx + 3, 0, dx - 2, -24); ctx.stroke(); }
    // tajuk
    const daun = murni ? ['#4f9a48', '#66b85a', '#7fd06a'] : kebal ? ['#2a3a30', '#33463a', '#3d5244'] : ['#3d5f45', '#4a6e50', '#5a7e5e'];
    for (const [dx, dy, r, w] of [[-28, -40, 22, 0], [26, -42, 22, 0], [0, -56, 28, 1], [-14, -62, 18, 2], [16, -60, 18, 2], [0, -36, 24, 1]]) {
      ctx.fillStyle = daun[w]; ctx.beginPath(); ctx.arc(dx + goyang, dy, r, 0, TAU); ctx.fill();
    }
    ctx.strokeStyle = murni ? '#8a6a3e' : '#6a5236'; ctx.lineWidth = 2; // akar gantung
    for (const dx of [-34, -24, 22, 32, -8, 10]) { const l = 26 + (Math.abs(dx) % 7) * 3; ctx.beginPath(); ctx.moveTo(dx + goyang, -34); ctx.quadraticCurveTo(dx + goyang + Math.sin(wkt + dx) * 3, -34 + l * 0.5, dx + goyang * 0.5, -34 + l); ctx.stroke(); }
    ctx.lineCap = 'butt';
    // wajah di batang
    if (tidur) {
      ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 2; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 7, -8, 3.5, 0.2, Math.PI - 0.2); ctx.stroke(); }
    } else {
      ctx.fillStyle = '#2e1c0c'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 7, -9, 4.5, 3.5, 0, 0, TAU); ctx.fill(); }
      ctx.fillStyle = murni ? '#ffd56a' : kebal ? '#b89ae8' : siap ? '#ff9a6a' : '#b9b4cc';
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 7, -9, 2, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#2e1c0c'; ctx.lineWidth = 2.2; ctx.beginPath();
      if (murni) ctx.arc(0, -1, 6, 0.3, Math.PI - 0.3); else { ctx.moveTo(-6, 3); ctx.quadraticCurveTo(0, -1, 6, 3); }
      ctx.stroke();
    }
    if (murni) for (let i = 0; i < 7; i++) { const a = wkt * 0.7 + i * 0.9; gambarKelip(Math.cos(a) * 40, -46 + Math.sin(a * 1.4) * 20, wkt * 4 + i); }
    else if (!tidur) { // kabut kelabu
      ctx.fillStyle = 'rgba(150,150,170,0.3)';
      for (let i = 0; i < 5; i++) { const a = wkt * 1.1 + i * 1.26; ctx.beginPath(); ctx.arc(Math.cos(a) * 34, -20 + Math.sin(a) * 18, 8, 0, TAU); ctx.fill(); }
    }
    if (kebal) { // Padamkan Cahaya: lingkaran gelap berputar, tak bisa dilukai
      ctx.strokeStyle = 'rgba(120,90,170,' + (0.55 + 0.3 * Math.sin(wkt * 7)) + ')'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) { const a = -wkt * 4 + i * 2.1; ctx.beginPath(); ctx.ellipse(0, -14, 52 - i * 5, 46 - i * 5, 0, a, a + 2.2); ctx.stroke(); }
    }
    if (siap > 0) { ctx.fillStyle = 'rgba(180,255,140,' + siap * 0.25 + ')'; ctx.beginPath(); ctx.arc(0, -30, 46, 0, TAU); ctx.fill(); }
  },
  // ---- Level 5 ----
  nasar(e, wkt, siap) {
    const kepak = Math.sin(wkt * 12 + e.animT * 2), naik = -12 + Math.sin(e.animT * 2.5) * 2;
    ctx.translate(0, naik);
    ctx.fillStyle = '#5a4430';
    for (const sx of [-1, 1]) { // sayap lebar berujung bulu jari
      ctx.beginPath(); ctx.moveTo(sx * 5, -2);
      ctx.quadraticCurveTo(sx * 16, -10 - kepak * 5, sx * 26, -3 - kepak * 6);
      for (let i = 0; i < 3; i++) ctx.lineTo(sx * (24 - i * 4), 2 - kepak * 3 + i);
      ctx.lineTo(sx * 8, 4); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#6e563c'; ctx.beginPath(); ctx.ellipse(0, 1, 8, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f1e4cc'; ctx.beginPath(); ctx.ellipse(0, -6, 6, 3.5, 0, 0, TAU); ctx.fill(); // kerah bulu
    const hx = Math.cos(e.hadap) * 2;
    ctx.fillStyle = '#e3a08a'; ctx.beginPath(); ctx.arc(hx, -10, 4.5, 0, TAU); ctx.fill(); // kepala botak
    ctx.fillStyle = '#e8c35a'; ctx.beginPath(); ctx.moveTo(hx - 1.5, -8); ctx.lineTo(hx + 1.5, -8); ctx.lineTo(hx, -3.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = siap ? '#ff7a4a' : '#2a1a10'; ctx.beginPath(); ctx.arc(hx - 2, -11, 1.1, 0, TAU); ctx.arc(hx + 2, -11, 1.1, 0, TAU); ctx.fill();
  },
  kalajengking(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1, langkah = Math.sin(e.animT * 14) * 1.5;
    ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 2;
    for (const sy of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-4 + i * 5, sy * 4 + 4); ctx.lineTo(-6 + i * 5 + (i % 2 ? langkah : -langkah), sy * 11 + 4); ctx.stroke(); }
    ctx.fillStyle = '#c47a34'; ctx.beginPath(); ctx.ellipse(0, 4, 11, 7, 0, 0, TAU); ctx.fill(); // badan
    ctx.strokeStyle = 'rgba(90,50,20,0.5)'; ctx.lineWidth = 1.2;
    for (const x of [-4, 1, 6]) { ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x, 10); ctx.stroke(); }
    // capit di depan
    ctx.fillStyle = '#b86c2a';
    for (const sy of [-1, 1]) { ctx.beginPath(); ctx.ellipse(ka * 15, 4 + sy * 6, 5, 3.5, 0, 0, TAU); ctx.fill(); }
    // ekor melengkung di atas punggung, ujungnya terangkat saat ancang-ancang
    const angkat = siap * 6;
    ctx.strokeStyle = '#c47a34'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-ka * 9, 3); ctx.quadraticCurveTo(-ka * 18, -12, -ka * 4 + ka * angkat, -16 - angkat); ctx.stroke();
    ctx.fillStyle = siap ? '#ff5a3a' : '#5a2a10'; ctx.beginPath(); ctx.arc(-ka * 4 + ka * angkat, -17 - angkat, 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a0a05'; ctx.beginPath(); ctx.arc(ka * 7, 1, 1.3, 0, TAU); ctx.arc(ka * 7, 6, 1.3, 0, TAU); ctx.fill();
  },
  ularPasir(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1, g = e.animT * 10;
    ctx.strokeStyle = '#c9a25a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-ka * 18, 6 + Math.sin(g) * 3);
    for (let i = 1; i <= 4; i++) ctx.lineTo(-ka * 18 + ka * i * 7, 6 + Math.sin(g + i * 1.3) * 3);
    ctx.stroke();
    ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 2; ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(-ka * 16, 6 + Math.sin(g) * 3); for (let i = 1; i <= 4; i++) ctx.lineTo(-ka * 16 + ka * i * 7, 6 + Math.sin(g + i * 1.3) * 3); ctx.stroke();
    ctx.setLineDash([]);
    const angkat = 6 + siap * 6; // kepala terangkat
    ctx.fillStyle = '#d6b06a'; ctx.beginPath(); ctx.ellipse(ka * 12, 2 - angkat, 7, 5.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = siap ? '#ff7a4a' : '#2a1a05'; ctx.beginPath(); ctx.arc(ka * 14, 0 - angkat, 1.4, 0, TAU); ctx.fill();
    if (siap > 0.3) { ctx.strokeStyle = '#d83a3a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(ka * 18, 3 - angkat); ctx.lineTo(ka * 23, 3 - angkat); ctx.stroke(); }
  },
  // Senja, Sfinks Pasir: badan singa keemasan, wajah bertudung bergaris, sayap kecil. Dirasuki = mata kelabu & kabut.
  senja(e, wkt, siap) {
    const tidur = e.boneka === 'tidur' && !e.bangun, murni = e.boneka === 'murni', terbang = !!e.kebal;
    if (terbang) { // Badai Senja: melayang di dalam pusaran pasir
      ctx.fillStyle = 'rgba(90,60,20,0.25)'; ctx.beginPath(); ctx.ellipse(0, 30, 30, 9, 0, 0, TAU); ctx.fill();
      ctx.translate(0, -18 + Math.sin(wkt * 3) * 4);
    }
    const sayap = terbang ? 1 : tidur ? 0.2 : 0.55 + Math.sin(e.animT * 2) * 0.05;
    ctx.fillStyle = murni ? '#f6dc8a' : '#d8b66a';
    for (const sx of [-1, 1]) { // sayap
      ctx.beginPath(); ctx.moveTo(sx * 10, -6);
      ctx.quadraticCurveTo(sx * (24 + sayap * 14), -26 - sayap * 14, sx * (30 + sayap * 16), -8 - sayap * 10);
      ctx.lineTo(sx * 22, 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(140,100,40,0.5)'; ctx.lineWidth = 1.3;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(sx * (14 + i * 4), -4); ctx.lineTo(sx * (24 + i * 4 + sayap * 10), -18 - sayap * 8 + i * 5); ctx.stroke(); }
    }
    // badan singa berbaring/berdiri
    ctx.fillStyle = '#c99a4e'; ctx.beginPath(); ctx.ellipse(0, 12, 30, 17, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ddb468'; ctx.beginPath(); ctx.ellipse(-4, 8, 22, 11, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c99a4e'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 13, 26, 8, 5, 0, 0, TAU); ctx.fill(); } // kaki depan
    ctx.strokeStyle = '#a77a38'; ctx.lineWidth = 1.2; for (const sx of [-1, 1]) for (const d of [-2, 1, 4]) { ctx.beginPath(); ctx.moveTo(sx * 13 + d, 28); ctx.lineTo(sx * 13 + d, 31); ctx.stroke(); }
    // kepala bertudung (nemes bergaris emas-biru)
    const hy = tidur ? -6 : -14, angguk = tidur ? 0 : Math.sin(e.animT * 1.5) * 1.2;
    ctx.fillStyle = '#e8c062';
    ctx.beginPath(); ctx.moveTo(-17, hy + 14 + angguk); ctx.lineTo(-14, hy - 10 + angguk); ctx.quadraticCurveTo(0, hy - 22 + angguk, 14, hy - 10 + angguk); ctx.lineTo(17, hy + 14 + angguk); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a6aa8'; ctx.lineWidth = 2.2;
    for (const yy of [-6, 0, 6, 12]) { ctx.beginPath(); ctx.moveTo(-15, hy + yy + angguk); ctx.lineTo(-11, hy + yy + angguk); ctx.moveTo(11, hy + yy + angguk); ctx.lineTo(15, hy + yy + angguk); ctx.stroke(); }
    ctx.fillStyle = '#e0b27a'; ctx.beginPath(); ctx.ellipse(0, hy + 1 + angguk, 10, 12, 0, 0, TAU); ctx.fill(); // wajah
    ctx.fillStyle = '#3a6aa8'; ctx.fillRect(-11, hy - 12 + angguk, 22, 3); // pita dahi
    ctx.fillStyle = murni ? '#ffe27a' : '#f2d27a'; ctx.beginPath(); ctx.arc(0, hy - 14 + angguk, 3, 0, TAU); ctx.fill(); // permata
    if (tidur) {
      ctx.strokeStyle = '#6a4a20'; ctx.lineWidth = 1.6; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * 4, hy - 1, 2.6, 0.2, Math.PI - 0.2); ctx.stroke(); }
    } else {
      ctx.fillStyle = murni ? '#8a5a10' : siap ? '#ff7a4a' : '#b9b4cc'; // dirasuki: mata kelabu
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 4, hy - 1 + angguk, 2.4, 1.7, 0, 0, TAU); ctx.fill(); }
      ctx.strokeStyle = '#6a4a20'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(-3, hy + 6 + angguk); ctx.lineTo(3, hy + 6 + angguk); ctx.stroke();
    }
    ctx.fillStyle = '#3a6aa8'; ctx.fillRect(-1.5, hy + 11 + angguk, 3, 6); // janggut bergaris
    if (!murni && !tidur) { // kabut kelabu berputar
      ctx.fillStyle = 'rgba(150,150,170,0.3)';
      for (let i = 0; i < 4; i++) { const a = wkt * 1.4 + i * 1.57; ctx.beginPath(); ctx.arc(Math.cos(a) * 30, 2 + Math.sin(a) * 14, 7, 0, TAU); ctx.fill(); }
    }
    if (terbang) { // pusaran pasir di sekeliling: tak bisa dilukai
      ctx.strokeStyle = 'rgba(236,206,140,' + (0.55 + 0.35 * Math.sin(wkt * 9)) + ')'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) { const a = wkt * 6 + i * 2.1; ctx.beginPath(); ctx.ellipse(0, 6, 42 - i * 4, 22 - i * 3, 0, a, a + 2.4); ctx.stroke(); }
    }
    if (siap > 0) { ctx.fillStyle = 'rgba(255,200,120,' + siap * 0.35 + ')'; ctx.beginPath(); ctx.ellipse(0, 8, 32, 22, 0, 0, TAU); ctx.fill(); }
  },
  // ---- Level 4 ----
  kelelawar(e, wkt, siap) {
    const kepak = Math.sin(wkt * 22 + e.animT * 3), naik = -9 + Math.sin(e.animT * 3) * 2;
    ctx.translate(0, naik);
    ctx.fillStyle = '#4a3a66';
    for (const sx of [-1, 1]) { // sayap selaput bergerigi
      ctx.beginPath(); ctx.moveTo(sx * 4, -2);
      ctx.quadraticCurveTo(sx * 12, -10 - kepak * 6, sx * 20, -4 - kepak * 7);
      ctx.lineTo(sx * 16, 1 - kepak * 3); ctx.lineTo(sx * 12, -1 - kepak * 2); ctx.lineTo(sx * 8, 3); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#6a5590'; ctx.beginPath(); ctx.ellipse(0, 0, 7, 7.5, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-5, -5); ctx.lineTo(-4, -11); ctx.lineTo(-1, -6); ctx.moveTo(5, -5); ctx.lineTo(4, -11); ctx.lineTo(1, -6); ctx.fill(); // telinga
    ctx.fillStyle = siap ? '#ff9a6a' : '#ffe27a'; ctx.beginPath(); ctx.arc(-2.6, -1.5, 1.6, 0, TAU); ctx.arc(2.6, -1.5, 1.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(-2, 2.5, 1.3, 2); ctx.fillRect(0.8, 2.5, 1.3, 2); // taring kecil
  },
  kumbang(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1, langkah = Math.sin(e.animT * 14) * 1.5;
    ctx.strokeStyle = '#2e2742'; ctx.lineWidth = 2;
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(sx * 7, 1 + i * 4); ctx.lineTo(sx * 14, 4 + i * 4 + (i % 2 ? langkah : -langkah)); ctx.stroke(); }
    ctx.fillStyle = '#3d3556'; ctx.beginPath(); ctx.ellipse(0, 4, 12, 10, 0, 0, TAU); ctx.fill(); // badan
    ctx.fillStyle = '#7fe3ff'; ctx.strokeStyle = '#2a86aa'; ctx.lineWidth = 1.2; // punggung kristal
    for (const [dx, h] of [[-5, 9], [0, 13], [5, 9]]) { ctx.beginPath(); ctx.moveTo(dx - 3, 2); ctx.lineTo(dx, 2 - h); ctx.lineTo(dx + 3, 2); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#2e2742'; ctx.beginPath(); ctx.arc(ka * 10, 0, 6, 0, TAU); ctx.fill(); // kepala
    ctx.strokeStyle = '#d6f8ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ka * 13, -2); ctx.lineTo(ka * (19 + siap * 4), -6 - siap * 3); ctx.stroke(); // tanduk
    ctx.fillStyle = siap ? '#ff9a6a' : '#ffe27a'; ctx.beginPath(); ctx.arc(ka * 12, -1, 1.5, 0, TAU); ctx.fill();
  },
  tunas(e, wkt, siap) {
    const gemuk = 1 + siap * 0.2, nyala = 0.5 + 0.5 * Math.sin(wkt * 4 + e.animT);
    ctx.fillStyle = '#5a5272'; ctx.beginPath(); ctx.ellipse(0, 8, 14, 6, 0, 0, TAU); ctx.fill(); // batu dasar
    ctx.fillStyle = 'rgba(160,240,255,' + (0.2 + nyala * 0.25 + siap * 0.4) + ')'; ctx.beginPath(); ctx.arc(0, -6, 16 * gemuk, 0, TAU); ctx.fill();
    for (const [dx, h, a, w] of [[-7, 14, -0.4, '#a28ff2'], [7, 13, 0.4, '#ef94e0'], [0, 22, 0, '#6fdcf5']]) {
      ctx.save(); ctx.translate(dx, 6); ctx.rotate(a); ctx.scale(gemuk, gemuk);
      ctx.fillStyle = w; ctx.strokeStyle = 'rgba(30,20,60,0.6)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-4, -h + 4); ctx.lineTo(0, -h); ctx.lineTo(4, -h + 4); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    mata(0, -2, Math.cos(e.hadap) * 1.2, 2.2);
  },
  // Cermin Kelabu: cermin oval berbingkai batu & kristal; permukaan kabut berputar, mata ungu (dirasuki)
  cermin(e, wkt, siap) {
    const tidur = e.boneka === 'tidur' && !e.bangun, retak = e.boneka === 'retak';
    ctx.fillStyle = '#4a4262'; ctx.beginPath(); ctx.ellipse(0, 26, 30, 9, 0, 0, TAU); ctx.fill(); // alas batu
    ctx.fillStyle = '#5d5578'; ctx.fillRect(-9, 12, 18, 14);
    ctx.fillStyle = '#8a82a8'; ctx.beginPath(); ctx.ellipse(0, -14, 27, 36, 0, 0, TAU); ctx.fill(); // bingkai
    ctx.strokeStyle = '#3d3556'; ctx.lineWidth = 2.5; ctx.stroke();
    for (const [dx, dy, h, a, w] of [[-14, -46, 12, -0.5, '#a28ff2'], [0, -50, 17, 0, '#6fdcf5'], [14, -46, 12, 0.5, '#ef94e0']]) { // mahkota kristal
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(a); ctx.fillStyle = w;
      ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-4, -h + 4); ctx.lineTo(0, -h); ctx.lineTo(4, -h + 4); ctx.lineTo(4, 0); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // permukaan
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -14, 21, 30, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = retak ? '#c9c4dc' : tidur ? '#2c283c' : '#4a4562'; ctx.fillRect(-22, -45, 44, 62);
    if (!retak) {
      ctx.strokeStyle = 'rgba(190,185,215,' + (tidur ? 0.15 : 0.35) + ')'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) { const a = wkt * (tidur ? 0.3 : 1.2) + i * 2.1; ctx.beginPath(); ctx.arc(Math.cos(a) * 5, -14 + Math.sin(a) * 8, 9 + i * 5, a, a + 2.2); ctx.stroke(); }
      const sosok = L && L.sosokCermin != null ? wkt - L.sosokCermin : 99;
      if (sosok < 2.2 && Math.sin(sosok * 40) > -0.4) { // sekilas: sosok berjubah kelabu di dalam cermin
        ctx.globalAlpha = Math.min(1, sosok * 3) * Math.max(0, 1 - (sosok - 1.6) / 0.6) * 0.85;
        ctx.fillStyle = '#16131f';
        ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(-11, -32, -10, -20); ctx.lineTo(-15, 16); ctx.lineTo(15, 16); ctx.lineTo(10, -20); ctx.quadraticCurveTo(11, -32, 0, -36); ctx.fill();
        ctx.fillStyle = '#b9a8ff'; ctx.beginPath(); ctx.arc(-3.5, -24, 1.4, 0, TAU); ctx.arc(3.5, -24, 1.4, 0, TAU); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    if (siap > 0) { ctx.fillStyle = 'rgba(255,255,255,' + siap * 0.6 + ')'; ctx.fillRect(-22, -45, 44, 62); }
    ctx.restore();
    if (retak) { // retakan dari tengah
      ctx.strokeStyle = '#5a5272'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (const [x1, y1, x2, y2] of [[0, -14, -12, -36], [0, -14, 15, -30], [0, -14, -18, 4], [0, -14, 10, 12], [-12, -36, -17, -30], [15, -30, 19, -18]]) { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
      ctx.stroke();
    } else if (tidur) {
      ctx.strokeStyle = '#8a7fd8'; ctx.lineWidth = 2; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 9 - 4, -18); ctx.lineTo(sx * 9 + 4, -18); ctx.stroke(); }
    } else { // mata ungu menyala
      ctx.fillStyle = siap ? '#ff9a6a' : '#c9a8ff';
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 9, -18, 4.5, 2.6, sx * 0.25, 0, TAU); ctx.fill(); }
    }
    if (e.kebal) { // memanggil bayangan: tak bisa dilukai
      ctx.strokeStyle = 'rgba(220,210,255,' + (0.5 + 0.4 * Math.sin(wkt * 9)) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -14, 31, 40, 0, 0, TAU); ctx.stroke();
    }
  },
  bayanganKsatria(e, wkt, siap) { gambarBayangan(e, wkt, siap); },
  bayanganPemanah(e, wkt, siap) { gambarBayangan(e, wkt, siap); },
  bayanganPenyihir(e, wkt, siap) { gambarBayangan(e, wkt, siap); },
  bayanganPenyembuh(e, wkt, siap) { gambarBayangan(e, wkt, siap); },
  // ---- Level 3 ----
  kepiting(e, wkt, siap, kecil) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1, langkah = Math.sin(e.animT * 16) * 2;
    if (kecil) ctx.scale(0.72, 0.72);
    ctx.strokeStyle = '#b83a22'; ctx.lineWidth = 2;
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { // kaki
      ctx.beginPath(); ctx.moveTo(sx * 8, 2 + i * 3); ctx.lineTo(sx * 15, 5 + i * 4 + (i % 2 ? langkah : -langkah)); ctx.stroke();
    }
    ctx.fillStyle = kecil ? '#ff8a5a' : '#e8553a';
    ctx.beginPath(); ctx.ellipse(0, 3, 12, 8.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.ellipse(-4, 0, 4, 2, -0.3, 0, TAU); ctx.fill();
    const angkat = siap * 6; // capit naik saat ancang-ancang
    for (const sx of [-1, 1]) {
      ctx.fillStyle = kecil ? '#ff8a5a' : '#e8553a';
      ctx.beginPath(); ctx.arc(sx * 13, -6 - angkat, 5 + siap * 1.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#7a2010'; ctx.beginPath(); ctx.moveTo(sx * 13, -6 - angkat); ctx.lineTo(sx * 18, -10 - angkat); ctx.lineTo(sx * 16, -4 - angkat); ctx.fill();
    }
    ctx.strokeStyle = '#b83a22'; ctx.lineWidth = 1.6; // mata bertangkai
    ctx.beginPath(); ctx.moveTo(-3, -3); ctx.lineTo(-4, -9); ctx.moveTo(3, -3); ctx.lineTo(4, -9); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-4, -10, 2.4, 0, TAU); ctx.arc(4, -10, 2.4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-4 + ka * 0.8, -10, 1.2, 0, TAU); ctx.arc(4 + ka * 0.8, -10, 1.2, 0, TAU); ctx.fill();
  },
  kepitingKecil(e, wkt, siap) { GAMBAR_MUSUH.kepiting(e, wkt, siap, true); },
  camar(e, wkt, siap) {
    const kepak = Math.sin(wkt * 14 + e.animT) * 0.6, naik = -8 + Math.sin(e.animT * 3) * 2;
    ctx.translate(0, naik);
    ctx.fillStyle = '#b9c3cc'; // sayap
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 10, -2, 12, 4, sx * (0.35 + kepak), 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#5a6670'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sx * 19, -2 - sx * kepak * 4, 4, 2.5, sx * (0.35 + kepak), 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 6.5, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(Math.cos(e.hadap) * 4, -4, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffb32a'; const bx = Math.cos(e.hadap) * 8; // paruh
    ctx.beginPath(); ctx.moveTo(bx, -5); ctx.lineTo(bx + Math.cos(e.hadap) * (5 + siap * 2), -3); ctx.lineTo(bx, -2); ctx.fill();
    ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(Math.cos(e.hadap) * 5, -5, 1.2, 0, TAU); ctx.fill();
  },
  kerang(e, wkt, siap) {
    const buka = 0.25 + siap * 0.5 + Math.max(0, Math.sin(e.animT * 2)) * 0.1;
    ctx.fillStyle = '#e895b0'; // cangkang bawah
    ctx.beginPath(); ctx.ellipse(0, 4, 16, 9, 0, 0, Math.PI); ctx.lineTo(-16, 4); ctx.fill();
    ctx.fillStyle = '#ffe6ef'; ctx.beginPath(); ctx.ellipse(0, 4, 13, 7 * buka + 1, 0, 0, TAU); ctx.fill(); // isi
    mata(0, 4, Math.cos(e.hadap) * 1.2, 2.2);
    ctx.save(); ctx.translate(0, 4); ctx.rotate(-buka * 0.6); // cangkang atas berpengaruh membuka
    ctx.fillStyle = '#c89bd6'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 11, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(120,70,140,0.5)'; ctx.lineWidth = 1.4;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(a) * 15, -Math.cos(a) * 10); ctx.stroke(); }
    ctx.restore();
  },
  tirta(e, wkt, siap) {
    const dalam = e.kebal || (e.boneka === 'tidur' && !e.bangun), murni = e.boneka === 'murni';
    const kayuh = dalam ? 0 : Math.sin(e.animT * 3) * 0.25;
    if (dalam) ctx.translate(0, 6);
    // sirip (tersembunyi saat di dalam cangkang)
    if (!dalam) {
      ctx.fillStyle = '#7fae7a';
      for (const [x, y, rx, ry, a] of [[-36, -8, 15, 7, -0.5 - kayuh], [36, -8, 15, 7, 0.5 + kayuh], [-30, 22, 11, 6, 0.6 + kayuh], [30, 22, 11, 6, -0.6 - kayuh]]) {
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, TAU); ctx.fill();
      }
    }
    // kepala (di belakang cangkang bila menghadap ke atas)
    const kepala = !dalam, hx = Math.cos(e.hadap) * (34 + siap * 8), hy = Math.sin(e.hadap) * (24 + siap * 6) + 4, blk = Math.sin(e.hadap) < -0.3;
    const gambarKepala = () => {
      ctx.fillStyle = '#8fbf8a'; ctx.beginPath(); ctx.arc(hx, hy, 15, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(40,70,40,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
      if (blk) return;
      const mataW = murni ? '#2a3a2a' : siap ? '#ff7a4a' : '#b9a8ff';
      for (const sx of [-1, 1]) {
        ctx.fillStyle = mataW; ctx.beginPath(); ctx.arc(hx + sx * 6, hy - 2, 3, 0, TAU); ctx.fill();
        ctx.fillStyle = '#f4f4f0'; ctx.beginPath(); ctx.ellipse(hx + sx * 7, hy - 7, 5, 2.4, sx * 0.3, 0, TAU); ctx.fill(); // alis putih lebat
      }
      ctx.strokeStyle = '#4a6a40'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(hx, hy + 4, 4, 0.2, Math.PI - 0.2); ctx.stroke();
    };
    if (kepala && blk) gambarKepala();
    // cangkang: kubah hijau berkeping, karang & teritip
    ctx.fillStyle = '#3f6a4a'; ctx.beginPath(); ctx.ellipse(0, 4, 42, 33, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5f8f6a'; ctx.beginPath(); ctx.ellipse(0, 0, 38, 29, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7aa883';
    const keping = (cx, cy, r) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8); } ctx.closePath(); ctx.fill(); };
    keping(0, -2, 11);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; keping(Math.cos(a) * 22, -2 + Math.sin(a) * 15, 8); }
    for (const [x, y, r, w] of [[-20, -14, 6, '#ff8f7a'], [-14, -18, 4, '#ffb06a'], [22, 8, 5, '#ff8fb8'], [26, 2, 3.5, '#ff8f7a'], [4, 18, 4, '#ffd06a']]) {
      ctx.fillStyle = w; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#e6e0cf'; for (const [x, y] of [[10, -16], [-26, 6], [16, 16]]) { ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill(); }
    if (dalam && e.kebal) { // kilau: tak bisa dilukai
      ctx.strokeStyle = 'rgba(220,240,255,' + (0.5 + 0.4 * Math.sin(wkt * 9)) + ')'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 0, 44, 35, 0, 0, TAU); ctx.stroke();
    }
    if (kepala && !blk) gambarKepala();
  },
  // sarang tawon: kerucut bergaris menggantung, lubang gelap; berdenyut saat melahirkan tawon
  sarang(e, wkt, siap) {
    const dy = e.denyut > 0 ? Math.sin(e.denyut / 0.35 * Math.PI) * 0.12 : 0;
    ctx.scale(1 + dy, 1 + dy);
    ctx.fillStyle = '#7a4f2a'; ctx.fillRect(-2, -26, 4, 10); // tangkai
    const lapis = [[-14, 13, '#d9a43a'], [-6, 16, '#c88f2c'], [2, 15, '#d9a43a'], [9, 11, '#c88f2c']];
    for (const [y, r, w] of lapis) { ctx.fillStyle = e.tidur ? '#b49a6a' : w; ctx.beginPath(); ctx.ellipse(0, y, r, 6, 0, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = 'rgba(90,55,20,0.5)'; ctx.lineWidth = 1.5;
    for (const [y, r] of lapis) { ctx.beginPath(); ctx.ellipse(0, y + 3, r * 0.92, 3, 0, 0.15, Math.PI - 0.15); ctx.stroke(); }
    ctx.fillStyle = '#3a2410'; ctx.beginPath(); ctx.ellipse(0, 2, 4.5, 3.6, 0, 0, TAU); ctx.fill();
  },
  tawon(e, wkt, siap) {
    const kepak = Math.sin(wkt * 40 + e.animT) * 0.5;
    const naik = -6 + Math.sin(e.animT * 4) * 2;
    ctx.translate(0, naik);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(-5, -8, 6, 3.5 + kepak, -0.6, 0, TAU); ctx.ellipse(5, -8, 6, 3.5 - kepak, 0.6, 0, TAU); ctx.fill();
    ctx.save(); ctx.rotate(e.hadap);
    ctx.fillStyle = '#ffcf2a';
    ctx.beginPath(); ctx.ellipse(0, 0, 11, 7.5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3a2a20';
    ctx.fillRect(-5, -7, 3, 14); ctx.fillRect(1, -7, 3, 14);
    ctx.beginPath(); ctx.moveTo(-11, -2); ctx.lineTo(-17 - siap * 4, 0); ctx.lineTo(-11, 2); ctx.fill();
    ctx.restore();
    mata(Math.cos(e.hadap) * 5, -3 + Math.sin(e.hadap) * 3, Math.cos(e.hadap), 2);
  },
  rajaGoblin(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1;
    ctx.scale(1.9, 1.9);
    // jubah
    ctx.fillStyle = '#b8323f';
    ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(10, -3); ctx.lineTo(13, 12); ctx.lineTo(-13, 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9a6a3a';
    ctx.beginPath(); ctx.ellipse(0, 5, 9, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7fb84a';
    ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(-18, -14); ctx.lineTo(-7, -4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -9); ctx.lineTo(18, -14); ctx.lineTo(7, -4); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -7, 9, 0, TAU); ctx.fill();
    mata(ka * 1.5, -8, ka * 1.2, 2.2);
    ctx.fillStyle = '#fff'; ctx.fillRect(-3 + ka * 1.5, -2, 2, 2); ctx.fillRect(1 + ka * 1.5, -2, 2, 2);
    // mahkota
    ctx.fillStyle = '#ffd24a';
    ctx.beginPath(); ctx.moveTo(-7, -13); ctx.lineTo(-7, -20); ctx.lineTo(-3.5, -16); ctx.lineTo(0, -21); ctx.lineTo(3.5, -16); ctx.lineTo(7, -20); ctx.lineTo(7, -13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff5a7a'; ctx.beginPath(); ctx.arc(0, -15, 1.5, 0, TAU); ctx.fill();
    // gada besar (berputar saat ancang-ancang putar)
    const putar = e.aksi && e.aksi.nama === 'putar' ? e.aksi.t * 14 : 0;
    ctx.save(); ctx.rotate(e.hadap - siap * 1.5 + putar);
    ctx.fillStyle = '#7a4f2a'; ctx.fillRect(6, -2, 15, 4);
    ctx.fillStyle = '#8d8579'; ctx.beginPath(); ctx.arc(22, 0, 6, 0, TAU); ctx.fill();
    ctx.restore();
  },
  lendir(e, wkt, siap) {
    const lonjong = siap ? 1 + siap * 0.35 : 1 + Math.max(0, Math.sin(e.lompatT * TAU)) * -0.15;
    const sx = lonjong, sy = 1 / lonjong;
    ctx.fillStyle = '#7ed957';
    ctx.beginPath(); ctx.ellipse(0, 4 - (sy - 1) * 8, 14 * sx, 12 * sy, 0, Math.PI, 0); ctx.lineTo(14 * sx, 8); ctx.lineTo(-14 * sx, 8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4fa63a'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(-6, -4, 3, 2, -0.5, 0, TAU); ctx.fill();
    mata(0, 0, Math.cos(e.hadap) * 1.5, 2.6);
  },
  goblin(e, wkt, siap) {
    const ka = Math.cos(e.hadap) >= 0 ? 1 : -1;
    const goyang = Math.sin(e.animT * 10) * 1.5;
    ctx.fillStyle = '#9a6a3a';
    ctx.beginPath(); ctx.ellipse(0, 5, 9, 8, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8fc45a';
    ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(-18, -13 + goyang); ctx.lineTo(-7, -4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8, -9); ctx.lineTo(18, -13 - goyang); ctx.lineTo(7, -4); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -7, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5f8f3a'; ctx.lineWidth = 1.2; ctx.stroke();
    mata(ka * 1.5, -8, ka * 1.2, 2.4);
    ctx.fillStyle = '#5f3a2a'; ctx.fillRect(-3 + ka * 1.5, -2, 6, 1.5);
    // pentungan
    ctx.save(); ctx.rotate(e.hadap - siap * 1.8);
    ctx.fillStyle = '#7a4f2a'; ctx.fillRect(6, -2, 14, 4);
    ctx.beginPath(); ctx.arc(21, 0, 4.5, 0, TAU); ctx.fill();
    ctx.restore();
  },
  jamur(e, wkt, siap) {
    const gemuk = 1 + siap * 0.25;
    ctx.fillStyle = '#f6ecd8';
    ctx.fillRect(-6, -2, 12, 12);
    ctx.fillStyle = '#e8483f';
    ctx.beginPath(); ctx.ellipse(0, -4, 16 * gemuk, 11 * gemuk, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-7, -9, 3, 0, TAU); ctx.arc(5, -11, 2.5, 0, TAU); ctx.arc(9, -5, 2, 0, TAU); ctx.fill();
    mata(0, 4, Math.cos(e.hadap) * 1.2, 2.2);
  },
  golem(e, wkt, siap) {
    const naik = siap * 10;
    // lengan
    ctx.fillStyle = '#8d8579';
    ctx.beginPath(); ctx.arc(-34, 6 - naik, 13, 0, TAU); ctx.arc(34, 6 - naik, 13, 0, TAU); ctx.fill();
    // badan batu
    ctx.fillStyle = '#a39b8e';
    ctx.beginPath(); ctx.ellipse(0, 4, 32, 28, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6e675d'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#8d8579';
    ctx.beginPath(); ctx.arc(-12, 14, 6, 0, TAU); ctx.arc(14, 18, 5, 0, TAU); ctx.fill();
    // lumut & bunga
    ctx.fillStyle = '#6cb84a';
    ctx.beginPath(); ctx.ellipse(0, -20, 26, 10, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(-34, -2 - naik, 7, 0, TAU); ctx.arc(34, -2 - naik, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd1e6';
    ctx.beginPath(); ctx.arc(-10, -24, 3, 0, TAU); ctx.arc(12, -22, 3, 0, TAU); ctx.fill();
    // mata bercahaya
    const nyala = siap ? '#ff7a4a' : '#7fffd0';
    ctx.fillStyle = nyala;
    ctx.beginPath(); ctx.arc(-9, -4, 4, 0, TAU); ctx.arc(9, -4, 4, 0, TAU); ctx.fill();
  },
};

function gambarNyawaMusuh(e) {
  if (e.d.tanpaBar) return; // Arka terbelenggu (Lv11): tanpa bar HP
  if (e.d.bos) {
    const w = 120, x = e.x - w / 2, y = e.y - e.r - 26;
    ctx.fillStyle = 'rgba(40,40,40,0.6)'; ctx.fillRect(x - 2, y - 2, w + 4, 10);
    ctx.fillStyle = '#ff7a4a'; ctx.fillRect(x, y, w * Math.max(0, e.hp) / e.hpMax, 6);
    ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    teksTepi(e.d.nama, e.x, y - 10, '#fff', 'rgba(60,40,20,0.85)', 3);
    if (e.kebal) gambarIkonPerisai(x + w + 12, y + 3, 7); // di dalam cangkang: kebal
    return;
  }
  if (e.hp >= e.hpMax) return;
  const w = 22, x = e.x - w / 2, y = e.y - e.r - 8;
  ctx.fillStyle = 'rgba(40,40,40,0.5)'; ctx.fillRect(x - 1, y - 1, w + 2, 5);
  ctx.fillStyle = '#ff9a3a'; ctx.fillRect(x, y, w * Math.max(0, e.hp) / e.hpMax, 3);
}

// ---------- proyektil & efek ----------
function gambarLidahApi(x, y, r, biru) {
  ctx.fillStyle = biru ? '#398bfa' : '#f27531';
  ctx.strokeStyle = biru ? '#254e9a' : '#8e472e'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(x, y - r * 1.6);
  ctx.quadraticCurveTo(x + r * 1.65, y, x + r * 0.55, y + r * 0.55);
  ctx.quadraticCurveTo(x - r * 1.35, y + r, x - r * 0.88, y - r * 0.45);
  ctx.quadraticCurveTo(x - r * 0.12, y - r * 0.1, x, y - r * 1.6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = biru ? '#bcf4ff' : '#fff296';
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.4, r * 0.54, 0, 0, TAU); ctx.fill();
}

function gambarPeluru(b) {
  if (gambarPeluruWarisan(b)) return; // warisan.js
  const a = Math.atan2(b.vy, b.vx);
  if (b.dipantulkan || b.dibelokkan) {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    ctx.strokeStyle = b.dipantulkan ? 'rgba(92,238,255,0.7)' : 'rgba(255,205,103,0.75)';
    ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-28, 0); ctx.lineTo(4, 0); ctx.stroke();
    ctx.strokeStyle = '#fffbed'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  if (b.jenis === 'panah') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    if (b.kristal) {
      ctx.strokeStyle = '#194f9e'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-21, 0); ctx.lineTo(11, 0); ctx.stroke();
      ctx.strokeStyle = '#62efff'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#e0fcff'; ctx.beginPath();
      ctx.moveTo(18, 0); ctx.lineTo(6, -6); ctx.lineTo(2, 0); ctx.lineTo(6, 6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#197bb1'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#a9faff'; ctx.fillRect(-18, -4, 6, 8);
    } else {
      const panjang = b.emas || b.tajam ? 17 : 11, warna = b.emas ? '#ffda71' : b.ganda ? '#eac7ff' : '#eea052';
      ctx.beginPath(); ctx.moveTo(-panjang, 0); ctx.lineTo(8, 0);
      ctx.strokeStyle = '#664831'; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.strokeStyle = b.emas || b.tajam ? '#fff0ba' : '#b88045'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = b.tajam ? '#d3f1ff' : '#e4e7f5';
      ctx.beginPath(); ctx.moveTo(b.tajam ? 14 : 11, 0); ctx.lineTo(4, -4); ctx.lineTo(4, 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = warna; ctx.beginPath(); ctx.moveTo(-panjang + 1, -4); ctx.lineTo(-panjang + 8, 0);
      ctx.lineTo(-panjang + 1, 4); ctx.lineTo(-panjang - 2, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  } else if (b.jenis === 'api') {
    const r = b.besar ? 10 : b.beruntun ? 6.5 : 7, panjang = b.beruntun ? 25 : r * 2.4;
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    ctx.fillStyle = b.biru ? 'rgba(67,142,250,0.68)' : 'rgba(255,143,54,0.7)';
    ctx.beginPath(); ctx.moveTo(-panjang, 0); ctx.quadraticCurveTo(-r, -r, 1, -r);
    ctx.lineTo(1, r); ctx.quadraticCurveTo(-r, r, -panjang, 0); ctx.fill();
    gambarLidahApi(0, 0, r, b.biru);
    if (b.beruntun) gambarBintang(-panjang * 0.58, 0, 3, b.biru ? '#b7ecff' : '#ffe8a1');
    ctx.restore();
  } else if (b.jenis === 'mentari') { // Gelombang Mentari: bulan sabit cahaya putih-emas tegak lurus arah gerak
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.lineCap = 'round';
    for (const [w, c] of [[14, 'rgba(255,214,102,0.35)'], [8, 'rgba(255,236,150,0.85)'], [3, '#fffdf0']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(-b.r * 0.6, 0, b.r, -1.05, 1.05); ctx.stroke();
    }
    gambarBintang(b.r * 0.4, 0, 5, '#fffdf0');
    ctx.restore();
  } else if (b.jenis === 'tombak') { // Tombak Cahaya
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    ctx.fillStyle = '#996b39';
    ctx.beginPath(); ctx.moveTo(-38, 0); ctx.lineTo(-12, -5); ctx.lineTo(2, -5);
    ctx.lineTo(6, -10); ctx.lineTo(22, 0); ctx.lineTo(6, 10); ctx.lineTo(2, 5); ctx.lineTo(-12, 5);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff2a3'; ctx.fillRect(-27, -2.6, 33, 5.2);
    ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(6, -7); ctx.lineTo(4, 0); ctx.lineTo(6, 7); ctx.closePath(); ctx.fill();
    gambarBintang(10, 0, 4, '#fffdf2');
    ctx.restore();
  } else if (b.jenis === 'bolaBos') { // bola bercahaya umum (tembakKipas, data-musuh.js)
    ctx.globalAlpha = 0.35; ctx.fillStyle = b.warna || '#c06060'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = b.warna || '#c06060'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill();
    ctx.fillStyle = b.inti || '#ffffff'; ctx.beginPath(); ctx.arc(b.x - b.r * 0.25, b.y - b.r * 0.25, b.r * 0.45, 0, TAU); ctx.fill();
  } else if (b.jenis === 'air') { // tetes air (Kerang Sembur)
    ctx.fillStyle = 'rgba(120,200,255,0.4)'; ctx.beginPath(); ctx.arc(b.x, b.y, 8, 0, TAU); ctx.fill();
    ctx.fillStyle = '#5cb8f0'; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8f8ff'; ctx.beginPath(); ctx.arc(b.x - 1.5, b.y - 1.5, 1.8, 0, TAU); ctx.fill();
  } else if (b.jenis === 'sinar') {
    if (b.terang) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.lineCap = 'round';
      ctx.strokeStyle = b.kePemain ? '#5fbca1' : b.kasih ? '#df89af' : '#c49a46'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-19, 0); ctx.lineTo(0, 0); ctx.stroke();
      ctx.strokeStyle = '#fff4ad'; ctx.lineWidth = 2.4; ctx.stroke();
      gambarBintang(0, 0, b.kasih ? 6 : 5.3, '#fffde1');
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(255,240,150,0.5)'; ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(b.x, b.y, 3.5, 0, TAU); ctx.fill();
    }
  } else if (b.jenis === 'pusaran') { // pusaran pasir Senja: corong debu berputar
    const wkt = performance.now() / 1000;
    ctx.fillStyle = 'rgba(120,80,30,0.25)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 10, 14, 5, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const lebar = 6 + i * 3.5, y = b.y + 6 - i * 7, s = wkt * 9 + i;
      ctx.strokeStyle = i % 2 ? 'rgba(236,206,140,0.9)' : 'rgba(196,150,82,0.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(b.x + Math.sin(s) * 2, y, lebar, lebar * 0.35, 0, s % TAU, s % TAU + 4.4); ctx.stroke();
    }
  } else if (b.jenis === 'salju') { // bola salju Manusia Salju
    ctx.fillStyle = 'rgba(80,110,140,0.25)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 10, 7, 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#9ab8d2'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(b.x, b.y, 7.5, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dbe9f5'; ctx.beginPath(); ctx.arc(b.x + 2, b.y + 2, 3, 0, TAU); ctx.fill();
  } else if (b.jenis === 'duri') { // duri es Landak Es
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    ctx.fillStyle = '#bfe8fa'; ctx.strokeStyle = '#4f9cc4'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-5, -3); ctx.lineTo(-5, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  } else if (b.jenis === 'lumpur') { // gumpalan lumpur Katak Lumpur
    ctx.fillStyle = 'rgba(60,45,25,0.3)'; ctx.beginPath(); ctx.ellipse(b.x, b.y + 9, 7, 3, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#6a5434'; ctx.beginPath(); ctx.arc(b.x, b.y, 7, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a7048'; ctx.beginPath(); ctx.arc(b.x - 2, b.y - 2, 3, 0, TAU); ctx.fill();
  } else if (b.jenis === 'biji') { // biji keras Beringin
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    ctx.fillStyle = 'rgba(200,255,150,0.3)'; ctx.beginPath(); ctx.ellipse(-3, 0, 12, 7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a5a2e'; ctx.strokeStyle = '#4a2e14'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 4.5, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#6fae4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-11, -3); ctx.stroke();
    ctx.restore();
  } else if (b.jenis === 'serpih') { // serpihan Tunas Kristal
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    ctx.fillStyle = 'rgba(160,240,255,0.35)'; ctx.beginPath(); ctx.ellipse(-4, 0, 12, 6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#7fe3ff'; ctx.strokeStyle = '#2a86aa'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(0, -4.5); ctx.lineTo(-8, 0); ctx.lineTo(0, 4.5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8fbff'; ctx.fillRect(-3, -1.2, 8, 2.4);
    ctx.restore();
  } else if (b.jenis === 'bayang') { // panah/sinar kelabu salinan bayangan
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    if (b.panah) {
      ctx.strokeStyle = '#3d3556'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(7, 0); ctx.stroke();
      ctx.fillStyle = '#c9c4dc'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(4, -4); ctx.lineTo(4, 4); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(150,140,190,0.4)'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = '#d6d0ea'; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  } else if (b.jenis === 'spora') {
    ctx.fillStyle = 'rgba(200,90,255,0.35)'; ctx.beginPath(); ctx.arc(b.x, b.y, 10, 0, TAU); ctx.fill();
    ctx.fillStyle = '#b25ae8'; ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#f0c8ff'; ctx.beginPath(); ctx.arc(b.x - 2, b.y - 2, 2, 0, TAU); ctx.fill();
  }
}
// Meteor jatuh makin cepat (k²) dan menyentuh tanah tepat saat kerusakannya dihitung.
function gambarBolaMeteor(f) {
  const jeda = f.jeda || 0;
  if (f.t < jeda) return;
  const k = (f.t - jeda) / (f.tMax - jeda), h = (1 - k * k) * 300;
  const x = f.x + h * 0.45, y = f.y - h, besar = f.besar ? 1.45 : 1, biru = f.biru;
  ctx.lineCap = 'round';
  ctx.strokeStyle = biru ? 'rgba(60,140,255,0.45)' : 'rgba(255,140,40,0.45)'; ctx.lineWidth = 14 * besar;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 45 * besar, y - 100 * besar); ctx.stroke();
  ctx.strokeStyle = biru ? 'rgba(200,235,255,0.6)' : 'rgba(255,230,140,0.6)'; ctx.lineWidth = 5 * besar;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 25 * besar, y - 55 * besar); ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = biru ? 'rgba(60,140,255,0.5)' : 'rgba(255,150,40,0.5)'; ctx.beginPath(); ctx.arc(x, y, 17 * besar, 0, TAU); ctx.fill();
  ctx.fillStyle = biru ? '#4c75bc' : '#a64030'; ctx.strokeStyle = biru ? '#a9edff' : '#ffd17c'; ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + k, r = besar * (i % 2 ? 11 : 13);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  gambarBintang(x, y, 7 * besar, biru ? '#d9fcff' : '#fff3ac');
}
function gambarEfek(f) {
  const k = f.t / f.tMax;
  if (gambarEfekWarisan(f, k)) return; // warisan.js
  if (f.jenis === 'tebas') {
    gambarJejakTebas(f, k);
  } else if (f.jenis === 'aura' || f.jenis === 'gelombangPulih') {
    const p = f.ikut || f;
    ctx.strokeStyle = 'rgba(150,240,165,' + (0.6 * (1 - k)) + ')'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, f.r * (0.3 + k * 0.7), 0, TAU); ctx.stroke();
  } else if (f.jenis === 'putar') {
    const p = f.ikut;
    const r = f.r * (f.tarik ? 1 - k * 0.62 : 0.56 + k * 0.44), a = k * (f.tarik ? -6 : 8);
    ctx.save(); ctx.globalAlpha = 1 - k;
    const n = f.tarik ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const sudut = a + i * TAU / n;
      ctx.beginPath(); ctx.arc(p.x, p.y, r, sudut, sudut + (f.tarik ? 1.45 : 2.55));
      ctx.strokeStyle = f.tarik ? '#184f66' : f.daun ? '#3f6b34' : '#385d85'; ctx.lineWidth = 11 - k * 6; ctx.stroke();
      ctx.strokeStyle = f.tarik ? '#83f5e9' : f.biru ? '#a3d7ff' : f.emas ? '#ffe39a' : f.daun ? '#a8e07a' : '#f3f7ff'; ctx.lineWidth = 6 - k * 3; ctx.stroke();
      if (f.tarik) {
        const t = sudut + 0.7, x = p.x + Math.cos(t) * r, y = p.y + Math.sin(t) * r;
        ctx.beginPath(); ctx.moveTo(x - Math.sin(t) * 7, y + Math.cos(t) * 7);
        ctx.lineTo(x - Math.cos(t) * 12, y - Math.sin(t) * 12);
        ctx.lineTo(x + Math.sin(t) * 7, y - Math.cos(t) * 7); ctx.stroke();
      }
    }
    ctx.restore();
  } else if (f.jenis === 'tangkis') {
    gambarTangkis(f, k);
  } else if (f.jenis === 'kawah') {
    ctx.save(); ctx.globalAlpha = Math.min(1, (1 - k) * 3);
    ctx.fillStyle = f.biru ? 'rgba(28,47,98,0.54)' : 'rgba(111,64,53,0.48)';
    ctx.strokeStyle = f.biru ? '#5d90bc' : '#9b6949'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = f.biru ? '#83c9f3' : '#ffc36f'; ctx.lineWidth = 2.3;
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6, r = f.r;
      const x = f.x + Math.cos(a) * r * 0.25, y = f.y + Math.sin(a) * r * 0.25;
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a + 0.36) * r * 0.36, y + Math.sin(a + 0.36) * r * 0.36);
      ctx.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r); ctx.stroke();
      const d = r * (0.46 + (i % 2) * 0.34);
      gambarLidahApi(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 4 + (Math.sin(f.t * 11 + i) + 1) * 2, f.biru);
    }
    ctx.restore();
  } else if (f.jenis === 'berkah') {
    const p = f;
    ctx.fillStyle = 'rgba(140,255,150,' + (0.3 * (1 - k)) + ')';
    ctx.beginPath(); ctx.arc(p.x, p.y, f.r * (0.4 + k * 0.6), 0, TAU); ctx.fill();
    const r = f.r * (0.4 + k * 0.6);
    ctx.strokeStyle = 'rgba(80,220,110,' + (1 - k) + ')'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke();
    if (f.limpah) {
      ctx.save(); ctx.globalAlpha = 1 - k;
      for (let i = 0; i < 9; i++) {
        const a = i * TAU / 9 + k * 0.4;
        gambarDaun(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 7, a + Math.PI / 3, '#ffd1e9');
      }
      ctx.restore();
    }
  } else if (f.jenis === 'meteor') {
    const jeda = f.jeda || 0, maju = Math.max(0, (f.t - jeda) / (f.tMax - jeda));
    ctx.fillStyle = 'rgba(71,122,214,' + (0.12 + 0.18 * maju) + ')';
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#96dbff'; ctx.lineWidth = f.t >= jeda ? 2.5 : 1.5;
    if (f.t < jeda) ctx.setLineDash([5, 6]);
    ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * maju * maju, 0, TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(20,20,40,' + (0.45 * maju) + ')';
    ctx.beginPath(); ctx.ellipse(f.x, f.y, 6 + 14 * maju, 3 + 6 * maju, 0, 0, TAU); ctx.fill();
    for (let i = 0; i < f.urutan; i++) {
      gambarBintang(f.x + (i - (f.urutan - 1) / 2) * 9, f.y - f.r * 0.5, 4, '#c1eeff');
    }
  } else if (f.jenis === 'dentum') {
    // benturan meteor: kilat putih, gelombang kejut, cincin api
    if (k < 0.25) {
      ctx.fillStyle = 'rgba(255,250,220,' + (0.85 * (1 - k / 0.25)) + ')';
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.6 + k * 1.6), 0, TAU); ctx.fill();
    }
    ctx.fillStyle = (f.biru ? 'rgba(50,120,255,' : 'rgba(255,120,30,') + (0.45 * (1 - k)) + ')';
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.5 + k * 0.6), 0, TAU); ctx.fill();
    ctx.strokeStyle = (f.biru ? 'rgba(190,230,255,' : 'rgba(255,220,120,') + (1 - k) + ')'; ctx.lineWidth = 8 * (1 - k) + 1;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.6 + k * 0.7), 0, TAU); ctx.stroke();
  } else if (f.jenis === 'kabur') {
    gambarKabur(f, performance.now() / 1000);
  } else if (f.jenis === 'ledak') {
    ctx.fillStyle = (f.biru ? 'rgba(70,150,255,' : 'rgba(255,170,60,') + (0.5 * (1 - k)) + ')';
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.4 + k * 0.6), 0, TAU); ctx.fill();
    ctx.strokeStyle = (f.biru ? 'rgba(167,221,255,' : 'rgba(255,225,150,') + (1 - k) + ')';
    ctx.lineWidth = 4 * (1 - k) + 1; ctx.stroke();
  } else gambarEfekLain(f, k);
}
function gambarJejakTebas(f, k) {
  const pudar = 1 - k, r = f.r * (f.balik ? 0.97 - k * 0.25 : 0.69 + k * 0.31);
  ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = pudar; ctx.lineCap = 'round';
  if (f.petir) {
    ctx.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + Math.sin(i * 2.4) * 0.1 + k;
      const d = r * (0.96 + Math.sin(i * 2.5) * 0.12 + Math.cos(i * 1.5) * 0.07);
      ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    ctx.closePath(); ctx.strokeStyle = '#a35a1e'; ctx.lineWidth = 10; ctx.stroke();
    ctx.strokeStyle = '#ffe868'; ctx.lineWidth = 5.5; ctx.stroke();
    ctx.strokeStyle = '#fffac6'; ctx.lineWidth = 2.1; ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + k * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.88, Math.sin(a) * r * 0.88);
      ctx.lineTo(Math.cos(a - 0.18) * r * 1.01, Math.sin(a - 0.18) * r * 1.01);
      ctx.lineTo(Math.cos(a + 0.07) * r * 1.2, Math.sin(a + 0.07) * r * 1.2); ctx.stroke();
      gambarBintang(Math.cos(a + 0.07) * r * 1.2, Math.sin(a + 0.07) * r * 1.2, 5 * pudar + 2, '#fff2a2');
    }
  } else {
    const sapu = f.busur * (0.42 + k * 0.58), kiri = f.a - f.busur / 2, kanan = f.a + f.busur / 2;
    ctx.beginPath(); ctx.arc(0, 0, r, f.balik ? kanan - sapu : kiri, f.balik ? kanan : kiri + sapu);
    ctx.strokeStyle = f.balik ? '#704e90' : '#456480'; ctx.lineWidth = 10 - k * 5; ctx.stroke();
    ctx.strokeStyle = f.balik ? '#eac3ff' : f.kilau ? '#a9eaff' : '#fff'; ctx.lineWidth = 6 - k * 3; ctx.stroke();
  }
  ctx.restore();
}

// Ombak Tirta meninggalkan jalur air surut di belakang gelombang.
function gambarOmbak(f, k) {
  const g = f.g, a = Math.atan2(g.by - g.ay, g.bx - g.ax), l = Math.hypot(g.bx - g.ax, g.by - g.ay), w = g.lebar;
  const x = l * Math.min(1, k * 1.15), ekor = Math.min(x, 140);
  ctx.save(); ctx.translate(g.ax, g.ay); ctx.rotate(a);
  ctx.beginPath(); ctx.rect(0, -w / 2, l, w); ctx.clip();
  ctx.globalAlpha = Math.min(1, (1 - k) * 3);
  const gr = ctx.createLinearGradient(x - ekor, 0, x, 0);
  gr.addColorStop(0, 'rgba(92,195,234,0)'); gr.addColorStop(1, 'rgba(92,195,234,0.7)');
  ctx.fillStyle = gr; ctx.fillRect(x - ekor, -w / 2, ekor, w);
  ctx.fillStyle = '#4fb4dc'; // punggung ombak melengkung
  ctx.beginPath(); ctx.moveTo(x - 14, -w / 2 - 4); ctx.quadraticCurveTo(x + 22, 0, x - 14, w / 2 + 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f2fbff'; // buih di puncak
  for (let i = 0; i <= 6; i++) { const yy = -w / 2 + i * w / 6, xx = x + 4 - Math.abs(yy) / w * 16; ctx.beginPath(); ctx.arc(xx, yy, 5 + (i % 2) * 2, 0, TAU); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.restore();
}
// Sinar Cermin Kelabu: berkas putih-ungu yang menyala lalu memudar menyempit.
function gambarSinarCermin(f, k) {
  const g = f.g, a = Math.atan2(g.by - g.ay, g.bx - g.ax), l = Math.hypot(g.bx - g.ax, g.by - g.ay), w = g.lebar * (1 - k * 0.7);
  ctx.save(); ctx.translate(g.ax, g.ay); ctx.rotate(a); ctx.globalAlpha = Math.min(1, (1 - k) * 2.5);
  ctx.fillStyle = 'rgba(190,170,255,0.55)'; ctx.fillRect(0, -w / 2, l, w);
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(0, -w / 5, l, w / 2.5);
  for (let x = 20; x < l; x += 46) gambarBintang(x + (k * 60) % 46, Math.sin(x) * w * 0.3, 3, '#ffffff');
  ctx.globalAlpha = 1; ctx.restore();
}
// Tombak Es Himawan: deretan tombak es mencuat sepanjang lajur, lalu meleleh.
function gambarTombakEs(f, k) {
  const g = f.g, a = Math.atan2(g.by - g.ay, g.bx - g.ax), l = Math.hypot(g.bx - g.ax, g.by - g.ay);
  ctx.save(); ctx.translate(g.ax, g.ay); ctx.rotate(a); ctx.globalAlpha = Math.min(1, (1 - k) * 2);
  const naik = Math.min(1, k * 6);
  for (let x = 12, i = 0; x < l; x += 22, i++) {
    const h = (12 + (i % 3) * 5) * naik, y = ((i * 7) % 5 - 2) * 4;
    ctx.fillStyle = '#bfe8fa'; ctx.strokeStyle = '#4f9cc4'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 2, y - h); ctx.lineTo(x + 6, y); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.globalAlpha = 1; ctx.restore();
}
// asap cerobong Goblinator (partikel di dunia, jarang supaya ringan)
function partikelAsap(e, dx, dy, tebal) {
  if (G.mode === 'cerita' ? Math.random() > 0.15 : Math.random() > (tebal ? 0.3 : 0.12)) return;
  partikel.push({ x: e.x + dx, y: e.y + dy - (e.lompatTinggi || 0), vx: rnd(-10, 10), vy: rnd(-40, -20), t: 0, tMax: rnd(0.9, 1.5), uk: rnd(6, 11), warna: tebal ? 'rgba(70,66,62,0.55)' : 'rgba(150,145,140,0.45)' });
}
// Bola besi meriam menggelinding dari pangkal ke ujung lajur.
function gambarPeluruMeriam(f, k) {
  const g = f.g, x = lerp(g.ax, g.bx, k), y = lerp(g.ay, g.by, k);
  ctx.fillStyle = 'rgba(90,80,70,' + (0.35 * (1 - k)) + ')';
  ctx.beginPath(); ctx.arc(lerp(g.ax, g.bx, k * 0.7), lerp(g.ay, g.by, k * 0.7), 8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#2f3138'; ctx.beginPath(); ctx.arc(x, y, 10, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(x - 3, y - 3, 3, 0, TAU); ctx.fill();
}
// Pemberat besi jatuh dari atas ke Goblinator (tuas arena ditarik).
function gambarPemberat(f, k) {
  const h = (1 - Math.min(1, k / 0.65)) * 260, x = f.x, y = f.y - 40 - h;
  ctx.strokeStyle = '#5a5e66'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y - 300); ctx.lineTo(x, y - 14); ctx.stroke();
  ctx.fillStyle = '#3c3f46'; ctx.beginPath(); ctx.moveTo(x - 18, y + 12); ctx.lineTo(x - 12, y - 14); ctx.lineTo(x + 12, y - 14); ctx.lineTo(x + 18, y + 12); ctx.closePath(); ctx.fill();
  ctx.font = 'bold 11px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#c9ccd3'; ctx.fillText('100', x, y + 1);
}
// Longsoran: bola salju besar menggelinding dari pangkal ke ujung lajur, meninggalkan debu salju.
function gambarLongsor(f, k) {
  const g = f.g, x = lerp(g.ax, g.bx, k), y = lerp(g.ay, g.by, k);
  ctx.fillStyle = 'rgba(240,248,255,' + (0.5 * (1 - k)) + ')'; ctx.fillRect(g.ax - g.lebar / 2, g.ay, g.lebar, y - g.ay);
  ctx.save(); ctx.translate(x, y); ctx.rotate(k * 14);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#9ab8d2'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, g.lebar * 0.42, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(150,180,205,0.7)'; ctx.beginPath(); ctx.arc(0, 0, g.lebar * 0.25, 0.5, 2.5); ctx.stroke();
  ctx.restore();
}
// Efek upgrade Lv3 & Level 3.
function gambarTangkis(f, k) {
  const p = f.ikut;
  const warna = f.macam === 'pantul' ? '#75efff' : '#ffc64c';
  ctx.save(); ctx.translate(p.x, p.y - 4); ctx.rotate(f.a);
  ctx.globalAlpha = 1 - k;
  const r = p.r + 10 + (f.macam ? 16 * k : 0);
  ctx.beginPath(); ctx.arc(0, 0, r, -0.8, 0.8);
  ctx.strokeStyle = f.macam ? '#643e24' : warna;
  ctx.lineWidth = f.macam ? 10 : 4; ctx.stroke();
  if (f.macam) {
    ctx.strokeStyle = warna; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = '#fff8cf'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = warna; ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (const a of [-0.58, -0.27, 0, 0.27, 0.58]) {
      const dalam = r + 4, luar = dalam + 8 + (1 - k) * 9;
      ctx.moveTo(Math.cos(a) * dalam, Math.sin(a) * dalam);
      ctx.lineTo(Math.cos(a) * luar, Math.sin(a) * luar);
    }
    ctx.stroke();
    gambarBintang(r, 0, 4 + 7 * (1 - k), '#fff8d7');
  }
  ctx.restore();
}

function gambarPecahKristal(f, k) {
  const depan = Math.min(1, k * 2.4), a = 1 - k;
  ctx.save(); ctx.translate(f.x, f.y);
  ctx.fillStyle = 'rgba(22,112,174,' + 0.28 * a + ')';
  ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.fill();
  ctx.globalAlpha = a;
  ctx.strokeStyle = '#356eab'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, f.r * (0.2 + 0.8 * depan), 0, TAU); ctx.stroke();
  ctx.strokeStyle = '#a4fcff'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 14; i++) {
    const sudut = i * TAU / 14, d = f.r * (0.15 + depan * (0.5 + i % 3 * 0.15));
    ctx.save(); ctx.rotate(sudut); ctx.translate(d, 0);
    ctx.fillStyle = i % 2 ? '#e8feff' : '#46c9ff'; ctx.strokeStyle = '#286aaa'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(0, -4); ctx.lineTo(-7, 0); ctx.lineTo(0, 4); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
  if (k < 0.4) gambarBintang(0, 0, 21 * (1 - k), '#f4ffff');
  ctx.restore();
}

// Pencapit (pemilik 22-12-2026), tampak atas: dua rahang setengah lingkaran bergigi. Terbuka = rata seperti cincin;
// diinjak = rahang terlipat ke garis tengah (skala-x mengecil); tertutup = gigi bertaut + kilau. Rimba: tali daun hijau.
function gambarPerangkap(f, k) {
  const a = ATURAN_REGULER.perangkap, R = f.r - 1;
  const buka = f.tutup != null ? 0 : f.injak != null ? clamp(1 - f.injak / a.tunda, 0, 1) : 1;
  ctx.save(); ctx.translate(f.x + (f.injak != null && f.tutup == null ? rnd(-0.8, 0.8) : 0), f.y);
  ctx.globalAlpha = f.tutup != null ? clamp(1 - f.tutup / a.tutup, 0, 1) * 0.6 + 0.4 : Math.min(1, (1 - k) * 7);
  ctx.fillStyle = 'rgba(48,36,32,0.32)';
  ctx.beginPath(); ctx.arc(0, 0, R + 2, 0, TAU); ctx.fill();
  if (buka > 0.05) { // pelat injak & pegas di tengah
    ctx.fillStyle = f.rimba ? '#6b8f3a' : '#c8923a'; ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, 0, R * 0.34 * buka + 2, R * 0.3, 0, 0, TAU); ctx.fill(); ctx.stroke();
  }
  const sx = 0.14 + 0.86 * buka;
  for (const sisi of [-1, 1]) {
    ctx.save(); ctx.scale(sisi * sx, 1);
    ctx.fillStyle = '#eef0f4'; // gigi menghadap ke tengah
    for (let i = 1; i <= 5; i++) {
      const s0 = -Math.PI / 2 + i * Math.PI / 6, c = Math.cos(s0), n = Math.sin(s0);
      ctx.beginPath(); ctx.moveTo(c * R - n * 3, n * R + c * 3); ctx.lineTo(c * R * 0.6, n * R * 0.6); ctx.lineTo(c * R + n * 3, n * R - c * 3); ctx.fill();
    }
    ctx.strokeStyle = '#4a4d56'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, R, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.strokeStyle = f.rimba ? '#9bd36a' : '#a9b0bd'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#4a4d56'; // engsel di ujung atas & bawah
  for (const y of [-R, R]) { ctx.beginPath(); ctx.arc(0, y, 2.6, 0, TAU); ctx.fill(); }
  if (f.tutup != null && f.tutup < 0.2) gambarBintang(0, 0, 9 * (1 - f.tutup / 0.2), '#fff3bf');
  ctx.restore();
}

function gambarLemparPerangkap(f, k) {
  const x = lerp(f.asal.x, f.x, k), y = lerp(f.asal.y, f.y, k);
  const tinggi = Math.sin(k * Math.PI) * 54 + 11 * (1 - k);
  ctx.fillStyle = 'rgba(43,34,30,0.40)';
  ctx.beginPath(); ctx.ellipse(x, y, 7, 3, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(x, y - tinggi); ctx.rotate(k * TAU * 1.6);
  ctx.fillStyle = '#ffcf66'; ctx.strokeStyle = '#6e3d33'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 11, 7, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff3bd'; ctx.fillRect(-4, -2, 8, 4);
  ctx.restore();
}

function gambarTamanBerkah(f, k) {
  ctx.save(); ctx.translate(f.x, f.y);
  ctx.globalAlpha = Math.min(1, 0.55 + k * 5, (1 - k) * 5);
  ctx.fillStyle = 'rgba(18,99,87,0.50)';
  ctx.beginPath(); ctx.arc(0, 0, f.r, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#175548'; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = '#bafbd0'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4, d = f.r * (0.25 + 0.66 * ((i * 7) % 13) / 12);
    const x = Math.cos(a) * d, y = Math.sin(a) * d;
    ctx.fillStyle = i % 2 ? '#ffd5ec' : '#fff6bd';
    for (let j = 0; j < 5; j++) {
      const b = j * TAU / 5 + a;
      ctx.beginPath(); ctx.ellipse(x + Math.cos(b) * 4, y + Math.sin(b) * 4, 3.7, 2.6, b, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#a76337'; ctx.beginPath(); ctx.arc(x, y, 2.3, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function gambarRiakPasif(x, y, r, k, jumlah, terang, gelap) {
  ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
  for (let i = 0; i < jumlah; i++) {
    const a = i * TAU / jumlah + k, busur = TAU / jumlah * 0.52;
    ctx.beginPath(); ctx.arc(x, y, r, a, a + busur);
    ctx.strokeStyle = gelap; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = terang; ctx.lineWidth = 2.5; ctx.stroke();
    gambarBintang(x + Math.cos(a) * r, y + Math.sin(a) * r, 4 + k * 3, terang);
  }
  ctx.restore();
}

function gambarEfekLain(f, k) {
  const wkt = performance.now() / 1000;
  if (f.jenis === 'petir') { // sambaran zig-zag dari langit
    ctx.strokeStyle = 'rgba(255,240,120,' + (1 - k) + ')'; ctx.lineWidth = 4 * (1 - k) + 1.5; ctx.lineJoin = 'round';
    ctx.beginPath(); let x = f.x + 14, y = f.y - 150; ctx.moveTo(x, y);
    for (let i = 1; i <= 6; i++) { x = f.x + (i % 2 ? -8 : 8) * (1 - i / 6) + (i === 6 ? 0 : 4); y = f.y - 150 + i * 25; ctx.lineTo(x, y); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,250,200,' + 0.6 * (1 - k) + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, 16 * (1 - k * 0.5), 0, TAU); ctx.fill();
  } else if (f.jenis === 'belokPeluru') {
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.a); ctx.globalAlpha = 1 - k;
    const x = 16 + k * 24;
    ctx.strokeStyle = '#24507a'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(x, 0); ctx.moveTo(x - 9, -7); ctx.lineTo(x, 0); ctx.lineTo(x - 9, 7); ctx.stroke();
    ctx.strokeStyle = f.pantul ? '#94faff' : '#ffd687'; ctx.lineWidth = 4; ctx.stroke();
    gambarBintang(0, 0, 11 * (1 - k) + 2, '#fff8de');
    ctx.restore();
  } else if (f.jenis === 'pecahKristal') {
    gambarPecahKristal(f, k);
  } else if (f.jenis === 'lemparPerangkap') {
    gambarLemparPerangkap(f, k);
  } else if (f.jenis === 'perangkap') {
    gambarPerangkap(f, k);
  } else if (f.jenis === 'gelombangPerangkap' || f.jenis === 'denyutTaman') {
    const warna = f.jenis === 'denyutTaman' ? '177,255,211' : f.picu ? '255,158,64' : '255,220,122';
    ctx.strokeStyle = 'rgba(' + warna + ',' + (1 - k) + ')'; ctx.lineWidth = 5 - k * 3;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.25 + k * 0.75), 0, TAU); ctx.stroke();
  } else if (f.jenis === 'kipasPanah') {
    const r = 35 + k * 28;
    ctx.save(); ctx.translate(f.ikut.x, f.ikut.y); ctx.globalAlpha = 1 - k;
    ctx.beginPath(); ctx.arc(0, 0, r, f.a - f.busur / 2, f.a + f.busur / 2);
    ctx.strokeStyle = '#813e32'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#ffe381'; ctx.lineWidth = 3.2; ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      const a = f.a + i * f.busur / 4.5;
      gambarBintang(Math.cos(a) * r, Math.sin(a) * r, 4, '#fff6c7');
    }
    ctx.restore();
  } else if (f.jenis === 'kedip') {
    gambarRiakPasif(f.x, f.y, 11 + k * 20, k, 4, '#c9b4ff', '#64528c');
  } else if (f.jenis === 'pecahMana') {
    const p = f.ikut;
    if (f.kecil) gambarRiakPasif(p.x, p.y - 4, p.r + 8 + k * 10, k, 4, '#e8dcff', '#6a5a9a'); // Selubung Bintang
    else gambarRiakPasif(p.x, p.y - 4, p.r + 8 + k * 16, k, 7, '#9ceeff', '#447295');
  } else if (f.jenis === 'segelBerkah') {
    const p = f.ikut;
    gambarRiakPasif(p.x, p.y - 3, p.r + 6 + k * 12, k, 5,
      f.teduh ? '#adffd5' : '#ffdf9a', f.teduh ? '#377e65' : '#936842');
  } else if (f.jenis === 'pantulSinar' || f.jenis === 'kilauSinar') {
    ctx.save(); ctx.globalAlpha = 1 - k; ctx.lineCap = 'round';
    const terang = f.pulih ? '#b2ffcf' : '#fff3ac', gelap = f.pulih ? '#3d947b' : '#967043';
    if (f.jenis === 'pantulSinar') {
      ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(lerp(f.x, f.tx, 0.22 + k * 0.78), lerp(f.y, f.ty, 0.22 + k * 0.78));
      ctx.strokeStyle = gelap; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = terang; ctx.lineWidth = 2.5; ctx.stroke();
    }
    gambarBintang(f.x, f.y, 10 * (1 - k) + 3, terang); ctx.restore();
  } else if (f.jenis === 'puyuh') {
    const a = Math.min(1, (1 - k) * 5);
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(49,141,170,0.26)'; ctx.strokeStyle = '#558dad'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const s = wkt * -8 + i * TAU / 5, r = f.r * (0.27 + 0.17 * i);
      ctx.beginPath(); ctx.arc(f.x, f.y - 2 * i, r, s, s + 2);
      ctx.strokeStyle = '#356e91'; ctx.lineWidth = 7; ctx.stroke();
      ctx.strokeStyle = '#c5faff'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
  } else if (f.jenis === 'hujanArea') {
    const a = Math.min(1, (1 - k) * 4), r = f.r;
    ctx.save(); ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(59,97,123,0.17)'; ctx.strokeStyle = '#58708f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#c8f3ff'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 12; i++) {
      const u = (f.t * 2.6 + i * 0.37) % 1, arah = i * 2.4, d = r * Math.sqrt(i / 12) * 0.95;
      const x = f.x + Math.cos(arah) * d, y = f.y + Math.sin(arah) * d - (1 - u) * 125;
      gambarPeluru({ x, y, vx: 0, vy: 1, jenis: 'panah', emas: true });
      if (u > 0.9) gambarBintang(x, y + 8, 6, '#d1faff');
    }
    ctx.restore();
  } else if (f.jenis === 'taman') {
    gambarTamanBerkah(f, k);
  } else if (f.jenis === 'bunga') { // Bunga Kehidupan mekar
    ctx.save(); ctx.globalAlpha = 1 - k;
    gambarMahkotaBunga(f.x, f.y, 16 + k * 22, k, '#ff87c0');
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + k, r = 22 + k * 36;
      gambarBintang(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, 5, '#fff0a8');
    }
    ctx.restore();
  } else if (f.jenis === 'ombak') gambarOmbak(f, k);
  else if (f.jenis === 'sinarCermin') gambarSinarCermin(f, k);
  else if (f.jenis === 'tombakEs') gambarTombakEs(f, k);
  else if (f.jenis === 'longsor') gambarLongsor(f, k);
  else if (f.jenis === 'peluruMeriam') gambarPeluruMeriam(f, k);
  else if (f.jenis === 'pemberat') gambarPemberat(f, k);
  else if (f.jenis === 'petir') gambarPetir(f, k); // awan.js
  else if (f.jenis === 'hembus') gambarHembus(f, k);
  else if (f.jenis === 'sinarKabut') gambarSinarKabut(f, k); // kelabu.js
  else if (f.jenis === 'sinarPenjuru') gambarSinarPenjuru(f, k);
  else if (f.jenis === 'nagaArka') gambarNagaArka(f, k); // perbatasan.js
  else if (f.jenis === 'retakanArka') gambarRetakanArka(f, k);
  else if (f.jenis === 'jatuhHampa') gambarJatuhHampa(f, k);
}
