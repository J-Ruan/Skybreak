"""Exercise the in-game skeleton and distance hysteresis without firing at fake hitboxes."""
from pathlib import Path
import sys,hashlib
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import root,rig
print(hashlib.sha256((root/'Skybreak.html').read_bytes()).hexdigest())
with rig((640,360)) as (page,js,_):
 result=js("""()=>{
  front.hidden=true;overlay.hidden=false;resetGame('team',{id:2,seed:41,practice:true});
  const roles={rifle:3,medic:0,heavy:4,sniper:10,shield:8,commander:6,engineer:5,scout:1};
  const check=(v,label)=>{if(!v)throw Error(label)};
  const items=[];
  for(const [role,id] of Object.entries(roles)){
    const a=makeInfantry(role);
    check(a.userData.field.id===id,role);
    items.push([role,id])
  }
  const a=makeInfantry(),b=makeInfantry(),state={player:{side:0},pos:new V(),alert:1};
  const stock=a.getObjectByName('stock'),other=b.getObjectByName('stock');
  const mag=a.getObjectByName('magazine'),bb=b.getObjectByName('magazine');
  check(mag!==bb&&mag.children[0].geometry===bb.children[0].geometry,'shared static / private motion');
  const wrists=['wrist.R','wrist.L'].map(v=>a.getObjectByName(v));
  const q=a.userData.field;let clock=1,steps=0,worst=0,detail;
  camera.fov=67;
  const work=(d,t,death=0)=>{
    state.reload=t;state.fall=death;
    state.pos.copy(camera.position);state.pos.z+=d;
    a.userData.update(clock+=.04,0,0,death?0:1,steps++*.07,state);
    a.updateMatrixWorld(true);
    const u=state.player;
    check(q.id===u.weapon&&Math.abs(q.progress-(death?0:t))<.0001,'wrong weapon or phase');
    for(let k=0;k<2;k++){
      const actual=wrists[k].getWorldPosition(new V());
      const error=stock.localToWorld((k?q.left:q.right).clone()).distanceTo(actual);
      if(error>worst){worst=error;detail=[q.id,k,t,d,death]}
      check(Number.isFinite(error),'pose');
    }
    for(const x of ['elbow.L','elbow.R','knee.L','knee.R','head']){
      check(Math.abs(1-a.getObjectByName(x).quaternion.length())<1e-6,'rotations')
    }
  };
  const paths=[],kits=[];
  for(let id=0;id<15;id++){
    state.player.weapon=id;
    for(const mod of [false,true]){
      const cfg=mod?bench.clean(id,{sight:'dot',grip:'angle',rail:'laser',muzzle:'brake',magazine:'combo'}):{};
      state.gun=derive(id,cfg);
      const order=[];
      for(const d of [2,7.9,9,7.2,18,25,22,19,6,2]){
        work(d,.35);order.push(q.tier)
      }
      check(order.join('')==='0011122100','threshold '+order);
      for(const j of [0,.2,.36,.5,.62,.87,1]){
        state.lean=Math.sin(j*6.28);state.crouch=j;state.aimPitch=.32-j*.54;
        state.sprint=j<.28;state.ammo=0;work(3,j)
      }
      work(2,.36,.7);check(!q.progress&&!a.userData.muzzle.children[0].visible,'death');
      check(bb.position.distanceTo(new V(0,0,.381))<1e-6,'peer moved');
      if(mod)kits.push([id,cfg,order.join('')])
    }
  }
  // The arena clock is normalized. Match actors retain an absolute deadline.
  const g=state.gun;state.player.stats=g;state.player.reload=s.time+g.load*.57;
  state.fall=0;state.reload=.01;a.userData.update(90,0,0,1,1,state);
  check(Math.abs(q.progress-.43)<.00001,'deadline');
  return [items,kits,steps,worst,detail]
 }""")
 print(result,flush=True)
 assert result[3]<.012,result[-2:]
print('PASS both wrists, roles, hysteresis, deadlines, death and independent feed')
