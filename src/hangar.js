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
  let target=null;
  bay.add(plate.plane);
  function shadow(x,z,w,h,opacity,color=0x00030a){
    const a=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:glyph,color,transparent:true,opacity,depthWrite:false,blending:color===0x00030a?T.NormalBlending:T.AdditiveBlending}));
    a.rotation.x=-PI/2;a.position.set(x,.018,z);bay.add(a);return a
  }
  const contacts=[shadow(0,0,.51,.68,1),shadow(0,0,.51,.68,1)];
  const cast=shadow(-.29,.66,.97,3.38,.93);cast.rotation.z=.39;
  const foot=shadow(0,0,1.54,.96,.97);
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
  function release(){
    if(target){target.dispose();target=null;plate.u.mirror.value=null}
  }
  cv.addEventListener('webglcontextlost',release);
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
    plate.frame(t,zoom,yaw,up/H);
    const glossy=zoom<.62&&(pref.quality==='high'||pref.quality==='ultra'||!low&&pref.quality==='auto');
    const floorMesh=plate.plane;
    const uniforms=floorMesh.material.uniforms;
    uniforms.polish.value=glossy;
    if(glossy){
      target||=new T.WebGLRenderTarget(512,288);
      const dims=display.getDrawingBufferSize(resolution);
      target.setSize(min(900,round(dims.x*.48)),min(540,round(dims.y*.48)));
      // Only the wet deck (st.y < .31) samples this mirror. Allow the
      // full ripple offset and a bilinear guard band, even on portrait views.
      const bottom=clamp(floor((1-.31+2*up/H-.018)*target.height)-2,0,target.height-1);
      target.scissor.set(0,bottom,target.width,target.height-bottom);
      target.scissorTest=true;
      mirror.copy(cam);mirror.position.y=-cam.position.y+.018;mirror.rotation.x=-cam.rotation.x;
      floorMesh.visible=false;
      const bg=bay.background,alpha=display.getClearAlpha();
      bay.background=null;display.setClearAlpha(0)
      try{display.setRenderTarget(target);display.clear();display.render(bay,mirror)}
      finally{
        display.setRenderTarget(null);floorMesh.visible=true;
        bay.background=bg;display.setClearAlpha(alpha)
      }
      uniforms.mirror.value=target.texture
    }
    display.clear();display.render(bay,cam)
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
