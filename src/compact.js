// Mesh coordinates are relative to the glove rig. Positive Z faces the shoulder.
window.compactModel=function(id,tools){
  const {T,kit,group,canvas,label,unit,steel,titan,smoke,ink,dark,silver,orange,brass,black,fiber}=tools;
  const g=group(unit),mag=group(g),body=kit(g),load=kit(mag);
  const runner=id!==0?sceneryObjects(()=>group(g)):null,moving=runner&&kit(runner);
  const {box,ring,band,pipe,bolt,add}=body;
  const {PI,sin,cos}=Math,H=PI/2,onX=[0,0,H],onY=[0,0,0],sides=[-1,1];
  const parker=[0x384143,.53,.49,.58],nickel=[0xa2987b,.84,.34,.65],
    enamel=[0x242522,.37,.45,.4],oxide=[0x25272d,.76,.41,.65],
    rubber=[0x181a1a,.03,.70,.07],rust=[0x553824,.72,.48,.61];
  let len,sy,stack;
  // Stamped side profiles. Paired offsets let a thin highlight catch the lip.
  function plate(outline,width,paint,bevel=.004,x=0,cutouts=[]){
    function trace(path,pts){
      path.moveTo(...pts[0]);
      for(const p of pts.slice(1))path.lineTo(...p);
      path.closePath();return path
    }
    const shape=trace(new T.Shape(),outline);
    shape.holes=cutouts.map(points=>trace(new T.Path(),points));
    const geo=new T.ExtrudeGeometry(shape,{depth:width,bevelEnabled:true,
      bevelSegments:2,bevelSize:bevel,bevelThickness:bevel,steps:1});
    add(geo,x+width/2,0,0,paint,[0,-H,0]);
  }
  function oval(z,y,w,h,skew=0){
    return Array.from({length:24},(_,i)=>{
      const a=i*PI/12;
      return [z+w*cos(a)+skew*sin(a),y+h*sin(a)]
    })
  }
  function stencil(parent,x,y,z,w,h,name,sub,rot=[0,-H,0],tint='#dfd8be'){
    const {ctx:c,map}=canvas(512,128);
    c.fillStyle=tint;
    c.font='900 78px Arial';c.fillText(name,5,73,400);
    c.font='bold 34px monospace';c.fillText(sub,9,120,390);
    c.fillRect(438,6,9,116);
    for(let n=0;n<11;n++)c.fillRect(456,8+n*10,17+(n%3)*13,5);
    c.globalCompositeOperation='destination-out';
    for(let i=0;i<650;i++)c.fillRect((i*137)%512,(i*i*7+i*13)%127,i%7+1,1.5);
    label(parent,x,y,z,w,h,rot,map);
  }
  function trigger(z,y,size){
    pipe([[0,y,z],[0,y-.35*size,z-.014],[0,y-.78*size,z+.006],[0,y-size,z+.028]],.011,titan);
    pipe([[0,y,z-.008],[0,y-.35*size,z-.022],[0,y-.78*size,z-.002]],.003,steel);
  }
  function rail(y,z,n){
    box(0,y-.027,z,.113,.029,n*.029,ink,.004);
    for(let j=0;j<n;j++){
      const a=z+(j-(n-1)*.5)*.029;
      box(0,y-.011,a,.14,.022,.019,parker,.003);
      if(j%6===2)bolt(0,y,a,.007,'y')
    }
  }
  if(id===0){
    len=.783;sy=.286;
    const poly=[0x39443c,.12,.57,.2],edge=[0x50574d,.16,.43,.27],
      bakelite=[0x8a5428,.38,.34,.39],resin=[0x52361e,.2,.25,.24];
    // The one-piece moulding wraps around both hands. A second thin shell
    // traces the border of the through-cut thumbhole and trigger enclosure.
    const contour=[
      [-.552,.021],[.494,.021],[.56,-.002],[.573,-.054],[.561,-.343],[.544,-.359],
      [.386,-.359],[.22,-.331],[.152,-.314],[.11,-.334],[.038,-.334],
      [-.058,-.294],[-.115,-.234],[-.161,-.223],[-.272,-.223],[-.34,-.256],
      [-.416,-.249],[-.469,-.196],[-.487,-.13],[-.517,-.117],[-.535,-.164],
      [-.552,-.169],[-.565,-.151],[-.569,-.012]
    ];
    const thumb=oval(.258,-.195,.111,.092,-.014);
    const guard=oval(-.104,-.127,.179,.067,.026);
    plate(contour,.144,poly,.012,0,[thumb,guard]);
    for(const k of sides){
      plate([[.077,-.022],[.518,-.022],[.524,-.322],[.385,-.322],[.147,-.285],
        [.104,-.31],[.044,-.31],[-.028,-.271],[-.074,-.225],[.014,-.209],[.061,-.168]],
        .009,edge,.005,k*.08,[oval(.258,-.195,.128,.107,-.014)]);
      const loop=oval(.258,-.195,.133,.114,-.014);
      pipe([...loop,loop[0]].map(([z,y])=>[k*.09,y,z]),.004,ink,32,6);
      box(k*.088,-.169,.445,.008,.243,.078,poly,.003);
      for(let j=0;j<10;j++)box(k*.094,-.266+j*.021,.45,.006,.008,.061,enamel,.002);
      for(const [y,z] of [[-.045,.486],[-.293,.493],[-.056,.116],[-.272,.115],[-.034,-.178],[-.115,-.427]]){
        ring(k*.09,y,z,.019,.011,ink,onX,14);bolt(k*.098,y,z,.012)
      }
      box(k*.086,-.028,-.339,.022,.076,.327,oxide,.009);
      box(k*.101,-.026,-.337,.01,.036,.288,dark,.005);
      box(k*.109,-.028,-.407,.025,.019,.118,titan,.004);
      box(k*.128,-.028,-.434,.075,.036,.071,ink,.011);
      for(let j=0;j<5;j++)box(k*.166,-.028,-.456+j*.011,.004,.03,.004,smoke,.001);
      box(k*.083,-.006,.309,.023,.117,.074,ink,.008);
      for(let j=0;j<4;j++)box(k*.097,.002+j*.01,.309,.009,.005,.054,parker,.001);
    }
    box(0,-.17,.58,.178,.364,.067,rubber,.028,[.014,0,0]);
    box(0,-.173,.555,.181,.359,.013,ink,.006);
    for(let j=0;j<18;j++)box(0,-.321+j*.017,.613,.14,.009,.006,black,.003);
    trigger(.014,-.039,.129);
    ring(0,-.211,.012,.036,.065,oxide,onY,18);
    box(-.03,-.224,.009,.047,.021,.044,titan,.006);
    box(-.055,-.222,.008,.003,.009,.013,orange,.001);
    // The amber feed cassette has a channel of exposed brass beneath a
    // translucent shell. The cases sit crosswise behind the integral bridge.
    load.box(0,.058,-.052,.117,.084,.9,resin,.016);
    load.box(0,.065,-.054,.154,.027,.834,ink,.01);
    const amber=new T.MeshBasicMaterial({color:0xd89452,transparent:true,opacity:.29,depthWrite:false});
    load.box(0,.074,-.035,.166,.082,.903,[0xe8ac5d,0,0,0,amber],.024);
    stack=sceneryObjects(()=>group(mag));
    const rounds=kit(stack);
    for(let j=0;j<25;j++){
      const z=-.438+j*.0325;
      rounds.ring(-.019,.087,z,.0154,.113,j%4?brass:nickel,onX,10);
      rounds.ring(-.071,.087,z,.016,.009,bakelite,onX,10);
      rounds.ring(-.077,.087,z,.007,.003,brass,onX,8);
      rounds.ring(.051,.087,z,.011,.036,rust,onX,9)
    }
    sceneryObjects(()=>rounds.finish());
    for(const k of sides){
      load.box(k*.079,.048,-.039,.023,.014,.867,bakelite,.005);
      load.box(k*.071,.11,-.051,.014,.012,.823,bakelite,.005);
      for(let i=0;i<12;i++)load.box(k*.088,.07,-.411+i*.068,.008,.057,.005,resin,.002);
    }
    load.box(0,.067,.391,.182,.105,.071,ink,.019);
    load.box(0,.061,-.491,.177,.102,.068,ink,.018);
    load.box(0,.121,.384,.121,.012,.045,parker,.005);
    for(let j=0;j<5;j++)load.box(0,.128,.372+j*.006,.082,.004,.003,steel,.001);
    for(const k of sides){
      plate([[-.42,.004],[-.271,.004],[-.155,.087],[.087,.087],[.122,.011],[.185,.011],[.127,.134],[-.249,.134]],
        .025,oxide,.006,k*.117,[[[-.26,.104],[-.234,.104],[-.319,.074]]]);
      for(const z of [-.184,-.051,.089])bolt(k*.126,.111,z,.012);
      box(k*.115,.102,-.047,.009,.018,.209,parker,.004);
      box(k*.111,.027,-.353,.039,.05,.125,ink,.005);
      for(let i=0;i<5;i++)box(k*.136,.028,-.396+i*.022,.013,.054,.013,smoke,.003)
    }
    rail(.17,-.059,14);
    box(0,.141,-.059,.259,.018,.395,ink,.007);
    ring(0,.004,-.57,.062,.138,oxide);
    ring(0,.004,-.644,.052,.074,titan,undefined,12);
    ring(0,.004,-.719,.055,.124,smoke,undefined,22,.033);
    for(let j=0;j<3;j++)band(0,.004,-.65-j*.015,.053,.004,ink);
    band(0,.004,-.78,.046,.003,steel);
    for(const k of sides)for(let j=0;j<3;j++)
      box(k*.054,.004,-.754+j*.018,.004,.026,.009,dark,.001);
    stencil(g,-.095,-.049,.212,.109,.032,'P90','5.7  /  PDW    •    07132');
    stencil(mag,0,.068,.428,.126,.036,'50 RD','5.7   ×   28',[0,0,0]);
  }
  if(id===7){
    len=1.119;sy=.236;
    const poly=[0x706956,.19,.62,.23],warm=[0x938368,.16,.47,.25],
      coat=[0x3c3c37,.18,.65,.2],rim=[0x535551,.41,.46,.38];
    // Split clamshell with a deep rear comb, sculpted stock and sloped grip.
    plate([[-.84,.044],[-.79,.084],[.77,.084],[.806,.046],[.805,-.354],
      [.721,-.357],[.598,-.289],[.296,-.147],[.201,-.15],[.188,-.17],
      [.244,-.411],[.228,-.431],[.088,-.431],[.017,-.163],[-.207,-.162],
      [-.263,-.133],[-.764,-.133],[-.84,-.084]],.161,poly,.014);
    box(0,-.119,.821,.185,.468,.061,rubber,.025);
    box(0,-.123,.802,.192,.453,.017,ink,.006);
    box(0,.065,.487,.188,.068,.537,coat,.023);
    box(0,.061,-.013,.124,.055,.74,oxide,.009);
    rail(.12,-.027,22);
    box(0,.063,-.602,.144,.056,.412,rim,.013);
    for(const k of sides){
      plate([[.246,.021],[.745,.021],[.745,-.289],[.684,-.256],[.28,-.095]],
        .01,coat,.005,k*.095);
      box(k*.096,-.023,-.071,.019,.191,.574,warm,.008);
      box(k*.107,.002,-.092,.009,.089,.383,enamel,.004);
      box(k*.112,.007,-.089,.01,.053,.345,dark,.005);
      moving.box(k*.118,.008,-.012,.008,.043,.177,parker,.003);
      moving.box(k*.119,.007,-.045,.009,.033,.055,ink,.003);
      moving.ring(k*.147,.007,-.045,.019,.053,steel,onX,16);
      moving.ring(k*.183,.007,-.045,.028,.042,oxide,onX,18);
      for(let i=0;i<4;i++)moving.ring(k*(.169+.008*i),.007,-.045,.029,.003,titan,onX,18);
      plate([[-.8,.018],[-.359,.018],[-.396,-.132],[-.736,-.132],[-.811,-.084]],
        .018,coat,.006,k*.095);
      for(let i=0;i<12;i++){
        box(k*.111,-.047,-.768+i*.032,.018,.131,.018,rim,.006,[.26,0,0]);
        box(k*.099,.047,-.779+i*.034,.006,.029,.022,dark,.003,[.2,0,0])
      }
      for(const [z,y] of [[.707,-.202],[.69,-.031],[.305,-.03],[.163,-.083],[.16,.023],[-.323,-.085],[-.322,.027],[-.804,-.015]]){
        ring(k*.104,y,z,.022,.012,coat,onX,16);
        bolt(k*.113,y,z,.012)
      }
      box(k*.095,-.298,.132,.015,.219,.124,coat,.007,[-.25,0,0]);
      for(let n=0;n<7;n++)box(k*.106,-.206-n*.029,.108+n*.007,.009,.012,.116,rubber,.004);
      ring(k*.11,-.088,.058,.028,.024,ink,onX,16);
      box(k*.127,-.085,.032,.012,.028,.089,smoke,.008,[-.31,0,0]);
      box(k*.134,-.078,.022,.003,.009,.023,orange,.001,[-.31,0,0])
    }
    trigger(-.038,-.144,.076);
    pipe([[0,-.182,.088],[0,-.254,.022],[0,-.249,-.117],[0,-.15,-.119]],.015,oxide);
    box(0,-.171,-.216,.188,.111,.177,rim,.009);
    ring(0,.002,-.926,.044,.234,titan);
    ring(0,.002,-.868,.064,.058,ink,undefined,12);
    ring(0,.002,-1.033,.059,.168,oxide,undefined,30,.036);
    for(let i=0;i<5;i++)band(0,.002,-.966-i*.009,.059,.0025,steel);
    for(const k of sides)for(let j=0;j<4;j++)
      box(k*.059,.002,-1.02-j*.021,.004,.033,.012,dark,.001);
    // Broad drum faces have a castellated rim, pressed ribs and captive hub.
    const dz=-.231,dy=-.407;
    load.box(0,-.247,dz,.147,.217,.137,ink,.009);
    load.ring(0,dy,dz,.234,.201,ink,undefined,40);
    for(const k of sides){
      const z=dz+k*.104;
      load.ring(0,dy,z,.233,.016,smoke,undefined,40);
      load.ring(0,dy,z+k*.01,.201,.012,enamel,undefined,40);
      load.band(0,dy,z+k*.014,.189,.005,oxide);
      load.ring(0,dy,z+k*.016,.079,.018,parker,undefined,24);
      load.ring(0,dy,z+k*.027,.052,.019,oxide,undefined,12);
      load.ring(0,dy,z+k*.037,.029,.008,titan,undefined,8);
      for(let i=0;i<14;i++){
        const a=i*PI/7;
        load.box(sin(a)*.135,dy+.135*cos(a),z+k*.016,.021,.099,.015,rim,.006,[0,0,-a]);
        load.bolt(.213*sin(a),dy+.213*cos(a),z+k*.01,.008,'z')
      }
    }
    for(let j=0;j<32;j++){
      const a=j*PI/16;
      load.box(.234*sin(a),dy+.234*cos(a),dz,.026,.009,.167,coat,.003,[0,0,-a])
    }
    stencil(g,-.109,-.083,-.132,.224,.044,'AA-12','12 GA    /    061-022');
    stencil(g,-.107,-.023,.493,.233,.046,'UNIT 07','AUTO   •   SHOTGUN');
    stencil(g,0,.1005,.333,.132,.048,'12 GA','A-07  /  20 RD',[-H,0,0]);
  }
  if(id===8){
    len=.766;sy=.181;
    const blue=[0x41484d,.67,.36,.51],manganese=[0x292f33,.58,.46,.57],
      bakelite=[0x332f28,.22,.55,.16];
    // Worn folded sheet steel shell. Each swage and top-cover hem catches light.
    box(0,-.012,-.021,.156,.184,.829,manganese,.012);
    box(0,.067,-.017,.166,.052,.812,blue,.012);
    box(0,.089,-.063,.123,.014,.596,titan,.005);
    box(0,.097,-.066,.073,.012,.551,dark,.004);
    box(0,.103,-.08,.026,.006,.476,smoke,.002);
    moving.box(0,.107,-.134,.051,.021,.137,parker,.004);
    moving.ring(0,.127,-.177,.024,.039,oxide,onY,18);
    moving.ring(0,.143,-.177,.044,.022,titan,onY,24);
    moving.ring(0,.152,-.177,.034,.009,ink,onY,24);
    moving.bolt(0,.158,-.177,.012,'y');
    for(const k of sides){
      box(k*.083,.051,-.02,.016,.019,.795,oxide,.005);
      box(k*.079,-.079,-.008,.015,.019,.753,blue,.005);
      for(const z of [-.204,.153]){
        box(k*.078,-.014,z,.017,.063,.288,ink,.008);
        box(k*.086,-.014,z,.014,.05,.271,blue,.007);
        box(k*.092,-.014,z,.007,.026,.251,manganese,.003);
      }
      box(k*.086,-.072,-.379,.028,.128,.262,bakelite,.013);
      for(let i=0;i<9;i++)box(k*.103,-.066,-.486+i*.026,.012,.124,.014,enamel,.005);
      ring(k*.081,-.053,.316,.039,.039,parker,onX,16);
      ring(k*.11,-.053,.316,.024,.025,oxide,onX,16);
      bolt(k*.122,-.053,.316,.013);
      for(const z of [-.264,.021,.273])bolt(k*.09,.02,z,.009);
      box(k*.057,-.25,.118,.027,.242,.154,bakelite,.009,[-.065,0,0]);
      for(let i=0;i<9;i++)box(k*.074,-.177-i*.021,.114+i*.001,.011,.011,.125,rubber,.003);
      bolt(k*.081,-.255,.117,.014)
    }
    box(0,-.217,.119,.119,.307,.173,ink,.013,[-.065,0,0]);
    box(0,-.369,.13,.138,.029,.172,parker,.005);
    box(0,-.105,-.073,.099,.041,.238,blue,.008);
    trigger(-.01,-.107,.097);
    pipe([[0,-.152,.079],[0,-.224,.009],[0,-.218,-.119],[0,-.129,-.152]],.012,parker);
    box(-.075,-.131,.089,.019,.033,.121,ink,.004);
    box(-.096,-.13,.051,.037,.03,.06,smoke,.005);
    box(-.116,-.127,.05,.003,.011,.025,orange,.001);
    load.box(0,-.449,.135,.094,.314,.114,blue,.009,[-.065,0,0]);
    load.box(0,-.6,.144,.11,.019,.131,ink,.004);
    for(let i=0;i<5;i++)load.ring(-.048,-.403-i*.039,.153+i*.002,.007,.003,dark,onX,10);
    ring(0,0,-.579,.031,.37,oxide);
    ring(0,0,-.464,.073,.086,titan);
    for(let j=0;j<24;j++){
      const a=j*PI/12;
      box(.074*sin(a),.074*cos(a),-.471,.013,.007,.057,ink,.002,[0,0,-a])
    }
    ring(0,0,-.636,.036,.172,manganese);
    ring(0,0,-.74,.039,.052,titan,undefined,22,.021);
    band(0,0,-.761,.034,.003,ink);
    // Hinged pressed-steel buttstock and hinge plate.
    box(0,-.006,.399,.159,.176,.029,oxide,.009);
    box(0,-.049,.421,.105,.079,.048,blue,.007);
    ring(0,-.064,.424,.028,.19,titan,onX,16);
    for(const k of sides){
      plate([[.399,-.036],[.588,-.078],[.825,-.092],[.825,-.15],
        [.585,-.136],[.412,-.092]],.017,blue,.004,k*.065);
      ring(k*.072,-.106,.594,.037,.038,oxide,onX,18);
      bolt(k*.093,-.106,.594,.017)
    }
    box(0,-.19,.835,.122,.263,.043,smoke,.01);
    box(0,-.192,.856,.125,.26,.019,ink,.008);
    // Front post, flip aperture and raised protective ears.
    for(const z of [-.395,.309]){
      box(0,.101,z,.159,.036,.101,oxide,.007);
      for(const k of sides){
        plate([[z-.046,.1],[z-.042,.165],[z-.015,.211],[z+.025,.206],[z+.046,.15],[z+.046,.1]],
          .013,blue,.005,k*.065);
        bolt(k*.081,.138,z,.013)
      }
      ring(0,.13,z,.023,.151,manganese,onX,14)
    }
    ring(0,.142,-.395,.021,.027,titan,onY);
    ring(0,.167,-.395,.007,.028,oxide,onY,8);
    box(0,.141,.309,.041,.044,.018,oxide,.004);
    ring(0,sy,.309,.036,.021,ink,undefined,28,.023);
    band(0,sy,.319,.024,.002,titan);
    bolt(.06,.02,.415,.009,'z');bolt(-.06,.02,.415,.009,'z');
    stencil(g,-.097,-.015,.14,.181,.027,'UZI','9 mm   /   03277');
    stencil(g,0,.04,.415,.102,.025,'9 × 19','S  /  003277',[0,0,0]);
  }
  body.finish();load.finish();
  if(moving)sceneryObjects(()=>moving.finish());
  return {g,mag,runner,len,sy,stack}
};
