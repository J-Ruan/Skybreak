// Synthetic test fixtures. Only test_runs.py and the two campaign pilots claim victories.
()=>{
  const log=[],check=(test,label,extra='')=>{
    if(!test)throw Error(label+' '+JSON.stringify(extra));
    log.push([label,extra])
  };
  const fit=key=>{
    const o=makeItem(key);
    if(!stow(o)||changePart(def(o).slot,o))throw Error('mount '+key)
  };
  const transfer=(a,b)=>{
    const res=transact(a,b,true);if(res.error)throw Error(a+' '+b+' '+res.error)
  };
  const evidence=[];
  for(let id=0;id<15;id++){
    isolate(id===14?3:id);
    if(id===14){selectSlot('side');steps(55)}
    const w=activeGun(),start=w.rounds;
    const sight=id===14?'dot':id===10?'x8':'x2';
    fit(sight);fit(id===0?'extended':'quick');
    fit(compatible(id,'suppress')?'suppress':'brake');
    const g=wield(),arm=rig.customize(id,g.cfg);
    if(!arm.fittings.get(sight).visible||arm.factorySight.visible||g.scope!==guns[id].scope)throw Error('optic '+id);
    input.aim=true;steps(65);if(p.aim<.95)throw Error('ADS '+id);
    p.shot=true;tick(.01);input.aim=false;steps(5);
    if(w.rounds!==start-1)throw Error('bullet '+id);
    const total=w.rounds+p.reserve[id];
    reload();steps(round(30*g.load));render(.016);
    if(!p.reload||w.rounds||!arm.g.visible)throw Error('reload '+id);
    rig.scene.traverseVisible(m=>{
      if(!m.matrixWorld.elements.every(Number.isFinite))throw Error('matrix '+id)
    });
    steps(580);
    if(w.rounds!==g.mag||p.reload||w.rounds+p.reserve[id]!==total)throw Error('insert '+id);
    inspectWeapon();steps(29);if(!p.inspect)throw Error('inspect '+id);
    selectSlot(id===14?'main':'side');steps(60);
    if(w===activeGun())throw Error('switch '+id);
    selectSlot(id===14?'side':'main');steps(60);
    for(const k of Object.keys(w.mods))if(changePart(k,null,true))throw Error('remove '+id);
    rig.customize(id,wield().cfg);
    check(w===activeGun()&&arm.factorySight.visible&&!arm.fittings.get(sight).visible&&w.rounds+p.reserve[id]===total,
      guns[id].name,[sight,g.mag,+g.load.toFixed(3),g.noise]);
    evidence.push(voices.length)
  }
  check(evidence[14]>evidence[0]&&evidence[14]>20,'WebAudio voices',evidence);
  const mods=Object.keys(parts);
  check(mods.every(k=>guns.some((_,i)=>compatible(i,k)))&&!compatible(0,'quick')&&!compatible(0,'fixed')&&!compatible(0,'vertical')&&!compatible(13,'extended')&&
    !compatible(7,'suppress')&&!compatible(10,'combo')&&!compatible(8,'x4'),'compatibility');
  isolate();
  const plain=wield(),gun=activeGun();p.reserve[3]=40;
  const sum=()=>gun.rounds+p.reserve[3];
  const trace=()=>[gun.rounds,p.reserve[3],p.mag[3]],hist=[trace()];
  fit('dot');fit('extended');hist.push(trace());
  reload();steps(230);hist.push(trace());
  changePart('magazine',null,true);hist.push(trace());
  nextWave();hist.push(trace());
  check(hist.every(a=>a[0]+a[1]===70)&&hist[2][0]===40&&p.mag[3]===30,'SCAR-L conservation',hist);
  clearObjects();s.gap=999;s.spawn=0;
  shoot();const snap=flights[0].shot;
  transfer('emain','drop');transfer('n'+gun.uid,'emain');
  check(snap.gun.cfg.sight==='dot'&&snap.mode===3&&p.mode===14&&sum()===69,'shot snapshot and recovered weapon');
  G.slots.second=makeItem('w3',1,{sight:'holo'});G.slots.second.chamber=true;
  selectSlot('main');steps(60);selectSlot('second');steps(29,tickMagazine);
  check(activeGun().chamber&&p.ammo[3]===30&&gun.rounds===29&&!gun.chamber&&wield().cfg.sight==='holo'&&
    p.reserve[3]===40&&gun.mods.sight.key==='dot','same model, two identities');
  isolate();fit('laser');const cone=spreadFor(wield());toggleRail();
  check(cone<spreadFor(wield())*.65&&!railOn(),'laser hip spread');
  fit('lamp');toggleRail();check(railOn()==='lamp','rail switch');render(.01);
  const before=wield();fit('camo');
  check(wield().kick===before.kick&&wield().speed===before.speed&&wield().mag===before.mag,'cosmetic only');
  isolate();spawn('r',new V(0,1.22,-1));const e=enemies[0];e.age=2;
  fit('suppress');shoot();const quiet=wield();
  check(!e.ai?.memory&&quiet.noise<range(p.pos,e.pos)&&quiet.length>plain.length&&quiet.flash<.2,'suppressed',quiet.noise);
  changePart('muzzle',null,true);shoot();
  check(e.ai?.source==='sound'&&e.ai.memory.distanceTo(p.pos)>0,'sound memory',wield().noise);
  isolate();bench.data.auto=true;
  const free=makeItem('dot');leaveItems([free]);transfer('n'+free.uid,'take');
  check(activeGun().mods.sight===free&&!G.bag.includes(free),'auto fit once');
  bench.data.auto=false;const brake=makeItem('brake');leaveItems([brake]);transfer('n'+brake.uid,'take');
  check(G.bag.includes(brake)&&!activeGun().mods.muzzle,'disable auto fit');
  p.vault=.2;check(changePart('muzzle',brake)&&transact('emain','drop',true).error&&activeGun().key==='w3','vault lock');
  isolate();const weight=G.kg;input.forward=input.sprint=true;steps(60,walk);
  const light=[p.vel.length(),p.stamina];isolate();
  for(let i=0;i<3;i++)if(!stow(makeItem('w12')))throw Error('heavy load');
  input.forward=input.sprint=true;steps(60,walk);
  check(G.tier===3&&p.vel.length()<light[0]&&p.stamina<light[1]&&!stow(makeItem('w12')),'load thresholds',
    [weight,light,G.kg,p.vel.length(),p.stamina]);
  isolate();
  const hit=(zone,amount=20)=>protectedDamage(amount,zone);
  G.slots.head=G.slots.body=null;
  check(['头部','胸部','腹部','手臂','腿部'].map(z=>hit(z)).join()==='40,20,18,13,14','unarmored multipliers');
  for(const [slot,key,n,zone] of [['head','h',3,'头部'],['body','v',5,'胸部']]){
    let last=99;
    for(let i=1;i<=n;i++){
      const item=G.slots[slot]=makeItem(key+i),d=hit(zone);
      if(d>=last||item.hp===def(item).max)throw Error('armor level '+key+i);
      last=d;item.hp=1;const loss=hit(zone);
      if(!G.hit.broken||G.hit.absorbed!==1||hit(zone)!==loss+1)throw Error('break '+key+i)
    }
    check(true,'armor levels '+slot,n)
  }
  G.slots.plate=makeItem('plate');const blast=hit('爆炸'),chest=hit('胸部');
  check(blast>chest&&blast<20&&hit('冲击')===20&&hit('腿部')===14,'plate and explosion',[blast,chest]);
  stow(makeItem('plate'));const old=G.slots.plate;
  transfer('b'+G.bag.findIndex(o=>o?.key==='plate'),'eplate');
  check(old.hp<42&&G.slots.plate.hp===42&&G.bag.includes(old),'plate replacement');
  const prior=p.hp;playerLanding(12);check(p.hp<prior&&G.slots.plate.hp===42,'fall ignores armor');
  for(const [stance,y] of [['stand',0],['crouch',-4],['prone',8]]){
    isolate();p.stance=stance;p.pos.set(0,y,y<0?-42:y? -99:14);input.leanR=true;steps(80,walk);
    const at=(h,offset=0)=>new V(mix(p.pos.x,p.eye.x,h)+offset,p.pos.y+p.height*h,mix(p.pos.z,p.eye.z,h));
    check(abs(p.pos.y-y)<.05&&regionHit(at(.9))==='头部'&&regionHit(at(.65,.31))==='手臂'&&regionHit(at(.62))==='胸部'&&
      regionHit(at(.44))==='腹部'&&regionHit(at(.23))==='腿部','posture '+stance,[y,p.height,p.lean])
  }
  isolate();const aid=G.bag[3];
  check(beginUse(aid)&&!G.med&&aid.n===1,'no waste at full HP');p.hp=40;
  beginUse(aid);steps(100,useTick);
  const beforePause=G.med.left;
  openPack();loop(lastFrame+8000);
  check(G.med.left===beforePause&&state==='paused','treatment clock paused');closePack();cancelUse();steps(220,useTick);
  check(p.hp===40&&G.bag.includes(aid),'cancel treatment');
  beginUse(aid);p.safe=0;hurt(10,p.eye,'胸部');check(!G.med&&G.bag.includes(aid),'hit interrupts');
  p.hp=40;beginUse(aid);steps(300,useTick);
  check(p.hp===92&&!G.bag.includes(aid)&&G.counts.heal===1,'heal once');
  for(const [key,test] of [['wrap',()=>p.hp===75],['case',()=>p.hp===100],['drink',()=>!!G.boost],['repair',()=>G.slots.body.hp===52]]){
    p.hp=68;p.stamina=38;const o=makeItem(key);stow(o);
    const msg=beginUse(G.bag.find(x=>x?.key===key));steps(450,useTick);
    check(!msg&&test(),'use '+key,msg)
  }
  isolate();G.bag=Array.from({length:18},()=>makeItem('dot'));refreshGear();
  const extra=makeItem('h2'),bin=leaveItems([extra]);
  check(transact('n'+extra.uid,'take',true).error&&bin.items.includes(extra),'full bag rollback');
  transfer('n'+extra.uid,'ehead');check(G.slots.head===extra&&bin.items[0].key==='h1','full swap');
  isolate();fit('extended');reload();steps(250);
  G.bag=Array.from({length:18},()=>makeItem('dot'));refreshGear();
  check(changePart('magazine',null,true)&&activeGun().rounds===40&&p.mag[3]===40,'full shrink rollback');
  isolate();fit('extended');fit('suppress');stow(makeItem('w3'));stow(makeItem('light',120));
  stow(makeItem('h3'));stow(makeItem('v3'));stow(makeItem('aid',3));stow(makeItem('x4'));
  const ledger=()=>{
    const ids=new Set(),totals={};
    function count(k,n){totals[k]=(totals[k]||0)+n}
    function visit(o){
      if(!o)return;
      if(ids.has(o.uid)||o.n<1||o.n>def(o).stack)throw Error('invalid owner or stack '+o.uid);
      ids.add(o.uid);count(o.key,o.n);
      if(o.mods){
        const id=def(o).gun;
        if(o.rounds<0||o.rounds>derive(id,configOf(o),totalBoost()).mag)throw Error('rounds');
        count(caliber(id),o.rounds);Object.values(o.mods).forEach(visit)
      }
    }
    for(const o of [...Object.values(G.slots),...G.bag,...sites.flatMap(b=>b.items||[])])visit(o);
    if(G.bag.length!==18||G.kg>40.00001||abs(G.kg-burden())>1e-5)throw Error('mass');
    return JSON.stringify(Object.entries(totals).sort())
  };
  G.seed=4085;const invariant=ledger(),roll=lootRoll('audit'),pick=a=>a[roll(a.length)];
  let valid=0,denied=0;
  for(let i=0;i<850;i++){
    const bag=G.bag.map((_,j)=>'b'+j),all=bag.concat(Object.keys(mounts).map(k=>'e'+k),nearBins().flatMap(b=>b.items.map(o=>'n'+o.uid)));
    const from=pick(all.filter(k=>cellRef(k)?.item)),o=cellRef(from).item;
    let error;
    switch(i%9){
      case 0:error=tidy();break;
      case 1:error=splitCell(from);break;
      case 2:error=unload(o);break;
      case 3:error=changePart(pick(Object.keys(sockets)),null,true);break;
      case 4:error=changePart(def(o).slot,o);break;
      default:error=transact(from,pick([...all,'drop','take','drop','take']),true).error
    }
    if(error)denied++;else valid++;
    if(ledger()!==invariant)throw Error('inventory divergence after '+i)
  }
  check(valid>200&&denied>100,'seeded ledger',[G.seed,valid,denied]);
  return log
}
