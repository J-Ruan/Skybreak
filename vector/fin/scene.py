"""Paired uncut WebGL canvas sweeps on the simulation clock. No overlay or edits."""
import base64,hashlib,json,sys,subprocess,tempfile
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
before=Path(sys.argv[1])
out=root/'fin/media'
frames=72
for case in ['room','87']:
 meta={}
 with tempfile.TemporaryDirectory() as tmp:
  tmp=Path(tmp)
  for version,path in [('before',before),('after',root)]:
   src=path/'Skybreak.html'
   meta[version]=dict(sha256=hashlib.sha256(src.read_bytes()).hexdigest(),poses=[])
   print(case,version,meta[version]['sha256'],flush=True)
   with rig((640,360),auto=False,source=src) as (t,js,_):
    t.context.add_init_script("let seedR=14; Math.random=()=>((seedR=(Math.imul(seedR,1664525)+1013904223)>>>0)/4294967296)")
    t.reload();t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
    js("""async room=>{
      await manifest.refresh();pref.quality='high';pref.mute=true;pref.shake=false;await prepare();resize();
      front.hidden=true;overlay.hidden=false;state='play';resetInput();
      resetGame('royale',{seed:41,n:room?32:16,practice:true,weather:room?2:0});
      const m=s.match;m.jump(m.me);advance8(1500);
      const b=walls.filter(o=>o.w===1.6&&o.d===1.4&&o.lo===0)[87],gl=display.getContext();
      if(!gl.getContextAttributes().antialias)throw Error('MSAA');
      window.capturePose=f=>{
        const u=f/71,x=room?76:b.x+1.4+1.25*Math.sin((u-.5)*3.14),
          z=room?-119:b.z+4,yaw=room?-.72+1.1*Math.sin(6.283*u):0;
        function lock(){
          p.pos.set(x,0,z);p.eye.set(x,1.72,z);p.ground=true;p.vel.set(0,0,0);
          p.pitch=room?-.08:0;p.yaw=yaw;p.swayX=p.swayY=p.aim=0;camera.fov=67
        }
        lock();advance8(5);lock();render(.05);
        const img=cv.toDataURL('image/jpeg',.96).split(',')[1];
        if(gl.getError()||gl.isContextLost()||state!=='play')throw Error('interrupted');
        return [[s.time,...camera.position.toArray(),camera.rotation.x,camera.rotation.y,camera.fov,s.climate.id,s.climate.wet,m.alive().length],img]
      }
    }""",case=='room')
    for j in range(frames):
     pose,frame=js('capturePose',j)
     meta[version]['poses'].append(pose)
     (tmp/f'{version}{j:03d}.jpg').write_bytes(base64.b64decode(frame))
     if j%24==0:print(case,version,j,pose,flush=True)
  assert meta['before']['poses']==meta['after']['poses']
  (out/f'{case}.json').write_text(json.dumps(meta))
  subprocess.run(['ffmpeg','-v','error','-y','-framerate','20','-i',tmp/'before%03d.jpg','-framerate','20','-i',tmp/'after%03d.jpg','-filter_complex','[0:v][1:v]hstack=inputs=2','-c:v','libx264','-crf','15','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',out/f'{case}.mp4'],check=True)
  print('PASS',case,frames,flush=True)
