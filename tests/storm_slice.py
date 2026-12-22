"""Release bytes, native clock. No runtime hooks, writes only a fresh offline profile."""
from pathlib import Path
from shutil import which
import sys,json,hashlib,time
from playwright.sync_api import sync_playwright
out,path=map(Path,sys.argv[1:3]);out.mkdir(parents=True,exist_ok=False)
w,h=map(int,sys.argv[3].split('x'))
info=dict(view=[w,h],html=hashlib.sha256(path.read_bytes()).hexdigest(),errors=[],warnings=[],frames={},events=[])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 t=b.new_page(viewport={'width':w,'height':h},offline=True,has_touch=w<1000)
 t.route('https://slice.test/',lambda r:r.fulfill(body=path.read_bytes(),content_type='text/html;charset=utf-8'))
 info['browser']=b.version
 t.on('pageerror',lambda e:info['errors'].append(e.stack))
 t.on('console',lambda e:info['errors' if e.type=='error' else 'warnings'].append(e.text[:900]) if e.type in ('warning','error') else None)
 js=t.evaluate;wait=t.wait_for_function;t.set_default_timeout(45000)
 def hit(k):
  el=t.locator(k).first
  if w<1000:el.tap()
  else:el.click()
 def snap(name):
  row=js("""()=>({now:performance.now(),state,panel,quality:pref.quality,coins:manifest.data.coins,
    active:!!manifest.data.active,op:manifest.data.operator,shots:s.bullets,weapon:p.mode,primary:primaryGun(),mode:menuMode,
    render:display&&{gl:display.getContext().getError(),calls:display.info.render.calls,triangles:display.info.render.triangles},
    meshes:lobby.view?.bay.children.map(o=>o.name).filter(Boolean),armed:!!lobby.view?.actor,hover:document.activeElement.id})""")
  print(name,row['now'],row.get('render'),flush=True);info['frames'][name]=row
  assert not row.get('render',{}).get('gl') and not info['errors'],info['errors']
  t.screenshot(path=out/(name+'.jpg'),quality=97)
 try:
  t.goto('https://slice.test/')
  js("""()=>{window.routeLog=[];for(let ev of ['pointerdown','pointerup','click','keydown'])document.addEventListener(ev,e=>{const b=e.target.closest('button');routeLog.push([e.timeStamp,performance.now(),e.type,e.isTrusted,e.key||b?.dataset.base||b?.dataset.do||b?.id,e.clientX,e.clientY])},true)}""")
  assert js("!localStorage.length&&!Sound.stats().state")
  hit('#enterGame')
  wait("!front.inert&&front.classList.contains('live')||document.querySelector('[data-base=retry3d]')")
  snap('01')
  assert info['frames']['01']['armed']
  hit('#navigation [data-base=roles]');wait("front.classList.contains('gallery')")
  t.wait_for_timeout(1450);snap('02')
  if '--art' not in sys.argv:
   hit('#pose [data-base=inspect]');t.wait_for_timeout(600);snap('02-inspect')
  hit('#recruit [data-base=base]');hit('#rackLaunch')
  wait("document.querySelector('#rack[open] #inventory [data-id]')&&!document.querySelector('#equip').disabled")
  hit('#inventory [data-id="0"]');snap('03')
  hit('#equip')
  wait("!document.querySelector('#rack').open&&state==='menu'")
  if '--art' not in sys.argv:
   hit('#start');wait("panel==='outfit'");snap('07')
   hit('[data-do=launchRaid]');wait("state==='play'")
   t.keyboard.down('j');wait("s.bullets>0");t.keyboard.up('j');snap('08')
   assert js("p.mode===0&&!s.raid.practice&&manifest.data.coins===10000")
   t.keyboard.press('p');wait("panel==='pause'");hit('[data-do=menu]');hit('[data-do=abandonRun]');hit('[data-do=menu]')
   wait("state==='menu'&&!modal.open")
   assert js('!manifest.data.active&&!manifest.data.flight&&manifest.data.coins===10000')
   t.wait_for_timeout(850);snap('09')
  assert not info['errors'],info['errors']
 finally:
  info['events']=js('window.routeLog');print(info['errors'],info['warnings'][:4],flush=True)
  (out/'flight.json').write_text(json.dumps(info,ensure_ascii=False,indent=1))
  b.close()
