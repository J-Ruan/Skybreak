"""Fixed clock input replays. Staging before frame 0 only except the documented sight fixture."""
from pathlib import Path
import sys,tempfile,subprocess,base64,hashlib
out=Path(__file__).resolve().parent
sys.path.insert(0,str(out.parent))
from rig8 import rig
dry='--route' in sys.argv
program="""tag=>{
  const port=['port','cover','extract'].includes(tag),quality=tag==='bridge'?'high':'low';
  pref.mute=true;pref.shake=false;pref.quality=quality;resize();
  if(state==='play')home();
  front.hidden=true;overlay.hidden=false;state='play';
  resetInput();resetGame(port?'raid':'royale',{id:uniqueId(),seed:tag==='wind'?22:41,load:[],n:16,practice:true,weather:port?7:tag==='bank'?2:0});
  const m=s.match,door=m?.world.doors[1],v=fleet.cars[port?1:4];
  function pose(x,z,yaw=0,pitch=-.12){
    p.pos.set(x,0,z);p.eye.set(x,1.72,z);p.vel.set(0,0,0);p.ground=true;p.yaw=yaw;p.pitch=pitch
  }
  let guard,fence,seen=false,hidden=false,left=false,upper=false,ads=false,boarded=false;
  if(tag==='wind'){
    m.pin=point9(-124,222);advance8(1140);p.yaw=2.7
  }else if(!port){
    m.jump(m.me);advance8(1500);
    if(tag==='town')pose(76,-114.88);
    else{
      v.x=127;v.z=110;v.yaw=PI/2;fleet.publish(v);pose(v.x,v.z+2);
      if(!fleet.enter(v))throw Error('bridge seat')
    }
  }else if(tag==='port'){
    pose(42.19,12.62,-.105,-.04);
    fence=portDamage.list.find(o=>o.type===2&&o.x===40);
    postGuard(new V(40,0,-11));guard=enemies.at(-1);guard.age=4;guard.facing=0
  }else if(tag==='cover'){
    pose(-24,-2.1,0,-.09);
    fence=portDamage.list.find(o=>o.type===2&&o.x===-24);
    postGuard(new V(-24,0,-8));guard=enemies.at(-1);guard.facing=0;guard.age=5
  }else pose(2,-144.85,0,-.05);
  let phase=0,hold=0;
  function look(a,b,slew=.23){
    const diff=atan2(sin(a-p.yaw),cos(a-p.yaw));
    p.yaw+=clamp(diff,-slew,slew);p.pitch+=clamp(b-p.pitch,-.11,.11);
    return abs(diff)<.25
  }
  function walkTo(x,z,pitch=-.14,run=false){
    const dx=x-p.pos.x,dz=z-p.pos.z;
    if(hypot(dx,dz)<.52){phase++;input.forward=false;return}
    input.forward=look(atan2(dx,-dz),pitch);
    input.sprint=run&&hypot(dx,dz)>2
  }
  function town(i){
    if(i===4)input.use=true;
    if(i===5)input.use=false;
    if(i<9)return;
    if(phase===0)walkTo(76,-119);
    else if(phase===1){
      if(hold===0)toggleCrouch();
      input.aim=hold>4&&hold<11;
      look(hold<13?.83:-.87,hold<6?-.35:-.08);
      if(++hold===20){toggleCrouch();phase++}
    }else if(phase===2){
      if(p.pos.z>-130.1)walkTo(76,-131.7,-.09);
      else if(p.pos.x<78.04)walkTo(78.91,-132,-.18);
      else walkTo(78.5,-139.7,-.12)
    }
    else if(phase===3)walkTo(71,-139.7,-.20);
    else if(phase===4)walkTo(71,-119,.064);
    else if(phase===5)walkTo(81,-119,-.16);
    else if(phase===6)walkTo(81,-106,-.33);
    else look(-2.45,.098);
    if(p.pos.y>3.82)upper=true
  }
  function wind(i){
    if(i===5)m.jump(m.me);
    if(m.me.air){
      look(i<79?2.94:2.86,i<22?-.54:-.88,.042);return
    }
    if(!boarded){
      if(fleet.closest()===v){boarded=fleet.enter(v);return}
      walkTo(-124,222);return
    }
    if(s.driver){
      if(v.x>-45.9){input.hand=true;input.forward=false}
      else input.forward=true;
      if(v.x>-111&&!v.cam)fleet.action('cam');
      if(v.x>-59)v.viewX=max(-1.39,v.viewX-.044);
      if(input.hand&&abs(v.speed)<.17){fleet.leave();left=!s.driver}
    }else{
      if(!phase)walkTo(v.x+3.3,223.53,-.08);else if(phase===1)walkTo(v.x+3.4,212.1,.23);else look(-.38,.48,.055)
    }
  }
  function crossing(i){
    input.forward=i>3&&i<78;input.hand=i>=78;
    if(i===12||i===77)fleet.action('cam');
    v.viewX=i<18?0:i<48?-1.42*sin((i-18)*PI/30):i<76?1.39*sin((i-48)*PI/28):0
  }
  function portRun(i){
    if(i<5)input.forward=true;
    if(i===5){input.forward=false;toggleCrouch()}
    if(i>=5&&i<34){
      input.aim=i<31;
      const target=fence.box.off?guard.pos:fence.pos;
      p.yaw=atan2(target.x-p.eye.x,p.eye.z-target.z);p.pitch=atan2((fence.box.off?1.23:1.08)-p.eye.y,range(p.eye,target));
      p.shot=input.fire=(i>=10&&i%3===1)
    }
    if(i===34){toggleCrouch();input.fire=false;input.aim=false}
    if(i>=38&&!s.driver){
      if(!fleet.enter(v))throw Error('seat '+p.pos.toArray());
      boarded=true
    }
    if(s.driver){
      input.forward=i<83;input.hand=i>=83;
      if(i===49||i===89)fleet.action('cam')
    }
  }
  function cover(i){
    // Same guard and fixed camera on both sides of a destructible fence.
    guard.pos.set(-24,1.22,-8);guard.facing=0;guard.age=5;
    if(i===18)portDamage.hit(fence,99,'shot');
    const clear=lineOfFire(p.eye,guard.pos);
    if(clear)seen=true;else hidden=true
  }
  const frame=document.createElement('canvas');frame.width=W;frame.height=H;const c=frame.getContext('2d');
  window.step15=([i,dry])=>{
    if(tag==='town')town(i);
    if(tag==='port')portRun(i);
    if(tag==='wind')wind(i);
    if(tag==='extract'){if(i>2&&phase===0)walkTo(1.8,-147);else if(phase===1)walkTo(0,-152);else look(-3.06,-.11,.105)}
    if(['bridge','bank'].includes(tag))crossing(i);
    for(let tick15=0;tick15<10;tick15++){
      if(tag==='wind'&&s.driver){
        const err=v.yaw-PI/2+clamp((v.z-222)*.071,-.21,.21)+.72*v.steer;
        input.left=err>.015;input.right=err<-.015
      }
      advance8(1)
    }
    if(tag==='cover')cover(i);
    if(p.aim>.55&&p.stance==='crouch')ads=true;
    if(!dry){
      render(.1);c.drawImage(cv,0,0,W,H);c.drawImage(hud,0,0,W,H);
      if(display.getContext().getError())throw Error('GL')
    }
    const row=[s.time,...p.pos.toArray(),p.yaw,p.pitch,p.hp,phase,p.stance,p.aim,s.bullets,!!door?.b.off,m?.me.air,s.driver?.cam,s.driver?.speed,!!fence?.box.off,guard?.hp,s.climate.flash];
    let ok=state==='play'&&p.hp>0;
    if(tag==='town')ok=ok&&door.b.off&&upper&&ads&&phase===7;
    if(tag==='wind')ok=ok&&boarded&&left&&v.x>-45&&p.pos.z<218;
    if(tag==='port')ok=ok&&ads&&boarded&&fence.box.off&&p.pos.z<-8&&s.bullets>0;
    if(tag==='extract')ok=ok&&phase===2;
    if(tag==='bridge'||tag==='bank')ok=ok&&v.x>209;
    if(tag==='cover')ok=ok&&seen&&hidden;
    return [row,ok,dry?'':frame.toDataURL('image/jpeg',.95).split(',')[1]]
  };
  return [tag,quality,cv.width,cv.height]
}"""
cases={'town':207,'bridge':104,'bank':104,'port':101,'cover':40,'wind':311,'extract':63}
print('build',hashlib.sha256((out.parent/'Skybreak.html').read_bytes()).hexdigest(),flush=True)
with rig((800,450)) as (page,js,_):
 for tag,n in cases.items():
  if len(sys.argv)>1 and tag not in sys.argv and '--all' not in sys.argv:continue
  with tempfile.TemporaryDirectory() as tmp:
   print('START',js(program,tag),flush=True)
   for i in range(n):
    row,ok,image=js('step15',[i,dry])
    if i%5==0 or i==n-1:print(tag,i,[round(a,3) if isinstance(a,float) else a for a in row],flush=True)
    if not dry:Path(tmp,f'{i:04}.jpg').write_bytes(base64.b64decode(image))
   print('PASS' if ok else 'FAIL',tag,flush=True)
   if not dry:
    assert ok
    subprocess.run(['ffmpeg','-loglevel','error','-framerate','10','-i',tmp+'/%04d.jpg','-c:v','libx264','-threads','2','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','-y',str(out/(tag+'.mp4'))],check=True)
