// Offline thumbnail studio. Run with bake_icons.py, never on the player's device.
()=>{
  const size=224, height=size/2, atlas=document.createElement('canvas');
  atlas.width=size*8;atlas.height=height*8;
  const ctx=atlas.getContext('2d'),renderer=new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setSize(size*2,height*2);
  const stage=new T.Scene(),cam=new T.OrthographicCamera(-2,2,1,-1,.01,100),rig=createRig();
  cam.position.z=22;
  stage.add(new T.HemisphereLight(0xdaf0ff,0xaf9985,2.48));
  for(const [color,energy,x,y,z] of [[0xfff0cd,4.5,-2,4,3],[0xacdaff,5,2,3,-2],[0xffba69,2,-3,2,-3]]){
    const light=new T.DirectionalLight(color,energy);
    light.position.set(x,y,z);stage.add(light)
  }
  const grey=0x698398,steel=0x364150,black=0x151e27,white=0xf0f5f1,brass=0xe7ad49,
    orange=0xff6e22,red=0xce3039,green=0x4e9367,teal=0x37cfbe,silver=0xb2c7d0,blue=0x3485e3;
  const both=[-1,1],materials=new Map();
  let base;
  function material(c){
    if(!materials.has(c)){
      const metal=[silver,brass,steel,grey].includes(c);
      materials.set(c,new T.MeshStandardMaterial({color:c,roughness:metal?.31:.61,metalness:metal?.43:.09}))
    }
    return materials.get(c)
  }
  function part(geo,c,x,y,z,rx=0,ry=0,rz=0){
    const mesh=new T.Mesh(geo,material(c));
    mesh.position.set(x,y,z);mesh.rotation.set(rx,ry,rz);base.add(mesh);return mesh
  }
  function panel(points,c,x,y,z,d,r=.03){
    const shape=new T.Shape(points.map(v=>new T.Vector2(...v)));
    const geo=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:r>0,bevelSegments:3,bevelThickness:r,bevelSize:r});
    geo.center();return part(geo,c,x,y,z)
  }
  function box(c,x,y,z,w,h,d,r=.025){
    if(r<.01)return part(new T.BoxGeometry(w,h,d),c,x,y,z);
    r=min(r,w*.46,h*.46,d*.46);
    const a=w*.5-r,b=h*.5-r;
    return panel([[-a,-b],[a,-b],[a,b],[-a,b]],c,x,y,z,d-2*r,r)
  }
  function bar(c,x,y,z,r,h,axis='y',top=r){
    return part(new T.CylinderGeometry(top,r,h,40),c,x,y,z,axis==='z'?PI/2:0,0,axis==='x'?-PI/2:0)
  }
  function band(c,x,y,z,r,width){
    return part(new T.TorusGeometry(r,width,8,36),c,x,y,z)
  }
  function cross(x,y,z,a,c=white){
    box(c,x,y,z,a*.32,a,.04);box(c,x,y,z+.005,a,a*.32,.04)
  }
  function ammo(key){
    const kind=ammoTypes.indexOf(key),shell=kind===2,belt=kind===4;
    const n=[4,3,3,2,5][kind],h=[.95,1.44,1.29,1.76,1.42][kind],r=[.22,.174,.244,.18,.162][kind];
    for(let i=0;i<n;i++){
      const x=(i-(n-1)/2)*r*2.23,y=i%2*.13;
      bar(shell?red:brass,x,y,0,r,h);
      bar(brass,x,y-h/2+.06,0,r*1.08,.14);
      bar(shell?brass:steel,x,y-h/2+.16,0,r*1.02,shell?.21:.035);
      if(shell){
        bar(white,x,y+.24,0,r+.005,.073);bar(0x8a2326,x,y+h/2,0,r*.94,.04)
      }else{
        const short=kind===0;
        bar(brass,x,y+h/2+.05,0,r,.13,'y',r*.73);
        bar(0xbc6138,x,y+h/2+.2,0,r*.78,.21);
        bar(kind===3?0x4bc4e7:0xe47b42,x,y+h/2+.31,0,r*.75,.068);
        bar(0xde8553,x,y+h/2+.33+(short?.07:.158),0,r*.71,short?.14:.32,'y',.028)
      }
      if(belt){
        bar(steel,x,y-.17,0,r*1.08,.49);
        box(grey,x,y-.17,.16,r*2.4,.24,.07)
      }
    }
    base.rotation.set(.26,-.27,-.34)
  }
  function armor(d){
    const level=d.level;
    const fabric=[0,0x8c9571,0x4c9293,0x5178a6,0x8574b4,0xc1944b][level];
    if(d.kind==='head'){
      const dome=new T.SphereGeometry(1,40,20,0,tau,0,1.68);
      const helmet=part(dome,fabric,0,0,0);helmet.scale.set(1,.92,1.13);
      bar(black,0,-.08,0,1.025,.145).scale.z=1.13;
      box(fabric,0,-.09,.91,1.42,.108,.63,.052);
      box(black,0,.17,1.07,.48,.39,.11);
      box(grey,0,.16,1.15,.33,.23,.08);
      for(const j of both){
        box(steel,.87*j,-.24,-.1,.27,.57,.98,.12);
        for(let k=0;k<5;k++)box(silver,j*.98,.015,-.45+k*.18,.13,.11,.073);
        if(level>=2)bar(black,j*.97,-.32,0,.325,.29,'x');
        if(level===3)box(grey,j*.64,-.47,.64,.26,.69,.51,.09).rotation.x=-.19
      }
      if(level===3){
        box(0x112531,0,-.34,1.02,1.74,.58,.31,.13);
        box(0x46d4d6,0,-.24,1.17,1.43,.074,.05)
      }
      if(level===2)box(0xdaeee3,0,.76,.36,.28,.15,.62).rotation.x=.34;
      base.rotation.set(.24,-.78,.04)
    }else{
      const plate=d.kind==='plate';
      const outline=[[-.77,-.92],[.77,-.92],[.77,.36],[.5,.91],[-.5,.91],[-.77,.36]];
      panel(outline,black,0,0,0,plate?.18:.44,.067);
      if(plate){
        panel(outline,grey,0,0,.125,.14);
        box(steel,0,.08,.215,1.19,1.2,.051);
        for(let k=0;k<3;k++)box(silver,0,.44-.25*k,.25,.83,.07,.03);
        box(orange,0,-.65,.22,1.27,.1,.03);
        base.rotation.z=-.38;return
      }
      box(fabric,0,-.18,.23,1.64,1.31,.24,.074);
      for(const j of both){
        box(fabric,.98*j,-.33,-.04,.42,1,.52,.09);
        box(fabric,.57*j,.8,.07,.44,.84,.59,.08).rotation.z=-j*.19;
        box(black,.54*j,.78,.39,.38,.16,.1);
        if(level>=3)box(steel,j*.98,.73,.074,.45,.71,.65,.09).rotation.z=j*.34;
        for(let k=0;k<3;k++)box(steel,j,.03-.31*k,.24,.43,.096,.1)
      }
      box(steel,0,.4,.32,.94,.52,.22);
      for(let i=0;i<level;i++)box(level>3?brass:teal,(i-(level-1)*.5)*.142,.4,.45,.085,.24,.051);
      for(let i=0;i<3;i++)box(black,0,-.17-.28*i,.37,1.53,.105,.04);
      for(let i=0;i<(level===1?2:4);i++){
        const x=(i-(level===1?.5:1.5))*.386;
        box(level===5?steel:fabric,x,-.47,.51,.345,.83,.29,.041);
        box(black,x,-.21,.68,.31,.19,.073);box(silver,x,-.27,.73,.13,.13,.04)
      }
      if(level>=4)box(fabric,0,-1.1,.18,1.33,.45,.39,.07);
      if(level===5)box(brass,0,.97,-.023,.97,.55,.56,.1)
    }
  }
  function supplies(k){
    if(k==='wrap'){
      bar(0xe1dbbb,0,0,0,.81,1.12);
      bar(white,0,.56,0,.81,.06);
      for(let i=1;i<6;i++)bar(0xbfb997,0,.592+i*.002,0,.81-i*.079,.012).material=material(i%2?0xdad6bd:0xfdfae9);
      bar(0x665747,0,.619,0,.27,.018);
      for(let i=0;i<7;i++)bar(i===5?0xceaf79:0xcac3a9,0,-.45+i*.146,0,.814,.019);
      box(white,0,0,.793,.81,1.12,.081);cross(0,0,.849,.62,green);
      box(0xefe9cd,.97,-.015,.44,1.29,1.09,.084).rotation.y=.56;
      base.rotation.set(.55,-.47,-.17);return
    }
    if(k==='drink'){
      for(const j of both){
        bar(silver,0,j*.92,0,.45,.156,'y',.41);
        bar(white,0,j,0,.43,.047)
      }
      bar(blue,0,0,0,.47,1.75);bar(teal,0,-.7,0,.483,.145);
      panel([[0,.75],[-.38,-.07],[-.066,-.07],[-.22,-.72],[.36,.17],[.08,.12]],0xfff07d,0,.02,.479,.024,.009);
      base.rotation.set(.29,-.2,-.31);return
    }
    const aid=k==='aid',tool=k==='repair',color=aid?red:tool?0xf49d22:white;
    const width=aid?1.85:2.38;
    box(black,0,0,0,width,1.53,.9,.13);
    box(color,0,.03,.12,width+.02,1.54,.86,aid?.21:.08);
    for(const j of both){
      const x=j*(width/2-.29);
      box(steel,x,.02,0,.21,1.645,1.19,.07);
      box(black,x,.44,.614,.31,.33,.14);
      box(silver,x,.43,.7,.16,.14,.051);
      for(const y of [-.62,.63])box(steel,x+.17*j,y,.55,.24,.22,.084)
    }
    if(!aid){
      box(black,0,.971,0,1.22,.16,.24,.048);
      for(const j of both)box(steel,.523*j,.85,0,.18,.39,.25)
    }
    if(tool){
      box(black,0,-.055,.594,.212,1,.08).rotation.z=-.81;
      band(black,.32,.26,.618,.182,.083);bar(black,-.32,-.365,.621,.15,.09,'z')
    }else cross(0,.021,.57,aid?.8:1.08,aid?white:red)
  }
  function cargoItem(k){
    if(k==='metal'){
      for(const j of [-1,0,1]){
        box(silver,j*.21,.26*j,0,2.14,.24,1);
        box(grey,j*.21,.26*j,.51,1.88,.14,.03)
      }
      for(const j of both)box(orange,j*.6,0,0,.219,.87,1.08);
      base.rotation.set(.51,-.52,-.08)
    }else if(k==='file'){
      box(0xa86922,0,0,0,1.72,2.01,.24);
      box(brass,-.34,1,0,.97,.25,.19);
      box(white,0,0,.129,1.62,1.94,.139);
      for(let i=0;i<6;i++)box(grey,-.18,.81-i*.176,.22,.95,.058,.042);
      box(brass,0,-.364,.29,1.81,1.295,.13);
      box(black,.38,-.4,.4,.61,.64,.11);
      band(black,.38,-.02,.4,.17,.06);bar(brass,.38,-.36,.49,.101,.04,'z');
      base.rotation.z=-.25
    }else{
      box(0x25786a,0,0,0,1.61,1.61,.19);box(black,0,0,.12,1.26,1.26,.18);
      box(silver,0,0,.25,.96,.96,.12);
      for(let i=0;i<6;i++)for(const j of both){
        box(brass,(i-2.5)*.24,j*.836,0,.12,.32,.16);
        box(brass,j*.836,(i-2.5)*.24,0,.32,.12,.16)
      }
      bar(blue,0,0,.34,.4,.14,'z');band(teal,0,0,.45,.288,.041);
      base.rotation.z=-.48
    }
  }
  function optic(k,power){
    if(k==='iron'){
      box(steel,0,-.48,0,2,.35,.96);
      for(const j of both)box(grey,j*.83,.05,0,.26,1.08,.56).rotation.z=-j*.2;
      box(white,0,-.08,.051,.163,.62,.2);box(orange,0,.27,.051,.17,.13,.21);return
    }
    if(k==='holo'){
      box(black,0,-.62,0,1.98,.63,1.39);
      for(const j of both)box(brass,.86*j,.15,0,.26,1.48,1,.1);
      box(brass,0,.8,0,1.92,.28,1,.09);
      box(0x21495b,0,.146,-.117,1.59,1.019,.086);
      band(orange,0,.16,0,.283,.046);bar(red,0,.16,0,.089,.14,'z');
      for(const j of both)bar(grey,.26*j,-.57,.694,.14,.091,'z');
      return
    }
    const dot=k==='dot',z=dot?.59:.94+power*.1,r=dot?.66:.41+power*.016;
    bar(steel,0,0,0,dot?.642:.337,z*2,'z');
    for(const j of both){
      bar(black,0,0,j*(z-.24),r,.73,'z');
      for(const v of [.06,-.034,-.44])bar(grey,0,0,j*(z+v),r+.024,.049,'z');
      box(black,0,-.35,j*z*.34,.82,.58,.24)
    }
    bar(dot?0x7f1c1c:0x15576a,0,0,z+.14,r*.82,.048,'z');
    bar(dot?0xff4f30:0x52cbe3,-r*.21,.18*r,z+.181,r*.44,.016,'z');
    bar(white,-r*.32,.32*r,z+.196,r*.16,.02,'z');
    bar(black,0,r+.02,0,.275,.28);bar(grey,0,r+.17,0,.28,.061);
    bar(black,.441,0,0,.24,.279,'x');bar(grey,.58,0,0,.201,.071,'x');
    const mark=dot?red:({2:teal,3:blue,4:brass,6:orange,8:red})[power];
    bar(mark,0,0,z-.19,r+.021,.117,'z');
    if(power>=4)bar(mark,0,0,-z+.24,r+.021,.088,'z');
    box(grey,0,-.672,0,.91,.184,z*1.34);
    base.rotation.set(.27,dot?-.52:-1.04,-.09)
  }
  function fitting(k,slot){
    if(slot==='skin'){
      const camo=k==='camo';
      bar(black,0,0,0,.513,1.39);bar(silver,0,.72,0,.48,.21,'y',.3);
      bar(red,0,.93,0,.17,.27);bar(silver,0,-.72,0,.534,.071);
      bar(camo?0x507761:k==='wear'?0xad8b67:orange,0,0,0,.52,1.22);
      if(camo)for(let i=0;i<7;i++)
        box(i%2?black:0x9ab7a3,sin(4*i)*.225,-.44+i*.14,.5,.393,.161,.023);
      if(k==='wear')for(let j=0;j<3;j++)box(steel,.14*(j-1),0,.518,.047,.86,.012).rotation.z=-.374;
      base.rotation.z=-.29
    }else if(slot==='muzzle'||slot==='rail'){
      const can=k==='suppress',light=k==='lamp',laser=k==='laser',brake=k==='brake',r=can?.282:.398,h=can?2.7:1.71;
      bar(brake?grey:steel,0,0,0,r,h,'z');
      for(let j=0;j<6;j++)bar(black,0,0,-h/2+.084+j*.135,r+.023,.056,'z');
      if(light||laser)box(black,0,-r,-.09,.881,.28,1.22);
      if(brake||k==='hider')for(let j=0;j<(brake?3:1);j++)
        box(black,r-.028,0,.123+j*.24,.062,.391,brake?.148:.73);
      const head=light?.56:r+.019;
      bar(black,0,0,h/2,head,.35,'z');
      bar(light?teal:laser?red:brake?brass:silver,0,0,h/2-.131,head+.013,.068,'z');
      bar(light?white:laser?red:0x05080b,0,0,h/2+.183,head*.74,.034,'z');
      band(silver,0,0,h/2+.2,head*.84,.034);
      if(laser)bar(white,0,0,h/2+.21,.102,.04,'z');
      base.rotation.set(.53,-1.03,0)
    }else if(slot==='grip'){
      const angle=k==='angle',slim=k==='slim';
      box(black,0,.75,0,1.53,.291,.69);
      const handle=new T.Group(),parent=base;base.add(handle);base=handle;
      const w=slim?.45:.686;
      box(slim?grey:angle?brass:steel,0,0,0,w,1.61,.55,.1);
      for(let j=0;j<5;j++)box(black,0,-.54+j*.241,.26,w-.04,.071,.08);
      box(black,0,-.78,0,w+.08,.14,.57);
      handle.rotation.z=angle?.65:slim?-.28:0;
      base=parent
    }else if(slot==='magazine'){
      const quick=k!=='extended',h=k==='quick'?1.26:1.94;
      box(steel,0,0,0,1,h,.51,.078);
      for(let j=0;j<3;j++)box(black,(j-1)*.274,-.126,.245,.126,h*.63,.06);
      box(grey,0,h/2-.128,0,1.02,.27,.538);
      bar(brass,0,h/2+.028,0,.122,.866,'x');
      box(quick?orange:grey,0,-h/2,0,1.2,.215,.642);
      if(quick)band(orange,0,-h/2-.171,0,.236,.081);
      if(k==='combo')box(orange,0,.125,.269,1,.146,.082);
      base.rotation.z=.351
    }else{
      bar(grey,0,.263,0,.219,2.5,'x');
      box(black,1.07,0,0,.27,1.474,.681,.05);
      box(k==='fixed'?brass:steel,.354,.335,0,1.57,.56,.66,.091);
      box(grey,.351,-.34,0,1.46,.23,.57).rotation.z=-.391;
      if(k!=='lightstock')box(steel,.53,-.042,0,.9,.673,.42);
      if(k==='tacstock')box(orange,.496,.625,0,1.31,.218,.713)
    }
  }
  for(const [key,i] of itemTiles){
    const d=catalog[key];
    base=new T.Group();base.rotation.set(.25,-.407,-.06);
    if(d.kind==='gun'){
      const gun=rig.weapon(d.gun).g.clone();gun.visible=true;
      base.add(gun);base.rotation.set(.11,1.39,-.025,'YXZ')
    }else if(d.kind==='ammo')ammo(key);
    else if(d.kind==='med')supplies(key);
    else if(d.kind==='trade')cargoItem(key);
    else if(d.slot==='sight')optic(key,d.power);
    else if(d.slot)fitting(key,d.slot);
    else armor(d);
    stage.add(base);
    const bounds=new T.Box3().setFromObject(base,true),extent=bounds.getSize(new V());
    base.position.sub(bounds.getCenter(new V()));
    cam.zoom=min(4/extent.x,2/extent.y)*.935;cam.updateProjectionMatrix();
    renderer.render(stage,cam);
    ctx.drawImage(renderer.domElement,i%8*size,floor(i/8)*height,size,height);
    stage.remove(base)
  }
  return atlas.toDataURL('image/webp',.95)
}
