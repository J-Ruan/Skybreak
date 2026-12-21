"""Run identical, real three-finger input across three independent opacity settings."""
from pathlib import Path
import sys,json
out=Path(sys.argv[1]);out.mkdir(parents=True)
source=Path('tests/fingers7.py').read_text()
key="pref.layout7={landscape:{hand:v}}"
assert source.count(key)==1
traces=[]
for n in [0,37,60]:
 sys.argv[1]=str(out/str(n))
 code=source.replace(key,"pref.layout7={landscape:{hand:v,alpha:"+str((100-n)/100)+"}}")
 run={}
 exec(compile(code,'tests/fingers7.py','exec'),run)
 data=run['data']
 assert len(data['rows'])==40
 traces.append([[hand,i,b[0],h[0],h[5],*a[:4]] for hand,i,b,h,a in data['rows']])
(out/'shots.json').write_text(json.dumps(traces))
assert traces[0]==traces[1]==traces[2]
