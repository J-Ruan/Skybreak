// Pilot follows the same guidance as the HUD. No repositioning or damage hooks.
sustain=>{
  let route=[],lastPath=null,guards=false,shotsAtRelay=0,first=-1,still=0,age=0;
  const origin=p.pos.clone();
  for(;age<15000&&state==='play';age++){
    const targets=enemies.filter(e=>!guarded(e)&&clearLine(p.eye,e.pos)&&e.age>.1&&range(p.pos,e.pos)<39);
    targets.sort((a,b)=>a.pos.distanceTo(p.eye)-b.pos.distanceTo(p.eye));
    if(enemies.some(e=>e.guard))guards=true;
    const enemy=targets[0],pos=s.front.center.clone();pos.y=1.2;
    const relaySight=!relayBox.off&&range(pos,p.pos)<38&&materialHit(p.eye,pos.clone().sub(p.eye).normalize(),50)?.wall===relayBox;
    const shoot=enemy||relaySight;
    input.aim=input.fire=!!shoot;input.forward=false;
    if(shoot){
      if(first<0)first=age;
      const v=(enemy?enemy.pos:pos).clone().sub(p.eye);
      if(enemy?.type===4&&clearLine(p.eye,enemy.pos.clone().add(new V(0,.45,0))))v.y+=.45;
      if(enemy)v.y+=6*v.lengthSq()/weaponSpec[p.mode].speed**2;
      p.shot=true;
      p.yaw=atan2(v.x,-v.z);p.pitch=atan2(v.y,hypot(v.x,v.z));
      lastPath=null
    }else{
      if(lastPath!==town.route){
        lastPath=town.route;route=lastPath.slice();
        while(route.length>1&&p.pos.distanceTo(route[1])<p.pos.distanceTo(route[0]))route.shift();
        if(route.length>1&&range(route[0],p.pos)<.74)route.shift()
      }
      while(route.length&&range(p.pos,route[0])<.48)route.shift();
      if(route.length){
        const n=route[0];p.yaw=atan2(n.x-p.pos.x,p.pos.z-n.z);p.pitch=0;
        input.forward=true
      }
    }
    if(sustain&&s.tactical){
      if(!shoot&&!G.med&&canEdit()&&p.hp<95){
        const aid=G.bag.find(o=>o?.key==='aid')||G.bag.find(o=>o?.key==='wrap');
        if(aid&&!needMed(aid))beginUse(aid)
      }
      if(G.med){input.fire=input.aim=p.shot=false}
      if(s.wave===5&&s.surge&&p.ground)jump()
    }
    if(p.energy>=100&&targets.length>=2)storm();
    if(!p.reserve[p.mode]&&!p.ammo[p.mode]&&s.tactical&&!p.swap){
      if(G.dry){input.recover=true;input.fire=p.shot=false}
      else swap()
    }else input.recover=false;
    const before=relayBox.hp;
    tick(.01);
    // Shots aimed at enemies can strike the relay behind them.
    if(s.wave===3&&relayBox.hp<before)shotsAtRelay++;
    if(age%100===0){
      still=origin.distanceTo(p.pos)<.2?still+1:0;origin.copy(p.pos);
      if(still>18)break
    }
  }
  return {time:+s.time.toFixed(2),ammo:p.ammo[p.mode],reserve:p.reserve[p.mode],counts:{...G.counts},wave:s.wave,panel,guards,age,first,captures:town.captures,site:s.front.center,event:s.front.event,
    hits:s.hits,wall:p.wall,hp:p.hp,kills:s.kills,relayHP:relayBox.hp,shotsAtRelay,remaining:enemies.length,at:p.pos,route:town.route.slice(0,4),
    targets:enemies.map(e=>[e.code,e.pos,e.behavior])}
}
