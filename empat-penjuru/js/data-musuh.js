'use strict';
// =====================================================================
// data-musuh.js — jenis musuh, cara bergeraknya, dan serangannya.
//
// Musuh baru: tambah entri di MUSUH + gambar di GAMBAR_MUSUH (gambar.js).
//   gerak   : kunci GERAK (cara mendekati sasaran)
//   serang  : daftar kunci SERANGAN_M, dicoba berurutan saat siap
//   dekat   : jarak berhenti mendekat (gerak 'jalan')
//   tiap    : (opsional) fungsi per frame, mis. bos memanggil anak buah
//   bos     : true = bar nyawa besar, tak terdorong, tak ikut pengali jumlah
//
// Serangan musuh SELALU ditandai dulu (telegraf): lingkaran merah di tanah
// (buatBahaya) yang mengisi penuh lalu baru melukai. Pemain cukup keluar
// dari lingkaran. Ini yang membuat game tidak terlalu susah.
//   siap  : lama ancang-ancang (musuh diam di tempat)
//   pulih : jeda diam setelah serangan
//   jeda  : waktu tunggu sebelum boleh menyerang lagi
//   mulai(e, a) : dipanggil saat ancang-ancang dimulai
//   lepas(e, a) : dipanggil saat ancang-ancang selesai
// =====================================================================

const MUSUH = {
  lendir: { nama: 'Lendir', hp: 28, cepat: 48, r: 13, gerak: 'lompat', serang: ['loncat'], warna: '#7ed957' },
  goblin: { nama: 'Goblin', hp: 42, cepat: 60, r: 13, gerak: 'jalan', dekat: 26, serang: ['ayun'] },
  jamur:  { nama: 'Jamur Sembur', hp: 34, cepat: 30, r: 14, gerak: 'jaga', jarakJaga: 170, serang: ['sembur'] },
  golem:  { nama: 'Golem Lumut', hp: 1000, cepat: 34, r: 34, bos: true, gerak: 'jalan', dekat: 50,
            serang: ['hantam', 'lempar'], tiap: 'golem' },
};

const SERANGAN_M = {
  loncat: {
    jarak: 46, siap: 0.6, pulih: 0.55, jeda: 1.0,
    mulai(e, a) { a.zx = e.x + Math.cos(a.a) * 26; a.zy = e.y + Math.sin(a.a) * 26; buatBahaya(a.zx, a.zy, 26, this.siap, 8, e); },
    lepas(e, a) { e.vx += Math.cos(a.a) * 200; e.vy += Math.sin(a.a) * 200; },
  },
  ayun: {
    jarak: 42, siap: 0.65, pulih: 0.45, jeda: 0.9,
    mulai(e, a) { buatBahaya(e.x + Math.cos(a.a) * 24, e.y + Math.sin(a.a) * 24, 30, this.siap, 10, e); },
    lepas() { Snd.main('tebas'); },
  },
  sembur: {
    jarak: 240, siap: 0.6, pulih: 0.5, jeda: 1.9,
    lepas(e, a) {
      const t = a.sasaran;
      const sd = Math.atan2(t.y - e.y, t.x - e.x);
      peluru.push({ pihak: 'musuh', jenis: 'spora', x: e.x, y: e.y - 6, vx: Math.cos(sd) * 125, vy: Math.sin(sd) * 125, r: 7, dmg: 8, umur: 2.6 });
      Snd.main('sembur');
    },
  },
  // ---- bos: Golem Lumut ----
  hantam: {
    jarak: 85, siap: 1.1, pulih: 0.7, jeda: 0.8,
    mulai(e) { buatBahaya(e.x, e.y, 92, this.siap, 16, e, { dorong: 240 }); },
    lepas(e) {
      G.goyang = 0.35; Snd.main('dentum');
      for (let i = 0; i < 18; i++) {
        const s = i / 18 * TAU;
        partikel.push({ x: e.x + Math.cos(s) * 40, y: e.y + Math.sin(s) * 40, vx: Math.cos(s) * 90, vy: Math.sin(s) * 90, t: 0, tMax: 0.5, warna: '#b79e74', uk: 5, jenis: 'bulat' });
      }
    },
  },
  lempar: {
    jarak: 420, siap: 0.55, pulih: 0.6, jeda: 1.3,
    boleh: (e, t, d) => d > 80,
    mulai(e) {
      // Makin terdesak, makin banyak batu (1 → 2 → 3 sasaran).
      const n = e.hp < e.hpMax * 0.33 ? 3 : e.hp < e.hpMax * 0.66 ? 2 : 1;
      const hidup = tim.filter(p => !p.tumbang).sort(() => Math.random() - 0.5).slice(0, n);
      for (const p of hidup) buatBahaya(p.x, p.y, 40, 1.5, 14, e, { batu: true });
      Snd.main('lempar');
    },
  },
};

// Cara bergerak mendekati sasaran. (ux, uy) = arah ke sasaran, d = jaraknya.
const GERAK = {
  jalan(e, t, ux, uy, d, dt) {
    if (d > (e.d.dekat || 30) + t.r) gerakkan(e, ux * e.d.cepat * dt, uy * e.d.cepat * dt);
  },
  lompat(e, t, ux, uy, d, dt) {
    e.lompatT += dt * 1.6;
    const f = Math.max(0, Math.sin(e.lompatT * TAU));
    if (d > 26 + t.r) gerakkan(e, ux * e.d.cepat * 2.2 * f * dt, uy * e.d.cepat * 2.2 * f * dt);
  },
  jaga(e, t, ux, uy, d, dt) {
    const ideal = e.d.jarakJaga;
    const s = d > ideal + 30 ? 1 : d < ideal - 50 ? -0.8 : 0;
    if (s) gerakkan(e, ux * s * e.d.cepat * dt, uy * s * e.d.cepat * dt);
  },
};

// Perilaku tambahan per frame.
const TIAP = {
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
