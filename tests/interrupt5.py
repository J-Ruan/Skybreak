"""Supplementary input runs. Observe the existing AI audit callback, never replace goal selection."""
from pathlib import Path
import hashlib,json,sys
from collections import Counter
from rig8 import rig,root
out=Path(sys.argv[1])
game=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
source=Path(__file__).parent
hook='m.audit=(e,a,...args)=>{'
controller=(source/'survive5.js').read_text()
assert controller.count(hook)==1
controller=controller.replace(hook,"""
  const last=new Map();
  result.decisions=[];
  m.audit=(e,a,...args)=>{
    if(e==='heard')last.set(a.id,[stamp(),...args]);
    if(['interrupt','detour','inspect','blocked'].includes(e)){
      const v=last.get(a.id);
      result.decisions.push({
        tick:stamp(),id:a.id,pos:a.pos.toArray(),event:e,details:args,prior:a.intent,
        hp:a.hp,gun:a.weapon,mag:a.mag,stock:a.stock,focus:a.focus?.id??null,
        lastSound:v&&s.time-v[0]<2?v:null,memory:a.memory?.toArray()??null,
        urgent:a.urgent,stage:m.stage,phase:m.phase,seconds:m.deadline-s.time
      })
    }
""")
report={'html':hashlib.sha256(game.read_bytes()).hexdigest(),'runs':[]}
with rig((640,360),source=game) as (page,js,_):
 for k in ['fixtures4','pilot5']:js((source/(k+'.js')).read_text())
 for n in (16,32):
  for i,seed in [(1,43),(7,1003)]:
   run=js(controller,[i,n,True,seed,True])
   assert run['ending']
   rows=run['decisions']
   counts=Counter(t['details'][1] if t['event']=='interrupt' else t['event'] for t in rows)
   assert counts['contact']+counts['zone']==run['intent'].get('interrupt',0)
   print(n,i,seed,counts,flush=True)
   report['runs'].append({k:run[k] for k in ['n','i','seed','intent','ending','rank','decisions']})
out.write_text(json.dumps(report,ensure_ascii=False,allow_nan=False))
