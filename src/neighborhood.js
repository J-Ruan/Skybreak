// Only Three sees this stream. New visual resources must never advance
// the patrol, audio or weapon random sequence. Synchronous constructors only.
let artSerial=0;
function sceneryObjects(create){
  const previous=rendererMath.random;
  rendererMath.random=()=>portRand(0x77f2b10a,artSerial++);
  try{return create()}finally{rendererMath.random=previous}
}

// Partition the original ground at the exact wall axes. Each cell carries
// flat room metadata. Shared edges have identical positions, no overlay.
function roomSurface(w){
  const {rooms,edge}=w;
  const cuts=(axis,half)=>[...new Set([-edge,edge,...rooms.flatMap(r=>[r[axis]-half,r[axis]+half])])].sort((a,b)=>a-b);
  const X=cuts('x',8),Z=cuts('z',6),vertices=[],uv=[],room=[],indices=[];
  for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){
    const x=(X[i]+X[i-1])*.5,z=(Z[j]+Z[j-1])*.5;
    const r=rooms.find(o=>abs(x-o.x)<8&&abs(z-o.z)<6);
    const k=vertices.length/3;
    for(const b of [Z[j-1],Z[j]])for(const a of [X[i-1],X[i]]){
      vertices.push(a,-b,0);uv.push(.5+a/(2*edge),.5-b/(2*edge));room.push(r?.x||0,r?.z||0,r?.kind||0)
    }
    indices.push(k,k+2,k+1,k+1,k+2,k+3)
  }
  const g=new T.BufferGeometry();
  for(const [name,arr,n] of [['position',vertices,3],['uv',uv,2],['room15',room,3]])
    g.setAttribute(name,new T.Float32BufferAttribute(arr,n));
  g.setIndex(indices);return g
}

// A shared sheet for enamel address plates, interior fittings and work orders.
// Planes face out from an existing solid. No signs in windows or walk paths.
function plaqueBatch(own,draw){
  const pos=[],uv=[],idx=[];
  const map=own(canvasMap(2048,1024,c=>{
    function panel(id,x,y,z,w,h,a=0){
      const u=(id%4)*.25,v=1-floor(id/4)*.25,k=pos.length/3;
      for(const b of [-1,1])for(const s of [-1,1]){
        pos.push(x+cos(a)*s*w*.5,y+b*h*.5,z-sin(a)*s*w*.5);
        uv.push(u+.125+s*.124,v-.125+b*.123)
      }
      idx.push(k,k+1,k+2,k+2,k+1,k+3)
    }
    function cell(i,fn){c.save();c.translate(i%4*512,floor(i/4)*256);fn(c);c.restore()}
    draw(cell,panel)
  }));
  map.anisotropy=2;
  const g=own(new T.BufferGeometry());
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const material=own(new T.MeshBasicMaterial({map,color:0xd8ddda}));
  const mesh=new T.Mesh(g,material);scene.add(mesh);return mesh
}
function furnish(w){
  const ink=0x233c43,ivory=0xe0d3b9,oak=0x81462e,amber=0xf4ac35;
  w.plates=plaqueBatch(w.own,(cell,panel)=>{
    for(let i=0;i<12;i++)cell(i,c=>{
      const kind=w.rooms[i].kind;
      c.fillStyle=['','#246063','#32506a','#934129'][kind];c.fillRect(0,0,512,256);
      c.fillStyle='#efc16a';c.fillRect(0,212,512,14);c.fillRect(26,30,9,152);
      c.font='bold 114px sans-serif';c.fillStyle='#fff9de';c.fillText(String(i+1).padStart(2,'0'),54,150);
      c.font='bold 58px sans-serif';c.fillText(districts5[i][0],244,113,238);
      c.font='bold 29px sans-serif';c.fillText(w.rooms[i].upper?'L1 / L2    ↑':'L1    /    EXIT',247,161)
    });
    cell(12,c=>{
      c.fillStyle='#643c2a';c.fillRect(0,0,512,256);c.fillStyle='#f0dfba';c.fillRect(12,12,488,232);
      c.fillStyle='#97bcc0';c.fillRect(23,23,466,210);c.fillStyle='#ffdda3';c.beginPath();c.arc(345,78,44,0,tau);c.fill();
      for(let j=0;j<3;j++){
        c.fillStyle=['#5c8490','#315364','#203e46'][j];c.beginPath();c.moveTo(23,233);
        for(let k=0;k<=30;k++)c.lineTo(23+466*k/30,121+j*33+sin(k*.6+j*3)*24+portRand(737,k)*19);
        c.lineTo(489,233);c.fill()
      }
    });
    cell(13,c=>{
      c.fillStyle='#2a393d';c.fillRect(0,0,512,256);c.fillStyle='#121b1c';
      for(let x=6;x<512;x+=15)for(let y=6;y<256;y+=15)c.fillRect(x,y,4,4);
      for(let j=0;j<9;j++){
        c.fillStyle='#c5c7b9';const x=j*53+39;c.fillRect(x-5,61,10,144-j*3);
        c.strokeStyle=c.fillStyle;c.lineWidth=11;c.beginPath();c.arc(x,53,16,-.88,4.01);c.stroke();
        c.fillStyle=j%2?'#da6532':'#e8aa3a';c.fillRect(x-9,124,18,84-j*3)
      }
    });
    cell(14,c=>{
      c.fillStyle='#e6ac46';c.fillRect(0,0,512,256);c.fillStyle='#172e31';c.font='bold 94px sans-serif';c.fillText('SWL  5 T',25,117);
      c.font='bold 45px sans-serif';c.fillText('LIFT   /   KEEP CLEAR',23,182,465);
      for(let j=0;j<12;j++){c.save();c.translate(45*j,210);c.rotate(.53);c.fillRect(0,0,22,65);c.restore()}
    });
    for(const [i,{x,z,kind,upper}] of w.rooms.entries()){
      const detail=[];
      const box=(...part)=>{
        const [,y,,a,h,d]=part;
        // Keep silhouette changes in the permanent structural batch.
        if(y>3.6||Math.max(a,d,h)>4.5)w.box(...part);else detail.push(part)
      };
      w.rooms[i].fittings=detail;
      const trim=kind===1?oak:kind===2?0x1e6972:0x994a28;
      panel(i,x+3.82,2.33,z-6.252,1.78,.89,PI);
      panel(i,x-2.19,2.03,z+6.268,1.19,.595);
      for(const k of [-1,1]){
        // Worktop, skirting, ceiling battens and trim around both entrances.
        box(x+7.74*k,.18,z,.076,.36,11.58,ink);
        box(x+7.73*k,1.16,z,.083,.086,11.58,trim);
        box(x+4.6*k,.17,z+5.74,6.42,.34,.08,ink);
        box(x+5.17*k,.17,z-5.74,5.18,.34,.08,ink);
        box(x+2.58*k,1.74,z-5.79,.13,3.48,.17,trim);
        box(x+3*k,3.49,z,1.06,.19,4.1,ink);
        box(x+3*k,3.375,z,.75,.052,3.83,0xffebbb);
        if(k>0)for(let j=-2;j<=2;j++)box(x,3.55,z+j*2.36,15.62,.084,.085,trim);
        box(x+5*k,2.16,z-5.735,4.5,2.12,.083,kind===1?0xdac3a1:0x425453);
        box(x+5*k,1.13,z-5.63,4.6,.13,.32,trim);
        panel(kind+11,x+5*k,2.2,z-5.677,3.33,1.666);
        // Existing counter is the only free-standing solid. Dress its faces.
        box(x+5*k,.22,z+.564,2.87,.14,.052,ink);
        if(kind===1){
          for(let n=0;n<3;n++){
            box(x+4.03*k,.43+n*.226,z+.56,.82,.143,.051,oak);
            for(const j of [-1,1])box(x+4.03*k+j*.15,.452+n*.226,z+.598,.2,.097,.064,n===1?ivory:ink)
          }
          // Books on the side shelf and a small radio on the counter.
          box(x+7.61*k,1.45,z,.31,.09,3.68,oak);
          for(let n=0;n<9;n++){
            const h=.31+.22*portRand(381+i,n);
            box(x+7.61*k,1.495+h*.5,z-1.44+.21*n,.27,h,.186,[oak,ink,ivory,0x416869][n%4])
          }
          box(x+5.8*k,1.302,z,.61,.314,.31,oak);
          box(x+5.8*k,1.303,z+.16,.54,.26,.026,ink);
          for(const j of [-1,1])box(x+5.8*k+.164*j,1.3,z+.181,.179,.034,.179,ivory,PI/2,0,0,10)
        }else{
          box(x+k*7.64,2.15,z,.289,1.78,2.54,0x536971);
          for(let j=-2;j<=2;j++){
            box(x+k*7.486,2.23,z+j*.44,.057,.66,.29,ink);
            box(x+k*7.44,2.19,z+j*.44,.07,.32,.162,amber)
          }
          for(const j of [-1,1])box(x+k*7.66,2.3,z+j*1.48,.11,2.5,.11,amber);
          panel(14,x+5*k,.65,z+.59,1.12,.56)
        }
        // Side fuse boxes, ceramic insulators and conduits hug the cladding.
        box(x+8.345*k,1.22,z+3.64,.24,1.15,1.33,ink);
        box(x+8.476*k,1.22,z+3.64,.048,1.01,1.19,0x80918b);
        for(let n=0;n<4;n++)box(x+8.506*k,.86+n*.09,z+3.64,.049,.045,.88,ink);
        for(const j of [-1,1]){
          box(x+8.31*k,2.79,z+3.64+j*.35,.074,2.01,.074,ink);
          box(x+8.31*k,3.62,z+3.64+j*.35,.128,.21,.128,ivory)
        }
        box(x+8.32*k,3.76,z,.22,.21,13.11,ink);
        box(x+7.26*k,1.85,z+6.333,.132,3.71,.132,0x738784,0,0,0,6);
        box(x+4.68*k,.35,z+6.273,6.42,.68,.09,ink);
        box(x+4.68*k,.742,z+6.288,6.42,.101,.12,trim);
        box(x+5*k,3.38,z+6.48,4.41,.079,.59,trim,.16);
        // Exterior downpipes, head flashing, lintels and switchgear on solid walls.
        box(x+k*7.69,1.84,z-6.35,.159,3.68,.159,ink,0,0,0,7);
        box(x+5.18*k,.39,z-6.267,5.3,.78,.077,ink);
        for(let j=0;j<4;j++)box(x+k*(4.7+.55*j),2,z-6.273,.053,3.5,.067,trim);
        if(upper){
          box(x+7.75*k,.2+4,z,.07,.4,11.74,ink);
          box(x+k*1.99,7.56,z,.42,.16,5.5,0xffebbb)
        }
      }
      box(x,3.74,z-6.65,16.46,.2,.86,ink);
      box(x-5,2.26,z-6.455,2.42,1.4,.34,0x677a76);
      for(let j=0;j<5;j++)box(x-5,1.91+j*.145,z-6.644,1.83,.072,.054,ink);
      box(x-5,2.75,z-6.645,1.87,.089,.051,amber)
    }
  })
}

// Shore, verge and garden tufts are visual only. Cull 64 m sectors on the
// CPU and retract each tuft below ground before the sector can disappear.
function grassBanks(w){
  const cells=new Map(),own=w.own;
  let id=0;
  function tuft(x,z){
    const i=id++;
    if(abs(x)>318||abs(z)>318||abs(x-180)<30.12||
      w.paths.some(([a,b,d,e])=>abs(x-a)<d*.5+.06&&abs(z-b)<e*.5+.06)||
      w.rooms.some(r=>abs(x-r.x)<8.44&&abs(z-r.z)<6.81)||
      nearby({x,z}).some(b=>overlaps(b,{x,z},.11)))return;
    const key=floor(x/64)+','+floor(z/64);
    if(!cells.has(key))cells.set(key,[]);
    cells.get(key).push(x,z,.38+.62*portRand(831,i),portRand(832,i))
  }
  for(const [a,b,width,length] of w.paths){
    const v=width<length;
    for(const k of [-1,1])for(let i=0;i<max(width,length)*1.6;i++){
      const q=(portRand(624,id)-.5)*max(width,length),d=k*(min(width,length)*.5+.19+portRand(352,id)**2*4.8);
      tuft(a+(v?d:q),b+(v?q:d))
    }
  }
  for(const {x,z} of w.rooms)for(let i=0;i<260;i++){
    const a=tau*portRand(634,id),r=8+portRand(822,id)*12;
    tuft(x+cos(a)*r,z+sin(a)*r)
  }
  for(let i=0;i<1950;i++)tuft(180+(i%2?-1:1)*(30.2+portRand(10,i)**2*7),portRand(11,i)*640-320);
  const uniforms={...environment.lit.uniforms,reach:{value:44}};
  const m=own(new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    vertexShader:`
      uniform float reach,clock;
      attribute vec4 tuft;
      varying vec3 blade;
      void main(){
        float d=distance(cameraPosition,vec3(tuft.x,0.,tuft.y));
        float weight=(1.-smoothstep(.61*reach,reach,d))*tuft.z;
        vec3 p=vec3(tuft.x,-.018,tuft.y)+position*weight;
        p.x+=position.y*.29*sin(clock*1.35+tuft.x*1.9+tuft.y)*weight;
        blade=mix(vec3(.14,.205,.089),vec3(.66,.62,.32),tuft.w)*(.54+position.y*2.);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec3 blade;uniform vec4 frontWeather;
      void main(){gl_FragColor=vec4(blade*(1.-.6*frontWeather.z-.19*frontWeather.x)+frontWeather.w*.13,1.);}`
  }));
  const points=[],sectors=[];
  for(let i=0;i<7;i++){
    const a=i*2.4,c=cos(a),s=sin(a);
    points.push(c*.087+s*.044,0,s*.087-c*.044,c*.087-s*.044,0,s*.087+c*.044,c*.31,.146+portRand(817,i)*.128,s*.31)
  }
  const vertices=new T.Float32BufferAttribute(points,3);
  for(const data of cells.values()){
    const g=own(new T.InstancedBufferGeometry()),bounds=new T.Box3();
    g.setAttribute('position',vertices);
    const tuft=new T.InstancedBufferAttribute(new Float32Array(data),4).setUsage(T.DynamicDrawUsage);
    g.setAttribute('tuft',tuft);
    g.instanceCount=data.length/4;
    for(let i=0;i<data.length;i+=4)bounds.expandByPoint(new V(data[i],0,data[i+1]));
    const o=new T.Mesh(g,m);
    g.boundingSphere=bounds.expandByScalar(.5).getBoundingSphere(new T.Sphere());
    o.name='verge';scene.add(o);
    sectors.push({o,bounds,tuft,base:tuft.array.slice(),ids:Int32Array.from({length:g.instanceCount},(_,i)=>i)})
  }
  const blade=new T.Sphere(new V(),.62);
  return function update(aperture,frustum){
    const reach=uniforms.reach.value=pref.quality==='ultra'?64:pref.quality==='high'?51:35;
    for(const {o,bounds,tuft,base,ids} of sectors){
      const b=o.geometry.boundingSphere;
      o.visible=bounds.distanceToPoint(camera.position)<reach+12&&(!aperture||aperture(b.center.x,b.center.z,b.radius+1));
      if(!o.visible)continue;
      // Only compact the single-camera pass. A blade at maximum wind
      // and full size fits a .62 m sphere. A tuft beyond shader reach
      // degenerates to a single vertex. Preserve order and float32 UVs.
      const g=o.geometry,n=ids.length;
      if(!frustum){
        if(g.instanceCount!==n){
          tuft.array.set(base);
          for(let i=0;i<n;i++)ids[i]=i;
          g.instanceCount=n;dirtyStream(tuft,0,n*4)
        }
        continue
      }
      if(!frustum.intersectsSphere(b))continue;
      let k=0,first=n,end=0;
      for(let i=0,j=0;i<n;i++,j+=4){
        blade.center.set(base[j],0,base[j+1]);
        if(blade.center.distanceToSquared(camera.position)>(reach+1)**2||!frustum.intersectsSphere(blade))continue;
        if(ids[k]!==i){
          ids[k]=i;first=min(first,k);end=k+1;
          for(let t=0;t<4;t++)tuft.array[k*4+t]=base[j+t]
        }
        k++
      }
      g.instanceCount=k;dirtyStream(tuft,first*4,end*4)
    }
  }
}

// Irregular ridgelines sit beyond the square map, including the corners.
// Side strips are continuous at the join. The playable heightfield is untouched.
function outerRidges(w){
  const coords=[],colors=[],indices=[];
  for(let j=0;j<3;j++){
    const steps=244,offset=coords.length/3;
    for(let i=0;i<=steps;i++){
      const t=i%steps,a=t*tau/steps+1.61*j,c=cos(a),s=sin(a);
      const amp=.46+.225*sin(5*a+2*j)+.135*cos(13*a-j)+.18*portRand(722+j,t);
      const h=8+amp*(37+46*j);
      for(let l=0;l<4;l++){
        const r=(322+21*j+(9.2+3*j)*l+6*portRand(816+j,t+l))/max(abs(c),abs(s));
        coords.push(r*c,[-5,.22*h,.56*h,h][l],r*s);
        const shade=.62+.28*portRand(552+j,t+l)+.22*l;
        colors.push((.18+.044*j)*shade,(.27+.035*j)*shade,(.245+.062*j)*shade);
        const k=offset+4*i+l;
        if(i&&l)indices.push(k-5,k-1,k-4,k-4,k-1,k)
      }
    }
  }
  const g=w.own(new T.BufferGeometry());
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  const m=w.own(new T.ShaderMaterial({
    vertexColors:true,side:T.DoubleSide,uniforms:environment.lit.uniforms,
    vertexShader:`varying vec3 shade;varying vec3 p;uniform vec3 sun;
      void main(){p=position;shade=color*(.75+.53*abs(dot(normal,sun)));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:environment.lit.common+`
      varying vec3 shade,p;
      void main(){
        float d=distance(p,cameraPosition);
        vec3 haze=mix(vec3(.57,.68,.74),vec3(.12,.195,.27),night);
        float veil=clamp(.08+smoothstep(24.,498.,d)*.84+seaFog*.75-.00062*p.y,.08,.96);
        vec2 uv=vec2(p.x+.73*p.z-.36*p.y,p.y+.16*p.x-.21*p.z);
        vec3 grain=texture2D(wearB,uv*vec2(.018,.033)).rgb;
        float scree=texture2D(dust,uv*.066).r;
        float crest=smoothstep(66.,127.,p.y+27.*grain.b+12.*scree);
        vec3 rock=mix(shade,vec3(.71,.732,.72),crest*.73);
        rock*=.49+.85*grain.b+.51*scree;
        gl_FragColor=vec4(mix(grade(rock),haze+flash*.21,veil),1.);
      }`
  }));
  // This ring surrounds the entire island. Its bounding sphere alone
  // can never reject the ridges behind the viewer. Keep both windings
  // and restore the full strip for frames with a second camera.
  const filter=portIndexFilter(g,m);
  w.compact.push((volume,water)=>filter(water?null:volume));
  scene.add(new T.Mesh(g,m))
}

// Painted plates for stationary assets in the port. Reuse one sheet and
// one draw, including the tools hung above the covered service benches.
function dockPlates(){
  return plaqueBatch(o=>o,(cell,panel)=>{
    for(let i=0;i<16;i++)cell(i,c=>{
      const service=i>=12,works=i>=6&&i<12;
      c.fillStyle=service?'#23404a':works?'#893c22':'#1b3340';c.fillRect(0,0,512,256);
      c.fillStyle='#dfab45';c.fillRect(0,0,512,14);c.fillRect(0,235,512,21);
      c.fillStyle='#f1e7ca';
      c.font='bold 48px sans-serif';
      c.fillText(service?'B1    /    SERVICE':works?'PUMP   /   09':'SKB    •    CARGO',24,76,460);
      if(service){
        for(let j=0;j<11;j++){
          const x=38+j*44;
          c.strokeStyle='#e3daca';c.lineWidth=9;c.beginPath();c.arc(x,124,13,-.71,4.01);c.stroke();
          c.fillRect(x-4,132,8,79-j*3);c.fillStyle='#d59336';c.fillRect(x-9,168,18,41-j*2);c.fillStyle='#bdc6be'
        }
      }else{
        c.font='bold 83px monospace';c.fillText(works?'V - 0'+(i-5):'T'+(13+i)+' 0'+(71+i),18,178,463);
        for(let j=0;j<73;j++)c.fillRect(24+j*6,194,1+portRand(6841,j+i)*4,22)
      }
      for(let j=0;j<880;j++){
        c.fillStyle=j%3?'#77361174':'#24363880';
        const h=portRand(801,j);
        c.fillRect(portRand(393,j)*512,255-h*h*257,portRand(513,j)*9,1+portRand(331,j)*4)
      }
    });
    for(const k of [-1,1])for(let j=-1;j<=1;j++){
      const x=-40+k*(7+j*2),z=j*10,id=(k>0?3:0)+j+1;
      for(const s of [-1,1])panel(id,x,1.94,z+s*3.552,1.76,.88,s>0?0:PI);
      panel(id,x-k*2.61,2.02,z,2.7,1.35,-k*PI/2)
    }
    for(const j of [-1,1])for(const k of [-1,1]){
      const x=40+k*5,z=-70+j*5;
      for(const s of [-1,1]){
        panel(6+(k>0?2:0)+(j>0?1:0),x,.753,z+s*1.682,1.84,.92,s>0?0:PI);
        panel(10+(j>0?1:0),x+s*1.712,.753,z,1.84,.92,s*PI/2)
      }
    }
    for(const [i,x] of [-34,-28,-22].entries())panel(12+i,x,-1.93,-38.067,2.78,1.39,PI);
    for(const [i,x] of [32,48].entries())panel(i+4,x,1.97,-98.69,3.85,1.925)
  })
}


// A ground-floor shell is opaque from y=0 to the concrete slab. Side
// shutters are solid. Both doorways stay open for visibility, including
// closed doors. Work entirely with expanded bounds, never a centre ray.
function roomAperture(room,eye){
  const x=eye.x-room.x,z=eye.z-room.z;
  function through(sign,half,dx,dz,r){
    // A plane from the eye to each jamb. The support function of an
    // axis-aligned square of radius r is r*(|normal.x|+|normal.z|).
    const far=sign*dz,L=6-sign*z;
    if(far+r<5.72)return false;
    const left=-half-x,right=half-x,u=dx-x,v=far-sign*z;
    return L*u-left*v>=-r*(L+abs(left)) && L*u-right*v<=r*(L+abs(right))
  }
  return (cx,cz,r)=>{
    const dx=cx-room.x,dz=cz-room.z;
    if(abs(dx)<=8.45+r&&abs(dz)<=6.45+r)return true;
    return through(1,1.51,dx,dz,r)||through(-1,2.66,dx,dz,r)
  }
}

// Opaque instance batches can span the entire island. Compact visible
// transforms before upload. A reflection uses a second frustum so retain
// the full set by the channel. Casters are separate layer-1 objects.
function compactLandscape(batch,radius){
  const n=batch.count,base=batch.instanceMatrix.array.slice(),colors=batch.instanceColor.array.slice();
  const bounds=new T.Sphere(new V(),radius);
  const dst=batch.instanceMatrix.array,rgb=batch.instanceColor.array;
  batch.frustumCulled=false;
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
  batch.instanceColor.setUsage(T.DynamicDrawUsage);
  const previous=new Int32Array(n).fill(-1);
  return (frustum,water,aperture)=>{
    let k=0,first=n,end=0;
    for(let i=0;i<n;i++){
      bounds.center.fromArray(base,i*16+12);
      if(!water&&!frustum.intersectsSphere(bounds))continue;
      if(aperture&&!aperture(bounds.center.x,bounds.center.z,radius))continue;
      if(previous[k]!==i){
        previous[k]=i;first=min(first,k);end=k+1;
        for(let j=0;j<16;j++)dst[16*k+j]=base[16*i+j];
        for(let j=0;j<3;j++)rgb[3*k+j]=colors[3*i+j]
      }
      k++
    }
    batch.count=k;
    dirtyStream(batch.instanceMatrix,first*16,end*16);
    dirtyStream(batch.instanceColor,first*3,end*3)
  }
}

// An instanced two-triangle plane pays the per-instance setup cost even
// when a tree covers only a handful of samples. Keep the same GLSL
// multiplication, float32 matrices, material, UVs and primitive order,
// but make the needles an indexed stream with immutable vertex inputs.
function indexedNeedles(source,own){
  const n=source.count,g=own(new T.BufferGeometry()),a=source.geometry;
  const size=a.attributes.position.count,step=a.index.count;
  function duplicate(name,attr,divisor){
    const w=attr.itemSize,values=new Float32Array(w*n*size);
    for(let i=0;i<n;i++)for(let j=0;j<size;j++){
      const start=(divisor?i:j)*w;
      for(let k=0;k<w;k++)values[(i*size+j)*w+k]=attr.array[start+k]
    }
    g.setAttribute(name,new T.BufferAttribute(values,w))
  }
  for(const k of ['position','normal','uv'])duplicate(k,a.attributes[k],false);
  duplicate('instanceMatrix',source.instanceMatrix,true);
  duplicate('instanceColor',source.instanceColor,true);
  const mat=source.material;
  mat.defines={...mat.defines,USE_INSTANCING:1,USE_INSTANCING_COLOR:1};
  // Three sets USE_COLOR only in the fragment prelude for instance colors.
  mat.onBeforeCompile=shader=>{shader.fragmentShader='#define USE_COLOR\n'+shader.fragmentShader};
  const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;scene.add(mesh);
  const ids=new Uint16Array(step*n),previous=new Int32Array(n).fill(-1);
  const index=new T.BufferAttribute(ids,1).setUsage(T.DynamicDrawUsage);
  g.setIndex(index);
  const bounds=new T.Sphere(new V(),10);
  return (frustum,water)=>{
    let count=0,first=n,last=0;
    for(let i=0;i<n;i++){
      bounds.center.fromArray(source.instanceMatrix.array,16*i+12);
      if(!water&&!frustum.intersectsSphere(bounds))continue;
      if(previous[count]!==i){
        previous[count]=i;
        first=min(count,first);last=count+1;
        for(let k=0;k<step;k++)ids[count*step+k]=size*i+a.index.array[k]
      }
      count++
    }
    g.setDrawRange(0,count*step);dirtyStream(index,first*step,last*step)
  }
}
