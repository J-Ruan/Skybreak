"""Cross-mode controls. Never use a real profile. JSON marks synthetic interventions."""
from rig8 import rig,root
from pathlib import Path
import json,sys,hashlib
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
data={'html':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
with rig((640,360)) as (page,js,_):
 js((Path(__file__).with_name('fixtures4.js')).read_text())
 js('window.log4=[];pref.mute=true;front.hidden=true;overlay.hidden=false;state="play"')
 def test(key,code):
  data[key]=js('()=>{closeModal();state="play";'+code+'}')
  (out/'matches.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
  print('PASS',key,flush=True)
 test('solo',"""
 const trials=[];
 for(const n of [16,32]){
   resetGame('royale',{practice:true,seed:219,n,weather:0});
   const m=s.match;
   m.jump(m.me);
   const steps=[];
   for(let i=1;i<=54;i++){
     step4(100);
     const alive=m.alive();
     check4(!m.order&&alive.every(u=>u.source!=='squad'&&u.side===u.id),'private');
     steps.push([i,alive.filter(u=>u.air).length,alive.length,alive.filter(u=>u.slots.main).length,...new Set(alive.map(u=>u.intent))])
   }
   check4(!steps.at(-1)[1]&&steps.at(-1)[3]>0,'landing/loot');
   const u=m.alive().find(u=>u.id);
   u.focus=u.memory=null;u.expire=0;u.hp=40;u.bag[0]=makeItem('aid');
   Object.assign(m.circle,{x:u.pos.x,z:u.pos.z,r:90});m.next={...m.circle};m.phase='wait';m.deadline=s.time+40;
   m.goal(u,()=>.4);const heal=u.intent;check4(u.heal&&heal==='heal','treat');
   m.next={x:u.pos.x+(u.pos.x>0?-75:75),z:u.pos.z,r:12};m.deadline=s.time+2;u.checkRoute=0;
   const to=m.goal(u,()=>.5);
   check4(!u.heal&&to&&u.intent==='rotate','evade');
   const eta=u.zoneEta;
   const at=u.pos.clone();at.x+=9;
   m.me.dead=false;m.me.air=0;for(const v of m.players)v.pulse=null;
   s.driver=fleet.cars[0];place4(m.me,at);
   m.noise(at,34);s.driver=null;
   keep4(m,[m.me,u]);u.actor.facing=-PI/2;u.sense=0;u.scan=s.time-.1;
   sense9(m,u,()=>.5);const engine=u.memory?.toArray();
   check4(u.source==='engine'&&!u.focus&&!u.memory.equals(at),'engine '+JSON.stringify([m.me.pulse,u.source,u.focus?.id,engine,fleet.cars.length,u.id]));
   const pos=u.memory.clone();p.pos.z+=13;s.time+=.2;u.sense=0;sense9(m,u,()=>.5);
   check4(u.memory.equals(pos),'no live fix');
   trials.push({n,steps,heal,eta,engine,to:to.toArray(),circle:m.circle,observations:u.source});
 }
 return trials
 """)
 test('team',"""
 resetGame('team',{practice:true,seed:41,id:2});
 const t=s.team,u=t.players[1],v=t.players[2],k=t.players[5],shot=attackOf(t.me);
 const e=u.actor,q=v.actor;
 q.pos.copy(e.pos).add(point9(1,0));q.reload=.1;e.ai.plan=0;
 teamThink(e,.01);check4(e.ai.support===v.id&&e.ai.post,'buddy');
 const post=e.ai.post.toArray();
 teamHit(e,shot,500,'胸部');teamHit(k.actor,shot,500,'胸部');
 check4(!u.dead&&!k.dead,'immune');k.shield=0;
 k.actor.memory=p.pos.clone();const old=k.actor;
 teamHit(old,shot,500,'胸部');check4(k.dead,'killed');
 const since=s.time;
 for(let i=0;i<490&&k.dead;i++)advance8(1);
 check4(k.life===2&&k.actor!==old&&k.shield>0&&s.time-since>=2.99,'respawn');
 const birth=[k.life,k.shield,s.time-since,k.actor.source,k.actor.target?.player.id];
 t.score[0]=t.cap-1;k.shield=0;teamHit(k.actor,shot,500,'胸部');
 check4(t.ends&&t.score[0]===t.cap,'win');
 return {post,birth,score:t.score,events:t.events}
 """)
 test('classic',"""
 pref.tactical=false;resetGame('classic',{practice:true,seed:49});const waves=[];
 for(let i=1;i<=5;i++){
   advance8(40);while(s.spawn<s.queue.length)spawn();
   waves.push([s.wave,s.spawn,enemies.map(e=>e.code),s.run.waves]);
   for(const e of [...enemies])strike(e,100000,true,true);
   finishWave();if(i<5){closeModal();state='play';upgrade(0)}
 }
 const win=[s.wave,s.run.waves,panel];check4(s.wave===5&&s.run.waves===5,'waves');
 closeModal();state='play';resetGame('classic',{practice:true,seed:49});finish(false);
 const lost=panel;closeModal();state='play';resetGame('classic',{practice:true,seed:49});
 check4(s.wave===1&&p.hp>0,'restart');return {waves,win,lost,restart:s.wave}
 """)
 test('raid',"""
 const trials=[];
 for(const outcome of ['撤离成功','阵亡','超时']){
   closeModal();state='play';
   resetGame('raid',{id:uniqueId(),seed:49,load:[],practice:true,contract:2,weather:11});
   const r=s.raid,from=enemies.map(e=>e.pos.clone());
   advance8(90);
   const patrol=enemies.map((e,i)=>[e.role,e.ai?.mode,e.ai?.visible,from[i]&&range(e.pos,from[i])]);
   const fog=[s.climate.visibility,climate.sight(p.eye,enemies[0].pos,62)];
   if(outcome==='撤离成功'){
     p.pos.copy(r.pads[0].pos);p.eye.copy(p.pos);p.eye.y+=1.72;p.ground=true;p.vault=null;p.slide=0;
     input.use=true;
     for(let i=0;i<800;i++){reception(.01);raidEndStep(.01)}
   }else{if(outcome==='阵亡')p.hp=0;else r.left=.005;raidEndStep(.01)}
   check4(r.ends&&r.receipt&&s.freeze.result===outcome,'raid '+outcome);
   trials.push({patrol,fog,progress:r.progress,result:s.freeze.result})
 }
 return trials
 """)
 test('cleanup',"""
 const rows=[],ledger=[manifest.data.coins,manifest.data.book.serial];
 for(const seed of [49,52,66]){
   closeModal();state='play';const m=boot4(seed);
   for(let i=0;i<140000&&!m.ends;i++)m.step(.01);
   check4(m.ends&&!manifest.data.active,'finish');
   const sample=()=>[display.info.memory.geometries,display.info.memory.textures,display.info.programs.length,
     enemies.length,flights.length,effects.length,document.querySelectorAll('#commands9').length,performance.memory?.usedJSHeapSize];
   render(.02);const live=sample();leaveField();const after=sample();
   check4(!s.match&&!flights.length&&!enemies.length&&!after[6],'cleanup');
   rows.push({seed,history:m.history,score:m.score,live,after})
 }
 check4(ledger[0]===manifest.data.coins&&ledger[1]===manifest.data.book.serial,'ledger');
 return {rows,ledger}
 """)
