// Disposable practice scenarios. Only the initial state and scripted interventions are injected.
Object.assign(window,{
  boot4(seed=41){
    front.hidden=true;overlay.hidden=false;state='play';pref.mute=true;pref.shake=false;
    resetGame('defuse',{practice:true,seed,n:10});
    const m=s.match;m.skip();m.step(.01);
    const start=s.time;
    window.log4=[];m.audit=(event,u,...data)=>log4.push([round((s.time-start)*1000),event,u?.id,u?.life,u?.assignment,u?.source,u?.confirmed,u?.pos.toArray(),...data]);
    return m
  },
  place4(u,o,face=0){
    u.pos.copy(o);u.actor.pos.copy(o);u.actor.base=o.y;u.actor.pos.y+=1.22;u.actor.facing=face;
    if(!u.id){p.eye.copy(o);p.eye.y+=1.72;p.yaw=PI-face;p.vel.set(0,0,0);p.pitch=-.08}
  },
  keep4(m,active){
    for(const u of m.players)if(!active.includes(u)){
      u.actor.hidden=u.dead=true;u.actor.hp=u.hp=0;
      if(u.id)u.actor.model.visible=u.actor.shadow.visible=false
    }
  },
  signal4(m,site,left){
    const b=m.bomb;b.pos.copy(m.world.pads[site]);
    Object.assign(b,{state:'armed',site,owner:null,task:null});
    Object.assign(m,{phase:'signal',armed:true,deadline:s.time+left,beep:s.time});
    return b
  },
  defense4(site,n=3,left=20,manual=false){
    const m=boot4(43),b=signal4(m,site,left),d=m.players.slice(1,n+1);
    keep4(m,manual?[m.me,...d]:d);
    if(manual)place4(m.me,b.pos.clone().add(point9(0,-1)));
    d.forEach((u,i)=>place4(u,m.world.nav.nearest(b.pos.clone().add(point9([0,4,-5][i],manual?-6:i?-4:0)))));
    return m
  },
  attack4(site){
    const m=boot4(41),pad=m.world.pads[site];
    // One opposing bot stays in its original spawn. Others cover their own site.
    keep4(m,[m.me,m.players[1],m.players[2],m.players[9]]);
    m.plan=site;place4(m.me,pad.clone().add(point9(0,2)),PI);
    for(const i of [1,2])place4(m.players[i],m.world.nav.nearest(pad.clone().add(point9(i===1?5:-5,6))),PI);
    return m
  },
  step4(n){for(let i=0;i<n;i++)s.match.step(.01)},
  kill4(u){s.match.hit(u,null,200,'坠落',null,'坠落')},
  check4(ok,label){if(!ok)throw Error(label+' '+JSON.stringify(log4.slice(-5)))}
})
