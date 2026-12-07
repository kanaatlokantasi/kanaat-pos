import random,math
def mosque(cx,base,s):
    # central dome, half domes, two minarets
    p=[]
    w=110*s;h=60*s
    p.append(f'<rect x="{cx-w/2}" y="{base-h}" width="{w}" height="{h}"/>')
    p.append(f'<path d="M{cx-48*s} {base-h} A{48*s} {44*s} 0 0 1 {cx+48*s} {base-h}"/>')  # dome
    p.append(f'<path d="M{cx-4*s} {base-h-44*s} v-{14*s} M{cx} {base-h-60*s} l0 -{6*s}"/>')
    for d in(-1,1):
        p.append(f'<path d="M{cx+d*48*s} {base-h} A{26*s} {22*s} 0 0 {1 if d>0 else 0} {cx+d*96*s} {base-h+2*s}"/>')
        mx=cx+d*78*s
        p.append(f'<path d="M{mx-5*s} {base} V{base-170*s} L{mx} {base-205*s} L{mx+5*s} {base-170*s} V{base}"/>')
        p.append(f'<path d="M{mx-8*s} {base-120*s} h{16*s} M{mx-8*s} {base-150*s} h{16*s}"/>')
    for i in range(5):
        x=cx-w/2+12*s+i*20*s
        p.append(f'<path d="M{x} {base-12*s} v-{18*s} a{4*s} {4*s} 0 0 1 {8*s} 0 v{18*s}"/>')
    return ''.join(p)
def houses(x0,x1,base,seed):
    r=random.Random(seed);p=[];x=x0
    while x<x1:
        w=r.randint(28,56);h=r.randint(30,70)
        p.append(f'<path d="M{x} {base} V{base-h} L{x+w/2} {base-h-r.randint(8,16)} L{x+w} {base-h} V{base}"/>')
        for j in range(r.randint(1,3)):
            p.append(f'<rect x="{x+6+j*14}" y="{base-h+12}" width="7" height="10"/>')
        x+=w+r.randint(-4,6)
    return ''.join(p)
def tower(cx,base,s):
    p=[]
    # island rocks
    p.append(f'<path d="M{cx-170*s} {base+6*s} q30 -30 70 -26 q40 -20 90 -8 q50 -12 90 8 q30 6 60 26 z"/>')
    # lower building
    p.append(f'<rect x="{cx-95*s}" y="{base-70*s}" width="{120*s}" height="{55*s}"/>')
    p.append(f'<path d="M{cx-100*s} {base-70*s} h{130*s}"/>')
    for i in range(4):p.append(f'<path d="M{cx-82*s+i*28*s} {base-28*s} v-{22*s} a{6*s} {6*s} 0 0 1 {12*s} 0 v{22*s}"/>')
    # tower
    tw=46*s;th=170*s;tx=cx+30*s
    p.append(f'<rect x="{tx-tw/2}" y="{base-20*s-th}" width="{tw}" height="{th}"/>')
    for k in range(3):p.append(f'<path d="M{tx-6*s} {base-50*s-k*45*s} v-{18*s} a{6*s} {6*s} 0 0 1 {12*s} 0 v{18*s}"/>')
    gy=base-20*s-th
    p.append(f'<path d="M{tx-tw/2-10*s} {gy} h{tw+20*s} M{tx-tw/2-10*s} {gy} v-{10*s} M{tx+tw/2+10*s} {gy} v-{10*s} M{tx-tw/2-10*s} {gy-10*s} h{tw+20*s}"/>')
    lw=30*s
    p.append(f'<rect x="{tx-lw/2}" y="{gy-10*s-44*s}" width="{lw}" height="{44*s}"/>')
    p.append(f'<path d="M{tx-lw/2-4*s} {gy-54*s} Q{tx} {gy-110*s} {tx+lw/2+4*s} {gy-54*s} M{tx} {gy-96*s} v-{30*s} l{18*s} {6*s} l-{18*s} {6*s}"/>')
    return ''.join(p)
def waves(y0,y1,x0,x1,seed,step=26):
    r=random.Random(seed);p=[]
    y=y0
    while y<y1:
        x=x0+r.randint(0,60)
        while x<x1:
            L=r.randint(40,110)
            p.append(f'<path fill="none" d="M{x} {y} q{L/4} -6 {L/2} 0 t{L/2} 0"/>')
            x+=L+r.randint(30,90)
        y+=step
    return ''.join(p)
def gulls(pts):
    return ''.join(f'<path fill="none" d="M{x} {y} q{8*s} -10 {16*s} 0 q{8*s} -10 {16*s} 0"/>' for x,y,s in pts)
def scene(col,op,sw=2.2,W=1080,H=900,sun=False,bg='#f3ead8',parts='all',twb=330,tws=1.35,ms=(0.85,0.6)):
    hz=360
    g=[]
    g.append(f'<path fill="none" d="M0 {hz} C200 {hz-90} 330 {hz-60} 480 {hz-110} S820 {hz-70} 1080 {hz-120}"/>')  # hills
    if sun:g.append(f'<circle cx="780" cy="{hz-150}" r="80"/>')
    g.append(mosque(300,hz-30,ms[0]))
    g.append(mosque(850,hz-55,ms[1]))
    g.append(houses(-10,1090,hz+6,3))
    g.append(f'<path fill="none" d="M0 {hz+8} H1080"/>')
    wv=waves(hz+40,H-10,-300,1400,7,40);tw=tower(600,hz+twb,tws);gl=gulls([(180,170,1.6),(230,140,1.1),(780,120,1.4),(840,160,1),(700,90,.9)])
    body={'all':''.join(g)+wv+tw+gl,'back':''.join(g),'waves':wv,'tower':tw,'gulls':gl}[parts]
    return f'<svg viewBox="0 0 {W} {H}" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" overflow="visible"><g fill="{bg}" stroke="{col}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" opacity="{op}">{body}</g></svg>'
if __name__=='__main__':
    open('illus-test.html','w').write('<body style="margin:0;background:#f3ead8">'+scene('#6b4f2a',.9)+'</body>')
