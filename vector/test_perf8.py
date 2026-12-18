"""Fixed common walk, warm interleaved WebGL readbacks in offline Chromium."""
from rig8 import *
from statistics import median
from math import ceil
from subprocess import check_output
old=check_output(['git','show','88085e9:vector/Skybreak.html'],cwd=root)
html=(root/'Skybreak.html').read_bytes()
with rig((1600,900),auto=False) as (t,js,snap):
 def open_page(name,body):
  page=t.context.new_page()
  url=f'https://{name}.test/'
  page.route(url,lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=body))
  page.goto(url)
  return page
 def setup(page):
  if page.locator('#enterGame').count():
   page.keyboard.press('Enter')
   page.wait_for_selector('#introGate',state='detached')
  run=page.evaluate
  assert run("manifest.refresh()")
  run("""async()=>{
    pref.quality='low';await prepare();resize();pref.difficulty=0;pref.primary=3;
    resetGame('raid',{id:uniqueId(),load:[],practice:true,seed:0,weather:0});proceed();
    Sound.unlock();clearObjects();s.raid.reserve=0;
    const gl=display.getContext(),buffer=new Uint8Array(4);
    display.info.autoReset=false;
    window.sample8=()=>{
      display.info.reset();
      const start=performance.now();
      advance8(2);render(.02);
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buffer);
      const {calls,triangles}=display.info.render,{geometries,textures}=display.info.memory;
      return [Math.round(performance.now()-start),calls,triangles,geometries,textures,
        Sound.portNodes?.()||0,new TextEncoder().encode(JSON.stringify(manifest.data)).length]
    }
    p.yaw=0;p.pitch=0;input.forward=true;
  }""")
  return run
 baseline=setup(open_page('baseline',old))
 current=setup(t)
 # These two diagnostic scenes remove only the draw layer, never collision or gameplay.
 offscreen=setup(open_page('objects',html))
 offscreen("""()=>{
    fleet.cars[0].model.parent.visible=false;
    portDamage.list[0].group.parent.visible=false
 }""")
 # Use the same packaged scene with only the additional per-pixel lamp work bypassed.
 lights=setup(open_page('lighting',html.replace(b'vec3 localLight(vec3 p){',b'vec3 localLight(vec3 p){return vec3(0.);')))
 def bench(cases,n,warmup):
  data={k:[] for k in cases}
  for i in range(n+warmup):
   keys=list(cases)
   # Rotate first and last to avoid one process always hitting a CPU quota boundary.
   for k in keys[i%len(keys):]+keys[:i%len(keys)]:
    frame=cases[k]('sample8()')
    if i>=warmup:data[k].append(frame)
  med={}
  for k,rows in data.items():
   elapsed=[e[0] for e in rows];med[k]=median(elapsed)
   print(k,'ms',elapsed,'median',med[k],'p95',sorted(elapsed)[ceil(.95*n)-1],
         'calls triangles geo textures extra audio nodes bytes',rows[-1][1:],flush=True)
  return med
 for evaluate in [baseline,current,offscreen,lights]:
  evaluate("if(state==='paused')proceed();input.forward=true")
 med=bench({'7 walk':baseline,'8 walk':current,'8 hide dynamic meshes':offscreen,'8 no localLight':lights},25,8)
 positions=[f("[s.time,...p.pos.toArray(),p.yaw,p.pitch]") for f in [baseline,current,offscreen,lights]]
 print('endpoints',positions,flush=True)
 assert all(abs(a-b)<.0001 for at in positions[1:] for a,b in zip(positions[0],at))
 print('matched delta %',round((med['8 walk']/med['7 walk']-1)*100,2),flush=True)
 js("""()=>{
    resetGame('raid',{id:uniqueId(),load:[],practice:true,seed:0,weather:7});
    p.pos.set(-3.81,0,10.71);p.eye.set(-3.81,1.72,10.71);
    if(!fleet.enter(fleet.cars[0]))throw Error('driver');
    fleet.action('cam');input.forward=true;portDamage.hit(portDamage.list[0],100);fleet.hurtCar(s.driver,112);
    window.wetSample8=sample8;
    window.sample8=()=>{
      if(effects.length<22)splinters(s.driver.center,0x9cebe8,20,1.7);
      return wetSample8()
    }
 }""")
 bench({'8 wet night, chase, lights, smoke and debris':current},25,8)
