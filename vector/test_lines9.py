"""Read the same world-space dashes as the handoff. Supersample the old geometry
via a cropped projection (8x8 samples per 540p pixel), keeping occluders."""
from rig8 import *
from statistics import mean,pstdev
from subprocess import check_output
from tempfile import TemporaryDirectory
import json
def run(src,scale):
 with rig((960,540),source=src) as (t,js,snap):
  sample=js("""scale=>{
    resetGame('range',{yard:true,weather:0,vehicle:0});proceed();
    p.eye.set(41.43,1.72,14);p.pos.set(41.43,0,14);p.pitch=-.12;p.yaw=0;
    p.swayX=p.swayY=0;camera.fov=67;render(.016);
    let marks=scene.getObjectByName('yard-paint');
    const flat=!!marks;
    if(!flat)scene.traverse(o=>{if(o.material===portArt.light&&o.geometry?.attributes.position.count===138*36)marks=o});
    const g=marks.geometry,k=flat?6:36,gl=display.getContext();
    const size=12*scale,f=270/Math.tan(67*PI/360);
    const off=new Uint8Array(size*size*4),on=new Uint8Array(off.length);
    window.inspect9=([east,i,frames])=>{
      const x=east?41.43:-25.43,z=east?14:-4,goal=(east?10:11)-i;
      p.eye.set(x,1.72,z);p.pos.set(x,0,z);p.yaw=east?0:PI;
      p.pitch=-Math.atan2(1.68,abs(goal-z));camera.clearViewOffset();
      display.setSize(960,540,false);g.setDrawRange(0,Infinity);render(.016);
      display.setSize(size,size,false);camera.setViewOffset(960*scale,540*scale,474*scale,264*scale,size,size);
      const result=[];
      for(let j=0;j<frames;j++){
        camera.rotation.set(p.pitch+(frames===17?(j-8)/8/f:0),-p.yaw,0,'YXZ');camera.updateMatrixWorld();
        for(const buf of [off,on]){
          g.setDrawRange(((east?(flat?55:85):(flat?0:15))+2*i)*k,buf===on?k:0);
          display.clear();display.render(scene,camera);
          gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,buf)
        }
        let sum=0;
        for(let n=0;n<off.length;n++)if(n%4!==3)sum+=abs(on[n]-off[n]);
        result.push(+(sum/765/scale/scale).toFixed(4))
      }
      return result
    };
    return [flat,gl.getParameter(gl.DEPTH_BITS),gl.getContextAttributes().antialias]
  }""",scale)
  print('540p, FOV 67, low, scale',scale,'flat/depth/MSAA',sample,flush=True)
  results={}
  for east,index in [(1,12),(0,4),(0,1),(0,6),(0,8),(1,14),(1,10),(1,6)]+([(1,12)] if not src else []):
   still=(east,index) in results
   a=js('inspect9',[east,index,120 if still else 17])
   m=mean(a);cv=pstdev(a)/m if m else 0
   print('E' if east else 'W',index,round(m,4),round(cv*100,2),'%',a.count(0),'zero',a if not still else [len(a),min(a),max(a)],flush=True)
   if still:assert m>0 and max(a)==min(a)
   else:results[east,index]=(m,cv,a.count(0))
  return results
with TemporaryDirectory() as tmp:
 src=Path(tmp)/'Skybreak.html'
 src.write_bytes(check_output(['git','show','10f641c:vector/Skybreak.html'],cwd=root))
 before=run(src,8)
 after=run(None,1)
 ratio=after[1,12][0]/before[1,12][0]
 print('east vs 8x8 reference',ratio,flush=True)
 assert abs(ratio-1)<.15 and after[1,12][1]<.1 and after[0,4][2]==0 and after[0,1][2]==17
