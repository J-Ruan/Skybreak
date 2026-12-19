"""Additional practice fixtures, real keyboard/touch and trace of legal controls."""
from rig8 import root,rig
import hashlib,json,sys
from pathlib import Path
sys.path.insert(0,str(root.parent/'docs/handoff/beta-5'))
from boundary import SETUP
from sidearm import CASE
out=Path(sys.argv[1]);out.mkdir(parents=True)
log={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
def save(key,rows):
 log[key]=rows
 (out/'proof.json').write_text(json.dumps(log,ensure_ascii=False))
 print(key,len(rows),flush=True)
with rig((844,390),touch=True) as (t,js,_):
 js(Path('tests/fixtures4.js').read_text());js(SETUP)
 t.evaluate('document.body.classList.add("touch")')
 cdp=t.context.new_cdp_session(t)
 def press(down,touch):
  if touch:
   b=t.locator('#commands9 button[data-key=KeyF]').bounding_box()
   cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if down else 'touchEnd',touchPoints=[{'x':b['x']+b['width']/2,'y':b['y']+b['height']/2}] if down else []))
  else:(t.keyboard.down if down else t.keyboard.up)('f')
 relay=[]
 for site in [0,1]:
  for ms in [4999,5000,5001,8000]:
   for touch in [False,True]:
    js('([site,ms])=>{relay5(site,4+ms/1000);if(ms===8000)step4(99);render(.01)}',[site,ms])
    press(True,touch)
    row=js("""()=>{
     const m=s.match,b=m.bomb,old=b.task.end;
     step4(1);const who=b.task?.u.id,txt=m.radio?.text,remaining=b.task?.end-s.time,held=input.use;
     for(let i=0;i<510&&m.live;i++)step4(1);
     return {old,who,remaining,held,txt,why:m.history[0][2],cash:m.me.cash,n:m.history.length,credit:m.disarm,events:log4.filter(x=>['protected','start','cancel'].includes(x[1]))}
    }""")
    press(False,touch)
    relay.append([site,ms,touch,row])
    assert row['why']==4 and row['credit']==int(ms==5001) and row['n']==1,relay[-1]
    if ms<5001:assert row['who']==1 and '接管时间不足' in row['txt']
 save('relay',relay)
 save('sounds',js("""()=>{
  const rows=[];
  for(const lod of [0,1,2])for(const order of [0,1]){
    const m=boot4(),u=m.players[5],d=m.world.doors[0].b;
    keep4(m,[u,m.me]);place4(m.me,point9(d.x,d.z-2.5));place4(u,point9(d.x,d.z+2.5),PI);
    u.lod=lod;
    if(order)m.noise(p.pos,32);
    sense9(m,u,()=>.9);if(!order)m.noise(p.pos,32);
    const at=m.me.pulse.pos.clone();m.noise(p.pos,32);m.noise(p.pos,32);
    place4(m.me,point9(-50,45));s.time=u.sense+.01;sense9(m,u,()=>.9);
    check4(!u.focus&&u.memory?.equals(at),'heard');
    s.time+=.65;sense9(m,u,()=>.9);
    const calls=log4.filter(r=>r[1]==='heard');
    check4(calls.length===3&&new Set(calls.map(r=>r[8])).size===3,'duplicate');
    u.memory=null;u.expire=0;s.climate.rain=1;
    const pulse=(side,r)=>sound9(m,side,at,r,'step');
    pulse(m.me,range(at,u.pos)*1.25);pulse(u,90);pulse(m.me,1);
    s.time+=.2;u.sense=0;sense9(m,u,()=>.5);check4(!u.memory,'range or ally');
    pulse(m.me,32);s.time+=.71;sense9(m,u,()=>.5);check4(!u.memory,'stale');
    for(let i=0;i<160;i++)pulse(m.me,32);
    check4(m.sounds.length===128,'bounded');
    m.life(u,u.pos.clone(),0);sense9(m,u,()=>.5);check4(!u.memory,'prior life');
    rows.push({lod,order,calls,count:m.sounds.length,life:u.life});
  }
  return rows
 }"""))
 save('pressure',js("""()=>{
   const rows=[];
   for(const site of [0,1])for(const n of [1,2])for(const covered of [false,true])for(const left of [5.19,17]){
    const m=boot4(43),b=signal4(m,site,left),guards=m.players.slice(1,n+2),attack=m.players.slice(5,5+n);
    keep4(m,[...guards,...attack]);
    const near=(x,z)=>m.world.nav.nearest(b.pos.clone().add(point9(x,z)),0,3);
    guards.forEach((u,i)=>place4(u,i?near(i===1?3:-3,-2):b.pos,0));
    const lanes=[];
    for(const [i,u] of attack.entries()){
      let q;
      for(let z=5;z<22&&!q;z++)for(const x of [2,-3,6,-7,9,-10,12]){
        const candidate=near(x,z);
        if(!candidate||lanes.some(v=>range(v,candidate)<1.8))continue;
        place4(u,candidate,PI);
        if(sight9(m,guards[0],u)!==covered){q=candidate;break}
      }
      check4(q,'no lane');lanes.push(q)
    }
    for(const u of [...guards,...attack])sense9(m,u,()=>.5);
    const timeline=[];
    for(let i=0;i<1850&&m.live;i++){
     step4(1);
     const alive=a=>a.filter(u=>!u.dead);
     if(i%10===0||log4.at(-1)?.[1]==='start')timeline.push([i+1,b.task?.u.id,alive(attack).length,alive(guards).length,
       alive([...guards,...attack]).map(u=>[u.id,u.mag,u.hp,u.focus?.id,u.hold,u.pos.toArray(),alive(u.side?guards:attack).filter(v=>sight9(m,u,v)).map(v=>v.id)])])
    }
    rows.push({site,n,covered,left,timeline,why:m.history[0][2],log:log4.filter(x=>['start','cancel','death','handoff','acquire','device sound'].includes(x[1]))})
   }
   return rows
 }"""))
 js('void (window.sideTest='+CASE.replace('const start=u.slots','if(id!==14&&caliber(id)==="light"){u.bag.fill(null);u.stock=0} const start=u.slots').replace('mode:shots','speed:shots[0]?.vel.length(),noise:u.pulse?.r,delay:u.fireAt-s.time,source:shots[0]?.shot.attack.weapon,mode:shots')+')')
 rows=[js('sideTest',i) for i in range(15)]
 save('sidearms',rows)
 assert all(x['weapon']==x['mode']==x['gunId']==x['source']==14 and x['debit']==x['flights']==1 and abs(x['speed']-rows[-1]['speed'])<.01 and x['noise']==rows[-1]['noise'] for x in rows)
 save('bag',js("""()=>{
   prep5(false);const m=s.match,u=m.me,q=case5,rows=[];
   for(const [a,b,n] of [[177,180,3],[174,172,14],[174,172,15],[177,180,24]]){
    G.bag[0]=makeItem('light',a);G.bag[1]=makeItem('light',b);q.items=[makeItem('light',n)];refreshGear();
    const snapshot=()=>JSON.stringify([G.bag,q.items,G.kg]);
    const before=snapshot(),yes=m.take(u,q);
    check4(yes===(a+b+n<=360)&&stock5().total===a+b+n&&(yes||before===snapshot()),'capacity');
    rows.push({a,b,n,yes,after:stock5()})
   }
   G.bag.fill(null);G.bag[0]=makeItem('light',177);q.items=[makeItem('light',24),makeItem('aid')];
   for(let i=1;i<18;i++)G.bag[i]=makeItem('dot');
   G.bag[1]=makeItem('aid');refreshGear();check4(m.take(u,q)&&q.items.length===1&&stock5().total===201,'mixed');rows.push(stock5());
   for(const n of [155,156,157,142]){
     G.bag.fill(null);for(let i=0;i<7;i++)G.bag[i]=makeItem('metal',4);
     G.bag[7]=makeItem('case',2);G.bag[8]=makeItem('light',n);if(n===142)G.bag[9]=makeItem('rifle',10);refreshGear();
     const before=G.kg;q.items=[makeItem('light')];
     const result=m.take(u,q);check4(result===(before+.012<=40.00001),'weight');
     rows.push({before,result,kg:G.kg})
   }
   return rows
 }"""))
 save('transfer',js("""()=>{
   prep5(true);const m=s.match,q=case5,u=m.players[1],v=m.me;
   keep4(m,[u,v]);u.air=0;u.actor.hidden=false;
   place4(u,q.pos.clone().add(point9(.4,.5)));place4(v,q.pos.clone().add(point9(.4,3)));
   G.bag.fill(null);const item=G.bag[0]=makeItem('aid');item.owner='test';
   refreshGear();m.discard(0);const bag=m.sites.at(-1);
   check4(!G.bag[0]&&bag.items[0]===item&&m.take(v,bag)&&G.bag.includes(item),'drop return');
   const main=makeItem('w7',1,{sight:'dot'}),armor=makeItem('v3');armor.hp=12;main.rounds=1;
   q.items=[main,armor];check4(m.take(u,q),'use primary');
   const shoot=()=>{u.sense=0;sense9(m,u,()=>.5);u.fireAt=s.time;think9(m,u,.01)};
   shoot();const old=flights.at(-1).shot;
   check4(u.mag===0&&old.mode===7,'last round');
   shoot();check4(u.weapon===14&&main.rounds===0&&old.mode===old.gun.id&&flights.at(-1).shot.gun.id===14,'fallback');
   u.mag=u.slots.side.rounds=0;u.stock=0;u.bag.fill(null);
   const count=flights.length;shoot();check4(flights.length===count,'empty sidearm');
   q.items=[makeItem('shell',3)];check4(m.take(u,q),'take reserve');
   think9(m,u,.01);check4(u.reload>s.time,'reload');
   s.time=u.reload;u.fireAt=s.time+2;think9(m,u,.01);check4(main.rounds===3&&!u.stock,'reload transfer');
   kill4(u);const remains=m.sites.at(-1);place4(v,u.pos.clone().add(point9(.2,.1)));
   check4(remains.kind==='遗物'&&m.take(v,remains)&&G.slots.main===main&&G.slots.body===armor&&armor.hp===12,'transfer');
   return [item,main,armor,{original:old.mode,secondary:flights.at(-1).shot.mode,remaining:remains.items.map(o=>o.uid),count}]
 }"""))
 js('prep5(true);render(.016)');press(True,True);js('step4(6)');press(False,True)
 assert js('stock5().total===201&&stock5().crate===0')
 save('touch',[js('stock5()')])
