"""Recompute the performance table from raw arrays without trusting summary lines."""
from statistics import median
from pathlib import Path
from math import ceil
import sys,json
here=Path(__file__).resolve().parent
labels=dict(port='港区步行',drive='32 人雨夜驾驶',hall='售票厅交火',jump16='16 人离机',jump32='32 人离机',final16='16 人终圈',final32='32 人终圈')
results={}
for f in sys.argv[1:] or [here/'logs/perf_b1.log']:
 for line in Path(f).read_text().splitlines():
  if not line.startswith('DATA '):continue
  _,q,tag,t,raw=line.split(' ',4)
  x,y=json.loads(raw)
  assert len(x)==len(y)==300 and all(a[8:]==b[8:] for a,b in zip(x,y))
  def summarize(rows):
   cols=list(zip(*rows))
   return [median(cols[0]),sorted(cols[0])[284],max(cols[0]),*[median(c) for c in cols[3:9]]]
  results.setdefault((q,tag),{})[int(t)]=summarize(x),summarize(y)
def delta(data):
 x,y=data
 return [(b/a-1)*100 for a,b in zip(x[:2],y[:2])]
def limit(q):return (5,10) if q=='low' else (15,20)
def exceeds(q,d):return any(x>l for x,l in zip(d,limit(q)))
print('|画质与场景|轮|中位 ms|P95 ms|最慢 ms|绘制|三角形|几何|纹理|堆 MiB|存活或敌人数|中位变化|P95 变化|预算|')
print('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|')
for (q,tag),trials in results.items():
 for t,data in trials.items():
  m,p=delta(data)
  fields=[f'{x:.1f} / {y:.1f}' if k in (0,1,2,7) else f'{x:g} / {y:g}' for k,(x,y) in enumerate(zip(*data))]
  print('|'+q+' '+labels[tag]+'|'+str(t+1)+'|'+'|'.join(fields)+f'|{m:+.1f}%|{p:+.1f}%|'+('超出' if exceeds(q,(m,p)) else '达到')+'|')
print()
for (q,tag),trials in results.items():
 if len(trials)>1:
  m,p=map(median,zip(*(delta(d) for d in trials.values())))
  print(f'- {q} {labels[tag]}，各轮相对变化取中位为 {m:+.1f}% 和 {p:+.1f}%')
 if exceeds(q,delta(trials[0])):assert len(trials)>=3
assert len(results)==14
