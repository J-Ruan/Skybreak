"""Optional native high-quality stills. Player stance fixture, unmodified game renderer."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig
with rig((1600,900)) as (t,js,snap):
 js("""()=>{
   pref.quality='high';resize();
   resetGame('range',{yard:true,vehicle:0,weather:3});proceed();
   window.frameCar8=(i,x,z,weather)=>{
     const car=fleet.cars[i];
     climate.reset(0,weather);
     p.pos.set(x,0,z);p.eye.copy(p.pos);p.eye.y+=1.7;
     p.yaw=atan2(car.x-x,z-car.z);p.pitch=-.135;
     s.msgT=0;
     if(!lineOfFire(p.eye,p.eye.clone().lerp(car.center,.39)))throw Error('blocked');
     render(.03)
   }
   frameCar8(0,-26.45,7.87,3)
 }""")
 snap('quay8')
 js("frameCar8(1,36,6.7,7)")
 snap('dock8')
 js("resetGame('range',{yard:true,vehicle:1,weather:7});proceed()")
 t.keyboard.down('o');js('advance8(47)');t.keyboard.up('o')
 assert js('s.driver?.lights')
 t.keyboard.down('w');js('advance8(125)');t.keyboard.up('w')
 snap('windshield8')
 t.keyboard.press('t')
 js('advance8(14)')
 snap('truck8')
 print(js('[pref.quality,display.domElement.width,display.domElement.height,s.driver.name,s.driver.lights,s.driver.z]'))
