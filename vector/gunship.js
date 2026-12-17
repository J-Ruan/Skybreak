// Kestrel-06. Axes follow the other Cloudport vehicles (+Z is the nose).
(()=>{
  const T=THREE,V=T.Vector3,{cos,sin,PI}=Math;
  const basalt=0x1d2529,plate=0x525d60,slate=0x3d484f,gun=0x303538,
    shadow=0x0d1217,rubber=0x191d20,bright=0x9da9ac,steel=0x687276,
    edge=0xd2cfbb,amber=0xec762c,glass=0x512626,red=0xff2f0f,light=0xffeb9d;
  const cache=new Map();
  // Merge the fixed assemblies, individual blades and turret independently.
  function assembly(key,build){
    if(cache.has(key))return cache.get(key);
    const p=[],n=[],colors=[],index=[],finish=[];
    const palette=new Map(),m=new T.Matrix4(),q=new T.Quaternion(),nm=new T.Matrix3();
    const axis=new V(0,1,0),tmp=new V(),a=new V(),b=new V();
    function vertex(pt,N,c,wear=0){
      if(!palette.has(c))palette.set(c,new T.Color(c));
      const rgb=palette.get(c);
      p.push(pt.x,pt.y,pt.z);n.push(N.x,N.y,N.z);colors.push(rgb.r,rgb.g,rgb.b);
      finish.push(c===light?3:c===red?2:c===glass?1:0,wear,c===shadow||c===rubber?0:1);
    }
    function face(c,points,w){
      const normal=a.subVectors(points[1],points[0]).cross(b.subVectors(points[2],points[0])).normalize();
      const start=p.length/3;
      for(const pt of points)vertex(pt,normal,c,w);
      for(let j=1;j<points.length-1;j++)index.push(start,start+j,start+j+1)
    }
    function add(c,g,position,rot){
      const base=p.length/3;
      m.compose(position,rot||q.identity(),new V(1,1,1));nm.getNormalMatrix(m);
      const points=g.attributes.position,normals=g.attributes.normal;
      for(let i=0;i<points.count;i++)
        vertex(tmp.fromBufferAttribute(points,i).applyMatrix4(m),a.fromBufferAttribute(normals,i).applyMatrix3(nm).normalize(),c,.12);
      if(g.index)for(const i of g.index.array)index.push(base+i);
      else for(let j=0;j<points.count;j++)index.push(base+j);
      g.dispose()
    }
    function rod(c,r,from,to,t=r,sides=10){
      const start=new V(...from),end=new V(...to),dir=end.clone().sub(start);
      const g=new T.CylinderGeometry(t,r,dir.length(),sides);
      add(c,g,start.lerp(end,.5),q.setFromUnitVectors(axis,dir.normalize()))
    }
    function barrel(c,x,y,z,r,len,t=r,N=16){rod(c,r,[x,y,z-len/2],[x,y,z+len/2],t,N)}
    function loft(c,sections){
      let prev;
      for(const row of sections){
        if(!prev)face(c,row.slice().reverse());
        else for(let i=0;i<row.length;i++){
          const j=(i+1)%row.length;
          face(c,[prev[i],prev[j],row[j],row[i]],i%2===0?.66:.08)
        }
        prev=row
      }
      face(c,prev)
    }
    // z, lower edge, upper edge, half width, upper taper, x
    function body(c,...rows){
      loft(c,rows.map(([z,l,h,r,t=.72,x=0])=>{
        const d=h-l;
        return [[-r,l+d*.22],[-r*.68,l],[r*.68,l],[r,l+d*.22],[r,l+d*.52],[r*t,h],[-r*t,h],[-r,l+d*.52]].map(([u,y])=>new V(u+x,y,z))
      }))
    }
    function box(c,x,y,z,w,h,l,rx=0,ry=0,rz=0){
      const r=new T.Euler(rx,ry,rz,'YXZ'),v=new V(x,y,z);
      const cut=Math.min(.016,w*.22,h*.21);
      loft(c,[-l*.5,l*.5].map(d=>{
        const u=w/2,a=h/2;
        return [[-u,-a+cut],[-u+cut,-a],[u-cut,-a],[u,-a+cut],[u,a-cut],[u-cut,a],[-u+cut,a],[-u,a-cut]]
          .map(([X,Y])=>new V(X,Y,d).applyEuler(r).add(v))
      }))
    }
    function hoop(c,r,t,at,ry=0){
      add(c,new T.TorusGeometry(r,t,6,24),new V(...at),q.setFromAxisAngle(axis,ry))
    }
    build({box,barrel,rod,body,hoop});
    const g=new T.BufferGeometry();
    for(const [name,data] of [['position',p],['normal',n],['color',colors],['surface',finish]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,3));
    g.setIndex(index);cache.set(key,g);return g
  }
  function chassis({box,barrel,rod,body,hoop}){
    body(slate,[-.99,-.054,.32,.122],[-.63,-.23,.417,.343],[-.22,-.338,.392,.385],
      [.46,-.335,.262,.364],[.89,-.277,.16,.317],[1.21,-.21,.082,.18]);
    body(basalt,[-.88,-.073,.092,.175],[-.49,-.296,.074,.356],[.58,-.35,.05,.34],[1.17,-.19,.09,.172]);
    // Tandem flight deck with bevelled laminated glazing and transverse ribs.
    body(glass,[.052,.16,.37,.29],[.305,.075,.438,.318],[.608,.037,.397,.322],
      [.914,.016,.299,.289],[1.173,.009,.109,.204]);
    body(plate,[.003,.263,.395,.284],[.317,.36,.458,.277],[.61,.371,.422,.245],[.701,.351,.372,.222]);
    for(const k of [-1,1]){
      const p=k*.317;
      const rib=(a,b)=>rod(basalt,.020,a,b,.018,7);
      rib([p,.107,.315],[k*.225,.443,.318]);
      rib([p,.043,.635],[k*.22,.401,.605]);
      rib([k*.283,.022,.935],[k*.207,.303,.912]);
      rib([k*.222,.391,.611],[k*.206,.301,.918]);
      rib([k*.206,.301,.918],[k*.139,.124,1.17]);
      rib([k*.172,.101,1.188],[k*.309,.124,.738]);
      rod(red,.009,[k*.206,.134,1.131],[k*.291,.139,.821]);
      // Side cheeks with maintenance panels and warning bands.
      body(plate,[-.51,-.227,.178,.051,.63,k*.348],[.256,-.271,.164,.087,.68,k*.354],[.66,-.178,.143,.065,.7,k*.329],[.989,-.088,.105,.043,.57,k*.241]);
      box(basalt,k*.429,-.042,.088,.019,.273,.29);
      box(slate,k*.439,-.045,.089,.018,.231,.252);
      for(let i=0;i<4;i++)
        box(steel,k*.453,-.101+.038*i,.093,.013,.017,.168,.07);
      for(let i=0;i<3;i++)box(k===1?amber:edge,k*.403,-.011,.519+i*.042,.01,.156,.023,.37,k*.14);
      box(gun,k*.278,-.054,.978,.111,.102,.109,.18,k*.36);
      box(red,k*.291,-.042,1.033,.099,.032,.019,0,k*.36);
      // Twin high intakes, inset fans, hot exhaust nozzles.
      const x=k*.396,y=.295;
      barrel(gun,x,y,-.282,.155,.987,.17,16);
      barrel(plate,x,y,-.046,.186,.469,.16,16);
      barrel(steel,x,y,.219,.169,.095,.179,24);
      barrel(shadow,x,y,.273,.151,.02);
      hoop(bright,.159,.012,[x,y,.267]);
      for(let j=0;j<16;j++){
        const a=j*PI/8;
        box(steel,x+.084*cos(a),y+.084*sin(a),.284,.104,.013,.012,.15,0,a+.39)
      }
      barrel(gun,x,y,.297,.065,.042,.035);
      barrel(bright,x,y,.319,.027,.01);
      for(let j=0;j<9;j++)box(gun,x+k*.169,.287,.108-j*.042,.026,.181,.018,.38,0,k*.09);
      barrel(steel,x,y,-.699,.181,.089);
      barrel(iron,x,y,-.819,.119,.153,.152);
      hoop(steel,.124,.017,[x,y,-.889]);
      barrel(shadow,x,y,-.896,.115,.018);
      barrel(red,x,y,-.907,.07,.012);
      // Armour-bearing stub wings, launch pods and engine service hatch.
      box(slate,k*.756,.043,-.172,.916,.119,.465,0,.155*k,-.099*k);
      box(plate,k*.837,.09,-.178,.572,.045,.397,0,.155*k,-.099*k);
      box(amber,k*1.136,.016,-.221,.067,.091,.452,0,.155*k,-.099*k);
      box(basalt,k*1.215,.022,-.233,.053,.172,.45,-.183);
      box(red,k*1.225,.004,.003,.029,.045,.04);
      const u=k*.85;
      for(const z of [-.283,.015])box(gun,u,-.088,z,.093,.216,.118);
      barrel(basalt,u,-.242,-.096,.136,.754,.134,16);
      for(const z of [-.373,.156])barrel(steel,u,-.242,z,.149,.052);
      barrel(plate,u,-.242,.246,.149,.151,.139,14);
      for(let j=0;j<7;j++){
        const a=j*PI/3,r=j?.085:0;
        const X=u+r*cos(a),Y=-.242+r*sin(a);
        barrel(shadow,X,Y,.324,.035,.016,.035,10);
        barrel(iron,X,Y,.337,.022,.013,.012,8)
      }
      box(gun,k*1.097,-.056,-.171,.056,.164,.148);
      barrel(edge,k*1.105,-.131,-.102,.047,.666,.047,10);
      barrel(amber,k*1.105,-.131,.189,.048,.034);
      barrel(basalt,k*1.105,-.131,.293,.046,.121,.006);
      // Split torque links and raised landing struts.
      rod(steel,.031,[k*.293,-.209,.302],[k*.478,-.514,.477]);
      rod(basalt,.034,[k*.313,-.21,.68],[k*.474,-.513,.474]);
      rod(gun,.041,[k*.43,-.472,.469],[k*.568,-.472,.469]);
      hoop(rubber,.096,.034,[k*.516,-.471,.47],PI/2);
      rod(steel,.068,[k*.472,-.471,.47],[k*.557,-.471,.47]);
      rod(gun,.037,[k*.475,-.471,.47],[k*.569,-.471,.47]);
      for(let j=0;j<5;j++)box(bright,k*.386,-.161,.664-j*.053,.029,.015,.015);
      rod(basalt,.012,[k*.262,-.231,.87],[k*.325,-.405,1.112]);
      rod(steel,.011,[k*.325,-.405,1.112],[k*.345,-.428,1.185])
    }
    rod(basalt,.016,[0,.358,.659],[0,.09,1.204]);
    for(const z of [.61,.914])box(basalt,0,z<.7?.404:.299,z,.432,.024,.033);
    // Turret recess, segmented tracking lens, paired nav emitters.
    barrel(gun,0,-.066,1.153,.21,.188,.18,20);
    barrel(steel,0,-.066,1.252,.18,.036,.161,24);
    barrel(shadow,0,-.066,1.276,.15,.032);
    hoop(amber,.153,.009,[0,-.066,1.293]);
    hoop(red,.128,.007,[0,-.066,1.298]);
    barrel(red,0,-.066,1.312,.106,.06,.078,24);
    barrel(light,0,-.066,1.343,.065,.01);
    for(let j=0;j<12;j++){
      const a=j*PI/6;
      barrel(j%3?bright:shadow,.168*cos(a),-.066+.168*sin(a),1.273,.009,.016,.009,6)
    }
    // Tail boom and swept fin.
    body(slate,[-2.202,.169,.331,.065],[-1.902,.101,.305,.089],[-.616,-.163,.274,.192]);
    box(plate,0,.422,-2.101,.109,.767,.28,-.43);
    box(amber,0,.679,-2.219,.117,.066,.286,-.43);
    box(gun,0,.792,-2.272,.114,.043,.28,-.43);
    box(red,0,.827,-2.365,.042,.042,.061);
    box(steel,0,.178,-1.767,.97,.031,.219,.112);
    for(const k of [-1,1]){
      box(amber,.433*k,.174,-1.767,.049,.036,.224,.112);
      box(gun,k*.481,.177,-1.792,.024,.138,.237,-.188);
      for(let i=0;i<3;i++)box(edge,.129*k,.138,-1.131-i*.052,.021,.19,.025,.27,0,0)
    }
    rod(gun,.017,[0,-.123,-.797],[0,-.281,-1.071]);
    rod(steel,.022,[0,-.042,-1.148],[0,-.278,-1.071]);
    hoop(rubber,.05,.022,[0,-.288,-1.071],PI/2);
    for(const [y,r,t,c] of [[.362,.226,.112,gun],[.441,.17,.082,plate],[.501,.122,.043,steel],[.589,.052,.17,gun],[.628,.082,.043,bright],[.662,.094,.023,gun]]){
      rod(c,r,[0,y-t/2,-.13],[0,y+t/2,-.13],r,14)
    }
    for(const k of [-1,1])rod(steel,.013,[k*.134,.371,-.218],[k*.037,.643,-.135])
  }
  const iron=0x454447;
  function blades({box,rod}){
    for(let j=0;j<5;j++){
      const a=j*PI*.4;
      function spar(c,d,w,l,h=.023){box(c,d*cos(a),0,-d*sin(a),l,h,w,0,a,.014)}
      spar(steel,.153,.047,.222,.048);
      spar(plate,.264,.079,.108);
      spar(basalt,1.013,.108,1.419);
      spar(steel,1.667,.107,.035);
      spar(amber,1.734,.111,.086)
    }
    rod(gun,.123,[0,-.033,0],[0,.031,0],.087);
    rod(steel,.071,[0,.03,0],[0,.053,0],.069);
  }
  function chin({barrel,body,box}){
    body(steel,[-.214,-.071,.089,.075],[.028,-.092,.105,.119],[.145,-.059,.066,.081]);
    for(const k of [-1,1]){
      barrel(gun,.044*k,.006,.28,.027,.43);
      barrel(shadow,.044*k,.006,.468,.033,.11);
      barrel(amber,.044*k,.006,.418,.035,.021)
    }
    box(basalt,0,-.048,.263,.164,.034,.198)
  }
  let flare,rotorArc;
  function maps(){
    if(flare)return;
    const page=document.createElement('canvas');page.width=page.height=128;
    const c=page.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#ffefd8');g.addColorStop(.15,'#ff7130aa');g.addColorStop(.4,'#ff38084a');g.addColorStop(1,'#ff210000');
    c.fillStyle=g;c.fillRect(0,0,128,128);flare=new T.CanvasTexture(page);
    const sheet=document.createElement('canvas');sheet.width=sheet.height=512;
    const ctx=sheet.getContext('2d');ctx.translate(256,256);
    for(let i=0;i<5;i++){
      ctx.rotate(PI*.4);
      for(let j=0;j<18;j++){
        ctx.rotate(.02);ctx.fillStyle='rgba(41,51,52,'+(.021*(j+1))+')';ctx.fillRect(51,-4,198,8);
        ctx.fillStyle='rgba(255,159,50,'+(.014*(j+1))+')';ctx.fillRect(244,-2,9,4)
      }
      ctx.rotate(-.36)
    }
    rotorArc=new T.CanvasTexture(sheet)
  }
  function paint(state){
    const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.48,envMapIntensity:.68});
    m.onBeforeCompile=s=>{
      s.uniforms.flight=state;
      const vary='varying vec3 airframe;varying vec3 bodyPos;\n';
      s.vertexShader=vary+'attribute vec3 surface;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n airframe=surface;bodyPos=position;');
      s.fragmentShader=vary+'uniform vec3 flight;\n'+s.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec3 cell=floor((bodyPos+3.)*vec3(146.,183.,130.));
          float grain=fract(dot(fract(cell*.1031),fract(cell.yzx*.367)*32.));
          vec3 camoCell=floor((bodyPos+4.)*vec3(8.,12.,6.));
          float tone=fract(dot(fract(camoCell*.73),fract(camoCell.yzx*.517)*23.));
          float nick=airframe.y*smoothstep(.73,.94,grain);
          diffuseColor.rgb*=.67+tone*.39+grain*.21;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.431,.38),nick*.53);`)
        .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=airframe.x>.5?.164:.58-.21*nick+.08*grain;`)
        .replace('#include <opaque_fragment>',`
          float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
          outgoingLight+=diffuseColor.rgb*(.35+.12*normal.y)*airframe.z;
          outgoingLight+=vec3(.12,.18,.25)*rim;
          outgoingLight*=.68+.32*smoothstep(-.4,.08,bodyPos.y);
          if(airframe.x>.5)outgoingLight=outgoingLight*.4+vec3(.29,.033,.006)*(.6+.46*normal.y+flight.x)+rim*vec3(.7,.24,.065);
          if(airframe.x>1.5)outgoingLight=vec3(1.,.048,.004)*(1.+flight.x*4.);
          if(airframe.x>2.5)outgoingLight=vec3(1.,.593,.225)*(1.+flight.x*2.);
          outgoingLight*=.68+.32*flight.z;
          outgoingLight=mix(outgoingLight,vec3(1.6,.8,.48),flight.y*.89);
          #include <opaque_fragment>`)
    };
    return m
  }
  window.makeGunship=()=>{
    maps();
    const root=new T.Group(),state={value:new V()},skin=paint(state);
    function part(key,recipe,x,y,z){
      const m=new T.Mesh(assembly(key,recipe),skin);root.add(m);m.position.set(x,y,z);return m
    }
    part('hull',chassis,0,0,0);
    const rotor=part('lift',blades,0,.71,-.13),tail=part('lift',blades,.115,.414,-2.085);
    tail.rotation.order='ZXY';tail.rotation.z=-PI/2;tail.scale.setScalar(.191);
    const gun=part('nose',chin,0,-.326,.865);
    const blur=new T.Mesh(new T.PlaneGeometry(3.61,3.61),new T.MeshBasicMaterial({
      color:0xffffff,map:rotorArc,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.49
    }));
    blur.material.forceSinglePass=true;blur.rotation.x=-PI/2;rotor.add(blur);
    function glow(parent,x,y,z){
      const sprite=new T.Sprite(new T.SpriteMaterial({map:flare,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
      sprite.position.set(x,y,z);parent.add(sprite);return sprite
    }
    const core=glow(root,0,-.066,1.38),beam=glow(root,0,-.066,1.39),blink=glow(root,0,.83,-2.365),flash=glow(gun,0,0,.55);
    let previous=0,last=-1,shot=-10;
    root.userData.update=(t,charge=0,hit=0,hp=1)=>{
      if(t<last)shot=-10;
      else if(previous>.71&&charge<.2)shot=t;
      previous=charge;last=t;
      const kick=Math.exp(-Math.max(0,t-shot)*17);
      state.value.set(charge,hit,hp);
      rotor.rotation.y=t*31;tail.rotation.y=-t*55;
      gun.rotation.y=.17*sin(t*1.38)*(1-charge);
      gun.rotation.x=.095+.04*cos(t*.9)-.18*kick;
      gun.position.z=.865-.09*kick;
      core.scale.setScalar(.975+charge*.5+.035*sin(t*13));
      beam.scale.set(1.53+charge,.064+.056*charge,1);
      blink.scale.setScalar(.19+.54*Math.pow(Math.max(0,sin(t*6)),19));
      flash.scale.setScalar(.48*kick+.14*charge);flash.visible=kick>.04||charge>.26
    };
    root.userData.update(0);return root
  }
})();
