import sys; sys.path.insert(0,'/tmp/claude-0/s/287847153250/scratchpad/calc')
import ezdxf
from geo import *
OUT='/home/user/deneme/rapor/lazer_dxf/'
def newdoc():
    d=ezdxf.new('R2010',setup=True); d.units=ezdxf.units.MM
    d.layers.add('KESIM',color=7); d.layers.add('YAZI_KESILMEZ',color=3); d.layers.add('SAC_SINIRI',color=1)
    return d
def add(msp,pts): msp.add_lwpolyline(pts,close=True,dxfattribs={'layer':'KESIM'})
for code,(n,t,L,H,sl,q) in PARTS.items():
    d=newdoc(); m=d.modelspace(); add(m,outline(code))
    m.add_text(f"{code} - {n} - t={t} mm - AISI 304 - {q} adet",height=4,dxfattribs={'layer':'YAZI_KESILMEZ'}).set_placement((0,-10))
    d.saveas(OUT+f"{code}_{t}mm_{int(L)}x{int(H)}.dxf")
for t in (3,2):
    groups,rps=nest_rows(t); SL,SW=SHEET[t]; H=40 if t==3 else 10
    for gi,(rows,cnt) in enumerate(groups,1):
        d=newdoc(); m=d.modelspace()
        m.add_lwpolyline(rect(SL,SW),close=True,dxfattribs={'layer':'SAC_SINIRI'})
        y=MARGIN
        for code,k in rows:
            PL=PARTS[code][2]; x=MARGIN
            for _ in range(k): add(m,outline(code,x,y)); x+=PL+GAP
            y+=H+GAP
        m.add_text(f"{t} mm AISI 304 - {SL}x{SW} - Plaka tipi {gi} - {cnt} plaka kesilecek",height=15,dxfattribs={'layer':'YAZI_KESILMEZ'}).set_placement((0,-30))
        d.saveas(OUT+f"YERLESIM_{t}mm_{SL}x{SW}_Tip{gi}_x{cnt}plaka.dxf")
print('ok')
