"""Real verdicts, objective turnover, observation boundaries, squad commands and cleanup."""
from rig8 import rig,root
from pathlib import Path
import json,sys,hashlib
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
with rig((800,450)) as (page,js,_):
 js((Path(__file__).with_name('fixtures4.js')).read_text())
 def test(key,code):
  data[key]=js('()=>{'+code+'}')
  (out/'rules.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
  print('PASS',key,flush=True)
 test('deadlines',"""
 const rows=[];
 for(const armed of [false,true])for(const delta of [-.001,0,.001]){
   const need=armed?5:3;
   const result=verdict9(armed,1,1,need,need+.01,need+delta);
   const expected=delta<0?(armed?4:-1):(armed?3:0);
   check4(result===expected,'verdict');
   const m=armed?defense4(0,0,need-delta,true):attack4(1);
   m.deadline=s.time+need-delta;input.use=true;step4(1);
   check4(m.bomb.task?.u===m.me,'F');
   const start=m.bomb.task.start;step4(need*100-1);
   const real=m.history[0]?.[2]??(m.armed&&!armed?-1:null);
   check4(real===expected,'clock');
   rows.push({armed,delta,result,real,span:s.time-start,plant:m.plant,disarm:m.disarm})
 }
 const wipe=[verdict9(false,0,0,10,1),verdict9(false,1,0,10,1),verdict9(false,0,1,10,1),
   verdict9(true,0,0,10,1),verdict9(true,0,1,10,1),verdict9(true,0,1,10,10)];
 check4(JSON.stringify(wipe)==='[5,2,1,2,null,3]','wipe');
 return {rows,wipe}
 """)
 test('handoff',"""
 const rows=[];
 for(const site of [0,1])for(const n of [1,3]){
   const m=defense4(site,n),b=m.bomb;
   step4(85);const first=b.task?.u;
   check4(first&&first.id&&first.hold,'AI began');
   kill4(first);const killed=s.time;
   for(let i=0;i<450&&m.live&&!b.task;i++)step4(1);
   const next=b.task?.u,start=b.task?.start,end=b.task?.end;
   if(n===1)check4(!next&&!m.live&&m.history[0][2]===2,'no ghost');
   else{
     check4(next&&next!==first&&start>=killed-1e-7&&abs(end-start-5)<1e-7,'restart');
     step4(500);check4(m.history[0][2]===4&&!m.disarm,'credit')
   }
   rows.push({site,n,killed,start,end,history:m.history,log:log4})
 }
 return rows
 """)
 test('player',"""
 const rows=[];
 for(const site of [0,1]){
   const m=defense4(site,3,30,true),b=m.bomb;
   input.use=true;step4(65);check4(b.task?.u===m.me&&b.lead===m.me,'player starts');
   input.use=false;step4(1);check4(!b.task,'release');
   for(let i=0;i<240&&!b.task;i++)step4(1);
   check4(b.task?.u.id&&b.task.end-s.time>4.95,'replacement');
   input.use=true;step4(5);check4(b.task?.u===m.me,'take back');
   input.right=true;step4(75);input.right=false;check4(b.task?.u!==m.me,'move');
   input.use=false;step4(700);
   check4(!m.disarm&&m.history[0]?.[2]===4,'assisted');
   step4(510);check4(m.round===2&&m.phase==='buy'&&!m.order&&!m.bomb.task&&!m.bomb.lead&&
     m.players.every(u=>!u.pulse&&!u.focus&&!u.memory&&!u.assignment),'reset');
   rows.push({site,log:log4,round:m.round,score:m.score,history:m.history})
 }
 return rows
 """)
 test('lastWindow',"""
 const rows=[];
 for(const site of [0,1])for(const left of [11,5.16,5]){
   const m=defense4(site,1,left),u=m.players[1],v=m.players[5],b=m.bomb;
   v.dead=v.actor.hidden=false;v.actor.hp=v.hp=100;
   place4(v,b.pos.clone().add(point9(0,5)),PI);place4(u,b.pos);
   // Obtain an actual visual sample first, then check willingness in the same geometry.
   sense9(m,u,()=>.5);check4(u.focus===v,'sight');
   step4(1);const state=!!b.task;
   check4(state===(left===5.16),'discretion');
   step4(120);rows.push({site,left,state,log:log4})
 }
 return rows
 """)
 test('orders',"""
 const m=boot4(),rows=[];
 for(const id of [0,1,2,3]){
    key9('Digit'+(id+4));step4(20);
    rows.push([m.order.id,m.plan,m.players.slice(1,5).map(u=>[u.assignment,u.goal?.toArray()]),m.radio?.text]);
    check4(m.order.id===id&&m.players[1].assignment===(id<2?'escort':'order')+id,'order')
 }
 step4(1101);check4(!m.order,'timeout');
 const a=boot4();key9('KeyG');step4(1);check4(a.bomb.state==='drop','G');
 const lock=a.bomb.lock;input.use=true;step4(18);check4(a.bomb.owner!==a.me,'lock');input.use=false;
 for(let i=0;i<500&&!a.bomb.owner;i++)step4(1);
 check4(a.bomb.owner?.id,'pickup');
 const pick=a.bomb.owner.id;key9('Digit4');kill4(a.me);step4(2);
 check4(!a.order&&a.follow()?.side===0,'spectator');
 return {rows,lock:lock.id,pick,observe:a.observe,log:log4}
 """)
 test('routes',"""
 const cases=[];
 for(const site of [0,1]){
   const m=defense4(site,3),b=m.bomb;
   place4(m.players[1],b.pos.clone().add(point9(0,-19)));
   place4(m.players[2],b.pos.clone().add(point9(0,-7)));
   step4(10);const old=b.lead;
   check4(old&&old!==m.players[1],'route rank');
   // Close a temporary training barricade around the current responder's route.
   const q=old.pos.clone(),walls4=[];
   for(const k of [-1,1]){
     walls4.push(m.world.solid(q.x+2*k,q.z,.65,5,3),m.world.solid(q.x,q.z+2*k,5,.65,3))
   }
   const doors=walls4.map(b=>({b}));m.world.doors.push(...doors);
   m.world.nav=routes9(m.world);navVersion++;step4(10);
   const next=b.lead;check4(next&&next!==old,'blocked');
   for(const a of walls4)a.off=true;navVersion++;step4(900);
   check4(m.history[0]?.[2]===4,'recovery');
   cases.push({site,old:old.id,next:next.id,log:log4})
 }
 return cases
 """)
 test('occlusion',"""
 const m=boot4(),w=m.world,d=w.doors[0],o=d.b;
 const v=m.players[5],u=m.players[1],mate=m.players[2];
 keep4(m,[m.me,u,v,mate]);
 const eyes=(side,offset)=>point9(o.x+offset,o.z+side*2.5,1.22);
 const sample=()=>[navVersion,lineOfFire(eyes(-1,0),eyes(1,0)),w.nav.path(eyes(-1,0),eyes(1,0)).map(q=>q.toArray())];
 place4(m.me,point9(o.x,o.z-2.5));place4(v,point9(o.x,o.z+2.5),PI);
 const closed=sample();w.action(d);const open=sample();
 check4(!closed[1]&&open[1],'door');
 v.sense=0;sense9(m,v,()=>.5);check4(v.focus===m.me,'see');
 const first=v.fireAt;w.action(d);sense9(m,v,()=>.5);check4(!v.focus,'lost');
 const memory=v.memory.clone(),lostAt=s.time;
 for(let i=0;i<28;i++){
    s.time+=.1;place4(m.me,point9(o.x+(i%3)*.15,o.z-2.5));sense9(m,v,()=>.5);
    check4(!v.focus&&(!v.memory||v.memory.equals(memory)),'leak')
 }
 check4(!v.memory,'expiry');const expired=s.time;
 s.time+=.01;m.noise(p.pos,32);s.time+=.2;sense9(m,v,()=>.5);
 check4(v.source==='shot'&&!v.focus&&!v.memory.equals(p.pos),'imprecise');
 const sound=v.memory.toArray();w.action(d);s.time+=.25;sense9(m,v,()=>.5);
 check4(v.focus===m.me&&v.fireAt>=s.time+.21,'reacquire');
 const again=v.fireAt-s.time;
 place4(u,point9(o.x,o.z-2.5));u.sense=0;sense9(m,u,()=>.5);
 check4(u.focus===v&&mate.source==='squad'&&!mate.focus,'report');
 const a=portDamage.list.find(x=>x.type===1),rev=navVersion;
 portDamage.hit(a,10000);portDamage.tick();check4(a.box.off&&navVersion>rev,'shatter');
 return {closed,open,first,lostAt,expired,sound,again,rev,after:navVersion,log:log4}
 """)
 test('hiddenPair',"""
 function sample(sign,side,noise){
   const m=boot4(),u=m.players[side?5:1],v=side?m.me:m.players[5];
   const d=m.world.doors[0].b;
   keep4(m,[u,v]);place4(u,point9(d.x,d.z+3),PI);
   const rows=[];
   for(let i=0;i<18;i++){
     place4(v,point9(d.x+sign*i*.045,d.z-3));
     if(noise&&i===2)sound9(m,v,v.pos,25,'shot');
     s.time+=.05;think9(m,u,.05);
     rows.push([u.actor.facing,u.pos.toArray(),u.source,u.memory?.toArray(),u.focus?.id,u.mag])
   }
   return rows
 }
 const pairs=[];
 for(const side of [0,1]){
   const a=sample(1,side,false),b=sample(-1,side,false),n=sample(1,side,true);
   check4(JSON.stringify(a)===JSON.stringify(b)&&!a.some(r=>r[4]!=null),'silent pair');
   check4(n.some(r=>r[2]==='shot')&&!n.some(r=>r[4]!=null),'noise search');
   pairs.push({side,a,b,n})
 }
 return pairs
 """)
