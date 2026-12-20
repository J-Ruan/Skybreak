// Mist Ridge. Main island, tidal strait and lighthouse service island.
function islands9(w){
  const {solid,box,sign,door,stair,road,strip,crate,own}=w,steel=0x324953,bone=0xd3cfb7,clay=0xb15233,moss=0x516151;
  const stays=[];
  w.poi.push(['山顶气象台',-138,-170,'高'],['悬桥集镇',76,-144,'高'],['干船坞',-212,94,'高'],['风电场',-24,186,'中'],
    ['盐田',38,48,'中'],['林间营地',-166,188,'低'],['隧道口',-218,-66,'中'],['灯塔副岛',262,50,'高']);
  w.lots.push([0,-245,-74,0],[1,-245,87,PI],[1,108,-163,0],[0,108,36,PI],[0,-126,222,PI/2],[1,-126,-220,PI/2],[0,233,-111,PI],[1,-25,222,PI/2]);
  road(-70,-222,350,12);road(-70,222,350,12);road(-245,0,12,456);road(105,0,12,456);
  road(-72,-66,342,11);road(-72,122,342,12);road(-68,0,10,432);
  road(234,0,11,232);
  for(const k of [-1,1]){
    road(170,k*110,120,12);
    for(const dir of [-1,1]){
      solid(180,k*110+dir*5.8,61,.5,1.16,steel);
      for(let i=0;i<11;i++)box(151+i*5.8,1.19,k*110+dir*5.8,.38,.17,.54,0xffde71);
      for(const x of [153,207]){
        solid(x,k*110+dir*6.3,2,1.5,23,clay);box(x,18,k*110,1.86,2,12,bone);
        for(let i=1;i<9;i++){
          const dx=i*2.9*(x===153?1:-1);
          box(x+dx,1.29,k*110+dir*5.94,.31,.37,.64,steel);
          box(x+dx,1.47,k*110+dir*6.26,.28,.24,.34,clay,0,0,0,6);
          stays.push([[x,20.5,k*110+dir*6.3],[x+dx,1.5,k*110+dir*6.3]])
        }
      }
    }
    for(let i=-2;i<=2;i++)box(180+i*12,.27,k*4,1.3,.54,.9,0xad9773,0,i);
    for(const [z,d] of [[55,98],[218,204]])solid(180,k*z,60,d,2.25,null,0,{sea:true});
    for(let i=-318;i<320;i+=15){
      const h=3+portRand(15,i)*11;
      box(i,h/2-2,k*330,16,h,18,0x465253,.24,0,i*.008,7);
      box(k*331,h/2-3,i,18,h,18,0x584f41,.18,0,i*.009,7)
    }
  }
  // Narrow shallow channel and wave glints, with true gaps for both bridges.
  staysB(w,stays);
  const sea=own(strait(environment.lit));
  w.water=[];
  for(const k of [-1,1])for(const [z,d] of [[55,98],[218,204]]){
    const v=new T.Mesh(own(new T.PlaneGeometry(60,d,20,50)),sea);v.rotation.x=-PI/2;v.position.set(180,.08,k*z);w.water.push(v);scene.add(v)
  }
  // Walkable terraced summit and two independent ascents.
  for(let j=0;j<4;j++){
    const x=-138,z=-170,len=50-j*4;
    solid(x,z,len,len,1.6*(j+1),j%2?0x7f8069:0x777263,1.6*j);
    for(const k of [-1,1])for(let i=0;i<8;i++)solid(x+k*6,z+k*(28-j*2-i*.43),5,.43,1.6*j+.2*(i+1),bone,1.6*j,{step:true})
  }
  solid(-138,-170,8,8,14,steel,6.4);
  box(-138,14,-170,12,1.1,12,bone,0,0,0,14);
  const dome=new T.Mesh(own(new T.IcosahedronGeometry(6.6,2)),own(new T.MeshStandardMaterial({color:bone,flatShading:true})));
  // The radome uses the only faceted PBR surface on the island. Submit
  // its first draw with the rest of the level, even when outside the
  // initial view. GPU clipping still applies. Subsequent draws use the
  // normal frustum check. No proxy material or extra camera is needed.
  dome.frustumCulled=false;
  dome.onAfterRender=function(){this.frustumCulled=true;delete this.onAfterRender};
  scene.add(dome);dome.position.set(-138,17,-170);
  for(let i=0;i<3;i++)box(-153,13,-178+i*4,.34,15,.34,clay);
  function hut(x,z,t,upper,kind=1){
    w.rooms.push({x,z,kind,upper});
    const accent=portRand(331,x+z)>.49?0x19737b:0xbd6a38;
    // Flush shutters on solid wall panels. Actual openings stay unobstructed.
    for(const k of [-1,1]){
      box(x+1.36*k,1.56,z+6.27,.12,3.12,.18,steel);
      box(x+8.28*k,2.07,z, .14,1.52,3.82,0x435456);
      for(const j of [-1,1])box(x+8.34*k,2.07+j*.77,z,.21,.14,4,bone);
      for(let j=-2;j<=2;j++)box(x+k*8.38,2.07+j*.265,z,.08,.14,3.77,steel,0,0,k*.32);
      // Equipment cabinets and worktop clad the existing 3x1 m solid.
      box(x+5*k,1.1,z,3.06,.09,1.04,bone);
      for(let j=-1;j<=1;j++){
        box(x+5*k+j,.57,z+.51,.92,.84,.036,accent);
        box(x+5*k+j,.82,z+.54,.37,.046,.042,bone)
      }
      if(upper){
        for(let j=-1;j<=1;j++){
          box(x+k*8.24,5.96,z+j*3.65,.12,1.74,2.8,0x435456);
          box(x+k*8.3,5.07,z+j*3.65,.27,.13,3.12,bone);
          for(const l of [-1,0,1])box(x+k*8.32,5.96+l*.46,z+j*3.65,.1,.31,2.8,accent,0,0,k*.21)
        }
        box(x+8.26*k,7.48,z,.22,.31,12.2,accent);
        box(x,4.81,z+6.24*k,4.96,.28,.12,bone);
        box(x,6.5,z+6.24*k,5.12,.21,.17,accent)
      }
    }
    box(x,.026,z+6,2.6,.042,.4,steel);
    box(x,3.18,z+6.32,2.86,.16,.23,accent);
    for(const k of [-1,1]){
      solid(x+k*8,z,.44,13,4,t);solid(x+k*4.67,z+6,6.6,.45,4,t);
      solid(x+k*5.24,z-6,5.45,.45,4,t);
      solid(x+k*5,z,3,1,1.12,steel);
      for(let i=-2;i<=2;i++)box(x+k*8.26,2,z+2.45*i,.12,3.84,.2,steel)
    }
    for(const k of [-1,1]){
      box(x+5*k,2.25,z+6.26,3.85,1.7,.12,0x435456);
      for(let j=-3;j<=3;j++)box(x+5*k,2.25+j*.213,z+6.35,3.81,.136,.14,steel,.3);
      box(x+5*k,1.41,z+6.32,4.01,.1,.21,bone);
      box(x+5*k,3.18,z+6.32,4.01,.1,.21,bone);
      for(let i=-2;i<=2;i++)box(x+k*7.6,.81+i*.21,z+6.26,.19,.1,.19,clay);
      box(x+k*7.9,2.36,z+6.33,.16,4.72,.16,steel);
    }
    box(x,4.25,z+6.54,16.76,.44,.34,t);
    for(let j=0;j<7;j++)box(x-6+j*2,4.03,z,.12,.12,12.6,steel);
    if(!upper){
      box(x+5,4.58,z-4,3,1.1,2.4,0x727875);
      for(let j=0;j<6;j++)box(x+5,4.26+j*.13,z-2.77,2.64,.08,.1,steel)
    }
    door(x,z+6);solid(x,z,16.8,13.4,4,bone,3.6,{floor:true});
    box(x,3.56,z+6.52,16,.31,.31,steel);box(x,3.55,z-6,6,.12,.2,0xffe89a);
    if(upper){
      for(const k of [-1,1]){
        stair(x+k*5,z+k*15,-k);
        solid(x+k*8,z,.42,12,7.6,t,4);
        solid(x,z+k*6,5,.42,5.26,t,4);
        solid(x,z+k*6,5,.42,7.72,t,6.38)
      }
      solid(x,z,17,14,8,steel,7.66);solid(x,z,2.3,3,5.33,clay,4)
    }
  }
  for(let i=0;i<w.poi.length;i++){
    const [name,x,z]=w.poi[i],u=x+(i===7?-9:i===2?-4:0),v=z+(i===0?37:21);
    hut(u,v,i%2?clay:0x4b7777,[1,2,7].includes(i),[2,1,3,2,3,1,2,2][i]);
    sign(u,3.02,v+6.83,'0'+(i+1)+'　/　'+name,'#124354',7);
    for(const k of [-1,1]){
      crate(u+16*k,v+5,1.6,k===1?clay:steel,3.8);
      w.parts.push([1,u+k*9,v-10],[4,u+k*12,v+1])
    }
    w.parts.push([3,u+9,v+7],[0,u-10,v-6]);
    if(i!==0)w.parts.push([2,u+12,v-12])
  }
  for(const x of [35,70])for(const z of [-189,-155])hut(x,z,x===35?0x466769:bone,z===-189);
  sceneryObjects(()=>furnish(w));
  // Slipway and hull cradles.
  for(let i=-2;i<=2;i++){
    solid(-211+i*7,87,1,16,1.34,steel);
    for(const k of [-1,1])box(-211+i*7,2.47,87+k*6,1.2,4,1.3,clay,k*.52)
  }
  for(const x of [-225,-194]){
    solid(x,82,2,2,20,clay);box(x,19,87,1.28,1.52,32,0xe6a33c);box(x,15,99,.09,8,.09,steel)
  }
  box(-209.5,18,82,32,1.1,1.2,clay);
  for(const x of [-52,-10,46]){
    solid(x,170,3.4,3.4,31,bone);box(x,31,170,4,3.6,5,steel);
    // Service plating wraps the original turbine foundation.
    for(let j=0;j<4;j++){
      box(x,.31+j*.62,170,3.49,.255,3.49,j%2?steel:clay);
      box(x+1.72,1.6,170-1.21+j*.8,.17,3.07,.12,steel)
    }
    for(const k of [-1,1]){
      box(x+k*1.747,10.8,170,.124,16,1.2,0x657979);
      box(x+k*1.75,19,170,.1,1.88,3.51,clay)
    }
    box(x,1.54,171.77,1.58,3.06,.13,steel);
    sceneryObjects(()=>sign(x,3.58,171.775,'WT  0'+([-52,-10,46].indexOf(x)+1)+'   /   690 V','#955433',3.07));
    const fan=portArt.batch('blade9',b=>{
      for(let i=0;i<3;i++){
        const a=tau*i/3;
        b(-sin(a)*8,cos(a)*8,0,1.7,16,.49,bone,0,0,a);
        b(-sin(a)*16,cos(a)*16,0,1.27,1.88,.43,clay,0,0,a)
      }
      b(0,0,0,2.8,1,2.8,bone,PI/2,0,0,12)
    });fan.position.set(x,31,173);scene.add(fan);w.rotors.push(fan)
  }
  for(let i=-2;i<=2;i++){
    solid(37+i*14,30,1,33,1.04,0xb5b295);
    for(let j=-1;j<=1;j++)box(43+i*14,.024,30+j*10,11,.048,9,0x729d97);
    crate(-166+i*9,183+i%2*5,1.43,moss,4,4)
  }
  // Cut through the western ridge. The road and side footpaths remain clear.
  for(const k of [-1,1]){
    solid(-175,-66+15*k,77,15,13,moss);
    for(let i=0;i<11;i++)box(-210+i*7,9,-66+k*18,11,16,15,0x6a7059,.35,0,i*.067,7);
    for(let i=0;i<8;i++)box(-210+i*10,6.42,-66+k*5,3,.2,.39,0xf6d677)
  }
  solid(-175,-66,78,15,15,0x535959,6.6);
  sign(-135.8,8,-66,'M 06　雾脊隧道','#98632d',10,PI/2);
  for(let j=0;j<7;j++)solid(266,36,7,7,5*(j+1),j%2?bone:clay,j*5);
  box(266,35,36,11,.6,11,steel,0,0,0,18);box(266,37,36,5,4,5,0xffdc78,0,0,0,16);box(266,39,36,9,.6,9,steel,0,0,0,16);
  // Cylinder decks and ladder rungs above the lighthouse access.
  for(let i=0;i<42;i++)box(266,.52+i*.79,39.64,1.01,.08,.24,steel);
  for(const k of [-1,1])box(266+k*.56,16.9,39.68,.11,33.85,.15,steel);
  for(let i=0;i<14;i++)box(266+cos(i*tau/14)*4.8,35.42,36+sin(i*tau/14)*4.8,.13,1.43,.13,bone);
  for(const k of [-1,1]){
    // High tension lines between the existing crane towers.
    for(let i=0;i<8;i++){
      const t=(i+.5)/8;
      box(-225+31*t,17.6-4*t*(1-t),82+k*.67,3.9,.075,.075,steel,0,0,(8*t-4)/31)
    }
    for(const x of [153,207])for(const z of [110,-110]){
      box(x,2,z+k*6.3,2.09,.47,1.63,bone);
      box(x,3,z+k*6.3,2.09,.21,1.63,steel);
      for(let i=0;i<4;i++)box(x,5+i*3.46,z+k*6.3,2.06,.11,1.58,steel)
    }
    // Tie-ins with the coast, outside the bridge passage.
    for(let i=0;i<154;i++){
      const z=portRand(681,i)*624-312;
      if(abs(z)<7||abs(abs(z)-110)<7)continue;
      const r=.28+portRand(351,i)*.9;
      box(180+k*(29.8-r),.035,z,r*1.6,r*.56,r*2.3,0x596157,.15,i,.12,5)
    }
  }
  for(let i=0;i<12;i++)box(266+cos(i*tau/12)*2.51,37,36+sin(i*tau/12)*2.51,.2,4,.2,steel);
  services5(w);
  const woods=[],boulders=[];
  for(let i=0;i<1600;i++){
    const x=portRand(420,i)*618-309,z=portRand(541,i)*618-309;
    if(x>141&&x<218||w.paths.some(([a,b,d,e])=>abs(x-a)<d/2+2&&abs(z-b)<e/2+2))continue;
    if((x>88&&x<149&&z> -128&&z< -86)||(x> -222&&x< -174&&z>125&&z<188)||(x>10&&x<58&&z>73&&z<165))continue;
    if(w.rooms.some(r=>abs(r.x-x)<18&&abs(r.z-z)<20)||w.poi.some(([,a,b])=>hypot(x-a,z-b)<36)||nearby({x,z}).some(b=>overlaps(b,{x,z},1)))continue;
    const h=3+portRand(632,i)*8;
    if(i%4===0){solid(x,z,3.2,2.8,h*.34,null);boulders.push([x,z,h]);continue}
    solid(x,z,.58,.58,h*.6,null,0,{pine:true});woods.push([x,z,h])
  }
  sceneryObjects(()=>{
    const [stone,basaltMat]=basalt(own);
    const rocks=own(new T.InstancedMesh(stone,basaltMat,boulders.length*2));
    boulders.forEach(([x,z,h],i)=>{
      for(let j=0;j<2;j++){
        const height=h*.34,split=.37+.28*portRand(374,i);
        const base=j?split-.107:-.01,top=j?1:split;
        // Preserve the slab query's half-open boundary at float32 map scale.
        const m=new T.Matrix4().makeRotationY((i+j)%2*PI)
          .scale(new V(1.6,height*(top-base),1.4)).setPosition(x-.00012,height*(top+base)*.5,z-.00012);
        rocks.setMatrixAt(2*i+j,m);
        rocks.setColorAt(2*i+j,new T.Color(j?0xa4a09c:0x898882).multiplyScalar(.72+.48*portRand(5,i)))
      }
    });
    scene.add(rocks);w.compact=[compactLandscape(rocks,3.1)];
  });
  function forest(geometry,color,k,q){
    const o=new T.InstancedMesh(own(geometry),own(new T.MeshStandardMaterial({color,flatShading:true})),woods.length);
    woods.forEach(([x,z,h],i)=>{
      o.setMatrixAt(i,new T.Matrix4().makeScale(k*h,h*q,k*h).setPosition(x,h*(k>.1?.72:.25),z));
      o.setColorAt(i,new T.Color().setScalar(.63+.6*portRand(163,i)))
    });scene.add(o);own(o);w.compact.push(compactLandscape(o,3.4))
  }
  forest(new T.CylinderGeometry(.31,.5,1,5),0x644734,.092,.55);
  // Several intersecting, independently rotated boughs per tree, one draw call.
  const needles=own(canvasMap(384,512,c=>{
    let v=0;const chance=()=>portRand(7123,v++);
    function twig(x,y,a,l,d){
      const endX=x+cos(a)*l,endY=y+sin(a)*l;
      c.strokeStyle=d>1?'#263933':d?'#364e3b':chance()<.47?'#48634b':'#628052';
      c.lineWidth=d===2?4.1:d?2.7:1.7;
      c.beginPath();c.moveTo(x,y);c.lineTo(endX,endY);c.stroke();
      if(!d)return;
      for(let i=1;i<12;i++){
        const t=i/12,k=(i%2?1:-1);
        twig(mix(x,endX,t),mix(y,endY,t),a+k*(.19+chance()*.73),max(4,l*(.52-.36*t)*(.68+chance()*.53)),d-1)
      }
    }
    c.fillStyle='#3a3022';c.fillRect(189,38,6,474);
    for(let i=0;i<95;i++){
      const q=i/95,l=(37+130*(1-q))*(.49+.51*chance()),a=(.41-q*.88)+(chance()-.5)*.54;
      twig(192,417-393*q,i%2?PI-a:a,l,2)
    }
  }));
  const canopy=new T.InstancedMesh(own(new T.PlaneGeometry()),own(new T.MeshLambertMaterial({map:needles,alphaTest:.28,side:T.DoubleSide})),woods.length*3);
  const tm=new T.Matrix4(),size=new V();
  woods.forEach(([x,z,h],i)=>{
    for(let j=0;j<3;j++){
      tm.makeRotationY(i*1.42+j*PI/3+.31*portRand(854,i+j)).scale(size.set(h*(.49+.41*portRand(264,i))*(i%5?1:1.36),h*(.8+.39*portRand(6322,i)),1)).setPosition(x,h*.58,z);
      canopy.setMatrixAt(i*3+j,tm);
      canopy.setColorAt(i*3+j,new T.Color().setRGB(.65+portRand(1,i)*.65,.62+portRand(2,i)*.46,.74))
    }
  });
  scene.add(canopy);own(canopy);
  // Low undergrowth at the roots, with the same footprint exclusions as trees.
  const brush=own(new T.InstancedMesh(own(new T.IcosahedronGeometry(1,0)),own(new T.MeshLambertMaterial({color:0x698243,flatShading:true})),woods.length));
  woods.forEach(([x,z,h],i)=>{
    const r=portRand(124,i);
    brush.setMatrixAt(i,tm.makeRotationY(i).scale(size.set(.29+r*.53,.07+.21*r,.33+r*.42)).setPosition(x+.3*cos(i),.025,z+.43*sin(i)));
    brush.setColorAt(i,new T.Color().setScalar(.58+.56*r))
  });
  scene.add(brush);
  // Keep alpha-tested needles in identical instance slots. Repacking
  // their overlapping planes can change MSAA coverage at a leaf edge.
  const foliage=compactLandscape(canopy,10);
  w.compact.push(compactLandscape(brush,1.1),(frustum,water)=>foliage(frustum,water));
  w.verge=sceneryObjects(()=>grassBanks(w));outerRidges(w);

  // Keep wind-farm growth below a crouching sightline.
  for(let i=0;i<380;i++){
    const x=portRand(13,i)*90-50,z=portRand(17,i)*19+160;
    for(let j=0;j<3;j++)box(x,.117,z,.071,.17+j*.079,.092,0x969453,0,i,j*.54-.5)
  }
}

// Jointed basalt. Two overlapping beds per collider. Each side keeps a
// vertical arris at the support plane, even where neighbouring facets erode.
function basalt(own){
  const pos=[],cols=[],uv=[],g=own(new T.BufferGeometry());
  const rings=[[-.5,.52],[-.31,.84],[.24,.99],[.5,1.16]].map(([y,light],level)=>{
    const points=[];
    for(let side=0;side<4;side++){
      const a=side*PI/2;
      for(let k=0;k<4;k++){
        // A continuous strike edge across the cap prevents grazing shots
        // from seeing the far crown. Keep the fractures on the flanks.
        const r=portRand(381+level,side*4+k),rim=level===3;
        const u=[-.965+.021*r,-.61+r*.4,.06+r*.48,.963-.027*r][k];
        const v=rim||k===0||k===3?1:1-r*(k===1?.053:.037);
        points.push([v*cos(a)-u*sin(a),y+(level===1||level===2?(r-.5)*.24:0),
          v*sin(a)+u*cos(a),light*(.79+.26*r)])
      }
    }
    return points
  });
  function face(a,b,c,roof=false){
    for(const [x,y,z,l] of [a,b,c]){
      pos.push(x,y,z);cols.push(l,l*.995,l*.96);
      uv.push(roof?x*.5:(x-z)*.39,roof?z*.5:y*.56+.08*x+.036*z)
    }
  }
  for(let i=0;i<16;i++){
    const j=(i+1)%16;
    for(let t=1;t<4;t++){
      const a=rings[t-1],b=rings[t];
      face(a[i],b[i],a[j]);face(a[j],b[i],b[j])
    }
    face(rings[3][i],[.07,.5,-.19,1.13],rings[3][j],true)
  }
  for(const [key,values,n] of [['position',pos,3],['color',cols,3],['uv',uv,2]])
    g.setAttribute(key,new T.Float32BufferAttribute(values,n));
  g.computeVertexNormals();
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
  const ctx=canvas.getContext('2d');
  // Tileable fracture field. Two scales of warped stone cells, light on
  // one lip of each fault, oxide on the bed seams, fine feldspar flecks.
  // Bake once into the existing map; the fragment shader stays unchanged.
  const N=256,data=ctx.createImageData(N,N);
  function noise(x,y,n){
    const u=Math.floor(x),v=Math.floor(y);
    const at=(a,b)=>portRand(64+n,(a+n)%n+n*((b+n)%n));
    const fx=x-u,fy=y-v,X=fx*fx*(3-2*fx),Y=fy*fy*(3-2*fy);
    return (at(u,v)*(1-X)+at(u+1,v)*X)*(1-Y)+(at(u,v+1)*(1-X)+at(u+1,v+1)*X)*Y
  }
  const field=new Float32Array(N*N),tone=field.slice(),rust=field.slice();
  for(let p=0;p<N*N;p++){
    const x=p%N/N,y=Math.floor(p/N)/N;
    const n=noise(x*6,y*6,6),f=noise(x*32,y*32,32),grit=portRand(574,p);
    const X=x*4+.38*n+.092*f+.024*grit,Y=y*7+.55*n+.13*f+.04*grit;
    let near=10,second=10,shade=0;
    for(let j=Math.floor(Y)-1;j<=Math.floor(Y)+1;j++)for(let i=Math.floor(X)-1;i<=Math.floor(X)+1;i++){
      const k=(i+4)%4+4*((j+7)%7),a=i+portRand(32,k)-X,b=j+portRand(89,k)-Y;
      const d=a*a+b*b;
      if(d<near){second=near;near=d;shade=portRand(123,k)}
      else second=min(d,second)
    }
    const ridge=min(1,(second-near)*9),layer=abs(sin(Y*PI));
    field[p]=grit*.12+f*.24+n*.41+shade*.15+ridge*.4+min(1,layer*3)*.17;
    tone[p]=145+shade*34+grit*21+n*28+f*32-(1-ridge)*73;
    rust[p]=max(0,.46-layer)*48+max(0,n-.68)*68
  }
  for(let p=0;p<N*N;p++){
    const i=p*4,slope=field[(p+N*N-N)%field.length]-field[p]+.5*(field[p%N?p-1:p+N-1]-field[p]);
    const c=tone[p]+104*slope;
    data.data.set([c+rust[p],c+2,c+6-rust[p],255],i)
  }
  ctx.putImageData(data,0,0);
  const map=own(new T.CanvasTexture(canvas));map.wrapS=map.wrapT=T.RepeatWrapping;
  return [g,own(new T.MeshLambertMaterial({map,vertexColors:true}))]
}

// Maintenance galleries sit off the drivable lane. Breaks between sections
// allow flanking. The physical cores also mask visibility and navigation.
function services5(w){
  const {solid,box,parts}=w,iron=0x344650,ochre=0xe5a23c,white=0xe1debb;
  function gallery(x,z,length,along,color){
    const at=(u,v,y,a,d,h,c)=>box(x+(along?v:u),y,z+(along?u:v),along?d:a,h,along?a:d,c);
    solid(x,z,along?1.18:length,along?length:1.18,2.46,color);
    at(0,0,.23,length+.06,1.26,.46,iron);at(0,0,2.43,length+.08,1.28,.12,white);
    for(const k of [-1,1]){
      at(0,k*.61,1.88,length,.068,.17,ochre);
      for(let j=0;j<length;j+=2.5)at(j-length*.5+.22,k*.62,1.42,.14,.12,1.96,iron)
    }
  }
  for(const x of [118,134.5])gallery(x,-102,15,false,0x4e7377);
  for(const z of [141,157,173])gallery(-205,z,14.5,true,0x904f35);
  for(const z of [91,110,134,153])gallery(28,z,17,true,0x596854);
  for(const k of [-1,1]){
    for(const [x,d] of [[162,1],[181,-1],[198,1]])gallery(x,k*110+d*4.62,5,false,0x536370);
    // Signal beacons and chevrons at the inspection bay.
    solid(-217,-66+7*k,6,.64,1.24,iron);
    for(let i=0;i<7;i++)box(-219.3+i*.78,1,-66+7*k,.36,.54,.68,ochre,0,0,.36)
  }
  // Non-structural details stay attached to existing geometry.
  for(const [i,r] of w.rooms.entries()){
    const {x,z,upper,fittings}=r;
    if(upper){
      for(const k of [-1,1]){
        box(x+5*k,4.04,z+6.52*k,3.8,.054,.25,ochre);
        for(const y of [4.3,4.62])box(x, y,z+6.24*k,1.18,.15,.12,ochre)
      }
    }
    const trim=[0x477790,0xac4d39,0xd49039,0xd3ab49,0x438986,0xb64b32,0xe39736,0xe8812c][i%8];
    const add=(u,y,v,a,h,d,c)=>fittings.push([x+u,y,z+v,a,h,d,c]);
    for(const side of [-1,1]){
      add(7.66*side,.54,3.84,.09,.8,3.37,trim);
      for(let j=0;j<5;j++)add(7.6*side,.29+j*.081,2.9+j*.11,.035,.042,1.6-j*.22,iron)
    }
    if([1,4,5,8].includes(i)){
      add(-7.61,2.1,3.8,.18,1.28,1.65,trim);
      add(-7.5,2.1,3.8,.06,.84,.22,white);add(-7.5,2.1,3.8,.055,.22,.84,white);
      for(let j=0;j<4;j++)add(-7.53,1.22,2.66+j*.2,.18,.22,.14,white)
    }else{
      add(-7.63,2.27,3.8,.22,1.43,2.1,iron);
      for(let j=0;j<5;j++){
        add(-7.49,2.71-j*.216,3.71,.1,.13,1.46,trim);
        add(-7.4,2.71-j*.216,4.32,.08,.064,.08,white)
      }
    }
  }
  // Canvas triage station, rope cabinet and salt-pump inlet.
  for(const k of [-1,1]){
    for(const j of [-1,1])solid(-166+3*j,183+2.6*k,.18,.18,3.1,iron);
    box(-166,3.26,183+k*1.45,7.15,.16,3.25,0x687544,k*.21);
    box(259+k*.43,2.22,64.72,.12,1.41,.08,iron);
    solid(50+2*k,56,1.2,2.15,1.72,iron);
    box(50+2*k,1.84,56,1.1,.28,1.78,0xad593c)
  }
  box(-166,1.43,185.57,1.52,1.52,.08,0xa94838);box(-166,2.41,185.57,.1,1.14,.08,iron);
  box(-166,1.43,185.63,1.32,.3,.09,white);box(-166,1.43,185.64,.3,1.26,.09,white);
  for(let i=0;i<12;i++){
    const a=tau*i/12;
    box(259+.65*sin(a),2.14+.65*cos(a),64.67,.39,.23,.22,i%3?0xe77627:white,0,0,-a)
  }
  for(let j=0;j<5;j++)box(-153,7.2+j*.36,-173, .21,.17,10,iron);
  parts.push([1,124,-96],[1,-211,152],[1,21,110]);
}
