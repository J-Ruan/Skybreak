"""Reconcile long returns against the frozen game. Renderer RSS includes shared memory."""
from pathlib import Path
import json,csv,hashlib
R=Path('docs/reports/player-experience-revision')
sha=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
head=['样本','轮数','节点','监听','音频','纹理','几何','程序','池外','原生类别 B','长动画帧记录','JS堆 B','代码 B','堆减代码 B','外部 B','唯一模型','WeakRef对象','长任务记录','脚本计时','渲染器RSS合计KiB','GPU进程RSS合计KiB','浏览器RSS KiB','RSS简单和KiB','HTML']
rows=[head]
for k,n in [('heap/on1',60),('heap/on2',60),('heap/off1',60),('heap/off2',60),('heap/plain',90),('heap/edit',90),('bounded',150),('fireheap',60),('plain',300),('edit',300),('extended-plain',420),('extended-edit',420)]:
 d=json.loads((R/k/'heap.json').read_bytes())
 assert d['html']==sha and len(d['rows'])==n
 start=len(rows)
 for i,r in enumerate(d['rows'],1):
  h,m,z=r['home'],r['memory'],r['retained']
  assert i==r['cycle'] and not z['outside'] and h['state']=='menu' and not any(h[q] for q in ('commands','live','errors'))
  assert not any(h['mixer'][q] for q in ('queued','live','paths','pending','radio'))
  if k=='fireheap':assert r['active']['shots']>0 and r['active']['mixer']['live']>0
  if i>=60 and not i%30 and n>=300:assert r['holders'] and 'heap'in r and r['residentKiB']
  if 'heap' not in r: continue
  c=r['heap'];u=m['usedSize'];code=c['code'][1]
  def count(s):return c.get(s,[0])[0]
  def rss(s=None):
   if 'residentKiB' not in r:return ''
   arr=[v for key,v in r['residentKiB'] if s is None or key==s]
   return sum(arr) if arr and None not in arr else ''
  rows.append([k,i,r['dom']['nodes'],r['dom']['jsEventListeners'],h['audio'],h['textures'],h['geo'],h['programs'],z['outside'],c['native'][1],count('native PerformanceLongAnimationFrameTiming'),u,code,u-code,m['backingStorageSize'],z['unique'],count('object WeakRef'),count('native PerformanceLongTaskTiming'),count('native PerformanceScriptTiming'),rss('renderer'),rss('GPU'),rss('browser'),rss(),sha])
 baseline=next(v for v in rows[start:]if v[1]==60)
 print(k,n,'native delta since 60',rows[-1][9]-baseline[9],'last counts',rows[-1][2:11],'RSS',rows[-1][19:23])
with (R/'memory.csv').open('x',encoding='utf-8-sig',newline='')as f:csv.writer(f,lineterminator='\n').writerows(rows)
