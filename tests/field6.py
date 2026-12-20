"""Scene acoustics, hidden movement, movement inputs and contract states.
Requests the actual game sound graph. Position fixtures are not traversal tests."""
from listen6 import session,save,pcm,levels
from pathlib import Path
import numpy as np
import sys
out=Path(sys.argv[1]);out.mkdir(parents=True)
def record(label,script,args=None):
 with session() as (_,js):
  js(Path('tests/pilot5.js').read_text())
  data=js(script,args)
  a=pcm(js)
  for i,v in enumerate(data['actions']):
   w=round(v['clock']*data['hz'])
   end=data['actions'][i+1]['first'] if i+1<len(data['actions']) else len(data['events'])
   v['summary']=[e['kind'] if e['type']=='event' else e.get('key') or e.get('space') for e in data['events'][v['first']:end] if e['type'] in ('event','path','dispatch')]
   v['level']=levels(a[w:w+9600])
  save(out/label,data,a)
  print(label,[(v.get('name'),v['summary'][:6],v.get('success')) for v in data['actions'] if v['summary'] or v.get('name')],flush=True)
  return data,a
if len(sys.argv)==2 or 'space' in sys.argv:
 r,_=record('rooms',"""async()=>{
   listen6(8);
   let m,u;
   return await slots6(6,1,i=>{
     if(i===0){
       m=fresh5('royale',{n:16,seed:73,weather:0});u=m.players[1]
     }
     if(i===3)fresh5('raid',{id:uniqueId(),seed:3,contract:0,load:[],weather:0});
     Sound.quiet();pref.mute=false;Sound.set(.85,0,.85);
     const d=m.world.doors[1].b;
     const [name,x,y,z]=[['field',-80,1.72,40],['room',d.x,1.72,d.z-4],['doorway',d.x,1.72,d.z+2],
       ['street',0,1.72,-59],['hall',40,1.72,-76],['tunnel',7,-2.28,-42]][i];
     const ear=p.eye.set(x,y,z),origin=ear.clone();origin.z-=4;
     if(i===2&&!d.off)m.world.action(m.world.doors[1]);
     Sound.quiet();s.time=ac6.currentTime;p.yaw=0;
     Sound.fire({mode:2,gun:derive(2,{})},origin,u);
     return {name,ear:ear.toArray(),source:origin.toArray(),inside:[indoors(ear),indoors(origin)]}
   })
 }""")
 for x in r['actions']:assert x['name'] in x['summary'],x
if len(sys.argv)==2 or 'hidden' in sys.argv:
 waves=[];logs=[]
 for side in [-1,1,1]:
  r,a=record('hidden'+(str(side) if len(waves)<2 else 'Control'),"""async side=>{
    const m=fresh5('royale',{n:16,seed:73}),u=m.players[1],d=m.world.doors[1].b;
    listen6(1.3);p.eye.set(d.x,1.5,d.z+1.9);p.yaw=0;
    place4(u,point9(d.x,d.z-3));const from=u.actor.pos.clone();
    return await slots6(10,.1,i=>{
      s.time=ac6.currentTime;
      if(!i)Sound.fire({mode:10,gun:derive(10,{})},from,u);
      else place4(u,point9(d.x+side*i*.43,d.z-3));
      Sound.update();
      return {truePosition:u.pos.toArray(),snapshot:from.toArray(),caption:Sound.subtitle()}
    })
  }""",side)
  waves.append(a);logs.append(r['events'])
  assert all(not q['caption'] for q in r['actions'])
 assert logs[0]==logs[1]==logs[2] and np.max(np.abs(waves[0]))>.001
 # Separate deterministic scheduled events from Chromium DSP variation.
 for i,j in [(0,1),(1,2)]:
  d=waves[i]-waves[j]
  print(i,j,'original 1e-5 sample check',np.abs(d).max()<1e-5,'difference',levels(d),flush=True)
  assert max(levels(d)['rms'])<1e-6
if len(sys.argv)==2 or 'special' in sys.argv:
 r,_=record('special',"""async()=>{
    listen6(7);
    return await slots6(6,.9,i=>{
      if(!i)fresh5('classic',{seed:41});
      if(i===5)fresh5('raid',{id:uniqueId(),seed:3,contract:1,load:[]});
      pref.mute=false;Sound.set(.85,0,.85);
      const name=['r','v','g','u','x','r'][i];let e;
      if(i===5)e=enemies.find(e=>e.code==='r');
      else{spawn(name,p.eye.clone().add(new V(-2,1,-6)));e=enemies.at(-1)}
      if((e.type===4||e.type===5)&&!e.ai)groundAI.init(e);
      s.time=ac6.currentTime;const n=shots.length;
      launch(e);
      return {name,special:e.type,mode:s.mode,count:shots.length-n,pos:e.pos.toArray()}
    })
 }""")
 assert [v['count'] for v in r['actions']]==[1,3,3,1,5,1]
 assert all(v['level']['peak']>0 for v in r['actions'])
if len(sys.argv)==2 or 'zone' in sys.argv:
 r,_=record('zone',"""async()=>{
   const m=fresh5('royale',{n:16,seed:41});
   listen6(6.6);pref.mute=false;
   return await slots6(5,1.15,i=>{
     if(i===0||i===3||i===4)s.time=m.deadline-.005;
     if(i===1)s.time=86.995;
     if(i===2)s.time=87.015;
     m.step(.01);Sound.update();
     return {name:m.phase,stage:m.stage,deadline:m.deadline,time:s.time,caption:Sound.subtitle()}
   })
 }""")
 assert {'route','close','air'}<={e.get('key') for e in r['events'] if e['type']=='dispatch'}
if len(sys.argv)==2 or 'contract' in sys.argv:
 r,_=record('contract',"""async()=>{
   listen6(14);
   let r,q,b,item;
   function move(z){
     p.pos.copy(z);p.eye.copy(z);p.eye.y+=1.72;p.ground=true;p.vel.set(0,0,0)
   }
   function next(z){move(groundAI.graph(.48).nearest(z,z.y,6,true))}
   return await slots6(12,1,i=>{
     s.time=ac6.currentTime;
     const name=['start','blocked','station','ready','leave','search','open','interrupt','heal','three','minute','soon'][i];
     if(!i){
       fresh5('raid',{id:uniqueId(),seed:3,contract:1,load:[],weather:2});
       pref.mute=false;Sound.set(.85,0,.85);r=s.raid;q=r.pads[1];b=r.local
     }
     if(i===1||i===3){move(q.pos);input.use=true;reception(.01)}
     if(i===2){next(q.need.pos);activateStation()}
     if(i===4){p.pos.x+=6;p.eye.x+=6;reception(.01)}
     if(i===5||i===6){
       next(b.pos);const dir=b.pos.clone().sub(p.eye);p.yaw=atan2(dir.x,-dir.z);p.pitch=Math.asin(dir.normalize().y);
       input.use=true;lootTick(.12);
       if(i===5){input.use=false;lootTick(.01)}
       if(i===6){for(let k=0;k<220&&input.use;k++)lootTick(.01);closeModal();state='play'}
     }
     if(i===7||i===8){
       p.hp=40;item=G.bag.find(o=>o?.key==='wrap');
       if(!item){item=makeItem('wrap');stow(item);item=G.bag.find(o=>o?.key==='wrap')}
       input.use=input.fire=p.shot=false;
       const err=beginUse(item);if(err)throw Error(err);
       useTick(.05);
       if(i===7){input.sprint=true;useTick(.01);input.sprint=false}
       else for(let k=0;k<700&&G.med;k++)useTick(.01)
     }
     if(i>=9)r.left=[180.005,60.005,15.005][i-9];
     raidEndStep(.01);Sound.update();
     return {name,enabled:!!town[q.need.id],pad:q.need.id,holding:!!r.holding,progress:r.progress,open:!!b.open,
       hp:p.hp,caption:Sound.subtitle(),search:G.counts.search,loot:p.supply?.id}
   })
 }""")
 a=r['actions']
 print([(x['name'],x['holding'],x['open'],x['hp'],x['caption']) for x in a],flush=True)
 assert not a[1]['holding'] and a[2]['enabled'] and a[3]['holding'] and not a[4]['holding']
 assert not a[5]['open'] and a[6]['open'] and a[7]['hp']==40 and a[8]['hp']>40
 assert not any(e.get('key')=='escape' for e in r['events'])
if len(sys.argv)==2 or 'relay' in sys.argv:
 r,_=record('relay',"""async()=>{
    listen6(12.5);let m,b;
    return await slots6(12,.9,i=>{
      const k=i%6,site=+(i>=6);
      if(k===0){
        m=defense4(site,1,8.999,true);b=m.bomb;
        pref.mute=false;input.use=false;
        place4(m.players[1],b.pos.clone().add(point9(.5,0)));step4(400)
      }
      if(k===1){input.use=true;step4(1)}
      if(k===2){input.use=false;step4(100)}
      if(k===3){m=attack4(site);b=m.bomb;pref.mute=false;input.use=true;step4(1)}
      if(k===4)step4(150);
      if(k===5){step4(150);input.use=false}
      Sound.update();return {name:[site,k],task:b.task?.u.id,status:b.state,history:m.history.slice(),caption:Sound.subtitle(),time:s.time}
    })
 }""")
 print('relay',[(q['caption'],q.get('task')) for q in r['actions']],flush=True)
 for start in (0,6):
  a=r['actions'][start:start+6]
  assert a[1]['task']==1 and a[2]['history'][0][2]==4
  assert a[-1]['status']=='armed'
 assert {'armA','armB','safe','protect'}<={e.get('key') for e in r['events'] if e['type']=='dispatch'}
if len(sys.argv)==2 or 'walk' in sys.argv:
 r,_=record('walk',"""async()=>{
    const m=fresh5('royale',{seed:73,n:16,weather:0}),d=m.world.doors[1],b=d.b;
    keep4(m,[m.me,m.players[1]]);
    for(const u of m.players.slice(0,2)){u.air=0;u.actor.hidden=false}
    place4(m.players[1],point9(-230,120));
    place4(m.me,point9(b.x,b.z+1.65),PI);p.ground=true;
    listen6(10);
    return await slots6(90,.1,i=>{
      input.forward=i<33||i>=42&&i<82;
      if(i===12)input.use=true;
      if(i===13)input.use=false;
      if(i===23)toggleCrouch();
      if(i===34)toggleCrouch();
      if(i===37){place4(m.me,point9(-80,40),PI);p.ground=true}
      if(i===46)input.sprint=true;
      if(i===62)jump();
      if(i===76)input.sprint=false;
      const log=[];
      for(let k=0;k<10;k++){
        const n=events6.length;advance8(1);
        const pulse=events6.slice(n).filter(v=>v.type==='event'&&v.local).map(v=>v.kind);
        if(pulse.length)log.push([s.time,p.ground,pulse])
      }
      Sound.tick(.1,true,1,p.move,!!p.dash,1);
      return {pos:p.pos.toArray(),stance:p.stance,gate:!!d.b.off,ground:p.ground,sprint:p.sprint,log}
    })
 }""")
 a=r['actions']
 assert all(not x['log'] and x['pos']==a[5]['pos'] for x in a[6:12])
 assert not a[11]['gate'] and a[12]['gate'] and a[30]['pos'][2]<a[0]['pos'][2]-3
 assert all(ground or 'step' not in pulse for step in a for t,ground,pulse in step['log'])
 assert any(e.get('kind')=='step' and e.get('local') and e.get('quiet') for e in r['events'])
 assert any(e.get('kind')=='land' for e in r['events'])
if len(sys.argv)==2 or 'trajectory' in sys.argv:
 r,_=record('trajectory',"""async()=>{
    const m=fresh5('royale',{n:16,seed:73}),d=m.world.doors[1],b=d.b;
    const [me,u]=m.players;
    keep4(m,[me,u]);
    for(const v of [me,u]){v.air=0;v.actor.hidden=false}
    m.gun(u,2);u.slots.main=makeItem('w2');
    listen6(6);
    return await slots6(5,.92,i=>{
      if(i===1)m.world.action(d);
      const part=i>=2?portDamage.list.find(x=>x.type===i-2):null;
      const origin=part?part.pos.clone():new V(b.x+.86,1.68,b.z);origin.z-=1.5;
      const at=origin.clone();at.z+=3.1;at.x-=.86;
      place4(me,point9(at.x,at.z));p.eye.copy(at);p.yaw=0;
      place4(u,point9(origin.x,origin.z));s.time=ac6.currentTime;
      const shot={mode:2,gun:u.stats,attack:attackOf(u),hit:false};
      flights.length=0;
      const f={shot,pos:origin.clone(),out:origin.clone(),vel:new V(0,0,weaponSpec[2].speed),d:0,tracer:true,power:1,ignored:null};
      flights.push(f);Sound.fire(shot,origin,u);
      for(let j=0;j<5&&flights.length;j++){s.time+=.01;rounds(.01)}
      return {name:['closed','open','glass','wood','steel'][i],origin:origin.toArray(),ear:at.toArray(),open:!!d.b.off,
        power:f.power,travel:f.d,remaining:flights.length,hp:p.hp}
    })
 }""")
 a=r['actions']
 assert 'pass' not in a[0]['summary'] and 'pass' in a[1]['summary']
 assert a[2]['power']<1 and 'through' in a[2]['summary']
 assert all(a[i]['power']==1 and 'pass' not in a[i]['summary'] and 'through' not in a[i]['summary'] for i in (3,4))
if len(sys.argv)==2 or 'thin' in sys.argv:
 r,_=record('thin',"""async()=>{
   fresh5('raid',{id:uniqueId(),seed:3,contract:0,load:[],weather:0});
   listen6(4);pref.mute=false;
   return await slots6(3,1,i=>{
     const b=portDamage.list.filter(o=>o.type===1&&o.alt)[i];
     p.pos.copy(b.pos);p.pos.y=0;p.pos.z-=1.5;
     p.eye.copy(p.pos);p.eye.y+=1.72;p.ground=true;
     p.yaw=PI;p.pitch=atan2(b.pos.y-p.eye.y,1.5);
     s.time=ac6.currentTime;p.shot=true;p.delay=0;p.finger=0;
     const before=p.ammo[p.mode];flights.length=0;trigger(.01,0);
     const f=flights[0];if(!f)throw Error('no shot');
     for(let j=0;j<7&&flights.length;j++){s.time+=.01;rounds(.01)}
     return {name:b.id,thickness:b.depth,at:b.pos.toArray(),weapon:p.mode,before,after:p.ammo[p.mode],power:f.power}
   })
 }""")
 assert all(v['before']==v['after']+1 and v['power']<1 and 'through' in v['summary'] for v in r['actions'])
