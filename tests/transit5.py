"""Local controlled exchanges on the three timed lines, plus a damaged wet crossing."""
from pathlib import Path
from rig8 import root,rig
import base64,hashlib,json,subprocess,sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'shots':[]}
with rig((640,360)) as (t,js,_):
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 js("""()=>{
   const c=document.createElement('canvas'),a=c.getContext('2d');c.width=W;c.height=H;
   window.transit5=()=>{
     const m=s.match,u=m.players[1],v=fleet.cars[0];
     render(.2);a.drawImage(cv,0,0,W,H);a.drawImage(hud,0,0,W,H);
     if(display.getContext().getError())throw Error('GL');
     return [[s.time,p.pos.toArray(),p.hp,s.bullets,u.pos.toArray(),u.hp,u.mag,!!s.driver,v.speed,v.hp,s.climate.rain],c.toDataURL('image/jpeg',.94).split(',')[1]]
   }
 }""")
 def snap(name):
  row,frame=js('transit5()')
  (out/f"{len(data['shots']):04}.jpg").write_bytes(base64.b64decode(frame))
  data['shots'].append([name,*row])
 for name,x,z,u,v in [('town',118,-110,118,-131),('dock',-198,144,-182,144),('wind',37,144,54,144)]:
  js("""([x,z,a,b])=>{
   const m=fresh5('royale',{n:16,seed:43}),u=m.players[1];
   for(const c of [u,m.me]){c.air=0;c.actor.hidden=false}
   place4(u,point9(a,b),atan2(x-a,z-b));place4(m.me,point9(x,z));p.ground=true;
   window.fight5=()=>{
    if(!u.dead&&!m.me.dead){
      const d=u.actor.pos.clone().sub(p.eye);
      p.yaw=atan2(d.x,-d.z);p.pitch=atan2(d.y+.15,hypot(d.x,d.z));
      input.aim=true;input.fire=s.time>.64
    }else resetInput();
    m.step(.01)
   }
  }""",[x,z,u,v])
  for j in range(14):
   js('advance8(20,fight5)');snap(name)
  print(name,data['shots'][-1],flush=True)
 js("""()=>{
  const m=fresh5('royale',{n:16,seed:41,weather:2}),v=fleet.cars[0];
  m.me.air=0;Object.assign(v,{x:222,z:110,yaw:-PI/2});fleet.publish(v);
  place4(m.me,fleet.transform(v,-1.62));p.ground=true;
  input.board=true
 }""")
 for j in range(64):
  if j==3:js("if(!s.driver)throw Error('seat');input.forward=true")
  if j==18:js("()=>{const v=fleet.cars[0];fleet.leave();if(!s.driver)throw Error('unsafe exit');fleet.hurtCar(v,45,v.center,false,'player')}")
  if j==41:js("resetInput();input.hand=true")
  if j>41:js("""()=>{if(s.driver&&abs(fleet.cars[0].speed)<.6)fleet.leave();if(!s.driver)walk5(point9(p.pos.x-5,p.pos.z))}""")
  js('step4(20)');snap('car')
 print(data['shots'][-1],flush=True)
 (out/'transit.json').write_text(json.dumps(data))
 assert not data['shots'][-1][8]
subprocess.run(['ffmpeg','-loglevel','error','-framerate','5','-i',str(out/'%04d.jpg'),'-vcodec','libx264','-pix_fmt','yuv420p','-crf','17','-threads','2','-movflags','+faststart',str(out/'transit.mp4')],check=True)
