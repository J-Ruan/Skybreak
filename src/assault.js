// Manufactured surfaces for the five rifles. Z runs from muzzle to butt.
window.assaultModel=function(id,tools){
  const {T,kit,group,canvas,label,unit,steel,titan,smoke,ink,dark,shell,orange,brass,black,seam,walnut,sand}=tools;
  const {PI,cos,sin}=Math,ax=[0,0,PI/2],up=[0,0,0],left=[0,-PI/2,0];
  const g=group(unit),mag=group(g),body=kit(g),m=kit(mag);
  const runner=id!==2?sceneryObjects(()=>group(g)):null,moving=runner&&kit(runner);
  const {box,band,ring,bolt,pipe}=body;
  const aug=id===1,ak=id===2,scar=id===3,arx=id===5,ace=id===6;
  const len=[0,1.203,1.235,1.164,0,1.062,1.142][id],sy=ak?.161:.236;
  const blued=[0x292a2b,.72,.4,.56],anodized=[0xae8a57,.71,.33,.54],
    green=[0x586047,.13,.55,.27],moss=[0x374137,.09,.53,.29],
    tan=[0x987545,.16,.51,.28],oxide=[0x3d4040,.68,.38,.63],
    resin=[0x222426,.08,.47,.2],stain=[0x602819,.1,.39,-2],
    cherry=[0xb76232,.08,.35,-2],beech=[0xc77735,.09,.38,.15];
  // Cut a side outline from a slab with a small chamfer on both faces.
  function profile(points,w,c,x=0,b=.003,out=body){
    const s=new T.Shape();
    points.forEach(([z,y],i)=>i?s.lineTo(z,y):s.moveTo(z,y));s.closePath();
    const geo=new T.ExtrudeGeometry(s,{depth:w-2*b,bevelThickness:b,bevelSize:b,bevelSegments:2});
    out.add(geo,x+w*.5-b,0,0,c,left)
  }
  function pin(x,y,z,r=.01,coat=oxide){
    ring(x,y,z,r+.002,.004,dark,ax,14);
    ring(x-.003,y,z,r,.005,coat,ax,14);
    ring(x-.006,y,z,r*.47,.002,dark,ax,6);
    box(x-.007,y-r*.55,z,.002,.006,.002,steel,.0005)
  }
  function selector(x,y,z){
    ring(x,y,z,.023,.01,dark,ax,20);ring(x-.007,y,z,.019,.014,oxide,ax,20);
    box(x-.01,y+.005,z+.023,.018,.019,.07,smoke,.005,[-.22,0,0]);
    for(let i=0;i<4;i++)box(x-.02,y+.006+i*.0019,z+.024+i*.008,.004,.014,.004,titan,.001,[-.22,0,0]);
    box(x-.02,y-.004,z-.009,.004,.004,.021,shell,.001,[-.22,0,0]);
    for(let i=0;i<3;i++){
      const a=-.74+i*.75;
      ring(x,y+.033*sin(a),z-.035*cos(a),.004,.007,i===1?orange:shell,ax,8)
    }
  }
  function carry(x,y,z,r=.022){
    ring(x,y,z,r,.012,ink,ax,16);ring(x-.006,y,z,r*.74,.008,steel,ax,20);
    ring(x-.011,y,z,r*.59,.005,dark,ax,16);
    band(x-.018,y-.018,z,.026,.005,oxide,[0,PI/2,.3],16)
  }
  function rail(rear,n,c){
    const dz=.026;
    box(0,.092,rear-(n-1)*dz/2,.087,.03,dz*n,c,.003);
    for(let j=0;j<n;j++){
      const z=rear-j*dz;
      box(0,.11,z,.11,.021,.016,c,.003,undefined,0,-.03);
      if(j%4===1)box(-.046,.1205,z,.008,.0009,.0025,seam,.0002)
    }
  }
  function muzzle(size,flutes,brake){
    const front=-len,back=front+size;
    ring(0,0,(back-.27)*.5,.026,-back-.25,oxide);
    ring(0,0,back+.01,.033,.042,titan,undefined,12);
    ring(0,0,front+size*.5,.035,size,blued,undefined,24,.019);
    for(let i=0;i<3;i++)band(0,0,back-.012*i,.034,.0023,i===0?steel:ink,undefined,20);
    for(let i=0;i<flutes;i++){
      const a=i*2*PI/flutes;
      box(.035*sin(a),.035*cos(a),front+size*.32,.014,.004,size*.43,dark,.001,[0,0,-a]);
      if(brake)box(.035*sin(a),.035*cos(a),front+size*.605,.009,.005,size*.09,dark,.002,[0,0,-a])
    }
    band(0,0,front+.004,.033,.0023,smoke)
  }
  function grip(c){
    profile([[.054,-.1],[.198,-.107],[.197,-.154],[.242,-.362],[.128,-.376],[.061,-.203]],.105,c,0,.009);
    box(0,-.366,.181,.116,.028,.127,ink,.008,[-.139,0,0]);
    for(let i=0;i<12;i++)box(-.051,-.198-i*.013,.129+i*.0038,.009,.007,.099,ak?stain:resin,.002,[-.11,0,0]);
    box(0,-.118,.04,.064,.065,.046,c,.014,[.32,0,0]);
    pipe([[0,-.12,.089],[0,-.193,.056],[0,-.194,-.023],[0,-.179,-.041],[0,-.12,-.047]],.011,ak?blued:c,12,7);
    pipe([[0,-.122,.015],[0,-.147,.009],[0,-.176,.023]],.008,titan,7,8)
  }
  function magazine(z0,curve,depth,c,polymer){
    const path=(y,dz=0)=>[z0-curve*(y+.1)**2+dz,y];
    const strip=(a,b)=>[...Array.from({length:11},(_,i)=>path(-.074-.04*i,a)),...Array.from({length:11},(_,i)=>path(-.474+.04*i,b))];
    profile(strip(-depth,depth),.106,c,0,.004,m);
    for(const k of [-1,1]){
      for(let j=-2;j<=2;j++){
        const z=j*depth*.36;
        const points=Array.from({length:6},(_,i)=>{
          const [q,y]=path(-.169-.054*i,z);
          return [k*.053,y,q]
        });
        m.pipe(points,polymer?.005:.004,polymer?resin:oxide,9,5)
      }
    }
    for(let i=0;i<(polymer?5:1);i++){
      const [z,y]=path(-.187-i*.066);
      m.box(0,y,z,.119,.013,depth*2+.01,polymer?resin:blued,.003)
    }
    const [z,y]=path(-.47);
    m.box(0,y,z,.123,.031,depth*2+.02,ink,.005);
    m.box(0,y+.024,z+.018*curve,.11,.016,depth*2+.006,c,.003);
    if(aug){
      for(let j=0;j<6;j++){
        const [zz,yy]=path(-.236-.03*j);
        m.box(-.055,yy,zz,.004,.012,.023,brass,.001)
      }
    }
  }
  // Small enamel proof marks and serial stencils on the visible left face.
  function stamp(x,y,z,w,h,title,spec,darkInk=false){
    const {ctx:c,map}=canvas(512,160);
    c.fillStyle=darkInk?'#1d1713':'#f1eadb';c.globalAlpha=.85;
    c.font='900 76px sans-serif';c.fillText(title,0,69,505);
    c.fillRect(1,83,506,4);c.font='bold 46px monospace';c.fillText(spec,0,139,504);
    c.globalCompositeOperation='destination-out';
    for(let i=0;i<650;i++)c.fillRect(i*137%512,(i*53+i*i)%160,i%6+2,i%3+1);
    label(g,x,y,z,w,h,left,map)
  }
  function inventory(x,y,z,rot,w){
    const {ctx:c,map}=canvas(512,172);
    c.fillStyle='#b4b0a3';c.fillRect(0,0,512,172);c.fillStyle='#151b1d';
    c.fillRect(0,0,148,172);c.fillStyle='#f9a438';c.font='900 102px monospace';c.fillText('0'+id,9,124);
    c.fillStyle='#1d2122';c.font='bold 44px monospace';c.fillText('SB–07  '+(3281+id*53),162,146,342);
    for(let i=0;i<57;i++)c.fillRect(167+6*i,20,1+(5*i*i+i)%5,77);
    label(g,x,y,z,w,w*.336,rot,map)
  }
  function butt(z,y,w,h,angle){
    box(0,y,z,w,h,.044,black,.016,[angle,0,0]);
    for(let i=-5;i<=5;i++)box(0,y+i*h*.082,z+.021+i*h*.082*angle,w*.88,.011,.012,resin,.004,[angle,0,0])
  }
  function vent(x,y,z,w,h,angle=0){
    box(x,y,z,.007,h+.007,w+.005,oxide,.003,[angle,0,0]);
    box(x-.002,y+.001,z,.008,h,w,dark,.003,[angle,0,0])
  }
  function gasBlock(z){
    ring(0,0,z,.047,.08,blued,undefined,12);
    box(0,.038,z,.076,.128,.082,oxide,.016);
    box(0,.081,z,.082,.036,.1,ink,.008);
    pin(-.039,.048,z,.013);
    ring(0,.061,z-.058,.024,.053,titan,undefined,8)
  }
  function sideRail(x,y,z,count,c=blued){
    box(x,y,z,.025,.074,count*.027,c,.004);
    for(let i=0;i<count;i++)box(x-.014,y,z+(i-(count-1)/2)*.027,.015,.09,.016,c,.003);
    for(const end of [-1,1])pin(x-.022,y,z+(count-3)*.0135*end)
  }
  if(aug){
    // AUG A3. Sculpted continuous polymer shell and a low, floating rail.
    muzzle(.161,5,true);
    profile([[-.216,.039],[.582,.049],[.769,.035],[.765,-.272],[.68,-.239],[.54,-.166],[.389,-.166],[.236,-.084],[.066,-.105],[-.17,-.089]],.18,green,0,.016);
    butt(.799,-.112,.198,.35,.023);
    box(0,.033,.476,.174,.065,.498,green,.03);
    box(0,-.087,.607,.188,.172,.265,green,.037,undefined,-.18);
    box(0,-.128,.377,.172,.099,.205,moss,.016,undefined,-.2);
    box(0,-.171,.379,.179,.018,.207,green,.003);
    for(let i=0;i<5;i++)box(-.086,-.126,.329+i*.027,.005,.044,.012,green,.002);
    box(0,.052,.418,.144,.026,.37,green,.01);
    for(const k of [-1,1])box(k*.06,.064,.354,.002,.002,.217,moss,.001);
    magazine(.39,.38,.074,[0x694c31,.12,.31,.26],true);
    grip(green);
    profile([[-.079,-.055],[-.118,-.248],[-.052,-.329],[.149,-.356],[.156,-.392],[-.073,-.368],[-.147,-.277],[-.135,-.056]],.083,green,0,.01);
    box(0,-.045,-.105,.201,.113,.384,green,.038);
    ring(0,.013,-.362,.07,.453,smoke,undefined,12);
    box(0,.062,-.137,.14,.051,.62,blued,.012);
    rail(.156,23,blued);
    box(-.074,.015,-.22,.027,.061,.499,oxide,.008);
    vent(-.087,.012,-.235,.41,.026);
    moving.box(-.104,.014,-.399,.054,.051,.073,ink,.014);
    moving.box(-.14,.029,-.406,.111,.048,.063,green,.015,[0,.28,-.28]);
    for(let i=0;i<5;i++)moving.box(-.189,.01+i*.009,-.415,.01,.004,.058,moss,.002);
    ring(0,0,-.597,.05,.111,blued);
    ring(0,0,-.801,.031,.302,titan);
    ring(.072,.008,-.548,.035,.185,oxide);
    for(let j=0;j<6;j++)band(0,0,-.589+j*.018,.056,.004,oxide,undefined,16);
    box(0,-.066,-.485,.164,.107,.153,moss,.019);
    pin(-.081,-.068,-.479,.024);
    ring(0,-.23,-.475,.054,.277,green,[.075,0,0],16);
    for(let i=0;i<6;i++)ring(0,-.156-i*.033,-.47-i*.0024,.056,.013,moss,[.075,0,0],16);
    box(-.094,.003,.377,.011,.078,.198,moss,.006);
    box(-.101,.001,.374,.006,.067,.173,green,.003);
    box(-.095,-.06,.252,.017,.044,.064,resin,.004);
    pin(-.091,-.033,.149,.017);carry(-.091,-.04,.685);
    for(let i=0;i<7;i++)box(-.096,-.109,.54+i*.024,.006,.072,.012,moss,.002,[-.38,0,0]);
    stamp(-.102,-.047,-.077,.156,.045,'AUG  A3','5.56  /  39422');
    inventory(-.094,-.057,.363,left,.116)
  }
  if(ak){
    // Rolled steel cover, ribbed spine, pinned front post and leaf sight.
    ring(0,0,-.688,.028,1.069,blued);
    ring(0,0,-1.189,.034,.09,oxide,undefined,24,.018);
    ring(0,0,-1.138,.039,.021,blued,undefined,16);
    box(0,-.018,-1.216,.071,.047,.042,blued,.008,[-.49,0,0]);
    ring(0,-.049,-.818,.007,.567,titan,undefined,10);
    box(0,-.038,-1.067,.026,.058,.044,blued,.005);
    box(0,-.046,-.901,.028,.049,.022,ink,.005);
    ring(0,.064,-.56,.035,.568,blued);
    profile([[-.863,.083],[-.925,.017],[-.917,-.011],[-.828,-.009],[-.805,.08]],.054,oxide);
    ring(0,0,-.897,.042,.066,ink);
    box(0,.042,-1.066,.056,.122,.042,blued,.005,undefined,.15);
    ring(0,.098,-1.056,.032,.092,oxide,ax,16);
    pin(-.046,.098,-1.056,.019);
    for(const k of [-1,1])pipe([[.023*k,.096,-1.056],[.042*k,.132,-1.056],[.039*k,.167,-1.056],[.025*k,.189,-1.056]],.009,blued,8,6);
    box(0,.131,-1.056,.009,.061,.012,ink,.002);
    box(0,.157,-1.056,.009,.006,.013,orange,.001);
    // Laminated wood and ferrules.
    box(0,-.043,-.53,.169,.133,.438,cherry,.031,undefined,-.27);
    box(0,-.086,-.534,.179,.056,.291,walnut,.025,undefined,-.2);
    box(0,.062,-.526,.126,.084,.312,walnut,.039);
    for(let i=0;i<6;i++){
      const y=-.082+i*.014;
      pipe([[-.084,y,-.689],[-.084,y+.005*sin(i),-.62],[-.085,y+.004,-.54],[-.085,y-.003,-.436],[-.084,y,-.344]],.0018,i%2?stain:beech,9,4)
    }
    for(const z of [-.645,-.584,-.476,-.415])vent(-.081,.012,z,.045,.018);
    for(const z of [-.716,-.336]){
      box(0,-.033,z,.179,.139,.033,blued,.01);
      box(0,.061,z,.136,.098,.051,oxide,.023)
    }
    carry(-.093,-.017,-.72);
    box(0,-.051,.007,.153,.148,.612,blued,.009);
    box(0,.004,.005,.161,.074,.611,oxide,.017);
    ring(0,.032,.015,.069,.568,blued);
    for(const z of [-.153,.041,.231]){
      band(0,.033,z,.069,.004,oxide);
      band(0,.033,z+.008,.069,.003,oxide)
    }
    box(0,.011,.282,.148,.135,.074,blued,.024);
    box(0,.05,.323,.066,.042,.023,dark,.007);
    box(0,.05,.339,.058,.033,.021,titan,.008);
    for(let i=-2;i<=2;i++)box(i*.009,.05,.35,.003,.026,.003,ink,.001);
    for(const z of [-.274,-.23,-.105,.096,.211,.268])pin(-.077,-.071,z,.009);
    box(-.076,-.048,-.152,.013,.046,.113,oxide,.014);
    box(-.086,-.014,-.207,.021,.061,.145,ink,.006);
    box(-.101,-.016,-.257,.048,.017,.083,titan,.004,[.21,0,0]);
    pin(-.126,-.016,-.278,.011);
    box(0,.081,-.263,.119,.105,.174,blued,.012);
    box(0,.126,-.244,.081,.026,.216,oxide,.005,[-.069,0,0]);
    for(let i=0;i<9;i++){
      box(0,.143-i*.0012,-.161-i*.018,i%2?.031:.052,.002,.004,steel,.0004)
    }
    box(0,.13,-.294,.128,.036,.038,titan,.004);
    for(const k of [-1,1])box(.031*k,.147,-.141,.037,.037,.022,ink,.003);
    box(0,.137,-.137,.095,.011,.018,blued,.003);
    profile([[.312,.033],[.386,.022],[.781,-.011],[.804,-.262],[.634,-.218],[.534,-.164],[.379,-.124],[.305,-.097]],.14,walnut,0,.012);
    box(0,-.034,.339,.152,.133,.04,blued,.012);
    box(0,.031,.375,.071,.013,.097,blued,.003);
    bolt(0,.039,.397,.012,'y');
    box(0,-.003,.586,.151,.081,.379,cherry,.03,[.08,0,0]);
    // Feathered amber growth lines, inset in the lacquered sides of the stock.
    const grain=canvas(768,384),c=grain.ctx;
    c.beginPath();c.moveTo(0,10);c.lineTo(768,73);c.lineTo(768,383);
    c.bezierCurveTo(648,368,404,250,0,197);c.closePath();c.clip();
    for(let i=0;i<126;i++){
      const start=2.6*i-85;
      c.beginPath();c.moveTo(0,start);c.lineWidth=1+1.1*cos(i)**2;
      c.bezierCurveTo(160,start+7*sin(i*.7),305,start*1.31+25*sin(i*.26),526,1.34*start+84);
      c.quadraticCurveTo(673,1.4*start+98+8*sin(i*.1),768,1.48*start+134);
      c.strokeStyle=i%4?'#4915045a':'#ffb1517a';c.stroke()
    }
    label(g,-.071,-.104,.569,.397,.25,left,grain.map);
    ring(0,.0,.289,.05,.033,blued);
    for(let k=-1;k<=1;k+=2)bolt(k*.046,.016,.319,.007,'z');
    butt(.817,-.132,.152,.277,-.083);
    grip(stain);
    magazine(-.151,1.39,.085,blued,false);
    stamp(-.079,-.067,.006,.137,.042,'AKM   7.62','No. 78–13467');
    inventory(0,-.004,.321,up,.096)
  }
  if(scar){
    // SCAR-L. Long clear-anodized extrusion, recessed shuttle, folding cheek riser.
    muzzle(.134,6,true);gasBlock(-.847);
    ring(0,.047,-.755,.024,.228,blued);
    box(0,.01,-.244,.167,.161,1.05,anodized,.021);
    box(0,-.073,-.488,.154,.067,.571,sand,.012);
    box(0,.045,-.238,.184,.049,1.033,anodized,.013);
    rail(.257,40,sand);
    box(0,.09,.309,.093,.012,.023,blued,.003);
    for(let j=0;j<7;j++)box(-.033+j*.011,.098,.309,.005,.005,.022,titan,.001);
    for(const k of [-1,1])bolt(k*.063,.046,.322,.01,'z');
    box(-.087,.017,-.031,.016,.049,.533,sand,.008);
    vent(-.096,.019,-.04,.5,.029);
    moving.box(-.111,.019,-.225,.055,.031,.052,titan,.006);
    moving.box(-.156,.019,-.237,.084,.043,.057,ink,.012,[0,-.28,0]);
    for(let i=0;i<6;i++)moving.box(-.13-.011*i,.019,-.256-.003*i,.004,.039,.004,oxide,.001);
    for(let i=0;i<7;i++){
      vent(-.084,.008,-.411-i*.052,.033,.029);
      box(-.091,.056,-.4-i*.052,.004,.007,.033,sand,.001)
    }
    sideRail(-.089,-.064,-.564,14);
    for(const z of [-.738,-.352,-.265,.15,.233])pin(-.086,-.031,z,.011);
    profile([[-.262,-.061],[.189,-.061],[.219,-.12],[.185,-.153],[.028,-.129],[-.058,-.134],[-.07,-.183],[-.252,-.189]],.157,tan,0,.007);
    selector(-.08,-.1,.084);
    box(-.083,-.109,-.041,.022,.039,.064,ink,.006);
    for(let i=0;i<6;i++)box(-.096,-.108,-.064+i*.009,.005,.031,.005,oxide,.001);
    grip(tan);magazine(-.16,.63,.082,oxide,false);
    box(0,.002,.289,.202,.186,.064,tan,.01);
    for(let j=0;j<3;j++)ring(-.093,-.06+j*.064,.305,.029,.059,j===1?ink:sand,up,16);
    bolt(-.094,.097,.305,.014,'y');
    box(0,-.014,.404,.174,.153,.181,tan,.022);
    box(-.087,-.021,.386,.015,.084,.076,ink,.012);
    for(let j=0;j<4;j++)box(-.098,-.049+j*.018,.385,.012,.009,.069,titan,.003);
    profile([[.453,.025],[.786,.016],[.801,-.264],[.612,-.22],[.488,-.135],[.427,-.101]],.157,tan,0,.008);
    box(0,.031,.599,.177,.098,.297,sand,.031,undefined,.48);
    box(-.079,-.093,.62,.012,.07,.198,sand,.008);
    for(let j=0;j<6;j++)box(-.085,-.091,.56+j*.026,.007,.052,.014,tan,.002,[-.25,0,0]);
    carry(-.082,-.169,.733,.019);butt(.809,-.108,.181,.321,-.035);
    stamp(-.08,-.142,-.164,.144,.044,'SCAR–L','5.56 × 45',true);
    inventory(-.087,-.035,.029,left,.129);
    stamp(-.095,.056,-.004,.217,.019,'SCAR–L  /  CQC','FIELD  0316',true)
  }
  if(arx){
    // ARX. Broad tapered receiver, radial vents, integral sling loop.
    const polymer=[0x4d5053,.1,.48,.26],lower=[0x363738,.09,.63,.16];
    muzzle(.149,5,false);gasBlock(-.806);
    profile([[-.721,.066],[.24,.082],[.301,.04],[.297,-.065],[.197,-.13],[-.18,-.125],[-.33,-.087],[-.638,-.093],[-.753,-.034]],.174,polymer,0,.012);
    box(0,.071,-.205,.138,.05,.931,lower,.021,undefined,-.14);
    rail(.234,36,blued);
    for(const k of [-1,1])bolt(k*.053,.051,.312,.012,'z');
    box(0,.085,.265,.093,.023,.046,oxide,.004);
    for(let n=0;n<7;n++)box(n*.011-.033,.098,.268,.005,.005,.028,smoke,.001);
    box(-.085,.014,-.048,.04,.094,.525,lower,.024);
    vent(-.107,.019,-.057,.439,.048);
    box(-.109,.018,-.028,.007,.035,.271,titan,.003);
    moving.box(-.121,.02,-.211,.06,.042,.046,blued,.012);
    moving.ring(-.149,.02,-.211,.029,.086,resin,ax,14);
    for(let i=0;i<5;i++)moving.ring(-.133-i*.014,.02,-.211,.031,.006,smoke,ax,14);
    for(let k=0;k<6;k++)vent(-.089,.019,-.367-k*.052,.031,.065,-.31);
    sideRail(-.095,-.052,-.494,12,ink);
    box(0,-.081,-.5,.156,.064,.362,lower,.02);
    for(let j=0;j<9;j++)box(0,-.091,-.344-j*.039,.163,.053,.023,resin,.009);
    profile([[-.27,-.084],[.173,-.084],[.208,-.144],[.001,-.148],[-.043,-.193],[-.261,-.189]],.169,lower,0,.006);
    box(0,-.179,-.146,.192,.033,.232,resin,.008);
    pin(-.091,-.063,.167,.018);pin(-.087,-.111,-.044,.019);
    selector(-.09,-.093,.059);
    for(const z of [-.298,.226])pin(-.093,.001,z,.017);
    grip(resin);magazine(-.147,.41,.084,blued,false);
    carry(-.09,-.035,.245);
    box(0,.024,.282,.169,.131,.058,lower,.021);
    ring(-.073,.014,.312,.034,.157,oxide,up,16);
    ring(0,-.029,.523,.072,.398,lower,undefined,10);
    box(0,-.009,.565,.169,.117,.403,polymer,.024,undefined,.55);
    for(let i=0;i<8;i++)vent(-.086,-.029,.427+i*.037,.019,.042,-.25);
    profile([[.357,-.064],[.773,-.023],[.784,-.241],[.672,-.222],[.679,-.143],[.384,-.11]],.123,lower,0,.009);
    butt(.803,-.103,.164,.296,-.028);
    stamp(-.089,-.137,-.161,.14,.036,'ARX  160','5.56 /  AF  0258');
    inventory(-.091,-.055,-.14,left,.113)
  }
  if(ace){
    // ACE 32. Dark phosphated upper with a ribbed forest-green furniture set.
    muzzle(.109,6,true);gasBlock(-.928);
    ring(0,.057,-.803,.039,.255,oxide);
    for(let j=0;j<6;j++)ring(0,.058,-.825+j*.022,.044,.011,blued,undefined,12);
    ring(0,-.043,-.661,.009,.397,titan,undefined,10);
    box(0,-.033,-.003,.169,.164,.632,blued,.014);
    box(0,.042,-.036,.159,.108,.648,oxide,.034);
    box(0,.023,-.539,.169,.137,.384,moss,.022);
    box(0,.079,-.517,.12,.04,.439,blued,.011);
    rail(.247,38,ink);
    box(-.087,-.001,-.044,.014,.061,.525,smoke,.005);
    vent(-.099,-.003,-.03,.462,.027);
    moving.box(-.111,-.003,-.196,.063,.041,.049,titan,.005);
    moving.ring(-.146,.013,-.196,.03,.071,ink,[0,0,1.08],14);
    moving.ring(-.168,.026,-.196,.034,.029,oxide,[0,0,1.08],14);
    for(let j=0;j<4;j++)box(-.087,.05,-.427-j*.075,.007,.024,.049,dark,.003,[-.11,0,0]);
    box(0,-.061,-.512,.187,.126,.443,moss,.022);
    for(let j=0;j<12;j++){
      box(0,-.043,-.332-j*.033,.209,.131,.019,green,.008,[-.168,0,0]);
      box(-.105,-.041,-.332-j*.033,.003,.048,.009,moss,.001,[-.168,0,0])
    }
    carry(-.093,-.023,-.711);
    box(0,-.092,.004,.17,.08,.578,moss,.026);
    box(0,-.126,-.173,.181,.073,.212,green,.012,undefined,.17);
    for(const z of [-.28,-.235,-.046,.18,.251])pin(-.085,-.061,z,.009);
    selector(-.087,-.095,.098);
    grip(moss);magazine(-.16,1.32,.083,ink,true);
    box(0,.002,.293,.167,.169,.066,ink,.013);
    box(0,.036,.327,.056,.026,.022,titan,.005);
    for(let j=-2;j<=2;j++)box(j*.009,.036,.338,.002,.018,.003,ink,.001);
    for(const k of [-1,1])bolt(k*.05,.032,.326,.01,'z');
    ring(-.073,-.011,.334,.037,.168,moss,up,16);
    carry(-.107,-.029,.337,.023);
    ring(0,-.006,.494,.06,.312,oxide,undefined,16);
    box(0,-.036,.616,.164,.136,.306,moss,.038);
    box(0,.017,.588,.167,.103,.267,green,.031);
    profile([[.536,-.089],[.749,-.049],[.76,-.243],[.721,-.248],[.678,-.137]],.119,moss,0,.007);
    butt(.785,-.12,.165,.296,-.064);
    stamp(-.092,-.128,-.17,.143,.041,'ACE 32','7.62 /  FIELD');
    inventory(-.087,-.051,.067,left,.116)
  }
  body.finish();m.finish();
  if(moving)sceneryObjects(()=>moving.finish());
  return {g,mag,runner,len,sy}
};
