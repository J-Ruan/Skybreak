"""Time base, contact and raw speed limits. Steps and renders counted separately."""
from rig8 import *
with rig() as (t,js,snap):
 print(js("""()=>{
   const log=[];
   const drive=(i,weather=0)=>{
     resetGame('range',{yard:true,weather,vehicle:i});proceed();
     if(!fleet.enter(fleet.cars[i]))throw Error('boarding');return s.driver
   };
   for(const id of [0,1]){
     for(const direction of [-1,1])for(const speed of [2.99,3,3.01]){
       const car=drive(id);car.speed=direction*speed/3.6;
       fleet.leave();if(!s.driver!==(speed<3))throw Error('limit');
     }
     for(const tyre of [0,1])for(const action of ['straight','wet brake','dry brake','turn','glance']){
       let reference;
       for(const hz of [100,120,144,200,10]){
         const car=drive(id,action==='wet brake'?2:0);
         car.tyre=tyre;
         if(action.endsWith('brake')){car.speed=8;input.hand=true}
         else input.forward=true;
         if(action==='turn')input.left=true;
         if(action==='glance'){car.yaw=.18;fleet.publish(car);portIndex.put(window.rail9={x:car.x+2.6,w:.1,z:car.z-8,d:10,lo:0,h:2})}
         const data=[];
         for(let k=1;k<=5*hz;k++){
           fleet.tick(1/hz);
           if(k===hz||k===5*hz)data.push(...[car.speed,s.run.port.metres,car.yaw,car.hp].map(v=>+v.toFixed(5)))
         }
         if(action==='glance')portIndex.remove(rail9);
         if(reference&&data.some((v,j)=>abs(v-reference[j])>.0001))throw Error('dt '+[hz,action,data,reference]);
         reference=data
       }
       log.push([id,tyre,action,reference])
     }
   }
   return ['PASS +/- 2.99, 3.00, 3.01 km/h, 10/100/120/144/200 simulation calls per second, fixed 100Hz substeps, no render loop',log]
 }"""))
