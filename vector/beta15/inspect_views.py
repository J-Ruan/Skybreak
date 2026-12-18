"""Supplemental day/rain rooms, approaches, and logistics-axis checks."""
from pathlib import Path
import sys,json,base64,hashlib
out=Path(__file__).resolve().parent
sys.path.insert(0,str(out.parent))
from rig8 import rig
shots=out/'walk'
shots.mkdir(exist_ok=False)
with rig((960,540)) as (t,js,_):
 manifest={'build':hashlib.sha256((out.parent/'Skybreak.html').read_bytes()).hexdigest(),'quality':'low','seed':41,'views':[]}
 for mode,views in [('royale',[
   ('front',96,0,-104,-.56,.085),('home',76,0,-119,-.72,-.08),('wind',-9,0,211,-.46,.09),
   ('alley',65,0,-132,-.5,-.02),('service',-24,0,211,.82,-.09),('cargo',-216,0,119,-.72,-.11),
   ('tile',-138,0,-130,-.82,-.27),('upstairs',81,4,-125,-.67,-.11),('coast',146,0,-93,1.95,-.23)]),
   ('raid',[('containers',-40,0,-3.32,1.49,.13),('pump',40,0,-64,.93,.02),('tools',-28,-4,-43,3.14,-.05),
    ('approach',42.2,0,-56,-.07,.08),('dock',40,0,-89,-.22,-.05),('exit',2,0,-141,.04,-.06)])]:
  for weather in ([0,2] if mode=='royale' else [0,7]):
   js("""([mode,weather])=>{
    pref.mute=true;pref.shake=false;front.hidden=true;overlay.hidden=false;state='play';
    resetGame(mode,{seed:41,practice:true,id:uniqueId(),load:[],n:16,weather});
    if(s.match){s.match.jump(s.match.me);advance8(1500)}else advance8(80)
   }""",[mode,weather])
   for name,*pose in views:
    r=js("""([x,y,z,yaw,pitch])=>{
     p.pos.set(x,y,z);p.eye.set(x,y+1.72,z);p.vel.set(0,0,0);p.ground=true;
     p.pitch=pitch;p.yaw=yaw;p.swayX=p.swayY=p.aim=0;camera.fov=67;
     if(s.match)s.match.me.actor.pos.copy(p.eye).y-=.5;
     render(.016);render(.016);const image=cv.toDataURL('image/jpeg',.95);
     if(display.getContext().getError())throw Error('GL');
     return {image,eye:camera.position.toArray(),rotation:camera.rotation.toArray(),weather:s.climate.id,time:s.time}
    }""",pose)
    file=shots/f'{name}-{weather}.jpg'
    data=base64.b64decode(r.pop('image').split(',')[1]);file.write_bytes(data)
    assert r['weather']==weather
    manifest['views'].append(dict(file=file.name,mode=mode,sha256=hashlib.sha256(data).hexdigest(),**r))
    print(file.name,pose,r,flush=True)
   js('home()')
 (shots/'views.json').write_text(json.dumps(manifest,indent=2))
 print('PASS',len(manifest['views']))
