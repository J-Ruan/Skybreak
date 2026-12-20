"""No pointer calls. Keep the focus trail, modal containment and mode selection."""
from rig8 import rig,root
import sys,hashlib,json
from pathlib import Path
out=Path(sys.argv[1]);out.mkdir(parents=True)
src=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
data={'html':hashlib.sha256(src.read_bytes()).hexdigest(),'actions':[]}
with rig((1093,614),False,src,False) as (t,js,_):
 t.set_default_timeout(25000)
 def press(k):
  t.keyboard.press(k)
  v=js("""()=>{const el=document.activeElement,d=$('dialog[open]');
     return [state,panel,el.id||el.dataset.do||el.dataset.base||el.dataset.opt||el.innerText?.slice(0,18),!d||d.contains(el)]}""")
  data['actions'].append([k,*v])
  if k!='Tab':print(k,v[:3],flush=True)
  (out/'nav.json').write_text(json.dumps(data,ensure_ascii=False))
  if k=='Tab':assert v[3],v
 def goto(sel):
  for i in range(68):
   if js("q=>document.activeElement.matches(q)",sel):return
   press('Tab')
  raise AssertionError(sel)
 def select(k):
  goto('[data-do="'+k+'"]');press('Enter')
 press('Space');t.wait_for_selector('#introGate',state='detached')
 js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
 select('settings')
 for _ in range(24):press('Tab')
 press('Escape');t.wait_for_function('!modal.open')
 t.wait_for_timeout(200);assert js('document.activeElement.dataset.do==="settings"')
 goto('[data-do=mode-raid]')
 for k in ['raid','team','range','classic','defuse','royale']:
  press('Enter')
  assert js('menuMode')==k
  press('ArrowRight')
 select('start');assert js("panel==='brief9'")
 press('Escape');t.wait_for_function('!modal.open')
 select('mode-raid');select('start');t.wait_for_function("panel==='outfit'")
 press('Escape');t.wait_for_function('!modal.open')
 select('mode-defuse');select('start');select('trial9-10')
 t.wait_for_function("state==='play'")
 press('p');select('settings');press('Escape');t.wait_for_function("panel==='pause'")
 select('continue');press('p');select('quit9');select('menu')
 assert js("state==='menu'&&!modal.open&&!document.pointerLockElement")
 print('PASS',len(data['actions']))
