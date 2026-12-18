// Black Tide. World units are metres. The old deck retains its original origin.
let north=-160,south=26,edge=60;
const sectors=[
  ['住宅区','HABITAT','室内','rkm',[-40,0,-127],[-46,0,-138]],
  ['雷达站','ARRAY','露天','isu',[0,0,-127],[6,0,-136]],
  ['山地哨所','RIDGE','高地','shb',[40,0,-123],[40,4,-136]],
  ['废弃医院','TRAUMA','多层','rmk',[-40,0,-94],[-44,0,-109],[-36,4,-109]],
  ['指挥中心','COMMAND','多层','cads',[0,0,-94],[4,4,-109],[-4,8,-110]],
  ['军事基地','GARRISON','露天','tvh',[40,0,-93],[40,0,-110]],
  ['商业街','MARKET','街巷','rkad',[-40,0,-60],[-44,0,-70]],
  ['中央广场','FORUM','露天','vugs',[0,0,-59],[-9,0,-70]],
  ['工业厂房','FOUNDRY','室内','rhe',[28,0,-70],[40,0,-76],[47,0,-64]],
  ['地下停车场','PARKING','地下','rk',[-40,0,-28],[-44,-4,-42],[-50,-4,-46]],
  ['地下隧道','TRANSIT','地下','dkr',[0,0,-28],[7,-4,-42]],
  ['发电站','REACTOR','露天','evb',[40,0,-28],[45,0,-42]],
  ['集装箱区','FREIGHT','露天','rkt',[-40,0,12],[-40,0,-8]],
  ['港口码头','PORT','露天','xui',[0,0,14],[0,0,-20]],
  ['停机坪','HELIPAD','露天','gbi',[40,0,12],[49,0,-8]]
].map(([name,sign,kind,types,entry,...sockets],i)=>({
  id:String(i+1).padStart(2,'0'),name,sign,kind,types,entry,sockets,
  x:i%3*40-40,z:[-138,-104,-70,-42,0][floor(i/3)],
  exits:[i>=3?i-3:null,i<12?i+3:null,i%3?i-1:null,i%3!==2?i+1:null].filter(n=>n!==null)
}));
// Locker anchors. Extraction pads remain reserved for phase 5.
const reservedSites={locker:[[-50,-4,-51],[6,4,-112],[-45,4,-99]],exfil:[[-56,0,20],[43,0,0],[0,0,-152]]};
const deployments=[
  [13,0,0,14,0],[8,25.8,0,-70,PI/2],[3,-40,0,-90,0],[4,0,8,-99,PI],
  [10,0,-4,-42,-PI/2],[7,0,0,-58,0],[2,40,4,-138,PI]
];
let drop=0;
function sectorAt(o){
  return sectors[(o.z<-121?0:o.z<-87?3:o.z<-56?6:o.z<-25?9:12)+(o.x<-20?0:o.x<20?1:2)]
}
const lifts=[],stairs=[],rooms=[];let bins=new Map();
let navVersion=0;
const cellId=(x,z)=>floor(x/8)+1024*floor(z/8);
const nearby=o=>s.lab&&scene===labWorld?.scene?labWorld.boxes:bins.get(cellId(o.x,o.z))||[];
function indexPort(){
  // Pad bins for sweeps, stance tests and steering. A moving leaf never changes XZ.
  for(const b of walls)indexBox(b)
}
function indexBox(b,area=b){
    b.lo??=0;
    for(let x=floor((area.x-area.w-4)/8);x<=floor((area.x+area.w+4)/8);x++)
      for(let z=floor((area.z-area.d-4)/8);z<=floor((area.z+area.d+4)/8);z++){
        const id=x+1024*z;
        if(!bins.has(id))bins.set(id,[]);
        if(!bins.get(id).includes(b))bins.get(id).push(b)
      }
}
const overlaps=(b,o,r)=>b.car?fleet.overlapsCar(b,o,r):abs(o.x-b.x)<b.w+r&&abs(o.z-b.z)<b.d+r;
const indoors=o=>s.match?ceiling(o,.02,o.y+.1)<Infinity:o.y<-.3||rooms.some(b=>overlaps(b,o,0)&&o.y<b.h-.02);
function ceiling(o,r,y=o.y){
  let top=Infinity;
  for(const b of nearby(o))if(!b.off&&b.lo>y+.001&&overlaps(b,o,r))top=min(top,b.lo);
  return top
}
function placeLift(b,f){
  b.f=f;
  b.lo=b.y+(b.door?2.8*f:0);
  b.h=b.y+(b.door?2.8:1.38*f);
  b.off=b.door?f===1:f===0;
  b.mesh.visible=!b.off;
  b.signal.material.color.set(b.f!==b.goal?0xffb82f:b.off?0x36fbd3:0xff541c);
  b.mesh.scale.y=b.door?1-f:f;
  b.mesh.position.y=b.lo;
  const gap=b.lo-b.y;
  const pass=b.door?(gap>=2.1?3:gap>=1.92?2:gap>=1.1?1:0):f===0?3:0;
  if(b.pass!==pass){navVersion++;b.pass=pass}
}
function resetPort(){
  for(const b of lifts)placeLift(b,b.goal=0)
}
function nearestLift(){
  if(s.lab)return;
  let best=Infinity,out;
  for(const b of lifts){
    if(abs(p.pos.y-b.y)>1.6)continue;
    const to=new V(clamp(p.pos.x,b.x-b.w,b.x+b.w),b.y+1,clamp(p.pos.z,b.z-b.d,b.z+b.d));
    const d=range(to,p.pos);
    // When controls overlap, favour the one in the crosshair.
    const ahead=(to.x-p.pos.x)*sin(p.yaw)-(to.z-p.pos.z)*cos(p.yaw);
    const score=d-.43*ahead/max(.1,d);
    if(d<2.65&&score<best&&lineOfFire(p.eye,to)){best=score;out=b}
  }
  return out
}
function operate(){
  const b=nearestLift();
  if(!b||b.f!==b.goal||state!=='play')return;
  b.goal=1-b.goal;Sound.cue('vault');movementNoise(12)
}
function tickPort(dt){
  for(const b of lifts){
    if(b.goal===b.f)continue;
    const speed=dt/(hasRole(6)?.72:.9),f=b.f+clamp(b.goal-b.f,-speed,speed);
    const low=b.y+(b.door?f*2.8:0),top=b.y+(b.door?2.8:f*1.38);
    const jam=(o,r,y,h)=>overlaps(b,o,r)&&y<top+.04&&y+h>low-.02;
    if((b.door?!b.goal:b.goal)&&(
      fleet.touches({...b,lo:low,h:top})||jam(p.pos,.43,p.pos.y,p.height)||jam(p.eye,.15,p.eye.y-.14,.28)||
      (p.mantle&&overlaps(b,p.mantle.end,.48))||
      enemies.some(e=>jam(e.pos,e.ai?.radius||e.r,e.base??e.pos.y-e.r,e.ai?2.2:e.r*2))||
      devices.some(d=>jam(d.obj.position,.1,d.obj.position.y-.1,.2)))){
      b.goal=1-b.goal;notice('安全联锁 · 已反向',.86);Sound.cue('empty');continue
    }
    placeLift(b,f);
    if(f===b.goal)Sound.cue('bounce',pan(b))
  }
}

// Combat aircraft stay above structures, with a forward clearance margin.
function airFloor(pos,r){
  let top=0;
  for(const b of nearby(pos)){
    if(b.off||b.h<=top)continue;
    const distance=max(abs(pos.x-b.x)-b.w,abs(pos.z-b.z)-b.d);
    top=max(top,b.h*clamp((4-distance)/(4-min(3.5,r))))
  }
  return top+r*.82+.32
}
function arrival(pos,type,start){
  if(s.match)return pos.y-1.22;
  if(type<4||type===7){
    pos.y=max(pos.y,airFloor(pos,roles[type].r));return
  }
  const tank=type===5,nav=groundAI.graph(tank?1.26:type===6?.38:.48);
  const node=nav.nearest(pos,tank?0:start?start.y-1:p.pos.y,20,true);
  if(node)pos.copy(node);
  const base=pos.y;
  pos.y+=type===4?1.22:tank?1.03:.59;
  return base
}
