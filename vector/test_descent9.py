"""Canopy input stress over difficult sites. Separate clock isolation for
all seven circles, even when natural matches end before the last stage."""
from rig9 import *
with rig((844,390),touch=True) as (t,js,snap):
 print(js("""()=>{
  state='play';pref.mute=true;resetGame('royale',{seed:4,n:16});
  const m=s.match,u=m.me,rows=[];
  for(const v of m.players)v.jumpAt=Infinity;
  for(const [x,z] of [[132,65],[244,65],[132,-62],[240,-62],[-116,-170],[-175,-30],[82,-113],[275,72]]){
    for(const side of [1,-1]){
      u.air=3;u.trimAt=0;u.pos.set(x,45,z);u.dest=m.world.nav.nearest(u.pos,1);
      p.yaw=side*PI/2;input.forward=true;p.ground=false;
      let i=0;
      for(;i<800&&u.air;i++){
        s.time=i/100;
        if(i===312)p.yaw+=side*.76;
        m.rules(.01)
      }
      if(u.air||!p.ground||ceiling(u.pos,.45)<Infinity||nearby(u.pos).some(b=>!b.off&&b.lo<1.8&&b.h>0&&overlaps(b,u.pos,.39)))throw Error(JSON.stringify([x,z,side,u.pos]));
      rows.push([x,z,side,u.pos.toArray(),i])
    }
  }
  resetInput();return rows
 }"""),flush=True)
 for n in [16,32]:
  print('isolated zones',n,js("""n=>{
   resetGame('royale',{seed:5,n});const m=s.match;
   for(const u of m.players)u.jumpAt=Infinity;
   const results=[];let last=-1;
   for(let i=0;i<78000;i++){
     s.time=i*.01;m.rules(.01);
     if(m.stage!==last){
       const {x,z,r}=m.next;
       if(range(m.next,m.origin)+r>m.origin.r||!m.world.nav.path(point9(-18,4),m.next).length)throw Error('invalid zone');
       results.push([s.time,x,z,r,m.dps]);last=m.stage
     }
     if(m.phase==='terminal')break
   }
   if(m.phase!=='terminal'||m.circle.r!==0||results.length!==7)throw Error('clock');
   return [results,s.time]
  }""",n),flush=True)
 print('PASS')
