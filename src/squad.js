// Short-lived, local decisions for the port AI. This layer never reads the
// player's position. A radio packet and a search point are detached snapshots.
const squad=(()=>{
  const offline=e=>town.jam||jammed(e.pos);
  const active=e=>e.type===4&&e.hp>0&&!e.hidden;
  const linked=(e,q)=>q!==e&&active(q)&&q.ai&&abs(e.base-q.base)<2&&
    e.pos.distanceToSquared(q.pos)<20*20&&!offline(q);
  function send(e,q,point){
    if(offline(e)||offline(q)||q.age<q.ai?.stunUntil||q.hp<=0||q.hidden)return;
    const b=q.ai||groundAI.init(q);
    if(b.visible||b.packet)return;
    const delay=(e.code==='a'||e.code==='c'?.27:.52)+.007*range(e.pos,q.pos);
    b.packet={stamp:s.time,due:s.time+delay,point:point.clone(),from:e}
  }
  function receive(e,b){
    const note=b.packet;
    if(!note)return;
    const q=note.from;
    if(b.visible||offline(e)||offline(q)||q.hp<=0||!enemies.includes(q)||
       e.age-max(b.lastSeen,b.heard)<s.time-note.stamp){
      b.packet=null;return
    }
    if(s.time<note.due)return;
    b.packet=null;
    if(s.time-note.due<.25&&range(e.pos,q.pos)<29)groundAI.alert(e,note.point,'radio')
  }
  // Select an overwatch position and a single mover among nearby infantry.
  // A reload, injury or jammer releases the assignment at the next check.
  function assign(e,b){
    if(!active(e)||!b.memory||offline(e))return '';
    let cover,runner,rank=-1,best=Infinity;
    for(const q of enemies){
      if(q!==e&&!linked(e,q))continue;
      const a=q.ai;
      if(!a?.memory||a.receiving||a.hide>0||q.healing||q.reload||q.age<a.duckUntil||q.age<a.stunUntil||
         a.memory.distanceToSquared(b.memory)>49)continue;
      if(a.visible){
        const score=({h:7,s:6,d:5,c:4,r:3,a:2}[q.code]||1)+(a.fire<=.7?.5:0);
        if(score>rank){rank=score;cover=q}
      }
    }
    if(!cover)return '';
    for(const q of enemies){
      if(q===cover||q!==e&&!linked(e,q)||!['r','a','c'].includes(q.code))continue;
      const a=q.ai;
      if(!a?.memory||a.receiving||a.hide>0||q.healing||q.reload||q.age<a.duckUntil||q.age<a.stunUntil||
          a.memory.distanceToSquared(b.memory)>49)continue;
      const d=range(q.pos,a.memory);
      if(d>6&&d<26&&d<best){best=d;runner=q}
    }
    if(!runner)return '';
    if(e===cover)return 'cover';
    if(e!==runner)return 'hold';
    // Advance on the side already occupied; do not cross the support gun.
    const u=b.memory.x-cover.pos.x,v=b.memory.z-cover.pos.z;
    const side=(e.pos.x-cover.pos.x)*v-(e.pos.z-cover.pos.z)*u;
    if(abs(side)>.1)b.wing=side>0?1:-1;
    return 'move'
  }
  function think(e,b){
    receive(e,b);
    if(e.type!==4)return;
    if(e.age>=b.review||b.order&&offline(e)){
      const next=assign(e,b);
      b.review=e.age+.36;
      if(next!==b.order){
        b.plan=0;b.order=next;
        if(next==='move')b.moveEnd=e.age+1.48;
      }
    }
    // Stop at the last credible contact, scan across it, then give up.
    // A path which became unreachable must not preserve perfect memory.
    if(b.memory&&!b.visible&&e.age-max(b.lastSeen,b.heard)>8){
      b.memory=null;b.route.length=0;b.order='';b.plan=0;b.source='';
      b.velocity.set(0,0,0);b.lock=null;b.burst=0
    }
    if(e.hp<b.hp&&e.healing){
      e.healing=null;e.aid=0;b.medCooldown=3;b.plan=0;
      hunt.record('interrupt',e)
    }
  }
  // Swept capsule around a real projectile segment. A shotgun discharges
  // once, and misses across a solid divider cannot induce a flinch.
  function pass(f,dir,length){
    if(!f.tracer||s.match||s.team||s.lab||s.raid?.lesson||length<=0)return;
    for(const e of enemies){
      const b=e.ai;
      if(!active(e)||!b||e.age<b.resistUntil||b.lastShot===f.shot||e.guardHp>0)continue;
      const x=e.pos.x-f.pos.x,y=e.pos.y+.16-f.pos.y,z=e.pos.z-f.pos.z;
      const t=x*dir.x+y*dir.y+z*dir.z;
      if(t<0||t>length)continue;
      const d2=x*x+y*y+z*z-t*t;
      if(d2<.13||d2>1.32)continue;
      const at=b.probe.copy(f.pos).addScaledVector(dir,t);
      if(!lineOfFire(at,e.pos))continue;
      b.lastShot=f.shot;
      if(e.age-b.pressAt>1.1)b.press=0;
      b.pressAt=e.age;b.press++;
      if(b.press<(e.role==='heavy'?3:2))continue;
      b.press=0;b.duckUntil=e.age+.62;b.resistUntil=e.age+3.4;
      b.fire=max(.46,b.fire);b.plan=0;b.lock=null;b.burst=e.charge=0;
      hunt.record('pin',e)
    }
  }
  // Teammates in the first part of a firing lane force a hold or sidestep.
  function obstructed(e,target){
    const dx=target.x-e.pos.x,dz=target.z-e.pos.z,len=dx*dx+dz*dz;
    if(len<1)return false;
    for(const q of enemies){
      if(e===q||!active(q))continue;
      const x=q.pos.x-e.pos.x,z=q.pos.z-e.pos.z,t=(x*dx+z*dz)/len;
      if(t<=0||t>=1||t*t*len>100)continue;
      const y=mix(e.pos.y+.32,target.y,t);
      if(y>q.pos.y+.78||y<q.base)continue;
      if((x-t*dx)**2+(z-t*dz)**2<(q.guardHp?.55:.22))return true
    }
    return false
  }
  return {send,think,pass,obstructed}
})();
