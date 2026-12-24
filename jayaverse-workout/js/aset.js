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
    kerja.push(muatJSON('data/naskah.json').then(n => {
      aset.namaTokoh = n.tokoh;
      for (const b of n.baris) aset.naskah[b.id] = b;
    }));
    await Promise.all(kerja);
  };

  // Video latar per zona. Dua elemen per klip supaya sambungan loop bisa disilang-pudar.
  aset.videoKlip = function (nama) {
    if (!aset.video[nama]) {
      const buat = () => {
        const v = document.createElement('video');
        v.src = `aset/video/${nama}.mp4`;
        v.muted = true; v.playsInline = true; v.preload = 'auto';
        return v;
      };
      aset.video[nama] = [buat(), buat()];
    }
    return aset.video[nama];
  };

  // Gambar satu sprite dari atlas. (x, y) = titik jangkar; jangkar 'bawah' = tengah bawah, 'tengah' = pusat.
  aset.sprite = function (ctx, lembar, nama, x, y, tinggi, opsi = {}) {
    const k = aset.kotak[lembar] && aset.kotak[lembar][nama];
    const img = aset.gambar[lembar];
    if (!k || !img) return null;
    const [sx, sy, sw, sh] = k;
    const h = tinggi, w = sw * h / sh;
    const dy = opsi.jangkar === 'tengah' ? y - h / 2 : y - h;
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
