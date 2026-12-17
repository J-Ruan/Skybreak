// Executed in the offline bundle by test_port.py. Only reposition between
// scenarios; each continuous route uses the normal player movement solver.
()=>{
  const results=[];
  function check(ok,label,extra=''){
    if(!ok)throw Error(label+' '+JSON.stringify(extra));
    results.push([label,extra])
  }
  function setup(x,y,z,yaw=0){
    resetInput();drop=0;resetGame();clearObjects();s.gap=300;s.queue='r';s.spawn=0;s.banner=0;
    p.pos.set(x,y,z);p.yaw=yaw;p.pitch=0;walk(.01)
  }
  function travel(x,z,y){
    for(let i=0;i<950;i++){
      const dx=x-p.pos.x,dz=z-p.pos.z;
      if(hypot(dx,dz)<.16)break;
      p.yaw=atan2(dx,-dz);input.forward=true;walk(.01)
    }
    resetInput();p.vel.set(0,0,0);
    check(abs(p.pos.y-y)<.28&&hypot(x-p.pos.x,z-p.pos.z)<.24,'walk '+[x,y,z],p.pos.toArray())
  }
  const nav=groundAI.graph(.48),start=nav.nearest(new V(0,0,14));
  for(const a of sectors){
    const at=new V(...a.entry),end=nav.nearest(at);
    const path=nav.search(start,end);
    check(path.at(-1)===end&&end.distanceTo(at)<1.5,'connected '+a.name,path.length)
  }
  setup(0,0,14);
  let ticks=0;
  input.forward=true;
  for(const id of [12,9,6,3,0,1,4,7,10,11,14,8,5,2,13]){
    const goal=nav.nearest(new V(...sectors[id].entry));
    const path=nav.search(nav.nearest(p.pos),goal);
    for(const point of path){
      let steps=0;
      while(range(p.pos,point)>.28&&steps++<130){
        p.yaw=atan2(point.x-p.pos.x,p.pos.z-point.z);
        walk(.01);ticks++
      }
      if(steps>=130)throw Error('Blocked at '+point.toArray())
    }
    check(p.pos.distanceTo(goal)<.4,'continuous '+sectors[id].name,ticks/100)
  }
  setup(0,0,-26);travel(0,-42,-4);travel(0,-59,0);
  setup(-40,0,-26);travel(-40,-43.5,-4);travel(-50,-43.5,-4);travel(-50,-46,-4);
  operate();for(let i=0;i<100;i++)tickPort(.01);
  travel(-50,-65,0);travel(-40,-65,0);
  for(const x of [-40,0]){
    setup(x+9,0,-97);travel(x+9,-111,4);travel(x-9,-111,4);travel(x-9,-97,8);
    travel(x-9,-111,4);travel(x+9,-111,4);travel(x+9,-97,0);
    const a=new V(x+6,1.7,-91);
    check(clearLine(a,new V(x+6,1.7,-96))&&!clearLine(new V(x+6,.84,-91),new V(x+6,.84,-96)),'open window / solid sill');
    check(!clearLine(new V(x,1.7,-104),new V(x,14,-104)),'roof stops fire');
    setup(x,0,-104);jump();
    for(let j=0;j<110;j++){walk(.01);if(p.eye.y>3.55)throw Error('ceiling')}
    check(p.ground,'jump under floor')
  }
  setup(32,0,-122);travel(32,-135,4);travel(48,-135,4);travel(48,-122,0);
  setup(26,0,-70,PI/2);
  const door=nearestLift(),plate=lifts.find(b=>b.x===33);
  const A=new V(26,1.72,-70),B=new V(36,1.72,-70);
  function shot(a=A,b=B){
    const m={mode:0,hit:false,tag:false};
    flights.push({pos:a.clone(),out:a.clone(),vel:b.clone().sub(a).normalize().multiplyScalar(184),shot:m,d:0,power:1});
    for(let i=0;i<8;i++)rounds(.01);
    return m.hit
  }
  function compare(f,hit,pass){
    placeLift(door,f);
    spawn('r',new V(36,1.22,-70));const e=enemies[0];e.facing=-PI/2;
    groundThink(e,.01);
    const body=new V(27.46,0,-70);pushOut(body,.4,0);
    const path=nav.search(nav.nearest(A),nav.nearest(B));
    const values=[shot(),e.ai.visible,body.x>27.4,path.length];
    check(values[0]===hit&&values[1]===hit&&values[2]===pass&&(path.length<13)===pass,'shutter '+f,values);
    clearObjects()
  }
  // Sweep a real grenade against the moving panel, without changing its fuse.
  spawn('r',new V(26,1.22,-70));
  deployEnemyDevice(enemies[0],'grenade',B);
  for(let i=0;i<20;i++)fieldTick(.01);
  check(devices[0].bounced&&devices[0].obj.position.x<28,'grenade on shutter');
  clearObjects();
  compare(0,false,false);compare(.5,false,false);compare(.65,true,false);compare(1,true,true);
  door.goal=1;travel(31,-70,0);
  operate();for(let i=0;i<100;i++)tickPort(.01);
  check(plate.f===1&&!clearLine(new V(31,1.06,-70),new V(36,1.06,-70))&&clearLine(A,B),'plate stance');
  spawn('r',new V(36,1.22,-70));
  check(!shot(new V(31,1.06,-70),new V(36,1.06,-70))&&shot(),'plate impacts');
  clearObjects();operate();for(let i=0;i<100;i++)tickPort(.01);
  check(plate.off,'plate lowered');
  setup(26,0,-70,PI/2);
  for(let i=0;i<6;i++){
    operate();operate();for(let j=0;j<100;j++)tickPort(.01);
    check(door.f===1-i%2,'repeat '+i)
  }
  operate();tickPort(.3);const before=door.f;pause();loop(lastFrame+100);
  check(before===door.f&&state==='paused','pause');proceed();
  for(let i=0;i<100;i++)tickPort(.01);
  travel(28,-70,0);operate();for(let i=0;i<200;i++)tickPort(.01);
  check(door.off,'body interlock');
  travel(26,-70,0);spawn('r',new V(28,1.22,-70));
  operate();for(let i=0;i<200;i++)tickPort(.01);
  check(door.off,'infantry interlock');
  clearObjects();nextWave();check(door.off,'wave persistence');resetGame();check(!door.off,'restart');
  setup(26,0,-70,PI/2);
  spawn('r',new V(24,1.22,-70));const unit=enemies[0];
  p.pos.set(0,0,14);walk(.01);
  groundAI.alert(unit,B,'radio');
  const run=(e,n)=>{for(let j=0;j<n;j++){tickPort(.01);e.age+=.01;groundThink(e,.01)}};
  run(unit,70);check(unit.ai.route.length>20,'closed detour',unit.ai.route.length);
  door.goal=1;run(unit,150);
  check(unit.ai.route.length<14,'replanned',unit.ai.route.length);
  run(unit,205);check(unit.pos.x>34,'living unit entered');
  for(const [code,x,z,u,y,w,n] of [['r',-31,-97,-40,8,-99,1400],['v',20,-85,20,0,-110,1060],['r',0,-26,0,0,-58,620]]){
    setup(0,0,14);spawn(code,new V(x,1.22,z));const e=enemies[0],goal=new V(u,y+1.22,w);
    groundAI.alert(e,goal,'radio');
    for(let j=0;j<n&&e.pos.distanceTo(goal)>1.33;j++)run(e,1);
    check(e.pos.distanceTo(goal)<1.34,'AI route '+code,e.pos.toArray())
  }
  pref.tactical=false;setup(40,0,-66);spawn('r',new V(40,1.22,-74));
  const rifle=enemies[0];rifle.facing=0;rifle.lean=0;p.safe=0;
  launch(rifle);for(let i=0;i<30;i++)opponents(.01);
  check(p.shield<50&&shot(p.eye,rifle.pos),'two-way combat beyond 29');
  setup(0,-4,-42);s.surge=2;surge.position.set(2,.36,-42);p.safe=0;
  opponents(.01);check(p.shield===50,'surge floor isolation');
  setup(0,0,14);s.surge=2;surge.position.set(2,.36,14);p.safe=0;
  opponents(.01);check(p.shield<50,'surge exposed');
  setup(0,0,-104);p.safe=0;
  spawn('u',new V(0,2,-104));
  const drone=enemies[0];
  launch(drone);
  for(let i=0;i<100;i++)opponents(.01);
  check(drone.pos.y>8&&p.shield===50&&!shots.length,'air-to-roof impact');
  setup(0,0,-104);pref.tactical=false;s.tactical=false;
  jump();for(let i=0;i<20;i++)walk(.01);jump();
  let high=0;
  for(let i=0;i<140;i++){walk(.01);high=max(high,p.eye.y)}
  check(high<3.53&&p.ground,'double jump ceiling',high);
  pref.tactical=true;
  setup(26,0,-70,PI/2);
  toggleProne();input.leanR=true;input.aim=true;input.forward=true;
  for(let j=0;j<180;j++)walk(.01);
  check(p.eye.x<27.7&&p.eye.y<.6,'prone lean ADS wall clearance');
  resetInput();
  return results
}
