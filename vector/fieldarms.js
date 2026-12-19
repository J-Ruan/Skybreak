// Reduced, independently articulated silhouettes for the combat skeleton.
// Stock space is in metres, forward is +Z. No weapon logic lives here.
const fieldArms=(()=>{
  const cache=new Map(),feeds=new Map();
  const roles={rifle:3,medic:0,heavy:4,sniper:10,shield:8,commander:6,engineer:5,scout:1};
  // Muzzle, trigger, support, feed axis, finish, stock shape.
  const mounts=[
    [.62,.26,.454,.277,0x33383b,'loop'],[.83,.34,.493,.149,0x5c674b,'bull'],
    [.964,.239,.496,.379,0x984923,'wood'],[.946,.254,.497,.381,0xae8852,'fold'],
    [1.13,.256,.511,.393,0x444a40,'tube'],[.875,.232,.478,.36,0x464950,'fold'],
    [.935,.228,.471,.346,0x526049,'slide'],[.923,.25,.49,.405,0x383a38,'full'],
    [.684,.293,.475,.293,0x444d51,'wire'],[1.27,.245,.501,.405,0x75654c,'rail'],
    [1.21,.227,.488,.358,0x64684d,'full'],[1.232,.243,.52,.407,0x947350,'slide'],
    [1.199,.245,.51,.388,0x8c532e,'loop'],[1.21,.225,.493,.373,0x3f484a,'full'],
    [.482,.296,.31,.296,0x44474a,'none']
  ];
  const black=[0x171c20,.26],steel=[0x525d62,.68],iron=[0x32383e,.53],
    pad=[0x242529,.13],brass=[0xcb9351,.52],green=[0x636d41,.19],glass=[0x47838d,.88];
  function get(batch,id,tier,cfg){
    const [len,trig,fore,well,paint,stock]=mounts[id];
    const light=tier===0,mid=tier<2,belt=[4,11,12,13].includes(id),long=id===9||id===10;
    const coat=[paint,id===2||id===12?.15:.31],pistol=id===14,top=id===0,grip=cfg.grip;
    const tip=(parts[cfg.muzzle]?.length||0)*.48;
    const scope=cfg.sight||(!long&&id!==1&&id!==0?'iron':'scope');
    const key=[id,tier,scope,grip,tip,cfg.rail,!!parts[cfg.magazine]?.cap].join('/');
    if(cache.has(key))return cache.get(key);
    const barrel=pistol?.42:id===8?.55:top?.55:long?.735:id===1?.546:id===13?1.061:len*.727;
    const body=batch(({box,cyl,local,pad:round})=>{
      const b=light?.005:0,wood=id===2||id===12,x=trig+.112;
      if(!pistol){
        if(stock==='loop'||stock==='wire'||stock==='rail'){
          for(const k of [-1,1]){
            local(0,k>0?.008:-.083,.125,k>0?.016:.22,0,0,()=>box(k===1&&id===9?pad:coat,0,0,0,id===8?.036:.062,id===8?.017:.043,.245,b))
          }
        }else{
          box(wood||stock==='full'||id===1?coat:pad,0,-.024,trig*.49,.076,id===1?.115:.077,trig,b);
          box(coat,0,-.041,.071,.08,.102,.141,b);
          if(stock==='fold')cyl(iron,0,-.014,.185,.024,.12,'y',8);
          if(stock==='slide')cyl(steel,0,.006,.156,.029,.184)
        }
        box(pad,0,-.045,.006,.075,.158,.023,b)
      }
      if(!pistol)box(wood?iron:coat,0,0,trig+.045,belt?.112:.085,id===7?.138:.105,.31,b);
      box(black,0,-.036,trig+.029,.078,.045,.209,b);
      local(0,-.092,trig,.15,0,0,()=>box(pad,0,0,0,.059,.154,.072,b));
      if(mid){
        box(iron,0,-.089,trig+.062,.024,.011,.064);
        box(iron,0,-.068,trig+.093,.024,.049,.011)
      }
      if(!pistol){
        const l=barrel-x;
        box(id===13?iron:coat,0,-.003,x+l*.5,.084,long?.074:.092,l,b);
        if(mid){
          box(id===6?black:iron,0,.055,x,.047,.018,.31,b);
          if(id===3||id===5||id===6)box(id===3?coat:black,0,-.034,fore,.094,.038,.172,b);
          if(belt||long)for(const k of [-1,1])cyl(iron,.034*k,-.051,barrel-.068,.011,.262,'z',7);
          if(id===1||grip)box(black,0,-.093,fore,.046,.117,.056,b)
        }
        if(light){
          for(let i=0;i<(id===13?14:6);i++){
            const z=barrel-.027-i*.036;
            box(id===6?steel:black,0,.007,z,.089,id===13?.043:.015,.019);
            if(!wood&&id!==13)box(iron,0,.05,z,.054,.019,.017)
          }
          box(black,0,-.004,trig+.011,.089,.03,.103);
          for(const z of [trig-.087,trig+.021,trig+.122])cyl(steel,0,-.026,z,.007,.093,'x',8)
        }
      }
      cyl(iron,0,.003,(len+barrel)/2,.017,len-barrel,'z',light?12:6);
      cyl(id===9?black:steel,0,.003,len-.034,id===9?.052:.026,id===9?.121:.07,'z',8);
      if(tip)cyl(black,0,.003,len+tip/2,.031,tip,'z',8);
      if(light&&id===9)for(let j=0;j<4;j++)box(steel,0,.004,len-.071+j*.023,.107,.044,.01);
      if(cfg.rail&&mid)box(steel,.053,.008,barrel-.061,.04,.033,.102);
      if(scope!=='iron'){
        const zoom=scope!=='dot'&&scope!=='holo',y=top?.156:.121,z=top?.414:trig+.045;
        box(black,0,y-.042,z,.055,.069,.115,b);
        cyl(black,0,y,z,zoom?.038:.044,zoom?.312:.092,'z',mid?12:6);
        if(mid){
          for(const k of [-1,1])cyl(iron,0,y,z+k*(zoom?.14:.034),.048,.046);
          cyl(glass,0,y,z+(zoom?.164:.058),.036,.004);
          if(zoom)cyl(steel,0,y+.039,z,.028,.035,'y')
        }
      }else if(mid&&!pistol){
        for(const z of [trig-.069,barrel-.019])box(iron,0,.069,z,.026,.047,.024)
      }
    });
    const feedKey=[id,tier].join('/');
    if(!feeds.has(feedKey))feeds.set(feedKey,batch(({box,cyl,local})=>{
      const b=light?.006:0;
      if(top){
        box([0x895e34,.26],0,.067,0,.081,.037,.369,b);
        if(light)for(let j=-6;j<=6;j++)box(brass,0,.083,.022*j,.058,.011,.013)
      }else if(id===7||id===13){
        cyl(iron,0,-.186,0,.119,.126,'z',mid?16:8);
        box(black,0,-.084,0,.062,.113,.071,b);
        if(mid)for(const k of [-1,1]){
          cyl(black,0,-.186,k*.066,.089,.014);
          cyl(steel,0,-.186,k*.076,.031,.017)
        }
      }else if(belt){
        const k=id===12?-1:1;
        box(id===11?coat:green,k*.042,-.151,0,id===11?.242:.201,.163,.149,b);
        box(iron,k*.042,-.087,0,.219,.033,.155);
        if(mid){
          for(let j=0;j<4;j++)box(pad,k*.042,-.131-j*.026,0,.16,.01,.156);
          box(steel,k*.149,-.151,0,.016,.066,.059)
        }
      }else{
        const curve=id===2||id===6,short=pistol||id===10,depth=id===9?.114:id===8||pistol?.054:.081;
        const h=short?.136:id===8?.276:id===9?.157:.207;
        local(0,-.039-h*.5,0,id===8||pistol?.13:curve?-.252:-.092,0,0,()=>{
          box(id===1?coat:iron,0,0,0,.058,h,depth,b);
          if(mid)for(let j=-1;j<2;j++)box(black,0,0,depth*j*.31,.062,h*.84,.006);
          if(curve)local(0,-h*.51,.021,-.46,0,0,()=>box(iron,0,0,0,.062,.114,depth,b));
          else box(black,0,-h*.5,0,.069,.021,depth+.01,b)
        })
      }
    }));
    const motion=batch(({box,cyl})=>{
      if(pistol){
        box(steel,0,.008,0,.065,.071,.238,light?.007:0);
        if(mid)for(let j=0;j<6;j++)box(iron,0,.015,-.06-j*.009,.069,.05,.004)
      }else if(belt){
        box(iron,0,0,-.127,.109,.034,.254,light?.005:0);
        if(mid)for(let i=0;i<6;i++)cyl(brass,(id===12?-1:1)*(.053+.017*i),-.027-i*i*.002,.0-.077,.009,.097,'z',6)
      }else{
        cyl(steel,0,0,0,.018,.125,'x',7);
        box(black,-.073,-.014,0,.036,.042,.025);
        if(id===10)cyl(iron,-.087,-.026,0,.021,.046,'x',9)
      }
    });
    const model={body,feed:feeds.get(feedKey),motion,tip:len+tip,trig,well,fore,belt,top,grip};
    cache.set(key,model);return model
  }
  function attach(T,batch,role,gun,mag,muzzle,body,mat,level){
    const motion=new T.Mesh(body.geometry,mat);gun.add(motion);
    const feed=mag.children[0],info={tier:-1,id:-1,progress:0,right:new T.Vector3(),left:new T.Vector3()};
    const pickup=new T.Vector3(),empty={},ramp=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));
    let model,config,stroke=0;
    function update(state,dist,progress,energy,dt,dead){
      const u=state.player,id=guns[u?.weapon]?u.weapon:roles[role];
      const cfg=u?.stats?.cfg||state.gun?.cfg||empty;
      const tier=dist>(info.tier===2?20:24)?2:dist>(info.tier>0?6.5:8.5)?1:0;
      if(id!==info.id||tier!==info.tier||config!==cfg){
        if(id!==info.id)stroke=0;
        if(tier!==info.tier)level(tier);
        info.id=id;info.tier=tier;config=cfg;
        model=sceneryObjects(()=>get(batch,id,tier,cfg));
        body.geometry=model.body;feed.geometry=model.feed;motion.geometry=model.motion;
        muzzle.position.z=model.tip;
        mag.scale.y=parts[cfg.magazine]?.cap&&!model.top?1.13:1
      }
      const {trig,fore,well,top,belt,grip}=model;
      const t=info.progress=dead?0:progress;
      const grasp=ramp(t/.192)*ramp((.84-t)/.207);
      const away=ramp((t-.19)/.165)*ramp((.62-t)/.174);
      const hinge=belt?ramp(t/.165)*ramp((.782-t)/.151):0;
      const pivot=id===6||id===2;
      mag.position.set((id===13?.129:0)+away*(belt?.113:.063),top?.131*away:-(belt?.138:.162)*away,well+(top?-.212:.017)*away);
      mag.rotation.set((pivot?-.52:top?.091:-.163)*away,.064*away,.142*away);
      if(belt){motion.position.set(0,.063,well+.107);motion.rotation.x=hinge}
      else{
        stroke=dead||t>0?0:energy===1?.58:Math.max(0,stroke-dt);
        const bolt=id===10?ramp((.57-stroke)/.14)*ramp(stroke/.16):0;
        const lock=id===14&&state.ammo===0&&(t===0||t<.87);
        motion.position.set(0,.011,id===14?.359-(lock?1:energy)*.052:trig+.065-energy*.038-.098*bolt);
        motion.rotation.z=.99*bolt
      }
      motion.visible=tier<2||belt||id===14;
      info.right.set(-.036,-.101,trig-.02);
      if(id===10)info.right.lerp(pickup.set(-.079,-.024,motion.position.z),motion.rotation.z);
      info.left.set(.037,grip||id===1?-.099:id===14?-.113:-.064,fore-.018);
      pickup.set(belt?.112:id===7?.117:.038,(top?.092:id===10?-.121:id===8?-.243:-.171)*mag.scale.y,0);
      info.left.lerp(pickup.applyQuaternion(mag.quaternion).add(mag.position),grasp)
    }
    return {info,update}
  }
  return {attach}
})();
