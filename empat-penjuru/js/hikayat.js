'use strict';
// =====================================================================
// hikayat.js — ilustrasi tinta di perkamen untuk baris narator prolog (baris `ilustrasi`, latar 'hikayat').
//   'penjaga' : siluet empat Penjaga Agung di empat penjuru (Utara beruang, Timur rajawali, Selatan penyu,
//               Barat sfinks), perlahan diselimuti kabut kelabu (dirasuki). Siluet saja: rupa Penjaga level
//               berikutnya tidak dibuka.
//   'patung'  : patung batu empat pahlawan perang pertama di depan lengkung Gerbang. Tanpa wajah dan nama
//               (CERITA.md §3: jangan ceritakan siapa yang pulang/tinggal). Menyambung impian patung Lendi.
//   'kabut'   : patung yang sama, kabut kelabu merayap menutupinya ("Kini, Kabut Kelabu kembali").
// Waktu animasi = c.tBaris (mulai 0 tiap baris). Area = areaPanggung() (di atas kotak dialog).
// =====================================================================

const TINTA = '#4a3218';
const BATU_PATUNG = { isi: '#cdbf9f', bayang: '#a99979', tepi: '#5a4a30' };

// Area ilustrasi: di atas teks narator (yang turun ke bawah wilayah), dan di bawah salinan terbalik bila ada.
function areaIlustrasi() {
  const balik = adaBalik(), hr = balik ? H / 2 : H, fs = hr > 300 ? 21 : 17, th = 3 * fs * 1.45 + 30;
  const y0 = balik ? th : 8, y1 = H - th;
  return { y0, y1, h: y1 - y0, cx: W / 2 };
}
function gambarIlustrasiHikayat(jenis, c) {
  const a = areaIlustrasi(), t = c.tBaris || 0, wkt = performance.now() / 1000;
  const muncul = clamp(t / 0.6, 0, 1);
  ctx.save(); ctx.globalAlpha = muncul;
  if (jenis === 'penjaga') ilustrasiPenjaga(a, t, wkt);
  else if (jenis === 'patung') ilustrasiPatung(a, t, wkt, 0);
  else if (jenis === 'kabut') ilustrasiPatung(a, t, wkt, clamp((t - 0.3) / 2.6, 0, 1));
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- empat Penjaga Agung ----------
function ilustrasiPenjaga(a, t, wkt) {
  const cy = a.y0 + a.h * 0.5, d = Math.min(a.h * 0.36, W * 0.3), u = Math.min(a.h * 0.15, 46);
  const kabut = clamp((t - 0.8) / 2.4, 0, 1);
  // mawar penjuru kecil di tengah + garis ke empat arah
  ctx.strokeStyle = 'rgba(74,50,24,0.45)'; ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]);
  ctx.beginPath(); ctx.moveTo(a.cx, cy - d + u); ctx.lineTo(a.cx, cy + d - u); ctx.moveTo(a.cx - d * 1.9 + u * 1.3, cy); ctx.lineTo(a.cx + d * 1.9 - u * 1.3, cy); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(74,50,24,0.7)';
  for (let k = 0; k < 4; k++) {
    const s = k * Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(a.cx + Math.cos(s) * u * 0.8, cy + Math.sin(s) * u * 0.8);
    ctx.lineTo(a.cx + Math.cos(s + 0.6) * u * 0.18, cy + Math.sin(s + 0.6) * u * 0.18);
    ctx.lineTo(a.cx + Math.cos(s - 0.6) * u * 0.18, cy + Math.sin(s - 0.6) * u * 0.18); ctx.closePath(); ctx.fill();
  }
  const posisi = [
    [a.cx, cy - d, siluetBeruang], [a.cx + d * 1.9, cy, siluetRajawali],
    [a.cx, cy + d, siluetPenyu], [a.cx - d * 1.9, cy, siluetSfinks],
  ];
  posisi.forEach(([x, y, fn], k) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
    ctx.fillStyle = TINTA; fn();
    ctx.restore();
    if (kabut > 0) kabutDi(x, y, u * 1.5, kabut, wkt + k * 1.7);
  });
}
// satuan: lebar badan ±1
function siluetBeruang() {
  ctx.beginPath(); ctx.ellipse(-0.1, 0.15, 0.95, 0.55, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(0.8, -0.3, 0.42, 0, TAU); ctx.fill();
  for (const [x, y] of [[0.58, -0.68], [1.0, -0.62]]) { ctx.beginPath(); ctx.arc(x, y, 0.15, 0, TAU); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(1.18, -0.2, 0.2, 0.14, 0, 0, TAU); ctx.fill(); // moncong
  for (const x of [-0.75, -0.35, 0.25, 0.6]) ctx.fillRect(x - 0.13, 0.45, 0.26, 0.4);
}
function siluetRajawali() {
  ctx.beginPath(); ctx.ellipse(0, 0.05, 0.28, 0.55, 0, 0, TAU); ctx.fill();
  for (const sx of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sx * 0.15, -0.15);
    ctx.quadraticCurveTo(sx * 0.7, -0.95, sx * 1.35, -0.75);
    ctx.lineTo(sx * 1.05, -0.45); ctx.lineTo(sx * 1.25, -0.3); ctx.lineTo(sx * 0.95, -0.12); ctx.lineTo(sx * 1.1, 0.05);
    ctx.quadraticCurveTo(sx * 0.6, 0.1, sx * 0.15, 0.2); ctx.closePath(); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, -0.58, 0.2, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0.12, -0.6); ctx.lineTo(0.36, -0.52); ctx.lineTo(0.12, -0.46); ctx.fill(); // paruh
  ctx.beginPath(); ctx.moveTo(-0.22, 0.5); ctx.lineTo(0, 0.95); ctx.lineTo(0.22, 0.5); ctx.fill(); // ekor
}
function siluetPenyu() {
  ctx.beginPath(); ctx.ellipse(0, 0.1, 0.95, 0.68, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); // tempurung
  ctx.fillRect(-0.95, 0.1, 1.9, 0.14);
  ctx.beginPath(); ctx.arc(1.12, -0.02, 0.24, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.6, 0.32, 0.32, 0.12, 0.5, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-0.65, 0.32, 0.28, 0.11, -0.5, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(240,225,190,0.45)'; ctx.lineWidth = 0.06; // pola karang di tempurung
  ctx.beginPath(); ctx.moveTo(-0.5, 0.08); ctx.lineTo(-0.3, -0.4); ctx.lineTo(0.3, -0.4); ctx.lineTo(0.5, 0.08); ctx.moveTo(-0.3, -0.4); ctx.lineTo(0, -0.55); ctx.lineTo(0.3, -0.4); ctx.stroke();
}
function siluetSfinks() {
  ctx.beginPath(); ctx.moveTo(-1.0, 0.45); ctx.quadraticCurveTo(-1.05, -0.15, -0.5, -0.12); ctx.lineTo(0.35, -0.12); ctx.lineTo(0.55, 0.45); ctx.closePath(); ctx.fill(); // badan berbaring
  ctx.fillRect(0.3, 0.3, 0.85, 0.16); // kaki depan
  ctx.beginPath(); ctx.moveTo(0.22, -0.05); ctx.lineTo(0.3, -0.75); ctx.lineTo(0.82, -0.75); ctx.lineTo(0.9, -0.05); ctx.closePath(); ctx.fill(); // hiasan kepala
  ctx.beginPath(); ctx.arc(0.56, -0.45, 0.26, 0, TAU); ctx.fill();
  ctx.strokeStyle = TINTA; ctx.lineWidth = 0.1; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-1.0, 0.35); ctx.quadraticCurveTo(-1.4, 0.2, -1.25, -0.2); ctx.stroke(); // ekor
}
// gumpalan kabut kelabu yang berpusar + dua mata kelabu menyala (dirasuki)
function kabutDi(x, y, r, f, fase) {
  for (let i = 0; i < 7; i++) {
    const s = fase * 0.8 + i * TAU / 7, rr = r * (0.55 + 0.25 * Math.sin(fase * 1.3 + i));
    ctx.fillStyle = 'rgba(128,128,138,' + 0.32 * f + ')';
    ctx.beginPath(); ctx.arc(x + Math.cos(s) * rr, y + Math.sin(s) * rr * 0.6, r * (0.28 + 0.12 * f), 0, TAU); ctx.fill();
  }
  ctx.fillStyle = 'rgba(225,228,235,' + f + ')';
  for (const dx of [-0.12, 0.12]) { ctx.beginPath(); ctx.arc(x + dx * r, y - r * 0.12, Math.max(1.5, r * 0.05), 0, TAU); ctx.fill(); }
}

// ---------- patung empat pahlawan ----------
function ilustrasiPatung(a, t, wkt, kabut) {
  const dasar = a.y1 - a.h * 0.04, tinggi = a.h * 0.86, cx = a.cx;
  const hp = tinggi * 0.18, ht = tinggi - hp, lebar = Math.min(W * 0.62, ht * 2.3);
  // lengkung Gerbang di belakang (garis tinta) + berkas cahaya bila belum berkabut
  const gw = lebar * 0.42, gt = dasar - hp - ht * 1.02;
  ctx.strokeStyle = 'rgba(74,50,24,0.55)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx - gw, dasar - hp); ctx.lineTo(cx - gw, gt + gw); ctx.arc(cx, gt + gw, gw, Math.PI, 0); ctx.lineTo(cx + gw, dasar - hp); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cx, gt + gw, gw - 7, Math.PI, 0); ctx.stroke();
  const terang = (1 - kabut) * clamp(t / 1.2, 0, 1);
  if (terang > 0) {
    ctx.save(); ctx.globalAlpha *= terang * 0.5;
    const g = ctx.createRadialGradient(cx, gt + gw, 4, cx, gt + gw, gw * 1.3);
    g.addColorStop(0, 'rgba(255,240,180,0.9)'); g.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, gt + gw, gw * 1.3, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,230,150,0.8)'; ctx.lineWidth = 2;
    for (let k = 0; k < 9; k++) { const s = Math.PI + (k + 0.5) * Math.PI / 9; ctx.beginPath(); ctx.moveTo(cx + Math.cos(s) * gw * 1.08, gt + gw + Math.sin(s) * gw * 1.08); ctx.lineTo(cx + Math.cos(s) * gw * 1.35, gt + gw + Math.sin(s) * gw * 1.35); ctx.stroke(); }
    ctx.restore();
  }
  // alas bertingkat
  ctx.lineWidth = 2; ctx.strokeStyle = BATU_PATUNG.tepi;
  for (const [w, y0, h] of [[lebar, dasar - hp * 0.4, hp * 0.4], [lebar * 0.86, dasar - hp, hp * 0.6]]) {
    ctx.fillStyle = BATU_PATUNG.isi; ctx.fillRect(cx - w / 2, y0, w, h); ctx.strokeRect(cx - w / 2, y0, w, h);
    ctx.fillStyle = BATU_PATUNG.bayang; ctx.fillRect(cx - w / 2, y0 + h * 0.7, w, h * 0.3);
  }
  // empat pahlawan: formasi saling memunggungi, dua di depan agak besar
  const s = ht / 100, kaki = dasar - hp;
  const tokoh = [[-0.36, 0.86, 'penyihir', -1], [0.36, 0.86, 'penyembuh', 1], [-0.14, 1, 'ksatria', -1], [0.14, 1, 'pemanah', 1]];
  for (const [fx, sk, peran, arah] of tokoh) {
    ctx.save(); ctx.translate(cx + fx * lebar, kaki - (1 - sk) * 10 * s); ctx.scale(s * sk * arah, s * sk);
    patungPahlawan(peran);
    ctx.restore();
  }
  if (kabut > 0) { // kabut merayap dari bawah & samping, patung memudar kelabu
    ctx.save(); ctx.translate(cx, dasar); ctx.scale(lebar * 0.8, (dasar - gt) * (0.5 + 0.6 * kabut)); // selimut kabut lembut (elips)
    const gk = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gk.addColorStop(0, 'rgba(120,120,130,' + 0.8 * kabut + ')'); gk.addColorStop(0.65, 'rgba(130,130,140,' + 0.45 * kabut + ')'); gk.addColorStop(1, 'rgba(140,140,150,0)');
    ctx.fillStyle = gk; ctx.beginPath(); ctx.arc(0, 0, 1, Math.PI, 0); ctx.fill();
    ctx.restore();
    for (let i = 0; i < 16; i++) {
      const f = (i / 16), x = cx + (f - 0.5) * lebar * 1.4 + Math.sin(wkt * 0.7 + i) * 14;
      const naik = kabut * (0.35 + 0.45 * ((i * 7) % 5) / 4) * (dasar - gt);
      ctx.fillStyle = 'rgba(140,140,150,' + (0.45 * kabut) + ')';
      ctx.beginPath(); ctx.arc(x, dasar - naik * 0.5, 18 + naik * 0.35, 0, TAU); ctx.fill();
    }
  }
}
// Satu pahlawan batu (satuan: tinggi 100, asal = kaki tengah, menghadap kanan). Tanpa wajah.
function patungPahlawan(peran) {
  const B = BATU_PATUNG;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const isi = () => { ctx.fillStyle = B.isi; ctx.fill(); ctx.strokeStyle = B.tepi; ctx.lineWidth = 2.4; ctx.stroke(); };
  // aksesori belakang
  if (peran === 'penyihir' || peran === 'penyembuh') { // tongkat
    ctx.strokeStyle = B.tepi; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(22, -88); ctx.stroke();
    ctx.strokeStyle = B.isi; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(22, -2); ctx.lineTo(22, -86); ctx.stroke();
    ctx.beginPath(); if (peran === 'penyihir') ctx.arc(22, -94, 9, 0, TAU); else ctx.ellipse(22, -94, 6, 11, 0.5, 0, TAU); isi();
  }
  if (peran === 'pemanah') { // busur
    ctx.strokeStyle = B.tepi; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(14, -46, 30, -1.2, 1.2); ctx.stroke();
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(14 + Math.cos(-1.2) * 30, -46 + Math.sin(-1.2) * 30); ctx.lineTo(14 + Math.cos(1.2) * 30, -46 + Math.sin(1.2) * 30); ctx.stroke();
  }
  // badan: jubah/badan trapesium + kaki
  ctx.beginPath(); ctx.moveTo(-16, -50); ctx.lineTo(16, -50); ctx.lineTo(22, -4); ctx.lineTo(-22, -4); ctx.closePath(); isi();
  ctx.fillStyle = B.bayang; ctx.fillRect(-20, -14, 40, 8);
  // kepala tanpa wajah
  ctx.beginPath(); ctx.arc(0, -64, 16, 0, TAU); isi();
  if (peran === 'ksatria') { // helm + jambul + pedang terangkat
    ctx.beginPath(); ctx.arc(0, -66, 17, Math.PI, 0); ctx.closePath(); isi();
    ctx.beginPath(); ctx.ellipse(0, -86, 5, 9, 0, 0, TAU); isi();
    ctx.beginPath(); ctx.moveTo(16, -44); ctx.lineTo(26, -44); ctx.lineTo(30, -104); ctx.lineTo(24, -112); ctx.lineTo(20, -104); ctx.closePath(); isi();
    ctx.beginPath(); ctx.rect(13, -46, 18, 5); isi();
  } else if (peran === 'penyihir') { // topi runcing
    ctx.beginPath(); ctx.moveTo(-22, -68); ctx.lineTo(22, -68); ctx.lineTo(4, -108); ctx.closePath(); isi();
  } else if (peran === 'pemanah') { // tudung runcing ke belakang
    ctx.beginPath(); ctx.moveTo(-17, -60); ctx.quadraticCurveTo(-10, -86, 10, -80); ctx.lineTo(-28, -70); ctx.closePath(); isi();
  } else { // penyembuh: tudung bundar
    ctx.beginPath(); ctx.arc(0, -66, 19, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(18, -54); ctx.lineTo(-18, -54); ctx.closePath(); isi();
  }
}

// ---------- latar 'catatan' (Gua Kristal): lembar catatan peneliti kerajaan ----------
// Sketsa jaringan sepuluh tugu (dua di pusat, dua di tiap penjuru) dengan garis energi; titik kabut kelabu mengalir
// di sepanjang garis (Kabut bisa menyebar lewat jalur itu). Lambang penelitian di pojok; nama penulis tak terbaca
// (noda tinta), sesuai NASKAH Lv4. Waktu = c.tBaris.
function gambarLatarCatatan(c) {
  ctx.fillStyle = '#2b2540'; ctx.fillRect(0, 0, W, H);
  const a = areaPanggung(), t = c.tBaris || 0, muncul = clamp(t / 0.5, 0, 1);
  const h = Math.min(a.h - 16, W * 0.5), w = Math.min(W - 40, h * 1.45), x0 = a.cx - w / 2, y0 = a.y0 + (a.h - h) / 2;
  ctx.save(); ctx.globalAlpha = muncul; ctx.translate(a.cx, y0 + h / 2); ctx.rotate(-0.02); ctx.translate(-a.cx, -(y0 + h / 2));
  // kertas tua, sudut sobek
  ctx.fillStyle = '#efe0b8'; ctx.beginPath();
  ctx.moveTo(x0, y0); ctx.lineTo(x0 + w * 0.82, y0); ctx.lineTo(x0 + w * 0.86, y0 + h * 0.04); ctx.lineTo(x0 + w * 0.9, y0 + h * 0.01); ctx.lineTo(x0 + w, y0 + h * 0.06);
  ctx.lineTo(x0 + w, y0 + h); ctx.lineTo(x0, y0 + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(120,90,50,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  // jaringan tugu (tata letak serupa peta Arunika: pusat, lalu Selatan, Barat, Utara, Timur)
  const cx = x0 + w * 0.42, cy = y0 + h * 0.52, s = Math.min(w, h) * 0.36;
  const pusat = [[cx - s * 0.12, cy], [cx + s * 0.12, cy]];
  const luar = [[0, 0.55], [0, 0.95], [-0.6, -0.05], [-1.05, -0.12], [0.05, -0.55], [-0.08, -0.95], [0.6, 0.02], [1.05, -0.1]].map(([u, v]) => [cx + u * s, cy + v * s]);
  const garis = [[0, 1], [0, 2], [2, 3], [0, 4], [4, 5], [1, 6], [6, 7], [1, 8], [8, 9]];
  const titik = [...pusat, ...luar];
  ctx.strokeStyle = TINTA; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]);
  ctx.beginPath(); for (const [i, j] of garis) { ctx.moveTo(...titik[i]); ctx.lineTo(...titik[j]); } ctx.stroke(); ctx.setLineDash([]);
  for (const [px, py] of titik) { // tugu kecil
    ctx.fillStyle = TINTA; ctx.beginPath(); ctx.moveTo(px - 4, py + 6); ctx.lineTo(px - 2.5, py - 7); ctx.lineTo(px, py - 10); ctx.lineTo(px + 2.5, py - 7); ctx.lineTo(px + 4, py + 6); ctx.closePath(); ctx.fill();
  }
  // kabut mengalir di sepanjang jalur energi
  if (t > 0.6) for (const [i, j] of garis) for (let n = 0; n < 2; n++) {
    const f = ((t - 0.6) * 0.35 + n * 0.5 + i * 0.13) % 1, [ax, ay] = titik[i], [bx, by] = titik[j];
    ctx.fillStyle = 'rgba(120,118,135,' + (0.55 * Math.sin(f * Math.PI)) + ')';
    ctx.beginPath(); ctx.arc(lerp(ax, bx, f), lerp(ay, by, f), 4.5, 0, TAU); ctx.fill();
  }
  // tulisan tangan (coretan), lambang penelitian, dan noda tinta di tempat nama
  ctx.strokeStyle = 'rgba(74,50,24,0.55)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 6; i++) {
    const ly = y0 + h * 0.14 + i * h * 0.12, lx = x0 + w * 0.74, lw = w * (i % 3 === 2 ? 0.14 : 0.2);
    ctx.beginPath(); for (let k = 0; k <= 16; k++) { const xx = lx + lw * k / 16; ctx.lineTo(xx, ly + Math.sin(k * 1.9 + i) * 1.6); } ctx.stroke();
  }
  const lx = x0 + w * 0.84, ly = y0 + h * 0.84, lr = Math.min(w, h) * 0.06;
  ctx.strokeStyle = TINTA; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(lx - lr * 0.15, ly, lr * 0.62, Math.PI * 0.35, Math.PI * 1.65); ctx.stroke(); // bulan sabit
  gambarBintang(lx + lr * 0.25, ly - lr * 0.05, lr * 0.32, TINTA);
  ctx.fillStyle = 'rgba(40,28,18,0.75)'; // noda tinta: nama penulis tak terbaca
  for (const [dx, dy, r] of [[0, 0, 9], [10, 3, 6], [-9, 4, 5], [4, -6, 4]]) { ctx.beginPath(); ctx.arc(x0 + w * 0.66 + dx, y0 + h * 0.86 + dy, r, 0, TAU); ctx.fill(); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- latar 'kristal' (Rawa Kunang): sketsa alat berlekuk + kristal kecil dalam dudukan ----------
// Kiri: sketsa tinta sebuah alat (lingkaran bertingkat dengan lekukan berbentuk kristal di tengah). Kanan: kristal
// yang ditemukan, berwarna, bentuknya pas dengan lekukan (garis putus-putus menghubungkan). Fungsi alat TIDAK dijelaskan.
function gambarLatarKristal(c) {
  ctx.fillStyle = '#1f2b26'; ctx.fillRect(0, 0, W, H);
  const a = areaPanggung(), t = c.tBaris || 0, muncul = clamp(t / 0.5, 0, 1);
  const h = Math.min(a.h - 16, W * 0.5), w = Math.min(W - 40, h * 1.5), x0 = a.cx - w / 2, y0 = a.y0 + (a.h - h) / 2;
  ctx.save(); ctx.globalAlpha = muncul;
  ctx.fillStyle = '#efe0b8'; ctx.fillRect(x0, y0, w * 0.62, h); // lembar sketsa
  ctx.strokeStyle = 'rgba(120,90,50,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, w * 0.62, h);
  const cx = x0 + w * 0.31, cy = y0 + h * 0.5, s = Math.min(w * 0.62, h) * 0.36;
  ctx.strokeStyle = TINTA; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(cx, cy, s, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, s * 0.7, 0, TAU); ctx.stroke();
  for (let i = 0; i < 8; i++) { const q = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(cx + Math.cos(q) * s * 0.7, cy + Math.sin(q) * s * 0.7); ctx.lineTo(cx + Math.cos(q) * s, cy + Math.sin(q) * s); ctx.stroke(); }
  const k = s * 0.34; // lekukan berbentuk kristal (heksagon memanjang)
  ctx.setLineDash([4, 3]); ctx.beginPath();
  ctx.moveTo(cx, cy - k); ctx.lineTo(cx + k * 0.5, cy - k * 0.5); ctx.lineTo(cx + k * 0.5, cy + k * 0.5); ctx.lineTo(cx, cy + k); ctx.lineTo(cx - k * 0.5, cy + k * 0.5); ctx.lineTo(cx - k * 0.5, cy - k * 0.5); ctx.closePath(); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(74,50,24,0.55)'; ctx.lineWidth = 1.2; // coretan catatan di pinggir
  for (let i = 0; i < 4; i++) { const ly = y0 + h * 0.12 + i * h * 0.08, lx = x0 + w * 0.04; ctx.beginPath(); for (let n = 0; n <= 10; n++) ctx.lineTo(lx + w * 0.13 * n / 10, ly + Math.sin(n * 2 + i) * 1.4); ctx.stroke(); }
  // kristal sungguhan di kanan, membesar perlahan; garis putus menunjuk ke lekukan
  const kx = x0 + w * 0.82, ky = y0 + h * 0.5, uk = Math.min(w, h) / 70 * (0.9 + 0.1 * Math.sin(t * 2));
  if (t > 0.5) {
    ctx.strokeStyle = 'rgba(191,230,255,' + clamp((t - 0.5) * 2, 0, 0.8) + ')'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(kx - 12 * uk, ky); ctx.lineTo(cx + k * 0.7, cy); ctx.stroke(); ctx.setLineDash([]);
  }
  gambarKristalKecil(kx, ky, uk, t);
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- latar 'aliran' (Rawa Kunang): proyeksi Kirana, aliran energi tugu dulu vs sekarang ----------
// Dua panel hologram ungu. Kiri "Dulu": cahaya mengalir dari pusat ke semua tugu. Kanan "Sekarang": beberapa jalur
// berbalik arah dan membawa kabut kelabu ke arah pusat. Tidak menunjuk pelaku.
function gambarLatarAliran(c) {
  ctx.fillStyle = '#1c1830'; ctx.fillRect(0, 0, W, H);
  const a = areaPanggung(), t = c.tBaris || 0, muncul = clamp(t / 0.5, 0, 1);
  const h = Math.min(a.h - 16, W * 0.42), w = Math.min((W - 60) / 2, h * 1.2), y0 = a.y0 + (a.h - h) / 2;
  ctx.save(); ctx.globalAlpha = muncul;
  [['Dulu', a.cx - w - 10, false], ['Sekarang', a.cx + 10, true]].forEach(([judul, x0, balik]) => {
    ctx.fillStyle = 'rgba(155,106,216,0.14)'; ctx.fillRect(x0, y0, w, h);
    ctx.strokeStyle = 'rgba(200,170,255,0.6)'; ctx.lineWidth = 1.5; ctx.strokeRect(x0, y0, w, h);
    ctx.fillStyle = '#e6d8ff'; ctx.font = 'bold ' + Math.round(Math.max(12, h * 0.08)) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(judul, x0 + w / 2, y0 + 6);
    const cx = x0 + w / 2, cy = y0 + h * 0.56, s = Math.min(w, h) * 0.34;
    const luar = [[0, 1], [0.95, 0.1], [0, -1], [-0.95, 0.1], [0.6, 0.75], [-0.6, -0.75], [0.62, -0.72], [-0.62, 0.72]].map(([u, v]) => [cx + u * s, cy + v * s]);
    ctx.strokeStyle = 'rgba(200,170,255,0.45)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); for (const [px, py] of luar) { ctx.moveTo(cx, cy); ctx.lineTo(px, py); } ctx.stroke();
    luar.forEach(([px, py], i) => {
      const berbalik = balik && i % 3 !== 1; // sebagian besar jalur berbalik
      for (let n = 0; n < 2; n++) {
        let f = ((t * 0.45 + n * 0.5 + i * 0.11) % 1);
        if (berbalik) f = 1 - f;
        ctx.fillStyle = berbalik ? 'rgba(160,158,175,' + (0.75 * Math.sin(f * Math.PI)) + ')' : 'rgba(255,226,140,' + (0.9 * Math.sin(f * Math.PI)) + ')';
        ctx.beginPath(); ctx.arc(lerp(cx, px, f), lerp(cy, py, f), berbalik ? 4.5 : 3.2, 0, TAU); ctx.fill();
      }
      ctx.fillStyle = berbalik ? '#9a96ac' : '#ffe28c'; // tugu kecil
      ctx.beginPath(); ctx.moveTo(px - 3.5, py + 5); ctx.lineTo(px, py - 8); ctx.lineTo(px + 3.5, py + 5); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = balik ? '#c9a8ff' : '#fff1b8'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, TAU); ctx.fill(); // pusat
  });
  ctx.restore(); ctx.globalAlpha = 1;
}

// ---------- latar 'retakan' (Puncak Salju): sketsa peneliti, aliran energi menyeberangi sebuah retakan ----------
// Lembar sketsa tinta: di kiri tugu kecil, garis aliran (berpendar emas) bergerak ke kanan dan menyeberangi retakan
// bergerigi di tengah; sisi seberang retakan hanya diarsir samar (tidak dijelaskan apa di sana).
function gambarLatarRetakan(c) {
  ctx.fillStyle = '#1f2630'; ctx.fillRect(0, 0, W, H);
  const a = areaPanggung(), t = c.tBaris || 0, muncul = clamp(t / 0.5, 0, 1);
  const h = Math.min(a.h - 16, W * 0.42), w = Math.min(W - 60, h * 1.7), x0 = a.cx - w / 2, y0 = a.y0 + (a.h - h) / 2;
  ctx.save(); ctx.globalAlpha = muncul;
  ctx.fillStyle = '#efe0b8'; ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = 'rgba(120,90,50,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, w, h);
  const cx = x0 + w * 0.55;
  // sisi seberang: arsiran miring samar
  ctx.strokeStyle = 'rgba(74,50,24,0.22)'; ctx.lineWidth = 1;
  ctx.save(); ctx.beginPath(); ctx.rect(cx, y0 + 4, w * 0.45 - 4, h - 8); ctx.clip();
  for (let i = -h; i < w; i += 9) { ctx.beginPath(); ctx.moveTo(cx + i, y0); ctx.lineTo(cx + i + h, y0 + h); ctx.stroke(); }
  ctx.restore();
  // retakan bergerigi
  ctx.strokeStyle = TINTA; ctx.lineWidth = 2.4; ctx.beginPath();
  for (let i = 0; i <= 12; i++) { const y = y0 + 8 + (h - 16) * i / 12; ctx.lineTo(cx + (i % 2 ? 9 : -7) + Math.sin(i * 2.3) * 4, y); }
  ctx.stroke();
  // tugu-tugu kecil di kiri
  ctx.lineWidth = 1.6;
  const tugu = [[0.12, 0.3], [0.2, 0.7], [0.3, 0.45]];
  for (const [fx, fy] of tugu) { const x = x0 + w * fx, y = y0 + h * fy; ctx.beginPath(); ctx.moveTo(x - 6, y + 9); ctx.lineTo(x, y - 12); ctx.lineTo(x + 6, y + 9); ctx.closePath(); ctx.stroke(); }
  // garis aliran: dari tugu, berkumpul, menyeberang retakan
  const tuju = { x: x0 + w * 0.82, y: y0 + h * 0.5 };
  ctx.setLineDash([6, 5]); ctx.lineWidth = 1.6;
  for (const [fx, fy] of tugu) {
    const x = x0 + w * fx + 8, y = y0 + h * fy;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cx - 20, y0 + h * 0.5, tuju.x, tuju.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  // panah ujung + tanda tanya kecil di seberang
  ctx.beginPath(); ctx.moveTo(tuju.x + 10, tuju.y); ctx.lineTo(tuju.x - 4, tuju.y - 7); ctx.lineTo(tuju.x - 4, tuju.y + 7); ctx.closePath(); ctx.fillStyle = TINTA; ctx.fill();
  ctx.font = 'bold ' + Math.round(h * 0.12) + 'px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('?', x0 + w * 0.92, y0 + h * 0.5);
  // titik cahaya emas mengalir sepanjang garis
  for (const [fx, fy] of tugu) {
    const x = x0 + w * fx + 8, y = y0 + h * fy;
    for (let n = 0; n < 2; n++) {
      const f = (t * 0.4 + n * 0.5 + fx) % 1, u = 1 - f;
      const px = u * u * x + 2 * u * f * (cx - 20) + f * f * tuju.x, py = u * u * y + 2 * u * f * (y0 + h * 0.5) + f * f * tuju.y;
      ctx.fillStyle = 'rgba(255,200,80,' + (0.85 * Math.sin(f * Math.PI)) + ')'; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, TAU); ctx.fill();
    }
  }
  // coretan catatan di pojok
  ctx.strokeStyle = 'rgba(74,50,24,0.55)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) { const ly = y0 + h * 0.84 + i * h * 0.05, lx = x0 + w * 0.05; ctx.beginPath(); for (let n = 0; n <= 10; n++) ctx.lineTo(lx + w * 0.2 * n / 10, ly + Math.sin(n * 2 + i) * 1.3); ctx.stroke(); }
  ctx.restore(); ctx.globalAlpha = 1;
}

// Latar Lv8 (catatan[8]): peta tugu dari ruang penjagaan Benteng Goblin. Garis pantai kasar, tugu-tugu kecil (sebagian
// dicoret merah), panah putus-putus arah aliran yang berkumpul ke tengah, cap mahkota goblin di pojok. Tanpa nama tempat.
function gambarLatarPetaGoblin(c) {
  ctx.fillStyle = '#1f2630'; ctx.fillRect(0, 0, W, H);
  const a = areaPanggung(), t = c.tBaris || 0, muncul = clamp(t / 0.5, 0, 1);
  const h = Math.min(a.h - 16, W * 0.42), w = Math.min(W - 60, h * 1.6), x0 = a.cx - w / 2, y0 = a.y0 + (a.h - h) / 2;
  ctx.save(); ctx.globalAlpha = muncul;
  ctx.fillStyle = '#e9d6a6'; ctx.fillRect(x0, y0, w, h);
  ctx.strokeStyle = 'rgba(120,90,50,0.5)'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, w, h);
  const cx = x0 + w * 0.5, cy = y0 + h * 0.52, rx = w * 0.36, ry = h * 0.38;
  // garis pantai kasar
  ctx.strokeStyle = TINTA; ctx.lineWidth = 2; ctx.beginPath();
  for (let i = 0; i <= 24; i++) { const s = i / 24 * TAU, k = 1 + Math.sin(i * 2.7) * 0.07; ctx.lineTo(cx + Math.cos(s) * rx * k, cy + Math.sin(s) * ry * k); }
  ctx.closePath(); ctx.stroke();
  // tugu: sepuluh titik di sekitar tengah; sebagian dicoret
  const tugu = [];
  for (let i = 0; i < 9; i++) { const s = -Math.PI / 2 + i / 9 * TAU + 0.2; tugu.push([cx + Math.cos(s) * rx * 0.68, cy + Math.sin(s) * ry * 0.66, i % 3 !== 1]); }
  ctx.setLineDash([5, 5]); ctx.lineWidth = 1.4;
  for (const [x, y] of tugu) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lerp(x, cx, 0.82), lerp(y, cy, 0.82)); ctx.stroke(); }
  ctx.setLineDash([]);
  for (const [x, y] of tugu) { // ujung panah ke tengah
    const s = Math.atan2(cy - y, cx - x), px = lerp(x, cx, 0.82), py = lerp(y, cy, 0.82);
    ctx.fillStyle = TINTA; ctx.beginPath(); ctx.moveTo(px + Math.cos(s) * 7, py + Math.sin(s) * 7);
    ctx.lineTo(px + Math.cos(s + 2.5) * 6, py + Math.sin(s + 2.5) * 6); ctx.lineTo(px + Math.cos(s - 2.5) * 6, py + Math.sin(s - 2.5) * 6); ctx.closePath(); ctx.fill();
  }
  ctx.lineWidth = 1.6;
  for (const [x, y, coret] of tugu) {
    ctx.strokeStyle = TINTA; ctx.beginPath(); ctx.moveTo(x - 5, y + 8); ctx.lineTo(x, y - 10); ctx.lineTo(x + 5, y + 8); ctx.closePath(); ctx.stroke();
    if (coret) { ctx.strokeStyle = '#b8323f'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 8, y + 8); ctx.moveTo(x + 8, y - 8); ctx.lineTo(x - 8, y + 8); ctx.stroke(); ctx.lineWidth = 1.6; }
  }
  // tengah: lingkaran tebal bertitik (tujuan aliran), berdenyut pelan
  ctx.strokeStyle = TINTA; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 9 + Math.sin(t * 3) * 1.5, 0, TAU); ctx.stroke();
  ctx.fillStyle = TINTA; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, TAU); ctx.fill();
  // cap mahkota goblin & noda di pojok
  const mx = x0 + w * 0.88, my = y0 + h * 0.15;
  ctx.fillStyle = 'rgba(184,50,63,0.75)';
  ctx.beginPath(); ctx.moveTo(mx - 14, my + 8); ctx.lineTo(mx - 14, my - 6); ctx.lineTo(mx - 7, my + 1); ctx.lineTo(mx, my - 10); ctx.lineTo(mx + 7, my + 1); ctx.lineTo(mx + 14, my - 6); ctx.lineTo(mx + 14, my + 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(90,60,30,0.25)'; ctx.beginPath(); ctx.ellipse(x0 + w * 0.14, y0 + h * 0.82, 16, 9, 0.4, 0, TAU); ctx.fill();
  ctx.restore();
}
