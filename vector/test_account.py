"""Isolated test 5 snapshot, atomic quotes, contention and migration."""
from enter8 import enter8
import json
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
root=Path(__file__).parent
old=json.loads((root/'phase6/legacy.json').read_text())
url='https://base.test/play'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 c=b.new_context(offline=True)
 c.route(url,lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
 c.add_init_script('const nextFrame=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==="loop"?0:nextFrame(f)')
 t=c.new_page()
 js=t.evaluate
 t.goto(url);enter8(t)
 def seed(snapshot=old):
  js("""s=>{localStorage.clear();localStorage.setItem('skybreak.manifest.1',JSON.stringify(s))}""",snapshot)
  t.reload();enter8(t)
  assert js('manifest.refresh()')
  return js('manifest.data')
 d=seed()
 assert d['stock']==old['stock'] and js("localStorage['skybreak.manifest.1']===localStorage['skybreak.manifest.1.backup']")
 assert js("""()=>{
  const a=manifest.data.stock[0];
  for(const patch of [{rounds:999},{n:0},{pid:''},{mods:{sight:a}},{chamber:4}]){
   try{manifest.preview(JSON.stringify({...manifest.data,stock:[{...a,...patch}]}));return false}catch{}
  }return true
 }""")
 assert js("""()=>{try{manifest.preview(JSON.stringify({...manifest.data,stock:[...manifest.data.stock,manifest.data.stock[0]]}));return false}catch{return true}}""")
 print('PASS legacy identities and corrupt/duplicate validation')
 big={**old,'stock':[dict(old['stock'][2],pid='v'+str(i)) for i in range(68)],'flight':dict(id='a',before=10000,stake=0,safe=[old['stock'][3]])}
 d=seed(big)
 assert len(d['inbox'])==9 and not d['flight'] and d['last']['reason']=='中断放弃'
 t.reload();enter8(t)
 assert js("manifest.refresh()") and js("manifest.data.inbox.length") == 9
 assert js("""async()=>{
   const d=manifest.data;
   try{quoteDeal({op:'claim',pid:d.inbox[0].pid});return false}catch{}
   await confirmDeal(quoteDeal({op:'expand'}));
   await confirmDeal(quoteDeal({op:'claim',pid:d.inbox[0].pid}));
   return manifest.data.stock.length===61&&manifest.data.inbox.length===8
 }""")
 print('PASS legacy interruption, overflow, expansion and claim')
 seed({**old,'stock':[dict(old['stock'][0],mods={}),old['stock'][3]]})
 u=c.new_page()
 u.goto(url);enter8(u)
 assert u.evaluate("manifest.refresh()")
 for page in [t,u]:page.evaluate("window.sale=quoteDeal({op:'sell',pid:manifest.data.stock[1].pid})")
 assert js('confirmDeal(sale).then(d=>d.coins)')==13000
 assert u.evaluate('confirmDeal(sale).then(()=>false,()=>true)')
 u.close()
 print('PASS 10000 + 3000 = 13000, second tab rejected')
 assert js("""async()=>{
   window.gun=manifest.data.stock[0].pid;window.deal=c=>confirmDeal(quoteDeal({pid:gun,...c}));
   const q=quoteDeal({op:'buy',list:[['x4',1],['rifle',60],['aid',2]]});
   const raw=manifest.backup(),write=Storage.prototype.setItem;
   Storage.prototype.setItem=()=>{throw Error('quota')};
   try{await confirmDeal(q);return false}catch{}finally{Storage.prototype.setItem=write}
   if(manifest.backup()!==raw)return false;
   await confirmDeal(q);
   const a=manifest.data.stock.find(o=>o.key==='x4');
   await deal({op:'fit',pid:a.pid,to:gun});bench.save(3,{sight:'x4'});
   await deal({op:'blueprint'});await deal({op:'equip'});
   const policy=quoteDeal({op:'policy',pid:gun});await confirmDeal(policy);
   try{await confirmDeal(policy);return false}catch{}
   await deal({op:'save',slot:0});
   return manifest.data.coins===11240&&manifest.data.stock[0].mods.sight.pid===a.pid
 }""")
 print('PASS quota rollback, 13000 - 1760 = 11240, reuse optic, policy once')
 assert js("""async()=>{
   await prepare();
   if(!await manifest.acquire())return false;
   const run=manifest.begin([gun]);resetGame('raid',{...run,seed:2});proceed();
   if(activeGun().rounds!==17||manifest.data.coins!==11000)return false;
   activeGun().rounds=13;settleRaid('阵亡');settleRaid('阵亡');
   if(manifest.data.returns.length!==1)return false;
   manifest.recover();manifest.recover();home();return true
 }""")
 t.reload();enter8(t)
 assert js("""async()=>{
   await manifest.refresh();const d=manifest.data,w=d.stock.filter(o=>o.mods);
   if(w.length!==1||w[0].rounds||w[0].mods.sight||d.coins!==11000||d.stock.length!==3)return false;
   const raw=manifest.backup();
   try{quoteDeal({op:'buy',list:[['rifle',900],['rifle',900],['wrap',1],['light',22]]});return false}catch{}
   return raw===manifest.backup()
 }""")
 print('PASS 11240 - 240 = 11000, death, repeated claim, reload, insufficient funds',js('manifest.data.stock.map(o=>[o.key,o.n,o.pid])'))
 assert js("manifest.data.stock.find(o=>o.mods).pid")==old['stock'][0]['pid']
 print('mixed',js((root/'test_mix.js').read_text()))
 for point in ['prepare','resetGame','render','write']:
  seed()
  js("""async point=>{
    let pid=manifest.data.stock[0].pid;
    for(const op of ['equip','policy'])await confirmDeal(quoteDeal({op,pid}));
    await outfit();
    if(point==='write')Storage.prototype.setItem=()=>{throw Error('quota')};
    else window[point]=()=>{throw Error('injected '+point)};
    launchRaid()
  }""",point)
  t.wait_for_function("panel==='error'")
  for _ in range(2):
   t.reload();enter8(t)
   assert js("manifest.refresh()")
   assert js("manifest.data.stock")==old['stock'] and js("manifest.data.coins===10000&&!manifest.data.flight&&!manifest.data.stats[0].runs")
  print('PASS loading failure',point,'2 reloads')
 b.close()
