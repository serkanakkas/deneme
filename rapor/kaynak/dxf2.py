import sys; sys.path.insert(0,'/tmp/claude-0/s/287847153250/scratchpad/calc')
import ezdxf, os, shutil
from geo2 import *
OUT='/home/user/deneme/rapor/lazer_dxf/'
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT)
def newdoc():
    d=ezdxf.new('R2000',setup=False); d.units=ezdxf.units.MM; d.header['$INSUNITS']=4
    d.layers.add('KESIM',color=7); d.layers.add('YAZI_KESILMEZ',color=3); d.layers.add('SAC_SINIRI',color=1)
    return d
def add(m,P): m.add_lwpolyline([(x,y,0,0,g) for x,y,g in P],format='xyseb',close=True,dxfattribs={'layer':'KESIM'})
files=[]
for code,(n,t,L,H,tp,q) in PARTS.items():
    d=newdoc(); m=d.modelspace(); add(m,outline(code))
    m.add_text(f"{code} - {n} - t={t} mm - AISI 304 - {q} adet",height=4,dxfattribs={'layer':'YAZI_KESILMEZ'}).set_placement((0,-10))
    fn=OUT+f"{code}_{t}mm_{int(L)}x{int(H)}.dxf"; d.saveas(fn); files.append(fn)
for t in (3,2):
    groups,rps=nest(t); SL,SW=SHEET[t]; H=40 if t==3 else 10
    for gi,(rows,cnt) in enumerate(groups,1):
        d=newdoc(); m=d.modelspace()
        m.add_lwpolyline([(x,y) for x,y,g in rect(SL,SW)],close=True,dxfattribs={'layer':'SAC_SINIRI'})
        y=MARGIN
        for row in rows:
            x=MARGIN
            for code in row: add(m,outline(code,x,y)); x+=PARTS[code][2]+GAP
            y+=H+GAP
        m.add_text(f"{t} mm AISI 304 - {SL}x{SW} - Plaka tipi {gi} - {cnt} plaka",height=15,dxfattribs={'layer':'YAZI_KESILMEZ'}).set_placement((0,-30))
        fn=OUT+f"YERLESIM_{t}mm_{SL}x{SW}_Tip{gi}_x{cnt}plaka.dxf"; d.saveas(fn); files.append(fn)
print(len(files))
