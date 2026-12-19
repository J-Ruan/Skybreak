"""Check pair metadata and derive the review frame budget from all epochs."""
from pathlib import Path
from statistics import median
import json,sys
base=Path(sys.argv[1]);results=[]
expected='11e11c35' if base.name=='initial-cost' else 'ae4f46ae'
for mode,title in [('range','靶场'),('team','团队'),('defuse','爆破'),('royale','群岛'),('opening','团队开局')]:
 samples=[]
 for path in sorted(base.glob(mode+'-*.json')):
  pair=json.loads(path.read_text())
  if len(pair)!=2:continue
  old,new=pair['before'],pair['after']
  for key in ('players','quality','width','height','browser','renderer'):
   assert old[key]==new[key]
  group=[]
  for name,d in [('B3',old),('B4',new)]:
   assert len(d['rows'])==150 and d['html'].startswith('b0faba4d' if name=='B3' else expected)
   data=d['rows'][30:];times=sorted(r[0] for r in data)
   assert d['median']==median(times) and d['p95']==times[113]
   group.append([d['median'],d['p95']])
   peaks=d['peaks'];last=data[-1]
   results.append(f"| {title} {path.stem[-1]} | {name} | {d['median']:.2f} | {d['p95']:.2f} | {d['ai']:.3f} | {d['paths']} | {median(r[3] for r in data):g} / {peaks[0]} | {peaks[1]} | {peaks[2]} / {peaks[3]} / {peaks[4]} | {peaks[10]/1048576:.1f} | {last[8]} / {last[11]} / {last[10]:.0f} | {last[12]} |")
  samples.append([100*(y/x-1) for x,y in zip(*group)])
 if samples:
  a,b=map(median,zip(*samples))
  print(mode,len(samples),samples,round(a,2),round(b,2),'OK' if a<=5 and b<=10 else 'OVER',flush=True)
print('\n'.join(results))
