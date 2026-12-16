// Aether / Helix. All dimensions are local to the first-person camera.
(() => {
window.createRig = function createRig(){
  const T=THREE, {sin,cos,PI,min,max,abs,pow}=Math, tau=PI*2;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,16/9,.025,6);
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
  }
  const root=group(scene),unit=group(root),hand=group(root);
  const light=new T.Color(0x22deff),hot=new T.Color(0xff6a1a);
  const hemi=new T.HemisphereLight(0xc1dcff,0xffc899,1.14);
  const sun=new T.DirectionalLight(0xffdfad,3.85);sun.position.set(-.58,.44,-.81);
  const rim=new T.DirectionalLight(0x98c7ff,.72);rim.position.set(-.6,.87,.55);
  const bounce=new T.PointLight(0x20dfff,.012,.32,1.8);
  scene.add(hemi,sun,rim);bounce.position.set(0,.172,-.025);unit.add(bounce);
  function mesh(parent,geo,material,x=0,y=0,z=0){
    const obj=new T.Mesh(geo,material);obj.position.set(x,y,z);parent.add(obj);return obj
  }
  function canvas(w,h){
    const image=document.createElement('canvas');image.width=w;image.height=h;
    const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return {ctx:image.getContext('2d'),map}
  }
  function label(parent,x,y,z,w,h,rot,map,glass=false){
    const m=glass?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({
      map,transparent:true,depthWrite:false,roughness:.56,metalness:.16,envMapIntensity:.42
    });
    const obj=mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z);
    obj.rotation.set(...rot);return obj
  }
  let seed=524199;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // Pack surface grain, abraded lines and the weave into one repeatable texture.
  function makeFinishMap(){
    const n=512,{ctx:c,map}=canvas(n,n),buffer=c.createImageData(n,n),d=buffer.data;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const p=(y*n+x)*4,i=x%16,j=y%16,across=((x>>4)+(y>>4))%2;
      const a=across?i:j,b=across?j:i;
      d[p]=rnd()*205+25;d[p+1]=0;
      d[p+2]=65+sin(a*.19635)*85+cos(b*.19635)*18+sin(b*2.8)*32+rnd()*23;d[p+3]=255
    }
    c.putImageData(buffer,0,0);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<840;i++){
      const x=rnd()*n,y=rnd()*n,a=rnd()*PI,h=pow(rnd(),6)*56+2;
      c.lineWidth=.28+rnd()*1.15;
      c.strokeStyle='rgba(0,255,0,'+(.1+rnd()*.72)+')';
      c.beginPath();c.moveTo(x,y);c.lineTo(x+cos(a)*h,y+sin(a)*h);c.stroke();
    }
    map.colorSpace=T.NoColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
    return map
  }
  const finishMap=makeFinishMap(),metal=new T.MeshStandardMaterial({
    vertexColors:true,roughness:.45,metalness:.6,envMapIntensity:.60
  });
  const neon=new T.MeshBasicMaterial({color:light}),snow=new T.MeshBasicMaterial({color:0xf3ffff});
  // Per-vertex material properties keep steel, paint, rubber and fabric in the same draw.
  metal.onBeforeCompile=s=>{
    s.uniforms.helixFinish={value:finishMap};
    s.vertexShader='attribute vec4 finish; varying vec4 vFinish; varying vec3 vLocal;\n'+
      s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFinish=finish; vLocal=position;');
    s.fragmentShader='uniform sampler2D helixFinish; varying vec4 vFinish; varying vec3 vLocal;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 st=vec2(vLocal.z+vLocal.x*.71,vLocal.y-vLocal.x*.81)*2.88;
        vec3 grain=texture2D(helixFinish,st).rgb;
        vec3 dust=texture2D(helixFinish,st*.212+vec2(.12,.71)).rgb;
        float fleck=grain.r-.5, stain=dust.r-.5;
        float weave=vFinish.z<0.?1.:0.;
        float scratch=(grain.g*.64+dust.g*.18)*(1.-weave);
        float chip=clamp((vFinish.z*.84+grain.g*.76+fleck*.93+stain*.65-.67)*2.,0.,.87);
        float wear=clamp(chip+scratch*.65,0.,1.);
        float thread=texture2D(helixFinish,st*.83).b-.5;
        diffuseColor.rgb*=1.+fleck*.39+stain*.29+thread*weave*1.24;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.46,.424),wear);
      `)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=clamp(vFinish.y+.2*fleck+.23*stain-.13*wear+thread*.15*weave,.19,.96);
      `)
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=mix(vFinish.x,.89,wear);')
      .replace('#include <normal_fragment_maps>',`
        normal=normalize(normal+vec3(fleck+thread*weave,stain+scratch,-fleck)*(.068+.18*weave));
      `)
      .replace('#include <opaque_fragment>',`
        // Retain the sky strip on curved machined edges when no PMREM is bound.
        vec3 rv=reflect(-normalize(vViewPosition),normal);
        float skyBand=smoothstep(.21,.35,rv.y)*(1.-smoothstep(.6,.85,rv.y));
        outgoingLight+=vec3(.62,.78,1.)*(.055+.39*skyBand)*metalnessFactor*(1.-roughnessFactor);
        outgoingLight*=vFinish.w;
        outgoingLight/=1.+max(outgoingLight-vec3(.62),vec3(0.))*.72;
        #include <opaque_fragment>
      `)
  };
  // [albedo, metallic, roughness, susceptibility to chipped edges]
  const steel=[0x8b939a,.88,.29,.63],titan=[0x525964,.73,.32,.62],
    smoke=[0x333944,.62,.38,.52],ink=[0x151b24,.23,.53,.16],
    dark=[0x070c11,.12,.66,.05],silver=[0xcaced2,.92,.24,.8],
    shell=[0xbfc2c2,.29,.36,.56],ceramic=[0xe4e0d5,.16,.31,.69],
    orange=[0xe95a19,.25,.37,.67],brass=[0xb78048,.78,.29,.71],
    black=[0x191b1f,.08,.57,-1],cloth=[0x525453,.03,.88,-1],
    fiber=[0x363c40,.38,.32,-1],leather=[0x454443,.02,.54,-1],
    seam=[0x928374,.02,.7,-1],lamp=[0xffffff,0,0,0,neon];
  const V=(...p)=>new T.Vector3(...p);
  // Bake mixed primitives to indexed surfaces, preserving their curved normals.
  function kit(parent){
    const batches=new Map(),point=V(),norm=V(),matrix=new T.Matrix4(),normalMat=new T.Matrix3(),quat=new T.Quaternion();
    function add(geo,x,y,z,coat,rot=[0,0,0],scale=[1,1,1]){
      const material=coat[4]||metal;
      if(!batches.has(material))batches.set(material,{pos:[],rgb:[],normal:[],finish:[],idx:[]});
      const {pos,rgb,normal,finish,idx}=batches.get(material),start=pos.length/3;
      const color=new T.Color(coat[0]);
      matrix.compose(V(x,y,z),rot.isQuaternion?rot:quat.setFromEuler(new T.Euler(...rot)),V(...scale));
      normalMat.getNormalMatrix(matrix);
      const {position:p,normal:n,wear}=geo.attributes;
      for(let i=0;i<p.count;i++){
        point.fromBufferAttribute(p,i).applyMatrix4(matrix);norm.fromBufferAttribute(n,i).applyNormalMatrix(normalMat);
        pos.push(point.x,point.y,point.z);normal.push(norm.x,norm.y,norm.z);
        rgb.push(color.r,color.g,color.b);
        finish.push(coat[1],coat[2],coat[3]<0?-1:coat[3]*(wear?wear.getX(i):.63),1);
      }
      if(geo.index)for(let i=0;i<geo.index.count;i++)idx.push(start+geo.index.getX(i));
      else for(let i=0;i<p.count;i++)idx.push(start+i);
    }
    function finish(){
      for(const [material,b] of batches){
        const geo=new T.BufferGeometry();
        if(material===metal){
          bakeOcclusion(b);
          geo.setAttribute('finish',new T.Float32BufferAttribute(b.finish,4));
          geo.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3));
          geo.setAttribute('normal',new T.Float32BufferAttribute(b.normal,3))
        }
        geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
        geo.setIndex(b.idx);mesh(parent,geo,material);
      }
      batches.clear()
    }
    // Rounded loft with independently bevelled end faces, taper and rake.
    function box(x,y,z,w,h,l,c,r=.004,rot,slant=0,taper=0){
      r=min(w*.478,h*.478,l*.42,r);
      const b=min(r*.84,.008,l*.32),steps=r<.006?1:r<.017?2:3;
      const pos=[],normal=[],wear=[],idx=[],count=(steps+1)*4;
      const section=(Z,d,angle)=>{
        const ca=cos(angle),sa=sin(angle),base=pos.length/3;
        for(let j=0;j<4;j++)for(let i=0;i<=steps;i++){
          const a=(j+i/steps)*PI/2,X=cos(a),Y=sin(a);
          const px=(j===0||j===3?1:-1)*(w/2-r)+(r-d)*X;
          const py=(j<2?1:-1)*(h/2-r)+(r-d)*Y;
          const k=1+taper*Z/l;
          pos.push(px*k,py,Z+slant*py);
          const nz=sa-X*ca*px*taper/l;
          normal.push(X*ca/k,Y*ca-slant*nz,nz);
          wear.push(abs(sa)>.995?.18:abs(sa)>.1?1.2:i===0||i===steps?.52:.92)
        }
        if(base)for(let j=0;j<count;j++){
          const a=base+j,b=base+(j+1)%count;
          idx.push(a-count,b-count,b,a-count,b,a)
        }
      };
      const n=b<.004?1:2;
      for(const side of [-1,1]){
        for(let i=0;i<=n;i++){
          const a=(side<0?i/n-1:i/n)*PI/2;
          section(side*(l*.5-b)+sin(a)*b,b*(1-cos(a)),a)
        }
        if(side<0&&l>.125)for(let i=1;i<4;i++)section((i/4-.5)*(l-2*b),0,0)
      }
      const end=pos.length/3-count;
      for(let j=1;j<count-1;j++)idx.push(0,j+1,j,end,end+j,end+j+1);
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));
      geo.setAttribute('wear',new T.Float32BufferAttribute(wear,1));geo.setIndex(idx);
      add(geo,x,y,z,c,rot)
    }
    const ring=(x,y,z,r,h,c,rot=[PI/2,0,0],n=28,inner=0)=>{
      const b=min(h*.29,r*.12,(r-inner)*.35,.0035),a=h*.5;
      const profile=h<.025?[[inner,-a],[r-b,-a],[r,-a+b],[r,a-b],[r-b,a],[inner,a]]:[[inner,-a],[r-b,-a],[r-b*.25,-a+b*.25],[r,-a+b],[r,a-b],[r-b*.25,a-b*.25],[r-b,a],[inner,a]];
      if(inner)profile.push([inner,-a]);
      const g=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),n);
      add(g,x,y,z,c,rot)
    };
    const band=(x,y,z,r,t,c,rot,n=28)=>add(new T.TorusGeometry(r,t,5,n),x,y,z,c,rot);
    const pipe=(points,r,c,n=12,k=6)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),n,r,k),0,0,0,c);
    function bolt(x,y,z,r=.0065,dir='x'){
      const rot=dir==='x'?[0,0,PI/2]:dir==='y'?[0,0,0]:[PI/2,0,0];
      function part(d,k,c,n){
        add(new T.CylinderGeometry(r*k,r*k,r*.25,n),x-(dir==='x'?d:0),y+(dir==='y'?d:0),z+(dir==='z'?d:0),c,rot)
      }
      part(0,1.12,dark,12);part(r*.14,.80,steel,10);part(r*.19,.42,ink,6)
    }
    return {add,box,ring,band,pipe,bolt,finish}
  }
  // Voxelize the assembly once. Use a blurred occupancy field along the
  // outward normal to darken joints, screws, fabric folds and vent recesses.
  function bakeOcclusion({pos:p,normal:n,idx,finish}){
    const box=new T.Box3().setFromArray(p),s=95;
    const dim=box.getSize(V()).multiplyScalar(s).ceil().addScalar(12);
    const w=dim.x,h=dim.y,l=dim.z,wh=w*h;
    const field=new Float32Array(wh*l),temp=new Float32Array(field.length);
    const v=new Float32Array(p.length);
    for(let i=0;i<p.length;i+=3){
      v[i]=(p[i]-box.min.x)*s+6;v[i+1]=(p[i+1]-box.min.y)*s+6;v[i+2]=(p[i+2]-box.min.z)*s+6
    }
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
      const x=v[a],y=v[a+1],z=v[a+2],u=v[b]-x,j=v[b+1]-y,k=v[b+2]-z;
      const U=v[c]-x,J=v[c+1]-y,K=v[c+2]-z;
      const m=max(1,Math.ceil(max(abs(u),abs(j),abs(k),abs(U),abs(J),abs(K))));
      for(let t=0;t<=m;t++)for(let d=0;d<=m-t;d++){
        field[(x+(t*u+d*U)/m|0)+(y+(t*j+d*J)/m|0)*w+(z+(t*k+d*K)/m|0)*wh]=1
      }
    }
    function blur(a,b,step){
      for(let i=step;i<a.length-step;i++)b[i]=.25*(2*a[i]+a[i-step]+a[i+step])
    }
    for(let t=0;t<2;t++){
      blur(field,temp,1);blur(temp,field,w);blur(field,temp,wh);
      blur(temp,field,1);blur(field,temp,w);blur(temp,field,wh)
    }
    for(let i=0,j=3;i<p.length;i+=3,j+=4){
      const index=(v[i]+n[i]*2.27|0)+w*(v[i+1]+n[i+1]*2.27|0)+wh*(v[i+2]+n[i+2]*2.27|0);
      finish[j]=max(.17,min(1,1.15-field[index]*2.69))
    }
  }
  // Water-slide markings. Fine scratches cut through the printed layers.
  const logo=canvas(1024,256),serial=canvas(512,192),scaleMarks=canvas(1024,128);
  {
    const c=logo.ctx;
    c.fillStyle='#20242a';c.font='900 135px Arial';c.fillText('AETHER',230,136,780);
    c.beginPath();c.moveTo(0,137);c.lineTo(104,0);c.lineTo(204,137);c.lineTo(138,137);c.lineTo(104,78);c.lineTo(65,137);c.fill();
    c.fillStyle='#d9490b';c.fillRect(0,168,194,42);
    c.fillStyle='#282626';c.font='bold 53px monospace';c.fillText('HELIX   //   07-B',238,210);
    for(let i=0;i<39;i++)c.fillRect(800+i*5,161,i%3===0?4:2,49);
    const s=serial.ctx;
    s.fillStyle='#f8772e';s.fillRect(2,4,508,58);
    s.fillStyle='#151717';s.font='900 48px Arial';s.fillText('!   HIGH  FLUX',19,52);
    s.fillStyle='#ebe3d9';s.font='bold 40px monospace';s.fillText('LIFT TO RELEASE',6,109);
    for(let i=0;i<91;i++)s.fillRect(i*5.5,129,rnd()*3+1,50);
    const t=scaleMarks.ctx;
    for(let i=0;i<51;i++){
      t.fillStyle=i===25?'#fd5a0c':'#d4dad9';
      t.fillRect(10+i*20,0,i%5?4:9,i%5?37:79)
    }
    for(const ctx of [c,s,t]){
      ctx.globalCompositeOperation='destination-out';
      for(let i=0;i<1200;i++)ctx.fillRect(rnd()*1024,rnd()*256,1+rnd()*7,rnd()*4)
    }
  }
  const readout=canvas(576,216),display=group(unit,0,.029,.266);
  display.rotation.set(-.54,-.16,0);
  function makeDisplay(){
    const {box,pipe,bolt,finish}=kit(display);
    box(0,-.006,-.003,.214,.119,.074,ink,.025,undefined,.14,.07);
    box(0,0,.026,.219,.111,.019,titan,.009);
    box(0,0,.033,.205,.095,.016,steel,.007);
    box(0,0,.038,.197,.089,.014,dark,.006);
    box(0,0,.042,.172,.077,.011,smoke,.005);
    label(display,0,0,.0478,.161,.066,[0,0,0],readout.map,true);
    box(0,.052,.036,.157,.009,.024,fiber,.004);
    box(0,.056,.036,.121,.003,.009,steel,.001);
    for(let i=-3;i<=3;i++)box(i*.013,.058,.036,.004,.002,.01,i===0?orange:ink,.0008);

    for(const k of [-1,1]){
      box(k*.0945,.002,.033,.023,.089,.03,smoke,.009);
      box(k*.096,.001,.046,.012,.047,.005,dark,.002);
      for(let i=0;i<3;i++)box(k*.096,.013-i*.012,.049,.006,.007,.002,i===0?lamp:steel,.001);
      for(const j of [-1,1])bolt(k*.093,j*.031,.0485,.0058,'z');
      pipe([[k*.112,-.041,.02],[k*.111,.039,.034],[k*.101,.054,.028],[k*.08,.059,-.009]],.005,steel,10);
    }
    finish()
  }
  makeDisplay();
  function makeBody(){
    const {box,ring,band,bolt,pipe,finish}=kit(unit);
    // Graphite spine with a swept, overlapping ceramic saddle.
    box(0,-.037,.004,.208,.179,.58,ink,.048,undefined,-.22,.22);
    // Shock-isolated telemetry housing, inset data tag and braided elastomer seal.
    box(0,-.083,.289,.186,.092,.061,smoke,.023,undefined,-.18);
    box(0,-.078,.309,.179,.081,.041,titan,.018,undefined,-.18);
    box(0,-.076,.322,.165,.059,.028,ink,.012,undefined,-.18);
    box(0,-.073,.336,.116,.047,.009,black,.004);
    label(unit,0,-.074,.3408,.087,.032,[0,0,0],serial.map);
    for(const k of [-1,1]){
      box(k*.085,-.074,.316,.027,.082,.041,fiber,.011,undefined,-.23);
      box(k*.086,-.059,.328,.027,.008,.019,orange,.003);
      bolt(k*.068,-.074,.338,.007,'z')
    }
    box(0,-.045,-.018,.219,.137,.52,fiber,.043,undefined,-.32,.11);
    box(0,-.106,.005,.181,.063,.485,smoke,.022);
    box(0,-.126,.016,.135,.052,.361,black,.019);
    box(0,-.123,-.209,.161,.066,.221,ink,.021,undefined,-.36,.12);
    box(0,.023,.087,.208,.123,.355,titan,.039,undefined,-.24,.05);
    box(0,.006,-.179,.225,.133,.243,smoke,.044,undefined,-.43);
    box(0,.049,-.056,.169,.082,.36,dark,.029);
    box(0,.055,.173,.201,.083,.139,smoke,.035,undefined,-.22,-.22);
    box(0,.088,.17,.165,.036,.138,fiber,.016);
    box(0,.111,.177,.121,.025,.105,ink,.012);
    for(const k of [-1,1]){
      box(k*.068,.104,.173,.016,.007,.101,steel,.003);
      box(k*.068,.107,.164,.009,.005,.036,orange,.002);
      bolt(k*.068,.108,.21,.005,'y')
    }
    for(let i=0;i<6;i++){
      box(0,.123,.144+i*.013,.099-i*.004,.011,.007,i===0?orange:titan,.003,[.23,0,0]);
    }
    for(const k of [-1,1]){
      const x=a=>k*a;
      // A dark gasket separates the shell plates and catches dirt along each seam.
      box(x(.092),.019,-.101,.066,.113,.338,ink,.025,undefined,-.56);
      box(x(.094),.022,-.115,.073,.115,.293,shell,.028,undefined,-.56);
      box(x(.107),.03,-.101,.052,.092,.245,ceramic,.022,undefined,-.56);
      box(x(.099),.016,.04,.071,.116,.03,orange,.013,undefined,-.56);
      box(x(.098),.016,.062,.069,.113,.012,steel,.005,undefined,-.56);
      box(x(.094),.008,.139,.073,.132,.138,smoke,.029,undefined,-.56);
      box(x(.095),.011,.144,.078,.128,.123,fiber,.026,undefined,-.56);
      box(x(.101),.026,.207,.047,.101,.073,steel,.02,undefined,-.51);
      box(x(.101),.026,.224,.049,.099,.025,ink,.011,undefined,-.51);
      box(x(.102),.041,.147,.069,.058,.109,smoke,.018,undefined,-.56);
      box(x(.12),.014,.135,.035,.074,.103,titan,.016,undefined,-.56);
      box(x(.128),.012,.135,.023,.061,.094,dark,.01,undefined,-.56);
      for(let j=0;j<5;j++){
        box(x(.138),.012,.103+j*.016,.011,.044,.005,j===0?orange:steel,.002,undefined,-.56);
        box(x(.137),.011,.11+j*.016,.006,.037,.002,lamp,.001,undefined,-.56)
      }
      // Lower valley with insulated copper buses and cooling fins.
      box(x(.109),-.048,-.044,.031,.052,.392,ink,.012,undefined,-.45);
      box(x(.117),-.055,-.036,.021,.033,.358,dark,.009,undefined,-.45);
      for(let j=0;j<12;j++){
        box(x(.126),-.057,-.184+.022*j,.012,.043,.008,titan,.003,[.39,0,0])
      }
      pipe([[x(.099),-.062,-.272],[x(.137),-.076,-.18],[x(.138),-.081,.045],[x(.12),-.067,.151],[x(.108),-.048,.19]],.0085,brass,18);
      pipe([[x(.098),-.046,-.242],[x(.143),-.057,-.19],[x(.144),-.069,.043],[x(.128),-.057,.121],[x(.094),-.037,.19]],.005,ink,18);
      for(const z of [-.191,-.033,.061]){
        box(x(.134),-.071,z,.023,.043,.012,smoke,.004,[.3,0,0])
      }
      // Anodized twin rails protect the recessed transparent cell.
      box(x(.087),.08,-.059,.033,.039,.364,ink,.014);
      box(x(.089),.091,-.066,.03,.033,.349,titan,.014);
      box(x(.094),.104,-.069,.008,.011,.321,steel,.003);
      box(x(.084),.103,-.071,.006,.009,.265,lamp,.002);
      box(x(.089),.097,-.195,.035,.029,.057,orange,.01);
      box(x(.087),.098,.092,.036,.035,.059,steel,.012);
      box(x(.088),.099,.124,.032,.026,.018,ink,.007);
      for(let j=0;j<3;j++)box(x(.095),.081,.141+j*.018,.049,.022,.011,titan,.004,[.25,0,0]);
      for(const z of [-.154,.027,.092])bolt(x(.114),z===.092?.067:.076,z,.0058,'y')
    }
    for(const [y,z] of [[.034,-.217],[.022,-.004],[-.023,.177]])bolt(-.134,y,z,.007);
    label(unit,-.1335,.032,-.112,.164,.041,[0,-PI/2,0],logo.map);
    label(unit,-.136,-.019,.104,.058,.023,[0,-PI/2,0],serial.map);
    label(unit,-.115,.079,-.071,.101,.013,[-PI/2,0,0],scaleMarks.map);
    // Layered porcelain neck and brushed-metal sockets.
    ring(0,.012,-.277,.115,.068,titan);
    ring(0,.012,-.301,.118,.029,smoke);
    ring(0,.012,-.315,.109,.012,steel);
    band(0,.012,-.319,.104,.003,orange);
    ring(0,.107,-.044,.046,.273,dark);
    for(const k of [-1,1]){
      const z=.101*k-.044;
      ring(0,.107,z,.058,.039,ink);
      ring(0,.107,z+.007*k,.064,.013,steel);
      ring(0,.107,z+.013*k,.061,.011,smoke);
      ring(0,.107,z+.027*k,.056,.017,titan);
      ring(0,.107,z+.038*k,.05,.009,brass);
      band(0,.107,z-.014*k,.056,.003,lamp);
      for(let j=0;j<11;j++){
        const a=(j-5)*.26;
        box(.064*sin(a),.107+.064*cos(a),z+.011*k,.008,.007,.021,j===5?orange:smoke,.002,[0,0,-a])
      }
    }
    // Recessed ceramic face exposed behind the last ring.
    ring(0,.107,.096,.047,.012,ink);
    ring(0,.107,.101,.041,.007,titan);
    ring(0,.107,.105,.035,.006,dark);
    ring(0,.107,.109,.028,.005,fiber);
    band(0,.107,.109,.024,.0018,steel);
    ring(0,.107,.111,.014,.006,smoke,undefined,12);
    for(let j=-4;j<=4;j++){
      const a=j*.273;
      box(.037*sin(a),.107+.037*cos(a),.1057,.004,.006,.002,j%2?steel:brass,.0007,[0,0,-a])
    }
    for(let j=0;j<2;j++){
      const z=j*.063-.076;
      band(0,.107,z,.052,.0045,titan);
      band(0,.107,z+.002,.055,.0015,silver)
    }
    finish()
  }
  makeBody();
  const indicator=mesh(unit,new T.TorusGeometry(.019,.0024,5,26,PI*.97),neon,0,.107,.112);
  // Pack each cross-section together so the charge arc can be clipped without rebuilding it.
  {
    const indices=indicator.geometry.index.array,order=[];
    for(let i=0;i<26;i++)for(let j=0;j<5;j++){
      const base=6*(j*26+i);
      order.push(...indices.subarray(base,base+6))
    }
    indicator.geometry.setIndex(order)
  }
  const fluxTime={value:0},fluxTint={value:light},fluxPower={value:1};
  const plasma=new T.ShaderMaterial({
    uniforms:{tick:fluxTime,tint:fluxTint,power:fluxPower,field:{value:finishMap}},
    vertexShader:`
      varying vec2 p;
      varying vec3 n,v;
      void main(){
        p=uv;n=normalMatrix*normal;
        vec4 view=modelViewMatrix*vec4(position,1.);
        v=-view.xyz;gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      varying vec2 p;
      varying vec3 n,v;
      uniform float tick,power;
      uniform vec3 tint;
      uniform sampler2D field;
      void main(){
        float f=clamp(dot(normalize(n),normalize(v)),0.,1.);
        float u=texture2D(field,p*vec2(.31,.015)+vec2(tick*.024,-tick*.045)).r;
        float filament=pow(.5+.5*sin(128.*p.x+sin(20.*p.y-tick*5.)*.95+u*3.),3.);
        float endfade=smoothstep(0.,.13,min(p.y,1.-p.y));
        float light=(filament*.86+pow(f,3.)*.89+.055+u*.19)*power*endfade;
        vec3 rgb=tint*light*1.26+vec3(pow(light,4.)*.19);
        rgb+=vec3(.4,.72,.99)*pow(1.-f,2.);
        rgb+=vec3(.85,.92,.99)*pow(max(0.,1.-abs(f-.75)*12.),3.);
        gl_FragColor=vec4(rgb,1.);
        #include <colorspace_fragment>
      }`
  });
  const tube=mesh(unit,new T.CylinderGeometry(.048,.048,.178,40,1,true),plasma,0,.107,-.044);
  tube.rotation.x=PI/2;
  const bloom=canvas(128,128);
  const fade=bloom.ctx.createRadialGradient(64,64,0,64,64,64);
  ['#ffffffff','#ffffff83','#ffffff23','#ffffff07','#ffffff00'].forEach((c,i)=>fade.addColorStop(i/4,c));
  bloom.ctx.fillStyle=fade;bloom.ctx.fillRect(0,0,128,128);
  function halo(parent,w,h,color,alpha,x=0,y=0,z=0){
    const m=new T.SpriteMaterial({map:bloom.map,blending:T.AdditiveBlending,depthWrite:false,color,opacity:alpha});
    const s=new T.Sprite(m);s.scale.set(w,h,1);s.position.set(x,y,z);parent.add(s);return s
  }
  const shine=halo(unit,.234,.182,light,.29,0,.152,-.043);
  const glint=halo(unit,.31,.012,light,.26,0,.157,-.039);
  function emitter(heavy){
    const g=group(unit,0,.002,-.326),part=kit(g);
    const {box,ring,band,pipe}=part;
    ring(0,0,-.021,.098,.087,ink);
    ring(0,0,-.052,.11,.034,titan);
    ring(0,0,-.075,.105,.019,steel);
    band(0,0,-.085,.097,.003,lamp);
    ring(0,0,-.101,.096,.027,orange);
    ring(0,0,-.171,.09,.15,fiber);
    for(let j=0;j<4;j++)ring(0,0,-.133-j*.023,.094,.009,smoke);
    if(!heavy){
      ring(0,0,-.255,.067,.081,titan);
      ring(0,0,-.284,.073,.016,silver);
      ring(0,0,-.302,.06,.032,ink);
      for(const k of [-1,1]){
        const x=.084*k;
        box(x,.009,-.281,.07,.112,.291,smoke,.027,[0,k*.053,0],-.49,-.33);
        box(x,.025,-.292,.071,.082,.229,shell,.026,[0,k*.053,0],-.48,-.33);
        box(x,.055,-.307,.051,.042,.256,titan,.017,[0,k*.053,0],-.48,-.33);
        box(x,.063,-.396,.059,.041,.043,orange,.015,undefined,-.48);
        box(x,.076,-.283,.031,.013,.154,ink,.005);
        box(x,.082,-.287,.008,.005,.122,lamp,.002);
        box(x,.027,-.432,.071,.084,.058,ink,.023,undefined,-.48);
        box(x,.042,-.448,.067,.06,.055,steel,.018,undefined,-.48);
        pipe([[k*.079,.045,-.088],[k*.064,.069,-.169],[k*.048,.061,-.281],[k*.061,.042,-.392]],.007,brass);
        pipe([[k*.087,.061,-.101],[k*.086,.069,-.155],[k*.092,.068,-.213]],.005,black)
      }
    }else{
      for(let j=0;j<3;j++){
        const z=-.178-j*.081;
        ring(0,0,z,.146+j*.006,.034,smoke,undefined,40,.11);
        ring(0,0,z+.014,.143+j*.006,.011,steel,undefined,40,.122);
        band(0,0,z+.021,.134+j*.006,.005,lamp)
      }
      for(let i=0;i<4;i++){
        const a=i*PI*.5+PI*.25,x=cos(a),y=sin(a);
        const plate=(r,z,w,h,l,coat,b)=>box(x*r,y*r,z,w,h,l,coat,b,[0,0,a],-.21);
        plate(.124,-.225,.076,.091,.318,smoke,.027);
        plate(.143,-.231,.064,.084,.284,titan,.022);
        plate(.164,-.219,.03,.068,.205,orange,.012);
        plate(.175,-.222,.018,.05,.145,dark,.008);
        for(let j=0;j<5;j++)plate(.184,-.168-.027*j,.004,.04,.008,lamp,.002);
        plate(.148,-.367,.085,.091,.103,ceramic,.021);
        plate(.148,-.415,.087,.095,.037,ink,.014)
      }
    }
    part.finish();return g
  }
  const ends=[emitter(false),emitter(true)];
  const pulse=group(unit,0,.018,-.832);
  const spark=mesh(pulse,new T.SphereGeometry(.064,14,10),snow);
  const flash=halo(pulse,.48,.48,light,1);
  const rays=halo(pulse,.66,.05,light,1);
  // Smooth swept gloves. Vary radius along each tendon and gather cloth around the wrist.
  function gloves(parent,left){
    const {add,pipe,finish}=kit(parent);
    const ball=new T.SphereGeometry(1,13,9);
    const pad=(p,r,c,rot)=>add(ball,...p,c,rot,r);
    function sweep(points,radii,c,n=18,k=12,wrinkle=0){
      const path=new T.CatmullRomCurve3(points.map(p=>V(...p))),shape=new T.TubeGeometry(path,n,1,k);
      const p=shape.attributes.position;
      for(let i=0;i<=n;i++){
        const t=i/n,f=t*(radii.length-1),index=min(radii.length-2,f|0);
        const r=radii[index]+(radii[index+1]-radii[index])*(f-index),org=path.getPointAt(t);
        for(let j=0;j<=k;j++){
          const a=tau*j/k,b=i*(k+1)+j;
          const wave=sin(t*39+1.45*cos(a*2+t*12)+.54*sin(a*3+t*8))*.6+sin(t*18+a*4)*.4;
          const dr=r*(1+wrinkle*(sin(a*6+t*2.8)*.43+wave+.31*sin(t*82+sin(a*4))));
          p.setXYZ(b,org.x+(p.getX(b)-org.x)*dr,org.y+(p.getY(b)-org.y)*dr,org.z+(p.getZ(b)-org.z)*dr)
        }
      }
      shape.computeVertexNormals();
      const normal=shape.attributes.normal;
      for(let j=0;j<=n;j++){
        const b=j*(k+1),a=V().fromBufferAttribute(normal,b).add(V().fromBufferAttribute(normal,b+k)).normalize();
        normal.setXYZ(b,a.x,a.y,a.z);normal.setXYZ(b+k,a.x,a.y,a.z)
      }
      add(shape,0,0,0,c);
    }
    const elbow=left?V(-.69,-.406,.162):V(.40,-.395,.465);
    const wrist=left?V(-.179,-.126,-.338):V(.097,-.178,.169);
    const forearm=t=>elbow.clone().lerp(wrist,t).toArray();
    function sleeve(t,u,r,c,n,k,w=0){
      sweep([forearm(t),forearm(u)],r,c,n,k,w)
    }
    if(left){
      sleeve(0,.776,[.119,.122,.11,.105,.107,.106,.101,.093,.087],cloth,52,28,.103);
      sleeve(.678,.795,[.096,.103,.103,.101,.095,.086],black,10,24,.028);
      sleeve(.693,.709,[.1,.106,.107,.104],leather,6,22,.018);
      sleeve(.731,.758,[.101,.104,.104,.1],fiber,5,28,.01);
      sleeve(.762,.768,[.102,.103,.102],seam,3,28);
      sleeve(.77,1.08,[.081,.084,.078,.073,.07,.072,.084,.076],leather,14,22,.065);
      sleeve(.792,.887,[.083,.09,.088,.087,.079],black,9,28);
      sleeve(.805,.815,[.087,.09,.09],titan,3,28);
      sleeve(.835,.86,[.088,.09,.09,.088],fiber,5,28);
      // Cotton herringbone seam wrapped around a flexible cuff.
      const normal=wrist.clone().sub(elbow).normalize();
      const basis=V(0,1,0).cross(normal).normalize(),up=normal.clone().cross(basis);
      function stitch(t,a,r){
        return V(...forearm(t)).addScaledVector(basis,cos(a)*r).addScaledVector(up,sin(a)*r).toArray()
      }
      for(let i=0;i<24;i++){
        const a=.3+i*.09;
        pipe([stitch(.718,a,.104),stitch(.721,a+.03,.105),stitch(.718,a+.054,.104)],.0012,seam,2,4)
      }
      sleeve(.864,.871,[.087,.089,.087],orange,3,28);
    }else{
      sleeve(0,1.04,[.113,.106,.103,.095,.089,.076],black,12,14,.05);
      sleeve(.67,.84,[.098,.103,.101,.09],leather,4,16,.03);
      sleeve(.81,.82,[.096,.098,.095],orange,2,16)
    }
    if(left){
      pad([-.153,-.119,-.394],[.083,.083,.124],leather,[.13,.47,.16]);
      pad([-.182,-.09,-.382],[.058,.075,.111],black,[.18,.46,.04]);
      pad([-.204,-.077,-.393],[.039,.06,.086],leather,[.34,.3,.12]);
      // Ribbed knuckle pads follow the flexed back of the glove.
      for(let i=0;i<4;i++){
        const z=-.443+i*.032,y=-.064+.006*i;
        const x=-.218-.009*sin(i*1.22);
        pad([x,y,z],[.019,.046,.023],black,[-.22,.32,-.1]);
        pad([x-.011,y+.007,z],[.013,.032,.017],fiber,[-.35,.32,-.14]);
      }
      pipe([[-.211,-.038,-.436],[-.233,-.026,-.396],[-.234,-.025,-.353],[-.217,-.046,-.32]],.002,leather);
      for(let i=0;i<4;i++){
        const z=-.482+i*.044,s=i===0?.011:0;
        const path=[[-.168,-.102,z+.012],[-.139,-.072,z],[-.132,-.028+s,z-.004],[-.107,.004+s,z-.011],[-.091,.022+s,z-.009]];
        sweep(path,[.031,.026,.026,.027,.023,.021,.018,.011],black,13,10,.047);
        pad([-.16,-.066+s,z],[.024,.031,.021],leather,[.06,.12,-.21]);
        pipe([[-.175,-.058+s,z-.011],[-.167,-.047+s,z],[-.174,-.058+s,z+.011]],.002,black,5,5);
      }
      // Support thumb wraps across the palm and rests against the upper flange.
      const thumb=[[-.192,-.104,-.349],[-.183,-.066,-.339],[-.159,-.009,-.338],[-.144,.022,-.357],[-.125,.041,-.405],[-.098,.044,-.434]];
      sweep(thumb,[.05,.048,.045,.039,.035,.035,.034,.028,.018,.002],leather,32,18,.037);
      pad([-.164,.001,-.349],[.038,.034,.044],black,[.76,.18,0]);
      pad([-.141,.041,-.383],[.029,.029,.043],black,[.4,-.31,.11]);
      pad([-.146,.054,-.382],[.024,.018,.037],fiber,[.38,-.33,.07]);
      pipe([[-.217,-.066,-.317],[-.202,-.023,-.316],[-.195,.001,-.336],[-.183,.024,-.353],[-.166,.041,-.394],[-.142,.046,-.417]],.0022,black,21);
      pipe([[-.215,-.065,-.314],[-.20,-.024,-.314],[-.194,.003,-.334],[-.181,.027,-.351],[-.165,.044,-.393],[-.143,.049,-.416]],.0009,seam,20,5);
      for(let i=0;i<3;i++){
        const z=-.403+i*.013;
        pipe([[-.161,.059-i*.004,z],[-.149,.071-i*.004,z],[-.13,.068-i*.004,z]],.0028,leather,6)
      }
    }else{
      pad([.046,-.167,.116],[.103,.082,.108],leather,[0,.43,.15]);
      for(let i=0;i<4;i++){
        const y=-.127-i*.033;
        sweep([[.063,y,.064],[-.007,y,.032],[-.069,y,.044],[-.088,y,.092],[-.084,y,.131]],[
          .026,.024,.022,.023,.019,.019,.012,.003],black,10,9,.04);
        pad([-.083,y,.066],[.02,.019,.027],leather)
      }
    }
    finish()
  }
  gloves(hand,true);gloves(unit,false);
  let last='',walk=0;
  function lcd(ammo,maxAmmo,mode,loading){
    const key=[mode,ammo,maxAmmo,loading].join();
    if(last===key)return;last=key;
    const c=readout.ctx,col=loading?'#ffeaa9':ammo<1?'#ff5444':mode?'#ffa55a':'#68edff';
    const grad=c.createLinearGradient(60,0,100,216);
    grad.addColorStop(0,'#183144');grad.addColorStop(.54,'#0a1721');grad.addColorStop(1,'#030811');
    c.fillStyle=grad;c.fillRect(0,0,576,216);
    c.fillStyle=col;c.shadowBlur=9;c.shadowColor=col;
    c.font='900 178px Arial';c.fillText(String(ammo).padStart(2,'0'),15,151,225);
    c.shadowBlur=0;c.fillStyle='#e4f3f8';c.font='900 61px Arial';c.fillText(loading?'SYNC':mode?'ARC':'PULSE',282,80,247);
    c.font='bold 41px monospace';c.fillStyle='#b7d2df';c.fillText('/ '+maxAmmo,286,142);
    c.fillStyle=col;
    for(let i=0;i<5;i++)c.fillRect(440+i*20,128-i*6,12,14+i*6);
    for(let i=0;i<22;i++){
      c.fillStyle=ammo*22/maxAmmo>i?col:'#23364c';
      c.fillRect(20+24.5*i,174,19,21)
    }
    c.fillStyle='#09141c22';
    for(let i=0;i<216;i+=4)c.fillRect(0,i,576,1);
    c.fillStyle='rgba(161,212,245,.095)';c.beginPath();
    c.moveTo(0,0);c.lineTo(490,0);c.lineTo(153,216);c.lineTo(0,216);c.fill();
    readout.map.needsUpdate=true
  }
  // Software devices use the same geometry, finish and wear with the
  // reflection strip evaluated on the mesh. No cubemap convolutions per pixel.
  const lite=new T.ShaderMaterial({
    uniforms:{surface:{value:finishMap},flash:{value:0},tint:{value:light}},
    vertexColors:true,
    vertexShader:`attribute vec4 finish; varying vec4 coat;
      varying vec3 local,shade,highlight;
      void main(){
        vec4 positionVS=modelViewMatrix*vec4(position,1.);
        vec3 N=normalize(normalMatrix*normal),V=normalize(-positionVS.xyz);
        vec3 R=reflect(-V,N);
        vec3 L=normalize(vec3(-.58,.44,-.81));
        float heat=max(dot(N,L),0.);
        float satin=1.-finish.y;
        float peak=max(dot(R,L),0.);
        float edge=pow(1.-max(dot(V,N),0.),4.);
        vec3 day=vec3(1.,.72,.49);
        vec3 ambient=mix(vec3(.24,.217,.205),vec3(.44,.61,.735),.5+.5*N.y);
        float metal=finish.x;
        shade=sqrt(color)*sqrt(ambient+day*heat*1.24)*(1.-metal*.51);
        float horizon=smoothstep(-.24,.36,R.y)*(1.-smoothstep(.46,.82,R.y));
        highlight=vec3(.59,.74,.95)*(.17+.64*horizon)*metal*satin;
        highlight+=day*(.28*pow(peak,9.)+.94*pow(peak,48.))*satin;
        highlight+=vec3(.17,.21,.23)*edge*(.28+satin);
        local=position;coat=finish;
        gl_Position=projectionMatrix*positionVS;
      }`,
    fragmentShader:`uniform sampler2D surface;
      uniform float flash;uniform vec3 tint;
      varying vec4 coat;
      varying vec3 local,shade,highlight;
      void main(){
        vec2 uv=vec2(local.z+local.x*.71,local.y-local.x*.81)*2.88;
        vec3 a=texture2D(surface,uv).rgb;
        vec3 b=texture2D(surface,uv*.212+vec2(.12,.71)).rgb;
        float chip=clamp((coat.z*.84+a.g*.76+a.r*.93+b.r*.65-1.46)*2.,0.,.87);
        vec3 rgb=shade*(.8+.23*a.r+.17*b.r+(coat.z<0.?(a.b-.5)*.6:0.));
        rgb=mix(rgb,vec3(.64,.61,.55),chip);
        rgb+=highlight*(.77+.45*a.r);
        rgb+=tint*flash*.14;
        gl_FragColor=vec4(rgb*sqrt(coat.w),1.);
      }`
  });
  const panels=[];
  scene.traverse(m=>{if(m.material===metal)panels.push(m)});
  function setLite(active){
    for(let part of panels)part.material=active?lite:metal;
    finishMap.anisotropy=active?1:4
  }
  function update({dt=1/60,time=0,aspect=16/9,move=0,run=0,side=0,kick=0,reload=0,aim=0,dash=0,swap=0,mode=0,ammo=30,maxAmmo=30,air=0,turn=0,lift=0}={}){
    if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
    walk+=dt*(8+run*4)*move;
    const narrow=min(1,aspect/1.26),step=sin(walk)*move,bob=sin(walk*2)*move;
    const switchY=sin(swap*PI),charge=sin(reload*PI),breath=sin(time*2.04)*.003;
    root.position.set((.301-.14*aim+.013*step-.027*turn-.015*side+.032*charge-.103*(1-narrow))*narrow,
      -.241-.022*aim-.032*mode-.05*charge-.075*(1-narrow)+.008*bob+breath-.035*run-.047*dash-.19*switchY-.012*air-.01*lift,
      -.922+.049*kick-.307*(1-narrow)-.037*run+.029*aim);
    root.rotation.set(.065-.022*mode+kick*.038-.09*run-.13*dash+.039*charge-.41*switchY,
      (.208-.089*aim)*narrow+.029*turn+.125*charge-.054*run,
      -.052+.021*step-.074*side+.048*turn+.37*charge+.16*dash);
    hand.position.set(-.031*charge,-.077*charge,.108*charge);
    hand.rotation.z=-.11*charge;
    unit.position.z=.007*kick;
    ends[0].visible=!mode;ends[1].visible=!!mode;
    const color=mode?hot:light;lite.uniforms.flash.value=kick;lite.uniforms.tint.value=color;
    neon.color.copy(color).multiplyScalar(.92+kick);
    bounce.color.copy(color);bounce.intensity=.014+kick*.021;
    fluxTint.value=color;fluxTime.value=time;fluxPower.value=(.96+.044*sin(time*9)+kick*.92)*(1-.74*charge);
    tube.rotation.y=time*.26+reload*tau;
    indicator.rotation.z=tau*reload+.015*sin(time*2);
    indicator.geometry.setDrawRange(0,30*max(0,Math.round(26*(reload>0?reload:ammo/max(1,maxAmmo)))));
    shine.material.color.copy(color);glint.material.color.copy(color);
    shine.material.opacity=.53*fluxPower.value;
    pulse.visible=kick>.22;
    if(pulse.visible){
      pulse.scale.setScalar((kick-.22)*(mode?2.32:1.58));spark.rotation.z=time*37;
      flash.material.color.copy(color);rays.material.color.copy(color)
    }
    lcd(ammo,maxAmmo,mode,reload>0&&reload<1)
  }
  update();return {scene,camera,update,setLite}
};
})();
