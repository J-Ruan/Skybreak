// The port and the bay share a renderer, IBL and panorama. The wet deck combines
// brushed seams, fixture reflections and the operator's live planar projection.
function makeHangar(){
  const bay=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.035,490),port=harborScene||scene;
  bay.environment=port.environment;bay.background=new T.Color(0x48596c);
  bay.add(new T.HemisphereLight(0xe1f2ff,0xc79876,1.24));
  for(const [x,y,z,color,power] of [[4,4,-6,0xffaf60,6.38],[-5,5,1,0xaacfff,1.62],[-3.2,1.44,3,0xffebd9,2.57]]){
    const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);bay.add(l)
  }
  const cube=new T.BoxGeometry();
  const plate=sceneryObjects(quayBackdrop),mirror=new T.PerspectiveCamera();
  const resolution=new T.Vector2();
  let painted=!!plate,dock,props=[],solids=[],overlays=[],target=null;
  if(plate)bay.add(plate.plane);
  function shadow(x,z,w,h,opacity,color=0x00030a){
    const a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:glyph,color,transparent:true,opacity,depthWrite:false,blending:color===0x00030a?T.NormalBlending:T.AdditiveBlending}));
    a.rotation.x=-PI/2;a.position.set(x,.018,z);bay.add(a);return a
  }
  const contacts=[shadow(0,0,.51,.68,1),shadow(0,0,.51,.68,1)];
  const cast=shadow(-.29,.66,.97,3.38,.93);cast.rotation.z=.39;
  const foot=shadow(0,0,1.54,.96,.97);
  // The full geometry set is optional and built only on demand. Keep its
  // depth-cache lists separate so switching never hides the live operator.
  function setDock(){
    if(!dock){
      const existing=new Set(bay.children);
      dock=sceneryObjects(()=>portStudio.apron(bay));
      shadow(-2.76,-6.61,5.6,3.9,1).rotation.z=.63;
      shadow(-2.84,-4.96,1.56,1.1,.91);
      for(const k of [-1,1]){
        shadow(k*1.35,-1.17,.51,10,.38,0xff923b);
        shadow(k*1.53,.17,.18,4,.37,0x67ecff);
        shadow(k*1.98,-1.73,2.8,1.84,1)
      }
      shadow(-.65,-2.43,1.83,10,.33,0xffbf72);
      dock.haze=portStudio.flare(bay,1.96,2.39,-11.58,4.16,3.16,0xffb36a,.21);
      props=bay.children.filter(o=>!existing.has(o));
      solids=props.filter(o=>!dock.moving.includes(o)&&(o.isGroup||o.isMesh&&o.material?.depthWrite&&!o.material.transparent));
      overlays=[...contacts,foot,cast,...props.filter(o=>!solids.includes(o))]
    }else bay.add(...props)
  }
  function switchSet(){
    if(!plate)return;
    release();painted=!painted;plate.plane.visible=painted;
    if(painted)bay.remove(...props);
    else setDock()
  }
  if(!plate)setDock();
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
  // Two RGBA8 + depth24 targets. Cap scratch storage at ~32 MiB
  // and use the original direct pass for mirrors or multisampling.
  const maxCachePixels=2*1024*1024;
  let cache,previous,unsupported=false;
  function clearReflection(){
    if(dock)dock.floorMesh.material.uniforms.mirror.value=null;
    if(plate)plate.u.mirror.value=null
  }
  function release(){
    if(target){target.dispose();target=null;clearReflection()}
    releaseCache()
  }
  function releaseCache(){
    if(!cache)return;
    const {gl}=cache;
    for(const {buffer,color,depth} of cache.pair){
      if(buffer)gl.deleteFramebuffer(buffer);
      if(color)gl.deleteRenderbuffer(color);
      if(depth)gl.deleteRenderbuffer(depth)
    }
    cache=previous=null
  }
  cv.addEventListener('webglcontextlost',()=>{
    cache=previous=null;unsupported=false;
    if(target){target.dispose();target=null;clearReflection()}
  });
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

    if(cache&&(gl!==cache.gl||glossy||cache.w!==w||cache.h!==h))releaseCache();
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
  // The briefing chip and range action sometimes span the operator's
  // helmet in a shallow landscape. Fit the portrait under the real controls,
  // including a safe inset. Keep the camera fixed while the crew breathes.
  function headroom(portrait){
    // Re-evaluate after font decode, selection and safe-area changes too.
    let edge=0;
    const x=(portrait?.5:.317)*W;
    for(const selector of ['#dock .signal7','#dispatch header button','#creative']){
      const r=$(selector)?.getBoundingClientRect();
      if(r?.width&&r.top<H*.43&&x+.084*H>r.left&&x-.084*H<r.right)
        edge=max(edge,r.bottom+max(7,H*.014))
    }
    return edge
  }
  function paint(t,yaw,zoom,inspect,depart){
    const ratio=W/H,portrait=ratio<.9,focus=clamp((zoom-1)/.76);
    zoom=min(1,zoom);
    cam.zoom=1;cam.clearViewOffset();cam.aspect=ratio;cam.fov=portrait?38:31;
    cam.position.set(0,1.22+.33*zoom,(portrait?5.94:5.58)-zoom*(portrait?2.48:2.57));
    const distance=cam.position.z;
    cam.position.z=mix(distance,portrait?1.53:1.12,focus);
    cam.position.y=mix(cam.position.y,1.84,focus);
    cam.lookAt(0,mix((portrait?.825:1.073)+.46*zoom,portrait?1.714:1.755,focus),0);cam.updateProjectionMatrix();
    actor.userData.setClose(zoom>.48);
    actor.userData.head.userData.portraitLOD(zoom>.48);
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
    let up=portrait&&!front.classList.contains('gallery')?H*(.039+focus*.17):0;
    if(!front.classList.contains('gallery')&&full>0){
      const edge=headroom(portrait);
      const top=point.set(0,2.09,.105).project(cam).y*.5;
      const base=point.set(0,0,.125).project(cam).y*.5;
      const room=(H*.936-edge)/H;
      if(!portrait&&edge>0&&room>0)cam.zoom=mix(cam.zoom,min(cam.zoom,room/(top-base)),1-clamp(zoom*1.6));
      const dy=H*(.5-top*cam.zoom)-edge;
      up=mix(up,min(up,dy),full)
    }
    if(cam.zoom!==1||offset||portrait||up)cam.setViewOffset(W,H,W*offset,up,W,H);
    ['ankle.R','ankle.L'].forEach((s,i)=>{actor.getObjectByName(s).getWorldPosition(point);contacts[i].position.set(point.x,.021,point.z+.047)});
    if(painted)plate.frame(t,zoom,yaw,up/H);
    else{
      dock.tick(pref.reduced?1.26:t);
      dock.haze.material.opacity=.21+(pref.reduced?0:.025*sin(t*.59))
    }
    const glossy=zoom<.62&&(pref.quality==='high'||pref.quality==='ultra'||!low&&pref.quality==='auto');
    const floorMesh=painted?plate.plane:dock.floorMesh;
    const uniforms=floorMesh.material.uniforms;
    uniforms.polish.value=glossy;
    if(glossy){
      target||=new T.WebGLRenderTarget(512,288);
      const dims=display.getDrawingBufferSize(resolution);
      if(!painted)uniforms.size.value.copy(dims);
      target.setSize(min(900,round(dims.x*.48)),min(540,round(dims.y*.48)));
      mirror.copy(cam);mirror.position.y=-cam.position.y+.018;mirror.rotation.x=-cam.rotation.x;
      floorMesh.visible=false;
      const bg=bay.background,alpha=display.getClearAlpha();
      if(painted){bay.background=null;display.setClearAlpha(0)}
      try{display.setRenderTarget(target);display.clear();display.render(bay,mirror)}
      finally{
        display.setRenderTarget(null);floorMesh.visible=true;
        if(painted){bay.background=bg;display.setClearAlpha(alpha)}
      }
      uniforms.mirror.value=target.texture
    }
    if(painted){display.clear();display.render(bay,cam)}
    else drawBay(glossy)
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
  return {show,paint,pick,release,switchSet,get painted(){return painted},get actor(){return actor},bay,cam}
}
