"""Vertex penetration into magazine solids in the rendered skeleton. Units are rig units."""
from pathlib import Path
import hashlib, sys, json
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
src=Path(sys.argv[1])/'Skybreak.html'
print(hashlib.sha256(src.read_bytes()).hexdigest())
with rig((800,450),source=src) as (page,js,_):
 js("""()=>{
  pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
  resetGame('range',{seed:41,practice:true,id:2,cfg:{}});
  window.scanGrip=(id,extended,dry)=>{
    const cfg=extended&&compatible(id,'extended')?{magazine:'extended'}:{};
    if(extended&&!cfg.magazine)return [];
    Object.assign(s.lab,{id:id===14?2:id,cfg,distance:10,cover:0,drill:0,type:0,infinite:false});
    resetLab();G.slots.side=makeItem('w14',1,id===14?cfg:{});
    if(id===14)selectSlot('side');
    refreshGear();advance8(60);
    if(p.mode!==id||!!wield().cfg.magazine!==!!extended)throw Error('slot');
    const arm=rig.weapon(id),hand=rig.scene.getObjectByName('Support glove')||arm.g.parent.children.find(o=>o.children.length===4&&o.children[0].isGroup&&o.children[1].children[0]?.isGroup&&o.children[2].isMesh);
    if(!hand||!hand.visible)throw Error('no glove');
    const curves={1:[.39,.38,.074],2:[-.151,1.39,.085],3:[-.16,.63,.082],5:[-.147,.41,.084],6:[-.16,1.32,.083]};
    const curve=curves[id];
    function depth(x,y,z){
      const box=(a,b,c,w,h,d,t=0)=>Math.min(w/2-Math.abs(x-a),h/2-Math.abs((y-b)*Math.cos(t)+(z-c)*Math.sin(t)),d/2-Math.abs((z-c)*Math.cos(t)-(y-b)*Math.sin(t)));
      if(curve)return Math.min(.053-Math.abs(x),-.074-y,y+.474,curve[2]-Math.abs(z-curve[0]+curve[1]*(y+.1)**2));
      switch(id){
        case 0:return box(0,.074,-.035,.166,.082,.903);
        case 7:return Math.min(.234-Math.hypot(x,y+.407),.1005-Math.abs(z+.231));
        case 13:return Math.min(.172-Math.hypot(x+.278,y+.185),.128-Math.abs(z+.171));
        case 8:return box(0,-.449,.135,.094,.314,.114,-.065);
        case 9:return box(0,-.267,-.12,.152,.256,.211,-.074);
        case 10:return box(0,-.158,-.032,.101,.097,.214);
        case 14:return Math.max(box(0,-.253,.081,.096,.243,.142,-.18),box(0,-.37,.106,.148,.04,.194,-.18));
        default:const h=id===11?.322:.291;
          return box(id===12?.086:-.086,-.132-h*.5,id===12?-.13:-.134,id===11?.455:.421,h,.278);
      }
    }
    const m=new T.Matrix4(),a=new V(),out=[];
    for(let k=0;k<=100;k+=.25){
      const t=k/100;
      rig.update({time:1+t,dt:.01,mode:id,reload:t,empty:dry,ammo:t>.62?12:dry?0:3,cycle:1});
      rig.scene.updateMatrixWorld(true);
      const inv=arm.mag.matrixWorld.clone().invert(),violations=[];
      for(const child of hand.children){
        let max=-50,count=0;
        child.traverse(o=>{
          if(!o.isMesh)return;
          const p=o.geometry.attributes.position;
          m.multiplyMatrices(inv,o.matrixWorld);
          for(let j=0;j<p.count;j++){
            a.fromBufferAttribute(p,j).applyMatrix4(m);
            const d=depth(a.x,a.y,a.z);
            if(d>max)max=d;if(d>.001)count++
          }
        });
        violations.push([+max.toFixed(6),count])
      }
      out.push([k,...violations])
    }
    return out
  }
 }""")
 result={}
 for i in range(15):
  for dry in [1,0]:
   for ext in [0,1]:
    rows=js('a=>scanGrip(...a)',[i,ext,dry])
    if not rows:continue
    result[f'{i}-{ext}-{dry}']=rows
    def measure(data):return [round(max(z)[0]*1000,1) for z in zip(*(r[1:] for r in data))]
    print(i,ext,dry,measure(rows[80:241]),measure(rows),max(rows,key=lambda r:max(r[1:]))[0],flush=True)
 if len(sys.argv)>2:Path(sys.argv[2]).write_text(json.dumps(result,separators=(',',':')))
