"""Localize candidate cost at matching frame numbers. Supplement only, no new score."""
from pathlib import Path
import json,csv,hashlib,sys
from statistics import median
R=Path('docs/reports/player-experience')
sha=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
dest=Path(sys.argv[1])
dest.mkdir()
def read(f):return json.loads(f.read_bytes())
def save(name,rows):
 with (dest/(name+'.csv')).open('x',encoding='utf-8-sig',newline='')as f:csv.writer(f,lineterminator='\n').writerows(rows)
def med(seq):return round(median(seq),3)
def matches(p):return p[8:13]+p[14:16]
costs=[['批次','场景','对号','侧','HTML','中位模拟ms','中位绘制含同步ms','P95帧','P95模拟ms','P95绘制含同步ms','尾部7帧模拟中值ms','尾部7帧绘制含同步中值ms','相对侧同帧总耗时差中值ms','相对侧同帧模拟差中值ms','相对侧同帧绘制含同步差中值ms','轨迹相异帧数','三角相异帧数','调用相异帧数','三角中值','调用中值','雨峰','音频秒差']]
with (R/'final.csv').open(encoding='utf-8-sig')as f: cases=list(csv.reader(f))[1:]
for group,scene,n,*_ in cases:
 assert n=='3'
 for i in range(3):
  d=read(R/'matrix/cost'/group/(scene+'-'+str(i)+'.json'))
  assert d['after']['html']==sha
  for key,other in [('before','after'),('after','before')]:
   a,b=d[key],d[other]
   x=a['rows'];y=b['rows']
   assert len(x)==len(y)==150
   rank=sorted(range(30,150),key=lambda j:x[j][0])
   high=rank[113:]
   assert len(high)==7 and x[high[0]][0]==a['p95']
   def center(data,k):return med(x[j][k] for j in data)
   paired=[med(x[j][k]-y[j][k]for j in rank)for k in [0,16,17]]
   changes=[sum(meas(x[j])!=meas(y[j]) for j in rank)for meas in [matches,lambda q:q[18],lambda q:q[3]]]
   if group.startswith('switch'):assert changes==[0,0,0],(group,scene,i,changes)
   costs.append([group,scene,i,key,a['html'],center(rank,16),center(rank,17),high[0],*[round(x[high[0]][k],3) for k in (16,17)],center(high,16),center(high,17),*paired,*changes,center(rank,18),center(rank,3),max(x[j][20] for j in rank) if len(x[0])>19 else '',round(x[-1][19]-x[30][19],3) if a.get('audible') else ''])
save('cost',costs)
for group,scene,n,*rest in cases:
 if rest[-1]!='失败':continue
 q=[r for r in costs[1:] if r[0:2]==[group,scene] and r[3]=='after']
 print(group,scene,'paired simulation',*[r[13]for r in q],'draw+wait',*[r[14]for r in q])
trace=[['试验','线程','事件','浏览器时钟ms','持续ms','距本文件首个事件ms']]
for name in ('trace','free'):
 for f in sorted((R/'native'/name).glob('*.trace.json')):
  d=read(f)
  assert d['complete']
  t0=min(z[2]for z in d['events'])
  for z in sorted(d['events'],key=lambda z:-z[3]):
   if z[3]>=100:trace.append([name+'/'+f.stem,*z,round(z[2]-t0,3)])
 print(name,len([z for z in trace if z[0].startswith(name+'/')]))
save('long',trace)
