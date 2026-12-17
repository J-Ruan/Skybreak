// H-09 interceptor. One shared bone-indexed mesh, rigid articulated sections.
// Forward is +Z. Mesh coordinates are in each part's local reference frame.
(()=>{
  'use strict';
  const T=THREE,V=T.Vector3,{PI,sin,cos,min,max,sqrt,hypot,atan2,acos}=Math;
  const clamp=(x,a=0,b=1)=>max(a,min(b,x)),tau=PI*2;
  const black=0x11161c,rubber=0x22282c,iron=0x373e43,gun=0x50585a,
    alloy=0x939ea2,chrome=0xced3cc,paint=0xb5b5a3,panel=0x7b827c,
    sun=0xf28924,org=0xbb4a16,red=0xff1902,glass=0x50110c;
  const upper=.442,lower=.458,sole=.098,deck=-.7375;
  let meshData,maps;
  function bake(){
    const pos=[],nor=[],rgb=[],finish=[],weights=[],joints=[],idx=[];
    const colors=new Map(),v=new V(),n=new V(),r=new T.Euler();
    let bone=0;
    function vertex(p,n,c,edge=0,light=0,u=0,w=0){
      if(!colors.has(c))colors.set(c,new T.Color(c));
      const tint=colors.get(c);
      pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);
      rgb.push(tint.r,tint.g,tint.b);
      const grade=c===black||c===rubber?-1:c===paint||c===panel||c===sun||c===org?1:0;
      finish.push(light<0?u:edge,light,grade,w);
      joints.push(bone,0,0,0);weights.push(1,0,0,0)
    }
    function append(g,c,x,y,z,ax=0,ay=0,az=0,l=0){
      r.set(ax,ay,az,'YXZ');const base=pos.length/3;
      const a=g.attributes;
      for(let i=0;i<a.position.count;i++){
        v.fromBufferAttribute(a.position,i).applyEuler(r);v.x+=x;v.y+=y;v.z+=z;
        n.fromBufferAttribute(a.normal,i).applyEuler(r);
        vertex(v,n,c,0,l,a.uv.getX(i),a.uv.getY(i))
      }
      for(const j of g.index.array)idx.push(base+j);
      g.dispose()
    }
    // Faceted armor sections. Ring profiles run from the back to the front.
    function shell(c,rows,ax=0,ay=0,az=0,x=0,y=0,z=0,l=0){
      let previous;
      r.set(ax,ay,az,'YXZ');
      function face(points,e){
        const base=pos.length/3;
        const norm=points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
        for(const node of points)vertex(node,norm,c,e,l);
        for(let j=2;j<points.length;j++)idx.push(base,base+j-1,base+j)
      }
      for(const [Z,W,H,d,Y=0,X=0,edge=0] of rows){
        const a=W/2,b=H/2,k=min(d,a*.88,b*.88);
        const ring=[[-a+k,-b],[a-k,-b],[a,-b+k],[a,b-k],[a-k,b],[-a+k,b],[-a,b-k],[-a,-b+k]]
          .map(([i,j])=>new V(i+X,j+Y,Z).applyEuler(r).add(new V(x,y,z)));
        if(!previous)face(ring.slice().reverse(),0);
        else for(let j=0;j<8;j++){
          const i=(j+1)%8;face([previous[j],previous[i],ring[i],ring[j]],edge||j%2*.54)
        }
        previous=ring
      }
      face(previous,0)
    }
    function box(c,x,y,z,w,h,d,b=0,ax=0,ay=0,az=0,l=0){
      if(!b)return append(new T.BoxGeometry(w,h,d),c,x,y,z,ax,ay,az,l);
      const q=min(b,w*.27,h*.27,d*.25);
      shell(c,[[-d/2,w-q,h-q,q*.62],[-d/2+q,w,h,q,0,0,1],
        [d/2-q,w,h,q],[d/2,w-q,h-q,q*.62,0,0,1]],ax,ay,az,x,y,z,l)
    }
    function disc(c,x,y,z,radius,length,axis='z',sides=12,light=0){
      append(new T.CylinderGeometry(radius,radius,length,sides),c,x,y,z,
        axis==='z'?PI/2:0,0,axis==='x'?PI/2:0,light)
    }
    function cable(c,d,...pts){
      const path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)));
      append(new T.TubeGeometry(path,pts.length===2?1:9,d,5),c,0,0,0)
    }
    function mark(x,y,z,w,h,yaw=0,ax=0){
      append(new T.PlaneGeometry(w,h),chrome,x,y,z,ax,yaw,0,-1)
    }
    function hub(x,y,z,k,h){
      disc(iron,x,y,z,h,.107,'x',16);
      disc(black,x+.059*k,y,z,h*.83,.022,'x',16);
      disc(alloy,x+.073*k,y,z,h*.73,.012,'x',14);
      disc(gun,x+.081*k,y,z,h*.65,.011,'x',12);
      disc(black,x+.089*k,y,z,h*.37,.016,'x',8);
      disc(sun,x+.098*k,y,z,h*.21,.008,'x',6);
      for(let i=0;i<4;i++){
        const a=.785+i*PI/2;
        disc(chrome,x+k*.09,y+h*.52*sin(a),z+h*.52*cos(a),h*.077,.009,'x',6)
      }
    }
    // Narrow spine, paired armored shoulders and battery pack.
    shell(rubber,[[-.81,.36,.22,.049,.021],[-.68,.54,.323,.073,.041],
      [-.36,.512,.287,.075,.042],[-.14,.344,.232,.06,.051],
      [.27,.492,.302,.078,.04],[.56,.527,.423,.087],[.741,.338,.247,.068,.024]]);
    for(let j=-2;j<=2;j++)
      box(j%2?iron:gun,0,.035,-.116+j*.066,.409,.283,.051,.019);
    shell(paint,[[-.845,.33,.134,.031,.126],[-.771,.531,.213,.057,.128,0,1],
      [-.484,.578,.187,.063,.174],[-.254,.44,.138,.039,.142]]);
    shell(paint,[[.028,.407,.101,.027,.139],[.187,.563,.184,.054,.173],
      [.513,.658,.178,.048,.157],[.688,.422,.12,.034,.109,0,1]]);
    box(iron,0,.258,.352,.298,.044,.38,.016);
    for(let j=-4;j<=4;j++)box(gun,0,.283,.342+j*.039,.249,.016,.023,0,.19);
    box(sun,0,.241,-.564,.239,.055,.34,.019,-.122);
    box(black,0,.27,-.556,.178,.016,.217,0,-.122);
    mark(0,.283,-.556,.17,.095,0,-PI*.54);
    box(gun,0,.033,-.811,.367,.164,.071,.021);
    for(let j=-3;j<=3;j++)box(black,j*.041,.033,-.848,.027,.108,.018,0,0,0,-.19);
    for(const k of [-1,1]){
      for(const j of [-1,1]){
        const z=j===1?.447:-.528;
        disc(gun,k*.269,.028,z,.154,.17,'x',16);
        disc(black,k*.331,.028,z,.133,.036,'x',16);
        box(j===1?sun:org,k*.278,.128,z,.116,.135,.331,.027,0,0,k*.25);
        box(black,k*.292,.181,z-.016,.091,.059,.175,.009,0,0,k*.25)
      }
      cable(black,.024,[k*.248,.128,-.494],[k*.233,.213,-.283],[k*.213,.202,.033],[k*.253,.22,.3]);
      cable(alloy,.016,[k*.25,.142,-.494],[k*.218,.222,-.257],[k*.191,.227,.049],[k*.223,.24,.3]);
      cable(iron,.022,[k*.246,-.031,-.366],[k*.225,-.046,-.13],[k*.263,-.046,.26]);
      box(gun,k*.254,.042,-.081,.059,.186,.414,.016);
      box(panel,k*.287,.057,-.091,.024,.154,.336,.009);
      mark(k*.301,.054,-.091,.236,.116,k*PI/2);
      disc(iron,k*.185,.052,-.821,.064,.066);
      disc(red,k*.185,.052,-.858,.038,.014,'z',12,1.1);
      disc(black,k*.163,.228,-.688,.033,.084,'y');
      cable(gun,.007,[k*.163,.246,-.688],[k*.172,.443,-.776],[k*.176,.484,-.813]);
      disc(sun,k*.176,.49,-.813,.012,.036,'y',6);
      box(iron,k*.172,-.059,.643,.108,.162,.153,.027,-.13,k*.27);
      box(red,k*.171,-.063,.733,.058,.083,.011,0,-.13,k*.27,0,1.45)
    }
    // Canine silhouette: floating cheek guards, slanted brows and split lower jaw.
    bone=1;
    disc(gun,0,0,.049,.162,.201);
    for(let j=0;j<4;j++)disc(j%2?rubber:iron,0,0,.057+j*.034,.183,.024);
    shell(iron,[[.108,.31,.24,.045],[.221,.491,.358,.089,.017],
      [.36,.476,.297,.062,.002],[.472,.337,.202,.051,-.023]]);
    shell(paint,[[.119,.274,.102,.025,.133],[.235,.485,.135,.038,.153,0,1],
      [.394,.435,.107,.032,.135],[.476,.261,.047,.011,.099,0,1]]);
    box(black,0,-.126,.345,.277,.111,.26,.023,-.1);
    box(panel,0,-.164,.339,.257,.063,.272,.014,-.114);
    for(let j=-2;j<=2;j++)box(iron,.04*j,-.139,.471,.022,.04,.021,.004,-.267);
    for(const k of [-1,1]){
      box(gun,k*.169,.215,.189,.097,.19,.117,.021,-.405,k*.157,-k*.23);
      box(black,k*.18,.251,.233,.059,.112,.047,.009,-.405,0,-k*.23);
      box(sun,k*.18,.265,.254,.045,.058,.021,.006,-.405,0,-k*.23);
      box(paint,k*.219,-.012,.309,.091,.228,.231,.023,-.109,k*-.206,k*.29);
      box(black,k*.174,.016,.424,.174,.12,.077,.014,0,k*.39,k*.283);
      box(red,k*.177,.027,.463,.131,.034,.022,.004,0,k*.39,k*.283,2.6);
      box(red,k*.179,.028,.477,.104,.012,.006,0,0,k*.39,k*.283,5);
      box(sun,k*.176,.095,.424,.173,.039,.131,.009,-.112,k*.39,k*.283);
      for(let j=-1;j<=1;j++)box(black,k*.215,-.078,.419+j*.032,.025,.066,.013,0,-.23,k*.42);
      disc(black,k*.254,.011,.27,.062,.054,'x');
      disc(gun,k*.283,.011,.27,.049,.017,'x');
      disc(alloy,k*.293,.011,.27,.021,.008,'x',6);
      cable(rubber,.012,[k*.136,-.117,.102],[k*.163,-.181,.2],[k*.204,-.118,.288])
    }
    // Recessed rangefinder with concentric seals and a convex ruby lens.
    for(const [c,z,rad,d] of [[black,.462,.115,.072],[alloy,.494,.104,.018],
       [gun,.507,.096,.019],[black,.518,.081,.014],[glass,.526,.073,.011]])
      disc(c,0,-.012,z,rad,d,'z',24);
    append(new T.SphereGeometry(.062,18,10),red,0,-.012,.511,0,0,0,.96);
    disc(red,0,-.012,.572,.032,.008,'z',18,3.9);
    disc(chrome,-.021,.012,.568,.012,.009,'z',9,7);
    for(let i=0;i<8;i++){
      const a=i*tau/8;
      disc(alloy,.09*sin(a),-.012+.09*cos(a),.519,.007,.007,'z',6)
    }
    for(let i=0;i<4;i++){
      const k=i%2?1:-1,front=i<2?1:-1;
      bone=2+i*3;
      box(iron,0,-.218,0,.116,.405,.166,.019);
      hub(.021*k,0,0,k,.131);
      box(paint,.049*k,-.193,0,.091,.239,.182,.021);
      box(sun,.082*k,-.135,0,.041,.058,.178,.008);
      mark(k*.096,-.219,0,.132,.061,k*PI/2);
      box(black,k*.045,-.319,0,.056,.059,.121,.009);
      disc(chrome,0,-.333,front*.078,.021,.173,'y',8);
      disc(iron,0,-.2,front*.078,.038,.173,'y',10);
      cable(rubber,.014,[-k*.056,-.038,-.046],[-k*.094,-.121,-.103],[-k*.077,-.302,-.104],[-k*.055,-.396,-.061]);
      bone++;
      hub(.019*k,0,0,k,.087);
      box(iron,0,-.215,0,.079,.406,.104,.014);
      box(panel,k*.021,-.148,0,.072,.179,.115,.012);
      for(let j=0;j<3;j++)box(black,.058*k,-.116-j*.031,0,.007,.012,.078,0,-.22);
      disc(alloy,0,-.32,.049,.017,.238,'y',9);
      disc(black,0,-.373,0,.056,.065,'y',9);
      disc(sun,0,-.366,0,.057,.019,'y',9);
      disc(gun,0,-.452,0,.06,.124,'x',12);
      bone++;
      disc(black,.068*k,0,0,.042,.018,'x',10);
      box(gun,0,-.043,.024,.131,.059,.176,.013);
      box(rubber,0,-.076,.032,.153,.044,.191,.011);
      for(let j=-1;j<=1;j++)box(iron,j*.047,-.071,.116,.041,.042,.069,.006,.21)
    }
    meshData=new T.BufferGeometry();
    for(const [key,a,m] of [['position',pos,3],['normal',nor,3],['color',rgb,3],['wear',finish,4],['skinWeight',weights,4]])
      meshData.setAttribute(key,new T.Float32BufferAttribute(a,m));
    meshData.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4));
    meshData.setIndex(idx);
  }
  function textures(){
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=256;
    const c=canvas.getContext('2d');
    c.fillStyle='#000';c.fillRect(0,0,512,256);
    c.fillStyle='#fff';c.font='bold 188px sans-serif';
    c.fillText('H-09',14,182,481);
    c.fillRect(20,196,460,16);
    c.fillStyle='#000';c.fillRect(251,22,7,168);c.fillRect(383,23,7,164);
    const tex=c.getImageData(0,0,512,256).data;
    let seed=1327;
    const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    c.fillStyle='#000';c.fillRect(0,0,512,256);
    for(let i=0;i<512;i++){
      c.save();c.translate(512*rnd(),256*rnd());c.rotate(rnd()*PI);c.fillStyle='#fff';
      c.fillRect(0,0,19*rnd(),.97);c.restore()
    }
    const wear=c.getImageData(0,0,512,256).data;
    for(let i=0;i<tex.length;i+=4){
      tex[i+1]=wear[i];tex[i+2]=255*rnd()
    }
    const grain=new T.DataTexture(tex,512,256);
    grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;
    grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true;
    const glow=new Uint8Array(128*128*4);
    for(let i=0;i<128*128;i++){
      const x=(i%128-63.5)/64,y=((i>>7)-63.5)/64;
      const alpha=Math.exp(-6*hypot(x,y))+.5*Math.exp(-1600*y*y)*max(0,1-Math.abs(x));
      glow.set([255,255,255,255*min(1,alpha)],4*i)
    }
    const halo=new T.DataTexture(glow,128,128);
    halo.needsUpdate=true;halo.magFilter=T.LinearFilter;
    return {grain,halo}
  }
  function finish(fx){
    const mat=new T.MeshStandardMaterial({vertexColors:true,metalness:.61,roughness:.42});
    mat.onBeforeCompile=s=>{
      s.uniforms.grainH={value:maps.grain};s.uniforms.stateH=fx;
      const vary='varying vec3 localH; varying vec4 patinaH;\n';
      s.vertexShader=vary+'attribute vec4 wear;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n localH=position;patinaH=wear;');
      s.fragmentShader=vary+'uniform sampler2D grainH; uniform vec3 stateH;\n'+s.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec2 stH=localH.xy+localH.z*vec2(.82,.54);
          vec3 textureH=texture2D(grainH,stH*vec2(2.1,4.2)).rgb;
          float damageH=texture2D(grainH,stH*.66).b;
          float wornH=smoothstep(.62,1.,.49*patinaH.x+.48*textureH.b+.69*textureH.g);
          float softH=max(0.,-patinaH.z);
          float paintH=max(0.,patinaH.z);
          diffuseColor.rgb*=.59+textureH.b*.51+.29*damageH;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.48,.49),wornH*.77*(1.-softH));
          if(patinaH.y<-.5){
            if(texture2D(grainH,vec2(patinaH.x,1.-patinaH.w)).r<.44||textureH.g>.62) discard;
            diffuseColor.rgb=vec3(.018,.021,.024);
          }`)
        .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
          metalnessFactor=clamp(.73-.33*paintH-.59*softH+wornH*.18,.09,.94);`)
        .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=clamp(.37+.23*softH+.16*paintH+.19*(textureH.b-.5)-.14*wornH,.2,.91);`)
        .replace('#include <opaque_fragment>',`
          float rimH=pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.);
          outgoingLight+=diffuseColor.rgb*.29+vec3(.19,.24,.31)*rimH*(.39+metalnessFactor);
          outgoingLight*=.64+stateH.z*.36;
          outgoingLight+=vec3(.075,.008,.002)*stateH.x;
          if(patinaH.y>0.)outgoingLight=vec3(1.,.012+.098*stateH.x,.008)*patinaH.y*(1.+stateH.x*2.8);
          outgoingLight=mix(outgoingLight,vec3(2.,.69,.33),.86*stateH.y);
          #include <opaque_fragment>`)
    };
    return mat
  }
  window.makeHound=()=>{
    if(!meshData)bake();
    maps ||= textures();
    const root=new T.Group(),state={value:new V()};
    const mesh=new T.SkinnedMesh(meshData,finish(state));root.add(mesh);
    const joints=Array.from({length:14},()=>{
      const j=new T.Bone();mesh.add(j);return j
    });
    mesh.bind(new T.Skeleton(joints));
    mesh.boundingSphere=new T.Sphere(new V(),1.79);
    const [body,head]=joints;
    const flare=new T.Sprite(new T.SpriteMaterial({
      map:maps.halo,blending:T.AdditiveBlending,color:0xff2109,depthWrite:false
    }));
    head.add(flare);flare.position.set(0,-.012,.605);
    const muzzle=new T.Group();muzzle.position.set(0,-.051,.622);head.add(muzzle);
    root.userData.role='hound';
    Object.defineProperties(root.userData,{head:{value:head},chest:{value:body},muzzle:{value:muzzle}});
    let prev=0,last=0,gait=0,oldCharge=0,kick=0;
    const down=new V(),target=new V(),pivot=new V();
    root.userData.update=(t,charge=0,hit=0,hp=1,stride=0,e={})=>{
      const dt=clamp(t-last,.001,.12);
      if(last>t||prev>stride){gait=0;prev=stride;oldCharge=0;kick=0}
      if(oldCharge>.8&&charge<.15)kick=1;
      else kick=max(0,kick-dt*6.8);
      gait+=(clamp((stride-prev)/dt*.24)-gait)*clamp(dt*14);
      last=t;prev=stride;oldCharge=charge;
      state.value.set(charge,hit,hp);
      const fall=clamp(e.fall||0),walk=gait*(1-fall);
      const cycle=stride/1.75, sway=sin(tau*cycle)*walk;
      const sink=charge*.105+fall*.434;
      body.position.set(.017*sway,.006*sin(t*4.6)-sink-.023*walk*cos(2*tau*cycle)+.028*kick,.104*kick-.053*charge);
      body.rotation.set(.046*walk*sin(2*tau*cycle)+.111*charge-.073*kick,.03*sway,.036*sway+.042*hit+.73*fall);
      head.position.set(0,.124,.539).applyQuaternion(body.quaternion).add(body.position);
      head.rotation.set(-.096-clamp(e.aimPitch||0,-.43,.41)+.037*sin(t*4.6)-.17*kick+.32*fall,
        (.093*sin(t*2.41)+.62*clamp(e.lookYaw||0,-.66,.66))*(1-charge)-.03*sway,
        .046*sin(t*1.9)+hit*.18+.65*fall);
      flare.scale.set(1.03+charge*1.39,.55+charge*.85,1);
      flare.material.opacity=(.61+.14*sin(t*8)+charge*.24)*(1-fall);
      // Diagonals plant together. During stance the planted toe recedes at
      // ground speed, then the leg folds and sweeps forward for the next step.
      for(let i=0;i<4;i++){
        const k=i%2?1:-1,front=i<2?1:-1;
        const hip=joints[2+i*3],knee=joints[3+i*3],foot=joints[4+i*3];
        pivot.set(k*.378,.028,front===1?.447:-.528).applyQuaternion(body.quaternion).add(body.position);
        hip.position.copy(pivot);
        const u=(cycle+(k===front?.5:0))%1;
        const travel=u<.34?(.17-u):-.17*cos((u-.34)*PI/.66);
        const lift=u<.34?0:sin((u-.34)*PI/.66)**2;
        target.set(k*(.405+.109*fall),deck+sole+lift*.226*walk,
          (front===1?.517:-.616)+travel*(1.75/.8)*walk);
        const dz=target.z-pivot.z,dy=pivot.y-target.y,dx=target.x-pivot.x;
        const spread=atan2(dx,dy),reach=hypot(dx,dy);
        const d=clamp(hypot(reach,dz),.01,upper+lower-.001);
        const bend=acos(clamp((d*d+upper*upper-lower*lower)/(2*d*upper),-1,1));
        const angle=atan2(-dz,reach)+front*bend;
        hip.rotation.set(angle,0,spread,'ZXY');
        knee.position.set(0,-upper,0).applyQuaternion(hip.quaternion).add(pivot);
        down.subVectors(target,knee.position);
        knee.rotation.set(atan2(-down.z,-down.y*cos(spread)+down.x*sin(spread)),0,spread,'ZXY');
        foot.position.copy(target);foot.rotation.x=.23*lift*walk;
      }
    };
    root.userData.update(0);return root
  }
})();
