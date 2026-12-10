"""Lama ızgara geometrisi – müşteri DWG'sine (Lama_Izgara.DWG) göre + ara çubuk üstü yarım daire tırtık."""
import math
GAP=2.0; MARGIN=3.0
# Taşıyıcı lama 40x3: üstte 90 kanal 2,5 x 5, adım 11, uçtan 6,25
BB_L=994.0; BB_H=40.0; BS_W=2.5; BS_D=5.0; BS_P=11.0; BS_N=90
# Ara çubuk 10x2: altta kanal 3,5 x 5, adım 22,22 ; üstte yarım daire D=2,5
CB_H=10.0; CS_W=3.5; CS_D=5.0; CS_P=22.22
WAVES_PER_BAY=7; WAVE_P=CS_P/WAVES_PER_BAY          # dalga adımı 3,174
RV=1.25; RC=WAVE_P/2-RV; WAVE_R=RV                  # çukur Ø2,5 (R1,25) – tepe R0,337
QB=math.tan(math.radians(22.5))
def bb_slots(): 
    first=(BB_L-(BS_N-1)*BS_P)/2; return [first+i*BS_P for i in range(BS_N)]
def cb_slots(L,n):
    first=(L-(n-1)*CS_P)/2; return [first+j*CS_P for j in range(n)]
def cb_wave_top(L,n):
    """Üst kenar soldan sağa (x,y,bulge): çukur = Ø2,5 içbükey yarım daire, tepe = R0,337 dışbükey;
    tepeler taşıyıcı eksenlerinde, uçlarda düz."""
    sl=cb_slots(L,n); ym=CB_H-RC; c0,cl=sl[0],sl[-1]
    P=[(0,CB_H,0),(c0,CB_H,-QB)]
    x=c0+RC; valley=True
    while True:
        w=2*RV if valley else 2*RC
        if not valley and x+2*RC>cl-RC+1e-6: break
        P.append((x,ym,1.0 if valley else -1.0)); x+=w; valley=not valley
    P+=[(x,ym,-QB),(cl,CB_H,0),(L,CB_H,0)]
    return P
def cb_valleys(L,n):
    sl=cb_slots(L,n); return [sl[0]+WAVE_P/2+WAVE_P*i for i in range(int(round((sl[-1]-sl[0])/WAVE_P)))]
# ---- konturlar: liste of (x,y,bulge) ; bulge DXF LWPOLYLINE anlamında
def bearing(x0=0,y0=0):
    P=[(0,0,0),(BB_L,0,0),(BB_L,BB_H,0)]
    for c in reversed(bb_slots()):
        a,b=c+BS_W/2,c-BS_W/2; P+=[(a,BB_H,0),(a,BB_H-BS_D,0),(b,BB_H-BS_D,0),(b,BB_H,0)]
    P+=[(0,BB_H,0)]
    return [(x0+x,y0+y,g) for x,y,g in P]
def crossbar(L,n,x0=0,y0=0):
    P=[(0,0,0)]
    for c in cb_slots(L,n):
        a,b=c-CS_W/2,c+CS_W/2; P+=[(a,0,0),(a,CS_D,0),(b,CS_D,0),(b,0,0)]
    P+=[(L,0,0)]
    T=cb_wave_top(L,n)            # ters çevir: sağdan sola, bulge işareti değişir
    for i in range(len(T)-1,0,-1):
        P.append((T[i][0],T[i][1],-T[i-1][2]))
    P.append((0,CB_H,0))
    return [(x0+x,y0+y,g) for x,y,g in P]
def rect(L,H,x0=0,y0=0): return [(x0,y0,0),(x0+L,y0,0),(x0+L,y0+H,0),(x0,y0+H,0)]
def to_points(P,seg=12):
    """Yayları çizgiye çevir (PDF çizimi için); genel bulge."""
    out=[]
    for i,(x,y,g) in enumerate(P):
        out.append((x,y))
        if g:
            x2,y2,_=P[(i+1)%len(P)]; th=4*math.atan(g); dx,dy=x2-x,y2-y; d=math.hypot(dx,dy)
            mx,my=(x+x2)/2,(y+y2)/2; h=(d/2)/math.tan(th/2); nx,ny=-dy/d,dx/d
            cx,cy=mx+h*nx,my+h*ny; r=math.hypot(x-cx,y-cy); a0=math.atan2(y-cy,x-cx)
            for k in range(1,seg): a=a0+th*k/seg; out.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return out
NB1000,NB600=45,27; NCROSS=90
PARTS={ # kod: (ad, t, boy, en, tip, adet)
 'P1':("Taşıyıcı lama 40x3 – 90 kanallı",3,994,40,'bearing',175*NB1000+5*NB600),
 'P2':("Çerçeve lama 40x3 – 1000 (1000 panel uç)",3,1000,40,'rect',175*2),
 'P3':("Çerçeve lama 40x3 – 994 (yan, her iki panel)",3,994,40,'rect',175*2+5*2),
 'P4':("Çerçeve lama 40x3 – 600 (600 panel uç)",3,600,40,'rect',5*2),
 'P5':("Ara çubuk 10x2 – 994, 45 kanal + dalga",2,994,10,('cross',NB1000),175*NCROSS),
 'P6':("Ara çubuk 10x2 – 594, 27 kanal + dalga",2,594,10,('cross',NB600),5*NCROSS),
}
def outline(code,x0=0,y0=0):
    n,t,L,H,tp,q=PARTS[code]
    if tp=='bearing': return bearing(x0,y0)
    if tp=='rect': return rect(L,H,x0,y0)
    return crossbar(L,tp[1],x0,y0)
SHEET={3:(3000,1500),2:(2000,1000)}
def nest(t):
    SL,SW=SHEET[t]; cap=SL-2*MARGIN; H=40 if t==3 else 10
    items=sorted([(PARTS[c][2],c) for c in PARTS for _ in range(PARTS[c][5]) if PARTS[c][1]==t],reverse=True)
    rows=[]
    if t==3:  # 1000 + 994 + 994 = 2992 sığar: her P2'yi iki 994'lük parça ile eşle
        p994=[c for L,c in items if L==994]; p994.sort(key=lambda c: c!='P3')
        p1000=[c for L,c in items if L==1000]
        for c in p1000: rows.append([1000+2*(GAP+994),[c,p994.pop(0),p994.pop(0)]])
        items=[(L,c) for L,c in items if L not in (994,1000)]+[(994,c) for c in p994]
        items.sort(reverse=True)
    for L,c in items:
        for r in rows:
            if r[0]+GAP+L<=cap: r[0]+=GAP+L; r[1].append(c); break
        else: rows.append([L,[c]])
    rows=[tuple(r[1]) for r in rows]
    rps=int((SW-2*MARGIN+GAP)//(H+GAP))
    sheets=[tuple(rows[i:i+rps]) for i in range(0,len(rows),rps)]
    groups=[]
    for s in sheets:
        if groups and groups[-1][0]==s: groups[-1][1]+=1
        else: groups.append([s,1])
    return groups,rps
if __name__=='__main__':
    print(bb_slots()[0],bb_slots()[-1]); print(cb_slots(994,45)[0],len(cb_valleys(994,45)),len(cb_valleys(594,27)),WAVE_P,RC)
    pts=to_points(crossbar(994,45)); print(min(p[1] for p in pts if p[1]>6),max(p[1] for p in pts),len(pts))
    for t in (3,2):
        g,r=nest(t); print(t,r,sum(n for _,n in g),len(g))
        for s,n in g:
            import collections; print('  ',n,'x',collections.Counter(c for row in s for c in row),len(s),'sıra')
