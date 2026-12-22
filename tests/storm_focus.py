"""Uninstrumented evidence only. Preserve pairs, don't combine sample medians."""
from pathlib import Path
import json,csv,hashlib,statistics
R=Path('docs/reports/afterstorm')
sha=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
def write(name,rows):
 with (R/name).open('x',encoding='utf-8-sig',newline='') as f:csv.writer(f,lineterminator='\n').writerows(rows)
def read(path):
 return json.loads((R/path).read_bytes())
def gap(a,b):return round(b-a,3)
probes=['tap','hit','tapStart','clickStart','plan','ready']
out=[['参照','对号','进入到命中','命中到按下','按下到分发','分发到写入','写入到可点','按下到写入','按下到可点','HTML']]
for v in ['old','new']:
 for i in range(3):
  d=read(f'first-click/{v}-{i}.json')
  assert not d['pilot'] and not d['delay'] and d['counts']==[1,1] and d['quality']=='auto' and not d['errors']
  assert v=='old' or d['html']==sha
  out.append([v,i,*[gap(d[a],d[b]) for a,b in zip(probes,probes[1:])],gap(d['tapStart'],d['plan']),gap(d['tapStart'],d['ready']),d['html']])
write('first-stages.csv',out)
for i in [1,4]:print(out[i][0],[statistics.median(v) for v in list(zip(*out[i:i+3]))[2:-1]])
out=[['批次','场景','对号','侧','P50','P95','模拟中位','绘制含同步中位','P95帧号','该帧模拟','该帧绘制含同步','峰值帧号','该帧耗时','该帧模拟','该帧绘制含同步','峰值声部','音频工作线程','累计超本对旧P95帧','该条件最长连续帧','最长段首帧','HTML']]
for row in list(csv.reader((R/'final.csv').open()))[1:]:
 group,scene=row[:2]
 for i in range(3):
  d=read(f'matrix/cost/{group}/{scene}-{i}.json')
  assert d['after']['html']==sha
  for side in ('before','after'):
   sample=d[side];x=sample['rows'];assert len(x)==150
   order=sorted(range(30,150),key=lambda j:x[j][0])
   j,k=order[113],order[-1]
   assert abs(x[j][0]-sample['p95'])<.101
   peak=seq=count=0
   idx=''
   for r in range(30,150):
    if x[r][0]>d['before']['p95']:
     seq+=1;count+=1
     if seq>peak:peak=seq;idx=r-peak+1
    else:seq=0
   bus=sample.get('afterSound') or {}
   out.append([group,scene,i,side,*[round(sample[m],3)for m in ('median','p95','sim','render')],j,*x[j][16:18],k,x[k][0],*x[k][16:18],bus.get('peak',''),bus.get('worklet',''),count,peak,idx,sample['html']])
assert len(out)==241
write('pair-cost.csv',out)
for r in out[1:]:
 if r[3]=='after' and r[12]>=350: print(r[:20])
