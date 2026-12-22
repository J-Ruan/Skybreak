// The port and the bay share a renderer, IBL and panorama. The wet deck combines
// brushed seams, fixture reflections and the operator's live planar projection.
function makeHangar(){
  const bay=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.035,490),port=harborScene||scene;
  const sky=port.children.find(o=>o.renderOrder===5&&o.material?.uniforms?.pano);
  bay.environment=port.environment;bay.background=new T.Color(0xffc68e);bay.fog=new T.FogExp2(0xffcc9a,.027);
  if(sky){const sun=new T.Mesh(sky.geometry,sky.material);sun.renderOrder=5;bay.add(sun)}
  bay.add(new T.HemisphereLight(0xd9edff,0xc69782,1.15));
  for(const [x,y,z,color,power] of [[-4,4,-6,0xffb977,4.5],[6,5,3,0x91defd,2],[-3,2,3,0xfff0dc,2.4]]){
    const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);bay.add(l)
  }
  const steel=0x38434c,black=0x111c26,amber=0xec6921,warm=0xffab58,cold=0x99f4ff;
  const blocks=[[],[]],unit=new T.Object3D(),cube=new T.BoxGeometry();
  function bar(x,y,z,w,h,d,c,rz=0,a=0,ry=0){blocks[a].push([x,y,z,w,h,d,c,rz,ry])}
  function glow(x,y,z,color,w,h=w,opacity=.5){
    const o=new T.Sprite(new T.SpriteMaterial({map:glyph,blending:T.AdditiveBlending,color,opacity,transparent:true,depthWrite:false}));
    o.position.set(x,y,z);o.scale.set(w,h,1);bay.add(o);return o
  }
  function stencil(x,y,z,w,h,text,tint='#ecfaff'){
    const map=canvasMap(512,128,a=>{
      a.fillStyle=tint;a.font='110px Russo, sans-serif';a.textAlign='center';a.fillText(text,256,106,500)
    });
    const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    o.position.set(x,y,z);bay.add(o)
  }
  function crate(x,y,z,w,c,no){
    bar(x,y+.268,z,w,.525,.57,c);
    bar(x,y+.3,z+.286,.34,.192,.009,black);
    for(let j=0;j<7;j++)bar(x-.076+j*.025,y+.116,z+.294,.008+.004*(j%3),.047,.009,0xabb2a8);
    for(const a of [-1,1]){
      bar(x,y+.274+a*.225,z,w+.033,.059,.61,black);
      bar(x+a*w*.36,y+.274,z,.068,.565,.61,steel);
      bar(x+a*w*.36,y+.415,z+.319,.092,.083,.022,0x8b9490);
      for(let k=-2;k<=2;k++)bar(x+a*w*.25,y+.26+.034*k,z+.288,.094,.013,.012,black)
    }
    bar(x,y+.476,z+.305,.34,.032,.028,amber);
    stencil(x,y+.256,z+.301,w*.36,.091,no)
  }
  for(const k of [-1,1]){
    const x=k*4.31;
    bar(x,3.2,-5.4,2.8,6.4,.33,steel);
    for(let i=0;i<12;i++)bar(x, .5*i,-5.2,2.8,.023,.068,black);
    for(let j=0;j<6;j++){
      bar(k*(2.87+.16*j),3,-5.09,.117,6,.21,j%2?steel:black);
      bar(k*4,4.32-j*.28,-4.9,.59,.044,.053,cold,0,1)
    }
    for(let j=0;j<3;j++){
      const z=-5+j*3.4;
      bar(x,3,z,.33,6,.55,black);
      bar(x-k*.29,3.89,z,.21,4,.29,steel,k*.69);
      bar(x-k*.19,2.18,z,.03,2,.26,warm,0,1);
      for(let a=0;a<6;a++)bar(x-k*.32,.35+.157*a,z,.44,.065,.57,amber,.58)
    }
    bar(k*2.78,2.24,-5,.051,4.41,.098,warm,0,1);
    for(let i=0;i<4;i++)bar(k*2.78,.65+i*.94,-4.92,.076,.12,.11,black);
    glow(k*2.78,1.74,-4.87,0xff8b3a,.86,5,.42);
    for(let i=0;i<8;i++){
      bar(k*(1.69+i*.18),3.08,-4.84,.11,.58,.076,steel,k*.47);
      bar(k*1.65,.019,-5+i*.91,.18,.006,.039,0xffb34c,0,0,-k*.63)
    }
    bar(k*1.52,.012,-.16,.027,.02,13,amber);
    bar(k*1.38,.011,-.16,.008,.019,13,0xffeecc);
    for(const z of [-3.7,-1,.36,1.6]){
      bar(k*1.53,.027,z,.154,.016,.053,cold,0,1);glow(k*1.53,.033,z,cold,.46,.18)
    }
    for(let i=0;i<6;i++){
      const ox=k*(4+i*2.4),oz=-17-4*(i%3);
      bar(ox,1,oz,2.25,2+i%4,3,0x50606a);
      for(let j=0;j<4;j++)bar(ox,1+j*.33,oz+1.53,1.88,.05,.04,warm,0,1)
    }
    // Port container gantries.
    const a=k*4.76;
    for(const side of [-1,1])bar(a+side*.68,2.97,-15,.14,6,.21,steel,-side*.13);
    bar(a,5.68,-15,1.9,.48,.4,amber);bar(a-k,6.14,-15,6,.152,.16,steel,k*.074);
    bar(a,6.5,-15,.16,2,.18,steel);bar(a-k*2.7,4.74,-15,.02,2.48,.02,black);
    bar(a-k*2.7,3.54,-15,.55,.26,.41,steel)
  }
  bar(0,4.9,-5.18,10,3.02,.68,black);
  for(let i=0;i<3;i++)bar(0,3.13+i*.25,-5,8,.089,.31,steel);
  for(let i=-3;i<=3;i++)bar(i*.79,3.216,-4.81,.56,.046,.046,i===0?warm:cold,0,1);
  bar(0,-.016,-10,90,.015,16,0x63554b);
  for(let x=-12;x<=12;x++)bar(x*.74,.014,-4.39,.36,.011,.105,x%2?black:amber,0,0,.56);
  for(const x of [-3.18,3.18])for(let i=0;i<6;i++)bar(x,1.24+i*.128,-4.86,.29,.044,.04,amber,.51);
  for(let j=0;j<5;j++)bar(-2.62+j*.19,.017,-.63,.11,.008,.48,0xfcc789,0,0,.37);
  for(let j=0;j<12;j++)bar(.38+j*.054,.013,.96,.015,.008,.036+j%3*.017,0x99b3bc);
  crate(-1.94,0,-1.62,1.12,0x47514a,'A-17');crate(-2.16,.557,-1.69,.76,0x4e5556,'SB-06');
  crate(-1.32,0,-2.45,.84,0x8a502d,'110');crate(1.68,0,-2.52,1.23,0x334852,'KIT-07');
  crate(2.98,0,-1.37,1.16,0x524931,'EXP');
  bar(2.32,1.01,-2.96,2.18,.113,.67,steel);bar(2.31,1.55,-3.29,2,1.4,.123,black);
  for(let i=0;i<9;i++){
    const x=1.51+i*.193;
    bar(x,1.766,-3.207,.043,.43+.24*(i%2),.063,0x8997a2);
    bar(x,1.51,-3.127,.074,.24,.119,i%3?steel:amber);
    bar(x,1.922,-3.091,.092,.062,.088,black)
  }
  bar(2.27,2.23,-3,2.11,.036,.096,cold,0,1);glow(2.06,2.21,-2.9,cold,2.24,.39);
  stencil(-3.98,2.3,-4.84,1.4,.51,'B / 06');
  // Twin nacelle transport on the apron.
  const aircraft=new T.Group();aircraft.position.set(-1.41,1.1,-9.7);aircraft.rotation.y=1.09;bay.add(aircraft);
  const hull=new T.MeshStandardMaterial({color:0x42515d,metalness:.56,roughness:.34}),canopy=new T.MeshStandardMaterial({color:0x15202b});
  const globe=new T.SphereGeometry(1,24,14);
  function fuselage(x,y,z,w,h,l,m=hull,geom=globe){
    const mesh=new T.Mesh(geom,m);mesh.scale.set(w,h,l);mesh.position.set(x,y,z);aircraft.add(mesh);return mesh
  }
  fuselage(0,0,0,.52,.59,2.87);fuselage(0,.16,2.09,.448,.34,.68,canopy);
  fuselage(0,.44,-.22,6.9,.14,1.09,hull,cube);
  fuselage(0,.99,-2.28,.149,1.69,.792,hull,cube).rotation.x=-.37;
  fuselage(0,1.66,-2.52,2.49,.073,.67,hull,cube);
  for(const side of [-1,1]){
    for(const x of [1.24,2.48]){
      fuselage(side*x,.18,.21,.326,.334,.786);fuselage(side*x,.18,.693,.261,.267,.321,canopy)
    }
    for(const x of [1.24,2.48])for(let j=0;j<10;j++){
      const phi=j*PI/5;
      const fan=fuselage(side*x+.114*sin(phi),.18+.114*cos(phi),.99,.033,.157,.047,hull,cube);fan.rotation.z=-phi
    }
    fuselage(side*3.42,.45,-.22,.16,.12,.4,canopy);
    for(const z of [-.89,1.57]){
      fuselage(side*.27,-.67,z,.062,.69,.07,hull,cube);
      fuselage(side*.29,-.934,z,.116,.189,.186,canopy)
    }
    for(let i=-4;i<6;i++)fuselage(side*.514,.107,i*.231,.033,.076,.115,canopy)
  }
  for(const [i,list] of blocks.entries()){
    const mesh=new T.InstancedMesh(cube,i?new T.MeshBasicMaterial():new T.MeshStandardMaterial({metalness:.56,roughness:.49}),list.length);
    list.forEach(([x,y,z,w,h,d,c,rz,ry],j)=>{
      unit.position.set(x,y,z);unit.scale.set(w,h,d);unit.rotation.set(0,ry,rz);unit.updateMatrix();
      mesh.setMatrixAt(j,unit.matrix);mesh.setColorAt(j,new T.Color(c))
    });bay.add(mesh)
  }
  const deck=canvasMap(1024,1024,a=>{
    a.fillStyle='#34424f';a.fillRect(0,0,1024,1024);
    a.globalAlpha=.37;a.drawImage($('#grit'),0,0,1024,1024);a.globalAlpha=1;
    for(let i=0;i<=1024;i+=256){
      a.fillStyle='#0d151c';a.fillRect(i,0,3,1024);a.fillRect(0,i,1024,3);
      a.fillStyle='#84939e';a.fillRect(i+4,0,1,1024);a.fillRect(0,i+4,1024,1);
      for(let j=12;j<1024;j+=64){a.fillStyle='#17212c';a.fillRect(i+9,j,4,5);a.fillRect(j,i+9,5,4)}
    }
  });
  deck.wrapS=deck.wrapT=T.RepeatWrapping;deck.repeat.set(4,4);
  const floorMesh=new T.Mesh(new T.PlaneGeometry(22,22),new T.MeshStandardMaterial({map:deck,metalness:.63,roughness:.32,bumpMap:deck,bumpScale:.046}));
  floorMesh.rotation.x=-PI/2;floorMesh.position.y=.009;bay.add(floorMesh);
  // Reflect from the same eye height on the other side of the deck. The
  // low and software paths keep the roughness map and baked light streaks.
  const mirror=new T.PerspectiveCamera(),wet={value:null},resolution={value:new T.Vector2()};
  let target=null;
  const dry=floorMesh.material,polished=dry.clone();
  polished.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{bayImage:wet,viewport:resolution});
    shader.fragmentShader='uniform sampler2D bayImage; uniform vec2 viewport;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 at=gl_FragCoord.xy/viewport;
      at.y=1.-at.y+.011*(diffuseColor.g-.32)+normal.x*.004;
      vec3 sheen=texture2D(bayImage,at).rgb;
      sheen+=texture2D(bayImage,at+vec2(.0,.004)).rgb+texture2D(bayImage,at-vec2(.0,.004)).rgb;
      outgoingLight=mix(outgoingLight,sheen/3.,.28);
      #include <opaque_fragment>`)
  };
  function shadow(x,z,w,h,opacity,color=0x00030a){
    const a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:glyph,color,transparent:true,opacity,depthWrite:false,blending:color===0x00030a?T.NormalBlending:T.AdditiveBlending}));
    a.rotation.x=-PI/2;a.position.set(x,.018,z);bay.add(a);return a
  }
  for(const x of [-2.28,-1.44,.85])shadow(x,-9.4,2.4,1.87,.83);
  for(const k of [-1,1]){
    shadow(k*1.35,-1.17,.51,10,.38,0xff923b);
    shadow(k*1.53,.17,.18,4,.37,0x67ecff);
    shadow(k*1.98,-1.73,2.8,1.84,1)
  }
  shadow(-.65,-2.43,1.83,10,.33,0xffbf72);shadow(0,0,2.1,1.03,.99);shadow(.22,.61,.93,3.56,.67).rotation.z=-.3;
  const contacts=[shadow(0,0,.57,.71,1),shadow(0,0,.57,.71,1)];
  const haze=glow(-1.86,2.09,-4.68,0xffb36a,6.1,4.16,.49);
  const people=[],equipment=new Map(),ray=new T.Raycaster(),point=new V();
  let actor,gunKey='',lastId=-1;
  const bounds=new T.Box3(),local=new T.Box3(),inverse=new T.Matrix4(),relative=new T.Matrix4();
  // Cache the selected gun's extremities in its own space, including the fitted muzzle.
  function measure(copy){
    copy.updateMatrixWorld(true);
    bounds.makeEmpty();inverse.copy(copy.matrixWorld).invert();
    copy.traverseVisible(n=>{
      if(!n.isMesh)return;
      if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();
      relative.multiplyMatrices(inverse,n.matrixWorld);
      bounds.union(local.copy(n.geometry.boundingBox).applyMatrix4(relative))
    })
  }
  function show(index,id,cfg,armor=[]){
    if(lastId!==index){
      if(actor)bay.remove(actor);
      actor=people[index]||=makeInfantry(operators[index][7],index);
      actor.position.y=1.31;bay.add(actor);lastId=index;gunKey=''
    }
    const gear=manifest.data.book.gear;
    const sig=JSON.stringify([id,cfg,career.finish(id,cfg),career.plate(id)]);
    if(gear.mark.includes(index)&&!actor.userData.patch){
      const map=canvasMap(192,160,c=>{
        c.fillStyle='#eda852';c.fillRect(0,0,192,160);c.fillStyle='#11232d';c.fillRect(6,6,180,148);
        c.fillStyle='#d6eef0';c.textAlign='center';c.font='bold 43px sans-serif';c.fillText('0'+(index+1)+' / V',96,61);
        c.fillStyle='#ffc16c';c.font='bold 62px sans-serif';c.fillText(operators[index][0],96,132,160)
      });
      const patch=new T.Mesh(new T.PlaneGeometry(.112,.093),new T.MeshStandardMaterial({map,roughness:.88}));
      patch.position.set(.096,.14,.219);actor.getObjectByName('chest').add(patch);
      actor.userData.patch=patch
    }
    if(actor.userData.patch)actor.userData.patch.visible=gear.mark.includes(index);
    if(sig!==gunKey){
      const copy=rig.carryModel(id,cfg);
      measure(copy);actor.userData.mount(copy,id,cfg);gunKey=sig
    }
    if(!equipment.has(index)){
      const stripes=[];
      for(const [bone,y,z] of [['chest',.141,.21],['chest',.124,.21]]){
        for(let i=0;i<5;i++){
          const m=new T.Mesh(cube,new T.MeshStandardMaterial({color:0xffae57}));
          m.position.set(-.092+i*.038,y,z);m.scale.set(.026,.009,.006);actor.getObjectByName(bone).add(m);stripes.push(m)
        }
      }
      equipment.set(index,stripes)
    }
    equipment.get(index).forEach((m,i)=>{
      const o=armor.find(a=>def(a).kind===(i<5?'head':'body'));
      m.visible=!!o&&i%5<def(o).level;m.material.color.set(o&&!o.hp?0x842912:0xffae57)
    });
    return actor
  }
  // Only baked, opaque hangar meshes can be reused. Keep the sky, lights,
  // transparent details, contact shadows and the entire operator live.
  const solids=bay.children.filter(o=>o===aircraft||o.isMesh&&o!==haze&&o.material?.depthWrite&&!o.material.transparent);
  const overlays=bay.children.filter(o=>!o.isLight&&!solids.includes(o));
  // Two RGBA8 + depth24 targets. Cap scratch storage at ~32 MiB
  // and use the original direct pass for mirrors or multisampling.
  const maxCachePixels=2*1024*1024;
  let cache,previous,unsupported=false;
  function release(){
    if(!cache)return;
    const {gl}=cache;
    for(const {buffer,color,depth} of cache.pair){
      if(buffer)gl.deleteFramebuffer(buffer);
      if(color)gl.deleteRenderbuffer(color);
      if(depth)gl.deleteRenderbuffer(depth)
    }
    cache=previous=null
  }
  cv.addEventListener('webglcontextrestored',()=>{cache=previous=null;unsupported=false});
  function allocate(gl,w,h){
    let complete=true;
    function layer(){
      const buffer=gl.createFramebuffer();
      if(!buffer){complete=false;return {}}
      gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);
      function attach(format,point){
        const b=gl.createRenderbuffer();
        if(!b){complete=false;return null}
        gl.bindRenderbuffer(gl.RENDERBUFFER,b);
        gl.renderbufferStorage(gl.RENDERBUFFER,format,w,h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER,point,gl.RENDERBUFFER,b);
        return b
      }
      const color=attach(gl.RGBA8,gl.COLOR_ATTACHMENT0);
      const depth=attach(gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)complete=false;
      return {buffer,color,depth}
    }
    cache={gl,w,h,pair:[layer(),layer()]};
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    if(!complete){unsupported=true;release()}
  }
  function drawBay(glossy){
    const gl=display.getContext();
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;

    if(cache&&(gl!==cache.gl||glossy||cache.w!==w||cache.h!==h))release();
    const direct=()=>{display.clear();display.render(bay,cam)};
    if(glossy||unsupported||!gl.blitFramebuffer||gl.getContextAttributes()?.antialias||!w||!h||w*h>maxCachePixels)return direct();
    // The framing accounts for muzzle overhang. Even a subpixel shift or
    // change in perspective must invalidate the depth and colour together.
    cam.updateMatrixWorld();
    const signature=[w,h,...cam.matrixWorldInverse.elements,...cam.projectionMatrix.elements].join();
    // Populate both surfaces on first paint to avoid a second cold deck
    // in the input window. During camera travel retain the direct path.
    if(previous&&previous!==signature){previous=signature;return direct()}
    previous=signature;
    if(!cache)allocate(gl,w,h);
    if(!cache)return direct();
    const [back,out]=cache.pair,background=bay.background;
    function copy(from,to,mask){
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,from);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,to);
      gl.blitFramebuffer(0,0,w,h,0,0,w,h,mask,gl.NEAREST)
    }
    try{
      if(cache.signature!==signature){
        gl.bindFramebuffer(gl.FRAMEBUFFER,back.buffer);
        for(const o of overlays)o.visible=false;
        actor.visible=false;
        display.clear();display.render(bay,cam);
        for(const o of overlays)o.visible=true;
        actor.visible=true;
        cache.signature=signature
      }
      copy(back.buffer,out.buffer,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.bindFramebuffer(gl.FRAMEBUFFER,out.buffer);
      bay.background=null;
      for(const o of solids)o.visible=false;
      display.render(bay,cam);
      copy(out.buffer,null,gl.COLOR_BUFFER_BIT)
    }finally{
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      bay.background=background;actor.visible=true;
      for(const o of solids)o.visible=true;
      for(const o of overlays)o.visible=true
    }
  }
  function paint(t,yaw,zoom,inspect,depart){
    const ratio=W/H,portrait=ratio<.9,focus=clamp((zoom-1)/.76);
    zoom=min(1,zoom);
    cam.zoom=1;cam.clearViewOffset();cam.aspect=ratio;cam.fov=portrait?38:31;
    cam.position.set(0,1.22+.33*zoom,(portrait?5.94:5.58)-zoom*(portrait?2.48:2.57));
    const distance=cam.position.z;
    cam.position.z=mix(distance,portrait?1.53:1.035,focus);
    cam.position.y=mix(cam.position.y,1.84,focus);
    cam.lookAt(0,mix((portrait?.825:1.073)+.46*zoom,portrait?1.714:1.768,focus),0);cam.updateProjectionMatrix();
    actor.userData.setClose(zoom>.48);
    actor.rotation.y=yaw;actor.userData.update(t,0,0,1,0,{inspect,depart,salute:manifest.data.book.gear.pose.includes(lastId)});
    actor.updateMatrixWorld(true);
    // Keep the barrel and stock inside the gap between the two UI panels.
    cam.updateMatrixWorld();
    const project=z=>point.set(0,0,z).applyMatrix4(actor.userData.hold.copy.matrixWorld).project(cam).x*.5;
    const a=project(bounds.min.z),b=project(bounds.max.z);
    const left=portrait?-.45:-.21,right=portrait?.435:.151;
    const full=1-clamp((zoom+focus*.76-.65)/.42);
    const scale=mix(1,max(1,Math.abs(a-b)/(right-left)),full);
    const shift=full*clamp(0,max(a,b)/scale-right,min(a,b)/scale-left);
    if(scale>1)cam.zoom=1/scale;
    const offset=portrait?shift-.157*focus:front.classList.contains('gallery')?shift:.183+shift*.35;
    if(scale>1||offset||portrait)cam.setViewOffset(W,H,W*offset,portrait&&!front.classList.contains('gallery')?H*(.039+focus*.17):0,W,H);
    ['ankle.R','ankle.L'].forEach((s,i)=>{actor.getObjectByName(s).getWorldPosition(point);contacts[i].position.set(point.x,.021,point.z+.047)});
    haze.material.opacity=.44+.042*sin(t*.5);
    const glossy=pref.quality==='high'||pref.quality==='ultra'||!low&&pref.quality==='auto';
    if(glossy){
      target||=new T.WebGLRenderTarget(512,288);
      const dims=display.getDrawingBufferSize(resolution.value);
      target.setSize(min(900,round(dims.x*.48)),min(540,round(dims.y*.48)));
      mirror.copy(cam);mirror.position.y=-cam.position.y+.018;mirror.rotation.x=-cam.rotation.x;
      floorMesh.visible=false;
      try{display.setRenderTarget(target);display.clear();display.render(bay,mirror)}
      finally{display.setRenderTarget(null);floorMesh.visible=true}
      wet.value=target.texture
    }
    floorMesh.material=glossy?polished:dry;
    drawBay(glossy)
  }
  function pick(x,y){
    ray.setFromCamera({x:x/W*2-1,y:1-y/H*2},cam);
    const hit=ray.intersectObject(actor,true).find(h=>{
      for(let n=h.object;n;n=n.parent)if(!n.visible)return false;
      return h.object.isMesh
    });
    if(!hit)return;
    for(let n=hit.object;n;n=n.parent)if(n===actor.userData.hold.copy)return 'weapon';
    return 'armor'
  }
  return {show,paint,pick,release,get actor(){return actor},bay,cam}
}
