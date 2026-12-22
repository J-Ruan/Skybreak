"""All scored samples. Diagnostics of sustained paired differences, no gate change."""
from pathlib import Path
import csv, json, hashlib, itertools, statistics
R=Path('docs/reports/player-experience-revision')
sha=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
def med(z):return round(statistics.median(z),3)
def runs(ix):
 seq=[list(g)for k,g in itertools.groupby(ix,key=lambda k:k[1]) if k]
 if not seq:return 0,'',''
 s=max(seq,key=len)
 return len(s),s[0][0],s[-1][0]
out=[['批次','场景','对号','慢于同帧数','超同帧5%帧数','最长连续超5%','首帧','末帧','同帧总差中值ms','同帧模拟差中值ms','同帧绘制与同步差中值ms','30帧区段1差ms','区段2差ms','区段3差ms','区段4差ms','最慢帧','最慢帧耗ms','最慢帧模拟ms','最慢帧绘制与同步ms','剔除同一最慢帧后P50增幅%仅查单点影响','相同轨迹帧数','相同三角帧数','同帧调用相同帧数']]
with (R/'recheck.csv').open(encoding='utf-8-sig')as f:
 for group,scene,_,_,old,_,_,now,_ in list(csv.reader(f))[1:]:
  groupRows=[]
  for i in range(3):
   data=json.loads((R/'matrix/cost'/group/f'{scene}-{i}.json').read_bytes())
   assert data['after']['html']==sha
   x,y=(data[k]['rows'] for k in ('after','before'))
   assert len(x)==len(y)==150
   ids=range(30,150)
   heavy=[(j,x[j][0]>1.05*y[j][0]) for j in ids]
   t=max(ids,key=lambda j:x[j][0])
   equal=lambda k:sum(x[j][k]==y[j][k] for j in ids)
   pair=[statistics.median(z[j][0] for j in ids if j!=t) for z in (x,y)]
   row=[group,scene,i,sum(x[j][0]>y[j][0] for j in ids),sum(int(v)for _,v in heavy),*runs(heavy),
        *[med(x[j][k]-y[j][k] for j in ids)for k in (0,16,17)],
        *[med(x[j][0]-y[j][0] for j in range(a,a+30)) for a in range(30,150,30)],
        t,x[t][0],x[t][16],x[t][17],round(100*(pair[0]/pair[1]-1),4),
        sum(x[j][8:13]+x[j][14:16]==y[j][8:13]+y[j][14:16]for j in ids),equal(18),equal(3)]
   out.append(row);groupRows.append(row)
  if now=='失败' or old=='失败':
   print(group,scene,old,now,'count, run, total, sim, draw, leave-one-out',*[','.join(str(v)for v in vals) for vals in zip(*[[z[k] for k in (4,5,8,9,10,19)]for z in groupRows])])
assert len(out)==115
with (R/'streaks.csv').open('x',encoding='utf-8-sig',newline='')as f:csv.writer(f,lineterminator='\n').writerows(out)
