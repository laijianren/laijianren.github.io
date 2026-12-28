/* 甜菜夜蛾核多角體病毒 BV001 通過登記審查：即時繪製場景，C 風格生活史圖，世界座標 1200x600。
   宜蘭三星青蔥高畦：A 卵塊與雌蛾、B 蔥管內的管仔蟲與白膜、D 土中蛹（左為水田輪作）、C 染病幼蟲爬上蔥尖病死垂掛、
   E 封埋體在 pH 10 中腸溶解；右邊誘蟲盒（雄蛾）、綠光 LED、BV001 粒劑（25°C ≥ 9 個月）、分格飼育＋相機量產。
   會動：後排葉擺、管仔蟲往上吃白膜變長、病蟲爬升、病死蟲晃動滴出封埋體、圓窗內病毒感染細胞、蛾羽化飛向誘蟲盒（上限 7）、
   LED 明暗、水田波紋、相機掃描、箭頭虛線。連續演變，不循環。 */
LIVE.scene("taiwan-beet-armyworm-npv-biopesticide", L => {
const { rng, n1, clamp, lerp, ink, ell, pathOf, curve, wash, hatch, stipple, paper, label, letter, arrow, flow, at, TAU, INK } = L;
const LD = '#2f5222';

/* ---------- 共用畫法 ---------- */
function ribbon(P, wf) {
  const n = P.length, A = [], B = [];
  for (let i = 0; i < n; i++) {
    const a = P[i ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : i], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, h = wf(i / (n - 1));
    A.push([P[i][0] + nx * h, P[i][1] + ny * h]); B.push([P[i][0] - nx * h, P[i][1] - ny * h]);
  }
  return A.concat(B.reverse());
}
const hw = (w, u) => w / 2 * Math.pow(1 - u * 0.97, 0.5);
function mkLeaf(Q, w) { const P = curve(Q, 7); return { P, w, poly: ribbon(P, u => hw(w, u)) }; }
function drawLeaf(c, lf, sd, col) {
  const p = pathOf(lf.poly), xs = lf.poly.map(q => q[0]), ys = lf.poly.map(q => q[1]);
  wash(c, p, col, LD, 0.96, 1.6);
  hatch(c, p, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], 1.25, 5.5, 0.55, sd, 'rgba(40,70,30,.25)');
  const hl = ribbon(lf.P, u => -hw(lf.w, u) * 0.45); ink(c, hl.slice(2, hl.length / 2 - 3), lf.w * 0.12, sd + 3, 0.3, 'rgba(236,246,214,.75)');
  ink(c, lf.poly.concat([lf.poly[0]]), 1.1, sd + 7, 0.3, '#2c4420');
}
/* 幼蟲：P 由尾到頭 */
function worm(c, P, w, body, dors, lat, head, edge) {
  const poly = ribbon(P, u => w / 2 * (0.62 + 0.38 * Math.sin(Math.PI * clamp(u * 1.05 + 0.04, 0, 1))));
  c.beginPath(); poly.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath();
  c.fillStyle = body; c.fill(); c.strokeStyle = edge; c.lineWidth = 1; c.stroke();
  c.lineCap = 'round';
  c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.strokeStyle = dors; c.lineWidth = w * 0.16; c.stroke();
  const S = ribbon(P, () => w * 0.3); c.beginPath(); for (let i = 1; i < P.length - 1; i++) i > 1 ? c.lineTo(S[i][0], S[i][1]) : c.moveTo(S[i][0], S[i][1]); c.strokeStyle = lat; c.lineWidth = w * 0.15; c.stroke();
  c.beginPath(); for (let i = 1; i < P.length - 1; i++) { const a = poly[i], b = poly[poly.length - 1 - i]; c.moveTo(lerp(a[0], b[0], 0.1), lerp(a[1], b[1], 0.1)); c.lineTo(lerp(a[0], b[0], 0.9), lerp(a[1], b[1], 0.9)); }
  c.strokeStyle = 'rgba(60,70,40,.22)'; c.lineWidth = 0.7; c.stroke();
  const h = P[P.length - 1], g = P[P.length - 2], a = Math.atan2(h[1] - g[1], h[0] - g[0]);
  c.fillStyle = head; c.beginPath(); c.ellipse(h[0] + Math.cos(a) * w * 0.2, h[1] + Math.sin(a) * w * 0.2, w * 0.42, w * 0.36, a, 0, TAU); c.fill(); c.strokeStyle = edge; c.stroke();
}
/* 蛾（背面，頭朝 +x）：前翅灰褐斑駁、不規則橫帶、淡色豆形斑；後翅灰白、外緣一條暗線 */
function moth(c, x, y, a, s, flap, rest) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  const ky = Math.cos(flap);
  for (const k of [-1, 1]) {
    if (!rest) {
      const Hn = [[0, 1 * k], [-5, 16 * ky * k], [-15, 21 * ky * k], [-24, 13 * ky * k], [-21, 2 * k]];
      c.beginPath(); Hn.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = '#ece8dc'; c.fill();
      c.beginPath(); c.moveTo(-5, 16 * ky * k); c.lineTo(-15, 21 * ky * k); c.lineTo(-24, 13 * ky * k); c.strokeStyle = '#5a4838'; c.lineWidth = 1.8; c.stroke();
    }
    const F = rest ? [[9, 1 * k], [0, 8 * k], [-27, 12.5 * k], [-32, 6 * k], [-27, 0.5 * k]] : [[8, 2 * k], [3, 21 * ky * k], [-9, 27 * ky * k], [-16, 22 * ky * k], [-9, 3 * k]];
    c.beginPath(); F.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = '#8e7a62'; c.fill(); c.strokeStyle = '#4a3828'; c.lineWidth = 1; c.stroke();
    c.beginPath();
    if (rest) { c.moveTo(-6, 2.5 * k); c.quadraticCurveTo(-8, 7 * k, -5, 10 * k); c.moveTo(-19, 2 * k); c.quadraticCurveTo(-21, 8 * k, -17, 12 * k); c.moveTo(-25, 1.5 * k); c.lineTo(-29, 10 * k); }
    else { c.moveTo(4, 8 * ky * k); c.lineTo(-6, 6 * ky * k); c.moveTo(1, 17 * ky * k); c.lineTo(-12, 15 * ky * k); }
    c.strokeStyle = 'rgba(55,40,28,.8)'; c.lineWidth = 1.1; c.stroke();
    c.fillStyle = '#e8dcbc'; c.beginPath(); rest ? c.ellipse(-12, 6.5 * k, 3, 1.8, 0.3 * k, 0, TAU) : c.ellipse(-3, 12 * ky * k, 2.2, 3.4, 0, 0, TAU); c.fill();
  }
  c.fillStyle = '#5c4632'; c.beginPath(); c.ellipse(rest ? 0 : -6, 0, rest ? 8 : 13, 3.4, 0, 0, TAU); c.fill();
  c.beginPath(); c.arc(9, 0, 3, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(10, -1.5); c.quadraticCurveTo(16, -6, 22, -8); c.moveTo(10, 1.5); c.quadraticCurveTo(16, 6, 22, 8); c.strokeStyle = '#4a3828'; c.lineWidth = 0.9; c.stroke();
  c.restore();
}
function hexP(c, x, y, r, a) { for (let i = 0; i <= 6; i++) { const t = a + i * TAU / 6, px = x + Math.cos(t) * r, py = y + Math.sin(t) * r * 0.9; i ? c.lineTo(px, py) : c.moveTo(px, py); } }

/* ---------- 場景資料 ---------- */
const L1 = [mkLeaf([[256, 455], [238, 330], [196, 215], [150, 130]], 16), mkLeaf([[262, 455], [268, 320], [283, 200], [296, 108]], 15),
  mkLeaf([[266, 455], [292, 360], [330, 285], [360, 238]], 13), mkLeaf([[257, 455], [232, 395], [204, 358], [176, 346]], 12)];
const TUBE = mkLeaf([[450, 455], [454, 330], [461, 200], [469, 82]], 34);
const L2 = [mkLeaf([[444, 455], [420, 350], [394, 250], [372, 168]], 14), mkLeaf([[456, 455], [490, 352], [524, 272], [548, 228]], 13)];
const TOP = mkLeaf([[640, 455], [650, 310], [668, 190], [700, 118], [730, 104], [750, 116]], 15);
const CRAWL = mkLeaf([[634, 455], [614, 340], [592, 240], [576, 150]], 14);
const L3 = [mkLeaf([[646, 455], [682, 382], [718, 334], [744, 316]], 12), mkLeaf([[636, 455], [605, 405], [575, 380], [548, 372]], 11)];
const TIP = TOP.P[TOP.P.length - 1];
const EGG = at(L1[0].P, 0.55), FEM = at(L1[0].P, 0.84);
const BACK = []; { const r = rng(4); for (let x = 200; x < 750; x += 62) for (let i = 0; i < 4; i++) BACK.push({ x: x + r() * 10, a: (i - 1.5) * 0.22 + (r() - 0.5) * 0.2, h: 110 + r() * 90, ph: x * 0.03 + i, w: 6 + r() * 2 }); }
const FREE = [[258, -0.55, 250], [262, 0.42, 230], [448, -0.32, 240], [453, 0.25, 290], [642, -0.18, 230], [641, 0.5, 200]].map((d, i) => ({ x: d[0], a: d[1], h: d[2], ph: 11 + i * 7 }));
const PUPA = [330, 548], TRAP = [905, 352], LED = [768, 232], INS = { x: 960, y: 150, r: 100 };
const CELLS = []; for (let i = 0; i < 8; i++) CELLS.push({ x: 872 + i * 25, inf: 0, sd: i });
const ARR = [curve([[478, 476], [430, 525], [366, 546]]), curve([[296, 532], [240, 506], [212, 440]])];

/* ---------- 模擬 ---------- */
const R = rng(33), drips = [], flies = [], caught = [[895, 394, 2.6], [916, 402, 0.4]], OBS = [], VIR = [];
let dripT = 0.5, HP = [TIP[0], TIP[1] + 40];
function emerge() { return { x: PUPA[0] + (R() - 0.5) * 30, y: 512, vx: 0, vy: -30, st: 'up', t: 0, ph: R() * 60, tx: 0, ty: 0, trap: false }; }
function aim(f) {
  if (caught.length < 7 && R() < 0.3) { f.trap = true; f.tx = TRAP[0]; f.ty = TRAP[1]; }
  else { f.trap = false; f.tx = 120 + R() * 620; f.ty = 60 + R() * 260; }
}
for (let i = 0; i < 3; i++) { const f = emerge(); f.x = 200 + R() * 500; f.y = 80 + R() * 200; f.st = 'fly'; aim(f); flies.push(f); }
function newOB(o) { o = o || {}; o.x = 905 + R() * 110; o.y = 92 + R() * 12; o.r = 8 + R() * 3; o.k = 1; o.dz = 128 + R() * 40; o.a = R(); o.st = 0; return o; }
for (let i = 0; i < 5; i++) { const o = newOB(); o.y += R() * 60; OBS.push(o); }
function hang(T) {
  const base = Math.PI / 2 - 0.12 + 0.22 * n1(T * 0.3 + 2) + 0.06 * n1(T * 1.2 + 9), P = [[TIP[0], TIP[1]]];
  for (let i = 1; i <= 12; i++) { const a = base + (i / 12) * 0.25 * n1(T * 0.5 + 4), q = P[i - 1]; P.push([q[0] + Math.cos(a) * 4, q[1] + Math.sin(a) * 4]); }
  return P;
}
function step(dt, T) {
  const P = hang(T); HP = P[9];
  if ((dripT -= dt) < 0 && drips.length < 26) { dripT = 0.5 + R() * 1.3; drips.push({ x: HP[0] + (R() - 0.5) * 4, y: HP[1], vy: 4, vx: 0, life: 0, k: R() < 0.55 ? 1 : 0, ph: R() * 40 }); }
  for (let i = drips.length - 1; i >= 0; i--) {
    const d = drips[i]; d.life += dt;
    if (d.k) { d.vy = Math.min(14, d.vy + 6 * dt); d.x += n1(T * 0.4 + d.ph) * 14 * dt; } else d.vy += 60 * dt;
    d.y += d.vy * dt; if (d.y > 448 || d.life > 14) drips.splice(i, 1);
  }
  for (let i = flies.length - 1; i >= 0; i--) {
    const f = flies[i]; f.t += dt;
    if (f.st === 'up' && f.t > 1.6) { f.st = 'fly'; aim(f); }
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy) || 1, sp = f.st === 'up' ? 30 : 85;
    if (f.st === 'up') { f.vy += (-40 - f.vy) * 2 * dt; f.vx += n1(T + f.ph) * 60 * dt; }
    else { f.vx += ((dx / d) * sp - f.vx) * 1.5 * dt + n1(T * 1.3 + f.ph) * 150 * dt; f.vy += ((dy / d) * sp - f.vy) * 1.5 * dt + n1(T * 1.1 + f.ph + 30) * 150 * dt; }
    f.x += f.vx * dt; f.y += f.vy * dt;
    { const ix = f.x - INS.x, iy = f.y - INS.y, id = Math.hypot(ix, iy); if (id < INS.r + 30) { f.vx += ix / id * 400 * dt; f.vy += iy / id * 400 * dt; } if (f.x > 950) f.vx -= 300 * dt; if (f.y < 50) f.vy += 300 * dt; }
    if (f.st === 'fly' && d < 12) {
      if (f.trap && caught.length < 7) { caught.push([886 + R() * 38, 384 + R() * 26, R() * TAU]); flies.splice(i, 1); flies.push(emerge()); }
      else aim(f);
    }
  }
  for (const o of OBS) {
    if (!o.st) { o.y += 9 * dt; o.x += n1(T * 0.3 + o.a * 30) * 6 * dt; o.a += dt * 0.08; if (o.y > o.dz) { o.st = 1; for (let k = 0; k < 4; k++) { const cl = CELLS[(R() * 8) | 0]; VIR.push({ x: o.x + (R() - 0.5) * 6, y: o.y + (R() - 0.5) * 6, cl, a: R() * TAU, v: 10 + R() * 8 }); } } }
    else if ((o.k -= dt / 2.6) <= 0) newOB(o);
  }
  for (let i = VIR.length - 1; i >= 0; i--) {
    const v = VIR[i], dx = v.cl.x - v.x, dy = 212 - v.y, d = Math.hypot(dx, dy);
    v.a += n1(T * 2 + i) * 2 * dt; v.x += (dx / d * v.v + Math.cos(v.a) * 5) * dt; v.y += (dy / d * v.v + Math.sin(v.a) * 5) * dt;
    if (d < 4) { v.cl.inf = Math.min(1, v.cl.inf + 0.04); VIR.splice(i, 1); }
  }
  for (const cl of CELLS) if (cl.inf >= 1) { if ((cl.b = (cl.b || 4 + R() * 12) - dt) < 0) { cl.inf = 0; cl.b = 0; } } else if (cl.inf > 0) cl.inf = Math.min(1, cl.inf + dt * 0.004);
}

/* ---------- 靜態層 ---------- */
function drawStatic(c) {
  paper(c, 8);
  const g = c.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, 'rgba(96,92,150,.2)'); g.addColorStop(0.6, 'rgba(214,150,110,.08)'); g.addColorStop(1, 'rgba(214,150,110,0)');
  c.fillStyle = g; c.fillRect(0, 0, 1200, 330);
  /* 土壤（全寬）與高畦 */
  const S = [[0, 503]]; for (let x = 0; x <= 1200; x += 20) S.push([x, 503 + n1(x * 0.04) * 3]); S.push([1200, 600], [0, 600]);
  wash(c, pathOf(S), '#bd9f74', '#7a5c3a', 0.95);
  const bed = pathOf([[166, 506], [186, 456], [756, 452], [778, 506]], 0.6, 3); wash(c, bed, '#a98a60', '#6e5032', 0.95);
  stipple(c, 900, q => [q() * 1200, 470 + q() * 130, 0.7 + q() * 1.6], 'rgba(72,50,32,.4)', 9);
  ink(c, [[0, 503], [166, 505], [186, 456], [756, 452], [778, 505], [1200, 503]], 1.6, 2, 0.6);
  /* 水田（輪作／淹水） */
  wash(c, pathOf([[0, 478], [150, 478], [160, 506], [0, 508]]), '#9fbcc2', '#5f7f8c', 0.85);
  const rr = rng(6);
  for (const x0 of [26, 72, 118]) for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.18 + (rr() - 0.5) * 0.1; ink(c, curve([[x0 + i, 490], [x0 + Math.sin(a) * 18, 466], [x0 + Math.sin(a) * 42, 440 + rr() * 8]], 6), 1.6, x0 + i, 0.3, '#5e8a40'); }
  arrow(c, curve([[132, 528], [150, 538], [172, 530]]), 1.4, 7, 8); arrow(c, curve([[170, 548], [150, 556], [130, 550]]), 1.4, 8, 8);
  /* 蛹室 */
  wash(c, pathOf(ell(PUPA[0], PUPA[1], 34, 15, -0.08, 0.05, 0.08, 2)), '#8d6c48', '#5e4228', 0.7);
  letter(c, 'D', 268, 556, 22);
  ARR.forEach((P, i) => arrow(c, P, 1.6, 20 + i * 3, 10));
  /* 誘蟲盒的柱子、LED 燈桿 */
  ink(c, [[907, 506], [905, 400], [906, 300]], 5, 3, 0.5, '#8a6a44'); ink(c, [[906, 300], [905, 288]], 2, 4, 0.2);
  ink(c, [[806, 506], [804, 360], [806, 228]], 4, 5, 0.4, '#7d7f80'); ink(c, [[806, 230], [790, 226], [778, 228]], 2.4, 6, 0.3, '#6a6c6e');
  label(c, '12 W', 832, 262, 16, { hand: true }); label(c, '♂', 948, 372, 22); label(c, '↔ 20 m', 944, 470, 15, { hand: true });
  /* E 圓窗：鹼性中腸的腸腔與腸壁細胞 */
  const { x, y, r } = INS;
  c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip();
  c.fillStyle = '#dbe8d6'; c.fillRect(x - r, y - r, r * 2, r * 2);
  c.fillStyle = '#e9d4b8'; c.fillRect(x - r, 214, r * 2, 50);
  c.beginPath(); for (const cl of CELLS) { c.moveTo(cl.x - 12.5, 214); c.lineTo(cl.x - 12.5, 260); } c.moveTo(x - r, 214); c.lineTo(x + r, 214); c.strokeStyle = '#9a7a58'; c.lineWidth = 1.2; c.stroke();
  c.beginPath(); for (let i = 0; i < 70; i++) { const px = x - r + i * 3; c.moveTo(px, 214); c.lineTo(px, 209); } c.strokeStyle = 'rgba(150,120,90,.6)'; c.lineWidth = 0.8; c.stroke();
  c.fillStyle = '#c7a6c4'; c.beginPath(); for (const cl of CELLS) { c.moveTo(cl.x + 6, 232); c.ellipse(cl.x, 232, 6, 5, 0, 0, TAU); } c.fill();
  c.restore();
  ink(c, [[760, 138], [862, 168]], 0.9, 2, 0.2, 'rgba(58,42,32,.6)');
  /* 量產：分格飼育盤 */
  wash(c, pathOf([[1080, 176], [1186, 174], [1188, 238], [1078, 240]]), '#e4ddc8', '#7a6a50', 1, 1.2);
  c.beginPath(); for (let i = 1; i < 4; i++) { c.moveTo(1080 + i * 27, 176); c.lineTo(1079 + i * 27, 239); } c.moveTo(1079, 207); c.lineTo(1187, 206); c.strokeStyle = '#7a6a50'; c.lineWidth = 1; c.stroke();
  for (let j = 0; j < 8; j++) { const cx = 1093 + (j % 4) * 27, cy = 191 + (j >> 2) * 31; worm(c, curve([[cx - 8, cy + 4], [cx - 2, cy - 4], [cx + 6, cy - 2], [cx + 8, cy + 5]], 3), 4.5, '#a7c46a', '#6f8c44', '#e4efc4', '#7a6a3c', 'rgba(60,80,40,.6)'); }
  ink(c, [[1070, 40], [1192, 40]], 3, 9, 0.3, '#6a6c6e');
  /* BV001 水分散性粒劑 */
  const pk = pathOf([[994, 348], [1104, 343], [1112, 504], [990, 507]], 0.5, 4);
  wash(c, pk, '#b9cfa9', '#5d7a4c', 1); hatch(c, pk, [990, 343, 1112, 507], -0.9, 6, 0.5, 3, 'rgba(60,90,50,.3)');
  c.beginPath(); for (let i = 0; i < 18; i++) { c.lineTo(995 + i * 6.3, 348 + (i % 2) * 4 - i * 0.28); } c.strokeStyle = '#5d7a4c'; c.lineWidth = 1.2; c.stroke();
  ink(c, [[996, 362], [1106, 357]], 1.2, 4, 0.3, '#5d7a4c');
  wash(c, pathOf([[1004, 378], [1098, 375], [1100, 486], [1004, 489]]), '#f8f4e8', '#8c8068', 1, 1.2);
  label(c, 'BV001', 1052, 400, 25, { hand: true }); label(c, 'WG', 1052, 426, 21, { hand: true, col: '#5d7a4c' });
  worm(c, curve([[1020, 458], [1032, 448], [1048, 452], [1060, 446]], 4), 7, '#a7c46a', '#6f8c44', '#e4efc4', '#7a6a3c', 'rgba(60,80,40,.6)');
  label(c, '10⁹ OB/g', 1052, 474, 16, { hand: true });
  ink(c, [[994, 348], [1104, 343], [1112, 504], [990, 507], [994, 348]], 1.5, 8, 0.4);
  stipple(c, 40, q => [1000 + q() * 100, 516 + q() * 14, 2 + q() * 2.4], 'rgba(150,130,90,.9)', 12);
  /* 溫度計 25°C、9 個月 */
  const tx = 1154, tt = 352, tb = 470;
  wash(c, pathOf([[tx - 6, tb], [tx - 6, tt + 6], [tx, tt], [tx + 6, tt + 6], [tx + 6, tb]]), '#fbf6ea', '#9c8a70', 1);
  wash(c, pathOf([[tx - 2.2, tb], [tx - 2.2, 412], [tx + 2.2, 412], [tx + 2.2, tb]]), '#c2432f', '#8a2b1d', 0.95);
  wash(c, pathOf(ell(tx, tb + 10, 10, 10, 0, 0)), '#c2432f', '#8a2b1d', 0.95);
  ink(c, [[tx - 6, tb + 2], [tx - 6, tt + 6], [tx, tt], [tx + 6, tt + 6], [tx + 6, tb + 2]], 1.3, 7, 0.3);
  for (let d = 0; d < 6; d++) ink(c, [[tx + 6, tt + 14 + d * 18], [tx + 11, tt + 14 + d * 18]], 0.8, d, 0.1);
  label(c, '25°C', tx, 500, 18, { hand: true, col: '#8a2b1d' }); label(c, '≥ 9 mo', 1150, 528, 17, { hand: true });
  const sx = 1124, sy = 550; c.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; c.moveTo(sx + Math.cos(a) * 9, sy + Math.sin(a) * 9); c.lineTo(sx - Math.cos(a) * 9, sy - Math.sin(a) * 9); } c.strokeStyle = '#5f7f8c'; c.lineWidth = 1.6; c.stroke();
  ink(c, [[1112, 562], [1137, 538]], 2.2, 3, 0.2, '#b8402c'); label(c, '5°C', 1162, 551, 15, { hand: true, col: '#5f7f8c' });
  label(c, 'Spodoptera exigua', 28, 34, 24, { italic: true, align: 'left' });
  label(c, 'Allium fistulosum', 560, 584, 19, { italic: true });
}
function drawStaticFront(c) {
  /* 稻草覆蓋 */
  const r = rng(14); c.beginPath();
  for (let i = 0; i < 260; i++) { const x = 180 + r() * 580, y = 451 + r() * 12, a = (r() - 0.5) * 0.6, l = 8 + r() * 14; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.3); }
  c.strokeStyle = 'rgba(214,180,100,.9)'; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = 'rgba(140,105,50,.55)'; c.lineWidth = 0.6; c.stroke();
  /* 三叢青蔥 */
  L1.forEach((lf, i) => drawLeaf(c, lf, 10 + i * 5, i % 2 ? '#7aaa58' : '#6d9e4e'));
  L2.forEach((lf, i) => drawLeaf(c, lf, 40 + i * 5, '#74a554'));
  [TOP, CRAWL].concat(L3).forEach((lf, i) => drawLeaf(c, lf, 70 + i * 5, i % 2 ? '#78a856' : '#6c9c4c'));
  drawLeaf(c, TUBE, 60, '#7caf5a');
  /* 舊的白膜食痕 */
  [[L2[0], 0.42, 0.52], [L1[1], 0.5, 0.62], [L3[0], 0.35, 0.5]].forEach(([lf, u0, u1], i) => {
    const P = lf.P.slice(Math.round(u0 * (lf.P.length - 1)), Math.round(u1 * (lf.P.length - 1)) + 1);
    wash(c, pathOf(ribbon(P, u => lf.w * 0.26 * Math.sin(Math.PI * u) + 0.5), 0.5, i), '#f3f2e6', 'rgba(150,160,130,.8)', 0.85, 1);
  });
  /* 蔥白 */
  for (const [x0, w] of [[260, 30], [450, 34], [640, 30]]) {
    const p = pathOf([[x0 - w / 2, 458], [x0 - w * 0.3, 400], [x0 + w * 0.3, 398], [x0 + w / 2, 458]], 0.5, x0);
    wash(c, p, '#f4f1e2', '#a8a88a', 1, 1.4);
    c.beginPath(); for (let k = -2; k <= 2; k++) { c.moveTo(x0 + k * w * 0.16, 456); c.lineTo(x0 + k * w * 0.1, 402); } c.strokeStyle = 'rgba(140,150,110,.5)'; c.lineWidth = 0.8; c.stroke();
    ink(c, [[x0 - w / 2, 458], [x0 - w * 0.3, 400]], 1.2, x0, 0.3); ink(c, [[x0 + w * 0.3, 398], [x0 + w / 2, 458]], 1.2, x0 + 1, 0.3);
  }
  /* A：卵塊（覆細毛）與停在葉上的雌蛾 */
  const [ex, ey, ea] = EGG, rr = rng(3);
  wash(c, pathOf(ell(ex, ey, 15, 9, ea, 0, 0.15, 3)), '#f2ecdc', '#a89c80', 1, 1.2);
  for (let i = 0; i < 11; i++) { const px = ex + (rr() - 0.5) * 20, py = ey + (rr() - 0.5) * 10; c.fillStyle = '#e3e8c8'; c.beginPath(); c.arc(px, py, 2.3, 0, TAU); c.fill(); }
  c.beginPath(); for (let i = 0; i < 46; i++) { const a = rr() * TAU, r0 = rr() * 8, r1 = 9 + rr() * 9; c.moveTo(ex + Math.cos(a) * r0, ey + Math.sin(a) * r0 * 0.6); c.quadraticCurveTo(ex + Math.cos(a + 0.4) * r1 * 0.7, ey + Math.sin(a + 0.4) * r1 * 0.5, ex + Math.cos(a + 0.2) * r1, ey + Math.sin(a + 0.2) * r1 * 0.65); }
  c.strokeStyle = 'rgba(120,110,90,.35)'; c.lineWidth = 1.8; c.stroke(); c.strokeStyle = 'rgba(255,255,252,.95)'; c.lineWidth = 0.9; c.stroke();
  moth(c, FEM[0], FEM[1], FEM[2], 1.15, 0, true); label(c, '♀', FEM[0] + 34, FEM[1] - 4, 20);
  letter(c, 'A', 112, 238, 22); letter(c, 'B', 506, 150, 22); letter(c, 'C', 790, 96, 22);
  /* 誘蟲盒：頂蓋、誘餌、漏斗、半透明集蟲桶 */
  wash(c, pathOf([[876, 380], [934, 380], [930, 418], [880, 420]]), 'rgba(250,250,240,.5)', '#8a8f86', 1, 1.2);
  ink(c, [[876, 380], [880, 420], [930, 418], [934, 380]], 1.3, 4, 0.3);
  wash(c, pathOf([[872, 352], [938, 352], [922, 380], [888, 380]]), '#e6cf4a', '#8a7a20', 1, 1.2);
  c.beginPath(); c.moveTo(905, 322); c.lineTo(905, 346); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
  wash(c, pathOf(ell(905, 348, 5, 3, 0, 0)), '#c0392b', null, 1);
  c.beginPath(); for (const dx of [-28, 28]) { c.moveTo(905 + dx * 0.9, 322); c.lineTo(905 + dx, 352); } c.stroke();
  wash(c, pathOf(ell(905, 318, 38, 8, 0, 0)), '#3f8a4a', '#1f4a26', 1, 1.4);
  /* LED 燈頭 */
  wash(c, pathOf([[752, 224], [782, 222], [784, 236], [750, 238]]), '#55585a', INK, 1, 1);
  wash(c, pathOf([[754, 236], [780, 235], [778, 241], [756, 242]]), '#9cf08c', '#3c8a34', 1, 1);
  /* E 圓窗外框與文字 */
  ink(c, ell(INS.x, INS.y, INS.r, INS.r, 0, 0.05, 0.004, 5), 2, 5, 0.3);
  label(c, 'pH 10', 960, 74, 20, { hand: true, col: '#2f5a6a' }); letter(c, 'E', 878, 64, 20);
  label(c, 'Alphabaculovirus spexiguae', 960, 266, 15, { italic: true });
}
function drawDynamic(c, T) {
  /* 綠光 LED 慢慢明暗 */
  const gl = 0.3 + 0.12 * n1(T * 0.5 + 3) + 0.04 * n1(T * 2.3);
  const g = c.createRadialGradient(LED[0], LED[1] + 10, 4, LED[0], LED[1] + 30, 150);
  g.addColorStop(0, `rgba(150,240,130,${gl})`); g.addColorStop(1, 'rgba(150,240,130,0)'); c.fillStyle = g;
  c.beginPath(); c.moveTo(LED[0] - 14, LED[1] + 8); c.lineTo(LED[0] - 150, 470); c.lineTo(LED[0] + 90, 470); c.lineTo(LED[0] + 14, LED[1] + 8); c.fill();
  /* 後排蔥葉隨風擺 */
  const wind = 0.05 * n1(T * 0.28) + 0.02 * n1(T * 1.1 + 4);
  c.beginPath();
  for (const b of BACK) { const s = b.a + wind + 0.03 * n1(T * 0.6 + b.ph), P = [[b.x, 453], [b.x + Math.sin(b.a + s * 0.3) * b.h * 0.5, 453 - b.h * 0.5], [b.x + Math.sin(s) * b.h, 453 - b.h * Math.cos(s)]]; const Q = ribbon(curve(P, 14), u => hw(b.w, u)); Q.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }
  c.fillStyle = 'rgba(160,192,130,.5)'; c.fill(); c.strokeStyle = 'rgba(70,100,50,.4)'; c.lineWidth = 0.8; c.stroke();
  c.beginPath();
  for (const f of FREE) { const s = f.a + wind * 1.5 + 0.04 * n1(T * 0.5 + f.ph), P = [[f.x, 455], [f.x + Math.sin(f.a * 0.6 + s * 0.3) * f.h * 0.5, 455 - f.h * 0.5], [f.x + Math.sin(s) * f.h, 455 - f.h * Math.cos(s)]]; const Q = ribbon(curve(P, 12), u => hw(11, u)); Q.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }
  c.fillStyle = '#86b464'; c.fill(); c.strokeStyle = '#2f4a22'; c.lineWidth = 1; c.stroke();
  /* 水田波紋、箭頭虛線 */
  c.beginPath(); for (let i = 0; i < 7; i++) { const x = 6 + ((i * 41 + T * (5 + i)) % 140), y = 484 + (i % 3) * 7; c.moveTo(x, y); c.lineTo(x + 9 + (i % 3) * 3, y); } c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2; c.stroke();
  ARR.forEach(P => flow(c, P.slice(0, -3), T, 18, 'rgba(164,73,47,.55)', 2, [4, 12]));
  /* 誘蟲盒裡被捕的雄蛾 */
  for (const q of caught) moth(c, q[0], q[1], q[2], 0.36, 0, true);
  /* 量產：相機沿軌道掃描 */
  const cx = 1134 + 40 * n1(T * 0.22 + 1);
  c.fillStyle = 'rgba(150,240,130,.22)'; c.beginPath(); c.moveTo(cx - 5, 88); c.lineTo(cx - 20, 176); c.lineTo(cx + 20, 176); c.lineTo(cx + 5, 88); c.fill();
  c.fillStyle = '#55585a'; c.fillRect(cx - 7, 36, 14, 10); c.fillRect(cx - 2, 46, 4, 26); c.fillRect(cx - 11, 70, 22, 16);
  c.fillStyle = '#2a2c2e'; c.beginPath(); c.arc(cx, 86, 5, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(70,150,60,.8)'; c.lineWidth = 1.2; c.strokeRect(cx - 20, 177, 40, 30);
  /* E：封埋體在鹼性中腸溶解，病毒鑽進腸壁細胞 */
  c.save(); c.beginPath(); c.arc(INS.x, INS.y, INS.r - 1, 0, TAU); c.clip();
  for (const cl of CELLS) if (cl.inf > 0) {
    c.fillStyle = `rgba(110,70,120,${0.25 + cl.inf * 0.5})`; c.beginPath(); c.ellipse(cl.x, 232, 6 + cl.inf * 3, 5 + cl.inf * 3, 0, 0, TAU); c.fill();
    const n = Math.floor(cl.inf * 6); c.beginPath(); for (let k = 0; k < n; k++) hexP(c, cl.x + ((k % 3) - 1) * 4, 229 + (k > 2 ? 6 : 0), 1.8, k); c.fillStyle = '#fbf8ef'; c.fill();
  }
  for (const o of OBS) { c.globalAlpha = o.k; c.beginPath(); hexP(c, o.x, o.y, o.r * (0.5 + 0.5 * o.k), o.a); c.fillStyle = '#fbf8ef'; c.fill(); c.strokeStyle = '#6e6450'; c.lineWidth = 1.2; c.stroke(); c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(o.x + Math.cos(o.a) * o.r * 0.9, o.y + Math.sin(o.a) * o.r * 0.8); c.moveTo(o.x, o.y); c.lineTo(o.x + Math.cos(o.a + 2.1) * o.r * 0.9, o.y + Math.sin(o.a + 2.1) * o.r * 0.8); c.lineWidth = 0.6; c.stroke(); }
  c.globalAlpha = 1;
  c.beginPath(); for (const v of VIR) { c.moveTo(v.x - Math.cos(v.a) * 3.5, v.y - Math.sin(v.a) * 3.5); c.lineTo(v.x + Math.cos(v.a) * 3.5, v.y + Math.sin(v.a) * 3.5); } c.strokeStyle = '#5a4670'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke();
  c.restore();
}
function drawDynamicFront(c, T) {
  /* B：管仔蟲在蔥管裡邊吃邊往上，白色薄膜跟著變長 */
  const P = TUBE.P, uh = 0.44 + 0.28 * (1 - Math.exp(-T / 80)), u0 = 0.3, n = P.length - 1;
  const F = []; for (let k = 0; k <= 14; k++) { const u = lerp(u0, uh + 0.015, k / 14); F.push(at(P, u)); }
  wash(c, pathOf(ribbon(F, u => hw(TUBE.w, lerp(u0, uh, u)) * (0.72 + 0.1 * n1(u * 9 + 2)) * Math.min(1, Math.sin(Math.PI * Math.min(u * 1.6, 0.5)) * 1.6)), 0.4, 3), 'rgba(250,250,242,.95)', 'rgba(120,130,100,.9)', 1, 1.4);
  const B = []; for (let k = 0; k <= 10; k++) { const u = uh - 0.14 + 0.14 * k / 10, q = at(P, u), w = n1(T * 2.6 + k * 0.6) * 1.2; B.push([q[0] + Math.cos(q[2] + Math.PI / 2) * w, q[1] + Math.sin(q[2] + Math.PI / 2) * w]); }
  const ch = 0.6 * n1(T * 7); B[10] = [B[10][0], B[10][1] + ch];
  c.globalAlpha = 0.95; worm(c, B, 12, '#9fc25a', '#5d7c36', '#e8f2c4', '#8c8a3a', 'rgba(60,80,30,.7)'); c.globalAlpha = 1;
  c.fillStyle = 'rgba(250,250,240,.22)'; c.beginPath(); ribbon(F, u => hw(TUBE.w, lerp(u0, uh, u)) * 0.7).forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.fill();
  /* C：染病幼蟲（淡黃、腫脹）慢慢往葉尖爬 */
  const uc = 0.26 + 0.5 * (1 - Math.exp(-T / 70)), Cw = []; for (let k = 0; k <= 10; k++) { const u = uc - 0.12 + 0.12 * k / 10, q = at(CRAWL.P, u), arch = Math.sin(Math.PI * k / 10) * 2.5 * (0.5 + 0.5 * n1(T * 1.4)); Cw.push([q[0] + Math.cos(q[2] - Math.PI / 2) * arch, q[1] + Math.sin(q[2] - Math.PI / 2) * arch]); }
  worm(c, Cw, 9, '#e2dcab', '#b8ac74', '#f6f2da', '#c2b282', 'rgba(110,100,60,.7)');
  /* C：病死幼蟲垂掛在葉尖、頭朝下，體壁破裂滴出乳白液體與封埋體 */
  const Hg = hang(T);
  worm(c, Hg, 11, '#ebe6d2', '#c8bea0', '#f8f5ea', '#cfc4a4', 'rgba(130,118,90,.85)');
  c.fillStyle = 'rgba(160,150,120,.5)'; c.beginPath(); for (const i of [3, 6, 8]) { c.moveTo(Hg[i][0] + 2, Hg[i][1]); c.arc(Hg[i][0], Hg[i][1], 2, 0, TAU); } c.fill();
  c.beginPath(); for (const d of drips) { const s = d.k ? 1.6 : 2.2 + Math.min(1.5, d.vy * 0.02); c.moveTo(d.x + s, d.y); c.ellipse(d.x, d.y, s, d.k ? s : s * 1.4, 0, 0, TAU); }
  c.fillStyle = 'rgba(252,250,240,.92)'; c.fill(); c.strokeStyle = 'rgba(140,130,100,.7)'; c.lineWidth = 0.8; c.stroke();
  /* D：土中的蛹（淡褐色），偶爾扭一下腹部 */
  c.save(); c.translate(PUPA[0], PUPA[1]); c.rotate(-0.08 + 0.05 * n1(T * 0.9 + 3));
  c.beginPath(); c.moveTo(-24, 0); c.bezierCurveTo(-20, -9, 14, -11, 24, -3); c.bezierCurveTo(26, 3, 14, 10, -6, 9); c.quadraticCurveTo(-18, 7, -24, 0);
  c.fillStyle = '#b8814a'; c.fill(); c.strokeStyle = '#5e3e20'; c.lineWidth = 1.2; c.stroke();
  c.beginPath(); for (let k = 0; k < 6; k++) { const x = -16 + k * 5; c.moveTo(x, -7 + k * 0.4); c.quadraticCurveTo(x - 2, 0, x, 7.5); } c.moveTo(12, -8); c.quadraticCurveTo(4, 0, 12, 8); c.strokeStyle = 'rgba(90,60,30,.6)'; c.lineWidth = 0.8; c.stroke();
  c.beginPath(); c.moveTo(-24, 0); c.lineTo(-29, -1); c.strokeStyle = '#5e3e20'; c.lineWidth = 1.4; c.stroke();
  c.restore();
  /* 飛行的蛾 */
  for (const f of flies) moth(c, f.x, f.y, Math.atan2(f.vy, f.vx), 0.6, 0.15 + 0.85 * Math.abs(Math.sin(T * 30 + f.ph)), false);
}
return { warm: 6, step, drawStatic, drawDynamic, drawStaticFront, drawDynamicFront };
});
