from rig8 import *
import sys,json
out=Path(sys.argv[1]);out.mkdir(parents=True)
sys.path.insert(0,'docs/handoff/beta-7-revision')
from probe import BUTTON
with rig((568,320),True,Path(sys.argv[2])) as (t,js,_):
 js('''()=>{window.taps7=[];for(let k of ['click','pointerdown','pointerup'])document.addEventListener(k,e=>taps7.push([k,e.target.outerHTML.slice(0,110),e.clientX,e.clientY]),true)}''')
 for mode in ['team','classic']:
  t.tap('[data-do=mode-'+mode+']');sel='#start';r=js(BUTTON,sel)
  print(r['center'],js('[menuMode,state,panel]'),flush=True)
  t.touchscreen.tap(*r['center']);t.wait_for_timeout(500)
  t.screenshot(path=out/f'{mode}.jpg')
  print(js("[state,panel,window.taps7.slice(-4)]"),flush=True)
  if mode=='team':
   t.locator('[data-do=fight]').scroll_into_view_if_needed(timeout=5000)
   t.screenshot(path=out/'fight.jpg')
   print(js(BUTTON,'[data-do=fight]'),flush=True)
   t.tap('[data-do=fight]',timeout=6000)
   print(js("[state,panel,window.taps7.slice(-4)]"),flush=True)
  if js("state==='play'"):
   js('advance8(5);render(.03);void 0')
   t.tap('[data-do=pause]');t.tap('[data-do=menu]')
   if js('modal.open'):t.tap('[data-do=menu]')
