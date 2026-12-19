// Belt-fed support weapons. Groups and dimensions use local viewmodel space.
window.beltModel=function(id,tools){
  const {T,kit,group,unit,canvas,label,steel,titan,smoke,ink,dark,silver,shell,brass,black,cloth,fiber,leather,seam,walnut,sand,olive}=tools;
  const saw=id===4,sig=id===11,pk=id===12,mg=id===13;
  const {PI,sin,cos}=Math,half=PI/2;
  const len=saw?1.24:sig?1.47:pk?1.65:1.62,sy=saw||sig?.236:pk?.187:.177;
  const g=group(unit),mag=group(g),feed=group(mag);
  const body=kit(g),belt=kit(mag),links=kit(feed);
  const lid=sceneryObjects(()=>group(g)),cover=kit(lid);
  let writer=body,{box,ring,band,pipe,add,bolt}=writer;
  function target(batch){writer=batch;({box,ring,band,pipe,add,bolt}=writer)}
  const X=[0,0,half],Y=[0,0,0],Z=[half,0,0];
  const fde=[0xbb9c71,.49,.47,.6],earth=[0x715844,.48,.46,.64],
    parker=[0x39413e,.59,.52,.51],blue=[0x28303b,.71,.37,.54],phos=[0x484b49,.67,.36,.65],
    canvasOD=[0x5c5d47,.09,.77,-1],canvasFDE=[0x8f7856,.05,.8,-1],
    roast=[0x592712,.1,.48,.38],honey=[0xb05724,.17,.41,.31],
    bronze=[0xe6b963,.78,.34,.76],copper=[0xbe6946,.7,.33,.37],paint=[0x414830,.2,.5,.6];
  const sides=[-1,1],finish=sig?sand:pk?blue:saw?parker:phos;
  const stamp=saw?'M249':sig?'M338':pk?'PKM':'MG3';
  const cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,12);
  function pin(x,y,z,r,h,c,rot=X,b=writer){b.add(cyl,x,y,z,c,rot,[r,h,r])}
  function tab(x,y,z,w,h,l,c,rot,b=writer){b.add(cube,x,y,z,c,rot,[w,h,l])}
  function screw(x,y,z,r=.01){
    ring(x,y,z,r,.008,ink,X,12);pin(x-.0045,y,z,r*.78,.003,titan);
    tab(x-.0063,y,z,.0015,r*.21,r*1.44,dark,[z*21,0,0])
  }
  // Raised data plates and worn white transfer ink.
  function plate(parent,x,y,z,w,h,text,rot,back='#222527',color='#e3dfcd'){
    const {ctx:c,map}=canvas(512,128);
    if(back){c.fillStyle=back;c.fillRect(0,0,512,128)}
    c.fillStyle=color;c.font='900 74px monospace';c.fillText(text,14,78,454);
    c.font='bold 28px monospace';c.fillText('07   '+(41800+id*141)+'   /   24',16,116);
    for(let i=0;i<27;i++)c.fillRect(337+i*5,92,i%4+1,24);
    c.globalCompositeOperation='destination-out';
    for(let j=1;j<500;j++)c.fillRect(256+255*sin(j*33),64+64*cos(j*6.24),1+j%6,1+j%3);
    label(parent,x,y,z,w,h,rot,map)
  }
  // Lower receiver, pressings and trigger housing.
  box(0,-.023,.018,.193,.167,.692,finish,.021,undefined,.06);
  box(0,-.103,.01,.161,.05,.605,sig?earth:ink,.01);
  box(0,-.154,.169,.124,.098,.2,ink,.018);
  box(0,-.268,.198,.097,.242,.124,pk?walnut:mg?leather:sig?sand:black,.026,[-.31,0,0]);
  box(0,-.385,.236,.105,.044,.138,pk?roast:ink,.014,[-.31,0,0]);
  for(let i=0;i<8;i++)box(-.05,-.219-i*.018,.182+i*.0056,.004,.005,.082,pk?honey:sig?earth:fiber,.002,[-.31,0,0]);
  pipe([[0,-.138,-.011],[0,-.206,-.015],[0,-.224,.012],[0,-.219,.119],[0,-.19,.158]],.009,smoke);
  pipe([[0,-.135,.085],[0,-.18,.067],[0,-.201,.045]],.009,steel);
  for(const d of sides){
    box(d*.096,-.074,.011,.015,.027,.608,sig?fde:smoke,.004);
    box(d*.097,.003,.148,.009,.075,.373,sig?earth:ink,.004);
    box(d*.103,.001,.156,.009,.057,.337,sig?fde:finish,.004);
    box(d*.11,.008,.206,.006,.025,.216,dark,.004);
    box(d*.113,.011,.196,.003,.012,.146,titan,.002);
    for(let j=0;j<6;j++)pin(d*.104,-.075,-.258+j*.103,.008,.012,sig?sand:titan);
    box(d*.08,-.116,.262,.019,.064,.086,smoke,.007,[.23,0,0]);
  }
  screw(-.109,.001,.046);screw(-.11,.001,.296,.014);
  pin(-.106,-.098,.185,.023,.022,ink);
  box(-.124,-.083,.215,.016,.028,.087,titan,.007,[-.46,0,0]);
  for(let i=0;i<4;i++)tab(-.133,-.076+i*.003,.23+i*.006,.002,.016,.003,smoke,[-.46,0,0]);
  bolt(-.136,-.095,.187,.008);
  plate(g,-.106,-.046,.1,.128,.029,stamp,[0,-half,0],null);
  target(cover);
  // Hinged feed cover and rear latches.
  box(0,.043,-.016,.212,.024,.653,dark,.008);
  box(0,.065,-.012,.213,.053,.642,sig?fde:saw?smoke:blue,.016,undefined,-.15,-.09);
  box(0,.09,.01,.148,.023,.54,sig?sand:finish,.009);
  for(const d of sides){
    box(d*.092,.07,-.017,.025,.046,.558,sig?sand:finish,.011);
    for(const z of [-.274,.235,.28])bolt(d*.09,.094,z,.008,'y');
    for(const z of [-.26,-.193,.125,.232])pin(d*.105,.058,z,.008,.013,sig?earth:titan)
  }
  target(body);
  ring(0,.038,-.303,.03,.235,smoke,X,18);
  screw(-.119,.038,-.303,.017);
  box(0,.029,.303,.208,.089,.068,finish,.01,undefined,-.25);
  box(0,.029,.342,.163,.069,.031,ink,.009);
  box(0,.027,.36,.135,.045,.011,titan,.006);
  for(let i=0;i<9;i++)tab(-.056+i*.014,.027,.366,.007,.036,.002,smoke);
  target(cover);
  box(0,.065,.302,.13,.033,.083,sig?earth:smoke,.008);
  // Mount the plate on the sloping tail, visible from behind the breech.
  box(0,.092,.305,.129,.014,.068,sig?sand:ink,.004,[.25,0,0]);
  plate(lid,0,.1004,.307,.106,.036,stamp,[-half+.25,0,0],null,sig?'#241d16':'#efefdc');
  for(const d of sides){
    box(d*.074,.083,.304,.012,.021,.073,sig?earth:blue,.004,[.26,0,0]);
    bolt(d*.074,.095,.296,.0055,'y')
  }
  target(body);
  // Recessed tail fasteners and twin spring clips.
  for(const d of sides){
    const x=.085*d;
    box(x,.024,.347,.029,.087,.023,sig?sand:smoke,.006);
    bolt(x,.046,.36,.01,'z');
    box(x,.012,.36,.015,.027,.005,ink,.003);
    box(x,.013,.363,.008,.015,.003,titan,.001)
  }
  box(-.103,.033,.185,.021,.053,.111,ink,.007,[.03,0,0]);
  ring(-.12,.033,.181,.03,.039,sig?earth:smoke,X,16);
  pin(-.14,.033,.181,.024,.008,titan);
  pin(-.145,.033,.181,.017,.004,ink);
  for(let i=0;i<11;i++){
    const a=i*PI*2/11;
    tab(-.123,.034+.029*sin(a),.181+.029*cos(a),.032,.006,.007,sig?fde:titan,[-a,0,0])
  }
  tab(-.147,.033,.181,.002,.006,.028,steel,[.55,0,0]);
  for(let i=0;i<5;i++)tab(-.106,.059,.207+i*.007,.003,.006,.003,i===0?brass:shell);
  if(saw){
    ring(-.099,.047,.261,.021,.051,smoke,X,20);
    ring(-.124,.047,.261,.016,.008,steel,X,16,.01);
    pipe([[-.127,.046,.25],[-.138,.06,.237],[-.142,.079,.246],[-.137,.08,.272],[-.124,.065,.274]],.003,steel);
    for(const d of sides){
      box(d*.091,.083,.205,.019,.03,.078,ink,.006);
      for(let j=0;j<5;j++)tab(d*.092,.099,.18+j*.012,.018,.003,.006,titan)
    }
  }else if(sig){
    box(-.117,.034,.256,.037,.061,.072,earth,.008);
    box(-.143,.031,.26,.039,.047,.078,smoke,.009);
    box(-.163,.04,.263,.019,.061,.135,fde,.009,[.15,0,0]);
    for(let i=0;i<8;i++)tab(-.173,.048-i*.002,.217+i*.013,.004,.036,.006,earth,[.15,0,0]);
    screw(-.175,.03,.314,.009)
  }else{
    // Blued steel plates on the rear covers, stamped creases at grazing angles.
    for(const d of sides){
      box(d*.055,.103,pk?.197:.034,.017,.011,pk?.106:.298,smoke,.005);
      if(pk)bolt(d*.055,.11,.224,.0055,'y')
    }
    if(pk){
      for(let i=0;i<6;i++)tab(.021,.104,.16+i*.016,i%2?.016:.025,.002,.003,shell);
      for(const d of sides)tab(d*.027,.104,.223,.014,.0025,.003,brass)
    }else{
      box(0,.105,.07,.067,.009,.1,blue,.004);
      bolt(0,.11,.092,.012,'y');
      box(0,.111,.018,.02,.018,.103,smoke,.005)
    }
  }
  for(const d of sides){
    box(d*.094,-.015,.331,.022,.115,.039,sig?fde:smoke,.007);
    pin(d*.099,-.036,.334,.016,.029,ink)
  }
  // Stock, hinge and butt. The open PK stock has laminated timber rails.
  ring(0,-.042,.373,.084,.099,smoke,Z,24);
  if(pk){
    box(0,-.067,.431,.135,.168,.112,walnut,.022,undefined,.26);
    box(0,-.047,.614,.128,.111,.41,walnut,.033,[.09,0,0],-.29,.06);
    box(0,-.151,.762,.123,.25,.143,walnut,.021,undefined,-.22);
    box(0,-.175,.587,.079,.064,.346,roast,.018,[.39,0,0]);
    for(const d of sides){
      for(let i=0;i<7;i++){
        const y=-.028-i*.007;
        pipe([[.064*d,y,.448],[.065*d,y-.005,.579],[.066*d,y-.019,.688],[.065*d,y-.031,.783]],.0016,i%3?honey:roast,10,4)
      }
      bolt(-.069,-.046,d<0?.452:.758,.012)
    }
  }else if(mg){
    ring(0,-.028,.44,.084,.126,blue);
    band(0,-.028,.485,.084,.005,titan);
    box(0,-.033,.6,.142,.133,.268,leather,.052,undefined,-.22,.18);
    box(0,-.083,.707,.15,.203,.238,black,.036,[.16,0,0],-.27,.1);
    box(0,-.153,.784,.152,.241,.093,black,.03,undefined,-.27);
    for(let i=0;i<11;i++)tab(-.076,-.031,.642+i*.014,.003,.081,.006,smoke,[.16,0,0])
  }else{
    ring(0,-.026,.514,.062,.28,smoke);
    for(let i=0;i<5;i++)band(0,-.026,.408+i*.016,.062,.004,i===0?steel:ink);
    box(0,-.035,.674,.131,.144,.315,sig?earth:olive,.038,undefined,.14);
    box(0,-.003,.649,.143,.081,.23,sig?fde:fiber,.027,undefined,-.28);
    box(0,-.13,.776,.116,.214,.104,sig?sand:olive,.013,undefined,-.29);
    box(0,-.149,.686,.092,.037,.246,sig?earth:ink,.009,[.548,0,0]);
    for(const d of sides)for(let i=0;i<4;i++)box(.066*d,-.058,.687+i*.029,.006,.067,.014,ink,.003,[.28,0,0]);
  }
  box(0,-.122,.84,.141,.292,.048,ink,.015,undefined,-.24);
  for(let i=0;i<13;i++)tab(0,.004-i*.021,.835+i*.005,.139,.008,.018,fiber);
  // Brass, copper tips and oxidized belt links over a two-segment feed path.
  const side=pk?1:-1,bz=pk?-.136:mg?-.171:-.14;
  box(side*.122,-.019,bz,.113,.076,.241,ink,.012);
  box(side*.162,-.028,bz,.099,.025,.228,sig?earth:smoke,.008);
  box(side*.134,.041,bz,.065,.034,.233,finish,.008);
  for(const d of sides){
    box(side*.14,.016,bz+d*.11,.092,.076,.021,sig?fde:smoke,.005);
    screw(-.189,.023,bz+d*.11,.009)
  }
  const hull=new T.CylinderGeometry(.018,.015,.12,12);
  const point=new T.CylinderGeometry(.001,.011,.038,10);
  const shoulder=new T.CylinderGeometry(.011,.015,.018,12);
  const copperTip=new T.CylinderGeometry(.006,.01,.026,10);
  const count=sig?10:pk?11:mg?7:10;
  for(let i=0;i<count;i++){
    const t=i<3?0:(i-2)*.338;
    const u=.146+Math.min(i,2)*.042+.124*sin(t);
    const x=side*u,y=.009-.124*(1-cos(t)),z=bz+.005*cos(i*3);
    const dist=sig?1.15:saw?.9:1;
    const b=[1,dist,1],face=-t*side;
    links.add(hull,x,y,z,bronze,Z,b);
    pin(x,y,z+.064*dist,.0185,.006,brass,Z,links);
    pin(x,y,z+.067*dist,.0156,.002,bronze,Z,links);
    pin(x,y,z+.069*dist,.007,.002,brass,Z,links);
    pin(x,y,z+.071*dist,.0045,.001,silver,Z,links);
    links.add(shoulder,x,y,z-.068*dist,brass,[-half,0,0],b);
    links.add(point,x,y,z-.095*dist,copper,[-half,0,0],b);
    if(i%4===0)links.add(copperTip,x,y,z-.089*dist,brass,[-half,0,0],b);
    for(const d of sides){
      pin(x,y,z+d*.029,.0198,.014,ink,Z,links);
      pin(x,y,z+d*.029,.02,.006,smoke,Z,links);
      tab(x+side*.019*cos(t),y-.019*sin(t),z+d*.022,.023,.013,.024,blue,[0,0,face],links)
    }
    tab(x+side*.017*sin(t),y+.017*cos(t),z,.017,.008,.073,titan,[0,0,face],links);
    tab(x+side*.021*sin(t),y+.021*cos(t),z,.013,.002,.052,smoke,[0,0,face],links);
  }
  if(pk){
    // Spent links exit opposite the feed box.
    box(-.099,-.006,bz,.015,.079,.254,dark,.007);
    box(-.118,.025,bz,.046,.029,.268,blue,.008);
    box(-.128,.031,bz,.081,.015,.229,titan,.004,[0,0,-.33]);
    for(let i=0;i<5;i++){
      const t=i*.43,x=-.137-.123*sin(t),y=-.012-.123*(1-cos(t));
      for(const d of sides)links.ring(x,y,bz+d*.028,.023,.031,smoke,Z,14,.016);
      tab(x-.022*cos(t),y-.022*sin(t),bz,.029,.022,.082,blue,[0,0,t],links);
      tab(x-.019*sin(t),y+.019*cos(t),bz,.023,.009,.095,titan,[0,0,t],links)
    }
  }
  if(mg){
    // Offset cylindrical carrier, stamped dished end face and clamp.
    const x=-.278,y=-.185;
    belt.ring(x,y,bz,.172,.256,paint,Z,36);
    for(const d of sides){
      const z=bz+d*.127;
      belt.band(x,y,z,.169,.006,parker);
      belt.ring(x,y,z,.139,.02,paint,Z,32);
      belt.band(x,y,z+d*.01,.126,.004,parker);
      belt.ring(x,y,z,.085,.028,parker,Z,28);
      belt.ring(x,y,z,.04,.036,paint,Z,24);
      belt.ring(x,y,z,.023,.042,smoke,Z,12);
      for(let j=0;j<7;j++){
        const k=j*PI*2/7;
        belt.box(x+.11*sin(k),y+.11*cos(k),z+d*.01,.035,.038,.009,paint,.004,[0,0,-k])
      }
    }
    belt.box(-.192,-.071,bz,.172,.05,.24,blue,.007,[0,0,.28]);
    belt.box(x,y+.141,bz,.17,.085,.245,paint,.02);
    belt.box(x,y+.106,bz+.149,.114,.026,.026,smoke,.007);
    for(const d of sides)belt.bolt(x+d*.044,y+.106,bz+.162,.008,'z');
    plate(mag,x,y-.069,bz+.15,.113,.028,'D 75',[0,0,0],null)
  }else{
    const x=side*.086,z=bz+.006,w=sig?.455:.421,h=sig?.322:.291;
    const c=pk?paint:sig?canvasFDE:canvasOD;
    belt.box(x,-.132-h*.5,z,w,h,.278,c,pk?.014:.036);
    belt.box(x,-.155,z,w+.018,.049,.296,pk?olive:sig?earth:parker,.009);
    belt.box(x,-.12,z,w-.02,.032,.258,smoke,.007);
    const lip=side*(w*.5+.086);
    belt.box(lip,-.198,z,.129,.103,.249,c,.016);
    belt.box(lip+side*.015,-.157,z,.099,.035,.212,ink,.006);
    for(const k of sides){
      belt.box(lip+side*.013,-.157,z+k*.113,.115,.041,.026,pk?olive:leather,.005);
      belt.box(x,-.101,z+k*.102,w-.065,.013,.012,pk?parker:ink,.005);
      belt.bolt(lip,-.135,z+k*.113,.01,'y')
    }
    belt.box(lip-side*.058,-.105,z,.039,.012,.167,c,.004);
    belt.box(x,-.114-h,z,w+.006,.035,.274,pk?parker:leather,.012);
    for(const d of sides){
      const zz=z+d*.139;
      if(pk){
        for(let i=0;i<4;i++)belt.box(x,-.214-i*.046,zz,w-.073,.019,.015,olive,.006);
        belt.box(x,-.208,z+d*.153,.067,.104,.019,parker,.005);
        belt.box(x,-.218,z+d*.164,.045,.031,.011,steel,.002)
      }else{
        for(const k of sides){
          const xx=x+k*(w/2-.077);
          belt.box(xx,-.143-h*.5,zz,.046,h-.017,.019,sig?sand:fiber,.005);
          belt.box(xx,-.213,z+d*.147,.057,.061,.019,ink,.009);
          belt.box(xx,-.212,z+d*.156,.045,.037,.009,c,.004);
          for(let i=0;i<12;i++)tab(xx,-.247-i*.013,z+d*.149,.04,.002,.002,leather,undefined,belt)
        }
      }
    }
    plate(mag,x,-.275,z+.147,.158,.04,stamp,Y,'#333526');
    belt.box(x-w/2,-.262,z,.021,.114,.137,pk?olive:leather,.007);
    plate(mag,x-w/2-.011,-.26,z,.123,.03,stamp,[0,-half,0],null)
  }
  target(cover);
  // Top spines, elevation drums, protective wings and windage witness marks.
  if(saw||sig){
    box(0,.099,.006,.132,.021,.494,sig?earth:ink,.004);
    for(let i=0;i<22;i++){
      const z=.231-i*.0216;
      box(0,.114,z,.14,.012,.014,sig?fde:smoke,.002);
      if(i%4===0)bolt(0,.121,z,.0055,'y')
    }
  }else{
    const y=sy,z=pk?.108:.236;
    box(0,.109,z,.126,.039,.132,blue,.009);
    box(0,.137,z-.02,.101,.028,.129,phos,.007);
    ring(0,.126,z,.026,.19,smoke,X,20);
    for(const d of sides){
      ring(.091*d,.126,z,.032,.03,titan,X,24);
      ring(.107*d,.126,z,.024,.01,blue,X,18);
      for(let i=0;i<15;i++){
        const k=i*PI*2/15;
        tab(.091*d,.126+.032*cos(k),z+.032*sin(k),.022,.004,.006,ink,[k,0,0])
      }
      box(.052*d,y-.019,z,.028,.062,.043,ink,.007,[0,0,-.24*d]);
      box(.048*d,y+.006,z+.022,.028,.006,.003,seam,.001)
    }
    if(mg)band(0,y,z,.032,.008,blue);
    else{
      box(0,y-.032,z+.014,.125,.018,.021,smoke,.003);
      for(let i=0;i<10;i++)tab((i-4.5)*.011,y-.03,z+.025,.002,i%3?.005:.009,.001,silver)
    }
    for(const d of sides){
      box(.065*d,.099,-.036,.023,.031,.22,smoke,.007);
      for(let i=0;i<5;i++)bolt(d*.065,.115,.05-i*.042,.005,'y')
    }
  }
  target(body);
  // The jacket/shroud profile changes along the barrel on each family.
  const front=-len+.318,focus=pk||mg?front:-.851;
  ring(0,.002,-(len+.215)/2,.037,len-.314,smoke,Z,20);
  ring(0,0,-.339,.089,.088,ink,Z,20);
  ring(0,0,-.373,.081,.024,sig?earth:titan,Z,16);
  band(0,0,-.391,.069,.006,steel);
  for(let i=0;i<5;i++)ring(0,0,-.408-.025*i,.061,.019,i%2?blue:smoke,Z,18);
  if(mg){
    // The MG3 cooling slots are open, with the inner tube visible through them.
    const start=-.362,end=front-.031;
    const radius=.079,count=9,pitch=(start-end)/count,angle=PI*.31;
    const shellSection=(theta,arc,l,z,c)=>{
      const geo=new T.CylinderGeometry(radius,radius,l,Math.max(3,Math.ceil(arc*5)),1,true,theta,arc);
      add(geo,0,0,z,c,Z)
    };
    for(const d of sides){
      box(.077*d,.063,-.399,.039,.068,.168,ink,.012);
      bolt(-.096,.071,d===1?-.348:-.45,.013);
      shellSection(d===1?PI-angle:-angle,2*angle,start-end,(start+end)/2,phos);
      for(const h of sides){
        const y=radius*cos(angle)*h;
        box(d*radius*sin(angle),y,(start+end)/2,.009,.011,start-end,smoke,.004)
      }
      for(let i=0;i<=count;i++){
        const z=start-pitch*i;
        shellSection(d>0?angle:PI+angle,PI-2*angle,.047,z,phos);
        for(const k of sides){
          box(d*.074,0,z+k*.022,.009,.063,.009,titan,.004);
          for(const h of sides)tab(d*.068,h*.036,z+k*.028,.01,.021,.014,phos,[h*k*.79,0,0])
        }
      }
    }
    box(0,-.067,-.443,.142,.079,.222,black,.027);
    ring(0,.003,front,.085,.076,blue,Z,18);
    ring(0,.003,front-.074,.069,.09,smoke,Z,18);
    band(0,.003,front-.063,.069,.004,titan)
  }else if(pk){
    ring(0,-.066,-.705,.044,.785,blue,Z,16);
    ring(0,-.063,-.445,.057,.211,smoke,Z,16);
    for(let i=0;i<14;i++){
      ring(0,.002,-.558-i*.022,.052,.012,blue,Z,16);
      if(i%3===0)band(0,-.067,-.579-i*.033,.044,.004,smoke,Y,16)
    }
    box(0,-.027,-1.081,.083,.143,.094,smoke,.017,undefined,-.33);
    ring(0,-.069,-1.123,.045,.108,ink,Z,16);
    ring(0,-.069,-1.183,.053,.034,smoke,Z,8);
    ring(0,.002,front+.056,.044,.217,titan,Z,16);
    for(const d of sides){
      box(.062*d,-.032,-.456,.049,.117,.242,walnut,.021,undefined,-.23);
      for(let i=0;i<6;i++){
        const y=.002-i*.013;
        pipe([[d*.085,y,-.56],[d*.088,y-.004,-.475],[d*.085,y,-.377]],.0018,i%2?honey:roast,7,4)
      }
      bolt(-.089,-.034,d>0?-.508:-.4,.01)
    }
  }else{
    const c=sig?fde:olive;
    const end=sig?-.99:-.747;
    box(0,-.043,(end-.311)/2,.191,.139,-end-.311,c,.024,undefined,-.33);
    box(0,.016,(end-.338)/2,.158,.091,-end-.338,sig?sand:ink,.026);
    box(0,-.111,(end-.361)/2,.114,.026,-end-.361,ink,.006);
    for(const d of sides){
      if(saw){
        for(let i=0;i<11;i++){
          const z=-.394-i*.03;
          box(d*.093,-.062,z,.019,.093,.02,parker,.007,[-.12,0,0]);
          box(d*.081,.025,z,.009,.037,.016,titan,.003,[.23,0,0])
        }
        box(d*.097,.003,-.56,.009,.012,.351,smoke,.003)
      }else{
        box(d*.091,.012,-.647,.017,.055,.604,earth,.006);
        for(let i=0;i<7;i++){
          const z=-.413-i*.082;
          box(.098*d,.012,z,.007,.036,.061,fde,.003,[.33,0,0]);
          box(.103*d,.012,z,.005,.028,.049,dark,.002,[.33,0,0]);
          box(.096*d,-.053,z,.009,.024,.058,earth,.004);
          box(.101*d,-.053,z,.005,.018,.05,ink,.002)
        }
        box(d*.102,-.061,-.516,.022,.082,.266,earth,.008);
        for(let i=0;i<11;i++)box(.116*d,-.059,-.404-i*.022,.018,.09,.014,fde,.003);
        for(const z of [-.692,-.94])screw(-.104,-.083,z)
      }
    }
    for(let i=0;i<(sig?19:10);i++)box(0,.068,-.39-.029*i,.103,.018,.021,sig?sand:smoke,.003);
    box(0,-.029,end,.156,.166,.046,smoke,.019);
    ring(0,-.062,(end-len+.23)/2,.033,len+end-.175,smoke,Z,16);
    ring(0,-.062,-len+.212,.046,.104,titan,Z,14);
    box(0,-.029,-len+.242,.091,.157,.087,blue,.017);
    ring(0,.004,-len+.266,.057,.071,smoke,Z,16);
    for(let j=0;j<6;j++)band(0,-.062,-len+.192+j*.012,.047,.003,ink,Y,16)
  }
  // Separate carry handles and folded bipods articulate the profile.
  if(!mg){
    const z=pk?-.623:sig?-.442:-.358;
    ring(.082,.036,z,.039,.102,smoke,X,16);
    pin(.134,.036,z,.021,.023,steel);
    pipe([[.122,.029,z],[.129,.121,z+.01],[.112,.179,z-.007],[.095,.185,z-.093]],.019,ink);
    ring(.095,.185,z-.208,.041,.327,pk?walnut:sig?earth:ink,Z,18);
    if(sig){
      pipe([[.095,.185,z-.377],[.104,.182,z-.408],[.1,.15,z-.449],[.065,.035,z-.46]],.018,earth);
      ring(.083,.039,z-.46,.027,.062,ink,X,16)
    }
    for(let i=0;i<14;i++){
      band(.095,.185,z-.083-i*.02,.041,.004,pk?i%2?roast:honey:sig?sand:smoke,Y,14)
    }
    band(.095,.185,z-.058,.042,.005,steel);
    ring(.095,.185,z-.375,.047,.03,smoke,Z,14)
  }
  const feet=mg?front+.037:pk?-1.087:sig?-1.08:-.845;
  ring(0,-.013,feet,.082,.063,blue,Z,18);
  for(const d of sides){
    const x=d*.088,l=mg?.712:pk?.647:sig?.639:.528;
    box(x,-.053,feet,.036,.119,.068,phos,.01);
    ring(x,-.073,feet,.031,.053,titan,X,12);
    pin(d*.118,-.073,feet,.018,.029,ink);
    box(d*.112,-.109,feet+l/2,.038,.039,l,smoke,.009,[.105,0,0]);
    box(d*.12,-.118,feet+l*.704,.036,.037,l*.54,ink,.006,[.105,0,0]);
    box(d*.114,-.139,feet+l,.126,.047,.082,blue,.006,[.24,0,0]);
    for(let i=0;i<4;i++)pin(d*.141,-.111-i*.008,feet+l*.537+i*.07,.007,.003,titan)
  }
  if(pk||mg||saw){
    const f=saw?-.934:focus,frontY=saw?.141:sy;
    ring(0,0,f,.06,.087,smoke,Z,16);
    box(0,saw?.07:.086,f,.039,saw?.098:.145,.059,smoke,.006,undefined,.23);
    box(0,frontY-.045,f,.068,.038,.06,blue,.008);
    band(0,frontY,f,.049,.007,ink);
    box(0,frontY-.022,f,.011,.043,.013,ink,.002);
    box(0,frontY-.008,f+.008,.006,.009,.003,shell,.001);
    bolt(-.023,.077,f,.014)
  }
  // Muzzle profiles and recessed openings.
  ring(0,0,-len+.128,.047,.089,smoke,Z,12);
  for(let i=0;i<4;i++)band(0,0,-len+.096+i*.015,.048,.003,ink,Y,16);
  const r=mg?.077:sig?.062:.052;
  if(sig){
    // Brushed heat sleeve, pale ceramic clamp and castellated muzzle crown.
    ring(0,0,-len+.091,.069,.186,earth,Z,24,.021);
    ring(0,0,-len+.085,.073,.121,sand,Z,24,.038);
    for(let i=0;i<7;i++)band(0,0,-len+.129+i*.007,.071,.003,ink,Y,18);
    for(let i=0;i<10;i++){
      const a=i*PI/5;
      box(.07*sin(a),.07*cos(a),-len+.072,.017,.009,.071,earth,.004,[0,0,-a])
    }
  }else if(mg){
    add(new T.CylinderGeometry(.058,.076,.11,18,1,true),0,0,-len+.069,smoke,Z);
    ring(0,0,-len+.019,.077,.032,blue,Z,24,.062)
  }else{
    ring(0,0,-len+.053,r,.108,blue,Z,18,.027);
    for(let i=0;i<7;i++){
      const t=i*PI*2/7;
      box(sin(t)*r,cos(t)*r,-len+.045,.021,.005,.072,dark,.002,[0,0,-t])
    }
    band(0,0,-len+.014,r,.003,steel)
  }
  body.finish();belt.finish();links.finish();
  sceneryObjects(()=>{
    // Spring tongue in the tray and the folded leader keeper at the box lip.
    const tray=kit(g);
    tray.box(0,.063,bz,.172,.012,.238,ink);
    for(const d of sides){
      tray.box(0,.072,bz+d*.082,.165,.012,.018,titan);
      cover.box(.067*d,.037,bz,.014,.062,.166,steel);
      cover.ring(.076*d,.017,bz,.018,.031,smoke,X,12)
    }
    tray.box(side*.166,.027,bz,.077,.014,.153,blue);
    for(const z of [-.216,-.064,.083,.199])cover.box(0,.026,z,.148,.024,.032,titan);
    cover.box(0,.018,-.129,.07,.026,.161,steel,.006);
    tray.finish();cover.finish()
  });
  return {g,mag,len,sy,feed,lid}
};
