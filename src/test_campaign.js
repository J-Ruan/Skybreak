()=>{
   let nav=groundAI.graph(.48),route=[],wander=0,guards=false,ring=false;
   for(let i=0;i<13000&&state==='play';i++){
    const ordered=enemies.slice().sort((a,b)=>a.pos.distanceTo(p.eye)-b.pos.distanceTo(p.eye));
    const target=ordered.find(e=>!guarded(e)&&clearLine(p.eye,e.pos));
    if(enemies.some(e=>e.guard))guards=true;
    if(s.surge)ring=true;
    input.fire=input.aim=!!target;input.forward=false;
    if(target){
      const v=target.pos.clone().sub(p.eye);
      if(target.type===4)v.y+=.49;
      p.yaw=atan2(v.x,-v.z);p.pitch=atan2(v.y,hypot(v.x,v.z));
      route=[];wander=0
    }else if(ordered.length){
      const e=ordered.find(e=>!guarded(e))||ordered[0];
      if(wander++%125===0)route=nav.search(nav.nearest(p.pos),nav.nearest(e.pos,e.base||0,12));
      while(route.length&&range(p.pos,route[0])<.53)route.shift();
      if(route.length){
        const o=route[0];p.yaw=atan2(o.x-p.pos.x,p.pos.z-o.z);input.forward=true
      }
    }
    if(p.energy>=100&&ordered.length>=2)storm();
    if(!p.reserve[p.mode]&&!p.ammo[p.mode]&&s.tactical&&!p.swap)swap();
    tick(.01)
   }
   return {time:+s.time.toFixed(2),ammo:p.ammo[p.mode],reserve:p.reserve[p.mode],counts:{...G.counts},panel,wave:s.wave,kills:s.kills,hits:s.hits,guards,ring,remaining:enemies.length}
}
