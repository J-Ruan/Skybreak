// X points right and -Z is forward in vehicle space. No implicit link to escort IDs.
const fleet=(()=>{
 const cars=[],plates=[],specs=[
   {name:'巡逻车',w:.78,d:1.38,height:1.68,axle:1.86,wheel:.312,hp:180,top:12,reverse:3,drive:5.8,brake:8.4,lock:.61},
   {name:'港务皮卡',w:.96,d:2.04,height:1.92,axle:2.66,wheel:.371,hp:340,top:9,reverse:2.5,drive:3.9,brake:6.2,lock:.52}
 ];
 const {batch,light,pane}=portArt;
 const black=0x121c24,iron=0x37424a,trim=0x84929a,ivory=0xe3d9be;
 let group,head,plume,smoke=[],near=null,hold=0,choice=null;
 function build(v){
   const {w,d,axle,wheel:r,kind:k,height:h}=v,paint=k?0xc96126:0x24717a;
   const tag='vehicle'+k;
   const g=v.model=new T.Group();group.add(g);
   v.chassis=batch(tag,b=>{
     // ladder frame, transmission and protected bumpers
     b(0,.32,0,1.07,.19,d*1.88,black);
     for(const side of [-1,1]){
       b(side*.51,.295,0,.13,.21,d*1.85,iron);
       b(0,r,side*axle*.5,.18,w*1.89,.18,iron,0,0,PI/2,12);
       b(0,.48,side*(d-.046),2*w,.19,.13,iron);
       b(0,.53,side*d,w*1.52,.046,.03,trim);
       for(let i=-2;i<=2;i++)b(i*.083,.421,side*d,.044,.121,.058,black);
       b(side*w*.74,.44,-d,.115,.105,.08,0xeaa132);
       b(side*w*.58,.84,d,.31,.144,.06,0xaf2417);
       b(side*(w-.07),.457,0,.145,.084,axle-.65,trim);
       for(const end of [-1,1]){
         for(let i=-2;i<=2;i++){
           const a=i*.52;
           b(side*(w-.154),r+.449*cos(a),end*axle/2+.45*sin(a),.34,.082,.26,iron,a)
         }
         b(side*(w-.08),.345,end*axle*.5+.46,.18,.37,.035,black)
       }
     }
     for(const s of [-1,1]){
       // Stamped rub rails, rivets, split hood seams and louvres.
       for(let i=0;i<11;i++)b(s*(w-.026),.837,.083*i-.49,.021,.025,.025,trim,0,0,PI/2,7);
       b(s*(w-.017),.682,0,.022,.086,1.15,ivory);
       b(s*(w-.02),.741,0,.025,.037,1.16,black);
       b(s*(w-.117),.88,-d+.06,.062,.104,.2,trim);
       b(s*(w-.196),1.025,-(d+.72)/2,.012,.012,d-.81,black,.048);
       for(let i=0;i<6;i++){
         b(s*.29,1.024,-.811-.045*i,.275,.019,.019,black,.048);
         b(s*(w-.023),.671,.13*i-.42,.026,.071,.046,black,-.43)
       }
       for(let i=0;i<7;i++)b(s*.46+i*.019,.715,d+.039,.01,.087,.012,ivory);
     }
     b(0,.63,0,w*1.55,.386,2*d-.26,paint);
     b(0,.88,-(d+.72)/2,w*1.87,.276,d-.76,paint,.048);
     b(0,.791,-d+.054,w*1.79,.316,.114,black);
     for(let i=-2;i<=2;i++)b(0,.795+i*.048,-d+.003,w*.96,.014,.03,trim);
     for(const side of [-1,1]){
       b(side*w*.703,.826,-d,.262,.165,.044,ivory);
       b(side*w*.89,.755,-d,.063,.122,.044,yellow);
       b(side*w*.6,1.01,-d+.438,.051,.048,.53,iron);
       b(side*(w-.1),.8,0,.13,k?.62:.27,1.17,paint);
       b(side*(w-.1),k?1.12:.918,0,.16,.058,1.26,iron);
       b(side*w,1.045,.22,.047,.057,.21,trim);
       // Seamed seats, headrests, cage, mirrors
       b(side*.353,.756,0,.52,.17,.54,black);
       b(side*.353,1.035,.249,.51,.646,.148,iron,.134);
       b(side*.353,1.42,.32,.32,.23,.15,black);
       for(let i=-1;i<=1;i++)b(side*.353+i*.117,1.05,.164,.016,.42,.012,black,.134);
       b(side*(w-.14),1.28,-.64,.062,h-.91,.074,black,.185);
       b(side*(w-.14),1.28,.433,.092,h-.89,.11,iron);
       b(side*(w-.14),h-.05,-.08,.08,.093,1.12,iron);
       b(side*w,1.25,-.59,.18,.206,.091,iron);
       b(side*w,1.25,-.535,.153,.177,.016,trim);
     }
     b(0,h-.05,-.58,2*w-.18,.103,.128,iron);
     b(0,h-.05,.442,2*w-.18,.12,.12,iron);
     b(0,1.014,-.542,w*1.66,.165,.24,black);
     b(-.32,1.11,-.43,.388,.082,.117,iron);
     b(.217,1.055,-.431,.364,.173,.064,0x222f38);
     for(let i=0;i<5;i++)b(.109+i*.054,1.035,-.388,.034,.066,.033,iron);
     for(let i=0;i<2;i++)b(-.404+i*.191,1.118,-.382,.169,.057,.169,black,PI/2,0,0,26);
     for(let i=-1;i<=1;i++)b(i*.16,1.067,-.688,.027,.015,.159,iron);
     if(k){
       b(0,h,-.086,w*1.82,.079,1.226,paint);
       b(0,1.28,.481,w*1.69,1.129,.085,paint);
       b(0,1.455,.532,1.37,.428,.021,0x1a3541);
       for(let i=-4;i<=4;i++)b(i*.16,1.46,.547,.02,.41,.014,iron);
       b(0,.755,1.25,w*1.81,.078,1.39,iron);
       for(let i=-7;i<=7;i++)b(i*.104,.812,1.25,.05,.051,1.27,black);
       for(let s of [-1,1]){
         b(s*(w-.116),.972,1.225,.156,.421,1.478,paint);
         b(s*(w-.113),1.19,1.225,.163,.059,1.512,iron);
         b(s*.4,.97,1.27,.617,.28,.72,0x63573c);
         b(s*.4,1.105,1.27,.67,.07,.75,0x918369)
       }
       b(0,.93,d-.068,1.65,.48,.104,paint);
       for(let i=-3;i<=3;i++)b(i*.139,.912,d,.082,.147,.035,i%2?yellow:black,0,0,-.4);
       b(0,1.072,d,.22,.052,.031,black)
     }else{
       b(0,.8,1,1.2,.374,.633,paint);
       b(0,1.042,1.11,.59,.204,.59,black,PI/2,0,0,20);
       b(0,1.042,1.228,.31,.042,.31,trim,PI/2,0,0,14);
       for(let s of [-1,1])b(s*.62,1.041,.88,.27,.26,.61,0xb16b29);
     }
   });
   g.add(v.chassis);
   // A reflective stripe and fleet number distinguish each working vehicle.
   const tagPlate=batch(tag+'plate'+(v.skin<.5?1:0),b=>{
     b(0,.665,d+.022,.493,.12,.021,0x11181d);
     const n=v.skin<.5?7:5;
     for(let i=0;i<n;i++)b(i*.054-.165,.664,d+.037,.023,.075,.01,i<2?0xe8a333:0xb7e6dd)
     // Recessed tailgate latches and tied straps over the two loads.
     if(k)for(const side of [-1,1]){
       b(side*.735,.982,d-.009,.083,.267,.035,iron);
       for(const y of [.891,1.061])b(side*.735,y,d+.011,.049,.036,.016,trim);
       for(const j of [-1,1]){
         const x=side*.4+j*.183;
         b(x,1.145,1.27,.054,.013,.751,black);
         b(x,.982,1.65,.054,.318,.018,black);
         b(x,1.028,1.663,.063,.057,.026,trim)
       }
     }
   });g.add(tagPlate);
   v.screen=batch(tag+'window',b=>b(0,(h+1)/2,-.643,2*w-.33,h-1.15,.034,0x7da3b2,.185),pane);
   g.add(v.screen);
   v.wheels=[];
   for(let f of [-1,1])for(let sign of [-1,1]){
     const pivot=new T.Group();pivot.position.set(sign*(w-.145),r,f*axle*.5);g.add(pivot);
     const mesh=batch(tag+'tire',b=>{
       b(0,0,0,r*2,.279,r*2,0x15191c,0,0,PI/2,32);
       for(let i=0;i<24;i++){
         const a=i*tau/24;
         b(0,r*cos(a),r*sin(a),.291,.025,.046,0x252a2a,a)
       }
       for(let s of [-1,1]){
         b(s*.142,0,0,r*1.31,.039,r*1.31,trim,0,0,PI/2,20);
         b(s*.163,0,0,r*.94,.045,r*.94,iron,0,0,PI/2,14);
         for(let i=0;i<6;i++)b(s*.189,.095*cos(i*PI/3),.095*sin(i*PI/3),.022,.035,.035,ivory)
       }
     });pivot.add(mesh);v.wheels.push({pivot,mesh,f})
   }
   v.wheelArt=batch('rudder',b=>{
     for(let i=0;i<18;i++)b(.172*sin(i*tau/18),.172*cos(i*tau/18),0,.069,.032,.041,black,0,0,-i*tau/18);
     b(0,0,0,.32,.037,.029,trim);b(0,-.065,0,.043,.156,.03,black);b(0,0,0,.108,.082,.047,iron)
   });v.wheelArt.position.set(-.31,1.13,-.287);g.add(v.wheelArt);
   v.bulb=batch(tag+'lights',b=>{
     for(let s of [-1,1]){
       b(s*w*.703,.83,-d-.029,.237,.138,.034,0xfff1c4);
       b(s*w*.58,.84,d+.036,.26,.128,.023,0xff3021)
     }
   },light);g.add(v.bulb);
   v.damage=batch(tag+'char',b=>{
     for(let i=-3;i<=3;i++)b(i*.146,1.041,-d+.504,.127,.043,.48+.19*cos(i),0x352f2e,.059,i*.05)
   });g.add(v.damage);
   v.dash=batch(tag+'dial',b=>{
     for(let i=0;i<2;i++)for(let j=-8;j<=8;j++){
       const a=j*.257;
       b(-.404+i*.191+.063*sin(a),1.118+.063*cos(a),-.348,.005,j%2?.009:.017,.006,j>5?0xff523b:0xc7f1e9,0,0,-a)
     }
     for(let j=0;j<7;j++)b(.087+j*.044,1.11,-.39,.029,.009,.01,j<2?0xff7023:0x7cecea)
   },light);g.add(v.dash);
   v.needles=[0,1].map(i=>{
     const n=batch('needles',b=>b(0,.032,0,.005,.067,.006,0xfa500b),light);
     n.position.set(-.404+i*.191,1.118,-.34);g.add(n);return n
   });

 }
 // Oriented lower hull and independent upper panes. Local ray clipping uses exactly
 // the same axes as hull contact, on-foot collision and the navigation grid.
 function box(v,w,d,lo,h,z,glass=false){
   const b={car:v,u:w,l:d,hullZ:z,bottom:lo,top:h,glass,dynamic:true,material:glass?'glass':'steel'};
   v.boxes.push(b)
 }
 function transform(v,dx=0,dz=0,y=0){
   return new V(v.x+v.c*dx-v.sn*dz,v.y+y,v.z+v.sn*dx+v.c*dz)
 }
 function publish(v){
   v.c=cos(v.yaw);v.sn=sin(v.yaw);
   v.center.set(v.x,v.y+.69,v.z);
   const change=abs(v.x-v.bx)+abs(v.z-v.bz)+2*abs(v.yaw-v.ba)>.63;
   for(const b of v.boxes){
     b.x=v.x-v.sn*b.hullZ;b.z=v.z+v.c*b.hullZ;
     b.w=abs(v.c)*b.u+abs(v.sn)*b.l;b.d=abs(v.sn)*b.u+abs(v.c)*b.l;
     b.lo=v.y+b.bottom;b.h=v.y+b.top;
     portIndex.put(b);if(change)portIndex.invalidate(b)
   }
   if(change){v.bx=v.x;v.bz=v.z;v.ba=v.yaw;navVersion++}
 }
 function add([kind,x,z,yaw],i,seed){
   const def=specs[kind],v={...def,id:'V'+i,max:def.hp,kind,x,z,y:0,yaw,c:cos(yaw),sn:sin(yaw),center:new V(),boxes:[],
     bx:x,bz:z,ba:yaw,speed:0,steer:0,spin:0,slip:0,throttle:0,bump:0,cool:0,noise:0,lights:false,cam:0,glass:28,tyre:0,skin:portRand(seed,1907+i)};
   build(v);
   box(v,v.w,v.d,.08,kind?1.12:.97,0);
   box(v,v.w-.15,.052,1,v.height,-.64,true);
   box(v,v.w-.11,kind?.062:.155,1,kind?1.89:1.38,kind?.48:.26);
   cars.push(v);publish(v)
 }
 function clear(){
   plates.forEach(portIndex.remove);plates.length=0;
   for(const v of cars)v.boxes.forEach(portIndex.remove);
   if(group){group.removeFromParent();group=null;navVersion++}
   s.driver=near=choice=null;s.board=hold=0;cars.length=0;document.body.classList.remove('driving')
 }
 let paint9;
 function yardMarkings(){
   if(paint9)return paint9;
   const rows=[];
   for(const [x,z] of [[-24,11],[40,10]])for(let i=0;i<27;i++)for(const side of [-1,1]){
     const t=z-i,plate=x===40&&t<=-10.175?round((-10.5-t)/.65):-1;
     const lift=plate<0?0:min(5,plate+1,15-plate)*.04;
     rows.push([x+side*1.43,.04+lift,t,.084,i%5?.27:.72,i<20?ivory:fire,.02,0,x===-24&&side<0&&t===7?.11:0])
   }
   return paint9=roadPaint('yard-paint',rows)
 }
 function reset(seed){
   clear();if(s.hunt||s.raid?.lesson||s.mode==="defuse"||s.team||s.lab&&!s.lab.yard||s.mode==='classic'&&!s.advance)return;
   group=new T.Group();scene.add(group);
   if(s.lab){
     // A signed 6% raised weighbridge. Small landing steps share the on-foot solver.
     for(let i=0;i<15;i++){
       const b={x:40,z:-10.5-i*.65,w:1.84,d:.325,lo:0,h:min(5,1+i,15-i)*.04,step:true,material:'steel',weigh:true};
       plates.push(b);portIndex.put(b)
     }
     group.add(batch('weighbridge',b=>{
       for(const a of plates){
         b(a.x,a.h/2,a.z,3.68,a.h,.65,0x596872);
         for(const d of [-1,1])b(a.x+d*1.68,a.h+.008,a.z,.23,.016,.33,yellow)
       }
     }))
   }
   if(s.lab)group.add(yardMarkings(),batch('yard-lines',b=>{
     for(const [x,start] of [[-24,11],[40,10]]){
       for(const [z,c] of [[start,teal],[start-20,fire],[start-25,ivory]]){
         for(let i=-2;i<=2;i++)b(x+i*.55,x===40&&z<0?.23:.031,z,.46,.013,.22,c)
       }
     }
   },light));
   plume||=new T.SpriteMaterial({map:glyph,depthWrite:false,transparent:true,color:0x45484a,opacity:.47});
   if(!smoke.length)for(let i=0;i<16;i++)smoke.push(new T.Sprite(plume));
   group.add(...smoke);
   const lots=s.match?s.match.world.lots:s.lab?[[0,-24,11,0],[1,40,10,0]]:
     [[0,-6,10.71,-PI/2],[1,40,10,0],[0,-20,-34,0],[1,20,-60,0],[0,19,-90,0],[1,-19,-129,PI],[0,-55,-67,0],[1,40,-53,0]];
   for(const [i,bay] of lots.entries())add(bay,i,seed);
   head||=new T.SpotLight(0xffe8b5,100,24,.53,.53,1.7);group.add(head,head.target);
   navVersion++
 }
 function local(b,o){
   const v=b.car,x=o.x-b.x,z=o.z-b.z;
   return [v.c*x+v.sn*z,-v.sn*x+v.c*z]
 }
 function overlapsCar(b,o,r){
   const [x,z]=local(b,o);return abs(x)<b.u+r&&abs(z)<b.l+r
 }
 function push(b,o,r){
   const [x,z]=local(b,o),u=b.u+r-abs(x),l=b.l+r-abs(z);
   if(u<=0||l<=0)return;
   const v=b.car;
   if(u<l){const q=x>=0?u:-u;o.x+=v.c*q;o.z+=v.sn*q}
   else{const q=z>=0?l:-l;o.x-=v.sn*q;o.z+=v.c*q}
 }
 function ray(b,o,d,limit){
   const [x,z]=local(b,o),v=b.car;
   const pos=[x,o.y,z],dir=[v.c*d.x+v.sn*d.z,d.y,-v.sn*d.x+v.c*d.z],low=[-b.u,b.lo,-b.l],high=[b.u,b.h,b.l];
   let distance=0,exit=Infinity,axis=0;
   for(let i=0;i<3;i++){
     const a=(low[i]-pos[i])/(dir[i]||1e-10),q=(high[i]-pos[i])/(dir[i]||1e-10);
     if(min(a,q)>distance){distance=min(a,q);axis=i}
     exit=min(exit,max(a,q))
   }
   if(exit<distance||distance>=limit)return null;
   const normal=new V().setComponent(axis,dir[axis]>0?-1:1).applyAxisAngle(new V(0,1,0),-v.yaw);
   return {wall:b,distance,exit,normal}
 }
 // Separating axes of both the proposed vehicle and the other solid.
 function contact(v,x,z,yaw,b){
   const c=cos(yaw),u=sin(yaw),bc=b.car?.c??1,bu=b.car?.sn||0,bw=b.u??b.w,bd=b.l??b.d;
   const dx=x-b.x,dz=z-b.z;
   let best=Infinity,nx,nz;
   for(const [ax,az] of [[c,u],[-u,c],[bc,bu],[-bu,bc]]){
     const dot=dx*ax+dz*az;
     const span=abs(c*ax+u*az)*v.w+abs(c*az-u*ax)*v.d+abs(bc*ax+bu*az)*bw+abs(bc*az-bu*ax)*bd;
     const amount=span-abs(dot);if(amount<=.001)return null;
     if(amount<best){best=amount;nx=dot>0?ax:-ax;nz=dot>0?az:-az}
   }
   return {nx,nz,b}
 }
 function touches(b){return cars.some(v=>v.y<b.h&&v.y+v.height>b.lo&&contact(v,v.x,v.z,v.yaw,b))}
 function hurtCar(v,n,where,glass=false,actor='enemy'){
   if(glass){
     if(v.glass>0&&!(v.glass=max(0,v.glass-n))){
       v.boxes[1].off=true;v.screen.visible=false;Sound.weather('glass');
       portDamage.record(v.id+'w',0,where||v.center,'shot',actor)
     }
     return
   }
   if(!v.hp)return;
   const damage=min(v.hp,round(n));v.hp-=damage;
   if(s.driver===v)s.run.port.damage+=damage;
   if(where&&where.y-v.y<.61)v.tyre=min(1,v.tyre+n*.027);
   if(!v.hp){
     v.lights=false;v.speed=v.throttle=0;v.tyre=1;v.glass=0;v.boxes[1].off=true;
     nova(v.center,0xff9c45,1,.36);Sound.weather('shunt');
     if(v===s.driver){notice('动力失效 · 按 O 离车');hurt(23,v.center,'碰撞');if(s.match&&s.driver){v.speed=0;leave()}}
   }
 }
 function visible(from){
   if(!s.driver)return clearLine(from,p.eye);
   if(clearLine(from,p.eye))return true;
   const dir=p.eye.clone().sub(from),length=dir.length();
   const hit=materialHit(from,dir.normalize(),length);
   return hit?.wall.car===s.driver&&clearLine(from,from.clone().addScaledVector(dir,max(0,hit.distance-.08)))
 }
 function exitSpot(v,emergency=false){
   const candidates=[[v.w+.59,0],[-v.w-.59,0],[0,v.d+.62],[0,-v.d-.62]];
   if(emergency)for(const f of [-1,1])for(const a of [-1,1])candidates.push([a*(v.w+.59),f*(v.d-.34)]);
   for(const [x,z] of candidates){
     const at=transform(v,x,z),y=floorHeight(at,.39,v.y,true);
     if(abs(y-v.y)>.253)continue;
     at.y=y;
     if(nearby(at).some(b=>!b.off&&b.h>y+.01&&b.lo<y+1.94&&overlaps(b,at,.44))||
        enemies.some(e=>abs(e.pos.y-y)<2&&range(at,e.pos)<.5+(e.ai?.radius||e.r)))continue;
     const a=v.center.clone();a.y=v.y+1.29;
     const end=at.clone();end.y=y+1.29;
     const dir=end.clone().sub(a),length=dir.length();
     if(!materialHit(a,dir.normalize(),length,null,false,nearby(a).filter(b=>b.car!==v)))return at
   }
 }
 const exitLimit=3;
 function leave(){
   const v=s.driver;
   if(!v)return;
   if(abs(v.speed)*3.6>=exitLimit)return notice('先刹停 · 低于 '+exitLimit+' km/h 离车');
   const pos=exitSpot(v,true);
   if(!pos)return notice('门侧被挡 · 倒车或长按手刹拖移');
   sortie.trace(4,pos);s.driver=null;v.speed=v.throttle=v.steer=v.slip=0;v.lights=false;
   resetInput();p.pos.copy(pos);p.vel.set(0,0,0);p.eye.copy(pos);p.eye.y+=1.72;
   p.yaw=v.yaw;p.pitch=-.05;p.height=1.91;p.ground=true;p.move=p.sprint=p.aim=0;
   document.body.classList.remove('driving');Sound.weather('shunt',.3);notice('已离车 · 步行')
 }
 function closest(){
   if(!cars.length||s.driver||p.vault||p.slide||!p.ground||p.stance!=='stand'||p.hp<=0||pouch.open||G.med||s.raid?.holding)return;
   return cars.filter(v=>v.hp&&abs(p.pos.y-v.y)<.58&&range(p.pos,v)<v.d+1.42&&visibleDoor(v)).sort((a,b)=>range(p.pos,a)-range(p.pos,b))[0]
 }
 function visibleDoor(v){
   const delta=v.center.clone().sub(p.eye),d=delta.length();
   return materialHit(p.eye,delta.normalize(),d)?.wall.car===v
 }
 function enter(v){
   if(!v||s.driver||v!==closest())return false;
   resetInput();abilityKit.abort();p.supply=G.hold=null;p.interact=0;p.melee=p.inspect=p.aim=p.sprint=0;
   if(s.mission)s.mission.hold=0;
   s.driver=v;v.remainder=0;v.lights=s.climate.night>.53;v.cam=0;v.viewX=v.viewY=0;s.run.port.boards++;sortie.trace(3);
   seat(v);document.body.classList.add('driving');Sound.weather('shunt',.42);notice(document.body.classList.contains('touch')?'按住油门 · 停稳后离车':'W S 行驶　空格手刹　O 离车');return true
 }
 function seat(v){
   p.pos.copy(transform(v,-.29,0));p.vel.set(0,0,0);
   p.eye.copy(p.pos);p.eye.y+=v.kind?1.53:1.43;p.height=p.eye.y-p.pos.y+.17;
   p.yaw=v.yaw+v.viewX;p.pitch=v.viewY-.075
 }
 function look(x,y){const v=s.driver;v.viewX=clamp(v.viewX+x,-1.74,1.74);v.viewY=clamp(v.viewY-y,-.45,.45)}
 function action(k){
   const v=s.driver;
   if(k==='ride'){if(v)leave();else if(closest())input.board=true;return}
   if(!v)return;
   if(k==='lights'&&v.hp)v.lights=!v.lights;
   if(k==='cam'){v.cam=1-v.cam;v.viewX=v.viewY=0}
 }
 function check(v,x,z,a,impact){
   const at={x,z};
   if(abs(x)+abs(cos(a))*v.w+abs(sin(a))*v.d>edge||z-abs(sin(a))*v.w-abs(cos(a))*v.d<north||z+abs(sin(a))*v.w+abs(cos(a))*v.d>south)
     return {nx:abs(x)>edge-3?-Math.sign(x):0,nz:abs(x)>edge-3?0:z<0?1:-1};
   let high=-Infinity,low=Infinity,pitch=0;
   for(const sign of [-1,1])for(const side of [-1,1]){
     const q={x:x+side*cos(a)*v.w-sign*sin(a)*v.axle/2,z:z+side*sin(a)*v.w+sign*cos(a)*v.axle/2};
     const y=floorHeight(q,.09,v.y,true);high=max(high,y);low=min(low,y);pitch-=.5*sign*y/v.axle
   }
   if(high-low>.63||abs(high-v.y)>.28)return {nx:-v.sn,nz:v.c};
   for(const b of nearby(at)){
     if(b.off||b.car===v||b.weigh||b.h<=high+.002||b.lo>=high+v.height)continue;
     const hit=contact(v,x,z,a,b);if(!hit)continue;
     if(b.part&&impact>3.8&&v.cool<=0){
       portDamage.hit(b.part,impact*(v.kind?23:17),'ram');
       if(b.off){v.speed*=.76;continue}
     }
     return hit
   }
   if(s.mode==='classic'&&fronts[2].points.some(([px,,pz])=>contact(v,x,z,a,{x:px,z:pz,w:.7,d:.7})))return {nx:-v.sn,nz:v.c};
   const m=s.mission;
   for(const q of [...(m?.objects||[]),...(m?.nodes||[]).filter(n=>n.check),...sites,...(s.raid?.pads||[])]){
     if(!q.pos||abs(q.pos.y-high)>2.6||q.open)continue;
     if(contact(v,x,z,a,{x:q.pos.x,z:q.pos.z,w:.46,d:.46}))return {nx:-v.sn,nz:v.c}
   }
   for(const e of enemies.slice()){
     if(e.hidden||e.dummy||abs(e.pos.y-high)>2.35||range(at,e.pos)>3.7)continue;
     const r=e.ai?.radius||min(1.4,e.r),hit=contact(v,x,z,a,{x:e.pos.x,z:e.pos.z,w:r,d:r});
     if(!hit)continue;
     if(impact>2.8&&v.cool<=0&&!e.safe&&(!e.player||s.match))strike(e,impact*(v.kind?19:14),false,true,null,'ram');
     return hit
   }
   return {y:high,pitch}
 }
 function drive(v,dt){
   v.cool=max(0,v.cool-dt);v.bump=max(0,v.bump-dt*3);v.noise-=dt;
   const wet=climate.roof(v.center)?0:s.climate.wet;
   const t=Number(!!input.forward)-Number(!!input.back),turn=Number(!!input.right)-Number(!!input.left);
   const speed=abs(v.speed),braking=t*v.speed<0||input.hand;
   v.steer=damp(v.steer,turn*v.lock*(1-.38*speed/v.top)*(1-.41*v.tyre),turn?5:8,dt);
   v.throttle=damp(v.throttle,t,7,dt);
   const brake=v.brake*(1-wet*.35)*(input.hand?1.23:1);
   if(braking||!t)v.speed-=Math.sign(v.speed)*min(speed,dt*(braking?brake:1.18+speed*.067));
   else v.speed=clamp(v.speed+t*v.drive*dt,-v.reverse,v.top)*(1-.0017*v.tyre);
   v.slip=damp(v.slip,v.steer*speed*(.035+wet*.21+(input.hand?.25:0))*(v.kind?.66:1),4,dt);
   // Emergency tow is deliberately slow, requires a blocked exit and uses normal collision.
   if(!v.hp)v.speed=input.hand&&t&&!exitSpot(v,true)?t*.72:0;
   const angle=v.speed*Math.tan(v.steer+.046*v.tyre)/v.axle*dt;
   const steps=max(1,ceil(max(abs(angle)/.035,abs(v.speed*dt)/.084)));
   for(let j=0;j<steps;j++){
     const a=v.yaw+angle/steps,ds=v.speed*dt/steps;
     if(!ds)break;
     let dx=sin(a)*ds-cos(a)*v.slip*dt/steps,dz=-cos(a)*ds-sin(a)*v.slip*dt/steps;
     let hit=check(v,v.x+dx,v.z+dz,a,abs(v.speed));
     if(hit.y==null){
       const dot=dx*hit.nx+dz*hit.nz,normal=abs(dot)*steps/dt;
       if(normal>3.7&&v.cool<=0){
         hurtCar(v,normal*3);if(hit.b?.car)hurtCar(hit.b.car,normal*2);
         v.cool=.65;v.bump=1;Sound.weather('shunt',.65);groundNoise(v.center,26)
       }
       dx-=dot*hit.nx;dz-=dot*hit.nz;v.slip=0;
       if(hypot(dx,dz)<.32*abs(ds)||(hit=check(v,v.x+dx,v.z+dz,v.yaw,0)).y==null){v.speed=0;break}
       v.speed*=.97
     }else v.yaw=a;
     v.x+=dx;v.z+=dz;v.y=hit.y;v.grade=damp(v.grade||0,hit.pitch,13,dt/steps);
     const moved=hypot(dx,dz);v.spin-=Math.sign(ds)*moved/v.wheel;
     s.run.port.metres+=moved;publish(v)
   }
   if(v.hp&&v.noise<=0){
     v.noise=.47;
     groundNoise(transform(v,0,0,v.height+.05),(v.kind?23:15)+abs(v.speed)*1.55)
   }
   seat(v)
 }
 function tick(dt){
   near=closest();
   if(!input.board||!near||choice!==near){hold=0;choice=near}
   if(near&&input.board){
     input.use=input.fire=false;p.shot=false;hold+=dt;
     if(hold>=.42-1e-7){enter(near);hold=0}
   }
   s.board=hold/.42;
   // Keep tyre drag, scrape damping, contact cooldown and travel on the
   // original 100 Hz calibration even when the browser runs at 144 Hz.
   const seat=s.driver;
   if(!seat)return;
   seat.remainder+=dt;
   while(seat.remainder>=.01-1e-10&&s.driver===seat){
     seat.remainder-=.01;drive(seat,.01)
   }
 }
 function view(){
   const v=s.driver;if(!v)return;
   const wobble=pref.shake&&!pref.reduced?combatMotion()*(v.bump*.067+sin(v.spin*1.63)*min(.015,abs(v.speed)*.002)):0;
   camera.position.y+=wobble;
   camera.rotation.set(p.pitch+(v.grade||0),-p.yaw,-v.steer*.022+wobble*.13,'YXZ');
   if(v.cam){
     const pivot=transform(v,0,0,v.height+.09),dir=new V(-sin(p.yaw),.38,cos(p.yaw)).normalize();
     let len=6.1;
     for(let x of [-.23,.23])for(let y of [-.15,.15]){
       const at=pivot.clone().add(new V(x*cos(p.yaw),y,x*sin(p.yaw)));
       len=min(len,freeRay(at,dir,6.1,v)-.32)
     }
     if(len>v.d+.26){camera.position.copy(pivot).addScaledVector(dir,len);camera.rotation.x=-.264+v.viewY*.56}
   }
 }
 function draw(){
   if(!group)return;
   head.visible=false;
   let smokeCount=0;
   for(const a of smoke)a.visible=false;
   for(const v of cars){
     const g=v.model;
     g.visible=v===s.driver||range(camera.position,v)<62;
     g.position.set(v.x,v.y,v.z);g.rotation.set((v.grade||0)+(pref.shake&&!pref.reduced?.018*v.bump*combatMotion():0),-v.yaw,-.017*v.slip,'YXZ');
     if(!g.visible)continue;
     if(v.hp<v.max*.48&&smokeCount<16){
       for(let i=0;i<8;i++){
         const a=smoke[smokeCount++],t=(i/8+s.time*.46)%1;
         a.visible=true;a.position.copy(transform(v,.17*sin(i*1.8),-v.d+.42,1.02+t*1.86));
         a.position.x+=s.climate.gust*t*.77;a.scale.setScalar(.38+.87*sin(PI*t))
       }
     }
     // Opaque cockpit ahead of distant opaque blocks. Keep transparent
     // panels, decals and surroundings in their original render lists.
     v.chassis.renderOrder=v===s.driver?-3:0;
     v.screen.visible=v.glass>0;v.damage.visible=v.hp<v.max*.48;
     v.bulb.visible=v.lights;
     v.wheelArt.rotation.z=-v.steer*2.16;
     v.needles[0].rotation.z=2-abs(v.speed)*4/v.top;
     v.needles[1].rotation.z=2-abs(v.throttle)*1.11-abs(v.speed)*2/v.top;
     for(const {pivot,mesh,f} of v.wheels){pivot.rotation.y=f<0?-v.steer:0;mesh.rotation.x=v.spin;pivot.scale.y=1-.19*v.tyre}
     if(g.visible&&v.lights){
       head.visible=true;head.position.copy(transform(v,0,-v.d-.05,.94));
       head.target.position.copy(transform(v,0,-v.d-10,.12))
     }
   }
 }
 return {cars,specs,exitLimit,reset,clear,action,look,tick,draw,view,closest,enter,leave,exitSpot,hurtCar,ray,visible,contact,touches,overlapsCar,push,transform,publish,check}
})();
