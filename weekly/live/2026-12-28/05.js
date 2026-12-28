/* 聖地牙哥郡商業柑橘園首見黃龍病（C 風格，1200x600）。A 果園：樹頭、樣本袋 1/9、250 m 調查圈、檢疫區 +9 sq mi、民宅與月橘綠籬
   B 成蟲在葉背吸食（約 30°） C 病枝：不對稱斑駁葉、歪果 D 篩管裡的韌皮部桿菌 E 新梢：卵、若蟲、成蟲、寄生蜂 F 臺灣：防蟲網室幼苗與文旦
   會動：檢疫虛線、調查圈、觸角、斑駁擴大、篩管流動、成蟲跳、若蟲爬、寄生蜂盤旋、網外木蝨、幼苗與文旦擺動。 */
LIVE.scene("california-san-diego-hlb-commercial-grove", L => {
const { rng, n1, clamp, lerp, ink, ell, pathOf, curve, wash, stipple, paper, label, letter, flow, at, TAU, INK, SERIF, HAND } = L;
const RED = '#a4492f', LEAF = '#4f7d3c', LEAFE = '#2c4a24', MOT = '#d9cf62';

const E = (x, y, rx, ry, a = 0) => pathOf(ell(x, y, rx, ry, a, 0)), bp = c => c.beginPath(), st = (c, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.stroke(); };
function tag(c, s, x, y, size, o = {}) {
  c.font = `${o.italic ? 'italic ' : ''}${size}px ${o.hand ? HAND : SERIF}`; c.textAlign = o.align || 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = 'rgba(243,234,214,.92)'; c.strokeText(s, x, y); c.fillStyle = o.col || INK; c.fillText(s, x, y);
}
/* 柑橘葉：從葉基 (x,y) 朝 a 方向，長 len、寬 w；回傳輪廓與中肋 */
function leafPts(x, y, a, len, w, bend = 0) {
  const P = [], M = [], ca = Math.cos(a), sa = Math.sin(a), N = 14;
  for (let i = 0; i <= N; i++) { const u = i / N, b = bend * u * u * len; M.push([x + ca * u * len - sa * b, y + sa * u * len + ca * b]); }
  for (let k of [1, -1]) for (let i = 0; i <= N; i++) {
    const j = k > 0 ? i : N - i, u = j / N, hw = w * 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08)), 0.75) * (1 - 0.2 * u), q = M[j];
    const nx = -sa, ny = ca; P.push([q[0] + nx * hw * k, q[1] + ny * hw * k]);
  }
  return { P, M };
}
function leaf(c, x, y, a, len, w, sd, col = LEAF, bend = 0, mot = 0) {
  const { P, M } = leafPts(x, y, a, len, w, bend), p = pathOf(P, 0.4, sd);
  wash(c, p, col, LEAFE, 0.95, 1.6);
  if (mot) {
    const r = rng(sd); c.save(); c.clip(p);
    for (let i = 0; i < mot; i++) { const q = at(M, 0.15 + r() * 0.75), s = 3 + r() * w * 0.22, off = (2 + r() * w * 0.3) * (i % 5 ? 1 : -0.4); wash(c, pathOf(ell(q[0] - Math.sin(q[2]) * off, q[1] + Math.cos(q[2]) * off, s * 1.4, s, q[2] + r(), 0, 0.35, i)), MOT, null, 0.75); }
    c.restore();
  }
  ink(c, M, 1, sd + 3, 0.2, 'rgba(230,226,160,.8)');
  ink(c, P, 1.2, sd + 5, 0.3, LEAFE);
  return { P, M };
}
/* 小木蝨（側面，頭在 +x，身體往後上翹）；用在放大圓窗與臺灣小圖 */
function psy(c, x, y, s, a, sd, air = 0) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  bp(c); for (const lx of [2, -4, -10]) { c.moveTo(lx, 2); c.lineTo(lx - 3 + air * 4, 8 - air * 2); } st(c, '#7a5a38', 1.2);
  wash(c, pathOf([[-4, -3], [-14, -8], [-30, -9], [-36, -5], [-30, -1], [-6, 1]]), '#d8c49c', '#6b4526', 0.95, 1.6);
  bp(c); c.moveTo(-18, -8); c.quadraticCurveTo(-33, -11, -34, -4); st(c, '#6b4526', 1.8);
  wash(c, E(-6, 0, 9, 4), '#8a6440', null, 1);
  wash(c, E(5, 0, 4, 3.4), '#c9a46a', null, 1);
  c.fillStyle = '#7a2e1e'; bp(c); c.arc(5.5, -0.5, 1.6, 0, TAU); c.fill();
  bp(c); c.moveTo(8, -1); c.quadraticCurveTo(13, -2, 17, 1); st(c, '#8a6440', 0.8);
  bp(c); c.moveTo(15.5, 0); c.lineTo(17, 1); st(c, '#111', 1.2);
  c.restore();
}
/* 若蟲（背面）：黃橘色、扁平、兩側大翅芽 */
function nymph(c, x, y, a, s) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  wash(c, E(-1, 0, 11, 8), '#eba83a', '#8a5a1a', 1, 1.4);
  for (const k of [-1, 1]) wash(c, pathOf([[6, 5 * k], [4, 9.5 * k], [-4, 9.5 * k], [-5, 5 * k]]), '#dc952c', '#8a5a1a', 1, 1);
  bp(c); for (let i = 1; i < 4; i++) { c.moveTo(-3 - i * 2.4, -5); c.quadraticCurveTo(-4 - i * 2.4, 0, -3 - i * 2.4, 5); } st(c, 'rgba(140,80,20,.6)', 0.6);
  c.fillStyle = '#b3261e'; bp(c); c.arc(8, -3, 1.4, 0, TAU); c.arc(8, 3, 1.4, 0, TAU); c.fill();
  c.restore();
}

/* 版面資料 */
const ROWS = [[100, 6], [117, 7.3], [138, 8.8], [164, 10.6], [196, 12.6], [232, 15], [272, 17.5]];
const STUMP = [390, 198], SURV = [390, 200, 166, 64];
const QB = curve([[40, 72], [210, 50], [430, 44], [640, 56], [708, 96], [712, 214], [700, 294], [470, 298], [220, 296], [26, 290], [22, 170], [40, 72]], 8);
const BIG = { x: 900, y: 88, a: Math.PI / 6 };
const tf = (lx, ly) => { const ca = Math.cos(BIG.a), sa = Math.sin(BIG.a), s = 0.96; return [BIG.x + (lx * ca - ly * sa) * s, BIG.y + (lx * sa + ly * ca) * s]; };
const CREEP = { x: 196, y: 446, a: -0.55, len: 104, w: 40 };
const CL = leafPts(CREEP.x, CREEP.y, CREEP.a, CREEP.len, CREEP.w);
const BLOT = []; { const r = rng(91); for (let i = 0; i < 14; i++) { const q = at(CL.M, 0.12 + r() * 0.8), off = 3 + r() * 12; BLOT.push({ x: q[0] - Math.sin(q[2]) * off, y: q[1] + Math.cos(q[2]) * off, s: 4 + r() * 7, a: r() * 3, t0: i < 4 ? -20 + i * 5 : (i - 3) * 18 }); } }
const PH = { x: 420, y: 470, r: 90 }, TUBE = [446, 486];
const FL = { x: 668, y: 462, r: 124 };
const PERCH = [[588, 500, 0.3], [700, 474, -0.15], [757, 470, -1.2], [744, 524, -1.4], [652, 548, -1.5]];
const NY = [{ P: curve([[622, 452], [618, 432], [616, 414]]), s: 0.9, ph: 1 }, { P: curve([[648, 466], [666, 460], [686, 452]]), s: 1, ph: 5 }, { P: curve([[634, 520], [632, 500], [630, 484]]), s: 1, ph: 9 }];
const TW = [822, 340, 1182, 584], NET = [850, 430, 1000, 562];

/* 模擬 */
const R = rng(41), rods = [], sap = [], hop = [];
const chord = y => Math.sqrt(Math.max(0, PH.r * PH.r - (y - PH.y) ** 2)) - 4;
function rod(first) { const y = TUBE[0] + 6 + R() * (TUBE[1] - TUBE[0] - 12), h = chord(y); return { y, x: first ? PH.x - h + R() * 2 * h : PH.x - h - 8, v: 9 + R() * 8, a: (R() - 0.5) * 0.5, ph: R() * 40 }; }
for (let i = 0; i < 13; i++) rods.push(rod(1));
for (let i = 0; i < 22; i++) { const s = rod(1); s.v = 22 + R() * 14; sap.push(s); }
for (let i = 0; i < 3; i++) hop.push({ p: i * 2 % PERCH.length, q: i * 2 % PERCH.length, u: 1, sit: 1 + R() * 4 });
function step(dt, T) {
  for (const L2 of [rods, sap]) for (let i = 0; i < L2.length; i++) { const s = L2[i]; s.x += s.v * (0.7 + 0.3 * n1(T * 0.5 + s.ph)) * dt; if (s.x > PH.x + chord(s.y)) { L2[i] = rod(0); L2[i].v = s.v; } }
  for (const h of hop) {
    if (h.u < 1) { h.u = Math.min(1, h.u + dt / 0.7); if (h.u >= 1) { h.p = h.q; h.sit = 2 + R() * 6; } continue; }
    if ((h.sit -= dt) < 0) { const q = (R() * PERCH.length) | 0; if (q === h.p || hop.some(o => o !== h && (o.p === q || o.q === q))) h.sit = 0.3; else { h.q = q; h.u = 0; } }
  }
}

/* 靜態層 */
function grove(c) {
  /* 天空、遠山（Pala、Pauma Valley 一帶）、地面 */
  wash(c, pathOf([[12, 12], [720, 12], [720, 70], [12, 70]]), '#dfe3d6', null, 0.6);
  const hill = (pts, col, sd) => wash(c, pathOf(curve(pts, 10).concat([[720, 110], [12, 110]]), 0.6, sd), col, '#8f8a64', 0.8);
  hill([[12, 58], [120, 40], [230, 52], [330, 32], [460, 48], [560, 30], [720, 50]], '#c9c39a', 3);
  hill([[12, 80], [150, 66], [300, 74], [420, 62], [600, 72], [720, 66]], '#b7b98a', 4);
  wash(c, pathOf([[12, 88], [720, 84], [720, 306], [12, 306]], 0.6, 5), '#ddcf9f', '#a8925e', 0.9);
  wash(c, pathOf([[540, 90], [720, 86], [720, 306], [528, 306]], 0.5, 6), '#e6dcbc', null, 0.8);
  tag(c, 'Pauma Valley', 330, 46, 15, { italic: true }); tag(c, 'Pala', 560, 42, 15, { italic: true });
  /* 果園的樹列 */
  const r = rng(13), fr = new Path2D();
  ROWS.forEach(([y, s], j) => {
    ink(c, [[24, y + s * 0.25], [524, y + s * 0.25]], 0.7, j, 0.4, 'rgba(120,96,60,.35)');
    for (let x = 36 + (j % 2) * s; x < 520; x += s * 2.45) {
      if (j === 4 && Math.abs(x - STUMP[0]) < s * 1.4) continue;
      const tx = x + (r() - 0.5) * 3, ty = y;
      c.globalAlpha = 0.3; c.fillStyle = '#6a5a34'; bp(c); c.ellipse(tx + s * 0.35, ty + s * 0.15, s * 1.05, s * 0.38, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
      const P = ell(tx, ty - s * 0.6, s, s * 0.88, 0, 0.06, 0.08, j * 50 + x);
      wash(c, pathOf(P), r() < 0.5 ? '#5f8b48' : '#56823f', LEAFE, 0.95, 1.2);
      wash(c, E(tx - s * 0.3, ty - s * 0.9, s * 0.45, s * 0.35), '#86ad62', null, 0.6);
      ink(c, P, 0.9, x + j, 0.3, LEAFE);
      for (let k = 0; k < 3; k++) { const fx = tx + (r() - 0.5) * s * 1.3, fy = ty - s * 0.6 + (r() - 0.4) * s, fs = 0.8 + s * 0.09; fr.moveTo(fx + fs, fy); fr.arc(fx, fy, fs, 0, TAU); }
    }
  });
  c.fillStyle = '#e48a26'; c.fill(fr);
  /* 砍除病株的樹頭、枝葉堆、樣本袋 1/9 */
  const [sx, sy] = STUMP;
  wash(c, pathOf([[sx - 9, sy - 4], [sx - 9, sy + 4], [sx + 9, sy + 4], [sx + 9, sy - 4]]), '#8a6440', null, 1);
  wash(c, E(sx, sy - 4, 9, 3.6), '#efd9a6', '#8a6440', 1, 1.2);
  ink(c, ell(sx, sy - 4, 5, 2, 0, 0.1), 0.6, 2, 0.1, '#a07a48'); ink(c, [[sx - 9, sy - 4], [sx - 9, sy + 4], [sx + 9, sy + 4], [sx + 9, sy - 4]], 1, 3, 0.2);
  for (let i = 0; i < 4; i++) ink(c, [[sx - 40 + i * 4, sy + 10 - i], [sx - 14 + i * 3, sy + 4 - i * 2]], 1.4, i, 0.4, '#7a5a38');
  stipple(c, 40, q => [sx - 42 + q() * 30, sy - 2 + q() * 14, 2 + q() * 2], '#b9b04a', 3);
  const bag = pathOf([[sx + 20, sy - 30], [sx + 40, sy - 30], [sx + 42, sy + 4], [sx + 18, sy + 4]], 0.5, 7);
  wash(c, bag, '#f4ecd8', '#8a7a5a', 1, 1.2); ink(c, [[sx + 20, sy - 30], [sx + 40, sy - 30], [sx + 42, sy + 4], [sx + 18, sy + 4], [sx + 20, sy - 30]], 1.1, 8, 0.2);
  ink(c, [[sx + 22, sy - 25], [sx + 38, sy - 25]], 1, 9, 0.2, '#6b8a3a');
  label(c, '1/9', sx + 30, sy - 12, 15, { hand: true, col: RED });
  /* 民宅、後院柑橘、月橘綠籬 */
  [[580, 116], [650, 126], [604, 172], [682, 182]].forEach(([hx, hy], i) => {
    wash(c, pathOf([[hx - 16, hy], [hx - 16, hy + 16], [hx + 16, hy + 16], [hx + 16, hy]]), '#f1e6cf', '#9a876a', 1, 1);
    wash(c, pathOf([[hx - 20, hy + 1], [hx - 8, hy - 11], [hx + 20, hy - 11], [hx + 20, hy + 1]]), '#b0674a', '#6e3a26', 1, 1);
    ink(c, [[hx - 16, hy + 16], [hx + 16, hy + 16], [hx + 16, hy], [hx - 20, hy + 1], [hx - 8, hy - 11], [hx + 20, hy - 11], [hx + 20, hy + 1]], 0.9, i, 0.2);
    c.fillStyle = '#6f8aa0'; c.fillRect(hx - 9, hy + 5, 6, 5); c.fillRect(hx + 4, hy + 5, 6, 5);
  });
  [[622, 152, 9], [706, 148, 8], [560, 196, 9]].forEach(([tx, ty, s], i) => {
    const P = ell(tx, ty - s * 0.6, s, s * 0.9, 0, 0.06, 0.1, i); wash(c, pathOf(P), '#5f8b48', LEAFE, 0.95, 1); ink(c, P, 0.9, i + 7, 0.3, LEAFE);
    stipple(c, 4, q => [tx + (q() - 0.5) * s, ty - s * 0.6 + (q() - 0.5) * s, 2.4], '#e48a26', i + 20);
  });
  const hed = []; for (let x = 548; x <= 712; x += 6) hed.push([x, 226 - (x - 548) * 0.04 + n1(x * 0.2) * 2]);
  const hp = hed.map(q => [q[0], q[1] - 12 + n1(q[0] * 0.3 + 4) * 3]).concat(hed.slice().reverse().map(q => [q[0], q[1] + 6]));
  wash(c, pathOf(hp, 0.5, 4), '#3f6a34', '#22381c', 0.95, 1.4);
  stipple(c, 120, q => { const h = hed[(q() * hed.length) | 0]; return [h[0] + (q() - 0.5) * 5, h[1] - 10 + q() * 14, 1 + q() * 1.6]; }, 'rgba(120,170,90,.7)', 5);
  stipple(c, 46, q => { const h = hed[(q() * hed.length) | 0]; return [h[0] + (q() - 0.5) * 5, h[1] - 9 + q() * 8, 2.6]; }, '#fbfaf2', 6);
  ink(c, hp.slice(0, hed.length), 1, 9, 0.4, '#22381c');
  tag(c, 'Murraya paniculata', 630, 252, 15, { italic: true });
  /* 250 m 調查圈與半徑 */
  ink(c, ell(SURV[0], SURV[1], SURV[2], SURV[3], 0, 0.04, 0.01, 2), 1.8, 5, 0.4, RED);
  ink(c, [[sx, sy], [sx - 143, sy + 32]], 1.2, 6, 0.3, RED);
  tag(c, '250 m', 312, 224, 17, { hand: true, col: '#8a2b1d' });
  tag(c, 'Valley Center, San Diego Co.', 150, 290, 15, { italic: true });
  tag(c, '+9 sq mi', 96, 82, 19, { hand: true, col: '#8a2b1d' });
  letter(c, 'A', 32, 32);
  ink(c, [[12, 12], [722, 12], [722, 308], [12, 308], [12, 12]], 1.6, 3, 0.5);
}
function adultPanel(c) {
  /* 枝條與葉（葉背朝下） */
  ink(c, curve([[742, 22], [756, 50], [774, 70]]), 4.5, 3, 0.5, '#6b6a3a');
  const lp = [], N = 30; for (let i = 0; i <= N; i++) { const u = i / N, x = lerp(772, 1178, u), y = lerp(72, 44, u), hw = 26 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.05)), 0.8); lp.push([x, y - hw * 0.8, y + hw * 0.6]); }
  const top = lp.map(q => [q[0], q[1]]), bot = lp.map(q => [q[0], q[2]]);
  const lf = pathOf(top.concat(bot.slice().reverse()), 0.4, 2);
  wash(c, lf, '#7e9d58', LEAFE, 0.95, 1.6);
  wash(c, pathOf(top.concat(lp.map(q => [q[0], lerp(q[1], q[2], 0.45)]).reverse())), '#3f6a30', null, 0.8);
  ink(c, lp.map(q => [q[0], lerp(q[1], q[2], 0.45)]), 1.4, 4, 0.2, 'rgba(220,226,170,.9)');
  bp(c); for (let i = 3; i < N - 2; i += 3) { const q = lp[i], m = lerp(q[1], q[2], 0.45); c.moveTo(q[0], m); c.quadraticCurveTo(q[0] + 10, m + 6, q[0] + 18, q[2] - 2); } st(c, 'rgba(220,226,170,.7)', 1);
  ink(c, top, 1.3, 5, 0.3, LEAFE); ink(c, bot, 1.3, 6, 0.3, LEAFE);
  /* 腳：從胸部伸向葉背 */
  [[34, -12, 868], [50, -14, 914], [66, -12, 962]].forEach(([lx, ly, fx], i) => {
    const b = tf(lx, ly), k = tf(lx + 6, ly - 26), fy = lerp(72, 44, (fx - 772) / 406) + 14;
    ink(c, [b, k, [fx, fy]], 3.2 - i * 0.2, 20 + i, 0.3, '#9a7a4e'); ink(c, [[fx, fy], [fx - 5, fy - 2]], 1.6, 30 + i, 0.1, '#5a3e24');
  });
  /* 口器刺入葉背 */
  ink(c, [tf(6, -12), [BIG.x - 6, BIG.y - 22]], 1.4, 7, 0.1, '#5a3e24');
  c.save(); c.translate(BIG.x, BIG.y); c.rotate(BIG.a); c.scale(0.96, 0.96);
  const ab = pathOf(curve([[66, -8], [100, -26], [160, -30], [214, -16], [226, -4], [180, 6], [100, 8], [66, 4]], 5));
  wash(c, ab, '#a48660', '#5a3e24', 0.95);
  c.save(); c.clip(ab); stipple(c, 90, q => [70 + q() * 160, -30 + q() * 36, 2 + q() * 4], 'rgba(110,70,40,.45)', 8);
  bp(c); for (let i = 0; i < 7; i++) { const x = 92 + i * 18; c.moveTo(x, -30); c.lineTo(x + 4, 8); } st(c, 'rgba(80,50,30,.5)', 1); c.restore();
  const th = pathOf(curve([[22, -10], [40, -20], [66, -18], [82, -4], [72, 14], [40, 18], [22, 12], [22, -10]], 4));
  wash(c, th, '#8a6440', '#3e2a1a', 0.95); stipple(c, 40, q => [26 + q() * 52, -16 + q() * 30, 2 + q() * 3], 'rgba(60,36,20,.5)', 9);
  /* 前翅：外半部較寬、斑駁、外緣一圈褐帶（翅端有小缺口） */
  const WP = curve([[58, 2], [100, 18], [170, 30], [222, 24], [246, 6], [238, -10], [200, -16], [130, -12], [70, -4], [58, 2]], 4);
  const wp = pathOf(WP); wash(c, wp, 'rgba(236,224,196,.88)', '#6b4526', 1, 1.4);
  c.save(); c.clip(wp); stipple(c, 70, q => [80 + q() * 160, -14 + q() * 44, 2 + q() * 5], 'rgba(120,80,45,.45)', 11); c.restore();
  const band = WP.slice(WP.findIndex(q => q[0] > 150)), cut = band.findIndex(q => q[1] < 4 && q[0] > 240);
  ink(c, band.slice(0, Math.max(2, cut)), 6, 12, 0.5, '#5a3418'); ink(c, band.slice(Math.max(2, cut) + 3), 6, 13, 0.5, '#5a3418');
  bp(c); for (const v of [6, 14]) { c.moveTo(66, 2); c.quadraticCurveTo(140, v + 8, 230, v * 0.6 + 2); } st(c, 'rgba(107,69,38,.6)', 1);
  ink(c, WP, 1.2, 14, 0.3, '#4a2e18');
  /* 頭：淡褐色、複眼 */
  const hd = E(14, 0, 14, 13); wash(c, hd, '#c9a46a', '#6b4a2a', 1);
  wash(c, E(15, 4, 7, 6.5), '#7a2e1e', '#3a140c', 1);
  c.fillStyle = 'rgba(255,230,200,.6)'; bp(c); c.arc(13, 2, 1.8, 0, TAU); c.fill();
  ink(c, ell(14, 0, 14, 13, 0, 0.05), 1.2, 15, 0.2);
  /* 白色蠟粉 */
  stipple(c, 160, q => { const x = 20 + q() * 210, y = -28 + q() * 52; return [x, y, 0.8 + q() * 1.4]; }, 'rgba(255,255,250,.55)', 16);
  c.restore();
  /* 30° 角、比例尺、學名 */
  const a0 = -0.06; bp(c); c.arc(BIG.x, BIG.y, 150, a0, BIG.a, false); c.setLineDash([4, 5]); st(c, 'rgba(58,42,32,.7)', 1.2); c.setLineDash([]);
  bp(c); c.moveTo(BIG.x, BIG.y); c.lineTo(BIG.x + 160 * Math.cos(a0), BIG.y + 160 * Math.sin(a0)); c.setLineDash([2, 4]); c.stroke(); c.setLineDash([]);
  bp(c); c.moveTo(BIG.x, BIG.y); c.lineTo(BIG.x + 175 * Math.cos(BIG.a), BIG.y + 175 * Math.sin(BIG.a)); c.setLineDash([2, 4]); c.stroke(); c.setLineDash([]);
  tag(c, '30°', BIG.x + 172 * Math.cos(0.2), BIG.y + 172 * Math.sin(0.2), 18, { hand: true });
  const e0 = tf(0, 0), e1 = tf(246, 0);
  ink(c, [[e0[0], 268], [e1[0], 268]], 1.4, 3, 0.2); ink(c, [[e0[0], 262], [e0[0], 274]], 1.2, 4, 0.1); ink(c, [[e1[0], 262], [e1[0], 274]], 1.2, 5, 0.1);
  label(c, '3–4 mm', (e0[0] + e1[0]) / 2, 284, 18, { hand: true });
  label(c, 'Diaphorina citri', 806, 290, 22, { italic: true });
  letter(c, 'B', 762, 112);
}
function branch(c) {
  ink(c, curve([[14, 392], [70, 412], [140, 432], [210, 452], [300, 470]], 6), 5, 2, 0.6, '#6b6a3a');
  leaf(c, 60, 410, -1.0, 92, 34, 31, LEAF, 0.1, 9);
  leaf(c, 96, 420, 2.3, 82, 30, 32, '#5a8640', -0.1, 3);
  leaf(c, 132, 432, -1.6, 86, 32, 33, '#6c8f44', 0.1, 12);
  leaf(c, 250, 462, 0.9, 88, 34, 34, '#76944a', 0.15, 11);
  leaf(c, 286, 468, -1.25, 74, 28, 35, LEAF, -0.1, 6);
  leaf(c, 60, 412, 1.2, 80, 30, 36, '#5a8640', 0.1, 0);
  /* 小而歪的果：蒂頭那端轉色，另一端還是綠的 */
  ink(c, [[150, 438], [152, 462], [156, 478]], 2, 3, 0.3, '#6b6a3a');
  const fp = pathOf(curve([[156, 478], [182, 490], [192, 518], [180, 546], [154, 556], [140, 544], [136, 514], [142, 490], [156, 478]], 4));
  wash(c, fp, '#e6a038', '#9a5a18', 1);
  c.save(); c.clip(fp); for (let i = 0; i < 4; i++) wash(c, E(160, 556 - i * 8, 34, 18 + i * 4, -0.25), '#93a84a', null, 0.4); stipple(c, 90, q => [126 + q() * 60, 478 + q() * 84, 1 + q() * 1.2], 'rgba(120,70,20,.35)', 4); c.restore();
  ink(c, curve([[156, 478], [182, 490], [192, 518], [180, 546], [154, 556], [140, 544], [136, 514], [142, 490], [156, 478]], 4), 1.4, 5, 0.3);
  wash(c, E(156, 478, 5, 3), '#6b8a3a', null, 1);
  letter(c, 'C', 30, 340);
  /* 引線到韌皮部圓窗 */
  ink(c, [[258, 404], [300, 420], [PH.x - PH.r + 2, 456]], 1, 4, 0.3, 'rgba(58,42,32,.6)');
}
function phloem(c) {
  const { x, y, r } = PH, cp = E(x, y, r, r);
  wash(c, cp, '#eef0dc', null, 1);
  c.save(); c.clip(cp);
  wash(c, pathOf([[x - r, 398], [x + r, 398], [x + r, 434], [x - r, 434]]), '#d6d2a6', null, 0.8);
  bp(c); for (let k = -r; k < r; k += 6) { c.moveTo(x + k, 404); c.lineTo(x + k + 5, 428); } st(c, 'rgba(120,110,60,.6)', 1.4);
  wash(c, pathOf([[x - r, 436], [x + r, 436], [x + r, 444], [x - r, 444]]), '#c7d9a2', null, 0.8);
  wash(c, pathOf([[x - r, TUBE[0]], [x + r, TUBE[0]], [x + r, TUBE[1]], [x - r, TUBE[1]]]), '#dbe9bd', null, 0.9);
  bp(c); for (const yy of [436, TUBE[0], TUBE[1]]) { c.moveTo(x - r, yy); c.lineTo(x + r, yy); }
  for (let k = -75; k <= 75; k += 50) for (let j = 0; j < 5; j++) { const yy = TUBE[0] + 3 + j * 8; c.moveTo(x + k, yy); c.lineTo(x + k + 1, yy + 4); }
  st(c, 'rgba(70,100,50,.85)', 1.4);
  wash(c, pathOf([[x - r, 490], [x + r, 490], [x + r, y + r], [x - r, y + r]]), '#e3dcb8', null, 0.7);
  stipple(c, 60, q => [x - r + q() * 2 * r, 494 + q() * 70, 3 + q() * 4], 'rgba(160,150,100,.35)', 3);
  c.restore();
  ink(c, ell(x, y, r, r, 0, 0.05, 0.005, 3), 2, 6, 0.3);
  tag(c, 'phloem', x + 50, 500, 14, { italic: true });
  tag(c, 'Candidatus Liberibacter asiaticus', x + 6, 366, 15, { italic: true });
  letter(c, 'D', x - r + 6, 390);
}
function flushPanel(c) {
  const { x, y, r } = FL, cp = E(x, y, r, r);
  wash(c, cp, '#f4f0dc', null, 1);
  c.save(); c.clip(cp);
  ink(c, curve([[644, 600], [636, 540], [624, 470], [616, 400], [612, 372]], 6), 5, 2, 0.4, '#7aa04a');
  ink(c, curve([[770, 600], [760, 540], [752, 470], [748, 440]], 6), 4.4, 3, 0.4, '#7aa04a');
  leaf(c, 640, 560, 3.1, 96, 38, 41, LEAF, -0.15);
  leaf(c, 626, 476, -0.2, 76, 30, 42, '#8fba52', 0.1);
  leaf(c, 620, 430, 3.6, 56, 24, 43, '#a3c95e', -0.1);
  leaf(c, 758, 520, 2.9, 56, 24, 44, '#8fba52', 0.1);
  leaf(c, 752, 470, -0.3, 40, 18, 45, '#a8cc62', -0.1);
  /* 嫩梢頂端展開中的小葉與卵（直立的杏仁形，淡→黃→橘） */
  const tipL = [[-2.2, 26], [-1.3, 30], [-0.5, 24], [-1.75, 20], [-0.9, 18]];
  tipL.forEach(([a, ln], i) => leaf(c, 613, 380 + i * 3, a, ln, 10, 50 + i, '#c3dc78', 0.25 * (i % 2 ? 1 : -1)));
  leaf(c, 750, 444, -1.2, 22, 9, 60, '#c3dc78', 0.2); leaf(c, 748, 446, -2.0, 20, 9, 61, '#c3dc78', -0.2);
  const ER = rng(5), cols = ['#f5f0c8', '#f2dc6a', '#f0b83c', '#e88a2a'];
  for (let i = 0; i < 16; i++) { const ex = 598 + ER() * 32, ey = 358 + ER() * 34, ea = -Math.PI / 2 + (ER() - 0.5) * 0.6; c.save(); c.translate(ex, ey); c.rotate(ea); wash(c, pathOf(curve([[0, 0], [3, -2.4], [8, -1.2], [10, 0], [8, 1.2], [3, 2.4], [0, 0]], 2)), cols[i % 4], '#9a6a20', 1, 1); c.restore(); }
  for (let i = 0; i < 6; i++) { const ex = 742 + ER() * 14, ey = 428 + ER() * 18; c.save(); c.translate(ex, ey); c.rotate(-Math.PI / 2); wash(c, E(4, 0, 4.5, 2), cols[i % 4], '#9a6a20', 1, 1); c.restore(); }
  /* 停在葉上的若蟲（不動的幾隻） */
  nymph(c, 588, 548, 2.9, 0.95); nymph(c, 760, 500, -1.5, 0.85); nymph(c, 592, 420, 3.6, 0.85);
  c.restore();
  ink(c, ell(x, y, r, r, 0, 0.05, 0.005, 4), 2, 7, 0.3);
  tag(c, 'Tamarixia radiata', 744, 334, 15, { italic: true });
  letter(c, 'E', 556, 356);
}
function taiwan(c) {
  const [x0, y0, x1, y1] = TW;
  wash(c, pathOf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0.6, 2), '#efe7d0', null, 0.9);
  wash(c, pathOf([[x0, 560], [x1, 556], [x1, y1], [x0, y1]], 0.6, 3), '#cdb48a', '#8a6a44', 0.8);
  /* 臺灣小地圖 */
  wash(c, pathOf([[1124, 346], [1178, 346], [1178, 422], [1124, 422]], 0.6, 4), '#bcd3d6', null, 0.8);
  const isl = curve([[1158, 350], [1168, 356], [1166, 372], [1158, 392], [1148, 412], [1140, 398], [1142, 378], [1150, 360], [1158, 350]], 4);
  wash(c, pathOf(isl), '#9fbf7a', '#4f7a3c', 0.9); ink(c, isl, 1, 3, 0.2);
  label(c, 'Taiwan', 1084, 372, 20);
  /* 防蟲網室 */
  const [nx0, ny0, nx1, ny1] = NET, roof = ny0 - 26;
  const net = pathOf([[nx0, ny1], [nx0, ny0], [(nx0 + nx1) / 2, roof], [nx1, ny0], [nx1, ny1]]);
  wash(c, net, 'rgba(225,232,228,.55)', '#7a8a86', 1, 1.2);
  c.save(); c.clip(net); bp(c); for (let k = nx0 - 140; k < nx1; k += 5) { c.moveTo(k, ny1); c.lineTo(k + 140, roof); c.moveTo(k + 140, ny1); c.lineTo(k, roof); } st(c, 'rgba(90,110,105,.28)', 0.6); c.restore();
  ink(c, [[nx0, ny1], [nx0, ny0], [(nx0 + nx1) / 2, roof], [nx1, ny0], [nx1, ny1]], 2, 4, 0.3, '#4a5a56'); ink(c, [[nx0, ny0], [nx1, ny0]], 1.2, 5, 0.3, '#4a5a56');
  /* 盆子 */
  const pot = pathOf([[908, 538], [952, 538], [946, 562], [914, 562]]); wash(c, pot, '#b8653e', '#6e3a20', 1); ink(c, [[908, 538], [952, 538], [946, 562], [914, 562], [908, 538]], 1.2, 6, 0.2);
  /* 文旦（園外） */
  ink(c, curve([[1090, 560], [1088, 528], [1092, 500]], 6), 7, 7, 0.5, '#6b4a2e');
  ink(c, [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], 1.4, 6, 0.4);
  letter(c, 'F', 840, 358);
}
function drawStatic(c) {
  paper(c, 9);
  grove(c); adultPanel(c); branch(c); phloem(c); flushPanel(c); taiwan(c);
}

/* 動態層 */
function drawDynamic(c, T) {
  /* 檢疫區虛線流動、調查圈淡淡脈動 */
  const pu = 0.55 + 0.3 * n1(T * 0.35 + 3);
  flow(c, QB, T, 14, `rgba(164,73,47,${pu.toFixed(2)})`, 2.4, [10, 8]);
  c.globalAlpha = 0.05 + 0.07 * (0.5 + 0.5 * n1(T * 0.3)); c.fillStyle = RED; bp(c); c.ellipse(SURV[0], SURV[1], SURV[2] - 2, SURV[3] - 2, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  /* 成蟲觸角（黑色末端）微微動 */
  for (const k of [0, 1]) {
    const w = n1(T * 0.6 + k * 7) * 6, P = [tf(2, 8 + k * 3), tf(-14, 26 + k * 4 + w * 0.5), tf(-22 + w, 50 + k * 8 + w)], Q = [P[2], tf(-25 + w * 1.2, 62 + k * 8 + w * 1.2)];
    ink(c, P, 2 - k * 0.3, 40 + k, 0.2, '#9a7a4e'); ink(c, Q, 2.4, 42 + k, 0.1, '#111');
  }
  /* 斑駁在一片葉上慢慢擴大（累積，有上限） */
  const lp = pathOf(CL.P, 0.4, 7);
  wash(c, lp, '#5d8a42', LEAFE, 1, 1.4);
  c.save(); c.clip(lp); c.fillStyle = MOT; c.globalAlpha = 0.8; bp(c);
  for (const b of BLOT) { const g = clamp((T - b.t0) / 40, 0, 1); if (g <= 0) continue; const s = b.s * (0.25 + 0.75 * g) + n1(T * 0.2 + b.a) * 0.4; c.moveTo(b.x + s * 1.4, b.y); c.ellipse(b.x, b.y, s * 1.4, s, b.a, 0, TAU); }
  c.fill(); c.globalAlpha = 1; c.restore();
  ink(c, CL.M, 1, 9, 0.2, 'rgba(230,226,160,.85)'); ink(c, CL.P, 1.2, 10, 0.3, LEAFE);
  /* 篩管：汁液與韌皮部桿菌一起流 */
  bp(c); for (const s of sap) { c.moveTo(s.x + 1.4, s.y); c.arc(s.x, s.y, 1.4, 0, TAU); } c.fillStyle = 'rgba(120,160,80,.6)'; c.fill();
  bp(c); for (const s of rods) { const a = s.a + 0.2 * n1(T * 0.4 + s.ph), dx = Math.cos(a) * 5, dy = Math.sin(a) * 5; c.moveTo(s.x - dx, s.y - dy); c.lineTo(s.x + dx, s.y + dy); }
  c.lineCap = 'round'; st(c, '#6a3b6e', 3.4); c.lineCap = 'butt';
  /* 若蟲慢慢爬 */
  for (const q of NY) { const u = 0.5 + 0.5 * n1(T * 0.05 + q.ph), d = n1((T + 0.3) * 0.05 + q.ph) - n1(T * 0.05 + q.ph), p = at(q.P, u); nymph(c, p[0], p[1], p[2] + (d < 0 ? Math.PI : 0), q.s); }
  /* 成蟲在嫩梢間跳 */
  for (const h of hop) {
    const A = PERCH[h.p]; let x = A[0], y = A[1], a = A[2], air = 0;
    if (h.u < 1) { const B = PERCH[h.q], u = h.u, e = u * u * (3 - 2 * u); x = lerp(A[0], B[0], e); y = lerp(A[1], B[1], e) - Math.sin(Math.PI * u) * 26; a = Math.atan2(B[1] - A[1], B[0] - A[0]) * 0.4; air = 1; }
    psy(c, x, y, 0.8, a + (air ? 0 : 0.08 * n1(T + h.p)), h.p, air);
  }
  /* 寄生蜂在若蟲上方盤旋 */
  const wx = 724 + n1(T * 0.4 + 11) * 22, wy = 392 + n1(T * 0.33 + 23) * 14, fl = Math.sin(T * 50) * 0.5 + 0.5;
  c.save(); c.translate(wx, wy); c.rotate(0.25 * n1(T * 0.5));
  c.globalAlpha = 0.45; c.fillStyle = '#e8eef2'; bp(c); c.ellipse(-2, -6 - fl * 2, 10, 4, -0.5, 0, TAU); c.ellipse(-2, 6 + fl * 2, 10, 4, 0.5, 0, TAU); c.fill(); c.globalAlpha = 1;
  st(c, 'rgba(70,80,90,.6)', 0.7);
  c.fillStyle = '#2a2622'; bp(c); c.ellipse(4, 0, 4, 3.2, 0, 0, TAU); c.ellipse(-2, 0, 3.6, 3.4, 0, 0, TAU); c.ellipse(-10, 0, 5.4, 3.6, 0, 0, TAU); c.fill();
  bp(c); c.moveTo(7, -1); c.lineTo(12, -6); c.moveTo(7, 1); c.lineTo(12, 5); st(c, '#2a2622', 0.9);
  c.restore();
  /* 臺灣：網室裡的幼苗、園外的文旦、進不去的木蝨 */
  const sw = 0.05 * n1(T * 0.4 + 2);
  c.save(); c.translate(930, 538); c.rotate(sw);
  ink(c, [[0, 0], [1, -30], [0, -62]], 2.6, 3, 0.3, '#5a7a3a');
  [[-30, -2.4, 26], [-44, -0.6, 24], [-54, -2.0, 20], [-58, -1.0, 18], [-18, -0.4, 22]].forEach(([yy, a, ln], i) => leaf(c, 0, yy, a, ln, 11, 70 + i, '#7fb04e'));
  c.restore();
  const tw = 0.03 * n1(T * 0.3 + 8);
  c.save(); c.translate(1092, 500); c.rotate(tw);
  const cr = ell(0, -36, 54, 42, 0, 0.06, 0.08, 4); wash(c, pathOf(cr), '#5f8b48', LEAFE, 0.95, 1.4);
  wash(c, E(-18, -56, 26, 18), '#86ad62', null, 0.6); ink(c, cr, 1.2, 5, 0.3, LEAFE);
  bp(c); for (const [fx, fy] of [[-26, -18], [18, -10], [30, -44], [-6, -2]]) { c.moveTo(fx + 9, fy); c.ellipse(fx, fy, 9, 11, 0.2, 0, TAU); } c.fillStyle = '#e3e08a'; c.fill(); st(c, '#8a8a3a', 1);
  c.restore();
  const px = NET[2] + 14 + Math.abs(n1(T * 0.5 + 3)) * 16, py = 486 + n1(T * 0.37 + 9) * 26;
  psy(c, px, py, 0.7, Math.PI + 0.2 * n1(T * 0.8), 1, 1);
}
return { warm: 8, step, drawStatic, drawDynamic };
});
