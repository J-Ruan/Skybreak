"""Same two viewpoints in the existing training yard. Compare daylight, shelter and storm."""
from pathlib import Path
import sys,base64,hashlib
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import root,rig
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
print(hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),flush=True)
with rig((800,450),auto=False) as (page,js,_):
 page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
 js("""async()=>{
   await manifest.refresh();pref.mute=true;pref.shake=false;pref.quality='high';await prepare();resize();
   front.hidden=true;overlay.hidden=false;state='play';
   window.light2=(id,w,inside)=>{
     resetGame('range',{seed:41,id,weather:w,yard:true,cfg:{}});
     advance8(60);
     p.pos.set(40,0,inside?-65:-57);p.eye.set(40,1.72,p.pos.z);
     p.ground=true;p.yaw=0;p.pitch=-.12;
     if(p.mode!==id||!!climate.roof(p.eye)!==inside||s.climate.id!==w)throw Error([p.mode,inside,s.climate.id]);
     for(let i=0;i<3;i++)render(.016);
     const gl=display.getContext();
     if(gl.getError()||gl.isContextLost())throw Error('GL');
     const data=cv.toDataURL('image/jpeg',.94).split(',')[1];
     home();return data
   }
 }""")
 for i in (2,0,4,10):
  for tag,w,inside in [('sun',0,False),('foundry',2,True),('storm',7,False)]:
   b=base64.b64decode(js('a=>light2(...a)',[i,w,inside]))
   assert len(b)>4000
   (out/f'{i:02d}-{tag}.jpg').write_bytes(b)
   print(i,tag,w,len(b),flush=True)
print('PASS 12 lighting views')
