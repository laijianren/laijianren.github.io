/* 日本進口梨穗驗出蘋果莖痘斑病毒（ASPV），防檢署追回封存：即時繪製場景，C 風格，世界座標 1200x600。
   A 東勢 12 月的橫山梨母樹，枝梢寄接帶花芽的梨穗、接口纏嫁接膠帶　B 接口縱切放大：絲狀病毒順著維管束越過接口進入砧木
   C 梨葉病徵：細脈黃化、沿脈紅色斑駁、紫紅至黑色小斑　D 梨山國產梨穗與價格牌 800–900 → 600　E 日本→臺灣、300 多件封存箱與「暫勿急於嫁接」告示
   F 邊境 RT-PCR 檢測花芽　G 熱處理脫毒（35°C 或 40/30°C，2–3 週）。
   會動：病毒絲沿維管束漂移、部分留在砧木（上限 5）、膠帶尾巴隨風、小鳥在枝間飛停、梨山雲霧飄、價格牌晃與數字跳到 600、
   凝膠條帶發光、熱處理溫度日夜起伏、葉斑逐漸增加（上限 16）、輸入路線虛線流動。連續演變，不循環。 */
LIVE.scene("taiwan-japan-pear-scion-aspv-recall", L => {
const { rng, n1, clamp, lerp, ink, ell, pathOf, curve, wash, hatch, stipple, paper, label, letter, arrow, flow, at, TAU, INK } = L;
const BARK = '#6e5440', BUD = '#8a4e34', TAPE = 'rgba(252,252,248,.95)', RED = '#b8402c', VIR = '#5a3a6e';
const VI = { x: 650, y: 190, r: 122 }, LI = { x: 650, y: 452, r: 88 };
const E = (x, y, rx, ry, a = 0) => pathOf(ell(x, y, rx, ry, a, 0));
const st = (c, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.stroke(); };

/* ---------- 樹：主枝、側枝、寄接點 ---------- */
const LIMBS = [
  [[246, 390], [200, 300], [132, 215], [96, 146]],
  [[246, 390], [228, 285], [206, 178], [190, 100]],
  [[248, 390], [278, 278], [300, 176], [314, 92]],
  [[250, 390], [322, 324], [400, 248], [466, 178]],
  [[244, 394], [168, 358], [98, 326], [48, 298]],
  [[252, 394], [340, 372], [430, 338], [500, 310]]].map(q => curve(q, 8));
const SIDE = [], TWIG = [], PER = [], G = [];
const dirUp = a => { let d = -Math.PI / 2 - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * 0.35; };
{
  const r = rng(9);
  LIMBS.forEach((P, i) => {
    const e = at(P, 1); G.push({ x: e[0], y: e[1], a: dirUp(e[2]), s: i === 0 || i === 3 ? 1.7 : 1, w: 7, f: i });
    [0.42, 0.7].forEach((u, j) => {
      const q = at(P, u); let side = (i + j) % 2 ? 1 : -1, a = q[2] + side * (0.6 + r() * 0.3), len = 48 + r() * 30;
      let ex = q[0] + Math.cos(a) * len, ey = q[1] + Math.sin(a) * len;
      if (ex > 505 || ex < 30 || ey < 45) { a = q[2] - side * (0.6 + r() * 0.3); ex = q[0] + Math.cos(a) * len; ey = q[1] + Math.sin(a) * len; }
      const S = curve([[q[0], q[1]], [lerp(q[0], ex, 0.5), lerp(q[1], ey, 0.5) - 6], [ex, ey]], 7), w = 10 - u * 6;
      SIDE.push([S, w]);
      const m = at(S, 0.5); PER.push([m[0], m[1] - w * 0.4 - 4]);
      const t = at(S, 1);
      if (ey < 330 && ex > 40 && ex < 505) G.push({ x: t[0], y: t[1], a: dirUp(t[2]), s: 1, w: 4 }); else PER.push([ex, ey - 4]);
      for (let k = 0; k < 2; k++) { const v = at(S, 0.35 + k * 0.4), ta = v[2] + (k ? 1 : -1) * 0.8, tl = 16 + r() * 16; TWIG.push([[v[0], v[1]], [v[0] + Math.cos(ta) * tl * 0.5, v[1] + Math.sin(ta) * tl * 0.5 - 3], [v[0] + Math.cos(ta) * tl, v[1] + Math.sin(ta) * tl - 5]]); }
    });
  });
  G.forEach(g => g.ph = r() * 50);
}
function limb(c, P, w0, w1, sd, shade) {
  const n = P.length, A = [], B = [];
  for (let i = 0; i < n; i++) {
    const a = P[i ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : i], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d;
    const w = lerp(w0, w1, i / (n - 1)) / 2 * (1 + 0.1 * n1(sd + i * 0.5));
    A.push([P[i][0] + nx * w, P[i][1] + ny * w]); B.push([P[i][0] - nx * w, P[i][1] - ny * w]);
  }
  const p = pathOf(A.concat(B.slice().reverse()), 0.3, sd);
  wash(c, p, BARK, null, 0.95);
  if (shade) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of P) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); } hatch(c, p, [x0 - w0, y0 - w0, x1 + w0, y1 + w0], 0.9, 5, 0.6, sd, 'rgba(40,26,16,.45)'); }
  ink(c, A, Math.min(2, w0 * 0.25), sd, 0.4); ink(c, B, Math.min(2.2, w0 * 0.28), sd + 7, 0.4);
}
function bud(c, x, y, a, s, sd) {
  const P = ell(x, y, 7 * s, 4.8 * s, a, 0.05, 0.06, sd), p = pathOf(P);
  wash(c, p, BUD, '#4a2618', 1, 1.2);
  c.beginPath(); for (const k of [-0.4, 0.2]) { const cx = x + Math.cos(a) * k * 7 * s, cy = y + Math.sin(a) * k * 7 * s; c.moveTo(cx - Math.sin(a) * 4.4 * s, cy + Math.cos(a) * 4.4 * s); c.quadraticCurveTo(cx + Math.cos(a) * 3 * s, cy + Math.sin(a) * 3 * s, cx + Math.sin(a) * 4.4 * s, cy - Math.cos(a) * 4.4 * s); }
  st(c, 'rgba(60,30,18,.75)', 0.8);
  c.fillStyle = 'rgba(255,225,190,.45)'; c.beginPath(); c.ellipse(x - Math.sin(a) * 1.6 * s, y + Math.cos(a) * -1.6 * s, 2.2 * s, 1.2 * s, a, 0, TAU); c.fill();
  ink(c, P, 1, sd, 0.2);
}
/* 寄接的梨穗：短枝＋飽滿花芽，接口纏膠帶 */
function scion(c, g, sd) {
  const { x, y, a, s } = g, ca = Math.cos(a), sa = Math.sin(a), len = 30 * s, ex = x + ca * len, ey = y + sa * len;
  ink(c, [[x - ca * 3, y - sa * 3], [lerp(x, ex, 0.5) - sa * s, lerp(y, ey, 0.5) + ca * s], [ex, ey]], 4.6 * s, sd, 0.3, '#5e4a32');
  const la = a - 0.95; bud(c, x + ca * len * 0.5 + Math.cos(la) * 4 * s, y + sa * len * 0.5 + Math.sin(la) * 4 * s, la, 0.62 * s, sd + 1);
  bud(c, ex + ca * 5.5 * s, ey + sa * 5.5 * s, a, s, sd + 2);
  const hw = 3.6 * s, Q = [[-6, -hw], [9, -hw], [9, hw], [-6, hw]].map(q => [x + ca * q[0] * s - sa * q[1], y + sa * q[0] * s + ca * q[1]]);
  wash(c, pathOf(Q, 0.3, sd), TAPE, '#8a8a80', 1, 1);
  c.beginPath(); for (let k = -4; k <= 6; k += 3.2) { const p0 = [x + ca * k * s - sa * -hw, y + sa * k * s + ca * -hw], p1 = [x + ca * (k + 2.4) * s - sa * hw, y + sa * (k + 2.4) * s + ca * hw]; c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); }
  st(c, 'rgba(140,140,130,.7)', 0.7);
}

/* ---------- 放大圓窗 B：接口縱切 ---------- */
const STEM = [104, 276], LANES = [], uX = y => 628 + (y - STEM[0]) / 172 * 56 + 3 * n1(y * 0.05);
for (let y = 128; y <= 254; y += 21) LANES.push(y);
const R = rng(77), fil = [];
function newFil(f, x) { f.x = x; f.y = LANES[(R() * LANES.length) | 0]; f.v = 6 + R() * 8; f.len = 92 + R() * 16; f.ph = R() * 90; f.res = false; return f; }
for (let i = 0; i < 9; i++) fil.push(newFil({}, VI.x - VI.r + R() * 260));
let resN = 0;

/* ---------- 葉 C ---------- */
const LB = [600, 512], LA = Math.atan2(-118, 106), LL = 160;
const lw = (u, v) => [LB[0] + u * LL * Math.cos(LA) - v * Math.sin(LA), LB[1] + u * LL * Math.sin(LA) + v * Math.cos(LA)];
const hwL = u => 0.33 * LL * Math.pow(Math.sin(Math.PI * Math.min(1, u)), 0.85) * (1 - 0.25 * u);
const LEAFP = [], VEINS = [], SP = [];
{
  for (const k of [1, -1]) for (let i = 0; i <= 40; i++) { const u = k > 0 ? i / 40 : 1 - i / 40, ser = i % 2 ? 1.6 : 0; LEAFP.push(lw(u, k * (hwL(u) + ser))); }
  const r = rng(31);
  for (let u = 0.12; u < 0.85; u += 0.1) for (const k of [1, -1]) { const u1 = u + 0.13, V = curve([lw(u, 0), lw(u + 0.07, k * hwL(u + 0.07) * 0.5), lw(u1, k * hwL(u1) * 0.88)], 5); VEINS.push(V); }
  VEINS.forEach((V, i) => { if (i % 2 === 0 || r() < 0.5) { const q = at(V, 0.3 + r() * 0.5), o = (r() - 0.5) * 6; SP.push({ x: q[0] + o, y: q[1] + o * 0.6, r: 2.2 + r() * 1.6, t0: -6 + SP.length * 5 + r() * 2 }); } });
  SP.length = Math.min(SP.length, 16);
}

/* ---------- 其他模擬狀態 ---------- */
const birds = [0, 1].map(i => ({ x: PER[i * 4][0], y: PER[i * 4][1], cur: i * 4, st: 'sit', t: 2 + i * 3.5, vx: 0, vy: 0, tx: 0, ty: 0, ft: 0, ph: i * 17, dir: 1 }));
function pickPerch(b) { let j = b.cur, k = 0; while (j === b.cur && k++ < 8) j = (R() * PER.length) | 0; if (j === b.cur) j = (b.cur + 1) % PER.length; b.cur = j; b.tx = PER[j][0]; b.ty = PER[j][1]; }
const mist = []; for (let i = 0; i < 5; i++) mist.push({ x: 780 + R() * 230, y: 110 + R() * 90, rx: 40 + R() * 30, v: 3 + R() * 4, ph: R() * 40 });
let prT = -1;
const IMP = curve([[1094, 142], [1078, 168], [1052, 186]], 5), IMP2 = curve([[1032, 240], [1040, 320], [1050, 404]], 5);

function step(dt, T) {
  for (const f of fil) {
    f.x += (f.res ? 0 : f.v) * dt;
    if (!f.res && resN < 5 && f.x > uX(f.y) + 40 && f.x < uX(f.y) + 120 && R() < 0.012) { f.res = true; resN++; fil.push(newFil({}, VI.x - VI.r - 20 - R() * 90)); }
    if (!f.res && f.x - f.len > VI.x + VI.r) newFil(f, VI.x - VI.r - R() * 120);
  }
  for (const b of birds) {
    if (b.st === 'sit') { if ((b.t -= dt) < 0) { pickPerch(b); b.st = 'fly'; b.ft = 0; b.vy = -40; } continue; }
    const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy) || 1, sp = Math.min(130, 30 + d * 1.5);
    b.vx += ((dx / d) * sp - b.vx) * 3 * dt + n1(T * 1.2 + b.ph) * 60 * dt; b.vy += ((dy / d) * sp - b.vy) * 3 * dt + n1(T * 1.1 + b.ph + 9) * 60 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.ft += dt; if (Math.abs(b.vx) > 8) b.dir = b.vx > 0 ? 1 : -1;
    if (d < 6 || b.ft > 8) { b.x = b.tx; b.y = b.ty; b.st = 'sit'; b.t = 3 + R() * 7; }
  }
  for (const m of mist) { m.x += m.v * dt; if (m.x - m.rx > 1010) { m.x = 780 - m.rx; m.y = 110 + R() * 90; } }
}

/* ---------- 靜態層 ---------- */
function drawStatic(c) {
  paper(c, 3);
  /* 遠山與果園地面（東勢，12 月） */
  const hill = []; for (let x = 0; x <= 560; x += 20) hill.push([x, 400 + n1(x * 0.012 + 2) * 30]); hill.push([560, 496], [0, 496]);
  wash(c, pathOf(hill), '#c3ccad', null, 0.45);
  const gr = []; for (let x = 0; x <= 560; x += 16) gr.push([x, 488 + n1(x * 0.03) * 4]); gr.push([560, 600], [0, 600]);
  wash(c, pathOf(gr), '#c9b28a', '#8a6a44', 0.85);
  stipple(c, 500, q => [q() * 560, 492 + q() * 106, 0.8 + q() * 1.6], 'rgba(80,58,36,.35)', 4);
  { const r = rng(5); c.beginPath(); for (let i = 0; i < 90; i++) { const x = r() * 550, y = 494 + r() * 100, h = 6 + r() * 10; c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - h * 0.6, x + (r() - 0.5) * 8, y - h); } st(c, 'rgba(150,130,80,.7)', 1); }
  /* 橫山梨母樹 */
  wash(c, E(250, 498, 42, 7), '#8a6a44', null, 0.5);
  limb(c, curve([[250, 500], [244, 450], [247, 388]], 8), 44, 28, 1, true);
  LIMBS.forEach((P, i) => limb(c, P, 21, 7, 10 + i, true));
  SIDE.forEach(([S, w], i) => limb(c, S, w, 3.6, 30 + i, false));
  TWIG.forEach((P, i) => ink(c, curve(P, 5), 2, 60 + i, 0.3, '#5a4432'));
  G.forEach((g, i) => scion(c, g, 80 + i * 3));
  letter(c, 'A', 32, 32);
  label(c, 'Pyrus pyrifolia', 410, 576, 20, { italic: true });
  /* 接口與圓窗之間的引線 */
  const g3 = G.find(g => g.f === 3); ink(c, ell(g3.x + 4, g3.y - 4, 15, 15, 0, 0.1, 0.03, 4), 1.3, 4, 0.2);
  c.beginPath(); c.moveTo(g3.x + 12, g3.y - 16); c.lineTo(VI.x - 76, VI.y - 95); c.moveTo(g3.x + 16, g3.y + 4); c.lineTo(VI.x - 108, VI.y + 52); st(c, 'rgba(58,42,32,.6)', 1);
  /* B 圓窗：接穗（左）→ 接口 → 砧木（右）的縱切 */
  c.save(); c.beginPath(); c.arc(VI.x, VI.y, VI.r, 0, TAU); c.fillStyle = '#f6f0e0'; c.fill(); c.clip();
  const scP = pathOf([[520, STEM[0]], [uX(STEM[0]), STEM[0]], [uX(190), 190], [uX(STEM[1]), STEM[1]], [520, STEM[1]]]);
  const rsP = pathOf([[uX(STEM[0]), STEM[0]], [780, STEM[0]], [780, STEM[1]], [uX(STEM[1]), STEM[1]], [uX(190), 190]]);
  wash(c, scP, '#d6dcae', null, 0.95); wash(c, rsP, '#dfcaa0', null, 0.95);
  c.beginPath(); for (const y of LANES) { c.moveTo(520, y - 9); c.lineTo(780, y - 9); c.moveTo(520, y + 9); c.lineTo(780, y + 9); for (let x = 530 + (y % 3) * 6; x < 780; x += 22) { c.moveTo(x, y - 9); c.lineTo(x + 1, y + 9); } }
  st(c, 'rgba(110,100,60,.45)', 0.9);
  for (const y of [STEM[0], STEM[1] - 14]) { const p = pathOf([[520, y], [780, y], [780, y + 14], [520, y + 14]], 0.6, y); wash(c, p, '#8a6a48', '#4e3622', 0.95); hatch(c, p, [520, y, 780, y + 14], 0.7, 4, 0.5, y, 'rgba(40,26,16,.5)'); }
  const U = []; for (let y = STEM[0]; y <= STEM[1]; y += 6) U.push([uX(y), y]);
  ink(c, U, 5, 3, 0.8, 'rgba(250,240,210,.9)'); ink(c, U, 1.4, 5, 0.8, '#6a5034');
  for (const y of [STEM[0] - 10, STEM[1] - 6]) { const x0 = uX(y + 8) - 44, p = pathOf([[x0, y], [x0 + 92, y], [x0 + 92, y + 16], [x0, y + 16]], 0.8, y); wash(c, p, TAPE, '#8a8a80', 1, 1.2); c.beginPath(); for (let x = x0 + 4; x < x0 + 90; x += 9) { c.moveTo(x, y + 1); c.lineTo(x + 7, y + 15); } st(c, 'rgba(140,140,130,.6)', 0.8); }
  ink(c, [[600, 293], [700, 293]], 2, 7, 0.2); ink(c, [[600, 288], [600, 298]], 1.4, 8, 0.1); ink(c, [[700, 288], [700, 298]], 1.4, 9, 0.1);
  label(c, '800 nm', 650, 304, 14, { hand: true });
  c.restore();
  ink(c, ell(VI.x, VI.y, VI.r, VI.r, 0, 0.05, 0.004, 5), 2.2, 5, 0.3);
  letter(c, 'B', 548, 82, 22); label(c, 'ASPV', 652, 84, 18);
  label(c, 'Foveavirus mali', 650, 330, 19, { italic: true });
  /* C 圓窗：梨葉病徵 */
  c.save(); c.beginPath(); c.arc(LI.x, LI.y, LI.r, 0, TAU); c.fillStyle = '#f6f0e0'; c.fill(); c.clip();
  ink(c, [[LB[0] - 26, LB[1] + 20], LB], 3, 2, 0.3, '#5d6a3a');
  const lp = pathOf(LEAFP, 0.3, 4); wash(c, lp, '#6f9a4e', '#2f5228', 0.95, 1.6);
  c.save(); c.clip(lp);
  c.beginPath(); VEINS.forEach(V => { V.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); }); st(c, 'rgba(230,214,96,.75)', 5);
  { const r = rng(8); c.beginPath(); VEINS.forEach(V => { for (let k = 0.25; k < 1; k += 0.25) { const q = at(V, k), a = q[2] + (r() < 0.5 ? 1.2 : -1.2), l = 6 + r() * 6; c.moveTo(q[0], q[1]); c.lineTo(q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l); } }); st(c, 'rgba(238,222,110,.9)', 1.6);
    for (let i = 0; i < 9; i++) { const q = at(VEINS[(r() * VEINS.length) | 0], 0.3 + r() * 0.6); wash(c, pathOf(ell(q[0], q[1], 7 + r() * 5, 4 + r() * 3, r() * 3, 0, 0.3, i)), '#c2503e', null, 0.35); } }
  c.restore();
  c.beginPath(); VEINS.forEach(V => { V.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); }); st(c, 'rgba(60,80,30,.55)', 0.8);
  ink(c, [lw(0, 0), lw(0.5, 1.5), lw(1, 0)], 1.8, 6, 0.2, '#3d5228'); ink(c, LEAFP, 1.2, 7, 0.3, '#2c4426');
  c.restore();
  ink(c, ell(LI.x, LI.y, LI.r, LI.r, 0, 0.05, 0.005, 9), 2, 9, 0.3); letter(c, 'C', 572, 378, 22);
  /* D 梨山：山、果園梯田、國產梨穗木箱 */
  const m1 = [[790, 214], [808, 160], [850, 78], [880, 96], [912, 54], [948, 90], [975, 80], [998, 150], [1004, 205], [900, 220]];
  wash(c, pathOf(curve(m1, 10)), '#a9b6bd', '#6f8490', 0.6);
  const m2 = [[786, 240], [800, 196], [840, 150], [890, 168], [930, 140], [980, 172], [1006, 206], [1000, 244], [900, 250]];
  const p2 = pathOf(curve(m2, 10)); wash(c, p2, '#93a585', '#55704c', 0.75);
  stipple(c, 160, q => { const x = 800 + q() * 200, y = 160 + q() * 70; return [x, y, 1.5 + q() * 2.5]; }, 'rgba(50,80,45,.35)', 6);
  c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(820, 196 + k * 9); c.quadraticCurveTo(880, 186 + k * 9, 990, 200 + k * 9); } st(c, 'rgba(70,90,60,.4)', 0.9);
  letter(c, 'D', 796, 38, 22);
  const cr = pathOf([[834, 214], [916, 214], [912, 254], [838, 254]], 0.4, 3); wash(c, cr, '#c99a5e', '#7a5428', 1);
  c.beginPath(); for (const y of [227, 240]) { c.moveTo(836, y); c.lineTo(914, y); } st(c, 'rgba(110,70,30,.7)', 1);
  for (let i = 0; i < 9; i++) { const x = 842 + i * 8.5, h = 26 + (i % 3) * 5, a = -Math.PI / 2 + (i - 4) * 0.06; ink(c, [[x, 216], [x + Math.cos(a) * h, 216 + Math.sin(a) * h]], 3, 90 + i, 0.3, '#5e4a32'); bud(c, x + Math.cos(a) * (h + 4), 216 + Math.sin(a) * (h + 4), a, 0.55, 100 + i); }
  c.beginPath(); c.moveTo(848, 206); c.lineTo(906, 206); st(c, '#b8a060', 3);
  ink(c, [[834, 214], [916, 214], [912, 254], [838, 254], [834, 214]], 1.4, 3, 0.4);
  /* E 日本 → 臺灣，封存箱與告示 */
  const land = (P, sd) => { const p = pathOf(curve(P, 4), 0.5, sd); wash(c, p, '#dcc796', '#8a7048', 0.95); ink(c, curve(P, 4), 1.1, sd, 0.3); };
  land([[1150, 32], [1176, 30], [1186, 44], [1170, 58], [1152, 52], [1150, 32]], 1);
  land([[1166, 64], [1172, 80], [1150, 104], [1122, 118], [1098, 124], [1092, 118], [1118, 104], [1148, 84], [1166, 64]], 2);
  land([[1100, 128], [1118, 126], [1114, 134], [1100, 134], [1100, 128]], 3);
  land([[1082, 124], [1092, 130], [1090, 146], [1080, 140], [1082, 124]], 4);
  wash(c, E(1136, 100, 5, 5), '#c0392b', null, 1);
  land([[1036, 186], [1044, 196], [1042, 222], [1030, 238], [1024, 220], [1028, 198], [1036, 186]], 5);
  arrow(c, IMP, 1.4, 11, 9); arrow(c, IMP2, 1.4, 12, 9); letter(c, 'E', 1008, 402, 22);
  const box = (x, y, sd) => {
    const p = pathOf([[x, y], [x + 50, y], [x + 50, y + 34], [x, y + 34]], 0.5, sd); wash(c, p, '#c8a06a', '#7a5a30', 1);
    c.fillStyle = 'rgba(184,64,44,.85)'; c.fillRect(x + 21, y, 8, 34); c.fillRect(x, y + 14, 50, 6);
    wash(c, pathOf([[x + 4, y + 23], [x + 18, y + 22], [x + 18, y + 31], [x + 4, y + 32]], 0.5, sd + 1), 'rgba(255,255,255,.4)', '#c0392b', 1, 1.6);
    wash(c, E(x + 42, y + 6, 3, 3), '#c0392b', null, 0.9);
    ink(c, [[x, y], [x + 50, y], [x + 50, y + 34], [x, y + 34], [x, y]], 1.2, sd, 0.3);
  };
  let sd = 0; for (const [n, y] of [[2, 522], [2, 488], [2, 454], [1, 420]]) for (let i = 0; i < n; i++) box(1008 + i * 52 + (n === 1 ? 26 : 0), y, ++sd * 7);
  label(c, '300+ × 10 kg', 1060, 578, 17, { hand: true });
  ink(c, [[1156, 470], [1158, 516], [1155, 566]], 5, 4, 0.5, '#8a6a44');
  const bd = pathOf([[1124, 364], [1190, 362], [1188, 470], [1126, 472]], 0.6, 2); wash(c, bd, '#fbf8ee', '#8a7a5a', 1, 1.4);
  c.save(); c.translate(1157, 382); c.rotate(-0.15);
  wash(c, pathOf([[-20, -3], [6, -4], [8, 0], [6, 4], [-20, 3]]), '#b9c0c4', '#5a6266', 1, 1); c.fillStyle = '#6b4a2e'; c.fillRect(8, -4, 14, 8); c.restore();
  ink(c, ell(1157, 432, 23, 23, 0, 0.08, 0.03, 3), 2.4, 3, 0.3, RED);
  c.fillStyle = RED; c.fillRect(1147, 419, 6, 26); c.fillRect(1161, 419, 6, 26);
  ink(c, [[1124, 364], [1190, 362], [1188, 470], [1126, 472], [1124, 364]], 1.2, 5, 0.3);
  /* F 邊境 RT-PCR：花芽樣本、試管、凝膠 */
  letter(c, 'F', 800, 300, 22); label(c, 'RT-PCR', 922, 304, 18);
  ink(c, [[790, 432], [990, 432]], 1.6, 3, 0.4);
  wash(c, pathOf([[806, 400], [858, 400], [858, 430], [806, 430]]), '#c9ced0', '#6a7276', 1, 1);
  for (const x of [818, 844]) { const tp = pathOf([[x - 6, 362], [x + 6, 362], [x + 5, 400], [x, 412], [x - 5, 400]]); wash(c, tp, 'rgba(225,238,244,.85)', '#6a7a84', 1, 1.2); wash(c, pathOf([[x - 5, 390], [x + 5, 390], [x, 410]]), x < 830 ? '#c9a2b8' : '#e8e2d0', null, 0.9); ink(c, [[x - 6, 362], [x - 5, 400], [x, 412], [x + 5, 400], [x + 6, 362]], 1, x, 0.2); c.fillStyle = '#7a9ab0'; c.fillRect(x - 7, 356, 14, 6); }
  bud(c, 830, 342, -1.3, 0.9, 7);
  const gp = pathOf([[866, 324], [982, 324], [980, 424], [868, 424]], 0.5, 9); wash(c, gp, '#2e3a48', '#1a222c', 0.95);
  c.fillStyle = '#4b5a6a'; for (let i = 0; i < 4; i++) c.fillRect(878 + i * 26, 332, 18, 5);
  c.fillStyle = 'rgba(240,200,170,.8)'; for (let k = 0; k < 6; k++) c.fillRect(879, 346 + k * 12 - k * k * 0.6, 16, 2.2);
  c.fillRect(957, 384, 16, 3.4);
  ink(c, [[866, 324], [982, 324], [980, 424], [868, 424], [866, 324]], 1.3, 9, 0.3);
  /* G 熱處理脫毒 */
  letter(c, 'G', 800, 462, 22);
  const ch = pathOf([[812, 470], [926, 470], [926, 570], [812, 570]], 0.4, 6); wash(c, ch, '#b8bfc2', '#5a6266', 1);
  wash(c, pathOf([[822, 480], [916, 480], [916, 560], [822, 560]], 0.4, 7), '#f2e2c8', '#9a8a70', 1, 1);
  wash(c, pathOf([[856, 538], [882, 538], [878, 558], [860, 558]]), '#b0603a', '#6a3418', 1, 1);
  ink(c, [[869, 538], [868, 512], [870, 490]], 2.2, 3, 0.3, '#5e4a32');
  for (const [y, k] of [[512, 1], [500, -1], [490, 1]]) wash(c, pathOf(ell(869 + k * 9, y, 8, 4, k * 0.5, 0)), '#6f9a4e', '#2f5228', 1, 1);
  ink(c, [[812, 470], [926, 470], [926, 570], [812, 570], [812, 470]], 1.4, 6, 0.3);
  wash(c, pathOf([[936, 476], [948, 476], [948, 556], [936, 556]]), '#fbf6ea', '#9c8a70', 1);
  wash(c, E(942, 562, 9, 9), RED, '#8a2b1d', 0.95);
  for (let d = 0; d < 5; d++) ink(c, [[948, 480 + d * 18], [953, 480 + d * 18]], 0.9, d, 0.1);
  label(c, '35°C', 978, 482, 16, { hand: true }); label(c, '40/30°C', 972, 506, 15, { hand: true }); label(c, '2–3 wk', 974, 530, 15, { hand: true });
}

/* ---------- 動態層 ---------- */
const tY = v => 556 - (v - 25) / 20 * 70;
function bird(c, b, T) {
  const fly = b.st === 'fly', bob = fly ? 0 : 1.2 * n1(T * 2 + b.ph);
  c.save(); c.translate(b.x, b.y - 8 + bob); c.scale(b.dir * 1.3, 1.3);
  c.fillStyle = '#7a6248'; c.beginPath(); c.ellipse(0, 0, 9, 6, -0.15, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-7, 0); c.lineTo(-17, 3); c.lineTo(-15, -2); c.fill();
  c.fillStyle = '#5e4a36'; c.beginPath(); c.arc(8, -5, 4.6, 0, TAU); c.fill();
  c.fillStyle = '#e8dcc4'; c.beginPath(); c.ellipse(2, 3, 6, 3, 0, 0, TAU); c.fill();
  c.fillStyle = '#2a1e14'; c.beginPath(); c.moveTo(12, -6); c.lineTo(16, -4.6); c.lineTo(12, -3.6); c.fill(); c.beginPath(); c.arc(9.5, -6, 1, 0, TAU); c.fill();
  const fl = fly ? Math.sin(T * 30 + b.ph) : 0;
  c.fillStyle = '#4e3c2c'; c.beginPath(); c.moveTo(4, -2); c.quadraticCurveTo(-4, -4 - fl * 12, -10, -1 - fl * 14); c.lineTo(-4, 2); c.fill();
  if (!fly) { c.beginPath(); c.moveTo(0, 5); c.lineTo(-1, 9); c.moveTo(3, 5); c.lineTo(3, 9); st(c, '#3a2a20', 1); }
  c.restore();
}
function drawDynamic(c, T) {
  /* 膠帶尾巴隨風 */
  const wind = n1(T * 0.3) * 0.6;
  c.beginPath();
  for (const g of G) {
    const ca = Math.cos(g.a), sa = Math.sin(g.a), bx = g.x + ca * 6 * g.s + sa * 3.4 * g.s, by = g.y + sa * 6 * g.s - ca * 3.4 * g.s;
    const a1 = g.a - Math.PI / 2 + 0.6 + wind + 0.5 * n1(T * 1.6 + g.ph), a2 = a1 + 0.5 * n1(T * 2.3 + g.ph + 5), l = 6 * g.s, w = 1.8 * g.s;
    const mx = bx + Math.cos(a1) * l, my = by + Math.sin(a1) * l, tx = mx + Math.cos(a2) * l, ty = my + Math.sin(a2) * l, nx = -Math.sin(a2) * w, ny = Math.cos(a2) * w, ox = -Math.sin(a1) * w, oy = Math.cos(a1) * w;
    c.moveTo(bx + ox, by + oy); c.quadraticCurveTo(mx + ox, my + oy, tx + nx, ty + ny); c.lineTo(tx - nx, ty - ny); c.quadraticCurveTo(mx - ox, my - oy, bx - ox, by - oy); c.closePath();
  }
  c.fillStyle = TAPE; c.fill(); st(c, 'rgba(120,120,110,.8)', 0.7);
  /* 小鳥 */
  for (const b of birds) bird(c, b, T);
  /* B：病毒絲順著維管束漂過接口 */
  c.save(); c.beginPath(); c.arc(VI.x, VI.y, VI.r - 1.5, 0, TAU); c.clip(); c.beginPath();
  for (const f of fil) {
    let x = f.x + (f.res ? 4 * n1(T * 0.2 + f.ph) : 0), y = f.y + (f.res ? 3 * n1(T * 0.15 + f.ph + 3) : 0), a = Math.PI;
    c.moveTo(x, y);
    for (let k = 1; k <= 24; k++) { a = Math.PI + 1.1 * n1(f.ph + k * 0.3 + T * 0.18); x += Math.cos(a) * f.len / 24; y += Math.sin(a) * f.len / 24 * 0.8; c.lineTo(x, y); }
  }
  c.lineCap = 'round'; c.lineJoin = 'round'; st(c, VIR, 2.4); st(c, 'rgba(200,170,220,.7)', 0.8);
  c.restore();
  /* C：葉上的紫紅至黑色小斑逐漸增加 */
  for (const [col, f] of [['#8a2a4a', 1], ['#1e1016', 0.55]]) { c.beginPath(); for (const s of SP) { const k = clamp((T - s.t0) / 4, 0, 1) * f * s.r; if (k > 0) { c.moveTo(s.x + k, s.y); c.arc(s.x, s.y, k, 0, TAU); } } c.fillStyle = col; c.fill(); }
  /* D：梨山雲霧 */
  for (const m of mist) { const a = 0.45 * clamp(1 - Math.abs(m.x - 895) / 125, 0, 1); if (a <= 0) continue; c.globalAlpha = a; c.fillStyle = '#fbfaf5'; c.beginPath(); c.ellipse(m.x, m.y + 8 * n1(T * 0.1 + m.ph), m.rx, 9, 0, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  /* D：價格牌（第一次播放時從 900 跳到 600） */
  const ta = 0.12 + 0.1 * n1(T * 0.5 + 2) + 0.04 * n1(T * 1.7);
  c.beginPath(); c.moveTo(914, 218); c.lineTo(930 + Math.sin(-ta) * 2, 236); st(c, INK, 1);
  c.save(); c.translate(930, 236); c.rotate(ta);
  const tg = pathOf([[0, -4], [8, -12], [64, -12], [64, 42], [8, 42], [0, 34]]); wash(c, tg, '#f4e8c8', '#9c865e', 1, 1.2);
  c.beginPath(); c.arc(7, -3, 2.4, 0, TAU); st(c, INK, 1);
  label(c, '800–900', 37, 4, 15, { hand: true }); c.beginPath(); c.moveTo(14, 5); c.lineTo(60, 2); st(c, RED, 1.6);
  const v = prT < 0 ? 600 : Math.round(lerp(900, 600, 1 - Math.pow(1 - clamp((T - prT - 0.6) / 4, 0, 1), 3)) / 10) * 10;
  label(c, '→ ' + v, 35, 22, 18, { hand: true, col: RED }); label(c, 'NT$ / 600 g', 36, 36, 10, { hand: true });
  c.restore();
  /* E：輸入路線虛線 */
  flow(c, IMP.slice(0, -3), T, 14, 'rgba(164,73,47,.7)', 2, [4, 8]); flow(c, IMP2.slice(0, -3), T, 14, 'rgba(164,73,47,.7)', 2, [4, 8]);
  /* F：陽性條帶發光 */
  const gl = 0.5 + 0.25 * n1(T * 0.8) + 0.12 * n1(T * 2.7 + 5), gx = 939, gy = 385;
  const gg = c.createRadialGradient(gx, gy, 2, gx, gy, 24); gg.addColorStop(0, `rgba(255,190,150,${gl})`); gg.addColorStop(1, 'rgba(255,190,150,0)');
  c.fillStyle = gg; c.fillRect(gx - 26, gy - 24, 52, 48);
  c.fillStyle = `rgba(255,236,214,${0.6 + gl * 0.4})`; c.fillRect(931, 383, 16, 4);
  /* G：箱內溫度日夜起伏（40/30°C），熱氣上升 */
  const tv = 35 + 5 * n1(T * 0.12 + 2), ty = tY(tv);
  c.fillStyle = RED; c.fillRect(940, ty, 4, 556 - ty);
  c.beginPath(); for (let i = 0; i < 3; i++) { const x0 = 836 + i * 28 + (i > 0 ? 12 : 0), off = (T * 12 + i * 20) % 30; for (let k = 0; k < 2; k++) { const y0 = 556 - off - k * 30; if (y0 < 486) continue; c.moveTo(x0, y0); c.quadraticCurveTo(x0 + 4 * n1(T + i + k), y0 - 8, x0, y0 - 16); } }
  st(c, `rgba(200,90,50,${0.25 + 0.25 * (tv - 30) / 10})`, 1.2);
}
return { warm: 8, step, drawStatic, drawDynamic, onplay(T) { if (prT < 0) prT = T; } };
});
