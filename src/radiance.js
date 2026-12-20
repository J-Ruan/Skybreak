// Single reusable contact batch. Never project a screen-space halo through walls.
// x,z are on the receiver, u,v are in the local frame of the moving occluder.
function contactBatch(){
  const buffer=new Float32Array(256*6*6),geo=new T.BufferGeometry(),owners=new Set();
  const attr=new T.InterleavedBuffer(buffer,6).setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',new T.InterleavedBufferAttribute(attr,3,0));
  geo.setAttribute('ao',new T.InterleavedBufferAttribute(attr,3,3));
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`attribute vec3 ao;varying vec3 edge;
      void main(){edge=ao;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 edge;
      void main(){
        vec2 uv=abs(edge.xy);
        float d=max(uv.x,uv.y)+.21*dot(uv,uv);
        gl_FragColor=vec4(.018,.035,.063,edge.z*(1.-smoothstep(.35,1.,d)));
      }`
  }));
  mesh.frustumCulled=false;mesh.renderOrder=-2;mesh.name='dynamic-contact';
  let i;
  function stamp(owner,x,y,z,w,d,a,c=1,sn=0){
    const dist=hypot(x-camera.position.x,z-camera.position.z);
    if(dist>=34||i+36>buffer.length)return;
    owners.add(owner);
    a*=clamp((34-dist)*.14);
    for(const k of [0,1,2,2,1,3]){
      const u=k&1?1:-1,v=k&2?1:-1;
      buffer[i++]=x+c*w*u-sn*d*v;buffer[i++]=y+.013;buffer[i++]=z+sn*w*u+c*d*v;
      buffer[i++]=u;buffer[i++]=v;buffer[i++]=a
    }
  }
  function clear(){mesh.removeFromParent();owners.clear()}
  function sync(){
    if(mesh.parent!==scene)scene.add(mesh);
    i=0;owners.clear();
    for(const v of fleet.cars){
      stamp(v,v.x,v.y,v.z,v.w*1.57,v.d*1.47,.72,v.c,v.sn);
      for(const {pivot} of v.wheels){
        const a=fleet.transform(v,pivot.position.x,pivot.position.z);
        stamp(v,a.x,v.y,a.z,.37,.55,.86,v.c,v.sn)
      }
    }
    for(const o of portDamage.list)if(o.type!==0&&!o.box.off&&o.group.visible)
      stamp(o,o.x,0,o.z,o.width*.72+.23,o.depth*.7+.41,.67);
    if(s.match)for(const d of s.match.world.doors)if(!d.b.off)stamp(d,d.b.x,0,d.b.z,1.96,.53,.68);
    mesh.visible=i>0;geo.setDrawRange(0,i/6);attr.needsUpdate=true
  }
  return {sync,clear,has:o=>owners.has(o)}
}

// Atlas architecture uses the same display-referred lighting as the harbour.
// Attribute selection happens once per vertex, no per-material draw splitting.
function atlasFinish(lit,wide,base,cover){
  const uniforms={...lit.deckUniforms,surfaceB:{value:base},coverB:{value:cover}};
  const defs=wide?{ISLAND:1}:{};
  const paint=new T.ShaderMaterial({
    uniforms,defines:defs,vertexColors:true,
    vertexShader:`
    varying vec3 wp,N,pigment;varying vec2 tex;
    void main(){
      wp=position;N=normal;pigment=sqrt(color);
      tex=vec2(abs(N.x)>.68?position.z:position.x,abs(N.y)>.68?position.z:position.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:lit.common+`
    varying vec3 pigment;
    uniform sampler2D coverB;
    void main(){
      vec3 ray=wp-cameraPosition;float d=length(ray);ray/=d;
      vec3 n=normalize(N),r=reflect(ray,n);
      vec3 detail=texture2D(wearB,tex*.31).rgb;
      float grit=texture2D(dust,tex*.72).r;
      float closeB=1.-smoothstep(16.,62.,d);
      float streak=smoothstep(.49,.83,detail.b);
      float occlusion=mix(.56,1.,smoothstep(.0,1.4,wp.y+.64*streak));
      float coat=step(.21,abs(pigment.r-pigment.b));
      float rim=1.-abs(dot(ray,n));
      vec3 tint=pigment*(.50+.76*detail.r+.28*grit);
      tint*=1.-streak*(.071+.067*coat)*closeB;
      tint=mix(tint,vec3(.48,.39,.28),coat*smoothstep(.52,.67,grit)*streak);
      vec3 ambient=vec3(.61,.72,.84)+n.y*.16;
      float direct=max(0.,dot(n,sun))*(1.-.84*max(night,cloud));
      vec3 bounce=vec3(.0);
      float h=wp.y;
      #ifdef ISLAND
        // Walls, cabinet faces and the underside of the existing slab.
        float under=texture2D(coverB,vec2(.5+wp.x/640.,.5-wp.z/640.)).r;
        if(h<3.66&&under>.5){
          bounce=vec3(.35,.31,.22)*under;direct*=.23;
        }
      #else
        // Lamps track the actual ceiling channels, building B and ticket windows.
        if(abs(wp.x-34.)<14.5&&abs(wp.z+6.)<12.&&h<5.9){
          float line=min(abs(mod(wp.x+4.,8.)-4.),abs(wp.x-46.));
          bounce=vec3(1.,.73,.45)*(.13+.48/(1.+line*line));direct*=.14;
        }
        if(abs(wp.x)<14.&&abs(wp.z)<20.&&h<11.){
          bounce=vec3(.36,.83,.91)*(.17+.28/(1.+abs(abs(wp.x)-10.)));direct*=.36;
        }
      #endif
      vec3 c=tint*(ambient+direct*vec3(.78,.65,.49)+bounce)*occlusion;
      c+=vec3(.32,.54,.69)*rim*rim*(.07+coat*.17);
      c+=vec3(1.,.81,.52)*pow(max(dot(r,sun),0.),26.)*direct*(.13+.51*coat)*detail.r;
      // Dark glazing and luminous recessed strips are explicit palette entries.
      if(distance(pigment,vec3(.125,.215,.265))<.022||distance(pigment,vec3(.24,.44,.48))<.026)
        c+=mix(vec3(.026,.065,.08),vec3(.28,.51,.67),smoothstep(-.04,.42,r.y))*(.51+rim*rim);
      vec3 bulb=vec3(0.);
      #ifdef ISLAND
        bulb+=under*night*vec3(.128,.078,.032)*(1.-smoothstep(2.9,3.72,h));
      #endif
      if(pigment.r>.96&&pigment.g>.81&&pigment.b<.82)bulb=vec3(.64,.51,.31);
      gl_FragColor=vec4(air(grade(c)+bulb+localLight(wp)*.42,ray,d),1.);
    }`
  });
  const ground=new T.ShaderMaterial({
    extensions:{derivatives:true},
    uniforms,defines:defs,vertexShader:`
    varying vec2 tex;varying vec3 wp;
    #ifdef ISLAND
      attribute vec3 room15;varying vec3 room;
    #endif
    void main(){
      #ifdef ISLAND
        room=room15;
      #endif
      tex=uv;wp=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:lit.common+`
    uniform sampler2D surfaceB,coverB,projected;
    #ifdef ISLAND
      varying vec3 room;
    #endif
    uniform bool moving;uniform vec2 center;
    void main(){
      vec2 q=wp.xz;
      vec3 ray=wp-cameraPosition;float d=length(ray);ray/=d;
      vec3 albedo=texture2D(surfaceB,tex).rgb;
      vec3 maskB=texture2D(coverB,tex).rgb;
      vec3 grain=texture2D(wearB,q*.277).rgb;
      float rock=texture2D(dust,q*.69).r;
      float patchB=texture2D(dust,q*.076).r;
      float roof=maskB.r;
      vec3 pool=vec3(.0);
      #ifdef ISLAND
        vec2 footprint=max(fwidth(q),vec2(.0001));
        if(room.z>.5){
          vec2 local=q-room.xy;
          vec2 tile=local/(room.z<1.5?vec2(1.85,.209):room.z<2.5?vec2(.62):vec2(3.));
          if(room.z<1.5)tile.x+=.42*floor(tile.y);
          vec2 spacing=room.z<1.5?vec2(1.85,.209):room.z<2.5?vec2(.62):vec2(3.);
          vec2 grout=1.-smoothstep(vec2(.0),footprint+.004,abs(fract(tile+.5)-.5)*spacing);
          grout*=min(vec2(1.),.014/footprint);
          // This branch replaces the terrain layer, also beneath the worktops.
          roof=1.;
          vec2 a=abs(local);
          float band=fract(dot(floor(tile),vec2(.17,.41)));
          vec3 oak=vec3(.49,.324,.202)*(.63+.72*grain.g);
          vec3 tileColor=mix(vec3(.49,.55,.54),vec3(.25,.37,.37),step(6.,a.x));
          albedo=room.z<1.5?oak:room.z<2.5?tileColor:vec3(.485,.47,.43);
          albedo*=.91+.16*band-.36*max(grout.x,grout.y);
          float wall=min(8.-a.x,6.-a.y+1.3*(1.-smoothstep(1.1,2.3,a.x)));
          float foot=max(abs(a.x-5.)-1.5,a.y-.5);
          albedo*=mix(.36,1.,smoothstep(.0,.78,min(wall,foot)));
          float edge=max(a.x-1.12,abs(local.y-4.94)-.54);
          vec3 mat=room.z<1.5?vec3(.19,.235,.239):vec3(.77,.521,.15);
          if(edge<0.)albedo=mat*(.67+.4*grain.b+.32*step(-.067,edge));
          float lamp=1./(1.+.25*(a.x-3.)*(a.x-3.)+.1*a.y*a.y);
          pool=(room.z<1.5?vec3(.94,.67,.4):vec3(.64,.81,.88))*(.24+.69*lamp);
        }else{
        float road=maskB.g;
        float moss=smoothstep(.45,.65,grain.g+.6*(rock-.39));
        albedo*=mix(vec3(.87,.94,.78)+moss*vec3(.18,.15,.07),vec3(1.),road);
        float shoulder=4.*road*(1.-road);
        float bank=1.-smoothstep(0.,3.5,abs(abs(q.x-180.)-30.));
        float mud=smoothstep(.39,.58,patchB+.35*(grain.b-.5));
        albedo=mix(albedo,vec3(.48,.355,.216),mud*(1.-road)*.57);
        albedo=mix(albedo,vec3(.58,.52,.43),shoulder*(.37+.52*rock));
        albedo*=1.+(1.-road)*(.58*(patchB-.4)+.48*(grain.g-.49));
        float fleck=smoothstep(.51,.59,rock)*smoothstep(.44,.64,patchB);
        albedo+=vec3(.145,.124,.084)*fleck*(1.-smoothstep(9.,33.,d));
        albedo*=1.-bank*(1.-road)*(.16+.48*mud);
        grain.r=mix(.51,grain.r,road);
        }
      #else
        float line=min(abs(mod(q.x+4.,8.)-4.),abs(q.x-46.));
        pool=vec3(.44,.32,.18)*roof/(1.+line*line*.42);
        if(abs(q.x)<14.)pool=vec3(.16,.36,.44)*roof/(1.+.24*pow(abs(abs(q.x)-10.),2.));
      #endif
      float rainPixel=length(fwidth(q));
      float wet=rainFilm*(1.-roof);
      float mirror=wet*smoothstep(.29,.56,patchB+.25*(grain.b-.5));
      float detail=.03+rock*.69+grain.r*.82+patchB*.68;
      vec3 c=albedo*detail*(vec3(.98,1.,1.03)+pool-.16*roof);
      c*=1.-.31*wet;
      float angle=clamp(1.+ray.y,0.,1.);
      c=mix(c,vec3(.55,.69,.78),(.08+.55*angle*angle)*mirror);
      if(mirror>.06)c+=vec3(.32,.41,.47)*mirror*drops15(q,rainPixel);
      if(moving){
        vec2 v=(q-center)/54.;
        float fade=1.-smoothstep(.41,.49,max(abs(v.x),abs(v.y)));
        c*=1.-.45*texture2D(projected,v+.5).r*fade*(1.-.75*cloud);
      }
      gl_FragColor=vec4(air(grade(c)+localLight(wp)*(.38+.55*mirror),ray,d),1.);
    }`
  });
  return {paint,ground}
}

// The strait lies only in the four non-walkable sea rectangles. No water
// geometry above bridge decks or the shallow crossing.
function strait(lit){
  return new T.ShaderMaterial({
    extensions:{derivatives:true},
    uniforms:lit.deckUniforms,
    vertexShader:`varying vec3 wp;
      void main(){
        wp=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:lit.common+`
      uniform sampler2D reflection;uniform vec2 viewSize;uniform bool useMirror;uniform float mirrorWeight;
      void main(){
        vec3 ray=wp-cameraPosition;float d=length(ray);ray/=d;
        vec2 q=wp.xz;
        float edge=min(30.-abs(q.x-180.),min(abs(abs(q.y)-110.)-6.,abs(q.y)-6.));
        vec2 flow=vec2(.032,-.05)*clock;
        vec2 currents=texture2D(wearB,q*vec2(.17,.041)+flow).gb+
                      texture2D(wearB,q.yx*vec2(.104,.27)-flow*.64).bg-1.;
        float footprint=length(fwidth(q));
        float drops=rainFilm>.02?rainFilm*drops15(q,footprint):0.;
        currents+=vec2(.24,-.37)*drops;
        float phase=dot(q,vec2(3.1,1.7));
        float ripple=sin(phase+clock*1.86+currents.y*4.)*(1.-smoothstep(.6,3.,fwidth(phase)));
        vec3 n=normalize(vec3(currents.x*.4+.048*ripple,1.,currents.y*.33));
        vec3 r=reflect(ray,n);
        vec3 sky=mix(vec3(.54,.67,.73),atmosphere(r),.64);
        if(useMirror){
          vec2 uv=gl_FragCoord.xy/viewSize;
          sky=mix(sky,texture2D(reflection,clamp(vec2(uv.x,1.-uv.y)+currents*.094,.002,.998)).rgb,.73*mirrorWeight);
        }
        float glint=pow(max(0.,dot(r,sun)),85.);
        vec2 pier=vec2(abs(q.x-180.)-27.,abs(abs(q.y)-110.)-6.3);
        float radius=length(pier*vec2(1.,.66));
        float wake=(1.-smoothstep(1.,7.,radius))*(.5+.5*sin(radius*6.5-clock*2.+currents.y*3.));
        float shoal=1.-smoothstep(.25,7.,edge+.94*currents.y-.91*wake);
        vec3 water=mix(vec3(.021,.196,.26),vec3(.137,.485,.445),shoal);
        float rim=1.-clamp(-dot(n,ray),0.,1.);
        water=mix(water,sky,.13+.59*rim*rim);
        water+=vec3(.07,.135,.14)*smoothstep(-.28,.55,currents.x+.39*ripple);
        water+=vec3(.36,.49,.54)*drops;
        water+=glint*vec3(1.,.77,.47)*(1.-cloud);
        water+=shoal*smoothstep(.26,.67,currents.x+.34*ripple+.31*wake)*.48;
        water+=vec3(.31,.53,.53)*wake*.51;
        water+=vec3(.095,.152,.16)*(1.-smoothstep(.04,.36,edge+currents.y));
        gl_FragColor=vec4(air(grade(water),ray,d),1.);
      }`
  })
}

// Extrude cables in camera space. A one-pixel skirt integrates subpixel
// coverage without a depth bias or any geometry through the parapets.
function staysB(w,segments){
  const p=[],other=[],side=[];
  for(const [a,b] of segments){
    for(const k of [0,1,2,2,1,3]){
      p.push(...(k&2?b:a));other.push(...(k&2?a:b));side.push((k&1?1:-1)*(k&2?-1:1))
    }
  }
  const g=w.own(new T.BufferGeometry());
  for(const [key,data,n] of [['position',p,3],['other',other,3],['sideB',side,1]])g.setAttribute(key,new T.Float32BufferAttribute(data,n));
  const mat=w.own(new T.ShaderMaterial({
    extensions:{derivatives:true},
    transparent:true,depthWrite:false,forceSinglePass:true,side:T.DoubleSide,fog:true,
    uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),heightB:{value:540},weatherB:environment.lit.uniforms.frontWeather},
    vertexShader:`
      #include <fog_pars_vertex>
      uniform float heightB;attribute vec3 other;attribute float sideB;
      varying float lateral;
      void main(){
        vec4 mvPosition=modelViewMatrix*vec4(position,1.);
        vec3 q=(modelViewMatrix*vec4(other,1.)).xyz;
        vec2 t=mvPosition.xy*q.z-q.xy*mvPosition.z;
        float pixel=2.*abs(mvPosition.z)/(heightB*projectionMatrix[1][1]);
        lateral=sideB*sign(other.y-position.y)*(.09+pixel);
        mvPosition.xy+=vec2(-t.y,t.x)*sideB*(.09+pixel)/max(length(t),.00001);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      uniform vec4 weatherB;varying float lateral;
      void main(){
        float f=max(.0001,fwidth(lateral));
        float coverage=clamp((.09-abs(lateral))/f+.5,0.,min(1.,.18/f));
        gl_FragColor=vec4(vec3(.84,.8,.69)*(1.-.59*weatherB.z),coverage);
        #include <fog_fragment>
      }`
  }));
  const o=new T.Mesh(g,mat);
  o.onBeforeRender=()=>{mat.uniforms.heightB.value=cv.height};scene.add(o)
}
