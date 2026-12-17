'use strict';
// =====================================================================
// bot.js — rekan komputer untuk slot kosong. Bot HANYA menulis IN[slot]
// (vektor seret) seperti jari manusia; aturan permainannya sama.
// Urutan prioritas: keluar dari lingkaran merah → bangkitkan teman →
// lawan musuh (jaga jarak sesuai jangkauan) → ikuti tim.
// =====================================================================

const BOT_JARAK_IKUT = 60;

// Kapan bot "mengetuk 2×" (memakai skill), per jenis skill.
const hitungMusuhDekat = (x, y, r) => musuh.filter(e => e.hidup && e.muncul <= 0 && Math.hypot(e.x - x, e.y - y) < r + e.r).length;
const BOT_SKILL = {
  putar: (p, s) => hitungMusuhDekat(p.x, p.y, s.jarak) >= 2 || musuh.some(e => e.hidup && e.d.bos && jarak(e, p) < s.jarak + e.r),
  hujanPanah: p => { const t = cariTarget(p); return !!t && (t.d.bos || hitungMusuhDekat(t.x, t.y, 90) >= 2); },
  meteor: p => { const t = cariTarget(p); return !!t && (t.d.bos || hitungMusuhDekat(t.x, t.y, 80) >= 2); },
  // Berkah membantu revive jika seseorang sudah dekat, atau Penyembuh hampir sampai.
  berkah: (p, s) => {
    const r = s.jarak * Math.sqrt(p.kuat.skill);
    const dekat = tim.filter(q => jarak(p, q) <= r && batasTempurBebas(p, q));
    if (dekat.some(q => q.tumbang && q.bangkit < 1 - ATURAN_REGULER.berkahBangkit.tambah &&
      tim.some(a => !a.tumbang && jarak(a, q) < a.r + q.r + JARAK_BANGKIT + (a === p ? 30 : 0) &&
        batasTempurBebas(a, q)))) return true;
    if (dekat.some(q => q !== p && !q.tumbang && q.hp < q.hpMax * 0.65)) return true;
    return p.fitur.has('berkahPerisai') && dekat.some(q => q !== p && !q.tumbang && hitungMusuhDekat(q.x, q.y, 70) >= 1);
  },
};

// Jalan memutari penghalang: peta jarak BFS (4 arah) dari petak sasaran, dihitung ulang tiap 0,5 dtk per bot.
// Hasil: arah ke tengah petak tetangga yang lebih dekat ke sasaran (null = tak ada jalan / sudah sepetak).
function arahJalan(p, tx, ty, dt) {
  const j = p.botJalan = p.botJalan || { t: 0, peta: null, kx: -1, ky: -1 };
  const kx = Math.floor(tx / T), ky = Math.floor(ty / T);
  j.t -= dt;
  if (j.t <= 0 || kx !== j.kx || ky !== j.ky) {
    j.t = 0.5; j.kx = kx; j.ky = ky;
    j.peta = petaJarak(kx, ky);
  }
  const w = L.w, px = Math.floor(p.x / T), py = Math.floor(p.y / T), d0 = j.peta[px + py * w];
  if (d0 <= 0) return null;
  let tuju = null, bd = d0;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = px + dx, ny = py + dy, d = j.peta[nx + ny * w];
    if (nx >= 0 && ny >= 0 && nx < w && ny < L.h && d >= 0 && d < bd) { bd = d; tuju = [nx, ny]; }
  }
  return tuju && [(tuju[0] + 0.5) * T - p.x, (tuju[1] + 0.5) * T - p.y];
}

function botArah(v, dx, dy, kuat) {
  const d = Math.hypot(dx, dy) || 1;
  v.mx = dx / d * (kuat || 1); v.my = dy / d * (kuat || 1);
}

function botHindari(p, v, dx, dy, dt, z) {
  botArah(v, dx, dy);
  if (z) {
    const a = Math.atan2(dy, dx), langkah = T / 4;
    const r = z.garis ? p.r + 12 : p.r * 2 + 12;
    let keluar = null, pendek = z.garis ? 144 : 2 * (z.r + r);
    // Arah yang bebas untuk satu langkah bisa berakhir di sudut tertutup.
    // Pilih arah yang betul-betul keluar dari area sebelum mencapai dinding.
    for (const i of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8]) {
      const sudut = a + i * Math.PI / 8, x = Math.cos(sudut), y = Math.sin(sudut);
      for (let d = langkah; d <= pendek; d += langkah) {
        const tx = p.x + x * d, ty = p.y + y * d;
        if (tabrak(tx, ty, p.r)) break;
        if (!dalamBahaya(z, tx, ty, r)) {
          keluar = [x, y]; pendek = d - langkah;
          break;
        }
      }
    }
    if (keluar) {
      [v.mx, v.my] = keluar;
      p.botMacet.t = p.botMacet.belok = 0;
      return;
    }
  }
  const jarakCek = T / 2, bebas = (x, y) => jalanLurusBebas(p, p.x + x * jarakCek, p.y + y * jarakCek);
  if (!bebas(v.mx, v.my)) {
    // Bila arah menjauh terhalang, cari pijakan menyamping sebelum terpojok di dinding.
    const a = Math.atan2(dy, dx);
    for (const geser of [Math.PI / 4, -Math.PI / 4, Math.PI / 2, -Math.PI / 2]) {
      const x = Math.cos(a + geser), y = Math.sin(a + geser);
      if (!bebas(x, y)) continue;
      v.mx = x; v.my = y;
      p.botMacet.t = p.botMacet.belok = 0;
      return;
    }
  }
  botCekMacet(p, v, dt);
}

// Titik yang diikuti bot: pemain manusia pertama yang masih berdiri;
// bila semua manusia tumbang / tak ada manusia, tujuan tim berikutnya.
function botPemimpin(p) {
  for (const q of tim) if (!q.bot && !q.tumbang) return q;
  return tujuanTim(p);
}

function botUpdate(p, dt) {
  const v = IN[p.slot];
  v.mx = 0; v.my = 0;
  if (p.tumbang) return;
  const sk = p.sk;
  if (sk && p.skillCd <= 0 && BOT_SKILL[sk.jenis] && BOT_SKILL[sk.jenis](p, sk)) v.skill = true;
  p.botMacet = p.botMacet || { x: p.x, y: p.y, t: 0, sisi: 1 };

  // 1. hindari telegraf
  for (const z of bahaya) {
    if (z.garis) { // jalur ombak: menyingkir tegak lurus jalur
      if (!dalamBahaya(z, p.x, p.y, p.r + 12)) continue;
      const g = z.garis, gx = g.bx - g.ax, gy = g.by - g.ay, sisi = (p.x - g.ax) * gy - (p.y - g.ay) * gx >= 0 ? 1 : -1;
      return botHindari(p, v, gy * sisi, -gx * sisi, dt, z);
    }
    const dx = p.x - z.x, dy = p.y - z.y, d = Math.hypot(dx, dy);
    if (d < z.r + p.r + 6) {
      if (d >= 1) return botHindari(p, v, dx, dy, dt, z);
      // telegraf tepat di bawah badan (akar rawa): keluar ke arah tujuan (kunang-kunang saat padam), bukan selalu ke kanan
      const tuju = L.padam ? botLentera(p) : L.uap ? botTuas(p) : L.mataBadai ? botMataBadai(p) : L.jantung ? botJantung(p) : null;
      return tuju ? botHindari(p, v, tuju.x - p.x, tuju.y - p.y, dt, z) : botHindari(p, v, p.botMacet.sisi || 1, 0, dt, z);
    }
  }
  // 1b. air akan pasang: keluar dari pasir basah lebih dulu
  if (L.pasang && L.pasang.fase === 'tanda' && diPasirPasang(p)) {
    const q = daratDekat(p, true);
    if (q) { botArah(v, q.x - p.x, q.y - p.y); return botCekMacet(p, v, dt); }
  }
  // 1c. badai pasir (gurun.js): berlindung di balik pilar/batu. Badai Senja selalu; badai biasa saat nyawa < 60%.
  const teduh = L.badai ? botBerlindung(p) : null;
  if (teduh) {
    const a = pandangBebas(p, teduh) ? null : arahJalan(p, teduh.x, teduh.y, dt);
    if (a) botArah(v, a[0], a[1]); else if (Math.hypot(teduh.x - p.x, teduh.y - p.y) > 4) botArah(v, teduh.x - p.x, teduh.y - p.y);
    return botCekMacet(p, v, dt);
  }
  // 1d. Beringin memadamkan cahaya (rawa.js): nyalakan lagi sarang kunang-kunang di arena;
  //     Perisai Uap Goblinator (benteng.js): tarik tuas arena; Mata Badai Fajar (awan.js): berkumpul di lingkaran tenang
  const lentera = L.padam ? botLentera(p) : L.uap ? botTuas(p) : L.mataBadai ? botMataBadai(p) : L.jantung ? botJantung(p) : null;
  if (lentera) {
    const a = pandangBebas(p, lentera) && jalanLurusBebas(p, lentera.x, lentera.y) ? null : arahJalan(p, lentera.x, lentera.y, dt);
    if (a) botArah(v, a[0], a[1]); else botArah(v, lentera.x - p.x, lentera.y - p.y);
    return botCekMacet(p, v, dt);
  }
  // 2. bangkitkan teman terdekat yang tumbang
  let tumbang = null, td = 1e9;
  for (const q of tim) if (q.tumbang && q !== p && batasTempurBebas(p, q)) {
    const d = jarak(p, q); if (d < td) { td = d; tumbang = q; }
  }
  if (tumbang && td < 400) {
    if (td > p.r + tumbang.r + JARAK_BANGKIT * 0.6) botArah(v, tumbang.x - p.x, tumbang.y - p.y);
    return botCekMacet(p, v, dt);
  }
  // 3. lawan
  let sasaran = null, sd = 1e9, skorBaik = 1e9;
  for (const e of musuh) {
    if (!e.hidup || e.muncul > 0) continue;
    const d = jarak(p, e), skor = d + (e.kebal ? 2000 : 0); // musuh kebal hanya bila tak ada yang lain
    if (skor < skorBaik) { skorBaik = skor; sd = d; sasaran = e; }
  }
  // musuh jauh tetap didatangi selama zona aktif (mis. Jamur yang berjaga di pojok)
  if (sasaran && (sd < 420 || L.zonaAktif >= 0)) {
    const s = p.sr;
    const ingin = s.jarak > 100 ? s.jarak * 0.7 : sasaran.r + p.r + 8;
    const dx = sasaran.x - p.x, dy = sasaran.y - p.y;
    const lihat = pandangBebas(p, sasaran);
    const berhenti = Math.max(ingin + 12, s.jarak + sasaran.r - 8);
    const maju = sd > berhenti ? (sd - berhenti) / sd : 0;
    // Cek jalan hanya sampai jarak serang, bukan sampai ke petak yang ditempati musuh.
    const jalan = maju > 0 && lihat && sd <= 420 && jalanLurusBebas(p, p.x + dx * maju, p.y + dy * maju);
    if (jalan) botArah(v, dx, dy);
    else if (!lihat || sd > 420 || (maju > 0 && (s.jarak <= 100 || sd > s.jarak + sasaran.r))) {
      const a = arahJalan(p, sasaran.x, sasaran.y, dt);
      if (a) botArah(v, a[0], a[1]); else botArah(v, dx, dy);
    }
    // (sudah dalam jangkauan serang → berhenti & menyerang, walau belum di jarak nyaman: mis. tawon di atas air)
    else if (s.jarak > 100 && sd < ingin * 0.45) botArah(v, -dx, -dy);
    else if (Math.abs(sudutBeda(p.hadap, Math.atan2(dy, dx))) > s.kerucut * 0.8) {
      // seretan sangat pendek = hanya berbalik badan, lalu diam lagi untuk menyerang
      botArah(v, dx, dy, 0.15);
    }
    return botCekMacet(p, v, dt);
  }
  // 4. ikuti
  let pm = botPemimpin(p);
  // Tugu Segel menunggu & pemimpin sudah di lingkaran: bot ikut masuk lingkaran (berdiri di sekitar tugu)
  // (tanpa manusia, pemimpin = tujuanTim = tugu itu sendiri, jadi juga di dalam lingkaran)
  const diTugu = zonaTuguMenunggu() >= 0 && pm && dalamLingkaranTugu(pm);
  if (diTugu) pm = { x: L.tugu.x, y: L.tugu.y + T * 1.2 };
  if (pm) {
    // Titik ikut per urutan di antara bot (bukan nomor slot): dulu bot slot 0 mengincar titik tepat di badan
    // pemain manusia di slot lain, jadi terus mendesaknya.
    const ikutManusia = tim.includes(pm) && !pm.bot;
    const off = pm.pelat ? [0, 0] // pelat tekan (gua.js): berdiri tepat di atasnya
      : diTugu ? [[-26, 0], [26, 0], [-26, -26], [26, -26]][p.slot]
      : ikutManusia ? [[-40, 28], [40, 28], [0, 52], [0, -52]][tim.filter(q => q.bot).indexOf(p)]
      : [[0, 0], [-34, 26], [34, 26], [0, 46]][p.slot];
    const tx = pm.x + off[0], ty = pm.y + off[1];
    if (Math.hypot(tx - p.x, ty - p.y) > (pm === p || diTugu || pm.pelat ? 8 : BOT_JARAK_IKUT)) {
      // terhalang (mis. gerbang di sisi lain dinding pada peta bertangga) → cari jalan ke pemimpin. Pandangan bebas belum
      // berarti badan bisa lewat: air / lautan awan (Lv9) tidak menghalangi pandangan, jadi cek juga jalur badan.
      const a = !pandangBebas(p, pm) || !jalanLurusBebas(p, tx, ty) ? arahJalan(p, pm.x, pm.y, dt) : null;
      if (a) botArah(v, a[0], a[1]); else botArah(v, tx - p.x, ty - p.y);
    }
  }
  botCekMacet(p, v, dt);
}

// Kalau ingin jalan tapi tak berpindah (tersangkut pohon), belok ke samping sebentar.
function botCekMacet(p, v, dt) {
  const m = p.botMacet;
  if (Math.hypot(v.mx, v.my) < 0.5) { m.t = 0; m.x = p.x; m.y = p.y; return; }
  if (m.belok > 0) {
    m.belok -= dt;
    const mx = v.mx, my = v.my;
    v.mx = mx * 0.3 - my * m.sisi; v.my = my * 0.3 + mx * m.sisi;
    return;
  }
  m.t += dt;
  if (m.t > 0.5) {
    if (Math.hypot(p.x - m.x, p.y - m.y) < 8) { m.belok = 0.6; m.sisi = Math.random() < 0.5 ? -1 : 1; }
    m.t = 0; m.x = p.x; m.y = p.y;
  }
}
