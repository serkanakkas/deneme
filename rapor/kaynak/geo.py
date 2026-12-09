# Ortak geometri (mm)
GAP=2.0; MARGIN=3.0
SLOT_W=2.2; SLOT_D=10.0; N_SLOT=78; PITCH=12.6
BB_L=990.0; BB_H=40.0          # taşıyıcı lama (1000 mm panel yönü, çerçeveler arasında)
FIRST=(BB_L-(N_SLOT-1)*PITCH)/2  # ilk kanal ekseni = 9.9
def slots(): return [FIRST+i*PITCH for i in range(N_SLOT)]
def bearing_outline(x0=0,y0=0):
    """Kanallı taşıyıcı lama kapalı konturu (kanallar üst kenarda)."""
    pts=[(0,0),(BB_L,0),(BB_L,BB_H)]
    for c in reversed(slots()):
        a,b=c+SLOT_W/2,c-SLOT_W/2
        pts+=[(a,BB_H),(a,BB_H-SLOT_D),(b,BB_H-SLOT_D),(b,BB_H)]
    pts+=[(0,BB_H)]
    return [(x0+x,y0+y) for x,y in pts]
def rect(L,H,x0=0,y0=0): return [(x0,y0),(x0+L,y0),(x0+L,y0+H),(x0,y0+H)]
PARTS={ # kod: (ad, kalınlık, boy, en, kanallı mı, adet)
 'P1':("Taşıyıcı lama 40x3 (kanallı)",3,BB_L,40,True,175*45+5*27),
 'P2':("Çerçeve lama 40x3 - 1000 panel",3,996,40,False,175*2),
 'P3':("Çerçeve lama 40x3 - 600 panel",3,596,40,False,5*2),
 'P4':("Ara çubuk 10x2 - 1000 panel",2,996,10,False,175*78),
 'P5':("Ara çubuk 10x2 - 600 panel",2,596,10,False,5*78),
}
def outline(code,x0=0,y0=0):
    n,t,L,H,sl,q=PARTS[code]
    return bearing_outline(x0,y0) if sl else rect(L,H,x0,y0)
# Plaka yerleşimi: sıralar (her sıra = aynı en, parçalar uç uca)
SHEET={3:(3000,1500),2:(2000,1000)}
def nest_rows(t):
    L,W=SHEET[t]; usable=L-2*MARGIN
    rows=[]
    for code,(n,tt,PL,H,sl,q) in PARTS.items():
        if tt!=t: continue
        per=int((usable+GAP)//(PL+GAP)); full,rem=divmod(q,per)
        rows+= [(code,per)]*full + ([(code,rem)] if rem else [])
    H=40 if t==3 else 10
    rps=int((W-2*MARGIN+GAP)//(H+GAP))
    sheets=[tuple(rows[i:i+rps]) for i in range(0,len(rows),rps)]
    groups=[]
    for s in sheets:
        if groups and groups[-1][0]==s: groups[-1][1]+=1
        else: groups.append([s,1])
    return groups,rps
if __name__=='__main__':
    print(FIRST, slots()[-1])
    for t in (3,2):
        g,r=nest_rows(t); print(t,r,sum(n for _,n in g),[(sorted(set(s)),n) for s,n in g])
