// Cloudport lighting. The panorama, reflection and the cast-shadow projection
// all share a sun axis. Surface microdetail remains in metres at every FOV.
function restoreReflections(texture){
  for(const world of [scene,harborScene,labWorld?.scene,lobby.view?.bay,harborRooms.scene]){
    if(world)world.environment=texture
  }
  if(rig?.scene.environment)rig.scene.environment=texture;
  locker.relight(texture)
}
function lighting(scene){
  const axis=new V(-.58,.44,-.81).normalize();
  const sun=new T.DirectionalLight(0xffd49f,3.35);
  sun.position.copy(axis);
  const hemi=new T.HemisphereLight(0xc0dfff,0x655957,1.45);scene.add(sun,hemi);
  scene.fog=new T.FogExp2(0x9baab2,.009);
  function texture(id,mirror=false){
    const t=new T.Texture(document.getElementById(id));
    t.wrapS=t.wrapT=mirror?T.MirroredRepeatWrapping:T.RepeatWrapping;
    t.anisotropy=low?1:4;t.needsUpdate=true;return t
  }
  const pano=texture('backdrop',true),grit=texture('grit',true),hull=texture('hull');
  // Filter a reduced copy of the panorama once, not once per frame.
  const env=canvasMap(512,256,a=>a.drawImage(pano.image,0,0,512,256));
  env.mapping=T.EquirectangularReflectionMapping;
  // A render-target texture has no CPU image to upload after a loss.
  // Refill it once from the same source and rebind cached consumers.
  let filtered;
  function illuminate(){
    const filter=new T.PMREMGenerator(display);
    try{
      env.needsUpdate=true;
      filtered=filter.fromEquirectangular(env);
      scene.environment=filtered.texture
    }finally{filter.dispose();env.dispose()}
  }
  illuminate();
  cv.addEventListener('webglcontextlost',()=>{filtered?.dispose();filtered=null});
  cv.addEventListener('webglcontextrestored',()=>{
    illuminate();
    restoreReflections(scene.environment)
  });
  const contacts=contactBatch();
  const uniforms={wearB:{value:texture('wearB')},exposureB:{value:1},beam8:{value:new T.Vector4()},service8:{value:new V()},frontWeather:{value:new T.Vector4(0,0,0,0)},rainFilm:{value:0},noon:{value:0},cabin:{value:0},lampAxis:{value:new V()},gridPower:{value:1},pano:{value:pano},hull:{value:hull},dust:{value:grit},sun:{value:axis},clock:{value:0}};
  const common=`
    uniform vec3 sun;
    uniform sampler2D pano,hull,dust,wearB;
    uniform float exposureB,clock,gridPower,rainFilm,noon,cabin;
    uniform vec4 frontWeather,beam8;
    uniform vec3 service8;
    #define cloud frontWeather.x
    #define seaFog frontWeather.y
    #define night frontWeather.z
    #define flash frontWeather.w
    uniform vec3 lampAxis;
    vec3 lampGlow(vec3 ray,float dist){
      float spot=dot(normalize(ray),lampAxis);
      return vec3(.87,.93,1.)*(.39*smoothstep(.947,.99,spot)+.29*smoothstep(.987,.998,spot))/(1.+.013*dist*dist);
    }
    // Rain rings live in metre space. The derivative is supplied before
    // branching, so minified drops fade out rather than turning to noise.
    float drops15(vec2 q,float footprint){
      vec2 cell=floor(q*2.13);
      float seed=fract(dot(cell,vec2(.131,.577)));
      vec2 point=fract(q*2.13)-.28-.44*fract(seed*vec2(23.7,14.1));
      float age=fract(clock*2.34+seed*19.);
      float r=abs(length(point)-age*.253);
      return (1.-smoothstep(.006,.022+footprint*.43,r))*(1.-age)*.62*step(.51,seed)*(1.-smoothstep(.025,.095,footprint));
    }
    vec3 portLamp(vec3 p){
      vec2 q=p.xz;
      float lane=abs(abs(q.x)-21.84);
      float row=min(min(abs(abs(q.y+37.)-8.),abs(abs(q.y+72.)-8.)),
                    min(abs(abs(q.y+103.)-8.),abs(abs(q.y+129.)-8.)));
      float distance2=lane*lane+row*row;
      float warm=max(0.,1.-distance2*.017);
      #if __VERSION__ < 300
        float bayRow=sign(q.y)*floor(abs(q.y)*.1+.5);
      #else
        float bayRow=round(q.y*.1);
      #endif
      vec2 bay=q-vec2(-29.5,0.)-clamp(bayRow,-1.,1.)*vec2(2.,10.);
      float task=max(0.,1.-.035*dot(bay,bay));
      vec2 pier=vec2(abs(q.x)-25.91,abs(q.y)-2.74);
      float flood=max(0.,1.-.039*dot(pier,pier));
      return gridPower*night*(vec3(.43,.252,.101)*warm*warm+vec3(.37,.281,.135)*task*task+
             vec3(.424,.265,.089)*flood*flood);
    }
    vec3 localLight(vec3 p){
      vec3 lamp=p-service8;
      vec3 glow=vec3(1.,.73,.38)*((2.7+2.3*night)/(1.+dot(lamp,lamp)));
      if(beam8.z==0.&&beam8.w==0.)return glow;
      vec2 rel=p.xz-beam8.xy;
      float along=dot(rel,beam8.zw),across=abs(dot(rel,vec2(-beam8.w,beam8.z)));
      float r=length(vec2(across,p.y-.88+.072*along));
      float spot=smoothstep(.02,.55,along)*(1.-smoothstep(12.,23.,along))*(1.-smoothstep(.3+.11*along,1.4+.36*max(0.,along),r));
      return glow+vec3(1.,.83,.63)*(.96*spot/(1.+.009*along*along));
    }
    varying vec3 wp;
    varying vec2 tex;
    varying vec3 N;
    vec3 atmosphere(vec3 dir){
      float phi=atan(dir.x,-dir.z);
      float a=abs(phi);
      // Map the visible front panorama rectilinearly in azimuth, continue
      // around the back through the cool cloud bank rather than repeat the sun.
      float u=.513+phi*.258+.007*cloud*sin(clock*.06);
      float v=.35+.593*asin(clamp(dir.y,-1.,1.));
      vec3 front=texture2D(pano,vec2(u,v)).rgb;
      if(a>1.45){
        float backU=.743-.138*(3.14159-a)*sign(phi);
        vec3 reverse=texture2D(pano,vec2(backU,v)).rgb;
        front=mix(front,reverse,smoothstep(1.45,1.98,a));
      }
      front=mix(front,vec3(.062,.145,.191),smoothstep(.80,.97,dir.y));
      front=mix(front,vec3(.48,.73,.91)*(.57+front.b*.7),noon*.76);
      return mix(front,vec3(.51,.62,.69)*(.68+.45*front.g),cloud*.86);
    }
    vec3 air(vec3 rgb,vec3 ray,float distanceToEye){
      float l=pow(max(dot(sun,ray),0.),8.);
      vec3 haze=mix(vec3(.54,.64,.69),vec3(1.,.69,.39),l);
      float d=max(0.,distanceToEye-7.);
      haze*=.92+.08*smoothstep(-.12,.22,ray.y);
      haze=mix(mix(haze,vec3(.60,.69,.74),cloud),vec3(.137,.213,.30),night)+flash*.27;
      return mix(rgb,haze,1.-exp(-d*(.0035+.000035*d)-seaFog*seaFog*.003*d*d));
    }
    vec3 grade(vec3 rgb){
      rgb=mix(rgb,vec3(dot(rgb,vec3(.25,.60,.15)))*vec3(.86,.98,1.12),cloud*.46);
      return max(rgb*mix(vec3(.98),vec3(.255,.397,.545),night)*exposureB+vec3(-.008,.006,.012)+flash*(rgb*.6+.08),vec3(.0));
    }
  `;
  const sky=new T.Mesh(new T.SphereGeometry(376,42,20),new T.ShaderMaterial({
    uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 wp;void main(){wp=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:common+`
    void main(){
      vec3 dir=normalize(wp);
      vec3 c=atmosphere(dir);
      float horizon=1.-smoothstep(.01,.28,abs(dir.y));
      c=mix(c,vec3(.62,.716,.78),horizon*(.24+.19*cloud));
      float glare=dot(dir,sun);
      c+=(1.-max(cloud,night))*vec3(1.,.62,.28)*(.24*pow(max(glare,0.),32.)+.57*pow(max(glare,0.),550.));
      gl_FragColor=vec4(mix(grade(c),mix(vec3(.60,.69,.74),vec3(.137,.213,.30),night)+flash*.27,seaFog*(1.-.64*abs(dir.y))),1.);
    }`
  }));
  sky.renderOrder=5;scene.add(sky);
  // Spatially projected cladding: no stretched bolts on slender parts.
  const vert=`
    varying vec3 wp,N,C;
    varying vec2 tex;
    void main(){
      wp=(modelMatrix*vec4(position,1.)).xyz;
      N=mat3(modelMatrix)*normal;
      C=color;tex=uv;
      gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
    }`;
  function skin(tower){
    return new T.ShaderMaterial({
      uniforms,vertexColors:true,vertexShader:vert,defines:tower?{DISTANT:1}:{},
      fragmentShader:common+`
        varying vec3 C;
        void main(){
          vec3 view=wp-cameraPosition;float dist=length(view);view/=dist;
          vec3 n=normalize(N);
          vec3 r=reflect(view,n);
          float facing=clamp(-dot(view,n),0.,1.);
          float isSun=max(0.,dot(n,sun));
          float rim=1.-facing;rim*=rim*rim;
          float peak=max(dot(r,sun),0.);
          vec3 c=sqrt(C);
          float grain=texture2D(hull,tex).r;
          // Bound local contrast and drop the boost before minification.
          grain+=clamp((grain-.5)*.13,-.037,.037)*(1.-smoothstep(4.,18.,dist));
          vec3 shade=vec3(.47,.595,.69)+n.y*.23;
          vec3 warm=mix(vec3(1.,.67,.33),vec3(1.,.87,.68),noon);
          #ifdef ECONOMY
            vec3 weathering=texture2D(wearB,tex*1.83).rgb;
            float dustMask=weathering.r*.81;
          #else
            float dustMask=texture2D(dust,tex*1.39).r;
          #endif
          float dirt=clamp(.67+dustMask*.77,.56,1.26);
          #ifdef DISTANT
            c*=.35+grain*.79;
            shade*=.84;
          #else
            float seams=smoothstep(.27,.48,grain);
            float split=smoothstep(.68,.87,grain)*smoothstep(.43,.57,dustMask);
            c=mix(c,vec3(.68,.67,.63),.56*split);
            #ifndef ECONOMY
              vec3 weathering=texture2D(wearB,tex*1.83).rgb;
            #endif
            bool wood=C.r>1.8*C.g&&C.g>1.75*C.b&&C.r<.32;
            float run=smoothstep(.59,.82,weathering.b);
            float erode=run*smoothstep(.38,.61,dustMask);
            c*=.58+.51*grain+.17*seams;
            c*=wood?.52+.91*weathering.g:.65+.62*weathering.r;
            c=mix(c,vec3(.39,.206,.105),erode*.48);
            c*=1.-.14*run;
            peak*=wood?.66:1.-.12*erode;
            c*=.71+.29*smoothstep(.01,.76,wp.y);
          #endif
          #ifndef DISTANT
          // Fixed light strips form local pools on dry interior surfaces.
          vec2 rel=abs(wp.xz-vec2(40.,-70.));
          bool foundry=rel.x<11.99&&rel.y<10.99&&wp.y<8.8;
          float wx=min(abs(wp.x+40.),abs(wp.x)),wz=min(abs(wp.z+104.),abs(wp.z+138.));
          bool ward=wx<11.95&&wz<9.94&&wp.y<7.88&&!(wp.x>-12.&&wp.z< -121.);
          if(foundry||ward){
            vec3 tint=foundry?vec3(1.,.73,.46):vec3(.57,.89,1.);
            float span=foundry?rel.x:wx;
            float pool=exp(-.11*span*span);
            float line=cos((foundry?rel.y:wz)*1.36);
            shade+=gridPower*tint*(.11+.39*pool)*(.85+.15*line);
            peak*=.35;isSun*=.36;
          }
          if(wp.y<-.1){
            float lamp=pow(max(0.,cos(wp.x*1.047)),4.);
            shade+=gridPower*vec3(.19,.31,.39)*(.52+lamp);
            isSun=.0;peak=.0;
          }
          #endif
          isSun*=1.-.91*max(cloud,night);peak*=1.-cloud*.45;
          c*=dirt*(shade+warm*isSun*.92);
          c+=mix(vec3(.12,.15,.19),vec3(.31,.4,.49),clamp(r.y+.3,0.,1.))*(.16+rim*.42)*grain;
          float p2=peak*peak;
          float p8=p2*p2;p8*=p8;
          float p16=p8*p8,p32=p16*p16;
          c+=warm*(p16*.4+p32*p32*p8*p2*p2*p2*1.7)*grain*dirt;
          c+=warm*pow(max(dot(sun,view),0.),46.)*.14;
          vec3 extra=vec3(0.);
          #ifdef DISTANT
            vec2 win=vec2(wp.x+wp.z,wp.y)*vec2(.46,.32);
            vec2 a=abs(fract(win)-.5);
            float on8=step(.70,fract(33.69*sin(dot(floor(win),vec2(7.65,32.89)))));
            extra+=vec3(1.,.71,.36)*step(.5,wp.y)*on8*night*gridPower*step(a.x,.24)*step(a.y,.148);
          #else
            extra+=localLight(wp)*(.31+.49*c);
            if(night>.01&&wp.y>=0.){
              extra+=portLamp(wp)*(.19+.53*c)*(1.-smoothstep(2.7,7.,wp.y));
              extra+=vec3(.054,.089,.118)*night*(.28+.72*rim)*grain;
            }
          #endif
          gl_FragColor=vec4(air(grade(c)+lampGlow(view,dist)+extra,view,dist),1.);
        }`
    })
  }
  const metal=skin(false),facade=skin(true);
  // Low tier: retain world-space wear, material type, lighting and fog.
  // Specialize the expensive specular and secondary texture paths.
  function specialize(fast){
    for(const mat of [metal,facade,floor?.material]){
      if(!mat||!!mat.defines.ECONOMY===fast)continue;
      if(fast)mat.defines.ECONOMY=1;
      else delete mat.defines.ECONOMY;
      mat.needsUpdate=true
    }
  }
  const reflectCam=new T.PerspectiveCamera();
  const buffer=new T.WebGLRenderTarget(8,8,{depthBuffer:true});
  // Rasterize moving silhouettes along the sunset axis in deck coordinates.
  // Only solid meshes on layer 1 contribute, leaving flares and sprites out.
  const caster=new T.OrthographicCamera(-42,42,42,-42,.1,160);
  caster.position.set(0,70,0);caster.up.set(0,0,-1);caster.lookAt(0,0,0);caster.layers.set(1);
  const shadowTex=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false});
  const mask=new T.ShaderMaterial({
    depthWrite:false,depthTest:false,side:T.DoubleSide,
    uniforms:{sun:{value:axis},center:{value:new T.Vector2()}},
    vertexShader:`
      uniform vec3 sun;uniform vec2 center;
      #include <skinning_pars_vertex>
      void main(){
        #include <begin_vertex>
        #include <skinbase_vertex>
        #include <skinning_vertex>
        vec4 p=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          p=instanceMatrix*p;
        #endif
        p=modelMatrix*p;
        gl_Position=vec4((p.xz-center-p.y*sun.xz/sun.y)/27.,0.,1.);
      }`,
    fragmentShader:'void main(){gl_FragColor=vec4(1.);}'
  });
  // The lights travel between scenes. Their construction scene stays parked.
  // Restore the caller's bindings even if compiling/drawing a child throws.
  function offscreen(active,target,eye,override=null){
    const previous=display.getRenderTarget(),face=display.getActiveCubeFace(),level=display.getActiveMipmapLevel();
    const saved=active.overrideMaterial;
    try{
      active.overrideMaterial=override;
      display.setRenderTarget(target);display.clear();display.render(active,eye)
    }finally{
      active.overrideMaterial=saved;
      display.setRenderTarget(previous,face,level)
    }
  }
  function shadowPass(active){
    const enabled=pref.quality==='high'||pref.quality==='ultra'||(!low&&pref.quality==='auto');
    deckUniforms.moving.value=enabled;
    if(!enabled)return;
    const n=pref.quality==='ultra'?1536:pref.quality==='auto'?768:1024;
    shadowTex.setSize(n,n);
    // Lock the moving projection to texel centres during sub-pixel motion.
    const step=54/n;
    mask.uniforms.center.value.set(round(p.eye.x/step)*step,round(p.eye.z/step)*step);
    caster.position.set(p.eye.x,70,p.eye.z);caster.updateMatrixWorld();
    offscreen(active,shadowTex,caster,mask)
  }
  let floor;
  const deckUniforms={...uniforms,center:mask.uniforms.center,cityMap:{value:null},projected:{value:shadowTex.texture},moving:{value:false},paint:{value:null},reflection:{value:buffer.texture},viewSize:{value:new T.Vector2()},useMirror:{value:false},mirrorWeight:{value:0}};
  function addDeck(deck,paint){
    paint.colorSpace=T.NoColorSpace;paint.anisotropy=low?2:8;deckUniforms.cityMap.value=paint;
    deck.colorSpace=T.NoColorSpace;deck.anisotropy=low?2:8;
    deckUniforms.paint.value=deck;
    const mat=new T.ShaderMaterial({
      extensions:{derivatives:true,shaderTextureLOD:true},
      uniforms:deckUniforms,vertexShader:`
      varying vec2 tex;varying vec3 wp;
      void main(){
        tex=uv;
        wp=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
      fragmentShader:common+`
      uniform sampler2D reflection,paint,projected,cityMap;uniform vec2 center;
      uniform bool moving;
      uniform vec2 viewSize;
      uniform bool useMirror;
      void main(){
        vec3 ray=wp-cameraPosition;float d=length(ray);ray/=d;
        vec2 q=wp.xz;
        vec2 uvDeck=.5+vec2(q.x,-q.y)/54.;
        vec2 dx=dFdx(uvDeck),dy=dFdy(uvDeck),cx=dFdx(tex),cy=dFdy(tex);
        float edgeDist=max(abs(q.x),abs(q.y))-27.;
        vec2 footprint=max(fwidth(q),vec2(.0001));
        float seam=clamp(fwidth(edgeDist)*.65,.015,.36);
        // Compute gradients in uniform flow, before the UV seam.
        vec3 base;
        if(edgeDist<-seam)base=texture2DGradEXT(paint,uvDeck,dx,dy).rgb;
        else if(edgeDist>seam)base=texture2DGradEXT(cityMap,tex,cx,cy).rgb;
        else base=mix(texture2DGradEXT(paint,uvDeck,dx,dy).rgb,texture2DGradEXT(cityMap,tex,cx,cy).rgb,smoothstep(-seam,seam,edgeDist));
        vec3 wear=texture2D(wearB,q*.223).rgb;
        #ifdef ECONOMY
        float mid=wear.r*.81;
        float broad=texture2D(dust,vec2(q.x+.52*q.y,q.y-.52*q.x)*.049).r;
        float fine=wear.b*.86;
        #else
        float mid=texture2D(dust,q*.157).r;
        float broad=texture2D(dust,vec2(q.x+.52*q.y,q.y-.52*q.x)*.049).r;
        float fine=texture2D(dust,q*.76).r;
        #endif
        float wet=smoothstep(.27,.51,broad*.85+mid*.48-.11*fine);
        bool shed=abs(q.y+70.)<11.99&&abs(q.x-40.)<12. || min(abs(q.y+104.),abs(q.y+138.))<10.&&min(abs(q.x+40.),abs(q.x))<12.;
        if(shed)wet=.0;
        if(!shed&&rainFilm>.001){
          float patch8=smoothstep(.96,1.29,sin(q.x*1.34+q.y*.27)+sin(q.y*1.81-q.x*.36));
          wet=mix(wet,clamp(.22+wet+.23*mid+.38*patch8,0.,1.),rainFilm);
        }
        float flecks=(mid-.39)*1.2+(fine-.42)*.71;
        float light=clamp(dot(base,vec3(.41,.39,.2))*1.9-.19,.1,1.);
        vec3 albedo=base*(.71+flecks*.68+.42*broad)*(.69+.57*wear.r);
        float film=shed?0.:rainFilm*smoothstep(.22,.65,broad+.22*wear.b);
        albedo*=1.-film*.33;
        albedo=mix(albedo,vec3(.41,.437,.45)*mid,.30*smoothstep(.52,.61,fine));
        vec3 reflected=reflect(ray,vec3(0.,1.,0.));
        float angle=clamp(1.+ray.y,0.,1.);
        vec2 shift=vec2(mid-fine,broad-fine*.42-mid*.58)*vec2(.12,.29);
        shift*=mix(1.,.13,wet)*(.48+.52*angle);
        float rings=film>.12?drops15(q,max(footprint.x,footprint.y)):0.;
        shift+=vec2(.038,-.053)*rings;
        vec3 ref;
        if(useMirror){
          vec2 coord=gl_FragCoord.xy/viewSize;
          vec2 uv=vec2(coord.x,1.-coord.y)+shift;
          ref=texture2D(reflection,clamp(uv,.002,.998)).rgb;
        }else{
          // A rough dry deck has no sharp sky lobe.
          ref=mix(vec3(.47,.57,.67),vec3(.18,.39,.56),clamp(reflected.y,0.,1.));
          #ifdef ECONOMY
          ref=mix(ref,vec3(.44,.52,.6),film*cloud);
          #else
          if(film>.04)ref=atmosphere(normalize(reflected+vec3(shift.x,shift.y,0.)));
          #endif
        }
        float gloss=dot(sun,normalize(reflected+vec3(shift.x,shift.y,0.)));
        float spec=pow(max(0.,gloss),37.)*.29+pow(max(0.,gloss),340.)*1.3;
        float fresnel=(.12+.74*angle*angle)*(.3+wet*.64);
        vec3 color=albedo*mix(vec3(.49,.62,.74),vec3(.74,.78,.79),light)*(.94-.22*wet);
        float shine=shed?0.:fresnel*(.57+.38*light);
        shine=mix(shine*.69,min(.85,shine+.29),film);
        color=mix(color,ref,shine);
        color+=vec3(.10,.16,.21)*film*angle*smoothstep(.42,.59,wear.r);
        color+=(1.-max(night,cloud))*vec3(1.,.64,.26)*spec*light*(.16+.69*wet+flecks*.27);
        color*=.89+mid*.23;
        if(moving&&max(abs(q.x-center.x),abs(q.y-center.y))<26.9){
          vec2 uv=.5+(q-center)/54.;
          vec2 off=vec2(.00064,.00036)*(1.+.53*min(2.,d*.05));
          float shadow=(texture2D(projected,uv+off).r+texture2D(projected,uv-off).r
            +texture2D(projected,uv+vec2(-off.y,off.x)).r+texture2D(projected,uv+vec2(off.y,-off.x)).r)*.25;
          color*=mix(vec3(1.),vec3(.42,.53,.67),shadow*light*(1.-.82*max(night,cloud))*(1.-smoothstep(23.,26.8,max(abs(q.x-center.x),abs(q.y-center.y)))));
        }
        // One union, not three intersecting coplanar solids. Pixel-filter
        // paint independently from the raised traffic studs above it.
        vec2 pad=abs(q-vec2(43.,0.));
        vec2 upright=clamp(.5+(vec2(.395,3.5)-vec2(abs(pad.x-2.),pad.y))/footprint,0.,1.);
        vec2 crossbar=clamp(.5+(vec2(2.,.43)-pad)/footprint,0.,1.);
        float ink=max(upright.x*upright.y,crossbar.x*crossbar.y);
        color=mix(color,(vec3(.77,.79,.77)+.041*crossbar.x*crossbar.y)*(.92+.19*mid-.24*film),ink);
        vec3 reflectedLamp=localLight(wp)*(.45+.6*wet)+vec3(.24,.31,.35)*rings;
        if(night>.01)reflectedLamp+=portLamp(wp)*(.47+.28*film);
        float line8=abs(abs(q.x)-8.45);
        float runway8=exp(-1.08*line8*line8)*smoothstep(-24.,-11.,q.y)*(1.-smoothstep(15.,21.,q.y));
        vec3 guide8=mix(vec3(.04,.31,.38),vec3(.57,.19,.043),step(0.,q.x));
        reflectedLamp+=runway8*guide8*night*(.16+wet*.45)*smoothstep(.12,.63,mid);
        gl_FragColor=vec4(air(grade(color)+lampGlow(ray,d)+reflectedLamp,ray,d),1.);
      }`
    });
    // Six static stair shafts used to force discard in the shader over
    // the whole screen. Match the original cutouts with real edges so
    // opaque props and architecture can reject hidden fragments early.
    const shafts=[[-40,-33],[0,-33],[40,-33],[-40,-51],[0,-51],[-50,-59]];
    const xs=[...new Set([-60,60,...shafts.flatMap(([x])=>[x-2,x+2])])].sort((a,b)=>a-b);
    const zs=[...new Set([-160,26,...shafts.flatMap(([,z])=>[z-5,z+5])])].sort((a,b)=>a-b);
    const pos=[],uv=[],idx=[];
    for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){
      const x=.5*(xs[i]+xs[i-1]),z=.5*(zs[j]+zs[j-1]);
      if(shafts.some(([a,b])=>abs(x-a)<2&&abs(z-b)<5))continue;
      const k=pos.length/3;
      for(const b of [zs[j-1],zs[j]])for(const a of [xs[i-1],xs[i]]){
        pos.push(a,-b-67,0);uv.push(.5+a/120,(26-b)/186)
      }
      idx.push(k,k+2,k+1,k+1,k+2,k+3)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
    floor=new T.Mesh(g,mat);floor.renderOrder=1;
    floor.position.z=-67;floor.rotation.x=-PI*.5;scene.add(floor)
  }
  function reflection(active,camera,world=null){
    shadowPass(active);
    const w=display.domElement.width,h=display.domElement.height;
    const factor=world ? .26 : pref.quality==='ultra'?.56:.36;
    const enable=pref.quality==='ultra'||pref.quality==='high'||(pref.quality==='auto'&&!low&&density>.84&&!touch());
    deckUniforms.viewSize.value.set(w,h);
    const fade=world?(world.wide?smooth(clamp((65-abs(camera.position.x-180))/11))*smooth(clamp((22-camera.position.y)/5)):0):1;
    deckUniforms.mirrorWeight.value=enable?fade:0;
    deckUniforms.useMirror.value=enable&&fade>0;
    if(!deckUniforms.useMirror.value)return;
    const ratio=min(factor,1500/w,1100/h);
    buffer.setSize(Math.ceil(w*ratio),Math.ceil(h*ratio));
    reflectCam.copy(camera);
    reflectCam.position.y=2*(world?world.water[0].position.y:0)-camera.position.y;
    reflectCam.rotation.x*=-1;reflectCam.rotation.z*=-1;
    reflectCam.updateMatrixWorld();
    // Only the port deck or island sea samples this attachment.
    const readers=world?world.water:[floor],visible=readers.map(o=>o.visible);
    const position=sky.position.clone();
    try{
      sky.position.copy(reflectCam.position);
      for(const o of readers)o.visible=false;
      offscreen(active,buffer,reflectCam)
    }finally{
      readers.forEach((o,i)=>o.visible=visible[i]);
      sky.position.copy(position)
    }
  }
  function quality(){
    specialize(pref.quality==='low'||(pref.quality==='auto'&&low));
    const ceiling=display.capabilities.getMaxAnisotropy()||1;
    const target=min(ceiling,pref.quality==='ultra'?8:pref.quality==='high'?4:low?1:4);
    for(const t of [grit,hull,uniforms.wearB.value]){
      if(t.anisotropy!==target){t.anisotropy=target;t.needsUpdate=true}
    }
    const aa=display.getContext().getContextAttributes().antialias;
    return {filter:target,software:low,edge:aa?'MSAA':pref.quality==='high'||pref.quality==='ultra'?'no MSAA, scaled buffer':'no MSAA, analytic markings'}
  }
  return {quality,common,deckUniforms,shadowPass,contacts,contactHas:contacts.has,sun,hemi,sky,metal,facade,axis,addDeck,reflection,uniforms}
}
