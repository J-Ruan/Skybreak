// Combatants survive respawns. Bodies and magazines belong to one life.
// Projectiles snapshot a player ID and life number, never a pooled actor.
let arenaDecor,teamChoice=3,teamMod=true;
const teamNames=['你','白鲨','长风','雁尾','霜雷','赤隼','夜叉','流火','铁骑','焦土'];
const laneStarts=[[-31,-13],[-34,-3],[-30,4],[-33,12],[-30,19],[-37,17],[-37,-14],[-28,-7]];
function teamContext(opts){
  const players=teamNames.map((name,id)=>({name,id,side:+(id>=5),kills:0,deaths:0,assists:0,damage:0,
    next:id?[3,0,2,5,1][id%5]:opts.id??teamChoice,mod:id?true:opts.mod??teamMod,life:0,dead:true,lane:id%5}));
  return {players,me:players[0],score:[0,0],left:360,cap:40,events:[],feed:[],danger:[],proxy:{type:4,player:players[0],pos:new V()},respawns:0}
}
function beginTeam(){
  const t=s.team;
  if(!arenaDecor){
    arenaDecor=new T.Group();scene.add(arenaDecor);
    for(const sign of [-1,1]){
      const tint=sign<0?0x32e9ff:0xff5b23,mat=new T.MeshBasicMaterial({color:tint});
      const tex=canvasMap(512,160,a=>{
        a.fillStyle='#081d2a';a.fillRect(0,0,512,160);a.font='bold 76px sans-serif';a.fillStyle=sign<0?'#4ef0ff':'#ff7749';
        a.textAlign='center';a.fillText(sign<0?'A  /  霜潮':'B  /  赤潮',256,106)
      });
      for(const z of [-13,4,18]){
        const flag=new T.Sprite(new T.SpriteMaterial({map:tex}));
        flag.scale.set(5.6,1.75,1);flag.position.set(36*sign,5,z);arenaDecor.add(flag)
      }
      for(const [x,z,w,d] of [[sign*39,0,.18,44],[0,sign*22,78,.18]]){
        const strip=new T.Mesh(new T.BoxGeometry(w,.065,d),mat);strip.position.set(x,.043,z);arenaDecor.add(strip)
      }
    }
  }
  arenaDecor.visible=true;
  const nav=groundAI.graph(.48);
  t.bases=[-1,1].map(side=>laneStarts.map(([x,z])=>nav.nearest(new V(-x*side,0,z),0,6,true)).filter(n=>n&&n.y===0&&abs(n.x)<39&&abs(n.z)<22));
  for(const u of t.players)teamSpawn(u,true);
  announce('团队竞技开始','team','score')
}
function chooseBirth(u){
  const t=s.team;let best=-Infinity,point;
  for(const [j,n] of t.bases[u.side].entries()){
    const eye=n.clone();eye.y+=1.6;
    if(nearby(n).some(b=>!b.off&&b.h>.1&&b.lo<2&&overlaps(b,n,.46)))continue;
    let value=-abs(j-u.lane)*.7;
    for(const other of t.players){
      if(other.dead)continue;
      const d=range(other.actor.pos,n);
      if(other.side===u.side)value-=d<2?100:0;
      else value-=max(0,16-d)*4+(d<50&&clearLine(eye,other.actor.pos)?30:0)
    }
    for(const v of t.danger)if(s.time-v.time<7&&range(v.pos,n)<7)value-=14;
    if(flights.some(f=>range(f.pos,n)<5&&f.shot.attack?.side!==u.side))value-=15;
    if(value>best){best=value;point=n}
  }
  return {point,best}
}
function teamSpawn(u,force=false){
  const t=s.team,{point,best}=chooseBirth(u);
  if(!point||!force&&best< -28&&u.wait> -1.5)return;
  const at=point.clone(),id=u.next,cfg=u.mod?bench.read(id):{};
  Object.assign(u,{dead:false,life:u.life+1,shield:best< -28?2.6:1.65,weapon:id,cfg,credits:new Map(),sound:-99,noisyAt:null,wait:0});
  const yaw=u.side?-PI/2:PI/2;
  if(u===t.me){
    resetInput();movementInit();initLoadout();
    clearFeedback();Object.assign(p,{hp:100,yaw,pitch:0,ground:true,aim:0,reload:0,delay:0,swap:0,kick:0,heat:0,returnPitch:0,pain:0,safe:0,turn:0,lift:0,pulse:0,heal:0,dash:0,dashCD:0,cycle:0});
    p.pos.copy(at);p.eye.copy(at);p.eye.y+=1.72;p.vel.set(0,0,0);
    G.bag.fill(null);G.bag[0]=makeItem(caliber(id),weaponSpec[id].reserve);
    if(caliber(id)!=='light')G.bag[1]=makeItem('light',24);
    G.slots={main:makeItem('w'+id,1,cfg),side:makeItem('w14'),head:makeItem('h1'),body:makeItem('v1'),plate:null,second:null};
    G.slots.main.rounds=derive(id,cfg).mag;
    G.active='main';G.hit=null;refreshGear();u.actor=t.proxy;u.armor=G.slots;updateProxy()
  }else{
    spawn('r',at.add(new V(0,1,0)));
    const e=u.actor=enemies.at(-1),b=groundAI.init(e),gun=derive(id,cfg);
    u.armor={head:makeItem('h1'),body:makeItem('v1')};
    Object.assign(e,{player:u,hp:100,max:100,facing:yaw,phase:u.id*2.3,gun,ammo:gun.mag,
      spare:weaponSpec[id].reserve,nextSense:0,delay:.46,leg:0});
    b.mode='flank';b.kit={...b.kit,speed:5.4};b.fire=0
  }
  if(u.life>1)t.respawns++;
  if(u.id)u.next=(u.next+5)%14
}
function updateProxy(){
  const e=s.team.proxy;
  e.pos.copy(p.pos).lerp(p.eye,.70);e.base=p.pos.y;e.facing=-p.yaw;e.hp=p.hp
}
function attackOf(u,source='射击'){
  return {id:u.id,life:u.life,side:u.side,weapon:u.id?u.weapon:p.mode,source}
}
function bodyRegion(hit,end){
  if(hit.target===s.team?.proxy||hit.target===s.match?.me.actor)return regionHit(end);
  return {head:'头部',chest:'胸部',body:'腹部',limb:end.y<hit.target.base+.7?'腿部':'手臂',core:'核心',shell:'外壳'}[hit.zone]
}
function teamHit(e,attack,value,zone,shot=null,contact=null){
  const t=s.team,u=e.player,k=t.players[attack?.id];
  if(t.ends||u.dead||u.actor!==e||u.shield>0||k?.side===u.side)return;
  if(!u.id)value*=s.hurt;
  const {damage,absorbed,broken}=armorDamage(u.armor,value,zone);
  const actual=min(e.hp,damage);e.hp-=actual;e.flash=.13;
  if(k){
    k.damage+=actual;u.credits.set(k.id,{time:s.time,n:(u.credits.get(k.id)?.n||0)+actual});
    if(!k.id){
      sortie.hit(e,actual,!e.hp,zone==='头部',shot);
      acknowledge(shot,e,actual,zone==='头部',!e.hp,{absorbed,broken},contact?.through);
      if(contact&&(actual||absorbed))bodyEffect(contact,absorbed);
      s.damage+=actual;
      const number=pointText(e.pos,actual,'#fff');if(!actual)number.text='';
      if(actual||absorbed)Sound.cue(!e.hp?'kill':broken?'crack':zone==='头部'?'critical':absorbed?'ricochet':'hit')
    }
  }
  if(!u.id){
    sortie.hurtBy(actual,!e.hp,k?guns[attack.weapon].name+' · '+zone:'环境');
    p.hp=e.hp;p.pain=.43;refreshGear();G.hit={zone,absorbed,broken,until:s.time+1.6};
    incoming(k?.actor?.pos,attack?.source||'环境');
    Sound.cue('damage')
  }
  if(e.hp)return;
  if(!u.id)Sound.reset();
  u.dead=true;u.wait=3;u.deaths++;
  const assists=[];
  if(k){
    k.kills++;t.score[k.side]++;
    for(const [id,c] of u.credits)if(id!==k.id&&s.time-c.time<7){t.players[id].assists++;assists.push(id)}
  }
  const event={time:+s.time.toFixed(3),shooter:k?.id??null,team:k?.side??null,life:attack?.life,target:u.id,targetLife:u.life,
    weapon:k?guns[attack.weapon].name:'环境',source:attack?.source||'坠落',assists};
  if(assists.includes(0))sortie.progress();
  t.events.push(event);t.feed.push(event);if(t.feed.length>4)t.feed.shift();
  t.danger.push({pos:e.pos.clone(),time:s.time,side:u.side});if(t.danger.length>12)t.danger.shift();
  if(u.id){
    enemies.splice(enemies.indexOf(e),1);e.fall=0;e.roll=.17;fallen.push(e)
  }else{resetInput();t.death=event;p.reload=p.swap=p.melee=p.inspect=0}
  const [a,b]=t.score;
  if(max(a,b)>=t.cap||t.extra&&a!==b)return endTeam();
  if(max(a,b)===t.cap-1)announce('赛点','point','score',7);
  else if(a===b)announce('双方追平','draw','score');
  else if(abs(a-b)===1)announce(a>b?'我方领先':'敌方领先',a>b?'lead':'behind','score')
}
function fireBot(e,target){
  const u=e.player,g=e.gun,id=u.weapon;
  const origin=e.pos.clone();origin.y+=.32;
  if(!clearLine(origin,target.pos))return;
  const shot={mode:id,gun:g,attack:attackOf(u),damage:1};
  const axis=target.pos.clone().sub(origin),d=axis.length();
  axis.y+=6*d*d/weaponSpec[id].speed**2+.075;
  axis.normalize();
  const spread=g.spread*.45+(u.side?[.115,.042,.032][s.level]:.045);
  for(let i=0;i<g.pellets;i++){
    const vel=axis.clone().add(new V(random()-.5,random()-.5,random()-.5).multiplyScalar(spread)).normalize().multiplyScalar(weaponSpec[id].speed);
    flights.push({pos:origin.clone(),out:origin,vel,d:0,power:1,shot,tracer:i===0,assist:false})
  }
  u.shield=0;u.sound=s.time;u.noisyAt=e.pos.clone();e.ammo--;e.delay=60/g.rpm;
  if(!(e.delay>0))e.delay=60/dialRPM(g);
  if(u.side)e.delay/=s.pace;
  if(e.ammo%5===0)e.delay+=.27;
  Sound.fire(shot,origin,u)
}
function supportLane(e,b,side){
  const team=s.team.players,u=e.player;
  const friends=team.filter(v=>v!==u&&!v.dead&&v.side===u.side);
  const buddy=friends.find(v=>(v.id?v.actor.reload:p.reload)&&range(e.pos,v.actor.pos)<14);
  const danger=s.team.danger.findLast(q=>q.side===u.side&&s.time-q.time<3&&range(e.pos,q.pos)<16);
  const contact=b.memory||buddy?.actor.ai?.memory||danger?.pos;
  b.support=buddy?.id??null;
  b.intent=e.reload?'cover':buddy?'support':b.visible?'engage':contact?'search':'advance';
  if(!contact&&!buddy)return null;
  const center=buddy?.actor.pos||contact;
  const crowded=friends.some(v=>range(v.actor.ai?.post||v.actor.pos,center)<3);
  if(!buddy&&!crowded&&!danger)return contact;
  // Score just a few nearby offsets, then route once to the chosen side.
  let goal,high=-Infinity;
  for(const k of [1,-1,2,-2]){
    const q=b.nav.nearest(point9(center.x+side*(buddy?3:-4),center.z+3*k),0,3);
    if(!q||abs(q.x)>38||abs(q.z)>21)continue;
    const score=(contact&&clearLine(q.clone().add(new V(0,1.2,0)),contact)?3:0)-
      .2*range(e.pos,q)-(danger&&range(danger.pos,q)<4?5:0)-
      7*friends.some(v=>range(q,v.actor.ai?.post||v.actor.pos)<2.8);
    if(score>high){high=score;goal=q}
  }
  return goal||center
}
function teamThink(e,dt){
  const t=s.team,u=e.player,b=e.ai;
  e.age+=dt;e.flash=max(0,e.flash-dt);e.delay-=dt;e.nextSense-=dt;b.plan-=dt;
  if(e.nextSense<=0){
    e.nextSense=.115;
    let dist=Infinity,chosen;
    for(const v of t.players){
      if(v.dead||v.side===u.side)continue;
      const q=v.actor,d=range(e.pos,q.pos);
      if(v.noisyAt&&s.time-v.sound<.26&&range(e.pos,v.noisyAt)<22){
        e.memory=point9(round(v.noisyAt.x/4)*4,round(v.noisyAt.z/4)*4,1.2);e.expire=v.sound+2;e.source='sound'
      }
      if(d>44||d>=dist)continue;
      if((d<6||(q.pos.x-e.pos.x)*sin(e.facing)+(q.pos.z-e.pos.z)*cos(e.facing)>d*.1)&&clearLine(e.pos,q.pos)){chosen=q;dist=d}
    }
    if(chosen!==e.target)e.delay=max(e.delay,(u.side?[1.05,.44,.34][s.level]:.45));
    if(e.target!==chosen)b.plan=0;
    e.target=chosen;b.visible=!!chosen;
    if(chosen){
      e.source='sight';e.memory=chosen.pos.clone();e.expire=s.time+3;
      for(const f of enemies)if(f!==e&&!f.target&&f.player.side===u.side&&range(e.pos,f.pos)<12){
        f.source='squad';f.memory=e.memory.clone();f.expire=s.time+1.6
      }
    }
    b.memory=s.time<e.expire?e.memory:null
  }
  if(e.target&&(e.target.player.dead||e.target.player.actor!==e.target||!clearLine(e.pos,e.target.pos))){
    e.target=null;b.visible=false;b.plan=0
  }
  if(s.time>=e.expire&&e.memory){b.memory=e.memory=null;b.plan=0}
  if(e.reload){
    e.reload+=dt/e.gun.load;
    if(e.reload>=1){Sound.spot('ready',e.pos,'metal',.31,1.19,u);e.ammo=min(e.gun.mag,e.spare);e.spare-=e.ammo;e.reload=0}
  }else if(!e.ammo){
    if(e.spare){e.reload=.001;b.plan=0;Sound.spot('reload',e.pos,'slide',.32,1,u)}
    else if(u.weapon!==14){u.weapon=14;e.gun=derive(14);e.ammo=12;e.spare=24;e.delay=.42}
    else if(e.target&&range(e.pos,e.target.pos)<2&&e.delay<=0&&clearLine(e.pos,e.target.pos))teamHit(e.target,attackOf(u,'近战'),132,'胸部')
  }
  if(b.plan<=0||b.version!==navVersion){
    b.plan=.68+u.id*.019;b.version=navVersion;
    const side=u.side?-1:1;
    const goal=b.post=supportLane(e,b,side)||new V(side*(e.leg%2?24:0),0,[-15,-8,0,9,17][u.lane]);
    if(!b.memory&&range(e.pos,goal)<3){e.leg++;if(e.leg%2===0)u.lane=(u.lane+2)%5}
    const nav=b.nav,from=nav.nearest(e.pos,e.base,5);
    if(e.reload&&b.memory)b.route=nav.search(from,from,(v,cost)=>cost+(clearLine(v.clone().add(new V(0,1.2,0)),b.memory)?14:0));
    else if(e.target&&e.ammo&&range(e.pos,e.target.pos)<30&&b.support==null&&
      !t.players.some(v=>v!==u&&!v.dead&&v.side===u.side&&range(v.actor.pos,e.pos)<1.4))b.route=[];
    else b.route=nav.search(from,nav.nearest(goal,0,6)).slice(1)
  }
  const look=b.memory||b.route[0];
  if(look)e.facing=atan2(look.x-e.pos.x,look.z-e.pos.z);
  e.alert=e.target?1:.44;
  if(e.target&&!e.reload&&e.delay<=0&&e.ammo)fireBot(e,e.target);
  groundAI.traverse(e,b,dt,u.side?dt*s.pace:dt);
  e.pos.x=clamp(e.pos.x,-38.9,38.9);e.pos.z=clamp(e.pos.z,-21.9,21.9)
}
function teamTick(dt){
  const t=s.team;if(t.ends)return;
  updateProxy();
  if(!p.hp&&!t.me.dead){t.proxy.hp=1;t.me.shield=0;teamHit(t.proxy,null,99,'腿部')}
  for(const u of t.players){
    if(u.dead){u.wait-=dt;if(u.wait<=0)teamSpawn(u);continue}
    u.shield=max(0,u.shield-dt);
    if(u.id)teamThink(u.actor,dt)
  }
  t.left-=dt;if(t.left<=1e-7){
    if(t.score[0]===t.score[1]&&!t.extra){t.left=30;t.extra=true;announce('加时首杀决胜','overtime','score',9)}
    else endTeam()
  }
  if(!$('#scores').hidden&&floor(s.time*100)%20===0)scorePanel()
}
function teamTable(){
  const t=s.team;
  return '<div class="scores">'+['◆ 霜潮','▲ 赤潮'].map((name,i)=>'<table><tr><th>'+name+' '+t.score[i]+'</th><th>淘汰</th><th>阵亡</th><th>助攻</th><th>伤害</th></tr>'+
    t.players.filter(v=>v.side===i).sort((a,b)=>b.kills-a.kills).map(u=>'<tr class="'+(u===t.me?'me':'')+'"><td>'+u.name+'</td><td>'+u.kills+'</td><td>'+u.deaths+'</td><td>'+u.assists+'</td><td>'+u.damage+'</td></tr>').join('')+'</table>').join('')+'</div>'
}
function scorePanel(){$('#scores').innerHTML=teamTable()}
function endTeam(){
  const t=s.team;if(t.ends)return;Sound.reset();t.ends=true;
  for(const v of t.players)v.wait=null;
  const [a,b]=t.score,result=a===b?'平局':a>b?'胜利':'战败';
  const best=t.players.slice().sort((u,v)=>v.kills-u.kills||v.damage-u.damage)[0];
  const saved=sortie.finish(result);if(!saved)return dossier.retry();
  announce(result);
  finishPanel('团队竞技　/　'+result,'<div class="balance">'+a+'　:　'+b+'</div><p>最佳队员　'+best.name+' · '+best.kills+' 次淘汰　/　'+clockText(s.time)+(saved?'':' · 未保存')+'</p>'+dossier.summary(saved)+teamTable()+btn('restart','再战一局',true)+btn('menu','返回主菜单'))
}
function teamLabel(e,project,text,box){
  const [x,y,behind]=project(e.pos.clone().add(new V(0,.91,0))),u=e.player;
  if(behind||y<70||!clearLine(p.eye,e.pos))return;
  const tint=u.side?'#ff7b50':'#4efffc';
  box(x-23,y-3,46,4,'#05131f');box(x-23,y-3,46*e.hp/100,4,tint);
  text((u.side?'▲ ':'◆ ')+u.name+(u.shield?' · 保护':''),x,y-15,14,tint,'center',true,true)
}
function teamHUD({c,b,w,head,vertical,text,box}){
  const t=s.team,u=t.me;
  box(c-119,head,238,53,'#071924ef');
  for(const side of [0,1])text(t.score[side],c+(side?83:-83),head+27,30,side?'#ff794d':'#54fcff');
  text(clockText(t.left),c,head+17,21);text(t.extra?'加时首杀':'目标 40',c,head+39,13,'#f7f7ff','center',true);
  let y=vertical?109:87;
  for(const f of t.feed)if(s.time-f.time<5){
    text((f.team?'▲ ':'◆ ')+(t.players[f.shooter]?.name||'环境')+'　'+f.weapon+'　'+t.players[f.target].name,w-24,y,14,f.team?'#ff9566':'#76fffc','right',true,true);y+=23
  }
  if(u.dead){
    const f=t.death;
    const deathY=b+min(147,b*.42);box(c-168,deathY,336,78,'#051622ef');
    text((t.players[f.shooter]?.name||'环境')+'　/　'+f.weapon+'　 本人输出 '+u.damage,c,deathY+22,16,'#ff935c','center',true);
    text('复活 '+max(0,u.wait).toFixed(1)+' s　·　'+guns[u.next].name+'　B 换装',c,deathY+54,17,'#fff','center',true)
  }else if(u.shield>0)text('保护 '+u.shield.toFixed(1)+' s · 开火解除',c,head+76,15,'#63fff5','center',true,true)
}
function gunPicker(action,selected,k9=false){
  return '<div class="items">'+guns.slice(0,k9?15:14).map((g,id)=>'<button data-do="'+action+id+'" class="'+(id===selected?'chosen':'')+'">'+itemPicture('w'+id)+'<b>'+g.name+'</b></button>').join('')+'</div>'
}
let chosenGun,chosenMod;
function teamSetup(dead=false,editing=false){
  if(!editing){chosenGun=teamChoice;chosenMod=teamMod}
  let last='';
  try{
    const r=manifest.data.team;
    if(r&&[r.kills,r.assists,r.deaths].every(Number.isFinite))last='上局淘汰 / 阵亡 / 助攻　'+r.kills+' / '+r.deaths+' / '+r.assists
  }catch{}
  sheet(dead?'respawn':'teamSetup','团队竞技　/　离线人机 5 v 5',(dead?'':dims.map((n,i)=>btn('arenaLevel'+i,n,pref.difficulty===i)).join(''))+'<p>六分钟先得 40 分，平局加时 30 秒。无友伤，三秒复活。'+last+'</p>'+
    gunPicker('arenaGun',chosenGun)+'<p>双方使用同一枪库与一级防护，配 K9。配置在下次出生生效。</p>'+
    '<div class="tabs">'+btn('arenaMods',chosenMod?'改装配置':'原厂配置')+btn('fight',dead?'确认 · 等待复活':'使用此配置',true)+btn(dead?'continue':'menu','返回')+'</div>')
}
function teamAction(k){
  const dead=panel==='respawn';
  if(k==='roster'){sheet('roster','双方战绩',teamTable()+btn('continue','继续',true));return true}
  if(panel==='teamSetup'&&k.startsWith('arenaLevel')){pref.difficulty=+k.at(-1);save();teamSetup(false,true);return true}
  if(k.startsWith('arenaGun')){chosenGun=+k.slice(8);teamSetup(dead,true);return true}
  if(k==='arenaMods'){chosenMod=!chosenMod;teamSetup(dead,true);return true}
  if(k==='fight'||s.team&&k==='restart'){
    if(k==='fight'&&(dead||panel==='teamSetup')){teamChoice=chosenGun;teamMod=chosenMod}
    if(dead){s.team.me.next=teamChoice;s.team.me.mod=teamMod;proceed()}
    else if(panel==='teamSetup')home();else start('team');
    return true
  }
  return false
}
