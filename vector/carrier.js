// X-18 troop carrier. Axis +Z is forward. The chassis, ramp, turret and running
// gear have independent transforms; all vehicles reuse their baked geometry.
(()=>{
  const T=THREE,{PI,cos,sin,min,max}=Math;
  const olive=0x707853,green=0x4d5846,sage=0x939474,steel=0x697173,iron=0x383e43,
    glass=0x162d38,dark=0x11161b,tire=0x202225,white=0xdfd6b9,amber=0xf55a1c,red=0xff310c;
  const X=[0,0,PI/2],Z=[PI/2,0,0],sides=[-1,1];
  const geometries=new Map(),tube=new T.CylinderGeometry(1,1,1,10),block=new T.BoxGeometry();
  function batch(key,build){
    if(geometries.has(key))return geometries.get(key);
    const pos=[],norm=[],colors=[],type=[],index=[];
    const tr=new T.Matrix4(),nt=new T.Matrix3(),v=new T.Vector3(),q=new T.Quaternion();
    function add(geo,col,x,y,z,rot=[0,0,0],scale=[1,1,1],glow=0){
      const {position,normal}=geo.attributes,c=new T.Color(col),ofs=pos.length/3;
      const finish=glow>0?glow:col===tire||col===dark?-1:col===glass?-2:col===green||col===olive||col===sage?-.5:0;
      tr.compose(new T.Vector3(x,y,z),q.setFromEuler(new T.Euler(...rot,'YXZ')),new T.Vector3(...scale));
      nt.getNormalMatrix(tr);
      for(let i=0;i<position.count;i++){
        v.fromBufferAttribute(position,i).applyMatrix4(tr);pos.push(v.x,v.y,v.z);
        v.fromBufferAttribute(normal,i).applyNormalMatrix(nt);norm.push(v.x,v.y,v.z);
        colors.push(c.r,c.g,c.b);type.push(finish)
      }
      if(geo.index)for(const j of geo.index.array)index.push(ofs+j);
      else for(let j=0;j<position.count;j++)index.push(ofs+j)
    }
    function box(c,x,y,z,w,h,d,rot,glow){
      add(block,c,x,y,z,rot,[w,h,d],glow)
    }
    function pin(c,x,y,z,r,h,rot,glow){
      add(tube,c,x,y,z,rot,[r,h,r],glow)
    }
    function profile(c,x,w,shape,bevel=.009){
      const s=new T.Shape(shape.map(([z,y])=>new T.Vector2(z,y)));
      const geo=new T.ExtrudeGeometry(s,{depth:w-2*bevel,steps:1,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel});
      add(geo,c,x+w/2-bevel,0,0,[0,-PI/2,0])
    }
    function hose(c,r,...p){
      const curve=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)));
      add(new T.TubeGeometry(curve,8,r,6),c,0,0,0)
    }
    build({box,pin,profile,hose,add});
    const geo=new T.BufferGeometry();
    for(const [name,data,n] of [['position',pos,3],['normal',norm,3],['color',colors,3],['skin',type,1]])
      geo.setAttribute(name,new T.Float32BufferAttribute(data,n));
    geo.setIndex(index);geo.computeBoundingSphere();geometries.set(key,geo);
    return geo
  }

  const axles=[-1.095,-.379,.359,1.08];
  function hull({box,pin,profile,hose}){
    // Belly, front glacis, angled windshields and the hollow dismount space.
    profile(iron,0,1.19,[[-1.47,-.25],[-1.21,-.494],[1.21,-.494],[1.49,-.23],[1.46,-.056],[-1.47,-.07]]);
    profile(olive,0,1.47,[[-.76,-.103],[1.35,-.1],[1.512,.06],[1.43,.21],[1.08,.313],[.695,.626],[-.76,.626]],.023);
    box(dark,0,.16,-.752,1.37,.858,.043);
    box(iron,0,-.235,-1.071,1.42,.066,.84);
    profile(green,0,1.46,[[-1.501,.55],[-1.47,.643],[.655,.643],[.737,.565]],.014);
    box(iron,0,.147,1.476,.86,.195,.069,[-.416,0,0]);
    for(let j=-6;j<=6;j++)box(j%2?steel:green,.062*j,.147,1.516,.032,.153,.029,[-.416,0,0]);
    box(iron,0,-.13,1.478,1.55,.125,.203);
    box(steel,0,-.046,1.529,1.518,.038,.071);
    box(dark,0,-.142,1.58,.468,.104,.034);
    box(olive,0,-.24,1.375,1.214,.17,.137,[-.72,0,0]);
    for(const z of axles)pin(iron,0,-.439,z,.114,1.552,X);
    for(const k of sides){
      const x=k*.341;
      box(iron,x,.463,.932,.641,.382,.084,[-.897,0,0]);
      box(glass,x,.463,.976,.573,.316,.055,[-.897,0,0]);
      box(steel,x,.535,.934,.568,.018,.018,[-.897,0,0]);
      box(olive,x,.62,.763,.633,.059,.152,[-.32,0,0]);
      box(dark,x,.422,1.054,.319,.013,.023,[-.862,0,.212*k]);
      box(green,k*.695,.458,.905,.083,.508,.138,[-.897,0,0]);
      box(amber,k*.695,.393,.997,.089,.115,.137,[-.897,0,0]);
      // Vertical bumper guards and split LED assemblies.
      box(iron,k*.635,.105,1.467,.352,.212,.112,[-.277,0,0]);
      box(dark,k*.635,.124,1.525,.312,.124,.026,[-.277,0,0]);
      box(red,k*.635,.124,1.544,.268,.044,.026,[-.277,0,0],1.8);
      for(const j of sides)box(steel,k*.635+j*.114,.105,1.553,.018,.166,.018,[-.277,0,0]);
      box(green,k*.731,-.071,1.571,.082,.27,.063);
      box(amber,k*.731,-.057,1.609,.085,.052,.011);
      for(let j=0;j<3;j++)box(amber,k*(.31+.11*j),-.132,1.582,.052,.104,.01,[0,0,-.51*k]);
      hose(steel,.021,[.497*k,-.095,1.579],[.493*k,-.243,1.603],[.592*k,-.243,1.603],[.593*k,-.095,1.579]);
      box(green,k*.341,.343,1.097,.635,.062,.054,[-.897,0,0]);
      box(iron,k*.36,.261,1.328,.184,.027,.048,[.26,0,0]);
      for(const j of sides)pin(steel,k*.36+j*.062,.275,1.331,.017,.017,[.262,0,0]);
      for(let i=-2;i<=2;i++)box(iron,k*.52,.291-.009*i,1.227+.031*i,.14,.011,.019,[.285,0,0]);
      // Flank panels, armored observation ports, side band and hatches.
      const u=k*.742;
      profile(green,u,.123,[[-1.492,-.12],[1.37,-.115],[1.453,.165],[.609,.601],[-1.479,.586]]);
      box(olive,k*.644,.11,-1.174,.18,.709,.674);
      box(iron,k*.539,.06,-1.122,.065,.498,.673);
      box(tire,k*.416,-.093,-1.123,.211,.137,.636);
      box(red,k*.29,.509,-1.022,.213,.03,.046,undefined,.45);
      box(iron,k*.809,.035,-.091,.061,.227,2.637);
      box(amber,k*.839,.082,-.072,.027,.082,2.623);
      for(let j=0;j<5;j++){
        const z=.783-j*.478;
        profile(j%2?olive:sage,k*.806,.067,[[z-.213,.171],[z+.213,.171],[z+.167,.516],[z-.215,.516]],.013);
        box(iron,k*.846,.411,z,.032,.12,.288);
        box(glass,k*.866,.411,z,.017,.072,.231);
        box(green,k*.858,.494,z,.065,.048,.333);
        for(const w of sides)pin(steel,k*.85,.208,z+.164*w,.018,.022,X);
        box(iron,k*.853,.054,z+.207,.058,.123,.027);
        box(steel,k*.878,.057,z+.207,.012,.072,.023)
      }
      // Side stencils and fold-down steps.
      box(green,k*.857,.265,-.873,.044,.212,.576);
      box(white,k*.884,.268,-.851+k*.059,.014,.127,.025);
      for(const a of [-1,0,1])box(white,k*.884,.268+.053*a,-.851-k*.059,.014,.018,.091);
      for(const j of sides)box(white,k*.884,.268,-.851-k*.059+j*.036,.014,.125,.018);
      for(let j=-1;j<=1;j++)box(amber,k*.884,.268,-1.067+j*.053,.014,.132,.026,[-.39,0,0]);
      for(const z of axles){
        box(iron,k*.737,-.067,z,.443,.071,.673);
        box(olive,k*.741,-.012,z,.418,.043,.641);
        for(let j=-2;j<=2;j++)box(steel,k*.76,.012,z+j*.118,.34,.016,.027);
        for(const j of sides){
          box(iron,k*.746,-.151,z+.305*j,.386,.062,.218,[j*.919,0,0]);
          box(green,k*.928,-.134,z+.305*j,.062,.090,.215,[j*.919,0,0])
        }
      }
      box(tire,k*.786,-.294,-1.437,.311,.497,.041,[-.085,0,0]);
      for(let j=0;j<4;j++)box(iron,k*.862,.291,1.079+.048*j,.035,.103,.026,[.51,0,0]);
      hose(iron,.018,[u,.283,.872],[k*.979,.354,.9],[k*.978,.546,.838]);
      box(green,k*.968,.491,.833,.089,.169,.061);
      // Roof heat vents, rear corner lights and ramp frame.
      box(steel,k*.548,.665,-.698,.299,.047,.863);
      box(dark,k*.548,.694,-.698,.269,.024,.799);
      for(let j=0;j<11;j++)box(green,k*.548,.704,-1.052+.071*j,.256,.022,.041,[-.306,0,0]);
      hose(iron,.016,[k*.705,.628,-1.45],[k*.705,.719,-1.375],[k*.705,.719,.375],[k*.705,.628,.47]);
      box(olive,k*.66,.102,-1.459,.277,.923,.128);
      box(iron,k*.664,.271,-1.526,.175,.367,.051);
      for(let j=-1;j<=1;j++)box(red,k*.664,.274+j*.104,-1.564,.125,.059,.029,undefined,.68);
      box(amber,k*.662,-.139,-1.529,.24,.078,.039);
      pin(iron,k*.605,-.302,-1.531,.09,.062,Z);
      pin(tire,k*.605,-.302,-1.568,.06,.027,Z);
    }
    for(let i=-2;i<=2;i++)box(amber,.178*i,-.194,-1.451,.102,.024,.063,[0,.41,0]);
    pin(iron,0,.66,-.693,.324,.061);
    pin(sage,0,.692,-.693,.284,.04);
    for(let j=0;j<8;j++)pin(steel,.245*cos(PI*j/4),.719,-.693+.245*sin(PI*j/4),.016,.019);
    hose(steel,.013,[-.094,.703,-.68],[-.074,.754,-.68],[.074,.754,-.68],[.094,.703,-.68]);
    pin(iron,-.457,.681,-1.24,.069,.13);
    pin(tire,-.457,.951,-1.24,.008,.49);
    pin(amber,-.457,1.186,-1.24,.014,.053);
    pin(iron,0,.659,.147,.368,.057)
  }

  function ramp({box,pin}){
    box(green,0,.391,0,1.073,.795,.069);
    box(iron,0,.394,-.044,.921,.683,.033);
    box(olive,0,.393,-.073,.839,.628,.026);
    box(amber,0,.412,-.091,.858,.082,.018);
    for(let j=0;j<10;j++)box(iron,0,.067+j*.072,.049,.955,.03,.036);
    for(const k of sides){
      box(steel,.499*k,.414,.032,.059,.792,.11);
      pin(steel,.369*k,0,0,.07,.24,X);
      box(iron,.319*k,.638,-.083,.228,.046,.045);
      for(let j=0;j<4;j++)pin(steel,.376*k,.12+j*.15,-.091,.017,.017,Z)
    }
  }
  function turret({box,pin,hose}){
    pin(green,0,0,0,.315,.093);
    box(iron,0,.124,0,.32,.205,.609);
    box(olive,0,.215,-.062,.334,.125,.348);
    box(iron,0,.166,.464,.129,.108,.463);
    pin(steel,0,.163,.789,.038,.465,Z);
    pin(dark,0,.163,1.001,.056,.168,Z);
    pin(red,0,.163,1.087,.024,.008,Z,.41);
    for(const k of sides){
      box(green,k*.206,.192,.131,.104,.373,.362,[-.18,k*.14,0]);
      box(amber,k*.236,.229,.326,.082,.079,.03);
      box(iron,k*.224,.102,-.105,.149,.185,.276);
      for(let j=0;j<5;j++)box(steel,k*.299,.096,-.201+.042*j,.013,.114,.02)
    }
    box(iron,0,.324,0,.186,.115,.133);
    pin(steel,0,.322,.071,.055,.044,Z);
    pin(red,0,.322,.099,.039,.019,Z,1.87);
    hose(tire,.011,[-.152,.158,.248],[-.224,.059,.332],[-.251,.032,.145])
  }
  function wheel({add,box,pin}){
    const barrel=new T.CylinderGeometry(1,1,1,24);
    for(const [radius,width,col] of [[.29,.27,tire],[.237,.286,dark],[.194,.302,green],[.156,.321,iron],[.101,.333,olive],[.059,.353,steel]])
      add(barrel,col,0,0,0,X,[radius,width,radius]);
    for(let j=0;j<22;j++){
      const a=j*PI/11;
      box(tire,0,.299*cos(a),.299*sin(a),.258,.038,.061,[a,0,0])
    }
    for(let j=0;j<7;j++){
      const a=j*2*PI/7;
      pin(steel,0,.128*cos(a),.128*sin(a),.015,.339,X)
    }
  }
  let grain;
  function material(fx){
    if(!grain){
      let seed=8223;
      const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
      const data=new Uint8Array(256*256*4);
      for(let i=0;i<data.length;i+=4){
        data[i]=rand()*255;data[i+1]=rand()*255;data[i+2]=rand()*255;data[i+3]=255
      }
      grain=new T.DataTexture(data,256,256);grain.generateMipmaps=true;
      grain.wrapS=grain.wrapT=T.RepeatWrapping;
      grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true
    }
    const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.53,roughness:.52,envMapIntensity:.6});
    material.onBeforeCompile=s=>{
      s.uniforms.grit={value:grain};s.uniforms.signals=fx;
      const code='varying vec3 carriage; varying float surfaceCode;\n';
      s.vertexShader=code+'attribute float skin;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\ncarriage=position;surfaceCode=skin;');
      s.fragmentShader=code+'uniform vec4 signals;uniform sampler2D grit;\n'+s.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec2 p=carriage.xy+carriage.z*vec2(.81,.76);
          vec3 mark=texture2D(grit,p*1.74).rgb;
          float pattern=texture2D(grit,floor(p*26.)/256.).b;
          float armor=1.-step(.1,abs(surfaceCode+.5));
          float blued=1.-step(.01,abs(surfaceCode));
          float erased=smoothstep(.83,.97,mark.r)*step(.42,mark.g)*.6;
          diffuseColor.rgb*=.76+.49*mark.b+armor*(pattern-.5)*.55;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.49,.45,.42),erased*(armor+blued));`)
        .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
          metalnessFactor=surfaceCode< -1.5?.68:surfaceCode< -.8?.07:armor>.5?.38:.67;`)
        .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=surfaceCode< -1.5?.21:(surfaceCode< -.8?.75:.49+.15*(mark.g-.5));`)
        .replace('#include <opaque_fragment>',`
          float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
          outgoingLight+=diffuseColor.rgb*(.37+.22*normal.y);
          outgoingLight+=vec3(.14,.19,.24)*rim;
          if(surfaceCode< -1.5)outgoingLight+=vec3(.016,.051,.074)*(.44+normal.y);
          outgoingLight*=.77+.23*signals.z;
          if(surfaceCode>.01)outgoingLight=vec3(1.,.024+.17*signals.x,.004)*surfaceCode*(1.+signals.w+.3*signals.x);
          outgoingLight=mix(outgoingLight,vec3(1.52,.66,.23),.85*signals.y);
          #include <opaque_fragment>`)
    };
    return material
  }
  window.makeCarrier=()=>{
    const root=new T.Group(),signal={value:new T.Vector4()},paint=material(signal);
    const fixed=new T.Mesh(batch('body',hull),paint),door=new T.Mesh(batch('gate',ramp),paint),
      roof=new T.Mesh(batch('roof',turret),paint),wheels=new T.InstancedMesh(batch('axle',wheel),paint,8);
    fixed.add(door,roof);root.add(fixed,wheels);
    door.position.set(0,-.218,-1.487);roof.position.set(0,.693,.147);
    wheels.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const matrix=new T.Matrix4();
    let previous=-1,cycle=0,shot=-100;
    root.userData.update=(t,c=0,flash=0,hp=1,stride=0,e={})=>{
      const open=max(0,min(1,e.ramp||0));
      signal.value.set(c,flash,hp,open*(.5+.5*sin(t*15)));
      if(previous>stride)shot=-100;
      else if(cycle>.78&&c<.05)shot=t;
      cycle=c;
      const impact=Math.exp(-max(0,t-shot)*16);
      roof.position.z=.147-.066*impact;
      roof.rotation.y=.132*sin(t*1.5)*(1-c);
      roof.rotation.x=-.073*impact;
      fixed.position.y=.007*sin(stride*13);
      door.rotation.x=-2.24*open;
      if(stride===previous)return;
      previous=stride;
      matrix.makeRotationX(stride/(.318*1.36));
      let j=0;
      for(const k of sides)for(const z of axles)wheels.setMatrixAt(j++,matrix.setPosition(.758*k,-.439,z));
      wheels.instanceMatrix.needsUpdate=true
    };
    root.userData.update(0);return root
  }
})();
