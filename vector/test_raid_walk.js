// Navigation pilot, using ordinary movement, targeting and interaction events.
({goal='normal',limit=120,fire=true,jog=false,stop=false,distance=35,watch=0,heal=false,sidearm=false})=>{
  const r=s.raid;
  r.navigate=goal;raidGuide();
  const station=goal==='alt'&&!town[r.pads[1].need.id];
  let q=goal==='normal'?r.pads[0]:goal==='alt'?(station?r.pads[1].need:r.pads[1]):goal==='near'?r.local:goal==='gold'?r.gold:r.goal;
  let last,route=[],stuck=0,prior=p.pos.clone();
  const roundsByGun={};let side=false;
  for(let i=0;i<limit*100&&state==='play';i++){
    if(goal==='goal'&&r.eliteDown)q=sites.find(b=>b.items?.some(o=>o.task))||r.goal;
    const enemy=fire&&enemies.filter(e=>range(e.pos,p.pos)<distance&&clearLine(p.eye,e.pos)).sort((a,b)=>range(a.pos,p.pos)-range(b.pos,p.pos))[0];
    const pad=q.i!=null,ok=station?nearestStation()===q:pad?!padReason(q):accessible(q);
    if(ok&&stop){
      resetInput();p.yaw=atan2(q.pos.x-p.pos.x,p.pos.z-q.pos.z);p.pitch=-.12;
      break
    }
    input.aim=input.fire=p.shot=!!enemy;input.forward=input.use=input.sprint=false;
    if(enemy){
      const v=enemy.pos.clone().sub(p.eye);
      if(clearLine(p.eye,enemy.pos.clone().add(new V(0,.44,0))))v.y+=.44;
      v.y+=6*v.lengthSq()/weaponSpec[p.mode].speed**2;
      p.yaw=atan2(v.x,-v.z);p.pitch=atan2(v.y,hypot(v.x,v.z));
      if(!p.ammo[p.mode]&&!p.reserve[p.mode]&&!p.swap)cycleSlot()
    }else if(!ok){
      if(last!==town.route){
        last=town.route;route=last.slice();
        while(route.length>1&&p.pos.distanceTo(route[1])<p.pos.distanceTo(route[0]))route.shift();
        if(route.length>1&&range(route[0],p.pos)<.74)route.shift()
      }
      while(route.length&&range(p.pos,route[0])<.48)route.shift();
      const v=route[0]||q.pos;
      p.yaw=atan2(v.x-p.pos.x,p.pos.z-v.z);p.pitch=0;input.forward=true;input.sprint=jog
    }else if(!pad){const v=q.pos.clone().sub(p.eye);p.yaw=atan2(v.x,-v.z);p.pitch=atan2(v.y,hypot(v.x,v.z))}
    input.use=ok&&(pad?!r.holding:chooseLoot()===q);
    if(ok&&!pad&&!input.use&&!enemy)input.forward=true;
    if(sidearm&&enemy&&range(enemy.pos,p.pos)<13&&!side){selectSlot('side');side=true}
    if(heal&&!enemy&&p.hp<90&&!G.med&&canEdit()&&G.bag.some(o=>o?.key==='aid'))quickMed();
    if(i<watch||G.med)input.forward=input.sprint=false;
    const prev=s.bullets;
    tick(.01);
    if(s.bullets>prev)roundsByGun[guns[p.mode].name]=(roundsByGun[guns[p.mode].name]||0)+s.bullets-prev;
    if(i%100===0){
      stuck=prior.distanceTo(p.pos)<.13?stuck+1:0;prior.copy(p.pos);
      if(stuck>14)break
    }
  }
  return {seed:r.seed,roundsByGun,drop,goal,pad:q.i,time:+s.time.toFixed(2),hp:p.hp,kills:s.kills,shots:s.bullets,hits:s.hits,kg:G.kg,search:G.counts.search,
    gun:guns[p.mode].name,ammo:p.ammo[p.mode],reserve:p.reserve[p.mode],counts:{...G.counts},result:r.receipt?.reason||panel,remaining:enemies.length,at:p.pos,route:town.route.slice(0,2),msg:s.msg}
}
