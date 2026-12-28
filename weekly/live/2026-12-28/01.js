/* 洋蔥炭疽病（彰化伸港減產七成）即時繪製場景。改自 2026-12-16 核可的 canvas 試做（1600x900），
   這裡在 1600x800 的設計座標上畫，整體縮成 0.75 倍 = 世界座標 1200x600（play.json 用的就是 1200x600）。
   會動：雨、雨滴打在病斑上濺起帶孢子的水花飛到健康株、健康葉上陸續長出新病斑、病斑漸大、葉片隨風擺、
   放大圖 C 的孢子團在潮溼中鼓起、D 的分生孢子在水膜裡漂。全部依時間連續演變，不循環。 */
LIVE.scene("changhua-shengang-onion-anthracnose-loss", L => {
const { rng, n1, clamp, ink, ell, pathOf, wash, hatch, stipple, TAU, INK, SERIF, HAND } = L;
const K = 0.75, W = 1600, H = 800;
const scaled = f => c => { c.save(); c.scale(K, K); f(c); c.restore(); };

/* ---------- 場景資料 ---------- */
const soilY = x => 640 + n1(x * 0.012 + 3) * 7;
const C = { x: 1300, y: 250, r: 178 }, D = { x: 1498, y: 520, r: 80 };
const SICK = { x: 362, top: 580, sd: 11 }, WELL = { x: 846, top: 596, sd: 57 };
function mkLeaves(pl, defs) { return defs.map((d, i) => ({ pl, x0: pl.x + (i - defs.length / 2) * 1.6, y0: pl.top, a: d[0], len: d[1] * 0.88, bend: d[2], w: (d[3] || 11) * 1.25, brown: d[4] || 0, flex: d[5] || (0.8 + i * 0.07), ph: i * 1.9 + pl.sd, sd: pl.sd * 10 + i * 17, les: [] })); }
const sickL = mkLeaves(SICK, [[-0.5, 400, -0.25, 11], [-0.28, 500, -0.1], [-0.07, 560, -0.02, 12], [0.13, 540, 0.12, 12], [0.33, 470, 0.32], [0.55, 380, 0.5, 10], [-0.55, 360, -1.85, 12, 1, 0.4]]);
const wellL = mkLeaves(WELL, [[-0.42, 380, -0.2, 10], [-0.16, 460, -0.06], [0.05, 480, 0.05, 11], [0.27, 430, 0.22], [0.52, 360, 0.45, 9]]);
const ALL = sickL.concat(wellL);
{ /* 病株一開始就有的病斑：沿葉片的褐色橢圓斑 */
  const r = rng(5);
  sickL.forEach(lf => { const n = lf.brown ? 5 : 3 + (r() * 3 | 0); for (let k = 0; k < n; k++) lf.les.push({ s: 0.14 + (k + r() * 0.7) / n * 0.72, L0: 7 + r() * 8, g: 0.3 + r() * 0.4, sd: r() * 99, born: -1e3 }); });
}
const TARGET = { lf: sickL[3], s: 0.5 };
sickL[3].les.push({ s: 0.5, L0: 13, g: 0.3, sd: 3, born: -1e3 });
sickL[3].les = sickL[3].les.filter(l => l.s === 0.5 || Math.abs(l.s - 0.5) > 0.1);
/* C：放大的病斑上，分生孢子盤大致排成一圈圈 */
const ACER = []; { const r = rng(21); [[0.22, 6], [0.42, 10], [0.62, 14], [0.8, 17]].forEach(([f, n], ri) => { for (let k = 0; k < n; k++) { const t = (k + r() * 0.5) / n * TAU + ri, rr = f + (r() - 0.5) * 0.07; const lx = Math.cos(t) * rr * 138, ly = Math.sin(t) * rr * 98, rot = -0.28; ACER.push({ x: C.x + lx * Math.cos(rot) - ly * Math.sin(rot), y: C.y + lx * Math.sin(rot) + ly * Math.cos(rot), r: 4.5 + r() * 4, m: r() < 0.68, ph: r() * 50, sd: r() * 99 }); } }); }
const CONI = []; { const r = rng(33); for (let gy = -1; gy <= 1; gy++) for (let gx = -1.5; gx <= 1.5; gx++) { if (Math.hypot(gx * 34, gy * 38) > 60) continue; CONI.push({ x: D.x + gx * 34 + (r() - 0.5) * 10, y: D.y + gy * 38 + (r() - 0.5) * 10, a: r() * Math.PI, ph: r() * 90, L: 26 + r() * 6 }); } }

/* ---------- 模擬（連續，不循環） ---------- */
let T = 0;
const G = 620, rain = [], drops = [], splash = [], R = rng(99);
const wind = t => 0.1 + 0.08 * n1(t * 0.23) + 0.03 * n1(t * 1.3 + 7);
const groundE = () => 640 + R() * 150;
for (let i = 0; i < 110; i++) rain.push({ x: R() * (W + 300) - 150, y: R() * H, v: 900 + R() * 400, l: 16 + R() * 18, e: groundE() });
function lesL(l) { return l.born < -100 ? l.L0 * (1 + l.g * (1 - Math.exp(-T / 80))) : Math.min(l.L0, 1 + (T - l.born) * 0.5); }
function leafPts(lf, t, N = 20) {
  const sw = (wind(t) - 0.1) * 2.4 * lf.flex + 0.03 * Math.sin(t * 1.6 + lf.ph) * lf.flex;
  let x = lf.x0, y = lf.y0; const P = [[x, y, lf.a]], st = lf.len / N;
  for (let i = 1; i <= N; i++) { const s = i / N, a = lf.a + (lf.bend + sw) * s * s; x += Math.sin(a) * st; y -= Math.cos(a) * st; P.push([x, y, a]); }
  return P;
}
function at(P, s) { const f = s * (P.length - 1), i = Math.min(P.length - 2, f | 0), u = f - i, a = P[i], b = P[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; }
let nextHit = 0.3;
function step(dt) {
  T += dt;
  const wd = wind(T);
  for (const d of rain) {
    d.y += d.v * dt; d.x += d.v * wd * 0.9 * dt;
    if (d.y > d.e) { if (splash.length < 60 && R() < 0.5) splash.push({ x: d.x, y: d.e, t: 0, k: 0 }); d.y = -R() * 80; d.x = R() * (W + 300) - 250; d.e = groundE(); }
  }
  if ((nextHit -= dt) < 0) { nextHit = 0.22 + R() * 0.55; launch(); }
  for (let i = drops.length - 1; i >= 0; i--) {
    const p = drops[i]; p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.t += dt;
    if (p.tg ? p.t >= p.T : p.y > soilY(p.x) + 30) {
      drops.splice(i, 1);
      if (p.tg) { const lf = p.tg.lf, q = at(leafPts(lf, T), p.tg.s); splash.push({ x: q[0], y: q[1], t: 0, k: 1 }); if (lf.les.length < 7) lf.les.push({ s: p.tg.s, L0: 6 + R() * 6, g: 0, sd: R() * 99, born: T }); }
      else splash.push({ x: p.x, y: p.y, t: 0, k: 0 });
    }
  }
  for (let i = splash.length - 1; i >= 0; i--) if ((splash[i].t += dt) > (splash[i].k ? 0.5 : 0.3)) splash.splice(i, 1);
}
function launch() {
  const lf = sickL[(R() * 6) | 0]; if (!lf.les.length) return;
  const l = lf.les[(R() * lf.les.length) | 0], q = at(leafPts(lf, T), l.s);
  splash.push({ x: q[0], y: q[1], t: 0, k: 1 });
  const n = 2 + (R() * 2 | 0);
  for (let k = 0; k < n; k++) {
    if (k === 0 && drops.length < 24) {
      const tl = wellL[(R() * wellL.length) | 0], s = 0.3 + R() * 0.55, tp = at(leafPts(tl, T + 1), s), Tf = 0.95 + R() * 0.5;
      drops.push({ x: q[0], y: q[1], vx: (tp[0] - q[0]) / Tf, vy: (tp[1] - q[1]) / Tf - 0.5 * G * Tf, t: 0, T: Tf, tg: { lf: tl, s } });
    } else if (drops.length < 30) drops.push({ x: q[0], y: q[1], vx: (R() - 0.3) * 160, vy: -120 - R() * 140, t: 0, tg: null });
  }
}

/* ---------- 靜態層 ---------- */
function bulbPts(cx, cy, rx, ry, n = 44) { const P = []; for (let i = 0; i <= n * 1.05; i++) { const t = i / n * TAU, cs = Math.cos(t); let x = Math.sin(t) * rx, y = -cs * ry; if (cs > 0) x *= 1 - 0.74 * cs * cs * cs; else y *= 0.86; P.push([cx + x, cy + y]); } return P; }
function drawBulb(c, cx, cy, rx, ry, sd, sick) {
  const P = bulbPts(cx, cy, rx, ry), p = pathOf(P, 0.6, sd, 1.5, 1);
  wash(c, p, sick ? '#c99a5c' : '#d8b57a', '#8a5a2c', 0.9);
  c.save(); c.clip(p);
  c.globalAlpha = 0.35; c.fillStyle = '#7a4c24'; c.beginPath(); c.ellipse(cx + rx * 0.55, cy + ry * 0.2, rx * 0.6, ry * 1.1, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.restore();
  for (let k = -3; k <= 3; k++) { const Q = []; for (let i = 0; i <= 12; i++) { const y = cy - Math.cos(i / 12 * Math.PI) * ry * 0.92, w = Math.sin(i / 12 * Math.PI); Q.push([cx + k / 4 * rx * w * (i < 6 ? 1 - 0.7 * Math.pow(1 - i / 6, 3) : 1), y]); } ink(c, Q, 0.7, sd + k * 7, 0.5, 'rgba(90,58,30,.55)'); }
  hatch(c, p, [cx, cy - ry, cx + rx, cy + ry], -0.9, 5, 0.6, sd + 3, 'rgba(58,42,32,.4)');
  if (sick) { const r = rng(sd); for (let i = 0; i < 5; i++) { const a = r() * 2.4 + 0.4, x = cx + Math.cos(a) * rx * 0.55 - rx * 0.2, y = cy + Math.sin(a) * ry * 0.5 - ry * 0.1; lesion(c, x, y, r() * 2, 7 + r() * 6, 5 + r() * 3, 0.6, r() * 99); } }
  ink(c, P, 2, sd, 0.8);
  const r = rng(sd + 1);  /* 根 */
  for (let i = 0; i < 16; i++) { const x0 = cx + (r() - 0.5) * rx * 0.7, Q = [[x0, cy + ry * 0.82]]; let x = x0, y = cy + ry * 0.82, a = (r() - 0.5) * 1.4; const Ln = 40 + r() * 60; for (let s = 0; s < Ln; s += 8) { a += (r() - 0.5) * 0.5; x += Math.sin(a) * 8; y += Math.cos(a) * 8; Q.push([x, y]); } ink(c, Q, 1.1, sd + i * 5, 0.5, 'rgba(70,48,30,.75)'); }
}
/* 一個病斑：黃暈、褐色乾枯斑、淡色中心、黑色小點（孢子盤），潮溼時帶鮭魚色孢子團 */
function lesion(c, x, y, rot, Ln, w, wet, sd) {
  c.save(); c.translate(x, y); c.rotate(rot);
  c.beginPath(); c.ellipse(0, 0, Ln + 1.6, w + 1.6, 0, 0, TAU); c.fillStyle = 'rgba(214,196,110,.45)'; c.fill();
  c.beginPath(); c.ellipse(0, 0, Ln, w, 0, 0, TAU); c.fillStyle = 'rgba(146,96,52,.92)'; c.fill();
  c.lineWidth = 0.9; c.strokeStyle = 'rgba(78,46,22,.9)'; c.stroke();
  if (Ln > 4) {
    c.beginPath(); c.ellipse(0, 0, Ln * 0.55, w * 0.5, 0, 0, TAU); c.fillStyle = 'rgba(200,164,112,.75)'; c.fill();
    const n = Math.min(12, Math.floor(Ln * 0.9)); c.beginPath();
    for (let k = 0; k < n; k++) { const a = k / n * TAU + sd, rr = k & 1 ? 0.75 : 0.42, px = Math.cos(a) * Ln * rr, py = Math.sin(a) * w * rr; c.moveTo(px + 0.8, py); c.arc(px, py, 0.8, 0, TAU); }
    c.fillStyle = '#25180f'; c.fill();
    if (wet > 0 && Ln > 6) { c.beginPath(); for (let k = 0; k < n; k += 2) { const a = k / n * TAU + sd + 0.3, rr = k & 2 ? 0.75 : 0.42, s = 0.6 + wet * 0.9; c.moveTo(Math.cos(a) * Ln * rr + s, Math.sin(a) * w * rr); c.arc(Math.cos(a) * Ln * rr, Math.sin(a) * w * rr, s, 0, TAU); } c.fillStyle = '#ec9478'; c.fill(); }
  }
  c.restore();
}
function drawBack(c) {
  /* 紙 */
  c.fillStyle = '#f3ead6'; c.fillRect(0, 0, W, H);
  stipple(c, 2300, r => [r() * W, r() * H, 0.6 + r() * 1.2], 'rgba(150,120,80,.09)', 1);
  const r = rng(2);
  for (let i = 0; i < 9; i++) { c.globalAlpha = 0.025; c.fillStyle = '#a88a5a'; c.beginPath(); c.ellipse(r() * W, r() * H, 120 + r() * 220, 60 + r() * 110, r() * 3, 0, TAU); c.fill(); }
  /* 上緣的雨雲 */
  for (let i = 0; i < 16; i++) { c.globalAlpha = 0.09; c.fillStyle = '#5d6b7a'; c.beginPath(); c.ellipse(i * 110 + r() * 60, -10 + r() * 30, 90 + r() * 60, 30 + r() * 26, 0, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  /* 土 */
  const top = []; for (let x = -10; x <= W + 10; x += 12) top.push([x, soilY(x)]);
  const sp = new Path2D(); sp.moveTo(-10, H + 10); top.forEach(q => sp.lineTo(q[0], q[1])); sp.lineTo(W + 10, H + 10); sp.closePath();
  wash(c, sp, '#d5c19e', null, 0.95);
  const deep = new Path2D(); deep.moveTo(-10, H + 10); for (let x = -10; x <= W + 10; x += 20) deep.lineTo(x, 718 + n1(x * 0.01 + 50) * 12); deep.lineTo(W + 10, H + 10); deep.closePath();
  wash(c, deep, '#b49a74', null, 0.45);
  stipple(c, 2100, q => { const y = 644 + Math.pow(q(), 0.7) * 154; return [q() * W, y, 0.7 + q() * 1.8]; }, 'rgba(72,50,32,.5)', 3);
  for (let i = 0; i < 26; i++) { const x = r() * W, y = 654 + r() * 130, s = 3 + r() * 5; wash(c, pathOf(ell(x, y, s, s * 0.7, r(), 0, 0.15, i), 0), '#a4875f', null, 0.7); ink(c, ell(x, y, s, s * 0.7, r(), 0.1, 0.15, i), 0.9, i * 3, 0.3); }
  ink(c, top, 2.2, 4, 1);
  for (let k = 0; k < 4; k++) { const y0 = 664 + k * 32, Q = []; for (let x = 0; x <= W; x += 14) Q.push([x, y0 + n1(x * 0.02 + k * 9) * 5]); ink(c, Q, 0.5, k * 30, 0.6, 'rgba(58,42,32,.22)'); }
  /* 雨後積水 */
  [[1010, 708, 92, 12], [960, 776, 66, 9]].forEach(([x, y, a, b], i) => { const P = ell(x, y, a, b, 0, 0.05, 0.08, i * 9); wash(c, pathOf(P), '#b9c6cc', '#7f95a0', 0.85); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x - a * 0.5, y - b * 0.3, a * 0.4, 1.4); ink(c, P.slice(P.length / 2 | 0), 1.1, i, 0.4); });
  /* 田間殘株：土面上帶病斑的葉片碎段 */
  const rd = rng(8);
  for (let i = 0; i < 6; i++) {
    const x = 60 + rd() * 230, y = 688 + rd() * 62, a = (rd() - 0.5) * 0.8, Ln = 40 + rd() * 45, w = 8 + rd() * 4, ca = Math.cos(a), sa = Math.sin(a);
    const P = [[-Ln, 0], [-Ln * 0.6, -w * 0.5], [Ln * 0.7, -w * 0.5], [Ln, -w * 0.1], [Ln * 0.8, w * 0.5], [-Ln * 0.6, w * 0.5], [-Ln, 0]].map(q => [x + q[0] * ca - q[1] * sa, y + q[0] * sa + q[1] * ca]);
    wash(c, pathOf(P, 0.8, i), i % 2 ? '#b18d55' : '#c2a466', '#6d4a26', 0.95);
    for (let k = 0; k < 3; k++) { const u = -0.5 + k * 0.45 + rd() * 0.1; lesion(c, x + u * Ln * ca, y + u * Ln * sa, a, 5 + rd() * 5, w * 0.36, 0.3, rd() * 9); }
    ink(c, P, 1.3, i * 13, 0.5);
    if (i === 2) { const ex = x - Ln * ca, ey = y - Ln * sa; wash(c, pathOf(ell(ex, ey, 4, w * 0.62, a, 0)), '#3b2a1a', null, 0.85); ink(c, ell(ex, ey, 4, w * 0.62, a, 0.1), 1.1, 7, 0.2); }
  }
  /* 兩株的蔥球（葉片每幀畫在上面） */
  drawBulb(c, SICK.x, 618, 46, 40, 41, true);
  drawBulb(c, WELL.x, 628, 32, 30, 61, false);
  /* 小蔥球切面＋正常蔥球的虛線輪廓：一圈鱗片＝一片葉 */
  const bx = 616, by = 706;
  c.save(); c.setLineDash([5, 6]); c.lineWidth = 1.1; c.strokeStyle = 'rgba(58,42,32,.4)';
  for (let k = 0; k < 11; k++) { const rr = 92 - k * 8; c.beginPath(); c.ellipse(bx, by - (92 - rr) * 0.12, rr, rr * 0.94, 0, 0, TAU); c.stroke(); }
  c.restore();
  ink(c, ell(bx + 4, by + 44, 52, 9, 0, 0.05), 6, 2, 0.4, 'rgba(58,42,32,.14)');
  const outer = ell(bx, by, 46, 43, 0, 0.06, 0.03, 5);
  wash(c, pathOf(outer, 0.5, 2, 1, 1), '#b98547', '#6f4520', 0.95);
  [[40, '#f4ecd2'], [31, '#efe5c4'], [22, '#f3ebcf'], [13, '#e6e2b4']].forEach(([rr, col], k) => { const P = ell(bx, by - (40 - rr) * 0.14, rr, rr * 0.94, 0, 0.06, 0.03, 10 + k); wash(c, pathOf(P), col, '#c6b07a', 1, 1.6); ink(c, P, 1, 20 + k * 3, 0.4, 'rgba(58,42,32,.7)'); });
  wash(c, pathOf(ell(bx, by - 5, 6, 8, 0, 0)), '#a9c27a', '#6f8a46', 1);
  lesion(c, bx - 30, by - 24, -0.8, 9, 5, 0.4, 3);
  ink(c, outer, 2.2, 6, 0.7);
  /* 只裝了小球的木箱 */
  const cx0 = 1150, cy0 = 666, cw = 350, ch = 120, dx = 42, dy = -28, r2 = rng(12);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) { const x = cx0 + 30 + i * 37 + row * 18 + r2() * 6, y = cy0 + 4 - row * 10 + r2() * 4, s = 12 + r2() * 5; const P = bulbPts(x, y, s, s * 0.95, 20); wash(c, pathOf(P, 0.4, i), r2() < 0.3 ? '#b98a4e' : '#cfa266', '#7b4e25', 0.95); ink(c, P, 1, i * 7 + row, 0.4); if (r2() < 0.35) lesion(c, x + 3, y + 2, 0, 4, 3, 0, 1); }
  const side = new Path2D(); side.moveTo(cx0 + cw, cy0); side.lineTo(cx0 + cw + dx, cy0 + dy); side.lineTo(cx0 + cw + dx, cy0 + ch + dy); side.lineTo(cx0 + cw, cy0 + ch); side.closePath();
  wash(c, side, '#a7814f', '#6b4a26', 0.95); hatch(c, side, [cx0 + cw, cy0 + dy, cx0 + cw + dx, cy0 + ch], 1.2, 4.5, 0.6, 7);
  const rim = new Path2D(); rim.moveTo(cx0, cy0); rim.lineTo(cx0 + dx, cy0 + dy); rim.lineTo(cx0 + cw + dx, cy0 + dy); rim.lineTo(cx0 + cw, cy0); rim.closePath();
  c.globalAlpha = 0.25; c.fillStyle = '#6b4a26'; c.fill(rim); c.globalAlpha = 1;
  for (let i = 0; i < 2; i++) for (let k = 0; k < 6; k++) { const x = cx0 + 30 + k * 56 + i * 24, y = cy0 + 36 + i * 42; const P = bulbPts(x, y, 13, 12, 18); wash(c, pathOf(P), '#c89b60', '#7b4e25', 0.9); ink(c, P, 0.9, k * 3 + i, 0.4); }
  [[0, 24], [40, 28], [84, 36]].forEach(([y, h], i) => { const p = new Path2D(); p.rect(cx0, cy0 + y, cw, h); wash(c, p, '#d0a76c', '#7a5530', 0.97); for (let g = 0; g < 3; g++) { const Q = []; for (let x = cx0 + 8; x < cx0 + cw - 8; x += 12) Q.push([x, cy0 + y + 6 + g * (h - 12) / 2 + n1(x * 0.03 + g + i * 5) * 1.6]); ink(c, Q, 0.6, i * 9 + g, 0.4, 'rgba(90,60,30,.45)'); } ink(c, [[cx0, cy0 + y], [cx0 + cw, cy0 + y]], 1.6, i * 4, 0.5); ink(c, [[cx0, cy0 + y + h], [cx0 + cw, cy0 + y + h]], 1.8, i * 4 + 2, 0.5); });
  [[cx0, cy0, cx0, cy0 + ch], [cx0 + cw, cy0, cx0 + cw, cy0 + ch], [cx0 + cw, cy0, cx0 + cw + dx, cy0 + dy], [cx0 + cw + dx, cy0 + dy, cx0 + cw + dx, cy0 + ch + dy], [cx0, cy0, cx0 + dx, cy0 + dy], [cx0 + dx, cy0 + dy, cx0 + cw + dx, cy0 + dy]].forEach((s, i) => ink(c, [[s[0], s[1]], [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2], [s[2], s[3]]], 2, 70 + i, 0.6));
  ink(c, ell(cx0 + cw / 2 + 20, cy0 + ch + 4, cw / 2 + 30, 8), 5, 1, 0.3, 'rgba(58,42,32,.12)');
  /* 溫度計：12 月白天 30°C */
  const tx = 62, tt = 70, tb = 292, yAt = d => tb - 6 - d / 40 * (tb - tt - 20);
  const tube = new Path2D(); tube.roundRect ? tube.roundRect(tx - 9, tt, 18, tb - tt + 8, 9) : tube.rect(tx - 9, tt, 18, tb - tt + 8);
  wash(c, tube, '#fbf6ea', '#9c8a70', 1);
  const col = new Path2D(); col.rect(tx - 3, yAt(30), 6, tb - yAt(30) + 4); wash(c, col, '#c2432f', '#8a2b1d', 0.95);
  wash(c, pathOf(ell(tx, tb + 18, 16, 16, 0, 0)), '#c2432f', '#8a2b1d', 0.95);
  ink(c, ell(tx, tb + 18, 16, 16, 0, 0.1, 0.02, 4), 1.8, 9, 0.4);
  ink(c, [[tx - 9, tb + 6], [tx - 9, tt + 9]], 1.6, 3, 0.3); ink(c, [[tx + 9, tb + 6], [tx + 9, tt + 9]], 1.6, 5, 0.3);
  c.beginPath(); c.arc(tx, tt + 9, 9, Math.PI, 0); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
  for (let d = 0; d <= 40; d += 5) ink(c, [[tx + 9, yAt(d)], [tx + 9 + (d % 10 ? 5 : 9), yAt(d)]], 1, d, 0.1);
  c.fillStyle = '#a3321f'; c.font = `26px ${HAND}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('30°C', tx + 24, yAt(30));
  ink(c, [[tx - 14, yAt(30)], [tx + 22, yAt(30)]], 1.4, 2, 0.3, '#a3321f');
  /* 學名 */
  c.fillStyle = INK; c.font = `italic 26px ${SERIF}`; c.textAlign = 'center'; c.fillText('Allium cepa', 470, 776);
}
function drawFront(c) {
  /* C：放大的病斑 */
  c.save();
  c.beginPath(); c.arc(C.x, C.y, C.r + 12, 0, TAU); c.fillStyle = 'rgba(243,234,214,.9)'; c.fill();
  c.beginPath(); c.arc(C.x, C.y, C.r, 0, TAU); c.clip();
  c.fillStyle = '#c3cf9e'; c.fillRect(C.x - C.r, C.y - C.r, C.r * 2, C.r * 2);
  c.translate(C.x, C.y); c.rotate(-0.28);
  for (let x = -C.r * 1.3; x < C.r * 1.3; x += 13) { const Q = []; for (let y = -C.r * 1.2; y <= C.r * 1.2; y += 14) Q.push([x + n1(y * 0.02 + x) * 1.5, y]); ink(c, Q, 0.8, x, 0.5, 'rgba(70,96,58,.45)'); }
  c.globalAlpha = 0.25; c.fillStyle = '#7f9a5d'; for (let x = -C.r * 1.3; x < C.r * 1.3; x += 26) c.fillRect(x + 3, -C.r * 1.3, 7, C.r * 2.6); c.globalAlpha = 1;
  const les = (k, col, edge, a) => wash(c, pathOf(ell(0, 0, 150 * k, 108 * k, 0, 0, 0.07, k * 9), 0, 0), col, edge, a, 5);
  les(1.1, '#d8cf7c', null, 0.55); les(1, '#9e6a3c', '#5c3518', 0.95); les(0.8, '#b48352', '#7a4c24', 0.7); les(0.58, '#a26f40', '#6a401c', 0.6); les(0.36, '#c49a66', '#7a4c24', 0.7); les(0.14, '#d2ad7a', null, 0.8);
  ink(c, ell(0, 0, 150, 108, 0, 0.06, 0.07, 9), 2, 31, 1);
  c.rotate(0.28); c.translate(-C.x, -C.y);
  for (const a of ACER) { wash(c, pathOf(ell(a.x, a.y, a.r * 1.5, a.r * 1.3, a.sd, 0, 0.2, a.sd)), '#d9bd8e', null, 0.8); wash(c, pathOf(ell(a.x, a.y, a.r, a.r * 0.85, a.sd, 0.05, 0.25, a.sd + 3)), '#2a1b12', '#120b07', 1, 1.2); }
  c.restore();
  ink(c, ell(C.x, C.y, C.r, C.r, 0, 0.04, 0.003, 2), 3.4, 8, 0.6);
  ink(c, ell(C.x, C.y, C.r + 7, C.r + 7, 0, 0.04, 0.003, 4), 1, 9, 0.5, 'rgba(58,42,32,.6)');
  /* D：水膜裡的分生孢子 */
  c.save();
  c.beginPath(); c.arc(D.x, D.y, D.r + 10, 0, TAU); c.fillStyle = 'rgba(243,234,214,.92)'; c.fill();
  c.beginPath(); c.arc(D.x, D.y, D.r, 0, TAU); c.clip();
  c.fillStyle = '#e4ebe8'; c.fillRect(D.x - D.r, D.y - D.r, D.r * 2, D.r * 2);
  const r = rng(4); for (let i = 0; i < 6; i++) { c.globalAlpha = 0.12; c.fillStyle = '#9fb6bd'; c.beginPath(); c.ellipse(D.x + (r() - 0.5) * 120, D.y + (r() - 0.5) * 120, 30 + r() * 30, 20 + r() * 20, r() * 3, 0, TAU); c.fill(); }
  c.globalAlpha = 1; c.restore();
  ink(c, ell(D.x, D.y, D.r, D.r, 0, 0.05, 0.004, 6), 2.6, 12, 0.5);
  c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `italic 26px ${SERIF}`; c.fillText('Colletotrichum', C.x - 50, C.y + C.r + 40); c.font = `24px ${SERIF}`; c.fillText('spp.', C.x + 64, C.y + C.r + 40);
}

/* ---------- 每幀動態層 ---------- */
function drawLeaf(c, lf) {
  const P = leafPts(lf, T), n = P.length, Lp = [], Rp = [], Mp = [];
  for (let i = 0; i < n; i++) {
    const s = i / (n - 1), p = P[i], hw = lf.w * 0.5 * (s < 0.72 ? 1 - 0.18 * s : 0.87 * Math.pow((1 - s) / 0.28, 0.75)), nx = Math.cos(p[2]), ny = Math.sin(p[2]);
    Lp.push([p[0] - nx * hw, p[1] - ny * hw]); Rp.push([p[0] + nx * hw, p[1] + ny * hw]); Mp.push([p[0] + nx * hw * 0.25, p[1] + ny * hw * 0.25]);
  }
  const body = new Path2D(); body.moveTo(Lp[0][0], Lp[0][1]); for (const q of Lp) body.lineTo(q[0], q[1]); for (let i = n - 1; i >= 0; i--) body.lineTo(Rp[i][0], Rp[i][1]); body.closePath();
  const br = lf.brown;
  wash(c, body, br ? '#c9a862' : '#9db79a', br ? '#7a5a2c' : '#557a5e', 0.92, 1.6);
  /* 管狀葉的明暗：背光側深一條，受光側一道淡亮線 */
  const sh = new Path2D(); sh.moveTo(Mp[0][0], Mp[0][1]); for (const q of Mp) sh.lineTo(q[0], q[1]); for (let i = n - 1; i >= 0; i--) sh.lineTo(Rp[i][0], Rp[i][1]); sh.closePath();
  c.globalAlpha = 0.38; c.fillStyle = br ? '#8a6530' : '#4f7a60'; c.fill(sh); c.globalAlpha = 1;
  c.beginPath(); for (let i = 1; i < n - 3; i++) { const q = Lp[i], m = P[i], x = q[0] + (m[0] - q[0]) * 0.45, y = q[1] + (m[1] - q[1]) * 0.45; i > 1 ? c.lineTo(x, y) : c.moveTo(x, y); }
  c.strokeStyle = 'rgba(244,250,238,.6)'; c.lineWidth = 1.3; c.stroke();
  for (const l of lf.les) { const Ln = lesL(l); if (Ln < 0.8) continue; const q = at(P, l.s), hw = lf.w * 0.5 * (l.s < 0.72 ? 1 - 0.18 * l.s : 0.5); lesion(c, q[0], q[1], q[2] - Math.PI / 2, Ln, Math.min(Ln * 0.55, hw * 0.82), 0.5 + 0.5 * n1(T * 0.3 + l.sd), l.sd); }
  ink(c, Lp, 1.3, lf.sd, 0.5); ink(c, Rp, 2, lf.sd + 50, 0.5);
}
function drawLive(c) {
  for (const lf of ALL) drawLeaf(c, lf);
  const wd = wind(T) * 0.9; c.beginPath();  /* 雨 */
  for (const d of rain) { c.moveTo(d.x, d.y); c.lineTo(d.x - d.l * wd, d.y - d.l); }
  c.strokeStyle = 'rgba(86,112,140,.42)'; c.lineWidth = 1.3; c.stroke();
  c.beginPath();  /* 水花 */
  for (const s of splash) { const k = s.t / (s.k ? 0.5 : 0.3), rr = (s.k ? 4 : 3) + k * (s.k ? 14 : 9); for (let j = 0; j < 5; j++) { const a = -Math.PI * (0.1 + j * 0.2); c.moveTo(s.x + Math.cos(a) * rr * 0.6, s.y + Math.sin(a) * rr * 0.6); c.lineTo(s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr); } if (!s.k) { c.moveTo(s.x + rr * 1.4, s.y); c.ellipse(s.x, s.y, rr * 1.4, rr * 0.35, 0, 0, TAU); } }
  c.strokeStyle = 'rgba(70,96,124,.7)'; c.lineWidth = 1.3; c.stroke();
  c.beginPath(); for (const p of drops) { c.moveTo(p.x + 6, p.y); c.arc(p.x, p.y, 6, 0, TAU); }  /* 帶孢子的水滴 */
  c.fillStyle = 'rgba(184,210,226,.7)'; c.fill(); c.strokeStyle = 'rgba(58,42,32,.75)'; c.lineWidth = 0.9; c.stroke();
  c.beginPath(); for (const p of drops) { c.moveTo(p.x + 2.8, p.y + 0.8); c.arc(p.x, p.y + 0.8, 2.8, 0, TAU); }
  c.fillStyle = '#e07d62'; c.fill();
  /* 從會動的病斑拉到放大圖 C 的引線 */
  const q = at(leafPts(TARGET.lf, T), TARGET.s), r0 = 17, dx = C.x - q[0], dy = C.y - q[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d;
  c.beginPath(); c.arc(q[0], q[1], r0, 0, TAU); c.moveTo(q[0] + nx * r0, q[1] + ny * r0); c.lineTo(C.x + nx * C.r, C.y + ny * C.r); c.moveTo(q[0] - nx * r0, q[1] - ny * r0); c.lineTo(C.x - nx * C.r, C.y - ny * C.r);
  c.strokeStyle = 'rgba(58,42,32,.55)'; c.lineWidth = 1.1; c.stroke();
  const a = ACER[30], ex = D.x - a.x, ey = D.y - a.y, e = Math.hypot(ex, ey), mx = -ey / e, my = ex / e;
  c.beginPath(); c.moveTo(a.x + mx * 10, a.y + my * 10); c.lineTo(D.x + mx * D.r, D.y + my * D.r); c.moveTo(a.x - mx * 10, a.y - my * 10); c.lineTo(D.x - mx * D.r, D.y - my * D.r); c.stroke();
}
function drawInsetLive(c) {
  /* 病斑一直溼著，孢子團慢慢鼓起 */
  c.save(); c.beginPath(); c.arc(C.x, C.y, C.r - 2, 0, TAU); c.clip();
  const sw = 0.45 + 0.45 * (1 - Math.exp(-T / 30)), b = new Path2D(), hl = new Path2D();
  for (const a of ACER) if (a.m) { const k = clamp(sw + 0.18 * n1(T * 0.5 + a.ph), 0.2, 1.1), rr = a.r * (0.5 + 0.85 * k), y = a.y - rr * 0.35; b.moveTo(a.x + rr, y); b.ellipse(a.x, y, rr, rr * 0.88, 0, 0, TAU); hl.moveTo(a.x - rr * 0.3 + rr * 0.28, y - rr * 0.35); hl.arc(a.x - rr * 0.3, y - rr * 0.35, rr * 0.28, 0, TAU); }
  c.fillStyle = '#ef9d83'; c.fill(b); c.strokeStyle = '#b85a40'; c.lineWidth = 1.1; c.stroke(b); c.fillStyle = 'rgba(255,226,214,.9)'; c.fill(hl);
  c.restore();
  /* 分生孢子：無色、單細胞、長橢圓形、兩端鈍圓，在水膜裡漂 */
  c.save(); c.beginPath(); c.arc(D.x, D.y, D.r - 1, 0, TAU); c.clip();
  const body = new Path2D(), gut = new Path2D();
  for (const k of CONI) {
    const x = k.x + n1(T * 0.25 + k.ph) * 8, y = k.y + n1(T * 0.25 + k.ph + 40) * 8, a = k.a + n1(T * 0.15 + k.ph + 80) * 0.6, ca = Math.cos(a), sa = Math.sin(a), h = k.L / 2 - 5, w = 5.4;
    body.moveTo(x + ca * h - sa * w, y + sa * h + ca * w);
    body.arc(x + ca * h, y + sa * h, w, a + Math.PI / 2, a - Math.PI / 2, true);
    body.arc(x - ca * h, y - sa * h, w, a - Math.PI / 2, a + Math.PI / 2, true); body.closePath();
    gut.moveTo(x + ca * 3 + 2, y + sa * 3); gut.arc(x + ca * 3, y + sa * 3, 2, 0, TAU); gut.moveTo(x - ca * 5 + 1.5, y - sa * 5); gut.arc(x - ca * 5, y - sa * 5, 1.5, 0, TAU);
  }
  c.fillStyle = 'rgba(252,253,250,.85)'; c.fill(body); c.strokeStyle = 'rgba(58,42,32,.85)'; c.lineWidth = 1.2; c.stroke(body);
  c.strokeStyle = 'rgba(120,140,150,.6)'; c.lineWidth = 0.8; c.stroke(gut);
  c.restore();
}

return { warm: 7, step, drawStatic: scaled(drawBack), drawDynamic: scaled(drawLive), drawStaticFront: scaled(drawFront), drawDynamicFront: scaled(drawInsetLive) };
});
