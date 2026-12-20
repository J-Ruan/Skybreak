"""Trace individual path queries for the road-grid driving setup. CPU diagnostic only."""
from pathlib import Path
from rig8 import root,rig
import json,hashlib,sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
setup=Path('tests/cost5.py').read_text().split('meta=js("""')[1].split('   let ai=')[0]
framing=setup+'''
    input.fire=mode!=='bridge';input.aim=mode!=='bridge'&&mode!=='town';p.shot=input.fire;input.forward=['town','bridge'].includes(mode);
    advance8(3);render(.03);
    return [p.pos.toArray(),camera.position.toArray(),camera.rotation.toArray(),m.players[31].pos.toArray()]
 }'''
setup+="""
   const path=m.world.nav.path,queries=[];
   m.world.nav.path=function(a,b){
     const t=performance.now(),trace=path(a,b),ms=performance.now()-t;
     queries.push({time:s.time,from:a.toArray(),goal:b.toArray(),length:trace.length,ms:+ms.toFixed(3),version:navVersion});
     return trace
   };
   input.forward=true;
   advance8(450);
   return {end:p.pos.toArray(),queries}
 }"""
for i,path in enumerate([Path(sys.argv[2]),root/'Skybreak.html']):
 with rig((480,270),source=path,auto=False) as (page,js,_):
  page.add_init_script("let rng=41;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);")
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  d=js(setup,'bridge')
  d['html']=hashlib.sha256(path.read_bytes()).hexdigest()
  tag='after' if i else 'before'
  d['views']={}
  for mode in ['town','bridge','royale']:
   page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
   d['views'][mode]=js(framing,mode)
   page.screenshot(path=out/f'{mode}-{tag}.png')
  (out/f'{tag}.json').write_text(json.dumps(d))
  for ok in [False,True]:
   a=[r for r in d['queries'] if bool(r['length'])==ok]
   print(i,d['end'],ok,len(a),sum(r['ms'] for r in a),str(max(a,key=lambda r:r['ms'],default=None))[:220])
