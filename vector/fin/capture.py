"""Offline range fixtures. Photos are diagnostic poses, not a live recording."""
import argparse, base64, hashlib, json, sys
from pathlib import Path
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument("vector",type=Path)
ap.add_argument("out",type=Path)
ap.add_argument("--quality",choices=["low","high","auto","ultra"],default="low")
ap.add_argument("--all",action="store_true",help="capture the 11 additional weapons as well")
args=ap.parse_args()
root=args.vector.resolve()
sys.path.insert(0,str(root))
from rig8 import rig
src=root/"Skybreak.html"
args.out.mkdir(parents=True,exist_ok=False)
ids=[2,0,4,10]
if args.all:ids.extend(i for i in range(15) if i not in ids)
log={"sha256":hashlib.sha256(src.read_bytes()).hexdigest(),"quality":args.quality,"seed":41,"views":[]}
with rig((960,540),source=src,auto=False) as (page,js,_):
 page.context.add_init_script('let n=41;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)')
 page.reload()
 page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
 log['msaa']=js("async q=>{await manifest.refresh();pref.mute=true;pref.quality=q;await prepare();resize();return display.getContext().getContextAttributes().antialias}",args.quality)
 assert log['msaa']==(args.quality=='high')
 log["browser"]=js("navigator.userAgent")
 js("""q=>{
   pref.quality=q;density=1;resize();pref.mute=true;pref.shake=false;
   front.hidden=true;overlay.hidden=false;state='play';
   resetGame('range',{seed:41,practice:true,id:2,cfg:{}});
   window.stage2=(i,n)=>{
     Object.assign(s.lab,{id:i,cfg:{},distance:10,type:0,drill:0,cover:0,infinite:false});
     resetLab();p.empty=false;camera.fov=67;advance8(60);
     if(i!==p.mode||p.mag[i]!==p.ammo[i])throw Error('wrong loadout '+i);
     if(n>=0){activeGun().rounds=p.ammo[i]=n;reload();if(!p.reload)throw Error('reload rejected')}
   };
   window.sample2=([i,pose,progress])=>{
     if(pose==='hip')stage2(i,-1);
     if(pose==='ads'){input.aim=true;advance8(70);if(p.aim<.95)throw Error('ADS')}
     if(pose==='partial')stage2(i,Math.floor(guns[i].mag/2));
     if(pose==='dry-out')stage2(i,0);
     if(progress){
       let steps=0;
       while(p.reload>0&&p.reload<progress&&steps++<800)advance8(1);
       if(p.reload<progress||p.reload-progress>.02)throw Error('phase '+p.reload)
     }
     for(let j=0;j<3;j++)render(.016);
     const gl=display.getContext(),err=gl.getError();
     if(err||gl.isContextLost())throw Error('GL '+err);
     const f=document.createElement('canvas');f.width=W;f.height=H;
     const c=f.getContext('2d');c.drawImage(cv,0,0,W,H);c.drawImage(hud,0,0,W,H);
     return {id:i,name:guns[i].name,pose,mode:p.mode,ammo:p.ammo[i],mag:p.mag[i],chamber:!!p.chamber[i],
       reload:p.reload,aim:p.aim,time:s.time,eye:camera.position.toArray(),fov:camera.fov,size:[cv.width,cv.height],
       img:f.toDataURL('image/jpeg',.95).split(',')[1]}
   }
 }""",args.quality)
 for i in ids:
  for pose,phase in [('hip',0),('ads',0),('partial',.36),('dry-out',.36),('dry-seat',.65),('dry-end',.84)]:
   r=js("a=>sample2(a)",[i,pose,phase])
   if phase:
    assert r['ammo']==(0 if phase<.62 else r['mag']),r
    assert r['chamber']==(phase>.62),r
   im=base64.b64decode(r.pop('img'))
   if not im.startswith(b'\xff\xd8') or len(im)<3000:raise ValueError(pose)
   r['file']=f"{i:02d}-{pose}.jpg"
   r['sha256']=hashlib.sha256(im).hexdigest()
   (args.out/r['file']).write_bytes(im)
   log['views'].append(r)
   print(i,r['name'],pose,r['ammo'],r['chamber'],round(r['reload'],4),flush=True)
  assert js('i=>{advance8(150);return !p.reload&&!p.chamber[i]&&p.ammo[i]===p.mag[i]}',i)
(args.out/'views.json').write_text(json.dumps(log,ensure_ascii=False,indent=2)+'\n')
print('PASS',len(log['views']),log['sha256'])
