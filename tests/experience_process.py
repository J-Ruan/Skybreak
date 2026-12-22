"""Separate diagnostic. Only use in an empty directory outside the budget matrix.
Cost6 input, readback and 150 frames. Cross three audio states in a rotated order.
"""
from pathlib import Path
import collections,sys,hashlib,time,json
from statistics import median
out=Path(sys.argv[1]);out.mkdir(parents=True)
game=Path('dist/Skybreak.html')
digest=hashlib.sha256(game.read_bytes()).hexdigest()
assert digest=='3b050e2ac7943080c95b651c17612f3a9b168f2b551603e7144ca445d0096daf'
def mark(session):
 kinds=collections.defaultdict(float)
 for x in session.send('SystemInfo.getProcessInfo')['processInfo']:
  kinds[x['type']]+=x['cpuTime']
 stats=Path('/sys/fs/cgroup/cpu.stat')
 return {'seconds':time.monotonic(),'cpu':dict(kinds),'group':dict((k,int(v)) for k,v in (line.split() for line in stats.read_text().splitlines())) if stats.exists() else {}}
code=Path('tests/cost6.py').read_text().split("exec(compile(src,")[0]
sys.argv=['cost6.py',str(game),str(game),str(out),'--switch']
exec(compile(code,'tests/cost6.py (controller)','exec'))
src=src[:src.rindex('for mode in modes:')]
replace('if(audible){Sound.unlock();await real6.resume()}',"""if(audible||window.unlockMuted){Sound.unlock();await real6.resume()}""")
replace("  meta=js(", """  js('v=>window.unlockMuted=v',level=='muted')
  meta=js(""")
replace('  for _ in range(15):rows.extend(js(\'batch4()\'))', """  session=page.context.browser.new_browser_cdp_session()
  samples=[]
  for k in range(15):
   if k>=3:samples.append(mark(session))
   rows.extend(js('batch4()'))
  samples.append(mark(session))
  meta['cdp']=samples
  meta['level']=level""")
exec(compile(src,'tests/cost5.py (instrumented)','exec'))
def diff(x,y):
 a=x['cpu'];b=y['cpu']
 assert set(b)==set(a),(set(b),set(a))
 return {k:round((b[k]-a[k])*1000,3) for k in a}
names=['off','muted','live']
for i,scene in enumerate(('town','raid','opening')):
 reference=None
 for level in names[i:]+names[:i]:
  print('process',scene,level,flush=True)
  d=run(game,scene,level=='live')
  (out/(scene+'-'+level+'.json')).write_text(json.dumps(d))
  frames=d['rows'][30:]
  assert len(frames)==120 and d['html']==digest and len(d['cdp'])==13
  geometry=[r[3:5]+r[8:13]+r[14:16]+[r[18]]for r in frames]
  if reference is None:reference=geometry
  assert reference==geometry
  if level=='off':assert frames[-1][19]==0
  else:assert frames[-1][19]>frames[0][19]
  x,y=d['cdp'][0],d['cdp'][-1]
  cost=diff(x,y)
  print('elapsed',round(y['seconds']-x['seconds'],2),'CPU ms/frame',{k:round(v/120,3) for k,v in cost.items()},'P50 sim, draw',d['sim'],d['render'],'throttled periods',y['group'].get('nr_throttled',0)-x['group'].get('nr_throttled',0),flush=True)
