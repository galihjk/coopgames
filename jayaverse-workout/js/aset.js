// aset.js — memuat gambar + atlas, naskah, dan video latar.
// Dua tingkat: aset BERSAMA (aset/, data/naskah.json: Kak Anti, Bubu, ikon, Ruang Gerbang, Lobi, seruan umum) dimuat
// saat mulai; aset JUDUL (judul/<id>/) baru dimuat setelah judul dipilih, supaya pemain hanya mengunduh cerita yang
// dimainkan. Semua data JSON dimuat dengan fetch, jadi game harus dibuka lewat http(s), bukan file://.
(function () {
  const JW = window.JW = window.JW || {};

  const LEMBAR = { anti: 'kak-anti-pose', bubu: 'bubu', ikon: 'ikon-hud' };   // lembar bersama
  // musik & video bersama; nama lain dicari di folder judul aktif
  const MUSIK_BERSAMA = new Set(['musik-tema', 'musik-menang', 'musik-zona0-lobi']);
  const VIDEO_BERSAMA = new Set(['zona0-lobi-a']);

  const aset = JW.aset = {
    gambar: {},      // nama lembar -> Image
    kotak: {},       // nama lembar -> { sprite: [x,y,w,h] }
    potret: null,    // avatar bulat Kak Anti
    naskah: {},      // id -> { tokoh, teks, rasa }
    namaTokoh: {},
    video: {},       // alamat klip -> [HTMLVideoElement, HTMLVideoElement] (dibuat sekali)
    judulAktif: null,
  };
  let naskahBersama = {}, tokohBersama = {};

  function muatGambar(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error('Gagal memuat ' + src));
      img.src = src;
    });
  }

  async function muatJSON(src) {
    const r = await fetch(src);
    if (!r.ok) throw new Error('Gagal memuat ' + src);
    return r.json();
  }

  const muatLembar = (dir, lembar) => Object.entries(lembar).map(async ([kunci, nama]) => {
    const [img, js] = await Promise.all([muatGambar(`${dir}${nama}.png`), muatJSON(`${dir}${nama}.json`)]);
    aset.gambar[kunci] = img;
    aset.kotak[kunci] = js.pose || js.sprite;
  });
  // baris naskah diberi .dir = folder tempat MP3-nya (aset/ atau judul/<id>/)
  const tandai = (n, dir) => { const m = {}; for (const b of n.baris) m[b.id] = { ...b, dir }; return m; };

  aset.muat = async function () {
    const kerja = muatLembar('aset/gambar/', LEMBAR);
    kerja.push(muatGambar('aset/gambar/kak-anti-potret.png').then(i => { aset.potret = i; }));
    kerja.push(muatJSON('data/naskah.json').then(n => {
      tokohBersama = n.tokoh; naskahBersama = tandai(n, 'aset/');
      aset.namaTokoh = { ...tokohBersama }; aset.naskah = { ...naskahBersama };
    }));
    await Promise.all(kerja);
  };

  function muatSkrip(src) {
    return new Promise((res, rej) => {
      const el = document.createElement('script');
      el.src = src; el.onload = res; el.onerror = () => rej(new Error('Gagal memuat ' + src));
      document.head.appendChild(el);
    });
  }

  // Muat satu judul: alur.js (mendaftarkan diri ke JW.judul), atlas & gambar, naskah, lalu mulai unduh klip awalnya.
  aset.muatJudul = async function (id) {
    if (aset.judulAktif === id) return JW.judul.aktif;
    const dir = `judul/${id}/`;
    if (!JW.judul.terdaftar[id]) await muatSkrip(dir + 'alur.js');
    const def = JW.judul.terdaftar[id];
    if (!def) throw new Error('Judul tidak terdaftar: ' + id);
    def.dir = dir;
    // buang sisa judul sebelumnya (nama lembar/ID naskah boleh sama antar-judul)
    const lama = aset.judulAktif && JW.judul.terdaftar[aset.judulAktif];
    if (lama) {
      Object.keys(lama.lembar || {}).forEach(k => { delete aset.gambar[k]; delete aset.kotak[k]; });
      Object.keys(lama.gambarLepas || {}).forEach(k => { delete aset[k]; });
    }
    const kerja = muatLembar(dir + 'gambar/', def.lembar || {});
    for (const [k, f] of Object.entries(def.gambarLepas || {})) kerja.push(muatGambar(dir + 'gambar/' + f).then(i => { aset[k] = i; }));
    kerja.push(muatJSON(dir + 'naskah.json').then(n => {
      aset.namaTokoh = { ...tokohBersama, ...n.tokoh };
      aset.naskah = { ...naskahBersama, ...tandai(n, dir) };
    }));
    await Promise.all(kerja);
    if (!def.alur) def.alur = def.buat(JW.judul.alat);
    aset.judulAktif = id; JW.judul.aktif = def;
    (def.klipAwal || []).forEach(k => aset.videoKlip(k).forEach(v => v.load()));
    return def;
  };

  const dirJudul = () => (JW.judul && JW.judul.aktif ? JW.judul.aktif.dir : 'aset/');
  aset.urlMusik = nama => (MUSIK_BERSAMA.has(nama) ? 'aset/' : dirJudul()) + `musik/${nama}.mp3`;
  aset.urlVideo = nama => (VIDEO_BERSAMA.has(nama) ? 'aset/' : dirJudul()) + `video/${nama}.mp4`;
  aset.urlSuara = id => ((aset.naskah[id] && aset.naskah[id].dir) || 'aset/') + `suara/${id}.mp3`;

  // Video latar per zona. Dua elemen per klip supaya sambungan loop bisa disilang-pudar.
  // Elemen ditempel ke halaman (kotak 2 px nyaris transparan), bukan dibiarkan lepas: browser bisa menunda memuat
  // atau menghentikan video bisu yang tidak ada di halaman/tidak terlihat, dan hasilnya latar hitam.
  aset.KLIP = ['zona0-lobi-a'];   // klip bersama; klip awal judul ada di data judulnya (klipAwal)
  function gudang() {
    let g = document.getElementById('gudangVideo');
    if (!g) {
      g = document.createElement('div'); g.id = 'gudangVideo';
      g.style.cssText = 'position:fixed;left:0;bottom:0;width:2px;height:2px;overflow:hidden;opacity:0.01;pointer-events:none;z-index:-1';
      document.body.appendChild(g);
    }
    return g;
  }
  aset.videoKlip = function (nama) {
    const url = aset.urlVideo(nama);
    if (!aset.video[url]) {
      const buat = () => {
        const v = document.createElement('video');
        v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
        v.style.cssText = 'width:2px;height:2px';
        v.src = url;
        v.dataset.coba = '0';
        gudang().appendChild(v);
        return v;
      };
      aset.video[url] = [buat(), buat()];
    }
    return aset.video[url];
  };
  // Muat ulang klip yang gagal/macet (dipanggil dunia.js). Cache-buster supaya tidak memakai respons rusak.
  aset.cobaUlangVideo = function (v) {
    const n = +v.dataset.coba + 1; v.dataset.coba = String(n);
    const dasar = v.src.split('?')[0];
    v.src = dasar + '?coba=' + n; v.load();
  };
  // Mulai mengunduh klip bersama sejak awal (tanpa menunggu), supaya sudah siap saat zonanya tiba.
  aset.siapkanVideo = function () { aset.KLIP.forEach(k => aset.videoKlip(k).forEach(v => v.load())); };

  // Gambar satu sprite dari atlas. (x, y) = titik jangkar; jangkar 'bawah' = tengah bawah, 'tengah' = pusat.
  aset.sprite = function (ctx, lembar, nama, x, y, tinggi, opsi = {}) {
    const k = aset.kotak[lembar] && aset.kotak[lembar][nama];
    const img = aset.gambar[lembar];
    if (!k || !img) return null;
    let [sx, sy, sw, sh] = k;
    const h0 = tinggi, w = sw * h0 / sh;
    let dy = opsi.jangkar === 'tengah' ? y - h0 / 2 : y - h0, h = h0;
    // potongAtas: buang bagian atas sprite (pecahan 0..1), mis. telur di punggung kepiting setelah telurnya jatuh
    if (opsi.potongAtas) { const f = opsi.potongAtas; sy += sh * f; sh *= 1 - f; dy += h0 * f; h = h0 * (1 - f); }
    // potongBawah: buang bagian bawah sprite, mis. telur di cakar elang saat elang belum/tidak membawa telur
    if (opsi.potongBawah) { const f = opsi.potongBawah; sh *= 1 - f; h *= 1 - f; }
    ctx.save();
    if (opsi.alpha != null) ctx.globalAlpha *= opsi.alpha;
    if (opsi.cermin) {
      ctx.translate(x, 0); ctx.scale(-1, 1);
      ctx.drawImage(img, sx, sy, sw, sh, -w / 2, dy, w, h);
    } else {
      ctx.drawImage(img, sx, sy, sw, sh, x - w / 2, dy, w, h);
    }
    ctx.restore();
    return { w, h };
  };

  aset.teksBersih = t => t.replace(/\[[^\]]*\]\s*/g, '').trim();
})();
