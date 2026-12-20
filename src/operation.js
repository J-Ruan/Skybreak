// New matches have no mission, wave, respawn queue or extraction inventory.
function begin9(mode,opts){
  const format=formats[mode],wide=mode==='royale',n=format.people.includes(opts.n)?opts.n:format.people.at(-1);
  const seed=opts.seed??crypto.getRandomValues(new Uint32Array(1))[0];
  const players=Array.from({length:n},(_,id)=>({id,name:teamNames[id]||'猎手 '+(id+1),life:0,side:wide?id:+(id>=5),
    pos:id?new V():p.pos,kills:0,damage:0,loss:0,deaths:0,dead:true,roll:0}));
  const me=players[0],m=s.match={format,wide,n,seed,players,me,practice:!!opts.practice||opts.seed!=null,feed:[],events:[],bodies:[],observe:0,sounds:[],soundSerial:0,
    life,hit,tick,step,draw,noise,close,finish,follow,gun,alive:()=>players.filter(u=>!u.dead),rnd:(i,k=0)=>portRand(Math.imul(seed,0x9e3779b9)^Math.imul(k,0x85ebca6b),i)};
  s.level=1;s.total=0;s.advance=false;s.registered=false;
  sortie.init(opts);initLoadout();movementInit();initGear();
  G.safe=[];G.bag.fill(null);
  atlas9(m);
  climate.reset(seed^915,wide?(m.practice&&opts.weather>=0?opts.weather:11):0);
  if(wide)royale9(m);else defuse9(m);
  document.body.classList.add('battle9');controls9(m);
  function gun(u,id,config={}){
    u.weapon=id;u.stats=derive(id,config);
    u.mag=u.stats.mag;u.stock=weaponSpec[id].reserve;u.reload=0;
    if(!u.id){
      const key=id===14?'side':'main';
      G.slots[key]=makeItem('w'+id,1,config);G.active=key;G.slots[key].rounds=u.mag;
      if(!wide||id===14)applyBag(G.bag,makeItem(caliber(id),wide?12:u.stock));
      refreshGear()
    }
  }
  function life(u,at,yaw,primary=null){
    u.pos.copy(at);
    Object.assign(u,{life:u.life+1,dead:false,hp:100,air:false,heal:0,sense:0,plan:0,path:[],memory:null,expire:0,until:0,focus:null,
      loud:-5,sound:0,heard:m.soundSerial,pulse:null,source:null,scan:null,reportAt:0,assignment:null,watch:null,
      alertUntil:0,late:false,blocked:0,blockedUntil:0,roleGoal:null,taskDelay:0,lastFire:-1,cover:null,checkRoute:0,goal:null,lod:0,fireAt:s.time+.4,hold:0,kg:0,bag:Array(18).fill(null),slots:{head:null,body:null,plate:null,main:null,side:null,second:null}});
    if(u.id){
      spawn('r',at.clone().add(new V(0,1.22,0)));
      u.actor=enemies.at(-1);Object.assign(u.actor,{hp:100,max:100,player:u,facing:PI-yaw,phase:u.id*2.3,stride:0,lean:0,alert:.4})
    }else{
      resetInput();movementInit();initLoadout();
      clearFeedback();Object.assign(p,{hp:100,yaw,pitch:-.034,ground:true,aim:0,reload:0,delay:0,swap:0,kick:0,heat:0,returnPitch:0,pain:0,safe:0,turn:0,lift:0,pulse:0,heal:0,dash:0,dashCD:0,cycle:0});
      p.eye.copy(at);p.eye.y+=1.72;p.vel.set(0,0,0);
      Object.assign(G,{bag:u.bag,slots:u.slots,active:'side',hit:null,med:null,boost:0});
      u.actor={type:4,player:u,pos:new V(),hp:100};syncMe()
    }
    m.bodies.push(u.actor);
    if(!wide){u.slots.head=makeItem('h1');u.slots.body=makeItem('v1')}
    gun(u,14);if(primary!=null)gun(u,primary,{sight:'dot'});
    if(!u.id)resetAmmo()
  }
  function syncMe(){
    const e=me.actor;
    me.hp=p.hp;e.hp=p.hp;e.pos.copy(p.pos).lerp(p.eye,.70);e.base=p.pos.y;e.facing=-p.yaw
  }
  function noise(o,r){
    if(!me.dead&&range(o,p.pos)<(s.driver?4:1.5))sound9(m,me,o,r,s.driver?'engine':r>15?'shot':'step')
  }
  function hit(u,k,power,zone,shot,why,origin,contact){
    if(!u||m.ends||!m.live||u.dead||u.air||k&&k.side===u.side||shot&&shot.attack.life!==k?.life)return;
    const pure=why==='圈外'||why==='坠落';
    const result=pure?{damage:power}:armorDamage(u.slots,power,zone);
    const n=min(u.hp,result.damage);
    if(k===me&&(n||result.absorbed)){
      acknowledge(shot,u.actor,n,zone==='头部',n>0&&u.hp-n<1e-7,result,contact?.through);
      if(contact)bodyEffect(contact,result.absorbed);
      if(!n)Sound.cue('ricochet')
    }
    if(!n)return;
    u.hp=max(0,u.hp-n);if(u.hp<1e-7)u.hp=0;
    const e=u.actor;e.hp=u.hp;e.flash=.12;
    const cause=why==='射击'?guns[shot.mode].name:why==='ram'?'车辆撞击':why==='blast'?'爆炸':why;
    if(k){
      k.damage+=n;
      if(!u.hp)k.kills++;
      if(!k.id){
        sortie.hit(e,n,!u.hp,zone==='头部',shot,why);s.damage+=n;Sound.cue(!e.hp?'kill':result.broken?'crack':result.absorbed?'ricochet':'hit')
      }
    }
    if(u===me){
      p.hp=u.hp;sortie.hurtBy(n,!u.hp,(k?.name||'')+' '+cause);p.pain=pure?.12:.46;refreshGear();
      incoming(pure||zone==='碰撞'?null:k?.pos||origin,pure?why:zone);
      if(!pure){cancelUse();Sound.cue('damage')}
    }
    if(u.hp)return;
    if(!u.id)Sound.reset();
    m.audit?.('death',u,cause,k?.id);u.dead=true;u.deaths++;u.time=s.time;u.reason=cause;e.hidden=true;
    if(!u.id){
      p.aim=0;p.pitch=0;s.run.deaths++;resetInput();G.med=null;
      if(s.driver){s.driver.speed=0;fleet.leave();s.driver=null;document.body.classList.remove('driving')}
      m.observe=0
    }else e.model.visible=e.shadow.visible=false;
    m.events.push([round(s.time*1000),u.id,k?.id??-1,cause,round(u.pos.x),round(u.pos.z),u.life]);
    if(!wide||!u.id||k===me||range(me.pos,u.pos)<60)m.feed.unshift([s.time,(k?.name||'')+'  ['+cause+']  '+u.name]);
    m.death(u)
  }
  function follow(next=false){
    const valid=players.filter(u=>u.id&&!u.dead&&(wide||u.side===0));
    const i=valid.findIndex(u=>u.id===m.observe);
    const u=valid[i<0?0:(i+(next?1:0))%valid.length];m.observe=u?.id||0;
    return u
  }
  let clock=0,brain=0;
  function tick(dt){
    clock+=dt;
    while(clock>=.01-1e-9&&!m.ends){clock-=.01;step(.01)}
  }
  function step(dt){
    if(m.ends)return;
    const carry=p.delay>0?max(0,dt-p.delay):0;
    s.time+=dt;
    for(const k of ['marker','penTime','msgT'])s[k]=max(0,s[k]-dt);
    for(const k of ['safe','dashCD','dash','pulse','delay','pain','heal'])p[k]=max(0,p[k]-dt);
    climate.step(dt);portDamage.tick();
    if(!me.dead){
      sortie.trace();
      if(m.live&&!me.air){
        if(wide)fleet.tick(dt);
        if(!s.driver&&!s.board){
          useTick(dt);tickMagazine(dt);walk(dt);aimHelp(dt);updateHandling(dt);
          if(!me.dead&&!input.use)trigger(dt,carry)
        }
      }
      syncMe()
    }
    p.shot=false;
    if(m.live){
      if((brain+=dt)>=.05-1e-7){
        m.coordinate?.();
        for(const u of players)if(u.id&&!u.dead&&!u.air)think9(m,u,brain);
        brain=0
      }
      if(flights.length)rounds(dt)
    }
    m.rules(dt);
    if(!wide)m.door=null;
    if(!wide&&!me.dead&&m.live&&!me.air&&!s.driver){
      const d=m.world.doors.find(d=>range(d.b,p.pos)<2.6&&p.pos.y<2);
      m.door=d;
      if(d&&input.use&&!m.used&&!m.held)m.world.action(d)
    }
    m.held=!!input.use;
    impacts.tick(dt);updateEffects(dt)
  }
  function draw(){
    const target=me.dead&&follow();
    if(target){
      const e=target.actor;
      camera.position.copy(e.pos);camera.position.y=e.base+1.65;
      camera.rotation.set(-.06,PI+e.facing,0,'YXZ')
    }
    camera.updateMatrixWorld();
    for(const u of players)if(u.id){
      const e=u.actor;
      e.model.visible=u!==target&&u.air!==1&&!u.dead&&camera.position.distanceToSquared(e.pos)>1.6&&range(camera.position,e.pos)<(wide?165:140);
      e.shadow.visible=e.model.visible&&!u.air
    }
    m.world.draw();m.art()
  }
  function finish(result){
    if(m.ends)return;
    Sound.reset();m.ends=true;m.live=false;m.result=result;
    const saved=m.saved=sortie.finish(result);
    if(!saved)return dossier.retry();
    finishPanel(format.name+' · '+result,results9(saved)+(saved.practice?'<p>练习 · 不计入档案</p>':dossier.summary(saved))+btn('menu','返回基地',true))
  }
  function close(){
    m.sounds.length=0;m.world?.close();document.body.classList.remove('battle9');$('#commands9')?.remove();$('#roadSign').hidden=true
  }
}

// Clues contain observations only. Sound is placed on a coarse grid at emission,
// never reconstructed from a moving actor when a listener next thinks.
function sound9(m,u,o,r,kind){
  u.loud=s.time;u.sound=r;
  u.pulse={id:++m.soundSerial,actor:u.id,life:u.life,at:s.time,pos:point9(round(o.x/4)*4,round(o.z/4)*4),r,kind};
  // Freeze hearing while the sound exists. 32 listeners fit in a bitset.
  // A wall lowers confidence, without cutting the legal hearing radius.
  const a=u.pulse,radius=r*(1-s.climate.rain*.4);
  a.listeners=a.muffled=0;
  for(const v of m.players){
    if(!v.id||v.dead||v.air||v.side===u.side||range(o,v.pos)>=radius)continue;
    const bit=1<<v.id;
    a.listeners|=bit;
    if(!lineOfFire(u.actor.pos,v.actor.pos))a.muffled|=bit
  }
  m.sounds.push(a);
  // Retain one slow (540 + 44 ms) scan plus one 50 ms brain tick.
  while(m.sounds.length>128||s.time-m.sounds[0].at>.66)m.sounds.shift()
}
function clue9(m,u,pos,source,confidence,ttl,when=s.time){
  if(source!=='sight'&&u.expire>s.time&&u.confidence*(u.expire-s.time)/u.ttl>confidence)return;
  const changed=u.source!==source||!u.memory||range(u.memory,pos)>3;
  u.memory=pos.clone();u.source=source;u.confidence=confidence;u.ttl=ttl;
  u.confirmed=when;u.expire=when+ttl;
  if(changed){
    u.plan=0;
    m.audit?.('clue',u,source,confidence,when,u.expire)
  }
}
function sight9(m,u,v){
  const eye=u.actor.pos,dest=v===m.me&&s.driver?p.eye:v.actor.pos;
  if(v.dead||v.air||range(eye,dest)>climate.sight(eye,dest,m.wide?72:66))return false;
  const dir=dest.clone().sub(eye),len=dir.length();
  return freeRay(eye,dir.normalize(),len,v===m.me?s.driver:null)>=len-.04
}
function sense9(m,u,rand){
  const e=u.actor,old=u.focus;
  if(old&&!sight9(m,u,old)){
    u.focus=null;u.plan=0;m.audit?.('lost',u)
  }
  if(u.memory&&u.expire<=s.time){
    m.audit?.('expire',u,u.source);
    u.source=u.memory=null;u.plan=0
  }
  if(s.time<u.sense)return;
  u.scan=s.time;
  u.sense=s.time+[.135,.28,.54][u.lod]+rand()*.044;
  let dist=Infinity,target;
  if(u.heard!==m.soundSerial){
    for(const a of m.sounds){
      if(a.id<=u.heard||s.time-a.at>.66)continue;
      const v=m.players[a.actor];
      if(v.side===u.side||v.life!==a.life||v.dead)continue;
      if(!u.dead&&!u.air&&(a.listeners&(1<<u.id))){
        m.audit?.('heard',u,a.id,a.kind,a.pos.toArray(),a.at);
        clue9(m,u,a.pos,a.kind,(a.muffled&(1<<u.id))?.32:.46,2.5,a.at)
      }
    }
    u.heard=m.soundSerial
  }
  for(const v of m.players){
    if(v.side===u.side)continue;
    if(v.dead||v.air)continue;
    const x=v.pos.x-u.pos.x,z=v.pos.z-u.pos.z,d=sqrt(x*x+z*z);
    if(d>=dist||d>104||d>=6&&x*sin(e.facing)+z*cos(e.facing)<=d*.18)continue;
    if(sight9(m,u,v)){target=v;dist=d}
  }
  if(target){
    if(target!==u.focus){
      u.fireAt=max(u.fireAt,s.time+.21+rand()*.25);
      m.audit?.('acquire',u,target.id,u.fireAt)
    }
    clue9(m,u,target.pos,'sight',1,2.45);
    u.height=target===m.me?p.eye.y-p.pos.y-.42:1.22;
    if(!m.wide&&(!u.reportAt||s.time>=u.reportAt)){
      u.reportAt=s.time+.58;
      for(const v of m.players)if(v.id&&!v.dead&&v!==u&&v.side===u.side&&!v.focus)
        clue9(m,v,u.memory,'squad',.72,1.8)
    }
  }
  u.focus=target
}
function routeTime9(from,path,speed,reach=0){
  if(!path.length)return Infinity;
  let d=0;
  for(const q of path){d+=range(from,q);from=q}
  return max(0,d-reach)/speed
}
function think9(m,u,dt){
  const e=u.actor,nav=m.world.nav,rand=()=>m.rnd(++u.roll,9457+u.id*787);
  const proximity=range(p.pos,u.pos);
  // Only audiovisual LOD uses camera distance. Idle survival bots use their own alert state.
  u.lod=!m.wide||u.focus||u.expire>s.time?0:u.urgent||u.hp<65?1:2;
  e.flash=max(0,e.flash-dt);e.age+=dt;
  sense9(m,u,rand);
  const target=u.focus,aim=u.expire>s.time?u.memory:null;
  if(!u.mag&&u.stock){
    const g=u.stats;
    if(!u.reload){u.reload=s.time+g.load;u.plan=0;Sound.spot('reload',e.pos,'slide',.32,1,u)}
    if(u.reload<=s.time){
      Sound.spot('ready',e.pos,'metal',.31,1.19,u);
      u.mag=min(g.mag,u.stock);u.stock-=u.mag;u.reload=0;
      if(m.wide){
        let need=u.mag;
        for(const [i,o] of u.bag.entries())if(o?.key===caliber(u.weapon)&&need){const n=min(need,o.n);need-=n;o.n-=n;if(!o.n)u.bag[i]=null}
        (u.weapon===14?u.slots.side:u.slots.main).rounds=u.mag;m.weigh(u)
      }
    }
  }
  if(!u.mag&&!u.stock&&u.weapon!==14)m.fallback(u);
  const g=u.stats; // after fallback, snapshot exactly the weapon being debited
  if(target&&aim&&!u.hold&&!u.heal&&s.time>=u.fireAt&&u.mag){
    const origin=e.pos.clone(),delta=aim.clone().sub(origin);
    delta.y+=u.height;
    const d=delta.length(),axis=delta.normalize();
    if(freeRay(origin,axis,d,target===m.me?s.driver:null)>=d-.1){
      const shot={mode:u.weapon,gun:g,attack:attackOf(u),damage:1};
      const spread=(m.wide?.034:.051)+g.spread*.24;
      for(let i=0;i<g.pellets;i++){
        const vel=axis.clone().add(new V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(spread)).normalize().multiplyScalar(weaponSpec[u.weapon].speed);
        flights.push({pos:origin.clone(),out:origin,vel,d:0,power:1,shot,tracer:i===0&&proximity<80,assist:false})
      }
      u.mag--;if(m.wide){(u.weapon===14?u.slots.side:u.slots.main).rounds=u.mag;m.weigh(u)}u.fireAt=s.time+max(.13,60/(g.rpm||dialRPM(g)))+(u.mag%4?0:.31);e.flash=.11;
      u.lastFire=s.time;sound9(m,u,u.pos,g.noise,'shot');Sound.fire(shot,origin,u)
    }
  }
  if(s.time>=u.plan||u.version!==navVersion&&(!m.wide||s.time>=u.replan)){
    u.plan=s.time+[.55,.87,1.54][u.lod]+rand()*.22;u.replan=s.time+.64;u.version=navVersion;
    let goal=m.goal(u,rand);
    if(target&&aim&&!u.urgent&&(!m.wide||u.intent!=='shelter')&&u.mag&&range(aim,u.pos)<26&&!u.hold){
      // Hold an established firing lane. Continue to cover if the lane is occupied.
      const crowded=!m.wide&&m.players.some(v=>v!==u&&!v.dead&&v.side===u.side&&range(u.pos,v.pos)<1.25);
      if(!crowded)goal=null
    }
    if(aim&&u.reload&&!u.urgent){
      for(let i=0;i<6;i++){
        const q=nav.nearest(point9(u.pos.x+rand()*12-6,u.pos.z+rand()*12-6));
        if(q&&!lineOfFire(q.clone().add(new V(0,1.3,0)),aim.clone().add(new V(0,1.3,0)))){goal=q;break}
      }
    }
    if(!goal||range(u.pos,goal)<.32&&abs(u.pos.y-goal.y)<1)u.path=[];
    else if(!u.path.length||!u.goal||range(u.goal,goal)>1.3||abs(u.goal.y-goal.y)>1.3||u.pathRev!==navVersion){
      u.goal=goal.clone();u.path=m.wide?islandRoute5(m.world,u.pos,goal):nav.path(u.pos,goal);u.pathRev=navVersion;
      m.audit?.('path',u,goal.x,goal.z,u.path.length,navVersion);
      if(!u.path.length){u.blockedUntil=s.time+1;m.reassign=true}
    }
  }
  const waypoint=u.path[0],look=aim||waypoint||u.watch;
  if(look)e.facing=atan2(look.x-u.pos.x,look.z-u.pos.z);
  if(!look)e.facing=m.wide?e.phase+s.time*.36:m.armed?atan2(m.bomb.pos.x-u.pos.x,m.bomb.pos.z-u.pos.z):m.attack===u.side?PI:0;
  e.alert=target?1:.4;
  if(waypoint&&!u.hold&&!u.heal){
    const length=range(u.pos,waypoint),distance=min(length,dt*(u.urgent?5.52:4.48)*(u.drag||1));
    const before=u.pos.clone();
    if(length)u.pos.lerp(waypoint,distance/length);
    if(m.wide){
      u.pos.y=before.y;
      pushOut(u.pos,.4,before.y,1.9,true);
      u.pos.y=floorHeight(u.pos,.4,before.y,true)
    }else pushOut(u.pos,.4,u.pos.y);
    if(range(u.pos,waypoint)<.08)u.path.shift();
    if(range(before,u.pos)<.012&&length>.2){
      u.path=[];u.plan=s.time+.23;
      if(++u.blocked>=2){
        u.blockedUntil=s.time+1.2;m.reassign=true;
        m.audit?.('blocked',u,navVersion);u.blocked=0
      }
    }else u.blocked=0
    Sound.stride(u,before,u.pos,dt);
    e.stride+=distance*2.33;
    if(u.loud<s.time-.4){sound9(m,u,u.pos,13,'step')}
  }
  e.ammo=u.mag;e.reload=u.reload?clamp(1-(u.reload-s.time)/u.stats.load):0;
  e.base=u.pos.y;e.pos.copy(u.pos);e.pos.y+=1.22
}
