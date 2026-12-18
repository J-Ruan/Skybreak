"""Live test-7 export across independent Chromium processes. No player storage."""
from rig8 import *
from subprocess import check_output
from tempfile import TemporaryDirectory
from enter8 import enter8
import json
def business(d):
 return {k:v for k,v in d.items() if k!='rev'}
with TemporaryDirectory() as tmp:
 old=Path(tmp)/'seven.html'
 old.write_bytes(check_output(['git','show','88085e9:vector/Skybreak.html'],cwd=root))
 with rig((844,390),source=old) as (t,js,snap):
  js("""async raw=>{
   await manifest.restore(manifest.preview(raw),manifest.data.rev);
   await manifest.acquire();
   resetGame('raid',{...manifest.begin([]),seed:0});proceed();
   tick(.01);settleRaid('超时');home();
   await manifest.update(manifest.data.rev,d=>{
     d.workshop={version:1,plans:{'3-1':{sight:'dot'}},active:{3:{sight:'x4'}},auto:true};
     d.settings.primary=3;d.stock[0].favorite=true;
     return d
   })
  }""",(root/'phase7/test6.json').read_text())
  legacy=js('manifest.data')
  raw=js('archive.pack(manifest.data)')
  assert legacy['book']['serial']==1 and 'port' not in legacy['book']['reports'][0]
with rig((844,390)) as (t,js,snap):
 for n in range(2):
  js("async raw=>{await manifest.restore(manifest.preview(raw),manifest.data.rev)}",raw)
  t.reload()
  assert js('front.inert&&!live')
  enter8(t)
  assert js('manifest.refresh()')
  d=js('manifest.data')
  assert business(d)==business(legacy),[k for k in d if d[k]!=legacy.get(k)]
 js("async()=>{await prepare();resize()}")
 assert js("dossier.summary(manifest.data.book.reports[0]).includes('未记录')")
 print("PASS V3 88085e9 -> test8 twice, settings, assets, old receipt, gear and workshop equal",len(raw.encode()),d['book']['xp'],d['coins'])
 print(js("""()=>{
   const expect=(v,hint)=>{if(!v)throw Error(hint)};
   pref.advance=true;
   const reset=()=>{
     resetGame('raid',{practice:true,load:[],weather:0,seed:0});proceed();clearObjects();
     p.pos.set(-3.81,0,10.71);p.eye.set(-3.81,1.72,10.71);
     const v=fleet.cars[0];expect(fleet.enter(v),'enter');return v
   };
   const v=reset();
   postGuard(new V(-6,0,15));
   const e=enemies[0],b=e.ai||groundAI.init(e);e.age=4;
   fleet.tick(.01);expect(b.source==='sound'&&b.memory&&b.memory.toArray().every(Number.isFinite)&&!b.visible&&b.memory.distanceTo(v.center)<2.6,'engine investigation');
   const noise=b.memory.toArray();clearObjects();
   // Fixture: an extraction pad 2.2m off the road centre. Move within and then outside it.
   const pad=s.raid.pads[0];pad.pos.set(v.x,0,v.z+2.2);
   expect(range(p.pos,pad.pos)<3,'near pad');input.use=true;
   for(let i=0;i<850;i++)reception(.01);
   expect(!s.raid.holding&&!s.raid.progress,'drive-in extraction');
   input.forward=true;
   for(let i=0;i<120;i++){fleet.tick(.01);reception(.01)}
   expect(range(p.pos,pad.pos)>3&&!s.raid.holding,'depart pad');
   const car=reset(),truck=fleet.cars[1];
   Object.assign(truck,{x:-12,z:car.z,yaw:car.yaw});fleet.publish(truck);
   car.speed=10;input.forward=true;
   for(let i=0;i<6;i++)fleet.tick(.13);
   expect(car.hp<car.max&&truck.hp<truck.max&&car.x-truck.x>3.4,'vehicle contact '+[car.hp,truck.hp,car.x]);
   return ['PASS sound, occupied exit for 8.5 s and departure, two-car collision',noise,car.hp,truck.hp]
 }"""))
 assert business(js('manifest.data'))==business(legacy)
 print('PASS no practice write')
