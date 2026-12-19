// Coordinates are in the existing rig's local space. All contact targets
// are relative to the part that moves. No timers or ammo writes here.
function weaponHandling({T,kit,group,steel,smoke,titan,ink,dark,brass,leather,orange}){
  const V=(...a)=>new T.Vector3(...a),q=new T.Quaternion(),e=new T.Euler(),a=V(),b=V(),d=V();
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const rise=(x,m,n)=>smooth((x-m)/(n-m));
  const span=(x,m,n,o,p)=>rise(x,m,n)*(1-rise(x,o,p));
  // Palm contact, magazine contact, action, primary grip.
  const mounts={
    0:[[-.134,-.158,-.386],[-.097,.148,.34],[-.173,-.02,-.427],[-.029,-.196,.076]],
    10:[[-.125,-.097,-.514],[-.107,-.189,-.025],[.185,-.104,.068],[0,-.159,.245]],
    4:[[-.145,-.113,-.537],[-.333,-.302,-.11],[-.144,.015,.152],[0,-.254,.188]],
    2:[[-.135,-.092,-.516],[-.106,-.292,-.213],[-.118,.047,.079],[0,-.21,.146]]
  };
  function build(id,arm){
    if(!mounts[id])return;
    const [support,catchPoint,control,trigger]=mounts[id];
    const h=arm.mounts={id,support:V(...support),hold:V(...support),catchPoint:V(...catchPoint),
      control:V(...control),trigger:V(...trigger),sight:V(),muzzle:V(),tilt:0};
    const body=kit(arm.g),mag=kit(arm.mag);
    const {box,ring,bolt}=body;
    if(id===10){
      // Bedding seam, relief behind the bolt, cheek riser, magazine shoe.
      box(.073,.023,.03,.014,.071,.292,dark,.006);
      box(.085,.007,.023,.008,.009,.265,steel);
      box(0,-.024,.644,.179,.062,.292,leather,.022,[.04,0,0]);
      for(const side of [-1,1]){
        mag.box(side*.052,-.175,-.034,.013,.076,.184,titan,.006);
        for(let i=0;i<4;i++)mag.box(.062*side,-.178,-.089+i*.036,.007,.052,.013,dark);
        box(.085*side,-.073,.616,.016,.059,.175,smoke);
        for(const z of [.561,.68])bolt(.092*side,-.075,z,.012);
        ring(0,.016,.032+side*.156,.081,.011,titan,undefined,24,.067)
      }
      mag.box(0,-.218,-.032,.136,.022,.241,ink);
      const slide=kit(arm.action);
      slide.box(.078,.013,-.198,.019,.038,.266,steel,.006);
      for(let i=0;i<5;i++)slide.ring(0,0,.072+i*.006,.052,.004,titan,undefined,18);
      slide.finish()
    }
    if(arm.lid){
      const s=id===12?1:-1;
      for(const side of [-1,1]){
        box(.092*side,.041,-.304,.047,.028,.052,steel);
        mag.box(s*.322,-.154,-.14+side*.082,.047,.044,.018,titan);
        mag.box(s*.288,-.276,-.14+side*.087,.035,.208,.025,leather)
      }
      mag.box(s*.305,-.265,-.14,.034,.035,.186,leather);
      mag.box(s*.322,-.269,-.14,.009,.018,.058,orange)
    }
    if(id===0){
      // Ribbed release ears are behind the bridge. The top cassette runs
      // under the optic before it can be lifted free of the moulding.
      for(const side of [-1,1]){
        for(let j=0;j<6;j++)mag.box(side*.094,.069,.359+j*.011,.012,.069,.006,titan);
        box(side*.104,-.054,-.221,.015,.036,.145,smoke,.008);
        for(let j=0;j<4;j++)box(side*.112,-.054,-.257+j*.026,.006,.026,.012,dark);
        ring(side*.095,-.087,.379,.025,.014,smoke,[0,0,Math.PI/2],16);
        bolt(side*.106,-.087,.379,.013)
      }
    }
    if(id===2){
      // Pressed receiver ribs, guide lip, pivot lug and rear spring catch.
      for(const side of [-1,1]){
        box(.078*side,-.079,-.159,.009,.024,.088,titan,.008);
        box(side*.067,-.119,-.159,.012,.021,.197,smoke);
        mag.box(side*.055,-.113,-.157,.013,.069,.175,titan);
        for(const z of [-.22,-.091])mag.bolt(side*.062,-.132,z,.007)
      }
      mag.box(0,-.103,-.248,.077,.026,.048,steel);
      mag.box(0,-.103,-.056,.047,.026,.037,titan);
      box(0,-.134,-.053,.069,.069,.019,steel,.004,[.29,0,0]);
      box(.08,.013,.02,.016,.047,.276,dark);
      const runner=arm.runner=group(arm.g),slide=kit(runner);
      slide.box(.09,.012,-.031,.022,.036,.152,titan);
      slide.box(.116,.01,-.058,.066,.024,.038,smoke,.006);
      slide.finish()
    }
    body.finish();mag.finish()
  }
  function fit(arm,cfg){
    const h=arm.mounts;if(!h)return;
    h.sight.set(0,arm.eyeY,0);h.muzzle.set(0,.018,-arm.len-.055-(parts[cfg.muzzle]?.length||0));
    h.hold.copy(h.support);h.tilt=0;
    if(cfg.grip){
      h.hold.set(-.096,-.208,-Math.min(.58,arm.len*.5));
      h.tilt=1.34+(cfg.grip==='angle'?-.71:cfg.grip==='slim'?.25:0)
    }
  }
  // Rotate around a point on the part without moving the contact surface.
  function pivot(o,x,y,z){
    a.set(x,y,z).multiply(o.scale);
    o.position.copy(a).sub(b.copy(a).applyQuaternion(o.quaternion))
  }
  function pose(arm,t,dry,cycle,ammo,kick,hand,grip,digits,bolt){
    const h=arm.mounts;if(!h)return;
    const {id}=h,{mag,feed,action,runner}=arm;
    const grab=span(t,.017,.178,.637,dry?.742:.925);
    const release=span(t,.19,.295,.51,.62);
    const away=span(t,.226,.362,.421,.592);
    const charge=dry?span(t,.644,.75,.897,.998):0;
    const pull=charge*span(t,.746,.816,.842,.875);
    const flick=span(t,.19,.27,.526,.623);
    let turn=1.25,grasp=grab,rack=charge,coverHand=0,guide=0;
    mag.rotation.set(0,0,0);
    mag.position.set(0,-.16*release-.19*away,.035*away);
    if(id===10){
      mag.rotation.x=-.187*away;
      mag.position.set(-.154*away,-.115*release-.179*away,.074*away);
      grasp=span(t,.022,.174,.63,.852);rack=0;turn=.95;
      action.position.z=.246+.186*bolt.stroke;
      action.rotation.z=.915*bolt.lift
    }
    if(arm.lid){
      const side=id===12?1:-1;
      const open=span(t,.066,.16,.711,.788);
      const detached=span(t,.194,.279,.554,.619);
      const remove=span(t,.231,.354,.421,.548);
      mag.position.set(side*(.08*detached+.159*remove),-.144*detached-.178*remove,.062*remove);
      mag.rotation.set(-.169*remove,side*.25*remove,side*.133*remove);
      arm.lid.rotation.x=-.92*open;pivot(arm.lid,0,.038,-.303);
      const sight=arm.factorySight;
      sight.position.copy(arm.lid.position);sight.rotation.copy(arm.lid.rotation);
      for(const [name,o] of arm.fittings)if(parts[name].slot==='sight'){
        o.rotation.copy(sight.rotation);o.position.copy(sight.position)
      }
      // Each shot consumes a link. The folded leader rides with the detached box.
      const fold=span(t,.164,.244,.569,.656);
      feed.rotation.z=side*.59*fold;
      pivot(feed,side*.324,-.157,-.14);
      feed.position.x-=side*.013*kick*(1-fold);feed.position.y+=.006*kick;
      feed.visible=ammo>0||t>.406||t>0&&!dry;
      grasp=span(t,.131,.196,.608,.682);
      coverHand=span(t,0,.064,.127,.201)+span(t,.66,.716,.786,.841);
      guide=span(t,.602,.654,.681,.714);
      rack=dry?span(t,.785,.827,.888,.999):0;
      turn=.71
    }
    if(id===0){
      const slide=span(t,.19,.333,.474,.62);
      const loft=span(t,.331,.389,.41,.475);
      mag.position.set(-.164*loft,.16*loft,(.735+.525*(mag.scale.z-1))*slide);
      mag.rotation.set(.118*loft,-.095*loft,.15*loft);
      arm.stack.visible=ammo>0||t>.405||t>0&&!dry;
      turn=-.16;
      // Approach from the outside to clear the optic hood and rear post.
      hand.rotation.z=0
    }
    if(id===2){
      mag.rotation.set(.395*flick,.18*away,-.10*away);
      pivot(mag,0,-.107,-.241);
      mag.position.y-=.089*release+.194*away;
      mag.position.z-=.073*away;
      mag.position.x-=.086*away;
      turn+=.395*flick;
      runner.position.z=Math.max(.081*kick,.142*pull)
    }
    // The forearm aims at the elbow separately. The palm follows the
    // component in all three axes, including the extended magazine scale.
    d.copy(h.hold);
    a.copy(h.catchPoint).multiply(mag.scale).applyQuaternion(mag.quaternion).add(mag.position);
    d.lerp(a,grasp);
    if(arm.lid){
      d.lerp(a.set(id===12?.191:-.218,.063,-.14),guide);
      d.lerp(a.set(-.134,.082,.261).applyQuaternion(arm.lid.quaternion).add(arm.lid.position),coverHand)
    }
    d.lerp(a.copy(h.control).addScaledVector(b.set(0,0,.142),pull),rack);
    const transit=4*grasp*(1-grasp)+4*rack*(1-rack);
    d.x-=.089*transit;
    hand.rotation.set(h.tilt*(1-grasp)*(1-rack)+turn*grasp-.67*rack,.24*rack+mag.rotation.y,-.08+mag.rotation.z);
    hand.rotation.x-=.7*coverHand;
    if(id===0){
      d.x-=.092*transit;d.y+=.084*transit;
      hand.rotation.z-=1.86*grasp
    }
    hand.position.copy(d).sub(a.set(-.149,-.099,-.398).applyQuaternion(hand.quaternion));
    digits.rotation.z=.26*transit-.24*grasp-.09*rack;
    pivot(digits,-.162,-.102,-.405);
    grip.rotation.set(0,0,0);
    grip.position.copy(h.trigger).sub(a.set(0,-.21,.146));
    if(id===10){
      // The hand follows the rotating knob, not a linear offset from the stock.
      const w=bolt.touch;
      grip.rotation.set(-.46*w,-.31*w,w*(.28+.36*bolt.lift));
      a.copy(h.control).applyQuaternion(action.quaternion).add(action.position);
      a.sub(b.set(.003,-.19,.134).applyQuaternion(grip.quaternion));
      grip.position.lerp(a,w);grip.position.x+=.314*w*(1-w)
    }
  }
  return {build,fit,pose}
}
