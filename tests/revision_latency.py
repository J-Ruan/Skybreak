"""Separate CDP diagnostics from native comparisons. Always retain the original timestamps."""
from pathlib import Path
import json,csv,hashlib
R=Path('docs/reports/player-experience-revision')
pin=hashlib.sha256(Path('dist/Skybreak.html').read_bytes()).hexdigest()
def save(key,rows):
 with (R/key).open('x',encoding='utf-8-sig',newline='') as f:csv.writer(f,lineterminator='\n').writerows(rows)
longest=['参考 路径 样本 HTML 开始ms 持续ms 距点击进入ms 结束前最后标记 事件时戳至处理上限ms'.split()]
for group in ['394','Skybreak','px']:
 for speed in ['raf','rapid']:
  for side in ['before','after']:
   for i in range(3):
    d=json.loads((R/'native'/group/'response'/speed/f'{side}-{i}.json').read_bytes())
    start,duration=max(d['tasks'],key=lambda r:r[1])
    assert d['marks'][-1][0]=='home'
    enter=next(r[2]for r in d['events'] if r[0]=='click' and r[1]=='enterGame')
    prior=[r[0]for r in d['marks']if r[1]<start+duration]
    longest.append([group,speed,f'{side}-{i}',d['html'],start,duration,start-enter,prior[-1]if prior else 'cover',max(e[3]-e[2] for e in d['events'])])
save('longest.csv',longest)
events=['录制 动作 时戳 分发等待ms 下一RAFms 第二RAFms 开始可点距切换ms 查找及边界ms 驱动调用ms 含布局脚本耗时ms 背包函数耗时ms 背包构造ms'.split()]
long=[]
for group in ('trace','regular','fixed','free'):
 d=json.loads((R/'native'/group/'after-0.json').read_bytes())
 assert d['html']==pin
 host={x[0]:x[1]for x in d['host']}
 def script(when,key):
  return sum(b-a for k,a,b,*tail in d['stacks'] if k==key and 0<=a-when<100)
 for kind,k,t,s,*frames in d['events']:
  if kind not in ('click','keydown') or k not in ('mode-raid','mode-classic','start','b','enterGame'):continue
  ready=next((a-t for a,x in d['available'] if a>=t and x.startswith('raid|true|')),'')if k=='mode-raid' else ''
  scripts=[v for a,n,_,_,entries in d['loaf'] if a<=s<a+n for v in entries]
  events.append([group,k,t,s-t,*(a-t for a in frames[:2]),*(['']*(2-len(frames[:2]))),ready,host.get('resolve-'+k,''),host.get(k,''),sum(v[-2]for v in scripts),script(s,'openPack'),script(s,'paintPack')])
 a,n=max(d['tasks'],key=lambda x:x[1])
 long.append(dict(run=group,html=pin,task=[a,n],stacks=[x for x in d['stacks'] if x[1]<=a+n and x[2]>=a],loaf=[v for v in d['loaf'] if v[0]<=a+n and v[0]+v[1]>=a]))
save('latency.csv',events)
(R/'longest.json').write_text(json.dumps(long,ensure_ascii=False,indent=1))
