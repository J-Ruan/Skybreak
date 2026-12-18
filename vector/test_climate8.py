"""Compare settled states and genuine AI sense/fire in one unobstructed lane."""
from rig8 import *
with rig() as (t,js,snap):
 print(js("""()=>{
    window.expect8=(v,m)=>{if(!v)throw Error(m)};
    const matrix=[];
    for(let choice=0;choice<14;choice++){
      const pair=[];
      for(const quality of ['low','high']){
        pref.quality=quality;
        resetGame('raid',{practice:true,id:'test',weather:choice,seed:1,load:[]});
        const items=sites.map(o=>[o.id,o.items?.map(a=>[a.key,a.n])]);
        const units=enemies.map(e=>[e.code,e.pos.toArray()]);
        const cars=fleet.cars.map(v=>[v.id,v.kind,v.x,v.z,v.yaw]);
        for(let i=0;i<6200;i++){s.time+=.01;climate.step(.01)}
        pair.push(JSON.stringify([s.run.port.weather,s.climate.wet,s.climate.visibility,units,items,cars]))
      }
      expect8(pair[0]===pair[1],'nondeterministic '+choice);matrix.push(JSON.parse(pair[0])[0])
    }
    pref.quality='low';
    return ['PASS independent quality streams incl enemies and loot',matrix]
 }"""),flush=True)
 print(js("""()=>{
    const cases=[[[-40,1.72,-104],true],[[0,5.72,-104],true],[[0,9.72,-104],false],[[-44,-2.28,-44],true],[[26,1.72,-70],false],[[30,1.72,-70],true]];
    for(const [at,val] of cases)expect8(climate.roof(new V(...at))===val,'roof '+at);
    for(const f of ['off','weak','strong']){
      pref.flash=f;climate.reset(0,7);s.time+=3;climate.step(.01);
      expect8((f==='off'?0:f==='weak'?.29:1)===s.climate.flash&&s.climate.next-s.time>8&&s.climate.thunder>s.time,'lightning')
    }
    return ['PASS roof, B1, threshold, flash cooldown, delayed thunder',cases]
 }"""),flush=True)
 print(js("""()=>{
   const result=[];
   for(const [id,distances] of [[0,[true,true,false]],[2,[true,true,false]],[9,[true,false,false]]]){
     for(const [i,d] of [10,25,45].entries()){
       resetGame('raid',{seed:0,load:[],practice:true,weather:id});clearObjects();
       p.pos.set(-58,0,-56);p.eye.set(-58,1.72,-56);
       postGuard(new V(-58,0,-56-d));
       const e=enemies[0],b=e.ai||groundAI.init(e);e.facing=0;e.age=4;b.fire=0;
       const at=e.pos.clone();groundAI.observe(e,b);
       const seen=b.visible;
       for(let j=0;j<180;j++){e.age+=.01;e.pos.copy(at);groundThink(e,.01)}
       expect8(seen===distances[i]&&!!shots.length===seen,'sense/fire '+[id,d,seen,shots.length]);
       p.eye.x=54;let lost=0;while(b.visible&&lost<100){e.age+=.01;groundThink(e,.01);lost++}
       expect8(lost<15,'lock');
       result.push([id,d,seen,shots.length,lost*10])
     }
   }
   return ['PASS id metres sight shots lost-ms',result]
 }"""),flush=True)
 js("resetGame('raid',{seed:0,load:[],practice:true,weather:0});proceed();p.pitch=-.05;advance8(100)")
 for id,name in [(0,'sun'),(2,'rain'),(9,'fog'),(6,'night'),(7,'storm')]:
  js(f'climate.reset(0,{id})')
  snap(name)
 js("p.aim=1;pref.flash='off';climate.reset(0,9)");snap('scope')
 print(js('''()=>{
    Sound.unlock();Sound.set(1,0);Sound.quiet();
    for(let i=0;i<100;i++)Sound.weather('plop8');
    const limited=Sound.portNodes();
    Sound.set(0,0);Sound.weather('thunder');
    expect8(limited===12&&Sound.portNodes()===9,'mute');
    town.blackout=3;climate.reset(0,7);render(.016);
    const lamp=portDamage.list.find(o=>o.type===3);
    expect8(!lamp.lamp.visible,'power');
    return ['PASS power loss, rain node limit, mute',limited,Sound.portNodes()]
 }'''))
 snap('blackout')
 js("p.aim=0;pause()")
 assert js("()=>{const w=JSON.stringify(s.climate);loop(performance.now()+9000);return state==='paused'&&w===JSON.stringify(s.climate)}")
 print('PASS paused clock')
