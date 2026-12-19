"""Two standing observers, same kit and fixed weather. Real locomotion and ballistic rays."""
from rig8 import rig,root
from pathlib import Path
import json,hashlib,sys,statistics
out=Path(sys.argv[1]);out.mkdir(parents=True)
data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest(),'runs':[]}
lanes=[
 [[90,-110],[146,-110],[[108,-98],[144,-98]],[[118,-131],[136,-126]]],
 [[-198,132],[-198,181],[[-209,132],[-209,181]],[[-182,144],[-182,168]]],
 [[37,164],[37,78],[[23,164],[23,78]],[[54,144],[54,95]]],
 [[228,110],[136,110],[[218,107],[135,107]],[[143,110],[177,110]]]]
with rig((640,360)) as (t,js,_):
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 for idx,coords in enumerate(lanes):
  for bypass in [False,True]:
   for trial in range(3):
    r=js("""([i,coords,side,seed])=>{
     const m=fresh5('royale',{n:16,seed,weather:0}),w=m.world,u=m.me;
     const [start,end,bends,posts]=coords,to=a=>point9(...a),targets=(side?[...bends,end]:[end]).map(to);
     const eyes=posts.map(to),blocked=v=>nearby(v).some(b=>!b.off&&b.lo<1.9&&b.h>0&&overlaps(b,v,.4));
     const obstructed=eyes.map(blocked);
     for(const v of eyes)v.y+=1.68;
     u.air=0;place4(u,to(start));p.ground=true;keep4(m,[u,m.players[1]]);
     const trace=[],dist=[],kg=G.kg,ammo=G.slots.side.rounds;
     for(let k=0;k<4100&&targets.length;k++){
      const at=p.pos.clone();walk5(targets[0]);m.step(.01);dist.push(range(at,p.pos));
      if(k%10===0){
       const chest=point9(p.pos.x,p.pos.z,p.pos.y+1.32);
       trace.push([+s.time.toFixed(2),+p.pos.x.toFixed(2),+p.pos.z.toFixed(2),...eyes.map(v=>+lineOfFire(v,chest)),...eyes.map(v=>+lineOfFire(chest,v))])
      }
      if(range(p.pos,targets[0])<.33)targets.shift()
     }
     return {idx:i,coords,side,seed,kg,ammo,obstructed,trace,end:p.pos,left:targets.length,meters:dist.reduce((a,b)=>a+b),seconds:s.time,margin:m.deadline-s.time,
      supply:m.sites.filter(q=>trace.some(t=>hypot(t[1]-q.pos.x,t[2]-q.pos.z)<3)).map(q=>q.id)}
    }""",[idx,coords,bypass,43+trial])
    total=streak=longest=0
    for row in r['trace']:
     if max(row[3:5]):
      total+=1;streak+=1;longest=max(longest,streak)
     else:streak=0
    r.update(exposed=total/10,longest=longest/10)
    print(idx,bypass,trial,r['left'],r['obstructed'],round(r['seconds'],2),r['exposed'],r['end'] if r['left'] else '',flush=True)
    data['runs'].append(r);(out/'routes.json').write_text(json.dumps(data))
