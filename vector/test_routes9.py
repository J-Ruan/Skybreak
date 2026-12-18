"""Walk actual navigation paths with the movement controller, without combat."""
from rig9 import *
from statistics import median
with rig() as (t,js,snap):
 data=js("""()=>{
  resetGame('defuse',{seed:12});state='play';
  const w=s.match.world;
  function walkRoute(a,b){
    p.pos.copy(a);p.vel.set(0,0,0);p.ground=true;input.forward=true;
    const path=w.nav.path(a,b);
    let ticks=0;
    for(const v of path){
      for(let i=0;i<1300&&range(p.pos,v)>.15;i++){
        p.yaw=Math.atan2(v.x-p.pos.x,p.pos.z-v.z);
        walk(.01);ticks++
      }
      if(range(p.pos,v)>.16)throw Error(JSON.stringify([a,b,v,p.pos]))
    }
    if(range(p.pos,b)>1)throw Error('unreachable');
    return [a.x,a.z,b.x,b.z,ticks/100]
  }
  return [...w.starts.flatMap(base=>base.flatMap(a=>w.pads.map(b=>walkRoute(a,b)))),
          walkRoute(...w.pads),walkRoute(w.pads[1],w.pads[0])]
 }""")
 print('routes',data)
 for side in [1,-1]:
  print(side,[median(q[-1] for q in data if q[1]*side>40 and q[2]==x) for x in (-32,32)])
 print('PASS')
