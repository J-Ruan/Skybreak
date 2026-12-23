"""Recompute the eleven matched route sets for the active game."""
from pathlib import Path
import json,hashlib,csv
r=Path('docs/reports/afterstorm')
h=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
sets=['320x568','360x800','390x844','568x320','844x390','768x1024','1280x720','1366x768','1920x1080','mouse','keyboard']
summary=['窗口 输入 模式 练习 步骤 游戏动作 开火数 操作事件 战报差 币差 经验差 资产完全相同 无残留'.split()]
for key in sets:
 touch='x' in key
 root=r/'paths'/key if touch else r/key
 z=json.loads((root/'runs.json').read_bytes())
 assert z['html']==h and z['input']==('touch' if touch else key)
 assert z['size']==[int(x) for x in (key if touch else '1366x768').split('x')]
 assert len(z['runs'])==9
 seen=set()
 for run in z['runs']:
  tag=run['mode'];trial=run['trial']
  assert (tag,trial) not in seen
  seen.add((tag,trial))
  a,b=run['before'],run['after']
  assert not any(run['home']) and all(e[-1] for e in run['events'])
  assert run['events'] and not b['flight'] and not b['active']
  if trial:assert a==b
  else:assert len(b['reports'])-len(a['reports'])==1
  action='开火'
  if tag=='royale':action='跳伞';assert run['air']==2
  elif tag=='defuse':action='进入并退出购买'
  else:assert run['active'][0]>0
  summary.append(['x'.join(map(str,z['size'])),z['input'],tag,trial,run['steps'],action,run['active'][0],len(run['events']),len(b['reports'])-len(a['reports']),b['coins']-a['coins'],b['xp']-a['xp'],a==b,not any(run['home'])])
 assert len(set(x[0]for x in seen))==6
print('sets',len(sets),'routes',len(summary)-1,'practice',sum(x[3]for x in summary[1:]),'reports',sum(x[8]for x in summary[1:]))
with (r/'routes.csv').open('x',encoding='utf-8-sig',newline='') as f:csv.writer(f,lineterminator='\n').writerows(summary)
