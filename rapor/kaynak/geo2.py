"""Lama ızgara geometrisi – müşteri DWG'sine (Lama_Izgara.DWG) göre + ara çubuk üstü yarım daire tırtık."""
import math
GAP=2.0; MARGIN=3.0
# Taşıyıcı lama 40x3: üstte 90 kanal 2,5 x 5, adım 11, uçtan 6,25
BB_L=994.0; BB_H=40.0; BS_W=2.5; BS_D=5.0; BS_P=11.0; BS_N=90
# Ara çubuk 10x2: altta kanal 3,5 x 5, adım 22,22 ; üstte yarım daire D=2,5
CB_H=10.0; CS_W=3.5; CS_D=5.0; CS_P=22.22
SER_D=2.5; SER_R=SER_D/2; SER_PER_BAY=3            # her göz arasında 3 tırtık
def bb_slots(): 
    first=(BB_L-(BS_N-1)*BS_P)/2; return [first+i*BS_P for i in range(BS_N)]
def cb_slots(L,n):
    first=(L-(n-1)*CS_P)/2; return [first+j*CS_P for j in range(n)]
def cb_serr(L,n):
    s=cb_slots(L,n); st=CS_P/(SER_PER_BAY+1)
    return [s[j]+k*st for j in range(n-1) for k in range(1,SER_PER_BAY+1)]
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
    P+=[(L,0,0),(L,CB_H,0)]
    for c in reversed(cb_serr(L,n)):
        P+=[(c+SER_R,CB_H,-1.0),(c-SER_R,CB_H,0)]      # sağdan sola, aşağı doğru yarım daire
    P+=[(0,CB_H,0)]
    return [(x0+x,y0+y,g) for x,y,g in P]
def rect(L,H,x0=0,y0=0): return [(x0,y0,0),(x0+L,y0,0),(x0+L,y0+H,0),(x0,y0+H,0)]
def to_points(P,seg=10):
    """Yayları çizgiye çevir (PDF çizimi için)."""
    out=[]
    for i,(x,y,g) in enumerate(P):
        out.append((x,y))
        if g:
            x2,y2,_=P[(i+1)%len(P)]; cx,cy=(x+x2)/2,(y+y2)/2; r=math.hypot(x2-x,y2-y)/2
            a0=math.atan2(y-cy,x-cx); sweep=-math.pi if g<0 else math.pi
            for k in range(1,seg): a=a0+sweep*k/seg; out.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return out
NB1000,NB600=45,27; NCROSS=90
PARTS={ # kod: (ad, t, boy, en, tip, adet)
 'P1':("Taşıyıcı lama 40x3 – 90 kanallı",3,994,40,'bearing',175*NB1000+5*NB600),
 'P2':("Çerçeve lama 40x3 – 1000 (1000 panel uç)",3,1000,40,'rect',175*2),
 'P3':("Çerçeve lama 40x3 – 994 (yan, her iki panel)",3,994,40,'rect',175*2+5*2),
 'P4':("Çerçeve lama 40x3 – 600 (600 panel uç)",3,600,40,'rect',5*2),
 'P5':("Ara çubuk 10x2 – 994, 45 kanal + tırtık",2,994,10,('cross',NB1000),175*NCROSS),
 'P6':("Ara çubuk 10x2 – 594, 27 kanal + tırtık",2,594,10,('cross',NB600),5*NCROSS),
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
    print(bb_slots()[0],bb_slots()[-1]); print(cb_slots(994,45)[0],cb_slots(594,27)[0],len(cb_serr(994,45)),len(cb_serr(594,27)))
    for t in (3,2):
        g,r=nest(t); print(t,r,sum(n for _,n in g),len(g))
        for s,n in g:
            import collections; print('  ',n,'x',collections.Counter(c for row in s for c in row),len(s),'sıra')
