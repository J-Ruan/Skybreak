"""One brand-new, disconnected context per primary. Native clock and default game options."""
import json,sys,hashlib
from pathlib import Path
from rig8 import root,which,sync_playwright
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
content=(root/'Skybreak.html').read_bytes()
url='https://skybreak.test/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 for mode in sys.argv[2:] or ['raid','classic','team']:
  t=b.new_page(has_touch=True,offline=True,viewport=dict(width=844,height=390))
  t.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=content))
  t.set_default_timeout(90000)
  d=dict(sha=hashlib.sha256(content).hexdigest(),mode=mode,errors=[])
  t.on('pageerror',lambda e:d['errors'].append(e.stack))
  js=t.evaluate
  t.goto(url)
  assert js('localStorage.length===0')
  t.tap('#enterGame')
  t.wait_for_selector('#front.live')
  js("""()=>{
    window.trustedActions=[];
    for(const k of ['click','pointerdown','pointerup'])addEventListener(k,e=>{
     trustedActions.push([performance.now(),state,panel,k,e.target.closest('button')?.dataset.do||e.target.id,e.clientX,e.clientY,e.isTrusted])
    },true)
  }""")
  d['initial']=js('[menuMode,manifest.data.coins,manifest.data.stock.length,manifest.data.book.serial]')
  assert d['initial']==['raid',10000,0,0]
  def action(k):t.locator('[data-do="'+k+'"]:visible').first.tap()
  if mode!='raid':action('mode-'+mode)
  d['dispatch']=t.inner_text('#dispatch')
  t.screenshot(path=out/(mode+'-before.jpg'))
  action('start')
  if mode=='raid':
   d['risk']=t.inner_text('#modal footer');assert '免费出发' in d['risk']
   action('launchRaid')
  t.wait_for_function("state==='play'")
  d['entry']=js('trustedActions.slice()')
  d['steps']=sum(e[3]=='click' for e in d['entry'])
  assert d['steps']==2 and js("s.mode") == mode and not js("s.run.practice")
  t.tap('[data-touch=fire]')
  t.wait_for_function('s.bullets>0',timeout=15000)
  d['events']=js('trustedActions.slice()')
  d['combat']=js('[s.mode,s.bullets,s.time,s.run.id,manifest.data.coins,manifest.data.flight?.fee,display.info.render.triangles]')
  t.screenshot(path=out/(mode+'-after.jpg'))
  print(mode,d['steps'],d['combat'],flush=True)
  (out/(mode+'.json')).write_text(json.dumps(d,ensure_ascii=False))
  assert all(r[-1] for r in d['events']) and not d['errors'] and d['combat'][4]==10000
  t.close()
 b.close()
