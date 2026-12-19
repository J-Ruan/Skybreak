"""Fixed-input assertions using game tick, real player shots and in-memory presentation."""
from rig8 import rig,root
import json,hashlib
out=root.parent/'test-output'
out.mkdir(exist_ok=True)
with rig((960,540),auto=False) as (page,js,_):
 page.add_init_script("window.seedB=41;Math.random=()=>((seedB=Math.imul(1664525,seedB)+1013904223>>>0)/4294967296);")
 page.reload();page.keyboard.press('Enter');page.wait_for_selector('#introGate',state='detached')
 js("""async()=>{
  pref.mute=true;pref.quality='low';pref.shake=pref.assist=false;
  await manifest.refresh();await prepare();resize();
  front.hidden=true;overlay.hidden=false;state='play';resetGame('range',{practice:true,seed:41,id:2,cfg:{}});
  window.ok3=(v,name)=>{if(!v)throw Error(name)};
  window.arm3=(id=2,distance=10,type=0,cfg={},cover=0)=>{
   Object.assign(s.lab,{id,cfg,distance,type,cover,noAssist:true});
   resetLab();advance8(70);seedB=41
  };
  window.fire3=(steps=70)=>{p.shot=true;advance8(steps)};
  window.info3=()=>[s.bullets,p.ammo[p.mode],s.lab.hits,s.lab.total,s.lab.marks,p.pitch,p.yaw,p.returnPitch,p.returnYaw];
 }""")
 results={'sha256':hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest()}
 def run(key,code):
  results[key]=js('()=>{'+code+'}')
  print('PASS',key,str(results[key])[:130],flush=True)
  (out/'checks.json').write_text(json.dumps(results,ensure_ascii=False,indent=1))
 run('range',"""
 const data=[];
 for(const d of [5,10,25,50,100])for(const type of [0,1,3,5])for(const mod of [false,true]){
   const id=type===5?10:2;
   const cfg=mod?bench.clean(id,{sight:'dot',muzzle:'brake'}):{};
   arm3(id,d,type,cfg);input.aim=true;advance8(65);
   if(mod)ok3(Object.keys(s.lab.cfg).length,'config');
   input.right=true;advance8(9);fire3(1);input.right=false;advance8(150);
   fire3(90);
   const rec=labRecord();data.push([d,type,rec.name,rec.groups]);
   ok3(rec.shots===2&&rec.groups.length===2&&rec.groups[0].key.startsWith('移动')&&rec.groups[1].key.startsWith('停稳'),'conditions');
   ok3(rec.groups.reduce((n,g)=>n+g.hits,0)===rec.hits,'hits');
   ok3(rec.groups.every(g=>g.hits||!g.points.length&&!g.first.length),'no fake center');
   if(!rec.hits)ok3(sampleCard(rec).includes('未命中'),'miss');
 }
 return data
 """)
 run('cover',"""
 const list=[];
 for(let i=0;i<3;i++){
   arm3(2,10,0,{},i);input.aim=true;advance8(70);seedB=41;fire3(1);
   ok3(!s.marker&&!s.confirmation,'early');advance8(11);
   list.push([s.lab.total,s.marker,s.penTime,s.confirmation?.targets.size]);
   ok3(s.lab.total===[48,23,0][i]&&!!s.marker===(i<2)&&!!s.penTime===(i===1),'through');
   advance8(46);ok3(!s.marker&&!s.penTime,'expired')
 }
 return list
 """)
 run('targets',"""
 arm3(7);input.aim=true;advance8(60);
 const push=flights.push;let n=0;
 flights.push=function(...v){n+=v.length;return push.apply(this,v)};
 fire3(15);delete flights.push;
 const aa=[n,...info3().slice(0,4),s.lab.pellets,s.confirmation?.targets.size];
 ok3(n===9&&s.bullets===1&&p.ammo[7]===19&&s.confirmation?.targets.size===1,'pellets');
 arm3(10,10,5);input.aim=true;advance8(65);fire3(12);
 const pair=[s.lab.hits,s.lab.total,s.confirmation?.targets.size];
 ok3(pair[2]===2&&pair[0]===1,'dual');
 arm3(2,10,3);input.aim=true;advance8(65);enemies[0].gear.body.hp=2;fire3(12);
 ok3(s.confirmation?.broken&&!s.fatal,'break');const crack=s.lab.last;
 arm3(10);input.aim=true;advance8(65);p.pitch=0;fire3(11);
 ok3(s.fatal&&s.crit,'weak kill');
 const weak=s.lab.last;
 arm3();p.yaw=PI/2;fire3(25);ok3(!s.marker&&!s.lab.hits,'miss');
 arm3();p.wall=1;p.shot=true;trigger(.01,0);ok3(!s.bullets&&!s.lastDischarge,'wall');
 activeGun().rounds=0;p.shot=true;trigger(.01,0);ok3(p.reload&&!s.lastDischarge,'dry');
 p.shot=true;trigger(.01,0);ok3(!s.lastDischarge,'reload');
 return {aa,pair,crack,weak}
 """)
 run('motion',"""
 arm3();camera.fov=67;
 const log=[],sample=name=>log.push([name,hypot(p.vel.x,p.vel.z),p.move,spreadFor(),sightGap(400),p.land,p.stance]);
 sample('idle');input.right=true;advance8(40);sample('run');input.right=false;
 for(let i=0;i<8;i++){advance8(5);sample('release'+(i+1)*50)}
 ok3(log[2][4]>log[9][4]&&log[9][4]>log[0][4],'coast');
 input.right=true;advance8(40);input.right=false;input.left=true;
 for(let i=0;i<7;i++){advance8(5);sample('reverse'+(i+1)*50)}
 input.left=false;advance8(65);jump();advance8(8);sample('air');
 for(let j=0;j<170&&!p.ground;j++)advance8(1);
 sample('land');ok3(p.land>0&&spreadFor()>log[0][3],'landing');advance8(80);
 toggleCrouch();advance8(40);sample('crouch');toggleProne();advance8(40);sample('prone');
 ok3(log.at(-1)[4]<log.at(-2)[4]&&log.at(-2)[4]<log[0][4],'stance');
 arm3();input.sprint=input.forward=true;advance8(40);sample('sprint');fire3(1);ok3(!s.bullets,'sprint blocked');
 input.sprint=input.forward=false;input.aim=true;advance8(45);ok3(p.aim>.9,'sprint ADS');
 for(const k of ['leanL','leanR']){input[k]=true;advance8(42);render(.016);sample(k);ok3(forward().dot(camera.getWorldDirection(new V()))>.99999,'axis');input[k]=false}
 G.slots.side=makeItem('w14');selectSlot('side');advance8(12);ok3(p.aim<.9&&p.swap,'swap');
 return log
 """)
 run('cadence',"""
 const all=[];
 // Start all rates with the same active model and warmed line pool.
 arm3(0);render(.016);input.fire=true;advance8(55);render(.016);
 for(const hz of [30,60,120]){
   s.time=0;arm3(0);input.aim=true;advance8(40);seedB=41;
   const sequence=[];let done=0,count=0;
   for(let f=1;f<=hz;f++){
     while(done<floor(100*f/hz)){
       input.fire=done<40;
       if(done===40)look(13,5,false);
       advance8(1);done++;
       if(s.bullets!==count){count=s.bullets;sequence.push(done)}
     }
     rig.update({dt:1/hz,time:s.time,mode:p.mode,aim:p.aim,kick:p.kick,heat:p.heat,ammo:p.ammo[p.mode],shotCount:s.bullets,discharge:s.lastDischarge});
     drawHUD()
   }
   all.push([hz,sequence,info3()])
 }
 const a=all.map(r=>JSON.stringify(r.slice(1),(k,v)=>typeof v==='number'?+v.toFixed(7):v));
 ok3(a[0]===a[1]&&a[1]===a[2]&&all[0][2][6]>.01,'order/input'+JSON.stringify(all));
 return all
 """)
 run('visualSwitches',"""
 const runs=[];
 arm3();render(.016);input.fire=true;advance8(65);render(.016);
 for(const high of [false,true]){
  s.time=0;pref.shake=high;pref.quality=high?'high':'low';resize();arm3();input.fire=true;input.aim=true;advance8(45);render(.02);advance8(18);input.fire=false;advance8(55);
  runs.push(info3())
 }
 pref.shake=false;pref.quality='low';resize();
 ok3(JSON.stringify(runs[0])===JSON.stringify(runs[1]),'FX drift'+JSON.stringify(runs));
 return runs
 """)
 run('mechanism',"""
 const rows=[];
 for(const id of [10,9]){
  arm3(id);render(.01);fire3(1);const arm=rig.customize(id,{});
  let edges=0,raised=false;const samples=[];
  for(let i=0;i<70;i++){
    advance8(2);rig.update({dt:.02,time:s.time,mode:id,cycle:clamp(1-p.delay/p.cycle),kick:p.kick,shotCount:s.bullets,discharge:s.lastDischarge,ammo:p.ammo[id]});
    const y=arm.action?.rotation.z||0;samples.push(y);if(!raised&&y>.4)edges++;raised=y>.4
  }
  ok3(edges===(id===10?1:0),'bolt '+id);rows.push([id,edges,samples])
 }
 return rows
 """)
 run('reports',"""
 arm3();input.aim=true;advance8(60);input.right=true;advance8(8);fire3(1);input.right=false;advance8(85);fire3(40);
 labPanel();labAction('labSample');labAction('labNumbers');
 ok3(s.lab.cleanHUD&&s.lab.samples.length===1,'toggle');labAction('distance2');
 ok3(s.lab.distance===25&&s.lab.samples[0].distance===10&&s.lab.groups.size===0,'reset');
 const report=content.innerText;ok3(report.includes('首发偏移'),'panel');
 return report
 """)
 page.screenshot(path=out/'report.jpg')
 js('closeModal();state="play"')
 run('filter',"""
 resetGame('team',{id:2,practice:true,seed:41});
 const t=s.team,friend=t.players[1],enemy=t.players[5],attack=attackOf(t.me);
 friend.shield=0;teamHit(friend.actor,attack,100,'胸部');teamHit(enemy.actor,attack,100,'胸部');
 ok3(friend.actor.hp===100&&enemy.actor.hp===100&&!s.marker,'ally/shield');
 enemy.shield=0;enemy.armor={body:makeItem('v5'),plate:makeItem('plate')};
 teamHit(enemy.actor,attack,1,'胸部');
 ok3(s.confirmation?.plate&&!s.confirmation.wound&&!s.fatal&&!s.damage,'pure armor');
 const receipt=[s.confirmation.plate,s.confirmation.wound,s.damage];
 for(const u of t.players.slice(5,7)){u.shield=0;teamHit(u.actor,attack,500,'头部')}
 ok3(s.confirmation.streak===2&&t.me.kills===2,'streak');
 return [receipt,t.me.kills]
 """)
