'use strict';
// =====================================================================
// data-aturan.js — tingkat kesulitan dan upgrade.
// =====================================================================

// Pengali per kesulitan. "Mudah" = nilai dasar (versi pertama game).
//   nyawa/jumlah : musuh lebih tebal / lebih banyak
//   dmg          : kerusakan yang diterima pemain
//   siap         : lama telegraf musuh (kecil = lebih cepat menyerang)
//   bangkit      : lama membangkitkan teman
const KESULITAN = {
  mudah:  { nama: 'Mudah',  nyawa: 1,    jumlah: 1,    dmg: 1,   siap: 1,    bangkit: 1 },
  normal: { nama: 'Normal', nyawa: 1.35, jumlah: 1.25, dmg: 1.5, siap: 0.9,  bangkit: 1.2 },
  sulit:  { nama: 'Sulit',  nyawa: 1.7,  jumlah: 1.5,  dmg: 2,   siap: 0.8,  bangkit: 1.5 },
};
const URUT_KESULITAN = Object.keys(KESULITAN);
function KES() { return KESULITAN[G.kesulitan] || KESULITAN.mudah; }
// Lama ancang-ancang serangan musuh setelah pengali kesulitan.
function siapM(sd) { return sd.siap * KES().siap; }

// Upgrade: dipilih tiap pemain sebelum bos (dan di awal level bila mulai
// langsung dari level > 1). Disimpan per slot sebagai daftar id (G.upgrade),
// jadi tetap berlaku walau pemain ganti peran di level berikutnya.
// p.kuat = { dmg, hp, skill } adalah pengali yang dibaca kode serangan.
const UPGRADE = {
  ofensif:  { nama: 'Ofensif',  ikon: '⚔️', ket: 'Serangan +25%',          warna: '#ff7a4a', terapkan: p => { p.kuat.dmg += 0.25; } },
  defensif: { nama: 'Defensif', ikon: '🛡️', ket: 'Nyawa +30%',             warna: '#4a8aff', terapkan: p => { p.kuat.hp += 0.3; } },
  skill:    { nama: 'Skill',    ikon: '✨', ket: 'Skill lebih kuat & sering', warna: '#b05ae8', terapkan: p => { p.kuat.skill += 0.3; } },
};
const URUT_UPGRADE = Object.keys(UPGRADE);

// Hitung ulang pengali pemain dari daftar upgrade-nya. Nyawa yang bertambah
// langsung ikut terisi.
function pasangKuat(p, daftar) {
  const hpLama = p.hpMax;
  p.kuat = { dmg: 1, hp: 1, skill: 1 };
  for (const id of daftar) UPGRADE[id].terapkan(p);
  p.hpMax = Math.round(p.d.hp * p.kuat.hp);
  if (hpLama) p.hp = Math.min(p.hpMax, p.hp + Math.max(0, p.hpMax - hpLama));
  else p.hp = p.hpMax;
}
