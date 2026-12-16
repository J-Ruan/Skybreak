/* SKYBREAK — Hornet, Sentinel, Bulwark, Archon. All parts face local +Z. */
(() => {
  'use strict';
  const T=THREE,{PI,sin,cos}=Math, TAU=2*PI;
  const black=0x090d19,base=0x182439,armor=0x30455d,steel=0x647b92,
    edge=0xb7cee0,white=0xfff6db,orange=0xff451c,red=0xa91610,
    lamp=0xff3a05,hot=0xffefd3,throat=0x760c1c;
  const cache=new Map(), colors=new Map();
  // Build one indexed mesh for each independent moving assembly.
  function pack(id,make){
    if(cache.has(id))return cache.get(id);
    const vertices=[],color=[],lit=[],idx=[];
    const pt=(x,y,z,c,e)=>{
      if(!colors.has(c))colors.set(c,new T.Color(c));
      const q=colors.get(c);color.push(q.r,q.g,q.b);lit.push(e);
      vertices.push(x,y,z);return lit.length-1;
    };
    function face(c,e,...p){
      const ids=p.map(([x,y,z])=>pt(x,y,z,c,e));
      for(let i=2;i<p.length;i++)idx.push(ids[0],ids[i-1],ids[i])
    }
    // Convex milled part, with a small coloured bevel and optional rake along Y.
    function plate(c,p,z,d=.1,b=.015,rake=0,e=0){
      let n=p.length,x=0,y=0,area=0;
      for(let j=0;j<n;j++){
        const [a,v]=p[j],[aa,vv]=p[(j+1)%n];x+=a/n;y+=v/n;area+=a*vv-v*aa
      }
      if(area<0)p=p.slice().reverse();
      const back=p.map(([u,v])=>[u,v,z-d+rake*(v-y)]);
      const rim=p.map(([u,v])=>[u,v,z-b+rake*(v-y)]);
      const front=p.map(([u,v])=>[u+(x-u)*Math.min(.34,b*1.5/Math.hypot(u-x,v-y)),v+(y-v)*Math.min(.34,b*1.5/Math.hypot(u-x,v-y)),z+rake*(v-y)]);
      face(c,e,...front);face(c,e,...back.slice().reverse());
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        face(c,e,back[i],back[j],rim[j],rim[i]);
        if(b)face(c,e,rim[i],rim[j],front[j],front[i])
      }
    }
    function box(c,x,y,z,w,h,d=.06,b=0,ang=0,e=0){
      const u=cos(ang)*w/2,v=sin(ang)*w/2,s=-sin(ang)*h/2,t=cos(ang)*h/2;
      plate(c,[[x-u-s,y-v-t],[x+u-s,y+v-t],[x+u+s,y+v+t],[x-u+s,y-v+t]],z,d,b,0,e)
    }
    // Lathed metal, lens, and trim. Each row is [radius, depth, colour, emission].
    function lathe(x,y,rows,n=24,angle=0){
      for(let j=1;j<rows.length;j++){
        const [r,z,c,e=0]=rows[j-1],[r2,z2]=rows[j];
        const ring=(u,r,Z)=>[x+cos(u)*r,y+sin(u)*r,Z];
        for(let i=0;i<n;i++){
          const u=i*TAU/n+angle,v=u+TAU/n;
          face(c,e,ring(u,r,z),ring(v,r,z),ring(v,r2,z2),ring(u,r2,z2))
        }
      }
    }
    function bolt(x,y,z,r=.021){
      lathe(x,y,[[r,z-.007,edge],[r*.75,z,steel],[0,z]],6)
    }
    function vent(x,y,z,w,h,count,ang=0){
      box(black,x,y,z,w,h,.012,0,ang);
      for(let i=0;i<count;i++){
        const u=h*((i+.5)/count-.5);
        box(steel,x-u*sin(ang),y+u*cos(ang),z+.006,w*.85,h/count*.34,.006,0,ang)
      }
    }
    function stripes(x,y,z,w,h,ang,c=white,count=3){
      for(let i=0;i<count;i++)box(c,x+(i-(count-1)*.5)*w*.30,y,z,w*.17,h,.005,0,ang)
    }
    function jet(x,y,size){
      const q=(x0,y0)=>[x+x0*size,y+y0*size];
      plate(armor,[q(-.136,.12),q(.136,.12),q(.093,-.015),q(-.093,-.015)],.015,.31,.016);
      box(black,x,y-.006,.036,.24*size,.067*size,.34,.01);
      box(lamp,x,y-.044*size,.019,.181*size,.025*size,.29,0,0,1);
      plate(lamp,[q(-.075,-.052),q(.075,-.052),q(.035,-.124),q(0,-.188),q(-.041,-.125)],-.108,.035,0,0,1);
      plate(hot,[q(-.05,-.052),q(.05,-.052),q(0,-.137)],-.095,.011,0,0,1)
    }
    make({plate,box,lathe,bolt,vent,stripes,jet});
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
    geo.setAttribute('burn',new T.Float32BufferAttribute(lit,1));
    geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
    cache.set(id,geo);return geo
  }
  function chassis(type){
    return pack('body'+type,({box,lathe,plate,vent,bolt,stripes,jet})=>{
      const heavy=type>=2;
      lathe(0,0,[[0,-.77,steel],[.31,-.77,black],[.4,-.65,base],[heavy?.61:.53,-.38,armor],[heavy?.62:.525,.017,black],[.48,.145,steel],[.425,.18,black],[.37,.18,black],[.37,-.08,base],[0,-.08]],12,PI/12);
      // Armoured rear and navigation lights.
      lathe(0,0,[[0,-.825,black],[.14,-.825,lamp,1],[.192,-.825,steel],[.23,-.75]],12);
      for(let i=0;i<8;i++){
        const a=TAU*i/8+PI/8;
        box(i%2?armor:orange,cos(a)*.266,sin(a)*.266,-.754,.033,.113,.036,.004,a)
      }
      for(let s of [-1,1]){
        function panel(c,pts,...args){plate(c,pts.map(([x,y])=>[s*x,y]),...args)}
        panel(heavy?base:armor,[[.29,.17],[.42,.35],[.71,.24],[.73,-.16],[.5,-.38],[.32,-.16]],.06,.55,.055);
        box(orange,s*.60,0,.093,.094,.25,.15,.015);
        box(lamp,s*.60,0,.098,.029,.168,.013,0,0,1);
        panel(type===1?orange:white,[[.24,-.284],[.445,-.18],[.496,-.28],[.33,-.461],[.124,-.51]],.217,.41,.032,.15);
        bolt(s*.344,-.331,.227);
        jet(s*.334,-.401,.85);
        if(type===0){
          panel(white,[[.012,.393],[.487,.572],[.665,.489],[.421,.283],[.176,.28]],.196,.492,.042,-.12);
          panel(orange,[[.068,.403],[.49,.547],[.613,.493],[.24,.402]],.206,.032,.007);
          panel(base,[[.294,.232],[.67,.423],[.5,.198],[.366,.129]],.239,.32,.018);
          panel(steel,[[.34,-.281],[.498,-.215],[.662,-.58],[.523,-.48]],.121,.132,.017)
        }else if(type===1){
          panel(white,[[.018,.364],[.055,.615],[.378,.581],[.594,.35],[.431,.103],[.296,.309]],.2,.62,.058);
          panel(armor,[[.017,.485],[.055,.662],[.288,.632],[.146,.477]],.227,.13,.02);
          vent(s*.29,.466,.21,.134,.072,3,-s*.21);
          panel(orange,[[.092,-.428],[.236,-.406],[.136,-.753],[.07,-.718]],.095,.27,.015)
        }else if(type===2){
          panel(white,[[.016,.337],[.114,.611],[.484,.596],[.688,.407],[.578,.256],[.408,.234]],.228,.763,.049);
          panel(orange,[[.15,.373],[.221,.579],[.365,.568],[.276,.349]],.237,.019,.004);
          panel(base,[[.218,.281],[.54,.33],[.396,.145],[.31,.183]],.267,.16,.013);
          bolt(s*.442,.435,.237,.03);
          panel(armor,[[.047,-.384],[.384,-.302],[.47,-.49],[.329,-.598],[.075,-.565]],.22,.65,.04);
          vent(s*.224,-.474,.23,.151,.094,3)
        }else{
          panel(orange,[[.013,.387],[.19,.62],[.635,.831],[.549,.469],[.36,.312]],.245,.63,.04,-.15);
          panel(white,[[.09,.45],[.467,.675],[.33,.487]],.28,.115,.012);
          panel(black,[[.179,.323],[.719,.529],[.561,.232],[.334,.116]],.285,.38,.023);
          panel(lamp,[[.243,.321],[.632,.46],[.427,.31],[.32,.259]],.289,.009,0,0,1);
          panel(white,[[.23,-.344],[.478,-.154],[.651,-.327],[.394,-.661]],.268,.43,.048);
          panel(orange,[[.316,-.364],[.42,-.264],[.416,-.556]],.275,.025,.006);
          panel(black,[[.019,-.339],[.244,-.433],[.16,-.774],[.069,-.841]],.253,.45,.028)
        }
      }
      box(black,0,.452,.196,.113,.183,.247,.012);
      box(type===3?lamp:orange,0,.463,.2,.067,.091,.018,0,0,type===3?1:0);
      if(type!==3){
        box(black,0,-.449,.21,.203,.119,.293,.017);
        stripes(0,-.452,.218,.165,.047,-.38,orange)
      }
    })
  }
  function sideModel(type){
    return pack('wing'+type,({plate,box,lathe,bolt,vent,stripes,jet})=>{
      // Inboard pivot at x=.52; mirrored around the centreline for the opposite side.
      lathe(.064,0,[[.119,-.47,black],[.157,-.079,edge],[.122,-.042,base],[0,-.042]],10);
      if(type===0){
        plate(base,[[0,.094],[.134,.296],[.915,.635],[.67,.101],[.229,-.102],[0,-.082]],-.066,.244,.033);
        plate(orange,[[.057,.128],[.16,.32],[.865,.641],[.551,.23],[.126,.035]],.003,.21,.025);
        plate(white,[[.158,.053],[.572,.21],[.49,.068],[.304,-.063]],.043,.121,.017);
        plate(white,[[.259,.352],[.398,.419],[.337,.317],[.177,.25]],.008,.024,.003);
        plate(armor,[[.059,-.116],[.237,-.084],[.598,-.396],[.182,-.272]],-.085,.19,.024);
        plate(lamp,[[.287,-.034],[.634,.12],[.498,.009]],-.018,.031,0,0,1);
        box(black,.189,.031,.069,.165,.266,.39,.043);
        bolt(.192,.089,.08,.027);
        jet(.19,-.082,1.16)
      }else if(type===1){
        plate(armor,[[0,.19],[.295,.239],[.403,-.221],[.1,-.197]],-.147,.33,.033);
        const x=.381;
        lathe(x,0,[[0,-.57,base],[.316,-.57,steel],[.375,-.47,white],[.375,.046,armor],[.32,.105,white],[.287,.105,black],[.275,.041,orange],[.253,.024,black],[.249,-.052,base],[0,-.052]],16,PI/16);
        plate(orange,[[.12,.206],[.275,.361],[.514,.361],[.66,.216]],.121,.38,.013);
        lathe(x,0,[[0,-.61,steel],[.067,-.61,base],[.147,-.61,lamp,1],[.162,-.61,black],[.206,-.577,steel],[.255,-.575]],12);
        for(let a of [-.3,-1.6,2.93])bolt(x+.319*cos(a),.319*sin(a),.117,.019);
        plate(white,[[.191,-.283],[.55,-.271],[.46,-.541],[.259,-.54]],.005,.492,.042);
        jet(.367,-.493,1.14)
      }else if(type===2){
        plate(base,[[0,.31],[.498,.31],[.635,.185],[.621,-.452],[.064,-.452]],-.101,.591,.03);
        plate(armor,[[.015,.516],[.148,.716],[.445,.733],[.494,.341],[.026,.174]],-.223,.34,.023);
        stripes(.255,.612,-.215,.26,.085,.12,orange);
        plate(orange,[[.024,.27],[.175,.463],[.588,.463],[.78,.299],[.708,-.287],[.531,-.464],[.115,-.424]],.148,.651,.051);
        plate(white,[[.045,.406],[.182,.549],[.588,.549],[.763,.404],[.72,.317],[.129,.263]],.241,.83,.04);
        box(black,.393,.404,.251,.372,.077,.041,.008);
        stripes(.405,.407,.26,.255,.044,-.23,lamp);
        box(black,.374,-.026,.185,.503,.587,.314,.038);
        vent(.374,-.039,.192,.316,.425,7);
        for(let u of [-1,1]){
          box(lamp,.374+u*.209,-.034,.201,.021,.345,.071,0,0,1);
          bolt(.374+u*.2,.212,.205)
        }
        plate(white,[[.101,-.337],[.691,-.299],[.605,-.493],[.531,-.551],[.218,-.549]],.225,.632,.04);
        for(let i=0;i<5;i++)box(armor,.352,.128-i*.089,-.675,.359,.039,.042,.006);
        box(orange,.352,.219,-.677,.359,.029,.042);
        jet(.38,-.527,1.51)
      }else{
        plate(steel,[[0,.153],[.632,.183],[.591,-.142],[.02,-.186]],-.212,.34,.041);
        plate(base,[[.062,.372],[.794,.967],[.83,.353],[.668,-.398],[.399,-.599],[.085,-.23]],-.045,.48,.033);
        plate(white,[[.108,.203],[.225,.472],[.802,.912],[.688,.414],[.401,.166]],.139,.432,.034,-.16);
        plate(orange,[[.24,.227],[.726,.795],[.571,.397],[.369,.207]],.185,.201,.019,-.13);
        plate(orange,[[.092,-.17],[.712,-.12],[.583,-.361],[.334,-.852]],.092,.513,.055);
        plate(white,[[.314,-.271],[.555,-.239],[.314,-.638]],.122,.232,.033);
        lathe(.445,0,[[.294,-.534,steel],[.279,.156,black],[.221,.205,armor],[.177,.205,lamp,1],[.146,.205,black],[0,.167]],12);
        lathe(.445,0,[[.119,.171,red],[.089,.221,lamp,1],[0,.25]],12);
        for(let j=0;j<3;j++){
          const x=.706+.045*j;
          plate(lamp,[[x,.28],[x+.02,.318],[x-.103,-.214],[x-.113,-.145]],.056,.073,0,0,1)
        }
        jet(.204,-.431,1)
      }
    })
  }
  function eye(){
    return pack('iris',({lathe,box})=>{
      lathe(0,0,[[.382,.085,black],[.383,.219,armor],[.354,.246,black],[.329,.246,red],[.31,.223,lamp,1],[.284,.224,throat,.72],[.235,.256,red,.82],[.173,.294,lamp,1],[.126,.312,hot,1],[.079,.318,lamp,1],[.055,.321,hot,1],[0,.33]],32);
      for(let i=0;i<12;i++){
        const a=TAU*i/12;
        box(i%3?steel:lamp,cos(a)*.361,sin(a)*.361,.25,.028,i%3?.024:.082,.018,.001,a,i%3?0:1)
      }
    })
  }
  function rotor(){
    return pack('fan',({plate,lathe})=>{
      lathe(0,0,[[.095,-.06,armor],[.091,.097,orange],[.063,.127,black],[0,.127]],8);
      for(let i=0;i<7;i++){
        const a=TAU*i/7;
        plate(i%2?steel:edge,[[.027,.048],[.045,.209],[-.073,.241],[-.018,.026]].map(([x,y])=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)]),.012,.044,.01)
      }
    })
  }
  function halo(){
    return pack('halo',({box,lathe})=>{
      lathe(0,0,[[.9,-.09,armor],[.9,.04,base],[.862,.07,orange],[.801,.07,black],[.801,-.09,steel],[.9,-.09]],32);
      for(let i=0;i<16;i++){
        const a=TAU*i/16;
        box(black,.87*cos(a),.87*sin(a),.094,.135,.164,.16,.018,a);
        box(lamp,.883*cos(a),.883*sin(a),.103,.08,.093,.018,.004,a,1);
        box(orange,.883*cos(a),.883*sin(a),-.073,.081,.093,.032,.004,a)
      }
    })
  }
  const glowMap=(()=>{
    const n=64,p=new Uint8Array(n*n*4);
    for(let i=0;i<n*n;i++){
      const r=Math.hypot((i%n-31.5)/32,(Math.floor(i/n)-31.5)/32);
      p.set([255,255,255,Math.floor(255*Math.max(0,1-r)**2.3)],i*4)
    }
    const tex=new T.DataTexture(p,n,n);tex.needsUpdate=true;tex.magFilter=T.LinearFilter;return tex
  })();
  window.makeDrone=(type=0)=>{
    const model=new T.Group(), body=new T.Group(), status={value:new T.Vector3()};
    const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:38,specular:0x42465e});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.pulse=status;
      shader.vertexShader='attribute float burn; varying float heat;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nheat=burn;');
      shader.fragmentShader='uniform vec3 pulse; varying float heat;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 core=mix(diffuseColor.rgb*1.42,vec3(1.6,.009,.37)+diffuseColor.g*1.5,pulse.x);
        float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        outgoingLight+=vec3(.106,.183,.28)*rim*rim*rim;
        outgoingLight=mix(outgoingLight*(.85+.15*pulse.z),core,heat);
        outgoingLight+=reflectedLight.directSpecular*heat*2.8;
        outgoingLight=mix(outgoingLight,vec3(2.3,1.15,.96),pulse.y*.93);
        #include <opaque_fragment>`)
    };
    model.add(body);
    const add=(geo,parent=body,x=0,y=0,z=0)=>{
      const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
    };
    add(chassis(type));
    const lens=add(eye());
    const wings=[-1,1].map(s=>{
      const m=add(sideModel(type),body,s*.52);m.scale.x=s;
      const fan=type===1?add(rotor(),m,.381):null;
      return {m,fan,s}
    });
    const crown=type===3?add(halo(),body,0,0,-.5):null;
    const bloom=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    body.add(bloom);bloom.position.z=.355;
    // Geometry and glow texture are pooled. Only materials belong to this drone.
    model.userData.dispose=()=>{mat.dispose();bloom.material.dispose()};
    model.userData.update=(time,charge=0,flash=0,life=1)=>{
      const t=time,k=charge;
      status.value.set(k,flash,life);
      body.rotation.z=sin(t*2.3)*(.031+(1-life)*.068);
      body.rotation.x=.045*sin(t*1.9)+flash*.14;
      lens.rotation.z=t*1.65+k*PI*.66;
      lens.position.z=k*.063;
      if(crown)crown.rotation.z=-t*.39+k*PI*.3;
      for(const {m,fan,s} of wings){
        m.rotation.z=s*(sin(t*(type===0?6.5:2.8))*(type===0?.15:.065)+k*.167);
        m.position.y=cos(t*3.36+s*.26)*.039;
        m.position.x=s*(.52+.083*k);
        if(fan)fan.rotation.z=t*11+k*3.8
      }
      bloom.position.z=.36+k*.09;
      bloom.scale.setScalar(.96+k*.86+k*k*sin(t*28)*.19);
      bloom.material.color.setRGB(1,k*.014,.004+k*.427);
      bloom.material.opacity=.48+sin(11*t)*.054+.43*k
    };
    model.userData.update(0);return model
  };
})();
