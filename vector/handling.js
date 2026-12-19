// Additional Beta 2 model details and attachment axes. Reload movement
// uses the original shared rig in viewmodel.js.
function weaponHandling({T,kit,group,steel,smoke,titan,ink,dark,brass,leather,orange}){
  function build(id,arm){
    arm.mounts={sight:new T.Vector3(),muzzle:new T.Vector3()};
    const body=kit(arm.g),mag=kit(arm.mag);
    const {box,ring,bolt}=body;
    if([1,3,5,6].includes(id)){
      // Retaining pins and feed lips follow the original magazine rake.
      const aug=id===1,z=aug?.39:id===5?-.147:-.16;
      const wall=aug?.098:id===5?.095:.087;
      for(const k of [-1,1]){
        box(wall*k,-.155,z,.012,.044,.144,id===3?steel:smoke,.006);
        mag.box(.056*k,-.129,z,.014,.085,.16,titan);
        mag.box(.058*k,-.215,z-.01,.012,.017,.121,ink);
        for(let j=0;j<3;j++)mag.ring(.059*k,-.241-.046*j,z-.008-j*(id===6?.023:.01),.009,.008,j===0?brass:dark,[0,0,Math.PI/2],10);
        if(id===3){
          ring(k*.099,.013,.305,.031,.021,steel,[0,0,Math.PI/2],20,.015);
          box(k*.095,-.047,.358,.02,.076,.067,ink,.01)
        }
        if(id===6)for(let j=0;j<4;j++)box(.11*k,-.029,-.376-j*.073,.01,.024,.03,smoke,.003);
        if(id===5){
          ring(.093*k,-.104,.122,.022,.017,titan,[0,0,Math.PI/2],16);
          box(.107*k,-.104,.106,.013,.018,.071,smoke,.006,[.36,0,0])
        }
      }
      if(aug)ring(0,-.327,-.482,.061,.018,ink,[.075,0,0]);
      mag.box(0,-.091,z,.099,.024,.171,steel)
    }
    if(id===7){
      // Ribbed rubber lifting pads on the drum instead of a narrow box grip.
      for(let i=-3;i<=3;i++)mag.box(-.238*Math.cos(i*.117),-.407+.238*Math.sin(i*.117),-.231,.02,.019,.189,leather,.006,[0,0,-i*.117]);
      mag.ring(0,-.407,-.078,.042,.011,steel,undefined,16,.023)
    }
    if(id===8||id===14){
      const side=id===14;
      for(const k of [-1,1]){
        for(let j=0;j<5;j++)mag.ring(.049*k, (side?-.197:-.329)-j*.033, (side?.056:.134)+j*.005,.008,.006,j===4?brass:dark,[0,0,Math.PI/2],10);
        box(k*.073,side?-.292:-.348,side?.097:.132,.014,.043,.149,leather,.009);
        if(side)ring(.068*k,-.089,.065,.019,.014,smoke,[0,0,Math.PI/2],16)
      }
      if(side){
        const slide=kit(arm.action);
        for(const k of [-1,1])for(let j=0;j<6;j++)slide.box(.065*k,.006,-.532+j*.011,.009,.071,.005,ink,.001,[.23,0,0]);
        slide.finish()
      }
    }
    if(id===9){
      const block=kit(arm.action);
      block.box(-.094,.0,-.129,.034,.048,.207,steel,.005);
      block.box(-.122,.0,-.124,.059,.04,.039,smoke,.006);
      block.finish();
      for(const k of [-1,1]){
        box(.093*k,-.048,-.275,.033,.113,.059,titan,.008);
        mag.box(.078*k,-.372,-.112,.015,.037,.211,leather)
      }
    }
    if(id===10){
      // Bedding seam, relief behind the bolt, cheek riser, magazine shoe.
      box(.073,.023,.03,.014,.071,.292,dark,.006);
      box(.085,.007,.023,.008,.009,.265,steel);
      box(0,-.024,.644,.179,.062,.292,leather,.022,[.04,0,0]);
      for(const side of [-1,1]){
        mag.box(side*.052,-.175,-.034,.013,.076,.184,titan,.006);
        for(let i=0;i<4;i++)mag.box(.062*side,-.178,-.089+i*.036,.007,.052,.013,dark);
        box(.085*side,-.073,.616,.016,.059,.175,smoke);
        for(const z of [.561,.68])bolt(.092*side,-.075,z,.012);
        ring(0,.016,.032+side*.156,.081,.011,titan,undefined,24,.067)
      }
      mag.box(0,-.218,-.032,.136,.022,.241,ink);
      const slide=kit(arm.action);
      slide.box(.078,.013,-.198,.019,.038,.266,steel,.006);
      for(let i=0;i<5;i++)slide.ring(0,0,.072+i*.006,.052,.004,titan,undefined,18);
      slide.finish()
    }
    if(arm.lid){
      const s=id===12?1:-1;
      for(const side of [-1,1]){
        box(.092*side,.041,-.304,.047,.028,.052,steel);
        if(id!==13)mag.box(s*.322,-.154,-.14+side*.082,.047,.044,.018,titan);
        if(id!==13)mag.box(s*.288,-.276,-.14+side*.087,.035,.208,.025,leather)
      }
      if(id!==13)mag.box(s*.305,-.265,-.14,.034,.035,.186,leather);
      if(id!==13)mag.box(s*.322,-.269,-.14,.009,.018,.058,orange)
    }
    if(id===0){
      // Ribbed release ears behind the bridge.
      for(const side of [-1,1]){
        for(let j=0;j<6;j++)mag.box(side*.094,.069,.359+j*.011,.012,.069,.006,titan);
        box(side*.104,-.054,-.221,.015,.036,.145,smoke,.008);
        for(let j=0;j<4;j++)box(side*.112,-.054,-.257+j*.026,.006,.026,.012,dark);
        ring(side*.095,-.087,.379,.025,.014,smoke,[0,0,Math.PI/2],16);
        bolt(side*.106,-.087,.379,.013)
      }
    }
    if(id===2){
      // Pressed receiver ribs, guide lip, pivot lug and rear spring catch.
      for(const side of [-1,1]){
        box(.078*side,-.079,-.159,.009,.024,.088,titan,.008);
        box(side*.067,-.119,-.159,.012,.021,.197,smoke);
        mag.box(side*.055,-.113,-.157,.013,.069,.175,titan);
        for(const z of [-.22,-.091])mag.bolt(side*.062,-.132,z,.007)
      }
      mag.box(0,-.103,-.248,.077,.026,.048,steel);
      mag.box(0,-.103,-.056,.047,.026,.037,titan);
      box(0,-.134,-.053,.069,.069,.019,steel,.004,[.29,0,0]);
      box(.08,.013,.02,.016,.047,.276,dark);
      const runner=arm.runner=group(arm.g),slide=kit(runner);
      slide.box(.09,.012,-.031,.022,.036,.152,titan);
      slide.box(.116,.01,-.058,.066,.024,.038,smoke,.006);
      slide.finish()
    }
    body.finish();mag.finish()
  }
  function fit(arm,cfg){
    const h=arm.mounts;if(!h)return;
    h.sight.set(0,arm.eyeY,0);h.muzzle.set(0,.018,-arm.len-.055-(parts[cfg.muzzle]?.length||0));
  }
  return {build,fit}
}
