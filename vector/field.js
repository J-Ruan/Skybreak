// Shared by combat and the intelligence viewer. Variants use a base locomotion
// profile, with visual kit and special tasks layered on the same skeleton.
const roster={
  r:['突击兵',4,'rifle','交替推进与短点射。失去视野后，会调查最后听到声音的区域。'],
  h:['重装机枪手',4,'heavy','护甲厚，持续压制。弹链打空后需要较长时间换弹。'],
  s:['狙击手',4,'sniper','远距离瞄准，橙色瞄准线亮起后将锁定之前的位置。'],
  m:['医疗兵',4,'medic','靠近受伤的步兵同伴，短暂停留完成治疗。'],
  d:['盾牌兵',4,'shield','正面护盾吸收躯干伤害。破盾后防护失效。'],
  e:['工程兵',4,'engineer','在附近装甲车辆受损时提供维修，维修期间暴露位置。'],
  a:['侦察兵',4,'scout','发现你时发起标记，通知较远处的同伴。'],
  c:['精英指挥官',4,'commander','组织增援，并缩短周围地面小队的火力间隔。'],
  k:['机械猎犬',6,'hound','快速穿越狭窄通道，靠近后释放短程脉冲。'],
  v:['履带战车',5,'tank','炮口充能后扇形齐射，受损后会后撤。'],
  t:['装甲运兵车',5,'carrier','后舱打开后部署两名步兵，提前摧毁可以阻止增援。'],
  g:['武装直升机',7,'gunship','从高处绕行并向甲板扫射，驾驶舱是弱点。'],
  u:['侦察机',0,'air','快速移动的空中侦察单位。'],
  i:['拦截机',1,'air','首领护卫会通过紫色连线维持屏障。'],
  b:['重炮机',2,'air','持续压制空旷地带，利用高墙阻挡三连弹。'],
  x:['天穹主宰',3,'air','半血召唤护卫并释放冲击波。破坏两条紫色连线后再攻击核心。']
};
function actorModel(code){
  const [,type,variant]=roster[code];
  if(code==='t')return makeCarrier();
  if(code==='g')return makeGunship();
  return type<4?makeDrone(type):groundUnit(type,variant)
}
function actorHealth(code){
  return round(roles[roster[code][1]].hp*1.45*({h:1.46,m:.9,s:.82,d:1.12,c:1.52,a:.82,t:.85}[code]||1))
}
const caches=[],devices=[],clouds=[],tossPool=[],cloudPool=[];
let impacts;
function fieldReset(){
  impacts.clear();flights.length=0;
  for(const d of devices){scene.remove(d.obj);tossPool.push(d.obj)}
  for(const c of clouds){scene.remove(c.obj);cloudPool.push(c.obj)}
  clouds.length=devices.length=0;
  for(const b of caches)b.timer=0;
  s.smokeCD=s.grenadeCD=s.marked=s.penTime=s.shatter=0
}
function accessible(item,limit=2.54){
  const dest=item.pos;
  if(!dest||abs(p.pos.y-dest.y)>2.25||range(p.pos,dest)>=limit)return false;
  const ray=dest.clone().sub(p.eye),length=ray.length();
  const hit=materialHit(p.eye,ray.normalize(),length);
  return !hit||hit.wall===item.shell
}
function fieldTick(dt){
  s.penTime=max(0,s.penTime-dt);s.marked=max(0,s.marked-dt);s.shatter=max(0,s.shatter-dt);
  let nearest=null;
  for(const b of caches){
    b.timer=max(0,b.timer-dt);
    if(!b.timer&&accessible(b))nearest=b
  }
  if(p.supply!==nearest)p.interact=0;
  p.supply=s.tactical?nearest:null;
  if(input.use&&p.supply&&!p.reload&&!p.swap&&!p.vault){
    p.interact+=dt/.46;
    if(p.interact>=1){
      for(const [i,spec] of weaponSpec.entries())p.reserve[i]=max(p.reserve[i],spec.reserve);
      p.supply.timer=14;p.supply=null;p.interact=0;s.resupplies++;
      Sound.cue('resupply');notice('所有枪械备弹已补满')
    }
  }else p.interact=0;
  for(let i=devices.length-1;i>=0;i--){
    const q=devices[i],o=q.obj.position;q.age+=dt;
    q.velocity.y-=dt*15;
    if(!q.rest){
      const dir=q.velocity.clone().normalize(),d=dt*q.velocity.length(),impact=materialHit(o,dir,d);
      if(impact){
        o.addScaledVector(dir,max(0,impact.distance-.025));
        q.velocity.reflect(impact.normal).multiplyScalar(.31);
        if(impact.normal.y>.8&&q.velocity.length()<3.8)q.rest=true;
        if(!q.bounced){Sound.cue('bounce',pan(o));q.bounced=true}
      }else o.addScaledVector(q.velocity,dt);
      q.obj.rotation.x+=dt*6
    }
    if(q.age<q.fuse)continue;
    if(q.kind==='grenade'){
      Sound.cue('grenade',pan(o));nova(o,0xff8122,2,.33);splinters(o,0xff9821,27,10);
      const d=o.distanceTo(p.eye);
      if(d<5.6&&lineOfFire(o,p.eye))hurt(42*(1-d/6),o)
    }else{
      Sound.cue('smoke',pan(o));const obj=cloudPool.pop()||new T.Group();
      if(!obj.children.length)for(let k=0;k<9;k++){
        const jet=vfx.sprite('steam',0xb3b1a7);
        jet.material.rotation=random()*tau;obj.add(jet)
      }
      obj.position.copy(o);obj.position.y+=.84;scene.add(obj);
      clouds.push({obj,age:0,r:0})
    }
    scene.remove(q.obj);tossPool.push(q.obj);devices.splice(i,1)
  }
  for(let i=clouds.length-1;i>=0;i--){
    const c=clouds[i],t=c.age+=dt;
    if(t>5.4){scene.remove(c.obj);cloudPool.push(c.obj);clouds.splice(i,1);continue}
    const fade=clamp(t*1.75)*clamp((5.4-t)*.9);
    c.r=fade*2.8;
    c.obj.children.forEach((sprite,j)=>{
      const phi=j*2.4+t*.21;
      sprite.position.set(cos(phi)*1.36, .31+.78*sin(j*3.3)+.17*t,sin(phi)*1.4);
      sprite.material.opacity=fade*.93;sprite.scale.setScalar(3.2+c.r);
      sprite.material.rotation+=.065*dt
    })
  }
}
function deployEnemyDevice(e,kind,goal){
  const key=kind+'CD';
  if(s.time<s[key]||!s.tactical||s.clear)return;
  const smoke=kind==='smoke';
  const obj=tossPool.pop()||new T.Mesh(new T.CylinderGeometry(.088,.088,.19,12),new T.MeshStandardMaterial({metalness:.34,roughness:.51}));
  obj.material.color.set(smoke?0x699290:0x772809);obj.material.emissive.set(smoke?0x003036:0xa32202);
  obj.position.copy(e.pos);obj.position.y+=.32;
  const velocity=goal.clone().sub(obj.position);
  const t=clamp(velocity.length()*.062,.49,1.13);
  velocity.multiplyScalar(1/t);velocity.y=7.5*t+(floorHeight(goal,.05)-obj.position.y)/t;
  s[key]=s.time+(smoke?10:7);
  scene.add(obj);devices.push({obj,velocity,age:0,fuse:t+(smoke?.18:1.16),kind});
  Sound.cue('throw',pan(e.pos))
}
function clearLine(from,to){
  if(!lineOfFire(from,to))return false;
  if(!clouds.length)return true;
  const dir=to.clone().sub(from),l=dir.lengthSq()||1;
  for(const c of clouds){
    const v=c.obj.position.clone().sub(from);
    if(v.addScaledVector(dir,-clamp(v.dot(dir)/l)).lengthSq()<c.r*c.r&&l>1.1)return false
  }
  return true
}
function reinforce(e,code){
  if(town.jam||s.wave===5||s.clear||enemies.length>=8)return;
  const back=e.facing+PI,jitter=(e.sent%2?1:-1)*.5;
  const start=e.pos.clone().add(new V(sin(back+jitter),0,cos(back+jitter)).multiplyScalar(e.code==='t'?2.55:3.75));
  spawn(code,start);e.sent++;s.total++;
  Sound.cue('alert',pan(e.pos))
}
function specialOrders(e,dt){
  const b=e.ai;
  if(e.code==='t'){
    e.ramp=clamp((e.age-2)*1.9)*clamp((5.8-e.age)*1.4);
    if(e.ramp>.6)e.behavior='部署增援';
    if(e.sent<2&&e.age>2.75+e.sent*1.34)reinforce(e,e.sent?'m':'r')
  }
  if(e.code==='d'&&e.guardHp>0)e.behavior='举盾';
  if(!unpowered()&&!town.jam&&e.code==='a'&&b.visible&&e.alert>.95&&e.age>e.taskCD){
    s.marked=4;e.taskCD=e.age+12;
    groundNoise(b.memory,52);notice('侦察兵标记了你的方位',1.25);Sound.cue('alert')
  }
  if(!town.jam&&e.code==='c'&&b.visible){
    if(e.age>4&&!e.sent)reinforce(e,'r');
    for(const q of enemies)if(q!==e&&q.ai&&range(q.pos,e.pos)<13)q.ai.fire-=dt*.32;
    e.behavior='指挥'
  }
  if(e.code==='e'&&e.age>e.taskCD){
    const machine=enemies.find(m=>m.type===5&&m.hp<m.max*.84&&range(m.pos,e.pos)<12&&clearLine(e.pos,m.pos));
    if(machine){
      e.behavior='维修';e.tool+=dt;
      if(e.tool>=1.6){
        machine.hp=min(machine.max,machine.hp+72);machine.repaired=1;
        e.tool=0;e.taskCD=e.age+9;Sound.cue('bandage',pan(e.pos))
      }
    }else e.tool=0
  }
}
