'use strict';
// =====================================================================
// tugu.js — Tugu Segel & arena bos (RENCANA §8 langkah 3), warna pudar per zona, bos kabur.
//
// Alur zona bos (peta punya petak 'T' = tugu, 'K' = dinding kabut, 'X' = tempat bos):
//   L.tuguFase 'padam'   : zona sebelum bos beres → lingkaran di sekitar tugu bercahaya,
//                          "Kumpul di Tugu! (n/m)". Semua pemain yang berdiri harus masuk lingkaran.
//              → semua masuk: dinding kabut menutup (L.arenaTutup), layar upgrade (sekali per level)
//   'menyala'            : tugu menyala warna para pemain (LAMA_NYALA dtk) → kartu nama bos, zona bos aktif
//   'bos'                : pertarungan. Semua tumbang → ulangDariPos membuka arena & kembali 'padam'
//   'pulih'              : bos kalah → tugu bersinar, gelombang warna menyebar dari tugu
// Warna pudar: tiap zona yang belum beres digambar kelabu (komposit 'saturation'); saat beres warnanya
// kembali dalam lingkaran yang melebar (z.pulihT 0→1).
// =====================================================================

const TUGU_R = 2.6 * T;     // jari-jari lingkaran kumpul
const LAMA_NYALA = 1.6;     // animasi tugu menyala sebelum bos bangun
const LAMA_PULIH = 1.3;     // lama gelombang warna kembali
const LAMA_KARTU = 3.2;     // kartu nama bos

const dalamLingkaranTugu = p => !!L.tugu && jarak(p, L.tugu) <= TUGU_R;
const adaJatahTugu = def => !!def.progres && def.progres.akhir > def.progres.awal;
// Zona bos berikutnya yang sedang menunggu tim berkumpul di tugu (−1 = tidak ada).
function zonaTuguMenunggu() {
  if (!L.tugu || L.zonaAktif >= 0) return -1;
  const k = L.zona.findIndex(z => z.status !== 'beres');
  return k >= 0 && L.zona[k].bos ? k : -1;
}

function updateTugu(dt) {
  if (!L.tugu || L.tuguFase !== 'padam') return; // fase menyala → bos diatur rangkaian sinema (mulaiTugu)
  const k = zonaTuguMenunggu();
  if (k < 0 || G.mulaiT > 0) return;
  const hidup = tim.filter(p => !p.tumbang), n = hidup.filter(dalamLingkaranTugu).length;
  L.tuguKumpul = { n, m: hidup.length };
  if (!hidup.length) return;
  if (n === hidup.length) { mulaiTugu(); return; }
  // pesan kumpul selama ada yang sudah di lingkaran (banner lain tidak ditimpa)
  if (n > 0 && (!G.banner || G.banner.tugu)) G.banner = { teks: 'Kumpul di Tugu! (' + n + '/' + hidup.length + ')', t: 0.3, lama: 0.8, tugu: true };
}

function mulaiTugu() {
  L.arenaTutup = true;
  // yang kebetulan berdiri di petak kabut dipindah ke dekat tugu
  for (const p of tim) if (tabrak(p.x, p.y, p.r)) { const q = titikBebasDekat(L.tugu.x, L.tugu.y + T * 1.5, p.r); p.x = q.x; p.y = q.y; }
  // Lendi ikut masuk lingkaran (tidak tertinggal di luar kabut), meloncat ke samping tugu
  if (L.lendi) lendiLoncat(L.tugu.x + T * 1.2, L.tugu.y + T * 1.3);
  if (G.banner && G.banner.tugu) G.banner = null;
  // Rangkaian (sinema.js): kabut naik → [dialog → Tanda bangkit → upgrade → pose] → tugu menyala → bos bangun
  // → [dialog bos] → kartu nama. Bagian [ ] hanya pertama kali; setelah tumbang langsung menyala & bangun.
  const pertama = !L.sudahUpgradeBos, n = L.idx + 1, kz = L.zona.findIndex(z => z.bos);
  // Arena Tester: upgrade tugu hanya bila "Putar cerita" dicentang (untuk melihat cerita + POSE/Tanda), satu pilihan
  // di atas build yang diatur panel. Tanpa centang tester langsung ke bos seperti sebelumnya.
  const tester = !!L.tester, beriJatah = pertama && (tester ? !!L.tester.putarCerita : adaJatahTugu(L.def));
  L.sudahUpgradeBos = true;
  urutan([
    sinema(KABUT_NAIK()),
    pertama && (next => mulaiCerita(CERITA.tugu[n], next)),
    pertama && sinema(TANDA_BANGKIT()),
    beriJatah && (next => {
      let jatah = L.def.progres.akhir;
      if (tester) { // build tester diambil dari tokoh (panel), jatah = build terbesar + 1
        G.upgrade = [0, 1, 2, 3].map(s => salinBuild(pemainSlot(s)?.lv || lvKosong()));
        jatah = Math.max(...G.upgrade.map(totalLv)) + 1;
      }
      G.upgradeSblm = salinUpgrade(G.upgrade);
      bukaUpgrade(jatah, 'Tugu Segel: Tanda bangkit!', () => { G.mode = 'main'; next(); });
    }),
    beriJatah && sinema(POSE()),
    sinema(NYALA()),
    // Lv10 (jebakanGerbang, kelabu.js): tugu tanpa bos penjaga. Pertama kali: kemenangan palsu → ritual di istana → aliran
    // dibelokkan → segel pecah → montase Penjaga. Tester tanpa "Putar cerita" langsung memecahkan segel.
    ...(pertama && L.def.jebakanGerbang ? (tester && !L.tester.putarCerita ? [next => { AKSI_KELABU.segelPecah(); next(); }] : rangkaianJebakan()) : []),
    // dipilih saat langkah ini tiba (boneka Sang Pemudar baru ada setelah segel pecah)
    next => (L.bosTidur ? sinema(BANGUN(kz)) : (nx => { aktifkanZona(kz); L.tuguFase = 'bos'; nx(); }))(next),
    pertama && (next => mulaiCerita(CERITA.bangun[n], next)),
    next => { G.fokus = null; tampilkanKartuBos(L.zona[kz]); next(); },
  ].filter(Boolean));
}

// Semua tumbang saat melawan bos: arena dibuka lagi, tim berkumpul ulang di tugu.
function ulangTugu() {
  if (!L.tugu || L.tuguFase === 'pulih') return;
  L.arenaTutup = false; L.tuguFase = 'padam'; L.tuguT = 0; L.batuNyala = 0;
  siapkanBosTidur(); // bos kembali tidur di arena
}

function bosKalahTugu() {
  if (!L.tugu) return;
  L.tuguFase = 'pulih'; L.tuguT = 0; L.arenaTutup = false;
}

// ---------- kartu nama bos ----------
function tampilkanKartuBos(z) {
  const jenis = z.gelombang[0][0][0], d = MUSUH[jenis];
  G.banner = null;
  G.kartuBos = { nama: d.nama, gelar: d.gelar || '', t: 0 };
}

// ---------- warna pudar per zona ----------
// Tiap petak dimiliki satu zona: zona yang kotaknya memuatnya, atau zona terdekat. Path2D dibuat sekali per level.
function siapkanPudar() {
  L.pudar = null;
  if (typeof Path2D === 'undefined' || !L.zona.length) return;
  const jarakKotak = (z, x, y) => Math.hypot(Math.max(z.x - x, 0, x - (z.x + z.w - 1)), Math.max(z.y - y, 0, y - (z.y + z.h - 1)));
  L.pudar = L.zona.map(() => new Path2D());
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    let k = L.zona.findIndex(z => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h);
    if (k < 0) { let bd = 1e9; L.zona.forEach((z, i) => { const d = jarakKotak(z, x, y); if (d < bd) { bd = d; k = i; } }); }
    L.pudar[k].rect(x * T, y * T, T, T);
  }
}
function updateWarna(dt) {
  for (const z of L.zona) if (z.status === 'beres' && (z.pulihT || 0) < 1) z.pulihT = Math.min(1, (z.pulihT || 0) + dt / LAMA_PULIH);
  if (L.tugu && L.tuguFase === 'pulih') L.tuguT += dt;
  if (G.kartuBos) { G.kartuBos.t += dt; if (G.kartuBos.t > LAMA_KARTU) G.kartuBos = null; }
}
function gambarPudar() {
  if (!L.pudar) return;
  ctx.save();
  ctx.globalCompositeOperation = 'saturation';
  ctx.fillStyle = 'rgba(128,128,128,0.72)';
  L.zona.forEach((z, k) => {
    const pulih = z.status === 'beres' ? (z.pulihT || 0) : 0;
    if (pulih >= 1) return;
    if (pulih <= 0) { ctx.fill(L.pudar[k]); return; }
    // warna kembali dari tugu (zona bos) atau dari tengah zona, dalam lingkaran yang melebar
    const pusat = z.bos && L.tugu ? L.tugu : { x: (z.x + z.w / 2) * T, y: (z.y + z.h / 2) * T };
    const rMaks = Math.hypot(z.w, z.h) * T;
    ctx.save(); ctx.clip(L.pudar[k]);
    ctx.beginPath(); ctx.rect(0, 0, L.w * T, L.h * T); ctx.arc(pusat.x, pusat.y, rMaks * pulih, 0, TAU); ctx.fill('evenodd');
    ctx.restore();
  });
  ctx.restore();
}

// ---------- gambar tugu, lingkaran kumpul, dinding kabut ----------
function gambarLingkaranTugu(wkt) {
  if (!L.tugu) return;
  // batu lingkaran yang sudah menyala (warna para pemain)
  for (let i = 0; i < (L.batuNyala || 0); i++) {
    const s = i / 10 * TAU, p = tim[i % Math.max(1, tim.length)], x = L.tugu.x + Math.cos(s) * TUGU_R, y = L.tugu.y + Math.sin(s) * TUGU_R;
    ctx.fillStyle = p ? WARNA_SLOT[p.slot] : '#fff3a0'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(wkt * 4 + i);
    ctx.beginPath(); ctx.arc(x, y, 13, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(x, y, 7, 5, s, 0, TAU); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const menunggu = L.tuguFase === 'padam' && zonaTuguMenunggu() >= 0;
  if (!menunggu) return;
  const k = 0.5 + 0.5 * Math.sin(wkt * 4);
  ctx.fillStyle = 'rgba(255,240,150,' + (0.1 + 0.08 * k) + ')';
  ctx.beginPath(); ctx.arc(L.tugu.x, L.tugu.y, TUGU_R, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,110,' + (0.6 + 0.35 * k) + ')'; ctx.lineWidth = 3;
  ctx.setLineDash([10, 7]); ctx.lineDashOffset = -wkt * 20;
  ctx.beginPath(); ctx.arc(L.tugu.x, L.tugu.y, TUGU_R, 0, TAU); ctx.stroke();
  ctx.setLineDash([]); ctx.lineDashOffset = 0;
}
function gambarKabut(wkt) {
  if (!L.arenaTutup || !L.kabut) return;
  const naik = L.kabutK == null ? 1 : L.kabutK; // dinding naik dari tanah (sinema KABUT_NAIK)
  for (const q of L.kabut) {
    const x = (q.x + 0.5) * T, y = (q.y + 0.5) * T;
    for (let i = 0; i < 4; i++) {
      const s = wkt * 1.3 + i * 1.7 + q.x * 0.9 + q.y * 0.5;
      ctx.fillStyle = 'rgba(' + (150 + i * 12) + ',' + (150 + i * 12) + ',' + (165 + i * 10) + ',' + (0.55 * naik) + ')';
      ctx.beginPath(); ctx.arc(x + Math.cos(s) * 8, y + Math.sin(s * 1.3) * 7 - i * 3 * naik + (1 - naik) * 12, (13 - i * 2) * (0.3 + 0.7 * naik), 0, TAU); ctx.fill();
    }
  }
}
function gambarTugu(wkt) {
  const { x, y } = L.tugu, f = L.tuguFase;
  const nyala = f === 'menyala' ? clamp(L.tuguT / LAMA_NYALA, 0, 1) : (f === 'bos' || f === 'pulih') ? 1 : 0;
  // sinar warna para pemain saat menyala
  if (nyala > 0) {
    const cahaya = f === 'pulih' ? 0.35 + 0.15 * Math.sin(wkt * 3) : 0.25 + 0.3 * nyala;
    tim.forEach((p, i) => {
      const w = WARNA_SLOT[p.slot], dx = (i - (tim.length - 1) / 2) * 6;
      ctx.fillStyle = w; ctx.globalAlpha = cahaya * (0.6 + 0.4 * Math.sin(wkt * 5 + i));
      ctx.fillRect(x + dx - 3, y - 30 - 160 * nyala, 6, 160 * nyala);
    });
    ctx.globalAlpha = 1;
  }
  // alas & batu
  ctx.fillStyle = 'rgba(30,40,30,0.3)'; ctx.beginPath(); ctx.ellipse(x, y + 12, 18, 6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#8d8a80'; ctx.beginPath(); ctx.ellipse(x, y + 9, 16, 6, 0, 0, TAU); ctx.fill();
  const batu = f === 'pulih' ? '#c9c2ae' : '#a3a3ad';
  ctx.fillStyle = batu; ctx.strokeStyle = 'rgba(40,40,50,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - 9, y + 8); ctx.lineTo(x - 6, y - 34); ctx.lineTo(x, y - 42); ctx.lineTo(x + 6, y - 34); ctx.lineTo(x + 9, y + 8); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x - 6, y - 32, 3, 38);
  if (L.def.sabotase) gambarSabotaseTugu(x, y);
  // rune: kelabu saat padam, bercahaya saat menyala
  const r = 6;
  ctx.beginPath(); ctx.moveTo(x, y - 20 - r); ctx.lineTo(x + r * 0.7, y - 20); ctx.lineTo(x, y - 20 + r); ctx.lineTo(x - r * 0.7, y - 20); ctx.closePath();
  if (nyala > 0) {
    ctx.fillStyle = f === 'pulih' ? '#ffe27a' : '#fffbe0';
    ctx.shadowColor = '#fff3a0'; ctx.shadowBlur = 12 * nyala; ctx.fill(); ctx.shadowBlur = 0;
  } else { ctx.fillStyle = '#6d6d78'; ctx.fill(); }
}

// Bekas sabotase goblin (Level 2): takik kapak di batu, tali melilit, pasak & kapak kecil tertinggal di tanah.
function gambarSabotaseTugu(x, y) {
  ctx.strokeStyle = '#4a4650'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (const [tx, ty, a] of [[-4, -8, 1], [4, -2, -1], [-2, 2, 1]]) {
    ctx.beginPath(); ctx.moveTo(x + tx - 3 * a, ty + y - 3); ctx.lineTo(x + tx, y + ty); ctx.lineTo(x + tx - 3 * a, y + ty + 3); ctx.stroke();
  }
  ctx.strokeStyle = '#a5773f'; ctx.lineWidth = 2.2;
  for (const ty of [-14, -4]) { ctx.beginPath(); ctx.moveTo(x - 9, y + ty + 3); ctx.quadraticCurveTo(x, y + ty - 2, x + 9, y + ty + 3); ctx.stroke(); }
  // tali terulur ke pasak di tanah
  ctx.beginPath(); ctx.moveTo(x + 8, y - 4); ctx.quadraticCurveTo(x + 20, y + 4, x + 30, y + 12); ctx.stroke();
  ctx.fillStyle = '#6a4a2a'; ctx.fillRect(x + 29, y + 8, 3, 8);
  // kapak kecil goblin tergeletak
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 30, y + 14); ctx.lineTo(x - 18, y + 8); ctx.stroke();
  ctx.fillStyle = '#9aa0a8'; ctx.beginPath(); ctx.moveTo(x - 20, y + 5); ctx.lineTo(x - 14, y + 6); ctx.lineTo(x - 17, y + 12); ctx.closePath(); ctx.fill();
}

// ---------- bos kabur (Raja Goblin) ----------
function gambarKabur(f, wkt) {
  const k = f.t / f.tMax, e = f.e;
  const x = f.x + k * 140, y = f.y - Math.abs(Math.sin(k * Math.PI * 3)) * 26 - k * 40;
  ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
  gambarMusuh({ ...e, x, y, muncul: 0, aksi: null, kilat: 0, hidup: true }, wkt);
  if (!f.kata) { ctx.globalAlpha = 1; return; } // kabur lewat adegan dialog: tanpa balon kata
  // balon kata
  ctx.font = 'bold 12px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(f.kata).width + 14, by = y - e.r - 22;
  ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.strokeStyle = 'rgba(60,40,20,0.8)'; ctx.lineWidth = 1.5;
  kotakBulatDunia(x - w / 2, by - 11, w, 22, 9); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#4a2a10'; ctx.fillText(f.kata, x, by);
  ctx.globalAlpha = 1;
}
function kotakBulatDunia(x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// ---------- kartu nama bos (layar) ----------
function gambarKartuBos() {
  const kb = G.kartuBos;
  if (!kb) return;
  const a = clamp(Math.min(kb.t / 0.3, (LAMA_KARTU - kb.t) / 0.4), 0, 1);
  ctx.globalAlpha = a;
  const balik = adaBalik();
  for (const bl of balik ? [false, true] : [false]) {
    diLayar(bl, (lw, lh) => {
      const y = balik ? lh * 0.64 : lh * 0.3, geser = (1 - Math.min(1, kb.t / 0.3)) * -30;
      ctx.font = 'bold 20px system-ui, sans-serif';
      const w = Math.max(ctx.measureText(kb.nama).width, 160) + 50;
      ctx.fillStyle = 'rgba(40,28,20,0.82)'; ctx.strokeStyle = '#e8c25a'; ctx.lineWidth = 2;
      kotakBulat(lw / 2 - w / 2 + geser, y - 26, w, kb.gelar ? 52 : 38, 10); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff3c8'; ctx.fillText(kb.nama, lw / 2 + geser, y - 8);
      if (kb.gelar) { ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#e8c25a'; ctx.fillText(kb.gelar, lw / 2 + geser, y + 13); }
    });
  }
  ctx.globalAlpha = 1;
}
