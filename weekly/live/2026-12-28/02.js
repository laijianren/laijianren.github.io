/* CLVd（愛知縣迷你番茄，日本首見）即時繪製場景，B 風格圖版，1200x600。左：番茄（上位葉黃綠、葉脈與莖壞疽、果實未轉色或變小、落花）；
   中上圓窗：類病毒環狀 RNA（棒狀、無外殼）與一般病毒顆粒示意；右：鯨魚花屬、檢疫證明書、種子；下：手套與修枝剪、次氯酸鈉、病株袋、幼苗。
   會動：類病毒轉動複製；剪刀沾毒，或浸消毒杯，或傳到幼苗；上位葉綠↔黃綠；落花；鯨魚花擺動。不循環。 */
LIVE.scene("japan-aichi-tomato-clvd-first-record", L => {
const { rng, n1, clamp, lerp, ink, ell, pathOf, curve, wash, hatch, stipple, paper, label, at, TAU, INK } = L;
const VR = '#b8322a', LEAFG = '#6f9a4e', LEAFE = '#2f5228', YG = '#c4c25a', YGE = '#7c7a2a';

/* 共用畫法 */
/* 小葉：基部在 (x,y)，朝 a 方向，邊緣有鋸齒 */
function leaflet(x, y, len, wid, a, sd) {
  const P = [], n = 12, ca = Math.cos(a), sa = Math.sin(a), r = rng(sd);
  const w = (t, i) => wid * Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + t * 1.02)), 0.75) * (1 - 0.3 * t) * (i % 2 ? 1 : 0.84) * (0.92 + r() * 0.16);
  for (let i = 0; i <= n; i++) { const t = i / n; P.push([t * len, -w(t, i)]); }
  for (let i = n; i >= 0; i--) { const t = i / n; P.push([t * len, w(t, i + 1) * 0.95]); }
  return P.map(q => [x + q[0] * ca - q[1] * sa, y + q[0] * sa + q[1] * ca]);
}
/* 羽狀複葉：回傳 { rach, lf:[{P, base, tip}] } */
function compound(x, y, a, len, sd, sz = 1) {
  const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len + len * 0.28;
  const rach = curve([[x, y], [x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5 - len * 0.06], [ex, ey]], 5), lf = [], r = rng(sd);
  [0.3, 0.55, 0.78].forEach((u, k) => {
    const q = at(rach, u), s = (0.55 + k * 0.16) * sz;
    for (const sg of [-1, 1]) { const la = q[2] + sg * (1.05 - k * 0.12) + (r() - 0.5) * 0.2; lf.push({ P: leaflet(q[0], q[1], len * 0.3 * s, len * 0.15 * s, la, sd + k * 7 + sg), base: [q[0], q[1]], a: la, l: len * 0.3 * s }); }
  });
  const q = at(rach, 1); lf.push({ P: leaflet(ex, ey, len * 0.34 * sz, len * 0.17 * sz, q[2] + 0.1, sd + 40), base: [ex, ey], a: q[2] + 0.1, l: len * 0.34 * sz });
  return { rach, lf };
}
function drawLeaf(c, L0, col, edge, sd) {
  ink(c, L0.rach, 1.6, sd, 0.3, '#3d6234');
  L0.lf.forEach((f, i) => { const p = pathOf(f.P, 0.3, sd + i); wash(c, p, col, edge, 0.93, 1.2); ink(c, f.P, 0.75, sd + i * 5, 0.25, '#2c4426'); });
}
function fruit(c, x, y, r, col, edge, sd) {
  const P = ell(x, y, r, r * 0.94, 0, 0.06, 0.03, sd), p = pathOf(P);
  wash(c, p, col, edge, 0.97, 1.6);
  hatch(c, p, [x, y - r * 0.2, x + r, y + r], -0.7, 2.6, 0.45, sd, 'rgba(70,40,20,.35)');
  c.fillStyle = 'rgba(255,250,235,.75)'; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.35, r * 0.22, r * 0.13, -0.6, 0, TAU); c.fill();
  ink(c, P, 1.1, sd + 3, 0.2);
  c.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * TAU / 5; c.moveTo(x, y - r * 0.9); c.quadraticCurveTo(x + Math.cos(a) * r * 0.3, y - r * 0.95 + Math.sin(a) * r * 0.25, x + Math.cos(a) * r * 0.55, y - r * 0.85 + Math.sin(a) * r * 0.42); }
  c.strokeStyle = '#3f6a32'; c.lineWidth = 1.6; c.stroke();
}
/* 類病毒（示意）：一條閉合的環狀 RNA，大部分配對成細長棒狀，中間幾處沒配對的小泡；沒有外殼。加到 a（橫桿）、b（股）兩條 path 上 */
function viroid(pa, pb, x, y, ang, len, wd) {
  const ca = Math.cos(ang), sa = Math.sin(ang), n = 16, T2 = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
  const bub = i => (i === 4 || i === 9 || i === 12) ? 1.9 : 1;
  for (const sg of [-1, 1]) {
    for (let i = 0; i <= n; i++) { const u = -len / 2 + len * i / n, q = T2(u, sg * wd / 2 * bub(i)); i ? pb.lineTo(q[0], q[1]) : pb.moveTo(q[0], q[1]); }
    const e = T2(sg * (len / 2 + wd * 0.55), 0), s0 = T2(sg * len / 2, -wd / 2), s1 = T2(sg * len / 2, wd / 2);
    pb.moveTo(s0[0], s0[1]); pb.quadraticCurveTo(e[0], e[1], s1[0], s1[1]);
  }
  for (let i = 1; i < n; i++) { if (bub(i) > 1 || bub(i + 1) > 1 && i % 2) continue; const u = -len / 2 + len * i / n, p = T2(u, -wd / 2), q = T2(u, wd / 2); pa.moveTo(p[0], p[1]); pa.lineTo(q[0], q[1]); }
}
function dotV(p, x, y, a, s = 1) { const ca = Math.cos(a) * 3.6 * s, sa = Math.sin(a) * 3.6 * s; p.moveTo(x + ca, y + sa); p.ellipse(x, y, 3.6 * s, 1.5 * s, a, 0, TAU); }

/* 場景資料 */
const STEM = curve([[300, 560], [297, 480], [303, 400], [296, 320], [302, 240], [295, 160], [298, 104], [293, 70]], 5);
const NODES = [  /* y、方向、葉長、種類 0 嫩黃 1 黃綠帶壞疽 2 綠 */
  [112, -0.25, 62, 0], [138, Math.PI + 0.25, 70, 0], [176, -0.15, 92, 0], [218, Math.PI + 0.15, 118, 1],
  [272, -0.1, 140, 2], [338, Math.PI + 0.1, 148, 2], [404, Math.PI + 0.05, 120, 2], [468, 0.05, 128, 2]];
const stemX = y => { let b = STEM[0]; for (const q of STEM) if (Math.abs(q[1] - y) < Math.abs(b[1] - y)) b = q; return b[0]; };
const LEAVES = NODES.map((d, i) => ({ d, L: compound(stemX(d[0]), d[0], d[1], d[2], 100 + i * 13, d[3] === 0 ? 0.85 : 1) }));
const YOUNG = LEAVES.filter(o => o.d[3] === 0).map((o, i) => { const p = new Path2D(); o.L.lf.forEach(f => p.addPath(pathOf(f.P, 0.3, 100 + i))); return { p, ph: i * 17 + 3 }; });
const TIP = new Path2D(); [[-1.9, 16], [-1.3, 20], [-0.6, 15], [-2.5, 13]].forEach((d, i) => TIP.addPath(pathOf(leaflet(293, 72, d[1], d[1] * 0.38, d[0], 7 + i))));
YOUNG.push({ p: TIP, ph: 41 });
const CIR = { x: 700, y: 196, r: 150 };
const CELLS = [];
{ const cols = [550, 657, 752, 852], rows = [44, 138, 232, 350]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) CELLS.push([cols[i] + 4, rows[j] + 4, cols[i + 1] - 4, rows[j + 1] - 4]); }
const inCir = (x, y, m) => Math.hypot(x - CIR.x, y - CIR.y) < CIR.r - m;
const SPEC = { x: 704, y: 180 };
const HOME = { P: [452, 474, 0], C: [752, 504, -1.1], N: [862, 516, -2.1] };
const SEED = { x: 878, y: 562 };

/* 模擬 */
const R = rng(2026);
const vir = [], flowers = [], bubbles = [], sMarks = [];
function cellPt() { for (let k = 0; k < 30; k++) { const b = CELLS[(R() * CELLS.length) | 0], x = lerp(b[0] + 14, b[2] - 14, R()), y = lerp(b[1] + 12, b[3] - 12, R()); if (inCir(x, y, 22) && y < 246 && Math.hypot(x - SPEC.x, y - SPEC.y) > 50 && vir.every(v => v.die >= 0 || Math.hypot(v.tx - x, v.ty - y) > 34)) return [x, y]; } return [640, 120]; }
for (let i = 0; i < 6; i++) { const q = cellPt(); vir.push({ x: q[0], y: q[1], fx: q[0], fy: q[1], tx: q[0], ty: q[1], u: 1, a: R() * TAU, ph: R() * 80, age: 9, die: -1 }); }
let nextV = 1.2;
for (let i = 0; i < 4; i++) flowers.push({ x: 222 + R() * 90, y: 556 + R() * 18, a: R() * TAU, st: 'down', age: 20 + i, ph: R() * 50 });
let nextF = 0.8;
const H0 = { x: HOME.P[0], y: HOME.P[1], a: HOME.P[2], mode: 'dwell', at: 'P', t: 0, dur: 2.6, from: null, to: null, load: 2 };
function go(to) { H0.mode = 'move'; H0.from = [H0.x, H0.y, H0.a]; H0.to = to; H0.t = 0; H0.dur = 1.5 + R() * 0.6; }
function step(dt, T) {
  /* 類病毒：複製、穿過細胞壁移到別的細胞 */
  if ((nextV -= dt) < 0) {
    nextV = 2.2 + R() * 2.6;
    const live = vir.filter(v => v.die < 0), par = live[(R() * live.length) | 0], q = cellPt();
    if (par) vir.push({ x: par.x, y: par.y, fx: par.x, fy: par.y, tx: q[0], ty: q[1], u: 0, a: par.a, ph: R() * 80, age: 0, die: -1 });
    if (live.length >= 14) live[(R() * 4) | 0].die = 0;
  }
  for (let i = vir.length - 1; i >= 0; i--) {
    const v = vir[i]; v.age += dt; if (v.u < 1) v.u = Math.min(1, v.u + dt / 5);
    const e = v.u * v.u * (3 - 2 * v.u);
    v.x = lerp(v.fx, v.tx, e) + n1(T * 0.2 + v.ph) * 5; v.y = lerp(v.fy, v.ty, e) + n1(T * 0.2 + v.ph + 20) * 4;
    v.a += dt * 0.18 * n1(T * 0.05 + v.ph);
    if (v.die >= 0 && (v.die += dt) > 2) vir.splice(i, 1);
  }
  /* 落花 */
  if ((nextF -= dt) < 0) { nextF = 2.6 + R() * 4.5; flowers.push({ x: 214 + R() * 22, y: 446, a: R() * TAU, st: 'fall', vy: 10, age: 0, ph: R() * 50, gy: 554 + R() * 22 }); }
  for (const f of flowers) {
    f.age += dt;
    if (f.st === 'fall') { f.vy = Math.min(55, f.vy + 40 * dt); f.y += f.vy * dt; f.x += n1(T * 0.6 + f.ph) * 26 * dt + 6 * dt; f.a += dt * 1.6 * n1(T * 0.3 + f.ph); if (f.y >= f.gy) { f.st = 'down'; f.age = 0; } }
  }
  const down = flowers.filter(f => f.st === 'down');
  if (down.length > 8) flowers.splice(flowers.indexOf(down.sort((a, b) => b.age - a.age)[0]), 1);
  /* 手與修枝剪 */
  H0.t += dt;
  if (H0.mode === 'move') {
    const u = clamp(H0.t / H0.dur, 0, 1), e = u * u * (3 - 2 * u);
    H0.x = lerp(H0.from[0], H0.to[0], e) + n1(T * 0.7) * 2; H0.y = lerp(H0.from[1], H0.to[1], e) - Math.sin(Math.PI * e) * 24; H0.a = lerp(H0.from[2], H0.to[2], e);
    if (u >= 1) { H0.mode = 'dwell'; H0.t = 0; H0.at = H0.to === HOME.P ? 'P' : H0.to === HOME.C ? 'C' : 'N'; H0.dur = H0.at === 'P' ? 2.2 + R() * 1.4 : 1.8 + R() * 0.9;
      if (H0.at === 'N' && H0.load > 0.5) { const n = Math.min(3, Math.round(H0.load)); for (let k = 0; k < n && sMarks.length < 7; k++) sMarks.push({ x: SEED.x - 22 + R() * 44, y: SEED.y - 52 + R() * 34, a: R() * 3 }); H0.load = Math.max(0, H0.load - 3); } }
  } else {
    const hp = HOME[H0.at]; H0.x = hp[0] + n1(T * 0.5 + 3) * 4; H0.y = hp[1] + n1(T * 0.45 + 9) * 3; H0.a = hp[2] + n1(T * 0.3) * 0.05;
    if (H0.at === 'P') H0.load = Math.min(9, H0.load + dt * 2.2);
    if (H0.at === 'C') { H0.load = Math.max(0, H0.load - dt * 5); if (bubbles.length < 18 && R() < dt * 9) bubbles.push({ x: 744 + R() * 20, y: 528, ph: R() * 30 }); }
    if (H0.t > H0.dur) go(H0.at === 'P' ? (R() < 0.55 ? HOME.C : HOME.N) : H0.at === 'C' ? HOME.N : HOME.P);
  }
  for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.y -= 26 * dt; b.x += n1(T + b.ph) * 8 * dt; if (b.y < 482) bubbles.splice(i, 1); }
}

/* 靜態層 */
function drawStatic(c) {
  paper(c, 12);
  /* 地面 */
  const G = []; for (let x = 0; x <= 1200; x += 20) G.push([x, 552 + n1(x * 0.02 + 4) * 3]); G.push([1200, 600], [0, 600]);
  const gp = pathOf(G); wash(c, gp, '#d3bf98', '#9a7f58', 0.85);
  c.save(); c.clip(gp); stipple(c, 700, q => [q() * 1200, 552 + q() * 48, 0.7 + q() * 1.5], 'rgba(90,64,40,.35)', 3); c.restore();
  ink(c, G.slice(0, 61), 1.4, 2, 0.5, 'rgba(58,42,32,.7)');
  /* 番茄莖（有毛），上段有褐色壞疽條紋 */
  [[0, 0.4, 8.5], [0.38, 0.75, 6.5], [0.73, 1, 4.2]].forEach(([a, b, w], i) => { const S = STEM.slice(Math.floor(a * (STEM.length - 1)), Math.ceil(b * (STEM.length - 1)) + 1); ink(c, S, w + 2, 20 + i, 0.4, '#2f4a2a'); ink(c, S, w, 23 + i, 0.4, '#5f8a48'); });
  c.beginPath(); for (let i = 2; i < STEM.length - 1; i += 1) { const q = STEM[i], s = i % 2 ? 1 : -1; c.moveTo(q[0] + s * 3, q[1]); c.lineTo(q[0] + s * 7, q[1] - 3); } c.strokeStyle = 'rgba(70,100,50,.55)'; c.lineWidth = 0.7; c.stroke();
  [[198, 226, -1], [206, 250, 1], [236, 262, -0.5], [270, 296, 0.8], [180, 196, 0.3]].forEach(([y0, y1, k], i) => { const x0 = stemX(y0) + k * 1.6, x1 = stemX(y1) + k * 1.6; ink(c, [[x0, y0], [lerp(x0, x1, 0.5) + k, (y0 + y1) / 2], [x1, y1]], 3.4, 60 + i, 0.3, '#5e2c12'); });
  /* 葉 */
  LEAVES.forEach((o, i) => {
    const k = o.d[3];
    drawLeaf(c, o.L, k === 0 ? YG : k === 1 ? '#a9b45a' : (i > 5 ? '#79a052' : LEAFG), k === 0 ? YGE : LEAFE, 300 + i * 11);
    if (k === 1) { /* 葉脈壞疽：主脈與側脈變褐 */
      ink(c, o.L.rach, 2.2, 70, 0.3, '#7a3e1c');
      o.L.lf.forEach((f, j) => { const ca = Math.cos(f.a), sa = Math.sin(f.a); ink(c, [f.base, [f.base[0] + ca * f.l * 0.85, f.base[1] + sa * f.l * 0.85]], 1.5, 80 + j, 0.3, '#7a3e1c');
        c.beginPath(); for (let t = 0.25; t < 0.8; t += 0.18) { const bx = f.base[0] + ca * f.l * t, by = f.base[1] + sa * f.l * t; for (const s of [-1, 1]) { c.moveTo(bx, by); c.lineTo(bx + ca * f.l * 0.12 - sa * s * f.l * 0.14, by + sa * f.l * 0.12 + ca * s * f.l * 0.14); } } c.strokeStyle = 'rgba(110,54,24,.85)'; c.lineWidth = 0.9; c.stroke(); });
    } else if (k === 2) {
      o.L.lf.forEach(f => { const ca = Math.cos(f.a), sa = Math.sin(f.a); c.beginPath(); c.moveTo(f.base[0], f.base[1]); c.lineTo(f.base[0] + ca * f.l * 0.8, f.base[1] + sa * f.l * 0.8); c.strokeStyle = 'rgba(40,70,30,.5)'; c.lineWidth = 0.7; c.stroke(); });
    }
  });
  /* 生長點 */
  wash(c, TIP, '#d2cf6a', YGE, 0.95, 1); c.save(); c.globalAlpha = 0.8; c.strokeStyle = '#4c5a24'; c.lineWidth = 0.8; c.stroke(TIP); c.restore();
  /* 果房：T1 右上（未轉色、變小）、T2 左（轉色不一）、花房 T3 左下 */
  const truss = (x0, y0, pts) => { ink(c, curve([[x0, y0], ...pts.map(p => [p[0], p[1] - p[2] - 6])], 5).slice(0, 999), 1.8, x0, 0.3, '#3d6234'); pts.forEach((p, i) => ink(c, [[p[0] + (i % 2 ? 4 : -4), p[1] - p[2] - 12], [p[0], p[1] - p[2]]], 1.2, x0 + i, 0.2, '#3d6234')); pts.forEach((p, i) => fruit(c, p[0], p[1], p[2], p[3], p[4], x0 + i * 3)); };
  const GR = ['#9cbc62', '#5f7f30'], OR = ['#e0a03c', '#9a5e1a'], RD = ['#c9442e', '#7e2416'], PK = ['#cfb25a', '#8a6a24'];
  truss(304, 286, [[352, 320, 13, ...GR], [378, 336, 10, ...GR], [402, 324, 8, ...PK], [424, 342, 6, ...GR], [444, 330, 5, ...GR]]);
  truss(296, 352, [[262, 388, 14, ...RD], [234, 400, 12, ...OR], [208, 394, 10, ...PK], [186, 412, 7, ...GR]]);
  ink(c, curve([[298, 420], [262, 430], [232, 436], [212, 440]], 5), 1.6, 9, 0.3, '#3d6234');
  [[248, 434, 0.3], [226, 442, 1.2], [207, 446, 2]].forEach((q, i) => { ink(c, [[q[0] + 3, q[1] - 6], [q[0], q[1]]], 1, 9 + i, 0.2, '#3d6234'); bloom(c, q[0], q[1] + 3, q[2], 1, 6); });
  /* 放大圓窗：引線、細胞、一般病毒顆粒（示意，有蛋白質外殼的粗棒） */
  c.beginPath(); c.moveTo(310, 70); c.lineTo(CIR.x - CIR.r + 8, CIR.y - 50); c.moveTo(310, 92); c.lineTo(CIR.x - CIR.r + 22, CIR.y + 94); c.strokeStyle = 'rgba(58,42,32,.45)'; c.lineWidth = 1; c.stroke();
  ink(c, ell(300, 82, 22, 26, 0, 0.08, 0.04, 2), 1, 4, 0.3, 'rgba(58,42,32,.6)');
  c.save(); const cp = new Path2D(); cp.arc(CIR.x, CIR.y, CIR.r, 0, TAU); c.clip(cp);
  c.fillStyle = '#d9c99a'; c.fillRect(CIR.x - CIR.r, CIR.y - CIR.r, CIR.r * 2, CIR.r * 2);
  CELLS.forEach((b, i) => { const p = pathOf([[b[0], b[1] + 6], [b[0] + 6, b[1]], [b[2] - 6, b[1]], [b[2], b[1] + 6], [b[2], b[3] - 6], [b[2] - 6, b[3]], [b[0] + 6, b[3]], [b[0], b[3] - 6]], 1.2, i); wash(c, p, '#e9eccd', '#a8b07a', 1, 3); });
  stipple(c, 260, q => [CIR.x - CIR.r + q() * 300, CIR.y - CIR.r + q() * 300, 0.6 + q() * 1.2], 'rgba(120,130,80,.35)', 9);
  c.beginPath(); CELLS.forEach(b => { for (const y of [b[1] + 30, b[3] - 30]) { c.moveTo(b[2] + 2, y - 3); c.lineTo(b[2] + 6, y + 3); } }); c.strokeStyle = 'rgba(90,100,60,.6)'; c.lineWidth = 1.2; c.stroke();
  c.save(); c.translate(700, 292); c.rotate(-0.04);
  const rod = pathOf([[-112, -12], [112, -12], [116, 0], [112, 12], [-112, 12], [-116, 0]]);
  wash(c, rod, '#9eb3b8', '#4f6a72', 1, 1.6);
  c.beginPath(); for (let x = -110; x <= 110; x += 5) for (const y of [-7, 0, 7]) { c.moveTo(x + 2.4 + (y ? 2.5 : 0), y); c.ellipse(x + (y ? 2.5 : 0), y, 2.4, 3.2, 0.3, 0, TAU); } c.fillStyle = 'rgba(70,100,110,.45)'; c.fill();
  c.beginPath(); c.moveTo(-112, 0); c.lineTo(112, 0); c.strokeStyle = '#b8322a'; c.lineWidth = 1; c.setLineDash([3, 3]); c.stroke(); c.setLineDash([]);
  ink(c, [[-112, -12], [112, -12], [116, 0], [112, 12], [-112, 12], [-116, 0], [-112, -12]], 1.3, 5, 0.2);
  c.restore();
  label(c, 'CLVd', SPEC.x, SPEC.y - 34, 20, { hand: true }); label(c, '367–374 nt', SPEC.x, SPEC.y + 36, 18, { hand: true });
  c.restore();
  label(c, 'Pospiviroid latenscolumneae', CIR.x, CIR.y + CIR.r + 20, 19, { italic: true });
  label(c, 'Solanum lycopersicum', 24, 584, 19, { italic: true, align: 'left' });
  /* 鯨魚花屬：吊盆（枝條每幀畫） */
  c.beginPath(); c.moveTo(1050, 0); c.lineTo(1050, 26); c.moveTo(1050, 26); c.lineTo(1004, 86); c.moveTo(1050, 26); c.lineTo(1096, 86); c.moveTo(1050, 26); c.lineTo(1050, 88); c.strokeStyle = 'rgba(58,42,32,.7)'; c.lineWidth = 1; c.stroke();
  const PQ = curve([[998, 86], [1102, 86], [1094, 112], [1050, 126], [1006, 112], [998, 86]], 4), pot = pathOf(PQ);
  wash(c, pot, '#c47a4a', '#7d4424', 0.97); hatch(c, pot, [1050, 86, 1102, 126], -0.8, 4, 0.6, 3, 'rgba(90,40,20,.4)'); ink(c, PQ, 1.4, 7, 0.3);
  label(c, 'Columnea', 932, 70, 20, { italic: true });
  /* 檢疫證明書（背景） */
  c.save(); c.translate(1092, 368); c.rotate(0.05);
  const doc = pathOf([[-74, -84], [74, -84], [74, 84], [-74, 84]], 0.6, 2); wash(c, doc, '#f8f2e2', '#a8956e', 1, 1.6);
  c.fillStyle = 'rgba(80,110,90,.25)'; c.fillRect(-64, -74, 128, 18);
  for (let i = 0; i < 9; i++) ink(c, [[-60, -42 + i * 13], [-60 + (i % 3 === 2 ? 70 : 118), -42 + i * 13]], 1, 30 + i, 0.6, 'rgba(58,42,32,.5)');
  label(c, 'CLVd', -36, 72, 14, { hand: true }); ink(c, [[-14, 72], [2, 72]], 1.6, 3, 0.2);
  wash(c, pathOf(ell(44, 52, 20, 20, 0, 0, 0.05, 3)), 'rgba(190,50,40,.25)', '#b8322a', 1, 1.6); ink(c, ell(44, 52, 14, 14, 0, 0.1, 0.03, 4), 1, 5, 0.2, '#b8322a');
  ink(c, [[-74, -84], [74, -84], [74, 84], [-74, 84], [-74, -84]], 1.3, 8, 0.3);
  c.fillStyle = '#8a3a2a'; c.beginPath(); c.arc(0, -90, 4, 0, TAU); c.fill();
  c.restore();
  /* 番茄種子：種子袋、灑出的種子、切開的果實 */
  c.save(); c.translate(968, 520); c.rotate(-0.1);
  const pk = pathOf([[-40, -54], [40, -54], [42, 56], [-42, 56]], 0.5, 4); wash(c, pk, '#e8dcc0', '#9a845c', 1, 1.6);
  ink(c, [[-40, -40], [40, -40]], 1, 2, 0.3, 'rgba(58,42,32,.6)');
  fruit(c, 0, 6, 20, '#c9442e', '#7e2416', 91);
  ink(c, [[-40, -54], [40, -54], [42, 56], [-42, 56], [-40, -54]], 1.4, 9, 0.3);
  c.restore();
  const seed = (x, y, a, s) => { const P = ell(x, y, 5 * s, 3.6 * s, a, 0.08, 0.1, x); wash(c, pathOf(P), '#e6cf92', '#9a7a3a', 1, 1); ink(c, P, 0.7, x, 0.2); };
  const rs = rng(66); for (let i = 0; i < 11; i++) seed(1018 + rs() * 60, 558 + rs() * 22, rs() * 3, 1);
  const fx = 1124, fy = 530, fr = 40, fp = pathOf(ell(fx, fy, fr, fr * 0.9, 0, 0.05, 0.03, 4));
  wash(c, fp, '#d65a3c', '#8a2a18', 1, 2); wash(c, pathOf(ell(fx, fy, fr - 6, fr * 0.9 - 6, 0, 0, 0.03, 5)), '#e98a66', null, 1);
  for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * TAU / 3 + 0.5, lx = fx + Math.cos(a) * 17, ly = fy + Math.sin(a) * 15; wash(c, pathOf(ell(lx, ly, 13, 10, a, 0, 0.1, k)), '#f2c9a0', '#c2643c', 1, 1.2); const r2 = rng(k + 8); for (let j = 0; j < 4; j++) seed(lx + (r2() - 0.5) * 14, ly + (r2() - 0.5) * 10, r2() * 3, 0.8); }
  ink(c, ell(fx, fy, fr, fr * 0.9, 0, 0.08, 0.03, 4), 1.4, 3, 0.3);
  const sv = new Path2D(); [[1036, 566, 0.4], [1064, 572, 2], [1120, 512, 1], [1132, 540, 2.4]].forEach(q => dotV(sv, q[0], q[1], q[2], 0.8)); c.strokeStyle = VR; c.lineWidth = 1.2; c.stroke(sv);
  /* 次氯酸鈉消毒杯 */
  const cup = pathOf([[722, 446], [788, 446], [784, 546], [726, 546]], 0.4, 3);
  wash(c, pathOf([[724, 480], [786, 480], [784, 546], [726, 546]]), '#e4e3a2', '#a4a050', 0.85);
  wash(c, cup, 'rgba(220,235,240,.35)', '#7f979e', 1, 1.4); ink(c, [[722, 446], [726, 546], [784, 546], [788, 446]], 1.4, 5, 0.3);
  c.beginPath(); c.moveTo(732, 456); c.lineTo(732, 530); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.5; c.stroke();
  label(c, 'NaClO ≥0.5%', 755, 566, 16, { hand: true }); label(c, '≥15 s', 755, 584, 16, { hand: true });
  /* 病株裝袋 */
  const BQ = curve([[612, 554], [604, 508], [622, 484], [640, 470], [652, 462], [664, 470], [684, 486], [698, 512], [690, 554], [612, 554]], 5), bag = pathOf(BQ);
  c.save(); c.clip(bag); ink(c, curve([[630, 548], [646, 510], [652, 486]], 5), 3, 2, 0.4, '#7a7440'); [[0.5, -2.2], [0.7, -0.6], [0.35, -0.9]].forEach((d, i) => { const q = at(curve([[630, 548], [646, 510], [652, 486]], 5), d[0]); drawLeaf(c, compound(q[0], q[1], d[1], 44, 600 + i, 0.8), '#b8a85a', '#6e6630', 610 + i); }); c.restore();
  wash(c, bag, 'rgba(230,236,240,.45)', '#7f8f96', 1, 1.6);
  c.beginPath(); c.moveTo(616, 520); c.quadraticCurveTo(630, 500, 640, 484); c.moveTo(684, 530); c.quadraticCurveTo(690, 510, 680, 492); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2; c.stroke();
  ink(c, BQ, 1.3, 3, 0.3, '#4e5e64');
  ink(c, [[642, 462], [652, 446], [664, 456]], 2, 5, 0.3, '#4e5e64'); ink(c, [[652, 458], [640, 440]], 1.6, 6, 0.3, '#4e5e64');
  /* 下一株幼苗 */
  ink(c, curve([[SEED.x, SEED.y - 6], [SEED.x - 2, SEED.y - 40], [SEED.x + 1, SEED.y - 70]], 5), 3, 4, 0.3, '#5f8a48');
  [[-40, Math.PI + 0.3, 40], [-58, -0.3, 38], [-70, -1.7, 22]].forEach((d, i) => drawLeaf(c, compound(SEED.x + (i ? 1 : -2), SEED.y + d[0], d[1], d[2], 500 + i, 0.9), '#7fae58', LEAFE, 520 + i * 9));
}
function bloom(c, x, y, a, s, sd) {  /* 番茄花：五片反捲的黃色花瓣與中央花藥筒（靜態用） */
  const p = new Path2D(); for (let k = 0; k < 5; k++) { const t = a + k * TAU / 5; p.moveTo(x + Math.cos(t) * 8 * s, y + Math.sin(t) * 8 * s); p.ellipse(x + Math.cos(t) * 4.6 * s, y + Math.sin(t) * 4.6 * s, 4.4 * s, 1.8 * s, t, 0, TAU); }
  wash(c, p, '#f0cf3a', '#9a7a14', 1, 1); c.fillStyle = '#d8a820'; c.beginPath(); c.arc(x, y, 2.2 * s, 0, TAU); c.fill();
}

/* 動態層 */
function drawDynamic(c, T) {
  /* 上位葉：綠 ↔ 黃綠緩慢變化 */
  for (const o of YOUNG) { const k = n1(T * 0.12 + o.ph) + 0.25; c.globalAlpha = Math.min(0.5, Math.abs(k) * 0.55); c.fillStyle = k > 0 ? '#e8d84a' : '#5f9a44'; c.fill(o.p); }
  c.globalAlpha = 1;
  /* 鯨魚花屬枝條：對生葉、管狀橘紅花，隨風擺；帶毒但看不出病徵 */
  const lp = new Path2D(), fp = new Path2D(), st = new Path2D(), dv = new Path2D();
  for (let i = 0; i < 6; i++) {
    const bx = 1008 + i * 17, side = (i - 2.5) / 2.5, sw = 0.12 * n1(T * 0.22 + i * 1.7) + 0.04 * n1(T * 0.9 + i);
    let x = bx, y = 108, a = Math.PI / 2 - side * 0.9; st.moveTo(x, y);
    for (let k = 1; k <= 8 - (i % 3); k++) {
      a += (Math.PI / 2 - a) * 0.18 + sw * 0.5; x += Math.cos(a) * 18; y += Math.sin(a) * 18; st.lineTo(x, y);
      for (const s of [-1, 1]) { const la = a + s * 1.2, lx = x + Math.cos(la) * 9, ly = y + Math.sin(la) * 9; lp.moveTo(lx + Math.cos(la) * 9, ly + Math.sin(la) * 9); lp.ellipse(lx, ly, 9, 4.6, la, 0, TAU); }
      if ((k + i) % 4 === 1) { const fa = a - (side >= 0 ? 1.9 : -1.9) - 0.3 * Math.sign(side || 1), fx = x + Math.cos(fa) * 12, fy = y + Math.sin(fa) * 12; fp.moveTo(fx + Math.cos(fa) * 11, fy + Math.sin(fa) * 11); fp.ellipse(fx, fy, 11, 3.8, fa, 0, TAU); }
      if (k === 3 && i % 3 === 0) dotV(dv, x + 6, y - 4, a, 0.8);
    }
  }
  c.strokeStyle = '#3f5a2c'; c.lineWidth = 1.6; c.stroke(st);
  c.fillStyle = '#3f7a3a'; c.fill(lp); c.strokeStyle = 'rgba(30,50,25,.8)'; c.lineWidth = 0.8; c.stroke(lp);
  c.fillStyle = '#e0562c'; c.fill(fp); c.strokeStyle = '#8a2a14'; c.lineWidth = 0.9; c.stroke(fp);
  c.strokeStyle = VR; c.lineWidth = 1.1; c.stroke(dv);
  /* 落花 */
  const fl = new Path2D(), fc = new Path2D();
  for (const f of flowers) {
    const s = f.st === 'down' ? 0.85 : 1, x = f.x, y = f.y;
    for (let k = 0; k < 5; k++) { const t = f.a + k * TAU / 5; fl.moveTo(x + Math.cos(t) * 8 * s, y + Math.sin(t) * 8 * s * 0.7); fl.ellipse(x + Math.cos(t) * 4.6 * s, y + Math.sin(t) * 4.6 * s * 0.7, 4.4 * s, 1.8 * s, t, 0, TAU); }
    fc.moveTo(x + 2, y); fc.arc(x, y, 2, 0, TAU);
  }
  c.fillStyle = '#ecc63e'; c.fill(fl); c.strokeStyle = 'rgba(130,100,20,.8)'; c.lineWidth = 0.8; c.stroke(fl); c.fillStyle = '#b8901c'; c.fill(fc);
  /* 放大圓窗裡的類病毒：轉動、複製、移到別的細胞 */
  c.save(); c.beginPath(); c.arc(CIR.x, CIR.y, CIR.r - 1, 0, TAU); c.clip();
  const pa = new Path2D(), pb = new Path2D();
  viroid(pa, pb, SPEC.x, SPEC.y, 0.25 * n1(T * 0.07) + T * 0.05, 52, 7);
  for (const v of vir) { const k = v.die >= 0 ? clamp(1 - v.die / 2, 0.05, 1) : clamp(v.age / 1.2, 0.2, 1); viroid(pa, pb, v.x, v.y, v.a, 38 * k, 5.5 * Math.sqrt(k)); }
  c.strokeStyle = 'rgba(184,50,42,.7)'; c.lineWidth = 0.9; c.stroke(pa); c.strokeStyle = VR; c.lineWidth = 1.5; c.stroke(pb);
  c.globalAlpha = 1; c.restore();
  ink(c, ell(CIR.x, CIR.y, CIR.r, CIR.r, 0, 0.04, 0.004, 6), 2, 9, 0.3);
  /* 幼苗上被剪刀帶來的類病毒 */
  if (sMarks.length) { const sp = new Path2D(); sMarks.forEach(m => dotV(sp, m.x, m.y, m.a)); c.strokeStyle = VR; c.lineWidth = 1.4; c.stroke(sp); }
  /* 消毒液冒泡 */
  if (bubbles.length) { c.beginPath(); for (const b of bubbles) { c.moveTo(b.x + 2.2, b.y); c.arc(b.x, b.y, 2.2, 0, TAU); } c.strokeStyle = 'rgba(110,120,60,.8)'; c.lineWidth = 0.9; c.stroke(); }
  /* 戴手套的手與修枝剪（刀尖在原點，手柄往 +x） */
  const o = H0.at === 'P' && H0.mode === 'dwell' ? clamp(0.18 + 0.22 * n1(T * 2.4), 0, 0.36) : 0.05;
  c.save(); c.translate(H0.x, H0.y); c.rotate(H0.a);
  for (const s of [-1, 1]) {
    c.save(); c.translate(46, 0); c.rotate(s * o / 2); c.translate(-46, 0);
    const bl = s < 0 ? [[46, -4], [28, -7.5], [10, -5.5], [0, 0], [14, 0], [46, 3]] : [[46, 4], [26, 6], [8, 3], [2, 0.5], [16, -0.5], [46, -3]];
    wash(c, pathOf(bl), s < 0 ? '#c8ccce' : '#a9afb2', '#4a5256', 1, 1.2); ink(c, bl.concat([bl[0]]), 1, 11 + s, 0.15);
    ink(c, [[48, 0], [80, -s * 9], [124, -s * 13]], 9, 13 + s, 0.3, '#3a1a14'); ink(c, [[52, 0], [80, -s * 9], [122, -s * 13]], 7, 15 + s, 0.3, '#b8352a');
    c.restore();
  }
  c.fillStyle = '#6d7478'; c.beginPath(); c.arc(46, 0, 3.4, 0, TAU); c.fill();
  const GQ = curve([[82, -20], [104, -26], [128, -20], [134, 0], [128, 20], [104, 26], [82, 20], [74, 6], [70, -6], [82, -20]], 5), gl = pathOf(GQ);
  wash(c, gl, '#e3dccb', '#8c8268', 1, 1.6);
  c.beginPath(); for (const y of [-11, 0, 11]) { c.moveTo(80, y); c.quadraticCurveTo(96, y + 2, 112, y + 1); } c.strokeStyle = 'rgba(110,100,80,.7)'; c.lineWidth = 1; c.stroke();
  ink(c, GQ, 1.3, 17, 0.3);
  const n = Math.round(H0.load);
  if (n) { const vp = new Path2D(), r = rng(5); for (let i = 0; i < n; i++) { const g = i % 3 === 2, x = g ? 84 + r() * 34 : 6 + r() * 36, y = g ? -16 + r() * 32 : (r() - 0.5) * (6 + x * 0.1); dotV(vp, x, y, r() * 3, 0.85); } c.strokeStyle = VR; c.lineWidth = 1.4; c.stroke(vp); }
  c.restore();
  /* 消毒杯前緣（剪刀浸入時看得出在液面下） */
  if (H0.at === 'C' || (H0.mode === 'move' && Math.abs(H0.x - 752) < 40)) { c.globalAlpha = 0.45; c.fillStyle = '#d8d68e'; c.fillRect(726, 482, 58, 62); c.globalAlpha = 1; }
  c.beginPath(); const ry = 481 + (H0.at === 'C' ? n1(T * 3) * 1.5 : 0); c.moveTo(725, ry); c.quadraticCurveTo(755, ry + 3, 786, ry); c.strokeStyle = 'rgba(120,120,50,.8)'; c.lineWidth = 1.2; c.stroke();
}
return { warm: 6, step, drawStatic, drawDynamic };
});
