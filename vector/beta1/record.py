"""Silent 10Hz, 10 unmodified 100Hz ticks per capture, no optical flow."""
import sys,base64,tempfile,subprocess
from pathlib import Path
out=Path(__file__).resolve().parent
sys.path.insert(0,str(out.parent))
from rig8 import rig
for tag,count in [('drive',77),('hall',78),('town',166)]:
 if len(sys.argv)>1 and tag not in sys.argv:continue
 with rig((960,540)) as (t,js,_), tempfile.TemporaryDirectory() as tmp:
  keys=t.keyboard
  js("""tag=>{
    pref.mute=true;pref.shake=false;front.hidden=true;overlay.hidden=false;state='play';
    const mode={drive:'range',hall:'defuse',town:'royale'}[tag];
    resetGame(mode,{seed:41,practice:true,n:16,weather:tag==='drive'?7:0,yard:tag==='drive',vehicle:0});
    const m=s.match;
    if(tag==='drive'){
      if(!fleet.enter(fleet.cars[0]))throw Error('seat')
    }else if(tag==='hall'){
      m.skip();tick(.01);const d=m.world.doors[0];m.world.action(d);
      p.pos.set(27,0,6.63);p.eye.set(27,1.72,6.63);p.yaw=0;p.pitch=-.07;
      const enemy=m.players.find(u=>u.side!==m.me.side);
      enemy.pos.set(27,0,-8);enemy.actor.pos.set(27,1.22,-8);enemy.actor.facing=0
    }else{
      m.pin=point9(76,-104);advance8(2440);p.yaw=0
    }
    const frame=document.createElement('canvas');frame.width=W;frame.height=H;
    const c=frame.getContext('2d');
    window.grabB=()=>{
      advance8(10);render(.1);c.drawImage(cv,0,0,W,H);c.drawImage(hud,0,0,W,H);
      if(display.getContext().getError()||state!=='play')throw Error(state);
      return frame.toDataURL('image/jpeg',.94).split(',')[1]
    }
  }""",tag)
  t.mouse.move(480,270)
  for i in range(count):
   if tag=='drive':
    if i==4:keys.down('w')
    if i==21:keys.press('t')
    if i==24:keys.down('d')
    if i==34:keys.up('d')
    if i==36:keys.up('w');keys.down('s')
    if i==52:keys.up('s')
    if i==62:keys.press('t')
   elif tag=='hall':
    if i==1:keys.down('w')
    if i==14:keys.up('w')
    if i==21:t.mouse.down(button='right')
    if i in (23,28,32,37,42):t.mouse.down()
    if i in (26,30,35,39,44):t.mouse.up()
    if i==45:t.mouse.up(button='right');keys.down('s')
    if i==60:keys.up('s')
   else:
    if i==3:keys.press('Space')
    if i==151:keys.down('w')
    if i==163:keys.up('w')
   Path(tmp,f'{i:03}.jpg').write_bytes(base64.b64decode(js('grabB()')))
   if tag=='hall' and i==19:assert js('p.pos.z<4&&s.climate.indoor>.8'),js('[p.pos.toArray(),s.climate.indoor]')
   if i%10==0 or i==count-1:
    print(tag,i,js('[s.time,p.pos.toArray(),p.pitch,p.aim,s.bullets,s.match?.me.air,s.driver?.cam,s.driver?.lights,s.climate.indoor]'),flush=True)
  if tag=='town':assert js('!s.match.me.air&&range(p.pos,point9(76,-104))<30')
  if tag=='hall':assert js('s.bullets>0')
  subprocess.run(['ffmpeg','-loglevel','error','-framerate','10','-i',tmp+'/%03d.jpg','-c:v','libx264','-threads','2','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','-y',str(out/(tag+'.mp4'))],check=True)
 print('PASS',tag,flush=True)
