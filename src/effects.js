// Soft-core sparks and incandescent plasma are drawn in world space. A few
// shared texture atlases keep their edges smooth even very close to the lens.
function makeVFX(){
  let seed=433;
  const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function glowMap(stops,spikes=false){
    return canvasMap(256,256,a=>{
      a.translate(128,128);
      let g=a.createRadialGradient(0,0,0,0,0,128);
      stops.forEach(([k,c])=>g.addColorStop(k,c));
      a.fillStyle=g;a.fillRect(-128,-128,256,256);
      if(!spikes)return;
      a.globalCompositeOperation='lighter';
      for(let i=0;i<48;i++){
        const len=38+noise()*75;
        a.rotate(2.404);
        let s=a.createLinearGradient(0,0,len,0);
        s.addColorStop(0,'#fff');s.addColorStop(.2,'#ff7a2855');s.addColorStop(1,'#ff420000');
        a.fillStyle=s;a.fillRect(0,0,len,.45+noise())
      }
    })
  }
  // Only combat smoke uses this softly eroded density map. Light and
  // shade are baked once and the layers rotate independently in fieldTick.
  function smokeMap(a,w,h){
    const image=a.createImageData(w,h),pixels=image.data;
    const grid=(x,y)=>portRand(7383,x+y*397);
    function sample(x,y){
      const i=floor(x),j=floor(y),u=x-i,v=y-j;
      const s=u*u*(3-2*u),t=v*v*(3-2*v);
      return mix(mix(grid(i,j),grid(i+1,j),s),mix(grid(i,j+1),grid(i+1,j+1),s),t)
    }
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const x=i/w,y=j/h,k=(j*w+i)*4;
      let n=0;
      for(let f=4,weight=.48;f<=128;f*=2,weight*=.53)n+=weight*sample(x*f,y*f);
      const alpha=clamp((.45-hypot(x-.5,y-.5)+(n-.48)*.29)*5);
      const v=clamp(92+200*n+42*(1-y),90,250);
      pixels[k]=v;pixels[k+1]=v+4;pixels[k+2]=v+8;pixels[k+3]=alpha*(155+110*n)
    }
    a.putImageData(image,0,0)
  }
  const maps={
    screen:canvasMap(192,192,smokeMap),
    plasma:glowMap([[0,'#fff'],[.068,'#fffde2'],[.11,'#ffb886'],[.169,'#ff3320'],[.22,'#ff0022d8'],[.36,'#ff002083'],[.61,'#ff00283c'],[1,'#ff020000']]),
    burst:glowMap([[0,'#fff'],[.15,'#fff1a4'],[.25,'#ff9e3add'],[.5,'#ff471261'],[1,'#ff321100']],true),
    lamp:glowMap([[0,'#fff'],[.1,'#fffd'],[.24,'#fff8'],[.58,'#fff2'],[1,'#fff0']]),
    steam:canvasMap(192,192,a=>{
      for(let i=0;i<240;i++){
        let x=96+(noise()+noise()+noise()-1.5)*45,y=96+(noise()+noise()+noise()-1.5)*42;
        let g=a.createRadialGradient(x,y,0,x,y,13+noise()*21);
        g.addColorStop(0,'#ffffff29');g.addColorStop(1,'#ffffff00');
        a.fillStyle=g;a.fillRect(x-36,y-36,72,72)
      }
    })
  };
  function sprite(key,color,alpha=1){
    const m=new T.Sprite(new T.SpriteMaterial({map:maps[key],color,opacity:alpha,
      transparent:true,blending:key==='steam'||key==='screen'?T.NormalBlending:T.AdditiveBlending,depthWrite:false}));
    return m
  }
  function cell(){
    const core=new T.Group();
    const steel=new T.MeshStandardMaterial({color:0x3a4246,roughness:.38,metalness:.76});
    const pearl=new T.MeshStandardMaterial({color:0xdae4e0,roughness:.46,metalness:.26});
    const glass=new T.MeshBasicMaterial({color:0x05817d}),mint=new T.MeshBasicMaterial({color:0x60ffd4});
    function part(geo,m,x,y,z){
      const o=new T.Mesh(geo,m);core.add(o);o.position.set(x,y,z);return o
    }
    part(new T.CylinderGeometry(.341,.341,.86,8),steel,0,0,0).rotation.y=PI/8;
    part(new T.BoxGeometry(.58,.67,.32),glass,0,0,.176);
    for(let i of [-1,1]){
      part(new T.CylinderGeometry(.422,.422,.16,12),pearl,0,i*.426,0);
      part(new T.CylinderGeometry(.373,.373,.046,12),mint,0,i*.31,0);
      part(new T.BoxGeometry(.075,.72,.115),steel,i*.301,0,.297);
      part(new T.BoxGeometry(.132,.46,.025),mint,0,0,.355).rotation.z=i<0?0:PI/2
    }
    const flare=sprite('lamp',0x05ffbe,.5);
    flare.position.z=.398;flare.scale.setScalar(1.58);core.add(flare);return core
  }
  function mount(){
    const root=new T.Group();
    const base=new T.Mesh(new T.CylinderGeometry(.54,.73,.13,12),new T.MeshLambertMaterial({color:0x303942}));
    root.add(base);
    const diode=new T.Mesh(new T.RingGeometry(.366,.46,30),new T.MeshBasicMaterial({color:0x00f9b9}));
    diode.rotation.x=-PI/2;diode.position.y=.07;root.add(diode);
    const haze=sprite('lamp',0x13ffce,.44);haze.scale.set(1.53,.25,1);haze.position.y=.116;root.add(haze);
    return root
  }
  const plumes=[];
  for(let x of [-27.4,27.4])for(let z of [-9,14]){
    for(let i=0;i<4;i++){
      const fog=sprite('steam',0xcbd8d9);
      plumes.push({fog,x,z,n:i*.25+noise()*.07});scene.add(fog)
    }
  }
  function atmosphere(t){
    for(let {fog,x,z,n} of plumes){
      const f=(t*.135+n)%1;
      fog.visible=!low||pref.quality==='high'||pref.quality==='ultra';
      fog.position.set(x+f*1.1,1.3+f*6.3,z+f*8);
      fog.scale.setScalar(2+f*9);
      fog.material.rotation=f+n*tau;
      fog.material.opacity=.28*sin(f*PI)
    }
  }
  // One retained stream for the active vehicle. Wheel spray is tied to
  // simulation time and speed, and never participates in the hit system.
  const points=new Float32Array(4*12*6),g=sceneryObjects(()=>new T.BufferGeometry());
  g.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
  const mist=sceneryObjects(()=>new T.LineSegments(g,new T.LineBasicMaterial({transparent:true,depthWrite:false,color:0xc6e3ec})));
  mist.frustumCulled=false;mist.name='tyre-spray';
  function spray(c){
    const v=s.driver;
    if(!v||abs(v.speed)<1.7||c.wet<.12||climate.roof(v.center)){mist.removeFromParent();return}
    if(mist.parent!==scene)scene.add(mist);
    const n=pref.quality==='low'?6:12,k=clamp(abs(v.speed)*.118);
    mist.material.opacity=c.wet*(.24+.28*k);
    let j=0;
    for(const {pivot} of v.wheels){
      const {x,z}=pivot.position;
      for(let i=0;i<n;i++){
        const f=(s.time*3.2+i/n)%1,r=portRand(313+i,2);
        const a=fleet.transform(v,x+Math.sign(x)*(.12+f*k*(.38+.26*r)),z+f*v.speed*(.08+.071*r),.042+k*(1-r*.61)*f*(1.-f)*1.84);
        points[j++]=a.x;points[j++]=a.y;points[j++]=a.z;
        points[j++]=a.x-.017*v.sn*v.speed;points[j++]=a.y+.081*(1.-2*f);points[j++]=a.z+.017*v.c*v.speed
      }
    }
    g.setDrawRange(0,j/3);g.attributes.position.needsUpdate=true
  }
  return {atmosphere,sprite,mount,cell,spray,detach:()=>mist.removeFromParent()}
}
