/* SKYBREAK | Machined bodies, optics, running gear and ducted fans. Local +Z is forward. */
(() => {
  'use strict';
  const T=THREE,{PI,sin,cos}=Math, TAU=2*PI;
  const black=0x090b0e,base=0x20232a,armor=0x44484b,steel=0x999b99,
    chrome=0xb5bdc2,white=0xc7c6bc,orange=0xe55a12,copper=0xaa7253,
    lamp=0xff2306,hot=0xffe4ae,glass=0x2d0105;
  const cache=new Map(),colors=new Map();
  // One shared buffer per rigid assembly. Surface attribute = light output, exposed edge.
  function pack(id,make){
    if(cache.has(id))return cache.get(id);
    const vertices=[],color=[],fx=[],idx=[];
    function pt(x,y,z,c,e=0,wear=0){
      if(!colors.has(c))colors.set(c,new T.Color(c));
      const q=colors.get(c);color.push(q.r,q.g,q.b);fx.push(e,wear);
      vertices.push(x,y,z);return vertices.length/3-1;
    }
    function face(c,e,p,w=0){
      const ids=p.map(([x,y,z])=>pt(x,y,z,c,e,w));
      for(let i=2;i<p.length;i++)idx.push(ids[0],ids[i-1],ids[i]);
    }
    // Bevel both sides of a forged part. Optional double rake along X and Y.
    function plate(c,p,z,d=.1,b=.015,ry=0,rx=0,e=0){
      let n=p.length,x=0,y=0,area=0;
      for(let j=0;j<n;j++){
        const [a,v]=p[j],[aa,vv]=p[(j+1)%n];x+=a/n;y+=v/n;area+=a*vv-v*aa;
      }
      if(area<0)p=p.slice().reverse();
      const rings=[-d,-d+b,-b,0].map((h,i)=>p.map(([a,v])=>{
        const k=i===1||i===2?0:Math.min(.37,b*1.53/Math.hypot(a-x,v-y));
        const u=a+(x-a)*k,t=v+(y-v)*k;
        return [u,t,z+h+ry*(t-y)+rx*(u-x)];
      }));
      face(c,e,rings[3]);
      if(d<.036)return;
      face(c,e,rings[0].slice().reverse());
      for(let f=0;f<3;f++){
        if(!b&&f!==1)continue;
        const a=rings[f],l=rings[f+1];
        for(let i=0;i<n;i++){
          const j=(i+1)%n;
          face(c,e,[a[i],a[j],l[j],l[i]],f===1?0:1);
        }
      }
    }
    function box(c,x,y,z,w,h,d=.06,b=0,ang=0,e=0){
      const u=cos(ang)*w/2,v=sin(ang)*w/2,s=-sin(ang)*h/2,t=cos(ang)*h/2;
      plate(c,[[x-u-s,y-v-t],[x+u-s,y+v-t],[x+u+s,y+v+t],[x-u+s,y-v+t]],z,d,b,0,0,e);
    }
    // Smooth around the circumference but retain the step of each machined groove.
    function lathe(x,y,rows,n=24,angle=0){
      for(let j=1;j<rows.length;j++){
        const [r,z,c,e=0,w=0]=rows[j-1],[r2,z2]=rows[j];
        const start=vertices.length/3;
        for(let i=0;i<n;i++){
          const a=i*TAU/n+angle,u=cos(a),v=sin(a);
          pt(x+u*r,y+v*r,z,c,e,w);pt(x+u*r2,y+v*r2,z2,c,e,w);
          const p=start+2*i,q=start+2*((i+1)%n);
          if(r)idx.push(p,q,q+1);
          if(r2)idx.push(p,q+1,p+1);
        }
      }
    }
    // Straight articulated struts and curved hose runs.
    function rail(c,r,...p){
      const curve=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)));
      const g=new T.TubeGeometry(curve,p.length===2?1:6,r,6,false);
      const a=g.attributes.position.array,k=vertices.length/3;
      for(let i=0;i<a.length;i+=3)pt(a[i],a[i+1],a[i+2],c);
      for(const i of g.index.array)idx.push(k+i);
      g.dispose();
    }
    function bolt(x,y,z,r=.018){
      lathe(x,y,[[r*1.34,z-.003,black],[r*1.29,z,base],[r,z,chrome,0,1],[.8*r,z+.006,steel],[.48*r,z+.006,black],[.4*r,z+.002,black],[0,z+.002]],6);
    }
    function vent(x,y,z,w,h,count,ang=0){
      box(black,x,y,z,w,h,.028,.006,ang);
      for(let i=0;i<count;i++){
        const u=h*((i+.5)/count-.5);
        box(armor,x-u*sin(ang),y+u*cos(ang),z+.009,w*.89,h/count*.54,.014,.003,ang);
      }
    }
    function stripes(x,y,z,w,h,ang,c=orange,count=3){
      for(let i=0;i<count;i++)box(c,x+(i-(count-1)*.5)*w/count,y,z,w/count*.56,h,.007,0,ang);
    }
    function jet(x,y,size){
      const q=(u,v)=>[x+u*size,y+v*size];
      plate(armor,[q(-.136,.148),q(.136,.148),q(.092,-.015),q(-.092,-.015)],-.046,.28,.019);
      for(let i=0;i<4;i++)box([steel,black,base,armor][i],x,y-i*.026*size,-.027,.208*size,.029*size,.292,.004);
      box(black,x,y-.093*size,-.018,.229*size,.041*size,.309,.007);
      box(lamp,x,y-.106*size,-.008,.16*size,.015*size,.028,0,0,1.1);
      for(let j=-1;j<=1;j++)box(armor,x+j*.061*size,y-.126*size,-.036,.041*size,.035*size,.258,.006);
    }
    // Stencil decals share the grain sampler's alpha channel.
    function mark(x,y,z,w,ry=0,rx=0){
      const h=w*.393;
      const start=vertices.length/3;
      for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
        const a=(u-.5)*w,b=(v-.5)*h;
        pt(x+a,y+b,z+ry*b+rx*a,white,-2-u,v);
      }
      idx.push(start,start+1,start+2,start,start+2,start+3);
    }
    make({plate,box,lathe,bolt,vent,stripes,jet,rail,face,mark});
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(color,3));
    g.setAttribute('finish',new T.Float32BufferAttribute(fx,2));
    g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
    cache.set(id,g);return g;
  }
  function chassis(type){
    return pack('body'+type,({box,lathe,plate,vent,bolt,stripes,jet,rail,mark})=>{
      const heavy=type>1,r=heavy?.59:.514;
      lathe(0,0,[[0,-.804,black],[.125,-.804,lamp,.64],[.14,-.805,steel],[.205,-.795,armor],[.225,-.732,black],[.319,-.733,armor],[.372,-.691,base],[.384,-.63,black],[.384,-.58,armor],[r-.035,-.488,steel],[r,-.38,armor],[r,-.22,black],[r-.036,-.197,steel],[r-.036,-.181,base],[r,-.157,base],[r,.018,armor],[.489,.154,steel],[.454,.176,black],[.365,.17,base],[0,.12]],20,PI/20);
      // Gimbal yoke and exposed bearings.
      lathe(0,0,[[.443,.141,base],[.442,.23,steel,0,1],[.421,.255,base],[.403,.255,black],[.39,.217,steel],[.359,.217]],32);
      for(let i=0;i<24;i++){
        const a=TAU*i/24+PI/24;
        box(i%4?armor:orange,.416*cos(a),.416*sin(a),.262,.022,.012,.026,.003,a);
        box(i%3?armor:steel,.291*cos(a),.291*sin(a),-.716,.089,.029,.048,.006,a);
      }
      for(const s of [-1,1]){
        function panel(c,p,z,d,b,ry=0,rx=0){plate(c,p.map(([x,y])=>[s*x,y]),z,d,b,ry,s*rx)}
        panel(base,[[.328,.244],[.585,.228],[.664,.111],[.638,-.13],[.37,-.217]],.09,.56,.052,0,-.18);
        rail(steel,.045,[s*.36,-.17,-.34],[s*.747,-.17,-.31]);
        rail(black,.027,[s*.342,.17,.087],[s*.542,.13,.155],[s*.611,-.139,.12],[s*.411,-.203,.142]);
        rail(copper,.012,[s*.39,.178,.105],[s*.515,.108,.157],[s*.552,-.115,.163],[s*.355,-.222,.147]);
        lathe(s*.511,0,[[.081,.055,black],[.081,.16,steel],[.069,.179,base],[.04,.179,black],[.038,.183,armor],[0,.183]],12);
        bolt(s*.511,0,.187,.022);
        // Interlocking lower covers and replaceable skid blocks.
        panel(armor,[[.116,-.392],[.336,-.248],[.504,-.215],[.411,-.44],[.257,-.548],[.143,-.523]],.286,.518,.038,.24,-.19);
        panel(black,[[.184,-.431],[.323,-.328],[.447,-.299],[.38,-.396],[.256,-.483]],.31,.068,.008,.24,-.19);
        panel(steel,[[.208,-.433],[.323,-.353],[.411,-.328],[.367,-.387],[.253,-.472]],.321,.038,.009,.24,-.19);
        jet(s*.328,-.457,.91);
        if(type===0){
          if(s>0)mark(.296,.417,.274,.145,-.43,-.26);
          panel(steel,[[.022,.385],[.135,.511],[.442,.491],[.591,.4],[.515,.297],[.252,.286]],.241,.69,.044,-.43,-.26);
          panel(base,[[.198,.364],[.42,.397],[.597,.318],[.514,.224],[.372,.184]],.32,.486,.026,-.34,-.31);
          panel(black,[[.064,.418],[.113,.466],[.153,.462],[.095,.404]],.302,.03,.004,-.43,-.26);
          panel(orange,[[.31,.338],[.432,.345],[.556,.303],[.528,.275],[.422,.287]],.347,.041,.004,-.34,-.31);
          rail(black,.022,[s*.334,-.347,-.399],[s*.61,-.448,-.568]);
          panel(armor,[[.397,-.301],[.465,-.287],[.702,-.536],[.632,-.532],[.448,-.452]],-.11,.302,.018,0,-.81);
        }else if(type===1){
          panel(armor,[[.02,.378],[.036,.548],[.17,.641],[.359,.583],[.495,.321],[.357,.239]],.224,.738,.054,-.38,-.12);
          panel(steel,[[.028,.481],[.077,.633],[.194,.666],[.368,.585],[.341,.421]],.226,.27,.028,-.38,-.12);
          vent(s*.176,.524,.274,.161,.084,4,-s*.1);
          box(orange,s*.344,.417,.251,.054,.119,.128,.014,s*.4);
          rail(steel,.025,[s*.147,-.401,-.217],[s*.193,-.66,-.217],[s*.179,-.713,-.164],[s*.175,-.715,.044]);
          box(base,s*.175,-.711,.052,.062,.048,.165,.007);
        }else if(type===2){
          panel(steel,[[.013,.398],[.062,.597],[.179,.646],[.432,.613],[.536,.49],[.486,.29],[.351,.275]],.255,.79,.046,-.37,-.25);
          panel(armor,[[.188,.366],[.268,.478],[.482,.426],[.559,.318],[.483,.22],[.345,.206]],.335,.312,.032,-.28,-.24);
          bolt(s*.363,.361,.33,.024);
          box(orange,s*.127,.522,.31,.049,.121,.122,.009,s*.21);
          panel(base,[[.041,-.419],[.387,-.364],[.439,-.472],[.321,-.608],[.075,-.598]],.281,.653,.041,.07);
          vent(s*.204,-.507,.303,.188,.109,4);
        }else{
          panel(steel,[[.013,.41],[.126,.603],[.296,.73],[.376,.695],[.441,.396],[.253,.291]],.277,.661,.044,-.51,-.17);
          panel(black,[[.179,.344],[.572,.428],[.488,.236],[.334,.158]],.297,.38,.031);
          panel(armor,[[.163,.351],[.463,.475],[.565,.403],[.38,.292],[.261,.276]],.368,.331,.027,-.22,-.34);
          panel(base,[[.124,.549],[.275,.666],[.283,.632],[.139,.519]],.247,.046,.006,-.51,-.17);
          panel(orange,[[.272,.366],[.437,.422],[.492,.395],[.397,.355]],.382,.066,.005,-.22,-.34);
          panel(steel,[[.187,-.434],[.455,-.205],[.51,-.259],[.332,-.647],[.252,-.614]],.32,.412,.039,.381,-.185);
          panel(base,[[.019,-.432],[.193,-.421],[.149,-.683],[.069,-.755]],.215,.453,.028,.53);
          bolt(s*.345,-.395,.357);
        }
      }
      box(black,0,.467,.241,.106,.146,.341,.021);
      box(armor,0,.478,.278,.069,.107,.161,.011);
      box(lamp,0,.482,.28,.025,.052,.017,0,0,.96);
      box(black,0,-.464,.286,.212,.122,.37,.023);
      vent(0,-.463,.287,.148,.067,3);
    });
  }
  // Turbine centres relative to the articulated wing pivots.
  const pods=[[.238,.016,.148,.71],[.389,.034,.218,1.17],[.384,-.214,.193,.865],[.415,.05,.269,.987]];
  function sideModel(type){
    return pack('wing'+type,({plate,box,lathe,bolt,vent,stripes,jet,rail,mark})=>{
      const [x,y,z,k]=pods[type];
      // Nested inner and outer shrouds with dark inlet, satin lip and copper slip rings.
      const rows=[[0,-.686,black],[.123,-.686,steel],[.183,-.675,black],[.199,-.642,base],[.214,-.54,steel],[.292,-.486,armor],[.31,-.435,base],[.31,-.315,black],[.301,-.31,steel],[.306,-.293,base],[.307,-.102,armor],[.315,-.082,steel],[.315,-.051,black],[.306,-.045,copper],[.306,-.034,armor],[.315,-.027,chrome,0,1],[.302,-.006,steel],[.292,0,armor],[.266,-.004,steel],[.255,-.022,base],[.249,-.054,black],[.249,-.171,black],[0,-.17]];
      lathe(x,y,rows.map(([r,d,c,e,w])=>[r*k,z+d*k,c,e,w]),24);
      for(let i=0;i<12;i++){
        const a=i*TAU/12;
        box(i%3?base:orange,x+.28*k*cos(a),y+.28*k*sin(a),z+.004,.026*k,.012*k,.021,0,a);
      }
      const strut=(u,v)=>rail(chrome,.026,[0,u,-.249],[x,v,-.303]);
      strut(.127,y+.141);strut(-.145,y-.141);
      rail(black,.034,[.02,-.119,-.154],[.087,-.211,-.128],[x,-.201,-.197]);
      if(type===0){
        // Long swept aerofoils separated by a trailing-edge actuator.
        plate(base,[[.027,.109],[.125,.28],[.879,.581],[.834,.391],[.388,.01],[.051,-.061]],-.257,.199,.026,-.12,-.74);
        plate(steel,[[.094,.197],[.201,.321],[.853,.581],[.763,.383],[.449,.198],[.183,.112]],-.124,.151,.021,-.12,-.74);
        mark(.431,.319,-.103,.139,-.12,-.74);
        plate(orange,[[.598,.474],[.775,.544],[.722,.394],[.551,.302]],-.275,.051,.005,-.12,-.74);
        plate(black,[[.432,.038],[.761,.344],[.699,.191],[.476,.001]],-.242,.152,.013,-.12,-.74);
        plate(armor,[[.059,-.116],[.254,-.084],[.652,-.438],[.595,-.438],[.132,-.268]],-.24,.19,.022,.24,-.47);
        rail(chrome,.016,[.115,-.222,-.114],[.486,-.309,-.267]);
        box(lamp,.822,.521,-.322,.053,.014,.087,0,.437,1.43);
        jet(.242,-.179,.751);
      }else if(type===1){
        plate(base,[[.01,.183],[.241,.236],[.461,-.27],[.092,-.255]],-.142,.346,.038);
        plate(steel,[[.109,.243],[.208,.413],[.321,.457],[.549,.444],[.685,.276],[.582,.296],[.393,.359],[.234,.284]],.131,.558,.029,-.37);
        box(orange,.41,.392,.175,.196,.079,.108,.012);
        mark(.412,.406,.181,.121);
        plate(armor,[[.171,-.23],[.611,-.239],[.572,-.469],[.501,-.533],[.289,-.531],[.224,-.453]],.081,.517,.037,.34);
        vent(.394,-.427,.087,.192,.081,3);
        bolt(.264,-.417,.068,.011);
        bolt(.519,-.417,.068,.011);
        jet(.39,-.493,1.318);
      }else if(type===2){
        // Twin upright motor housings, finned cooling cassettes, reinforced shoulders.
        plate(base,[[0,.299],[.549,.31],[.638,.168],[.625,-.454],[.061,-.455]],-.121,.562,.027);
        plate(armor,[[.057,.489],[.158,.731],[.472,.708],[.558,.345],[.058,.214]],-.203,.321,.023,-.23);
        vent(.298,.606,-.211,.217,.091,4);
        plate(armor,[[.061,.321],[.137,.471],[.562,.471],[.719,.347],[.683,-.346],[.571,-.462],[.146,-.437]],.038,.61,.056);
        plate(steel,[[.074,.357],[.128,.517],[.24,.588],[.553,.588],[.741,.416],[.697,.316],[.179,.298]],.236,.793,.041,-.31);
        stripes(.246,.468,.243,.103,.056,-.41,orange,3);
        mark(.455,.462,.244,.197,-.31);
        box(black,.381,.196,.198,.471,.312,.311,.03);
        vent(.38,.193,.221,.352,.25,7);
        rail(black,.018,[.622,-.301,-.328],[.718,-.107,-.351],[.726,.258,-.38],[.613,.456,-.518]);
        rail(steel,.011,[.622,-.301,-.266],[.72,-.107,-.291],[.73,.258,-.322],[.613,.456,-.461]);
        for(const s of [-1,1]){
          const u=.381+s*.248;
          box(armor,u,.164,.257,.083,.437,.263,.015);
          box(orange,u,.249,.26,.047,.116,.039,.006);
          bolt(u,.061,.264,.015);
        }
        plate(steel,[[.069,-.316],[.192,-.373],[.296,-.502],[.128,-.514],[.078,-.475]],.149,.586,.023,.35);
        plate(steel,[[.501,-.479],[.622,-.311],[.702,-.293],[.671,-.497],[.592,-.549]],.119,.616,.023,.35);
        jet(.379,-.544,1.67);
      }else{
        plate(armor,[[.021,.204],[.537,.224],[.631,-.148],[.015,-.201]],-.162,.566,.034);
        plate(base,[[.062,.351],[.704,.837],[.778,.795],[.744,.261],[.621,-.169],[.223,-.236]],-.121,.413,.045,-.39,-.16);
        plate(steel,[[.065,.238],[.23,.497],[.72,.873],[.691,.447],[.467,.271]],.081,.499,.044,-.64,-.236);
        plate(armor,[[.224,.328],[.652,.762],[.588,.454],[.451,.349]],.159,.154,.024,-.64,-.236);
        plate(orange,[[.406,.472],[.626,.687],[.531,.494]],.129,.102,.011,-.64,-.236);
        rail(chrome,.027,[.713,.581,-.202],[.767,.293,-.056],[.693,-.085,-.12],[.602,-.361,-.175]);
        rail(copper,.017,[.68,.533,-.207],[.713,.328,-.033],[.655,-.063,-.11],[.531,-.329,-.17]);
        plate(base,[[.091,-.156],[.669,-.119],[.641,-.365],[.479,-.739],[.378,-.71],[.244,-.33]],.062,.468,.041,.33,-.24);
        plate(steel,[[.186,-.287],[.609,-.24],[.472,-.722],[.391,-.724]],.136,.324,.039,.426,-.09);
        plate(armor,[[.255,-.302],[.511,-.292],[.441,-.573],[.391,-.557]],.217,.148,.021,.426,-.09);
        bolt(.402,-.382,.251,.026);
        mark(.416,-.472,.21,.119,.426,-.09);
        jet(.216,-.34,.97);
      }
    });
  }
  function eye(){
    return pack('iris',({lathe,box,face})=>{
      // Multicoated objective with focus barrel, calibration scale and recessed diaphragm.
      lathe(0,0,[[.382,.127,black],[.382,.257,steel],[.366,.28,armor],[.331,.283,chrome,0,1],[.326,.298,base],[.309,.298,black],[.303,.273,copper],[.294,.274,base],[.294,.297,black],[.281,.304,lamp,1.79],[.271,.304,black],[.262,.294,armor],[.256,.314,base],[.245,.319,black],[.229,.319,glass,-1],[.221,.331,glass,-1],[.197,.349,glass,-1],[.163,.367,glass,-1],[.116,.383,glass,-1],[.081,.391,glass,-1],[.034,.394,glass,-1],[0,.395]],48);
      for(let i=0;i<48;i++){
        const a=TAU*i/48;
        box(i%6?black:orange,cos(a)*.356,sin(a)*.356,.287,i%6?.013:.027,.01,.019,0,a);
      }
      for(let i=0;i<6;i++){
        const a=TAU*i/6+PI/12;
        box(black,cos(a)*.274,sin(a)*.274,.313,.027,.092,.021,.004,a);
        box(steel,cos(a)*.274,sin(a)*.274,.315,.017,.067,.012,0,a);
      }
    });
  }
  function rotor(){
    return pack('rotor',({lathe,face})=>{
      lathe(0,0,[[.092,-.171,base],[.092,-.092,steel],[.08,-.074,armor],[.079,-.059,black],[.073,-.053,steel],[.049,-.018,chrome],[.022,.003,armor],[.009,.007,black],[0,.009]],20);
      for(let i=0;i<19;i++){
        const a=TAU*i/19,r=(rad,b,d)=>[rad*cos(a+b),rad*sin(a+b),d];
        const tips=[[r(.074,.04,-.078),r(.074,-.272,-.127)],[r(.139,.068,-.065),r(.139,-.221,-.138)],[r(.197,.146,-.069),r(.197,-.113,-.142)],[r(.249,.317,-.085),r(.249,.054,-.153)]];
        for(let j=0;j<3;j++){
          const [a,b]=tips[j],[c,d]=tips[j+1];
          face(0x28292a,-.5,[a,b,d,c]);face(armor,0,[a,c,[c[0],c[1],c[2]-.009],[a[0],a[1],a[2]-.009]],1);
        }
      }
    });
  }
  function halo(){
    return pack('gyro',({box,lathe})=>{
      lathe(0,0,[[.913,-.104,armor],[.913,.041,steel],[.893,.061,base],[.872,.061,black],[.865,.027,lamp,.92],[.852,.027,armor],[.846,.052,steel],[.823,.052,base],[.799,.029,black],[.799,-.089,armor],[.913,-.104]],64);
      for(let i=0;i<16;i++){
        const a=TAU*i/16;
        box(base,.87*cos(a),.87*sin(a),.085,.156,.141,.199,.018,a);
        box(i%4?steel:orange,.887*cos(a),.887*sin(a),.101,.102,.091,.068,.011,a);
        box(black,.894*cos(a),.894*sin(a),.104,.025,.053,.025,.003,a);
        for(const s of [-1,1]){
          const b=a+.108*s;
          box(armor,.907*cos(b),.907*sin(b),.073,.059,.018,.187,.004,b);
        }
      }
    });
  }
  // Tileable grain, directional scuffs and chipped surfaces. Mips keep distant models stable.
  const grain=(()=>{
    const n=256,p=new Uint8Array(n*n*4);
    let seed=277;
    const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
    for(let i=0;i<n*n;i++){
      p[4*i]=rand()*255;p[4*i+1]=rand()*195+rand()*60;
      p[4*i+2]=rand()*125;p[4*i+3]=255;
    }
    for(let i=0;i<330;i++){
      const x=rand()*n,y=rand()*n,a=rand()*PI,l=rand()**3*61+3;
      for(let j=0;j<l;j++){
        const k=4*(((x+j*cos(a))&255)+n*((y+j*sin(a))&255));
        p[k+2]=145+110*rand();
      }
    }
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=n;
    const g=canvas.getContext('2d');
    g.scale(1,2.56);
    g.font='900 62px sans-serif';g.fillText('VX–08',2,59);
    g.fillRect(5,70,217,3);
    for(let i=0;i<30;i++)g.fillRect(5+i*7,79,1+rand()*5,16);
    const alpha=g.getImageData(0,0,n,n).data;
    for(let i=0;i<p.length;i+=4)p[i+3]=alpha[i+3];
    const tex=new T.DataTexture(p,n,n);tex.needsUpdate=true;
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.generateMipmaps=true;tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;
    return tex;
  })();
  function coating(status){
    const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.47,metalness:.72,envMapIntensity:.76});
    mat.onBeforeCompile=shader=>{
      shader.uniforms.pulse=status;shader.uniforms.grainTex={value:grain};
      const vary='varying vec3 pLocal;varying float mirror; varying vec2 alloy;\n';
      shader.vertexShader=vary+'attribute vec2 finish;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        pLocal=position;alloy=finish;mirror=dot(cross(modelMatrix[0].xyz,modelMatrix[1].xyz),modelMatrix[2].xyz);`);
      shader.fragmentShader=vary+'uniform vec3 pulse;uniform sampler2D grainTex;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec2 gUV=(pLocal.xy+vec2(.49,.63)*pLocal.z);
        vec3 grain=texture2D(grainTex,gUV*2.).rgb;
        vec3 dirt=texture2D(grainTex,gUV*.141).rgb;
        float wear=alloy.y*smoothstep(.36,.92,dirt.g+.55*(grain.g-.5));
        float scrape=smoothstep(.47,.76,grain.b);
        float paint=smoothstep(.144,.42,diffuseColor.r-diffuseColor.g);
        float rubber=1.-smoothstep(.008,.041,diffuseColor.g);
        if(alloy.x==0.){
          diffuseColor.rgb*=.72+grain.g*.19+dirt.r*.31;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.59,.61,.63),.47*wear+scrape*.23);
        }`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=clamp(.335+rubber*.19+.16*(dirt.r-.44)+.148*(grain.r-.54)-wear*.21,.135,.71);
        if(alloy.x< -.75 && alloy.x> -1.25)roughnessFactor=.12;`)
      .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
        metalnessFactor=clamp(.68-paint*.33-rubber*.53+wear*.27,.09,.91);`)
      .replace('#include <opaque_fragment>',`
        vec3 view=normalize(vViewPosition);
        vec3 refl=reflect(-view,normal);
        float grazing=pow(max(0.,1.-dot(view,normal)),3.);
        float sheet=smoothstep(.46,.82,refl.y)*(1.-.82*smoothstep(.79,.97,refl.y));
        vec3 studio=vec3(.77,.866,1.)*(.072*sheet+.42*grazing);
        outgoingLight+=studio*(.247+metalnessFactor)+vec3(.32,.34,.36)*wear*(.12+sheet*.34);
        float shadow=smoothstep(.24,.55,dot(normal,vec3(.3,.58,.75)));
        vec3 neutral=vec3(dot(outgoingLight,vec3(.3,.58,.12)));
        outgoingLight=mix(outgoingLight,neutral,.21*(1.-paint));
        outgoingLight*=.71+.29*pulse.z;
        outgoingLight*=vec3(.76,.82,.87)*(.61+.62*shadow+.28*sheet);
        outgoingLight*=1.-.53*rubber;
        outgoingLight+=vec3(.334,.069,.005)*paint;
        outgoingLight+=vec3(.087,.099,.117)*pow(max(0.,normal.z),7.)*smoothstep(.17,.54,diffuseColor.r);
        outgoingLight+=vec3(.039,.004,.001)*(1.-smoothstep(.32,.49,length(pLocal.xy)))*(1.+pulse.x)*smoothstep(.169,.242,pLocal.z);
        vec3 glow=mix(vec3(1.,.034,.003),vec3(1.,.001,.221),pulse.x);
        if(alloy.x>0.)outgoingLight=glow*alloy.x*(1.92+1.6*pulse.x);
        if(alloy.x<= -2.){
          float ink=texture2D(grainTex,vec2(mirror>0.?-alloy.x-2.:alloy.x+3.,1.-alloy.y)).a;
          if(ink<.37)discard;
          outgoingLight=vec3(.012,.014,.016)+vec3(.033*grain.r);
        }
        if(alloy.x> -.75 && alloy.x< -.25){
          outgoingLight*=.33+.59*smoothstep(-.14,-.074,pLocal.z);
        }
        if(alloy.x< -.75 && alloy.x> -1.25){
          float r=length(pLocal.xy);
          float a=atan(pLocal.y,pLocal.x);
          float diaphragm=pow(.5+.5*cos(a*22.+r*24.),5.)*.27;
          float barrel=exp(-abs(r-.178)*153.)*.41;
          float energy=exp(-r*r*(194.-pulse.x*85.))*(3.46+pulse.x*2.9);
          float streak=.048*exp(-abs(pLocal.y)*124.);
          vec3 lens=vec3(.019,.002,.007)+glow*(energy+barrel+diaphragm*exp(-abs(r-.124)*22.)+streak);
          lens+=vec3(2.,1.75,.97)*pow(max(0.,1.-r/.074),2.8);
          vec3 glintDir=normalize(vec3(-.51,.642,.69));
          float glint=pow(max(0.,dot(glintDir,refl)),330.);
          float film=pow(max(0.,dot(normalize(vec3(.26,.8,.5)),refl)),12.);
          outgoingLight=outgoingLight*.43+lens+vec3(.45,.63,.94)*(.55*sheet+.27*film)+vec3(1.,.98,.93)*glint*1.57;
        }
        outgoingLight=mix(outgoingLight,vec3(2.3,1.15,.96),pulse.y*.95);
        #include <opaque_fragment>`);
    };
    return mat;
  }
  const glowMap=(()=>{
    const n=128,p=new Uint8Array(n*n*4);
    for(let i=0;i<n*n;i++){
      const r=Math.hypot((i%n-63.5)/64,(Math.floor(i/n)-63.5)/64);
      const y=Math.abs(Math.floor(i/n)-63.5)/64;
      const glow=Math.exp(-r*5.7)*1.35+.84*Math.exp(-y*98)*Math.max(0,1-r)**1.31;
      p.set([255,255,255,Math.min(255,Math.floor(glow*255))],i*4)
    }
    const tex=new T.DataTexture(p,n,n);tex.needsUpdate=true;tex.magFilter=T.LinearFilter;return tex
  })();
  window.makeDrone=(type=0)=>{
    const model=new T.Group(), body=new T.Group(), status={value:new T.Vector3()};
    const mat=coating(status);
    model.add(body);
    const add=(geo,parent=body,x=0,y=0,z=0)=>{
      const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m
    };
    add(chassis(type));
    const lens=add(eye());
    const wings=[-1,1].map(s=>{
      const m=add(sideModel(type),body,s*.52);m.scale.x=s;
      const [x,y,z,k]=pods[type],fan=add(rotor(),m,x,y,z);fan.scale.setScalar(k);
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
      lens.rotation.z=.142*sin(t*1.61)+k*PI*.316;
      lens.position.z=k*.063;
      if(crown)crown.rotation.z=-t*.39+k*PI*.3;
      for(const {m,fan,s} of wings){
        m.rotation.z=s*(sin(t*(type===0?6.5:2.8))*(type===0?.15:.065)+k*.091);
        m.position.y=cos(t*3.36+s*.26)*.039;
        m.position.x=s*(.52+.083*k);
        fan.rotation.z=t*4.27+k*1.23
      }
      bloom.position.z=.408+k*.09;
      bloom.scale.setScalar(1.82+k*1.62+k*k*sin(t*28)*.19);
      bloom.material.color.setRGB(1,k*.014,.004+k*.427);
      bloom.material.opacity=.72+sin(11*t)*.044+.26*k
    };
    model.userData.update(0);return model
  };
})();
