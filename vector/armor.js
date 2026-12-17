// SKYBREAK / K-43. Pooled assemblies in local coordinates, +Z faces the target.
(() => {
  'use strict';
  const T=THREE, V=T.Vector3, {PI,sin,cos,min,max,hypot}=Math;
  const voids=0x0d1012,rubber=0x202326,iron=0x383d40,gun=0x53595d,
        steel=0x888d89,edge=0xbfc1b1,olive=0x76795e,shade=0x545948,
        khaki=0x9d9975,clay=0x7a715e,orange=0xd56728,ember=0xff360a;
  const parts=new Map(), paints=new Map();
  function batch(id,build){
    if(parts.has(id))return parts.get(id);
    const pos=[],nor=[],col=[],finish=[],idx=[];
    function vertex(v,n,c,w=0,f=0,u=0){
      if(!paints.has(c))paints.set(c,new T.Color(c));
      const rgb=paints.get(c);
      pos.push(v.x,v.y,v.z);nor.push(n.x,n.y,n.z);
      col.push(rgb.r,rgb.g,rgb.b);
      const paint=(c===olive||c===shade||c===khaki||c===clay);
      finish.push(w,f,paint?1:c===rubber||c===voids?-1:0,u);
      return pos.length/3-1
    }
    function face(c,p,w=0,f=0){
      const n=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
      const k=pos.length/3;
      for(const v of p)vertex(v,n,c,w,f);
      for(let i=2;i<p.length;i++)idx.push(k,k+i-1,k+i);
    }
    function join(c,a,b,w=0,f=0){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length;
        face(c,[a[i],a[j],b[j],b[i]],w,f)
      }
    }
    // Forged plates made of clipped rings. Each row is y, width, length, cut-back, z, x.
    function shell(c,rows){
      let last;
      for(const [y,w,d,b,z=0,x=0,wear=0] of rows){
        const u=w/2,v=d/2;
        const ring=[[-u+b,v],[u-b,v],[u,v-b],[u,-v+b],[u-b,-v],[-u+b,-v],[-u,-v+b],[-u,v-b]]
          .map(([i,j])=>new V(x+i,y,z+j));
        if(last)join(c,last,ring,wear);
        else face(c,ring.slice().reverse());
        last=ring
      }
      face(c,last)
    }
    function box(c,x,y,z,w,h,d,b=0,rx=0,ry=0,rz=0,f=0){
      const r=new T.Euler(rx,ry,rz,'YXZ'),o=new V(x,y,z);
      const ring=(y,k)=>{
        const u=w/2-k,v=d/2-k;
        return [new V(-u,y,v),new V(u,y,v),new V(u,y,-v),new V(-u,y,-v)].map(v=>v.applyEuler(r).add(o))
      };
      b=min(b,w*.36,h*.36,d*.36);
      const a=ring(-h/2,b),q=ring(h/2,b);
      if(b){
        const l=ring(-h/2+b,0),t=ring(h/2-b,0);
        join(c,a,l,1,f);join(c,l,t,0,f);join(c,t,q,1,f)
      }else join(c,a,q,0,f);
      face(c,a.reverse(),0,f);face(c,q,0,f)
    }
    // Lathed components. Profile entries are axial position, radius, color, wear, emission.
    function turn(x,y,z,profile,n=16,axis=[0,0,1]){
      const a=new V(...axis).normalize(),v=new V(0,1,0);
      if(Math.abs(a.y)>.96)v.set(0,0,-1);
      const u=v.cross(a).normalize(),t=a.clone().cross(u);
      const dirs=[];
      for(let i=0;i<n;i++)dirs.push(u.clone().multiplyScalar(cos(i*PI*2/n)).addScaledVector(t,sin(i*PI*2/n)));
      for(let i=1;i<profile.length;i++){
        const [s,r,c,w,f]=profile[i-1],[e,b]=profile[i],start=pos.length/3;
        for(let j=0;j<n;j++){
          const d=dirs[j],normal=d.clone().multiplyScalar(e-s).addScaledVector(a,r-b).normalize();
          vertex(new V(x,y,z).addScaledVector(a,s).addScaledVector(d,r),normal,c,w,f);
          vertex(new V(x,y,z).addScaledVector(a,e).addScaledVector(d,b),normal,c,w,f);
          const p=start+j*2,q=start+((j+1)%n)*2;
          if(r)idx.push(p,q,q+1);
          if(b)idx.push(p,q+1,p+1)
        }
      }
    }
    function pin(c,x,y,z,r,h,n=8,axis){
      turn(x,y,z,[[0,r,c],[h,r,c,.62],[h,0]],n,axis)
    }
    function pipe(c,r,...pts){
      const curve=new T.CatmullRomCurve3(pts.map(p=>new V(...p)));
      const g=new T.TubeGeometry(curve,pts.length===2?1:10,r,6);
      const k=pos.length/3;
      for(let j=0;j<g.attributes.position.count;j++)
        vertex(new V().fromBufferAttribute(g.attributes.position,j),new V().fromBufferAttribute(g.attributes.normal,j),c);
      for(const i of g.index.array)idx.push(k+i);
      g.dispose()
    }
    function insignia(x,y,z,w,h,yaw=0,pitch=0){
      const k=pos.length/3,q=new T.Euler(pitch,yaw,0,'YXZ'),n=new V(0,0,1).applyEuler(q);
      for(let [u,v] of [[0,0],[1,0],[1,1],[0,1]])
        vertex(new V((u-.5)*w,(v-.5)*h,0).applyEuler(q).add(new V(x,y,z)),n,edge,u,-2,v);
      idx.push(k,k+1,k+2,k,k+2,k+3)
    }
    build({box,shell,turn,pin,pipe,insignia});
    const g=new T.BufferGeometry();
    for(const [key,arr,n] of [['position',pos,3],['normal',nor,3],['color',col,3],['patina',finish,4]])
      g.setAttribute(key,new T.Float32BufferAttribute(arr,n));
    g.setIndex(idx);g.computeBoundingSphere();parts.set(id,g);return g
  }
  const up=[0,1,0],back=[0,0,-1];
  function undercarriage({box,shell,pin,turn,pipe,insignia}){
    shell(iron,[[-.621,1.03,1.81,.22],[-.43,1.32,2.29,.18],[-.178,1.58,2.39,.14],[-.131,1.59,2.31,.14,0,0,1]]);
    shell(olive,[[-.304,1.51,2.36,.15],[-.247,1.62,2.48,.16,0,0,1],[-.032,1.72,2.14,.22,-.06],[-.009,1.68,2.09,.22,-.06,0,1]]);
    // Welded nose, radiator, split towing eyes and winch.
    box(voids,0,-.372,1.17,.8,.178,.059,.016);
    for(let i=-5;i<=5;i++)box(gun,i*.063,-.375,1.202,.029,.154,.038,.006,.1);
    box(shade,0,-.209,1.191,.884,.14,.092,.017,-.38);
    box(iron,0,-.263,1.24,.498,.071,.062,.01);
    for(const k of [-1,1]){
      const axis=[k,0,0];
      box(iron,k*.487,-.339,1.186,.129,.155,.1,.013);
      pipe(steel,.026,[k*.451,-.33,1.219],[k*.451,-.439,1.27],[k*.529,-.439,1.27],[k*.529,-.33,1.219]);
      pin(orange,k*.49,-.333,1.214,.049,.049);
      box(shade,k*.448,-.128,1.103,.518,.225,.125,.021,-.739);
      for(let j=-1;j<=1;j++)box(k<0?edge:orange,k*.455+j*.089,-.136,1.199,.051,.129,.013,0,-.743,0,-.39);
      // Road wheels and return run beneath the armored skirts.
      box(voids,k*.801,-.46,0,.243,.416,1.963);
      for(let j=-2;j<=2;j++){
        const z=j*.443;
        turn(k*.794,-.473,z,[
          [-.127,.216,rubber],[.119,.216,iron,1],[.145,.199,rubber],[.145,.174,shade],
          [.154,.165,olive],[.154,.144,iron],[.145,.128,iron],[.145,.079,gun,1],
          [.165,.072,shade],[.165,.056,steel],[.175,.054,gun],[.175,0]
        ],16,axis);
        for(let i=0;i<6;i++){
          const a=i*PI/3;
          pin(steel,k*.939,-.473+.106*sin(a),z+.106*cos(a),.013,.012,6,axis)
        }
      }
      box(shade,k*.815,-.168,0,.49,.188,2.197,.024);
      for(let j=-2;j<=2;j++){
        const z=j*.445;
        box(j%2?olive:shade,k*1.004,-.234,z,.156,.318,.426,.024,0,0,-k*.12);
        box(iron,k*1.086,-.167,z,.021,.053,.381,0,0,0,-k*.12);
        for(const a of [-1,1])pin(steel,k*1.089,-.168,z+.135*a,.018,.018,6,axis);
        box(k>0?khaki:clay,k*.845,-.07,z,.392,.069,.423,.011)
      }
      box(olive,k*.829,-.179,1.087,.48,.235,.22,.026,-.39);
      box(voids,k*.83,-.157,1.199,.368,.114,.066,.014);
      box(ember,k*.83,-.157,1.236,.283,.042,.015,.004,0,0,0,1.4);
      for(const a of [-1,1])box(gun,k*.83+a*.119,-.157,1.254,.025,.116,.02);
      pin(steel,k*.676,-.237,1.211,.022,.019,6);
      pipe(iron,.018,[k*.651,-.093,1.083],[k*.684,-.004,1.135],[k*.978,-.004,1.135],[k*1.01,-.093,1.083]);
      // Engine cooling slots, heat shield and exhaust cans.
      box(voids,k*.446,-.023,-.945,.421,.054,.259);
      for(let j=-3;j<=3;j++)box(iron,k*.446+j*.052,.009,-.945,.027,.017,.216,0,0,0,.28);
      box(iron,k*.793,-.19,-1.132,.369,.245,.197,.023);
      for(let j=-1;j<=1;j++)turn(k*.794+j*.11,-.168,-1.211,[
        [0,.054,gun],[.091,.054,steel],[.091,.042,voids],[.017,.042,voids],[.017,0]
      ],10,back);
      box(ember,k*.84,-.294,-1.227,.198,.033,.041,0,0,0,0,.88)
    }
    turn(0,0,-.08,[[0,.65,rubber],[.041,.65,steel,1],[.055,.62,iron],[.073,.62,shade],[.085,.56,gun],[.085,0]],32,up);
    box(iron,0,-.111,1.103,.375,.17,.026,.005,-.825);
    insignia(0,-.097,1.118,.314,.151,0,-.825);
    for(const k of [-1,1]){
      // Lamellar armor along the hood and the lip of the track guards.
      for(let i=0;i<3;i++){
        const x=k*(.167+.263*i);
        box(iron,x,-.012,.825,.252,.043,.252,.008);
        box(i===1?olive:shade,x,.008,.825,.244,.041,.237,.008);
        pin(steel,x+.081*k,.027,.884,.014,.01,6,up);
        pin(steel,x-.081*k,.027,.884,.014,.01,6,up);
        pin(steel,x+.074*k,-.219,1.255,.011,.016,6);
      }
      box(steel,k*.46,-.241,1.232,.349,.015,.021,.004);
      box(iron,k*.841,-.168,1.2,.37,.013,.117);
      box(steel,k*.837,-.092,1.189,.328,.009,.019);
      for(const v of [-1,1]){
        pin(iron,k*.837+.117*v,-.21,1.237,.014,.012,6);
        pin(edge,k*.837+.117*v,-.112,1.237,.014,.014,6);
      }
      pin(iron,k*.49,-.333,1.255,.036,.013,8);
      pin(steel,k*.49,-.333,1.267,.027,.014,6)
    }
  }
  function turret({box,shell,turn,pin,pipe,insignia}){
    shell(iron,[[.057,1.07,1.134,.22,-.078],[.129,1.464,1.322,.25,-.08],[.387,1.24,1.118,.21,-.102]]);
    shell(olive,[[.109,1.427,1.325,.24,-.085],[.175,1.56,1.453,.26,-.085,0,1],[.424,1.276,1.134,.2,-.095],[.44,1.241,1.096,.198,-.095,0,1]]);
    box(iron,0,.243,.578,.502,.392,.312,.049);
    box(rubber,0,.243,.684,.409,.341,.21,.027);
    for(const k of [-1,1]){
      const axis=[k,0,0];
      // Sloped modular cheeks with edge protection, recessed optical slit and IFF lamp.
      const yaw=k*.342,rx=-.365;
      box(iron,k*.473,.263,.563,.534,.389,.265,.044,rx,yaw);
      box(k>0?khaki:olive,k*.501,.273,.612,.464,.35,.239,.039,rx,yaw);
      box(shade,k*.502,.163,.721,.426,.084,.124,.015,rx,yaw);
      box(voids,k*.503,.283,.75,.373,.141,.061,.016,rx,yaw);
      box(ember,k*.518,.301,.78,.293,.057,.025,.008,rx,yaw,0,1.89);
      box(ember,k*.515,.305,.793,.253,.018,.008,0,rx,yaw,0,4.5);
      for(const a of [-1,1]){
        pin(steel,k*(.54+.15*a),.169,.796-.052*a,.013,.016,6);
        pin(iron,k*(.478+.158*a),.414,.7-.055*a,.015,.026,6)
      }
      box(iron,k*.708,.272,-.048,.147,.283,.769,.025);
      box(olive,k*.78,.259,-.081,.089,.251,.659,.017);
      insignia(k*.826,.26,-.079,.457,.214,k*PI/2);
      box(gun,k*.522,.302,.793,.022,.057,.021,0,rx,yaw);
      box(clay,k*.417,.439,.462,.257,.044,.148,.012,0,yaw);
      for(const j of [-1,1]){
        const delta=j*.074;
        const x=k*(.418+delta),z=.462-delta*.36;
        pin(steel,x,.46,z,.012,.009,6,up)
      }
      for(let i=0;i<3;i++){
        const a=[k*.48,.775,.486];
        turn(k*.695,.27,.368-i*.114,[[0,.053,iron],[.249,.053,gun],[.264,.059,steel],[.281,.059,rubber],[.281,0]],10,a)
      }
      for(const j of [-1,1])pin(steel,k*.808,.27,-.078+j*.264,.023,.031,6,axis);
      box(iron,k*.477,.221,-.646,.34,.218,.312,.023);
      for(let i=-2;i<=2;i++)box(gun,k*.477,.226+.033*i,-.81,.268,.019,.051,0,-.27);
      pipe(gun,.015,[k*.238,.435,-.526],[k*.28,.497,-.537],[k*.537,.497,-.537],[k*.566,.435,-.526]);
      pipe(rubber,.019,[k*.754,.355,.1],[k*.652,.469,.065],[k*.521,.481,-.245],[k*.405,.437,-.284])
    }
    // Hatch, electro-optical rangefinder, control wiring and aerial.
    turn(-.238,.435,-.141,[[0,.26,iron],[.041,.26,steel,1],[.055,.241,shade],[.062,0]],20,up);
    box(iron,-.238,.505,-.124,.264,.031,.05,.009);
    box(olive,-.286,.482,.252,.23,.115,.149,.016);
    box(voids,-.286,.49,.326,.179,.058,.02);
    box(ember,-.286,.49,.338,.143,.031,.012,0,0,0,0,.7);
    box(iron,.236,.47,.026,.335,.093,.292,.014);
    box(shade,.236,.548,.098,.327,.169,.325,.021);
    box(voids,.236,.554,.262,.277,.123,.052,.016);
    for(const k of [-1,1])box(gun,.236+.15*k,.554,.282,.021,.132,.038,.004);
    for(let j=0;j<2;j++)turn(.172+j*.133,.551,.28,[
      [0,.057,steel],[.024,.055,gun],[.024,.043,rubber],[.023,.034,ember,0,j?.46:1.18],[.028,.015,ember,0,j?.81:3.9],[.031,0]],14);
    turn(-.48,.398,-.405,[[0,.05,iron],[.144,.05,steel],[.154,.028,rubber],[.206,.023,iron],[.206,0]],12,up);
    pipe(rubber,.007,[-.48,.602,-.405],[-.49,.837,-.438],[-.508,.992,-.518]);
    pin(orange,-.508,.99,-.518,.011,.047,6,up)
  }
  function cannon({turn,box,pin}){
    const y=.246;
    turn(0,y,0,[
      [.596,.17,shade],[.826,.17,steel,1],[.853,.151,gun],[.853,.136,rubber],
      [.89,.136,iron],[.89,.119,gun],[1.024,.119,shade],[1.044,.11,olive],
      [1.301,.11,steel,1],[1.321,.094,gun],[1.531,.094,iron],[1.569,.123,shade],
      [1.784,.123,steel,1],[1.805,.103,iron],[1.805,.089,steel,1],[1.796,.076,voids],
      [1.732,.076,iron],[1.731,.057,ember,0,.28],[1.73,.048,voids],[1.61,.052,voids],[1.61,0]
    ],24);
    for(let i=0;i<8;i++){
      const a=i*PI*.25;
      pin(steel,.153*cos(a),y+.153*sin(a),.839,.012,.013,6);
      box(iron,.115*cos(a),y+.115*sin(a),1.173,.026,.036,.208,.005,0,0,a)
    }
    for(let j=0;j<3;j++)turn(0,y,0,[[1.349+j*.046,.098,iron],[1.365+j*.046,.098,gun,1],[1.369+j*.046,.091]],20);
    for(let j=0;j<4;j++)for(const k of [-1,1])box(voids,k*.12,y,1.598+j*.044,.012,.11,.029,.004)
  }
  function link({box}){
    box(iron,0,0,0,.427,.05,.099);
    box(steel,0,-.029,0,.404,.017,.033);
    box(rubber,0,-.026,0,.275,.041,.072);
    for(const k of [-1,1])box(gun,k*.206,.005,.04,.033,.062,.059)
  }
  let texture,bloom;
  function maps(){
    if(texture)return;
    const n=512,c=document.createElement('canvas');c.width=c.height=n;
    const a=c.getContext('2d');
    let seed=791;
    const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    a.fillStyle='#777';a.fillRect(0,0,n,n);
    for(let j=0;j<920;j++){
      const x=rng()*n,y=rng()*n;
      a.fillStyle=['#575757','#a2a2a2','#222','#bdbdbd'][j%4];
      a.fillRect(x&~7,y&~7,8+(rng()*7|0)*8,8+(rng()*4|0)*8)
    }
    for(let j=0;j<500;j++){
      a.fillStyle='#00ff00';a.save();a.translate(rng()*n,rng()*n);a.rotate(1.32*rng()-.66);
      a.fillRect(0,0,2+28*rng(),.79);a.restore()
    }
    const pixels=a.getImageData(0,0,n,n).data;
    a.fillStyle='black';a.fillRect(0,0,n,n);
    a.fillStyle='white';a.font='bold 298px Arial, sans-serif';a.fillText('43',14,328,353);
    a.font='bold 51px sans-serif';a.fillText('MOBILE  /  K',41,403,405);
    a.fillRect(388,115,71,207);
    a.fillStyle='black';a.fillRect(168,92,8,259);a.fillRect(235,209,110,9);
    const ink=a.getImageData(0,0,n,n).data;
    for(let i=0;i<n*n;i++){
      const j=i*4;
      pixels[j+1]=pixels[j+1]>210?245:rng()*152;
      pixels[j+2]=rng()*255;
      pixels[j+3]=ink[j]
    }
    texture=new T.DataTexture(pixels,n,n);
    texture.generateMipmaps=true;texture.minFilter=T.LinearMipmapLinearFilter;
    texture.magFilter=T.LinearFilter;texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.needsUpdate=true;
    const data=new Uint8Array(128*128*4);
    for(let i=0;i<128*128;i++){
      const x=(i%128-63.5)/64,y=((i>>7)-63.5)/64,r=hypot(x,y);
      const alpha=min(1,Math.exp(-5.7*r)+.62*Math.exp(-y*y*6500)*(1-min(r,1)));
      data.set([255,255,255,255*alpha],i*4)
    }
    bloom=new T.DataTexture(data,128,128);bloom.needsUpdate=true;bloom.magFilter=T.LinearFilter
  }
  function coating(state){
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.61,envMapIntensity:.74});
    m.onBeforeCompile=s=>{
      s.uniforms.armorFx=state;s.uniforms.chips={value:texture};
      const vars='varying vec4 wearK; varying vec3 locationK;\n';
      s.vertexShader=vars+'attribute vec4 patina;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n wearK=patina;locationK=position;');
      s.fragmentShader=vars+'uniform vec3 armorFx;uniform sampler2D chips;\n'+s.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec2 coord=locationK.xy+locationK.z*vec2(.62,.89);
          vec3 grain=texture2D(chips,coord*1.67).rgb;
          vec3 dirt=texture2D(chips,coord*.294).rgb;
          float camo=max(0.,wearK.z);
          float scuff=smoothstep(.46,.88,wearK.x*.56+grain.g*.56+grain.b*.24);
          float rub=max(0.,-wearK.z);
          diffuseColor.rgb*=.73+grain.b*.40+dirt.b*.23;
          diffuseColor.rgb*=1.+camo*(dirt.r-.47)*.79;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.44,.43),scuff*.81+smoothstep(.64,.95,grain.g)*.39);
          if(wearK.y< -1.){
            if(texture2D(chips,vec2(wearK.x,1.-wearK.w)).a<.41||grain.b<.094)discard;
            diffuseColor.rgb=vec3(.63,.59,.49)*(.7+.43*grain.b);
          }`)
        .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=clamp(.36+.101*camo+.286*rub+.18*(grain.b-.48)-scuff*.21,.19,.84);`)
        .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
          metalnessFactor=clamp(.72-camo*.36-rub*.53+scuff*.31,.09,.94);`)
        .replace('#include <opaque_fragment>',`
          float rim=pow(max(0.,1.-dot(normal,normalize(vViewPosition))),3.);
          outgoingLight+=vec3(.18,.22,.29)*rim*(.38+metalnessFactor);
          outgoingLight*=.63+.37*smoothstep(-.77,.015,locationK.y);
          float slope=clamp(dot(normal,vec3(-.28,.47,.76)),0.,1.);
          outgoingLight+=diffuseColor.rgb*(.30+.25*slope)*(1.-rub);
          outgoingLight+=vec3(.06,.072,.082)*scuff;
          if(wearK.y< -1.)outgoingLight=mix(outgoingLight,diffuseColor.rgb,.57);
          outgoingLight*=.76+armorFx.z*.24;
          outgoingLight+=vec3(.045,.004,.002)*armorFx.x;
          if(wearK.y>0.)outgoingLight=vec3(1.,.018+.12*armorFx.x,.003)*wearK.y*(1.+armorFx.x*2.4);
          outgoingLight=mix(outgoingLight,vec3(1.94,.72,.43),armorFx.y*.89);
          #include <opaque_fragment>`)
    };
    return m
  }
  window.makeArmor=()=>{
    maps();
    const root=new T.Group(),state={value:new V()},mat=coating(state);
    function add(id,fn,parent){
      const m=new T.Mesh(batch(id,fn),mat);parent.add(m);return m
    }
    const hull=add('hull',undercarriage,root);
    const head=add('turret',turret,hull);
    const barrel=add('cannon',cannon,head);
    const lanes=50,rad=.241,span=1.806,cy=-.469,len=2*span+2*PI*rad;
    const treads=new T.InstancedMesh(batch('shoe',link),mat,2*lanes);
    treads.instanceMatrix.setUsage(T.DynamicDrawUsage);
    root.add(treads);
    const glow=new T.SpriteMaterial({map:bloom,blending:T.AdditiveBlending,color:0xff2804,depthWrite:false});
    const eyes=[-1,1].map(k=>{
      const sprite=new T.Sprite(glow);
      sprite.position.set(k*.514,.3,.826);head.add(sprite);return sprite
    });
    const muzzle=new T.Sprite(glow);barrel.add(muzzle);
    muzzle.position.set(0,.246,1.831);
    let last=-1,previous=0,shot=-100;
    const matrix=new T.Matrix4();
    root.userData.update=(t,c=0,f=0,health=1,stride=0)=>{
      if(previous>.75&&c<.1&&last<=stride)shot=t;
      if(last>stride)shot=-100;
      previous=c;
      state.value.set(c,f,health);
      const impact=Math.exp(-max(0,t-shot)*14);
      barrel.position.z=-impact*.23;
      barrel.rotation.x=-.015*impact-.003*sin(t*3.1);
      hull.position.y=.005*sin(stride*14);
      head.rotation.y=.039*sin(t*1.42)*(1-c);
      head.rotation.x=-.032*impact+.024*f;
      for(const sprite of eyes)sprite.scale.set(1.26+c*.95,.61+c*.68,1);
      glow.opacity=.82+.128*c;
      muzzle.scale.setScalar(.115+c*.51+impact*1.7);
      if(stride===last)return;
      last=stride;
      for(let j=0;j<lanes;j++){
        const d=(j*len/lanes+stride/1.36)%len;
        let y,z,a;
        if(d<span){y=cy+rad;z=d-span*.5;a=0}
        else if(d<span+PI*rad){
          a=(d-span)/rad;y=cy+rad*cos(a);z=span*.5+rad*sin(a)
        }else if(d<2*span+PI*rad){
          a=PI;y=cy-rad;z=1.5*span+PI*rad-d
        }else{
          a=(d-2*span)/rad;y=cy+rad*cos(a);z=-span*.5+rad*sin(a)
        }
        matrix.makeRotationX(a+PI);
        treads.setMatrixAt(j,matrix.setPosition(.822,y,z));
        treads.setMatrixAt(j+lanes,matrix.setPosition(-.822,y,z))
      }
      treads.instanceMatrix.needsUpdate=true
    };
    root.userData.update(0);return root
  }
})();
