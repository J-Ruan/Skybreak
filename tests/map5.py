"""Draw a metric reference chart from the measured point sets and walk traces."""
from pathlib import Path
import json,sys,html
dest=Path(sys.argv[1])
items=json.loads((dest/'data/generated/73-32.json').read_text())['before']
routes=json.loads((dest/'data/routes.json').read_text())['runs']
labels=['山顶气象台','悬桥集镇','干船坞','风电场','盐田','林间营地','隧道口','灯塔副岛']
colors={'枪架':'#ffab53','工装柜':'#75c5ff','救护柜':'#ff7979','弹带箱':'#77dfaa'}
svg=['<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="910" viewBox="0 0 1100 910">','<rect width="1100" height="910" fill="#0b1921"/>']
def label(x,y,name,size=17,color='#e8f1ec'):
 svg.append(f'<text x="{x}" y="{y}" font-family="sans-serif" font-size="{size}" font-weight="600" fill="{color}">{html.escape(name)}</text>')
def point(x,z):return round(435+1.24*x,1),round(466+1.24*z,1)
def draw(x,z,r,color):
 a,b=point(x,z);svg.append(f'<circle cx="{a}" cy="{b}" r="{r}" fill="{color}" stroke="#111e26"/>')
def path(nodes,color,d=2):
 v=' '.join('%s,%s'%point(x,z)for x,z in nodes)
 svg.append(f'<polyline points="{v}" stroke="{color}" fill="none" stroke-width="{d}"/>')
label(38,39,'雾脊群岛   /   搜索点与转移路线',25)
label(652,38,'种子 73    ·    32 人    ·    地图坐标单位为米',16,'#a1c4c6')
svg.append('<rect x="38" y="69" width="794" height="794" fill="#203b3c"/><rect x="621" y="69" width="74" height="794" fill="#103149"/>')
for n in range(-300,301,100):
 path([(n,-320),(n,320)],'#425954',1);path([(-320,n),(320,n)],'#425954',1)
 a,b=point(n,n);label(a-9,883,str(n),13);label(4,b,str(n),13)
for x in [-245,-68,105,234]:path([(x,-225 if x!=234 else -115),(x,225 if x!=234 else 115)],'#546b67',7)
for z in [-222,-66,122,222]:path([(-245,z),(105,z)],'#546b67',7)
for z in [-110,110]:path([(105,z),(234,z)],'#67787b',10)
path([(150,0),(210,0)],'#326a77',6)
for k,(x,y,z),role,items in items:
 draw(x,z,3.9 if k.startswith('wild') else 4.9,colors[role])
 if '/L2/' in k:
  a,b=point(x,z);svg.append(f'<circle cx="{a}" cy="{b}" r="7.8" fill="none" stroke="white"/>')
 if k.startswith('area') and k.endswith('/L1/0'):
  n=int(k[4]);a,b=point(x,z);label(a-24,b+26,labels[n],16)
for r in routes:
 if r['seed']!=43:continue
 path([row[1:3] for row in r['trace']],'#67efe1' if r['side'] else '#ffd56c',3)
 for x,z in r['coords'][3]:draw(x,z,4,'#f593d5')
label(860,104,'物资与路线',21)
for i,(k,c) in enumerate(list(colors.items())+[('观察位','#f593d5'),('快线','#ffd56c'),('绕行','#67efe1')]):
 y=152+i*42;svg.append(f'<rect x="862" y="{y-12}" width="15" height="15" fill="{c}"/>');label(892,y,k)
for i,line in enumerate(['白环为二层物资','小点为野外补给','上北下南 · 东为副岛','底图只标主要道路','与海峡，非碰撞图','路线来自实走记录','固定视点每 0.1 秒','记录一次可见性']):label(859,493+i*31,line,16,'#b5d1d3')
label(858,836,'SKYBREAK   /   05',17,'#ffb572')
(dest/'islands.svg').write_text('\n'.join(svg+['</svg>']))
