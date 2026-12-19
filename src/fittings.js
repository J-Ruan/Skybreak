// Parts share the rig's baked metal shader, bevels and lighting on both cameras.
function kestrel(id,t){
  const {kit,group,unit,ink,steel,titan,black,silver,orange,brass}=t;
  const g=group(unit),mag=group(g),action=group(g,0,0,.246);
  const b=kit(g),slide=kit(action),m=kit(mag),slope=[-.18,0,0];
  b.box(0,-.085,-.077,.121,.081,.49,ink,.018);
  b.box(0,-.219,.077,.129,.286,.177,black,.024,slope);
  b.box(0,-.17,-.097,.057,.021,.154,steel,.005);
  b.box(0,-.134,-.169,.058,.09,.02,ink);
  b.box(0,-.119,-.076,.019,.08,.022,silver,.006,[.27,0,0]);
  for(const j of [-1,1]){
    b.box(j*.061,-.231,.079,.018,.216,.144,steel,.009,slope);
    for(let i=0;i<14;i++)b.box(j*.069,-.139-i*.014,.057+i*.0026,.009,.004,.106,ink,.001);
    b.box(j*.066,-.057,.044,.015,.022,.115,orange,.004);
    for(let i=0;i<8;i++)slide.box(j*.064,.005,-.151-i*.012,.009,.069,.005,black,.001,[.22,0,0])
  }
  b.ring(0,0,-.302,.039,.179,steel,undefined,30,.021);
  b.ring(0,0,-.393,.041,.03,black,undefined,30,.022);
  b.ring(0,-.064,-.321,.023,.113,titan);
  slide.box(0,.007,-.33,.131,.115,.573,titan,.018);
  slide.box(0,.062,-.33,.093,.017,.526,ink);
  slide.box(.052,.049,-.36,.042,.034,.143,black);
  slide.box(.061,.049,-.361,.012,.018,.107,brass);
  for(const j of [-1,1])slide.box(j*.043,.083,-.078,.028,.037,.039,black);
  slide.box(0,.082,-.592,.013,.034,.033,orange);
  m.box(0,-.253,.081,.096,.243,.142,steel,.012,slope);
  m.box(0,-.37,.106,.148,.04,.194,ink,.01,slope);
  m.box(0,-.375,.106,.15,.01,.16,orange,.003,slope);
  b.finish();m.finish();slide.finish();
  return {g,mag,action,len:.407,sy:.116}
}
function buildFitting(id,arm,key,t){
  const {kit,group,ink,steel,titan,black,silver,orange,brass,olive,sand}=t;
  const {g,mag,len,sy}=arm,d=parts[key],obj=group(d.slot==='magazine'?mag:g);
  const {ring,box,band,bolt,finish}=kit(obj);
  const coat=['quick','angle','hider','tacstock'].includes(key)?sand:key==='slim'?olive:titan;
  if(d.slot==='sight'){
    if(key==='iron'&&[2,8,12,13,14].includes(id)){
      // The fixed iron posts are part of these receivers. Add only a fibre insert.
      box(0,sy-.014,-len*.59,.01,.008,.025,orange)
    }else if(key==='iron'){
      for(const j of [-1,1])box(j*.038,sy-.044,.053,.018,.103,.027,ink);
      box(0,sy-.066,-len*.64,.015,.126,.019,black);
      box(0,sy-.012,-len*.64,.017,.012,.022,orange)
    }else{
      const compact=id===14,y=compact?.164:[2,8,12,13].includes(id)?.247:sy;
      const r=compact?.044:.068;
      const floor=id===0?.147:0;
      box(0,(y-r+floor)/2,0,compact?.09:.124,y-r-floor,.161,black,.008);
      box(0,y-r-.011,.003,.152,.018,.176,steel);
      const proxy=key==='holo'?3:key==='dot'?5:d.power>=6?9:1;
      attachOptic(proxy,{g:obj,sy:y},t);
      if(compact){obj.scale.setScalar(.72);obj.position.y=.034}
      if(d.power>1){
        const z=d.power>=6?-.35:-.21;
        ring(0,y,z,.108,.084,ink,undefined,32,.087);
        for(let i=0;i<d.power;i++)box(.092,y-.018+i*.005,z,.014,.004,.05,orange)
      }
    }
  }else if(d.slot==='muzzle'){
    const l=d.length,r=key==='suppress'?.061:.056;
    ring(0,0,-len+.013,.059,.061,steel,undefined,32,.021);
    ring(0,0,-len-l*.5,r,l+.018,coat,undefined,42,.022);
    for(let j=0;j<6;j++)band(0,0,-len-l*(.12+j*.14),r,.0024,black);
    for(let k=0;k<8;k++){
      const a=k*PI/4;
      box(sin(a)*r,cos(a)*r,-len-l*.59,.016,.006,l*.5,key==='brake'?orange:ink,.002,[0,0,-a])
    }
    ring(0,0,-len-l,.96*r,.021,ink,undefined,36,.023)
  }else if(d.slot==='rail'){
    const z=-min(.56,len*.52),x=id===14?.087:.126;
    box(x*.7,-.046,z,.088,.079,.16,ink);
    ring(x,-.039,z,.04,.21,steel);
    ring(x,-.039,z-.088,.046,.089,black);
    ring(x,-.039,z-.134,.033,.012,key==='lamp'?silver:orange);
    for(let j=0;j<4;j++)band(x,-.039,z+.021*j,.042,.003,titan)
  }else if(d.slot==='grip'){
    const z=-min(.58,len*.5),angle=key==='angle'?-.71:key==='slim'?.25:0;
    box(0,-.094,z,.103,.117,.132,black);
    box(0,-.202,z,.09,.213,.091,coat,.016,[angle,0,0]);
    for(let j=0;j<6;j++)box(0,-.166-j*.019,z+(.036-j*.019)*sin(angle),.095,.008,.096,ink,.003,[angle,0,0])
  }else if(d.slot==='stock'){
    const end=[0,.79,.817,.81,0,.801,.785,0,0,0,.83][id];
    box(0,-.12,end,.181,.284,.073,coat,.022);
    for(let i=0;i<6;i++)box(0,-.019-i*.04,end+.032,.166,.011,.026,black);
    box(0,-.019,end-.16,.153,key==='fixed'?.125:.071,.29,coat,.021);
    box(0,-.035,end-.15,.158,.014,.23,key==='lightstock'?orange:steel)
  }else if(d.slot==='magazine'){
    // Blade, drum, belt box and top-feed magazines keep their own pivot.
    const bounds=new T.Box3();
    for(const n of mag.children)if(n.isMesh){
      n.geometry.computeBoundingBox();bounds.union(n.geometry.boundingBox)
    }
    if(!bounds.isEmpty()){
      const v=bounds.getCenter(new V()),size=bounds.getSize(new V()),top=id===0;
      const y=top?.074:bounds.min.y;
      if(top){
        box(-.089,y,.323,.012,.068,.09,ink);
        sceneryObjects(()=>box(.089,y,.323,.012,.068,.09,ink));
        box(0,.102,.327,.18,.01,.067,orange);
        finish();return obj
      }
      box(v.x,y,v.z,size.x+.012,top?.038:.048,size.z*.74,ink,.01);
      box(v.x,y+(top?.014:-.013),v.z,size.x+.017,.009,size.z*.71,orange)
    }
  }
  finish();return obj
}
function finishBody(arm,skin){
  if(arm.skin===skin)return;
  arm.skin=skin;
  const pattern=skin?.startsWith('port')?[
    [0x1d2829,0x6e7254,0xaca480],[0x0a2b49,0x1d617e,0xff8233],
    [0x2d322c,0xc48022,0xffcc55],[0x0b254a,0x2163aa,0x55b3d6],
    [0x40261d,0xb46539,0xedbc67],[0x182c54,0x42b2a7,0xbc7beb]
  ][+skin.slice(-1)-1]:null;
  for(const node of arm.body){
    const geo=node.geometry,a=geo.attributes.color,pos=geo.attributes.position;
    if(!a||!geo.attributes.finish)continue;
    node.original||=a.array.slice();a.array.set(node.original);
    if(skin)for(let i=0;i<a.count;i++){
      const z=pos.getZ(i),y=pos.getY(i),x=pos.getX(i);
      if(z< -arm.len*.85||abs(x)<.025||y<-.155)continue;
      const k=sin(floor(z*32)*2.51+floor(y*40)*4.1+floor(abs(x)*44));
      const c=pattern?pattern[k>.42?2:k<-.32?0:1]:skin==='paint'?0xe46a24:skin==='wear'?0xb59058:k>.42?0x8da59e:k<-.32?0x203745:0x376165;
      const rgb=new T.Color(c),f=skin==='wear'?(k>.39?.67:.09):.76;
      a.setXYZ(i,mix(a.getX(i),rgb.r,f),mix(a.getY(i),rgb.g,f),mix(a.getZ(i),rgb.b,f))
    }
    a.needsUpdate=true
  }
}
