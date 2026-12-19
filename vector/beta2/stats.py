"""Recompute all 42 comparisons from per-frame data. No timing from video."""
import math,json,sys,re
from statistics import median
from pathlib import Path
from collections import defaultdict
here=Path(__file__).resolve().parent
names=dict(port='港区前行',room='室内暴雨',bridge='桥面',range='靶场开镜',hall='售票厅交火',lobby='大厅近景')
groups=defaultdict(dict)
release=(here/'SHA256SUMS').read_text().split()[0]
refs={'d641b72':'f49b620a6a5885a3e663a23fca2488024c3b332b9b18e56fc1c053c6df2a009f',
      'ac77596':'7e52bc6b0f713db0fcc0d5301113341be50afc41b537c538145a2a3f02c5d121',
      '08654d3':'c8f0c43b297dfc3f298287332914eacde57357e7856730fb00518ff41cc45f95'}
expected={('d641b72',q,tag) for q in ('low','high') for tag in names}
expected.update([('ac77596','high','room'),('08654d3','high','port')])
for path in map(Path,[s for s in sys.argv[1:] if s!='--partial']):
 for line in path.read_text().splitlines():
  if line.startswith('COMPARE '):
   _,ref,old,new=line.split()
   assert new==release and old==refs[ref]
  if not line.startswith('DATA '):continue
  _,q,tag,k,raw=line.split(' ',4)
  a,b=json.loads(raw)
  assert len(a)==len(b)==300 and all(len(x)==len(y)==25 and x[8:]==y[8:] and x[14:16]==[640,360] for x,y in zip(a,b))
  def describe(data):
   cols=list(zip(*data))
   return [median(cols[0]),sorted(cols[0])[284],max(cols[0])]+[median(v) for v in cols[1:9]]
  group=groups[ref,q,tag]
  assert k not in group
  group[k]=[describe(a),describe(b)]
def evaluate(key):
 ref,q,tag=key
 group=groups[key];assert sorted(group)==['0','1','2']
 def center(j):return [median(v) for v in zip(*(values[j] for values in group.values()))]
 before,after=center(0),center(1)
 def cost(x,y):return [(b/a-1)*100 for a,b in zip(x[:2],y[:2])]
 rates=cost(before,after)
 budget={'d641b72':(5,10),'ac77596':(10,15),'08654d3':(15,20)}[ref]
 if ref!='d641b72':
  rates=[median(v) for v in zip(*(cost(*values) for values in group.values()))]
 passed=all(v<=b for v,b in zip(rates,budget))
 return before,after,rates,budget,passed
if __name__=='__main__':
 if '--partial' not in sys.argv:assert set(groups)==expected,expected^set(groups)
 labels=lambda key:[key[0],names[key[2]],'流畅' if key[1]=='low' else '高']
 def row(*values):print('| '+' | '.join(map(str,values))+' |')
 def heading(*labels):
  row(*labels);row(*(['---']*len(labels)))
 def f(a,b,i):return f'{a[i]:.2f} → {b[i]:.2f}'
 def pct(v):return f'{v:+.2f}%'
 print('## 三轮汇总\n')
 heading('参照','机位','画质','中位 ms','P95 ms','中位增幅','P95 增幅','预算 %','判定')
 for key in sorted(groups,reverse=True):
  a,b,d,l,ok=evaluate(key)
  row(*labels(key),f(a,b,0),f(a,b,1),*map(pct,d),' / '.join(map(str,l)),'通过' if ok else '失败')
 print('\n## 资源中位数\n')
 heading('参照','机位','画质','调用','三角形','几何','纹理','JS 堆 MiB','人数或敌方实体')
 for key in sorted(groups,reverse=True):
  a,b,*_=evaluate(key)
  row(*labels(key),*[f(a,b,i) if i==9 else f'{a[i]:g} → {b[i]:g}' for i in range(5,11)])
 print('\n## 逐轮原始统计\n')
 heading('参照','机位','画质','轮次','中位 ms','P95 ms','最慢 ms','更新和提交 ms','同步读回 ms')
 for key in sorted(groups,reverse=True):
  for k,(a,b) in groups[key].items():row(*labels(key),int(k)+1,*[f(a,b,i) for i in range(5)])
