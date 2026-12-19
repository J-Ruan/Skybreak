// Coordinates are in the existing rig's local space. All contact targets
// are relative to the part that moves. No timers or ammo writes here.
function weaponHandling({T,kit,group,steel,smoke,titan,ink,dark,brass,leather,orange}){
  const V=(...a)=>new T.Vector3(...a),a=V(),b=V(),d=V();
  const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const rise=(x,m,n)=>smooth((x-m)/(n-m));
  const span=(x,m,n,o,p)=>rise(x,m,n)*(1-rise(x,o,p));
  // Palm contact, magazine action, primary grip.
  const mounts={
    1:[[-.107,-.215,-.477],[-.203,.029,-.406]],
    3:[[-.14,-.092,-.557],[-.198,.019,-.237]],
    5:[[-.133,-.113,-.508],[-.197,.02,-.211]],
    6:[[-.153,-.095,-.537],[-.186,.026,-.196]],
    7:[[-.163,-.106,-.56],[-.209,.007,-.045],[0,-.246,.128]],
    8:[[-.149,-.094,-.371],[-.061,.171,-.177],[0,-.223,.115]],
    9:[[-.154,-.117,-.644],[-.134,.011,.122],[0,-.221,.192]],
    11:[[-.162,-.134,-.62],[-.177,.008,.142],[0,-.253,.178]],
    12:[[-.142,-.107,-.567],[-.145,-.032,.17],[0,-.241,.174]],
    13:[[-.14,-.12,-.54],[-.146,.018,.167],[0,-.238,.174]],
    14:[[-.137,-.245,.041],[-.097,.048,.096],[0,-.213,.096]],
    0:[[-.134,-.158,-.386],[-.173,-.02,-.427],[0,-.201,.076]],
    10:[[-.125,-.097,-.514],[.185,-.104,.068],[0,-.159,.245]],
    4:[[-.145,-.113,-.537],[-.144,.015,.152],[0,-.254,.188]],
    2:[[-.135,-.092,-.516],[-.118,.047,.079],[0,-.232,.141]]
  };
  // Seat in magazine space, rake, extra finger reach for deep carriers.
  // Belt boxes and drums are cradled from below. Negative depth wraps a
  // smaller grip. Positions are scaled by the actual fitted magazine.
  const contact=[
    [0,.067,.31,-1.571,.002],[0,-.308,.373,.158,-.005],[0,-.296,-.208,.50,-.007],
    [0,-.305,-.187,.25,-.004],[-.144,-.377,-.134,0,.081],[0,-.304,-.165,.167,-.002],
    [0,-.305,-.216,.49,-.008],[-.034,-.595,-.231,0,.043],[0,-.516,.14,-.065,-.026],
    [-.024,-.298,-.118,-.074,.041],[0,-.222,-.032,0,.027],[-.155,-.408,-.134,0,.081],
    [-.018,-.377,-.13,0,.081],[-.269,-.311,-.171,0,.07],[-.021,-.417,.112,-.18,.034]
  ];
  const graspRotation=new T.Quaternion(),seatAngles=new T.Euler();
  function build(id,arm){

    const [support,control,trigger=[0,-.232,.141]]=mounts[id];
    arm.mounts={id,support:V(...support),hold:V(...support),
      control:V(...control),trigger:V(...trigger),sight:V(),muzzle:V(),tilt:0};
    arm.mounts.seat=V(...contact[id]);arm.mounts.clampAngle=contact[id][3];
    const body=kit(arm.g),mag=kit(arm.mag);
    const {box,ring,bolt}=body;
    if([1,3,5,6].includes(id)){
      // Retaining pins and feed lips follow the original magazine rake.
      const aug=id===1,z=aug?.39:id===5?-.147:-.16;
      const wall=aug?.098:id===5?.095:.087;
      for(const k of [-1,1]){
        box(wall*k,-.155,z,.012,.044,.144,id===3?steel:smoke,.006);
        mag.box(.056*k,-.129,z,.014,.085,.16,titan);
        mag.box(.058*k,-.215,z-.01,.012,.017,.121,ink);
        for(let j=0;j<3;j++)mag.ring(.059*k,-.241-.046*j,z-.008-j*(id===6?.023:.01),.009,.008,j===0?brass:dark,[0,0,Math.PI/2],10);
        if(id===3){
          ring(k*.099,.013,.305,.031,.021,steel,[0,0,Math.PI/2],20,.015);
          box(k*.095,-.047,.358,.02,.076,.067,ink,.01)
        }
        if(id===6)for(let j=0;j<4;j++)box(.11*k,-.029,-.376-j*.073,.01,.024,.03,smoke,.003);
        if(id===5){
          ring(.093*k,-.104,.122,.022,.017,titan,[0,0,Math.PI/2],16);
          box(.107*k,-.104,.106,.013,.018,.071,smoke,.006,[.36,0,0])
        }
      }
      if(aug)ring(0,-.327,-.482,.061,.018,ink,[.075,0,0]);
      mag.box(0,-.091,z,.099,.024,.171,steel)
    }
    if(id===7){
      // Ribbed rubber lifting pads on the drum instead of a narrow box grip.
      for(let i=-3;i<=3;i++)mag.box(-.238*Math.cos(i*.117),-.407+.238*Math.sin(i*.117),-.231,.02,.019,.189,leather,.006,[0,0,-i*.117]);
      mag.ring(0,-.407,-.078,.042,.011,steel,undefined,16,.023)
    }
    if(id===8||id===14){
      const side=id===14;
      for(const k of [-1,1]){
        for(let j=0;j<5;j++)mag.ring(.049*k, (side?-.197:-.329)-j*.033, (side?.056:.134)+j*.005,.008,.006,j===4?brass:dark,[0,0,Math.PI/2],10);
        box(k*.073,side?-.292:-.348,side?.097:.132,.014,.043,.149,leather,.009);
        if(side)ring(.068*k,-.089,.065,.019,.014,smoke,[0,0,Math.PI/2],16)
      }
      if(side){
        const slide=kit(arm.action);
        for(const k of [-1,1])for(let j=0;j<6;j++)slide.box(.065*k,.006,-.532+j*.011,.009,.071,.005,ink,.001,[.23,0,0]);
        slide.finish()
      }
    }
    if(id===9){
      const block=kit(arm.action);
      block.box(-.094,.0,-.129,.034,.048,.207,steel,.005);
      block.box(-.122,.0,-.124,.059,.04,.039,smoke,.006);
      block.finish();
      for(const k of [-1,1]){
        box(.093*k,-.048,-.275,.033,.113,.059,titan,.008);
        mag.box(.078*k,-.372,-.112,.015,.037,.211,leather)
      }
    }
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
        if(id!==13)mag.box(s*.322,-.154,-.14+side*.082,.047,.044,.018,titan);
        if(id!==13)mag.box(s*.288,-.276,-.14+side*.087,.035,.208,.025,leather)
      }
      if(id!==13)mag.box(s*.305,-.265,-.14,.034,.035,.186,leather);
      if(id!==13)mag.box(s*.322,-.269,-.14,.009,.018,.058,orange)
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
    h.hold.copy(h.support);h.vertical=h.id===1||!!cfg.grip;h.tilt=h.id===1?.075:0;
    if(cfg.grip){
      h.hold.set(-.096,-.208,-Math.min(.58,arm.len*.5));
      h.tilt=(cfg.grip==='angle'?-.71:cfg.grip==='slim'?.25:0)
    }
  }
  // Rotate around a point on the part without moving the contact surface.
  function pivot(o,x,y,z){
    a.set(x,y,z).multiply(o.scale);
    o.position.copy(a).sub(b.copy(a).applyQuaternion(o.quaternion))
  }
  function pose(arm,t,dry,cycle,ammo,kick,hand,grip,bolt){
    const h=arm.mounts;if(!h)return;
    const {id}=h,{mag,feed,action,runner}=arm;
    const grab=span(t,.017,.178,.637,dry?.742:.925);
    const release=span(t,.19,.295,.51,.62);
    const away=span(t,.226,.362,.421,.592);
    const charge=dry?span(t,.644,.75,.897,.998):0;
    const pull=charge*span(t,.746,.816,.842,.875);
    const flick=span(t,.19,.27,.526,.623);
    let grasp=grab,rack=charge,coverHand=0,guide=0;
    mag.rotation.set(0,0,0);
    mag.position.set(0,-.16*release-.19*away,.035*away);
    if(id===10){
      mag.rotation.x=-.187*away;
      mag.position.set(-.154*away,-.115*release-.179*away,.074*away);
      grasp=span(t,.022,.174,.63,.852);rack=0;
      action.position.z=.246+.186*bolt.stroke;
      action.rotation.z=.915*bolt.lift
    }
    if(arm.lid){
      const side=id===12?1:-1;
      const open=span(t,.066,.16,.711,.788);
      const detached=span(t,.194,.279,.554,.619);
      const remove=span(t,.231,.354,.421,.548);
      mag.position.set((id===12?-1:side)*((id===13?.163:.08)*detached+.159*remove),-.144*detached-(id===11?.204:.178)*remove,.062*remove);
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

    }
    if(id===0){
      const slide=span(t,.19,.333,.474,.62);
      const loft=span(t,.331,.389,.41,.475);
      mag.position.set(-.164*loft,.16*loft,(.735+.525*(mag.scale.z-1))*slide);
      mag.rotation.set(.118*loft,-.095*loft,.15*loft);
      arm.stack.visible=ammo>0||t>.405||t>0&&!dry;

      // Approach from the outside to clear the optic hood and rear post.

    }
    if(id===1){
      mag.position.set(-.237*away,-.191*release-.127*away,.043*away);
      mag.rotation.x=-.088*away
    }
    if(id===3||id===5||id===9){
      const angle=id===9?-.074:id===3?.181:.106;
      mag.position.x=-(id===9?.184:.099)*away;
      mag.position.z=-angle*release*.28;mag.rotation.x=angle*away;
      if(id===9)action.position.z=.246+Math.max(.126*kick,.143*pull)
    }
    if(id===7){
      mag.position.set(-.166*away,-.16*release-.128*away,.067*away);
      mag.rotation.y=.226*away
    }
    if(id===8||id===14){
      const pistol=id===14;
      mag.position.set(-.133*away,-(pistol?.24:.14)*release-.105*away,(pistol?.051:.019)*release+.025*away);
      mag.rotation.x=-.12*away;
      if(pistol){
        const locked=!ammo||dry&&t>0&&t<.87;
        action.position.z=.246+.108*(locked?1:kick);
        rack=dry?span(t,.648,.782,.872,.995):0
      }
    }
    if(id===2||id===6){
      mag.rotation.set(.395*flick,.18*away,-.10*away);
      pivot(mag,0,-.107,-.241);
      mag.position.y-=.089*release+.194*away;
      mag.position.z-=.073*away;
      mag.position.x-=.086*away;

    }
    if(runner)runner.position.z=Math.max(id===1||id===8?0:.086*kick,.142*pull);
    // Express the grip as a frame in the held part's coordinates. A rotation
    // around X follows magazine rake. The palm rolls about its long axis
    // independently, so the wrist clears the receiver on approach.
    const {seat,clampAngle}=h;
    a.copy(seat).multiply(mag.scale).applyQuaternion(mag.quaternion).add(mag.position);
    const fore=h.vertical,top=id===0,pistol=id===14,belt=!!arm.lid;
    const cradle=belt||id===7;
    const reach=4*grasp*(1-grasp),shift=4*rack*(1-rack);
    const lidMove=4*coverHand*(1-coverHand);
    const pitch=fore?h.tilt:top?-.24:pistol?-.28:-1.44;
    const roll=fore?.065:pistol?.5:top?.26:.91;
    if(fore)d.set(0,h.hold.y,h.hold.z);
    else if(pistol)d.set(-.111,-.237,.006);
    else if(top)d.set(-.019,-.171,-.388);
    else d.set(-.021,id===8?-.091:id===9?-.121:id===10?-.124:-.081,h.hold.z);
    if(belt&&!fore)d.z-=id===13?.09:.026;
    // The support hand drops below the handguard, then moves in from
    // the open side. It cannot simply interpolate through the housing.
    d.lerp(a,grasp);
    d.x-=(top?.32:pistol||id===8?.212:belt?.42:id===7?.36:.218)*reach;
    if(top){
      d.x-=.056*reach;
      d.x+=(a.x-d.x)*rise(grasp,.47,.91);
      d.y+=.374*reach-.127*span(grasp,.02,.135,.19,.44);
    }else d.y-=(cradle?.255:.094)*reach;
    // Finish orienting before fingers settle on the walls. Multiply in
    // magazine order so tilted magazines never shear against the palm.
    const align=rise(grasp,0,.68);
    hand.rotation.set(pitch,0,roll,'ZXY');
    seatAngles.set(clampAngle,0,top?-Math.PI/2:cradle?Math.PI/2:0,'ZXY');
    graspRotation.setFromEuler(seatAngles).premultiply(mag.quaternion);
    hand.quaternion.slerp(graspRotation,align);
    if(belt){
      // Approach the lift tab from outside, along the opening lid's arc.
      // Even a right-feed box is steadied at the near (left) belt guide.
      const w=Math.min(1,coverHand+guide);
      d.lerp(a.set(id===12?-.115:-.284,.152,-.141),guide);
      d.lerp(a.set(-.151,.113,.261).applyQuaternion(arm.lid.quaternion).add(arm.lid.position),coverHand);
      d.x-=(id===13?.405:.292)*lidMove+.261*4*guide*(1-guide);
      // Route around the left wall before translating up the box.
      const swing=4*w*(1-w)*grasp;
      d.x-=(id===13?.47:.17)*swing;
      d.y+=.218*lidMove-.43*swing+(id===13?.094*guide:0);
      d.z-=(id===13?.18:.106)*lidMove;
      const over=seatAngles.set(-.89+arm.lid.rotation.x*.45,0,-.68,'ZXY');
      hand.quaternion.slerp(graspRotation.setFromEuler(over),w)
    }
    // Touch the exposed charging control from the left. The hand clears
    // the rear sight on the way to the slide and on its return.
    a.copy(h.control);a.x-=pistol?.017:top?.086:.061;a.y+=pistol?.055:.014;
    d.lerp(a.addScaledVector(b.set(0,0,.142),pull),rack);
    d.x-=(id===8?.318:.205)*shift;
    d.y+=(pistol||id===8?.17:.029)*shift;
    if(belt){d.z-=(id===13?.181:.108)*shift;d.y+=(id===13?.415:.206)*shift}
    hand.position.copy(d);
    if(rack)hand.quaternion.slerp(graspRotation.setFromEuler(seatAngles.set(-.96,-.08,-.69,'ZXY')),rack);
    // Hold the magazine during extraction and reseating. Fingers extend
    // in sequence when releasing the old magazine or reaching for a catch.
    const exchange=span(t,.337,.389,.417,.49);
    const open=Math.min(1,1.17*reach+.78*shift+.53*lidMove+.22*exchange);
    const spread=Math.max(open,.36*rack,.46*coverHand);
    hand.userData.flex(spread,0,contact[id][4]*align,Math.min(1,reach*(top?1.34:1.83)),id===9?.052*align:pistol?.047*align:0);
    grip.position.copy(h.trigger);
    grip.rotation.set(id===10?.23:id===9?-.33:-.185,0,0);
    let releaseRight=0;
    if(id===10){
      const w=bolt.touch;
      grip.rotation.set(.23-.55*w,-.26*w,w*(.24+.29*bolt.lift));
      a.copy(h.control).applyQuaternion(action.quaternion).add(action.position);
      grip.position.lerp(a,w);grip.position.x+=.63*w*(1-w);
      releaseRight=3.6*w*(1-w)
    }
    // Straight trigger finger during reload and transfers.
    grip.userData.flex(releaseRight,Math.max(grab,rack,coverHand)*.89,-.02);
  }
  return {build,fit,pose}
}
