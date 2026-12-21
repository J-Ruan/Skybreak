"""Follow actual #overlay taps after the supplied clip extraction, with positive controls."""
from pathlib import Path
import hashlib,json,sys
from rig8 import rig
sys.path.insert(0,'docs/handoff/beta-7-final')
from radar import DRAW
out=Path(sys.argv[1]);out.mkdir(parents=True);game=Path(sys.argv[2])
rows=[]
for hand in ['left','right']:
 with rig((844,390),True,game) as (t,js,_):
  def tap(k):t.tap('[data-do='+k+']:visible')
  tap('settings');tap('layout')
  if hand=='left':t.tap('[data-edit=hand]')
  t.tap('[data-edit=save]');tap('back')
  snap="""()=>[state,panel,!!input.fire,!!p.zoom,heldPointers.size,s.bullets,!!$('#extra').hidden]"""
  for mode in ['classic','team','raid']:
   r=js(DRAW,mode);q=r['clips'][0]
   rows.append(r)
   r['html']=hashlib.sha256(game.read_bytes()).hexdigest()
   r['before']=js(snap);t.touchscreen.tap(q['x'],q['y']);r['after']=js(snap)
   assert r['before']==r['after'] and not q['under'] and r['hand']==hand
   for k in range(2):
    t.tap('[data-touch=more]');r['more'+str(k)]=js(snap)
   assert not r['more0'][-1] and r['more1'][-1]
   tap('pause');r['pause']=js(snap)
   tap('continue');r['continue']=js(snap)
   (out/'centers.json').write_text(json.dumps(rows,ensure_ascii=False))
   print(hand,mode,q,r['before'],r['pause'],r['continue'],flush=True)
   assert r['pause'][0]=='paused' and r['continue'][0]=='play'
   js("()=>{home();document.body.classList.add('touch')}")
assert len(rows)==6
