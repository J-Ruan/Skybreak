"""Review the actual hangar, then the same two arena actors under controlled equipment."""
import hashlib,base64,json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig
src=Path(sys.argv[1])/'Skybreak.html'
out=Path(sys.argv[2]);out.mkdir(exist_ok=True,parents=True)
old=hashlib.sha256(src.read_bytes()).hexdigest()=='f49b620a6a5885a3e663a23fca2488024c3b332b9b18e56fc1c053c6df2a009f'
print(hashlib.sha256(src.read_bytes()).hexdigest())
with rig((960,540),source=src) as (page,js,_):
 js("""()=>{
   pref.quality='low';pref.mute=true;resize();
   window.bay2=makeHangar();
   window.save2=()=>{
     const gl=display.getContext();
     if(gl.getError()||gl.isContextLost())throw Error('GL');
     return cv.toDataURL('image/jpeg',.96).split(',')[1]
   }
 }""")
 for i in range(8):
  for tag in ('full','near'):
   stats,img=js("""async ([i,tag])=>{
     const id=[2,0,1,4,11,8,5,10][i];
     const actor=bay2.show(i,id,{});
     await portraits.ready();
     display.info.autoReset=false;display.info.reset();
     bay2.paint(2.54,-.19,tag==='near'?1.39:.3,.33,0);
     const {hold}=actor.userData;
     if(hold.id!==id)throw Error('kit');
     return [[i,operators[i][0],id,display.info.render.calls,display.info.render.triangles],save2()]
   }""",[i,tag])
   print(tag,stats,flush=True)
   (out/f'{i:02d}-{tag}.jpg').write_bytes(base64.b64decode(img))
 js("""()=>{
   front.hidden=true;overlay.hidden=false;state='play';resetInput();
   resetGame('team',{id:2,practice:true,seed:41});
   p.pos.set(0,0,12);p.eye.set(0,1.53,12);p.yaw=0;p.pitch=-.105;p.aim=0;p.swayX=p.swayY=0;
   camera.fov=67;pref.shake=false;
   window.showcase2=(id,t)=>{
     const e=s.team.players[5].actor,u=e.player;
     e.pos.set(-.25,1.22,10.34);e.facing=1.12;e.alert=1;
     u.weapon=id;u.cfg={};e.gun=derive(id);e.ammo=t?0:e.gun.mag;e.reload=t;
     s.time+=.016;render(.016);const info=e.model.userData.field;
     return [info?[info.id,info.tier,info.progress]:null,save2()]
   }
 }""")
 for i in range(15):
  for tag,t in [('field',0),('load',.35)]:
   meta,img=js("v=>showcase2(...v)",[i,t])
   if not old:assert meta and meta[0]==i and meta[1]==0 and abs(meta[2]-t)<.001,meta
   print(tag,i,meta,flush=True)
   (out/f'{i:02d}-{tag}.jpg').write_bytes(base64.b64decode(img))
print('PASS 8 outfits, 15 field configurations')
