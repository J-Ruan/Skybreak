// All motion here is cosmetic. No offsets feed back into p.eye, spread or AI.
// Duration, first cant, roll through, yaw, receiver lift, longitudinal travel,
// turn point and impulse roll. Indexed exactly like arsenalRows, including K9.
const handlingCards=[
  [2.28,-.61,1.51,.04, .037, .07,.41,-.30], // P90, rotate the top feed into view
  [2.52,-.24,1.05,.12,-.012,.04,.49, .43],
  [2.64,-.38,1.24,.02, .014,.02,.55, .92],
  [2.39,-.27,1.10,.09, .008,.07,.42,-.54],
  [2.94,-.45, .86,.08,-.012,-.08,.56,.71],
  [2.33,-.34,1.35,.14, .01, .04,.45,-.59],
  [2.62,-.52,1.23,.06, .018,.01,.5, .85],
  [2.75,-.18, .95,.09, .042,-.06,.44,-.82], // AA12, keep drum clear
  [1.98,-.63,1.72,.19, .025,.14,.39, .35],
  [3.08,-.20, .78,-.04,-.026,-.14,.56,-1],
  [2.84,-.27,1.04,.08,-.025,-.08,.43,.78],
  [3.06,-.32, .73,.04,-.024,-.14,.55,.97],
  [2.93,-.11,-.58,.12,-.016,-.10,.5,-.74], // left feed
  [2.82,-.47, .97,.02,-.018,-.09,.43,.68],
  [1.86,-.66,1.59,.25, .026,.18,.38,-.47]
];
const combatDefaults=Object.freeze({motion:.7,trauma:.65,edgeBlur:false,flyby:true});
const combatMotion=()=>pref.shake?pref.motion:0;
const crossfire=(()=>{
  const pose={lean:0,step:0,breath:0,stress:0,heat:0},blur=document.getElementById('edgeBlur');
  let lastBlur=0;
  function reset(){
    Object.assign(pose,{epoch:(pose.epoch||0)+1,lean:0,x:0,z:0,sway:0,stop:0,step:0,rise:0,recover:0,breath:0,stress:0,heat:0,shot:null});
    s.nearPass=null;
    cases.clear();
    soften(0)
  }
  // Chase measured ground velocity in world space. Turning on the spot,
  // pushing against a wall and stopping from a sprint behave differently.
  function tick(dt,gun,oldY,settled){
    const m=gun.weight/(s.tactical?max(.6,G.drag):1);
    const vx=clamp(p.vel.x,-9,9),vz=clamp(p.vel.z,-9,9);
    pose.x=damp(pose.x,vx,9/m,dt);pose.z=damp(pose.z,vz,9/m,dt);
    const dx=pose.x-vx,dz=pose.z-vz;
    pose.sway=damp(pose.sway,clamp((dx*cos(p.yaw)+dz*sin(p.yaw))/5,-1,1),22,dt);
    pose.stop=damp(pose.stop,clamp((dx*sin(p.yaw)-dz*cos(p.yaw))/6,-1,1),23,dt);
    const dy=p.pos.y-oldY;
    pose.rise=damp(pose.rise,0,15/m,dt);
    if(settled&&p.ground&&abs(dy)<.28)pose.rise=clamp(pose.rise+dy,-.2,.2);
    pose.recover=damp(pose.recover,p.slide||p.vault?1:0,13/m,dt);
    pose.step=p.step;
    pose.lean=damp(pose.lean,p.lean,22/m,dt);
    pose.stress=damp(pose.stress,max(p.exhausted?1:0,clamp((40-p.hp)/35)),3,dt);
    pose.breath+=dt*(2.04+pose.stress*1.81+p.sprint*.64);
    pose.heat=pose.shot===p.mode?max(0,pose.heat-dt*.4):0;
    cases.tick(dt)
  }
  function fire(mode){
    pose.shot=mode;
    pose.heat=min(1,pose.heat+(guns[mode].heavy?.112:guns[mode].scope?.5:.149));
    cases.schedule(mode)
  }
  function soften(amount){
    const n=round(clamp(amount)*8);
    if(lastBlur===n)return;
    lastBlur=n;blur.hidden=!n;blur.style.opacity=n/8
  }
  function frame(){
    const live=state==='play'&&!s.driver&&!s.team?.me.dead&&!s.match?.me.dead&&!s.match?.me.air;
    soften(live&&pref.edgeBlur?(1-p.aim)*max(p.sprint*.66,p.slide?1:0,abs(p.turn)*.56):0);
    cases.draw(live)
  }
  // Record the side of closest approach, never the attacker's bearing.
  function pass(at){
    if(!pref.flyby||p.hp<=0||s.driver||s.team?.me.dead||s.match?.me.dead)return;
    const dx=at.x-p.eye.x,dz=at.z-p.eye.z;
    const side=dx*cos(p.yaw)+dz*sin(p.yaw),height=at.y-p.eye.y;
    const gap=hypot(dx,height,dz);
    if(gap>=1.38||s.nearPass?.until>s.time+.16&&gap>=s.nearPass.gap)return;
    s.nearPass={angle:atan2(side,height),gap,until:s.time+.31}
  }
  return {pose,reset,tick,fire,frame,pass}
})();

// Same deck classification for footsteps and brass. The cases do not
// create gameplay sounds, inventory items or collision geometry.
function floorSound(at,room=indoors(at)){
  if(s.match?.wide&&!room&&!s.match.world.paths.some(([x,z,w,d])=>abs(at.x-x)<w/2&&abs(at.z-z)<d/2))return 'grass';
  if(!room&&s.climate?.wet>.32)return 'bootWet';
  return at.y<-.01||at.y>.15&&!room||!s.match&&sectorAt(at)===sectors[8]?'bootMetal':'bootDry'
}
const cases=(()=>{
  const pool=Array.from({length:36},()=>({at:new V(),dir:new V(),life:0}));
  let mesh,index=0,pending=null,last=-1,serial=0;
  let obj;
  const gold=new T.Color(0xd8a451),red=new T.Color(0x9e3831);
  function clear(){
    for(const q of pool)q.life=0;
    if(mesh)mesh.visible=false;
    pending=null;last=-1;serial=index=0
  }
  function schedule(id){
    if(id===10)pending={time:s.time+p.cycle*.29,shot:s.lastDischarge};
    else eject(id)
  }
  function eject(id){
    const q=pool[index++%pool.length],n=++serial*.61803399%1;
    const down=id===0;
    q.dir.copy(sideVec()).multiplyScalar(p.shoulder);
    q.at.copy(p.eye);q.at.y-=min(p.eye.y-p.pos.y-.085,down?.34:.19);
    const limit=freeRay(q.at,q.dir,2.35);
    q.limit=max(0,limit-.05);q.x=0;
    q.speed=down?.18:1.66+n*.92;q.vy=down?-1.58:1.1+n*.82;
    q.length=id===7?.075:guns[id].scope?.082:guns[id].heavy?.068:down||id===8||id===14?.035:.055;
    q.life=3.6;q.age=0;q.id=id;q.hops=0;q.spin=n*tau;
    q.floor=floorHeight(q.at,.01)
  }
  function impact(q){
    const kind=floorSound(q.at),soft=kind==='grass'||kind==='bootWet',hull=q.id===7;
    if(s.time-last>.094){
      const sample=hull?'step':kind==='grass'?'cloth':kind==='bootMetal'?'plink8':'brass';
      const gain=(soft?.038:.079)*(q.hops?.34:1);
      Sound.spot('casing',q.at,sample,gain,(hull?1.3:soft?.74:.95)+q.spin*.025,null,17);
      last=s.time
    }
    q.hops+=soft||hull?2:1;q.speed*=.35;q.vy*=-.27
  }
  function tick(dt){
    if(pending){
      if(p.mode!==10||p.swap||p.reload||pending.shot!==s.lastDischarge||s.time>pending.time+.15)pending=null;
      else if(s.time>=pending.time){eject(10);pending=null}
    }
    for(const q of pool)if(q.life>0){
      q.life-=dt;
      if(q.hops>=2)continue;
      const dx=min(q.limit-q.x,q.speed*dt);
      q.at.addScaledVector(q.dir,dx);q.x+=dx;q.age+=dt;
      q.vy-=13*dt;q.at.y+=q.vy*dt;
      if(q.at.y<=q.floor+.012){
        q.floor=floorHeight(q.at,.01,q.floor+.01);
        if(q.at.y>q.floor+.012)continue;
        q.at.y=q.floor+.012;impact(q)
      }
    }
  }
  function draw(live){
    let count=0;
    if(live)for(const q of pool)if(q.life>0&&q.age>.22&&q.at.distanceToSquared(p.eye)<144){
      if(!mesh){
        obj=sceneryObjects(()=>new T.Object3D());
        mesh=sceneryObjects(()=>new T.InstancedMesh(new T.CylinderGeometry(.166,.185,1,7),new T.MeshStandardMaterial({roughness:.38,metalness:.58}),pool.length));
        mesh.frustumCulled=false;mesh.name='spent-brass'
      }
      obj.position.copy(q.at);
      obj.rotation.set(q.hops>=2?0:q.age*21,q.spin+q.age*12,q.hops>=2?PI/2:q.age*33);
      obj.scale.setScalar(q.length*min(1,q.life*4));obj.updateMatrix();
      mesh.setColorAt(count,q.id===7?red:gold);
      mesh.setMatrixAt(count++,obj.matrix)
    }
    if(!mesh)return;
    mesh.visible=count>0;
    if(count){
      if(mesh.parent!==scene)scene.add(mesh);
      mesh.count=count;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
    }
  }
  return {tick,clear,schedule,draw}
})();
