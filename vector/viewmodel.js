// First-person weapons. All dimensions are local to the first-person camera.
(() => {
window.createRig = function createRig(){
  const T=THREE, {sin,cos,PI,min,max,abs,pow}=Math, tau=PI*2;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,16/9,.145,6);
  // Remember which new nodes used the art stream at construction.
  // Object3D.clone also allocates UUIDs, even for shared geometry.
  const visualNodes=new WeakSet();
  function remember(o){
    if(rendererMath.random!==Math.random)visualNodes.add(o);
    return o
  }
  function copyPart(src){
    const copy=visualNodes.has(src)?sceneryObjects(()=>src.clone(false)):src.clone(false);
    for(const child of src.children)copy.add(copyPart(child));
    return copy
  }
  function group(parent,x=0,y=0,z=0){
    const g=remember(new T.Group());parent.add(g);g.position.set(x,y,z);return g
  }
  const carrier=group(scene),root=group(carrier),unit=group(root),hand=group(root);
  const light=new T.Color(0x22deff),hot=new T.Color(0xff6a1a);
  const hemi=new T.HemisphereLight(0xc1dcff,0xffc899,1.14);
  const sun=new T.DirectionalLight(0xffdfad,3.85);sun.position.set(-.58,.44,-.81);
  const rim=new T.DirectionalLight(0x98c7ff,.72);rim.position.set(-.6,.87,.55);
  const bounce=new T.PointLight(0x20dfff,.012,.32,1.8);
  scene.add(hemi,sun,rim);bounce.position.set(0,.172,-.025);unit.add(bounce);
  function mesh(parent,geo,material,x=0,y=0,z=0){
    const obj=remember(new T.Mesh(geo,material));obj.position.set(x,y,z);parent.add(obj);return obj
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
  const timber=`
    float laminate(vec3 p){
      float u=p.z*15.,v=p.y*427.+p.x*158.;
      float ring=v+4.1*sin(u*.6+p.x*13.)+2.3*sin(v*.12+u*.42);
      return .95+.085*sin(ring)+.054*sin(ring*2.31)+.079*sin(ring*.24+u*.31);
    }
  `;
  // Per-vertex material properties keep steel, paint, rubber and fabric in the same draw.
  metal.onBeforeCompile=s=>{
    s.uniforms.helixFinish={value:finishMap};
    s.vertexShader='attribute vec4 finish; varying vec4 vFinish; varying vec3 vLocal;\n'+
      s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFinish=finish; vLocal=position;');
    s.fragmentShader=timber+'uniform sampler2D helixFinish; varying vec4 vFinish; varying vec3 vLocal;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 st=vec2(vLocal.z+vLocal.x*.71,vLocal.y-vLocal.x*.81)*2.88;
        vec3 grain=texture2D(helixFinish,st).rgb;
        vec3 dust=texture2D(helixFinish,st*.212+vec2(.12,.71)).rgb;
        float fleck=grain.r-.5, stain=dust.r-.5;
        float weave=vFinish.z<0.&&vFinish.z> -1.5?1.:0.;
        if(vFinish.z< -1.5)diffuseColor.rgb*=laminate(vLocal);
        float scratch=(grain.g*.64+dust.g*.18)*(1.-weave);
        float chip=clamp((vFinish.z*.84+grain.g*.76+fleck*.93+stain*.65-.67)*2.,0.,.87);
        float wear=clamp(chip*.69+scratch*.42,0.,1.);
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
        outgoingLight+=vec3(.62,.78,1.)*(.028+.22*skyBand)*metalnessFactor*(1.-roughnessFactor);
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
        finish.push(coat[1],coat[2],coat[3]<0?coat[3]:coat[3]*(wear?wear.getX(i):.63),1);
      }
      if(geo.index)for(let i=0;i<geo.index.count;i++)idx.push(start+geo.index.getX(i));
      else for(let i=0;i<p.count;i++)idx.push(start+i);
    }
    add.count=()=>batches.get(metal)?.pos.length/3||0;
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
      const n=b<.004||min(w,h,l)<.018?1:2;
      for(const side of [-1,1]){
        for(let i=0;i<=n;i++){
          const a=(side<0?i/n-1:i/n)*PI/2;
          section(side*(l*.5-b)+sin(a)*b,b*(1-cos(a)),a)
        }
        if(side<0&&l>.181&&min(w,h)>.018)for(let i=1;i<4;i++)section((i/4-.5)*(l-2*b),0,0)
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
      if(r<.04)n=min(n,r<.017?10:16);
      const profile=h<.025||r<.03?[[inner,-a],[r-b,-a],[r,-a+b],[r,a-b],[r-b,a],[inner,a]]:[[inner,-a],[r-b,-a],[r-b*.25,-a+b*.25],[r,-a+b],[r,a-b],[r-b*.25,a-b*.25],[r-b,a],[inner,a]];
      if(inner)profile.push([inner,-a]);
      const g=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),n);
      add(g,x,y,z,c,rot)
    };
    const band=(x,y,z,r,t,c,rot,n=28)=>add(new T.TorusGeometry(r,t,t<.004?4:5,r<.05?min(n,16):n),x,y,z,c,rot);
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
    const box=new T.Box3().setFromArray(p),s=80;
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
  const walnut=[0x954928,.09,.39,-2],sand=[0x967853,.37,.47,.52],olive=[0x565936,.1,.73,.21];
  const arms=[],panels=[];
  const tools={T,kit,mesh,group,canvas,label,unit,steel,titan,smoke,ink,dark,silver,shell,ceramic,orange,brass,black,cloth,fiber,leather,seam,walnut,sand,olive};
  const handling=weaponHandling(tools);
  let simple=false;
  function weapon(id){
    if(arms[id])return arms[id];
    const factory=id===14?kestrel:[0,7,8].includes(id)?compactModel:guns[id].scope?precisionModel:guns[id].heavy?beltModel:assaultModel;
    const arm=factory(id,tools);
    sceneryObjects(()=>handling.build(id,arm));
    arm.body=arm.g.children.filter(n=>n.isMesh);
    arm.factorySight=group(arm.g);arm.fittings=new Map();
    if(id!==14)attachOptic(id,{g:arm.factorySight,sy:arm.sy},tools);
    arm.g.visible=false;
    arm.g.traverse(node=>{
      if(node.material!==metal)return;
      panels.push(node);if(simple)node.material=lite
    });
    return arms[id]=arm
  }
  function customize(id,cfg){
    const arm=weapon(id);
    const key=JSON.stringify(cfg),skin=career.finish(id,cfg),plate=career.plate(id);
    if(arm.key===key&&arm.skin===skin&&arm.plate===plate)return arm;
    arm.plate=plate;
    if(arm.badges)for(const m of arm.badges.values())m.visible=false;
    if(plate){
      arm.badges||=new Map();
      if(!arm.badges.has(plate)){
        const {ctx,map}=canvas(384,72),mount=group(arm.g);
        ctx.fillStyle='#d7a755';ctx.fillRect(0,0,384,72);
        ctx.fillStyle='#112735';ctx.fillRect(4,4,376,64);
        ctx.fillStyle='#ffcb77';ctx.font='bold 47px sans-serif';ctx.textAlign='center';
        ctx.fillText(plate.trim()+'  /  '+guns[id].name,192,54,345);
        // Receiver widths in model units at z=-.085, sampled on both
        // sides. Leave the charging handle, magazine and ejection port clear.
        const [width,height]=[[84,-60],[101,-60],[65,55],[92,55],[97,-60],[87,-60],[79,55],
          [105,55],[91,55],[101,55],[67,-18],[97,-60],[97,-60],[97,-60]][id];
        for(const side of [-1,1])label(mount,side*(width+2)*.001,height*.001,-.085,.177,.033,[0,side*PI/2,0],map);
        arm.badges.set(plate,mount)
      }
      arm.badges.get(plate).visible=true
    }
    arm.key=key;arm.factorySight.visible=!cfg.sight;
    for(const o of arm.fittings.values())o.visible=false;
    for(const name of Object.values(cfg)){
      if(parts[name].slot==='skin')continue;
      if(!arm.fittings.has(name)){
        const obj=buildFitting(id,arm,name,tools);
        obj.traverse(n=>{if(n.material===metal){panels.push(n);if(simple)n.material=lite}});
        arm.fittings.set(name,obj)
      }
      arm.fittings.get(name).visible=true
    }
    const ext=parts[cfg.magazine]?.cap;
    arm.mag.scale.set(id===7&&ext?1.12:1,ext&&id!==0?1.17:1,id===0&&ext?1.12:1);
    finishBody(arm,skin);
    arm.eyeY=!cfg.sight||cfg.sight==='iron'?arm.sy:id===14?.152:[2,8,12,13].includes(id)?.247:arm.sy;
    handling.fit(arm,cfg);
    return arm
  }
  const bloom=canvas(128,128);
  const fade=bloom.ctx.createRadialGradient(64,64,0,64,64,64);
  ['#ffffffff','#ffffff83','#ffffff23','#ffffff07','#ffffff00'].forEach((c,i)=>fade.addColorStop(i/4,c));
  bloom.ctx.fillStyle=fade;bloom.ctx.fillRect(0,0,128,128);
  function halo(parent,w,h,color,alpha,x=0,y=0,z=0){
    const m=new T.SpriteMaterial({map:bloom.map,blending:T.AdditiveBlending,depthWrite:false,color,opacity:alpha});
    const s=new T.Sprite(m);s.scale.set(w,h,1);s.position.set(x,y,z);parent.add(s);return s
  }
  const pulse=group(unit,0,.018,-.832);
  const spark=mesh(pulse,new T.SphereGeometry(.064,14,10),snow);
  const flash=halo(pulse,.48,.48,light,1);
  const rays=halo(pulse,.66,.05,light,1);
  // One shared mask per effect. Offset the billows from the moving gun so
  // a hot muzzle leaves a little smoke behind when the weapon kicks back.
  const smokeMap=canvas(128,128);
  for(let i=0;i<170;i++){
    const a=rnd()*tau,r=rnd()*49,x=64+r*cos(a),y=64+r*sin(a);
    const f=smokeMap.ctx.createRadialGradient(x,y,0,x,y,12+16*rnd());
    f.addColorStop(0,'rgba(245,250,255,'+(.33*(1-r/50))+')');f.addColorStop(1,'rgba(200,199,183,0)');
    smokeMap.ctx.fillStyle=f;smokeMap.ctx.fillRect(0,0,128,128)
  }
  const puffPool=Array.from({length:9},()=>{
    const mat=new T.SpriteMaterial({map:smokeMap.map,color:0xd4c9b4,transparent:true,depthWrite:false});
    const obj=new T.Sprite(mat);scene.add(obj);obj.visible=false;
    return {obj,age:1,velocity:V()}
  });
  const plume=canvas(192,192);
  {
    const a=plume.ctx;
    a.translate(96,96);a.globalCompositeOperation='lighter';
    for(let j=0;j<7;j++){
      a.rotate(tau/7);
      const l=40+50*rnd(),w=5+9*rnd(),c=a.createLinearGradient(0,0,l,0);
      c.addColorStop(0,'#fff9dfff');c.addColorStop(.32,'#ffb227cd');c.addColorStop(1,'#ff390100');
      a.fillStyle=c;a.beginPath();a.moveTo(-.18*l,-w);
      for(let i=0;i<10;i++)a.lineTo(i*l/9,(rnd()-.95)*w*(1-i*.095));
      for(let i=9;i>=0;i--)a.lineTo(i*l/9,rnd()*w*(1-i*.095));
      a.closePath();a.fill()
    }
  }
  const flame=new T.Sprite(new T.SpriteMaterial({map:plume.map,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  flame.scale.setScalar(.45);pulse.add(flame);
  const joints=[],worldElbow=V(),wristInverse=new T.Quaternion();
  // Smooth swept gloves. Vary radius along each tendon and gather cloth around the wrist.
  const digits=sceneryObjects(()=>group(hand));
  unit.add(hand);
  function gloves(parent,left){
    let add,pipe,finish,palm;
    const ball=new T.SphereGeometry(1,10,7);
    const pad=(p,r,c,rot)=>add(ball,...p,c,rot,r);
    function sweep(points,radii,c,n=18,k=12,wrinkle=0){
      if(k>=18){k=Math.ceil(k*.83);n=Math.ceil(n*.87)}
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
    const wrist=V(left?-.138:.138,-.028,.126);
    const joint=group(parent,...wrist.toArray());
    joints.push({direction:elbow.clone().sub(wrist).normalize(),left,joint});
    ({add,pipe,finish}=kit(group(joint,-wrist.x,-wrist.y,-wrist.z)));
    const forearm=t=>elbow.clone().lerp(wrist,t).toArray();
    function sleeve(t,u,r,c,n,k,w=0){
      sweep([forearm(t),forearm(u)],r,c,n,k,w)
    }
    if(left){
      sleeve(-1.07,.776,[.119,.122,.11,.105,.107,.106,.101,.093,.087],cloth,52,28,.103);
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
      sleeve(-2.65,1.04,[.139,.129,.121,.115,.114,.112,.106,.094,.076],black,19,14,.05);
      sleeve(.67,.84,[.098,.103,.101,.09],leather,4,16,.03);
      sleeve(.81,.82,[.096,.098,.095],orange,2,16)
    }
    finish();
    ({add,pipe,finish}=palm=kit(parent));
    // The glove is built about a vertical grasp, +Y up, -Z forward.
    // One continuous tapered shell runs from heel to metacarpals. Its
    // flattened inner face is a contact surface, not a stack of spheres.
    const suede=[0x74654e,.01,.83,-1],canvas=[0x675b46,.015,.89,-1],
      hide=[0x413a30,.01,.77,-1],rubber=[0x232524,.015,.73,-1],
      ridge=[0x3c413d,.03,.62,-1],thread=[0xad956e,.015,.91,-1];
    const relief=fn=>sceneryObjects(fn);
    function shell(){
      const cross=[
        [.161,-.134,-.023,.010,.014],[.136,-.131,-.025,.054,.063],
        [.104,-.126,-.022,.063,.078],[.071,-.115,-.014,.058,.089],
        [.038,-.109,-.008,.049,.096],[.004,-.108,-.006,.044,.096],
        [-.034,-.102,-.004,.041,.092],[-.059,-.099,-.004,.037,.087],
        [-.079,-.091,-.002,.028,.081],[-.084,-.09,-.002,.004,.069]
      ];
      const pos=[],idx=[],g=new T.BufferGeometry(),N=20;
      const flat=t=>Math.sign(t)*pow(abs(t),.74);
      for(let i=0;i<cross.length;i++){
        const [z,x,y,w,h]=cross[i];
        for(let j=0;j<N;j++){
          const t=j*tau/N,u=flat(sin(t));
          pos.push(x+w*flat(cos(t))+.009*u*u,y+h*u,z-.011*u+.011*u*u);
          if(!i)continue;
          const a=i*N+j,b=i*N+(j+1)%N;
          idx.push(a,b,b-N,a,b-N,a-N)
        }
      }
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      g.setIndex(idx);g.computeVertexNormals();add(g,0,0,0,canvas)
    }
    if(left)shell();else relief(shell);
    relief(()=>{
      // Raised leather yoke, inset textile panel and stitched outside edge.
      const b=palm;
      b.box(-.153,-.012,.051,.026,.122,.101,hide,.012,[.09,-.146,-.034]);
      b.box(-.167,-.011,.056,.008,.099,.073,rubber,.003,[.09,-.146,-.034]);
      for(const k of [-1,1]){
        pipe([[-.144,.062*k-.008,.123],[-.151,.064*k-.008,.058],[-.144,.071*k-.006,-.003],[-.136,.073*k,-.043]],.002,hide,12,5);
        for(let j=0;j<7;j++)b.box(-.152+.001*j,.064*k-.009,.084-.013*j,.0024,.0024,.0078,thread,0,[.09,-.13,.11])
      }
      for(let j=0;j<3;j++)b.box(-.173,-.034+j*.017,.061,.005,.009,.041,j===0?orange:suede,.002,[.35,-.12,0]);
    });
    // Four protected knuckles, with separate saddles and unequal lengths.
    const ys=[.061,.017,-.027,-.067];
    for(let i=0;i<4;i++){
      const y=ys[i],z=[-.037,-.045,-.039,-.021][i];
      pad([-.133,y,z],[.021,.025,.041],hide,[.03,-.22,.02]);
      relief(()=>{
        const q=palm;
        q.box(-.148,y,z,.024,.039,.054,rubber,.009,[-.05,-.24,0]);
        q.box(-.161,y+.001,z,.009,.029,.037,ridge,.004,[-.05,-.24,0]);
        for(const k of [-1,1])q.box(-.165,y,z+.009*k,.005,.024,.003,black,.001,[0,-.21,0]);
      })
    }
    // All small reinforcements share one static draw.
    if(left)relief(finish);
    if(left)({add,pipe,finish}=kit(digits));
    // Capture ranges in a single indexed draw. The pad, seam and fingertip
    // move as one phalanx. No GPU buffer allocation during animation.
    const ranges=[],count=()=>add.count();
    for(let i=0;i<4;i++){
      const y=ys[i],tip=[.079,.082,.079,.071][i],k=i===3?.88:1;
      const f=left?0:i===0?.031:0,base=count();
      const z=-.126-f+(i===3?.008:0);
      const line=[[-.117,y,-.018],[-.104,y,-.063],[-.085,y,z+.026],
        [-.050,y-.001,z+.002],[-.008,y-.003,z],[tip-.024,y-.009,z+.003],
        [tip,y-.012,z+.017],[tip+.011,y-.012,z+.041],[tip+.01,y-.012,z+.058]];
      sweep(line,[.028,.025,.023,.021,.022,.021,.02,.0188,.019,.017,.016,.011,.002].map(v=>v*k),hide,24,12,.009);
      pad([-.077,y,z+.013],[.026,.021*k,.026],rubber,[0,.65,0]);
      pad([-.034,y-.003,z-.013],[.029,.017*k,.011],suede,[0,-.094,0]);
      pad([tip-.014,y-.009,z-.008],[.024,.016*k,.011],rubber,[0,-.29,0]);
      pipe([[-.011,y-.016*k,z-.012],[-.012,y-.004,z-.019],[-.011,y+.009*k,z-.012]],.0017,black,5,5);
      ranges.push([base,count()])
    }
    if(left)relief(finish);
    if(left)({add,pipe,finish}=palm=kit(parent));
    // The thumb passes behind the grip and opposes the index finger.
    // Keep the web broad and the IP joint low, with a blunt nail pad.
    const thumbStart=count();
    sweep([[-.136,.004,.087],[-.108,.032,.103],[-.068,.039,.119],[-.028,.039,.127],
      [.019,.041,.128],[.052,.044,.122],[.074,.049,.108],[.083,.051,.094],[.085,.05,.079]],
      [.045,.047,.045,.041,.038,.035,.033,.032,.031,.028,.024,.016,.002],suede,25,14,.018);
    pad([-.074,.046,.118],[.042,.039,.033],hide,[-.3,-.21,.14]);
    pad([.028,.059,.134],[.037,.018,.024],rubber,[.28,.14,.024]);
    pad([.082,.055,.101],[.023,.025,.024],hide,[.24,-.11,.05]);
    const seams=()=>{
      for(const k of [-1,1])pipe([[-.157,.031,.107],[-.115,.065,.102+k*.015],[-.061,.073,.119+k*.019],[-.02,.07,.129+k*.015]],.0019,k<0?thread:hide,14,5);
      for(let i=0;i<3;i++)pipe([[.012+i*.014,.072,.121],[.014+i*.014,.077,.134],[.014+i*.014,.072,.149]],.0026,ridge,5,5)
    };
    if(left)seams();else relief(seams);
    finish();
    const fingers=(left?digits:parent).children.at(-1),geo=fingers.geometry;
    if(!left)for(const part of parent.children)if(part.isMesh)part.scale.x=-1;
    const pos=geo.attributes.position,normal=geo.attributes.normal,ref=pos.array.slice(),ns=normal.array.slice();
    pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
    fingers.frustumCulled=false;
    const thumb=parent.children.at(-1).geometry.attributes;
    const tk=thumb.position.setUsage(T.DynamicDrawUsage),tn=thumb.normal.setUsage(T.DynamicDrawUsage);
    const home=tk.array.slice(),rest=tn.array.slice();
    let lastOpen=-1,lastPoint=-1,lastReach,lastDepth,lastWidth;
    parent.name=left?'Support glove':'Trigger glove';
    parent.userData.flex=(open,point=0,depth=0,reach=0,width=0)=>{
      if(open===lastOpen&&point===lastPoint&&depth===lastDepth&&reach===lastReach&&width===lastWidth)return;
      lastReach=reach;lastDepth=depth;lastWidth=width;
      // Abduct the thumb at its base before reaching across the magazine.
      // The wrist stays in the same socket, including on a wide box.
      const uT=cos(reach*1.08),vT=sin(reach*1.08);
      for(let j=thumbStart*3;j<home.length;j+=3){
        const dx=home[j]+.09,dz=home[j+2]-.105,w=min(1,max(0,(dx+.042)*11));
        tk.array[j]=home[j]+w*(dx*(uT-1)-dz*vT+width*min(1,max(0,dx*10)));
        tk.array[j+2]=home[j+2]+w*(dz*(uT-1)+dx*vT+depth);
        tn.array[j]=rest[j]+w*(rest[j]*(uT-1)-rest[j+2]*vT);
        tn.array[j+2]=rest[j+2]+w*(rest[j+2]*(uT-1)+rest[j]*vT)
      }
      tk.needsUpdate=tn.needsUpdate=true;
      lastOpen=open;lastPoint=point;
      for(let i=0;i<4;i++){
        const [first,end]=ranges[i],pitch=open*(.48+i*.092)+(i===0?point*.61:0);
        const u=cos(pitch),v=sin(pitch);
        for(let j=first*3;j<end*3;j+=3){
          const dx=ref[j]+.101,dz=ref[j+2]+.055;
          const w=max(0,min(1,(-dz+.024)*21+max(0,dx)*8));
          pos.array[j]=ref[j]+w*(dx*(u-1)+v*dz+width*min(1,max(0,(dx-.021)*11)));
          pos.array[j+1]=ref[j+1]+w*open*(1.5-i)*.006;
          pos.array[j+2]=ref[j+2]+w*(dz*(u-1)-v*dx-depth);
          normal.array[j]=ns[j]+w*(ns[j]*(u-1)+v*ns[j+2]);
          normal.array[j+2]=ns[j+2]+w*(ns[j+2]*(u-1)-v*ns[j])
        }
      }
      pos.needsUpdate=normal.needsUpdate=true
    }
  }
  const grip=group(unit);
  gloves(hand,true);gloves(grip,false);
  let walk=0;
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
        highlight=vec3(.59,.74,.95)*(.09+.36*horizon)*metal*satin;
        highlight+=day*(.28*pow(peak,9.)+.94*pow(peak,48.))*satin;
        highlight+=vec3(.17,.21,.23)*edge*(.28+satin);
        local=position;coat=finish;
        gl_Position=projectionMatrix*positionVS;
      }`,
    fragmentShader:timber+`uniform sampler2D surface;
      uniform float flash;uniform vec3 tint;
      varying vec4 coat;
      varying vec3 local,shade,highlight;
      void main(){
        vec2 uv=vec2(local.z+local.x*.71,local.y-local.x*.81)*2.88;
        vec3 a=texture2D(surface,uv).rgb;
        vec3 b=texture2D(surface,uv*.212+vec2(.12,.71)).rgb;
        float chip=clamp((coat.z*.84+a.g*.76+a.r*.93+b.r*.65-1.46)*2.,0.,.87);
        vec3 rgb=shade*(.8+.23*a.r+.17*b.r+(coat.z<0.&&coat.z> -1.5?(a.b-.5)*.6:0.));
        if(coat.z< -1.5)rgb*=laminate(local);
        rgb=mix(rgb,vec3(.64,.61,.55),chip*.68);
        rgb+=highlight*(.77+.45*a.r);
        rgb+=tint*flash*.14;
        gl_FragColor=vec4(rgb*sqrt(coat.w),1.);
      }`
  });
  const shells=[];
  for(let j=0;j<7;j++){
    const obj=group(scene),b=kit(obj);
    b.ring(0,0,0,.009,.046,brass,undefined,10,.0075);
    b.ring(0,0,.021,.01,.004,brass,undefined,10);
    b.ring(0,0,.024,.004,.001,titan,undefined,8);
    b.finish();obj.visible=false;shells.push({obj,age:1})
  }
  scene.traverse(m=>{if(m.material===metal)panels.push(m)});
  function setLite(active){
    simple=active;
    for(let part of panels)part.material=active?lite:metal;
    finishMap.anisotropy=active?1:4
  }
  const clamp=x=>max(0,min(1,x));
  const ease=t=>{const x=clamp(t);return x*x*(3-2*x)};
  const ramp=(x,a,b)=>ease((x-a)/(b-a));
  const envelope=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d));
  const mix=(a,b,t)=>a+(b-a)*t;
  const approach=(from,to,speed,dt)=>mix(from,to,1-Math.exp(-speed*dt));
  const scratch=V(),neutral=new T.Quaternion();
  let lastMode=-1,lastAmmo=0,previousShots=0,lastTime=-1,wasLeft=false;
  let recoil=0,velocity=0,bias=0,flareAge=1,crouched=0,prone=0;
  const boltPose={stroke:0,touch:0,lift:0};
  let pendingCase=false,openLast=false;
  let run=0,offset=0,impact=0,slip=0,show=0,bash=0;
  // Opposing impulses form a damped spring with an analytic solution.
  // Variable step length (including low-FPS touch devices) is intentional.
  function spring(dt,weight,fire,strength){
    const w=39/weight,loss=w*.73,k=Math.exp(-loss*dt);
    const c=cos(w*dt),s=sin(w*dt),b=(velocity+loss*recoil)/w;
    const y=k*(c*recoil+s*b);
    velocity=k*w*(c*b-s*recoil)-loss*y;recoil=y;
    if(fire){
      velocity+=w*.94*strength;
      recoil+=strength*.58;
      bias=(rnd()-.5)*strength
    }
  }
  function update({dt=1/60,time=0,aspect=16/9,move=0,side=0,kick=0,reload=0,aim=0,dash=0,swap=0,mode=0,ammo=30,air=0,turn=0,lift=0,cycle=1,
    sprint=0,stance='stand',slide=0,vault=0,vaultMax=.49,lean=0,land=0,inspect=0,melee=0,wall=0,empty=false,breath=0,shoulder=1,heat=0,shotCount,bolt=false}={}){
    if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
    const gun=wield(),{g,len,eyeY:sy}=customize(mode,gun.cfg);
    const reset=time<lastTime||lastTime<0;
    const changed=mode!==lastMode;
    if(changed||reset){
      if(arms[lastMode])arms[lastMode].g.visible=false;
      lastMode=mode;lastAmmo=ammo;g.visible=true;
      recoil=velocity=bias=0;flareAge=1;pendingCase=openLast=false;
      if(reset){
        walk=run=offset=crouched=prone=slip=impact=show=bash=0;
        for(const q of [...puffPool,...shells]){q.age=1;q.obj.visible=false}
      }
    }
    dt=max(0,min(dt,.15));
    const fired=!swap&&!changed&&!reset&&(shotCount===undefined?ammo<lastAmmo&&!reload:shotCount>previousShots);
    previousShots=shotCount??0;lastAmmo=ammo;lastTime=time;
    const pistol=mode===14,top=mode===0,heavy=gun.heavy,manual=mode===10,scope=gun.scope;
    const narrow=min(1,aspect/1.26),mass=gun.weight;
    const holster=sin(swap*PI);
    // Hide the mirrored shoulder transition below the sight line.
    const left=shoulder<0;
    if(left!==wasLeft){wasLeft=left;offset=reset?0:1}
    else offset=max(0,offset-dt*4.8);
    const mirror=left?-1:1;
    carrier.scale.x=mirror;
    const inspectPose=envelope(inspect,0,.21,.8,1);
    const swipe=envelope(melee,0,.14,.68,1);
    show=inspectPose?inspectPose:approach(show,0,32,dt);
    bash=swipe?swipe:approach(bash,0,32,dt);
    const review=show*(1-aim);
    const rollView=review*ramp(inspect,.31,.63);
    const knock=bash*envelope(melee,.14,.355,.39,.74);
    const windup=bash*(1-ramp(melee,.18,.36));
    const leap=vault?sin(PI*clamp(vault/(vaultMax||.49))):0;
    crouched=approach(crouched,stance==='crouch'?1:0,15,dt);
    prone=approach(prone,stance==='prone'?1:0,10,dt);
    run=approach(run,sprint,16/mass,dt);
    slip=approach(slip,slide?1:0,22,dt);
    impact=max(land,impact*Math.exp(-dt*15));
    const mobility=1-.25*crouched-.44*prone;
    // On resume a zero-length step can have an undefined travel speed.
    // Never let one bad sample poison the accumulated walk phase.
    if(!Number.isFinite(move))move=0;
    walk+=dt*(7.3+4.6*run)*move*mobility;
    const sway=move*mobility*(1-.73*slip),step=sin(walk)*sway;
    const bob=(sin(walk*2)-.28*cos(walk*4))*sway;
    const inhale=sin(time*2.04)*(.003+heat*.001)*(1-breath);
    // The empty reload withdraws the old magazine quickly, seats a fresh
    // one at 62% and sends the support hand forward for the final cycle.
    const dry=empty||bolt;
    const charge=envelope(reload,0,.19,dry?.8:.65,1);
    const seat=envelope(reload,.58,.62,.63,.69);
    const rackHand=dry?envelope(reload,.65,.753,.88,1):0;
    const pull=rackHand*envelope(reload,.757,.829,.843,.882);
    const latch=(dry?envelope(reload,.849,.87,.875,.947):0)+.56*seat;
    if(manual&&fired){
      pendingCase=true;openLast=!ammo;
    }
    if(!manual||swap||!reload&&ammo&&cycle>=1)openLast=false;
    // Empty bolt actions stay open until seating. A resumed chamber
    // continues the existing closure stroke without replaying a shot.
    const last=openLast&&!ammo;
    const stroke=reload?dry?(openLast?1:ramp(reload,.743,.802))*(1-ramp(reload,.822,.872)):0:
      ramp(cycle,.219,.354)*(last?1:1-ramp(cycle,.457,.577));
    const liftHandle=reload?dry?(openLast?1:ramp(reload,.702,.758))*(1-ramp(reload,.872,.933)):0:
      ramp(cycle,.118,.209)*(last?1:1-ramp(cycle,.574,.665));
    const reachBolt=reload?dry?envelope(reload,.63,.718,.936,1):0:envelope(cycle,.028,.117,.668,.827);
    const cycleBolt=boltPose.stroke=manual&&!swap?stroke:0;
    boltPose.lift=manual&&!swap?liftHandle:0;
    boltPose.touch=manual&&!swap?reachBolt:0;
    const fireScale=(.59+min(.98,gun.kick*31))*(1+heat*.13);
    spring(dt,mass,fired,fireScale);
    const jump=clamp(kick)*fireScale*.27+recoil;
    const hip=1-aim;
    const hustle=run*(1-charge)*(1-review)*(1-bash)*(1-slip)*(1-leap);
    const close=wall*(1-charge)*(1-bash)*(1-leap)*(1-review);
    const angle=pistol?.147:scope?.19:top?.293:heavy?.23:.252;
    const carry=side*mirror;
    const crouchShift=-.016*crouched+.028*prone;
    const sizeAdjustment=clamp((len-.73)/1.22);
    const x=((pistol?.225:.305)+(.012+.035*hustle)*step-.024*turn*mirror-.016*carry
      +(top?.038:.068)*charge-.08*(1-narrow)-.116*hustle-.067*slip+.041*leap
      +.07*lean*mirror+.129*close-.081*review+.123*windup-.35*knock);
    const y=-.282-(sy-.18)*.64-.075*(1-narrow)+(.007+.015*hustle)*bob+inhale-.056*dash
      -.27*holster-.39*offset-.035*air-.01*lift+(top?.007:.15)*charge-.025*pull+.012*latch
      +crouchShift-.076*hustle-.111*leap-.048*slip-.058*impact-.033*close
      +.201*review+.022*sin(inspect*tau)*review-.085*windup+.211*knock;
    const z=-1.021-.36*(1-narrow)+.042*aim-.122*charge+.02*latch-.06*hustle+.04*air+.042*impact
      -.084*close-.072*leap-(.172+.317*sizeAdjustment)*review+.087*windup-.34*knock;
    root.position.set(x*narrow*hip,y*hip-sy*aim,z+.066*jump);
    if(top){
      root.position.x-=.52*charge;
      root.position.z-=.80*charge;
      root.position.y+=.229*charge
    }
    if(manual){
      root.position.x-=.299*boltPose.touch*hip;
      root.position.z-=.183*boltPose.touch*hip
    }
    if(heavy){
      root.position.z-=.328*charge;
      root.position.x-=.093*charge;
      root.position.y+=.055*charge
    }
    if([1,2,3,5,6,7,8,9,14].includes(mode)){
      root.position.z-=(mode===1?.439:mode===7||mode===8?.321:.166)*charge;
      root.position.x-=(mode===1?.158:mode===7?.086:0)*charge
    }
    const pitch=.067-.13*dash+.122*charge-.46*holster-.41*offset-.07*cycleBolt
      -.092*impact+.032*air-.046*slip-.11*leap+.02*bob*hustle-.072*hustle
      +(.73-.21*sizeAdjustment)*close-.048*review+.06*rollView+.241*windup-.064*knock;
    const yaw=angle*narrow+.03*turn*mirror+(top?.62:.36)*charge+.52*hustle+.041*hustle*step
      +.12*slip-.47*leap-.204*close+(1.02-.23*sizeAdjustment)*review-.225*rollView
      -.26*windup+.58*knock;
    const roll=-.075+.016*step-.071*carry+.041*turn*mirror+(top?.7:-1.04)*charge
      +.143*dash-.09*cycleBolt-.144*lean*mirror-.32*hustle+.31*slip+.38*leap
      -.29*close-.07*pull-.05*seat-.326*review+1.13*rollView-.32*windup-.55*knock;
    root.rotation.set(pitch*hip+jump*(.048-.033*aim),yaw*hip+.026*bias*jump,(roll*hip)+.021*jump*bias);
    if(manual){
      root.rotation.y-=(.54+.36*charge)*boltPose.touch*hip;
      root.rotation.z+=(.28+.83*charge)*boltPose.touch*hip
    }
    unit.position.z=.012*jump;
    pulse.position.z=-len-.055-(parts[gun.cfg.muzzle]?.length||0);
    handling.pose(arms[mode],reload,dry,cycle,ammo,kick,hand,grip,boltPose);
    root.visible=!gun.lens||aim<.79;
    const localSmoke=top?.41:heavy?.94:.72;
    if(fired){
      flareAge=0;flame.material.rotation=rnd()*tau;rays.material.rotation=(rnd()-.5)*.55;
      const q=puffPool.find(x=>x.age>.72);
      if(q&&root.visible){
        q.age=0;
        pulse.getWorldPosition(q.obj.position);
        q.obj.position.z-=.041;
        q.velocity.set((rnd()-.39)*.38,.19+rnd()*.31,-.36-rnd()*.42);
        q.obj.material.rotation=rnd()*tau;q.size=localSmoke;q.strength=heat
      }
    }else flareAge+=dt;
    const glow=gun.flash*Math.exp(-flareAge*39);
    lite.uniforms.flash.value=glow;lite.uniforms.tint.value=hot;
    bounce.color.copy(hot);bounce.intensity=glow*.14;
    pulse.visible=flareAge<.056;
    if(pulse.visible){
      pulse.scale.setScalar((.43+.57*glow)*(scope||mode===7?1.52:top?.86:1.16));
      spark.scale.set(.37*glow,.37*glow,1.2*glow);
      flash.material.color.set(0xff8a28);rays.material.color.set(0xffe0a0);
      flash.material.opacity=glow;rays.material.opacity=glow*.66;flame.material.opacity=glow
    }
    for(const q of puffPool){
      q.obj.visible=q.age<.72&&root.visible;
      if(!q.obj.visible){q.age=1;continue}
      const f=q.age/.72;
      q.obj.position.addScaledVector(q.velocity,dt);
      q.obj.position.x-=turn*dt*.99;
      q.obj.position.y-=lift*dt*.81;
      q.obj.scale.setScalar(q.size*(.14+.7*Math.sqrt(f)));
      q.obj.material.opacity=(.18+.19*q.strength)*(1-f)*(1-f)*(.7+.3*sin(f*PI));
      q.obj.material.rotation+=dt*.88;q.age+=dt
    }
    // The bolt-action case comes out with the manual stroke, rather than at the flash.
    const boltOpen=cycleBolt>.56;
    const eject=manual?pendingCase&&(boltOpen||cycle>.36&&!reload):fired;
    if(eject||swap)pendingCase=false;
    if(eject&&!swap&&root.visible){
      const q=shells.find(s=>s.age>.36);
      if(q){
        q.age=0;q.seed=rnd();
        scratch.set(top?0:.085,top?-.184:.036,top?.186:.073);
        unit.localToWorld(scratch);q.obj.position.copy(scratch);
        q.vx=(top?.15:1.87+.76*q.seed)*mirror;
        q.vy=top?-1.58:1.12+.79*q.seed;
        q.obj.scale.setScalar(mode===7?1.68:heavy||scope?1.24:.91)
      }
    }
    for(const q of shells){
      const a=q.age;q.obj.visible=a<.37&&root.visible;
      if(q.obj.visible){
        q.obj.position.x+=(q.vx-turn)*dt;
        q.obj.position.y+=dt*(q.vy-15*a-lift);q.obj.position.z+=dt*.47;
        q.obj.rotation.set(a*23,q.seed+a*33,a*11)
      }
      q.age+=dt
    }
    // Align each free elbow to a camera-space anchor while the wrist
    // remains parented to its grip. This keeps forearms below the frame.
    for(const {joint,direction,left} of joints){
      const heavyHand=left&&arms[mode].lid;
      const anchor=scratch.set((left?(heavyHand?-1.29:-.53):.59)*mirror,heavyHand?-1.37:-.81,heavyHand?-.71:-.42);
      joint.parent.worldToLocal(anchor);
      if(heavyHand){
        // Keep the sleeve outside the hanging belt carrier when reaching
        // up to lay the first link. The elbow is behind the fore-end.
        const guide=hand.position.y>.01?min(1,(hand.position.y-.01)*9):0;
        const brace=max(0,min(1,(-hand.position.z-.31)*5));
        const elbow=worldElbow.set(-1.41,-.34,-.68);
        elbow.sub(hand.position).applyQuaternion(wristInverse.copy(hand.quaternion).invert());
        anchor.lerp(elbow,max(guide,brace))
      }
      joint.quaternion.setFromUnitVectors(direction,anchor.sub(joint.position).normalize());
      joint.quaternion.slerp(neutral,.1)
    }
  }
  function carryModel(id,cfg){
    const arm=weapon(id),previous=arm.key?JSON.parse(arm.key):{};
    const {g,mag,action,feed}=customize(id,cfg);
    const copy=copyPart(g);copy.visible=true;
    const at=n=>copy.children[g.children.indexOf(n)];
    if(at(mag)){at(mag).position.set(0,0,0);at(mag).rotation.set(0,0,0)}
    if(arm.stack)at(mag).children[mag.children.indexOf(arm.stack)].visible=true;
    if(arm.runner)at(arm.runner).position.z=0;
    if(action&&at(action)){at(action).position.z=.246;at(action).rotation.z=0}
    if(arm.lid){
      const rest=node=>{node.position.set(0,0,0);node.rotation.set(0,0,0)};
      rest(at(arm.lid));rest(at(arm.factorySight));
      for(const [name,o] of arm.fittings)if(parts[name].slot==='sight')rest(at(o))
    }
    if(feed&&at(mag)){const belt=at(mag).children[mag.children.indexOf(feed)];belt.visible=true;belt.position.set(0,0,0);belt.rotation.set(0,0,0)}
    // Fitting visibility and magazine transforms belong to the clone. Paint
    // colours are the sole mutable vertex data. Keep a bounded copy per finish.
    if(arm.skin||previous.skin)for(const n of arm.body){
      if(!n.geometry.attributes.finish)continue;
      n.coats||=new Map();
      if(!n.coats.has(arm.skin))n.coats.set(arm.skin,visualNodes.has(n)?sceneryObjects(()=>n.geometry.clone()):n.geometry.clone());
      at(n).geometry=n.coats.get(arm.skin)
    }
    copy.traverse(o=>{if(o.material===lite)o.material=metal});
    customize(id,previous);
    return copy
  }
  return {scene,camera,update,setLite,weapon,customize,carryModel}
};
})();
