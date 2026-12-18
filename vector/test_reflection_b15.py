"""Exercise real water, shadow and screen passes, including interrupted draws."""
from rig8 import rig
with rig((512,288)) as (page,js,_):
 js("""()=>{
 pref.mute=true;pref.shake=false;
 const gl=display.getContext(),lit=environment.lit,u=lit.deckUniforms;
 const draw=display.render,read=new Uint8Array(4);
 let shadow,mirror,quality;
 const check=k=>{const code=gl.getError();if(code||gl.isContextLost())throw Error(k+' '+code)};
 display.render=function(active,eye){
   const target=this.getRenderTarget();
   if(target){
     if(active!==scene)throw Error('parked scene');
     if(eye.isOrthographicCamera){
       shadow++;if(!active.overrideMaterial||eye.layers.mask!==2)throw Error('casters')
     }else{
       mirror++;
       if(active.overrideMaterial||active===harborScene&&s.match||s.match?.world.water?.some(v=>v.visible))
         throw Error('mirror read/write')
     }
   }
   draw.call(this,active,eye);check('draw')
 };
 window.enter15=(mode,weather=0)=>{
   if(s.match||s.lab)home();
   front.hidden=true;overlay.hidden=false;state='play';
   resetGame(mode,{seed:41,practice:true,n:16,weather,yard:mode==='range',vehicle:0});
   if(mode==='royale'){s.match.jump(s.match.me);advance8(1500)}
 };
 window.look15=([q,x,z,yaw,pitch,y=1.72])=>{
   if(quality!==q){quality=pref.quality=q;resize()}
   p.pos.set(x,0,z);p.eye.set(x,y,z);p.yaw=yaw;p.pitch=pitch;p.swayX=p.swayY=p.aim=0;
   camera.fov=67;shadow=mirror=0;
   render(.016);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,read);check('frame');
   const expected=q!=='low'&&(!s.match||s.match.wide&&Math.abs(x-180)<65&&y<22);
   if(shadow!==+(q!=='low')||mirror!==+expected||!!u.mirrorWeight.value!==expected||
      display.getRenderTarget()||scene.overrideMaterial||!lit.sky.position.equals(camera.position))throw Error([q,x,z,shadow,mirror,expected]);
   return [x,z,shadow,mirror,u.mirrorWeight.value]
 };
 window.interrupt15=()=>{
   const w=s.match.world,old=display.render,sky=lit.sky.position.clone(),rt=new T.WebGLRenderTarget(8,8);
   const mat=scene.overrideMaterial=new T.MeshBasicMaterial();
   display.setRenderTarget(rt);w.water[1].visible=false;
   try{
    for(const ortho of [true,false]){
     let threw=false;
     display.render=function(a,c){if(!!c.isOrthographicCamera===ortho)throw Error('injected')};
     try{lit.reflection(scene,camera,w)}catch(e){if(e.message!=='injected')throw e;threw=true}
     if(!threw||w.water[1].visible||!w.water[0].visible||display.getRenderTarget()!==rt||
       scene.overrideMaterial!==mat||!lit.sky.position.equals(sky))throw Error('leaked pass state')
    }
   }finally{
    display.render=old;display.setRenderTarget(null);rt.dispose();scene.overrideMaterial=null;mat.dispose();w.water[1].visible=true
   }
   check('restore');return true
 }
 }""")
 bridge=[159,109,0,-.16]
 js("enter15('royale')")
 for quality in ['high','low','ultra','high']:
  frames=[bridge,bridge,[132,108,1.57079633,.11]]+[[x,110,i*.84,-.17] for i,x in enumerate([113,115,116,118,122,140,171,206,241,244,245,249])]
  frames+=[[159,109,0,-.16,y] for y in [22,21,20,18,1.72]]
  data=[js("look15",[quality,*a]) for a in frames]
  if quality!='low':
   assert 0<data[5][-1]<data[6][-1]<data[7][-1]==1 and js('interrupt15()')
  print('bridge',quality,data,flush=True)
 for mode,view in [('range',[41,14,0,-.14]),('defuse',[9,24,0,0]),('royale',[141,70,1.52,-.15]),('royale',bridge)]:
  js("m=>enter15(m,2)",mode)
  for q in ['low','high','ultra']:print(mode,q,js('look15',[q,*view]))
 print('PASS current scene, layers, GL, thresholds and exception cleanup')
