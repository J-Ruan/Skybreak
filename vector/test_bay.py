"""Single renderer startup, frame timings and real Web Audio buffer playback."""
from enter8 import enter8
from pathlib import Path
from shutil import which
from statistics import median
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 c=b.new_context(offline=True,viewport=dict(width=1600,height=900))
 t=c.new_page()
 t.set_default_timeout(90000)
 url='https://bench.test/base'
 t.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
 t.add_init_script("""(()=>{
  const frame=requestAnimationFrame.bind(window);
  requestAnimationFrame=f=>f.name==='loop'&&document.querySelector('#front.live')?0:frame(f);
  const begin=AudioBufferSourceNode.prototype.start;
  window.bayCalls=[];
  AudioBufferSourceNode.prototype.start=function(...args){bayCalls.push(this);return begin.apply(this,args)};
  document.addEventListener('DOMContentLoaded',()=>{window.baseDOM=performance.now()});
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-base=roles]')&&e.isTrusted)window.first6=performance.now()
  },true)
 })()""")
 js=t.evaluate
 t.goto(url,wait_until='domcontentloaded')
 print('interactive cover',js("performance.now()"),flush=True)
 js("document.addEventListener('click',()=>window.entry8=performance.now(),{capture:true,once:true})")
 enter8(t)
 t.click('[data-base=roles]')
 t.wait_for_function("front.classList.contains('gallery')")
 print('DOM, trusted click, visible response (ms)',js('[baseDOM,first6,performance.now()]'),flush=True)
 t.wait_for_function("front.classList.contains('live')")
 print('entry to live bay (ms)',js('performance.now()-entry8'),flush=True)
 t.click('#navigation [data-base=base]')
 js("""()=>{
    window.measure6=(i)=>{
      const gl=display.getContext();
      display.info.autoReset=false;display.info.reset();
      const t=performance.now();
      lobby.view.paint(2+i*.02,-.13,0,0,0);
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
      return [Math.round(performance.now()-t),display.info.render.calls,display.info.render.triangles,
          display.info.memory.geometries,display.info.memory.textures]
    }
 }""")
 for quality in ['auto','low','high']:
  js('q=>{pref.quality=q;resize();measure6(0)}',quality)
  rows=[js('measure6('+str(i)+')') for i in range(1,6)]
  print(quality,rows,'median',median(r[0] for r in rows),flush=True)
 playback=js("""()=>{
   const sizes=[];
   for(let i=0;i<9;i++){
     const length=bayCalls.length;
     Sound.speak(i);
     const data=bayCalls.at(-1).buffer.getChannelData(0);
     if(bayCalls.length!==length+1||!data.some(f=>Math.abs(f)>.08))throw Error('silent '+i);
     sizes.push(data.length)
   }
   Sound.hush();return sizes
 }""")
 assert len(set(playback))==9
 print('PASS 8 selection calls and broadcast',playback)
 b.close()
