'use strict';
// =====================================================================
// sinema.js — adegan pendek tanpa dialog (efek dramatis) + isi dunia untuk cerita.
//
// Penata adegan:
//   urutan([f1, f2, ...], akhir)  : tiap f(next) dijalankan bergiliran (sinema, dialog, upgrade...).
//   sinema(def)                   : langkah bertimer di G.mode 'sinema' (dunia berhenti, efek & kamera jalan).
//                                   def = { lama, mulai(), tiap(k, dt), selesai(), dunia(k, wkt) }
//   G.fokus = { x, y, z? }        : kamera menuju titik itu (aturKamera), null = membingkai tim.
//   G.kilat                       : layar berkilat putih (dtk), digambar render().
//   G.lambatT                     : gerak lambat (pukulan terakhir bos), update() memperlambat dt.
// Rangkaian Tugu Segel ada di tugu.js (mulaiTugu) dan memakai langkah-langkah di bawah.
//
// Isi dunia untuk cerita:
//   L.bosTidur / L.bosMurni : "boneka" bos (bukan musuh): tidur di arena sebelum bangun; setelah kalah
//                             tetap ada (dimurnikan / pusing) supaya bisa berbicara di adegan setelah bos.
//   L.lendi                 : Lendi mengekor tim mulai Level 2 (tidak bertarung, tidak bisa diserang).
//   proyeksi Ratu           : sosok tembus pandang selama adegan dialog di dunia (gambarProyeksiRatu).
// =====================================================================

function urutan(daftar, akhir) {
  let i = 0;
  const lanjut = () => { if (i < daftar.length) daftar[i++](lanjut); else if (akhir) akhir(); };
  lanjut();
}
const sinema = def => next => {
  G.sinema = { ...def, t: 0, next };
  G.mode = 'sinema';
  G.banner = null;
  lepasSemuaJari();
  if (G.sinema.mulai) G.sinema.mulai(); // this = G.sinema (dibaca juga oleh tiap/dunia)
};
function updateSinema(dt) {
  const s = G.sinema;
  if (!s) { G.mode = 'main'; return; }
  s.t += dt;
  const k = Math.min(1, s.t / s.lama);
  if (s.tiap) s.tiap(k, dt);
  updateEfek(dt);
  if (G.goyang > 0) G.goyang -= dt;
  aturKamera(false, dt);
  if (s.t >= s.lama) {
    G.sinema = null;
    G.mode = 'main';
    if (s.selesai) s.selesai();
    s.next();
  }
}
function gambarSinemaDunia(wkt) {
  const s = G.sinema;
  if (s && s.dunia) s.dunia(Math.min(1, s.t / s.lama), wkt);
}

// ---------- langkah-langkah rangkaian Tugu ----------
const ujungTugu = () => ({ x: L.tugu.x, y: L.tugu.y - 42 });
const timBerdiri = () => tim.filter(p => !p.tumbang);

// dinding kabut naik dari tanah
const KABUT_NAIK = () => ({
  lama: 0.9,
  mulai() { L.kabutK = 0; G.fokus = { x: L.tugu.x, y: L.tugu.y }; Snd.main('angin'); },
  tiap(k) { L.kabutK = k; },
  selesai() { L.kabutK = 1; },
});

// Tanda bangkit: berkas cahaya dari tugu ke tiap pahlawan, aura, lalu kilat putih → layar upgrade
const TANDA_BANGKIT = () => ({
  lama: 1.6,
  mulai() { Snd.main('bangkit'); for (const p of timBerdiri()) p.hadap = Math.PI / 2; },
  tiap(k) {
    if (Math.random() < 0.5) for (const p of timBerdiri()) partikel.push({ x: p.x + rnd(-12, 12), y: p.y + rnd(-6, 8), vx: 0, vy: -rnd(30, 70), t: 0, tMax: 0.7, uk: 2.5, warna: WARNA_SLOT[p.slot] });
    if (k >= 0.85 && !this.kilat) { this.kilat = true; G.kilat = 0.45; Snd.main('tanda'); }
  },
  dunia(k, wkt) {
    const u = ujungTugu(), a = Math.min(1, k / 0.25);
    for (const p of timBerdiri()) {
      const w = WARNA_SLOT[p.slot];
      ctx.globalAlpha = a * (0.55 + 0.25 * Math.sin(wkt * 12 + p.slot));
      ctx.strokeStyle = w; ctx.lineWidth = 3 + k * 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(p.x, p.y - 12); ctx.stroke();
      ctx.globalAlpha = a * 0.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, 14 + k * 16, 0, TAU); ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },
});

// setelah memilih upgrade: tiap pahlawan berpose, percikan warna, nama upgrade melayang
const POSE = () => ({
  lama: 1.4,
  mulai() {
    this.nama = [];
    for (const p of timBerdiri()) {
      p.hadap = Math.PI / 2;
      const lama = (G.upgradeSblm || [])[p.slot] || {}, kini = G.upgrade[p.slot] || {};
      const j = URUT_JALUR.find(j => (kini[j] || 0) > (lama[j] || 0));
      const u = j && UPGRADE[p.peranId] && UPGRADE[p.peranId][j] && UPGRADE[p.peranId][j][kini[j] - 1];
      if (u) this.nama.push({ p, teks: u.nama, warna: WARNA_SLOT[p.slot] });
      for (let i = 0; i < 22; i++) partikel.push(percikan(p.x, p.y - 8, i % 2 ? WARNA_SLOT[p.slot] : '#fff6b0', 170));
    }
    Snd.main('pulih');
  },
  dunia(k) {
    ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = k > 0.8 ? (1 - k) / 0.2 : Math.min(1, k / 0.15);
    // satu kolom di atas tim (urut dari kiri), garis tipis ke kepala pemiliknya: nama tidak saling menumpuk
    const ns = [...this.nama].sort((a, b) => a.p.x - b.p.x);
    if (ns.length) {
      const cx = ns.reduce((t, n) => t + n.p.x, 0) / ns.length, atas = Math.min(...ns.map(n => n.p.y)) - 56 - k * 10;
      ns.forEach((n, i) => {
        const y = atas - (ns.length - 1 - i) * 16;
        ctx.strokeStyle = n.warna; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(cx, y + 6); ctx.lineTo(n.p.x, n.p.y - 26); ctx.stroke();
      });
      ns.forEach((n, i) => teksTepi(n.teks, cx, atas - (ns.length - 1 - i) * 16, '#fff', n.warna, 3));
    }
    ctx.globalAlpha = 1;
  },
});

// tugu menyala: batu lingkaran menyala satu per satu, pilar cahaya, cincin energi, getar
const NYALA = () => ({
  lama: 2.2,
  mulai() {
    L.tuguFase = 'menyala'; L.tuguT = 0; L.batuNyala = 0;
    G.fokus = { x: L.tugu.x, y: L.tugu.y - 10, z: cam.z * 1.15 };
  },
  tiap(k) {
    L.tuguT = k * LAMA_NYALA;
    const b = Math.min(10, Math.floor(k / 0.6 * 10));
    if (b > L.batuNyala) { L.batuNyala = b; Snd.main('pilih'); }
    if (k >= 0.6 && !this.dentum) { this.dentum = true; G.goyang = 0.5; G.kilat = 0.25; Snd.main('dentum'); Snd.main('bangkit'); }
  },
  selesai() { L.tuguT = LAMA_NYALA; L.batuNyala = 10; },
  dunia(k) {
    if (k < 0.6) return;
    const f = (k - 0.6) / 0.4, { x, y } = L.tugu;
    const gr = ctx.createLinearGradient(0, y - 700, 0, y);
    gr.addColorStop(0, 'rgba(255,250,210,0)'); gr.addColorStop(1, 'rgba(255,250,210,' + (0.75 * (1 - f * 0.6)) + ')');
    ctx.fillStyle = gr; const lw = 26 + f * 20;
    ctx.fillRect(x - lw / 2, y - 700, lw, 700);
    for (let i = 0; i < 3; i++) {
      const r = (f + i * 0.18) * TUGU_R * 2.2;
      ctx.strokeStyle = 'rgba(255,240,170,' + Math.max(0, 0.7 - f - i * 0.15) + ')'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    }
  },
});

// bos bangun: kamera ke bos, gemetar, lumut/debu rontok, melompat & meraung → menjadi musuh sungguhan
const BANGUN = kz => ({
  lama: 1.7,
  mulai() { const b = L.bosTidur; G.fokus = { x: b.x, y: b.y - 10, z: cam.z * 1.1 }; },
  tiap(k) {
    const b = L.bosTidur;
    if (!b) return;
    if (k < 0.55) {
      b.gemetar = k * 2;
      if (Math.random() < 0.35) partikel.push({ x: b.x + rnd(-b.r, b.r), y: b.y - b.r - rnd(0, 20), vx: rnd(-20, 20), vy: 0, g: 260, t: 0, tMax: 0.8, uk: 3, warna: b.jenis === 'golem' ? '#6b8f3c' : '#c9b38a' });
    } else {
      if (!b.bangun) { b.bangun = true; G.goyang = 0.6; Snd.main('raung'); Snd.main('dentum');
        efek.push({ jenis: 'aura', ikut: b, r: b.r * 2.5, t: 0, tMax: 0.6 }); }
      b.gemetar = 0;
      b.lompatTinggi = Math.sin(Math.min(1, (k - 0.55) / 0.35) * Math.PI) * 26;
    }
  },
  selesai() {
    L.bosTidur = null;
    aktifkanZona(kz);
    L.gelT = 0; panggilGelombang();
    for (const e of musuh) if (e.d.bos) { e.muncul = 0; e.cd = 1.2; }
    L.tuguFase = 'bos';
  },
});

// ---------- boneka bos (tidur / dimurnikan / pusing) ----------
function bonekaBos(jenis, x, y, keadaan) {
  const d = MUSUH[jenis];
  return { boneka: keadaan, jenis, d, x, y, r: d.r, hadap: Math.PI / 2, animT: 0, aksi: null, kilat: 0, muncul: 0, hidup: true, lompatTinggi: keadaan === 'tidur' && jenis === 'rajaGoblin' ? 20 : 0 };
}
function siapkanBosTidur() {
  L.bosTidur = null; L.bosMurni = null;
  const z = L.zona.find(z => z.bos);
  if (!L.tugu || !z || !L.bosXY) return;
  L.bosTidur = bonekaBos(z.gelombang[0][0][0], L.bosXY.x, L.bosXY.y, 'tidur');
}
function gambarBonekaBawah(o) {
  if (o.boneka === 'tidur' && o.jenis === 'rajaGoblin' && !o.bangun) { // peti harta
    ctx.fillStyle = '#7a4a22'; kotakBulatDunia(o.x - 34, o.y - 2, 68, 30, 6); ctx.fill();
    ctx.fillStyle = '#9a6430'; kotakBulatDunia(o.x - 34, o.y - 12, 68, 14, 6); ctx.fill(); // tutup
    ctx.fillStyle = '#ffd24a'; ctx.fillRect(o.x - 34, o.y + 6, 68, 4); ctx.fillRect(o.x - 4, o.y - 4, 8, 13);
    ctx.fillStyle = '#fff3a0'; for (const dx of [-22, 18]) gambarBintang(o.x + dx, o.y - 13, 3, '#fff3a0'); // kilau koin
  }
}
function gambarBonekaAtas(o, wkt) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (o.boneka === 'tidur' && !o.bangun) {
    if (o.jenis === 'rajaGoblin') { // mata terpejam
      const y = o.y - o.lompatTinggi - 15.2;
      for (const x of [o.x + 10.4, o.x - 4.8]) {
        ctx.fillStyle = '#7fb84a'; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#2a2a10'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(x, y - 1.5, 3.5, 0.3, Math.PI - 0.3); ctx.stroke();
      }
    }
    if (o.jenis === 'golem') { // diselimuti lumut
      ctx.fillStyle = 'rgba(95,140,55,0.85)';
      for (const [dx, dy, r] of [[-18, -10, 12], [6, -20, 14], [20, -4, 11], [-4, 4, 12]]) { ctx.beginPath(); ctx.arc(o.x + dx, o.y + dy, r, 0, TAU); ctx.fill(); }
    }
    for (let i = 0; i < 3; i++) { // z z Z
      const t = (wkt * 0.6 + i / 3) % 1;
      ctx.globalAlpha = Math.sin(t * Math.PI);
      ctx.font = 'bold ' + (10 + i * 4) + 'px system-ui, sans-serif';
      teksTepi(i === 2 ? 'Z' : 'z', o.x + 16 + t * 18, o.y - o.r - 14 - t * 28, '#fff', 'rgba(60,60,90,0.8)', 3);
    }
    ctx.globalAlpha = 1;
  } else if (o.boneka === 'murni') { // kilau tenang
    for (let i = 0; i < 4; i++) { const a = wkt * 1.5 + i * 1.57; gambarBintang(o.x + Math.cos(a) * (o.r + 8), o.y - 10 + Math.sin(a) * 10, 3.5, '#fff6b0'); }
  } else if (o.boneka === 'pusing') { // bintang berputar di atas kepala
    for (let i = 0; i < 3; i++) { const a = wkt * 4 + i * 2.1; gambarBintang(o.x + Math.cos(a) * 18, o.y - o.r - 20 + Math.sin(a) * 5, 4, '#ffd24a'); }
  }
}
// dipanggil kalahkanMusuh untuk bos: Penjaga/dirasuki dimurnikan, penjahat pusing (kabur lewat adegan)
function bosDikalahkan(e) {
  L.bosMurni = bonekaBos(e.jenis, e.x, e.y, e.d.kabur ? 'pusing' : 'murni');
  G.lambatT = 1.0;
  G.fokus = { x: e.x, y: e.y - 10, z: cam.z * 1.3, lambat: true };
  for (let i = 0; i < 18; i++) partikel.push({ x: e.x + rnd(-20, 20), y: e.y - rnd(0, 30), vx: rnd(-90, 90), vy: rnd(-90, 0), t: 0, tMax: rnd(0.8, 1.4), uk: rnd(6, 10), warna: 'rgba(150,150,170,0.6)' }); // kabut buyar
}
// aksi yang dipicu baris naskah ({ aksi: 'nama' })
const AKSI_CERITA = {
  kabur() {
    const b = L && L.bosMurni;
    if (!b) return;
    efek.push({ jenis: 'kabur', x: b.x, y: b.y, e: { ...b, boneka: null }, kata: '', t: 0, tMax: 2.2 });
    for (let i = 0; i < 14; i++) partikel.push(percikan(b.x, b.y + 10, '#c9b38a', 120));
    Snd.main('lempar');
    L.bosMurni = null;
  },
  lendiMuncul() {
    const b = (L && (L.bosMurni || L.bosTidur)) || tim[0];
    if (!b || L.lendi) return;
    L.lendi = buatLendi(b.x + 34, b.y + 24);
    for (let i = 0; i < 12; i++) partikel.push(percikan(L.lendi.x, L.lendi.y, '#7ed957', 120));
    Snd.main('pop');
  },
};

// ---------- Lendi ----------
function buatLendi(x, y) { return { lendi: true, x, y, r: 10, d: {}, hadap: 0, gerak: 0, wajah: 'senang' }; }
function updateLendi(dt) {
  const q = L.lendi, hidup = timBerdiri();
  if (!q || !hidup.length) return;
  let cx = 0, cy = 0;
  for (const p of hidup) { cx += p.x; cy += p.y; }
  cx /= hidup.length; cy /= hidup.length;
  // bersembunyi di sisi tim yang menjauhi musuh terdekat
  let tx = cx, ty = cy + 26, bd = 220;
  for (const e of musuh) if (e.hidup) { const d = Math.hypot(e.x - cx, e.y - cy); if (d < bd) { bd = d; tx = cx - (e.x - cx) / d * 38; ty = cy - (e.y - cy) / d * 38; } }
  const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy);
  if (d > 600) { const t = titikBebasDekat(cx, cy + 20, q.r); q.x = t.x; q.y = t.y; return; }
  q.gerak = d > 14 ? q.gerak + dt : 0;
  if (d > 14) { const v = Math.min(140, d * 3) * dt; gerakkan(q, dx / d * v, dy / d * v); q.hadap = Math.atan2(dy, dx); }
}
function gambarLendiDunia(q, wkt) {
  const hop = q.gerak > 0 ? Math.abs(Math.sin(q.gerak * 9)) * 5 : 0;
  ctx.save(); ctx.translate(q.x, q.y + 9 - hop - (q.lompatTinggi || 0)); ctx.scale(0.3, 0.3);
  potretLendi(q.wajah || 'senang', wkt);
  ctx.restore();
}

// ---------- proyeksi Ratu ----------
let kanvasProyeksi = null;
function gambarProyeksiRatu(c, wkt) {
  const pr = c.proyeksi;
  if (!pr) return;
  const b = c.baris[c.i], bicara = b.siapa === 'ratu';
  const muncul = Math.min(1, c.t / 0.6), a = muncul * (bicara ? 0.9 : 0.4);
  const y = pr.y + Math.sin(wkt * 2) * 3;
  // berkas cahaya: dari puncak tugu, atau dari Tanda di tangan tiap pahlawan
  ctx.lineCap = 'round';
  if (pr.dariTugu) {
    const u = ujungTugu();
    ctx.strokeStyle = 'rgba(200,170,255,' + a * 0.6 + ')'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(pr.x, y + 4); ctx.stroke();
  } else for (const p of timBerdiri()) {
    ctx.strokeStyle = WARNA_SLOT[p.slot]; ctx.globalAlpha = a * 0.45; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 10); ctx.lineTo(pr.x, y + 4); ctx.stroke();
  }
  ctx.globalAlpha = a * 0.5; ctx.fillStyle = '#c8b0ff';
  ctx.beginPath(); ctx.ellipse(pr.x, y + 4, 22, 6, 0, 0, TAU); ctx.fill();
  // sosok: potret Ratu digambar ke kanvas kecil, diwarnai ungu muda + garis pindai, lalu ditempel tembus pandang
  if (!kanvasProyeksi) { kanvasProyeksi = document.createElement('canvas'); kanvasProyeksi.width = 180; kanvasProyeksi.height = 200; }
  const g = kanvasProyeksi.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 180, 200);
  g.translate(90, 196); g.scale(1.8, 1.8);
  kanvasPotret = g; try { potretRatu(b.siapa === 'ratu' ? (b.wajah || 'biasa') : 'biasa', wkt); } finally { kanvasPotret = null; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(190,160,255,0.35)'; g.fillRect(0, 0, 180, 200);
  g.fillStyle = 'rgba(255,255,255,0.22)';
  const geser = (wkt * 30) % 5;
  for (let yy = geser; yy < 200; yy += 5) g.fillRect(0, yy, 180, 1.5);
  const tinggi = 62, sk = tinggi / 180; // ±1,5× tinggi tokoh
  ctx.globalAlpha = a;
  ctx.drawImage(kanvasProyeksi, pr.x - 90 * sk, y - 196 * sk, 180 * sk, 200 * sk);
  ctx.globalAlpha = 1;
}
