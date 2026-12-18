"""Cross-build invariants plus repeated island layout check, no installed saves."""
import hashlib,json,subprocess,tempfile
from rig8 import rig,Path,root
def inspect(source):
 with rig((480,270),source=source) as (page,js,_):
  return [js("""()=>{
   pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
   resetGame('royale',{seed:41,n:32,practice:true,weather:7});
   const m=s.match,w=m.world,decor=[];
   scene.traverse(o=>{
     if(o.name==='verge')decor.push(...o.geometry.attributes.tuft.array);
     if(o.isInstancedMesh)decor.push(...o.instanceMatrix.array)
   });
   const routes=[[[105,80],[234,107]],[[76,-114],[70,-148]],[[-30,211],[-72,163]]].map(([a,b])=>
     w.nav.path(point9(...a),point9(...b)).map(v=>v.toArray()));
   const zone=m.zone(m.circle,0);
   const sites=m.sites.map(q=>[q.pos.toArray(),q.items.map(v=>v.key)]);
   const boxes=walls.map(b=>[b.x,b.z,b.w,b.d,b.lo,b.h,!!b.pine,!!b.sea]);
   const tufts=scene.children.filter(v=>v.name==='verge');
   for(const o of tufts){
     const a=o.geometry.attributes.tuft;
     for(let i=0;i<a.count;i++){
       const x=a.getX(i),z=a.getY(i);
       if(w.rooms.some(r=>Math.abs(x-r.x)<8&&Math.abs(z-r.z)<6)||a.getZ(i)>1)throw Error('grass bounds')
     }
   }
   const count=tufts.reduce((n,v)=>n+v.geometry.instanceCount,0);
   home();return {boxes,sites,routes,zone,decor,count}
  }""") for _ in range(2)]
with tempfile.TemporaryDirectory() as tmp:
 p=Path(tmp)/'before.html'
 p.write_bytes(subprocess.check_output(['git','show','ac77596:vector/Skybreak.html'],cwd=root))
 a,b=inspect(p);c,d=inspect(root/'Skybreak.html')
 for tag,v in [('before',a),('after',c)]:
  print(tag,[(k,len(x),hashlib.sha256(json.dumps(x).encode()).hexdigest()) for k,x in v.items() if isinstance(x,list)],v['zone'],v['count'])
 assert a==b and c==d and c['count']>1000
 assert all(c[k]==a[k] for k in ['boxes','sites','routes','zone'])
 assert all(c['routes']) and len(c['sites'])==74 and len(c['boxes'])==1656
 print('PASS same-seed scenery, collision, caches, zone, three routes')
