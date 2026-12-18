"""Fixed-camera contact QA, not a normal control recording."""
import base64,subprocess,tempfile,sys
from pathlib import Path
out=Path(__file__).resolve().parent
sys.path.insert(0,str(out.parent))
from rig8 import rig
with rig((640,360)) as (t,js,_),tempfile.TemporaryDirectory() as tmp:
 js("""()=>{
 pref.mute=true;pref.shake=false;
 window.motionB=i=>{
   if(i%30===0){
     if(i)home();
     front.hidden=true;overlay.hidden=false;state='play';
     resetGame(i>=60?'range':'defuse',{weather:0,practice:true,seed:41,yard:i>=60,vehicle:0});
     if(i<60){p.pos.set(27,0,7.4);p.eye.set(27,1.72,7.4);p.yaw=0}
     if(i===60){if(!fleet.enter(fleet.cars[0]))throw Error('seat');input.forward=true}
   }
   const w=s.match?.world,part=portDamage.list.find(o=>o.type===2);
   if(i===9||i===22)w.action(w.doors[0]);
   if(i===42)portDamage.hit(part,1000);
   advance8(10);render(.1);
   const x=i<30?27:i<60?part.x:-21,z=i<30?7.4:i<60?part.z+4.4:15;
   camera.position.set(x,2.26,z);camera.lookAt(x-(i>=60?3:0),.68,z-(i<30?2.4:i<60?4.4:5.8));
   camera.updateMatrixWorld();display.clear();display.render(scene,camera);
   const object=i<30?w.doors[0]:i<60?part:fleet.cars[0];
   return [environment.lit.contactHas(object),cv.toDataURL('image/jpeg',.94).split(',')[1]]
 }
 }""")
 for i in range(90):
  active,data=js('motionB',i)
  assert active==(not (9<=i<22 or 42<=i<60)),i
  Path(tmp,f'{i:03}.jpg').write_bytes(base64.b64decode(data))
  if i in [0,9,22,30,42,60,89]:print(i,active,js('fleet.cars[0]?.z'),flush=True)
 subprocess.run(['ffmpeg','-loglevel','error','-framerate','10','-i',tmp+'/%03d.jpg','-c:v','libx264','-threads','2','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','-y',str(out/'contacts.mp4')],check=True)
 print('PASS')
