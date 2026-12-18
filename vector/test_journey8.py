"""Formal chapter 1 with no player repositioning. Chapter 5 is a routing fixture."""
from rig8 import *
walk=(root/'test_raid_walk.js').read_text().replace("let q=goal===","let q=goal==='story'?missions.objective():goal===")
with rig() as (t,js,snap):
 print(js("""async()=>{
   window.pass8=(ok,label)=>{if(!ok)throw Error(label)};
   await manifest.update(manifest.data.rev,d=>{d.book.track=1;return d});
   await manifest.acquire();pref.primary=3;pref.difficulty=0;
   const run=manifest.begin([]);resetGame('raid',{...run,seed:0});proceed();
   return ['formal',s.run.chapter,p.pos.toArray(),manifest.data.coins]
 }"""),flush=True)
 print(js(walk,dict(goal='story',stop=True))['at'])
 t.keyboard.down('f');js('advance8(130)');t.keyboard.up('f')
 assert js("G.bag.some(o=>o?.evidence==='black')")
 print(js("""()=>{
   for(let j=0;j<250&&!fleet.closest();j++){
     const target=new V(-4.5,0,10.71);
     p.yaw=atan2(target.x-p.pos.x,p.pos.z-target.z);p.pitch=-.09;input.forward=true;tick(.01)
   }
   input.forward=false;return ['approach',p.pos.toArray(),fleet.closest()?.id]
 }"""),flush=True)
 t.keyboard.down('o');js("advance8(49)");t.keyboard.up('o')
 assert js('s.driver?.id==="V0"')
 t.keyboard.press('t');t.keyboard.down('w')
 js('advance8(160)')
 snap('storyRide')
 t.keyboard.up('w');t.keyboard.down('Space');js('advance8(150)');t.keyboard.up('Space')
 print(js('[s.driver.speed,s.driver.x,s.driver.z,s.run.port]'),flush=True)
 t.keyboard.press('o')
 assert js("!s.driver&&s.run.port.metres>5")
 d=js(walk,dict(goal='normal',heal=True,distance=22,limit=210))
 print('depart',d,flush=True)
 assert d['result']=='撤离成功' and js("s.raid.progress>=7.9999&&manifest.data.book.story===1")
 snap('earn8',False)
 print(js("""()=>{
   const r=manifest.data.book.reports[0];pass8(r.port.boards===1&&r.port.metres>5&&r.route.some(a=>a[3]===3)&&r.route.some(a=>a[3]===4),'report');
   pass8(r.storyDone&&r.chapter===1&&r.port.weather.length>=2,'chapter');
   const old=manifest.backup();manifest.settle(r.id,[],'阵亡');pass8(old===manifest.backup(),'replay');
   for(const change of [q=>q.metres=-1,q=>q.weather[0][0]=32,q=>q.weather.push(...Array(15).fill([1,3])),q=>q.sources[0]++,
        q=>q.kills[1]++]) {
     const copy=structuredClone(manifest.data);change(copy.book.reports[0].port);
     let error=false;try{manifest.preview(archive.pack(copy))}catch{error=true}pass8(error,'malformed port report')
   }
   home();return ['PASS hybrid trip, 8s hold, one receipt and validation',r.port]
 }"""),flush=True)
 print(js("""()=>{
   manifest.data.book.track=5;
   resetGame('raid',{load:[],seed:0,id:uniqueId()});proceed();clearObjects();
   const m=s.mission,v=fleet.cars[0];
   p.pos.copy(m.cart.pos);p.pos.y=0;p.eye.copy(p.pos);p.eye.y=1.72;
   input.use=true;for(let i=0;i<125;i++)missions.interact(.01);input.use=false;
   pass8(m.active,'escort');
   const q=m.nodes.find(a=>range(m.cart.pos,a.pos)>2.5);
   window.cart8=m;window.car8=v;
   Object.assign(v,{x:q.pos.x,z:q.pos.z,yaw:0});fleet.publish(v);
   for(let i=0;i<220&&!m.wait;i++)missions.tick(.01);
   pass8(m.wait&&m.stuck,'hold');
   p.pos.set(-39,0,15);p.eye.set(-39,1.72,15);p.yaw=.45;p.pitch=-.27;
   return ['PASS obstruction',m.cart.pos.toArray(),[v.x,v.z],m.stuck]
 }"""),flush=True)
 snap('escort')
 print(js("""()=>{
   const v=car8,m=cart8;
   // Remove the traffic fixture; follow the cart as in the phase 7 test.
   v.x=-6;v.z=10.71;v.yaw=-PI/2;fleet.publish(v);
   const steps=[];
   for(let n=0;n<4200&&!m.passed;n++){
     p.pos.copy(m.cart.pos);p.pos.y=0;p.eye.copy(p.pos);p.eye.y+=1.72;
     missions.tick(.01);if(m.stop>steps.length){steps.push(m.stop);clearObjects()}
   }
   pass8(m.passed&&m.stop===3,'escort completion');
   return ['PASS escorted after obstruction, checkpoints and delivery',steps]
 }"""))
