// Travel distances are in deck units. The feet remain the collision origin;
// sight height, lean and gait are resolved separately for shots and AI vision.
function movementInit(){
  crossfire.reset();
  Object.assign(p,{
    viewBob:0,stance:'stand',height:1.9,eyeLevel:1.72,lean:0,land:0,sprint:0,
    silent:false,stamina:100,exhausted:false,breath:0,recoverIn:0,
    slide:0,vault:0,vaultMax:0,mantle:null,canVault:false,noiseRadius:0,
    step:0,foot:0,stepDistance:0,move:0,side:0,jumps:s.tactical?1:2
  })
}
function axis(){
  const x=(input.right?1:0)-(input.left?1:0)+(input.x||0);
  const y=(input.forward?1:0)-(input.back?1:0)+(input.y||0);
  const len=max(1,hypot(x,y));
  return [x/len,y/len]
}
function movementNoise(radius){
  if(radius<18&&!climate.roof(p.eye))radius*=1-.3*(s.climate?.rain||0);
  p.noiseRadius=max(p.noiseRadius,radius);
  groundNoise(p.pos,radius)
}
function spendStamina(amount){
  p.stamina=max(0,p.stamina-amount);
  p.recoverIn=.7;
  if(p.stamina===0&&!p.exhausted){
    p.exhausted=true;
    Sound.cue('gasp')
  }
}
function dash(){
  if(s.tactical||p.dashCD>0||p.vault)return;
  let [x,y]=axis();if(!x&&!y)y=1;
  p.stance='stand';
  p.vel.x=30*(x*cos(p.yaw)+y*sin(p.yaw));p.vel.z=30*(x*sin(p.yaw)-y*cos(p.yaw));
  p.dash=.16;p.dashCD=p.dashTime;p.safe=max(.26,p.safe);Sound.cue('dash');movementNoise(14)
}
function toggleCrouch(){
  if(p.vault||p.dash||!p.ground)return;
  const speed=hypot(p.vel.x,p.vel.z);
  if(s.tactical&&p.sprint>.55&&speed>4.5&&!p.slide&&!p.dashCD&&p.stamina>=18){
    p.slide=.67;p.dashCD=p.dashTime;
    const factor=max(speed,9)/speed;
    p.vel.x*=factor;p.vel.z*=factor;
    p.stance='crouch';p.sprint=0;
    spendStamina(18);Sound.cue('slide');movementNoise(14)
  }else{
    p.slide=0;p.stance=p.stance==='crouch'?'stand':'crouch';Sound.cue('cloth')
  }
}
function toggleProne(){
  if(!p.ground||p.vault||p.dash)return;
  p.slide=0;p.sprint=0;
  p.stance=p.stance==='prone'?'stand':'prone';Sound.cue('cloth')
}

// Find the first face ahead, then test that the body fits on the landing.
// A trace through the complete approach also rejects oblique corner cuts.
function vaultTarget(){
  if(!s.tactical||p.vault||p.slide||!p.ground||p.stance==='prone'||
     p.reload||p.swap||p.melee||p.exhausted||p.stamina<14)return null;
  const dx=sin(p.yaw),dz=-cos(p.yaw),at=p.pos;
  let near=1.35,landing=null;
  for(const b of nearby(at)){
    if(b.off||b.step||b.dynamic||b.lo>at.y+1.6||b.h<at.y+.08)continue;
    const x=clamp(at.x,b.x-b.w,b.x+b.w),z=clamp(at.z,b.z-b.d,b.z+b.d);
    if(abs(x-at.x)>near||abs(z-at.z)>near)continue;
    const tx=dx?(b.x-Math.sign(dx)*b.w-at.x)/dx:-Infinity;
    const tz=dz?(b.z-Math.sign(dz)*b.d-at.z)/dz:-Infinity;
    const entry=max(tx,tz);
    if(entry<0||entry>near||abs(at.x+dx*entry-b.x)>b.w+.001||
       abs(at.z+dz*entry-b.z)>b.d+.001)continue;
    near=entry;
    landing=b
  }
  if(!landing||landing.h>at.y+1.57)return null;
  const spanX=max(0,landing.w-.43),spanZ=max(0,landing.d-.43);
  const x=clamp(at.x+dx*(near+.69),landing.x-spanX,landing.x+spanX);
  const z=clamp(at.z+dz*(near+.69),landing.z-spanZ,landing.z+spanZ);
  const len=hypot(x-at.x,z-at.z);
  if(len>2.25||abs(x)>edge-.4||z<north+.4||z>south-.4)return null;
  for(const b of nearby(at)){
    if(b.off||b.lo>landing.h+2.09||b.h<=landing.h)continue;
    const ix=1/(x-at.x||1e-9),iz=1/(z-at.z||1e-9);
    const x1=(b.x-b.w-.397-at.x)*ix,x2=(b.x+b.w+.397-at.x)*ix;
    const z1=(b.z-b.d-.397-at.z)*iz,z2=(b.z+b.d+.397-at.z)*iz;
    if(max(0,min(x1,x2),min(z1,z2))<=min(1,max(x1,x2),max(z1,z2)))return null
  }
  return {x,y:landing.h,z}
}
function jump(){
  if(p.vault||!p.jumps||p.dash)return;
  if(p.stance==='prone'){toggleCrouch();return}
  const end=vaultTarget();
  if(end){
    p.vault=p.vaultMax=.34+.16*(end.y-p.pos.y);
    p.mantle={from:p.pos.clone(),end};
    p.vel.set(0,0,0);p.sprint=0;p.ground=false;p.jumps=0;p.stance='stand';
    spendStamina(14);Sound.cue('vault');movementNoise(9);return
  }
  if(s.tactical){
    if(!p.ground||p.exhausted||p.stamina<12)return;
    spendStamina(12);
    p.vel.y=6.22
  }else p.vel.y=p.ground?8.55:7.85;
  p.stance='stand';p.slide=0;p.ground=false;p.jumps--;
  Sound.cue('jump');movementNoise(6)
}
function climb(dt){
  const {from,end}=p.mantle;
  p.vault=max(0,p.vault-dt);
  const t=1-p.vault/p.vaultMax;
  const y=clamp(t/.69),ahead=clamp((t-.27)/.73),f=ahead*ahead*(3-2*ahead);
  p.pos.set(mix(from.x,end.x,f),mix(from.y,end.y,y*y*(3-2*y))+.126*sin(PI*t),
    mix(from.z,end.z,f));
  if(!p.vault){
    p.pos.set(end.x,end.y,end.z);
    p.ground=true;p.jumps=1;p.land=.42;p.mantle=null;
    Sound.cue('bootMetal');movementNoise(9)
  }
}
function playerLanding(impact){
  if(impact<=3)return;
  p.land=clamp((impact-2)/9);
  Sound.step(p.pos,s.match?.me||s.team?.me,impact,false,true,true);movementNoise(4+impact*.95);
  if(!s.tactical)return;
  const drop=impact*impact/36;
  if(drop>2.75){
    const loss=round((drop-2.75)*16);
    if(!loss)return;
    if(s.match)return s.match.hit(s.match.me,null,loss,'腿部',null,'坠落');
    if(s.hunt)hunt.record('hurt',null,min(p.hp,loss));
    cancelUse();G.hit={zone:'坠落',absorbed:0,until:s.time+1.6};p.hp=max(0,p.hp-loss);p.pain=.37;p.hurtAgo=0;
    incoming(null,'坠落',loss);Sound.cue('damage')
  }
}
function contact(dt,x,y,weight){
  const at=p.pos,v=p.vel;
  const run=1+p.sprint*.74;
  const pace=p.stance==='prone'?1.32:p.stance==='crouch'?2.71:s.tactical?4.86:7.6;
  const speed=pace*run*G.drag*wield().speed*(p.silent?.45:1)*(1-.47*p.aim)*(s.tactical&&y<0?.81:1)/
    Math.pow(weight,hasRole(4)&&wield().heavy?.24:.42);
  if(p.slide){
    p.slide=max(0,p.slide-dt);
    const drag=exp(-1.87*dt);
    v.x*=drag;v.z*=drag
  }else if(!p.dash){
    // Stronger braking when counter-strafing, limited influence while airborne.
    const ux=x*cos(p.yaw)+y*sin(p.yaw),uz=x*sin(p.yaw)-y*cos(p.yaw);
    const brake=!x&&!y?20:ux*v.x+uz*v.z<0?23:11;
    const accel=s.tactical?(p.ground?brake/weight:2.2):16;
    v.x=damp(v.x,speed*ux,accel,dt);v.z=damp(v.z,speed*uz,accel,dt)
  }
  const oldX=at.x,oldZ=at.z;
  at.x+=v.x*dt;at.z+=v.z*dt;
  pushOut(at,.4,at.y,p.height,p.ground);
  if(abs(at.x-oldX-v.x*dt)>.00001)v.x=0;
  if(abs(at.z-oldZ-v.z*dt)>.00001)v.z=0;
  if(p.slide&&hypot(v.x,v.z)<1.55)p.slide=0;
  const base=floorHeight(at,.4,at.y,p.ground);
  const roof=ceiling(at,.399);
  v.y-=(s.tactical?18:20)*dt;at.y+=v.y*dt;
  if(at.y+p.height>roof){at.y=roof-p.height;v.y=min(0,v.y)}
  if(at.y<=base||p.ground&&at.y-base<.27){
    at.y=base;
    if(!p.ground)playerLanding(-v.y);
    v.y=0;p.jumps=s.tactical?1:2;p.ground=true
  }else{
    p.ground=false;p.slide=0;p.jumps=s.tactical?0:min(1,p.jumps)
  }
  const travel=hypot(at.x-oldX,at.z-oldZ);
  p.move=damp(p.move,p.ground&&dt>0?clamp(travel/(dt*5.25)):0,12,dt);
  if(!p.ground||p.slide||p.dash)return;
  const stride=p.stance==='prone'?.67:p.stance==='crouch'?.89:1.18+.4*p.sprint;
  p.stepDistance+=travel/stride;p.step+=PI*travel/stride;
  if(p.stepDistance>=1){
    p.stepDistance%=1;p.foot=1-p.foot;
    const metal=at.y<-.01||at.y>.01&&!indoors(at)||!s.match&&sectorAt(at)===sectors[8];
    const noise=p.stance==='prone'?1.5:p.stance==='crouch'?4:8+7*p.sprint;
    movementNoise(noise*(p.silent?(hasRole(1)?.15:.28):1)*(metal?1.15:1));
    Sound.step(at,s.match?.me||s.team?.me,travel/max(.001,dt),p.silent||p.stance!=='stand',true)
  }
}

// Clamp the eye sweep against expanded walls so the camera's near plane
// cannot clip through thin cover, even if the player's turn is instantaneous.
function leanEye(dt,dir){
  const eye=p.eye;
  const lean=damp(p.lean,dir,14,dt);
  const dx=cos(p.yaw)*Math.sign(lean),dz=sin(p.yaw)*Math.sign(lean);
  let cap=abs(lean)*.49;
  if(cap<.001){p.lean=0;return}
  for(const b of nearby(eye)){
    if(b.off||eye.y<b.lo-.14||eye.y>b.h+.13)continue;
    const ix=1/(dx||1e-9),iz=1/(dz||1e-9);
    const x1=(b.x-b.w-.14-eye.x)*ix,x2=(b.x+b.w+.14-eye.x)*ix;
    const z1=(b.z-b.d-.14-eye.z)*iz,z2=(b.z+b.d+.14-eye.z)*iz;
    const enter=max(min(x1,x2),min(z1,z2),0);
    if(enter<=min(cap,max(x1,x2),max(z1,z2)))cap=enter
  }
  p.lean=Math.sign(lean)*cap/.49;
  eye.x=clamp(eye.x+dx*cap,-edge+.14,edge-.14);
  eye.z=clamp(eye.z+dz*cap,north+.14,south-.14)
}
function walk(dt){
  const [x,y]=axis(),gun=wield();
  const turnSpeed=dt*(p.aim>.5?(gun.lens?.54:.88):1.86)*clarity.sensitivity(gun);
  if(input.l)p.yaw-=turnSpeed;if(input.r)p.yaw+=turnSpeed;
  if(input.u)p.pitch+=turnSpeed;if(input.d)p.pitch-=turnSpeed;
  p.pitch=clamp(p.pitch,-1.35,1.4);
  p.land=damp(p.land,0,10,dt);p.noiseRadius=max(0,p.noiseRadius-dt*18);
  p.recoverIn=max(0,p.recoverIn-dt);
  const occupied=p.dash||p.swap||p.reload||p.vault||p.slide||p.melee;
  const busy=occupied||p.wall>.55;
  const sight=(p.zoom||input.aim)&&!busy;
  // A withdrawn gun must not prevent a player from peeking out of cover.
  p.silent=!!input.silent&&!occupied;
  const lean=p.ground&&!occupied?(input.leanR?1:0)-(input.leanL?1:0):0;
  const run=s.tactical&&input.sprint&&y>.25&&p.ground&&p.stance==='stand'&&
    !p.silent&&!lean&&!sight&&!busy&&!p.exhausted&&!input.fire&&!p.shot&&!p.finger&&!p.burst&&!p.kick;
  const hold=s.tactical&&input.sprint&&sight&&gun.lens&&p.ground&&
    !p.exhausted&&p.aim>.6&&hypot(x,y)<.1;
  const oldAim=p.aim,oldSprint=p.sprint;
  p.sprint=damp(p.sprint,run?1:0,run?(hasRole(0)?12:9):20,dt);
  p.breath=damp(p.breath,hold?1:0,12,dt);
  p.aim=damp(p.aim,sight?1:0,(p.exhausted?10:16)*gun.ads*G.drag/gun.weight,dt);
  if(oldAim<.48&&p.aim>=.48)Sound.spot('aim',p.eye,'cloth',.145,1.39,null,76,true);
  if(oldSprint>.66&&p.sprint<=.66&&p.ground&&p.move>.3)
    Sound.spot('brake',p.pos,'skid',.112,1.98,null,68,true);
  if(run||hold)spendStamina(dt*(hold?(hasRole(7)?15:21):12*sqrt(gun.weight)/(G.drag*G.drag)*(G.boost?.52:1)));
  else if(!p.recoverIn){
    p.stamina=min(100,p.stamina+dt*(p.move>.3?12:19));
    if(p.stamina>=26)p.exhausted=false
  }
  const oldY=p.pos.y,settled=p.ground&&!p.vault;
  if(p.vault)climb(dt);
  else contact(dt,x,y,gun.weight);
  if(s.team){p.pos.x=clamp(p.pos.x,-38.9,38.9);p.pos.z=clamp(p.pos.z,-21.9,21.9)}
  p.canVault=!!vaultTarget();
  crossfire.tick(dt,gun,oldY,settled);
  p.side=damp(p.side,x,10,dt);
  const height=p.slide?.81:p.stance==='prone'?.45:p.stance==='crouch'?1.06:1.72;
  p.eyeLevel=damp(p.eyeLevel,height,p.slide?18:11,dt);
  const mantle=p.vault?.31*sin(PI*p.vault/p.vaultMax):0;
  p.eyeLevel=min(p.eyeLevel,ceiling(p.pos,.399)-p.pos.y-.18);
  p.height=p.eyeLevel+.18-mantle;
  const bob=-cos(2*p.step)*p.move*(.028+.016*p.sprint)*(1-.68*p.aim);
  const breath=sin(s.time*(p.exhausted?5.5:2.3))*(p.exhausted?.015:.003)*(1-p.breath);
  // p.eye also drives sweeps, AI sight and interaction rays. Keep its reference
  // height identical to the unshaken firing baseline for every display option.
  p.viewBob=bob+breath-.145*p.land;
  p.eye.copy(p.pos);p.eye.y+=p.height-.18;
  leanEye(dt,lean);
  for(const q of packs){
    q.cooldown=max(0,q.cooldown-dt);
    if(!s.tactical&&!q.cooldown&&p.hp<100&&range(q.pos,p.pos)<1.65&&abs(p.pos.y-q.y)<2.2&&lineOfFire(p.eye,q.pos)){
      p.hp=min(p.hp+35,100);p.heal=.5;q.cooldown=22;Sound.cue('heal');notice('生命修复')
    }
  }
}
