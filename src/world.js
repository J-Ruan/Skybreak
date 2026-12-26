// Cloudport 07. Static scenery is baked together by material.
const T=THREE,V=T.Vector3,{PI,sin,cos,abs,sqrt,exp,atan2,hypot,min,max,floor,ceil,round,random}=Math;
const tau=PI*2,clamp=(x,l=0,h=1)=>min(h,max(l,x)),mix=(a,b,x)=>a+(b-a)*x;
const ice=0xbcc4c6,grey=0x89959c,steel=0x495862,slate=0x262d35,dusk=0x171d22,
      fire=0xdc561d,teal=0x17edfa,yellow=0xffbc0a;
function canvasMap(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  fn(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
let walls=[];
// Three consumes update ranges only when a visible mesh reaches the
// renderer. A second visibility change can happen before that upload.
// Keep their union, including when a mirror restores the full list.
function dirtyStream(index,first,end){
  if(end<=first)return;
  const pending=index.updateRanges[0];
  if(pending){
    end=max(end,pending.start+pending.count);
    pending.start=min(first,pending.start);
    pending.count=end-pending.start
  }else index.addUpdateRange(first,end-first);
  index.needsUpdate=true
}

// Only world-space, front-sided opaque batches use this path. Store a
// triangle plane, not an interpolated shading normal. Degenerate triangles
// are retained. A tolerance also keeps near-silhouette faces on the GPU.
function facingPlanes(xyz,src){
  const planes=new Float32Array(src.length/3*4),a=new V(),u=new V(),v=new V();
  for(let i=0,j=0;i<src.length;i+=3,j+=4){
    a.fromBufferAttribute(xyz,src[i]);
    u.fromBufferAttribute(xyz,src[i+1]).sub(a);
    v.fromBufferAttribute(xyz,src[i+2]).sub(a);
    u.cross(v).normalize();u.toArray(planes,j);planes[j+3]=-u.dot(a)
  }
  return planes
}

// Cull 12-triangle runs first, then back faces in those which remain.
// Preserve primitive order and update only the dirty subrange of the
// compact stream. Mirrors and shadows still receive the unabridged mesh.
function portIndexFilter(g,material){
  const step=36,dst=g.index.array,src=dst.slice();
  const xyz=g.attributes.position,pt=new V(),boxes=[];
  const planes=material.side===T.FrontSide&&!material.transparent?facingPlanes(xyz,src):null;
  for(let i=0;i<src.length;i+=step){
    const box=new T.Box3(),end=min(i+step,src.length);
    for(let j=i;j<end;j++)box.expandByPoint(pt.fromBufferAttribute(xyz,src[j]));
    boxes.push(box.expandByScalar(.05))
  }
  // The bounds already contain the .05 silhouette guard. A whole
  // stream can be rejected without rewriting indices or the last mask.
  // This also avoids a full buffer upload after a rapid turn indoors.
  const envelope=new T.Box3();
  for(const box of boxes)envelope.union(box);
  const index=g.index.setUsage(T.DynamicDrawUsage);
  const shown=new Uint16Array(boxes.length).fill(4095);
  const lengths=new Uint8Array(boxes.length).fill(step);
  lengths[lengths.length-1]=src.length%step||step;
  let full=true,clipped=false,retained=src.length;
  return frustum=>{
    if(frustum&&!frustum.intersectsBox(envelope)){
      if(!clipped)g.setDrawRange(0,0);
      clipped=true;
      return
    }
    if(clipped){
      g.setDrawRange(0,retained);
      clipped=false
    }
    if(!frustum){
      if(!full){
        dst.set(src);dirtyStream(index,0,src.length);g.setDrawRange(0,src.length);
        shown.fill(4095);lengths.fill(step);lengths[lengths.length-1]=src.length%step||step;
        full=true;retained=src.length
      }
      return
    }
    const eye=camera.position,check=planes&&camera.isPerspectiveCamera&&material.side===T.FrontSide;
    let changed=false,count=0,first=src.length,end=0;
    for(let i=0;i<boxes.length;i++){
      let mask=0;
      const start=i*step,last=min(start+step,src.length);
      if(frustum.intersectsBox(boxes[i])){
        if(check){
          let k=i*48;
          for(let j=start,bit=1;j<last;j+=3,bit<<=1,k+=4){
            if(planes[k]*eye.x+planes[k+1]*eye.y+planes[k+2]*eye.z+planes[k+3]>=-.05)mask|=bit
          }
        }else mask=4095
      }
      if(mask!==shown[i]){changed=true;shown[i]=mask}
      if(!changed){count+=lengths[i];continue}
      const previous=count;
      for(let j=start;mask&&j<last;j+=3,mask>>>=1){
        if(!(mask&1))continue;
        for(let k=j;k<j+3;k++,count++){
          if(dst[count]===src[k])continue;
          dst[count]=src[k];first=min(first,count);end=count+1
        }
      }
      lengths[i]=count-previous
    }
    if(!changed)return;
    retained=count;full=count===src.length;
    g.setDrawRange(0,count);
    dirtyStream(index,first,end)
  }
}
async function city(scene,lit){
  const clip=new T.Frustum(),vp=new T.Matrix4(),filters=[];
  let seed=9981;
  const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const pick=a=>a[floor(rand()*a.length)];
  const cube=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,0);
  const unit=new V(0,1,0),q=new T.Quaternion(),col=new T.Color(),v=new V(),m=new T.Matrix4(),n=new T.Matrix3();
  const white=lit.metal;
  await yieldBuild();
  const gradient=new V();
  const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const shadeMask=document.createElement('canvas');
  shadeMask.width=shadeMask.height=1536;
  const shadow=shadeMask.getContext('2d');
  shadow.translate(768,768);shadow.scale(1536/54,1536/54);
  // Flatten each steel member along the sun direction. A single mask keeps
  // overlapping silhouettes opaque instead of stacking translucent shadows.
  function projectShadow(start){
    const points=[];
    for(let n=start*3;n<pos.length;n+=3){
      const y=pos[n+1],x=pos[n]+1.318*y,z=pos[n+2]+1.841*y;
      points.push([x,z])
    }
    points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    function trace(){
      const out=[];
      for(let c of points){
        while(out.length>=2){
          const a=out[out.length-2],b=out[out.length-1];
          if((b[0]-a[0])*(c[1]-b[1])>(b[1]-a[1])*(c[0]-b[0]))break;
          out.pop()
        }
        out.push(c)
      }
      out.pop();for(let [x,z] of out)shadow.lineTo(x,z)
    }
    shadow.beginPath();trace();points.reverse();trace();shadow.closePath();shadow.fill()
  }
  let casting=false;
  let pos=[],norm=[],colors=[],index=[],uvs=[];
  function part(geom,x,y,z,w,h,d,c,r){
    const start=pos.length/3;
    m.makeScale(w,h,d);
    if(r)m.premultiply(new T.Matrix4().makeRotationFromQuaternion(r));
    m.setPosition(x,y,z);n.getNormalMatrix(m);col.set(c);
    const p=geom.attributes.position,no=geom.attributes.normal;
    for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);
      const brightness=p.getY(i)<-.45?.86:1;
      colors.push(col.r*brightness,col.g*brightness,col.b*brightness);
      gradient.fromBufferAttribute(no,i).applyNormalMatrix(n);
      const l=abs(gradient.x),u=abs(gradient.y),f=abs(gradient.z);
      const freq=(abs(x)>61||z<-160||z>27)?.044:.165;
      uvs.push((l>max(f,u)?v.z:v.x)*freq+.11,(u>max(l,f)?v.z:v.y)*freq+.026);
      norm.push(gradient.x,gradient.y,gradient.z)
    }
    if(casting&&y>.07)projectShadow(start);
    const idx=geom.index;
    if(idx)for(let i=0;i<idx.count;i++)index.push(idx.array[i]+start);
    else for(let i=0;i<p.count;i++)index.push(i+start)
  }
  function interruptBatch(){
    const saved=[pos,norm,colors,index,uvs];
    pos=[];norm=[];colors=[];index=[];uvs=[];
    return ()=>{[pos,norm,colors,index,uvs]=saved}
  }
  function bake(parent=scene,material=white,staticDistrict=false){
    if(!pos.length)return;
    const g=new T.BufferGeometry();
    for(const [key,a] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));g.setIndex(index);const mesh=new T.Mesh(g,material);parent.add(mesh);
    // One box per run for fixed district architecture. Never filter
    // dynamic transforms, shadow copies or arbitrary child meshes.
    if(staticDistrict&&index.length>=1080){
      const clipBatch=portIndexFilter(g,material);
      filters.push(f=>{if(!f||parent.visible)clipBatch(f)})
    }else if(parent===scene&&index.length>30000)filters.push(portIndexFilter(g,material));
    // Architectural shells first, skyline last. Preserve all silhouette ranges.
    if(material===lit.facade)mesh.renderOrder=3;
    uvs=[];pos=[];norm=[];colors=[];index=[];return mesh
  }
  const box=(x,y,z,w,h,d,c,r)=>part(cube,x,y,z,w,h,d,c,r);
  const beam=(a,b,w,c,d=w)=>{
    const off=new V().fromArray(b).sub(new V().fromArray(a)),len=off.length();
    q.setFromUnitVectors(unit,off.normalize());
    box(...a.map((x,i)=>(x+b[i])*.5),w,len,d,c,q)
  };
  const turn=(a,axis=new V(0,0,1))=>q.setFromAxisAngle(axis,a);
  const pipes={};
  function pipe(x,y,z,r,h,c,to=1,k=16){
    const key=to+'-'+k;
    pipes[key] ||=new T.CylinderGeometry(to,1,1,k);
    part(pipes[key],x,y,z,r,h,r,c)
  }
  const signs={};
  function label(x,y,z,w,h,str,bg,fg,rot=0){
    const k=str+bg+fg;
    if(!signs[k])signs[k]=new T.MeshBasicMaterial({map:canvasMap(512,192,(a,W,H)=>{
      a.fillStyle=bg;a.fillRect(0,0,W,H);a.fillStyle=fg;a.textAlign='center';a.font='italic 154px Russo';a.fillText(str,W/2,150,450);
      a.fillStyle='#27232347';
      for(let i=0;i<12000;i++)a.fillRect(rand()*W,rand()*H,rand()*3,rand()*2);
      a.fillStyle='#272323aa';
      for(let x of [9,502])for(let y of [10,182])a.fillRect(x,y,5,5);
    })});
    const g=new T.Mesh(new T.PlaneGeometry(w,h),signs[k]);g.position.set(x,y,z);g.rotation.y=rot;scene.add(g)
  }
  // Banks of narrow windows are batched in a single emissive mesh.
  const lamps=[];
  function lamp(x,y,z,w,h,d,c){lamps.push([x,y,z,w,h,d,c])}
  function tower(x,z,top,w){
    const height=top+56;
    box(x,top-height/2,z,w,height,w*.87,0x48535b);
    box(x,top+.38,z,w*.93,.96,w*.78,0x273039);
    box(x,top+1,z,w*.68,2,w*.58,0x414b52);
    for(let side of [-1,1]){
      for(let i of [-1,1]){
        box(x+side*w*.45,top-height*.5,z+i*w*.42,w*.125,height+rand()*2,.83,0x414d51)
      }
      box(x+side*w*.27,top-height*.52,z,w*.055,height,w*.9,0x7f8181);
      box(x+side*w*.5,top-height*.58,z,.42,height,w*.23,0x25303c);
      lamp(x+side*w*.395,top*.43,z+w*.442,.05,top*.7,.04,0xffbf73)
    }
    for(let j=0;j<height*.65;j+=4){
      box(x,top-j-.63,z,w*1.03,.36,w*.98,slate);
      for(let i=0;i<4;i++){
        if(rand()<.48)continue;
        const x1=x+(i-1.5)*w*.21;
        const color=pick([0xd4e9f2,0x809faa,0xdeb87a,0xffd19f]);
        lamp(x1,top-j-2,z+w*.437,w*.15,.19,.05,color);
        if(rand()<.5)lamp(x1,top-j-2.5,z+w*.437,w*.15,.13,.05,color)
      }
    }
    for(let j=0;j<5;j++){
      const xx=x+w*(rand()-.5)*.6;
      const h=rand()*6+2;
      box(xx,top+2,z,.45,h*.46,.48,steel);
      box(xx,top+h*.53,z,.116,h,.12,dusk);
      lamp(xx,top+h+1,z,.14,.27,.15,0xff4420)
    }
  }
  for(let i of [-1,1]){
    tower(69*i,-145,i===1?24:14,10);
    tower(72*i,-96,9,9);
    tower(70*i,-35,6,6);
    tower(61*i,38,i===1?19:23,13);
    for(let j=0;j<7;j++){
      tower(i*(17+j*10),96+rand()*16,3+rand()*38,8+rand()*6)
    }
    for(let j=0;j<5;j++){
      tower(i*(91+rand()*20),-48+rand()*112,5+rand()*28,13)
    }
    beam([i*66,-2,-44],[i*99,10,-28],2,0x3a484c,4.1)
  }
  for(let j=-5;j<=5;j++)tower(j*13,-178-rand()*18,8+rand()*28,11);
  bake(scene,lit.facade);
  const rotor=new T.Group();rotor.position.set(7,12,-193);scene.add(rotor);
  for(let i=0;i<80;i++){
    const a=i*tau/80;
    box(16*sin(a),16*cos(a),0,1.27,1.72,2.61,i%20<3?fire:steel,turn(-a));
    box(15.12*sin(a),15.12*cos(a),1,1.08,.66,2.21,0x242b32,turn(-a));
    box(16*sin(a),16*cos(a),1.74,.83,.26,.34,grey,turn(-a));
    if(i%5===0)box(16*sin(a),16*cos(a),1,.51,2.88,2.7,steel,turn(-a))
  }
  bake(rotor);
  for(let i=0;i<80;i++){
    const a=i*tau/80;
    box(14.9*sin(a),14.9*cos(a),2.14,1.14,.11,.09,i%20<3?0xff6420:0xa0e7f5,turn(-a))
  }
  bake(rotor,glow);
  for(let side of [-1,1]){
    beam([7+side*5,-28,-193],[7+side*14,3,-193],2.38,grey,4.7);
    beam([7+side*6,-22,-193],[7+side*12,2,-193],.75,fire);
    tower(7+side*18,-193,5,8)
  }
  bake(scene,lit.facade);
  casting=true;
  // Outer deck, rails, pylons and service gantries.
  for(let k of [-1,1]){
    for(let far of [-1,1]){
      const x=23*k,z=24*far;
      box(x,3.3,z,4.2,6.6,3.3,slate);box(x,5,z,4.6,1.7,3.6,fire);
      box(x,6.1,z,4.9,.64,4,ice);
      for(let i=-1;i<=1;i++){
        const h=i?3.2:6.25;
        pipe(x+i,6.35+h*.5,z,.12,h,steel);
        pipe(x+i,6.35+h,z,.16,.55,fire)
      }
      walls.push({x,z,w:2.4,d:1.85,h:6.5});
      for(let off of [-1,1]){
        box(x+off*1.72,2,z,1.1,4.2,3.72,ice);
        box(x+off*1.72,3.1,z,1.12,.35,3.78,grey)
      }
      label(x,5,z-far*1.825,2.77,1.12,far===1?'S-2':'N-1','#b44012','#ffe3b6',far===1?PI:0)
    }
    let x=k*28;
    walls.push({x,z:0,w:1.85,d:6.5,h:6.1});
    for(let z of [-5,5])walls.push({x,z,w:1.9,d:.85,h:9});
    box(x,2.65,0,3,5.3,13,slate);box(x,5.63,0,4,.65,15,ice);box(x,6,0,4.3,.15,15,fire);
    box(x,3,0,3.3,2.4,10,steel);
    for(let z of [-5,5]){
      box(x,4.3,z,3.75,8.6,1.65,grey);box(x,7.7,z,3.85,1.12,1.72,fire);
      box(x,8.7,z,3,.72,1.42,slate)
    }
    for(const j of [-1,1]){
      box(k*26.18,1.66,j*2.74,.51,.18,.77,steel);
      lamp(k*26,1.554,j*2.74,.135,.067,.654,0xffcf7d)
    }
    label(k*26.305,3,0,6.4,2.36,k>0?'EAST':'WEST','#233c56','#f0ffff',-k*PI*.5);
    for(let row of [-1,1]){
      const z=row*23;
      box(k*9.8,2.8,z,1.28,5.6,2.1,grey);
      box(k*9.8,3,z,1.32,.96,2.15,fire);
      beam([k*9.8,4.5,z],[k*7,6.5,z],1.1,ice,2.1);
      box(k*9.8,1.2,z,1.6,2.4,2.35,slate);
      walls.push({x:k*9.8,z,w:.82,d:1.2,h:6.24})
    }
  }
  for(let z of [-23,23]){
    walls.push({x:0,z,w:8.7,d:1.1,lo:5.97,h:7.8});
    box(0,6.58,z,14.8,.62,2.15,ice);box(0,6.94,z,14.8,.11,2.16,fire);
    box(0,6.19,z,13,.25,1.66,slate);box(0,6.02,z,9,.1,.4,teal);
    label(0,6.55,z-Math.sign(z)*1.09,4.3,.62,'PORT    /    07','#233851','#fff',z<0?0:PI)
  }
  await yieldBuild();
  // Maintenance girders, catenary lines, wind lights and drainage grates.
  for(let k of [-1,1]){
    const z=23*k;
    for(let j of [-1,1]){
      const x=j*9.8;
      for(let dx of [-.48,.48]){
        box(x+dx,3.88,z,.146,2.93,2.27,slate);
        lamp(x+dx,3.91,z-k*1.16,.041,1.51,.033,0xffd797)
      }
      box(x,2.42,z,1.79,.2,2.45,steel);
      box(x,5.7,z,.69,.37,1.12,dusk);
      pipe(x,6.54,z,.058,1.58,steel);
      lamp(x,7.39,z,.115,.14,.115,0xff4a19);
      for(let m=0;m<9;m++){
        const start=q=>[x+j*1.48*q,5.18-.54*sin(q*.352),z];
        beam(start(m),start(m+1),.037,dusk)
      }
      for(let dx of [-1,1]){
        const xx=j*23+dx*1.97;
        for(let yy=0;yy<4;yy++){
          box(xx,yy+.45,k*22.15,.63,.125,.092,steel)
        }
        box(xx,5,k*22.14,.125,2.32,.098,dusk);
        lamp(xx,6.24,k*22.14,.23,.11,.11,0xffd287)
      }
      for(let t=0;t<7;t++){
        box(k*26.03,1.08+t*.34,j*5,.11,.128,1.55,dusk)
      }
      for(let m=0;m<3;m++){
        pipe(k*(26.26+m*.1),3,j*6.53,.13,5.7,steel)
      }
    }
    for(let j=-7;j<7;j++){
      beam([j,6.91,z-k*1.15],[j+.51,7.68,z-k*1.15],.093,steel);
      beam([j+.51,7.68,z-k*1.15],[j+1,6.91,z-k*1.15],.093,steel);
      box(j+.5,6.2,z-k*1.06,.08,.48,.17,dusk);
      if(j%3!==0)lamp(j+.5,6.145,z-k*1.12,.65,.059,.067,0xffdda7)
    }
    box(0,7.7,z-1.15*k,14.25,.21,.23,slate);
    box(0,6.91,z-1.15*k,14.6,.14,.24,steel);
    for(let j of [-1,1]){
      if(j===1)for(let i=-4;i<5;i++){
        const x=k*5.45,zz=i*5;
        if(i===0)continue;
        const paint=i%2===0?0xffac4c:0x96e7ff;
        box(x,.017,zz,.24,.038,.44,slate);
        lamp(x,.044,zz,.096,.027,.31,paint)
      }
      box(k*25.8,.062,j*13,.45,.13,23,dusk)
    }
  }
  bake();
  await yieldBuild();
  // Cargo shells and power modules. Shared dimensions drive the collisions.
  // Pressed corners include both the edge bevel and the tighter top lip.
  const castings=new Map();
  function cast(x,y,z,w,h,d,c,b=.095){
    const r=min(b,w*.2,h*.27,d*.2),t=r*.36;
    const key=[w,h,d,r].join(',');
    if(!castings.has(key)){
      const positions=[],indices=[];
      for(const [y0,inset] of [[-h/2,t],[t-h/2,0],[h/2-t,0],[h/2,t]]){
        const a=w/2-inset,b=d/2-inset;
        for(const [u,v] of [[-a+r,-b],[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]])
          positions.push(u,y0,v)
      }
      for(let i=0;i<24;i++){
        const j=i%8===7?i-7:i+1;
        indices.push(i,i+8,j,j,i+8,j+8)
      }
      for(let i=1;i<7;i++)indices.push(0,i,i+1,24,25+i,24+i);
      const raw=new T.BufferGeometry();
      raw.setAttribute('position',new T.Float32BufferAttribute(positions,3));raw.setIndex(indices);
      const flat=raw.toNonIndexed();flat.computeVertexNormals();castings.set(key,flat)
    }
    part(castings.get(key),x,y,z,1,1,1,c)
  }
  function crate(x,z,w,d,h,c){
    walls.push({x,z,w:w*.5,d:d*.5,h});
    cast(x,h/2,z,w-.1,h-.04,d-.1,dusk,.17);
    cast(x,h*.52,z,w-.04,h*.754,d-.04,c,.18);
    cast(x,h-.092,z,w+.02,.184,d+.02,0x657079);
    cast(x,.118,z,w+.04,.22,d+.04,steel);
    cast(x,h+.006,z,w*.82,.023,d*.78,slate);
    box(x,h+.022,z,w*.71,.022,d*.66,c);
    for(let k of [-1,1]){
      for(let j of [-1,1]){
        const xx=x+k*(w/2-.205),zz=z+j*(d/2-.186);
        cast(xx,h/2,zz,.49,h+.06,.47,0x353e42,.09);
        cast(xx,h*.8,zz,.51,.13,.485,0x838682,.052);
        for(const yy of [.18,h-.142]){
          box(xx,yy,zz+j*.239,.22,.14,.018,dusk);
          box(xx,yy,zz+j*.251,.12,.07,.017,steel)
        }
      }
      const a=z+k*(d*.5+.016),b=x+k*(w*.5+.016);
      for(let j of [-1,1]){
        let xx=x+j*w*.263,zz=z+j*d*.256;
        box(xx,h*.51,a,.16,h*.81,.127,0x252b2c);
        box(xx,h*.51,a+k*.07,.077,h*.72,.036,grey);
        box(b,h*.49,zz,.115,h*.76,.16,steel);
        box(x,h+.045,z+j*d*.256,w*.72,.042,.078,dusk);
        box(xx,h+.04,z,.19,.085,d*.95,0x384550);
        for(let yy of [h*.29,h*.74]){
          box(xx,yy,a+.085*k,.21,.139,.061,slate);
          box(xx,yy,a+.116*k,.155,.052,.033,0xb9b4a6)
        }
        box(x+j*w*.385,h*.46,a-.025*k,.185,h*.39,.063,0x2a343b);
        for(let i=-1;i<=1;i++)box(x+j*w*.385,h*.46+i*h*.087,a+.012*k,.134,.042,.031,grey)
      }
      box(x,h*.67,a,w*.38,.27,.085,0x262f37);
      box(b,h*.68,z,.044,.16,d*.32,slate);
      lamp(x-.075*w,h*.67,a+k*.05,w*.155,.038,.042,0x84f1ff);
      for(let i=0;i<4;i++)box(x+w*.124-.067*i,h*.67,a+k*.05,.038,.089,.022,grey);
      for(let i=-1;i<=1;i++){
        box(x+.156*i,h*.37,a,.074,.18,.042,ice,turn(-.53));
        box(b,h*.36,z+.145*i,.04,.09,.13,ice)
      }
      box(x,h*.18,a,w*.438,.035,.05,slate)
    }
  }
  for(let k of [-1,1]){
    crate(k*9,8,4.4,2.55,k>0?1.35:2.54,k>0?fire:steel);
    crate(k*12.6,8,2.44,2.48,1.32,k<0?fire:ice);
    crate(k*9,-7,4,3,k<0?1.38:2.52,k>0?fire:steel);
    crate(k*17,-15,4,3.1,2.05,steel);
    crate(k*18,16,3.33,3.1,1.43,ice);
    crate(k*19,0,2.35,6,1.5,fire)
  }
  // Offset cargo stacks form side alleys, with low steps onto the upper deck.
  for(const k of [-1,1]){
    crate(5.2*k,4.7,3.3,1.45,1.05,steel);
    crate(12*k,-1.5*k,2.2,5,3.9,steel);
    crate(15*k,5*k,3.8,2.3,2.32,fire);
    crate(19*k,-7*k,4.6,1.65,1.19,ice);
    crate(6*k,-12,2.6,4.3,3.42,steel);
    crate(10*k,16,4,2,1.17,steel);
    crate(11*k,18.2,4,2.35,2.4,fire)
  }
  crate(0,-6,5.5,1.8,1.17,steel);
  crate(-3.2,-15,4.2,2.11,1.34,fire);
  crate(3,18.8,4.3,1.92,1.41,steel);
  // Thin slatted barricades and concrete blast blocks have distinct hit responses.
  for(const k of [-1,1]){
    const x=k*15.6,z=-k*9.2;
    walls.push({x,z,w:1.86,d:.115,h:1.76,material:'wood'});
    for(let i=0;i<8;i++)box(x,(i+.5)*.22,z,3.7,.209,.18,i%3===0?0x79533b:0x926341);
    for(let j of [-1,1]){
      box(x+j*1.5,.88,z,.16,1.76,.23,slate);
      box(x+j*1.5,1.62,z,.166,.068,.233,fire)
    }
    const cx=5.8*k,cz=12.45;
    walls.push({x:cx,z:cz,w:1.34,d:.44,h:1.12,material:'concrete'});
    cast(cx,.52,cz,2.68,1.03,.86,0x8a8c8a,.07);
    box(cx,1.052,cz,2.62,.12,.72,0x626867);
    for(let j=-2;j<=2;j++)box(cx+j*.46,.72,cz,.202,.49,.866,0xc5a847,turn(-.46))
  }
  for(const [x,z,h] of [[-5.2,4.7,1.05],[5.2,4.7,1.05],[-3.2,-15,1.34],[3,18.8,1.41]]){
    caches.push({pos:new V(x,h+.24,z),timer:0});
    cast(x,h+.225,z,1.14,.355,.62,0xc58310,.062);
    cast(x,h+.41,z,1.17,.114,.66,0xeebc44,.033);
    box(x,h+.5,z,.39,.07,.07,dusk);
    for(const j of [-1,1]){
      box(x+j*.35,h+.263,z,.098,.43,.683,slate);
      box(x,h+.254,z+j*.314,.512,.184,.012,dusk);
      for(let i=-1;i<=1;i++)lamp(x+i*.108,h+.25,z+j*.326,.054,.123,.014,0xffcb36)
    }
  }
  bake().renderOrder=-2;
  casting=false;
  for(const l of lamps)box(...l);bake(scene,glow);
  // Beyond the southern rail: cable runs and paired mooring bitts.
  for(let i=-2;i<=2;i++){
    const x=i*12;
    for(const k of [-1,1]){
      pipe(x+k*.61,.44,26.7,.31,.88,slate);
      pipe(x+k*.61,.89,26.7,.4,.14,yellow)
    }
    pipe(x,4.3,28,.14,8.6,steel);
    box(x,8.19,28,2.1,.14,.19,slate);
    if(i===2)continue;
    for(let j=0;j<8;j++){
      const cable=t=>[x+t*12,8.4-3*t*(1-t),28];
      beam(cable(j/8),cable((j+1)/8),.058,dusk)
    }
  }
  bake();
  // AO and shadows are painted together on the deck texture, including in low quality.
  await yieldBuild();
  const deck=canvasMap(2048,2048,(a,W,H)=>{
    const scale=W/54;
    a.translate(W/2,H/2);a.scale(scale,scale);
    function rect(x,z,w,d,color){a.fillStyle=color;a.fillRect(x,z,w,d)}
    function ring(r,w,c){
      a.strokeStyle=c;a.lineWidth=w;a.beginPath();a.arc(0,0,r,0,tau);a.stroke()
    }
    function letters(text,x,z,h,col){
      a.font='italic '+h+'px Russo';a.textAlign='center';a.fillStyle=col;a.fillText(text,x,z)
    }
    rect(-27,-27,54,54,'#222b30');
    for(let i=-9;i<9;i++)for(let j=-9;j<9;j++){
      const x=i*3,z=j*3;
      rect(x+.016,z+.016,2.968,2.968,abs(i+.5)>7||abs(j+.5)>7?'#8497a9':pick(['#87969b','#869398','#829396','#828b91','#8a9699']));
      rect(x+.03,z+.03,2.94,.034,'#ffffff50');
      for(let k of [.18,2.82])for(let u of [.18,2.82])rect(x+k-.031,z+u-.031,.062,.062,'#697886')
    }
    for(let i=0;i<4;i++){
      a.rotate(PI/2);
      rect(-26,24,52,.24,'#ff731b');rect(-26,23.75,52,.1,'#fff');
      rect(-23.8,25,47.6,.44,'#263e58');
      for(let j=-23;j<24;j+=.56){
        a.save();a.translate(j,25.2);a.transform(1,0,.68,1,0,0);
        rect(0,-.2,.25,.43,'#fda328');a.restore()
      }
      for(let k of [-1,1]){
        rect(k*5.25,5.7,.12,16.6,'#fff');
        for(let z=6.5;z<22;z+=.94)rect(k*4.98,z,.1,.5,'#f86c1a')
      }
      rect(-2,20.96,4,.16,'#fff');
      letters('DECK   07',0,22.33,1.16,'#effaff');
      for(let z of [8.8,9.55,10.3]){
        a.beginPath();a.moveTo(-1.34,z);a.lineTo(0,z-.59);a.lineTo(1.34,z);a.strokeStyle='#fff';a.lineWidth=.33;a.stroke()
      }
      rect(-15.02,6,.14,10,'#f8fbff');
    }
    ring(6.6,.16,'#fff');ring(6.04,.64,'#e88836');ring(5.51,.1,'#e88836');ring(4.45,.06,'white');
    for(let i=0;i<72;i++){
      a.rotate(tau/72);
      rect(-.06,6.72,.12,i%6?.21:.49,'#fff')
    }
    letters('07',0,1.39,5.12,'#fff');
    letters('S K Y B R E A K',0,2.4,.56,'#47627b');
    for(let i=0;i<32000;i++)rect(rand()*54-27,rand()*54-27,rand()*.065,.022,i%2?'#273b4c20':'#ffffff30');
    for(const {x,z,w,d,h} of walls){
      const l=x-w,r=x+w,t=z-d,b=z+d;
      a.shadowColor='#0d254abd';a.shadowBlur=28;rect(l,t,2*w,2*d,'#334861');
      a.shadowBlur=0;
    }
    a.save();
    a.setTransform(1,0,0,1,0,0);
    a.globalAlpha=.39;a.filter='blur(2.6px)';
    a.drawImage(shadeMask,0,0,W,H);a.restore()
  });

  await yieldBuild();
  const stream=await buildDistricts({scene,box,pipe,beam,label,bake,glow,lit,turn,cast,crate,rand,interruptBatch});
  await yieldBuild();
  installFixtures();indexPort();resetPort();
  lit.plates=sceneryObjects(dockPlates);
  lit.addDeck(deck,portPaint());
  const traffic=makeAirTraffic(scene);
  const update=(time,eye)=>{
    // Secondary views need the original full lists. Restore them on a tier change.
    const mainOnly=pref.quality==='low'||(pref.quality==='auto'&&low);
    if(mainOnly)clip.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    // Stream first so newly built interiors and returning districts use
    // the current view even on the first frame after entering the area.
    stream(eye);
    for(const filter of filters)filter(mainOnly?clip:null);
    lit.sky.position.copy(eye);rotor.rotation.z=-time*.052;
    traffic(time);lit.uniforms.clock.value=time;
    lit.uniforms.gridPower.value=unpowered()?.09:1;
    const beam=lit.uniforms.lampAxis.value;
    if(G.arcade&&railOn()==='lamp')beam.copy(forward());else beam.set(0,0,0)
  };
  update.reflection=lit.reflection;update.lit=lit;
  return update
}
