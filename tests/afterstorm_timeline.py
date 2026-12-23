"""Decompose the three failed stages. Use exactly the same event clocks, keep every pair.
The first/detection split includes the harness. No causality inferred from individual spans."""
import csv,json,statistics
from pathlib import Path
R=Path('docs/reports/afterstorm')
rows=[['参考','输入','样本','准备到清单','清单到录完','其中清单到练习点击','练习点击到场景点击','场景点击到录完','暖背包分发前','分发到第二帧','准备到录完','暖背包全程','HTML']]
for k in ('394','px','Skybreak'):
 for speed in ('raf','rapid'):
  for side in ('before','after'):
   samples=[]
   for i in range(3):
    f=f'{side}-{i}'
    d=json.loads((R/'native'/k/'response'/speed/(f+'.json')).read_text())
    def ev(name):
     return [e for e in d['events'] if e[0] in ('click','keydown') and e[1]==name]
    plan=next(m[1]for m in d['marks']if m[0]=='plan')
    tap=ev('start')[0][2];opened=d['outfitAt']
    b=ev('b')[1]
    extra=['']*3
    if ev('practice') and ev('scenario'):
     p=ev('practice')[0][2];s=ev('scenario')[0][2]
     extra=[p-opened,s-p,plan-s]
     assert abs(sum(extra)-(plan-opened))<1e-5
    item=[opened-tap,plan-opened,*extra,b[3]-b[2],b[5]-b[3],plan-tap,b[5]-b[2]]
    samples.append(item)
    rows.append([k,speed,f,*item,d['html']])
   print(k,speed,side,*(round(statistics.median(c),1) if '' not in c else '-' for c in zip(*samples)))
assert len(rows)==37
with (R/'segments.csv').open('x',encoding='utf-8-sig',newline='') as f:
 csv.writer(f,lineterminator='\n').writerows(rows)
