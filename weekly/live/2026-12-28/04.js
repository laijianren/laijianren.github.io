/* 蘆葦玻璃翅飛蝨（德國馬鈴薯受害面積 4 萬→9.5 萬公頃）即時繪製場景，C 風格生活史圖，世界座標 1200x600。
   A 河岸蘆葦（原本的家）→ B 冬小麥田，若蟲躲在根下過冬 → C 春天羽化的成蟲 → D 馬鈴薯田：土裡裹蠟絲的卵堆、
   在根與薯塊上吸食的若蟲 → E 收穫損害（軟薯、褐色洋芋片、細絲芽、取消認證）→ 收穫後若蟲留在土裡，回到 B。
   會動：蘆葦隨風擺、水面波紋、B 的雪、若蟲慢慢爬、成蟲從 B 的地面羽化飛到馬鈴薯葉或黏板（黏住就留下）、
   箭頭上流動的虛線、病原在韌皮部裡流、手指按軟薯、吊牌晃、細絲芽顫動；第一次按播放時 2026 長條從 2025 的高度長到 95 000 ha。 */
LIVE.scene("germany-reed-planthopper-potato-95000ha", L => {
const { rng, n1, clamp, lerp, ink, ell, pathOf, curve, wash, hatch, stipple, paper, label, letter, arrow, flow, at, TAU, INK } = L;
const WAX = 'rgba(255,255,253,.92)', BEIGE = '#cdb48a', BROWN = '#6b4a2e';

/* ---------- 共用畫法 ---------- */
function soilBox(c, x0, y0, x1, y1, sd, col, dots) {
  const r = rng(sd), P = [];
  for (let x = x0; x <= x1; x += 10) P.push([x, y0 + n1(x * 0.03 + sd) * 4]);
  P.push([x1 + n1(sd) * 3, (y0 + y1) / 2], [x1, y1]);
  for (let x = x1; x >= x0; x -= 14) P.push([x, y1 + n1(x * 0.05 + sd + 9) * 5]);
  P.push([x0 - 2 + n1(sd + 3) * 3, (y0 + y1) / 2]);
  const p = pathOf(P, 0.5, sd);
  wash(c, p, col, '#7a5c3a', 0.95);
  c.save(); c.clip(p);
  stipple(c, dots, q => [x0 + q() * (x1 - x0), y0 + Math.pow(q(), 0.8) * (y1 - y0), 0.8 + q() * 1.8], 'rgba(72,50,32,.45)', sd + 1);
  for (let i = 0; i < 14; i++) { const x = x0 + r() * (x1 - x0), y = y0 + 20 + r() * (y1 - y0 - 30), s = 2 + r() * 4; wash(c, pathOf(ell(x, y, s, s * 0.7, r(), 0, 0.2, i)), '#9c8462', null, 0.7); }
  c.restore();
  ink(c, P.concat([P[0]]), 1.8, sd + 2, 0.6);
  return P;
}
function tuber(c, x, y, rx, ry, rot, sd, col = '#d9b979') {
  const P = ell(x, y, rx, ry, rot, 0.06, 0.06, sd), p = pathOf(P, 0.6, sd);
  wash(c, p, col, '#8a6436', 0.95);
  hatch(c, p, [x - rx * 0.1, y - ry * 0.2, x + rx, y + ry], -0.8, 4, 0.5, sd, 'rgba(90,60,30,.45)');
  const r = rng(sd); c.strokeStyle = 'rgba(90,60,30,.7)'; c.lineWidth = 0.9;
  for (let i = 0; i < 3; i++) { const a = r() * TAU, ex = x + Math.cos(a) * rx * 0.55, ey = y + Math.sin(a) * ry * 0.5; c.beginPath(); c.arc(ex, ey, 2.2, 0.2, 2.6); c.stroke(); }
  ink(c, P, 1.4, sd + 5, 0.4);
}
/* 成蟲（背面）：圓錐形頭、兩側大複眼、褐米色身體、半透明翅膀超出腹部末端；朝 +x */
function adult(c, x, y, s, rot, sd, fold = 1, flap = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const thin = 1 / s;
  if (fold > 0.5) {  /* 腳 */
    for (const k of [-1, 1]) [[[28, 8], [37, 16], [42, 18]], [[12, 9], [15, 18], [9, 22]], [[1, 9], [-10, 18], [-24, 21]]].forEach((Q, i) => ink(c, Q.map(q => [q[0], q[1] * k]), 1.6 * thin + 0.9, sd + i + k, 0.2, '#4a3422'));
  }
  wash(c, pathOf(ell(-12, 0, 28, 9, 0, 0)), '#c3a378', null, 0.75);  /* 透出翅膀的腹部 */
  const wing = k => { const a = flap * k, ca = Math.cos(a), sa = Math.sin(a); return [[18, 3 * k], [4, 15 * k], [-30, 17.5 * k], [-58, 13 * k], [-68, 5 * k], [-58, 0.5 * k], [-10, 0.5 * k]].map(q => [q[0] * (fold > 0.5 ? 1 : 0.9), q[1] * ca + q[0] * sa * 0.15 * k]); };
  for (const k of [-1, 1]) {
    const W2 = wing(k), p = pathOf(W2);
    wash(c, p, 'rgba(238,232,214,.55)', '#8a6a48', 0.85, 1.2);
    if (s > 0.6) { c.beginPath(); for (const v of [5, 9, 13]) { c.moveTo(14, 3 * k); c.quadraticCurveTo(-18, (v + 2) * k, -58, (v * 0.55 + 1.5) * k); } c.moveTo(-38, 4 * k); c.lineTo(-42, 15 * k); c.moveTo(-50, 3 * k); c.lineTo(-54, 11 * k); c.strokeStyle = 'rgba(122,88,56,.8)'; c.lineWidth = 0.8 * thin + 0.25; c.stroke(); }
    ink(c, W2.concat([W2[0]]), 1.4 * thin + 0.4, sd + k * 3, 0.3, '#5b412b');
  }
  const th = pathOf(curve([[30, 0], [26, -13], [12, -15], [1, -9], [-4, 0], [1, 9], [12, 15], [26, 13], [30, 0]], 3));  /* 胸部 */
  wash(c, th, BROWN, '#3e2a1a', 0.95);
  if (s > 0.6) { c.beginPath(); for (const v of [-6, 0, 6]) { c.moveTo(27, v * 0.6); c.lineTo(1, v * 1.1); } c.strokeStyle = 'rgba(232,210,170,.55)'; c.lineWidth = 0.9; c.stroke(); }
  wash(c, pathOf([[30, -13], [36, -10], [36, 10], [30, 13], [27, 0]]), '#a47c52', '#4a3422', 0.95);  /* 前胸背板 */
  wash(c, pathOf([[47, 0], [35, -7], [33, 0], [35, 7]]), '#b08a5c', '#4a3422', 1);  /* 圓錐形頭 */
  for (const k of [-1, 1]) { wash(c, pathOf(ell(37, 10.5 * k, 5.5, 7, 0.3 * k, 0)), '#5a2e1e', '#2a140c', 1); c.fillStyle = 'rgba(255,230,200,.6)'; c.beginPath(); c.arc(38, 9 * k, 1.4, 0, TAU); c.fill(); ink(c, [[40, 13 * k], [45, 17 * k], [47, 16 * k]], 1.2 * thin, sd + 7 * k, 0.1); }
  ink(c, [[47, 0], [35, -7], [33, 0], [35, 7], [47, 0]], 1.3 * thin + 0.3, sd + 9, 0.2);
  c.restore();
}
/* 若蟲：乳白、分節、尾端拖著白色蠟絲（a 是行進方向） */
function nymph(c, x, y, a, s, sd, T) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  c.beginPath();
  for (let i = 0; i < 6; i++) { const ph = n1(T * 0.8 + sd + i) * 3; c.moveTo(-9, (i - 2.5) * 1.6); c.bezierCurveTo(-16, (i - 2.5) * 2.5 + ph, -22, (i - 2.5) * 3.2 - ph, -28 - i % 3 * 3, (i - 2.5) * 4 + ph); }
  c.strokeStyle = 'rgba(120,110,95,.5)'; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = WAX; c.lineWidth = 1.2; c.stroke();
  const st = Math.sin(T * 6 + sd) * 2;
  c.beginPath(); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const lx = 4 - i * 4, sw = (i % 2 ? st : -st) * k; c.moveTo(lx, 4.5 * k); c.lineTo(lx + 2 + sw, 9 * k); }
  c.strokeStyle = 'rgba(90,70,50,.8)'; c.lineWidth = 0.9; c.stroke();
  const b = pathOf(ell(0, 0, 10, 5.6, 0, 0)); wash(c, b, '#f6f1e4', '#8c7c62', 1, 1.6);
  c.beginPath(); for (let i = 1; i < 5; i++) { const sx = 6 - i * 3.2; c.moveTo(sx, -4.6); c.quadraticCurveTo(sx - 1.2, 0, sx, 4.6); } c.strokeStyle = 'rgba(140,124,98,.7)'; c.lineWidth = 0.6; c.stroke();
  c.fillStyle = '#5a3a28'; c.beginPath(); c.arc(8, -2.4, 1, 0, TAU); c.arc(8, 2.4, 1, 0, TAU); c.fill();
  c.restore();
}
function eggMass(c, x, y, sd) {
  const r = rng(sd); c.beginPath();
  for (let i = 0; i < 26; i++) { const a = r() * TAU, r0 = 6 + r() * 6, r1 = 15 + r() * 8; c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.7); c.quadraticCurveTo(x + Math.cos(a + 0.5) * r1, y + Math.sin(a + 0.5) * r1 * 0.7, x + Math.cos(a + 0.2) * r1 * 1.1, y + Math.sin(a + 0.2) * r1 * 0.75); }
  c.strokeStyle = 'rgba(110,100,85,.35)'; c.lineWidth = 2; c.stroke(); c.strokeStyle = WAX; c.lineWidth = 1; c.stroke();
  for (let i = 0; i < 9; i++) { const ex = x + (r() - 0.5) * 16, ey = y + (r() - 0.5) * 9; wash(c, pathOf(ell(ex, ey, 3.2, 2, r() * 3, 0)), '#fbf7ea', '#9b8c70', 1, 1); }
}

/* ---------- 場景資料 ---------- */
const REEDS = []; { const r = rng(3); for (let i = 0; i < 9; i++) REEDS.push({ x: 62 + i * 15 + r() * 8, b: 196 + r() * 10, h: 118 + r() * 46, lean: (r() - 0.5) * 0.12, ph: r() * 40, sd: 30 + i * 7, lv: [0.3 + r() * 0.1, 0.5 + r() * 0.1, 0.68], ls: r() < 0.5 ? 1 : -1 }); }
const TUFTS = [56, 108, 160, 212, 264, 318];
const ARROWS = [
  curve([[118, 226], [110, 264], [124, 302]]), curve([[300, 330], [294, 264], [298, 194]]),
  curve([[420, 192], [444, 220], [482, 236]]), curve([[806, 452], [842, 438], [880, 456]]),
  curve([[1010, 574], [700, 590], [384, 572]])];
const NY = [  /* 若蟲爬行路徑：B 的往深處，D 的沿著根與薯塊 */
  { P: curve([[118, 444], [128, 470], [116, 496], [126, 516]]), s: 1.45, ph: 1 },
  { P: curve([[266, 446], [276, 474], [262, 500], [272, 522]]), s: 1.5, ph: 7 },
  { P: curve([[560, 340], [574, 380], [590, 428], [584, 460]]), s: 1.3, ph: 13 },
  { P: curve([[672, 368], [700, 368], [728, 376], [738, 398]]), s: 1.3, ph: 19 },
  { P: curve([[630, 430], [646, 470], [628, 500], [640, 530]]), s: 1.25, ph: 23 }];
const PERCH = [[520, 178], [560, 140], [620, 118], [690, 132], [730, 176], [660, 206], [590, 216], [500, 236]];
const PANE = [784, 120, 862, 222];
const BAR = { y0: 225, top: 45, x25: 1006, x26: 1100, w: 58 };
const barY = v => BAR.y0 - (BAR.y0 - BAR.top) * v / 95;

/* ---------- 模擬 ---------- */
const R = rng(77), snow = [], flies = [], stuck = [[806, 150, -0.6], [838, 196, 0.4]];
for (let i = 0; i < 70; i++) snow.push({ x: 24 + R() * 344, y: 250 + R() * 120, v: 14 + R() * 16, ph: R() * 50, r: 1 + R() * 1.6 });
function spawn(fly) { const x = 50 + R() * 290; return { x, y: 372, vx: 0, vy: -30, tx: 300 + R() * 140, ty: 150 + R() * 60, st: 'emerge', t: 0, sit: 0, ph: R() * 50, trap: false, fly }; }
for (let i = 0; i < 5; i++) { const f = spawn(); f.x = 380 + R() * 380; f.y = 70 + R() * 180; f.st = 'fly'; pick(f); flies.push(f); }
function pick(f) {
  if (stuck.length < 7 && R() < 0.22) { f.trap = true; f.tx = PANE[0] + 10 + R() * 58; f.ty = PANE[1] + 12 + R() * 80; }
  else { const q = PERCH[(R() * PERCH.length) | 0]; f.tx = q[0] + (R() - 0.5) * 16; f.ty = q[1] + (R() - 0.5) * 10; f.trap = false; }
}
let grow = 1, growT = -1;
function step(dt, T) {
  for (const s of snow) { s.y += s.v * dt; s.x += n1(T * 0.4 + s.ph) * 10 * dt; if (s.y > 370 + n1(s.x * 0.05) * 3) { s.y = 245 + R() * 10; s.x = 24 + R() * 344; } }
  for (let i = flies.length - 1; i >= 0; i--) {
    const f = flies[i]; f.t += dt;
    if (f.st === 'sit') { if ((f.sit -= dt) < 0) { f.st = 'fly'; pick(f); } continue; }
    if (f.st === 'emerge' && f.t > 1.4) { f.st = 'fly'; pick(f); }
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy) || 1, sp = f.st === 'emerge' ? 40 : 95;
    f.vx += ((dx / d) * sp - f.vx) * 1.6 * dt + n1(T * 1.3 + f.ph) * 160 * dt;
    f.vy += ((dy / d) * sp - f.vy) * 1.6 * dt + n1(T * 1.1 + f.ph + 30) * 160 * dt;
    f.x += f.vx * dt; f.y += f.vy * dt;
    if (f.st === 'fly' && d < 10) {
      if (f.trap) { stuck.push([f.x, f.y, Math.atan2(f.vy, f.vx)]); flies.splice(i, 1); flies.push(spawn()); }
      else { f.st = 'sit'; f.sit = 2 + R() * 4; f.x = f.tx; f.y = f.ty; f.a = (R() - 0.5) * 2; }
    }
  }
  if (growT >= 0) grow = clamp((T - growT - 0.5) / 5, 0, 1);
}

/* ---------- 靜態層 ---------- */
function drawStatic(c) {
  paper(c, 5);
  /* A：河岸與河水 */
  const bank = pathOf([[18, 150], [70, 168], [120, 190], [150, 214], [18, 214]], 0.8, 2); wash(c, bank, '#cdb38a', '#8a6a44', 0.9);
  stipple(c, 160, q => [20 + q() * 110, 175 + q() * 38, 0.8 + q() * 1.4], 'rgba(72,50,32,.4)', 4);
  const water = pathOf([[96, 182], [214, 180], [214, 214], [150, 214], [120, 194]], 0.6, 3); wash(c, water, '#9fb7bf', '#5f7f8c', 0.75);
  ink(c, [[18, 214], [214, 214]], 1.2, 2, 0.5, 'rgba(58,42,32,.5)'); letter(c, 'A', 34, 34);
  /* B：冬小麥田的土壤剖面 */
  soilBox(c, 22, 372, 368, 562, 11, '#c9bba0', 900);
  const r = rng(12);
  for (const x0 of TUFTS) for (let i = 0; i < 12; i++) { const Q = [[x0 + (r() - 0.5) * 10, 376]]; let x = Q[0][0], y = 376, a = (r() - 0.5) * 1.2; for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 0.5; x += Math.sin(a) * 9; y += Math.cos(a) * 9; Q.push([x, y]); } ink(c, Q, 0.9, x0 + i, 0.4, 'rgba(110,90,60,.8)'); }
  for (const x0 of TUFTS) for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.22 + (r() - 0.5) * 0.15, h = 28 + r() * 14, Q = curve([[x0 + i - 3, 374], [x0 + Math.sin(a) * h * 0.5, 374 - h * 0.55], [x0 + Math.sin(a) * h * 1.1 + a * 8, 374 - h * Math.cos(a * 0.6)]], 5); ink(c, Q, 3.4, x0 + i * 5, 0.3, '#5f8550'); ink(c, Q, 1.1, x0 + i * 5 + 1, 0.3, '#2f4a2a'); }
  const snowP = []; for (let x = 22; x <= 368; x += 8) snowP.push([x, 371 + n1(x * 0.07) * 2.5]); for (let x = 368; x >= 22; x -= 8) snowP.push([x, 377]);
  wash(c, pathOf(snowP), '#fbfaf5', '#aab4b8', 1, 1);
  for (const x0 of TUFTS) wash(c, pathOf(ell(x0 + 2, 346, 9, 3.5, 0.1, 0, 0.2, x0)), '#fbfaf5', '#b6bec2', 0.95, 1);
  letter(c, 'B', 36, 344);
  label(c, 'Pentastiridius leporinus', 196, 584, 21, { italic: true });
  /* 箭頭（生活史方向） */
  ARROWS.forEach((P, i) => arrow(c, P, 1.7, 40 + i * 5, 11));
  /* C：成蟲大圖、♀、比例尺 */
  adult(c, 328, 112, 1.6, -0.04, 1);
  letter(c, 'C', 236, 44);
  label(c, '♀', 422, 150, 22); ink(c, [[220, 176], [404, 176]], 1.4, 3, 0.2); ink(c, [[220, 171], [220, 181]], 1.2, 4, 0.1); ink(c, [[404, 171], [404, 181]], 1.2, 5, 0.1);
  label(c, '9 mm', 340, 190, 17, { hand: true });
  /* 病原小圓窗的外框與引線（裡面每幀畫） */
  c.beginPath(); c.moveTo(410, 106); c.lineTo(436, 88); c.strokeStyle = 'rgba(58,42,32,.6)'; c.lineWidth = 1; c.stroke();
  /* D：馬鈴薯田剖面 */
  soilBox(c, 430, 300, 800, 560, 21, '#c8a979', 1500);
  const rr = rng(22);
  for (let i = 0; i < 26; i++) { const Q = [[612 + (rr() - 0.5) * 30, 304]]; let x = Q[0][0], y = 304, a = (rr() - 0.5) * 2.2; for (let k = 0; k < 14; k++) { a += (rr() - 0.5) * 0.45; x += Math.sin(a) * 11; y += Math.cos(a) * 9; if (y > 548 || x < 440 || x > 790) break; Q.push([x, y]); } ink(c, Q, 1.3 - i * 0.02, 60 + i, 0.4, 'rgba(232,214,176,.95)'); ink(c, Q, 0.5, 90 + i, 0.4, 'rgba(110,80,50,.6)'); }
  [[530, 384, 30, 20, 0.2], [590, 476, 24, 16, -0.3], [704, 398, 34, 22, 0.1], [660, 508, 22, 15, 0.4], [748, 482, 18, 13, -0.2]].forEach((t, i) => { ink(c, [[612, 320], [lerp(612, t[0], 0.5), lerp(320, t[1], 0.4) + 10], [t[0], t[1]]], 1.6, 200 + i, 0.6, 'rgba(150,120,80,.9)'); tuber(c, t[0], t[1], t[2], t[3], t[4], 300 + i); });
  eggMass(c, 496, 330, 5); eggMass(c, 760, 336, 9);
  letter(c, 'D', 448, 318);
  /* 馬鈴薯植株（羽狀複葉） */
  const rp = rng(31);
  [[-0.78, 150], [-0.42, 178], [-0.08, 192], [0.3, 176], [0.66, 150]].forEach(([a0, len], si) => {
    const S = curve([[612, 302], [612 + Math.sin(a0) * len * 0.5, 302 - Math.cos(a0) * len * 0.5], [612 + Math.sin(a0 * 1.25) * len, 302 - Math.cos(a0 * 1.1) * len]], 6);
    ink(c, S, 3.6, si * 9, 0.4, '#4f7d44');
    for (let k = 0; k < 4; k++) {
      const u = 0.3 + k * 0.2, q = at(S, u), side = (k + si) % 2 ? 1 : -1, la = q[2] + side * (0.9 + rp() * 0.3), ln = 40 + rp() * 16;
      const rach = [[q[0], q[1]], [q[0] + Math.cos(la) * ln, q[1] + Math.sin(la) * ln]];
      ink(c, rach, 1.4, si * 30 + k, 0.3, '#3d6234');
      for (let j = 0; j <= 3; j++) {
        const v = 0.3 + j * 0.23, px = lerp(rach[0][0], rach[1][0], v), py = lerp(rach[0][1], rach[1][1], v);
        for (const sg of j === 3 ? [0] : [-1, 1]) {
          const fa = la + sg * 1.1, sz = j === 3 ? 9 : 7 + rp() * 1.5, lx = px + Math.cos(fa) * sz * 0.9, ly = py + Math.sin(fa) * sz * 0.9;
          const P = ell(lx, ly, sz, sz * 0.58, fa, 0.06, 0.08, si + j); wash(c, pathOf(P), rp() < 0.25 ? '#7fa765' : '#5f8c4e', '#2f5228', 0.92, 1);
          ink(c, P, 0.8, si * 50 + j * 7 + sg, 0.3, '#2c4426');
        }
      }
    }
  });
  /* 黏板（透明，A4）與木樁 */
  ink(c, [[824, 214], [822, 264], [824, 318]], 5, 3, 0.6, '#8a6a44'); ink(c, [[822, 214], [820, 318]], 1.2, 5, 0.3);
  wash(c, pathOf(ell(824, 318, 22, 5, 0, 0)), '#b49a74', null, 0.6);
  const pane = pathOf([[PANE[0], PANE[1]], [PANE[2], PANE[1] + 3], [PANE[2] - 2, PANE[3]], [PANE[0] + 2, PANE[3] - 2]]);
  wash(c, pane, 'rgba(214,230,236,.55)', '#6f8a96', 1, 1.4);
  c.beginPath(); c.moveTo(796, 134); c.lineTo(812, 128); c.moveTo(796, 146); c.lineTo(830, 132); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.6; c.stroke();
  /* 溫度計＋一年兩代 */
  const tx = 932, tt = 42, tb = 188;
  wash(c, pathOf([[tx - 7, tb], [tx - 7, tt + 7], [tx, tt], [tx + 7, tt + 7], [tx + 7, tb]]), '#fbf6ea', '#9c8a70', 1);
  wash(c, pathOf([[tx - 2.5, tb], [tx - 2.5, 66], [tx + 2.5, 66], [tx + 2.5, tb]]), '#c2432f', '#8a2b1d', 0.95);
  wash(c, pathOf(ell(tx, tb + 12, 12, 12, 0, 0)), '#c2432f', '#8a2b1d', 0.95); ink(c, ell(tx, tb + 12, 12, 12, 0, 0.1, 0.02, 2), 1.4, 3, 0.3);
  ink(c, [[tx - 7, tb + 2], [tx - 7, tt + 7], [tx, tt], [tx + 7, tt + 7], [tx + 7, tb + 2]], 1.4, 7, 0.3);
  for (let d = 0; d < 8; d++) ink(c, [[tx + 7, tt + 18 + d * 18], [tx + 12, tt + 18 + d * 18]], 0.9, d, 0.1);
  label(c, '×2', 964, 58, 24, { hand: true }); adult(c, 964, 98, 0.32, -Math.PI / 2, 4); adult(c, 964, 150, 0.32, -Math.PI / 2, 5);
  /* 受害面積長條 */
  ink(c, [[986, BAR.y0], [1182, BAR.y0]], 1.8, 9, 0.4);
  const b25 = pathOf([[BAR.x25, BAR.y0], [BAR.x25, barY(40)], [BAR.x25 + BAR.w, barY(40)], [BAR.x25 + BAR.w, BAR.y0]], 0.5, 3);
  wash(c, b25, '#c4a36a', '#7a5a2c', 0.95); hatch(c, b25, [BAR.x25, barY(40), BAR.x25 + BAR.w, BAR.y0], -0.9, 5, 0.6, 4, 'rgba(90,60,30,.5)');
  label(c, '2025', BAR.x25 + BAR.w / 2, 243, 19, { hand: true }); label(c, '2026', BAR.x26 + BAR.w / 2, 243, 19, { hand: true });
  label(c, '40 000 ha', BAR.x25 + BAR.w / 2, barY(40) - 13, 17, { hand: true });
  /* E：收穫的損害 */
  letter(c, 'E', 902, 330);
  tuber(c, 976, 410, 56, 38, 0.05, 41, '#dcc08a');
  c.beginPath(); for (let i = 0; i < 7; i++) { const a = 2.6 + i * 0.25; c.moveTo(976 + Math.cos(a) * 50, 410 + Math.sin(a) * 34); c.bezierCurveTo(960 + i * 4, 440 + i * 3, 930 + i * 6, 452, 918 + i * 8, 446 + i * 2); } c.strokeStyle = WAX; c.lineWidth = 1; c.stroke();
  const chip = (x, y, rad, col, edge, sd) => { const P = ell(x, y, rad, rad * 0.8, sd, 0.06, 0.16, sd); wash(c, pathOf(P), col, edge, 1, 1.6); c.save(); c.clip(pathOf(P)); c.beginPath(); for (let k = -4; k <= 4; k++) { c.moveTo(x - rad, y + k * rad * 0.22); c.quadraticCurveTo(x, y + k * rad * 0.22 - 6, x + rad, y + k * rad * 0.22 + 3); } c.strokeStyle = 'rgba(80,50,20,.3)'; c.lineWidth = 1.4; c.stroke(); c.restore(); ink(c, P, 1.3, sd, 0.4); };
  chip(1116, 392, 44, '#8f5a26', '#4e2c10', 7); stipple(c, 40, q => [1090 + q() * 50, 372 + q() * 40, 2 + q() * 4], 'rgba(60,30,10,.45)', 8);
  chip(1152, 452, 26, '#e7c160', '#a37a26', 3);
  const rs = rng(51); for (let i = 0; i < 9; i++) tuber(c, 918 + (i % 5) * 20 + rs() * 6, 530 + (i / 5 | 0) * -14 + rs() * 6, 9 + rs() * 3, 6 + rs() * 2, rs() * 3, 60 + i, '#d2b16e');
  tuber(c, 1062, 540, 28, 19, -0.1, 70, '#cfb27a');
}
function drawDynamic(c, T) {
  /* 河水波紋 */
  c.beginPath(); for (let i = 0; i < 9; i++) { const y = 188 + (i % 3) * 8, x = 110 + ((i * 37 + T * (8 + i)) % 100); c.moveTo(x, y); c.lineTo(x + 10 + (i % 3) * 4, y); } c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.3; c.stroke();
  /* 蘆葦隨風擺 */
  for (const s of REEDS) {
    const sw = s.lean + 0.07 * n1(T * 0.35 + s.ph) + 0.025 * Math.sin(T * 1.7 + s.ph), P = [];
    for (let i = 0; i <= 10; i++) { const u = i / 10; P.push([s.x + Math.sin(sw * u * u) * s.h * u + s.lean * 20 * u, s.b - s.h * u * (1 - 0.04 * u)]); }
    s.lv.forEach((u, j) => { const q = at(P, u), k = (j % 2 ? 1 : -1) * s.ls, a = -Math.PI / 2 + k * (0.9 + 0.2 * j) + sw * 2, Ln = 34 + j * 5; const Q = curve([[q[0], q[1]], [q[0] + Math.cos(a) * Ln * 0.5, q[1] + Math.sin(a) * Ln * 0.5], [q[0] + Math.cos(a + k * 0.6) * Ln, q[1] + Math.sin(a + k * 0.6) * Ln + 10]], 8); ink(c, Q, 2, s.sd + j, 0.3, '#6d8a52'); });
    ink(c, P, 2.2, s.sd, 0.3, '#7d8f4e');
    const tp = P[10], pa = -Math.PI / 2 + sw * 1.6 + 0.3, cx = tp[0] + Math.cos(pa) * 13, cy = tp[1] + Math.sin(pa) * 13;
    c.globalAlpha = 0.3; c.fillStyle = '#9a7486'; c.beginPath(); c.ellipse(cx + 3, cy + 3, 8, 16, pa + Math.PI / 2, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.beginPath(); ink(c, [[tp[0], tp[1]], [tp[0] + Math.cos(pa) * 26, tp[1] + Math.sin(pa) * 26]], 1.2, s.sd + 5, 0.2, '#6e5060');
    for (let j = 0; j < 14; j++) { const u = (j >> 1) / 7, k = j & 1 ? 1 : -1, bx = tp[0] + Math.cos(pa) * u * 26, by = tp[1] + Math.sin(pa) * u * 26, dd = k * (0.45 + 0.25 * n1(T * 0.9 + s.ph + j)) + 0.35, Ln = 13 * (1 - u * 0.55); c.moveTo(bx, by); c.quadraticCurveTo(bx + Math.cos(pa + dd) * Ln * 0.6, by + Math.sin(pa + dd) * Ln * 0.6, bx + Math.cos(pa + dd * 1.6) * Ln, by + Math.sin(pa + dd * 1.6) * Ln + 4); }
    c.strokeStyle = 'rgba(110,72,88,.8)'; c.lineWidth = 1.1; c.stroke();
  }
  /* 雪 */
  c.beginPath(); for (const s of snow) { c.moveTo(s.x + s.r, s.y); c.arc(s.x, s.y, s.r, 0, TAU); } c.fillStyle = '#fff'; c.fill(); c.strokeStyle = 'rgba(120,135,145,.55)'; c.lineWidth = 0.6; c.stroke();
  /* 箭頭上流動的虛線 */
  ARROWS.forEach(P => flow(c, P.slice(0, -3), T, 22, 'rgba(164,73,47,.55)', 2, [4, 14]));
  /* 若蟲 */
  for (const q of NY) { const u = 0.5 + 0.5 * n1(T * 0.06 + q.ph), v = n1((T + 0.2) * 0.06 + q.ph) - n1(T * 0.06 + q.ph), p = at(q.P, u); nymph(c, p[0], p[1], p[2] + (v < 0 ? Math.PI : 0), q.s, q.ph, T); }
  /* 黏板上黏住的成蟲 */
  for (const s of stuck) adult(c, s[0], s[1], 0.2, s[2], 3, 0, 0.5);
  /* 病原在韌皮部裡流動（示意） */
  const px = 460, py = 66, pr = 32;
  c.save(); c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fillStyle = '#eef0dc'; c.fill(); c.clip();
  c.fillStyle = 'rgba(160,190,120,.35)'; c.fillRect(px - pr, py - 13, pr * 2, 26);
  c.beginPath(); c.moveTo(px - pr, py - 13); c.lineTo(px + pr, py - 13); c.moveTo(px - pr, py + 13); c.lineTo(px + pr, py + 13); for (let k = -1; k <= 1; k++) { const sx = px + k * 24 + ((T * 0) % 1); c.moveTo(sx, py - 13); c.lineTo(sx, py + 13); } c.strokeStyle = 'rgba(80,110,60,.7)'; c.lineWidth = 1.2; c.stroke();
  for (let i = 0; i < 9; i++) { const x = px - pr - 10 + ((i * 11 + T * 9) % (pr * 2 + 20)), y = py + n1(T * 0.5 + i * 3) * 8; if (i % 2) { c.fillStyle = '#b78ac4'; c.beginPath(); c.ellipse(x, y, 3.6 + n1(T + i) * 0.8, 3 + n1(T + i + 9) * 0.8, i, 0, TAU); c.fill(); } else { c.fillStyle = '#c28f3e'; c.beginPath(); c.ellipse(x, y, 3.8, 1.5, 0.3 * n1(T * 0.3 + i), 0, TAU); c.fill(); } }
  c.restore(); ink(c, ell(px, py, pr, pr, 0, 0.05, 0.005, 3), 1.8, 6, 0.3);
  /* 飛行與停著的成蟲 */
  for (const f of flies) {
    const air = f.st !== 'sit', a = air ? Math.atan2(f.vy, f.vx) : f.a;
    adult(c, f.x, f.y, 0.22, a, 7, air ? 0 : 1, air ? 0.55 * Math.sin(T * 38 + f.ph) : 0);
  }
  /* 2026 長條（第一次播放時從 2025 的高度長上去） */
  const v = 40 + 55 * (1 - Math.pow(1 - grow, 3)), yt = barY(v), x0 = BAR.x26, x1 = x0 + BAR.w;
  c.globalAlpha = 0.95; c.fillStyle = '#b8402c'; c.fillRect(x0, yt, BAR.w, BAR.y0 - yt); c.globalAlpha = 1;
  c.save(); c.beginPath(); c.rect(x0, yt, BAR.w, BAR.y0 - yt); c.clip(); c.beginPath(); for (let y = yt - 60; y < BAR.y0 + 10; y += 6) { c.moveTo(x0, y + 30); c.lineTo(x1, y); } c.strokeStyle = 'rgba(90,20,10,.35)'; c.lineWidth = 0.9; c.stroke(); c.restore();
  ink(c, [[x0, BAR.y0], [x0, yt], [x1, yt], [x1, BAR.y0]], 1.6, 12, 0.3, '#5e1c10');
  c.save(); c.setLineDash([5, 5]); c.beginPath(); c.moveTo(BAR.x25 + BAR.w, barY(40)); c.lineTo(x1, barY(40)); c.strokeStyle = 'rgba(58,42,32,.55)'; c.lineWidth = 1; c.stroke(); c.restore();
  label(c, (Math.round(v * 10) / 10 * 1000).toLocaleString('en').replace(',', ' ') + ' ha', (x0 + x1) / 2, yt - 13, 17, { hand: true, col: '#8a2b1d' });
  /* E：手指按下去就凹（薯塊軟得像橡皮） */
  const pr2 = 0.5 + 0.5 * n1(T * 0.35 + 4), fy = 352 + pr2 * 10;
  c.fillStyle = `rgba(110,80,40,${0.18 + pr2 * 0.25})`; c.beginPath(); c.ellipse(986, 380 + pr2 * 2, 13 + pr2 * 3, 5 + pr2 * 3, 0, 0, TAU); c.fill();
  const fg = pathOf([[972, fy + 22], [974, fy - 60], [1004, fy - 62], [1002, fy + 22], [996, fy + 30], [980, fy + 30]], 0.4, 2);
  wash(c, fg, '#efc9ae', '#a8785c', 1, 1.4); wash(c, pathOf([[978, fy + 18], [980, fy + 2], [996, fy + 2], [998, fy + 18], [988, fy + 24]]), '#f8e2d4', '#b88c74', 1, 1);
  ink(c, [[972, fy - 58], [972, fy + 22], [980, fy + 30], [996, fy + 30], [1002, fy + 22], [1004, fy - 60]], 1.4, 5, 0.3);
  /* 種薯：只抽出細絲般的芽；取消認證的吊牌在風裡晃 */
  c.beginPath(); for (let i = 0; i < 5; i++) { const bx = 1050 + i * 5, by = 524; c.moveTo(bx, by); c.bezierCurveTo(bx - 4 + n1(T * 0.7 + i) * 5, by - 14, bx + 6 + n1(T * 0.6 + i + 5) * 6, by - 28, bx + n1(T * 0.5 + i + 9) * 8 - 6 + i * 3, by - 40 - i * 3); } c.strokeStyle = '#8a7a5a'; c.lineWidth = 1; c.stroke();
  const ta = 0.25 + 0.12 * n1(T * 0.45 + 2) + 0.05 * Math.sin(T * 2.1);
  c.beginPath(); c.moveTo(1086, 534); c.quadraticCurveTo(1100, 522, 1110 + Math.cos(ta) * 4, 516 + Math.sin(ta) * 4); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
  c.save(); c.translate(1112, 516); c.rotate(ta);
  const tg = pathOf([[0, 0], [12, -14], [64, -14], [64, 14], [12, 14]]); wash(c, tg, '#f1e6cc', '#9c865e', 1, 1.2);
  c.beginPath(); c.arc(9, 0, 2.6, 0, TAU); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
  ink(c, [[24, -9], [56, 9]], 3, 1, 0.3, '#c0392b'); ink(c, [[24, 9], [56, -9]], 3, 2, 0.3, '#c0392b');
  ink(c, [[0, 0], [12, -14], [64, -14], [64, 14], [12, 14], [0, 0]], 1.1, 3, 0.2);
  c.restore();
}
return { warm: 8, step, drawStatic, drawDynamic, onplay(T) { if (growT < 0) { growT = T; grow = 0; } } };
});
