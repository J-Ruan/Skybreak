const $=q=>document.querySelector(q),$$=q=>document.querySelectorAll(q);
const storage='skybreak.v1';
const mixSliders=['gunSound','pauseBed','hub','ambience','lobbyMusic','uiClick','ownSteps','nearSteps'];
const audioDefaults=Object.freeze({gunSound:1,pauseBed:.15,lobbyMusic:.25,uiClick:.55,ownSteps:.4,nearSteps:.75,hub:0,ambience:.45,scoreMode:'adaptive',scoreMix:'undertow',killStyle:'streak',killVoice:true,fx:.85,voice:.85,dynamics:'field',music:.48,mute:false});
const pref={...clarity.defaults,coach:true,captionSize:1,opaque:false,simple:false,layout7:{},lastMode:'raid',reduced:false,advance:true,tactical:true,tacticalBest:[0,0,0],quality:'auto',difficulty:1,bests:[0,0,0],sensitivity:1,...audioDefaults,...combatDefaults,shake:true,assist:true};
try{
  const saved=JSON.parse(localStorage.getItem('skybreak.manifest.3')||'null')?.settings||JSON.parse(localStorage.getItem(storage)||'{}');
  if(saved.voice==null&&typeof saved.fx==='number')pref.voice=saved.fx;
  if(saved.killVoice===true&&!saved.killStyle)pref.killStyle='english';
  for(const key of [...Object.keys(pref),'primary','gearBest']){
    if(!Object.hasOwn(saved,key))continue;
    const value=saved[key];
    if(key==='primary'){
      if(Number.isInteger(+value)&&+value>=0&&+value<14)pref.primary=+value
    }else if(key==='gearBest'||typeof value===typeof pref[key])pref[key]=value
  }
}catch{}
if(!['auto','high','ultra','low'].includes(pref.quality))pref.quality='auto';
for(const key of ['fx','music','voice',...mixSliders,'motion','trauma','sensitivity'])pref[key]=clamp(pref[key],key==='sensitivity'?.25:0,key==='sensitivity'?2.5:1);
if(!['adaptive','full','off'].includes(pref.scoreMode))pref.scoreMode='adaptive';
if(!['undertow','classic'].includes(pref.scoreMix))pref.scoreMix='undertow';
if(!['streak','all','english'].includes(pref.killStyle))pref.killStyle='streak';
clarity.sanitize(pref);
function save(){return manifest.preferences()}
const fmt=n=>String(n).padStart(6,'0');
const dims=['新兵','老兵','兵王'];
let shell,surge;const links=[];
const roles=[
  {hp:56,r:1.02,speed:3.4,period:3.65,damage:12},
  {hp:104,r:1.26,speed:2.48,period:3.3,damage:14},
  {hp:160,r:1.53,speed:1.84,period:4.1,damage:16},
  {hp:1730,r:3.3,speed:1.94,period:3,damage:17},
  {hp:86,r:.92,speed:4.6,period:2.85,damage:10},
  {hp:235,r:1.36,speed:2.27,period:4,damage:18},
  {hp:52,r:.80,speed:7.3,period:2,damage:13},
  {hp:360,r:2.15,speed:3.2,period:3.25,damage:16}
];
const waves=['urvkar','hmsruiki','dverhsambk','gtkamcshubid','xrvbii'];
const waveNames=['前哨接触','交叉火力','装甲推进','空地增援','天穹主宰'];
for(const k of ['bests','tacticalBest','gearBest'])if(!Array.isArray(pref[k])||pref[k].length!==3||pref[k].some(n=>!Number.isFinite(n)))pref[k]=[0,0,0];
if(![0,1,2].includes(pref.difficulty))pref.difficulty=1;
const bestList=()=>pref.tactical?pref.gearBest:pref.bests;
const skills=[
  ['fire','超频核心','所有枪械伤害提高 25%'],
  ['shield','离子护盾','护盾上限增加 35 点'],
  ['charge','扩容弹匣','狙击枪 +3 发，其他枪 +12 发'],
  ['jump','逆流修复','每次击破恢复 7 点生命'],
  ['dash','矢量推进','滑铲与冲刺冷却缩短 35%'],
  ['bolt','风暴回路','风暴蓄能速度提高 60%']
];
const p={},s={},input={},enemies=[],shots=[],effects=[],numbers=[],packs=[];
const cv=$('#world'),hud=$('#hud'),ctx=hud.getContext('2d');
let state='menu',W,H,scale=1,low=false,display,scene,camera,environment,rig,glyph,vfx;
let lastFrame=0,density=1;
const forward=()=>new V(sin(p.yaw+p.swayX)*cos(p.pitch+p.swayY),sin(p.pitch+p.swayY),-cos(p.yaw+p.swayX)*cos(p.pitch+p.swayY));
const sideVec=()=>new V(cos(p.yaw),0,sin(p.yaw));
const range=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const damp=(x,y,rate,dt)=>mix(x,y,1-exp(-rate*dt));
const touch=()=>document.body.classList.contains('touch');
function resize(){
  W=innerWidth;H=innerHeight;
  scale=min(devicePixelRatio,2,2200/max(W,H));hud.width=round(W*scale);hud.height=round(H*scale);
  ctx.setTransform(scale,0,0,scale,0,0);
  if(!display||!rig||!bayLight)return;
  const auto=pref.quality==='auto';
  const budget=pref.quality==='low'?560000:auto?(low?990000:2800000):pref.quality==='ultra'?8360000:4200000;
  let pixelTarget=devicePixelRatio;
  if(pref.quality==='ultra')pixelTarget=max(pixelTarget,1.5);
  if(pref.quality==='high'&&!display.getContext().getContextAttributes().antialias)pixelTarget=max(pixelTarget,1.16);
  const fast=pref.quality==='low'||(auto&&low);
  bayLight.diagnostics=bayLight.quality();
  rig.setLite(fast);
  rig.scene.environment=fast?null:scene.environment;
  // The port finishes loading after the first live bay frame. Resizing
  // the canvas even to the same dimensions discards its presented image.
  // Commit size and ratio in one operation, only when they actually change.
  const ratio=min(pixelTarget,2,sqrt(budget/W/H))*(auto?density:1);
  const size=display.getSize(new T.Vector2());
  if(size.x!==W||size.y!==H||ratio!==display.getPixelRatio()||
     cv.width!==floor(W*ratio)||cv.height!==floor(H*ratio)){
    display.setDrawingBufferSize(W,H,ratio)
  }
  camera.aspect=W/H;camera.updateProjectionMatrix()
}
// Let dispatch, resize and painting run between large independent build phases.
// Preparation remains a single awaited transaction. Gameplay only sees a live scene.
function yieldBuild(){
  // A pending input wins over speculative world construction. Never queue
  // multiple builds and do not depend on idle callbacks during deployment.
  if(bayLight&&rig&&state==='menu'&&window.requestIdleCallback)
    return new Promise(done=>requestIdleCallback(done,{timeout:32}));
  return window.scheduler?.yield?.()??new Promise(done=>setTimeout(done,0))
}
// Only lighting, the renderer and shared weapon models belong on the
// first frame's critical path. The port is not part of the hangar scene.
let bayLight,bayPromise;
function prepareBay(){
  if(!bayPromise)bayPromise=Promise.all([
    $('#quayPlate').decode().catch(()=>{}),$('#backdrop').decode(),$('#hull').decode(),$('#grit').decode(),$('#wearB').decode()
  ]).then(buildBay).catch(error=>{bayPromise=null;throw error});
  return bayPromise
}
async function buildBay(){
  // The MSAA flag is immutable once the drawing surface is allocated.
  // Probe on a separate, short-lived WebGL context before choosing it.
  const probe=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'});
  const debug=probe?.getExtension('WEBGL_debug_renderer_info');
  low=!!debug&&/swiftshader|software|llvmpipe/i.test(probe.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  probe?.getExtension('WEBGL_lose_context')?.loseContext();
  const aa=!low||pref.quality==='high'||pref.quality==='ultra';
  const gl=cv.getContext('webgl2',{alpha:false,antialias:aa,powerPreference:'high-performance'})||cv.getContext('webgl');
  // A partially rendered scene must not block the existing save-rescue UI.
  if(!gl||(!gl.texStorage2D&&!gl.getExtension('OES_standard_derivatives')))throw Error('WebGL');
  display=new T.WebGLRenderer({canvas:cv,context:gl});display.autoClear=false;
  scene=new T.Scene();camera=new T.PerspectiveCamera(68,1,.055,480);camera.rotation.order='YXZ';
  bayLight=lighting(scene);
  await yieldBuild();rig=createRig();
  glyph=canvasMap(64,64,a=>{
    const f=a.createRadialGradient(32,32,1,32,32,32);
    f.addColorStop(0,'#ffffff');f.addColorStop(.34,'#ffffff8c');f.addColorStop(1,'#ffffff00');
    a.fillStyle=f;a.fillRect(0,0,64,64)
  });
  resize()
}
async function build(){
  await Promise.all([prepareBay(),document.fonts.ready]);
  if(live)return;
  rig.prepareHands();
  environment=await city(scene,bayLight);
  await yieldBuild();
  vfx=makeVFX();impacts=makeImpacts(scene);
  const cell=vfx.cell(),mount=vfx.mount();
  for(let [x,y,z] of [[-14,0,-2],[14,0,2],[0,0,-20],[0,0,22.7],
     [-46,0,-138],[6,0,-136],[-36,4,-109],[-4,8,-110],[40,0,-76],[-50,-4,-46],[45,0,-42],[49,0,-8]]){
    const root=cell.clone(),base=mount.clone();
    base.position.set(x,y+.024,z);
    root.position.set(x,y+1,z);
    scene.add(root,base);packs.push({y,root,base,pos:root.position,cooldown:0})
  }
  shell=new T.Group();
  const cage=new T.IcosahedronGeometry(4.18,1);
  for(let wireframe of [true,false]){
    shell.add(new T.Mesh(cage,new T.MeshBasicMaterial({color:0xb641fb,wireframe,transparent:true,depthWrite:false,opacity:wireframe?.65:.16})))
  }
  scene.add(shell);
  surge=new T.Group();
  for(let [width,color,opacity] of [[1,0xff1541,.44],[.21,0xff2262,.98],[.042,0xffffe8,1]]){
    const m=new T.Mesh(new T.RingGeometry(1-width/42,1+width/42,96),new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false}));
    m.rotation.x=-PI*.5;surge.add(m)
  }
  scene.add(surge);
  for(let i=0;i<2;i++){
    const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xca41fc}));
    scene.add(mesh);links.push(mesh)
  }
  resize()
}
const fallen=[];
function clearObjects(){
  fieldReset();
  for(const e of fallen)retire(e);
  fallen.length=0;
  for(let e of enemies)retire(e);
  for(let shot of shots)recycle(shot.mesh);
  for(let f of effects)recycle(f.mesh);
  enemies.length=shots.length=effects.length=numbers.length=0
}
function resetGame(mode='classic',opts={}){
  leaveField();clearFeedback();
  Object.assign(s,{mode,raid:mode==='raid'?(savedDrop=drop,raidContext(opts)):null,team:mode==='team'?teamContext(opts):null,
    lab:mode==='range'&&opts.hunt==null?labContext(opts):null,
    hunt:mode==='range'&&opts.hunt!=null?hunt.create(opts.hunt,opts.id,opts.cfg):null,clear:0,queue:'',spawn:0,banner:0,gap:Infinity,callTime:0,front:{done:true,center:new V()}});

  Object.assign(p,{pos:new V(0,0,14),eye:new V(0,1.72,14),vel:new V(),hp:100,shield:50,limit:50,
   yaw:0,pitch:.05,turn:0,lift:0,tilt:0,move:0,step:0,ground:true,jumps:2,air:0,
   dash:0,dashCD:0,dashTime:2.1,side:0,aim:0,zoom:false,heat:0,returnPitch:0,rapid:false,cycle:0,mode:primaryGun(),mag:guns.map(g=>g.mag),ammo:[],reload:0,swap:0,
   damage:1,leech:0,rate:1,energy:0,pulse:0,delay:0,kick:0,shot:false,safe:0,heal:0,pain:0,hurtAgo:0});
  Object.assign(s,{tactical:mode!=='classic'||pref.tactical,time:0,lastDischarge:null,score:0,wave:0,kills:0,combo:0,comboT:0,best:0,bullets:0,hits:0,tags:0,
    marker:0,fatal:false,crit:false,msg:'',msgT:0,surge:0,boosts:[],level:pref.difficulty,
    hurt:[.14,.86,1.08][pref.difficulty],pace:[.64,.96,1.1][pref.difficulty],bonus:[.75,1,1.6][pref.difficulty]});
  if(expedition(mode))return begin9(mode,opts);
  resetPort();resetTown();if(mode!=='classic')s.advance=false;
  const [,x,y,z,yaw]=deployments[drop];
  p.pos.set(x,y,z);p.eye.set(x,y+1.72,z);p.yaw=yaw;
  s.registered=false;sortie.init(opts);
  if(s.hunt)p.mode=s.hunt.id;
  initLoadout();movementInit();initGear();
  for(let q of packs)q.cooldown=0;
  if(mode==='classic')nextWave();
  else{
    resetAmmo();p.safe=1.5;
    if(s.raid?.induction)induction.init();
    else if(s.raid){abilityKit.init();beginRaid()}
    if(s.team)beginTeam();
    if(s.hunt)hunt.deploy(s.hunt);
    if(s.lab){beginLab();if(s.lab.yard)portUI.place()}
    walk(.001)
  }
  if(mode!=='classic')veil.issue();
  missions.start();
  portDamage.reset();fleet.reset(opts.seed||0);
  climate.reset(opts.seed||0,s.raid?.practice||s.lab||s.hunt?opts.weather:undefined)
}
function notice(txt,t=1.65){s.msg=txt;s.msgT=t}
function nextWave(){
  fieldReset();veil.issue();clearFeedback();s.callTime=0;s.wave++;s.queue=waves[s.wave-1];s.spawn=0;s.total=s.queue.length;s.gap=0;s.clear=0;s.banner=2.2;s.msgT=0;s.comboT=0;
  p.cycle=p.heat=p.returnPitch=0;resetAmmo();p.swap=p.delay=p.kick=p.reload=p.pain=0;p.safe=1.5;p.zoom=false;
  if(s.tactical){G.med=null;refreshGear()}else{p.shield=p.limit;p.hp=min(100,p.hp+32)}
  p.dashCD=p.dash=0;
  beginFront();
  if(s.mission?.chapter===6&&!s.mission.passed){town.target=s.mission.objects[0];planGuide()}
  if(!s.advance&&s.wave===5){
    p.pos.set(0,0,14);p.vel.set(0,0,0);p.yaw=0;p.pitch=.11;p.eye.set(0,1.72,14);p.ground=true;movementInit()
  }
  for(let i=0;i<(s.wave===5?1:3);i++)spawn();
  Sound.cue(s.wave===1?'start':'wave')
}
function upgrade(k){
  const id=s.offers[k];if(id===undefined)return;
  if(id===0)p.damage+=.25;
  if(id===1){
    if(s.tactical){if(!G.slots.plate&&G.kg+catalog.plate.kg<=40)G.slots.plate=makeItem('plate');else issue('plate',1)}
    else p.limit+=35
  }
  if(id===2&&!s.tactical){p.mag=p.mag.map((n,i)=>n+(guns[i].scope?3:12))}
  if(id===3)p.leech+=s.tactical?2:7;
  if(id===4)p.dashTime*=.65;
  if(id===5)p.rate+=.6;
  s.boosts.push(id);Sound.cue('upgrade');nextWave()
}
function finishWave(){
  s.run.waves=s.wave;sortie.progress();
  if(s.wave===5){finish(true);return}
  s.offers=[];
  const pool=skills.map((_,i)=>i).filter(i=>s.boosts.filter(x=>x===i).length<2);
  while(s.offers.length<3)s.offers.push(pool.splice(floor(random()*pool.length),1)[0]);
  openScreen('upgrade')
}
function finish(victory){
  if(victory)addScore(2000+p.hp*10);
  s.record=s.score>bestList()[s.level];
  if(!sortie.finish(victory?'胜利':'战败'))return dossier.retry();
  if(!s.registered)bestList()[s.level]=max(s.score,bestList()[s.level]);
  Sound.cue(victory?'victory':'lose');openScreen(victory?'victory':'lost')
}
function addScore(n){s.score+=round(n*s.bonus)}
// Ray / deck geometry query common to shots, markers and obstacle avoidance.
const rayStart=new V(),rayCenter=new V();
function freeRay(origin,dir,far,ignoreCar=null){
  // The four metre padding on each spatial bin covers a centred 8 m
  // segment. Long sight lines visit only the bins they traverse.
  for(let start=0;start<far;start+=8){
    const span=min(far-start,8);
    rayStart.copy(origin).addScaledVector(dir,start);
    rayCenter.copy(rayStart).addScaledVector(dir,span*.5);
    const t=materialHit(rayStart,dir,span,ignoreCar,true,nearby(rayCenter));
    if(t<span)return start+t
  }
  return far
}
function lineOfFire(from,to){
  const dir=to.clone().sub(from),d=dir.length();return freeRay(from,dir.normalize(),d)>=d-.05
}
function pushOut(o,r,foot,height=1.9,step=false){
  o.x=clamp(o.x,-edge+r,edge-r);o.z=clamp(o.z,north+r,south-r);
  for(const b of nearby(o)){
    if(b.off||foot>=b.h-.002||foot+height<=b.lo+.001||
       step&&(b.step||b.floor)&&b.h<=foot+.26)continue;
    if(b.car){fleet.push(b,o,r);continue}
    const dx=o.x-b.x,dz=o.z-b.z,u=b.w+r-abs(dx),v=b.d+r-abs(dz);
    if(u>0&&v>0){
      if(u<v)o.x+=dx>0?u:-u;else o.z+=dz>0?v:-v
    }
  }
}
function floorHeight(o,r,foot=o.y,step=false){
  let y=s.match?0:-4.36;
  for(const b of nearby(o))if(!b.off&&overlaps(b,o,r)&&
      b.h<=foot+(step&&(b.step||b.floor)?.26:.002))y=max(y,b.h);
  return y
}
function charge(f){
  if(s.hunt)return;
  if(p.energy<100&&p.energy+f*p.rate>=100){notice(touch()?'风暴就绪 · 点击闪电图标':'风暴就绪 · 按 X 释放');Sound.cue('shield')}
  p.energy=min(100,p.energy+f*p.rate)
}
function storm(){
  if(s.lab||s.team||s.hunt)return;
  if(p.energy<100){notice('风暴蓄能 '+floor(p.energy)+'%',.8);return}
  p.energy=0;p.pulse=.72;p.safe=1.3;Sound.cue('burst');
  for(let a of shots)recycle(a.mesh);shots.length=0;
  for(let e of enemies.slice()){
    if(s.tactical&&(p.eye.distanceTo(e.pos)>26||!lineOfFire(p.eye,e.pos)))continue;
    trail(p.eye.clone().add(new V(0,-.45,0)),e.pos,0x4bffff,.13,.24);
    strike(e,e.type===3?285:140,false,true)
  }
  notice('风暴释放 · 清除能量弹',1.1)
}
function strike(e,base,critical,ultimate=false,bullets=null,source=null){
  if(e.hp<=0)return;
  if(s.match)return s.match.hit(e.player,source==='world'?null:s.match.me,base,'胸部',null,source||'近战');
  if(s.team)return teamHit(e,attackOf(s.team.me,'近战'),base,'胸部');
  if(s.lab)return;
  if(guarded(e)){
    if(!s.msgT)notice('先击破紫色连线的护卫机',1);
    Sound.cue('hit');return
  }
  const value=round(base*(critical?1.86:1));
  let left=min(e.hp,value);
  if(bullets){
    for(let i=0;i<bullets.length&&left>0;i++){
      const [shot,n,head]=bullets[i],q=min(left,i===bullets.length-1?left:n);
      left-=q;sortie.hit(e,q,!left&&e.hp<=value,head,shot)
    }
  }else if(source!=='world')sortie.hit(e,left,e.hp<=value,critical,null,source);
  if(source==='world'){
    e.hp-=value;
    if(e.hp<=0){if(s.tactical)enemyLoot(e);enemies.splice(enemies.indexOf(e),1);retire(e)}
    return
  }
  s.damage+=min(e.hp,value);e.hp-=value;e.flash=.13;
  acknowledge(bullets?.[0][0],e,value,critical,e.hp<=0,{},false,bullets?.some(b=>b[2])?'头部':'核心');
  const n=pointText(e.pos,value,critical?'#ffed73':'#fff');
  n.pos.y+=e.r*.8;
  if(e.hp<=0){
    if(s.tactical)enemyLoot(e);
    s.kills++;s.combo=s.comboT?min(8,s.combo+1):1;s.comboT=3.5;s.best=max(s.best,s.combo);
    const call=e.type===3?6:s.kills===1?0:s.combo>1?min(5,s.combo):1;
    s.callTime=1.44;s.call=['首杀','击杀','双杀','三杀','四杀','势不可挡','首领已消灭'][call]+'  /  '+roster[e.code][0];
    Sound.cue('radio'+call);
    addScore(([100,160,240,1500,175,320,135,420][e.type]+(critical?60:0))*(1+(s.combo-1)*.25));
    p.hp=min(p.hp+p.leech,100);
    if(!ultimate)charge(10);
    if(e.type===4){
      splinters(e.pos,0xb78656,9,4);
      const mesh=take('puff',0x817b74);mesh.position.copy(e.pos);
      effects.push({mesh,size:1.04,total:.39,life:.39})
    }else{
      nova(e.pos,0xff8328,1.62*e.r,.29);splinters(e.pos,0xff6516,22,9);splinters(e.pos,ice,14,6)
    }
    Sound.cue(e.type===3?'burst':'kill',pan(e.pos));
    const i=enemies.indexOf(e);enemies.splice(i,1);
    if(e.type===4){
      e.fall=0;e.roll=(random()-.5)*.56;fallen.push(e)
    }else retire(e);
    if(e.type===3)s.surge=0;
    if(e.guard&&!enemies.some(d=>d.guard)){notice('屏障解除 · 攻击主宰');Sound.cue('shield')}
  }else{
    if(!ultimate)charge(value*.033);
    Sound.cue(critical?'critical':'hit')
  }
}
function hurt(value,source,zone='冲击',shooter=0){
  if(s.raid?.lesson)return;
  if(s.match)return s.match.hit(s.match.me,null,value,zone,null,'环境',source);
  if(p.safe>0||p.hp<=0)return;
  const beforeHP=p.hp;
  if(s.tactical)p.hp=max(0,p.hp-protectedDamage(value*s.hurt,zone));
  else{
    const damage=round(value*s.hurt),shield=min(p.shield,damage);
    if(p.shield&&shield===p.shield)Sound.cue('crack');
    p.shield-=shield;p.hp=max(0,p.hp-(damage-shield))
  }
  if(s.hunt&&beforeHP>p.hp)hunt.record('hurt',s.hunt.units[shooter-1],beforeHP-p.hp,source);
  sortie.hurtBy(beforeHP-p.hp,!p.hp,'敌方命中 · '+zone);
  p.pain=.43;p.hurtAgo=0;p.safe=.26;
  incoming(zone==='碰撞'?null:source,zone);
  Sound.cue('damage',source?pan(source):0)
}
function pan(at){
  const dx=at.x-p.eye.x,dz=at.z-p.eye.z;
  return clamp((dx*cos(p.yaw)+dz*sin(p.yaw))/max(1,hypot(dx,dz)),-1,1)
}
const models=Object.fromEntries(Object.keys(roster).map(key=>[key,[]]));
function retire(e){
  if(e.dummy)return;
  scene.remove(e.model,e.shadow);models[e.code].push({model:e.model,shadow:e.shadow})
}
function guarded(e){return e.type===3&&enemies.some(d=>d.guard)}
function spawn(extra,start){
  if(!extra&&s.spawn>=s.queue.length)return;
  const i=extra?s.total:s.spawn++,code=extra||s.queue[i],type=roster[code][1],variant=roster[code][2],data=roles[type];
  const role=['shield','scout','engineer','commander'].includes(variant)?'rifle':variant;
  const boss=type===3;
  let pos=new V();
  const ordered=s.advance&&!extra;
  if(ordered)start=frontSpawn(i,code,type);
  if(start)pos.copy(start);
  else if(s.wave===1&&i<3&&!drop){
    pos.set([0,-2.36,3.65][i],2.42+i*.52,[1.5,5.2,1.1][i])
  }else if(boss)pos.set(0,5,-9);
  else if(type===7&&range(p.pos,new V())<22)pos.set(0,7,-6);
  else if(s.wave===5&&i>3){
    const leader=enemies.find(d=>d.type===3);
    pos.set(clamp(leader.pos.x+(i===4?-8:8),-21,21),5,clamp(leader.pos.z+2,-21,21))
  }
  else{
    for(let j=0;j<20;j++){
      const a=p.yaw+(random()-.5)*(j<12?1.82:tau),r=14+random()*13;
      pos.set(clamp(p.pos.x+sin(a)*r,-56,56),3+random()*2.4,clamp(p.pos.z-cos(a)*r,north+5,south-4));
      if(range(p.pos,pos)>10&&enemies.every(e=>range(e.pos,pos)>5))break
    }
  }
  const base=arrival(pos,type,start);
  const old=models[code].pop(),model=old?old.model:actorModel(code);
  let shadow=old?.shadow;
  if(!shadow){
    shadow=new T.Mesh(new T.PlaneGeometry(4*data.r,3*data.r),new T.MeshBasicMaterial({map:glyph,transparent:true,depthWrite:false,color:0x032053,opacity:.42}));
    shadow.rotation.x=-PI/2
  }
  if(!old)model.traverse(m=>{if(m.isMesh)m.layers.enable(1)});
  if(type>=4){
    shadow.material.opacity=type===4?.75:.9;
    shadow.scale.setScalar(type===4?.72:1.25)
  }
  model.rotation.set(0,0,0);model.visible=true;
  scene.add(model,shadow);
  const hp=round(actorHealth(code)*(s.level===2?1.12:s.level===0?.86:1));
  enemies.push({order:ordered||!!(extra&&s.advance&&s.queue===waves[s.wave-1]),base,type,role,code,variant,model,shadow,pos,taskCD:0,tool:0,sent:0,ramp:0,guardHp:code==='d'?160:0,guard:!extra&&s.wave===5&&i>3,r:data.r,hp,max:hp,age:0,phase:i*2.4,fire:1.7+i%3*.78+random(),charge:0,flash:0,angry:false});
  if(!extra)s.gap=boss?1.42:2.51-.21*s.wave
}
function actorDamage(code){return {s:28,h:11,k:15,t:13,c:15}[code]||roles[roster[code][1]].damage}
function launch(e,target=p.eye){
  const type=e.type,boss=type===3;
  const origin=e.pos.clone();
  if(type===4){
    origin.y+=.32;origin.x+=.18*cos(e.facing)*e.lean;origin.z-=.18*sin(e.facing)*e.lean
  }
  if(type===5)origin.y+=.33;
  const direction=target.clone().sub(origin).normalize(),yaw=atan2(direction.x,-direction.z),pitch=Math.asin(direction.y);
  const count=boss?(e.angry?7:5):type===2||type===5||type===7?3:1;
  for(let i=0;i<count;i++){
    const a=yaw+(i-(count-1)/2)*(boss?.134:type===7?.071:.154);
    const speed=type===4?(e.role==='sniper'?55:36):type===6?19:type===7?22:10.9+type*.92;
    const vel=new V(sin(a)*cos(pitch),sin(pitch),-cos(a)*cos(pitch)).multiplyScalar(speed*s.pace);
    const pos=origin.clone();
    const mesh=take('bolt',0xff1952);mesh.position.copy(pos);
    mesh.scale.setScalar(type===4?.28:type>=5?.63:1);
    const damage=actorDamage(e.code);
    shots.push({mesh,pos,vel,from:origin.clone(),life:5,damage,shooter:e.huntIndex})
  }
  gunPing(e);e.reveal=1.7;
  if(type===4||type===5||type===7)Sound.fire({mode:e.code},origin,e,false,type===4?14:15);
  else Sound.spot('projectile',origin,'enemy',.48,1,e)
}
function opponents(dt){
  s.gap-=dt;
  const reserve=s.advance&&s.wave>1&&s.wave<5&&!s.front.activated&&s.spawn>=s.queue.length-3;
  if(!reserve&&s.gap<=0&&enemies.length<min(6,3+s.wave)&&(s.wave<5||s.spawn<4))spawn();
  if(s.surge>0){
    s.surge+=dt*10.8*s.pace;
    if(abs(range(surge.position,p.pos)-s.surge)<.56&&abs(p.pos.y)<.74&&lineOfFire(surge.position,new V(p.pos.x,p.pos.y+.36,p.pos.z)))hurt(24,surge.position);
    if(s.surge>60)s.surge=0
  }
  for(let e of enemies){
    const data=roles[e.type],boss=e.type===3;
    e.age+=dt;e.flash=max(0,e.flash-dt);
    e.reveal=max(0,(e.reveal||0)-dt);
    if(e.order&&e.type>=4&&e.type<=6&&range(e.pos,p.pos)>48&&!e.ai?.visible&&!e.charge){
      e.bank=(e.bank||0)+dt;
      if(e.bank<.05)continue;
      groundThink(e,e.bank);specialOrders(e,e.bank);e.bank=0;continue
    }
    if(e.type>=4&&e.type<=6){
      groundThink(e,dt);specialOrders(e,dt);continue
    }
    if(boss&&!e.angry&&e.hp<e.max*.5){
      e.angry=true;e.ringDelay=1.1;
      while(s.spawn<s.queue.length)spawn();
      notice('屏障展开 · 先击破两架紫线护卫',2.6);Sound.cue('burst')
    }
    if(boss&&e.angry){
      e.ringDelay-=dt;
      if(e.ringDelay<=0){
        surge.position.set(e.pos.x,.36,e.pos.z);s.surge=.04;e.ringDelay=7.5;
        Sound.cue('shield')
      }
    }
    const r=e.r,t=e.age+e.phase;
    const seen=range(e.pos,p.pos)<climate.sight(e.pos,p.eye,e.order?49:67)&&fleet.visible(e.pos);
    const intercept=e.order&&!seen&&!boss&&!e.guard&&remaining()<=3;
    if(seen){e.track=p.eye.clone();e.seenAt=e.age}
    else if(intercept){
      e.track=airExit()||p.pos;
      e.seenAt=e.age
    }else if(!e.track||e.age-e.seenAt>3){
      const anchor=e.order&&remaining()>3?s.front.center:p.pos;
      e.track=new V(anchor.x+12*sin(t*.37),2,anchor.z+12*cos(t*.37));e.seenAt=e.age
    }
    const a=atan2(e.track.x-e.pos.x,e.track.z-e.pos.z),d=range(e.track,e.pos);
    const allowed=boss?16:e.type===7?13:9+e.type*2;
    let step=clamp((d-allowed)*.36,-1,1);
    let side=sin(t*1.08)*(boss?1.26:.68);
    const speed=data.speed*s.pace*dt*(e.charge?.31:smooth(e.age));
    const noSight=!seen;
    if(noSight&&d<allowed+1)side=cos(e.phase)>0?1.65:-1.65;
    if(noSight){step=.8;e.climbUntil=e.age+1.2}
    if(e.type===7)side=1.33*sin(.75*t);
    if(intercept){step=clamp(d*.28);side=.42*sin(t)}
    e.stride=(e.stride||0)+speed*hypot(side,step);
    e.pos.x+=(sin(a)*step+cos(a)*side)*speed;
    e.pos.z+=(cos(a)*step-sin(a)*side)*speed;
    for(let other of enemies){
      if(other===e)continue;
      const dir=e.pos.clone().sub(other.pos),space=1.21*(other.r+r)-dir.length();
      if(space>0)e.pos.addScaledVector(dir.normalize(),space*dt*3.5)
    }
    const h=boss?5.35:e.type===7?6.7:2.54+e.type*.58;
    e.pos.y=damp(e.pos.y,h+sin(t*1.6)*.61+(e.age<e.climbUntil?3.65:0),2.3,dt);
    e.pos.x=clamp(e.pos.x,-edge+r,edge-r);e.pos.z=clamp(e.pos.z,north+r,south-r);
    if(boss||e.guard){
      const arena=s.advance?s.front.center:{x:0,z:0};
      e.pos.x=clamp(e.pos.x,arena.x-18,arena.x+18);e.pos.z=clamp(e.pos.z,arena.z-18,arena.z+18)
    }
    e.pos.y=max(e.pos.y,airFloor(e.pos,r));
    if(e.age<.46)continue;
    e.fire-=dt*(e.angry?1.46:1)*s.pace;
    if(e.fire<=0&&!noSight&&d<40){
      e.charge+=dt*s.pace/(boss?1.2:.88);
      if(e.charge>=1){launch(e);e.fire=data.period*(.81+random()*.28);e.charge=0}
    }else if(noSight)e.charge=0
  }
  for(let j=shots.length-1;j>=0;j--){
    const a=shots[j];
    a.life-=dt;
    const impact=freeRay(a.pos,a.vel.clone().normalize(),dt*a.vel.length());
    const blocked=impact<dt*a.vel.length();
    if(blocked){
      const h=materialHit(a.pos,a.vel.clone().normalize(),dt*a.vel.length());
      if(h)portDamage.impact(h.wall,a.damage,a.pos.clone().addScaledVector(a.vel,impact/a.vel.length()),'enemy')
    }
    if(blocked&&s.skill?.box&&materialHit(a.pos,a.vel.clone().normalize(),dt*a.vel.length())?.wall===s.skill.box)abilityKit.damage(a.damage,true);
    a.pos.addScaledVector(a.vel,blocked?impact/a.vel.length():dt);
    const upper=a.pos.y>p.pos.y+p.height*.56;
    const offset=upper?p.eye:p.pos,d=range(a.pos,offset);
    const hit=!blocked&&d<(upper?.43:.39)&&a.pos.y>p.pos.y-.08&&a.pos.y<p.pos.y+p.height;
    if(!hit&&!blocked&&!a.whizzed){
      const offset=a.pos.clone().sub(p.eye),t=offset.dot(a.vel)/a.vel.lengthSq();
      if(t>=0&&t<=dt){
        const closest=a.pos.clone().addScaledVector(a.vel,-t);
        if(closest.distanceTo(p.eye)<1.38&&lineOfFire(closest,p.eye)){
          a.whizzed=true;crossfire.pass(closest);Sound.spot('pass',closest,'whiz',.49,1.03,null,97);s.flybys++
        }
      }
    }
    if(hit)hurt(a.damage,a.from,regionHit(a.pos),a.shooter);
    if(blocked||hit||a.life<0||abs(a.pos.x)>edge||a.pos.z<north||a.pos.z>south||a.pos.y< -4.4){
      if(a.life>0)splinters(a.pos,0xff395d,6,3);
      recycle(a.mesh);shots.splice(j,1)
    }
  }
  if(!s.raid&&!s.hunt&&!enemies.length&&s.spawn>=s.queue.length&&s.front.done){
    if(!s.clear){
      Sound.cue('clear');addScore(500*s.wave);
      for(let a of shots)recycle(a.mesh);shots.length=0
    }
    s.clear+=dt
  }
}
function smooth(t){const x=clamp(t*2);return x*x*(3-2*x)}
function aimHelp(dt){
  if(s.lab?.noAssist||!pref.assist||!touch()||!input.fire)return;
  let nearest=0,dir,view=forward();
  for(let e of enemies){
    if(e.player?.side===0||e.hidden)continue;
    const delta=e.pos.clone().sub(p.eye),d=delta.length(),a=view.dot(delta.normalize());
    if(!guarded(e)&&a>max(nearest,1-min(.055,(e.r/d+.124)**2/2))&&clearLine(e.pos,p.eye)){nearest=a;dir=delta}
  }
  if(dir){
    const a=atan2(dir.x,-dir.z)-p.yaw;
    p.yaw+=atan2(sin(a),cos(a))*dt*6;p.pitch=damp(p.pitch,Math.asin(dir.y),6,dt)
  }
}
function tick(dt){
  if(!(dt>0)||s.hunt?.ends||s.raid?.ends||s.team?.ends)return;
  if(s.match)return s.match.tick(dt);
  const carry=p.delay>0?max(0,dt-p.delay):0;
  s.time+=dt;sortie.trace();
  for(let k of ['callTime','marker','penTime','banner','comboT','msgT'])s[k]=max(0,s[k]-dt);
  for(let k of ['safe','dashCD','dash','pulse','delay','pain','heal'])p[k]=max(0,p[k]-dt);
  p.hurtAgo+=dt;
  climate.step(dt);fleet.tick(dt);portDamage.tick();
  if(s.tactical&&!s.driver&&!s.board)useTick(dt);
  if(!s.tactical&&p.hurtAgo>4.2&&p.shield<p.limit)p.shield=min(p.limit,p.shield+15*dt);
  if(!s.lab||s.lab.yard)tickPort(dt);
  if(s.mode==='classic')frontTick(dt);
  if(s.raid)raidTick(dt);
  if(s.mission)missions.tick(dt);
  if(s.lab&&!s.lab.yard)labTick(dt);
  if(!s.team?.me.dead){
    if(s.skill)abilityKit.update(dt);
    if(!s.driver&&!s.board){tickMagazine(dt);walk(dt);aimHelp(dt);updateHandling(dt)}
    if(!s.team&&!s.lab)fieldTick(dt)
  }
  veil.tick(dt);
  if(pouch.open){if(s.hunt)hunt.tick(dt);if(s.raid)raidEndStep(dt);return}
  if(!s.team?.me.dead&&!s.driver&&!s.board&&!veil.blocked())trigger(dt,carry);rounds(dt);impacts.tick(dt);
  p.shot=false;updateEffects(dt);
  if(s.team)return teamTick(dt);
  if(s.lab)return;
  opponents(dt);
  if(s.hunt)return hunt.tick(dt);
  if(s.raid)return raidEndStep(dt);
  if(p.hp<=0)finish(false);
  else if(s.clear>1.38)finishWave()
}
// Reuse effect geometry and short-lived meshes across all waves.
const pool={},shapes={line:new T.BoxGeometry(),bolt:new T.SphereGeometry(.067,14,10),
   shard:new T.OctahedronGeometry(1)};
function take(name,color){
  pool[name] ||= [];
  let mesh=pool[name].pop();
  if(!mesh){
    mesh=name==='flash'?vfx.sprite('burst',0xffffff):name==='puff'?vfx.sprite('steam',0x485363):
      new T.Mesh(shapes[name],new T.MeshBasicMaterial({transparent:true,depthWrite:false}));
    mesh.name=name;
    if(name==='bolt'){
      const glow=vfx.sprite('plasma',0xffffff);
      glow.scale.setScalar(1.86);mesh.add(glow);
      const streak=vfx.sprite('plasma',0xff8974,.72);streak.scale.set(3.8,.09,1);
      mesh.add(streak);
      const tail=new T.Mesh(new T.CylinderGeometry(.074,.002,1.26,8),new T.MeshBasicMaterial({
        color:0xff3b2b,transparent:true,opacity:.65,blending:T.AdditiveBlending,depthWrite:false
      }));
      tail.rotation.x=PI/2;tail.position.z=-.63;mesh.add(tail)
    }
  }
  mesh.visible=true;mesh.material.color.set(name==='bolt'?0xffffdf:color);mesh.material.opacity=1;scene.add(mesh);return mesh
}
function recycle(mesh){pool[mesh.name].push(mesh);scene.remove(mesh)}
function trail(from,to,c,w,life){
  const mesh=take('line',c);
  mesh.position.lerpVectors(from,to,.5);mesh.scale.set(w,w,from.distanceTo(to));mesh.lookAt(to);
  effects.push({mesh,life,total:life})
}
function nova(at,c,size,life){
  const mesh=take('flash',0xffffff);mesh.position.copy(at);mesh.scale.setScalar(.02);
  mesh.material.rotation=random()*tau;
  const puff=take('puff',0x49505a);puff.material.rotation=random()*tau;
  puff.position.copy(at);puff.scale.setScalar(.01);
  effects.push({mesh:puff,size:size*1.15,life:.96,total:.96});
  size*=3.8;
  effects.push({mesh,size,life,total:life})
}
function splinters(at,c,count,force){
  for(let j=0;j<count&&effects.length<115;j++){
    const mesh=take('shard',j%4?c:0xffecae);
    mesh.position.copy(at);
    const vel=new V().randomDirection().multiplyScalar((.42+random())*force);
    mesh.lookAt(at.clone().add(vel));
    const r=.009+random()*.025,life=.18+random()*.32;
    mesh.scale.set(r,r,r*(4+random()*8));effects.push({mesh,life,total:life,vel})
  }
}
function pointText(pos,text,color){
  const rec={pos:pos.clone(),text,color,life:.56,x:random()*24-12};numbers.push(rec);return rec
}
function updateEffects(dt){
  for(let i=fallen.length-1;i>=0;i--){
    const e=fallen[i];e.fall+=dt;
    if(e.fall>1.6){retire(e);fallen.splice(i,1)}
  }
  for(let i=effects.length-1;i>=0;i--){
    let f=effects[i],mesh=f.mesh;
    f.life-=dt;
    if(f.life<=0){recycle(mesh);effects.splice(i,1);continue}
    const k=f.life/f.total;
    mesh.material.opacity=k;
    if(f.vel){f.vel.y-=dt*13;mesh.position.addScaledVector(f.vel,dt)}
    if(f.size){
      if(mesh.name==='puff'){mesh.position.y+=dt*2.7;mesh.material.opacity=k*.84;mesh.scale.setScalar(f.size*(.38+1.21*(1-k)))}
      else{mesh.scale.setScalar(f.size*(1.12-k*k));mesh.material.opacity=min(1,k*1.74)}
    }
  }
  for(let i=numbers.length-1;i>=0;i--){
    let a=numbers[i];a.life-=dt;
    if(a.life<=0)numbers.splice(i,1)
  }
}
function render(dt){
  const v=combatMotion();crossfire.frame();
  p.turn=damp(p.turn,0,12,dt);p.lift=damp(p.lift,0,12,dt);
  const baseFov=W<H?79:67,optic=wield();
  const zoom=optic.lens&&optic.cfg.sight?baseFov-360/PI*Math.atan(Math.tan(baseFov*PI/360)/optic.power):optic.zoom;
  const fov=baseFov-p.aim*zoom+(p.dash?10:p.sprint*6+p.slide*8)*v;
  camera.fov=damp(camera.fov,fov,13,dt);camera.updateProjectionMatrix();
  camera.position.copy(p.eye);
  camera.rotation.set(p.pitch+p.swayY,-p.yaw-p.swayX,-p.lean*.081-crossfire.pose.lean*.069*v+v*(-p.side*.014+sin(p.pain*28)*p.pain*.029*pref.trauma),'YXZ');
  fleet.view();camera.updateMatrixWorld();
  if(s.match)s.match.draw();
  else if(!s.lab||s.lab.yard){
    fleet.draw();portDamage.draw();

    if(!s.lab&&!s.hunt){drawLoot();drawFront()}else beacon.visible=false;
    environment(s.time,camera.position);climate.paint();vfx.atmosphere(s.time);
    if(s.raid&&(!s.raid.lesson||s.raid.lesson.step===5))drawPads();if(s.mission)missions.draw()
  }
  for(let q of packs){
    q.root.visible=q.base.visible=!s.match&&!s.team&&!s.lab&&!s.hunt&&!q.cooldown&&range(q.pos,p.pos)<42&&
      (abs(q.y-p.pos.y)<2.8||lineOfFire(p.eye,q.pos));q.pos.y=q.y+1.04+sin(s.time*3+q.pos.z)*.16;q.root.lookAt(p.eye)
  }
  shell.visible=surge.visible=false;
  for(const line of links)line.visible=false;
  if(s.wave===5){
    const boss=enemies.find(d=>d.type===3);
    if(boss&&guarded(boss)){
      shell.visible=true;shell.position.copy(boss.pos);shell.rotation.y=s.time*.4;
      enemies.filter(d=>d.guard).forEach((e,i)=>{
        const line=links[i];line.visible=true;line.position.lerpVectors(boss.pos,e.pos,.5);
        line.scale.set(.065,.065,boss.pos.distanceTo(e.pos));line.lookAt(e.pos)
      })
    }
    if(s.surge){surge.visible=true;surge.scale.setScalar(s.surge)}
  }
  for(const e of fallen){
    const fall=clamp(e.fall/.59);
    e.model.position.set(e.pos.x,(e.base||0)+1.22-.66*clamp((e.fall-1.25)/.35),e.pos.z);
    e.model.rotation.set(0,e.facing||0,0);
    e.model.scale.setScalar(e.r);
    e.model.userData.update(s.time+e.phase,0,.35*(1-fall),0,e.stride||0,{...e,fall});
    e.shadow.position.copy(e.model.position);e.shadow.position.y=(e.base||0)+.035
  }
  for(const e of enemies){
    if(e.dummy||s.match&&!e.model.visible)continue;
    e.model.position.copy(e.pos);
    if(e.type===4)e.model.position.y=(e.base||0)+1.22;
    if(e.type>=4&&e.type<=6)e.model.rotation.y=e.facing||0;
    else if(e.type===7&&e.track)e.model.rotation.set(.055,atan2(e.track.x-e.pos.x,e.track.z-e.pos.z),sin(e.age*1.46)*.11,'YXZ');
    else if(e.track)e.model.lookAt(e.track);
    e.model.scale.setScalar(e.r*(e.type>=4?1:smooth(e.age+.15)));
    e.model.userData.update(s.time+e.phase,e.charge,e.flash/.13,e.hp/e.max,e.stride||0,e);
    const y=e.base??floorHeight(e.pos,0);
    e.shadow.position.set(e.pos.x,y+.035,e.pos.z)
  }
  // Prevent close fragments and bolt tails from intersecting the near plane.
  for(const f of effects)if(f.mesh.name==='shard')f.mesh.visible=f.mesh.position.distanceToSquared(p.eye)>.42;
  for(const a of shots){
    a.mesh.visible=a.pos.distanceToSquared(p.eye)>.88;
    a.mesh.position.copy(a.pos);a.mesh.lookAt(a.pos.clone().add(a.vel))
  }
  veil.draw();
  rig.update({dt,tool:veil.pose(),pose:crossfire.pose,motion:v,time:s.time,aspect:W/H,viewBob:(p.viewBob||0)*v,move:p.move*v,run:0,side:p.side*v,kick:p.kick,reload:p.reload,aim:p.aim,dash:p.dash*6,swap:p.swap,
    sprint:p.sprint,stance:p.stance,slide:p.slide,vault:p.vault,vaultMax:p.vaultMax,lean:mix(p.lean,crossfire.pose.lean,v),land:p.land*v,
    inspect:p.inspect,melee:p.melee,wall:p.wall,empty:p.empty,breath:p.breath,shoulder:p.shoulder,heat:p.heat,
    discharge:s.lastDischarge,shotCount:s.bullets,bolt:p.chamber[p.mode],mode:p.mode,cycle:p.cycle?clamp(1-p.delay/p.cycle):1,ammo:p.ammo[p.mode],maxAmmo:p.mag[p.mode],air:clamp(p.vel.y/13,-1,1)*v,turn:p.turn*v,lift:p.lift*v});
  if(!s.lab||s.lab.yard)environment.lit.contacts.sync();
  else {labWorld.fit(camera);climate.paint()}
  if(s.match||!s.lab||s.lab.yard)environment.reflection(scene,camera,s.match?.world);
  display.clear();display.render(scene,camera);display.clearDepth();if(!s.team?.me.dead&&!s.driver&&!s.match?.me.dead&&!s.match?.me.air)display.render(rig.scene,rig.camera);

  drawHUD();portUI.draw()
}
