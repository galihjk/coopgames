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
    const p = tim[0], e = buatMusuh('goblin', 1357, 365, 1);
    p.x = 1138; p.y = 242; e.muncul = 0;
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
    const p = tim[0], e = buatMusuh('goblin', 1357, 365, 1);
    p.x = 1138; p.y = 242; p.hadap = Math.atan2(e.y - p.y, e.x - p.x); e.muncul = 0;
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

for (const [awal, akhir, hpBaru, jumlahBaru, dmgLama, dmgBaru] of [
  [4, 1, 46, 3, 1.4, 1], [1, 4, 287, 7, 1, 1.4],
]) {
  test('A7 · perubahan ' + awal + ' → ' + akhir + ' anggota berlaku saat gelombang baru lahir', () => {
    buatGame()(`
      const susunan = n => ['kb1', ...Array.from({length: 3}, (_, i) => i < n - 1 ? 'bot' : 'kosong')];
      G.kontrol = susunan(${awal}); G.kesulitan = 'sulit';
      segarkanSlot(); resetUpgrade(); mulaiLevel(false);
      L.zona[1].gelombang = [[['goblin', 4]], [['goblin', 4]]];
      aktifkanZona(1); updateAlur(1.21);
      const p = tim[0], e = musuh[0];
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

function simulasiBot(level, nama, jumlah, benih) {
  const run = buatGame(benih);
  return run(`(() => {
    G.levelIdx = ${level}; G.kesulitan = '${nama}';
    G.kontrol = Array.from({ length: 4 }, (_, s) => s < ${jumlah} ? 'bot' : 'kosong');
    segarkanSlot(); resetUpgrade(); mulaiLevel(false);
    let n = 0, wipe = 0, kalah = false;
    for (; n < 43200 && G.mode !== 'akhir'; n++) {
      maju(1000 / 60); update(1 / 60);
      assert.ok(tim.every(p => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.hp)));
      if (G.kalahT > 0 && !kalah) wipe++;
      kalah = G.kalahT > 0;
    }
    return { tamat: G.mode === 'akhir', detik: (n / 60).toFixed(1), wipe };
  })()`);
}

test('Navigasi · Hutan Gugur solo dengan benih 3110 serta tiga benih tambahan', t => {
  const gagal = [];
  for (const benih of [3110, 3111, 3117, 3129]) {
    const hasil = simulasiBot(1, 'mudah', 1, benih);
    t.diagnostic('Benih ' + benih + ' · ' + hasil.detik + ' dtk · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
    if (!hasil.tamat) gagal.push(benih);
  }
  assert.deepEqual(gagal, []);
});

if (process.argv.includes('--matriks')) {
  test('Matriks 36 kombinasi bot dari audit', t => {
    const gagal = [];
    const kesulitan = ['mudah', 'normal', 'sulit'];
    for (const level of [0, 1, 2]) for (const [i, nama] of kesulitan.entries()) for (const jumlah of [1, 2, 3, 4]) {
      const benih = 3000 + 100 * level + 10 * jumlah + i;
      const hasil = simulasiBot(level, nama, jumlah, benih);
      const namaSkenario = 'Lv' + (level + 1) + ' ' + nama + ' ' + jumlah + ' bot · benih ' + benih;
      t.diagnostic(namaSkenario + ' · ' + hasil.detik + ' dtk · wipe ' + hasil.wipe + ' · ' + (hasil.tamat ? 'tamat' : 'batas waktu'));
      if (!hasil.tamat) gagal.push(namaSkenario);
    }
    assert.deepEqual(gagal, []);
  });
}

if (process.argv.includes('--edge')) {
  test('Smoke browser Edge nyata dengan salinan halaman di folder sementara', t => {
    const edge = process.env.EDGE_EXE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
    const sementara = fs.mkdtempSync(path.join(os.tmpdir(), 'empat-penjuru-smoke-'));
    const salinan = path.join(sementara, 'smoke.html');
    const kepala = '<base href="' + pathToFileURL(halaman).href + '"><script>' +
      'window.smokeGalat=[];addEventListener("error",e=>smokeGalat.push(e.message||"resource"));' +
      'addEventListener("unhandledrejection",e=>smokeGalat.push(String(e.reason)));</script>';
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
        function ukurLajur(gambar) {
          ctx.clearRect(0, 0, cv.width, cv.height);
          gambar();
          return [340, 360].map(x => ctx.getImageData(x, 240, 1, 1).data[3] > 0);
        }
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        const telegraf = ukurLajur(() => gambarBahaya({ garis: g, t: 1, tMax: 1 }));
        const ombak = ukurLajur(() => gambarOmbak({ g }, 0.9));
        ctx.restore(); render();
        hasilSmoke.textContent = JSON.stringify({ mode: modeSmoke, galat: smokeGalat, tim: tim.length, pudar: !!L.pudar, telegraf, ombak });
      }, 2900);
    </script>`;
    fs.writeFileSync(salinan, html.replace('<head>', '<head>' + kepala).replace('</body>', ekor + '</body>'));
    const hasil = spawnSync(edge, [
      '--headless=new', '--disable-background-networking', '--disable-gpu', '--no-first-run',
      '--allow-file-access-from-files', '--window-size=960,480', '--virtual-time-budget=4200',
      '--user-data-dir=' + path.join(sementara, 'edge'), '--dump-dom', pathToFileURL(salinan).href,
    ], { encoding: 'utf8', windowsHide: true, timeout: 30000, maxBuffer: 2000000 });
    if (hasil.error) throw hasil.error;
    assert.equal(hasil.status, 0, hasil.stderr);
    const isi = hasil.stdout.match(/<pre id="hasil-smoke">([^<]*)<\/pre>/)?.[1];
    assert.ok(isi, 'Edge belum menghasilkan keluaran smoke test');
    const laporan = JSON.parse(isi);
    assert.deepEqual(laporan, {
      mode: ['kontroler', 'cerita', 'pilih', 'transisi', 'main'], galat: [], tim: 2, pudar: true,
      telegraf: [true, false], ombak: [true, false],
    });
    t.diagnostic(JSON.stringify(laporan));
  });
}
