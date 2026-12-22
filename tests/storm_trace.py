"""Diagnostic only. No game changes. Capture cold tasks and the moving Three UUID stream."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from shutil import which
with sync_playwright() as p:
 for file in sys.argv[1:]:
  b=p.chromium.launch(executable_path=which('chromium'))
  t=b.new_page(has_touch=True,viewport={'width':844,'height':390},offline=True)
  t.route('https://entry.test/',lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=Path(file).read_bytes()))
  t.add_init_script('''window.uuidCountAS=0;const randAS=Math.random;Math.random=()=>{uuidCountAS++;return randAS()}''')
  t.on("pageerror",lambda e: print(e.stack,flush=True))
  t.on("console",lambda e:print(e.text[:200],flush=True) if e.type=="warning" else None)
  t.goto('https://entry.test/')
  t.evaluate('''()=>{
   window.stormLog=[];
   const log=(...a)=>stormLog.push([performance.now()|0,uuidCountAS,...a]);
   function wrap(f,k){return function(...a){
     const start=performance.now();log(k);
     try{return f.apply(this,a)}finally{log('end',k,performance.now()-start)}
   }}
   makeHangar=wrap(makeHangar,'make');lighting=wrap(lighting,'lighting');createRig=wrap(createRig,'rig');
   lobby.frame=wrap(lobby.frame,'frame');Sound.unlock=wrap(Sound.unlock,'unlock');
   city=wrap(city,'city');Sound.warm=wrap(Sound.warm,'sound');
   for(let key of ['pointerdown','click'])document.addEventListener(key,e=>log(key,e.timeStamp),true);
   new PerformanceObserver(l=>{for(const x of l.getEntries())log('long',x.startTime,x.duration)}).observe({type:'longtask'});
   window.ptAS=null;
   new MutationObserver(()=>{
      if(!ptAS&&front.classList.contains('live')&&!front.inert){
       const r=document.querySelector('#start').getBoundingClientRect();window.ptAS=[r.x+r.width/2,r.y+r.height/2];log('hit')
      }
   }).observe(front,{attributes:true});
  }''')
  t.tap('#enterGame');t.wait_for_function('!!ptAS')
  t.touchscreen.tap(*t.evaluate('ptAS'));t.wait_for_selector('[data-do=launchRaid]')
  print(file,t.evaluate('[stormLog,uuidCountAS]'),flush=True)
  b.close()
