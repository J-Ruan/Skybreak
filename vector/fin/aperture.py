"""Read the full MSAA color buffer twice at a fixed time, excluding weapon overlay."""
import sys,hashlib,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
print(hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest())
with rig((640,360),auto=False) as (t,js,_):
 t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
 count=js("""async()=>{
  await manifest.refresh();pref.mute=true;pref.shake=false;pref.quality='high';await prepare();resize();
  front.hidden=true;overlay.hidden=false;state='play';
  resetGame('royale',{seed:41,n:32,practice:true,weather:2});
  const m=s.match,w=m.world; m.jump(m.me);advance8(1500);
  const portal=roomAperture,gl=display.getContext(),n=cv.width*cv.height*4;
  if(!gl.getContextAttributes().antialias||cv.width!==640||s.climate.id!==2)throw Error('quality');
  const a=new Uint8Array(n),b=a.slice();
  display.info.autoReset=false;
  window.testDoor=([index,x,z,y,yaw,pitch,open])=>{
    const r=w.rooms[index];
    for(const d of w.doors)d.b.off=open;
    p.pos.set(r.x+x,y-1.72,r.z+z);p.eye.set(r.x+x,y,r.z+z);p.ground=true;
    p.yaw=yaw;p.pitch=pitch;p.aim=p.swayX=p.swayY=0;camera.fov=67;
    render(0);
    let calls=0;
    function draw(active,data){
      roomAperture=(...args)=>{calls++;return active?portal(...args):null};
      w.draw();display.info.reset();display.clear();display.render(scene,camera);
      gl.readPixels(0,0,cv.width,cv.height,gl.RGBA,gl.UNSIGNED_BYTE,data);
      if(gl.getError()||gl.isContextLost())throw Error('GL');
      return [display.info.render.calls,display.info.render.triangles]
    }
    const before=draw(false,a),after=draw(true,b);
    roomAperture=portal;
    let changes=0,peak=0;
    for(let i=0;i<n;i+=4){
      const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
      if(d)changes++;peak=Math.max(peak,d)
    }
    return [index,r.x,r.z,x,z,y,yaw,open,calls,...before,...after,changes,peak]
  };
  return w.rooms.length
 }""")
 views=[(0,0,1.72,0,-.08,False),(0,-4,1.22,3.14,.04,True),
        (5.8,3.7,1.72,-1.13,.13,True),(-6.4,3.5,1.5,1.05,0,True),
        (0,5.45,1.72,3.14,0,False),(0,5.55,1.72,3.14,0,True),
        (0,0,4.7,.7,-.25,True)]
 print('rooms',count,'id cx cz dx dz y yaw open calls draw tris draw tris pixels peak')
 rows=[]
 for index in range(count):
  for view in views:
   row=js('testDoor',[index,*view])
   print(*row,flush=True);rows.append(row)
 assert count and any(row[-3]<row[-5] for row in rows)
 assert all(row[-2]==0 for row in rows)
 print('PASS',len(rows),'pixel-identical pairs')
