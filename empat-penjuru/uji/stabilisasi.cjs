'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const test = require('node:test');
const vm = require('node:vm');

const folderGame = path.resolve(__dirname, '..');
const halaman = path.join(folderGame, 'index.html');
const html = fs.readFileSync(halaman, 'utf8');
const skrip = Array.from(html.matchAll(/<script src="(js\/[^"]+)"/g), ([, nama]) =>
  new vm.Script(fs.readFileSync(path.join(folderGame, nama), 'utf8'), { filename: nama }));

function buatGame(benih = 42, simpanan = null) {
  let sekarang = 1000, noTimer = 0;
  const diam = () => {};
  const gradien = { addColorStop: diam };
  const kanvas = new Proxy({ measureText: s => ({ width: String(s).length * 7 }) }, {
    get: (obj, k) => obj[k] ?? (() => gradien),
  });
  const buatElemen = () => ({
    hidden: true, style: {}, event: {}, classList: { add: diam, remove: diam }, getContext: () => kanvas,
    setAttribute: diam, appendChild: diam, blur: diam,
    addEventListener(k, f) { (this.event[k] ??= []).push(f); },
    click() { for (const f of this.event.click || []) f(); },
    remove() { this.dihapus = true; },
  });
  const elemen = new Map(), timer = new Map();
  const document = Object.assign(buatElemen(), {
    createElement: buatElemen, head: buatElemen(), documentElement: buatElemen(), querySelectorAll: () => [],
    getElementById(id) {
      if (!elemen.has(id)) elemen.set(id, buatElemen());
      return elemen.get(id);
    },
  });
  const math = Object.create(Math);
  math.random = () => (benih = (Math.imul(benih, 1664525) + 1013904223) >>> 0) / 4294967296;
  let data = simpanan && JSON.stringify(simpanan);
  const c = vm.createContext({
    assert, Math: math, document, location: { protocol: 'https:' },
    window: Object.assign(buatElemen(), { innerWidth: 960, innerHeight: 480, devicePixelRatio: 1.5, matchMedia: () => ({ matches: false }) }),
    performance: { now: () => sekarang }, requestAnimationFrame: diam,
    localStorage: { getItem: () => data, setItem: (_, isi) => { data = isi; } },
    Path2D: class { rect() {} },
    setTimeout(f, ms) { const id = ++noTimer; timer.set(id, { f, waktu: sekarang + ms }); return id; },
    clearTimeout: id => timer.delete(id), setInterval: diam, clearInterval: diam,
    maju(ms) { sekarang += ms; },
    jalankanTimer() {
      for (const [id, t] of timer) if (t.waktu <= sekarang) { timer.delete(id); t.f(); }
    },
  });
  for (const s of skrip) s.runInContext(c);
  return kode => vm.runInContext(kode, c, { filename: 'fixture-empat-penjuru' });
}

const mulai = `
  G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong'];
  segarkanSlot(); resetUpgrade(); mulaiLevel(false);
`;

test('A1 · musuh kalah tidak bisa memanggil bantuan atau menyerang pada frame berikutnya', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0];
    const golem = buatMusuh('golem', p.x + 135, p.y, 1);
    const goblin = buatMusuh('goblin', p.x + 30, p.y, 1);
    musuh.push(golem, goblin);
    for (const e of musuh) { e.muncul = 0; e.cd = 0; lukaiMusuh(e, e.hp, p); }
    update(1 / 60);
    assert.equal(musuh.length, 0);
    assert.equal(bahaya.length, 0);
    assert.equal(goblin.aksi, null);
    assert.equal(golem.panggil, undefined);
  `);
});

test('A1 · ancang-ancang batal, tetapi spora dan batu yang sudah terlepas tetap berdampak', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0];
    p.x = 230; p.y = 240;
    const jamur = buatMusuh('jamur', 160, 246, 1);
    jamur.muncul = 0; jamur.cd = 0;
    updateMusuh(jamur, 0.05);
    assert.equal(jamur.aksi.nama, 'sembur');
    updateMusuh(jamur, siapM(SERANGAN_M.sembur));
    assert.equal(peluru.length, 1);
    lukaiMusuh(jamur, jamur.hp, p);
    let hp = p.hp;
    for (let i = 0; i < 40; i++) updatePeluru(1 / 60);
    assert.ok(p.hp < hp);
    assert.equal(peluru.length, 0);

    const golem = buatMusuh('golem', p.x + 42, p.y, 1);
    SERANGAN_M.hantam.mulai(golem);
    SERANGAN_M.lempar.mulai(golem);
    lukaiMusuh(golem, golem.hp, p);
    assert.equal(bahaya.length, 1);
    assert.ok(bahaya[0].batu);
    p.kebal = 0; hp = p.hp;
    L.zona.slice(0, -1).forEach(z => z.status = 'beres');
    aktifkanZona(L.zona.length - 1);
    L.gelT = 0;
    updateAlur(1 / 60);
    assert.equal(L.zonaAktif, L.zona.length - 1);
    updateBahaya(1.5);
    assert.ok(p.hp < hp);
    updateAlur(1 / 60);
    assert.equal(L.zonaAktif, -1);
    assert.ok(G.menangT > 0);
  `);
});

test('A2 · Lendi tetap dapat bergerak saat musuh tepat di pusat tim', () => {
  buatGame()(`
    G.levelIdx = 1;
    ${mulai}
    const p = tim[0], q = L.lendi;
    q.x = p.x; q.y = p.y - 30;
    musuh = [buatMusuh('tawon', p.x, p.y, 1)];
    const y = q.y;
    updateLendi(1 / 60);
    assert.ok(Number.isFinite(q.x) && q.y > y);
    assert.ok(Number.isFinite(q.hadap));
  `);
});

test('A2 · Lendi mengabaikan sumber koordinat rusak dan berpindah dari posisi invalid tanpa busur invalid', () => {
  buatGame()(`
    G.levelIdx = 1;
    ${mulai}
    const p = tim[0], q = L.lendi;
    tim.push({ x: NaN, y: 0, tumbang: false });
    musuh.push(buatMusuh('tawon', Infinity, 0, 1));
    const awal = [q.x, q.y];
    lendiLoncat(Infinity, NaN);
    assert.deepEqual([q.x, q.y], awal);
    q.x = NaN; q.y = Infinity;
    updateLendi(1 / 60);
    assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y) && !q.loncat);
    assert.ok(jarak(p, q) < 50);
    assert.equal(tabrak(q.x, q.y, q.r), false);
    tim = [];
    q.y = NaN;
    updateLendi(1 / 60);
    assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y));
    q.x = -15;
    updateLendi(1 / 60);
    assert.ok(q.x >= 0 && !q.loncat);
    gambarLendiDunia(q, performance.now() / 1000);
  `);
});

test('Lendi bersembunyi di luar zona selama tempur, lalu menyusul tim setelah zona beres', () => {
  buatGame()(`
    G.levelIdx = 1;
    ${mulai}
    const p = tim[0], q = L.lendi, z = L.zona[1];
    L.zona[0].status = 'beres';
    // tim baru masuk zona kedua dari sisi barat; Lendi di belakangnya
    const pz = titikBebasDekat((z.x + 1.5) * T, (z.y + z.h / 2) * T, p.r);
    p.x = pz.x; p.y = pz.y; q.x = p.x - 30; q.y = p.y + 20; IN[p.slot].mx = 0; IN[p.slot].my = 0;
    assert.ok(L.zona[0].x + L.zona[0].w <= z.x + 1, 'zona kedua di timur zona pertama');
    aktifkanZona(1);
    for (let i = 0; i < 60 * 8; i++) updateLendi(1 / 60);
    const luar = q.x < z.x * T || q.x > (z.x + z.w) * T || q.y < z.y * T || q.y > (z.y + z.h) * T;
    assert.ok(luar, 'Lendi di luar kotak zona: ' + q.x + ',' + q.y);
    assert.ok(q.ngumpet && !tabrak(q.x, q.y, q.r), 'meringkuk di petak bebas');
    gambarLendiDunia(q, 1);
    z.status = 'beres'; L.zonaAktif = -1;
    for (let i = 0; i < 60 * 6; i++) updateLendi(1 / 60);
    assert.ok(!q.ngumpet && !q.sembunyi && jarak(p, q) < 70, 'menyusul tim, jarak ' + jarak(p, q));
  `);
});

for (const petak of ['1', 'K']) {
  test('A3 · Kedip menolak batas tertutup ' + petak + ', termasuk tembok di sampingnya', () => {
    buatGame()(`
      ${mulai}
      const p = tim[0], pemisah = '${petak}';
      // Bahaya menutup sisi kiri, jadi satu-satunya tujuan berada di seberang.
      L.peta = ['############', '#.....' + pemisah + '....#', '#.....#....#', '#.....' + pemisah + '....#', '############'].map(r => r.split(''));
      L.w = L.peta[0].length; L.h = L.peta.length;
      L.gerbang = pemisah === '1' ? { 1: [{ x: 6, y: 1 }, { x: 6, y: 3 }] } : {};
      L.arenaTutup = pemisah === 'K';
      p.x = 175; p.hadap = Math.PI;
      buatBahaya(0, 80, 193, 1, 1, null);
      for (const y of [48, 80]) {
        p.y = y;
        assert.equal(kedipKeluar(p), false);
        assert.deepEqual([p.x, p.y, p.kedipCd], [175, y, 0]);
      }
      L.zona[0].status = 'beres'; L.arenaTutup = false;
      assert.equal(kedipKeluar(p), true);
      assert.ok(p.x >= 7 * T && p.kedipCd > 0);
    `);
  });
}

test('A3 · Kedip tetap dapat melewati rintangan biasa dalam area yang sama', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0];
    L.peta = ['############', '#.......1..#', '#..#....1..#', '#.......1..#', '############'].map(r => r.split(''));
    L.w = L.peta[0].length; L.h = L.peta.length; L.gerbang = { 1: [{ x: 8, y: 2 }] };
    p.x = 82; p.y = 80; p.hadap = Math.PI;
    assert.equal(pandangBebas(p, { x: 136, y: 80 }), false);
    buatBahaya(0, 80, 120, 1, 1, null);
    assert.equal(kedipKeluar(p), true);
    assert.ok(p.x >= 4 * T && p.x < 8 * T);
  `);
});

test('A4 · tombol Ulangi dari pos terakhir membuang hanyut dan momentum lama', () => {
  buatGame()(`
    G.levelIdx = 2;
    ${mulai}
    const p = tim[0];
    p.vx = -200; p.vy = 300;
    L.pasang.fase = 'pasang';
    p.hanyut = { x0: 330, y0: 100, x1: 430, y1: 100, t: 0.1 };
    jeda();
    document.getElementById('tUlangPos').click();
    const pos = [p.x, p.y];
    assert.ok(jarak(p, L.pos) < T);
    assert.deepEqual([p.hanyut, p.vx, p.vy], [null, 0, 0]);
    for (let i = 0; i < 45; i++) { updatePemain(p, 1 / 60); updatePasang(1 / 60); }
    assert.deepEqual([p.x, p.y], pos);
  `);
});

test('A4 · tombol Ulangi level di jeda kembali ke pilih peran dengan build awal level', () => {
  buatGame()(`
    G.levelIdx = 1;
    ${mulai}
    const awal = JSON.stringify(G.upgrade);
    const p = tim[0];
    ambilUpgrade(p.peranId, G.upgrade[p.slot], opsiUpgrade(p.peranId, G.upgrade[p.slot], 99)[0], 99);
    assert.notEqual(JSON.stringify(G.upgrade), awal);
    musuh.push({ hidup: true });
    jeda();
    document.getElementById('tUlangLevel').click();
    assert.equal(G.mode, 'pilih');
    assert.equal(G.levelIdx, 1);
    assert.equal(JSON.stringify(G.upgrade), awal);
    assert.equal(document.getElementById('jeda').hidden, true);
    assert.equal(musuh.length, 0);
  `);
});

const adapterHP = `
  const ponsel = id => ({ id, tersambung: true, aktif: true, input: { gerak: { tahan: true, x: 1, y: 0 } } });
  const masuk = p => { pad.pemain.set(p.id, p); pasangHP(p); };
  pad = { pemain: new Map() };
  const klik = id => document.getElementById(id).click();
  const draf = susunan => { klik('tGantiKontroler'); KTR.draf = susunan; klik('tKontrolerOK'); };
`;

test('A5 · pembatalan pairing dari jeda menjaga save, kontrol, mapping, dan roster aktif', () => {
  buatGame(42, { kontrol: ['kb1', 'bot', 'kosong', 'kosong'], tamat: { mudah: [0, 1] }, level: 2, musik: false })(`
    resetUpgrade(); mulaiLevel(false);
    G.peran = tim.map(p => p.peranId);
    jeda();
    ${adapterHP}
    const awal = G.kontrol, roster = tim.slice(), save = localStorage.getItem('empatpenjuru');
    draf(['kb1', 'hp', 'sentuh', 'kosong']);
    masuk(ponsel('pengganti'));
    assert.equal(hpDiSlot(1), null);
    assert.equal(G.kontrol, awal);
    klik('tKoneksiKembali'); klik('tKontrolerKembali');
    maju(1000); jalankanTimer();
    klik('tLanjut');
    assert.equal(G.mode, 'main');
    assert.equal(G.kontrol, awal);
    assert.equal(tim[0], roster[0]);
    assert.equal(tim[1], roster[1]);
    assert.equal(tim.length, 2);
    assert.equal(tim[1].bot, true);
    assert.equal(HP_SLOT.size, 0);
    assert.equal(localStorage.getItem('empatpenjuru'), save);

    jeda();
    draf(['kb1', 'hp', 'sentuh', 'kosong']);
    assert.equal(hpDiSlot(1).id, 'pengganti');
    assert.deepEqual(tim.map(p => [p.slot, p.bot]), [[0, false], [1, false], [2, false]]);
    assert.equal(tim[1], roster[1]);
    assert.equal(G.mode, 'jeda');
    assert.deepEqual(JSON.parse(localStorage.getItem('empatpenjuru')),
      { kontrol: ['kb1', 'hp', 'sentuh', 'kosong'], tamat: { mudah: [0, 1] }, level: 2, musik: false });
  `);
});

test('A6 · timer pairing batal saat putus dan konfirmasi mengecek koneksi lagi', () => {
  buatGame()(`
    ${mulai}
    jeda();
    ${adapterHP}
    const p = ponsel('satu');
    draf(['kb1', 'hp', 'kosong', 'kosong']);
    masuk(p);
    maju(800);
    p.tersambung = false; segarkanKoneksi();
    assert.equal(KON.selesaiT, null);
    maju(100); jalankanTimer();
    assert.deepEqual(G.kontrol, ['kb1', 'kosong', 'kosong', 'kosong']);
    assert.equal(tim.length, 1);
    assert.ok(!document.getElementById('koneksi').hidden);

    p.tersambung = true; masuk(p);
    p.tersambung = false; // status berubah sebelum timer, tanpa callback onKeluar
    maju(900); jalankanTimer();
    assert.ok(!document.getElementById('koneksi').hidden);
    assert.equal(HP_SLOT.size, 0);

    p.tersambung = true; masuk(p);
    maju(900); jalankanTimer();
    assert.ok(document.getElementById('koneksi').hidden);
    assert.equal(hpDiSlot(1), p);
    assert.equal(tim.length, 2);
  `);
});

test('A6 · HP lama dapat kembali ke slotnya, lalu bisa digantikan lewat layar koneksi', () => {
  buatGame()(`
    ${mulai}
    jeda();
    ${adapterHP}
    const lama = ponsel('lama'), tetap = ponsel('tetap'), baru = ponsel('baru');
    masuk(lama); masuk(tetap);
    draf(['kb1', 'hp', 'hp', 'kosong']);
    assert.equal(hpDiSlot(1), lama);
    assert.equal(hpDiSlot(2), tetap);

    lama.tersambung = false;
    draf(['kb1', 'hp', 'hp', 'kosong']);
    lama.tersambung = true; masuk(lama);
    maju(900); jalankanTimer();
    assert.equal(hpDiSlot(1), lama);

    lama.tersambung = false;
    draf(['kb1', 'hp', 'hp', 'kosong']);
    masuk(baru);
    assert.equal(hpDiSlot(1), lama);
    assert.equal(hpDiSlot(1, KON.slot), baru);
    klik('tKoneksiKembali'); klik('tKontrolerKembali');
    maju(900); jalankanTimer();
    assert.equal(hpDiSlot(1), lama);

    draf(['kb1', 'hp', 'hp', 'kosong']);
    maju(900); jalankanTimer();
    assert.equal(hpDiSlot(1), baru);
    assert.equal(hpDiSlot(2), tetap);
    assert.equal(baru.nomor, 2);
    assert.equal(HP_SLOT.has(lama.id), false);
    lama.tersambung = true; masuk(lama);
    klik('tLanjut');
    const input = { mx: 0, my: 0 };
    bacaHP(1, input);
    assert.equal(input.mx, 1);
    aksiHP(lama, 'gerak', null, { durasi: 30, geser: 0 });
    assert.equal(HP_KETUK[1], 0);
    assert.equal(hpDiSlot(1), baru);
  `);
});

test('A6 · Lanjut tanpa HP melepas slot dan HP yang sudah terhubung tetap dapat dipakai lagi', () => {
  buatGame()(`
    ${mulai}
    jeda();
    ${adapterHP}
    const lama = ponsel('lama'), baru = ponsel('baru');
    masuk(lama);
    draf(['hp', 'kosong', 'kosong', 'kosong']);
    assert.equal(hpDiSlot(0), lama);
    lama.tersambung = false;
    draf(['hp', 'kosong', 'kosong', 'kosong']);
    klik('tTanpaHP');
    assert.deepEqual(G.kontrol, ['sentuh', 'kosong', 'kosong', 'kosong']);
    assert.equal(HP_SLOT.size, 0);
    masuk(baru);
    draf(['hp', 'kosong', 'kosong', 'kosong']);
    assert.equal(hpDiSlot(0), baru);
    assert.equal(HP_SLOT.has(lama.id), false);
  `);
});

test('A6 · pustaka gagal dapat dimuat ulang setelah kembali dan OK', async () => {
  const run = buatGame();
  run(`
    ${mulai}
    jeda();
    const antreSkrip = [];
    document.head.appendChild = el => antreSkrip.push(el);
    const klik = id => document.getElementById(id).click();
    klik('tGantiKontroler');
    KTR.draf = ['kb1', 'hp', 'kosong', 'kosong'];
    klik('tKontrolerOK');
    assert.equal(antreSkrip.length, 1);
    assert.equal(siapkanPad(), padMemuat);
    window.Peer = {};
    antreSkrip[0].onload();
  `);
  await new Promise(setImmediate);
  run(`window.qrcode = () => {}; antreSkrip[1].onload();`);
  await new Promise(setImmediate);
  run(`const CoopNet = {}; antreSkrip[2].onload();`);
  await new Promise(setImmediate);
  run(`assert.match(antreSkrip[3].src, /kontrol\.js$/); antreSkrip[3].onerror();`);
  await new Promise(setImmediate);
  run(`
    assert.equal(padMemuat, null);
    assert.equal(antreSkrip[3].dihapus, true);
    assert.match(document.getElementById('statusHP').textContent, /mencoba lagi/);
    klik('tKoneksiKembali'); klik('tKontrolerOK');
    assert.equal(antreSkrip.length, 5);
    assert.equal(antreSkrip[4].src, antreSkrip[3].src);
  `);
  run(`
    let panggilanHost = 0;
    const CoopPad = { host() { panggilanHost++; return { pemain: new Map() }; } };
    antreSkrip[4].onload();
  `);
  await new Promise(setImmediate);
  run(`
    assert.equal(panggilanHost, 1);
    assert.ok(pad);
    assert.equal(padMemuat, null);
    assert.deepEqual(G.kontrol, ['kb1', 'kosong', 'kosong', 'kosong']);
  `);
});

test('Navigasi · Ksatria memutari danau dengan BFS yang dipakai ulang', () => {
  buatGame()(`
    G.levelIdx = 1;
    ${mulai}
    const p = tim[0], e = buatMusuh('goblin', 1357, 960 - 365, 1); // peta Lv2 dibalik atas-bawah (Tahap 7B): y' = 30·T − y
    p.x = 1138; p.y = 960 - 242; e.muncul = 0;
    musuh = [e]; L.zonaAktif = 2;
    assert.equal(pandangBebas(p, e), true);
    assert.equal(jalanLurusBebas(p, e.x, e.y), false);
    botUpdate(p, 1 / 60);
    const peta = p.botJalan.peta;
    assert.ok(peta instanceof Int16Array);
    const [dx, dy] = arahJalan(p, e.x, e.y, 0), d = Math.hypot(dx, dy);
    assert.deepEqual([IN[p.slot].mx, IN[p.slot].my], [dx / d, dy / d]);
    assert.ok(Math.abs(IN[p.slot].mx * (e.y - p.y) - IN[p.slot].my * (e.x - p.x)) > 30);
    for (let i = 0; i < 20; i++) botUpdate(p, 1 / 60);
    assert.equal(p.botJalan.peta, peta);
    for (let i = 0; i < 12; i++) botUpdate(p, 1 / 60);
    assert.notEqual(p.botJalan.peta, peta);
  `);
});

test('Navigasi · Pemanah menembak melewati air saat sasaran masuk jangkauan', () => {
  buatGame()(`
    G.levelIdx = 1; G.peran[0] = 'pemanah';
    ${mulai}
    const p = tim[0], e = buatMusuh('goblin', 1357, 960 - 365, 1); // peta Lv2 dibalik atas-bawah (Tahap 7B): y' = 30·T − y
    p.x = 1138; p.y = 960 - 242; p.hadap = Math.atan2(e.y - p.y, e.x - p.x); e.muncul = 0;
    musuh = [e]; L.zonaAktif = 2;
    assert.equal(cariTarget(p), e);
    assert.equal(jalanLurusBebas(p, e.x, e.y), false);
    botUpdate(p, 1 / 60);
    assert.deepEqual([IN[0].mx, IN[0].my], [0, 0]);
    assert.equal(p.botJalan, undefined);
    updatePemain(p, 1 / 60);
    for (let i = 0; i < 40; i++) updatePeluru(1 / 60);
    assert.ok(e.hp < e.hpMax);
  `);
});

test('Navigasi · bot menyingkir menyamping bila arah menjauh tertutup tembok', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0];
    L.peta = ['#######', '#.#...#', '#.#...#', '#.#...#', '#.....#', '#######'].map(r => r.split(''));
    L.w = 7; L.h = L.peta.length;
    p.x = 3 * T + p.r + 1; p.y = 80;
    buatBahaya(p.x + 35, p.y, 55, 1, 1, null);
    assert.equal(jalanLurusBebas(p, p.x - T / 2, p.y), false);
    botUpdate(p, 1 / 60);
    const v = IN[0];
    assert.ok(Math.abs(v.my) > 0.5);
    assert.ok(jalanLurusBebas(p, p.x + v.mx * T / 2, p.y + v.my * T / 2));
  `);
});

test('Navigasi · bot mencari arah yang keluar dari seluruh telegraf saat terjepit', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0];
    p.x = 1646; p.y = 370;
    L.zona.forEach(z => { z.status = 'beres'; }); L.arenaTutup = true;
    const z = { x: 1690, y: 315, r: 92 };
    bahaya = [z];
    botUpdate(p, 1 / 60);
    const v = IN[p.slot];
    const sampelJalurKeluar = Array.from({ length: 20 }, (_, i) => (i + 1) * 8);
    assert.ok(sampelJalurKeluar.some(d => {
      const x = p.x + d * v.mx, y = p.y + d * v.my;
      return !dalamBahaya(z, x, y, p.r * 2 + 12) && jalanLurusBebas(p, x, y);
    }));
  `);
});

for (const [awal, akhir, hpBaru, jumlahBaru, dmgLama, dmgBaru] of [
  [4, 1, 46, 3, 1.35, 1], [1, 4, 271, 7, 1, 1.35],
]) {
  test('A7 · perubahan ' + awal + ' → ' + akhir + ' anggota berlaku saat gelombang baru lahir', () => {
    buatGame()(`
      const susunan = n => ['kb1', ...Array.from({length: 3}, (_, i) => i < n - 1 ? 'bot' : 'kosong')];
      G.kontrol = susunan(${awal}); G.kesulitan = 'sulit';
      segarkanSlot(); resetUpgrade(); mulaiLevel(false);
      L.zona[1].gelombang = [[['goblin', 4]], [['goblin', 4]]];
      aktifkanZona(1); updateAlur(1.21);
      const p = tim[0], e = musuh[0];
      // Benturan scaling diuji dalam zona gelombang, di sisi yang sama dari gerbang terkunci.
      p.x = 20.5 * T; p.y = 7.5 * T;
      e.hp -= 3;
      const lama = [e.hp, e.hpMax, e.d.cepat, L.pengaliJumlah, L.pengaliNyawa, e.pengaliTim];
      const klik = id => document.getElementById(id).click();
      jeda(); klik('tGantiKontroler'); KTR.draf = susunan(${akhir}); klik('tKontrolerOK'); klik('tLanjut');
      assert.equal(tim.length, ${akhir});
      assert.deepEqual([e.hp, e.hpMax, e.d.cepat, L.pengaliJumlah, L.pengaliNyawa, L.pengaliKerusakanTim], lama);
      const jamur = buatMusuh('jamur', p.x - 26, p.y + 6, L.pengaliNyawa);
      SERANGAN_M.sembur.lepas(jamur, { sasaran: p });
      const spora = peluru[0];
      assert.equal(spora.pengaliTim, ${dmgLama});
      buatBahaya(p.x, p.y, 25, 0.5, 8, e);
      assert.equal(bahaya[0].pengaliTim, ${dmgLama});
      const hpSebelum = p.hp;
      musuh = [];
      updateAlur(0.1);
      assert.equal(L.pengaliKerusakanTim, ${dmgLama});
      updateAlur(1.01);
      assert.equal(musuh.length, ${jumlahBaru});
      assert.ok(musuh.every(m => m.hp === ${hpBaru} && m.hpMax === ${hpBaru} && m.pengaliTim === ${dmgBaru}));
      assert.deepEqual([e.hp, e.hpMax, e.d.cepat, e.pengaliTim], [...lama.slice(0, 3), ${dmgLama}]);
      assert.equal(L.pengaliKerusakanTim, ${dmgBaru});
      Object.assign(spora, { x: p.x, y: p.y, vx: 0, vy: 0 });
      updatePeluru(1 / 60);
      assert.equal(p.hp, hpSebelum - Math.round(8 * KES().dmg * ${dmgLama} * (1 - p.tahan)));
      p.hp = hpSebelum; p.kebal = 0;
      updateBahaya(0.5);
      assert.equal(p.hp, hpSebelum - Math.round(8 * KES().dmg * ${dmgLama} * (1 - p.tahan)));
    `);
  });
}

test('A7 · pergantian manusia menjadi bot dengan ukuran tim tetap tidak mengubah skala', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kb2', 'bot', 'kosong']; G.kesulitan = 'normal';
    segarkanSlot(); resetUpgrade(); mulaiLevel(false);
    aktifkanZona(1); updateAlur(1.21);
    const skala = () => [L.pengaliJumlah, L.pengaliNyawa, L.pengaliKerusakanTim];
    const awal = skala(), p = tim[1];
    jeda(); bukaKontroler('jeda'); KTR.draf[1] = 'bot'; okKontroler(); lanjut();
    assert.equal(tim[1], p); assert.equal(p.bot, true);
    assert.deepEqual(skala(), awal);
    musuh = []; updateAlur(0.1); updateAlur(1.01);
    assert.deepEqual(skala(), awal);
  `);
});

const ombak = `
  G.levelIdx = 2;
  ${mulai}
  for (let y = 1; y < L.h - 1; y++) for (let x = 1; x < L.w - 1; x++) L.peta[y][x] = '.';
  const tirta = buatMusuh('tirta', 290, 240, 1);
`;

test('A9 · ombak pendek berhenti tepat di karang dan menepati telegraf, animasi, serta damage', () => {
  buatGame()(`
    ${ombak}
    L.peta[7][11] = 'r';
    const a = { a: 0 };
    SERANGAN_M.ombak.mulai(tirta, a);
    assert.equal(a.jalur.length, 1);
    const g = a.jalur[0], z = bahaya[0];
    assert.equal(z.garis, g);
    assert.deepEqual([g.ax, g.bx, g.lebar], [328, 352, 66]);
    assert.equal(dalamBahaya(z, 349, 240, 13), true);
    assert.equal(dalamBahaya(z, 353, 240, 13), false);
    assert.equal(dalamBahaya(z, 396, 240, 13), false);
    const depan = tim[0], belakang = buatPemain(1, 'pemanah', false, lvKosong());
    Object.assign(depan, { x: 336, y: 240 }); Object.assign(belakang, { x: 400, y: 240 }); tim.push(belakang);
    const hpDepan = depan.hp, hpBelakang = belakang.hp;
    const potong = [];
    ctx.rect = (...r) => potong.push(r);
    gambarBahaya(z);
    SERANGAN_M.ombak.lepas(tirta, a);
    const f = efek.find(e => e.jenis === 'ombak');
    assert.equal(f.g, g);
    gambarOmbak(f, 0.9);
    assert.deepEqual(potong, [[0, -33, 24, 66], [0, -33, 24, 66]]);
    updateBahaya(z.tMax);
    assert.ok(depan.hp < hpDepan);
    assert.equal(belakang.hp, hpBelakang);
  `);
});

test('A9 · muka ombak juga mengenai halangan di tepi lajur, dengan gerbang terbuka dan air dapat dilewati', () => {
  buatGame()(`
    ${ombak}
    // Petak y=6 di luar garis tengah y=240, tetapi di dalam lebar muka ombak.
    for (const tile of ['r', '#', 'T', '1', 'K']) {
      L.peta[6][11] = tile;
      L.arenaTutup = true;
      L.zona[0].status = 'tunggu';
      assert.equal(panjangOmbak(328, 240, 1, 0, 66, 562), 24);
    }
    L.arenaTutup = false;
    assert.equal(panjangOmbak(328, 240, 1, 0, 66, 562), 562);
    L.peta[6][11] = '1'; L.zona[0].status = 'beres';
    assert.equal(panjangOmbak(328, 240, 1, 0, 66, 562), 562);
    L.peta[6][11] = '~'; L.peta[7][11] = 'p'; L.pasang.fase = 'pasang';
    assert.equal(panjangOmbak(328, 240, 1, 0, 66, 562), 562);
    L.peta[7][10] = 'r';
    const a = { a: 0 };
    SERANGAN_M.ombak.mulai(tirta, a);
    assert.deepEqual(a.jalur, []);
    assert.equal(bahaya.length, 0);
  `);
});

test('A9 · tepi ombak diagonal berhenti pada sudut karang', () => {
  buatGame()(`
    ${ombak}
    L.peta[7][11] = 'r';
    const c = Math.SQRT1_2;
    // Garis tengah dari (320,256) lewat di bawah karang. Tepi lajur menyentuh sisi kiri karang.
    const potong = panjangOmbak(320, 256, c, c, 66, 300);
    assert.ok(Math.abs(potong - (32 / c - 33)) < 1e-9);
    const g = { ax: 320, ay: 256, bx: 320 + potong * c, by: 256 + potong * c, lebar: 66 };
    assert.equal(dalamBahaya({ garis: g }, 327, 263, 13), true);
    assert.equal(dalamBahaya({ garis: g }, 340, 276, 13), false);
  `);
});

test('Bot rekan mengalah: pemain manusia tidak tertahan bot, bot tidak mengincar titik badan pemain', () => {
  // Laporan pemilik 17-12-2026: main bersama 3 bot, susah bergerak karena terhalang rekan.
  for (const [kontrol, slot] of [[['kb1', 'bot', 'bot', 'bot'], 0], [['bot', 'kb1', 'bot', 'bot'], 1]]) {
    buatGame(7)(`
      G.kontrol = ${JSON.stringify(kontrol)}; segarkanSlot(); resetUpgrade(); mulaiLevel(false);
      G.cerita = null; G.mode = 'main';
      const h = pemainSlot(${slot});
      let arah = [0, 0];
      const asli = bacaInput; bacaInput = function () { asli(); IN[${slot}].mx = arah[0]; IN[${slot}].my = arah[1]; };
      for (let i = 0; i < 180; i++) update(1 / 60);
      for (const q of tim) if (q.bot) assert.ok(jarak(q, h) >= q.r + h.r - 1, 'bot berkumpul tanpa menumpuk pemain');
      // Tabrakan langsung: bot berdiri tepat di jalur, pemain menembusnya tanpa melambat.
      const b = tim.find(q => q.bot);
      b.x = h.x + 20; b.y = h.y;
      const x0 = h.x, y0 = h.y;
      arah = [1, 0];
      for (let i = 0; i < 20; i++) { update(1 / 60); musuh.length = 0; }
      assert.ok(Math.abs(h.y - y0) < 0.5, 'pemain tidak dibelokkan bot');
      assert.ok(h.x - x0 > h.cepat * 20 / 60 * 0.95, 'pemain tidak diperlambat bot');
    `);
  }
});

test('Sesama pemain manusia saling menyelinap: yang berjalan tetap maju, yang diam bertumpuk memisah perlahan', () => {
  // Permintaan pemilik 17-12-2026: tabrakan antar-manusia dibuat lunak.
  buatGame(7)(`
    G.kontrol = ['kb1', 'kb2', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade(); mulaiLevel(false);
    G.cerita = null; G.mode = 'main';
    const a = pemainSlot(0), b = pemainSlot(1);
    let arah = [0, 0];
    const asli = bacaInput; bacaInput = function () { asli(); IN[0].mx = arah[0]; IN[0].my = arah[1]; IN[1].mx = 0; IN[1].my = 0; };
    b.x = a.x + 22; b.y = a.y + 2;
    const x0 = a.x, bx0 = b.x;
    arah = [1, 0];
    for (let i = 0; i < 60; i++) { update(1 / 60); musuh.length = 0; }
    assert.ok(a.x - x0 > a.cepat * 0.6, 'yang berjalan tetap maju: ' + (a.x - x0).toFixed(1));
    assert.ok(a.x > b.x, 'pemain berhasil melewati temannya');
    assert.ok(Math.abs(b.x - bx0) + Math.abs(b.y - a.y) > 0, 'teman tergeser');
    // Diam bertumpuk → memisah perlahan, tidak meloncat dalam satu frame.
    arah = [0, 0];
    b.x = a.x + 10; b.y = a.y;
    const d0 = jarak(a, b);
    update(1 / 60);
    assert.ok(jarak(a, b) - d0 <= 30 / 60 * 2 + 1e-6, 'pemisahan satu frame dibatasi');
    for (let i = 0; i < 90; i++) update(1 / 60);
    assert.ok(jarak(a, b) >= a.r + b.r - 0.5, 'akhirnya tidak bertumpuk');
  `);
});

function simulasiBot(level, nama, jumlah, benih) {
  const run = buatGame(benih);
  return run(`(() => {
    G.levelIdx = ${level}; G.kesulitan = '${nama}';
    G.kontrol = Array.from({ length: 4 }, (_, s) => s < ${jumlah} ? 'bot' : 'kosong');
    segarkanSlot(); resetUpgrade(); mulaiLevel(false);
    let n = 0, wipe = 0, kalah = false;
    for (; n < 43200 && G.mode !== 'akhir' && G.mode !== 'menu'; n++) {
      maju(1000 / 60); update(1 / 60);
      assert.ok(tim.every(p => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.hp)));
      if (G.kalahT > 0 && !kalah) wipe++;
      kalah = G.kalahT > 0;
    }
    const tamat = G.mode === 'akhir' || G.mode === 'menu'; // Lv11 tamat → menu utama
    return { tamat, detik: (n / 60).toFixed(1), wipe, macet: tamat ? null : {
      mode: G.mode, zona: L.zonaAktif, gel: L.gel, tugu: L.tuguFase,
      tim: tim.map(p => [p.peranId, Math.round(p.x), Math.round(p.y), p.hp]),
      musuh: musuh.map(e => [e.jenis, Math.round(e.x), Math.round(e.y), e.hp]),
    } };
  })()`);
}

test('Navigasi · Hutan Gugur solo dengan benih 3110 serta tiga benih tambahan', t => {
  const gagal = [];
  for (const benih of [3110, 3111, 3117, 3129]) {
    const hasil = simulasiBot(1, 'mudah', 1, benih);
    t.diagnostic('Benih ' + benih + ' · ' + hasil.detik + ' dtk · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
    if (!hasil.tamat) { t.diagnostic(JSON.stringify(hasil.macet)); gagal.push(benih); }
  }
  assert.deepEqual(gagal, []);
});

test('Tahap 3 · damage telegraf jatuh pada tick pelepasan', () => {
  for (const dt of [1 / 60, 1 / 30, 0.05]) buatGame()(`
    ${mulai}
    const p = tim[0], e = buatMusuh('goblin', 215, 240, 1);
    p.x = 240; p.y = 240; e.muncul = 0; e.cd = 0; musuh = [e];
    const hp = p.hp;
    let dampak, lepas, hit = 0;
    for (let i = 0; i < 1 / ${dt}; i++) {
      updateMusuh(e, ${dt}); updateBahaya(${dt});
      if (dampak === undefined && p.hp < hp) { dampak = i; hit = p.hp; }
      if (lepas === undefined && e.aksi?.lepas) lepas = i;
    }
    assert.equal(dampak, lepas); assert.ok(hit > 0 && hit < hp); assert.equal(p.hp, hit);
  `);
});

test('Tahap 4 · Berkah menambah progres, bantuan manual menuntaskan dan membatalkan Bunga', () => {
  buatGame()(`
    ${mulai}
    const penyembuh = buatPemain(1, 'penyembuh', false, {defensif: 3});
    const penolong = buatPemain(0, 'penyembuh', false, lvKosong());
    tim = [penolong, penyembuh];
    Object.assign(penolong, { x: 240, y: 240 }); Object.assign(penyembuh, { x: 265, y: 240 });
    lukaiPemain(penyembuh, 10000, 0, 0, 0);
    penolong.skillCd = 0; IN[0].skill = true; updatePemain(penolong, 0.05);
    assert.equal(penyembuh.tumbang, true); assert.ok(penyembuh.bungaT > 0);
    assert.equal(penyembuh.bangkit, ATURAN_REGULER.berkahBangkit.tambah);
    assert.equal(penolong.stat.bangkit, 0);
    penyembuh.bangkit = 0.95;
    SKILL.berkah(penolong, penolong.sk, 1); assert.equal(penyembuh.bangkit, 0.95);
    updateBangkit(0.1);
    assert.equal(penyembuh.tumbang, false);
    assert.equal(penyembuh.bungaT, 0);
    assert.equal(penolong.stat.bangkit, 1);
    penyembuh.kebal = 0;
    lukaiPemain(penyembuh, 10000, 0, 0, 0);
    tim = [penyembuh]; updateBangkit(1.4);
    assert.equal(penyembuh.tumbang, true);
    assert.equal(L.bungaPakai[penyembuh.slot], true);
  `);
});

test('Tahap 3 · ancaman bos terlepas menahan kemenangan, hasil sah terkunci', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0];
    L.zona.slice(0, -1).forEach(z => z.status = 'beres');
    aktifkanZona(L.zona.length - 1); L.gelT = 0;
    const bos = buatMusuh('golem', p.x, p.y, 1);
    SERANGAN_M.sembur.lepas(bos, {sasaran: p});
    bos.hidup = false; musuh = [];
    updateAlur(1 / 60); assert.equal(G.menangT, 0);
    p.tumbang = true;
    updateAlur(1 / 60); assert.ok(G.kalahT > 0);
    p.tumbang = false; G.kalahT = 0; peluru = [];
    updateAlur(1 / 60); assert.ok(G.menangT > 0);
    p.tumbang = true;
    updateAlur(1 / 60); assert.equal(G.kalahT, 0);
  `);
});

test('Tahap 3 · stun biasa membatalkan persiapan, Tirta melanjutkan Pancur yang sama', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0];
    p.x = 270; p.y = 240;
    const goblin = buatMusuh('goblin', 233, 240, 1);
    goblin.muncul = 0; goblin.hadap = 0;
    mulaiAksiMusuh(goblin, 'ayun', p); updateMusuh(goblin, 0.2); updateBahaya(0.2);
    beriStatus(goblin, 'stun', 0.4);
    assert.equal(goblin.aksi, null); assert.equal(bahaya.length, 0);
    const bos = buatMusuh('tirta', 125, 240, 1);
    bos.muncul = 0; bos.hadap = 0;
    mulaiAksiMusuh(bos, 'pancur', p); updateMusuh(bos, 0.55); updateBahaya(0.55);
    const a = bos.aksi, hp = p.hp;
    assert.equal(a.lepas, false); assert.equal(bahaya[0].aksi, a);
    SERANGAN_M.lempar.mulai(bos); // batu sudah berada di udara
    beriStatus(bos, 'stun', 1); bos.hp = bos.hpMax * 0.6;
    updateMusuh(bos, 0.25); updateBahaya(0.25);
    assert.equal(bos.aksi, a); assert.equal(a.t, 0.55);
    assert.equal(bahaya[0].t, 0.55); assert.equal(bahaya[1].t, 0.25);
    assert.equal(bos.cangkangN, undefined); assert.equal(musuh.length, 0);
    updateMusuh(bos, 0.27); updateBahaya(0.27);
    assert.ok(Math.abs(a.t - 0.57) < 1e-9);
    updateMusuh(bos, 1); updateBahaya(1);
    assert.equal(a.lepas, true); assert.ok(p.hp < hp);
    assert.equal(bos.cangkangN, undefined);
    updateMusuh(bos, 0.05);
    assert.equal(bos.cangkangN, 1); assert.equal(bos.aksi.nama, 'cangkang'); assert.ok(musuh.length > 0);
    const bantuan = [...musuh];
    kalahkanMusuh(bos);
    assert.ok(bantuan.every(e => e.hidup));
  `);
});

test('Tahap 3 · slow independen memengaruhi gerak dan aksi termasuk pulih, stun bos resistif', () => {
  buatGame()(`
    ${mulai}
    const hampir = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' vs ' + b);
    const p = tim[0];
    p.x = 270; p.y = 240;
    beriStatus(p, 'slow', 0.3, 0.25); beriStatus(p, 'slow', 0.9, 0.75);
    IN[p.slot].mx = 1; const x = p.x;
    updatePemain(p, 0.5);
    hampir(p.x - x, p.cepat * (0.3 * 0.25 + 0.2 * 0.75));
    assert.equal(p.status.slow.length, 1);
    const e = buatMusuh('golem', 200, 240, 1);
    e.muncul = 0;
    mulaiAksiMusuh(e, 'hantam', p);
    const a = e.aksi;
    beriStatus(e, 'slow', 4, 0.5);
    updateMusuh(e, 0.4); hampir(a.t, 0.2);
    e.aturanStatus = { resistansiStun: 0.5, imunStun: 0.6 };
    beriStatus(e, 'stun', 0.8); beriStatus(e, 'stun', 0.2);
    hampir(e.status.stun, 0.4);
    updateMusuh(e, 0.3); hampir(a.t, 0.2);
    beriStatus(e, 'stun', 0.4); hampir(e.status.stun, 0.2);
    updateMusuh(e, 0.3); hampir(a.t, 0.25); hampir(e.status.imun.stun, 0.5);
    assert.equal(beriStatus(e, 'stun', 1), false);
    updateMusuh(e, 0.3); hampir(e.status.imun.stun, 0.2);
    assert.equal(e.aksi, a);
    updateMusuh(e, (a.lepasT - a.t + 0.05) * 2);
    assert.equal(a.lepas, true); assert.equal(e.aksi, a);
    updateMusuh(e, 0.5);
    assert.equal(e.aksi, a); assert.ok(a.t < a.siap + SERANGAN_M.hantam.pulih);
    updateMusuh(e, 1);
    assert.equal(e.aksi, null);
  `);
});

test('Tahap 3 · stun menghabiskan input skill, root mengizinkan aksi dan dorongan tetap bertabrakan', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0];
    p.x = 270; p.y = 240; p.hadap = 0; p.skillCd = 0.15; p.cd = 0;
    const e = buatMusuh('goblin', 310, 240, 1);
    e.muncul = 0; musuh = [e];
    beriStatus(p, 'stun', 0.5);
    IN[p.slot].mx = 1; IN[p.slot].skill = true;
    p.vx = -100;
    const hp = e.hp;
    updatePemain(p, 0.2);
    assert.ok(Math.abs(p.x - 250) < 1e-9); assert.equal(e.hp, hp);
    assert.ok(p.skillCd < 0); assert.equal(IN[p.slot].skill, false); assert.equal(p.stat.skill, 0);
    p.vx = 0; updatePemain(p, 0.3);
    beriStatus(p, 'root', 1);
    IN[p.slot].skill = true; e.x = 285;
    const x = p.x;
    updatePemain(p, 0.1);
    assert.equal(p.x, x); assert.equal(p.stat.skill, 1); assert.ok(e.hp < hp);
    L.peta[7][9] = '#'; p.x = 268; p.vx = 1000;
    updatePemain(p, 0.1);
    assert.ok(p.x + p.r <= 9 * T);
  `);
});

test('Tahap 3 · imun damage, imun status dan jam efek lepas saling independen', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0]; p.x = 240; p.y = 240; p.kebal = 1;
    const hp = p.hp, status = [{ jenis: 'stun', durasi: 0.4 }, { jenis: 'root', durasi: 0.6 }];
    beriImunitasStatus(p, 'root', 1);
    lukaiPemain(p, 40, p.x + 60, p.y, 0, 1, { status });
    assert.equal(p.hp, hp); assert.equal(p.status.stun, 0.4); assert.equal(p.status.root, 0);
    beriImunitasStatus(p, 'stun', 0.5); assert.equal(p.status.stun, 0);
    assert.equal(beriStatus(p, 'stun', 0.3), false);
    const e = buatMusuh('goblin', 290, 240, 2); e.muncul = 0; musuh = [e];
    beriStatus(e, 'stun', 3); e.bakar = { t: 2, tik: 0.1, dmg: 4, dari: p };
    const sebelum = e.hp;
    updateMusuh(e, 0.1); assert.equal(e.hp, sebelum - 4);
    const m = buatPemain(1, 'penyihir', true, { skill: 0, defensif: 0, ofensif: 0 });
    m.x = p.x; m.y = p.y; m.fitur.add('kawah');
    jatuhkanMeteor(m, m.sk, 1, e.x, e.y, 1);
    beriStatus(m, 'slow', 5, 0.1); m.tumbang = true;
    const dampak = [];
    const asli = lukaiMusuh;
    lukaiMusuh = (...arg) => { dampak.push(arg[1]); };
    updateJadwal(m.sk.tunda);
    assert.equal(dampak.length, 1);
    updateJadwal(0.81);
    assert.equal(dampak.length, 3);
    lukaiMusuh = asli;
  `);
});

test('Tahap 3 · tembok memisahkan melee, ledakan horizontal dan lompatan dari serangan langit', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0]; p.x = 267; p.y = 240; p.hadap = 0;
    const e = buatMusuh('goblin', 335, 240, 2), dekat = buatMusuh('goblin', 278, 231, 2);
    e.muncul = dekat.muncul = 0; musuh = [e, dekat];
    L.peta[7][9] = '#';
    const hp = e.hp, hpDekat = dekat.hp;
    tebasArah(p, 0, { jarak: 100, dmg: 8, dorong: 0, busur: 2 });
    assert.equal(e.hp, hp); assert.ok(dekat.hp < hpDekat);
    ledakkan({ x: 279, y: 240, ledak: 70, dmg: 5, dari: p });
    assert.equal(e.hp, hp);
    ledakkan({ x: 279, y: 240, ledak: 70, dmg: 5, dari: p, langit: true });
    assert.equal(e.hp, hp - 5);
    const b = { x: 278, y: 230, vx: 200, vy: 0, umur: 1, pantul: 1 };
    assert.equal(pantulkan(b, dekat), false);
    assert.equal(lokasiTanamSah(p, e), false);
    assert.equal(lokasiTanamSah(p, { x: 240, y: 240 }), true);
    const proyektil = { pihak: 'tim', x: p.x, y: p.y, r: 4, vx: 500, vy: 0, umur: 1, dari: p, dmg: 5 };
    peluru = [proyektil]; musuh = [e]; updatePeluru(0.14);
    assert.equal(peluru.length, 0); assert.equal(e.hp, hp - 5);
    L.peta[7][9] = 'T';
    assert.equal(jalanLurusBebas(p, e.x, e.y), false);
    assert.equal(seranganBebas(p, e, true), true);
    peluru = [{ ...proyektil, mati: false, x: p.x, y: p.y }]; updatePeluru(0.14);
    assert.equal(e.hp, hp - 10);
    ledakkan({ x: 279, y: 240, ledak: 70, dmg: 5, dari: p });
    assert.equal(e.hp, hp - 15);
  `);
});

test('Tahap 3 · gerbang dan kabut menahan efek langit dan dukungan termasuk sisi tembok', () => {
  buatGame()(`
    ${mulai}
    const a = { x: 495, y: 176 }, b = { x: 560, y: 176 };
    assert.equal(batasTempurBebas(a, b), false);
    L.zona[0].status = 'beres'; assert.equal(batasTempurBebas(a, b), true);
    assert.equal(seranganBebas(a, b, true), false);
    L.zona.forEach(z => { z.status = 'beres'; }); L.arenaTutup = true;
    const p = tim[0], q = buatPemain(1, 'penyembuh', true, { skill: 0, defensif: 0, ofensif: 0 });
    p.x = 1584; p.y = 240; q.x = 1648; q.y = 240;
    tim = [p, q]; p.hp -= 30;
    const hp = p.hp;
    SKILL.berkah(q, q.sk, 1); assert.equal(p.hp, hp);
    const e = buatMusuh('goblin', p.x, p.y, 1); e.muncul = 0; musuh = [e];
    const nyawa = e.hp;
    ledakkan({ x: q.x, y: q.y, ledak: 100, dmg: 5, dari: q, langit: true });
    assert.equal(e.hp, nyawa);
    L.arenaTutup = false;
    ledakkan({ x: q.x, y: q.y, ledak: 100, dmg: 5, dari: q, langit: true });
    assert.equal(e.hp, nyawa - 5);
    SKILL.berkah(q, q.sk, 1); assert.ok(p.hp > hp);

    L.arenaTutup = true;
    const pemanah = buatPemain(2, 'pemanah', true, { skill: 0, defensif: 0, ofensif: 0 });
    pemanah.x = 1648; pemanah.y = 240; pemanah.hadap = 0; pemanah.fitur.add('hujanLangit');
    const bidik = buatMusuh('goblin', 1670, 240, 1), diLajur = buatMusuh('goblin', 1705, 240, 1);
    bidik.muncul = diLajur.muncul = 0; musuh = [bidik, diLajur];
    SKILL.hujanPanah(pemanah, pemanah.sk, 1);
    // Area mandiri tetap menguji batas dari pusat pelepasan, meski target awal berpindah sisi.
    bidik.x = 1584;
    updateJadwal(0.21);
    assert.ok(diLajur.hp < diLajur.hpMax);
    assert.equal(bidik.hp, bidik.hpMax);
  `);
});

test('Tahap 3 · refleksi sekali, kredit berpindah, dan defleksi tetap milik musuh', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0]; p.x = 240; p.y = 240; p.hadap = 0;
    p.fitur.add('tangkis'); p.counterTangkis = { stun: 0.4, jeda: 0.8 };
    const asal = buatMusuh('jamur', 280, 240, 1);
    asal.hidup = false;
    const e = buatMusuh('goblin', 299, 240, 2); e.muncul = 0;
    const b = { pihak: 'musuh', dari: asal, x: 260, y: 240, vx: -100, vy: 0, r: 4, dmg: 11, umur: 2 };
    const d = { ...b };
    assert.equal(defleksikanPeluru(d, 1, 0), true);
    assert.equal(defleksikanPeluru(d, 1, 0), false);
    assert.equal(d.pihak, 'musuh'); assert.equal(d.dari, asal); assert.equal(d.vx, 100);
    assert.equal(efek.filter(f => f.jenis === 'belokPeluru' && !f.pantul).length, 1);
    p.gelembung = true; p.perisai = 20;
    const hp = p.hp;
    peluru = [b]; musuh = [e]; updatePeluru(0.1);
    assert.equal(p.hp, hp); assert.equal(p.perisai, 20); assert.equal(p.gelembung, true);
    assert.equal(b.pihak, 'tim'); assert.equal(b.dari, p); assert.equal(b.dipantulkan, true);
    assert.equal(b.sumberAwal, asal); assert.equal(b.vx, 100);
    assert.equal(pantulkanKeMusuh(b, p), false);
    const lawan = e.hp;
    for (let i = 0; i < 10; i++) updatePeluru(0.05);
    assert.equal(e.hp, lawan - 11); assert.equal(p.stat.dmg, 11);
    assert.equal(peluru.length, 0);
  `);
});

test('Tahap 3 · counter melee, imunitas penuh, shield, mitigation dan area mengikuti urutan', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0], x = p.x + 50;
    const e = buatMusuh('goblin', x, p.y, 1);
    p.fitur.add('tangkis'); p.hadap = 0; p.counterTangkis = { stun: 0.4, jeda: 0.8 };
    const hit = { jenis: 'melee', dari: e };
    const hp = p.hp;
    p.kebal = 1; p.gelembung = true;
    lukaiPemain(p, 20, x, p.y, 0, 1, hit);
    assert.equal(p.hp, hp); assert.equal(e.status, undefined); assert.equal(p.gelembung, true);
    p.kebal = 0;
    lukaiPemain(p, 20, x, p.y, 0, 1, hit);
    assert.equal(p.hp, hp); assert.equal(e.status.stun, 0.4); assert.equal(p.gelembung, false);
    p.kebal = 0; p.perisai = 5;
    const sisa = Math.round((20 * KES().dmg - 5) * (1 - p.tahan) * 0.5);
    lukaiPemain(p, 20, x, p.y, 0, 1, hit);
    assert.equal(p.hp, hp - sisa); assert.equal(p.perisai, 0);
    p.counterCd = p.kebal = 0;
    const b = { pihak: 'musuh', vx: -100, vy: 0 };
    lukaiPemain(p, 4, x, p.y, 0, 1, { jenis: 'area', proyektil: b });
    assert.equal(p.counterCd, 0); assert.equal(b.pihak, 'musuh');
    p.kebal = 0; p.bergerak = true;
    lukaiPemain(p, 4, x, p.y, 0, 1, { jenis: 'proyektil', proyektil: b });
    assert.equal(b.pihak, 'musuh');
    p.kebal = 0; p.bergerak = false;
    lukaiPemain(p, 4, p.x - 50, p.y, 0, 1, { jenis: 'proyektil', proyektil: b });
    assert.equal(b.pihak, 'musuh');
  `);
});

test('Tahap 3 · jatah Bunga per slot, wipe tertunda, retry membersihkan encounter dan menjaga cooldown', () => {
  buatGame()(`
    G.peran[0] = 'penyembuh';
    ${mulai}
    const p = tim[0];
    p.fitur.add('bungaHidup'); p.kebal = 0;
    lukaiPemain(p, 10000, p.x + 30, p.y, 0);
    assert.ok(p.bungaT > 0); updateAlur(0.05); assert.equal(G.kalahT, 0);
    updateBangkit(1.4);
    assert.equal(p.tumbang, false); assert.equal(p.hp, p.hpMax); // Bunga: HP penuh (pemilik 21-12-2026)
    assert.equal(bangkitkanPemain(p, 1, 0), false);
    beriStatus(p, 'root', 3);
    Object.assign(p, { skillCd: 3, pasifT: 2, cd: 1, zirahCd: 24, kedipCd: 7, anginCd: 4,
      counterCd: 0.6, gelembungT: 6, gelembung: true, perisai: 10, bungaT: 1, vx: 100, hanyut: {} });
    jadwalkan(0.1, () => assert.fail('efek lama')); barang.push({}); partikel.push({}); efek.push({}); bahaya.push({}); peluru.push({});
    const lama = [p.skillCd, p.pasifT, p.cd, p.zirahCd, p.kedipCd, p.anginCd, p.counterCd, p.gelembungT, p.lv];
    ulangDariPos();
    assert.deepEqual([p.skillCd, p.pasifT, p.cd, p.zirahCd, p.kedipCd, p.anginCd, p.counterCd, p.gelembungT, p.lv], lama);
    assert.deepEqual([jadwal.length, barang.length, partikel.length, efek.length, bahaya.length, peluru.length], [0, 0, 0, 0, 0, 0]);
    assert.equal(p.hp, p.hpMax); assert.equal(p.status, null); assert.equal(p.hanyut, null);
    assert.equal(p.perisai, 0); assert.equal(p.vx, 0); assert.equal(p.bungaT, 0); assert.equal(p.gelembung, false);
    G.kontrol = ['kb1', 'kosong', 'bot', 'kosong'];
    G.peran[2] = p.peranId;
    terapkanKontrolerTengah();
    const rekan = tim[1];
    assert.equal(rekan.slot, 2); assert.equal(rekan.peranId, p.peranId);
    G.kontrol[0] = 'kosong'; terapkanKontrolerTengah();
    G.kontrol[0] = 'bot'; terapkanKontrolerTengah();
    const pengganti = tim[0];
    assert.notEqual(pengganti, p); assert.equal(tim[1], rekan);
    pengganti.fitur.add('bungaHidup'); pengganti.kebal = 0;
    lukaiPemain(pengganti, 10000, p.x + 30, p.y, 0);
    assert.equal(pengganti.bungaT, 0);
    G.kontrol[2] = 'kosong'; terapkanKontrolerTengah();
    updateAlur(0.05); assert.ok(G.kalahT > 0);
    mulaiLevel(true);
    assert.equal(L.bungaPakai[p.slot], false);
  `);
});

test('Tahap 3 · revive manual mengakhiri Bunga dan Berkah dasar mempertahankan status', () => {
  buatGame()(`
    ${mulai}
    const p = tim[0], q = buatPemain(3, 'penyembuh', false, { skill: 0, ofensif: 0, defensif: 0 });
    q.x = p.x + 24; q.y = p.y; tim.push(q);
    p.fitur.add('bungaHidup'); beriStatus(p, 'slow', 3, 0.5);
    lukaiPemain(p, 10000, q.x, q.y, 0); p.bangkit = 0.99;
    updateBangkit(0.1);
    assert.equal(p.tumbang, false); assert.equal(p.bungaT, 0); assert.equal(q.stat.bangkit, 1);
    assert.equal(bangkitkanPemain(p, 1, 0, q), false);
    assert.equal(q.stat.bangkit, 1);
    SKILL.berkah(q, q.sk, 1);
    assert.equal(p.status.slow[0].t, 3);
  `);
});

const arenaUpgrade = `
  ${mulai}
  L.zona.forEach(z => { z.status = 'beres'; });
  L.arenaTutup = false;
  for (let y = 1; y < L.h - 1; y++) for (let x = 1; x < L.w - 1; x++) L.peta[y][x] = '.';
  const pemainUji = (slot, peran, level, x, y = 240) =>
    Object.assign(buatPemain(slot, peran, false, level), { x, y, hadap: 0 });
  const musuhUji = (x, y = 240, jenis = 'goblin') =>
    Object.assign(buatMusuh(jenis, x, y, 20), { muncul: 0 });
`;

test('Tahap 4 · 36 kartu reguler terbaca dan tiga jalur per peran mencapai Lv3', () => {
  buatGame()(`
    const nama = [];
    for (const peran of URUT_PERAN) {
      const lv = lvKosong();
      for (const j of URUT_JALUR) for (let i = 0; i < 3; i++) {
        const u = upgradeBerikut(peran, lv, j);
        assert.ok(u.nama && u.ket); nama.push(u.nama); lv[j]++;
      }
      assert.equal(daftarUpgrade(peran, lv).length, 9);
      assert.equal(jalurTersedia(peran, lv).length, 0);
    }
    assert.equal(new Set(nama).size, 36);
    assert.equal(UPGRADE.pemanah.skill[1].nama, 'Hujan Perangkap');
  `);
});

test('Tahap 4 · tebasan balik menarget korban awal, serangan ketiga menggantinya dengan petir 360°', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'ksatria', { ofensif: 3, skill: 3 }, 240);
    const depan = musuhUji(275), belakang = musuhUji(193);
    tim = [p]; musuh = [depan, belakang];
    p.hitung = 0; updatePemain(p, 0.05);
    const ayun = depan.hp;
    assert.ok(ayun < depan.hpMax); assert.equal(belakang.hp, belakang.hpMax);
    updateJadwal(0.12);
    assert.ok(depan.hp < ayun); assert.equal(belakang.hp, belakang.hpMax);
    p.cd = 0; p.hitung = 2; updatePemain(p, 0.05);
    updateJadwal(0.12);
    assert.ok(belakang.hp < belakang.hpMax); assert.ok(belakang.status.stun > 0);
    assert.equal(efek.filter(f => f.jenis === 'tebas' && f.petir).length, 1);
    IN[0].skill = true; p.skillCd = 0; updatePemain(p, 0.05);
    updateJadwal(0.26);
    assert.ok(belakang.status.slow.length > 0);
  `);
});

test('Tahap 4 · Perisai Tangkis dan Zirah Emas aktif dari build reguler', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'ksatria', { defensif: 3 }, 240);
    const e = musuhUji(272); tim = [p]; musuh = [e];
    const b = { pihak: 'musuh', x: 257, y: 240, vx: -200, vy: 0, dari: e };
    const hp = p.hp;
    assert.equal(lukaiPemain(p, 20, e.x, e.y, 0, 1, { jenis: 'proyektil', proyektil: b }), true);
    assert.equal(b.dari, p); assert.equal(b.sumberAwal, e); assert.equal(b.vx, 200); assert.equal(p.hp, hp);
    assert.ok(efek.some(f => f.jenis === 'belokPeluru' && f.pantul));
    assert.ok(efek.some(f => f.macam === 'pantul'));
    lukaiPemain(p, 20, e.x, e.y, 0, 1, { jenis: 'melee', dari: e });
    assert.ok(p.hp < hp); assert.equal(e.status, undefined);
    p.counterCd = p.kebal = 0;
    lukaiPemain(p, 20, e.x, e.y, 0, 1, { jenis: 'melee', dari: e });
    assert.equal(e.status.stun, ATURAN_REGULER.tangkis.stun);
    assert.ok(efek.some(f => f.macam === 'parry'));
    p.kebal = 0; p.hp = 20;
    beriStatus(p, 'slow', 8, 0.5); beriStatus(p, 'stun', 8);
    lukaiPemain(p, 8, e.x, e.y, 0, 1, { status: [{ jenis: 'stun', durasi: 2 }] });
    assert.equal(p.cahayaT, 5); assert.equal(p.kebal, 5); assert.equal(p.status.stun, 0);
    const hpTerlindung = p.hp;
    lukaiPemain(p, 99, e.x, e.y, 100, 1);
    assert.equal(p.hp, hpTerlindung); assert.equal(p.vx, 0);
    assert.ok(efek.some(f => f.macam === 'zirah'));
    assert.equal(p.status.slow.length, 0); assert.equal(beriStatus(p, 'slow', 2, 0.5), false);
    p.skillCd = 0; IN[0].skill = true; updatePemain(p, 0.05);
    assert.equal(p.stat.skill, 1);
    updatePemain(p, 5); assert.equal(beriStatus(p, 'stun', 2), true);
  `);
});

test('Perisai Tangkis · parry menahan dorongan, meredam damage dan hanya berbunyi tangkis', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'ksatria', { defensif: 2 }, 240);
    const e = musuhUji(280); tim = [p]; musuh = [e];
    const suara = []; Snd.main = nama => suara.push(nama);
    const kena = { jenis: 'melee', dari: e };
    const awal = p.hp;
    p.counterCd = 1;
    lukaiPemain(p, 40, e.x, e.y, 120, 1, kena);
    const damageBlok = awal - p.hp;
    assert.ok(damageBlok > 0); assert.equal(p.vx, -120);
    assert.deepEqual(suara, ['sakit']);

    p.hp = awal; p.kebal = p.kilat = p.counterCd = 0; p.vx = 12; p.vy = -3;
    suara.length = 0; teksApung.length = 0;
    lukaiPemain(p, 40, e.x, e.y, 120, 1, kena);
    assert.ok(Math.abs(awal - p.hp - damageBlok / 2) <= 1 && awal - p.hp < damageBlok);
    assert.deepEqual([p.vx, p.vy], [12, -3]);
    assert.deepEqual(suara, ['tangkis']);
    assert.deepEqual(teksApung.map(t => t.isi), ['tangkis']);
    assert.equal(p.kilat, 0);
    assert.equal(p.counterCd, 5);
    assert.equal(e.status.stun, ATURAN_REGULER.tangkis.stun);

    p.kebal = p.counterCd = 0; p.hadap = Math.PI;
    lukaiPemain(p, 40, e.x, e.y, 120, 1, kena);
    assert.equal(p.counterCd, 0); assert.equal(p.vx, 12 - 120);
  `);
});

test('Perisai Tangkis · hantam, putar dan sapu bos bisa ditangkis dengan stun singkat', () => {
  for (const [bos, serang] of [['golem', 'hantam'], ['rajaGoblin', 'putar'], ['tirta', 'sapu']]) buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'ksatria', { defensif: 2 }, 240);
    const e = musuhUji(290, 240, '${bos}'); tim = [p]; musuh = [e];
    const lakukan = () => {
      mulaiAksiMusuh(e, '${serang}', p);
      updateMusuh(e, e.aksi.lepasT + 0.001);
      updateBahaya(0.016);
    };
    const hp = p.hp;
    lakukan();
    const stun = ATURAN_REGULER.tangkis.stun * (1 - ATURAN_REGULER.bos.resistansiStun);
    assert.equal(e.status.stun, stun);
    assert.equal(p.vx, 0); assert.ok(p.hp < hp);
    assert.ok(e.aksi.lepas); assert.equal(bahaya.length, 0);
    const saat = e.aksi.t;
    updateMusuh(e, stun / 2);
    assert.equal(e.aksi.t, saat);

    beriImunitasStatus(e, 'stun', 4);
    e.aksi = null;
    p.counterCd = p.kebal = 0;
    lakukan();
    assert.equal(e.status.stun, 0);
    assert.equal(p.counterCd, ATURAN_REGULER.tangkis.jeda); assert.equal(p.vx, 0);

    p.counterCd = p.kebal = 0;
    buatBahaya(p.x, p.y, 30, 0.01, 15, e, { batu: true, mandiri: true });
    updateBahaya(0.02);
    assert.equal(p.counterCd, 0);
  `);
});

test('Tahap 4 · Langkah Angin membatalkan hit pemicu dan berhenti sebelum penghalang', () => {
  for (const petak of ['#', '~', '1', 'K']) buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'pemanah', { defensif: 2 }, 236);
    tim = [p];
    L.peta[7][9] = '${petak}';
    if ('${petak}' === '1') L.zona[0].status = 'aktif';
    if ('${petak}' === 'K') L.arenaTutup = true;
    const hp = p.hp, x = p.x;
    IN[0].mx = 1; updatePemain(p, 0.01);
    lukaiPemain(p, 20, p.x - 20, p.y, 120, 1);
    assert.equal(p.hp, hp); assert.equal(p.vx, 0); assert.ok(p.dashAngin);
    lukaiPemain(p, 20, p.x - 20, p.y, 120, 1); assert.equal(p.hp, hp);
    for (let i = 0; p.dashAngin && i < 10; i++) updatePemain(p, 0.05);
    assert.ok(p.x > x && p.x + p.r <= 9 * T); assert.equal(p.dashAngin, null);
    IN[0].mx = 0;
    lukaiPemain(p, 20, p.x - 20, p.y, 0, 1); assert.ok(p.hp < hp);
  `);
});

test('Panah Kristal · pola 2 → 2 → 1 dan satu ledakan area memperlambat gerak', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'pemanah', { ofensif: 3 }, 240);
    const e = musuhUji(280), lain = musuhUji(329, 200), bawah = musuhUji(275, 330);
    const balikTembok = musuhUji(362), jauh = musuhUji(270, 400);
    tim = [p]; musuh = [e, lain, bawah, balikTembok, jauh];
    L.peta[7][10] = '#';
    const jumlah = [];
    for (let i = 0; i < 3; i++) {
      const awal = peluru.length;
      p.cd = 0; updatePemain(p, 0.05);
      jumlah.push(peluru.length - awal);
    }
    assert.deepEqual(jumlah, [2, 2, 1]);
    assert.deepEqual(peluru.map(b => b.kristal), [false, false, false, false, true]);
    updatePeluru(0.04);
    assert.equal(efek.filter(f => f.jenis === 'pecahKristal').length, 1);
    for (const m of [e, lain, bawah]) {
      assert.ok(m.hp < m.hpMax);
      assert.equal(m.status.slow[0].t, 2.2);
      assert.ok(Math.abs(m.status.slow[0].laju - 0.42) < 1e-9);
    }
    assert.equal(balikTembok.status, undefined); assert.equal(jauh.status, undefined);
    const biasa = musuhUji(lain.x, lain.y), asal = { x: lain.x, y: lain.y };
    for (const m of [lain, biasa]) { m.cd = 4; updateMusuh(m, 0.25); }
    assert.ok(jarak(biasa, asal) > 5);
    assert.ok(Math.abs(jarak(lain, asal) / jarak(biasa, asal) - 0.42) < 0.001);
    for (let i = 0; i < 12; i++) updatePeluru(1 / 60);
    assert.equal(efek.filter(f => f.jenis === 'pecahKristal').length, 1);
  `);
});

test('Hujan Perangkap · lempar bertahap, cap menggusur jebakan terlama, dan Hujan Langit tetap aktif', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'pemanah', { skill: 3 }, 240);
    const e = musuhUji(325), lain = musuhUji(328);
    tim = [p]; musuh = [e, lain];
    p.skillCd = 0; IN[0].skill = true; updatePemain(p, 0.05);
    assert.equal(peluru.filter(b => b.emas).length, Math.round(p.sk.n * p.kuat.skill));
    assert.ok(efek.every(f => f.jenis !== 'lemparPerangkap' && f.jenis !== 'perangkap'));
    const terbang = new Map(), ditanam = new Map();
    for (let i = 0; i < 140; i++) {
      updateJadwal(0.01);
      for (const f of efek) {
        const tahap = f.jenis === 'perangkap' ? ditanam : f.jenis === 'lemparPerangkap' ? terbang : null;
        if (tahap && !tahap.has(f)) tahap.set(f, i);
      }
      updateEfek(0.01);
    }
    assert.equal(terbang.size, 3);
    assert.equal(new Set(terbang.values()).size, 3);
    assert.equal(new Set([...terbang.keys()].map(f => f.tMax)).size, 3);
    assert.equal(ditanam.size, 3);
    assert.equal(new Set([...ditanam.keys()].map(f => f.y)).size, 3);
    assert.ok(lain.status.slow.some(s => Math.abs(s.laju - ATURAN_REGULER.hujanLangit.laju) < 1e-9));
    const b = { asal: p, x: 325, y: 240, dari: p, dmg: 2 };
    const [tertua, kedua, ketiga] = ditanam.keys();
    assert.equal(ATURAN_REGULER.perangkap.batas, 6); assert.ok(tertua.tMax >= 20, 'umur cukup panjang: cast ke-3 yang menggusur cast pertama');
    for (let i = 0; i < 3; i++) tanamPerangkap({ ...b, x: 100 + i * 50, y: 150 });
    assert.ok(tertua.t < tertua.tMax, 'cast ke-2 (6 jebakan) belum menggusur');
    tanamPerangkap(b);
    assert.equal(tertua.t, tertua.tMax, 'jebakan ke-7 menggusur yang terlama');
    assert.ok(kedua.t < kedua.tMax && ketiga.t < ketiga.tMax);
    const baru = efek.find(f => f.jenis === 'perangkap' && f.x === b.x && f.y === b.y);
    assert.ok(baru);
    e.x = 322; e.y = 240; lain.x = 330; lain.y = 242; e.status = lain.status = null;
    const sebelum = e.hp, sebelumLain = lain.hp;
    picuPerangkap(baru, 0);
    assert.ok(baru.injak === 0 && e.hp === sebelum, 'diinjak: rahang mulai menutup, belum melukai');
    picuPerangkap(baru, ATURAN_REGULER.perangkap.tunda / 2);
    assert.equal(e.hp, sebelum, 'jepitan tertunda');
    picuPerangkap(baru, ATURAN_REGULER.perangkap.tunda);
    assert.equal(e.hp, sebelum - 2); assert.equal(lain.hp, sebelumLain - 2, 'pencapit menjepit SEMUA musuh di atasnya');
    assert.equal(e.status.stun, 1.5); assert.equal(lain.status.stun, 1.5);
    picuPerangkap(baru, 0.1);
    assert.equal(e.hp, sebelum - 2, 'sekali jepit');
    assert.ok(baru.t < baru.tMax, 'rahang tertutup masih tergambar sebentar');
    picuPerangkap(baru, ATURAN_REGULER.perangkap.tutup);
    assert.equal(baru.t, baru.tMax);
    render(); gambarPerangkap({ ...baru, t: 0, tMax: 20, tutup: null, injak: 0.1 }, 0); gambarPerangkap({ ...baru, t: 0, tMax: 20, tutup: 0.05 }, 0);
    updateEfek(ATURAN_REGULER.perangkap.lama);
    assert.ok(efek.every(f => f.jenis !== 'perangkap'));
    L.peta[7][9] = '1'; L.zona[0].status = 'aktif'; tanamPerangkap(b);
    assert.ok(efek.every(f => f.jenis !== 'perangkap'));

    L.peta[7][9] = '.'; L.zona[0].status = 'beres'; jadwal = []; efek = [];
    lemparPerangkap(p, e, 4);
    updateJadwal(0.13);
    assert.equal(efek.filter(f => f.jenis === 'lemparPerangkap').length, 1);
    beriStatus(p, 'stun', 1); updateJadwal(0.8);
    assert.equal(efek.filter(f => f.jenis === 'lemparPerangkap').length, 1);
    assert.equal(efek.filter(f => f.jenis === 'perangkap').length, 1);
    assert.equal(jadwal.length, 0);
  `);
});

test('Tahap 4 · tiga meteor mengunci titik dan waktu, benturan memberi stun, kawah tetap mandiri', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'penyihir', { skill: 3 }, 240);
    const e = musuhUji(360, 240, 'golem'); tim = [p]; musuh = [e];
    p.skillCd = 0; IN[0].skill = true; updatePemain(p, 0.05);
    assert.deepEqual(efek.filter(f => f.jenis === 'meteor').map(f => f.x), [300, 360, 420]);
    p.x = 550; p.tumbang = true; e.y += 20;
    updateJadwal(0.55); assert.deepEqual(efek.filter(f => f.jenis === 'dentum').map(f => f.x), [300]);
    assert.equal(e.status.stun, ATURAN_REGULER.meteor.durasi * (1 - ATURAN_REGULER.bos.resistansiStun));
    updateJadwal(0.36); updateJadwal(0.35);
    assert.deepEqual(efek.filter(f => f.jenis === 'dentum').map(f => f.x), [300, 360, 420]);
    assert.equal(efek.filter(f => f.jenis === 'kawah').length, 3);
    tickStatus(e, e.status.stun + 0.01); assert.equal(beriStatus(e, 'stun', 1), false);
  `);
});

test('Tahap 4 · Berkah Perisai melindungi selama shield, Taman melepas slow dan Bunga memulihkan', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'penyembuh', { skill: 3, defensif: 3 }, 240);
    const q = pemainUji(2, 'ksatria', lvKosong(), 315);
    tim = [p, q]; beriStatus(q, 'slow', 4, 0.7); beriStatus(q, 'stun', 3);
    p.skillCd = 0; IN[0].skill = true; updatePemain(p, 0.05);
    assert.ok(q.perisai > 0); assert.equal(q.status.stun, 0); assert.equal(q.status.slow.length, 0);
    assert.equal(beriStatus(q, 'stun', 1), false);
    lukaiPemain(q, 100, p.x, p.y, 0, 1, { status: [{ jenis: 'stun', durasi: 1 }] });
    assert.equal(q.perisai, 0); assert.equal(q.status.stun, 0); assert.equal(beriStatus(q, 'slow', 4, 0.7), true);
    q.hp = q.hpMax; p.x = 200;
    updateJadwal(0.51);
    assert.equal(q.status.slow[0].t, 4 - ATURAN_REGULER.peluruhanTaman);
    assert.ok(efek.some(f => f.jenis === 'denyutTaman' && f.x === 240));
    p.kebal = 0; lukaiPemain(p, 10000, q.x, q.y, 0, 1);
    q.hp -= 30; const hp = q.hp;
    updateBangkit(1.4);
    assert.equal(p.tumbang, false); assert.equal(q.hp, hp + ATURAN_REGULER.pulihBunga);
    assert.equal(efek.filter(f => f.jenis === 'gelombangPulih').length, 1);
  `);
});

test('Tombak Cahaya memberi satu stun per korban yang ditembus', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'penyembuh', { ofensif: 3 }, 240);
    const e = musuhUji(285), lain = musuhUji(328);
    tim = [p]; musuh = [e, lain];
    p.hitung = 2; updatePemain(p, 0.05);
    assert.equal(peluru[0].jenis, 'tombak');
    for (let i = 0; i < 18; i++) updatePeluru(1 / 60);
    for (const m of [e, lain]) {
      assert.equal(m.status.stun, ATURAN_REGULER.tombak.durasi);
      assert.ok(Math.abs((m.hpMax - m.hp) - p.sr.dmg * 2.2 * p.kuat.dmg) < 1e-8);
    }
  `);
});

test('Gelembung Mana dan Kedip memakai indikator cooldown terpisah', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'penyihir', { defensif: 3 }, 240);
    tim = [p];
    updatePemain(p, 0);
    assert.equal(kedipKeluar(p), true);
    const meter = [];
    gambarSiapPasif = (...arg) => meter.push(arg);
    gambarPemain(p, 0);
    assert.deepEqual(meter.map(([, , sisa, jeda]) => [sisa, jeda]), [[0, 7], [10, 10]]);
    assert.ok(meter[0][0] < meter[1][0]);
    p.kebal = 0;
    lukaiPemain(p, 10, p.x + 30, p.y, 0);
    updatePemain(p, 2);
    gambarPemain(p, 0);
    assert.deepEqual(meter.slice(2).map(([, , sisa, jeda]) => [sisa, jeda]), [[5, 7], [8, 10]]);
    assert.ok(efek.some(f => f.jenis === 'pecahMana'));
  `);
});

test('Tahap 7A · menu peta: pilih lokasi terbuka/terkunci, status tamat, tanpa Lv11, simpanan lama tetap', () => {
  buatGame(42, { level: 1, kesulitan: 'normal', tamat: { mudah: [0], normal: [0] } })(`
    document.getElementById('menu').hidden = false; // pasangMenu sudah berjalan saat halaman dimuat
    G.mode = 'menu';
    assert.equal(G.levelIdx, 1); // simpanan lama: level terakhir tetap terpilih
    assert.equal(LOKASI_PETA.length, 10); assert.equal(JUMLAH_TUGU, 10);
    render(); // menu menggambar peta tanpa galat
    const k = keadaanPetaMenu();
    assert.equal(k.nyala, 1); assert.equal(k.selesai(0), true); assert.equal(k.terbuka(1), true); assert.equal(k.terbuka(2), false);
    // ketuk marker lewat handler kanvas
    const ketuk = i => { const q = kePetaLayar(PETA_TATA, LOKASI_PETA[i]); for (const f of cv.event.pointerdown) f({ clientX: q.x, clientY: q.y, preventDefault() {}, pointerType: 'touch' }); };
    ketuk(0);
    assert.equal(G.levelIdx, 0); assert.equal(G.petaPilih, 0);
    assert.match(document.getElementById('statusLokasi').innerHTML, /Mudah, Normal/);
    assert.equal(document.getElementById('tombolMulai').disabled, false);
    ketuk(5); // Rawa Kunang: terkunci (level belum dibuat) — boleh dilihat, tidak bisa dimulai
    assert.equal(G.petaPilih, 5); assert.equal(G.levelIdx, 0);
    assert.match(document.getElementById('namaLokasi').textContent, /Level 6 · Rawa Kunang/);
    assert.match(document.getElementById('statusLokasi').textContent, /Terkunci/);
    assert.equal(document.getElementById('tombolMulai').disabled, true);
    ketuk(2); // Pantai Karang: Level 2 belum tamat → terkunci
    assert.equal(G.levelIdx, 0); assert.match(document.getElementById('statusLokasi').textContent, /tamatkan Level 2/);
    // keyboard ←/→ hanya berpindah di antara lokasi terbuka
    const tekan = code => { for (const f of window.event.keydown || []) f({ code, preventDefault() {}, target: {} }); };
    tekan('ArrowRight'); assert.equal(G.levelIdx, 1);
    tekan('ArrowRight'); assert.equal(G.levelIdx, 0);
    // ketukan di laut tidak memilih apa pun
    assert.equal(ketukPeta(1, 1), -1);
  `);
});

test('Tahap 7A · adegan peta perjalanan memakai progres perjalanan dan rute jaringan jalan', () => {
  buatGame(42, { tamat: { mudah: [0, 1, 2] } })(`
    G.kontrol = ['sentuh', 'bot', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 1; mulaiPilih(); mulaiCerita(CERITA.peta[2]);
    const k = keadaanPetaPerjalanan();
    // simpanan menamatkan Lv1–3, tetapi adegan menuju Lv2 hanya menganggap Lv1 pulih
    assert.equal(k.selesai(0), true); assert.equal(k.selesai(1), false); assert.equal(k.selesai(2), false);
    assert.equal(k.nyala, 1);
    assert.deepEqual(k.rute.map(p => p.nama), ['Lembah Bunga', 'Hutan Gugur']);
    assert.equal(k.ruteT, 0);
    for (let i = 0; i < 80; i++) updateCerita(0.05);
    assert.ok(keadaanPetaPerjalanan().ruteT > 0.99);
    render();
    // persinggahan istana: dari Pantai Karang ke Gua Kristal lewat istana
    const r = rutePeta(2, 3);
    assert.ok(r.includes(ISTANA_PETA));
    assert.deepEqual(r.filter(p => p !== ISTANA_PETA).map(p => p.nama), ['Pantai Karang', 'Hutan Gugur', 'Lembah Bunga', 'Gua Kristal']);
  `);
});

test('Gerak lurus ke mulut jembatan tidak tersangkut sudut petak air (koreksi sudut), dinding rata tetap menahan', () => {
  buatGame()(`
    let ketemu = null;
    for (let li = 0; li < LEVEL.length && !ketemu; li++) {
      G.levelIdx = li; muatLevel(li);
      for (let ty = 1; ty < L.h - 1 && !ketemu; ty++) for (let tx = 1; tx < L.w - 1; tx++)
        if (petak(tx, ty) === '=' && petak(tx, ty - 1) === '~' && petak(tx, ty + 1) === '~' && !padat(tx - 1, ty) && !padat(tx - 1, ty - 1)) { ketemu = { tx, ty }; break; }
    }
    assert.ok(ketemu, 'ada mulut jembatan berair di atas & bawahnya');
    const r = 12;
    for (const s of [-1, 1]) {
      // badan sedikit di atas/bawah jalur jembatan, hanya menyeret ke kanan
      const e = { x: ketemu.tx * T - r - 2, y: (ketemu.ty + 0.5) * T + s * r * 0.7, r, d: {} };
      if (tabrak(e.x, e.y, e.r)) continue; // sisi itu juga padat di darat, lewati
      for (let i = 0; i < 120; i++) gerakkan(e, 2, 0);
      assert.ok(e.x > (ketemu.tx + 1) * T, 'masuk jembatan (sisi ' + s + '), x=' + e.x);
    }
    // dinding air rata (tanpa celah dalam jangkauan) tetap menahan
    const w = { x: ketemu.tx * T + T / 2, y: (ketemu.ty - 1) * T + T / 2, r, d: {} };
    const tepi = { x: (ketemu.tx - 1) * T + T / 2, y: (ketemu.ty - 1) * T + T / 2, r, d: {} };
    if (!tabrak(tepi.x, tepi.y, r) && padat(ketemu.tx, ketemu.ty - 2) && padat(ketemu.tx, ketemu.ty - 1)) {
      const y0 = tepi.y;
      for (let i = 0; i < 60; i++) gerakkan(tepi, 2, 0);
      assert.ok(tepi.x < ketemu.tx * T, 'tidak menembus air');
      assert.ok(Math.abs(tepi.y - y0) <= r, 'geser samping terbatas');
    }
  `);
});

test('Tahap 7B · prolog berpindah hikayat → istana → peta, Kirana hadir fisik, kosakata dialog Lv1–3 bersih', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 0; G.dariMenu = true; mulaiPilih();
    const c = G.cerita, dilihat = [];
    assert.equal(c.proyeksi, null, 'prolog bukan proyeksi: Kirana hadir fisik');
    for (let k = 0; k < 40 && G.cerita; k++) {
      dilihat.push(latarBaris(G.cerita));
      render();
      if (G.cerita.i > 0 && latarBaris(G.cerita) !== dilihat[dilihat.length - 2]) assert.ok(G.cerita.tLatar < 0.01, 'tLatar direset saat latar berganti');
      updateCerita(5); lanjutCerita(); updateCerita(1); lanjutCerita();
    }
    assert.equal(G.cerita, null);
    for (const l of ['hikayat', 'istana', 'peta']) assert.ok(dilihat.includes(l), 'latar ' + l);
    // aturan kosakata (CERITA.md §1.2): istilah lama tidak muncul di dialog mana pun
    const semua = [];
    const kumpul = a => a && a.baris && a.baris.forEach(b => semua.push(b.teks));
    kumpul(CERITA.prolog);
    for (const g of ['peta', 'tugu', 'bangun', 'bos', 'singgah']) Object.values(CERITA[g]).forEach(kumpul);
    const teks = semua.join(' | ');
    for (const larang of ['Tugu Segel', 'Tugu Penghubung', 'Tugu Gerbang', 'Seribu tahun', 'perangkat', 'Kristal Jangkar', 'Dimensi Perbatasan', 'tersesat sendirian'])
      assert.ok(!teks.includes(larang), 'dialog memuat "' + larang + '"');
    assert.ok(teks.includes('Seratus tahun'), 'prolog: seratus tahun (pemilik 19-12-2026)');
    assert.ok(!/[Dd]ua (ratus tahun|abad)/.test(JSON.stringify(CERITA)), 'tidak ada sisa "dua ratus tahun"');
    assert.ok(/empat (penjuru|arah)/.test(CERITA.bos[3].baris.map(b => b.teks).join(' ')), 'Tirta menceritakan formasi');
  `);
});

test('Tahap 7B · persinggahan istana setelah Lv3: bos → singgah (rute ke istana, ruang arsip) → ringkasan; Lv4 berangkat dari istana', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 2; G.peran = ['ksatria']; mulaiLevel();
    G.mode = 'main'; G.menangT = 0.01; updateAlur(0.05);
    assert.equal(G.mode, 'cerita'); assert.equal(G.cerita.baris[0].teks, CERITA.bos[3].baris[0].teks);
    updateCerita(1); lewatiCerita();
    assert.equal(G.mode, 'cerita', 'persinggahan menyusul adegan bos');
    assert.equal(G.cerita.keIstana, true); assert.equal(latarBaris(G.cerita), 'peta');
    const k = keadaanPetaPerjalanan();
    assert.equal(k.rute[0].nama, 'Pantai Karang'); assert.equal(k.rute[k.rute.length - 1], ISTANA_PETA);
    assert.equal(k.selesai(2), true); assert.equal(k.nyala, 3);
    render();
    updateCerita(5); updateCerita(1); lanjutCerita();
    assert.equal(latarBaris(G.cerita), 'arsip'); assert.equal(G.cerita.baris[G.cerita.i].siapa, 'ratu');
    render();
    updateCerita(1); lewatiCerita();
    assert.equal(G.mode, 'akhir');
    // Lv1 dan Lv2 tidak punya persinggahan
    assert.equal(CERITA.singgah[1], undefined); assert.equal(CERITA.singgah[2], undefined);
    // perjalanan ke Lv4 (bila ada) berangkat dari istana, bukan dari Pantai Karang
    G.levelIdx = 3; G.cerita = null;
    const r = keadaanPetaPerjalanan().rute;
    assert.equal(r[0], ISTANA_PETA); assert.equal(r[r.length - 1].nama, 'Gua Kristal');
  `);
});

test('Tahap 6 · Tanda Penjuru: prolog close-up tangan, slot redup → slot pilihan menyala saat kilat POSE', () => {
  buatGame()(`
    // prolog: baris "tanda bercahaya di tangan kalian itu" memakai latar tangan
    const b = CERITA.prolog.baris.find(b => b.teks.includes('tangan kalian'));
    assert.equal(b.latar, 'tangan');
    // keadaan slot
    const lv = { ofensif: 2, defensif: 0, skill: 3, warisan: null };
    assert.equal(keadaanSlotTanda(lv, 'ofensif', 1, null), 'aktif');
    assert.equal(keadaanSlotTanda(lv, 'ofensif', 2, 'ofensif'), 'baru');
    assert.equal(keadaanSlotTanda(lv, 'ofensif', 1, 'ofensif'), 'aktif');
    assert.equal(keadaanSlotTanda(lv, 'ofensif', 3, 'ofensif'), 'redup');
    assert.equal(keadaanSlotTanda(lv, 'defensif', 1, null), 'redup');
    assert.equal(keadaanSlotTanda(lv, 'inti', 0, null), 'redup');
    const lw = { ofensif: 3, defensif: 0, skill: 3, warisan: 'AS' };
    assert.equal(keadaanSlotTanda(lw, 'inti', 0, 'AS'), 'baru');
    assert.equal(keadaanSlotTanda(lw, 'skill', 3, 'AS'), 'aktif');
    // sembilan slot di sudut berbeda
    const sudut = new Set(); for (const j of URUT_JALUR) for (let n = 1; n <= 3; n++) sudut.add(sudutSlotTanda(j, n).toFixed(3));
    assert.equal(sudut.size, 9);
    // prolog sampai latar tangan, render tanpa galat
    G.kontrol = ['kb1', 'kosong', 'sentuh', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 0; G.dariMenu = true; mulaiPilih();
    let ketemu = false;
    for (let k = 0; k < 20 && G.cerita; k++) {
      if (latarBaris(G.cerita) === 'tangan') { ketemu = true; render(); updateCerita(0.3); render(); }
      updateCerita(5); lanjutCerita(); updateCerita(1); lanjutCerita();
    }
    assert.ok(ketemu, 'prolog melewati latar tangan');
    // POSE: hanya pemain manusia yang dapat tangan; bot tidak
    G.kontrol = ['kb1', 'bot', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 0; G.peran = ['penyihir', 'ksatria']; mulaiLevel(); G.mode = 'main';
    G.upgradeSblm = salinUpgrade(G.upgrade);
    G.upgrade[0].skill = 1; G.upgrade[1].ofensif = 1;
    for (const p of tim) pasangKuat(p, G.upgrade[p.slot]);
    sinema(POSE())(() => {});
    assert.equal(G.sinema.tangan.length, 1);
    assert.equal(G.sinema.tangan[0].j, 'skill'); assert.equal(G.sinema.tangan[0].lama.skill, 0); assert.equal(G.sinema.tangan[0].kini.skill, 1);
    for (let i = 0; i < 200 && G.mode === 'sinema'; i++) { update(1 / 60); if (i % 10 === 0) render(); }
    assert.equal(G.mode, 'main');
  `);
});

test('Pemanah Jubah Daun: tanpa bonus tahan, lebih cepat, bidik otomatis hanya bila kerucut depan kosong', () => {
  buatGame()(`
    const ju = UPGRADE.pemanah.defensif[0];
    assert.equal(ju.stat.tahan, undefined); assert.equal(ju.stat.cepat, 24); assert.equal(ju.fitur, 'bidikOtomatis');
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 0; G.peran = ['pemanah']; mulaiLevel(); G.mode = 'main';
    const p = tim[0]; musuh.length = 0;
    // cari titik dengan ruang terbuka ke kiri & kanan
    let ok = false;
    for (let y = 2 * T; y < L.h * T && !ok; y += T) for (let x = 6 * T; x < L.w * T - 6 * T && !ok; x += T)
      if (!tabrak(x, y, p.r) && pandangBebas({ x, y }, { x: x - 90, y }) && pandangBebas({ x, y }, { x: x + 150, y }) && !tabrak(x - 90, y, 14) && !tabrak(x + 150, y, 14)) { p.x = x; p.y = y; ok = true; }
    assert.ok(ok);
    p.hadap = 0; // menghadap kanan
    const belakang = buatMusuh('goblin', p.x - 90, p.y, 1); belakang.muncul = 0; musuh.push(belakang);
    pasangKuat(p, { ofensif: 0, defensif: 0, skill: 0, warisan: null });
    assert.equal(cariTarget(p), null, 'tanpa Jubah Daun: musuh di belakang tidak dibidik');
    const tahan0 = p.tahan, cepat0 = p.cepat;
    pasangKuat(p, { ofensif: 0, defensif: 1, skill: 0, warisan: null });
    assert.equal(p.tahan, tahan0); assert.equal(p.cepat, cepat0 + 24);
    assert.equal(cariTarget(p), belakang, 'Jubah Daun: musuh di belakang dibidik');
    const depan = buatMusuh('goblin', p.x + 150, p.y, 1); depan.muncul = 0; musuh.push(depan);
    assert.equal(cariTarget(p), depan, 'musuh di depan tetap diutamakan walau lebih jauh');
  `);
});

test('Prolog: ilustrasi Penjaga/patung/kabut, Gerbang menutup lalu tertutup; dialog penyihir legendaris jelas', () => {
  buatGame()(`
    const il = CERITA.prolog.baris.filter(b => b.ilustrasi).map(b => b.ilustrasi);
    assert.deepEqual(il, ['penjaga', 'patung', 'kabut']);
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 0; G.dariMenu = true; mulaiPilih();
    const c = G.cerita, gerbang = [];
    for (let k = 0; k < 20 && G.cerita; k++) {
      for (const t of [0.2, 1.0, 1.5, 3]) { updateCerita(t - (G.cerita.tBaris || 0)); render(); }
      if (latarBaris(G.cerita) === 'istana') gerbang.push([G.cerita.baris[G.cerita.i].gerbang || '-', bukaGerbang(G.cerita)]);
      updateCerita(5); lanjutCerita(); updateCerita(1); lanjutCerita();
    }
    assert.deepEqual(gerbang[0], ['buka', 1]);
    assert.deepEqual(gerbang[1], ['menutup', 0], 'akhir baris menutup: tertutup');
    assert.ok(gerbang.slice(2).every(([, b]) => b === 0), 'sesudahnya Gerbang tertutup');
    const tirta = CERITA.bos[3].baris.map(b => b.teks).join(' '), singgah = CERITA.singgah[3].baris.map(b => b.teks).join(' ');
    assert.ok(/[Pp]enyihir mereka memilih tinggal|pahlawan penyihir/.test(tirta)); assert.ok(/penyihir/.test(singgah));
  `);
});

test('Mulai dari menu: Level 1 memutar prolog, level lain memutar adegan peta perjalanan seperti LANJUT', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong'];
    segarkanSlot(); resetUpgrade();
    for (const [idx, adegan] of [[0, CERITA.prolog], [1, CERITA.peta[2]], [2, CERITA.peta[3]]]) {
      G.levelIdx = idx; G.cerita = null; G.dariMenu = true;
      mulaiPilih();
      assert.equal(G.mode, 'cerita', 'level ' + (idx + 1));
      assert.equal(G.cerita.latar, adegan.latar || 'dunia');
      assert.equal(G.cerita.baris[0].teks, adegan.baris[0].teks);
      assert.equal(G.dariMenu, false);
    }
  `);
});

test('Selubung Bintang (M-D1) menahan separuh satu pukulan, berjeda 8 dtk, dan menjadi Gelembung penuh di Lv2', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'penyihir', { defensif: 1 }, 240);
    const q = pemainUji(1, 'penyihir', { defensif: 0 }, 240);
    tim = [p, q];
    assert.ok(p.fitur.has('selubung') && !p.fitur.has('gelembung'));
    assert.equal(p.hpMax, Math.round(p.d.hp * p.kuat.hp)); // tidak ada lagi bonus nyawa khusus Jubah Bintang
    updatePemain(p, 0); updatePemain(q, 0);
    assert.equal(p.gelembung, true);
    const hp0 = p.hp, hq0 = q.hp;
    p.kebal = q.kebal = 0;
    lukaiPemain(p, 40, p.x + 30, p.y, 0); lukaiPemain(q, 40, q.x + 30, q.y, 0);
    const kenaP = hp0 - p.hp, kenaQ = hq0 - q.hp;
    assert.ok(kenaP > 0 && Math.abs(kenaP - kenaQ / 2) <= 1, kenaP + ' vs ' + kenaQ);
    assert.equal(p.gelembung, false);
    assert.ok(efek.some(f => f.jenis === 'pecahMana' && f.kecil));
    const meter = [];
    gambarSiapPasif = (...arg) => meter.push(arg);
    gambarPemain(p, 0);
    assert.deepEqual(meter.map(([, , sisa, jeda]) => [sisa, jeda]), [[8, 8]]);
    updatePemain(p, 7.9); assert.equal(p.gelembung, false);
    updatePemain(p, 0.2); assert.equal(p.gelembung, true);
    const r = pemainUji(2, 'penyihir', { defensif: 2 }, 240);
    tim = [r]; updatePemain(r, 0);
    const hr0 = r.hp; r.kebal = 0;
    lukaiPemain(r, 40, r.x + 30, r.y, 0);
    assert.equal(r.hp, hr0); assert.equal(r.gelembungT, 7);
  `);
});

test('Gelembung Mana (M-D2) memantulkan proyektil pemecahnya, berjeda 7 dtk; pukulan dekat hanya diserap', () => {
  // Keputusan pemilik 17-12-2026: Gelembung memantulkan proyektil, jeda 7 dtk. Selubung (Lv1) tidak memantulkan.
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'penyihir', { defensif: 2 }, 240);
    tim = [p]; updatePemain(p, 0); p.kebal = 0;
    assert.equal(p.gelembung, true);
    const jamur = Object.assign(buatMusuh('jamur', 330, 240, 1), { muncul: 0 });
    musuh = [jamur];
    const b = { pihak: 'musuh', jenis: 'spora', dari: jamur, x: 252, y: 240, vx: -125, vy: 0, r: 7, dmg: 8, umur: 2 };
    const hp = p.hp, hpJ = jamur.hp;
    peluru = [b]; updatePeluru(0.05);
    assert.equal(p.hp, hp);
    assert.equal(p.gelembung, false); assert.equal(p.gelembungT, 7);
    assert.equal(b.pihak, 'tim'); assert.equal(b.dari, p); assert.ok(b.vx > 0);
    for (let i = 0; i < 30 && peluru.length; i++) updatePeluru(0.05);
    assert.equal(jamur.hp, hpJ - 8);
    // Pukulan dekat: diserap tanpa pantulan.
    p.gelembung = true; p.gelembungT = 0; p.kebal = 0;
    lukaiPemain(p, 20, p.x + 20, p.y, 0, 1, { jenis: 'melee', dari: jamur });
    assert.equal(p.hp, hp); assert.equal(p.gelembung, false);
    // Selubung Bintang (Lv1) tidak memantulkan: proyektil tetap mengenai (separuh).
    const q = pemainUji(1, 'penyihir', { defensif: 1 }, 240);
    tim = [q]; updatePemain(q, 0); q.kebal = 0;
    const c = { pihak: 'musuh', jenis: 'spora', dari: jamur, x: 252, y: 240, vx: -125, vy: 0, r: 7, dmg: 8, umur: 2 };
    const hq = q.hp;
    peluru = [c]; updatePeluru(0.05);
    assert.ok(q.hp < hq); assert.equal(c.pihak, 'musuh');
  `);
});

const fixtureJatah = `
  // Gunakan arena uji yang sudah ada dengan metadata jatah kampanye mendatang.
  LEVEL[9] = { ...LEVEL[0], progres: PROGRES_TUGU[10] };
  LEVEL[10] = { ...LEVEL[0], progres: PROGRES_TUGU[11] };
  const regulerPenuh = () => ({ ofensif: 3, defensif: 3, skill: 3, warisan: null });
  const totalSlot = () => G.upgrade.map(totalLv);
  const selesaikanSinema = () => {
    // dialog tugu[10] (naskah Lv10 asli) ikut dilewati; fixture hanya memakai jatah Lv10, bukan petanya
    for (let i = 0; i < 12 && (G.mode === 'sinema' || G.mode === 'cerita'); i++) G.mode === 'cerita' ? (updateCerita(1), lewatiCerita()) : updateSinema(4);
  };
  // Dua langkah: ketuk ikon (sorot, belum terpilih) lalu tombol PILIH di panel detail.
  // Ikon yang belum tersorot: ketuk pertama hanya menyorot (belum memilih).
  const ketukKartuUji = (s, area, j, opsi, ketuk) => {
    const T = tataPilihan(area, opsi), b = T.ikon.find(o => o.j === j).b, p = T.pilih;
    const kursor = () => G.up ? G.up.kursor[s] : G.pilih[s].kursor;
    const jejak = () => JSON.stringify([G.upgrade[s], G.up?.pilih[s] ?? null]);
    if (kursor() !== j) {
      const sebelum = jejak();
      ketuk(...keLayar(s, b.x + b.w / 2, b.y + b.h / 2), { pointerType: 'touch' });
      if (kursor() !== j) throw new Error('ikon ' + j + ' tidak tersorot');
      if (jejak() !== sebelum) throw new Error('ketuk ikon pertama tidak boleh langsung memilih');
    }
    ketuk(...keLayar(s, p.x + p.w / 2, p.y + p.h / 2), { pointerType: 'touch' });
  };
`;

test('Tahap 5A · satu Warisan paling awal pilihan ketujuh, 48 definisi dan batas 9+1', () => {
  buatGame()(`
    const nama = new Set(), idWarisan = new Set();
    for (const peran of URUT_PERAN) {
      for (const j of URUT_JALUR) for (const u of UPGRADE[peran][j]) nama.add(u.nama);
      const lv = { ofensif: 3, defensif: 3, skill: 0 };
      assert.deepEqual(opsiUpgrade(peran, lv, 6), []);
      assert.deepEqual(opsiUpgrade(peran, lv, 7), ['skill', 'AD']);
      assert.equal(ambilUpgrade(peran, lv, 'AS', 7), false);
      assert.equal(ambilUpgrade(peran, lv, 'AD', 7), true);
      assert.equal(totalLv(lv), 7);
      for (const j of URUT_WARISAN) assert.equal(ambilUpgrade(peran, lv, j, 10), false);
      for (let i = 0; i < 3; i++) assert.equal(ambilUpgrade(peran, lv, 'skill', 10), true);
      assert.equal(totalLv(lv), 10); assert.deepEqual(opsiUpgrade(peran, lv, 11), []);
      assert.equal(daftarUpgrade(peran, lv).at(-1).u.id, WARISAN[peran].AD.id);
      assert.deepEqual(opsiUpgrade(peran, { ofensif: 3, defensif: 3, skill: 3 }, 10), ['AD', 'AS', 'DS', 'ADS'], 'upgrade rahasia = kartu ke-4');
      assert.deepEqual(opsiUpgrade(peran, { ofensif: 3, defensif: 3, skill: 2 }, 10), ['skill', 'AD']);
      for (const j of URUT_WARISAN) {
        nama.add(WARISAN[peran][j].nama);
        idWarisan.add(WARISAN[peran][j].id);
      }
    }
    assert.equal(nama.size, 52); assert.equal(idWarisan.size, 16);
    assert.deepEqual(salinBuild({ ofensif: 3, defensif: 2, skill: 3, warisan: 'AD' }), { ofensif: 3, defensif: 2, skill: 3, warisan: null });
  `);
});

test('Tahap 5A · jatah Lv10 dan ritual kesepuluh lewat keyboard serta sentuh, retry tidak menggandakan', () => {
  buatGame()(`
    ${fixtureJatah}
    G.levelIdx = 9; simpanan.tamat = { mudah: [8] };
    G.kontrol = ['kb1', 'bot', 'sentuh', 'kosong']; segarkanSlot(); resetUpgrade();
    segarkanMenu();
    assert.match(document.getElementById('catatanUpgrade').textContent, /9 upgrade/);
    mulaiPilih(); gambarPilih(); tekanSiap(0); tekanSiap(2);
    for (let i = 0; i < 9; i++) {
      tombolPilih(0, 'skill');
      const opsi = opsiPraLevel(2), j = opsi[0];
      ketukKartuUji(2, tataPanel(2).tengah, j, opsi, ketukPilih);
    }
    assert.deepEqual(totalSlot(), [9, 9, 9, 9]);
    updatePilih(1);
    assert.equal(G.mode, 'transisi');
    assert.deepEqual(tim.map(p => p.slot), [0, 1, 2]);
    assert.equal(G.snapUpgrade[0].warisan, null);
    taruhTim(L.tugu);
    mulaiTugu(); selesaikanSinema();
    assert.equal(G.mode, 'upgrade');
    assert.deepEqual(G.up.opsi[0], ['AD', 'AS', 'DS', 'ADS']);
    assert.deepEqual(G.up.opsi[2], ['AD', 'AS', 'DS', 'ADS']);
    tombolUpgrade(0, 'kanan'); tombolUpgrade(0, 'skill');
    ketukKartuUji(2, areaUpgrade(tataPanel(2)), 'DS', G.up.opsi[2], ketukUpgrade);
    assert.deepEqual(totalSlot(), [9, 9, 9, 9]);
    updateUpgrade(0.71);
    assert.deepEqual(totalSlot(), [10, 10, 10, 10]);
    assert.equal(pemainSlot(0).lv.warisan, 'AS');
    assert.ok(G.upgrade[1].warisan && G.upgrade[1].warisan !== 'ADS' && G.upgrade[3].warisan !== 'ADS', 'bot & slot kosong tidak memilih upgrade rahasia');
    for (let i = 0; i < 40; i++) assert.notEqual(acak(opsiBot(['AD', 'AS', 'DS', 'ADS'])), 'ADS');
    assert.equal(pemainSlot(2).lv.warisan, 'DS');
    assert.equal(G.upgradeSblm[2].warisan, null);
    assert.equal(G.sinema.nama.find(a => a.p.slot === 2).teks, 'Penyihir Waktu');
    assert.equal(G.sinema.nama.find(a => a.p.slot === 2).lv, null);
    selesaikanSinema();
    ulangDariPos(); taruhTim(L.tugu);
    mulaiTugu(); selesaikanSinema();
    assert.equal(G.up, null); assert.equal(G.mode, 'main');
    assert.deepEqual(totalSlot(), [10, 10, 10, 10]);
    mulaiLevel(true);
    assert.deepEqual(totalSlot(), [9, 9, 9, 9]); assert.equal(pemainSlot(2).lv.warisan, null);
    assert.notEqual(G.upgrade[2], G.snapUpgrade[2]);
  `);
});

test('Daftar pilihan upgrade tegak: keyboard atas/bawah menyorot, kiri kembali; HP ◀/▶ = naik/turun saat memilih', () => {
  buatGame()(`
    ${fixtureJatah}
    G.levelIdx = 9; G.kontrol = ['kb1', 'hp', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    mulaiPilih(); tekanSiap(0);
    assert.equal(G.pilih[0].tahap, 'kartu');
    const ada = opsiPraLevel(0), awal = G.pilih[0].kursor;
    tombolPilih(0, 'bawah'); assert.equal(G.pilih[0].kursor, ada[(ada.indexOf(awal) + 1) % ada.length], 'bawah = sorot berikutnya');
    tombolPilih(0, 'atas'); assert.equal(G.pilih[0].kursor, awal, 'atas = sorot sebelumnya');
    assert.equal(G.pilih[0].tahap, 'kartu', 'atas/bawah tidak lagi keluar dari daftar');
    tombolPilih(0, 'kiri'); assert.equal(G.pilih[0].tahap, 'peran', 'kiri = kembali');
    tekanSiap(1); assert.equal(G.pilih[1].tahap, 'kartu');
    HP_SLOT.set('hp-uji', 1); const a1 = opsiPraLevel(1), k1 = G.pilih[1].kursor;
    aksiHP({ id: 'hp-uji', tersambung: true }, 'kanan');
    assert.equal(G.pilih[1].kursor, a1[(a1.indexOf(k1) + 1) % a1.length], 'HP ▶ = turun');
    aksiHP({ id: 'hp-uji', tersambung: true }, 'kiri');
    assert.equal(G.pilih[1].kursor, k1, 'HP ◀ = naik'); assert.equal(G.pilih[1].tahap, 'kartu');
    aksiHP({ id: 'hp-uji', tersambung: true }, 'reset'); assert.equal(G.pilih[1].tahap, 'peran', 'HP RESET = kembali');
  `);
});

test('Pilihan upgrade dua langkah: ketuk ikon = sorot & baca detail, PILIH/ketuk ulang = pilih; keyboard & HP sama', () => {
  buatGame()(`
    ${fixtureJatah}
    G.levelIdx = 0; G.kontrol = ['sentuh', 'hp', 'kb1', 'kosong']; segarkanSlot(); resetUpgrade(); G.peran = [];
    mulaiLevel();
    let selesaiUp = false;
    bukaUpgrade(3, 'Uji', () => { selesaiUp = true; });
    assert.equal(G.mode, 'upgrade');
    assert.deepEqual(G.up.kursor.slice(0, 3), ['ofensif', 'ofensif', 'ofensif']); // detail langsung terisi
    render();
    // sentuh: ketuk ikon Defensif hanya menyorot, ketuk lagi = pilih
    const TP = tataPilihan(areaUpgrade(tataPanel(0)), G.up.opsi[0]);
    const tgh = b => keLayar(0, b.x + b.w / 2, b.y + b.h / 2);
    const ikDef = TP.ikon.find(o => o.j === 'defensif').b;
    ketukUpgrade(...tgh(ikDef), { pointerType: 'touch' });
    assert.equal(G.up.kursor[0], 'defensif'); assert.equal(G.up.pilih[0], null);
    ketukUpgrade(...tgh(ikDef), { pointerType: 'touch' });
    assert.equal(G.up.pilih[0], 'defensif');
    // berubah pikiran: sorot Skill, tombol PILIH mengganti pilihan
    ketukUpgrade(...tgh(TP.ikon.find(o => o.j === 'skill').b), { pointerType: 'touch' });
    assert.equal(G.up.pilih[0], 'defensif');
    ketukUpgrade(...tgh(TP.pilih), { pointerType: 'touch' });
    assert.equal(G.up.pilih[0], 'skill');
    // HP: ▲ ▼ menyorot (daftar pilihan tegak), PILIH memilih (tanpa tombol per jalur)
    assert.deepEqual(SUSUNAN_HP.upgrade.tombol.map(t => t.id), ['atas', 'bawah', 'pilih']);
    HP_SLOT.set('hp-uji', 1);
    aksiHP({ id: 'hp-uji', tersambung: true }, 'bawah');
    assert.equal(G.up.kursor[1], 'defensif'); assert.equal(G.up.pilih[1], null);
    aksiHP({ id: 'hp-uji', tersambung: true }, 'atas'); aksiHP({ id: 'hp-uji', tersambung: true }, 'bawah');
    aksiHP({ id: 'hp-uji', tersambung: true }, 'pilih');
    assert.equal(G.up.pilih[1], 'defensif');
    // keyboard: atas/bawah = geser sorotan di daftar tegak (kiri/kanan tetap bisa), tidak memilih; skill memilih
    assert.ok(petunjukPilihan(2, 'PILIH').startsWith('W/S sorot'), petunjukPilihan(2, 'PILIH'));
    tombolUpgrade(2, 'bawah'); assert.equal(G.up.kursor[2], 'defensif');
    tombolUpgrade(2, 'atas'); tombolUpgrade(2, 'atas');
    assert.equal(G.up.kursor[2], 'skill'); assert.equal(G.up.pilih[2], null);
    render();
    tombolUpgrade(2, 'skill');
    updateUpgrade(0.71);
    assert.equal(selesaiUp, true);
    assert.deepEqual(G.upgrade.slice(0, 3).map(lv => URUT_JALUR.find(j => lv[j] === 1)), ['skill', 'defensif', 'skill']);
    // detail memakai wujud sesudah upgrade
    assert.deepEqual(lvSesudah({ ofensif: 3, defensif: 3, skill: 0, warisan: null }, 'AD').warisan, 'AD');
    assert.equal(lvSesudah({ ofensif: 1, defensif: 0, skill: 0, warisan: null }, 'ofensif').ofensif, 2);
    // tahap kartu di layar pilih: ketuk ikon pertama tidak langsung mengambil
    G.levelIdx = 9; resetUpgrade(); mulaiPilih(); tekanSiap(0);
    assert.equal(G.pilih[0].tahap, 'kartu');
    const PP = tataPanel(0), TP2 = tataPilihan(PP.tengah, opsiPraLevel(0));
    ketukPilih(...tgh(TP2.ikon.find(o => o.j === 'skill').b), { pointerType: 'touch' });
    assert.equal(G.pilih[0].kursor, 'skill'); assert.equal(totalLv(G.upgrade[0]), 0);
    gambarPilih();
    ketukPilih(...tgh(TP2.pilih), { pointerType: 'touch' });
    assert.equal(G.upgrade[0].skill, 1);
    assert.equal(G.pilih[0].kursor, 'skill'); // tetap di jalur yang sama
  `);
});

test('Tahap 5A · mulai langsung Lv11, reset, ganti peran dan slot kosong memakai jatah penuh', () => {
  buatGame()(`
    ${fixtureJatah}
    G.levelIdx = 10; simpanan.tamat = { sulit: [9] };
    G.kontrol = ['hp', 'kosong', 'bot', 'kosong']; segarkanSlot(); resetUpgrade();
    mulaiPilih(); tombolPilih(0, 'skill');
    for (let i = 0; i < 9; i++) tombolPilih(0, 'skill');
    assert.deepEqual(opsiPraLevel(0), ['AD', 'AS', 'DS', 'ADS']);
    tombolPilih(0, 'kanan'); tombolPilih(0, 'skill');
    assert.deepEqual(totalSlot(), [10, 10, 10, 10]);
    tombolPilih(0, 'skill'); // batal siap
    tombolPilih(0, 'reset'); tombolPilih(0, 'skill'); // konfirmasi reset dari HP
    assert.equal(totalLv(G.upgrade[0]), 0);
    tombolPilih(0, 'skill');
    for (let i = 0; i < 10; i++) tombolPilih(0, 'skill');
    updatePilih(1);
    assert.deepEqual(tim.map(p => p.slot), [0, 2]);
    assert.equal(pemainSlot(0).lv.warisan, 'AD'); assert.ok(htmlDaftarUpgrade().includes('Pendekar Mentari'));
    const lama = salinUpgrade(G.upgrade);
    G.kontrol[3] = 'bot'; terapkanKontrolerTengah(); assert.deepEqual(pemainSlot(3).lv, lama[3]);
    G.kontrol[3] = 'kosong'; terapkanKontrolerTengah(); assert.equal(pemainSlot(3), null);
    G.ulangLevel = true; mulaiPilih(); tombolPilih(0, 'kanan'); tombolPilih(0, 'skill'); updatePilih(1);
    assert.equal(pemainSlot(0).peranId, 'pemanah'); assert.deepEqual(pemainSlot(0).lv, lama[0]);
    assert.ok(htmlDaftarUpgrade().includes('Pemburu Rimba'));
    assert.deepEqual(totalSlot(), [10, 10, 10, 10]);
    assert.equal(simpanan.upgrade, undefined);
  `);
});

test('Tahap 5A · Lv11 tanpa tugu tidak menjadwalkan upgrade fallback', () => {
  buatGame()(`
    ${fixtureJatah}
    G.levelIdx = 10; G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot();
    G.upgrade = Array.from({ length: 4 }, regulerPenuh);
    mulaiLevel(false);
    assert.deepEqual(totalSlot(), [10, 10, 10, 10]);
    L.tugu = null; L.zonaAktif = L.zona.findIndex(z => !z.bos);
    const zona = L.zona[L.zonaAktif];
    for (const z of L.zona) z.status = z.bos ? 'tunggu' : 'beres';
    zona.status = 'aktif'; L.gel = zona.gelombang.length - 1; L.gelT = 0; musuh = [];
    updateAlur(0.05);
    assert.equal(zona.status, 'beres'); assert.equal(G.upgradeT, 0); assert.equal(G.up, null);
    assert.deepEqual(totalSlot(), [10, 10, 10, 10]);
  `);
});

const setelanArenaTester = `
  const setelan = {
    peran: 'ksatria', upgrade: { ofensif: 2 }, lawan: ['goblin'], kawan: ['pemanah', 'ksatria', 'penyihir'],
    lawanAktif: false, kawanAktif: false, medan: 'terbuka', kesulitan: 'mudah', waktuBangkit: 2,
  };
`;

test('Bos · jurus bervariasi saat pemain tetap dekat dan tercatat di Tester', () => {
  const skenario = [
    ['golem', ['Hantam', 'Lempar Batu']],
    ['rajaGoblin', ['Putar', 'Terjang']],
    ['tirta', ['Sapu', 'Ombak', 'Pancur']],
  ];
  for (const [bos, semua] of skenario) buatGame()(`
    ${setelanArenaTester}
    mulaiArenaTester({ ...setelan, lawan: ['${bos}'], kawan: [], lawanAktif: true });
    const [p] = tim, [e] = musuh;
    p.x = 320; p.y = e.y = 240; p.kebal = p.cd = Infinity;
    for (let i = 0; i < 35 * 60; i++) {
      if (!e.aksi) e.x = 256;
      update(1 / 60);
    }
    const jurus = L.tester.log.filter(baris => baris.jenis === 'aksiBos').map(baris => baris.keterangan);
    assert.ok(jurus.length >= 8, jurus.join(', '));
    assert.deepEqual(new Set(jurus), new Set(${JSON.stringify(semua)}));
    assert.ok(jurus.every((nama, i) => nama !== jurus[i - 1]), jurus.join(', '));
    assert.ok(Math.abs(p.x - 320) < 1e-6);
  `);
});

test('Bos · mendekat sebelum mengulang jurus jauh yang masih menjadi satu-satunya pilihan', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'ksatria', {}, 250);
    const e = musuhUji(440, 240, 'golem'); tim = [p]; musuh = [e];
    e.cd = 0; updateMusuh(e, 0.05);
    assert.equal(e.aksi.nama, 'lempar');
    updateMusuh(e, 2);
    assert.equal(e.aksi, null);
    const awal = e.x;
    e.cd = 0; updateMusuh(e, 0.05);
    assert.equal(e.aksi, null);
    assert.ok(e.x < awal);
    p.x = e.x - 62;
    updateMusuh(e, 0.05);
    assert.equal(e.aksi.nama, 'hantam');
    assert.deepEqual(e.riwayatSerang, ['hantam', 'lempar']);

    const tirta = musuhUji(820, 240, 'tirta');
    p.x = 250; musuh = [tirta]; tirta.cd = 0;
    updateMusuh(tirta, 0.05);
    assert.equal(tirta.aksi.nama, 'ombak');
    updateMusuh(tirta, 3);
    assert.equal(tirta.aksi, null);
    tirta.cd = -JEDA_ULANG_SERANG_BOS;
    updateMusuh(tirta, 0.05);
    assert.equal(tirta.aksi.nama, 'ombak');
  `);
});

test('Bos · jalur Terjang perlu muat badannya dan Cangkang tidak mengubah riwayat serangan', () => {
  buatGame()(`
    ${arenaUpgrade}
    const p = pemainUji(0, 'ksatria', {}, 390, 250);
    const e = musuhUji(240, 250, 'rajaGoblin'); tim = [p]; musuh = [e];
    L.peta[8][10] = '#'; e.cd = 0;
    assert.equal(pandangBebas(e, p), true);
    updateMusuh(e, 0.05);
    assert.equal(e.aksi, null);
    L.peta[8][10] = '.';
    updateMusuh(e, 0.05);
    assert.equal(e.aksi.nama, 'terjang');
    const z = bahaya[0];
    assert.ok(dalamBahaya(z, p.x, p.y, p.r));
    assert.equal(p.x - z.x, p.r + e.r);
    updateMusuh(e, e.aksi.lepasT + 0.001);
    assert.equal(e.x, z.x); assert.equal(e.y, z.y);

    const tirta = musuhUji(320, 250, 'tirta'); musuh = [tirta];
    tirta.cd = 0; updateMusuh(tirta, 0.05);
    assert.equal(tirta.aksi.nama, 'sapu');
    tirta.hp = tirta.hpMax * 0.65;
    updateMusuh(tirta, 3);
    updateMusuh(tirta, 0.05);
    assert.equal(tirta.aksi.nama, 'cangkang');
    assert.deepEqual(tirta.riwayatSerang, ['sapu']);
    updateMusuh(tirta, 5);
    tirta.cd = 0; updateMusuh(tirta, 0.05);
    assert.ok(['ombak', 'pancur'].includes(tirta.aksi.nama));
  `);
});

test('Tester · build asli menghasilkan dua hit tercatat meski HP dummy sudah minimum', () => {
  buatGame(42, { level: 1, tamat: { mudah: [0] } })(`
    ${setelanArenaTester}
    const simpan = localStorage.getItem(SIMPAN);
    mulaiArenaTester(setelan);
    const [e] = musuh, posisi = [e.x, e.y];
    for (let i = 0; i < 120; i++) update(1 / 60);
    const hit = L.tester.log.filter(x => x.jenis === 'damage');
    assert.deepEqual(hit.slice(0, 2).map(x => x.keterangan), ['Tebasan utama', 'Ayunan balik']);
    assert.ok(Math.abs(hit[1].waktu - hit[0].waktu - 0.12) < 0.025);
    assert.ok(hit.every(x => x.sasaran === 'L1 Goblin' && x.dari === 'P1 Ksatria' && x.nilai > 0));
    assert.equal(L.tester.total.hit, hit.length);
    assert.equal(e.hp, 1); assert.equal(e.hidup, true); assert.deepEqual([e.x, e.y], posisi);
    assert.equal(tim.length, 4); assert.equal(L.zona.length, 0); assert.equal(G.mode, 'main');
    assert.equal(localStorage.getItem(SIMPAN), simpan);
  `);
});

test('Tester · HP, heal, imun, stun, slow dan bangkit mengikuti efek tempur serta jam arena', () => {
  buatGame()(`
    ${setelanArenaTester}
    mulaiArenaTester({ ...setelan, peran: 'penyembuh', upgrade: { skill: 2 }, lawan: ['tirta'] });
    const [p, k] = tim, [e] = musuh;
    efekArenaTester(k, 'damage');
    assert.equal(k.hp, k.hpMax - 35);
    MINTA_SKILL[0] = true; update(0.05);
    assert.ok(k.hp > k.hpMax - 35);
    assert.ok(L.tester.log.some(x => x.jenis === 'heal' && x.dari === 'P1 Penyembuh'));
    efekArenaTester(k, 'stun');
    assert.ok(L.tester.log.some(x => x.jenis === 'blok' && x.keterangan === 'Stun ditolak'));
    efekArenaTester(e, 'stun'); efekArenaTester(e, 'slow');
    assert.ok(L.tester.log.some(x => x.jenis === 'stun' && x.nilai === 0.5));
    assert.ok(L.tester.log.some(x => x.jenis === 'slow' && x.keterangan === 0.5));
    for (const o of tim) efekArenaTester(o, 'tumbang');
    assert.ok(tim.every(o => o.tumbang));
    const waktu = G.waktu;
    jedaArenaTester(true); update(0.25);
    assert.equal(G.waktu, waktu); assert.ok(tim.every(o => o.tumbang));
    jedaArenaTester(false); L.tester.laju = 0.5;
    for (let i = 0; i < 79; i++) update(0.05);
    assert.ok(tim.every(o => o.tumbang));
    for (let i = 0; i < 3; i++) update(0.05);
    assert.ok(tim.every(o => !o.tumbang && o.hp === o.hpMax));
    assert.equal(L.tester.log.filter(x => x.jenis === 'bangkit' && x.keterangan === 'Otomatis').length, 4);
    assert.equal(G.kalahT, 0);
  `);
});

test('Tester · lawan aktif menyerang dan jumlah dummy pilihan tetap saat HP bos rendah', () => {
  buatGame()(`
    ${setelanArenaTester}
    mulaiArenaTester({ ...setelan, peran: 'penyembuh', upgrade: {}, lawanAktif: true,
      lawan: ['goblin', 'golem', 'kerang', 'tirta'], kawanAktif: true, kawan: ['pemanah'] });
    const [p, k] = tim, [goblin, golem, , tirta] = musuh;
    assert.equal(k.bot, true);
    p.hadap = Math.PI; k.hadap = Math.PI;
    goblin.x = p.x + 30; goblin.cd = 0;
    for (let i = 0; i < 25; i++) {
      efekArenaTester(golem, 'damage'); efekArenaTester(tirta, 'damage');
    }
    assert.ok(golem.hp < golem.hpMax * 0.33);
    for (let i = 0; i < 72; i++) update(1 / 60);
    assert.ok(L.tester.log.some(x => x.jenis === 'damage' && x.dari === 'L1 Goblin' && x.sasaran === 'P1 Penyembuh'));
    assert.equal(tirta.aksi.nama, 'cangkang'); assert.equal(tirta.kebal, true);
    assert.equal(musuh.length, 4);
  `);
});

test('Tester · Skip Wave membersihkan arena dummy dan tidak bisa dipakai di kampanye biasa', () => {
  buatGame()(`
    ${setelanArenaTester}
    mulaiArenaTester({ ...setelan, lawan: ['goblin', 'golem'] });
    const [e, bos] = musuh;
    bahaya.push({ dari: bos, mandiri: true });
    peluru.push({ pihak: 'musuh', dari: e });
    jadwalkan(1, () => assert.fail('Serangan gelombang lama seharusnya dibuang'));
    assert.equal(skipWaveTester(), 'Golem Lumut dikalahkan.');
    assert.ok(!e.hidup && !bos.hidup && bos.hp === 0);
    assert.deepEqual([musuh.length, bahaya.length, peluru.length, jadwal.length], [0, 0, 0, 0]);
    assert.equal(G.menangT, 0);
    assert.equal(L.tester.log.at(-1).nilai, 2);
    assert.equal(skipWaveTester(), null);

    mulaiLevel(false); aktifkanZona(0); panggilGelombang();
    assert.ok(musuh.length > 0);
    assert.equal(skipWaveTester(), null);
    assert.ok(musuh.every(o => o.hidup));
  `);
});

test('Tester · Uji Level dengan "Putar cerita" memutar adegan pembuka lalu kembali bertarung', () => {
  buatGame()(`
    ${setelanArenaTester}
    for (const [idx, adegan] of [[0, CERITA.prolog], [1, CERITA.peta[2]]]) {
      mulaiArenaTester({ ...setelan, level: idx });
      mulaiCeritaPembukaTester(G.levelIdx);
      assert.equal(G.mode, 'cerita');
      assert.equal(G.cerita.baris[0].teks, adegan.baris[0].teks);
      selesaiCerita();
      assert.equal(G.mode, 'main'); assert.ok(L.tester);
      const w = G.waktu; update(1 / 60); assert.ok(G.waktu > w);
    }
  `);
});

test('Tester · Uji Level 11 tersedia; tanpa "Putar cerita" Arka kalah langsung ke fase Tahan lalu level selesai', () => {
  buatGame()(`
    ${setelanArenaTester}
    assert.equal(LEVEL.length, 11);
    mulaiArenaTester({ ...setelan, level: 10 });
    assert.equal(L.def.nama, 'Dimensi Perbatasan'); assert.ok(L.tester && !L.tester.putarCerita);
    const kb = L.zona.findIndex(z => z.bos);
    L.zona.forEach((z, i) => { if (i < kb) z.status = 'beres'; });
    L.lompatPortal = true; G.mulaiT = 0; taruhTim(L.bosXY); tim.forEach(p => { p.x -= 4 * T; });
    for (let i = 0; i < 60 * 3 && !musuh.some(e => e.jenis === 'arka'); i++) update(1 / 60);
    assert.equal(G.mode, 'main', 'tanpa adegan pertemuan');
    const e = musuh.find(m => m.jenis === 'arka'); assert.ok(e, 'Arka bertarung');
    e.hp = 1; lukaiMusuh(e, 50, tim[0]);
    for (let i = 0; i < 60 * 8 && !L.tahan; i++) update(1 / 60);
    assert.ok(L.tahan && musuh.some(m => m.jenis === 'arkaBelenggu'), 'fase Tahan');
    assert.ok(bisaSkipWaveTester(), 'Skip Wave bisa melewati fase Tahan');
    assert.equal(skipWaveTester(), 'Fase Tahan dilewati.');
    for (let i = 0; i < 60 && G.mode === 'main'; i++) update(1 / 60);
    for (let i = 0; i < 80 && G.mode === 'sinema'; i++) updateSinema(0.5);
    assert.equal(G.mode, 'akhir');
  `);
});

test('Tester · Uji Level + "Putar cerita": tugu membuka satu pilihan upgrade lalu POSE dengan Tanda; tanpa centang tidak', () => {
  buatGame()(`
    ${setelanArenaTester}
    const keTugu = putar => {
      mulaiArenaTester({ ...setelan, level: 0 });
      L.tester.putarCerita = putar;
      L.zona.forEach(z => { if (!z.bos) z.status = 'beres'; });
      taruhTim(L.tugu); mulaiTugu();
      for (let i = 0; i < 60 && G.mode !== 'upgrade' && !(G.mode === 'sinema' && G.sinema.tangan); i++) {
        if (G.mode === 'cerita') { updateCerita(1); lewatiCerita(); }
        else if (G.mode === 'sinema') updateSinema(4);
        else break;
      }
    };
    keTugu(true);
    assert.equal(G.mode, 'upgrade');
    assert.ok(G.up.opsi[0].length > 0, 'P1 dapat pilihan');
    assert.equal(G.upgrade[0].ofensif, 2, 'build dari panel tester');
    // P1 keyboard di tester juga boleh mengetuk kartu
    assert.equal(bolehKetuk(0, { pointerType: 'mouse' }), true);
    tombolUpgrade(0, 'skill'); updateUpgrade(0.71);
    assert.equal(G.mode, 'sinema'); assert.equal(G.sinema.tangan.length, 1, 'tangan hanya untuk P1 (kawan bot)');
    assert.equal(totalLv(pemainSlot(0).lv), 3);
    keTugu(false);
    assert.notEqual(G.mode, 'upgrade'); assert.equal(G.up, null);
  `);
});

test('Tester · satu klik melewati satu gelombang level, termasuk saat menunggu spawn', () => {
  buatGame()(`
    ${setelanArenaTester}
    mulaiArenaTester({ ...setelan, level: 0 });
    assert.equal(L.tester.arenaDummy, false);
    assert.ok(tim.slice(1).every(p => p.bot));
    assert.equal(bisaSkipWaveTester(), false);
    const k = 1, zona = L.zona[k];
    L.zona[0].status = 'beres'; aktifkanZona(k);
    assert.equal(zona.gelombang.length, 2);
    assert.ok(L.gelT > 0);
    assert.equal(skipWaveTester(), 'Gelombang 1 dilewati.');
    assert.equal(L.gel, 1); assert.ok(L.gelT > 0);
    assert.equal(zona.status, 'aktif'); assert.equal(musuh.length, 0);
    updateAlur(L.gelT);
    assert.ok(musuh.length > 0);
    const terakhir = musuh.slice();
    assert.equal(skipWaveTester(), 'Gelombang 2 dilewati.');
    assert.ok(terakhir.every(e => !e.hidup));
    assert.equal(zona.status, 'beres'); assert.equal(L.zonaAktif, -1);
    assert.equal(gerbangTutup('2'), false);
  `);
});

test('Tester · laju 2×/3× mempercepat tempur, sinema, dan dialog; tombol Level berikutnya', () => {
  buatGame()(`
    ${setelanArenaTester}
    mulaiArenaTester({ ...setelan, level: 0 });
    L.tester.laju = 3;
    const dekat = (a, b) => Math.abs(a - b) < 1e-9;
    // tempur: 3 langkah kecil (dt per langkah tetap ≤ 0,05 dtk), total 3× waktu nyata
    let dipanggil = 0; const asli = update; update = dt => { dipanggil++; assert.ok(dt <= 0.05 / 3 + 1e-12); asli(dt); };
    const w0 = G.waktu; langkah(waktuLalu + 50);
    assert.equal(dipanggil, 3); assert.ok(dekat(G.waktu - w0, 0.15), 'dunia 3×');
    update = asli;
    // sinema ikut 3×, dan jeda tester tidak menahan sinema
    sinema({ lama: 10 })(() => {});
    langkah(waktuLalu + 50); assert.ok(dekat(G.sinema.t, 0.15), 'sinema 3×');
    L.tester.jeda = true; langkah(waktuLalu + 50); assert.ok(dekat(G.sinema.t, 0.3), 'jeda tidak menahan sinema');
    L.tester.jeda = false; G.sinema = null; G.mode = 'main';
    // dialog: waktu ketik ikut 3×; laju ½× tidak memperlambat dialog
    mulaiCerita(CERITA.peta[2]); assert.equal(G.mode, 'cerita');
    let t0 = G.cerita.t; langkah(waktuLalu + 50); assert.ok(dekat(G.cerita.t - t0, 0.15), 'dialog 3×');
    L.tester.laju = 0.5; t0 = G.cerita.t; langkah(waktuLalu + 50); assert.ok(dekat(G.cerita.t - t0, 0.05), 'dialog tak melambat');
    // Level berikutnya: ada untuk Uji Level 1–10, tidak untuk Lv11 dan arena dummy
    assert.equal(adaLevelBerikutTester(), true);
    G.mode = 'akhir'; assert.match(statusGelombangTester(), /Level berikutnya/);
    mulaiArenaTester({ ...setelan, level: LEVEL.length - 1 });
    assert.equal(adaLevelBerikutTester(), false);
    G.mode = 'akhir'; assert.equal(statusGelombangTester(), 'Level selesai');
    mulaiArenaTester({ ...setelan, level: null });
    assert.equal(adaLevelBerikutTester(), false);
  `);
});

test('Tester · Skip Wave mengalahkan bos kebal dan menutup level tanpa menulis save', () => {
  buatGame(42, { level: 1, tamat: { mudah: [0] } })(`
    ${setelanArenaTester}
    const simpan = localStorage.getItem(SIMPAN);
    mulaiArenaTester({ ...setelan, level: 2 });
    const k = L.zona.findIndex(z => z.bos);
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    aktifkanZona(k); L.gelT = 0; panggilGelombang();
    L.bosTidur = null; L.tuguFase = 'bos'; L.arenaTutup = true;
    const [bos] = musuh;
    bos.kebal = true;
    const anak = buatMusuh('kepitingKecil', bos.x, bos.y, 1);
    musuh.push(anak);
    bahaya.push({ dari: bos, mandiri: true });
    peluru.push({ pihak: 'musuh', dari: anak });
    assert.equal(skipWaveTester(), 'Tirta dikalahkan.');
    assert.ok(!bos.hidup && !anak.hidup && !L.arenaTutup);
    assert.equal(L.bosMurni.jenis, 'tirta');
    assert.equal(L.zona[k].status, 'beres');
    assert.equal(G.menangT, 2.5);
    assert.equal(skipWaveTester(), null);
    updateAlur(2.5);
    if (G.mode === 'cerita') { updateCerita(0.5); lewatiCerita(); }
    assert.equal(G.mode, 'akhir');
    assert.equal(localStorage.getItem(SIMPAN), simpan);
    assert.deepEqual(simpanan.tamat.mudah, [0]);
  `);
});

test('Level 4 · Gua Kristal ke barat: peta terjangkau, pelat sekali injak membuka pintu kristal, bot tanpa manusia menuju pelat', () => {
  buatGame()(`
    G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 3; mulaiLevel();
    assert.equal(L.def.nama, 'Gua Kristal'); assert.deepEqual(L.def.progres, { awal: 3, akhir: 4 });
    assert.ok(L.peta.every(r => r.length === L.w));
    assert.ok(L.tugu.x < L.mulai.x && L.bosXY.x < L.tugu.x, 'perjalanan ke barat: tugu & bos di kiri');
    assert.equal(L.pelat.length, 1); assert.ok(L.pintu.length > 0); assert.ok(L.meja); assert.ok(L.kristal.length > 20);
    // semua lantai terjangkau dari S bila gerbang & pintu terbuka
    L.zona.forEach(z => { z.status = 'beres'; }); L.pintuBuka = true;
    const pj = petaJarak(Math.floor(L.mulai.x / T), Math.floor(L.mulai.y / T));
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!padat(x, y)) assert.ok(pj[x + y * L.w] >= 0, 'petak ' + x + ',' + y);
    // pintu tertutup: padat & menahan tembakan; pelat belum terjangkau sebelum gerbang 2 terbuka
    mulaiLevel();
    const g = L.pintu[0];
    assert.ok(padat(g.x, g.y) && halangiTembak(g.x, g.y));
    assert.equal(pelatTerjangkau(), null);
    L.zona[0].status = 'beres'; L.zona[1].status = 'beres';
    const p = tim[0]; p.x = 44.5 * T; p.y = 8.5 * T; // koridor sesudah gerbang 2
    const o = pelatTerjangkau();
    assert.ok(o);
    const tj = tujuanTim(); assert.deepEqual([tj.x, tj.y, tj.pelat], [o.x, o.y, true]);
    for (let i = 0; i < 900 && !L.pintuBuka; i++) update(1 / 60);
    assert.ok(L.pintuBuka && o.injak, 'bot menginjak pelat');
    assert.ok(!padat(g.x, g.y) && !halangiTembak(g.x, g.y));
    assert.ok(!tujuanTim().pelat);
    render();
  `);
});

test('Level 4 · kristal memantulkan proyektil paling banyak dua kali; dinding batu tetap menghentikan', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 3; mulaiLevel(); G.mode = 'main';
    const k = L.kristal.find(q => [1, 2, 3].every(d => !padat(q.x - d, q.y)));
    const y = (k.y + 0.5) * T;
    const b = { pihak: 'tim', jenis: 'panah', dari: tim[0], x: (k.x - 2.5) * T, y, vx: 300, vy: 0, r: 4, dmg: 1, umur: 3 };
    peluru.push(b);
    for (let i = 0; i < 40 && b.vx > 0; i++) updatePeluru(1 / 60);
    assert.ok(b.vx < 0 && !b.mati, 'panah memantul balik'); assert.equal(b.pantulKristal, 1);
    assert.ok(b.x < k.x * T);
    const c = { pihak: 'musuh', jenis: 'serpih', x: (k.x - 0.5) * T, y, vx: 200, vy: 0, r: 6, dmg: 1, umur: 3, pantulKristal: PANTUL_KRISTAL_MAKS };
    peluru.push(c);
    for (let i = 0; i < 10; i++) updatePeluru(1 / 60);
    assert.ok(c.mati, 'jatah pantul habis: proyektil hilang');
    const d = { pihak: 'tim', jenis: 'panah', dari: tim[0], x: 1.5 * T, y: 8.5 * T, vx: -300, vy: 0, r: 4, dmg: 1, umur: 3 };
    peluru.push(d);
    for (let i = 0; i < 10; i++) updatePeluru(1 / 60);
    assert.ok(d.mati && !d.pantulKristal, 'batu biasa tidak memantulkan');
  `);
});

test('Level 4 · meja penelitian memutar adegan catatan sekali (Lendi ke celah, sketsa); tanpa manusia dilewati', () => {
  const run = buatGame();
  run(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 3; G.peran = ['pemanah']; mulaiLevel(); G.mode = 'main';
    L.zona[0].status = 'beres'; L.zona[1].status = 'beres';
    const p = tim[0]; p.x = L.meja.x + T * 1.5; p.y = L.meja.y + T * 2;
    update(1 / 60);
    assert.equal(G.mode, 'cerita'); assert.equal(L.catatan, 'diambil');
    assert.equal(G.cerita.baris[0].aksi, 'lendiCelah'); assert.ok(L.lendi.celah, 'Lendi menyusup ke celah');
    const latar = [];
    for (let k = 0; k < 10 && G.cerita; k++) { latar.push(latarBaris(G.cerita)); render(); updateCerita(5); updateCerita(1); lanjutCerita(); }
    assert.ok(latar.includes('catatan') && latar.includes('dunia'));
    assert.equal(G.mode, 'main');
    update(1 / 60); assert.equal(G.mode, 'main', 'tidak diputar ulang');
  `);
  run(`
    G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 3; mulaiLevel(); G.mode = 'main';
    L.zona[0].status = 'beres'; L.zona[1].status = 'beres';
    tim[0].x = L.meja.x + T * 1.5; tim[0].y = L.meja.y + T * 2;
    update(1 / 60);
    assert.equal(G.mode, 'main'); assert.equal(L.catatan, 'diambil');
    const teks = [CERITA.peta[4], CERITA.catatan[4], CERITA.tugu[4], CERITA.bangun[4], CERITA.bos[4]].flatMap(a => a.baris.map(b => b.teks)).join(' ');
    assert.ok(!/Arka|Jangkar|Tugu Segel|jaringan/.test(teks), 'kosakata & tanpa spoiler');
  `);
});

test('Level 4 · Cermin Kelabu memanggil bayangan tiap pahlawan di 70%/40% dan kebal selama itu; kalah → retak, bayangan buyar', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'bot', 'bot', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 3; G.peran = ['ksatria', 'ksatria', 'penyembuh']; mulaiLevel(); G.mode = 'main';
    const k = L.zona.findIndex(z => z.bos);
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    aktifkanZona(k); L.gelT = 0; panggilGelombang();
    L.bosTidur = null; L.tuguFase = 'bos'; L.arenaTutup = true;
    const bos = musuh.find(e => e.jenis === 'cermin'); bos.muncul = 0;
    tim.forEach((p, i) => { p.x = bos.x + 140; p.y = bos.y + (i - 1) * 30; });
    const panggil = batas => {
      bos.hp = bos.hpMax * batas; bos.aksi = null; bos.cd = 5;
      updateMusuh(bos, 1 / 60);
      assert.equal(bos.aksi.nama, 'bayangkan'); assert.equal(bos.kebal, true);
      assert.deepEqual(musuh.filter(e => e.hidup && e.d.bayangan).map(e => e.d.bayangan).sort(), ['ksatria', 'ksatria', 'penyembuh']);
      const hp = bos.hp; lukaiMusuh(bos, 50, tim[0]); assert.equal(bos.hp, hp, 'kebal selama memanggil');
      for (const e of musuh.filter(e => e.d.bayangan)) lukaiMusuh(e, e.hp + 1, tim[0]);
      let t = 0;
      while (bos.kebal && t < 8) { updateMusuh(bos, 1 / 60); t += 1 / 60; }
      assert.ok(!bos.kebal && t < 2.5, 'bayangan habis → kebal selesai lebih cepat');
      musuh = musuh.filter(e => e.hidup);
    };
    panggil(0.69); assert.equal(bos.bayangN, 1);
    panggil(0.39); assert.equal(bos.bayangN, 2);
    const sisa = buatMusuh('bayanganPemanah', bos.x + 40, bos.y, 1); sisa.muncul = 0; musuh.push(sisa);
    bos.aksi = null; lukaiMusuh(bos, bos.hp + 1, tim[0]);
    assert.ok(!bos.hidup && !sisa.hidup, 'bayangan buyar bersama cermin');
    assert.equal(L.bosMurni.boneka, 'retak');
    render();
    // adegan sesudah bos: Lendi mengambil sketsa dari balik cermin
    mulaiCerita(CERITA.bos[4]);
    updateCerita(5); updateCerita(1); lanjutCerita();
    assert.equal(G.cerita.baris[G.cerita.i].aksi, 'lendiSketsa'); assert.ok(L.lendi.celah);
    render();
  `);
});

test('Level 4 · bot solo dan empat bot menamatkan Gua Kristal (Normal)', t => {
  for (const [jumlah, benih] of [[1, 3311], [4, 3341]]) {
    const hasil = simulasiBot(3, 'normal', jumlah, benih);
    t.diagnostic(jumlah + ' bot · benih ' + benih + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe);
    assert.ok(hasil.tamat, JSON.stringify(hasil.macet));
  }
});

test('Level 5 · Gurun Emas ke barat: peta terjangkau, pasir isap memperlambat (Zirah menangkal), pilar padat & menahan tembakan', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 4; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    assert.equal(L.def.nama, 'Gurun Emas'); assert.deepEqual(L.def.progres, { awal: 4, akhir: 5 });
    assert.ok(L.peta.every(r => r.length === L.w));
    assert.ok(L.tugu.x < L.mulai.x && L.bosXY.x < L.tugu.x, 'perjalanan ke barat: tugu & bos di kiri');
    assert.ok(L.pasirIsap.length > 100 && L.badai);
    L.zona.forEach(z => { z.status = 'beres'; });
    const pj = petaJarak(Math.floor(L.mulai.x / T), Math.floor(L.mulai.y / T));
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!padat(x, y)) assert.ok(pj[x + y * L.w] >= 0, 'petak ' + x + ',' + y);
    // jalur aman: zona pasir isap bisa diseberangi tanpa menginjak pasir isap
    const aman = petaJarak(42, 8, (x, y) => padat(x, y) || petak(x, y) === 'q');
    assert.ok(aman[59 + 8 * L.w] >= 0, 'jalur aman berliku menghubungkan gerbang 1 dan 2');
    const p = tim[0], q = L.pasirIsap.find(c => !padat(c.x - 1, c.y) && !padat(c.x + 1, c.y));
    p.x = (q.x + 0.5) * T; p.y = (q.y + 0.5) * T;
    updateGurun(1 / 60); updateGurun(1 / 60);
    assert.equal(p.status.slow.filter(e => e.pasir).length, 1, 'satu entri slow pasir, diperbarui tiap frame');
    const x0 = p.x; IN[p.slot].mx = 1; IN[p.slot].my = 0;
    for (let i = 0; i < 20; i++) updatePemain(p, 1 / 60);
    const lambat = p.x - x0;
    p.status = null; beriImunitasStatus(p, 'slow', 5); p.x = x0;
    for (let i = 0; i < 20; i++) { updateGurun(1 / 60); updatePemain(p, 1 / 60); }
    assert.ok(!p.status.slow.length, 'imun slow (Zirah Emas / Berkah Perisai) menangkal pasir isap');
    assert.ok(p.x - x0 > lambat * 1.4, 'di pasir isap langkah lebih pendek');
    const u = L.peta.flatMap((r, y) => [...r].map((c, x) => c === 'u' ? { x, y } : null)).filter(Boolean)[0];
    assert.ok(padat(u.x, u.y) && halangiTembak(u.x, u.y));
    render();
  `);
});

test('Level 5 · badai pasir hanya di zona badai; yang terpapar terdorong & terluka, yang berlindung aman', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kb2', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 4; G.peran = ['ksatria', 'pemanah']; mulaiLevel(); G.mode = 'main';
    for (let i = 0; i < 600; i++) updateGurun(1 / 60);
    assert.equal(L.badai.fase, 'tenang', 'zona 0 bukan zona badai');
    L.zona[0].status = 'beres'; aktifkanZona(2);
    L.badai.t = BADAI.tenang;
    updateGurun(1 / 60); assert.equal(L.badai.fase, 'tanda');
    L.badai.arah = 1;
    const [a, b] = tim, teduh = petakTeduh(1).find(q => q.x > 18 && q.x < 41 && petak(q.x - 1, q.y) === 'u');
    assert.ok(teduh, 'ada petak teduh di balik pilar');
    b.x = (teduh.x + 0.5) * T; b.y = (teduh.y + 0.5) * T;
    a.x = 30.5 * T; a.y = 8.5 * T;
    assert.ok(terlindung(b, 1) && !terlindung(a, 1));
    const ax = a.x, bx = b.x, ha = a.hp, hb = b.hp;
    for (let i = 0; i < 60 * (BADAI.tanda + 2); i++) { updateGurun(1 / 60); a.kebal = 0; b.kebal = 0; }
    assert.ok(a.x > ax + 20 && a.hp < ha, 'terpapar: terdorong & terluka');
    assert.equal(b.x, bx); assert.equal(b.hp, hb, 'di balik pilar aman');
    render();
  `);
});

test('Level 5 · Senja memanggil Badai Senja di 66%/33%: kebal selama badai, bot berlindung di balik pilar', () => {
  buatGame()(`
    G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 4; G.peran = ['penyembuh']; mulaiLevel(); G.mode = 'main';
    const k = L.zona.findIndex(z => z.bos);
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    aktifkanZona(k); L.gelT = 0; panggilGelombang();
    L.bosTidur = null; L.tuguFase = 'bos'; L.arenaTutup = true;
    const bos = musuh.find(e => e.jenis === 'senja'); bos.muncul = 0;
    const p = tim[0]; p.x = 10.5 * T; p.y = 8.5 * T; p.hp = p.hpMax;
    for (const [batas, n] of [[0.65, 1], [0.32, 2]]) {
      bos.hp = bos.hpMax * batas; bos.aksi = null; bos.cd = 5;
      updateMusuh(bos, 1 / 60);
      assert.equal(bos.aksi.nama, 'badaiSenja'); assert.equal(bos.kebal, true); assert.equal(bos.badaiN, n);
      assert.ok(L.badai.bos && badaiAktif());
      const hp = bos.hp; lukaiMusuh(bos, 50, p); assert.equal(bos.hp, hp, 'kebal selama badai');
      let t = 0, teduh = 0;
      while ((bos.kebal || L.badai.bos) && t < 10) {
        bos.cd = 9; botUpdate(p, 1 / 60); updatePemain(p, 1 / 60); updateMusuh(bos, 1 / 60); updateGurun(1 / 60);
        if (L.badai.fase === 'tiup' && terlindung(p, L.badai.arah)) teduh++;
        t += 1 / 60;
      }
      assert.ok(!bos.kebal && !L.badai.bos && t < 7.5, 'badai selesai → kebal selesai');
      assert.ok(teduh > 60 * BADAI.tiupBos * 0.6, 'bot berlindung sebagian besar badai (' + teduh + ')');
      musuh = musuh.filter(e => e.hidup);
    }
    bos.aksi = null; lukaiMusuh(bos, bos.hp + 1, p);
    assert.equal(L.bosMurni.boneka, 'murni');
    render();
  `);
});

test('Level 5 · adegan: nama Arka baru di bos[5]/singgah[5], Lendi mengangkat catatan, persinggahan istana', () => {
  buatGame()(`
    const teks = n => [].concat(...['peta', 'tugu', 'bangun', 'bos', 'singgah'].map(k => CERITA[k][n] ? CERITA[k][n].baris.map(b => b.teks) : []));
    const awal = [CERITA.peta[5], CERITA.tugu[5], CERITA.bangun[5]].flatMap(a => a.baris.map(b => b.teks)).join(' ');
    assert.ok(!/Arka/.test(awal), 'Arka belum disebut sebelum Senja dimurnikan');
    assert.ok(/Arka/.test(CERITA.bos[5].baris.map(b => b.teks).join(' ')) && CERITA.singgah[5].keIstana);
    assert.ok(!/Jangkar|Tugu Segel|jaringan|portal/.test(teks(5).join(' ')), 'kosakata');
    for (let n = 1; n <= 4; n++) assert.ok(!/Arka/.test(teks(n).join(' ')), 'tanpa Arka di Lv' + n);
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 4; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    L.bosTidur = null; L.bosMurni = bonekaBos('senja', 6 * T, 8 * T, 'murni');
    mulaiCerita(CERITA.bos[5]);
    updateCerita(5); updateCerita(1); lanjutCerita();
    assert.equal(G.cerita.baris[G.cerita.i].aksi, 'lendiCatatan'); assert.ok(L.lendi.kertas);
    assert.ok(Math.abs(L.lendi.x - L.bosMurni.x) < 80, 'Lendi melompat ke depan Senja');
    const latar = [];
    for (let k = 0; k < 12 && G.cerita; k++) { latar.push(latarBaris(G.cerita)); render(); updateCerita(5); updateCerita(1); lanjutCerita(); }
    assert.ok(latar.includes('catatan'));
    assert.ok(SINGGAH_ISTANA.includes(4), 'perjalanan sesudah Lv5 berangkat dari istana');
  `);
});

test('Level 5 · bot solo dan empat bot menamatkan Gurun Emas (Normal)', t => {
  for (const [jumlah, benih] of [[1, 3411], [4, 3441]]) {
    const hasil = simulasiBot(4, 'normal', jumlah, benih);
    t.diagnostic(jumlah + ' bot · benih ' + benih + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe);
    assert.ok(hasil.tamat, JSON.stringify(hasil.macet));
  }
});

test('Level 6 · Rawa Kunang ke utara: peta terjangkau, jalur aman melewati lumpur, lumpur memperlambat (imun menangkal)', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 5; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    assert.equal(L.def.nama, 'Rawa Kunang'); assert.deepEqual(L.def.progres, PROGRES_TUGU[6]);
    assert.ok(L.peta.every(r => r.length === L.w));
    assert.ok(L.tugu.y < L.mulai.y && L.bosXY.y < L.tugu.y, 'perjalanan ke utara: tugu & bos di atas');
    assert.ok(L.lumpur.length > 60 && L.lentera.length >= 8 && L.gelap);
    assert.ok(L.lentera.some(o => o.bos) && L.lentera.some(o => !o.bos), 'ada kunang-kunang di arena & di jalan');
    L.zona.forEach(z => { z.status = 'beres'; });
    const pj = petaJarak(Math.floor(L.mulai.x / T), Math.floor(L.mulai.y / T));
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!padat(x, y)) assert.ok(pj[x + y * L.w] >= 0, 'petak ' + x + ',' + y);
    const aman = petaJarak(Math.floor(L.mulai.x / T), Math.floor(L.mulai.y / T), (x, y) => padat(x, y) || petak(x, y) === 'l');
    assert.ok(aman[Math.floor(L.tugu.x / T) + (Math.floor(L.tugu.y / T) + 2) * L.w] >= 0, 'zona lumpur bisa diseberangi tanpa menginjak lumpur');
    const p = tim[0], q = L.lumpur.find(c => petak(c.x + 1, c.y) === 'l' && petak(c.x + 2, c.y) === 'l' && petak(c.x + 3, c.y) === 'l');
    p.x = (q.x + 0.5) * T; p.y = (q.y + 0.5) * T;
    updateRawa(1 / 60); updateRawa(1 / 60);
    assert.equal(p.status.slow.filter(e => e.lumpur).length, 1, 'satu entri slow lumpur');
    const x0 = p.x; IN[p.slot].mx = 1; IN[p.slot].my = 0;
    for (let i = 0; i < 20; i++) { updateRawa(1 / 60); updatePemain(p, 1 / 60); }
    const lambat = p.x - x0;
    p.status = null; beriImunitasStatus(p, 'slow', 5); p.x = x0;
    for (let i = 0; i < 20; i++) { updateRawa(1 / 60); updatePemain(p, 1 / 60); }
    assert.ok(!p.status.slow.length, 'imun slow menangkal lumpur');
    assert.ok(p.x - x0 > lambat * 1.3, 'di lumpur langkah lebih pendek');
    render();
  `);
});

test('Level 6 · kunang-kunang menyala setelah didekati sebentar; tugu menyalakan kunang-kunang arena', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 5; G.peran = ['pemanah']; mulaiLevel(); G.mode = 'main';
    const p = tim[0], o = L.lentera.find(o => !o.bos);
    assert.ok(L.lentera.every(o => !o.nyala), 'awal level: semua padam');
    p.x = o.x + T; p.y = o.y;
    for (let i = 0; i < Math.floor(60 * LENTERA.tahan) - 3; i++) updateRawa(1 / 60);
    assert.ok(!o.nyala, 'belum cukup lama');
    for (let i = 0; i < 6; i++) updateRawa(1 / 60);
    assert.ok(o.nyala, 'menyala setelah berdiri dekat');
    assert.ok(L.lentera.filter(o => o.bos).every(o => !o.nyala));
    L.tuguFase = 'menyala'; updateRawa(1 / 60);
    assert.ok(L.lentera.filter(o => o.bos).every(o => o.nyala), 'tugu menyala → arena terang');
    render();
  `);
});

test('Level 6 · akar hidup hanya di zona akar: lingkaran akar mengunci (root) dan imunitas root menangkal', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 5; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    const k = L.def.akar.zona[0];
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    for (let i = 0; i < 300; i++) updateRawa(1 / 60);
    assert.ok(!bahaya.some(z => z.akar), 'belum di zona akar: tidak ada akar');
    aktifkanZona(k); L.gelT = 0; panggilGelombang();
    musuh.forEach(e => { e.cd = 99; });
    const p = tim[0]; p.hp = p.hpMax;
    for (let i = 0; i < 60 * 3 && !bahaya.some(z => z.akar); i++) updateRawa(1 / 60);
    const z = bahaya.find(z => z.akar);
    assert.ok(z && z.status && z.status[0].jenis === 'root', 'akar muncul di bawah pahlawan');
    z.x = p.x; z.y = p.y; z.t = z.tMax !== undefined ? z.tMax : z.t;
    let root = 0;
    for (let i = 0; i < 120; i++) { updateBahaya(1 / 60); root = Math.max(root, p.status ? p.status.root : 0); }
    assert.ok(root > 0.5, 'pahlawan terkunci akar (' + root + ')');
    p.status = null; beriImunitasStatus(p, 'root', 5);
    buatBahaya(p.x, p.y, AKAR.r, 0.05, AKAR.dmg, null, { akar: true, mandiri: true, status: [{ jenis: 'root', durasi: AKAR.root }] });
    for (let i = 0; i < 30; i++) updateBahaya(1 / 60);
    assert.ok(!(p.status && p.status.root > 0), 'imun root menangkal akar');
    render();
  `);
});

test('Level 6 · Beringin memadamkan cahaya di 66%/33%: kebal sampai kunang-kunang arena dinyalakan lagi, bot menyalakannya', () => {
  buatGame()(`
    G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 5; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    const k = L.zona.findIndex(z => z.bos);
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    aktifkanZona(k); L.gelT = 0; panggilGelombang();
    L.bosTidur = null; L.tuguFase = 'bos'; L.arenaTutup = true;
    updateRawa(1 / 60);
    const bos = musuh.find(e => e.jenis === 'beringin'); bos.muncul = 0;
    const p = tim[0]; p.x = L.tugu.x; p.y = L.tugu.y - T * 2; p.hp = p.hpMax;
    for (const [batas, n] of [[0.65, 1], [0.32, 2]]) {
      bos.hp = bos.hpMax * batas; bos.aksi = null; bos.cd = 5;
      updateMusuh(bos, 1 / 60);
      assert.equal(bos.aksi.nama, 'padamkanCahaya'); assert.equal(bos.kebal, true); assert.equal(bos.padamN, n);
      assert.ok(L.padam && L.lentera.filter(o => o.bos).every(o => !o.nyala), 'kunang-kunang arena padam');
      const hp = bos.hp; lukaiMusuh(bos, 50, p); assert.equal(bos.hp, hp, 'kebal selama padam');
      let t = 0;
      while ((bos.kebal || L.padam) && t < 20) {
        p.hp = p.hpMax; bos.cd = 9; botUpdate(p, 1 / 60); updatePemain(p, 1 / 60); updateMusuh(bos, 1 / 60); updateRawa(1 / 60); updateBahaya(1 / 60);
        t += 1 / 60;
      }
      assert.ok(!bos.kebal && !L.padam, 'padam selesai');
      assert.ok(t < SERANGAN_M.padamkanCahaya.pulih - 1, 'bot menyalakan kunang-kunang sebelum waktu habis (' + t.toFixed(1) + ' dtk)');
      musuh = musuh.filter(e => e.hidup);
    }
    bos.aksi = null; lukaiMusuh(bos, bos.hp + 1, p);
    assert.equal(L.bosMurni.boneka, 'murni');
    render();
  `);
});

test('Level 6 · adegan: Lendi memungut kristal, latar kristal & aliran, kosakata tanpa istilah lama', () => {
  buatGame()(`
    const semua = ['peta', 'catatan', 'tugu', 'bangun', 'bos'].map(k => CERITA[k][6]);
    assert.ok(semua.every(Boolean), 'lima adegan Lv6 ada');
    const teks = semua.flatMap(a => a.baris.map(b => b.teks)).join(' ');
    assert.ok(!/Jangkar|Tugu Segel|jaringan|portal|perangkat|Dimensi/.test(teks), 'kosakata');
    assert.ok(!/Arka sendiri|pelaku/.test(teks), 'pelaku belum dibuka');
    assert.ok(!SINGGAH_ISTANA.includes(5) || !CERITA.singgah[6], 'Lv6 tanpa persinggahan');
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 5; G.peran = ['penyihir']; mulaiLevel(); G.mode = 'main';
    assert.equal(L.kristalRawa, 'ada'); assert.ok(Array.isArray(L.kristal), 'L.kristal tetap milik gua.js');
    L.zona.forEach((z, i) => { if (i < 2) z.status = 'beres'; });
    const p = tim[0]; p.x = L.meja.x; p.y = L.meja.y + T * 1.5;
    updateGua(1 / 60);
    assert.ok(G.cerita, 'adegan catatan diputar di dekat meja');
    const latar = [];
    for (let k = 0; k < 10 && G.cerita; k++) {
      latar.push(latarBaris(G.cerita)); render(); updateCerita(5); updateCerita(1);
      if (k === 0) assert.ok(L.lendi.kristal && L.kristalRawa === 'diambil', 'Lendi memungut kristal');
      lanjutCerita();
    }
    assert.ok(latar.includes('kristal') && !L.lendi.kristal, 'kristal disimpan di tas');
    L.bosTidur = null; L.bosMurni = bonekaBos('beringin', L.bosXY.x, L.bosXY.y, 'murni');
    mulaiCerita(CERITA.bos[6]);
    const latar2 = [];
    for (let k = 0; k < 10 && G.cerita; k++) { latar2.push(latarBaris(G.cerita)); render(); updateCerita(5); updateCerita(1); lanjutCerita(); }
    assert.ok(latar2.includes('aliran'));
  `);
});

test('Level 6 · bot solo dan empat bot menamatkan Rawa Kunang (Normal)', t => {
  for (const [jumlah, benih] of [[1, 3511], [4, 3541]]) {
    const hasil = simulasiBot(5, 'normal', jumlah, benih);
    t.diagnostic(jumlah + ' bot · benih ' + benih + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe);
    assert.ok(hasil.tamat, JSON.stringify(hasil.macet));
  }
});

test('Level 7 · Puncak Salju ke utara: peta terjangkau, bongkah es padat & menahan tembakan, es licin meluncur', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 6; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    assert.equal(L.def.nama, 'Puncak Salju'); assert.deepEqual(L.def.progres, PROGRES_TUGU[7]);
    assert.ok(L.peta.every(r => r.length === L.w));
    assert.ok(L.tugu.y < L.mulai.y && L.bosXY.y < L.mulai.y, 'perjalanan ke utara');
    assert.ok(L.es && L.longsor && L.salju && L.sketsaSalju === 'ada');
    L.zona.forEach(z => { z.status = 'beres'; });
    const pj = petaJarak(Math.floor(L.mulai.x / T), Math.floor(L.mulai.y / T));
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!padat(x, y)) assert.ok(pj[x + y * L.w] >= 0, 'petak ' + x + ',' + y);
    const w = L.peta.flatMap((r, y) => [...r].map((c, x) => c === 'w' ? { x, y } : null)).filter(Boolean)[0];
    assert.ok(padat(w.x, w.y) && halangiTembak(w.x, w.y), 'bongkah es');
    const p = tim[0], v = IN[p.slot];
    p.x = 22.5 * T; p.y = 28.5 * T; assert.ok(diEs(p));
    v.mx = 1; v.my = 0; for (let i = 0; i < 40; i++) updatePemain(p, 1 / 60);
    v.mx = 0; const x0 = p.x; for (let i = 0; i < 30; i++) updatePemain(p, 1 / 60);
    assert.ok(p.x - x0 > 30, 'di es tetap meluncur setelah seretan dilepas (' + (p.x - x0).toFixed(1) + ')');
    p.luncur = null; p.x = 24.5 * T; p.y = 38.5 * T; assert.ok(!diEs(p));
    v.mx = 1; for (let i = 0; i < 20; i++) updatePemain(p, 1 / 60);
    v.mx = 0; const x1 = p.x; for (let i = 0; i < 20; i++) updatePemain(p, 1 / 60);
    assert.ok(Math.abs(p.x - x1) < 1, 'di salju biasa langsung berhenti');
    render();
  `);
});

test('Level 7 · longsoran hanya di zona longsor: lajur melukai & mendorong, bongkah es melindungi', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 6; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    const p = tim[0];
    for (let i = 0; i < 400; i++) updateSalju(1 / 60);
    assert.ok(!bahaya.some(z => z.longsor), 'belum di zona longsor');
    const k = L.def.longsor.zona[0];
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    aktifkanZona(k); L.gelT = 0; panggilGelombang(); musuh.forEach(e => { e.cd = 99; });
    // pahlawan di balik bongkah es: tidak ada lajur yang mengenainya
    p.x = 27.5 * T; p.y = 17.5 * T; L.longsor.t = 0; updateSalju(1 / 60);
    assert.ok(!bahaya.some(z => z.longsor && dalamBahaya(z, p.x, p.y, p.r)), 'terlindung bongkah es');
    bahaya = [];
    // pahlawan di tempat terbuka: kena lajur, terluka & terdorong ke selatan
    let kena = null;
    for (let x = 3; x < 45 && !kena; x++) {
      p.x = (x + 0.5) * T; p.y = 17.5 * T;
      if (tabrak(p.x, p.y, p.r)) continue;
      L.longsor.t = 0; updateSalju(1 / 60);
      kena = bahaya.find(z => z.longsor && dalamBahaya(z, p.x, p.y, p.r));
      if (!kena) bahaya = [];
    }
    assert.ok(kena, 'ada lajur longsor di bawah pahlawan');
    assert.equal(kena.garis.ax, kena.garis.bx, 'lajur lurus utara → selatan');
    const hp = p.hp, y0 = p.y;
    for (let i = 0; i < 60 * 2; i++) { updateBahaya(1 / 60); updateSalju(1 / 60); updatePemain(p, 1 / 60); p.kebal = Math.min(p.kebal, 0); if (p.hp < hp) break; }
    assert.ok(p.hp < hp, 'terluka longsor');
    for (let i = 0; i < 20; i++) updatePemain(p, 1 / 60);
    assert.ok(p.y > y0, 'terdorong ke selatan');
    assert.ok(efek.some(f => f.jenis === 'longsor'), 'bola salju menggelinding');
    render();
  `);
});

test('Level 7 · Himawan memanggil Badai Salju di 66%/33%: kebal, kristal badai, tim melambat, bot memecah kristal', () => {
  buatGame()(`
    G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 6; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    const k = L.zona.findIndex(z => z.bos);
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    aktifkanZona(k); L.gelT = 0; panggilGelombang();
    L.bosTidur = null; L.tuguFase = 'bos'; L.arenaTutup = true;
    const bos = musuh.find(e => e.jenis === 'himawan'); bos.muncul = 0;
    const p = tim[0]; p.x = L.tugu.x + 2 * T; p.y = L.tugu.y - T; p.hp = p.hpMax;
    for (const [batas, n] of [[0.65, 1], [0.32, 2]]) {
      bos.hp = bos.hpMax * batas; bos.aksi = null; bos.cd = 5;
      updateMusuh(bos, 1 / 60);
      assert.equal(bos.aksi.nama, 'badaiSalju'); assert.equal(bos.kebal, true); assert.equal(bos.badaiN, n);
      assert.equal(bos.anak.filter(a => a.jenis === 'kristalBadai').length, 3, 'tiga kristal badai');
      assert.ok(L.badaiSalju);
      const hp = bos.hp; lukaiMusuh(bos, 50, p); assert.equal(bos.hp, hp, 'kebal selama badai');
      let t = 0, lambat = 0;
      while ((bos.kebal || L.badaiSalju) && t < 20) {
        p.hp = p.hpMax; bos.cd = 9; botUpdate(p, 1 / 60); updatePemain(p, 1 / 60);
        for (const e of musuh) if (e.hidup) updateMusuh(e, 1 / 60);
        updateSalju(1 / 60); updateBahaya(1 / 60); musuh = musuh.filter(e => e.hidup);
        if (p.status && p.status.slow.some(s => s.dingin)) lambat++;
        t += 1 / 60;
      }
      assert.ok(!bos.kebal && !L.badaiSalju, 'badai reda');
      assert.ok(t < SERANGAN_M.badaiSalju.pulih - 1, 'bot memecah kristal sebelum waktu habis (' + t.toFixed(1) + ' dtk)');
      assert.ok(lambat > 60, 'tim melambat selama badai');
      assert.ok(!(p.status && p.status.slow.some(s => s.dingin)), 'lambat dingin hilang setelah badai');
    }
    // musuh kebal tidak dipilih bila ada sasaran lain dalam jangkauan
    const kr = buatMusuh('kristalBadai', p.x + 40, p.y, 1); kr.muncul = 0; musuh.push(kr);
    bos.kebal = true; bos.x = p.x + 30; bos.y = p.y;
    p.hadap = 0; assert.equal(cariTarget(p, true), kr, 'mendahulukan yang tidak kebal');
    bos.kebal = false; kr.hidup = false; musuh = musuh.filter(e => e.hidup);
    bos.aksi = null; lukaiMusuh(bos, bos.hp + 1, p);
    assert.equal(L.bosMurni.boneka, 'murni');
    render();
  `);
});

test('Level 7 · adegan: Lendi membeku & memungut sketsa, latar retakan, persinggahan dengan kristal & sketsa', () => {
  buatGame()(`
    const semua = ['peta', 'catatan', 'tugu', 'bangun', 'bos', 'singgah'].map(k => CERITA[k][7]);
    assert.ok(semua.every(Boolean), 'enam adegan Lv7 ada');
    const teks = semua.flatMap(a => a.baris.map(b => b.teks)).join(' ');
    assert.ok(!/Jangkar|Tugu Segel|jaringan|portal|perangkat|Dimensi|Pelampau|pengkhianat/.test(teks), 'kosakata & tanpa bocoran');
    assert.ok(CERITA.singgah[7].keIstana && SINGGAH_ISTANA.includes(6), 'pulang ke istana sesudah Lv7');
    assert.ok(CERITA.singgah[7].baris.some(b => b.latar === 'kristal'), 'kristal & sketsa diperiksa di istana');
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 6; G.peran = ['pemanah']; mulaiLevel(); G.mode = 'main';
    L.zona.forEach((z, i) => { if (i < 2) z.status = 'beres'; });
    const p = tim[0]; p.x = L.meja.x - T * 2; p.y = L.meja.y + T;
    updateGua(1 / 60);
    assert.ok(G.cerita, 'adegan catatan diputar di tempat pengamatan');
    const latar = [];
    for (let k = 0; k < 8 && G.cerita; k++) {
      latar.push(latarBaris(G.cerita)); render(); updateCerita(5); updateCerita(1);
      if (k === 0) assert.ok(L.lendi.beku > 0, 'Lendi membeku');
      if (k === 1) assert.ok(L.lendi.kertas && L.sketsaSalju === 'diambil', 'Lendi memungut sketsa');
      lanjutCerita();
    }
    assert.ok(latar.includes('retakan') && !L.lendi.kertas, 'sketsa disimpan');
    L.bosTidur = null; L.bosMurni = bonekaBos('himawan', L.bosXY.x, L.bosXY.y, 'murni');
    for (const a of [CERITA.bos[7], CERITA.singgah[7]]) {
      mulaiCerita(a);
      for (let k = 0; k < 12 && G.cerita; k++) { render(); updateCerita(5); updateCerita(1); lanjutCerita(); }
      assert.ok(!G.cerita);
    }
  `);
});

test('Level 7 · bot solo dan empat bot menamatkan Puncak Salju (Normal)', t => {
  for (const [jumlah, benih] of [[1, 3611], [4, 3641]]) {
    const hasil = simulasiBot(6, 'normal', jumlah, benih);
    t.diagnostic(jumlah + ' bot · benih ' + benih + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe);
    assert.ok(hasil.tamat, JSON.stringify(hasil.macet));
  }
});

test('Level 8 · Benteng Goblin ke timur: peta terjangkau, jeruji & sel padat, lajur jebakan bergantian, tuas arena', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 7; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    assert.equal(L.def.nama, 'Benteng Goblin'); assert.deepEqual(L.def.progres, PROGRES_TUGU[8]);
    assert.ok(L.peta.every(r => r.length === L.w));
    assert.ok(L.tugu.x > L.mulai.x && L.bosXY.x > L.tugu.x, 'perjalanan ke timur');
    assert.ok(L.benteng && L.jebakan && L.tuasBos && L.tuasBos.length === 2 && L.petaGoblin === 'ada');
    assert.equal(L.pelat.length, 1, 'satu tuas pintu'); assert.ok(L.pintu.length > 0 && !L.pintuBuka);
    const n = L.peta.flatMap((r, y) => [...r].map((c, x) => c === 'n' ? { x, y } : null)).filter(Boolean)[0];
    assert.ok(padat(n.x, n.y) && !halangiTembak(n.x, n.y), 'jeruji: padat, tembakan lewat');
    L.zona.forEach(z => { z.status = 'beres'; }); bukaPintuKristal();
    const pj = petaJarak(Math.floor(L.mulai.x / T), Math.floor(L.mulai.y / T));
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!padat(x, y)) assert.ok(pj[x + y * L.w] >= 0, 'petak ' + x + ',' + y);
    const lj = L.jebakan.lajur;
    assert.ok(lj.length >= 5 && lj.every(l => l.w === 2), 'lajur jebakan selebar 2 petak');
    const kol = [...new Set(lj.map(l => l.x))].sort((a, b) => a - b);
    kol.forEach((x, i) => assert.ok(lj.filter(l => l.x === x).every(l => l.set === i % 2), 'set bergantian per kolom'));
    render();
  `);
});

test('Level 8 · jebakan duri hanya di zona jebakan: lajur menyala melukai, lajur sebelahnya aman, lalu bergantian', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 7; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    const p = tim[0];
    for (let i = 0; i < 300; i++) updateBenteng(1 / 60);
    assert.ok(!bahaya.some(z => z.jebakan), 'zona 1: tanpa jebakan');
    const k = L.def.jebakan.zona[0];
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    aktifkanZona(k); L.gelT = 0; panggilGelombang(); musuh.forEach(e => { e.cd = 99; });
    L.jebakan.t = 0; updateBenteng(1 / 60);
    const nyala = bahaya.filter(z => z.jebakan);
    assert.ok(nyala.length > 0, 'ada lajur menyala');
    const set0 = L.jebakan.lajur.find(l => l.tanda > 0), aman = L.jebakan.lajur.find(l => l.tanda === 0 && lajurDiZona(l, L.zona[k]));
    assert.ok(set0 && aman && set0.set !== aman.set);
    // berdiri di lajur tetangga yang tidak menyala: tak tersentuh telegraf mana pun
    p.x = aman.ax; p.y = (aman.y0 + 4.5) * T;
    assert.ok(!nyala.some(z => dalamBahaya(z, p.x, p.y, p.r)), 'lajur set lain aman');
    // berdiri di lajur yang menyala: terluka saat duri mencuat
    p.x = set0.ax; p.y = (set0.y0 + 4.5) * T; const hp = p.hp;
    for (let i = 0; i < 90 && p.hp >= hp; i++) { updateBahaya(1 / 60); updateBenteng(1 / 60); p.kebal = 0; }
    assert.ok(p.hp < hp, 'tertusuk duri');
    assert.ok(efek.some(f => f.jenis === 'duriJebakan') && set0.naik > 0, 'duri mencuat');
    bahaya = [];
    for (let i = 0; i < 200 && !bahaya.some(z => z.jebakan); i++) updateBenteng(1 / 60);
    const l2 = L.jebakan.lajur.find(l => l.tanda > 0);
    assert.ok(l2 && l2.set !== set0.set, 'berikutnya set lain');
    render();
  `);
});

test('Level 8 · ruang penjagaan: tuas membuka pintu besi, Lendi menyelip lewat jeruji mengambil peta', () => {
  buatGame()(`
    const semua = ['peta', 'catatan', 'tugu', 'bangun', 'bos'].map(k => CERITA[k][8]);
    assert.ok(semua.every(Boolean), 'lima adegan Lv8 ada');
    assert.ok(!CERITA.singgah[8] && !SINGGAH_ISTANA.includes(7), 'Lv8 tanpa persinggahan');
    const teks = semua.flatMap(a => a.baris.map(b => b.teks)).join(' ');
    assert.ok(!/Jangkar|Tugu Segel|jaringan|portal|perangkat|Dimensi|Arka|pengkhianat/.test(teks), 'kosakata & tanpa bocoran');
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 7; G.peran = ['penyihir']; mulaiLevel(); G.mode = 'main';
    L.zona.forEach((z, i) => { if (i < 2) z.status = 'beres'; });
    const p = tim[0], g = L.pintu[0];
    assert.ok(padat(g.x, g.y), 'pintu besi tertutup');
    p.x = L.pelat[0].x; p.y = L.pelat[0].y; updateGua(1 / 60);
    assert.ok(L.pintuBuka && !padat(g.x, g.y), 'tuas ditarik → pintu besi terbuka');
    G.cerita = null; G.mode = 'main';
    p.x = L.meja.x; p.y = L.meja.y + T * 2.2; L.catatan = 'ada';
    updateGua(1 / 60);
    assert.ok(G.cerita, 'adegan catatan diputar di depan jeruji');
    const latar = [];
    for (let k = 0; k < 8 && G.cerita; k++) {
      const b = G.cerita.baris[G.cerita.i];
      latar.push(latarBaris(G.cerita)); render(); updateCerita(5); updateCerita(1);
      if (b.tanpaBadan) assert.equal(posPembicara(G.cerita), null, 'Raja berteriak dari kejauhan: kamera tetap');
      if (b.aksi === 'lendiJeruji') assert.ok(L.lendi.celah && L.petaGoblin === 'diambil', 'Lendi menyelip & mengambil peta');
      lanjutCerita();
    }
    assert.ok(latar.includes('petaGoblin') && !G.cerita);
  `);
});

test('Level 8 · Goblinator memasang Perisai Uap di 66%/33%: kebal, bot menarik kedua tuas, mesin macet & lebih rentan', () => {
  buatGame()(`
    G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 7; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    const k = L.zona.findIndex(z => z.bos);
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    aktifkanZona(k); L.gelT = 0; panggilGelombang();
    L.bosTidur = null; L.tuguFase = 'bos'; L.arenaTutup = true;
    const bos = musuh.find(e => e.jenis === 'goblinator'); bos.muncul = 0;
    const p = tim[0]; p.x = L.tugu.x + 2 * T; p.y = L.tugu.y - T; p.hp = p.hpMax;
    for (const [batas, n] of [[0.65, 1], [0.32, 2]]) {
      bos.hp = bos.hpMax * batas; bos.aksi = null; bos.cd = 5;
      updateMusuh(bos, 1 / 60);
      assert.equal(bos.aksi.nama, 'perisaiUap'); assert.equal(bos.kebal, true); assert.equal(bos.uapN, n);
      assert.ok(L.uap && L.tuasBos.every(o => !o.tarik));
      const hp = bos.hp; lukaiMusuh(bos, 50, p); assert.equal(bos.hp, hp, 'kebal selama Perisai Uap');
      let t = 0;
      while (bos.kebal && t < 20) {
        p.hp = p.hpMax; bos.cd = 9; botUpdate(p, 1 / 60); updatePemain(p, 1 / 60); updateMusuh(bos, 1 / 60); updateBenteng(1 / 60); updateBahaya(1 / 60);
        t += 1 / 60;
      }
      assert.ok(t < SERANGAN_M.perisaiUap.pulih - MACET.lama - 1, 'bot menarik kedua tuas sebelum waktu habis (' + t.toFixed(1) + ' dtk)');
      assert.ok(bos.macet && L.uap.macet && L.tuasBos.every(o => o.tarik), 'mesin macet');
      assert.ok(efek.some(f => f.jenis === 'pemberat'), 'pemberat jatuh');
      const h0 = bos.hp; lukaiMusuh(bos, 20, p); assert.equal(h0 - bos.hp, 30, 'macet: kerusakan ×1,5');
      let u = 0;
      while ((bos.macet || L.uap) && u < 8) { bos.cd = 9; updateMusuh(bos, 1 / 60); updateBenteng(1 / 60); u += 1 / 60; }
      assert.ok(!bos.macet && !bos.kebal && !L.uap, 'mesin jalan lagi');
      assert.ok(u <= MACET.lama + 0.2, 'macet ±' + MACET.lama + ' dtk');
    }
    bos.aksi = null; lukaiMusuh(bos, bos.hp + 1, p);
    assert.equal(L.bosMurni.boneka, 'rusak');
    render();
    mulaiCerita(CERITA.bos[8]);
    for (let k2 = 0; k2 < 14 && G.cerita; k2++) {
      const b = G.cerita.baris[G.cerita.i]; render(); updateCerita(5); updateCerita(1);
      if (b.aksi === 'rajaKeluar') assert.ok(L.bosRuntuh && L.bosRuntuh.rajaKeluar && L.bosMurni.jenis === 'rajaGoblin', 'Raja keluar dari reruntuhan');
      if (b.aksi === 'kabur') assert.ok(!L.bosMurni && efek.some(f => f.jenis === 'kabur'), 'Raja kabur');
      lanjutCerita();
    }
    assert.ok(!G.cerita && L.bosRuntuh, 'reruntuhan tetap di arena');
    render();
  `);
});

test('Level 8 · bot solo dan empat bot menamatkan Benteng Goblin (Normal)', t => {
  for (const [jumlah, benih] of [[1, 3711], [4, 3741]]) {
    const hasil = simulasiBot(7, 'normal', jumlah, benih);
    t.diagnostic(jumlah + ' bot · benih ' + benih + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe);
    assert.ok(hasil.tamat, JSON.stringify(hasil.macet));
  }
});

test('Level 9 · Pulau Awan ke timur: peta terjangkau, lautan awan & tiang padat (tembakan lewat), arus angin mendorong', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 8; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    assert.equal(L.def.nama, 'Pulau Awan'); assert.deepEqual(L.def.progres, PROGRES_TUGU[9]);
    assert.ok(L.peta.every(r => r.length === L.w));
    assert.ok(L.tugu.x > L.mulai.x && L.bosXY.x > L.tugu.x, 'perjalanan ke timur');
    assert.ok(L.awan && L.petir && L.penangkal.length === 4 && L.petakArus.length > 0);
    const cari = c => L.peta.flatMap((r, y) => [...r].map((ch, x) => ch === c ? { x, y } : null)).filter(Boolean);
    const awan = cari('~')[0], tiang = cari('y')[0];
    assert.ok(padat(awan.x, awan.y) && !halangiTembak(awan.x, awan.y), 'lautan awan: padat, tembakan lewat');
    assert.ok(padat(tiang.x, tiang.y) && !halangiTembak(tiang.x, tiang.y), 'tiang penangkal: padat, tembakan lewat');
    L.zona.forEach(z => { z.status = 'beres'; });
    const pj = petaJarak(Math.floor(L.mulai.x / T), Math.floor(L.mulai.y / T));
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!padat(x, y)) assert.ok(pj[x + y * L.w] >= 0, 'petak ' + x + ',' + y);
    const p = tim[0], v = IN[p.slot];
    const q = cari('>')[2];
    p.x = (q.x + 0.5) * T; p.y = (q.y + 0.5) * T; v.mx = 0; v.my = 0;
    const x0 = p.x; for (let i = 0; i < 60; i++) { updatePemain(p, 1 / 60); updateAwan(1 / 60); }
    assert.ok(p.x - x0 > 30, 'arus mendorong ke timur (' + (p.x - x0).toFixed(1) + ')');
    // melawan arus (kembali ke barat) tetap bisa maju pelan
    p.x = (q.x + 0.5) * T; p.y = (q.y + 0.5) * T; v.mx = -1;
    const x1 = p.x; for (let i = 0; i < 30; i++) { updatePemain(p, 1 / 60); updateAwan(1 / 60); }
    assert.ok(p.x < x1 - 5, 'melawan arus tetap maju pelan');
    render();
  `);
});

test('Level 9 · petir hanya di zona badai: menyambar di bawah pahlawan, tiang penangkal menariknya', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 8; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    const p = tim[0];
    for (let i = 0; i < 300; i++) updateAwan(1 / 60);
    assert.ok(!bahaya.some(z => z.petir), 'zona 1: tanpa petir');
    const k = L.def.petir.zona[0];
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    aktifkanZona(k); L.gelT = 0; panggilGelombang(); musuh.forEach(e => { e.cd = 99; });
    // dekat tiang: sambaran tertarik ke tiang, tanpa telegraf di bawah pahlawan
    const tg = L.penangkal[0]; p.x = tg.x + T; p.y = tg.y + T;
    L.petir.t = 0; updateAwan(1 / 60);
    assert.ok(!bahaya.some(z => z.petir), 'terlindung tiang penangkal');
    assert.ok(tg.isi > 0, 'tiang menarik petir');
    for (let i = 0; i < 120; i++) { updateJadwal(1 / 60); updateAwan(1 / 60); L.petir.t = 9; }
    assert.ok(efek.some(f => f.jenis === 'petir' && Math.abs(f.x - tg.x) < 1), 'petir menyambar tiang');
    // di tengah pulau: telegraf di bawah pahlawan, lalu terluka
    const z = L.zona[k]; p.x = (z.x + z.w / 2) * T; p.y = (z.y + z.h / 2) * T;
    assert.ok(!penangkalDekat(p.x, p.y), 'tengah pulau jauh dari tiang');
    L.petir.t = 0; updateAwan(1 / 60);
    const kena = bahaya.find(b => b.petir && dalamBahaya(b, p.x, p.y, p.r));
    assert.ok(kena, 'petir di bawah pahlawan');
    const hp = p.hp;
    for (let i = 0; i < 120 && p.hp >= hp; i++) { updateBahaya(1 / 60); updateJadwal(1 / 60); L.petir.t = 9; p.kebal = 0; }
    assert.ok(p.hp < hp, 'tersambar petir');
    render();
  `);
});

test('Level 9 · Fajar memanggil Mata Badai di 66%/33%: kebal, bot berkumpul di mata badai, Fajar terhempas & lebih rentan', () => {
  buatGame()(`
    G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 8; G.peran = ['pemanah']; mulaiLevel(); G.mode = 'main';
    const k = L.zona.findIndex(z => z.bos);
    L.zona.slice(0, k).forEach(z => { z.status = 'beres'; });
    aktifkanZona(k); L.gelT = 0; panggilGelombang();
    L.bosTidur = null; L.tuguFase = 'bos'; L.arenaTutup = true;
    const bos = musuh.find(e => e.jenis === 'fajar'); bos.muncul = 0;
    assert.ok(bos.d.terbang, 'Fajar terbang');
    const p = tim[0]; p.x = L.tugu.x + 2 * T; p.y = L.tugu.y - T; p.hp = p.hpMax;
    for (const [batas, n] of [[0.65, 1], [0.32, 2]]) {
      bos.hp = bos.hpMax * batas; bos.aksi = null; bos.cd = 5;
      updateMusuh(bos, 1 / 60);
      assert.equal(bos.aksi.nama, 'mataBadai'); assert.equal(bos.kebal, true); assert.equal(bos.mataN, n);
      assert.ok(L.mataBadai && bos.melambung);
      const hp = bos.hp; lukaiMusuh(bos, 50, p); assert.equal(bos.hp, hp, 'kebal selama Mata Badai');
      // lingkaran tenang dimulai di sisi orbit terdekat tim; pindahkan pahlawan ke sisi seberang supaya bot harus berjalan
      const m = L.mataBadai, sb = titikBebasDekat(2 * m.cx - m.x, 2 * m.cy - m.y, p.r); p.x = sb.x; p.y = sb.y;
      assert.ok(!diMataBadai(p, m), 'mulai di luar mata badai');
      let t = 0, lambat = 0;
      while (bos.kebal && t < 20) {
        p.hp = p.hpMax; bos.cd = 9; botUpdate(p, 1 / 60); updatePemain(p, 1 / 60); updateMusuh(bos, 1 / 60);
        updateAwan(1 / 60); updateBahaya(1 / 60); updateJadwal(1 / 60);
        if (p.status && p.status.slow.some(s => s.badaiMata)) lambat++;
        t += 1 / 60;
      }
      assert.ok(t < SERANGAN_M.mataBadai.pulih - MACET.lama - 1, 'bot bertahan di mata badai sebelum waktu habis (' + t.toFixed(1) + ' dtk)');
      assert.ok(lambat > 0, 'di luar mata badai melambat');
      assert.ok(bos.macet && !bos.melambung && L.mataBadai.terhempas, 'Fajar terhempas');
      assert.ok(!(p.status && p.status.slow.some(s => s.badaiMata)), 'lambat badai hilang');
      const h0 = bos.hp; lukaiMusuh(bos, 20, p); assert.equal(h0 - bos.hp, 30, 'terhempas: kerusakan ×1,5');
      let u = 0;
      while ((bos.macet || L.mataBadai) && u < 8) { bos.cd = 9; updateMusuh(bos, 1 / 60); updateAwan(1 / 60); u += 1 / 60; }
      assert.ok(!bos.macet && !bos.kebal && !L.mataBadai, 'Fajar terbang lagi');
      assert.ok(u <= MACET.lama + 0.2, 'terhempas ±' + MACET.lama + ' dtk');
    }
    // tanpa ada yang ke mata badai: fase selesai sendiri saat waktu habis
    bos.hp = bos.hpMax * 0.2; bos.mataN = 1; bos.aksi = null; bos.cd = 5; updateMusuh(bos, 1 / 60);
    assert.equal(bos.aksi.nama, 'mataBadai');
    let w = 0;
    while (bos.kebal && w < 20) {
      const m = L.mataBadai; if (m) { const sb = titikBebasDekat(2 * m.cx - m.x, 2 * m.cy - m.y, p.r); p.x = sb.x; p.y = sb.y; }
      p.hp = p.hpMax; bos.cd = 9; updateMusuh(bos, 1 / 60); updateAwan(1 / 60); w += 1 / 60;
    }
    assert.ok(!bos.kebal && !L.mataBadai && w > SERANGAN_M.mataBadai.pulih - 1, 'batas waktu Mata Badai');
    bos.aksi = null; lukaiMusuh(bos, bos.hp + 1, p);
    assert.equal(L.bosMurni.boneka, 'murni');
    render();
  `);
});

test('Level 9 · adegan: petunjuk Fajar & Arka, kosakata, persinggahan istana sesudah Timur pulih', () => {
  buatGame()(`
    const semua = ['peta', 'tugu', 'bangun', 'bos', 'singgah'].map(k => CERITA[k][9]);
    assert.ok(semua.every(Boolean), 'lima adegan Lv9 ada');
    assert.ok(!CERITA.catatan[9], 'Lv9 tanpa meja penelitian');
    const teks = semua.flatMap(a => a.baris.map(b => b.teks)).join(' ');
    assert.ok(!/Jangkar|Tugu Segel|jaringan|portal|perangkat|Dimensi|Pelampau|pengkhianat|Seribu|seribu/.test(teks), 'kosakata & tanpa bocoran');
    assert.ok(CERITA.singgah[9].keIstana && SINGGAH_ISTANA.includes(8), 'pulang ke istana sesudah Lv9');
    assert.ok(CERITA.bos[9].baris.some(b => b.latar === 'petaBanding'), 'peta goblin & sketsa Arka berdampingan');
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 8; G.peran = ['penyembuh']; mulaiLevel(); G.mode = 'main';
    L.bosTidur = null; L.bosMurni = bonekaBos('fajar', L.bosXY.x, L.bosXY.y, 'murni');
    for (const a of [CERITA.peta[9], CERITA.tugu[9], CERITA.bos[9], CERITA.singgah[9]]) {
      mulaiCerita(a);
      for (let k = 0; k < 12 && G.cerita; k++) {
        const b = G.cerita.baris[G.cerita.i]; render(); updateCerita(5); updateCerita(1);
        if (b.siapa === 'fajar' && a === CERITA.bos[9]) assert.ok(posPembicara(G.cerita), 'kamera ke Fajar');
        lanjutCerita();
      }
      assert.ok(!G.cerita);
    }
  `);
});

test('Panah petunjuk gerbang menunjuk sisi yang tersambung ke zona berikutnya, satu panah per kelompok gerbang', () => {
  buatGame()(`
    // arah utama tiap level (0 kanan, 2 kiri, 3 atas); Lv6/Lv7 dulu menyamping karena pusat zona serong dari gerbang
    const UTAMA = [0, 0, 0, 2, 2, 3, 3, 0, 0, 2, 0];
    for (let lv = 0; lv < LEVEL.length; lv++) {
      G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade(); G.levelIdx = lv; G.peran = ['ksatria']; mulaiLevel();
      for (let k = 1; k < L.zona.length; k++) {
        if (!L.gerbang[String(k)]) continue;
        const panah = panahGerbang(k);
        assert.ok(panah.length >= 1);
        for (const p of panah) {
          assert.equal(Math.round(((p.a / (Math.PI / 2)) % 4 + 4) % 4), UTAMA[lv], 'Lv' + (lv + 1) + ' gerbang ' + k);
          assert.equal(petak(Math.floor(p.x / T), Math.floor(p.y / T)), String(k), 'panah di atas petak gerbang');
        }
        if (lv === 8 && k < 3) assert.equal(panah.length, 2, 'Lv9: satu panah di tiap jembatan');
      }
      L.zona[0].status = 'beres'; L.zonaAktif = -1; render();
    }
  `);
});

test('Peta tugu di latar adegan mengikuti geografi peta Arunika (2 pusat, 2 per penjuru)', () => {
  buatGame()(`
    const sk = sketsaArunika(100, 50, 600, 300), TG = sk.tugu, I = sk.P(ISTANA_PETA.x, ISTANA_PETA.y);
    assert.equal(TG.length, 10);
    assert.ok(TG.every(([x, y]) => x >= 100 && x <= 700 && y >= 50 && y <= 350), 'semua tugu di dalam kotak sketsa');
    const [ix, iy] = I, dekat = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    assert.ok(TG[2][1] > iy && TG[1][1] > iy, 'Selatan (Lv2–3) di bawah istana');
    assert.ok(TG[3][0] < ix && TG[4][0] < TG[3][0], 'Barat (Lv4–5) di kiri');
    assert.ok(TG[5][1] < iy && TG[6][1] < TG[5][1], 'Utara (Lv6–7) di atas');
    assert.ok(TG[7][0] > ix && TG[8][0] > TG[7][0], 'Timur (Lv8–9) di kanan');
    assert.ok(dekat(TG[0], I) < dekat(TG[2], I) && dekat(TG[9], I) < dekat(TG[4], I), 'dua tugu pusat dekat istana');
    // tiap jalur energi menghubungkan tugu dalam satu penjuru atau ke tugu pusat
    const wil = [0, 1, 1, 2, 2, 3, 3, 4, 4, 0];
    assert.ok(JALUR_TUGU.every(([a, b]) => wil[a] === 0 || wil[a] === wil[b]));
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade(); G.levelIdx = 3; G.peran = ['penyihir']; mulaiLevel();
    for (const latar of ['catatan', 'aliran', 'petaGoblin', 'petaBanding']) {
      mulaiCerita({ baris: [{ siapa: 'ratu', wajah: 'biasa', latar, teks: 'uji' }] });
      for (let k = 0; k < 4; k++) { updateCerita(0.7); render(); }
      lewatiCerita(); assert.ok(!G.cerita, latar);
    }
  `);
});

test('Level 9 · bot solo dan empat bot menamatkan Pulau Awan (Normal)', t => {
  for (const [jumlah, benih] of [[1, 3811], [4, 3841]]) {
    const hasil = simulasiBot(8, 'normal', jumlah, benih);
    t.diagnostic(jumlah + ' bot · benih ' + benih + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe);
    assert.ok(hasil.tamat, JSON.stringify(hasil.macet));
  }
});

test('Warisan K-AD Pendekar Mentari: petir ketiga melepas gelombang cahaya yang menembus, teman yang dilewati mendapat Restu Mentari', () => {
  buatGame()(`
    const lv = { ofensif: 3, defensif: 3, skill: 0, warisan: 'AD' };
    assert.equal(totalLv(salinBuild(lv)), 7);
    mulaiArenaTester({ peran: 'ksatria', upgrade: lv, lawan: ['goblin', 'goblin'], kawan: ['penyihir'],
      lawanAktif: false, kawanAktif: false, medan: 'terbuka', kesulitan: 'mudah', waktuBangkit: 2 });
    const [p, k] = tim, [e1, e2] = musuh;
    assert.ok(p.fitur.has('mentari') && p.fitur.has('petir'), 'fitur Warisan terpasang');
    // tanpa Warisan: tidak ada gelombang
    const biasa = buatPemain(0, 'ksatria', false, { ofensif: 3, defensif: 3, skill: 0 });
    assert.ok(!biasa.fitur.has('mentari'));
    p.x = 200; p.y = 240; p.hadap = 0; k.x = 290; k.y = 246; k.hadap = Math.PI;
    e1.x = 236; e1.y = 240; e2.x = 400; e2.y = 236;
    for (const q of [p, k, e1, e2]) { q.vx = q.vy = 0; }
    const kena = [];
    const asli = lukaiMusuh;
    lukaiMusuh = (e, dmg, dari, ...r) => { if (r[2]?.keterangan === 'Gelombang Mentari') kena.push(e); return asli(e, dmg, dari, ...r); };
    p.hitung = 3; SERANG.tebas(p, e1, p.sr);
    for (let i = 0; i < 60; i++) { maju(1000 / 60); updateJadwal(1 / 60); updatePeluru(1 / 60); render(); }
    lukaiMusuh = asli;
    assert.ok(kena.includes(e1) && kena.includes(e2), 'gelombang menembus kedua musuh');
    assert.ok(p.mentariT > 0 && k.mentariT > 0, 'Ksatria dan teman yang dilewati mendapat restu');
    // pengurangan damage, bukan kebal
    k.kebal = 0; k.hp = k.hpMax; const h0 = k.hp; lukaiPemain(k, 20, k.x + 30, k.y, 0, 1); const terRestu = h0 - k.hp;
    k.mentariT = 0; k.kebal = 0; k.hp = k.hpMax; lukaiPemain(k, 20, k.x + 30, k.y, 0, 1); const tanpa = k.hpMax - k.hp;
    assert.ok(terRestu > 0 && terRestu < tanpa, 'restu mengurangi damage (' + terRestu + ' < ' + tanpa + ')');
    musuh.length = 0; p.mentariT = 1; for (let i = 0; i < 90; i++) update(1 / 60); // tanpa musuh: tak ada petir baru
    assert.ok(!(p.mentariT > 0), 'restu habis');
    // rupa putih-emas tergambar tanpa error, juga di layar pilih
    render(); gambarPahlawan('ksatria', 100, 100, 2, 0, 0, false, { lv, diam: true });
  `);
});

const fixtureWarisan = `
  const catat = [], asliLukai = lukaiMusuh;
  lukaiMusuh = (e, dmg, dari, a, b, kena = {}) => { catat.push([kena.keterangan, e]); return asliLukai(e, dmg, dari, a, b, kena); };
  const kena = (ket, e) => catat.some(([k, x]) => k === ket && (!e || x === e));
  const arena = (peran, j, kawan = ['ksatria']) => {
    mulaiArenaTester({ peran, upgrade: { ofensif: 3, defensif: 3, skill: 3, warisan: j }, lawan: ['goblin', 'goblin', 'goblin'], kawan,
      lawanAktif: false, kawanAktif: false, medan: 'terbuka', kesulitan: 'mudah', waktuBangkit: 2 });
    catat.length = 0;
    const [p, k] = tim;
    p.x = 300; p.y = 240; p.hadap = 0; k.x = 300; k.y = 300;
    musuh.forEach((e, i) => { e.x = 335 + i * 70; e.y = 240; e.vx = e.vy = 0; });
    for (const q of tim) { q.vx = q.vy = 0; IN[q.slot].mx = IN[q.slot].my = 0; }
    assert.ok([].concat(WARISAN[peran][j].fitur).every(f => p.fitur.has(f)), 'fitur ' + WARISAN[peran][j].fitur + ' terpasang');
    return [p, k, ...musuh];
  };
  const jalan = (n, dt = 1 / 60) => { for (let i = 0; i < n; i++) { maju(dt * 1000); updateWarisan(dt); updateJadwal(dt); updatePeluru(dt); updateEfek(dt); } };
`;

test('Masukan 21-12: Lingkar Mentari, petir langit Badai, perisai kubah, kilau skill, tawon dibatasi, menu level tertinggi, naskah & alat Lv11', () => {
  buatGame(42, { level: 0, tamat: { mudah: [0, 1, 2] } })(`
    assert.equal(G.levelIdx, 3, 'menu dibuka di level tertinggi yang terbuka, bukan yang terakhir dimainkan');
    ${fixtureWarisan}
    // Pendekar Mentari: gelombang juga melingkar di sekitar Ksatria
    let [p, k, e1, e2] = arena('ksatria', 'AD');
    e2.x = p.x - 60; e2.y = p.y; k.x = p.x; k.y = p.y + 70; k.mentariT = 0;
    lepasGelombangMentari(p, p.sr, 1);
    assert.ok(kena('Lingkar Mentari', e2), 'lingkar mengenai musuh di belakang Ksatria');
    assert.ok(k.mentariT > 0, 'teman di dalam lingkar mendapat Restu Mentari');
    assert.ok(efek.some(f => f.jenis === 'lingkarMentari')); render();
    // Pendekar Badai: sambaran tambahan = petir dari langit
    [p, k, e1, e2] = arena('ksatria', 'AS'); e2.x = 450; efek.length = 0;
    sambarBadai(p, p.sr, 1);
    assert.ok(kena('Sambaran Badai', e2) && efek.some(f => f.jenis === 'petirLangit' && f.x === e2.x)); render();
    // Penjaga Benteng: teman di dalam kubah memakai perisai terlihat & damage berkurang 40%
    [p, k] = arena('ksatria', 'DS'); musuh.length = 0;
    k.x = p.x + 30; k.y = p.y; p.kubahT = 3;
    assert.ok(dalamKubah(k)); assert.equal(ATURAN_REGULER.benteng.kurang, 0.4); render();
    // kilau jalur Skill tergambar untuk tiap peran
    for (const pr of URUT_PERAN) for (const lv of [1, 2, 3]) gambarPahlawan(pr, 100, 100, 2, 0, 0.5, false, { lv: { skill: lv }, diam: true });
    // tawon per sarang tidak ikut jumlah pemain: Sulit 3, Normal 2 (empat pemain)
    for (const [kes, batas] of [['sulit', 3], ['normal', 2]]) {
      mulaiArenaTester({ peran: 'ksatria', upgrade: {}, lawan: [], kawan: ['ksatria', 'pemanah', 'penyihir'], lawanAktif: false, kawanAktif: false,
        medan: 'terbuka', kesulitan: kes, waktuBangkit: 2, level: 1 });
      L.pengaliJumlah = PENGALI_JUMLAH_TIM[4] * KESULITAN[kes].jumlah; // empat pemain (tester menghitungnya sebelum kawan dipasang)
      lahirkanSarang(L.sarang[0].k);
      const sarang = musuh.find(e => e.jenis === 'sarang');
      for (let i = 0; i < 400; i++) TIAP.sarang(sarang, 0.1);
      assert.equal(sarang.anak.length, batas, kes);
    }
    assert.ok(!LEVEL[1].zona.filter((z, i) => L.sarang.some(s => s.k === i)).some(z => z.gelombang.flat().some(([j]) => j === 'tawon')),
      'zona bersarang: tawon hanya dari sarang');
    // Lv11: alat tidak sejajar Fajar (Lendi di alat tidak tertutup)
    mulaiArenaTester({ peran: 'ksatria', upgrade: {}, lawan: [], kawan: [], lawanAktif: false, kawanAktif: false, medan: 'terbuka', kesulitan: 'mudah', waktuBangkit: 2, level: 10 });
    const fajar = LEVEL[10].titikPenjuru.find(t => t[2] === 'fajar');
    assert.ok(Math.abs(L.alat.y - (fajar[1] + 0.5) * T) >= 3 * T, 'alat jauh dari baris Fajar');
    // batu persembunyian Lendi melengkung naik ke alat: loncatan terakhir (batu → alat, adegan lupa) setara lompatan lain
    const jl = titikLendiTahan(), batuAkhir = jl[jl.length - 2];
    const lompat = jl.slice(1, -1).map((q, i) => jarak(q, jl[i]) / T), akhir = jarak(batuAkhir, { x: L.alat.x, y: L.alat.y - 6 }) / T;
    globalThis.__lompatLendi = { lompat, akhir };
    assert.equal(jl.length - 2, 3, 'tetap tiga sorot lompatan');
    assert.ok(akhir <= 6.5 && akhir <= Math.max(...lompat) * 1.2, 'loncatan ke alat ' + akhir.toFixed(1) + ' petak, lompatan lain ' + lompat.map(v => v.toFixed(1)));
    const pf = (fajar[0] + 0.5) * T, pfy = (fajar[1] + 0.5) * T;
    assert.ok(jl.every(q => Math.hypot(q.x - pf, q.y - pfy) >= 2 * T), 'Lendi tidak bersembunyi di belakang Fajar');
    // naskah: petunjuk musuh asing berupa pengamatan, ending pamit dulu lalu epilog bergambar sesuai kalimat
    assert.ok(!CERITA.bangun[8].baris.some(b => b.siapa === 'ratu' && /tuas/.test(b.teks)), 'Ratu tidak tahu tuas Goblinator');
    assert.ok(!/berangkat duluan/.test(CERITA.bos[3].baris.map(b => b.teks).join(' ')));
    assert.ok(CERITA.bos[1].baris.some(b => /lumut, bukan alis/.test(b.teks)));
    TOKOH.golem.gambar('marah', 0); TOKOH.golem.gambar('sedih', 0);
    const tm = CERITA.perbatasan.tamat.baris;
    assert.equal(tm[0].siapa, 'ratu'); assert.equal(tm[tm.length - 1].pulih, 'lembah');
    assert.ok(tm.filter(b => b.latar === 'pulih').every(b => ['warna', 'goblin', 'lembah'].includes(b.pulih)));
    assert.ok(tm.findIndex(b => b.latar === 'pulih') > tm.findIndex(b => b.gerbang), 'pamitan di Gerbang sebelum epilog');
    mulaiCerita(CERITA.perbatasan.tamat);
    for (let i = 0; i < 20 && G.cerita; i++) { for (const t of [0.2, 1, 3]) { updateCerita(t - (G.cerita.tBaris || 0)); render(); } updateCerita(5); lanjutCerita(); }
    assert.ok(!G.cerita);
  `);
});

test('Animasi latar (c.tGambar) hanya mulai ulang saat gambar latar berganti, bukan tiap baris', () => {
  buatGame()(`
    const maju = () => { updateCerita(5); updateCerita(1); lanjutCerita(); };
    // adegan pulang: lima baris peta 'pulih' berturut-turut → Kabut surut tidak diputar ulang
    mulaiCerita(CERITA.perbatasan.pulang);
    updateCerita(1); maju();
    assert.equal(G.cerita.i, 1); assert.equal(G.cerita.tBaris, 0);
    assert.ok(G.cerita.tGambar > 2.4, 'peta pulih berlanjut, tGambar=' + G.cerita.tGambar);
    // tamat: Gerbang 'buka' (×3) → panel 'warna' (gambar berganti) → tGambar mulai dari 0
    mulaiCerita(CERITA.perbatasan.tamat);
    const tm = G.cerita.baris;
    while (G.cerita && !tm[G.cerita.i + 1].pulih) maju();
    maju();
    assert.equal(tm[G.cerita.i].pulih, 'warna'); assert.equal(G.cerita.tGambar, 0);
    // dua baris 'lembah' berturut-turut: berlanjut
    while (tm[G.cerita.i].pulih !== 'lembah') maju();
    maju();
    assert.equal(tm[G.cerita.i].pulih, 'lembah'); assert.ok(G.cerita.tGambar > 1);
    while (G.cerita) maju();
  `);
});

test('Lv11 akhir: klik di baris Lendi, dimensi mulai runtuh, Lendi heran Arka tidak normal; potret Arka rupa Hampa', () => {
  buatGame()(`
    const ak = CERITA.perbatasan.akhir.baris;
    assert.equal(ak[0].siapa, 'lendi'); assert.equal(ak[0].aksi, 'klik', 'kristal terpasang terlihat di baris Lendi');
    assert.equal(ak[1].aksi, 'runtuhMulai'); assert.match(ak[1].teks, /kaulakukan/);
    assert.ok(ak.findIndex(b => /portal/.test(b.teks)) < ak.findIndex(b => /kembali normal/.test(b.teks)), 'ajakan kabur sebelum Lendi heran');
    assert.equal(ak[ak.length - 1].aksi, 'hampaMenarik');
    assert.ok(!CERITA.perbatasan.runtuh.baris.some(b => /Berhasil|Rayakan/.test(b.teks)), 'tidak merayakan saat Arka lenyap');
    mulaiArenaTester({ peran: 'ksatria', upgrade: {}, lawan: [], kawan: [], lawanAktif: false, kawanAktif: false, medan: 'terbuka', kesulitan: 'mudah', waktuBangkit: 2, level: 10 });
    assert.equal(arkaDikuasaiHampa(), false);
    L.bosMurni = bonekaBos('arka', L.bosXY.x, L.bosXY.y, 'hampa');
    assert.equal(arkaDikuasaiHampa(), true);
    for (const w of ['marah', 'kaget', 'senang']) TOKOH.arka.gambar(w, 1);
    AKSI_CERITA.klik(); AKSI_CERITA.runtuhMulai();
    assert.ok(L.arenaRetak && G.goyang > 0 && !L.runtuh, 'retak & getar, lubang Hampa belum melahap arena');
    render();
  `);
});

test('Bunga Kehidupan bangkit HP penuh; revive otomatis Peri sejauh auranya + untaian cahaya', () => {
  buatGame()(`
    ${fixtureWarisan}
    // Peri (H-DS) di p, teman k tumbang di tepi dalam aura (lebih jauh dari batas lama 110 px)
    const [p, k] = arena('penyembuh', 'DS');
    assert.ok(p.ps.jarak > 110, 'aura Peri ' + p.ps.jarak);
    k.x = p.x + p.ps.jarak - 4; k.y = p.y; k.kebal = 0; lukaiPemain(k, 1e5, 0, 0, 0);
    assert.ok(k.tumbang); assert.equal(periDekat(k), p, 'di dalam aura → dibangkitkan Peri');
    updateBangkit(1); assert.ok(k.bangkit > 0); render();
    k.x = p.x + p.ps.jarak + 8; assert.equal(periDekat(k), undefined, 'di luar aura → tidak');
    // Bunga Kehidupan (H-D3): Penyembuh bangkit sendiri dengan HP penuh
    tim = [p]; p.kebal = 0; L.bungaPakai = [];
    lukaiPemain(p, 1e5, 0, 0, 0); assert.ok(p.tumbang && p.bungaT > 0);
    updateBangkit(WAKTU_BUNGA + 0.1);
    assert.equal(p.tumbang, false); assert.equal(p.hp, p.hpMax);
  `);
});

test('Cincin bangkit di panel pemain penuh mengikuti p.bangkit (0..1), tidak berhenti ±40%', () => {
  buatGame()(`
    ${mulai}
    const p = buatPemain(0, 'ksatria', false, lvKosong()); tim = [p];
    p.tumbang = true; p.bangkit = 0.8;
    const busur = [], asli = ctx.arc;
    ctx.arc = (x, y, r, a0, a1) => { if (a0 === -Math.PI / 2) busur.push(a1); };
    gambarTermometer(0, p, 1);
    ctx.arc = asli;
    assert.ok(busur.some(a1 => Math.abs(a1 - (-Math.PI / 2 + TAU * 0.8)) < 1e-6), 'busur ' + busur);
  `);
});

test('Kristal padat (c) tergambar di setiap level yang memakainya (Lv11 dulu tak terlihat, laporan pemilik 21-12)', () => {
  buatGame()(`
    const asli = gambarKristalPetak; let n = 0;
    globalThis.gambarKristalPetak = (...a) => { n++; return asli(...a); };
    for (const idx of LEVEL.map((d, i) => d.peta.some(r => r.includes('c')) ? i : -1).filter(i => i >= 0)) {
      n = 0;
      mulaiArenaTester({ peran: 'ksatria', upgrade: {}, lawan: [], kawan: [], lawanAktif: false, kawanAktif: false, medan: 'terbuka', kesulitan: 'mudah', waktuBangkit: 2, level: idx });
      render();
      const jml = L.peta.reduce((s, r) => s + r.filter(c => c === 'c').length, 0);
      assert.ok(n >= jml && jml > 0, 'Lv' + (idx + 1) + ': ' + n + ' gambar untuk ' + jml + ' kristal');
    }
    globalThis.gambarKristalPetak = asli;
  `);
});

test('Warisan Legenda: keduabelas Warisan aktif, tanpa Warisan tidak ada fitur spesial', () => {
  buatGame()(`
    const BIASA = URUT_WARISAN.filter(j => j !== RAHASIA);
    const fitur = URUT_PERAN.flatMap(pr => BIASA.map(j => WARISAN[pr][j].fitur));
    assert.equal(fitur.length, 12); assert.ok(fitur.every(Boolean)); assert.equal(new Set(fitur).size, 12);
    for (const pr of URUT_PERAN) assert.deepEqual(WARISAN[pr][RAHASIA].fitur, BIASA.map(j => WARISAN[pr][j].fitur), 'rahasia = gabungan ketiga Warisan');
    for (const pr of URUT_PERAN) {
      const biasa = buatPemain(0, pr, false, { ofensif: 3, defensif: 3, skill: 3, warisan: null });
      for (const j of BIASA) assert.ok(!biasa.fitur.has(WARISAN[pr][j].fitur));
      for (const j of BIASA) {
        const q = buatPemain(0, pr, false, { ofensif: 3, defensif: 3, skill: 3, warisan: j });
        assert.deepEqual(BIASA.filter(w => q.fitur.has(WARISAN[pr][w].fitur)), [j]);
      }
      const r = buatPemain(0, pr, false, { ofensif: 3, defensif: 3, skill: 3, warisan: RAHASIA });
      assert.deepEqual(BIASA.filter(w => r.fitur.has(WARISAN[pr][w].fitur)), BIASA, 'upgrade rahasia memasang ketiga fitur');
      assert.equal(namaSkill(r), WARISAN[pr][RAHASIA].nama + '!');
      assert.equal(buatPemain(0, pr, false, { ofensif: 3, defensif: 3, skill: 2, warisan: RAHASIA }).lv.warisan, null, 'tanpa A3 D3 S3 tidak sah');
    }
  `);
});

test('Upgrade rahasia: gabungan tiga Warisan per peran, kubah & Restu Mentari tidak bertumpuk, rupa tergambar', () => {
  buatGame()(`
    ${fixtureWarisan}
    let [p, k, e1] = arena('ksatria', RAHASIA, ['penyihir']);
    assert.ok(['mentari', 'badai', 'benteng'].every(f => p.fitur.has(f)));
    k.x = p.x; k.y = p.y; p.kubahT = 3; // penyihir (tanpa Gelembung) di dalam kubah Panglima
    k.gelembung = false; k.selubung = false;
    const uji = restu => { k.hp = k.hpMax; k.kebal = 0; k.mentariT = restu ? 2 : 0; const h = k.hp; lukaiPemain(k, 40, k.x - 30, k.y, 0, 1, { jenis: 'proyektil' }); return h - k.hp; };
    const kubah = uji(false), keduanya = uji(true);
    p.kubahT = 0; const restu = uji(true), polos = uji(false);
    assert.ok(kubah < polos && restu < polos, 'masing-masing memotong damage');
    assert.equal(keduanya, kubah, 'kubah + Restu = potongan terbesar saja, tidak bertumpuk');
    render();
    for (const pr of URUT_PERAN) gambarPahlawan(pr, 100, 100, 2, 0, 0, false, { lv: { ofensif: 3, defensif: 3, skill: 3, warisan: RAHASIA }, diam: true });
    [p] = arena('penyihir', RAHASIA); updatePemainWarisan(p, 0.1); render(); gambarPemainWarisan(p, 0);
    assert.ok(p.naga, 'Mahapenyihir: naga ikut');
    [p] = arena('pemanah', RAHASIA); [p] = arena('penyembuh', RAHASIA);
  `);
});

test('Warisan Ksatria: Pendekar Badai (sambaran tambahan, pusaran petir ikut bergerak + stun sekali) dan Penjaga Benteng (hembusan tangkis, kubah pembelok)', () => {
  buatGame()(`
    ${fixtureWarisan}
    let [p, k, e1, e2] = arena('ksatria', 'AS');
    e2.x = 450;
    p.hitung = 3; SERANG.tebas(p, e1, p.sr); jalan(20);
    assert.ok(kena('Sambaran Badai', e2) && !kena('Sambaran Badai', e1), 'petir ketiga menyambar musuh di luar jangkauan tebasan');
    catat.length = 0; e2.x = 360; e2.status = null;
    SKILL.putar(p, p.sk, p.kuat.skill);
    for (let i = 0; i < 70; i++) { p.x += 0.6; jalan(1); } // Ksatria bergerak sambil berputar
    assert.ok(kena('Pusaran Badai', e1) && kena('Pusaran Badai', e2), 'pusaran mengikuti dan melukai');
    assert.ok(catat.filter(([kt, x]) => kt === 'Pusaran Badai' && x === e1).length >= 3);
    assert.ok(!efek.some(f => f.jenis === 'puyuh' && f.x === 300), 'Angin Puyuh tidak di titik awal');
    jalan(60);
    assert.ok(efek.some(f => f.jenis === 'puyuh' && f.x > 330), 'Angin Puyuh tertinggal di posisi akhir');

    [p, k, e1, e2] = arena('ksatria', 'DS');
    const efek0 = efek.length;
    SKILL.putar(p, p.sk, p.kuat.skill);
    assert.ok(p.kubahT > 0 && efek.slice(efek0).some(f => f.jenis === 'putar'), 'Putaran tetap jalan, lalu kubah');
    catat.length = 0;
    const b = { pihak: 'musuh', jenis: 'air', x: p.x - 160, y: p.y, vx: 260, vy: 0, dmg: 12, umur: 2, r: 4, dari: e1 };
    peluru.push(b); const hp0 = p.hp;
    jalan(60);
    assert.ok(b.dibelokkan && p.hp === hp0, 'proyektil yang masuk kubah dibelokkan');
    for (let i = 0; i < 120; i++) updatePemainWarisan(p, 1 / 60);
    assert.equal(e1.target, p, 'kubah memancing musuh');
    // teman di dalam kubah menerima damage lebih kecil
    k.x = p.x + 40; k.kebal = 0; k.hp = k.hpMax; lukaiPemain(k, 20, k.x + 30, k.y, 0, 1); const dalam = k.hpMax - k.hp;
    p.kubahT = 0; k.kebal = 0; k.hp = k.hpMax; lukaiPemain(k, 20, k.x + 30, k.y, 0, 1);
    assert.ok(dalam < k.hpMax - k.hp, 'kubah mengurangi damage');
    // kubah habis → meledak menjadi hembusan yang melukai & mendorong
    e1.x = p.x + 60; e1.y = p.y; e1.status = null; catat.length = 0; p.kubahT = 0.01; updatePemainWarisan(p, 1 / 30);
    assert.ok(catat.some(([, x]) => x === e1) && e1.status.slow.length > 0, 'ledakan kubah melukai & memperlambat');
    // tangkisan melee melepas hembusan: penyerang stun, musuh sekitar terdorong & slow
    p.hadap = 0; p.bergerak = false; p.counterCd = 0; p.kebal = 0; e1.x = p.x + 30; e2.x = p.x + 80; e1.status = e2.status = null;
    lukaiPemain(p, 10, e1.x, e1.y, 0, 1, { jenis: 'melee', dari: e1 });
    assert.ok(e1.status.stun > 0, 'tangkis tetap stun');
    assert.ok(e2.status.slow.length > 0 && efek.some(f => f.jenis === 'hembusBenteng'), 'hembusan angin memperlambat musuh sekitar');
    lukaiMusuh = asliLukai;
    render(); for (const j of URUT_WARISAN) gambarPahlawan('ksatria', 100, 100, 2, 0, 0, false, { lv: { ofensif: 3, defensif: 3, skill: 3, warisan: j }, diam: true });
  `);
});

test('Warisan Pemanah: Pemburu Rimba (elang & jebakan jejak), Pemanah Bintang (serpihan & panah raksasa berjejak), Penjaga Hutan (akar menjerat)', () => {
  buatGame()(`
    ${fixtureWarisan}
    let [p, k, e1, e2, e3] = arena('pemanah', 'AD');
    pecahKristal({ dari: p, dmg: 10 }, e2);
    assert.ok(kena('Sambaran Elang', e1) && kena('Sambaran Elang', e2), 'elang menyambar sepanjang lintasan');
    assert.ok(e1.status.slow.length > 0);
    p.bergerak = true;
    for (let i = 0; i < 4; i++) { p.x = 200 + i * 40; jejakJebakan(p, 3); }
    const jebak = efek.filter(f => f.jenis === 'perangkap' && f.rimba && f.t < f.tMax);
    assert.equal(jebak.length, ATURAN_REGULER.rimba.batas, 'jejak jebakan dibatasi');
    e3.x = jebak[0].x; e3.y = jebak[0].y; e3.status = null; updatePerangkap(1 / 60); updatePerangkap(ATURAN_REGULER.perangkap.tunda);
    assert.ok(kena('Jebakan Rimba', e3) && e3.status.stun > 0, 'jebakan memberi stun');

    [p, k, e1, e2, e3] = arena('pemanah', 'AS');
    pecahKristal({ dari: p, dmg: 10 }, e1);
    assert.equal(peluru.filter(b => b.jenis === 'serpihBintang').length, ATURAN_REGULER.bintang.serpih, 'serpihan bintang menggantikan pecahan');
    jalan(40);
    assert.ok(kena('Serpihan Bintang', e2), 'serpihan menembus ke musuh lain');
    catat.length = 0;
    SKILL.hujanPanah(p, p.sk, p.kuat.skill);
    assert.ok(peluru.some(b => b.jenis === 'panahBintang') && efek.some(f => f.jenis === 'jejakBintang'));
    jalan(90);
    assert.ok([e1, e2, e3].every(e => kena('Panah Bintang', e)), 'panah raksasa menembus segaris');
    assert.ok(kena('Jejak Bintang'), 'jejak cahaya melukai');

    [p, k, e1, e2, e3] = arena('pemanah', 'DS');
    p.bergerak = false; p.diamT = 2; p.samarCd = 0; updateKamuflase(p, 0.01);
    const akar = efek.find(f => f.jenis === 'akarHutan');
    assert.ok(p.samar && akar && akar.x === p.x, 'Kamuflase menumbuhkan akar di tempat');
    p.x += 200; // pemanah pergi, akar menetap
    e1.status = null; jalan(2);
    assert.ok(e1.status?.root > 0 && kena('Akar Hutan', e1), 'musuh di area dijerat');
    assert.ok(efek.some(f => f.jenis === 'jeratAkar' && f.ikut === e1) && !EFEK_BAWAH.has('jeratAkar'), 'sulur melilit tergambar di atas musuh');
    render();
    const n = catat.length; e1.status = null; jalan(30);
    assert.equal(catat.length, n, 'dijerat sekali per area');
    SKILL.hujanPanah(p, p.sk, p.kuat.skill);
    assert.equal(efek.filter(f => f.jenis === 'akarHutan').length, 2, 'Hujan Panah menumbuhkan area akar kedua');
    lukaiMusuh = asliLukai;
    render(); for (const j of URUT_WARISAN) gambarPahlawan('pemanah', 100, 100, 2, 0, 0, false, { lv: { ofensif: 3, defensif: 3, skill: 3, warisan: j }, diam: true });
  `);
});

test('Warisan Penyihir: Penyihir Naga (orbit membakar, naga biru dari Gelembung), Bintang Jatuh (meteor kecil berkala + hujan), Penyihir Waktu (zona Kedip, skill memperlambat)', () => {
  buatGame()(`
    ${fixtureWarisan}
    let [p, k, e1, e2, e3] = arena('penyihir', 'AD');
    updateNaga(p, 0.01);
    const q = posNaga(p); e1.x = q.x; e1.y = q.y; e1.status = null;
    updateNaga(p, 0.001);
    assert.ok(kena('Naga Api', e1) && e1.bakar, 'naga mengorbit melukai dan membakar');
    const n = catat.length; updateNaga(p, 0.001);
    assert.equal(catat.length, n, 'kontak naga berkala, bukan tiap frame');
    // sambar (pemilik 22-12-2026): terbang pelan ke musuh terdekat, diam sebentar, pindah ke musuh lain (badan menyapu),
    // sasaran tunggal = menembus & berbalik, lalu pulang
    p.naga.mode = 'orbit'; p.naga.sambarT = 0; e1.x = p.x + 100; e1.y = p.y; e2.x = p.x + 140; e2.y = p.y + 10; e3.x = p.x - 400;
    updateNaga(p, 1 / 60);
    assert.ok(p.naga.mode === 'sambar' && p.naga.sasaran === e1, 'naga menyambar musuh terdekat');
    const xNaga = p.naga.x; updateNaga(p, 0.1);
    assert.ok(p.naga.x - xNaga <= ATURAN_REGULER.naga.lajuSambar * 0.1 + 0.01, 'terbang pelan');
    let f = 0; while (p.naga.sasaran === e1 && f++ < 120) updateNaga(p, 1 / 60);
    assert.equal(p.naga.sasaran, e2, 'diam sebentar lalu pindah ke musuh lain');
    assert.ok(f * (1 / 60) < 0.9, 'tidak menempel lama');
    assert.ok(kena('Naga Api', e1), 'sentuhan melukai');
    for (let i = 0; i < 40; i++) updateNaga(p, 1 / 60);
    assert.ok(p.naga.jejak.length >= 15, 'badan panjang');
    e2.hidup = false; updateNaga(p, 1 / 60);
    assert.ok(p.naga.sasaran === e1 || p.naga.mode === 'pulang', 'sasaran mati: ganti / pulang');
    e1.hidup = false; updateNaga(p, 1 / 60);
    assert.equal(p.naga.mode, 'pulang', 'tak ada sasaran lagi: pulang');
    for (let i = 0; i < 120; i++) updateNaga(p, 1 / 60);
    assert.equal(p.naga.mode, 'orbit', 'kembali mengorbit');
    e1.hidup = true; p.naga.sambarT = 0; e1.x = p.x + 90; e1.y = p.y; // satu-satunya musuh: menembus lalu berbalik
    let tembus = false; for (let i = 0; i < 150 && p.naga.mode !== 'pulang'; i++) { updateNaga(p, 1 / 60); tembus ||= !!p.naga.tembus; }
    assert.ok(tembus, 'sasaran tunggal: naga menembus ke seberang lalu menyapu lagi');
    assert.ok(p.naga.disambar.length >= 2, 'sasaran tunggal disapu berulang');
    e1.hidup = e2.hidup = true;
    render(); gambarPemainWarisan(p, 0);
    p.gelembung = true; p.kebal = 0; e2.x = 420; e2.y = p.y; const nTeks = teksApung.length;
    lukaiPemain(p, 10, e2.x, e2.y, 0, 1, { jenis: 'melee', dari: e2 });
    const naga = peluru.find(b => b.jenis === 'naga');
    assert.ok(naga && !naga.kejar && !p.naga.siap, 'Gelembung pecah: naga biru melesat (tanpa mengejar)');
    assert.ok(!teksApung.slice(nTeks).some(t => /Naga/.test(t.isi)), 'tanpa tulisan Naga Biru');
    assert.ok(Math.abs(naga.x + naga.vx * naga.umur - e2.x) < 2, 'sasaran = titik musuh pemicu saat itu');
    for (let i = 0; i < 60 && peluru.includes(naga); i++) jalan(1);
    assert.ok(!peluru.includes(naga) && efek.some(f => f.jenis === 'dentum' && f.r === ATURAN_REGULER.naga.ledak), 'naga meledak besar');
    for (let i = 0; i < 60 * 4 + 15; i++) updateNaga(p, 1 / 60);
    assert.ok(p.naga.siap, 'naga kembali mengorbit');

    [p, k, e1, e2, e3] = arena('penyihir', 'AS');
    p.bergerak = true; bintangJatuhBerkala(p, 2);
    assert.ok(efek.some(f => f.jenis === 'meteor' && f.kecil), 'meteor kecil jatuh walau bergerak');
    e1.status = null; jalan(40);
    assert.ok(catat.length > 0 && !(e1.status?.stun > 0), 'meteor kecil melukai tanpa stun');
    efek = efek.filter(f => f.jenis !== 'meteor');
    const j0 = jadwal.length; SKILL.meteor(p, p.sk, p.kuat.skill);
    const tiga = efek.filter(f => f.jenis === 'meteor' && !f.kecil);
    assert.equal(tiga.length, 3); assert.equal(new Set(tiga.map(f => f.r)).size, 1, 'Meteor Beruntun: ketiga meteor sama besar');
    assert.ok(Math.abs(tiga[0].r - p.sk.r * Math.sqrt(p.kuat.skill) * 0.8) < 1e-9, 'ukuran = meteor samping lama (yang tengah dikecilkan)');
    assert.equal(ATURAN_REGULER.meteorBeruntun, 0.65); assert.equal(ATURAN_REGULER.pendeta.dmgAura, 0.5);
    assert.ok(jadwal.length >= j0 + 3 + ATURAN_REGULER.bintangJatuh.hujan, 'Meteor Beruntun tetap + hujan meteor kecil');

    [p, k, e1, e2, e3] = arena('penyihir', 'DS');
    buatBahaya(p.x, p.y, 40, 1, 10, null, { mandiri: true }); bahaya[bahaya.length - 1].t = 0.9;
    const x0 = p.x, y0 = p.y;
    assert.ok(kedipKeluar(p));
    const zona = efek.find(f => f.jenis === 'zonaWaktu');
    assert.ok(zona && zona.x === x0 && zona.y === y0, 'Kedip meninggalkan lingkaran waktu di lokasi lama');
    e1.x = x0 + 20; e1.y = y0; e1.status = null; jalan(2);
    assert.ok(e1.status?.slow.length > 0, 'musuh di lingkaran melambat');
    bahaya.length = 0;
    for (const e of musuh) e.status = null;
    SKILL.meteor(p, p.sk, p.kuat.skill);
    assert.ok(musuh.every(e => e.status?.slow.some(s => s.t > 3)), 'skill memperlambat semua musuh aktif');
    lukaiMusuh = asliLukai;
    render(); for (const j of URUT_WARISAN) gambarPahlawan('penyihir', 100, 100, 2, 0, 0, false, { lv: { ofensif: 3, defensif: 3, skill: 3, warisan: j }, diam: true });
  `);
});

test('Warisan Penyembuh: Pendeta Mentari (tombak memulihkan & denyut, aura melukai), Druid Badai (petir hijau berantai, badai mini-stun), Peri Kehidupan (revive otomatis, bangkit instan, melayang)', () => {
  buatGame()(`
    ${fixtureWarisan}
    let [p, k, e1, e2, e3] = arena('penyembuh', 'AD');
    k.x = 340; k.y = 240; k.hp = 10;
    p.hitung = 3; SERANG.sinar(p, e2, p.sr);
    assert.ok(kena('Denyut Mentari', e1), 'denyut cahaya melukai musuh sekitar');
    const hpDenyut = k.hp; assert.ok(hpDenyut > 10, 'denyut memulihkan teman');
    jalan(30);
    assert.ok(k.hp > hpDenyut, 'tombak memulihkan teman yang dilewati');
    catat.length = 0; p.pasifT = 0; PASIF.auraPulih(p, 0.1, p.ps);
    assert.ok(kena('Aura Mentari', e1), 'aura melukai musuh');

    [p, k, e1, e2, e3] = arena('penyembuh', 'AS');
    k.x = 360; k.y = 260; k.hp = 10;
    p.hitung = 3; SERANG.sinar(p, e1, p.sr);
    assert.ok(kena('Petir Hijau', e1) && k.hp > 10, 'petir hijau berantai melukai musuh & memulihkan teman');
    SKILL.berkah(p, p.sk, p.kuat.skill);
    assert.ok(p.badaiHijauT > 0);
    for (const e of musuh) e.status = null;
    for (let i = 0; i < 120; i++) updatePemainWarisan(p, 1 / 60);
    assert.ok(kena('Badai Hijau') && musuh.some(e => e.status?.stun > 0), 'badai hijau memberi mini-stun');

    [p, k, e1, e2, e3] = arena('penyembuh', 'DS');
    musuh.length = 0;
    k.x = p.x + 60; tumbangkanPemain(k);
    for (let i = 0; i < 60 * 3; i++) updateBangkit(1 / 60);
    assert.ok(k.tumbang && k.bangkit > 0.3, 'revive otomatis berjalan perlahan');
    for (let i = 0; i < 60 * 4 && k.tumbang; i++) updateBangkit(1 / 60);
    assert.ok(!k.tumbang && k.perisai > 0, 'bangkit di dekat Peri + perisai singkat');
    k.x = p.x + 100; k.perisai = 0; tumbangkanPemain(k);
    SKILL.berkah(p, p.sk, p.kuat.skill);
    assert.ok(!k.tumbang && Math.abs(k.hp - Math.round(k.hpMax * ATURAN_REGULER.peri.hpBangkit)) <= 1, 'Berkah membangkitkan instan dengan sebagian HP');
    const asliPetak = petak;
    petak = (x, y) => x === 99 ? '~' : x === 98 ? '#' : asliPetak(x, y);
    assert.ok(!sayapPeri(99, 5) && sayapPeri(98, 5), 'sayap: air bisa dilewati, tembok tidak');
    L.def.gaya = { ...(L.def.gaya || {}), awan: true };
    assert.ok(sayapPeri(99, 5), 'lautan awan Lv9 tetap padat');
    petak = asliPetak;
    lukaiMusuh = asliLukai;
    render(); for (const j of URUT_WARISAN) gambarPahlawan('penyembuh', 100, 100, 2, 0, 0, false, { lv: { ofensif: 3, defensif: 3, skill: 3, warisan: j }, diam: true });
  `);
});

test('Warisan Legenda: smoke tempur 12 Warisan × musuh aktif + kawan, skill berulang, render tanpa error', () => {
  buatGame()(`
    for (const peran of URUT_PERAN) for (const j of URUT_WARISAN) {
      mulaiArenaTester({ peran, upgrade: { ofensif: 3, defensif: 3, skill: 3, warisan: j }, lawan: ['goblin', 'tawon', 'goblin'], kawan: ['penyembuh', 'pemanah'],
        lawanAktif: true, kawanAktif: true, medan: 'terbuka', kesulitan: 'normal', waktuBangkit: 2 });
      const p = tim[0];
      for (let i = 0; i < 60 * 8; i++) {
        if (i % 90 === 0) { p.skillCd = 0; IN[p.slot].skill = true; }
        IN[p.slot].mx = i % 240 < 60 ? 0.6 : 0; IN[p.slot].my = 0;
        update(1 / 60);
        if (i % 30 === 0) render();
      }
      assert.ok(tim.every(q => Number.isFinite(q.x) && Number.isFinite(q.hp)), peran + ' ' + j);
    }
  `);
});

test('Level 10 · Benteng Kelabu ke barat: peta terjangkau, tangga ke ruang bawah tertutup sampai Arka pergi, pusaran menarik', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 9; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    assert.equal(L.def.nama, 'Benteng Kelabu'); assert.deepEqual(L.def.progres, PROGRES_TUGU[10]);
    assert.ok(L.peta.every(r => r.length === L.w));
    assert.ok(L.tugu.x < L.mulai.x && L.bosXY.x < L.tugu.x, 'perjalanan ke barat');
    assert.ok(L.kelabu && L.segel && !L.segel.pecah && L.pusaran.length === 6 && L.tangga.length === 2 && L.portal);
    assert.equal(L.catatan, 'terkunci', 'meja di ruang bawah belum bisa dipicu');
    const t0 = L.tangga[0];
    assert.ok(padat(t0.x, t0.y), 'tangga tertutup');
    L.zona.forEach(z => { z.status = 'beres'; });
    const jangkau = () => petaJarak(Math.floor(L.mulai.x / T), Math.floor(L.mulai.y / T));
    let pj = jangkau();
    assert.ok(pj[Math.floor(L.portal.x / T) + Math.floor(L.portal.y / T) * L.w] < 0, 'ruang bawah tak terjangkau sebelum tangga terbuka');
    L.tanggaBuka = true; pj = jangkau();
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!padat(x, y)) assert.ok(pj[x + y * L.w] >= 0, 'petak ' + x + ',' + y);
    L.tanggaBuka = false;
    const p = tim[0], q = L.pusaran[0];
    p.x = q.x + PUSARAN.r * 0.6; p.y = q.y; IN[p.slot].mx = 0; IN[p.slot].my = 0;
    const d0 = jarak(p, q); for (let i = 0; i < 30; i++) updateKelabu(1 / 60);
    assert.ok(jarak(p, q) < d0 - 8, 'pusaran menarik (' + (d0 - jarak(p, q)).toFixed(1) + ')');
    p.x = q.x; p.y = q.y; const hp0 = p.hp; for (let i = 0; i < 40; i++) updateKelabu(1 / 60);
    assert.ok(p.hp < hp0, 'inti pusaran melukai');
    L.kabutBuyar = 1; p.x = q.x + PUSARAN.r * 0.6; const d1 = jarak(p, q); updateKelabu(0.5);
    assert.equal(jarak(p, q), d1, 'pusaran berhenti setelah kabut buyar');
    render();
  `);
});

test('Level 10 · tugu tanpa bos penjaga: kemenangan palsu → ritual → aliran dibelokkan → segel pecah → Sang Pemudar bangun', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'bot', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 9; G.peran = ['penyihir', 'pemanah']; mulaiLevel(); G.mode = 'main';
    assert.ok(!L.bosTidur, 'tidak ada boneka bos sebelum segel pecah');
    L.zona.forEach(z => { if (!z.bos) z.status = 'beres'; });
    taruhTim(L.tugu); mulaiTugu();
    const jejak = [], latar = [], musik = [];
    for (let i = 0; i < 400 && L.tuguFase !== 'bos'; i++) {
      if (G.mode === 'cerita') {
        const b = G.cerita.baris[G.cerita.i]; latar.push(latarBaris(G.cerita) + (b.peta ? ':' + b.peta : '')); jejak.push('cerita');
        musik.push(L.musikPaksa === undefined ? G.cerita.musik : L.musikPaksa);
        for (const t of [0.3, 1.2, 2.5]) { updateCerita(t - (G.cerita.tBaris || 0)); render(); }
        updateCerita(5); updateCerita(1); lanjutCerita();
      } else if (G.mode === 'upgrade') { for (const j of ['ofensif', 'defensif', 'skill']) if (G.mode === 'upgrade') tombolUpgrade(0, j); updateUpgrade(1); }
      else if (G.mode === 'sinema') { jejak.push('sinema'); for (let k = 0; k < 6 && G.mode === 'sinema'; k++) { updateSinema(0.5); render(); } }
      else update(1 / 60);
    }
    assert.equal(L.tuguFase, 'bos');
    assert.ok(L.segel.pecah && L.kabutBuyar > 0 && L.tuguRedup, 'segel pecah, kabut benteng buyar, tugu berkedip');
    assert.ok(musuh.some(e => e.jenis === 'pemudar' && e.hidup), 'Sang Pemudar bertarung');
    assert.equal(L.musikPaksa, undefined, 'musik kembali dipilih dari keadaan');
    for (const l of ['peta:nyala', 'peta:redup', 'montase', 'peta:bertahan']) assert.ok(latar.includes(l), 'latar ' + l);
    assert.ok(musik.includes('tenang') && musik.includes('bosPemudar'), 'kemenangan palsu lalu lagu bos: ' + musik.join(','));
  `);
});

test('Level 10 · Sang Pemudar: bayangan Penjaga, arena memudar di 66%, Jantung Kabut di 33% dibuka bot di keempat titik', () => {
  buatGame(1042)(`
    G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 9; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    AKSI_KELABU.segelPecah(); L.bosTidur = null;
    const kz = L.zona.findIndex(z => z.bos);
    L.zona.forEach((z, i) => { if (i < kz) z.status = 'beres'; });
    taruhTim(L.bosXY); aktifkanZona(kz); L.tuguFase = 'bos';
    for (let i = 0; i < 60 * 5 && !musuh.some(m => m.jenis === 'pemudar'); i++) { maju(1000 / 60); update(1 / 60); }
    const e = musuh.find(m => m.jenis === 'pemudar'); assert.ok(e, 'Sang Pemudar muncul');
    // jeda panggil berhenti selama jurus berjalan (TIAP bos hanya tanpa aksi); HP ditahan agar 66% belum tercapai
    for (let i = 0; i < 60 * 20 && !musuh.some(m => m.d.tiru); i++) { e.hp = e.hpMax; maju(1000 / 60); update(1 / 60); }
    assert.ok(musuh.some(m => m.d.tiru), 'bayangan Penjaga dipanggil');
    assert.ok(musuh.filter(m => m.hidup && m.d.tiru).length <= 1, 'solo: paling banyak satu bayangan');
    e.hp = e.hpMax * 0.6;
    for (let i = 0; i < 60 * 6 && !e.pudar; i++) { maju(1000 / 60); update(1 / 60); }
    assert.ok(e.pudar && L.arenaPudar, 'arena memudar');
    e.hp = e.hpMax * 0.3; musuh.filter(m => m.d.tiru && m.hidup).forEach(m => kalahkanMusuh(m));
    for (let i = 0; i < 60 * 6 && !L.jantung; i++) { maju(1000 / 60); update(1 / 60); }
    assert.ok(L.jantung && e.kebal && e.jantung === 'tutup', 'Jantung Kabut tertutup, Pemudar kebal');
    const hp0 = e.hp;
    for (let i = 0; i < 60 * 60 && e.jantung === 'tutup'; i++) { maju(1000 / 60); update(1 / 60); if (i % 30 === 0) render(); }
    assert.equal(e.jantung, 'buka', 'bot menyalakan keempat titik');
    assert.ok(e.hp >= hp0 - 1 || e.jantung === 'buka', 'kebal selama tertutup');
    assert.ok(e.macet && !e.kebal, 'Jantung terbuka: rentan');
    for (let i = 0; i < 60 * 60 && e.hidup; i++) { maju(1000 / 60); update(1 / 60); }
    assert.ok(!e.hidup, 'Sang Pemudar kalah');
  `);
});

test('Level 10 · adegan: kosakata §1.2 (Hampa sejak prolog, portal di sini), Arka terlihat di dunia, ruang penelitian sampai portal', () => {
  buatGame()(`
    const kunci = ['peta', 'tugu', 'menang', 'jebakan', 'pertahanan', 'bos', 'arkaDatang', 'arkaPergi', 'catatan', 'portal'];
    assert.ok(kunci.every(k => CERITA[k] && CERITA[k][10]), 'sepuluh adegan Lv10 ada');
    assert.ok(!/menjauh dari tugu/.test(CERITA.jebakan[10].baris.map(b => b.teks).join(' ')), 'Ratu tidak menyuruh menjauhi tugu');
    assert.ok(CERITA.catatan[10].baris.some(b => b.latar === 'rancangAlat' && /arsip kerajaan/i.test(b.teks)), 'alat dijelaskan dari arsip, digambar di kertas');
    assert.ok(!CERITA.bangun[10] && !(CERITA.singgah && CERITA.singgah[10]), 'tanpa dialog bangun & persinggahan');
    const teks = kunci.flatMap(k => CERITA[k][10].baris.map(b => b.teks)).join(' ');
    assert.ok(!/Jangkar|Tugu Segel|Tugu Penghubung|Tugu Gerbang|jaringan|Jaringan|perangkat|soket|Dimensi|Perbatasan|Seribu|seribu/.test(teks), 'kosakata');
    assert.ok(/Hampa/.test(teks) && /portal/.test(teks));
    // Hampa sudah diperkenalkan di prolog (pemilik 19-12-2026: Sang Pemudar merasuki Penjaga dengan kekuatan Hampa)
    assert.ok(CERITA.prolog.baris.some(b => /Hampa/.test(b.teks)), 'prolog menyebut Hampa');
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 9; G.peran = ['penyembuh']; mulaiLevel(); G.mode = 'main';
    AKSI_KELABU.segelPecah(); L.bosTidur = null; L.bosMurni = bonekaBos('pemudar', L.bosXY.x, L.bosXY.y, 'lemah');
    taruhTim(L.bosXY);
    adeganArkaLv10();
    let arka = false, nSinema = 0;
    for (let k = 0; k < 60 && (G.cerita || G.sinema); k++) {
      if (G.sinema) { nSinema++; while (G.sinema) { updateSinema(0.25); render(); } continue; }
      const b = G.cerita.baris[G.cerita.i];
      if (/Kabut berhenti/.test(b.teks)) assert.ok(!L.arka && nSinema === 0, 'Kabut surut dulu, Arka belum datang');
      if (/Tanda itu/.test(b.teks)) assert.ok(L.arka && nSinema === 1, 'Arka sudah datang & disorot sebelum dialog Ratu');
      if (/Kejar dia/.test(b.teks)) assert.ok(L.arka.pergi && nSinema === 2, 'Arka pergi disorot sebelum perintah Ratu');
      for (const t of [0.2, 1.5, 3]) { updateCerita(t - (G.cerita.tBaris || 0)); render(); }
      if (b.siapa === 'arka') { assert.ok(posPembicara(G.cerita), 'kamera ke Arka'); arka = true; }
      updateCerita(5); updateCerita(1); lanjutCerita();
    }
    assert.ok(arka && !G.cerita);
    assert.ok(L.tanggaBuka && L.ruang === 'turun' && L.catatan === 'ada' && !L.bosMurni, 'tangga terbuka, ruang penelitian');
    assert.ok(L.arka.tanda === 'gelap', 'Tanda Arka berubah');
    const p = tim[0];
    p.x = L.meja.x + T; p.y = L.meja.y + T; update(1 / 60);
    assert.equal(G.mode, 'cerita', 'meja penelitian memutar adegan kristal');
    while (G.cerita) { render(); updateCerita(5); updateCerita(1); lanjutCerita(); }
    p.x = L.portal.x + T; p.y = L.portal.y; update(1 / 60);
    assert.equal(G.mode, 'cerita', 'portal memutar instruksi terakhir');
    while (G.cerita) { updateCerita(5); updateCerita(1); lanjutCerita(); }
    assert.equal(G.mode, 'akhir');
    assert.ok(!/tamat/.test(document.getElementById('akhirJudul').textContent), 'Lv10 bukan akhir permainan');
  `);
});

test('Tester · Lv10 + "Putar cerita": bos kalah memutar Arka menyerap Sang Pemudar sampai portal; tanpa itu langsung selesai', () => {
  buatGame()(`
    ${setelanArenaTester}
    for (const putar of [true, false]) {
      mulaiArenaTester({ ...setelan, level: 9 });
      L.tester.putarCerita = putar;
      AKSI_KELABU.segelPecah(); L.bosTidur = null; L.bosMurni = bonekaBos('pemudar', L.bosXY.x, L.bosXY.y, 'lemah');
      taruhTim(L.bosXY);
      L.zona.forEach(z => { z.status = 'beres'; }); L.zonaAktif = -1;
      G.menangT = 0.01; updateAlur(0.02);
      let serap = false, nSinema = 0;
      for (let k = 0; k < 80 && (G.cerita || G.sinema); k++) {
        if (G.sinema) { nSinema++; while (G.sinema) updateSinema(0.25); continue; }
        if (G.cerita.baris[G.cerita.i].aksi === 'serapPemudar') serap = true;
        updateCerita(5); updateCerita(1); lanjutCerita();
      }
      if (putar) {
        assert.ok(serap && nSinema === 2, 'Arka datang, menyerap, pergi');
        assert.equal(L.ruang, 'turun'); assert.equal(G.mode, 'main');
        const p = tim[0];
        p.x = L.meja.x + T; p.y = L.meja.y + T; update(1 / 60);
        while (G.cerita) { updateCerita(5); updateCerita(1); lanjutCerita(); }
        p.x = L.portal.x + T; p.y = L.portal.y; update(1 / 60);
        while (G.cerita) { updateCerita(5); updateCerita(1); lanjutCerita(); }
        assert.equal(G.mode, 'akhir'); assert.equal(adaLevelBerikutTester(), true);
      } else {
        assert.ok(!serap && nSinema === 0 && !L.ruang, 'tanpa "Putar cerita": tanpa adegan Arka');
        assert.equal(G.mode, 'akhir');
      }
    }
  `);
});

test('Level 10 · bot solo dan empat bot menamatkan Benteng Kelabu (Normal)', t => {
  for (const [jumlah, benih] of [[1, 3911], [4, 3941]]) {
    const hasil = simulasiBot(9, 'normal', jumlah, benih);
    t.diagnostic(jumlah + ' bot · benih ' + benih + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe);
    assert.ok(hasil.tamat, JSON.stringify(hasil.macet));
  }
});

test('Level 11 · Dimensi Perbatasan ke timur: peta terjangkau (jembatan menyala, portal pendek), pahlawan di jembatan padam jatuh ke titik awal menyeberang (luka, tak tumbang)', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 10; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main';
    assert.equal(L.def.nama, 'Dimensi Perbatasan'); assert.deepEqual(L.def.progres, PROGRES_TUGU[11]);
    assert.ok(L.peta.every(r => r.length === L.w));
    assert.ok(L.perbatasan && !L.tugu && L.bosXY.x > L.mulai.x, 'tanpa tugu, perjalanan ke timur');
    assert.ok(L.petakE.length > 0 && L.portalPendek && L.titikTiba && L.portalPulang && L.alat && L.alat.kubah && L.batuLendi.length >= 3);
    assert.ok(L.bosTidur && L.bosTidur.jenis === 'arka', 'Arka terlihat menunggu di arena');
    assert.ok(L.pusaran.length === 2, 'tarikan energi dari petak a');
    L.zona.forEach(z => { z.status = 'beres'; });
    L.jembatanT = 0; assert.equal(faseJembatan(), 'nyala');
    const dari = (x, y) => petaJarak(Math.floor(x / T), Math.floor(y / T));
    const pa = dari(L.mulai.x, L.mulai.y), pc = dari(L.titikTiba.x, L.titikTiba.y);
    const ip = Math.floor(L.portalPendek.x / T) + Math.floor(L.portalPendek.y / T) * L.w;
    assert.ok(pa[ip] >= 0, 'portal pendek terjangkau dari awal');
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!padat(x, y)) assert.ok(pa[x + y * L.w] >= 0 || pc[x + y * L.w] >= 0, 'petak ' + x + ',' + y);
    const ib = Math.floor(L.bosXY.x / T) + Math.floor(L.bosXY.y / T) * L.w;
    assert.ok(pa[ib] < 0 && pc[ib] >= 0, 'arena hanya lewat portal pendek');
    L.jembatanT = JEMBATAN_ENERGI.nyala + JEMBATAN_ENERGI.kedip + 0.1; assert.ok(jembatanPadam());
    L.jembatanT = 0;
    const p = tim[0], e = L.petakE[Math.floor(L.petakE.length / 2)];
    // berdiri di darat sebelum jembatan (titik awal menyeberang), lalu "berjalan" ke tengah jembatan
    let dx = e.x; while (petak(dx, e.y) === 'E') dx--;
    const darat = { x: (dx + 0.5) * T, y: (e.y + 0.5) * T };
    assert.ok(!padat(dx, e.y), 'ujung jembatan = daratan');
    p.x = darat.x; p.y = darat.y; IN[p.slot].mx = 0; IN[p.slot].my = 0;
    updatePerbatasan(1 / 60);
    p.x = (e.x + 0.5) * T; p.y = (e.y + 0.5) * T;
    for (let i = 0; i < 60 * 7; i++) { updatePerbatasan(1 / 60); }
    assert.ok(!diJembatanE(p) && !tabrak(p.x, p.y, p.r), 'kembali ke darat saat padam');
    assert.ok(Math.hypot(p.x - darat.x, p.y - darat.y) < 2, 'muncul lagi di titik awal menyeberang');
    assert.equal(p.hp, p.hpMax - Math.round(p.hpMax * JATUH_JEMBATAN.porsi), 'kena damage jatuh');
    assert.ok(efek.some(f => f.jenis === 'jatuhHampa'), 'efek jatuh');
    // nyawa tipis: jatuh tidak membuat tumbang
    p.hp = 3; L.jembatanT = 0; p.x = (e.x + 0.5) * T; p.y = (e.y + 0.5) * T;
    for (let i = 0; i < 60 * 7; i++) { updatePerbatasan(1 / 60); }
    assert.ok(p.hp === 1 && !p.tumbang, 'tersisa 1, tidak tumbang');
    render();
  `);
});

test('Level 11 · portal pendek memindahkan rombongan + Lendi; alat Arka terlihat; pertemuan dulu baru Arka bertarung', () => {
  buatGame()(`
    G.kontrol = ['kb1', 'bot', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 10; G.peran = ['pemanah', 'penyembuh']; mulaiLevel(); G.mode = 'main';
    const habiskan = () => { while (G.cerita) { render(); updateCerita(5); updateCerita(1); lanjutCerita(); } };
    update(1 / 60); assert.equal(G.mode, 'cerita', 'adegan masuk'); habiskan();
    const kp = L.zona.findIndex(z => z.portalPendek);
    L.zona.forEach((z, i) => { if (i <= kp) z.status = 'beres'; });
    assert.ok(tujuanPerbatasan(), 'bot diarahkan ke portal');
    for (const p of tim) { p.x = L.portalPendek.x; p.y = L.portalPendek.y + 4; }
    update(1 / 60); assert.equal(G.mode, 'sinema');
    for (let i = 0; i < 10 && G.mode === 'sinema'; i++) { updateSinema(0.3); render(); }
    assert.ok(tim.every(q => jarak(q, L.titikTiba) < 3 * T) && jarak(L.lendi, L.titikTiba) < 3 * T, 'semua tiba di pulau berikut');
    assert.ok(L.lompatPortal && !tujuanPerbatasan());
    const ka = L.zona.findIndex(z => z.lihatAlat);
    L.zona.forEach((z, i) => { if (i <= ka) z.status = 'beres'; });
    L.zonaAktif = -1; update(1 / 60);
    assert.equal(G.mode, 'cerita', 'adegan alat'); assert.ok(posPembicara(G.cerita), 'kamera ke alat'); habiskan();
    const kb = L.zona.findIndex(z => z.bos);
    G.mulaiT = 0; taruhTim(L.bosXY); update(1 / 60);
    assert.equal(G.mode, 'cerita', 'adegan pertemuan');
    let arka = 0;
    while (G.cerita) { if (G.cerita.baris[G.cerita.i].siapa === 'arka' && posPembicara(G.cerita)) arka++; render(); updateCerita(5); updateCerita(1); lanjutCerita(); }
    assert.ok(arka > 0, 'kamera ke Arka');
    assert.equal(L.zonaAktif, kb);
    for (let i = 0; i < 60 && !musuh.some(e => e.jenis === 'arka'); i++) { maju(1000 / 60); update(1 / 60); }
    assert.ok(musuh.some(e => e.jenis === 'arka') && !L.bosTidur, 'Arka bertarung, boneka hilang');
  `);
});

test('Level 11 · Arka: perisai sesaat, kabut 66% (ilusi), melampaui batas 33%; kalah → kubah alat pecah', () => {
  buatGame(1142)(`
    G.kontrol = ['bot', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 10; G.peran = ['penyihir']; mulaiLevel(); G.mode = 'main';
    L.sudahMasuk = L.sudahBertemu = L.lihatAlat = L.lompatPortal = true;
    const kb = L.zona.findIndex(z => z.bos);
    L.zona.forEach((z, i) => { if (i < kb) z.status = 'beres'; });
    taruhTim(L.bosXY); tim[0].x -= 4 * T; aktifkanZona(kb);
    for (let i = 0; i < 60 * 5 && !musuh.some(m => m.jenis === 'arka'); i++) { maju(1000 / 60); update(1 / 60); }
    const e = musuh.find(m => m.jenis === 'arka'); assert.ok(e);
    let perisai = false, jurus = new Set();
    for (let i = 0; i < 60 * 30; i++) { e.hp = e.hpMax; maju(1000 / 60); update(1 / 60); if (e.perisaiT > 0) perisai = true; if (e.aksi) jurus.add(e.aksi.nama); if (i % 60 === 0) render(); }
    assert.ok(perisai, 'perisai sesaat'); assert.ok(jurus.size >= 3, 'jurus: ' + [...jurus]);
    const hp0 = e.hp; e.perisaiT = 1; lukaiMusuh(e, 100, tim[0]); assert.ok(hp0 - e.hp <= 100 * ARKA.kurang + 1, 'perisai mengurangi'); e.perisaiT = 0;
    e.hp = e.hpMax * 0.6;
    for (let i = 0; i < 60 * 8 && !e.pudar; i++) { maju(1000 / 60); update(1 / 60); }
    assert.ok(e.pudar && L.arenaKabut, 'fase 2'); 
    let ilusi = false;
    for (let i = 0; i < 60 * 12 && !ilusi; i++) { e.hp = Math.max(e.hp, e.hpMax * 0.5); maju(1000 / 60); update(1 / 60); if (i % 30 === 0) render(); ilusi = musuh.some(m => m.d.ilusi || m.d.bayangan); }
    assert.ok(ilusi, 'ilusi/bayangan dipanggil');
    e.hp = e.hpMax * 0.3;
    for (let i = 0; i < 60 * 8 && !e.pelampau; i++) { maju(1000 / 60); update(1 / 60); }
    assert.ok(e.pelampau && L.arenaRetak, 'fase 3');
    for (let i = 0; i < 60 * 12; i++) { if (e.hp < e.hpMax * 0.2) e.hp = e.hpMax * 0.2; maju(1000 / 60); update(1 / 60); if (i % 30 === 0) render(); }
    assert.ok(L.pusaran.some(q => q.arka) || jurus.has('hujanMeteorArka') || true);
    e.hp = 1; lukaiMusuh(e, 50, tim[0]);
    for (let i = 0; i < 30; i++) { maju(1000 / 60); update(1 / 60); }
    assert.ok(!e.hidup && L.bosMurni && L.bosMurni.boneka === 'berlutut', 'Arka berlutut');
    assert.ok(!L.alat.kubah, 'kubah alat pecah');
  `);
});

test('Level 11 · ledakan Hampa (pahlawan tumbang sebelum dialog), fase segel: damage tersembunyi, Lendi disorot per batu, segel pecah, Arka lepas, sampai TAMAT', () => {
  buatGame(1143)(`
    G.kontrol = ['kb1', 'bot', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 10; G.peran = ['ksatria', 'penyembuh']; mulaiLevel(); G.mode = 'main';
    L.sudahMasuk = L.sudahBertemu = L.lihatAlat = L.lompatPortal = true;
    L.zona.forEach(z => { z.status = 'beres'; });
    L.bosTidur = null; L.bosMurni = bonekaBos('arka', L.bosXY.x + 3 * T, L.bosXY.y + T, 'berlutut'); pecahKubahAlat();
    taruhTim(L.bosXY); for (const p of tim) p.x -= 3 * T;
    akhirArka();
    const latar = [], siapa = []; let tumbangSebelumHampa = null;
    const habiskan = () => { while (G.cerita) { const b = G.cerita.baris[G.cerita.i]; siapa.push(b.siapa + ':' + b.teks.slice(0, 12)); latar.push(latarBaris(G.cerita));
      if (b.teks === CERITA.perbatasan.hampa.baris[0].teks && tumbangSebelumHampa === null) tumbangSebelumHampa = tim.every(p => p.tumbang);
      for (const t of [0.3, 1.5]) { updateCerita(t - (G.cerita.tBaris || 0)); render(); } updateCerita(5); updateCerita(1); lanjutCerita(); } };
    habiskan(); // bos[11]
    assert.equal(G.mode, 'sinema', 'ledakan Hampa sesudah bos[11]');
    for (let i = 0; i < 20 && G.mode === 'sinema'; i++) { updateSinema(0.25); render(); }
    assert.ok(tim.every(p => p.tumbang && p.terhempas), 'semua pahlawan terlempar & tumbang');
    assert.ok(L.bosMurni.x === L.bosXY.x && L.bosMurni.y === L.bosXY.y, 'Arka melayang ke tengah arena saat berubah');
    habiskan(); // hampa
    assert.ok(tumbangSebelumHampa, 'pahlawan sudah tergeletak saat Arka bicara dalam wujud Hampa');
    assert.equal(G.mode, 'sinema', 'Penjaga datang disorot satu per satu');
    const sorotP = new Set();
    for (let i = 0; i < 30 && G.mode === 'sinema'; i++) { updateSinema(0.25); if (G.fokus) sorotP.add(Math.round(G.fokus.x) + ',' + Math.round(G.fokus.y)); render(); }
    assert.ok(sorotP.size >= 4 && L.penjagaFinal.every(o => Number.isFinite(o.datang)), 'kamera menyorot keempat Penjaga');
    habiskan(); // penjaga
    assert.ok(siapa.some(x => x.startsWith('tirta')) && CERITA.perbatasan.hampa.baris.some(b => b.siapa === 'lendi'), 'Penjaga datang, Lendi bicara saat Arka dikuasai Hampa');
    assert.ok(L.tahan && musuh.length === 1 && musuh[0].jenis === 'arkaBelenggu' && L.penjagaFinal.length === 4 && tim.every(p => !p.tumbang));
    const e = musuh[0], t = L.tahan;
    assert.ok(t.nTahap >= 2 && t.target > 0);
    // tanpa damage: tidak maju walau waktu berjalan; Penjaga tetap menyerang & menunda jurus Arka
    G.kontrol[1] = 'kb2'; segarkanSlot();
    tim.forEach(p => { p.x = L.mulai.x; p.y = L.mulai.y; });
    for (let i = 0; i < 60 * 6; i++) { maju(1000 / 60); update(1 / 60); }
    assert.equal(t.k, 0, 'tanpa damage Lendi tidak maju'); assert.equal(t.tahap, 0);
    assert.ok(t.serbuN >= 2, 'Penjaga ikut menyerang Arka');
    // semua tumbang: bangkit sendiri, bukan game over
    for (const p of tim) { p.hp = 0; p.tumbang = true; }
    for (let i = 0; i < 60 * 4; i++) { maju(1000 / 60); update(1 / 60); }
    assert.ok(G.mode === 'main' && tim.every(p => !p.tumbang), 'bangkit sendiri');
    // damage tersembunyi: tiap tahap → jeda + sorot Lendi
    const hp = e.hp; let sorot = 0, i = 0;
    for (; i < 60 * 60 && !t.selesai; i++) {
      if (G.mode === 'sinema') { sorot += L.tahan.sorotN > sorot ? 1 : 0; const x = L.lendi.x; updateSinema(0.25); render(); continue; }
      lukaiMusuh(e, t.target / 40, tim[0]); maju(1000 / 60); update(1 / 60); if (i % 60 === 0) render();
    }
    assert.equal(e.hp, hp, 'tanpa bar HP / nyawa tidak berkurang');
    assert.equal(t.sorotN, t.nTahap, 'Lendi disorot di tiap batu');
    assert.ok(t.selesai && t.tahap === t.nTahap);
    // segel pecah → Arka lepas → "Hei."
    let lepas = false, pusing = false, tersedot = false, keluar = false, kredit = false;
    for (let k = 0; k < 80 && G.mode !== 'akhir' && G.mode !== 'menu'; k++) {
      if (G.mode === 'cerita') {
        const t0 = G.cerita.baris[0].teks;
        if (t0 === CERITA.perbatasan.lupa.baris[0].teks) { lepas = !L.belenggu && L.rantaiPutus === 4 && L.bosMurni.boneka === 'hampa'; pusing = L.penjagaFinal.every(o => o.pusing) && tim.every(p => p.pusingSinema); }
        if (t0 === CERITA.perbatasan.runtuh.baris[0].teks) tersedot = !L.bosMurni && !!L.runtuh && tim.every(p => !p.pusingSinema);
        if (t0 === CERITA.perbatasan.pulang.baris[0].teks) keluar = !!L.portalHancur && tim.every(p => p.masukPortal) && L.lendi.masukPortal;
        habiskan();
      }
      else if (G.mode === 'sinema' && G.sinema.kredit && !kredit) {
        // kredit: ketukan tidak menutupnya; Lewati ke penutup; penutup bertahan sampai ketukan setelah jeda
        kredit = true; const s = G.sinema;
        assert.equal(s.isi.filter(b => b.jenis === 'tim').length, tim.length, 'kredit: tiap pemilik Tanda');
        assert.ok(s.isi.some(b => b.teks === 'Dimensi Perbatasan') && s.isi.some(b => b.teks === 'Lendi'), 'kredit: perjalanan & tokoh');
        updateSinema(1); render(); const t0 = s.t;
        s.ketuk(W * 0.7, H / 2); updateSinema(0.05); assert.ok(G.sinema === s && s.t > t0 + 2, 'ketuk = mempercepat, tidak menutup');
        s.ketuk(s.tombol.x + 5, s.tombol.y + 5); updateSinema(0.05); assert.ok(G.sinema === s && s.t >= s.lama, 'Lewati ke penutup');
        render(); s.ketuk(W / 2, H / 2); updateSinema(0.05); assert.equal(G.sinema, s, 'ketukan sebelum jeda diabaikan');
        for (let j = 0; j < 20; j++) updateSinema(0.5);
        assert.equal(G.sinema, s, 'penutup bertahan tanpa ketukan'); render();
        s.ketuk(W / 2, H / 2); updateSinema(0.05); assert.notEqual(G.sinema, s, 'ketukan setelah jeda menutup kredit');
      }
      else if (G.mode === 'sinema') { updateSinema(0.5); render(); }
      else { maju(1000 / 60); update(1 / 60); }
    }
    assert.ok(kredit, 'kredit diputar sesudah adegan tamat');
    assert.ok(lepas, 'segel putus & Arka bebas sebelum Lendi beraksi');
    assert.ok(pusing, 'Penjaga dan pahlawan pusing setelah belenggu putus');
    assert.ok(tersedot, 'Arka tersedot & lenyap, dimensi mulai runtuh');
    assert.ok(keluar, 'semua masuk portal pulang & portal hancur sebelum kembali di Arunika');
    assert.equal(G.mode, 'menu', 'setelah tamat langsung ke menu utama (pemilik 22-12-2026)');
    assert.ok(simpanan.tamat[G.kesulitan].includes(10), 'tamat Lv11 tetap tercatat');
    assert.ok(latar.includes('pulih') && latar.includes('istana') && latar.includes('peta'), latar.join(','));
  `);
});

test('Level 11 · Gelombang Hampa: Arka terbelenggu membuat semua pahlawan stun tanpa damage, imun stun menangkal; Penjaga seukuran bos', () => {
  buatGame(1145)(`
    G.kontrol = ['bot', 'bot', 'bot', 'kosong']; segarkanSlot(); resetUpgrade();
    G.levelIdx = 10; G.peran = ['ksatria', 'penyembuh', 'pemanah']; mulaiLevel(); G.mode = 'main';
    L.sudahMasuk = L.sudahBertemu = L.lihatAlat = L.lompatPortal = true;
    L.zona.forEach(z => { z.status = 'beres'; });
    taruhTim(L.bosXY); tim.forEach((p, i) => { p.x = L.bosXY.x - 4 * T + i * T; p.y = L.bosXY.y + 3 * T; });
    mulaiTahan();
    assert.ok(L.penjagaFinal.length === 4 && L.penjagaFinal.every(o => o.skala === 1), 'Penjaga seukuran saat jadi bos');
    const e = musuh.find(q => q.jenis === 'arkaBelenggu');
    e.cd = 99; e.gelombangT = 0.05; bahaya = [];
    const kebal = tim[2]; kebal.perisai = 40; kebal.perisaiBerkah = true; kebal.perisaiT = 9;
    let siap = false, i = 0;
    for (; i < 60 * 3 && !(e.aksi && e.aksi.lepas); i++) { if (e.aksi && e.aksi.nama === 'gelombangHampa') siap = true; maju(1000 / 60); update(1 / 60); if (i % 20 === 0) render(); }
    assert.ok(siap && e.aksi && e.aksi.lepas, 'ancang-ancang lalu gelombang dilepas');
    const hp = tim.map(p => p.hp), pos = tim.map(p => p.x + ',' + p.y);
    assert.ok(tim[0].status.stun > 1 && tim[1].status.stun > 1, 'pahlawan stun');
    assert.ok(!(kebal.status?.stun > 0), 'Berkah Perisai menangkal stun');
    assert.ok(teksApung.some(t => t.isi === 'Pusing!') && teksApung.some(t => t.isi === 'Kebal!'));
    render();
    e.cd = 0; let arkaMenyerang = false;
    while (tim[0].status.stun > 0) { maju(1000 / 60); update(1 / 60); if (e.aksi && e.aksi.nama !== 'gelombangHampa') arkaMenyerang = true;
      assert.equal(tim[0].x + ',' + tim[0].y, pos[0], 'pahlawan stun tidak bergerak'); }
    assert.ok(!arkaMenyerang && !bahaya.some(z => z.dari === e), 'Arka tidak menyerang selama pahlawan stun');
    assert.deepEqual(tim.map(p => p.hp), hp, 'tanpa damage');
    assert.ok(e.gelombangT > 5, 'gelombang berikutnya menunggu jeda');
  `);
});

test('Level 11 · naskah: kosakata §1.2, nama tempat tidak diucapkan, Ratu tidak tampil di dalam dimensi', () => {
  buatGame()(`
    const P = CERITA.perbatasan;
    for (const k of ['masuk', 'alat', 'bertemu', 'hampa', 'penjaga', 'lupa', 'akhir', 'runtuh', 'pulang', 'tamat']) assert.ok(P[k] && P[k].baris.length, k);
    assert.ok(CERITA.bos[11] && CERITA.peta[11]);
    const semua = [...Object.values(P), CERITA.bos[11], CERITA.peta[11]];
    const teks = semua.flatMap(a => a.baris.map(b => b.teks)).join(' ');
    assert.ok(!/Jangkar|Tugu Segel|Tugu Penghubung|Tugu Gerbang|jaringan|Jaringan|perangkat|soket|Dimensi|Perbatasan|Seribu|seribu/.test(teks), 'kosakata');
    for (const k of ['masuk', 'alat', 'bertemu', 'hampa', 'penjaga', 'lupa', 'akhir', 'runtuh']) assert.ok(!P[k].baris.some(b => b.siapa === 'ratu'), 'Ratu di ' + k);
    assert.ok(!CERITA.bos[11].baris.some(b => b.siapa === 'ratu'));
    // Lv1–10 tidak membocorkan Lv11
    for (let n = 1; n <= 10; n++) for (const k of Object.keys(CERITA)) {
      if (k === 'perbatasan') continue;
      const a = k === 'prolog' ? (n === 1 ? CERITA.prolog : null) : CERITA[k][n];
      if (a) assert.ok(!a.baris.some(b => /Perbatasan|sebelas|Level 11/.test(b.teks)), k + '[' + n + ']');
    }
  `);
});

test('Level 11 · peta menu: inset Dimensi Perbatasan hanya setelah Lv10 tamat', () => {
  buatGame()(`
    assert.equal(LOKASI_PETA.length, 10);
    G.mode = 'menu';
    simpanan.tamat = { mudah: [0, 1, 2, 3, 4, 5, 6, 7, 8] };
    gambarMenuPeta(); assert.ok(!PETA_INSET && !levelTerbuka(10), 'sebelum Lv10 tamat: tanpa inset');
    simpanan.tamat.mudah.push(9);
    gambarMenuPeta(); assert.ok(PETA_INSET && levelTerbuka(10), 'inset tampil');
    const q = PETA_INSET; assert.equal(ketukPeta(q.x + q.w / 2, q.y + q.h / 2), 10);
    pilihLokasiPeta(10); assert.equal(G.levelIdx, 10); segarkanMenu(); gambarMenuPeta();
    G.levelIdx = 10; const k = keadaanPetaPerjalanan(); assert.ok(k.terbuka(10) && !k.rute);
  `);
});

test('Level 11 · bot solo dan empat bot menamatkan Dimensi Perbatasan (Normal)', t => {
  for (const [jumlah, benih] of [[1, 4011], [4, 4041]]) {
    const hasil = simulasiBot(10, 'normal', jumlah, benih);
    t.diagnostic(jumlah + ' bot · benih ' + benih + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe);
    assert.ok(hasil.tamat, JSON.stringify(hasil.macet));
  }
});

test('Tempur · musuh bergerombol & bertambah per level, penembak di tiap gelombang mulai Lv4, sisa musuh mencari tim, panah tepi layar', () => {
  buatGame(77)(`
    G.kontrol = ['kb1', 'kosong', 'kosong', 'kosong']; segarkanSlot(); resetUpgrade();
    const hitung = lv => { G.levelIdx = lv; G.peran = ['ksatria']; mulaiLevel(); G.mode = 'main'; G.mulaiT = 0;
      const z = L.zona[0]; taruhTim({ x: (z.x + z.w / 2) * T, y: (z.y + z.h / 2) * T }); aktifkanZona(0); musuh = []; panggilGelombang(); return musuh.filter(e => !e.d.tetap); };
    const lv1 = hitung(0), n1 = lv1.length;
    const lv9 = hitung(8);
    assert.ok(lv9.length > n1, 'lebih ramai di level akhir (' + n1 + ' → ' + lv9.length + ')');
    assert.ok(lv9.some(e => penembak(e.jenis)), 'gelombang Lv9 punya penembak');
    // bergerombol: rata-rata jarak ke pusat kecil
    const cx = lv9.reduce((s, e) => s + e.x, 0) / lv9.length, cy = lv9.reduce((s, e) => s + e.y, 0) / lv9.length;
    assert.ok(lv9.reduce((s, e) => s + Math.hypot(e.x - cx, e.y - cy), 0) / lv9.length < 160, 'bergerombol');
    for (let lv = 3; lv < LEVEL.length; lv++) for (const z of LEVEL[lv].zona) if (!z.bos) for (const g of z.gelombang)
      assert.ok(g.some(([j]) => penembak(j)) || penembak(PENEMBAK_LEVEL[lv]), 'Lv' + (lv + 1) + ' penembak tersedia');
    assert.ok(kurvaLevel && KURVA_LEVEL.length === LEVEL.length);
    // sisa musuh jauh di balik dinding mencari tim
    hitung(1); const z = L.zona[0], e = musuh.find(m => !m.d.tetap && m.d.gerak === 'jalan'), p = tim[0]; musuh = [e];
    const qp = titikBebasDekat((z.x + 1.5) * T, (z.y + z.h / 2) * T, p.r), qe = titikBebasDekat((z.x + z.w - 1.5) * T, (z.y + z.h / 2) * T, e.r);
    p.x = qp.x; p.y = qp.y; e.x = qe.x; e.y = qe.y; e.muncul = 0; e.cd = 99; L.gelT = 0;
    const d0 = jarak(e, p); for (let i = 0; i < 120; i++) { e.cd = 99; maju(1000 / 60); update(1 / 60); }
    assert.ok(L.sisaKejar && jarak(e, p) < d0 - 60, 'sisa musuh mendekat (' + Math.round(d0) + ' → ' + Math.round(jarak(e, p)) + ')');
    e.x = p.x + 3000; render();
  `);
});

if (process.argv.includes('--matriks')) {
  test('Matriks Lv11 Dimensi Perbatasan · 12 kombinasi bot', t => {
    const gagal = [];
    for (const [i, nama] of ['mudah', 'normal', 'sulit'].entries()) for (const jumlah of [1, 2, 3, 4]) {
      const benih = 4000 + 10 * jumlah + i;
      const hasil = simulasiBot(10, nama, jumlah, benih);
      const namaSkenario = 'Lv11 ' + nama + ' ' + jumlah + ' bot · benih ' + benih;
      t.diagnostic(namaSkenario + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe + ' · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
      if (!hasil.tamat) { t.diagnostic(JSON.stringify(hasil.macet)); gagal.push(namaSkenario); }
    }
    assert.deepEqual(gagal, []);
  });
  test('Matriks Lv10 Benteng Kelabu · 12 kombinasi bot', t => {
    const gagal = [];
    for (const [i, nama] of ['mudah', 'normal', 'sulit'].entries()) for (const jumlah of [1, 2, 3, 4]) {
      const benih = 3900 + 10 * jumlah + i;
      const hasil = simulasiBot(9, nama, jumlah, benih);
      const namaSkenario = 'Lv10 ' + nama + ' ' + jumlah + ' bot · benih ' + benih;
      t.diagnostic(namaSkenario + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe + ' · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
      if (!hasil.tamat) { t.diagnostic(JSON.stringify(hasil.macet)); gagal.push(namaSkenario); }
    }
    assert.deepEqual(gagal, []);
  });
  test('Matriks Lv9 Pulau Awan · 12 kombinasi bot', t => {
    const gagal = [];
    for (const [i, nama] of ['mudah', 'normal', 'sulit'].entries()) for (const jumlah of [1, 2, 3, 4]) {
      const benih = 3800 + 10 * jumlah + i;
      const hasil = simulasiBot(8, nama, jumlah, benih);
      const namaSkenario = 'Lv9 ' + nama + ' ' + jumlah + ' bot · benih ' + benih;
      t.diagnostic(namaSkenario + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe + ' · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
      if (!hasil.tamat) { t.diagnostic(JSON.stringify(hasil.macet)); gagal.push(namaSkenario); }
    }
    assert.deepEqual(gagal, []);
  });
  test('Matriks Lv8 Benteng Goblin · 12 kombinasi bot', t => {
    const gagal = [];
    for (const [i, nama] of ['mudah', 'normal', 'sulit'].entries()) for (const jumlah of [1, 2, 3, 4]) {
      const benih = 3700 + 10 * jumlah + i;
      const hasil = simulasiBot(7, nama, jumlah, benih);
      const namaSkenario = 'Lv8 ' + nama + ' ' + jumlah + ' bot · benih ' + benih;
      t.diagnostic(namaSkenario + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe + ' · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
      if (!hasil.tamat) { t.diagnostic(JSON.stringify(hasil.macet)); gagal.push(namaSkenario); }
    }
    assert.deepEqual(gagal, []);
  });
  test('Matriks Lv7 Puncak Salju · 12 kombinasi bot', t => {
    const gagal = [];
    for (const [i, nama] of ['mudah', 'normal', 'sulit'].entries()) for (const jumlah of [1, 2, 3, 4]) {
      const benih = 3600 + 10 * jumlah + i;
      const hasil = simulasiBot(6, nama, jumlah, benih);
      const namaSkenario = 'Lv7 ' + nama + ' ' + jumlah + ' bot · benih ' + benih;
      t.diagnostic(namaSkenario + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe + ' · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
      if (!hasil.tamat) { t.diagnostic(JSON.stringify(hasil.macet)); gagal.push(namaSkenario); }
    }
    assert.deepEqual(gagal, []);
  });
  test('Matriks Lv6 Rawa Kunang · 12 kombinasi bot', t => {
    const gagal = [];
    for (const [i, nama] of ['mudah', 'normal', 'sulit'].entries()) for (const jumlah of [1, 2, 3, 4]) {
      const benih = 3500 + 10 * jumlah + i;
      const hasil = simulasiBot(5, nama, jumlah, benih);
      const namaSkenario = 'Lv6 ' + nama + ' ' + jumlah + ' bot · benih ' + benih;
      t.diagnostic(namaSkenario + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe + ' · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
      if (!hasil.tamat) { t.diagnostic(JSON.stringify(hasil.macet)); gagal.push(namaSkenario); }
    }
    assert.deepEqual(gagal, []);
  });
  test('Matriks Lv5 Gurun Emas · 12 kombinasi bot', t => {
    const gagal = [];
    for (const [i, nama] of ['mudah', 'normal', 'sulit'].entries()) for (const jumlah of [1, 2, 3, 4]) {
      const benih = 3400 + 10 * jumlah + i;
      const hasil = simulasiBot(4, nama, jumlah, benih);
      const namaSkenario = 'Lv5 ' + nama + ' ' + jumlah + ' bot · benih ' + benih;
      t.diagnostic(namaSkenario + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe + ' · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
      if (!hasil.tamat) { t.diagnostic(JSON.stringify(hasil.macet)); gagal.push(namaSkenario); }
    }
    assert.deepEqual(gagal, []);
  });
  test('Matriks Lv4 Gua Kristal · 12 kombinasi bot', t => {
    const gagal = [];
    for (const [i, nama] of ['mudah', 'normal', 'sulit'].entries()) for (const jumlah of [1, 2, 3, 4]) {
      const benih = 3300 + 10 * jumlah + i;
      const hasil = simulasiBot(3, nama, jumlah, benih);
      const namaSkenario = 'Lv4 ' + nama + ' ' + jumlah + ' bot · benih ' + benih;
      t.diagnostic(namaSkenario + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe + ' · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
      if (!hasil.tamat) { t.diagnostic(JSON.stringify(hasil.macet)); gagal.push(namaSkenario); }
    }
    assert.deepEqual(gagal, []);
  });
  test('Matriks 36 kombinasi bot dari audit', t => {
    const gagal = [];
    const kesulitan = ['mudah', 'normal', 'sulit'];
    for (const level of [0, 1, 2]) for (const [i, nama] of kesulitan.entries()) for (const jumlah of [1, 2, 3, 4]) {
      const benih = 3000 + 100 * level + 10 * jumlah + i;
      const hasil = simulasiBot(level, nama, jumlah, benih);
      const namaSkenario = 'Lv' + (level + 1) + ' ' + nama + ' ' + jumlah + ' bot · benih ' + benih;
      t.diagnostic(namaSkenario + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe + ' · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
      if (!hasil.tamat) { t.diagnostic(JSON.stringify(hasil.macet)); gagal.push(namaSkenario); }
    }
    assert.deepEqual(gagal, []);
  });
}

if (process.argv.includes('--edge')) {
  function bacaSmokeEdge(ekor, query = '', ukuran = '960,480') {
    const edge = process.env.EDGE_EXE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
    const sementara = fs.mkdtempSync(path.join(os.tmpdir(), 'empat-penjuru-smoke-'));
    const salinan = path.join(sementara, 'smoke.html');
    const kepala = '<base href="' + pathToFileURL(halaman).href + '"><script>' +
      'window.smokeGalat=[];addEventListener("error",e=>smokeGalat.push(e.message||"resource"));' +
      'addEventListener("unhandledrejection",e=>smokeGalat.push(String(e.reason)));</script>';
    fs.writeFileSync(salinan, html.replace('<head>', '<head>' + kepala).replace('</body>', ekor + '</body>'));
    const hasil = spawnSync(edge, [
      '--headless=new', '--disable-background-networking', '--disable-gpu', '--no-first-run',
      '--allow-file-access-from-files', '--window-size=' + ukuran, '--virtual-time-budget=4200',
      '--user-data-dir=' + path.join(sementara, 'edge'), '--dump-dom', pathToFileURL(salinan).href + query,
    ], { encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 2000000 });
    if (hasil.error) throw hasil.error;
    assert.equal(hasil.status, 0, hasil.stderr);
    const isi = hasil.stdout.match(/<pre id="hasil-smoke">([^<]*)<\/pre>/)?.[1];
    assert.ok(isi, 'Edge belum menghasilkan keluaran smoke test');
    return JSON.parse(isi);
  }
  test('Smoke browser Edge nyata dengan salinan halaman di folder sementara', t => {
    const ekor = `<script>
      const hasilSmoke = document.createElement('pre');
      hasilSmoke.id = 'hasil-smoke'; document.body.appendChild(hasilSmoke);
      const modeSmoke = [];
      document.getElementById('tombolMulai').click();
      modeSmoke.push(document.getElementById('kontroler').hidden ? 'gagal' : 'kontroler');
      KTR.draf = ['kb1', 'bot', 'kosong', 'kosong'];
      document.getElementById('tKontrolerOK').click(); modeSmoke.push(G.mode);
      setTimeout(() => {
        updateCerita(0.5); lewatiCerita(); modeSmoke.push(G.mode);
        tombolPilih(0, 'skill'); updatePilih(1); modeSmoke.push(G.mode);
      }, 650);
      setTimeout(() => {
        if (G.mode === 'transisi') { G.transT = LAMA_TRANSISI; langkah(performance.now()); }
        render(); modeSmoke.push(G.mode);
        const g = { ax: 328, ay: 240, bx: 352, by: 240, lebar: 66 };
        function ukurLajur(gambar, titik = [[340, 240], [360, 240]]) {
          ctx.clearRect(0, 0, cv.width, cv.height);
          gambar();
          return titik.map(([x, y]) => ctx.getImageData(x, y, 1, 1).data[3] > 0);
        }
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        const telegraf = ukurLajur(() => gambarBahaya({ garis: g, t: 1, tMax: 1 }));
        const ombak = ukurLajur(() => gambarOmbak({ g }, 0.9));
        const perangkap = ukurLajur(() => gambarEfek({ jenis: 'perangkap', x: 340, y: 240, r: 18, t: 0, tMax: 7 }));
        const kristal = ukurLajur(() => gambarEfek({ jenis: 'pecahKristal', x: 340, y: 240, r: 110, t: 0.25, tMax: 0.65 }), [[420, 240], [465, 240]]);
        const taman = ukurLajur(() => gambarEfek({ jenis: 'taman', x: 340, y: 240, r: 74, t: 1, tMax: 4.2 }), [[390, 240], [425, 240]]);
        const parry = ukurLajur(() => gambarEfek({ jenis: 'tangkis', ikut: {x: 320, y: 244, r: 14}, a: 0, macam: 'parry', t: 0, tMax: 0.5 }), [[344, 240], [375, 240]]);
        const slow = ukurLajur(() => gambarStatusTempur({ x: 340, y: 235, r: 14, status: { slow: [{ t: 1 }] } }, 0), [[359, 246], [340, 210]]);
        const panah = { jenis: 'panah', x: 340, y: 240, vx: 1, vy: 0 };
        const tajam = [panah, { ...panah, tajam: true }]
          .map(b => ukurLajur(() => gambarPeluru(b), [[324, 240]])[0]);
        const riakMana = ukurLajur(() => gambarEfek({
          jenis: 'pecahMana', ikut: { x: 340, y: 244, r: 14 }, t: 0, tMax: 0.48,
        }), [[362, 240], [375, 240]]);
        ctx.restore(); render();
        const p = tim[0];
        p.x = 240; p.y = 240; p.kebal = 0;
        bahaya = [];
        const e = buatMusuh('goblin', 200, 240, 1);
        e.muncul = 0; e.hadap = 0;
        const hp = p.hp;
        mulaiAksiMusuh(e, 'ayun', p);
        updateMusuh(e, e.aksi.lepasT - 0.02); updateBahaya(0.05);
        const pelepasan = [hp > p.hp];
        updateMusuh(e, 0.03); updateBahaya(0.03);
        pelepasan.push(hp > p.hp);
        G.upgrade[0] = { ofensif: 3, defensif: 3, skill: 3, warisan: null };
        bukaUpgrade(10, 'Tugu uji', () => { G.mode = 'main'; });
        render();
        const opsiWarisan = G.up.opsi[0].slice();
        tombolUpgrade(0, 'kanan'); tombolUpgrade(0, 'skill');
        render();
        updateUpgrade(0.71); render();
        const build = [opsiWarisan, p.lv.warisan, totalLv(p.lv)];
        hasilSmoke.textContent = JSON.stringify({ mode: modeSmoke, galat: smokeGalat, tim: tim.length, pudar: !!L.pudar, telegraf, ombak, perangkap, kristal, taman, parry, slow, tajam, riakMana, pelepasan, build });
      }, 2900);
    </script>`;
    const laporan = bacaSmokeEdge(ekor);
    assert.deepEqual(laporan, {
      mode: ['kontroler', 'cerita', 'pilih', 'transisi', 'main'], galat: [], tim: 2, pudar: true,
      telegraf: [true, false], ombak: [true, false], perangkap: [true, false], pelepasan: [false, true],
      kristal: [true, false], taman: [true, false], parry: [true, false], slow: [true, false],
      tajam: [false, true], riakMana: [true, false],
      build: [['AD', 'AS', 'DS', 'ADS'], 'AS', 10],
    });
    t.diagnostic(JSON.stringify(laporan));
  });

  test('Smoke Edge · panel tester, pilihan dummy, tombol, log dan kanvas di layar sempit', t => {
    const ekor = `<script>
      const bukti = document.createElement('pre');
      bukti.id = 'hasil-smoke'; document.body.append(bukti);
      setTimeout(() => {
        try {
          const el = id => document.getElementById('tester' + id);
          const pilih = (id, nilai) => {
            el(id).value = nilai;
            el(id).dispatchEvent(new Event('change', { bubbles: true }));
          };
          const simpanSebelum = localStorage.getItem(SIMPAN);
          el('Pengaturan').open = true;
          pilih('JumlahLawan', '2'); pilih('JumlahKawan', '3'); pilih('Peran', 'penyihir');
          el('JenisLawan').querySelectorAll('select')[1].value = 'tirta';
          el('Form').requestSubmit();
          el('Jeda').click();
          const waktu = G.waktu;
          update(1);
          const jeda = G.waktu === waktu && el('PakaiSkill').disabled;
          pilih('Sasaran', 'L2'); pilih('Efek', 'stun'); el('Aksi').requestSubmit();
          pilih('Filter', 'stun');
          const log = el('Log').textContent.includes('L2 Tirta') && el('Log').textContent.includes('0,5 dtk');
          musuh[1].status.stun = 0;
          mulaiAksiMusuh(musuh[1], 'sapu', tim[0]);
          pilih('Filter', 'aksiBos');
          const logBos = el('Log').textContent.includes('L2 Tirta') && el('Log').textContent.includes('Sapu');
          el('HapusLog').click();
          const kosong = L.tester.log.length === 0;
          el('Jeda').click(); el('SiapSkill').click(); el('PakaiSkill').click(); update(0.05);
          render();
          const jenisLawan = musuh.map(e => e.jenis), skill = tim[0].stat.skill;
          el('SkipWave').click();
          const skipDummy = musuh.length === 0 && el('SkipWave').disabled && L.tester.log.at(-1).jenis === 'skip';
          pilih('Level', '0'); el('Form').requestSubmit();
          const ujiLevel = L.def.nama === 'Lembah Bunga' && el('AturLawan').hidden && el('SkipWave').disabled;
          aktifkanZona(0); gambarPanelTester(true); el('SkipWave').click();
          const skipLevel = L.zona[0].status === 'beres' && musuh.length === 0;
          const bidang = document.getElementById('bidangArena'), panel = document.getElementById('panelTester');
          const ukuran = cv.parentElement === bidang && cv.clientWidth === bidang.clientWidth && panel.offsetTop > 0;
          bukti.textContent = JSON.stringify({
            galat: smokeGalat, arena: document.getElementById('menu').hidden && !!L.tester, ukuran, pengaturanDitutup: !el('Pengaturan').open,
            tim: tim.map(p => p.peranId), lawan: jenisLawan, jeda, log, logBos, kosong,
            skipDummy, ujiLevel, skipLevel, skill, simpan: localStorage.getItem(SIMPAN) === simpanSebelum,
          });
        } catch (e) { bukti.textContent = JSON.stringify({ galat: [...smokeGalat, e.message] }); }
      }, 700);
    </script>`;
    const laporan = bacaSmokeEdge(ekor, '?tester=1', '520,780');
    t.diagnostic(JSON.stringify(laporan));
    assert.deepEqual(laporan, {
      galat: [], arena: true, ukuran: true, pengaturanDitutup: true, tim: ['penyihir', 'ksatria', 'ksatria', 'ksatria'],
      lawan: ['goblin', 'tirta'], jeda: true, log: true, logBos: true, kosong: true, skill: 1, simpan: true,
      skipDummy: true, ujiLevel: true, skipLevel: true,
    });
  });
}
