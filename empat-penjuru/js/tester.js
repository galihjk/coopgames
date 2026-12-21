'use strict';
// Arena latihan memakai entitas dan jam tempur yang sama dengan kampanye.

const LABEL_EFEK_TESTER = {
  damage: 'Damage', stun: 'Stun', slow: 'Slow', root: 'Root', heal: 'Heal',
  blok: 'Tertahan', tumbang: 'Tumbang', bangkit: 'Bangkit', progres: 'Progres bangkit',
  aksiBos: 'Aksi bos', skip: 'Skip Wave',
};
const ANGKA_TESTER = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
const WAKTU_TESTER = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const JATAH_LOG_TESTER = 180;
let uiTester = null;

function petaArenaTester(medan) {
  const w = 22, h = 15;
  return Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => {
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1) return '#';
    if (x === 8 && y === 7) return 'S';
    if (medan === 'karang' && x === 13 && y >= 4 && y <= 8) return 'r';
    if (medan === 'karang' && y >= 10 && x >= 14 && x <= 17) return '~';
    return (x + y * 3) % 19 === 0 ? ',' : '.';
  }).join(''));
}

function mulaiArenaTester(setelan) {
  const arenaDummy = !LEVEL[setelan.level];
  G.levelIdx = arenaDummy ? 0 : setelan.level;
  if (arenaDummy) muatLevel(0, { nama: 'Arena Tester', peta: petaArenaTester(setelan.medan), zona: [] });
  else muatLevel(G.levelIdx);
  L.tester = {
    arenaDummy, nomorLawan: 0, waktuBangkit: setelan.waktuBangkit, laju: 1, jeda: false, log: [], revisi: 0,
    total: { damage: 0, hit: 0, heal: 0 },
  };
  L.catatTempur = catatTempurTester;
  G.kontrol = ['kb1', ...[0, 1, 2].map(i => i < setelan.kawan.length ? 'bot' : 'kosong')];
  G.peran = [setelan.peran, ...setelan.kawan];
  G.kesulitan = setelan.kesulitan;
  G.mode = 'main';
  G.waktu = G.goyang = G.mulaiT = G.kalahT = G.menangT = G.upgradeT = G.lambatT = G.kilat = 0;
  G.banner = G.fokus = G.sinema = G.cerita = G.up = G.kartuBos = null;
  segarkanSlot();
  KB.clear();
  const p = buatPemain(0, setelan.peran, false, setelan.upgrade);
  Object.assign(p, L.mulai, { hadap: 0, skillCd: 0 });
  tim.push(p);
  const posisiKawan = [[-45, -57], [-45, 57], [-96, 0]];
  const kawanAktif = !arenaDummy || setelan.kawanAktif;
  setelan.kawan.forEach((peran, i) => {
    const kawan = buatPemain(i + 1, peran, kawanAktif, lvKosong());
    const [dx, dy] = posisiKawan[i];
    Object.assign(kawan, { x: p.x + dx, y: p.y + dy, hadap: 0, dummyPasif: !kawanAktif });
    tim.push(kawan);
  });
  if (!arenaDummy) {
    taruhTim(L.mulai);
    aturKameraTester();
    return;
  }
  const posisiLawan = [[0, 0], [42, -79], [42, 79], [166, 0], [180, -85], [180, 85], [261, -36], [261, 47]];
  setelan.lawan.forEach((jenis, i) => {
    const [dx, dy] = posisiLawan[i];
    const x = p.x + Math.max(52, p.r + MUSUH[jenis].r + 9) + dx, y = p.y + dy;
    const posisi = titikBebasDekat(x, y, MUSUH[jenis].r);
    const e = buatMusuh(jenis, posisi.x, posisi.y, KES().nyawa);
    Object.assign(e, { muncul: 0, hadap: Math.PI, dummyPasif: !setelan.lawanAktif });
    musuh.push(e);
  });
  aturKameraTester();
}

// Adegan pembuka untuk Uji Level (pilihan "Putar cerita" di panel). Tanpa pilihan itu tester langsung bertarung.
function mulaiCeritaPembukaTester(idx) {
  const adegan = idx === 0 ? CERITA.prolog : CERITA.peta[idx + 1];
  if (adegan) mulaiCerita(adegan);
}

function aturKameraTester() {
  if (!L?.tester) return;
  if (!L.tester.arenaDummy) { aturKamera(true); return; }
  cam.x = L.w * T / 2; cam.y = L.h * T / 2;
  cam.z = Math.min(W / (L.w * T), H / (L.h * T));
}

function namaTester(o) {
  if (!o) return 'Arena';
  if (typeof o === 'string') return o;
  return kodeTokohTester(o) + ' ' + o.d.nama;
}

function kodeTokohTester(o) {
  return o.slot == null ? 'L' + o.nomorTester : 'P' + (o.slot + 1);
}

function gambarLabelTester(o) {
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  teksTepi(kodeTokohTester(o), o.x, o.y + o.r + 13, '#fff9e5', '#24372c', 3);
}

function catatTempurTester(jenis, dari, sasaran, nilai, keterangan) {
  const t = L.tester;
  if (jenis === 'tumbang') sasaran.bangkitTesterPada = G.waktu + t.waktuBangkit;
  if (jenis === 'damage' && sasaran.slot == null && dari?.slot != null) {
    t.total.damage += nilai;
    t.total.hit++;
  }
  if (jenis === 'heal' && dari?.slot != null) t.total.heal += nilai;
  t.log.push({ waktu: G.waktu, jenis, dari: namaTester(dari), sasaran: namaTester(sasaran), nilai, keterangan });
  if (t.log.length > JATAH_LOG_TESTER) t.log.shift();
  t.revisi++;
}

function updateArenaTester() {
  for (const p of tim) {
    if (p.tumbang && G.waktu >= p.bangkitTesterPada) bangkitkanPemain(p, 1, 1, null, 'Otomatis');
  }
}

function bisaSkipWaveTester() {
  if (!L?.tester || G.mode !== 'main' || G.menangT > 0) return false;
  if (L.tahan && !L.tahan.selesai) return true; // Lv11: melewati fase Tahan (perbatasan.js)
  return L.tester.arenaDummy ? musuh.some(e => e.hidup) : L.zonaAktif >= 0;
}

function skipWaveTester() {
  if (!bisaSkipWaveTester()) return null;
  if (L.tahan && !L.tahan.selesai) {
    selesaiTahan();
    L.catatTempur('skip', null, 'Fase Tahan', 0, 'Fase Tahan dilewati.');
    return 'Fase Tahan dilewati.';
  }
  const zona = L.zona[L.zonaAktif], namaGelombang = zona ? 'Gelombang ' + (L.gel + 1) : 'Lawan dummy';
  // Gelombang yang sedang menunggu spawn tetap melewati jalur kelahiran normal,
  // sehingga bos yang belum muncul juga menjalankan resolver kemenangan yang sama.
  if (zona && L.gelT > 0) {
    L.gelT = 0;
    panggilGelombang();
  }
  const lawan = musuh.filter(e => e.hidup);
  const bos = lawan.find(e => e.d.bos);
  for (const e of lawan) {
    e.hp = 0;
    kalahkanMusuh(e);
  }
  musuh = []; bahaya = []; peluru = []; jadwal = [];
  efek = efek.filter(f => f.jenis !== 'perangkap' && f.jenis !== 'lemparPerangkap');
  const pesan = bos ? bos.d.nama + ' dikalahkan.' : namaGelombang + ' dilewati.';
  L.catatTempur('skip', null, bos || namaGelombang, lawan.length, pesan);
  if (zona) updateAlur(0);
  return pesan;
}

// Uji Level (bukan arena dummy) yang masih punya level sesudahnya: tombol "Level berikutnya" aktif.
function adaLevelBerikutTester() {
  return !!L?.tester && !L.tester.arenaDummy && G.levelIdx + 1 < LEVEL.length;
}

function statusGelombangTester() {
  if (G.mode === 'akhir') return adaLevelBerikutTester() ? 'Level selesai · tekan "Level berikutnya ▶"' : 'Level selesai';
  if (G.menangT > 0 || (L.zona.length && L.zona.every(z => z.status === 'beres'))) return 'Level selesai';
  if (L.tester.arenaDummy) return musuh.some(e => e.hidup) ? 'Gelombang dummy' : 'Arena kosong';
  const z = L.zona[L.zonaAktif];
  if (z) return z.bos ? 'Gelombang bos' : 'Gelombang ' + (L.gel + 1) + ' / ' + z.gelombang.length;
  return zonaTuguMenunggu() >= 0 ? 'Dekati Tugu Segel untuk memulai gelombang bos' : 'Masuk zona untuk memulai gelombang';
}

function jedaArenaTester(jeda) {
  L.tester.jeda = jeda;
  lepasSemuaJari();
  KB.clear();
  if (uiTester) {
    uiTester.jeda.textContent = jeda ? 'Lanjut' : 'Jeda';
    uiTester.jeda.setAttribute('aria-pressed', String(jeda));
    uiTester.pakaiSkill.disabled = jeda;
  }
}

function efekArenaTester(sasaran, jenis) {
  if (jenis === 'damage') {
    if (sasaran.slot == null) lukaiMusuh(sasaran, 35);
    else lukaiPemain(sasaran, 35, sasaran.x + 40, sasaran.y, 0);
  } else if (jenis === 'tumbang') {
    if (sasaran.slot != null) tumbangkanPemain(sasaran);
  } else if (jenis === 'heal') {
    if (!sasaran.tumbang) pulihkanTeman(null, sasaran, sasaran.hpMax);
  } else if (jenis === 'stun' || jenis === 'slow') {
    const slow = jenis === 'slow';
    if (!beriStatus(sasaran, jenis, slow ? 2 : 1, slow ? 0.5 : undefined)) {
      L.catatTempur('blok', null, sasaran, null, LABEL_EFEK_TESTER[jenis] + ' ditolak');
    }
  }
}

function opsiTester(select, pilihan, awal = select.value) {
  const opsi = pilihan.map(([nilai, nama]) => {
    const o = document.createElement('option'); o.value = nilai; o.textContent = nama;
    return o;
  });
  select.replaceChildren(...opsi);
  if (pilihan.some(([nilai]) => String(nilai) === String(awal))) select.value = awal;
}

function daftarSelectTester(wadah, konfigurasi, pilihanSebelum = []) {
  const select = konfigurasi.map(({ label, opsi, awal }, i) => {
    const el = document.createElement('select');
    opsiTester(el, opsi, pilihanSebelum[i] ?? awal);
    const pembungkus = document.createElement('label');
    pembungkus.append(label, el);
    return { el, pembungkus };
  });
  wadah.replaceChildren(...select.map(s => s.pembungkus));
  return select.map(s => s.el);
}

function nilaiWaktuTester(e) {
  const { jenis, nilai, keterangan } = e;
  if (jenis === 'slow') return ANGKA_TESTER.format((1 - keterangan) * 100) + '% · ' + ANGKA_TESTER.format(nilai) + ' dtk';
  if (jenis === 'stun' || jenis === 'root') return ANGKA_TESTER.format(nilai) + ' dtk';
  if (jenis === 'progres') return '+' + ANGKA_TESTER.format(nilai * 100) + '%';
  if (nilai == null) return keterangan || '—';
  return ANGKA_TESTER.format(nilai) + (keterangan ? ' · ' + keterangan : '');
}

function statusTokohTester(o) {
  const s = o.status;
  const status = [];
  if (o.tumbang) status.push('tumbang, auto ' + ANGKA_TESTER.format(Math.max(0, o.bangkitTesterPada - G.waktu)) + ' dtk');
  if (s?.stun > 0) status.push('stun ' + ANGKA_TESTER.format(s.stun) + ' dtk');
  const laju = s?.slow.reduce((n, efek) => efek.t > 0 ? Math.min(n, efek.laju) : n, 1) ?? 1;
  if (laju < 1) status.push('slow ' + ANGKA_TESTER.format((1 - laju) * 100) + '%');
  if (s?.root > 0) status.push('root ' + ANGKA_TESTER.format(s.root) + ' dtk');
  if (o.perisai > 0) status.push('shield ' + ANGKA_TESTER.format(o.perisai));
  if (o.slot === 0 && !o.tumbang) status.push(o.skillCd > 0 ? 'skill ' + ANGKA_TESTER.format(o.skillCd) + ' dtk' : 'skill siap');
  return namaTester(o) + ' · ' + Math.ceil(o.hp) + '/' + o.hpMax + ' HP' + (status.length ? ' · ' + status.join(' · ') : '');
}

function gambarPanelTester(paksa = false) {
  if (!uiTester) return;
  const t = L.tester, kini = performance.now();
  if (!paksa && kini < uiTester.renderLagi) return;
  uiTester.renderLagi = kini + 125;
  uiTester.skip.disabled = !bisaSkipWaveTester();
  const lanjut = adaLevelBerikutTester();
  uiTester.lanjut.disabled = !lanjut;
  uiTester.lanjut.classList.toggle('tombol-tester-utama', lanjut && G.mode === 'akhir');
  uiTester.jeda.disabled = G.mode !== 'main';
  const petunjuk = document.getElementById('testerPetunjuk');
  if (petunjuk) petunjuk.hidden = G.mode === 'cerita'; // jangan menumpuk kotak dialog adegan
  uiTester.pakaiSkill.disabled = t.jeda || G.mode !== 'main';
  const gelombang = statusGelombangTester();
  if (uiTester.gelombang.textContent !== gelombang) uiTester.gelombang.textContent = gelombang;
  const angka = uiTester.angka;
  angka[0].textContent = ANGKA_TESTER.format(t.total.damage);
  angka[1].textContent = ANGKA_TESTER.format(t.total.hit);
  angka[2].textContent = ANGKA_TESTER.format(t.total.heal);
  const tokoh = [...tim, ...musuh.filter(e => e.hidup)];
  const daftar = tokoh.map(o => [kodeTokohTester(o), namaTester(o)]);
  const daftarKunci = daftar.map(([id]) => id).join(',');
  if (daftarKunci !== uiTester.daftarKunci) {
    const sasaran = uiTester.sasaran.value;
    const awal = sasaran === 'tim' || daftar.some(([id]) => id === sasaran) ? sasaran : 'P1';
    opsiTester(uiTester.sasaran, [['tim', 'Seluruh tim'], ...daftar], awal);
    uiTester.daftarKunci = daftarKunci;
  }
  uiTester.status.replaceChildren(...tokoh.map(o => {
    const item = document.createElement('li');
    item.textContent = statusTokohTester(o);
    return item;
  }));
  if (!paksa && uiTester.revisi === t.revisi) return;
  uiTester.revisi = t.revisi;
  const filter = uiTester.filter.value, baris = [];
  for (let i = t.log.length - 1; i >= 0 && baris.length < 60; i--) {
    const e = t.log[i];
    if (filter && e.jenis !== filter) continue;
    const tr = document.createElement('tr');
    tr.className = 'uji-' + e.jenis;
    for (const isi of [WAKTU_TESTER.format(e.waktu), LABEL_EFEK_TESTER[e.jenis], e.dari + ' → ' + e.sasaran, nilaiWaktuTester(e)]) {
      tr.insertCell().textContent = isi;
    }
    baris.push(tr);
  }
  if (!baris.length) {
    const tr = document.createElement('tr'), td = tr.insertCell();
    td.colSpan = 4; td.textContent = filter ? 'Belum ada efek ini.' : 'Belum ada peristiwa tempur.';
    baris.push(tr);
  }
  uiTester.log.replaceChildren(...baris);
}

function pasangArenaTester() {
  const $ = id => document.getElementById('tester' + id);
  const peran = URUT_PERAN.map(id => [id, PERAN[id].nama]);
  const jenis = Object.keys(MUSUH).map(id => [id, MUSUH[id].nama]);
  const jumlah = n => Array.from({ length: n + 1 }, (_, i) => [i, i]);
  const wadah = document.getElementById('bidangArena');
  document.documentElement.classList.add('mode-tester');
  document.body.classList.add('mode-tester');
  tampil('menu', false);
  tampil('tester', true);
  bidangKanvas = wadah;
  wadah.prepend(cv);
  cv.tabIndex = 0;
  cv.setAttribute('aria-label', 'Kanvas arena uji');
  ubahUkuran();
  new ResizeObserver(() => { ubahUkuran(); aturKameraTester(); }).observe(wadah);
  Snd.atur(false, simpanan.efek !== false);
  uiTester = {
    jeda: $('Jeda'), pakaiSkill: $('PakaiSkill'), skip: $('SkipWave'), lanjut: $('LanjutLevel'), gelombang: $('Gelombang'),
    filter: $('Filter'), status: $('Status'), log: $('Log'), sasaran: $('Sasaran'), renderLagi: 0,
  };
  uiTester.angka = ['Damage tim', 'Hit ke lawan', 'Heal tim'].map(nama => {
    const grup = document.createElement('div'), label = document.createElement('dt'), angka = document.createElement('dd');
    label.textContent = nama;
    grup.append(label, angka);
    $('Ringkasan').append(grup);
    return angka;
  });
  opsiTester($('Peran'), peran, 'ksatria');
  const levelUji = LEVEL.map((d, i) => [i, 'Uji Level ' + (i + 1) + ' · ' + d.nama]);
  opsiTester($('Level'), [['', 'Arena dummy'], ...levelUji], '');
  opsiTester($('Kesulitan'), URUT_KESULITAN.map(id => [id, KESULITAN[id].nama]), 'mudah');
  opsiTester($('JumlahLawan'), jumlah(8), 1);
  opsiTester($('JumlahKawan'), jumlah(3), 1);
  opsiTester($('Filter'), [['', 'Semua efek'], ...Object.entries(LABEL_EFEK_TESTER)], '');

  let upgrade = [], lawan = [], kawan = [];
  function isiUpgrade(awal = [2, 0, 0, '']) {
    const pr = $('Peran').value;
    upgrade = daftarSelectTester($('Upgrade'), [...URUT_JALUR.map((j, i) => ({
      label: JALUR[j].nama, awal: awal[i],
      opsi: [[0, 'Lv0'], ...UPGRADE[pr][j].map((u, n) => [n + 1, 'Lv' + (n + 1) + ' · ' + u.nama])],
    })), { // Warisan Legenda: kedua jalur pasangannya otomatis Lv3 saat mulai (syarat Warisan)
      label: 'Warisan', awal: awal[3] ?? '',
      opsi: [['', 'Tanpa'], ...URUT_WARISAN.map(j => [j, WARISAN[pr][j].nama + ' (' + PASANGAN_WARISAN[j].map(x => JALUR[x].nama).join('+') + ')' + (WARISAN[pr][j].fitur ? '' : ' · belum aktif')])],
    }]);
  }
  function isiLawan() {
    lawan = daftarSelectTester($('JenisLawan'), Array.from({ length: Number($('JumlahLawan').value) },
      (_, i) => ({ label: 'Lawan ' + (i + 1), opsi: jenis, awal: 'goblin' })), lawan.map(s => s.value));
  }
  function isiKawan() {
    kawan = daftarSelectTester($('PeranKawan'), Array.from({ length: Number($('JumlahKawan').value) },
      (_, i) => ({ label: 'Kawan ' + (i + 1), opsi: peran, awal: 'ksatria' })), kawan.map(s => s.value));
  }
  isiUpgrade(); isiLawan(); isiKawan();
  $('Peran').addEventListener('change', () => isiUpgrade(upgrade.map(s => s.value)));
  $('JumlahLawan').addEventListener('change', isiLawan);
  $('JumlahKawan').addEventListener('change', isiKawan);
  $('Level').addEventListener('change', () => {
    const ujiLevel = $('Level').value !== '';
    $('AturLawan').hidden = ujiLevel;
    $('AturMedan').hidden = ujiLevel;
    $('AturPerilakuKawan').hidden = ujiLevel;
    $('AturCerita').hidden = !ujiLevel;
  });

  function mulai() {
    mulaiArenaTester({
      level: $('Level').value === '' ? null : Number($('Level').value),
      peran: $('Peran').value, kesulitan: $('Kesulitan').value, medan: $('Medan').value,
      upgrade: (() => {
        const lv = { ...Object.fromEntries(URUT_JALUR.map((j, i) => [j, Number(upgrade[i].value)])), warisan: upgrade[3].value || null };
        if (lv.warisan) for (const j of PASANGAN_WARISAN[lv.warisan]) lv[j] = 3;
        return lv;
      })(),
      lawan: lawan.map(s => s.value), kawan: kawan.map(s => s.value),
      lawanAktif: $('PerilakuLawan').value === 'aktif', kawanAktif: $('PerilakuKawan').value === 'aktif',
      waktuBangkit: Number($('WaktuBangkit').value),
    });
    const p = pemainSlot(0);
    const build = URUT_JALUR.filter(j => p.lv[j]).map(j => JALUR[j].nama + ' Lv' + p.lv[j]);
    if (punyaWarisan(p.lv)) build.push(gayaUpgrade(p.lv.warisan).ikon + ' ' + WARISAN[p.peranId][p.lv.warisan].nama);
    const skenario = L.tester.arenaDummy ? musuh.length + ' lawan dummy' : L.def.nama;
    $('Skenario').textContent = [p.d.nama, ...build, skenario, (tim.length - 1) + ' kawan'].join(' · ');
    L.tester.laju = Number($('Laju').value);
    uiTester.daftarKunci = null;
    $('Sasaran').replaceChildren();
    $('UmpanBalik').textContent = '';
    jedaArenaTester(false);
    // Uji Level + "Putar cerita": adegan pembuka yang sama dengan MULAI dari menu (prolog Level 1, peta perjalanan lainnya)
    L.tester.putarCerita = !L.tester.arenaDummy && $('Cerita').checked; // juga persinggahan istana setelah bos (main.js)
    if (L.tester.putarCerita) mulaiCeritaPembukaTester(G.levelIdx);
    gambarPanelTester(true);
  }
  function fokusArena() { cv.focus({ preventScroll: true }); }
  $('Form').addEventListener('submit', e => {
    e.preventDefault();
    Snd.siap(); mulai();
    $('Pengaturan').open = false;
    fokusArena();
  });
  $('Jeda').addEventListener('click', () => { jedaArenaTester(!L.tester.jeda); fokusArena(); });
  $('SkipWave').addEventListener('click', () => {
    const hasil = skipWaveTester();
    if (!hasil) return;
    $('UmpanBalik').textContent = hasil;
    gambarPanelTester(true);
    fokusArena();
  });
  // Pindah ke Uji Level berikutnya dengan pengaturan yang sama (peran, upgrade, kawan, "Putar cerita").
  // Dengan "Putar cerita", adegan peta level itu diputar, jadi cerita bisa diikuti level demi level.
  $('LanjutLevel').addEventListener('click', () => {
    if (!adaLevelBerikutTester()) return;
    $('Level').value = String(G.levelIdx + 1);
    Snd.siap(); mulai();
    $('UmpanBalik').textContent = 'Lanjut ke ' + L.def.nama + '.';
    fokusArena();
  });
  $('Laju').addEventListener('change', e => { L.tester.laju = Number(e.target.value); fokusArena(); });
  $('PakaiSkill').addEventListener('click', () => { Snd.siap(); MINTA_SKILL[0] = true; fokusArena(); });
  $('SiapSkill').addEventListener('click', () => {
    pemainSlot(0).skillCd = 0;
    $('UmpanBalik').textContent = 'Skill P1 siap.';
    fokusArena();
  });
  $('Aksi').addEventListener('submit', e => {
    e.preventDefault();
    Snd.siap();
    const kunci = $('Sasaran').value, efek = $('Efek').value;
    const sasaran = kunci === 'tim' ? tim : [...tim, ...musuh].filter(o => kodeTokohTester(o) === kunci);
    if (efek === 'tumbang' && sasaran.some(o => o.slot == null)) {
      $('UmpanBalik').textContent = L.tester.arenaDummy ? 'Lawan dummy dikunci di 1 HP.' : 'Gunakan Skip Wave untuk melewati gelombang.';
      return;
    }
    for (const o of sasaran) efekArenaTester(o, efek);
    $('UmpanBalik').textContent = 'Aksi dijalankan. Lihat HP dan catatan tempur.';
    gambarPanelTester(true);
    fokusArena();
  });
  $('HapusLog').addEventListener('click', () => {
    L.tester.log.length = 0; L.tester.revisi++;
    gambarPanelTester(true);
  });
  $('Filter').addEventListener('change', () => gambarPanelTester(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) jedaArenaTester(true); });
  mulai();
}
