"""Offline migration helper, UI confirmations, claim race and dual weapon round trip."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parent
old=(root/'phase6/legacy.json').read_bytes()
src='https://prior.test/Skybreak.html'
game='https://current.test/Skybreak.html'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 c=b.new_context(offline=True)
 c.add_init_script('const nextFrame=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==="loop"?0:nextFrame(f)')
 for url,name in [(src,'phase6/backup-test5.html'),(game,'Skybreak.html')]:
  c.route(url,lambda r,request,n=name:r.fulfill(content_type='text/html; charset=utf-8',body=(root/n).read_bytes()))
 t=c.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 js=t.evaluate
 t.goto(src)
 js("src=>localStorage.setItem('skybreak.manifest.1',src)",old.decode())
 t.reload()
 def download(btn):
  with t.expect_download() as result:t.click(btn)
  return result.value.path().read_bytes()
 assert download('#export')==old
 t.goto(game);enter8(t)
 js('depot.open()')
 def click(k):t.click('[data-stock="'+k+'"]')
 def upload(blob):
  t.set_input_files('#importFile',dict(name='backup.json',mimeType='application/json',buffer=blob))
 def apply(blob):
  click('journal');upload(blob);click('confirm')
  if js("!!document.querySelector('[data-stock=replace]')"):click('replace')
  t.wait_for_selector('.veil',state='detached')
  assert js('manifest.data.stock.length===4&&manifest.data.coins===10000')
 click('journal');upload(old);click('cancel')
 assert js('manifest.data.stock.length===0')
 apply(old)
 assert js('manifest.data.stock')==json.loads(old)['stock']
 click('journal');upload(old)
 t.wait_for_function("document.querySelector('#fileError').textContent.includes('空白新档')")
 export=download('[data-stock=download]')
 click('return')
 for i in range(2):apply(export)
 print('PASS read-only export, cross-origin V1 import, cancel, V1 repeat refused, V3 replace x2',flush=True)
 click('close')
 assert js("""async()=>{
  const ids=manifest.data.stock.map(o=>o.pid);
  window.ids6=ids;window.pay6=c=>confirmDeal(quoteDeal(c));
  await pay6({op:'operator',id:2});await pay6({op:'lock',pid:ids[1]});
  await pay6({op:'equip',pid:ids[0]});await pay6({op:'sell',pid:ids[3]});
  await pay6({op:'save',slot:1});
  await pay6({op:'remove',pid:ids[0],slot:'sight'});
  await pay6({op:'sell',pid:manifest.data.stock.find(o=>o.key==='x4').pid});
  const q=quoteDeal({op:'fill',slot:1});
  if(q.delta!==-800)return false;
  await confirmDeal(q);await pay6({op:'sort'});
  return quoteDeal({op:'fill',slot:1}).delta===0&&manifest.data.kit[0]===ids[0]
 }""")
 u=c.new_page();u.goto(game);enter8(u)
 assert u.evaluate('manifest.refresh()')
 for page in [u,t]:page.evaluate("window.q6=quoteDeal({op:'policy',pid:manifest.data.kit[0]})")
 js('confirmDeal(q6)')
 assert u.evaluate('confirmDeal(q6).then(()=>false,()=>true)')
 print('PASS only missing sight purchased, same receiver and 2nd policy refused',flush=True)
 assert js("""async()=>{
   await prepare();
   const gun=kitOf(manifest.data)[0],before=manifest.backup();
   await start('range',{id:3,cfg:configOf(gun),trial:true});
   p.shot=true;for(let i=0;i<50;i++)tick(.01);
   home();if(manifest.backup()!==before)return false;
   await outfit();
   await start('raid',{id:uniqueId(),load:structuredClone(kitOf(manifest.data)),seed:2});
   return activeGun().pid===ids6[0]&&activeGun().rounds===17&&wield().cfg.sight==='x4'&&hasRole(2)
 }""")
 assert not u.evaluate('manifest.refresh()')
 print('PASS live SCAR',js('itemLabel(activeGun())'),flush=True)
 js("""()=>{p.shot=true;for(let i=0;i<25;i++)tick(.01);
  if(activeGun().rounds>=17)throw Error('no ammo consumption');
  p.hp=0;tick(.01);if(manifest.data.last.reason!=='阵亡')throw Error('death');
  home()}""")
 assert u.evaluate('manifest.refresh()')
 t.reload();enter8(t)
 assert js("manifest.refresh()")
 assert js("""ids=>{
  const {stock}=manifest.data,a=stock.find(o=>o.pid===ids[0]),b=stock.find(o=>o.pid===ids[1]);
  return stock.length===3&&b.rounds===30&&b.locked&&a.rounds===0&&!Object.keys(a.mods).length&&
    manifest.data.history.filter(x=>x.label==='保险返还').length===1
 }""",[w['pid'] for w in json.loads(old)['stock']])
 print('PASS persisted after other tab settled and reload',js("manifest.data.stock.filter(o=>o.mods).map(o=>[itemLabel(o),!!o.locked])"),flush=True)
 u.close()
 assert js("""async()=>{
  const pay=c=>confirmDeal(quoteDeal(c));
  await pay({op:'safe'});
  const raw=manifest.backup();
  let n=0;
  for(const amount of [0,-1,.5,9007199254740992]){
   try{quoteDeal({op:'buy',key:'wrap',n:amount})}catch{n++}
  }
  if(n!==4||raw!==manifest.backup())return false;
  await prepare();await manifest.acquire();
  resetGame('raid',{...manifest.begin([]),seed:1});proceed();
  for(const k of ['metal','chip','dot']){
   const o=makeItem(k);stow(o);selectedCell='b'+G.bag.indexOf(o);
   if(storeSmall())throw Error(k)
  }
  return G.safe.length===3&&manifest.data.flight.safe.length===3
 }""")
 t.reload();enter8(t)
 assert js("manifest.refresh()")
 assert js("manifest.data.last.reason==='中断放弃'&&manifest.data.stock.length===6&&manifest.data.safeSize===3")
 print('PASS invalid quantities, third safe slot and interrupted recovery')
 assert not errors,errors
 b.close()
