"""Compare actual closest-hit, fast sweep and acoustic material paths with the archived source."""
import json,sys,subprocess,hashlib
from pathlib import Path
from rig8 import rig, root
src=root/'Skybreak.html'
dest=Path(sys.argv[1]);dest.mkdir(parents=True)
old=subprocess.check_output(['git','show','2ce317c:src/ballistics.js']).decode()
fn=old[old.index('function materialHit('):old.index('function traceBody(')].replace('function materialHit','function baseline')
base=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('   let ai=')[0]+'}'
with rig((480,270),source=src,auto=False) as (t,js,_):
 for scene in ['raid','bridge','town','opening','royale','defuse','range']:
  t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
  js(base,scene)
  data=js("""()=>{"""+fn+"""
   let seed=418;const u=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   const counts={},samples=[],start=p.eye.clone(),v=new V(),o=new V();
   for(let i=0;i<20000;i++){
    if(i%2000===0)advance8(3);
    o.copy(p.eye);if(i&1)o.add(new V(30*u()-15,5*u()-3,30*u()-15));
    v.set(i%17?u()-.5:0,i%5?u()-.5:0,i%29?u()-.5:0).normalize();
    if(!v.lengthSq())v.y=1;
    const limit=i%4?u()*4:u()*80,list=limit<=4||s.lab?nearby(o):walls;
    const skip=i%7===0?list[0]||null:null;
    const f=baseline(o,v,limit,skip,false,list),g=materialHit(o,v,limit,skip,false,list);
    if(f?.wall!==g?.wall||f?.distance!==g?.distance||f?.exit!==g?.exit||f?.kind!==g?.kind||
       (f&&!g.normal.equals(f.normal))||baseline(o,v,limit,skip,true,list)!==materialHit(o,v,limit,skip,true,list)||
       (f?.wall??null)!==materialHit(o,v,limit,skip,false,list,true))throw Error('ray '+i);
    const key=f?.kind||'miss';counts[key]=(counts[key]||0)+1;
    if(i<10)samples.push([o.toArray(),v.toArray(),limit,key,g?.distance,g?.exit,g?.normal.toArray()])
   }
   return {counts,samples}
  }""")
  assert sum(data['counts'].values())==20000
  print(scene,data['counts'],flush=True)
  (dest/(scene+'.json')).write_text(json.dumps(dict(html=hashlib.sha256(src.read_bytes()).hexdigest(),**data)))
