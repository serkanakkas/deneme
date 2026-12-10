import sys; sys.path.insert(0,'/tmp/claude-0/s/287847153250/scratchpad/calc')
from geo2 import *
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A3, landscape
from reportlab.lib.units import mm
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
pdfmetrics.registerFont(TTFont('DV','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DVB','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'))
W,H=landscape(A3); PW,PH=W/mm,H/mm   # 420 x 297
OUT='/home/user/deneme/rapor/Izgara_Lazer_Kesim_Teknik_Resim.pdf'
c=canvas.Canvas(OUT,pagesize=(W,H)); c.setTitle("AISI 304 Lama Izgara - Lazer Kesim Teknik Resim (Rev.1)")
DIMC=colors.HexColor('#C00000'); TOTAL=6
def M(v): return v*mm
def line(x1,y1,x2,y2,w=0.35,col=colors.black,dash=None):
    c.saveState(); c.setStrokeColor(col); c.setLineWidth(w)
    if dash: c.setDash(*dash)
    c.line(M(x1),M(y1),M(x2),M(y2)); c.restoreState()
def poly(pts,w=0.35,fill=None,col=colors.black):
    c.saveState(); c.setStrokeColor(col); c.setLineWidth(w); p=c.beginPath(); p.moveTo(M(pts[0][0]),M(pts[0][1]))
    for x,y in pts[1:]: p.lineTo(M(x),M(y))
    p.close()
    if fill: c.setFillColor(fill)
    c.drawPath(p,stroke=1,fill=1 if fill else 0); c.restoreState()
def box(x,y,w,h,lw=0.35,fill=None,col=colors.black): poly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],lw,fill,col)
def text(x,y,s,size=3,font='DV',anchor='l',col=colors.black,rot=0):
    c.saveState(); c.setFillColor(col); c.setFont(font,size*mm/ (25.4/72*mm) * 25.4/72 if False else size/0.3528)
    c.translate(M(x),M(y)); c.rotate(rot)
    {'l':c.drawString,'c':c.drawCentredString,'r':c.drawRightString}[anchor](0,0,s); c.restoreState()
def arrow(x,y,dx,dy):
    import math
    L=2.2; a=math.atan2(dy,dx); 
    p=[(x,y),(x-L*math.cos(a-0.3),y-L*math.sin(a-0.3)),(x-L*math.cos(a+0.3),y-L*math.sin(a+0.3))]
    poly(p,0.1,DIMC,DIMC)
def dimh(x1,x2,yref,ydim,s,size=2.8):
    for x in (x1,x2): line(x,yref,x,ydim+(1.5 if ydim>yref else -1.5),0.15,DIMC)
    line(x1,ydim,x2,ydim,0.15,DIMC)
    if abs(x2-x1)>7: arrow(x2,ydim,1,0); arrow(x1,ydim,-1,0); text((x1+x2)/2,ydim+0.9,s,size,anchor='c',col=DIMC)
    else: arrow(x1,ydim,1,0); arrow(x2,ydim,-1,0); line(x2,ydim,x2+6,ydim,0.15,DIMC); text(x2+1,ydim+0.9,s,size,col=DIMC)
def dimv(y1,y2,xref,xdim,s,size=2.8):
    for y in (y1,y2): line(xref,y,xdim+(1.5 if xdim>xref else -1.5),y,0.15,DIMC)
    line(xdim,y1,xdim,y2,0.15,DIMC)
    if abs(y2-y1)>7: arrow(xdim,y2,0,1); arrow(xdim,y1,0,-1); text(xdim-0.9,(y1+y2)/2,s,size,anchor='c',col=DIMC,rot=90)
    else: arrow(xdim,y1,0,1); arrow(xdim,y2,0,-1); line(xdim,y2,xdim,y2+6,0.15,DIMC); text(xdim-0.9,y2+1,s,size,col=DIMC,rot=90)
def frame(n,title,scale):
    box(10,10,PW-20,PH-20,0.7)
    for i in range(8):   # bölge işaretleri
        x=10+(PW-20)*(i+0.5)/8; text(x,PH-8.5,str(i+1),2.5,anchor='c'); text(x,6.5,str(i+1),2.5,anchor='c')
    # antet
    x0,y0,w=PW-190,10,180
    rows=[("Proje","Paslanmaz Lama Izgara 40x3 / 22,22x11 – 175 adet 1000x1000 + 5 adet 600x1000"),
          ("Çizim",title),("Malzeme","AISI 304 (1.4301 / X5CrNi18-10) – 3 mm ve 2 mm sac, lazer kesim"),
          ("Tolerans","Panel: RAL GZ 638 (+0/−4 mm) – Kesim: ISO 2768-m – Kanal: ±0,05 mm"),
          ("Ölçek",scale),("Tarih / Sayfa",f"09.12.2026   –   Sayfa {n} / {TOTAL}")]
    h=6.2; box(x0,y0,w,h*len(rows)+8,0.6)
    text(x0+3,y0+h*len(rows)+2.3,"LAZER KESİM TEKNİK RESİM – ÖLÇÜLER mm",3.4,'DVB')
    for i,(k,v) in enumerate(reversed(rows)):
        y=y0+i*h; line(x0,y+h,x0+w,y+h,0.25); line(x0+28,y,x0+28,y+h,0.25)
        text(x0+2,y+2,k,2.6,'DVB'); text(x0+30,y+2,v,2.6 if len(v)<80 else 2.3)
def table(x,y,cols,rows,rowh=5.2,size=2.5):
    tw=sum(w for _,w in cols); n=len(rows)+1
    box(x,y-rowh*n,tw,rowh*n,0.5); box(x,y-rowh,tw,rowh,0.5,colors.HexColor('#DDE4EE'))
    cx=x
    for hd,w in cols:
        text(cx+1.2,y-rowh+1.6,hd,size,'DVB'); cx+=w; line(cx,y,cx,y-rowh*n,0.25)
    for i,r in enumerate(rows):
        yy=y-rowh*(i+2); line(x,yy+rowh,x+tw,yy+rowh,0.2); cx=x
        for (hd,w),v in zip(cols,r): text(cx+1.2,yy+1.6,str(v),size); cx+=w
def notes(x,y,lines,size=2.6,title="NOTLAR"):
    text(x,y,title,3,'DVB')
    for i,s in enumerate(lines): text(x,y-5-i*4.3,s,size)

# ============ SAYFA 1: 1000x1000 montaj ============
def pl(P,ox,oy,s,lw=0.3,fill=None):
    poly([(ox+x*s,oy+y*s) for x,y in to_points(P)],lw,fill)
BLUE=colors.HexColor('#2F4F7F'); GREY=colors.HexColor('#BBBBBB')
def fmt(v): return (f"{v:.2f}".rstrip('0').rstrip(',.') if abs(v-round(v))>1e-6 else str(int(round(v)))).replace('.',',')
# ============ MONTAJ ============
def page_assembly(n,Wp,nb,pq,codes,title):
    cross,endf,sidef=codes
    frame(n,title,"Plan 1:5 – Kesitler 3:2")
    s=0.2; ox,oy=30,60; Lp=1000
    text(ox,oy+Lp*s+12,f"PLAN GÖRÜNÜŞ – {Wp} x 1000 PANEL – ÖLÇEK 1:5",3.4,'DVB')
    inner=Wp-6; bx=[3+c for c in cb_slots(inner,nb)]
    box(ox,oy,Wp*s,Lp*s,0.5)
    for yc in bb_slots(): y=oy+(3+yc)*s; line(ox+3*s,y,ox+(Wp-3)*s,y,0.12,colors.HexColor('#555555'))
    for xc in bx: box(ox+(xc-1.5)*s,oy+3*s,3*s,994*s,0.1,BLUE,BLUE)
    box(ox,oy,Wp*s,3*s,0.2,colors.black); box(ox,oy+997*s,Wp*s,3*s,0.2,colors.black)
    box(ox,oy+3*s,3*s,994*s,0.2,colors.black); box(ox+(Wp-3)*s,oy+3*s,3*s,994*s,0.2,colors.black)
    dimh(ox,ox+Wp*s,oy,oy-8,f"{Wp} ({endf} çerçeve)")
    dimv(oy,oy+Lp*s,ox,ox-9,"1000")
    dimv(oy+3*s,oy+997*s,ox+Wp*s,ox+Wp*s+8,f"994 (P1 taşıyıcı / {sidef} çerçeve)")
    dimh(ox+bx[0]*s,ox+bx[1]*s,oy+Lp*s,oy+Lp*s+5,"22,22")
    text(245,98,"↕ Taşıyıcı yönü (açıklık) 1000 mm – plan görünüşte dikey",2.6)
    # KESİT A-A: taşıyıcı boyunca, uç bölge 2:1
    k=1.5; ax,ay=258,205; Ls=42
    text(ax-6,ay+70,"KESİT A-A (taşıyıcı boyunca) 3:2",3.2,'DVB')
    box(ax,ay,3*k,40*k,0.35,GREY)
    pts=[(ax+3*k,ay),(ax+(3+Ls)*k,ay),(ax+(3+Ls)*k,ay+40*k)]
    for c_ in [c for c in bb_slots() if c<Ls][::-1]:
        a,b=ax+(3+c_+BS_W/2)*k,ax+(3+c_-BS_W/2)*k; pts+=[(a,ay+40*k),(a,ay+35*k),(b,ay+35*k),(b,ay+40*k)]
    pts+=[(ax+3*k,ay+40*k)]; poly(pts,0.35)
    for c_ in [c for c in bb_slots() if c<Ls]: box(ax+(3+c_-1)*k,ay+35*k,2*k,5*k,0.2,BLUE)
    line(ax+(3+Ls)*k,ay-2,ax+(3+Ls)*k,ay+40*k+2,0.2,dash=(3,2))
    dimv(ay,ay+40*k,ax,ax-6,"40"); dimh(ax,ax+3*k,ay,ay-5,"3")
    s0,s1=bb_slots()[0],bb_slots()[1]
    dimh(ax+(3+s0)*k,ax+(3+s1)*k,ay+40*k,ay+40*k+6,"11")
    dimv(ay+35*k,ay+40*k,ax+(3+Ls)*k,ax+(3+Ls)*k+6,"5")
    # KESİT B-B: ara çubuk boyunca 2:1
    bx0,by=343,205; Lc=40
    text(bx0-6,by+70,"KESİT B-B (ara çubuk boyunca) 3:2",3.2,'DVB')
    box(bx0,by,3*k,40*k,0.35,GREY)  # yan çerçeve
    cs=[c for c in cb_slots(inner,nb) if c<Lc]
    for c_ in cs: box(bx0+(3+c_-1.5)*k,by,3*k,35*k,0.3,GREY)
    P=[(x,y) for x,y in to_points([p for p in crossbar(inner,nb)])]
    P=[(x,y) for x,y in P if x<=Lc]   # kırpılmış kısım
    P=P+[(Lc,CB_H),(Lc,0)] if False else P
    seg=[(x,y,g) for x,y,g in crossbar(inner,nb)]
    # basit: kısmi çubuk çiz (alt kanallar + üst tırtıklar)
    pts=[(0,0)]
    for c_ in cs: pts+=[(c_-1.75,0),(c_-1.75,5),(c_+1.75,5),(c_+1.75,0)]
    pts+=[(Lc,0),(Lc,10)]
    import math
    for c_ in [c for c in cb_serr(inner,nb) if c<Lc-2][::-1]:
        pts+=[(c_+1.25,10)]+[(c_+1.25*math.cos(a),10+1.25*math.sin(a)) for a in [-(i/10)*math.pi for i in range(1,10)]]+[(c_-1.25,10)]
    pts+=[(0,10)]
    poly([(bx0+(3+x)*k,by+(30+y)*k) for x,y in pts],0.3,colors.HexColor('#9FB6D6'))
    line(bx0+(3+Lc)*k,by-2,bx0+(3+Lc)*k,by+40*k+2,0.2,dash=(3,2))
    c0,c1=cs[0],cs[1]
    dimh(bx0+(3+c0)*k,bx0+(3+c1)*k,by,by-6,"22,22")
    dimv(by+30*k,by+40*k,bx0+(3+Lc)*k,bx0+(3+Lc)*k+6,"10")
    dimv(by,by+35*k,bx0,bx0-6,"35")
    text(bx0+10,by-14,"Üst kenar: Ø2,5 yarım daire tırtık",2.4,col=DIMC)
    rows=[("P1","Taşıyıcı lama 40x3, 90 kanal","3","994",str(nb),f"{nb*pq:,}".replace(',','.')),
          (cross,f"Ara çubuk 10x2, {nb} kanal + tırtık","2",str(inner),"90",f"{90*pq:,}".replace(',','.')),
          (endf,"Çerçeve lama 40x3 (taşıyıcı uçları)","3",str(Wp),"2",str(2*pq)),
          (sidef,"Çerçeve lama 40x3 (yanlar)","3","994","2",str(2*pq))]
    table(245,185,[("Poz",10),("Parça",56),("t",8),("Boy",12),("Ad/pnl",14),(f"Toplam ({pq} pnl)",26)],rows)
    notes(245,150,["1. Geçmeli montaj: taşıyıcı üst kanalı 2,5x5 + ara çubuk alt kanalı 3,5x5.",
        "   Ara çubuk üst yüzeyi taşıyıcı üst yüzeyi ile aynı seviyede (flush).",
        "2. Ara çubuk üst kenarı Ø2,5 yarım daire tırtıklı (kaymaz), göz başına 3 adet.",
        "3. Çerçeve lamalar tüm taşıyıcı ve ara çubuk uçlarına kaynaklanır.",
        "4. Kaynak sonrası asitleme + pasivasyon.",
        "5. Kanal ölçüleri NET ölçüdür; kerf telafisi CAM'de yapılır.",
        "6. Ölçüler müşteri çizimi Lama_Izgara.DWG'ye göredir."])
    c.showPage()
page_assembly(1,1000,45,175,("P5","P2","P3"),"MONTAJ – 1000 x 1000 LAMA IZGARA (175 adet)")
page_assembly(2,600,27,5,("P6","P4","P3"),"MONTAJ – 600 x 1000 LAMA IZGARA (5 adet)")

# ============ SAYFA 3: P1 + çerçeveler ============
frame(3,"PARÇA RESİMLERİ – 3 mm (P1…P4)","P1 1:3 – Detay 4:1 – P2…P4 1:5")
s=1/3; ox,oy=25,250
text(ox,oy+31.5,f"P1 – TAŞIYICI LAMA 40x3, 90 KANALLI – t = 3 mm – AISI 304 – {PARTS['P1'][5]:,} adet – ÖLÇEK 1:3".replace(',','.'),3.4,'DVB')
pl(bearing(),ox,oy,s)
sl=bb_slots()
dimh(ox,ox+994*s,oy,oy-8,"994"); dimv(oy,oy+40*s,ox,ox-6,"40")
dimh(ox+sl[0]*s,ox+sl[-1]*s,oy+40*s,oy+40*s+14,"89 x 11 = 979")
c.saveState(); c.setStrokeColor(DIMC); c.setLineWidth(0.3); c.circle(M(ox+20*s),M(oy+36*s),M(8)); c.restoreState()
text(ox+20*s+7,oy+36*s+7,"C",3.5,'DVB',col=DIMC)
k=4; dx,top=30,215; L=40
text(dx,top+20,"DETAY C – KANAL (üst 20 mm) – ÖLÇEK 4:1",3.2,'DVB')
pts=[(dx,top-80),(dx+L*k,top-80),(dx+L*k,top)]
for cc in [x for x in sl if x<L][::-1]:
    a,b=dx+(cc+BS_W/2)*k,dx+(cc-BS_W/2)*k; pts+=[(a,top),(a,top-BS_D*k),(b,top-BS_D*k),(b,top)]
pts+=[(dx,top)]; poly(pts,0.4)
line(dx+L*k,top-82,dx+L*k,top+2,0.2,dash=(3,2)); line(dx-2,top-80,dx+L*k+2,top-80,0.2,dash=(3,2))
dimh(dx,dx+(sl[0]-1.25)*k,top,top+7,"6,25")
dimh(dx+sl[0]*k,dx+sl[1]*k,top,top+14,"11")
dimh(dx+(sl[1]-1.25)*k,dx+(sl[1]+1.25)*k,top,top+7,"2,5")
dimv(top-BS_D*k,top,dx+L*k,dx+L*k+8,"5")
s=0.2
for code,(x,yy) in (('P2',(20,100)),('P3',(20,64)),('P4',(235,100))):
    n,t,L,Hh,tp,q=PARTS[code]
    text(x,yy+14,f"{code} – {n.upper()} – t = {t} mm – {q} adet – 1:5",2.8,'DVB')
    box(x,yy,L*s,Hh*s,0.35); dimh(x,x+L*s,yy,yy-6,str(int(L))); dimv(yy,yy+Hh*s,x+L*s,x+L*s+6,str(int(Hh)))
def parttable(x,y):
    table(x,y,[("Poz",10),("Parça",70),("t",7),("Ölçü",20),("Adet",15),("DXF dosyası",40)],
      [(k_,v[0],v[1],f"{int(v[2])} x {v[3]}",f"{v[5]:,}".replace(',','.'),f"{k_}_{v[1]}mm_{int(v[2])}x{v[3]}.dxf") for k_,v in PARTS.items()],size=2.3)
parttable(240,205)
c.showPage()

# ============ SAYFA 4: ara çubuklar ============
frame(4,"PARÇA RESİMLERİ – 2 mm ARA ÇUBUKLAR (P5, P6) – YARIM DAİRE TIRTIK","Genel 1:3 – Detay 6:1")
s=1/3
for code,(ox,oy) in (('P5',(25,255)),('P6',(25,215))):
    n,t,L,Hh,tp,q=PARTS[code]; nb=tp[1]
    text(ox,oy+18,f"{code} – {n.upper()} – t = {t} mm – AISI 304 – {q:,} adet – ÖLÇEK 1:3".replace(',','.'),3.2,'DVB')
    pl(crossbar(L,nb),ox,oy,s,0.2)
    cs=cb_slots(L,nb)
    dimh(ox,ox+L*s,oy,oy-7,str(int(L)))
    dimh(ox+cs[0]*s,ox+cs[-1]*s,oy+10*s,oy+10*s+7,f"{nb-1} x 22,22 = {fmt((nb-1)*22.22)} (alt kanal eksenleri)")
    text(ox,oy-13,f"{nb} alt kanal 3,5x5 – {len(cb_serr(L,nb))} adet Ø2,5 yarım daire",2.6)
k=6; dx,dy=25,110; Ld=50
text(dx,dy+88,"DETAY D – ARA ÇUBUK UÇ BÖLGESİ (P5 ve P6 aynı) – ÖLÇEK 6:1",3.2,'DVB')
import math
cs=cb_slots(994,45); ser=[x for x in cb_serr(994,45) if x<Ld-2]
pts=[(0,0)]
for c_ in [x for x in cs if x<Ld]: pts+=[(c_-1.75,0),(c_-1.75,5),(c_+1.75,5),(c_+1.75,0)]
pts+=[(Ld,0),(Ld,10)]
for c_ in ser[::-1]:
    pts+=[(c_+1.25,10)]+[(c_+1.25*math.cos(a),10+1.25*math.sin(a)) for a in [-(i/16)*math.pi for i in range(1,16)]]+[(c_-1.25,10)]
pts+=[(0,10)]
poly([(dx+x*k,dy+y*k) for x,y in pts],0.4)
line(dx+Ld*k,dy-3,dx+Ld*k,dy+10*k+3,0.2,dash=(3,2))
T=dy+10*k; B=dy
dimv(B,T,dx,dx-8,"10")
dimh(dx,dx+(cs[0]-1.75)*k,B,B-7,"6,41")
dimh(dx+(cs[0]-1.75)*k,dx+(cs[0]+1.75)*k,B,B-14,"3,5")
dimh(dx+cs[0]*k,dx+cs[1]*k,B,B-21,"22,22 (taşıyıcı adımı)")
dimv(B,B+5*k,dx+(cs[1]+1.75)*k,dx+(cs[1]+1.75)*k+6,"5")
st=CS_P/4
dimh(dx+cs[0]*k,dx+ser[0]*k,T,T+8,"5,555")
dimh(dx+ser[0]*k,dx+ser[1]*k,T,T+15,"5,555")
dimh(dx+(ser[2]-1.25)*k,dx+(ser[2]+1.25)*k,T,T+8,"Ø2,5")
dimv(T-1.25*k,T,dx+(ser[4]+1.25)*k+2,dx+(ser[4]+1.25)*k+10,"R1,25")
for c_ in ser: line(dx+c_*k,T-1.25*k-2,dx+c_*k,T+2,0.12,dash=(4,1.5))
for c_ in [x for x in cs if x<Ld]: line(dx+c_*k,B-2,dx+c_*k,B+5*k+2,0.12,dash=(4,1.5))
notes(25,75,["• Tırtık: yarım daire Ø2,5 (R1,25), merkez üst kenar üzerinde,",
 "  derinlik 1,25 mm. Her göz (22,22) içinde 3 adet, adım 22,22/4 = 5,555.",
 "• Tırtıklar taşıyıcı lamaların tam üstüne gelmez; taşıyıcı",
 "  ekseninden en yakın tırtık kenarına 4,3 mm (lama yüzüne 2,8 mm).",
 "• Alt kanal 3,5 x 5; taşıyıcı (3 mm) bu kanala oturur.",
 "• Kanal tabanı ile tırtık dibi arası et kalınlığı: 10 − 5 − 1,25 = 3,75 mm.",
 "• P5: 45 kanal, 132 tırtık – P6: 27 kanal, 78 tırtık.",
 "• Yaylar DXF'te gerçek yay (bulge) olarak çizilmiştir.",
 "• İnce şerit (10x2): mikro-bağlantı 0,3–0,5 mm, ısı birikimine dikkat."],2.5,"TIRTIK NOTLARI")
c.showPage()

# ============ YERLEŞİM ============
COL={'P1':'#7FA7D6','P2':'#F2B56B','P3':'#E8D27A','P4':'#9BD38F','P5':'#7FA7D6','P6':'#9BD38F'}
def page_nest(n,t):
    groups,rps=nest(t); SL,SW=SHEET[t]; Hh=40 if t==3 else 10
    tot=sum(g[1] for g in groups)
    if len(groups)<=4: s=1/16 if t==3 else 1/11; pos=[(20,272),(215,272),(20,162),(215,162)]
    else: s=1/24; pos=[(18,272),(148,272),(278,272),(18,190),(148,190),(278,190)]
    frame(n,f"PLAKA YERLEŞİMİ – {t} mm AISI 304 – {SL}x{SW} – {tot} plaka",f"1:{round(1/s)} (şematik)")
    for gi,((rows,cnt),(ox,oyt)) in enumerate(zip(groups,pos),1):
        oy=oyt-SW*s
        text(ox,oyt+4,f"Tip {gi}: {cnt} plaka – YERLESIM_{t}mm_{SL}x{SW}_Tip{gi}_x{cnt}plaka.dxf",2.3 if s<1/20 else 2.8,'DVB')
        box(ox,oy,SL*s,SW*s,0.5,colors.HexColor('#F3F3F3'))
        yy=MARGIN; cnts={}
        for row in rows:
            x=MARGIN
            for code in row:
                PL=PARTS[code][2]
                box(ox+x*s,oy+yy*s,PL*s,Hh*s,0.06,colors.HexColor(COL[code]),colors.HexColor('#1F3A5F'))
                x+=PL+GAP; cnts[code]=cnts.get(code,0)+1
            yy+=Hh+GAP
        text(ox,oy-4.5,"Plaka başına: "+", ".join(f"{k_} × {v}" for k_,v in sorted(cnts.items()))+f"  |  {len(rows)} sıra",2.4)
    notes(20,105 if len(groups)>4 else 52,[f"Kenar payı {MARGIN:g} mm, parçalar arası {GAP:g} mm. Plaka başına en fazla {rps} sıra.",
        "Parçalar plakanın uzun kenarına paralel dizilmiştir." + (" 3 mm sırası: 1000 + 994 + 994 = 2992 mm." if t==3 else " 2 mm sırası: 2 × 994 veya 3 × 594."),
        "İnce şeritlerde mikro-bağlantı kullanınız; kesim sırasını dağıtarak seçiniz.",
        "DXF katmanları: KESIM = kesilecek kontur, SAC_SINIRI ve YAZI_KESILMEZ kesilmez.",
        "DXF ölçüleri net parça ölçüsüdür; kerf telafisi CAM'de yapılır."],2.5)
    c.showPage()
page_nest(5,3); page_nest(6,2)
c.save(); print("ok")
