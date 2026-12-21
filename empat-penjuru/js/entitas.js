'use strict';
// =====================================================================
// entitas.js — pemain, musuh, proyektil, telegraf bahaya, efek, barang.
// =====================================================================

const WAKTU_BANGKIT = 2.5;  // dtk berdiri di dekat teman yang tumbang
const JARAK_BANGKIT = 24;   // celah antar-badan agar dihitung "di dekat"
const WAKTU_BUNGA = 1.3;
const PELUANG_HATI = 0.12;  // musuh biasa menjatuhkan hati pemulih
const HATI_PER_GELOMBANG = 1; // batas hati per gelombang (gelombang bos: dari anak buahnya), agar tim besar/Sulit tak hujan hati

// ---------------------------------------------------------------------
// Pemain
// ---------------------------------------------------------------------
function buatPemain(slot, peranId, bot, upgrade) {
  const d = PERAN[peranId];
  const p = {
    slot, peranId, d, bot, x: 0, y: 0, r: d.r, hp: 0, hpMax: 0, skillCd: 2, tolakT: 0,
    hadap: -Math.PI / 2, cd: 0, pasifT: 0.5, tumbang: false, bangkit: 0,
    kebal: 0, kilat: 0, ayun: 0, jalanT: 0, bergerak: false, target: null,
    vx: 0, vy: 0, hitung: 0, gelembung: false, gelembungT: 0,
    dashAngin: null, anginCd: 0, perisai: 0, perisaiT: 0, perisaiBerkah: false, counterCd: 0, tangkisT: 0,
    zirahCd: 0, cahayaT: 0, diamT: 0, samar: false, samarT: 0, samarCd: 0, kedipCd: 0, bungaT: 0,
    stat: { dmg: 0, bangkit: 0, tumbang: 0, pulih: 0, skill: 0 },
  };
  pasangKuat(p, upgrade);
  return p;
}

// Serangan otomatis: musuh terdekat yang ada DI DEPAN pemain (dalam kerucut
// arah hadap) dan dalam jangkauan. Musuh yang menempel badan selalu dihitung.
// semuaArah: abaikan kerucut depan (Jubah Daun Pemanah, fitur 'bidikOtomatis': dipakai hanya bila kerucut depan kosong).
function cariTarget(p, semuaArah) {
  const s = p.sr;
  let terbaik = null, bd = 1e9;
  for (const e of musuh) {
    if (!e.hidup || e.muncul > 0) continue;
    const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
    if (d > s.jarak + e.r) continue;
    if (!semuaArah && d > e.r + p.r + 6 && Math.abs(sudutBeda(p.hadap, Math.atan2(dy, dx))) > s.kerucut) continue;
    if (!pandangBebas(p, e) || !batasTempurBebas(p, e)) continue;
    const skor = d + (e.kebal ? 2000 : 0); // musuh kebal (cangkang, fase bos) hanya bila tak ada sasaran lain
    if (skor < bd) { bd = skor; terbaik = e; }
  }
  if (!terbaik && !semuaArah && p.fitur && p.fitur.has('bidikOtomatis')) return cariTarget(p, true);
  return terbaik;
}

function dataStatus(o) {
  return o.status || (o.status = { slow: [], stun: 0, root: 0, imun: {} });
}

function beriImunitasStatus(o, jenis, durasi) {
  if (!['slow', 'stun', 'root'].includes(jenis) || !Number.isFinite(durasi) || durasi <= 0) return;
  const s = dataStatus(o);
  s.imun[jenis] = Math.max(s.imun[jenis] || 0, durasi);
  if (jenis === 'slow') s.slow = [];
  else s[jenis] = 0;
}

function beriStatus(o, jenis, durasi, laju, dari) {
  if (!['slow', 'stun', 'root'].includes(jenis) || !Number.isFinite(durasi) || durasi <= 0 ||
      o?.tumbang || o?.hidup === false || !o || imunStatus(o, jenis)) return false;
  const s = dataStatus(o);
  if (jenis === 'slow') {
    if (!Number.isFinite(laju)) return false;
    const kekuatan = (1 - clamp(laju, 0, 1)) * clamp(1 - (o.aturanStatus?.resistansiSlow || 0), 0, 1);
    laju = 1 - kekuatan;
    s.slow.push({ t: durasi, laju });
  } else {
    if (jenis === 'stun') durasi *= clamp(1 - (o.aturanStatus?.resistansiStun || 0), 0, 1);
    if (durasi <= 0) return false;
    s[jenis] = Math.max(s[jenis], durasi);
    if (jenis === 'stun' && o.hidup && !o.d.bos) batalkanAksiMusuh(o);
  }
  L?.catatTempur?.(jenis, dari, o, durasi, jenis === 'slow' ? laju : undefined);
  return true;
}

function imunStatus(o, jenis) {
  return o.status?.imun[jenis] > 0 ||
    ((jenis === 'slow' || jenis === 'stun') && o.perisaiBerkah && o.perisai > 0 && o.perisaiT > 0);
}

// Waktu sukarela dapat berbeda dari jam dunia, termasuk saat status habis di tengah langkah.
function tickStatus(o, dt) {
  const s = o.status;
  if (!s) return { aksi: dt, gerak: dt, stun: false, root: false };
  const stun = s.stun > 0, root = s.root > 0;
  const akhirStun = Math.min(dt, s.stun), akhirDiam = Math.min(dt, Math.max(s.stun, s.root));
  let aksi = 0, gerak = 0, t = akhirStun;
  while (t < dt) {
    let akhir = dt, laju = 1;
    for (const efek of s.slow) if (efek.t > t) {
      akhir = Math.min(akhir, efek.t);
      laju = Math.min(laju, efek.laju);
    }
    aksi += (akhir - t) * laju;
    gerak += Math.max(0, akhir - Math.max(t, akhirDiam)) * laju;
    t = akhir;
  }
  s.stun = Math.max(0, s.stun - dt); s.root = Math.max(0, s.root - dt);
  for (const efek of s.slow) efek.t -= dt;
  s.slow = s.slow.filter(efek => efek.t > 0);
  for (const jenis of Object.keys(s.imun)) {
    s.imun[jenis] -= dt;
    if (s.imun[jenis] <= 0) delete s.imun[jenis];
  }
  if (stun && s.stun === 0 && o.d.bos && o.aturanStatus?.imunStun > 0) {
    beriImunitasStatus(o, 'stun', o.aturanStatus.imunStun - (dt - akhirStun));
  }
  return { aksi, gerak, stun, root };
}

function updatePemain(p, dt) {
  p.kebal -= dt; p.kilat -= dt; p.ayun -= dt; p.cd -= dt; p.skillCd -= dt; p.tolakT -= dt;
  p.anginCd -= dt; p.perisaiT -= dt; p.zirahCd -= dt; p.cahayaT -= dt; p.samarCd -= dt; p.kedipCd -= dt; p.mentariT -= dt;
  p.counterCd = Math.max(0, p.counterCd - dt);
  p.tangkisT -= dt;
  p.pasifT -= dt;
  const waktu = tickStatus(p, dt);
  if (p.perisaiT <= 0) { p.perisai = 0; p.perisaiBerkah = false; }
  const v = IN[p.slot];
  if (p.tumbang) { v.skill = false; p.samar = false; return; }
  // Kedip: lingkaran merah hampir penuh → berpindah keluar sendiri (sekali per 10 dtk)
  if (!waktu.stun && !waktu.root && p.fitur.has('kedip') && p.kedipCd <= 0) {
    const z = bahaya.find(z => z.t / z.tMax >= 0.72 && dalamBahaya(z, p.x, p.y, p.r));
    if (z) kedipKeluar(p);
  }
  // Selubung Bintang (Lv1) / Gelembung Mana (Lv2): terisi lagi setelah jedanya
  if (punyaGelembung(p) && !p.gelembung) { p.gelembungT -= dt; if (p.gelembungT <= 0) p.gelembung = true; }
  // ketuk 2× = skill (boleh sambil berjalan)
  if (v.skill) {
    v.skill = false;
    if (!waktu.stun && p.skillCd <= 0) {
      SKILL[p.sk.jenis](p, p.sk, p.kuat.skill);
      p.skillCd = p.sk.jeda / p.kuat.skill;
      p.stat.skill++;
    } else if (!waktu.stun && p.tolakT <= 0) {
      p.tolakT = 0.6;
      tambahTeks(p.x, p.y - 30, 'skill ' + Math.ceil(p.skillCd) + ' dtk', '#ddd');
    }
  }
  gerakPaksa(p, p.vx * dt, p.vy * dt);
  const redam = Math.pow(0.002, dt);
  p.vx *= redam; p.vy *= redam;
  if (waktu.stun) {
    p.dashAngin = null;
    p.bergerak = false; p.target = null;
    return;
  }

  if (waktu.root) p.dashAngin = null;
  if (p.dashAngin) {
    const a = p.dashAngin;
    const langkah = Math.min(a.t, dt) * ATURAN_REGULER.langkahAngin.laju;
    const n = Math.ceil(langkah / (T / 8));
    for (let i = 0; i < n; i++) {
      const x = p.x + a.dx * langkah / n, y = p.y + a.dy * langkah / n;
      if (tabrak(x, y, p.r) || !batasTempurBebas(p, { x, y })) { a.t = 0; break; }
      p.x = x; p.y = y;
    }
    a.t -= dt;
    if (a.t <= 0) p.dashAngin = null;
    p.bergerak = true; p.target = null; p.jalanT += dt * 15;
    partikel.push({ ...percikan(p.x, p.y + 6, '#b9e27a', 40), jenis: 'kotak', putar: rnd(0, 6) });
    return;
  }

  const m = Math.hypot(v.mx, v.my);
  // es licin (salju.js): langkah meluncur, juga saat diam (tetap menyerang sambil meluncur)
  const peri = p.fitur.has('peri'); // Peri Kehidupan: sayap, melayang di atas air & tanpa penalti medan ringan (warisan.js)
  const licin = waktu.gerak > 0 && diEs(p) && !peri;
  if (licin) luncurEs(p, m > 0.01 ? v : null, waktu.gerak, dt); else p.luncur = null;
  if (m > 0.01 && waktu.gerak > 0) {
    // seret = jalan; arah hadap langsung mengikuti arah seretan
    p.bergerak = true;
    p.hadap = Math.atan2(v.my, v.mx);
    if (!licin) gerakkan(p, v.mx * p.cepat * waktu.gerak, v.my * p.cepat * waktu.gerak, peri ? sayapPeri : undefined);
    p.jalanT += waktu.gerak * m * 9;
    p.target = null;
  } else {
    // diam = menyerang otomatis
    p.bergerak = false;
    const t = p.dummyPasif ? null : cariTarget(p);
    p.target = t;
    if (t) {
      p.hadap = Math.atan2(t.y - p.y, t.x - p.x);
      if (p.cd <= 0) {
        p.hitung++;
        SERANG[p.sr.jenis](p, t, p.sr);
        p.cd = p.sr.jeda;
        p.ayun = 0.2;
      }
    }
  }
  const ps = p.ps;
  if (ps && !p.dummyPasif && !(ps.saatDiam && p.bergerak)) PASIF[ps.jenis](p, dt, ps);
  if (p.fitur.has('kamuflase')) updateKamuflase(p, dt);
  if (punyaWarisan(p.lv)) updatePemainWarisan(p, dt); // warisan.js
}

// Kamuflase (Pemanah Df3): diam 2 dtk → tersamar ±4 dtk (musuh biasa berhenti mengincarnya), lalu jeda 3 dtk.
const KAMUFLASE = { diam: 2, lama: 4, jeda: 3 };
function updateKamuflase(p, dt) {
  if (p.bergerak) { p.diamT = 0; if (p.samar) { p.samar = false; p.samarCd = 1; } return; }
  p.diamT += dt;
  if (p.samar) { p.samarT -= dt; if (p.samarT <= 0) { p.samar = false; p.samarCd = KAMUFLASE.jeda; p.diamT = 0; } return; }
  if (p.diamT >= KAMUFLASE.diam && p.samarCd <= 0) {
    p.samar = true; p.samarT = KAMUFLASE.lama;
    if (p.fitur.has('hutan')) tanamAkar(p, p.x, p.y, ATURAN_REGULER.hutan.rPasif); // Penjaga Hutan (warisan.js)
    for (const e of musuh) if (e.target === p) e.cariT = 0; // yang sedang mengincar mencari sasaran lain
    for (let i = 0; i < 10; i++) partikel.push({ ...percikan(p.x, p.y, acak(['#7fc95a', '#b9e27a']), 60), jenis: 'kotak', putar: rnd(0, 6) });
  }
}
// Kedip (Penyihir Df3): pindah ke titik terdekat di luar semua lingkaran merah.
function kedipKeluar(p) {
  const aman = (x, y) => !tabrak(x, y, p.r) && !bahaya.some(z => dalamBahaya(z, x, y, p.r + 6));
  const jagaProgres = L.arenaTutup || Object.keys(L.gerbang).some(gerbangTutup);
  const halang = (tx, ty) => penghalangProgres(petak(tx, ty));
  let jarakPetak;
  for (let d = 40; d <= 200; d += 14) for (let i = 0; i < 16; i++) {
    const a = p.hadap + Math.PI + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 16, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d;
    if (!aman(x, y)) continue;
    if (jagaProgres) {
      if (!garisBebas(p.x, p.y, x, y, halang)) continue;
      // Tembok di samping gerbang juga tidak boleh menjadi jalan pintas ke zona yang terkunci.
      // Pasir pasang tetap bagian dari jalur peta, meskipun tempat mendaratnya harus bebas tabrakan.
      jarakPetak ||= petaJarak(Math.floor(p.x / T), Math.floor(p.y / T), (tx, ty) => petak(tx, ty) !== 'p' && padat(tx, ty));
      if (jarakPetak[Math.floor(x / T) + Math.floor(y / T) * L.w] < 0) continue;
    }
    efek.push({ jenis: 'kedip', x: p.x, y: p.y, t: 0, tMax: 0.45 }, { jenis: 'kedip', x, y, t: 0, tMax: 0.45 });
    if (p.fitur.has('waktu')) zonaWaktu(p, p.x, p.y); // Penyihir Waktu: lingkaran waktu di lokasi lama
    p.x = x; p.y = y; p.kedipCd = ATURAN_REGULER.kedip.jeda; p.kebal = Math.max(p.kebal, 0.3);
    tambahTeks(x, y - 30, 'Kedip!', '#cfe0ff');
    Snd.main('kedip');
    if (p.fitur.has('naga')) lepasNaga(p, null); // Penyihir Naga: naga biru menyambar musuh terdekat
    return true;
  }
  return false;
}

// Jenis serangan pemain. (p = pemain, t = sasaran, s = data serang peran)
// p.hitung = nomor serangan (untuk upgrade "tiap serangan ke-3").
const SERANG = {
  tebas(p, t, s) {
    tebasArah(p, p.hadap, s);
    if (p.fitur.has('tebasBeruntun')) {
      const petir = p.fitur.has('petir') && p.hitung % 3 === 0;
      const { tunda, dmg } = ATURAN_REGULER.susulanTebas;
      const kuat = p.kuat.dmg;
      jadwalkan(tunda, () => {
        if (p.tumbang || p.status?.stun > 0 || !tim.includes(p)) return;
        if (petir) {
          tebasArah(p, p.hadap, { ...s, busur: TAU, dmg: s.dmg * 0.9, dorong: 0, keterangan: 'Pedang Petir' },
            musuh, [ATURAN_REGULER.petirPedang], kuat);
          Snd.main('petir');
          if (p.fitur.has('mentari')) lepasGelombangMentari(p, s, kuat);
          if (p.fitur.has('badai')) sambarBadai(p, s, kuat); // Pendekar Badai (warisan.js)
        } else {
          tebasArah(p, Math.atan2(t.y - p.y, t.x - p.x), { ...s, dmg: s.dmg * dmg, dorong: 0, balik: true, keterangan: 'Ayunan balik' }, [t], null, kuat);
          Snd.main('tebas');
        }
      });
    }
    Snd.main('tebas');
  },
  panah(p, t, s) {
    const kristal = p.fitur.has('kristal') && p.hitung % 3 === 0;
    const ganda = p.fitur.has('ganda') && !kristal;
    const data = ganda ? { ...s, dmg: s.dmg * 0.65 } : s;
    for (const sudut of ganda ? [-0.07, 0.07] : [0]) tembak(p, t, data, { jenis: 'panah', r: kristal ? 6 : 4, kristal, tajam: s.tembus > 0, ganda }, sudut);
    Snd.main('panah');
  },
  bolaApi(p, t, s) {
    // Api Beruntun: tiap serangan ke-3 = 3 bola api lebih kecil menyebar
    const biru = p.fitur.has('apiBiru'); // Api Biru: musuh yang kena ledakan terbakar
    if (p.fitur.has('apiBeruntun') && p.hitung % 3 === 0) {
      for (const da of [-0.3, 0, 0.3]) tembak(p, t, { ...s, dmg: s.dmg * 0.6 }, { jenis: 'api', r: 6, ledak: s.ledak * 0.65, biru, beruntun: true }, da);
    } else tembak(p, t, s, { jenis: 'api', r: 7, ledak: s.ledak, biru, besar: p.lv.ofensif >= 1 });
    Snd.main('api');
  },
  sinar(p, t, s) {
    // Sinar Terang: 1 pantulan ke musuh lain. Sinar Kasih: +1 pantulan, boleh ke teman (memulihkan).
    // Tombak Cahaya: tiap sinar ke-3 = tombak besar yang menembus (tanpa pantulan)
    if (p.fitur.has('tombak') && p.hitung % 3 === 0) {
      const pendeta = p.fitur.has('pendeta');
      tembak(p, t, { ...s, dmg: s.dmg * 2.2, laju: s.laju * 1.3 },
        { jenis: 'tombak', r: 7, tembus: 6, status: [ATURAN_REGULER.tombak], pulihLewat: pendeta ? [p] : null });
      if (pendeta) denyutMentari(p); // Pendeta Mentari (warisan.js)
      if (p.fitur.has('druid')) petirBerantai(p); // Druid Badai (warisan.js)
      Snd.main('sinar');
      return;
    }
    const kasih = p.fitur.has('sinarKasih'), terang = p.fitur.has('sinarPantul');
    tembak(p, t, s, { jenis: 'sinar', r: 5, pantul: Number(terang) + Number(kasih), terang, kasih });
    Snd.main('sinar');
  },
};
// Pendekar Mentari (Warisan K-AD): petir ketiga juga melepas gelombang cahaya ke depan yang menembus semua musuh.
// Ksatria dan teman yang dilewati gelombang mendapat Restu Mentari (damage diterima berkurang, bukan kebal).
// Pemilik 21-12-2026: gelombang juga melingkar di sekitar Ksatria (m.lingkar), efeknya sama dengan gelombang ke depan.
function lepasGelombangMentari(p, s, kuat) {
  const m = ATURAN_REGULER.mentari, c = Math.cos(p.hadap), sn = Math.sin(p.hadap);
  for (const e of musuh) {
    if (!e.hidup || jarak(p, e) > m.lingkar + e.r || !batasTempurBebas(p, e)) continue;
    lukaiMusuh(e, s.dmg * m.dmg * kuat, p, null, null, { keterangan: 'Lingkar Mentari' });
  }
  for (const q of tim) if (q !== p && !q.tumbang && jarak(p, q) <= m.lingkar + q.r && batasTempurBebas(p, q)) beriRestuMentari(q);
  efek.push({ jenis: 'lingkarMentari', x: p.x, y: p.y, r: m.lingkar, t: 0, tMax: 0.5 });
  peluru.push({
    pihak: 'tim', dari: p, pangkal: { x: p.x, y: p.y }, x: p.x + c * (p.r + 6), y: p.y + sn * (p.r + 6),
    vx: c * m.laju, vy: sn * m.laju, dmg: s.dmg * m.dmg * kuat, umur: m.jarak / m.laju,
    tembus: 99, jenis: 'mentari', r: m.r, mentari: true, restu: [p], keterangan: 'Gelombang Mentari',
  });
  beriRestuMentari(p);
  Snd.main('sinar');
}
function beriRestuMentari(q) {
  if (q.tumbang) return;
  const baru = !(q.mentariT > 0);
  q.mentariT = ATURAN_REGULER.mentari.lama;
  if (baru) { tambahTeks(q.x, q.y - 34, 'Restu Mentari', '#fff1a8'); for (let i = 0; i < 6; i++) partikel.push(percikan(q.x, q.y - 6, '#fff1a8', 80)); }
}
function tebasArah(p, a, s, sasaran = musuh, status = null, kuat = p.kuat.dmg) {
  for (const e of sasaran) {
    if (!e.hidup || e.muncul > 0) continue;
    const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
    if (d > s.jarak + e.r || !seranganBebas(p, e, true)) continue;
    if (d > e.r + p.r && Math.abs(sudutBeda(a, Math.atan2(dy, dx))) > s.busur / 2) continue;
    lukaiMusuh(e, s.dmg * kuat, p, dx / d * s.dorong, dy / d * s.dorong, { status, keterangan: s.keterangan || 'Tebasan utama' });
  }
  efek.push({ jenis: 'tebas', x: p.x, y: p.y, a, r: s.jarak, busur: s.busur, t: 0, tMax: status ? 0.32 : s.balik ? 0.24 : 0.2, kilau: p.lv.ofensif >= 1, balik: s.balik, petir: !!status });
}
function tembak(p, t, s, o, geserSudut) {
  const a = p.hadap + (geserSudut || 0), c = Math.cos(a), sn = Math.sin(a);
  peluru.push({
    pihak: 'tim', dari: p, pangkal: { x: p.x, y: p.y }, x: p.x + c * (p.r + 4), y: p.y + sn * (p.r + 4),
    vx: c * s.laju, vy: sn * s.laju, dmg: s.dmg * p.kuat.dmg, umur: (s.jarak + 60) / s.laju,
    tembus: s.tembus || 0, ...o,
  });
}

// Bagian pemulihan Penyembuh untuk dirinya sendiri (aura & Berkah).
const PULIH_DIRI = 0.35;

// Kemampuan pasif.
const PASIF = {
  auraPulih(p, dt, s) {
    if (p.pasifT > 0) return;
    p.pasifT = s.jeda;
    let ada = false;
    for (const q of tim) {
      if (q.tumbang || jarak(p, q) > s.jarak || q.hp >= q.hpMax || !batasTempurBebas(p, q)) continue;
      // diri sendiri hanya sepertiga: Penyembuh kuat karena menolong teman, bukan karena tak bisa tumbang
      pulihkanTeman(p, q, q === p ? s.pulih * PULIH_DIRI : s.pulih);
      ada = true;
    }
    if (p.fitur.has('pendeta')) auraMelukai(p, s); // Pendeta Mentari: aura juga melukai musuh (warisan.js)
    efek.push({ jenis: 'aura', ikut: p, r: s.jarak, t: 0, tMax: 0.6, pendeta: p.fitur.has('pendeta') });
    if (ada) Snd.main('pulih');
  },
};

// Teks saat skill dipakai: nama upgrade skill tertinggi (mis. "Pusaran Penarik!"), supaya upgrade terasa.
function namaSkill(p) {
  // Warisan yang berpasangan dengan jalur Skill mengubah skill: tampilkan namanya (mis. "Pendekar Badai!")
  if (punyaWarisan(p.lv) && PASANGAN_WARISAN[p.lv.warisan].includes('skill')) return WARISAN[p.peranId][p.lv.warisan].nama + '!';
  const u = p.lv.skill > 0 && UPGRADE[p.peranId].skill[p.lv.skill - 1];
  return (u ? u.nama : p.sk.nama) + '!';
}

// Skill (ketuk 2×). k = pengali kekuatan skill dari upgrade.
const SKILL = {
  // Ksatria: tebasan berputar + memancing musuh di sekitar agar mengincarnya.
  putar(p, s, k) {
    const r = s.jarak * Math.sqrt(k), biru = p.lv.skill >= 1;
    // Pusaran Penarik: putaran pertama menarik musuh ke tengah, putaran kedua mendorong keluar
    const tarik = p.fitur.has('pusaran');
    const sekali = (kali, dorong) => {
      for (const e of musuh) {
        if (!e.hidup || e.muncul > 0) continue;
        const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
        if (d > r * (tarik && dorong < 0 ? 1.6 : 1) + e.r || !seranganBebas(p, e, true)) continue;
        lukaiMusuh(e, s.dmg * p.kuat.dmg * k * kali, p, dx / d * dorong, dy / d * dorong);
      }
      const menarik = tarik && dorong < 0;
      efek.push({ jenis: 'putar', ikut: p, r: menarik ? r * 1.6 : r, t: 0, tMax: 0.35, biru, tarik: menarik });
    };
    sekali(1, tarik ? -s.dorong * 1.3 : s.dorong);
    if (tarik) jadwalkan(0.4, () => { if (!p.tumbang) { sekali(1, s.dorong); Snd.main('putar'); } });
    for (const e of musuh) if (e.hidup && jarak(e, p) < 220 && batasTempurBebas(p, e)) { e.target = p; e.pancingT = s.pancing; }
    // Angin Puyuh: pusaran diam di tempat ±2 dtk, melukai & sedikit menarik musuh di dalamnya
    // Pendekar Badai: pusaran petir mengikuti Ksatria, Angin Puyuh baru tertinggal sesudahnya (warisan.js)
    if (p.fitur.has('badai')) mulaiBadaiPutar(p, s, k, r);
    else if (p.fitur.has('puyuh')) tinggalkanPuyuh(p, p.x, p.y, r * 0.8, s, k);
    if (p.fitur.has('benteng')) pasangKubah(p, s, k); // Penjaga Benteng: sesudah Putaran, kubah pelindung (warisan.js)
    tambahTeks(p.x, p.y - 34, namaSkill(p), '#fff3a0');
    Snd.main('putar');
  },
  // Pemanah: kipas panah ke arah hadap (atau ke sasaran di depan).
  hujanPanah(p, s, k) {
    const t = cariTarget(p);
    if (t) p.hadap = Math.atan2(t.y - p.y, t.x - p.x);
    const n = Math.round(s.n * k), emas = p.lv.skill >= 1;
    for (let i = 0; i < n; i++) {
      const a = p.hadap + (i / (n - 1) - 0.5) * s.sebar;
      peluru.push({ pihak: 'tim', dari: p, jenis: 'panah', r: 4, x: p.x, y: p.y, vx: Math.cos(a) * s.laju, vy: Math.sin(a) * s.laju,
        dmg: s.dmg * p.kuat.dmg, umur: s.jarak / s.laju, tembus: 2, emas });
    }
    if (emas) efek.push({ jenis: 'kipasPanah', ikut: p, a: p.hadap, busur: s.sebar, t: 0, tMax: 0.34 });
    if (p.fitur.has('hujanPerangkap')) lemparPerangkap(p, t, s.dmg * p.kuat.dmg);
    // Hujan Langit: panah berjatuhan di satu area (sasaran, atau di depan) ±2 dtk
    const langit = { x: t ? t.x : p.x + Math.cos(p.hadap) * 150, y: t ? t.y : p.y + Math.sin(p.hadap) * 150 };
    if (p.fitur.has('hujanLangit') && batasTempurBebas(p, langit)) {
      const { x, y } = langit, ra = 70, dmg = s.dmg * p.kuat.dmg * 0.45;
      efek.push({ jenis: 'hujanArea', x, y, r: ra, t: 0, tMax: 2.2 });
      for (let i = 1; i <= 10; i++) jadwalkan(i * 0.2, () => {
        for (const e of musuh) if (e.hidup && e.muncul <= 0 && jarak(e, langit) < ra + e.r && batasTempurBebas(langit, e)) {
          lukaiMusuh(e, dmg, p, null, null, { status: [ATURAN_REGULER.hujanLangit] });
        }
        if (i % 3 === 0) Snd.main('panah');
      });
    }
    if (p.fitur.has('bintang')) panahBintangRaksasa(p, s, k); // Pemanah Bintang (warisan.js)
    if (p.fitur.has('hutan')) tanamAkar(p, langit.x, langit.y, ATURAN_REGULER.hutan.rSkill); // Penjaga Hutan
    tambahTeks(p.x, p.y - 34, namaSkill(p), '#fff3a0');
    Snd.main('hujan');
  },
  // Penyihir: meteor jatuh di musuh terdekat di depan (atau di depan pemain).
  meteor(p, s, k) {
    let t = null, bd = 1e9;
    for (const e of musuh) {
      if (!e.hidup || e.muncul > 0) continue;
      const d = jarak(p, e);
      if (d > s.jarak + e.r || Math.abs(sudutBeda(p.hadap, Math.atan2(e.y - p.y, e.x - p.x))) > 1.2 || !batasTempurBebas(p, e)) continue;
      if (d < bd) { bd = d; t = e; }
    }
    const x = t ? t.x : p.x + Math.cos(p.hadap) * 110, y = t ? t.y : p.y + Math.sin(p.hadap) * 110;
    const pangkal = { x: p.x, y: p.y };
    if (p.fitur.has('meteorBeruntun')) {
      const d = Math.hypot(x - p.x, y - p.y), a = d ? Math.atan2(y - p.y, x - p.x) : p.hadap;
      const dekat = Math.min(60, d / 2), dx = Math.cos(a), dy = Math.sin(a);
      // pemilik 22-12-2026: ketiga meteor sama besar (ukuran kecil) & sama kuat; total 3 × 0,65 (dulu 0,6 + 1 + 0,6)
      const kali = ATURAN_REGULER.meteorBeruntun;
      jatuhkanMeteor(p, s, k, x - dekat * dx, y - dekat * dy, kali, pangkal, 1);
      jatuhkanMeteor(p, s, k, x, y, kali, pangkal, 2);
      jatuhkanMeteor(p, s, k, x + 60 * dx, y + 60 * dy, kali, pangkal, 3);
    } else jatuhkanMeteor(p, s, k, x, y, 1, pangkal);
    if (p.fitur.has('bintangJatuh')) hujanMeteorKecil(p, s, k); // Penyihir Bintang Jatuh (warisan.js)
    if (p.fitur.has('waktu')) perlambatWaktu(p); // Penyihir Waktu
    tambahTeks(p.x, p.y - 34, namaSkill(p), '#fff3a0');
    Snd.main('meteor');
  },
  // Penyembuh: pulihkan teman hidup dan tambah progres bantuan manual bagi yang tumbang.
  berkah(p, s, k) {
    const r = s.jarak * Math.sqrt(k);
    for (const q of tim) {
      if (jarak(p, q) > r || !batasTempurBebas(p, q)) continue;
      if (q.tumbang && p.fitur.has('peri')) bangkitkanPeri(p, q); // Peri Kehidupan: bangkit instan (warisan.js)
      else if (q.tumbang) {
        const { tambah, batas } = ATURAN_REGULER.berkahBangkit;
        const sebelum = q.bangkit;
        q.bangkit = Math.max(q.bangkit, Math.min(batas, q.bangkit + tambah));
        if (q.bangkit > sebelum) L.catatTempur?.('progres', p, q, q.bangkit - sebelum);
      } else {
        pulihkanTeman(p, q, s.pulih * k * (q === p ? PULIH_DIRI : 1));
        if (p.fitur.has('berkahPerisai')) {
          q.perisai = Math.round(30 * k * (q === p ? 0.5 : 1)); q.perisaiT = 5; q.perisaiBerkah = true;
          if (q.status) { q.status.slow = []; q.status.stun = 0; }
          efek.push({ jenis: 'segelBerkah', ikut: q, t: 0, tMax: 0.55 });
        }
      }
      for (let i = 0; i < 8; i++) partikel.push(percikan(q.x, q.y, '#b9ffb0', 90));
      // Berkah Melimpah: kelopak bunga melayang turun pelan di atas tiap yang diberkahi
      if (p.lv.skill >= 1) for (let i = 0; i < 9; i++) {
        const sd = Math.random() * TAU, v = rnd(20, 60);
        partikel.push({ x: q.x + rnd(-10, 10), y: q.y - rnd(18, 32), vx: Math.cos(sd) * v, vy: -rnd(10, 40), g: 30,
          t: 0, tMax: rnd(1.2, 1.7), warna: acak(['#ff9cc4', '#ff7fb0', '#ffc2db']), uk: rnd(4.5, 6.5), jenis: 'kelopak', putar: rnd(0, 6) });
      }
    }
    efek.push({ jenis: 'berkah', x: p.x, y: p.y, r, limpah: p.lv.skill >= 1, t: 0, tMax: 0.6 });
    if (p.fitur.has('druid')) { p.badaiHijauT = ATURAN_REGULER.druid.lama; p.badaiTik = 0.3; } // Druid Badai (warisan.js)
    // Taman Berkah: taman penyembuh ±4 dtk di tempat Berkah dipakai
    if (p.fitur.has('taman')) {
      const x = p.x, y = p.y, rt = r * 0.6;
      efek.push({ jenis: 'taman', x, y, r: rt, t: 0, tMax: 4.2 });
      for (let i = 1; i <= 8; i++) jadwalkan(i * 0.5, () => {
        efek.push({ jenis: 'denyutTaman', x, y, r: rt, t: 0, tMax: 0.36 });
        for (const q of tim) {
          if (Math.hypot(q.x - x, q.y - y) > rt || !batasTempurBebas({ x, y }, q)) continue;
          if (q.tumbang) { if (p.fitur.has('peri')) q.bangkit += ATURAN_REGULER.peri.taman; continue; } // Peri: taman ikut membangkitkan
          pulihkanTeman(p, q, s.pulih * k * 0.15 * (q === p ? PULIH_DIRI : 1));
          if (q.status) for (const slow of q.status.slow) slow.t = Math.max(0, slow.t - ATURAN_REGULER.peluruhanTaman);
        }
      });
    }
    Snd.main('bangkit');
  },
};

// Angin Puyuh (K-S3): pusaran diam ±2 dtk di (x, y), melukai & sedikit menarik musuh di dalamnya.
function tinggalkanPuyuh(p, x, y, rp, s, k) {
  const dmg = s.dmg * p.kuat.dmg * k * 0.18;
  efek.push({ jenis: 'puyuh', x, y, r: rp, t: 0, tMax: 2.2 });
  for (let i = 1; i <= 8; i++) jadwalkan(i * 0.25, () => {
    for (const e of musuh) {
      if (!e.hidup || e.muncul > 0) continue;
      const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy) || 1;
      if (d < rp + e.r && seranganBebas({ x, y }, e, true)) {
        lukaiMusuh(e, dmg, p, dx / d * 50, dy / d * 50, { status: [ATURAN_REGULER.puyuh] });
      }
    }
  });
}

function pulihkanTeman(p, q, jumlah) {
  const n = Math.min(jumlah, q.hpMax - q.hp);
  if (n <= 0) return;
  q.hp += n;
  if (p) p.stat.pulih += n;
  L?.catatTempur?.('heal', p, q, n);
  tambahTeks(q.x, q.y - 22, '+' + Math.round(n), '#2fae55');
}

// Satu meteor jatuh di (x, y). kali = pengali kerusakan (meteor susulan lebih lemah).
function jatuhkanMeteor(p, s, k, x, y, kali, pangkal = { x: p.x, y: p.y }, urutan = 0) {
  const titik = { x, y };
  if (!batasTempurBebas(pangkal, titik)) return;
  const r = s.r * Math.sqrt(k) * (kali < 1 ? 0.8 : 1), dmg = s.dmg * p.kuat.dmg * k * kali, biru = p.fitur.has('apiBiru');
  const besar = p.fitur.has('meteorRaksasa'), kawah = p.fitur.has('kawah');
  const status = besar ? [ATURAN_REGULER.meteor] : null;
  const jeda = Math.max(0, urutan - 1) * 0.35;
  efek.push({ jenis: 'meteor', x, y, r, t: 0, tMax: s.tunda + jeda, jeda, besar, biru, urutan });
  jadwalkan(s.tunda + jeda, () => {
    if (!batasTempurBebas(pangkal, titik)) return;
    ledakkan({ x, y, ledak: r, dmg, dari: p, biru, langit: true, status });
    efek.push({ jenis: 'dentum', x, y, r, t: 0, tMax: 0.5, biru });
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * TAU, v = rnd(80, 220);
      partikel.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 90, g: 320, t: 0, tMax: rnd(0.4, 0.8),
        warna: acak(biru ? ['#3a8aff', '#8fd0ff', '#7a5a3a', '#e0f4ff'] : ['#ff7a2a', '#ffcf3a', '#7a5a3a', '#fff3a0']), uk: rnd(3, 6), jenis: 'kotak', putar: rnd(0, 6) });
    }
    G.goyang = Math.max(G.goyang, besar ? 0.4 : 0.3);
    Snd.main('dentum');
    // Kawah Api: lantai api 2 dtk yang terus melukai musuh di atasnya
    if (kawah) {
      const rk = r * 0.75;
      efek.push({ jenis: 'kawah', x, y, r: rk, t: 0, tMax: 2.4, biru });
      for (let i = 1; i <= 6; i++) jadwalkan(i * 0.4, () => {
        for (const e of musuh) if (e.hidup && e.muncul <= 0 && Math.hypot(e.x - x, e.y - y) < rk + e.r && batasTempurBebas(titik, e)) lukaiMusuh(e, dmg * 0.15, p);
      });
    }
  });
}

// Kejadian tertunda (mis. meteor jatuh). Dikosongkan saat level dimuat/diulang.
let jadwal = [];
function jadwalkan(tunda, fn) { jadwal.push({ t: tunda, fn }); }
function updateJadwal(dt) {
  const siap = [];
  for (const j of jadwal) { j.t -= dt; if (j.t <= 0) siap.push(j); }
  if (!siap.length) return;
  jadwal = jadwal.filter(j => j.t > 0);
  for (const j of siap) j.fn();
}

function tangkisPemain(p, dariX, dariY) {
  if (!p.fitur.has('tangkis') || p.bergerak || p.status?.stun > 0) return false;
  const dx = dariX - p.x, dy = dariY - p.y;
  return Math.hypot(dx, dy) > 6 && Math.abs(sudutBeda(p.hadap, Math.atan2(dy, dx))) < 1.2;
}

function pantulkanKeMusuh(b, p) {
  if (!b || b.pihak !== 'musuh' || b.dipantulkan || b.ledak) return false;
  b.sumberAwal = b.dari;
  b.pihak = 'tim'; b.dari = p; b.dipantulkan = true; b.kePemain = null;
  b.vx = -b.vx; b.vy = -b.vy;
  efekBelokPeluru(b);
  return true;
}

// Defleksi kubah kelak mengubah lintasan tanpa mengambil alih pihak atau kredit.
function defleksikanPeluru(b, nx, ny) {
  const n = Math.hypot(nx, ny);
  if (!b || b.pihak !== 'musuh' || b.dibelokkan || b.ledak || !Number.isFinite(n) || !n) return false;
  const pantul = 2 * (b.vx * nx + b.vy * ny) / (n * n);
  b.vx -= pantul * nx; b.vy -= pantul * ny;
  b.dibelokkan = true;
  efekBelokPeluru(b);
  return true;
}

function efekBelokPeluru(b) {
  if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) return;
  efek.push({ jenis: 'belokPeluru', x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx),
    pantul: b.dipantulkan, t: 0, tMax: 0.35 });
}

function mulaiLangkahAngin(p) {
  if (!p.fitur.has('langkahAngin') || p.anginCd > 0 || p.status?.stun > 0 || p.status?.root > 0) return false;
  const v = IN[p.slot], m = Math.hypot(v.mx, v.my);
  if (m <= 0.01) return false;
  const dx = v.mx / m, dy = v.my / m;
  const x = p.x + dx * 2, y = p.y + dy * 2;
  if (tabrak(x, y, p.r) || !batasTempurBebas(p, { x, y })) return false;
  const { lama, jeda } = ATURAN_REGULER.langkahAngin;
  p.dashAngin = { dx, dy, x: p.x, y: p.y, t: lama };
  p.anginCd = jeda;
  p.hadap = Math.atan2(dy, dx);
  tambahTeks(p.x, p.y - 26, 'Langkah Angin!', '#b9e27a');
  Snd.main('angin');
  return true;
}

function lukaiPemain(p, dmg, dariX, dariY, dorong, pengaliTim = L.pengaliKerusakanTim, kena = {}) {
  if (p.tumbang || (kena.pangkal && !seranganBebas(kena.pangkal, p, kena.horizontal))) return;
  // Perlindungan pada saat kontak dipakai sebelum mengubah status dari benturan ini.
  const status = (kena.status || []).filter(s => !imunStatus(p, s.jenis));
  const terapkanStatus = () => { for (const s of status) beriStatus(p, s.jenis, s.durasi, s.laju, kena.dari); };
  if (p.kebal > 0 || p.dashAngin || dmg <= 0) {
    if (dmg > 0) {
      if (p.cahayaT > 0) efek.push({ jenis: 'tangkis', ikut: p, a: Math.atan2(dariY - p.y, dariX - p.x),
        macam: 'zirah', t: 0, tMax: 0.4 });
      L?.catatTempur?.('blok', kena.dari, p, null, p.cahayaT > 0 ? 'Zirah Emas' : 'Kebal damage');
    }
    terapkanStatus(); return;
  }
  const tangkis = tangkisPemain(p, dariX, dariY);
  const counter = tangkis && p.counterTangkis && !(p.counterCd > 0);
  if (counter && kena.jenis === 'proyektil' && pantulkanKeMusuh(kena.proyektil, p)) {
    p.counterCd = p.counterTangkis.jeda;
    efek.push({ jenis: 'tangkis', ikut: p, a: p.hadap, macam: 'pantul', t: 0, tMax: 0.48 });
    tambahTeks(p.x, p.y - 34, 'Pantul!', '#b1f1ff');
    Snd.main('tink');
    if (p.fitur.has('benteng')) hembusBenteng(p); // Penjaga Benteng: Tangkisan Angin (warisan.js)
    L?.catatTempur?.('blok', kena.dari, p, null, 'Proyektil dipantulkan');
    return true;
  }
  const parry = counter && kena.jenis === 'melee' && kena.dari?.hidup;
  if (parry) {
    p.counterCd = p.counterTangkis.jeda;
    beriStatus(kena.dari, 'stun', p.counterTangkis.stun, undefined, p);
    p.tangkisT = 0.35;
    efek.push({ jenis: 'tangkis', ikut: p, a: Math.atan2(dariY - p.y, dariX - p.x),
      macam: 'parry', t: 0, tMax: 0.5 });
    tambahTeks(p.x, p.y - 34, 'tangkis', '#ffe29c');
    Snd.main('tangkis');
    if (p.fitur.has('benteng')) hembusBenteng(p); // Penjaga Benteng: Tangkisan Angin (warisan.js)
    L?.catatTempur?.('blok', kena.dari, p, null, 'Tangkis');
  }
  if (mulaiLangkahAngin(p)) {
    L?.catatTempur?.('blok', kena.dari, p, null, 'Langkah Angin');
    terapkanStatus(); return;
  }
  // Gelembung Mana menyerap satu pukulan utuh; Selubung Bintang (Lv1) hanya separuh, lalu pukulan tetap diproses
  let selubung = false;
  if (p.gelembung && p.fitur.has('selubung') && !p.fitur.has('gelembung')) {
    p.gelembung = false; p.gelembungT = ATURAN_REGULER.selubung.jeda; selubung = true;
    efek.push({ jenis: 'pecahMana', ikut: p, t: 0, tMax: 0.36, kecil: true });
    for (let i = 0; i < 6; i++) partikel.push(percikan(p.x, p.y - 4, '#e8dcff', 80));
    Snd.main('pop');
    L?.catatTempur?.('blok', kena.dari, p, null, 'Selubung Bintang (separuh)');
  }
  if (p.gelembung) {
    p.gelembung = false; p.gelembungT = ATURAN_REGULER.gelembung.jeda; p.kebal = 0.35;
    efek.push({ jenis: 'pecahMana', ikut: p, t: 0, tMax: 0.48 });
    tambahTeks(p.x, p.y - 22, '', WARNA_TERTAHAN, true);
    for (let i = 0; i < 10; i++) partikel.push(percikan(p.x, p.y - 4, '#bfe6ff', 110));
    Snd.main('pop');
    if (p.fitur.has('naga')) lepasNaga(p, kena.dari); // Penyihir Naga: naga biru ke musuh pemicu (warisan.js)
    // Proyektil yang memecahkan Gelembung berbalik ke arah datangnya (aturan pantul yang sama dengan Ksatria);
    // jedanya ikut jeda Gelembung. Status proyektil tidak mengenai Penyihir.
    if (kena.jenis === 'proyektil' && pantulkanKeMusuh(kena.proyektil, p)) {
      tambahTeks(p.x, p.y - 34, 'Pantul!', '#b1f1ff');
      Snd.main('tink');
      L?.catatTempur?.('blok', kena.dari, p, null, 'Gelembung Mana (dipantulkan)');
      return true;
    }
    L?.catatTempur?.('blok', kena.dari, p, null, 'Gelembung Mana');
    terapkanStatus();
    return;
  }
  dmg *= KES().dmg * pengaliTim * (parry ? p.counterTangkis.dmg : 1);
  let tertahan = false;
  if (selubung) { dmg *= 1 - ATURAN_REGULER.selubung.serap; tertahan = true; }
  if (p.perisai > 0) {
    if (p.perisaiBerkah) efek.push({ jenis: 'segelBerkah', ikut: p, t: 0, tMax: 0.4 });
    const serap = Math.min(p.perisai, dmg);
    p.perisai -= serap; dmg -= serap; tertahan = true;
    if (p.perisai <= 0) p.perisaiBerkah = false;
    if (dmg <= 0) {
      p.kebal = 0.35;
      if (!parry) tambahTeks(p.x, p.y - 22, '', WARNA_TERTAHAN, true);
      L?.catatTempur?.('blok', kena.dari, p, null, 'Diserap perisai');
      terapkanStatus();
      return;
    }
  }
  dmg *= 1 - p.tahan;
  // Perisai Tangkis: saat diam, pukulan dari arah depan berkurang setengah
  if (tangkis && !parry) {
    dmg *= 0.5; tertahan = true;
    efek.push({ jenis: 'tangkis', ikut: p, a: p.hadap, t: 0, tMax: 0.25 });
  }
  // Aura Teduh: TEMAN di dalam aura Penyembuh yang sedang diam menerima kerusakan lebih kecil (bukan Penyembuh sendiri)
  if (tim.some(q => q !== p && q.fitur.has('auraTeduh') && !q.tumbang && !q.bergerak &&
      jarak(q, p) <= q.ps.jarak && batasTempurBebas(q, p))) {
    dmg *= 0.75; tertahan = true;
    efek.push({ jenis: 'segelBerkah', ikut: p, teduh: true, t: 0, tMax: 0.4 });
  }
  // Kubah Penjaga Benteng: teman (dan Ksatria) di dalam kubah menerima damage lebih kecil (warisan.js)
  // Restu Mentari (Pendekar Mentari): damage diterima berkurang selama restu berlaku.
  // Kubah dan Restu TIDAK bertumpuk: dipakai potongan terbesar (pemilik 22-12-2026; Panglima Cakrawala punya keduanya).
  let potong = 0;
  if (dalamKubah(p)) {
    potong = ATURAN_REGULER.benteng.kurang; tertahan = true;
    efek.push({ jenis: 'segelBerkah', ikut: p, teduh: true, t: 0, tMax: 0.4 });
  }
  if (p.mentariT > 0) {
    potong = Math.max(potong, ATURAN_REGULER.mentari.kurang); tertahan = true;
    efek.push({ jenis: 'segelBerkah', ikut: p, mentari: true, t: 0, tMax: 0.4 });
  }
  dmg *= 1 - potong;
  dmg = Math.max(1, Math.round(dmg));
  const hpSebelum = p.hp;
  p.hp -= dmg; p.kebal = 0.35;
  if (!parry) p.kilat = 0.15;
  if (p.samar) { p.samar = false; p.samarCd = KAMUFLASE.jeda; p.diamT = 0; } // terkena = penyamaran lepas
  const zirah = ATURAN_REGULER.zirahEmas;
  if (p.fitur.has('zirahEmas') && p.zirahCd <= 0 && p.hp < p.hpMax * zirah.ambang) {
    p.hp = Math.max(1, p.hp); p.kebal = zirah.lama; p.cahayaT = zirah.lama; p.zirahCd = zirah.jeda;
    beriImunitasStatus(p, 'slow', zirah.lama);
    beriImunitasStatus(p, 'stun', zirah.lama);
    tambahTeks(p.x, p.y - 36, 'Zirah Emas!', '#ffe27a');
    for (let i = 0; i < 16; i++) partikel.push(percikan(p.x, p.y - 6, '#ffe27a', 140));
    Snd.main('bangkit');
  }
  if (!parry) {
    tambahTeks(p.x, p.y - 22, '-' + dmg, tertahan ? WARNA_TERTAHAN : '#ff4a4a', tertahan);
    if (dorong) {
      const dx = p.x - dariX, dy = p.y - dariY, d = Math.hypot(dx, dy) || 1;
      p.vx += dx / d * dorong; p.vy += dy / d * dorong;
    }
    Snd.main('sakit');
  }
  L?.catatTempur?.('damage', kena.dari, p, hpSebelum - Math.max(0, p.hp));
  terapkanStatus();
  if (p.hp <= 0) tumbangkanPemain(p, kena.dari);
}

function tumbangkanPemain(p, dari) {
  if (p.tumbang) return;
  p.hp = 0; p.tumbang = true; p.bangkit = 0; p.stat.tumbang++;
  p.vx = p.vy = 0;
  // Bunga Kehidupan: sekali per level bangkit sendiri sebentar kemudian (updateBangkit)
  if (p.fitur.has('bungaHidup') && !L.bungaPakai[p.slot]) { L.bungaPakai[p.slot] = true; p.bungaT = WAKTU_BUNGA; }
  L.catatTempur?.('tumbang', dari, p);
  Snd.main('tumbang');
}

function bangkitkanPemain(p, bagian, kebal, penolong, alasan) {
  if (!p.tumbang) return false;
  p.tumbang = false; p.hp = Math.round(p.hpMax * bagian); p.kebal = kebal;
  p.bangkit = 0; p.bungaT = 0; p.vx = p.vy = 0; p.hanyut = null;
  if (penolong && penolong !== p) penolong.stat.bangkit++;
  L?.catatTempur?.('bangkit', penolong, p, p.hp, alasan);
  return true;
}

// Bangkitkan teman: cukup berdiri di dekatnya (Penyembuh lebih cepat).
function updateBangkit(dt) {
  for (const p of tim) {
    if (!p.tumbang) continue;
    if (p.bungaT > 0) {
      p.bungaT -= dt;
      if (p.bungaT <= 0) {
        bangkitkanPemain(p, 1, 2, p, 'Bunga Kehidupan'); // HP penuh (pemilik 21-12-2026)
        tambahTeks(p.x, p.y - 30, 'Bunga Kehidupan!', '#ff9cc4');
        efek.push({ jenis: 'bunga', x: p.x, y: p.y, t: 0, tMax: 0.9 });
        const r = p.ps.jarak;
        efek.push({ jenis: 'gelombangPulih', x: p.x, y: p.y, r, t: 0, tMax: 0.7 });
        for (const q of tim) {
          if (q === p || q.tumbang || jarak(p, q) > r || !batasTempurBebas(p, q)) continue;
          pulihkanTeman(p, q, ATURAN_REGULER.pulihBunga);
        }
        for (let i = 0; i < 16; i++) partikel.push(percikan(p.x, p.y, acak(['#ff9cc4', '#fff3a0', '#b9ffb0']), 130));
        Snd.main('bangkit');
        continue;
      }
    }
    let laju = 0, penolong = null;
    for (const q of tim) {
      if (q.tumbang || q === p || q.dummyPasif) continue;
      if (jarak(p, q) < p.r + q.r + JARAK_BANGKIT && batasTempurBebas(q, p)) {
        const l = q.d.bangkit || 1;
        if (l > laju) { laju = l; penolong = q; }
      }
    }
    const peri = periDekat(p); // Peri Kehidupan: teman tumbang di dekat Peri bangkit sendiri perlahan (warisan.js)
    if (peri && laju < ATURAN_REGULER.peri.laju) { laju = ATURAN_REGULER.peri.laju; penolong = peri; }
    if (laju) p.bangkit += dt * laju / (WAKTU_BANGKIT * KES().bangkit);
    else p.bangkit = Math.max(0, p.bangkit - dt * 0.4);
    if (p.bangkit >= 1) {
      bangkitkanPemain(p, 0.5, 1.5, penolong);
      if (peri) perisaiPeri(p); // setelah bangkit di dekat Peri: perisai singkat
      tambahTeks(p.x, p.y - 26, 'Bangkit!', '#ffe04a');
      for (let i = 0; i < 14; i++) partikel.push(percikan(p.x, p.y, '#fff3a0', 110));
      Snd.main('bangkit');
    }
  }
}

// ---------------------------------------------------------------------
// Musuh
// ---------------------------------------------------------------------
function buatMusuh(jenis, x, y, pengaliNyawa) {
  const d = MUSUH[jenis];
  const hp = Math.round(d.hp * (pengaliNyawa || 1));
  return {
    jenis, d, x, y, r: d.r, hp, hpMax: hp, hidup: true, muncul: 0.7,
    nomorTester: L.tester ? ++L.tester.nomorLawan : null,
    pengaliTim: L.pengaliKerusakanTim, aturanStatus: d.bos ? ATURAN_REGULER.bos : null,
    hadap: Math.PI / 2, cd: rnd(0.6, 1.4), aksi: null, target: null, cariT: 0,
    vx: 0, vy: 0, kilat: 0, animT: Math.random() * 10, lompatT: Math.random(),
  };
}

// Sasaran: pemain hidup dengan jarak terkecil dibagi "ancaman" perannya.
// Pemain tersamar (Kamuflase) dilewati; bos tetap mengincarnya bila tak ada sasaran lain.
function pilihSasaran(e) {
  let terbaik = null, bs = 1e9, samar = null;
  for (const p of tim) {
    if (p.tumbang) continue;
    if (!batasTempurBebas(e, p)) continue;
    if (p.samar) { samar = samar || p; continue; }
    const s = jarak(e, p) / (p.d.ancaman || 1);
    if (s < bs) { bs = s; terbaik = p; }
  }
  return terbaik || (e.d.bos ? samar : null);
}

function mulaiAksiMusuh(e, nama, sasaran) {
  if (!e.hidup || e.aksi || e.status?.stun > 0) return;
  const sd = SERANGAN_M[nama], siap = siapM(sd);
  const lepasT = Math.max(siap, (sd.dampak || 0) * KES().siap);
  const a = e.aksi = { nama, t: 0, siap, lepasT, lepas: false, a: e.hadap, sasaran };
  if (sd.mulai) sd.mulai(e, a);
  if (e.d.bos) {
    if (e.d.serang.includes(nama)) e.riwayatSerang = [nama, ...(e.riwayatSerang || []).slice(0, 2)];
    L.catatTempur?.('aksiBos', e, sasaran, null, sd.nama || nama);
  }
}

function batalkanAksiMusuh(e) {
  const a = e.aksi;
  if (!a) return;
  if (!a.lepas) bahaya = bahaya.filter(z => z.aksi !== a);
  e.cd = Math.max(e.cd, SERANGAN_M[a.nama].jeda);
  e.aksi = null;
  e.lompatTinggi = 0;
}

function updateMusuh(e, dt) {
  if (!e.hidup) return;
  const waktu = tickStatus(e, dt);
  e.animT += waktu.aksi; e.kilat -= dt;
  if (e.muncul > 0) { e.muncul -= dt; return; }
  if (e.bakar) { // Api Biru: terbakar, kerusakan tiap 0,5 dtk
    const b = e.bakar; b.t -= dt; b.tik -= dt;
    if (b.tik <= 0) { b.tik = 0.5; lukaiMusuh(e, b.dmg, b.dari); if (!e.hidup) return; }
    if (Math.random() < dt * 10) partikel.push({ x: e.x + rnd(-e.r, e.r) * 0.6, y: e.y - rnd(0, e.r), vx: 0, vy: -50, t: 0, tMax: 0.45, uk: 3, warna: acak(['#3a8aff', '#8fd0ff']) });
    if (b.t <= 0) e.bakar = null;
  }
  if (e.dummyPasif) return;
  if (!e.d.bos && !e.d.tetap) gerakPaksa(e, e.vx * dt, e.vy * dt);
  const redam = Math.pow(0.004, dt);
  e.vx *= redam; e.vy *= redam;
  e.cd -= dt;
  e.pancingT = (e.pancingT || 0) - dt;
  if (waktu.aksi <= 0) return;
  if (e.d.tiap && (!L.tester?.arenaDummy || e.d.tiapDummy) && (!e.d.bos || !e.aksi)) TIAP[e.d.tiap](e, waktu.aksi);

  if (e.aksi) {
    const a = e.aksi, sd = SERANGAN_M[a.nama], akhir = Math.max(a.lepasT, a.siap + sd.pulih);
    const dtGerak = Math.min(waktu.gerak, Math.max(0, a.lepasT - a.t));
    a.t += sd.pindah ? waktu.gerak : waktu.aksi;
    if (sd.tiap) sd.tiap(e, a, sd.pindah ? dtGerak : waktu.aksi, a.siap);
    if (!a.lepas && a.t >= a.lepasT) { a.lepas = true; if (sd.lepas) sd.lepas(e, a); }
    if (a.t >= akhir) { e.aksi = null; e.cd = Math.max(0, sd.jeda * rnd(0.85, 1.2) - (akhir - a.siap - sd.pulih)); }
    return;
  }
  e.cariT -= dt;
  const terpancing = e.pancingT > 0 && e.target && !e.target.tumbang && batasTempurBebas(e, e.target);
  if (!terpancing && (e.cariT <= 0 || !e.target || e.target.tumbang)) { e.target = pilihSasaran(e); e.cariT = 0.6; }
  if (e.target && e.target.samar && !e.d.bos && !terpancing) e.target = null; // kehilangan jejak pemain tersamar
  const t = e.target;
  if (!t) {
    // musuh terbang bisa melintasi air/awan ke wilayah di balik gerbang tertutup dan kehilangan sasaran selamanya
    // (zona tidak pernah beres, matriks Lv9 19-12-2026): terbang kembali ke tengah zona aktif
    if (e.d.terbang && !e.d.bos && L.zonaAktif >= 0 && waktu.gerak > 0) {
      const z = L.zona[L.zonaAktif], gx = (z.x + z.w / 2) * T - e.x, gy = (z.y + z.h / 2) * T - e.y, g = Math.hypot(gx, gy) || 1;
      if (g > T) gerakkan(e, gx / g * e.d.cepat * waktu.gerak, gy / g * e.d.cepat * waktu.gerak);
    }
    return;
  }
  const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1;
  e.hadap = Math.atan2(dy, dx);
  if (e.cd <= 0) {
    const serang = pilihSeranganMusuh(e, t, d, waktu.gerak > 0);
    if (serang) {
      mulaiAksiMusuh(e, serang, t);
      return;
    }
  }
  if (waktu.gerak > 0 && L.sisaKejar && !e.d.bos && !e.d.tetap && !e.d.terbang && e.d.gerak !== 'diam' && (d > SISA_KEJAR.jauh || !pandangBebas(e, t))) {
    const j = arahJalan(e, t.x, t.y, waktu.gerak); // jalan memutar menuju tim (BFS bot.js)
    if (j) { const m = Math.hypot(j[0], j[1]) || 1, v = e.d.cepat * SISA_KEJAR.cepat * waktu.gerak; gerakkan(e, j[0] / m * v, j[1] / m * v); return; }
  }
  if (waktu.gerak > 0) GERAK[e.d.gerak](e, t, dx / d, dy / d, d, waktu.gerak);
}

function pilihSeranganMusuh(e, t, jarakSasaran, bisaGerak) {
  const riwayat = e.riwayatSerang || [], terakhir = riwayat[0];
  const alternatif = [];
  let ulang = null;
  for (const nama of e.d.serang) {
    const sd = SERANGAN_M[nama];
    if (jarakSasaran > sd.jarak + t.r || (sd.pindah && !bisaGerak) ||
        (sd.jarak >= 100 && !pandangBebas(e, t)) || (sd.boleh && !sd.boleh(e, t, jarakSasaran))) continue;
    if (!e.d.bos || !terakhir) return nama;
    if (nama === terakhir) ulang = nama;
    else alternatif.push(nama);
  }
  if (alternatif.length) {
    const belumDipakai = alternatif.filter(nama => !riwayat.includes(nama));
    const opsi = belumDipakai.length ? belumDipakai : alternatif;
    return opsi.length === 1 ? opsi[0] : acak(opsi);
  }
  // Jika hanya jurus jauh yang sama masuk jangkauan, coba mendekat dulu.
  if (ulang && bisaGerak && SERANGAN_M[ulang].jarak >= 100 && e.cd > -JEDA_ULANG_SERANG_BOS) return null;
  return ulang;
}

function lukaiMusuh(e, dmg, dari, dvx, dvy, kena = {}) {
  if (!e.hidup || (kena.pangkal && !seranganBebas(kena.pangkal, e, kena.horizontal))) return;
  for (const s of kena.status || []) beriStatus(e, s.jenis, s.durasi, s.laju, dari);
  if (dmg <= 0) return;
  if (e.d.abadi) { // Arka terbelenggu (Lv11): tanpa mengurangi nyawa; damage ditampung (perbatasan.js alurTahan)
    e.diserangT = 0; e.kilat = 0.08; e.serap = (e.serap || 0) + dmg;
    if (Math.random() < 0.3) partikel.push(percikan(e.x + rnd(-10, 10), e.y - e.r, '#e0c8ff', 80));
    L.catatTempur?.('damage', dari, e, 0, kena.keterangan);
    return;
  }
  if (e.kebal) { // mis. Tirta di dalam cangkang
    e.tinkT = (e.tinkT || 0) - 1;
    if (e.tinkT <= 0) { e.tinkT = 6; tambahTeks(e.x + rnd(-10, 10), e.y - e.r - 8, 'Tink!', '#c9d4dc'); Snd.main('tink'); }
    L?.catatTempur?.('blok', dari, e, null, 'Kebal damage');
    return;
  }
  if (e.perisaiT > 0) dmg = Math.max(1, Math.round(dmg * ARKA.kurang)); // perisai sesaat Arka (Lv11)
  if (e.macet) dmg = Math.round(dmg * MACET.pengali); // Goblinator macet setelah kedua tuas ditarik (benteng.js)
  const dummy = L.tester?.arenaDummy;
  const kenaHP = dummy ? dmg : Math.min(dmg, e.hp);
  e.hp -= dmg; e.kilat = 0.1;
  if (dummy) e.hp = Math.max(1, e.hp);
  if (dari) dari.stat.dmg += kenaHP;
  L.catatTempur?.('damage', dari, e, kenaHP, kena.keterangan);
  if (!e.d.bos && !e.d.tetap && !e.dummyPasif && dvx != null) { e.vx += dvx; e.vy += dvy; }
  tambahTeks(e.x + rnd(-6, 6), e.y - e.r - 8, '' + Math.round(dmg), dmg >= 20 ? '#ffe04a' : '#fff');
  Snd.main('kena');
  if (e.hp <= 0) kalahkanMusuh(e);
}

// Monster kalah jadi konfeti, bukan mati.
function kalahkanMusuh(e) {
  e.hidup = false;
  bahaya = bahaya.filter(z => z.dari !== e || z.mandiri || z.aksi?.lepas);
  e.aksi = null;
  // bos: gerak lambat, lalu tetap berdiri sebagai boneka (dimurnikan / pusing) untuk adegan setelah bos.
  // Penjahat (Raja Goblin) tidak jadi konfeti; ia kabur lewat aksi 'kabur' di naskah (sinema.js).
  if (e.d.bos) bosDikalahkan(e);
  if (e.d.anakBuyar) for (const a of musuh) if (a.hidup && a.d.bayangan) { // Cermin Kelabu: bayangannya ikut buyar
    a.hidup = false; a.aksi = null;
    bahaya = bahaya.filter(z => z.dari !== a || z.mandiri || z.aksi?.lepas);
    for (let i = 0; i < 10; i++) partikel.push({ x: a.x + rnd(-8, 8), y: a.y - rnd(0, 16), vx: rnd(-60, 60), vy: rnd(-70, 0), t: 0, tMax: rnd(0.6, 1.1), uk: rnd(5, 8), warna: 'rgba(140,135,165,0.6)' });
  }
  if (e.d.kabur) { for (let i = 0; i < 14; i++) partikel.push(percikan(e.x, e.y + 10, '#c9b38a', 120)); Snd.main('sakit'); return; }
  if (e.d.rusak) { // mesin ambruk: asap & percikan, bukan konfeti
    for (let i = 0; i < 24; i++) partikel.push({ x: e.x + rnd(-30, 30), y: e.y - rnd(0, 40), vx: rnd(-40, 40), vy: rnd(-90, -20), t: 0, tMax: rnd(0.8, 1.6), uk: rnd(8, 14), warna: 'rgba(90,85,80,0.55)' });
    for (let i = 0; i < 14; i++) partikel.push(percikan(e.x, e.y - 10, acak(['#ffd24a', '#ff9a3a']), 160));
    G.goyang = Math.max(G.goyang || 0, 0.5); Snd.main('dentum'); return;
  }
  const warna = ['#ff8fb8', '#fff27a', '#8fe0ff', '#b9ff8f', '#c89bff'];
  const n = e.d.bos ? 70 : 16;
  for (let i = 0; i < n; i++) {
    const s = Math.random() * TAU, v = rnd(60, e.d.bos ? 260 : 160);
    partikel.push({ x: e.x, y: e.y, vx: Math.cos(s) * v, vy: Math.sin(s) * v - 60, g: 220, t: 0, tMax: rnd(0.6, 1.1), warna: acak(warna), uk: rnd(3, 5), jenis: 'kotak', putar: rnd(0, 6) });
  }
  Snd.main('pop');
  if (!e.d.bos && (L.hatiGel || 0) < HATI_PER_GELOMBANG && Math.random() < PELUANG_HATI) {
    L.hatiGel = (L.hatiGel || 0) + 1;
    barang.push({ jenis: 'hati', x: e.x, y: e.y, t: 0 });
  }
}

// ---------------------------------------------------------------------
// Telegraf bahaya, proyektil, barang, efek
// ---------------------------------------------------------------------
// Telegraf: lingkaran (x, y, r), atau jalur lurus bila o.garis = { ax, ay, bx, by, lebar } (ombak Tirta).
function buatBahaya(x, y, r, waktu, dmg, dari, o) {
  const aksi = !o?.mandiri && dari?.aksi;
  const pangkal = dari ? { x: dari.x, y: dari.y } : { x, y };
  if (!batasTempurBebas(pangkal, { x, y })) return;
  bahaya.push({ x, y, r, t: 0, tMax: aksi ? aksi.lepasT : waktu, dmg, dari, aksi, pangkal, pengaliTim: dari?.pengaliTim, ...(o || {}) });
}
// Apakah lingkaran (x, y, r) berada di dalam telegraf z? (dipakai kerusakan, bot, Kedip)
function dalamBahaya(z, x, y, r) {
  if (!z.garis) return Math.hypot(x - z.x, y - z.y) < z.r + r * 0.5;
  const g = z.garis, dx = g.bx - g.ax, dy = g.by - g.ay, l = Math.hypot(dx, dy);
  const px = x - g.ax, py = y - g.ay, sejajar = px * dx + py * dy;
  // Badan bisa bersinggungan dengan sisi lajur. Ujung lajur tetap rata di depan penghalang.
  return l > 0 && sejajar >= 0 && sejajar < l * l && Math.abs(py * dx - px * dy) < (g.lebar / 2 + r * 0.5) * l;
}
function updateBahaya(dt) {
  for (const z of bahaya) {
    if (z.aksi) {
      z.t = Math.min(z.aksi.t, z.tMax);
      if (!z.aksi.lepas) continue;
    } else {
      z.t += dt;
      if (z.t < z.tMax) continue;
    }
    z.selesai = true;
    for (const p of tim) {
      if (p.tumbang || !dalamBahaya(z, p.x, p.y, p.r)) continue;
      if (z.garis) { // ombak: terdorong searah jalur
        const g = z.garis, d = Math.hypot(g.bx - g.ax, g.by - g.ay) || 1;
        lukaiPemain(p, z.dmg, p.x - (g.bx - g.ax) / d * 20, p.y - (g.by - g.ay) / d * 20,
          z.dorong || 90, z.pengaliTim, { pangkal: z.pangkal, dari: z.dari });
      } else {
        const horizontal = !z.batu && !z.air;
        // Pukulan dekat memakai pangkal pelaku, area lain memeriksa korban dari pusatnya.
        const nama = z.aksi?.nama;
        const pangkal = nama === 'terjang' ? z.dari : z.melee || nama === 'sengat' || nama === 'tukik' ? z.pangkal : z;
        lukaiPemain(p, z.dmg, z.melee ? pangkal.x : z.x, z.melee ? pangkal.y : z.y,
          z.dorong || 90, z.pengaliTim, { pangkal, horizontal, jenis: z.melee ? 'melee' : 'area', dari: z.dari, status: z.status });
      }
    }
    if (z.garis) continue; // percikan ombak digambar efeknya sendiri
    const n = z.batu ? 10 : 6;
    for (let i = 0; i < n; i++) partikel.push(percikan(z.x, z.y, z.batu ? '#9a8c78' : z.air ? '#8fd8ff' : '#ffb27a', z.r * 2));
    if (z.batu) { Snd.main('dentum'); G.goyang = Math.max(G.goyang, 0.15); }
  }
  bahaya = bahaya.filter(z => !z.selesai);
}

function updatePeluru(dt) {
  for (const b of peluru) {
    if (b.mati) continue;
    if (b.kePemain) { // Sinar Kasih menuju teman: terus mengarah ke teman itu (teman bisa bergerak)
      const q = b.kePemain, v = Math.hypot(b.vx, b.vy), dx = q.x - b.x, dy = q.y - b.y, d = Math.hypot(dx, dy) || 1;
      b.vx = dx / d * v; b.vy = dy / d * v; b.umur = Math.max(b.umur, d / v + 0.1);
    }
    const awal = b.pangkal || { x: b.x, y: b.y };
    b.pangkal = null;
    b.x += b.vx * dt; b.y += b.vy * dt; b.umur -= dt;
    let kena = null; // petak yang dibentur: kristal memantulkan proyektil (gua.js)
    const kontak = kontakPetak(awal, b, (x, y) => halangiTembak(x, y) && !!(kena = { x, y }));
    if (kontak !== null) {
      if (kena && petak(kena.x, kena.y) === 'c' && pantulKristal(b, awal, kontak, kena)) continue;
      const f = Math.max(0, kontak - 0.0001);
      b.x = lerp(awal.x, b.x, f); b.y = lerp(awal.y, b.y, f);
      b.mati = true;
      if (b.ledak && kontak > 0) ledakkan(b);
      continue;
    }
    if (b.umur <= 0) {
      b.mati = true;
      if (b.ledak) ledakkan(b);
      continue;
    }
    if (b.pihak === 'tim') {
      for (const e of musuh) {
        if (!e.hidup || e.muncul > 0) continue;
        if (b.kePemain) break; // Sinar Kasih sedang menuju teman: tidak mengenai musuh di jalan
        if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r && seranganBebas(b, e, true)) {
          if (b.kena && b.kena.includes(e)) continue;
          if (b.terakhir === e) continue;
          if (b.ledak) { b.mati = true; ledakkan(b); break; }
          lukaiMusuh(e, b.dmg, b.dari, b.vx * 0.12, b.vy * 0.12, { status: b.status, keterangan: b.keterangan });
          if (b.kristal && !b.kristalPecah) { b.kristalPecah = true; pecahKristal(b, e); }
          if (b.pantul > 0) {
            if (pantulkan(b, e)) break;
            // tak ada musuh lain (mis. bos sendirian): memantul dan menusuk musuh yang sama sekali lagi
            b.pantul--;
            const sasaran = e, dmg = b.dmg * 0.6, dari = b.dari, x = b.x, y = b.y;
            for (let i = 0; i < 5; i++) partikel.push(percikan(x, y, '#ffe04a', 90));
            jadwalkan(0.2, () => {
              if (!sasaran.hidup) return;
              lukaiMusuh(sasaran, dmg, dari);
              efek.push({ jenis: 'kilauSinar', x: sasaran.x, y: sasaran.y, t: 0, tMax: 0.34 });
              for (let i = 0; i < 6; i++) partikel.push(percikan(sasaran.x, sasaran.y - 6, '#fff3a0', 110));
            });
          }
          if (b.tembus) { b.tembus--; (b.kena = b.kena || []).push(e); continue; }
          b.mati = true;
          break;
        }
      }
      // Gelombang Mentari melewati teman: Restu Mentari (sekali per teman per gelombang)
      if (b.mentari) for (const q of tim) {
        if (q.tumbang || b.restu.includes(q) || Math.hypot(q.x - b.x, q.y - b.y) > q.r + b.r) continue;
        b.restu.push(q); beriRestuMentari(q);
      }
      // Tombak Pendeta Mentari melewati teman: memulihkan (sekali per teman per tombak)
      if (b.pulihLewat) for (const q of tim) {
        if (q.tumbang || b.pulihLewat.includes(q) || Math.hypot(q.x - b.x, q.y - b.y) > q.r + b.r + 4) continue;
        b.pulihLewat.push(q); pulihkanTeman(b.dari, q, ATURAN_REGULER.pendeta.pulihLewat);
        efek.push({ jenis: 'kilauSinar', x: q.x, y: q.y, pulih: true, t: 0, tMax: 0.42 });
      }
      // Sinar Kasih yang memantul ke teman: memulihkan, lalu memantul lagi bila masih bisa
      const q = b.kePemain;
      if (q && !b.mati && Math.hypot(q.x - b.x, q.y - b.y) < q.r + b.r + 4 && seranganBebas(b, q, true)) {
        b.kePemain = null;
        if (!q.tumbang) {
          pulihkanTeman(b.dari, q, SINAR_PULIH * (q === b.dari ? PULIH_DIRI : 1));
          efek.push({ jenis: 'kilauSinar', x: q.x, y: q.y, pulih: true, t: 0, tMax: 0.42 });
          for (let i = 0; i < 5; i++) partikel.push(percikan(q.x, q.y - 4, '#b9ffb0', 80));
        }
        if (!(b.pantul > 0 && pantulkan(b, q))) b.mati = true;
      }
    } else {
      for (const p of tim) {
        if (p.tumbang) continue;
        if (Math.hypot(p.x - b.x, p.y - b.y) < p.r + b.r && seranganBebas(b, p, true)) {
          const pantul = lukaiPemain(p, b.dmg, b.x - b.vx, b.y - b.vy, 60, b.pengaliTim,
            { jenis: 'proyektil', dari: b.dari, proyektil: b, status: b.status });
          b.mati = !pantul;
          break;
        }
      }
    }
  }
  peluru = peluru.filter(b => !b.mati);
}
// Sinar Terang memantul ke musuh terdekat lain.
// Sinar Kasih (b.kasih): tujuan = musuh ATAU teman yang belum penuh (termasuk Penyembuh sendiri), yang terdekat;
// hanya sasaran yang BARU SAJA terkena yang dikecualikan (yang lebih dulu boleh kena lagi).
const SINAR_PULIH = 6;
function pantulkan(b, e) {
  let f = null, bd = 170;
  if (b.kasih) {
    b.terakhir = e;
    for (const m of musuh) {
      if (!m.hidup || m.muncul > 0 || m === e) continue;
      const d = Math.hypot(m.x - b.x, m.y - b.y);
      if (d < bd && seranganBebas(e, m, true)) { bd = d; f = m; }
    }
    for (const q of tim) {
      if (q === e || q.tumbang || q.hp >= q.hpMax) continue;
      const d = Math.hypot(q.x - b.x, q.y - b.y);
      if (d < bd && seranganBebas(e, q, true)) { bd = d; f = q; }
    }
    b.kePemain = f && f.slot != null ? f : null;
  } else {
    (b.kena = b.kena || []).push(e);
    for (const m of musuh) {
      if (!m.hidup || m.muncul > 0 || b.kena.includes(m)) continue;
      const d = Math.hypot(m.x - b.x, m.y - b.y);
      if (d < bd && seranganBebas(e, m, true)) { bd = d; f = m; }
    }
  }
  if (!f) return false;
  efek.push({ jenis: 'pantulSinar', x: b.x, y: b.y, tx: f.x, ty: f.y,
    pulih: !!b.kePemain, t: 0, tMax: 0.25 });
  const v = Math.hypot(b.vx, b.vy), d = bd || 1;
  b.vx = (f.x - b.x) / d * v; b.vy = (f.y - b.y) / d * v;
  b.umur = d / v + 0.15; b.pantul--;
  return true;
}
function pecahKristal(b, e) {
  if (b.dari?.fitur?.has('rimba')) sambarElang(b.dari, e); // Pemburu Rimba (warisan.js)
  if (b.dari?.fitur?.has('bintang')) { serpihBintang(b, e); return; } // Pemanah Bintang: serpihan bintang menggantikan pecahan kristal
  const aturan = ATURAN_REGULER.kristal;
  const pusat = { x: e.x, y: e.y };
  const status = [aturan];
  efek.push({ jenis: 'pecahKristal', ...pusat, r: aturan.radius, t: 0, tMax: 0.65 });
  Snd.main('kristal');
  for (const m of musuh) {
    if (!m.hidup || m.muncul > 0 || jarak(m, pusat) > aturan.radius + m.r || !seranganBebas(pusat, m, true)) continue;
    lukaiMusuh(m, b.dmg * aturan.dmg, b.dari, null, null, { status, keterangan: 'Pecahan Kristal' });
  }
}
function ledakkan(b) {
  for (const e of musuh) {
    if (!e.hidup || e.muncul > 0) continue;
    const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy) || 1;
    if (d < b.ledak + e.r && seranganBebas(b, e, !b.langit)) {
      lukaiMusuh(e, b.dmg, b.dari, dx / d * 80, dy / d * 80, { status: b.status });
      if (b.biru && e.hidup) e.bakar = { t: 2.5, tik: 0.5, dmg: b.dmg * 0.12, dari: b.dari };
    }
  }
  efek.push({ jenis: 'ledak', x: b.x, y: b.y, r: b.ledak, t: 0, tMax: 0.3, biru: b.biru });
  if (b.jenis === 'naga') { // naga biru (Penyihir Naga): ledakan besar & jelas, pemilik 22-12-2026
    efek.push({ jenis: 'dentum', x: b.x, y: b.y, r: b.ledak, t: 0, tMax: 0.5, biru: true });
    for (let i = 0; i < 16; i++) partikel.push(percikan(b.x, b.y, acak(['#3a8aff', '#8fd0ff', '#ffffff']), 230));
    G.goyang = Math.max(G.goyang || 0, 0.22);
  }
  for (let i = 0; i < 10; i++) partikel.push(percikan(b.x, b.y, acak(b.biru ? ['#3a8aff', '#8fd0ff', '#e0f4ff'] : ['#ffb03a', '#ff6a2a', '#ffe36a']), 160));
  Snd.main('ledak');
}

function lemparPerangkap(p, target, dmg) {
  const aturan = ATURAN_REGULER.perangkap, hadap = p.hadap;
  const jarakBidik = target ? clamp(jarak(p, target), 55, aturan.jarak) : aturan.jarak;
  for (let i = 0; i < 3; i++) {
    const a = hadap + (i - 1) * 0.48 + rnd(-0.12, 0.12);
    const jarakLempar = clamp(jarakBidik + rnd(-18, 18), 42, aturan.jarak);
    jadwalkan(0.12 + i * 0.22, () => {
      if (p.tumbang || p.status?.stun > 0 || !tim.includes(p)) return;
      const asal = { x: p.x, y: p.y };
      for (let d = jarakLempar; d >= 14; d -= 8) {
        const x = asal.x + Math.cos(a) * d, y = asal.y + Math.sin(a) * d;
        if (!lokasiTanamSah(asal, { x, y })) continue;
        const tMax = 0.43 + i * 0.07;
        const lemparan = { jenis: 'lemparPerangkap', x, y, asal, dari: p, dmg: dmg * aturan.dmg, t: 0, tMax };
        efek.push(lemparan);
        jadwalkan(tMax, () => tanamPerangkap(lemparan));
        break;
      }
    });
  }
}

function tanamPerangkap(b) {
  if (!lokasiTanamSah(b.asal, b)) return;
  const aturan = ATURAN_REGULER.perangkap;
  const aktif = efek.filter(f => f.jenis === 'perangkap' && !f.rimba && f.dari.slot === b.dari.slot && f.t < f.tMax);
  if (aktif.length >= aturan.batas) aktif[0].t = aktif[0].tMax;
  efek.push({ jenis: 'perangkap', x: b.x, y: b.y, r: aturan.radius, dari: b.dari, dmg: b.dmg, t: 0, tMax: aturan.lama });
  efek.push({ jenis: 'gelombangPerangkap', x: b.x, y: b.y, r: aturan.radius, t: 0, tMax: 0.35 });
  Snd.main('ambil');
}

// Pencapit (pemilik 22-12-2026): musuh menginjak → rahang mulai menutup (f.injak), setelah `tunda` menjepit SEMUA musuh darat
// di dalam lingkaran (bukan hanya yang pertama), lalu tetap tergambar tertutup sebentar (f.tutup) sebelum hilang.
// Dipakai Hujan Perangkap dan Jebakan Rimba (warisan.js; f.rimba, angka dmg/stun sendiri).
const diAtasPerangkap = f => musuh.filter(e => e.hidup && e.muncul <= 0 && !e.d.terbang && jarak(e, f) < f.r + e.r && seranganBebas(f, e, true));
function picuPerangkap(f, dt = 0) {
  if (f.t >= f.tMax) return;
  if (!lokasiTanamSah(f, f)) { f.t = f.tMax; return; }
  const aturan = ATURAN_REGULER.perangkap;
  if (f.tutup != null) { f.tutup += dt; if (f.tutup >= aturan.tutup) f.t = f.tMax; return; }
  if (f.injak == null) {
    if (!diAtasPerangkap(f).length) return;
    f.injak = 0; f.tMax = Math.max(f.tMax, f.t + aturan.tunda + aturan.tutup + 0.1); // umur habis tidak membatalkan jepitan
    Snd.main('ambil');
    return;
  }
  f.injak += dt;
  if (f.injak < aturan.tunda) return;
  f.tutup = 0;
  for (const e of diAtasPerangkap(f)) {
    lukaiMusuh(e, f.dmg, f.dari, null, null, { status: [{ jenis: 'stun', durasi: f.stun || aturan.stun }], keterangan: f.keterangan || 'Hujan Perangkap' });
  }
  efek.push({ jenis: 'gelombangPerangkap', x: f.x, y: f.y, r: f.r * 1.5, picu: true, t: 0, tMax: 0.45 });
  for (let i = 0; i < 12; i++) partikel.push(percikan(f.x, f.y, acak(['#ffc35a', '#fff3bf', '#c9c3b8']), 110));
  G.goyang = Math.max(G.goyang || 0, 0.08);
  Snd.main('panah');
}

function updatePerangkap(dt) {
  for (const f of efek) if (f.jenis === 'perangkap' && f.t + dt < f.tMax) picuPerangkap(f, dt);
}

function updateBarang(dt) {
  for (const h of barang) {
    h.t += dt;
    if (h.t > 14) { h.habis = true; continue; }
    for (const p of tim) {
      if (p.tumbang || p.hp >= p.hpMax || jarak(p, h) > p.r + 12) continue;
      const n = Math.min(25, p.hpMax - p.hp);
      p.hp += n; h.habis = true;
      tambahTeks(p.x, p.y - 22, '+' + Math.max(1, Math.round(n)), '#2fae55');
      Snd.main('ambil');
      break;
    }
  }
  barang = barang.filter(h => !h.habis);
}

function percikan(x, y, warna, v) {
  const s = Math.random() * TAU, k = rnd(0.3, 1) * v;
  return { x, y, vx: Math.cos(s) * k, vy: Math.sin(s) * k, t: 0, tMax: rnd(0.3, 0.6), warna, uk: rnd(2, 4), jenis: 'bulat' };
}
// perisai: true = tampilkan ikon perisai di samping angka (kerusakan dikurangi pertahanan aktif); isi '' = ikon saja.
function tambahTeks(x, y, isi, warna, perisai) { teksApung.push({ x, y, isi, warna, t: 0, perisai: !!perisai }); }
const WARNA_TERTAHAN = '#a9c4e8'; // angka kerusakan yang dikurangi perisai: biru-kelabu, bukan merah

function updateEfek(dt) {
  for (const q of partikel) {
    q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt;
    if (q.g) q.vy += q.g * dt;
    q.vx *= Math.pow(0.2, dt); if (!q.g) q.vy *= Math.pow(0.2, dt);
  }
  partikel = partikel.filter(q => q.t < q.tMax);
  for (const f of efek) f.t += dt;
  efek = efek.filter(f => f.t < f.tMax);
  for (const t of teksApung) { t.t += dt; t.y -= 28 * dt; }
  teksApung = teksApung.filter(t => t.t < 0.8);
}

// Badan tidak saling tumpuk (dorong lembut, tetap menghormati dinding).
// Antar-manusia lunak: dorongan dibatasi DORONG_SESAMA px/dtk (di bawah kecepatan jalan), jadi yang berjalan tetap
// maju sambil menggeser temannya ke samping (saling menyelinap), dan yang diam bertumpuk memisah perlahan.
const DORONG_SESAMA = 30;
const pemainManusia = x => x.slot != null && !x.bot;
function pisahkanBadan(dt = 1 / 60) {
  const badan = [];
  for (const p of tim) if (!p.tumbang) badan.push(p);
  for (const e of musuh) if (e.hidup && e.muncul <= 0) badan.push(e);
  for (let i = 0; i < badan.length; i++) for (let j = i + 1; j < badan.length; j++) {
    const a = badan[i], b = badan[j];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
    if (d >= min || d === 0) continue;
    const sesama = pemainManusia(a) && pemainManusia(b);
    const dorong = sesama ? Math.min((min - d) * 0.5, DORONG_SESAMA * dt) : (min - d) * 0.5, ux = dx / d, uy = dy / d;
    // Bot selalu mengalah pada pemain manusia: manusia tidak pernah tertahan/terbelokkan oleh bot rekan.
    // Bila bot terjepit dinding, badan dibiarkan bertumpuk sementara (manusia tetap lewat).
    const ka = a.d.bos || a.d.tetap || a.dummyPasif || (pemainManusia(a) && b.bot),
      kb = b.d.bos || b.d.tetap || b.dummyPasif || (pemainManusia(b) && a.bot);
    if (ka && kb) continue;
    const ba = ka ? 0 : kb ? 1 : 0.5;
    const bb = kb ? 0 : ka ? 1 : 0.5;
    gerakkan(a, -ux * dorong * ba * 2, -uy * dorong * ba * 2);
    gerakkan(b, ux * dorong * bb * 2, uy * dorong * bb * 2);
  }
}

// Penyihir defensif: Selubung Bintang (Lv1, fitur 'selubung') atau Gelembung Mana (Lv2, 'gelembung') memakai
// keadaan yang sama (p.gelembung = siap, p.gelembungT = sisa jeda); jedanya mengikuti tingkat tertinggi.
function punyaGelembung(p) { return p.fitur.has('gelembung') || p.fitur.has('selubung'); }
function jedaGelembung(p) { return p.fitur.has('gelembung') ? ATURAN_REGULER.gelembung.jeda : ATURAN_REGULER.selubung.jeda; }
