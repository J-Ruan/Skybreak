// Cloudport lighting. The panorama, reflection and the cast-shadow projection
// all share a sun axis. Surface microdetail remains in metres at every FOV.
function lighting(scene){
  const axis=new V(-.58,.44,-.81).normalize();
  const sun=new T.DirectionalLight(0xffd49f,3.35);
  sun.position.copy(axis);
  scene.add(sun,new T.HemisphereLight(0xc0dfff,0x655957,1.45));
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
  const filter=new T.PMREMGenerator(display);
  scene.environment=filter.fromEquirectangular(env).texture;
  filter.dispose();env.dispose();
  const uniforms={lampAxis:{value:new V()},gridPower:{value:1},pano:{value:pano},hull:{value:hull},dust:{value:grit},sun:{value:axis},clock:{value:0}};
  const common=`
    uniform vec3 sun;
    uniform sampler2D pano,hull,dust;
    uniform float clock,gridPower;
    uniform vec3 lampAxis;
    vec3 lampGlow(vec3 ray,float dist){
      float spot=dot(normalize(ray),lampAxis);
      return vec3(.87,.93,1.)*(.39*smoothstep(.947,.99,spot)+.29*smoothstep(.987,.998,spot))/(1.+.013*dist*dist);
    }
    varying vec3 wp;
    varying vec2 tex;
    varying vec3 N;
    vec3 atmosphere(vec3 dir){
      float phi=atan(dir.x,-dir.z);
      float a=abs(phi);
      // Map the visible front panorama rectilinearly in azimuth, continue
      // around the back through the cool cloud bank rather than repeat the sun.
      float u=.513+phi*.258;
      float v=.35+.593*asin(clamp(dir.y,-1.,1.));
      vec3 front=texture2D(pano,vec2(u,v)).rgb;
      if(a>1.45){
        float backU=.743-.138*(3.14159-a)*sign(phi);
        vec3 reverse=texture2D(pano,vec2(backU,v)).rgb;
        front=mix(front,reverse,smoothstep(1.45,1.98,a));
      }
      return mix(front,vec3(.062,.145,.191),smoothstep(.80,.97,dir.y));
    }
    vec3 air(vec3 rgb,vec3 ray,float distanceToEye){
      float l=pow(max(dot(sun,ray),0.),8.);
      vec3 haze=mix(vec3(.54,.64,.69),vec3(1.,.69,.39),l);
      float d=max(0.,distanceToEye-7.);
      return mix(rgb,haze,1.-exp(-d*(.0035+.000035*d)));
    }
    vec3 grade(vec3 rgb){
      return max(rgb*.98+vec3(-.008,.006,.012),vec3(.0));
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
      float glare=dot(dir,sun);
      c+=vec3(1.,.62,.28)*(.24*pow(max(glare,0.),32.)+.57*pow(max(glare,0.),550.));
      gl_FragColor=vec4(grade(c),1.);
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
          float rim=pow(1.-facing,3.);
          float peak=max(dot(r,sun),0.);
          vec3 c=sqrt(C);
          float grain=texture2D(hull,tex).r;
          vec3 shade=vec3(.47,.595,.69)+n.y*.23;
          vec3 warm=vec3(1.,.67,.33);
          float dustMask=texture2D(dust,tex*1.39).r;
          float dirt=clamp(.67+dustMask*.77,.56,1.26);
          #ifdef DISTANT
            c*=.35+grain*.79;
            shade*=.84;
          #else
            float seams=smoothstep(.27,.48,grain);
            float split=smoothstep(.68,.87,grain)*smoothstep(.43,.57,dustMask);
            c=mix(c,vec3(.68,.67,.63),.56*split);
            c*=.58+.51*grain+.17*seams;
            c*=.71+.29*smoothstep(.01,.76,wp.y);
          #endif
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
          c*=dirt*(shade+warm*isSun*.92);
          c+=mix(vec3(.12,.15,.19),vec3(.31,.4,.49),clamp(r.y+.3,0.,1.))*(.16+rim*.42)*grain;
          c+=warm*(pow(peak,16.)*.4+pow(peak,78.)*1.7)*grain*dirt;
          c+=warm*pow(max(dot(sun,view),0.),46.)*.14;
          gl_FragColor=vec4(air(grade(c+lampGlow(view,dist)),view,dist),1.);
        }`
    })
  }
  const metal=skin(false),facade=skin(true);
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
  function shadowPass(){
    const enabled=pref.quality==='high'||pref.quality==='ultra'||(!low&&pref.quality==='auto');
    deckUniforms.moving.value=enabled;
    if(!enabled)return;
    const n=pref.quality==='ultra'?1536:pref.quality==='auto'?768:1024;
    shadowTex.setSize(n,n);
    mask.uniforms.center.value.set(p.eye.x,p.eye.z);
    caster.position.set(p.eye.x,70,p.eye.z);caster.updateMatrixWorld();
    display.setRenderTarget(shadowTex);display.clear();
    scene.overrideMaterial=mask;display.render(scene,caster);scene.overrideMaterial=null;
    display.setRenderTarget(null)
  }
  let floor;
  const deckUniforms={...uniforms,center:mask.uniforms.center,cityMap:{value:null},projected:{value:shadowTex.texture},moving:{value:false},paint:{value:null},reflection:{value:buffer.texture},viewSize:{value:new T.Vector2()},useMirror:{value:false}};
  function addDeck(deck,paint){
    paint.colorSpace=T.NoColorSpace;paint.anisotropy=low?2:8;deckUniforms.cityMap.value=paint;
    deck.colorSpace=T.NoColorSpace;deck.anisotropy=low?2:8;
    deckUniforms.paint.value=deck;
    const mat=new T.ShaderMaterial({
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
        if((abs(q.y+33.)<5. && min(abs(q.x),abs(abs(q.x)-40.))<2.) ||
           (abs(q.y+51.)<5. && min(abs(q.x),abs(q.x+40.))<2.) ||
           (abs(q.y+59.)<5. && abs(q.x+50.)<2.)) discard;
        vec3 base=max(abs(q.x),abs(q.y))<27.?texture2D(paint,.5+vec2(q.x,-q.y)/54.).rgb:texture2D(cityMap,tex).rgb;
        float mid=texture2D(dust,q*.157).r;
        float broad=texture2D(dust,vec2(q.x+.52*q.y,q.y-.52*q.x)*.049).r;
        float fine=texture2D(dust,q*.76).r;
        float wet=smoothstep(.27,.51,broad*.85+mid*.48-.11*fine);
        float flecks=(mid-.39)*1.2+(fine-.42)*.71;
        float light=clamp(dot(base,vec3(.41,.39,.2))*1.9-.19,.1,1.);
        vec3 albedo=base*(.71+flecks*.68+.42*broad);
        albedo=mix(albedo,vec3(.41,.437,.45)*mid,.30*smoothstep(.52,.61,fine));
        vec3 reflected=reflect(ray,vec3(0.,1.,0.));
        float angle=clamp(1.+ray.y,0.,1.);
        vec2 shift=vec2(mid-fine,broad-fine*.42-mid*.58)*vec2(.12,.29);
        shift*=mix(1.,.17,wet)*(.48+.52*angle);
        vec3 ref;
        if(useMirror){
          vec2 coord=gl_FragCoord.xy/viewSize;
          vec2 uv=vec2(coord.x,1.-coord.y)+shift;
          ref=texture2D(reflection,clamp(uv,.002,.998)).rgb;
        }else{
          ref=atmosphere(normalize(reflected+vec3(shift.x,shift.y,0.)));
        }
        float gloss=dot(sun,normalize(reflected+vec3(shift.x,shift.y,0.)));
        float spec=pow(max(0.,gloss),37.)*.29+pow(max(0.,gloss),340.)*1.3;
        float fresnel=(.12+.74*angle*angle)*(.3+wet*.64);
        vec3 color=albedo*mix(vec3(.49,.62,.74),vec3(.74,.78,.79),light)*(.94-.22*wet);
        color=mix(color,ref,fresnel*(.57+.38*light));
        color+=vec3(1.,.64,.26)*spec*light*(.16+.69*wet+flecks*.27);
        color*=.89+mid*.23;
        if(moving&&max(abs(q.x-center.x),abs(q.y-center.y))<26.9){
          vec2 uv=.5+(q-center)/54.;
          vec2 off=vec2(.00064,.00036)*(1.+.53*min(2.,d*.05));
          float shadow=(texture2D(projected,uv+off).r+texture2D(projected,uv-off).r
            +texture2D(projected,uv+vec2(-off.y,off.x)).r+texture2D(projected,uv+vec2(off.y,-off.x)).r)*.25;
          color*=mix(vec3(1.),vec3(.42,.53,.67),shadow*light);
        }
        gl_FragColor=vec4(air(grade(color+lampGlow(ray,d)),ray,d),1.);
      }`
    });
    floor=new T.Mesh(new T.PlaneGeometry(120,186),mat);
    floor.position.z=-67;floor.rotation.x=-PI*.5;scene.add(floor)
  }
  function reflection(camera){
    shadowPass();
    const w=display.domElement.width,h=display.domElement.height;
    const factor=pref.quality==='ultra'?.65:.45;
    const enable=pref.quality==='ultra'||pref.quality==='high'||(pref.quality==='auto'&&!low&&density>.84&&!touch());
    deckUniforms.viewSize.value.set(w,h);
    deckUniforms.useMirror.value=enable;
    if(!enable)return;
    const ratio=min(factor,1500/w,1100/h);
    buffer.setSize(Math.ceil(w*ratio),Math.ceil(h*ratio));
    reflectCam.copy(camera);
    reflectCam.position.y*=-1;
    reflectCam.rotation.x*=-1;reflectCam.rotation.z*=-1;
    reflectCam.updateMatrixWorld();
    sky.position.copy(reflectCam.position);
    floor.visible=false;
    display.setRenderTarget(buffer);display.clear();display.render(scene,reflectCam);display.setRenderTarget(null);
    floor.visible=true;sky.position.copy(camera.position)
  }
  return {sky,metal,facade,axis,addDeck,reflection,uniforms}
}
