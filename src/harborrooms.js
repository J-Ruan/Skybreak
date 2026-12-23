// The four satellite views borrow the live renderer. No extra GL contexts,
// hidden render loops, background simulation or saved state. All assembly
// happens on the decoration RNG. Only one room is resident at a time.
const harborRooms=(()=>{
  const {batch,flare,trunk,placard,crane,cableBridge}=portStudio;
  const ink=0x101920,black=0x090e14,iron=0x3d4853,steel=0x6c7176,silver=0xafbac1,
    khaki=0x56543d,mustard=0xb0793b,copper=0xb35226,white=0xe4ecdc,amber=0xffb461,
    ice=0xccedfa,orange=0xed6a23,canvas=0x323d46;
  let room,sign='',pose=0,deal=-100,chapter=1,last=0,fence,dirty=true;
  // An opaque, full-resolution color+depth surface for asynchronous
  // presentation. Avoid the browser blocking dispatch on a half-rendered
  // canvas. There is at most one submitted frame, shared by all rooms.
  let surface,ready=false;
  function freeSurface(){
    if(!surface)return;
    const {gl,fbo,depth,colour}=surface;
    gl.deleteFramebuffer(fbo);gl.deleteRenderbuffer(depth);gl.deleteRenderbuffer(colour);
    surface=null;ready=false
  }
  function acquire(gl){
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
    if(surface&&(surface.w!==w||surface.h!==h||surface.gl!==gl))freeSurface();
    if(surface)return surface;
    if(!w||!h||w*h>2800000||!gl.fenceSync||!gl.blitFramebuffer||gl.getContextAttributes()?.antialias)return null;
    const fbo=gl.createFramebuffer();
    if(!fbo)return null;
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    function attach(point,fmt){
      const b=gl.createRenderbuffer();
      if(!b)return null;
      gl.bindRenderbuffer(gl.RENDERBUFFER,b);
      gl.renderbufferStorage(gl.RENDERBUFFER,fmt,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,point,gl.RENDERBUFFER,b);
      return b
    }
    const colour=attach(gl.COLOR_ATTACHMENT0,gl.RGBA8);
    const depth=attach(gl.DEPTH_ATTACHMENT,gl.DEPTH_COMPONENT24);
    surface={gl,w,h,fbo,colour,depth};
    const ok=colour&&depth&&gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    if(!ok)freeSurface();
    return surface
  }
  function present(){
    const {gl,w,h,fbo}=surface;ready=false;
    if(w!==gl.drawingBufferWidth||h!==gl.drawingBufferHeight){freeSurface();dirty=true;return}
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,fbo);
    gl.blitFramebuffer(0,0,w,h,0,0,w,h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
    if(document.body.dataset.station!==room.key)document.body.dataset.station=room.key
  }
  function view(){
    if(!modal.open||state!=='menu'||$('#rack').open||!display||!bayLight||!glyph)return '';
    if(panel==='depot'){
      const root=$('.depot');
      return !root?'':root.dataset.shop==='yes'?'shop':'case/'+(root.dataset.item||'')
    }
    if(panel==='archive'&&$('.files7[data-tab="1"]'))return 'casefile/'+chapter;
    if(panel==='outfit')return 'port/'+portUI.outlook().initial;
    return ''
  }
  let pending=0,exposed=false;
  function update(now){
    if(!modal.open){if(room||pending||exposed)release();return}
    if(!exposed){
      // The dialog can take input immediately. Give its first frame
      // presentation priority before compiling any workshop shaders.
      exposed=true;return
    }
    if(!window.requestIdleCallback)return frame(now);
    if(!pending&&!document.hidden)pending=requestIdleCallback(()=>{
      pending=0;
      // An expired idle callback can run while a tap is in flight. Leave
      // the room dirty until release so its first build uses the right
      // inventory, chapter or weather. No stale input or duplicate scenes.
      if(modal.querySelector('button:active,summary:active')||
         navigator.scheduling?.isInputPending?.())return;
      frame(performance.now())
    },{timeout:125})
  }
  function release(){
    exposed=false;
    if(pending){cancelIdleCallback(pending);pending=0}
    if(fence){display?.getContext().deleteSync(fence);fence=null}
    freeSurface();
    if(!room)return;
    const used=new Set(),saved=new Set(portraits.maps.values());
    // Clear Three's list for the outgoing view without purging shared programs.
    const list=display.renderLists?.get(room.scene,0);list?.init();list?.finish();
    room.scene.traverse(o=>{
      for(let n=o;n;n=n.parent)if(n.userData.sharedRack)return;
      if(o.isMesh||o.isPoints||o.isLine)used.add(o.geometry);
      const m=o.material;
      if(!m||m===portStudio.stock())return;
      used.add(m);
      if(m.map&&m.map!==glyph&&!saved.has(m.map))used.add(m.map)
    });
    for(const g of used)g.dispose();
    room=null;sign='';delete document.body.dataset.station
  }
  const unit=(x,y,z)=>new V(x,y,z);
  function build(name){
    const [key,detail]=name.split('/');
    const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.012,220);
    scene.environment=bayLight.sky.parent?.environment||harborScene?.environment||lobby.view?.bay.environment;
    scene.background=new T.Color(0x152436);
    scene.add(new T.HemisphereLight(0xe1efff,0x98734f,1.35));
    for(const [x,y,z,c,power] of [[2,3,4,0xffd7a8,2.39],[-4,3,-2,0xffa85f,4.13],[-4,2,2,0x96cffd,1.14]]){
      const light=new T.DirectionalLight(c,power);light.position.set(x,y,z);scene.add(light)
    }
    const root=new T.Group();scene.add(root);
    let look=unit(0,.45,0),origin=unit(0,1.01,1.94),ox=.736,animate=()=>{},span=.56;
    if(key==='port'){
      animate=approach(root,detail);
      origin=unit(14,8,22);look=unit(-1.5,3.1,-4);ox=.339;span=.52;cam.fov=47
    }else if(key==='shop'){
      animate=trader(root);
      origin=unit(-.067,1.43,1.82);look=unit(.03,1.31,0);ox=.187;span=.55
    }else if(key==='casefile'){
      animate=chart(root,+detail);
      origin=unit(.73,.73,1.74);look=unit(-.13,.221,-.08);ox=.666;span=.47;cam.fov=35
    }else{
      animate=supply(root,detail);
      origin=unit(.67,1.154,2.36);look=unit(-.031,.463,-.03);ox=.75;span=.502;cam.fov=38
    }
    cam.position.copy(origin);cam.lookAt(look);
    return {scene,cam,key,draw(now){
      const small=W<820||H<=540,portrait=W/H<1.04;
      const reduced=pref.reduced;
      const center=portrait?.5:small?key==='shop'?.145:ox<.5?.218:.828:ox;
      cam.clearViewOffset();cam.aspect=W/H;
      cam.zoom=portrait?(key==='port'?.63:clamp(.301*W/H,.21,.31)):min(1.13,max(.57,(W/H)*span))*(small&&key!=='port'?.72:1);
      cam.updateProjectionMatrix();
      cam.setViewOffset(W,H,W*(.5-center),portrait?H*(key==='casefile'?.19:key==='port'?.395:.374):small?-H*.03:H*(key==='case'?.061:0),W,H);
      animate(reduced?1.91:now*.001,reduced);
      root.rotation.y=reduced?0:.023*sin(now*.00033)+.063*pose;
      display.clear();display.render(scene,cam)
    }}
  }
  function frame(now){
    if(!room&&!modal.open)return;
    const name=view();
    if(name!==sign)release();
    if(!name||document.hidden||display.getContext().isContextLost())return;
    if(!room){
      exposed=true;room=sceneryObjects(()=>build(name));sign=name;dirty=true;pose=0;
      if(portraits.pending.size){
        const actual=room;
        portraits.ready().then(()=>{if(room===actual)dirty=true},()=>{})
      }
    }
    if(!ready&&!dirty&&(pref.reduced||now-last<40))return;
    const gl=display.getContext();
    if(gl.isContextLost())return;
    if(fence){
      if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return;
      gl.deleteSync(fence);fence=null
    }
    if(ready){present();return}
    display.setRenderTarget(null);
    const target=acquire(gl);
    if(target)gl.bindFramebuffer(gl.FRAMEBUFFER,target.fbo);
    try{room.draw(now)}finally{if(target)gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
    last=now;dirty=false;
    if(gl.fenceSync)fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    if(target){ready=true;gl.flush()}
    else if(document.body.dataset.station!==room.key)document.body.dataset.station=room.key
  }
  window.addEventListener('pointermove',e=>{if(room&&!pref.reduced)pose=clamp(e.clientX/W*2-1,-1,1)},{passive:true});
  window.addEventListener('resize',()=>dirty=true);
  cv.addEventListener('webglcontextlost',()=>{
    // The driver owns the lost GPU allocations. Release the room before
    // Three recreates its property lists, never delete old syncs on restore.
    fence=surface=null;ready=false;release()
  });
  function windowBay(root,market=false){
    const windowPlane=new T.Mesh(new T.PlaneGeometry(9,4),new T.ShaderMaterial({
      uniforms:{sky:{value:bayLight.uniforms.pano.value},grit:{value:bayLight.uniforms.dust.value},t:{value:0},
        exposure:{value:new T.Vector3(...(market?[.62,.70,.78]:[.87,.87,.94]))}},
      vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 u;uniform sampler2D sky,grit;uniform float t;uniform vec3 exposure;
      void main(){
        vec2 uv=u*vec2(1.,.47)+vec2(-.11,.34);
        float glass=texture2D(grit,u*vec2(6.,2.)+vec2(.0,t*.009)).r;
        vec2 q=u*vec2(225.,69.);
        vec2 pane=floor(q);
        float bead=fract(52.982*fract(dot(pane,vec2(.06711,.005838))));
        vec2 delta=fract(q)-vec2(.25+.46*bead,.39+.17*sin(17.*bead));
        delta.y*=.58;
        float film=(1.-smoothstep(.032,.141,length(delta)))*smoothstep(.65,.91,bead);
        float path=exp(-46.*abs(delta.x))*smoothstep(.04,.17,delta.y)*bead;
        vec3 c=texture2D(sky,uv+glass*.009+film*delta*.25).rgb;
        c=mix(c,c*vec3(.56,.67,.81),.34*film+.24*path);
        c+=vec3(.74,.88,1.)*(.22*path+film*smoothstep(-.04,.05,-delta.y)*.39);
        float port=u.y-.41;
        c=mix(c,vec3(.23,.29,.355)+.13*glass,1.-smoothstep(-.03,.04,port));
        gl_FragColor=vec4(c*exposure,1.);
      }`
    }));
    windowPlane.scale.x=1.51;windowPlane.position.set(0,1.59,-4);root.add(windowPlane);
    batch(root,'Pier B • glazing and berth',b=>{
      const {box,rod}=b;
      cableBridge(b,.047,.84,-3.61,.078);
      for(let j=0;j<3;j++)crane(b,.85-j*1.87,.073,-3.31,.099);
      for(let j=-24;j<24;j++){
        const y=.21+.145*portRand(561,j);
        box(j*.156,y,-3.47,.15,y*2,.144,iron);
        for(let k=0;k<4;k++)box(j*.156+(k%2)*.053,y*(1.12+.18*k),-3.39,.018,.019,.017,k%2?ice:amber,-1)
      }
      box(0,.091,-1.84,6,.279,.23,ink);
      for(let j=-4;j<5;j++){
        box(.872*j,1.31,-1.99,.051,3.37,.098,iron);
        box(.872*j-.018,1.31,-1.92,.009,3.37,.021,steel)
      }
      for(let j=0;j<4;j++)box(0,.132+j*.664,-1.93,7,.051,.065,ink);
      for(let j=0;j<6;j++){
        const x=market?-1.05:1.32;
        box(x,j*.492,-1.19,.937,.042,.742,iron);
        for(let i=0;i<3;i++)box(x-.39+i*.29,j*.492+.189,-1.18,.263,.33,.54,(j+i)%2?0x564e42:0x293746);
        for(const k of [-1,1])box(x+.483*k,1.53,-.801,.049,3,.054,ink)
      }
      for(let j=0;j<480;j++){
        const x=portRand(j,784)*5-2.5,y=portRand(j,983)*2.9;
        const h=.002+.006*portRand(j,55)**4;
        box(x,y,-1.95,.0026,h,.001,j%2?0xdfc9b3:0x96b2bf,-1)
      }
      for(let i=0;i<5;i++)rod([-1.5,2.14+i*.051,-1.6],[1.5,2.14+i*.051,-1.6],.019,i%2?iron:ink)
    });
    for(let j=0;j<14;j++)flare(root,1.9-3.8*portRand(441,j),.477+.18*portRand(188,j),-2.42,.108,.12,j%2?0xffac53:ice,.42);
    return t=>windowPlane.material.uniforms.t.value=t
  }
  function lamp(b,x,y,z,scale=1){
    const {rod,oval}=b;
    rod([x,y+scale*.085,z],[x,y+scale*.91,z],.012*scale,black);
    oval(x,y+.073*scale,z,.149*scale,.064*scale,.149*scale,iron,.75);
    oval(x,y+.031*scale,z,.151*scale,.022*scale,.151*scale,amber,-1);
    oval(x,y,z,.058*scale,.079*scale,.058*scale,0xffdec3,-1);
    for(let k=0;k<=6;k++){
      const a=k*tau/7;
      rod([x+.081*scale*cos(a),y+.043*scale,z+.081*scale*sin(a)],[x+.059*scale*cos(a),y-.069*scale,z+.059*scale*sin(a)],.0041*scale,iron)
    }
  }
  function medicine(b,x,y,z,size,opened){
    b.at(x,y,z,0,.12,0,()=>{
      const {box,oval,wire}=b;
      const cloth=opened?0xa92c27:khaki;
      box(0,0,0,size,.62*size,.45*size,cloth,.17);
      for(let k of [-1,1]){
        oval(k*.492*size,0,0,.117*size,.309*size,.226*size,cloth,.23);
        box(k*.44*size,.146*size,.241*size,.037*size,.226*size,.019*size,ink);
        for(let j=-5;j<=5;j++)box(j*size*.075,k*.256*size,.229*size,.039*size,.006*size,.007*size,0xd8bf94,.13);
        box(.36*k*size,0,.022*size,.059*size,.657*size,.46*size,0x343829,.14)
      }
      box(0,.257*size,0,1.053*size,.052*size,.487*size,ink,.372);
      wire([[-.18*size,.25*size,0],[-.146*size,.42*size,0],[.101*size,.42*size,0],[.19*size,.24*size,0]],.026*size,khaki);
      for(let k=0;k<2;k++)box(0,.008*size,.237*size,(k?.084:.291)*size,(k?.297:.086)*size,.02*size,white,.18);
      box(.438*size,.16*size,.25*size,.035*size,.18*size,.037*size,orange)
    })
  }
  function shadow(root,x,y,z,w,d,opacity=.92){
    const pad=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:glyph,color:0x03070a,transparent:true,depthWrite:false,opacity}));
    pad.rotation.x=-PI/2;pad.position.set(x,y,z);root.add(pad)
  }
  function supply(root,token){
    const [id,pid]=token.split(':');
    const row=pid&&[...manifest.data.stock,...manifest.data.inbox].find(o=>o.pid===pid);
    shadow(root,0,.009,0,2.2,1.6);
    if(id)shadow(root,0,.267,-.017,1.32,.739);
    const animate=windowBay(root);
    batch(root,'Cargo • hinged hard case',b=>{
      const {box,rod,at}=b;
      box(0,-.09,0,6,.14,2.17,iron,.67);
      trunk(b,0,0,0,1.197,.22,.867,0x273344,true);
      at(0,.58,-.551,-.31,0,0,()=>{
        box(0,0,0,1.208,.783,.076,ink);
        box(0,0,.045,1.151,.704,.052,0x1a2229,.09);
        for(let j=0;j<31;j++)box((j-15)*.035,0,.086,.027,.649,.027,0x151c21,.06,0,.634);
        for(const k of [-1,1]){
          box(k*.57,0,.07,.041,.749,.125,iron);
          box(k*.46,.401,0,.137,.031,.112,steel);
          box(k*.46,-.338,.078,.142,.096,.11,steel)
        }
      });
      for(let i=0;i<7;i++)box(-.491+i*.163,.234,.223,.025,.04,.265,0x19222e,.18);
      for(const k of [-1,1])box(.531*k,.246,0,.051,.067,.819,iron);
      lamp(b,-.89,1.28,-.83,1.1);
      trunk(b,-1.03,.01,-.781,.697,.518,.661)
    });
    flare(root,-.89,1.291,-.83,.721,.621,0xffb26c,.63);
    if(!id)return animate;
    const kind=catalog[id]?.kind;
    batch(root,'Inspected • '+id,b=>{
      const {box,rod,oval}=b;
      if(id==='drink'){
        for(let j=-1;j<=1;j++){
          const x=j*.172;
          rod([x,.254,-.036],[x,.507,-.036],.073,0x2b4a8a,.81);
          for(const y of [.258,.504])rod([x,y-.011,-.036],[x,y+.011,-.036],.068,silver,.92);
          box(x,.384,.037,.039,.137,.009,0xffcf36,.42,0,0,-.41)
        }
      }else if(kind==='med'){
        medicine(b,0,.424,-.19,.522,true);
        for(let j=0;j<2;j++){
          rod([-.33+j*.22,.308,.017],[-.33+j*.22,.308,.216],.08,white);
          for(let i=0;i<18;i++)rod([-.33+j*.22,.308,.02+i*.01],[-.33+j*.22,.308,.023+i*.01],.081,0xb8b2a7)
        }
      }else if(kind==='ammo'){
        box(0,.334,-.18,.527,.185,.248,khaki);
        for(let j=0;j<14;j++){
          const x=-.258+j*.039;
          rod([x,.311,.237],[x,.311,.107],.017,mustard,.85);
          rod([x,.311,.107],[x,.311,.053],.013,copper,.72)
        }
      }else if(['body','head','plate'].includes(kind)){
        oval(.145,.329,-.129,.232,.161,.263,khaki,.29);
        box(.16,.327,.13,.113,.078,.06,ink);
        box(-.236,.322,0,.278,.15,.441,0x354238,.24);
        for(let i=0;i<7;i++)box(-.236,.402,-.17+i*.055,.291,.02,.029,0x596147,.17)
      }else if(kind==='gun'){
        // Stock weapons use the same fabricated receiver and saved fittings.
        // Attached externally so their shared materials are never disposed.
      }else{
        box(-.128,.329,-.14,.443,.152,.335,iron);
        for(let j=0;j<8;j++)box(-.31+.05*j,.408,-.14,.027,.016,.29,j%2?mustard:steel);
        rod([.04,.36,.15],[.37,.36,.15],.093,ink);
        for(let j of [0,1,5,6])rod([.038+.051*j,.36,.15],[.055+.051*j,.36,.15],.104,iron);
        rod([.361,.36,.15],[.372,.36,.15],.079,0x317fa1)
      }
    });
    if(kind==='gun'){
      const piece=rig.carryModel(catalog[id].gun,row?.mods?configOf(row):{});piece.userData.sharedRack=true;
      piece.rotation.set(0,-PI/2,-.06);piece.updateMatrixWorld(true);
      const bounds=new T.Box3().setFromObject(piece),scale=.942/bounds.getSize(new V()).x;
      piece.scale.multiplyScalar(scale);piece.position.copy(bounds.getCenter(new V())).multiplyScalar(-scale);
      piece.position.y+=.421;root.add(piece)
    }
    return animate
  }
  function trader(root){
    const pane=windowBay(root,true);
    const body=new T.Group(),head=new T.Group(),arm=new T.Group();
    root.add(body);body.add(head,arm);
    const cloth=0x202f42,blue=0x172231,seam=0x404956;
    body.position.set(0,1.03,0);body.rotation.y=.43;
    head.position.set(0,.48,.062);
    const express=portraits.create(head,3);
    // The shopkeeper shares the original male facial topology, but has a
    // broader jaw, grey whiskers, sun-weathered skin and a knitted cap.
    head.scale.set(1.052,1.021,1.046);
    for(const mesh of head.children){
      if(mesh.material?.userData?.beard){
        mesh.material.color.multiply(new T.Color(0xffeee1));
        mesh.material.userData.beard=1.28
      }
    }
    batch(head,'Piermaster • watch cap',({oval,rod,wire,box})=>{
      for(const y of [.024,.031,.082,.087]){
        const seam=Array.from({length:29},(_,j)=>[.119*cos(j*tau/28),y,.129*sin(j*tau/28)-.003]);
        wire(seam,.0019,0x41505b,.23)
      }
      box(.046,.055,.117,.028,.033,.006,0xaf6039,.18,0,.42);
      box(.047,.055,.121,.015,.003,.003,0xefb070,.2,0,.42);
      oval(0,.096,-.008,.113,.087,.129,0x162232,.13);
      rod([0,.02,.001],[0,.089,.001],.117,blue,.151);
      for(let j=0;j<75;j++){
        const a=j*tau/75;
        const pt=(r,y)=>[cos(a)*r,y,-.003+sin(a)*r*1.09];
        rod(pt(.117,.023),pt(.116,.085),.0044,j%2?0x273443:0x1e2935,.12);
        if(j%3===1)wire([pt(.107,.085),pt(.097,.123),pt(.067,.154),pt(.007,.179)],.0017,0x334152)
      }
      for(const k of [-1,1]){
        oval(.082*k,.009,-.016,.011,.051,.064,0x494037,.13);
        oval(.081*k,-.022,.006,.016,.036,.018,0xbd896a,.11)
      }
    });
    batch(body,'Piermaster • canvas overalls',({oval,rod,box,wire,at})=>{
      oval(0,.142,0,.247,.353,.157,cloth,.15);
      rod([0,.29,.033],[0,.419,.055],.073,0xa77854,.14);
      for(const k of [-1,1]){
        oval(.214*k,.231,-.008,.106,.12,.138,cloth,.14);
        at(.089*k,.308,.048,.171,0,.44*k,()=>box(0,0,0,.081,.17,.161,blue,.13));
        const loop=[[.156*k,.311,-.051],[.16*k,.328,.052],[.14*k,.248,.143],[.137*k,.016,.157]];
        wire(loop,.023,0xe2763a,.23);
        for(const t of [-1,1])wire(loop.map(([x,y,z])=>[x+.019*t,y,z+.011]),.004,0x512b19,.24);
        box(.141*k,.207,.161,.067,.044,.035,steel);
        box(.141*k,.207,.181,.049,.024,.013,black);
        wire([[.073*k,.344,.117],[.021*k,.246,.143],[.006*k,.121,.167],[.005*k,-.096,.158]],.008,ink);
        for(let j=0;j<7;j++)rod([k*.194,.058+j*.012,.108],[k*.231,.078+j*.012,.099],.003,seam)
      }
      for(let j=0;j<17;j++){
        const x=.002+.002*(j%2);
        box(x,.217-.011*j,.165,.013,.004,.007,steel);
        for(const k of [-1,1])box(.137*k,.288-.014*j,.18,.003,.008,.002,0xf9c587)
      }
      for(let j=0;j<8;j++){
        for(const k of [-1,1])wire([[k*.254,.21-.017*j,.116],[k*.204,.185-.014*j,.153],[k*.187,.137-.012*j,.192]],.005,0x374052,.16)
      }
      oval(-.26,.115,.146,.103,.117,.237,cloth,.13);
      rod([-.26,.087,.279],[-.009,.049,.367],.081,cloth,.17);
      rod([-.068,.056,.346],[-.012,.052,.363],.077,blue,.12);
      oval(.047,.034,.341,.095,.046,.054,0xac7457,.17);
      oval(.224,.137,.088,.107,.171,.135,cloth,.13)
    });
    arm.position.set(.24,.098,.146);
    batch(arm,'Receipt hand',({rod,oval})=>{
      rod([0,0,0],[-.061,-.022,.181],.079,cloth,.196);
      rod([-.048,-.024,.142],[-.074,-.022,.187],.079,blue,.14);
      oval(-.117,-.021,.177,.083,.045,.058,0xb07b5e,.13);
      for(let j=0;j<4;j++)oval(-.161,-.021-j*.003,.144+j*.021,.054-j*.004,.014,.012,0xc58d67,.19)
    });
    batch(root,'Market counter • radio and balance',b=>{
      const {rod,box,oval}=b;
      box(0,.924,.43,3,.142,.461,0x574130,.19);
      for(let j=0;j<7;j++)box(0,.998,.22+j*.069,2.61,.011,.004,ink);
      trunk(b,-.198,1,.482,.393,.118,.271,0x3c3a2b);
      lamp(b,.322,1.786,-.049,.77);
      box(.298,1.08,.491,.226,.152,.145,ink,.32);
      for(let j=0;j<12;j++)box(.211+j*.011,1.081,.568,.006,.087,.008,steel);
      for(let j=0;j<2;j++)rod([.369,1.062+j*.049,.569],[.369,1.062+j*.049,.585],.018,steel);
      rod([.389,1.117,.465],[.412,1.32,.462],.005,ink);
      rod([-.294,1.132,.492],[-.294,1.325,.492],.024,iron);
      oval(-.294,1.338,.492,.149,.029,.11,steel,.79);
      rod([-.294,1.211,.512],[-.294,1.211,.584],.091,iron);
      rod([-.294,1.211,.58],[-.294,1.211,.591],.073,white);
      rod([-.294,1.211,.592],[-.31,1.26,.593],.003,ink)
    });
    shadow(root,-.199,1.005,.473,.661,.39);
    shadow(root,.295,1.005,.472,.451,.283);
    shadow(root,.041,1.008,.318,.89,.47,.68);
    flare(root,.319,1.763,.002,.44,.44,amber,.55);
    return (t,reduced)=>{
      pane(t);
      const signOff=reduced?0:sin(PI*clamp((t-deal)/1.16))**2;
      express(t,.015,.11);head.rotation.set(-.063+.032*cos(t*.83)+signOff*.214,-.447+.067*sin(t*.67),-.047);
      body.position.y=1.03+.003*cos(t*2.17);arm.rotation.x=.103+.036*sin(t*.92)-signOff*.471
    }
  }
  function chart(root,n){
    const pane=windowBay(root);
    shadow(root,0,.008,-.03,1.34,.793);
    const map=canvasMap(1536,1024,(c,w,h)=>{
      c.fillStyle='#273e4b';c.fillRect(0,0,w,h);
      c.drawImage($('#grit'),0,0,w,h);c.fillStyle='#102a3dcc';c.fillRect(0,0,w,h);
      for(let i=0;i<18;i++){
        c.save();c.translate(portRand(612,i)*w,portRand(725,i)*h);
        c.rotate(PI*portRand(441,i));
        for(let j=0;j<13;j++){
          c.beginPath();
          for(let k=0;k<121;k++){
            const a=k*PI/60,r=1.28+portRand(i,k)*.421+.33*sin(6*a)+.24*cos(a*3);
            c.lineTo((176-12*j)*r*cos(a),(55-4*j)*r*sin(a))
          }
          c.closePath();c.strokeStyle='#ddba828a';c.stroke();
          if(!j){c.fillStyle='#92856b5c';c.fill()}
        }
        c.restore()
      }
      c.strokeStyle='#efefcf54';
      c.lineWidth=1.2;
      for(let j=0;j<31;j++){
        c.strokeRect(0,0,58*j,h);c.strokeRect(0,0,w,58*j);
        c.fillStyle='#ffffdb83';c.font='13px monospace';c.fillText('Y-'+(330+j),36+j*58,288)
      }
      c.strokeStyle='#ff8b53';c.lineWidth=3;c.setLineDash([12,8]);c.beginPath();
      c.moveTo(170,912);c.lineTo(671,519);c.lineTo(947,633);c.stroke()
    });
    const sheet=new T.Mesh(new T.PlaneGeometry(2.38,1.653),new T.MeshBasicMaterial({map}));
    sheet.rotation.x=-PI/2;sheet.position.y=.004;root.add(sheet);
    // Paper prints sit on the chart, behind the recorder. Draw a local
    // emulsion with labelled evidence instead of magnifying the HUD.
    for(let k=0;k<2;k++){
      const print=canvasMap(384,240,(c,w,h)=>{
        c.fillStyle='#e3d4b9';c.fillRect(0,0,w,h);
        const sky=c.createLinearGradient(0,0,0,h);
        sky.addColorStop(0,'#49515c');sky.addColorStop(.63,'#cfb99c');sky.addColorStop(1,'#615952');
        c.fillStyle=sky;c.fillRect(10,10,364,194);c.save();c.beginPath();c.rect(10,10,364,194);c.clip();
        for(let layer=0;layer<3;layer++){
          c.fillStyle=['#747370','#514f49','#383b3c'][layer];c.beginPath();c.moveTo(0,h);
          for(let j=0;j<31;j++)c.lineTo(13*j,141+layer*24+17*sin(j*.46+layer*1.6)+11*portRand(23+layer,j));
          c.lineTo(w,h);c.fill()
        }
        c.fillStyle='#17202b';c.strokeStyle='#17202b';
        if(k){
          for(let j=0;j<3;j++){
            c.save();c.translate(59+112*j,148);c.scale(1-j*.11,1-j*.11);
            c.fillRect(0,-92,7,142);c.fillRect(26,-92,5,142);c.fillRect(-14,-92,112,6);
            c.lineWidth=3;c.beginPath();c.moveTo(-8,-91);c.lineTo(14,-125);c.lineTo(90,-92);
            c.moveTo(81,-88);c.lineTo(81,-33);c.stroke();c.restore()
          }
          for(let j=0;j<6;j++)for(let i=0;i<=j%3;i++){
            c.fillStyle=['#433938','#686c6a','#25323d'][(i+j)%3];
            c.fillRect(16+59*j,192-19*i,57,18)
          }
        }else{
          c.translate(199,103);c.rotate(-.085);
          c.beginPath();c.moveTo(-129,0);
          for(const [x,y] of [[-119,-9],[-101,-15],[-24,-14],[46,-44],[66,-44],[3,-13],[89,-9],[123,-49],[136,-49],[131,0],[77,6],[-1,14],[62,58],[33,58],[-56,13],[-104,12]])c.lineTo(x,y);
          c.fill();c.fillStyle='#abaeaa';c.fillRect(-106,-10,18,4);
          c.fillStyle='#171c22';c.lineWidth=3;
          for(let j=0;j<2;j++){
            const x=-43+j*37;c.fillRect(x,18+j*16,27,10);c.fillRect(x-1,8+j*16,2,32)
          }
        }
        c.restore();
        for(let j=0;j<2350;j++){
          c.fillStyle=j%2?'#f0c99538':'#080d1121';c.fillRect(portRand(611,j)*w,portRand(731,j)*h,2,1)
        }
        c.fillStyle='#4d4136';c.font='bold 15px monospace';c.fillText((k?'QUAY':'FLIGHT')+'    /    0'+n+'    '+(k?'B':'A'),15,227)
      });
      const card=new T.Mesh(new T.PlaneGeometry(.398,.249),new T.MeshBasicMaterial({map:print}));
      card.position.set(k?.013:-.558,.012,k?.411:-.082);
      card.rotation.set(-PI/2,k?-.38:.36,0,'YXZ');root.add(card)
    }
    batch(root,'Signal desk • chapter '+n,b=>{
      const {box,oval,rod,at}=b;
      box(0,-.062,0,3.6,.12,1.9,0x694e37);
      rod([-.66,0,-.39],[-.66,.03,-.39],.161,iron);
      rod([-.66,.03,-.39],[-.66,.71,-.39],.017,steel);
      rod([-.66,.71,-.39],[-.44,.62,-.31],.022,steel);
      lamp(b,-.44,.477,-.31,1.03);
      rod([-.206,.031,.537],[.392,.026,.31],.012,0xb47e36);
      rod([-.205,.026,.537],[-.242,.026,.554],.007,ink);
      if(n===1||n===4){
        const paint=n===1?0xcd4f18:0x64533c;
        at(0,.156,-.053,0,.08,0,()=>{
          box(0,0,0,.63,.281,.338,paint,.6);
          box(0,.042,.17,.412,.112,.009,0xb84a11);
          box(0,.143,0,.391,.007,.264,0x722b15,.57);
          box(0,.148,0,.375,.005,.251,paint,.43);
          for(let i=0;i<23;i++){
            const x=portRand(i,716)*.347-.174,z=portRand(i,754)*.221-.111;
            box(x,.151,z,.002+portRand(i,712)*.024,.001,.0014,i%3?0x61372a:steel,.77,0,i*.722);
            box(x,-.064+.041*portRand(i,904),.169,.012,.002,.001,0x4d301e,.45,0,0,i*.429)
          }
          for(let k of [-1,1])for(let j of [-1,1]){
            rod([k*.173,.15,j*.108],[k*.173,.155,j*.108],.007,steel,.86);
            rod([k*.173,.15,j*.108],[k*.173,.157,j*.108],.003,ink,.4)
          }
          for(const k of [-1,1])for(let j=0;j<13;j++){
            box(k*.201,-.094+j*.014,.171,.014,.007,.002,0x542a18)
          }
          for(let i=0;i<4;i++)box(.036*i-.07,-.092,.173,.029,.009,.006,silver);
          for(const k of [-1,1]){
            box(k*.288,0,0,.019,.307,.355,iron);
            box(k*.319,0,0,.018,.268,.322,ink);
            for(const l of [-1,1]){
              box(k*.247,l*.134,0,.073,.031,.343,paint);
              for(let j=0;j<4;j++)rod([k*.248,l*.153,j*.086-.123],[k*.248,l*.166,j*.086-.123],.011,steel)
            }
            b.wire([[k*.31,.094,.143],[k*.377,.079,.132],[k*.374,-.082,.132],[k*.31,-.104,.143]],.013,paint)
          }
          for(let j=-1;j<=1;j++)box(.123*j,.04,.181,.062,.078,.006,white,.19,0,0,-.57);
          for(let j of [-1,1]){
            rod([.326,.024,.076*j],[.369,.024,.076*j],.054,steel);
            rod([.369,.024,.076*j],[.371,.024,.076*j],.042,ink);
            for(let k=0;k<8;k++)rod([.372,.024+.023*cos(k*.785),.076*j+.023*sin(k*.785)],[.381,.024+.023*cos(k*.785),.076*j+.023*sin(k*.785)],.005,mustard)
          }
        });
        if(n===4)for(let k of [-1,1])box(.044*k,.315,.028,.063,.011,.101,silver,.83,0,.17*k)
      }else if(n===3)medicine(b,0,.224,-.018,.636);
      else if(n===5)trunk(b,0,.014,0,.632,.334,.447,khaki);
      else{
        box(0,.136,0,.57,.254,.318,ink);
        box(-.082,.156,.163,.317,.113,.02,n===2?0x46bfce:0xce852d,-1);
        for(let j=0;j<9;j++)box(-.214+j*.039,.044,.176,.023,.036,.018,j%3?iron:orange);
        for(let k of [-1,1])rod([.194,.141+k*.057,.16],[.194,.141+k*.057,.198],.039,steel);
        if(n===6)rod([.218,.251,0],[.24,.554,0],.009,steel);
        else for(let j=-2;j<3;j++)box(j*.041,.281,0,.024,.041,.194,mustard)
      }
    });
    flare(root,-.439,.46,-.23,.561,.561,0xffa84e,.41);
    return pane
  }
  function approach(root,label){
    // Public forecast only. No enemies, loot or live match camera.
    const night=label.includes('夜间'),fog=label.includes('浓雾'),rain=/暴雨|雷暴/.test(label),lightning=label.includes('雷暴');
    const sky=new T.Mesh(new T.PlaneGeometry(298,113),new T.ShaderMaterial({
      uniforms:{clouds:{value:bayLight.uniforms.pano.value},time:{value:0},flash:{value:0},
        light:{value:night?.26:fog?.81:rain?.58:.99},fog:{value:fog?1:0}},
      vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`uniform float time,flash,light,fog;uniform sampler2D clouds;varying vec2 st;
        void main(){
          vec3 c=texture2D(clouds,vec2(.242+.687*st.x+.017*sin(time*.074),.58+(st.y-.44)*.73)).rgb;
          c=mix(c.bgr*vec3(.44,.71,1.14),c,light);
          gl_FragColor=vec4(mix(c*light,vec3(.53,.628,.69),fog*.64)+flash*vec3(.48,.56,.75),1.);
        }`
    }));
    sky.rotation.y=.47;sky.position.set(-48,21,-76);root.add(sky);
    const harbor=batch(root,'Outer harbour • public silhouettes',b=>{
      const {box,rod}=b;
      cableBridge(b,-3,3.51,-32,1.28);
      for(let j=0;j<103;j++){
        const z=portRand(30,j)*9-55,x=portRand(j,941)*117-84,h=portRand(14,j)*11+1;
        box(x,h*.5,z,1.6,h,1.8,iron);
        box(x-.084,h+.113,z,.83,.39,.97,ink);
        if(j%4===0)rod([x,h,z],[x,h+1.44,z],.064,steel);
        for(let k=0;k<9;k++)box(x+.806,h*(k+1)*.096,z+.45*(k%2),.042,.121,.194,k%3?amber:ice,-1);
        for(let k=0;k<11;k++)box(x-.53+(k%3)*.42,h*(k+1)*.078,z+.927,.19,.172,.09,k%5?amber:ice,-1)
      }
      box(-10,-.34,1,24,1.95,25,iron);
      box(-19,-.33,13,31,1.8,4,0x243643);
      for(let j=0;j<4;j++)crane(b,-.36,.697,9.36-5.866*j,.826);
      for(let i=0;i<9;i++)for(let j=0;j<8;j++){
        const x=-4-i*1.69,z=11.6-j*3.04;
        if(i===3||i===6)continue;
        const h=floor(portRand(i,276+j)*3)+1;
        for(let k=0;k<h;k++){
          const c=[0x164252,0xa34923,0x76868a,0x343b46][(i*j+k)%4];
          box(x,1.204+k*1.18,z,1.26,1.17,2.811,c,.346);
          for(let l=-6;l<=6;l++)box(x+.644,1.204+k*1.18,z+l*.21,.046,1.09,.104,c,.57);
          for(let l=-2;l<=2;l++)box(x+.222*l,1.204+k*1.18,z+1.421,.043,1.13,.059,iron)
        }
      }
      for(let i=-11;i<=12;i++){
        box(1.94,.751,i,.104,.24,.87,i%2?mustard:ink);
        for(let k of [-5,-11,-17])box(k,.645,i,.091,.031,.716,white);
        if(i%4===0){
          rod([-1.93,.6,i],[-1.93,3.881,i],.067,iron);
          box(-1.93,3.92,i,.32,.221,.32,amber,-1)
        }
      }
      for(let x of [8,11,14]){
        box(x,-.067,-4,2.97,1.007,2.37,ink);
        box(x,1,-4,1.79,1.276,1.91,copper)
      }
      box(7,1.53,-4,1.41,2.21,2.28,iron);
      // Tug, cabin windows, exhaust, bollards and mooring lines.
      box(10.63,.32,-4,10.86,.906,2.613,ink);
      box(10.63,.56,-4,10.89,.073,2.628,0x983e21);
      box(7,2.272,-4,1.48,.154,2.37,iron);
      box(7,2.69,-4,1.44,.86,1.794,white);
      for(const k of [-1,1]){
        box(7,2.847,-4+k*.901,1.25,.27,.06,amber,-1);
        for(let j=0;j<15;j++)rod([5.38+j*.75,.66,-4+k*1.3],[5.38+j*.75,1.14,-4+k*1.3],.019,iron);
        rod([5.38,1.14,-4+k*1.3],[16,1.14,-4+k*1.3],.025,iron);
      }
      rod([6.46,2.9,-4],[6.46,4.25,-4],.067,black);
      box(6.46,4.31,-4,.134,.15,.134,0xff6426,-1);
      for(let j=0;j<5;j++)for(let i=0;i<3;i++)box(10.37+j*1.02,1.01+i*.54,-4,1,.51,1.9,(i+j)%2?ink:0xa34425)
    },portStudio.stock(),128*1024);
    const paint=new T.ShaderMaterial({extensions:{derivatives:true},vertexShader:harbor.material.vertexShader});
    paint.uniforms=harbor.material.uniforms;
    paint.fragmentShader=harbor.material.fragmentShader.replace('if(g<0.)lit=c;', 'lit*=vec3('+(night?'.29,.37,.49':rain?'.54,.63,.74':'.89,.98,1.')+');if(g<0.)lit=c;')
      .replace('vec3(.50,.55,.63),fog*.68','vec3('+(night?'.067,.106,.173':'.57,.65,.73')+'),'+(fog?'smoothstep(8.,58.,length(cameraPosition-P))':'fog*.56'));
    harbor.material=paint;
    for(let i=0;i<6;i++)flare(root,-1.91,3.909,8-i*4,1.73,1.73,amber,.43);
    for(let i=0;i<21;i++)flare(root,18-i*2.1,4,-31,.913,.843,amber,.58);
    const water=new T.Mesh(new T.PlaneGeometry(157,158),new T.ShaderMaterial({
      extensions:{derivatives:true},
      uniforms:{time:{value:0},noise:{value:bayLight.uniforms.dust.value},light:{value:night?.43:.95}},
      vertexShader:'varying vec3 pt;void main(){pt=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);}',
      fragmentShader:`
        varying vec3 pt;
        uniform float time,light;
        uniform sampler2D noise;
        // Short wind waves fan across the channel. Filter crests that
        // are smaller than the current surface footprint, including the
        // far banks when the view is compressed on a portrait screen.
        float gust(vec2 q){
          vec2 i=floor(q),f=fract(q);
          vec4 z=fract((i.xyxy+vec4(0.,0.,1.,1.))*vec4(.1031,.0973,.1031,.0973));
          vec4 r=z.xxzz+z.ywyw*1.37;
          r=fract((r+.19)*r*193.17);
          f=f*f*(3.-2.*f);
          return mix(mix(r.x,r.z,f.x),mix(r.y,r.w,f.x),f.y);
        }
        void main(){
          vec2 eye=normalize(cameraPosition.xz-pt.xz);
          vec2 perp=vec2(-eye.y,eye.x);
          vec2 uv=pt.xz;
          float wind=gust(uv*vec2(.18,.47)-time*vec2(.092,.264));
          float cap=gust(vec2(uv.x+uv.y*.37,uv.y-uv.x*.22)*vec2(.73,2.8)+wind*1.42-vec2(.21,.66)*time);
          vec2 crest=vec2(uv.x-uv.y*.24,uv.y+uv.x*.071)*vec2(2.4,11.)+vec2(wind,cap)*1.44;
          float resolved=1.-smoothstep(.6,3.,length(fwidth(crest)));
          float chop=mix(.5,gust(crest-vec2(.46,1.34)*time),resolved);
          float grain=texture2D(noise,uv*vec2(.048,.23)-time*.046).r-.5;
          float scatter=.21*wind+.34*cap+.45*chop+.27*grain;
          float offset=(scatter-.5)*3.9+(cap-.5)*.44;
          float gold=0.;
          for(int i=0;i<6;i++){
            vec2 L=vec2(-1.93,8.-4.*float(i))-uv;
            float d=dot(perp,L)+offset;
            gold+=exp(-abs(d)*2.15)*smoothstep(.0,3.,-dot(eye,L))*.84;
          }
          float trail=abs(dot(perp,vec2(7.,-4.)-uv)+offset*.93);
          float ship=exp(-1.33*trail)*smoothstep(-5.,.0,uv.y);
          float farLights=gust(vec2(dot(perp,vec2(0.,-32.)-uv)*.57+offset,.79));
          float ripple=smoothstep(.17,.69,scatter);
          vec3 water=light*vec3(.167,.289,.412)*(.57+.62*wind+.39*cap+.13*grain);
          vec3 lights=vec3(1.,.577,.233)*(gold+ship)+vec3(.43,.69,.97)*.18*farLights*farLights;
          float glint=smoothstep(.63,.82,scatter);
          gl_FragColor=vec4(water+lights*(.082+ripple*ripple*1.73)+glint*(.086+lights*.73),1.);
        }`
    }));water.rotation.x=-PI/2;root.add(water);
    let curtain,bolt;
    if(rain){
      const xyz=[];
      for(let i=0;i<1754;i++){
        const x=portRand(i,55)*54-26,y=portRand(i,923)*22,z=portRand(i,25)*42-20;
        xyz.push(x,y,z,x+.105,y+.49,z-.07)
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      curtain=new T.LineSegments(g,new T.LineBasicMaterial({color:0xc1ddff,transparent:true,opacity:.17,depthWrite:false}));
      root.add(curtain);
      if(lightning){
        bolt=batch(root,'Lightning • cloud to ridge',({wire})=>{
          wire(Array.from({length:15},(_,i)=>[-38+portRand(823,i)*1.17+.23*i,23-i*1.26,-51]),.057,0xddeaff,-1)
        })
      }
    }
    return (t,reduced)=>{
      sky.material.uniforms.time.value=water.material.uniforms.time.value=t;
      if(curtain)curtain.position.y=-((t*7)%5);
      const flash=lightning&&!reduced?max(0,cos(.651*t-1.4))**162:0;
      if(bolt)bolt.visible=flash>.18;
      sky.material.uniforms.flash.value=flash*.27
    }
  }
  return {update,release,receipt(){deal=performance.now()*.001},select(n){chapter=clamp(n,1,6)},get active(){return sign},get scene(){return room?.scene}}
})();
