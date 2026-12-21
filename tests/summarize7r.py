"""Recompute on a *copy* of the evidence tree. No rewriting of raw frames."""
from pathlib import Path
from statistics import median
import sys,json
code=Path('tests/summarize7.py').read_text()
code=code.replace("['on1','off1','on2','off2']","['on1','off1','on2','off2','plain','edit']")
code=code.replace("ui/screens7","ui/screens").replace("deep/goals","ui/goals")
exec(compile(code,'tests/summarize7.py','exec'))
if (p/'deep/rapid').is_dir():
 table=[['运行','动作','样本','分发ms','第二RAFms']]
 for f in sorted((p/'deep/rapid').glob('*.json')):
  d=json.loads(f.read_text())
  for key in ['settings','layout','size','undo','cancel','mode-classic','mode-raid','start']:
   events=[e for e in d['events'] if e[:2]==['click',key]]
   table.append([f.stem,key,len(events),*[round(median(e[n]-e[2] for e in events if len(e)>n),2) if any(len(e)>n for e in events) else '' for n in [3,5]]])
 write('rapid',table)
if (p/'deep/trace').is_dir():
 table=[['场景','版本','开声','P50ms','P95ms','首帧ms','最慢帧ms','慢帧提交ms','慢帧等候ms','慢帧声音ms','慢帧声部','声部峰值','脉冲数','重复','DOM变化','样式重算次数','布局次数','布局ms','源','声像器','三角中位','索引中位B','声钟末','雨峰','游戏']]
 for f in sorted((p/'deep/trace').glob('*.json')):
  for role,d in json.loads(f.read_text()).items():
   rows=d['rows'][30:];worst=max(rows,key=lambda r:r[0]);w=worst[21]
   def total(k):return sum(r[21]['extra'].get(k,0) for r in rows)
   def measure(k):return d['cdp'][-1][k]-d['cdp'][3][k]
   table.append([f.stem,role,d['audible'],fmt(d['median']),fmt(d['p95']),d['rows'][0][0],worst[0],
    *[fmt(w[k]) for k in ['draw','wait','ms']],w['stats']['live'],rows[-1][21]['stats']['peak'],total('glides'),total('repeat'),
    sum(len(r[21]['extra']['dom']) for r in rows),measure('RecalcStyleCount'),measure('LayoutCount'),fmt(1000*measure('LayoutDuration')),
    total('createBufferSource'),total('createStereoPanner'),median(v[18] for v in rows),median(v[21]['ibo'] for v in rows),
    rows[-1][19],max(r[20] for r in rows),d['html']])
 write('slow',table)
