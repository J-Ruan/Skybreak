// Foot, track and hound clearances use the same volumes as the player.
function groundUnit(type,role='rifle'){
  return type===6?makeHound():type===4?makeInfantry(role):makeArmor()
}
const groundAI=(()=>{
  const builds=new Map();
  const loadouts={
    rifle: {speed:4.8,range:9,mag:8,burst:2,cycle:2.55,reload:2,aim:.72,spread:.025},
    heavy: {speed:3.5,range:13,mag:12,burst:3,cycle:3.2,reload:3.25,aim:.82,spread:.042},
    sniper:{speed:4.1,range:21,mag:3,burst:1,cycle:3.15,reload:2.45,aim:1.25,spread:.009},
    medic: {speed:4.9,range:11,mag:4,burst:1,cycle:2.65,reload:1.8,aim:.68,spread:.033},
    hound: {speed:7.3,range:3.2,mag:Infinity,burst:1,cycle:2,reload:1,aim:.46,spread:.056},
    tank:  {speed:2.85,range:12,mag:4,burst:1,cycle:3.6,reload:2.85,aim:1.14,spread:.022}
  };
  const bearing=(a,b)=>atan2(b.x-a.x,b.z-a.z);
  const wrap=a=>atan2(sin(a),cos(a));
  function graph(radius){
    if(!builds.has(radius))builds.set(radius,portGraph(radius));
    return builds.get(radius)
  }

  function init(e){
    const tank=e.type===5,hound=e.type===6,kit=hound?loadouts.hound:tank?loadouts.tank:loadouts[e.role]||loadouts.rifle;
    const radius=tank?1.26:hound?.38:.48,nav=graph(radius);
    const node=nav.nearest(e.pos,e.base,16);
    if(node){e.pos.x=node.x;e.pos.z=node.z;e.base=node.y;e.pos.y=e.base+(tank?1.03:hound?.59:1.22)}
    const phase=e.phase||0;
    e.facing??=bearing(e.pos,p.pos)+sin(phase)*.32;
    Object.assign(e,{reload:0,charge:0,stride:0,lean:0,crouch:0,alert:0,aimPitch:0,lookYaw:0,
      sprint:false,behavior:'巡逻',healing:null,aid:0,ammo:kit.mag});
    return e.ai={kit,nav,radius,tank,hound,route:[],mode:'',modeTime:0,memory:null,visible:false,
      sense:0,signal:0,plan:0,hide:0,medCooldown:0,fire:1.1+random()*.86,
      hp:e.hp,burst:0,interval:0,side:sin(phase)>=0?1:-1,lastSeen:-100,heard:-100,lock:null,
      patrol:sectors.indexOf(sectorAt(e.pos)),stuck:0,
      // Direct sight and radio messages carry distinct confidence and expiry.
      velocity:new V(),lastPosition:new V(),estimated:new V(),eye:new V(),probe:new V(),
      version:navVersion,press:0,pressAt:-10,duckUntil:0,resistUntil:0,review:0,
      wing:sin(phase)>=0?1:-1,order:'',moveEnd:0,laneUntil:0}

  }

  function alert(e,point,source){
    const b=e.ai||init(e);
    if(b.visible||e.age-b.lastSeen<.38)return;
    if(source==='sound'&&e.age-b.heard<.38)return;
    b.heard=e.age;
    if(!b.memory)b.plan=0;
    b.memory=point.clone();
    if(source==='sound'&&range(e.pos,point)>2.5){
      const uncertainty=min(2.35,.093*range(e.pos,point));
      b.memory.x+=sin(e.age+e.phase)*uncertainty;
      b.memory.z+=cos(e.age+e.phase)*uncertainty
    }

    b.source=source;e.alert=max(e.alert,source==='sound'?.57:.82)
  }
  function noise(point,radius,device=false){
    if(radius<=0||s.team||s.lab)return;
    for(const e of enemies){
      if(e.ai?.visible||range(e.pos,point)>radius)continue;
      // A fixed indoor receiver can attract an idle patrol on its own deck.
      // Do not displace a recent contact, or retarget aircraft through a roof.
      if(device&&(e.type!==4||e.hp<=0||e.hidden||abs(e.base-point.y)>1.5||
        e.alert>.55||e.ai?.memory||!clearLine(e.pos,point)))continue;
      if(e.type<4||e.type>6){
        e.track=point.clone();e.track.x+=sin(e.phase+e.age)*2;e.track.z+=cos(e.phase+e.age)*2;e.seenAt=e.age;continue
      }
      const d=range(e.pos,point);
      if(d<=radius*.58||clearLine(e.pos,point))alert(e,point,'sound')
    }
  }
  function eyes(e,b){
    const eye=b.eye.copy(e.pos);
    eye.y+=b.hound?.12:b.tank?.38:.485;
    eye.x+=.276*cos(e.facing)*e.lean;eye.z-=.276*sin(e.facing)*e.lean;
    return eye
  }
  function observe(e,b){
    const from=eyes(e,b),now=e.age,d=range(e.pos,p.eye);
    const angle=abs(wrap(bearing(from,p.eye)-e.facing-e.lookYaw));
    b.visible=(d<2.7||angle<1.09+.47*e.alert)&&d<climate.sight(from,p.eye,e.role==='sniper'?51:40)*(e.type!==4&&hasRole(5)?(jammed(e.pos)?.18:.75):1)*(unpowered()&&indoors(from)?.58:1)&&fleet.visible(from);
    if(!b.visible){
      // A side peek can run into a shipping container. Pull the head back
      // instead of continually breaking and restarting the same sight line.
      if(abs(e.lean)>.13)b.pullBack=now+2.7;
      if(now-max(b.lastSeen,b.heard)>8&&!b.route.length){b.memory=null}
      return
    }
    if(!b.memory)b.plan=0;
    const delta=now-b.lastSeen;
    if(delta>.001&&delta<.35){
      b.estimated.subVectors(p.eye,b.lastPosition).multiplyScalar(1/delta);
      b.estimated.y=0;b.velocity.lerp(b.estimated.clampLength(0,7.5),.55)
    }else b.velocity.set(0,0,0);
    b.lastPosition.copy(p.eye);b.lastSeen=now;b.source='visual';
    (b.memory||=new V()).copy(p.eye);
    if(!town.jam&&!jammed(e.pos)&&b.signal<=0){
      for(const other of enemies){
        if(other===e||jammed(other.pos)||other.type<4||other.type>6||range(other.pos,e.pos)>27)continue;
        squad.send(e,other,b.memory)
      }
      b.signal=1.27
    }
  }

  function plan(e,b,mode,point){
    const {nav}=b;
    const start=nav.nearest(e.pos,e.base),end=nav.nearest(point,point.y-(mode==='patrol'?0:1),16);
    const attack=['attack','flank','retreat'].includes(mode);
    const dir=bearing(e.pos,point);
    function score(v,d){
      const delta=range(v,point);
      const watch=b.probe.copy(v);watch.y+=b.hound?.59:b.tank?1.36:1.54;
      const open=clearLine(watch,point);
      watch.y=v.y+.76;
      const low=!b.tank&&open&&!clearLine(watch,point);
      const moving=b.order==='move'&&mode==='flank';
      const side=clamp((cos(dir)*(v.x-e.pos.x)-sin(dir)*(v.z-e.pos.z))*(moving?b.wing:b.side),-6,6);
      const crowded=enemies.some(q=>q!==e&&q.ai&&(q.pos.distanceToSquared(v)<5||q.ai.route.at(-1)===v));
      const cost=.71*d+abs(delta-b.kit.range)*.59+(crowded?8:0);
      if(mode==='retreat')return cost+(open&&!low?13:0)-min(9,delta)*.48;
      return cost+(open?0:9)-(low?4:0)-side*(moving?1.56:mode==='flank'?.94:.41)
    }
    b.route=nav.search(start,end,attack?score:null);
    if(b.route.length&&range(e.pos,b.route[0])<.55)b.route.shift()
  }
  function support(e,b,t){
    if(e.role!=='medic'||b.tank)return;
    if(e.healing&&(!enemies.includes(e.healing)||e.healing.hp>=e.healing.max||e.age>b.aidDeadline||e.hp<e.max*.28)){
      e.healing=null;e.aid=0;b.medCooldown=5;b.plan=0
    }
    if(!e.healing&&b.medCooldown<=0&&!e.reload&&e.hp>=e.max*.28){
      b.medCooldown=.45;
      let distance=13;
      for(const q of enemies){
        if(q===e||q.type!==4||q.hp>.67*q.max||enemies.some(a=>a.healing===q))continue;
        const d=range(q.pos,e.pos);
        if(d<distance){distance=d;e.healing=q}
      }
      if(e.healing){b.aidDeadline=e.age+5;b.plan=0;b.hide=0;hunt.record('assist',e)}
    }
    if(!e.healing)return;
    if(range(e.pos,e.healing.pos)>2.6||!clearLine(e.pos,e.healing.pos)){e.aid=0;return}
    e.aid+=t/1.6;
    if(e.aid>=1){
      const q=e.healing;
      q.hp=min(q.max,q.hp+round(q.max*.33));q.repaired=1;
      hunt.record('heal',e);e.healing=null;e.aid=0;b.medCooldown=11;b.plan=0
    }
  }
  function decide(e,b){
    const target=b.memory,d=target?range(e.pos,target):0;
    const contact=b.visible||e.age-b.lastSeen<.6;
    const ready=e.reload===0&&b.fire<.57;
    const old=b.mode;
    let mode,goal=target;
    // A patient who has made contact stays in reach until the medic
    // finishes or breaks off. Both sides can still be hit during care.
    b.receiving=e.type===4&&enemies.some(q=>q.healing===e&&q.aid>0);
    if(e.healing){
      mode='support';goal=e.healing.pos
    }else if(b.receiving){
      mode='treatment'
    }else if(b.hound&&target){
      mode=d>4.8||!b.visible||!clearLine(e.pos,target)?'pursuit':'attack'
    }else if(b.hide>0&&target){
      mode='retreat'
    }else if(!target&&b.post){
      mode='patrol';goal=b.post
    }else if(!target&&e.order){
      mode='patrol';goal=frontPatrol(e,b)
    }else if(!target){
      mode='patrol';
      const {nodes,patrol}=b.nav;
      if(!patrol){b.mode=mode;b.route.length=0;return}
      if(range(e.pos,nodes[b.patrol])<1.2||b.modeTime>14){
        const exits=sectors[b.patrol].exits;
        const match=exits.filter(n=>sectors[n].types.includes(e.code));
        const choices=match.length&&random()<.66?match:exits;
        b.patrol=choices[floor(random()*choices.length)];b.modeTime=0;b.plan=0
      }
      goal=nodes[b.patrol]
    }else if(e.age<b.duckUntil){
      mode='duck'
    }else if(e.age<b.laneUntil){
      mode='flank'
    }else if(b.visible&&ready&&e.crouch<.1&&!clearLine(e.pos,target)){
      mode='reposition'
    }else if(b.order==='move'&&e.age<b.moveEnd&&!e.charge&&!b.burst&&d>6){
      mode='flank'
    }else if(contact){
      if(d<b.kit.range*.51&&!ready&&!b.tank)mode='retreat';
      else if(!b.order&&e.role==='rifle'&&d>6&&(!ready||d>15)&&!e.charge)mode='flank';
      else mode='attack'
    }else mode='investigate';
    if(mode!==old){b.plan=0;b.modeTime=0;b.mode=mode}
    // Empty a path when the destination is reached. Hold low cover while
    // reloading, rather than switching between two neighbouring cover points.
    if(e.aid>0||b.receiving||!goal||mode==='duck'||(mode==='investigate'&&d<.8&&abs(e.pos.y-goal.y)<2)||(b.hound&&mode==='attack')||
       (mode==='attack'&&contact&&(e.charge>0||b.burst>0))||
       (mode==='retreat'&&!b.visible&&(!b.tank||d>b.kit.range))){
      b.route.length=0;return
    }
    if(mode==='attack'&&contact&&d<b.kit.range*1.36&&
       (ready||e.charge||b.tank||e.role==='sniper'||e.role==='heavy')){
      b.route.length=0;return
    }
    if(b.plan>0)return;
    if(mode==='patrol'&&(e.order||b.post)&&range(goal,e.pos)<.4){b.route.length=0;b.plan=.5;return}
    b.plan=mode==='pursuit'?.59:mode==='reposition'?1:mode==='support'?.72:mode==='investigate'?1.31:mode==='patrol'?4.1:2.62;
    plan(e,b,mode,goal)
  }
  function orient(e,b,t){
    const waypoint=b.route[0],observing=b.memory&&(b.visible||!waypoint||b.mode==='attack');
    const goal=e.aid?e.healing.pos:observing?b.memory:waypoint||b.memory;
    const sweep=sin(e.age*2.31+(e.phase||0));
    const searching=b.mode==='investigate'&&!waypoint;
    const looking=b.mode==='patrol'||searching;
    if(!searching)b.scanYaw=null;
    const dir=searching?(b.scanYaw??=e.facing):goal?bearing(e.pos,goal):e.facing;
    const turning=(b.tank?2.13:b.hound?7.8:5.45)*t;
    e.facing=wrap(e.facing+clamp(wrap(dir-e.facing+(looking?sweep*.54:0)),-turning,turning));
    const tilt=observing?atan2(b.memory.y-e.pos.y-.29,range(e.pos,b.memory)):0;
    e.aimPitch=damp(e.aimPitch,clamp(tilt,-.64,.92),10,t);
    const yaw=b.memory&&waypoint&&!b.visible?wrap(bearing(e.pos,b.memory)-e.facing):0;
    e.lookYaw=damp(e.lookYaw,looking?sweep*.6:clamp(yaw,-.48,.48),7,t)
  }
  function traverse(e,b,dt,t){
    const {route,nav}=b,at=e.pos;

    if(route.length&&range(at,route[0])<.085)route.shift();
    const to=route[0];
    const x=at.x,z=at.z;
    e.sprint=!!to&&!b.tank&&!e.charge&&!b.burst&&
      (b.hound||b.mode==='retreat'||b.mode==='support'||b.mode==='flank'||b.mode==='investigate');
    if(to){
      const distance=range(at,to)||.001;
      const scale=b.burst?.11:e.charge?.23:e.sprint?1.14:b.mode==='patrol'?.66:.82;
      const f=min(1,t*b.kit.speed*scale*(1-.39*e.crouch)/distance);
      at.x+=(to.x-at.x)*f;at.z+=(to.z-at.z)*f
    }
    // Overlapping patrols get asymmetric separation so a leading squad member
    // can exit a doorway. Collision against cover is always applied afterward.
    for(const q of enemies){
      if(q.type<4||q.type>6||q===e||abs(q.pos.y-at.y)>2)continue;
      const d=range(at,q.pos),space=b.radius+(q.ai?.radius||.48)+.26-d;
      if(space<=0)continue;
      const dx=d>.001?(at.x-q.pos.x)/d:b.side,dz=d>.001?(at.z-q.pos.z)/d:0;
      const n=t*space*(b.tank?.65:2.2);
      at.x+=(dx+dz*b.side*.35)*n;at.z+=(dz-dx*b.side*.35)*n
    }
    const d=range(at,p.pos);
    if(d<1.02&&d>.001&&abs(p.pos.y-e.base)<1.8){
      const n=min(dt*5,(1.02-d))/d;
      at.x+=(at.x-p.pos.x)*n;at.z+=(at.z-p.pos.z)*n
    }
    pushOut(at,b.radius+.012,e.base,b.hound?1.1:b.tank?2.1:1.92,true);
    const base=floorHeight(at,b.radius+.012,e.base,true);
    if(abs(base-e.base)>.26){at.x=x;at.z=z}else e.base=base;
    const move=hypot(at.x-x,at.z-z);
    e.stride+=move;
    if(to&&!b.tank&&!b.hound&&move>.001)
      Sound.stride(e.player||e,point9(x,z,e.base),point9(at.x,at.z,e.base),dt);
    b.stuck=to&&move<.41*t&&!e.charge?b.stuck+dt:0;
    if(b.stuck>.55){b.stuck=0;b.plan=0;b.side*=-1;b.route.length=0}
    if(b.hound)at.y=e.base+.59;
    else if(!b.tank){
      const rest=b.fire>.69||e.reload||b.hide>0;
      const still=!to&&!b.burst&&!e.charge;
      const low=e.age<b.duckUntil||still&&b.memory&&(e.aid||b.receiving||rest||e.role==='sniper'&&b.visible&&clearLine(b.probe.set(at.x,e.base+.76,at.z),b.memory));
      e.crouch=damp(e.crouch,low?1:0,10,dt);
      at.y=e.base+1.22-.46*e.crouch;
      e.lean=damp(e.lean,still&&b.visible&&!low&&b.memory&&e.age>(b.pullBack||0)?b.side*.72:0,8,dt)
    }else at.y=e.base+1.03
  }
  function fight(e,b,t){
    const {kit,memory}=b;
    if(e.reload){
      e.reload+=t/kit.reload;
      if(e.reload>=1){e.reload=0;e.ammo=kit.mag;b.plan=0}
      return
    }
    if(!memory||!b.visible||e.age<b.duckUntil||e.age<b.laneUntil||e.healing||b.receiving||b.hide>0||b.fire>0||e.alert<.86||
       b.hound&&range(e.pos,memory)>5||
       abs(wrap(bearing(e.pos,memory)-e.facing))>.34){
      e.charge=max(0,e.charge-t*4);b.burst=0;b.lock=null;return
    }
    if(!clearLine(e.pos,memory)&&!(s.driver&&fleet.visible(e.pos))){
      e.charge=0;b.burst=0;b.lock=null;return
    }
    if(e.type===4&&!b.burst&&b.mode==='flank'&&b.order==='move'&&b.route.length&&e.age<b.moveEnd)return;
    if(!b.burst){
      e.charge=min(1,e.charge+t/kit.aim);
      // A sniper's telegraph commits early, giving the player a real dodge window.
      if(e.charge>.73&&e.role==='sniper'&&!b.lock)b.lock=memory.clone();
      if(e.charge<1)return;
      b.burst=min(kit.burst,e.ammo);b.interval=0
    }
    b.interval-=t;
    if(b.interval>0)return;
    // Re-check the lane at release. A committed sniper may miss the
    // target or hit cover, but cannot snap to a different sight line.
    if(!s.driver&&!clearLine(eyes(e,b),p.eye)){
      b.visible=false;e.charge=b.burst=0;b.lock=null;b.plan=0;return
    }
    if(e.type===4&&squad.obstructed(e,b.lock||memory)){
      b.laneUntil=e.age+.86;b.plan=0;b.fire=.38;
      e.charge=b.burst=0;b.lock=null;return
    }
    const target=(b.lock||memory).clone();
    const dist=range(target,e.pos);
    const offset=dist*kit.spread*(s.level===0?1.65:s.level===2?.75:1);
    target.x+=(random()-.5)*offset*2;
    target.z+=(random()-.5)*offset*2;
    target.y-=.24;
    if(!b.lock)target.addScaledVector(b.velocity,min(.29,dist*.011));
    launch(e,b.lock||clearLine(e.pos,target)?target:memory.clone());
    e.charge=0;e.ammo--;b.burst--;
    b.interval=e.role==='heavy'?.142:.173;
    if(!b.burst){
      b.fire=kit.cycle*(.84+random()*.27);b.lock=null;b.side*=-1;b.plan=0;
      if(!e.ammo){e.reload=.001;b.hide=kit.reload*.75}
    }
  }
  function update(e,dt){
    const b=e.ai||init(e),t=dt*s.pace;
    if(e.age<b.stunUntil){
      b.visible=false;b.packet=null;b.sense=0;b.mode='stun';
      e.behavior='震荡';e.lookYaw=0;e.sprint=false;
      e.crouch=damp(e.crouch,1,12,dt);e.pos.y=e.base+1.22-.46*e.crouch;return
    }
    if(b.version!==navVersion){
      b.plan=b.sense=0;b.version=navVersion;b.route.length=0
    }
    b.plan-=dt;b.signal-=dt;b.fire-=t;b.hide-=t;b.medCooldown-=t;
    b.modeTime+=dt;
    e.repaired=max(0,(e.repaired||0)-dt);
    if((b.sense-=dt)<=0){b.sense=.091+.036*random();observe(e,b)}
    squad.think(e,b);
    if(!b.hound&&e.hp<b.hp&&e.hp<=.48*e.max&&!b.wounded){
      b.wounded=true;b.hide=b.tank?.97:1.72;b.plan=0;b.burst=0;
      if(b.memory&&!b.tank&&s.tactical&&e.age-b.lastSeen<1&&range(e.pos,b.memory)>5&&typeof deployEnemyDevice==='function'){
        const spot=e.pos.clone().lerp(b.memory,4.2/range(e.pos,b.memory));
        deployEnemyDevice(e,'smoke',spot)
      }
    }
    b.hp=e.hp;
    if(!b.tank&&!b.hound&&!b.thrown&&b.memory&&e.age>4&&s.tactical&&e.role==='rifle'&&
       e.age-b.lastSeen<1&&!b.visible&&range(e.pos,b.memory)>6&&range(e.pos,b.memory)<18&&
       typeof deployEnemyDevice==='function'){
      b.thrown=true;deployEnemyDevice(e,'grenade',b.memory.clone())
    }
    e.alert=b.visible?min(1,e.alert+t*3.13):max(b.memory?.54:0,e.alert-dt*.31);
    support(e,b,t);
    decide(e,b);
    orient(e,b,t);
    traverse(e,b,dt,t);
    fight(e,b,t);
    e.behavior=e.age<b.duckUntil?'受压':b.hound&&b.mode==='pursuit'?'追击':b.receiving?'包扎':e.aid?'治疗':e.healing?'救援':e.reload?'换弹':e.charge||b.burst?
      (e.role==='sniper'?'锁定':e.role==='heavy'?'压制':'瞄准'):
      e.age<b.laneUntil?'让出射线':b.mode==='attack'&&b.order==='cover'?'掩护':
      b.mode==='retreat'?'撤退':b.mode==='flank'?'包抄':b.mode==='patrol'?'巡逻':
      b.mode==='investigate'?(b.source==='lure'?'查探诱饵':b.source==='sound'?'侦听':b.source==='radio'?'支援':'搜索'):
      e.crouch>.5?'隐蔽':'警戒'
  }
  return {observe,init,traverse,update,noise,loadouts,graph,alert,invalidate:()=>builds.clear()}
})();
const groundNoise=(o,r)=>s.match?s.match.noise(o,r):groundAI.noise(o,r),groundThink=groundAI.update;
