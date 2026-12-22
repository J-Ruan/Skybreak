"""Paired and same-frame analysis. Uses the gate decisions without resampling."""
from pathlib import Path
import csv,json,statistics as stats
R=Path('docs/reports/player-experience-revision')
D=Path('docs/handoff/player-experience-revision')
def read(path):
 with path.open(encoding='utf-8-sig') as f:return list(csv.reader(f))[1:]
def save(name,rows):
 with (R/name).open('x',encoding='utf-8-sig',newline='') as f:csv.writer(f,lineterminator='\n').writerows(rows)
old={tuple(row[:2]):row[3:] for row in read(D/'baseline/budget.csv')}
actual=json.loads((R/'recount.json').read_bytes())
cases={(g['group'],g['scene']):g for g in actual['groups']}
assert not set(old)-set(cases)
totals=['批次 场景 原P50% 原P95% 原判定 本次P50% 本次P95% 本次判定 轨迹差异对数'.split()]
tail=['批次 场景 对号 侧 增幅P50% 增幅P95% P50ms P95ms P95帧 P95模拟 P95绘制含同步 最慢帧 最慢ms 最慢模拟 最慢绘制含同步 尾部7帧同帧模拟差中值 尾部7帧同帧绘制差中值 声音秒差 雨峰 三角中值 调用中值'.split()]
for (group,scene),g in cases.items():
 prev=old.get((group,scene),['','','','新增'])
 totals.append([group,scene,*prev[:2],prev[-1],*g['change'],'通过' if g['passBoth'] else '失败',g['divergent']])
 for i in range(3):
  d=json.loads((R/'matrix/cost'/group/f'{scene}-{i}.json').read_bytes())
  for side,other in [('before','after'),('after','before')]:
   a,b=d[side],d[other];x=a['rows'];y=b['rows']
   ordered=sorted(range(30,150),key=lambda k:x[k][0]);p=ordered[113];m=ordered[-1]
   assert len(x)==len(y)==150 and x[p][0]==a['p95'] and x[m][0]==a['worst']
   diff=[stats.median(x[j][k]-y[j][k] for j in ordered[113:]) for k in (16,17)]
   pct=[100*(d['after'][k]/d['before'][k]-1)for k in ('median','p95')]
   tail.append([group,scene,i,side,*pct,a['median'],a['p95'],p,*x[p][16:18],m,x[m][0],*x[m][16:18],*diff,x[-1][19]-x[30][19] if len(x[0])>19 else '',max(z[20] for z in x[30:]) if len(x[0])>19 else '',*[stats.median(r[k]for r in x[30:])for k in [18,3]]])
save('recheck.csv',totals);save('critical.csv',tail)
for row in totals[1:]:
 if row[4]=='通过' and row[7]=='通过':continue
 print(*row[:2],row[4],row[7],end=' ')
 print(*[(round(q[4],1),round(q[5],1),q[8],round(q[9],1),round(q[10],1))for q in tail[1:] if q[:2]==row[:2] and q[3]=='after'])
