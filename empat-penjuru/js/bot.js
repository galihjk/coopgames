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
  berkah: (p, s) => tim.some(q => q.tumbang && jarak(p, q) < s.jarak) ||
    tim.filter(q => !q.tumbang && q.hp < q.hpMax * 0.6 && jarak(p, q) < s.jarak).length >= 2,
};

function botArah(v, dx, dy, kuat) {
  const d = Math.hypot(dx, dy) || 1;
  v.mx = dx / d * (kuat || 1); v.my = dy / d * (kuat || 1);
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
  const sk = p.d.skill;
  if (sk && p.skillCd <= 0 && BOT_SKILL[sk.jenis] && BOT_SKILL[sk.jenis](p, sk)) v.skill = true;
  p.botMacet = p.botMacet || { x: p.x, y: p.y, t: 0, sisi: 1 };

  // 1. hindari telegraf
  for (const z of bahaya) {
    const dx = p.x - z.x, dy = p.y - z.y, d = Math.hypot(dx, dy);
    if (d < z.r + p.r + 6) {
      if (d < 1) botArah(v, 1, 0); else botArah(v, dx, dy);
      return botCekMacet(p, v, dt);
    }
  }
  // 2. bangkitkan teman terdekat yang tumbang
  let tumbang = null, td = 1e9;
  for (const q of tim) if (q.tumbang && q !== p) { const d = jarak(p, q); if (d < td) { td = d; tumbang = q; } }
  if (tumbang && td < 400) {
    if (td > p.r + tumbang.r + JARAK_BANGKIT * 0.6) botArah(v, tumbang.x - p.x, tumbang.y - p.y);
    return botCekMacet(p, v, dt);
  }
  // 3. lawan
  let sasaran = null, sd = 1e9;
  for (const e of musuh) {
    if (!e.hidup || e.muncul > 0) continue;
    const d = jarak(p, e);
    if (d < sd) { sd = d; sasaran = e; }
  }
  if (sasaran && sd < 420) {
    const s = p.d.serang;
    const ingin = s.jarak > 100 ? s.jarak * 0.7 : sasaran.r + p.r + 8;
    const dx = sasaran.x - p.x, dy = sasaran.y - p.y;
    if (sd > ingin + 12 || !pandangBebas(p, sasaran)) botArah(v, dx, dy);
    else if (s.jarak > 100 && sd < ingin * 0.45) botArah(v, -dx, -dy);
    else if (Math.abs(sudutBeda(p.hadap, Math.atan2(dy, dx))) > s.kerucut * 0.8) {
      // seretan sangat pendek = hanya berbalik badan, lalu diam lagi untuk menyerang
      botArah(v, dx, dy, 0.15);
    }
    return botCekMacet(p, v, dt);
  }
  // 4. ikuti
  const pm = botPemimpin(p);
  if (pm) {
    const off = [[0, 0], [-34, 26], [34, 26], [0, 46]][p.slot];
    const tx = pm.x + off[0], ty = pm.y + off[1];
    if (Math.hypot(tx - p.x, ty - p.y) > (pm === p ? 8 : BOT_JARAK_IKUT)) botArah(v, tx - p.x, ty - p.y);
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
