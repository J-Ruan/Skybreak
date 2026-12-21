"""Natural clock R2 and R3. Reuse live7's compositor and sound recorder verbatim."""
from pathlib import Path
import sys
sys.path.insert(0,'docs/handoff/beta-7-revision')
from probe import BUTTON,move,visible,swipe,TEXT
src=Path('tests/live7.py').read_text().replace("(320,568) if mode=='cold'", "(568,320) if mode=='classic'")
src=src[:src.index(" if mode=='ledger':")]+"""
 if mode=='classic':
  act('mode-classic');t.wait_for_timeout(800)
  start=data['start']=js(BUTTON,'#start');note('first-view')
  if not visible(start):
   swipe(t,455,221,455,96);note('scroll')
   start=data['afterSwipe']=js(BUTTON,'#start')
  assert visible(start)
  t.touchscreen.tap(*start['center']);note('start')
  t.wait_for_function("state==='play'||panel==='error'")
  note('launch');assert js("state==='play'")
 else:
  data['attempts']=[]
  act('settings');act('layout')
  note(move(t,'fire',425,360));tap('[data-edit=save]');act('layout')
  old=data['reopen']=js(BUTTON,'[data-move=fire]');note('reopened')
  if visible(old):
   for key,x,y in [('fire',394,115),('reload',450,115),('fire',618,211)]:
    label=move(t,key,x,y);note(label);data['attempts'].append([key,x,y,label])
   tap('[data-edit=undo]');note('undo')
  tap('[data-edit=cancel]');act('back');act('warmup')
  t.wait_for_function("state==='play'")
  def shot(k):
   note(k)
   data.setdefault('stream',[]).append(js("[s.time,guns[p.mode].name,s.bullets,p.ammo[p.mode],p.mag[p.mode],p.reload,heldPointers.size,!!input.fire]"))
  shot('range')
  fire=data['fire']=js(BUTTON,'[data-touch=fire]')
  data['ammo']=[e for e in js(TEXT) if ' / ' in e['text'] and '∞' in e['text']]
  assert visible(fire)
  t.touchscreen.tap(*fire['center']);shot('fired');shot('release')
  t.tap('[data-touch=reload]');shot('reload')
  t.wait_for_function('!p.reload && p.ammo[p.mode]>=p.mag[p.mode]',timeout=30000);shot('full')
  a,b1,f,r,e=data['stream']
  assert b1[2]>a[2] and f[2]==b1[2]==e[2] and not any(f[-2:]) and e[3]>=a[3]
"""+src[src.index(" t.wait_for_timeout(520);c.send"):]
exec(compile(src,'tests/live7.py','exec'))
