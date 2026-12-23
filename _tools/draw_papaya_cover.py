"""木瓜秀粉介殼蟲書封（手繪風）：單一不分枝樹幹、頂端一圈長葉柄掌狀深裂葉、果實貼樹幹長在葉叢下方，
果實與葉柄基部有白色棉絮狀介殼蟲群落。輸出 SVG，再由 Playwright 轉成 1200x1680 JPG。"""
import math, random, sys
random.seed(7)
W, H = 1200, 1680
INK = '#3c4f33'

def P(x, y): return f'{x:.1f},{y:.1f}'

def leaf(cx, cy, R, rot, sy, fill, vein='#e4ead0', lobes=7, spread=300, droop=0, extra=''):
    """掌狀深裂葉：lobes 片主裂片，各自再羽狀淺裂；sy 為前後透視壓扁。"""
    pts = []
    a0 = -spread / 2
    step = spread / (lobes - 1)
    def tr(x, y):
        # 葉面座標 -> 壓扁 -> 旋轉 -> 平移
        y2 = y * sy
        c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        return cx + x * c - y2 * s, cy + x * s + y2 * c
    path = []
    veins = []
    for i in range(lobes):
        th = math.radians(a0 + i * step - 90)
        L = R * (1 - 0.22 * abs(i - (lobes - 1) / 2) / ((lobes - 1) / 2)) * random.uniform(.93, 1.05)
        ux, uy = math.cos(th), math.sin(th)
        vx, vy = -uy, ux
        def lp(a, b):  # a 沿裂片軸, b 側向
            return tr(ux * a + vx * b, uy * a + vy * b)
        prof = [(.14, -.07), (.34, -.27), (.42, -.17), (.56, -.31), (.64, -.15), (.79, -.22), (.86, -.08),
                (1.0, 0), (.86, .08), (.79, .22), (.64, .15), (.56, .31), (.42, .17), (.34, .27), (.14, .07)]
        for k, (a, b) in enumerate(prof):
            j = random.uniform(-.015, .015)
            path.append(lp(a * L, (b + j) * L))
        veins.append((tr(0, 0), lp(.95 * L, 0)))
        for a, b in [(.39, .17), (.58, .19), (.80, .12)]:
            veins.append((lp(a * L * .8, 0), lp(a * L, b * L)))
            veins.append((lp(a * L * .8, 0), lp(a * L, -b * L)))
    d = 'M' + P(*path[0])
    for k in range(1, len(path)):
        x0, y0 = path[k - 1]; x1, y1 = path[k]
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        d += f' Q{P(x0, y0)} {P(mx, my)}'
    d += ' Z'
    vs = ''.join(f'<path d="M{P(*a)} L{P(*b)}" />' for a, b in veins)
    return (f'<g class="leaf">{extra}<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="2.6" stroke-linejoin="round"/>'
            f'<g stroke="{vein}" stroke-width="2" fill="none" opacity=".75">{vs}</g></g>')

def petiole(x0, y0, x1, y1, lift, w=9, col='#9cb070'):
    mx, my = (x0 + x1) / 2, min(y0, y1) - lift
    return (f'<path d="M{P(x0,y0)} Q{P(mx,my)} {P(x1,y1)}" stroke="{INK}" stroke-width="{w+5}" fill="none" stroke-linecap="round"/>'
            f'<path d="M{P(x0,y0)} Q{P(mx,my)} {P(x1,y1)}" stroke="{col}" stroke-width="{w}" fill="none" stroke-linecap="round"/>')

def fruit(x, y, ang, L, Wd, c1, c2, gid):
    """果實：基部(果梗端)在 (x,y)，往 ang 方向下垂，略呈長橢圓、果梗端較窄。"""
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    def tr(a, b): return x + a * c - b * s, y + a * s + b * c
    prof = []
    N = 40
    for k in range(N + 1):
        t = k / N
        a = t * L
        w = Wd / 2 * (math.sin(math.pi * t) ** .75) * (0.72 + 0.28 * t)
        prof.append((a, w))
    pts = [tr(a, w) for a, w in prof] + [tr(a, -w) for a, w in reversed(prof)]
    d = 'M' + ' L'.join(P(*p) for p in pts) + ' Z'
    ridges = ''.join(f'<path d="M{P(*tr(L*.08, Wd*o*.2))} Q{P(*tr(L*.5, Wd*o*.62))} {P(*tr(L*.93, Wd*o*.12))}" />' for o in (-1, -.4, .3, .9))
    hl = f'<ellipse cx="{tr(L*.45, -Wd*.18)[0]:.1f}" cy="{tr(L*.45, -Wd*.18)[1]:.1f}" rx="{L*.28:.1f}" ry="{Wd*.09:.1f}" transform="rotate({ang} {tr(L*.45,-Wd*.18)[0]:.1f} {tr(L*.45,-Wd*.18)[1]:.1f})" fill="#fff" opacity=".22"/>'
    stalk = f'<path d="M{P(*tr(-14,0))} L{P(*tr(6,0))}" stroke="{INK}" stroke-width="11" stroke-linecap="round"/><path d="M{P(*tr(-14,0))} L{P(*tr(6,0))}" stroke="#8fa35f" stroke-width="6" stroke-linecap="round"/>'
    g = (f'<linearGradient id="{gid}" gradientUnits="userSpaceOnUse" x1="{tr(0,-Wd/2)[0]:.0f}" y1="{tr(0,-Wd/2)[1]:.0f}" x2="{tr(0,Wd/2)[0]:.0f}" y2="{tr(0,Wd/2)[1]:.0f}">'
         f'<stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>')
    body = (f'{stalk}<path d="{d}" fill="url(#{gid})" stroke="{INK}" stroke-width="2.6"/>'
            f'<g stroke="{INK}" stroke-width="1.3" fill="none" opacity=".28">{ridges}</g>{hl}')
    return g, body, tr

def colony(cx, cy, rx, ry, n, seed):
    """粉介殼蟲群落：白色蠟粉蟲體＋棉絮狀卵囊。"""
    r = random.Random(seed)
    out = []
    for _ in range(max(2, n // 4)):
        x, y = cx + r.uniform(-rx, rx) * .7, cy + r.uniform(-ry, ry) * .7
        out.append(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r.uniform(12,20):.1f}" ry="{r.uniform(8,13):.1f}" fill="#fbfaf4" opacity=".85" filter="url(#fluff)"/>')
    for _ in range(n):
        a = r.uniform(0, 2 * math.pi); q = r.random() ** .6
        x, y = cx + math.cos(a) * rx * q, cy + math.sin(a) * ry * q
        rot = r.uniform(0, 180); s = r.uniform(.95, 1.6)
        out.append(f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.0f}) scale({s:.2f})">'
                   f'<ellipse rx="6.5" ry="4" fill="#f6f1e2" stroke="#b8ad8e" stroke-width=".8"/>'
                   f'<path d="M-6 0h-3M6 0h3M-4 -3.5l-2 -2M4 -3.5l2 -2M-4 3.5l-2 2M4 3.5l2 2" stroke="#efe9d8" stroke-width="1.1"/></g>')
    return ''.join(out)

defs = ['<filter id="wob"><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter>',
        '<filter id="fluff"><feGaussianBlur stdDeviation="2.2"/></filter>',
        '<filter id="soft"><feGaussianBlur stdDeviation="14"/></filter>',
        '<linearGradient id="trunk" x1="0" x2="1"><stop offset="0" stop-color="#9b8d6f"/><stop offset=".45" stop-color="#cbbd9c"/><stop offset="1" stop-color="#8e8064"/></linearGradient>']
back, front = [], []

# --- 樹幹：單一、不分枝，從畫面底部到葉叢 ---
TX, TOP = 600, 905
def tw(y): return 46 + (y - TOP) / (H - TOP) * 26
tl = [(TX - tw(y) + 3 * math.sin(y / 70), y) for y in range(TOP, H + 1, 20)]
tr_ = [(TX + tw(y) + 3 * math.sin(y / 60 + 1), y) for y in range(H, TOP - 1, -20)]
trunk = f'<path d="M{" L".join(P(*p) for p in tl + tr_)} Z" fill="url(#trunk)" stroke="{INK}" stroke-width="2.8"/>'
scars = ''
for k, y in enumerate(range(1215, H, 52)):
    w = tw(y) * .62; off = (k % 2) * 10 - 5
    scars += f'<path d="M{P(TX-w+off,y)} Q{P(TX+off,y+15)} {P(TX+w+off,y)} Q{P(TX+off,y+6)} {P(TX-w+off,y)} Z" fill="#7c6f55" opacity=".55"/>'

# --- 葉叢：從樹幹頂端長出一圈長葉柄，葉片在外圍張開 ---
crown = (TX, TOP + 5)
LEAVES = [  # 葉柄末端, 上抬, 葉半徑, 旋轉, 壓扁, 顏色, 圖層
    ((470, 690), 60, 215, -8, .42, '#7c9a5a', 'b'),
    ((745, 685), 60, 215, 9, .42, '#86a463', 'b'),
    ((330, 760), 90, 235, -20, .50, '#86a463', 'b'),
    ((880, 750), 90, 238, 18, .50, '#7f9d5c', 'b'),
    ((610, 660), 40, 190, 1, .34, '#94b06d', 'b'),
    ((215, 920), 30, 230, -30, .58, '#7c995a', 'f'),
    ((990, 905), 30, 232, 28, .58, '#86a463', 'f'),
    ((330, 1085), -20, 205, -42, .62, '#b9b46b', 'f'),   # 老葉轉黃
    ((880, 1095), -20, 205, 40, .62, '#97a85f', 'f'),
]
LC = []
for (ex, ey), lift, R, rot, sy, col, layer in LEAVES:
    tgt = back if layer == 'b' else front
    tgt.append(petiole(crown[0] + (ex - crown[0]) * .05, crown[1], ex, ey, lift, w=11))
    dx, dy = ex - crown[0], ey - crown[1]; n = math.hypot(dx, dy)
    lc = (ex + dx / n * R * .38, ey + dy / n * R * .38 * sy - R * .06)
    LC.append(lc)
    tgt.append(leaf(lc[0], lc[1], R, rot, sy, col))

# 煤煙：蜜露引起，畫在下方黃葉上
soot = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#3a3a30" opacity=".35" filter="url(#fluff)"/>'
               for x, y, rx, ry in [(LC[7][0]-30, LC[7][1]+10, 38, 15), (LC[7][0]+35, LC[7][1]-12, 24, 10), (LC[8][0]+20, LC[8][1]+14, 28, 11)])

# --- 果實：貼著樹幹，長在葉叢下方 ---
fruits_back, fruits_front = [], []
FR = [  # 基部 x, y, 角度, 長, 寬, 前後, 顏色
    (TX - 40, 950, 120, 215, 124, 'b', '#a5bd70', '#6f8f47'),
    (TX + 40, 945, 62, 218, 126, 'b', '#a0b96b', '#6a8a43'),
    (TX - 4, 965, 96, 205, 118, 'b', '#a9c074', '#728f4b'),
    (TX - 50, 1050, 114, 225, 130, 'f', '#a7bf72', '#6c8c45'),
    (TX + 50, 1045, 68, 222, 128, 'f', '#e3c46a', '#b99a3e'),   # 開始轉色
    (TX + 2, 1120, 92, 212, 124, 'f', '#9fb86a', '#678742'),
]
gid = 0
for x, y, a, L, Wd, layer, c1, c2 in FR:
    g, body, tr = fruit(x, y, a, L, Wd, c1, c2, f'fg{gid}'); gid += 1
    defs.append(g)
    col = colony(*tr(L * .16, Wd * .05), Wd * .2, Wd * .14, 11, gid) + (colony(*tr(L * .62, -Wd * .2), Wd * .12, Wd * .1, 5, gid + 50) if gid % 2 else '')
    (fruits_back if layer == 'b' else fruits_front).append(body + col)

base_col = colony(TX, TOP + 25, 40, 16, 14, 200) + colony(TX - 52, TOP - 6, 16, 8, 5, 201) + colony(TX + 54, TOP - 8, 16, 8, 5, 202)

svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}"><defs>{"".join(defs)}</defs>'
       f'<rect width="{W}" height="{H}" fill="#f2ead3"/>'
       f'<ellipse cx="600" cy="1000" rx="520" ry="380" fill="#e7e1c2" opacity=".55" filter="url(#soft)"/>'
       f'<g filter="url(#wob)">{"".join(back)}{"".join(fruits_back)}{trunk}{scars}{"".join(front)}{soot}{"".join(fruits_front)}{base_col}</g></svg>')
open(sys.argv[1], 'w').write(svg)
