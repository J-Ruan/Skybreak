"""Controlled fixtures for visibility, navigation and interaction boundaries.
All scene images are captures from the running release renderer."""
from rig9 import *
with rig((1366,768)) as (t,js,snap):
 js("""()=>{
  pref.mute=true;front.hidden=true;overlay.hidden=false;state='play';
  window.check9=(x,n)=>{if(!x)throw Error(n)};
  window.start9=(mode,seed=41)=>{front.hidden=true;overlay.hidden=false;state='play';resetGame(mode,{seed,practice:true,n:16,weather:0});window.m9=s.match};
  window.pose9=(x,z,y,yaw=0,pitch=-.05)=>{
   p.pos.set(x,y,z);p.eye.set(x,y+1.72,z);p.yaw=yaw;p.pitch=pitch;p.vel.set(0,0,0);p.ground=true;
   m9.me.actor.pos.copy(p.eye);m9.me.actor.pos.y-=.5
  };
  start9('defuse')
 }""")
 print('spawn paths',js("""()=>{
  const m=m9,w=m.world,g=w.nav;
  const checks=[];
  for(const base of w.starts)for(const start of base)for(const end of w.pads){
    const path=g.path(start,end);check9(path.length&&range(path.at(-1),end)<1,'no route');
    let prev=start,d=0;
    for(const v of path){d+=range(v,prev);prev=v}
    checks.push([start.x,start.z,end.x,round(d)])
  }
  check9(!lineOfFire(new V(0,1.6,46),new V(0,1.6,-46)),'spawn peek');
  const door=w.doors[0],a=new V(27,1,7),b=new V(27,1,2);
  check9(!lineOfFire(a,b),'closed');w.action(door);check9(lineOfFire(a,b),'open');
  const f=portDamage.list.find(o=>o.type===2);portDamage.hit(f,1000);
  check9(f.box.off&&g.path(w.pads[0],w.pads[1]).length,'destroy');
  const o=point9(90,67);pushOut(o,.4,0);check9(o.x<=64.6&&o.z<=52.1,'edge');
  check9(indoors(new V(32,1,-6))&&!indoors(new V(-32,1,-6)),'inside');
  return checks
 }"""),flush=True)
 js("pose9(0,12,90,0,-1.49)")
 shot(t,'gate-high')
 js("pose9(-23,21,0,-.26,.055)")
 shot(t,'gate-a')
 js("pose9(35,2,0,-.14,.08)")
 shot(t,'gate-b')
 js("pose9(9,24,0,-.34,.04)")
 shot(t,'ticket')
 print('stairs',js("""()=>{
  pose9(18,-1.5,0);input.forward=true;
  let high=0;for(let i=0;i<300;i++){walk(.01);high=max(high,p.pos.y)}
  resetInput();check9(high>3.9,'stairs '+p.pos.toArray());return [high,p.pos.toArray()]
 }"""),flush=True)
 # One round fixture. All clocks are advanced through rules(), in seconds.
 print('interactions',js("""()=>{
   const m=m9,b=m.bomb;
   m.attack=0;b.owner=m.me;pose9(-32,-6,0);m.skip();m.rules(.01);
   const run=dt=>{s.time+=dt;m.rules(dt)};window.run9=run;
   input.use=true;run(.1);run(1);check9(b.state==='plant','deploy');
   input.use=false;run(.1);check9(!b.task,'cancel');
   input.use=true;run(.1);p.pos.x+=.8;run(.1);check9(!b.task||b.task.start>=s.time-.101,'moved');
   input.use=false;run(.1);m.drop(m.me);check9(b.state==='drop','drop');b.pos.x=700;
   run(.1);check9(abs(b.pos.x)<65,'recovered');run(1);input.use=true;run(.1);run(1.42);
   check9(b.task?.u===m.me,'pickup');return b.state
 }"""))
 shot(t,'plant')
 print('armed',js("""()=>{
  const m=m9;run9(1.7);check9(m.armed&&m.plant===1,'armed');
  for(const u of m.players.filter(q=>!q.side))m.hit(u,null,400,'头部',null,'环境');
  run9(.1);check9(m.phase==='signal','attacker wipe');
  run9(36);check9(m.phase==='brief'&&m.score[0]===1,'detonate');
  run9(5.1);check9(m.bodies.length===10&&!m.armed&&m.me.life===2&&!portDamage.list.some(q=>q.state),'cleanup');
  m.attack=1;const u=m.bomb.owner=m.players[5];u.pos.copy(m.world.pads[1]);m.skip();run9(.01);
  pose9(33,-5,0,-.72,-.66);run9(.1);run9(3);check9(m.armed,'bot deploy');
  input.use=true;run9(.1);run9(2.32);check9(m.bomb.task?.u===m.me,'defuse');
  return m.bomb.state
 }"""))
 shot(t,'disarm')
 print('cleared',js("""()=>{
   const m=m9;run9(3);check9(m.disarm===1,'disarm');run9(.02);check9(m.disarm===1&&m.score[0]===2,'duplicate');
   for(let i=2;i<10;i++){
    run9(5.2);m.skip();run9(.1);
    const lose=i%2===0&&i>=4?1:0;
    for(const u of m.players.filter(u=>u.side===lose))m.hit(u,null,800,'头部',null,'环境');
    run9(.01)
   }
   run9(6);check9(m.result==='平局'&&m.history.length===10,'overtime');return [m.score,m.history,m.result]
 }"""),flush=True)
 js("home();start9('royale');render(.016)")
 print('island routes',js("""()=>{
   const m=m9,w=m.world,nav=w.nav;
   const anchor=point9(0,0);
   const travel=q=>{const path=nav.path(anchor,q);check9(path.length,'poi '+q.toArray());return path.length};
   const result=w.poi.map(([name,x,z])=>[name,travel(point9(x,z))]);
   for(const v of fleet.cars)check9(fleet.check(v,v.x,v.z,v.yaw,0).y===0,'parking '+v.id);
   let q=m.circle;
   for(let i=0;i<7;i++){
     const prev=q;q=m.zone(prev,i);check9(range(prev,q)+q.r<=prev.r,'zone');
     travel(point9(q.x,q.z))
   }
   const a=point9(122,110),b=point9(225,110),v=fleet.cars[0];
   v.x=171;v.z=110;fleet.publish(v);check9(nav.path(a,b).length>1,'reroute '+JSON.stringify([nav.path(a,b),nav.nearest(a),nav.nearest(b),nav.nearest(v),v.boxes[0].h,navVersion]));
   const o=point9(330,-324);pushOut(o,.4,0);check9(o.x<=319.6&&o.z>=-319.6,'coast');
   return [result,q]
 }"""),flush=True)
 js("pose9(-15,18,360,0,-1.55)")
 shot(t,'mist-high')
 js("m9.jump(m9.me);advance8(1500);pose9(96,-104,0,-.56,.085)")
 shot(t,'town')
 js("pose9(132,108,0,PI/2,.11)")
 shot(t,'bridges')
 js("pose9(234,89,0,.61,.15)")
 shot(t,'tower')
 print('loot',js("""()=>{
   const m=m9,q=m.sites.find(q=>!indoors(q.pos)&&q.items.length);
   pose9(q.pos.x,q.pos.z+1.8,0,0,-.56);m.rules(.01);
   check9(m.near===q,'near');
   const id=q.items[0].uid;
   check9(m.take(m.me,q)&&G.slots.main.uid===id&&!q.items.some(o=>o.uid===id),'ownership');
   check9(!m.take(m.me,q),'double');return [G.kg,def(G.slots.main).name]
 }"""))
 shot(t,'collect')
 js("pose9(-39,111,0,PI,.15);m9.stage=5;m9.phase='closing';m9.deadline=s.time+12;Object.assign(m9.circle,{x:-38,z:108,r:14});m9.next={x:-38,z:108,r:6};climate.reset(7,2)")
 shot(t,'storm')
 print('PASS')
