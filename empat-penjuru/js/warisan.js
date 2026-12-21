'use strict';
// =====================================================================
// warisan.js — Warisan Legenda (upgrade spesial, UPGRADE.md §2–5) selain Pendekar Mentari (entitas.js).
// Tiap Warisan = satu `fitur` di WARISAN (data-upgrade.js). entitas.js memanggil fungsi di sini dari titik kait
// (serangan ke-3, skill, tangkis, kamuflase, kedip, gelembung, berkah, bangkit); updateWarisan(dt) dipanggil tiap
// frame sebelum updatePeluru (zona, kubah, naga mengejar). Angka di ATURAN_REGULER (parameter sementara).
// Juga gambar: efek & proyektil Warisan, hiasan di sekitar pemain, dan rupa (gambarRupaWarisan, dipanggil gambarPahlawan).
// Dimuat setelah gambar.js (menambah EFEK_BAWAH).
// =====================================================================

const AW = () => ATURAN_REGULER;
const musuhAktif = () => musuh.filter(e => e.hidup && e.muncul <= 0);
function musuhTerdekat(o, maks, kecuali = []) {
  let hasil = null, bd = maks;
  for (const e of musuhAktif()) {
    if (kecuali.includes(e)) continue;
    const d = jarak(o, e);
    if (d < bd && batasTempurBebas(o, e)) { bd = d; hasil = e; }
  }
  return hasil;
}
// Jarak titik ke ruas garis (a → b).
function jarakKeRuas(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
  const q = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
  return Math.hypot(px - (ax + dx * q), py - (ay + dy * q));
}
// Ujung lintasan lurus dari (x, y) ke arah a sampai petak penghalang tembakan (maks panjang).
function ujungLintasan(x, y, a, panjang) {
  const c = Math.cos(a), s = Math.sin(a);
  let d = 0;
  for (; d < panjang; d += 6) if (halangiTembak(Math.floor((x + c * d) / T), Math.floor((y + s * d) / T))) break;
  return { x: x + c * d, y: y + s * d, d };
}

// ---------------- Ksatria ----------------
// Pendekar Badai (K-AS) · A: petir ketiga juga menyambar musuh tambahan di luar jangkauan tebasan.
function sambarBadai(p, s, kuat) {
  const a = AW().badai, kena = [];
  for (let i = 0; i < a.sambar; i++) {
    const e = musuhTerdekat(p, a.jarakSambar, kena);
    if (!e) break;
    kena.push(e);
    if (jarak(p, e) <= s.jarak + e.r) continue; // sudah kena tebasan 360°
    lukaiMusuh(e, s.dmg * a.dmgSambar * kuat, p, null, null, { keterangan: 'Sambaran Badai' });
    // pemilik 21-12-2026: sambaran kurang terasa → petir jatuh dari langit ke sasaran (+ kilat & getar kecil)
    efek.push({ jenis: 'petirLangit', x: e.x, y: e.y, t: 0, tMax: 0.42 });
    for (let k = 0; k < 6; k++) partikel.push(percikan(e.x, e.y - 4, '#fff178', 120));
    G.goyang = Math.max(G.goyang || 0, 0.12);
  }
}
// Pendekar Badai · S: pusaran petir mengikuti Ksatria (boleh bergerak), menarik; sambaran pertama per musuh = stun.
// Sesudahnya pusaran tersisa seperti Angin Puyuh di posisi terakhir.
function mulaiBadaiPutar(p, s, k, r) {
  const a = AW().badai, distun = new Set(), n = Math.round(a.lama / a.tik), dmg = s.dmg * p.kuat.dmg * k * a.dmg;
  efek.push({ jenis: 'badaiPutar', ikut: p, r, t: 0, tMax: a.lama });
  for (let i = 1; i <= n; i++) jadwalkan(i * a.tik, () => {
    if (p.tumbang || !tim.includes(p)) return;
    for (const e of musuhAktif()) {
      const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
      if (d > r + e.r || !seranganBebas(p, e, true)) continue;
      const status = distun.has(e) ? null : [{ jenis: 'stun', durasi: a.stun }];
      if (status) { distun.add(e); efek.push({ jenis: 'sambarWarisan', ax: e.x + 6, ay: e.y - 90, bx: e.x, by: e.y, warna: '#fff178', t: 0, tMax: 0.28 }); }
      lukaiMusuh(e, dmg, p, dx / d * a.tarik, dy / d * a.tarik, { status, keterangan: 'Pusaran Badai' });
    }
    if (i === n && p.fitur.has('puyuh')) tinggalkanPuyuh(p, p.x, p.y, r * 0.8, s, k);
    if (i % 2 === 0) Snd.main('putar');
  });
}
// Penjaga Benteng (K-DS) · D: tangkisan (parry/pantul) juga melepas hembusan angin 360° yang mendorong & memperlambat.
function hembusBenteng(p) {
  const a = AW().benteng;
  for (const e of musuhAktif()) {
    const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
    if (d > a.hembus + e.r || !seranganBebas(p, e, true)) continue;
    lukaiMusuh(e, 0, p, dx / d * a.dorong, dy / d * a.dorong, { status: [a.slow] });
    if (!e.d.bos && !e.d.tetap) { e.vx += dx / d * a.dorong; e.vy += dy / d * a.dorong; }
  }
  efek.push({ jenis: 'hembusBenteng', x: p.x, y: p.y, r: a.hembus, t: 0, tMax: 0.45 });
  Snd.main('angin');
}
// Penjaga Benteng · S: sesudah Putaran (dengan semua upgrade skill-nya), kubah pelindung mengikuti Ksatria. Memancing musuh,
// membelokkan proyektil yang masuk, teman (dan Ksatria) di dalamnya menerima damage lebih kecil. Saat habis, kubah meledak
// menjadi hembusan (damage + dorong + slow). Dulu Putaran DIGANTI kubah; pemilik 19-12-2026: terasa rugi (upgrade skill hilang).
function pasangKubah(p, s, k) {
  const a = AW().benteng;
  p.kubahT = a.lamaKubah; p.kubahPancing = 0; p.kubahDmg = (s ? s.dmg : 20) * p.kuat.dmg * (k || 1) * a.ledak;
}
function ledakKubah(p) {
  const a = AW().benteng, R = a.kubah * 1.15;
  for (const e of musuhAktif()) {
    const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
    if (d > R + e.r || !seranganBebas(p, e, true)) continue;
    lukaiMusuh(e, p.kubahDmg || 0, p, dx / d * a.dorong, dy / d * a.dorong, { status: [a.slow] });
    if (!e.d.bos && !e.d.tetap) { e.vx += dx / d * a.dorong; e.vy += dy / d * a.dorong; }
  }
  efek.push({ jenis: 'hembusBenteng', x: p.x, y: p.y, r: R, t: 0, tMax: 0.55 });
  Snd.main('angin');
}
const dalamKubah = p => tim.some(q => q.kubahT > 0 && !q.tumbang && jarak(q, p) <= AW().benteng.kubah && batasTempurBebas(q, p));

// ---------------- Pemanah ----------------
// Pemburu Rimba (P-AD) · A: saat Panah Kristal pecah, elang menyambar sepanjang lintasan serangan: semua musuh di sana slow.
function sambarElang(p, e) {
  const a = AW().rimba, sd = Math.atan2(e.y - p.y, e.x - p.x), ujung = ujungLintasan(p.x, p.y, sd, jarak(p, e) + 60);
  for (const m of musuhAktif()) {
    if (jarakKeRuas(m.x, m.y, p.x, p.y, ujung.x, ujung.y) > a.lebarElang + m.r || !batasTempurBebas(p, m)) continue;
    lukaiMusuh(m, p.sr.dmg * p.kuat.dmg * a.dmgElang, p, null, null, { status: [a.slow], keterangan: 'Sambaran Elang' });
  }
  efek.push({ jenis: 'elang', ax: p.x, ay: p.y - 10, bx: ujung.x, by: ujung.y, t: 0, tMax: 0.55 });
  Snd.main('angin');
}
// Pemburu Rimba · D: bergerak meninggalkan jebakan stun berkala (memakai perangkap Hujan Perangkap, batas sendiri).
function jejakJebakan(p, dt) {
  const a = AW().rimba;
  p.jebakT = (p.jebakT ?? 0.6) - dt;
  if (!p.bergerak || p.jebakT > 0 || !lokasiTanamSah(p, p)) return;
  p.jebakT = a.jeda;
  const aktif = efek.filter(f => f.jenis === 'perangkap' && f.rimba && f.dari === p && f.t < f.tMax);
  if (aktif.length >= a.batas) aktif[0].t = aktif[0].tMax;
  efek.push({ jenis: 'perangkap', x: p.x, y: p.y + 4, r: a.radius, dari: p, dmg: p.sr.dmg * p.kuat.dmg * a.dmgJebak, t: 0, tMax: a.lamaJebak,
    rimba: true, stun: a.stun, keterangan: 'Jebakan Rimba' });
  efek.push({ jenis: 'gelombangPerangkap', x: p.x, y: p.y + 4, r: a.radius, t: 0, tMax: 0.3 });
}
// Pemanah Bintang (P-AS) · A: kristal pecah menjadi serpihan bintang yang terbang keluar, menembus musuh & memperlambat.
function serpihBintang(b, e) {
  const a = AW().bintang, p = b.dari, laju = 300;
  // serpihan pertama diarahkan ke musuh terdekat berikutnya (bila ada), sisanya menyebar rata
  const lain = musuhTerdekat(e, a.jarakSerpih + 40, [e]), awal = lain ? Math.atan2(lain.y - e.y, lain.x - e.x) : 0.3;
  for (let i = 0; i < a.serpih; i++) {
    const sd = awal + i * TAU / a.serpih;
    peluru.push({ pihak: 'tim', dari: p, jenis: 'serpihBintang', x: e.x, y: e.y, vx: Math.cos(sd) * laju, vy: Math.sin(sd) * laju,
      dmg: b.dmg * a.dmgSerpih, umur: a.jarakSerpih / laju, tembus: 99, kena: [e], r: 6, status: [a.slow], keterangan: 'Serpihan Bintang' });
  }
  efek.push({ jenis: 'pecahKristal', x: e.x, y: e.y, r: a.jarakSerpih * 0.5, t: 0, tMax: 0.5 });
  Snd.main('kristal');
}
// Pemanah Bintang · S: tambahan satu panah bintang raksasa yang menembus segaris dan meninggalkan jejak cahaya.
function panahBintangRaksasa(p, s, k) {
  const a = AW().bintang, laju = 460, ujung = ujungLintasan(p.x, p.y, p.hadap, s.jarak + 120);
  const c = Math.cos(p.hadap), sn = Math.sin(p.hadap);
  peluru.push({ pihak: 'tim', dari: p, jenis: 'panahBintang', x: p.x + c * 14, y: p.y + sn * 14, vx: c * laju, vy: sn * laju,
    dmg: s.dmg * p.kuat.dmg * k * a.dmgRaksasa, umur: ujung.d / laju, tembus: 99, r: 11, keterangan: 'Panah Bintang' });
  efek.push({ jenis: 'jejakBintang', ax: p.x, ay: p.y, bx: ujung.x, by: ujung.y, laju, lebar: a.lebarJejak, dari: p,
    dmg: s.dmg * p.kuat.dmg * k * a.dmgJejak, tik: 0.2, t: 0, tMax: a.jejak + ujung.d / laju });
}
// Penjaga Hutan (P-DS): area akar hidup yang menetap. Musuh masuk dijerat sekali per area (root); bos hanya slow.
function tanamAkar(p, x, y, r) {
  if (!batasTempurBebas(p, { x, y })) return;
  efek.push({ jenis: 'akarHutan', x, y, r, dari: p, jerat: [], t: 0, tMax: AW().hutan.lama });
  for (let i = 0; i < 8; i++) partikel.push({ ...percikan(x, y, acak(['#7fc95a', '#5a9a3a']), 70), jenis: 'kotak', putar: rnd(0, 6) });
}

// ---------------- Penyihir ----------------
// Penyihir Naga (M-AD) · A: naga api mengorbit; kontak = damage + terbakar, berkala per musuh.
const posNaga = p => {
  const n = p.naga, o = AW().naga.orbit;
  return { x: p.x + Math.cos(n.sudut) * o, y: p.y - 4 + Math.sin(n.sudut) * o * 0.7 };
};
function updateNaga(p, dt) {
  const a = AW().naga, n = p.naga || (p.naga = { sudut: 0, siap: true, kembali: 0, kena: new Map(), jam: 0 });
  n.jam += dt; n.sudut += a.laju * dt;
  if (!n.siap) { n.kembali -= dt; if (n.kembali <= 0) { n.siap = true; tambahTeks(p.x, p.y - 30, 'Naga kembali', '#8fd0ff'); } return; }
  const q = posNaga(p);
  for (const e of musuhAktif()) {
    if (Math.hypot(e.x - q.x, e.y - q.y) > e.r + 11 || (n.kena.get(e) || 0) > n.jam || !batasTempurBebas(p, e)) continue;
    n.kena.set(e, n.jam + a.jeda);
    lukaiMusuh(e, p.sr.dmg * p.kuat.dmg * a.dmg, p, null, null, { keterangan: 'Naga Api' });
    if (e.hidup) e.bakar = { t: 2.5, tik: 0.5, dmg: p.sr.dmg * p.kuat.dmg * 0.12, dari: p };
  }
}
// Penyihir Naga · D: Gelembung pecah / Kedip → naga biru meluncur ke musuh pemicu (atau terdekat) lalu meledak.
function lepasNaga(p, dari) {
  const a = AW().naga, n = p.naga;
  if (!n || !n.siap) return false;
  const sasaran = dari && dari.hidup && musuh.includes(dari) ? dari : musuhTerdekat(p, 320);
  if (!sasaran) return false; // tak ada sasaran: tetap mengorbit
  const q = posNaga(p), sd = Math.atan2(sasaran.y - q.y, sasaran.x - q.x), laju = 320;
  peluru.push({ pihak: 'tim', dari: p, jenis: 'naga', x: q.x, y: q.y, vx: Math.cos(sd) * laju, vy: Math.sin(sd) * laju,
    dmg: p.sr.dmg * p.kuat.dmg * a.dmgLedak, umur: 2.5, ledak: a.ledak, biru: true, kejar: sasaran, r: 9 });
  n.siap = false; n.kembali = a.kembali;
  tambahTeks(p.x, p.y - 34, 'Naga Biru!', '#8fd0ff');
  Snd.main('api');
  return true;
}
// Penyihir Bintang Jatuh (M-AS) · A: meteor kecil berkala ke musuh sekitar walau sedang bergerak (tanpa stun).
function meteorKecil(p, x, y, dmg) {
  const a = AW().bintangJatuh, titik = { x, y };
  if (!batasTempurBebas(p, titik)) return;
  const biru = p.fitur.has('apiBiru');
  efek.push({ jenis: 'meteor', x, y, r: a.r, t: 0, tMax: 0.55, jeda: 0, urutan: 0, biru, kecil: true });
  jadwalkan(0.55, () => {
    ledakkan({ x, y, ledak: a.r, dmg, dari: p, biru, langit: true });
    efek.push({ jenis: 'dentum', x, y, r: a.r, t: 0, tMax: 0.35, biru });
  });
}
function bintangJatuhBerkala(p, dt) {
  const a = AW().bintangJatuh;
  p.bjT = (p.bjT ?? 1) - dt;
  if (p.bjT > 0) return;
  const e = musuhTerdekat(p, a.jarak);
  if (!e) { p.bjT = 0.4; return; }
  p.bjT = a.jeda;
  meteorKecil(p, e.x + rnd(-8, 8), e.y + rnd(-8, 8), p.sr.dmg * p.kuat.dmg * a.dmg);
}
// Penyihir Bintang Jatuh · S: hujan meteor kecil ke musuh sekitar selama beberapa detik (Meteor Beruntun tetap).
function hujanMeteorKecil(p, s, k) {
  const a = AW().bintangJatuh;
  for (let i = 0; i < a.hujan; i++) jadwalkan(0.5 + i * 0.3, () => {
    if (p.tumbang || !tim.includes(p)) return;
    const ada = musuhAktif().filter(e => jarak(p, e) < a.jarak && batasTempurBebas(p, e));
    const e = ada.length ? acak(ada) : null;
    const x = e ? e.x : p.x + Math.cos(p.hadap) * rnd(60, 160) + rnd(-40, 40), y = e ? e.y : p.y + Math.sin(p.hadap) * rnd(60, 160) + rnd(-40, 40);
    meteorKecil(p, x, y, s.dmg * p.kuat.dmg * k * 0.3);
  });
}
// Penyihir Waktu (M-DS) · D: Kedip meninggalkan lingkaran waktu di lokasi lama; musuh di dalamnya melambat.
function zonaWaktu(p, x, y) {
  const a = AW().waktu;
  efek.push({ jenis: 'zonaWaktu', x, y, r: a.r, dari: p, tik: 0, t: 0, tMax: a.lama });
}
// Penyihir Waktu · S: semua musuh aktif melambat (gerak & laju aksi) beberapa detik; serangan yang sudah lepas tidak.
function perlambatWaktu(p) {
  const a = AW().waktu;
  for (const e of musuhAktif()) if (batasTempurBebas(p, e)) beriStatus(e, 'slow', a.lamaSkill, a.lajuSkill, p);
  efek.push({ jenis: 'jamWaktu', ikut: p, t: 0, tMax: 1.1 });
  tambahTeks(p.x, p.y - 48, 'Waktu melambat!', '#d9ccff');
}

// ---------------- Penyembuh ----------------
// Pendeta Mentari (H-AD) · D: saat Tombak keluar, denyut cahaya 360° melukai musuh dan memulihkan teman sekitar.
function denyutMentari(p) {
  const a = AW().pendeta;
  for (const e of musuhAktif()) if (jarak(p, e) <= a.denyut + e.r && seranganBebas(p, e, true)) {
    lukaiMusuh(e, p.sr.dmg * p.kuat.dmg * a.dmgDenyut, p, null, null, { keterangan: 'Denyut Mentari' });
  }
  for (const q of tim) if (!q.tumbang && jarak(p, q) <= a.denyut && batasTempurBebas(p, q)) pulihkanTeman(p, q, a.pulihDenyut * (q === p ? PULIH_DIRI : 1));
  efek.push({ jenis: 'denyutMentari', x: p.x, y: p.y, r: a.denyut, t: 0, tMax: 0.5 });
}
// Pendeta Mentari · D: Aura Teduh/pulih sekaligus melukai musuh di dalam aura (dipanggil tiap denyut aura).
function auraMelukai(p, s) {
  for (const e of musuhAktif()) if (jarak(p, e) <= s.jarak + e.r && seranganBebas(p, e, true)) {
    lukaiMusuh(e, p.sr.dmg * p.kuat.dmg * AW().pendeta.dmgAura, p, null, null, { keterangan: 'Aura Mentari' });
  }
}
// Druid Badai (H-AS) · A: Tombak ketiga memicu petir hijau berantai: musuh dilukai, teman yang terluka dipulihkan.
function petirBerantai(p) {
  const a = AW().druid, sudah = [p];
  let dari = p;
  for (let i = 0; i < a.lompat; i++) {
    let next = null, bd = a.jarak;
    for (const o of [...musuhAktif(), ...tim.filter(q => !q.tumbang && q.hp < q.hpMax)]) {
      if (sudah.includes(o)) continue;
      const d = jarak(dari, o);
      if (d < bd && batasTempurBebas(dari, o)) { bd = d; next = o; }
    }
    if (!next) break;
    sudah.push(next);
    efek.push({ jenis: 'sambarWarisan', ax: dari.x, ay: dari.y - 6, bx: next.x, by: next.y - 4, warna: '#9dff8a', t: 0, tMax: 0.35 });
    if (next.slot != null) pulihkanTeman(p, next, a.pulih);
    else lukaiMusuh(next, p.sr.dmg * p.kuat.dmg * a.dmg, p, null, null, { keterangan: 'Petir Hijau' });
    dari = next;
  }
  if (sudah.length > 1) Snd.main('petir');
}
// Druid Badai · S: badai petir hijau mengikuti Druid selama beberapa detik setelah Berkah (mini-stun).
function badaiHijau(p, dt) {
  const a = AW().druid;
  if (!(p.badaiHijauT > 0)) return;
  p.badaiHijauT -= dt; p.badaiTik = (p.badaiTik || 0) - dt;
  if (p.badaiTik > 0) return;
  p.badaiTik = a.jedaBadai;
  const ada = musuhAktif().filter(e => jarak(p, e) < a.rBadai + e.r && batasTempurBebas(p, e));
  if (!ada.length) return;
  const e = acak(ada);
  lukaiMusuh(e, p.sr.dmg * p.kuat.skill * a.dmgBadai, p, null, null, { status: [{ jenis: 'stun', durasi: a.stun }], keterangan: 'Badai Hijau' });
  efek.push({ jenis: 'sambarWarisan', ax: e.x + 8, ay: e.y - 100, bx: e.x, by: e.y, warna: '#9dff8a', t: 0, tMax: 0.3 });
}
// Peri Kehidupan (H-DS) · S: Berkah membangkitkan teman tumbang dalam jangkauan dengan sebagian HP + perisai singkat.
function perisaiPeri(q) {
  const a = AW().peri;
  q.perisai = Math.max(q.perisai, a.perisai); q.perisaiT = Math.max(q.perisaiT, a.perisaiT);
  efek.push({ jenis: 'segelBerkah', ikut: q, t: 0, tMax: 0.55 });
}
function bangkitkanPeri(p, q) {
  if (!bangkitkanPemain(q, AW().peri.hpBangkit, 1.5, p, 'Peri Kehidupan')) return false;
  perisaiPeri(q);
  tambahTeks(q.x, q.y - 30, 'Bangkit!', '#ffe04a');
  for (let i = 0; i < 12; i++) partikel.push(percikan(q.x, q.y, acak(['#fff3a0', '#c8f7ff', '#ffc2db']), 110));
  return true;
}
// Peri Kehidupan · D: teman tumbang di dalam lingkaran aura Peri yang hidup bangkit sendiri perlahan (dipakai updateBangkit).
// Jangkauan = aura pulih yang terlihat (q.ps.jarak), bukan angka terpisah (pemilik 21-12-2026).
const periDekat = p => tim.find(q => q !== p && !q.tumbang && q.fitur.has('peri') && jarak(p, q) <= q.ps.jarak && batasTempurBebas(q, p));
// Untaian cahaya dari Peri ke teman yang sedang ia bangkitkan + cincin kelopak yang mengisi sesuai bar bangkit.
function gambarBenangPeri(p, wkt) {
  const q = periDekat(p);
  if (!q) return;
  const ax = q.x, ay = q.y - 14, bx = p.x, by = p.y - 4, mx = (ax + bx) / 2, my = Math.min(ay, by) - 26;
  ctx.save(); ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(255,240,170,0.28)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx, my, bx, by); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,250,215,0.85)'; ctx.lineWidth = 1.6; ctx.stroke();
  for (let i = 0; i < 5; i++) { // butir cahaya mengalir ke teman
    const u = (wkt * 0.7 + i / 5) % 1, v = 1 - u;
    const x = v * v * ax + 2 * v * u * mx + u * u * bx, y = v * v * ay + 2 * v * u * my + u * u * by;
    ctx.fillStyle = i % 2 ? '#ffc2db' : '#fff3a0'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, TAU); ctx.fill();
  }
  const R = p.r + 19, n = 12, isi = clamp(p.bangkit, 0, 1);
  for (let i = 0; i < n; i++) { // cincin kelopak: kelopak menyala sampai sejauh bar bangkit
    const s = -Math.PI / 2 + i / n * TAU, nyala = (i + 0.5) / n <= isi;
    ctx.save(); ctx.translate(p.x + Math.cos(s) * R, p.y + Math.sin(s) * R); ctx.rotate(s + Math.PI / 2);
    ctx.fillStyle = nyala ? (i % 2 ? '#ff9cc4' : '#fff3a0') : 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 5, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
// Sayap Peri: melayang di atas air & pasir pasang (bukan lautan awan Lv9, tembok, gerbang).
function sayapPeri(tx, ty) {
  const c = petak(tx, ty);
  if ((c === '~' && !L.def.gaya?.awan && !L.def.gaya?.perbatasan) || c === 'p') return false; // lautan awan & ruang hampa tidak
  return padat(tx, ty);
}

// ---------------- tiap frame ----------------
// Per pemain (dari updatePemain, setelah gerak/serang): fitur yang berjalan sendiri.
function updatePemainWarisan(p, dt) {
  const f = p.fitur;
  if (f.has('rimba')) jejakJebakan(p, dt);
  if (f.has('naga')) updateNaga(p, dt);
  if (f.has('bintangJatuh')) bintangJatuhBerkala(p, dt);
  if (f.has('druid')) badaiHijau(p, dt);
  if (p.kubahT > 0) {
    p.kubahT -= dt; p.kubahPancing -= dt;
    if (p.kubahT <= 0 && !p.tumbang) ledakKubah(p);
    if (p.kubahPancing <= 0) { // memancing musuh di sekitar agar mengincar Ksatria
      p.kubahPancing = 1;
      for (const e of musuhAktif()) if (jarak(e, p) < 240 && batasTempurBebas(p, e)) { e.target = p; e.pancingT = 1.2; }
    }
  }
}
// Global (main.js, sebelum updatePeluru): zona di tanah, kubah membelokkan proyektil, naga mengejar sasarannya.
function updateWarisan(dt) {
  for (const p of tim) {
    if (!(p.kubahT > 0) || p.tumbang) continue;
    const R = AW().benteng.kubah;
    for (const b of peluru) {
      if (b.pihak !== 'musuh' || b.dibelokkan || b.mati) continue;
      const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy);
      if (d < R && d > R - 26 && b.vx * dx + b.vy * dy < 0) defleksikanPeluru(b, dx, dy);
    }
  }
  for (const b of peluru) if (b.kejar) {
    if (!b.kejar.hidup) { b.kejar = null; continue; }
    const v = Math.hypot(b.vx, b.vy), dx = b.kejar.x - b.x, dy = b.kejar.y - b.y, d = Math.hypot(dx, dy) || 1;
    b.vx = dx / d * v; b.vy = dy / d * v;
  }
  for (const f of efek) {
    if (f.t >= f.tMax) continue;
    if (f.jenis === 'zonaWaktu') {
      f.tik -= dt; if (f.tik > 0) continue; f.tik = 0.25;
      for (const e of musuhAktif()) if (Math.hypot(e.x - f.x, e.y - f.y) < f.r + e.r) beriStatus(e, 'slow', 0.35, AW().waktu.laju, f.dari);
    } else if (f.jenis === 'akarHutan') {
      const a = AW().hutan;
      for (const e of musuhAktif()) {
        if (f.jerat.includes(e) || Math.hypot(e.x - f.x, e.y - f.y) > f.r + e.r * 0.5 || !batasTempurBebas(f, e)) continue;
        f.jerat.push(e);
        lukaiMusuh(e, f.dari.sr.dmg * f.dari.kuat.dmg * a.dmg, f.dari, null, null,
          { status: [e.d.bos ? a.slowBos : { jenis: 'root', durasi: a.root }], keterangan: 'Akar Hutan' });
      }
    } else if (f.jenis === 'jejakBintang') {
      f.tik -= dt; if (f.tik > 0) continue; f.tik = 0.4;
      const panjang = Math.hypot(f.bx - f.ax, f.by - f.ay) || 1, buka = Math.min(1, f.t * f.laju / panjang);
      const bx = lerp(f.ax, f.bx, buka), by = lerp(f.ay, f.by, buka);
      for (const e of musuhAktif()) if (jarakKeRuas(e.x, e.y, f.ax, f.ay, bx, by) < f.lebar + e.r) {
        lukaiMusuh(e, f.dmg, f.dari, null, null, { status: [AW().bintang.slow], keterangan: 'Jejak Bintang' });
      }
    }
  }
}

// ---------------- gambar ----------------
for (const j of ['zonaWaktu', 'akarHutan', 'jejakBintang']) EFEK_BAWAH.add(j);

function garisPetir(ax, ay, bx, by, warna, lebar, acakSeed) {
  const n = 6, titik = [[ax, ay]];
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  for (let i = 1; i < n; i++) { const o = Math.sin(i * 12.9898 + acakSeed) * 9; titik.push([ax + dx * i / n + nx * o, ay + dy * i / n + ny * o]); }
  titik.push([bx, by]);
  ctx.lineJoin = 'round';
  ctx.beginPath(); titik.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.strokeStyle = warna; ctx.lineWidth = lebar; ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = lebar * 0.35; ctx.stroke();
}
function gambarEfekWarisan(f, k) {
  const wkt = performance.now() / 1000, a = 1 - k;
  switch (f.jenis) {
    case 'petirLangit': { // Pendekar Badai: petir dari atas layar ke sasaran, cahaya di tanah
      const tinggi = 240, al = Math.min(1, a * 2);
      ctx.save(); ctx.globalAlpha = al;
      garisPetir(f.x + 18, f.y - tinggi, f.x, f.y - 4, '#fff178', 5, f.x * 0.37);
      garisPetir(f.x + 12, f.y - tinggi * 0.6, f.x - 14, f.y - tinggi * 0.25, '#fff7b0', 2.2, f.y);
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 30);
      g.addColorStop(0, 'rgba(255,250,200,0.8)'); g.addColorStop(1, 'rgba(255,240,120,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(f.x, f.y, 30, 15, 0, 0, TAU); ctx.fill();
      ctx.restore(); return true;
    }
    case 'lingkarMentari': { // Pendekar Mentari: gelombang cahaya melingkar dari Ksatria
      const r = f.r * (0.25 + 0.75 * k);
      ctx.save(); ctx.globalAlpha = a;
      const g = ctx.createRadialGradient(f.x, f.y, r * 0.6, f.x, f.y, r);
      g.addColorStop(0, 'rgba(255,240,170,0)'); g.addColorStop(1, 'rgba(255,240,170,0.45)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 2.5; ctx.stroke();
      for (let i = 0; i < 8; i++) { const s = i * TAU / 8 + k; gambarBintang(f.x + Math.cos(s) * r, f.y + Math.sin(s) * r, 3, '#fffbe0'); }
      ctx.restore(); return true;
    }
    case 'sambarWarisan':
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.8); garisPetir(f.ax, f.ay, f.bx, f.by, f.warna, 4, f.bx); ctx.restore(); return true;
    case 'badaiPutar': {
      const p = f.ikut; ctx.save(); ctx.globalAlpha = Math.min(1, a * 3);
      ctx.strokeStyle = 'rgba(120,150,255,0.55)'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) { const s = wkt * 7 + i * TAU / 3; ctx.beginPath(); ctx.arc(p.x, p.y, f.r * (0.55 + i * 0.2), s, s + 1.8); ctx.stroke(); }
      for (let i = 0; i < 2; i++) { const s = wkt * 9 + i * Math.PI; garisPetir(p.x, p.y, p.x + Math.cos(s) * f.r, p.y + Math.sin(s) * f.r * 0.8, '#fff178', 2.5, wkt * 30 + i); }
      ctx.restore(); return true;
    }
    case 'hembusBenteng':
      ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = '#d8fff0'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.4 + 0.6 * k), 0, TAU); ctx.stroke();
      for (let i = 0; i < 8; i++) { const s = i * TAU / 8 + k; const r0 = f.r * (0.3 + 0.6 * k); ctx.beginPath(); ctx.arc(f.x, f.y, r0, s, s + 0.4); ctx.strokeStyle = 'rgba(160,230,210,0.8)'; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.restore(); return true;
    case 'elang': { // elang menukik sepanjang lintasan
      const q = clamp(k * 1.2, 0, 1), x = lerp(f.ax, f.bx, q), y = lerp(f.ay, f.by, q) - Math.sin(q * Math.PI) * 18, sd = Math.atan2(f.by - f.ay, f.bx - f.ax);
      ctx.save(); ctx.globalAlpha = Math.min(1, a * 3);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(f.ax, f.ay); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.translate(x, y); ctx.rotate(sd); gambarElangKecil(Math.sin(wkt * 30) * 0.5, 1.3);
      ctx.restore(); return true;
    }
    case 'jejakBintang': {
      const panjang = Math.hypot(f.bx - f.ax, f.by - f.ay) || 1, buka = Math.min(1, f.t * f.laju / panjang);
      const bx = lerp(f.ax, f.bx, buka), by = lerp(f.ay, f.by, buka), al = Math.min(1, (f.tMax - f.t) / 0.6);
      ctx.save(); ctx.globalAlpha = 0.55 * al; ctx.lineCap = 'round';
      ctx.strokeStyle = '#3a4aa0'; ctx.lineWidth = f.lebar * 1.4; ctx.beginPath(); ctx.moveTo(f.ax, f.ay); ctx.lineTo(bx, by); ctx.stroke();
      ctx.strokeStyle = '#bfe0ff'; ctx.lineWidth = f.lebar * 0.6; ctx.stroke();
      ctx.globalAlpha = al;
      for (let i = 0; i < 6; i++) { const q = ((i / 6) + wkt * 0.3) % 1; if (q <= buka) gambarBintang(lerp(f.ax, f.bx, q), lerp(f.ay, f.by, q), 3.5, '#fff6c8'); }
      ctx.restore(); return true;
    }
    case 'akarHutan': {
      const al = Math.min(1, (f.tMax - f.t) / 0.6, f.t / 0.3);
      ctx.save(); ctx.globalAlpha = 0.85 * al;
      ctx.fillStyle = 'rgba(90,140,60,0.22)'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#4e7a32'; ctx.lineWidth = 2.5; ctx.setLineDash([3, 5]); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 7; i++) { // akar melingkar di tanah
        const s = i * TAU / 7, r1 = f.r * 0.85;
        ctx.beginPath(); ctx.moveTo(f.x + Math.cos(s) * 6, f.y + Math.sin(s) * 4);
        ctx.quadraticCurveTo(f.x + Math.cos(s + 0.5) * r1 * 0.6, f.y + Math.sin(s + 0.5) * r1 * 0.4, f.x + Math.cos(s + 0.3) * r1, f.y + Math.sin(s + 0.3) * r1 * 0.7); ctx.stroke();
      }
      ctx.strokeStyle = '#7fc95a'; ctx.lineWidth = 2.5; // akar menjangkau musuh yang terjerat
      for (const e of f.jerat) if (e.hidup && Math.hypot(e.x - f.x, e.y - f.y) < f.r * 1.4) {
        const mx = (f.x + e.x) / 2 + Math.sin(wkt * 3 + e.x) * 8, my = (f.y + e.y) / 2;
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.quadraticCurveTo(mx, my, e.x, e.y + e.r * 0.6); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(e.x, e.y + e.r * 0.6, e.r * 0.9, e.r * 0.35, 0, 0, TAU); ctx.stroke();
      }
      ctx.restore(); return true;
    }
    case 'zonaWaktu': {
      const al = Math.min(1, (f.tMax - f.t) / 0.6, f.t / 0.25);
      ctx.save(); ctx.globalAlpha = al;
      ctx.fillStyle = 'rgba(170,150,255,0.18)'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#c9b8ff'; ctx.lineWidth = 2.5; ctx.stroke();
      for (let i = 0; i < 12; i++) { const s = i * TAU / 12; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(s) * f.r * 0.86, f.y + Math.sin(s) * f.r * 0.86); ctx.lineTo(f.x + Math.cos(s) * f.r, f.y + Math.sin(s) * f.r); ctx.stroke(); }
      ctx.strokeStyle = '#efe8ff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; // jarum jam berputar pelan
      ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(wkt * 0.8) * f.r * 0.6, f.y + Math.sin(wkt * 0.8) * f.r * 0.6);
      ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(wkt * 0.15) * f.r * 0.38, f.y + Math.sin(wkt * 0.15) * f.r * 0.38); ctx.stroke();
      ctx.restore(); return true;
    }
    case 'jamWaktu': {
      const p = f.ikut; ctx.save(); ctx.globalAlpha = a;
      ctx.strokeStyle = '#d9ccff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, 20 + k * 160, 0, TAU); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 10 + k * 110, 0, TAU); ctx.stroke();
      ctx.restore(); return true;
    }
    case 'denyutMentari':
      ctx.save(); ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = 'rgba(255,240,170,0.25)'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.3 + 0.7 * k), 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffe58a'; ctx.lineWidth = 4; ctx.stroke();
      for (let i = 0; i < 8; i++) { const s = i * TAU / 8; gambarBintang(f.x + Math.cos(s) * f.r * k, f.y + Math.sin(s) * f.r * k, 3, '#fffbe0'); }
      ctx.restore(); return true;
  }
  return false;
}
// Elang kecil (asal = badan, menghadap +x). kepak -0.5..0.5, s = skala.
function gambarElangKecil(kepak, s) {
  ctx.save(); ctx.scale(s, s);
  ctx.fillStyle = '#7a5230';
  ctx.beginPath(); ctx.ellipse(0, 0, 7, 3.4, 0, 0, TAU); ctx.fill();
  for (const sisi of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(-4, sisi * (9 + kepak * 6), -10, sisi * (11 + kepak * 4)); ctx.lineTo(3, sisi * 2); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#f4ead8'; ctx.beginPath(); ctx.arc(6, 0, 2.8, 0, TAU); ctx.fill();
  ctx.fillStyle = '#f2b632'; ctx.beginPath(); ctx.moveTo(8.5, -1); ctx.lineTo(11, 0); ctx.lineTo(8.5, 1); ctx.fill();
  ctx.restore();
}
function gambarPeluruWarisan(b) {
  const a = Math.atan2(b.vy, b.vx), wkt = performance.now() / 1000;
  if (b.jenis === 'serpihBintang') { gambarBintang(b.x, b.y, 5.5, '#fff1a8'); gambarBintang(b.x, b.y, 2.6, '#ffffff'); return true; }
  if (b.jenis === 'panahBintang') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    ctx.fillStyle = 'rgba(150,190,255,0.4)'; ctx.beginPath(); ctx.ellipse(-8, 0, 22, 9, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#2c3a80'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(10, 0); ctx.stroke();
    ctx.strokeStyle = '#cfe6ff'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.restore();
    gambarBintang(b.x, b.y, 9, '#fff1a8'); gambarBintang(b.x, b.y, 4.5, '#ffffff');
    return true;
  }
  if (b.jenis === 'naga') {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
    for (let i = 4; i >= 0; i--) { ctx.fillStyle = i ? 'rgba(80,150,255,' + (0.9 - i * 0.15) + ')' : '#bfe6ff'; ctx.beginPath(); ctx.arc(-i * 7, Math.sin(wkt * 14 + i) * 3, 7 - i * 0.9, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#1f3c8a'; ctx.beginPath(); ctx.arc(3, -2, 1.6, 0, TAU); ctx.fill();
    ctx.restore(); return true;
  }
  return false;
}
// Hiasan Warisan di sekitar pemain (setelah badan digambar).
function gambarPemainWarisan(p, wkt) {
  if (p.naga && p.naga.siap) { // naga api mengorbit (badan beruas mengikuti kepala)
    const o = AW().naga.orbit, n = p.naga;
    for (let i = 5; i >= 0; i--) {
      const s = n.sudut - i * 0.28, x = p.x + Math.cos(s) * o, y = p.y - 4 + Math.sin(s) * o * 0.7;
      ctx.fillStyle = i ? 'rgba(70,140,255,' + (0.85 - i * 0.12) + ')' : '#cdeaff';
      ctx.beginPath(); ctx.arc(x, y, 6 - i * 0.7, 0, TAU); ctx.fill();
    }
    const q = posNaga(p); ctx.fillStyle = '#163a86'; ctx.beginPath(); ctx.arc(q.x + 1.5, q.y - 1.5, 1.3, 0, TAU); ctx.fill();
  } else if (p.fitur.has('naga') && p.naga) gambarSiapPasif(p.x, p.y + 18, p.naga.kembali, AW().naga.kembali, '#8fd0ff');
  if (p.kubahT > 0) { // kubah pelindung Penjaga Benteng: angin berputar di tepi
    const R = AW().benteng.kubah, al = Math.min(1, p.kubahT / 0.5);
    ctx.save(); ctx.globalAlpha = al;
    ctx.fillStyle = 'rgba(190,240,225,0.16)'; ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(120,200,180,0.55)'; ctx.lineWidth = 1.5; ctx.stroke(); // tepi tipis, angin di tepi = penanda
    ctx.strokeStyle = '#e8fff6'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) { const s = wkt * 2.2 + i * TAU / 6; ctx.beginPath(); ctx.arc(p.x, p.y, R - 4, s, s + 0.45); ctx.stroke(); }
    ctx.restore();
  }
  if (!p.tumbang && dalamKubah(p)) { // perisai kubah Penjaga Benteng di badan tiap anggota tim di dalamnya (damage berkurang)
    ctx.save(); ctx.fillStyle = 'rgba(200,255,235,0.2)'; ctx.strokeStyle = 'rgba(235,255,248,0.85)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(p.x, p.y - 3, p.r + 6, 0, TAU); ctx.fill(); ctx.stroke();
    const sx = p.x + p.r + 2, sy = p.y - p.r - 6; // lencana perisai kecil
    ctx.fillStyle = '#7fd8bf'; ctx.beginPath(); ctx.moveTo(sx - 4, sy - 4); ctx.lineTo(sx + 4, sy - 4); ctx.lineTo(sx + 4, sy); ctx.quadraticCurveTo(sx, sy + 6, sx - 4, sy); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
  }
  if (p.badaiHijauT > 0) { // awan badai hijau kecil di atas Druid
    ctx.save(); ctx.globalAlpha = Math.min(1, p.badaiHijauT);
    ctx.strokeStyle = 'rgba(140,255,130,0.45)'; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -wkt * 30; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(p.x, p.y, AW().druid.rBadai, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(90,120,95,0.75)';
    for (const [dx, r] of [[-9, 7], [0, 9], [9, 7]]) { ctx.beginPath(); ctx.arc(p.x + dx, p.y - 38, r, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
}

// Rupa Warisan (selain Pendekar Mentari yang ada di GAMBAR_PERAN.ksatria). Warna badan lewat WARNA_BADAN_WARISAN;
// lapisan: 'belakang' (sebelum badan), 'kepala' (setelah kepala). Koordinat tokoh chibi (gambarPahlawan).
Object.assign(WARNA_BADAN_WARISAN.ksatria, { AS: '#3c4f9a', DS: '#5f8f7a' });
WARNA_BADAN_WARISAN.pemanah = { AD: '#6a4a2c', AS: '#2c3a7a', DS: '#2f6a34' };
WARNA_BADAN_WARISAN.penyihir = { AD: '#8a2a2a', AS: '#1f2a5c', DS: '#8c8aa8' };
WARNA_BADAN_WARISAN.penyembuh = { AD: '#fbf3dc', AS: '#2f6a3a', DS: '#e8f6ff' };
const RUPA_WARISAN = {
  ksatria: {
    AS: { kepala() { // jambul petir
      ctx.fillStyle = '#fff178'; ctx.strokeStyle = '#8a5a1a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-2, -26); ctx.lineTo(3, -20); ctx.lineTo(0, -20); ctx.lineTo(3, -14); ctx.lineTo(-3, -21); ctx.lineTo(0, -21); ctx.closePath(); ctx.fill(); ctx.stroke();
    } },
    DS: { belakang() { // jubah zamrud bertepi angin
      ctx.fillStyle = '#2f6d58'; ctx.beginPath(); ctx.moveTo(-11, -3); ctx.lineTo(11, -3); ctx.lineTo(15, 16); ctx.lineTo(-15, 16); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c9f5e6'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-14, 12); ctx.quadraticCurveTo(-6, 9, 0, 13); ctx.quadraticCurveTo(6, 17, 14, 12); ctx.stroke();
    } },
  },
  pemanah: {
    AD: { kepala(h, kanan) { // elang di bahu
      ctx.save(); ctx.translate(-kanan * 11, -4); ctx.rotate(-Math.PI / 2); gambarElangKecil(0.2 * Math.sin(performance.now() / 160), 0.85); ctx.restore();
    } },
    AS: { kepala() { for (const [x, y] of [[-5, -15], [4, -18], [0, -11]]) gambarBintang(x, y, 2.6, '#fff1a8'); } },
    DS: { belakang() { for (const [x, y, a] of [[-11, 2, -0.9], [11, 2, 0.9], [-9, 12, -0.3], [9, 12, 0.3], [0, 15, 1.5], [0, -3, 1.6]]) gambarDaun(x, y, 8, a, '#4e9a3a'); } },
  },
  penyihir: {
    AD: { belakang() { // ekor naga merah di jubah
      ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.quadraticCurveTo(-14, 14, -12, 2); ctx.stroke();
      ctx.fillStyle = '#ffb03a'; ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(-15, -3); ctx.lineTo(-9, -1); ctx.fill();
    } },
    AS: { kepala() { for (const [x, y] of [[-6, -16], [5, -22], [-1, -27]]) gambarBintang(x, y, 2.4, '#ffe9a0'); } },
    DS: { kepala(h, kanan) { // jam pasir di topi
      ctx.save(); ctx.translate(kanan * 6, -17);
      ctx.fillStyle = '#efe8ff'; ctx.strokeStyle = '#6a5a9a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-3, -4); ctx.lineTo(3, -4); ctx.lineTo(-3, 4); ctx.lineTo(3, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.moveTo(-1.5, 2.6); ctx.lineTo(1.5, 2.6); ctx.lineTo(0, 0.6); ctx.fill();
      ctx.restore();
    } },
  },
  penyembuh: {
    AD: { kepala() { // lingkar matahari di belakang kepala
      ctx.save(); ctx.translate(0, -10); ctx.strokeStyle = 'rgba(242,182,50,0.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 13, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      for (let i = 0; i < 7; i++) { const s = Math.PI * (1.1 + i * 0.13); ctx.beginPath(); ctx.moveTo(Math.cos(s) * 14, Math.sin(s) * 14); ctx.lineTo(Math.cos(s) * 18, Math.sin(s) * 18); ctx.stroke(); }
      ctx.restore();
    } },
    AS: { kepala() { // tanduk ranting
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 5, -16); ctx.lineTo(sx * 9, -24); ctx.moveTo(sx * 8, -21); ctx.lineTo(sx * 12, -22); ctx.stroke(); }
      gambarDaun(-9, -24, 3, -0.6, '#9dff8a'); gambarDaun(9, -24, 3, 0.6, '#9dff8a');
    } },
    DS: { belakang() { // sayap peri transparan
      const kepak = Math.sin(performance.now() / 120) * 0.15;
      ctx.fillStyle = 'rgba(200,240,255,0.55)'; ctx.strokeStyle = 'rgba(120,180,220,0.9)'; ctx.lineWidth = 1;
      for (const sx of [-1, 1]) {
        ctx.save(); ctx.rotate(sx * kepak);
        ctx.beginPath(); ctx.ellipse(sx * 12, -4, 9, 5, sx * -0.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(sx * 10, 5, 6, 3.5, sx * 0.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    } },
  },
};
// Dipanggil gambarPahlawan; lapisan = 'belakang' | 'kepala'.
function gambarRupaWarisan(peranId, lapisan, hadap, kanan) {
  if (!punyaWarisan(RUPA.lv)) return;
  const r = RUPA_WARISAN[peranId]?.[RUPA.lv.warisan];
  if (r && r[lapisan]) r[lapisan](hadap, kanan);
}
