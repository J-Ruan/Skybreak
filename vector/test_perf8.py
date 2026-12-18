"""Matched seed and view. No browser animation clock. GPU work synchronized by readPixels."""
from rig8 import *
from statistics import median
from math import ceil
from tempfile import TemporaryDirectory
from subprocess import check_output
def measure(source,version):
 with rig((1600,900),source=source) as (t,js,snap):
  js("""()=>{
    pref.quality='low';resize();pref.difficulty=0;pref.primary=3;
    resetGame('raid',{id:uniqueId(),load:[],practice:true,seed:0,weather:0});proceed();
    Sound.unlock();clearObjects();s.raid.reserve=0;
    window.sample8=()=>{
      const gl=display.getContext();display.info.autoReset=false;display.info.reset();
      const start=performance.now();
      advance8(2);render(.02);
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
      const {calls,triangles}=display.info.render,{geometries,textures}=display.info.memory;
      return [Math.round(performance.now()-start),calls,triangles,geometries,textures,
        Sound.portNodes?.()||0,JSON.stringify(manifest.data).length,new TextEncoder().encode(JSON.stringify(manifest.data)).length]
    }
    input.forward=true;
  }""")
  def sample(name,n=13):
   for i in range(3):js("sample8()")
   a=[js("sample8()") for i in range(n)]
   elapsed=[e[0] for e in a];med=median(elapsed)
   print(version,name,'times',elapsed,'median',med,'p95',sorted(elapsed)[ceil(.95*n)-1],
       'calls triangles geo textures extra audio nodes chars bytes',a[-1][1:],flush=True)
   return med
  med=sample("walk")
  if version==8:
   js("""()=>{
     resetGame('raid',{id:uniqueId(),load:[],practice:true,seed:0,weather:7});
     p.pos.set(-3.81,0,10.71);p.eye.set(-3.81,1.72,10.71);fleet.enter(fleet.cars[0]);
     fleet.action('cam');input.forward=true;portDamage.hit(portDamage.list[0],100);fleet.hurtCar(s.driver,112);
     for(let i=0;i<3;i++)splinters(s.driver.center,0x9cebe8,10,1.7)
   }""")
   sample('wet night, chase, lights, smoke and debris')
  return med
with TemporaryDirectory() as folder:
 old=Path(folder)/'Skybreak.html'
 old.write_bytes(check_output(['git','show','88085e9:vector/Skybreak.html'],cwd=root))
 a=measure(old,7);b=measure(None,8)
 print('matched delta %',round((b/a-1)*100,2),flush=True)
