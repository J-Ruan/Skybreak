"""Controlled clock phases. Real seven-stage rules plus a physical wet/dry return with native damage."""
from rig8 import root,rig
from pathlib import Path
import hashlib,sys,json
with rig((640,360)) as (t,js,_):
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
 data['phases']=js("""()=>[16,32].map(n=>{
   const m=fresh5('royale',{seed:41,n});
   const rows=[];
   for(const u of m.players){u.air=0;place4(u,point9(-68,0))}
   for(let i=0;i<15;i++){
    s.time=m.deadline;m.rules(.01);rows.push([s.time,m.stage,m.phase,m.circle.r,m.next?.r,m.dps,m.drops.length])
   }
   return rows
 })""")
 data['walk']=js("""()=>{
   const result=[];
   for(const n of [16,32])for(const weather of [0,2])for(const late of [false,true]){
    const m=fresh5('royale',{n,weather,seed:43}),u=m.me;
    keep4(m,[u,m.players[1]]);
    u.air=0;place4(u,point9(228,110));p.ground=true;
    s.time=m.deadline;m.rules(.01);
    if(late){s.time=m.deadline;m.rules(.01);s.time=m.deadline-4}
    const from=s.time,goal={...m.next},trace=[];
    for(let i=0;i<2300&&p.pos.x>136&&p.hp>0;i++){
      walk5(point9(135,110));m.step(.01);
      if(i%20===0)trace.push([s.time,p.pos.x,p.pos.z,p.hp,m.circle.r,m.dps,s.climate.rain])
    }
    result.push({n,weather,late,from,goal,at:p.pos.toArray(),hp:p.hp,seconds:s.time-from,trace})
   }
   return result
 }""")
 Path(sys.argv[1]).write_text(json.dumps(data))
 for row in data['walk']:print(row['n'],row['weather'],row['late'],row['hp'],row['at'],flush=True)
