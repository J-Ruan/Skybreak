"""B1 fixtures. --baseline records old behaviour, without B1 assertions."""
from rig8 import *
import json,subprocess,tempfile
old='--baseline' in sys.argv
with rig((960,540),touch=True,source=Path(sys.argv[sys.argv.index('--source')+1]) if '--source' in sys.argv else None) as (t,js,_):
 print(js("""()=>{
 const gl=display.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
 window.beginB=(mode,weather=2)=>{
  front.hidden=true;overlay.hidden=false;state='play';
  resetGame(mode,{seed:41,load:[],id:mode==='raid'?uniqueId():3,practice:true,n:16,weather,yard:mode==='range',vehicle:0})
 };
 window.frameB=()=>{
  render(.016);
  const a=new Uint8Array(32*32*4);
  gl.readPixels(cv.width/2-16,cv.height/2-16,32,32,gl.RGBA,gl.UNSIGNED_BYTE,a);
  const mean=a.reduce((s,v,i)=>s+(i%4===3?0:v),0)/3072;
  if(gl.getError()||mean<1||camera.aspect!==innerWidth/innerHeight)throw Error('buffer '+mean);
  return [cv.width,cv.height,mean,s.climate.indoor,environment.lit.uniforms.exposureB?.value]
 };
 beginB('defuse');
 return [navigator.userAgent,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),gl.getContextAttributes().antialias,pref.quality,frameB()]
 }"""),flush=True)
 print('roof/door/fence',js("""old=>{
 const w=s.match.world,d=w.doors[0],f=portDamage.list.find(o=>o.type===2);
 const view=z=>{p.pos.set(27,0,z);p.eye.set(27,1.72,z);p.yaw=0;p.pitch=-.12;return frameB()};
 view(8);w.action(d);view(8);
 if(!d.b.off||d.mesh.position.y!==3)throw Error('open');
 if(!old&&environment.lit.contactHas(d))throw Error('ghost door');
 const rows=[];
 for(const z of [8,6.5,5,4,3,2,3,4,5,6.5,8]){
   view(z);input.aim=z<=4;advance8(12);rows.push(frameB())
 }
 if(!old&&Math.max(...rows.map(r=>r[4]))<1.04)throw Error('exposure');
 w.action(d);view(8);
 if(d.b.off||d.mesh.position.y!==0||!lineOfFire(new V(32,1,1),new V(32,1,-4)))throw Error('close');
 if(!old&&(!environment.lit.contactHas(d)||!environment.lit.contactHas(f)))throw Error('contact');
 portDamage.hit(f,1000);frameB();
 if(!f.box.off||f.solid.visible||!old&&environment.lit.contactHas(f))throw Error('ruin');
 return rows
 }""",old),flush=True)
 print('drive',js("""old=>{
 home();beginB('range',7);const v=fleet.cars[0],start=[v.x,v.z];
 if(!fleet.enter(v))throw Error('seat');
 input.forward=true;const rows=[];
 for(let i=0;i<6;i++){
   if(i===2)fleet.action('cam');
   input.right=i>=3;advance8(33);rows.push(frameB());
   if(!old&&!environment.lit.contactHas(v))throw Error('tyres')
 }
 if(hypot(start[0]-v.x,start[1]-v.z)<1)throw Error('stationary');
 return [start,[v.x,v.z],rows]
 }""",old),flush=True)
 for q,size in [('low',(390,844)),('auto',(844,390)),('ultra',(844,390)),('high',(1366,768)),('low',(1920,1080))]:
  t.set_viewport_size(dict(zip(('width','height'),size)))
  print(q,size,js('q=>{pref.quality=q;resize();return frameB()}',q),flush=True)
 print('teardown',js("""()=>{
 home();const rows=[];
 for(const mode of ['royale','raid','team','classic','range','defuse']){
  beginB(mode,0);advance8(2);rows.push([mode,frameB(),{...display.info.memory}]);home();
  if(s.match||s.climate||s.driver)throw Error('stale')
 }
 return rows
 }"""),flush=True)
print('PASS')
if not old:
 import runpy
 # Use the original readback code, with its original test-8 8x8 control, too.
 lines=runpy.run_path(str(root/'test_lines9.py'))
 a=lines['after']
 assert a[1,12][1]<=.03 and a[1,12][2]==0 and abs(lines['ratio']-1)<=.10
 assert a[1,10][1]<=.09 and a[1,10][2]==0
 assert a[0,4][2]==0 and a[0,1][2]==17
 print('PASS B1 lines')
