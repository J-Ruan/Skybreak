// The same lighting rig reaches the skin, cornea, hair cards and flight gear.
// All positions are local to the animated head bone. Only the eyelids and
// lashes use blend shapes. The two eyes have separate pivots and converge.
const portraits=(()=>{
  const T=THREE,atlas=/*CAST_ATLAS*/,layout=/*CAST_LAYOUT*/;
  let source='/*CAST_DATA*/',buffer;
  const maps=new Map(),loader=new T.TextureLoader(),pending=new Set();
  const ready=()=>Promise.all(pending);
  function preload(i){sceneryObjects(()=>{for(const [key] of layout[i])texture(key)})}
  function texture(id){
    if(!maps.has(id)){
      let t;
      const p=new Promise((ok,fail)=>{t=loader.load(atlas[id],ok,undefined,fail)});
      pending.add(p);p.then(()=>pending.delete(p),()=>pending.delete(p));
      t.colorSpace=T.SRGBColorSpace;
      t.anisotropy=4;maps.set(id,t)
    }
    return maps.get(id)
  }
  const looks=[
    [0xf6ddc7,0xe1b68d,.58,0],[0xffe4d1,0xcc9960,0,1],
    [0xffeadb,0x997379,0,0],[0xe2c1af,0xffefcd,.89,0],
    [0xfac5ac,0xcaad98,.55,0],[0xffdfd5,0x8b7582,0,2],
    [0xf8ccaf,0xe3986b,.37,0],[0xe0bf9e,0xfffffe,.82,3]
  ];
  function skinShader(shader){
    const {beard,paint}=this.userData;
    shader.uniforms.beard={value:beard};shader.uniforms.paint={value:paint};
    shader.vertexShader='varying vec3 castPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncastPos=position;');
    shader.fragmentShader=`
      varying vec3 castPos;
      uniform float beard,paint;
      float scatter(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float band(float d,float w){return 1.-smoothstep(w*.62,w,abs(d));}
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 pt=castPos*100.;
      float u=abs(pt.x),h=pt.y,f=pt.z;
      vec2 surface=pt.xy+pt.z*vec2(.38,-.39);
      float grit=scatter(floor(surface*16.));
      // Band-limit detail in bind space. Pores fade at full-body distance.
      float coarse=scatter(floor(surface*6.));
      float micro=1.-smoothstep(.036,.14,fwidth(castPos.y)*100.);
      float detail=1.-smoothstep(.045,.17,fwidth(castPos.y)*100.);
      float front=smoothstep(-1.,8.,f);
      vec3 skin=diffuseColor.rgb;
      float pores=(.61*grit+.39*coarse-.5)*micro;
      skin*=1.+pores*.115*front;
      float underBrow=band(h-.58,1.24)*band(u-3.43,2.44)*front;
      float ridge=band(u,.93)*band(h+1.7,2.1)*front;
      skin*=1.-.14*underBrow+.055*ridge;
      // The interrupted beard line follows the jaw rather than a grey mask.
      float whisker=cos(u*13.8+h*(u-4.)+.6*sin(h*9.))*.12+.88;
      // Fade the cropped neck atlas into the under-collar at the jaw.
      float collar=1.-smoothstep(-11.7,-7.2,h+min(0.,f)*.32);
      skin=mix(skin,vec3(.088,.053,.038)*vColor.rgb,collar*(1.-smoothstep(.0,6.8,f)));
      float lip=(1.-smoothstep(.52,1.1,length(vec2((h+7.54+.033*u*u)/1.47,u/3.7))))*front;
      float jaw=smoothstep(6.1,10.5,-h+.52*u+grit*.54)*smoothstep(1.5,4.,f);
      float mustache=band(h+5.93+.24*u,1.24)*front*band(u,3.8);
      float shadowBeard=beard*max(jaw,mustache)*(1.-lip);
      skin*=mix(vec3(1.),vec3(.19,.23,.27),clamp(shadowBeard*whisker*(.9+(grit-.5)*.86*detail),0.,1.));
      skin*=mix(vec3(1.),vec3(.94,.61,.63),lip*.74);
      // Lip furrows, fine folds below the eyes and nasolabial creases.
      float fold=band(h+1.48-.095*pow(abs(u-3.4),2.),.115)*band(u-3.98,1.82);
      float naso=band(u-3.42+.54*(h+6.3),.245)*band(h+6.3,2.19);
      skin*=1.-front*(.096*fold+.083*naso+.051*lip*cos(pt.x*24.+h)*detail);
      if(beard>.6){
        float scar=band(pt.x-5.1+.26*h+grit*.042,.094)*band(h-1.23,2.19);
        skin*=mix(vec3(1.),vec3(1.35,.94,.98),scar*front);
      }
      float eyes=band(h+.08,1.89)*band(u-3.6,2.8)*front;
      skin*=mix(vec3(1.),vec3(.84,.79,.76),eyes);
      // Soft contact from the ear seals at the temples and jaw.
      float seal=smoothstep(5.1,7.5,u)*band(h+1.,6.3)*(1.-smoothstep(1.,6.,f));
      skin*=1.-seal*.42;
      float lowerLid=band(h+.68-.04*(u-3.4)*(u-3.4),.15)*band(u-3.54,1.46);
      float mouth=band(h+7.61+.1*cos(u*2.2),.108)*band(u,2.51);
      float browCrease=band(h-2.38-.12*cos(u*.96),.075)*band(u,3.24);
      skin*=1.-front*(.083*lowerLid+.18*mouth+.07*browCrease)*(.55+.45*micro);
      // Occlusion beneath the cheek, light across the upper cheekbone,
      // a recessed philtrum and softer broken stubble on the jaw.
      vec2 hollowUV=vec2((u-5.6)/2.6,(h+6.43-.54*(u-5.6))/1.65);
      float hollow=exp(-dot(hollowUV,hollowUV));
      float bone=exp(-.42*pow(abs(h+3.33-.27*(u-4.91)),2.))*band(u-4.57,2.9);
      float philtrum=band(u,.38)*band(h+6.06,.79);
      float corners=band(u-2.58,.32)*band(h+7.55,.31);
      float beardGrain=smoothstep(.78,1.,scatter(floor(30.*surface*vec2(1.,.58))));
      skin*=1.+front*(.123*bone-.23*hollow-.11*philtrum-.21*corners);
      skin*=1.-shadowBeard*beardGrain*.49*detail;
      float stripe=0.;
      if(paint==1.)stripe=band(h+2.04-.25*(u-4.),.45)*band(u-5.,2.2);
      if(paint==2.)stripe=band(h+1.54-.3*(u-4.),1.32)*smoothstep(1.5,3.4,u);
      if(paint==3.)stripe=band(h+2.85-.42*pt.x,1.48)+band(h+5.-.42*pt.x,.37);
      skin*=mix(vec3(1.),vec3(.078,.123,.144),clamp(stripe*front*(.86+grit*.18),0.,1.));
      float spots=smoothstep(.956,1.,grit)*band(h+2.6,2.15)*band(u-4.2,3.)*detail;
      diffuseColor.rgb=skin*(1.-.31*spots+.105*(grit-.5)*detail);
    `).replace('#include <opaque_fragment>',`
      float ear=1.-max(dot(normal,normalize(vViewPosition)),0.);
      float cheek=exp(-.052*dot(vec2(u-4.,h+3.),vec2(u-4.,h+3.)))*front;
      outgoingLight*=mix(vec3(1.),vec3(1.06,.924,.91),cheek);
      outgoingLight+=vec3(.165,.037,.017)*diffuseColor.rgb*ear;
      outgoingLight+=vec3(.016,.022,.034)*front*skin*(1.-eyes);
      vec3 bounceDir=normalize(normalize(vViewPosition)+normalize(vec3(-.68,.29,.78)));
      float cheekRim=pow(max(dot(normal,bounceDir),0.),23.);
      outgoingLight+=vec3(.034,.029,.025)*cheekRim*front*(.49+grit*.79*detail);
      vec3 V=normalize(vViewPosition);
      float wrap=pow(1.-abs(dot(normal,V)),3.);
      float sunlit=max(0.,dot(normal,normalize(vec3(.88,.17,-.44))));
      outgoingLight+=vec3(.48,.179,.055)*wrap*sunlit;
      // Broad reflected skylight and a very thin wet line under the eyelid.
      outgoingLight+=skin*front*vec3(.085,.099,.13)*(.45+eyes);
      outgoingLight+=vec3(.036,.027,.024)*front*lowerLid*max(0.,normal.y+.12);
      #include <opaque_fragment>
    `)
  }
  function cornea(shader){
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      // Radius comes from the two MakeHuman iris centres. Preserve the
      // fibres in the albedo, with a deeper pupil and a dark outer ring.
      vec2 irisUV=vMapUv.x<.5?vMapUv-vec2(.294,.298):vec2(.705-vMapUv.x,vMapUv.y-.706);
      float r=length(irisUV);
      float inside=1.-smoothstep(.104,.119,r);
      float pupil=1.-smoothstep(.039,.048,r);
      float edge=smoothstep(.085,.11,r);
      float lidShadow=.45+.55*smoothstep(-.06,.056,-irisUV.y);
      vec3 sclera=outgoingLight*vec3(.79,.85,.9);
      vec3 irisColour=diffuseColor.rgb*vec3(.34,.31,.29)+vec3(.008,.004,.002);
      irisColour*=1.-.78*edge;
      irisColour=mix(irisColour,vec3(.0018,.0025,.0036),pupil);
      // The corneal reflection stays on the eye as its pupil turns.
      vec3 windowLight=normalize(normalize(vViewPosition)+normalize(vec3(-.37,.41,1.)));
      float wet=pow(max(0.,dot(windowLight,normal)),384.);
      vec2 spot=irisUV-vec2(-.038,.035);
      float beacon=1.-smoothstep(.002,.021,length(spot*vec2(1.08,.95)));
      float strip=1.-smoothstep(.001,.012,length(irisUV-vec2(.037,.019)));
      outgoingLight=lidShadow*mix(sclera,irisColour,inside);
      outgoingLight+=vec3(.92,.96,1.)*(wet*.29+beacon*1.2+strip*.31);
      #include <opaque_fragment>
    `)
  }
  function fibers(shader){
    // Longitudinal highlights narrow along the fibre direction.
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float strand=vMapUv.x+.003*cos(24.*vMapUv.y+vMapUv.x*12.);
      float tuft=.108*cos(482.*strand)+.102*sin(828.*strand);
      float fine=(.138*cos(1964.*strand)+.097*sin(3168.*strand))*(1.-smoothstep(.0005,.004,fwidth(strand)));
      diffuseColor.rgb*=1.+tuft+fine;
      diffuseColor.a=smoothstep(.14,.87,diffuseColor.a+fine*.36);
    `).replace('#include <opaque_fragment>',`
      outgoingLight*=.84+.48*tuft+.39*fine;
      float rootGlow=pow(max(dot(normal,normalize(vec3(.88,.38,-.33))),0.),3.);
      outgoingLight+=vec3(.45,.2,.071)*rootGlow*(.76+tuft+fine);
      #include <opaque_fragment>
    `)
  }
  // A second, deliberately small expression target drives the brow and
  // cheek together. Use head space so seam vertices get the same motion.
  function expression(g){
    const p=g.attributes.position,d=new Float32Array(3*p.count);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)*100,y=p.getY(i)*100,z=p.getZ(i)*100;
      if(z<=3)continue;
      const u=Math.abs(x),influence=Math.min(1,(z-3)/3);
      const raise=Math.exp(-(((u-3.3)/2.65)**2+((y-1.4)/1.12)**2));
      const cheek=Math.exp(-(((u-3.7)/2.31)**2+((y+6.5)/2.6)**2));
      d[3*i+1]=influence*(.0026*raise*(x<0?.64:1)+.0013*cheek);
      d[3*i+2]=influence*.0006*raise
    }
    g.morphTargetsRelative=true;
    (g.morphAttributes.position||=[]).push(new T.BufferAttribute(d,3))
  }
  function create(parent,id){
    if(!buffer){
      buffer=unpack16(source).buffer;
      source=''
    }
    const [tint,hair,beard,paint]=looks[id],eyes=[],lids=[],brows=[];let tail;
    let head,fine,locks;
    layout[id].forEach(([key,n,count,pos,uv,ix,blink,ao],j)=>{
      const g=new T.BufferGeometry();
      const skin=j===0,eye=j===1||j===2,fiber=j>2;
      const attr=(a,k=3,normalized=false)=>new T.BufferAttribute(a,k,normalized);
      g.setIndex(attr(new Uint16Array(buffer,ix,count),1));
      const packed=new Int16Array(buffer,pos,3*n),xyz=new Float32Array(packed.length);
      for(let i=0;i<packed.length;i++)xyz[i]=packed[i]/48000;
      g.setAttribute('position',attr(xyz));
      g.setAttribute('uv',attr(new Uint16Array(buffer,uv,n*2),2,true));
      if(ao!==-1){
        const data=new Uint8Array(buffer,ao,n),rgb=new Float32Array(n*3);
        for(let k=0;k<n;k++){
          const a=data[k]/255;
          rgb.set([a**1.07,a**1.31,a**1.48],k*3)
        }
        g.setAttribute('color',attr(rgb))
      }
      if(blink!==-1){
        g.morphTargetsRelative=true;
        g.morphAttributes.position=[attr(Float32Array.from(new Int8Array(buffer,blink,3*n),v=>v/5200))]
      }
      if(j===3||j===4){
        const p=g.attributes.position;
        for(let i=0;i<n;i++){
          const x=Math.abs(p.getX(i)),y=p.getY(i);
          if(j===3)p.setY(i,.73*y+.27*(.007+.18*x));
          else if(y<-.004)p.setY(i,-.004+(y+.004)*.45)
        }
      }
      if(skin)closePortrait.sculpt(g,id);
      if(skin||j===3)expression(g);
      if(key==='ponytail01'){
        const p=g.attributes.position,d=new Float32Array(3*n);
        for(let i=0;i<n;i++){
          const weight=Math.max(0,-p.getY(i)-.036);
          if(p.getZ(i)<-.112)d[3*i]=weight*weight*.33
        }
        g.morphTargetsRelative=true;g.morphAttributes.position=[attr(d)]
      }
      g.computeVertexNormals();
      const mat=new T.MeshStandardMaterial({
        map:texture(key),roughness:eye?.19:skin?.55:.65,metalness:0,
        color:skin?tint:eye?key==='eye_brown'?0xdad9d6:0xc5bcac:j===4?0xffffff:j===3?0xf8decc:hair,
        vertexColors:skin,side:fiber?T.DoubleSide:T.FrontSide,
        transparent:fiber,opacity:j===4?.54:j===3?.92:1,depthWrite:!fiber||j===5,alphaTest:fiber?j===5?.16:.04:0,envMapIntensity:eye?.64:skin?.17:.28
      });
      // The custom skin and strand filters both evaluate fwidth on WebGL 1.
      if(skin||j===5)mat.extensions={derivatives:true};
      if(skin){mat.onBeforeCompile=skinShader;mat.userData={beard,paint}}
      const mesh=new T.Mesh(g,mat);parent.add(mesh);mesh.name=key;
      if(skin)head=mesh;
      if(j===5){mat.onBeforeCompile=fibers;mat.forceSinglePass=true}
      if(key==='ponytail01')tail=mesh;
      if(skin||j===3)brows.push(mesh);
      if(eye){
        g.computeBoundingBox();g.boundingBox.getCenter(mesh.position);
        g.translate(-mesh.position.x,-mesh.position.y,-mesh.position.z);
        mat.onBeforeCompile=cornea;
        mesh.position.z+=.001;
        eyes.push(mesh)
      }
      if(blink!==-1)lids.push(mesh)
    });
    const regular=head.geometry;
    parent.userData.portraitLOD=close=>{
      if(close&&!fine)sceneryObjects(()=>{
        fine=closePortrait.refine(regular);
        locks=closePortrait.groom(id);
        parent.add(locks)
      });
      head.geometry=close?fine:regular;
      if(locks)locks.visible=close
    };
    return (t,a,m)=>{
      if(locks)locks.material.uniforms.pulse.value=pref.reduced?0:t;
      const beat=(t+.79+id*.38)%(3.62+id*.093);
      const close=pref.reduced?0:beat<.078?beat/.078:1-(beat-.078)/.115;
      for(const lid of lids)lid.morphTargetInfluences[0]=Math.max(0,close);
      const lift=.19+.13*Math.sin(t*1.3+id)+.52*a+.22*Math.max(0,close);
      for(const brow of brows)brow.morphTargetInfluences[brow.morphTargetInfluences.length-1]=lift;
      if(tail)tail.morphTargetInfluences[0]=.34*Math.sin(2.3*t)+.29*Math.sin(t*.7)-a*.4;
      // Rest the gaze near the viewer, then glance down with the raised weapon.
      const glance=Math.tanh(11*Math.sin(.86*t+id))-.68*Math.tanh(8*Math.sin(.43*t+id));
      const gaze=.033*glance+.008*Math.sin(t*2.36)+.033-.072*a;
      for(const [k,eye] of eyes.entries())eye.rotation.set(-.034+.142*a+.009*Math.sin(t*1.1+id),gaze+(k?1:-1)*.021-.041*m,0)
    }
  }
  return {create,maps,preload,ready,pending}
})();
