// Two precision rifles. Hammered phosphate, nitrided steel, glass and textured resin.
window.precisionModel=function(id,t){
  const {T,kit,unit,group,canvas,label,steel,ink,dark,smoke,titan,silver,black,olive,brass}=t;
  const {PI,sin,cos}=Math;
  const amr=id===9,g=group(unit),mag=group(g),action=group(g,0,.016,.246);
  const len=amr?1.95:1.702,sy=amr?.267:.239,ax=[0,0,PI/2],up=[0,0,0];
  const stock=[0x625e45,.16,.73,.24],powder=[0x343739,.65,.36,.73],resin=[0x343732,.11,.62,.25],earth=[0x856b4c,.36,.55,.57];
  const b=kit(g),{box,band,ring,bolt,pipe,add}=b;
  function plate(x,y,z,width,h,name,sub){
    const {ctx:c,map}=canvas(512,110);
    c.fillStyle='#d3cbb9';c.font='bold 55px monospace';c.fillText(name,4,49,490);
    c.fillStyle='#bcbcb3';c.font='bold 31px monospace';c.fillText(sub,5,92,499);
    label(g,x,y,z,width,h,[0,-PI/2,0],map)
  }
  // Barrel groups and a recessed bore
  ring(0,0,-.943,amr?.052:.041,1.51,powder);
  ring(0,0,-.68,amr?.069:.055,.58,ink);
  for(let j=0;j<6;j++)band(0,0,-.962+.023*j,amr?.069:.055,.0026,titan);
  for(let k=0;k<8;k++){
    const r=amr?.052:.041;
    box(r*cos(k*PI/4),r*sin(k*PI/4),-1.268,.004,.011,.528,dark,.001,[0,0,k*PI/4])
  }
  if(amr){
    ring(0,0,-1.636,.072,.135,smoke,undefined,12);
    ring(0,0,-1.805,.075,.289,dark,undefined,28,.043);
    for(const k of [-1,1]){
      box(0,.073*k,-1.818,.232,.024,.262,titan,.009);
      for(let j=0;j<3;j++){
        box(.084*k,0,-1.722-.096*j,.091,.142,.031,smoke,.009,[0,-k*.32,0])
      }
    }
    box(0,-.037,-.033,.194,.219,.848,powder,.019);
    box(0,.025,-.34,.201,.16,1.39,earth,.035);
    box(0,-.077,-.707,.181,.064,.635,ink,.01);
    for(const k of [-1,1]){
      for(let j=0;j<11;j++){
        const z=-.304-.066*j;
        box(k*.101,.031,z,.006,.049,.044,ink,.003,[.32,0,0]);
        box(k*.105,.035,z,.006,.035,.036,dark,.002,[.32,0,0]);
        bolt(k*.103,-.027,z,.006)
      }
      box(k*.104,.018,.056,.01,.043,.312,ink);
      box(k*.109,.022,.127,.009,.026,.142,titan);
      for(let j=0;j<7;j++)bolt(k*.098,-.093,.337-j*.102,.009);
      box(.082*k,-.103,.533,.041,.1,.47,smoke,.014,[-.11,0,0]);
      box(.081*k,-.183,.548,.03,.039,.449,earth,.009,[-.14,0,0]);
      box(.081*k,-.153,.376,.031,.104,.052,powder,.006);
      bolt(.1*k,-.168,.376,.0095);
      for(let i=0;i<3;i++)bolt(.105*k,-.101,.426+i*.125,.011)
    }
    box(0,-.038,.53,.177,.122,.396,earth,.021);
    box(0,.011,.55,.181,.071,.316,black,.031);
    box(0,-.108,.752,.163,.249,.078,powder,.015);
    plate(-.103,-.065,.065,.202,.042,'AMR    /   12.7','MATERIAL   •   0941-A');
    box(0,-.136,-.12,.181,.076,.228,smoke,.016);
    const m=kit(mag);
    m.box(0,-.267,-.12,.152,.256,.211,ink,.014,[-.074,0,0]);
    for(const k of [-1,1])for(let j=0;j<4;j++)
      m.box(.077*k,-.267,-.05-j*.047,.009,.199,.019,smoke,.004,[-.074,0,0]);
    m.box(0,-.397,-.11,.163,.028,.221,black,.009);
    m.finish()
  }else{
    ring(0,0,-1.657,.05,.088,powder,undefined,28,.029);
    for(let j=0;j<8;j++)band(0,0,-1.621-.01*j,.05,.0015,titan);
    ring(0,.015,-.036,.075,.704,smoke);
    ring(0,.015,.166,.073,.15,steel);
    ring(0,.015,.255,.078,.066,ink);
    box(0,-.082,-.312,.166,.128,1.063,stock,.046,undefined,.14,.25);
    box(0,-.069,.159,.171,.113,.294,stock,.041);
    box(0,-.024,-.55,.15,.047,.552,resin,.02);
    box(0,-.048,.424,.146,.131,.47,stock,.042,[.21,0,0]);
    box(0,-.126,.646,.159,.222,.325,stock,.035,undefined,-.45,.17);
    box(0,-.029,.638,.168,.101,.271,resin,.035);
    for(let j=0;j<5;j++)band(0,-.113,.812+.013*j,.101,.005,titan);
    box(0,-.113,.848,.123,.226,.078,smoke,.023);
    box(0,-.126,-.022,.139,.053,.298,powder,.011);
    for(let i=0;i<13;i++)box(0,-.082,-.544-i*.02,.17,.126,.016,i%4===0?olive:resin,.035);
    for(let i=0;i<3;i++)bolt(-.084,-.083,.148-i*.161,.0095);
    plate(-.084,-.074,-.252,.23,.042,'M24    SWS','07  |  762   /  04628');
    const m=kit(mag);m.box(0,-.158,-.032,.101,.097,.214,smoke,.019);m.finish()
  }
  // Scope rail, bedding, trigger guard and wrapped grip.
  box(0,.101,-.033,.115,.027,.566,dark);
  for(let i=0;i<21;i++)box(0,.117,.235-i*.027,.131,.016,.015,powder,.002);
  if(!amr){
    box(0,-.133,.25,.121,.156,.196,stock,.047,[.38,0,0]);
    box(0,-.166,.266,.126,.082,.155,resin,.037,[.38,0,0]);
    for(let k=-1;k<=1;k+=2)for(let j=0;j<3;j++)bolt(k*.077,-.128,.597+j*.065,.009)
  }
  if(amr)box(0,-.225,.197,.113,.25,.106,black,.027,[-.356,0,0]);
  if(amr)for(let j=0;j<8;j++)box(0,-.177-.021*j,.179+j*.008,.117,.009,.111,resin,.003,[-.356,0,0]);
  pipe([[0,-.141,.002],[0,-.215,.022],[0,-.213,.144],[0,-.176,.164]],.011,ink);
  pipe([[0,-.126,.123],[0,-.173,.097],[0,-.197,.111]],.01,steel);
  box(0,-.113,amr?.803:.89,.153,.269,.048,black,.016);
  for(let j=0;j<12;j++)box(0,.004-j*.021,amr?.828:.915,.137,.008,.007,resin,.003);
  for(const k of [-1,1]){
    // Folded bipod and retaining hardware
    const z=amr?-.865:-.728;
    box(0,-.119,z,.185,.071,.083,smoke,.012);
    ring(.103*k,-.131,z,.043,.055,ink,ax);bolt(.134*k,-.131,z,.02);
    ring(.103*k,-.164,z-.282,.022,.518,ink);
    ring(.103*k,-.164,z-.446,.027,.186,titan);
    ring(.103*k,-.164,z-.546,.042,.066,black);
    for(let i=0;i<9;i++)band(.103*k,-.164,z-.065-i*.016,.022,.003,smoke)
  }
  b.finish();
  const a=kit(action);
  a.ring(0,0,.026,.06,.093,powder);
  a.pipe([[.047,0,0],[.113,-.012,.01],[.182,-.097,.063]],.018,titan);
  a.add(new T.SphereGeometry(1,20,14),.185,-.104,.068,ink,[0,0,.65],[.034,.047,.034]);
  for(let j=-2;j<=2;j++)a.band(.185-j*.004,-.104+j*.005,.068,.034,.002,titan,[PI/2,.65,0]);
  a.finish();
  return {g,mag,len,sy,action}
};
