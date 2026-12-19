"""Dual-source collider/mesh census, full scene probes and original projectile flight."""
import sys, subprocess, tempfile, hashlib, json, base64, itertools
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig,root
out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
tmp=tempfile.TemporaryDirectory()
baseline=Path(tmp.name)/'bb0337a.html'
baseline.write_bytes(subprocess.check_output(['git','show','bb0337a0b06236cc343efb98abcc86df88754398:vector/Skybreak.html'],cwd=root))
assert hashlib.sha256(baseline.read_bytes()).hexdigest().startswith('0e515fb84a0b87fd')
samples=[]
for code,src in [('before',baseline),('after',root/'Skybreak.html')]:
 print(code,hashlib.sha256(src.read_bytes()).hexdigest(),flush=True)
 with rig((960,540),source=src) as (t,js,_):
  rows=js("""()=>{
   pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
   resetGame('royale',{seed:41,n:16,practice:true,weather:0});
   const rock=scene.children.find(o=>o.isInstancedMesh&&o.instanceMatrix.usage===T.DynamicDrawUsage&&o.instanceColor);
   const boxes=walls.filter(o=>o.w===1.6&&o.d===1.4&&o.lo===0);
   if(boxes.length!==261||rock.count!==522||walls.length!==1656)throw Error([boxes.length,rock.count,walls.length]);
   const ray=new T.Raycaster(),a=new V(),mat=new T.Matrix4(),mesh=new T.Mesh(rock.geometry,rock.material),list=[];
   for(const [dx,dz] of [[0,-1],[0,1],[-1,0],[1,0]]){
     const v=new V(dx,0,dz);
     for(const [id,b] of boxes.entries())for(const y of [1.22,1.72]){
       const row={dir:[dx,dz],id,x:b.x,z:b.z,h:b.h,y,ghost:[],leak:[],excluded:[],tested:0,depth:[]};
       for(let k=-22;k<=22;k++){
         a.set(b.x+Math.abs(dz)*k*.1-dx*4,y,b.z+Math.abs(dx)*k*.1-dz*4);
         const shot=materialHit(a,v,8,null,false,walls);
         if(shot&&shot.wall!==b){row.excluded.push(k);continue}
         ray.set(a,v);ray.far=8;
         const hits=[];
         for(const j of [2*id,2*id+1]){
           rock.getMatrixAt(j,mat);
           if(Math.abs(mat.elements[12]-b.x)>1||Math.abs(mat.elements[14]-b.z)>1)throw Error('index');
           mesh.matrixWorld.copy(mat);mesh.raycast(ray,hits)
         }
         if(hits.length&&shot)row.depth.push(Math.min(...hits.map(o=>o.distance))-shot.distance);
         if(!hits.length&&shot)row.ghost.push(k);
         if(hits.length&&!shot&&!lineOfFire(a,a.clone().addScaledVector(v,8)))throw Error('inconsistent');
         if(hits.length&&!shot)row.leak.push(k);
         row.tested++
       }
       list.push(row)
     }
   }
   s.match.jump(s.match.me);advance8(1500);
   return list
  }""")
  (out/(code+'.json')).write_text(json.dumps(rows))
  samples.append([{k:v for k,v in r.items() if k not in ('ghost','leak','depth')} for r in rows])
  for j in range(4):
   subset=rows[j*522:(j+1)*522]
   for y in (1.22,1.72,None):
    part=[r for r in subset if not y or r['y']==y]
    counts=[sum(len(r[key]) for r in part) for key in ('leak','ghost')]
    assert counts==[0,0]
    n=sum(r['tested'] for r in part)
    def run(ks):
     return max((len(list(g)) for _,g in itertools.groupby(enumerate(ks),lambda z:z[1]-z[0])),default=0)
    print(subset[0]['dir'],y,n,*counts,'max run/id',*[max((run(r[key]),r['id']) for r in part) for key in ('leak','ghost')],flush=True)
    if j==0 and not y:
     assert n==23090 and counts==[0,0]
  diffs=sorted(abs(v) for r in rows for v in r['depth'])
  print('hit depth n / median / P95 / max',len(diffs),diffs[len(diffs)//2],diffs[int(.95*len(diffs))],max(diffs))
  if code=='after':assert max(diffs)<.12
  traces=[]
  for i,delta,x,z in [(47,0,15.558324152603745,201.50003071315587),(229,0,-150.96547626284882,-98.91904301429167),(87,1.4,123.65602535344661,302.3762049982324),(259,-1.7,95.01978543512523,-104.17354881390929)]:
   r=js("""([i,delta])=>{
    const b=walls.filter(o=>o.w===1.6&&o.d===1.4&&o.lo===0)[i];
    const edges=[];
    for(const height of [1.32,1.9])for(const sign of [-1,1]){
      const at=new V(b.x+2.01*sign,0,b.z+2);
      for(let k=0;k<40;k++){
        at.z-=.1;at.x-=.018*sign;pushOut(at,.4,0,height,true);
        edges.push(at.toArray())
      }
    }
    const a=new V(b.x+delta,1.72,b.z+4), v=new V(0,0,-1);
    p.pos.copy(a);p.pos.y=0;p.eye.copy(a);p.yaw=p.pitch=p.swayX=p.swayY=p.aim=0;camera.fov=67;p.ground=true;p.vel.set(0,0,0);s.match.me.actor.pos.copy(p.eye).y-=.5;
    render(.016);render(.016);
    const img=cv.toDataURL('image/jpeg',.95).split(',')[1];
    const r=new T.Raycaster(a,v,0,8);
    const objects=[];scene.traverseVisible(o=>{if(o.isMesh)objects.push(o)});const h=r.intersectObjects(objects,false).filter(o=>o.object.visible&&o.object.isMesh&&o.distance>.1);
    const visible=h.slice(0,2).map(o=>[o.object.geometry.type,o.distance,o.object.name]);
    const hit=materialHit(a,v,8,null,false,walls);
    const f={pos:a.clone(),vel:v.clone().multiplyScalar(400),out:a.clone(),d:0,power:1,shot:{mode:0,attack:attackOf(s.match.me)},tracer:false,assist:false,ignored:null};
    flights.length=0;flights.push(f);rounds(.01);rounds(.01);
    return {edges,gl:display.getContext().getError(),a:a.toArray(),h:b.h,visible,hit:hit?.distance,clear:lineOfFire(a,a.clone().addScaledVector(v,8)),d:f.d,active:flights.includes(f),img}
   }""",[i,delta])
   (out/f'{code}-{i}.jpg').write_bytes(base64.b64decode(r.pop('img')))
   edges=r.pop('edges')
   print(i,r,flush=True)
   assert len(edges)==160 and not r['gl'] and r['a']==[x,1.72,z]
   assert r['active']==r['clear']==(i!=87) and abs(r['d']-(2.6 if i==87 else 8))<.001
   assert bool(r['visible'])==(i==87)
   if i==87:
    gap=abs(r['visible'][0][1]-r['d'])
    print('87 error',gap)
    assert gap>1 if code=='before' else gap<.002
   traces.append(edges)
  (out/(code+'-movement.json')).write_text(json.dumps(traces))
  if code=='before':old=traces
  else:assert traces==old
assert samples[0]==samples[1]
print('PASS identical samples, edges, center rays, line of fire and flights')
