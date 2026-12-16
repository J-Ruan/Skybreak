// Solar spindle • stylized hand-held light projector. Local -Z points into the scene.
(() => {
window.createRig = function createRig(){
  const T=THREE, {sin,cos,PI,min}=Math, tau=PI*2;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,16/9,.026,6);
  const ink=0x111321,jet=0x232b41,matte=0x38465e,alloy=0x62768b,
        white=0xf1f6ff, ice=0xc0d0dc, coral=0xff4a14, rust=0xb02a17;
  const light=new T.Color(0x52faff),hot=new T.Color(0xff782a);
  const hemi=new T.HemisphereLight(0xe3eeff,0xcaaab8,1.62);
  const sun=new T.DirectionalLight(0xfff7eb,1.98);sun.position.set(-4,7,3);
  const rim=new T.DirectionalLight(0x70ceff,2.22);rim.position.set(2,1,-4);
  const bounce=new T.PointLight(0x20dfff,.025,.29,1.8);
  scene.add(hemi,sun,rim);
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
  }
  const root=group(scene),unit=group(root),hand=group(root);
  const shellMat=new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:0x485366,side:T.DoubleSide});
  const neonMat=new T.MeshBasicMaterial({color:light,side:T.DoubleSide});
  const lampMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const whiteLight=new T.MeshBasicMaterial({color:0xf2ffff});
  const mesh=(parent,geo,material,x,y,z)=>{
    const obj=new T.Mesh(geo,material);
    obj.position.set(x,y,z);parent.add(obj);return obj
  };
  // Bake rigid assemblies to a few vertex-colour draws.
  function kit(parent){
    const batches=new Map(),tmp=new T.Vector3(),mat=new T.Matrix4(),quat=new T.Quaternion();
    function add(geo,x,y,z,col,rot=[0,0,0],scale=[1,1,1],material=shellMat){
      if(!batches.has(material))batches.set(material,{pos:[],rgb:[]});
      const {pos,rgb}=batches.get(material);
      const color=new T.Color(col);
      mat.compose(new T.Vector3(x,y,z),quat.setFromEuler(new T.Euler(...rot)),new T.Vector3(...scale));
      const p=geo.attributes.position,idx=geo.index;
      for(let n=0;n<(idx?idx.count:p.count);n++){
        tmp.fromBufferAttribute(p,idx?idx.getX(n):n).applyMatrix4(mat);
        pos.push(tmp.x,tmp.y,tmp.z);rgb.push(color.r,color.g,color.b);
      }
    }
    function finish(){
      for(let [material,{pos,rgb}] of batches){
        const geo=new T.BufferGeometry();
        geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
        geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
        geo.computeVertexNormals();mesh(parent,geo,material,0,0,0);
      }
      batches.clear()
    }
    // Chamfered cross sections with independently tapered end caps.
    function block(x,y,z,w,h,l,c,r=.005,rot,material,slant=0){
      r=min(w*.33,h*.33,l*.22,r);
      const points=[];
      function slice(Z,shrink){
        const a=w/2-shrink,b=h/2-shrink,d=r-shrink*.35;
        return [[-a+d,b],[a-d,b],[a,b-d],[a,-b+d],[a-d,-b],[-a+d,-b],[-a,-b+d],[-a,b-d]].map(([X,Y])=>[X,Y,Z+slant*Y])
      }
      const slices=[slice(-l/2,r*.71),slice(-l/2+r,0),slice(l/2-r,0),slice(l/2,r*.71)];
      for(let i=0;i<8;i++){
        let j=(i+1)%8;
        for(let k=0;k<3;k++){
          let a=slices[k],b=slices[k+1];
          points.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i])
        }
        if(i>0&&i<7){
          points.push(...slices[0][0],...slices[0][i],...slices[0][j],
                      ...slices[3][0],...slices[3][j],...slices[3][i])
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      add(geo,x,y,z,c,rot,undefined,material)
    }
    const ring=(x,y,z,r,h,c,rot=[PI/2,0,0],material,n=18)=>add(new T.CylinderGeometry(r,r,h,n),x,y,z,c,rot,undefined,material);
    const led=(x,y,z,w,h,l,rot)=>block(x,y,z,w,h,l,white,.002,rot,neonMat);
    const band=(x,y,z,r,t,rot,c=white,m=neonMat)=>add(new T.TorusGeometry(r,t,5,38),x,y,z,c,rot,undefined,m);
    function bolt(x,y,z,r=.008,side=true){
      const rot=side?[0,0,PI/2]:[0,0,0];
      ring(x,y,z,r,.006,ink,rot,undefined,10);
      ring(x+(side?-.002:0),y+(!side?.002:0),z,r*.71,.008,alloy,rot,undefined,8);
      ring(x+(side?-.003:0),y+(!side?.003:0),z,r*.4,.009,jet,rot,undefined,6)
    }
    return {add,finish,block,ring,led,band,bolt}
  }
  function canvas(w,h){
    const image=document.createElement('canvas');image.width=w;image.height=h;
    const map=new T.CanvasTexture(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return {ctx:image.getContext('2d'),map}
  }
  function label(parent,x,y,z,w,h,rot,map,transparent=true){
    const m=new T.MeshBasicMaterial({map,transparent,depthWrite:!transparent});
    const obj=mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z);
    obj.rotation.set(...rot);return obj
  }
  const logo=canvas(768,192);
  {
    const c=logo.ctx;
    c.fillStyle='#17223b';c.font='italic 1000 109px Arial';c.fillText('AETHER',146,103,600);
    c.fillStyle='#f64817';
    c.beginPath();c.moveTo(0,100);c.lineTo(73,0);c.lineTo(135,100);c.lineTo(96,100);c.lineTo(73,59);c.lineTo(48,100);c.fill();
    c.fillStyle='#303a5a';c.font='bold 44px monospace';c.fillText('PS  //  SOLAR  SYSTEMS',4,164);
    for(let i=0;i<13;i++)c.fillRect(606+i*11,130,i%3===0?8:4,36);
  }
  const readout=canvas(512,216);
  function makeBody(){
    const {block,ring,led,band,bolt,finish}=kit(unit);
    block(0,-.024,.004,.219,.169,.64,ink,.036);
    block(0,.016,-.037,.241,.152,.537,matte,.027);
    block(0,-.107,.017,.19,.061,.537,jet,.017);
    block(0,-.137,.01,.111,.018,.46,ink);
    // Porcelain outer skin with a vermilion diagonal band.
    block(0,.007,-.144,.265,.176,.314,white,.03,undefined,undefined,-.43);
    block(0,.006,.074,.267,.18,.118,coral,.029,undefined,undefined,-.43);
    block(0,.007,.207,.265,.176,.142,white,.029,undefined,undefined,-.43);
    block(0,.002,.28,.25,.151,.059,ink,.021);
    block(0,.043,.19,.176,.115,.133,ink,.021);
    block(0,.067,.178,.153,.078,.115,jet,.019);
    for(let i=0;i<4;i++)block(0,.108,.143+i*.023,.11,.01,.012,matte,.003);
    for(let i=0;i<2;i++)led(0,.115,.143+i*.023,.08,.003,.005);
    for(const k of [-1,1]){
      block(k*.122,-.072,-.009,.032,.052,.466,jet,.009);
      block(k*.136,-.086,-.009,.011,.012,.438,alloy,.002);
      block(k*.129,-.104,-.142,.019,.019,.202,rust);
      block(k*.111,.08,-.062,.025,.04,.273,ice,.006);
      block(k*.111,.102,-.056,.009,.007,.228,jet,.003);
      block(k*.113,.098,-.137,.022,.018,.047,coral,.004);
      block(k*.114,.08,.117,.025,.04,.127,coral);
      block(k*.114,.079,.204,.025,.038,.042,jet);
      led(k*.114,.098,.204,.013,.006,.026);
      // Service recess and segmented fins.
      block(k*.132,-.039,-.111,.014,.047,.206,ink,.006);
      for(let i=0;i<7;i++){
        block(k*.141,-.039,-.194+.027*i,.011,.04,.013,i===6?coral:alloy,.003,[.26,0,0])
      }
      block(k*.134,-.002,.209,.012,.077,.11,jet,.009,undefined,undefined,-.43);
      block(k*.141,-.003,.21,.01,.064,.088,matte,.007,undefined,undefined,-.43);
      for(let i=0;i<3;i++)led(k*.147,-.005,.186+i*.026,.006,.038,.011,[.4,0,0]);
      for(let i=0;i<2;i++){
        block(k*.135,.028,.034+i*.033,.005,.069,.012,white,.001,[.04,0,0],undefined,-.44);
        block(k*.111,.081,.107+i*.025,.029,.044,.009,white,.002);
      }
    }
    for(const v of [[-.134,.056,-.287],[-.134,.052,-.033],[-.134,.039,.117],[-.134,-.023,.27]])bolt(...v);
    label(unit,-.133,.027,-.163,.215,.054,[0,-PI/2,0],logo.map);
    // Floating cyan plasma gyroscope suspended above a magnetic socket.
    ring(0,.095,-.047,.105,.023,ink,[0,0,0]);
    ring(0,.108,-.047,.097,.018,alloy,[0,0,0]);
    ring(0,.118,-.047,.09,.006,jet,[0,0,0]);
    band(0,.122,-.047,.082,.004,[PI/2,0,0]);
    band(0,.123,-.047,.062,.006,[PI/2,0,0],0x526879,shellMat);
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      block(.087*sin(a),.129,-.047+.087*cos(a),.031,.022,.021,i%2?ink:coral,.004,[0,a,0]);
    }
    // Angled display faces toward the player.
    const screen=group(unit,0,.027,.288);screen.rotation.set(-.56,-.13,0);
    const panel=kit(screen);
    panel.block(0,0,0,.214,.113,.065,ice,.014);
    panel.block(0,0,.024,.21,.109,.055,ink,.014);
    panel.block(0,0,.051,.184,.086,.009,matte,.004);
    panel.led(-.097,0,.052,.004,.05,.005);panel.led(.097,0,.052,.004,.05,.005);
    panel.finish();
    label(screen,0,0,.057,.175,.078,[0,0,0],readout.map,false);
    finish()
  }
  makeBody();
  const orb=group(unit,0,.174,-.047),spin=group(orb);
  const sphere=mesh(orb,new T.IcosahedronGeometry(.038,1),neonMat,0,0,0);
  const gyro=kit(spin);
  gyro.band(0,0,0,.055,.003,[.74,.24,0]);
  gyro.band(0,0,0,.061,.002,[-.94,0,0],0xd7ffff,lampMat);
  for(let i=0;i<6;i++){
    const a=i*PI/3;
    gyro.add(new T.OctahedronGeometry(.007),cos(a)*.071,0,sin(a)*.071,white,[0,a,0],undefined,neonMat)
  }
  gyro.finish();orb.add(bounce);
  const bloom=canvas(96,96);
  const fade=bloom.ctx.createRadialGradient(48,48,0,48,48,48);
  ['#ffffff','#ffffff90','#ffffff30','#ffffff08','#ffffff00'].forEach((c,i)=>fade.addColorStop(i/4,c));
  bloom.ctx.fillStyle=fade;bloom.ctx.fillRect(0,0,96,96);
  function halo(parent,w,h,color,alpha){
    const m=new T.SpriteMaterial({map:bloom.map,blending:T.AdditiveBlending,depthWrite:false,color,opacity:alpha});
    const s=new T.Sprite(m);s.scale.set(w,h,1);parent.add(s);return s
  }
  const shine=halo(orb,.245,.245,light,.83);
  const glint=halo(orb,.38,.028,light,.67);
  function emitter(heavy){
    const g=group(unit,0,0,-.288),part=kit(g);
    const {block,ring,band,led}=part;
    ring(0,.002,-.059,.109,.176,ink);
    ring(0,.002,-.086,.116,.074,heavy?coral:ice);
    ring(0,.002,-.118,.12,.028,jet);
    ring(0,.002,-.146,.103,.021,white,undefined,neonMat);
    ring(0,.002,-.194,.078,.122,alloy);
    if(!heavy){
      block(0,.101,-.048,.176,.038,.097,coral,.013);
      block(0,.107,-.107,.081,.026,.045,ink);
      led(0,.124,-.107,.058,.009,.011);
      for(const side of [-1,1]){
        const x=.08*side;
        block(x,-.017,-.305,.087,.078,.346,jet,.015);
        block(x,.005,-.297,.084,.068,.261,white,.011);
        block(x,.008,-.379,.085,.074,.049,coral,.008);
        led(x*.54,.036,-.261,.011,.015,.249);
        block(x,-.002,-.462,.055,.052,.089,alloy);
        led(x,.004,-.496,.056,.026,.013);
        for(let i=0;i<3;i++)block(x,.046,-.212-.03*i,.048,.01,.013,jet)
      }
    }else{
      for(let j=0;j<3;j++){
        band(0,0,-.194-.082*j,.129+j*.007,.015,[0,0,0],jet,shellMat);
        band(0,0,-.207-.082*j,.133+j*.007,.008,[0,0,0]);
      }
      for(let i=0;i<4;i++){
        const a=i*PI*.5+PI*.25,x=cos(a),y=sin(a);
        block(x*.13,y*.13,-.229,.074,.112,.326,coral,.017,[0,0,a]);
        block(x*.17,y*.17,-.219,.021,.081,.176,jet,.005,[0,0,a]);
        for(let j=0;j<4;j++)led(x*.182,y*.182,-.16-j*.04,.008,.058,.017,[0,0,a]);
        block(x*.135,y*.135,-.43,.084,.109,.109,ice,.013,[0,0,a]);
        block(x*.137,y*.137,-.475,.088,.106,.029,ink,.01,[0,0,a]);
      }
    }
    part.finish();return g
  }
  const ends=[emitter(false),emitter(true)];
  const pulse=group(unit,0,.018,-.862);
  const spark=mesh(pulse,new T.IcosahedronGeometry(.071,0),whiteLight,0,0,0);
  const flash=halo(pulse,.44,.44,light,1);
  const rays=halo(pulse,.65,.057,light,1);
  // Reinforced fabric gauntlets. The support hand cradles the front assembly.
  function gloves(){
    const {block,add,finish}=kit(hand);
    const knuckle=new T.IcosahedronGeometry(1,1);
    function segment(a,b,ra,rb,col,n=10){
      const dir=new T.Vector3(...b).sub(new T.Vector3(...a));
      const len=dir.length();
      const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
      const rot=new T.Euler().setFromQuaternion(q);
      add(new T.CylinderGeometry(rb,ra,len,n),...blend3(a,b,.5),col,[rot.x,rot.y,rot.z])
    }
    function finger(p,r,c){add(knuckle,...p,c,undefined,[r,r,r])}
    function blend3(a,b,u){return a.map((x,i)=>x*(1-u)+b[i]*u)}
    const elbow=[-.583,-.362,.057],wrist=[-.175,-.103,-.369];
    const sleeve=(t,k,a,b,c)=>segment(blend3(elbow,wrist,t),blend3(elbow,wrist,k),a,b,c,12);
    sleeve(0,.62,.118,.092,jet);sleeve(.51,.78,.107,.089,ice);
    sleeve(.61,.68,.106,.101,coral);sleeve(.77,.83,.096,.09,ink);
    sleeve(.82,1,.085,.06,jet);sleeve(.86,.9,.087,.083,coral);
    add(knuckle,-.13,-.092,-.394,ink,undefined,[.101,.076,.127]);
    block(-.176,-.092,-.395,.058,.076,.143,matte,.017,[.1,.21,-.27]);
    for(let i=0;i<4;i++){
      const z=-.492+.045*i,s=.011*(i===0||i===3?1:0);
      const a=[-.14,-.108,z],b=[-.146,-.052+s,z-.01],c=[-.118,-.023+s,z-.012];
      segment(a,b,.024,.021,0x182134);finger(b,.022,jet);segment(b,c,.021,.018,ink);
      block(-.16,-.063+s,z-.01,.018,.033,.034,i===3?coral:alloy,.005,[.18,0,.18])
    }
    segment([-.159,-.064,-.332],[-.168,-.014,-.355],.032,.027,ink);
    finger([-.168,-.014,-.355],.026,jet);
    segment([-.168,-.014,-.355],[-.145,.009,-.398],.027,.02,jet);
    block(-.166,.002,-.378,.019,.022,.039,coral,.006,[.43,0,.06]);
    // Lower hand and cuff.
    segment([.315,-.288,.4],[.091,-.153,.19],.104,.081,jet);
    segment([.25,-.249,.342],[.173,-.206,.266],.111,.104,ice);
    segment([.199,-.222,.289],[.175,-.206,.267],.112,.105,coral);
    add(knuckle,.035,-.167,.135,ink,undefined,[.113,.089,.114]);
    for(let i=0;i<4;i++){
      const y=-.129-i*.033;
      segment([.013,y,.04],[-.079,y,.064],.021,.02,jet);
      finger([-.079,y,.064],.02,matte);segment([-.079,y,.064],[-.069,y,.137],.02,.019,ink)
    }
    finish()
  }
  gloves();
  let last='',walk=0;
  function lcd(ammo,maxAmmo,mode,loading){
    const key=[mode,ammo,maxAmmo,loading].join();
    if(last===key)return;last=key;
    const c=readout.ctx,col=loading?'#fff6a1':ammo<1?'#ff5444':mode?'#ff9746':'#52fffc';
    c.fillStyle='#091522';c.fillRect(0,0,512,216);
    c.fillStyle=col;c.font='italic 1000 163px Arial';c.fillText(String(ammo).padStart(2,'0'),13,151,235);
    c.font='italic 900 47px Arial';c.fillText(loading?'SYNC':mode?'ARC':'PULSE',273,78,221);
    c.font='bold 39px monospace';c.fillStyle='#89aecd';c.fillText('/ '+maxAmmo,279,138);
    for(let i=0;i<14;i++){
      c.fillStyle=ammo*14/maxAmmo>i?col:'#23364c';
      c.fillRect(21+34*i,175,28,21)
    }
    readout.map.needsUpdate=true
  }
  function update({dt=1/60,time=0,aspect=16/9,move=0,run=0,side=0,kick=0,reload=0,aim=0,dash=0,swap=0,mode=0,ammo=30,maxAmmo=30,air=0,turn=0,lift=0}={}){
    if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
    walk+=dt*(8+run*4)*move;
    const narrow=min(1,aspect/1.26),step=sin(walk)*move,bob=sin(walk*2)*move;
    const switchY=sin(swap*PI),charge=sin(reload*PI),breath=sin(time*2.04)*.003;
    root.position.set((.305-.14*aim+.013*step-.027*turn-.015*side+.032*charge-.109*(1-narrow))*narrow,
      -.251-.022*aim-.032*mode-.05*charge-.075*(1-narrow)+.008*bob+breath-.035*run-.047*dash-.19*switchY-.012*air-.01*lift,
      -.94+.061*kick-.3*(1-narrow)-.037*run+.039*aim);
    root.rotation.set(.071-.022*mode+kick*.038-.09*run-.13*dash+.051*charge-.41*switchY,
      (.194-.081*aim)*narrow+.029*turn+.125*charge-.054*run,
      -.036+.021*step-.074*side+.048*turn+.33*charge+.16*dash);
    hand.position.set(-.042*charge,-.104*charge,.135*charge);
    unit.position.z=.008*kick;
    ends[0].visible=!mode;ends[1].visible=!!mode;
    const color=mode?hot:light;
    neonMat.color.copy(color).multiplyScalar(1.3+kick);
    bounce.color.copy(color);bounce.intensity=.021+kick*.029;
    orb.position.y=.174+.005*sin(time*4)+charge*.04;
    spin.rotation.set(.18*sin(time*2),time*2.8+reload*tau,.3*cos(time*2.5));
    sphere.rotation.set(time,time*1.85,0);sphere.scale.setScalar(.91+sin(time*6)*.045+kick*.25-.38*charge);
    shine.material.color.copy(color);glint.material.color.copy(color);
    pulse.visible=kick>.22;
    if(pulse.visible){
      pulse.scale.setScalar((kick-.22)*(mode?2.32:1.58));spark.rotation.z=time*37;
      flash.material.color.copy(color);rays.material.color.copy(color)
    }
    lcd(ammo,maxAmmo,mode,reload>0&&reload<1)
  }
  update();return {scene,camera,update}
};
})();
