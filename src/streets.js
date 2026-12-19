// Interactive props have a persistent world-space collider and a separate
// local-space render batch. Broad phase covers the entire motion envelope.
const cargo={x:43,y:0,z:-72.1,w:1.46,d:1.07,lo:0,h:2.18,dynamic:true,material:'steel'};
const relayBox={x:1,y:0,z:-69,w:.66,d:.66,lo:0,h:2.25,dynamic:true,off:true,material:'steel'};
let relay,beacon,gridLights;
function mobileCell(x,z){
  return abs(x-43)<4&&abs(z+70)<6||fronts[2].points.some(a=>abs(x-a[0])<3&&abs(z-a[2])<3)
}
function slideCargo(f){
  const old=cargo.z;
  cargo.f=f;cargo.z=-72.1+4.2*f;
  cargo.mesh.position.z=cargo.z;
  if(old!==cargo.z){
    // Replan only as a clearance boundary crosses a grid sample.
    for(const size of [1.476,1.576,2.356]){
      if(floor(old+size)!==floor(cargo.z+size)||ceil(old-size)!==ceil(cargo.z-size)){
        navVersion++;break
      }
    }
  }
}
function advanceCargo(dt){
  if(cargo.goal===cargo.f)return;
  const f=cargo.f+clamp(cargo.goal-cargo.f,-dt*.38,dt*.38);
  const next={...cargo,z:-72.1+4.2*f};
  if(fleet.touches(next)||overlaps(next,p.pos,.46)&&p.pos.y<2.3||
     enemies.some(e=>overlaps(next,e.pos,e.ai?.radius||e.r)&&e.pos.y<2.8)||
     devices.some(d=>overlaps(next,d.obj.position,.14)&&d.obj.position.y<2.3)){
    if(!cargo.wait)radio('吊机安全停机 · 请让开轨道');
    cargo.wait=true;return
  }
  cargo.wait=false;slideCargo(f);
  if(f===cargo.goal){Sound.cue('bounce');town.crates++}
}
function deployRelay(center){
  relayBox.off=false;relayBox.hp=240;relayBox.x=center.x;relayBox.z=center.z;
  relay.position.copy(center);relay.visible=true;navVersion++
}
function damageRelay(amount){
  if(relayBox.off)return;
  relayBox.hp=max(0,relayBox.hp-amount);
  Sound.cue('hit');acknowledge(null,relayBox,amount,false,false);
  if(!relayBox.hp){
    nova(relay.position.clone().add(new V(0,1,0)),fire,2,.34);
    Sound.cue('burst');captureFront()
  }
}
function drawFront(){
  const f=s.front;
  beacon.visible=!f.done;
  beacon.position.copy(f.center);
  beacon.scale.y=1+.11*sin(4*s.time);
  if(town.lights===unpowered()){
    town.lights=!unpowered();
    gridLights.color.set(town.lights?0xffffff:0x233345)
  }
  for(const t of stations){
    const on=town[t.id]===true;
    t.screen.material.color.set(on?0x6cff99:t.cool?0xfa7026:0x49dcff);
    t.screen.visible=range(t.pos,p.eye)<45
  }
}
function buildStreets({scene,box,beam,pipe,turn,cast,sign,solid,slab,flight,group,detail,emit,block,bake,glow,interruptBatch}){
  const blue=0x235367,sea=0x14767e,light=0x86faff,cream=0xcac5ab;
  const axisX=new V(1,0,0),axisY=new V(0,1,0);
  // A continuous stair from street to mezzanine to the hospital and command roofs.
  group(-20,-94);
  flight(-20,-81,0,-1);
  slab(-22,-18,-90,-86,4,steel);
  flight(-20,-95,4,-1);
  slab(-22,-18,-102,-100,8,steel);
  slab(-28,-12,-106,-102,8,steel);
  // Turn north around the command stairwell and join its roof landing.
  slab(-17,-12,-113,-106,8,steel);
  solid(-17,8,-109.5,.18,.89,7,blue);
  solid(-14.5,8,-113,5,.89,.18,blue);
  box(-17,8.93,-109.5,.22,.08,7,yellow);
  box(-14.5,8.93,-113,5,.08,.22,yellow);
  for(const k of [-1,1]){
    for(const x of [-25,-15]){
      if(x===-15&&k===-1)continue;
      const z=-104+k*2;
      solid(x,8,z,6,.82,.19,blue);
      box(x,8.87,z,6,.09,.23,yellow)
    }
    solid(-20+k*2.07,4,-88,.14,.93,4,blue);
    solid(-20+k*2.07,8,-101,.14,.93,2,blue);
    solid(-20+k*5,0,-104,.76,7.7,.87,slate);
    beam([-20+k*5,4,-104],[-20+k*2,7.8,-104],.43,fire);
    emit(-20+k*5,1.3,-104,.8,.18,.91,light)
  }
  solid(-19.5,8,-106,5,.89,.18,blue);
  sign(-20,7.24,-101.93,4.3,.78,'R  /  SKYLINK','#0b3047','#d9f8ff');
  box(-20,7.22,-102.16,4.44,.91,.34,slate);
  // Elevated freight link with independent access at each end. The vehicle
  // route beneath remains clear and can be fired on between the rail posts.
  group(26,-86);
  flight(8,-79,0,-1);flight(48,-92,0,1);
  slab(6,46,-88,-84,4,steel);slab(46,50,-87,-84,4,steel);
  for(let k of [-1,1]){
    const z=-86+k*1.94,x=k>0?30:26;
    solid(x,4,z,40,.93,.14,null);
    for(let u=0;u<=38;u+=2)box(x+u-19,4.47,z,.089,.94,.14,grey);
    box(x,4.92,z,40,.09,.14,yellow);
    box(x,4.15,z,40,.31,.19,slate);
    for(let u=0;u<9;u++)emit(x+u*4-16,4.16,z,1.6,.06,.22,light)
  }
  for(const x of [12,29,42]){
    solid(x,0,-86,.68,3.67,.86,blue);
    for(let k of [-1,1])beam([x,2.44,-86],[x+k*1.8,3.65,-86],.19,grey);
    box(x,1,-86,.73,.29,.91,fire)
  }
  block(23,-86.72,4,1.9);block(36,-86.72,4,1.9);
  sign(30,3.57,-83.85,6,.7,'09   /   FREIGHT','#842e17','#fff');
  box(30,3.55,-84.14,6.28,.87,.45,slate);
  // Overhead gantry and traversing, floor-level ballistic container.
  group(43,-70);
  for(let x of [41.3,44.7]){
    box(x,6,-70,.23,.37,11,slate);
    box(x,.029,-70,.14,.058,9,grey)
  }
  const resume=interruptBatch();
  for(const [y,h,w,d,c] of [[1.09,2.18,2.9,2.12,fire],[.11,.22,3,2.2,slate],[2.07,.22,3,2.2,slate],[5.95,.44,3.7,1.58,yellow]]){
    box(43,y,0,w,h,d,c)
  }
  for(let j of [-1,1]){
    for(let i=-4;i<=4;i++)box(43+j*1.46,1.08,i*.21,.048,1.69,.081,0x932f11);
    for(let k of [-1,1]){
      box(43+j*1.31,1.09,k*1.05,.15,2.16,.13,grey);
      beam([43+j*1.31,2.18,k*.92],[43+j*.96,5.9,k*.49],.047,slate)
    }
    box(43+j*1.51,1.3,0,.035,.4,1.5,yellow)
  }
  cargo.mesh=bake(scene);cargo.mesh.layers.enable(1);
  walls.push(cargo,relayBox);
  indexBox(cargo,{...cargo,d:4.1,z:-70});
  for(const [x,,z] of fronts[2].points){relayBox.x=x;relayBox.z=z;indexBox(relayBox)}
  const groupRelay=relay=new T.Group();scene.add(relay);
  box(0,1.12,0,1.22,2.24,1.22,slate);
  for(let i of [-1,1]){
    for(let k of [-1,1])box(i*.59,1,k*.59,.17,2,.17,fire);
    box(0,1.93,0,1.34,.19,1.34,grey)
  }
  bake(groupRelay);
  for(let j=0;j<6;j++)box(0,.47+j*.215,0,1.26,.09,1.26,0xff4122);
  bake(groupRelay,glow);relay.visible=false;
  beacon=new T.Group();scene.add(beacon);
  for(let i=0;i<32;i++){
    const a=i*PI/16;
    box(4.85*sin(a),.042,4.85*cos(a),.69,.044,.091,light,turn(a,axisY))
  }
  for(let j=0;j<4;j++)box(0,2.76+j*.52,0,.07,.33,.07,light);
  bake(beacon,glow);
  const shaft=new T.Mesh(new T.CylinderGeometry(.055,.28,21,12),new T.MeshBasicMaterial({
    color:0x64ffe9,transparent:true,opacity:.38,depthWrite:false}));
  shaft.position.y=10.5;beacon.add(shaft);
  resume();
  for(const t of stations){
    const {x,y,z}=t.pos;group(x,z,15);
    solid(x,y,z,1.18,1.48,.64,slate);
    cast(x,y+.21,z,1.35,.42,.84,blue);
    box(x,y+1.18,z,1.25,.76,.75,grey);
    for(let k of [-1,1]){
      box(x+k*.51,y+.73,z,.085,1.12,.81,yellow);
      box(x,y+1.23,z+k*.39,.98,.49,.04,dusk);
      sign(x,y+.69,z+k*.35,.87,.24,t.id.toUpperCase(),'#071728','#b8f6ff',k>0?0:PI)
    }
    const end=interruptBatch();
    for(let k of [-1,1]){
      box(x,y+1.23,z+k*.423,.81,.3,.026,ice);
      box(x+k*.65,y+1.24,z,.055,.29,.52,ice)
    }
    t.screen=bake(scene,new T.MeshBasicMaterial());end()
  }
  // Light utility trucks, snapped axles and armoured rescue vehicles. Each
  // chassis and raised cab has its own hit volume; cosmetic trim is local LOD.
  function wreck(x,z,paint){
    group(x,z,24);
    solid(x,.02,z,2.42,1.18,4.83,null,{material:'steel'});
    solid(x,1.2,z+.47,2.25,.94,2.87,null,{material:'steel'});
    cast(x,.83,z,2.36,.84,4.81,paint,.15);
    cast(x,1.61,z+.47,2.21,1.05,2.87,paint,.13);
    box(x,1.73,z+.47,2.24,.59,2.93,0x162938);
    for(let k of [-1,1]){
      box(x+k*1.13,1.74,z+.54,.1,.63,.13,steel);
      box(x,.64,z+k*2.4,2.36,.23,.17,grey);
      for(let j of [-1,1]){
        const u=x+k*1.1,v=z+j*1.52;
        for(let a=0;a<3;a++)box(u,.5,v,.45,.93,.93,dusk,turn(PI*a/6,axisX));
        box(x+k*.85,.99,z+j*2.42,.53,.13,.043,j<0?ice:redPaint)
      }
    }
    detail(()=>{
      for(let k of [-1,1]){
        for(let j of [-1,1]){
          const u=x+k*1.28,v=z+j*1.52;
          box(u,.5,v,.19,.57,.57,steel,turn(.77,axisX));
          box(u+k*.1,.5,v,.06,.33,.33,grey);
          box(x+k*1.06,1.71,z+.48+j*1.36,.13,.77,.22,paint)
        }
        for(let j=0;j<5;j++)box(x+k*1.14,1.12,z+j*.22-.81,.12,.11,.15,cream);
        for(let j=0;j<8;j++)box(x+k*.11*j,.96,z-2.419,.068,.31,.03,slate)
      }
      box(x,2.17,z+.82,1.85,.07,1.68,steel);
      for(let j of [-1,1])box(x+j*.43,2.26,z-.02,.78,.158,.23,j<0?redPaint:blue)
    })
  }
  const redPaint=0xa43b20;
  for(let [x,z,c] of [[-30,-23,blue],[-15,-35,redPaint],[29,-23,cream],[53,-30,grey],
     [-30,-55,cream],[12,-52,steel],[-30,-85,ice],[16,-96,blue],[-6,-121,grey],
     [26,-113,sea],[52,-119,steel],[-55,-116,blue],[14,-23,fire],[-47,18,sea]])wreck(x,z,c);
  // Staggered planters, stone fragments, trench drains and collapsible-style
  // barricades leave the main logistics lanes open.
  for(let z of [-31,-51,-63,-79,-96,-112,-129,-147]){
    group(0,z,55);
    for(let k of [-1,1]){
      const x=k*(z%3?15:25);
      if(abs(z+79)<1&&k===-1||z===-96&&k>0||z===-31&&k<0)continue;
      solid(x,0,z,3.36,1.05,1.35,steel);
      box(x,.93,z,3.48,.19,1.43,grey);
      box(x,1.06,z,3.19,.07,1.16,0x433c33);
      for(let i=0;i<7;i++){
        const u=x-1.36+i*.43,h=.27+.21*sin(i+z);
        box(u,1.12+h/2,z,.39,h,.74,i%2?0x53634b:0x5b6749,turn(.36*sin(i),axisX))
      }
    }
    detail(()=>{
      for(let j of [-1,1])for(let k of [-1,1]){
        const x=j*20+k*3.25;
        box(x,.016,z,.53,.027,4.15,dusk);
        for(let i=0;i<26;i++)box(x,.036,z-2+i*.16,.56,.031,.063,grey)
      }
    })
  }
  // Open-front food stalls on the west lane.
  group(-40,-76);
  for(const k of [-1,1]){
    const x=-40+k*4;
    solid(x,0,-79,1.39,1.04,3.62,sea);
    for(const j of [-1,1]){
      box(x,1.59,-79+j*1.77,.098,2.85,.1,slate);
      box(x,3,-79+j*.95,2.23,.19,1.91,j>0?fire:cream);
      for(let i=0;i<3;i++)pipe(x,1.21,-79+j*(.29+i*.52),.21,.32,grey)
    }
  }
  // Break the horizon with layered rock faces, retaining walls and pines.
  group(25,-149);
  for(let i=0;i<18;i++){
    const x=10+i*2.7,z=-157+1.25*sin(i),r=1.1+.37*cos(i),h=2.85+1.57*sin(i*1.73);
    solid(x,0,z,1.6*r,h,1.6*r,null);
    pipe(x,h/2,z,r,h,i%3?steel:grey,.47,6);
    if(i%2){
      pipe(x,h+1,z,.15,2.15,dusk);
      for(let j=0;j<4;j++)pipe(x,h+1.54+j*.93,z,1.55-j*.27,2.41,0x263e37,.024,7)
    }
  }
}
