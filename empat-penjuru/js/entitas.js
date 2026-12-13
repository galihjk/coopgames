'use strict';
// =====================================================================
// entitas.js — pemain, musuh, proyektil, telegraf bahaya, efek, barang.
// =====================================================================

const WAKTU_BANGKIT = 2.5;  // dtk berdiri di dekat teman yang tumbang
const JARAK_BANGKIT = 24;   // celah antar-badan agar dihitung "di dekat"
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
    vx: 0, vy: 0, hitung: 0, gelembung: false, gelembungT: 0, anginT: 0, anginCd: 0, perisai: 0, perisaiT: 0,
    stat: { dmg: 0, bangkit: 0, tumbang: 0, pulih: 0, skill: 0 },
  };
  pasangKuat(p, upgrade);
  return p;
}

// Serangan otomatis: musuh terdekat yang ada DI DEPAN pemain (dalam kerucut
// arah hadap) dan dalam jangkauan. Musuh yang menempel badan selalu dihitung.
function cariTarget(p) {
  const s = p.sr;
  let terbaik = null, bd = 1e9;
  for (const e of musuh) {
    if (!e.hidup || e.muncul > 0) continue;
    const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
    if (d > s.jarak + e.r) continue;
    if (d > e.r + p.r + 6 && Math.abs(sudutBeda(p.hadap, Math.atan2(dy, dx))) > s.kerucut) continue;
    if (!pandangBebas(p, e)) continue;
    if (d < bd) { bd = d; terbaik = e; }
  }
  return terbaik;
}

function updatePemain(p, dt) {
  p.kebal -= dt; p.kilat -= dt; p.ayun -= dt; p.cd -= dt; p.skillCd -= dt; p.tolakT -= dt;
  p.anginT -= dt; p.anginCd -= dt; p.perisaiT -= dt;
  if (p.perisaiT <= 0) p.perisai = 0;
  const v = IN[p.slot];
  if (p.tumbang) { v.skill = false; return; }
  // Gelembung Mana: terisi lagi tiap 8 dtk
  if (p.fitur.has('gelembung') && !p.gelembung) { p.gelembungT -= dt; if (p.gelembungT <= 0) p.gelembung = true; }
  // ketuk 2× = skill (boleh sambil berjalan)
  if (v.skill) {
    v.skill = false;
    if (p.skillCd <= 0) {
      SKILL[p.sk.jenis](p, p.sk, p.kuat.skill);
      p.skillCd = p.sk.jeda / p.kuat.skill;
      p.stat.skill++;
    } else if (p.tolakT <= 0) {
      p.tolakT = 0.6;
      tambahTeks(p.x, p.y - 30, 'skill ' + Math.ceil(p.skillCd) + ' dtk', '#ddd');
    }
  }
  gerakkan(p, p.vx * dt, p.vy * dt);
  const redam = Math.pow(0.002, dt);
  p.vx *= redam; p.vy *= redam;

  const m = Math.hypot(v.mx, v.my);
  if (m > 0.01) {
    // seret = jalan; arah hadap langsung mengikuti arah seretan
    p.bergerak = true;
    p.hadap = Math.atan2(v.my, v.mx);
    const cepat = p.cepat * (p.anginT > 0 ? 1.45 : 1);
    gerakkan(p, v.mx * cepat * dt, v.my * cepat * dt);
    if (p.anginT > 0 && Math.random() < dt * 14) partikel.push({ ...percikan(p.x, p.y + 6, acak(['#7fc95a', '#b9e27a']), 40), jenis: 'kotak', putar: rnd(0, 6) });
    p.jalanT += dt * m * 9;
    p.target = null;
  } else {
    // diam = menyerang otomatis
    p.bergerak = false;
    const t = cariTarget(p);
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
  if (ps && !(ps.saatDiam && p.bergerak)) PASIF[ps.jenis](p, dt, ps);
}

// Jenis serangan pemain. (p = pemain, t = sasaran, s = data serang peran)
// p.hitung = nomor serangan (untuk upgrade "tiap serangan ke-3").
const SERANG = {
  tebas(p, t, s) {
    tebasArah(p, p.hadap, s);
    // Tebasan Beruntun: tiap tebasan ke-3 juga ke belakang
    if (p.fitur.has('tebasBelakang') && p.hitung % 3 === 0) tebasArah(p, p.hadap + Math.PI, s);
    Snd.main('tebas');
  },
  panah(p, t, s) {
    // Tembakan Ganda: 2 panah, masing-masing 65% (keduanya biasanya kena sasaran yang sama)
    if (p.fitur.has('ganda')) { const s2 = { ...s, dmg: s.dmg * 0.65 }; tembak(p, t, s2, { jenis: 'panah', r: 4 }, -0.07); tembak(p, t, s2, { jenis: 'panah', r: 4 }, 0.07); }
    else tembak(p, t, s, { jenis: 'panah', r: 4 });
    Snd.main('panah');
  },
  bolaApi(p, t, s) {
    // Api Beruntun: tiap serangan ke-3 = 3 bola api lebih kecil menyebar
    if (p.fitur.has('apiBeruntun') && p.hitung % 3 === 0) {
      for (const da of [-0.3, 0, 0.3]) tembak(p, t, { ...s, dmg: s.dmg * 0.6 }, { jenis: 'api', r: 6, ledak: s.ledak * 0.65 }, da);
    } else tembak(p, t, s, { jenis: 'api', r: 7, ledak: s.ledak });
    Snd.main('api');
  },
  sinar(p, t, s) {
    // Sinar Terang: 1 pantulan ke musuh lain. Sinar Kasih: +1 pantulan, boleh ke teman (memulihkan).
    const kasih = p.fitur.has('sinarKasih');
    tembak(p, t, s, { jenis: 'sinar', r: 5, pantul: (p.fitur.has('sinarPantul') ? 1 : 0) + (kasih ? 1 : 0), kasih });
    Snd.main('sinar');
  },
};
function tebasArah(p, a, s) {
  for (const e of musuh) {
    if (!e.hidup || e.muncul > 0) continue;
    const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
    if (d > s.jarak + e.r) continue;
    if (d > e.r + p.r && Math.abs(sudutBeda(a, Math.atan2(dy, dx))) > s.busur / 2) continue;
    lukaiMusuh(e, s.dmg * p.kuat.dmg, p, dx / d * s.dorong, dy / d * s.dorong);
  }
  efek.push({ jenis: 'tebas', x: p.x, y: p.y, a, r: s.jarak, busur: s.busur, t: 0, tMax: 0.2, kilau: p.lv.ofensif >= 1 });
}
function tembak(p, t, s, o, geserSudut) {
  const a = p.hadap + (geserSudut || 0), c = Math.cos(a), sn = Math.sin(a);
  peluru.push({
    pihak: 'tim', dari: p, x: p.x + c * (p.r + 4), y: p.y + sn * (p.r + 4),
    vx: c * s.laju, vy: sn * s.laju, dmg: s.dmg * p.kuat.dmg, umur: (s.jarak + 60) / s.laju,
    tembus: s.tembus || 0, ...o,
  });
}

// Bagian pemulihan Penyembuh untuk dirinya sendiri (aura & Berkah).
const PULIH_DIRI = 0.35;

// Kemampuan pasif.
const PASIF = {
  auraPulih(p, dt, s) {
    p.pasifT -= dt;
    if (p.pasifT > 0) return;
    p.pasifT = s.jeda;
    let ada = false;
    for (const q of tim) {
      if (q.tumbang || jarak(p, q) > s.jarak || q.hp >= q.hpMax) continue;
      // diri sendiri hanya sepertiga: Penyembuh kuat karena menolong teman, bukan karena tak bisa tumbang
      const n = Math.min(q === p ? s.pulih * PULIH_DIRI : s.pulih, q.hpMax - q.hp);
      q.hp += n; p.stat.pulih += n; ada = true;
      tambahTeks(q.x, q.y - 22, '+' + Math.round(n), '#2fae55');
    }
    efek.push({ jenis: 'aura', ikut: p, r: s.jarak, t: 0, tMax: 0.6 });
    if (ada) Snd.main('pulih');
  },
};

// Teks saat skill dipakai: nama upgrade skill tertinggi (mis. "Pusaran Penarik!"), supaya upgrade terasa.
function namaSkill(p) {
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
        if (d > r * (tarik && dorong < 0 ? 1.6 : 1) + e.r) continue;
        lukaiMusuh(e, s.dmg * p.kuat.dmg * k * kali, p, dx / d * dorong, dy / d * dorong);
      }
      efek.push({ jenis: 'putar', ikut: p, r, t: 0, tMax: 0.35, biru, tarik: tarik && dorong < 0 });
    };
    sekali(1, tarik ? -s.dorong * 1.3 : s.dorong);
    if (tarik) jadwalkan(0.4, () => { if (!p.tumbang) { sekali(1, s.dorong); Snd.main('putar'); } });
    for (const e of musuh) if (e.hidup && jarak(e, p) < 220) { e.target = p; e.pancingT = s.pancing; }
    tambahTeks(p.x, p.y - 34, namaSkill(p), '#fff3a0');
    Snd.main('putar');
  },
  // Pemanah: kipas panah ke arah hadap (atau ke sasaran di depan).
  hujanPanah(p, s, k) {
    const t = cariTarget(p);
    if (t) p.hadap = Math.atan2(t.y - p.y, t.x - p.x);
    const n = Math.round(s.n * k), emas = p.lv.skill >= 1, pantul = p.fitur.has('pantul') ? 1 : 0;
    for (let i = 0; i < n; i++) {
      const a = p.hadap + (i / (n - 1) - 0.5) * s.sebar;
      peluru.push({ pihak: 'tim', dari: p, jenis: 'panah', r: 4, x: p.x, y: p.y, vx: Math.cos(a) * s.laju, vy: Math.sin(a) * s.laju,
        dmg: s.dmg * p.kuat.dmg, umur: s.jarak / s.laju, tembus: 2, emas, pantul });
    }
    tambahTeks(p.x, p.y - 34, namaSkill(p), '#fff3a0');
    Snd.main('hujan');
  },
  // Penyihir: meteor jatuh di musuh terdekat di depan (atau di depan pemain).
  meteor(p, s, k) {
    let t = null, bd = 1e9;
    for (const e of musuh) {
      if (!e.hidup || e.muncul > 0) continue;
      const d = jarak(p, e);
      if (d > s.jarak + e.r || Math.abs(sudutBeda(p.hadap, Math.atan2(e.y - p.y, e.x - p.x))) > 1.2) continue;
      if (d < bd) { bd = d; t = e; }
    }
    const x = t ? t.x : p.x + Math.cos(p.hadap) * 110, y = t ? t.y : p.y + Math.sin(p.hadap) * 110;
    const r = s.r * Math.sqrt(k), dmg = s.dmg * p.kuat.dmg * k;
    efek.push({ jenis: 'meteor', x, y, r, t: 0, tMax: s.tunda, besar: p.lv.skill >= 1 });
    jadwalkan(s.tunda, () => {
      ledakkan({ x, y, ledak: r, dmg, dari: p });
      efek.push({ jenis: 'dentum', x, y, r, t: 0, tMax: 0.5 });
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * TAU, v = rnd(80, 220);
        partikel.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 90, g: 320, t: 0, tMax: rnd(0.4, 0.8),
          warna: acak(['#ff7a2a', '#ffcf3a', '#7a5a3a', '#fff3a0']), uk: rnd(3, 6), jenis: 'kotak', putar: rnd(0, 6) });
      }
      G.goyang = Math.max(G.goyang, p.lv.skill >= 1 ? 0.4 : 0.3);
      Snd.main('dentum');
      // Kawah Api: lantai api 2 dtk yang terus melukai musuh di atasnya
      if (p.fitur.has('kawah')) {
        const rk = r * 0.75;
        efek.push({ jenis: 'kawah', x, y, r: rk, t: 0, tMax: 2.4 });
        for (let i = 1; i <= 6; i++) jadwalkan(i * 0.4, () => {
          for (const e of musuh) if (e.hidup && e.muncul <= 0 && Math.hypot(e.x - x, e.y - y) < rk + e.r) lukaiMusuh(e, dmg * 0.15, p);
        });
      }
    });
    tambahTeks(p.x, p.y - 34, namaSkill(p), '#fff3a0');
    Snd.main('meteor');
  },
  // Penyembuh: pulihkan semua teman di sekitar, yang tumbang langsung bangkit.
  berkah(p, s, k) {
    const r = s.jarak * Math.sqrt(k);
    for (const q of tim) {
      if (jarak(p, q) > r) continue;
      if (q.tumbang) {
        q.tumbang = false; q.hp = Math.round(q.hpMax * 0.5); q.kebal = 1.5; q.bangkit = 0;
        if (q !== p) p.stat.bangkit++;
        tambahTeks(q.x, q.y - 26, 'Bangkit!', '#ffe04a');
      } else {
        const n = Math.min(s.pulih * k * (q === p ? PULIH_DIRI : 1), q.hpMax - q.hp);
        if (n > 0) { q.hp += n; p.stat.pulih += n; tambahTeks(q.x, q.y - 22, '+' + Math.round(n), '#2fae55'); }
      }
      // Berkah Perisai: perisai sementara yang menyerap kerusakan
      if (p.fitur.has('berkahPerisai')) { q.perisai = Math.round(30 * k * (q === p ? 0.5 : 1)); q.perisaiT = 5; }
      for (let i = 0; i < 8; i++) partikel.push(percikan(q.x, q.y, '#b9ffb0', 90));
      // Berkah Melimpah: kelopak bunga melayang turun pelan di atas tiap yang diberkahi
      if (p.lv.skill >= 1) for (let i = 0; i < 9; i++) {
        const sd = Math.random() * TAU, v = rnd(20, 60);
        partikel.push({ x: q.x + rnd(-10, 10), y: q.y - rnd(18, 32), vx: Math.cos(sd) * v, vy: -rnd(10, 40), g: 30,
          t: 0, tMax: rnd(1.2, 1.7), warna: acak(['#ff9cc4', '#ff7fb0', '#ffc2db']), uk: rnd(4.5, 6.5), jenis: 'kelopak', putar: rnd(0, 6) });
      }
    }
    efek.push({ jenis: 'berkah', ikut: p, r, t: 0, tMax: 0.6 });
    Snd.main('bangkit');
  },
};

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

function lukaiPemain(p, dmg, dariX, dariY, dorong) {
  if (p.tumbang || p.kebal > 0) return;
  // Gelembung Mana menyerap satu pukulan utuh
  if (p.gelembung) {
    p.gelembung = false; p.gelembungT = 8; p.kebal = 0.35;
    tambahTeks(p.x, p.y - 22, '', WARNA_TERTAHAN, true);
    for (let i = 0; i < 10; i++) partikel.push(percikan(p.x, p.y - 4, '#bfe6ff', 110));
    Snd.main('pop');
    return;
  }
  dmg = dmg * KES().dmg * (1 - p.tahan);
  // tertahan = dikurangi pertahanan yang aktif saat itu (bukan potongan tetap `tahan`) → ikon perisai di angka
  let tertahan = false;
  // Perisai Tangkis: saat diam, pukulan dari arah depan berkurang setengah
  if (p.fitur.has('tangkis') && !p.bergerak) {
    const dx = dariX - p.x, dy = dariY - p.y;
    if (Math.hypot(dx, dy) > 6 && Math.abs(sudutBeda(p.hadap, Math.atan2(dy, dx))) < 1.2) {
      dmg *= 0.5; tertahan = true;
      efek.push({ jenis: 'tangkis', ikut: p, a: p.hadap, t: 0, tMax: 0.25 });
    }
  }
  // Aura Teduh: TEMAN di dalam aura Penyembuh yang sedang diam menerima kerusakan lebih kecil (bukan Penyembuh sendiri)
  if (tim.some(q => q !== p && q.fitur.has('auraTeduh') && !q.tumbang && !q.bergerak && jarak(q, p) <= q.ps.jarak)) { dmg *= 0.75; tertahan = true; }
  dmg = Math.max(1, Math.round(dmg));
  if (p.perisai > 0) {
    const serap = Math.min(p.perisai, dmg);
    p.perisai -= serap; dmg -= serap; tertahan = true;
    if (dmg <= 0) { p.kebal = 0.35; tambahTeks(p.x, p.y - 22, '', WARNA_TERTAHAN, true); return; }
  }
  p.hp -= dmg; p.kilat = 0.15; p.kebal = 0.35;
  // Langkah Angin: kebal sebentar + lari lebih cepat (ada jeda agar tidak terus-menerus)
  if (p.fitur.has('langkahAngin') && p.anginCd <= 0 && p.hp > 0) { p.kebal = 1; p.anginT = 1.5; p.anginCd = 4; }
  tambahTeks(p.x, p.y - 22, '-' + dmg, tertahan ? WARNA_TERTAHAN : '#ff4a4a', tertahan);
  if (dorong) {
    const dx = p.x - dariX, dy = p.y - dariY, d = Math.hypot(dx, dy) || 1;
    p.vx += dx / d * dorong; p.vy += dy / d * dorong;
  }
  Snd.main('sakit');
  if (p.hp <= 0) {
    p.hp = 0; p.tumbang = true; p.bangkit = 0; p.stat.tumbang++;
    p.vx = p.vy = 0;
    Snd.main('tumbang');
  }
}

// Bangkitkan teman: cukup berdiri di dekatnya (Penyembuh lebih cepat).
function updateBangkit(dt) {
  for (const p of tim) {
    if (!p.tumbang) continue;
    let laju = 0, penolong = null;
    for (const q of tim) {
      if (q.tumbang || q === p) continue;
      if (jarak(p, q) < p.r + q.r + JARAK_BANGKIT) {
        const l = q.d.bangkit || 1;
        if (l > laju) { laju = l; penolong = q; }
      }
    }
    if (laju) p.bangkit += dt * laju / (WAKTU_BANGKIT * KES().bangkit);
    else p.bangkit = Math.max(0, p.bangkit - dt * 0.4);
    if (p.bangkit >= 1) {
      p.tumbang = false; p.hp = Math.round(p.hpMax * 0.5); p.kebal = 1.5; p.bangkit = 0;
      penolong.stat.bangkit++;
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
    hadap: Math.PI / 2, cd: rnd(0.6, 1.4), aksi: null, target: null, cariT: 0,
    vx: 0, vy: 0, kilat: 0, animT: Math.random() * 10, lompatT: Math.random(),
  };
}

// Sasaran: pemain hidup dengan jarak terkecil dibagi "ancaman" perannya.
function pilihSasaran(e) {
  let terbaik = null, bs = 1e9;
  for (const p of tim) {
    if (p.tumbang) continue;
    const s = jarak(e, p) / (p.d.ancaman || 1);
    if (s < bs) { bs = s; terbaik = p; }
  }
  return terbaik;
}

function updateMusuh(e, dt) {
  e.animT += dt; e.kilat -= dt;
  if (e.muncul > 0) { e.muncul -= dt; return; }
  if (!e.d.bos && !e.d.tetap) gerakkan(e, e.vx * dt, e.vy * dt);
  const redam = Math.pow(0.004, dt);
  e.vx *= redam; e.vy *= redam;
  if (e.d.tiap) TIAP[e.d.tiap](e, dt);
  e.cd -= dt;

  if (e.aksi) {
    const a = e.aksi, sd = SERANGAN_M[a.nama], siap = siapM(sd);
    a.t += dt;
    if (sd.tiap) sd.tiap(e, a, dt, siap);
    if (!a.lepas && a.t >= siap) { a.lepas = true; if (sd.lepas) sd.lepas(e, a); }
    if (a.t >= siap + sd.pulih) { e.aksi = null; e.cd = sd.jeda * rnd(0.85, 1.2); }
    return;
  }
  e.cariT -= dt;
  e.pancingT = (e.pancingT || 0) - dt;
  const terpancing = e.pancingT > 0 && e.target && !e.target.tumbang;
  if (!terpancing && (e.cariT <= 0 || !e.target || e.target.tumbang)) { e.target = pilihSasaran(e); e.cariT = 0.6; }
  const t = e.target;
  if (!t) return;
  const dx = t.x - e.x, dy = t.y - e.y, d = Math.hypot(dx, dy) || 1;
  e.hadap = Math.atan2(dy, dx);
  if (e.cd <= 0) {
    for (const n of e.d.serang) {
      const sd = SERANGAN_M[n];
      if (d <= sd.jarak + t.r && (!sd.boleh || sd.boleh(e, t, d)) && (sd.jarak < 100 || pandangBebas(e, t))) {
        e.aksi = { nama: n, t: 0, lepas: false, a: e.hadap, sasaran: t };
        if (sd.mulai) sd.mulai(e, e.aksi);
        return;
      }
    }
  }
  GERAK[e.d.gerak](e, t, dx / d, dy / d, d, dt);
}

function lukaiMusuh(e, dmg, dari, dvx, dvy) {
  if (!e.hidup) return;
  e.hp -= dmg; e.kilat = 0.1;
  if (dari) dari.stat.dmg += Math.min(dmg, e.hp + dmg);
  if (!e.d.bos && !e.d.tetap && dvx != null) { e.vx += dvx; e.vy += dvy; }
  tambahTeks(e.x + rnd(-6, 6), e.y - e.r - 8, '' + Math.round(dmg), dmg >= 20 ? '#ffe04a' : '#fff');
  Snd.main('kena');
  if (e.hp <= 0) kalahkanMusuh(e);
}

// Monster kalah jadi konfeti, bukan mati.
function kalahkanMusuh(e) {
  e.hidup = false;
  bahaya = bahaya.filter(z => z.dari !== e); // ancang-ancangnya batal
  // bos: gerak lambat, lalu tetap berdiri sebagai boneka (dimurnikan / pusing) untuk adegan setelah bos.
  // Penjahat (Raja Goblin) tidak jadi konfeti; ia kabur lewat aksi 'kabur' di naskah (sinema.js).
  if (e.d.bos) bosDikalahkan(e);
  if (e.d.kabur) { for (let i = 0; i < 14; i++) partikel.push(percikan(e.x, e.y + 10, '#c9b38a', 120)); Snd.main('sakit'); return; }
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
function buatBahaya(x, y, r, waktu, dmg, dari, o) {
  bahaya.push({ x, y, r, t: 0, tMax: waktu, dmg, dari, ...(o || {}) });
}
function updateBahaya(dt) {
  for (const z of bahaya) {
    z.t += dt;
    if (z.t < z.tMax) continue;
    z.selesai = true;
    for (const p of tim) if (!p.tumbang && Math.hypot(p.x - z.x, p.y - z.y) < z.r + p.r * 0.5) lukaiPemain(p, z.dmg, z.x, z.y, z.dorong || 90);
    const n = z.batu ? 10 : 6;
    for (let i = 0; i < n; i++) partikel.push(percikan(z.x, z.y, z.batu ? '#9a8c78' : '#ffb27a', z.r * 2));
    if (z.batu) { Snd.main('dentum'); G.goyang = Math.max(G.goyang, 0.15); }
  }
  bahaya = bahaya.filter(z => !z.selesai);
}

function updatePeluru(dt) {
  for (const b of peluru) {
    if (b.kePemain) { // Sinar Kasih menuju teman: terus mengarah ke teman itu (teman bisa bergerak)
      const q = b.kePemain, v = Math.hypot(b.vx, b.vy), dx = q.x - b.x, dy = q.y - b.y, d = Math.hypot(dx, dy) || 1;
      b.vx = dx / d * v; b.vy = dy / d * v; b.umur = Math.max(b.umur, d / v + 0.1);
    }
    b.x += b.vx * dt; b.y += b.vy * dt; b.umur -= dt;
    if (b.umur <= 0) { b.mati = true; if (b.ledak) ledakkan(b); continue; }
    if (halangiTembak(Math.floor(b.x / T), Math.floor(b.y / T))) { b.mati = true; if (b.ledak) ledakkan(b); continue; }
    if (b.pihak === 'tim') {
      for (const e of musuh) {
        if (!e.hidup || e.muncul > 0) continue;
        if (b.kePemain) break; // Sinar Kasih sedang menuju teman: tidak mengenai musuh di jalan
        if (Math.hypot(e.x - b.x, e.y - b.y) < e.r + b.r) {
          if (b.kena && b.kena.includes(e)) continue;
          if (b.terakhir === e) continue;
          if (b.ledak) { b.mati = true; ledakkan(b); break; }
          lukaiMusuh(e, b.dmg, b.dari, b.vx * 0.12, b.vy * 0.12);
          if (b.pantul > 0) {
            if (pantulkan(b, e)) break;
            // tak ada musuh lain (mis. bos sendirian): memantul dan menusuk musuh yang sama sekali lagi
            b.pantul--;
            const sasaran = e, dmg = b.dmg * 0.6, dari = b.dari, x = b.x, y = b.y;
            for (let i = 0; i < 5; i++) partikel.push(percikan(x, y, '#ffe04a', 90));
            jadwalkan(0.2, () => {
              if (!sasaran.hidup) return;
              lukaiMusuh(sasaran, dmg, dari);
              for (let i = 0; i < 6; i++) partikel.push(percikan(sasaran.x, sasaran.y - 6, '#fff3a0', 110));
            });
          }
          if (b.tembus) { b.tembus--; (b.kena = b.kena || []).push(e); continue; }
          b.mati = true;
          break;
        }
      }
      // Sinar Kasih yang memantul ke teman: memulihkan, lalu memantul lagi bila masih bisa
      const q = b.kePemain;
      if (q && !b.mati && Math.hypot(q.x - b.x, q.y - b.y) < q.r + b.r + 4) {
        b.kePemain = null;
        if (!q.tumbang) {
          const n = Math.min(SINAR_PULIH * (q === b.dari ? PULIH_DIRI : 1), q.hpMax - q.hp);
          if (n > 0) { q.hp += n; b.dari.stat.pulih += n; tambahTeks(q.x, q.y - 22, '+' + Math.round(n), '#2fae55'); }
          for (let i = 0; i < 5; i++) partikel.push(percikan(q.x, q.y - 4, '#b9ffb0', 80));
        }
        if (!(b.pantul > 0 && pantulkan(b, q))) b.mati = true;
      }
    } else {
      for (const p of tim) {
        if (p.tumbang) continue;
        if (Math.hypot(p.x - b.x, p.y - b.y) < p.r + b.r) { b.mati = true; lukaiPemain(p, b.dmg, b.x - b.vx, b.y - b.vy, 60); break; }
      }
    }
  }
  peluru = peluru.filter(b => !b.mati);
}
// Proyektil memantul ke musuh terdekat lain (Panah Pantul, Sinar Terang).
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
      if (d < bd) { bd = d; f = m; }
    }
    for (const q of tim) {
      if (q === e || q.tumbang || q.hp >= q.hpMax) continue;
      const d = Math.hypot(q.x - b.x, q.y - b.y);
      if (d < bd) { bd = d; f = q; }
    }
    b.kePemain = f && f.slot != null ? f : null;
  } else {
    (b.kena = b.kena || []).push(e);
    for (const m of musuh) {
      if (!m.hidup || m.muncul > 0 || b.kena.includes(m)) continue;
      const d = Math.hypot(m.x - b.x, m.y - b.y);
      if (d < bd) { bd = d; f = m; }
    }
  }
  if (!f) return false;
  const v = Math.hypot(b.vx, b.vy), d = bd || 1;
  b.vx = (f.x - b.x) / d * v; b.vy = (f.y - b.y) / d * v;
  b.umur = d / v + 0.15; b.pantul--;
  return true;
}
function ledakkan(b) {
  for (const e of musuh) {
    if (!e.hidup || e.muncul > 0) continue;
    const dx = e.x - b.x, dy = e.y - b.y, d = Math.hypot(dx, dy) || 1;
    if (d < b.ledak + e.r) lukaiMusuh(e, b.dmg, b.dari, dx / d * 80, dy / d * 80);
  }
  efek.push({ jenis: 'ledak', x: b.x, y: b.y, r: b.ledak, t: 0, tMax: 0.3 });
  for (let i = 0; i < 10; i++) partikel.push(percikan(b.x, b.y, acak(['#ffb03a', '#ff6a2a', '#ffe36a']), 160));
  Snd.main('ledak');
}

function updateBarang(dt) {
  for (const h of barang) {
    h.t += dt;
    if (h.t > 14) { h.habis = true; continue; }
    for (const p of tim) {
      if (p.tumbang || p.hp >= p.hpMax || jarak(p, h) > p.r + 12) continue;
      const n = Math.min(25, p.hpMax - p.hp);
      p.hp += n; h.habis = true;
      tambahTeks(p.x, p.y - 22, '+' + n, '#2fae55');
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
function pisahkanBadan() {
  const badan = [];
  for (const p of tim) if (!p.tumbang) badan.push(p);
  for (const e of musuh) if (e.hidup && e.muncul <= 0) badan.push(e);
  for (let i = 0; i < badan.length; i++) for (let j = i + 1; j < badan.length; j++) {
    const a = badan[i], b = badan[j];
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
    if (d >= min || d === 0) continue;
    const dorong = (min - d) * 0.5, ux = dx / d, uy = dy / d;
    const ka = a.d.bos || a.d.tetap, kb = b.d.bos || b.d.tetap; // kokoh: tidak bergeser
    if (ka && kb) continue;
    const ba = ka ? 0 : kb ? 1 : 0.5;
    const bb = kb ? 0 : ka ? 1 : 0.5;
    gerakkan(a, -ux * dorong * ba * 2, -uy * dorong * ba * 2);
    gerakkan(b, ux * dorong * bb * 2, uy * dorong * bb * 2);
  }
}
