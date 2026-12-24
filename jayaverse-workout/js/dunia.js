// dunia.js — menggambar semua yang tampil: video latar (silang-pudar di sambungan loop), benda yang datang dari
// titik hilang, Kak Anti, Bubu, penghuni pulau, Gelang Jaya (HUD), panel kamera, dan efek.
//
// Tata letak video: memenuhi layar (cover) tetapi DIJANGKAR KE KIRI ATAS, jadi yang terpotong selalu sisi kanan/
// bawah. Dengan begitu label "AI" di kiri atas video tidak pernah terpotong (keputusan pemilik), dan watermark
// Dreamina di kanan bawah terpotong atau tertutup Gelang Jaya.
(function () {
  const JW = window.JW = window.JW || {};
  const A = () => JW.aset;

  const VW = 1248, VH = 704;  // ukuran bingkai video Dreamina
  const D = JW.dunia = {
    W: 0, H: 0, ctx: null,
    latar: { jenis: 'gerbang', klip: null, aktif: 0 },
    vp: { x: 0.5, y: 0.5 },
    objek: [], partikel: [],
    anti: { tampil: false, pose: 'bicara', daftar: null, periode: 1.2, a: 0 },
    bubu: { tampil: false, pose: 'senang', a: 0 },
    kakaktua: null, kepiting: null, telurTerbang: null, cipratan: null,
    isyarat: null, gerbang: 0, kilat: 0, goyang: 0, merah: 0, waktu: 0,
    hud: { matahari: null, telur: null }, kejar: null,
    kameraBesar: false, uji: false, dalamPermainan: false,
  };

  D.init = function (canvas) {
    D.canvas = canvas; D.ctx = canvas.getContext('2d');
    const ubah = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      D.W = window.innerWidth; D.H = window.innerHeight;
      canvas.width = Math.round(D.W * dpr); canvas.height = Math.round(D.H * dpr);
      D.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', ubah); ubah();
  };

  D.reset = function () {
    D.objek = []; D.partikel = []; D.kakaktua = null; D.kepiting = null; D.telurTerbang = null; D.cipratan = null;
    D.isyarat = null; D.gerbang = 0; D.kilat = 0; D.goyang = 0; D.merah = 0; D.kejar = null;
    D.hud.matahari = null; D.hud.telur = null;
    D.anti.tampil = false; D.bubu.tampil = false; D.anti.a = 0; D.bubu.a = 0;
    D.aturLatar('gerbang');
  };

  // ---------- Latar ----------
  D.aturLatar = function (jenis, klip, vp) {
    const lama = D.latar.klip && A().video[D.latar.klip];
    if (lama) lama.forEach(v => v.pause());
    D.latar = { jenis, klip: klip || null, aktif: 0 };
    if (vp) D.vp = vp;
    if (klip) {
      const [a, b] = A().videoKlip(klip);
      a.currentTime = 0; b.currentTime = 0; b.pause();
    }
  };

  // Ukuran video di layar dan kotak Gelang Jaya (menutup watermark di x ≥ 76%, y ≥ 90% bingkai video).
  function tataLetak() {
    const s = Math.max(D.W / VW, D.H / VH);
    const vid = { s, w: VW * s, h: VH * s };
    const u = D.H / 100;
    const minW = Math.min(D.W * 0.4, 46 * u), minH = 19 * u;
    const x = Math.min(0.76 * vid.w - 10, D.W - minW), y = Math.min(0.90 * vid.h - 10, D.H - minH);
    return { vid, u, hud: { x, y, w: D.W - x, h: D.H - y } };
  }
  D.tataLetak = tataLetak;

  function updateVideo(dt) {
    if (D.latar.jenis !== 'video') return;
    const [v0, v1] = A().videoKlip(D.latar.klip);
    const pasang = [v0, v1], cur = pasang[D.latar.aktif], lain = pasang[1 - D.latar.aktif];
    const laju = D.lajuVideo != null ? D.lajuVideo : JW.gerak.tim.kecepatan;
    const jalan = !D.jedaVideo && laju > 0.08;
    for (const v of pasang) {
      if (jalan) v.playbackRate = Math.max(0.15, Math.min(1.7, laju));
    }
    if (!jalan) { pasang.forEach(v => { if (!v.paused) v.pause(); }); return; }
    if (cur.paused && !cur.ended) cur.play().catch(() => {});
    const F = 0.8, dur = cur.duration || 8;
    if (cur.currentTime > dur - F || cur.ended) {
      if (lain.paused) { if (lain.currentTime > 0.5) lain.currentTime = 0; lain.play().catch(() => {}); }
      if (cur.ended || cur.currentTime >= dur - 0.05) {
        cur.pause(); cur.currentTime = 0; D.latar.aktif = 1 - D.latar.aktif;
      }
    } else if (!lain.paused) lain.pause();
  }

  function gambarLatar(ctx, L) {
    if (D.latar.jenis === 'video') {
      const pasang = A().videoKlip(D.latar.klip), cur = pasang[D.latar.aktif], lain = pasang[1 - D.latar.aktif];
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, D.W, D.H);
      if (cur.readyState >= 2) ctx.drawImage(cur, 0, 0, L.vid.w, L.vid.h);
      const F = 0.8, dur = cur.duration || 8;
      if (lain.readyState >= 2 && !lain.paused && cur.currentTime > dur - F) {
        ctx.globalAlpha = Math.min(1, (cur.currentTime - (dur - F)) / F);
        ctx.drawImage(lain, 0, 0, L.vid.w, L.vid.h);
        ctx.globalAlpha = 1;
      }
      return;
    }
    // Ruang Gerbang (digambar kode): ruang ungu dengan lantai berpola dan Gerbang Jaya beriak pelangi
    const g = ctx.createLinearGradient(0, 0, 0, D.H);
    g.addColorStop(0, '#1a1040'); g.addColorStop(0.5, '#2e1d63'); g.addColorStop(1, '#140c30');
    ctx.fillStyle = g; ctx.fillRect(0, 0, D.W, D.H);
    const vx = D.W * 0.5, vy = D.H * 0.48;
    ctx.strokeStyle = 'rgba(160,140,255,.18)'; ctx.lineWidth = 1.5;
    for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(vx + i * D.W * 0.12, D.H); ctx.stroke(); }
    const geser = (D.waktu * 0.25 + D.gerbang * 3) % 1;
    for (let k = 0; k < 8; k++) {
      const f = 1 / (1 + 8 * (1 - ((k + geser) / 8)));
      const y = vy + (D.H - vy) * f; ctx.globalAlpha = f; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(D.W, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // gerbang: cincin pelangi yang membesar saat pemain melangkah mendekat
    const r = D.H * (0.13 + D.gerbang * 0.9);
    const warna = ['#ff5b5b', '#ffa24a', '#ffe14a', '#6ee06e', '#4fc3ff', '#7a6bff', '#c46bff'];
    for (let i = 0; i < warna.length; i++) {
      const riak = Math.sin(D.waktu * 3 + i * 0.8) * r * 0.02;
      ctx.beginPath(); ctx.ellipse(vx, vy, r * (1 - i * 0.06) + riak, r * 1.35 * (1 - i * 0.06) + riak, 0, 0, Math.PI * 2);
      ctx.strokeStyle = warna[i]; ctx.lineWidth = r * 0.05; ctx.globalAlpha = 0.85; ctx.stroke();
    }
    const isi = ctx.createRadialGradient(vx, vy, 0, vx, vy, r * 0.75);
    isi.addColorStop(0, 'rgba(255,255,255,.9)'); isi.addColorStop(1, 'rgba(180,160,255,.15)');
    ctx.globalAlpha = 0.7; ctx.fillStyle = isi;
    ctx.beginPath(); ctx.ellipse(vx, vy, r * 0.62, r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // ---------- Proyeksi benda dari titik hilang ----------
  // d: 1 = jauh (di titik hilang), 0 = sampai di pemain. lajur: -1 kiri, 0 tengah, 1 kanan. tinggi: 0 tanah, 1 atas kepala.
  D.proyeksi = function (d, lajur, tinggi, L) {
    const f = 1 / (1 + 8 * Math.max(-0.12, d));
    const vx = D.vp.x * L.vid.w, vy = D.vp.y * L.vid.h;
    const tx = D.W * (0.5 + lajur * 0.3), ty = D.H * 0.97 - tinggi * D.H * 0.62;
    return { x: vx + (tx - vx) * f, y: vy + (ty - vy) * f, f };
  };

  D.tambahObjek = function (o) { D.objek.push(Object.assign({ d: 1, umur: 0, dinilai: false, hilang: 0 }, o)); return o; };

  function updateObjek(dt) {
    const laju = 0.55 + 0.45 * Math.min(1, JW.gerak.tim.kecepatan);
    for (const o of D.objek) {
      o.umur += dt;
      if (o.terkumpul) { o.tk += dt; continue; }
      o.d -= dt / o.durasi * laju;
      if (!o.dinilai && o.d <= (o.dNilai != null ? o.dNilai : 0.05)) { o.dinilai = true; if (o.saatTiba) o.saatTiba(o); }
      if (o.saatDekat && !o.dinilai) o.saatDekat(o);
    }
    D.objek = D.objek.filter(o => (o.terkumpul ? o.tk < 0.7 : o.d > -0.12));
  }

  function gambarObjek(ctx, L) {
    const urut = D.objek.slice().sort((a, b) => b.d - a.d);
    for (const o of urut) {
      const tinggi = o.tinggi || 0;
      let p = D.proyeksi(o.d, o.lajur, tinggi, L);
      let alpha = Math.min(1, (1 - o.d) * 4) * (o.d < 0 ? Math.max(0, 1 + o.d / 0.12) : 1);
      let ukuran = D.H * (o.ukuran || 0.2) * p.f;
      if (o.terkumpul) {  // terbang ke Gelang Jaya
        const t = Math.min(1, o.tk / 0.6), h = L.hud;
        p = { x: o.px + (h.x + h.w * 0.5 - o.px) * t, y: o.py + (h.y + h.h * 0.3 - o.py) * t };
        ukuran = o.pu * (1 - t * 0.6); alpha = 1 - t * 0.5;
      } else { o.px = p.x; o.py = p.y; o.pu = ukuran; }
      if (o.cahaya) cahaya(ctx, p.x, p.y - ukuran / 2, ukuran * 0.9, o.cahaya, alpha * (0.6 + 0.2 * Math.sin(D.waktu * 6)));
      const nama = typeof o.sprite === 'function' ? o.sprite(o) : o.sprite;
      ctx.globalAlpha = alpha;
      A().sprite(ctx, o.lembar, nama, p.x, p.y + (o.loncat ? -Math.abs(Math.sin(o.umur * 9)) * ukuran * 0.15 : 0), ukuran);
      ctx.globalAlpha = 1;
    }
  }

  function cahaya(ctx, x, y, r, warna, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, warna); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  D.cahaya = cahaya;

  // ---------- Partikel & efek ----------
  D.partikelBaru = function (p) { D.partikel.push(Object.assign({ t: 0, umur: 1, vx: 0, vy: 0, putar: 0 }, p)); };
  D.kilauDi = function (x, y, n = 12, warna = '#ffd35a') {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = (0.15 + Math.random() * 0.25) * D.H;
      D.partikelBaru({ jenis: 'kilau', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, umur: 0.7 + Math.random() * 0.4, warna });
    }
  };
  D.notPasir = function (sisi) {
    const x = D.W * (0.35 + Math.random() * 0.3) + (sisi ? 40 : -40), y = D.H * 0.92;
    D.partikelBaru({ jenis: 'sprite', lembar: 'pantai', nama: 'not-pasir', x, y, vx: (Math.random() - 0.5) * 40, vy: -D.H * 0.18, umur: 1.4, ukuran: 0.07 });
  };
  D.teksApung = function (teks, x, y, warna = '#ffe27a') { D.partikelBaru({ jenis: 'teks', teks, x, y, vy: -D.H * 0.08, umur: 1.1, warna }); };

  function updatePartikel(dt) {
    for (const p of D.partikel) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.jenis === 'kilau') { p.vx *= 0.94; p.vy = p.vy * 0.94 + D.H * 0.2 * dt; } }
    D.partikel = D.partikel.filter(p => p.t < p.umur);
  }

  function gambarPartikel(ctx) {
    for (const p of D.partikel) {
      const a = 1 - p.t / p.umur;
      if (p.jenis === 'kilau') { ctx.globalAlpha = a; ctx.fillStyle = p.warna; bintangKecil(ctx, p.x, p.y, D.H * 0.012 * (0.5 + a)); }
      else if (p.jenis === 'sprite') { ctx.globalAlpha = a; A().sprite(ctx, p.lembar, p.nama, p.x, p.y, D.H * p.ukuran, { jangkar: 'tengah' }); }
      else if (p.jenis === 'teks') {
        ctx.globalAlpha = a; ctx.font = `bold ${D.H * 0.05}px "Segoe UI", sans-serif`; ctx.textAlign = 'center';
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(40,20,60,.8)'; ctx.strokeText(p.teks, p.x, p.y); ctx.fillStyle = p.warna; ctx.fillText(p.teks, p.x, p.y);
      }
    }
    ctx.globalAlpha = 1;
  }

  function bintangKecil(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.35 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  }

  // ---------- Tokoh ----------
  function gambarAnti(ctx) {
    const s = D.anti;
    s.a += ((s.tampil ? 1 : 0) - s.a) * 0.12;
    if (s.a < 0.02) return;
    let pose = s.pose;
    if (s.daftar) pose = s.daftar[Math.floor(D.waktu / s.periode) % s.daftar.length];
    const bicara = JW.suara.sedang && JW.suara.sedang.tokoh === 'A';
    const ayun = Math.sin(D.waktu * (bicara ? 7 : 2.5)) * D.H * (bicara ? 0.006 : 0.004);
    const x = D.W * 0.1, y = D.H * 0.985 + (1 - s.a) * D.H * 0.3;
    ctx.globalAlpha = s.a;
    A().sprite(ctx, 'anti', pose, x, y + ayun, D.H * 0.42);
    ctx.globalAlpha = 1;
  }

  function gambarBubu(ctx) {
    const s = D.bubu;
    s.a += ((s.tampil ? 1 : 0) - s.a) * 0.1;
    if (s.a < 0.02) return;
    const x = D.W * 0.25, y = D.H * 0.4 + Math.sin(D.waktu * 2) * D.H * 0.02;
    const bicara = JW.suara.sedang && JW.suara.sedang.tokoh === 'B';
    cahaya(ctx, x, y, D.H * (0.14 + (bicara ? 0.02 * Math.sin(D.waktu * 12) : 0)), 'rgba(120,220,255,.9)', s.a * 0.7);
    ctx.globalAlpha = s.a;
    A().sprite(ctx, 'bubu', s.pose, x, y, D.H * 0.16, { jangkar: 'tengah' });
    ctx.globalAlpha = 1;
  }

  function gambarPenghuni(ctx, L, dt) {
    // kakaktua terbang melintas dari kanan ke kiri (bingkai 2–4; bingkai 1 terlihat dari depan, tidak dipakai)
    const k = D.kakaktua;
    if (k) {
      k.t += dt;
      const u = k.t / k.dur;
      if (u >= 1) D.kakaktua = null;
      else {
        const x = D.W * (1.1 - u * 1.25), y = D.H * (0.2 + Math.sin(u * Math.PI * 3) * 0.03);
        const bingkai = ['kakaktua-2', 'kakaktua-3', 'kakaktua-4', 'kakaktua-3'][Math.floor(k.t * 8) % 4];
        A().sprite(ctx, 'bakau', bingkai, x, y, D.H * 0.14, { jangkar: 'tengah', cermin: k.cermin });
      }
    }
    // kepiting kelapa raksasa membawa Telur Fajar
    const kp = D.kepiting;
    if (kp) {
      kp.t = (kp.t || 0) + dt;
      kp.d += ((kp.dTarget != null ? kp.dTarget : kp.d) - kp.d) * Math.min(1, dt * 1.5);
      const p = D.proyeksi(kp.d, kp.lajur || 0, 0, L);
      const ukuran = D.H * 0.9 * p.f;
      let lonjak = 0;
      if (kp.kaget != null) { kp.kaget += dt; lonjak = Math.max(0, Math.sin(Math.min(1, kp.kaget / 0.5) * Math.PI)) * ukuran * 0.5; }
      const bingkai = 'kepiting-' + (1 + (Math.floor(kp.t * (kp.kaget != null ? 14 : 7)) % 4));
      A().sprite(ctx, 'pantai', bingkai, p.x, p.y - lonjak, ukuran);
      if (kp.bawaTelur) gambarTelur(ctx, p.x, p.y - lonjak - ukuran * 0.85, ukuran * 0.4, 1);
    }
    // telur terlempar ke laut
    const tt = D.telurTerbang;
    if (tt) {
      tt.t += dt;
      const u = Math.min(1, tt.t / tt.dur);
      const x = tt.x0 + (tt.x1 - tt.x0) * u, y = tt.y0 + (tt.y1 - tt.y0) * u - Math.sin(u * Math.PI) * D.H * 0.35;
      gambarTelur(ctx, x, y, D.H * 0.08 * (1 - u * 0.5), 1);
      if (u >= 1) { D.telurTerbang = null; D.cipratan = { x: tt.x1, y: tt.y1, t: 0 }; JW.suara.sfx.cebur(); }
    }
    const c = D.cipratan;
    if (c) {
      c.t += dt;
      if (c.t > 1.6) D.cipratan = null;
      else { ctx.globalAlpha = Math.min(1, 2 - c.t * 1.25); A().sprite(ctx, 'pantai', 'ombak', c.x, c.y + D.H * 0.04, D.H * (0.1 + c.t * 0.08)); ctx.globalAlpha = 1; }
    }
  }

  // Telur Fajar: sprite telur-1 + cahaya digambar kode (bingkai 2–4 berpinggiran merah muda, tidak dipakai)
  function gambarTelur(ctx, x, yBawah, tinggi, hangat) {
    cahaya(ctx, x, yBawah - tinggi * 0.5, tinggi * (0.9 + 0.15 * Math.sin(D.waktu * 4)), 'rgba(255,190,70,.95)', 0.25 + 0.6 * hangat);
    ctx.globalAlpha = 0.55 + 0.45 * hangat;
    A().sprite(ctx, 'savana', 'telur-1', x, yBawah, tinggi);
    ctx.globalAlpha = 1;
  }
  D.gambarTelur = gambarTelur;

  // ---------- Isyarat gerakan & bilah kejar ----------
  D.tampilIsyarat = function (ikon, dur = 2) { D.isyarat = { ikon, t: 0, dur }; return D.isyarat; };

  function gambarIsyarat(ctx, dt) {
    const s = D.isyarat;
    if (!s) return;
    s.t += dt;
    if (s.t > s.dur) { D.isyarat = null; return; }
    const a = Math.min(1, s.t * 5, (s.dur - s.t) * 4);
    const denyut = 1 + 0.08 * Math.sin(s.t * 10);
    const x = D.W * 0.5, y = D.H * 0.2;
    ctx.globalAlpha = a * 0.55; ctx.fillStyle = '#140c30';
    ctx.beginPath(); ctx.arc(x, y, D.H * 0.11 * denyut, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = a;
    A().sprite(ctx, 'ikon', s.ikon, x, y, D.H * 0.14 * denyut, { jangkar: 'tengah' });
    ctx.globalAlpha = 1;
  }

  function gambarKejar(ctx) {
    if (D.kejar == null) return;
    const w = D.W * 0.34, h = D.H * 0.028, x = D.W * 0.5 - w / 2, y = D.H * 0.07;
    ctx.fillStyle = 'rgba(20,12,48,.7)'; bulat(ctx, x - 8, y - 8, w + 16, h + 16, h); ctx.fill();
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#ffb347'); g.addColorStop(1, '#ff5f9e');
    ctx.fillStyle = g; bulat(ctx, x, y, Math.max(h, w * D.kejar), h, h / 2); ctx.fill();
    A().sprite(ctx, 'ikon', 'jejak', x + w * D.kejar, y + h / 2, h * 2.2, { jangkar: 'tengah' });
    A().sprite(ctx, 'pantai', 'kepiting-1', x + w + h * 1.6, y + h * 1.6, h * 3);
  }

  function bulat(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  // ---------- Gelang Jaya (HUD) ----------
  const WARNA_P = ['#ffb347', '#4fd1ff'];
  function gambarHUD(ctx, L) {
    const h = L.hud, u = L.u;
    // panel buram penuh (menutup watermark), bentuk gelang: sudut kiri atas membulat besar
    const g = ctx.createLinearGradient(h.x, h.y, h.x, D.H);
    g.addColorStop(0, '#3a2780'); g.addColorStop(1, '#1d1245');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(h.x + 4 * u, h.y); ctx.lineTo(D.W, h.y); ctx.lineTo(D.W, D.H); ctx.lineTo(h.x, D.H);
    ctx.lineTo(h.x, h.y + 4 * u); ctx.arcTo(h.x, h.y, h.x + 4 * u, h.y, 4 * u); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffb347'; ctx.lineWidth = Math.max(2, 0.5 * u); ctx.stroke();

    const pemain = JW.gerak.aktif();
    const kiri = h.x + 2.2 * u, lebarBaris = h.w * 0.64;
    const tinggiBaris = Math.min(6.5 * u, (h.h - 3 * u) / Math.max(2, pemain.length));
    pemain.forEach((p, i) => {
      const y = h.y + 2.2 * u + tinggiBaris * (i + 0.5);
      ctx.fillStyle = WARNA_P[i]; ctx.beginPath(); ctx.arc(kiri + 1.2 * u, y, 1.2 * u, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d1245'; ctx.font = `bold ${1.5 * u}px "Segoe UI", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), kiri + 1.2 * u, y + 0.1 * u);
      const st = (JW.main && JW.main.status && JW.main.status.pemain[i]) || { bintang: 5, maks: 5 };
      const uk = Math.min(3.4 * u, (lebarBaris - 4 * u) / 8.5);
      for (let b = 0; b < st.maks; b++) A().sprite(ctx, 'ikon', b < st.bintang ? 'bintang' : 'bintang-kosong', kiri + 4 * u + b * uk * 1.05, y, uk, { jangkar: 'tengah' });
      const jx = kiri + 4 * u + st.maks * uk * 1.05 + 0.6 * u;
      A().sprite(ctx, 'ikon', 'jejak', jx, y, uk * 0.9, { jangkar: 'tengah' });
      ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = `bold ${2.1 * u}px "Segoe UI", sans-serif`;
      ctx.fillText(String(p.langkah), jx + uk * 0.5, y);
    });
    // Matahari Jingga (waktu) dan Telur Fajar (kehangatan)
    const kx = h.x + h.w * 0.84, ky = h.y + h.h * 0.45;
    if (D.hud.matahari != null) {
      const r = Math.min(h.w * 0.11, h.h * 0.36), a = Math.PI + D.hud.matahari * Math.PI;
      ctx.strokeStyle = 'rgba(255,200,120,.35)'; ctx.lineWidth = 0.4 * u;
      ctx.beginPath(); ctx.arc(kx, ky + r * 0.6, r, Math.PI, 0); ctx.stroke();
      A().sprite(ctx, 'ikon', 'matahari', kx + Math.cos(a) * r, ky + r * 0.6 + Math.sin(a) * r, 3.2 * u, { jangkar: 'tengah' });
    }
    if (D.hud.telur != null) gambarTelur(ctx, kx, h.y + h.h - 1.6 * u, Math.min(6 * u, h.h * 0.38), D.hud.telur);
    ctx.textBaseline = 'alphabetic';
  }

  // ---------- Panel kamera / figur pemain ----------
  const TULANG = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
  function gambarPanelKamera(ctx, L) {
    const besar = D.kameraBesar, g = JW.gerak;
    if (!g.mode) return;
    const asp = g.aspek || 4 / 3;
    let w = besar ? Math.min(D.W * 0.5, D.H * 0.5 * asp) : D.W * 0.16;
    let hh = w / asp;
    const x = besar ? D.W * 0.5 - w / 2 : D.W - w - D.W * 0.012, y = besar ? D.H * 0.04 : D.H * 0.018;
    ctx.save();
    bulat(ctx, x, y, w, hh, 14); ctx.fillStyle = 'rgba(14,8,36,.72)'; ctx.fill(); ctx.clip();
    if (besar && g.mode === 'kamera' && g.video && g.video.readyState >= 2) {
      ctx.save(); ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.globalAlpha = 0.55;
      ctx.drawImage(g.video, 0, 0, w, hh); ctx.restore();
    }
    const pemain = g.aktif();
    pemain.forEach((p, i) => {
      ctx.strokeStyle = WARNA_P[i]; ctx.fillStyle = WARNA_P[i]; ctx.lineWidth = Math.max(2, w * 0.012); ctx.lineCap = 'round';
      if (g.mode === 'kamera') {
        if (!p.lm || !p.terlihat) return;
        const P = t => [x + (t.x / asp) * w, y + t.y * hh];
        for (const [a, b] of TULANG) { if (p.lm[a].v < 0.3 || p.lm[b].v < 0.3) continue; const [x1, y1] = P(p.lm[a]), [x2, y2] = P(p.lm[b]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
        if (p.lm[0].v > 0.3) { const [hx, hy] = P(p.lm[0]); ctx.beginPath(); ctx.arc(hx, hy, p.tors * hh * 0.28, 0, Math.PI * 2); ctx.stroke(); }
      } else figurSim(ctx, p, x + w * (i + 1) / (pemain.length + 1), y + hh * 0.5, hh * 0.32);
    });
    ctx.restore();
    // keterangan
    ctx.font = `${Math.max(11, (besar ? 0.022 : 0.016) * D.H)}px "Segoe UI", sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.85)';
    if (g.mode === 'simulasi') ctx.fillText('Simulasi keyboard', x + w / 2, y + hh + D.H * 0.025);
    else {
      const tak = pemain.filter(p => !p.terlihat).length;
      if (tak) ctx.fillText(tak === pemain.length ? 'Belum terlihat kamera' : 'Satu pemain belum terlihat', x + w / 2, y + hh + D.H * 0.025);
    }
    if (besar) gambarStatusKalibrasi(ctx, x, y, w, hh);
  }

  function gambarStatusKalibrasi(ctx, x, y, w, hh) {
    const pemain = JW.gerak.aktif();
    pemain.forEach((p, i) => {
      const cx = x + w * (i + 1) / (pemain.length + 1), cy = y + hh + D.H * 0.085;
      const r = D.H * 0.035;
      ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      const isi = p.terkalibrasi ? 1 : Math.min(1, p.tSiap / 1.0);
      ctx.strokeStyle = WARNA_P[i]; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + isi * Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `bold ${D.H * 0.03}px "Segoe UI", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(p.terkalibrasi ? '✓' : 'P' + (i + 1), cx, cy); ctx.textBaseline = 'alphabetic';
      ctx.font = `${D.H * 0.02}px "Segoe UI", sans-serif`;
      const pesan = p.terkalibrasi ? 'Siap!' : !p.terlihat ? 'Masuk ke bingkai kamera' : !p.utuh ? 'Mundur, kepala sampai kaki harus terlihat' : 'Berdiri diam sebentar…';
      ctx.fillText(pesan, cx, cy + r + D.H * 0.03);
    });
    if (JW.gerak.mode === 'kamera') { ctx.font = `${D.H * 0.016}px "Segoe UI", sans-serif`; ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillText('Enter = lewati kalibrasi', x + w / 2, y + hh + D.H * 0.19); }
  }

  // figur garis tanpa wajah untuk mode simulasi
  function figurSim(ctx, p, cx, cy, s) {
    const dx = p.geser * s * 0.5, dy = p.lompat ? -s * 0.3 : p.jongkok ? s * 0.35 : 0;
    const bahuY = cy - s * 0.5 + dy, pinggulY = cy + s * 0.2 + dy * 0.7, kakiY = cy + s * 1.1;
    const x = cx + dx;
    const garis = (a, b, c, d) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); };
    garis(x, bahuY, x, pinggulY);
    ctx.beginPath(); ctx.arc(x, bahuY - s * 0.28, s * 0.2, 0, Math.PI * 2); ctx.stroke();
    const tangan = (sisi, naik) => garis(x, bahuY, x + sisi * s * (naik ? 0.3 : 0.45), naik ? bahuY - s * 0.6 : bahuY + s * 0.45);
    tangan(-1, p.duaTangan || p.raihKiri); tangan(1, p.duaTangan || p.raihKanan);
    garis(x, pinggulY, x - s * 0.25, kakiY - (p.angkat[0] > 0.2 ? s * 0.35 : 0) + (p.jongkok ? -s * 0.1 : 0));
    garis(x, pinggulY, x + s * 0.25, kakiY - (p.angkat[1] > 0.2 ? s * 0.35 : 0) + (p.jongkok ? -s * 0.1 : 0));
  }

  // ---------- Layar uji (tombol T) ----------
  function gambarUji(ctx) {
    if (!D.uji) return;
    ctx.font = `${Math.max(12, D.H * 0.018)}px Consolas, monospace`; ctx.textAlign = 'left';
    const baris = [];
    for (const p of JW.gerak.aktif()) {
      const n = p.nilai || {}, f = v => (v == null ? '-' : v.toFixed(2));
      baris.push(`P${p.i + 1} angkat ${f(n.angkatK)}/${f(n.angkatKa)} naik ${f(n.naik)} dx ${f(n.dx)} tors ${f(n.tors)} tenang ${f(n.tenang)}`);
      baris.push(`   langkah ${p.langkah} irama ${p.irama.toFixed(2)} lompat ${+p.lompat} jongkok ${+p.jongkok} geser ${p.geser} raih ${+p.raihKiri}/${+p.raihKanan} dua ${+p.duaTangan} silang ${+p.silang}`);
    }
    baris.push(`kecepatan tim ${JW.gerak.tim.kecepatan.toFixed(2)}  ambang: ${JSON.stringify(JW.AMBANG)}`);
    const x = D.W * 0.02, y0 = D.H * 0.12;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - 6, y0 - D.H * 0.025, D.W * 0.7, baris.length * D.H * 0.026 + 10);
    ctx.fillStyle = '#7fffb0'; baris.forEach((b, i) => ctx.fillText(b, x, y0 + i * D.H * 0.026));
  }

  // ---------- Siklus ----------
  D.update = function (dt) {
    D.waktu += dt;
    updateVideo(dt);
    updateObjek(dt);
    updatePartikel(dt);
    D.kilat = Math.max(0, D.kilat - dt * 1.2);
    D.goyang = Math.max(0, D.goyang - dt * 2.5);
    D.merah = Math.max(0, D.merah - dt * 1.5);
  };

  D.gambar = function (dt) {
    const ctx = D.ctx, L = tataLetak();
    ctx.save();
    if (D.goyang > 0) ctx.translate((Math.random() - 0.5) * D.goyang * 16, (Math.random() - 0.5) * D.goyang * 10);
    gambarLatar(ctx, L);
    gambarObjek(ctx, L);
    gambarPenghuni(ctx, L, dt);
    gambarPartikel(ctx);
    gambarAnti(ctx);
    gambarBubu(ctx);
    ctx.restore();
    gambarIsyarat(ctx, dt);
    gambarKejar(ctx);
    gambarPanelKamera(ctx, L);
    if (D.dalamPermainan) gambarHUD(ctx, L);
    if (D.merah > 0) {
      const g = ctx.createRadialGradient(D.W / 2, D.H / 2, D.H * 0.35, D.W / 2, D.H / 2, D.H * 0.9);
      g.addColorStop(0, 'rgba(255,60,90,0)'); g.addColorStop(1, `rgba(255,60,90,${0.45 * D.merah})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, D.W, D.H);
    }
    if (D.kilat > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, D.kilat)})`; ctx.fillRect(0, 0, D.W, D.H); }
    gambarUji(ctx);
  };
})();
