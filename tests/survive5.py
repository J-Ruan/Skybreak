from rig8 import rig,root
import json,sys,hashlib,time
from pathlib import Path
out=Path(sys.argv[1]);out.mkdir(parents=True)
with rig((640,360)) as (t,js,_):
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 code=Path('tests/survive5.js').read_text()
 for n in [16,32]:
  for i,seed in enumerate([41,43,73,79,219,1001,1002,1003]):
   # Supplemental pairs for two crossings left unresolved after the first retries.
   if '--crosscheck' in sys.argv:
    if (n,i) not in ((16,7),(32,4)):continue
    seed=int(sys.argv[sys.argv.index('--crosscheck')+1])+i
   if '--pairs' in sys.argv:
    if n!=32 or i not in (0,4,6):continue
    seed=int(sys.argv[sys.argv.index('--pairs')+1])+i
   if '--retry' in sys.argv:
    seed=1004+i
    if i not in ([0,7] if n==16 else [0,1,2,4,6]):continue
   for deep in [False,True]:
    start=time.time()
    row=js(code,[i,n,deep,seed,deep or '--all' in sys.argv])
    row['html']=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()
    print(n,i,deep,row['first'].get('gun'),row.get('deepLoot',{}).get('armor'),row['transfer']['shots'],row['moved'],round(row['transfer']['dist']),row.get('rank'),row.get('ending'),round(time.time()-start,2),flush=True)
    (out/f'{n}-{i}-{int(deep)}.json').write_text(json.dumps(row,ensure_ascii=False,separators=(',',':')))
