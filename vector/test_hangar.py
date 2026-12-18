"""Local offline render and input harness. Profiles and selected gear are disposable."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from zipfile import ZipFile
from statistics import median
from time import monotonic
from sys import argv
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parent
url='https://apron.test/Skybreak.html'
raw=(root/'Skybreak.html').read_bytes()
legacy=(root/'phase6/legacy.json').read_text()
with ZipFile(root/'Skybreak.zip') as z:
 assert z.namelist()==['Skybreak.html']
 unzipped=z.read('Skybreak.html')
 assert raw==unzipped
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 errors=[]
 def load(artifact,width,height,touch=False):
  context=b.new_context(offline=True,has_touch=touch,viewport=dict(width=width,height=height))
  context.route(url,lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=artifact))
  context.add_init_script("""(()=>{
    const raf=requestAnimationFrame.bind(window);
    window.requestAnimationFrame=f=>f.name==='loop'&&document.querySelector('#front.live')?0:raf(f);
    document.addEventListener('DOMContentLoaded',()=>window.ready6=performance.now());
  })()""")
  t=context.new_page()
  t.set_default_timeout(90000)
  t.on('request',lambda request:errors.append(request.url[:120]) if request.url!=url else None)
  t.on('pageerror',lambda e:errors.append(e.stack))
  t.on('console',lambda e:errors.append(e.text[:400]) if e.type=='error' else None)
  t.goto(url);enter8(t)
  t.wait_for_function("front.classList.contains('live')")
  print('offline',width,height,t.evaluate('[ready6,performance.now(),display.info.render.calls]'),flush=True)
  return t
 def snap(name):
  if '--capture' in argv:t.screenshot(path=str(root/'phase6'/(name+'.jpg')),quality=95)
 t=load(raw,1600,900)
 js=t.evaluate
 js("""()=>{
   window.shot6=async (yaw=-.08,z=0,id=null,cfg=null)=>{
    const d=manifest.data,list=kitOf(d),o=list.find(o=>o.mods);
    const g=id??(o?def(o).gun:primaryGun());
    lobby.update();lobby.view.show(d.operator,g,cfg||(o?configOf(o):bench.read(g)),list);
    if(portraits.pending.size)await portraits.ready();
    lobby.view.paint(2.54,yaw,z,0,0)
   };
   window.frame6=()=>{
    display.info.autoReset=false;display.info.reset();
    const gl=display.getContext(),time=performance.now();
    shot6(.12);
    gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    return [Math.round(performance.now()-time),display.info.render.calls,display.info.render.triangles,display.info.memory.geometries,display.info.memory.textures]
   };
   window.change6=c=>confirmDeal(quoteDeal(c));
   window.nextMode=async k=>{if(k==='raid')await manifest.acquire();
    const spec=k==='raid'?{id:uniqueId(),load:[],seed:3,practice:true}:{};
    resetGame(k,spec);proceed();tick(.01);
    if(s.raid){abilityKit.activate();drawPads();settleRaid('放弃')}
    home()
   };
 }""")
 print('warmup',js('frame6()'))
 frames=[js('frame6()') for i in range(7)]
 print('stable',frames,'median',median(a[0] for a in frames),flush=True)
 js("pref.quality='high';resize();shot6()")
 snap('base')
 js("pref.quality='auto';resize();shot6()")
 for i in range(8):
  if i==0:t.click('[data-base=roles]')
  t.click('[data-base=role'+str(i)+']')
  t.wait_for_function('manifest.data.operator==='+str(i))
  js('shot6(.07,.52,'+str([1,0,3,4,7,8,13,10][i])+',{})')
  snap('operator'+str(i))
  print('selected',i,flush=True)
 t.click('[data-base=role2]')
 t.wait_for_function('manifest.data.operator===2')
 t.click('#navigation [data-base=base]')
 js("""async src=>{
   await manifest.update(manifest.data.rev,()=>manifest.preview(src));
   await change6({op:'operator',id:2});
   window.oldA=manifest.data.stock[0].pid;window.oldB=manifest.data.stock[1].pid;
   await change6({op:'equip',pid:oldB});shot6()
 }""",legacy)
 snap('factory')
 js("""async()=>{
   await change6({op:'equip',pid:oldB});await change6({op:'lock',pid:oldB});
   await change6({op:'equip',pid:oldA});shot6()
 }""")
 snap('scope')
 for name,angle,z in [('side',1.37,.23),('back',3.09,.12),('close',.13,.78)]:
  js(f'shot6({angle},{z})')
  snap(name)
 t.mouse.move(770,650)
 t.mouse.down()
 t.mouse.move(940,646,steps=6)
 t.mouse.up()
 t.mouse.wheel(0,-150)
 t.keyboard.press('ArrowLeft')
 js('lobby.frame(performance.now()+500)')
 t.click('#storageLink')
 t.wait_for_selector('.tile')
 ids=js('manifest.data.stock.map(o=>o.pid)')
 def click(key):
  t.click('[data-stock="'+key+'"]')
 click('pick:'+ids[0])
 assert js("manifest.data.kit.length===1")
 snap('depot')
 click('policy')
 snap('insure')
 click('confirm')
 t.wait_for_function('manifest.data.insured.length===1')
 click('pick:'+ids[3])
 click('sell')
 snap('sale')
 click('cancel')
 assert js('manifest.data.coins===10000&&manifest.data.stock.length===4')
 click('sell')
 click('confirm')
 t.wait_for_function('manifest.data.coins===13000')
 click('switch')
 click('pick:w3')
 snap('market')
 click('filter:1')
 click('pick:vertical')
 click('buy')
 snap('preview')
 click('confirm')
 t.wait_for_function("manifest.data.stock.some(o=>o.key==='vertical')")
 click('switch')
 t.wait_for_selector('#tiles')
 a=js("manifest.data.stock.find(o=>o.key==='vertical').pid")
 click('pick:'+a)
 click('fit::'+ids[0])
 t.wait_for_function("kitOf(manifest.data)[0].mods.grip")
 t.drag_and_drop('[data-stock="pick:'+ids[2]+'"]','[data-stock="pick:'+ids[0]+'"]')
 assert js("manifest.data.stock[0].pid===oldA")
 click('pick:'+ids[0])
 click('try')
 t.wait_for_function("state==='play'")
 js("labPanel();labAction('menu')")
 t.wait_for_selector('[data-stock=try]')
 assert js("kitOf(manifest.data)[0].rounds===17&&manifest.data.insured.includes(oldA)")
 click('close')
 print('PASS dual SCAR, lock, policy, trade, attachment, rejected move, trial return',flush=True)
 js("""async()=>{
   await manifest.update(manifest.data.rev,d=>{
    for(const k of Object.keys(catalog))if(k!=='w14'&&d.stock.length<60)d.stock.push(mint(k,catalog[k].stack));
    return d
   });await depot.open()
 }""")
 assert js('manifest.data.stock.length===60')
 # Deliberately try to drag onto a protected gun, then switch two free slots.
 before=js('manifest.data.stock.map(o=>o.pid)')
 t.drag_and_drop('[data-stock="pick:'+before[4]+'"]','[data-stock="pick:'+before[5]+'"]')
 t.wait_for_function("manifest.data.stock[4].pid==='"+before[5]+"'")
 click('pick:'+ids[0])
 snap('full')
 click('close')
 t.set_viewport_size(dict(width=1366,height=768));js("resize();shot6()");snap('compact')
 t.set_viewport_size(dict(width=960,height=540))
 js("resize();pref.quality='auto';shot6()")
 before=js('manifest.backup()')
 for i in range(20):
  values=js("""async()=>{
   await dossier.open();dossier.close();
   await depot.open();depot.back();
   await depot.open(true);depot.back();
   if(!manifest.held&&state==='menu')for(const mode of ['range','team','raid','classic'])await nextMode(mode);
   await dossier.open(6);dossier.close();
   if(manifest.held||s.skill||input.fire||shots.length||flights.length||p.shot||modal.open||pouch.open||document.pointerLockElement||state!=='menu')throw Error('cleanup');
   return frame6()
  }""")
  assert before==js('manifest.backup()')
  if i==5:stable=values[3:]
  if i>5:assert stable==values[3:],(i,stable,values)
  if i in [0,5,9,19]:print('cycle',i+1,values,flush=True)
 print('PASS same tab x20',flush=True)
 t.context.close()
 for w,h in [(844,390),(390,844)]:
  t=load(unzipped,w,h,True)
  js=t.evaluate
  snap('mobile'+str(w))
  t.tap('[data-base=shop]')
  for k in ['pick:w3','buy','cancel','buy','confirm']:
   t.tap('[data-stock="'+k+'"]')
  t.wait_for_function("manifest.data.stock.length===1")
  t.tap('[data-stock=close]')
  t.tap('#storageLink')
  t.tap('.tile')
  t.tap('[data-stock=equip]')
  t.wait_for_function('manifest.data.kit.length===1')
  t.tap('[data-stock=close]')
  t.tap('[data-base=roles]')
  t.tap('[data-base=role2]')
  t.wait_for_function('manifest.data.operator===2')
  t.tap('[data-base=drill]')
  t.wait_for_function("state==='play'")
  t.tap('#ability')
  t.tap('#abortAbility')
  assert js('s.skill.used===0')
  t.tap('#ability');t.tap('#ability')
  assert js('s.skill.used===1')
  js("for(let i=0;i<75;i++)tick(.01);render(.01)")
  assert js("p.hp>48")
  snap('medic'+str(w))
  t.context.close()
  print('PASS tap',w,h,flush=True)
 b.close()
 assert not errors,errors
 print('PASS offline HTML and ZIP, no requests or console errors')
