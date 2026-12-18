"""Matched states in the simulator. No active ability, no persistent loot."""
from test_bundle import bundle
with bundle() as t:
 js=t.evaluate
 js("""async()=>{
   requestAnimationFrame=()=>{};build();live=true;await manifest.refresh();
   window.sample6=(i,enabled)=>{
    pref.primary=i===4?4:i===7?10:3;
    resetGame('raid',{id:'exercise',practice:true,load:[],seed:3});proceed();
    if(enabled)s.skill.id=i;else abilityKit.clear(true);
    if(i===0){input.sprint=input.forward=true;walk(.01);return p.sprint}
    if(i===1){p.stepDistance=1;input.forward=input.silent=true;walk(.01);return p.noiseRadius}
    if(i===2){p.hp=48;beginUse(G.bag.find(o=>o?.key==='aid'));return G.med.total}
    if(i===3){armorDamage(G.slots,60,'胸部');return G.slots.body.hp}
    if(i===4){input.forward=true;walk(.01);return p.vel.length()}
    if(i===5){
     const e={code:'a',age:2,taskCD:1,alert:1,pos:p.pos.clone(),ai:{memory:p.pos.clone(),visible:true}};
     e.pos.x+=25;town.blackout=0;town.jam=false;s.marked=0;specialOrders(e,.01);
     return s.marked
    }
    if(i===6){stations[0].cool=1;facilityTick(.1);return stations[0].cool}
    p.aim=1;input.sprint=input.aim=true;walk(.01);return p.stamina
   }
 }""")
 for i,(name,direction) in enumerate(zip(['sprint','noise','medicine','armor','heavy','scout','station','breath'],[1,-1,-1,1,1,-1,-1,1])):
  values=js('i=>[sample6(i,false),sample6(i,true)]',i)
  print(name,values,flush=True)
  assert (values[1]-values[0])*direction>0,name
 print('PASS eight passive comparisons against disabled kit')
