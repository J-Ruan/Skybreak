// Physical items have one owner: a socket, a pocket, a weapon or a world bin.
// A blueprint only contains whitelisted part codes. It never owns an item.
const sockets={sight:'瞄具',muzzle:'枪口',grip:'握把',magazine:'弹匣',stock:'枪托',rail:'侧挂',skin:'外观'};
const mounts={main:'主武器 1',second:'主武器 2',side:'手枪 3',head:'头盔',body:'防弹衣',plate:'护甲板'};
const hands=['main','second','side'],parts={},catalog={},grades=['普通','精良','稀有','特级'];
const ammoTypes=['light','rifle','shell','precision','belt'];
const caliber=i=>ammoTypes[[0,1,1,1,4,1,1,2,0,3,3,4,4,4,0][i]];
const fits=[
 'SMAR','SMART','SMAGRT','SMAGRT','SMAGR','SMAGRT','SMAGRT','SMAR','SMAR','SMAR','SMART','SMAGR','SMAGR','SMAGR','SMAR'
]; // S optic, M muzzle, A magazine, G grip, R rail, T stock
const modSlots={sight:'S',muzzle:'M',grip:'G',magazine:'A',stock:'T',rail:'R'};
function compatible(id,key){
  const mod=parts[key];
  if(!mod)return false;
  if(mod.slot==='skin')return true;
  if(!fits[id]?.includes(modSlots[mod.slot]))return false;
  if(mod.slot==='sight')return (mod.power||1)<=[3,4,4,6,4,4,4,2,2,8,8,6,4,4,1][id] && !(id===14&&key==='holo');
  if(key==='suppress')return ![4,7,9,11,12,13].includes(id);
  if(key==='combo')return ![0,4,7,9,10,11,12,13].includes(id);
  if(key==='extended')return ![4,11,12,13].includes(id);
  if(key==='quick')return id!==0;
  return true
}
function defineItem(key,name,kind,kg,value,grade=0,stack=1,extra={}){
  catalog[key]={key,name,kind,kg,value,grade,stack,...extra}
}
function mod(key,slot,name,kg,tip,stats={},grade=1){
  defineItem(key,name,'mod',kg,240+grade*220,grade,1,{slot,tip,...stats});parts[key]=catalog[key]
}
mod('iron','sight','机械瞄具',0,'最快举枪 · 无倍率',{power:1,ads:1.14});
mod('dot','sight','红点',.09,'清晰点状准星',{power:1,ads:1.07});
mod('holo','sight','全息',.19,'环形准星 · 稳定跟踪',{power:1,sway:.84});
for(const power of [2,3,4,6,8])mod('x'+power,'sight',power+' 倍镜',.12+power*.057,'缩小视场 · 举镜较慢',{power,ads:1/(1+power*.047)},power>=6?3:2);
mod('suppress','muzzle','消音器',.38,'听距 ×0.32 · 加长 21 cm',{noise:.32,flash:.13,kick:.94,length:.21},2);
mod('brake','muzzle','补偿器',.18,'纵向后坐 −24% · 更响',{kick:.76,noise:1.12,length:.052});
mod('hider','muzzle','消焰器',.11,'火光 −84% · 略延长',{flash:.16,length:.06});
mod('vertical','grip','垂直握把',.13,'纵向后坐 −18%',{kick:.82,ads:.97});
mod('angle','grip','直角握把',.12,'横向后坐 −32%',{horizontal:.68,spread:.92});
mod('slim','grip','轻型握把',.07,'举镜 +14% · 回正更快',{ads:1.14,returning:1.16});
mod('extended','magazine','扩容弹匣',.23,'容量 +约 ⅓ · 换弹较慢',{cap:true,load:1.09});
mod('quick','magazine','快速弹匣',.14,'换弹时间 −22%',{load:.78});
mod('combo','magazine','快速扩容',.34,'容量 +约 ⅓ · 快换',{cap:true,load:.87},3);
mod('lightstock','stock','轻型托',.1,'机动 +5% · 摆动增加',{speed:1.05,sway:1.18});
mod('tacstock','stock','战术托',.22,'举镜 +9% · 加快回正',{ads:1.09,returning:1.15});
mod('fixed','stock','稳定托',.43,'摆动 −43% · 机动 −4%',{sway:.57,speed:.96});
mod('laser','rail','指示激光',.1,'开启后腰射散布 −36%');
mod('lamp','rail','战术手电',.2,'照亮墙面与室内');
mod('camo','skin','海雾迷彩',0,'仅外观');mod('paint','skin','信号橙',0,'仅外观');mod('wear','skin','沙蚀磨损',0,'仅外观');
ammoTypes.forEach((key,i)=>defineItem(key,['轻型弹','步枪弹','霰弹','狙击弹','重型弹'][i],'ammo',[.012,.017,.034,.033,.022][i],4+i,0,[180,150,60,40,180][i]));
guns.forEach((g,i)=>defineItem('w'+i,g.name,'gun',[2.4,3.5,3.7,3.2,6.9,3.1,3.8,4.6,2.2,7.1,4.7,6.6,7.3,7,.85][i],1300+110*i,i===14?0:g.heavy||g.scope?2:1,1,{gun:i}));
for(let i=1;i<=5;i++){
  if(i<4)defineItem('h'+i,i+' 级头盔','head',.64+.29*i,330*i,i-1,1,{level:i,max:20+18*i,rate:.28+.14*i});
  defineItem('v'+i,i+' 级防弹衣','body',1.45+.91*i,460*i,min(3,i-1),1,{level:i,max:30+22*i,rate:.22+.113*i})
}
defineItem('plate','复合护甲板','plate',1.45,640,2,1,{max:42,rate:.31});
defineItem('file','加密航单','trade',.23,4200,3,3);
defineItem('chip','光学处理器','trade',.38,1360,2,4);
defineItem('metal','合金组件','trade',1.24,595,1,4);
for(const [k,n,m,v,r,stack,seconds,amount,limit] of [
 ['wrap','绷带',.08,80,0,5,1.4,22,75],['aid','急救包',.45,290,1,3,2.5,52,95],['case','医疗箱',1.2,820,2,2,4,100,100],
 ['drink','能量饮料',.32,130,1,3,1.1,40,100],['repair','护甲维修包',.7,420,2,2,3,56,0]
])defineItem(k,n,'med',m,v,r,stack,{seconds,amount,limit});
const def=o=>catalog[o.key];
const G={};
const bench=(()=>{
  let data={version:1,active:{},plans:{},auto:false};
  try{
    const raw=JSON.parse(localStorage.getItem('skybreak.manifest.3')||'null')?.workshop||JSON.parse(localStorage.getItem('skybreak.workshop'));
    if(raw?.version===1&&raw.plans&&typeof raw.plans==='object'&&raw.active&&typeof raw.active==='object')
      data={version:1,active:{...raw.active},plans:{...raw.plans},auto:raw.auto===true}
  }catch{}
  function clean(id,cfg){
    const result={};
    for(const k of Object.keys(sockets)){
      const item=cfg?.[k];
      if(typeof item==='string'&&parts[item]?.slot===k&&compatible(id,item))result[k]=item
    }
    return result
  }
  function persist(){
    return manifest.preferences()
  }
  return {data,clean,persist,read:(id,slot)=>clean(id,slot?data.plans[id+'-'+slot]:data.active[id]),
    save(id,cfg,slot){if(slot)data.plans[id+'-'+slot]=clean(id,cfg);else data.active[id]=clean(id,cfg);return persist()}}
})();
function configOf(w){return Object.fromEntries(Object.entries(w.mods).map(([k,v])=>[k,v.key]))}
function derive(id,cfg={},boost=0){
  const g=guns[id],optic=parts[cfg.sight],mag=parts[cfg.magazine];
  const power=optic?.power||(g.scope?6:1);
  const product=k=>Object.values(cfg).reduce((a,b)=>a*(parts[b]?.[k]??1),1);
  const zoom=!optic?g.zoom:power===1?(cfg.sight==='iron'?15:22):67-360/PI*Math.atan(Math.tan(67*PI/360)/power);
  return {...g,cfg,power,zoom,lens:power>=2,ads:product('ads'),sway:product('sway'),speed:product('speed'),
    kick:g.kick*product('kick'),spread:g.spread*product('spread'),horizontal:product('horizontal'),returning:product('returning'),
    mag:g.mag+(mag?.cap?max(2,round(g.mag/3)):0)+boost*(g.scope?3:id===14?4:12),
    load:g.load*product('load'),length:weaponSpec[id].length+(parts[cfg.muzzle]?.length||0),
    noise:(g.scope||g.heavy?37:g.kind==='冲锋枪'?26:id===14?21:32)*product('noise'),flash:product('flash')}
}
function makeItem(key,n=1,config={}){
  const d=catalog[key],o={uid:++G.serial,key,n};
  if(!d||n<1||n>d.stack)throw Error('invalid stack '+key+' '+n);
  if(d.max)o.hp=d.max;
  if(d.kind==='gun'){
    o.mods={};o.rounds=guns[d.gun].mag;o.chamber=false;o.style=(d.gun===14||guns[d.gun].scope)?1:0;o.light=true;o.rapid=false;
    for(const [slot,k] of Object.entries(bench.clean(d.gun,config)))o.mods[slot]=makeItem(k)
  }
  return s.raid?markItem(o,G.origin):o
}
function itemCost(o,measure='kg'){
  if(!o)return 0;
  const d=def(o);
  let sum=(measure==='value'&&o.sealed?420:d[measure])*o.n;
  if(d.max&&measure==='value')sum=round(sum*(.18+.82*o.hp/d.max));
  if(o.mods)sum+=catalog[caliber(d.gun)][measure]*(o.rounds-(o.aidAmmo||0))+Object.values(o.mods).reduce((v,m)=>v+itemCost(m,measure),0);
  return sum
}
function burden(measure='kg',bag=G.bag,slots=G.slots){
  return [...bag,...Object.values(slots),...(G.safe||[])].reduce((v,o)=>v+itemCost(o,measure),0)
}
const activeGun=()=>G.slots[G.active];
const reserveOf=(key,bag=G.bag)=>bag.reduce((n,o)=>n+(o?.key===key?o.n:0),0);
const totalBoost=()=>s.boosts.filter(n=>n===2).length;
function refreshGear(){
  if(!s.tactical)return;
  if(s.match?.wide&&!s.match.me.dead){
    s.match.me.bag=G.bag;s.match.me.slots=G.slots
  }
  const w=activeGun();
  p.mode=def(w).gun;p.rapid=w.rapid;
  G.stats=derive(p.mode,configOf(w),totalBoost());
  G.kg=burden();G.tier=G.kg>32?3:G.kg>24?2:G.kg>16?1:0;
  G.drag=[1,.95,.86,.72][G.tier];
  p.shield=(G.slots.body?.hp||0)+(G.slots.plate?.hp||0);
  p.limit=max(1,(G.slots.body?def(G.slots.body).max:0)+(G.slots.plate?42:0))
}
const wield=()=>s.tactical?G.stats:G.arcade[p.mode];
function applyBag(bag,incoming){
  // Do not mutate any partially filled stacks until the remainder fits.
  const staged=[];
  let n=incoming.n;
  for(let i=0;i<bag.length&&n;i++){
    const o=bag[i];
    if(!o||!combineItems(o,incoming)||o.n===def(o).stack)continue;
    const amount=min(n,def(o).stack-o.n);
    staged.push([i,{...o,n:o.n+amount}]);n-=amount
  }
  if(n){
    const i=bag.indexOf(null);if(i<0)return false;
    bag[i]=n===incoming.n?incoming:{...incoming,n}
  }
  for(const [i,o] of staged)bag[i]=o;
  return true
}
function stow(o){
  const copy=G.bag.slice();
  if(!applyBag(copy,o)||burden('kg',copy)>40.00001)return false;
  G.bag=copy;refreshGear();return true
}
function subtract(key,amount,gun){
  if(gun&&s.raid)gun.lots=[];
  if(reserveOf(key)<amount)return false;
  for(let i=G.bag.length-1;i>=0&&amount;i--){
    const o=G.bag[i];if(o?.key!==key)continue;
    const take=min(amount,o.n);if(gun&&s.raid)gun.lots.push({owner:o.owner,n:take});o.n-=take;amount-=take;
    if(!o.n)G.bag[i]=null
  }
  return true
}
function issue(key,n){
  const o=makeItem(key,n);
  if(stow(o))return true;
  leaveItems([o]);return false
}
function syncArms(){
  // Keep the old read surface for the HUD. Empty slots never own an arsenal.
  for(const [prop,field] of Object.entries({ammo:'rounds',chamber:'chamber',fireModes:'style',mag:'mag',reserve:'reserve'})){
    p[prop]=guns.map(()=>0);
    guns.forEach((g,i)=>{
      const weapon=()=>[activeGun(),G.slots.main,G.slots.second,G.slots.side].find(o=>o&&def(o).gun===i);
      Object.defineProperty(p[prop],i,{
        get(){
          const w=weapon();if(!w)return 0;
          if(field==='reserve')return reserveOf(caliber(i));
          if(field==='mag')return w===activeGun()?G.stats.mag:derive(i,configOf(w),totalBoost()).mag;
          return w[field]
        },
        set(n){
          const w=weapon();if(!w)return;
          if(field==='reserve'){
            const key=caliber(i),delta=n-reserveOf(key);
            if(delta>0)issue(key,delta);else subtract(key,-delta)
          }else if(field!=='mag')w[field]=n
        }
      })
    })
  }
}
function initGear(){
  Object.assign(G,{safe:Array(s.raid?manifest.data.safeSize:2).fill(null),origin:'loan',serial:0,bag:Array(18).fill(null),slots:{main:null,second:null,side:null,head:null,body:null,plate:null},
    active:'main',arcade:guns.map((g,i)=>derive(i,bench.read(i))),drag:1,tier:0,kg:0,med:null,hit:null,boost:0,
    counts:{search:0,heal:0,absorbed:0,drop:0,pick:0,cache:0,station:0,repair:0,backup:0,inUnits:0,outUnits:0},choices:0,emergency:0,rescueCD:0,dry:false,packedAmmo:false});
  if(s.tactical){
    const id=p.mode;
    G.slots.main=makeItem('w'+id,1,bench.read(id));G.slots.side=makeItem('w14');
    G.slots.head=makeItem('h1');G.slots.body=makeItem('v1');
    G.bag[0]=makeItem(caliber(id),weaponSpec[id].reserve);
    if(caliber(id)!=='light')G.bag[1]=makeItem('light',24);
    G.bag[2]=makeItem('wrap',2);G.bag[3]=makeItem('aid');G.bag[4]=makeItem('drink');
    syncArms();refreshGear()
  }else p.mag=G.arcade.map(g=>g.mag);
  if(s.raid){
    for(const item of s.raid.load){
      const o=deployItem(item),kind=def(o).kind;
      if(kind==='gun'&&!G.slots.second)G.slots.second=o;
      else if(['head','body','plate'].includes(kind))G.slots[kind]=o;
      else if(!applyBag(G.bag,o))throw Error('出发清单超出容量')
    }
    if(G.slots.second){const w=G.slots.main;G.slots.main=G.slots.second;G.slots.second=w}
    refreshGear()
  }
  G.origin='find';if(!s.match)resetLoot(s.raid?.seed)
}
function selectSlot(slot){
  if(!hands.includes(slot)||!G.slots[slot]||G.active===slot||p.swap||p.melee||p.vault||G.med)return;
  p.nextSlot=slot;p.next=def(G.slots[slot]).gun;p.cycle=p.reload=p.burst=p.inspect=p.finger=0;
  p.swap=.001;Sound.cue('switch',0,p.next)
}
function cycleSlot(dir=1){
  if(!s.tactical)return swap((p.mode+dir+14)%14);
  const all=hands.filter(k=>G.slots[k]);
  selectSlot(all[(all.indexOf(G.active)+dir+all.length)%all.length])
}
function canEdit(){return !(G.med||p.reload||p.swap||p.melee||p.vault||p.inspect||p.burst)}
function changePart(slot,item,remove=false){
  const w=activeGun(),old=w.mods[slot],id=def(w).gun;
  if(!canEdit())return '动作中，稍后再试';
  if(remove?!old:!item||!G.bag.includes(item)||def(item).slot!==slot||!compatible(id,item.key))return '当前武器不兼容';
  const bag=G.bag.slice(),mods={...w.mods};
  if(remove)delete mods[slot];else{mods[slot]=item;bag[bag.indexOf(item)]=null}
  if(old&&!applyBag(bag,old))return '缺少空格';
  const cap=derive(id,configOf({mods}),totalBoost()).mag,overflow=max(0,w.rounds-cap);
  const lots=overflow&&releaseRounds(w,overflow,bag);
  if(overflow&&!lots)return '请先为退弹腾出空间';
  if(overflow&&s.raid)w.lots=lots;
  w.mods=mods;w.rounds-=overflow;G.bag=bag;refreshGear();return ''
}
function toggleRail(){
  const w=s.tactical?activeGun():wield();
  if(!wield().cfg.rail)return notice('未安装侧挂');
  w.light=w.light===false;Sound.cue('click');notice(w.light?'侧挂开启':'侧挂关闭',.8)
}
function railOn(){return (s.tactical?activeGun():wield()).light!==false?wield().cfg.rail:null}

function regionHit(at){
  const h=clamp((at.y-p.pos.y)/p.height);
  if(h>.8)return '头部';
  if(h<.36)return '腿部';
  const dx=at.x-mix(p.pos.x,p.eye.x,h),dz=at.z-mix(p.pos.z,p.eye.z,h);
  return abs(dx*cos(p.yaw)+dz*sin(p.yaw))>.246?'手臂':h<.53?'腹部':'胸部'
}
function armorDamage(slots,amount,zone){
  const raw=round(amount*({'头部':2,'胸部':1,'腹部':.9,'手臂':.65,'腿部':.7}[zone]||1));
  let damage=raw,broken=false;
  const protect=(slot,portion)=>{
    const item=slots[slot];
    if(!item?.hp)return;
    const soak=min(item.hp,round(damage*min(.92,def(item).rate*portion)));
    item.hp-=slot==='body'&&slots===G.slots&&hasRole(3)?round(soak*.88):soak;damage-=soak;broken||=!item.hp
  };
  if(zone==='头部')protect('head',1);
  if(zone==='胸部'||zone==='腹部'||zone==='爆炸'){
    const scale=zone==='胸部'?1:zone==='爆炸'?.48:.78;
    protect('plate',scale);protect('body',scale)
  }
  return {raw,damage,absorbed:raw-damage,broken}
}
function protectedDamage(amount,zone){
  const {raw,damage,broken}=armorDamage(G.slots,amount,zone);
  if(broken)Sound.cue('crack');
  G.hit={zone,broken,absorbed:raw-damage,until:s.time+1.6};
  G.counts.absorbed+=raw-damage;refreshGear();cancelUse('受击中断');
  return damage
}
function repairTarget(){
  return ['body','head'].map(k=>G.slots[k]).filter(o=>o&&o.hp<def(o).max)
    .sort((a,b)=>a.hp/def(a).max-b.hp/def(b).max)[0]
}
function needMed(o){
  if(o?.task)return '行动专件已封存，请带出交付';
  if(!o||def(o).kind!=='med')return '没有合适的用品';
  if(o.key==='repair')return repairTarget()?'':'头盔和防弹衣无需维修';
  if(o.key==='drink')return p.stamina<99||G.med?.uid===o.uid?'':'体力已满';
  return p.hp<def(o).limit?'':'生命已达到该药品上限'
}
function beginUse(o){
  const err=needMed(o);
  if(err||!G.bag.includes(o)||!canEdit())return err||'动作中，稍后再试';
  const seconds=def(o).seconds*(hasRole(2)&&['wrap','aid','case'].includes(o.key)?.8:1);
  G.med={uid:o.uid,left:seconds,total:seconds,name:def(o).name};
  resetInput();movementNoise(7);Sound.cue('bandage');return ''
}
function cancelUse(why='已取消'){
  if(G.med){G.med=null;notice(why,.85)}
}
function quickMed(){
  if(G.med)return cancelUse();
  const o=['wrap','aid','case','repair','drink'].map(k=>G.bag.find(a=>a?.key===k&&!a.task)).find(a=>!needMed(a));
  const msg=beginUse(o);if(msg)notice(msg)
}
function useTick(dt){
  G.boost=max(0,G.boost-dt);
  if(!G.med)return;
  if(input.fire||p.shot||input.sprint||p.vault||p.reload||p.swap||p.melee)return cancelUse();
  const prev=G.med.left;
  G.med.left-=dt;
  for(const moment of [.24,.62])if(prev>G.med.total-moment&&G.med.left<=G.med.total-moment)
    Sound.spot('treat',p.eye,moment<.3?'skid':'cloth',.21,moment<.3?2.1:1.33,null,66,true);
  if(G.med.left>0)return;
  const o=G.bag.find(v=>v?.uid===G.med.uid),err=needMed(o);
  if(err)return cancelUse(err);
  const d=def(o);
  if(o.key==='drink'){p.stamina=min(100,p.stamina+d.amount);G.boost=25;p.exhausted=false}
  else if(o.key==='repair'){
    const armor=repairTarget();armor.hp=min(def(armor).max,armor.hp+d.amount);G.counts.repair++
  }else{p.hp=min(d.limit,p.hp+d.amount);G.counts.heal++;p.heal=.42}
  if(!--o.n)G.bag[G.bag.indexOf(o)]=null;
  G.med=null;refreshGear();Sound.cue('heal');notice(d.name+' · 完成',.8)
}
function reservePack(){
  const key=caliber(p.mode);
  return [key,[55,42,16,10,65][ammoTypes.indexOf(key)]]
}
const rationSize=n=>ceil(n*.58);
function requisition(choice){
  if(!s.tactical||panel!=='upgrade'||G.choices===s.wave||!['ammo','aid','plate'].includes(choice))return;
  G.choices=s.wave;
  const [key,n]=reservePack();
  const local=issue(choice==='ammo'?key:choice,choice==='ammo'?rationSize(n):1);
  $('#ration').textContent=local?'应急物资已入包':'空间不足 · 已放脚边'
}
