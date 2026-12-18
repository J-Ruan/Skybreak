"""Take fixed 960x540 WebGL views using the checked-out project's rig8.py."""
import argparse, base64, hashlib, json, sys
from pathlib import Path
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument("vector",type=Path,help="path to vector/ from Beta 1 or Beta 1.5")
ap.add_argument("out",type=Path,help="new directory for the captures")
ap.add_argument("--quality",choices=["low","auto","high","ultra"],default="low")
ap.add_argument('--diagnose',action='store_true',help='retain diagnostic images on GL error, exit nonzero after all views')
ap.add_argument('--bridge-only',action='store_true',help='start directly at view 12')
args=ap.parse_args()
failures=[]
root=args.vector.resolve()
src=root/"Skybreak.html"
digest=hashlib.sha256(src.read_bytes()).hexdigest()
sys.path.insert(0,str(root))
from rig8 import rig
args.out.mkdir(parents=True,exist_ok=False)
# tag, mode, weather preset, world x/z, yaw, pitch (radians)
views=[('09-workshop', 'royale', 0, 76, -119, -0.72, -0.08), ('10-road', 'royale', 0, 105, 80, 0, -0.14), ('11-fan', 'royale', 0, -9, 211, -0.46, 0.09), ('12-bridge', 'royale', 0, 159, 109, 0, -0.16), ('13-port', 'range', 3, 41.9, -62, 0, -0.16), ('14-shore', 'royale', 2, 141, 70, 1.52, -0.15), ('15-town', 'royale', 0, 65, -132, -0.5, -0.02), ('16-hall', 'defuse', 0, 2, 2, 3.14, 0)]
if args.bridge_only: views=views[3:4]
data={"html_sha256" :digest,"quality":args.quality,"seed":41,"views":[]}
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
    const errors=[],gl=display.getContext();
    const check=label=>{const code=gl.getError();if(code)errors.push([label,code])};
    check('setup');
    const draw=display.render,bind=display.setRenderTarget;
    display.setRenderTarget=function(t,...rest){
      const result=bind.call(this,t,...rest);
      check('bind '+(t?t.width+'x'+t.height:'screen'));return result
    };
    display.render=function(scn,cam){
      const t=display.getRenderTarget(),result=draw.call(this,scn,cam);
      check('draw '+(t?t.width+'x'+t.height:'screen'));return result
    };
    const direct=display.renderBufferDirect;
    display.renderBufferDirect=function(cam,scn,g,m,o,...rest){
      const t=display.getRenderTarget();
      const result=direct.call(this,cam,scn,g,m,o,...rest);
      check('batch '+[t?.width,t?.height,o.name,o.type,g.type,m.type,o.position.toArray(),m.fragmentShader?.slice(-200),s.match.world.water.indexOf(o)]);
      return result
    };
    try {render(.016);check('frame1');render(.016);check('frame2')}
    finally {display.renderBufferDirect=direct;display.render=draw;display.setRenderTarget=bind}
    
    const image=cv.toDataURL('image/jpeg',.95);
    check('jpeg');if(gl.isContextLost()||!image.startsWith('data:image/jpeg'))throw Error('capture failed')
    return {image,errors,eye:camera.position.toArray(),rotation:camera.rotation.toArray(),fov:camera.fov,
      time:s.time,climate:s.climate.ids,size:[cv.width,cv.height]}
  }""",[mode,weather,x,z,yaw,pitch])
  if r['errors']:
   failures.append(tag)
   print('GL ERROR',tag,r['errors'],flush=True)
   if not args.diagnose:raise RuntimeError('GL error: '+tag)
  content=base64.b64decode(r.pop("image").split(",")[1])
  assert content[:2]==b'\xff\xd8' and len(content)>2000, tag
  (args.out/(tag+".jpg")).write_bytes(content)
  data["views"].append(dict(tag=tag,mode=mode,weather=weather,sha256=hashlib.sha256(content).hexdigest(),**r))
  print(tag,r["size"],r["climate"],flush=True)
  js("home()")
(args.out/"views.json").write_text(json.dumps(data,indent=2)+"\n")
if failures:raise SystemExit('FAILED '+str(failures))
print('PASS',digest)
