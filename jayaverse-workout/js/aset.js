// aset.js — memuat gambar + atlas, naskah, dan video latar.
// Semua data JSON dimuat dengan fetch, jadi game harus dibuka lewat http(s), bukan file://.
(function () {
  const JW = window.JW = window.JW || {};

  const LEMBAR = {
    anti: 'kak-anti-pose', bubu: 'bubu', pantai: 'zona-pantai-laut', bakau: 'zona-bakau-langit',
    savana: 'zona-savana-gunung', ikon: 'ikon-hud',
  };

  const aset = JW.aset = {
    gambar: {},      // nama lembar -> Image
    kotak: {},       // nama lembar -> { sprite: [x,y,w,h] }
    potret: null,    // avatar bulat Kak Anti
    naskah: {},      // id -> { tokoh, teks, rasa }
    namaTokoh: {},
    video: {},       // nama klip -> HTMLVideoElement (dibuat sekali)
  };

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

  aset.muat = async function () {
    const kerja = Object.entries(LEMBAR).map(async ([kunci, nama]) => {
      const [img, js] = await Promise.all([muatGambar(`aset/gambar/${nama}.png`), muatJSON(`aset/gambar/${nama}.json`)]);
      aset.gambar[kunci] = img;
      aset.kotak[kunci] = js.pose || js.sprite;
    });
    kerja.push(muatGambar('aset/gambar/kak-anti-potret.png').then(i => { aset.potret = i; }));
    kerja.push(muatGambar('aset/gambar/ratu-naga.png').then(i => { aset.ratu = i; }));
    kerja.push(muatJSON('data/naskah.json').then(n => {
      aset.namaTokoh = n.tokoh;
      for (const b of n.baris) aset.naskah[b.id] = b;
    }));
    await Promise.all(kerja);
  };

  // Video latar per zona. Dua elemen per klip supaya sambungan loop bisa disilang-pudar.
  // Elemen ditempel ke halaman (kotak 2 px nyaris transparan), bukan dibiarkan lepas: browser bisa menunda memuat
  // atau menghentikan video bisu yang tidak ada di halaman/tidak terlihat, dan hasilnya latar hitam.
  aset.KLIP = ['zona0-lobi-a', 'zona1-pantai-a', 'zona2-karang-a', 'zona3-bakau-a'];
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
    if (!aset.video[nama]) {
      const buat = () => {
        const v = document.createElement('video');
        v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
        v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
        v.style.cssText = 'width:2px;height:2px';
        v.src = `aset/video/${nama}.mp4`;
        v.dataset.coba = '0';
        gudang().appendChild(v);
        return v;
      };
      aset.video[nama] = [buat(), buat()];
    }
    return aset.video[nama];
  };
  // Muat ulang klip yang gagal/macet (dipanggil dunia.js). Cache-buster supaya tidak memakai respons rusak.
  aset.cobaUlangVideo = function (v) {
    const n = +v.dataset.coba + 1; v.dataset.coba = String(n);
    const dasar = v.src.split('?')[0];
    v.src = dasar + '?coba=' + n; v.load();
  };
  // Mulai mengunduh semua klip sejak awal (tanpa menunggu), supaya sudah siap saat zonanya tiba.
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
