"""Adversarial checks on disposable profiles. Report source and outcomes, including negative paths."""
from pathlib import Path
import sys,hashlib,json
from rig8 import rig,root
out=Path(sys.argv[1]);out.mkdir(parents=True)
with rig((844,390),touch=True) as (t,js,_):
 for k in ['fixtures4','pilot5']:js(Path('tests/'+k+'.js').read_text())
 d={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
 def run(name,code):
  d[name]=js('async()=>{'+code+'}')
  print(name,str(d[name])[:148],flush=True)
  (out/'bounds.json').write_text(json.dumps(d,ensure_ascii=False))
 run('blind',"""
  const original=distribute5;
  function trial(hide){
   distribute5=(m,place)=>{original(m,place);if(hide){m.sites.reverse();for(const q of m.sites)q.items=[]}};
   const m=fresh5('royale',{seed:79,n:32}),r=m.world.rooms[1],u=m.players[1];
   keep4(m,[m.me,u]);u.air=0;place4(u,point9(r.x-20,r.z+16));
   const trace=[],check=m.sites.find(q=>q.zone===1&&q.slot===0);
   const plan=m.players.slice(1).map(v=>v.land.toArray());
   for(let i=0;i<94;i++){step4(5);trace.push([u.pos.toArray(),u.seek?.id,u.intent,u.path.map(v=>v.toArray()),u.weapon]);if(u.visits.size)break}
   const before=u.weapon;
   const seen=[...u.visits.keys()].map(q=>q.id);
   m.goal(u,()=>.5);const next=u.seek?.id;
   return {plan,trace,before,seen,next,secret:check.items.length}
  }
  const a=trial(false),b=trial(true);distribute5=original;
  const idx=a.trace.findIndex((v,i)=>JSON.stringify(v)!==JSON.stringify(b.trace[i]));
  if(JSON.stringify(a.plan)!==JSON.stringify(b.plan)||idx!==a.trace.length-1||!a.seen.length||a.before===b.before)throw Error('blind '+[idx,a.trace.length,a.before,b.before]);
  return {a,b,idx}
 """)
 run('mutual',"""
   const rows=[];
   for(const seed of [73,79,916]){
    const m=fresh5('royale',{seed,n:16}),u=m.me,r=m.world.rooms[1],q=m.sites.find(q=>q.room===1&&q.level===2);
    keep4(m,[u,m.players[1]]);u.air=0;
    place4(u,point9(q.pos.x,q.pos.z));
    const cross=m.take(u,q);
    place4(u,point9(r.x,r.z+7));const other=m.sites[0];other.pos=point9(r.x,r.z+5);
    const wall=m.take(u,other);
    const gun=makeItem('w2');G.slots.main=gun;G.active='main';refreshGear();
    place4(u,point9(-68,12),PI);
    for(const [i,z] of [[0,10],[1,12.7]]){
      const v=m.sites[i];v.pos=point9(-68,z);v.items=[makeItem('w3'),makeItem('aid')]
    }
    m.step(.01);const ahead=m.near?.id;key9('KeyG');const behind=m.near?.id;
    key9('KeyG');key9('KeyB');action9('keep9');
    const kept=G.slots.main===gun&&G.bag.some(o=>o?.key==='aid');
    m.check=0;m.step(.01);const focus=m.near;
    const one=m.take(u,focus,'swap'),two=m.take(u,focus);
    const from=G.slots.main.uid;
    const refusal=[];
    for(const k of ['med','driver','dead','board']){
      const a=k==='med'?G:k==='dead'?u:s;const old=a[k];a[k]=true;
      refusal.push(m.take(u,m.sites[1],'swap'));a[k]=old
    }
    if(cross||wall||!kept||!one||two||from!==G.slots.main.uid||refusal.some(Boolean)||ahead!==m.sites[0].id||behind!==m.sites[1].id)
      throw Error(JSON.stringify({cross,wall,kept,one,two,ahead,behind,refusal}));
    rows.push({seed,cross,wall,kept,one,two,ahead,behind,refusal})
   }return rows
 """)
 run('car',"""
   const rows=[];
   for(const weather of [0,2]){
    const m=fresh5('royale',{seed:41,n:16,weather}),u=m.me,v=fleet.cars[0];
    keep4(m,[u,m.players[1]]);u.air=0;Object.assign(v,{x:222,z:110,yaw:-PI/2});fleet.publish(v);
    place4(u,fleet.transform(v,-1.62));p.ground=true;
    input.board=true;step4(55);if(!s.driver)throw Error('board');input.forward=true;step4(300);
    const mid=[v.x,v.speed];fleet.leave();const locked=!!s.driver;
    fleet.hurtCar(v,45,v.center,false,'player');step4(450);resetInput();input.hand=true;
    for(let i=0;i<700&&abs(v.speed)>.6;i++)step4(1);
    fleet.leave();
    const end=v.x;
    if(!s.driver)for(let i=0;i<240;i++){walk5(point9(p.pos.x-3,p.pos.z));step4(1)}
    rows.push({weather,mid,locked,hp:v.hp,end,foot:p.pos,driver:!!s.driver,rain:s.climate.rain})
   }return rows
 """)
 run('evidence',"""
   fresh5('raid',{seed:3,contract:1,id:uniqueId(),load:[]});
   const r=s.raid,[a,b]=r.pads; r.navigate='goal';
   const get=()=>{raidGuide();return town.target?.name};
   const start=get(),q=r.goal;q.open=true;
   const v=groundAI.graph(.48).nearest(q.pos,q.floor,4,true);p.pos.copy(v);p.eye.copy(v);p.eye.y+=1.72;
   const item=q.items.find(o=>o.task);
   for(let j=0;j<18;j++)G.bag[j]=makeItem('dot');
   refreshGear();
   const take=()=>transact('n'+item.uid,'take',true);
   const full=take().error;G.bag[15]=null;const success=take().error||true;
   const owned=hasTask(),exit=get(),drop=transact('b15','drop',true).error||true;
   const found=get(),left=hasTask();
   r.navigate='off';get();const muted=!town.guide&&!town.route.length;
   p.pos.copy(b.pos);p.eye.copy(p.pos);p.eye.y+=1.72;input.use=true;reception(.01);
   const reject=[s.msg,r.progress,padReason(b),!!r.holding];
   if(!full||!owned||left||!muted||r.holding||exit===found)throw Error(JSON.stringify({full,owned,success,drop,exit,found,muted,reject}));
   return {start,full,owned,success,exit,drop,found,left,muted,reject}
 """)
 run('ledger',"""
  const records=[],summary=()=>{const x=manifest.data;return [x.rev,x.coins,x.stock.length,x.inbox.length,x.returns.length,!!x.flight,x.book.serial]};
  for(const why of ['撤离成功','阵亡','放弃','中断放弃']){
   const db=structuredClone(manifest.data);
   db.stock=Array.from({length:db.capacity},()=>mint('aid',1));
   const item=db.stock[0]=mint('v3',1);db.kit=db.insured=[item.pid];db.coins=10000;
   await manifest.restore(db,manifest.data.rev);
   if(!await manifest.acquire())throw Error('lock');
   const before=summary(),run=manifest.begin([item.pid]);if(!run)throw Error('begin');
   fresh5('raid',{...run,seed:3,practice:false,contract:1});
   const at=summary();
   if(why==='中断放弃'){manifest.free();await manifest.acquire();manifest.recover()}
   else{
    stow(makeItem('chip'));stow(makeItem('metal'));if(why==='撤离成功')s.raid.holding=s.raid.pads[0];
    settleRaid(why)
   }
   const after=summary(),last=manifest.data.last;
   if(!last)throw Error('no receipt');
   manifest.settle(run.id,[],why);
   if(JSON.stringify(after)!==JSON.stringify(summary()))throw Error('duplicate');
   records.push({why,before,at,after,repeat:summary(),reason:last.reason,fee:last.fee,total:last.total,claim:last.claims.length,loan:last.loan});
   manifest.free()
  }return records
 """)
 # Separate page in the same anonymous context observes the cross-tab lock.
 js("async()=>{await manifest.acquire()}")
 tab=t.context.new_page();tab.route('https://storm.test/',lambda r:r.fulfill(content_type='text/html;charset=utf-8',body=(root/'Skybreak.html').read_bytes()))
 tab.goto('https://storm.test/');tab.keyboard.press('Enter');tab.wait_for_selector('#introGate',state='detached')
 locked=tab.evaluate('async()=>{await manifest.refresh();return await manifest.acquire()}')
 js('manifest.free()')
 free=tab.evaluate('async()=>await manifest.acquire()')
 d['twoPages']=[locked,free];tab.close()
 (out/'bounds.json').write_text(json.dumps(d,ensure_ascii=False));assert not locked and free
