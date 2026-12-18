"""Additional HUD frames plus a repeatable auto-density stress sequence."""
from rig8 import *
import base64
out=root/'beta1'
with rig((960,540)) as (t,js,_):
 js("""()=>{
  pref.mute=true;pref.shake=false;
  window.startB=(mode,weather=0)=>{
    front.hidden=true;overlay.hidden=false;state='play';
    resetGame(mode,{weather,practice:true,load:[],seed:41,id:mode==='raid'?uniqueId():3,n:32})
  };
  window.poseB=(x,z,a=0)=>{p.pos.set(x,0,z);p.eye.set(x,1.72,z);p.yaw=a;p.pitch=-.12};
  window.shotB=()=>{
    render(.016);const f=document.createElement('canvas');f.width=W;f.height=H;
    const c=f.getContext('2d');c.drawImage(cv,0,0,W,H);c.drawImage(hud,0,0,W,H);
    if(display.getContext().getError())throw Error('GL');
    return f.toDataURL('image/jpeg',.93).split(',')[1]
  }
 }""")
 for tag,setup in [
  ('foundry',"startB('raid');poseB(41.9,-62);p.stance='crouch';p.eye.y=1.06;p.aim=1;camera.fov=42"),
  ('extract',"startB('raid');poseB(0,-144);"),
  ('range',"startB('range');input.aim=true;advance8(62);camera.fov=42"),
  ('team',"startB('team');advance8(170);poseB(0,12);input.fire=p.shot=true;advance8(13);if(!s.bullets)throw Error('team shot')"),
  ('boss',"startB('classic');s.wave=4;nextWave();advance8(190);const boss=enemies.find(e=>e.type===3);if(!boss)throw Error('boss');p.yaw=Math.atan2(boss.pos.x-p.eye.x,p.eye.z-boss.pos.z);p.pitch=Math.atan2(boss.pos.y-p.eye.y,range(boss.pos,p.eye))"),
  ('storm32',"startB('royale',7);s.match.jump(s.match.me);advance8(1500);const v=fleet.cars[0];poseB(v.x+2.1,v.z);if(!fleet.enter(v))throw Error('seat');input.forward=true;advance8(75);fleet.action('cam')")]:
  if '--team' in sys.argv and tag!='team':continue
  js('()=>{'+setup+'}')
  (out/(tag+'.jpg')).write_bytes(base64.b64decode(js('shotB()')))
  print(tag,js('[s.time,s.mode,s.climate.id,s.match?.players.length,s.bullets,p.eye.toArray(),p.aim]'),flush=True)
  js('home()')
 if '--team' in sys.argv:sys.exit()
 js("startB('range');pref.quality='auto';density=1;resize();lastFrame=10000")
 rows=[]
 for _ in range(10):
  row=js("""()=>{for(let i=0;i<10;i++)loop(lastFrame+60);return [lastFrame,density,cv.width,cv.height]}""")
  rows.append(row)
 print('auto 60ms simulated clock',rows,flush=True)
 assert rows[0][1]==1 and rows[-1][1]<1 and len(set(r[1] for r in rows))==3
 print('PASS')
