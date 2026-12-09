import sys; sys.path.insert(0,'/tmp/claude-0/s/287847153250/scratchpad/calc')
from geo import *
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
c=canvas.Canvas(OUT,pagesize=(W,H)); c.setTitle("AISI 304 Pres Izgara - Lazer Kesim Teknik Resim")
DIMC=colors.HexColor('#C00000'); TOTAL=5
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
    rows=[("Proje","Paslanmaz Pres Izgara 3x40 / 22x11 – 175 adet 1000x1000 + 5 adet 600x1000"),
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
def assembly(Wd,nb,ncross_len,code_cross,code_band,ox,oy,s):
    """Plan görünüş: taşıyıcılar dikey (Y=1000 yönü), ara çubuklar yatay."""
    Lp=BB_L+6  # 996 toplam
    pitch=(Wd-3)/(nb-1)
    box(ox,oy,Wd*s,Lp*s,0.5)
    for j in range(N_SLOT):
        y=oy+(3+slots()[j])*s; line(ox,y,ox+Wd*s,y,0.12,colors.HexColor('#555555'))
    for i in range(nb):
        x=ox+(i*pitch)*s; box(x,oy+3*s,3*s,BB_L*s,0.15,colors.HexColor('#2F4F7F'),colors.HexColor('#2F4F7F'))
    for yb in (0,Lp-3): box(ox,oy+yb*s,Wd*s,3*s,0.2,colors.black)
    return pitch
def page_assembly(n,Wd,nb,pq,cross,band,title):
    frame(n,title,"Plan 1:5 – Kesitler 3:2")
    s=0.2; ox,oy=30,60
    text(ox,oy+996*s+12,f"PLAN GÖRÜNÜŞ – {int(Wd)+4} x 1000 PANEL (nominal) – ÖLÇEK 1:5",3.4,'DVB')
    pitch=assembly(Wd,nb,Wd,cross,band,ox,oy,s)
    dimh(ox,ox+Wd*s,oy,oy-8,f"{int(Wd)} (ara çubuk / çerçeve boyu)")
    dimv(oy,oy+996*s,ox,ox-9,"996 (toplam)")
    dimv(oy+3*s,oy+993*s,ox+Wd*s,ox+Wd*s+8,"990 (taşıyıcı)")
    dimh(ox,ox+pitch*s,oy+996*s,oy+996*s+5,f"{pitch:.2f}".replace('.',','))
    text(245,120,f"Taşıyıcı lama P1: {nb} adet, eksen aralığı {pitch:.2f} mm".replace('.',','),2.6)
    text(245,115,f"Ara çubuk {cross}: 78 adet, eksen aralığı 12,60 mm",2.6)
    text(245,110,f"Çerçeve lama {band}: 2 adet (taşıyıcı uçlarına kaynak)",2.6)
    text(245,105,"Taşıyıcı yönü: 1000 mm (açıklık / span) ↕",2.6)
    # kesit A-A : taşıyıcı boyunca kısmi (2:1)
    k=1.5; ax,ay=255,205
    text(ax-6,ay+76,"KESİT A-A (taşıyıcı boyunca) 3:2",3.2,'DVB')
    Lshow=45
    box(ax,ay,3*k,40*k,0.4,colors.HexColor('#BBBBBB'))           # çerçeve lama kesiti
    pts=[(ax+3*k,ay),(ax+(3+Lshow)*k,ay),(ax+(3+Lshow)*k,ay+40*k)]
    for cxx in [cc for cc in slots() if cc<Lshow][::-1]:
        a,b=ax+(3+cxx+SLOT_W/2)*k,ax+(3+cxx-SLOT_W/2)*k
        pts+=[(a,ay+40*k),(a,ay+30*k),(b,ay+30*k),(b,ay+40*k)]
    pts+=[(ax+3*k,ay+40*k)]; poly(pts,0.4)
    for cxx in [cc for cc in slots() if cc<Lshow]:
        box(ax+(3+cxx-1)*k,ay+30*k,2*k,10*k,0.2,colors.HexColor('#2F4F7F'))
    line(ax+(3+Lshow)*k,ay-2,ax+(3+Lshow)*k,ay+40*k+2,0.2,dash=(3,2))
    dimv(ay,ay+40*k,ax,ax-6,"40")
    dimv(ay+30*k,ay+40*k,ax+(3+Lshow)*k,ax+(3+Lshow)*k+6,"10")
    dimh(ax,ax+3*k,ay,ay-5,"3")
    dimh(ax+3*k,ax+(3+FIRST)*k,ay,ay-12,"9,9")
    f2=slots()[1]; dimh(ax+(3+FIRST)*k,ax+(3+f2)*k,ay+40*k,ay+40*k+6,"12,6")
    # kesit B-B : taşıyıcılara dik (2:1)
    bx,by=345,205
    text(bx-6,by+76,"KESİT B-B (taşıyıcılara dik) 3:2",3.2,'DVB')
    for i in range(2):
        box(bx+i*pitch*k,by,3*k,40*k,0.35,colors.HexColor('#BBBBBB'))
    box(bx-6,by+30*k,(pitch+3)*k+14,10*k,0.35,colors.HexColor('#2F4F7F'))
    line(bx+(pitch+3)*k+8,by-2,bx+(pitch+3)*k+8,by+40*k+2,0.2,dash=(3,2)); line(bx-6,by-2,bx-6,by+40*k+2,0.2,dash=(3,2))
    dimh(bx,bx+pitch*k,by,by-6,f"{pitch:.2f}".replace('.',','))
    dimh(bx+3*k,bx+pitch*k,by+40*k,by+40*k+6,f"{pitch-3:.2f} (göz)".replace('.',','))
    dimv(by+30*k,by+40*k,bx+(pitch+3)*k+8,bx+(pitch+3)*k+14,"10")
    dimh(bx+pitch*k,bx+(pitch+3)*k,by,by-13,"3")
    # parça listesi
    rows=[("P1","Taşıyıcı lama 40x3 kanallı","3","990",str(nb),str(nb*pq)),
          (cross,"Ara çubuk 10x2","2",str(int(Wd)),"78",str(78*pq)),
          (band,"Çerçeve lama 40x3","3",str(int(Wd)),"2",str(2*pq))]
    table(245,180,[("Poz",10),("Parça",46),("t mm",10),("Boy mm",14),("Adet/pnl",16),(f"Toplam ({pq} pnl)",26)],rows)
    notes(245,155,["1. Ara çubuklar taşıyıcı kanallarına preslenir, üst yüzey düz (flush).",
        "2. Çerçeve lamalar taşıyıcı uçlarına her taşıyıcıda kaynakla birleştirilir.",
        "3. Kaynak sonrası asitleme + pasivasyon (GEBEIZT).",
        "4. Kanal genişliği 2,2 mm; pres sıkılığına göre deneme ile 2,0–2,2 ayarlanır.",
        "5. Panel toleransı RAL GZ 638: +0 / −4 mm (nominal 1000 → 996).",
        "6. Lazer kesim DXF dosyaları: rapor/lazer_dxf klasörü (1:1, mm)."])
    c.showPage()
page_assembly(1,996,45,175,"P4","P2","MONTAJ – 1000 x 1000 PRES IZGARA (175 adet)")
page_assembly(2,596,27,5,"P5","P3","MONTAJ – 600 x 1000 PRES IZGARA (5 adet)")

# ============ SAYFA 3: parça resimleri ============
frame(3,"PARÇA RESİMLERİ – LAZER KESİM (P1…P5)","P1 1:3 – Detay 4:1 – P2…P5 1:5")
s=1/3; ox,oy=25,250
text(ox,oy+31.5,"P1 – TAŞIYICI LAMA 40x3, 78 KANALLI – t = 3 mm – AISI 304 – 8.010 adet – ÖLÇEK 1:3",3.4,'DVB')
poly([(ox+x*s,oy+y*s) for x,y in bearing_outline()],0.3)
dimh(ox,ox+BB_L*s,oy,oy-8,"990")
dimv(oy,oy+40*s,ox,ox-6,"40")
dimh(ox,ox+FIRST*s,oy+40*s,oy+40*s+7,"9,9")
dimh(ox+slots()[0]*s,ox+slots()[-1]*s,oy+40*s,oy+40*s+14,"77 x 12,6 = 970,2")
dimh(ox+slots()[-1]*s,ox+BB_L*s,oy+40*s,oy+40*s+7,"9,9")
c.saveState(); c.setStrokeColor(DIMC); c.setLineWidth(0.3); c.circle(M(ox+25*s),M(oy+35*s),M(9)); c.restoreState()
text(ox+25*s+8,oy+35*s+8,"C",3.5,'DVB',col=DIMC)
# detay C 5:1
k=4; dx,dy=30,135
text(dx,dy+98,"DETAY C – KANAL ÖLÇÜLERİ (üst 20 mm) – ÖLÇEK 4:1",3.2,'DVB')
L=36; pts=[(dx,dy),(dx+L*k,dy),(dx+L*k,dy+40*k*0+50)]
top=dy+80
pts=[(dx,top-80),(dx+L*k,top-80),(dx+L*k,top)]
for cc in [x for x in slots() if x<L][::-1]:
    a,b=dx+(cc+SLOT_W/2)*k,dx+(cc-SLOT_W/2)*k; pts+=[(a,top),(a,top-SLOT_D*k),(b,top-SLOT_D*k),(b,top)]
pts+=[(dx,top)]; poly(pts,0.4)
line(dx+L*k,top-82,dx+L*k,top+2,0.2,dash=(3,2)); line(dx-2,top-80,dx+L*k+2,top-80,0.2,dash=(3,2)); text(dx+L*k/2,top-86,'(kırık çizgi – lama devam eder, toplam yükseklik 40)',2.4,anchor='c')
s0,s1=slots()[0],slots()[1]
dimh(dx,dx+s0*k,top,top+7,"9,9 (eksen)")
dimh(dx+s0*k,dx+s1*k,top,top+14,"12,6")
dimh(dx+(s1-1.1)*k,dx+(s1+1.1)*k,top,top+7,"2,2")
dimv(top-SLOT_D*k,top,dx+L*k,dx+L*k+8,"10 (kanal derinliği)")
text(240,150,"Kanal köşeleri keskin (R ≤ 0,2, lazer ışın yarıçapı).",2.6)
text(240,145,"Kanal dibi düz; kesim yönü: kanallar önce, dış kontur en son.",2.6)
text(240,140,"Kerf telafisi CAM'de: kanal NET 2,2 mm ölçülecek.",2.6)
# P2..P5
s=0.2; y=100
for code in ('P2','P3','P4','P5'):
    n,t,L,Hh,sl,q=PARTS[code]
    x=235 if code in ('P3','P5') else 20
    if code in('P4','P5') and x==20: pass
    yy=y if code in ('P2','P3') else y-32
    text(x,yy+16,f"{code} – {n.upper()} – t = {t} mm – {q:,} adet – ÖLÇEK 1:5".replace(',','.'),3,'DVB')
    box(x,yy,L*s,Hh*s,0.35)
    dimh(x,x+L*s,yy,yy-6,str(int(L))); dimv(yy,yy+Hh*s,x+L*s,x+L*s+6,str(int(Hh)))
table(240,205,[("Poz",11),("Parça",62),("t",8),("Ölçü mm",22),("Adet",16),("DXF dosyası",45)],
  [(k,v[0],v[1],f"{int(v[2])} x {v[3]}",f"{v[5]:,}".replace(',','.'),f"{k}_{v[1]}mm_{int(v[2])}x{v[3]}.dxf") for k,v in PARTS.items()],size=2.3)
c.showPage()

# ============ SAYFA 4-5: yerleşim ============
def page_nest(n,t):
    groups,rps=nest_rows(t); SL,SW=SHEET[t]; Hh=40 if t==3 else 10
    frame(n,f"PLAKA YERLEŞİMİ – {t} mm AISI 304 – {SL}x{SW} – {sum(g[1] for g in groups)} plaka","1:16 (şematik)" if t==3 else "1:11 (şematik)")
    s=1/16 if t==3 else 1/11
    tops=[(20,272),(215,272),(20,162),(215,162)]
    for gi,((rows,cnt),(ox,oyt)) in enumerate(zip(groups,tops),1):
        oy=oyt-SW*s
        text(ox,oyt+4,f"Plaka tipi {gi}: {cnt} plaka  –  DXF: YERLESIM_{t}mm_{SL}x{SW}_Tip{gi}_x{cnt}plaka.dxf",2.8,'DVB')
        box(ox,oy,SL*s,SW*s,0.5,colors.HexColor('#F3F3F3'))
        yy=MARGIN; cnts={}
        for code,k in rows:
            PL=PARTS[code][2]; x=MARGIN
            for _ in range(k):
                box(ox+x*s,oy+yy*s,PL*s,Hh*s,0.08,colors.HexColor({'P1':'#7FA7D6','P2':'#F2B56B','P3':'#9BD38F','P4':'#7FA7D6','P5':'#9BD38F'}[code]),colors.HexColor('#1F3A5F'))
                x+=PL+GAP; cnts[code]=cnts.get(code,0)+1
            yy+=Hh+GAP
        text(ox,oy-5,"Plaka başına: "+", ".join(f"{k} × {v}" for k,v in cnts.items())+f"   |   {len(rows)} sıra",2.6)
    notes(20,52,[f"Kenar payı {MARGIN:g} mm, parçalar arası {GAP:g} mm. Sıra adımı {Hh+GAP:g} mm, plaka başına {rps} sıra.",
        "Parçalar plakanın uzun kenarına paralel (hadde yönünde) dizilmiştir.",
        "İnce şeritlerde (10x2) mikro-bağlantı 0,3–0,5 mm kullanınız; ısıl çarpılmayı azaltmak için kesim sırasını atlamalı (dağıtarak) seçiniz.",
        "DXF katmanları: KESIM = kesilecek kontur, SAC_SINIRI = plaka sınırı (kesilmez), YAZI_KESILMEZ = bilgi yazısı.",
        "Kerf telafisi lazer CAM yazılımında yapılmalıdır; DXF ölçüleri net parça ölçüsüdür."],2.5)
    c.showPage()
page_nest(4,3); page_nest(5,2)
c.save(); print("ok")
