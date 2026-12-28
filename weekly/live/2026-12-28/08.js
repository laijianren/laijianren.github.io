/* 山麻雀與阿里山石棹茶園即時繪製場景，C 風格，1200x600。
   左巢箱雛鳥；中左茶行上叼毛蟲的雄鳥、行間雜草；中上打叉噴霧器與 10 瓶藥（3 紅蓋極劇毒、7 橙蓋高毒）；右上 LD50 尺（綠頭鴨 1.44）；
   右茶梢（葉蟬船形葉、捲葉蛾綴葉、卵塊與變黑的被寄生卵塊）；右下臺灣橙茶。
   會動：親鳥來回餵雛、雛鳥張嘴、毛蟲扭動、殘霧飄散、葉蟬跳、幼蟲探頭、卵寄生蜂走、草穗擺、熱氣。不循環。 */
LIVE.scene("taiwan-alishan-tea-sparrow-bird-toxic-pesticides", L => {
const { rng, n1, clamp, lerp, ink, ell, pathOf, curve, wash, hatch, stipple, paper, label, at, TAU, INK } = L;
const CHEST = '#b4532a', CHESTE = '#74321a', TEA = '#4f7d3c', TEAE = '#2b4a24';

function leafPts(len, wid, serr) {
  const P = [], n = 14;
  for (let i = 0; i <= n; i++) { const t = i / n; P.push([t * len, -(wid * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.9) + (serr && i % 2 ? serr : 0))]); }
  for (let i = n; i >= 0; i--) { const t = i / n; P.push([t * len, wid * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.9) + (serr && i % 2 ? serr : 0)]); }
  return P;
}
function leaf(c, x, y, a, len, wid, col, edge, vein, sd) {
  c.save(); c.translate(x, y); c.rotate(a);
  const P = leafPts(len, wid, 1.2), p = pathOf(P, 0.3, sd);
  wash(c, p, col, edge, 0.94, 1.4);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, 1.5, len * 0.96, 0);
  for (let k = 1; k < 7; k++) { const u = k / 7, w = wid * Math.sin(Math.PI * u) * 0.8; for (const s of [-1, 1]) { c.moveTo(u * len, 0); c.quadraticCurveTo((u + 0.05) * len, s * w * 0.5, (u + 0.11) * len, s * w); } }
  c.strokeStyle = vein; c.lineWidth = 0.9; c.stroke();
  ink(c, P, 0.9, sd, 0.2, '#2c4426');
  c.restore();
}
/* 被小綠葉蟬危害的嫩葉：黃綠、葉脈紅褐、兩側往上捲成船形 */
function boatLeaf(c, x, y, a, len, wid, sd) {
  c.save(); c.translate(x, y); c.rotate(a);
  const N = 14, hull = [], inner = [];
  for (let i = 0; i <= N; i++) { const t = i / N, s = Math.sin(Math.PI * Math.pow(t, 0.85)); hull.push([t * len, wid * 0.95 * s]); inner.push([t * len, -wid * 0.42 * s]); }
  const H = hull.concat(inner.slice().reverse()), pH = pathOf(H, 0.3, sd);
  wash(c, pH, '#b9c25a', '#7d7a2c', 0.95, 1.6);
  const top = []; for (let i = 0; i <= N; i++) { const t = i / N, s = Math.sin(Math.PI * Math.pow(t, 0.85)); top.push([t * len, wid * 0.25 * s]); }
  const pI = pathOf(inner.concat(top.slice().reverse()), 0.3, sd + 1);
  wash(c, pI, '#e3df8e', '#9a8f3a', 0.95, 1.2);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -wid * 0.12, len * 0.96, 0);
  for (let k = 1; k < 7; k++) { const u = k / 7, w = wid * Math.sin(Math.PI * u); c.moveTo(u * len, -wid * 0.05); c.quadraticCurveTo((u + 0.05) * len, -w * 0.25, (u + 0.1) * len, -w * 0.38); c.moveTo(u * len, 0); c.quadraticCurveTo((u + 0.05) * len, w * 0.4, (u + 0.1) * len, w * 0.8); }
  c.strokeStyle = '#97452a'; c.lineWidth = 1.1; c.stroke();
  ink(c, H, 1, sd, 0.2, '#4e5a22'); ink(c, top, 0.7, sd + 3, 0.2, '#6d6a2a');
  c.restore();
}
function rowTop(R, x) { const u = (x - R.cx) / R.hw; return u * u >= 1 ? R.yb : R.yb - R.h * Math.pow(1 - Math.pow(Math.abs(u), 6), 0.5) + n1(x * 0.045 + R.sd) * 5; }
function teaRow(c, R) {
  const P = []; for (let x = R.cx - R.hw; x <= R.cx + R.hw; x += 8) P.push([x, rowTop(R, x)]);
  P.push([R.cx + R.hw, R.yb + 4], [R.cx - R.hw, R.yb + 4]);
  const p = pathOf(P, 0.4, R.sd); wash(c, p, R.col, TEAE, 1, 2);
  c.save(); c.clip(p);
  const r = rng(R.sd), A = new Path2D(), B = new Path2D();
  for (let i = 0; i < R.n; i++) {
    const x = R.cx - R.hw + r() * R.hw * 2, t = rowTop(R, x), y = t + Math.pow(r(), 1.3) * (R.yb - t), q = ell(x, y, 5 + r() * 3, 2.4 + r(), r() * 3, 0); const tg = r() < 0.5 ? A : B;
    q.forEach((v, j) => j ? tg.lineTo(v[0], v[1]) : tg.moveTo(v[0], v[1])); tg.closePath();
  }
  c.fillStyle = 'rgba(150,190,100,.35)'; c.fill(A); c.fillStyle = 'rgba(30,60,25,.3)'; c.fill(B);
  hatch(c, p, [R.cx - R.hw, R.yb - R.h * 0.45, R.cx + R.hw, R.yb], -0.7, 10, 0.9, R.sd, 'rgba(25,45,20,.4)');
  c.restore();
  ink(c, P.slice(0, -2), 1.6, R.sd + 2, 0.6, '#253f1f');
  const S = new Path2D(), Y = new Path2D(); c.beginPath();
  for (let x = R.cx - R.hw + 30; x < R.cx + R.hw - 24; x += 16 + r() * 22) {
    const t = rowTop(R, x) + 4, a = -Math.PI / 2 + (r() - 0.5) * 0.8, h = 10 + r() * 9, tx = x + Math.cos(a) * h, ty = t + Math.sin(a) * h, tg = r() < 0.18 ? Y : S;
    for (const [k, l] of [[-0.7, 9], [0.8, 8], [0, 6]]) { const b = a + k, q = ell((k ? lerp(x, tx, 0.6) : tx) + Math.cos(b) * l * 0.5, (k ? lerp(t, ty, 0.6) : ty) + Math.sin(b) * l * 0.5, l * 0.55, l * 0.22, b, 0); q.forEach((v, j) => j ? tg.lineTo(v[0], v[1]) : tg.moveTo(v[0], v[1])); tg.closePath(); }
    c.moveTo(x, t); c.lineTo(tx, ty);
  }
  c.strokeStyle = 'rgba(70,100,45,.8)'; c.lineWidth = 1.2; c.stroke();
  wash(c, S, '#a6c866', '#5f8a3a', 0.95, 1); wash(c, Y, '#d3cf6a', '#97452a', 0.95, 1);
}
const ROWS = [
  { cx: 430, hw: 290, yb: 312, h: 56, sd: 3, n: 200, col: '#7d9a5e' },
  { cx: 300, hw: 360, yb: 432, h: 86, sd: 7, n: 320, col: '#64884a' },
  { cx: 300, hw: 380, yb: 582, h: 112, sd: 11, n: 400, col: '#557a40' }];

/* 山麻雀雄鳥（側面朝右，腳在原點） */
function sparrow(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const tail = [[-54, -32], [-98, -17], [-103, -8], [-95, -3], [-56, -16]];
  wash(c, pathOf(tail), '#6e4a2e', '#3e2818', 0.96, 1.4);
  c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(-58, -28 + k * 3.5); c.lineTo(-98, -15 + k * 3.2); } c.strokeStyle = 'rgba(40,25,15,.5)'; c.lineWidth = 0.8; c.stroke();
  const B = curve([[58, -82], [42, -90], [26, -84], [10, -70], [-14, -58], [-36, -45], [-58, -31], [-58, -16], [-34, -11], [-10, -8], [14, -16], [34, -32], [48, -50], [58, -63], [61, -73], [58, -82]], 4);
  const pb = pathOf(B, 0.3, 2); wash(c, pb, '#e9e4d8', '#9a9384', 0.97, 1.6);
  hatch(c, pb, [-40, -36, 30, -6], -0.5, 4, 0.6, 5, 'rgba(110,105,95,.45)');
  const U = curve([[59, -81], [42, -90], [26, -84], [10, -70], [-14, -58], [-36, -45], [-58, -31], [-58, -25], [-30, -36], [-6, -46], [14, -58], [27, -70], [38, -74], [50, -77], [59, -81]], 4);
  wash(c, pathOf(U, 0.3, 4), CHEST, CHESTE, 0.97, 1.8);
  c.beginPath(); for (const [a, b] of [[-2, -56], [-12, -52], [-22, -47], [-6, -50], [-18, -44], [-30, -41]]) { c.moveTo(a, b); c.lineTo(a - 9, b + 4); } c.strokeStyle = '#2a1a10'; c.lineWidth = 1.8; c.stroke();
  const Wg = curve([[22, -54], [6, -60], [-20, -51], [-46, -37], [-70, -22], [-52, -19], [-20, -22], [4, -28], [18, -40], [22, -54]], 4), pw = pathOf(Wg, 0.3, 6);
  wash(c, pw, '#5a3a24', '#2c1c10', 0.97, 1.4);
  wash(c, pathOf(curve([[21, -52], [6, -58], [-8, -54], [-6, -44], [10, -40], [21, -52]], 4)), CHEST, null, 0.9);
  c.beginPath(); c.moveTo(12, -40); c.quadraticCurveTo(0, -38, -12, -42); c.moveTo(-6, -33); c.quadraticCurveTo(-18, -31, -28, -36); c.strokeStyle = '#faf6ea'; c.lineWidth = 2.6; c.stroke();
  c.beginPath(); for (let k = 0; k < 5; k++) { c.moveTo(-14 - k * 3, -30 + k * 1.5); c.lineTo(-62 - k * 1.5, -22 + k * 0.6); } c.strokeStyle = 'rgba(214,170,110,.85)'; c.lineWidth = 1; c.stroke();
  ink(c, Wg, 1.1, 7, 0.2, '#2c1c10');
  wash(c, pathOf([[62, -66], [58, -60], [52, -50], [45, -45], [42, -52], [48, -60], [55, -66]], 0.2, 8), '#1e1612', null, 0.95);
  wash(c, pathOf([[49, -79], [62, -77], [62, -72], [51, -73]]), '#1e1612', null, 0.9);
  c.fillStyle = '#140e0a'; c.beginPath(); c.arc(48, -77, 3.4, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(49.2, -78.2, 1, 0, TAU); c.fill();
  wash(c, pathOf([[60, -79], [80, -71], [60, -66]]), '#26201c', '#000', 1, 1);
  c.beginPath(); c.moveTo(61, -72); c.lineTo(78, -71); c.strokeStyle = 'rgba(200,190,170,.6)'; c.lineWidth = 0.7; c.stroke();
  for (const fx of [0, 9]) { ink(c, [[fx + 1, -10], [fx, -4], [fx + 1, 1]], 2.4, fx, 0.1, '#a07a62'); ink(c, [[fx - 6, 2], [fx + 1, 1], [fx + 8, 3]], 1.6, fx + 3, 0.1, '#8a6450'); }
  ink(c, B, 1.4, 9, 0.3); ink(c, tail.concat([tail[0]]), 1.1, 10, 0.2);
  c.restore();
}
function smallBird(c, x, y, k, flap, carry, perch) {
  c.save(); c.translate(x, y); c.scale(k * 0.6, 0.6);
  c.fillStyle = '#6e4a2e'; c.beginPath(); c.moveTo(-14, -2); c.lineTo(-38, perch ? 10 : 2); c.lineTo(-36, perch ? 15 : 7); c.lineTo(-12, 5); c.fill();
  c.fillStyle = '#e6e0d2'; c.beginPath(); c.ellipse(0, 2, 20, 11, perch ? -0.35 : -0.08, 0, TAU); c.fill();
  c.fillStyle = '#9a6a42'; c.beginPath(); c.ellipse(-2, -3, 18, 7, perch ? -0.35 : -0.08, Math.PI, TAU); c.fill();
  c.fillStyle = '#8a6040'; c.beginPath(); c.arc(17, perch ? -12 : -5, 8.5, 0, TAU); c.fill();
  c.strokeStyle = '#efe2c0'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(12, perch ? -16 : -9); c.lineTo(24, perch ? -15 : -8); c.stroke();
  c.fillStyle = '#111'; c.beginPath(); c.arc(20, perch ? -12 : -5, 1.6, 0, TAU); c.fill();
  c.fillStyle = '#b0946e'; c.beginPath(); c.moveTo(24, perch ? -14 : -7); c.lineTo(32, perch ? -11 : -4); c.lineTo(24, perch ? -9 : -2); c.fill();
  if (carry) { c.strokeStyle = '#7da23a'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(30, perch ? -11 : -4); c.quadraticCurveTo(34, perch ? -2 : 5, 30, perch ? 4 : 11); c.stroke(); }
  if (!perch) { const w = Math.cos(flap); c.fillStyle = '#5a3a24'; c.beginPath(); c.moveTo(6, -4); c.quadraticCurveTo(-4, -4 - 26 * w, -22, -6 - 30 * w); c.lineTo(-10, -3); c.fill(); }
  else { c.fillStyle = '#5a3a24'; c.beginPath(); c.ellipse(-6, -2, 15, 6, -0.4, 0, TAU); c.fill(); }
  c.restore();
}
function bottle(c, x, y, cap, sd) {
  const P = [[x - 8, y], [x - 8, y - 26], [x - 4, y - 32], [x - 4, y - 37], [x + 4, y - 37], [x + 4, y - 32], [x + 8, y - 26], [x + 8, y]];
  wash(c, pathOf(P, 0.3, sd), '#ece4d0', '#8a7c62', 0.97, 1.2);
  wash(c, pathOf([[x - 8, y - 20], [x + 8, y - 20], [x + 8, y - 8], [x - 8, y - 8]]), '#f8f2e2', null, 0.9);
  wash(c, pathOf([[x - 5, y - 37], [x + 5, y - 37], [x + 5, y - 44], [x - 5, y - 44]], 0.3, sd + 1), cap, 'rgba(60,20,10,.6)', 1, 1);
  ink(c, P, 1, sd, 0.2);
}

const BIRD = [430, rowTop(ROWS[1], 430) + 2, 1.42], BILL = [BIRD[0] + 80 * BIRD[2], BIRD[1] - 71 * BIRD[2]];
const HOLE = [124, 170], NOZ = [704, 70];
const LX = v => 900 + (Math.log10(v) + 0.301) * 96;
const WEEDS = []; { const r = rng(41); for (let i = 0; i < 11; i++) WEEDS.push({ x: 40 + i * 52 + r() * 20, b: i % 2 ? 470 : 596, h: 34 + r() * 22, ph: r() * 50 }); }
const HOPS = [[742, 280], [772, 242], [822, 287], [734, 352], [812, 330]];
const PERCH = [[232, rowTop(ROWS[0], 232) - 2], [610, rowTop(ROWS[0], 610) - 2], [170, rowTop(ROWS[1], 170) - 2], [600, rowTop(ROWS[1], 600) - 2], [300, rowTop(ROWS[2], 300) - 2]];
const NEST = [152, 184];

const R = rng(97), mist = [];
const par = { x: 300, y: 250, vx: 0, vy: 0, tx: 0, ty: 0, st: 'fly', sit: 0, carry: true, home: true, k: 1 };
par.tx = NEST[0]; par.ty = NEST[1];
const hop = { i: 0, j: 0, u: 1, sit: 1.2 };
let feed = 0;
function step(dt, T) {
  if (par.st === 'sit') {
    par.sit -= dt;
    if (par.sit < 0) {
      par.st = 'fly';
      if (par.home) { par.home = false; par.carry = false; const q = PERCH[(R() * PERCH.length) | 0]; par.tx = q[0]; par.ty = q[1]; }
      else { par.home = true; par.carry = true; par.tx = NEST[0]; par.ty = NEST[1]; }
    }
  } else {
    const dx = par.tx - par.x, dy = par.ty - par.y, d = Math.hypot(dx, dy) || 1, sp = 150;
    par.vx += ((dx / d) * sp * Math.min(1, d / 40) - par.vx) * 2.4 * dt + n1(T * 1.1) * 120 * dt;
    par.vy += ((dy / d) * sp * Math.min(1, d / 40) - par.vy) * 2.4 * dt + n1(T * 0.9 + 20) * 120 * dt - 30 * dt * Math.min(1, d / 80);
    par.x += par.vx * dt; par.y += par.vy * dt;
    if (Math.abs(par.vx) > 8) par.k = par.vx > 0 ? 1 : -1;
    if (d < 6) { par.st = 'sit'; par.x = par.tx; par.y = par.ty; par.vx = par.vy = 0; par.sit = par.home ? 1.6 + R() * 1.2 : 2 + R() * 3; if (par.home) { feed = 1.6; par.k = -1; } }
  }
  feed = Math.max(0, feed - dt);
  if (hop.u < 1) hop.u = Math.min(1, hop.u + dt / 0.45);
  else if ((hop.sit -= dt) < 0) { hop.i = hop.j; do hop.j = (R() * HOPS.length) | 0; while (hop.j === hop.i); hop.u = 0; hop.sit = 1.5 + R() * 3.5; }
  if (mist.length < 46 && n1(T * 0.35 + 3) > -0.1 && R() < dt * 9) mist.push({ x: NOZ[0], y: NOZ[1], vx: 18 + R() * 16, vy: -6 + R() * 10, r: 2 + R() * 3, t: 0, L: 3 + R() * 2.5 });
  for (let i = mist.length - 1; i >= 0; i--) { const m = mist[i]; m.t += dt; m.x += (m.vx + n1(T * 0.6 + i) * 8) * dt; m.y += (m.vy + n1(T * 0.5 + i + 9) * 8) * dt; m.r += dt * 2.2; m.vx *= 1 - dt * 0.3; if (m.t > m.L) mist.splice(i, 1); }
}

function drawStatic(c) {
  paper(c, 8);
  const ridge = []; for (let x = 200; x <= 660; x += 10) { const e = Math.sin(Math.PI * (x - 200) / 460); ridge.push([x, 272 - e * (30 + 36 * Math.exp(-Math.pow((x - 330) / 90, 2)) + 22 * Math.exp(-Math.pow((x - 560) / 70, 2))) + n1(x * 0.04) * 4]); }
  wash(c, pathOf(ridge.concat([[660, 285], [200, 285]]), 0.6, 2), '#aab8bc', '#8a9ca2', 0.22, 3);
  const r2 = ridge.map(q => [q[0], q[1] + 20 + n1(q[0] * 0.02 + 5) * 10]);
  wash(c, pathOf(r2.concat([[660, 285], [200, 285]]), 0.6, 3), '#98aab0', null, 0.2);
  ink(c, ridge, 0.7, 4, 0.6, 'rgba(80,100,105,.35)');
  ink(c, [[124, 250], [122, 420], [124, 600]], 13, 2, 0.6, '#8a6440'); ink(c, [[118, 252], [116, 598]], 1.1, 3, 0.3);
  teaRow(c, ROWS[0]); teaRow(c, ROWS[1]);
  const box = pathOf([[86, 124], [166, 114], [164, 252], [88, 256]], 0.4, 4);
  wash(c, box, '#c09560', '#6b4a2a', 0.97, 1.8); hatch(c, box, [86, 114, 166, 256], 1.52, 7, 0.6, 5, 'rgba(110,70,35,.45)');
  wash(c, pathOf([[74, 128], [178, 108], [180, 98], [72, 116]], 0.3, 5), '#7a5434', '#3e2818', 0.97, 1.4);
  ink(c, [[86, 124], [166, 114], [164, 252], [88, 256], [86, 124]], 1.6, 6, 0.4); ink(c, [[72, 116], [180, 98], [180, 106], [74, 127]], 1.4, 7, 0.3);
  wash(c, pathOf(ell(HOLE[0], HOLE[1], 17, 17, 0, 0)), '#2a1c12', null, 1); ink(c, ell(HOLE[0], HOLE[1], 17, 17, 0, 0.1, 0.03, 3), 1.6, 8, 0.2);
  teaRow(c, ROWS[2]);
  ink(c, curve([[BIRD[0] - 50, BIRD[1] + 12], [BIRD[0] - 10, BIRD[1] + 3], [BIRD[0] + 30, BIRD[1] + 6], [BIRD[0] + 62, BIRD[1] - 2]]), 3.4, 21, 0.4, '#6b4a2e');
  leaf(c, BIRD[0] + 40, BIRD[1] + 5, -0.5, 30, 9, '#6f9a4e', TEAE, 'rgba(40,70,30,.6)', 22);
  sparrow(c, BIRD[0], BIRD[1], BIRD[2]);
  label(c, 'Passer cinnamomeus ♂', 300, 588, 21, { italic: true });
  c.globalAlpha = 0.5;
  const tank = pathOf([[574, 92], [584, 82], [626, 82], [636, 92], [636, 196], [574, 196]], 0.4, 9);
  wash(c, tank, '#d9cfb6', '#7a6c52', 1, 1.6); hatch(c, tank, [574, 82, 636, 196], -0.8, 6, 0.6, 10, 'rgba(90,80,60,.4)');
  ink(c, [[605, 82], [605, 52]], 3, 11, 0.2); ink(c, [[588, 52], [622, 52]], 4, 12, 0.2);
  ink(c, curve([[630, 190], [668, 206], [672, 160], [652, 120], [662, 98]]), 2.6, 13, 0.5, '#3a3a34');
  ink(c, [[662, 98], [700, 72]], 3, 14, 0.2); ink(c, [[698, 70], [708, 66]], 5, 15, 0.1);
  c.globalAlpha = 1;
  ink(c, [[566, 62], [716, 204]], 6, 16, 1.2, 'rgba(184,64,44,.85)'); ink(c, [[716, 58], [568, 206]], 6, 17, 1.2, 'rgba(184,64,44,.85)');
  /* 10 瓶藥：3 紅蓋（極劇毒）＋ 7 橙蓋（高毒） */
  ['#a8321f', '#a8321f', '#a8321f', '#d9853a', '#d9853a'].forEach((col, i) => bottle(c, 760 + i * 24, 172, col, 30 + i));
  for (let i = 0; i < 5; i++) bottle(c, 772 + i * 24, 196, '#d9853a', 40 + i);
  const tag = pathOf([[838, 74], [884, 74], [884, 112], [838, 112]], 0.4, 18); wash(c, tag, '#f1e6cc', '#9c865e', 1, 1.2); ink(c, [[838, 74], [884, 74], [884, 112], [838, 112], [838, 74]], 1.1, 19, 0.2);
  ink(c, [[838, 93], [812, 128]], 0.9, 20, 0.2); label(c, '10', 861, 94, 30, { hand: true, col: '#8a2b1d' });
  const band = (a, b, col) => { const p = pathOf([[LX(a), 118], [LX(b), 118], [LX(b), 138], [LX(a), 138]], 0.3, a); wash(c, p, col, null, 0.95); return p; };
  hatch(c, band(0.5, 10, '#a8321f'), [LX(0.5), 118, LX(10), 138], -0.9, 5, 0.6, 3, 'rgba(70,15,8,.45)');
  band(10, 50, '#d9853a'); band(50, 200, '#e6dcc2');
  ink(c, [[LX(0.5), 118], [LX(200), 118], [LX(200), 138], [LX(0.5), 138], [LX(0.5), 118]], 1.3, 24, 0.3);
  for (const v of [1, 10, 50, 100]) { ink(c, [[LX(v), 138], [LX(v), 147]], 1.2, v, 0.1); label(c, String(v), LX(v), 160, 17, { hand: true }); }
  label(c, 'LD', 950, 52, 28); label(c, '50', 977, 64, 17, { hand: true }); label(c, 'mg/kg', 1128, 182, 16, { hand: true });
  ink(c, curve([[LX(1.44), 86], [LX(1.44) + 2, 100], [LX(1.44), 114]]), 1.4, 25, 0.3); c.fillStyle = INK; c.beginPath(); c.moveTo(LX(1.44) - 5, 108); c.lineTo(LX(1.44) + 5, 108); c.lineTo(LX(1.44), 117); c.fill();
  const dx = LX(1.44) + 56, dy = 76;
  wash(c, pathOf(ell(dx, dy, 13, 11, 0, 0)), '#2f6b4a', '#123a24', 1, 1.2);
  wash(c, pathOf([[dx + 9, dy - 2], [dx + 27, dy + 1], [dx + 26, dy + 6], [dx + 9, dy + 5]], 0.2, 2), '#e0b23a', '#8a6a1a', 1, 1);
  wash(c, pathOf([[dx - 11, dy + 8], [dx + 9, dy + 8], [dx + 6, dy + 13], [dx - 8, dy + 13]]), '#f4f0e4', '#888', 1, 1);
  c.fillStyle = '#111'; c.beginPath(); c.arc(dx + 4, dy - 3, 1.6, 0, TAU); c.fill(); ink(c, ell(dx, dy, 13, 11, 0, 0.05, 0.02, 4), 1, 26, 0.2);
  label(c, '1.44', LX(1.44) - 24, 96, 20, { hand: true, col: '#8a2b1d' });
  const stem = curve([[842, 592], [826, 500], [806, 400], [792, 320], [786, 250]], 5);
  ink(c, stem, 4.2, 50, 0.4, '#6b5a3a');
  leaf(c, 836, 548, 0.25, 92, 26, TEA, TEAE, 'rgba(160,200,120,.6)', 51);
  leaf(c, 826, 500, 2.95, 124, 33, '#567f3e', TEAE, 'rgba(160,200,120,.6)', 52);
  /* 捲葉蛾綴葉：三片葉的尖端被絲綴在一起 */
  [[-0.32, 108, 26], [0.02, 112, 27], [0.34, 102, 25]].forEach(([a, l, w], i) => leaf(c, 812, 428, a, l, w, ['#5a8642', '#4f7a3a', '#628c48'][i], TEAE, 'rgba(160,200,120,.55)', 53 + i));
  c.beginPath(); const rs = rng(60); for (let i = 0; i < 16; i++) { const x = 872 + rs() * 40, y1 = 388 + rs() * 16, y2 = 418 + rs() * 22; c.moveTo(x, y1); c.quadraticCurveTo(x + 6, (y1 + y2) / 2, x + rs() * 10 - 5, y2); }
  c.strokeStyle = 'rgba(255,255,250,.9)'; c.lineWidth = 0.9; c.stroke();
  wash(c, pathOf(ell(896, 418, 16, 8, 0.05, 0)), '#3d5a2c', null, 0.55);
  leaf(c, 800, 362, 3.5, 82, 22, '#5e8a46', TEAE, 'rgba(160,200,120,.55)', 57);
  leaf(c, 794, 302, -0.55, 66, 18, '#93bd58', '#4f7d34', 'rgba(70,110,40,.6)', 58);
  boatLeaf(c, 790, 290, -2.72, 82, 20, 59);
  leaf(c, 788, 264, -2.2, 48, 13, '#a9c86a', '#5a8a3a', 'rgba(70,110,40,.5)', 61);
  leaf(c, 786, 252, -1.62, 30, 6, '#d2dcb2', '#8a9a6a', 'rgba(120,130,100,.5)', 62);
  stipple(c, 40, q => [786 + (q() - 0.5) * 8, 236 - q() * 26, 0.8], 'rgba(255,255,255,.9)', 63);
  /* 卵塊：鱗片狀排列；左邊被寄生變黑 */
  const eggs = (x, y, col, edge, sd) => { const r = rng(sd), p = pathOf(ell(x, y, 17, 10, -0.2, 0, 0.12, sd)); wash(c, p, col, edge, 0.95, 1.4); c.save(); c.clip(p); c.beginPath(); for (let i = 0; i < 26; i++) { const ex = x - 16 + (i % 7) * 5.4 + (i / 7 | 0) % 2 * 2.7, ey = y - 9 + (i / 7 | 0) * 5.5; c.moveTo(ex + 3, ey); c.arc(ex, ey, 3, 0, Math.PI); } c.strokeStyle = 'rgba(40,30,10,.45)'; c.lineWidth = 0.8; c.stroke(); c.restore(); ink(c, ell(x, y, 17, 10, -0.2, 0.05, 0.12, sd), 1, sd, 0.2); };
  eggs(778, 510, '#e8d27a', '#9c8432', 70); eggs(736, 516, '#2a2420', '#000', 71);
  label(c, 'Camellia sinensis', 940, 588, 18, { italic: true });
  wash(c, pathOf(ell(1086, 528, 88, 20, 0, 0)), '#f6f1e6', '#9a9284', 1, 1.6); ink(c, ell(1086, 528, 88, 20, 0, 0.06, 0.01, 2), 1.3, 80, 0.3);
  const cup = curve([[1024, 440], [1030, 482], [1058, 516], [1086, 520], [1114, 516], [1142, 482], [1148, 440]], 5);
  ink(c, ell(1160, 466, 18, 20, 0, 0.05, 0, 1).slice(10, 34), 5, 81, 0.3, '#d8d0c0');
  wash(c, pathOf(cup), '#faf6ee', '#9a9284', 1, 1.8); hatch(c, pathOf(cup), [1100, 440, 1150, 520], -1, 5, 0.6, 82, 'rgba(120,110,95,.35)');
  ink(c, cup, 1.5, 83, 0.3);
  wash(c, pathOf(ell(1086, 440, 62, 15, 0, 0)), '#f8f4ec', '#9a9284', 1, 1.4);
  wash(c, pathOf(ell(1086, 442, 56, 12, 0, 0)), '#d2742a', '#9a4a18', 0.95, 2.2);
  wash(c, pathOf(ell(1074, 440, 24, 4, 0, 0)), '#eba256', null, 0.6);
  ink(c, ell(1086, 440, 62, 15, 0, 0.05, 0.01, 3), 1.3, 84, 0.3);
  const fe = curve([[1010, 572], [1030, 560], [1052, 556], [1064, 560]], 4), fP = [];
  fe.forEach((q, i) => { const u = i / (fe.length - 1), w = 8 * Math.sin(Math.PI * Math.min(1, u * 1.1)); fP.push([q[0], q[1] - w]); });
  for (let i = fe.length - 1; i >= 0; i--) { const u = i / (fe.length - 1), w = 6 * Math.sin(Math.PI * Math.min(1, u * 1.1)); fP.push([fe[i][0], fe[i][1] + w]); }
  wash(c, pathOf(fP, 0.4, 85), CHEST, CHESTE, 0.95, 1.2); ink(c, fe, 1.1, 86, 0.2, '#4a2414');
}

function drawDynamic(c, T) {
  c.beginPath(); const sd = [];
  for (const w of WEEDS) {
    const a = 0.12 * n1(T * 0.4 + w.ph) + 0.04 * n1(T * 1.7 + w.ph), tx = w.x + Math.sin(a) * w.h, ty = w.b - Math.cos(a) * w.h;
    c.moveTo(w.x, w.b); c.quadraticCurveTo(w.x + Math.sin(a) * w.h * 0.3, w.b - w.h * 0.6, tx, ty);
    c.moveTo(w.x - 2, w.b); c.quadraticCurveTo(w.x - 10, w.b - 12, w.x - 14 + a * 20, w.b - 18); c.moveTo(w.x + 2, w.b); c.quadraticCurveTo(w.x + 9, w.b - 10, w.x + 14 + a * 20, w.b - 14);
    for (let k = 0; k < 8; k++) sd.push([tx + Math.sin(a + 0.2) * k * 3, ty - Math.cos(a) * k * 3, k % 2 ? 1 : -1]);
  }
  c.strokeStyle = '#7f8a4a'; c.lineWidth = 1.3; c.stroke();
  c.beginPath(); for (const q of sd) { c.moveTo(q[0] + q[2] * 3.2, q[1]); c.ellipse(q[0] + q[2] * 1.6, q[1], 2.8, 1.6, q[2] * 0.6, 0, TAU); } c.fillStyle = '#a88a48'; c.fill();
  /* 雛鳥：親鳥回來時嘴張最大 */
  for (let k = 0; k < 2; k++) {
    const x = HOLE[0] - 5 + k * 10, y = HOLE[1] + 7, op = clamp(0.3 + 0.45 * n1(T * 0.9 + k * 5) + feed * 0.6, 0.08, 1), a = -2.05 + k * 0.95 + n1(T * 0.7 + k * 9) * 0.15;
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = '#8a7a68'; c.beginPath(); c.ellipse(0, 0, 9, 7.5, 0, 0, TAU); c.fill();
    const g = 2.5 + 7 * op;
    c.fillStyle = '#e06a32'; c.beginPath(); c.moveTo(2, -4); c.lineTo(16, -g); c.lineTo(15, g); c.lineTo(2, 4); c.closePath(); c.fill();
    c.strokeStyle = '#f4d64a'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(16, -g); c.lineTo(2, -4); c.moveTo(15, g); c.lineTo(2, 4); c.stroke();
    c.restore();
  }
  smallBird(c, par.x, par.y, par.k, T * 22, par.carry, par.st === 'sit');
  const P = []; for (let i = 0; i <= 10; i++) { const u = i / 10, b = n1(T * 0.9 + 3) * 0.9 + n1(T * 2.3) * 0.35; P.push([BILL[0] - 3 + Math.sin(u * b * 2) * 24 * u + u * 4, BILL[1] + u * 52 - Math.abs(b) * u * u * 12]); }
  c.lineCap = 'round'; c.strokeStyle = '#4f7a24'; c.lineWidth = 11; c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
  c.strokeStyle = '#93c04a'; c.lineWidth = 8; c.stroke();
  c.fillStyle = 'rgba(60,90,30,.7)'; c.beginPath(); for (let i = 2; i < 10; i++) { c.moveTo(P[i][0] + 1.4, P[i][1]); c.arc(P[i][0], P[i][1], 1.6, 0, TAU); } c.fill();
  c.fillStyle = '#6b5a2a'; c.beginPath(); c.arc(P[10][0], P[10][1], 4, 0, TAU); c.fill();
  wash(c, pathOf([[BIRD[0] + 60 * BIRD[2], BIRD[1] - 79 * BIRD[2]], [BILL[0], BILL[1]], [BIRD[0] + 60 * BIRD[2], BIRD[1] - 66 * BIRD[2]]]), '#26201c', null, 1);
  c.fillStyle = 'rgb(215,222,226)';
  for (const m of mist) { c.globalAlpha = 0.55 * (1 - m.t / m.L) * Math.min(1, m.t * 4); c.beginPath(); c.arc(m.x, m.y, m.r, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
  const A = HOPS[hop.i], B = HOPS[hop.j], u = hop.u, hx = lerp(A[0], B[0], u), hy = lerp(A[1], B[1], u) - Math.sin(Math.PI * u) * 30, ha = u < 1 ? Math.atan2(B[1] - A[1], B[0] - A[0]) : (hop.j % 2 ? -0.6 : 2.4) + n1(T * 0.5) * 0.2;
  c.save(); c.translate(hx, hy); c.rotate(ha); c.scale(1.4, 1.4);
  c.fillStyle = 'rgba(220,240,210,.7)'; c.beginPath(); c.moveTo(4, -3); c.lineTo(-11, -4.5); c.lineTo(-13, 0); c.lineTo(-11, 4.5); c.lineTo(4, 3); c.fill();
  c.fillStyle = '#7fb04a'; c.beginPath(); c.ellipse(-1, 0, 8, 3.2, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(10, 0); c.lineTo(4, -3.6); c.lineTo(4, 3.6); c.fill();
  c.strokeStyle = '#3e5a22'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(10, 0); c.lineTo(4, -3.6); c.lineTo(-11, -4.5); c.lineTo(-13, 0); c.lineTo(-11, 4.5); c.lineTo(4, 3.6); c.closePath(); c.stroke();
  c.restore();
  const pk = 0.5 + 0.5 * n1(T * 0.3 + 11), lx = 882 + pk * 14, ly = 418 + n1(T * 0.8) * 2;
  c.strokeStyle = '#a8c25a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(884, 420); c.lineTo(lx, ly); c.stroke();
  c.fillStyle = '#4a2c1a'; c.beginPath(); c.arc(lx + 3, ly, 4, 0, TAU); c.fill();
  const wx = 736 + n1(T * 0.25 + 30) * 10, wy = 514 + n1(T * 0.3 + 40) * 4, wa = n1(T * 0.2 + 50) * 3;
  c.save(); c.translate(wx, wy); c.rotate(wa);
  c.fillStyle = 'rgba(240,240,235,.75)'; c.beginPath(); c.ellipse(-2, -3.5, 4.5, 2, -0.4, 0, TAU); c.ellipse(-2, 3.5, 4.5, 2, 0.4, 0, TAU); c.fill();
  c.fillStyle = '#e0b33a'; c.beginPath(); c.ellipse(0, 0, 3.6, 1.8, 0, 0, TAU); c.fill(); c.fillStyle = '#c0392b'; c.beginPath(); c.arc(3.4, 0, 1.4, 0, TAU); c.fill();
  c.restore();
  c.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const Q = []; for (let k = 0; k <= 8; k++) { const v = k / 8; Q.push([1062 + i * 22 + n1(T * 0.5 + i * 7 - v * 2) * 14 * v + Math.sin(v * 5 + T * 0.7 + i) * 4 * v, 430 - v * 90]); }
    c.strokeStyle = `rgba(150,140,130,${0.28 + 0.1 * n1(T * 0.4 + i * 3)})`; c.lineWidth = 2.2; c.beginPath(); Q.forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
  }
}
return { warm: 6, step, drawStatic, drawDynamic };
});
