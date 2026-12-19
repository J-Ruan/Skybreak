([i,n,deep,seed,full])=>{
  const m=fresh5('royale',{n,seed}),u=m.me,w=m.world,r=w.rooms[i],entry=r.entry,nav=w.nav;
  const result={i,n,seed,deep,full,trace:[],controls:[],audit:[],intent:{},inspections:[],flight:m.flight};
  const stamp=()=>+s.time.toFixed(2),pos=()=>p.pos.toArray().map(x=>+x.toFixed(2));
  let dist=0,frames=0;
  m.audit=(e,a,...args)=>{
    if(['seek','detour','blocked','inspect','death','interrupt'].includes(e))result.intent[e]=(result.intent[e]||0)+1;
    if(e==='inspect')result.inspections.push([stamp(),a.id,a.pos.toArray(),...args,a.weapon,a.mag,a.stock]);
    if(result.audit.length<500&&['seek','detour','blocked','inspect','death','acquire'].includes(e))result.audit.push([stamp(),e,a.id,a.intent,...args])
  };
  const snapshot=()=>({time:stamp(),at:pos(),hp:p.hp,armor:G.slots.body?.hp,kg:G.kg,gun:G.slots.main?.key,mag:p.ammo[p.mode],stock:p.reserve[p.mode],kills:u.kills,shots:s.bullets,dist});
  let engaged=false;
  function frame(fight=false){
    const here=p.pos.clone();
    input.aim=input.fire=false;
    if(fight){
      const v=m.players.find(a=>a.id&&!a.dead&&!a.air&&range(a.pos,p.pos)<50&&sight9(m,u,a)&&lineOfFire(p.eye,a.actor.pos));
      if(v){
        const d=v.actor.pos.clone().sub(p.eye);
        input.forward=input.sprint=false;p.yaw=atan2(d.x,-d.z);p.pitch=atan2(d.y+.38,hypot(d.x,d.z));
        input.aim=input.fire=true;
        if(!engaged){engaged=true;result.firstContact=[stamp(),v.id,range(v.pos,p.pos)]}
        if(!p.ammo[p.mode]&&!p.reserve[p.mode]&&!p.swap&&p.mode!==14)selectSlot('side')
      }
    }
    if(frames%25===0&&!u.dead)result.trace.push([stamp(),...pos(),+p.hp.toFixed(2),s.bullets,G.kg,p.yaw,p.pitch,+input.forward,+input.fire,+input.aim,+input.use]);
    m.step(.01);frames++;
    if(!u.air&&!u.dead)dist+=range(p.pos,here)
  }
  function go(v,limit=950,combat=true){
    result.controls.push(['walk',stamp(),v.toArray()]);
    for(let k=0;k<limit&&!u.dead&&!m.ends&&range(p.pos,v)>.36;k++){walk5(v);frame(combat)}
    resetInput();return range(p.pos,v)<.6
  }
  function path(v,combat){
    const a=nav.path(p.pos,v);
    if(!a.length)return false;
    for(const at of a)if(!go(at,850,combat)||u.dead||m.ends)return false;
    return true
  }
  function press(){
    if(u.dead||m.ends)return;
    result.controls.push(['F',stamp(),m.near?.id,m.door?.b.x]);
    input.use=true;frame();input.use=false;frame();
    result.controls.push(['result',s.msg,G.slots.main?.key,G.slots.body?.key,G.kg])
  }
  m.pin=entry.clone();
  while(s.time<max(1,(entry.x+305)/610*40-4)&&u.air===1)frame();
  key9('Space');result.jump=stamp();
  while(u.air&&s.time<60)frame();
  result.land=snapshot();dist=0;
  if(range(entry,p.pos)>2.5)path(entry,false);
  press();
  result.first=snapshot();
  const target=(x,z)=>point9(r.x+x,r.z+z);
  if(deep){
    go(target(0,9));go(target(0,7.7));press();
    go(target(0,-2.3));press();
    result.deepLoot=snapshot();
    go(target(0,-8.2))
  }
  if(!u.dead&&!m.ends){
    p.yaw=-PI/2;p.pitch=-.1;
    input.aim=true;input.fire=true;p.shot=true;m.step(.01);
    resetInput();
    result.fired=snapshot()
  }
  const dest=nav.nearest(target(i===7?-27:29,i===7?15:-4),1);
  const ok=path(dest,true);
  result.moved=ok;result.transfer=snapshot();result.destination=dest;
  if(full){
    while(!m.ends&&s.time<860){
      if(u.dead){
        if(!result.spectate)result.spectate=[stamp(),m.follow()?.id];
        for(let j=0;j<500&&!m.ends;j++)m.step(.01);
        continue
      }
      if(p.hp<68&&!G.med&&canEdit())quickMed();
      if(!p.ammo[p.mode]&&p.reserve[p.mode]&&!p.reload)reload();
      const centre=m.next||m.circle;
      const to=nav.nearest(point9(centre.x+min(centre.r*.4,32)*cos(s.time*.06),centre.z+min(centre.r*.4,32)*sin(s.time*.06)));
      if(!G.med&&range(to,p.pos)>5)path(to,true);
      for(let k=0;k<95&&!u.dead&&!m.ends;k++)frame(true)
    }
  }
  Object.assign(result,{end:snapshot(),reason:u.reason,dead:u.dead,rank:u.rank,events:m.events,ending:m.result,summary:m.report(),drops:m.drops.map(d=>[d.eta,!!d.cache]),alive:m.alive().length});
  return result
}
