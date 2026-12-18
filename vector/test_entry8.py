"""Cold load with real input, original intro assets and protected data under Web Locks."""
from rig8 import *
from enter8 import enter8
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 url='https://door.test/Skybreak.html'
 html=(root/'Skybreak.html').read_bytes()
 for i,(w,h,key) in enumerate([(1366,768,'Enter'),(390,844,'tap'),(844,390,'double'),(1600,900,'Space')]):
  c=b.new_context(offline=True,has_touch=i in (1,2),reduced_motion='reduce' if i==1 else 'no-preference',viewport=dict(width=w,height=h))
  c.route(url,lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
  c.add_init_script("""window.changes=0;const put=Storage.prototype.setItem;
   Storage.prototype.setItem=function(...args){changes++;return put.apply(this,args)};
   const raf=window.requestAnimationFrame.bind(window);
   requestAnimationFrame=f=>f.name==='loop'&&document.querySelector('#front.live')?0:raf(f);
   document.addEventListener('click',e=>{if(e.target.closest('#enterGame'))window.click8=performance.now()},true)""")
  if i==3:c.add_init_script("window.AudioContext=class{constructor(){throw Error('blocked')}}")
  t=c.new_page();t.set_default_timeout(120000);js=t.evaluate;errors=[]
  t.on('pageerror',lambda e:errors.append(e.stack))
  t.goto(url);cover=js("performance.now()")
  t.wait_for_timeout(15020)
  assert js("""()=>{const b=$('#enterGame'),r=b.getBoundingClientRect();return r.bottom<innerHeight&&r.left>0&&
    b.innerText==='进入游戏'&&front.inert&&!live&&!localStorage.length&&!changes&&!document.pointerLockElement&&state==='menu'}""")
  if '--capture' in sys.argv:t.screenshot(path=out/f'entry{w}.jpg',quality=93)
  if key=='tap':t.tap('#enterGame')
  elif key=='double':t.dblclick('#enterGame')
  else:
   for n in range(4):t.keyboard.down(key)
   t.keyboard.up(key)
  t.wait_for_selector('#front.live',state='attached')
  t.wait_for_selector('#introGate',state='detached')
  assert js("!front.inert&&state==='menu'&&!manifest.data.flight&&!modal.open&&manifest.data.book.serial===0&&manifest.data.coins===10000&&[...$$('#modes button')].map(b=>b.dataset.do.slice(5)).sort().join()==='classic,defuse,raid,range,royale,team'&&!document.pointerLockElement")
  print('PASS',w,h,key,'cover ms',cover,'entry to live ms',js('performance.now()-click8'),flush=True)
  if '--capture' in sys.argv:t.screenshot(path=out/f'base{w}.jpg',quality=91)
  t.click('[data-base=archive]')
  t.locator('.files7').wait_for(state='visible',timeout=15000)
  assert js("panel==='archive'&&modal.open")
  t.reload();assert js("front.inert&&!live&&!changes")
  assert not errors,errors;c.close()
 b.close()
with rig() as (t,js,snap):
 print(js("""async()=>{
   const d=structuredClone(manifest.data),a=new Date();a.setDate(a.getDate()-1);
   const p=career.daily(career.day(+a));p.items.forEach(o=>o.n=career.tasks[o.id][2]);
   d.book.daily=p;career.rollDay(d.book);
   const prev=d.book.previous[0];if(!prev)throw Error('window');
   d.book.previous.push(structuredClone(prev));
   if(career.prizes(d.book).length!==4)throw Error('IDs');
   const before=localStorage.getItem(manifest.key);
   let rejected=false;try{manifest.preview(archive.pack(d))}catch{rejected=true}
   if(!rejected||localStorage.getItem(manifest.key)!==before)throw Error('preview');
   d.book.previous.pop();
   await manifest.update(d.rev,()=>d);
   const stale=manifest.data.rev;
   const put=Storage.prototype.setItem;
   Storage.prototype.setItem=()=>{throw Error('quota')};
   try{await manifest.update(stale,n=>{career.claim(n,'all');return n})}catch{}
   Storage.prototype.setItem=put;
   if(manifest.data.book.xp!==0||manifest.data.rev!==stale)throw Error('partial');
   return ['PASS duplicate real previous day & quota failure',stale]
 }"""))
 u=t.context.new_page();u.goto(t.url);enter8(u);assert u.evaluate('manifest.refresh()')
 code="""()=>{window.reward8=manifest.update(manifest.data.rev,d=>{career.claim(d,'all');return d}).then(()=>1,()=>0)}"""
 t.evaluate(code);u.evaluate(code)
 assert js('reward8')+u.evaluate('reward8')==1
 assert js('manifest.refresh()')
 print(js("""async()=>{
   const d=manifest.data;
   if(d.coins!==10100||d.book.xp!==150)throw Error('wallet');
   const raw=archive.pack(d);
   for(let i=0;i<2;i++){
    await manifest.restore(manifest.preview(raw),manifest.data.rev);
    if(career.prizes(manifest.data.book).length||manifest.data.coins!==10100||manifest.data.book.xp!==150)throw Error('reimport')
   }
   return ['PASS double tab, retry, restore x2',d.coins,d.book.xp]
 }"""))
 u.close()
 assert js("async()=>{await manifest.acquire();return !!manifest.begin([])}")
 for n in range(2):
  t.reload()
  assert js("front.inert&&!live&&!!JSON.parse(localStorage.getItem(manifest.key)).flight")== (n==0)
  enter8(t);assert js('manifest.refresh()')
  assert js("manifest.data.book.serial===1&&!manifest.data.flight&&manifest.data.book.reports[0].result==='中断放弃'")
 print('PASS in-flight recovery after entry only, two reloads')
