"""Check the actual rain segment positions and tyre spray; inspect dry thresholds."""
from rig8 import rig
with rig((540,304)) as (page,js,_):
 js("""()=>{
  pref.mute=true;pref.shake=false;pref.flash='weak';
  window.begin15=(mode,w)=>{
    front.hidden=true;overlay.hidden=false;state='play';
    resetGame(mode,{seed:41,practice:true,n:16,weather:w,yard:mode==='range',vehicle:0})
  };
  window.show15=()=>{
    render(.016);
    if(display.getContext().getError())throw Error('GL')
  };
  window.place15=(x,y,z)=>{p.pos.set(x,y,z);p.eye.set(x,y+1.72,z);p.ground=true;p.yaw=0;p.pitch=-.12;show15()};
  window.rain15=(x,z,width,depth,height)=>{
    const l=scene.children.find(o=>o.isLineSegments&&o.geometry.attributes.position.count===3600);
    if(!l?.visible)throw Error('no rain');
    const a=l.geometry.attributes.position;let count=0;
    for(let i=0;i<l.geometry.drawRange.count;i++){
      if(Math.abs(a.getX(i)-x)<width&&Math.abs(a.getZ(i)-z)<depth&&a.getY(i)<height-.01)count++
    }
    return [count,l.geometry.drawRange.count]
  }
 }""")
 print(js("""()=>{
   begin15('royale',2);s.match.jump(s.match.me);advance8(1500);
   const result=[];
   for(const y of [0,4]){
    place15(76,y,-119);
    const row=rain15(76,-123,7.75,5.75,7.62);
    if(row[0]||!row[1]||!climate.roof(p.eye))throw Error('wet room '+row);
    result.push(row)
   }
   place15(76,0,-114);const street=rain15(76,-113,1.8,1.45,7.62);
   if(!street[0]||climate.roof(p.eye))throw Error('dry street');
   home();return ['PASS two floors, exterior',result,street]
 }"""))
 for w in [0,2,7]:
  print(js("""w=>{
    begin15('range',w);place15(40,0,-65);
    const indoor=w?rain15(40,-70,11.62,10.63,8.5):[0];
    if(indoor[0]||!climate.roof(p.eye))throw Error('foundry '+indoor);
    place15(40,0,-57);if(climate.roof(p.eye))throw Error('exit');
    const v=fleet.cars[0];place15(v.x+2.04,0,v.z);
    if(!fleet.enter(v))throw Error('enter');input.forward=true;advance8(80);
    show15();const spray=scene.getObjectByName('tyre-spray');
    if(!!spray!==!!w||v.cam||!!v.lights!==(w===7))throw Error('spray/lights');
    fleet.action('cam');show15();if(!v.cam)throw Error('3P');
    if(w===7){
      s.climate.next=s.time;advance8(1);show15();
      if(environment.lit.uniforms.frontWeather.value.w<=0)throw Error('lightning');
      advance8(45);show15();if(environment.lit.uniforms.frontWeather.value.w!==0)throw Error('afterglow')
    }
    const a=[s.climate.id,indoor,spray?.geometry.drawRange.count,v.lights,v.cam];
    home();if(scene.getObjectByName('tyre-spray'))throw Error('residual spray');return a
  }""",w))
 print('PASS foundry, weather, flash recovery, headlights, seats and spray teardown')
