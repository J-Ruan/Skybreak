"""Entire solo matches. Input is deliberately absent to exercise auto jump,
death, spectator continuation and the same fixed-step update as play."""
from rig8 import rig
from statistics import median,mean
import json
with rig((960,540)) as (t,js,snap):
 js("pref.mute=true")
 for n in [16,32]:
  times=[];stages=[];drops=[]
  for seed in range(30):
   stats=js("""([seed,n])=>{
     state='play';resetGame('royale',{seed,n});const m=s.match;
     if(m.n!==n||m.alive().length!==n||!m.me.air)throw Error('roster');
     let last=455,q={x:0,z:0},turn=-1,inventory=0;
     for(let i=0;i<760&&!m.ends;i++){
       advance8(100);
       if(m.alive().length+m.events.length!==n||new Set(m.events.map(e=>e[1])).size!==m.events.length)throw Error('population');
       if(m.stage!==turn){
         const next=m.next;
         if(range(q,next)+next.r>last+.0001||abs(next.x)+next.r>320||abs(next.z)+next.r>320)throw Error('nesting');
         if(!m.world.nav.path(point9(0,0),next).length||ceiling(point9(next.x,next.z),.3)!==Infinity)throw Error('centre');
         q=next;last=q.r;turn=m.stage
       }
       if(i===58&&m.players.some(u=>u.air))throw Error('auto canopy');
       if(i%10===0){
         const items=m.sites.flatMap(q=>q.items).concat(...m.alive().map(u=>[...u.bag,...Object.values(u.slots)])).filter(Boolean);
         if(new Set(items.map(o=>o.uid)).size!==items.length)throw Error('ownership');
         for(const u of m.alive())if(u.id&&(u.mag<0||u.stock<0||burden('kg',u.bag,u.slots)>40.0001))throw Error('inventory');
         inventory++
       }
     }
     if(!m.ends||m.alive().length>1||m.sites.filter(q=>q.kind==='遗物').length!==m.events.length||!m.me.rank)throw Error('final');
     if(m.drops.length!==+(s.time>=(n===16?87:114))+ +(s.time>=(n===16?195:272)))throw Error('drop');
     const result=[n,seed,round(s.time),m.stage+1,m.drops.length,m.report(),m.events,inventory,m.players.map(u=>u.rank)];home();return result
   }""",[seed,n])
   times.append(stats[2]);stages.append(stats[3]);drops.append(stats[4])
   print(json.dumps(stats,ensure_ascii=False),flush=True)
  print('PASS N',n,'median seconds',median(times),'avg',mean(times),'mean stages',mean(stages),'max',max(stages),'2 drops',drops.count(2),flush=True)
