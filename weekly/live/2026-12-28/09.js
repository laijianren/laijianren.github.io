/* 日本鮮草莓邊境驗出賜派滅、福賽絕（臺灣草莓不得檢出），1200x600。左：草莓與葉背圓窗（二點葉蟎、捕植蟎、草蛉幼蟲）、根瘤線蟲、
   健康種苗與 50 °C 蒸氣消毒；右：Japan→Taiwan 路線、逐批查驗輸送帶（錶針、0.01 ppm 紅線、蓋章、活門、退運／銷毀箱）、4/112 計數卡。
   會動：葉蟎爬行與孵化、天敵追捕、藥霧、線蟲、蒸氣、路線虛線、輸送帶、錶針、蓋章。不循環。 */
LIVE.scene("taiwan-japan-strawberry-pesticide-border-rejection", L => {
const { rng, n1, clamp, ink, ell, pathOf, curve, wash, stipple, paper, label, arrow, flow, at, TAU, INK } = L;
const CX = 520, CY = 178, CR = 122, RED = '#c4302a', REDE = '#7a1a14', GR = '#5f8f45', GRE = '#2f5228', BY = 372;

/* ---------- 共用畫法 ---------- */
function leaflet(x, y, a, len, wid, sd) {  /* 倒卵形、粗鋸齒的小葉，基部在 (x,y) */
  const r = rng(sd), A = [], B = [], n = 18, ca = Math.cos(a), sa = Math.sin(a);
  for (let i = 0; i <= n; i++) {
    const t = i/n, w = wid*Math.pow(Math.sin(Math.PI*Math.pow(t, 1.25)), 0.7), tt = t > 0.25 && t < 0.98;
    A.push([t*len, -(w + (tt && i % 2 ? 2.4 + r() : 0))]); B.push([t*len, w + (tt && i % 2 === 0 ? 2.4 + r() : 0)]);
  }
  return A.concat(B.reverse()).map(q => [x + q[0]*ca - q[1]*sa, y + q[0]*sa + q[1]*ca]);
}
function trifo(c, x, y, a, s, sd, under, speck) {  /* 三出複葉 */
  for (const j of [-1,0,1]) {
    const la = a + j*1.0, len = (j ? 54 : 64)*s, wid = (j ? 20 : 22)*s, P = leaflet(x + Math.cos(la)*5*s, y + Math.sin(la)*5*s, la, len, wid, sd + j), p = pathOf(P, 0.3, sd + j);
    wash(c, p, under ? '#b3c595' : GR, under ? '#6f8c58' : GRE, 0.95,1.4);
    const ca = Math.cos(la), sa = Math.sin(la), T2 = (u, v) => [x + (u + 5*s)*ca - v*sa, y + (u + 5*s)*sa + v*ca];
    c.save(); c.clip(p);
    if (!under) { c.fillStyle = 'rgba(30,60,20,.16)'; c.beginPath(); const q = T2(len*0.55, wid*0.45); c.ellipse(q[0], q[1], len*0.45, wid*0.5, la, 0, TAU); c.fill(); }
    if (speck) { const q = T2(len*0.55,0); stipple(c, speck*s, r => [q[0] + (r() - 0.5)*len, q[1] + (r() - 0.5)*len, 0.8 + r()*1.4], under ? 'rgba(250,245,200,.9)' : 'rgba(236,226,140,.9)', sd + 9); }
    c.beginPath(); const m0 = T2(0,0), m1 = T2(len*0.93,0); c.moveTo(m0[0], m0[1]); c.lineTo(m1[0], m1[1]);
    for (let k = 1; k < 7; k++) { const u = len*(0.08 + k*0.12), w = wid*0.95; for (const sg of [-1,1]) { const q0 = T2(u, 0), q1 = T2(u + len*0.13, sg*w); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); } }
    c.strokeStyle = under ? 'rgba(244,248,228,.95)' : 'rgba(30,60,25,.55)'; c.lineWidth = under ? 1.6 : 0.8; c.stroke();
    if (under) { c.strokeStyle = 'rgba(80,110,60,.5)'; c.lineWidth = 0.5; c.stroke(); }
    c.restore();
    ink(c, P, 0.9, sd + j*7,0.3, '#2c4426');
  }
}
function berry(c, x, y, s, rot, sd, col = RED) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const P = curve([[0,-13],[12,-12],[15,-2],[11,10],[4,20],[0,23],[-4,20],[-11,10],[-15,-2],[-12,-12],[0,-13]],3), p = pathOf(P);
  wash(c, p, col, REDE, 0.97,1.6);
  c.save(); c.clip(p); c.fillStyle = 'rgba(80,10,10,.25)'; c.beginPath(); c.ellipse(9,5,9,18,-0.2,0, TAU); c.fill(); c.restore();
  c.fillStyle = 'rgba(255,245,235,.6)'; c.beginPath(); c.ellipse(-6,-4,3,5,0.4,0, TAU); c.fill();
  c.beginPath(); for (let j = 0; j < 6; j++) for (let i = -3; i <= 3; i++) { const px = i*4.4 + (j % 2)*2.2, py = -7 + j*5.2; if (Math.abs(px) < 12.5 - Math.max(0, py)*0.5) { c.moveTo(px + 1.2, py); c.ellipse(px, py, 1.2,0.8,0.5,0, TAU); } }
  c.fillStyle = '#f0d36a'; c.fill();
  ink(c, P, 1.1, sd, 0.2);
  const r = rng(sd); c.beginPath();
  for (let k = 0; k < 8; k++) { const a = Math.PI*(0.95 + k*0.16) + (r() - 0.5)*0.15, l = 11 + r()*4; c.moveTo(-2.5,-13); c.quadraticCurveTo(Math.cos(a - 0.2)*l*0.6,-13 + Math.sin(a - 0.2)*l*0.4, Math.cos(a)*l, -13 + Math.sin(a)*l*0.55 + 3); c.quadraticCurveTo(Math.cos(a + 0.25)*l*0.5,-13 + Math.sin(a + 0.25)*l*0.35,2.5,-13); }
  c.fillStyle = '#6a9a4a'; c.fill(); c.strokeStyle = GRE; c.lineWidth = 0.8; c.stroke();
  c.restore();
}
function lacewing(c, x, y, a, s) {  /* 草蛉成蟲（背面）：綠色細長身體、金色眼、網狀透明翅、長觸角 */
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
  c.beginPath(); for (const k of [-1,1]) { c.moveTo(4,2*k); c.lineTo(9,9*k); c.lineTo(13,13*k); c.moveTo(0,2*k); c.lineTo(-2,10*k); c.lineTo(-6,15*k); c.moveTo(-3,2*k); c.lineTo(-10,9*k); c.lineTo(-17,12*k); }
  c.strokeStyle = '#7aa850'; c.lineWidth = 1; c.stroke();
  for (const k of [1,-1]) for (const h of [0,1]) {
    const P = ell(-20 - h*2, k*(5 + h*2), 27,7.5 - h, k*(0.09 + h*0.05), 0), p = pathOf(P);
    wash(c, p, 'rgba(214,238,204,.5)', '#5f9a4f', 0.9,1);
    if (!h) { c.beginPath(); for (const v of [-3,0,3]) { c.moveTo(4, k*4 + v*0.3); c.quadraticCurveTo(-20, k*(5 + v), -44, k*(6 + v*0.6)); } for (let u = -40; u < 2; u += 4) { c.moveTo(u, k*1.5); c.lineTo(u - 1, k*10); } c.strokeStyle = 'rgba(70,130,60,.6)'; c.lineWidth = 0.5; c.stroke(); }
  }
  wash(c, pathOf(ell(-12,0,17,3,0,0)), '#86c450', '#3f7a2a', 1,1);
  wash(c, pathOf(ell(5,0,6.5,4,0,0)), '#94cf5c', '#3f7a2a', 1,1);
  c.fillStyle = '#efe27a'; c.fillRect(0,-0.6,10,1.2);
  wash(c, pathOf(ell(13,0,3.6,3.6,0,0)), '#9ad460', '#3f7a2a', 1,1);
  c.fillStyle = '#d8a62a'; c.beginPath(); c.arc(14,-3.8,2.3,0, TAU); c.arc(14,3.8,2.3,0, TAU); c.fill();
  c.beginPath(); for (const k of [-1,1]) { c.moveTo(16, k*1.5); c.quadraticCurveTo(32, k*4,50, k*16); } c.strokeStyle = '#5f8a3a'; c.lineWidth = 0.8; c.stroke();
  c.restore();
}
/* 二點葉蟎（背面）：淡黃綠卵圓、背上兩側各一塊暗斑、紅眼點、8 隻腳；朝 +x */
function spm(c, m, T) {
  c.save(); c.translate(m.x, m.y); c.rotate(m.a); const s = m.s*m.g; c.scale(s, s);
  const mv = m.st ? 0 : 1; c.beginPath();
  [[6,0.55,12],[3,1.15,10],[-1,1.95,10],[-4,2.5,11]].forEach(([bx, ba, l], i) => { for (const k of [-1,1]) {
    const sw = mv*0.28*Math.sin(T*10 + m.ph + i*1.7 + k*1.6), a = (ba + sw)*k, kx = bx + Math.cos(a)*l*0.55, ky = 4*k + Math.sin(a)*l*0.55;
    c.moveTo(bx, 3.5*k); c.lineTo(kx, ky); c.lineTo(kx + Math.cos(a + (i < 2 ? -0.5 : 0.5)*k)*l*0.55, ky + Math.sin(a + (i < 2 ? -0.5 : 0.5)*k)*l*0.55); } });
  c.strokeStyle = '#857a44'; c.lineWidth = 0.9; c.stroke();
  c.fillStyle = '#c9c27a'; c.beginPath(); c.ellipse(10.5,0,2.6,2,0,0, TAU); c.fill();
  c.fillStyle = m.st ? '#bfb878' : '#dde293'; c.strokeStyle = '#6f6c34'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(-0.5,0,9.5,6.6,0,0, TAU); c.fill(); c.stroke();
  c.fillStyle = '#3b3520'; c.beginPath(); c.ellipse(-1.5,-4.2,3.8,1.9,0.15,0, TAU); c.ellipse(-1.5,4.2,3.8,1.9,-0.15,0, TAU); c.fill();
  c.fillStyle = '#c0392b'; c.beginPath(); c.arc(6,-4.6,0.9,0, TAU); c.arc(6,4.6,0.9,0, TAU); c.fill();
  c.restore();
}
function pred(c, p, T) {  /* 捕植蟎：水滴形、橘褐色有光澤、腳長，前腳往前伸 */
  c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.beginPath();
  [[5,0.35,17],[3,1.1,13],[-1,1.9,13],[-4,2.5,14]].forEach(([bx, ba, l], i) => { for (const k of [-1,1]) {
    const a = (ba + 0.3*Math.sin(T*14 + p.ph + i*1.9 + k*1.6)*(p.feed > 0 ? 0.1 : 1))*k, kx = bx + Math.cos(a)*l*0.5, ky = 3*k + Math.sin(a)*l*0.5;
    c.moveTo(bx, 2.5*k); c.lineTo(kx, ky); c.lineTo(kx + Math.cos(a - 0.3*k)*l*0.55, ky + Math.sin(a - 0.3*k)*l*0.55); } });
  c.strokeStyle = '#9a5a2a'; c.lineWidth = 0.9; c.stroke();
  c.beginPath(); c.moveTo(10,0); c.bezierCurveTo(8,-6,-6,-8,-9,-2); c.quadraticCurveTo(-10,0,-9,2); c.bezierCurveTo(-6,8,8,6,10,0);
  c.fillStyle = '#e08a3a'; c.fill(); c.strokeStyle = '#7a3e14'; c.lineWidth = 0.9; c.stroke();
  c.fillStyle = 'rgba(255,240,215,.75)'; c.beginPath(); c.ellipse(2,-2.5,3.5,1.3,-0.2,0, TAU); c.fill();
  c.restore();
}
function larva(c, p, T) {  /* 草蛉幼蟲：紡錘形分節、鐮刀狀大顎，背上背著碎屑 */
  c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1.45,1.45);
  const bend = n1(T*0.7 + p.ph)*0.05; c.beginPath();
  for (let i = 9; i > 0; i--) { const x = -i*3.6, y = Math.sin(i*bend*4)*i*0.6, w = 2 + 4.6*Math.sin(Math.PI*(i + 1.5)/12); c.moveTo(x + 4.4, y); c.ellipse(x, y, 4.4, w, 0,0, TAU); }
  c.fillStyle = '#dccb98'; c.fill(); c.strokeStyle = '#7a6236'; c.lineWidth = 0.8; c.stroke();
  const r = rng(5); c.fillStyle = '#8a7656'; c.beginPath(); for (let i = 0; i < 14; i++) { const x = -8 - r()*22, y = (r() - 0.5)*7; c.moveTo(x, y); c.lineTo(x + 4 + r()*3, y - 2.5); c.lineTo(x + 2, y + 3); } c.fill(); c.strokeStyle = '#5a4a32'; c.lineWidth = 0.5; c.stroke();
  c.beginPath(); c.ellipse(2,0,3.4,3,0,0, TAU); c.fillStyle = '#b08a4a'; c.fill(); c.stroke();
  c.beginPath(); for (const k of [-1,1]) { c.moveTo(4,1.6*k); c.quadraticCurveTo(12,3.5*k, 14,0.6*k); } c.strokeStyle = '#5a3a1a'; c.lineWidth = 1.2; c.stroke();
  c.restore();
}

/* ---------- 場景資料 ---------- */
const RP = (a, b, c2, d) => [[a, b],[c2, b],[c2, d],[a, d]], CL = P => P.concat([P[0]]);
const R = rng(91), turn = (a, b, k) => { const d = ((b - a) % TAU + 3*Math.PI) % TAU - Math.PI; return a + clamp(d, -k, k); };
const inC = r => { const a = R()*TAU, d = Math.sqrt(R())*r; return [CX + Math.cos(a)*d, CY + Math.sin(a)*d]; };
const EGGS = [], WEB = []; { const r = rng(14); for (let i = 0; i < 14; i++) { const a = i*0.45 + r()*0.4, d = 25 + r()*60; EGGS.push([CX + Math.cos(a)*d, CY + Math.sin(a)*d]); } for (let i = 0; i < 30; i++) { const p = EGGS[(r()*7) | 0], a = r()*TAU, d = 20 + r()*50; WEB.push([p[0], p[1], p[0] + Math.cos(a)*d, p[1] + Math.sin(a)*d]); } }
const SM = []; for (let i = 0; i < 8; i++) { const p = inC(85); SM.push({ x: p[0], y: p[1], a: R()*TAU, ph: R()*50, s: 1, g: 1, st: 0 }); }
const PRD = [{ x: CX + 78, y: CY + 40, a: Math.PI, ph: 3, k: 'm', sp: 12 }, { x: CX - 50, y: CY + 80, a: -0.6, ph: 17, k: 'm', sp: 12 }, { x: CX + 30, y: CY - 40, a: 2.4, ph: 29, k: 'L', sp: 6 }];
PRD.forEach(p => { p.feed = 0; p.rest = 2 + R()*3; p.prey = null; });
let hatchT = 3;
const NEM = [curve([[150,500],[175,520],[168,548],[190,566]]), curve([[300,486],[318,512],[306,540]]), curve([[262,560],[240,540],[250,512]]), curve([[350,520],[372,545],[360,572]])];
const PEDS = [[[232,462],[266,410],[296,410]],[[234,462],[300,404],[342,418]],[[226,462],[190,410],[164,414]],[[224,462],[160,424],[128,426]]];
const BERRY = [[298,424,1,0.1],[343,432,0.9,-0.15],[163,428,0.95,0.05],[128,440,0.8,0.2, '#e8a69a']];
const LEAVES = [[[[225,466],[170,380],[120,290]],-1.9,1,30,0,90],[[[232,466],[240,330],[215,205]],-1.6,1.05,40,0,60],[[[236,466],[285,360],[318,262]],-1.1,0.95,50,1,80],[[[222,466],[150,440],[100,412]],-2.6,0.8,60,0,30],[[[226,466],[168,320],[84,196]],-2.15,0.9,70,0,50]];
const MAP = { x0: 668, y0: 20, x1: 872, y1: 184 }, ROUTE = curve([[798,116],[776,118],[748,132],[722,146]]), ARR = curve([[712,186],[702,262],[680,336]]);
const GX = 960, GY = 128, GA = v => Math.PI*(0.75 + clamp(v, 0,0.055)/0.05*1.5), SX = 1080;
const box = (x, fail) => ({ x, y: 0, vy: 0, fail, val: fail ? (R() < 0.5 ? 0.01 : 0.04) : 0.002*R(), st: 'belt', t: 0, mark: false, sd: (R()*99) | 0 });
const BOX = [box(1020,0), box(890,0), box(760,1), box(650,0)];
let belt = 0, gap = 110, gv = 0, hatchOpen = 0, stampY = 0;
const MIST = [], STEAM = []; let steamT = 0;

function step(dt, T) {
  /* 葉蟎與天敵 */
  for (const m of SM) {
    if (m.st) continue;
    m.a += n1(T*0.5 + m.ph)*1.8*dt; let sp = 4 + 3*(0.5 + 0.5*n1(T*0.27 + m.ph + 9));
    for (const p of PRD) if (!p.feed && Math.hypot(m.x - p.x, m.y - p.y) < 32) { m.a = turn(m.a, Math.atan2(m.y - p.y, m.x - p.x), 3*dt); sp = 9; }
    if (Math.hypot(m.x - CX, m.y - CY) > 92) m.a = turn(m.a, Math.atan2(CY - m.y, CX - m.x), 3*dt);
    m.g = Math.min(1, m.g + dt/4); m.x += Math.cos(m.a)*sp*dt*m.g; m.y += Math.sin(m.a)*sp*dt*m.g;
  }
  for (const p of PRD) {
    const reach = p.k === 'L' ? 21 : 10;
    if (p.feed > 0) {
      p.feed -= dt; const q = p.prey; q.x = p.x + Math.cos(p.a)*(reach + 4); q.y = p.y + Math.sin(p.a)*(reach + 4); q.s = Math.max(0.5, q.s - dt*0.12);
      if (p.feed <= 0) { SM.splice(SM.indexOf(q), 1); p.prey = null; p.rest = 3 + R()*5; }
      continue;
    }
    let tg = null, bd = 1e9;
    if (p.rest > 0) p.rest -= dt; else for (const m of SM) { if (m.st || m.g < 0.8 || PRD.some(o => o !== p && o.tg === m)) continue; const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < bd) { bd = d; tg = m; } }
    p.tg = tg; if (tg) p.a = turn(p.a, Math.atan2(tg.y - p.y, tg.x - p.x) + n1(T*0.6 + p.ph)*0.4,2.2*dt); else p.a += n1(T*0.4 + p.ph)*1.5*dt;
    if (Math.hypot(p.x - CX, p.y - CY) > 84) p.a = turn(p.a, Math.atan2(CY - p.y, CX - p.x), 3*dt);
    const sp = (p.rest > 0 ? 0.3 : 1)*p.sp*(0.75 + 0.25*n1(T*0.5 + p.ph));
    p.x += Math.cos(p.a)*sp*dt; p.y += Math.sin(p.a)*sp*dt;
    if (tg && Math.hypot(p.x + Math.cos(p.a)*reach - tg.x, p.y + Math.sin(p.a)*reach - tg.y) < 7) { tg.st = 1; p.prey = tg; p.feed = p.k === 'L' ? 6 : 4.5; }
  }
  const live = SM.filter(m => !m.st).length;
  if (SM.length < 10 && live < 7) { hatchT -= dt*(live < 4 ? 2 : 1); if (hatchT < 0) { const e = EGGS[(R()*EGGS.length) | 0]; SM.push({ x: e[0], y: e[1], a: R()*TAU, ph: R()*50, s: 1, g: 0.3, st: 0 }); hatchT = 2 + R()*3; } }
  /* 輸送帶：逐批查驗 */
  const st = BOX.find(b => b.st === 'stamp'), dr = BOX.find(b => b.st === 'drop');
  if (st) { st.t += dt; const u = st.t < 0.45 ? st.t/0.45 : st.t < 0.75 ? 1 : Math.max(0,1 - (st.t - 0.75)/0.4); stampY = u*u*(3 - 2*u); if (st.t > 0.45) st.mark = true; if (st.t > 1.25) { st.st = 'drop'; st.t = 0; } }
  else {
    stampY = 0; belt += 36*dt;
    for (const b of BOX) if (b.st === 'belt') { b.x += 36*dt; if (b.fail && b.x >= SX && !b.mark) { b.x = SX; b.st = 'stamp'; b.t = 0; } }
    const last = BOX[BOX.length - 1]; if (!last || last.x > 666 + gap) { BOX.push(box(652, R() < 0.24)); gap = 96 + R()*70; }
  }
  if (dr) { dr.vy += 700*dt; dr.y += dr.vy*dt; if (dr.y > 175) BOX.splice(BOX.indexOf(dr), 1); }
  hatchOpen = clamp(hatchOpen + (dr ? 6 : -3)*dt, 0,1);
  for (let i = BOX.length - 1; i >= 0; i--) if (BOX[i].x > 1260) BOX.splice(i, 1);
  const g = BOX.find(b => b.st === 'belt' && Math.abs(b.x - GX) < 22), tv = g ? g.val : 0;
  gv += (tv - gv)*Math.min(1, dt*6);
  /* 藥霧（一陣一陣）與蒸氣 */
  if (n1(T*0.18 + 2) > 0.05 && MIST.length < 46) for (let k = 0; k < 2; k++) { const a = -1.15 + (R() - 0.5)*0.6; MIST.push({ x: 44, y: 452, vx: Math.cos(a)*(40 + R()*30), vy: Math.sin(a)*(40 + R()*30), t: 0 }); }
  for (let i = MIST.length - 1; i >= 0; i--) { const q = MIST[i]; q.t += dt; q.x += q.vx*dt; q.y += q.vy*dt; q.vx *= 0.97; q.vy *= 0.97; if (q.t > 1.4) MIST.splice(i, 1); }
  if ((steamT -= dt) < 0 && STEAM.length < 10) { STEAM.push({ x: 622, y: 360, r: 3, t: 0, ph: R()*40 }); steamT = 0.5 + R()*0.5; }
  for (let i = STEAM.length - 1; i >= 0; i--) { const q = STEAM[i]; q.t += dt; q.y -= 16*dt; q.x += n1(T*0.6 + q.ph)*10*dt; q.r += 3*dt; if (q.t > 3.5) STEAM.splice(i, 1); }
}

/* ---------- 靜態層 ---------- */
function drawStatic(c) {
  paper(c, 8);
  /* 土壤 */
  const top = []; for (let x = 14; x <= 648; x += 12) top.push([x, 466 + n1(x*0.04)*3]);
  const soil = pathOf(top.concat([[650,590],[14,590]]), 0.6,2); wash(c, soil, '#ccb08a', '#7a5c3a', 0.95);
  c.save(); c.clip(soil); stipple(c, 1100, q => [14 + q()*636,466 + Math.pow(q(), 0.8)*124,0.8 + q()*1.8], 'rgba(72,50,32,.42)', 3); c.restore();
  ink(c, top, 1.8,4,0.6);
  /* 根與根瘤，福賽絕粒劑 */
  const r = rng(21); c.beginPath();
  for (let i = 0; i < 13; i++) { let x = 222 + r()*18, y = 468, a = (i - 6)*0.17 + (r() - 0.5)*0.2; const Q = [[x, y]]; for (let k = 0; k < 12; k++) { a += (r() - 0.5)*0.35; x += Math.sin(a)*10; y += Math.cos(a)*9; if (y > 582) break; Q.push([x, y]); } ink(c, Q, 2 - i*0.05,70 + i, 0.4, '#8a6a44');
    if (i % 3 === 1) for (const u of [0.45,0.75]) { const q = at(Q, u); wash(c, pathOf(ell(q[0], q[1],6 + r()*3,5, r()*3,0,0.25, i)), '#d8bf8e', '#7a5a34', 1,1.2); } }
  stipple(c, 26, q => [190 + q()*110,472 + q()*14,2.6 + q()*1.4], 'rgba(110,130,150,.85)', 6);
  /* 果梗與果實、花 */
  PEDS.forEach((P, i) => ink(c, curve(P), 1.6,100 + i, 0.3, '#6f8f45'));
  ink(c, curve([[228,462],[250,420],[262,392]]), 1.4,120,0.3, '#6f8f45');
  { const r2 = rng(4); c.beginPath(); for (let k = 0; k < 5; k++) { const a = k*TAU/5 + 0.3; c.moveTo(262,386); c.ellipse(262 + Math.cos(a)*7,386 + Math.sin(a)*7,5.5 + r2(), 4.5, a, 0, TAU); } c.fillStyle = '#fbf8ef'; c.fill(); c.strokeStyle = 'rgba(58,42,32,.7)'; c.lineWidth = 0.8; c.stroke(); c.fillStyle = '#e2b93a'; c.beginPath(); c.arc(262,386,3.5,0, TAU); c.fill(); }
  /* 葉 */
  LEAVES.forEach(([P, a, s, sd, under, sp]) => { ink(c, curve(P), 2.6, sd, 0.4, '#5c7f3e'); trifo(c, P[2][0], P[2][1], a, s, sd, under, sp); });
  BERRY.forEach((b, i) => berry(c, b[0], b[1], b[2], b[3],200 + i, b[4]));
  /* 翻面葉背上的葉蟎與絲 */
  stipple(c, 16, q => [322 + q()*44,214 + q()*36,2 + q()*1.2], 'rgba(150,140,60,.9)', 9);
  c.beginPath(); { const r3 = rng(3); for (let i = 0; i < 9; i++) { const x = 320 + r3()*50, y = 210 + r3()*40; c.moveTo(x, y); c.lineTo(x + (r3() - 0.5)*30, y + (r3() - 0.5)*24); } } c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.6; c.stroke();
  lacewing(c, 213,172,-1.5,1);
  /* 天敵釋放袋 */
  ink(c, [[150,334],[153,352]],0.9,5,0.1);
  const sac = pathOf([[140,352],[167,350],[168,392],[141,394]],0.5,3); wash(c, sac, '#efe3c4', '#9c865e', 1,1.2);
  stipple(c, 22, q => [144 + q()*20,362 + q()*26,1.6 + q()], 'rgba(200,110,50,.85)', 7);
  ink(c, CL([[140,352],[167,350],[168,392],[141,394]]), 1,8,0.2);
  /* 噴藥管 */
  ink(c, [[0,476],[40,455]],5,2,0.3, '#6a6a6a'); ink(c, [[40,455],[47,450]],3,3,0.1, '#333');
  label(c, 'Fragaria × ananassa', 110,578,19, { italic: true });
  /* 健康種苗盆、蒸氣消毒箱 */
  const pot = pathOf([[432,430],[484,430],[477,466],[439,466]]); wash(c, pot, '#c07a4a', '#7a4422', 1,1.4); ink(c, [[430,430],[486,430]],2.4,7,0.2);
  [[[458,430],[446,404]],[[458,430],[462,394]],[[458,430],[478,408]]].forEach((P, i) => { ink(c, P, 1.4,300 + i, 0.2, '#5c7f3e'); trifo(c, P[1][0], P[1][1],[-2.2,-1.5,-0.9][i],0.4,310 + i*3,0,0); });
  const sb = pathOf([[500,372],[632,374],[630,466],[502,466]],0.4,4); wash(c, sb, '#b9c3c6', '#5e6a70', 1);
  wash(c, pathOf(RP(512,386,586,454)), '#eef0ea', '#7c888c', 1,1.2);
  wash(c, pathOf([[528,418],[570,418],[565,450],[533,450]]), '#c07a4a', '#7a4422', 1,1); wash(c, pathOf(ell(549,420,21,4,0,0)), '#6b4a2e', null, 1);
  wash(c, pathOf(RP(603,392,609,438)), '#fbf6ea', '#9c8a70', 1,1); c.fillStyle = RED; c.fillRect(604.5,410,3,28); c.beginPath(); c.arc(606,442,5,0, TAU); c.fill();
  ink(c, CL([[500,372],[632,374],[630,466],[502,466]]), 1.4,5,0.3); ink(c, [[622,373],[622,364]],4,6,0.1, '#5e6a70');
  label(c, '50 °C · 120 min', 554,356,17, { hand: true });
  /* 葉背放大圓窗 */
  ink(c, [[350,230],[405,136]],1,2,0.3, 'rgba(58,42,32,.55)'); ink(c, [[352,236],[414,239]],1,3,0.3, 'rgba(58,42,32,.55)');
  c.save(); c.beginPath(); c.arc(CX, CY, CR, 0, TAU); c.fillStyle = '#dfe6c4'; c.fill(); c.clip();
  const vein = curve([[CX - 140, CY + 50],[CX - 30, CY + 18],[CX + 140, CY - 30]],8);
  ink(c, vein, 16,4,0.5, 'rgba(244,247,230,.95)'); ink(c, vein.map(q => [q[0], q[1] + 7]), 1.2,5,0.4, 'rgba(110,130,80,.5)');
  for (const u of [0.25,0.5,0.75]) { const q = at(vein, u); for (const k of [-1,1]) ink(c, curve([[q[0], q[1]],[q[0] + 40, q[1] + k*55],[q[0] + 70, q[1] + k*110]]), 6, u*9 + k, 0.4, 'rgba(240,244,222,.9)'); }
  stipple(c, 260, q => [CX - CR + q()*CR*2, CY - CR + q()*CR*2,1 + q()*2.4], 'rgba(250,246,200,.9)', 11);
  c.beginPath(); for (const w of WEB) { c.moveTo(w[0], w[1]); c.quadraticCurveTo((w[0] + w[2])/2 + 3, (w[1] + w[3])/2 + 4, w[2], w[3]); } c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.7; c.stroke();
  c.beginPath(); for (const e of EGGS) { c.moveTo(e[0] + 3.3, e[1]); c.arc(e[0], e[1],3.3,0, TAU); } c.fillStyle = 'rgba(250,250,235,.9)'; c.fill(); c.strokeStyle = 'rgba(120,120,80,.7)'; c.lineWidth = 0.7; c.stroke();
  c.restore();
  ink(c, ell(CX, CY, CR, CR, 0,0.04,0.004,3), 3,6,0.3);
  label(c, 'Tetranychus urticae', CX, 318,20, { italic: true });
  /* Japan → Taiwan 小地圖 */
  const card = pathOf(RP(MAP.x0, MAP.y0, MAP.x1, MAP.y1), 0.4,5); wash(c, card, '#c6dadc', '#6f8a96', 0.9,1.4);
  const land = (P, sd) => { const p = pathOf(P, 0.5, sd); wash(c, p, '#ddcc9e', '#8a6a44', 1,1.2); ink(c, CL(P), 1, sd, 0.2); };
  land([[846,28],[850,44],[838,66],[820,84],[798,100],[780,108],[774,101],[790,89],[812,72],[828,55],[836,38]],1);
  land(ell(796,108,9,4,-0.3,0), 2); land(ell(775,117,7,10,0.2,0), 3);
  land([[714,140],[721,145],[720,161],[712,173],[706,163],[708,147]],4);
  land([[668,112],[686,126],[696,142],[694,166],[688,184],[668,184]],5);
  stipple(c, 7, q => [744 + q()*24,132 + q()*12,2.4], 'rgba(120,90,60,.9)', 8);
  ink(c, CL(RP(MAP.x0, MAP.y0, MAP.x1, MAP.y1)), 1.4,7,0.3);
  arrow(c, ROUTE, 1,8,8, 'rgba(164,73,47,.7)'); arrow(c, ARR, 1.6,9,11);
  /* 檢驗錶 */
  ink(c, [[GX - 7,196],[GX - 7,318],[GX + 7,318],[GX + 7,196]],1.2,2,0.2); c.fillStyle = 'rgba(150,160,165,.6)'; c.fillRect(GX - 7,196,14,122);
  wash(c, pathOf([[GX - 9,318],[GX + 9,318],[GX + 2,330],[GX - 2,330]]), '#7c888c', '#3e4a4e', 1,1);
  wash(c, pathOf(ell(GX, GY, 66,66,0,0)), '#f6f0de', '#8a7a60', 1,2);
  c.beginPath(); c.arc(GX, GY, 47, GA(0.01), GA(0.05)); c.strokeStyle = 'rgba(196,48,42,.3)'; c.lineWidth = 11; c.stroke();
  for (let i = 0; i <= 10; i++) { const a = GA(i*0.005), r0 = i % 2 ? 50 : 46; ink(c, [[GX + Math.cos(a)*r0, GY + Math.sin(a)*r0],[GX + Math.cos(a)*56, GY + Math.sin(a)*56]], i % 2 ? 0.8 : 1.4, i, 0.1); if (i % 2 === 0) label(c, i ? (i*0.005).toFixed(2) : '0', GX + Math.cos(a)*31, GY + Math.sin(a)*31,12, { hand: true, col: i === 2 ? RED : INK }); }
  ink(c, [[GX + Math.cos(GA(0.01))*43, GY + Math.sin(GA(0.01))*43],[GX + Math.cos(GA(0.01))*60, GY + Math.sin(GA(0.01))*60]],2.6,4,0.2, RED);
  label(c, 'ppm', GX, GY + 30,15, { hand: true });
  ink(c, ell(GX, GY, 66,66,0,0.05,0.004,4), 2.4,5,0.3); ink(c, ell(GX, GY, 61,61,0,0.05,0.004,5), 0.8,6,0.2);
  /* 輸送帶 */
  for (const x of [692,884,1168]) { ink(c, [[x, BY + 14],[x, 572]],3, x, 0.3, '#6b6460'); ink(c, [[x - 10,572],[x + 10,572]],2, x + 1,0.2); }
  ink(c, [[640,574],[1196,574]],1,6,0.5, 'rgba(58,42,32,.4)');
  wash(c, pathOf(RP(656, BY, 1196, BY + 14)), '#7a716a', '#3e3630', 1,1.2);
  c.beginPath(); c.arc(662, BY + 7,7,0, TAU); c.fillStyle = '#5a524c'; c.fill();
  ink(c, [[656, BY],[1196, BY]],1.4,7,0.3); ink(c, [[656, BY + 14],[1196, BY + 14]],1.4,8,0.3);
  /* 蓋章機 */
  ink(c, [[1146,226],[1146, BY]],5,11,0.3, '#6b6460'); ink(c, [[1150,230],[SX, 230]],5,12,0.3, '#6b6460');
  wash(c, pathOf(RP(SX - 11,226, SX + 11,266)), '#9aa3a6', '#4f585c', 1,1.2);
  /* 計數卡 */
  const tc = pathOf([[700,464],[852,460],[854,564],[702,568]],0.5,6); wash(c, tc, '#fbf6ea', '#9c865e', 1,1.4); ink(c, CL([[700,464],[852,460],[854,564],[702,568]]), 1.2,9,0.3);
  c.fillStyle = RED; c.beginPath(); c.arc(776,468,4,0, TAU); c.fill();
  label(c, '4 / 112', 777,496,30, { hand: true }); label(c, '3.6 %', 777,528,24, { hand: true, col: RED }); label(c, '2026-06-14 → 12-14', 777,552,14, { hand: true });
  /* 退運／銷毀箱（後壁） */
  wash(c, pathOf(ell(SX, 454,58,9,0,0)), '#3e3a36', null, 0.9);
}
function gbox(c, b) {
  const x = b.x, y = BY + b.y; c.globalAlpha = clamp((x - 652)/30,0,1);
  c.beginPath(); for (let i = 0; i < 4; i++) { const bx = x - 18 + i*12, by = y - 34; c.moveTo(bx + 6, by); c.arc(bx, by, 6, Math.PI, 0); } c.fillStyle = RED; c.fill(); c.strokeStyle = REDE; c.lineWidth = 0.8; c.stroke();
  c.fillStyle = '#6a9a4a'; c.beginPath(); for (let i = 0; i < 4; i++) c.rect(x - 20 + i*12, y - 42,4,3); c.fill();
  c.fillStyle = '#f7f1e3'; c.fillRect(x - 26, y - 34,52,34); c.fillStyle = 'rgba(125,163,106,.8)'; c.fillRect(x - 26, y - 25,52,5);
  c.strokeStyle = INK; c.lineWidth = 1.2; c.strokeRect(x - 26, y - 34,52,34);
  if (b.mark) { c.beginPath(); c.moveTo(x - 9, y - 18); c.lineTo(x + 9, y - 2); c.moveTo(x + 9, y - 18); c.lineTo(x - 9, y - 2); c.moveTo(x + 13, y - 10); c.arc(x, y - 10,13,0, TAU); c.strokeStyle = 'rgba(196,48,42,.9)'; c.lineWidth = 2.4; c.stroke(); }
  c.globalAlpha = 1;
}
function drawDynamic(c, T) {
  /* 圓窗裡的葉蟎、捕植蟎、草蛉幼蟲 */
  c.save(); c.beginPath(); c.arc(CX, CY, CR - 2,0, TAU); c.clip();
  for (const m of SM) spm(c, m, T);
  for (const p of PRD) p.k === 'L' ? larva(c, p, T) : pred(c, p, T);
  c.restore();
  /* 藥霧 */
  c.beginPath(); for (const q of MIST) { const rr = 1.4 + q.t; c.moveTo(q.x + rr, q.y); c.arc(q.x, q.y, rr, 0, TAU); } c.fillStyle = 'rgba(150,190,215,.45)'; c.fill();
  /* 線蟲 */
  NEM.forEach((P, i) => {
    const u = 0.5 + 0.5*n1(T*0.06 + i*7), q = at(P, u), back = n1(T*0.06 + i*7 + 0.05) < n1(T*0.06 + i*7) ? Math.PI : 0, a = q[2] + back;
    c.beginPath(); for (let k = 0; k < 14; k++) { const s = k*2.2, w = Math.sin(k*0.6 - T*5 + i)*2.2*(k/14); const x = q[0] - Math.cos(a)*s - Math.sin(a)*w, y = q[1] - Math.sin(a)*s + Math.cos(a)*w; k ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.lineCap = 'round'; c.strokeStyle = '#6e5a3e'; c.lineWidth = 3.4; c.stroke(); c.strokeStyle = '#efe6cf'; c.lineWidth = 2; c.stroke(); c.lineCap = 'butt';
  });
  /* 蒸氣 */
  for (const q of STEAM) { const al = 0.55*(1 - q.t/3.5); c.globalAlpha = al; c.beginPath(); c.arc(q.x, q.y, q.r, 0, TAU); c.fillStyle = '#fbfaf6'; c.fill(); c.strokeStyle = '#a9b2b6'; c.lineWidth = 1; c.stroke(); }
  c.globalAlpha = 1;
  /* 路線虛線 */
  flow(c, ROUTE.slice(0,-2), T, 14, 'rgba(164,73,47,.85)', 2,[4,8]); flow(c, ARR.slice(0,-2), T, 20, 'rgba(164,73,47,.55)', 2,[4,14]);
  /* 輸送帶紋路與活門 */
  c.beginPath(); for (let x = 664 + (belt % 30); x < 1194; x += 30) { if (hatchOpen > 0 && Math.abs(x - SX) < 30) continue; c.moveTo(x, BY + 3); c.lineTo(x - 4, BY + 11); } c.strokeStyle = 'rgba(30,25,20,.5)'; c.lineWidth = 1; c.stroke();
  if (hatchOpen > 0) { c.fillStyle = '#2e2824'; c.fillRect(SX - 30, BY, 60,14); ink(c, [[SX - 30, BY + 7],[SX - 30 + 8*hatchOpen, BY + 7 + 50*hatchOpen]],3,4,0.2, '#5a524c'); }
  for (const b of BOX) gbox(c, b);
  /* 蓋章頭 */
  const hy = 290 + 48*stampY; c.fillStyle = '#6b6460'; c.fillRect(SX - 3,266,6, hy - 284);
  wash(c, pathOf(RP(SX - 20, hy - 18, SX + 20, hy - 4)), '#8a6a44', '#4a3422', 1,1.2); c.fillStyle = RED; c.fillRect(SX - 18, hy - 4,36,4);
  /* 錶針 */
  const a = GA(gv + Math.abs(n1(T*3))*0.0007);
  c.beginPath(); c.moveTo(GX - Math.cos(a)*10, GY - Math.sin(a)*10); c.lineTo(GX + Math.cos(a)*50, GY + Math.sin(a)*50); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(GX, GY, 4.5,0, TAU); c.fill();
}
function drawStaticFront(c) {  /* 退運／銷毀箱正面與標籤（掉下去的盒子會被蓋住） */
  const P = [[SX - 60,454],[SX + 60,454],[SX + 56,576],[SX - 56,576]];
  wash(c, pathOf(P, 0.4,3), '#9aa3a6', '#4f585c', 1); ink(c, CL(P), 1.6,4,0.3);
  ink(c, [[SX - 60,460],[SX + 60,460]],1,5,0.2, 'rgba(58,42,32,.6)');
  [['fosthiazate', '0.01 ppm · 160 kg', 470],['spirotetramat', '0.04 ppm · 16 kg', 522]].forEach(([n, v, y], i) => {
    const tg = [[SX - 50, y],[SX + 50, y + 1],[SX + 50, y + 44],[SX - 50, y + 43]];
    wash(c, pathOf(tg, 0.3, i), '#f4ead0', '#9c865e', 1,1); ink(c, CL(tg), 1,6 + i, 0.2);
    label(c, n, SX, y + 14,14, { italic: true }); label(c, v, SX, y + 32,15, { hand: true, col: '#8a2b1d' });
  });
}
return { warm: 8, step, drawStatic, drawDynamic, drawStaticFront };
});
