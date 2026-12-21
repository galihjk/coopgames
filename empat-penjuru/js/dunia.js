'use strict';
// =====================================================================
// dunia.js — memuat level, petak & tabrakan, gerbang, gambar dasar peta.
// =====================================================================

const T = 32; // ukuran petak (px dunia)
let L = null;  // level yang sedang dimainkan

// Daftar isi dunia (dikosongkan tiap level dimuat / diulang).
let tim = [];       // pemain (manusia + bot)
let musuh = [];
let peluru = [];    // proyektil tim & musuh
let bahaya = [];    // telegraf serangan musuh (lingkaran merah)
let partikel = [];
let efek = [];      // tebasan, aura, ledakan
let teksApung = [];
let barang = [];    // hati pemulih

function muatLevel(idx, d = LEVEL[idx]) {
  const peta = d.peta.map(r => r.split(''));
  L = {
    idx, def: d, peta, w: peta[0].length, h: peta.length,
    zona: d.zona.map(z => ({ ...z, status: 'tunggu' })), // tunggu | aktif | beres
    zonaAktif: -1, gel: 0, gelT: 0,
    pos: null, bungaPakai: [false, false, false, false], // satu kesempatan per slot dalam perjalanan level
    mulai: { x: 0, y: 0 }, bosXY: null, gerbang: {},
    pengaliJumlah: 1, pengaliNyawa: 1, pengaliKerusakanTim: 1,
    tugu: null, kabut: [], arenaTutup: false, tuguFase: 'padam', tuguT: 0, // Tugu Segel (tugu.js)
  };
  let sx = 0, sy = 0, sn = 0;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const c = peta[y][x];
    if (c === 'S') { sx += x; sy += y; sn++; }
    if (c === 'X') L.bosXY = { x: (x + 0.5) * T, y: (y + 0.5) * T };
    if (c >= '1' && c <= '9') (L.gerbang[c] = L.gerbang[c] || []).push({ x, y });
    if (c === 'T') L.tugu = { x: (x + 0.5) * T, y: (y + 0.5) * T };
    if (c === 'K') L.kabut.push({ x, y });
  }
  L.mulai = { x: (sx / sn + 0.5) * T, y: (sy / sn + 0.5) * T };
  L.pos = { ...L.mulai };
  tim = []; musuh = []; peluru = []; bahaya = []; partikel = []; efek = []; teksApung = []; barang = []; jadwal = [];
  L.kanvas = gambarDasarPeta();
  siapkanPudar();
  siapkanRintangan();
  siapkanGua(); // pelat, pintu kristal, meja penelitian (gua.js)
  siapkanGurun(); // pasir isap & badai pasir (gurun.js)
  siapkanRawa(); // lumpur, kunang-kunang, gelap, akar hidup (rawa.js; setelah siapkanGua karena memakai L.meja)
  siapkanSalju(); // es licin, longsoran, salju turun (salju.js)
  siapkanBenteng(); // jebakan duri, tuas arena, peta di balik jeruji (benteng.js; setelah siapkanGua karena memakai L.meja)
  siapkanAwan(); // arus angin, tiang penangkal, petir (awan.js)
  siapkanKelabu(); // pusaran Kabut, segel, tangga & portal (kelabu.js; setelah siapkanGua karena memakai L.meja)
  siapkanBosTidur();
  siapkanPerbatasan(); // jembatan energi, portal pendek, alat Arka (perbatasan.js; setelah siapkanBosTidur: boneka Arka)
  L.lendi = idx >= 1 ? buatLendi(L.mulai.x - 30, L.mulai.y + 24) : null; // Lendi ikut setelah Level 1
  L.batuNyala = 0; L.kabutK = 1;
}

function petak(tx, ty) {
  if (tx < 0 || ty < 0 || tx >= L.w || ty >= L.h) return '#';
  return L.peta[ty][tx];
}
function gerbangTutup(c) {
  const z = L.zona[+c - 1];
  return !!z && z.status !== 'beres';
}
function penghalangProgres(c) {
  if (c >= '1' && c <= '9') return gerbangTutup(c);
  if (c === 'g') return pintuKristalTutup(); // pintu kristal: terbuka oleh pelat tekan (gua.js)
  return c === 'K' && L.arenaTutup;
}
function padat(tx, ty) {
  const c = petak(tx, ty);
  if (c === '#' || c === '~' || c === 'T' || c === 'r' || c === 'c' || c === 'm' || c === 'u' || c === 'w' || c === 'z' || c === 'n' || c === 'y' || c === 'O') return true; // n jeruji, z lantai sel (benteng.js), y tiang penangkal (awan.js), O portal (kelabu.js)
  if (c === 'A') return true; // alat Arka (perbatasan.js)
  if (c === 'E') return jembatanPadam(); // jembatan energi: padat saat padam (perbatasan.js)
  if (c === 'e') return !L.tanggaBuka; // tangga ke ruang penelitian: tertutup sampai Arka pergi (kelabu.js)
  if (c === 'p') return pasangTutup(); // pasir pasang: tergenang saat air pasang (rintangan.js)
  return penghalangProgres(c);
}
// Penghalang pandangan / proyektil: pohon & gerbang tertutup (air tidak).
function halangiTembak(tx, ty) {
  const c = petak(tx, ty);
  if (c === '#' || c === 'r' || c === 'c' || c === 'u' || c === 'w' || c === 'z') return true; // karang, kristal, pilar & bongkah es menghalangi tembakan; air, pasir pasang & jeruji tidak
  // (proyektil yang membentur kristal dipantulkan, lihat pantulKristal di gua.js)
  return penghalangProgres(c);
}
function lantai(tx, ty) { return !padat(tx, ty); }

// Apakah lingkaran (x, y, r) menabrak petak padat? terbang = air bukan halangan.
function tabrak(x, y, r, terbang) {
  const halang = typeof terbang === 'function' ? terbang : terbang ? halangiGerakTerbang : padat;
  const x0 = Math.floor((x - r) / T), x1 = Math.floor((x + r) / T);
  const y0 = Math.floor((y - r) / T), y1 = Math.floor((y + r) / T);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!halang(tx, ty)) continue;
    const nx = clamp(x, tx * T, tx * T + T), ny = clamp(y, ty * T, ty * T + T);
    if ((x - nx) ** 2 + (y - ny) ** 2 < r * r) return true;
  }
  return false;
}
const halangiGerakTerbang = (x, y) => halangiTembak(x, y) || petak(x, y) === 'T';
// Gerak dengan tabrakan, sumbu dipisah agar bisa meluncur di sepanjang dinding.
function gerakkan(e, dx, dy, halang) {
  const tb = halang || (e.d && (e.d.terbang || e.d.renang)); // renang: kepiting melintasi air & pasir pasang
  if (dx) {
    if (!tabrak(e.x + dx, e.y, e.r, tb)) e.x += dx;
    else if (!tabrak(e.x + dx * 0.5, e.y, e.r, tb)) e.x += dx * 0.5;
    else geserSudut(e, dx, dy, tb, true);
  }
  if (dy) {
    if (!tabrak(e.x, e.y + dy, e.r, tb)) e.y += dy;
    else if (!tabrak(e.x, e.y + dy * 0.5, e.r, tb)) e.y += dy * 0.5;
    else geserSudut(e, dy, dx, tb, false);
  }
}
// Koreksi sudut: gerak sepanjang satu sumbu terhalang, tetapi celah (mis. mulut jembatan) ada sedikit ke samping.
// Badan digeser tegak lurus ke celah terdekat, paling jauh 0,9 r dan secepat gerak semula, supaya pemain yang
// menyeret lurus ke kanan tidak tersangkut sudut petak air di tepi jembatan (laporan pemilik 17-12-2026).
function geserSudut(e, maju, samping, tb, sumbuX) {
  const laju = Math.abs(maju), maks = e.r * 0.9, arah = samping ? [Math.sign(samping), -Math.sign(samping)] : [-1, 1];
  for (let off = 1; off <= maks; off++) for (const s of arah) {
    const bebas = sumbuX ? !tabrak(e.x + maju, e.y + s * off, e.r, tb) : !tabrak(e.x + s * off, e.y + maju, e.r, tb);
    if (!bebas) continue;
    const g = s * Math.min(laju, off);
    if (sumbuX ? tabrak(e.x, e.y + g, e.r, tb) : tabrak(e.x + g, e.y, e.r, tb)) continue;
    if (sumbuX) e.y += g; else e.x += g;
    return;
  }
}
function gerakPaksa(e, dx, dy, halang) {
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / (T / 4));
  if (!Number.isFinite(n)) return;
  for (let i = 0; i < n; i++) gerakkan(e, dx / n, dy / n, halang);
}
// Garis pandang bebas pohon. Menelusuri SEMUA petak yang dilewati garis (bukan sampel per n px: sudut pohon yang
// terpotong tipis bisa terlewat, padahal proyektil menabraknya → penembak diam membidik sasaran yang tak bisa dikenai).
// Dicek 3 garis sejajar (tengah, ±3 px) karena proyektil punya ketebalan.
function garisBebas(x0, y0, x1, y1, halang = halangiTembak) {
  let tx = Math.floor(x0 / T), ty = Math.floor(y0 / T);
  const ex = Math.floor(x1 / T), ey = Math.floor(y1 / T);
  const dx = x1 - x0, dy = y1 - y0, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const lx = dx ? Math.abs(T / dx) : Infinity, ly = dy ? Math.abs(T / dy) : Infinity;
  let mx = dx ? ((sx > 0 ? (tx + 1) * T - x0 : x0 - tx * T) / Math.abs(dx)) : Infinity;
  let my = dy ? ((sy > 0 ? (ty + 1) * T - y0 : y0 - ty * T) / Math.abs(dy)) : Infinity;
  for (let n = 0; n < 200 && (tx !== ex || ty !== ey); n++) {
    if (mx < my) { tx += sx; mx += lx; } else { ty += sy; my += ly; }
    if ((tx !== ex || ty !== ey) && halang(tx, ty)) return false;
  }
  return true;
}
function pandangBebas(a, b) {
  const d = jarak(a, b) || 1, nx = -(b.y - a.y) / d * 3, ny = (b.x - a.x) / d * 3;
  return garisBebas(a.x, a.y, b.x, b.y) && garisBebas(a.x + nx, a.y + ny, b.x + nx, b.y + ny) &&
    garisBebas(a.x - nx, a.y - ny, b.x - nx, b.y - ny);
}
// Fraksi kontak pertama, termasuk petak awal/akhir. Untuk benturan tempur;
// garis pandang AI memakai pemeriksaan tiga garis di atas.
function kontakPetak(a, b, halang) {
  if (![a.x, a.y, b.x, b.y].every(Number.isFinite)) return 0;
  let x = Math.floor(a.x / T), y = Math.floor(a.y / T);
  if (halang(x, y)) return 0;
  const dx = b.x - a.x, dy = b.y - a.y, sx = Math.sign(dx), sy = Math.sign(dy);
  const tx = dx ? Math.abs(T / dx) : Infinity, ty = dy ? Math.abs(T / dy) : Infinity;
  let mx = dx ? (T * (x + (sx > 0 ? 1 : 0)) - a.x) / dx : Infinity;
  let my = dy ? (T * (y + (sy > 0 ? 1 : 0)) - a.y) / dy : Infinity;
  while (Math.min(mx, my) <= 1) {
    if (mx === my) {
      if (halang(x + sx, y) || halang(x, y + sy) || halang(x + sx, y + sy)) return mx;
      x += sx; y += sy; mx += tx; my += ty;
    } else if (mx < my) {
      x += sx;
      if (halang(x, y)) return mx;
      mx += tx;
    } else {
      y += sy;
      if (halang(x, y)) return my;
      my += ty;
    }
  }
  return null;
}

const halangiProgres = (x, y) => penghalangProgres(petak(x, y));

function wilayahTempur(halang) {
  const { w, h } = L, wilayah = new Int16Array(w * h);
  for (let i = 0, id = 0; i < wilayah.length; i++) {
    const x = i % w, y = Math.floor(i / w);
    if (wilayah[i] || halang(x, y)) continue;
    const jarak = petaJarak(x, y, halang);
    id++;
    for (let j = i; j < wilayah.length; j++) if (jarak[j] >= 0) wilayah[j] = id;
  }
  return wilayah;
}

function wilayahDi(titik, terbuka, tertutup) {
  const x = Math.floor(titik.x / T), y = Math.floor(titik.y / T), i = x + y * L.w;
  if (terbuka[i]) return i;
  // Serangan langit bisa berpusat di atas tembok. Pakai petak terdekat yang
  // dapat ditempati untuk menentukan sisi batas progresnya.
  let d = Infinity, dekat = i;
  for (let ty = Math.max(0, y - 2); ty <= Math.min(L.h - 1, y + 2); ty++) {
    for (let tx = Math.max(0, x - 2); tx <= Math.min(L.w - 1, x + 2); tx++) {
      const j = tx + ty * L.w;
      const jarak = ((tx + 0.5) * T - titik.x) ** 2 + ((ty + 0.5) * T - titik.y) ** 2;
      if (tertutup[j] && jarak < d) { dekat = j; d = jarak; }
    }
  }
  return dekat;
}

function batasTempurBebas(a, b) {
  const diPeta = p => p.x >= 0 && p.y >= 0 && p.x < L.w * T && p.y < L.h * T;
  if (!diPeta(a) || !diPeta(b)) return false;
  const kunci = L.zona.reduce((n, z, i) => n | (z.status !== 'beres' && L.gerbang[i + 1] ? 1 << i : 0),
    L.arenaTutup ? 1 << L.zona.length : 0);
  if (kunci) {
    // Hanya perbedaan konektivitas akibat gerbang/kabut yang membatasi keluarga
    // penembus tembok. Label dihitung ulang saat progres berubah, bukan per hit.
    const tembok = (x, y) => { const c = petak(x, y); return c === '#' || c === 'r' || c === 'c' || c === 'u' || c === 'w' || c === 'z'; };
    if (!L.wilayahTempur || L.wilayahTempur.kunci !== kunci) {
      L.wilayahTempur = { kunci, terbuka: L.wilayahTempur?.terbuka || wilayahTempur(tembok),
        tertutup: wilayahTempur((x, y) => tembok(x, y) || halangiProgres(x, y)) };
    }
    const { terbuka, tertutup } = L.wilayahTempur;
    const i = wilayahDi(a, terbuka, tertutup), j = wilayahDi(b, terbuka, tertutup);
    if (terbuka[i] && terbuka[i] === terbuka[j] && tertutup[i] !== tertutup[j]) return false;
  }
  return kontakPetak(a, b, halangiProgres) === null;
}

function seranganBebas(a, b, horizontal) {
  return batasTempurBebas(a, b) && (!horizontal || kontakPetak(a, b, halangiTembak) === null);
}

function lokasiTanamSah(a, b) {
  return lantai(Math.floor(b.x / T), Math.floor(b.y / T)) && seranganBebas(a, b, true);
}

// Jalur jalan memakai tabrakan badan, termasuk air dan pasir yang sedang tergenang.
function jalanLurusBebas(p, x, y, halang) {
  const dx = x - p.x, dy = y - p.y, n = Math.ceil(Math.hypot(dx, dy) / (T * 0.25));
  for (let i = 1; i <= n; i++) {
    if (tabrak(p.x + dx * i / n, p.y + dy * i / n, p.r, halang)) return false;
  }
  return true;
}
// Jarak empat arah dari petak acuan. Nilai -1 menandai petak yang tidak terhubung.
function petaJarak(kx, ky, halang = padat) {
  const { w, h } = L, peta = new Int16Array(w * h).fill(-1);
  if (kx < 0 || ky < 0 || kx >= w || ky >= h) return peta;
  const antre = [kx + ky * w]; peta[antre[0]] = 0;
  for (let i = 0; i < antre.length; i++) {
    const c = antre[i], cx = c % w, cy = (c - cx) / w;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const n = nx + ny * w;
      if (peta[n] >= 0 || halang(nx, ny)) continue;
      peta[n] = peta[c] + 1; antre.push(n);
    }
  }
  return peta;
}
// Titik lantai acak di dalam kotak zona, jauh dari pemain.
function titikMuncul(z, jauhMin) {
  let cadangan = null;
  for (let i = 0; i < 80; i++) {
    const tx = z.x + Math.floor(Math.random() * z.w), ty = z.y + Math.floor(Math.random() * z.h);
    if (petak(tx, ty) === '~' || petak(tx, ty) === 'p' || petak(tx, ty) === 'E' || padat(tx, ty)) continue;
    const p = { x: (tx + 0.5) * T, y: (ty + 0.5) * T };
    if (tabrak(p.x, p.y, 14)) continue;
    cadangan = cadangan || p;
    if (tim.every(q => jarak(p, q) > jauhMin)) return p;
  }
  return cadangan || { x: (z.x + z.w / 2) * T, y: (z.y + z.h / 2) * T };
}
// Pusat gerombolan: titik di zona yang tidak terlalu dekat tetapi juga tidak jauh dari tim (supaya terlihat & cepat bertemu).
function titikPusatGerombol(z) {
  const hidup = tim.filter(p => !p.tumbang), acuan = hidup.length ? hidup : tim;
  for (let i = 0; i < 80; i++) {
    const p = titikMuncul(z, 200), d = Math.min(...acuan.map(q => jarak(p, q)));
    if (d >= 200 && d <= 420) return p;
  }
  return titikMuncul(z, 180);
}
// Titik muncul di sekitar pusat gerombolan (masih di zona, bukan di atas pahlawan).
function titikGerombol(z, pusat) {
  for (let i = 0; i < 30; i++) {
    const s = rnd(0, TAU), rr = rnd(0, 90), x = pusat.x + Math.cos(s) * rr, y = pusat.y + Math.sin(s) * rr;
    const tx = Math.floor(x / T), ty = Math.floor(y / T);
    if (tx < z.x || ty < z.y || tx >= z.x + z.w || ty >= z.y + z.h) continue;
    if (petak(tx, ty) === '~' || petak(tx, ty) === 'p' || petak(tx, ty) === 'E' || padat(tx, ty) || tabrak(x, y, 14)) continue;
    if (tim.some(q => jarak({ x, y }, q) < 130)) continue;
    return { x, y };
  }
  return titikMuncul(z, 150);
}
// Titik bebas di dekat (x, y): untuk menaruh pemain saat bangkit / mulai.
function titikBebasDekat(x, y, r) {
  if (!tabrak(x, y, r)) return { x, y };
  for (let rad = 8; rad < 120; rad += 8) for (let s = 0; s < TAU; s += 0.5) {
    const px = x + Math.cos(s) * rad, py = y + Math.sin(s) * rad;
    if (!tabrak(px, py, r)) return { x: px, y: py };
  }
  return { x, y };
}

// ---------- gambar dasar peta (sekali per level) ----------
function gambarDasarPeta() {
  const c = document.createElement('canvas');
  c.width = L.w * T; c.height = L.h * T;
  const g = c.getContext('2d');
  const r = acakBenih(L.idx * 977 + 13);
  const gy = { ...GAYA_BAKU, ...(L.def.gaya || {}) };
  // rumput
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    g.fillStyle = gy.rumput[(x + y) % 2];
    g.fillRect(x * T, y * T, T, T);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = gy.helai[r() < 0.5 ? 0 : 1];
      const px = x * T + r() * T, py = y * T + r() * T;
      g.fillRect(px, py, 2, 4);
    }
  }
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const ch = L.peta[y][x], px = x * T, py = y * T;
    const jembatan = c => c === '=' || c === '<' || c === '>';
    if (gy.perbatasan && (ch === '~' || ch === 'E')) { // ruang hampa di bawah pulau melayang (perbatasan.js)
      gambarHampaPetak(g, x, y, r);
    } else if (gy.perbatasan && (ch === 'A' || ch === 'P')) {
      gambarRuinPetak(g, x, y);
    } else if (gy.awan && ch === '~') { // lautan awan (awan.js)
      gambarLangitPetak(g, x, y, r);
    } else if (gy.awan && (jembatan(ch) || ((ch === 'K' || (ch >= '1' && ch <= '9')) && (jembatan(petak(x + 1, y)) || jembatan(petak(x - 1, y)))))) { // jembatan tali (awan.js)
      gambarJembatanAwan(g, x, y, ch === '>' ? 1 : ch === '<' ? -1 : 0);
    } else if (ch === ':' || ch === 'S' || ch === 'K' || ch === 'g' || (ch >= '1' && ch <= '9')) {
      g.fillStyle = gy.jalan[0];
      g.fillRect(px, py, T, T);
      g.fillStyle = gy.jalan[1];
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(px + r() * T, py + r() * T, 1.5 + r() * 1.5, 0, TAU); g.fill(); }
    } else if (ch === 'd' || ch === 'O' || (ch === 'e' && gy.kelabu)) { // ruang penelitian, portal, tangga (kelabu.js)
      if (ch === 'O') gambarPortalPetak(g, x, y); else gambarLantaiRuang(g, x, y, r);
    } else if (ch === ',' && gy.kelabu) { // benteng kelabu: puing & rumput kering
      gambarPuingKelabu(g, px, py, r);
    } else if (ch === 'q') { // pasir isap (gurun.js)
      gambarPasirIsapPetak(g, x, y, r);
    } else if (ch === 'j') { // jebakan duri (benteng.js)
      gambarJebakanPetak(g, x, y);
    } else if (ch === 'z') { // lantai sel di balik jeruji (benteng.js)
      gambarLantaiSel(g, x, y);
    } else if (ch === 'n') { // jeruji (benteng.js)
      gambarJerujiPetak(g, x, y);
    } else if (ch === ',' && gy.benteng) { // benteng: jerami, tulang, peti kecil
      gambarHiasBenteng(g, px, py, r);
    } else if (ch === 'i') { // es licin (salju.js)
      gambarEsPetak(g, x, y, r);
    } else if (ch === ',' && gy.salju) { // salju: batu kecil & rumput kering menyembul
      gambarBatuSalju(g, px, py, r);
    } else if (ch === 'l') { // lumpur (rawa.js)
      gambarLumpurPetak(g, x, y, r);
    } else if (ch === ',' && gy.rawa) { // rawa: paku & bunga putih kebiruan
      gambarBungaRawa(g, px, py, r);
    } else if (ch === ',' && gy.gurun) { // gurun: kerikil & rumput kering
      for (let i = 0; i < 2; i++) { g.fillStyle = r() < 0.5 ? '#b58a52' : '#9c7444'; g.beginPath(); g.ellipse(px + 5 + r() * (T - 10), py + 5 + r() * (T - 10), 2.6, 1.8, r() * 3, 0, TAU); g.fill(); }
      const rx = px + 8 + r() * 16, ry = py + 22;
      g.strokeStyle = '#a8904a'; g.lineWidth = 1.5;
      for (const a of [-0.5, -0.15, 0.2, 0.55]) { g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.sin(a) * 9, ry - Math.cos(a) * 9); g.stroke(); }
    } else if (ch === ',' && gy.gua) { // gua: kerikil kristal kecil
      for (let i = 0; i < 3; i++) {
        const fx = px + 5 + r() * (T - 10), fy = py + 5 + r() * (T - 10), w = ['#9ff0ff', '#ffb8f0', '#d6b8ff'][Math.floor(r() * 3)];
        g.fillStyle = w; g.beginPath(); g.moveTo(fx, fy - 5); g.lineTo(fx + 2.5, fy); g.lineTo(fx, fy + 2); g.lineTo(fx - 2.5, fy); g.closePath(); g.fill();
      }
    } else if (ch === ',') {
      const warna = ['#ff8fb8', '#fff27a', '#ffffff', '#c89bff'];
      for (let i = 0; i < 4; i++) {
        const fx = px + 5 + r() * (T - 10), fy = py + 5 + r() * (T - 10);
        g.fillStyle = warna[Math.floor(r() * warna.length)];
        for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(fx + Math.cos(k * 1.26) * 2.6, fy + Math.sin(k * 1.26) * 2.6, 2, 0, TAU); g.fill(); }
        g.fillStyle = '#ffcf3f'; g.beginPath(); g.arc(fx, fy, 1.6, 0, TAU); g.fill();
      }
    } else if (ch === 'p') { // pasir pasang: pasir basah berkerang (airnya digambar di atas saat pasang)
      g.fillStyle = gy.basah[(x + y) % 2]; g.fillRect(px, py, T, T);
      for (let i = 0; i < 2; i++) { g.fillStyle = r() < 0.5 ? '#f6efe2' : '#f2b6c0'; g.beginPath(); g.ellipse(px + r() * T, py + r() * T, 2.2, 1.6, r() * 3, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(px + 3, py + 10 + r() * 12); g.quadraticCurveTo(px + 16, py + 6 + r() * 16, px + 29, py + 10 + r() * 12); g.stroke();
    } else if (ch === 'r') { // batu karang
      g.fillStyle = 'rgba(30,60,80,0.25)'; g.beginPath(); g.ellipse(px + 16, py + 26, 15, 5, 0, 0, TAU); g.fill();
      g.fillStyle = '#c9a99a'; g.beginPath(); g.moveTo(px + 3, py + 26); g.lineTo(px + 6, py + 10); g.lineTo(px + 14, py + 4); g.lineTo(px + 25, py + 7); g.lineTo(px + 30, py + 20); g.lineTo(px + 27, py + 27); g.closePath(); g.fill();
      g.fillStyle = '#e8c7b6'; g.beginPath(); g.moveTo(px + 8, py + 12); g.lineTo(px + 14, py + 7); g.lineTo(px + 22, py + 9); g.lineTo(px + 16, py + 15); g.closePath(); g.fill();
      g.fillStyle = '#ff8f7a'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(px + 7 + r() * 18, py + 14 + r() * 10, 2 + r() * 1.5, 0, TAU); g.fill(); }
    } else if (ch === '~') {
      g.fillStyle = gy.air; g.fillRect(px, py, T, T);
      if (petak(x, y - 1) !== '~' && petak(x, y - 1) !== '=') { g.fillStyle = gy.rawa ? '#7aa098' : '#c8f0ff'; g.fillRect(px, py, T, 4); }
      if (petak(x, y + 1) !== '~' && petak(x, y + 1) !== '=') { g.fillStyle = gy.rawa ? '#2c4e4a' : '#3a9cc4'; g.fillRect(px, py + T - 4, T, 4); }
      if (gy.rawa) gambarTeratai(g, px, py, r); // genangan rawa: daun teratai (rawa.js)
    } else if (ch === '=') {
      g.fillStyle = '#5cc3ea'; g.fillRect(px, py, T, T);
      g.fillStyle = '#c08a55'; g.fillRect(px, py, T, T);
      g.strokeStyle = '#8f5f33'; g.lineWidth = 2;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(px, py + i * 8 + 1); g.lineTo(px + T, py + i * 8 + 1); g.stroke(); }
      g.fillStyle = '#7a4f2a';
      if (petak(x - 1, y) !== '=') g.fillRect(px, py, 4, T);
      if (petak(x + 1, y) !== '=') g.fillRect(px + T - 4, py, 4, T);
    }
  }
  // lingkaran batu: tempat kumpul di sekitar Tugu Segel (atau arena bos di peta tanpa tugu)
  const pusatBatu = L.tugu || L.bosXY, rBatu = L.tugu ? TUGU_R : 4.2 * T;
  if (pusatBatu) {
    g.strokeStyle = 'rgba(120,110,90,0.35)'; g.lineWidth = 10;
    g.beginPath(); g.arc(pusatBatu.x, pusatBatu.y, rBatu, 0, TAU); g.stroke();
    const n = L.tugu ? 10 : 14;
    for (let i = 0; i < n; i++) {
      const s = i / n * TAU;
      g.fillStyle = '#b9b2a3';
      g.beginPath(); g.ellipse(pusatBatu.x + Math.cos(s) * rBatu, pusatBatu.y + Math.sin(s) * rBatu, 9, 7, s, 0, TAU); g.fill();
    }
  }
  // pohon: digambar dari atas ke bawah agar mahkota bawah menimpa yang atas
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const ch = L.peta[y][x];
    if (ch === 'c') { gambarKristalPetak(g, x, y, r); continue; } // gua.js; juga Lv11 (dulu hanya gaya gua: kristal padat tak terlihat)
    if ((gy.gua || gy.rawa || gy.salju || gy.benteng || gy.kelabu) && ch === 'm') { if (gy.benteng) gambarLantaiSel(g, x, y); gambarMejaPetak(g, x, y, gy.benteng); continue; }
    if (ch === 'w') { gambarBongkahEs(g, x, y, r); continue; } // salju.js
    if (ch === 'y') { gambarTiangPenangkal(g, x, y); continue; } // awan.js
    if (ch === 'u') { if (gy.rawa) gambarPilarRawa(g, x, y); else gambarPilarPetak(g, x, y); continue; } // gurun.js / rawa.js
    if (ch === 'f') { gambarAlangKunang(g, x, y, r); continue; } // sarang kunang-kunang (rawa.js)
    if (ch !== '#') continue;
    if (gy.gua) { gambarBatuGua(g, x, y, r); continue; }
    if (gy.gurun) { gambarBukitPasir(g, x, y, r); continue; }
    if (gy.salju) { gambarPinusSalju(g, x, y, r); continue; } // salju.js
    if (gy.benteng) { gambarTembokBenteng(g, x, y, r); continue; } // benteng.js
    if (gy.kelabu) { gambarTembokKelabu(g, x, y, r); continue; } // kelabu.js
    const cx = (x + 0.5) * T + (r() - 0.5) * 6, cy = (y + 0.5) * T + (r() - 0.5) * 6;
    const terbuka = petak(x, y + 1) !== '#';
    if (terbuka) { g.fillStyle = '#8a5a35'; g.fillRect(cx - 4, cy + 4, 8, 14); }
    g.fillStyle = 'rgba(30,60,20,0.25)'; g.beginPath(); g.ellipse(cx, cy + 14, 16, 6, 0, 0, TAU); g.fill();
    const warna = r() < gy.pohonLangka[1] ? gy.pohonLangka[0] : gy.pohon[Math.floor(r() * gy.pohon.length)];
    if (gy.kelapa) { // pohon kelapa: pelepah menjuntai + buah
      const a0 = r() * TAU;
      for (let i = 0; i < 6; i++) {
        const a = a0 + i * TAU / 6;
        g.fillStyle = i % 2 ? warna[0] : warna[1];
        g.beginPath(); g.ellipse(cx + Math.cos(a) * 11, cy - 4 + Math.sin(a) * 8, 13, 5, a, 0, TAU); g.fill();
      }
      g.fillStyle = '#8a5a35'; for (const [dx, dy] of [[-3, -3], [3, -2], [0, 1]]) { g.beginPath(); g.arc(cx + dx, cy - 4 + dy, 3, 0, TAU); g.fill(); }
      continue;
    }
    g.fillStyle = warna[0]; g.beginPath(); g.arc(cx, cy - 2, 19, 0, TAU); g.fill();
    g.fillStyle = warna[1]; g.beginPath(); g.arc(cx - 5, cy - 7, 11, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(cx - 8, cy - 10, 5, 0, TAU); g.fill();
  }
  return c;
}
// Palet bawaan peta; level bisa menimpanya lewat LEVEL[i].gaya.
const GAYA_BAKU = {
  rumput: ['#8ccc66', '#94d36c'], helai: ['#a6de7c', '#7fbf5b'], jalan: ['#e3c58e', '#d6b47a'],
  pohon: [['#3f9a3d', '#5cba50']], pohonLangka: [['#d98ab3', '#efb3d2'], 0.15], hutan: '#3f8a3a',
  air: '#5cc3ea', basah: ['#c9b287', '#c2aa7f'], kelapa: false,
};

function kotakBulatG(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r);
  g.closePath();
}
