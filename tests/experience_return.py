"""Native offline room round trips, separate from pinned combat loops."""
from pathlib import Path
from rig8 import sync_playwright,which,root
import json,hashlib,sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
file=root/'Skybreak.html'
data=dict(html=hashlib.sha256(file.read_bytes()).hexdigest(),rounds=[])
url='https://return.test/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 t=b.new_page(offline=True,viewport={'width':844,'height':390},has_touch=True)
 js=t.evaluate;t.set_default_timeout(60000)
 t.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=file.read_bytes()))
 errors=[]
 t.on('pageerror',lambda e:errors.append(e.stack))
 t.goto(url);t.tap('#enterGame');t.wait_for_selector('#front.live')
 c=t.context.new_cdp_session(t)
 js('window.released=[]')
 def tap(k):t.locator('[data-do="'+k+'"]:visible').first.tap()
 def watch():js("released.push(new WeakRef(document.querySelector('#content').lastElementChild))")
 for i in range(60):
  tap('mode-'+['team','classic','raid'][i%3])
  t.tap('#navigation [data-base=store]');t.wait_for_selector('.depot').dispose();watch();t.tap('[data-stock=close]')
  tap('guide');watch();tap('back')
  tap('creative');tap('mode-'+('defuse' if i%2 else 'royale'));watch();tap('back');tap('back')
  r=js("""()=>({mode:menuMode,t:performance.now(),clock:Sound.stats().clock,assets:[manifest.data.coins,manifest.data.stock.length,manifest.data.book.serial],game:!!s.match,live:front.classList.contains('live'),state,panel,held:heldPointers.size,open:modal.open,errors:display.getContext().getError(),info:display.info.memory,programs:display.info.programs.length,dom:document.querySelectorAll('*').length})""")
  if i in [0,4,9,19,29,39,49,59]:
   c.send('HeapProfiler.collectGarbage')
   r.update(memory=c.send('Runtime.getHeapUsage'),counters=c.send('Memory.getDOMCounters'),dialogs=js("released.filter(v=>v.deref()).length"))
   print(i+1,r,flush=True)
  data['rounds'].append(r);(out/'rounds.json').write_text(json.dumps(data))
  assert r['assets']==[10000,0,0] and r['mode']==['team','classic','raid'][i%3] and r['live'] and r['state']=='menu'
  assert not any(r[k] for k in ('game','held','open','errors')) and not errors,errors
 b.close()
