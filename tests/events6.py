"""Reload, interruption, delayed dispatch, live path refresh and shot ancestry."""
from listen6 import session,save,pcm
from pathlib import Path
import sys,json
out=Path(sys.argv[1]);out.mkdir(parents=True)
with session() as (_,js):
 data=js("""async()=>{
   const ac=listen6(7.6),trace=[],hint=[];
   const cue=Sound.cue;
   Sound.cue=function(name,...args){
     if(['reload','eject','insert','rack','empty','switch'].includes(name))trace.push([s.time,name,p.mode]);
     return cue(name,...args)
   };
   const pauses=Array.from({length:74},(_,i)=>ac.suspend(.1*(i+1)));
   const done=ac.startRendering();
   let m,door,u,v,weapon,before,flight;
   const moves=[],weights=[];
   for(let i=0;i<74;i++){
     await pauses[i];
     if(!i){
       resetGame('royale',{practice:true,weather:0,n:32,seed:73});
       m=s.match;door=m.world.doors[1];const b=door.b;
       u=m.players[1];v=m.players[2];keep4(m,[m.me,u,v]);
       for(const a of [m.me,u,v]){a.air=0;a.actor.hidden=false}
       place4(m.me,point9(b.x,b.z+1.65),PI);p.ground=true;
       place4(u,point9(b.x,b.z-1.8));place4(v,point9(b.x,b.z-2));
       weapon={mode:10,gun:derive(10,{})};Sound.fire(weapon,u.actor.pos,u)
     }
     s.time=ac.currentTime;
     if(i===1||i===3){m.world.action(door);moves.push({clock:ac.currentTime,open:!!door.b.off})}
     if(i===6){
       // Empty primary from an actual casualty. Claim and fire, then
       // change weapons with the projectile still in flight.
       place4(m.me,point9(-68,38),PI);place4(u,point9(-68,31));place4(v,point9(-68.7,30));
       const empty=makeItem('w7');empty.rounds=0;v.slots.main=empty;
       kill4(v);if(!m.take(u,m.sites.at(-1)))throw Error('remains');
       u.sense=0;u.fireAt=.92;sense9(m,u,()=>0)
     }
     if(i===10){
       think9(m,u,.05);
       flight=flights.at(-1);if(flight?.shot.mode!==14)throw Error('K9');
       before={attack:flight.shot.attack,mag:u.mag,kg:u.kg,raw:burden('kg',u.bag,u.slots)};
       m.gun(u,2,{muzzle:'suppress'})
     }
     if(i>=11&&i<17)rounds(.01);
     if(i===17){
       if(flight.shot.attack.weapon!==14||flight.shot.mode!==14)throw Error('snapshot');
       before.current=u.weapon;before.hp=p.hp;
       u.slots.main=makeItem('w2');u.slots.main.rounds=u.mag=0;
       u.bag=[makeItem(caliber(2),13)];u.stock=13;u.reload=s.time;
       u.fireAt=Infinity;u.focus=null;u.sense=Infinity;
       const snap=()=>[u.mag,u.stock,u.weapon,u.kg,burden('kg',u.bag,u.slots)];
       m.weigh(u);weights.push(snap());think9(m,u,.05);weights.push(snap());
       kill4(u);weights.push(snap())
     }
     if(i===19){m=attack4(0);pref.mute=false;p.ground=true;m.command(0);m.command(2);m.command(3)}
     if(i===22){input.use=true;step4(1)}
     if(i===23){input.use=false;step4(1)}
     if(i===27){input.use=true;step4(1)}
     if(i===34){step4(300);input.use=false;if(!m.armed)throw Error('arm')}
     if(i===35){m.deadline=s.time+5.01;step4(2)}
     if(i===36){m.deadline=s.time+.015;step4(2)}
     if(i===38)Sound.quiet();
     if(i===42){m=defense4(1,1,5.02,true);pref.mute=false;step4(3)}
     if(i===43){input.use=true;step4(1)}
     if(i===44){step4(499);input.use=false}
     if(i===49){Sound.quiet();Sound.say('route','zone',4)}
     if(i===50)Sound.say('close','zone',7);
     if(i===51)Sound.say('wait','exit',8);
     if(i===52)Sound.say('cancel','exit',9);
     if(i===54){Sound.set(0,0,0);Sound.say('hold','order',2)}
     if(i===55){Sound.set(.85,0,.85);Sound.quiet()}
     if(i===56){Sound.say('lost','device',10);Sound.say('route','zone',1)}
     Sound.update();
     hint.push([i,ac.currentTime,Sound.subtitle(),Sound.stats().radio,Sound.stats().queued]);
     await ac.resume()
   }
   window.audio6=await done;
   return {events:events6,hint,hz:48000,moves,before,weights,history:m.history,trace,stats:Sound.stats()}
 }""")
 a=pcm(js);save(out/'events',data,a)
 shots=[e for e in data['events'] if e['type']=='event' and e['kind']=='shot']
 updates=[e for e in data['events'] if e['type']=='refresh' and e['id']==shots[0]['id']]
 print('moves',data['moves'],[(v['clock'],v['kind']) for v in updates])
 print('K9',data['before'],data['weights'])
 print('radio',data['history'],[(t[0],t[2]) for i,t in enumerate(data['hint']) if t[2]!=data['hint'][i-1][2]])
 assert data['before']['kg']==data['before']['raw']
 assert all(w[3]==w[4] for w in data['weights'])
 assert data['weights'][0][3]==data['weights'][1][3] and data['weights'][1][:2]==[13,0] and data['weights'][2][3]==0
 for r in data['moves']:
  assert any(0<=q['clock']-r['clock']<.15 and (q['kind']==None)==r['open'] for q in updates)
 assert any(e['weapon']==14 and e['actor']==1 for e in shots)
 assert data['hint'][52][3]=='cancel' and not data['hint'][54][3] and data['hint'][54][2]
 assert data['hint'][-1][4]==0
with session() as (_,js):
 data=js("""()=>{
   resetGame('range',{practice:true,seed:41,id:2,cfg:{}});
   const cue=Sound.cue,trace=[],cases=[];
   Sound.cue=(key,...args)=>{trace.push(key);return cue(key,...args)};
   for(let id=0;id<15;id++)for(const part of [.199,.201,.619,.621,.869,.871]){
     Object.assign(s.lab,{id,cfg:{}});resetLab();advance8(66);trace.length=0;
     p.ammo[id]=0;reload();reload();tickMagazine((part-p.reload)*wield().load);
     melee();tickMagazine(1);
     cases.push([id,part,p.ammo[id],p.chamber[id],p.reload,trace.slice()])
   }
   return {cases}
 }""")
 save(out/'cancel',data)
 for i,k,mag,locked,progress,events in data['cases']:
  assert events.count('reload')==1 and progress==0 and events.count('melee')==1
  for name,t in zip(['eject','insert','rack'],[.2,.62,.87]):
   assert events.count(name)==(k>=t),(i,k,events)
 print('90 interrupt cases')
