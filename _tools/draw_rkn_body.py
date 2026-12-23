"""根瘤線蟲蟲體手繪示意圖（依文章「蟲體長什麼樣」表格的描述）：二齡幼蟲、雌成蟲、雄成蟲。"""
import math, sys
INK='#5b4636'; PAPER='#fbf6ea'; RED='#a23b2a'; FILL='#efe4cc'
def frame(w,h,body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">'
            f'<rect x="4" y="4" width="{w-8}" height="{h-8}" rx="18" fill="{PAPER}" stroke="#d8cdb6"/>{body}</svg>')
def num(x,y,n,lx,ly):
    return (f'<path d="M{lx},{ly} L{x},{y}" stroke="{RED}" stroke-width="1.5"/>'
            f'<circle cx="{x}" cy="{y}" r="13" fill="{RED}"/><text x="{x}" y="{y+5}" text-anchor="middle" font-size="15" font-family="Georgia,serif" font-weight="700" fill="#fff">{n}</text>')
def worm(pts, wfun):
    # outline of a tube along a polyline
    L=[];R=[]
    for i,(x,y) in enumerate(pts):
        a=pts[min(i+1,len(pts)-1)]; b=pts[max(i-1,0)]
        dx,dy=a[0]-b[0],a[1]-b[1]; n=math.hypot(dx,dy) or 1
        nx,ny=-dy/n,dx/n; w=wfun(i/(len(pts)-1))
        L.append((x+nx*w,y+ny*w)); R.append((x-nx*w,y-ny*w))
    P=L+R[::-1]
    return 'M'+' L'.join(f'{x:.1f},{y:.1f}' for x,y in P)+'Z'
def j2():
    # slender, slightly curved; stylet short; hyaline tail tip
    pts=[(40+i*2.6, 150+28*math.sin(i/22)) for i in range(121)]
    w=lambda t: (3.5+4*min(1,t*14)) * (1 if t<.80 else max(.08,(1-t)/.20))
    b=f'<path d="{worm(pts,w)}" fill="{FILL}" stroke="{INK}" stroke-width="1.8"/>'
    b+=f'<path d="M44,150 l16,2" stroke="{INK}" stroke-width="2.4"/>'  # stylet
    b+=f'<ellipse cx="96" cy="160" rx="7" ry="4.5" fill="none" stroke="{INK}" stroke-width="1.4"/>'  # median bulb
    tx,ty=pts[-1]; b+=f'<path d="M{pts[-12][0]:.0f},{pts[-12][1]:.0f} L{tx:.0f},{ty:.0f}" stroke="#fff" stroke-width="3" opacity=".9"/>'
    b+=num(70,95,1,52,148)+num(200,230,2,200,170)
    return frame(380,280,b)
def female():
    # pear-shaped: narrow neck + swollen body
    b=(f'<path d="M150,40 C146,40 143,48 144,62 C145,82 140,95 128,110 C90,150 82,205 110,238 '
       f'C135,265 175,265 200,238 C228,205 220,150 182,110 C170,95 165,82 166,62 C167,48 164,40 160,40 Z" '
       f'fill="{FILL}" stroke="{INK}" stroke-width="2"/>')
    b+=f'<path d="M155,44 l0,13" stroke="{INK}" stroke-width="2.2"/><circle cx="155" cy="58" r="2.2" fill="{INK}"/>'  # weak stylet knobs
    b+=f'<ellipse cx="155" cy="96" rx="8" ry="10" fill="none" stroke="{INK}" stroke-width="1.5"/>'
    b+=f'<path d="M143,250 Q155,256 167,250" stroke="{INK}" stroke-width="2.4" fill="none"/>'  # perineal area
    for k in range(3): b+=f'<path d="M{132-k*6},{244-k*6} Q155,{262+k*2} {178+k*6},{244-k*6}" stroke="{INK}" stroke-width="1" fill="none" opacity=".6"/>'
    b+=num(250,55,1,160,52)+num(270,170,2,222,170)+num(255,262,3,180,250)
    return frame(320,290,b)
def male():
    pts=[(40+i*3.0, 140-12*math.sin(i/30)) for i in range(111)]
    w=lambda t: (4+5.5*min(1,t*12)) * (1 if t<.94 else max(.55,(1-t)/.06))
    b=f'<path d="{worm(pts,w)}" fill="{FILL}" stroke="{INK}" stroke-width="1.8"/>'
    b+=f'<path d="M43,140 l20,-1" stroke="{INK}" stroke-width="2.6"/>'
    for dy in (-3.5,3.5): b+=f'<circle cx="64" cy="{139+dy:.1f}" r="3" fill="{INK}"/>'  # strong knobs
    ex,ey=pts[-1]; b+=f'<path d="M{ex-14:.0f},{ey+2:.0f} q8,8 14,2" stroke="{INK}" stroke-width="2.2" fill="none"/>'  # spicule
    b+=num(80,70,1,62,136)+num(200,215,2,200,150)
    return frame(380,260,b)
out=sys.argv[1]
for n,f in [('j2',j2),('female',female),('male',male)]: open(f'{out}/body-{n}.svg','w').write(f())
