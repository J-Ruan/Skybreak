"""Two ten second camera sweeps in the actual WebGL world, same camera path at 10 Hz.
Raw display only, no HUD. No gameplay state, frame interpolation or motion blur added."""
import sys,base64,subprocess,tempfile,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
out=root/'beta1'
with tempfile.TemporaryDirectory() as d:
 old=Path(d)/'test9.html'
 old.write_bytes(subprocess.check_output(['git','show','08654d3:vector/Skybreak.html'],cwd=root))
 for index,src in enumerate([old,root/'Skybreak.html']):
  with rig((640,360),source=src) as (page,js,_):
   js("""()=>{
    resetGame('range',{yard:true,vehicle:0,weather:0,seed:41});proceed();pref.shake=false;
    window.paintFrame=(i)=>{
      const east=i<100,t=(i%100)*.1,sign=east?1:-1;
      p.eye.set((east?41.43:-25.43)+.45*sin(t*1.3),1.72,(east?14:-4)-sign*1.25*sin(t*.64));
      p.pos.copy(p.eye);p.pos.y=0;
      p.yaw=east?0:PI;p.pitch=-.14+.035*sin(t*1.6);
      p.swayX=p.swayY=0;
      if(!i||i===100)render(.016);
      camera.position.copy(p.eye);camera.rotation.set(p.pitch,-p.yaw,0,'YXZ');camera.updateMatrixWorld();
      display.clear();display.render(scene,camera);
      return display.domElement.toDataURL('image/jpeg',.95).split(',')[1]
    }
   }""")
   for i in range(200):
    Path(d,f'{index}-{i:03}.jpg').write_bytes(base64.b64decode(js('paintFrame',i)))
    if i%25==0:print(index,i,js('[p.eye.toArray(),p.pitch,camera.fov]'),flush=True)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-framerate','10','-i',d+'/0-%03d.jpg','-framerate','10','-i',d+'/1-%03d.jpg','-filter_complex','[0][1]hstack=inputs=2','-pix_fmt','yuv420p','-vcodec','libx264','-crf','14','-threads','2','-movflags','+faststart',str(out/'lines.mp4')],check=True)
