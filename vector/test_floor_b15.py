"""Probe the actual receiver at world coordinates with an orthographic diagnostic pass."""
from rig8 import rig,Path,sys
with rig((480,270),source=Path(sys.argv[1]) if len(sys.argv)>1 else None) as (page,js,_):
 result=js("""()=>{
   front.hidden=true;state='play';pref.mute=true;
   resetGame('royale',{seed:41,practice:true,n:32,weather:2});
   const w=s.match.world,ground=w.ground,mat=ground.material;
   const houses=w.doors.map(({b})=>[b.x,b.z-6]);
   const probes=[...houses.flatMap(([x,z])=>[[x,z+4],[x+5,z],[x-7.7,z+5.7],[x+7.7,z-5.7],[x,z+5.99],[x,z-5.99],[x,z+6.01],[x,z-6.01],[x,z+9]]),[180,110],[180,0],[-175,-66]];
   if(!ground.geometry.attributes.room15)return {houses,failed:probes.filter((_,i)=>i%9<6).slice(0,72),reason:'continuous outdoor receiver, no interior attribute'};
   const frag=mat.fragmentShader,at=frag.lastIndexOf('gl_FragColor=');
   if(at<0||houses.length!==12||walls.length!==1656)throw Error('fixture');
   // Keep every vertex and fragment calculation through the wet/ground branches.
   mat.fragmentShader=frag.slice(0,at)+'gl_FragColor=vec4(room.z*.25,wet,roof,mirror);}';
   mat.needsUpdate=true;environment.lit.uniforms.rainFilm.value=1;
   const target=new T.WebGLRenderTarget(1,1),plane=new T.Scene(),probe=new T.OrthographicCamera(-.002,.002,.002,-.002,.01,20);
   probe.up.set(0,0,-1);plane.add(ground.clone());const pixel=new Uint8Array(4),failed=[],rows=[];
   try{
    display.setRenderTarget(target);
    for(const [x,z] of probes){
     probe.position.set(x,8,z);probe.lookAt(x,0,z);display.clear();display.render(plane,probe);
     display.readRenderTargetPixels(target,0,0,1,1,pixel);
     const idx=houses.findIndex(([a,b])=>abs(x-a)<8&&abs(z-b)<6);
     const expected=[2,1,3,2,3,1,2,2,1,1,1,1][idx]||0;
     const row=[x,z,expected,...pixel];rows.push(row);
     if(round(pixel[0]/64)!==expected||expected&&(pixel[1]||pixel[2]!==255||pixel[3])||
       x===76&&z===-114&&pixel[1]<240)failed.push(row)
    }
   }finally{
    display.setRenderTarget(null);target.dispose();mat.fragmentShader=frag;mat.needsUpdate=true
   }
   if(display.getContext().getError())throw Error('GL');
   return {houses,rows,failed}
 }""")
 print(result)
 assert not result['failed']
 print('PASS ground rooms, both thresholds, edges, weather, bridge and underpass')
