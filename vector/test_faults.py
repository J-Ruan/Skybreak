"""Controlled failures and task protection. Use only disposable browser profiles."""
from enter8 import enter8
from playwright.sync_api import sync_playwright
from shutil import which
from pathlib import Path
import json,sys
root=Path(__file__).resolve().parent
url='https://skybreak.test/fault'
before='--before' in sys.argv
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 c=b.new_context(offline=True)
 c.add_init_script('const nextFrame=requestAnimationFrame.bind(window);requestAnimationFrame=f=>f.name==="loop"?0:nextFrame(f)')
 c.route(url,lambda r:r.fulfill(content_type='text/html; charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
 t=c.new_page()
 js=t.evaluate
 t.goto(url);enter8(t)
 js("""async()=>{
   requestAnimationFrame=()=>{};build();live=true;
   if(!await manifest.acquire())throw Error('lease');
   resetGame('raid',{...manifest.begin([]),seed:2,contract:1});proceed();
   const w=makeItem('w3',1,{sight:'x4'});w.rounds=17;
   for(const o of [w,makeItem('w3'),makeItem('v3'),makeItem('file')])stow(o);
   G.bag.find(v=>v?.key==='v3').hp=19;
   s.raid.holding=s.raid.pads[0];settleRaid('撤离成功')
 }""")
 if before:
  (root/'legacy.json').write_text(js('JSON.stringify(manifest.data,null,2)'))
 js('outfit()')
 js("modeAction('look0')")
 print('view',js('selection.length'),flush=True)
 assert js("selection.length")==int(before)
 if not before:js("modeAction('toggleLoad')")
 js("""()=>{
  prepare=async()=>{throw Error('injected')};modeAction('launchRaid')
 }""")
 t.wait_for_function("panel==='error'")
 t.reload();enter8(t)
 js("outfit()")
 print('reopen',js("manifest.data.stock.map(o=>o.rounds||o.key)"),flush=True)
 assert js("manifest.data.stock.some(o=>o.rounds===17)")== (not before)
 if before:sys.exit(0)
 assert js("""async()=>{
  requestAnimationFrame=()=>{};build();live=true;
  resetGame('range',{id:3});proceed();const cold=spreadFor();
  p.shot=true;tick(.01);if(!p.heat)return false;
  labPanel();labAction('labRetry');
  if(spreadFor()!==cold||p.heat||p.shot||p.returnYaw||p.delay||p.finger)return false;
  for(const cmd of ['labGun3','labStock','part-x4']){
    p.shot=true;tick(.01);labPanel(true);labAction(cmd);
    if(p.heat||p.chain||p.finger||p.returnPitch)return false;proceed()
  }
  resetGame('raid',{id:'test',seed:2,practice:true,load:[],contract:1});proceed();
  const box=taskItem('case');stow(box);p.hp=96;quickMed();if(G.med||!beginUse(box))return false;
  stow(makeItem('case'));tidy();quickMed();if(!G.med||G.med.uid===box.uid)return false;
  cancelUse();if(!hasTask())return false;
  const key='b'+G.bag.indexOf(box);
  if(transact(key,'drop',true).error||hasTask())return false;
  if(transact('n'+box.uid,'take',true).error)return false;
  return hasTask()&&p.hp===96
 }""")
 print('PASS cold retry, sealed case, normal case, cancel, drop and recover')
 b.close()
