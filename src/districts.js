// Shared geometry is baked in district batches. Collision and route data stay
// resident. Small dressing meshes are created once, on first approach.
async function buildDistricts({scene,box,pipe,beam,label,bake,glow,lit,turn,cast,crate,rand,interruptBatch}){
  const pearl=0xc2cecf,cyan=0x63f5ff,amber=0xffb638,navy=0x214455,red=0xcb402a;
  const chunks=[],lights=[];
  gridLights=glow.clone();
  const emit=(...a)=>lights.push(a);
  function batch(parent){
    // These two batches are authored in world coordinates. Moving doors,
    // indicators and radar parts use separate bake calls and transforms.
    bake(parent,undefined,true);
    for(const l of lights)box(...l);
    lights.length=0;bake(parent,gridLights,true)
  }
  let owner;
  function group(x,z,r=35){
    batch(owner?.shell||scene);
    const shell=new T.Group(),near=new T.Group();
    scene.add(shell,near);
    owner={x,z,r,shell,near,details:[]};chunks.push(owner)
  }
  function detail(fn){owner.details.push(fn)}
  function sign(...args){
    label(...args);owner.near.add(scene.children.at(-1))
  }
  function solid(x,y,z,w,h,d,c,opts={}){
    walls.push({x,z,w:w/2,d:d/2,lo:y,h:y+h,material:'concrete',...opts});
    if(c!==null)box(x,y+h/2,z,w,h,d,c)
  }
  function slab(l,r,t,b,y,c=null){
    if(r>l&&b>t)solid((l+r)/2,y-.34,(t+b)/2,r-l,.34,b-t,c,{floor:true})
  }
  function cut(l,r,t,b,y,holes,c){
    let left=l;
    for(const [x,z] of holes){
      if(z-5>=b||z+5<=t)continue;
      slab(left,x-2,t,b,y,c);slab(x-2,x+2,t,min(b,z-5),y,c);slab(x-2,x+2,max(t,z+5),b,y,c);
      left=x+2
    }
    slab(left,r,t,b,y,c)
  }
  // Only actual stair shafts break the wet surface. See surfaces.js.
  slab(-60,60,-160,-64,0);cut(-60,60,-64,-56,0,[[-50,-59]],null);
  cut(-60,60,-56,-46,0,[[-50,-59],[-40,-51],[0,-51]],null);
  slab(-60,60,-46,-38,0);
  cut(-60,60,-38,-28,0,[[-40,-33],[0,-33],[40,-33]],null);
  slab(-60,60,-28,26,0);
  group(0,-66,110);
  for(let i of [-1,1]){
    for(let j=0;j<2;j++){
      function rail(x,y,z,w,h,d,c){if(j)box(i*(60+z),y,x-67,d,h,w,c);else box(x,y,-67+i*(93+z),w,h,d,c)}
      const len=j?186:120;
      rail(0,.17,.35,len,.34,.68,slate);rail(0,1,.2,len,.12,.12,ice);rail(0,.6,.21,len,.06,.1,steel);
      for(let k=-len/2;k<len/2;k+=3){
        rail(k,.58,.19,.14,1,.14,steel);rail(k,.96,.17,.43,.17,.15,k%2?fire:yellow)
      }
      solid(j?60.3*i:0,0,j?-67:-67+i*93.3,j?.6:120,1.04,j?186:.6,null)
    }
  }
  // Stair treads have their own top planes. Side cheeks keep actors from
  // entering the middle of a flight through the underside.
  function flight(x,z,y,dir,shaft=false){
    stairs.push({x,z,y,dir});
    for(let i=0;i<16;i++){
      const zz=z+(i-7.5)*dir*.625,h=(i+1)/4;
      solid(x,y,zz,4,h,.625,steel,{step:true,material:'steel'});
      box(x,y+h+.01,zz-dir*.24,3.96,.02,.12,i%4?grey:yellow);
      for(let k of [-1,1])emit(x+k*1.76,y+h+.021,zz-dir*.24,.28,.025,.09,cyan)
    }
    for(let k of [-1,1]){
      const xx=x+k*2.09;
      solid(xx,y,z,.18,4.12,10,navy);
      solid(xx,y+4.12,z,.18,.83,10,null);
      box(xx,y+4.95,z,.21,.1,10,amber);
      for(let j=-4;j<=4;j+=2)box(xx,y+4.55,z+j,.1,.89,.1,steel);
      beam([xx-k*.16,y+1,z-5*dir],[xx-k*.16,y+5,z+5*dir],.08,pearl);
      for(let j=-4;j<=4;j+=2)emit(xx-k*.1,y+2.53+j*.4,z+j*dir,.055,.14,1.27,cyan)
    }
    if(shaft){
      for(let k of [-1,1])box(x+k*1.96,y+3.83,z,.08,.35,10,slate)
    }
  }
  function gate(x,y,z,side=false,door=true,w=4){
    // Bake in leaf-local space so only the actual opening changes.
    // Save the static batch while building moving parts in a local buffer.
    const resume=interruptBatch();
    const h=door?2.8:1.38;
    const leaf=(u,v,t,a,b,d,c)=>side?box(x+t,v,z+u,d,b,a,c):box(x+u,v,z+t,a,b,d,c);
    leaf(0,h/2,0,w,h,.22,door?navy:steel);
    for(let j of [-1,1]){
      for(let n=0;n<4;n++){
        leaf(0,(n+.5)*h/4,j*.117,w-.16,h/4-.056,.04,n%2?grey:steel);
        leaf(0,(n+.87)*h/4,j*.14,w-.24,.034,.023,slate)
      }
      for(let k of [-1,1]){
        leaf(k*(w*.5-.22),h*.5,.15*j,.18,h,.08,door?fire:yellow);
        leaf(k*.56,h*.5,.156*j,.99,.36,.08,slate);
        for(let i=0;i<5;i++)leaf(k*(.19+i*.18),h*.5,j*.201,.08,.23,.03,amber)
      }
      leaf(0,h-.087,.16*j,w-.12,.1,.068,door?fire:yellow)
    }
    const mesh=bake(owner.shell);mesh.layers.enable(1);
    const b={x,z,y,w:side?.22:w/2,d:side?w/2:.22,mesh,door,material:'steel',dynamic:true};
    // Status strips on both faces share a single material per mechanism.
    for(let j of [-1,1])leaf(0,door?3.02:.035,j*(door?.337:.25),w-.4,door?.073:.05,.032,pearl);
    const signal=b.signal=bake(owner.shell,new T.MeshBasicMaterial());
    signal.position.y=y;resume();
    lifts.push(b);walls.push(b);
    for(let k of [-1,1]){
      const u=k*(w/2+.12);
      solid(side?x:x+u,y,side?z+u:z,side?.63:.24,door?3.1:1.45,side?.24:.63,slate);
      emit(side?x:x+u,y+1.23,side?z+u:z,side?.67:.15,.25,side?.15:.67,cyan)
    }
    if(door)box(x,y+3,z,side?.64:w+.72,.4,side?w+.72:.64,fire);
    else box(x,y+.02,z,side?.48:w,.04,side?w:.48,dusk)
  }
  function block(x,z,y=0,w=3,c=grey){
    solid(x,y,z,w,1.16,1.14,null);
    cast(x,y+.57,z,w,1.14,1.12,c);
    for(let k of [-1,1]){
      box(x,y+.99,z+k*.565,w*.9,.11,.027,slate);
      for(let j=-2;j<=2;j++)box(x+j*.34,y+.61,z+k*.569,.16,.41,.03,yellow,turn(-.4))
    }
  }
  function ammo(x,y,z){
    caches.push({pos:new V(x,y+.27,z),timer:0});
    solid(x,y,z,1.28,.57,.72,null);caches.at(-1).shell=walls.at(-1);
    cast(x,y+.26,z,1.27,.49,.71,0xbf7012,.05);
    box(x,y+.51,z,1.28,.12,.72,yellow);
    for(let k of [-1,1]){
      box(x+k*.41,y+.32,z,.104,.54,.74,slate);
      for(let j=-1;j<=1;j++)emit(x+.156*j,y+.31,z+k*.37,.075,.19,.018,amber)
    }
  }
  function gantry(i,x,z,y=0){
    const a=sectors[i];
    for(const k of [-1,1]){
      solid(x+k*3.3,y,z,.46,4.7,.65,slate);
      box(x+k*3.3,y+.86,z,.53,1.71,.72,fire);
      emit(x+k*3.3,y+2.6,z,.11,1.13,.68,cyan)
    }
    solid(x,y+3.21,z,7.3,1.34,.64,navy);
    for(let j of [-1,1])sign(x,y+3.87,z+j*.333,6.93,1.08,a.id+'  /  '+a.sign,'#102e40','#e0fbff',j<0?PI:0)
  }
  function strip(x,y,z,l=4,c=cyan){
    box(x,y,z,l,.16,.55,dusk);
    emit(x,y-.086,z,l-.16,.055,.42,c)
  }
  // B1 gallery, garage bays and a dog-leg service bypass behind the divider.
  group(0,-42,60);
  slab(-53,53,-46,-38,-4,steel);slab(-53,-46,-54,-46,-4,steel);
  solid(0,-4.36,-42,120,.36,30,null);
  for(let [z,segments] of [[-46, [[-46,-42],[-38,-2],[2,53]]],[-38,[[-53,-42],[-38,-2],[2,38],[42,53]]]]){
    for(const [l,r] of segments){
      solid((l+r)/2,-4,z+(z===-46?-.2:.2),r-l,4,.4,grey);
      box((l+r)/2,-2.75,z,r-l,.41,.08,navy)
    }
  }
  // Seal outside faces of the service corridor and stair wells.
  solid(-53,-4,-46,.4,4,16,steel);solid(53,-4,-42,.4,4,8,steel);
  solid(-52.5,-4,-54,1,4,.4,steel);solid(-47,-4,-54,2,4,.4,steel);flight(-50,-59,-4,-1,true);solid(-46,-4,-50,.4,4,8,steel);
  gate(-50,-4,-48);strip(-50,-.56,-52,3,amber);
  for(const x of [-40,0,40]){
    flight(x,-33,-4,1,true);gantry(x===-40?9:x?11:10,x,-27);
    if(x!==40)flight(x,-51,-4,-1,true)
  }
  box(0,-.35,-42,106,.1,8,steel);
  box(-49.5,-.35,-50,7,.1,8,steel);
  for(let x=-48;x<=48;x+=6){
    strip(x,-.58,-42,3,x<0?0xffdfaa:cyan);
    for(let k of [-1,1]){
      const z=-42+k*3.21;
      if(abs(x)%40>2&&abs(x)%40<38){
        solid(x,-4,z,.58,3.67,.66,steel);
        box(x,-2.99,z,.62,.48,.69,fire);
        emit(x,-2,z,.64,.15,.71,cyan)
      }
      box(x,-3.984,-42+k*1.82,4,.021,.084,pearl)
    }
  }
  for(let j of [-1,1]){
    box(0,-.78,-42+j*2.4,104,.21,.26,fire);
    box(0,-.93,-42+j*2.78,104,.15,.17,navy)
  }
  for(let x of [-34,-28,-22]){
    solid(x,-4,-40,1.85,1.06,3.52,navy);
    box(x,-2.7,-40,1.7,.59,1.85,slate);
    for(let j of [-1,1])emit(x+j*.58,-3.37,-41.78,.35,.14,.06,amber)
  }
  // B1 maintenance line. Keep the stair runs and locker approaches clear.
  for(const x of [-34,-28,-22]){
    box(x,-2.95,-38.14,3.1,.12,.29,amber);
    box(x,-1.13,-38.16,3.26,.15,.36,navy);
    emit(x,-1.22,-38.26,2.92,.052,.16,0xffdda1);
    for(const side of [-1,1])box(x+side*1.49,-2.01,-38.11,.087,1.8,.21,grey);
    for(let i=0;i<14;i++)box(x-1.36+i*.209,-3.988,-38.54,.14,.019,.31,slate)
  }
  gate(-14,-4,-42,true,true,4);gate(18,-4,-42,true,false);
  for(let x of [-44,-8,32])sign(x,-2,-45.93,3.75,1.1,x===-44?'B1  /  P':'B1  /  11','#133144','#fff');
  ammo(-44,-4,-42);ammo(7,-4,-42);
  function facade(x,z,y,side,dir,width,h,opening,windows,color){
    // Local U follows the facade. Window sill and lintel leave a real firing slot.
    const wall=(u,v,w,t,c,th=.42)=>{
      if(w>0&&t>0)solid(side?x:x+u,y+v,side?z+u:z,side?th:w,t,side?w:th,c)
    };
    const trim=(u,v,w,t,c,d=.49)=>box(side?x:x+u,y+v,side?z+u:z,side?d:w,t,side?w:d,c);
    const center=opening?2:1.75;
    wall(0,opening?2.8:0,center*2,opening?h-2.8:h,grey);
    for(const j of [-1,1]){
      const len=width/2-center,m=j*(center+len/2);
      if(windows){
        wall(m,0,len,1.02,pearl);
        wall(m,2.47,len,h-2.47,grey);
        for(let k of [-1,1])wall(m+k*(len*.5-.76),1.02,1.52,1.45,steel);
        trim(m,1.02,len,.088,navy,.58);trim(m,2.47,len,.092,slate,.58)
      }else wall(m,0,len,h,steel);
      trim(m,.56,len,.34,color);
      trim(m,h-.29,len,.45,navy,.63);
      for(const k of [center+.36,width/2-.33])trim(k*j,h/2,.43,h,slate,.66)
    }
    if(opening)trim(0,2.96,4.1,.25,color,.55)
  }
  function office(i,accent){
    const {x,z,sign:code,id}=sectors[i],med=i===3,home=i===0;
    group(x,z);
    rooms.push({x,z,w:12,d:10,h:8});
    box(x,.008,z,23.93,.016,19.96,med?0x899997:home?0x887668:0x526273);
    for(let level=0;level<2;level++){
      const y=level*4;
      for(const k of [-1,1]){
        facade(x,z+k*10,y,false,k,24,4,!level,true,accent);
        facade(x+k*12,z,y,true,k,20,4,!level,true,accent)
      }
      const sx=x+(level?-9:9);
      cut(x-12,x+12,z-10,z+10,y+4,[[sx,z]],steel);
      flight(sx,z,y,level?1:-1);
      const wing=x+(level?7:-7);
      // Two rooms, an open transverse corridor and a protected stair landing.
      for(let k of [-1,1]){
        if(level&&k<0)continue; // keep first flight headroom clear
        const zz=z+k*5;
        for(let j of [-1,1])solid(wing,y,zz+j*1.98,7.4,3.66,.23,pearl);
        solid(wing+(level?-3.6:3.6),y,zz,.21,3.66,1.19,navy);
        strip(wing,y+3.51,zz,3.4,med?cyan:0xffebab);
        solid(wing+(level?2:-2),y,zz,1.8,.87,2.77,steel);
        detail(()=>{
          const u=wing+(level?2:-2);
          if(med){
            box(u,y+1.57,zz+k*1.72,1.87,1.27,.13,navy);
            for(let j of [-1,1])emit(u+j*.69,y+1.69,zz+k*1.64,.18,.18,.06,cyan);
            for(let j=0;j<16;j++)emit(u-.46+j*.06,y+1.63+.16*sin(j*1.23)*(j%9===4?2:.49),zz+k*1.64,.05,.06,.06,0x76ffb1);
            box(u,y+.94,zz,1.78,.16,2.7,pearl);
            box(u,y+1.11,zz+k*.9,1.27,.21,.58,ice);
            box(u,y+1.05,zz-k*.46,1.8,.1,1.59,0x307777);
            box(u+.98,y+1.1,zz,.05,2.2,.05,grey);
            box(u+.98,y+1.91,zz,.21,.4,.14,pearl)
          }else if(home){
            for(let j of [-1,1])box(u+j*.77,y+1.06,zz,.23,.48,2.7,red);
            box(u,y+1.12,zz+k*1.31,1.78,.57,.21,red)
          }else{
            for(let j of [-1,1]){
              box(u+.48,y+1.37,zz+j*.65,.15,.94,1.16,dusk);
              emit(u+.39,y+1.42,zz+j*.65,.04,.67,.94,navy);
              for(let n=0;n<6;n++)emit(u+.36,y+1.25+n*.056,zz+j*.65,.03,.02,.22+rand()*.6,n===2?amber:cyan)
            }
          }
        })
      }
      for(let k of [-1,1]){
        strip(x,y+3.51,z+k*5);
        box(x+k*1.63,y+.026,z,.078,.026,19,accent);
        box(x+k*5,y+3.37,z,9,.24,.33,navy)
      }
      sign(x,y+3.34,z+10.34,5.46,.85,level?code:id+'  /  L1','#132e41','#fff');
      sign(x,y+3.33,z-9.66,3.8,.84,level?'02   /   ROOF':'01   /   EXIT','#16475a','#cfffff')
    }
    gate(x-12,0,z,true);gate(x,0,z+5,false,false);
    for(let j of [-1,1]){
      if(i===4&&j===-1){
        solid(x-11.81,8,z+1.8,.39,.86,16.4,steel)
      }else if(i===3&&j===1){
        for(let k of [-1,1])solid(x+j*11.81,8,z+k*6,.39,.86,8,steel)
      }else solid(x+j*11.81,8,z,.39,.86,20,steel);
      solid(x,8,z+j*9.8,24,.86,.39,steel);
      box(x,8.87,z+j*9.8,24,.07,.42,accent);
      emit(x+j*11.77,7.41,z+10.34,.21,.44,.1,amber)
    }
    block(x+4,z-2,8);
    for(let j of [-1,1]){
      const u=x+7*j;
      solid(u,8,z+6.9,3.2,1.37,2.46,grey);
      for(let k=0;k<7;k++)box(u,8.23+.15*k,z+5.64,2.83,.095,.09,dusk);
      pipe(u,9.41,z+6.9,.95,.14,steel);
      for(let k=0;k<8;k++)box(u,9.5,z+6.9,1.6,.05,.07,dusk,turn(k*PI/8,new V(0,1,0)))
    }
    if(med){
      box(x,9.95,z+9.57,4,.23,.32,grey);
      for(const [w,h] of [[1,3.6],[3.6,1]])emit(x,10.1,z+9.69,w,h,.38,0xff3949)
    }else if(!home){
      for(let k of [-1,1]){
        const u=x+k*7;
        solid(u,8,z-7,1.44,7,1.44,null);
        pipe(u,11.45,z-7,.73,7,steel,.14);
        for(let j=0;j<5;j++)box(u,11+j*.83,z-7,2.83-j*.32,.13,.28,ice);
        emit(u,15,z-7,.21,.39,.21,red)
      }
    }else for(let j of [-1,1]){
      box(x+j*6,4,z+10.64,7.65,.35,1.42,grey);
      for(let n=0;n<8;n++)box(x+j*6+n-3.5,4.6,z+11.29,.06,1.12,.09,slate);
      box(x+j*6,5.16,z+11.29,7.65,.07,.09,slate)
    }
    detail(()=>{
      // Recessed conduits, footlights, wall wear and room numbers.
      for(let l of [0,4])for(let k of [-1,1]){
        for(let j=0;j<10;j++){
          const zz=z-9+j*2;
          box(x+k*1.46,l+.027,zz,.22,.014,.56,pearl);
          box(x+k*2.2,l+3.48,zz,.14,.18,1.96,k===1?accent:steel);
          box(x+k*2.2,l+3.41,zz,.17,.08,.24,slate)
        }
        for(let j=0;j<26;j++){
          const zz=z+rand()*18-9;
          box(x+k*(1.9+rand()*.45),l+.029,zz,.02+rand()*.04,.008,.23+rand()*.49,steel)
        }
      }
      for(let j of [-1,1])for(let l of [0,4]){
        for(let k=0;k<7;k++){
          const xx=x+j*(2.75+k*1.28);
          box(xx,l+3.25,z+10.29,.85,.43,.09,steel);
          emit(xx,l+3.27,z+10.35,.58,.06,.05,cyan)
        }
        for(let k of [-1,1]){
          box(x+j*2.42,l+1.84,z+k*5,.14,3.65,1.26,navy);
          emit(x+j*2.33,l+1.71,z+k*5,.06,.11,.8,accent)
        }
      }
    })
  }
  await yieldBuild();
  office(0,0xc06b35);office(3,0x19a79c);office(4,fire);
  ammo(-44,0,-109);ammo(4,4,-109);
  await yieldBuild();
  // Foundry: two loading bays, an operable west shutter and staggered press line.
  group(40,-70);
  rooms.push({x:40,z:-70,w:12,d:11,h:9});
  slab(28,52,-81,-59,9,steel);
  box(40,.005,-70,23.96,.01,21.9,0x58626a);
  const aisle=[];
  for(const k of [-1,1]){
    aisle.push([40,.014,-70+k*1.9,23,.14,yellow],[40+k*1.88,.016,-70,.12,21,pearl]);
    for(let j=0;j<26;j++)aisle.push([29+j*.87,.018,-70+k*2.15,.32,.17,pearl])
  }
  owner.shell.add(roadPaint('foundry-lines',aisle));
  for(let k of [-1,1]){
    solid(40+k*9.3,4.52,-70,2.8,.42,21.7,steel);
    facade(40,-70+k*11,0,false,k,24,9,true,true,fire);
    facade(40+k*12,-70,0,true,k,22,9,true,true,fire);
    box(40,6.6,-70+k*9,24,.44,.56,yellow);
    for(let j=-2;j<=2;j++){
      const zz=-70+j*4.6;
      if(j){solid(40+k*9,0,zz,.61,8.75,.6,slate);
      box(40+k*9,1,zz,.69,2,.69,fire)}
      box(40+k*9,8.2,zz,4,.58,.76,grey);
      if(k>0){
        box(40,7.23,zz,22,.22,.34,slate);
        for(let n=-5;n<5;n++)beam([40+n*2,7.32,zz],[42+n*2,8.61,zz],.18,grey);
        strip(40,7,zz,6,0xffe9bb)
      }
    }
    for(let j of [-1,1]){
      const x=40+k*5,z=-70+j*5;
      solid(x,0,z,3.38,1.47,3.32,navy);
      box(x,1.3,z,3.5,.28,3.39,fire);
      solid(x,1.47,z,2.28,3.33,2.28,null);
      pipe(x,3,z,1.15,3.5,grey);
      for(let n=0;n<6;n++)pipe(x,1.64+n*.56,z,1.24,.14,n===4?yellow:steel)
    }
  }
  // Recessed flanges and a pressure line along each existing pump.
  sceneryObjects(()=>{
    for(const k of [-1,1])for(const j of [-1,1]){
      const x=40+k*5,z=-70+j*5;
      pipe(x,4.65,z,1.04,.29,navy,1,12);
      pipe(x,4.871,z,.43,.24,fire,1,10);
      for(let n=0;n<8;n++){
        const a=n*PI/4;
        pipe(x+.87*sin(a),4.817,z+.87*cos(a),.084,.125,amber,1,6)
      }
      for(const s of [-1,1]){
        const a=x+1.21*s;
        pipe(a,2.88,z,.104,2.84,s===j?red:cyan,1,8);
        box(a,4.34,z,.46,.16,.18,steel);
        for(const y of [1.63,3.88])pipe(a,y,z,.18,.17,navy,1,8)
      }
      // Handwheel faces the central aisle, within the pedestal footprint.
      for(let n=0;n<10;n++){
        const a=n*tau/10;
        box(x-1.46*k,2.52+.43*cos(a),z+.43*sin(a),.105,.09,.299,red,turn(a,new V(1,0,0)))
      }
      box(x-1.46*k,2.52,z,.083,.81,.08,red);
      box(x-1.46*k,2.52,z,.083,.08,.81,red);
      box(x-1.31*k,2.52,z,.45,.19,.19,amber)
    }
  });
  // Steam and return mains at truss height, mounted on the press line.
  for(const k of [-1,1]){
    for(let j=0;j<3;j++){
      const x=40+k*(7.11+j*.36);
      beam([x,6.65,-80.8],[x,6.65,-59.2],.21,j===1?fire:grey);
      for(let i=0;i<7;i++)box(x,6.65,-79+i*3,.27,.27,.13,slate)
    }
    for(const z of [-79.2,-74.6,-65.4,-60.8]){
      box(40+9*k,6.5,z,4.42,.12,.22,slate);
      for(const j of [0,1,2])box(40+9*k,.52+j*.38,z,.72,.13,.72,yellow)
    }
  }
  sign(40,5,-58.72,10,1.85,'09  /  FOUNDRY','#9e3719','#fff');
  sign(27.72,4.55,-70,7,1.25,'09  FOUNDRY','#902a11','#fff',-PI/2);
  sign(51.72,4.55,-70,7,1.25,'LINE    /   04','#1c394d','#fff',-PI/2);
  gate(28,0,-70,true);gate(33,0,-70,true,false);gate(40,0,-81);
  ammo(47,0,-64);
  detail(()=>{
    for(let k of [-1,1]){
      for(let j=0;j<8;j++)box(40,4+j*.31,-70+k*10.73,20,.16,.19,navy);
      for(let j=0;j<5;j++)emit(40+k*11.63,6.87,-78+j*4,.1,.8,3,0xffe0a6)
    }
    for(const k of [-1,1]){
      for(let i=0;i<7;i++)box(40+k*(3.65+i*.995),4.52,-80.535,.59,.35,.083,amber,turn(.49));
      for(let j=0;j<3;j++)box(40+k*6.8,5.24+.31*j,-80.47,6.72,.156,.141,j?grey:fire)
    }
    // Maintenance catwalks and crane cable guards.
    for(let j of [-1,1]){
      const x=40+j*9.3;

      for(let k=0;k<=12;k++){
        box(x-j*1.32,5.44,-80.8+1.8*k,.074,1.16,.074,yellow);
        box(x,4.43,-80.8+1.8*k,2.71,.54,.18,slate)
      }
      for(let y of [5.43,6.03])box(x-j*1.32,y,-70,.093,.093,21.7,yellow)
    }
    box(43,6.96,-70,1.88,.94,19,fire);
    for(let j of [-1,1])box(43+j*.47,5.42,-68,.064,2.89,.07,dusk);
    box(43,4,-68,1.31,.54,.73,yellow)
  });
  await yieldBuild();
  // A roof beacon, an evacuation sign and lit depth markers distinguish
  // the service exit from the open through passage.
  group(-50,-51);
  sign(-50,-.98,-47.64,3.78,.76,'S-03   /   AUX','#14252b','#f6b452');
  for(let j=0;j<5;j++){
    box(-51.82,-3.97,-49-j,.19,.021,.57,yellow);
    emit(-52.76,-3.33,-49-j,.08,.13,.54,amber)
  }
  group(0,-138);
  gantry(1,0,-124);
  solid(0,0,-140,7,3.5,7,navy);
  solid(0,3.5,-140,3,7,3,null);
  pipe(0,6.8,-140,1.6,6.8,steel,.56);
  // A swept parabolic dish with concentric ribs and suspended feed.
  batch(owner.shell);
  const dish=new T.Group();dish.position.set(0,10,-140);owner.shell.add(dish);
  function rib(i,j){
    const a=i*PI/12,r=j*1.24;return [cos(a)*r,sin(a)*r,r*r*.097]
  }
  for(let i=0;i<24;i++){
    for(let j=1;j<=5;j++){
      beam(rib(i,j),rib(i+1,j),.15,j===5?fire:pearl,.61);
      beam(rib(i,j-1),rib(i,j),.12,grey)
    }
    if(i%6===0)beam(rib(i,5),[0,0,6.1],.1,pearl)
  }
  box(0,0,6,.81,.81,1.3,fire);bake(dish);
  for(let k of [-1,1])block(k*7,-132);
  group(40,-138);
  solid(40,0,-142,26,4,18,steel,{floor:true});
  for(let k of [-1,1]){
    flight(40+k*8,-128,0,-1);
    block(40+k*7,-141,4,6);
    for(let j=0;j<7;j++){
      const x=40+k*(14.5+rand()*3),z=-142-j*2.45;
      const h=4+rand()*8;
      solid(x,0,z,3.1,h,3,null);
      pipe(x,h/2,z,2.32,h,steel,.43,6)
    }
  }
  gantry(2,40,-148,4);ammo(40,4,-136);
  group(40,-104);
  gantry(5,40,-93);
  for(let j of [-1,1]){
    const x=40+j*8;
    solid(x,0,-105,7,4.7,12,navy);
    for(let k=-2;k<=2;k++){
      box(x,4.73,-105+k*2.4,7.4,.37,.45,grey);
      emit(x,3.5,-105+k*2.4,7.12,.35,1.95,amber)
    }
    // Shallow shelving in the opaque distribution shed fronts.
    for(const z of [-109,-106,-103,-100]){
      box(x-j*3.54,1.56,z,.12,3.12,.11,fire);
      for(let shelf=0;shelf<3;shelf++){
        box(x-j*3.56,.19+shelf,z,.21,.09,2.95,grey);
        for(let slot=-1;slot<=1;slot++)box(x-j*3.52,.56+shelf,z+slot*.9,.14,.63,.78,slot===shelf?0x967451:steel)
      }
    }
    box(x,1.67,-98.86,5.81,3.39,.3,steel);
    sign(x,3.96,-98.77,4,.95,j<0?'06  /  A':'06  /  B','#2c362e','#ffe189');
    crate(40+j*4,-115,3.7,2,1.6,fire)
  }
  gate(40,0,-100,false,false);ammo(40,0,-110);
  group(-40,-70);
  gantry(6,-40,-60);
  for(let k of [-1,1])for(let j=0;j<3;j++){
    const x=-40+k*9,z=-82+j*6;
    solid(x,0,z,5.5,5.8,5.7,navy);
    const c=[fire,0x167c86,0xb06836][j];
    box(x-k*3.35,3.3,z,1.84,.22,5.91,c);
    solid(x-k*3.65,0,z,1.28,1.04,4.55,grey);
    sign(x-k*2.79,4.48,z,5.34,1.53,['NOODLE','SEA  MART','COFFEE'][j],'#142533',j===1?'#4fffff':'#ff9651',-k*PI/2);
    detail(()=>{
      for(let n=0;n<12;n++){
        box(x-k*3.36,3.43,z-2.72+n*.49,1.83,.038,.24,pearl);
        box(x-k*2.78,2,z-2.72+n*.49,.08,1.85,.41,slate)
      }
      emit(x-k*3.9,3.17,z,.16,.09,5.8,amber)
    })
  }
  block(-42,-74);block(-38,-66);ammo(-44,0,-70);
  group(0,-70);
  gantry(7,0,-84);
  for(let j of [-1,1]){
    solid(j*4,0,-71,1.48,9,1.48,navy);
    emit(j*4,5,-70.24,.45,7,.07,cyan);
    beam([j*4,8,-71],[0,12,-71],1.44,fire);
    for(let k of [-1,1])block(j>0&&k<0?13:j*9,-70+k*6,0,5);
    crate(j*16,-72,2.5,4,1.5,j>0?fire:steel)
  }
  gate(0,0,-66,false,false,5);gate(19,0,-70,true,false);
  ammo(-9,0,-70);
  group(40,-42);
  for(let k of [-1,1]){
    const x=40+k*9;
    solid(x,0,-46,5.3,13,5.3,null);
    pipe(x,6.5,-46,3,13,grey,.81);
    for(let j=0;j<7;j++)pipe(x,j*1.91+.9,-46,3.14-j*.08,.38,j===5?fire:navy);
    pipe(x,15,-46,1.5,5,slate);
    pipe(x,16.56,-46,1.53,.62,fire);
    emit(x,17.6,-46,.23,.32,.23,red);
    for(let j=0;j<3;j++)box(x,2+j*.86,-42,1.5,.43,7.5,j?steel:fire);
    solid(x,0,-41,1.55,4,6,null)
  }
  sign(40,5.44,-44.87,7.2,1.32,'12  /  POWER','#193647','#fff');
  solid(40,4.69,-45,14,1.6,.22,steel);block(44,-36);
  await yieldBuild();
  group(-40,0);
  gantry(12,-40,13);
  for(let k of [-1,1]){
    for(let j=-1;j<=1;j++){
      const x=-40+k*(7+j*2),z=j*10,h=3+(k===j?3:0);
      solid(x,0,z,5,h,7,j?fire:navy);
      for(const s of [-1,1]){
        box(x, .21,z+3.53*s,4.82,.19,.079,0x773d28);
        box(x, h-.08,z+3.51*s,5.04,.16,.18,slate);
        for(let i=0;i<5;i++){
          const a=x-2.22+1.084*i;
          box(a,h-.24,z+3.594*s,.46,.167,.048,i%2?amber:pearl)
        }
      }
      detail(()=>{
        for(let n=0;n<16;n++)box(x,h/2,z-3.34+n*.44,5.16,h-.3,.08,steel);
        for(let v of [-1,1])for(let u of [-2,-1,1,2])box(x+u,h/2,z+v*3.56,.1,h-.2,.13,grey)
      })
    }
    crate(-40+k*2,k*5,3,2,1.33,grey)
  }
  ammo(-40,0,-8);
  // Task lights on the ribs point down into the inspection lane.
  for(const z of [-10,0,10]){
    const x=-40+(7+z*.2)+2.5;
    box(x,2.77,z,1.13,.13,.37,slate);
    emit(x+.52,2.68,z,.31,.075,.33,0xffdea2)
  }
  group(42,0);
  gantry(14,42,14);
  for(let i=0;i<36;i++){
    const a=tau*i/36;
    box(43+9*sin(a),.022,9*cos(a),1.47,.035,.31,ice,turn(a,new V(0,1,0)));
    emit(43+10*sin(a),.07,10*cos(a),.24,.08,.24,amber)
  }
  // The painted H is integrated on the deck, including the crossbar.
  for(let k of [-1,1])block(43+k*9,6);
  // Lighting standards along the truck lanes. The joint sits outside the
  // carriageway. Close details disappear together with the lamp assembly.
  for(let z of [-129,-103,-72,-37]){
    group(0,z,34);
    for(let j of [-1,1])for(let k of [-1,1]){
      const x=j*24.6,zz=z+k*8;
      solid(x,0,zz,.56,6.8,.56,null);
      pipe(x,3.41,zz,.19,6.82,steel,.65,8);
      pipe(x,.73,zz,.36,1.46,navy,.74,8);
      box(x,1.32,zz,.54,.17,.54,yellow);
      beam([x,6.59,zz],[x-j*2.26,7.4,zz],.16,grey);
      strip(x-j*2.76,7.38,zz,1.28,0xffe4b7)
    }
  }
  // Cross streets with offset cover; leave both vehicle lanes through each block.
  for(let z of [-20,-43,-87,-119,-153]){
    group(0,z,62);
    for(let j of [-1,1])for(let x of [15,25,55]){
      const zz=z+(x===25?2:-2)*j;
      block(j*x,zz,0,3.3,x===25?navy:grey)
    }
  }
  buildStreets({scene,box,beam,pipe,turn,cast,sign,solid,slab,flight,group,detail,emit,block,bake,glow,interruptBatch});
  batch(owner.shell);

  return eye=>{
    dish.rotation.y=sin(s.time*.39)*1.3;
    for(const b of lifts){
      b.signal.visible=range(b,eye)<39;
      b.mesh.visible=!b.off&&(b.y>=0||eye.y<.3||range(b,eye)<18)
    }
    for(const c of chunks){
      const dist=hypot(eye.x-c.x,eye.z-c.z);
      c.shell.visible=dist<c.r+90;
      // Preserve the original detail radius; use a wider exit threshold
      // to avoid oscillating detail draws on a stationary boundary.
      const extra=pref.quality==='ultra'?20:pref.quality==='high'?10:0;
      c.near.visible=dist<c.r+7+extra+(c.near.visible&&!c.details.length?3:0);
      if(c.near.visible&&c.details.length){
        for(const f of c.details)f();
        batch(c.near);c.details.length=0
      }
    }
  }
}

function portPaint(){
  return canvasMap(1536,2380,a=>{
    a.scale(12.8,2380/186);a.translate(60,160);
    a.fillStyle='#56616a';a.fillRect(-60,-160,120,186);
    a.fillStyle='#384654';
    for(let x of [-20,20])a.fillRect(x-4,-160,8,186);
    for(let z of [-120,-87,-56,-23])a.fillRect(-60,z-3,120,6);
    for(let x=-60;x<60;x+=4)for(let z=-160;z<26;z+=4){
      a.strokeStyle='#1a222a80';a.lineWidth=.049;a.strokeRect(x,z,4,4);
      a.fillStyle='#111a2255';a.fillRect(x+.11,z+.1,.14,.14)
    }
    for(let x of [-20,20])for(let z=-160;z<26;z+=4){
      a.fillStyle='#ffba47';a.fillRect(x,z,.11,2);
      for(let j of [-1,1]){a.fillStyle='#c7d3d4';a.fillRect(x+3.73*j,z,.11,4)}
    }
    for(let z of [-120,-87,-56,-23])for(let x=-60;x<60;x+=4){
      a.fillStyle='#d3d7d2';a.fillRect(x,z,2,.15)
    }
    // Tyre tracks, oil in the service apron and grating at the loading doors.
    for(const [x,z] of [[-40,0],[40,-105],[40,10],[-24,4]]){
      for(const s of [-1,1]){
        a.fillStyle='#13191853';a.fillRect(x+s*.867-.14,z-12,.28,23);
        for(let i=0;i<61;i++)a.fillRect(x+s*.86-.19,z-11+i*.348,.38,.086)
      }
      const stain=a.createRadialGradient(x,z,0,x,z,2.4);
      stain.addColorStop(0,'#101514a6');stain.addColorStop(1,'#19223000');
      a.fillStyle=stain;a.fillRect(x-2.4,z-2.4,4.8,4.8)
    }
    for(const x of [-40,40]){
      const z=x>0?-97:16;
      a.fillStyle='#202931';a.fillRect(x-4,z,8,.69);
      a.fillStyle='#90938d';for(let i=0;i<40;i++)a.fillRect(x-4+i*.2,z,.074,.69)
    }
    for(const b of walls){
      if(b.h<=0||b.dynamic||b.floor)continue;
      const x=b.x-b.w,z=b.z-b.d,X=b.x+b.w,Z=b.z+b.d,l=b.h*1.318,t=b.h*1.841;
      a.fillStyle='#122a3b70';a.beginPath();a.moveTo(x,z);a.lineTo(X,z);a.lineTo(X+l,z+t);
      a.lineTo(X+l,Z+t);a.lineTo(x+l,Z+t);a.lineTo(x,Z);a.fill();
      a.fillStyle='#1a2a37';a.fillRect(x-.1,z-.1,b.w*2+.2,b.d*2+.2)
    }
  })
}
