// All loot draws are local to an immutable seed and site ID, independent of
// rendering, combat RNG, arrival order and the number of times a bag is opened.
const lootMap=new Map(),sites=[],fixtures=[],crates=[],lootPool={},shown=new Set();
function lootRoll(id){
  let x=G.seed;
  for(const c of id)x=Math.imul(x^c.charCodeAt(0),16777619);
  return n=>floor(((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)*n)
}
const stores=[
  ['wrap','drink','w8','light'],['x6','x4','chip','precision'],['w10','x8','fixed','h3'],
  ['case','aid','wrap','drink'],['file','x4','x3','holo'],['v4','belt','w4','plate'],
  ['light','drink','w0','laser'],['rifle','quick','w3','brake'],['repair','combo','metal','suppress'],
  ['file','plate','lamp','w7'],['h2','lamp','shell','chip'],['metal','repair','chip','vertical'],
  ['w2','rifle','extended','angle'],['light','aid','dot','w3'],['belt','v3','h2','w13']
];
const lootId=(x,z)=>floor(x/6)+128*floor(z/6);
function indexLoot(b){
  const k=lootId(b.pos.x,b.pos.z);
  if(!lootMap.has(k))lootMap.set(k,[]);
  lootMap.get(k).push(b);sites.push(b)
}
function localLoot(radius=1){
  const out=[],key=lootId(p.pos.x,p.pos.z);
  for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
    const list=lootMap.get(key+i+128*j);if(list)out.push(...list)
  }
  return out
}
function crateModel(type){
  const g=new T.Group(),lid=new T.Group(),safe=type==='safe'||type==='vault',tall=type==='locker'||type==='vault',sat=type==='bag',h=tall?1.77:sat?.22:.58;
  const w=tall?.84:sat?.56:.94,d=tall?.57:sat?.42:.69;
  const color=safe?0xc49347:tall?0x34637a:sat?0x44504a:0x17606b;
  const unit=new T.BoxGeometry(),steel=0x263344;
  function assemble(parent,fn){
    const pos=[],normal=[],rgb=[],idx=[];
    fn((x,y,z,a,b,c,t)=>{
      const offset=pos.length/3,col=new T.Color(t);
      for(let i=0;i<unit.attributes.position.count;i++){
        const v=unit.attributes.position;
        pos.push(x+a*v.getX(i),y+b*v.getY(i),z+c*v.getZ(i));rgb.push(col.r,col.g,col.b)
      }
      normal.push(...unit.attributes.normal.array);
      for(const j of unit.index.array)idx.push(j+offset)
    });
    const geo=new T.BufferGeometry();
    for(const [name,v] of [['position',pos],['normal',normal],['color',rgb]])geo.setAttribute(name,new T.Float32BufferAttribute(v,3));
    geo.setIndex(idx);const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.42}));
    parent.add(mesh)
  }
  assemble(g,b=>{
    b(0,h*.44,0,w*.97,h*.88,d*.96,color);b(0,.035,0,w,.07,d,steel);
    b(0,h*.87,0,w*.97,.04,d*.97,0x0b1b2b);
    for(const k of [-1,1]){
      b(k*w*.36,h*.45,0,.051,h*.88,d,steel);
      b(0,h*.64,k*d*.492,w*.4,h*.23,.025,steel);
      b(0,h*.65,k*d*.519,w*.23,.041,.016,safe?0xffcb58:0x62efff);
      for(const j of [-1,1]){
        b(k*w*.47,h*.44,j*d*.457,.058,h*.87,.068,0x6b7880);
        b(k*w*.36,h*.69,j*d*.51,.077,.094,.032,0xe5bf7f)
      }
      if(tall)for(let i=0;i<6;i++)b(0,.33+.05*i,k*d*.49,.42,.019,.014,steel)
    }
  });
  g.add(lid);lid.position.set(0,h*.89,-d*.5);
  assemble(lid,b=>{
    b(0,h*.051,d*.5,w,h*.12,d,color);
    for(const k of [-1,1]){
      b(w*.36*k,h*.068,d*.5,.052,h*.14,d+.018,steel);
      b(w*.13*k,h*.127,d*.5,.026,.055,.038,steel)
    }
    b(0,h*.13+.022,d*.5,w*.29,.03,.044,0xbac6cb)
  });
  unit.dispose();
  return g
}
function releaseLoot(b){
  if(!b.obj)return;
  b.obj.visible=false;lootPool[b.type].push(b.obj);b.obj=null;shown.delete(b)
}
function drawLoot(){
  if(!s.tactical)return;
  for(const b of shown)if(range(p.pos,b.pos)>39||b.type==='bag'&&!b.items.length)releaseLoot(b);
  for(const b of localLoot(7)){
    if(!b.type||b.obj||range(p.pos,b.pos)>38||b.type==='bag'&&!b.items.length)continue;
    const pool=lootPool[b.type]||=[];
    if(!pool.template)pool.template=crateModel(b.type);
    b.obj=pool.pop()||pool.template.clone();b.obj.visible=true;
    if(!b.obj.parent)scene.add(b.obj);
    b.obj.position.set(b.pos.x,b.floor,b.pos.z);shown.add(b)
  }
  for(const b of shown)b.obj.children[1].rotation.x=b.open&&b.type!=='bag'?-.89:0
}
function installFixtures(){
  if(fixtures.length)return;
  // The S-03 locker is offset to its west wall to preserve the staircase.
  const points=reservedSites.locker.map(([x,y,z],i)=>[i?x:x-2,y,z,[9,4,3][i]]);
  for(const [x,y,z,zone] of points){
    const shell={x,z,y,lo:y,h:y+1.77,w:.43,d:.29,dynamic:true,material:'steel',locker:true};
    walls.push(shell);indexBox(shell);fixtures.push({zone,shell})
  }
}
function installCrates(){
  // Reserve the shells once. Disable them before choosing new drop positions.
  const add=(point,starter=-1)=>{
    const {x,y,z}=clearSpot(point);
    const b={x,z,y,lo:y,h:y+.58,w:.47,d:.345,dynamic:true,material:'steel',off:true,starter};
    walls.push(b);indexBox(b);crates.push(b)
  };
  // Keep the cross-aisles at z=-111 and the B1 shutter approach clear.
  const alcoves={3:[-46,0,-107],4:[6,4,-106],9:[-46,-4,-46]};
  sectors.forEach((a,i)=>add(alcoves[i]?new V(...alcoves[i]):new V(...a.sockets[0]).add(new V(2,0,-2))));
  [[1,0,13],[25,0,-69],[-39,0,-91],[1,8,-100],[-1,-4,-43],[1,0,-59],[41,4,-139]]
    .forEach((v,i)=>add(new V(...v),i));
  groundAI.invalidate()
}
function clearSpot(at,reach=10){
  const nav=groundAI.graph(.48);
  const point=at.clone();
  point.x=clamp(point.x,-58,58);point.z=clamp(point.z,-158,24);
  const n=nav.nearest(point,point.y,reach,true);
  if(n&&!mobileCell(n.x,n.z)&&!lifts.some(k=>overlaps(k,n,.77)))return n.clone();
  for(let r=1;r<reach;r++)for(let k=0;k<8;k++){
    const v=nav.nearest(new V(point.x+round(sin(k*PI/4)*r),point.y,point.z+round(cos(k*PI/4)*r)),point.y,2,true);
    if(v&&!mobileCell(v.x,v.z)&&!lifts.some(b=>overlaps(b,v,.77)))return v.clone()
  }
  return nav.nearest(point,0,24,true).clone()
}
function rollSite(b){
  const roll=lootRoll(b.id),pool=stores[b.zone];
  const spawn=k=>makeItem(k,ammoTypes.includes(k)?[36,30,10,8,44][ammoTypes.indexOf(k)]:1);
  if(b.starter){
    const [k,n]=reservePack();
    return [makeItem(k,n),spawn('v2'),spawn('dot'),spawn('aid'),spawn('extended'),spawn('w'+[3,0,5,2,1,6,8][drop])]
  }
  const slot=roll(4);
  const contents=[spawn(pool[slot]),spawn(pool[(slot+1+roll(3))%4]),spawn(['wrap','drink','repair','aid'][roll(4)])];
  if([1,2,4,5,7,8,9,11,12,14].includes(b.zone)){
    const extras=Object.keys(parts);
    contents.push(spawn(extras[roll(extras.length)]))
  }
  if(b.type==='safe'||b.type==='locker')contents.push(spawn(['v5','combo','h3','file','x6','w9'][roll(6)]));
  return contents
}
function resetLoot(seed=crypto.getRandomValues(new Uint32Array(1))[0]){
  for(const b of shown)releaseLoot(b);
  sites.length=0;lootMap.clear();G.seed=seed>>>0;G.focus=null;G.hold=null;
  for(const t of stations)t.uses=['med','supply'].includes(t.id)?2:null;
  for(const q of caches)q.timer=0;
  const disabled=!s.tactical||s.team||s.lab||s.hunt;
  for(const {shell} of fixtures)shell.off=!!disabled;
  if(!crates.length&&!s.lab)installCrates();
  for(const b of crates)b.off=!!disabled||b.starter!==-1&&b.starter!==drop;
  navVersion++;
  if(disabled)return;
  function site(id,type,point,zone,shell=null,starter=false){
    const pos=point.clone();pos.y+=type==='locker'?1.04:type==='bag'?.15:.39;
    const b={id,type,pos,floor:point.y,zone,shell,starter,open:type==='bag',
      name:starter?'出发补给':({locker:'装备柜',box:'补给箱',safe:'保险箱',bag:'散落物'})[type]};
    b.items=b.open?[makeItem(stores[zone][0])]:rollSite(b);
    if(s.raid)stockRaid(b);indexLoot(b)
  }
  for(const {zone,shell} of fixtures)site('L'+zone,'locker',new V(shell.x,shell.y,shell.z),zone,shell);
  sectors.forEach((a,i)=>{
    const v=new V(...a.sockets[0]);
    const box=crates[i];
    site('Z'+i,[4,9,1].includes(i)?'safe':'box',new V(box.x,box.y,box.z),i,box);
    site('D'+i,'bag',clearSpot(v.clone().add(new V(-3,0,2))),i)
  });
  const starter=crates[sectors.length+drop];
  site('Start'+drop,'box',new V(starter.x,starter.y,starter.z),deployments[drop][0],starter,true);
  for(const b of caches){b.name='黄色弹药箱';b.charges=1;indexLoot(b)}
  for(const b of packs){b.name='现场急救包';indexLoot(b)}
}
function dropPoint(){
  // Reject an unreachable discard instead of teleporting it through a floor,
  // a rolling shutter or to the far side of the crane.
  if(!p.ground||p.vault)return null;
  const nav=groundAI.graph(.48);
  for(let j=0;j<9;j++){
    const a=p.yaw+j*PI/4;
    const q=j===8?p.pos:new V(p.pos.x+sin(a),p.pos.y,p.pos.z-cos(a));
    const v=nav.nearest(q,p.pos.y,2,true);
    if(!v||abs(v.y-p.pos.y)>.55||lifts.some(k=>overlaps(k,v,.45)))continue;
    if(abs(v.x-43)<1.9&&abs(v.z+70)<3.65)continue;
    if(fronts[2].points.some(([x,,z])=>abs(v.x-x)<1.1&&abs(v.z-z)<1.1))continue;
    if(accessible({pos:new V(v.x,v.y+.15,v.z)}))return v
  }
  return null
}
function leaveItems(items,at=p.pos,name='丢弃物',point=null){
  const n=point||clearSpot(at),pos=n.clone();pos.y+=.15;
  const existing=lootMap.get(lootId(n.x,n.z))?.find(b=>b.type==='bag'&&b.pos.distanceTo(pos)<.46);
  if(existing){existing.items.push(...items);return existing}
  const b={id:'drop'+(++G.serial),pos,floor:n.y,items,type:'bag',open:true,name};
  indexLoot(b);return b
}
function enemyLoot(e){
  if(e.dropped||s.hunt)return;
  e.dropped=true;
  const n=e.pos.clone();n.y=e.base??min(8,n.y);
  const roll=lootRoll('kill'+s.kills),flesh=e.type===4;
  const items=[makeItem(flesh?['aid','wrap','plate','h2','brake','v3'][roll(6)]:['metal','chip','repair','laser'][roll(4)])];
  if(flesh&&roll(3)===0)items.push(makeItem('w'+({heavy:4,sniper:10,medic:8}[e.role]??2)));
  if(s.raid){
    const key=e.role==='sniper'?'precision':e.role==='heavy'?'belt':e.role==='medic'?'light':'rifle';
    items.push(makeItem(key,key==='precision'?6:24));
    if(!roll(4))items.push(makeItem(caliber(p.mode),6));
    if(e.raider)items.push(...e.raider.bag.splice(0));
    if(e.elite){const tag=taskItem('chip');if(s.run?.chapter===4){tag.run=s.run.id;tag.proof=4}items.push(tag);s.raid.goal={pos:n,name:'取回精英凭证'};s.raid.eliteDown=true}
  }else{const [k,count]=reservePack();items.push(makeItem(k,ceil(count*.46)))}
  leaveItems(items,n,e.elite&&s.run?.chapter===4?'调令凭证':flesh?'步兵装备':'机械残骸')
}
function usable(b){
  return !!b&&!b.timer&&!b.cooldown&&(!b.open||b.items.length>0)&&accessible(b)
}
function chooseLoot(){
  let best=Infinity,out=null;
  const ray=forward();
  for(const b of localLoot()){
    if(!usable(b))continue;
    const v=b.pos.clone().sub(p.eye),d=v.length(),alignment=v.normalize().dot(ray);
    const focus=s.raid&&alignment>.965?3+(b.open?0:.4):0;
    const score=d-1.25*alignment-focus-(b.starter&&!b.open?.72:0)+
      (!b.type&&!b.root&&p.reserve[p.mode]>=weaponSpec[p.mode].reserve?3:0);
    if(score<best){best=score;out=b}
  }
  return out
}
function lootTick(dt){
  if(s.raid?.lesson){
    if(induction.interact(dt))return
  }else if(s.raid&&reception(dt)||s.mission&&missions.interact(dt)||s.raid&&undertow.interact(dt))return;
  const b=p.supply=chooseLoot();
  if(!b||!input.use||!canEdit()||input.fire||p.shot||p.hp<=0){
    if(G.hold&&p.interact>0&&p.hp>0)notice(!b?'离开目标 · 靠近后重新搜索':!input.use?'已松开 · 按住重新搜索':'操作中断 · 停火后重新搜索',1.3);
    p.interact=0;G.hold=null
  }else{
    if(G.hold!==b){
      G.hold=b;p.interact=0;Sound.spot('search',p.eye,'cloth',.22,.85,null,65,true);movementNoise(b.open?5:13)
    }
    p.interact+=dt*(hasRole(6)&&b.type?1.24:1)/(b.open?.22:b.type==='safe'||b.type==='vault'?2:b.type?1.04:.46);
    if(p.interact>=1&&usable(b)){
      p.interact=0;G.hold=null;input.use=false;
      if(b.type){
        b.openedByPlayer=true;
        if(!b.open){Sound.spot('open',p.eye,'rattle',.23,.93,null,69,true);b.open=true;G.counts.search++;sortie.search(b);movementNoise(15)}
        openPack(b)
      }else if(b.root){
        if(stow(makeItem('aid'))){b.cooldown=Infinity;notice('获得急救包')}else notice('背包已满')
      }else{
        const key=caliber(p.mode),cap=weaponSpec[p.mode].reserve;
        const n=min(cap-reserveOf(key),max(12,cap));
        if(n<=0)notice('该弹种已达补给配额');
        else if(stow(makeItem(key,n))){
          b.timer=Infinity;b.charges=0;s.resupplies++;G.counts.cache++;
          Sound.cue('resupply');notice(catalog[key].name+' +'+n)
        }else notice('背包已满')
      }
    }
  }
  // Manual last-resort supply only when every carried weapon is dry.
  const dry=[...hands.map(k=>G.slots[k]),...G.bag].every(w=>!w?.mods||(!w.rounds&&!reserveOf(caliber(def(w).gun))));
  G.dry=dry;
  G.packedAmmo=!dry&&hands.every(k=>!G.slots[k]||!G.slots[k].rounds&&!reserveOf(caliber(def(G.slots[k]).gun)));
  G.rescueCD=max(0,G.rescueCD-dt);
  G.emergency=dry&&!G.rescueCD&&input.recover&&canEdit()?G.emergency+dt:0;
  if(G.emergency>=3){
    G.rescueCD=16;G.slots.side.aidAmmo=G.slots.side.rounds=8;G.slots.side.chamber=false;G.emergency=0;G.counts.backup++;
    movementNoise(36);refreshGear();notice('K9 临时弹 +8 · 不可退弹 · 冷却 16 秒');selectSlot('side')
  }
}
