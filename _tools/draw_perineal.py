import math, random
INK='#5b4636'; PAPER='#fbf6ea'
def wob(pts, r):
    out=[]
    for x,y in pts: out.append((x+r.uniform(-.6,.6), y+r.uniform(-.6,.6)))
    return out
def path(pts): return 'M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in pts)
def arc(cx,cy,rx,ry,a0,a1,n=60,sq=0,wave=0,ph=0):
    pts=[]
    for i in range(n+1):
        t=math.radians(a0+(a1-a0)*i/n)
        c,s=math.cos(t),math.sin(t)
        # squarish: superellipse
        if sq: 
            e=2/(2+sq); c=math.copysign(abs(c)**e,c); s=math.copysign(abs(s)**e,s)
        w=wave*math.sin(i*0.9+ph)
        pts.append((cx+(rx+w)*c, cy-(ry+w)*s))
    return pts
def svg(kind, seed):
    r=random.Random(seed); W=H=260; cx,cy=130,162
    el=[f'<rect x="4" y="4" width="252" height="252" rx="18" fill="{PAPER}" stroke="#d8cdb6"/>']
    lines=[]
    # ventral striae (below): shallow arcs under vulva
    for k in range(5):
        ry=18+k*9; rx=48+k*13
        lines.append(arc(cx,cy+6,rx,ry,190,350,wave=0.8 if kind in('inc','are') else .3,ph=k))
    # dorsal striae
    for k in range(8 if kind=='inc' else 9):
        if kind=='inc':   # high squarish arch, wavy, forked
            pts=arc(cx,cy-6,38+k*10,28+k*11.5,6,174,sq=2.5,wave=1.6,ph=k*1.3)
        elif kind=='jav': # rounded arch, interrupted by lateral lines
            pts=arc(cx,cy-6,40+k*10,26+k*8,14,166,wave=.5,ph=k)
        elif kind=='are': # low rounded arch with shoulders
            a=arc(cx,cy-6,42+k*10,16+k*5.5,6,174,wave=.9,ph=k)
            pts=[]
            for (x,y) in a:
                d=abs(x-cx)/(42+k*10)
                bump=-9*math.exp(-((d-.62)/.12)**2) if k>1 else 0   # shoulders
                pts.append((x,y+bump))
        else:             # hapla rounded, fine
            pts=arc(cx,cy-6,40+k*10,30+k*9,8,172,wave=.3,ph=k)
        lines.append(pts)
    for pts in lines:
        el.append(f'<path d="{path(wob(pts,r))}" fill="none" stroke="{INK}" stroke-width="1.6" stroke-linecap="round" opacity=".85"/>')
    if kind=='inc':  # forks
        for k in (3,5,7):
            x=cx+r.choice([-1,1])*(22+k*5); y=cy-36-k*10
            el.append(f'<path d="M{x:.0f},{y:.0f} l8,-6 M{x:.0f},{y:.0f} l9,2" stroke="{INK}" stroke-width="1.4" fill="none"/>')
    if kind=='jav':  # distinct lateral lines both sides
        for s in (-1,1):
            el.append(f'<path d="M{cx+s*34},{cy-4} C{cx+s*70},{cy-10} {cx+s*100},{cy-14} {cx+s*124},{cy-18}" stroke="#a23b2a" stroke-width="3" fill="none" stroke-linecap="round"/>')
            # clear striae across lateral band
            el.append(f'<path d="M{cx+s*40},{cy-2} C{cx+s*72},{cy-8} {cx+s*100},{cy-12} {cx+s*122},{cy-16}" stroke="{PAPER}" stroke-width="7" fill="none" opacity=".9"/>')
            el.append(f'<path d="M{cx+s*34},{cy-4} C{cx+s*70},{cy-10} {cx+s*100},{cy-14} {cx+s*124},{cy-18}" stroke="#a23b2a" stroke-width="2.2" fill="none"/>')
    if kind=='hap':  # punctations near tail tip
        for i in range(26):
            a=r.uniform(0,2*math.pi); d=r.uniform(0,16)
            el.append(f'<circle cx="{cx+d*math.cos(a):.1f}" cy="{cy-38+d*math.sin(a)*.7:.1f}" r="1.7" fill="#a23b2a"/>')
    # vulva slit and anus
    el.append(f'<path d="M{cx-22},{cy+8} Q{cx},{cy+12} {cx+22},{cy+8}" stroke="{INK}" stroke-width="3" fill="none" stroke-linecap="round"/>')
    el.append(f'<circle cx="{cx}" cy="{cy-22}" r="3" fill="none" stroke="{INK}" stroke-width="2"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260" width="260" height="260">'+''.join(el)+'</svg>'
import sys
out=sys.argv[1]
for k,s in [('inc',1),('jav',2),('are',3),('hap',4)]:
    open(f'{out}/perineal-{k}.svg','w').write(svg(k,s))
