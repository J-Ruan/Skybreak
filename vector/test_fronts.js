// Integration checks for the 3.5 systems in the actual offline release.
()=>{
  const results=[],nav=groundAI.graph(.48);
  const check=(ok,name,detail='')=>{
    if(!ok)throw Error(name+' '+JSON.stringify(detail));
    results.push([name,detail])
  };
  const stand=v=>{
    resetInput();p.pos.copy(v);p.vel.set(0,0,0);walk(.01)
  };
  function setup(){
    drop=0;pref.advance=true;pref.tactical=true;
    resetGame();clearObjects();s.queue='r';s.spawn=0;s.gap=300;s.banner=0
  }
  function use(id){
    const t=stationById(id),n=nav.nearest(t.pos,t.pos.y,6,true);
    stand(n);
    check(nearestStation()===t,'operate '+id,n.toArray());
    activateStation()
  }
  function walkTo(x,y,z){
    input.forward=true;
    for(let i=0;i<1200&&range(p.pos,{x,z})>.17;i++){
      p.yaw=atan2(x-p.pos.x,p.pos.z-z);walk(.01)
    }
    resetInput();p.vel.set(0,0,0);
    check(p.pos.distanceTo(new V(x,y,z))<.36,'bridge '+[x,y,z],p.pos.toArray())
  }
  for(let i=0;i<deployments.length;i++){
    pref.advance=true;drop=i;resetGame();
    const c=s.front.center,n=nav.nearest(c,c.y,6,true);
    check(c.distanceTo(p.pos)>5&&n.distanceTo(c)<2&&nav.search(nav.nearest(p.pos),n).at(-1)===n,'initial objective '+i)
  }
  setup();
  stand(new V(-20,0,-75));walkTo(-20,4,-88);walkTo(-20,8,-104);
  walkTo(-30,8,-104);walkTo(-15,8,-104);walkTo(-15,8,-111);walkTo(-9,8,-111);walkTo(-9,8,-112.8);walkTo(-5,8,-112.8);
  stand(new V(8,0,-73));walkTo(8,4,-85);walkTo(48,4,-85);walkTo(48,0,-98);walkTo(39,0,-98);
  const skyline=nav.search(nav.nearest(new V(-30,8,-104)),nav.nearest(new V(-5,8,-111)));
  check(skyline.length>18&&skyline.every(n=>n.y===8),'rooftop AI path',skyline.length);
  const upper=nav.search(nav.nearest(new V(8,0,-74)),nav.nearest(new V(48,4,-86)));
  check(upper.at(-1)?.y===4&&upper.some(n=>n.x===28&&n.y===4),'freight AI path');
  const dock=nav.nearest(new V(0,0,14));
  for(const t of stations){
    const n=nav.nearest(t.pos,t.pos.y,6,true);
    check(nav.search(dock,n).at(-1)===n,'reachable '+t.id)
  }
  for(const sector of fronts)for(const a of sector.points){
    const n=nav.nearest(new V(...a),a[1],6,true);
    check(nav.search(dock,n).at(-1)===n&&n.distanceTo(new V(...a))<3,'target '+a,n.toArray())
  }
  for(const [x,y,z] of [[-43,-4,-37],[-36,-4,-47],[-47,0,-108],[44,9,-77]]){
    const n=nav.nearest(new V(x,y,z),y,20,true);
    check(nav.search(dock,n).at(-1)===n,'isolated cell excluded '+[x,y,z],n.toArray())
  }
  pref.tactical=false;resetGame();clearObjects();p.hp=9;p.shield=0;use('med');
  check(p.hp===100&&p.shield===p.limit,'medical repair');
  p.hp=20;activateStation();check(p.hp===20,'cooldown');
  p.ammo.fill(0);p.reserve.fill(0);use('supply');
  check(p.ammo.every((n,i)=>n===p.mag[i]&&p.reserve[i]===weaponSpec[i].reserve),'all magazines and reserves');
  setup();use('tunnel');for(let i=0;i<100;i++)tickPort(.01);
  check(lifts.filter(b=>b.y<0&&b.door&&b.off).length===2,'two physical shutters');
  spawn('r',new V(-40,-3,-42));const unit=enemies[0];
  stand(new V(40,0,12));unit.order=true;groundThink(unit,.01);launch(unit);
  check(town.noise.length===1&&unit.reveal>0,'gunshot ping');
  unit.reveal=0;town.lastContact=6;town.sweep=0;updateIntel(.01);
  check(unit.intel&&!unit.intel.precise&&!unit.ai.memory&&unit.ai.orders&&unit.ai.orders.distanceTo(p.eye)>15,'lost contact sweep');
  s.time+=8;
  check(guideDestination()?.e!==unit,'stale contact expires');
  s.spawn=1;town.echo=0;updateIntel(.01);
  check(unit.intel.precise&&radarContact(unit),'last target lock');
  s.spawn=0;use('scan');town.echo=0;updateIntel(.01);
  check(unit.intel.precise&&radarContact(unit)&&town.scan,'radar coverage');
  use('jam');reinforce(unit,'m');
  check(enemies.length===1&&!unit.sent,'reinforcement jam');
  use('power');drawFront();
  check(!town.lights&&unpowered(),'grid power down');
  s.wave=3;beginFront();frontTick(.01);
  check(s.front.done&&relayBox.off,'remote relay shutdown');
  setup();use('flak');spawn('g',new V(40,13,-10));
  const heli=enemies[0];heli.age=2;facilityTick(.01);
  check(town.missiles===1&&heli.hp===heli.max-24,'flak damage');
  setup();
  for(const ev of ['空侦','断电','增援','伏击']){
    s.front.event=ev;frontEvent();
    const e=enemies.at(-1);
    check(ev==='空侦'?s.marked&&e.code==='u':ev==='断电'?unpowered():ev==='伏击'?e.code==='k':e.code==='r','event '+ev)
  }
  facilityTick(17);check(!unpowered(),'grid recovery');
  setup();use('crane');
  const hit=z=>materialHit(new V(40,1,z),new V(1,0,0),6)?.wall===cargo;
  check(hit(-72)&&!hit(-68),'cargo blocks initial lane');
  stand(new V(43,0,-69));
  for(let i=0;i<240;i++)facilityTick(.01);
  check(cargo.wait&&cargo.f>0&&cargo.f<1&&hit(cargo.z)&&!overlaps(cargo,p.pos,.43),'cargo interlock',cargo.f);
  stand(new V(37,0,-69));for(let i=0;i<300;i++)facilityTick(.01);
  check(!cargo.wait&&cargo.f===1&&!hit(-72)&&hit(-68)&&cargo.z===cargo.mesh.position.z,'cargo clearance');
  use('crane');for(let i=0;i<300;i++)facilityTick(.01);
  check(hit(-72)&&cargo.f===0&&town.crates===2,'reverse loaded crane');
  setup();s.wave=3;s.front.center.set(1,0,-69);deployRelay(s.front.center);
  stand(new V(1,0,-63));p.pitch=0;p.yaw=0;
  for(let i=0;i<160&&!s.front.done;i++){
    input.aim=input.fire=true;tick(.01)
  }
  check(s.front.done&&s.hits>0&&relayBox.off&&town.captures===1,'relay hit by projectiles',s.hits);
  setup();s.front.center.set(0,0,14);frontTick(.6);
  check(s.front.progress>0&&!s.front.done,'dwell required');
  stand(new V(0,0,21));frontTick(1);
  check(s.front.progress<.25,'capture recedes outside');
  stand(new V(0,0,14));frontTick(1.7);
  check(s.front.done&&town.captures===1,'capture from inside');
  setup();town.target=stationById('tunnel');planGuide();
  check(town.route.some(v=>v.y===-4)&&town.route.some(v=>v.y===0),'floor-aware directions');
  for(const [x,y,z] of [[-40,0,-104],[40,0,-69],[-39,-4,-42]]){
    setup();stand(new V(x,y,z));s.front.done=true;s.spawn=1;
    spawn('b',new V(x,12,z));const air=enemies[0];air.order=true;trackContact(air,true);
    planGuide();
    check(town.guide.exit&&town.route.length>5&&!indoors(town.route.at(-1)),'intercept outside '+[x,y,z]);
    const exit=airExit();
    for(let i=0;i<450;i++)opponents(.01);
    check(range(air.pos,exit)<range(p.pos,exit)-2,'aircraft closes on street '+[x,y,z]);
    input.forward=true;
    for(const n of town.route.slice()){
      for(let j=0;j<95&&range(n,p.pos)>.3;j++){
        p.yaw=atan2(n.x-p.pos.x,p.pos.z-n.z);walk(.01);opponents(.01)
      }
    }
    let wait=0;
    while(!clearLine(p.eye,air.pos)&&wait++<700)opponents(.01);
    check(clearLine(p.eye,air.pos)&&!indoors(p.eye),'walk to air firing lane '+[x,y,z],p.pos.toArray())
  }
  resetInput();return results
}
