"""Real multi-touch dispatch through Chromium plus collision/transaction fixtures."""
from rig8 import *
from enter8 import enter8
with rig((844,390),True) as (t,js,snap):
 js("resetGame('range');proceed()")
 snap('range8')
 t.tap('#yard8')
 assert js("s.lab.yard&&fleet.closest()===fleet.cars[0]")
 snap('lane8')
 session=t.context.new_cdp_session(t)
 def finger(phase,*buttons):
  fingers=[]
  for i,k in enumerate(buttons):
   r=t.locator('[data-car="'+k+'"]').bounding_box()
   assert r,k
   fingers.append(dict(id=i,x=r['x']+r['width']/2,y=r['y']+r['height']/2))
  session.send('Input.dispatchTouchEvent',dict(type='touch'+phase,touchPoints=fingers))
 finger('Start','ride');js('advance8(48)');finger('End')
 assert js('!!s.driver')
 t.tap('[data-car=cam]');t.tap('[data-car=lights]')
 assert js('s.driver.cam===1&&s.driver.lights')
 finger('Start','forward','right');js('advance8(53)')
 assert js("s.driver.steer>.2&&s.driver.speed>2&&input.forward&&input.right")
 snap('drive844')
 assert js('camera.position.distanceTo(p.eye)>3')
 finger('End')
 assert js("!input.forward&&!input.right")
 t.set_viewport_size(dict(width=390,height=844))
 t.wait_for_timeout(150)
 snap('drive390')
 finger('Start','hand');js('advance8(102)');finger('End')
 assert js("s.driver.speed===0")
 t.tap('#ride8')
 assert js("!s.driver")
 js("render(.016)")
 print("PASS two held touch controls, lamp, camera, rotation and exit")
 t.tap('#yard8');t.select_option('#demoSky','7');t.tap('[data-do=port8sky]')
 assert js("s.climate.id===7")
 js("portDamage.hit(portDamage.list[0],999);pause();act('report')")
 t.tap('[data-do=port8reset]')
 assert js("s.lab.yard&&s.climate.id===7&&!portDamage.events.length")
 print("PASS demo settings and reset")
 t.set_viewport_size(dict(width=1366,height=768))
 print(js("""()=>{
   window.must8=(b,k)=>{if(!b)throw Error(k)};
   const v=fleet.cars[0];
   fleet.enter(v);
   const a=v.center.clone(),b=v.boxes[0];
   const shot=transform=>materialHit(transform,new V(0,0,1),8);
   const windshield=shot(fleet.transform(v,0,-4,1.34));
   must8(windshield.wall.glass,'windshield');portDamage.impact(windshield.wall,40,windshield.wall.car.center,'player');
   must8(!v.glass&&portDamage.events.length===1,'glass once');
   must8(shot(fleet.transform(v,0,-4,.51)).wall===b,'lower armor');
   fleet.hurtCar(v,31,fleet.transform(v,v.w,-.9,.32));must8(v.tyre>.6,'tyre');
   const left={x:v.x-1.39,z:v.z,w:.27,d:1.36,lo:0,h:2},right={...left,x:v.x+1.39};
   portIndex.put(left);portIndex.put(right);
   must8(abs(fleet.exitSpot(v).z-v.z)>1.7,'rear exit');
   const front={...left,x:v.x,z:v.z-2.04,w:1.93,d:.2},rear={...front,z:v.z+2.04};
   portIndex.put(front);portIndex.put(rear);fleet.leave();must8(s.driver===v,'four blocked exits');
   portIndex.remove(rear);portIndex.remove(front);portIndex.remove(left);portIndex.remove(right);
   fleet.hurtCar(v,1000);must8(!v.hp,'wreck');
   fleet.leave();must8(!s.driver&&shot(fleet.transform(v,0,-4,.51)).wall===b,'solid wreck');
   const pickup=fleet.cars[1];Object.assign(pickup,{x:23,z:-70,yaw:PI/2});
   fleet.publish(pickup);p.pos.set(23,0,-68.5);p.eye.set(23,1.72,-68.5);
   must8(fleet.enter(pickup),'test shutter');
   pickup.speed=9;input.forward=true;
   for(let i=0;i<13;i++)fleet.tick(.13);
   must8(pickup.x<26.01&&pickup.hp<340&&pickup.hp>=308,'slow frame contact '+pickup.x+' '+pickup.hp);
   must8(!nearby({x:40,z:10}).includes(pickup.boxes[0]),'stale bin');
   window.dispatchEvent(new Event('blur'));
   must8(state==='paused'&&!input.forward,'blur');
   return ['PASS windshield, tire, exit geometry, wreck, 130ms sweep & contact cooldown, blur',pickup.x,pickup.hp]
 }"""),flush=True)
 print(js("""async()=>{
   home();window.start8=async()=>{
     if(!manifest.held)await manifest.acquire();
     const f=manifest.begin([]);
     resetGame('raid',{...f,seed:0});proceed();clearObjects();
     p.pos.set(-3.81,0,10.71);p.eye.set(-3.81,1.72,10.71);
     const v=fleet.cars[0];p.reload=.18;const ammo=activeGun().rounds;
     must8(fleet.enter(v),'raid enter');
     input.use=input.fire=input.forward=true;advance8(77);
     must8(!s.bullets&&p.reload===.18&&!s.raid.holding&&ammo===activeGun().rounds,'blocked controls');
     return v
   };
   const v=await start8();s.raid.left=.008;tick(.01);
   const r=manifest.data.book.reports[0];
   must8(r.result==='超时'&&r.port.metres>0&&manifest.data.book.serial===1,'timeout');
   home();const q=await start8();p.safe=0;p.hp=1;s.raid.left=.006;fleet.hurtCar(q,555);tick(.01);tick(.01);
   const a=manifest.data.book.reports[0];
   must8(a.result==='阵亡'&&manifest.data.book.serial===2&&!manifest.data.flight,'simultaneous death and timeout '+a.result);
   home();await start8();return ['PASS terminal priority',r.result,a.result,s.driver.speed]
 }"""),flush=True)
 t.reload()
 assert js("front.inert&&!!JSON.parse(localStorage.getItem(manifest.key)).flight")
 enter8(t);assert js("manifest.refresh()")
 assert js("manifest.data.book.serial===3&&manifest.data.last.reason==='中断放弃'&&!manifest.data.flight")
 print("PASS recovery from moving vehicle after cover")
