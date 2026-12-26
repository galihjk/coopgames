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
    D.telurDepan = null; D.elang = null; D.pohon = null; D.layang = null; D.tampilTangan = false; D.kejarIkon = null;
    D.elangDepan = null; D.telurJatuh = null; D.badai = 0; D.badaiTarget = 0; D.kawanan = null; D.buahTerbang = [];
    D.uapAktif = false; D.jembatan = null; D.sarang = null; D.ratu = null; D.lajuVideo = null; D.gerbangPulang = null; D.napas = null;
    D.isyarat = null; D.gerbang = 0; D.gerbangTarget = 0; D.lantai = 0; D.transisi = null; D.lajur = null; D.kilat = 0; D.goyang = 0; D.merah = 0; D.kejar = null;
    D.hud.matahari = null; D.hud.telur = null;
    D.anti.tampil = false; D.bubu.tampil = false; D.anti.a = 0; D.bubu.a = 0;
    D.aturLatar('gerbang');
  };

  // ---------- Latar ----------
  // faktor: pengali kecepatan video terhadap irama langkah (gerak kamera tiap klip Dreamina berbeda)
  D.aturLatar = function (jenis, klip, vp, faktor = 1) {
    D.faktorVideo = faktor;
    const lama = D.latar.klip && A().videoKlip(D.latar.klip);
    if (lama) lama.forEach(v => v.pause());
    D.latar = { jenis, klip: klip || null, aktif: 0, belumSiap: 0, mulaiAt: D.waktu };
    D.lajuVideo = null;
    if (vp) D.vp = vp;
    if (klip) {
      const [a, b] = A().videoKlip(klip);
      a.currentTime = 0; b.currentTime = 0; b.pause();
    }
  };

  // Bekukan video di dekat akhir klip (mis. danau kawah: sarang sudah dekat). Video jalan lagi dengan D.lajuVideo = null.
  D.bekukanVideo = function () {
    if (D.latar.jenis !== 'video') return;
    D.lajuVideo = 0;
    const pasang = A().videoKlip(D.latar.klip), cur = pasang[D.latar.aktif];
    pasang.forEach(v => v.pause());
    cur.currentTime = Math.max(0, (cur.duration || 8) - 0.15);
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
    // Penjaga: klip yang error atau belum punya gambar terlalu lama dimuat ulang (maks. 5 kali).
    if (cur.readyState < 2) {
      D.latar.belumSiap += dt;
      const batas = cur.error ? 2 : 6;
      if (D.latar.belumSiap > batas && +cur.dataset.coba < 5) {
        console.warn('[video] muat ulang', D.latar.klip, 'readyState', cur.readyState, 'network', cur.networkState, 'error', cur.error && cur.error.code);
        A().cobaUlangVideo(cur); D.latar.belumSiap = 0;
      }
    } else D.latar.belumSiap = 0;
    const laju = (D.lajuVideo != null ? D.lajuVideo : JW.gerak.tim.kecepatan) * (D.faktorVideo || 1);
    const jalan = !D.jedaVideo && laju > 0.08;
    for (const v of pasang) {
      if (jalan) v.playbackRate = Math.max(0.15, Math.min(2.6, laju));
    }
    if (!jalan) { pasang.forEach(v => { if (!v.paused) v.pause(); }); return; }
    if (cur.paused && !cur.ended) cur.play().catch(e => { if (!cur.dataset.lapor) { cur.dataset.lapor = 1; console.warn('[video] play ditolak', e && e.name); } });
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
      if (cur.readyState >= 2) ctx.drawImage(cur, 0, 0, L.vid.w, L.vid.h);
      else {
        // latar cadangan selama video belum siap (daripada hitam pekat)
        const g = ctx.createLinearGradient(0, 0, 0, D.H);
        g.addColorStop(0, '#5b4a9e'); g.addColorStop(0.55, '#c89ad8'); g.addColorStop(0.56, '#a77bc0'); g.addColorStop(1, '#3a2a6a');
        ctx.fillStyle = g; ctx.fillRect(0, 0, D.W, D.H);
        if (D.waktu - D.latar.mulaiAt > 1.5) {
          ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = `${Math.round(D.H * 0.022)}px system-ui, sans-serif`; ctx.textAlign = 'center';
          ctx.fillText('Memuat pemandangan…', D.W / 2, D.H * 0.3);
        }
      }
      const F = 0.8, dur = cur.duration || 8;
      if (lain.readyState >= 2 && !lain.paused && cur.currentTime > dur - F) {
        ctx.globalAlpha = Math.min(1, (cur.currentTime - (dur - F)) / F);
        ctx.drawImage(lain, 0, 0, L.vid.w, L.vid.h);
        ctx.globalAlpha = 1;
      }
      return;
    }
    gambarRuangGerbang(ctx);
  }

  // Ruang Gerbang (digambar kode): ruang ungu berbintang, lantai mengilap yang bergerak saat pemain melangkah,
  // dan Gerbang Jaya: lengkung pelangi beriak dengan "tirai air" bercahaya di dalamnya.
  const WARNA_PELANGI = ['#ff5b5b', '#ffa24a', '#ffe14a', '#6ee06e', '#4fc3ff', '#7a6bff', '#c46bff'];
  const BINTANG_LANGIT = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * 0.5, f: Math.random() * 6, r: 0.5 + Math.random() * 1.5 }));
  function gambarRuangGerbang(ctx) {
    const W = D.W, H = D.H, gb = D.gerbang;
    const vx = W * 0.5, vy = H * 0.5;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#120a33'); g.addColorStop(0.5, '#2b1a5e'); g.addColorStop(0.5, '#24164f'); g.addColorStop(1, '#0e0826');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const b of BINTANG_LANGIT) {   // bintang berkelip
      ctx.globalAlpha = 0.35 + 0.35 * Math.sin(D.waktu * 2 + b.f);
      ctx.fillStyle = '#e8e0ff'; ctx.beginPath(); ctx.arc(b.x * W, b.y * H, b.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // cahaya gerbang yang menyebar di udara
    const r = H * (0.16 + Math.pow(gb, 1.6) * 1.1);
    cahaya(ctx, vx, vy, r * 2.6, 'rgba(170,140,255,.55)', 0.9);
    // lantai: garis menuju titik hilang + garis melintang yang mengalir mendekat sesuai langkah
    ctx.strokeStyle = 'rgba(180,160,255,.16)'; ctx.lineWidth = 1.5;
    for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(vx, vy); ctx.lineTo(vx + i * W * 0.11, H); ctx.stroke(); }
    const alir = (D.lantai || 0) % 1;
    for (let k = 0; k < 10; k++) {
      const f = 1 / (1 + 9 * (1 - ((k + alir) / 10)));
      const y = vy + (H - vy) * f;
      ctx.globalAlpha = Math.min(1, f * 1.4); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // pantulan gerbang di lantai
    ctx.save(); ctx.globalAlpha = 0.35; ctx.translate(vx, vy + r * 1.4); ctx.scale(1, 0.25);
    cahaya(ctx, 0, 0, r * 1.2, 'rgba(255,200,255,.8)', 0.8); ctx.restore();
    // tirai air di dalam gerbang: riak melingkar yang bergerak keluar
    ctx.save();
    ctx.beginPath(); ctx.ellipse(vx, vy, r * 0.66, r * 0.95, 0, 0, Math.PI * 2); ctx.clip();
    const isi = ctx.createRadialGradient(vx, vy, 0, vx, vy, r);
    isi.addColorStop(0, 'rgba(255,255,255,.95)'); isi.addColorStop(0.5, 'rgba(210,190,255,.55)'); isi.addColorStop(1, 'rgba(120,90,220,.35)');
    ctx.fillStyle = isi; ctx.fillRect(vx - r, vy - r, r * 2, r * 2);
    for (let k = 0; k < 6; k++) {
      const u = ((D.waktu * 0.45 + k / 6) % 1);
      ctx.globalAlpha = (1 - u) * 0.5; ctx.strokeStyle = k % 2 ? '#ffffff' : WARNA_PELANGI[(k * 2) % 7]; ctx.lineWidth = r * 0.02;
      ctx.beginPath(); ctx.ellipse(vx, vy, r * 0.66 * u, r * 0.95 * u, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    // lengkung pelangi beriak
    for (let i = 0; i < WARNA_PELANGI.length; i++) {
      const riak = Math.sin(D.waktu * 3 + i * 0.8) * r * 0.025;
      const k = 1 - i * 0.05;
      ctx.beginPath(); ctx.ellipse(vx, vy, r * 0.95 * k + riak, r * 1.3 * k + riak, 0, 0, Math.PI * 2);
      ctx.strokeStyle = WARNA_PELANGI[i]; ctx.lineWidth = r * 0.045; ctx.globalAlpha = 0.9; ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // kilau kecil mengalir keluar dari gerbang (lebih banyak saat melangkah)
    if (Math.random() < 0.15 + JW.gerak.tim.kecepatan * 0.5) {
      const a = Math.random() * Math.PI * 2, v = H * (0.08 + Math.random() * 0.12);
      D.partikelBaru({ jenis: 'kilau', x: vx + Math.cos(a) * r * 0.3, y: vy + Math.sin(a) * r * 0.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, umur: 1.4, warna: WARNA_PELANGI[(Math.random() * 7) | 0], ringan: true });
    }
  }

  // Masuk gerbang: riak pelangi memenuhi layar lalu memutih ("seperti menembus tirai air hangat").
  D.mulaiTransisi = function (dur = 1.1) { D.transisi = { t: 0, dur }; };
  function gambarTransisi(ctx, dt) {
    const s = D.transisi;
    if (!s) return;
    s.t += dt;
    const u = Math.min(1, s.t / s.dur);
    const R = Math.hypot(D.W, D.H) * (0.2 + u * 0.9);
    for (let i = 0; i < WARNA_PELANGI.length; i++) {
      ctx.globalAlpha = 0.5 * (1 - u * 0.5); ctx.strokeStyle = WARNA_PELANGI[i]; ctx.lineWidth = R * 0.06;
      ctx.beginPath(); ctx.arc(D.W / 2, D.H / 2, R * (1 - i * 0.08), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = Math.min(1, u * 1.3); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, D.W, D.H);
    ctx.globalAlpha = 1;
    if (u >= 1) { D.transisi = null; D.kilat = 1.1; }
  }

  // ---------- Proyeksi benda dari titik hilang ----------
  // d: 1 = jauh (di titik hilang), 0 = sampai di pemain. lajur: -1 kiri, 0 tengah, 1 kanan. tinggi: 0 tanah, 1 atas kepala.
  D.proyeksi = function (d, lajur, tinggi, L) {
    const f = 1 / (1 + 8 * Math.max(-0.12, d));
    const vx = D.vp.x * L.vid.w, vy = D.vp.y * L.vid.h;
    const tx = D.W * (0.5 + lajur * 0.26), ty = D.H * 0.97 - tinggi * D.H * 0.62;
    return { x: vx + (tx - vx) * f, y: vy + (ty - vy) * f, f };
  };

  D.tambahObjek = function (o) { const b = Object.assign({ d: 1, umur: 0, dinilai: false, hilang: 0 }, o); D.objek.push(b); return b; };

  function updateObjek(dt) {
    const laju = 0.55 + 0.45 * Math.min(1, JW.gerak.tim.kecepatan);
    for (const o of D.objek) {
      o.umur += dt;
      if (o.terkumpul) { o.tk += dt; continue; }
      // benda ber-hover berhenti sebentar di dekat pemain (gelembung menunggu dipecahkan)
      if (o.hover && o.d <= o.hover.d && o.hoverT < o.hover.lama) { o.hoverT += dt; o.d = o.hover.d; }
      else o.d -= dt / o.durasi * laju;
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
      if (o.jejak && !o.dinilai && !o.terkumpul) {
        // lintasan putus-putus dan bayangan merah di titik tabrakan: jelas kelapa akan lewat lajur mana
        const t = D.proyeksi(0.02, o.lajur, 0, L);
        ctx.save(); ctx.globalAlpha = alpha * 0.55; ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = Math.max(3, D.H * 0.008);
        ctx.setLineDash([D.H * 0.02, D.H * 0.015]); ctx.lineDashOffset = -D.waktu * 60;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(t.x, t.y); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = alpha * (0.35 + 0.25 * Math.sin(D.waktu * 10)); ctx.fillStyle = '#ff4d5e';
        ctx.beginPath(); ctx.ellipse(t.x, t.y - D.H * 0.01, D.W * 0.085, D.H * 0.032, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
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
    for (const p of D.partikel) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.jenis === 'kilau' && !p.ringan) { p.vx *= 0.94; p.vy = p.vy * 0.94 + D.H * 0.2 * dt; } }
    D.partikel = D.partikel.filter(p => p.t < p.umur);
  }

  function gambarPartikel(ctx) {
    for (const p of D.partikel) {
      const a = 1 - p.t / p.umur;
      if (p.jenis === 'kilau') { ctx.globalAlpha = a; ctx.fillStyle = p.warna; bintangKecil(ctx, p.x, p.y, D.H * 0.012 * (0.5 + a)); }
      else if (p.jenis === 'gelembung') { ctx.globalAlpha = a * 0.7; ctx.strokeStyle = '#dff6ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.t * 6 + p.putar) * 6, p.y, p.r, 0, Math.PI * 2); ctx.stroke(); }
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
    // skala seragam untuk semua pose (tinggi pose berdiri ±346 px di lembar), jadi pose mendatar seperti kayuh tidak membesar
    const k = A().kotak.anti[pose];
    A().sprite(ctx, 'anti', pose, x, y + ayun, D.H * 0.42 * (k ? k[3] / 346 : 1));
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
      // telur sudah tergambar di punggung sprite kepiting; setelah telur jatuh, bagian telurnya dipotong
      const potong = kp.bawaTelur ? 0 : (bingkai === 'kepiting-1' ? 0.42 : 0.32);
      if (kp.bawaTelur) cahaya(ctx, p.x, p.y - lonjak - ukuran * 0.8, ukuran * 0.35, 'rgba(255,210,120,.8)', 0.6);
      A().sprite(ctx, 'pantai', bingkai, p.x, p.y - lonjak, ukuran, { potongAtas: potong });
    }
    // telur terlempar ke laut
    const tt = D.telurTerbang;
    if (tt) {
      tt.t += dt;
      const u = Math.min(1, tt.t / tt.dur);
      const x = tt.x0 + (tt.x1 - tt.x0) * u, y = tt.y0 + (tt.y1 - tt.y0) * u - Math.sin(u * Math.PI) * D.H * 0.35;
      gambarTelur(ctx, x, y, D.H * 0.08 * (1 - u * 0.5), 1);
      if (u >= 1) { D.telurTerbang = null; if (tt.cebur !== false) { D.cipratan = { x: tt.x1, y: tt.y1, t: 0 }; JW.suara.sfx.cebur(); } }
    }
    const c = D.cipratan;
    if (c) {
      c.t += dt;
      if (c.t > 1.6) D.cipratan = null;
      else { ctx.globalAlpha = Math.min(1, 2 - c.t * 1.25); A().sprite(ctx, 'pantai', 'ombak', c.x, c.y + D.H * 0.04, D.H * (0.1 + c.t * 0.08)); ctx.globalAlpha = 1; }
    }
  }

  // ---------- Entitas zona 2–3 ----------
  D.gelembungNaik = function (n = 6) {
    for (let i = 0; i < n; i++) D.partikelBaru({ jenis: 'gelembung', x: D.W * (0.3 + Math.random() * 0.4), y: D.H * (0.85 + Math.random() * 0.1), vy: -D.H * (0.2 + Math.random() * 0.2), umur: 1.6, r: 4 + Math.random() * 9, putar: Math.random() * 6 });
  };
  // bagian bawah tiap bingkai elang yang berisi telur di cakarnya (pecahan tinggi kotak sprite)
  const TELUR_ELANG = { 'elang-1': 0.24, 'elang-2': 0.31, 'elang-3': 0.38, 'elang-4': 0.26 };
  function gambarZona(ctx, L, dt) {
    // elang mengambil telur dihitung lebih dulu, supaya telur tidak tergambar dua kali di bingkai pengambilan
    if (D.elang && !D.elang.ambil && (D.elang.t + dt) / D.elang.dur >= 0.5) { D.elang.ambil = true; D.telurDepan = null; if (D.elang.saatAmbil) D.elang.saatAmbil(); }
    // Telur Fajar di depan (hanyut terbawa arus / tersangkut di akar)
    const td = D.telurDepan;
    if (td) {
      td.t = (td.t || 0) + dt;
      if (td.dTarget != null) td.d += (td.dTarget - td.d) * Math.min(1, dt * 1.2);
      const p = D.proyeksi(td.d, td.lajur || 0, td.tinggi || 0, L);
      const ayun = td.ayun ? Math.sin(td.t * 2) * D.H * 0.02 : 0;
      gambarTelur(ctx, p.x, p.y + ayun, D.H * 0.3 * p.f, 1);
      td.px = p.x; td.py = p.y + ayun - D.H * 0.15 * p.f;
    }
    // pohon bakau bergosip: mengintip dari tepi layar dan bergoyang saat bicara
    const ph = D.pohon;
    if (ph) {
      ph.a = (ph.a || 0) + ((ph.tampil ? 1 : 0) - (ph.a || 0)) * Math.min(1, dt * 3);
      if (ph.a < 0.02 && !ph.tampil) D.pohon = null;
      else {
        const bicara = JW.suara.sedang && JW.suara.sedang.tokoh === 'P';
        const x = ph.sisi < 0 ? D.W * (0.0 + 0.12 * ph.a) : D.W * (1.0 - 0.12 * ph.a);
        ctx.save(); ctx.translate(x, D.H * 0.86); ctx.rotate((bicara ? Math.sin(D.waktu * 9) * 0.04 : Math.sin(D.waktu * 1.5) * 0.015));
        A().sprite(ctx, 'bakau', ph.nama || 'bakau-1', 0, 0, D.H * 0.6, { cermin: ph.sisi > 0 });
        ctx.restore();
      }
    }
    // elang laut: menukik dari kanan atas, menyambar telur, lalu terbang ke kiri atas (dilihat dari belakang)
    const el = D.elang;
    if (el) {
      el.t += dt;
      const u = Math.min(1, el.t / el.dur);
      let x, y;
      if (u < 0.5) { const v = u / 0.5; x = el.x0 + (el.xm - el.x0) * v; y = el.y0 + (el.ym - el.y0) * (v * v); }
      else { const v = (u - 0.5) / 0.5; x = el.xm + (el.x1 - el.xm) * v; y = el.ym + (el.y1 - el.ym) * Math.sqrt(v); }
      if (u >= 0.5 && !el.ambil) { el.ambil = true; D.telurDepan = null; if (el.saatAmbil) el.saatAmbil(); }
      const bingkai = 'elang-' + (1 + (Math.floor(el.t * 9) % 4));
      const uk = D.H * (0.16 + 0.12 * Math.sin(u * Math.PI));
      // sprite elang sudah menggenggam telur: sebelum menyambar, bagian telurnya dipotong
      A().sprite(ctx, 'bakau', bingkai, x, y, uk, { jangkar: 'tengah', potongBawah: el.ambil ? 0 : TELUR_ELANG[bingkai] });
      if (u >= 1) D.elang = null;
    }
    // elang laut di depan membawa Telur Fajar (zona langit), dilihat dari belakang
    const ed = D.elangDepan;
    if (ed) {
      ed.t = (ed.t || 0) + dt;
      if (ed.dTarget != null) ed.d += (ed.dTarget - ed.d) * Math.min(1, dt * (ed.lepas ? 0.6 : 1.2));
      if (ed.lepas) ed.tinggi += dt * 0.25;
      const p = D.proyeksi(ed.d, ed.lajur || 0, ed.tinggi || 0.7, L);
      const uk = Math.max(D.H * 0.07, D.H * 0.75 * p.f), y = p.y + Math.sin(ed.t * 3) * uk * 0.12;
      ed.a = ed.lepas ? Math.max(0, (ed.a == null ? 1 : ed.a) - dt * 0.45) : 1;
      const bingkai = 'elang-' + (1 + (Math.floor(ed.t * 8) % 4));
      if (!ed.lepas) { ed.tx = p.x; ed.ty = y + uk * 0.5; ed.uk = uk; }   // posisi telur di cakar (bawah sprite)
      A().sprite(ctx, 'bakau', bingkai, p.x, y, uk, { jangkar: 'tengah', alpha: ed.a, potongBawah: ed.lepas ? TELUR_ELANG[bingkai] : 0 });
      if (ed.lepas && ed.a <= 0) D.elangDepan = null;
    }
    // kawanan komodo bersayap berlari di depan (dilihat dari belakang); jaraknya mengikuti kecepatan tim
    const kw = D.kawanan;
    if (kw) {
      kw.t = (kw.t || 0) + dt;
      kw.a = (kw.a || 0) + ((kw.tampil ? 1 : 0) - (kw.a || 0)) * Math.min(1, dt * 2);
      if (kw.dTarget != null) kw.d += (kw.dTarget - kw.d) * Math.min(1, dt * 0.8);
      if (!kw.tampil && kw.a < 0.02) D.kawanan = null;
      else {
        const laju = kw.diam ? 0 : 4 + 6 * Math.min(1.7, JW.gerak.tim.kecepatan);
        kw.fase = (kw.fase || 0) + dt * laju;
        // yang jauh digambar lebih dulu
        const anggota = [[0.22, -1.5, 0], [0.0, 1.35, 1.3], [0.1, 0.6, 2.1]].sort((a, b) => b[0] - a[0]);
        for (const [dd, lj, f0] of anggota) {
          const p = D.proyeksi(kw.d + dd, lj, 0, L);
          const uk = D.H * 1.3 * p.f;
          const lonjak = kw.diam ? 0 : Math.abs(Math.sin(kw.fase * 0.5 + f0)) * uk * 0.06;
          const bingkai = 'komodo-' + (1 + (Math.floor(kw.fase + f0 * 3) % 4));
          A().sprite(ctx, 'savana', bingkai, p.x, p.y - lonjak, uk, { alpha: kw.a });
        }
      }
    }
    // buah terbang dari tangan pemain ke keranjang bayi komodo
    for (const b of D.buahTerbang) {
      b.t += dt;
      const u = Math.min(1, b.t / b.dur), x = b.x0 + (b.x1 - b.x0) * u, y = b.y0 + (b.y1 - b.y0) * u - Math.sin(u * Math.PI) * D.H * 0.25;
      ctx.save(); ctx.translate(x, y); ctx.rotate(u * 8);
      A().sprite(ctx, 'savana', b.nama, 0, 0, D.H * (0.09 - 0.03 * u), { jangkar: 'tengah' }); ctx.restore();
      if (u >= 1 && !b.selesai) { b.selesai = true; if (b.saatTiba) b.saatTiba(); }
    }
    D.buahTerbang = D.buahTerbang.filter(b => !b.selesai);
    // jembatan cahaya jingga (Daya Khayal): tumbuh dari kaki pemain menuju tiang sarang sepanjang D.jembatan.p
    const jb = D.jembatan;
    if (jb && jb.p > 0) {
      jb.t = (jb.t || 0) + dt;
      const x0 = D.W * 0.5, y0 = D.H * 1.02, x1 = 0.505 * L.vid.w, y1 = 0.47 * L.vid.h;
      const p = Math.min(1, jb.p), xe = x0 + (x1 - x0) * p, ye = y0 + (y1 - y0) * p;
      const w0 = D.W * 0.16, we = w0 + (D.W * 0.025 - w0) * p;
      ctx.save();
      const g = ctx.createLinearGradient(0, y0, 0, ye);
      g.addColorStop(0, 'rgba(255,120,20,.6)'); g.addColorStop(1, 'rgba(255,175,60,.85)');
      ctx.fillStyle = g; ctx.globalAlpha = 0.8 + 0.15 * Math.sin(jb.t * 5);
      ctx.beginPath(); ctx.moveTo(x0 - w0, y0); ctx.lineTo(xe - we, ye); ctx.lineTo(xe + we, ye); ctx.lineTo(x0 + w0, y0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,235,170,.95)'; ctx.lineWidth = 3; ctx.stroke();
      // papan-papan cahaya melintang
      ctx.strokeStyle = 'rgba(255,240,200,.5)'; ctx.lineWidth = 2;
      for (let k = 1; k < 10; k++) { const u = k / 10; if (u > p) break; const f = 1 - Math.pow(1 - u, 1.6), yy = y0 + (y1 - y0) * f, ww = w0 + (D.W * 0.025 - w0) * f, xx = x0 + (x1 - x0) * f; ctx.beginPath(); ctx.moveTo(xx - ww, yy); ctx.lineTo(xx + ww, yy); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.restore();
      cahaya(ctx, xe, ye, D.H * 0.08, 'rgba(255,200,90,.9)', 0.8);
      if (Math.random() < dt * 25) { const u = Math.random() * p; D.partikelBaru({ jenis: 'kilau', x: x0 + (x1 - x0) * u + (Math.random() - 0.5) * w0 * (1 - u), y: y0 + (y1 - y0) * u, umur: 0.7, warna: '#ffd27a', ringan: true, vy: -D.H * 0.05 }); }
    }
    // Telur Fajar terbang ke sarang di atas tiang batu, lalu bersinar di sana
    const sr = D.sarang;
    if (sr) {
      sr.t += dt;
      const xs = 0.505 * L.vid.w, ys = 0.285 * L.vid.h, u = Math.min(1, sr.t / sr.dur);
      const x = sr.x0 + (xs - sr.x0) * u, y = sr.y0 + (ys - sr.y0) * u - Math.sin(u * Math.PI) * D.H * 0.2;
      const a = sr.a == null ? 1 : sr.a;
      if (a > 0.01) gambarTelur(ctx, x, y, D.H * (0.12 - 0.07 * u), a);
      if (u >= 1 && !sr.tiba) { sr.tiba = true; D.kilauDi(xs, ys - D.H * 0.03, 24); if (sr.saatTiba) sr.saatTiba(); }
    }
    // Ratu Naga turun perlahan dan berdiri di depan sarang
    const rt = D.ratu;
    if (rt && A().ratu) {
      rt.t += dt;
      const a = Math.min(1, rt.t / 2), h = D.H * 0.62, w = h * A().ratu.width / A().ratu.height;
      const x = D.W * 0.56 - w / 2, y = D.H * 0.9 - h - (1 - a) * D.H * 0.25 + Math.sin(rt.t * 1.2) * D.H * 0.01;
      cahaya(ctx, x + w * 0.45, y + h * 0.55, h * 0.7, 'rgba(255,190,110,.7)', 0.5 * a);
      ctx.globalAlpha = a; ctx.drawImage(A().ratu, x, y, w, h); ctx.globalAlpha = 1;
    }
    // Gerbang Pulang: cincin pelangi beriak di bawah pelangi senja
    const gp = D.gerbangPulang;
    if (gp) {
      gp.t += dt;
      const a = Math.min(1, gp.t / 2), cx = 0.5 * L.vid.w, cy = 0.42 * L.vid.h, R = D.H * (0.1 + 0.12 * a);
      cahaya(ctx, cx, cy, R * 2.4, 'rgba(255,240,200,.9)', 0.7 * a);
      ctx.save(); ctx.globalAlpha = a; ctx.lineWidth = R * 0.08;
      WARNA_PELANGI.forEach((wn, i) => {
        ctx.strokeStyle = wn; ctx.beginPath();
        ctx.ellipse(cx, cy, R * (1 - i * 0.09) * (1 + 0.03 * Math.sin(gp.t * 3 + i)), R * 1.25 * (1 - i * 0.09), 0, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.restore();
      if (Math.random() < dt * 12) D.kilauDi(cx + (Math.random() - 0.5) * R * 2, cy + (Math.random() - 0.5) * R * 2.4, 1, '#fff6d0');
    }
    // panduan napas: lingkaran membesar (tarik) dan mengecil (hembus), 8 dtk per napas
    const np = D.napas;
    if (np) {
      np.t += dt;
      const f = (np.t % 8) / 8, tarik = f < 0.5, s = tarik ? f * 2 : 2 - f * 2;
      const r = D.H * (0.06 + 0.1 * (0.5 - 0.5 * Math.cos(s * Math.PI)));
      cahaya(ctx, D.W / 2, D.H * 0.38, r * 1.8, 'rgba(160,220,255,.8)', 0.6);
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(D.W / 2, D.H * 0.38, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.round(D.H * 0.035)}px "Segoe UI", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tarik ? 'Tarik napas…' : 'Hembuskan…', D.W / 2, D.H * 0.38); ctx.textBaseline = 'alphabetic';
    }
    // telur jatuh ke savana di bawah
    const tj = D.telurJatuh;
    if (tj) {
      tj.t += dt; tj.vy += D.H * 0.9 * dt; tj.y += tj.vy * dt; tj.uk *= 1 - dt * 0.35;
      if (Math.random() < 0.6) D.partikelBaru({ jenis: 'kilau', x: tj.x, y: tj.y - tj.uk * 0.5, umur: 0.6, warna: '#ffd27a' });
      gambarTelur(ctx, tj.x, tj.y, tj.uk, Math.max(0, 1 - tj.t / 2.4));
      if (tj.t > 2.4 || tj.y > D.H * 1.3) D.telurJatuh = null;
    }
    // layang-layang raksasa turun menjemput
    const ly = D.layang;
    if (ly) {
      ly.t += dt;
      const y = D.H * (-0.2 + Math.min(1, ly.t / 2.5) * 0.5) + Math.sin(ly.t * 2) * D.H * 0.02;
      ctx.save(); ctx.translate(D.W * 0.6, y); ctx.rotate(Math.sin(ly.t * 1.3) * 0.08);
      A().sprite(ctx, 'bakau', 'layang-layang', 0, 0, D.H * 0.35, { jangkar: 'tengah' }); ctx.restore();
    }
  }

  // langit badai: menggelap pelan menuju D.badaiTarget (0..1)
  function gambarBadai(ctx, dt) {
    D.badai = (D.badai || 0) + ((D.badaiTarget || 0) - (D.badai || 0)) * Math.min(1, dt * 0.8);
    if (D.badai < 0.01) return;
    const g = ctx.createLinearGradient(0, 0, 0, D.H);
    g.addColorStop(0, `rgba(25,22,60,${Math.min(0.85, 1.1 * D.badai)})`); g.addColorStop(1, `rgba(35,35,75,${0.65 * D.badai})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, D.W, D.H);
  }

  // kursor tangan (bulatan bercahaya berwarna pemain, tanpa wajah)
  function gambarTangan(ctx) {
    if (!D.tampilTangan) return;
    JW.gerak.aktif().forEach(p => {
      const i = p.i;
      for (const c of p.tangan) {
        if (!c.ada) continue;
        const x = c.x * D.W, y = c.y * D.H, r = D.H * 0.035;
        cahaya(ctx, x, y, r * 2.2, i ? 'rgba(80,210,255,.9)' : 'rgba(255,180,80,.9)', 0.7);
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = WARNA_P[i]; ctx.stroke();
      }
    });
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
    if (s.lolos) gambarTandaGerak(ctx, s, x, y + D.H * 0.155);
    ctx.globalAlpha = 1;
  }

  // Bulatan tiap pemain di bawah ikon lompat/merunduk: hijau ✓ = gerakannya sudah terbaca (atau sudah dihitung
  // lolos). Untuk merunduk ada bilah kecil yang terisi sesuai seberapa rendah badan; penuh = cukup.
  function gambarTandaGerak(ctx, s, x, y) {
    const pemain = JW.gerak.aktif(), r = D.H * 0.03;
    pemain.forEach((p, k) => {
      const cx = x + (pemain.length > 1 ? (k ? 1 : -1) * r * 2.4 : 0);
      const aktif = s.ikon === 'lompat' ? p.lompat : p.jongkok;
      const benar = aktif || s.lolos[p.i];
      if (benar) { ctx.beginPath(); ctx.arc(cx, y, r * 1.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(125,255,160,.6)'; ctx.fill(); }
      ctx.beginPath(); ctx.arc(cx, y, r, 0, Math.PI * 2); ctx.fillStyle = WARNA_P[p.i]; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.fillStyle = '#1d1245'; ctx.font = `bold ${r * 1.3}px "Segoe UI", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(benar ? '✓' : String(p.i + 1), cx, y + r * 0.05); ctx.textBaseline = 'alphabetic';
      if (s.ikon === 'jongkok' && !benar) {
        const bw = r * 0.45, bh = r * 2.2, bx = cx + r * 1.35, by = y - bh / 2;
        ctx.fillStyle = 'rgba(20,12,48,.7)'; bulat(ctx, bx, by, bw, bh, bw / 2); ctx.fill();
        const isi = Math.min(1, p.runduk || 0) * bh;
        ctx.fillStyle = '#ffd34d'; bulat(ctx, bx, by + bh - isi, bw, isi, bw / 2); ctx.fill();
      }
    });
  }

  // Papan tiga lajur di bawah ikon isyarat: lajur berbahaya merah (ada kelapa), lajur aman hijau, dan bulatan
  // tiap pemain di lajur tempat ia berdiri sekarang. Bulatan bercincin hijau = posisinya sudah benar.
  // mode 'tengah': setelah kelapa lewat, lajur tengah disorot supaya pemain kembali ke tengah.
  D.tampilLajur = function (mode, aman, dur, ikon) { D.lajur = { mode, aman, t: 0, dur, ikon, masuk: [false, false] }; return D.lajur; };
  function gambarLajur(ctx, dt) {
    const s = D.lajur;
    if (!s) return;
    s.t += dt;
    if (s.dur != null && s.t > s.dur) { D.lajur = null; return; }
    const a = Math.min(1, s.t * 5, s.dur != null ? (s.dur - s.t) * 4 : 1);
    const bw = D.W * 0.075, bh = D.H * 0.085, gap = D.W * 0.012, y = D.H * 0.335;
    const x0 = D.W / 2 - (bw * 3 + gap * 2) / 2;
    const denyut = 0.5 + 0.5 * Math.sin(D.waktu * 8);
    ctx.save(); ctx.globalAlpha = a;
    for (let l = -1; l <= 1; l++) {
      const x = x0 + (l + 1) * (bw + gap);
      const sorot = s.mode === 'kelapa' ? l === s.aman : l === 0;
      let isi, tepi;
      if (s.mode === 'kelapa') { isi = sorot ? 'rgba(60,200,110,.45)' : 'rgba(230,60,70,.40)'; tepi = sorot ? '#7dffa0' : '#ff7a7a'; }
      else { isi = sorot ? 'rgba(255,255,255,.32)' : 'rgba(20,12,48,.45)'; tepi = sorot ? '#ffffff' : 'rgba(255,255,255,.25)'; }
      bulat(ctx, x, y, bw, bh, bh * 0.22); ctx.fillStyle = isi; ctx.fill();
      ctx.lineWidth = sorot ? 3 + denyut * 3 : 2; ctx.strokeStyle = tepi; ctx.stroke();
      const ik = s.ikon || { lembar: 'pantai', nama: 'kelapa-1' };
      if (s.mode === 'kelapa' && !sorot) A().sprite(ctx, ik.lembar, ik.nama, x + bw / 2, y + bh * 0.4, bh * 0.5, { jangkar: 'tengah' });
    }
    const pemain = JW.gerak.aktif();
    pemain.forEach((p, k) => {
      const i = p.i, l = p.geser;
      const benar = s.mode === 'kelapa' ? l === s.aman : l === 0;
      const x = x0 + (l + 1) * (bw + gap) + bw * (pemain.length > 1 ? (k ? 0.7 : 0.3) : 0.5), yy = y + bh * 0.8;
      const r = bh * 0.17;
      if (benar) { ctx.beginPath(); ctx.arc(x, yy, r * 1.55, 0, Math.PI * 2); ctx.fillStyle = 'rgba(125,255,160,.55)'; ctx.fill(); }
      ctx.beginPath(); ctx.arc(x, yy, r, 0, Math.PI * 2); ctx.fillStyle = WARNA_P[i]; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.fillStyle = '#1d1245'; ctx.font = `bold ${r * 1.3}px "Segoe UI", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(benar ? '✓' : String(i + 1), x, yy + r * 0.05); ctx.textBaseline = 'alphabetic';
      if (s.mode === 'kelapa' && benar && !s.masuk[i]) { s.masuk[i] = true; JW.suara.sfx.aman(); }
    });
    ctx.restore();
  }

  function gambarKejar(ctx) {
    if (D.kejar == null) return;
    const w = D.W * 0.34, h = D.H * 0.028, x = D.W * 0.5 - w / 2, y = D.H * 0.07;
    ctx.fillStyle = 'rgba(20,12,48,.7)'; bulat(ctx, x - 8, y - 8, w + 16, h + 16, h); ctx.fill();
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#ffb347'); g.addColorStop(1, '#ff5f9e');
    ctx.fillStyle = g; bulat(ctx, x, y, Math.max(h, w * D.kejar), h, h / 2); ctx.fill();
    A().sprite(ctx, 'ikon', 'jejak', x + w * D.kejar, y + h / 2, h * 2.2, { jangkar: 'tengah' });
    const ik = D.kejarIkon || { lembar: 'pantai', nama: 'kepiting-1' };
    if (ik.telur) gambarTelur(ctx, x + w + h * 1.6, y + h * 1.9, h * 2.4, 1);
    else A().sprite(ctx, ik.lembar, ik.nama, x + w + h * 1.6, y + h * 1.6, h * 3);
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

    const pemain = JW.gerak.pemain.filter(p => p.pernah);
    const kiri = h.x + 2.2 * u, lebarBaris = h.w * 0.64;
    const tinggiBaris = Math.min(6.5 * u, (h.h - 3 * u) / Math.max(2, pemain.length));
    pemain.forEach((p, k) => {
      const i = p.i, y = h.y + 2.2 * u + tinggiBaris * (k + 0.5);
      ctx.globalAlpha = p.ikut ? 1 : 0.35;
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
    pemain.forEach((p, k) => {
      const i = p.i;
      ctx.strokeStyle = WARNA_P[i]; ctx.fillStyle = WARNA_P[i]; ctx.lineWidth = Math.max(2, w * 0.012); ctx.lineCap = 'round';
      if (g.mode === 'kamera') {
        if (!p.lm || !p.terlihat) return;
        const P = t => [x + (t.x / asp) * w, y + t.y * hh];
        for (const [a, b] of TULANG) { if (p.lm[a].v < 0.3 || p.lm[b].v < 0.3) continue; const [x1, y1] = P(p.lm[a]), [x2, y2] = P(p.lm[b]); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
        if (p.lm[0].v > 0.3) { const [hx, hy] = P(p.lm[0]); ctx.beginPath(); ctx.arc(hx, hy, p.tors * hh * 0.28, 0, Math.PI * 2); ctx.stroke(); }
      } else figurSim(ctx, p, x + w * (k + 1) / (pemain.length + 1), y + hh * 0.5, hh * 0.32);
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
    pemain.forEach((p, k) => {
      const i = p.i, cx = x + w * (k + 1) / (pemain.length + 1), cy = y + hh + D.H * 0.085;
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
      baris.push(`P${p.i + 1} angkat ${f(n.angkatK)}/${f(n.angkatKa)} ayun ${f(n.ayun)} naik ${f(n.naik)} runduk ${f(n.runduk)} dx ${f(n.dx)} tors ${f(n.tors)} tenang ${f(n.tenang)}`);
      baris.push(`   langkah ${p.langkah} irama ${p.irama.toFixed(2)} lompat ${+p.lompat} jongkok ${+p.jongkok} geser ${p.geser} raih ${+p.raihKiri}/${+p.raihKanan} dua ${+p.duaTangan} silang ${+p.silang}`);
    }
    baris.push(`kecepatan tim ${JW.gerak.tim.kecepatan.toFixed(2)}  ambang: ${JSON.stringify(JW.AMBANG)}`);
    if (D.latar.klip) baris.push('video ' + D.latar.klip + ': ' + A().videoKlip(D.latar.klip).map(v =>
      `siap ${v.readyState} jaringan ${v.networkState} jeda ${+v.paused} galat ${v.error ? v.error.code : '-'} coba ${v.dataset.coba}`).join(' | '));
    const x = D.W * 0.02, y0 = D.H * 0.12;
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - 6, y0 - D.H * 0.025, D.W * 0.7, baris.length * D.H * 0.026 + 10);
    ctx.fillStyle = '#7fffb0'; baris.forEach((b, i) => ctx.fillText(b, x, y0 + i * D.H * 0.026));
  }

  // ---------- Siklus ----------
  D.update = function (dt) {
    D.waktu += dt;
    updateVideo(dt);
    // gerbang mendekat dengan mulus menuju target (target naik tiap langkah), lantai mengalir sesuai kecepatan
    D.gerbang += (D.gerbangTarget - D.gerbang) * Math.min(1, dt * 2.5);
    D.lantai = (D.lantai || 0) + dt * JW.gerak.tim.kecepatan * 1.2;
    updateObjek(dt);
    updatePartikel(dt);
    // uap panas mengepul dari sisi lereng
    if (D.uapAktif && Math.random() < dt * 1.6) {
      const kiri = Math.random() < 0.5;
      D.partikelBaru({ jenis: 'sprite', lembar: 'savana', nama: 'uap', x: D.W * (kiri ? 0.05 + Math.random() * 0.2 : 0.75 + Math.random() * 0.2), y: D.H * (0.55 + Math.random() * 0.2), vy: -D.H * 0.06, vx: (Math.random() - 0.5) * D.W * 0.01, umur: 2.6, ukuran: 0.1 + Math.random() * 0.08 });
    }
    D.kilat = Math.max(0, D.kilat - dt * 1.2);
    D.goyang = Math.max(0, D.goyang - dt * 2.5);
    D.merah = Math.max(0, D.merah - dt * 1.5);
  };

  D.gambar = function (dt) {
    const ctx = D.ctx, L = tataLetak();
    ctx.save();
    if (D.goyang > 0) ctx.translate((Math.random() - 0.5) * D.goyang * 16, (Math.random() - 0.5) * D.goyang * 10);
    gambarLatar(ctx, L);
    gambarBadai(ctx, dt);
    gambarObjek(ctx, L);
    gambarPenghuni(ctx, L, dt);
    gambarZona(ctx, L, dt);
    gambarPartikel(ctx);
    gambarAnti(ctx);
    gambarBubu(ctx);
    ctx.restore();
    gambarTangan(ctx);
    gambarIsyarat(ctx, dt);
    gambarLajur(ctx, dt);
    gambarKejar(ctx);
    gambarPanelKamera(ctx, L);
    if (D.dalamPermainan) gambarHUD(ctx, L);
    if (D.merah > 0) {
      const g = ctx.createRadialGradient(D.W / 2, D.H / 2, D.H * 0.35, D.W / 2, D.H / 2, D.H * 0.9);
      g.addColorStop(0, 'rgba(255,60,90,0)'); g.addColorStop(1, `rgba(255,60,90,${0.45 * D.merah})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, D.W, D.H);
    }
    gambarTransisi(ctx, dt);
    if (D.kilat > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, D.kilat)})`; ctx.fillRect(0, 0, D.W, D.H); }
    gambarUji(ctx);
  };
})();
