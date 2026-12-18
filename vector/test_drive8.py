"""The first lane uses key events from the spawn. Braking and angle sweeps reset props."""
from rig8 import *
with rig() as (t,js,snap):
 js("""()=>{
    window.lane8=(vehicle=0,weather=0)=>{
      resetGame('range',{yard:true,vehicle,weather});proceed();
      window.v8=fleet.cars[vehicle];
      if(fleet.closest()!==v8)throw Error('door '+JSON.stringify(p.pos))
    };lane8()
 }""")
 for i in [0,1]:
  js(f'lane8({i},2)')
  snap('patrol' if i==0 else 'pickup')
  t.keyboard.down('o');js('advance8(48)');t.keyboard.up('o')
  assert js('s.driver===v8')
  snap('pilot'+str(i))
  t.keyboard.press('t');t.keyboard.press('n')
  js("advance8(3)")
  snap('chase'+str(i))
  t.keyboard.down('w')
  for n in range(4):
   print('rolling',i,js('advance8(100);[v8.x,v8.y,v8.z,v8.speed,v8.hp,s.run.port]'),flush=True)
   if n==3 and i==1:assert js('v8.y>.15')
  t.keyboard.up('w');t.keyboard.down('Space');js('advance8(200)');t.keyboard.up('Space')
  if i==1:assert js('v8.y===0')
  snap('brake'+str(i))
  print('braked',js('[v8.z,v8.speed,s.run.port.metres,v8.hp,portDamage.events]'),flush=True)
  assert js("v8.speed===0 && s.run.port.metres>16 && s.run.port.breaks[2]>0")
  t.keyboard.press('o')
  assert js('!s.driver&&!fleet.cars.some(v=>v.boxes.some(b=>overlaps(b,p.pos,.39)))')
 print(js("""()=>{
   const samples=[];
   for(const i of [0,1]){
     const brakes=[];
     for(const weather of [0,2]){
       lane8(i,weather);fleet.enter(v8);
       v8.speed=8;input.hand=true;let n=0;
       while(v8.speed&&n++<300)tick(.01);
       brakes.push(+s.run.port.metres.toFixed(2))
     }
     if(brakes[0]>=brakes[1])throw Error('grip');
     lane8(i);fleet.enter(v8);input.back=input.left=true;advance8(100);
     if(!(v8.speed<0&&v8.yaw>0))throw Error('reverse');
     samples.push({i,brakes,speed:v8.speed,turn:v8.yaw});
     lane8(i);
     const inventory=JSON.stringify(G.bag);
     for(let n=0;n<100;n++){
       input.board=true;advance8(44);if(!s.driver)throw Error('board '+n);
       fleet.leave();if(s.driver||Object.keys(input).length||JSON.stringify(G.bag)!==inventory)throw Error('leak '+n)
     }
   }
   return ['PASS 2x100 entry exit cycles, dry/wet, reverse',samples]
 }"""))
