"""Live arena following staged spawn, plus continuous controlled Mist Ridge dolly."""
import sys,base64,json,tempfile,subprocess,hashlib
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import root,rig
out=Path(sys.argv[1]);out.mkdir(exist_ok=True,parents=True)
dry='--dry' in sys.argv
def capture(tag):
 with rig((800,450),auto=False) as (page,js,_),tempfile.TemporaryDirectory() as tmp:
  page.context.add_init_script('let seedField=41;Math.random=()=>((seedField=(Math.imul(seedField,1664525)+1013904223)>>>0)/4294967296)')
  page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
  js("async()=>{await manifest.refresh();pref.quality='low';await prepare();resize()}")
  js("""tag=>{
   pref.mute=true;pref.shake=false;front.hidden=true;overlay.hidden=false;state='play';
   const match=tag==='distance',duo=tag==='duo';
   resetGame(match?'royale':'team',{seed:41,n:16,practice:true,id:2,weather:0});
   let a,b,x,z;
   function arm(e,id){
     const u=e.player;
     if(match){
       s.match.gun(u,id);u.air=0;u.dead=false
     }else{
       u.weapon=id;u.cfg={};e.gun=derive(id);e.spare=guns[id].mag
     }
     e.ammo=0;e.reload=0;e.alert=1;e.base=0;e.stride=0;
     return e
   }
   function view(x,z){
     p.pos.set(x,0,z);p.eye.set(x,1.72,z);p.yaw=p.swayX=p.swayY=0;p.pitch=-.175;camera.fov=67;p.ground=true
   }
   if(match){
     s.match.jump(s.match.me);advance8(1500);
     const units=s.match.players.filter(u=>u.id&&!u.dead);
     a=arm(units[0].actor,4);b=arm(units[1].actor,2);
     x=105;z=32;
     a.player.reload=s.time+4.6;
   }else{
     x=0;z=9.2;view(x,z+2.72);
     a=arm(s.team.players[1].actor,duo?0:2);b=arm(s.team.players[5].actor,duo?4:3);
     a.pos.set(x-1.23,1,z);b.pos.set(x+1.23,1,z);
     a.facing=1.38;b.facing=-1.38;
     if(!clearLine(a.pos,b.pos))throw Error('blocked');
   }
   const c=document.createElement('canvas');c.width=W;c.height=H;
   const pen=c.getContext('2d');
   window.fieldFrame=([j,draw])=>{
     const f=j/12.5;
     if(match){
       s.time+=.08;
       const t=.5-.5*cos(Math.min(1,f/6.4)*2*PI);
       const dist=2.04+44*t;
       view(x,z+dist);
       p.pitch=-.36/dist;
       for(const [e,k] of [[a,-1],[b,1]]){
        const u=e.player;
        e.pos.set(x+k*(.84+t*1.3),1.22,z);
        e.facing=-k*(.85+.62*sin(f*1.6));u.pos.set(e.pos.x,0,z);
        e.reload=u.reload?clamp(1-(u.reload-s.time)/u.stats.load):0;
        if(e.reload>=1){u.reload=e.reload=0;e.ammo=u.mag}
        e.lean=.41*sin(f*3);e.crouch=clamp(1-Math.abs(f-6.5)*2)
       }
     }else if(duo){
       s.time+=.08;
       // Controlled close-up, both original skinned actors kept in frame.
       view(x,z+2.08);p.pitch=-.115;
       for(const [e,k] of [[a,-1],[b,1]]){
         const phase=Math.max(0,f-.38)/e.gun.load;
         e.pos.set(x+k*.924,1.22,z);e.facing=-k*(1.23+.23*sin(f*2.12));
         e.reload=phase>=1?0:phase;e.ammo=phase>=1?e.gun.mag:0;
         e.lean=.44*sin(f*2);e.crouch=clamp((f-4.65)*2);
       }
     }else advance8(8);
     if(draw){
       const eye=p.eye.clone(),pitch=p.pitch,yaw=p.yaw;
       if(!match&&!duo){
         // Observer dolly affects rendering only. Undo it before the next tick.
         const center=a.pos.clone().lerp(b.pos,.5);
         const focus=clamp((f-.45)/.96);
         center.lerp(a.pos,focus);
         const depth=2.36+(1-focus)*(.4*Math.abs(a.pos.x-b.pos.x)+.55*Math.abs(a.pos.z-b.pos.z));
         p.eye.set(center.x,1.74,center.z+depth);
         p.pitch=-.79/depth;p.yaw=0
       }
       render(.08);
       p.eye.copy(eye);p.pitch=pitch;p.yaw=yaw
     }
     const get=e=>{
       const field=e.model.userData.field;
       return [e.player.id,e.player.weapon,e.model.visible,e.ammo,e.reload,e.stride,e.facing,e.hp,e.fall,field?.id,field?.tier,field?.progress,e.pos.x,e.pos.z]
     };
     const rec=[j,s.time,get(a),get(b),s.team?.score,p.pos.toArray()];
     if(draw){
       if(display.getContext().getError())throw Error('GL');
       pen.drawImage(cv,0,0,W,H);pen.drawImage(hud,0,0,W,H);
       return [rec,c.toDataURL('image/jpeg',.94).split(',')[1]]
     }
     return [rec,null]
   }
  }""",tag)
  rows=[]
  for j in range(94 if tag=='distance' else 72):
   rec,image=js('a=>fieldFrame(a)',[j,not dry or j in (0,5,9,15,24,35,40,47,53,61,76,86)])
   rows.append(rec)
   if image:
    (Path(tmp)/f'{j:04d}.jpg').write_bytes(base64.b64decode(image))
    if j in (0,5,9,15,24,35,40,47,53,61,76,86):(out/f'{tag}-{j}.jpg').write_bytes(base64.b64decode(image))
   if j%10==0:print(tag,rec,flush=True)
  (out/(tag+'.json')).write_text(json.dumps({'sha256':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'frames':rows}))
  if not dry:
   subprocess.run(['ffmpeg','-v','error','-y','-framerate','25/2','-i',str(Path(tmp)/'%04d.jpg'),'-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-movflags','+faststart',str(out/(tag+'.mp4'))],check=True)
   if tag=='distance':
    assert set(row[2][10] for row in rows)=={0,1,2} and rows[0][2][10]==rows[-1][2][10]==0
    assert all(v[2][9]==4 and abs(v[2][11]-v[2][4])<.001 for v in rows)
   else:
    assert any(v[2][4]>.2 and v[3][4]>.2 for v in rows)
    if tag=='duo':
     assert all(v[2][9]==0 and v[3][9]==4 and v[2][10]==v[3][10]==0 for v in rows)
     assert all(abs(e[11]-e[4])<1e-5 for v in rows for e in v[2:4])
    else:assert any(any(u[8] for u in v[2:4]) for v in rows)
for tag in ('team','distance','duo'):
 if not {'team','distance','duo'}.intersection(sys.argv) or tag in sys.argv:capture(tag)
print('PASS field fixtures')
