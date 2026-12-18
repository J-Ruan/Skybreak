"""Paired V8/current walk and 16/32 workload samples, offline SwiftShader.
Replay fixtures only for staging. No replacement assets, reduced actor counts
or altered visibility settings within a stage."""
from rig9 import *
from statistics import median
from math import ceil
from subprocess import check_output
import json
def summary(key,rows):
 times=[q[0] for q in rows]
 print(key,'median/p95/worst',median(times),sorted(times)[ceil(len(times)*.95)-1],max(times),
   'total CPU+submit readback calls triangles meshes textures heapMiB live',json.dumps(rows),flush=True)
 return median(times)
with rig((960,540)) as (t,js,snap):
 print(js("""()=>{
   const gl=display.getContext(),v=gl.getExtension('WEBGL_debug_renderer_info');
   return [navigator.userAgent,gl.getParameter(v?v.UNMASKED_RENDERER_WEBGL:gl.RENDERER),gl.drawingBufferWidth,gl.drawingBufferHeight,pref.quality]
 }"""))
 b=t.context.new_page();b.set_default_timeout(120000);b.route('https://old.test/',lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=check_output(['git','show','10f641c:vector/Skybreak.html'])))
 b.goto('https://old.test/');b.keyboard.press('Enter');b.wait_for_selector('#introGate',state='detached')
 pages=[b,t]
 faults=[]
 b.on('pageerror',lambda e:faults.append(e.stack))
 if '--diagnose' in sys.argv:
  # Change only the harbour fragment shader in an in-memory control.
  old=check_output(['git','show','10f641c:vector/surfaces.js'])
  current=(root/'surfaces.js').read_bytes()
  def shader(src):
   return src[src.index(b'        vec2 q=wp.xz;'):src.index(b'        float mid=texture2D(dust,q*.157)')]
  html=(root/'Skybreak.html').read_bytes()
  assert html.count(shader(current))==1
  control=html.replace(shader(current),shader(old))
  c=t.context.new_page();pages.append(c)
  c.on('pageerror',lambda e:faults.append(e.stack))
  c.route('https://control.test/',lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=control))
  c.goto('https://control.test/');c.keyboard.press('Enter');c.wait_for_selector('#introGate',state='detached')
 for page in pages:
  page.evaluate("""async()=>{
    await manifest.refresh();pref.mute=true;pref.quality='low';await prepare();resize();pref.primary=3;
    state='play';resetGame('raid',{id:uniqueId(),load:[],practice:true,seed:0,weather:0});
    clearObjects();s.raid.reserve=0;p.yaw=0;p.pitch=0;input.forward=true;
    const gl=display.getContext(),out=new Uint8Array(4);
    display.info.autoReset=false;
    window.measure9=()=>{
      display.info.reset();const a=performance.now();
      advance8(3);render(.03);const b=performance.now();
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,out);
      const end=performance.now(),d=display.info;
      return [end-a,b-a,end-b,d.render.calls,d.render.triangles,d.memory.geometries,d.memory.textures,performance.memory.usedJSHeapSize/1048576,s.match?.alive().length||0].map(n=>round(n*10)/10)
    }
  }""")
 rows=[[] for page in pages]
 for page in pages:page.evaluate("if(state==='paused')proceed();input.forward=true")
 for i in range(30):
  for j in [(i+k)%len(pages) for k in range(len(pages))]:
   r=pages[j].evaluate('measure9()')
   if i>=5:rows[j].append(r)
 assert b.evaluate('p.pos.toArray()')==js('p.pos.toArray()')
 x=summary('v8',rows[0]);y=summary('v9',rows[1])
 print('paired delta',round((y/x-1)*100,2),'%',flush=True)
 if len(pages)>2:
  assert c.evaluate('p.pos.toArray()')==js('p.pos.toArray()')
  summary('control',rows[2]);c.close()
 b.close();t.bring_to_front()
 assert not faults,faults
 if '--walk' in sys.argv:sys.exit(0)
 for n in [16,32]:
  js("""n=>{resetInput();resetGame('royale',{n,seed:14});state='play';window.m9=s.match;window.at9=(x,z,yaw=0)=>{
    p.pos.set(x,0,z);p.eye.copy(p.pos);p.eye.y+=1.72;p.yaw=yaw;p.pitch=-.1;p.ground=true;p.vel.set(0,0,0)
  }}""",n)
  for name,fn in [
    ('flight',''),
    ('jump','m9.jump(m9.me);advance8(538)'),
    ('contact',"""advance8(990);at9(-19,16);input.fire=true;
      for(const u of m9.players.slice(1,6)){
        u.air=false;u.actor.hidden=false;u.pos.set(-24+u.id*2,0,1);u.actor.pos.copy(u.pos);u.actor.pos.y+=1.22;u.actor.facing=0
      }"""),
    ('drive',"""resetInput();const v=fleet.cars[0];at9(v.x+2.1,v.z);climate.reset(13,7);
      if(!fleet.enter(v))throw Error('seat');input.forward=true;fleet.action('lights');fleet.action('cam')"""),
    ('final',"""resetInput();s.driver.speed=0;fleet.leave();at9(-32,127);
      m9.stage=6;m9.dps=20;m9.phase='closing';m9.deadline=s.time+17;
      m9.origin={x:-32,z:127,r:6};m9.next={x:-32,z:127,r:0};climate.reset(9,2)""")]:
    js('()=>{'+fn+'}')
    records=[js('measure9()') for _ in range(15)]
    summary(str(n)+' '+name,records[3:])
    assert js('!s.match.me.dead&&!s.match.ends'),js('[s.time,s.match.me.reason,s.match.result]')
 print('PASS')
