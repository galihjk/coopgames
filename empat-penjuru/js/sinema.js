'use strict';
// =====================================================================
// sinema.js — adegan pendek tanpa dialog (efek dramatis) + isi dunia untuk cerita.
//
// Penata adegan:
//   urutan([f1, f2, ...], akhir)  : tiap f(next) dijalankan bergiliran (sinema, dialog, upgrade...).
//   sinema(def)                   : langkah bertimer di G.mode 'sinema' (dunia berhenti, efek & kamera jalan).
//                                   def = { lama, mulai(), tiap(k, dt), selesai(), dunia(k, wkt), layar(k, wkt) }
//                                   def.tahan: tidak berakhir sendiri setelah `lama`, tunggu `this.lepas` (mis. KREDIT)
//                                   def.ketuk(x, y) / def.lewati(): ketukan layar, tombol skill, tombol HP saat sinema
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
  if (s.t >= s.lama && (!s.tahan || s.lepas)) {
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
// lapisan layar (di atas dunia, satuan layar), mis. tangan bertanda di kuadran pemain saat POSE
function gambarSinemaLayar() {
  const s = G.sinema;
  if (!s || !s.layar) return;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  s.layar(Math.min(1, s.t / s.lama), performance.now() / 1000);
  ctx.globalAlpha = 1; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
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

// Tanda bangkit: cahaya berkumpul di puncak tugu → satu bola cahaya per pahlawan melayang melengkung ke tiap
// pahlawan (bergiliran, lonceng naik nada) → lingkaran rune & bintang penjuru menyala di tiap pahlawan →
// kilat putih + akor → layar upgrade.
const TB_KUMPUL = 0.24, TB_JEDA = 0.07, TB_TERBANG = 0.2, TB_PUNCAK = 0.86;
const TANDA_BANGKIT = () => ({
  lama: 2.6,
  mulai() {
    this.d = tim.map((p, i) => ({ p, i, mulai: TB_KUMPUL + i * TB_JEDA, tiba: false, jejak: [] }));
    const u = ujungTugu();
    for (const p of tim) {
      // Pemain yang tumbang bisa tertinggal di luar arena saat kabut menutup.
      if (p.tumbang && !dalamLingkaranTugu(p)) {
        const q = titikBebasDekat(L.tugu.x, L.tugu.y + T * 1.5, p.r);
        p.x = q.x; p.y = q.y;
      }
      p.hadap = Math.PI / 2;
    }
    if (tim.length) { // kamera mendekat: tugu & tim dalam satu bingkai
      const cx = (tim.reduce((t, p) => t + p.x, 0) / tim.length + u.x) / 2, cy = (tim.reduce((t, p) => t + p.y, 0) / tim.length + u.y) / 2;
      G.fokus = { x: cx, y: cy, z: cam.z * 1.3 };
    }
    Snd.main('tandaNaik');
  },
  tiap(k) {
    const u = ujungTugu();
    if (k < TB_KUMPUL + 0.1 && Math.random() < 0.8) { // percikan terhisap ke puncak tugu
      const s = Math.random() * TAU, r = rnd(50, 90);
      partikel.push({ x: u.x + Math.cos(s) * r, y: u.y + Math.sin(s) * r * 0.7, vx: -Math.cos(s) * r * 3, vy: -Math.sin(s) * r * 2.1, t: 0, tMax: 0.32, uk: 2.2, warna: Math.random() < 0.5 ? '#fff6b0' : '#bfe8ff' });
    }
    for (const o of this.d) {
      const p = o.p, w = WARNA_SLOT[p.slot];
      if (!o.tiba && k >= o.mulai + TB_TERBANG) {
        o.tiba = true; Snd.main('tandaTiba', o.i);
        const pulih = Math.round(p.hpMax - p.hp);
        if (!bangkitkanPemain(p, 1, 0)) p.hp = p.hpMax;
        if (pulih > 0) tambahTeks(p.x, p.y - 22, '+' + pulih, '#5dff78');
        for (let n = 0; n < 18; n++) partikel.push(percikan(p.x, p.y - 12, n % 2 ? w : '#ffffff', 160));
        efek.push({ jenis: 'aura', ikut: p, r: 34, t: 0, tMax: 0.45 });
      }
      if (o.tiba && Math.random() < 0.45) partikel.push({ x: p.x + rnd(-14, 14), y: p.y + rnd(-2, 8), vx: 0, vy: -rnd(40, 80), t: 0, tMax: 0.7, uk: 2.2, warna: Math.random() < 0.6 ? w : '#fff6b0' });
      if (o.tiba) p.poseAngkat = Math.min(1, (k - o.mulai - TB_TERBANG) / 0.3) * 6 + Math.sin(k * 30 + o.i) * 1;
    }
    if (k >= TB_PUNCAK && !this.kilat) {
      this.kilat = true; G.kilat = 0.5; G.goyang = 0.3; Snd.main('tandaPuncak');
      for (const o of this.d) for (let n = 0; n < 24; n++) partikel.push(percikan(o.p.x, o.p.y - 8, n % 3 ? WARNA_SLOT[o.p.slot] : '#fff6b0', 230));
    }
  },
  selesai() { for (const p of tim) p.poseAngkat = 0; },
  dunia(k, wkt) {
    const u = ujungTugu();
    // cahaya di puncak tugu: membesar saat berkumpul, mengecil saat bola-bola dilepas
    const lepas = this.d.filter(o => k >= o.mulai).length / Math.max(1, this.d.length);
    const rc = (Math.min(1, k / TB_KUMPUL) * 16 + 4) * (1 - lepas * 0.6) * (1 + 0.12 * Math.sin(wkt * 20));
    const gc = ctx.createRadialGradient(u.x, u.y, 0, u.x, u.y, rc * 2.2);
    gc.addColorStop(0, 'rgba(255,255,255,0.95)'); gc.addColorStop(0.35, 'rgba(255,246,176,0.7)'); gc.addColorStop(1, 'rgba(255,246,176,0)');
    ctx.fillStyle = gc; ctx.beginPath(); ctx.arc(u.x, u.y, rc * 2.2, 0, TAU); ctx.fill();
    bintangPenjuru(u.x, u.y, rc * 1.3, wkt * 2, '#fffbe0', 0.9);
    for (const o of this.d) {
      const p = o.p, w = WARNA_SLOT[p.slot];
      // bola cahaya terbang melengkung (kurva kuadrat, titik kendali tinggi di atas)
      if (k >= o.mulai && !o.tiba) {
        const f = Math.min(1, (k - o.mulai) / TB_TERBANG), e = f * f * (3 - 2 * f);
        const tx = p.x, ty = p.y - 14 - (p.poseAngkat || 0), kx = (u.x + tx) / 2 + (tx - u.x) * 0.2, ky = Math.min(u.y, ty) - 90;
        const x = (1 - e) * (1 - e) * u.x + 2 * (1 - e) * e * kx + e * e * tx, y = (1 - e) * (1 - e) * u.y + 2 * (1 - e) * e * ky + e * e * ty;
        o.jejak.push({ x, y }); if (o.jejak.length > 10) o.jejak.shift();
        o.jejak.forEach((q, n) => { ctx.globalAlpha = (n + 1) / o.jejak.length * 0.6; ctx.fillStyle = w; ctx.beginPath(); ctx.arc(q.x, q.y, 2.5 + n * 0.7, 0, TAU); ctx.fill(); });
        ctx.globalAlpha = 1;
        const gb = ctx.createRadialGradient(x, y, 0, x, y, 20);
        gb.addColorStop(0, '#ffffff'); gb.addColorStop(0.4, w); gb.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gb; ctx.beginPath(); ctx.arc(x, y, 20, 0, TAU); ctx.fill();
        bintangPenjuru(x, y, 12, wkt * 6, '#ffffff', 1);
      }
      if (!o.tiba) continue;
      // lingkaran rune di kaki + bintang penjuru di atas kepala
      const f = Math.min(1, (k - o.mulai - TB_TERBANG) / 0.25), puncak = k >= TB_PUNCAK ? (k - TB_PUNCAK) / (1 - TB_PUNCAK) : 0;
      const R = 22 + f * 12 + puncak * 34, putar = wkt * (1.5 + puncak * 6);
      ctx.globalAlpha = f * (1 - puncak); ctx.strokeStyle = w; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, R, R * 0.42, 0, 0, TAU); ctx.stroke();
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, R * 0.72, R * 0.3, 0, 0, TAU); ctx.stroke();
      ctx.fillStyle = w;
      for (let n = 0; n < 8; n++) { // rune kecil mengitari
        const s = putar + n * TAU / 8, rx = p.x + Math.cos(s) * R * 0.86, ry = p.y + 6 + Math.sin(s) * R * 0.36;
        ctx.beginPath(); ctx.moveTo(rx, ry - 3); ctx.lineTo(rx + 2, ry); ctx.lineTo(rx, ry + 3); ctx.lineTo(rx - 2, ry); ctx.closePath(); ctx.fill();
      }
      const hy = p.y - 56 - (p.poseAngkat || 0) - puncak * 10; // di atas label P1–P4
      bintangPenjuru(p.x, hy, 9 + f * 5 + Math.sin(wkt * 8) * 1.2, wkt * 1.5, w, f * (1 - puncak * 0.5));
      ctx.globalAlpha = 1;
    }
  },
});
// Bintang empat penjuru (lambang Tanda): empat ujung panjang + empat pendek, inti putih.
function bintangPenjuru(x, y, r, rot, warna, alfa) {
  if (r <= 0 || alfa <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = Math.min(1, alfa);
  ctx.fillStyle = warna; ctx.beginPath();
  for (let n = 0; n < 8; n++) {
    const s = n * Math.PI / 4, rr = n % 2 ? r * 0.45 : r, s2 = s + Math.PI / 8;
    ctx.lineTo(Math.cos(s) * rr, Math.sin(s) * rr); ctx.lineTo(Math.cos(s2) * r * 0.2, Math.sin(s2) * r * 0.2);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.22, 0, TAU); ctx.fill();
  ctx.restore();
}

// Setelah memilih upgrade: TRANSFORMASI. Pahlawan masih berwujud lama, terangkat dalam pusaran cahaya warna jalurnya,
// kilat putih → wujud baru (upgrade memang mengubah rupa), mendarat dengan semburan bintang, lalu nama upgrade.
const POSE_KILAT = 0.42; // titik k saat wujud berganti
const POSE = () => ({
  lama: 2.6,
  mulai() {
    this.nama = []; this.kilat = false; this.tangan = [];
    const tb = timBerdiri();
    for (const p of tb) {
      p.hadap = Math.PI / 2;
      const lama = (G.upgradeSblm || [])[p.slot] || {}, kini = G.upgrade[p.slot] || {};
      const baru = daftarUpgrade(p.peranId, kini).find(({ j, n }) => n ? n > (lama[j] || 0) : j !== lama.warisan);
      p.poseLv = salinBuild(lama);
      p.poseJ = baru?.j || null;
      if (baru) {
        const { ikon, warna } = gayaUpgrade(baru.j);
        this.nama.push({ p, teks: baru.u.nama, ikon, lv: baru.n, warna });
        // Tanda di punggung tangan, di kuadran pemain manusia: slot pilihannya menyala saat kilat (tanda.js)
        if (slotManusia(p.slot)) this.tangan.push({ p, lama: salinBuild(lama), kini: salinBuild(kini), j: baru.j });
      }
    }
    if (tb.length) {
      const cx = tb.reduce((t, p) => t + p.x, 0) / tb.length, cy = tb.reduce((t, p) => t + p.y, 0) / tb.length;
      G.fokus = { x: cx, y: cy - 24, z: cam.z * 1.25 };
    }
    Snd.main('tandaNaik');
  },
  tiap(k, dt) {
    const tb = timBerdiri();
    for (const p of tb) {
      if (p.kilat > 0) p.kilat -= dt; // updatePemain tidak jalan selama sinema
      const w = p.poseJ ? gayaUpgrade(p.poseJ).warna : WARNA_SLOT[p.slot];
      // terangkat sampai kilat, lalu mendarat memantul
      p.poseAngkat = k < POSE_KILAT ? Math.sin(Math.min(1, k / POSE_KILAT) * Math.PI / 2) * 16
        : 16 * Math.max(0, 1 - (k - POSE_KILAT) / 0.12) + (k < POSE_KILAT + 0.25 ? Math.abs(Math.sin((k - POSE_KILAT) * 25)) * 4 * (1 - (k - POSE_KILAT) / 0.25) : 0);
      if (k < POSE_KILAT && Math.random() < 0.7) { // percikan berpusar masuk
        const s = Math.random() * TAU, r = rnd(34, 48);
        partikel.push({ x: p.x + Math.cos(s) * r, y: p.y - 10 + Math.sin(s) * r * 0.6, vx: -Math.cos(s) * r * 2.2, vy: -Math.sin(s) * r * 1.3 - 20, t: 0, tMax: 0.45, uk: 2.5, warna: Math.random() < 0.5 ? w : '#fff6b0' });
      }
    }
    if (k >= POSE_KILAT && !this.kilat) {
      this.kilat = true; G.kilat = 0.3; G.goyang = 0.25;
      Snd.main('ubah');
      for (const p of tb) {
        const w = p.poseJ ? gayaUpgrade(p.poseJ).warna : WARNA_SLOT[p.slot];
        p.poseLv = null; p.kilat = 0.18; // wujud baru, siluet putih sesaat
        efek.push({ jenis: 'aura', ikut: p, r: 46, t: 0, tMax: 0.5 });
        for (let i = 0; i < 26; i++) partikel.push(percikan(p.x, p.y - 10, i % 3 ? w : '#fff6b0', 210));
      }
    }
  },
  selesai() { for (const p of tim) { p.poseLv = null; p.poseAngkat = 0; p.poseJ = null; p.kilat = 0; } G.fokus = null; },
  layar(k) { for (const t of this.tangan) gambarTanganPose(t, k, POSE_KILAT); },
  dunia(k, wkt) {
    for (const p of timBerdiri()) {
      const w = p.poseJ ? gayaUpgrade(p.poseJ).warna : WARNA_SLOT[p.slot];
      // pilar cahaya dari langit: menebal menjelang kilat, memudar sesudahnya
      const a = k < POSE_KILAT ? k / POSE_KILAT : Math.max(0, 1 - (k - POSE_KILAT) / 0.3);
      if (a > 0) {
        const lw = 10 + a * 18, gr = ctx.createLinearGradient(0, p.y - 260, 0, p.y + 6);
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, w); gr.addColorStop(1, '#ffffff');
        ctx.globalAlpha = a * 0.55; ctx.fillStyle = gr; ctx.fillRect(p.x - lw / 2, p.y - 260, lw, 266);
      }
      // cincin di kaki: berputar sebelum kilat, menyebar setelahnya
      ctx.strokeStyle = w; ctx.lineWidth = 3;
      if (k < POSE_KILAT) {
        ctx.globalAlpha = 0.8; ctx.setLineDash([6, 5]); ctx.lineDashOffset = -wkt * 40;
        ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, 22, 9, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      } else {
        const f = Math.min(1, (k - POSE_KILAT) / 0.35);
        ctx.globalAlpha = 1 - f; ctx.beginPath(); ctx.ellipse(p.x, p.y + 6, 22 + f * 50, 9 + f * 20, 0, 0, TAU); ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    if (k < POSE_KILAT + 0.05) return;
    // nama upgrade: satu kolom di atas tim (urut dari kiri), garis tipis ke kepala pemiliknya; muncul dengan memantul
    const kn = (k - POSE_KILAT - 0.05) / (1 - POSE_KILAT - 0.05);
    ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = kn > 0.85 ? (1 - kn) / 0.15 : Math.min(1, kn / 0.1);
    const ns = [...this.nama].sort((a, b) => a.p.x - b.p.x);
    if (ns.length) {
      const cx = ns.reduce((t, n) => t + n.p.x, 0) / ns.length, atas = Math.min(...ns.map(n => n.p.y)) - 58 - kn * 8;
      ns.forEach((n, i) => {
        const y = atas - (ns.length - 1 - i) * 17;
        ctx.strokeStyle = n.warna; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(cx, y + 7); ctx.lineTo(n.p.x, n.p.y - 28); ctx.stroke();
      });
      ns.forEach((n, i) => {
        const y = atas - (ns.length - 1 - i) * 17, sk = 1 + 0.35 * Math.max(0, 1 - kn / 0.12) * Math.sin(Math.min(1, kn / 0.12) * Math.PI);
        ctx.save(); ctx.translate(cx, y); ctx.scale(sk, sk);
        teksTepi(n.ikon + ' ' + n.teks + (n.lv ? '  Lv' + n.lv : ''), 0, 0, '#fff', n.warna, 3);
        ctx.restore();
      });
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
      if (Math.random() < 0.35) partikel.push({ x: b.x + rnd(-b.r, b.r), y: b.y - b.r - rnd(0, 20), vx: rnd(-20, 20), vy: 0, g: 260, t: 0, tMax: 0.8, uk: 3, warna: b.jenis === 'golem' ? '#6b8f3c' : b.jenis === 'tirta' ? '#8fd8ff' : b.jenis === 'cermin' ? '#c9c4dc' : b.jenis === 'senja' ? '#e8c47a' : b.jenis === 'beringin' ? '#5a7e5e' : b.jenis === 'himawan' ? '#dff1fb' : b.jenis === 'goblinator' ? '#8d8579' : b.jenis === 'fajar' ? '#ffe9a8' : b.jenis === 'pemudar' ? '#8a84a0' : '#c9b38a' });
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
  L.bosTidur = null; L.bosMurni = null; L.bosRuntuh = null; // bosRuntuh: reruntuhan Goblinator setelah Raja keluar
  const z = L.zona.find(z => z.bos);
  if (!L.tugu || !z || !L.bosXY) return;
  if (L.segel && !L.segel.pecah) return; // Lv10: Sang Pemudar masih tersegel sampai jebakan (kelabu.js)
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
  if (o.boneka === 'tidur' && !o.bangun && o.jenis !== 'pemudar' && o.jenis !== 'arka') { // Sang Pemudar tidak tidur: melayang menunggu (Lv10)
    if (o.jenis === 'rajaGoblin') { // mata terpejam
      const y = o.y - o.lompatTinggi - 15.2;
      for (const x of [o.x + 10.4, o.x - 4.8]) {
        ctx.fillStyle = '#7fb84a'; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#2a2a10'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(x, y - 1.5, 3.5, 0.3, Math.PI - 0.3); ctx.stroke();
      }
    }
    if (o.jenis === 'tirta') { // rumput laut & gelembung napas
      ctx.strokeStyle = '#3f8a4a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (const [dx, dy] of [[-22, -12], [8, -22], [24, 0]]) { ctx.beginPath(); ctx.moveTo(o.x + dx, o.y + dy); ctx.quadraticCurveTo(o.x + dx + 8, o.y + dy + 10, o.x + dx + 2, o.y + dy + 20); ctx.stroke(); }
      const g = (wkt * 0.8) % 1;
      ctx.strokeStyle = 'rgba(220,245,255,' + (1 - g) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(o.x - 30, o.y - 4 - g * 30, 3 + g * 3, 0, TAU); ctx.stroke();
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
  } else if (o.boneka === 'rusak') { // reruntuhan mesin: asap tebal
    partikelAsap(o, rnd(-20, 20), -20, true);
  } else if (o.boneka === 'pusing') { // bintang berputar di atas kepala
    for (let i = 0; i < 3; i++) { const a = wkt * 4 + i * 2.1; gambarBintang(o.x + Math.cos(a) * 18, o.y - o.r - 20 + Math.sin(a) * 5, 4, '#ffd24a'); }
  }
}
// dipanggil kalahkanMusuh untuk bos: Penjaga/dirasuki dimurnikan, penjahat pusing (kabur lewat adegan), cermin retak
function bosDikalahkan(e) {
  L.bosMurni = bonekaBos(e.jenis, e.x, e.y, e.d.kabur ? 'pusing' : e.d.retak ? 'retak' : e.d.rusak ? 'rusak' : e.d.lemah ? 'lemah' : e.d.berlutut ? 'berlutut' : 'murni');
  if (e.d.retak) { G.kilat = 0.3; Snd.main('tink'); }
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
  // Gua Kristal (gua.js): Lendi menyusup ke celah di atas meja penelitian / ke balik cermin yang retak
  lendiCelah() { if (L) lendiKeCelah(); },
  lendiSketsa() { if (L) lendiKeCermin(); },
  // Gurun Emas: Lendi melompat ke depan Senja sambil mengangkat catatan dari Gua Kristal
  lendiCatatan() {
    const q = L && L.lendi, b = L && (L.bosMurni || L.bosTidur);
    if (!q) return;
    if (b) lendiLoncat(b.x + (q.x < b.x ? -1 : 1) * (b.r + 26), b.y + 18);
    q.kertas = true; q.wajah = 'senang';
  },
  // Rawa Kunang (rawa.js): Lendi melompat ke meja di pondok penelitian dan mengangkat kristal kecil dari dudukannya
  lendiKristal() {
    const q = L && L.lendi;
    if (!q || !L.meja) return;
    lendiLoncat(L.meja.x + T * 0.95, L.meja.y + T * 0.9);
    q.kristal = true; q.wajah = 'kaget';
    if (L.kristalRawa === 'ada') L.kristalRawa = 'diambil';
  },
  // ...lalu memasukkannya ke tas (tidak ada menu upgrade; NASKAH Lv6)
  lendiSimpan() {
    const q = L && L.lendi;
    if (!q || !q.kristal) return;
    q.kristal = false;
    for (let i = 0; i < 8; i++) partikel.push(percikan(q.x, q.y - 10, '#bfe6ff', 70));
    Snd.main('pop');
  },
  // Puncak Salju (salju.js): Lendi membeku sesaat lalu menggigil (jam gambar, berjalan selama dialog)
  lendiBeku() {
    const q = L && L.lendi;
    if (!q) return;
    q.beku = performance.now() / 1000; q.wajah = 'kaget';
    for (let i = 0; i < 10; i++) partikel.push(percikan(q.x, q.y - 6, '#dff3ff', 70));
    Snd.main('tink');
  },
  // ...lalu melompat ke meja pengamatan dan mengangkat sketsa
  lendiAmbilSketsa() {
    const q = L && L.lendi;
    if (!q || !L.meja) return;
    lendiLoncat(L.meja.x + T * 0.95, L.meja.y + T * 0.9);
    q.kertas = true; q.beku = 0; q.wajah = 'bingung';
    if (L.sketsaSalju === 'ada') L.sketsaSalju = 'diambil';
  },
  // ...dan menyimpannya di tas bersama kristal
  lendiSimpanSketsa() {
    const q = L && L.lendi;
    if (!q || !q.kertas) return;
    q.kertas = false;
    for (let i = 0; i < 8; i++) partikel.push(percikan(q.x, q.y - 10, '#f4ead0', 70));
    Snd.main('pop');
  },
  // Benteng Goblin (benteng.js): Lendi menyelip lewat jeruji ke meja di dalam sel dan keluar membawa peta
  lendiJeruji() { if (L) lendiKeJeruji(); },
  // ...lalu memasukkannya ke tas
  lendiSimpanPeta() {
    const q = L && L.lendi;
    if (!q) return;
    q.celah = null; q.kertas = false;
    for (let i = 0; i < 8; i++) partikel.push(percikan(q.x, q.y - 10, '#efe0b8', 70));
    Snd.main('pop');
  },
  // Goblinator mengangkat lengan, mesin bergetar, Raja hampir terjatuh (jam gambar, berjalan selama dialog)
  mesinPamer() {
    const e = (typeof musuh !== 'undefined' && musuh.find(e => e.hidup && e.jenis === 'goblinator')) || (L && L.bosTidur);
    if (!e) return;
    e.pamer = performance.now() / 1000; G.goyang = Math.max(G.goyang || 0, 0.3); Snd.main('dentum');
  },
  // Raja Goblin merangkak keluar dari reruntuhan Goblinator (boneka Raja pusing; reruntuhan tetap di tempat)
  rajaKeluar() {
    const b = L && L.bosMurni;
    if (!b || b.jenis !== 'goblinator') return;
    b.rajaKeluar = true; L.bosRuntuh = b;
    const t = titikBebasDekat(b.x + 40, b.y + b.r + 20, 26);
    L.bosMurni = bonekaBos('rajaGoblin', t.x, t.y, 'pusing');
    for (let i = 0; i < 12; i++) partikel.push(percikan(t.x, t.y, '#8d8579', 110));
    Snd.main('pop');
  },
  // sekilas sosok berjubah kelabu di permukaan Cermin Kelabu (jam gambar, berjalan selama dialog)
  sosokCermin() { if (L) { L.sosokCermin = performance.now() / 1000; Snd.main('tink'); } },
  lendiMuncul() {
    const b = (L && (L.bosMurni || L.bosTidur)) || tim[0];
    if (!b || L.lendi) return;
    L.lendi = buatLendi(b.x + 34, b.y + 24);
    for (let i = 0; i < 12; i++) partikel.push(percikan(L.lendi.x, L.lendi.y, '#7ed957', 120));
    Snd.main('pop');
  },
};
Object.assign(AKSI_CERITA, AKSI_KELABU); // Benteng Kelabu: segel, Arka, ruang penelitian (kelabu.js)

// ---------- Lendi ----------
function buatLendi(x, y) { return { lendi: true, x, y, r: 10, d: {}, hadap: 0, gerak: 0, wajah: 'senang' }; }
const posisiLendiValid = (x, y) => Number.isFinite(x) && Number.isFinite(y) && x >= 0 && y >= 0 && x < L.w * T && y < L.h * T;
function updateLendi(dt) {
  const q = L.lendi;
  if (!q || q.dikendali) return; // Lv11: Lendi mengendap ke alat Arka (perbatasan.js)
  const hidup = timBerdiri().filter(p => posisiLendiValid(p.x, p.y));
  let cx = 0, cy = 0;
  for (const p of hidup) { cx += p.x; cy += p.y; }
  cx = hidup.length ? cx / hidup.length : L.mulai.x;
  cy = hidup.length ? cy / hidup.length : L.mulai.y;
  if (!posisiLendiValid(q.x, q.y)) { lendiLoncat(cx, cy + 20); return; }
  if (!hidup.length) return;
  // Zona tempur aktif (termasuk bos): Lendi bersembunyi di tepi luar zona dan baru menyusul tim setelah zona beres
  // (usul pemilik 19-12-2026). Titik sembunyi dipilih sekali saat zona aktif.
  if (L.zonaAktif >= 0) {
    if (!q.sembunyi || q.sembunyi.zona !== L.zonaAktif) q.sembunyi = titikSembunyiLendi(q, L.zona[L.zonaAktif]);
    const s = q.sembunyi;
    if (s) {
      const dx = s.x - q.x, dy = s.y - q.y, d = Math.hypot(dx, dy);
      if (d > 600) { lendiLoncat(s.x, s.y); return; }
      q.ngumpet = d <= 14;
      if (q.ngumpet) { q.gerak = 0; q.macetT = 0; return; }
      lendiJalan(q, s.x, s.y, dt, () => lendiLoncat(s.x, s.y));
      return;
    }
  }
  q.sembunyi = null; q.ngumpet = false;
  // bersembunyi di sisi tim yang menjauhi musuh terdekat
  let tx = cx, ty = cy + 26, bd = 220;
  for (const e of musuh) if (e.hidup && posisiLendiValid(e.x, e.y)) {
    const dx = e.x - cx, dy = e.y - cy, d = Math.hypot(dx, dy);
    if (d < bd) {
      bd = d;
      tx = d > 0 ? cx - dx / d * 38 : cx;
      ty = d > 0 ? cy - dy / d * 38 : cy + 26;
    }
  }
  const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy);
  if (d > 600) { lendiLoncat(cx, cy + 20); return; }
  if (d <= 14) { q.gerak = 0; q.macetT = 0; return; }
  lendiJalan(q, tx, ty, dt, () => lendiLoncat(cx, cy + 20));
}
// Lendi berjalan ke (tx, ty). Terhalang (pohon, dinding tangga) → cari jalan seperti bot; lama tak maju → macet().
function lendiJalan(q, tx, ty, dt, macet) {
  const dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy);
  q.gerak += dt;
  let ax = dx, ay = dy;
  if (!pandangBebas(q, { x: tx, y: ty })) { const j = arahJalan(q, tx, ty, dt); if (j) { ax = j[0]; ay = j[1]; } }
  const da = Math.hypot(ax, ay) || 1, v = Math.min(140, d * 3) * dt, x0 = q.x, y0 = q.y;
  gerakkan(q, ax / da * v, ay / da * v); q.hadap = Math.atan2(ay, ax);
  const maju = Math.hypot(q.x - x0, q.y - y0) > v * 0.3;
  q.macetT = maju || d < 60 ? 0 : (q.macetT || 0) + dt;
  if (q.macetT > 1.2) macet();
}
// Titik sembunyi: dari posisi Lendi saat zona aktif, mundur menjauhi tengah zona sampai di luar kotaknya (maks ±4 petak).
// Tak ketemu petak bebas di luar (zona mencakup titik mulai / arena) → titik bebas terjauh di arah itu.
function titikSembunyiLendi(q, z) {
  if (!z) return null;
  const zx = (z.x + z.w / 2) * T, zy = (z.y + z.h / 2) * T;
  let ux = q.x - zx, uy = q.y - zy; const u = Math.hypot(ux, uy) || 1; ux /= u; uy /= u;
  const diLuar = (x, y) => x < z.x * T - 8 || x > (z.x + z.w) * T + 8 || y < z.y * T - 8 || y > (z.y + z.h) * T + 8;
  let akhir = { zona: L.zonaAktif, x: q.x, y: q.y };
  for (let s = 0; s <= 40 * T; s += T / 2) {
    const x = q.x + ux * s, y = q.y + uy * s;
    if (!posisiLendiValid(x, y) || (s > T && tabrak(x, y, q.r) && !diLuar(x, y))) break;
    if (!tabrak(x, y, q.r)) akhir = { zona: L.zonaAktif, x, y };
    if (diLuar(x, y)) {
      for (let t = 0; t <= 4 * T; t += T / 2) { // sedikit lebih jauh dari tepi bila bisa
        const x2 = x + ux * (T - t / 4), y2 = y + uy * (T - t / 4);
        if (posisiLendiValid(x2, y2) && !tabrak(x2, y2, q.r)) return { zona: L.zonaAktif, x: x2, y: y2 };
      }
      if (!tabrak(x, y, q.r)) return { zona: L.zonaAktif, x, y };
    }
  }
  return akhir;
}
// Lendi meloncat ke (x, y). Posisi logika langsung pindah; gambarnya menempuh busur dari posisi lama (q.loncat).
function lendiLoncat(x, y) {
  const q = L.lendi; if (!q || !posisiLendiValid(x, y)) return;
  const t = titikBebasDekat(x, y, q.r);
  const asalValid = posisiLendiValid(q.x, q.y);
  if (asalValid && Math.hypot(t.x - q.x, t.y - q.y) < 20) return;
  q.loncat = asalValid ? { x0: q.x, y0: q.y, k: 0 } : null;
  q.x = t.x; q.y = t.y; q.macetT = 0; q.botJalan = null;
  Snd.main('pop');
}
function gambarLendiDunia(q, wkt) {
  if (q.masukPortal) return; // Lv11: sudah masuk portal pulang
  if (gambarLendiCelah(q, wkt)) return; // menyusup ke celah / balik cermin (gua.js)
  let hop = q.gerak > 0 ? Math.abs(Math.sin(q.gerak * 9)) * 5 : 0, x = q.x, y = q.y;
  const l = q.loncat;
  if (l) { // busur loncatan, waktunya dari jam gambar supaya tetap jalan saat dunia berhenti (sinema/dialog)
    l.k += Math.min(0.05, Math.max(0, wkt - (l.wkt || wkt))) / 0.55; l.wkt = wkt;
    if (l.k >= 1) { q.loncat = null; for (let i = 0; i < 8; i++) partikel.push(percikan(q.x, q.y + 6, '#7ed957', 90)); }
    else { x = lerp(l.x0, q.x, l.k); y = lerp(l.y0, q.y, l.k); hop = Math.sin(l.k * Math.PI) * Math.min(90, 30 + Math.hypot(q.x - l.x0, q.y - l.y0) * 0.25); }
  }
  const beku = q.beku ? wkt - q.beku : -1; // Puncak Salju: membeku 1,3 dtk, lalu menggigil
  if (beku > 1.3 && beku < 3.2) x += Math.sin(wkt * 70) * 1.6;
  if (q.ngumpet && !l) { // bersembunyi: meringkuk di balik batu kecil, sesekali mengintip
    const intip = Math.max(0, Math.sin(wkt * 1.3)) ** 6 * 7;
    ctx.save(); ctx.translate(x, y + 8 - intip); ctx.scale(0.27, 0.24);
    potretLendi(intip > 3 ? 'kaget' : 'bingung', wkt);
    ctx.restore();
    ctx.fillStyle = '#6f6a63'; ctx.beginPath(); ctx.ellipse(x, y + 10, 15, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8d877e'; ctx.beginPath(); ctx.ellipse(x - 3, y + 7, 10, 5, -0.2, 0, TAU); ctx.fill();
    return;
  }
  ctx.save(); ctx.translate(x, y + 9 - hop - (q.lompatTinggi || 0)); ctx.scale(0.3, 0.3);
  potretLendi(q.wajah || 'senang', wkt);
  ctx.restore();
  if (beku >= 0 && beku < 1.3) { // bongkah es tipis menyelimuti
    ctx.fillStyle = 'rgba(190,230,250,0.55)'; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x - 13, y + 10); ctx.lineTo(x - 14, y - 22); ctx.lineTo(x - 4, y - 30); ctx.lineTo(x + 12, y - 26); ctx.lineTo(x + 14, y + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (q.kristal && !q.loncat) gambarKristalKecil(x + 1, y - 30 + Math.sin(wkt * 4) * 2, 1.1, wkt); // kristal rawa (rawa.js)
  if (q.kertas && !q.loncat) { // catatan diangkat tinggi-tinggi (adegan Senja)
    const ky = y - 30 + Math.sin(wkt * 4) * 2;
    ctx.save(); ctx.translate(x + 2, ky); ctx.rotate(Math.sin(wkt * 3) * 0.12);
    ctx.fillStyle = '#f4e6c2'; ctx.fillRect(-9, -7, 18, 14);
    ctx.strokeStyle = '#a07a3a'; ctx.lineWidth = 1; ctx.strokeRect(-9, -7, 18, 14);
    ctx.strokeStyle = 'rgba(90,60,30,0.7)';
    for (const yy of [-3, 0, 3]) { ctx.beginPath(); ctx.moveTo(-6, yy); ctx.lineTo(6, yy); ctx.stroke(); }
    ctx.restore();
  }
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
