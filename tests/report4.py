"""Recompute auditable per-case and side-level tables, fail if logging changes the grid."""
from pathlib import Path
from collections import Counter
import json,csv,sys
root=Path(sys.argv[1])
def load(folder,name):
 return json.loads((root/folder/(name+'.json')).read_text())
before=load('before','retake')['cases']
final=load('final','retake')['cases']
trace=load('final','trace')['cases']
extra=load('final','extra')['cases']
assert len(final)==len(trace)==len(extra)==96
def label(code):
 return {2:'守方阵亡',3:'信号生效',4:'合法解除'}[code]
with (root/'cases.csv').open('w',encoding='utf-8-sig') as f:
 w=csv.writer(f,lineterminator='\n')
 w.writerow('种子 站点 对阵 余秒 旧结果 新结果 守方2.16米内到达 开始 中断 操作接替 指派变化 旧用时ms 新用时ms 多人近点ms 阵亡时刻及来源 归因'.split())
 for a,b,c in zip(before,final,trace):
  assert b=={k:v for k,v in c.items() if k not in ['frames','log']}
  n,d=b['aliveAtStart']
  if not n:continue
  def marks(k):return ' / '.join(f'{t[0]}ms #{t[2]}' for t in b['marks'] if t[1]==k)
  starts=[t[2] for t in b['marks'] if t[1]=='start']
  deaths=' / '.join(f'{t[0]}ms #{t[2]} {t[9]} ← #{t[10]}' for t in c['log'] if t[1]=='death')
  handoff=' / '.join(f'{t[0]}ms #{t[2]}' for t in c['log'] if t[1]=='handoff')
  why='守方清除威胁后操作' if b['why']==4 else ('双方全灭，攻方胜' if b['aliveAtEnd']==[0,0] else '交火中全体守方阵亡') if b['why']==2 else '未赶上时限'
  w.writerow([b['seed'],b['site'],f'{n}v{d}',b['seconds'],label(a['why']),label(b['why']),marks('near'),marks('start'),marks('interrupt'),len(set(starts))>1,handoff,a['elapsedMs'],b['elapsedMs'],b['stackedMs'],deaths,why])
with (root/'strata.txt').open('w') as f:
 for group in ['before','final']:
  matches=load(group,'rounds')['matches']
  rows=[r for a in matches for r in a['rows']]
  print(group,'score',[a['score'] for a in matches],file=f)
  print('carrier=player, result',Counter((r['carrier']==0,r['result'][2]) for r in rows),file=f)
  print('AI at plant [attack,defense], result',Counter((str(r['atPlant']),r['result'][2])for r in rows if r['atPlant']),file=f)
 for name,cases in [('before',before),('final',final),('extra',extra)]:
  print(name,'contested by attack side, verdict',Counter((r['attackingSide'],r['why']) for r in cases if r['aliveAtStart'][0]),file=f)
  print('empty 4',sum(r['why']==4 for r in cases if not r['aliveAtStart'][0]),'contested 4',sum(r['why']==4 for r in cases if r['aliveAtStart'][0]),file=f)
