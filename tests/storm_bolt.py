"""Real AudioContext on desktop GL with held simulation ticks. Fire the M24
at the range, then use the game's melee command before the delayed action."""
import hashlib,sys,json
from pathlib import Path
from rig8 import rig
game,out=map(Path,sys.argv[1:3])
out.mkdir(exist_ok=False,parents=True)
d={'html':hashlib.sha256(game.read_bytes()).hexdigest(),'errors':[]}
with rig((844,390),source=game) as (t,js,_):
 t.on('pageerror',lambda e:d['errors'].append(str(e)))
 js("""async()=>{Sound.unlock();await manifest.refresh();state='play';resetGame('range',{id:10,cfg:{},seed:41,practice:true});advance8(90)}""")
 t.wait_for_function('Sound.stats().state==="running"&&Sound.stats().worklet')
 try:
  d['start']=js('Sound.stats()')
  t.keyboard.down('j')
  d['fired']=js("""()=>{advance8(3);return {shots:s.lab.shots,name:guns[p.mode].name,mix:Sound.stats()}}""")
  t.keyboard.up('j')
  assert d['fired']['shots']==1 and d['fired']['name']=='M24' and d['fired']['mix']['dispatched']
  t.keyboard.press('v')
  d['after']=js('({m:p.melee,mix:Sound.stats()})')
  t.wait_for_timeout(150)
  d['end']=js('Sound.stats()')
  assert d['after']['m']>0 and d['after']['mix']['life']['cut']>d['fired']['mix']['life']['cut']
  assert not d['errors']
 finally:
  (out/'result.json').write_text(json.dumps(d,indent=1,ensure_ascii=False))
  print(d,flush=True)
