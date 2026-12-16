// Cloudport 07. Static scenery is baked together by material.
const T=THREE,V=T.Vector3,{PI,sin,cos,abs,sqrt,exp,atan2,hypot,min,max,floor,ceil,round,random}=Math;
const tau=PI*2,clamp=(x,l=0,h=1)=>min(h,max(l,x)),mix=(a,b,x)=>a+(b-a)*x;
const ice=0xe6effc,grey=0x94aabe,steel=0x476580,slate=0x223550,dusk=0x111e31,
      fire=0xff5613,teal=0x17edfa,yellow=0xffbc0a;
function canvasMap(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  fn(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const walls=[];
const edge=26;
function city(scene){
  let seed=9981;
  const rand=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const pick=a=>a[floor(rand()*a.length)];
  const cube=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,0);
  const unit=new V(0,1,0),q=new T.Quaternion(),col=new T.Color(),v=new V(),m=new T.Matrix4(),n=new T.Matrix3();
  const white=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  let pos=[],norm=[],colors=[],index=[];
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
      v.fromBufferAttribute(no,i).applyNormalMatrix(n);norm.push(v.x,v.y,v.z)
    }
    const idx=geom.index;
    if(idx)for(let i=0;i<idx.count;i++)index.push(idx.array[i]+start);
    else for(let i=0;i<p.count;i++)index.push(i+start)
  }
  function bake(parent=scene,material=white){
    if(!pos.length)return;
    const g=new T.BufferGeometry();
    for(const [key,a] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(a,3));
    g.setIndex(index);const mesh=new T.Mesh(g,material);parent.add(mesh);
    pos=[];norm=[];colors=[];index=[];return mesh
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
      a.fillStyle=bg;a.fillRect(0,0,W,H);a.fillStyle=fg;a.textAlign='center';a.font='italic 154px Russo';a.fillText(str,W/2,150,463);
    })});
    const g=new T.Mesh(new T.PlaneGeometry(w,h),signs[k]);g.position.set(x,y,z);g.rotation.y=rot;scene.add(g)
  }
  const hemi=new T.HemisphereLight(0xd7ebff,0xe4cccd,1.96);
  const sun=new T.DirectionalLight(0xfff6df,2.24);sun.position.set(-7,11,-5);scene.add(hemi,sun);
  scene.fog=new T.FogExp2(0xbfe3ff,.0077);
  const t=new T.Texture(document.querySelector('#backdrop'));
  t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.needsUpdate=true;
  const sky=new T.Mesh(new T.SphereGeometry(380,40,20),new T.ShaderMaterial({
    uniforms:{clouds:{value:t}},depthWrite:false,side:T.BackSide,
    vertexShader:'varying vec3 point;void main(){point=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 point; uniform sampler2D clouds;
    void main(){
      vec3 d=normalize(point);
      vec2 uv=vec2(.31+atan(d.x,-d.z)/3.14159,.489+.56*asin(d.y));
      vec3 sky=texture2D(clouds,uv).rgb;
      sky=mix(sky,vec3(.037,.21,.68),smoothstep(.56,.99,d.y));
      gl_FragColor=vec4(sky,1.);
    }`
  }));sky.renderOrder=-10;scene.add(sky);
  // Distant cloud islands with residential spires, landscaping and sky bridges.
  function island(x,z,y,r){
    pipe(x,y-21,z,r*.16,39,steel,1.22);
    pipe(x,y-5,z,r*.27,6,slate,3.24);
    pipe(x,y-2.1,z,r,2,grey,1.06,24);
    pipe(x,y-.7,z,r*1.07,1.25,ice,1,24);
    pipe(x,y,z,r,.45,0x61997d,1,24);
    for(let i=0;i<24;i++){
      const a=i/24*tau;
      const xx=x+r*.9*cos(a),zz=z+r*.9*sin(a);
      part(sphere,xx,y+.72,zz,1.85,1.5,1.75,pick([0x237d72,0x539a41,0x67b154]))
    }
    for(let j=0;j<7;j++){
      const xx=x+(j?cos(j*1.047)*r*.57:0),zz=z+(j?sin(j*1.047)*r*.57:0);
      const w=j?r*(.14+rand()*.14):r*.34,h=(j?rand()*r*1.7+.33*r:2.3*r+rand()*r)*.93;
      const c=pick([0x4786ae,0x175a8f,0x97bfd6,0x3b709f]);
      box(xx,y+h/2,zz,w,h,w,c);
      for(let l of [-1,1]){
        box(xx+l*w*.536,y+h*.52,zz,.16,h*.89,w*.52,c);
        box(xx+l*w*.576,y+h*.6,zz,.045,.072*h,w*.45,ice)
      }
      for(let side of [-1,1]){
        box(xx+side*w*.48,y+h*.49,zz,w*.19,h*.98,w*1.06,ice);
        box(xx,y+h*.5,zz+side*w*.486,w*.5,h,w*.08,ice)
      }
      for(let k=0;k<h-2;k+=3.3)box(xx,y+k,zz,w*1.19,.25,w*1.14,grey);
      if(j%3===0)box(xx,y+h*.88,zz,w*1.22,.65,w*1.18,fire);
      box(xx,y+h,zz,w*.92,.8,w,ice);box(xx,y+h+1,zz,w*.64,2,w*.56,grey);
      if(h>r*1.55){
        box(xx,y+h+3,zz,w*.2,5,w*.22,ice);box(xx,y+h+7,zz,.23,6,.24,steel);
        box(xx,y+h+10,zz,.43,.9,.48,fire)
      }
    }
  }
  for(let i=0;i<13;i++){
    let a=i*tau/13+.205,r=87+rand()*56;
    island(sin(a)*r,-cos(a)*r,-10-rand()*19,11+rand()*12)
  }
  for(let k of [-1,1]){
    island(k*53,3,-17,13);
    island(k*47,-54,-12,k<0?17:11);
    beam([k*47,-10,-54],[k*87,8,-122],2.8,ice);
    beam([k*47,-8.9,-54],[k*87,9.1,-122],.82,steel)
  }
  bake();
  // Giant rotating turbine crowns the skyline beyond the northern gate.
  const rotor=new T.Group();rotor.position.set(3,13,-70);scene.add(rotor);
  for(let j=0;j<40;j++){
    const a=j*tau/40;
    box(12*sin(a),12*cos(a),0,1.91,1.32,2,j%10<2?fire:ice,turn(-a));
    box(11.19*sin(a),11.19*cos(a),.9,1.69,.6,1.56,slate,turn(-a));
    box(10.97*sin(a),10.97*cos(a),1.75,1.57,.16,.19,teal,turn(-a));
    if(j%5===0)box(12*sin(a),12*cos(a),.35,.55,2.75,2.38,steel,turn(-a))
  }
  bake(rotor);
  for(let side of [-1,1]){
    beam([3+side*3,-23,-70],[3+side*10.2,6,-70],2.38,ice,3.7);
    beam([3+side*6,-22,-70],[3+side*9,3,-70],.75,fire)
  }
  // Outer deck, rails, pylons and service gantries.
  for(let k of [-1,1]){
    for(let j=0;j<2;j++){
      function rail(x,y,z,w,h,d,c){if(j)box(z,y,x,d,h,w,c);else box(x,y,z,w,h,d,c)}
      rail(0,.15,k*26.54,54,.3,.85,slate);
      rail(0,.9,k*26.54,54,.098,.12,ice);
      rail(0,.58,k*26.54,54,.06,.09,steel);
      for(let i=-26;i<=26;i+=2){
        rail(i,.55,k*26.54,.1,.95,.12,steel);
        if(i%6===0)rail(i,.86,k*26.54,.44,.13,.18,fire)
      }
    }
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
      label(x,5,z-far*1.825,3.1,1.36,far===1?'S-2':'N-1','#ff5813','#fff',far===1?PI:0)
    }
    let x=k*28;
    box(x,2.65,0,3,5.3,13,slate);box(x,5.63,0,4,.65,15,ice);box(x,6,0,4.3,.15,15,fire);
    box(x,3,0,3.3,2.4,10,steel);
    for(let z of [-5,5]){
      box(x,4.3,z,3.75,8.6,1.65,grey);box(x,7.7,z,3.85,1.12,1.72,fire);
      box(x,8.7,z,3,.72,1.42,slate)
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
    box(0,6.58,z,14.8,.62,2.15,ice);box(0,6.94,z,14.8,.11,2.16,fire);
    box(0,6.19,z,13,.25,1.66,slate);box(0,6.02,z,9,.1,.4,teal);
    label(0,6.55,z-Math.sign(z)*1.09,4.3,.62,'PORT    /    07','#233851','#fff',z<0?0:PI)
  }
  bake();
  // Cargo shells and power modules. Shared dimensions drive the collisions.
  function crate(x,z,w,d,h,c){
    walls.push({x,z,w:w*.5,d:d*.5,h});
    box(x,h/2,z,w-.08,h,d-.08,slate);
    box(x,h*.52,z,w,h*.74,d,c);
    box(x,h-.07,z,w+.025,.14,d+.025,ice);
    box(x,.115,z,w+.025,.23,d+.025,steel);
    for(let k of [-1,1]){
      for(let j of [-1,1]){
        box(x+k*(w/2-.21),h/2,z+j*(d/2-.18),.52,h+.04,.46,slate);
        box(x+k*(w/2-.21),h*.72,z+j*(d/2-.18),.54,.22,.48,ice)
      }
      const a=z+k*(d*.5+.016),b=x+k*(w*.5+.016);
      for(let j of [-1,1]){
        box(x+j*w*.265,h*.48,a,.135,h*.72,.055,steel);
        box(b,h*.49,z+j*d*.263,.055,h*.72,.135,steel);
      }
      box(x,h*.67,a,w*.3,.19,.054,slate);
      box(b,h*.68,z,.054,.16,d*.32,slate);
      box(x-.17,h*.67,a+k*.035,w*.12,.072,.042,0x68e6fa);
      for(let i=-1;i<=1;i++){
        box(x+.27*i,h*.34,a,.12,.27,.04,ice,turn(-.53));
        box(b,h*.36,z+.27*i,.04,.12,.22,ice)
      }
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
  crate(-3.2,-15,4.2,2.11,1.34,fire);
  crate(3,18.8,4.3,1.92,1.41,steel);
  bake();
  // AO and shadows are painted together on the deck texture, including in low quality.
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
    rect(-27,-27,54,54,'#637789');
    for(let i=-9;i<9;i++)for(let j=-9;j<9;j++){
      const x=i*3,z=j*3;
      rect(x+.016,z+.016,2.968,2.968,abs(i+.5)>7||abs(j+.5)>7?'#8497a9':pick(['#becbd3','#becbd3','#c4ced6','#bcc6cf','#c6d1dc']));
      rect(x+.03,z+.03,2.94,.034,'#fff9');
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
    ring(6.6,.16,'#fff');ring(6.04,.64,'#ff6716');ring(5.51,.1,'#ff6716');ring(4.45,.06,'white');
    for(let i=0;i<72;i++){
      a.rotate(tau/72);
      rect(-.06,6.72,.12,i%6?.21:.49,'#fff')
    }
    letters('07',0,1.39,5.12,'#fff');
    letters('S K Y B R E A K',0,2.4,.56,'#47627b');
    for(let i=0;i<32000;i++)rect(rand()*54-27,rand()*54-27,rand()*.065,.022,i%2?'#273b4c20':'#ffffff30');
    for(const {x,z,w,d,h} of walls){
      const l=x-w,r=x+w,t=z-d,b=z+d;
      a.shadowColor='#0d254abd';a.shadowBlur=16;rect(l,t,2*w,2*d,'#334861');
      a.shadowBlur=0;
      const dx=.64*h,dz=.45*h;
      a.fillStyle='#17356b58';a.beginPath();
      for(let p of [[l,t],[r,t],[r+dx,t+dz],[r+dx,b+dz],[l+dx,b+dz],[l,b]])a.lineTo(...p);
      a.fill()
    }
  });
  const plane=new T.Mesh(new T.PlaneGeometry(54,54),new T.MeshBasicMaterial({map:deck}));
  plane.rotation.x=-PI/2;scene.add(plane);
  const fleet=[];
  for(let i=0;i<5;i++){
    const m=new T.Group();scene.add(m);
    box(0,0,0,4,.93,1.28,ice);box(.34,.65,0,1.75,.43,1.25,steel);
    for(let k of [-1,1]){
      beam([0,0,0],[-1.6,.3,k*2.58],.27,grey,.65);
      box(-1.55,.4,k*2,2,.41,.46,fire);
      box(-4.9,.45,k*2,4.68,.062,.076,ice)
    }
    bake(m);fleet.push(m)
  }
  return (time,eye)=>{
    sky.position.copy(eye);rotor.rotation.z=-time*.094;
    for(let i=0;i<fleet.length;i++){
      const a=time*.067+i*2.53;
      fleet[i].position.set(sin(a)*73,19+sin(i*9)*10+sin(time*.6+i),cos(a)*73);
      fleet[i].rotation.y=a
    }
  }
}
