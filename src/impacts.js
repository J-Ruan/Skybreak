// Surface effects use one local atlas. Simulation never consumes gameplay RNG.
window.makeImpacts=function(scene){
  const surfaces9=[];
  const T=THREE,V=T.Vector3,pi=Math.PI;
  let seed=531;
  const random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const signed=()=>random()*2-1;
  const page=document.createElement('canvas'),size=128;
  page.width=size*4;page.height=size*2;
  const c=page.getContext('2d');
  function tile(i,paint){
    c.save();c.translate((i%4+.5)*size,(Math.floor(i/4)+.5)*size);
    c.beginPath();c.rect(-61,-61,122,122);c.clip();paint();c.restore()
  }
  function glow(x,y,r,stops){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    for(const [t,color] of stops)g.addColorStop(t,color);
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  // A rough silhouette shared by the lip and core leaves thin edges of exposed material.
  function stamp(light,mid,stretch){
    c.scale(.96/stretch,.96);
    glow(0,0,60,[[0,'#0a1117ed'],[.41,'#13171eb0'],[1,'#161a2000']]);
    const path=new Path2D();
    for(let j=0;j<50;j++){
      const a=j*pi/25,r=23+signed()*3+3*Math.sin(a*5);
      path.lineTo(Math.cos(a)*r,Math.sin(a)*r)
    }
    path.closePath();
    for(let j=0;j<95;j++){
      c.rotate(2.4);const d=21+random()**2*26;
      c.fillStyle=j%3===0?'#0d1013af':j%3===1?mid:light;
      c.globalAlpha=.22+random()*.62;
      c.fillRect(d,-1,2+9*random()**3,1+random()*2.2)
    }
    c.globalAlpha=1;
    for(let j=0;j<3;j++){
      c.save();const s=[1.2,1,.81][j];c.scale(s,s);
      const g=c.createLinearGradient(-12,-20,12,20);
      g.addColorStop(0,[mid,light,'#0b0f13'][j]);g.addColorStop(1,[light,mid,'#292728'][j]);
      c.fillStyle=g;c.fill(path);c.restore()
    }
    glow(0,-2,23,[[0,'#040609'],[.55,'#0d1115'],[1,'#11121400']])
  }
  // Keep fractures baked into the existing atlas. No extra quads or draws.
  function fissures(wood){
    for(let i=0;i<(wood?13:8);i++){
      c.save();c.rotate(wood?(i%2)*pi:i*2.4);
      const x=wood?signed()*14:0;
      c.beginPath();c.moveTo(x,16);
      c.lineTo(x+signed()*3,29);c.lineTo(x+signed()*(wood?2:10),38);
      c.lineTo(x+signed()*(wood?3:12),43+random()*16);
      c.lineWidth=wood?3:2.7;c.strokeStyle=wood?'#ffe0a59a':'#eedcb169';c.stroke();
      c.lineWidth=wood?1.7:1.3;c.strokeStyle='#100e0cdd';c.stroke();c.restore()
    }
  }
  tile(0,()=>{
    stamp('#dae0e0','#616b75',1);
    c.lineWidth=2;c.strokeStyle='#fff6dccc';c.beginPath();c.arc(0,0,25,.3,1.48);c.stroke()
  });
  tile(1,()=>{stamp('#ffdc9e','#976944',1.65);fissures(true)});
  tile(2,()=>{stamp('#c9c0ab','#807969',1.1);fissures(false)});
  tile(3,()=>stamp('#9db3c6','#484e54',1));
  tile(4,()=>{
    const g=c.createLinearGradient(0,-60,0,60);
    g.addColorStop(0,'#ff9b3a00');g.addColorStop(.82,'#fff3bff3');g.addColorStop(1,'#ffffffe7');
    c.fillStyle=g;c.beginPath();c.moveTo(0,-60);c.lineTo(-23,57);c.lineTo(24,57);c.closePath();c.fill();
    glow(0,47,16,[[0,'#fff'],[1,'#fff0']])
  });
  tile(5,()=>{
    glow(0,0,62,[[0,'#fff'],[.11,'#fffacb'],[.25,'#ffc48cca'],[.45,'#ff94545f'],[1,'#ff662100']]);
    for(let j=0;j<26;j++){
      c.rotate(2.4);c.fillStyle='#fff6';c.fillRect(0,-.35,12+random()**3*47,.7)
    }
  });
  tile(6,()=>{
    for(let j=0;j<320;j++){
      const a=j*2.4,r=42*random()**.8;
      glow(Math.cos(a)*r,Math.sin(a)*r,3+random()*18,[[0,'#ffffff44'],[1,'#fff0']])
    }
  });
  tile(7,()=>{
    c.fillStyle='#f0efda';c.beginPath();c.moveTo(-47,-24);c.lineTo(-13,-53);c.lineTo(47,2);c.lineTo(8,57);c.closePath();c.fill();
    c.fillStyle='#666a74';c.beginPath();c.moveTo(-47,-24);c.lineTo(4,-2);c.lineTo(8,57);c.closePath();c.fill()
  });
  const atlas=new T.CanvasTexture(page);atlas.anisotropy=2;
  const square=new T.PlaneGeometry(1,1);
  // Geometry is either oriented on a wall, facing the camera or aligned to a flying fragment.
  function batch(limit,kind,order){
    const geo=new T.InstancedBufferGeometry();
    geo.setIndex(square.index);geo.setAttribute('position',square.attributes.position);
    const attr=(name,n)=>{
      const a=new T.InstancedBufferAttribute(new Float32Array(n*limit),n);
      a.setUsage(T.DynamicDrawUsage);geo.setAttribute(name,a);return a
    };
    const centers=attr('atTile',4),across=attr('axisX',3),along=attr('axisY',3),rgba=attr('pigment',4);
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,
      blending:kind===2?T.AdditiveBlending:T.NormalBlending,
      uniforms:{atlas:{value:atlas}},
      vertexShader:`
        attribute vec4 atTile,pigment;
        attribute vec3 axisX,axisY;
        varying vec2 tex;
        varying vec4 shade;
        void main(){
          vec4 p=modelViewMatrix*vec4(atTile.xyz,1.);
          float index=atTile.w;
          tex=vec2(mod(index,4.),1.-floor(index*.25))*.5*vec2(.5,1.)+(position.xy+.5)*vec2(.25,.5);
          shade=pigment;
          if(index<4.){
            p+=modelViewMatrix*vec4(axisX*position.x+axisY*position.y,0.);
          }else if(index==4.){
            vec2 span=(modelViewMatrix*vec4(axisY,0.)).xy;
            vec2 dir=span/max(length(span),.0001);
            p.xy+=vec2(dir.y,-dir.x)*axisX.x*position.x+span*(position.y-.42);
          }else{
            p.xy+=axisX.xy*position.x+axisY.xy*position.y;
          }
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying vec2 tex;
        varying vec4 shade;
        uniform sampler2D atlas;
        void main(){gl_FragColor=texture2D(atlas,tex)*shade;}
      `
    });
    mat.forceSinglePass=true;
    const mesh=new T.Mesh(geo,mat);mesh.visible=false;mesh.frustumCulled=false;
    mesh.renderOrder=order;scene.add(mesh);surfaces9.push(mesh);
    const slots=Array.from({length:limit},()=>({pos:new V(),v:new V(),u:new V(),w:new V(),ttl:0}));
    let cursor=0;
    function spawn(id,at,normal,tint,scale,life,alpha){
      const a=slots[cursor++%limit];
      a.base=id>3?floorHeight(at,0):0;
      a.pos.copy(at).addScaledVector(normal,id===3?.008:id<4?.024:.065);
      a.v.set(0,0,0);a.id=id;a.tint=tint;a.scale=scale;a.ttl=a.life=life;
      a.aspect=1;a.alpha=alpha;a.angle=random()*pi*2;a.spin=signed();a.bounced=false;
      return a
    }
    function tick(dt){
      let n=0;
      for(const a of slots){
        if(a.ttl<=0)continue;
        const {id,pos,v,u,w,scale,tint}=a;
        const k=Math.max(0,a.ttl/a.life),age=1-k;
        let alpha=a.alpha;
        if(id<4){
          alpha*=Math.min(1,a.ttl*2)
        }else{
          if(id!==5){
            v.y+=dt*(id===6?.92:-11.2);
            if(id===6)v.multiplyScalar(Math.exp(-3.4*dt));
            pos.addScaledVector(v,dt);
            if(pos.y<a.base+.013&&id!==6){
              if(a.bounced){a.ttl=0;continue}
              a.bounced=true;pos.y=a.base+.015;v.y=Math.abs(v.y)*.36;v.multiplyScalar(.77)
            }
          }
          if(id===4){
            u.set(scale*(.3+.7*k),0,0);
            w.copy(v).multiplyScalar(.012+.042*k);
            alpha*=Math.min(1,k*2.5)
          }else{
            const size=id===5?scale*(1+.7*age):id===6?scale*(.24+Math.sqrt(age)):scale;
            const theta=a.angle+age*a.spin*(id===7?11:.74);
            const x=Math.cos(theta)*size,y=Math.sin(theta)*size;
            const stretch=id===7?.3+.7*Math.abs(Math.cos(age*9)):1;
            u.set(x*stretch*a.aspect,y*stretch*a.aspect,0);w.set(-y,x,0);
            alpha*=id===5?k*k:id===6?k**1.8:Math.min(1,k*4)
          }
        }
        centers.setXYZW(n,pos.x,pos.y,pos.z,id);
        across.setXYZ(n,u.x,u.y,u.z);along.setXYZ(n,w.x,w.y,w.z);
        rgba.setXYZW(n,tint[0],tint[1],tint[2],alpha);n++;a.ttl-=dt
      }
      geo.instanceCount=n;mesh.visible=n>0;
      if(n){
        dirtyStream(centers,0,n*4);dirtyStream(across,0,n*3);
        dirtyStream(along,0,n*3);dirtyStream(rgba,0,n*4)
      }
    }
    function clear(){for(const a of slots)a.ttl=0;mesh.visible=false;geo.instanceCount=0}
    return {spawn,tick,clear}
  }
  const marks=batch(100,0,1),fragments=batch(112,1,2),fog=batch(56,1,3),flames=batch(196,2,4);
  const pools=[marks,fragments,fog,flames];
  const palette={
    steel:[.56,.60,.66],wood:[.8,.6,.36],concrete:[.72,.67,.59],deck:[.56,.67,.72],
    armor:[.47,.54,.58],cloth:[.47,.44,.37],glass:[.72,.94,1]
  };
  const white=[1,1,1],gold=[1,.76,.47],ember=[1,.48,.23],cold=[.61,.86,1];
  const up=new V(0,1,0),right=new V(1,0,0),n=new V(),u=new V(),v=new V();
  function hit(point,normal,material,strength=1,stampable=true,dir=null){
    n.copy(normal);
    if(!n.lengthSq())n.copy(up);else n.normalize();
    u.crossVectors(Math.abs(n.y)>.86?right:up,n).normalize();v.crossVectors(n,u);
    const tint=palette[material]||palette.steel;
    const id=['steel','wood','concrete','deck'].indexOf(material);
    const armor=material==='armor',metal=material==='steel'||armor;
    const wood=material==='wood',dust=material==='concrete';
    const glass=material==='glass',cloth=material==='cloth',wet=material==='deck';
    const scale=Math.min(1.5,Math.max(.6,Math.sqrt(strength)));
    // Stretch grazing gouges along the direction projected onto the face.
    const glance=dir?1-Math.min(1,Math.abs(dir.dot(n))):0;
    if(stampable&&id>=0){
      const d=(.153+.05*random())*scale*(dust?1.38:wood?1.24:1);
      const stamp=marks.spawn(id,point,n,white,d,17+random()*6,.965);
      const x=Math.cos(stamp.angle)*d,y=Math.sin(stamp.angle)*d;
      stamp.u.copy(u).multiplyScalar(x).addScaledVector(v,y);
      stamp.w.copy(v).multiplyScalar(x).addScaledVector(u,-y);
      if(glance>.12&&metal){
        stamp.w.copy(dir).addScaledVector(n,-dir.dot(n)).normalize();
        stamp.u.crossVectors(stamp.w,n).multiplyScalar(d);
        stamp.w.multiplyScalar(d*(1+1.25*glance))
      }
    }
    function scatter(a,forward,lateral){
      const theta=pi*2*random(),r=lateral*(.36+.64*random());
      a.v.copy(n).multiplyScalar(forward*(.35+.65*random()));
      a.v.addScaledVector(u,Math.cos(theta)*r).addScaledVector(v,Math.sin(theta)*r)
    }
    if(!cloth){
      flames.spawn(5,point,n,glass||armor?cold:gold,(armor?.41:metal?.62:.26)*scale,metal?.057:.043,metal?.96:.44);
      const count=armor?5:metal?10:wet?6:glass?4:0;
      for(let j=0;j<Math.round(count*scale);j++){
        const a=flames.spawn(4,point,n,glass||wet||armor?cold:random()<.45?gold:ember,(.015+random()*.022)*scale,.11+random()*.19,.92);
        scatter(a,wet?3.4:4.1,wet?1.95:armor?3.5:6.7);if(wet)a.v.y+=2.3;
        if(glance>.12&&metal)a.v.addScaledVector(dir,glance*6).addScaledVector(n,glance*6*(1-glance))
      }
    }
    const chips=glass?13:cloth?4:wood?9:metal||wet?3:7;
    for(let j=0;j<Math.round(chips*scale);j++){
      const a=fragments.spawn(7,point,n,tint,(.021+random()*.044)*scale,.2+random()*.31,glass?.74:1);
      a.aspect=wood?3.4:glass?1.78:cloth?.43:1;
      scatter(a,wood?3.3:2.1,cloth?1.95:3.65)
    }
    for(let j=0;j<(metal||cloth||glass?2:4);j++){
      const a=fog.spawn(6,point,n,tint,(.38+random()*.48)*scale*(dust?1.48:cloth?.72:1),.24+random()*.31,metal||glass?.23:dust?.62:.44);
      scatter(a,1.45,1.55);a.v.y+=.42
    }
  }
  return {move:target=>target.add(...surfaces9),hit,tick(dt){for(const pool of pools)pool.tick(dt)},clear(){for(const pool of pools)pool.clear()}}
};
