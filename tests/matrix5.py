from rig8 import rig,root
from pathlib import Path
import json,sys,hashlib
out=Path(sys.argv[1]);out.mkdir(parents=True)
code=Path('tests/geometry5.js').read_text()
sha=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()
for n in (16,32):
 with rig((480,270)) as (t,js,_):
  for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
  for seed in list(map(int,sys.argv[2:])) or [41,43,73,79,219,*range(1001,1026),2947,3389,6491,8507]:
   a,b=[js(code,[seed,n,j]) for j in [0,1]]
   fail=[q['id'] for q in a['proof'] if not all(q.get(k) for k in ('start','clear','sight','f','back')) or q.get('focus')!=q['id']]
   a.update(html=sha,repeat=a['initial']==b['initial'] and a['before']==b['before'],fail=fail,seed=seed,n=n)
   if not a['repeat']:a['second']=b
   print(n,seed,a['repeat'],len(fail),fail[:6],flush=True)
   (out/f'{seed}-{n}.json').write_text(json.dumps(a,ensure_ascii=False,separators=(',',':')))
