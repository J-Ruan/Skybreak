"""Two continuous gameplay recordings. Keyboard events and the actual scene
and HUD canvases, sampled every 100ms of fixed simulation, silent."""
from pathlib import Path
import tempfile,subprocess,sys,base64
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig9 import *
with rig((960,540)) as (t,js,snap):
 keys=t.keyboard
 js("""()=>{
   pref.mute=true;front.hidden=true;overlay.hidden=false;
   const frame=document.createElement('canvas');frame.width=W;frame.height=H;
   const c=frame.getContext('2d');
   window.capture9=()=>{advance8(10);render(.1);c.drawImage(cv,0,0,W,H);c.drawImage(hud,0,0,W,H);return frame.toDataURL('image/jpeg',.91).split(',')[1]}
 }""")
 for mode in ['defuse','royale']:
  with tempfile.TemporaryDirectory() as tmp:
   frames=Path(tmp)
   js("""mode=>{
    front.hidden=true;overlay.hidden=false;state='play';resetGame(mode,{seed:0,practice:true,n:16,weather:0});
    const m=s.match;
    if(!m.wide){
     m.attack=0;m.bomb.owner=m.me;m.skip();tick(.01);
     p.pos.set(-32,0,2);p.eye.set(-32,1.72,2);p.pitch=-.17
    }else{
     m.pin=point9(-214,-75);advance8(500)
    }
   }""",mode)
   for i in range(85 if mode=='defuse' else 156):
    if mode=='defuse':
     if i==0:keys.down('w')
     if i==15:keys.up('w')
     if i==20:keys.down('f')
     if i==54:keys.up('f')
     if i==55:keys.down('d')
     if i==62:keys.up('d')
     if i==65:t.mouse.down()
     if i==70:t.mouse.up()
    else:
     if i==1:keys.press('Space')
     if i==148:keys.down('w')
     if i==154:keys.up('w')
    (frames/f'{i:03}.jpg').write_bytes(base64.b64decode(js('capture9()')))
    if i%20==0:print(mode,i,js('[s.time,p.pos.toArray(),s.match.phase,s.match.me.air,s.match.bomb?.state]'),flush=True)
   if mode=='defuse':assert js('s.match.plant===1')
   else:assert js('!s.match.me.air')
   subprocess.run(['ffmpeg','-loglevel','error','-framerate','10','-i',str(frames/'%03d.jpg'),'-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart','-y',str(out/(mode+'.mp4'))],check=True)
   js('home()')
 print('PASS')
