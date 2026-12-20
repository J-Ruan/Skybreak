"""Exercise direct free training by touch, then keyboard only, before and after a reload."""
from rig8 import rig,root
from pathlib import Path
import sys,hashlib,json
out=Path(sys.argv[1]);out.mkdir(parents=True)
html=Path(sys.argv[2]) if len(sys.argv)>2 else root/'Skybreak.html'
data={'html':hashlib.sha256(html.read_bytes()).hexdigest(),'runs':[]}
with rig((320,568),touch=True,source=html) as (t,js,_):
 t.set_default_timeout(35000)
 def tab_to(q):
  for i in range(100):
   if js("q=>document.activeElement.matches(q)",q):return
   t.keyboard.press('Tab')
  raise AssertionError(q)
 def assets():
  return js("""()=>{const {coins,stock,insured,kit,inbox,book,flight,active,operator}=manifest.data;
   return {coins,stock,insured,kit,inbox,book,flight,active,operator,mode:menuMode,saved:pref.lastMode}}""")
 for batch in range(2):
  if batch:
   t.reload();t.keyboard.press('Space');t.wait_for_selector('#introGate',state='detached')
   js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
  t.tap('[data-do=mode-defuse]')
  js('manifest.flush()')
  for i in range(1 if '--quick' in sys.argv else 3):
   old=assets()
   if batch and i==2:
    tab_to('[data-do=warmup]');t.keyboard.press('Enter')
   else:t.tap('[data-do=warmup]')
   t.wait_for_function("state==='play'&&s.mode==='range'")
   js("()=>{advance8(100);render(.01)}")
   if not i:t.screenshot(path=out/f'range-{batch}.jpg',quality=91)
   t.keyboard.press('j');js('advance8(10)')
   run=js("[state,s.mode,s.bullets,!!s.registered]")
   t.keyboard.press('p')
   if batch and i==2:
    tab_to('#content [data-do=menu]');t.keyboard.press('Enter')
   else:t.tap('#content [data-do=menu]')
   t.wait_for_function("state==='menu'&&!modal.open")
   js('manifest.flush()')
   new=assets()
   row=dict(before=old,after=new,run=run,keyboard=bool(batch and i==2))
   data['runs'].append(row)
   (out/'archive.json').write_text(json.dumps(data,ensure_ascii=False))
   print(batch,i,old['mode'],run,'changed',[k for k in old if old[k]!=new[k]],flush=True)
   assert old==new and old['mode']=='defuse' and run[2] and not run[3]
