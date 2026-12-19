from rig8 import rig,root
import json,sys,hashlib,time
from pathlib import Path
out=Path(sys.argv[1]);out.mkdir(parents=True)
with rig((640,360)) as (t,js,_):
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 code=Path('tests/survive5.js').read_text()
 for n in [16,32]:
  for i,seed in enumerate([41,43,73,79,219,1001,1002,1003]):
   for deep in [False,True]:
    start=time.time()
    row=js(code,[i,n,deep,seed,deep or '--all' in sys.argv])
    row['html']=hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()
    print(n,i,deep,row['first'].get('gun'),row.get('deepLoot',{}).get('armor'),row['transfer']['shots'],row['moved'],round(row['transfer']['dist']),row.get('rank'),row.get('ending'),round(time.time()-start,2),flush=True)
    (out/f'{n}-{i}-{int(deep)}.json').write_text(json.dumps(row,ensure_ascii=False,separators=(',',':')))
