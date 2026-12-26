// main.js — menu, mulai/selesai permainan, jeda, keyboard, subtitle, dan putaran utama.
// Parameter URL ?mulai=S1 langsung ke zona 1, ?judul=<id> memilih judul (untuk pengembangan).
(function () {
  const JW = window.JW = window.JW || {};
  const $ = s => document.querySelector(s);

  const M = JW.main = {
    jumlah: 1, tingkat: 'santai', judul: null, main: false, dijeda: false, asetSiap: false, status: null,
  };

  function statusBaru() {
    return { pemain: [0, 1].map(() => ({ bintang: 5, maks: 5, pulih: 0 })), kerang: 0, gelembung: 0, awan: 0, buah: 0, lolos: 0, kena: 0, hangat: 0.6 };
  }
  M.status = statusBaru();

  function tampil(id) {
    document.querySelectorAll('.lapis').forEach(el => el.classList.toggle('tampil', el.id === id));
  }

  // ---------- Menu judul ----------
  document.querySelectorAll('[data-pemain]').forEach(b => b.onclick = () => {
    M.jumlah = +b.dataset.pemain;
    document.querySelectorAll('[data-pemain]').forEach(x => x.classList.toggle('pilih', x === b));
  });
  document.querySelectorAll('[data-tingkat]').forEach(b => b.onclick = () => {
    M.tingkat = b.dataset.tingkat;
    document.querySelectorAll('[data-tingkat]').forEach(x => x.classList.toggle('pilih', x === b));
  });
  // pilihan judul (buku) dibuat dari judul/daftar.js
  const daftarJudul = JW.DAFTAR_JUDUL || [];
  const judulURL = new URLSearchParams(location.search).get('judul');
  M.judul = (daftarJudul.find(j => j.id === judulURL) || daftarJudul[0] || {}).id || null;
  daftarJudul.forEach(j => {
    const b = document.createElement('button'); b.textContent = j.nama; b.dataset.judul = j.id;
    b.classList.toggle('pilih', j.id === M.judul);
    b.onclick = () => { M.judul = j.id; document.querySelectorAll('[data-judul]').forEach(x => x.classList.toggle('pilih', x === b)); };
    $('#pilihJudul').appendChild(b);
  });
  document.querySelectorAll('[data-kembali]').forEach(b => b.onclick = keMenu);
  $('#tombolKredit').onclick = () => tampil('layarKredit');
  $('#tombolMulai').onclick = () => mulai('kamera');
  $('#tombolSimulasi').onclick = () => mulai('simulasi');
  $('#tombolGagalSimulasi').onclick = () => mulai('simulasi');
  $('#tombolLanjut').onclick = () => setJeda(false);
  $('#tombolJeda').onclick = () => setJeda(true);
  $('#tombolUlang').onclick = () => mulaiPermainan();
  $('#bantuanJeda').appendChild($('#tabelKunci').content.cloneNode(true));

  // musik tema mulai pada sentuhan pertama (aturan autoplay browser)
  window.addEventListener('pointerdown', function pertama() {
    JW.suara.siapkan();
    if (!M.main) JW.suara.musik('musik-tema');
    window.removeEventListener('pointerdown', pertama);
  });

  function pesanMuat(t) { $('#pesanMuat').textContent = t; }

  async function mulai(mode) {
    JW.suara.siapkan();
    tampil('layarMuat'); $('#muatGagal').style.display = 'none';
    try {
      if (!M.asetSiap) { pesanMuat('Memuat gambar dan naskah…'); await JW.aset.muat(); JW.aset.siapkanVideo(); M.asetSiap = true; }
      if (JW.aset.judulAktif !== M.judul) {
        const nama = (daftarJudul.find(j => j.id === M.judul) || {}).nama || M.judul;
        pesanMuat('Memuat petualangan ' + nama + '…');
        await JW.aset.muatJudul(M.judul);
      }
      if (mode === 'kamera') await JW.gerak.mulaiKamera(M.jumlah, pesanMuat);
      else {
        JW.gerak.mulaiSimulasi(M.jumlah);
        pesanMuat('Mode simulasi keyboard. Tahan tombol untuk bergerak:');
        const kotak = $('#layarMuat .kotak');
        kotak.querySelectorAll('.tabelSim, .tombolSim').forEach(e => e.remove());
        const t = $('#tabelKunci').content.cloneNode(true).firstElementChild; t.classList.add('tabelSim');
        const b = document.createElement('button'); b.className = 'utama tombolSim'; b.textContent = 'Mulai';
        kotak.appendChild(t); kotak.appendChild(b);
        await new Promise(r => { b.onclick = r; });
        kotak.querySelectorAll('.tabelSim, .tombolSim').forEach(e => e.remove());
      }
    } catch (e) {
      console.error(e);
      let pesan = e && e.message || String(e);
      if (e && e.name === 'NotAllowedError') pesan = 'Izin kamera ditolak. Izinkan kamera di pengaturan browser, lalu coba lagi.';
      else if (e && e.name === 'NotFoundError') pesan = 'Kamera tidak ditemukan.';
      else if (location.protocol === 'file:') pesan += '\n\nGame ini harus dibuka lewat http (server lokal atau situs), bukan langsung dari file.';
      pesanMuat(pesan); $('#muatGagal').style.display = 'flex';
      JW.gerak.berhenti();
      return;
    }
    try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen(); } catch (e) { /* boleh gagal */ }
    mulaiPermainan();
  }

  function mulaiPermainan() {
    M.status = statusBaru();
    JW.gerak.pemain.forEach(p => { p.langkah = 0; });
    JW.dunia.reset();
    JW.dunia.dalamPermainan = true;
    M.main = true; M.dijeda = false;
    tampil(null);
    $('#tombolJeda').classList.add('tampil');
    const mulaiDari = new URLSearchParams(location.search).get('mulai');
    JW.sesi.mulaiPermainan(mulaiDari);
  }

  M.selesai = function (berikutnya) {
    M.main = false;
    JW.suara.musik('musik-menang', false);
    const pemain = JW.gerak.pemain.filter(p => p.pernah);
    const langkah = pemain.map(p => `Pemain ${p.i + 1}: ${p.langkah} langkah`).join(' · ');
    const total = pemain.reduce((a, p) => a + p.langkah, 0);
    const j = JW.judul.aktif;
    $('#ringkasan').innerHTML = `${langkah}${pemain.length > 1 ? `<br>Total tim: ${total} langkah` : ''}` +
      (j && j.ringkasan ? '<br>' + j.ringkasan(M.status) : '');
    $('#judulSelesai').textContent = berikutnya ? 'Akhir prototipe' : 'Petualangan selesai!';
    $('#lanjutan').textContent = berikutnya ? `Petualangan berlanjut ke ${berikutnya} di versi berikutnya.` : '';
    $('#tombolJeda').classList.remove('tampil');
    tampil('layarSelesai');
  };

  function keMenu() {
    JW.sesi.hentikan();
    JW.suara.setJeda(false);
    JW.gerak.berhenti();
    JW.dunia.reset();
    JW.dunia.dalamPermainan = false; JW.dunia.jedaVideo = false;
    M.main = false; M.dijeda = false;
    $('#tombolJeda').classList.remove('tampil');
    JW.suara.musik('musik-tema');
    tampil('layarJudul');
  }

  function setJeda(b) {
    if (!M.main || M.dijeda === b) return;
    M.dijeda = b;
    JW.suara.setJeda(b);
    JW.dunia.jedaVideo = b;
    tampil(b ? 'layarJeda' : null);
    if (!b && !JW.suara.sedang) JW.suara.sela('G-LANJUT-1');
  }

  // ---------- Keyboard ----------
  window.addEventListener('keydown', e => {
    if (JW.gerak.KUNCI_SIM && JW.gerak.KUNCI_SIM.has(e.code)) { JW.gerak.tombol.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault(); }
    if (e.repeat) return;
    if (e.code === 'Space') { e.preventDefault(); if (M.main) setJeda(!M.dijeda); }
    else if (e.code === 'Escape' && M.main && !M.dijeda) setJeda(true);
    else if (e.code === 'KeyT') JW.dunia.uji = !JW.dunia.uji;
    else if (e.code === 'Enter' && M.main) JW.sesi.lewatiKalibrasi = true;
  });
  window.addEventListener('keyup', e => JW.gerak.tombol.delete(e.code));
  window.addEventListener('blur', () => JW.gerak.tombol.clear());

  // gerakan orang yang belum ikut bermain diabaikan
  const boleh = p => M.main && !M.dijeda && p.ikut;
  JW.gerak.onLangkah = p => { if (boleh(p)) JW.sesi.saatLangkah(p); };
  JW.gerak.onKayuh = p => { if (boleh(p)) JW.sesi.saatKayuh(p); };
  JW.gerak.onKepak = p => { if (boleh(p)) JW.sesi.saatKepak(p); };
  JW.gerak.onLempar = p => { if (boleh(p)) JW.sesi.saatLempar(p); };
  JW.gerak.onPanjat = p => { if (boleh(p)) JW.sesi.saatPanjat(p); };
  JW.gerak.onGabung = p => { if (M.main) JW.sesi.saatGabung(p); };
  JW.gerak.onKeluar = p => { if (M.main) JW.sesi.saatKeluar(p); };

  // ---------- Subtitle ----------
  const sub = $('#subtitle'), subKanvas = sub.querySelector('canvas'), subCtx = subKanvas.getContext('2d');
  let subId = null;
  function updateSubtitle() {
    const s = M.main ? JW.suara.sedang : null;
    const id = s ? s.id : null;
    if (id === subId) return;
    subId = id;
    sub.classList.toggle('tampil', !!s);
    if (!s) return;
    sub.querySelector('.nama').textContent = JW.aset.namaTokoh[s.tokoh] || '';
    sub.querySelector('.teks').textContent = s.teks;
    subCtx.clearRect(0, 0, 112, 112);
    if (s.tokoh === 'A' && JW.aset.potret) subCtx.drawImage(JW.aset.potret, 0, 0, 112, 112);
    else if (s.tokoh === 'B') { subCtx.fillStyle = '#bfefff'; subCtx.fillRect(0, 0, 112, 112); JW.aset.sprite(subCtx, 'bubu', 'senang', 56, 56, 84, { jangkar: 'tengah' }); }
    else if (JW.judul.aktif && JW.judul.aktif.potret) JW.judul.aktif.potret(subCtx, s.tokoh, JW.aset);
  }

  // ---------- Putaran utama ----------
  const canvas = $('#layar');
  JW.dunia.init(canvas);
  let tAkhir = performance.now(), kunciSilang = false;
  function putar(now) {
    const dt = Math.min(0.05, (now - tAkhir) / 1000); tAkhir = now;
    JW.gerak.update(now, dt);
    if (M.main) {
      // jeda dengan menyilangkan tangan di dada ±2 detik (harus dilepas dulu sebelum bisa dipakai lagi)
      const silang = JW.gerak.mode === 'kamera' && JW.gerak.aktif().some(p => p.tSilang > 2);
      if (silang && !kunciSilang) { kunciSilang = true; setJeda(!M.dijeda); }
      if (!JW.gerak.aktif().some(p => p.silang)) kunciSilang = false;
      if (!M.dijeda) { JW.sesi.update(dt); JW.dunia.update(dt); }
    }
    JW.suara.update(dt);
    if (JW.dunia.dalamPermainan) {
      JW.dunia.gambar(M.dijeda ? 0 : dt);
      // tombol jeda di bawah panel kamera
      const w = JW.dunia.W * 0.16, h = w / (JW.gerak.aspek || 4 / 3);
      const tj = $('#tombolJeda'); tj.style.top = (JW.dunia.H * 0.018 + h + JW.dunia.H * 0.045) + 'px'; tj.style.right = (JW.dunia.W * 0.012) + 'px';
    }
    updateSubtitle();
    requestAnimationFrame(putar);
  }
  requestAnimationFrame(putar);
})();
