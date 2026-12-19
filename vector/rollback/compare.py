"""Compare actual Three.js bone and weapon matrices with the requested Beta 1.5 bundle."""
from pathlib import Path
import hashlib, json, subprocess, sys, tempfile
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import root,rig
revision='d641b7247828a8c7834f0b44cebdcfe50d960e12'
def measure(path):
 print('HTML',hashlib.sha256(path.read_bytes()).hexdigest(),flush=True)
 with rig((640,360),source=path) as (page,js,_):
  js("""()=>{
   pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
   resetGame('classic',{seed:41,practice:true});s.tactical=false;
   window.readPose=async id=>{
    p.mode=id;initLoadout();initGear();resetAmmo();
    const result=[];
    for(const mod of [false,true]){
      const cfg=mod?bench.clean(id,{sight:'dot',grip:'vertical',magazine:'combo',muzzle:'brake',rail:'laser'}):{};
      G.arcade[id]=derive(id,cfg);
      const arm=rig.customize(id,cfg),unit=arm.g.parent,root=unit.parent;
      const hand=root.children.find(o=>o!==unit&&o.isGroup);
      const grip=unit.children.find(o=>o.isGroup&&o.children.length===2&&o.children[0].isGroup&&o.children[0].children[0]?.isGroup&&o.children[1].isMesh);
      const parts=[arm.g,arm.mag,hand,hand.children[0],grip,grip.children[0],arm.action,arm.feed].filter(Boolean);
      if(!grip||!hand||wield().mag!==G.arcade[id].mag)throw Error('rig '+id);
      for(const dry of [false,true]){
        const samples=new Float64Array(401*16*parts.length);
        for(let i=0;i<=400;i++){
          const t=i/400;
          rig.update({dt:.01,time:t,mode:id,reload:t,empty:dry,ammo:t>=.62?wield().mag:dry?0:2,
            bolt:dry&&t>=.62&&t<.87,aspect:16/9,cycle:1,shotCount:0});
          rig.scene.updateMatrixWorld(true);
          if(!arm.g.visible||arm.lid&&arm.lid.rotation.x!==0)throw Error('unexpected lid or visibility');
          parts.forEach((o,j)=>o.matrixWorld.toArray(samples,16*(i*parts.length+j)));
        }
        if(!samples.every(Number.isFinite))throw Error('invalid matrix');
        const hash=await crypto.subtle.digest('SHA-256',samples);
        result.push([guns[id].name,cfg,dry,parts.length,...Array.from(new Uint32Array(hash))])
      }
    }
    return result
   }
  }""")
  return [js('readPose',i) for i in range(15)]
with tempfile.TemporaryDirectory() as temp:
 old=Path(temp)/'reference.html'
 old.write_bytes(subprocess.check_output(['git','show',revision+':vector/Skybreak.html'],cwd=root))
 assert hashlib.sha256(old.read_bytes()).hexdigest()=='f49b620a6a5885a3e663a23fca2488024c3b332b9b18e56fc1c053c6df2a009f'
 a,b=measure(old),measure(root/'Skybreak.html')
 for k,(x,y) in enumerate(zip(a,b)):
  print(k,x[0][0],sum(u==v for u,v in zip(x,y)),'of 4 paths',hashlib.sha256(json.dumps(y).encode()).hexdigest())
 assert a==b and len(a)==15 and all(len(x)==4 for x in a)
 print('PASS 15 weapons x 2 configurations x 2 reload types x 401 samples = 24060 matching poses')
