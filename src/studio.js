// Shared geometry and lighting tools for the armory, archive and port.
const portStudio=(()=>{
  let unit,ball,pipe,coating;
  function stock(){
    if(coating)return coating;
    unit=new T.BoxGeometry();ball=new T.SphereGeometry(1,20,12);
    pipe=new T.CylinderGeometry(1,1,1,16);
    coating=new T.ShaderMaterial({
      extensions:{derivatives:true},
      uniforms:{metal:{value:bayLight.uniforms.hull.value},dust:{value:bayLight.uniforms.dust.value}},
      vertexShader:`
        attribute vec4 enamel;
        attribute vec3 local;
        varying vec3 P,N;
        varying vec4 tint;
        varying vec3 side;
        void main(){
          vec4 p=modelMatrix*vec4(position,1.);
          N=mat3(modelMatrix)*normal;P=p.xyz;tint=enamel;side=local;
          gl_Position=projectionMatrix*viewMatrix*p;
        }`,
      fragmentShader:`
        varying vec3 P,N;
        varying vec4 tint;
        varying vec3 side;
        uniform sampler2D metal,dust;
        void main(){
          vec3 n=normalize(N),v=normalize(cameraPosition-P);
          vec2 uv=P.xy+P.z*vec2(.62,-.788);
          float s=texture2D(dust,uv*.59).r;
          float patina=texture2D(metal,uv*.86).r;
          float g=tint.a;
          vec3 c=tint.rgb;
          vec3 key=normalize(vec3(.62,.48,-.92)),white=normalize(vec3(-.25,.72,.4));
          float a=max(0.,dot(n,key)),b=max(0.,dot(n,white));
          float edge=pow(clamp(1.-dot(n,v),0.,1.),3.);
          vec3 r=reflect(-v,n);
          vec3 amber=vec3(1.,.584,.28),cool=vec3(.56,.78,1.);
          // Distance to the next two edges on a rectangular plate. The
          // remaining axis is the flat face. Filter highlights below a pixel.
          vec3 border=abs(side);
          float bevel=max(min(border.x,border.y),min(border.z,max(border.x,border.y)));
          float area=fwidth(bevel);
          float rim=smoothstep(.948,.998,bevel)*(1.-smoothstep(.06,.39,area));
          float micro=texture2D(metal,uv*4.36).r;
          float salt=texture2D(dust,uv*1.39).r;
          float grime=clamp(.48+.64*s+.52*patina+.34*(salt-micro),.39,1.26);
          vec3 lit=c*grime*(vec3(.37,.45,.54)+.23*n.y+.32*b*cool+a*amber*1.33);
          lit+=g*(.19*cool*max(0.,r.y)+amber*(.10+.48*edge)*a);
          lit+=g*grime*(cool*pow(max(0.,dot(r,white)),18.)*.36+amber*pow(max(0.,dot(r,key)),36.)*1.3);
          lit+=edge*(.09+.24*g)*mix(cool,amber,clamp(.3+.6*r.x+.4*a,0.,1.));
          lit*=.64+.36*smoothstep(0.,.28,P.y);
          lit+=rim*(.066+g*.21)*(.42+patina*.91+salt*.63)*mix(cool,amber,a);
          lit+=.14*(micro-.44)*g*edge;
          if(g<0.)lit=c;
          if(g>1.1){
            vec3 reflection=mix(vec3(.045,.092,.12),vec3(.43,.52,.61),smoothstep(-.1,.64,r.y));
            float lintel=exp(-abs(r.y-.45+.11*r.x)*63.);
            float openings=smoothstep(.03,.18,abs(fract(r.x*2.31+r.z)-.5));
            reflection+=openings*(amber*(.15+.41*lintel)+cool*lintel*.31);
            lit=mix(lit,reflection,.57)+.55*amber*pow(max(dot(r,key),0.),9.);
            lit+=.082*rim+.061*(salt-.4);
          }
          float fog=smoothstep(9.,125.,length(cameraPosition-P));
          gl_FragColor=vec4(mix(lit,vec3(.50,.55,.63),fog*.68),1.);
        }`
    });
    return coating
  }
  function batch(parent,name,build,material=stock(),estimate=0){
    // Write final vertex formats once. A harbour view can exceed 100,000
    // vertices. Building five growing arrays of boxed JS numbers during
    // the deployment dialog competes with touch and text entry.
    let vertices=0,indices=0,depth=0;
    let xyz,nrm,tint,side,ix;
    function reserve(old,type,n){
      const data=new type(Math.max(n,old?old.length*2:512));
      if(old)data.set(old);
      return data
    }
    const c=new T.Color(),m=new T.Matrix4(),stack=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),p=new V(),s=new V(),e=new T.Euler();
    function at(x,y,z,rx,ry,rz,draw){
      const before=stack.clone();depth++;
      stack.multiply(m.makeRotationFromEuler(e.set(rx,ry,rz,'YXZ')).setPosition(x,y,z));draw();stack.copy(before);depth--
    }
    function put(geo,x,y,z,w,h,d,color,g=.41,rx=0,ry=0,rz=0,quat){
      const start=vertices,{position,normal}=geo.attributes,count=position.count,box=geo===unit;
      vertices+=count;
      if(!xyz||xyz.length<vertices*3){
        const capacity=Math.max(256,estimate,vertices);
        xyz=reserve(xyz,Float32Array,capacity*3);nrm=reserve(nrm,Float32Array,capacity*3);
        tint=reserve(tint,Float32Array,capacity*4);side=reserve(side,Float32Array,capacity*3)
      }
      const total=indices+(geo.index?geo.index.count:count);
      if(!ix||ix.length<total)ix=reserve(ix,Uint32Array,Math.max(total,estimate*2));
      if(box&&!depth&&!quat&&!rx&&!ry&&!rz&&w>0&&h>0&&d>0){
        // Axis-aligned boxes on the dock have known face normals. There is
        // no need for an inverse transpose, vertex normalisation or division.
        const pos=position.array;
        nrm.set(normal.array,start*3);
        c.set(color).convertLinearToSRGB();
        for(let j=0,a=start*3,v=start*4;j<pos.length;j+=3,a+=3,v+=4){
          xyz[a]=x+pos[j]*w;xyz[a+1]=y+pos[j+1]*h;xyz[a+2]=z+pos[j+2]*d;
          side[a]=2*pos[j];side[a+1]=2*pos[j+1];side[a+2]=2*pos[j+2];
          tint[v]=c.r;tint[v+1]=c.g;tint[v+2]=c.b;tint[v+3]=g
        }
      }else{
        m.compose(p.set(x,y,z),quat||q.setFromEuler(e.set(rx,ry,rz,'YXZ')),s.set(w,h,d)).premultiply(stack);
        nm.getNormalMatrix(m);
        c.set(color).convertLinearToSRGB();
        for(let i=0;i<count;i++){
          const v=start+i,o=3*v,hue=4*v;
          p.fromBufferAttribute(position,i).applyMatrix4(m).toArray(xyz,o);
          if(box&&(i&3)){
            // Unit box vertices are contiguous in groups of four per face.
            nrm[o]=nrm[o-3];nrm[o+1]=nrm[o-2];nrm[o+2]=nrm[o-1]
          }else p.fromBufferAttribute(normal,i).applyNormalMatrix(nm).toArray(nrm,o);
          tint[hue]=c.r;tint[hue+1]=c.g;tint[hue+2]=c.b;tint[hue+3]=g;
          if(box){
            side[o]=2*position.getX(i);side[o+1]=2*position.getY(i);side[o+2]=2*position.getZ(i)
          }
        }
      }
      if(geo.index){
        const source=geo.index.array;
        for(let i=0;i<source.length;i++)ix[indices++]=start+source[i]
      }else for(let i=0;i<count;i++)ix[indices++]=start+i
    }
    function rod(a,b,r,color,g=.51){
      const u=new V(...a),v=new V(...b),ray=v.clone().sub(u),len=ray.length();
      if(!len)return;
      const pt=u.lerp(v,.5);
      put(pipe,pt.x,pt.y,pt.z,r,len,r,color,g,0,0,0,new T.Quaternion().setFromUnitVectors(new V(0,1,0),ray.normalize()))
    }
    const box=(...args)=>put(unit,...args),oval=(...args)=>put(ball,...args);
    function wire(pts,r,c,g=.34){
      const geo=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new V(...a))),pts.length*4,r,7,false);
      put(geo,0,0,0,1,1,1,c,g);geo.dispose()
    }
    build({box,oval,rod,wire,at,put});
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(xyz?.slice(0,vertices*3)||new Float32Array(0),3));
    geo.setAttribute('normal',new T.BufferAttribute(nrm?.slice(0,vertices*3)||new Float32Array(0),3));
    geo.setAttribute('local',new T.BufferAttribute(side?.slice(0,vertices*3)||new Float32Array(0),3));
    geo.setAttribute('enamel',new T.BufferAttribute(tint?.slice(0,vertices*4)||new Float32Array(0),4));
    const used=ix?.subarray(0,indices)||[];
    geo.setIndex(new T.BufferAttribute(vertices>65535?new Uint32Array(used):new Uint16Array(used),1));
    const mesh=new T.Mesh(geo,material);mesh.name=name;parent.add(mesh);return mesh
  }
  const navy=0x18212c,iron=0x414857,rubber=0x0b1016,alloy=0x859098,oxide=0x994b32,warm=0xffb56e,cold=0xc9f3ff,orange=0xf58631;
  function trunk({box,rod},x,y,z,w,h,d,paint=0x384045,open=false){
    const top=y+h,face=z+d*.5;
    box(x,y+h*.5,z,w,h,d,paint,.21);
    for(const sign of [-1,1]){
      const side=x+sign*(w*.5-.03),belt=x+sign*w*.312;
      box(x,y+.026*sign+h*.8,z,w+.018,.032,d+.026,rubber);
      box(x,y+.042,z,w+.018,.042,d+.026,iron);
      box(side,y+.5*h,z,.071,h+.012,d+.028,navy);
      box(belt,y+.5*h,z,.047,h+.03,d+.033,0xaf692f,.12);
      for(const t of [1,-1])box(side,y+h*.86,z+t*d*.5,.076,.116,.053,alloy,.87);
      box(belt,y+h*.735,face+.027,.085,.119,.022,iron,.88);
      box(belt,y+h*.762,face+.044,.054,.054,.02,alloy,.94);
      for(let j=0;j<3;j++)box(side,y+h*.5+j*.038,face+.018,.02,.01,.012,rubber)
    }
    if(open)box(x,top,z,w-.06,.02,d-.06,rubber,.09);
    else for(let i=0;i<5;i++)box(x,top,z+(i-2)*d/6,w*.48,.032,.028,navy);
    box(x,y+h*.47,face+.012,w*.29,h*.28,.018,navy);
    rod([x-.072,y+h*.48,face+.026],[x+.072,y+h*.48,face+.026],.016,alloy)
  }
  function flare(parent,x,y,z,w,h,color=warm,opacity=.48){
    const o=new T.Sprite(new T.SpriteMaterial({map:glyph,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity}));
    o.position.set(x,y,z);o.scale.set(w,h,1);parent.add(o);return o
  }
  function placard(parent,x,y,z,w,h,words,ry=0){
    const map=canvasMap(384,96,a=>{
      a.fillStyle='#d6e0dd';a.font='80px Russo,sans-serif';a.textAlign='center';a.fillText(words,192,77,373)
    });
    const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.8}));
    o.position.set(x,y,z);o.rotation.y=ry;parent.add(o);return o
  }
  function cableBridge({box,rod},x,y,z,scale=1){
    const bx=(u,v,w,a,b,d,c,g)=>box(x+u*scale,y+v*scale,z+w*scale,a*scale,b*scale,d*scale,c,g);
    bx(0,0,0,110,.47,1.2,iron);bx(0,.32,.5,110,.064,.06,warm,-1);
    for(let i=-53;i<=53;i+=2)bx(i,.54,.65,.13,.12,.06,0xffdb96,-1);
    for(const k of [-1,1]){
      const a=k*10;
      for(const side of [-1,1]){
        const p=a+side*.45;
        bx(p,1,0,.36,14,1,iron);
        bx(p,.2,.55,.062,11,.08,0xffb265,-1);
        for(let l=1;l<=8;l++)
          rod([x+p*scale,y+(7.53-l*.27)*scale,z],[x+(a+side*(1+l*1.18))*scale,y+.41*scale,z],.047*scale,0xada197,.15)
      }
      bx(a,7.8,0,1.41,.54,1.06,navy);bx(a,8.2,0,.18,.18,.18,0xff653c,-1);
      bx(a,-4.37,0,1.7,1.8,2.2,iron)
    }
  }
  function crane({box,rod},x,y,z,scale=1){
    const b=(u,v,w,a,h,d,c,rx=0,rz=0)=>box(x+u*scale,y+v*scale,z+w*scale,a*scale,h*scale,d*scale,c,.45,rx,0,rz);
    for(const k of [-1,1]){
      b(1.6*k,2.7,0,.28,5.6,.46,oxide,0,k*.19);
      b(2.1*k,.27,0,.78,.52,1.1,navy);
      for(const p of [-1,1])rod([x+p*2*scale,y+.88*scale,z],[x-p*1.13*scale,y+4.91*scale,z],.063*scale,iron)
    }
    b(0,4.8,0,3.3,.69,1.2,oxide);
    b(0,6.71,0,.31,3.52,.37,oxide);b(-1.36,5.57,0,1.26,1.13,1.03,iron);
    b(-1.36,5.71,.56,1.1,.29,.025,warm);
    b(2.1,5.89,0,9.2,.26,.36,oxide,0,.089);
    for(const i of [-2,3,6,6.6])rod([x,y+8.23*scale,z],[x+i*scale,y+(5.72+i*.089)*scale,z],.043*scale,navy);
    for(const i of [5.86,6.27])b(i,4.84,0,.037,2.67,.098,rubber);
    b(6.07,3.58,0,.67,.36,.24,iron)
  }
  return {batch,flare,trunk,placard,crane,cableBridge,stock}
})();

// Window and fixture geometry has its own transform, independent of focus
// distance. The stand follows the fitted bounds, not a table of gun IDs.
function repairStation(stage){
  const bench=new T.Group(),stand=new T.Group();stage.add(bench,stand);
  const ink=0x101a25,grey=0x3e4a54;
  const wall=portStudio.batch(bench,'Bay 03 • service wall',b=>{
    const {box,rod,wire}=b;
    box(0,0,-1.25,8,4,.15,0x243043);
    for(let j=-20;j<20;j++)box(j*.155,0,-1.151,.038,3,.043,ink);
    box(-1.14,.24,-1.08,1.32,1.56,.132,grey);
    for(let i=0;i<21;i++)for(let j=0;j<16;j++)box(-1.751+.06*i,.84-j*.067,-1.01,.018,.021,.012,ink);
    for(let j=0;j<8;j++){
      const x=-1.61+j*.138;
      box(x,.67,-.971,.072,.037,.075,ink);
      rod([x,.364-.038*(j%4),-.944],[x,.711,-.944],.018,0xacb3b5);
      box(x,.388-.039*(j%4),-.94,.056,.16,.06,j%3?ink:0xbb5b23)
    }
    box(-1.06,.926,-.771,1.654,.101,.21,ink);
    box(-1.06,.878,-.665,1.41,.041,.021,0xffd09c,-1);
    box(.189,.82,-.79,.956,.027,.056,0xcfebff,-1);
    for(let j=0;j<4;j++)box(1.02+j*.097,0,-.932,.069,2,.27,grey,.67);
    for(let j=0;j<13;j++)box(.573,.89-j*.1,-.991,.54,.088,.046,j%3?0x526275:0x3c495d);
    // Backlit vent, rain tracks, a copper sill and the foot of the rack.
    box(1.523,.21,-1.116,.401,1.56,.016,0x995537,.47);
    for(let j=0;j<12;j++){
      box(1.521,.82-.11*j,-1.092,.348,.012,.004,j%3?0xf8be74:0xffdfad,-1);
      const x=1.344+portRand(j,259)*.32,h=.038+.23*portRand(j,265);
      box(x,.75-.091*j,-1.076,.003,h,.003,0xe2c5a5,.95)
    }
    box(1.539,.16,-1.046,.042,1.52,.039,ink);
    box(0,-.817,-.913,6,.341,1.53,0x202832);
    box(0,-.651,-.288,5.99,.017,.07,0x987450,.72);
    for(let j=0;j<3;j++)portStudio.trunk(b,-1.53+.114*j,-.64+j*.322,-.616,.773,.301,.48,grey);
    wire([[.274,.935,-.962],[.514,.59,-.811],[.891,.214,-.836],[1.31,.582,-.686]],.019,ink)
  });
  // Dim only the wall. The gun, service rest and overhead lamps retain
  // their original exposure. Share the two weathered texture maps.
  const surface=wall.material;
  wall.material=new T.ShaderMaterial({
    extensions:{derivatives:true},uniforms:surface.uniforms,vertexShader:surface.vertexShader,
    fragmentShader:surface.fragmentShader.replace('if(g<0.)lit=c;',`
      lit*=.52+.18*smoothstep(.07,.72,abs(P.x));
      if(g<0.)lit=c*.8;`)
  });
  portStudio.flare(bench,-.91,.847,-.628,1.73,.421,0xffa660,.48);
  portStudio.flare(bench,.24,.821,-.633,1.315,.572,0xbfe7ff,.49);
  portStudio.flare(bench,.71,.19,-.533,.99,1.83,0xff933e,.23);
  // Two telescoping rests. The pads sit just behind the lower contour
  // of each gun. They retract for a free inspection or a different zoom.
  const pads=[-1,1].map(k=>{
    const pad=portStudio.batch(stand,'Vise • pad',({box,rod})=>{
      box(0,-.029,0,.18,.052,.172,grey,.54);
      box(0,.001,0,.189,.024,.18,0x0d1013,.08);
      for(let i=-4;i<=4;i++)box(i*.019,-.009,.092,.01,.013,.005,0x36393b,.23);
      box(0,-.036,.089,.077,.009,.006,0xe69044,-1);
      for(const d of [-1,1]){
        rod([d*.064,-.034,.083],[d*.064,-.034,.102],.009,0xadb2b8,.83);
        box(d*.069,.047,-.127,.031,.186,.059,grey,.68,0,0,-.18*d)
      }
    });
    const shaft=portStudio.batch(stand,'Vise • lift',({box})=>{
      box(0,-.5,0,.112,1,.126,ink,.43);
      box(.036*k,-.5,.066,.012,.99,.009,0x92979b,.82);
      box(-.006*k,-.5,.067,.03,.99,.008,0x474d53,.46)
    });
    pad.position.x=shaft.position.x=k*.495;
    return {pad,shaft}
  });
  portStudio.batch(stand,'Vise • rail',({box})=>{
    box(0,-.077,0,1.619,.145,.266,0x141b24);
    box(0,-.009,0,1.643,.032,.27,grey,.62);
    box(0,-.031,.14,1.636,.009,.014,0x768793);
    for(const k of [-1,1])box(k*.495,.017,0,.213,.056,.238,0x20282d,.56)
  });
  return (w,h,size,show)=>{
    bench.scale.setScalar(max(w/3.43,h/1.92));
    stand.visible=show;
    if(!show)return;
    const ratio=size.x/1.711;
    stand.scale.setScalar(ratio);
    stand.position.set(0,-size.y/2-.128*ratio,-.016*ratio);
    pads.forEach(({pad,shaft},i)=>{
      pad.position.y=.128+size.support[i]/ratio;
      shaft.position.y=pad.position.y-.044;
      shaft.scale.y=shaft.position.y
    })
  }
}
