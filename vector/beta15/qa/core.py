"""Take fixed 960x540 WebGL views using the checked-out project's rig8.py."""
import argparse, base64, hashlib, json, sys
from pathlib import Path
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument("vector",type=Path,help="path to vector/ from Beta 1 or Beta 1.5")
ap.add_argument("out",type=Path,help="new directory for the captures")
ap.add_argument("--quality",choices=["low","auto","high","ultra"],default="low")
args=ap.parse_args()
root=args.vector.resolve()
src=root/"Skybreak.html"
digest=hashlib.sha256(src.read_bytes()).hexdigest()
sys.path.insert(0,str(root))
from rig8 import rig
args.out.mkdir(parents=True,exist_ok=False)
# tag, mode, weather preset, world x/z, yaw, pitch (radians)
views=[
 ("01-east","range",0,41.43,14,0,-.14),
 ("02-west","range",0,-25.43,-4,3.14159265,-.14),
 ("03-rain","range",2,41.43,14,0,-.14),
 ("04-night","range",7,-25.43,-4,3.14159265,-.14),
 ("05-hall","defuse",0,9,24,-.34,.04),
 ("06-b","defuse",0,35,2,-.14,.08),
 ("07-town","royale",0,96,-104,-.56,.085),
 ("08-bridge","royale",0,132,108,1.57079633,.11)]
data={"html_sha256":digest,"quality":args.quality,"seed":41,"views":[]}
with rig((960,540),source=src) as (page,js,_):
 js("""q=>{pref.mute=true;pref.quality=q;pref.shake=false;density=1;resize()}""",args.quality)
 page.on("console",lambda msg: print("WebGL",msg.text[:320],flush=True) if msg.type=="warning" and 'ReadPixels' not in msg.text else None)
 data["browser"]=js("navigator.userAgent")
 for tag,mode,weather,x,z,yaw,pitch in views:
  r=js("""([mode,weather,x,z,yaw,pitch])=>{
    front.hidden=true;overlay.hidden=false;state='play';
    resetGame(mode,{seed:41,practice:true,n:16,weather,yard:mode==='range',vehicle:0});
    if(mode==='royale'){s.match.jump(s.match.me);advance8(1500)}
    if(mode==='range')advance8(80);
    p.pos.set(x,0,z);p.eye.set(x,1.72,z);p.vel.set(0,0,0);p.ground=true;
    p.pitch=pitch;p.yaw=yaw;p.swayX=p.swayY=p.aim=0;camera.fov=67;
    if(s.match)s.match.me.actor.pos.copy(p.eye).y-=.5;
    render(.016);render(.016);
    const gl=display.getContext(),image=cv.toDataURL('image/jpeg',.95);
    const err=gl.getError();if(err||!image.startsWith('data:image/jpeg'))throw Error(JSON.stringify({x,z,err,lost:gl.isContextLost(),mime:image.slice(0,16)}));
    return {image,eye:camera.position.toArray(),rotation:camera.rotation.toArray(),fov:camera.fov,
      time:s.time,climate:s.climate.ids,size:[cv.width,cv.height]}
  }""",[mode,weather,x,z,yaw,pitch])
  content=base64.b64decode(r.pop("image").split(",")[1])
  assert content[:2]==b'\xff\xd8' and len(content)>2000, tag
  (args.out/(tag+".jpg")).write_bytes(content)
  data["views"].append(dict(tag=tag,mode=mode,weather=weather,sha256=hashlib.sha256(content).hexdigest(),**r))
  print(tag,r["size"],r["climate"],flush=True)
  js("home()")
(args.out/"views.json").write_text(json.dumps(data,indent=2)+"\n")
print("PASS",digest)
