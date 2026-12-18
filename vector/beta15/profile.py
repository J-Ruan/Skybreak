"""Diagnostic ablations, separate from the complete-game alternating benchmark."""
from pathlib import Path
import sys,statistics,json
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from rig8 import rig
import hashlib
source=Path(sys.argv[1])
print(hashlib.sha256(source.read_bytes()).hexdigest())
for q in ['low','high']:
 with rig((640,360),source=source,auto=False) as (t,js,_):
  t.keyboard.press('Enter');t.wait_for_selector('#introGate',state='detached')
  js("""async q=>{
   await manifest.refresh();pref.mute=true;pref.shake=false;pref.quality=q;await prepare();resize();
   const gl=display.getContext(),pixel=new Uint8Array(4);
   const sync=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
   window.probe15=weather=>{
    if(s.raid)home();
    front.hidden=true;overlay.hidden=false;state='play';
    resetGame('raid',{n:32,seed:14,practice:true,weather,load:[],id:uniqueId()});
    p.pitch=-.14;p.yaw=0;input.forward=true;advance8(160);
    const lit=environment.lit,draw=display.render,info=display.info;
    info.autoReset=false;
    window.time15=key=>{
     let shadow=0,mirror=0,main=0;info.reset();
     display.render=function(active,eye){
      const target=display.getRenderTarget(),hide=[];
      if(!target&&active!==scene)return draw.call(this,active,eye);
      if(!target&&key!=='all')active.traverseVisible(o=>{
       const m=o.material;
       if(m&&(key==='deck'&&m.uniforms===lit.deckUniforms||key==='shell'&&(m===lit.metal||m===lit.facade)||key==='alpha'&&m.transparent))
         hide.push(o)
      });
      for(const o of hide)o.visible=false;
      const start=performance.now();draw.call(this,active,eye);
      if(target)display.readRenderTargetPixels(target,0,0,1,1,pixel);else sync();
      const elapsed=performance.now()-start;
      if(!target)main=elapsed;else if(eye.isOrthographicCamera)shadow=elapsed;else mirror=elapsed;
      for(const o of hide)o.visible=true
     };
     const start=performance.now();render(.01);sync();const total=performance.now()-start;display.render=draw;
     if(gl.getError())throw Error('gl');
     return [total,shadow,mirror,main,info.render.calls,info.render.triangles]
    };
    return [p.pos.toArray(),s.climate.id,cv.width,cv.height]
   }
  }""",q)
  for w in [0,2]:
   print(q,w,js('probe15',w),flush=True)
   keys=['all','deck','shell','alpha'];samples={k:[] for k in keys}
   for i in range(10):
    for k in (keys if i%2 else keys[::-1]):
     row=js('time15',k)
     if i>=3:samples[k].append(row)
   for k,rows in samples.items():print(q,w,k,[round(statistics.median(c),2) for c in zip(*rows)],json.dumps(rows),flush=True)
