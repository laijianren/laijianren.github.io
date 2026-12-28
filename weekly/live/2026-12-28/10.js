/* 盤多毛孢類真菌（臺大重新鑑定四作物菌株，含新種 P. alliispathulata）即時繪製場景，世界座標 1200x600。
   左：芭樂幼果的褐色瘡痂與傷口、奇異果焦枯葉、芒果灰斑葉、薤白；右：新種分生孢子放大圓、基因條碼與親緣樹、六個相似孢子。
   會動：雨、孢子盤滲出黑色孢子團、雨滴濺散孢子落到傷口（褐暈漸大）、附屬絲輕擺、親緣樹分枝依序亮起。連續不循環。 */
LIVE.scene("taiwan-pestalotioid-fungi-four-crops-new-species", L => {
const { rng, n1, clamp, lerp, ink, ell, pathOf, curve, wash, hatch, stipple, paper, label, arrow, TAU, INK, SERIF, HAND } = L;

/* ---------- 版面資料 ---------- */
const FR = { x: 300, y: 300, rx: 142, ry: 128 };                 /* 芭樂幼果 */
const SCAB = [{ x: 250, y: 240, r: 20 }, { x: 345, y: 222, r: 16 }, { x: 222, y: 333, r: 15 }, { x: 330, y: 312, r: 27 }, { x: 287, y: 386, r: 11 }];
const MAIN = 3, WD = { x: 398, y: 382, a: -0.55 };               /* 傷口 */
const IN = { x: 790, y: 222, r: 168 };                           /* 放大圓 */
const SP = { x: 757, y: 241, a: -0.3, len: 194, wid: 35 };       /* 放大的分生孢子 */
const LU = { y: 518, x0: 640, dx: 100, odd: 4 };                 /* 並排的孢子 */
const TIP = i => 140 + i * 36;
/* 每個瘡痂上的分生孢子盤位置 */
SCAB.forEach((s, k) => { const r = rng(40 + k), n = Math.round(s.r / 3.2) + 2; s.ac = []; for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * s.r * 0.55; s.ac.push({ x: s.x + Math.cos(a) * d, y: s.y + Math.sin(a) * d * 0.85, ph: r() * 60, z: 0.8 + r() * 0.5 }); } s.o = 0.6; });

/* ---------- 共用畫法 ---------- */
function leaf(bx, by, tx, ty, hw, shape) {
  const dx = tx - bx, dy = ty - by, Ln = Math.hypot(dx, dy), ux = dx / Ln, uy = dy / Ln, nx = -uy, ny = ux, Lp = [], Rp = [], N = 28;
  const ax = (s, o) => [bx + dx * s + nx * o, by + dy * s + ny * o];
  for (let i = 0; i <= N; i++) { const s = i / N, w = hw * shape(s), bend = Math.sin(Math.PI * s) * hw * 0.12; Lp.push(ax(s, bend + w)); Rp.push(ax(s, bend - w)); }
  const P = Lp.concat(Rp.slice().reverse());
  return { P, Lp, Rp, ax: (s, f = 0) => ax(s, Math.sin(Math.PI * s) * hw * 0.12 + f * hw * shape(s)), Ln };
}
function veins(c, lf, n, sd, ang, col) {
  ink(c, Array.from({ length: 12 }, (_, i) => lf.ax(i / 11 * 0.98)), 1.4, sd, 0.4, col);
  for (let k = 1; k <= n; k++) { const s = k / (n + 1) * 0.92 + 0.03; for (const f of [1, -1]) { const a = lf.ax(s), b = lf.ax(Math.min(1, s + ang), f * 0.86); ink(c, [a, [lerp(a[0], b[0], 0.5) + (b[1] - a[1]) * 0.05 * f, lerp(a[1], b[1], 0.5)], b], 0.7, sd + k * 3 + f, 0.3, col); } }
}
/* 分生孢子：u 軸由基部指向頂端；t 為 0..1 的位置；五細胞的隔膜位置 */
const SEPT = [0.14, 0.38, 0.62, 0.86];
function sporeOutline(x, y, a, len, wid) {
  const ca = Math.cos(a), sa = Math.sin(a), up = [], dn = [], N = 40;
  for (let i = 0; i <= N; i++) {
    const t = i / N; let hw;
    if (t < 0.14 || t > 0.86) { const e = t < 0.14 ? t / 0.14 : (1 - t) / 0.14; hw = wid / 2 * 0.66 * Math.pow(e, 0.75) + 0.5; }
    else { const m = (t - 0.14) / 0.24, f = m - Math.floor(m); hw = wid / 2 * (0.74 + 0.26 * Math.sin(Math.PI * (t - 0.14) / 0.72)) * (0.93 + 0.07 * Math.sin(Math.PI * f)); }
    const u = (t - 0.5) * len; up.push([x + ca * u - sa * hw, y + sa * u + ca * hw]); dn.push([x + ca * u + sa * hw, y + sa * u - ca * hw]);
  }
  return { P: up.concat(dn.reverse()), pt: (t, f = 0) => { const u = (t - 0.5) * len, h = f * wid / 2; return [x + ca * u - sa * h, y + sa * u + ca * h]; } };
}
function spore(c, x, y, a, len, wid, sd, lw) {
  const S = sporeOutline(x, y, a, len, wid), p = pathOf(S.P, 0.15, sd);
  wash(c, p, '#eef3f1', '#9aa8a8', 0.95, 1.2);   /* 兩端透明 */
  const m = new Path2D(), q0 = S.pt(0.14, -1.2), q1 = S.pt(0.86, -1.2), q2 = S.pt(0.86, 1.2), q3 = S.pt(0.14, 1.2);
  m.moveTo(q0[0], q0[1]); m.lineTo(q1[0], q1[1]); m.lineTo(q2[0], q2[1]); m.lineTo(q3[0], q3[1]); m.closePath();
  c.save(); c.clip(p); wash(c, m, '#93763f', null, 0.9);   /* 中段三細胞：淡褐到橄欖褐，同色 */
  if (lw > 1.5) { c.globalAlpha = 0.35; c.fillStyle = '#5f4a24'; const h = S.pt(0.5, -0.55); c.beginPath(); c.ellipse(h[0], h[1], len * 0.34, wid * 0.22, a, 0, TAU); c.fill(); c.globalAlpha = 1; hatch(c, m, [x - len * 0.4, y - wid, x + len * 0.4, y + wid], a - 1.1, 5, 0.6, sd + 2, 'rgba(70,52,24,.35)'); }
  c.restore();
  for (const s of SEPT) { const u = S.pt(s, 1), d = S.pt(s, -1); const k = (s === 0.14 || s === 0.86) ? 1 : 1.25; ink(c, [u, [(u[0] + d[0]) / 2, (u[1] + d[1]) / 2], d], lw * k, sd + s * 50, 0.2, '#3f2f17'); }
  ink(c, S.P.slice(0, 41), lw, sd + 7, 0.25); ink(c, S.P.slice(40), lw, sd + 9, 0.25);
  return S;
}
/* 附屬絲（每幀畫）：P 起點、方向角、長度、擺動、匙狀末端 */
function appendage(path, tips, x, y, ang, Ln, sway, spat, k) {
  const ex = x + Math.cos(ang + sway) * Ln, ey = y + Math.sin(ang + sway) * Ln, mx = x + Math.cos(ang - sway * 0.6) * Ln * 0.5, my = y + Math.sin(ang - sway * 0.6) * Ln * 0.5;
  path.moveTo(x, y); path.quadraticCurveTo(mx, my, ex, ey);
  if (spat) { const d = Math.atan2(ey - my, ex - mx); tips.moveTo(ex + Math.cos(d) * spat * 1.3, ey + Math.sin(d) * spat * 1.3); tips.ellipse(ex, ey, spat * 1.6, spat, d, 0, TAU); }
}

/* ---------- 親緣樹（象徵：6 個分類群，Seiridium 在外群） ---------- */
const tree = { x: 992, ch: [{ x: 1008, ch: [{ x: 1028, ch: [{ i: 0 }, { i: 1 }] }, { x: 1034, ch: [{ i: 2 }, { x: 1054, ch: [{ i: 3 }, { i: 4 }] }] }] }, { i: 5 }] };
(function lay(n) { if (n.i != null) { n.x = 1082; n.y = TIP(n.i); return n.y; } n.y = n.ch.map(lay).reduce((a, b) => a + b) / n.ch.length; return n.y; })(tree);
const PATHS = [];
(function walk(n, pts) { if (n.i != null) { PATHS[n.i] = pts; return; } for (const ch of n.ch) walk(ch, pts.concat([[n.x, ch.y], [ch.x, ch.y]])); })(tree, [[978, tree.y], [tree.x, tree.y]]);
PATHS.forEach(P => { let d = 0; P.cum = [0]; for (let i = 1; i < P.length; i++) { d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); P.cum.push(d); } P.len = d; });

/* ---------- 模擬 ---------- */
const R = rng(77), rain = [], drops = [], parts = [], rings = [], specks = [];
let hitIn = 0.4, wound = 0, pulse = { i: 0, p: 0, dur: 2.6 }, lit = [0, 0, 0, 0, 0, 0];
const wet = T => clamp(0.6 + 0.45 * n1(T * 0.045 + 3), 0.2, 1);
const wind = T => 0.12 + 0.1 * n1(T * 0.2 + 5);
for (let i = 0; i < 64; i++) rain.push({ x: R() * 640 - 40, y: R() * 600, v: 760 + R() * 300, l: 14 + R() * 14 });
function step(dt, T) {
  const wd = wind(T), w = wet(T);
  for (const d of rain) { d.y += d.v * dt; d.x += d.v * wd * dt; if (d.y > 610) { d.y = -R() * 60; d.x = R() * 640 - 60; } }
  for (const s of SCAB) s.o = Math.min(1, s.o + dt * 0.12 * w);   /* 潮濕時孢子團慢慢滲出 */
  if ((hitIn -= dt) < 0) { hitIn = 0.9 + R() * 1.4; const k = R() < 0.4 ? MAIN : (R() * SCAB.length) | 0, s = SCAB[k]; drops.push({ k, x: s.x - 40 - R() * 30, y: -10, tx: s.x + (R() - 0.5) * s.r * 0.6, ty: s.y }); }
  for (let i = drops.length - 1; i >= 0; i--) {
    const d = drops[i]; d.y += 640 * dt; d.x += (d.tx - d.x) * Math.min(1, dt * 4);
    if (d.y >= d.ty) { drops.splice(i, 1); burst(SCAB[d.k], d.tx, d.ty); }
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.t += dt; p.vy += 560 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.tg && p.t >= p.T) { parts.splice(i, 1); rings.push({ x: p.x, y: p.y, t: 0, s: 0.6 }); if (specks.length < 11) specks.push({ x: p.x, y: p.y, r: 1.3 + R() * 1.3, t: T }); wound = Math.min(1, wound + 0.05); }
    else if (!p.tg && (p.t > 1.4 || p.y > 610)) parts.splice(i, 1);
  }
  for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 0.45) rings.splice(i, 1);
  /* 親緣樹：亮光從根部沿分枝走到一個末端，再換下一個（亂數挑，不循環） */
  pulse.p += dt / pulse.dur; lit = lit.map(v => Math.max(0, v - dt * 0.18));
  if (pulse.p >= 1) { lit[pulse.i] = 1; let n; do n = (R() * 6) | 0; while (n === pulse.i); pulse = { i: n, p: 0, dur: 2 + R() * 1.6 }; }
}
function burst(s, x, y) {
  rings.push({ x, y, t: 0, s: 1 }); const amt = s.o; s.o *= 0.25;
  const n = 2 + Math.round(amt * 3);
  for (let j = 0; j < n; j++) {
    if (j === 0 && amt > 0.3 && parts.length < 24) {
      const tx = WD.x + (R() - 0.5) * 26, ty = WD.y + (R() - 0.5) * 14, Tf = 0.65 + R() * 0.35;
      parts.push({ x, y, vx: (tx - x) / Tf, vy: (ty - y) / Tf - 280 * Tf, t: 0, T: Tf, tg: 1 });
    } else if (parts.length < 30) parts.push({ x, y, vx: (R() - 0.5) * 220, vy: -140 - R() * 150, t: 0, tg: 0 });
  }
}

/* ---------- 靜態層 ---------- */
function drawStatic(c) {
  paper(c, 3);
  const r = rng(5);
  for (let i = 0; i < 10; i++) { c.globalAlpha = 0.07; c.fillStyle = '#5d6b7a'; c.beginPath(); c.ellipse(r() * 620, -14 + r() * 26, 80 + r() * 60, 24 + r() * 18, 0, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  /* 奇異果葉：圓心形，邊緣焦枯 */
  const kx = 86, ky = 292, KP = ell(kx, ky, 70, 76, 0.15, 0.05, 0.06, 2), kp = pathOf(KP, 0.6, 3);
  wash(c, kp, '#9cb46a', '#5f7a3c', 0.9);
  c.save(); c.clip(kp);
  c.globalAlpha = 0.85; c.lineWidth = 30; c.strokeStyle = '#ad7c45'; c.beginPath(); c.ellipse(kx, ky, 74, 80, 0.15, 2.2, 5.3); c.stroke();
  c.lineWidth = 12; c.strokeStyle = '#7e5428'; c.beginPath(); c.ellipse(kx, ky, 76, 82, 0.15, 2.5, 4.9); c.stroke(); c.globalAlpha = 1;
  hatch(c, kp, [kx - 70, ky - 76, kx + 70, ky + 76], 0.9, 6, 0.6, 4, 'rgba(60,70,30,.25)');
  c.restore();
  const kb = [kx + 18, ky + 70]; ink(c, [kb, [kx + 26, ky + 92], [kx + 36, ky + 112]], 2.4, 5, 0.5, '#6b5a34');
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 - 1.0 + k * 0.5, e = [kx + Math.cos(a) * 62, ky + 8 + Math.sin(a) * 66]; ink(c, [kb, [(kb[0] + e[0]) / 2 + 4, (kb[1] + e[1]) / 2], e], 1, 9 + k, 0.4, 'rgba(70,80,40,.7)'); }
  ink(c, Array.from({ length: 10 }, (_, i) => [lerp(kx + 24, kx - 60, (i / 9) ** 1.2), lerp(ky + 22, ky - 30, i / 9) - Math.sin(i / 9 * 3) * 14]), 0.8, 30, 0.5, '#5c3a1a');
  ink(c, KP, 1.7, 6, 0.6);
  label(c, 'Actinidia', 66, 392, 17, { italic: true });
  /* 芭樂枝條與葉 */
  ink(c, curve([[302, 176], [306, 140], [318, 96], [330, 48], [348, 8]]), 6, 11, 0.8, '#7a5a36');
  const gl = [leaf(316, 102, 168, 52, 27, s => Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.04)), 0.6)), leaf(326, 74, 470, 36, 24, s => Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.04)), 0.6))];
  gl.forEach((lf, i) => { const p = pathOf(lf.P, 0.5, i); wash(c, p, '#86a85c', '#4f6e34', 0.92); c.save(); c.clip(p); c.globalAlpha = 0.3; c.fillStyle = '#3f5f2a'; c.fill(pathOf(lf.Rp.concat(Array.from({ length: 12 }, (_, j) => lf.ax(1 - j / 11)) ))); c.globalAlpha = 1; c.restore(); veins(c, lf, 11, 20 + i, 0.06, 'rgba(225,235,200,.75)'); ink(c, lf.P, 1.6, 30 + i, 0.5); });
  /* 果實 */
  const FP = []; for (let i = 0; i <= 74; i++) { const t = i / 70 * TAU, sn = Math.sin(t); FP.push([FR.x + Math.cos(t) * FR.rx * (1 - 0.13 * Math.max(0, -sn) ** 2) + n1(i * 0.4) * 1.5, FR.y + sn * FR.ry]); }
  const fp = pathOf(FP, 0.4, 2);
  wash(c, fp, '#a9c272', '#5d7a38', 0.95, 3);
  c.save(); c.clip(fp);
  c.fillStyle = '#4e6e2c'; for (let k = 0; k < 5; k++) { c.globalAlpha = 0.08; c.beginPath(); c.ellipse(FR.x + 40 + k * 9, FR.y + 40 + k * 8, 150 - k * 8, 132 - k * 7, 0.4, 0, TAU); c.fill(); }
  c.globalAlpha = 0.45; c.fillStyle = '#eef3cf'; c.beginPath(); c.ellipse(FR.x - 58, FR.y - 60, 46, 30, -0.6, 0, TAU); c.fill(); c.globalAlpha = 1;
  hatch(c, fp, [FR.x + 20, FR.y - 30, FR.x + 150, FR.y + 130], -0.75, 5.5, 0.6, 3, 'rgba(50,70,30,.32)');
  stipple(c, 260, q => { const a = q() * TAU, d = Math.sqrt(q()); return [FR.x + Math.cos(a) * d * FR.rx, FR.y + Math.sin(a) * d * FR.ry, 1 + q() * 1.4]; }, 'rgba(236,240,205,.7)', 8);
  c.restore();
  /* 果頂宿存萼 */
  const cx = FR.x + 4, cy = FR.y + FR.ry - 4;
  wash(c, pathOf(ell(cx, cy, 21, 8, 0, 0.05, 0.1, 3)), '#8a7442', '#4a3820', 0.9);
  wash(c, pathOf(ell(cx, cy + 1, 10, 3.6, 0, 0.05, 0.1, 4)), '#3a2a18', null, 0.9);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.3; ink(c, [[cx + Math.cos(a) * 10, cy + 1 + Math.sin(a) * 3.6], [cx + Math.cos(a) * 19, cy + Math.sin(a) * 7]], 1.2, k * 7, 0.2, '#4a3820'); }
  ink(c, ell(cx, cy, 21, 8, 0, 0.08, 0.1, 3), 1.3, 5, 0.3, '#3a2a18');
  /* 瘡痂：粗糙凸起的褐色斑，周圍淡紅暈，中央黑點＝分生孢子盤 */
  SCAB.forEach((s, k) => {
    c.globalAlpha = 0.4; c.fillStyle = '#b8744a'; c.beginPath(); c.ellipse(s.x, s.y, s.r * 1.35, s.r * 1.2, 0, 0, TAU); c.fill();
    c.globalAlpha = 0.35; c.fillStyle = '#2f2410'; c.beginPath(); c.ellipse(s.x + 2.5, s.y + 3, s.r, s.r * 0.9, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
    const SP0 = ell(s.x, s.y, s.r, s.r * 0.9, k, 0.05, 0.16, k * 3 + 1), p = pathOf(SP0, 0.8, k);
    wash(c, p, '#8d6236', '#4d3016', 1, 2);
    c.save(); c.clip(p);
    c.globalAlpha = 0.5; c.fillStyle = '#c69a62'; c.beginPath(); c.ellipse(s.x - s.r * 0.3, s.y - s.r * 0.3, s.r * 0.55, s.r * 0.4, -0.5, 0, TAU); c.fill(); c.globalAlpha = 1;
    stipple(c, s.r * 3, q => { const a = q() * TAU, d = Math.sqrt(q()) * s.r; return [s.x + Math.cos(a) * d, s.y + Math.sin(a) * d * 0.9, 1 + q() * 1.6]; }, 'rgba(214,180,128,.55)', 70 + k);
    const rr = rng(60 + k); for (let i = 0; i < s.r * 1.4; i++) { const a = rr() * TAU, d = rr() * s.r, x = s.x + Math.cos(a) * d, y = s.y + Math.sin(a) * d * 0.9, b = rr() * TAU, l = 2 + rr() * 4; ink(c, [[x, y], [x + Math.cos(b) * l, y + Math.sin(b) * l]], 0.8, k * 30 + i, 0.3, 'rgba(60,36,16,.7)'); }
    c.restore();
    c.beginPath(); for (const a of s.ac) { c.moveTo(a.x + 1.6 * a.z, a.y); c.arc(a.x, a.y, 1.6 * a.z, 0, TAU); } c.fillStyle = '#1a120b'; c.fill();
    ink(c, SP0, 1.6, k * 5 + 2, 0.6, '#3a2412');
  });
  /* 傷口：一道擦傷，露出淡色果肉 */
  { const ca = Math.cos(WD.a), sa = Math.sin(WD.a), P = []; for (let i = 0; i <= 16; i++) { const u = (i / 16 - 0.5) * 56, w = 6.5 * Math.sin(Math.PI * i / 16) + 0.5; P.push([u, -w]); } for (let i = 16; i >= 0; i--) { const u = (i / 16 - 0.5) * 56, w = 4.5 * Math.sin(Math.PI * i / 16) + 0.5; P.push([u, w + n1(i * 0.9) * 1.2]); }
    const Q = P.map(q => [WD.x + q[0] * ca - q[1] * sa, WD.y + q[0] * sa + q[1] * ca]);
    wash(c, pathOf(Q, 0.3, 4), '#efe6c0', '#a08850', 1, 1.6); ink(c, Q.slice(0, 17), 1.4, 4, 0.5, '#4a3418'); ink(c, Q.slice(17), 1, 5, 0.5, '#6a5028');
    for (let k = 0; k < 5; k++) { const u = (k / 4 - 0.5) * 36, x = WD.x + u * ca, y = WD.y + u * sa; ink(c, [[x - sa * 6, y + ca * 6], [x - sa * 11 + 2, y + ca * 11]], 0.7, k, 0.3, 'rgba(70,50,20,.6)'); } }
  ink(c, FP, 2.2, 4, 0.8);
  label(c, 'Psidium guajava', 300, 452, 18, { italic: true });
  /* 薤白：細長葉，其中一片有葉枯斑、葉尖乾枯 */
  const AL = [[[498, 600], [494, 470], [486, 330], [470, 200], [452, 120]], [[504, 600], [506, 460], [512, 320], [520, 200], [540, 132]], [[508, 600], [520, 480], [548, 380], [580, 320]], [[500, 600], [486, 500], [462, 430], [446, 400]]];
  AL.forEach((Q, i) => { const P = curve(Q, 8); ink(c, P, 8.5, 40 + i, 0.5, '#7d9e5c'); ink(c, P.map(q => [q[0] + 1.6, q[1]]), 2.2, 44 + i, 0.4, 'rgba(60,85,45,.6)'); });
  { const P = curve(AL[1], 8), n = P.length, seg = (a, b) => P.slice(Math.round(a * n), Math.round(b * n));
    ink(c, seg(0.44, 0.62), 9, 50, 0.3, '#c9ab6e'); ink(c, seg(0.47, 0.59), 5, 51, 0.3, '#a17a44'); ink(c, seg(0.84, 1), 8, 52, 0.3, '#d2b77c');
    stipple(c, 14, q => { const p = P[Math.round((0.47 + q() * 0.12) * n)]; return [p[0] + (q() - 0.5) * 3, p[1], 1.6]; }, '#22160c', 9); }
  label(c, 'Allium', 548, 562, 17, { italic: true }); label(c, 'macrostemon', 556, 582, 17, { italic: true });
  /* 芒果葉：長披針形，灰斑 */
  const ml = leaf(40, 578, 440, 488, 36, s => Math.pow(Math.sin(Math.PI * Math.min(1, s * 1.02)), 0.75) * (s > 0.75 ? 1 - (s - 0.75) * 1.2 : 1));
  const mp = pathOf(ml.P, 0.5, 6); wash(c, mp, '#6f9654', '#3f5f2e', 0.95);
  c.save(); c.clip(mp); c.globalAlpha = 0.3; c.fillStyle = '#2f4a22'; c.fill(pathOf(ml.Lp.concat(Array.from({ length: 12 }, (_, j) => ml.ax(1 - j / 11))))); c.globalAlpha = 1; c.restore();
  veins(c, ml, 15, 70, 0.05, 'rgba(220,232,190,.7)');
  [[0.22, 0.3, 13, 9], [0.4, -0.35, 17, 11], [0.55, 0.35, 11, 8], [0.66, -0.2, 14, 9], [0.8, 0.25, 9, 6]].forEach(([s, f, a, b], k) => {
    const q = ml.ax(s, f), P = ell(q[0], q[1], a, b, -0.22 + k * 0.3, 0.05, 0.18, k * 5), p = pathOf(P, 0.6, k);
    wash(c, pathOf(ell(q[0], q[1], a + 3, b + 3, -0.22, 0, 0.15, k)), '#cfc27a', null, 0.5);
    wash(c, p, '#a7a69c', '#4e3a28', 1, 2.4); ink(c, P, 1.2, k * 9, 0.4, '#3d2c1c');
    stipple(c, 4 + k, rr => [q[0] + (rr() - 0.5) * a, q[1] + (rr() - 0.5) * b, 1.6], '#241a12', 90 + k);
  });
  ink(c, ml.P, 1.8, 72, 0.5);
  label(c, 'Mangifera indica', 330, 580, 17, { italic: true });
  /* 引線：薤白葉枯斑 → 放大圓 */
  const lx = 511, ly = 345, dx = IN.x - lx, dy = IN.y - ly, d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d;
  c.beginPath(); c.arc(lx, ly, 13, 0, TAU); c.moveTo(lx + nx * 13, ly + ny * 13); c.lineTo(IN.x + nx * IN.r, IN.y + ny * IN.r); c.moveTo(lx - nx * 13, ly - ny * 13); c.lineTo(IN.x - nx * IN.r, IN.y - ny * IN.r);
  c.strokeStyle = 'rgba(58,42,32,.5)'; c.lineWidth = 1.1; c.stroke();
  /* 條碼與親緣樹 */
  ['ITS', 'tef1-α', 'tub2'].forEach((g, i) => {
    const y = 52 + i * 24, rr = rng(200 + i); label(c, g, 990, y, 16, { hand: true, align: 'left' });
    const cols = ['#5b7f9e', '#a4492f', '#7d9e5c', '#c9a14a'];
    for (let x = 1046; x < 1184;) { const w = 2 + rr() * 5; c.globalAlpha = 0.85; c.fillStyle = cols[(rr() * 4) | 0]; c.fillRect(x, y - 8, w, 16); x += w + 1 + rr() * 2.5; }
    c.globalAlpha = 1; ink(c, [[1044, y - 10], [1186, y - 10]], 0.8, i, 0.3); ink(c, [[1044, y + 10], [1186, y + 10]], 0.8, i + 5, 0.3);
  });
  arrow(c, curve([[1112, 112], [1050, 124], [992, 136], [972, tree.y - 26]]), 1.3, 8, 9);
  (function draw(n) { if (n.i != null) return; const ys = n.ch.map(ch => ch.y); ink(c, [[n.x, Math.min(...ys)], [n.x, Math.max(...ys)]], 1.8, n.x, 0.4); n.ch.forEach((ch, k) => { ink(c, [[n.x, ch.y], [(n.x + ch.x) / 2, ch.y], [ch.x, ch.y]], 1.8, n.x + k * 7, 0.4); draw(ch); }); })(tree);
  ink(c, [[978, tree.y], [tree.x, tree.y]], 1.8, 3, 0.3);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(1086, TIP(i), 4, 0, TAU); c.fillStyle = i === 0 ? '#a4492f' : i === 5 ? '#6b7f8e' : '#93763f'; c.fill(); c.lineWidth = 1; c.strokeStyle = INK; c.stroke(); }
  label(c, 'sp. nov.', 1096, TIP(0), 16, { italic: true, align: 'left', col: '#a4492f' });
  label(c, 'Seiridium', 1096, TIP(5), 16, { italic: true, align: 'left' });
  ink(c, [[1150, TIP(0) - 8], [1150, TIP(2)], [1150, TIP(4) + 8]], 1.2, 9, 0.3); ink(c, [[1143, TIP(0) - 8], [1150, TIP(0) - 8]], 1.2, 10, 0.1); ink(c, [[1143, TIP(4) + 8], [1150, TIP(4) + 8]], 1.2, 11, 0.1);
  c.save(); c.translate(1168, (TIP(0) + TIP(4)) / 2); c.rotate(Math.PI / 2); label(c, 'Pestalotiopsis', 0, 0, 16, { italic: true }); c.restore();
    /* 並排的六個孢子（外形幾乎相同，附屬絲每幀畫） */
  for (let i = 0; i < 6; i++) spore(c, LU.x0 + i * LU.dx, LU.y, -Math.PI / 2, 76, 16, 300 + i * 11, 1.2);
  ink(c, [[600, 590], [1180, 590]], 0.8, 4, 0.6, 'rgba(58,42,32,.35)');
}
function drawStaticFront(c) {
  /* 放大圓：水膜中的新種分生孢子 */
  c.save(); c.beginPath(); c.arc(IN.x, IN.y, IN.r + 11, 0, TAU); c.fillStyle = 'rgba(243,234,214,.95)'; c.fill();
  c.beginPath(); c.arc(IN.x, IN.y, IN.r, 0, TAU); c.clip(); c.fillStyle = '#e1ebe8'; c.fillRect(IN.x - IN.r, IN.y - IN.r, IN.r * 2, IN.r * 2);
  const r = rng(14); for (let i = 0; i < 7; i++) { c.globalAlpha = 0.07; c.fillStyle = '#9fb9bf'; c.beginPath(); c.ellipse(IN.x + (r() - 0.5) * 260, IN.y + (r() - 0.5) * 260, 40 + r() * 50, 22 + r() * 30, r() * 3, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  spore(c, SP.x, SP.y, SP.a, SP.len, SP.wid, 17, 2);
  c.restore();
  ink(c, ell(IN.x, IN.y, IN.r, IN.r, 0, 0.04, 0.003, 2), 3.2, 8, 0.6);
  ink(c, ell(IN.x, IN.y, IN.r + 7, IN.r + 7, 0, 0.04, 0.003, 5), 1, 9, 0.5, 'rgba(58,42,32,.6)');
  /* 比例尺 10 µm（孢子平均長約 36 µm） */
  const k = SP.len / 35.8 * 10, bx = IN.x - 30, by = IN.y + 118;
  ink(c, [[bx, by], [bx + k / 2, by], [bx + k, by]], 2.2, 3, 0.2); ink(c, [[bx, by - 5], [bx, by + 5]], 1.2, 4, 0.1); ink(c, [[bx + k, by - 5], [bx + k, by + 5]], 1.2, 5, 0.1);
  label(c, '10 µm', bx + k / 2, by + 17, 17, { hand: true });
  label(c, 'Pestalotiopsis alliispathulata', IN.x, IN.y + IN.r + 30, 21, { italic: true });
}

/* ---------- 每幀動態層 ---------- */
function drawDynamic(c, T) {
  const w = wet(T), wd = wind(T);
  /* 孢子盤滲出的黑色孢子團 */
  const blob = new Path2D(), sh = new Path2D();
  SCAB.forEach(s => { for (const a of s.ac) { const k = s.o * w * (0.75 + 0.35 * n1(T * 0.4 + a.ph)), rr = (1.4 + 2.6 * k) * a.z; if (rr < 1.7) continue; const y = a.y - rr * 0.35; blob.moveTo(a.x + rr, y); blob.ellipse(a.x, y, rr, rr * 0.85, 0, 0, TAU); sh.moveTo(a.x - rr * 0.35 + rr * 0.3, y - rr * 0.35); sh.arc(a.x - rr * 0.35, y - rr * 0.35, rr * 0.3, 0, TAU); } });
  c.fillStyle = '#140d08'; c.fill(blob); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(sh);
  /* 傷口：落下的孢子與慢慢擴大的褐暈 */
  if (wound > 0) { c.globalAlpha = 0.18 + 0.3 * wound; c.fillStyle = '#8a5a2c'; c.beginPath(); c.ellipse(WD.x, WD.y, 26 + 10 * wound, 14 + 7 * wound, WD.a, 0, TAU); c.fill(); c.globalAlpha = 1; }
  c.beginPath(); for (const s of specks) { c.moveTo(s.x + s.r, s.y); c.arc(s.x, s.y, s.r, 0, TAU); } c.fillStyle = '#1a120b'; c.fill();
  /* 雨 */
  c.beginPath(); for (const d of rain) { c.moveTo(d.x, d.y); c.lineTo(d.x - d.l * wd, d.y - d.l); }
  c.strokeStyle = `rgba(86,112,140,${0.25 + 0.25 * w})`; c.lineWidth = 1.2; c.stroke();
  /* 打向瘡痂的大雨滴 */
  c.beginPath(); for (const d of drops) { c.moveTo(d.x + 4, d.y); c.ellipse(d.x, d.y, 4, 6, 0, 0, TAU); }
  c.fillStyle = 'rgba(190,214,230,.85)'; c.fill(); c.strokeStyle = 'rgba(58,42,32,.7)'; c.lineWidth = 0.9; c.stroke();
  /* 水花 */
  c.beginPath(); for (const g of rings) { const k = g.t / 0.45, rr = (3 + 14 * k) * g.s; for (let j = 0; j < 5; j++) { const a = -Math.PI * (0.1 + j * 0.2); c.moveTo(g.x + Math.cos(a) * rr * 0.55, g.y + Math.sin(a) * rr * 0.55); c.lineTo(g.x + Math.cos(a) * rr, g.y + Math.sin(a) * rr); } }
  c.strokeStyle = 'rgba(60,90,120,.75)'; c.lineWidth = 1.3; c.stroke();
  /* 帶孢子的小水滴 */
  c.beginPath(); for (const p of parts) { c.moveTo(p.x + 4.2, p.y); c.arc(p.x, p.y, 4.2, 0, TAU); } c.fillStyle = 'rgba(184,208,224,.8)'; c.fill(); c.strokeStyle = 'rgba(58,42,32,.7)'; c.lineWidth = 0.8; c.stroke();
  c.beginPath(); for (const p of parts) { c.moveTo(p.x + 2, p.y + 0.6); c.arc(p.x, p.y + 0.6, 2, 0, TAU); } c.fillStyle = '#1d140c'; c.fill();
  /* 親緣樹：亮光沿分枝走 */
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < 6; i++) if (lit[i] > 0.02) treeLine(c, PATHS[i], PATHS[i].len, `rgba(214,140,50,${0.7 * lit[i]})`, 3.4);
  const P = PATHS[pulse.i], e = pulse.p * P.len; treeLine(c, P, e, 'rgba(214,120,40,.9)', 3.6);
  const h = posAt(P, e); c.beginPath(); c.arc(h[0], h[1], 5.5, 0, TAU); c.fillStyle = 'rgba(240,170,70,.9)'; c.fill();
  c.beginPath(); for (let i = 0; i < 6; i++) if (lit[i] > 0.05) { c.moveTo(1086 + 4 + 3 * lit[i], TIP(i)); c.arc(1086, TIP(i), 4 + 3 * lit[i], 0, TAU); } c.strokeStyle = 'rgba(214,120,40,.8)'; c.lineWidth = 2; c.stroke();
  c.lineCap = 'butt'; c.lineJoin = 'miter';
  /* 並排孢子的附屬絲 */
  const ap = new Path2D(), tp = new Path2D();
  for (let i = 0; i < 6; i++) {
    const x = LU.x0 + i * LU.dx, top = LU.y - 38, sp = i === LU.odd ? 3 : 0;
    [-0.55, 0, 0.5].forEach((o, j) => appendage(ap, tp, x, top + 2, -Math.PI / 2 + o, 40 - Math.abs(o) * 6, 0.1 * n1(T * 0.5 + i * 7 + j * 3), sp, j));
    ap.moveTo(x, LU.y + 37); ap.lineTo(x + n1(T * 0.4 + i) * 1.5, LU.y + 50);
  }
  c.strokeStyle = 'rgba(70,80,80,.9)'; c.lineWidth = 1.3; c.stroke(ap); c.fillStyle = '#eef3f1'; c.fill(tp); c.stroke(tp);
}
function treeLine(c, P, e, col, w) {
  c.beginPath(); c.moveTo(P[0][0], P[0][1]);
  for (let i = 1; i < P.length; i++) { if (P.cum[i] <= e) c.lineTo(P[i][0], P[i][1]); else { const q = posAt(P, e); c.lineTo(q[0], q[1]); break; } }
  c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function posAt(P, e) { for (let i = 1; i < P.length; i++) if (P.cum[i] >= e) { const u = (e - P.cum[i - 1]) / ((P.cum[i] - P.cum[i - 1]) || 1); return [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)]; } return P[P.length - 1]; }
function drawDynamicFront(c, T) {
  /* 放大圓裡：附屬絲在水膜中輕擺；水膜裡的微粒漂動 */
  const ca = Math.cos(SP.a), sa = Math.sin(SP.a), ax = SP.x + ca * SP.len / 2, ay = SP.y + sa * SP.len / 2, bx = SP.x - ca * SP.len / 2, by = SP.y - sa * SP.len / 2;
  const ap = new Path2D(), tp = new Path2D(), Lap = SP.len / 35.8 * 20.3;
  [-0.62, -0.12, 0.36].forEach((o, j) => appendage(ap, tp, ax - ca * 2, ay - sa * 2, SP.a + o, Lap * (1 - Math.abs(o) * 0.08), 0.09 * n1(T * 0.35 + j * 5) + 0.03 * n1(T * 1.1 + j), 4.2, j));
  const bl = SP.len / 35.8 * 6, sw = 0.05 * n1(T * 0.3 + 9);
  ap.moveTo(bx + ca * 2, by + sa * 2); ap.quadraticCurveTo(bx - ca * bl * 0.5, by - sa * bl * 0.5 + sw * 20, bx - Math.cos(SP.a + sw) * bl, by - Math.sin(SP.a + sw) * bl);
  c.lineCap = 'round'; c.strokeStyle = 'rgba(60,72,72,.95)'; c.lineWidth = 3.4; c.stroke(ap); c.strokeStyle = 'rgba(244,250,248,.95)'; c.lineWidth = 1.5; c.stroke(ap);
  c.fillStyle = '#f1f6f4'; c.fill(tp); c.strokeStyle = 'rgba(50,60,60,.95)'; c.lineWidth = 1.6; c.stroke(tp); c.lineCap = 'butt';
  c.beginPath(); for (let i = 0; i < 9; i++) { const x = IN.x + n1(T * 0.08 + i * 13) * 120, y = IN.y + n1(T * 0.08 + i * 13 + 50) * 120 - 20; c.moveTo(x + 1.6, y); c.arc(x, y, 1.6, 0, TAU); } c.fillStyle = 'rgba(110,140,150,.45)'; c.fill();
}

return { warm: 7, step, drawStatic, drawDynamic, drawStaticFront, drawDynamicFront };
});
