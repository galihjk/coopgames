'use strict';
// =====================================================================
// data-musuh.js — jenis musuh, cara bergeraknya, dan serangannya.
//
// Musuh baru: tambah entri di MUSUH + gambar di GAMBAR_MUSUH (gambar.js).
//   gerak   : kunci GERAK (cara mendekati sasaran)
//   serang  : daftar kunci SERANGAN_M. Bos memilih berdasarkan jarak dan riwayat jurus.
//   dekat   : jarak berhenti mendekat (gerak 'jalan')
//   tiap    : (opsional) fungsi per frame, mis. bos memanggil anak buah
//   bos     : true = bar nyawa besar, tak terdorong, tak ikut pengali jumlah
//   terbang : true = bisa melintas di atas air
//   renang  : true = melintasi air & pasir pasang (kepiting); digambar setengah terendam di air
//   kebal   : (keadaan) e.kebal = true → tak bisa dilukai (Tirta di dalam cangkang)
//
// Serangan musuh memiliki ancang-ancang. Serangan area memakai telegraf merah
// (buatBahaya) yang mengisi penuh sebelum melukai.
//   siap  : lama ancang-ancang (musuh diam di tempat)
//   pulih : jeda diam setelah serangan
//   jeda  : waktu tunggu sebelum boleh menyerang lagi
//   mulai(e, a) : dipanggil saat ancang-ancang dimulai
//   lepas(e, a) : dipanggil saat ancang-ancang selesai
//   tiap(e, a, dt, siap) : (opsional) tiap frame selama serangan berlangsung
// Lama ancang-ancang selalu dibaca lewat siapM(sd) agar ikut tingkat kesulitan.
// =====================================================================

const JEDA_ULANG_SERANG_BOS = 1.2; // detik tambahan untuk mendekat sebelum mengulang serangan jauh

const MUSUH = {
  lendir: { nama: 'Lendir', hp: 28, cepat: 48, r: 13, gerak: 'lompat', serang: ['loncat'], warna: '#7ed957' },
  goblin: { nama: 'Goblin', hp: 42, cepat: 60, r: 13, gerak: 'jalan', dekat: 26, serang: ['ayun'] },
  jamur:  { nama: 'Jamur Sembur', hp: 34, cepat: 30, r: 14, gerak: 'jaga', jarakJaga: 170, serang: ['sembur'] },
  golem:  { nama: 'Golem Lumut', gelar: 'Penjaga Rimba Purba · dirasuki Kabut', hp: 1000, cepat: 34, r: 34, bos: true, gerak: 'jalan', dekat: 50,
            serang: ['hantam', 'lempar'], tiap: 'golem' },
  tawon:  { nama: 'Tawon', hp: 22, cepat: 80, r: 11, gerak: 'terbang', terbang: true, serang: ['sengat'] },
  // sarang: diam, tidak menyerang, melahirkan tawon (rintangan.js)
  sarang: { nama: 'Sarang Tawon', hp: 80, cepat: 0, r: 16, gerak: 'diam', tetap: true, serang: [], tiap: 'sarang' },
  // ---- Level 3: Pantai Karang ----
  kepiting: { nama: 'Kepiting', hp: 40, cepat: 66, r: 13, gerak: 'samping', dekat: 24, renang: true, serang: ['capit'] },
  kepitingKecil: { nama: 'Anak Kepiting', hp: 18, cepat: 78, r: 10, gerak: 'samping', dekat: 20, renang: true, serang: ['capitKecil'] },
  camar:  { nama: 'Camar', hp: 24, cepat: 96, r: 11, gerak: 'terbang', terbang: true, serang: ['tukik'] },
  kerang: { nama: 'Kerang Sembur', hp: 48, cepat: 16, r: 15, gerak: 'jaga', jarakJaga: 190, serang: ['semburAir'] },
  tirta:  { nama: 'Tirta', gelar: 'Penyu Karang · Penjaga Agung Selatan · dirasuki Kabut', hp: 1300, cepat: 24, r: 38, bos: true,
            gerak: 'jalan', dekat: 58, serang: ['sapu', 'ombak', 'pancur'], tiap: 'tirta' },
  rajaGoblin: { nama: 'Raja Goblin', gelar: 'Raja para Goblin · sekutu Kabut', kabur: 'Aku akan kembali!', hp: 1100, cepat: 46, r: 26, bos: true, gerak: 'jalan', dekat: 40,
            serang: ['putar', 'terjang'], tiap: 'rajaGoblin' },
};

const SERANGAN_M = {
  loncat: {
    jarak: 46, siap: 0.6, pulih: 0.55, jeda: 1.0, pindah: true,
    mulai(e, a) { a.zx = e.x + Math.cos(a.a) * 26; a.zy = e.y + Math.sin(a.a) * 26; buatBahaya(a.zx, a.zy, 26, siapM(this), 8, e, { melee: true }); },
    lepas(e, a) { e.vx += Math.cos(a.a) * 200; e.vy += Math.sin(a.a) * 200; },
  },
  ayun: {
    jarak: 42, siap: 0.65, pulih: 0.45, jeda: 0.9,
    mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 24, e.y + Math.sin(a.a) * 24, 30, siapM(this), 10, e, { melee: true }); },
    lepas() { Snd.main('tebas'); },
  },
  sembur: {
    jarak: 240, siap: 0.6, pulih: 0.5, jeda: 1.9,
    lepas(e, a) {
      const t = a.sasaran;
      const sd = Math.atan2(t.y - e.y, t.x - e.x);
      peluru.push({ pihak: 'musuh', jenis: 'spora', dari: e, x: e.x, y: e.y - 6, vx: Math.cos(sd) * 125, vy: Math.sin(sd) * 125, r: 7, dmg: 8, pengaliTim: e.pengaliTim, umur: 2.6 });
      Snd.main('sembur');
    },
  },
  // ---- bos: Golem Lumut ----
  hantam: {
    nama: 'Hantam', jarak: 85, siap: 1.1, pulih: 0.7, jeda: 0.8,
    mulai(e) { buatBahaya(e.x, e.y, 92, siapM(this), 16, e, { dorong: 240, melee: true }); },
    lepas(e) {
      G.goyang = 0.35; Snd.main('dentum');
      for (let i = 0; i < 18; i++) {
        const s = i / 18 * TAU;
        partikel.push({ x: e.x + Math.cos(s) * 40, y: e.y + Math.sin(s) * 40, vx: Math.cos(s) * 90, vy: Math.sin(s) * 90, t: 0, tMax: 0.5, warna: '#b79e74', uk: 5, jenis: 'bulat' });
      }
    },
  },
  lempar: {
    nama: 'Lempar Batu', jarak: 420, siap: 0.55, pulih: 0.6, jeda: 1.3,
    mulai(e) {
      // Makin terdesak, makin banyak batu (1 → 2 → 3 sasaran).
      const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
      const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
      for (const p of hidup) buatBahaya(p.x, p.y, 40, 1.5 * KES().siap, 14, e, { batu: true, mandiri: true });
      Snd.main('lempar');
    },
  },
};

// ---- Tawon: lingkaran di posisi sasaran, lalu menukik ke sana ----
SERANGAN_M.sengat = {
  jarak: 130, siap: 0.75, pulih: 0.5, jeda: 1.7, pindah: true,
  mulai(e, a) { a.zx = a.sasaran.x; a.zy = a.sasaran.y; buatBahaya(a.zx, a.zy, 24, siapM(this), 7, e); },
  lepas(e, a) { e.vx += (a.zx - e.x) * 5.5; e.vy += (a.zy - e.y) * 5.5; Snd.main('sembur'); },
};
// ---- bos: Raja Goblin ----
SERANGAN_M.putar = {
  nama: 'Putar', jarak: 70, siap: 0.95, pulih: 0.6, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 80, siapM(this), 15, e, { dorong: 220, melee: true }); },
  lepas(e) { Snd.main('putar'); efek.push({ jenis: 'putar', ikut: e, r: 80, t: 0, tMax: 0.35 }); },
};
// Titik mendarat berhenti di tepi badan sasaran yang diam. Pusat telegraf mengikuti titik ini.
function titikTerjang(e, t) {
  const langkah = Math.max(0, 1 - (e.r + t.r) / (jarak(e, t) || 1));
  return { x: lerp(e.x, t.x, langkah), y: lerp(e.y, t.y, langkah) };
}
SERANGAN_M.terjang = {
  nama: 'Terjang', jarak: 380, siap: 1.1, pulih: 0.8, jeda: 1.3, pindah: true,
  boleh(e, t) {
    const titik = titikTerjang(e, t);
    return jalanLurusBebas(e, titik.x, titik.y);
  },
  mulai(e, a) {
    const titik = titikTerjang(e, a.sasaran);
    a.zx = titik.x; a.zy = titik.y;
    buatBahaya(a.zx, a.zy, 58, siapM(this), 18, e, { dorong: 200 });
    Snd.main('tanda');
  },
  // 40% terakhir ancang-ancang: melompat menuju titik sasaran, mendarat tepat saat lingkaran penuh.
  tiap(e, a, dt, siap) {
    if (a.t < siap * 0.6 || dt <= 0) return;
    const sisa = Math.max(dt, siap - a.t), f = Math.min(1, dt / sisa);
    const nx = lerp(e.x, a.zx, f), ny = lerp(e.y, a.zy, f);
    if (jalanLurusBebas(e, nx, ny) &&
        batasTempurBebas(e, { x: nx, y: ny })) { e.x = nx; e.y = ny; }
    e.lompatTinggi = Math.sin(clamp((a.t - siap * 0.6) / (siap * 0.4), 0, 1) * Math.PI) * 40;
  },
  lepas(e) { e.lompatTinggi = 0; G.goyang = 0.3; Snd.main('dentum'); },
};

// ---- Level 3 ----
SERANGAN_M.capit = {
  jarak: 40, siap: 0.55, pulih: 0.45, jeda: 1.0,
  mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 22, e.y + Math.sin(a.a) * 22, 26, siapM(this), 10, e, { melee: true }); },
  lepas() { Snd.main('tebas'); },
};
SERANGAN_M.capitKecil = {
  jarak: 32, siap: 0.5, pulih: 0.4, jeda: 1.1,
  mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 16, e.y + Math.sin(a.a) * 16, 20, siapM(this), 6, e, { melee: true }); },
};
SERANGAN_M.tukik = { // camar menukik ke titik sasaran
  jarak: 150, siap: 0.7, pulih: 0.5, jeda: 1.6, pindah: true,
  mulai(e, a) { a.zx = a.sasaran.x; a.zy = a.sasaran.y; buatBahaya(a.zx, a.zy, 24, siapM(this), 8, e); },
  lepas(e, a) { e.vx += (a.zx - e.x) * 5.5; e.vy += (a.zy - e.y) * 5.5; Snd.main('sembur'); },
};
SERANGAN_M.semburAir = { // 3 tetes air menyebar
  jarak: 250, siap: 0.65, pulih: 0.5, jeda: 2.1,
  lepas(e, a) {
    const t = a.sasaran, sd = Math.atan2(t.y - e.y, t.x - e.x);
    for (const da of [-0.28, 0, 0.28]) peluru.push({ pihak: 'musuh', jenis: 'air', dari: e, x: e.x, y: e.y - 6, vx: Math.cos(sd + da) * 140, vy: Math.sin(sd + da) * 140, r: 6, dmg: 6, pengaliTim: e.pengaliTim, umur: 2.2 });
    Snd.main('sembur');
  },
};
// ---- bos: Tirta ----
// Tirta memilih di antara sapuan sirip, lajur ombak, dan pancuran di posisi pemain.
SERANGAN_M.sapu = {
  nama: 'Sapu', jarak: 92, siap: 1.0, pulih: 0.7, jeda: 0.9,
  mulai(e) { buatBahaya(e.x, e.y, 98, siapM(this), 15, e, { dorong: 240, melee: true }); },
  lepas(e) { G.goyang = 0.3; Snd.main('ombak'); efek.push({ jenis: 'putar', ikut: e, r: 98, t: 0, tMax: 0.35, biru: true }); },
};
// Ujung lajur = kontak pertama antara seluruh muka ombak dan petak penghalang.
function panjangOmbak(x, y, c, s, lebar, maks) {
  const setengah = lebar / 2, sx = Math.abs(s) * setengah, sy = Math.abs(c) * setengah;
  const tujuanX = x + c * maks, tujuanY = y + s * maks;
  const x0 = Math.floor((Math.min(x, tujuanX) - sx) / T), x1 = Math.floor((Math.max(x, tujuanX) + sx) / T);
  const y0 = Math.floor((Math.min(y, tujuanY) - sy) / T), y1 = Math.floor((Math.max(y, tujuanY) + sy) / T);
  const setengahPetak = T / 2, rentangMaju = (Math.abs(c) + Math.abs(s)) * setengahPetak;
  let panjang = maks;
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    if (!halangiTembak(tx, ty) && petak(tx, ty) !== 'T') continue;
    const dx = (tx + 0.5) * T - x, dy = (ty + 0.5) * T - y;
    // Cari selang tumpang tindih pada sumbu X, Y, dan arah maju ombak.
    let masuk = 0, keluar = panjang;
    for (const [laju, jarak, rentang] of [[c, dx, setengahPetak + sx], [s, dy, setengahPetak + sy], [1, dx * c + dy * s, rentangMaju]]) {
      if (Math.abs(laju) < 1e-10) {
        if (Math.abs(jarak) > rentang) { keluar = -1; break; }
      } else {
        const tengah = jarak / laju, sisi = rentang / Math.abs(laju);
        masuk = Math.max(masuk, tengah - sisi);
        keluar = Math.min(keluar, tengah + sisi);
      }
    }
    if (masuk <= keluar && keluar > 0) panjang = masuk;
  }
  return panjang;
}
SERANGAN_M.ombak = {
  nama: 'Ombak', jarak: 640, siap: 1.25, pulih: 0.9, jeda: 1.5,
  boleh: (e, t, d) => d >= e.r,
  mulai(e, a) {
    // nyawa < 50%: dua jalur berkipas
    const arah = e.hp < e.hpMax * 0.5 ? [a.a - 0.33, a.a + 0.33] : [a.a];
    a.jalur = [];
    for (const sudut of arah) {
      const c = Math.cos(sudut), s = Math.sin(sudut), lebar = 66;
      const ax = e.x + c * e.r, ay = e.y + s * e.r;
      const l = panjangOmbak(ax, ay, c, s, lebar, 600 - e.r);
      if (l > 0) a.jalur.push({ ax, ay, bx: ax + c * l, by: ay + s * l, lebar });
    }
    for (const g of a.jalur) buatBahaya(e.x, e.y, 0, siapM(this), 17, e, { garis: g, dorong: 260 });
    Snd.main('tanda');
  },
  lepas(e, a) {
    for (const g of a.jalur) efek.push({ jenis: 'ombak', g, t: 0, tMax: 0.55 });
    G.goyang = 0.25; Snd.main('ombak');
  },
};
SERANGAN_M.pancur = {
  nama: 'Pancur', jarak: 470, siap: 0.5, dampak: 1.4, pulih: 0.6, jeda: 1.3,
  mulai(e) {
    const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
    const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
    for (const p of hidup) buatBahaya(p.x, p.y, 38, this.dampak * KES().siap, 13, e, { air: true });
    Snd.main('sembur');
  },
};
// Masuk cangkang (dipicu TIAP.tirta di batas nyawa): kebal, anak kepiting keluar. Anak habis → kepala keluar lebih cepat.
SERANGAN_M.cangkang = {
  nama: 'Masuk Cangkang', jarak: 0, siap: 0.35, pulih: 4.2, jeda: 0.6,
  mulai(e, a) {
    e.kebal = true; e.anak = [];
    const dummy = L.tester?.arenaDummy;
    const n = dummy ? 0 : Math.max(2, Math.round(3 * L.pengaliJumlah));
    for (let i = 0; i < n; i++) {
      const s = i / n * TAU, x = e.x + Math.cos(s) * 70, y = e.y + Math.sin(s) * 70;
      if (tabrak(x, y, 10, true)) continue;
      const k = buatMusuh('kepitingKecil', x, y, L.pengaliNyawa); k.muncul = 0.5;
      e.anak.push(k); musuh.push(k);
    }
    if (!dummy) pasangBanner('Tirta masuk cangkang! Kalahkan anak kepiting');
    Snd.main('tink');
  },
  tiap(e, a, dt, siap) {
    const akhir = siap + this.pulih;
    if (!L.tester?.arenaDummy && a.t > siap + 0.8 && a.t < akhir - 0.5 && !e.anak.some(k => k.hidup)) a.t = akhir - 0.5;
    if (a.t >= akhir - 0.4 && e.kebal) { e.kebal = false; Snd.main('raung'); }
  },
};

// Cara bergerak mendekati sasaran. (ux, uy) = arah ke sasaran, d = jaraknya.
const GERAK = {
  diam() {},
  // Terbang mengitari sasaran sambil sesekali mendekat.
  terbang(e, t, ux, uy, d, dt) {
    e.putarArah = e.putarArah || (Math.random() < 0.5 ? -1 : 1);
    const mendekat = d > 100 ? 1 : d < 70 ? -0.5 : 0.15;
    const vx = ux * mendekat - uy * e.putarArah * 0.8, vy = uy * mendekat + ux * e.putarArah * 0.8;
    const m = Math.hypot(vx, vy) || 1;
    gerakkan(e, vx / m * e.d.cepat * dt, vy / m * e.d.cepat * dt);
  },
  jalan(e, t, ux, uy, d, dt) {
    if (d > (e.d.dekat || 30) + t.r) gerakkan(e, ux * e.d.cepat * dt, uy * e.d.cepat * dt);
  },
  lompat(e, t, ux, uy, d, dt) {
    e.lompatT += dt * 1.6;
    const f = Math.max(0, Math.sin(e.lompatT * TAU));
    if (d > 26 + t.r) gerakkan(e, ux * e.d.cepat * 2.2 * f * dt, uy * e.d.cepat * 2.2 * f * dt);
  },
  // kepiting: mendekat sambil bergeser ke samping
  samping(e, t, ux, uy, d, dt) {
    e.sisiT = (e.sisiT || 0) - dt;
    if (e.sisiT <= 0) { e.sisiT = rnd(0.6, 1.2); e.sisi = Math.random() < 0.5 ? -1 : 1; }
    if (d <= (e.d.dekat || 24) + t.r) return;
    const vx = ux * 0.75 - uy * e.sisi * 0.65, vy = uy * 0.75 + ux * e.sisi * 0.65, m = Math.hypot(vx, vy) || 1;
    gerakkan(e, vx / m * e.d.cepat * dt, vy / m * e.d.cepat * dt);
  },
  jaga(e, t, ux, uy, d, dt) {
    const ideal = e.d.jarakJaga;
    const s = d > ideal + 30 ? 1 : d < ideal - 50 ? -0.8 : 0;
    if (s) gerakkan(e, ux * s * e.d.cepat * dt, uy * s * e.d.cepat * dt);
  },
};

// Perilaku tambahan per frame.
// Memanggil anak buah saat nyawa bos turun melewati batas (sekali per batas).
function panggilBantuan(e, batas, daftar, pesan) {
  e.panggil = e.panggil || 0;
  if (e.panggil >= batas.length || e.hp >= e.hpMax * batas[e.panggil]) return;
  e.panggil++;
  const isi = [];
  for (const [jenis, n0] of daftar) for (let i = 0; i < Math.max(1, Math.round(n0 * L.pengaliJumlah)); i++) isi.push(jenis);
  isi.forEach((jenis, i) => {
    const s = i / isi.length * TAU;
    const x = e.x + Math.cos(s) * 75, y = e.y + Math.sin(s) * 75;
    if (!tabrak(x, y, 13)) musuh.push(buatMusuh(jenis, x, y, L.pengaliNyawa));
  });
  pasangBanner(pesan);
  Snd.main('tanda');
}

const TIAP = {
  // Tirta masuk cangkang saat nyawanya turun ke 70% dan 40%
  tirta(e) {
    e.cangkangN = e.cangkangN || 0;
    const batas = [0.7, 0.4];
    if (e.cangkangN >= batas.length || e.hp >= e.hpMax * batas[e.cangkangN] || e.aksi) return; // tunggu serangan yang sedang berjalan selesai
    e.cangkangN++;
    mulaiAksiMusuh(e, 'cangkang', e.target);
  },
  rajaGoblin(e) { panggilBantuan(e, [0.66, 0.33], [['goblin', 2], ['tawon', 1]], 'Raja Goblin memanggil pasukan!'); },
  // Golem memanggil lendir saat nyawanya turun ke 66% dan 33%.
  golem(e) {
    e.panggil = e.panggil || 0;
    const batas = [0.66, 0.33];
    if (e.panggil < batas.length && e.hp < e.hpMax * batas[e.panggil]) {
      e.panggil++;
      const n = Math.max(2, Math.round(3 * L.pengaliJumlah));
      for (let i = 0; i < n; i++) {
        const s = i / n * TAU;
        const x = e.x + Math.cos(s) * 75, y = e.y + Math.sin(s) * 75;
        if (!tabrak(x, y, 13)) musuh.push(buatMusuh('lendir', x, y, L.pengaliNyawa));
      }
      pasangBanner('Golem memanggil lendir!');
      Snd.main('tanda');
    }
  },
};
