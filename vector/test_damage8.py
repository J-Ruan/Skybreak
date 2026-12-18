"""Position fixtures for panel probes. The navigation overlay is test-only."""
from rig8 import *
with rig() as (t,js,snap):
 print(js("""()=>{
   window.ok8=(b,label)=>{if(!b)throw Error(label)};
   pref.advance=true;resetGame();clearObjects();s.spawn=0;s.queue='r';s.gap=999;proceed();
   const a=portDamage.list,ids=new Set(a.map(o=>o.id));
   ok8(ids.size===a.length&&a.length>=30&&new Set(a.map(o=>sectorAt(o.pos))).size>=5,'size');
   for(const o of a)ok8(!walls.some(b=>!b.off&&!b.part&&!b.car&&b.h>o.lo+.01&&b.lo<o.height&&
     abs(o.x-b.x)<b.w+o.width*.5-.003&&abs(o.z-b.z)<b.d+o.depth*.5-.003),'overlap '+o.id);
   const n=groundAI.graph(.48);
   window.fence8=a[2];
   window.route8=()=>n.search(n.nearest(new V(-24,0,-2)),n.nearest(new V(-24,0,-8))).map(v=>v.toArray());
   window.detour8=route8();
   p.pos.set(-24,0,-2.1);p.eye.set(-24,1.72,-2.1);p.pitch=-.19;p.yaw=0;
   spawn('r',new V(-24,1.22,-8));const e=enemies[0];e.facing=0;e.age=8;groundThink(e,.01);
   ok8(!e.ai.visible,'solid barrier');
   return ['PASS',a.length,'targets',ids.size,detour8]
 }"""),flush=True)
 snap('barrier')
 def nav(name):
  js("""path=>{
    const a=ctx;a.save();a.translate(193,innerHeight-158);a.fillStyle='#051421ea';a.fillRect(-103,-110,215,218);
    a.font='bold 14px sans-serif';a.fillStyle='#ffcd94';a.fillText('AI  /  '+path.length+' 个路径点',-92,-87);
    a.strokeStyle='#ff993a';a.lineWidth=7;a.beginPath();a.moveTo(-34,0);a.lineTo(34,0);
    if(fence8.state!==2)a.stroke();
    a.strokeStyle='#4ff8dc';a.lineWidth=3;a.beginPath();
    for(const [x,y,z] of path)a.lineTo((x+24)*24,(z+5)*24);a.stroke();
    a.fillStyle='#4ff8dc';for(const [x,y,z] of path)a.fillRect((x+24)*24-3,(z+5)*24-3,6,6);
    a.restore()
  }""",js("route8()"))
  snap(name,False)
 nav('detour')
 print(js("""()=>{
   const b=fence8.box,e=enemies[0],v=navVersion;
   const aim=new V(0,0,-1);
   ok8(materialHit(p.eye,aim,4).wall===b,'shot');
   for(let i=0;i<4;i++){
     flights.push({shot:{mode:3,hit:false,tag:false},pos:p.eye.clone(),out:p.eye.clone(),vel:aim.clone().multiplyScalar(385),power:1,d:0});
     rounds(.01);if(b.off)break
   }
   ok8(b.off&&!fence8.solid.visible&&navVersion>v&&e.ai.source==='sound','collapse & sound');
   groundAI.observe(e,e.ai);ok8(e.ai.visible,'sight restored');
   const path=route8();ok8(detour8.some(a=>a[0]!==-24)&&path.every(a=>a[0]===-24),'shortcut');
   return ['PASS real rounds, hearing, visibility and path length',detour8,path]
 }"""),flush=True)
 snap('gap');nav('shortcut')
 print(js("""()=>{
   clearObjects();
   const list=portDamage.list,log=portDamage.events,crate=list[1];
   for(const i of [0,1,3,4,5]){
     const o=list[i],a=o.pos.clone();a.z+=o.depth/2+.135;
     const dir=new V(0,0,-1);
     ok8(materialHit(a,dir,1.6).wall===o.box,'material '+i);
     portDamage.hit(o,6);ok8(o.state===1&&o.damage.visible,'damage');
     portDamage.hit(o,200);portDamage.hit(o,200,'ram');
     if(i===4){ok8(o.fuse&&!o.box.off,'fuse');s.time+=.85;portDamage.tick()}
     ok8(o.state===2&&o.box.off&&!o.solid.visible&&o.ruin.visible,'destroy '+i);
     ok8(log.filter(e=>e.id===o.id).length===1&&!materialHit(a,dir,1.2),'once '+i)
   }
   ok8(!lineOfFire(new V(-26,.51,8),new V(-26,.51,6)),'remaining sill');
   const pair=[list[30],list[46]];
   portDamage.hit(pair[0],100);
   s.time+=.85;portDamage.tick();
   ok8(pair[0].state===2&&pair[1].fuse&&pair[1].state===1,'delayed chain');
   portDamage.hit(pair[1],100,'ram');s.time+=.85;portDamage.tick();
   ok8(log.filter(e=>e.id==='P46').length===1&&log.at(-1).cause==='chain','chain once');
   const data=log.slice();nextWave();
   ok8(crate.box.off&&portDamage.events.length===data.length,'wave');
   resetGame();ok8(!portDamage.events.length&&portDamage.list.every(o=>o.state===0&&!o.box.off),'round');
   return ['PASS five materials, intact sill, idempotent explosion, wave retention and restart',data]
 }"""),flush=True)
 print(js("""()=>{
    clearObjects();s.time=8;
    const at=new V(-57,1,-65);
    const slab={x:-57,z:-64,w:1,d:.2,lo:0,h:2.8,material:'steel'};
    p.pos.set(-57,0,-63);p.eye.set(-57,1.72,-63);p.safe=0;
    portIndex.put(slab);portDamage.blast(at,6,160,'player',1);portIndex.remove(slab);
    ok8(p.hp===100,'wall');
    p.eye.y=5.72;portDamage.blast(at,6,160,'player',1);ok8(p.hp===100,'floor');
    p.eye.y=1.72;portDamage.blast(at,6,160,'player',1);ok8(p.hp<100,'exposed');
    const kills=s.run.kills;
    for(const k of ['ram','blast']){
      spawn('r',new V(-57,1,-60));const e=enemies[0];
      strike(e,999,false,true,null,k);strike(e,999,false,true,null,k)
    }
    ok8(s.run.kills===kills+2&&!s.run.heads&&!s.run.hits&&!Object.keys(s.run.guns).length,'credit');
    resetGame('team');ok8(!fleet.cars.length&&portDamage.list.length===4,'team');
    const pairs=portDamage.list;ok8(pairs.every(o=>pairs.some(z=>z.x===-o.x&&z.z===o.z)),'mirror');
    resetGame('range');ok8(!fleet.cars.length&&!portDamage.list.length,'range');
    return 'PASS blast protection, attribution, team mirror, vanilla range'
 }"""))
