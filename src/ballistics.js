// Keep weapon velocities calibrated to the original port deck.
// The camera and the projectile both use the same offset even when leaning.
const flights=[], selectors=['连发','单发','三连发'];
const weaponSpec=guns.map((g,i)=>({
  speed:[184,241,213,234,231,237,224,146,158,312,300,264,228,229,169][i],
  drift:[.07,-.21,.32,-.16,.3,.19,-.27,.14,.05,-.16,.08,.34,-.23,.28,.08][i],
  selector:g.scope||i===14?[1]:g.heavy||g.pellets>1?[0,1]:[0,1,2],
  reserve:g.mag*(g.scope?4:g.heavy?1:2),
  length:[.6,.76,.9,.81,.93,.72,.78,.71,.46,1.22,1.05,1.02,1.11,1.09,.41][i]
}));
function initLoadout(){
  Object.assign(p,{queuedGun:null,fireModes:weaponSpec.map((g,i)=>guns[i].scope&&s.tactical?1:0),
    burst:0,finger:0,sideKick:0,chain:0,returnYaw:0,swayX:0,swayY:0,
    inspect:0,melee:0,wall:0,shoulder:1,empty:false,interact:0,supply:null,inspectCD:0});
  Object.assign(s,{headshots:0,pierced:0,damage:0,resupplies:0,melees:0,flybys:0})
}
function resetAmmo(){
  flights.length=0;
  if(s.tactical){p.burst=p.finger=p.returnYaw=p.melee=p.inspect=p.wall=p.chain=p.interact=0;p.empty=!!activeGun().chamber;return}
  p.ammo=p.mag.slice();p.reserve=weaponSpec.map(w=>w.reserve);
  p.chamber=guns.map(()=>false);p.burst=p.finger=p.returnYaw=p.melee=p.inspect=p.wall=p.chain=0;
  p.interact=0;p.empty=false
}
function availableAmmo(){return s.lab||!s.tactical||p.reserve[p.mode]>0}
function fireMode(){
  if(p.swap||p.reload)return;
  const opts=guns[p.mode].scope&&!s.tactical?[0,1]:weaponSpec[p.mode].selector;
  p.burst=0;p.fireModes[p.mode]=opts[(opts.indexOf(p.fireModes[p.mode])+1)%opts.length];
  Sound.cue('mode');notice(guns[p.mode].name+'  /  '+selectors[p.fireModes[p.mode]],1)
}
function inspectWeapon(){
  if(p.swap||p.reload||p.vault||p.melee||p.sprint>.3)return;
  p.zoom=false;p.inspect=p.inspect?0:.0001;Sound.cue('inspect')
}
function melee(){
  if(p.melee||p.vault||p.swap)return;
  p.reload=p.burst=p.inspect=p.finger=0;p.zoom=false;p.melee=.001;
  Sound.cue('melee');groundNoise(p.pos,5)
}
function bash(){
  if(s.team)s.team.me.shield=0;
  let nearest=2.3,victim;
  for(const e of enemies){
    const d=e.pos.clone().sub(p.eye);
    if(e.player?.side===0||e.hidden)continue;
    if(d.length()<nearest&&d.normalize().dot(forward())>.54&&clearLine(p.eye,e.pos)){
      nearest=range(e.pos,p.pos);victim=e
    }
  }
  if(victim){
    Sound.cue('impact');s.melees++;strike(victim,victim.type===4?132:64,false);
    if(victim.hp>0){victim.charge=0;victim.fire=max(victim.fire,.52)}
  }
}
function reload(){
  const i=p.mode;
  if(p.reload||p.swap||p.vault||p.melee)return;
  if(p.chamber[i]&&p.ammo[i]){
    p.empty=true;p.reload=.77
  }else{
    if(p.ammo[i]>=p.mag[i])return;
    if(!availableAmmo()){if(!s.msgT)notice('备弹耗尽 · 前往黄色弹药箱或切枪');return}
    p.empty=!p.ammo[i];p.reload=.001;Sound.cue('reload',0,i)
  }
  p.burst=p.finger=p.inspect=p.cycle=0
}
function swap(next){
  if(next===undefined)return cycleSlot();
  if(s.tactical)return selectSlot(hands.find(k=>G.slots[k]&&def(G.slots[k]).gun===next));
  if(next>=14)return;
  if(!guns[next]||p.mode===next||p.swap||p.melee||p.vault)return;
  p.next=next;p.cycle=p.reload=p.burst=p.inspect=p.finger=0;p.swap=.001;Sound.cue('switch',0,next)
}
function tickMagazine(dt){
  if(p.queuedGun!=null&&!p.melee&&!p.vault&&!p.swap){
    const next=p.queuedGun;p.queuedGun=null;swap(next)
  }
  if(p.swap){
    const old=p.swap;p.swap+=dt/(.29*guns[p.next].weight);
    if(old<.5&&p.swap>=.5){
      if(s.tactical){G.active=p.nextSlot;refreshGear()}else p.mode=p.next;
      p.empty=!!p.chamber[p.mode];p.heat=p.kick=p.chain=0;
      notice(guns[p.mode].name+'  /  '+guns[p.mode].kind,.9)
    }
    if(p.swap>=1){p.swap=0;p.delay=0}
  }
  if(!p.reload)return;
  const i=p.mode,prev=p.reload;
  p.reload+=dt/(wield().load*(p.empty?1:.78));
  // Return the removed magazine to the pouch, then seat the fresh magazine.
  // A switch before bolt closure must not turn an empty chamber into a ready shot.
  if(prev<.2&&p.reload>=.2){
    const w=s.tactical&&activeGun();
    // Emergency rounds never mix with standard rounds. Ejecting them expires the loan.
    const n=p.ammo[i]-(w?.aidAmmo||0);if(w)w.aidAmmo=0;
    if(!n||!s.tactical||s.lab)p.ammo[i]=0;
    if(!s.lab&&s.tactical&&n&&!ejectToBag(w,n)){
      p.ammo[i]=n;p.reload=0;notice('无法收回余弹 · 请先腾出背包格位');return
    }
    Sound.cue('eject',0,i)
  }
  if(prev<.62&&p.reload>=.62){
    const n=s.tactical&&!s.lab?min(p.reserve[i],p.mag[i]):p.mag[i];
    if(s.tactical&&!s.lab)subtract(caliber(i),n,activeGun());
    p.ammo[i]=n;p.chamber[i]=p.empty;if(s.tactical)refreshGear();Sound.cue('insert',0,i)
  }
  if(prev<.87&&p.reload>=.87&&p.empty){p.chamber[i]=false;Sound.cue('rack',0,i)}
  if(p.reload>=1){
    if(s.lab?.loading!=null)s.lab.reload=+(s.time-s.lab.loading).toFixed(3);
    p.reload=0;p.empty=false
  }
}
function updateHandling(dt){
  const gun=wield(),profile=gun,dir=forward();
  const gap=freeRay(p.eye,dir,2);
  p.wall=damp(p.wall,clamp((profile.length+.18-gap)/.38),21,dt);
  p.heat=max(0,p.heat-dt*(p.delay?.45:1.63));
  if(!p.heat)p.chain=0;
  const back=1-exp(-dt*9*gun.returning/gun.weight);
  p.pitch=clamp(p.pitch-p.returnPitch*back,-1.35,1.39);
  p.yaw-=p.returnYaw*back;p.returnPitch*=1-back;p.returnYaw*=1-back;
  p.kick=max(0,p.kick-dt*(gun.scope?5.3:12.1));
  const stance=p.stance==='prone'?.48:p.stance==='crouch'?.73:1;
  const breathing=(1-p.breath*.965)*p.aim*stance*(1+p.move*2.1)*(gun.lens?.0051:.0015)*gun.sway*(p.exhausted?1.7:1);
  p.swayX=sin(s.time*1.87)*breathing;p.swayY=sin(s.time*3.11+.76)*breathing*.72;
  if(p.inspect){
    p.inspect+=dt/handlingCards[p.mode][0];
    if(p.inspect>=1||p.shot||input.fire||input.aim||p.zoom||p.sprint>.2||p.vault)p.inspect=0
  }
  if(p.melee){
    const prev=p.melee;p.melee+=dt/.51;
    if(prev<.36&&p.melee>=.36)bash();
    if(p.melee>=1)p.melee=0
  }
  if(p.vault){p.reload=p.burst=0}
}
function trigger(dt,carry){
  const i=p.mode,style=p.fireModes[i];
  p.finger=p.shot?.21:max(0,p.finger-dt);p.shot=false;
  // Don't bank a tap against cover. A held automatic trigger is sampled
  // again on the first clear tick, including during the cooldown.
  if(p.wall>.8){p.finger=p.burst=0;return}
  if(s.lab?.finished||p.swap||p.reload||p.melee||p.vault||p.inspect||p.sprint>.42||p.delay)return;
  if(!p.ammo[i]||p.chamber[i]){
    if(availableAmmo()||p.chamber[i]&&p.ammo[i])reload();
    else if(p.finger>0){p.finger=0;Sound.cue('empty');notice('备弹耗尽 · 寻找黄色弹药箱',1)}
    return
  }
  if(!p.finger&&!p.burst&&!(input.fire&&style===0))return;
  if(style===2&&!p.burst)p.burst=min(3,p.ammo[i]);
  p.finger=0;
  shoot(carry);
  if(p.burst&&!--p.burst)p.delay+=.145
}
function spreadFor(g=wield()){
  const posture=p.stance==='prone'?.52:p.stance==='crouch'?.73:1;
  const scatter=g.pellets>1;
  const motion=p.move*(p.silent?.42:1);
  return g.spread*(railOn()==='laser'?(.64+.36*p.aim):1)*(scatter?1:posture)*(1+motion*.92+.62*p.heat+(!p.ground?2.35:0)+p.slide*2.5)
    *(1-p.aim*(scatter?.21:.97)*(1-p.wall))+.002*motion+.012*p.land
}
function shoot(carry=0){
  const mode=p.mode,gun=wield(),spec=weaponSpec[mode];
  if(!p.ammo[mode]||p.chamber[mode])return;
  if(s.tactical&&activeGun().aidAmmo)activeGun().aidAmmo--;
  if(s.raid&&activeGun().lots?.length&&!--activeGun().lots[0].n)activeGun().lots.shift();
  p.ammo[mode]--;p.kick=1;s.bullets++;
  s.lastDischarge={mode,time:s.time,rapid:p.rapid};
  const fast=mode===13&&p.rapid;
  p.cycle=60/dialRPM(gun);p.delay=max(.001,p.cycle-carry);crossfire.fire(mode);
  if(s.tactical)refreshGear();groundNoise(p.pos,gun.noise);
  const dir=forward(),start=p.eye,right=sideVec(),up=right.clone().cross(dir);
  const out=start.clone().addScaledVector(dir,.62).addScaledVector(right,p.shoulder*(.22-.2*p.aim)).addScaledVector(up,-.19+.13*p.aim);
  const assist=!s.lab?.noAssist&&pref.assist&&(touch()||input.l||input.r||input.d||input.u);
  const recoil=gun.kick*(1-.57*p.aim)*(fast?1.24:1)*(p.stance==='prone'?.4:p.stance==='crouch'?.7:1)*(1+p.move*.23);
  const cone=spreadFor(gun),rot=random()*tau;
  const shot={mode,gun,damage:p.damage,hit:false,tag:false};
  sortie.fire(shot);
  if(s.match)shot.attack=attackOf(s.match.me);
  if(s.team){shot.attack=attackOf(s.team.me);s.team.me.shield=0;s.team.me.sound=s.time;s.team.me.noisyAt=p.pos.clone()}
  Sound.cue('gun'+mode,0,mode,shot,out);
  if(s.lab)labShot(shot,out);
  for(let j=0;j<gun.pellets;j++){
    const a=rot+j*2.4,r=cone*(gun.pellets===1?sqrt(random()):sqrt(j/9));
    const vel=dir.clone().addScaledVector(right,r*cos(a)).addScaledVector(up,r*sin(a)).normalize().multiplyScalar(spec.speed);
    flights.push({pos:start.clone(),vel,out,d:0,power:1,shot,assist:assist&&j===0,tracer:j%3===0,ignored:null})
  }
  const rise=min(1.39-p.pitch,recoil*(1+p.heat*.31));
  const yaw=gun.horizontal*recoil*((random()-.5)*.48+spec.drift+sin(p.chain*(.64+mode*.025))*.44)*(fast?1.27:1);
  p.pitch+=rise;p.returnPitch+=rise*.68;
  p.yaw+=yaw;p.returnYaw+=yaw*.73;
  p.heat=min(1,p.heat+.19);p.chain++
}
// Swept segments prevent tunneling at slow frame rates and retain time of flight.
// One inverse direction per ray, including its successive padded bins.
// Compute the near/far slab directly from the sign. Preserve list order,
// ties and car-local tests. Acoustic queries need only the nearest object.
function acousticWall(o,dir,length,items,ix,iy,iz){
  let distance=length+.0001,wall=null;
  const x=o.x,y=o.y,z=o.z;
  for(let i=0;i<items.length;i++){
    const b=items[i];
    if(b.off||b.sea)continue;
    if(b.car){
      const hit=fleet.ray(b,o,dir,distance);
      if(hit){wall=b;distance=hit.distance}
      continue
    }
    const top=((iy>0?b.h:b.lo)-y)*iy;
    if(top<0)continue;
    let near=((iy>0?b.lo:b.h)-y)*iy;
    if(near>=distance)continue;
    const dx=ix>0?b.w:-b.w;
    const right=(b.x+dx-x)*ix;
    if(right<0)continue;
    near=max(near,(b.x-dx-x)*ix,0);
    const far=min(right,top);
    if(near>far||near>=distance)continue;
    const dz=iz>0?b.d:-b.d;
    near=max(near,(b.z-dz-z)*iz);
    if(near>far||near>(b.z+dz-z)*iz||near>=distance)continue;
    distance=near;wall=b;
    if(!near)break
  }
  return wall
}
function materialHit(origin,dir,length,ignored,fast=false,candidates=length<=4||s.lab?nearby(origin):walls,wallOnly=false){
  if(wallOnly&&!ignored&&!fast)
    return acousticWall(origin,dir,length,candidates,1/(dir.x||1e-8),1/(dir.y||1e-8),1/(dir.z||1e-8));
  let distance=length+.0001,wall=null,exit=0,normal=null;
  const ix=1/(dir.x||1e-8),iy=1/(dir.y||1e-8),iz=1/(dir.z||1e-8);
  for(const b of candidates){
    if(ignored===b||b.off||b.sea||ignored&&b.car===ignored)continue;
    if(b.car){
      const h=fleet.ray(b,origin,dir,distance);
      if(h){distance=h.distance;exit=h.exit;normal=h.normal;wall=b}
      continue
    }
    // A disjoint slab cannot beat the current hit. Keep the same
    // segment, tie-break order and epsilon for bullets and acoustic rays.
    const ay=(b.lo-origin.y)*iy,by=(b.h-origin.y)*iy;
    if(max(ay,by)<0||min(ay,by)>=distance)continue;
    const ax=(b.x-b.w-origin.x)*ix,bx=(b.x+b.w-origin.x)*ix;
    if(max(ax,bx)<0||min(ax,bx)>=distance)continue;
    const az=(b.z-b.d-origin.z)*iz,bz=(b.z+b.d-origin.z)*iz;
    const x=min(ax,bx),y=min(ay,by),z=min(az,bz),near=max(0,x,y,z),far=min(max(ax,bx),max(ay,by),max(az,bz));
    if(near>far||near>=distance)continue;
    if(fast){distance=near;continue}
    if(wallOnly){wall=b;distance=near;continue}
    normal=near===x?new V(ix>0?-1:1,0,0):near===y?new V(0,iy>0?-1:1,0):new V(0,0,iz>0?-1:1);
    wall=b;distance=near;exit=far
  }
  if(wallOnly)return wall;
  if(fast)return min(length,distance);
  return normal?{normal,wall,distance,exit,kind:wall.part||wall.car?wall.material:wall.dynamic?'armor':wall.floor&&wall.h===0&&!indoors(origin)?'deck':wall.material||'steel'}:null
}
function traceBody(f,dir,limit){
  let distance=limit,target=null,zone='',mul=1;
  function sphere(e,x,y,z,r,area,multiplier){
    const dx=x-f.pos.x,dy=y-f.pos.y,dz=z-f.pos.z;
    const d=dx*dir.x+dy*dir.y+dz*dir.z;
    if(d< -r||d>distance+r)return;
    const off=max(0,dx*dx+dy*dy+dz*dz-d*d);
    if(off>r*r)return;
    const h=max(0,d-sqrt(r*r-off));
    if(h<distance){distance=h;target=e;zone=area;mul=multiplier}
  }
  for(const e of s.match?s.match.bodies:s.team?[...enemies,s.team.proxy]:enemies){
    if(e.hidden||e.player&&(e.player.dead||e.player.id===f.shot.attack?.id||e.player.side===f.shot.attack?.side)||f.passed===e)continue;
    const {x,y,z}=e.pos;
    const help=f.assist?min(.48,(f.d+1)*.019):0;
    if(e.type===4){
      const a=e.facing||0,k=e.lean||0;
      const xh=x+cos(a)*.276*k,zh=z-sin(a)*.276*k;
      sphere(e,xh,y+.522,zh,.218+help*.32,'head',1);
      sphere(e,mix(x,xh,.58),y+.066,mix(z,zh,.58),.327+help,'chest',1);
      sphere(e,x,y-.235,z,.272+help,'body',.91);
      for(const d of [-1,1]){
        sphere(e,x+d*.295*cos(a),y+.024,z-d*.295*sin(a),.153+help*.58,'limb',.69);
        sphere(e,x+d*.14*cos(a),(e.base||0)*.57+y*.43,z-d*.14*sin(a),.205+help*.58,'limb',.72);
        sphere(e,x+d*.14*cos(a),(e.base||0)*.805+y*.195,z-d*.14*sin(a),.177+help*.58,'limb',.67)
      }
    }else{
      const before=distance;
      sphere(e,x,y,z,e.r*.91+help,'shell',1);
      if(distance<before){
        const v=e.pos.clone().sub(f.pos);
        if(v.lengthSq()-v.dot(dir)**2<(e.r*.37)**2)zone='core'
      }
    }
  }
  return target?{target,distance,zone,mul}:null
}
function bodyEffect(contact,absorbed){
  if(contact.tracer)impacts.hit(contact.end,contact.dir.clone().negate(),absorbed?'armor':'cloth',.72,false)
}
function rounds(dt){
  const damage=new Map();
  for(let j=flights.length-1;j>=0;j--){
    const f=flights[j],mode=f.shot.mode,g=f.shot.gun||guns[mode];
    const dir=f.vel.clone().normalize(),len=f.vel.length()*dt;
    const cover=materialHit(f.pos,dir,len,f.ignored);
    const body=traceBody(f,dir,cover?cover.distance:len);
    const d=body?body.distance:cover?cover.distance:len;
    if(s.raid?.lesson&&induction.hit(f,dir,d)){flights.splice(j,1);continue}
    const end=f.pos.clone().addScaledVector(dir,d);
    if(f.tracer&&f.d<45)trail(f.d===0?f.out:f.pos,end,f.power<1?0xffae56:0xffd99f,g.scope?.015:.006,.03);
    Sound.contact(f,f.pos,dir,d,body,cover);
    squad.pass(f,dir,d);
    f.d+=d;
    if(!body&&cover?.wall.shield){abilityKit.damage(g.damage*f.power);impacts.hit(end,cover.normal,'armor',1);flights.splice(j,1);continue}
    if(!body&&cover?.wall===relayBox){
      f.shot.hit||s.hits++;f.shot.hit=true;
      impacts.hit(end,cover.normal,'armor',1);
      damageRelay(g.damage*f.power*(f.shot.damage??p.damage));
      flights.splice(j,1);continue
    }
    if(body){
      const {target:e,zone,mul}=body,crit=zone==='head'||zone==='core';
      const armor=e.type===5||e.type===3;
      const falloff=1-clamp((f.d-g.reach)/g.reach)*(g.pellets>1?.78:.43);
      const mult=armor&&mode===9?1.48:armor&&mode===11?1.22:1;
      if(s.team||s.lab||s.match){
        const raw=g.damage*falloff*mult*f.power;
        const contact={end,dir,tracer:f.tracer,through:f.power<1};
        if(s.match)s.match.hit(e.player,s.match.players[f.shot.attack.id],raw,bodyRegion(body,end),f.shot,'射击',null,contact);
        else if(s.team){teamHit(e,f.shot.attack,raw,bodyRegion(body,end),f.shot,contact);if(s.team.ends)return}
        else if(labHit(f,body,end,raw)){
          f.passed=e;f.pos.copy(end).addScaledVector(dir,.02);f.power*=.6;continue
        }
        flights.splice(j,1);continue
      }
      if(e.guardHp>0&&!crit&&end.y>(e.base||0)+.43&&-dir.x*sin(e.facing)-dir.z*cos(e.facing)>.38){
        const before=e.guardHp;
        e.guardHp=max(0,e.guardHp-round(g.damage*f.power*falloff*mult));
        if(f.tracer)impacts.hit(end,dir.clone().negate(),'armor',1);
        acknowledge(f.shot,e,0,false,false,{absorbed:before-e.guardHp,broken:!e.guardHp});
        if(!e.guardHp){s.shatter=.85;Sound.cue('crack',pan(end));splinters(end,0xacc3cb,12,4)}
        else if(f.tracer)Sound.cue('ricochet',pan(end));
        if(!f.shot.hit){s.hits++;f.shot.hit=true}
        flights.splice(j,1);continue
      }
      const hit=damage.get(e)||{amount:0,crit:false,pierced:false,bullets:[]};
      const old=hit.amount;
      hit.amount+=(f.shot.damage??p.damage)*g.damage*falloff*mult*f.power*mul*(crit?(mode===10?2.52:1.86):1);
      hit.bullets.push([f.shot,hit.amount-old,zone==='head']);hit.crit||=crit;hit.pierced||=f.power<1;damage.set(e,hit);
      if(f.tracer)impacts.hit(end,dir.clone().negate(),e.type===4?'cloth':'armor',g.scope?1.6:.74);
      if(!f.shot.hit){s.hits++;f.shot.hit=true}
      if(!f.shot.tag&&crit){s.tags++;f.shot.tag=true;if(zone==='head')s.headshots++}
    }else if(cover){
      portDamage.impact(cover.wall,g.damage*f.power*(f.shot.damage??p.damage),end,s.match&&f.shot.attack.id?'bot':'player');
      if(s.lab)labWall(f,cover,end);
      if(f.tracer)impacts.hit(end,cover.normal,cover.kind,g.scope?1.6:.82,!cover.wall.dynamic&&!cover.wall.car&&!cover.wall.off&&!cover.wall.part,dir);
      if(!f.ignored&&(cover.kind==='wood'&&cover.exit-d<.66||cover.kind==='glass'&&cover.wall.part&&cover.wall.off)){
        if(f.tracer)Sound.spot('through',end,'crack',.19,1.22,f.shot.attack);
        f.power=g.scope?.84:g.heavy?.66:.48;f.ignored=cover.wall;
        f.pos.copy(end).addScaledVector(dir,.004);continue
      }
      // Preserve the original random draw even if the material has its own sound.
      if(f.tracer&&random()>.5&&!s.lab&&cover.kind==='steel')Sound.cue('ricochet',pan(end))
    }else if(f.d<(g.scope?190:120)){
      f.pos.copy(end);f.vel.y-=dt*12;continue
    }
    flights.splice(j,1)
  }
  for(const [target,hit] of damage){
    if(hit.pierced){s.pierced++;if(!guarded(target))s.penTime=.42}
    strike(target,hit.amount/(hit.crit?1.86:1),hit.crit,false,hit.bullets)
  }
}
