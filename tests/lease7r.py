"""Overlap a preference save with a deployment in one anonymous tab. Never mock Web Locks."""
from pathlib import Path
from rig8 import rig,root
from hashlib import sha256
import json,sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
html=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
with rig((568,320),True,html) as (t,js,_):
 results=js("""async()=>{
  const d=()=>[manifest.data.coins,manifest.data.stock.length,manifest.data.kit.length,manifest.data.book.xp,manifest.data.book.reports.length];
  const before=d(),runs=[];
  for(let i=0;i<12;i++){
    pref.lastMode=i%2?'team':'classic';save();
    const setting=manifest.flush(),deployment=manifest.acquire();
    const [,ok]=await Promise.all([setting,deployment]);
    runs.push([ok,manifest.held,manifest.data.settings.lastMode===pref.lastMode]);
    if(ok)manifest.free()
  }
  await manifest.refresh();
  return {before,runs,after:d(),held:manifest.held}
 }""")
 results['html']=sha256(html.read_bytes()).hexdigest()
 (out/'race.json').write_text(json.dumps(results))
 print(results,flush=True)
 assert results['before']==results['after'] and not results['held']
 assert all(all(r)for r in results['runs'])
