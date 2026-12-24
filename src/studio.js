// Afterstorm • all dimensions in metres. Bake independent rigid assemblies
// into one indexed draw each. Hinges, rotor, wake and navigation lamps remain
// separate nodes; the pilot and gun retain their own bones and material rigs.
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
  function skyline(parent){
    const vista=new T.Mesh(new T.PlaneGeometry(206,90),new T.ShaderMaterial({
      uniforms:{sky:{value:bayLight.uniforms.pano.value}},
      vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 at;uniform sampler2D sky;
        void main(){
          vec3 skyColor=texture2D(sky,vec2(.354,.572)+(at-vec2(.568,.56))*vec2(.71,.716)).rgb;
          float glow=1.-smoothstep(0.,.19,length((at-vec2(.568,.56))*vec2(1.9,1.)));
          vec3 slate=vec3(.17,.196,.27)+skyColor*vec3(.74,.62,.56);
          gl_FragColor=vec4(mix(slate,skyColor*vec3(1.,.94,.92)+.07,glow*.75),1.);
        }`
    }));
    vista.position.set(0,1,-155);vista.name='Afterstorm • break in the clouds';parent.add(vista);
    for(let j=0;j<3;j++){
      const g=new T.PlaneGeometry(170,1,512,1),a=g.attributes.position;
      for(let i=0;i<=512;i++){
        const x=a.getX(i),t=x+j*27;
        const h=3.4*sin(t*.15)+.94*sin(t*.82)+1.17*sin(t*.44)+2.3*portRand(431,j*38+i);
        a.setY(i,(5-j*2.91)+h*(.68+.21*cos(t))-.88*sin(x*.23));
        a.setY(i+513,-25)
      }
      const o=new T.Mesh(g,new T.MeshBasicMaterial({color:[0x908993,0x616477,0x41485b][j],fog:false}));
      o.position.z=-112+10*j;o.name='Mist ridge '+j;parent.add(o)
    }
    batch(parent,'Cloudport • coast',b=>{
      const {box}=b;
      for(let j=-66;j<66;j++){
        const x=j*.94,z=-70+portRand(21,j)*6,h=.9+portRand(88,j)*3.1;
        box(x,h/2-1,z,.91,h,1.4,0x444c60);
        for(let i=0;i<6;i++)box(x+(i%2?-.23:.14),-.89+portRand(j,i)*h,z+.71,.17,.094,.08,i%3?warm:cold,-1)
      }
      cableBridge(b,17,.47,-51,.595);
      for(const x of [-12,2.81,5.16])crane(b,x,-.52,-36,.437)
      box(0,-.89,-36,83,.78,1.3,navy)
    },stock(),32*1024);
    const ship=batch(parent,'MV Yungang',({box})=>{
      box(0,0,0,5.78,.82,1.04,navy);box(0,-.33,0,5.78,.096,1.09,oxide);
      for(let j=0;j<9;j++)box(2.35-j*.52,.63,0,.5,.63,.94,[0x4b5057,0xab5d34,0x5c7984][j%3]);
      box(-2,1.26,0,.88,.78,.99,0xdbd6b3);box(-2,1.45,0,.92,.14,1,warm,-1);
      box(-2,1.89,0,.047,.72,.053,iron)
    });
    const sea=new T.Mesh(new T.PlaneGeometry(170,105),new T.ShaderMaterial({
      uniforms:{t:{value:0},waves:{value:bayLight.uniforms.dust.value}},
      vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader:`uniform float t;uniform sampler2D waves;varying vec3 p;
      void main(){
        vec2 uv=p.xz*vec2(.13,.55);
        float wave=texture2D(waves,uv+vec2(t*.038,t*.062)).r;
        float ripple=texture2D(waves,uv*1.7-vec2(t*.026,.0)).r;
        float path=p.x+.121*p.z+(wave-.5)*3.;
        float sun=exp(-.18*path*path);
        float light=pow(max(0.,cos(p.x*3.24+wave*3.)),9.);
        vec3 pool=mix(vec3(.085,.129,.19),vec3(.39,.47,.57),wave*.86+ripple*.35);
        gl_FragColor=vec4(pool+vec3(1.,.64,.3)*(.73*sun+.26*light)*smoothstep(.27,.79,wave*.75+ripple*.45),1.);
      }`
    }));
    sea.rotation.x=-PI/2;sea.position.set(0,-.97,-46);sea.name='Tide';parent.add(sea);
    const flight=batch(parent,'Return flight',({box})=>{
      box(0,0,0,1.12,.15,.17,navy);box(0,0,0,.24,.09,1.45,iron,.8,0,.28);
      box(-.48,.12,0,.12,.29,.08,navy,.53,0,0,.36);
      for(let i of [-1,1])box(-4,-.68,i*.43,7.4,.037,.035,0xd0d4cd,.42,0,0,.17)
    });
    const signal=flare(flight,.1,.07,0,.44,.44,warm);
    return {moving:[ship,flight,sea],tick(t){
      sea.material.uniforms.t.value=t;
      ship.position.set(5.93+1.32*sin(t*.036),-.84+.038*sin(t*1.21),-27);ship.scale.setScalar(.72);
      flight.position.set(7+(t*.92+50)%108-50,6.7+1.74*sin(.11*t),-68);
      signal.material.opacity=.12+.74*max(0,sin(t*4.1))**7
    }}
  }
  function rescue(parent){
    const frame=new T.Group();parent.add(frame);
    frame.position.set(-2.76,0,-6.76);frame.rotation.y=.563;
    const coat=0x555961,glass=0x243344;
    batch(frame,'SAR 17 • airframe',({box,oval,rod,wire,at,put})=>{
      // Longitudinal frame stations. The nose drops below the cockpit glass.
      const stations=[[-3.2,.27,.28,1.44],[-2.27,.76,.68,1.27],[-1.43,.88,.82,1.22],[.9,.87,.79,1.2],[1.84,.82,.75,1.17],[2.27,.73,.58,1.10],[2.79,.54,.32,.94],[3.05,.34,.215,.92],[3.13,.095,.11,.95]];
      const xyz=[],ix=[];
      for(const [i,[z,w,h,y]] of stations.entries()){
        for(let j=0;j<18;j++){
          const a=j*tau/18,f=v=>Math.sign(v)*abs(v)**.72;
          xyz.push(w*f(cos(a)),y+h*f(sin(a)),z);
          if(!i)continue;
          let n=i*18+j,v=i*18+(j+1)%18;
          ix.push(n-18,v-18,n,v-18,v,n)
        }
      }
      const shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(xyz,3));shell.setIndex(ix);shell.computeVertexNormals();
      put(shell,0,0,0,1,1,1,coat,.49);
      oval(0,.936,3.027,.29,.195,.137,coat);
      box(0,.824,3.114,.31,.113,.083,rubber);
      rod([0,1.43,-3],[0,1.98,-8.4],.232,coat);
      box(0,2.48,-8.36,.17,1.8,.72,coat,.47,-.27);
      box(0,2.13,-7.22,2.84,.076,.64,iron);
      box(0,1.53,-.39,1.27,1.16,2.86,coat);
      for(const k of [-1,1]){
        // Bright edge catches and inspection plates break up the cockpit.
        rod([k*.128,1.904,2.06],[k*.709,1.811,1.975],.014,0xf5b673,.92);
        for(let j=0;j<11;j++){
          rod([k*.955,1.18,-1.644+.29*j],[k*.961,1.18,-1.644+.29*j],.013,alloy,.81)
        }
        oval(.467*k,2.01,-.74,.37,.34,1.37,coat);
        rod([.52*k,2,-.68],[.52*k,2,.53],.276,iron);
        rod([.52*k,2,.54],[.52*k,2,.56],.249,rubber);
        for(let j=0;j<=6;j++)box(.52*k,1.82+.053*j,.582,.271,.012,.034,iron);
        for(let j=0;j<11;j++)box(.825*k,2,-1.34+.061*j,.029,.176,.019,rubber,.3,-.12);
        for(let j=0;j<3;j++){
          const z=-1.19+j*1.11;
          box(.862*k,1.19,z,.066,1.23,1.034,iron);
          box(.9*k,1.19,z,.042,1.15,.97,coat);
          box(.928*k,1.463,z,.024,.487,.749,rubber);
          box(.942*k,1.463,z,.019,.434,.703,glass,1.23);
          box(.956*k,1.13,z+.302,.033,.041,.15,alloy);
          for(let l=0;l<5;l++)box(.95*k,.7,z-.32+l*.16,.014,.022,.021,alloy)
        }
        box(.825*k,1.453,1.901,.071,.557,.709,rubber,.4,.15,k*-.196,k*.162);
        box(.836*k,1.453,1.901,.078,.485,.65,glass,1.25,.15,k*-.196,k*.162);
        at(k*.385,1.546,2.289,-.634,k*.26,0,()=>{
          box(0,0,0,.793,.799,.09,iron);
          box(0,0,.055,.712,.726,.057,glass,1.25);
          box(0,-.243,.116,.67,.021,.024,rubber,.39,0,0,.26*k);
          box(k*.299,-.26,.118,.022,.49,.023,rubber,.41,0,0,.67*k)
        });
        wire([[.175*k,.98,3.151],[.627*k,1.037,2.72],[.83*k,1.083,2.13],[.89*k,1.056,1.49]],.015,alloy);
        wire([[.54*k,.92,3.094],[.73*k,.78,2.44],[.861*k,.72,1.85]],.024,rubber);
        rod([.81*k,1.315,1.86],[1.074*k,1.477,1.91],.019,iron);
        box(k*1.102,1.514,1.978,.139,.201,.08,navy);
        for(const z of [-1.77,1.46]){
          rod([.531*k,.925,z-.13],[k*1.058,.252,z],.075,iron);
          rod([.67*k,.58,z+.38],[k*1.058,.252,z],.048,alloy);
          rod([.94*k,.25,z],[1.148*k,.25,z],.243,rubber);
          rod([1.15*k,.25,z],[1.16*k,.25,z],.141,alloy);
          rod([1.17*k,.25,z],[1.176*k,.25,z],.084,iron);
          box(1.041*k,.063,z+.274,.23,.117,.136,0xb47728,.16,.31)
        }
        rod([.042*k,1.875,2.055],[.752*k,1.77,1.939],.026,alloy);
        rod([.777*k,.989,2.38],[.867*k,1.39,2.126],.022,alloy);
        rod([.47*k,.91,2.846],[.49*k,.915,2.928],.078,iron);
        rod([.49*k,.915,2.928],[.493*k,.916,2.941],.049,warm,-1);
        for(let i=0;i<9;i++)box(k*(.517+.039*i),.992+.008*i,2.806-i*.062,.016,.018,.019,alloy);
        box(k*.735,.925,2.481,.062,.062,.138,warm,-1);
        rod([.821*k,.541,.81],[.821*k,.541,-1.53],.039,iron);
        box(.865*k,1.14,-1.54,.241,.11,.23,k<0?0xef4819:0x72ffca,-1)
      }
      for(const [r,y,h] of [[.25,2.24,.36],[.163,2.45,.34],[.191,2.58,.075],[.092,2.83,.55],[.213,2.89,.081],[.235,3.062,.108],[.101,3.15,.133]]){
        rod([0,y-h/2,-.22],[0,y+h/2,-.22],r,iron)
      }
      for(let j=-2;j<=2;j++)rod([j*.076,2.09,-.44],[j*.129,2.577,-.36],.018,alloy);
      for(let j=0;j<5;j++){
        const u=tau*j/5;
        rod([.164*cos(u),2.586,.164*sin(u)-.22],[.196*cos(u+.28),2.963,.196*sin(u+.28)-.22],.016,alloy)
      }
      box(0,1.86,1.896,.22,.16,.18,navy);
      // Wipers, centre mullion, weathered anti-slip strip, door rails.
      rod([0,1.19,2.57],[0,1.886,2.091],.027,alloy);
      for(const k of [-1,1]){
        rod([k*.767,1.19,2.379],[k*.77,1.84,1.924],.031,alloy);
        rod([0,1.19,2.57],[k*.767,1.19,2.379],.022,alloy);
        rod([0,1.886,2.091],[k*.77,1.84,1.924],.022,alloy);
        box(k*.946,1.053,-.23,.021,.058,2.96,alloy);
        box(k*.961,.936,-.37,.021,.044,1.63,0xbc6924);
        for(let j=0;j<21;j++)box(.969*k,1.038,1.13-.127*j,.013,.015,.014,0xa89f92)
      }
    },stock(),16*1024);
    placard(frame,-.951,.915,-.18,.791,.253,'A - 17',-PI/2);
    const rotor=batch(parent,'SAR 17 • rotor',({box,at})=>{
      for(let i=0;i<5;i++)at(0,0,0,0,i*tau/5,0,()=>{
        box(.42,0,0,.61,.065,.094,alloy);
        box(2.67,-.036,0,4.26,.038,.231,navy,.7,.111,0,-.027);
        box(4.78,-.091,0,.081,.041,.231,0xd7ae71)
      })
    });
    rotor.position.copy(frame.localToWorld(new V(0,3.104,-.22)));
    const glint=flare(frame,-.76,.94,2.495,.463,.34,0xff8f2a);
    const nav=flare(frame,-1,1.167,-1.54,.81,.68,0xff4116);
    for(const lamp of [glint,nav])parent.attach(lamp);
    return {frame,rotor,glint,nav,tick(t){
      // The rescue craft is parked nose upwind, with a slight disc cant.
      rotor.rotation.set(.174,t*.276+.341,.187,'ZXY');
      nav.material.opacity=.19+.75*max(0,sin(t*3.2))**12;
      glint.material.opacity=.72+.123*cos(t*.81)
    }}
  }
  function structure(parent){
    batch(parent,'Hangar • lintel, catwalk & rigging',b=>{
      const {box,rod,wire}=b;
      box(0,3.997,-4.12,16,1.447,.183,navy);
      // Rain gutter and lamp line hang just below the upper bay door.
      for(let j=-6;j<8;j++){
        box(j*.653,3.006,-4,.659,.095,.226,iron);
        box(j*.653,2.962,-3.88,.642,.035,.038,navy);
        box(j*.653,2.935,-3.893,.043,.089,.077,alloy);
        if(j%3===0)box(j*.653+.167,2.926,-3.845,.078,.03,.045,0xff862b,-1)
      }
      box(.853,2.961,-3.821,.731,.041,.087,cold,-1);
      box(0,3.325,-4.01,15,.13,.351,iron);
      box(0,3.166,-4.03,16,.066,.16,navy);
      for(let i=-14;i<15;i++){
        box(i*.501,3.45,-3.926,.054,.698,.12,iron,.61,0,0,i%2?.74:-.74);
        if(i%3===0){
          box(i*.5,3.156,-3.971,.22,.149,.195,iron);
          box(i*.5,3.151,-3.866,.093,.051,.025,warm,-1)
        }
      }
      for(let j=0;j<4;j++){
        const x=1.96+(j-2)*.14;
        for(const k of [-1,1]){
          wire([[-2.27*k,3.31,-3.87],[-x*k,3.02-j*.06,-3.816],[-1.21*k,3.29,-3.782]],.014,rubber);
          rod([-6,3.291+j*.053,-3.731],[5,3.291+j*.053,-3.731],.021,j===2?alloy:navy)
        }
      }
      for(const k of [-1,1]){
        const x=k*(k===-1?3.98:2.508);
        box(x*1.52,1.68,-4.06,2.832,3.31,.147,navy);
        for(let j=0;j<7;j++)box(x+k*j*.1,1.58,-3.886,.056,3.28,.174,j%2?iron:rubber);
        box(x,1.61,-3.837,.053,3.07,.092,alloy);
        for(let j=0;j<6;j++){
          box(x, .39+j*.52,-3.812,.161,.156,.152,navy);
          box(x, .39+j*.52,-3.731,.058,.071,.018,warm,-1)
        }
        for(let j=0;j<4;j++){
          const z=2-j*1.8;
          box(k*3.65,1.8,z,.196,3.7,.248,iron);box(k*3.62,3.2,z,.31,1.326,.34,navy,.42,0,0,.931*k);
          box(k*3.46,2.879,z,.076,.049,1.344,cold,-1);
          box(k*3.872,2.3,z,.057,.061,1.53,alloy)
        }
        for(let j=0;j<15;j++)box(k*(1.3+.054*j),.017,-4.61,.026,.003,17,j%2?navy:iron);
        for(let j=0;j<26;j++)box(k*1.212,.021,2-j*.36,.179,.005,.113,0xc6934c,.09,0,-.54*k);
        box(k*1.09,.018,-2,.02,.004,12,0xaa7737);
        box(k*1.037,.018,-2,.009,.004,12,0xcab895);
        for(let j=0;j<4;j++)box(k*1.43,.027,1.47-j*1.691,.07,.027,.139,warm,-1)
      }
      trunk(b,1.441,.023,-1.347,1.13,.59,.749);
      trunk(b,1.81,.636,-1.379,.839,.419,.542,0x545047);
      trunk(b,1.016,.021,-1.848,.71,.401,.573);
      trunk(b,2.283,.028,-.27,1.11,.583,.67,0x65534b);
      for(let j=0;j<5;j++){
        const ring=new T.TorusGeometry(.262+.016*(j%2),.021,8,36);
        b.put(ring,1.85,.055+.038*j,-.701,1,1,1,rubber,.32,-PI/2+.053*cos(j));ring.dispose()
      }
      wire([[1.59,.043,-.61],[1.72,.041,-.26],[1.915,.041,-.333],[2.3,.041,-.23]],.023,rubber);
      for(let j=0;j<14;j++)box((j-6)*.75,.023,-7.91,.73,.006,.128,j%2?iron:0xe5b369,.32,0,.72)
    },stock(),16*1024);
    placard(parent,1.449,.186,-.946,.264,.072,'KIT - 07');
    for(let x of [-2.508,2.508]){
      flare(parent,x,2.471,-3.69,.61,.86,warm,.24);
      flare(parent,x,1.432,-3.694,.47,.49,warm,.34)
    }
    for(let j=-1;j<=1;j++)flare(parent,j*1.5,3.146,-3.81,.71,.438,0xff7f2a,.28)
  }
  function deck(parent){
    const material=new T.ShaderMaterial({
      extensions:{derivatives:true},
      uniforms:{grit:{value:bayLight.uniforms.dust.value},enamel:{value:bayLight.uniforms.hull.value},
        port:{value:bayLight.uniforms.pano.value},mirror:{value:null},size:{value:new T.Vector2()},polish:{value:false}},
      vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader:`
        varying vec3 p;
        uniform sampler2D grit,enamel,port,mirror;
        uniform vec2 size;
        uniform bool polish;
        void main(){
          vec2 q=p.xz;
          float grain=texture2D(grit,q*1.46).r;
          float salt=texture2D(enamel,q*.52).r;
          float height=texture2D(grit,q*.215).r;
          vec2 n=texture2D(grit,q*vec2(1.6,4.)).rg-.43;
          float dist=texture2D(grit,q*vec2(.43,3.17)).r;
          float wet=smoothstep(.14,.49,height*.73+grain*.27+salt*.23+dist*.17);
          float distanceZ=cameraPosition.z-p.z;
          float axis=(p.x-cameraPosition.x)/max(.001,distanceZ);
          vec3 base=vec3(.094,.129,.163)*(.53+.79*grain+.73*salt);
          float seam=min(abs(fract(q.x*.54)-.5),abs(fract(q.y*.72)-.5));
          float aa=max(.001,fwidth(seam));
          base*=.45+.55*smoothstep(.001,.003+aa,seam);
          base+=.056*(1.-smoothstep(.0,.002+aa,abs(seam-.007)))*(.002/(aa+.002));
          vec3 light=vec3(.0);
          float v=axis+(n.x+.33*n.y)*.07;
          float beam=v-.136;
          float edge=abs(v)-.267;
          light+=vec3(1.,.52,.22)*(.61*exp(-abs(beam)*23.)+.45*exp(-abs(edge)*76.));
          light+=vec3(.45,.77,1.)*.44*exp(-abs(abs(v)-.39)*61.);
          light+=vec3(.28,.3,.42)*.32*(1.-smoothstep(.13,.26,abs(v)));
          float gloss=smoothstep(.16,.51,grain*.67+dist*.56);
          light+=vec3(1.,.59,.24)*(.61*exp(-abs(v+.184)*32.)+.26*exp(-abs(beam)*53.));
          float gleam=(.23+.69*wet+.29*grain)*(.43+.89*gloss);
          // Low patches catch broken strips of amber from the open doors.
          // The seams interrupt the reflection even at a grazing angle.
          float pooling=smoothstep(.25,.47,height*.53+salt*.25+dist*.29);
          float streak=abs(v+.167+(dist-.36)*.16);
          float sparkle=smoothstep(.37,.69,grain*.29+dist*.44+salt*.37);
          light+=vec3(1.,.51,.19)*exp(-11.*streak)*(.42+sparkle);
          float glaze=mix(.49,1.31,pooling)*(.74+.26*smoothstep(.001,.005+aa,seam));
          vec3 c=base*(.92+.39*dist)+light*gleam*glaze*(.57+1.56*salt);
          c+=sparkle*pooling*vec3(.35,.49,.59)*exp(-40.*abs(edge));
          if(polish){
            vec2 uv=gl_FragCoord.xy/size;
            uv.y=1.-uv.y+(grain-.39)*.049;
            uv.x+=n.y*.018;
            vec3 refl=texture2D(mirror,uv).rgb+texture2D(mirror,uv+vec2(0.,.008)).rgb+texture2D(mirror,uv-vec2(.001,.008)).rgb;
            c=mix(c, sqrt(max(vec3(.0),refl/3.))*.65+light*.31,.13+.24*gleam);
          }
          gl_FragColor=vec4(c,1.);
        }`
    });
    const mesh=new T.Mesh(new T.PlaneGeometry(23,16),material);
    mesh.name='Apron • rain film';mesh.rotation.x=-PI/2;mesh.position.set(0,.009,-1);parent.add(mesh);
    return mesh
  }
  function apron(parent){
    const dock=skyline(parent),heli=rescue(parent);structure(parent);
    const floorMesh=deck(parent);
    const guide=batch(parent,'Windsock • tie-down',({box})=>{
      box(0,-.181,0,.041,.364,.016,0xf2812d,.22);
      box(0,-.28,.008,.042,.036,.005,cold,.22)
    });
    guide.position.set(1.53,1.033,-1.076);
    const drops=[];
    const ring=new T.RingGeometry(.91,1,36);
    for(let i=0;i<7;i++){
      const o=new T.Mesh(ring,new T.MeshBasicMaterial({color:0xffcb95,transparent:true,depthWrite:false}));
      o.position.set(-1.61+i*.56,.023,-3.914+.26*sin(i*65.1));o.rotation.x=-PI/2;
      const rain=new T.Mesh(unit,new T.MeshBasicMaterial({color:0xb4d3df,depthWrite:false,transparent:true,opacity:.51}));
      rain.scale.set(.005,.061,.005);rain.position.copy(o.position);
      drops.push(o,rain);parent.add(o,rain)
    }
    const moving=[...dock.moving,heli.rotor,heli.glint,heli.nav,guide,...drops];
    return {floorMesh,moving,tick(t){
      dock.tick(t);heli.tick(t);
      guide.rotation.z=.194*sin(t*2.13)+.072*sin(t*6.31);guide.rotation.x=.19;
      for(let j=0;j<drops.length;j+=2){
        const k=(t*(.48+j*.029)+j*.273)%1,age=max(0,k-.376),o=drops[j];
        o.scale.setScalar(.003+.25*age);o.material.opacity=age>0?.41*(1-age/.624)**2:0;
        drops[j+1].position.y=k<.376?3.186-22.21*k*k:-1
      }
    }}
  }
  return {apron,batch,flare,trunk,placard,crane,cableBridge,stock}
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
