"""Temporary profiles, forced context loss. Real WebGL2 and driver control,
not thermal or hardware GPU evidence. Capture antialias and mirror render passes.
"""
import sys,json,hashlib
from pathlib import Path
from shutil import which
from playwright.sync_api import sync_playwright
out,game=map(Path,sys.argv[1:])
out.mkdir(parents=True,exist_ok=False)
main={'sha256':hashlib.sha256(game.read_bytes()).hexdigest(),'cases':[],'errors':[]}
def save():
 (out/'result.json').write_text(json.dumps(main,indent=1,ensure_ascii=False))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=which('chromium'))
 for quality,size in [('low',(844,390)),('auto',(1366,768)),('high',(1280,720)),('ultra',(1920,1080))]:
  w,h=size
  t=b.new_page(viewport={'width':w,'height':h},has_touch=w<1000,offline=True)
  t.set_default_timeout(55000)
  t.on('pageerror',lambda e:main['errors'].append(e.stack))
  t.route('https://context.test/',lambda r:r.fulfill(body=game.read_bytes(),content_type='text/html;charset=utf-8'))
  t.add_init_script("localStorage.setItem('skybreak.v1',JSON.stringify({quality:'%s'}))"%quality)
  t.goto('https://context.test/')
  t.click('#enterGame')
  t.wait_for_selector('#front.live')
  js=t.evaluate
  data={'quality':quality,'size':size,'observations':[]}
  main['cases'].append(data)
  js("""()=>{
    window.passes=[];window.gpuEvents=[];
    const render=display.render;
    display.render=function(scene,camera){
      const dest=this.getRenderTarget();
      if(passes.length<100)passes.push({at:performance.now(),target:dest?[dest.width,dest.height]:null,
        camera:camera.position.toArray(),room:harborRooms.active});
      return render.apply(this,arguments)
    };
    for(const name of ['webglcontextlost','webglcontextrestored'])
      cv.addEventListener(name,e=>gpuEvents.push([e.type,performance.now()]));
  }""")
  def look(k):
   t.wait_for_timeout(900)
   v=js("""()=>{let g=display.getContext();return {quality:pref.quality,
     viewport:[W,H],actual:[g.drawingBufferWidth,g.drawingBufferHeight],
     antialias:g.getContextAttributes()?.antialias,events:gpuEvents,error:g.getError(),
     passes:passes.splice(0),info:display.info.memory,station:harborRooms.active,
     sw:!!lobby.view.actor?.parent,pose:lobby.view.cam.matrixWorld.elements,
     programs:display.info.programs.length,driver:g.getParameter(g.RENDERER)}}""")
   v['key']=k;data['observations'].append(v);save()
   print(quality,k,v['actual'],v['antialias'],len(v['passes']),v['error'],flush=True)
   assert not v['error'] and v['quality']==quality and not main['errors']
   t.screenshot(path=out/(quality+'-'+k+'.jpg'),quality=94)
   return v
  try:
   t.wait_for_function('passes.length>0')
   first=look('first')
   if quality in ['high','ultra']:
    assert any(p['target'] and p['camera'][1]<0 for p in first['passes']),first
   t.set_viewport_size({'width':h,'height':w})
   t.wait_for_function('W<H')
   look('rotate')
   t.set_viewport_size({'width':w,'height':h})
   t.wait_for_function('W>H')
   t.click('#start')
   t.wait_for_function("document.body.dataset.station==='port'")
   look('port')
   assert js("()=>{window.loss=display.getContext().getExtension('WEBGL_lose_context');loss?.loseContext();return !!loss}")
   t.wait_for_function("gpuEvents.length===1")
   t.wait_for_timeout(920)
   js("loss.restoreContext()")
   t.wait_for_function("gpuEvents.length===2&&document.body.dataset.station==='port'")
   t.wait_for_function("passes.length>0")
   look('restored')
   t.click('#modal [data-do=back]')
   t.wait_for_function("!harborRooms.active&&!modal.open&&lobby.view.actor?.parent&&passes.some(x=>!x.room)")
   look('home')
  except Exception as e:
   data['error']=str(e)[:535]
   print(quality,data['error'],flush=True)
  finally:
   save();t.close()
 b.close()
assert not main['errors'] and not any('error'in o for o in main['cases'])
