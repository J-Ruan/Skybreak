()=>{
  const log=[],check=(ok,name,details='')=>{
    if(!ok)throw Error(name+' '+JSON.stringify(details));
    log.push([name,details])
  };
  const nav=groundAI.graph(.48);
  function stand(x,y,z,yaw=0){
    resetInput();p.pos.set(x,y,z);p.vel.set(0,0,0);p.yaw=yaw;p.pitch=0;
    p.eye.set(x,y+1.72,z)
  }
  function hold(n){input.use=true;steps(n,fieldTick);input.use=false}
  function publicSide(b){
    const dock=nav.nearest(new V(0,0,14)),{x,z}=b.pos;
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const v=nav.nearest(new V(x+i,b.floor,z+j),b.floor,2,true);
      if(!v||abs(v.y-b.floor)>.1||!range(v,b.pos))continue;
      stand(v.x,v.y,v.z,atan2(x-v.x,v.z-z));p.pitch=-.5;
      if(usable(b)&&chooseLoot()===b&&nav.search(dock,v).at(-1)===v)return v.toArray()
    }
    return null
  }
  isolate();
  for(let i=0;i<7;i++){
    drop=i;resetGame();clearObjects();
    const b=chooseLoot();
    check(b?.starter&&b.items.some(o=>o.key===caliber(p.mode))&&G.slots.head&&G.slots.body&&G.bag.some(o=>o?.key==='aid'),
      'supply at deployment '+i,[p.pos.toArray(),b?.name,b?.pos.toArray()])
  }
  isolate();resetLoot(404);
  const seedList=()=>sites.filter(b=>b.type).map(b=>b.items.map(o=>o.key).join()).join('/');
  const initial=seedList();resetLoot(404);const same=initial===seedList();
  resetLoot(405);check(same&&initial!==seedList(),'independent seed');
  check(new Set(sites.filter(b=>b.type).map(b=>b.zone)).size===15,'15 sectors');
  for(const b of sites.filter(b=>b.type&&!b.starter)){
    const at=publicSide(b);
    check(at&&sectorAt(b.pos)===sectors[b.zone],b.id+' '+b.name,[b.pos.toArray(),at]);
    if(!b.open){
      const ray=b.pos.clone().sub(p.eye);
      check(materialHit(p.eye,ray.clone().normalize(),ray.length())?.wall===b.shell,'owns shell '+b.id)
    }
  }
  stand(-44,0,-107.55);p.reserve[p.mode]=0;hold(55);
  check(p.reserve[p.mode]===60&&s.resupplies===1,'cache exposed side',[p.supply?.name,p.reserve[p.mode]]);
  p.reserve[p.mode]=0;hold(55);nextWave();clearObjects();hold(55);
  check(!p.reserve[p.mode]&&s.resupplies===1,'no cache refill');
  isolate();s.front.center.set(0,0,14);
  stand(0,0,9.1);check(captureState().ok,'4.9');
  stand(0,0,8.9);check(captureState().text==='进圈','5.1');
  for(const h of [-4,4,8]){
    stand(0,h,14);check(captureState().text==='前往信标楼层'&&!accessible({pos:new V(0,.4,14)}),'floor '+h)
  }
  isolate();stand(27,0,-70,PI/2);
  const door=lifts.find(b=>b.x===28&&b.door),pos=new V(29,.45,-70);
  const test={pos,items:[makeItem('aid')],id:'probe',name:'test',open:false,type:'safe'};
  indexLoot(test);
  check(!accessible(test),'closed door');placeLift(door,1);
  hold(62);check(p.interact>0&&p.supply===test,'progress at open door');
  placeLift(door,0);hold(160);check(!p.interact&&!test.open,'closing cancels');
  placeLift(door,1);hold(45);stand(24,0,-70);hold(185);
  check(!test.open&&!p.interact,'walking away cancels');
  stand(27,0,-70,PI/2);hold(201);check(pouch.open&&test.open,'finished through opening');
  placeLift(door,0);check(!cellRef('n'+test.items[0].uid),'recheck before taking');
  closePack();spawn('r',new V(32,1.22,-70));
  const foe=enemies[0],hp=foe.hp;p.energy=100;storm();check(foe.hp===hp,'storm occlusion');
  placeLift(door,1);p.energy=100;storm();check(foe.hp<hp,'storm exposed');
  isolate();stand(43,0,-73.3);
  const lane={pos:new V(43,.48,-70.9)};
  check(!accessible(lane),'cargo obstruction');slideCargo(1);check(accessible(lane),'cargo moved');
  isolate();
  for(const jam of [true,false]){
    s.front.event='空侦';town.jam=jam;frontEvent();
    check(jam?!s.marked:!!s.marked,'recon jam '+jam)
  }
  isolate();hold(109);const b=G.focus,remain=b.items.slice(1).map(o=>o.uid);
  check(b.starter&&G.counts.search===1,'first search');
  const take='n'+b.items[0].uid;
  check(!transact(take,'take',true).error&&transact(take,'take',true).error,'only take once');
  closePack();stand(50,0,-145);drawLoot();stand(0,0,14);drawLoot();
  openPack();closePack();hold(26);check(G.focus===b&&G.counts.search===1,'return and reopen');closePack();
  p.hp=52;G.slots.body.hp=18;
  const kg=G.kg;nextWave();clearObjects();
  check(p.hp===52&&p.shield===18&&b.open&&b.items.map(o=>o.uid).join()===remain.join()&&G.kg===kg,'wave persistence');
  isolate();check(!chooseLoot().open&&G.counts.search===0&&p.hp===100,'restart');
  const q=packs[0];stand(q.pos.x,q.y,q.pos.z);p.hp=14;walk(.01);hold(50);
  check(p.hp===14&&reserveOf('aid')===2&&q.cooldown===Infinity,'medical pickup');
  function station(id){
    const t=stationById(id),v=nav.nearest(t.pos,t.pos.y,6,true);
    stand(v.x,v.y,v.z);activateStation();facilityTick(16);return t
  }
  p.hp=10;G.slots.body.hp=1;refreshGear();
  station('med');check(p.hp===75&&p.shield===1,'station no shield');
  station('med');p.hp=31;check(station('med').uses===0&&p.hp===31,'medical limit');
  station('supply');station('supply');const ammo=p.reserve[p.mode];
  check(!station('supply').uses&&p.reserve[p.mode]===ammo&&ammo===144&&p.ammo[3]===30,'armory quota',ammo);
  isolate();
  for(const [x,y,z] of [[0,13,-110],[-45,6,-109],[43,18,-72],[28,1,-70],[-50,-4,-51],[90,8,-200],[0,-3,-46]]){
    const prev=sites.flatMap(b=>b.items||[]).length;
    const fake={pos:new V(x,y,z),type:0,base:undefined};
    enemyLoot(fake);enemyLoot(fake);
    const all=sites.flatMap(b=>b.items||[]),last=sites.find(b=>b.items?.includes(all.at(-1)));
    check(all.length===prev+2&&!mobileCell(last.pos.x,last.pos.z)&&publicSide(last),'single accessible drop '+[x,y,z],last.pos.toArray())
  }
  isolate();stand(43,0,-70);
  const w=activeGun();
  if(transact('emain','drop',true).error)check(w===activeGun(),'unsafe drop retained');
  else check(cellRef('n'+w.uid)?.item===w,'drop remains in reach');
  isolate();shoot();G.slots.main.rounds=G.slots.side.rounds=0;p.reserve[3]=p.reserve[14]=0;
  input.recover=true;steps(270,fieldTick);check(!G.slots.side.rounds,'emergency hold');
  steps(50,fieldTick);steps(320,fieldTick);
  check(G.slots.side.rounds===8&&G.counts.backup===1,'no emergency duplication');
  isolate();p.hp=25;beginUse(G.bag[3]);p.safe=0;hurt(100,p.eye);tick(.01);
  check(panel==='lost'&&!G.med&&reserveOf('aid')===1&&content.textContent.includes('携带估值'),'death and accounting');
  proceed();pref.tactical=false;resetGame();clearObjects();stand(0,0,14);spawn('r',new V(-40,-3,-42));
  p.energy=100;storm();check(enemies.length===0&&!sites.length&&crates.every(b=>b.off),'arcade global storm');
  p.hp=20;p.shield=0;p.hurtAgo=5;tick(.01);check(p.shield>0,'arcade regeneration');
  p.ammo.fill(0);nextWave();check(p.hp===52&&p.shield===p.limit&&p.ammo.every((n,i)=>n===p.mag[i]),'arcade wave reset');
  return log
}
