"""WebGL unavailable, synthetic storage faults, market cycles and full warehouse."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
from subprocess import check_output
import json
root=Path(__file__).resolve().parent
url='https://shelter.test/'
game=(root/'Skybreak.html').read_bytes()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 c=b.new_context(offline=True)
 c.route(url,lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=game))
 t=c.new_page()
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.add_init_script("""()=>{
   const get=HTMLCanvasElement.prototype.getContext;
   HTMLCanvasElement.prototype.getContext=function(kind,...args){
    return kind.startsWith('webgl')?null:get.call(this,kind,...args)
   }
 }""".join(['(',')()']))
 t.goto(url);enter8(t)
 t.wait_for_function("document.querySelector('#dock').innerText.includes('3D 不可用')")
 t.click('#storageLink');t.click('[data-stock=journal]')
 with t.expect_download() as download:t.click('[data-stock=download]')
 assert json.loads(download.value.path().read_text())['coins']==10000 and not errors,errors
 print('PASS no WebGL, export from warehouse')
 t.close()
 c.add_init_script("const frame6=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==='loop'?0:frame6(f)")
 t=c.new_page()
 js=t.evaluate
 t.goto(url);enter8(t)
 assert js("manifest.refresh()")
 try:
  old=check_output(['git','show','421f845:vector/Skybreak.html'],cwd=root)
 except Exception:
  print('SKIP original test 5 page requires Git history')
 else:
  u=c.new_page()
  u.route(url+'old',lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=old))
  u.goto(url+'old')
  assert u.evaluate('manifest.acquire()') and not js('manifest.refresh()')
  u.evaluate('manifest.free()')
  assert js('manifest.acquire()') and not u.evaluate('manifest.acquire()')
  js('manifest.free()');u.close()
  print('PASS test 5 and 7 mutual exclusion')
 assert js("""async()=>{
   const q=quoteDeal({op:'buy',key:'w9'}),raw=manifest.backup(),key='skybreak.manifest.3';
   const store=Storage.prototype.setItem,get=Storage.prototype.getItem;
   const snap=localStorage.getItem(key);let mismatch=false,failed=false;
   Storage.prototype.setItem=function(k,v){store.call(this,k,v);mismatch=k===key&&v!==snap};
   Storage.prototype.getItem=function(k){return mismatch&&k===key?'{}':get.call(this,k)};
   try{await confirmDeal(q)}catch{failed=true}finally{
    Storage.prototype.setItem=store;Storage.prototype.getItem=get
   }
   if(!failed||manifest.backup()!==raw||localStorage.getItem(key)!==snap)return false;
   await confirmDeal(q);
   try{await confirmDeal(q);return false}catch{}
   await confirmDeal(quoteDeal({op:'buy',key:'w9'}));
   await manifest.refresh();if(listing(manifest.data,'w9').left!==0)return false;
   await manifest.acquire();const r=manifest.begin([]);manifest.settle(r.id,[],'放弃');manifest.free();
   return listing(manifest.data,'w9').left===0
 }""")
 print('PASS readback mismatch restored, stale quote rejected, rare stock unchanged by abandonment')
 assert js("""async()=>{
   const d=structuredClone(manifest.data);
   d.coins=50000;
   const atStart=d.coins;
   for(let i=0;i<5;i++){
     d.epoch++;d.sold={};
     applyDeal(d,{op:'buy',key:'rifle',n:300});
     for(const o of d.stock.filter(o=>o.key==='rifle'))while(o.n&&d.stock.includes(o))applyDeal(d,{op:'sell',pid:o.pid,n:1});
     const v=mint('v3',1);v.hp=5;d.stock.push(v);const before=d.coins+cashOut(v);
     applyDeal(d,{op:'repair',pid:v.pid});applyDeal(d,{op:'sell',pid:v.pid});
     if(d.coins>before)return false
   }
   return d.coins<atStart&&d.stock.length===2
 }""")
 print('PASS 1500 individual bullet sales, 5 batch changes, repair and resale')
 assert js("""async()=>{
   const pid=manifest.data.stock[0].pid;
   for(const op of ['equip','policy'])await confirmDeal(quoteDeal({op,pid}));
   await prepare();await manifest.acquire();
   resetGame('raid',{...manifest.begin([pid]),seed:6});proceed();
   const o=activeGun();
   if(o.pid!==pid||transact('emain','drop',true).error||!s.raid.forfeit.has(pid))throw Error('drop');
   settleRaid('阵亡');home();await manifest.refresh();
   if(manifest.data.stock.length!==1||manifest.data.returns.length||manifest.data.last.claims.length)return false;
   await manifest.update(manifest.data.rev,d=>{
    while(d.stock.length<60)d.stock.push(mint('chip',1));return d
   });
   await manifest.acquire();const r=manifest.begin([]);
   manifest.settle(r.id,[mint('metal',1)],'撤离成功');manifest.free();
   return manifest.data.inbox.length===1&&manifest.data.stock.length===60
 }""")
 print('PASS voluntary drop exclusion, full warehouse overflow')
 t.reload();enter8(t)
 assert js("async()=>await manifest.refresh()&&manifest.data.inbox[0].key==='metal'")
 print('PASS pending item persisted across reload')
 b.close()
