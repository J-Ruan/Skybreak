"""Validate paired raw output and calculate changes per run and across runs."""
from pathlib import Path
import statistics,math,json,sys
from statistics import median
here=Path(__file__).resolve().parent
release=(here/'SHA256SUMS').read_text().split()[0]
names=dict(port='港区前行',drive='32 人雨夜驾驶',hall='售票厅交火',jump16='16 人离机',jump32='32 人离机',final16='16 人终圈',final32='32 人终圈',room='室内暴雨',bridge='桥面高档镜像增量')
refs={'ac77596':'7e52bc6b0f713db0fcc0d5301113341be50afc41b537c538145a2a3f02c5d121',
'08654d3':'c8f0c43b297dfc3f298287332914eacde57357e7856730fb00518ff41cc45f95','control':release}
def budget(ref,q,tag):
 if ref=='control':return
 if ref=='08654d3':return (5,10) if q=='low' else (15,20)
 if tag=='port':return (-5,None) if q=='low' else None
 return (5,10) if q=='low' else (10,15)
def mark(delta,limit):
 if not limit:return '观察'
 return '超出' if any(x>y for x,y in zip(delta,limit) if y is not None) else '达到'
def summarize(rows):
 assert len(rows)==300
 cols=list(zip(*rows))
 return [median(cols[0]),sorted(cols[0])[284],max(cols[0]),*[median(c) for c in cols[3:9]]]
def stats(inputs,strict=True):
 data={}
 for path in inputs:
  ref=None
  for line in Path(path).read_text().splitlines():
   if line.startswith('COMPARE '):
    _,ref,digest,build=line.split()
    assert digest==refs[ref] and build==release
   if not line.startswith('DATA '):continue
   _,q,tag,r,s=line.split(' ',4)
   left,right=json.loads(s)
   assert ref and len(left)==len(right)==300
   assert all(len(a)==25 and a[8:]==b[8:] and a[14:16]==[640,360] and all(map(math.isfinite,a+b)) for a,b in zip(left,right))
   key=(ref,q,tag)
   assert int(r)==len(data.get(key,[]))
   a,b=summarize(left),summarize(right)
   delta=[100*(b[i]/a[i]-1) for i in (0,1)]
   data.setdefault(key,[]).append((a,b,delta))
 if strict:
  assert len(data)==19,len(data)
  for key,runs in data.items():
   ref,q,tag=key
   assert len(runs)==(3 if tag in ('port','bridge') or mark(runs[0][2],budget(*key))=='超出' else 1),key
 return data
if __name__=='__main__':
 args=[v for v in sys.argv[1:] if not v.startswith('--')]
 results=stats(args or [here/'logs/timing/perf_b15.log'],'--partial' not in sys.argv)
 print('|基线|档位与路线|轮次|中位 ms|P95 ms|最慢 ms|调用|三角形|几何|纹理|堆 MiB|存活或敌人|中位变化|P95 变化|目标|')
 print('|---|---|---|'+'---:|'*11+'---|')
 summary=[]
 for key,runs in results.items():
  ref,q,tag=key
  for i,(a,b,delta) in enumerate(runs):
   values=[f'{x:.1f} / {y:.1f}' if j in (0,1,2,7) else f'{x:g} / {y:g}' for j,(x,y) in enumerate(zip(a,b))]
   print('|'+ref+'|'+q+' '+names[tag]+'|'+str(i+1)+'|'+'|'.join(values)+f'|{delta[0]:+.2f}%|{delta[1]:+.2f}%|'+mark(delta,budget(*key))+'|')
  change=list(map(median,zip(*(r[2] for r in runs))))
  summary.append('|'+ref+'|'+q+' '+names[tag]+f'|{len(runs)}|{change[0]:+.2f}%|{change[1]:+.2f}%|'+mark(change,budget(*key))+'|')
 print('\n|参照|场景|轮次|中位变化的中位数|P95 变化的中位数|目标|\n|---|---|---:|---:|---:|---|')
 print(*summary,sep='\n')
