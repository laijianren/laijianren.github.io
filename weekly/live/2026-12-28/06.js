/* 歐盟開放臺灣鳳梨釋迦（蒸熱處理：果心 46.5°C 維持 30 分鐘）場景，C 風格，1200x600。
   A 臺東果園 → B 雌蠅產卵＋臉部小圓窗 → C 剖果與幼蟲、落果幼蟲入土 → D 蒸熱處理室 → E 檢疫證明書 → F 冷鏈 10–13°C。
   會動：葉片、誘殺器晃、雄蠅飛進誘殺器（最多 6 隻）、雌蠅翅顫與腹部伸縮、幼蟲蠕動、蒸氣；每批溫度慢慢升到 46.5 並維持、計時指針掃滿 30 分鐘（完成記一筆，最多 8）；貨箱冷光；箭頭虛線。 */
LIVE.scene("eu-taiwan-atemoya-vapor-heat-access", L => {
const { rng, n1, clamp, lerp, ink, ell, pathOf, curve, wash, hatch, stipple, paper, label, letter, arrow, flow, at, TAU, INK } = L;
const GRN = '#b5cc8a', GEDGE = '#5d7838', ORA = '#c7742c', YEL = '#f3c62c', BLK = '#231a14', CREAM = '#f6eed2';
const gy = x => 534+n1(x*0.011+2)*4;
const IN = { x: 612, y: 196, r: 134 }, FACE = { x: 452, y: 104, r: 36 };
const FROT = -2.5, FS = 0.86;
const TRAP = { x: 92, y: 168 }, HOLE = [0,76];
const MF = { x: 318, y: 366 };

/* 共用畫法 */
function heart(x, y, rx, ry, rot = 0) {
const P = [], cr = Math.cos(rot), sr = Math.sin(rot);
for (let i=0; i <= 64; i++) {
const t = i/64*TAU; let u = Math.sin(t), v = -Math.cos(t);
if (v > 0) { u *= 1-0.38*Math.pow(v, 1.4); v += 0.16*v*v*v*v; } else v += 0.13*Math.exp(-u*u/0.06);
P.push([x+u*rx*cr-v*ry*sr, y+u*rx*sr+v*ry*cr]);
}
return P;
}
function wid(v) { return v > 0 ? 1-0.38*Math.pow(v, 1.4) : 1; }
function fruit(c, x, y, rx, ry, rot, sd, col = GRN) {
const P = heart(x, y, rx, ry, rot), p = pathOf(P, 0.6, sd);
wash(c, p, col, GEDGE, 0.95);
c.save(); c.clip(p); c.translate(x, y); c.rotate(rot);
const hi = new Path2D(), sh = new Path2D(), ar = new Path2D();
for (let v=-0.86, j = 0; v < 1.05; v += 0.16, j++) {
const w = Math.sqrt(Math.max(0,1-v*v*0.95))*wid(v);
for (let u=-1+(j % 2)*0.1; u <= 1; u += 0.2) {
if (Math.abs(u) > w) continue;
const f = Math.sqrt(1-(u/(w+0.02)) ** 2), ex = u*rx, ey = v*ry, ax = rx*0.095*(0.35+0.65*f), ay = ry*0.075;
hi.ellipse(ex-ax*0.2, ey-ay*0.25, ax*0.55, ay*0.45,0,0, TAU);
sh.moveTo(ex-ax, ey+ay*0.1); sh.quadraticCurveTo(ex, ey+ay*1.5, ex+ax, ey+ay*0.1);
ar.moveTo(ex+1.2, ey-ay*0.4); ar.arc(ex, ey-ay*0.4,1.2,0, TAU);
}
}
c.fillStyle = 'rgba(232,242,200,.7)'; c.fill(hi); c.strokeStyle = 'rgba(70,96,40,.75)'; c.lineWidth = 1; c.stroke(sh); c.fillStyle = 'rgba(80,90,50,.6)'; c.fill(ar);
c.restore();
hatch(c, p, [x, y-ry*0.2, x+rx, y+ry*1.1],-0.9,5,0.6, sd, 'rgba(60,80,30,.35)');
ink(c, P, 1.6, sd+3,0.4);
ink(c, [[x+Math.sin(rot)*ry*0.8, y-Math.cos(rot)*ry*0.8],[x+Math.sin(rot)*ry*1.05+2, y-Math.cos(rot)*ry*1.05-8]],3, sd, 0.3, '#5a4128');
}
function bag(c, x, y, s, sd) {
const P = [[x-4*s, y],[x+4*s, y],[x+17*s, y+18*s],[x+19*s, y+60*s],[x-18*s, y+61*s],[x-16*s, y+17*s]], p = pathOf(P, 0.6, sd);
wash(c, p, '#e3d2a8', '#9c7f4e', 0.97);
hatch(c, p, [x, y, x+20*s, y+62*s],-1.1,5,0.5, sd, 'rgba(120,90,50,.35)');
[[-8,14,-10,58],[3,12,5,59],[-16,40,18,42]].forEach((q, i) => ink(c, [[x+q[0]*s, y+q[1]*s],[x+q[2]*s, y+q[3]*s]],0.9, sd+i, 0.5, 'rgba(110,80,45,.7)'));
ink(c, P.concat([P[0]]), 1.4, sd+5,0.4); ink(c, [[x-6*s, y+4],[x+6*s, y+3]],2.4, sd, 0.2, '#6b6b6b');
}
function leaf(c, x, y, a, len, w, sd, col, fast) {
const ca = Math.cos(a), sa = Math.sin(a), P = [];
for (let i=0; i <= 8; i++) { const t = i/8, h = w*Math.pow(Math.sin(Math.PI*t), 0.75); P.push([x+ca*len*t-sa*h, y+sa*len*t+ca*h]); }
for (let i=7; i > 0; i--) { const t = i/8, h = w*Math.pow(Math.sin(Math.PI*t), 0.75); P.push([x+ca*len*t+sa*h, y+sa*len*t-ca*h]); }
const p = pathOf(P);
if (fast) { c.fillStyle = col; c.fill(p); c.strokeStyle = '#2f4a26'; c.lineWidth = 1; c.stroke(p); }
else { wash(c, p, col, '#2f4a26', 0.92,1.4); ink(c, P.concat([P[0]]), 0.9, sd, 0.3, '#2c4224'); }
c.beginPath(); c.moveTo(x, y); c.lineTo(x+ca*len*0.95, y+sa*len*0.95); c.strokeStyle = 'rgba(40,60,30,.6)'; c.lineWidth = 0.8; c.stroke();
}
/* 小果實蠅（背面，朝 +a）：給果皮上的雌蠅和飛行的雄蠅 */
function mfly(c, x, y, a, s, flap) {
c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
c.fillStyle = ORA; c.beginPath(); c.ellipse(-6,0,7,4.6,0,0, TAU); c.fill();
c.fillStyle = BLK; c.fillRect(-10,-0.8,8,1.6);
for (const k of [-1,1]) { const w = 0.55+flap*k; c.save(); c.rotate(Math.PI-w*k); c.fillStyle = 'rgba(235,240,245,.65)'; c.beginPath(); c.ellipse(9,0,10,3.4,0,0, TAU); c.fill(); c.strokeStyle = '#4a3020'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(0,-3*k); c.lineTo(18,-1.5*k); c.stroke(); c.restore(); }
c.fillStyle = BLK; c.beginPath(); c.ellipse(4,0,5,4.4,0,0, TAU); c.fill();
c.fillStyle = YEL; c.beginPath(); c.arc(0,0,2,0, TAU); c.fill();
c.fillStyle = '#c98a3c'; c.beginPath(); c.ellipse(10,0,2.6,4.4,0,0, TAU); c.fill();
c.restore();
}
function larva(c, x, y, a, s, T, ph) {
const P = [], q = n1(T*0.9+ph)*0.5;
for (let i=0; i <= 8; i++) { const t = i/8, b = Math.sin(t*Math.PI)*q*6; P.push([x+Math.cos(a)*(t-0.5)*22*s-Math.sin(a)*b*s, y+Math.sin(a)*(t-0.5)*22*s+Math.cos(a)*b*s]); }
c.lineCap = 'round'; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
c.strokeStyle = '#a08a62'; c.lineWidth = 7.4*s; c.stroke(); c.strokeStyle = '#fbf4de'; c.lineWidth = 5.6*s; c.stroke();
c.beginPath(); for (let i=2; i < 8; i += 1.5) { const p = P[i | 0]; c.moveTo(p[0]-Math.sin(a)*2.6*s, p[1]+Math.cos(a)*2.6*s); c.lineTo(p[0]+Math.sin(a)*2.6*s, p[1]-Math.cos(a)*2.6*s); }
c.strokeStyle = 'rgba(150,130,95,.6)'; c.lineWidth = 0.7; c.stroke(); c.lineCap = 'butt';
c.fillStyle = '#2a1a10'; c.beginPath(); c.arc(P[8][0], P[8][1],1.1*s, 0, TAU); c.fill();
}

/* 雌蠅大圖（局部座標：頭朝 +x，以 1 為比例） */
function flyT(c) { c.translate(IN.x, IN.y); c.rotate(FROT); c.scale(FS, FS); c.translate(22,0); }
function flyLegs(c) {
for (const k of [-1,1]) [[[42,18],[60,44],[80,50]],[[26,22],[30,56],[16,76]],[[10,20],[-22,54],[-50,64]]].forEach((Q, i) => {
const P = Q.map(q => [q[0], q[1]*k]); ink(c, P, 3.6,5+i*k, 0.3, '#9c6a2e'); ink(c, [P[1], P[2]],1.6,9+i, 0.2, '#4a3020');
});
}
function flyBack(c, T) {
const pump = 0.5+0.5*n1(T*1.4+3), ax = -46+pump*3, ext = pump*7;
const ov = [[-80+pump*2,-6],[-117-ext, -1.2],[-121-ext, 0],[-117-ext, 1.2],[-80+pump*2,6]];
wash(c, pathOf(ov), '#b86a2c', '#5a3014', 1,1.2); ink(c, ov, 1.2,4,0.1);
const ab = ell(ax, 0,39,26,0,0), ap = pathOf(ab);
wash(c, ap, ORA, '#7a4416', 1,2);
c.save(); c.clip(ap);
c.fillStyle = BLK; c.fillRect(ax+10,-26,6,52); c.fillRect(ax-40,-3.5,56,7);
c.beginPath(); for (const d of [24,12,-2,-16]) { c.moveTo(ax+d, -26); c.quadraticCurveTo(ax+d-5,0, ax+d, 26); } c.strokeStyle = 'rgba(90,40,10,.55)'; c.lineWidth = 1; c.stroke();
c.fillStyle = 'rgba(255,230,180,.35)'; c.beginPath(); c.ellipse(ax+4,-12,20,6,0.1,0, TAU); c.fill();
c.restore(); ink(c, ab, 1.5,7,0.3);
for (const k of [-1,1]) {
const tr = 0.035*n1(T*7+k*5)+0.08*Math.max(0, n1(T*0.5+k)) ** 3*4;
c.save(); c.translate(14,12*k); c.rotate(tr*k); c.translate(-14,-12*k);
const Wg = [[18,8*k],[8,30*k],[-24,60*k],[-66,86*k],[-100,96*k],[-114,86*k],[-110,70*k],[-80,44*k],[-40,22*k],[0,12*k]], p = pathOf(Wg);
wash(c, p, 'rgba(246,249,250,.62)', '#6c6456', 0.95,1.4);
const cb = [[8,30*k],[-24,60*k],[-66,86*k],[-100,96*k],[-112,88*k],[-107,85*k],[-98,91*k],[-66,82*k],[-24,56*k],[6,27*k]];
c.fillStyle = 'rgba(70,42,24,.88)'; c.fill(pathOf(cb));
c.beginPath(); c.moveTo(6,18*k); c.quadraticCurveTo(-50,62*k, -108,82*k); c.moveTo(2,14*k); c.quadraticCurveTo(-50,44*k, -108,70*k); c.moveTo(-2,13*k); c.quadraticCurveTo(-40,30*k, -80,44*k); c.moveTo(-44,54*k); c.lineTo(-50,34*k);
c.strokeStyle = 'rgba(100,80,60,.6)'; c.lineWidth = 0.9; c.stroke();
ink(c, Wg.concat([Wg[0]]), 1.1,12+k, 0.2, '#4a3828');
c.restore();
}
}
function flyFront(c) {
const sc = [[2,-13],[-8,-12],[-15,-5],[-15,5],[-8,12],[2,13]];
wash(c, pathOf(sc), YEL, '#9a7414', 1,1.6); ink(c, sc, 1.3,2,0.2);
const th = ell(28,0,30,25,0,0), tp = pathOf(th);
wash(c, tp, BLK, '#000', 1,1);
for (const k of [-1,1]) wash(c, pathOf([[4,21*k],[16,25*k],[10,16*k]]), '#7a3e1c', null, 0.9);
for (const k of [-1,1]) { const v = [[26,17*k],[26,23.5*k],[2,22*k],[2,15.5*k]]; wash(c, pathOf(v), YEL, '#a07a14', 1,1); }
c.beginPath(); c.moveTo(48,-8); c.quadraticCurveTo(28,-10,12,-7); c.moveTo(48,8); c.quadraticCurveTo(28,10,12,7); c.strokeStyle = 'rgba(160,140,120,.35)'; c.lineWidth = 1; c.stroke();
ink(c, th, 1.5,4,0.2);
const hd = ell(66,0,13,27,0,0); wash(c, pathOf(hd), '#c98a3c', '#7a4a18', 1,1.4);
for (const k of [-1,1]) { wash(c, pathOf(ell(65,16*k, 11,12,0,0)), '#7a2e1e', '#3a120a', 1,1.2); c.fillStyle = 'rgba(255,220,200,.55)'; c.beginPath(); c.arc(68,13*k, 2.4,0, TAU); c.fill(); }
c.fillStyle = BLK; c.beginPath(); c.arc(60,0,2,0, TAU); c.fill();
ink(c, hd, 1.3,6,0.2);
for (const k of [-1,1]) ink(c, [[77,4*k],[84,7*k],[88,6*k]],1.8,8+k, 0.1);
}

/* 場景資料 */
const BR = [
curve([[186,540],[192,440],[196,340]]), curve([[196,345],[150,260],[92,168],[40,120]]), curve([[196,345],[232,240],[250,120],[238,40]]),
curve([[198,330],[270,300],[318,284]]), curve([[244,190],[320,150],[400,120]]), curve([[150,262],[120,300],[100,330]])];
const LV = []; { const r = rng(9); BR.slice(1).forEach((B, bi) => { for (let i=0; i < 12; i++) { const q = at(B, 0.25+r()*0.75); LV.push([q[0], q[1], q[2]+(r() < 0.5 ? 1 : -1)*(0.7+r()*0.8)+(r()-0.5), 34+r()*20,9+r()*4, r() < 0.3 ? '#7ea35c' : '#5c8a46']); } }); }
const SWAY = []; { const r = rng(14); [[60,120],[238,44],[400,120],[130,230],[300,160],[100,330],[350,230],[36,200]].forEach((q, i) => SWAY.push({ x: q[0], y: q[1], a: r()*TAU, ph: r()*40, len: 38+r()*12 })); }
const ARR = [curve([[404,420],[476,446],[552,452]]), curve([[808,470],[866,440],[884,340],[902,276]]), curve([[1092,236],[1156,300],[1150,396]])];
const SEEDS = []; { const r = rng(21); for (let i=0; i < 9; i++) { const a = i/9*TAU+r()*0.3, d = 0.45+r()*0.25; SEEDS.push([Math.cos(a)*d, Math.sin(a)*d*0.9, a]); } }
const LAR = [[350,500,0.4,1],[392,532,-0.6,7],[326,538,2.7,13]];
const CH = { x0: 548, y0: 376, x1: 800, y1: 534 }, DIAL = { x: 712, y: 420, r: 27 };
const TH = { x: 772, top: 390, bot: 526 }, tY = t => TH.bot-18-(t-20)/30*(TH.bot-18-TH.top-14);
const CR = { x0: 916, y0: 422, x1: 1134, y1: 534 };
const LPATH = curve([[90,532],[100,546],[108,558],[114,568]]);

/* 模擬 */
const R = rng(42), males = [], trapped = [], steam = [];
let trapA = 0;
function spawnM() { const e = R(); return { x: e < 0.5 ? -10 : 20+R()*380, y: e < 0.5 ? 60+R()*280 : -10, vx: 0, vy: 0, ph: R()*50, tx: 0, ty: 0, away: 0 }; }
for (let i=0; i < 3; i++) { const m = spawnM(); m.x = 20+R()*300; m.y = 40+R()*260; males.push(m); }
for (let i=0; i < 16; i++) steam.push({ x: 780, y: 378-R()*90, r: 4, age: R()*5, ph: R()*40 });
let B = { t0: 0, rise: 10 }, temp = 30, prog = 0, tally = 0, done = false;
function holeW() { const ca = Math.cos(trapA), sa = Math.sin(trapA); return [TRAP.x+HOLE[0]*ca-HOLE[1]*sa, TRAP.y+HOLE[0]*sa+HOLE[1]*ca]; }
function step(dt, T) {
trapA = 0.09*n1(T*0.4+2)+0.025*n1(T*1.7);
const h = holeW();
for (let i=males.length-1; i >= 0; i--) {
const m = males[i];
if (m.away > 0) { m.away -= dt; } else { m.tx = h[0]+14; m.ty = h[1]; }
const dx = m.tx-m.x, dy = m.ty-m.y, d = Math.hypot(dx, dy) || 1;
m.vx += ((dx/d)*60-m.vx)*1.5*dt+n1(T*1.2+m.ph)*140*dt;
m.vy += ((dy/d)*60-m.vy)*1.5*dt+n1(T*1.1+m.ph+20)*140*dt;
m.x += m.vx*dt; m.y += m.vy*dt;
if (m.away <= 0 && d < 12) {
if (trapped.length < 6) { trapped.push([-9+R()*18,100+R()*12, R()*TAU]); males.splice(i, 1); males.push(spawnM()); }
else { m.away = 3+R()*3; m.tx = 40+R()*300; m.ty = 60+R()*240; }
}
}
for (const s of steam) { s.age += dt; s.y -= (18+s.age*3)*dt; s.x += (5+n1(T*0.6+s.ph)*14)*dt; s.r = 4+s.age*3; if (s.age > 5) { s.age = 0; s.x = 778+R()*8; s.y = 362; } }
const bt = T-B.t0, H = 30;
if (bt < B.rise) { temp = 30+16.5*(1-Math.pow(1-bt/B.rise, 1.7)); prog = 0; done = false; }
else if (bt < B.rise+H) { temp = 46.5+0.15*Math.abs(n1(T*1.3)); prog = (bt-B.rise)/H; }
else if (bt < B.rise+H+6) { if (!done) { done = true; tally = Math.min(8, tally+1); } prog = 1; temp = 46.5-16.5*(bt-B.rise-H)/6; }
else B = { t0: T, rise: 9+R()*3 };
}

/* 靜態層 */
function drawStatic(c) {
paper(c, 8);
/* 地面與土壤剖面 */
const G = []; for (let x=0; x <= 1200; x += 12) G.push([x, gy(x)]);
const sp = pathOf(G.concat([[1200,600],[0,600]]));
wash(c, sp, '#d6c29c', '#8a6a44', 0.9);
stipple(c, 700, q => { const x = q()*1200; return [x, gy(x)+3+q()*64,0.8+q()*1.6]; }, 'rgba(80,58,36,.4)', 3);
ink(c, G, 1.8,2,0.5);
/* A：鳳梨釋迦樹 */
BR.forEach((P, i) => { ink(c, P, i ? 9-i : 20,30+i, 0.6, '#6b4a2e'); if (!i) hatch(c, pathOf(P.map(q => [q[0]-9, q[1]]).concat(P.slice().reverse().map(q => [q[0]+9, q[1]]))), [176,340,206,540],1.2,5,0.6,3, 'rgba(50,30,15,.5)'); });
LV.forEach((l, i) => leaf(c, l[0], l[1], l[2], l[3], l[4], i, l[5]));
letter(c, 'A', 30,30);
/* 套袋果與主果 */
ink(c, [[160,236],[158,252]],1.4,1,0.2); bag(c, 158,250,1.1,3);
ink(c, [[350,136],[352,152]],1.4,2,0.2); bag(c, 352,150,1,6);
ink(c, [[300,288],[314,300]],3,4,0.3, '#5a4128');
fruit(c, MF.x, MF.y, 62,70,0.12,11);
/* 樹下：落果與土裡的圍蛹 */
fruit(c, 74,518,22,24,1.9,17, '#8f8a4a'); wash(c, pathOf(ell(66,512,12,10,0,0)), '#5e4320', null, 0.6);
c.fillStyle = '#3a2a18'; c.beginPath(); c.arc(86,528,3,0, TAU); c.fill();
const pu = ell(128,574,9,4.6,0.2,0); wash(c, pathOf(pu), '#9a5a26', '#4e2a10', 1,1.2);
c.beginPath(); for (let i=-2; i <= 2; i++) { c.moveTo(128+i*3,570); c.lineTo(128+i*3,578); } c.strokeStyle = 'rgba(60,30,10,.5)'; c.lineWidth = 0.7; c.stroke(); ink(c, pu, 1,3,0.1);
/* C：剖開的果實 */
fruit(c, 300,504,40,44,-1.2,23);
const cut = heart(366,518,52,44,-1.57+0.08), cp = pathOf(cut, 0.5,2);
wash(c, cp, '#cfdca8', GEDGE, 1,3);
const fl = heart(366,518,45,37,-1.49), fp = pathOf(fl, 0.5,3);
wash(c, fp, CREAM, '#d8c890', 1,2);
wash(c, pathOf(ell(360,518,28,7,0.08,0)), '#ece0b8', null, 0.8);
c.save(); c.clip(fp); c.strokeStyle = 'rgba(160,120,60,.35)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(338,492); c.quadraticCurveTo(352,506,360,500); c.moveTo(398,540); c.quadraticCurveTo(382,530,388,522); c.moveTo(312,530); c.quadraticCurveTo(324,548,334,540); c.stroke(); c.lineCap = 'butt'; c.restore();
for (const s of SEEDS) { const x = 364+s[0]*44, y = 518+s[1]*34; wash(c, pathOf(ell(x, y, 6,3.4, s[2],0)), '#1a1210', null, 1); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(x-1.5, y-1,1.1,0, TAU); c.fill(); }
ink(c, cut, 1.5,9,0.3);
letter(c, 'C', 440,478);
label(c, 'Annona squamosa × A. cherimola', 290,588,17, { italic: true, col: '#4a3626' });
/* D：蒸熱處理室 */
const box = pathOf([[CH.x0, CH.y0],[CH.x1, CH.y0],[CH.x1, CH.y1],[CH.x0, CH.y1]],0.6,4);
wash(c, box, '#b9c4c8', '#55666e', 1); hatch(c, box, [CH.x0, CH.y0, CH.x1, CH.y1],-0.75,7,0.5,5, 'rgba(60,80,90,.3)');
ink(c, [[CH.x0, CH.y0],[CH.x1, CH.y0],[CH.x1, CH.y1],[CH.x0, CH.y1],[CH.x0, CH.y0]],1.8,6,0.4);
wash(c, pathOf([[772, CH.y0],[790, CH.y0],[789,362],[773,362]]), '#8d9aa0', '#4a565c', 1); ink(c, [[772,362],[790,362]],1.4,1,0.2);
const win = pathOf([[564,394],[664,394],[664,520],[564,520]]); wash(c, win, '#eef0ea', '#55666e', 1,2);
c.save(); c.clip(win);
for (const ty of [450,510]) { ink(c, [[564, ty],[664, ty]],2, ty, 0.2, '#6d7a80'); for (let i=0; i < 3; i++) fruit(c, 582+i*32, ty-19,14,15,0.1*(i-1), ty+i); }
wash(c, win, 'rgba(255,255,255,.35)', null, 1);
c.restore(); ink(c, [[564,394],[664,394],[664,520],[564,520],[564,394]],1.5,8,0.3);
ink(c, [[614,422],[636,402],[664,400]],1.2,3,0.4, '#55666e'); ink(c, [[798,400],[760,388],[TH.x, TH.top]],1.2,4,0.3, '#55666e');
const rd = pathOf([[676,478],[748,478],[748,506],[676,506]]); wash(c, rd, '#2e3a36', '#1a2220', 1,1.2);
wash(c, pathOf(ell(DIAL.x, DIAL.y, DIAL.r, DIAL.r, 0,0)), '#fbf7ec', '#55666e', 1,1.6); ink(c, ell(DIAL.x, DIAL.y, DIAL.r, DIAL.r, 0,0.08,0.01,3), 1.6,4,0.2);
c.beginPath(); for (let i=0; i < 6; i++) { const a = -Math.PI/2+i/6*TAU; c.moveTo(DIAL.x+Math.cos(a)*22, DIAL.y+Math.sin(a)*22); c.lineTo(DIAL.x+Math.cos(a)*27, DIAL.y+Math.sin(a)*27); } c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke();
label(c, '30 min', DIAL.x, 462,17, { hand: true });
letter(c, 'D', 566,356);
/* 溫度計 */
const tb = TH.bot-18;
wash(c, pathOf([[TH.x-8, tb],[TH.x-8, TH.top+8],[TH.x, TH.top],[TH.x+8, TH.top+8],[TH.x+8, tb]]), '#fbf6ea', '#9c8a70', 1);
wash(c, pathOf(ell(TH.x, TH.bot-6,13,13,0,0)), '#c2432f', '#8a2b1d', 0.95); ink(c, ell(TH.x, TH.bot-6,13,13,0,0.1,0.02,2), 1.4,3,0.3);
ink(c, [[TH.x-8, tb+2],[TH.x-8, TH.top+8],[TH.x, TH.top],[TH.x+8, TH.top+8],[TH.x+8, tb+2]],1.4,7,0.3);
for (let t=20; t <= 50; t += 5) ink(c, [[TH.x+8, tY(t)],[TH.x+13, tY(t)]],0.9, t, 0.1);
ink(c, [[TH.x-12, tY(46.5)],[TH.x+12, tY(46.5)]],2,5,0.1, '#b8402c');
/* E：植物檢疫證明書 */
c.save(); c.translate(986,162); c.rotate(-0.05);
const sh = pathOf([[-92,-98],[92,-98],[92,82],[80,98],[-92,98]],0.5,3); wash(c, sh, '#fbf6e6', '#9c8a70', 1,1.6);
wash(c, pathOf([[92,82],[80,98],[78,84]]), '#e6dcc2', '#9c8a70', 1,1);
ink(c, [[-92,-98],[92,-98],[92,82],[80,98],[-92,98],[-92,-98]],1.4,9,0.3);
for (let i=0; i < 9; i++) ink(c, [[-76,-56+i*14],[i % 3 === 2 ? 10 : 70,-56+i*14]],1,50+i, 0.4, 'rgba(90,70,50,.45)');
ink(c, [[-76,-76],[40,-76]],3,12,0.3, 'rgba(58,42,32,.75)');
label(c, '46.5 °C · 30 min', -6,74,18, { hand: true, col: '#8a2b1d' });
label(c, 'Bactrocera dorsalis', -16,52,14, { italic: true });
c.globalAlpha = 0.85; c.strokeStyle = '#b8402c'; c.lineWidth = 2.6; c.beginPath(); c.arc(54,12,26,0, TAU); c.stroke(); c.lineWidth = 1.2; c.beginPath(); c.arc(54,12,19,0, TAU); c.stroke();
c.fillStyle = '#b8402c'; c.beginPath(); for (let i=0; i < 5; i++) { const a = -Math.PI/2+i*4*Math.PI/5; c.lineTo(54+Math.cos(a)*9,12+Math.sin(a)*9); } c.fill(); c.globalAlpha = 1;
c.restore(); letter(c, 'E', 878,52);
/* F：歐盟星環＋冷鏈貨箱 */
c.beginPath(); for (let i=0; i < 12; i++) { const a = i/12*TAU, sx = 1025+Math.cos(a)*112, sy = 410+Math.sin(a)*112; for (let j=0; j < 5; j++) { const b = -Math.PI/2+j*4*Math.PI/5; j ? c.lineTo(sx+Math.cos(b)*11, sy+Math.sin(b)*11) : c.moveTo(sx+Math.cos(b)*11, sy+Math.sin(b)*11); } c.closePath(); }
c.fillStyle = 'rgba(214,170,40,.28)'; c.fill(); c.strokeStyle = 'rgba(43,77,155,.3)'; c.lineWidth = 1; c.stroke();
for (let i=0; i < 4; i++) fruit(c, 950+i*52, CR.y0-6,22,21, (i-1.5)*0.15,80+i);
const cr = pathOf([[CR.x0, CR.y0],[CR.x1, CR.y0],[CR.x1, CR.y1],[CR.x0, CR.y1]],0.6,5);
wash(c, cr, '#c79a5c', '#7a5a2c', 1); hatch(c, cr, [CR.x0, CR.y0, CR.x1, CR.y1],0.05,6,0.6,7, 'rgba(110,70,30,.35)');
for (const y of [452,494]) ink(c, [[CR.x0, y],[CR.x1, y]],1.6, y, 0.4, '#6b4a2e');
ink(c, [[CR.x0, CR.y0],[CR.x1, CR.y0],[CR.x1, CR.y1],[CR.x0, CR.y1],[CR.x0, CR.y0]],1.8,9,0.4);
const pl = pathOf([[976,458],[1074,458],[1074,490],[976,490]]); wash(c, pl, '#eef4f8', '#5f7f8c', 1,1.4); ink(c, [[976,458],[1074,458],[1074,490],[976,490],[976,458]],1.2,4,0.2);
label(c, '10–13 °C', 1025,475,21, { hand: true, col: '#2f5d78' });
letter(c, 'F', 1162,438);
ARR.forEach((P, i) => arrow(c, P, 1.7,40+i*5,11));
/* B：放大圓窗（果皮＋雌蠅的腳）與引線 */
c.beginPath(); c.moveTo(MF.x+30, MF.y-30); c.lineTo(IN.x-IN.r*0.82, IN.y+IN.r*0.58); c.moveTo(MF.x+30, MF.y-30); c.lineTo(IN.x-IN.r*0.3, IN.y+IN.r*0.96); c.strokeStyle = 'rgba(58,42,32,.45)'; c.lineWidth = 1; c.stroke();
c.save(); c.beginPath(); c.arc(IN.x, IN.y, IN.r, 0, TAU); c.clip();
c.fillStyle = '#a9c47c'; c.fillRect(IN.x-IN.r, IN.y-IN.r, IN.r*2, IN.r*2);
const ra = rng(5), hi = new Path2D(), sh2 = new Path2D();
for (let j=0; j < 9; j++) for (let i=0; i < 9; i++) { const x = IN.x-IN.r+i*36+(j % 2)*18+ra()*4, y = IN.y-IN.r+j*33+ra()*4; hi.moveTo(x+13, y-3); hi.ellipse(x-2, y-3,13,10,0,0, TAU); sh2.moveTo(x-17, y+2); sh2.quadraticCurveTo(x, y+22, x+17, y+2); sh2.moveTo(x+2, y-1); sh2.arc(x, y-1,2,0, TAU); }
c.fillStyle = 'rgba(226,238,190,.75)'; c.fill(hi); c.strokeStyle = 'rgba(60,84,34,.8)'; c.lineWidth = 1.6; c.stroke(sh2);
c.save(); flyT(c); const pc = [-124,0];
c.fillStyle = 'rgba(110,80,40,.35)'; c.beginPath(); c.ellipse(pc[0], pc[1],9,6,0,0, TAU); c.fill(); c.fillStyle = '#3a2412'; c.beginPath(); c.arc(pc[0], pc[1],2.4,0, TAU); c.fill();
flyLegs(c); c.restore(); c.restore();
label(c, 'Bactrocera dorsalis ♀', IN.x, 30,20, { italic: true });
}
function drawStaticFront(c) {
c.save(); flyT(c); flyFront(c); c.restore();
ink(c, ell(IN.x, IN.y, IN.r, IN.r, 0,0.05,0.004,3), 2,6,0.3);
letter(c, 'B', IN.x+IN.r*0.72, IN.y-IN.r*0.82);
/* 臉部正面小圓窗：黃褐色的臉，一對黑斑 */
c.beginPath(); c.moveTo(FACE.x+FACE.r*0.7, FACE.y+FACE.r*0.7); c.lineTo(560,150); c.strokeStyle = 'rgba(58,42,32,.45)'; c.lineWidth = 1; c.stroke();
c.save(); c.beginPath(); c.arc(FACE.x, FACE.y, FACE.r, 0, TAU); c.fillStyle = '#efe6cf'; c.fill(); c.clip();
for (const k of [-1,1]) wash(c, pathOf(ell(FACE.x+20*k, FACE.y-6,15,22,0.2*k, 0)), '#7a2e1e', '#3a120a', 1,1.2);
const fc = pathOf(ell(FACE.x, FACE.y+6,12,22,0,0)); wash(c, fc, '#d79a44', '#8a5418', 1,1.4);
for (const k of [-1,1]) { c.fillStyle = BLK; c.beginPath(); c.ellipse(FACE.x+6*k, FACE.y+14,4.6,5.6,0,0, TAU); c.fill(); }
ink(c, [[FACE.x-3, FACE.y-14],[FACE.x-5, FACE.y+4]],2.4,1,0.1, '#8a5418'); ink(c, [[FACE.x+3, FACE.y-14],[FACE.x+5, FACE.y+4]],2.4,2,0.1, '#8a5418');
c.restore(); ink(c, ell(FACE.x, FACE.y, FACE.r, FACE.r, 0,0.06,0.01,7), 1.6,8,0.3);
}
function drawDynamic(c, T) {
/* 葉片隨風擺 */
SWAY.forEach((s, i) => leaf(c, s.x, s.y, s.a+0.22*n1(T*0.45+s.ph)+0.05*n1(T*2.1+s.ph), s.len, 11, i, i % 3 ? '#5f8d49' : '#7ea35c', 1));
/* 誘殺器（甲基丁香油）：吊線、透明瓶、棉芯、瓶底的雄蠅 */
c.save(); c.translate(TRAP.x, TRAP.y); c.rotate(trapA);
c.beginPath(); c.moveTo(0,0); c.lineTo(0,44); c.strokeStyle = '#555'; c.lineWidth = 1.2; c.stroke();
c.fillStyle = '#4f7a56'; c.fillRect(-18,42,36,10);
c.fillStyle = 'rgba(214,232,236,.6)'; c.fillRect(-16,52,32,66); c.strokeStyle = '#5f7f8c'; c.lineWidth = 1.6; c.strokeRect(-16,52,32,66);
c.fillStyle = '#f2ead0'; c.fillRect(-4,54,8,26); c.strokeStyle = '#a08a62'; c.lineWidth = 0.8; c.strokeRect(-4,54,8,26);
c.fillStyle = '#2e3a3e'; c.beginPath(); c.ellipse(-16,76,3,6,0,0, TAU); c.ellipse(16,76,3,6,0,0, TAU); c.fill();
c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10,60); c.lineTo(-10,100); c.stroke();
for (const t of trapped) mfly(c, t[0], t[1], t[2],0.5,0);
c.restore();
/* 雄蠅 */
for (const m of males) mfly(c, m.x, m.y, Math.atan2(m.vy, m.vx), 0.75,0.4*Math.sin(T*40+m.ph));
/* 果皮上產卵的雌蠅（小） */
mfly(c, MF.x+30, MF.y-30,-2.4+0.08*n1(T*0.3), 0.85,0.03*n1(T*8));
/* 剖開果實裡的幼蟲；落果幼蟲爬向土裡 */
LAR.forEach(l => larva(c, l[0]+n1(T*0.1+l[3])*4, l[1]+n1(T*0.1+l[3]+9)*3, l[2]+0.3*n1(T*0.2+l[3]), 0.85, T, l[3]));
const u = 0.5+0.5*n1(T*0.05+4), q = at(LPATH, u); larva(c, q[0], q[1], q[2]+Math.PI, 0.75, T, 20);
/* 蒸氣 */
c.beginPath(); for (const s of steam) { const a = s.age*1.3+s.ph; c.moveTo(s.x+Math.cos(a)*s.r, s.y+Math.sin(a)*s.r); c.arc(s.x, s.y, s.r, a, a+4.2); }
c.strokeStyle = 'rgba(120,135,145,.4)'; c.lineWidth = 2; c.stroke();
c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); for (const s of steam) { c.moveTo(s.x+s.r*0.8, s.y); c.arc(s.x, s.y, s.r*0.8,0, TAU); } c.fill();
/* 溫度計水銀柱、讀數 */
const yt = tY(temp), hot = temp >= 46.5;
c.fillStyle = '#c2432f'; c.fillRect(TH.x-3, yt, 6, TH.bot-12-yt);
label(c, temp.toFixed(1) + ' °C', 712,493,19, { hand: true, col: hot ? '#ff6a4a' : '#e8d8a0' });
/* 計時器：30 分鐘一圈 */
const a0 = -Math.PI/2, a1 = a0+prog*TAU;
if (prog > 0) { c.fillStyle = 'rgba(194,67,47,.25)'; c.beginPath(); c.moveTo(DIAL.x, DIAL.y); c.arc(DIAL.x, DIAL.y, 21, a0, a1); c.fill(); }
c.strokeStyle = INK; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(DIAL.x, DIAL.y); c.lineTo(DIAL.x+Math.cos(a1)*20, DIAL.y+Math.sin(a1)*20); c.stroke();
c.lineCap = 'butt';
c.beginPath(); for (let i=0; i < tally; i++) { c.moveTo(690+i*6,520); c.lineTo(692+i*6,530); } c.strokeStyle = '#2f5a2f'; c.lineWidth = 1.8; c.stroke();
/* 箭頭虛線 */
ARR.forEach(P => flow(c, P.slice(0,-3), T, 22, 'rgba(164,73,47,.55)', 2,[4,14]));
/* 冷鏈：貨箱周圍的冷光 */
c.beginPath();
for (let i=0; i < 12; i++) { const k = 0.5+0.5*n1(T*0.8+i*7); if (k < 0.45) continue; const x = 906+(i*61 % 240)+n1(T*0.2+i)*8, y = 396+(i*37 % 140)+n1(T*0.25+i+3)*6, r = 3+k*5; if (x > 962 && x < 1088 && y > 446 && y < 502) continue; c.moveTo(x-r, y); c.lineTo(x+r, y); c.moveTo(x, y-r); c.lineTo(x, y+r); }
c.strokeStyle = 'rgba(90,150,200,.8)'; c.lineWidth = 1.4; c.stroke();
c.beginPath(); for (let j=0; j < 3; j++) { const y = 404+j*50; for (let x=896; x <= 1150; x += 6) { const yy = y+Math.sin(x*0.06+j)*2.5*n1(T*0.4+j); x === 896 ? c.moveTo(x, yy) : c.lineTo(x, yy); } }
c.strokeStyle = `rgba(120,170,210,${0.12+0.1*(0.5+0.5*n1(T*0.3))})`; c.lineWidth = 1.2; c.stroke();
/* B：雌蠅的腹部與翅膀（胸、頭在上面一層） */
c.save(); c.beginPath(); c.arc(IN.x, IN.y, IN.r-1,0, TAU); c.clip(); flyT(c); flyBack(c, T); c.restore();
}
return { warm: 20, step, drawStatic, drawDynamic, drawStaticFront };
});
