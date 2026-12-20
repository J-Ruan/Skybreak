"""Check emitted-ray material against the previous fixed-spacing path, including long grazing rays."""
from listen6 import session,save
from pathlib import Path
import sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
with session() as (_,js):
 data=js("""()=>{
   resetGame('royale',{seed:73,n:32,practice:true,weather:2});
   listen6(1);
   let rng=41;
   const rand=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
   function old(a,b){
     const dir=b.clone().sub(a),d=dir.length();
     if(d<.12)return null;
     dir.multiplyScalar(1/d);
     const o=a.clone().addScaledVector(dir,.043);
     for(let remain=d-.086;remain>0;remain-=4){
       const hit=materialHit(o,dir,min(remain,4),null);
       if(hit)return hit.wall.car?'car':hit.wall.floor?'floor':hit.wall.shutter?'shutter':
         s.match&&!hit.wall.material?'concrete':hit.kind;
       o.addScaledVector(dir,4)
     }
     return null
   }
   const stats=[];
   for(const mode of ['royale','raid','defuse','range']){
     if(mode!=='royale')resetGame(mode,{id:mode==='raid'?uniqueId():2,seed:41,practice:true,weather:2,load:[],cfg:{},contract:0});
     const result={mode,old:{},next:{},diff:[],rays:0,counts:[0,0]};stats.push(result);
     let last,segment=0;
     Sound.audit(a=>{if(a.type==='path')last=a});
     const hit=materialHit;
     materialHit=function(){result.counts[segment]++;return hit.apply(this,arguments)};
     for(let i=0;i<1500;i++){
       const x=mode==='royale'?320:60;
       const a=new V(x*(rand()*2-1),rand()*7+.22,x*(rand()*2-1)-(mode==='raid'?70:0));
       if(i%2===0&&walls.length){
         const wall=walls[Math.floor(rand()*walls.length)];
         a.set(wall.x+rand()*9,1.7,wall.z+rand()*8)
       }
       const b=a.clone().add(new V(i%7?(rand()-.5)*x:0,rand()*5-2,i%5?(rand()-.5)*x:0));
       if(![...a.toArray(),...b.toArray()].every(Number.isFinite))throw Error('fixture');
       segment=0;
       const k=old(a,b),d=a.distanceTo(b);
       if(d>.12&&(d<55||k)){
         const side=new V(b.z-a.z,0,a.x-b.x);
         if(side.lengthSq()<.001)side.x=1;
         side.setLength(.37);
         for(const f of [-1,1])old(a.clone().addScaledVector(side,f),b.clone().addScaledVector(side,f))
       }
       segment=1;s.time+=.15;p.eye.copy(a);last=null;
       Sound.spot('test',b,'metal',.01);
       const next=last.kind;result.rays++;
       result.old[k]=(result.old[k]||0)+1;result.next[next]=(result.next[next]||0)+1;
       if(k!==next)result.diff.push([a.toArray(),b.toArray(),k,next]);
       if(i%40===0)Sound.quiet()
     }
     materialHit=hit
   }
   return {stats}
 }""")
 save(out/'rays',data)
 for r in data['stats']:print(r['mode'],r['rays'],r['old'],r['counts'],len(r['diff']))
 assert all(not r['diff'] for r in data['stats'])
