// Ground patrols use two clearance graphs: boots can slip through passages too
// narrow for tracks. Nodes sit at crate corners and at the middle of low walls.
// Each edge is tested against the full expanded box, including diagonal moves.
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
    const cached=builds.get(radius);
    if(cached?.count===walls.length)return cached;
    const blocks=walls.map(b=>({
      x0:b.x-b.w-radius,x1:b.x+b.w+radius,
      z0:b.z-b.d-radius,z1:b.z+b.d+radius
    }));
    const nodes=[],limit=edge-radius;
    function usable(x,z){
      return abs(x)<=limit&&abs(z)<=limit&&!blocks.some(b=>x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)
    }
    function lane(a,b){
      const dx=1/(b.x-a.x||1e-10),dz=1/(b.z-a.z||1e-10);
      for(const r of blocks){
        const l=(r.x0-a.x)*dx,h=(r.x1-a.x)*dx;
        const near=max(0,min(l,h)),far=min(1,max(l,h));
        if(near>=far)continue;
        const u=(r.z0-a.z)*dz,v=(r.z1-a.z)*dz;
        if(max(near,min(u,v))<min(far,max(u,v)))return false
      }
      return true
    }
    function add(x,z){
      if(usable(x,z)&&!nodes.some(n=>abs(n.x-x)<.05&&abs(n.z-z)<.05))
        nodes.push(new V(x,0,z))
    }
    // Sweep all alleys in a repeatable order when contact is lost. Patrol points
    // are fixed map coordinates, never read from the hidden player's transform.
    for(const [x,z] of [[0,14],[16,10],[16,-6],[10,-15],[0,-18],[-13,-15],[-15,0],[-15,11],[-6,18],[0,0]])add(x,z);
    const patrol=nodes.length;
    for(const r of blocks){
      const l=r.x0-.11,h=r.x1+.11,u=r.z0-.11,v=r.z1+.11;
      for(const x of [l,h])for(const z of [u,v])add(x,z);
      if(h-l>v-u){add((l+h)/2,u);add((l+h)/2,v)}
      else{add(l,(u+v)/2);add(h,(u+v)/2)}
    }
    const edges=nodes.map(()=>[]);
    for(let i=0;i<nodes.length;i++)for(let j=0;j<i;j++){
      if(!lane(nodes[i],nodes[j]))continue;
      const d=range(nodes[i],nodes[j]);edges[i].push([j,d]);edges[j].push([i,d])
    }
    // Spawn only within the connected play area. Never relocate a living unit.
    const connected=new Set([0]);
    if(nodes.length)for(const i of connected)for(const [j] of edges[i])connected.add(j);
    const result={nodes,edges,connected,patrol,usable,lane,count:walls.length};
    builds.set(radius,result);
    return result
  }

  function init(e){
    const tank=e.type===5,hound=e.type===6,kit=hound?loadouts.hound:tank?loadouts.tank:loadouts[e.role]||loadouts.rifle;
    const radius=tank?1.26:hound?.38:.48,nav=graph(radius);
    if(nav.nodes.length&&(!nav.usable(e.pos.x,e.pos.z)||!nav.nodes.some((v,i)=>nav.connected.has(i)&&nav.lane(e.pos,v)))){
      let best=Infinity,where;
      for(const i of nav.connected){
        const v=nav.nodes[i],dist=range(e.pos,v);
        if(dist<best){best=dist;where=v}
      }
      e.pos.x=where.x;e.pos.z=where.z
    }
    const phase=e.phase||0;
    e.facing??=atan2(-e.pos.x,((s.wave===1)?14:0)-e.pos.z)+sin(phase)*.32;
    Object.assign(e,{reload:0,charge:0,stride:0,lean:0,crouch:0,alert:0,aimPitch:0,lookYaw:0,
      sprint:false,behavior:'巡逻',healing:null,aid:0,ammo:kit.mag});
    return e.ai={kit,nav,radius,tank,hound,route:[],mode:'',modeTime:0,memory:null,visible:false,
      sense:0,signal:0,plan:0,hide:0,medCooldown:0,fire:1.1+random()*.86,
      hp:e.hp,burst:0,interval:0,side:sin(phase)>=0?1:-1,lastSeen:-100,heard:-100,lock:null,
      patrol:floor(abs(phase*3+e.pos.z))%max(1,nav.patrol),stuck:0,
      // Direct sight and radio messages carry distinct confidence and expiry.
      velocity:new V(),lastPosition:new V(),estimated:new V(),eye:new V(),probe:new V(),
      distance:new Float32Array(nav.nodes.length),prev:new Int16Array(nav.nodes.length),visited:new Uint8Array(nav.nodes.length)}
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
      b.memory.x+=(random()*2-1)*uncertainty;
      b.memory.z+=(random()*2-1)*uncertainty
    }
    b.memory.y=max(.4,b.memory.y);
    b.source=source;e.alert=max(e.alert,source==='sound'?.57:.82)
  }
  function noise(point,radius){
    if(radius<=0)return;
    for(const e of enemies){
      if(e.type<4||e.type>6||e.ai?.visible||range(e.pos,point)>radius)continue;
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
    b.visible=(d<2.7||angle<1.09+.47*e.alert)&&d<(e.role==='sniper'?51:40)&&clearLine(from,p.eye);
    if(!b.visible){
      // A side peek can run into a shipping container. Pull the head back
      // instead of continually breaking and restarting the same sight line.
      if(abs(e.lean)>.13)b.pullBack=now+2.7;
      if(now-max(b.lastSeen,b.heard)>8){b.memory=null}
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
    if(b.signal<=0){
      for(const other of enemies){
        if(other===e||other.type<4||other.type>6||range(other.pos,e.pos)>27)continue;
        alert(other,b.memory,'radio')
      }
      b.signal=1.27
    }
  }

  // A single shortest-path tree supports scoring many candidate positions at
  // once. Plans are consumed over several seconds and never recomputed per frame.
  function plan(e,b,mode,point){
    const {nav,distance,prev,visited}=b,{nodes,edges,lane}=nav;
    const path=b.route;path.length=0;
    const approach=['support','patrol','investigate','pursuit','reposition'].includes(mode);
    const needLane=mode==='reposition'||mode==='pursuit';
    if(approach&&nav.usable(point.x,point.z)&&lane(e.pos,point)){
      path.push(point.clone());return
    }
    visited.fill(0);
    for(let i=0;i<nodes.length;i++){
      distance[i]=lane(e.pos,nodes[i])?range(e.pos,nodes[i]):Infinity;
      prev[i]=-1
    }
    let end=-1,score=Infinity;
    const hidden=mode==='retreat',limit=hidden?11:mode==='attack'?13:Infinity;
    const dir=bearing(e.pos,point),ideal=b.kit.range;
    for(let iter=0;iter<nodes.length;iter++){
      let i=-1,d=Infinity;
      for(let j=0;j<nodes.length;j++)if(!visited[j]&&distance[j]<d){d=distance[j];i=j}
      if(i<0||d>limit)break;
      visited[i]=1;
      for(const [j,w] of edges[i]){
        if(visited[j]||distance[j]<=d+w+.001)continue;
        distance[j]=d+w;prev[j]=i
      }
      const v=nodes[i],delta=range(v,point);
      const watch=b.probe.copy(v);watch.y=b.hound?.59:b.tank?1.03:1.22;
      let cost;
      if(approach){
        cost=delta*3+d*.22;
        if(mode==='investigate'&&clearLine(watch,point))cost-=4;
        if(needLane&&clearLine(watch,point)&&(!b.hound||delta<5))cost-=12;
        if(needLane&&d<.33)cost+=14
      }else{
        if(delta<3||d<1.2)continue;
        const open=clearLine(watch,point);
        watch.y=.76;
        const lowCover=!b.tank&&open&&!clearLine(watch,point);
        const lateral=cos(dir)*(v.x-e.pos.x)-sin(dir)*(v.z-e.pos.z);
        const side=clamp(lateral*b.side,-6,6);
        const crowded=enemies.some(q=>q!==e&&q.type>=4&&q.type<=6&&
          (range(q.pos,v)<2.2||q.ai?.route.at(-1)===v));
        // Hide when wounded. In combat favour a firing lane with nearby
        // cover and enough lateral separation from a friendly firing line.
        cost=d*.71+abs(delta-ideal)*.59+(crowded?8:0);
        if(hidden)cost+=(open&&!lowCover?13:0)-min(9,delta)*.48;
        else cost+=(open?0:9)-(lowCover?4:0)-side*(mode==='flank'?.94:.41);
      }
      if(cost<score){score=cost;end=i}
    }
    for(let k=end;k>=0;k=prev[k])path.unshift(nodes[k])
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
      if(e.healing){b.aidDeadline=e.age+5;b.plan=0;b.hide=0}
    }
    if(!e.healing)return;
    if(range(e.pos,e.healing.pos)>2.6||!clearLine(e.pos,e.healing.pos)){e.aid=0;return}
    e.aid+=t/1.6;
    if(e.aid>=1){
      const q=e.healing;
      q.hp=min(q.max,q.hp+round(q.max*.33));q.repaired=1;
      e.healing=null;e.aid=0;b.medCooldown=11;b.plan=0
    }
  }
  function decide(e,b){
    const target=b.memory,d=target?range(e.pos,target):0;
    const contact=b.visible||e.age-b.lastSeen<.6;
    const ready=e.reload===0&&b.fire<.57;
    const old=b.mode;
    let mode,goal=target;
    if(e.healing){
      mode='support';goal=e.healing.pos
    }else if(b.hound&&target){
      mode=d>4.8||!b.visible||!clearLine(e.pos,target)?'pursuit':'attack'
    }else if(b.hide>0&&target){
      mode='retreat'
    }else if(!target){
      mode='patrol';
      const {nodes,patrol}=b.nav;
      if(!patrol){b.mode=mode;b.route.length=0;return}
      if(range(e.pos,nodes[b.patrol])<1.2||b.modeTime>14){
        b.patrol=(b.patrol+1)%patrol;b.modeTime=0;b.plan=0
      }
      goal=nodes[b.patrol]
    }else if(b.visible&&ready&&e.crouch<.1&&!clearLine(e.pos,target)){
      mode='reposition'
    }else if(contact){
      if(d<b.kit.range*.51&&!ready&&!b.tank)mode='retreat';
      else if(e.role==='rifle'&&d>6&&(!ready||d>15)&&!e.charge)mode='flank';
      else mode='attack'
    }else mode='investigate';
    if(mode!==old){b.plan=0;b.modeTime=0;b.mode=mode}
    // Empty a path when the destination is reached. Hold low cover while
    // reloading, rather than switching between two neighbouring cover points.
    if(e.aid>0||!goal||(mode==='investigate'&&d<.8)||(b.hound&&mode==='attack')||
       (mode==='attack'&&contact&&(e.charge>0||b.burst>0))||
       (mode==='retreat'&&!b.visible&&(!b.tank||d>b.kit.range))){
      b.route.length=0;return
    }
    if(mode==='attack'&&contact&&d<b.kit.range*1.36&&
       (ready||e.charge||b.tank||e.role==='sniper'||e.role==='heavy')){
      b.route.length=0;return
    }
    if(b.plan>0)return;
    b.plan=mode==='pursuit'?.59:mode==='reposition'?1:mode==='support'?.72:mode==='investigate'?1.31:mode==='patrol'?4.1:2.62;
    plan(e,b,mode,goal)
  }
  function orient(e,b,t){
    const waypoint=b.route[0],observing=b.memory&&(b.visible||!waypoint||b.mode==='attack');
    const goal=e.aid?e.healing.pos:observing?b.memory:waypoint||b.memory;
    const sweep=sin(e.age*2.31+(e.phase||0));
    const looking=b.mode==='patrol'||b.mode==='investigate'&&!waypoint;
    const dir=goal?bearing(e.pos,goal):e.facing;
    const turning=(b.tank?2.13:b.hound?7.8:5.45)*t;
    e.facing=wrap(e.facing+clamp(wrap(dir-e.facing+(looking?sweep*.54:0)),-turning,turning));
    const tilt=observing?atan2(b.memory.y-e.pos.y-.29,range(e.pos,b.memory)):0;
    e.aimPitch=damp(e.aimPitch,clamp(tilt,-.64,.92),10,t);
    const yaw=b.memory&&waypoint&&!b.visible?wrap(bearing(e.pos,b.memory)-e.facing):0;
    e.lookYaw=damp(e.lookYaw,looking?sweep*.6:clamp(yaw,-.48,.48),7,t)
  }
  function traverse(e,b,dt,t){
    const {route,nav}=b,at=e.pos;
    if(route.length>1&&nav.lane(at,route[1]))route.shift();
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
      if(q.type<4||q.type>6||q===e)continue;
      const d=range(at,q.pos),space=b.radius+(q.ai?.radius||.48)+.26-d;
      if(space<=0)continue;
      const dx=d>.001?(at.x-q.pos.x)/d:b.side,dz=d>.001?(at.z-q.pos.z)/d:0;
      const n=t*space*(b.tank?.65:2.2);
      at.x+=(dx+dz*b.side*.35)*n;at.z+=(dz-dx*b.side*.35)*n
    }
    const d=range(at,p.pos);
    if(d<1.02&&d>.001&&p.pos.y<1.8){
      const n=min(dt*5,(1.02-d))/d;
      at.x+=(at.x-p.pos.x)*n;at.z+=(at.z-p.pos.z)*n
    }
    pushOut(at,b.radius+.012,0);
    const move=hypot(at.x-x,at.z-z);
    e.stride+=move;
    b.stuck=to&&move<.41*t&&!e.charge?b.stuck+dt:0;
    if(b.stuck>.55){b.stuck=0;b.plan=0;b.side*=-1;b.route.length=0}
    if(b.hound)at.y=.59;
    else if(!b.tank){
      const rest=b.fire>.69||e.reload||b.hide>0;
      const still=!to&&!b.burst&&!e.charge;
      const low=still&&b.memory&&(e.aid||rest||e.role==='sniper'&&b.visible&&clearLine(b.probe.set(at.x,.76,at.z),b.memory));
      e.crouch=damp(e.crouch,low?1:0,10,dt);
      at.y=1.22-.46*e.crouch;
      e.lean=damp(e.lean,still&&b.visible&&!low&&b.memory&&e.age>(b.pullBack||0)?b.side*.72:0,8,dt)
    }else at.y=1.03
  }
  function fight(e,b,t){
    const {kit,memory}=b;
    if(e.reload){
      e.reload+=t/kit.reload;
      if(e.reload>=1){e.reload=0;e.ammo=kit.mag;b.plan=0}
      return
    }
    if(!memory||!b.visible||e.healing||b.hide>0||b.fire>0||e.alert<.86||
       b.hound&&range(e.pos,memory)>5||
       abs(wrap(bearing(e.pos,memory)-e.facing))>.34){
      e.charge=max(0,e.charge-t*4);b.burst=0;b.lock=null;return
    }
    if(!clearLine(e.pos,memory)){
      e.charge=0;b.burst=0;b.lock=null;return
    }
    if(!b.burst){
      e.charge=min(1,e.charge+t/kit.aim);
      // A sniper's telegraph commits early, giving the player a real dodge window.
      if(e.charge>.73&&e.role==='sniper'&&!b.lock)b.lock=memory.clone();
      if(e.charge<1)return;
      b.burst=min(kit.burst,e.ammo);b.interval=0
    }
    b.interval-=t;
    if(b.interval>0)return;
    const target=(b.lock||memory).clone();
    const dist=range(target,e.pos);
    const offset=dist*kit.spread*(s.level===0?1.65:s.level===2?.75:1);
    target.x+=(random()-.5)*offset*2;
    target.z+=(random()-.5)*offset*2;
    target.y=max(target.y-.24,.35);
    if(!b.lock)target.addScaledVector(b.velocity,min(.29,dist*.011));
    launch(e,clearLine(e.pos,target)?target:memory.clone());
    e.charge=0;e.ammo--;b.burst--;
    b.interval=e.role==='heavy'?.142:.173;
    if(!b.burst){
      b.fire=kit.cycle*(.84+random()*.27);b.lock=null;b.side*=-1;b.plan=0;
      if(!e.ammo){e.reload=.001;b.hide=kit.reload*.75}
    }
  }
  function update(e,dt){
    const b=e.ai||init(e),t=dt*s.pace;
    b.plan-=dt;b.signal-=dt;b.fire-=t;b.hide-=t;b.medCooldown-=t;
    b.modeTime+=dt;
    e.repaired=max(0,(e.repaired||0)-dt);
    if((b.sense-=dt)<=0){b.sense=.091+.036*random();observe(e,b)}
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
    e.behavior=b.hound&&b.mode==='pursuit'?'追击':e.aid?'治疗':e.healing?'救援':e.reload?'换弹':e.charge||b.burst?
      (e.role==='sniper'?'锁定':e.role==='heavy'?'压制':'瞄准'):
      b.mode==='retreat'?'撤退':b.mode==='flank'?'包抄':b.mode==='patrol'?'巡逻':
      b.mode==='investigate'?(b.source==='sound'?'侦听':b.source==='radio'?'支援':'搜索'):
      e.crouch>.5?'隐蔽':'警戒'
  }
  return {update,noise,loadouts}
})();
const groundNoise=groundAI.noise,groundThink=groundAI.update;
