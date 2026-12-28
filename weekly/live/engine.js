/* LIVE：雙週報插圖的瀏覽器即時繪製引擎（2026-12-28 期起）。說明：/mnt/project-files/digests/即時繪製說明.md
   世界座標 1200x600（與 PNG、play.json、互動圖鑑同一套）。一個場景一個檔，用 LIVE.scene(key, factory) 註冊：
     LIVE.scene("slug", L => ({ warm: 6,                 // 開始前先模擬幾秒（海報 PNG 也用同樣秒數）
       drawStatic(c) {}, step(dt, T) {}, drawDynamic(c, T) {},   // 必要：靜態層（會快取）、模擬、每幀動態層
       drawStaticFront(c) {}, drawDynamicFront(c, T) {},        // 選用：蓋在動態層上面的第二組靜態／動態層
       onplay(T) {} }));                                         // 選用：每次按播放時呼叫
   L 是本引擎（筆刷、水彩、亂數等工具）。畫圖函式不可呼叫 setTransform，請用 save/translate/scale/restore。 */
(function (G) {
'use strict';
if (G.LIVE) return;
const W = 1200, H = 600, TAU = Math.PI * 2, INK = '#3a2a20', PAPER = '#f3ead6';
const SERIF = '"IM Fell English","EB Garamond",Georgia,serif', HAND = '"Patrick Hand","Segoe Print",cursive';  /* 網頁已載入這兩種字型；數字用 HAND（等高數字） */

/* ---------- 亂數與雜訊（固定種子，每次畫出來都一樣） ---------- */
function rng(s) { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const NV = new Float32Array(512); { const r = rng(7); for (let i = 0; i < 512; i++) NV[i] = r() * 2 - 1; }
/* 一維平滑雜訊，-1..1 */
function n1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), a = NV[i & 511]; return a + (NV[(i + 1) & 511] - a) * u; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, u) => a + (b - a) * u;

/* ---------- 筆與水彩 ---------- */
/* 鋼筆：折線變成填色緞帶；中心沿筆畫抖動，寬度像筆壓一樣兩頭細 */
function ink(c, P, w, sd, amp = 0.9, col = INK) {
  const n = P.length; if (n < 2) return;
  const L = new Float32Array(n * 2), R = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const p = P[i], a = P[i ? i - 1 : 0], b = P[i < n - 1 ? i + 1 : i];
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, u = i / (n - 1);
    const off = n1(sd + i * 0.41) * amp;
    const hw = w * 0.5 * (0.3 + 0.7 * Math.sqrt(Math.sin(Math.PI * (0.06 + u * 0.88)))) * (0.8 + 0.45 * n1(sd * 1.3 + i * 0.23 + 91));
    const x = p[0] + nx * off, y = p[1] + ny * off;
    L[i * 2] = x + nx * hw; L[i * 2 + 1] = y + ny * hw; R[i * 2] = x - nx * hw; R[i * 2 + 1] = y - ny * hw;
  }
  c.beginPath(); c.moveTo(L[0], L[1]);
  for (let i = 1; i < n; i++) c.lineTo(L[i * 2], L[i * 2 + 1]);
  for (let i = n - 1; i >= 0; i--) c.lineTo(R[i * 2], R[i * 2 + 1]);
  c.closePath(); c.fillStyle = col; c.fill();
}
/* 橢圓上的點（可加手抖），結尾稍微重疊，像手畫閉合的圈 */
function ell(cx, cy, rx, ry, rot = 0, over = 0.06, jit = 0, sd = 0) {
  const n = Math.max(14, Math.min(90, Math.round((rx + ry) * 0.5))), P = [], cr = Math.cos(rot), sr = Math.sin(rot);
  for (let i = 0; i <= n * (1 + over); i++) {
    const t = i / n * TAU, k = 1 + jit * (0.6 * Math.sin(2 * t + sd) + 0.45 * Math.sin(3 * t + sd * 1.7) + 0.3 * Math.sin(5 * t + sd * 0.3)), x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k;
    P.push([cx + x * cr - y * sr, cy + x * sr + y * cr]);
  }
  return P;
}
/* 點列變成封閉 Path2D（可加抖動與錯位） */
function pathOf(P, jit = 0, sd = 0, dx = 0, dy = 0) {
  const p = new Path2D();
  P.forEach((q, i) => { const x = q[0] + dx + n1(sd + i * 0.3) * jit, y = q[1] + dy + n1(sd + 40 + i * 0.3) * jit; i ? p.lineTo(x, y) : p.moveTo(x, y); });
  p.closePath(); return p;
}
/* 平滑曲線取樣：控制點 → 密集點列（Catmull-Rom） */
function curve(Q, step = 6) {
  const P = [];
  for (let i = 0; i < Q.length - 1; i++) {
    const a = Q[i ? i - 1 : 0], b = Q[i], d = Q[i + 1], e = Q[i + 2 < Q.length ? i + 2 : i + 1], n = Math.max(2, Math.ceil(Math.hypot(d[0] - b[0], d[1] - b[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; P.push([0, 1].map(j => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t3))); }
  }
  P.push(Q[Q.length - 1].slice(0, 2)); return P;
}
/* 水彩：半透明填色，顏料在邊緣積一圈 */
function wash(c, path, col, edge, a = 0.8, ew = 2.4) {
  c.globalAlpha = a; c.fillStyle = col; c.fill(path);
  if (edge) { c.globalAlpha = a * 0.5; c.strokeStyle = edge; c.lineWidth = ew; c.stroke(path); }
  c.globalAlpha = 1;
}
/* 排線（裁在 path 裡） */
function hatch(c, path, box, ang, gap, w, sd, col = 'rgba(58,42,32,.55)') {
  c.save(); c.clip(path);
  const [x0, y0, x1, y1] = box, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0) / 2, dx = Math.cos(ang), dy = Math.sin(ang);
  for (let k = -R, j = 0; k <= R; k += gap, j++) {
    const px = cx - dy * k, py = cy + dx * k, P = [];
    for (let s = -R; s <= R; s += 9) P.push([px + dx * s, py + dy * s]);
    ink(c, P, w, sd + j * 3.1, 0.6, col);
  }
  c.restore();
}
/* 點描：f(r) 回傳 [x, y, 直徑] 或 null */
function stipple(c, n, f, col, sd) { const r = rng(sd); c.beginPath(); for (let i = 0; i < n; i++) { const q = f(r); if (q) { c.moveTo(q[0] + q[2] / 2, q[1]); c.arc(q[0], q[1], q[2] / 2, 0, TAU); } } c.fillStyle = col; c.fill(); }
/* 米色紙：底色＋纖維點＋淡淡的水漬 */
function paper(c, sd = 1, col = PAPER) {
  c.fillStyle = col; c.fillRect(0, 0, W, H);
  stipple(c, 1500, r => [r() * W, r() * H, 0.5 + r() * 1], 'rgba(150,120,80,.09)', sd);
  const r = rng(sd + 1); c.fillStyle = '#a88a5a'; c.globalAlpha = 0.025;
  for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(r() * W, r() * H, 90 + r() * 160, 45 + r() * 90, r() * 3, 0, TAU); c.fill(); }
  c.globalAlpha = 1;
}
/* 拉丁學名、年份等（圖內不放中文字） */
function label(c, s, x, y, size = 20, o = {}) {
  c.font = `${o.italic ? 'italic ' : ''}${size}px ${o.hand ? HAND : SERIF}`; c.fillStyle = o.col || INK;
  c.textAlign = o.align || 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y);
}
/* 圖版字母（黑底米字小方塊） */
function letter(c, s, x, y, size = 24) {
  c.fillStyle = INK; c.fillRect(x - size * 0.55, y - size * 0.55, size * 1.1, size * 1.1);
  label(c, s, x, y + 1, size * 0.9, { col: '#f6eedc' });
}
/* 手繪箭頭：沿點列畫筆線，結尾加箭頭 */
function arrow(c, P, w = 1.8, sd = 0, head = 11, col = INK) {
  ink(c, P, w, sd, 0.6, col);
  const a = P[P.length - 1], b = P[Math.max(0, P.length - 3)], t = Math.atan2(a[1] - b[1], a[0] - b[0]);
  c.beginPath(); c.moveTo(a[0] + Math.cos(t) * 2, a[1] + Math.sin(t) * 2);
  c.lineTo(a[0] - Math.cos(t - 0.38) * head, a[1] - Math.sin(t - 0.38) * head);
  c.lineTo(a[0] - Math.cos(t) * head * 0.6, a[1] - Math.sin(t) * head * 0.6);
  c.lineTo(a[0] - Math.cos(t + 0.38) * head, a[1] - Math.sin(t + 0.38) * head); c.closePath(); c.fillStyle = col; c.fill();
}
/* 沿路徑流動的虛線（生活史循環方向） */
function flow(c, P, T, speed = 30, col = 'rgba(164,73,47,.75)', w = 2.2, dash = [6, 12]) {
  c.save(); c.setLineDash(dash); c.lineDashOffset = -T * speed; c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col;
  c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.restore();
}
/* 點列上第 s（0..1，依點序）處的位置與方向 */
function at(P, s) { const f = clamp(s, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, f | 0), u = f - i, a = P[i], b = P[i + 1]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; }

/* ---------- 場景登錄 ---------- */
const scenes = {};
function scene(key, f) { scenes[key] = f; }
function make(key, o) {
  const f = scenes[key]; if (!f) throw new Error('LIVE: 沒有場景 ' + key);
  const S = typeof f === 'function' ? f(L, o || {}) : f;
  let T = 0; const n = Math.round((o && o.seconds != null ? o.seconds : S.warm != null ? S.warm : 6) * 30);
  S._adv = dt => { T += dt; if (S.step) S.step(dt, T); return T; };
  for (let i = 0; i < n; i++) S._adv(1 / 30);
  S._T = () => T;
  return S;
}
function layers(S, c, T, back, front) {  /* back/front：已畫好的快取，或 null 表示直接畫 */
  back ? back() : S.drawStatic && S.drawStatic(c);
  if (S.drawDynamic) S.drawDynamic(c, T);
  if (S.drawStaticFront) front ? front() : S.drawStaticFront(c);
  if (S.drawDynamicFront) S.drawDynamicFront(c, T);
}

/* 單張靜態圖（snapshot.js 用）：模擬 seconds 秒後畫一張 width 寬的圖，回傳 canvas */
function still(key, o = {}) {
  const S = make(key, o), w = o.width || W, k = w / W, cv = document.createElement('canvas');
  cv.width = w; cv.height = Math.round(H * k);
  const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = S.bg || PAPER; c.fillRect(0, 0, W, H);
  layers(S, c, S._T());
  return cv;
}

/* ---------- 掛到網頁上的 canvas：縮放、平移、快取、播放迴圈 ---------- */
function mount(cv, key, o = {}) {
  const S = make(key), ctx = cv.getContext('2d'), bg = S.bg || PAPER;
  const back = document.createElement('canvas'), front = S.drawStaticFront ? document.createElement('canvas') : null;
  let cssW = 0, cssH = 0, dpr = 1, fitS = 1, V = { s: 1, ox: 0, oy: 0 }, cacheV = null, cTimer = 0;
  let playing = false, visible = true, locked = false, raf = 0, last = 0, dead = false, T = S._T(), ms = 0;
  const world = c => c.setTransform(dpr * V.s, 0, 0, dpr * V.s, dpr * V.ox, dpr * V.oy);
  const zoomed = () => V.s > fitS * 1.01;
  function rebuild() {
    if (!cssW) return;
    for (const [cn, fn] of [[back, S.drawStatic], [front, S.drawStaticFront]]) {
      if (!cn || !fn) continue;
      cn.width = cv.width; cn.height = cv.height; const c = cn.getContext('2d'); world(c); fn.call(S, c);
    }
    cacheV = { s: V.s, ox: V.ox, oy: V.oy };
  }
  function invalidate() { clearTimeout(cTimer); cTimer = setTimeout(() => { if (!dead) { rebuild(); schedule(); } }, 140); }
  function blit(img) { const k = V.s / cacheV.s; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(img, dpr * (V.ox - cacheV.ox * k), dpr * (V.oy - cacheV.oy * k), img.width * k, img.height * k); }
  function render() {
    if (!cacheV) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = bg; ctx.fillRect(0, 0, cv.width, cv.height);
    layers(S, ctx, T, () => { blit(back); world(ctx); }, front && (() => { blit(front); world(ctx); }));
    world(ctx);
  }
  function tick(now) {
    raf = 0; if (dead) return;
    const run = playing && visible;
    if (run) { T = S._adv(Math.min(0.05, Math.max(0, (now - last) / 1000))); last = now; }
    const t0 = performance.now(); world(ctx); render(); ms = ms ? ms * 0.9 + (performance.now() - t0) * 0.1 : performance.now() - t0;
    if (run) schedule();
  }
  function schedule() { if (!raf && !dead) raf = requestAnimationFrame(tick); }
  function clampV() {
    const fw = W * V.s, fh = H * V.s;
    V.ox = fw <= cssW ? (cssW - fw) / 2 : clamp(V.ox, cssW - fw, 0);
    V.oy = fh <= cssH ? (cssH - fh) / 2 : clamp(V.oy, cssH - fh, 0);
    cv.style.touchAction = locked ? 'manipulation' : zoomed() ? 'none' : 'pan-y';
    cv.style.cursor = locked ? '' : zoomed() ? 'grab' : '';
    if (o.onview) o.onview(zoomed());
  }
  function fit() { V = { s: fitS, ox: 0, oy: 0 }; clampV(); }
  function zoomAt(f, x, y) { const s0 = V.s; V.s = clamp(V.s * f, fitS, fitS * 6); const k = V.s / s0; V.ox = x - (x - V.ox) * k; V.oy = y - (y - V.oy) * k; clampV(); invalidate(); schedule(); }
  function resize() {
    const w = cv.clientWidth, h = cv.clientHeight; if (w < 2 || h < 2) return;
    const was = fitS, wasZ = zoomed(); cssW = w; cssH = h; dpr = Math.min(o.maxDpr || 2, G.devicePixelRatio || 1);
    cv.width = Math.round(cssW * dpr); cv.height = Math.round(cssH * dpr);
    fitS = Math.min(cssW / W, cssH / H);
    if (!wasZ || locked || V.s < fitS || Math.abs(V.s - was) < 1e-6) fit(); else clampV();
    rebuild(); schedule();
  }
  const ro = new ResizeObserver(resize); ro.observe(cv);
  const io = new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting && !document.hidden; last = performance.now(); schedule(); }); io.observe(cv);
  const onVis = () => { visible = !document.hidden; last = performance.now(); schedule(); };
  document.addEventListener('visibilitychange', onVis);
  /* 指標：放大後拖曳平移；兩指縮放；Ctrl／⌘＋滾輪或觸控板捏合縮放（已放大時一般滾輪也縮放）；連點兩下放大／回全圖 */
  const pts = new Map(); let pinch = null;
  const xy = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cssW / r.width, (e.clientY - r.top) * cssH / r.height]; };
  cv.addEventListener('pointerdown', e => {
    if (locked) return;
    pts.set(e.pointerId, xy(e));
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); }
    if (zoomed() || pts.size === 2) { try { cv.setPointerCapture(e.pointerId); } catch (_) {} if (zoomed()) cv.style.cursor = 'grabbing'; }
  });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p || locked) return;
    const q = xy(e); pts.set(e.pointerId, q);
    if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch = d; }
    else if (pts.size === 1 && zoomed()) { V.ox += q[0] - p[0]; V.oy += q[1] - p[1]; clampV(); invalidate(); schedule(); }
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!locked) cv.style.cursor = zoomed() ? 'grab' : ''; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => {
    if (locked || !(e.ctrlKey || e.metaKey || zoomed())) return;
    e.preventDefault(); const q = xy(e), d = e.deltaY * (e.deltaMode ? 40 : 1);
    zoomAt(Math.exp(-d * (e.ctrlKey ? 0.01 : 0.0015)), q[0], q[1]);
  }, { passive: false });
  cv.addEventListener('dblclick', e => { if (locked) return; e.preventDefault(); if (zoomed()) { fit(); invalidate(); schedule(); } else { const q = xy(e); zoomAt(2.5, q[0], q[1]); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!dead && cssW) { rebuild(); schedule(); } });
  resize();
  return {
    play() { if (S.onplay) S.onplay(T); playing = true; last = performance.now(); schedule(); },
    pause() { playing = false; schedule(); },
    get playing() { return playing; },
    get zoomed() { return zoomed(); },
    get T() { return T; },
    get ms() { return ms; },  /* 每幀繪製時間（毫秒，平滑過） */
    get view() { return { s: V.s / fitS, ox: V.ox, oy: V.oy }; },  /* s：相對全圖的倍率 */
    fit() { fit(); rebuild(); schedule(); },
    /* 互動圖鑑打開時鎖住：回到全圖、停用縮放平移，讓標記與找找看的點擊對得上 */
    lock(b) { locked = !!b; pts.clear(); pinch = null; if (locked && zoomed()) { fit(); rebuild(); } else clampV(); schedule(); },
    step(s) { for (let i = 0; i < Math.round(s * 30); i++) T = S._adv(1 / 30); schedule(); },
    zoom(f, x, y) { zoomAt(f, x == null ? cssW / 2 : x, y == null ? cssH / 2 : y); },
    destroy() { dead = true; playing = false; ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', onVis); if (raf) cancelAnimationFrame(raf); }
  };
}

const L = { W, H, TAU, INK, PAPER, SERIF, HAND, rng, n1, clamp, lerp, ink, ell, pathOf, curve, wash, hatch, stipple, paper, label, letter, arrow, flow, at, scene, scenes, mount, still };
G.LIVE = L;
})(window);
