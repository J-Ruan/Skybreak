// A front groups neighbouring objectives. Spawn and patrol orders use
// the chosen objective, not a ring that follows the player around the map.
const fronts=[
  {name:'突破封锁',zones:[13,12],points:[[-4,0,-1],[-40,0,-1]]},
  {name:'夺取中继',zones:[9,6],points:[[-39,-4,-42],[-39,0,-72]]},
  {name:'摧毁防线',zones:[7,8,11],points:[[1,0,-69],[40,0,-69],[37,0,-43]]},
  {name:'接管指挥权',zones:[3,4,5],points:[[-40,0,-100],[0,0,-101],[40,0,-105]]},
  {name:'猎杀主宰',zones:[1,2],points:[[12,0,-133],[25,0,-137]]}
];
const operations={
  power:['断开电网',35,0,-39,11,'压制照明、侦察与防线供电'],
  scan:['雷达扫描',5,0,-139,1,'持续显示敌人位置'],
  med:['医疗站',-37,0,-102,3,'修复生命与护盾'],
  supply:['军需站',37,0,-109,5,'全武器弹药补满'],
  jam:['切断通讯',3,0,-106,4,'阻止敌军增援与共享定位'],
  crane:['移箱吊机',36,0,-67,8,'切换东西通道的掩护'],
  tunnel:['联动解锁',-6,-4,-44,10,'开放检修暗门与隧道闸口'],
  flak:['防空阵列',47,0,6,14,'自动攻击空中单位']
};
const stations=Object.entries(operations).map(([id,[name,x,y,z,zone,info]])=>({
  id,name,pos:new V(x,y,z),zone,info
}));
const stationById=id=>stations.find(t=>t.id===id);
const town={};
function resetTown(){
  relayBox.off=true;navVersion++;
  Object.assign(town,{power:false,scan:false,jam:false,flak:false,flakCD:0,tunnel:false,
    blackout:0,sweep:0,target:null,route:[],guideAt:0,echo:0,lastContact:0,radio:'',radioT:0,
    noise:[],guide:null,lights:true,missiles:0,crates:0,captures:0});
  for(const t of stations)t.cool=0;
  gridLights.color.set(0xffffff);slideCargo(0);cargo.goal=0;cargo.wait=false;
  s.advance=pref.advance!==false
}
function unpowered(){return town.power||town.blackout>0}
function radio(line){
  town.radio=line;town.radioT=3.1;Sound.cue('ping')
}
function beginFront(){
  const zone=fronts[s.wave-1];
  const n=floor(random()*zone.points.length);
  let center=new V(...zone.points[n]),zones=zone.zones;
  if(drop&&s.wave===1){
    const local=[null,[40,0,-69],[-40,0,-100],[1,8,-109],[11,-4,-42],[1,0,-69],[40,4,-146]];
    center=new V(...local[drop]);
    const i=deployments[drop][0];zones=[i,...sectors[i].exits.slice(0,2)]
  }
  const event=s.wave>1&&s.wave<5?['伏击','断电','空侦','增援'][floor(random()*4)]:'';
  s.front={center,zones,event,elapsed:0,eventDone:false,progress:0,done:!s.advance||s.wave===5,
    name:zone.name,approach:random()<.5?-1:1,activated:false};
  town.route=[];town.guide=null;town.hunting=false;
  town.guideAt=town.sweep=town.lastContact=town.radioT=town.echo=0;
  town.target=null;town.noise.length=0;
  if(s.advance&&s.wave===3)deployRelay(center);
  else relay.visible=false
}
function remaining(){
  return enemies.length+max(0,s.queue.length-s.spawn)
}
function frontSpawn(i,code,type){
  const f=s.front,c=f.center,side=f.approach*(i%2?1:-1);
  if(s.wave===1&&!drop&&i<3)return new V([0,-2.36,3.65][i],2.42+i*.52,[1.5,5.2,1.1][i]);
  if(type===3)return c.clone().add(new V(0,8,-8));
  if(s.wave===5&&i>3){
    const lead=enemies.find(e=>e.type===3);
    return (lead?.pos||c).clone().add(new V(i===4?-7:7,3,3))
  }
  if(code==='t')return new V(c.x< -16?-20:c.x>16?40:20,1,-91);
  if(s.wave===1&&!drop&&i===3)return new V(-23,1,-6);
  if(code==='g')return c.clone().lerp(p.pos,.54).add(new V(7,14,3));
  if(((i===0&&s.wave>1&&s.wave<4)||(i===1&&s.wave===5))&&p.pos.distanceTo(c)>36){
    // An advance team is waiting on the approach, one street ahead.
    const foot=groundAI.graph(.48);
    const route=foot.search(foot.nearest(p.pos,p.pos.y,6,true),foot.nearest(c,c.y,6,true));
    if(route[19]&&range(route[19],p.pos)>9)return route[19].clone().add(new V(0,1,0))
  }
  if(code==='s'&&s.wave===4)return new V(c.x< -16?-40:1,9,-96);
  if(code==='s'&&s.wave===2)return new V(-20,5,-83);
  if(type===5)return new V(c.x< -10?-20:20,1,clamp(c.z+side*9,-148,17));
  const nav=type===4||type===6?groundAI.graph(type===4?.48:.38):null;
  let pick,best=-Infinity;
  for(let k=0;k<16;k++){
    const a=i*2.39+side*(.4+random()*1.9),r=9+random()*12;
    let v=new V(clamp(c.x+sin(a)*r,-55,55),c.y,clamp(c.z+cos(a)*r,-155,22));
    if(nav){
      const n=nav.nearest(v,c.y,6);
      if(!n)continue;
      v=n.clone();v.y+=1
    }else v.y=max(4,c.y+5);
    const score=min(12,range(v,p.pos))+min(5,...enemies.map(e=>range(e.pos,v)))-
      abs(range(c,v)-14)*.15-abs(v.y-c.y-1)*.6;
    if(score>best){best=score;pick=v}
    if(score>16)break
  }
  return pick||c.clone().add(new V(7,1,4))
}
function signalTarget(e){
  // Last contacts are brief samples. Outside a ping the squad only follows
  // real audio, direct sight, a radio report or its patrol waypoints.
  const b=e.ai;
  if(!b||b.visible||b.memory&&e.age-b.lastSeen<1)return;
  // Sweep recent reports or renew a patrol around the public objective.
  if(!b.memory){b.orders=null;b.ordersEnd=0;frontPatrol(e,b)}
  b.plan=0
}
function frontPatrol(e,b){
  if(e.post)return patrolPost(e,b);
  const f=s.front,c=f.center;
  if(e.code==='s'&&e.base>=4&&remaining()>3)return new V(e.pos.x,e.base,e.pos.z);
  if(e.code==='t'&&e.age<12)return new V(c.x< -16?-20:c.x>16?40:20,0,c.z+1);
  if(b.orders&&e.age<b.ordersEnd&&range(e.pos,b.orders)>1.4)return b.orders;
  const k=(b.leg=(b.leg||0)+1);
  const dir=e.phase+k*2.4;
  b.ordersEnd=e.age+8;
  if(k%3===2&&e.type===4){
    const next=sectors[f.zones[(k+floor(e.phase))%f.zones.length]];
    b.orders=new V(...next.entry);
    if(range(b.orders,c)>36)b.orders.lerp(c,.5)
  }else b.orders=new V(c.x+sin(dir)*6,c.y,c.z+cos(dir)*6);
  b.plan=0;
  return b.orders
}
function frontEvent(){
  const f=s.front,c=f.center;
  f.eventDone=true;
  switch(f.event){
    case '断电':
      if(!town.power){town.blackout=16;radio('电网故障 · 防区断电 16 秒')}
      else radio('电网已切断 · 敌军夜视离线');
      break;
    case '空侦':
      if(!unpowered()&&!town.jam){
        spawn('u',c.clone().add(new V(9,10,2)));s.total++;
        s.marked=5;groundNoise(p.eye,60);radio('敌方空侦 · 位置暴露')
      }else radio('空侦链路被阻断');
      break;
    default:
      if(town.jam&&f.event==='增援'){radio('已拦截增援呼叫');break}
      const ambush=f.event==='伏击';
      const pos=ambush?p.pos.clone().add(new V(-sin(p.yaw)*13,1,cos(p.yaw)*13)):
        c.clone().add(new V(f.approach*17,1,-11));
      spawn(ambush?'k':'r',pos);s.total++;
      radio(ambush?'侧后方猎犬伏击':'敌方步兵增援抵达')
  }
}
function nearestStation(){
  if(s.team||s.lab)return;
  let best=2.7,out;
  for(const t of stations){
    const d=range(t.pos,p.pos);
    if(d>=best||abs(p.pos.y-t.pos.y)>1.65)continue;
    const aim=t.pos.clone();aim.y+=1.58;
    if(!lineOfFire(p.eye,aim))continue;
    best=d;out=t
  }
  return out
}
function stationLabel(t){
  if(t.cool>0)return t.name+' '+ceil(t.cool)+'s';
  if(t.id==='crane')return cargo.goal!==cargo.f?'吊机运行中':'移动货箱';
  if(town[t.id]===true)return t.name+' · 已启用';
  return t.name+(s.tactical&&t.uses!=null?' ×'+t.uses:'')
}
function activateStation(){
  const t=nearestStation();
  if(state!=='play'||!t||t.cool>0||town[t.id]===true)return;
  if(s.tactical&&(t.id==='supply'||t.id==='med')){
    if(!t.uses){notice('本局配额已用完');return}
    if(!canEdit())return notice('动作中，稍后再试');
    if(t.id==='med'){
      if(p.hp===100)return notice('生命已满');
      p.hp=min(100,p.hp+65);G.counts.station++;Sound.cue('heal')
    }else{
      const [k,n]=reservePack(),main=issue(k,n),side=issue('light',12);
      if(!main||!side)notice('空间不足 · 余量放在附近地面');
      s.resupplies++;Sound.cue('resupply')
    }
    --t.uses;t.cool=15;movementNoise(14);town.target=null;town.guideAt=0;
    radio((t.id==='med'?'医疗完成':'定量补给')+' · 余 '+t.uses+' 次');return
  }
  if(s.raid&&t.id==='scan'){
    s.raid.scan=9;t.cool=45;movementNoise(48);radio('局部扫描 42 m · 九秒');return
  }
  switch(t.id){
    case 'med':p.hp=100;p.shield=p.limit;t.cool=32;Sound.cue('heal');break;
    case 'supply':
      p.reload=0;p.ammo=p.mag.slice();p.reserve=weaponSpec.map(w=>w.reserve);p.chamber.fill(false);p.empty=false;t.cool=25;Sound.cue('resupply');break;
    case 'crane':
      if(cargo.f!==cargo.goal)return;
      cargo.goal=1-cargo.goal;break;
    case 'tunnel':
      for(const b of lifts)if(b.y<0&&b.door)b.goal=1;
      t.cool=4;break;
    default:town[t.id]=true
  }
  radio(t.info);movementNoise(14);town.target=null;town.guideAt=0
}
function facilityTick(dt){
  for(const key of ['radioT','blackout','flakCD','sweep','guideAt'])town[key]=max(0,town[key]-dt);
  for(const t of stations)t.cool=max(0,t.cool-dt*(hasRole(6)?1.21:1));
  advanceCargo(dt);
  if(town.flak&&!town.flakCD){
    const from=stationById('flak').pos.clone().add(new V(0,2,0));
    const e=enemies.find(q=>(q.type<3||q.type===7)&&!q.guard&&q.age>1);
    if(e){
      const high=e.pos.clone();high.y+=12;
      const launchPoint=from.clone();launchPoint.y=high.y=max(25,high.y);
      if(lineOfFire(from,launchPoint)&&lineOfFire(launchPoint,high)&&lineOfFire(high,e.pos)){
        trail(from,launchPoint,0x74eaff,.066,.24);trail(launchPoint,high,0x74eaff,.066,.24);trail(high,e.pos,0xffc862,.08,.24);
        strike(e,24,false,true);town.missiles++;town.flakCD=3.8
      }
    }
  }
}
function captureFront(){
  const f=s.front;
  if(f.done)return;
  relayBox.off=true;navVersion++;f.activated=true;f.done=true;f.progress=1;town.captures++;town.guideAt=0;
  relay.visible=false;
  for(const e of enemies)e.reveal=max(e.reveal||0,3);
  addScore(350);charge(20);radio(f.name+'完成 · 敌情已同步')
}
function captureState(at=p.pos,eye=p.eye){
  const c=s.front.center;
  if(abs(at.y-c.y)>=1.7)return {text:'前往信标楼层'};
  if(at.distanceTo(c)>=5)return {text:'进圈'};
  if(!lineOfFire(eye,c.clone().add(new V(0,.9,0))))return {text:'绕至信标一侧'};
  return {ok:true,text:'坚守'}
}
function frontTick(dt){
  facilityTick(dt);
  const f=s.front,c=f.center,d=p.pos.distanceTo(c);
  f.elapsed+=dt;
  if(s.advance){
    if(!f.activated&&d<23){
      f.activated=true;radio(sectorAt(c).name+' · '+f.name)
    }
    if(f.activated&&f.event&&!f.eventDone&&f.elapsed>5&&s.spawn<s.queue.length)frontEvent();
    if(!f.done&&s.wave!==3){
      const exposed=!s.driver&&captureState().ok;
      f.progress=clamp(f.progress+(exposed?dt/1.65:-dt*.14));
      if(f.progress===1)captureFront()
    }
    if(!f.done&&s.wave===3&&town.power)captureFront()
  }
  if(town.target&&(town.target.id?nearestStation()===town.target:p.pos.distanceTo(town.target.pos)<2.55)){
    town.target=null;town.guideAt=0
  }
  updateIntel(dt)
}

function gunPing(e){
  e.shotAt=s.time;
  town.noise.push({pos:e.pos.clone(),time:s.time});
  if(town.noise.length>16)town.noise.shift()
}
function trackContact(e,precise=false){
  const pos=e.pos.clone();
  if(!precise){
    pos.x=round(pos.x/4)*4;pos.z=round(pos.z/4)*4
  }
  e.intel={pos,stamp:s.time,precise}
}
function updateIntel(dt){
  const last=s.spawn===s.queue.length&&enemies.length<=3;
  const lone=last&&enemies.length===1;
  const scan=town.scan||!s.tactical;
  town.lastContact+=dt;
  town.echo-=dt;
  if(town.echo<=0){
    town.echo=.17;
    for(const e of enemies){
      const seen=clearLine(p.eye,e.pos);
      if(seen)town.lastContact=0;
      if(seen||lone||scan||e.type===3||e.reveal>0)trackContact(e,true)
    }
  }
  const hunting=last||town.lastContact>=5;
  if(hunting&&!town.hunting)town.sweep=0;
  town.hunting=hunting;
  if(!town.sweep&&enemies.length){
    town.sweep=lone?1.4:last?2.6:4;
    if(hunting||town.scan){
      for(const e of enemies){
        if(!e.intel||s.time-e.intel.stamp>.25)trackContact(e,scan||lone);
        if(hunting&&e.order&&e.type>=4&&e.type<=6)signalTarget(e)
      }
      if(hunting&&!town.radioT){
        const spot=sectorAt(enemies[0].pos);
        radio('侦听 / '+spot.name+' · '+enemies.filter(e=>sectorAt(e.pos)===spot).length+' 个信号')
      }
    }
  }
  if(!town.guideAt||town.revision!==navVersion)planGuide()
}
function guideDestination(){
  if(s.raid&&!town.target)return;
  if(town.target)return {pos:town.target.pos,label:town.target.name,kind:'pin'};
  if(s.advance&&!s.front.done)return {pos:s.front.center,label:s.front.name,kind:'site'};
  let cost=Infinity,chosen;
  for(const e of enemies){
    if(guarded(e)||!e.intel||s.time-e.intel.stamp>7)continue;
    const v=e.intel.pos,d=v.distanceTo(p.eye)-(e.guard?100:0);
    if(d<cost){cost=d;chosen={pos:v,label:roster[e.code][0],kind:'enemy',e}}
  }
  if(chosen)return chosen;
  if(s.advance&&remaining()>0)return {pos:s.front.center,label:'集结',kind:'site'}
}
// If a roof separates the last aircraft and the player, converge on an
// outdoor lane. Guiding to the aircraft's XZ would just chase its shadow.
function airExit(){
  if(p.eye.y<0){
    const x=p.pos.x< -20?-40:p.pos.x>20?40:0;
    return new V(x,0,-24)
  }
  const room=rooms.find(b=>overlaps(b,p.pos,0)&&p.eye.y<b.h);
  if(room)return new V(room.x,0,room.z+room.d+5)
}
function planGuide(){
  town.guideAt=.56;town.revision=navVersion;
  const goal=town.guide=guideDestination();
  if(!goal){town.route=[];return}
  const nav=groundAI.graph(.48),from=nav.nearest(p.pos,p.pos.y,8,true);
  const v=goal.pos,q=goal.e;
  let to;
  if(goal.kind==='site'&&!s.front.done&&s.wave!==3){
    for(let i=0;i<=12;i++){
      const n=nav.nearest(new V(v.x+sin(i*2.4)*i/3,v.y,v.z+cos(i*2.4)*i/3),v.y,4,true);
      if(n&&captureState(n,n.clone().add(new V(0,1.65,0))).ok){to=n;break}
    }
  }
  if(q&&q.base==null){
    // Find an accessible firing position outside instead of pointing at a ceiling.
    const exit=airExit();
    if(clearLine(p.eye,v))to=from;
    else if(exit){
      to=nav.nearest(exit,0,6,true);
      goal.exit=true
    }else{
      const eye=new V();
      let best=Infinity,outside;
      for(let i=0;i<20;i++){
        const a=i*2.4,r=8+i*1.2;
        const n=nav.nearest(new V(v.x+r*sin(a),0,v.z+r*cos(a)),0,3,true);
        if(!n||n.y<0||indoors(n)||n.distanceToSquared(p.pos)>=best)continue;
        eye.copy(n);eye.y+=1.65;
        if(!outside||n.distanceToSquared(p.pos)<outside.distanceToSquared(p.pos))outside=n;
        if(lineOfFire(eye,v)){best=n.distanceToSquared(p.pos);to=n}
      }
      to||=outside
    }
  }
  to||=nav.nearest(v,q?q.base??0:v.y,14,true);
  if(from&&to&&town.dest===to&&town.pathVersion===navVersion){
    const index=town.route.indexOf(from);
    if(index>=0){town.route=town.route.slice(index);return}
  }
  town.dest=to;town.pathVersion=navVersion;
  town.route=nav.search(from,to)
}
