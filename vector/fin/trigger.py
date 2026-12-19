"""Supplementary grip depth on the shared five-rifle stock, in rig units."""
from pathlib import Path
import hashlib,sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
for base in [Path(sys.argv[1]),root]:
 src=base/'Skybreak.html'
 print(hashlib.sha256(src.read_bytes()).hexdigest())
 with rig((640,360),source=src) as (page,js,_):
  rows=js("""()=>{
    pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
    resetGame('range',{seed:41,practice:true,id:2,cfg:{}});
    const gun=rig.weapon(2),inv=new T.Matrix4(),m=new T.Matrix4(),v=new V(),out=[];
    const hand=rig.scene.getObjectByName('Trigger glove')||gun.g.parent.children.find(o=>o.children.length===2&&o.children[0].children[0]?.isGroup&&o.children[1].isMesh);
    if(!hand||!hand.visible)throw Error('no trigger hand');
    // Convex extrusion between the bevels, not including the trigger or guard.
    const p=[[.054,-.1],[.198,-.107],[.197,-.154],[.242,-.362],[.128,-.376],[.061,-.203]];
    const planes=p.map(([a,b],i)=>{
      const [c,d]=p[(i+1)%p.length],l=Math.hypot(c-a,d-b);
      return [(d-b)/l,(a-c)/l,a,b]
    });
    for(let k=0;k<=100;k++){
      rig.update({time:1+k/100,dt:.01,mode:2,reload:k/100,empty:true,ammo:k>62?12:0,cycle:1});
      rig.scene.updateMatrixWorld(true);inv.copy(gun.g.matrixWorld).invert();
      let deepest=-1,inside=0,n=0;
      hand.traverse(o=>{
        if(!o.isMesh)return;
        const a=o.geometry.attributes.position;
        m.multiplyMatrices(inv,o.matrixWorld);
        for(let i=0;i<a.count;i++){
          v.fromBufferAttribute(a,i).applyMatrix4(m);n++;
          let dep=.0525-Math.abs(v.x);
          for(const [x,y,s,t] of planes)dep=Math.min(dep,x*(v.z-s)+y*(v.y-t));
          if(dep>deepest)deepest=dep;
          if(dep>0)inside++
        }
      });
      out.push([k,n,inside,deepest])
    }
    return out
  }""")
  print('sample, vertices, inside, signed depth')
  for row in rows:print(*row)
  print('max',max(row[3] for row in rows))
